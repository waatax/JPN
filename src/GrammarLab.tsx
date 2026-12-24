import { useState } from "react";
import { day } from "./engine";
import { shuffle, stop } from "./practice";
import { best, keepBest, type Props } from "./path-state";
import {
  grammarStages,
  grammarUnits,
  grammarContrasts,
  type GrammarUnit,
} from "./grammar-atlas";

function speakJa(text: string, rate = 1) {
  stop();
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = rate;
  window.speechSynthesis.speak(u);
}

function UnitCard({
  u,
  mastered,
  onPass,
}: {
  u: GrammarUnit;
  mastered: boolean;
  onPass: () => void;
}) {
  const [order] = useState(() => shuffle([0, 1, 2]));
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <section className={"gr-card " + (mastered ? "gr-done" : "")}>
      <div className="mat-head">
        <span className="pill">第 {u.stage} 階 · {u.category}</span>
        {mastered && <span className="tag-free">✓ 已掌握</span>}
      </div>
      <h2 lang="ja">{u.pattern}</h2>
      <p>
        <b>接續公式：</b>
        <span lang="ja">{u.formula}</span>
      </p>
      <p>
        <b>核心意象：</b>
        {u.coreImage}
      </p>
      <p className="asymmetry-note">
        <b>繁中母語陷阱：</b>
        {u.l1Trap}
      </p>
      <div className="pair">
        <div className="wall-card">
          <small className="eyebrow">禮貌體／書面示範</small>
          <p lang="ja" className="model">{u.polite[0]}</p>
          <p>{u.polite[1]}</p>
          <div className="row">
            <button type="button" onClick={() => speakJa(u.polite[0], 1)}>
              ▶ 朗讀
            </button>
            <button type="button" onClick={() => speakJa(u.polite[0], 0.78)}>
              慢速
            </button>
          </div>
        </div>
        <div className="wall-card">
          <small className="eyebrow">自然口語／實戰示範</small>
          <p lang="ja" className="model">{u.casual[0]}</p>
          <p>{u.casual[1]}</p>
          <div className="row">
            <button type="button" onClick={() => speakJa(u.casual[0], 1)}>
              ▶ 朗讀
            </button>
            <button type="button" onClick={() => speakJa(u.casual[0], 0.78)}>
              慢速
            </button>
          </div>
        </div>
      </div>
      {u.contrast && <p><small>辨析補充：{u.contrast}</small></p>}
      <div className="diag-box">
        <p>
          <strong>即測檢核：</strong>
          {u.check.q}
        </p>
        <div className="stack">
          {order.map((k) => (
            <button
              key={k}
              type="button"
              disabled={picked !== null}
              className={
                picked === null
                  ? ""
                  : k === u.check.answer
                    ? "yes"
                    : k === picked
                      ? "no"
                      : ""
              }
              onClick={() => {
                setPicked(k);
                if (k === u.check.answer) onPass();
              }}
            >
              <span lang="ja">{u.check.options[k]}</span>
            </button>
          ))}
        </div>
        {picked !== null && (
          <div role="status">
            <p className={picked === u.check.answer ? "yes" : "no"}>
              <strong>
                {picked === u.check.answer ? "✓ 答對了！" : "✕ 再對照核心意象："}
              </strong>{" "}
              {u.check.why}
            </p>
            {picked !== u.check.answer && (
              <button type="button" onClick={() => setPicked(null)}>
                再選一次
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function GrammarQuiz({
  scope,
  s,
  save,
}: Props & { scope: number }) {
  const pool =
    scope === 0
      ? grammarUnits
      : grammarUnits.filter((u) => u.stage === scope);
  const deal = () => shuffle(pool).slice(0, 10);
  const [queue, setQueue] = useState<GrammarUnit[]>(deal);
  const [baseLen] = useState(queue.length);
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const [order, setOrder] = useState(() => shuffle([0, 1, 2]));
  const [picked, setPicked] = useState<number | null>(null);
  const [doneRate, setDoneRate] = useState(-1);

  const u = queue[i];
  const restart = () => {
    const fresh = deal();
    setQueue(fresh);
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
            ? "達標！這批核心文法判斷相當穩固。"
            : "建議針對錯題回文法教室重看核心意象與陷阱。"}
        </p>
        <button type="button" className="primary" onClick={restart}>
          再測 10 題
        </button>
      </section>
    );

  if (!u) return null;

  return (
    <section>
      <small>
        {Math.min(i + 1, baseLen)} / {baseLen}
        {i >= baseLen && "　錯題回爐"}　·　第 {u.stage} 階 {u.category}
      </small>
      <h2>{u.check.q}</h2>
      <div className="stack">
        {order.map((k) => (
          <button
            key={k}
            type="button"
            disabled={picked !== null}
            className={
              picked === null
                ? ""
                : k === u.check.answer
                  ? "yes"
                  : k === picked
                    ? "no"
                    : ""
            }
            onClick={() => {
              setPicked(k);
              const ok = k === u.check.answer;
              if (i < baseLen) {
                if (ok) setRight(right + 1);
                else setQueue([...queue, u]);
              }
            }}
          >
            <span lang="ja">{u.check.options[k]}</span>
          </button>
        ))}
      </div>
      {picked !== null && (
        <div role="status" className="diag-box">
          <p className={picked === u.check.answer ? "yes" : "no"}>
            <strong>
              {picked === u.check.answer ? "✓ 正確！" : "✕ 壞話救命卡："}
            </strong>{" "}
            <span lang="ja">{u.pattern}</span> — {u.check.why}
          </p>
          <p>
            <small>陷阱提醒：{u.l1Trap}</small>
          </p>
          <button
            type="button"
            className="primary"
            onClick={() => {
              if (i + 1 >= queue.length) {
                const r = Math.round((right * 100) / baseLen);
                setDoneRate(r);
                save({
                  notes: {
                    ...keepBest(s, "grammar-" + scope, r),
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
      )}
    </section>
  );
}

export default function GrammarLab({
  s,
  save,
  at,
}: Props & { at?: string }) {
  const initialStage =
    at && /^[1-7]$/.test(at) ? Number(at) : 1;
  const initialTab =
    at === "contrast" ? "contrast" : at === "quiz" ? "quiz" : "units";
  const [tab, setTab] = useState<"units" | "contrast" | "quiz">(initialTab);
  const [stage, setStage] = useState<number>(initialStage);
  const [q, setQ] = useState("");

  const masteredCount = grammarUnits.filter(
    (u) => !!s.notes["path/gr/" + u.id],
  ).length;
  const term = q.trim().toLowerCase();
  const visible = grammarUnits.filter(
    (u) =>
      (stage === 0 || u.stage === stage) &&
      (!term ||
        [u.pattern, u.category, u.formula, u.coreImage, u.l1Trap, u.polite[0], u.casual[0]]
          .join(" ")
          .toLowerCase()
          .includes(term)),
  );

  return (
    <>
      <a href="#path">← 學習路徑</a>
      <div className="heading">
        <div>
          <small className="eyebrow">ZERO-TO-NATIVE GRAMMAR ATLAS · 70 UNITS × 14 CONTRASTS</small>
          <h1>全階文法藍圖與類義辨析</h1>
        </div>
        <span className="pill">
          已掌握 {masteredCount} / {grammarUnits.length} 單元
        </span>
      </div>
      <p>
        從第 1 階狀態句到第 7 階古典殘存與語體滑移，每條文法皆以「核心意象 × 繁中母語陷阱 ×
        禮貌／口語雙軌例句 × 即測檢核」徹底打通。
      </p>

      <div className="row" role="group" aria-label="文法實驗室分頁">
        {[
          ["units", "70 單元分階教室"],
          ["contrast", "14 大終極類義辨析表"],
          ["quiz", "綜合文法 10 題衝刺"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => {
              stop();
              setTab(id as "units" | "contrast" | "quiz");
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "units" && (
        <>
          <div className="row">
            <button
              type="button"
              aria-pressed={stage === 0}
              onClick={() => setStage(0)}
            >
              全部 70 單元
            </button>
            {grammarStages.map((st) => (
              <button
                key={st.stage}
                type="button"
                aria-pressed={stage === st.stage}
                onClick={() => setStage(st.stage)}
              >
                第 {st.stage} 階
              </button>
            ))}
          </div>
          {stage > 0 && (
            <p>
              <strong>{grammarStages[stage - 1].title}：</strong>
              {grammarStages[stage - 1].desc}
            </p>
          )}
          <div className="row">
            <input
              type="search"
              aria-label="搜尋文法或陷阱關鍵字"
              placeholder="搜尋句型、助詞或陷阱，例如 たら、わけ、敬語、授受"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <small>顯示 {visible.length} 單元</small>
          </div>
          {visible.map((u) => (
            <UnitCard
              key={u.id}
              u={u}
              mastered={!!s.notes["path/gr/" + u.id]}
              onPass={() =>
                save({
                  notes: {
                    ...s.notes,
                    ["path/gr/" + u.id]: day(),
                    ["path/act/focus/" + day()]: String(
                      Number(s.notes["path/act/focus/" + day()] || 0) + 1,
                    ),
                  },
                })
              }
            />
          ))}
        </>
      )}

      {tab === "contrast" && (
        <>
          <p>
            繁中學習者一輩子最容易混淆的 14 組日語系統對決表——遇到卡頓隨時回來一眼對照：
          </p>
          {grammarContrasts.map((ct) => (
            <section key={ct.id}>
              <small className="eyebrow">{ct.stage}</small>
              <h2>{ct.title}</h2>
              <p>{ct.summary}</p>
              <div className="table-wrap">
                <table className="gr-table">
                  <thead>
                    <tr>
                      <th>形式</th>
                      <th>核心功能</th>
                      <th>代表例句</th>
                      <th>繁中母語避坑</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ct.rows.map(([f, core, ex, caut]) => (
                      <tr key={f}>
                        <th scope="row" lang="ja">{f}</th>
                        <td>{core}</td>
                        <td lang="ja">{ex}</td>
                        <td>{caut}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </>
      )}

      {tab === "quiz" && (
        <>
          <div className="row">
            <button
              type="button"
              aria-pressed={stage === 0}
              onClick={() => setStage(0)}
            >
              全階混合
              {best(s, "grammar-0") ? `　${best(s, "grammar-0")}%` : ""}
            </button>
            {grammarStages.map((st) => (
              <button
                key={st.stage}
                type="button"
                aria-pressed={stage === st.stage}
                onClick={() => setStage(st.stage)}
              >
                第 {st.stage} 階
                {best(s, "grammar-" + st.stage)
                  ? `　${best(s, "grammar-" + st.stage)}%`
                  : ""}
              </button>
            ))}
          </div>
          <GrammarQuiz key={stage} scope={stage} s={s} save={save} />
        </>
      )}
    </>
  );
}
