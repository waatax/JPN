import { useEffect, useRef, useState } from "react";
import { stop, shuffle } from "./practice";
import type { State } from "./engine";
import data from "./words.json";

type Word = (typeof data.topics)[number]["words"][number];
// 跟讀順序：日 → 中 → 日 → 中 → 日 → 中 → 日 → 日（與整組 MP3 相同）
const ORDER = ["ja", "zh", "ja", "zh", "ja", "zh", "ja", "ja"] as const;
const time = (s: number) =>
  Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
let clip: HTMLAudioElement | undefined;
function sound(file: string, rate = 1) {
  return new Promise<number>((done) => {
    clip?.pause();
    const a = (clip = new Audio("./audio/" + file + ".mp3"));
    a.playbackRate = rate;
    a.onended = () => done(a.duration || 1);
    a.onerror = () => done(0);
    a.play().catch(() => done(0));
  });
}

export function Words({
  s,
  start,
}: {
  s: State;
  start: (keys: string[]) => void;
}) {
  const [t, setT] = useState(0),
    [i, setI] = useState(0),
    [hide, setHide] = useState<"" | "zh" | "ja">(""),
    [open, setOpen] = useState(false),
    [step, setStep] = useState(-1),
    [auto, setAuto] = useState(false),
    [rate, setRate] = useState(1),
    [follow, setFollow] = useState(""),
    token = useRef(0),
    autoRef = useRef(false),
    player = useRef<HTMLAudioElement>(null);
  const topic = data.topics[t],
    w = topic.words[i],
    learned = (x: Word) => !!s.deck["L:" + x.id] || !!s.deck["P:" + x.id];
  useEffect(() => halt, []);
  function halt() {
    token.current++;
    clip?.pause();
    stop();
    setStep(-1);
  }
  function pick(n: number) {
    halt();
    setI(n);
    setOpen(false);
  }
  function choose(n: number) {
    halt();
    player.current?.pause();
    setT(n);
    setI(0);
    setOpen(false);
    setFollow("");
  }
  async function loop(from = i) {
    player.current?.pause();
    const my = ++token.current;
    for (let n = from; n < topic.words.length; n++) {
      const x = topic.words[n];
      setI(n);
      setOpen(false);
      for (let k = 0; k < ORDER.length; k++) {
        if (my !== token.current) return;
        setStep(k);
        const d = await sound(ORDER[k] === "ja" ? x.id : x.id + "-zh", rate);
        if (my !== token.current) return;
        // 最後兩次日語後面留跟讀時間
        await wait(k >= ORDER.length - 2 ? Math.max(900, d * 1000 + 500) : 500);
      }
      if (!autoRef.current) break;
    }
    if (my === token.current) setStep(-1);
  }
  function track() {
    const a = player.current;
    if (!a) return;
    const now = topic.words
      .filter((x) => x.at !== null && x.at <= a.currentTime)
      .at(-1);
    if (now && now.id !== follow) {
      setFollow(now.id);
      setI(topic.words.indexOf(now));
      setOpen(true);
    }
  }
  const fresh = topic.words.filter((x) => !learned(x)),
    keys = (list: Word[]) => list.flatMap((x) => ["L:" + x.id, "P:" + x.id]);
  const showJa = hide !== "ja" || open,
    showZh = hide !== "zh" || open;
  return (
    <>
      <h1>單字閃卡</h1>
      <p>
        8 組常用單字與短語，每組 50
        個：數字、時間、問候、人物、飲食、交通、購物生活、動詞形容詞。每個字的跟讀順序都是
        <b>日 → 中 → 日 → 中 → 日 → 中 → 日 → 日</b>
        ，可以整組下載 MP3 帶著聽，也可以在這裡一張一張練。
      </p>
      <div className="row" role="group" aria-label="主題">
        {data.topics.map((x, n) => (
          <button key={x.file} aria-pressed={t === n} onClick={() => choose(n)}>
            {n + 1}. {x.name}
          </button>
        ))}
      </div>

      <section className="words-player">
        <h2>
          整組跟讀 MP3 · {topic.name}
          {topic.dur ? "　" + time(topic.dur) : ""}
        </h2>
        <audio
          ref={player}
          key={topic.file}
          controls
          preload="none"
          src={"./words/" + topic.file + ".mp3"}
          onPlay={halt}
          onTimeUpdate={track}
          onRateChange={(e) => setRate(e.currentTarget.playbackRate)}
        />
        <div className="row">
          <a
            className="btn"
            href={"./words/" + topic.file + ".mp3"}
            download={`JPN-${topic.file}-${topic.name}.mp3`}
          >
            ⬇ 下載 MP3
          </a>
          <label>
            速度{" "}
            <select
              value={rate}
              onChange={(e) => {
                const r = Number(e.target.value);
                setRate(r);
                if (player.current) player.current.playbackRate = r;
              }}
            >
              {[0.8, 1, 1.25].map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
          </label>
        </div>
        <small>播放整組時，下方閃卡會跟著換到目前的字。</small>
      </section>

      <section className="flash" aria-live="polite">
        <small>
          {topic.name}　{i + 1} / {topic.words.length}
          {learned(w) ? "　·　已在複習" : ""}
        </small>
        <button
          className="flash-card"
          onClick={() => setOpen(true)}
        >
          <span lang="ja" className="flash-ja">
            {showJa ? w.ja : "？"}
          </span>
          {showJa && w.kana !== w.ja && (
            <span lang="ja" className="flash-kana">
              {w.kana}
            </span>
          )}
          <span className="flash-zh">{showZh ? w.zh : "（想想中文意思）"}</span>
          {open && w.note && <small>{w.note}</small>}
        </button>
        <ol className="flash-steps" aria-label="跟讀順序">
          {ORDER.map((k, n) => (
            <li key={n} className={step === n ? "on" : ""}>
              {k === "ja" ? "日" : "中"}
            </li>
          ))}
        </ol>
        <div className="row">
          {step < 0 ? (
            <button className="primary" onClick={() => loop()}>
              ▶ 日中跟讀
            </button>
          ) : (
            <button className="primary" onClick={halt}>
              ■ 停止
            </button>
          )}
          <button onClick={() => (halt(), sound(w.id, rate))}>日語</button>
          <button onClick={() => (halt(), sound(w.id, 0.72))}>慢速</button>
          <button onClick={() => (halt(), sound(w.id + "-zh"))}>中文</button>
        </div>
        <div className="row">
          <button disabled={i === 0} onClick={() => pick(i - 1)}>
            ← 上一個
          </button>
          <button
            disabled={i === topic.words.length - 1}
            onClick={() => pick(i + 1)}
          >
            下一個 →
          </button>
          <button
            onClick={() => pick(Math.floor(Math.random() * topic.words.length))}
          >
            隨機
          </button>
        </div>
        <div className="row">
          <label>
            <input
              type="checkbox"
              checked={auto}
              onChange={(e) => {
                autoRef.current = e.target.checked;
                setAuto(e.target.checked);
              }}
            />{" "}
            跟讀完自動換下一個
          </label>
          <label>
            卡片{" "}
            <select
              value={hide}
              onChange={(e) => (
                setHide(e.target.value as typeof hide),
                setOpen(false)
              )}
            >
              <option value="">全部顯示</option>
              <option value="zh">遮中文：看日語想意思</option>
              <option value="ja">遮日語：看中文說日語</option>
            </select>
          </label>
        </div>
      </section>

      <section>
        <h2>練習並加入複習</h2>
        <p>
          用句庫同一套練習：先聽日語選意思，再看中文說日語；答完會依記憶程度排進複習。本組還有{" "}
          {fresh.length} 個新字。
        </p>
        <div className="row">
          <button
            className="primary"
            disabled={!fresh.length}
            onClick={() => start(keys(shuffle(fresh).slice(0, 10)))}
          >
            練 10 個新字
          </button>
          <button
            onClick={() => start(keys(shuffle(topic.words).slice(0, 10)))}
          >
            隨機 10 個
          </button>
          <button onClick={() => start(keys(topic.words))}>整組 50 個</button>
        </div>
      </section>

      <section>
        <h2>本組 50 個</h2>
        <div className="word-grid">
          {topic.words.map((x, n) => (
            <button
              key={x.id}
              className={"word" + (n === i ? " on" : "")}
              aria-current={n === i ? "true" : undefined}
              onClick={() => (pick(n), sound(x.id, rate))}
            >
              <b lang="ja">{x.ja}</b>
              {x.kana !== x.ja && <small lang="ja">{x.kana}</small>}
              <span>{x.zh}</span>
              {learned(x) && <small>✓ 複習中</small>}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
