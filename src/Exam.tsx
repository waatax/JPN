import { useEffect, useState } from "react";
import { tracks, tutorials } from "./native";
import { gradeSheet } from "./jlpt";
import { catalog } from "./catalog";
import { Archive, Sources } from "./Archive";
import { kanCounts, kanLevels } from "./kanji";
import { jpLevels } from "./nihongo";
import {
  goals,
  levels,
  skills as jlptSkills,
  pass,
  times,
  sections,
  lessons,
  part,
  type Item,
} from "./jlpt";
import { day, type State } from "./engine";
import { shuffle, stop } from "./practice";
import { schedule, dueItems, addTime } from "./planner";
import { Plan } from "./Plan";
import { Guide, Alerts } from "./Guide";
import {
  bjtCurriculum,
  jftCurriculum,
  jlptCurricula,
  jpMasteryTiers,
  kanMasteryTiers,
  type DeepChapter,
} from "./exam-curriculum";
import {
  bjtMockItems,
  bjtSkills,
  evalBjtBand,
  evalJftTier,
  jftMockItems,
  jftSkills,
  jlptFullMocks,
  specialMondaiExtra,
} from "./exam-mocks";
import "./exam.css";

const tabs = [
  "分級教室",
  "練習與模考",
  "錯題與紀錄",
  "報名到領證",
  "歷屆題庫",
  "我的計畫",
  "檢定指南",
  "JFT・BJT 實戰",
];
const order = [5, 0, 1, 7, 2, 4, 6, 3];
const tasks = [
  "確認學校或雇主要求的級數、繳交期限和證明種類。到台灣官網查當回考區、名額、費用與報名日期。",
  "註冊會員，依證件核對姓名、拼音、生日和證號，填妥地址、級數、考區並上傳照片。有特殊應試需求時一併查詢申請期限。",
  "期限內繳費，保存憑據，回報名查詢逐項確認繳費成功及審核通過。若要求補件，依通知期限處理。",
  "核對准考證、試場及各節入場截止時間，預查交通並留緩衝。備妥規定身分證件正本、准考證、黑色鉛筆和橡皮擦。",
  "入場前取消鬧鈴並關閉手機等設備，依監試指示放置，休息時間也不可使用。每節都須到考，逐題核對答案卡題號。",
  "依公告登入台灣官網查成績，確認通訊地址並留意掛號。合格者另收日本語能力認定書。逾期未收到或需加發成績證明，查當回 FAQ 聯絡測驗中心。",
];
const weeks = [
  "試做 A 卷找出弱項，按分級教室補基礎。",
  "每天從例句辨讀、回想詞義，再選正確漢字。",
  "整理文法接續，為每個易混句型寫一組對比例句。",
  "每篇限時先找依據，寫下其他選項錯在哪裡。",
  "先盲聽，再對稿跟讀，隔天不看文字複聽。",
  "混合重練錯題，記錄誤讀、推論或時間不足的原因。",
  "限時做全真綜合模考與 D、E 卷，再用未見過的官方題本確認弱項。",
  "完整演練分節與畫卡，複查應試清單，最後兩天只溫習。",
];

function speakSlowJa(text: string, onNote: (msg: string) => void) {
  stop();
  if (!window.speechSynthesis) {
    onNote("此瀏覽器未提供合成朗讀，請播放上方示範音檔。");
    return;
  }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = 0.78;
  u.onerror = () => onNote("裝置未安裝日語語音，請直接播放上方示範音檔。");
  window.speechSynthesis.speak(u);
}

function ChapterQuiz({ quiz }: { quiz: DeepChapter["quiz"] }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="jx-note">
      <b>課後即測檢核　</b>
      <span lang="ja">{quiz.q}</span>
      <div className="jx-options">
        {quiz.options.map((opt, idx) => (
          <button
            key={opt}
            type="button"
            aria-pressed={picked === idx}
            onClick={() => setPicked(idx)}
          >
            {idx + 1}　{opt}
          </button>
        ))}
      </div>
      {picked !== null && (
        <p role="status">
          <b>
            {picked === quiz.answer
              ? "✓ 答對了！"
              : "✕ 再想一下（正解：" + quiz.options[quiz.answer] + "）"}
          </b>
          　{quiz.why}
        </p>
      )}
    </div>
  );
}

function Info({ i }: { i: number }) {
  return (
    <>
      <h2>
        {levels[i]}　{["入門", "基礎", "日常應用", "進階理解", "深度理解"][i]}
      </h2>
      <p>{goals[i]}</p>
      <div className="jx-times">
        {sections(i).map((name, k) => (
          <span key={name}>
            {name}{" "}
            <b>
              {k === times[i].length - 1 ? "約" : ""}
              {times[i][k]} 分
            </b>
          </span>
        ))}
      </div>
      <p>
        合格須總分至少 <b>{pass[i]} / 180</b>，且
        {i < 2
          ? "言語知識與讀解合計至少 38 / 120，聽解至少 19 / 60"
          : "言語知識、讀解、聽解各至少 19 / 60"}
        。缺考任何一節都不計分。
      </p>
      <details>
        <summary>如何選級與看懂成績？</summary>
        <p>
          日本語能力試驗（JLPT）由 N5 到 N1
          逐級加深，可直接選報。測文字、語彙、文法、讀解和聽解，沒有口試與作文。先選讀得懂大半描述的級數，再以未練過的題本測速度。若每句都得查字，先退一級打底。
        </p>
        {levels.map((l, n) => (
          <p key={l}>
            <b>
              {l} · {pass[n]} 分
            </b>
            　{goals[n]}
          </p>
        ))}
        <p>
          考試分節與成績分區不同。官方採尺度分數，答對一半不能直接換成 90
          分。例如 N3 三區 50、40、18，總分 108 仍因聽解不足而未通過。
        </p>
        <a
          href="https://www.jlpt.tw/WebFile/新制測驗內容及認證基準.pdf"
          target="_blank"
          rel="noreferrer"
        >
          台灣官方級數與試程
        </a>
        　
        <a
          href="https://www.jlpt.jp/e/guideline/results.html"
          target="_blank"
          rel="noreferrer"
        >
          官方計分說明
        </a>
      </details>
    </>
  );
}

const clock = (sec: number) =>
  Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
function useSeconds(end: number) {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    if (!end) return;
    const id = setInterval(() => set(Date.now()), 250);
    return () => clearInterval(id);
  }, [end]);
  return Math.max(0, Math.ceil((end - Math.max(now, Date.now())) / 1000));
}
function Workbook({ i }: { i: number }) {
  const [k, select] = useState(0),
    [end, set] = useState(0);
  const left = useSeconds(end);
  return (
    <section>
      <h2>全長演練 · 官方題本</h2>
      <p>
        另開{" "}
        <a
          href="https://www.jlpt.jp/e/samples/sampleindex.html"
          target="_blank"
          rel="noreferrer"
        >
          官方問題集 ↗
        </a>
        ，先備好 {levels[i]}{" "}
        題本、音檔、答案卡與解答。若日站維護中，可使用已取得的官方紙本。本站提供分節計時，自行畫卡與核對答案。聽解以錄音長度為準。
      </p>
      {sections(i).map((x, n) => (
        <button
          key={n}
          disabled={!!left}
          aria-pressed={n === k}
          onClick={() => {
            select(n);
            set(0);
          }}
        >
          {x} · {times[i][n]} 分
        </button>
      ))}
      <p role="status">
        {end
          ? left
            ? "剩餘 " + clock(left)
            : "本節結束，請停筆。"
          : "計時期間請保留本頁，離開會清除計時。"}
      </p>
      <button onClick={() => set(left ? 0 : Date.now() + times[i][k] * 60000)}>
        {left ? "結束計時" : "開始本節計時"}
      </button>
    </section>
  );
}

// 長卷：JLPT 依五份短卷等比放大，其餘採正式考試時間
const longTimes = (track: number, i: number) =>
  track
    ? [track === 1 ? (i < 4 ? 50 : 60) : i < 3 ? 40 : 60]
    : i < 3
      ? [15, 45, 15]
      : [60, 15];

type SpecialKind = "jlpt-full" | "jft" | "bjt";
type Run = {
  track: number;
  level: string;
  title: string;
  items: Item[];
  timed: boolean;
  long?: boolean;
  began: number;
  customSkills?: string[];
  sectionNames?: string[];
  sectionMinutes?: number[];
  specialKind?: SpecialKind;
};
type Answers = Record<string, string>;

function Explain({
  q,
  value,
  topic,
}: {
  q: Item;
  value?: string;
  topic: string;
}) {
  return (
    <div className="jx-answer">
      <b>
        {value === q.options[0]
          ? "✓ 正確"
          : "你的答案　" + (value || "未答") + "　／　正解　" + q.options[0]}
      </b>
      {q.audio && (
        <>
          <p lang="ja">{q.body}</p>
          <audio controls src={q.audio} />
        </>
      )}
      <p>{q.why}</p>
      <small>
        知識點　{topic}　·　
        {value === q.options[0]
          ? "闔上解析，用自己的話說一次理由。"
          : "回分級教室重讀「" + topic + "」，這題明天會排進複習。"}
      </small>
    </div>
  );
}

function Session({
  run,
  i,
  topics,
  exit,
  finish,
}: {
  run: Run;
  i: number;
  topics: string[];
  exit: () => void;
  finish: (answers: Answers) => void;
}) {
  const { items, timed, title } = run;
  const [orders] = useState(() => items.map((q) => shuffle(q.options)));
  const [answers, answer] = useState<Answers>({}),
    [position, move] = useState(0),
    [marked, mark] = useState<string[]>([]),
    [played, play] = useState<string[]>([]),
    [error, warn] = useState(false);

  const customStages = run.specialKind === "jft" || run.specialKind === "bjt";
  const native = run.track > 0 && !customStages,
    single =
      native ||
      title === "進階挑戰" ||
      (!customStages &&
        !!run.sectionMinutes &&
        run.sectionMinutes.length === 1),
    q = items[position];

  const stageOf = (item: Item) =>
    single ? 0 : customStages ? item.skill : part(i, item.skill);
  const stage = stageOf(q);
  const stageLabels = run.sectionNames || sections(i);

  const [draft, type] = useState<Answers>({});
  const group =
    timed && !single ? items.filter((x) => stageOf(x) === stage) : items;
  const duration = (k: number) =>
    run.sectionMinutes
      ? run.sectionMinutes[k]
      : run.long
        ? longTimes(run.track, i)[k]
        : single
          ? 18
          : (i < 3 ? [3, 9, 3] : [12, 3])[k];
  const [end, setEnd] = useState(() =>
    timed ? Date.now() + duration(0) * 60000 : 0,
  );
  const left = useSeconds(end);
  const last = group.at(-1)!,
    next = items.indexOf(last) + 1,
    final = next === items.length;
  const blank = group.filter((x) => !answers[x.id]).length;
  function submit(auto = false) {
    if (
      !auto &&
      timed &&
      !confirm(
        (blank ? "還有 " + blank + " 題未答。" : "") +
          (final ? "確認交卷？" : "送出本節後不能返回，繼續？"),
      )
    )
      return;
    if (final) finish(answers);
    else {
      move(next);
      setEnd(0);
    }
  }
  useEffect(() => {
    if (timed && end && !left) submit(true);
  }, [end, left]);
  useEffect(() => {
    window.scrollTo(0, 0);
    warn(false);
  }, [position]);
  if (timed && !end)
    return (
      <section>
        <h2>上一節已交卷</h2>
        <p>
          下一節為{stageLabels[stage]}，限時 {duration(stage)} 分。
          {q.audio &&
            (run.specialKind === "jft"
              ? "請調好音量，本模擬比照正式考場鎖定前節。"
              : "請調好音量，每段只能播放一次。")}
        </p>
        <button
          className="primary"
          onClick={() => setEnd(Date.now() + duration(stage) * 60000)}
        >
          開始下一節
        </button>
      </section>
    );
  const value = answers[q.id],
    locked = !timed && !!value;
  const playLimit = run.specialKind === "jft" ? 2 : 1;
  const playCount = played.filter((id) => id === q.id).length;

  return (
    <section>
      <div className="heading">
        <b>
          {run.level} · {title}　{position + 1} / {items.length}
        </b>
        {timed && (
          <strong role="timer">
            {single ? "綜合" : stageLabels[stage]}　{clock(left)}
          </strong>
        )}
        <button
          className="text"
          onClick={() => {
            if (confirm("退出將捨棄本次作答，確定離開？")) exit();
          }}
        >
          退出
        </button>
      </div>
      <progress value={Object.keys(answers).length} max={items.length} />
      {q.mondai && <small className="eyebrow">{q.mondai}</small>}
      <h2 className="jx-prompt" lang="ja">
        {q.prompt}
      </h2>
      {q.context && (
        <div className="jx-context" lang="ja">
          {q.context}
        </div>
      )}
      {q.audio ? (
        <>
          <audio
            key={q.id}
            src={q.audio}
            id="jx-track"
            onError={() => warn(true)}
          />
          <button
            disabled={timed && playCount >= playLimit}
            onClick={() => {
              const audio = document.getElementById(
                "jx-track",
              ) as HTMLAudioElement;
              audio.currentTime = 0;
              const nextPlayed = [...played, q.id];
              play(nextPlayed);
              audio.play().catch(() => {
                warn(true);
                play(played);
              });
            }}
          >
            {timed && playCount >= playLimit
              ? "已播放完畢"
              : timed && playLimit > 1 && playCount > 0
                ? `▶ 再播一次（剩 ${playLimit - playCount} 次）`
                : "▶ 播放聽力"}
          </button>
          {error && <p role="alert">音訊無法播放，請確認連線後重試。</p>}
        </>
      ) : (
        q.body && (
          <p className="jx-reading" lang="ja">
            {q.body}
          </p>
        )
      )}
      {q.options.length === 1 ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!timed && draft[q.id]?.trim())
              answer({
                ...answers,
                [q.id]: draft[q.id].trim().normalize("NFKC"),
              });
          }}
        >
          <input
            aria-label="作答"
            autoComplete="off"
            placeholder="輸入日文答案"
            disabled={locked}
            value={draft[q.id] || ""}
            onChange={(e) => {
              const x = e.target.value;
              type({ ...draft, [q.id]: x });
              if (timed && Date.now() < end)
                answer({ ...answers, [q.id]: x.trim().normalize("NFKC") });
            }}
          />
          {!timed && !locked && (
            <>
              <button type="submit">確認答案</button>
              <button
                type="button"
                onClick={() => answer({ ...answers, [q.id]: "不會" })}
              >
                不會
              </button>
            </>
          )}
        </form>
      ) : (
        <div className="jx-options">
          {orders[position].map((x, n) => (
            <button
              key={x}
              aria-pressed={x === value}
              disabled={locked}
              onClick={() => {
                if (!timed || Date.now() < end)
                  answer({ ...answers, [q.id]: x });
              }}
            >
              {n + 1}　{x}
            </button>
          ))}
        </div>
      )}
      {locked && (
        <Explain
          q={q}
          value={value}
          topic={(run.customSkills || topics)[q.skill] || topics[0]}
        />
      )}
      <button disabled={group[0] === q} onClick={() => move(position - 1)}>
        上一題
      </button>
      {timed && (
        <button
          aria-pressed={marked.includes(q.id)}
          onClick={() =>
            mark(
              marked.includes(q.id)
                ? marked.filter((id) => id !== q.id)
                : [...marked, q.id],
            )
          }
        >
          ★ 標記
        </button>
      )}
      {q !== last ? (
        <button
          className="primary"
          disabled={!timed && !value}
          onClick={() => move(position + 1)}
        >
          下一題 →
        </button>
      ) : (
        <button
          className="primary"
          disabled={!timed && !value}
          onClick={() => submit()}
        >
          {final ? "交卷看結果" : "送出本節"}
        </button>
      )}
      {timed && (
        <>
          <p>本節剩 {blank} 題未答 · 換題會停止播放</p>
          {group.map((x) => (
            <button
              key={x.id}
              aria-pressed={x === q}
              onClick={() => move(items.indexOf(x))}
            >
              {items.indexOf(x) + 1}
              {answers[x.id] ? "✓" : ""}
              {marked.includes(x.id) ? "★" : ""}
            </button>
          ))}
        </>
      )}
    </section>
  );
}

export default function Exam({
  s,
  save,
}: {
  s: State;
  save: (p: Partial<State>) => Promise<void>;
}) {
  const [tab, setTab] = useState(5),
    [run, start] = useState<Run>(),
    [result, show] = useState<Answers>(),
    [specialMode, setSpecialMode] = useState<"jft" | "bjt">("jft"),
    [ttsNote, setTtsNote] = useState(""),
    [tierPick, setTierPick] = useState<number | null>(null);

  const track = Math.max(0, tracks.indexOf(s.notes["exam-track"])),
    native = track > 0;
  const gradeKey = native ? "native-grade-" + track : "jlpt-level";
  const grades = catalog[track],
    i = Math.max(
      0,
      grades.findIndex((g) => g.level === s.notes[gradeKey]),
    );
  const { level, bank, skills, forms, extra, syllabus, words } = grades[i];
  const mixed = native && !syllabus.length;
  const fullPaper = !native ? jlptFullMocks[i] : null;
  const pool = [
    ...bank,
    ...extra,
    ...(fullPaper ? fullPaper.items : []),
    ...(!native ? specialMondaiExtra : []),
  ];
  const prefix = "jlpt-" + level + "-";
  const read = (key: string) =>
    Object.hasOwn(s.notes, prefix + key) ? s.notes[prefix + key] : "";
  const write = (key: string, value: string) =>
    save({ notes: { ...s.notes, [prefix + key]: value } });
  const mistakes = pool.filter((q) => read(q.id) === "wrong");
  const history = read("log").split("\n").filter(Boolean);
  const completed = bank.filter((q) => read(q.id) === "right").length;

  function open(n: number) {
    setTab(n);
    start(undefined);
    show(undefined);
    window.scrollTo(0, 0);
  }
  function begin(
    title: string,
    items: Item[],
    timed = false,
    long = false,
    extraRun?: Partial<Run>,
  ) {
    show(undefined);
    start({
      track,
      level,
      title,
      items,
      timed,
      long,
      began: Date.now(),
      ...extraRun,
    });
    window.scrollTo(0, 0);
  }
  function check(id: string, label: string) {
    return (
      <label className="jx-task" key={id}>
        <input
          type="checkbox"
          checked={!!read(id)}
          onChange={(e) => write(id, e.target.checked ? "1" : "")}
        />
        {label}
      </label>
    );
  }
  function practice(k: number) {
    begin(
      skills[k],
      shuffle(bank.filter((q) => q.skill === k))
        .sort((a, b) => Number(!!read(a.id)) - Number(!!read(b.id)))
        .slice(0, 10),
    );
  }
  const score = (items: Item[], answers: Answers) =>
    items.filter((q) => answers[q.id] === q.options[0]).length;
  function timedForm(title: string) {
    return (
      title.startsWith("模考 ") ||
      title === "全真題型綜合模考" ||
      title === "JFT-Basic 全真模考" ||
      title === "BJT 商務全真模考"
    );
  }
  function finish(answers: Answers) {
    if (!run) return;
    const { items, title } = run;
    const activeSkills = run.customSkills || skills;
    const runPrefix =
      run.specialKind === "jft"
        ? "jlpt-JFT-"
        : run.specialKind === "bjt"
          ? "jlpt-BJT-"
          : prefix;
    const prevLog = (s.notes[runPrefix + "log"] || "")
      .split("\n")
      .filter(Boolean);
    const notes = { ...s.notes };
    for (const q of items) {
      const right = answers[q.id] === q.options[0],
        key = runPrefix + "srs-" + q.id,
        old =
          notes[key] ||
          (notes[runPrefix + q.id] === "wrong" ? "0|" + day() : "");
      const next = schedule(old, right, day());
      if (next) notes[key] = next;
      else delete notes[key];
      notes[runPrefix + q.id] = right ? "right" : "wrong";
    }
    notes["exam-time"] = addTime(
      notes["exam-time"] || "",
      day(),
      (Date.now() - run.began) / 1000,
    );
    if (timedForm(title))
      notes[runPrefix + "form-" + title] =
        score(items, answers) + " / " + items.length;
    const entry =
      day() +
      "　" +
      title +
      "　" +
      score(items, answers) +
      " / " +
      items.length +
      "　" +
      activeSkills
        .map((name, k) => {
          const group = items.filter((q) => q.skill === k);
          return group.length
            ? name + " " + score(group, answers) + "/" + group.length
            : "";
        })
        .filter(Boolean)
        .join(" · ");
    notes[runPrefix + "log"] = [entry, ...prevLog].slice(0, 60).join("\n");
    void save({ notes });
    show(answers);
    window.scrollTo(0, 0);
  }
  function long() {
    const sorted = forms
      .flat()
      .sort((a, b) =>
        native
          ? a.skill - b.skill
          : part(i, a.skill) - part(i, b.skill) || a.skill - b.skill,
      );
    begin("長卷", sorted, true, true);
  }
  const due = dueItems(pool, read, day());

  const formButtons = (
    <>
      <div className="jx-forms">
        {forms.map((items, n) => {
          const label = "ABCDE"[n] + " 卷",
            name = "模考 " + label;
          return (
            <button
              key={n}
              aria-label={"開始 " + label}
              onClick={() => begin(name, items, true)}
            >
              <b>開始 {label}</b>
              <span>
                {read("form-" + name)
                  ? "上次 " + read("form-" + name)
                  : items.length + " 題"}
              </span>
            </button>
          );
        })}
      </div>
      <p>
        <button onClick={long}>開始長卷 · {forms.flat().length} 題</button>　共{" "}
        {longTimes(track, i).reduce((a, b) => a + b)} 分鐘。合併 A～E
        卷練專注與配速，題目會重複，分數請和短卷分開看。
      </p>
    </>
  );

  if (run && !result)
    return (
      <div className="jx">
        <Session
          run={run}
          i={i}
          topics={run.customSkills || skills}
          exit={() =>
            open(run.specialKind === "jft" || run.specialKind === "bjt" ? 7 : 1)
          }
          finish={finish}
        />
      </div>
    );

  if (run && result) {
    const { items, title } = run;
    const activeSkills = run.customSkills || skills;
    const count = score(items, result),
      wrong = items.filter((q) => result[q.id] !== q.options[0]);

    // JLPT 得分區基準點（足切り）模擬檢核（僅針對含完整分區的 JLPT 模考）
    const jlptDivisions =
      run.track === 0 && run.specialKind !== "jft" && run.specialKind !== "bjt"
        ? i < 2
          ? [
              {
                name: "言語知識・讀解（官方基準點 38/120）",
                list: items.filter((q) => q.skill < 3),
              },
              {
                name: "聽解（官方基準點 19/60）",
                list: items.filter((q) => q.skill === 3),
              },
            ]
          : [
              {
                name: "言語知識（官方基準點 19/60）",
                list: items.filter((q) => q.skill < 2),
              },
              {
                name: "讀解（官方基準點 19/60）",
                list: items.filter((q) => q.skill === 2),
              },
              {
                name: "聽解（官方基準點 19/60）",
                list: items.filter((q) => q.skill === 3),
              },
            ]
        : [];
    const hasAllDivs =
      jlptDivisions.length > 0 && jlptDivisions.every((d) => d.list.length > 0);
    const dangerDivs = hasAllDivs
      ? jlptDivisions.filter(
          (d) => score(d.list, result) / d.list.length < 0.35,
        )
      : [];

    const jftEval =
      run.specialKind === "jft" ? evalJftTier(count, items.length) : null;
    const bjtEval =
      run.specialKind === "bjt" ? evalBjtBand(count, items.length) : null;

    return (
      <div className="jx">
        <small className="eyebrow">
          {run.level}　／　{title}
        </small>
        <h1>
          答對 {count} / {items.length} 題 ·{" "}
          {Math.round((count / items.length) * 100)}%
        </h1>
        <p>
          未答 {items.filter((q) => !result[q.id]).length}{" "}
          題，計入錯題。這是本站答對率，無法換算官方尺度分數或預測合格。
        </p>

        {hasAllDivs && (
          <div className={"jx-cutoff" + (dangerDivs.length ? " warn" : "")}>
            <b>
              {dangerDivs.length
                ? "⚠ 單區基準點（足切り）風險提醒"
                : "✓ 各計分區均衡度檢核通過"}
            </b>
            <p>
              {dangerDivs.length
                ? "本次在「" +
                  dangerDivs.map((d) => d.name).join("、") +
                  "」答對率偏低。正式 JLPT 若任一計分區未達基準點（19/60 或 38/120），即使總分達標仍判定不合格，請優先回分級教室補強該區！"
                : "各計分區皆跨過基本安全底線，沒有明顯單科偏廢。請持續維持配速並針對下方錯題複習。"}
            </p>
          </div>
        )}

        {jftEval && (
          <div className="jx-cutoff">
            <b>2026 新制三階模擬落點：{jftEval.tier}</b>
            <p>{jftEval.advice}</p>
          </div>
        )}

        {bjtEval && (
          <div className="jx-cutoff">
            <b>商務即戰力模擬落點：{bjtEval.band}</b>
            <p>{bjtEval.advice}</p>
          </div>
        )}

        {activeSkills.map((name, k) => {
          const group = items.filter((q) => q.skill === k),
            right = score(group, result);
          return group.length ? (
            <div className="jx-stat" key={k}>
              <b>
                {name}　{right} / {group.length}
              </b>
              <progress value={right} max={group.length} />
              {right < group.length && !run.customSkills && (
                <button onClick={() => practice(k)}>補強{name}</button>
              )}
            </div>
          ) : null;
        })}

        {wrong.length > 0 && (
          <div className="jx-card">
            <h2>考後弱點處方籤</h2>
            <p>
              本次共錯 {wrong.length} 題，已自動寫入間隔重複排程（明天第 1
              次到期複習）。建議立即執行：
            </p>
            <div className="jx-links">
              <a href="#path">回八階段學習路徑補四技基本功 →</a>
              <a href="#immersion">到真實日語沉浸室練聽解與敬語 →</a>
              <a href="#train">用訓練器強化活用與分級閱讀 →</a>
            </div>
          </div>
        )}

        {wrong.length > 0 && (
          <button
            className="primary"
            onClick={() =>
              begin("錯題重練", wrong, false, false, {
                level: run.level,
                customSkills: run.customSkills,
                specialKind: run.specialKind,
              })
            }
          >
            重練這 {wrong.length} 題
          </button>
        )}
        {run.specialKind === "jft" || run.specialKind === "bjt" ? (
          <button onClick={() => open(7)}>回 JFT・BJT 實戰專區</button>
        ) : (
          <>
            <button onClick={() => open(1)}>回練習與模考</button>
            <button onClick={() => open(0)}>回分級教室</button>
            <button onClick={() => open(2)}>查看紀錄</button>
          </>
        )}
        <section>
          <h2>逐題解析</h2>
          {items.map((q, n) => (
            <details key={q.id} open={wrong.includes(q)}>
              <summary>
                {result[q.id] === q.options[0] ? "✓" : "✕"}　{n + 1}.{" "}
                {q.mondai ? `[${q.mondai}] ` : ""}
                {q.prompt}
              </summary>
              {q.context && <div className="jx-context">{q.context}</div>}
              {!q.audio && q.body && <p className="jx-reading">{q.body}</p>}
              <Explain
                q={q}
                value={result[q.id]}
                topic={activeSkills[q.skill] || activeSkills[0]}
              />
            </details>
          ))}
        </section>
      </div>
    );
  }

  const jlptCourse = !native ? jlptCurricula[i] : null;
  const nativeTiers = track === 1 ? jpMasteryTiers : kanMasteryTiers;
  const defaultTierIdx =
    track === 1
      ? i < 3
        ? 0
        : i < 5
          ? 1
          : 2
      : i < 6
        ? 0
        : i < 9
          ? 1
          : i === 9
            ? 2
            : 3;
  const activeTier =
    nativeTiers[
      tierPick !== null && tierPick < nativeTiers.length
        ? tierPick
        : defaultTierIdx
    ];

  const allUnseenJlpt = [
    ...jlptFullMocks.flatMap((m) => m.items),
    ...specialMondaiExtra,
  ];
  const starDrills = allUnseenJlpt.filter((q) => q.mondai?.includes("★"));
  const clozeDrills = allUnseenJlpt.filter((q) =>
    q.mondai?.includes("文章の文法"),
  );
  const infoDrills = allUnseenJlpt.filter((q) =>
    q.mondai?.includes("情報検索"),
  );
  const replyDrills = allUnseenJlpt.filter((q) =>
    q.mondai?.includes("即時応答"),
  );

  return (
    <div className="jx">
      <div className="heading">
        <div>
          <small className="eyebrow">
            日本語の試験　／　
            {tab === 7
              ? specialMode === "jft"
                ? "JFT-Basic"
                : "BJT 商務日語"
              : level}
          </small>
          <h1>日檢備考室</h1>
        </div>
        {!native && tab !== 7 && (
          <div className="jx-level">
            {levels.map((l) => (
              <button
                key={l}
                aria-pressed={level === l}
                onClick={() => save({ notes: { ...s.notes, "jlpt-level": l } })}
              >
                {l}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="jx-track">
        {tracks.map((name, n) => (
          <button
            key={n}
            aria-pressed={tab !== 7 && track === n}
            onClick={() => {
              setTierPick(null);
              setTab(0);
              save({ notes: { ...s.notes, "exam-track": name } });
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {native && tab !== 7 && (
        <div className="jx-grades" aria-label="級別">
          {grades.map((g, n) => (
            <button
              key={g.level}
              aria-pressed={n === i}
              onClick={() => {
                setTierPick(null);
                save({ notes: { ...s.notes, [gradeKey]: g.level } });
              }}
            >
              {n === grades.length - 1
                ? "跨級"
                : (track === 1 ? jpLevels : kanLevels)[n] + " 級"}
            </button>
          ))}
        </div>
      )}
      <small>
        JLPT 最高為
        N1。想精進母語者也會考的用法與漢字，請選日本語検定或漢検；赴日特定技能簽證或日商職場即戰力請點選「JFT・BJT
        實戰」。
      </small>
      <div className="jx-menu">
        {order.map((n) => (
          <button key={n} aria-pressed={tab === n} onClick={() => open(n)}>
            {tabs[n]}
            {n === 2 && mistakes.length ? " · " + mistakes.length : ""}
          </button>
        ))}
      </div>

      {tab === 5 && (
        <Plan
          key={level}
          track={track}
          grade={grades[i]}
          grades={native ? grades.slice(0, -1) : grades}
          s={s}
          save={save}
          read={read}
          go={(t) => {
            if (t.kind === "due") begin("到期複習", shuffle(due).slice(0, 20));
            else if (t.kind === "lesson") open(0);
            else if (t.kind === "skill") practice(t.n);
            else if (t.kind === "form")
              begin("模考 " + "ABCDE"[t.n] + " 卷", forms[t.n], true);
            else if (t.kind === "long") long();
            else open(6);
          }}
        />
      )}

      {tab === 6 && (
        <Guide
          track={track}
          i={i}
          mixed={mixed}
          level={level}
          onJump={(jump) => {
            if (!jump) return;
            if (jump.kind === "special") {
              setSpecialMode(jump.mode);
              open(7);
            } else {
              const notes: Record<string, string> = {
                ...s.notes,
                "exam-track": tracks[jump.track],
              };
              if (jump.level) {
                if (jump.track === 0) notes["jlpt-level"] = jump.level;
                else notes["native-grade-" + jump.track] = jump.level;
              }
              void save({ notes });
              open(0);
            }
          }}
        />
      )}

      {tab === 7 && (
        <>
          <section className="jx-intro">
            <h2>JFT-Basic ＆ BJT 商務日語 實戰專區</h2>
            <p>
              兩大台灣常年可考的電腦化檢定（CBT），考完當場看分數！點選下方切換完整課程教學與全真題型模擬考：
            </p>
            <div className="jx-grades" aria-label="CBT 檢定選擇">
              <button
                type="button"
                aria-pressed={specialMode === "jft"}
                onClick={() => setSpecialMode("jft")}
              >
                JFT-Basic 生活基礎檢定（2026 三階新制）
              </button>
              <button
                type="button"
                aria-pressed={specialMode === "bjt"}
                onClick={() => setSpecialMode("bjt")}
              >
                BJT 商務日語（含圖表・郵件聴読解）
              </button>
            </div>
          </section>

          {specialMode === "jft" ? (
            <>
              <section>
                <small className="eyebrow">{jftCurriculum.badge}</small>
                <h2>{jftCurriculum.title}</h2>
                <p>{jftCurriculum.overview}</p>
                <div className="jx-card">
                  <h3>Prometric 電腦考場四大規則</h3>
                  <ul>
                    {jftCurriculum.cbtRules.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>
                <div className="jx-stat">
                  <button
                    type="button"
                    className="primary"
                    onClick={() =>
                      begin("JFT-Basic 全真模考", jftMockItems, true, false, {
                        level: "JFT-Basic",
                        customSkills: jftSkills,
                        sectionNames: jftSkills,
                        sectionMinutes: [5, 5, 5, 5],
                        specialKind: "jft",
                      })
                    }
                  >
                    開始 JFT-Basic 四節限時模考（16 題・20 分）
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      begin("JFT-Basic 解析練習", jftMockItems, false, false, {
                        level: "JFT-Basic",
                        customSkills: jftSkills,
                        specialKind: "jft",
                      })
                    }
                  >
                    不限時解析學習模式
                  </button>
                  {s.notes["jlpt-JFT-form-JFT-Basic 全真模考"] && (
                    <span>
                      上次模考：{s.notes["jlpt-JFT-form-JFT-Basic 全真模考"]}
                    </span>
                  )}
                </div>
              </section>
              <div className="jx-lessons">
                {jftCurriculum.sections.map((sec) => (
                  <section key={sec.name}>
                    <h3>{sec.name}</h3>
                    <p>{sec.focus}</p>
                    <div className="jx-note">
                      <b lang="ja">{sec.example.ja}</b>
                      <br />
                      <small>{sec.example.reading}</small>
                      <p>{sec.example.zh}</p>
                      {sec.example.audio && (
                        <audio
                          controls
                          preload="none"
                          src={sec.example.audio}
                        />
                      )}
                      <small>{sec.example.point}</small>
                    </div>
                  </section>
                ))}
              </div>
              <section>
                <h2>官方報名與樣題資源</h2>
                <p className="jx-links">
                  <a
                    href="https://www.jpf.go.jp/jft-basic/about/index.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    JFT-Basic 官方介紹與新制三階基準 ↗
                  </a>
                  <a
                    href="https://www.jpf.go.jp/jft-basic/sample/q01.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    官方電腦 CBT 操作體驗樣題 ↗
                  </a>
                  <a
                    href="https://www.prometric-jp.com/ja/ssw/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Prometric 考場預約入口 ↗
                  </a>
                </p>
              </section>
            </>
          ) : (
            <>
              <section>
                <small className="eyebrow">{bjtCurriculum.badge}</small>
                <h2>{bjtCurriculum.title}</h2>
                <p>{bjtCurriculum.overview}</p>
                <div className="jx-card">
                  <h3>Pearson VUE 電腦考場致勝鐵律</h3>
                  <ul>
                    {bjtCurriculum.cbtRules.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>
                <div className="jx-stat">
                  <button
                    type="button"
                    className="primary"
                    onClick={() =>
                      begin("BJT 商務全真模考", bjtMockItems, true, false, {
                        level: "BJT",
                        customSkills: bjtSkills,
                        sectionNames: bjtSkills,
                        sectionMinutes: [8, 8, 9],
                        specialKind: "bjt",
                      })
                    }
                  >
                    開始 BJT 三部限時模考（15 題・25 分）
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      begin("BJT 聴読解解析練習", bjtMockItems, false, false, {
                        level: "BJT",
                        customSkills: bjtSkills,
                        specialKind: "bjt",
                      })
                    }
                  >
                    不限時解析學習模式
                  </button>
                  {s.notes["jlpt-BJT-form-BJT 商務全真模考"] && (
                    <span>
                      上次模考：{s.notes["jlpt-BJT-form-BJT 商務全真模考"]}
                    </span>
                  )}
                </div>
              </section>
              <div className="jx-lessons">
                {bjtCurriculum.sections.map((sec) => (
                  <section key={sec.name}>
                    <h3>{sec.name}</h3>
                    <p>{sec.focus}</p>
                    <div className="jx-note">
                      <b lang="ja">{sec.example.ja}</b>
                      <br />
                      <small>{sec.example.reading}</small>
                      <p>{sec.example.zh}</p>
                      {sec.example.audio && (
                        <audio
                          controls
                          preload="none"
                          src={sec.example.audio}
                        />
                      )}
                      <small>{sec.example.point}</small>
                    </div>
                  </section>
                ))}
              </div>
              <section>
                <h2>官方報名與商務連動修練</h2>
                <p className="jx-links">
                  <a
                    href="https://www.kanken.or.jp/bjt/about/level_sample/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    BJT 官方等級基準與樣題 ↗
                  </a>
                  <a
                    href="https://www.pearsonvue.co.jp/Clients/BJT.aspx"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Pearson VUE 報名中心 ↗
                  </a>
                  <a href="#immersion">站內真實日語沉浸室：動態敬語調音台 →</a>
                </p>
              </section>
            </>
          )}
        </>
      )}

      {(tab === 3 || tab === 4) && track === 0 && <Alerts />}
      {tab === 4 && (
        <Archive
          key={level}
          track={track}
          i={i}
          level={level}
          read={read}
          write={write}
        />
      )}
      {tab === 1 && extra.length > 0 && (
        <section>
          <h2>{level} · 進階挑戰</h2>
          <p>
            教室例題以外的 {extra.length} 題，限時 18 分鐘。
            {track === 0
              ? "練習詞義、句子重組、論說文與跨文比較。"
              : track === 1
                ? "辨認商務用語、語義和表記。"
                : "讀音填平假名，其他題填日文漢字。"}
            交卷後可看解析，離開會捨棄本次作答。
          </p>
          <button onClick={() => begin("進階挑戰", extra, true)}>
            開始進階挑戰
          </button>
        </section>
      )}
      {native && tab === 0 && (
        <>
          <section className="jx-intro">
            {mixed ? (
              <NativeInfo track={track} />
            ) : (
              <>
                <h2>
                  {level} · {syllabus[0]}
                </h2>
                <p>
                  {track === 1
                    ? "六領域與綜合運用 · 正式時間 " +
                      (i >= 4 ? 60 : 50) +
                      " 分鐘。準級依同卷得分認定。"
                    : "累計範圍 " +
                      kanCounts[i] +
                      " 字 · 紙筆 " +
                      (i < 3 ? 40 : 60) +
                      " 分鐘。本課精選 30 組詞，依次練習讀音、書寫和" +
                      skills[2] +
                      "。"}
                </p>
                <p>
                  先做 A
                  卷診斷，再依各科解析完成課程。每完成一輪訂正換下一卷，最後用歷屆題本檢驗速度。
                </p>
                <details>
                  <summary>制度與選級說明</summary>
                  <NativeInfo track={track} />
                </details>
              </>
            )}
            <button className="primary" onClick={() => open(1)}>
              進入測驗 →
            </button>
            　已答對 {completed} / {bank.length}
          </section>

          <section>
            <h2>{tracks[track]} 系統化核心攻略與繁中母語者防雷</h2>
            <div className="jx-grades" aria-label="教學階層">
              {nativeTiers.map((tier, idx) => (
                <button
                  key={tier.id}
                  type="button"
                  aria-pressed={activeTier.id === tier.id}
                  onClick={() => setTierPick(idx)}
                >
                  {tier.grades.split("（")[0]}
                </button>
              ))}
            </div>
            <div className="jx-card">
              <small className="eyebrow">{activeTier.grades}</small>
              <h3>{activeTier.title}</h3>
              <p>{activeTier.summary}</p>
              <div className="jx-pillars">
                {activeTier.pillars.map(([head, detail]) => (
                  <div key={head} className="jx-pillar">
                    <b>{head}</b>
                    <p>{detail}</p>
                  </div>
                ))}
              </div>
              {activeTier.traps.map((t) => (
                <div key={t.pair} className="jx-trap">
                  <b>易混防雷：{t.pair}</b>
                  <p>{t.diff}</p>
                  <small>繁中考生陷阱：{t.trap}</small>
                </div>
              ))}
              {activeTier.examples.map((ex) => (
                <div key={ex.ja} className="jx-note">
                  <b lang="ja">{ex.ja}</b>　<small>{ex.reading}</small>
                  <p>{ex.zh}</p>
                  {ex.audio && <audio controls preload="none" src={ex.audio} />}
                  <small>{ex.point}</small>
                </div>
              ))}
              <p className="jx-reading">
                <b>得分與應試策略　</b>
                {activeTier.strategy}
              </p>
            </div>
          </section>

          {!mixed && (
            <section>
              <h2>本級詞表 · {words.length} 組</h2>
              <p>先讀漢字，在紙上寫下讀音與意思，再展開核對。</p>
              <div className="jx-lex">
                {words.map((x) => (
                  <details key={level + x.word}>
                    <summary lang="ja">{x.word}</summary>
                    {x.kana} · {x.meaning}
                  </details>
                ))}
              </div>
            </section>
          )}
          <div className="jx-lessons">
            {skills.map((name, k) => (
              <section key={level + k}>
                <h2>{name}</h2>
                <p>{mixed ? tutorials[track - 1][k] : syllabus[k + 1]}</p>
                {!mixed && (
                  <div className="jx-reading">
                    {track === 1
                      ? [
                          "將例句的主體換成自己，再改寫成對長輩說話的句子。",
                          "還原主語和謂語，再替換時態或語氣。",
                          "為詞表中三個詞各寫一個搭配。",
                          "先說出字面意思，再以白話表達語境義。",
                          "寫一對易混詞，標出決定用字的線索。",
                          "遮掉讀音，寫完再對照長音、促音。",
                          "先用一句話回答，再指出原文中能排除其他答案的字句。",
                        ][k]
                      : [
                          "先按拍朗讀六詞，再遮住漢字重述意思。",
                          "先在紙上寫，核對部件、筆畫與日本字體，再輸入答案。",
                          "找出兩組規律相同的例題，寫一行自己的判斷理由。",
                          "將答案放回完整語境再朗讀，第二次練習時用紙筆默寫。",
                        ][k]}
                  </div>
                )}
                <details>
                  <summary>展開例題與解析</summary>
                  {bank
                    .filter((q) => q.skill === k)
                    .map((q) => (
                      <div key={q.id} className="jx-note">
                        {q.prompt}
                        <br />
                        <b>{q.options[0]}</b>　{q.why}
                      </div>
                    ))}
                </details>
                {check("lesson" + k, "已完成本課")}
                <button onClick={() => practice(k)}>練習{name}</button>
              </section>
            ))}
          </div>
        </>
      )}
      {native && tab === 0 && <Sources track={track} />}
      {native && tab === 1 && (
        <>
          <section className="jx-intro">
            <h2>
              {level} · {mixed ? "跨級綜合卷" : "分級模考"}
            </h2>
            <p>
              每卷 {forms[0].length} 題，限時 18
              分鐘。原創短卷取自課堂題庫，各卷題目不同，部分詞彙會換方向考讀音、書寫或詞義。離開頁面會捨棄未交卷作答。
            </p>
            {track === 2 && (
              <p>
                讀音與部首名請填平假名，筆畫填數字，其餘依題意填日文漢字。建議先在紙上默寫再輸入。系統只比對指定答案，異體字、其他讀法及筆跡請對照官方採點基準自行核對。
              </p>
            )}
            {formButtons}
          </section>
          <section>
            <h2>分項練習 · 每回至多十題</h2>
            {skills.map((name, k) => (
              <button key={k} onClick={() => practice(k)}>
                {name} · {bank.filter((q) => q.skill === k).length} 題
              </button>
            ))}
          </section>
        </>
      )}
      {native && tab === 3 && (
        <section>
          <NativeInfo track={track} />
          {[
            "查主辦單位當回簡章，確認可報級別、考場與國外地址限制，先確認有可到達的考場再付款。",
            "依個人或團體流程申請、繳費，留存受理編號和憑據，確認受驗票、照片要求及試場。",
            "用官方例題限時紙筆演練，核對配點與採點基準，考前按受驗票準備證件和文具。",
            "按主辦方說明查結果、核對姓名與認定級別，確認證明文件寄送或領取方式。",
          ].map((x, k) => check("task" + k, x))}
        </section>
      )}
      {!native && tab === 0 && (
        <>
          <section className="jx-intro">
            <Info i={i} />
            <div className="jx-stat">
              <button className="primary" onClick={() => open(1)}>
                開始練習與模考 →
              </button>
              <span>
                最近答對 {completed} / {bank.length} 題
              </span>
              <progress max={bank.length} value={completed} />
            </div>
          </section>

          {jlptCourse && (
            <section>
              <h2>{level} 學習藍圖與站內修練直連</h2>
              <p>
                <b>{jlptCourse.stageLink}</b>
              </p>
              <p>{jlptCourse.summary}</p>
              <p>
                <b>先備基礎　</b>
                {jlptCourse.prereq}
              </p>
              <div className="jx-links">
                {jlptCourse.bridges.map(([label, href]) => (
                  <a key={label + href} href={href}>
                    {label} →
                  </a>
                ))}
              </div>
              {ttsNote && <small role="status">{ttsNote}</small>}
            </section>
          )}

          <Sources track={0} />
          <h2>{level} 四科深度教室</h2>
          {jlptCourse &&
            jlptCourse.chapters.map((ch, k) => {
              const [shortTitle, shortBody, shortEx] = lessons[i][k];
              return (
                <section key={ch.id} className="jx-card">
                  <small className="eyebrow">
                    0{k + 1}　{skills[k]}　·　{shortTitle}
                  </small>
                  <h3>{ch.title}</h3>
                  <p>
                    <b>本課目標　</b>
                    {ch.goal}
                  </p>
                  <p>
                    {shortBody}　{shortEx}
                  </p>

                  <div className="jx-pillars">
                    {ch.pillars.map(([head, detail]) => (
                      <div key={head} className="jx-pillar">
                        <b>{head}</b>
                        <p>{detail}</p>
                      </div>
                    ))}
                  </div>

                  {ch.examples.map((ex) => (
                    <div key={ex.ja} className="jx-note">
                      <b lang="ja">{ex.ja}</b>
                      <br />
                      <small>{ex.reading}</small>
                      <p>{ex.zh}</p>
                      {ex.audio && (
                        <audio controls preload="none" src={ex.audio} />
                      )}
                      <button
                        type="button"
                        onClick={() => speakSlowJa(ex.ja, setTtsNote)}
                      >
                        慢速朗讀 0.78x
                      </button>
                      <p>
                        <small>重點拆解：{ex.point}</small>
                      </p>
                    </div>
                  ))}

                  {ch.confusions.map((c) => (
                    <div key={c.pair} className="jx-trap">
                      <b>易混對照：{c.pair}</b>
                      <p>{c.diff}</p>
                      <small>繁中母語者失分陷阱：{c.trap}</small>
                    </div>
                  ))}

                  <div className="jx-reading">
                    <b>官方題型解題步驟與配速　</b>
                    {ch.strategy}
                  </div>

                  <ChapterQuiz key={ch.id} quiz={ch.quiz} />

                  <details>
                    <summary>
                      展開本課題庫詳解（
                      {
                        [
                          "12 組詞彙與搭配",
                          "句型與接續拆解",
                          "短文精讀與推論",
                          "聽力原音逐句對照",
                        ][k]
                      }
                      ）
                    </summary>
                    {bank
                      .filter(
                        (q) =>
                          q.skill === k && (k !== 0 || q.id.endsWith("-1")),
                      )
                      .map((q) => (
                        <div className="jx-note" key={q.id}>
                          {k !== 0 && (
                            <b>
                              {q.prompt.replace(
                                "（　）",
                                "【" + q.options[0] + "】",
                              )}
                            </b>
                          )}
                          {q.audio && (
                            <audio controls preload="none" src={q.audio} />
                          )}{" "}
                          {q.body && <p lang="ja">{q.body}</p>}
                          {k > 1 && <b>→ {q.options[0]}　</b>}
                          {q.why}
                        </div>
                      ))}
                  </details>
                  {check("lesson" + k, "已完成本課")}
                  <button onClick={() => practice(k)}>練習{skills[k]} →</button>
                </section>
              );
            })}
          <section>
            <h2>八週複習計畫</h2>
            <p>
              適合已學過目標級的考生，可依進度重複各週。每天先用 10 分鐘複習、20
              分鐘練一科、10 分鐘訂正。初學者先從{" "}
              <a href="#video/K01">五十音影片</a>、<a href="#words">單字跟讀</a>{" "}
              和 <a href="#lab">工坊基礎</a> 開始。進階可搭配工坊的精讀筆記。
            </p>
            {weeks.map((w, k) =>
              check("week" + k, "第 " + (k + 1) + " 週　" + w),
            )}
          </section>
        </>
      )}
      {!native && tab === 1 && (
        <>
          <section className="jx-intro">
            <h2>{level} 分節模考</h2>
            <p>
              每卷 14 題，限時 15 分鐘。
              {i < 3 ? "文字語彙 3 分、文法讀解 9 分" : "言語知識與讀解 12 分"}
              、聽解 3
              分。聽力每題限播一次。本節時間到自動交卷，節間可休息。離開或重整會放棄未交卷的作答。
            </p>
            <p>
              五卷選自教學題庫。同級各卷不重複出同一道題，部分詞彙會換方向考。建議
              A 卷診斷，B、C 卷分段複習，D、E
              卷限時驗收。下方另提供「未見新題全真題型綜合模考」與官方題本計時。
            </p>
            {formButtons}
          </section>

          {fullPaper && (
            <section className="jx-card">
              <small className="eyebrow">
                100% 未見新題　·　涵蓋 ★星號重組・文章文法・情報檢索・聽解
              </small>
              <h2>{level} 全真題型綜合模擬考</h2>
              <p>
                與上方 A～E 短卷完全分離的{" "}
                <b>{fullPaper.items.length} 道全新綜合試題</b>，依官方{" "}
                {sections(i).join(" → ")} 分節（合計{" "}
                {fullPaper.sectionMinutes.reduce((a, b) => a + b)}{" "}
                分鐘），交卷後自動檢核<b>各計分區基準點（足切り）風險</b>
                並開立弱點處方籤。
              </p>
              <div className="jx-stat">
                <button
                  type="button"
                  className="primary"
                  onClick={() =>
                    begin("全真題型綜合模考", fullPaper.items, true, false, {
                      sectionMinutes: fullPaper.sectionMinutes,
                      specialKind: "jlpt-full",
                    })
                  }
                >
                  開始 {level} 全真限時模考
                </button>
                <button
                  type="button"
                  onClick={() =>
                    begin("全真題型解析練習", fullPaper.items, false)
                  }
                >
                  不限時解析學習模式
                </button>
                {read("form-全真題型綜合模考") && (
                  <span>上次成績：{read("form-全真題型綜合模考")}</span>
                )}
              </div>
            </section>
          )}

          <section>
            <h2>官方必考特殊題型專項特訓</h2>
            <p>
              針對台灣考生最易失分或卡時的四大 JLPT
              標誌題型，集中跨級代表題一次練透解題手感（不限時，選答即看詳解）：
            </p>
            <div className="jx-special-grid">
              <button
                type="button"
                onClick={() => begin("★ 星號句子重組特訓", shuffle(starDrills))}
              >
                ★ 星號句子重組（＿＿ ＿＿ ★ ＿＿）· {starDrills.length} 題
              </button>
              <button
                type="button"
                onClick={() =>
                  begin("文章の文法（篇章克漏字）特訓", shuffle(clozeDrills))
                }
              >
                文章の文法（接續與視點）· {clozeDrills.length} 題
              </button>
              <button
                type="button"
                onClick={() =>
                  begin("情報検索（表格與規章速查）特訓", shuffle(infoDrills))
                }
              >
                情報検索（多條件傳單／規章）· {infoDrills.length} 題
              </button>
              <button
                type="button"
                onClick={() =>
                  begin("聴解・即時應答特訓", shuffle(replyDrills))
                }
              >
                聴解・即時應答與潛台詞 · {replyDrills.length} 題
              </button>
            </div>
          </section>

          <section>
            <h2>單科練習</h2>
            <p>
              每回最多 10
              題，優先出未做過的題目。不限時，可重播，選答後立即顯示解析。
            </p>
            {skills.map((name, k) => (
              <button key={k} onClick={() => practice(k)}>
                {name} · 共 {bank.filter((q) => q.skill === k).length} 題
              </button>
            ))}
          </section>
          <Workbook key={i} i={i} />
          <CheckSheet
            key={level}
            record={(entry) =>
              write("log", [entry, ...history].slice(0, 60).join("\n"))
            }
          />
        </>
      )}
      {tab === 2 && (
        <>
          <section>
            <h2>
              {level} 錯題本 · {mistakes.length}
            </h2>
            <p>
              已作答 {pool.filter((q) => read(q.id)).length} / {pool.length}{" "}
              題。交卷後依最近一次答案更新，答對就移出。答錯的題會在
              1、3、7、14、30 天後再考，現有 {due.length} 題到期。進度隨
              <a href="#settings">設定的 JSON 備份</a>保存。
            </p>
            {mistakes.length ? (
              <button
                className="primary"
                onClick={() => begin("錯題重練", shuffle(mistakes))}
              >
                重練全部錯題
              </button>
            ) : (
              <button onClick={() => open(1)}>前往練習</button>
            )}
            {mistakes.map((q) => (
              <details key={q.id}>
                <summary>
                  {skills[q.skill]}　{q.prompt}
                </summary>
                {q.context && <div className="jx-context">{q.context}</div>}
                {q.audio && <audio controls src={q.audio} />}
                <p>{q.body}</p>
                <b>{q.options[0]}</b>　{q.why}
              </details>
            ))}
          </section>
          <section>
            <h2>最近 60 次交卷</h2>
            {history.length
              ? history.map((entry, k) => <p key={k}>{entry}</p>)
              : "尚無交卷紀錄。"}
          </section>
        </>
      )}
      {!native && tab === 3 && (
        <>
          <section>
            <h2>台灣考區 · {level} 清單</h2>
            <p>
              本站提供備考練習。正式報名、查成績與證書申請請至{" "}
              <a href="https://www.jlpt.tw/" target="_blank" rel="noreferrer">
                台灣 JLPT 官網 ↗
              </a>
              。通常在 7 月、12 月舉行，日期、費用與規則以當回公告為準。
            </p>
            <label>
              我的考試日期　
              <input
                type="date"
                value={read("date")}
                onChange={(e) => write("date", e.target.value)}
              />
            </label>
            {read("date") && (
              <b>
                　
                {read("date") < day()
                  ? "考試已結束"
                  : "距考試 " +
                    Math.round(
                      (Date.parse(read("date")) - Date.parse(day())) / 86400000,
                    ) +
                    " 天"}
              </b>
            )}
            {tasks.map((t, k) => check("task" + k, t))}
            <p>
              查核資料 · 2026 年 12 月　
              {[
                ["FAQ01", "報名資格"],
                ["FAQ05", "繳費確認"],
                ["FAQ08", "考前準備"],
                ["notice", "應試須知"],
                ["FAQ11", "成績與證書"],
              ].map(([p, t]) => (
                <a
                  key={p}
                  target="_blank"
                  rel="noreferrer"
                  href={"https://www.jlpt.tw/WebFile/" + p + ".pdf"}
                >
                  {t}　
                </a>
              ))}
            </p>
          </section>
          <section>
            <Info i={i} />
          </section>
        </>
      )}
    </div>
  );
}
function NativeInfo({ track }: { track: number }) {
  return track === 1 ? (
    <>
      <h2>日本語検定 · 日語運用</h2>
      <p>
        適合想改善求職信、商務往來和文章校對的人。從 7 級到 1 級，7～5
        級先練日常與學校用語，4～3 級進入正式表達，2～1
        級重視職場、社會與高階語感。N1 後建議先用官方 3 級或 2
        級題找盲點，再挑戰 1 級。
      </p>
      <p>
        1～3 級考 60 分鐘，4～7 級考 50 分鐘。報考 1 級時，總得分率約 80%
        以上認定 1 級、約 70% 以上準 1 級。其餘各級約 70% 和
        60%。準級依同一份試卷的成績認定。2025 年度起取消各領域最低得分限制。
      </p>
      <p>
        輪流練六領域，再把一封信分三輪校訂，依序檢查人物關係、句法、字詞。正式題有跨領域應用，練習時要說出修改理由。
      </p>
      <p>
        <a
          target="_blank"
          rel="noreferrer"
          href="https://www.nihongokentei.jp/info/exam/flow.html"
        >
          受驗流程與考場
        </a>
        　
        <a
          target="_blank"
          rel="noreferrer"
          href="https://www.nihongokentei.jp/check/"
        >
          各級官方試題
        </a>
        　
        <a
          target="_blank"
          rel="noreferrer"
          href="https://www.nihongokentei.jp/news/notice/2025/02_25.pdf"
        >
          認定基準
        </a>
        　
        <a
          target="_blank"
          rel="noreferrer"
          href="https://www.nihongokentei.jp/guide/faq/"
        >
          報名及結果 FAQ
        </a>
      </p>
    </>
  ) : (
    <>
      <h2>日本漢字能力検定 · 漢検</h2>
      <p>
        適合需要精確讀寫、校對和閱讀古典的人。全 12 階，10～5
        級對應小學學習漢字，4 級、3 級、準 2 級逐步擴充。進階從 2 級常用漢字
        2,136 字開始，再到準 1 級約 3,000 字、1 級約 6,000 字，包含古典語彙。準
        1 級是獨立報考的級別。
      </p>
      <p>
        紙筆考試 8～10 級 40 分鐘、滿分 150，合格約八成。其餘 60 分鐘、滿分
        200，7～準 2 級約七成，2 級、準 1 級、1 級約八成。1 級和準 1
        級限公開會場。
      </p>
      <p>
        第一輪按部首分類寫錯的字，第二輪做同音詞辨義，第三輪限時默寫。中文使用者要特別檢查日文字體與送假名。2～10
        級不接受舊字體，準 1 級與 1 級另依要覽。
      </p>
      <p>
        <a
          target="_blank"
          rel="noreferrer"
          href="https://www.kanken.or.jp/kanken/grades/overview/"
        >
          各級範圍與採點
        </a>
        　
        <a
          target="_blank"
          rel="noreferrer"
          href="https://www.kanken.or.jp/kanken/"
        >
          官方題例、個人申請與合否查詢
        </a>
      </p>
    </>
  );
}
function CheckSheet({
  record,
}: {
  record: (summary: string) => Promise<void>;
}) {
  const [saved, mark] = useState(false);
  return (
    <section>
      <h2>紙本對答案</h2>
      <p>
        依每科順序輸入選項編號 1～4，空白題填 0，可用空格分組。例如作答 1 0
        3，解答 1 2 3。只填有練習的科目。錯題序號從每欄第 1 題算起。
      </p>
      <form
        onChange={() => mark(false)}
        onSubmit={async (e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          const rows: string[] = [];
          let right = 0,
            total = 0;
          for (const name of jlptSkills) {
            const a = String(fields.get(name)),
              key = String(fields.get(name + "key"));
            if (!a.trim() && !key.trim()) continue;
            const r = gradeSheet(a, key);
            if (!r) return alert(name + " 的答案長度或編號有誤，請核對。");
            right += r.right;
            total += r.total;
            rows.push(
              name +
                " " +
                r.right +
                "/" +
                r.total +
                (r.missed.length ? "（錯題 " + r.missed.join("、") + "）" : ""),
            );
          }
          if (!total) return alert("請先填寫至少一科。");
          await record(
            day() +
              "　" +
              (String(fields.get("title")).trim() || "紙本練習") +
              "　" +
              right +
              "/" +
              total +
              " · " +
              Math.round((right * 100) / total) +
              "%　" +
              rows.join("　"),
          );
          mark(true);
        }}
      >
        <label>
          題本名稱　
          <input name="title" maxLength={40} placeholder="例如 官方第二集" />
        </label>
        {jlptSkills.map((name) => (
          <div key={name} className="jx-stat">
            <b>{name}</b>
            <input
              aria-label={name + "作答"}
              name={name}
              placeholder="我的作答"
              inputMode="numeric"
            />
            <input
              aria-label={name + "解答"}
              name={name + "key"}
              placeholder="正確解答"
              inputMode="numeric"
            />
          </div>
        ))}
        <button className="primary" disabled={saved}>
          核對並存入紀錄
        </button>
        {saved && (
          <p role="status">
            已儲存，請到「錯題與紀錄」查看各科答對數及錯題序號。紙本題目需回原題本訂正。
          </p>
        )}
      </form>
    </section>
  );
}
