import { DefaultScheduler } from "ts-fsrs";
type Card = ReturnType<
  Awaited<ReturnType<typeof DefaultScheduler>>["newCard"]
> & { stabilityFast: number };
export const day = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export function offset(n: number) {
  let d = new Date();
  d.setDate(d.getDate() + n);
  return day(d);
}
export const norm = (s: string) =>
  s.normalize("NFKC").replace(/[\s、。,.!?！？]/g, "");
export type Event = {
  key: string;
  date: string;
  at: number;
  grade: number;
  ms: number;
  fresh: boolean;
  transfer: boolean;
};
export const initial = () => ({
  version: 1,
  retention: 90,
  listen: 20,
  speak: 10,
  rest: 0,
  streak: true,
  league: true,
  timer: true,
  backup: "",
  stars: [] as string[],
  passed: [] as string[],
  events: [] as Event[],
  deck: {} as Record<string, Card & { fsrsModel: string }>,
  captures: {} as Record<string, string[]>,
  notes: {} as Record<string, string>,
});
export type State = ReturnType<typeof initial>;
export async function rate(
  s: State,
  key: string,
  grade: 1 | 2 | 3 | 4,
  ms: number,
  transfer = false,
  now = new Date(),
) {
  const scheduler = await DefaultScheduler({
    desiredRetention: s.retention / 100,
  });
  const old = s.deck[key];
  const card = old
    ? {
        ...old,
        dueAt: new Date(old.dueAt),
        lastReviewAt: old.lastReviewAt ? new Date(old.lastReviewAt) : null,
      }
    : scheduler.newCard({ now });
  const result = scheduler.review({ card, grade, now });
  return {
    ...s,
    deck: { ...s.deck, [key]: { ...result.card, fsrsModel: "fsrs-7" } },
    events: [
      ...s.events,
      { key, grade, at: +now, date: day(now), ms, fresh: !old, transfer },
    ],
  };
}
export function restore(raw: string, ids: Set<string>): State {
  const s = JSON.parse(raw),
    bad = () => {
      throw Error("備份格式或版本不符");
    };
  const valid = (k: string) => /^[LP]:/.test(k) && ids.has(k.slice(2));
  if (
    !s ||
    s.version !== 1 ||
    Object.entries(initial()).some(
      ([k, v]) =>
        s[k] == null ||
        typeof s[k] !== typeof v ||
        Array.isArray(v) !== Array.isArray(s[k]),
    ) ||
    !Number.isInteger(s.retention) ||
    s.retention < 85 ||
    s.retention > 95
  )
    bad();
  for (const k of ["listen", "speak", "rest"])
    if (!Number.isInteger(s[k]) || s[k] < 0 || s[k] > (k === "rest" ? 7 : 100))
      bad();
  for (const k of ["stars", "passed"])
    if (!s[k].every((x: unknown) => typeof x === "string")) bad();
  for (const [k, c] of Object.entries(s.deck) as [string, any][])
    if (
      !valid(k) ||
      c?.fsrsModel !== "fsrs-7" ||
      !Number.isFinite(Date.parse(c.dueAt)) ||
      !Number.isFinite(Date.parse(c.lastReviewAt)) ||
      ![
        "stability",
        "stabilityFast",
        "difficulty",
        "reps",
        "state",
        "lapses",
        "scheduledDays",
        "learningStep",
      ].every((f) => Number.isFinite(c[f]))
    )
      bad();
  if (
    !s.events.every(
      (e: Event) =>
        valid(e.key) &&
        s.deck[e.key] &&
        [1, 2, 3, 4].includes(e.grade) &&
        typeof e.date === "string" &&
        Number.isFinite(e.at) &&
        Number.isFinite(e.ms),
    )
  )
    bad();
  if (
    !Object.values(s.notes).every((x) => typeof x === "string") ||
    !Object.values(s.captures).every(
      (x) => Array.isArray(x) && x.every((y) => typeof y === "string"),
    )
  )
    bad();
  return s;
}
