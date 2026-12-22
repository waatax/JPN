import { Reflex, Quick } from "./reflex";
import { Coach } from "./coach";
import { useEffect, useState } from "react";
import data from "./data.json";
import { by, cards, shuffle, play, Sound, Mic, type Score } from "./practice";
import { day, type State } from "./engine";
const tests = [
  ["N5", "駅（　）行きます。", "へ", "で", "を", "移動的目的地可用へ或に。"],
  [
    "N5",
    "きのう、映画を（　）。",
    "見ました",
    "見ます",
    "見るです",
    "昨天發生的動作用過去式。",
  ],
  [
    "N4",
    "雨が（　）、出かけません。",
    "降ったら",
    "降るときにしたら",
    "降ってもらう",
    "たら可提出假設條件。",
  ],
  [
    "N4",
    "ここで写真を（　）もいいですか。",
    "撮って",
    "撮り",
    "撮る",
    "て形接もいいですか可詢問許可。",
  ],
  [
    "N3",
    "毎朝、新聞を読む（　）しています。",
    "ように",
    "ためで",
    "ばかりに",
    "ようにする表示有意維持習慣。",
  ],
  [
    "N2",
    "忙しい（　）、返事くらいはできる。",
    "とはいえ",
    "につれて",
    "に限り",
    "とはいえ承認前提，再補充相反觀點。",
  ],
  [
    "N1",
    "調査結果を（　）、方針を決めたい。",
    "踏まえて",
    "よそにしては",
    "皮切りの",
    "踏まえて表示以資料為依據。",
  ],
  [
    "音讀",
    "新聞の「新」",
    "しん",
    "せん",
    "さん",
    "華語 xīn 的鼻音韻尾可作聯想。",
  ],
  [
    "音讀",
    "学校の「学」",
    "がく（單字音讀）",
    "がん",
    "ごう",
    "學的音讀是がく，在学校中促音化為がっこう。",
  ],
  [
    "音讀",
    "東京の「東」",
    "とう",
    "とん",
    "どうん",
    "華語 -ng 有時對應日語長音，仍須逐詞確認。",
  ],
];
function Quiz() {
  const [i, next] = useState(0),
    [a, set] = useState(""),
    [order, sort] = useState(() => shuffle([2, 3, 4])),
    t = tests[i];
  return (
    <section>
      <small>原創小測 · 非官方試題</small>
      <select
        aria-label="選題"
        value={i}
        onChange={(e) => {
          next(+e.target.value);
          set("");
          sort(shuffle([2, 3, 4]));
        }}
      >
        {tests.map(([l], n) => (
          <option key={n} value={n}>
            {l} · 第 {n + 1} 題
          </option>
        ))}
      </select>
      <h2>{t[1]}</h2>
      {order.map((n) => (
        <button key={n} onClick={() => set(t[n])}>
          {t[n]}
        </button>
      ))}
      {a && (
        <p>
          {a === t[2] ? "答對了" : "再想想"}　{t[5]}
        </p>
      )}
    </section>
  );
}
function Match({ timer, score }: { timer: boolean; score: Score }) {
  const [g, group] = useState("五十音"),
    [batch, set] = useState<string[]>([]),
    [sel, pick] = useState(""),
    [done, mark] = useState<string[]>([]),
    [left, time] = useState(60),
    [msg, say] = useState(""),
    [begin, clock] = useState(0);
  useEffect(() => {
    if (!timer || !left || !batch.length || done.length === batch.length)
      return;
    let t = setTimeout(() => time(left - 1), 1000);
    return () => clearTimeout(t);
  }, [timer, left, batch, done]);
  return (
    <section>
      <h2>音速配對</h2>
      <select
        aria-label="配對題組"
        value={g}
        onChange={(e) => group(e.target.value)}
      >
        {["五十音", "同形異義", "口語縮約", "功能詞", "核心動詞"].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <button
        onClick={() => {
          set(
            shuffle(cards.filter((x) => x.g === g))
              .slice(0, 5)
              .map((x) => x.id),
          );
          mark([]);
          pick("");
          time(60);
          clock(Date.now());
          say("");
        }}
      >
        開始新局
      </button>
      {batch.length > 0 && (
        <>
          <p>
            {done.length}/5　{timer && left + " 秒"}　
            {done.length === 5
              ? "完成！"
              : left
                ? msg
                : "時間到，可以再練一次。"}
          </p>
          <div className="pair">
            {[batch, [...batch].sort()].map((list, n) => (
              <div className="stack" key={n}>
                {list.map((id) => (
                  <button
                    key={id}
                    aria-pressed={!n && sel === id}
                    disabled={!left || done.includes(id) || (!!n && !sel)}
                    onClick={() => {
                      if (!n) {
                        pick(id);
                        return;
                      }
                      let ok = id === sel;
                      score("L:" + sel, ok ? 3 : 1, Date.now() - begin);
                      clock(Date.now());
                      if (ok) mark([...done, id]);
                      say(ok ? "配對成功" : "再試一次");
                      pick("");
                    }}
                  >
                    {n ? by[id].zh : by[id].ja}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
export function Workshop({
  s,
  save,
  start,
  score,
}: {
  s: State;
  save: (p: Partial<State>) => Promise<void>;
  start: (q: string[]) => void;
  score: Score;
}) {
  const [tab, choose] = useState("基礎"),
    [article, write] = useState(""),
    [word, type] = useState(""),
    [role, select] = useState(0),
    [id, pick] = useState("W10"),
    [sec, time] = useState(-1);
  useEffect(() => {
    if (sec <= 0 || !s.timer) return;
    let t = setTimeout(() => time(sec - 1), 1000);
    return () => clearTimeout(t);
  }, [sec, s.timer]);
  return (
    <>
      <h1>日語工坊</h1>
      <a className="course-entry immersion-entry" href="#immersion">
        <b>★　真實日語沉浸室</b>
        <span>
          新聞解壓 · 雜誌擬態語 · 日劇縮約 · 六場景動態敬語 · 讀空氣 · 交心 ·
          4/3/2 →
        </span>
      </a>
      <div className="row">
        {["基礎", "閱讀與敬語", "檢定小測", "日語教練", "四季課綱"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => choose(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "基礎" && (
        <>
          <section>
            <h2>從聲音到句型</h2>
            {[
              "五十音",
              "句型骨架",
              "功能詞",
              "核心動詞",
              "同形異義",
              "口語縮約",
            ].map((g) => (
              <button
                key={g}
                onClick={() =>
                  start(
                    shuffle(cards.filter((c) => c.g === g)).map(
                      (c) => "L:" + c.id,
                    ),
                  )
                }
              >
                {g}
              </button>
            ))}
          </section>
          <Match timer={s.timer} score={score} />
          <Quick timer={s.timer} />
          <section>
            <h2>9 秒跟讀</h2>
            <p>先聽，再看意思，跟讀一次，最後遮住文字回想。</p>
            <button
              onClick={() => {
                let x = "W" + Math.floor(Math.random() * 70);
                pick(x);
                time(9);
                play(x);
              }}
            >
              隨機抽詞
            </button>
            <select
              aria-label="選擇跟讀詞"
              value={id}
              onChange={(e) => {
                pick(e.target.value);
                time(9);
                play(e.target.value);
              }}
            >
              {cards
                .filter((x) => x.id.startsWith("W"))
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.ja} {s.notes["reflex/" + x.id] ? " · 已練" : ""}
                  </option>
                ))}
            </select>
            <button
              onClick={() => {
                time(9);
                play(id);
              }}
            >
              練選定的詞
            </button>
            {sec >= 0 && (
              <>
                <p>{s.timer ? sec + " 秒" : "自由練習"}</p>
                <h2>{(sec > 2 && sec < 8) || !s.timer ? by[id].ja : "⋯"}</h2>
                <p>
                  {(sec <= 7 && sec > 2) || !s.timer
                    ? by[id].zh
                    : "試著回想意思和讀音"}
                </p>
                <Sound id={id} />
                <Mic id={id} key={id} />
                {s.timer && sec === 0 && (
                  <Reflex key={id} id={id} s={s} save={save} />
                )}
                <button onClick={() => start(["P:" + id])}>
                  檢查回想並安排複習
                </button>
              </>
            )}
          </section>
        </>
      )}
      {tab === "檢定小測" && (
        <>
          <a className="course-entry" href="#exam">
            前往日檢備考室 · 分級課程與模考 →
          </a>
          <Quiz />
        </>
      )}
      {tab === "日語教練" && <Coach />}
      {tab === "四季課綱" &&
        data.guide.map(([w, t, d, g]) => (
          <section key={w}>
            <small>{w}</small>
            <h2>{t}</h2>
            <p>{d}</p>
            <p>{g}</p>
            <button
              aria-pressed={!!s.notes[w]}
              onClick={() =>
                save({ notes: { ...s.notes, [w]: s.notes[w] ? "" : day() } })
              }
            >
              {s.notes[w] ? "✓ 已完成" : "標記完成"}
            </button>
          </section>
        ))}
      {tab === "閱讀與敬語" && (
        <>
          <section>
            <h2>六大真實日語互動工坊直達</h2>
            <p>
              把下方精讀概念轉成互動實戰：盲聽解壓、音象徴填空、縮約 X
              光、六場景五軌敬語、讀空氣本音透視與深夜交心劇場。
            </p>
            <div className="row">
              {[
                ["news", "新聞解壓台"],
                ["magazine", "雜誌擬態語實驗室"],
                ["drama", "日劇縮約與關西腔"],
                ["keigo", "6 場景動態敬語調音台"],
                ["kuki", "讀空氣模擬器"],
                ["heart", "深夜交心與情緒詞庫"],
                ["science", "4/3/2 流暢度 × PI 訓練"],
              ].map(([slug, label]) => (
                <a key={slug} className="btn" href={"#immersion/" + slug}>
                  {label} →
                </a>
              ))}
            </div>
          </section>
          <section>
            <h2>同一句話，換個距離</h2>
            <p>想請對方明天以前看一下資料</p>
            {["好友", "同事", "主管", "客戶"].map((t, n) => (
              <button
                key={t}
                aria-pressed={role === n}
                onClick={() => select(n)}
              >
                {t}
              </button>
            ))}
            <h3 lang="ja">
              {
                [
                  "明日までにこれ、見てくれる？",
                  "明日までにこの資料を見てもらえますか。",
                  "明日までにこちらの資料をご確認いただけますか。",
                  "恐れ入りますが、明日までにこちらの資料をご確認いただけますと幸いです。",
                ][role]
              }
            </h3>
            <Mic />
          </section>
          <section>
            <h2>精讀與改寫</h2>
            {data.lessons.map((l, n) => (
              <p key={n}>
                <a href={"#read/" + n}>{l.split("\n")[0]} →</a>
              </p>
            ))}
          </section>
          <section>
            <h2>跨篇捕詞</h2>
            <p>
              貼上文章，輸入想追蹤的詞。相同內文只算一次，跨三篇就列為重點。只保存文章指紋。
            </p>
            <textarea
              aria-label="文章"
              value={article}
              onChange={(e) => write(e.target.value)}
            />
            <input
              aria-label="追蹤詞"
              value={word}
              onChange={(e) => type(e.target.value)}
              placeholder="輸入文中出現的詞"
            />
            <button
              disabled={!word.trim() || !article.includes(word.trim())}
              onClick={async () => {
                let w = word.trim(),
                  hash = Array.from(
                    new Uint8Array(
                      await crypto.subtle.digest(
                        "SHA-256",
                        new TextEncoder().encode(article.replace(/\s/g, "")),
                      ),
                    ),
                  ).join("-");
                await save({
                  captures: {
                    ...s.captures,
                    [w]: [
                      ...new Set([
                        ...(Object.hasOwn(s.captures, w) ? s.captures[w] : []),
                        hash,
                      ]),
                    ],
                  },
                });
              }}
            >
              記錄出現
            </button>
            {Object.entries(s.captures).map(([w, h]) => (
              <p key={w}>
                {h.length >= 3 ? "★ 重點" : "觀察中"}　{w} · {h.length} 篇
              </p>
            ))}
          </section>
        </>
      )}
    </>
  );
}
