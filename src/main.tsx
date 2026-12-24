import { useState, useEffect, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { createStore, get, set } from "idb-keyval";
import { marked } from "marked";
import DOMPurify from "dompurify";
import data from "./data.json";
import { day, offset, initial, rate, restore, type State } from "./engine";
import {
  by,
  cards,
  scenes,
  levels,
  Quest,
  Drill,
  Sound,
  Mic,
  stop,
  shuffle,
  type Score,
} from "./practice";
import { Workshop } from "./workshop";
import { Today } from "./path-state";
import "./style.css";
import "./path.css";
const Exam = lazy(() => import("./Exam"));
const Immersion = lazy(() => import("./Immersion"));
const Path = lazy(() => import("./Path"));
const Train = lazy(() => import("./Train"));
const VideoList = lazy(() =>
    import("./video").then((m) => ({ default: m.VideoList })),
  ),
  Episode = lazy(() => import("./video").then((m) => ({ default: m.Episode }))),
  Words = lazy(() => import("./words").then((m) => ({ default: m.Words })));
const db = createStore("jpn-study", "progress"),
  root = createRoot(document.getElementById("root")!);
const nav = [
  ["home", "今日", "M3 10l9-7 9 7v11h-7v-7h-4v7H3z"],
  ["story", "劇場", "M3 5h18v13H9l-5 4V5m4 5h8m-8 4h5"],
  ["library", "句庫", "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14"],
  ["words", "單字", "M4 4h11l5 5v11H4zM8 10h5m-5 4h8"],
  ["video", "影片", "M3 5h18v14H3zM10 9v6l5-3z"],
  ["lab", "工坊", "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"],
  ["exam", "檢定", "M5 3h14v18H5zM8 10l3 3 5-6M8 17h8"],
  ["review", "複習", "M4 10a8 8 0 1 1 1 7M4 4v6h6m2-3v6l3 2"],
  ["settings", "設定", "M4 7h6m4 0h6M4 17h10m4 0h2M10 4v6h4V4zM14 14v6h4v-6z"],
];
function Icon({ d }: { d: string }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      <path d={d} />
    </svg>
  );
}
const link = (href: string, label: string, primary = false) => (
  <a className={"btn " + (primary ? "primary" : "")} href={"#" + href}>
    {label}
  </a>
);
const groups = [
  "核心 30",
  "生活 300",
  "交心 40",
  "五十音",
  "句型骨架",
  "功能詞",
  "核心動詞",
  ...new Set(cards.filter((x) => x.id[0] === "T").map((x) => x.g)),
  "同形異義",
  "口語縮約",
  "收藏",
  "全部",
];
function App({ initialState }: { initialState: State }) {
  const [s, update] = useState(initialState),
    [path, go] = useState(location.hash.slice(1) || "home"),
    [q, search] = useState(""),
    [group, filter] = useState(groups[0]),
    [ready, offline] = useState(false),
    [queue, train] = useState<string[]>([]),
    [error, warn] = useState("");
  useEffect(() => {
    const change = () => {
      stop();
      go(location.hash.slice(1) || "home");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    if (import.meta.env.PROD && navigator.serviceWorker) {
      navigator.serviceWorker
        .register("./sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => offline(true))
        .catch(() => warn("無法安裝離線版，請保持連線。"));
    }
    return () => window.removeEventListener("hashchange", change);
  }, []);
  async function save(p: Partial<State>) {
    let next = { ...s, ...p };
    try {
      await set("state", next, db);
      update(next);
    } catch (e) {
      warn("本機儲存失敗，請先匯出備份並檢查可用空間。");
      throw e;
    }
  }
  const score: Score = async (key, g, ms, pass, transfer) => {
    let next = await rate(
      s,
      key,
      g,
      ms,
      !!transfer && !s.events.some((e) => e.key === key),
    );
    if (pass) next.passed = [...new Set([...s.passed, pass])];
    await save(next);
  };
  const [page, a, b, c] = path.split("/"),
    i = Number(a),
    lv = Number(b),
    step = Number(c),
    today = day(),
    events = s.events,
    days = new Set(events.map((e) => e.date)),
    todayCount = events.filter((e) => e.date === today).length;
  let streak = 0;
  for (let n = days.has(today) ? 0 : 1; n < days.size * 2 + 4; n++) {
    let d = offset(-n);
    if (days.has(d)) streak++;
    else if (new Date(d + "T12:00").getDay() !== s.rest) break;
  }
  const keys = Object.keys(s.deck),
    due = keys
      .filter((k) => +new Date(s.deck[k].dueAt) <= Date.now())
      .sort((x, y) => +new Date(s.deck[x].dueAt) - +new Date(s.deck[y].dueAt)),
    errors = keys.filter(
      (k) => events.findLast((e) => e.key === k)?.grade === 1,
    );
  function fresh(t: "L" | "P") {
    let limit =
      (t === "L" ? s.listen : s.speak) -
      events.filter((e) => e.fresh && e.date === today && e.key.startsWith(t))
        .length;
    return [
      ...new Set([
        ...data.core,
        ...cards.filter((x) => /^[DH]/.test(x.id)).map((x) => x.id),
      ]),
    ]
      .map((id) => t + ":" + id)
      .filter((k) => !s.deck[k])
      .slice(0, Math.max(0, limit));
  }
  function start(list: string[]) {
    train(list);
    location.hash = "drill";
  }
  const filtered = cards.filter(
    (x) =>
      !x.id.startsWith("S") &&
      (group === "全部" ||
        (group === "收藏"
          ? s.stars.includes(x.id)
          : group === groups[0]
            ? data.core.includes(x.id)
            : group === groups[1]
              ? x.id.startsWith("D")
              : group === groups[2]
                ? x.id.startsWith("H")
                : x.g === group)) &&
      [x.id, x.ja, x.zh, x.note, x.g]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const done = (i: number, l: number) =>
    [0, 1, 2].every((n) => s.passed.includes([i, l, n].join("-")));
  const route = (i: number, l: number) =>
    "quest/" +
    i +
    "/" +
    l +
    "/" +
    Math.max(
      0,
      [0, 1, 2].findIndex((n) => !s.passed.includes([i, l, n].join("-"))),
    );
  const current = Math.max(
      0,
      scenes.findIndex((_, i) => !done(i, 4)),
    ),
    level = levels.findIndex((_, l) => !done(current, l + 1)) + 1 || 1;
  const monday = (new Date().getDay() + 6) % 7,
    weekStart = offset(-monday),
    week = (w: number) =>
      events.filter(
        (e) =>
          e.date >= offset(-monday - w * 7) &&
          e.date <= offset(6 - monday - w * 7),
      );
  const noteWeek = (prefix: string) =>
    Object.entries(s.notes).filter(
      ([k, v]) => k.startsWith(prefix) && v >= weekStart,
    ).length;
  const actWeek = (prefix: string) =>
    Object.entries(s.notes).reduce(
      (sum, [k, v]) =>
        k.startsWith(prefix) && k.slice(prefix.length) >= weekStart
          ? sum + (Number(v) || 0)
          : sum,
      0,
    );
  const thisWeek = week(0);
  const strands = [
    {
      name: "意義輸入（聽讀・新聞・日劇）",
      count:
        thisWeek.filter((e) => e.key.startsWith("L:")).length +
        noteWeek("im/news/") * 3 +
        noteWeek("im/drama/") * 3 +
        noteWeek("im/mag/") * 2 +
        actWeek("path/act/input/") * 3,
      href: "#train/read",
      cta: "去讀分級讀物／新聞日劇",
    },
    {
      name: "意義輸出（口說・寫作・敬語交心）",
      count:
        thisWeek.filter((e) => e.key.startsWith("P:")).length +
        noteWeek("im/keigo/") * 2 +
        noteWeek("im/mission/") * 3 +
        actWeek("path/act/output/") * 3,
      href: "#train/speak/1",
      cta: "去練口說寫作／敬語交心",
    },
    {
      name: "語言焦點（助詞・音讀・搭配・PI）",
      count:
        thisWeek.filter((e) => /^[LP]:[GWKR]/.test(e.key)).length +
        noteWeek("im/pi/") * 2 +
        noteWeek("im/keigochk/") * 2 +
        noteWeek("im/kansai/") * 2 +
        actWeek("path/act/focus/") * 2,
      href: "#train/particles/1",
      cta: "去練助詞／音讀／PI",
    },
    {
      name: "流暢度發展（4/3/2・CPM・極速反應）",
      count:
        thisWeek.filter((e) => e.ms > 0 && e.ms <= 1500 && e.grade >= 3)
          .length +
        noteWeek("im/fluency/") * 5 +
        actWeek("path/act/fluency/") * 3 +
        Object.entries(s.notes).filter(
          ([k, v]) => k.startsWith("reflex/") && v.includes(today),
        ).length *
          2,
      href: "#immersion/science",
      cta: "跑一輪 4/3/2 口說或 CPM 讀速",
    },
  ];
  const strandTotal = strands.reduce((sum, x) => sum + x.count, 0);
  const weakestStrand = strands.reduce((min, x) =>
    x.count < min.count ? x : min,
  );
  const active =
    (
      {
        quest: "story",
        finish: "story",
        play: "story",
        drill: "review",
        read: "lab",
        immersion: "lab",
        path: "home",
        train: "home",
      } as Record<string, string>
    )[page] || page;
  function content() {
    switch (page) {
      case "home":
        return (
          <>
            <div className="heading">
              <div>
                <small className="eyebrow">
                  きょうの練習　 /　
                  {new Date().toLocaleDateString("zh-TW", {
                    month: "long",
                    day: "numeric",
                    weekday: "short",
                  })}
                </small>
                <h1>今天，開口說日語。</h1>
              </div>
              {s.streak && <span className="pill">連續學習　{streak} 天</span>}
            </div>
            <Today s={s} save={save} />
            <div className="hero">
              <div>
                <small className="eyebrow">
                  東京散步　 /　EP. 0{current + 1}
                </small>
                <h2>{scenes[current][1]}</h2>
                <p>
                  {
                    [
                      "走進神保町的喫茶店，從點餐、外帶到結帳，練習你的第一段日語對話。",
                      "在東京車站買一份旅途便當，說出數量、餐具和付款方式。",
                      "在上野的便利商店，練習回應袋子、加熱與收據的提問。",
                    ][current]
                  }
                </p>
                {link(
                  route(current, level),
                  s.passed.length ? "繼續練習　→" : "開始練習　→",
                  true,
                )}
                <small>
                  Lv.{level}　{levels[level - 1]}　 ·　3 回合
                </small>
              </div>
            </div>
            <a className="course-entry" href="#path">
              <b>從零到精通（小白 ➔ 母語聽說讀寫全方案）</b>
              <span>
                八階段教學方案 · 12 大訓練器 · 70 文法藍圖 · 重音專修 · 28 篇分級讀物 →
              </span>
            </a>
            <a className="course-entry immersion-entry" href="#immersion">
              <b>★　真實日語沉浸室</b>
              <span>
                新聞解壓 · 雜誌擬態語 · 日劇縮約 · 動態敬語 · 讀空氣 · 交心 ·
                4/3/2 →
              </span>
            </a>
            <a className="course-entry" href="#video">
              <b>▶　日語影音課程</b>
              <span>五十音到日常會話 · 45 集 →</span>
            </a>
            <a className="course-entry" href="#exam">
              <b>日檢備考室</b>
              <span>JLPT N5～N1 · 日本語検定 · 漢検 →</span>
            </a>
            <div className="heading">
              <h2>今日練習</h2>
              <small>已練 {todayCount} 題</small>
            </div>
            <div className="grid">
              {[
                [
                  "あ",
                  "一分鐘暖身",
                  "從核心短句開始，聽一句、說一句。",
                  "開始暖身",
                ],
                [
                  "復",
                  "到期複習",
                  due.length + " 張待複習，依記憶狀況安排。",
                  "查看複習",
                ],
                [
                  "話",
                  "情境劇場",
                  "跟著東京生活情境，練習臨場應答。",
                  "探索劇場",
                ],
              ].map(([symbol, t, d, l], n) => (
                <section key={t}>
                  <b className={"stamp s" + n}>{symbol}</b>
                  <h3>{t}</h3>
                  <p>{d}</p>
                  <button
                    className="text"
                    onClick={() =>
                      n
                        ? (location.hash = n === 1 ? "review" : "story")
                        : start(
                            [...due, ...fresh("L"), ...fresh("P")]
                              .slice(0, 3)
                              .concat(
                                due.length +
                                  fresh("L").length +
                                  fresh("P").length
                                  ? []
                                  : ["L:D001"],
                              ),
                          )
                    }
                  >
                    {l}　→
                  </button>
                </section>
              ))}
            </div>
            <div className="heading">
              <h2>本週足跡</h2>
              <a href="#review">學習紀錄 →</a>
            </div>
            <section>
              無提示遷移首通　
              <strong>{week(0).filter((e) => e.transfer).length}</strong> 次　
              ·　練習 {week(0).length} 題
              <div className="week">
                {Array.from("一二三四五六日").map((x, n) => (
                  <span
                    key={x}
                    className={days.has(offset(n - monday)) ? "on" : ""}
                  >
                    {x} {days.has(offset(n - monday)) ? "✓" : "·"}
                  </span>
                ))}
              </div>
              <p className="strand-tip">
                四線平衡建議（Paul Nation）：
                {strandTotal === 0
                  ? "本週還沒開張，從 1 分鐘暖身或新聞解壓開始最無痛。"
                  : `本週「${weakestStrand.name}」比例較低，`}
                <a href={weakestStrand.href}>
                  {strandTotal === 0
                    ? "前往真實日語沉浸室 →"
                    : weakestStrand.cta + " →"}
                </a>
              </p>
            </section>
          </>
        );
      case "story":
        return (
          <>
            <h1>情境劇場</h1>
            <p>先聽再說，逐步拿掉提示。每一幕有三個回合，通過後解鎖下一級。</p>
            {scenes.map(([name, t, place], n) => (
              <section key={name}>
                <small>
                  {place}　/　{name}
                </small>
                <h2>
                  0{n + 1}　{t}
                </h2>
                <div className="row">
                  {levels.map((l, k) => (
                    <button
                      key={l}
                      disabled={k > 0 && !done(n, k)}
                      onClick={() => (location.hash = route(n, k + 1))}
                    >
                      {done(n, k + 1) ? "✓ " : ""}Lv.{k + 1} {l}
                    </button>
                  ))}
                </div>
              </section>
            ))}
            <h2>多輪跟讀</h2>
            {data.plays.map((p, n) => (
              <p key={n}>{link("play/" + n, p.title + " →")}</p>
            ))}
          </>
        );
      case "play": {
        const p = data.plays[i];
        if (!p) break;
        return (
          <>
            <a href="#story">← 劇場</a>
            <h1>{p.title}</h1>
            {p.lines.map((id) => (
              <section key={id}>
                <small>{by[id].note}</small>
                <Sound id={id} />
                <details>
                  <summary>顯示台詞與語意</summary>
                  <h3 lang="ja">{by[id].ja}</h3>
                  {by[id].zh}
                </details>
                <Mic id={id} />
              </section>
            ))}
            {p.notes.map((n) => (
              <p key={n}>{n}</p>
            ))}
          </>
        );
      }
      case "quest":
        if (
          scenes[i]?.[3][step] &&
          levels[lv - 1] &&
          (lv === 1 || done(i, lv - 1))
        )
          return (
            <Quest
              key={path}
              scene={i}
              level={lv}
              step={step}
              score={score}
              passed={s.passed}
            />
          );
        break;
      case "finish":
        if (scenes[i] && done(i, lv))
          return (
            <section>
              <b className="stamp">印</b>
              <h1>完成 {levels[lv - 1]}</h1>
              <p>
                {scenes[i][1]} · Lv.{lv}
              </p>
              {lv < 5 && link(route(i, lv + 1), "挑戰下一級 →", true)}{" "}
              {link("story", "回劇場")}
            </section>
          );
        break;
      case "library":
        return (
          <>
            <h1>日語句庫</h1>
            <div className="row">
              <select
                aria-label="分類"
                value={group}
                onChange={(e) => filter(e.target.value)}
              >
                {groups.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <input
                aria-label="搜尋"
                placeholder="搜尋日文、中文、情境或編號"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
            </div>
            <p>{filtered.length} 筆　·　自由練習可超過每日新卡目標</p>
            <div className="row">
              {["聽音辨義", "開口產出"].map((t, n) => (
                <button
                  key={t}
                  disabled={!filtered.length}
                  onClick={() =>
                    start(
                      shuffle(filtered)
                        .slice(0, 10)
                        .map((x) => (n ? "P:" : "L:") + x.id),
                    )
                  }
                >
                  {t} · 隨機 10 題
                </button>
              ))}
            </div>
            {filtered.map((x) => (
              <section key={x.id}>
                <small>
                  {x.id}　{x.g}
                </small>
                <h3 lang="ja">{x.ja}</h3>
                <p>{x.zh}</p>
                {x.note && <p>{x.note}</p>}
                <div className="row">
                  <Sound id={x.id} />
                  <button
                    aria-pressed={s.stars.includes(x.id)}
                    onClick={() =>
                      save({
                        stars: s.stars.includes(x.id)
                          ? s.stars.filter((id) => id !== x.id)
                          : [...s.stars, x.id],
                      })
                    }
                  >
                    {s.stars.includes(x.id) ? "★ 已收藏" : "☆ 收藏"}
                  </button>
                </div>
              </section>
            ))}
          </>
        );
      case "drill":
        return (
          <Drill
            queue={queue}
            score={score}
            exit={() => (location.hash = "review")}
          />
        );
      case "review":
        return (
          <>
            <h1>複習與紀錄</h1>
            <section>
              <h2>今天到期 {due.length} 張</h2>
              <p>
                FSRS-7 分開安排聽懂與說出的複習時間。目標保留率 {s.retention}%。
              </p>
              <div className="row">
                <button
                  className="primary"
                  disabled={!due.length}
                  onClick={() => start(due)}
                >
                  複習到期卡
                </button>
                <button disabled={!errors.length} onClick={() => start(errors)}>
                  錯題回爐 · {errors.length}
                </button>
              </div>
              <h3>今日新卡</h3>
              {(["L", "P"] as const).map((t) => (
                <button
                  key={t}
                  disabled={!fresh(t).length}
                  onClick={() => start(fresh(t))}
                >
                  {t === "L" ? "接受" : "產出"} · {fresh(t).length}
                </button>
              ))}
            </section>
            <section>
              <h2>本週四線平衡（Paul Nation 四線課程論）</h2>
              <p>
                科學日語習得建議在「意義輸入、意義輸出、語言焦點、流暢度發展」四條線各維持約
                25% 均衡投入，避免只背單字卻無法流暢聽說。
              </p>
              <div className="strands">
                {strands.map((st) => {
                  const pct = strandTotal
                    ? Math.round((st.count / strandTotal) * 100)
                    : 0;
                  return (
                    <div className="strand-row" key={st.name}>
                      <span>{st.name}</span>
                      <progress
                        aria-label={st.name + " 本週比例"}
                        value={pct}
                        max={100}
                      />
                      <b>{pct}%</b>
                    </div>
                  );
                })}
              </div>
              <p>
                <a href={weakestStrand.href}>補強建議：{weakestStrand.cta} →</a>
              </p>
            </section>
            <section>
              <h2>未來七天</h2>
              {Array.from({ length: 7 }, (_, n) => {
                const d = offset(n + 1),
                  count = keys.filter(
                    (k) => day(new Date(s.deck[k].dueAt)) === d,
                  ).length;
                return (
                  <div className="bar" key={d}>
                    {d.slice(5)}
                    <progress
                      aria-label={d + " 預估複習張數"}
                      value={count}
                      max={Math.max(1, keys.length)}
                    />
                    {count} 張
                  </div>
                );
              })}
            </section>
            {s.league && (
              <section>
                <h2>影子聯盟</h2>
                <p>和過去四週的自己比較</p>
                {[0, 1, 2, 3, 4].map((w) => (
                  <p key={w}>
                    {w ? w + " 週前" : "本週"}　{week(w).length}{" "}
                    題　·　無提示遷移首通{" "}
                    {week(w).filter((e) => e.transfer).length} 次
                  </p>
                ))}
              </section>
            )}
            <h2>最近作答</h2>
            {events
              .slice(-20)
              .reverse()
              .map((e, n) => (
                <p key={n}>
                  {e.date}　{e.key[0] === "L" ? "聽" : "說"}　
                  {by[e.key.slice(2)].ja}　
                  {["", "重來", "吃力", "記得", "輕鬆"][e.grade]}
                </p>
              ))}
          </>
        );
      case "words":
        return (
          <Suspense fallback={<p>載入單字閃卡…</p>}>
            <Words s={s} start={start} />
          </Suspense>
        );
      case "video":
        return (
          <Suspense fallback={<p>載入影音課程…</p>}>
            {a ? <Episode key={a} id={a} start={start} /> : <VideoList />}
          </Suspense>
        );
      case "exam":
        return (
          <Suspense fallback="載入備考室…">
            <Exam s={s} save={save} />
          </Suspense>
        );
      case "immersion":
        return (
          <Suspense fallback={<p>載入真實日語沉浸室…</p>}>
            <Immersion s={s} save={save} initialTab={a} />
          </Suspense>
        );
      case "path":
        return (
          <Suspense fallback={<p>載入學習路徑…</p>}>
            <Path s={s} save={save} at={a} />
          </Suspense>
        );
      case "train":
        return (
          <Suspense fallback={<p>載入練習…</p>}>
            <Train key={a} s={s} save={save} kind={a} at={b} />
          </Suspense>
        );
      case "lab":
        return <Workshop s={s} save={save} start={start} score={score} />;
      case "read":
        if (data.lessons[i])
          return (
            <>
              <a href="#lab">← 工坊</a>
              <section
                className="reading"
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(
                    marked.parse("## " + data.lessons[i], { async: false }),
                  ),
                }}
              />
              <textarea
                aria-label="練習筆記"
                placeholder="試著改寫成自己的說法，離開欄位時儲存"
                defaultValue={s.notes[path]}
                onBlur={(e) =>
                  save({ notes: { ...s.notes, [path]: e.target.value } })
                }
              />
            </>
          );
        break;
      case "settings":
        return (
          <>
            <h1>學習設定</h1>
            <section>
              {(["retention", "listen", "speak"] as const).map((k, n) => (
                <label key={k}>
                  {["目標保留率 (%)", "每日接受新卡", "每日產出新卡"][n]}　
                  {s[k]}
                  <input
                    type="range"
                    min={n ? 0 : 85}
                    max={n ? 100 : 95}
                    value={s[k]}
                    onChange={(e) => save({ [k]: +e.target.value })}
                  />
                </label>
              ))}
              <label>
                每週緩衝日{" "}
                <select
                  value={s.rest}
                  onChange={(e) => save({ rest: +e.target.value })}
                >
                  {Array.from("日一二三四五六無").map((x, n) => (
                    <option key={x} value={n}>
                      {n === 7 ? x : "星期" + x}
                    </option>
                  ))}
                </select>
              </label>
              {(["streak", "league", "timer"] as const).map((k, n) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={s[k]}
                    onChange={() => save({ [k]: !s[k] })}
                  />
                  {["顯示連續天數", "影子聯盟", "工坊倒數"][n]}
                </label>
              ))}
            </section>
            <section>
              <h2>本機備份</h2>
              <p>
                紀錄只存在此瀏覽器。清除網站資料或更換裝置前請先匯出。建議每週備份，iPhone
                可從分享選單加入主畫面。
              </p>
              <button
                onClick={() => {
                  const el = document.createElement("a");
                  el.href = URL.createObjectURL(
                    new Blob([JSON.stringify({ ...s, backup: today })], {
                      type: "application/json",
                    }),
                  );
                  el.download = "JPN-" + today + ".json";
                  el.click();
                  setTimeout(() => URL.revokeObjectURL(el.href), 5000);
                  save({ backup: today });
                }}
              >
                匯出 JSON
              </button>
              <label>
                還原 JSON
                <input
                  type="file"
                  accept=".json"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (!f) return;
                    try {
                      const next = restore(
                        await f.text(),
                        new Set(Object.keys(by)),
                      );
                      if (confirm("以備份覆蓋目前進度？")) await save(next);
                    } catch {
                      alert("無法還原，請檢查備份格式。");
                    }
                  }}
                />
              </label>
              <button
                onClick={() => {
                  if (confirm("清除本機全部學習紀錄、收藏和筆記？"))
                    save(initial());
                }}
              >
                清除本機資料
              </button>
            </section>
            <section>
              <h2>離線與音源</h2>
              <p>
                {ready
                  ? "離線教材已安裝"
                  : "首次連線請等候離線教材安裝。若未完成請重新整理。"}
              </p>
              <p>
                示範音由 Open JTalk
                合成，讀音可能有誤。部分短語使用裝置語音，離線可用性取決於日語語音包。錄音不會上傳。
              </p>
              <a href="./voice-license.txt">
                HTS Voice Mei · MMDAgent Project Team · 名古屋工業大學 · CC BY
                3.0
              </a>
            </section>
          </>
        );
    }
    return link("home", "回首頁");
  }
  return (
    <>
      <header>
        <div>
          <a className="brand" href="#home">
            <img src="./mark.svg" alt="" />
            JPN
          </a>
          <nav>
            {nav.map(([p, t, d]) => (
              <a
                key={p}
                aria-current={active === p ? "page" : undefined}
                href={"#" + p}
              >
                <Icon d={d} />
                {t}
              </a>
            ))}
          </nav>
          <small className="status">
            {ready ? "● 離線可用" : "日語練習帳"}
          </small>
        </div>
      </header>
      <main>
        {error && <p role="alert">{error}</p>}
        {events.length > 0 &&
          s.backup <= offset(-7) &&
          events[0].date <= offset(-7) && (
            <a href="#settings">記得匯出本週學習備份 →</a>
          )}
        {content()}
        <footer>
          JPN　 /　東京日語散步　 ·　<a href="#settings">合成語音與備份</a>
        </footer>
      </main>
    </>
  );
}
get<State>("state", db)
  .then((s) => root.render(<App initialState={s || initial()} />))
  .catch(() =>
    root.render(<p>無法開啟本機學習資料。請允許瀏覽器儲存網站資料後再試。</p>),
  );
