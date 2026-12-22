import { useEffect, useState } from "react";
import { day, type State } from "./engine";
import { Mic, stop } from "./practice";
import {
  newsCases,
  soundRules,
  magazineArticles,
  waseiTraps,
  dramaScenes,
  kansaiQuiz,
  registerScenarios,
  keigoChecks,
  pragmaticMissions,
  emotionLexicon,
  piItems,
  fluencyTopics,
} from "./immersion-data";

const TABS = [
  ["news", "新聞解壓"],
  ["magazine", "雜誌擬態語"],
  ["drama", "日劇與縮約"],
  ["keigo", "動態敬語"],
  ["kuki", "讀空氣模擬"],
  ["heart", "交心劇場"],
  ["science", "4/3/2 × PI"],
] as const;

type TabId = (typeof TABS)[number][0];

function speakJa(text: string, rate = 1, onNote?: (msg: string) => void) {
  stop();
  if (!window.speechSynthesis) {
    onNote?.("此瀏覽器未提供語音朗讀，仍可搭配文字與錄音練習。");
    return;
  }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = rate;
  u.onerror = () => onNote?.("裝置目前無法朗讀日語語音，請以文字練習。");
  window.speechSynthesis.speak(u);
}

function SpeakBtn({
  text,
  label = "▶ 朗讀",
  slow = true,
}: {
  text: string;
  label?: string;
  slow?: boolean;
}) {
  const [note, setNote] = useState("");
  return (
    <span className="row">
      <button type="button" onClick={() => speakJa(text, 1, setNote)}>
        {label}
      </button>
      {slow && (
        <button type="button" onClick={() => speakJa(text, 0.78, setNote)}>
          慢速 0.78x
        </button>
      )}
      {note && <small role="status">{note}</small>}
    </span>
  );
}

function recordActivity(
  s: State,
  save: (p: Partial<State>) => Promise<void>,
  key: string,
) {
  const today = day();
  const prev = s.notes[key] || "";
  if (prev === today) return;
  save({ notes: { ...s.notes, [key]: today } });
}

function NewsLab({
  s,
  save,
}: {
  s: State;
  save: (p: Partial<State>) => Promise<void>;
}) {
  const [idx, setIdx] = useState(0);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [xray, setXray] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const item = newsCases[idx];

  function chooseCase(next: number) {
    stop();
    setIdx(next);
    setStep(1);
    setXray(false);
    setPicked(null);
  }

  return (
    <>
      <section>
        <small className="eyebrow">報道日本語 · Vandergrift 五步聽力循環</small>
        <h2>日本新聞解壓台</h2>
        <p>
          依「① 標題預測 → ② 盲聽抓主旨 → ③ 三步解壓 X 光 → ④ 確定度測驗 → ⑤
          轉口語聊給朋友聽」操作。以下均為教學用原創虛構新聞（ADR-06）。
        </p>
        <div className="row">
          {newsCases.map((n, i) => (
            <button
              key={n.id}
              aria-pressed={idx === i}
              onClick={() => chooseCase(i)}
            >
              {s.notes["im/news/" + n.id] ? "✓ " : ""}
              {n.tag.split(" · ")[0]}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="row">
          <span className="pill">{item.tag}</span>
          <span className="im-badge">{item.certainty}</span>
        </div>
        <h3 lang="ja">{item.headline}</h3>
        <div className="row">
          {[
            [1, "1. 標題預測與盲聽"],
            [2, "2. 導言三步解壓"],
            [3, "3. 轉成朋友口語"],
          ].map(([n, label]) => (
            <button
              key={n as number}
              aria-pressed={step === n}
              onClick={() => setStep(n as 1 | 2 | 3)}
            >
              {label}
            </button>
          ))}
        </div>

        {step === 1 && (
          <div className="im-box">
            <p>
              <strong>先看標題預測：</strong>
              只看上面體言止標題，猜這則新聞的主體是誰、發生什麼變化、消息有多確定，再按下方盲聽播報（不先看內文）。
            </p>
            <SpeakBtn text={item.lead} label="▶ 盲聽新聞導言" />
            <details>
              <summary>展開標題完整句（見出し ➔ 完整語法）</summary>
              <p lang="ja">{item.headlineExpanded}</p>
            </details>
            <button className="primary" onClick={() => setStep(2)}>
              進入第二步：展開導言解壓 →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="im-box">
            <p className="im-lead" lang="ja">
              {item.lead}
            </p>
            <div className="row">
              <SpeakBtn text={item.lead} label="▶ 重聽導言" />
              <button
                className={xray ? "primary" : ""}
                aria-pressed={xray}
                onClick={() => setXray(!xray)}
              >
                {xray ? "隱藏 X 光骨架" : "開啟三步解壓 X 光"}
              </button>
            </div>
            {xray && (
              <div className="im-xray">
                <p>
                  <strong>主幹（主語 ⇄ 結論）：</strong>
                  <span lang="ja">{item.skeleton.subject}</span> ➔{" "}
                  <strong lang="ja">{item.skeleton.conclusion}</strong>
                </p>
                <p>
                  <strong>確定度標記：</strong>
                  {item.certaintyCue}
                </p>
                <div className="stack">
                  {item.chunks.map((c, i) => (
                    <div key={i} className="im-chunk">
                      <small className="eyebrow">{c.role}</small>
                      <p lang="ja">{c.ja}</p>
                      <p>{c.zh}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="im-quiz">
              <h3>理解檢核：{item.question}</h3>
              <div className="stack">
                {item.options.map((opt, i) => (
                  <button
                    key={opt}
                    aria-pressed={picked === i}
                    onClick={() => {
                      setPicked(i);
                      if (i === item.answer)
                        recordActivity(s, save, "im/news/" + item.id);
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {picked !== null && (
                <aside role="status">
                  <strong>
                    {picked === item.answer
                      ? "✓ 抓準新聞核心了！"
                      : "再對照 X 光骨架看看："}
                  </strong>
                  <p>{item.why}</p>
                </aside>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="im-box">
            <small className="eyebrow">跨語域產出 · 報道腔 ➔ 朋友閒聊</small>
            <p>
              把剛剛的硬派新聞，用自然口語傳聞體（〜んだって／〜らしいよ）轉述給同事或朋友：
            </p>
            <blockquote className="im-quote" lang="ja">
              {item.casualRetell}
            </blockquote>
            <p>{item.casualNote}</p>
            <SpeakBtn text={item.casualRetell} label="▶ 聽口語轉述示範" />
            <Mic />
            <button
              className="primary"
              onClick={() => recordActivity(s, save, "im/news/" + item.id)}
            >
              {s.notes["im/news/" + item.id]
                ? "✓ 本則新聞已完成口語轉述"
                : "標記完成本則新聞練習"}
            </button>
          </div>
        )}
      </section>
    </>
  );
}

function MagazineLab({
  s,
  save,
}: {
  s: State;
  save: (p: Partial<State>) => Promise<void>;
}) {
  const [ruleIdx, setRuleIdx] = useState(0);
  const [artIdx, setArtIdx] = useState(0);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [activeBlank, setActiveBlank] = useState("b1");

  const rule = soundRules[ruleIdx];
  const art = magazineArticles[artIdx];
  const blankKeys = Object.keys(art.blanks);
  const allRight = blankKeys.every((k) => selected[k] === art.blanks[k].answer);

  function switchArt(n: number) {
    setArtIdx(n);
    setSelected({});
    setActiveBlank(Object.keys(magazineArticles[n].blanks)[0]);
  }

  return (
    <>
      <section>
        <small className="eyebrow">Hamano (1998) 擬態語音象徴生成系統</small>
        <h2>聽聲音就懂語感：擬態語解碼器</h2>
        <p>
          不用死背單字表，掌握清濁音、促音「っ」、撥音「ん」與「り」結尾，就能直覺推斷數百個日本雜誌擬態語。
        </p>
        <div className="row">
          {soundRules.map((r, i) => (
            <button
              key={r.id}
              aria-pressed={ruleIdx === i}
              onClick={() => setRuleIdx(i)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <p>{rule.principle}</p>
        <div className="im-cards">
          {rule.pairs.map((p) => (
            <div key={p.light + p.heavy} className="im-card">
              <div className="row">
                <button
                  type="button"
                  onClick={() => speakJa(p.light + "、" + p.heavy)}
                >
                  ▶ 聽對比
                </button>
                <strong lang="ja">
                  {p.light} ⇄ {p.heavy}
                </strong>
              </div>
              <p>
                <b lang="ja">{p.light}</b>：{p.lightMeaning}
              </p>
              <p>
                <b lang="ja">{p.heavy}</b>：{p.heavyMeaning}
              </p>
              <small lang="ja">例：{p.example}</small>
            </div>
          ))}
        </div>
      </section>

      <section>
        <small className="eyebrow">編集日本語 · 語感挖空實驗室</small>
        <h2>日本雜誌專欄還原挑戰</h2>
        <div className="row">
          {magazineArticles.map((a, i) => (
            <button
              key={a.id}
              aria-pressed={artIdx === i}
              onClick={() => switchArt(i)}
            >
              {s.notes["im/mag/" + a.id] ? "✓ " : ""}
              {a.genre.split("（")[0]}
            </button>
          ))}
        </div>
        <small>{art.genre}</small>
        <h3 lang="ja">{art.title}</h3>
        <p>{art.intro}</p>
        <p className="im-article" lang="ja">
          {art.parts.map((part, i) => {
            if (!part.blankId) return <span key={i}>{part.text}</span>;
            const k = part.blankId;
            const val = selected[k];
            const ok = val === art.blanks[k].answer;
            return (
              <button
                key={k}
                type="button"
                className={
                  "im-blank " +
                  (activeBlank === k ? "on " : "") +
                  (val ? (ok ? "ok" : "bad") : "")
                }
                onClick={() => setActiveBlank(k)}
              >
                {val || "（選擇語感詞）"}
              </button>
            );
          })}
        </p>

        {art.blanks[activeBlank] && (
          <div className="im-box">
            <p>
              <strong>提示：</strong>
              {art.blanks[activeBlank].clue}
            </p>
            <div className="row">
              {art.blanks[activeBlank].choices.map((c) => (
                <button
                  key={c}
                  lang="ja"
                  aria-pressed={selected[activeBlank] === c}
                  onClick={() => {
                    const next = { ...selected, [activeBlank]: c };
                    setSelected(next);
                    if (
                      blankKeys.every((k) => next[k] === art.blanks[k].answer)
                    ) {
                      recordActivity(s, save, "im/mag/" + art.id);
                    }
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
            {selected[activeBlank] && (
              <aside role="status">
                <strong>
                  {selected[activeBlank] === art.blanks[activeBlank].answer
                    ? "✓ 語感完全到位！"
                    : "再感受一下聲音象徵（清濁／促音／接續邏輯）："}
                </strong>
                <p>{art.blanks[activeBlank].why}</p>
              </aside>
            )}
          </div>
        )}
        {allRight && (
          <aside role="status">
            <strong>★ 全篇還原成功！</strong> 已計入本週閱讀與語言焦點紀錄。
            <SpeakBtn
              text={art.parts
                .map((p) => (p.blankId ? art.blanks[p.blankId].answer : p.text))
                .join("")}
              label="▶ 朗讀完整專欄"
            />
          </aside>
        )}
        <h3>本篇雜誌文化與邏輯關鍵詞</h3>
        <div className="im-cards">
          {art.keywords.map((kw) => (
            <div key={kw.term} className="im-card">
              <strong lang="ja">{kw.term}</strong>
              <p>{kw.zh}</p>
              <small>{kw.note}</small>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>和製英語與 4 拍略語防雷卡</h2>
        <div className="im-cards">
          {waseiTraps.map((w) => (
            <div key={w.term} className="im-card">
              <strong lang="ja">{w.term}</strong>
              <p>{w.real}</p>
              <small>{w.trap}</small>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function DramaLab({
  s,
  save,
}: {
  s: State;
  save: (p: Partial<State>) => Promise<void>;
}) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [pass, setPass] = useState<1 | 2 | 3>(1);
  const [showStd, setShowStd] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [qPick, setQPick] = useState("");
  const sc = dramaScenes[sceneIdx];
  const kq = kansaiQuiz[qIdx];

  return (
    <>
      <section>
        <small className="eyebrow">
          日劇三遍沉浸協議 · 標準形 ⇄ 自然縮約 X 光鏡
        </small>
        <h2>日劇與真實口語破壁院</h2>
        <div className="row">
          {dramaScenes.map((d, i) => (
            <button
              key={d.id}
              aria-pressed={sceneIdx === i}
              onClick={() => {
                stop();
                setSceneIdx(i);
                setPass(1);
                setShowStd(false);
              }}
            >
              {s.notes["im/drama/" + d.id] ? "✓ " : ""}
              {d.genre.split("（")[0]}
            </button>
          ))}
        </div>
        <small>{sc.genre}</small>
        <h3>{sc.title}</h3>
        <p>{sc.context}</p>
        <div className="row">
          {[
            [1, "Pass 1：盲聽抓情緒"],
            [2, "Pass 2：縮約 X 光拆解"],
            [3, "Pass 3：重疊跟讀模仿"],
          ].map(([n, label]) => (
            <button
              key={n as number}
              aria-pressed={pass === n}
              onClick={() => setPass(n as 1 | 2 | 3)}
            >
              {label}
            </button>
          ))}
        </div>

        {pass === 1 && (
          <div className="im-box">
            <p>
              <strong>第一遍不看台詞：</strong>
              只聽語氣、語速與關係距離，先猜兩位角色在聊什麼、心情如何。
            </p>
            <SpeakBtn
              text={sc.lines.map((l) => l.natural).join("。 ")}
              label="▶ 播放整場對白（盲聽）"
            />
            <button className="primary" onClick={() => setPass(2)}>
              進入 Pass 2：打開 X 光鏡拆解縮約 →
            </button>
          </div>
        )}

        {pass >= 2 && (
          <div className="im-box">
            <div className="row">
              <button
                className={showStd ? "primary" : ""}
                aria-pressed={showStd}
                onClick={() => setShowStd(!showStd)}
              >
                {showStd
                  ? "目前顯示：教科書完整還原形（點此切回真實口語）"
                  : "目前顯示：真實日劇縮約口語（點此展開標準還原鏈）"}
              </button>
            </div>
            {sc.lines.map((l, i) => (
              <div key={i} className="im-line">
                <small className="eyebrow">{l.speaker}</small>
                <p className="im-lead" lang="ja">
                  {showStd ? l.standard : l.natural}
                </p>
                {showStd && <small lang="ja">原音口語：{l.natural}</small>}
                <p>{l.zh}</p>
                <div className="row">
                  {l.tags.map((t) => (
                    <span key={t} className="im-tag">
                      {t}
                    </span>
                  ))}
                </div>
                <p>{l.note}</p>
                <SpeakBtn text={l.natural} label="▶ 聽這句" />
                {pass === 3 && <Mic />}
              </div>
            ))}
            <button
              className="primary"
              onClick={() => recordActivity(s, save, "im/drama/" + sc.id)}
            >
              {s.notes["im/drama/" + sc.id]
                ? "✓ 本場對白已打卡完成"
                : "完成本場三遍跟讀"}
            </button>
          </div>
        )}
      </section>

      <section>
        <small className="eyebrow">綜藝・日劇高頻被動聽解（不強求自說）</small>
        <h2>關西腔快速聽辨小測</h2>
        <h3 lang="ja">{kq.q}</h3>
        <SpeakBtn text={kq.q} label="▶ 聽聽看" slow={false} />
        <div className="stack">
          {kq.opts.map((opt) => (
            <button
              key={opt}
              lang="ja"
              aria-pressed={qPick === opt}
              onClick={() => {
                setQPick(opt);
                if (opt === kq.a) recordActivity(s, save, "im/kansai/" + qIdx);
              }}
            >
              {opt}
            </button>
          ))}
        </div>
        {qPick && (
          <aside role="status">
            <strong>{qPick === kq.a ? "✓ 秒懂關西腔！" : "再試試看："}</strong>
            <p>{kq.why}</p>
          </aside>
        )}
        <div className="row">
          {kansaiQuiz.map((_, i) => (
            <button
              key={i}
              aria-pressed={qIdx === i}
              onClick={() => {
                setQIdx(i);
                setQPick("");
              }}
            >
              第 {i + 1} 題
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function KeigoLab({
  s,
  save,
}: {
  s: State;
  save: (p: Partial<State>) => Promise<void>;
}) {
  const [scIdx, setScIdx] = useState(0);
  const [roleIdx, setRoleIdx] = useState(0);
  const [chkIdx, setChkIdx] = useState(0);
  const [chkAns, setChkAns] = useState<boolean | null>(null);
  const sc = registerScenarios[scIdx];
  const lv = sc.levels[roleIdx];
  const chk = keigoChecks[chkIdx];

  return (
    <>
      <section>
        <small className="eyebrow">
          Cook 語體指標理論 × 現代職場 Slack／LINE
        </small>
        <h2>六大真實場景・五軌動態敬語調音台</h2>
        <p>
          同一件交際意圖，切換五種心理距離（含現代東京職場 Slack
          聊天語域），親眼看見ウチ／ソト與緩衝詞怎麼轉動。
        </p>
        <label>
          選擇商務／生活場景
          <select
            value={scIdx}
            onChange={(e) => {
              setScIdx(+e.target.value);
              setRoleIdx(0);
            }}
          >
            {registerScenarios.map((x, i) => (
              <option key={x.id} value={i}>
                {x.title}
              </option>
            ))}
          </select>
        </label>
        <p>
          <strong>交際意圖：</strong>
          {sc.intent}
        </p>
        <p>
          <strong>語用核心：</strong>
          {sc.uchiSotoNote}
        </p>
        <div className="row">
          {sc.levels.map((l, i) => (
            <button
              key={l.role}
              aria-pressed={roleIdx === i}
              onClick={() => {
                setRoleIdx(i);
                recordActivity(s, save, "im/keigo/" + sc.id);
              }}
            >
              {l.role}
            </button>
          ))}
        </div>
        <div className="im-box">
          <span className="pill">
            {lv.role} · {lv.tag}
          </span>
          <h3 className="im-lead" lang="ja">
            {lv.ja}
          </h3>
          <p>{lv.why}</p>
          <SpeakBtn text={lv.ja} label="▶ 聽此語域示範" />
          <Mic />
        </div>
      </section>

      <section>
        <small className="eyebrow">文化審議會答申《敬語の指針》實戰檢核</small>
        <h2>敬語地雷偵測（させていただく・二重敬語・バイト敬語）</h2>
        <p className="im-lead" lang="ja">
          {chk.q}
        </p>
        <div className="row">
          <button
            aria-pressed={chkAns === true}
            onClick={() => {
              setChkAns(true);
              if (chk.ok) recordActivity(s, save, "im/keigochk/" + chkIdx);
            }}
          >
            ⭕ 商務合規可用
          </button>
          <button
            aria-pressed={chkAns === false}
            onClick={() => {
              setChkAns(false);
              if (!chk.ok) recordActivity(s, save, "im/keigochk/" + chkIdx);
            }}
          >
            ⚠️ 過度／誤用需修正
          </button>
        </div>
        {chkAns !== null && (
          <aside role="status">
            <strong>
              {chkAns === chk.ok ? "✓ 判斷精準！" : "小心這個常見陷阱："}
            </strong>
            <p>
              <strong>建議說法：</strong>
              <span lang="ja">{chk.fix}</span>
            </p>
            <p>{chk.why}</p>
          </aside>
        )}
        <div className="row">
          {keigoChecks.map((_, i) => (
            <button
              key={i}
              aria-pressed={chkIdx === i}
              onClick={() => {
                setChkIdx(i);
                setChkAns(null);
              }}
            >
              {s.notes["im/keigochk/" + i] ? "✓ " : ""}第 {i + 1} 題
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function MissionSimulator({
  category,
  s,
  save,
}: {
  category: "讀空氣" | "交心劇場";
  s: State;
  save: (p: Partial<State>) => Promise<void>;
}) {
  const list = pragmaticMissions.filter((m) => m.category === category);
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const m = list[idx];
  const chosen = pick !== null ? m.choices[pick] : null;

  return (
    <section>
      <small className="eyebrow">
        {category === "讀空氣"
          ? "Clancy 聽者責任 × Ide 配慮表現 · 空氣雷達模擬"
          : "本音の対話 · 破除客人泡泡 × 深度共感"}
      </small>
      <h2>
        {category === "讀空氣"
          ? "人際互動與讀空氣分支模擬器"
          : "深夜交心與共感對話劇場"}
      </h2>
      <div className="row">
        {list.map((item, i) => (
          <button
            key={item.id}
            aria-pressed={idx === i}
            onClick={() => {
              stop();
              setIdx(i);
              setPick(null);
            }}
          >
            {s.notes["im/mission/" + item.id] ? "✓ " : ""}
            {item.title}
          </button>
        ))}
      </div>

      <div className="im-box">
        <p>
          <strong>情境：</strong>
          {m.scene}
        </p>
        <div className="im-npc">
          <small className="eyebrow">{m.npc}</small>
          <p className="im-lead" lang="ja">
            「{m.npcLine}」
          </p>
          <details>
            <summary>顯示繁中翻譯</summary>
            <p>{m.npcZh}</p>
          </details>
          <SpeakBtn text={m.npcLine} label="▶ 聽對方說" />
        </div>

        <h3>你會怎麼回應？</h3>
        <div className="stack">
          {m.choices.map((c, i) => (
            <button
              key={c.ja}
              className="im-choice"
              aria-pressed={pick === i}
              onClick={() => {
                setPick(i);
                if (c.grade === "best")
                  recordActivity(s, save, "im/mission/" + m.id);
              }}
            >
              <span lang="ja">{c.ja}</span>
              <small>{c.zh}</small>
            </button>
          ))}
        </div>

        {chosen && (
          <aside className="im-feedback" role="status">
            <span className="pill">
              {chosen.grade === "best"
                ? "★ 走進心裡的高情商回應"
                : chosen.grade === "neutral"
                  ? "○ 安全無雷，但可更拉近距離"
                  : "⚠ 空氣凍結／誤踩語用雷區"}
            </span>
            <p>
              <strong>對方表面反應（建前）：</strong>
              <span lang="ja">{chosen.surfaceReaction}</span>
            </p>
            <p>
              <strong>對方內心真實 OS（本音透視）：</strong>
              {chosen.innerHonne}
            </p>
            <p>
              <strong>語用教練解析：</strong>
              {chosen.coaching}
            </p>
            <SpeakBtn text={chosen.ja} label="▶ 跟讀此句回應" />
          </aside>
        )}
      </div>
    </section>
  );
}

function EmotionExplorer() {
  const [dim, setDim] = useState("全部");
  const dims = [
    "全部",
    "脆弱內耗",
    "釋懷療癒",
    "信任連結",
    "矛盾複雜",
    "價值探索",
  ];
  const list = emotionLexicon.filter((w) => dim === "全部" || w.dim === dim);
  return (
    <section>
      <small className="eyebrow">超越「嬉しい／悲しい」的五維心理詞彙庫</small>
      <h2>交心情緒顆粒度探索卡（{list.length} 詞）</h2>
      <div className="row">
        {dims.map((d) => (
          <button key={d} aria-pressed={dim === d} onClick={() => setDim(d)}>
            {d}
          </button>
        ))}
      </div>
      <div className="im-cards">
        {list.map((w) => (
          <div key={w.ja} className="im-card">
            <div className="row">
              <strong lang="ja">{w.ja}</strong>
              <small>（{w.kana}）</small>
            </div>
            <p>{w.zh}</p>
            <small lang="ja">「{w.ex}」</small>
            <div className="row">
              <button type="button" onClick={() => speakJa(w.ja + "。" + w.ex)}>
                ▶ 聽詞與例句
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ScienceLab({
  s,
  save,
}: {
  s: State;
  save: (p: Partial<State>) => Promise<void>;
}) {
  // 4/3/2 Fluency Timer
  const [preset, setPreset] = useState<"compact" | "classic">("compact");
  const rounds = preset === "compact" ? [90, 60, 45] : [240, 180, 120];
  const [topicIdx, setTopicIdx] = useState(0);
  const [roundIdx, setRoundIdx] = useState(0);
  const [left, setLeft] = useState(rounds[0]);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      setRunning(false);
      if (roundIdx === 2) recordActivity(s, save, "im/fluency/" + day());
      return;
    }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left, roundIdx, s, save]);

  function resetFluency(nextPreset: "compact" | "classic", nextRound = 0) {
    setRunning(false);
    setPreset(nextPreset);
    setRoundIdx(nextRound);
    const list = nextPreset === "compact" ? [90, 60, 45] : [240, 180, 120];
    setLeft(list[nextRound]);
  }

  // VanPatten PI Structured Input Drill
  const [piIdx, setPiIdx] = useState(0);
  const [piStart, setPiStart] = useState(Date.now);
  const [piResult, setPiResult] = useState<{
    ok: boolean;
    ms: number;
  } | null>(null);
  const pi = piItems[piIdx];

  const fmt = (sec: number) =>
    Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");

  return (
    <>
      <section>
        <small className="eyebrow">
          Paul Nation 第四線：流暢度發展（4/3/2 技術）
        </small>
        <h2>4/3/2 壓縮口說流暢度計時器</h2>
        <p>
          選一個<strong>零生詞</strong>
          的熟悉主題，把同一段話連續講三輪、每輪縮短時間，逼出大腦的自動化流暢輸出（Arevart
          &amp; Nation 1991）。
        </p>
        <div className="row">
          <button
            aria-pressed={preset === "compact"}
            onClick={() => resetFluency("compact", 0)}
          >
            通勤精簡版（90s → 60s → 45s）
          </button>
          <button
            aria-pressed={preset === "classic"}
            onClick={() => resetFluency("classic", 0)}
          >
            經典版（4 分 → 3 分 → 2 分）
          </button>
        </div>
        <label>
          選擇熟悉口說主題
          <select
            value={topicIdx}
            onChange={(e) => {
              setTopicIdx(+e.target.value);
              resetFluency(preset, 0);
            }}
          >
            {fluencyTopics.map((t, i) => (
              <option key={t.title} value={i}>
                [{t.level}] {t.title}
              </option>
            ))}
          </select>
        </label>
        <div className="im-box">
          <h3>{fluencyTopics[topicIdx].title}</h3>
          <p>可順口帶入：{fluencyTopics[topicIdx].hints.join("　／　")}</p>
          <div className="row">
            {rounds.map((sec, i) => (
              <button
                key={sec}
                aria-pressed={roundIdx === i}
                onClick={() => resetFluency(preset, i)}
              >
                第 {i + 1} 輪（{fmt(sec)}）
              </button>
            ))}
          </div>
          <p className="im-clock" aria-live="polite">
            {fmt(left)}
          </p>
          <div className="row">
            <button
              className="primary"
              onClick={() => {
                if (left === 0) setLeft(rounds[roundIdx]);
                setRunning(!running);
              }}
            >
              {running ? "暫停計時" : left === 0 ? "重跑本輪" : "開始這輪口說"}
            </button>
            {roundIdx < 2 && (
              <button onClick={() => resetFluency(preset, roundIdx + 1)}>
                直接進入第 {roundIdx + 2} 輪（縮短時間）→
              </button>
            )}
            <button
              onClick={() => recordActivity(s, save, "im/fluency/" + day())}
            >
              {s.notes["im/fluency/" + day()]
                ? "✓ 今日流暢度已打卡"
                : "手動記一次流暢度練習"}
            </button>
          </div>
          <Mic />
        </div>
      </section>

      <section>
        <small className="eyebrow">
          VanPatten 處理教學（PI）· 破除中文 SVO 第一名詞策略
        </small>
        <h2>
          結構化輸入極速判讀（{piIdx + 1} / {piItems.length}）
        </h2>
        <p>
          不看語序猜測，強制在 2 秒內只憑
          <strong>助詞（は／が／を／に）與動詞態（受身・使役・授受）</strong>
          判斷誰對誰做！
        </p>
        <div className="im-box">
          <span className="pill">{pi.tag}</span>
          <h3 className="im-lead" lang="ja">
            {pi.ja}
          </h3>
          <SpeakBtn text={pi.ja} label="▶ 聽原句" />
          <p>
            <strong>{pi.question}</strong>
          </p>
          <div className="stack">
            {pi.options.map((opt, i) => (
              <button
                key={opt}
                onClick={() => {
                  const ms = Date.now() - piStart;
                  const ok = i === pi.answer;
                  setPiResult({ ok, ms });
                  if (ok) recordActivity(s, save, "im/pi/" + pi.id);
                }}
              >
                {opt}
              </button>
            ))}
          </div>
          {piResult && (
            <aside role="status">
              <strong>
                {piResult.ok
                  ? `✓ 判斷正確（${(piResult.ms / 1000).toFixed(2)} 秒）`
                  : `✗ 掉進語順陷阱了（${(piResult.ms / 1000).toFixed(2)} 秒）`}
              </strong>
              <p>{pi.clue}</p>
            </aside>
          )}
          <div className="row">
            <button
              onClick={() => {
                setPiIdx((piIdx + 1) % piItems.length);
                setPiResult(null);
                setPiStart(Date.now());
              }}
            >
              下一題 →
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

export function Immersion({
  s,
  save,
  initialTab,
}: {
  s: State;
  save: (p: Partial<State>) => Promise<void>;
  initialTab?: string;
}) {
  const validTab = TABS.some(([id]) => id === initialTab)
    ? (initialTab as TabId)
    : "news";
  const [tab, setTab] = useState<TabId>(validTab);

  useEffect(() => {
    if (TABS.some(([id]) => id === initialTab)) setTab(initialTab as TabId);
  }, [initialTab]);

  const doneCount = Object.keys(s.notes).filter(
    (k) => k.startsWith("im/") && s.notes[k],
  ).length;

  return (
    <>
      <div className="heading">
        <div>
          <small className="eyebrow">
            REAL-WORLD JAPANESE IMMERSION · PLAN v0.6.0
          </small>
          <h1>真實日語沉浸室</h1>
        </div>
        <span className="pill">已完成 {doneCount} 項沉浸任務</span>
      </div>
      <p>
        直通日本新聞、雜誌擬態語、日劇口語縮約、動態職場敬語、讀空氣語用與深夜交心交流，搭配
        Paul Nation 4/3/2 流暢度與 VanPatten 結構化輸入特訓。
      </p>
      <div className="row" role="group" aria-label="沉浸室模組">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            aria-pressed={tab === id}
            onClick={() => {
              stop();
              setTab(id);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "news" && <NewsLab s={s} save={save} />}
      {tab === "magazine" && <MagazineLab s={s} save={save} />}
      {tab === "drama" && <DramaLab s={s} save={save} />}
      {tab === "keigo" && <KeigoLab s={s} save={save} />}
      {tab === "kuki" && (
        <MissionSimulator category="讀空氣" s={s} save={save} />
      )}
      {tab === "heart" && (
        <>
          <MissionSimulator category="交心劇場" s={s} save={save} />
          <EmotionExplorer />
        </>
      )}
      {tab === "science" && <ScienceLab s={s} save={save} />}
    </>
  );
}
export default Immersion;
