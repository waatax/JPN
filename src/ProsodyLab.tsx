import { useState } from "react";
import { day } from "./engine";
import { Mic, play, shuffle, stop } from "./practice";
import { best, keepBest, type Props } from "./path-state";
import {
  pitchWords,
  inflectionAccentRules,
  compoundAccentRules,
  compoundAccentQuiz,
  devoicingItems,
  rendakuRules,
  rendakuQuiz,
  downstepSentences,
  type PitchWord,
  type ProsodyQuizItem,
} from "./prosody-data";

function speakJa(text: string, rate = 1) {
  stop();
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = rate;
  window.speechSynthesis.speak(u);
}

function playWord(w: PitchWord, rate = 1) {
  if (w.audio) play(w.audio, rate, w.ja);
  else speakJa(w.ja, rate);
}

// 繪製東京高低重音 SVG 視覺曲線（含降階核 ＼ 與接續助詞 が）
function PitchSvg({ w }: { w: PitchWord }) {
  const step = 46;
  const pad = 24;
  const width = pad * 2 + (w.moras.length - 1) * step;
  const pts = w.heights.map((h, i) => ({
    x: pad + i * step,
    y: h ? 18 : 48,
    particle: i === w.moras.length - 1,
    mora: w.moras[i],
    h,
  }));
  const path = pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`)
    .join(" ");
  return (
    <svg
      role="img"
      aria-label={`${w.ja}（${w.type}）高低曲線：${w.heights
        .map((h) => (h ? "高" : "低"))
        .join("→")}`}
      viewBox={`0 0 ${width} 82`}
      className="pitch-svg"
    >
      <path d={path} fill="none" stroke="#16564e" strokeWidth="2.5" />
      {pts.map((p, i) => (
        <g key={i}>
          {w.drop > 0 && i === w.drop - 1 && (
            <line
              x1={p.x + 14}
              y1="8"
              x2={p.x + 22}
              y2="28"
              stroke="#b8422e"
              strokeWidth="2.2"
            />
          )}
          <circle
            cx={p.x}
            cy={p.y}
            r="6"
            fill={p.particle ? "#fffefa" : p.h ? "#b8422e" : "#16564e"}
            stroke={p.particle ? "#16564e" : "none"}
            strokeWidth="2.2"
          />
          <text
            x={p.x}
            y="74"
            textAnchor="middle"
            fontSize="14"
            fill={p.particle ? "#536963" : "#193c40"}
            fontWeight={p.particle ? "400" : "700"}
          >
            {p.mora}
          </text>
        </g>
      ))}
    </svg>
  );
}

function ProsodyQuiz({
  items,
  saveKey,
  s,
  save,
}: Props & { items: ProsodyQuizItem[]; saveKey: string }) {
  const [queue, setQueue] = useState(() => shuffle(items));
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const [order, setOrder] = useState(() => shuffle([0, 1, 2]));
  const [picked, setPicked] = useState<number | null>(null);
  const [doneRate, setDoneRate] = useState(-1);
  const q = queue[i];

  const reset = () => {
    setQueue(shuffle(items));
    setI(0);
    setRight(0);
    setOrder(shuffle([0, 1, 2]));
    setPicked(null);
    setDoneRate(-1);
  };

  if (doneRate >= 0)
    return (
      <section role="status">
        <h2>{doneRate}%</h2>
        <p>
          {doneRate >= 80
            ? "法則掌握度達標！平常遇到新詞可立即套用驗證。"
            : "再複習上方規則後重跑一輪效果最好。"}
        </p>
        <button type="button" className="primary" onClick={reset}>
          再練一輪
        </button>
      </section>
    );

  if (!q) return null;

  return (
    <section>
      <small>
        {Math.min(i + 1, items.length)} / {items.length}
        {i >= items.length && "　錯題回爐"}
      </small>
      <h3>{q.prompt}</h3>
      <p>{q.zh}</p>
      <div className="stack">
        {order.map((k) => (
          <button
            key={k}
            type="button"
            disabled={picked !== null}
            className={
              picked === null
                ? ""
                : k === q.answer
                  ? "yes"
                  : k === picked
                    ? "no"
                    : ""
            }
            onClick={() => {
              setPicked(k);
              const ok = k === q.answer;
              if (i < items.length) {
                if (ok) setRight(right + 1);
                else setQueue([...queue, q]);
              }
              speakJa(q.say, 1);
            }}
          >
            <span lang="ja">{q.options[k]}</span>
          </button>
        ))}
      </div>
      {picked !== null && (
        <aside className="diag-box" role="status">
          <p className={picked === q.answer ? "yes" : "no"}>
            <strong>
              {picked === q.answer ? "✓ 答對了！" : "✕ 語音法則提示："}
            </strong>{" "}
            {q.trap}
          </p>
          <p>{q.why}</p>
          <div className="row">
            <button type="button" onClick={() => speakJa(q.say, 1)}>
              ▶ 重聽「{q.say}」
            </button>
            <button type="button" onClick={() => speakJa(q.say, 0.78)}>
              慢速 0.78x
            </button>
            <button
              type="button"
              className="primary"
              onClick={() => {
                if (i + 1 >= queue.length) {
                  const r = Math.round((right * 100) / items.length);
                  setDoneRate(r);
                  save({
                    notes: {
                      ...keepBest(s, saveKey, r),
                      ["path/act/focus/" + day()]: String(
                        Number(s.notes["path/act/focus/" + day()] || 0) + 1,
                      ),
                    },
                  });
                  return;
                }
                setI(i + 1);
                setPicked(null);
                setOrder(shuffle([0, 1, 2]));
              }}
            >
              下一題 →
            </button>
          </div>
        </aside>
      )}
    </section>
  );
}

const PITCH_TYPES = ["全部", "平板型 [0]", "頭高型 [1]", "中高型", "尾高型"] as const;

export default function ProsodyLab({ s, save, at }: Props & { at?: string }) {
  const initTab =
    at === "compound" || at === "rendaku" || at === "downstep" ? at : "pitch";
  const [tab, setTab] = useState<"pitch" | "compound" | "rendaku" | "downstep">(
    initTab,
  );
  const [typeFilter, setTypeFilter] =
    useState<(typeof PITCH_TYPES)[number]>("全部");

  const visibleWords = pitchWords.filter(
    (w) => typeFilter === "全部" || w.type === typeFilter,
  );

  return (
    <>
      <a href="#path">← 學習路徑</a>
      <small className="eyebrow">PROSODY & PITCH ACCENT MASTERCLASS</small>
      <h1>重音與韻律專修室</h1>
      <p>
        打破「單字全背對卻滿口外國腔」的最後一道語音牆：以視覺化東京音高曲線掌握四型重音、複合名詞重音法則、母音無聲化、連濁萊曼定律與整句階梯下降（Downstep）。
      </p>

      <div className="row" role="group" aria-label="韻律專修模組">
        {[
          ["pitch", "1. 四型重音曲線（24 詞）"],
          [
            "compound",
            "2. 複合詞與活用重音" +
              (best(s, "prosody-compound")
                ? ` ${best(s, "prosody-compound")}%`
                : ""),
          ],
          [
            "rendaku",
            "3. 無聲化 × 連濁萊曼定律" +
              (best(s, "prosody-rendaku")
                ? ` ${best(s, "prosody-rendaku")}%`
                : ""),
          ],
          ["downstep", "4. 整句階梯下降跟讀"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => {
              stop();
              setTab(id as "pitch" | "compound" | "rendaku" | "downstep");
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "pitch" && (
        <>
          <section className="callout-switch">
            <h2>如何看懂東京高低重音圖？</h2>
            <p>
              東京方言的核心規則只有兩條：① 第 1 拍與第 2
              拍高低必不相同（頭高「高→低」，其餘全為「低→高」句頭上昇）；②
              一個詞內最多只會驟降一次（紅斜線 <code>＼</code>
              即重音核）。空心圓圈是助詞「が」，用來一眼看穿「平板（不降）」與「尾高（助詞驟降）」的差別！
            </p>
          </section>
          <div className="row">
            {PITCH_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={typeFilter === t}
                onClick={() => setTypeFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="wall-grid">
            {visibleWords.map((w) => (
              <article key={w.id} className="wall-card">
                <div className="mat-head">
                  <span className="pill">{w.type}</span>
                  {w.audio && <span className="tag-free">離線音檔</span>}
                </div>
                <h3 lang="ja">
                  {w.ja}　<small>（{w.kana}）</small>
                </h3>
                <p>{w.zh}</p>
                <PitchSvg w={w} />
                <p>
                  <small>{w.tip}</small>
                </p>
                <div className="row">
                  <button type="button" onClick={() => playWord(w, 1)}>
                    ▶ 聽示範
                  </button>
                  <button type="button" onClick={() => playWord(w, 0.75)}>
                    慢速
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {tab === "compound" && (
        <>
          <section>
            <h2>複合名詞三大重音法則（背 3 條抵過背 3,000 個商務複合詞！）</h2>
            <dl className="sheet-grid">
              {compoundAccentRules.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.detail}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h2>複合詞重音實戰預測（12 題）</h2>
            <ProsodyQuiz
              key="compound"
              items={compoundAccentQuiz}
              saveKey="prosody-compound"
              s={s}
              save={save}
            />
          </section>
          {inflectionAccentRules.map((sec) => (
            <section key={sec.title}>
              <h2>{sec.title}</h2>
              <p>{sec.rule}</p>
              <div className="table-wrap">
                <table className="gr-table">
                  <thead>
                    <tr>
                      <th>原形</th>
                      <th>ます／否定</th>
                      <th>て・た／過去</th>
                      <th>ない／連用</th>
                      <th>規律重點</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sec.table.map(([b, m, t, n, note]) => (
                      <tr key={b}>
                        <th scope="row" lang="ja">{b}</th>
                        <td lang="ja">{m}</td>
                        <td lang="ja">{t}</td>
                        <td lang="ja">{n}</td>
                        <td>{note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </>
      )}

      {tab === "rendaku" && (
        <>
          <section>
            <h2>母音無聲化透視卡（12 組最高頻詞）</h2>
            <p>
              狹母音 <code>i / u</code> 夾在兩個無聲子音（k, s, t, sh, ch, h,
              p）之間或位處無核句末時，聲帶不震動只送氣流，但<strong>依然占滿一拍時長</strong>。虛線標記處即為無聲化音拍：
            </p>
            <div className="wall-grid">
              {devoicingItems.map((item) => (
                <div key={item.id} className="wall-card">
                  <div className="mora-row">
                    {item.moras.map((m, idx) => (
                      <span
                        key={idx}
                        lang="ja"
                        className={
                          "mora-chip " +
                          (item.devoiced.includes(idx) ? "devoiced" : "")
                        }
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                  <strong lang="ja">
                    {item.ja}　<small>{item.zh}</small>
                  </strong>
                  <p>
                    <small>{item.why}</small>
                  </p>
                  <button
                    type="button"
                    onClick={() => speakJa(item.ja, 0.92)}
                  >
                    ▶ 聽無聲化節奏
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2>連濁・萊曼定律（Lyman&apos;s Law）與促音化法則</h2>
            <dl className="sheet-grid">
              {rendakuRules.map((r) => (
                <div key={r.title}>
                  <dt>{r.title}</dt>
                  <dd>{r.detail}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2>連濁與促音化實戰測驗（12 題）</h2>
            <ProsodyQuiz
              key="rendaku"
              items={rendakuQuiz}
              saveKey="prosody-rendaku"
              s={s}
              save={save}
            />
          </section>
        </>
      )}

      {tab === "downstep" && (
        <>
          <section className="callout-switch">
            <h2>擺脫機器人朗讀：整句右傾階梯下降（Downstep）</h2>
            <p>
              日語整句話中，每跨過一個帶重音核（<code>＼</code>
              ）的文節，下一個文節的音高山峰就會比前一個稍低一階，整句呈現自然向右緩傾的旋律線。對著下方階梯圖跟讀並錄音自聽！
            </p>
          </section>
          {downstepSentences.map((ds) => (
            <section key={ds.id}>
              <small className="eyebrow">{ds.stage}</small>
              <h2 lang="ja">{ds.ja}</h2>
              <p lang="ja">{ds.marked}</p>
              <p>{ds.zh}</p>
              <div className="downstep-bars" aria-label="文節音高階梯示意">
                {ds.phrases.map((ph, idx) => (
                  <div key={idx} className="ds-step">
                    <div
                      className="ds-bar"
                      style={{ height: `${ph.peak * 11 + 14}px` }}
                    />
                    <span lang="ja">{ph.text}</span>
                  </div>
                ))}
              </div>
              <p>
                <small>{ds.focus}</small>
              </p>
              <div className="row">
                <button type="button" onClick={() => speakJa(ds.ja, 1)}>
                  ▶ 常速示範
                </button>
                <button type="button" onClick={() => speakJa(ds.ja, 0.78)}>
                  慢速跟讀
                </button>
              </div>
              <Mic />
            </section>
          ))}
        </>
      )}
    </>
  );
}
