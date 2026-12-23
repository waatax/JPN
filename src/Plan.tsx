import { useState } from "react";
import type { Grade } from "./catalog";
import type { Item } from "./jlpt";
import { day, type State } from "./engine";
import { shuffle } from "./practice";
import { rounds } from "./facts";
import {
  ability,
  advance,
  calendar,
  gap,
  isMock,
  marks,
  middle,
  minutes,
  phaseAt,
  plan,
  probeItems,
  readiness,
  shift,
  tasks,
  type Mark,
  type Probe,
  type Task,
} from "./planner";

const open = (track: number) => rounds[track].filter((r) => r.date >= day());
export function Schedule({
  track,
  choose,
}: {
  track: number;
  choose?: (date: string) => void;
}) {
  const list = open(track);
  return (
    <section>
      <h2>已公布的考試日期</h2>
      {list.length ? (
        list.map((r) => (
          <div className="jx-stat" key={r.date}>
            <b>
              {r.name}　{r.date}
            </b>
            <span>
              報名 {r.from} ～ {r.to}
              {r.from <= day() && day() <= r.to ? "　報名中" : ""}
              {day() > r.to ? "　已截止" : ""}
            </span>
            {choose && (
              <button onClick={() => choose(r.date)}>設為考試日</button>
            )}
          </div>
        ))
      ) : (
        <p>
          主辦方尚未公布下一回日期。JLPT 台灣考區通常在 7 月與 12
          月，報名約在三個多月前，請留意官網。
        </p>
      )}
      {track > 0 && <p>考場在日本，截止時間以日本時間為準。</p>}
    </section>
  );
}

function Placement({
  grades,
  done,
}: {
  grades: Grade[];
  done: (level: string) => void;
}) {
  const [probe, setProbe] = useState<Probe>(),
    [items, setItems] = useState<Item[]>([]),
    [orders, setOrders] = useState<string[][]>([]),
    [n, setN] = useState(0),
    [right, setRight] = useState(0),
    [typed, type] = useState("");
  function load(p: Probe) {
    const list = probeItems(grades[middle(p)], shuffle);
    setProbe(p);
    setItems(list);
    setOrders(list.map((q) => shuffle(q.options)));
    setN(0);
    setRight(0);
    type("");
  }
  if (!probe)
    return (
      <section>
        <h2>不知道該考哪一級？</h2>
        <p>
          每級抽 4 題，答對 3
          題就往上，否則往下，約五到十分鐘。只考筆試，不含聽力，結果供選級參考。
        </p>
        <button onClick={() => load({ low: 0, high: grades.length })}>
          開始程度診斷
        </button>
      </section>
    );
  if (probe.low >= probe.high) {
    const top = probe.low >= grades.length,
      target = grades[Math.min(probe.low, grades.length - 1)].level;
    return (
      <section role="status">
        <h2>建議目標　{target}</h2>
        <p>
          {top
            ? "各級抽題都過關。直接做最高級官方題本，確認真正的弱項。"
            : probe.low
              ? `${grades[probe.low - 1].level} 的抽題已過關，${target} 還有缺口，適合當下一個目標。`
              : "從最低級開始，把基礎課程走一遍。"}
          題數很少，請再用該級 A 卷確認。
        </p>
        <button className="primary" onClick={() => done(target)}>
          以 {target} 為目標
        </button>
        <button onClick={() => setProbe(undefined)}>重新診斷</button>
      </section>
    );
  }
  const q = items[n];
  function answer(x: string) {
    const score = right + Number(x === q.options[0]);
    type("");
    if (n + 1 < items.length) {
      setRight(score);
      setN(n + 1);
    } else {
      const next = advance(probe!, score);
      if (next.low < next.high) load(next);
      else setProbe(next);
    }
  }
  return (
    <section>
      <div className="heading">
        <b>
          程度診斷　{grades[middle(probe)].level}　{n + 1} / {items.length}
        </b>
        <button className="text" onClick={() => setProbe(undefined)}>
          離開
        </button>
      </div>
      <h3 lang="ja">{q.prompt}</h3>
      {q.body && (
        <p className="jx-reading" lang="ja">
          {q.body}
        </p>
      )}
      {q.options.length === 1 ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (typed.trim()) answer(typed.trim().normalize("NFKC"));
          }}
        >
          <input
            aria-label="診斷作答"
            autoComplete="off"
            placeholder="輸入日文答案"
            value={typed}
            onChange={(e) => type(e.target.value)}
          />
          <button type="submit">下一題</button>
        </form>
      ) : (
        <div className="jx-options">
          {orders[n].map((x) => (
            <button key={x} onClick={() => answer(x)}>
              {x}
            </button>
          ))}
        </div>
      )}
      <button onClick={() => answer("")}>不會，跳過</button>
    </section>
  );
}

function Trend({ list }: { list: Mark[] }) {
  // 舊到新排列，最多十次
  const rows = list.slice(0, 10).reverse();
  const x = (n: number) =>
      rows.length < 2 ? 190 : 44 + (n * 300) / (rows.length - 1),
    y = (m: Mark) => 120 - (m.right / m.total) * 100;
  return (
    <figure className="jx-trend">
      <svg
        viewBox="0 0 370 146"
        role="img"
        aria-label={
          "模考答對率，由舊到新：" +
          rows
            .map((m) => Math.round((m.right * 100) / m.total) + "%")
            .join("、")
        }
      >
        {[0, 50, 80, 100].map((v) => (
          <g key={v}>
            <line
              x1="38"
              x2="356"
              y1={120 - v}
              y2={120 - v}
              stroke={v === 80 ? "#a43721" : "#d3dcd3"}
              strokeDasharray={v === 80 ? "4 4" : undefined}
            />
            <text x="32" y={124 - v} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        <polyline
          points={rows.map((m, n) => x(n) + "," + y(m)).join(" ")}
          fill="none"
          stroke="#21665a"
          strokeWidth="2"
        />
        {rows.map((m, n) => (
          <g key={n}>
            <circle cx={x(n)} cy={y(m)} r="4" fill="#21665a">
              <title>
                {m.date} {m.title} {m.right}/{m.total}
              </title>
            </circle>
            <text x={x(n)} y="140" textAnchor="middle">
              {m.title.startsWith("長卷") ? "長" : m.title.slice(3, 4)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        答對率（%），橫軸為卷別。紅色虛線是本站建議的 80%，並非官方合格線。
      </figcaption>
    </figure>
  );
}

type Cert = { date: string; name: string; note: string };
function Certificates({
  level,
  raw,
  save,
}: {
  level: string;
  raw: string;
  save: (x: string) => void;
}) {
  let list: Cert[] = [];
  try {
    const x = JSON.parse(raw || "[]");
    if (Array.isArray(x)) list = x;
  } catch {
    /* 備份內容毀損時視為沒有紀錄 */
  }
  return (
    <section>
      <h2>證照紀錄</h2>
      {list.map((c, n) => (
        <div className="jx-stat" key={n}>
          <b>🏅 {c.name}</b>
          <span>
            {c.date}　{c.note}
          </span>
          <button
            className="text"
            onClick={() => {
              if (confirm("刪除「" + c.name + "」這筆紀錄？"))
                save(JSON.stringify(list.filter((_, k) => k !== n)));
            }}
          >
            刪除
          </button>
        </div>
      ))}
      <form
        key={list.length + level}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const get = (k: string) => String(f.get(k) ?? "").trim();
          if (get("name") && get("date"))
            save(
              JSON.stringify([
                { date: get("date"), name: get("name"), note: get("note") },
                ...list,
              ]),
            );
        }}
      >
        <label>
          證照　
          <input name="name" defaultValue={level} maxLength={60} required />
        </label>{" "}
        <label>
          取得日期　
          <input name="date" type="date" defaultValue={day()} required />
        </label>{" "}
        <label>
          成績或備註　
          <input name="note" maxLength={80} placeholder="例如 總分 132" />
        </label>{" "}
        <button type="submit">新增證照</button>
      </form>
      <small>只存在這台裝置與你的備份檔，請勿填入證號。</small>
    </section>
  );
}

export function Plan({
  track,
  grade,
  grades,
  s,
  save,
  read,
  go,
}: {
  track: number;
  grade: Grade;
  grades: Grade[];
  s: State;
  save: (p: Partial<State>) => Promise<void>;
  read: (k: string) => string;
  go: (t: Task) => void;
}) {
  const today = day(),
    exam = read("date"),
    start = read("start") || today;
  const rows = exam ? plan(start, exam) : [],
    // 沒設日期時按進度安排，不催促進入衝刺
    phase = rows.length
      ? phaseAt(rows, today)
      : read("form-模考 A 卷")
        ? grade.skills.every((_, k) => read("lesson" + k))
          ? 2
          : 1
        : 0;
  const todo = tasks(grade, read, today, phase),
    skill = ability(grade, read),
    mocks = marks(read("log")).filter(isMock),
    ready = readiness(grade, read, today);
  const goal = Number(s.notes["exam-minutes"]) || 150,
    monday = shift(today, -((new Date().getDay() + 6) % 7)),
    spent = minutes(s.notes["exam-time"] || "", monday);
  const left = exam ? gap(today, exam) : 0;
  function setDate(date: string) {
    // 換考期時從今天重新分配階段
    void save({
      notes: {
        ...s.notes,
        ["jlpt-" + grade.level + "-date"]: date,
        ["jlpt-" + grade.level + "-start"]: today,
      },
    });
  }
  function download() {
    const round = rounds[track].find((r) => r.date === exam);
    const events = [
      ...(round
        ? [
            { date: round.from, title: "開始報名" },
            { date: shift(round.to, -3), title: "報名三天後截止" },
          ]
        : []),
      ...(rows[3] ? [{ date: rows[3].from, title: "進入衝刺階段" }] : []),
      { date: shift(exam, -7), title: "考前一週，核對准考證與證件" },
      { date: exam, title: "考試日" },
    ].filter((e) => e.date >= today);
    const url = URL.createObjectURL(
      new Blob([calendar(grade.level, events, today)], {
        type: "text/calendar",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "jpn-exam.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <section className="jx-intro">
        <h2>
          目標　{grade.level}
          {exam && left >= 0 && `　·　剩 ${left} 天`}
        </h2>
        <div className="jx-stat">
          <label>
            考試日期　
            <input
              type="date"
              value={exam}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label>
            每週目標　
            <select
              value={goal}
              onChange={(e) =>
                save({ notes: { ...s.notes, "exam-minutes": e.target.value } })
              }
            >
              {[60, 150, 300, 600].map((n) => (
                <option key={n} value={n}>
                  {n} 分鐘
                </option>
              ))}
            </select>
          </label>
          {exam && left >= 0 && (
            <button onClick={download}>下載行事曆提醒</button>
          )}
        </div>
        {exam && left < 0 && (
          <p>考試已結束。通過就在下方記下證照，再挑下一個目標。</p>
        )}
        {rows.length > 0 && (
          <ol className="jx-phases">
            {rows.map((r, n) => (
              <li key={r.name} aria-current={n === phase ? "step" : undefined}>
                <b>{r.name}</b>
                <small>
                  {r.from.slice(5)} ～ {r.to.slice(5)}
                </small>
                <span>{r.goal}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section>
        <h2>今天做這些</h2>
        {todo.map((t, n) => (
          <button
            key={t.kind}
            className={"jx-todo" + (n ? "" : " primary")}
            onClick={() => go(t)}
          >
            {t.label}　→
          </button>
        ))}
        <p>
          本週測驗與練習 {spent} / {goal} 分鐘
          {spent >= goal ? "，已達標" : ""}
        </p>
        <progress
          aria-label="本週學習時間"
          max={goal}
          value={Math.min(goal, spent)}
        />
        <small>
          只計入交卷的練習與模考，單次最多兩小時。看課程和紙本時間不計。
        </small>
      </section>
      <Placement
        key={track}
        grades={grades}
        done={(level) =>
          save({
            notes: {
              ...s.notes,
              [track ? "native-grade-" + track : "jlpt-level"]: level,
            },
          })
        }
      />
      <section>
        <h2>各科能力</h2>
        {skill.map((r) => (
          <div className="jx-stat" key={r.k}>
            <b>{r.name}</b>
            <progress
              aria-label={r.name + "答對率"}
              max={r.done || 1}
              value={r.right}
            />
            <span>
              {r.done
                ? `${Math.round((r.right * 100) / r.done)}%，做過 ${r.done} / ${r.total} 題`
                : "尚未作答"}
            </span>
          </div>
        ))}
        <h3>模考趨勢</h3>
        {mocks.length ? (
          <Trend list={mocks} />
        ) : (
          <p>完成第一份模考後，這裡會畫出答對率變化。</p>
        )}
      </section>
      <section>
        <h2>
          準備度　{ready.filter((r) => r.ok).length} / {ready.length}
        </h2>
        {ready.map((r) => (
          <p key={r.name}>
            {r.ok ? "✓" : "○"}　<b>{r.name}</b>　{r.now}
          </p>
        ))}
        <small>
          這是本站題庫的完成情形，不能預測合格。五項達標後，請用官方題本計時確認。
        </small>
      </section>
      <Schedule track={track} choose={setDate} />
      <Certificates
        level={grade.level}
        raw={s.notes["exam-certs"] || ""}
        save={(x) => void save({ notes: { ...s.notes, "exam-certs": x } })}
      />
    </>
  );
}
