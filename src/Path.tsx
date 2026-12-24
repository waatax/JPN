import { useState } from "react";
import { shuffle } from "./practice";
import { day, offset, type State } from "./engine";
import {
  stages,
  skills,
  gates,
  placement,
  dailyPlan,
  tally,
  total,
  forecast,
  type Item,
  type Skill,
} from "./path-data";
import {
  fiveWalls,
  stageMastery,
  parseProfile,
  serializeProfile,
  asymmetryAdvice,
  type MaterialItem,
  type SkillProfile,
} from "./mastery-curriculum";

type Props = { s: State; save: (p: Partial<State>) => Promise<void> };
export const best = (s: State, key: string) =>
  Number(s.notes["path/best/" + key] || 0);
export const keepBest = (s: State, key: string, rate: number) => ({
  ...s.notes,
  ["path/best/" + key]: String(Math.max(rate, best(s, key))),
});
const stageOf = (s: State) => {
  const v = s.notes["path/stage"];
  return v === undefined || !stages[+v] ? -1 : +v;
};
const passed = (s: State, n: number) =>
  gates(n).map((g, i) =>
    g.key ? best(s, g.key) >= g.need! : !!s.notes[`path/gate/${n}-${i}`],
  );
const logged = (s: State) => total(tally(s.notes)) / 60;
export const hoursOf = (s: State) =>
  Number(s.notes["path/base"] || 0) + logged(s);
const drill = (key: string, n: number) => {
  const kind = key.split("-")[0];
  return "train/" + kind + (n ? "/" + n : "") + (kind === "read" ? "a" : "");
};
const dayNumber = () => Math.floor(Date.parse(day()) / 86400000);

function setStage(
  s: State,
  save: Props["save"],
  n: number,
  reset: boolean,
  extra: Record<string, string> = {},
) {
  const notes: State["notes"] = {
    ...s.notes,
    ...extra,
    "path/stage": String(n),
  };
  // 重新定級時，把累計時數對齊該階起點；過關升級則保留實際累計
  if (reset)
    notes["path/base"] = String(Math.max(0, stages[n].hours[0] - logged(s)));
  return save({ notes });
}

export function Today({ s, save }: Props) {
  const n = stageOf(s),
    minutes = Number(s.notes["path/minutes"] || 30),
    profile = parseProfile(s.notes["path/profile"]);
  if (n < 0)
    return (
      <section className="path-start">
        <h2>從零到精通，先找到你的起點</h2>
        <p>
          八個階段、十大基本功訓練器、每日聽說讀寫計畫。完全沒學過，直接從第 0
          階開始。
        </p>
        <div className="row">
          <button
            className="primary"
            onClick={() => setStage(s, save, 0, true)}
          >
            我是零基礎，從頭開始
          </button>
          <a className="btn" href="#path/test">
            學過一些，測起點
          </a>
        </div>
      </section>
    );
  const key = "path/day/" + day(),
    done = (s.notes[key] || "").split(",").filter(Boolean);
  const has = (x: Item) => done.some((d) => d.startsWith(x.skill + ":"));
  const plan = dailyPlan(n, minutes, dayNumber(), profile);
  const adv = profile ? asymmetryAdvice(profile) : null;
  return (
    <section className="path-start">
      <div className="heading">
        <h2>今天的計畫</h2>
        <a href={"#path/" + n}>
          第 {n} 階　{stages[n].name} →
        </a>
      </div>
      {adv && adv.gap >= 2 && (
        <p className="asymmetry-note">
          <strong>偏科補齊啟動中：</strong>
          優先以第 {adv.weakLv} 階任務補強「{adv.weakSkill}」（
          <a href="#path/test">重測校準</a>）
        </p>
      )}
      <ul className="plan">
        {plan.map((x) => (
          <li key={x.skill} className={has(x) ? "on" : ""}>
            <b>{x.skill}</b>
            <a href={"#" + x.href}>
              {x.label}
              {x.stageTag !== undefined && `（補第 ${x.stageTag} 階）`}
            </a>
            <span>{x.minutes} 分</span>
            <button
              aria-pressed={has(x)}
              aria-label={(has(x) ? "✓ 完成" : "標記完成") + " " + x.skill}
              onClick={() =>
                save({
                  notes: {
                    ...s.notes,
                    [key]: (has(x)
                      ? done.filter((d) => !d.startsWith(x.skill + ":"))
                      : [...done, x.skill + ":" + x.minutes]
                    ).join(","),
                  },
                })
              }
            >
              {has(x) ? "✓ 完成" : "標記完成"}
            </button>
          </li>
        ))}
      </ul>
      <label>
        每天可用時間{" "}
        <select
          value={minutes}
          onChange={(e) =>
            save({ notes: { ...s.notes, "path/minutes": e.target.value } })
          }
        >
          {[15, 30, 60, 90, 120, 180].map((m) => (
            <option key={m} value={m}>
              {m} 分鐘
            </option>
          ))}
        </select>
      </label>
      {minutes < 45 && (
        <small>時間不多時，隔天輪流練「聽說」和「讀寫」。</small>
      )}
    </section>
  );
}

function Placement({ s, save }: Props) {
  const [n, go] = useState(0),
    [i, step] = useState(0),
    [right, add] = useState(0),
    [end, finish] = useState(-1),
    [order, mix] = useState(() => shuffle([0, 1, 2])),
    [profile, setProfile] = useState<SkillProfile | null>(null);

  if (end >= 0) {
    const activeProfile: SkillProfile = profile ?? {
      聽: Math.max(0, end - (end > 2 ? 1 : 0)),
      說: Math.max(0, end - (end > 1 ? 1 : 0)),
      讀: end,
      寫: Math.max(0, end - (end > 1 ? 1 : 0)),
    };
    const adv = asymmetryAdvice(activeProfile);
    return (
      <>
        <section>
          <h2>
            建議從第 {end} 階「{stages[end].name}」開始
          </h2>
          <p>
            這個測驗只看閱讀和語感。
            {end > 1 && "如果你很少開口或動筆，說和寫請從前一階的任務做起。"}
          </p>
          <div className="row">
            <button
              className="primary"
              onClick={async () => {
                await setStage(s, save, end, true, { "path/profile": "" });
                location.hash = "path/" + end;
              }}
            >
              從第 {end} 階開始
            </button>
            <a className="btn" href="#path">
              自己選階段
            </a>
          </div>
        </section>
        <section>
          <h2>四技偏科細部校準（繁中學習者必做）</h2>
          <p>
            繁中母語者常因漢字優勢讓「讀」超前「聽・說・寫」1～2
            階。依你目前的真實體感調整四技所在階段，系統會為弱項自動調配每日補齊任務：
          </p>
          <div className="profile-grid">
            {skills.map((sk) => (
              <label key={sk}>
                <strong>{sk}</strong>
                <select
                  aria-label={sk + "目前程度"}
                  value={activeProfile[sk]}
                  onChange={(e) =>
                    setProfile({
                      ...activeProfile,
                      [sk]: Number(e.target.value),
                    })
                  }
                >
                  {stages.map((st, idx) => (
                    <option key={idx} value={idx}>
                      第 {idx} 階 {st.name}（{st.level}）
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <aside className="diag-box">
            <p>
              <strong>診斷結果：</strong>
              {adv.summary}
            </p>
            <p>{adv.action}</p>
          </aside>
          <button
            type="button"
            className="primary"
            onClick={async () => {
              await setStage(s, save, adv.recommended, true, {
                "path/profile": serializeProfile(activeProfile),
              });
              location.hash = "path/" + adv.recommended;
            }}
          >
            套用四技平衡處方（主進度第 {adv.recommended} 階）→
          </button>
        </section>
      </>
    );
  }
  const item = placement[n][i];
  function answer(k: number) {
    const hits = right + (k === 0 ? 1 : 0);
    mix(shuffle([0, 1, 2]));
    if (i < 2) {
      step(i + 1);
      add(hits);
    } else if (hits < 2) finish(n);
    else if (n === placement.length - 1) finish(n + 1);
    else {
      go(n + 1);
      step(0);
      add(0);
    }
  }
  return (
    <section>
      <small>
        第 {n} 階程度　{i + 1} / 3
      </small>
      <h2>{item.q}</h2>
      <div className="stack">
        {order.map((k) => (
          <button key={k} onClick={() => answer(k)}>
            {item.options[k]}
          </button>
        ))}
        <button className="text" onClick={() => answer(-1)}>
          不知道
        </button>
      </div>
    </section>
  );
}

function MaterialList({ items }: { items: MaterialItem[] }) {
  return (
    <ul className="mat-list">
      {items.map((m) => (
        <li key={m.category + m.name}>
          <div className="mat-head">
            <span className="pill">{m.category}</span>
            <span className={m.free ? "tag-free" : "tag-ref"}>
              {m.free ? "免費／站內" : "經典參考書／付費服務"}
            </span>
          </div>
          <strong>
            {m.href ? (
              m.href.startsWith("http") ? (
                <a href={m.href} target="_blank" rel="noreferrer">
                  {m.name} ↗
                </a>
              ) : (
                <a href={m.href}>{m.name} →</a>
              )
            ) : (
              m.name
            )}
          </strong>
          <p>{m.note}</p>
        </li>
      ))}
    </ul>
  );
}

function StagePage({ s, save, n }: Props & { n: number }) {
  const x = stages[n],
    deep = stageMastery[n],
    list = gates(n),
    ok = passed(s, n),
    now = stageOf(s);
  return (
    <>
      <a href="#path">← 全部階段</a>
      <div className="heading">
        <div>
          <small className="eyebrow">
            第 {n} 階　{x.level}
          </small>
          <h1>{x.name}</h1>
        </div>
        {now === n ? (
          <span className="pill">目前階段</span>
        ) : (
          <button onClick={() => setStage(s, save, n, true)}>
            設為目前階段
          </button>
        )}
      </div>
      <p className="lead">{x.goal}</p>
      <p>
        累計 {x.hours[0]}～{x.hours[1]}
        {n === stages.length - 1 && " 以上"} 小時　·　{x.words}
      </p>

      <section className="callout-switch">
        <h2>本階去中文化分水嶺與每週節奏</h2>
        <p>
          <strong>去中文化策略：</strong>
          {deep.l1Switch}
        </p>
        <p>
          <strong>每週 6＋1 實戰節奏：</strong>
          {deep.weeklyRhythm}
        </p>
      </section>

      <div className="four">
        {skills.map((k, i) => (
          <section key={k}>
            <h2>
              {k}　<small>{x.mix[i]}% 時間</small>
            </h2>
            <p>{x.can[k]}</p>
            <ul>
              {x.tasks[k].map((t) => (
                <li key={t.label}>
                  <a href={"#" + t.href}>{t.label}</a>
                </li>
              ))}
            </ul>
            <details>
              <summary>本階「{k}」教學法與避坑</summary>
              <p>
                <b>方法：</b>
                {deep.protocols[k].method}
              </p>
              <p>
                <b>做法：</b>
                {deep.protocols[k].routine}
              </p>
              <p>
                <b>避坑：</b>
                {deep.protocols[k].pitfall}
              </p>
            </details>
          </section>
        ))}
      </div>

      <section>
        <h2>本階核心語言課綱（直通站內練習）</h2>
        <div className="wall-grid">
          {deep.syllabus.map((mod) => (
            <div key={mod.title} className="wall-card">
              <h3>{mod.title}</h3>
              <ul>
                {mod.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <a className="btn" href={"#" + mod.href}>
                {mod.cta} →
              </a>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>本階重點</h2>
        <ul>
          {x.focus.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <p>
          <b>常見卡關：</b>
          {x.trap}
        </p>
      </section>

      <section>
        <h2>
          過關檢核　{ok.filter(Boolean).length} / {list.length}
        </h2>
        <ul className="gates">
          {list.map((g, i) => (
            <li key={i} className={ok[i] ? "on" : ""}>
              <b>{g.skill}</b>
              {g.key ? (
                <span>
                  {g.text}
                  <small>
                    {" "}
                    {g.key.startsWith("write")
                      ? ok[i]
                        ? "已完成"
                        : "尚未完成"
                      : `最佳 ${best(s, g.key)}%`}
                  </small>
                  {!ok[i] && (
                    <>
                      　<a href={"#" + drill(g.key, n)}>去練習 →</a>
                    </>
                  )}
                </span>
              ) : (
                <label>
                  <input
                    type="checkbox"
                    checked={ok[i]}
                    onChange={() =>
                      save({
                        notes: {
                          ...s.notes,
                          [`path/gate/${n}-${i}`]: ok[i] ? "" : day(),
                        },
                      })
                    }
                  />
                  {g.text}
                </label>
              )}
            </li>
          ))}
        </ul>
        <p>
          <b>站外驗證：</b>
          {x.proof}
        </p>
        <p>
          站內題量有限，全部通過只代表可以往前走。站外驗證才看得出真實能力。
        </p>
        {ok.every(Boolean) && n < stages.length - 1 && (
          <button
            className="primary"
            onClick={async () => {
              await setStage(s, save, n + 1, false);
              location.hash = "path/" + (n + 1);
            }}
          >
            進入第 {n + 1} 階 →
          </button>
        )}
      </section>

      <section>
        <h2>本階學習資料全方案</h2>
        <p>
          依「站內主力、聽力影音、閱讀書單、工具語料庫、輸出管道」整理本階經查證之免費與經典教材：
        </p>
        <MaterialList items={deep.materials} />
      </section>

      <section>
        <h2>免費教材</h2>
        <ul>
          {x.links.map((l) => (
            <li key={l.href + l.label}>
              <a href={l.href} target="_blank" rel="noreferrer">
                {l.label} ↗
              </a>
            </li>
          ))}
        </ul>
      </section>
      <div className="row">
        {n > 0 && (
          <a className="btn" href={"#path/" + (n - 1)}>
            ← {stages[n - 1].name}
          </a>
        )}
        {n < stages.length - 1 && (
          <a className="btn" href={"#path/" + (n + 1)}>
            {stages[n + 1].name} →
          </a>
        )}
      </div>
    </>
  );
}

const MAT_CATS = [
  "全部",
  "站內主力",
  "聽力與影音",
  "閱讀與書單",
  "工具與語料庫",
  "口說與寫作輸出",
] as const;

export default function Path({ s, save, at }: Props & { at?: string }) {
  const now = stageOf(s),
    [goal, aim] = useState(4),
    [matStage, setMatStage] = useState(Math.max(0, now)),
    [matCat, setMatCat] = useState<(typeof MAT_CATS)[number]>("全部"),
    minutes = Number(s.notes["path/minutes"] || 30),
    profile = parseProfile(s.notes["path/profile"]);
  if (at === "test")
    return (
      <>
        <a href="#path">← 全部階段</a>
        <h1>測起點</h1>
        <Placement s={s} save={save} />
      </>
    );
  if (at && stages[+at])
    return <StagePage key={at} s={s} save={save} n={+at} />;
  const month = tally(s.notes, offset(-27)),
    sum = skills.reduce((a, k) => a + month[k], 0),
    [lo, hi] = forecast(goal, hoursOf(s), minutes);
  const span = (m: number) =>
    m < 12 ? m + " 個月" : (m / 12).toFixed(1).replace(".0", "") + " 年";
  const stageMats = stageMastery[matStage].materials.filter(
    (m) => matCat === "全部" || m.category === matCat,
  );
  const adv = profile ? asymmetryAdvice(profile) : null;

  return (
    <>
      <h1>從零到精通</h1>
      <p className="lead">
        八階段四技教學主幹 × 五道去中文化天花板 × 十大基本功訓練器 ×
        全階段免費與經典學習資料方案。
      </p>
      <Today s={s} save={save} />

      {adv && profile && (
        <section>
          <h2>你的四技偏科診斷</h2>
          <div className="row">
            {skills.map((sk) => (
              <span key={sk} className="pill">
                {sk}：第 {profile[sk]} 階（{stages[profile[sk]].level}）
              </span>
            ))}
          </div>
          <p>{adv.summary}</p>
          <p>{adv.action}</p>
          <div className="row">
            <a className="btn" href="#path/test">
              重新測起點與校準
            </a>
            <button
              type="button"
              onClick={() => save({ notes: { ...s.notes, "path/profile": "" } })}
            >
              關閉偏科覆寫
            </button>
          </div>
        </section>
      )}

      <ol className="ladder">
        {stages.map((x, n) => {
          const ok = passed(s, n);
          return (
            <li key={x.name} className={now === n ? "now" : ""}>
              <a href={"#path/" + n}>
                <b>{n}</b>
                <span>
                  <strong>{x.name}</strong>
                  <small>{x.level}</small>
                </span>
                <span>{x.goal}</span>
                <small>
                  {now === n ? "目前階段　" : ""}
                  過關 {ok.filter(Boolean).length} / {ok.length}
                </small>
              </a>
            </li>
          );
        })}
      </ol>
      <p>
        <a href="#path/test">不確定自己在哪一階或有偏科？測起點與四技校準 →</a>
      </p>

      <section>
        <h2>從小白到母語：五道必破天花板與去中文化分水嶺</h2>
        <p>
          多數繁中學習者不是不努力，而是在以下五道轉換點用舊方法硬撐。點進對應訓練直接破壁：
        </p>
        <div className="wall-grid">
          {fiveWalls.map((w) => (
            <article key={w.id} className="wall-card">
              <small className="eyebrow">
                {w.stages}　·　{w.hours}
              </small>
              <h3>{w.title}</h3>
              <p>
                <b>去中文化指標：</b>
                {w.l1Switch}
              </p>
              <p>
                <b>典型卡關：</b>
                {w.symptom}
              </p>
              <p>
                <b>破壁解法：</b>
                {w.breakthrough}
              </p>
              <a className="btn" href={"#" + w.href}>
                {w.cta} →
              </a>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2>十大基本功練習</h2>
        <p>
          從假名音拍、助詞自他動詞、漢字音讀防雷，一路涵蓋到分級讀物連播 CPM、自然搭配詞校訂、三稿寫作與壓縮口說：
        </p>
        <div className="row">
          {[
            ["kana", "1. 假名快認"],
            ["ears", "2. 聽音辨義"],
            ["particles/" + Math.min(4, Math.max(1, now)), "3. 助詞與自他動詞"],
            ["kanji", "4. 漢字音讀與防雷"],
            ["verbs/" + Math.min(4, Math.max(1, now)), "5. 動詞活用"],
            ["dictation/" + Math.max(1, now), "6. 智慧聽寫"],
            ["read", "7. 分級讀物・CPM"],
            ["collocations", "8. 自然搭配與校訂"],
            ["write/" + Math.max(0, now), "9. 寫作與診斷"],
            ["speak/" + Math.max(0, now), "10. 壓縮口說"],
          ].map(([h, l]) => (
            <a key={h} className="btn" href={"#train/" + h}>
              {l}
            </a>
          ))}
        </div>
      </section>

      <section>
        <h2>全階段學習資料方案總覽</h2>
        <p>
          不知道這個程度該聽什麼播客、看什麼書、查哪本辭典？選擇階段與資源分類，取得完整免費開放資源與經典案頭書清單：
        </p>
        <div className="row">
          <label>
            檢視階段{" "}
            <select
              aria-label="學習資料階段"
              value={matStage}
              onChange={(e) => setMatStage(Number(e.target.value))}
            >
              {stages.map((st, idx) => (
                <option key={idx} value={idx}>
                  第 {idx} 階 {st.name}（{st.level}）
                </option>
              ))}
            </select>
          </label>
          {MAT_CATS.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={matCat === cat}
              onClick={() => setMatCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <MaterialList items={stageMats} />
        <p>
          <a href={"#path/" + matStage}>
            查看第 {matStage} 階完整四技教學法與過關標準 →
          </a>
        </p>
      </section>

      <section>
        <h2>最近四週的四技時間</h2>
        {sum ? (
          skills.map((k) => (
            <div className="bar" key={k}>
              {k}
              <progress
                aria-label={k + "的時間比例"}
                value={month[k]}
                max={sum}
              />
              {month[k]} 分
            </div>
          ))
        ) : (
          <p>在今天的計畫標記完成後，這裡會顯示各技能的時間。</p>
        )}
        {sum > 120 && Math.min(...skills.map((k) => month[k])) < sum * 0.1 && (
          <p>
            「{skills.reduce((a, b) => (month[a] <= month[b] ? a : b))}
            」不到一成，下週優先補上。
          </p>
        )}
      </section>
      <section>
        <h2>要多久？</h2>
        <div className="row">
          <select
            aria-label="目標階段"
            value={goal}
            onChange={(e) => aim(+e.target.value)}
          >
            {stages.map((x, n) => (
              <option key={n} value={n}>
                完成第 {n} 階　{x.name}
              </option>
            ))}
          </select>
        </div>
        <p>
          每天 {minutes} 分鐘、每週休一天，約需{" "}
          <strong>
            {hi
              ? lo === hi || !lo
                ? span(hi)
                : span(lo) + "～" + span(hi)
              : "已達時數"}
          </strong>
          。目前累計以 {Math.round(hoursOf(s))} 小時計。
        </p>
        <p>
          N5～N1 的時數參考有漢字背景者的非官方統計，第 6
          階以後是本站估計。個人差異很大，過關以能力為準。
        </p>
      </section>
      <section>
        <h2>「母語等級」在這裡的意思</h2>
        <p>
          能用日語完成受過教育的母語者會做的事：聽懂弦外之音、臨場應答、讀各種文體、寫出不必大改的文章。
          JLPT 不考說和寫，N1 合格大約落在第 5
          階。成年後開始學，口音和直覺仍可能和母語者不同，不影響你精準、自在地使用日語。
        </p>
      </section>
    </>
  );
}
