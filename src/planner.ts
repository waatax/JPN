import type { Item } from "./jlpt";
import type { Grade } from "./catalog";

export type Notes = Record<string, string>;
export type Mark = {
  date: string;
  title: string;
  right: number;
  total: number;
};

const DAY = 86400000;
export const gap = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY);
export const shift = (date: string, n: number) =>
  new Date(Date.parse(date) + n * DAY).toISOString().slice(0, 10);

// 錯題間隔複習：答錯隔天再練，之後依序拉長，走完全程就畢業。
export const steps = [1, 3, 7, 14, 30];
export function schedule(old: string, right: boolean, today: string) {
  if (!right) return "0|" + shift(today, steps[0]);
  if (!old) return "";
  const [box, due] = old.split("|");
  if (due > today) return old; // 提前重練不算通過間隔
  const next = Number(box) + 1;
  return next < steps.length ? next + "|" + shift(today, steps[next]) : "";
}
export const dueItems = (
  pool: Item[],
  read: (k: string) => string,
  today: string,
) =>
  pool.filter((q) => {
    const x = read("srs-" + q.id);
    // 改版前留下的錯題沒有排程，視為今天到期
    return x ? x.split("|")[1] <= today : read(q.id) === "wrong";
  });

export function marks(log: string): Mark[] {
  return log
    .split("\n")
    .map((x) => x.match(/^(\d{4}-\d\d-\d\d)　(.*?)　(\d+) ?\/ ?(\d+)/))
    .filter((m) => m !== null)
    .map((m) => ({ date: m[1], title: m[2], right: +m[3], total: +m[4] }))
    .filter((m) => m.total > 0);
}
export const isMock = (m: Mark) => /^(模考|長卷)/.test(m.title);

export function ability(g: Grade, read: (k: string) => string) {
  return g.skills.map((name, k) => {
    const items = g.bank.filter((q) => q.skill === k);
    const done = items.filter((q) => read(q.id));
    const right = done.filter((q) => read(q.id) === "right").length;
    return { name, k, total: items.length, done: done.length, right };
  });
}
// 作答太少時不下判斷，避免一兩題就貼上弱點標籤。
export function weakest(rows: ReturnType<typeof ability>) {
  return rows
    .filter((r) => r.done >= 3 && r.right < r.done)
    .sort((a, b) => a.right / a.done - b.right / b.done)[0];
}

export const phases = [
  { name: "打底", goal: "上完各科課程，每課練一回", share: 0.45 },
  { name: "補強", goal: "B、C 卷找弱項，清掉錯題", share: 0.3 },
  { name: "驗收", goal: "D、E 卷限時，再做官方題本", share: 0.15 },
  { name: "衝刺", goal: "長卷練耐力，只複習錯題，確認證件", share: 0.1 },
];
export function plan(start: string, exam: string) {
  const days = gap(start, exam);
  if (!(days > 0)) return [];
  let used = 0,
    sum = 0;
  return phases.map((p, n) => {
    sum += p.share;
    const end =
      n === phases.length - 1
        ? days
        : Math.min(days, Math.max(used, Math.round(days * sum)));
    const row = { ...p, from: shift(start, used), to: shift(start, end) };
    used = end;
    return row;
  });
}
export const phaseAt = (rows: ReturnType<typeof plan>, today: string) => {
  const n = rows.findIndex((r) => today < r.to);
  return n < 0 ? rows.length - 1 : n;
};

export type Task = {
  label: string;
  kind: "due" | "lesson" | "skill" | "form" | "long" | "guide";
  n: number;
};
export function tasks(
  g: Grade,
  read: (k: string) => string,
  today: string,
  phase: number,
): Task[] {
  const out: Task[] = [];
  const due = dueItems([...g.bank, ...g.extra], read, today).length;
  if (due) out.push({ kind: "due", n: due, label: `複習到期錯題 ${due} 題` });
  const taught = g.skills.findIndex((_, k) => !read("lesson" + k));
  if (taught >= 0 && phase < 2)
    out.push({
      kind: "lesson",
      n: taught,
      label: `讀「${g.skills[taught]}」一課並標記完成`,
    });
  const rows = ability(g, read),
    weak = weakest(rows),
    fresh = [...rows].sort((a, b) => a.done / a.total - b.done / b.total)[0];
  const focus = weak ?? fresh;
  out.push({
    kind: "skill",
    n: focus.k,
    label:
      `練「${focus.name}」一回` +
      (weak ? `（目前 ${Math.round((weak.right * 100) / weak.done)}%）` : ""),
  });
  const next = g.forms.findIndex(
    (_, n) => !read("form-模考 " + "ABCDE"[n] + " 卷"),
  );
  // 每個階段最多開放到指定卷別，保留後面的卷做驗收
  const open = [1, 3, 5, 5][phase] ?? 5;
  if (next >= 0 && next < open)
    out.push({
      kind: "form",
      n: next,
      label: `限時做 ${"ABCDE"[next]} 卷` + (next ? "" : "，當作診斷"),
    });
  else if (phase === 3)
    out.push({ kind: "long", n: 0, label: "做一次長卷，練時間分配" });
  if (phase === 3)
    out.push({ kind: "guide", n: 0, label: "核對證件、試場與入場時間" });
  return out;
}

export function readiness(
  g: Grade,
  read: (k: string) => string,
  today: string,
) {
  const rows = ability(g, read),
    pool = [...g.bank, ...g.extra],
    mocks = marks(read("log")).filter(isMock),
    last = mocks.slice(0, 3),
    rate =
      last.reduce((n, m) => n + m.right, 0) /
      (last.reduce((n, m) => n + m.total, 0) || 1);
  const seen = pool.filter((q) => read(q.id)).length;
  return [
    {
      name: "課程",
      ok: g.skills.every((_, k) => read("lesson" + k)),
      now: `${g.skills.filter((_, k) => read("lesson" + k)).length} / ${g.skills.length} 課`,
    },
    {
      name: "做過八成題庫",
      ok: seen >= pool.length * 0.8,
      now: `${seen} / ${pool.length} 題`,
    },
    {
      name: "最近三次模考平均 80%",
      ok: last.length === 3 && rate >= 0.8,
      now: last.length
        ? `${Math.round(rate * 100)}%（${last.length} 次）`
        : "尚無模考",
    },
    {
      name: "沒有低於六成的科目",
      ok: rows.every((r) => r.done >= 3 && r.right / r.done >= 0.6),
      now:
        rows
          .filter((r) => r.done < 3 || r.right / r.done < 0.6)
          .map((r) => r.name)
          .join("、") || "全部達標",
    },
    {
      name: "到期錯題清空",
      ok: seen > 0 && !dueItems(pool, read, today).length,
      now: `剩 ${dueItems(pool, read, today).length} 題`,
    },
  ];
}

// 二分搜尋定級：每級四題，答對三題往上，否則往下。
export type Probe = { low: number; high: number };
export const middle = (p: Probe) => Math.floor((p.low + p.high) / 2);
export const advance = (p: Probe, right: number): Probe =>
  right >= 3
    ? { low: middle(p) + 1, high: p.high }
    : { low: p.low, high: middle(p) };
export function probeItems(g: Grade, pick: <T>(x: T[]) => T[]) {
  // 只用 A 卷（診斷卷）的筆試題，保留其他卷別
  const groups = g.skills.map((_, k) =>
    pick(g.forms[0].filter((q) => q.skill === k && !q.audio)),
  );
  const out: Item[] = [];
  for (let n = 0; out.length < 4 && n < 14; n++)
    for (const group of groups)
      if (group[n] && out.length < 4) out.push(group[n]);
  return out;
}

export const minutes = (log: string, since: string) =>
  Math.round(
    log
      .split("\n")
      .filter(Boolean)
      .map((x) => x.split("|"))
      .filter(([d]) => d >= since)
      .reduce((n, [, s]) => n + Number(s), 0) / 60,
  );
export function addTime(log: string, today: string, seconds: number) {
  const rows = log.split("\n").filter(Boolean);
  // 單次最多計兩小時，避免分頁開著沒關而灌水
  const add = Math.min(7200, Math.max(0, Math.round(seconds)));
  if (rows[0]?.startsWith(today + "|"))
    rows[0] = today + "|" + (Number(rows[0].split("|")[1]) + add);
  else rows.unshift(today + "|" + add);
  return rows.slice(0, 400).join("\n");
}

const text = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/([,;])/g, "\\$1")
    .replace(/\n/g, "\\n");
export function calendar(
  level: string,
  events: { date: string; title: string }[],
  stamp: string,
) {
  const flat = (d: string) => d.replaceAll("-", "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JPN//Exam//ZH",
    ...events.flatMap((e) => [
      "BEGIN:VEVENT",
      `UID:${flat(e.date)}-${encodeURIComponent(level + e.title)
        .replaceAll("%", "")
        .slice(0, 40)}@jpn`,
      `DTSTAMP:${flat(stamp)}T000000Z`,
      `DTSTART;VALUE=DATE:${flat(e.date)}`,
      `DTEND;VALUE=DATE:${flat(shift(e.date, 1))}`,
      "SUMMARY:" + text(level + " " + e.title),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + text(e.title),
      "TRIGGER:-PT12H",
      "END:VALARM",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
