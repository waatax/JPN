import { Compare, LocalSpeech } from "./voice";
import { useEffect, useRef, useState } from "react";
import data from "./data.json";
import { norm } from "./engine";
export const cards = data.cards,
  by = Object.fromEntries(cards.map((c) => [c.id, c]));
export const scenes = data.scenes as [string, string, string, string[][]][];
export const levels = [
  "聽音選意",
  "聽音組句",
  "補回語塊",
  "換個情境",
  "朱印挑戰",
];
let audio: HTMLAudioElement | undefined;
export function stop() {
  audio?.pause();
  window.speechSynthesis?.cancel();
}
export function play(id: string, rate = 1, text = by[id]?.ja || "") {
  stop();
  const a = (audio = new Audio("./audio/" + id + ".mp3"));
  a.playbackRate = rate;
  a.play().catch(() => {
    if (a !== audio) return;
    if (!window.speechSynthesis) return alert("無法播放，請使用文字練習。");
    let u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = rate;
    u.onerror = () => alert("這個裝置無法朗讀此句，請使用文字練習。");
    speechSynthesis.speak(u);
  });
}
export function Sound({ id }: { id: string }) {
  return (
    <span className="row">
      <button onClick={() => play(id)}>▶ 聽日語</button>
      <button onClick={() => play(id, 0.72)}>慢速</button>
    </span>
  );
}
export function Mic({ id }: { id?: string }) {
  const r = useRef<MediaRecorder | null>(null),
    url = useRef(""),
    alive = useRef(true);
  const [mode, set] = useState(""),
    [src, show] = useState("");
  useEffect(
    () => () => {
      alive.current = false;
      r.current?.stream.getTracks().forEach((t) => t.stop());
      URL.revokeObjectURL(url.current);
    },
    [],
  );
  async function record() {
    if (r.current?.state === "recording") {
      r.current.stop();
      return;
    }
    let stream: MediaStream | undefined;
    try {
      set("請允許麥克風");
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const rec = (r.current = new MediaRecorder(stream));
      rec.ondataavailable = (e) => {
        if (!alive.current) return;
        URL.revokeObjectURL(url.current);
        show((url.current = URL.createObjectURL(e.data)));
      };
      rec.onstop = () => {
        rec.stream.getTracks().forEach((t) => t.stop());
        set("");
      };
      rec.start();
      set("停止錄音");
      setTimeout(() => {
        if (rec.state === "recording") rec.stop();
      }, 60000);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      set("");
      alert("無法使用麥克風，仍可直接跟讀。");
    }
  }
  return (
    <div className="row">
      <button disabled={mode === "請允許麥克風"} onClick={record}>
        {mode || "錄下跟讀"}
      </button>
      {src && <audio controls src={src} />}
      <LocalSpeech />
      {src && id && <Compare key={src + id} id={id} src={src} />}
      <small>限 60 秒，僅在本機回聽，換題即清除</small>
    </div>
  );
}
export type Score = (
  key: string,
  g: 1 | 2 | 3 | 4,
  ms: number,
  pass?: string,
  transfer?: boolean,
) => Promise<void>;
export const shuffle = <T,>(a: T[]) => {
  let b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
function diagnoseError(attempt: string, target: string) {
  const a = norm(attempt);
  const t = norm(target);
  if (!a) return "先試著輸入或說出你的日語，再比對示範。";
  for (const p of ["を", "で", "に", "は", "が", "か"]) {
    if (t.includes(p) && !a.includes(p)) {
      const tip: Record<string, string> = {
        を: "漏了受詞路標「を」（例如：コーヒーを一つ）",
        で: "留意動作舞台或方式助詞「で」（例如：カードで／持ち帰りで）",
        に: "留意對象或目標助詞「に」",
        は: "留意主題助詞「は」",
        が: "留意主語助詞「が」",
        か: "這是疑問句，句尾別漏掉疑問助詞「か」",
      };
      return "壞話救命卡：" + tip[p] + "。";
    }
  }
  if (t.includes("お願いします") && !a.includes("お願いします"))
    return "壞話救命卡：點餐或請求時加上「お願いします」會更自然禮貌。";
  if (t.includes("ください") && !a.includes("ください"))
    return "壞話救命卡：向店員索取物品或請對方動作時常用「ください」。";
  return "壞話救命卡：對照下方示範的語塊順序與助詞，再大聲念一遍重試！";
}

export function Drill({
  queue,
  score,
  exit,
}: {
  queue: string[];
  score: Score;
  exit: () => void;
}) {
  const [list] = useState(queue),
    [i, next] = useState(0),
    [open, set] = useState(false),
    [answer, type] = useState(""),
    [start, time] = useState(Date.now),
    [busy, lock] = useState(false);

  const curKey = list[i];
  const curId = curKey ? curKey.slice(2) : "";

  async function submitGrade(g: 1 | 2 | 3 | 4) {
    if (busy || !curKey) return;
    lock(true);
    try {
      await score(curKey, g, Date.now() - start);
      stop();
      next(i + 1);
      set(false);
      type("");
      time(Date.now());
    } finally {
      lock(false);
    }
  }

  useEffect(() => {
    if (!curKey) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        play(curId);
      } else if (e.key === "Enter" && !open) {
        e.preventDefault();
        set(true);
      } else if (open && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        submitGrade(Number(e.key) as 1 | 2 | 3 | 4);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [curKey, curId, open, busy, i]);

  if (!list[i])
    return (
      <section>
        <h2>{i ? "這一輪完成了" : "目前沒有待練的卡片"}</h2>
        <button onClick={exit}>回到學習</button>
      </section>
    );
  const id = list[i].slice(2),
    c = by[id],
    listen = list[i][0] === "L";
  return (
    <section key={i}>
      <small>
        {listen ? "接受軌 · 聽音想意思" : "產出軌 · 試著說日語"}　{i + 1} /{" "}
        {list.length}　·　快捷鍵：Space 重播 / Enter 揭曉 / 1–4 自評
      </small>
      <h2>{listen ? "聽一遍，你聽懂了什麼？" : c.zh.split("〔")[0]}</h2>
      {listen ? (
        <Sound id={id} />
      ) : (
        <input
          placeholder="直接說，或在這裡輸入日語"
          aria-label="我的答案"
          value={answer}
          onChange={(e) => type(e.target.value)}
        />
      )}
      <Mic id={id} />
      {!open ? (
        <button className="primary" onClick={() => set(true)}>
          看答案並自評
        </button>
      ) : (
        <>
          <h2 lang="ja">{c.ja}</h2>
          <p>{c.zh}</p>
          <p>{c.note}</p>
          {answer && (
            <p>
              {norm(answer) === norm(c.ja)
                ? "與示範相符"
                : "可依意思與語氣自行比對其他說法"}
            </p>
          )}
          <Sound id={id} />
          <p>回想得順利嗎？評分會調整下次複習時間。</p>
          <div className="row">
            {["重來", "吃力", "記得", "輕鬆"].map((v, k) => (
              <button
                disabled={busy}
                key={v}
                onClick={() => submitGrade((k + 1) as 1 | 2 | 3 | 4)}
              >
                {v}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
export function Quest({
  scene,
  level,
  step,
  score,
  passed,
}: {
  scene: number;
  level: number;
  step: number;
  score: Score;
  passed: string[];
}) {
  const [, title, , lines] = scenes[scene],
    [question, z, j, k, v, a] = lines[step],
    id = "S" + scene + step,
    variant = level >= 4,
    target = level === 5 ? id + "b" : variant ? id + "v" : id,
    goal = by[target].ja,
    pass = [scene, level, step].join("-");
  const [answer, type] = useState(""),
    [help, hint] = useState(false),
    [result, set] = useState(""),
    [start] = useState(Date.now),
    [busy, lock] = useState(false);
  const [choices] = useState(() => shuffle(lines.map((l) => l[1]))),
    [parts] = useState(() => shuffle(k.split(" "))),
    [used, pick] = useState<number[]>([]);
  const [missing] = useState(() =>
    Math.floor(Math.random() * j.split(" ").length),
  );
  const expected =
    level === 1
      ? z
      : level === 2
        ? k
        : level === 3
          ? j.split(" ")[missing]
          : goal;
  async function check(value: string, self = false) {
    if (busy || result) return;
    lock(true);
    const ok =
      self ||
      norm(value) === norm(expected) ||
      (level === 3 && norm(value) === norm(k.split(" ")[missing])) ||
      ((level === 4 || level === 5) &&
        norm(value) === norm(goal.replace("を", "")));
    try {
      await score(
        (level < 3 ? "L:" : "P:") + target,
        ok ? 3 : 1,
        Date.now() - start,
        ok ? pass : undefined,
        level === 4 && ok && !help && !self && !passed.includes(pass),
      );
      set(ok ? "完成" : "再試一次");
    } finally {
      lock(false);
    }
  }
  const next =
    step < 2
      ? "#quest/" + scene + "/" + level + "/" + (step + 1)
      : "#finish/" + scene + "/" + level;
  return (
    <>
      <a href="#story">← 情境劇場</a>
      <section>
        <small>
          {title}　/　Lv.{level} {levels[level - 1]}　/　{step + 1}・3
        </small>
        <progress
          aria-label="本級進度"
          value={step + Number(result === "完成")}
          max="3"
        />
        <h2>
          {level === 1
            ? "聽聽這位客人想做什麼"
            : level === 2
              ? "按聽到的順序組句"
              : variant
                ? by[target].zh
                : z}
        </h2>
        {level < 3 ? (
          <Sound id={id} />
        ) : (
          <>
            <button onClick={() => play(id + "q")}>▶ 聽店員說話</button>
            {level === 3 && (
              <p lang="ja">
                {j.split(" ").map((x, i) => (i === missing ? " ＿＿ " : x))}
              </p>
            )}
          </>
        )}
        {!result && (
          <>
            {level === 1 ? (
              <div className="stack">
                {choices.map((x) => (
                  <button key={x} onClick={() => check(x)}>
                    {x}
                  </button>
                ))}
              </div>
            ) : level === 2 ? (
              <>
                <p>{used.map((i) => parts[i]).join(" ") || "＿＿＿"}</p>
                <div className="row">
                  {parts.map((x, i) => (
                    <button
                      key={i}
                      disabled={used.includes(i)}
                      onClick={() => pick([...used, i])}
                    >
                      {x}
                    </button>
                  ))}
                  <button onClick={() => pick([])}>重排</button>
                </div>
                <button
                  className="primary"
                  onClick={() => check(used.map((i) => parts[i]).join(""))}
                >
                  確認組句
                </button>
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  check(answer);
                }}
              >
                <input
                  aria-label="日語作答"
                  placeholder={
                    level === 3 ? "填入缺少的部分" : "用完整日語回答"
                  }
                  value={answer}
                  onChange={(e) => type(e.target.value)}
                />
                <button className="primary" disabled={busy}>
                  核對答案
                </button>
              </form>
            )}
            <Mic id={target} />
            <button
              onClick={() => {
                hint(true);
                play("D041");
              }}
            >
              卡住了？請對方再說一次
            </button>
            {help && (
              <aside>
                もう一度お願いします。<p>{question}</p>
                <Sound id={id + "q"} />
                <p>先說出重點，再補禮貌語尾。</p>
                {level < 3 && <p>{k}</p>}
              </aside>
            )}
          </>
        )}
        {result && (
          <div role="status">
            <h2>{result === "完成" ? "答對了！" : "對照示範再練一次"}</h2>
            {result !== "完成" && level >= 2 && (
              <aside>
                <p>
                  {diagnoseError(
                    level === 2 ? used.map((i) => parts[i]).join("") : answer,
                    expected,
                  )}
                </p>
              </aside>
            )}
            <p lang="ja">{goal}</p>
            <Sound id={target} />
            {result === "完成" ? (
              <a className="btn primary" href={next}>
                繼續 →
              </a>
            ) : (
              <>
                <button
                  onClick={() => {
                    hint(true);
                    set("");
                    pick([]);
                    type("");
                  }}
                >
                  再試一次
                </button>
                {level >= 3 && (
                  <button
                    onClick={async () => {
                      await score(
                        "P:" + target,
                        3,
                        Date.now() - start,
                        pass,
                        false,
                      );
                      set("完成");
                    }}
                  >
                    口說或其他說法符合，自評通過
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </section>
    </>
  );
}
