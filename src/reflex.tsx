import { useState, useEffect } from "react";
import { by, shuffle, play, Sound, Mic } from "./practice";
import { day, offset, rate, type State } from "./engine";
export function Reflex({
  s,
  save,
  id,
}: {
  s: State;
  save: (p: Partial<State>) => Promise<void>;
  id: string;
}) {
  const [start, time] = useState(0),
    [result, show] = useState("");
  const [options] = useState(() =>
    shuffle([
      id,
      ...shuffle(
        Array.from({ length: 70 }, (_, i) => "W" + i).filter((x) => x !== id),
      ).slice(0, 2),
    ]),
  );
  const key = "reflex/" + id,
    dates = (s.notes[key] || "").split(",").filter(Boolean);
  async function check(x: string) {
    const ms = Date.now() - start,
      ok = x === id,
      qualified = ok && ms <= 1500,
      prior = dates.includes(day());
    let next = prior
      ? dates
      : qualified
        ? [...(dates.includes(offset(-1)) ? dates : []), day()].slice(-3)
        : dates.filter((d) => d !== offset(-1));
    let handoff = next.length === 3 && !prior && !s.deck["P:" + id];
    show(
      (ok ? "答對了" : "再聽一次") +
        " · " +
        (ms / 1000).toFixed(2) +
        " 秒" +
        (handoff ? " · 已移交產出複習" : ""),
    );
    const state = handoff ? await rate(s, "P:" + id, 3, ms) : s;
    await save({ ...state, notes: { ...s.notes, [key]: next.join(",") } });
  }
  return (
    <aside>
      <p>
        看到中文後選出日語。連續三天在 1.5
        秒內答對，會自動加入產出複習。每天最多記一次達標。
      </p>
      {!start || result ? (
        <button
          onClick={() => {
            show("");
            time(Date.now());
          }}
        >
          開始反應測驗
        </button>
      ) : (
        <>
          <h3>{by[id].zh}</h3>
          {options.map((x) => (
            <button key={x} onClick={() => check(x)}>
              {by[x].ja}
            </button>
          ))}
        </>
      )}
      <p role="status">
        {result}　最近達標日 {dates.join("、") || "尚無"}
      </p>
    </aside>
  );
}
export function Quick({ timer }: { timer: boolean }) {
  const [id, pick] = useState(""),
    [left, time] = useState(-1);
  useEffect(() => {
    if (left <= 0) return;
    let t = setTimeout(() => time(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return (
    <section>
      <h2>3 秒應答</h2>
      <p>聽完店員的提問，立刻說出自己的回應。每題都可以有不同答案。</p>
      <button
        onClick={() => {
          let x =
            "S" + Math.floor(Math.random() * 3) + Math.floor(Math.random() * 3);
          pick(x);
          time(-1);
          play(x + "q");
        }}
      >
        抽一題並播放
      </button>
      {id && (
        <>
          <Sound id={id + "q"} />
          {left < 0 ? (
            <button onClick={() => time(timer ? 3 : 0)}>
              {timer ? "開始 3 秒倒數" : "顯示示範"}
            </button>
          ) : left > 0 ? (
            <h2>{left}</h2>
          ) : (
            <>
              <p>{by[id + "q"].ja}</p>
              <h3>{by[id].ja}</h3>
              <p>{by[id].zh}</p>
              <Sound id={id} />
              <Mic key={id} id={id} />
            </>
          )}
        </>
      )}
    </section>
  );
}
