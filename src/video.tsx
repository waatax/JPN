import { useEffect, useRef, useState } from "react";
import { Mic, stop } from "./practice";
import videos from "./videos.json";

type Line = (typeof videos.episodes)[number]["lines"][number];
type Cue = {
  t: "zh" | "ja" | "line" | "count";
  text: string;
  say?: string;
  id?: string;
  dur: number;
  pause: number;
  show?: string;
  sub?: string;
  subs?: boolean;
  rate?: number;
};
type Seg = {
  k: string;
  name: string;
  sec: number;
  at: number;
  visual: string;
  big: string;
  cues: Cue[];
};
const eps = videos.episodes,
  series = videos.series as Record<
    string,
    { name: string; short: string; color: string; soft: string }
  >,
  week = Object.fromEntries(
    videos.order.flatMap((w, i) => w.map((id) => [id, i + 1])),
  );
const time = (s: number) =>
  Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
let current: HTMLAudioElement | undefined;
function speak(text: string, lang: string, rate = 1) {
  return new Promise<boolean>((done) => {
    if (!window.speechSynthesis) return done(false);
    const voice = speechSynthesis
      .getVoices()
      .find((v) => v.lang.replace("_", "-").startsWith(lang));
    if (!voice) return done(false);
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = rate;
    u.onend = () => done(true);
    u.onerror = () => done(false);
    speechSynthesis.speak(u);
  });
}
function say(l: Line, rate = 1) {
  return new Promise<void>((done) => {
    stop();
    current?.pause();
    const a = (current = new Audio("./audio/" + l.id + ".mp3"));
    a.playbackRate = rate;
    a.onended = () => done();
    a.onerror = () => done();
    a.play().catch(() => speak(l.say, "ja", rate).then(() => done()));
  });
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const playlist = "PLV2uN8Qqm-Cw";
const course = videos.order.flat().map((id) => eps.find((e) => e.id === id)!);
function lastLesson() {
  try {
    return course.find((e) => e.id === localStorage.getItem("jpn.lastVideo"));
  } catch {
    return undefined;
  }
}
export function VideoList() {
  const [pick, set] = useState("week"),
    [query, search] = useState("");
  const last = lastLesson();
  const term = query.trim().normalize("NFKC").toLowerCase();
  const list = course.filter(
    (e) =>
      (pick === "week" || e.id[0] === pick) &&
      [e.id, e.title, e.ja, e.hook, ...e.lines.flatMap((l) => [l.ja, l.zh])]
        .join(" ")
        .normalize("NFKC")
        .toLowerCase()
        .includes(term),
  );
  return (
    <>
      <div className="course-title">
        <div>
          <small className="eyebrow">WL 學習頻道　 /　15 週・45 集</small>
          <h1>影音課程</h1>
        </div>
        <div>
          <a className="btn primary" href={"#video/" + (last?.id || "K01")}>
            {last ? "上次開啟 · " + last.id : "從 K01 開始"} →
          </a>
          <a
            className="btn"
            target="_blank"
            rel="noopener"
            href={"https://www.youtube.com/playlist?list=" + playlist}
          >
            YouTube 播放清單 ↗
          </a>
        </div>
      </div>
      <div className="course-tools">
        <div className="row" role="group" aria-label="課程分類">
          {[
            ["week", "全部"],
            ["K", "五十音"],
            ["P", "句型"],
            ["C", "會話"],
          ].map(([k, t]) => (
            <button key={k} aria-pressed={pick === k} onClick={() => set(k)}>
              {t}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          aria-label="搜尋課程"
          placeholder="搜尋集數、情境或日文例句"
          onChange={(ev) => search(ev.target.value)}
        />
      </div>
      <div className="course-title">
        <small role="status">依學習順序排列 · {list.length} 集</small>
        <details className="course-map">
          <summary>15 週學習地圖</summary>
          <img
            className="figure"
            src="./video/roadmap.svg"
            alt="每週三集，從五十音到日常會話"
            loading="lazy"
          />
        </details>
      </div>
      {!list.length && (
        <p>
          找不到符合的課程。{" "}
          <button
            onClick={() => {
              search("");
              set("week");
            }}
          >
            清除篩選
          </button>
        </p>
      )}
      <div className="episodes">
        {list.map((e) => (
          <a
            key={e.id}
            className="episode"
            href={"#video/" + e.id}
            style={{ borderColor: series[e.id[0]].color }}
          >
            <img src={"./video/" + e.id + "-thumb.svg"} alt="" loading="lazy" />
            <small>
              {e.id} · 第 {week[e.id]} 週 · {time(e.total)}
            </small>
            <b>{e.title}</b>
            <span lang="ja">{e.ja}</span>
          </a>
        ))}
      </div>
    </>
  );
}

function LineRow({ l }: { l: Line }) {
  return (
    <div className="line">
      <button aria-label={"播放：" + l.ja} onClick={() => say(l)}>
        ▶
      </button>
      <button aria-label={"慢速播放：" + l.ja} onClick={() => say(l, 0.72)}>
        慢
      </button>
      <div>
        {l.role && <small>{l.role}</small>}
        <b lang="ja">{l.ja}</b>
        {l.kana && <small lang="ja">發音　{l.kana}</small>}
        <span>{l.zh}</span>
        {l.tip && <small>{l.tip}</small>}
      </div>
    </div>
  );
}

// 逐字稿：同一句旁白拆成多段語音時只列一次
function script(cues: Cue[], by: Record<string, Line>) {
  const out: string[] = [];
  for (const c of cues) {
    const text =
      c.t === "line"
        ? "🎌 " + (by[c.id!]?.ja || "")
        : c.t === "count"
          ? "稍後聽示範"
          : (c.t === "ja" && !c.show ? "🎌 " : "🗣 ") + (c.show || c.text);
    if (out.at(-1) !== text) out.push(text);
  }
  return out;
}

export function Episode({
  id,
  start,
}: {
  id: string;
  start: (keys: string[]) => void;
}) {
  const e = eps.find((x) => x.id === id),
    [seg, setSeg] = useState<Seg[] | null>(null),
    [on, play] = useState(-1),
    [cue, jump] = useState({ at: 0, version: 0 }),
    player = useRef<HTMLIFrameElement>(null),
    [voices, setVoices] = useState(true),
    token = useRef(0),
    refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    if (e)
      try {
        localStorage.setItem("jpn.lastVideo", e.id);
      } catch {}
    setSeg(null);
    fetch("./video/" + id + ".json")
      .then((r) => r.json())
      .then((d) => setSeg(d.seg))
      .catch(() => setSeg([]));
    // 先完整抓一次本集音檔，讓離線快取保存（播放器的分段請求不會被快取）
    e?.lines.forEach((l) => fetch("./audio/" + l.id + ".mp3").catch(() => {}));
    return () => {
      token.current++;
      current?.pause();
      speechSynthesis?.cancel();
      stop();
    };
  }, [id]);
  if (!e) return <a href="#video">← 影音課程</a>;
  const by = Object.fromEntries(e.lines.map((l) => [l.id, l])),
    n = course.indexOf(e);
  async function auto(from: number) {
    if (!seg) return;
    if (player.current) jump({ at: 0, version: 0 });
    if (player.current && cue.version === 0)
      player.current.src = player.current.src;
    const my = ++token.current;
    for (let i = from; i < seg.length && my === token.current; i++) {
      play(i);
      refs.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
      for (const c of seg[i].cues) {
        if (my !== token.current) return;
        if (c.t === "line" && c.id) await say(by[c.id], c.rate || 1);
        else if (c.t === "count") await wait(c.dur * 1000);
        else if (
          !voices ||
          !(await speak(c.say || c.text, c.t === "zh" ? "zh" : "ja"))
        )
          await wait(c.dur * 1000);
        await wait(c.pause * 1000);
      }
    }
    if (my === token.current) play(-1);
  }
  function halt() {
    token.current++;
    current?.pause();
    speechSynthesis?.cancel();
    stop();
    play(-1);
  }
  const visual = (v: string) =>
    v === "thumb"
      ? e.id + "-thumb.svg"
      : v === "scene"
        ? e.id + "-scene.svg"
        : v;
  const alt = (v: string) =>
    v === "thumb"
      ? "標題卡"
      : v === "scene"
        ? "情境插圖"
        : e.charts.find((c) => c.file === v)?.title ||
          (v.includes("-key")
            ? "重點卡"
            : v.includes("-words")
              ? "本集單字卡"
              : v.includes("-more")
                ? "實用加碼卡"
                : v.includes("trap")
                  ? "中文母語者陷阱卡"
                  : "聽力應答卡");
  return (
    <>
      <a className="watch-link back-course" href="#video">
        ← 影音課程
      </a>
      <small className="eyebrow">
        {e.id}　/　{series[e.id[0]].name}　/　{e.level}
        {e.arc ? "　/　" + e.arc : ""}　/　約 {time(e.total)}
      </small>
      <h1>
        {e.title} <span lang="ja">{e.ja}</span>
      </h1>
      {e.youtube ? (
        <div className="watch">
          <div>
            <iframe
              key={cue.version}
              ref={player}
              className="figure"
              src={
                "https://www.youtube-nocookie.com/embed/" +
                e.youtube +
                "?playsinline=1" +
                (cue.version ? "&start=" + cue.at + "&autoplay=1" : "")
              }
              title={e.title}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
            <a
              className="watch-link"
              target="_blank"
              rel="noopener"
              href={
                "https://www.youtube.com/watch?v=" +
                e.youtube +
                "&list=" +
                playlist +
                "&t=" +
                cue.at +
                "s"
              }
            >
              在 YouTube 開啟本集 ↗
            </a>
          </div>
          {seg?.length ? (
            <div className="chapters">
              <h2>跳至章節</h2>
              <div>
                {seg.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      halt();
                      jump({ at: Math.floor(s.at), version: cue.version + 1 });
                      player.current?.scrollIntoView({ block: "nearest" });
                    }}
                  >
                    <span>{time(Math.floor(s.at))}</span>
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <img
          className="figure"
          src={"./video/" + e.id + "-thumb.svg"}
          alt={e.title}
        />
      )}
      <p>{e.hook}</p>
      <div className="row">
        {on < 0 ? (
          <button
            className="primary"
            disabled={!seg?.length}
            onClick={() => auto(0)}
          >
            ▶ 自動播放分鏡
          </button>
        ) : (
          <button className="primary" onClick={halt}>
            ■ 停止播放
          </button>
        )}
        {e.cards.length > 0 && (
          <button
            onClick={() => start(e.cards.flatMap((c) => ["L:" + c, "P:" + c]))}
          >
            練習本集句子 · {e.cards.length}
          </button>
        )}
        {n > 0 && (
          <a className="btn" href={"#video/" + course[n - 1].id}>
            ← 上一集
          </a>
        )}
        {n < course.length - 1 ? (
          <a className="btn" href={"#video/" + course[n + 1].id}>
            下一集 · {course[n + 1].id} →
          </a>
        ) : (
          <a className="btn" href="#video">
            回課程列表
          </a>
        )}
      </div>
      <label className="voice-switch">
        <input
          type="checkbox"
          checked={voices}
          onChange={(x) => setVoices(x.target.checked)}
        />
        自動播放時用裝置語音念中文旁白與圖表（關閉則只播日語示範）
      </label>
      <p>
        <small>
          {e.youtube
            ? "影片已上架；下方為分鏡與練習。"
            : "下方分鏡與通勤版影片使用同一份腳本，示範音為 Open JTalk 合成。"}
        </small>
      </p>
      {!seg && <p>載入分鏡中…</p>}
      {seg?.length === 0 && (
        <p role="status">目前無法載入分鏡，請確認連線後重新整理。</p>
      )}
      {seg?.map((s, i) => {
        const lines = [
          ...new Set(
            s.cues
              .map((c) => (c.t === "line" ? c.id : c.sub))
              .filter(Boolean) as string[],
          ),
        ].map((x) => by[x]);
        return (
          <section
            key={i}
            ref={(el) => void (refs.current[i] = el)}
            className={"seg" + (on === i ? " on" : "")}
            aria-current={on === i ? "step" : undefined}
          >
            <small>
              {time(s.at)}　{s.name}
            </small>
            <img
              className="figure"
              src={
                ["blind", "focus", "turn", "recall"].includes(s.k)
                  ? "./video/listen.svg"
                  : "./video/" + visual(s.visual)
              }
              alt={
                ["blind", "focus", "turn", "recall"].includes(s.k)
                  ? "只聽聲音，試著猜出意思"
                  : alt(s.visual)
              }
              loading="lazy"
            />
            {s.big && (
              <h3 lang="ja" className="big">
                {s.big}
              </h3>
            )}
            {s.k === "quiz" ? (
              <ol>
                {s.cues
                  .filter((c) => c.t === "count")
                  .map((c, k) => {
                    const ans = s.cues[s.cues.indexOf(c) + 1];
                    return (
                      <li key={k}>
                        {c.text}
                        <details>
                          <summary>看答案</summary>
                          <span lang="ja">
                            {ans?.t === "line" ? by[ans.id!].ja : ans?.text}
                          </span>
                        </details>
                      </li>
                    );
                  })}
              </ol>
            ) : (
              lines.length > 0 && (
                <details
                  open={!["blind", "focus", "turn", "recall"].includes(s.k)}
                >
                  <summary>
                    {s.k === "blind"
                      ? "先聽再看：顯示台詞"
                      : "日語 " + lines.length + " 句"}
                  </summary>
                  {lines.map((l) => (
                    <LineRow key={l.id} l={l} />
                  ))}
                </details>
              )
            )}
            <details>
              <summary>逐字稿（純聽版完整內容）</summary>
              <ul>
                {script(s.cues, by).map((x, k) => (
                  <li key={k}>{x}</li>
                ))}
              </ul>
            </details>
            {s.k === "shadow" && lines[0] && <Mic id={lines[0].id} />}
          </section>
        );
      })}
      <section>
        <h2>本集圖表</h2>
        {e.charts.map((c) => (
          <img
            key={c.file}
            className="figure"
            src={"./video/" + c.file}
            alt={c.title}
            loading="lazy"
          />
        ))}
        <img
          className="figure"
          src={"./video/" + e.id + "-runtime.svg"}
          alt="節奏表：本集時間配置"
          loading="lazy"
        />
      </section>
    </>
  );
}
