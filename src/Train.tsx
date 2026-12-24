import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { play, shuffle, stop, Mic } from "./practice";
import { day, norm, type State } from "./engine";
import { stages, type Prompt } from "./path-data";
import { best, keepBest, type Props } from "./path-state";
import { texts, plain, ruby, type Text } from "./reader-data";
import { anthology, type AnthologyText } from "./reading-anthology";
import {
  kana,
  kanaSets,
  kanaOk,
  pairs,
  asks,
  formLevels,
  dictationSmart,
  proof,
  kanjiRatio,
  count,
  type Ask,
} from "./language";
import {
  particleTiers,
  onyomiRules,
  onyomiQuiz,
  kanjiListenQuiz,
  shinjitaiQuiz,
  homographQuiz,
  collocationDecks,
  readerNotes,
  speakingFillers,
  type ChoiceItem,
} from "./train-data";

const GrammarLab = lazy(() => import("./GrammarLab"));
const ProsodyLab = lazy(() => import("./ProsodyLab"));

function speakJa(text: string, rate = 1) {
  stop();
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = rate;
  window.speechSynthesis.speak(u);
}

const Listen = ({ id, text }: { id: string; text: string }) => (
  <span className="row">
    <button type="button" onClick={() => play(id, 1, text)}>
      ▶ 播放
    </button>
    <button type="button" onClick={() => play(id, 0.72, text)}>
      慢速
    </button>
  </span>
);

const SpeakText = ({
  text,
  label = "▶ 聽示範朗讀",
}: {
  text: string;
  label?: string;
}) => (
  <span className="row">
    <button type="button" onClick={() => speakJa(text, 1)}>
      {label}
    </button>
    <button type="button" onClick={() => speakJa(text, 0.78)}>
      慢速 0.78x
    </button>
  </span>
);

function Result({
  rate,
  need,
  again,
}: {
  rate: number;
  need: number;
  again: () => void;
}) {
  return (
    <section role="status">
      <h2>{rate}%</h2>
      <p>
        {rate >= need
          ? `達到過關標準 ${need}%。`
          : `過關標準是 ${need}%，再練一輪。`}
      </p>
      <button className="primary" onClick={again}>
        再練一輪
      </button>{" "}
      <a className="btn" href="#path">
        回學習路徑
      </a>
    </section>
  );
}

// 打字作答的共用回合：答完立刻看對錯，答錯的題會在最後重來一次
function Typing<T>({
  items,
  ask,
  check,
  answer,
  done,
  label,
}: {
  items: T[];
  ask: (x: T) => React.ReactNode;
  check: (x: T, typed: string) => boolean;
  answer: (x: T) => React.ReactNode;
  done: (rate: number) => void;
  label: string;
}) {
  const [queue, line] = useState(items),
    [i, go] = useState(0),
    [right, add] = useState(0),
    [typed, type] = useState(""),
    [shown, show] = useState<boolean | null>(null);
  const x = queue[i];
  return (
    <section>
      <small>
        {Math.min(i + 1, items.length)} / {items.length}
        {i >= items.length && "　答錯重練"}
      </small>
      {ask(x)}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (shown === null) {
            if (!typed.trim()) return;
            const ok = check(x, typed);
            show(ok);
            if (i < items.length) {
              if (ok) add(right + 1);
              else line([...queue, x]);
            }
            return;
          }
          if (i + 1 >= queue.length)
            return done(Math.round((right * 100) / items.length));
          go(i + 1);
          type("");
          show(null);
        }}
      >
        <input
          key={i}
          autoFocus
          autoCapitalize="off"
          autoComplete="off"
          aria-label={label}
          placeholder={label}
          value={typed}
          readOnly={shown !== null}
          onChange={(e) => type(e.target.value)}
        />
        <button className="primary">
          {shown === null ? "核對" : "下一題 →"}
        </button>
      </form>
      <div role="status">
        {shown !== null && (
          <p className={shown ? "yes" : "no"}>
            {shown ? "答對了　" : "正確答案　"}
            {answer(x)}
          </p>
        )}
      </div>
    </section>
  );
}

// 選擇題型共用回合（助詞／自他動詞／漢字音讀／自然搭配詞）：答錯附壞話救命卡並在尾聲重練
function ChoiceDeck({
  items,
  need = 80,
  onDone,
}: {
  items: ChoiceItem[];
  need?: number;
  onDone: (rate: number) => void;
}) {
  const [queue, setQueue] = useState<ChoiceItem[]>(items);
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const [order, setOrder] = useState<number[]>(() =>
    items[0] ? shuffle(items[0].options.map((_, k) => k)) : [],
  );
  const [picked, setPicked] = useState<number | null>(null);
  const [finalRate, setFinalRate] = useState(-1);

  const q = queue[i];
  const reset = () => {
    const fresh = shuffle(items);
    setQueue(fresh);
    setI(0);
    setRight(0);
    setOrder(fresh[0] ? shuffle(fresh[0].options.map((_, k) => k)) : []);
    setPicked(null);
    setFinalRate(-1);
  };

  if (finalRate >= 0) return <Result rate={finalRate} need={need} again={reset} />;
  if (!q) return null;

  return (
    <section>
      <small>
        {Math.min(i + 1, items.length)} / {items.length}
        {i >= items.length && "　錯題回爐"}
      </small>
      {q.audio && <Listen id={q.audio} text={q.say || q.options[q.answer]} />}
      <h2 lang="ja">{q.prompt}</h2>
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
              if (q.audio) play(q.audio, 1, q.say || q.options[q.answer]);
            }}
          >
            <span lang="ja">{q.options[k]}</span>
          </button>
        ))}
      </div>
      <div role="status">
        {picked !== null && (
          <aside className="diag-box">
            <p className={picked === q.answer ? "yes" : "no"}>
              <strong>
                {picked === q.answer ? "✓ 答對了！" : "✕ 壞話救命卡："}
              </strong>{" "}
              {q.trap}
            </p>
            <p>{q.why}</p>
            {q.say && !q.audio && <SpeakText text={q.say} label="▶ 聽完整自然句" />}
            <button
              type="button"
              className="primary"
              onClick={() => {
                stop();
                if (i + 1 >= queue.length) {
                  const r = Math.round((right * 100) / items.length);
                  setFinalRate(r);
                  onDone(r);
                  return;
                }
                const next = queue[i + 1];
                setI(i + 1);
                setPicked(null);
                setOrder(shuffle(next.options.map((_, k) => k)));
              }}
            >
              下一題 →
            </button>
          </aside>
        )}
      </div>
    </section>
  );
}

function KanaLab({ s, save }: Props) {
  const [set, choose] = useState(kanaSets[0]),
    [round, start] = useState(0),
    [rate, end] = useState(-1);
  const all = kana.filter((k) => k.set === set),
    [items, deal] = useState(() => shuffle(all).slice(0, 20));
  const begin = (name = set) => {
    choose(name);
    deal(shuffle(kana.filter((k) => k.set === name)).slice(0, 20));
    end(-1);
    start(round + 1);
  };
  return (
    <>
      <h1>假名快認</h1>
      <p>看字打羅馬字，每輪 20 題。答完會播放讀音，跟著念一次。</p>
      <div className="row">
        {kanaSets.map((n) => (
          <button key={n} aria-pressed={n === set} onClick={() => begin(n)}>
            {n}
            {best(s, "kana-" + n) ? `　${best(s, "kana-" + n)}%` : ""}
          </button>
        ))}
      </div>
      {rate >= 0 ? (
        <Result rate={rate} need={90} again={() => begin()} />
      ) : (
        <Typing
          key={round}
          items={items}
          label="輸入羅馬字，例如 ka"
          ask={(k) => (
            <p className="big" lang="ja">
              {k.ja}
            </p>
          )}
          check={(k, v) => {
            play(k.id, 1, k.ja);
            return kanaOk(k, v);
          }}
          answer={(k) => k.roma}
          done={(r) => {
            end(r);
            save({
              notes: {
                ...keepBest(s, "kana-" + set, r),
                ["path/act/focus/" + day()]: String(
                  Number(s.notes["path/act/focus/" + day()] || 0) + 1,
                ),
              },
            });
          }}
        />
      )}
      <details>
        <summary>看{set}對照表</summary>
        <div className="kana">
          {all.map((k) => (
            <button key={k.ja} onClick={() => play(k.id, 1, k.ja)}>
              <span lang="ja">{k.ja}</span>
              <small>{k.roma}</small>
            </button>
          ))}
        </div>
      </details>
    </>
  );
}

function EarLab({ s, save }: Props) {
  const kinds = [...new Set(pairs.map((x) => x.kind))],
    [kind, choose] = useState("長短音"),
    deal = (k: string) =>
      shuffle(
        [0, 1].flatMap(() =>
          pairs.filter((x) =>
            k === "長短音" ? ["長音", "促音"].includes(x.kind) : x.kind === k,
          ),
        ),
      )
        .slice(0, 10)
        .map((x) => ({ x, second: Math.random() < 0.5 }));
  const [items, set] = useState(() => deal("長短音")),
    [i, go] = useState(0),
    [right, add] = useState(0),
    [pick, choice] = useState<boolean | null>(null);
  const begin = (k: string) => {
    choose(k);
    set(deal(k));
    go(0);
    add(0);
    choice(null);
  };
  const q = items[i],
    id = q && q.x.id + (q.second ? "b" : "a"),
    rate = Math.round((right * 100) / items.length);
  return (
    <>
      <h1>聽音辨義</h1>
      <p>兩個詞只差一點點。先播放，再選你聽到的詞。</p>
      <div className="row">
        {["長短音", ...kinds].map((k) => (
          <button key={k} aria-pressed={k === kind} onClick={() => begin(k)}>
            {k}
          </button>
        ))}
      </div>
      {!q ? (
        <Result rate={rate} need={80} again={() => begin(kind)} />
      ) : (
        <section>
          <small>
            {i + 1} / {items.length}
          </small>
          <Listen id={id} text={q.second ? q.x.b : q.x.a} />
          <div className="pair">
            {[false, true].map((b) => (
              <button
                key={String(b)}
                disabled={pick !== null}
                className={
                  pick === null
                    ? ""
                    : b === q.second
                      ? "yes"
                      : b === pick
                        ? "no"
                        : ""
                }
                onClick={() => {
                  choice(b);
                  if (b === q.second) add(right + 1);
                }}
              >
                <span lang="ja">{b ? q.x.b : q.x.a}</span>　
                {b ? q.x.zb : q.x.za}
              </button>
            ))}
          </div>
          <div role="status">
            {pick !== null && (
              <p>
                {pick === q.second ? "聽對了。" : "再各聽一次，比較差在哪裡。"}
              </p>
            )}
          </div>
          {pick !== null && (
            <>
              <div className="row">
                <button onClick={() => play(q.x.id + "a", 1, q.x.a)}>
                  ▶ {q.x.a}
                </button>
                <button onClick={() => play(q.x.id + "b", 1, q.x.b)}>
                  ▶ {q.x.b}
                </button>
              </div>
              <button
                className="primary"
                onClick={() => {
                  if (i + 1 === items.length && kind === "長短音")
                    save({ notes: keepBest(s, "ears", rate) });
                  go(i + 1);
                  choice(null);
                }}
              >
                下一題 →
              </button>
            </>
          )}
        </section>
      )}
    </>
  );
}

function ParticleLab({ s, save, n }: Props & { n: number }) {
  const tier = particleTiers.find((x) => x.stage === n) ?? particleTiers[0];
  const [items] = useState(() => shuffle(tier.items));
  return (
    <>
      <a href="#path">← 學習路徑</a>
      <h1>助詞與自他動詞</h1>
      <p>{tier.summary}</p>
      <div className="row">
        {particleTiers.map((t) => (
          <a
            key={t.stage}
            className={"btn " + (t === tier ? "primary" : "")}
            aria-current={t === tier ? "true" : undefined}
            href={"#train/particles/" + t.stage}
          >
            第 {t.stage} 階　{t.name}
            {best(s, "particles-" + t.stage)
              ? `　${best(s, "particles-" + t.stage)}%`
              : ""}
          </a>
        ))}
      </div>
      <ChoiceDeck
        key={tier.stage}
        items={items}
        need={80}
        onDone={(r) =>
          save({
            notes: {
              ...keepBest(s, "particles-" + tier.stage, r),
              ["path/act/focus/" + day()]: String(
                Number(s.notes["path/act/focus/" + day()] || 0) + 1,
              ),
            },
          })
        }
      />
      <details>
        <summary>展開本階極限小抄（{tier.name}）</summary>
        <dl className="sheet-grid">
          {tier.sheet.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </details>
    </>
  );
}

const KANJI_MODES = [
  ["onyomi", "音讀規則推理", onyomiQuiz, "用華語／台語韻尾與聲母線索預測日語音讀（含例外警示）。"],
  [
    "listen",
    "聽音反推漢字",
    kanjiListenQuiz,
    "不先看字！直接聽離線日語音檔，把「看懂漢字」轉成「聽懂漢字詞」。",
  ],
  [
    "shinjitai",
    "繁日新字體防雷",
    shinjitaiQuiz,
    "辨識台灣繁體與日本新字體的細微筆畫差（步/歩、黑/黒、發/発、圖/図）。",
  ],
  [
    "homograph",
    "同形異義 20 選",
    homographQuiz,
    "實戰防雷 20 組高危詞（検討、大丈夫、適当、微妙、手紙、愛人、娘等），附全句離線音檔。",
  ],
] as const;

function KanjiLab({ s, save, mode }: Props & { mode?: string }) {
  const cur =
    KANJI_MODES.find((m) => m[0] === mode) ?? KANJI_MODES[0];
  const [slug, title, pool, desc] = cur;
  const [items] = useState(() => shuffle([...pool]).slice(0, 12));
  return (
    <>
      <a href="#path">← 學習路徑</a>
      <h1>漢字音讀與新字體防雷</h1>
      <p>{desc}</p>
      <div className="row">
        {KANJI_MODES.map(([id, label]) => (
          <a
            key={id}
            className={"btn " + (id === slug ? "primary" : "")}
            aria-current={id === slug ? "true" : undefined}
            href={"#train/kanji/" + id}
          >
            {label}
            {best(s, "kanji-" + id) ? `　${best(s, "kanji-" + id)}%` : ""}
          </a>
        ))}
      </div>
      <ChoiceDeck
        key={slug}
        items={items}
        need={80}
        onDone={(r) =>
          save({
            notes: {
              ...keepBest(s, "kanji-" + slug, r),
              ["path/act/focus/" + day()]: String(
                Number(s.notes["path/act/focus/" + day()] || 0) + 1,
              ),
            },
          })
        }
      />
      <details>
        <summary>展開：繁中／台語 ➔ 日語音讀 8 條對應規則速查表</summary>
        <p>
          規則屬統計傾向而非絕對鐵律，適合猜讀與聽音反推，仍須搭配實際單字聲音確認。
        </p>
        <dl className="sheet-grid">
          {onyomiRules.map((r) => (
            <div key={r.no}>
              <dt>
                #{r.no} {r.clue} ➔ {r.jp}
              </dt>
              <dd>
                <span lang="ja">{r.examples}</span>
                <br />
                <small>留意：{r.caution}</small>
              </dd>
            </div>
          ))}
        </dl>
      </details>
    </>
  );
}

function CollocationLab({ s, save, deckId }: Props & { deckId?: string }) {
  const deck =
    collocationDecks.find((d) => d.id === deckId) ?? collocationDecks[0];
  const [items] = useState(() => shuffle(deck.items));
  return (
    <>
      <a href="#path">← 學習路徑</a>
      <h1>自然搭配詞與母語校訂</h1>
      <p>{deck.desc}</p>
      <div className="row">
        {collocationDecks.map((d) => (
          <a
            key={d.id}
            className={"btn " + (d.id === deck.id ? "primary" : "")}
            aria-current={d.id === deck.id ? "true" : undefined}
            href={"#train/collocations/" + d.id}
          >
            {d.name}
            {best(s, "collo-" + d.id) ? `　${best(s, "collo-" + d.id)}%` : ""}
          </a>
        ))}
      </div>
      <ChoiceDeck
        key={deck.id}
        items={items}
        need={80}
        onDone={(r) =>
          save({
            notes: {
              ...keepBest(s, "collo-" + deck.id, r),
              ["path/act/focus/" + day()]: String(
                Number(s.notes["path/act/focus/" + day()] || 0) + 1,
              ),
            },
          })
        }
      />
    </>
  );
}

function VerbLab({ s, save, n }: Props & { n: number }) {
  const level = formLevels.find((x) => x.stage === n) ?? formLevels[0];
  const deal = () => shuffle(asks(level.stage)).slice(0, 15);
  const [items, set] = useState(deal),
    [round, start] = useState(0),
    [rate, end] = useState(-1);
  return (
    <>
      <h1>動詞活用</h1>
      <div className="row">
        {formLevels.map((x) => (
          <a
            key={x.stage}
            className={"btn " + (x === level ? "primary" : "")}
            aria-current={x === level ? "true" : undefined}
            href={"#train/verbs/" + x.stage}
          >
            {x.name}
          </a>
        ))}
      </div>
      {rate >= 0 ? (
        <Result
          rate={rate}
          need={80}
          again={() => {
            set(deal());
            end(-1);
            start(round + 1);
          }}
        />
      ) : (
        <Typing<Ask>
          key={round}
          items={items}
          label="輸入變化後的形式，漢字或假名都可以"
          ask={(x) => (
            <>
              <p className="big" lang="ja">
                {x.shown}
              </p>
              <h2>
                {x.form}　<small>{x.help}</small>
              </h2>
              <p>{x.zh}</p>
            </>
          )}
          check={(x, v) => x.answers.some((a) => norm(a) === norm(v))}
          answer={(x) => (
            <span lang="ja">{[...new Set(x.answers)].join("、")}</span>
          )}
          done={(r) => {
            end(r);
            save({ notes: keepBest(s, "verbs-" + level.stage, r) });
          }}
        />
      )}
      <details>
        <summary>變化規則</summary>
        <ul>
          <li>一段動詞：去掉る再接。食べる → 食べて、食べない。</li>
          <li>
            五段動詞：語尾換段。書く → 書かない、書きます、書けば、書こう。
          </li>
          <li>
            て形：う・つ・る → って，む・ぶ・ぬ → んで，く → いて，ぐ → いで，す
            → して。
          </li>
          <li>
            例外：行く → 行って，する → して，来る →
            来て（きて）、来ない（こない）。
          </li>
          <li>帰る、入る、走る、切る、知る 看起來像一段，其實是五段。</li>
        </ul>
      </details>
    </>
  );
}

function DictationLab({ s, save, n }: Props & { n: number }) {
  const pool = texts
      .filter((x) => x.stage === n)
      .flatMap((x) =>
        x.lines.map(([ja, zh], i) => ({ id: "B" + x.id + "-" + i, ja, zh })),
      ),
    deal = () => shuffle(pool).slice(0, 5);
  const [items, set] = useState(deal),
    [i, go] = useState(0),
    [typed, type] = useState(""),
    [rates, add] = useState<number[]>([]),
    [open, show] = useState(false);
  const q = items[i],
    mark = q && open ? dictationSmart(ruby(q.ja), typed) : null;
  return (
    <>
      <h1>聽寫</h1>
      <p>
        每輪五句。先聽完整句再打字，漢字、假名或漢字假名混寫皆可精準計分，標點不計分。
      </p>
      <div className="row">
        {[1, 2, 3, 4, 5, 6, 7].map((x) => (
          <a
            key={x}
            className={"btn " + (x === n ? "primary" : "")}
            aria-current={x === n ? "true" : undefined}
            href={"#train/dictation/" + x}
          >
            第 {x} 階
          </a>
        ))}
      </div>
      {!q ? (
        <Result
          rate={Math.round(rates.reduce((a, b) => a + b, 0) / rates.length)}
          need={80}
          again={() => {
            set(deal());
            go(0);
            add([]);
          }}
        />
      ) : (
        <section>
          <small>
            {i + 1} / {items.length}
          </small>
          <Listen id={q.id} text={plain(q.ja)} />
          <textarea
            key={i}
            aria-label="聽寫內容"
            value={typed}
            readOnly={open}
            onChange={(e) => type(e.target.value)}
          />
          {!mark ? (
            <button
              className="primary"
              disabled={!typed.trim()}
              onClick={() => {
                show(true);
                add([...rates, dictationSmart(ruby(q.ja), typed).rate]);
              }}
            >
              核對
            </button>
          ) : (
            <div role="status">
              <h2>{mark.rate}%</h2>
              <p lang="ja" className="marks">
                {mark.marks.map((m, k) =>
                  m.ok ? (
                    <span key={k}>{m.ch}</span>
                  ) : (
                    <mark key={k}>{m.ch}</mark>
                  ),
                )}
              </p>
              <p lang="ja">{plain(q.ja)}</p>
              <p>{q.zh}</p>
              <p>標色是漏掉或聽錯的部分。慢速再聽一次，跟著說一遍。</p>
              <button
                className="primary"
                onClick={() => {
                  if (i + 1 === items.length)
                    save({
                      notes: {
                        ...keepBest(
                          s,
                          "dictation-" + n,
                          Math.round(
                            rates.reduce((a, b) => a + b, 0) / rates.length,
                          ),
                        ),
                        ["path/act/input/" + day()]: String(
                          Number(s.notes["path/act/input/" + day()] || 0) + 1,
                        ),
                      },
                    });
                  go(i + 1);
                  type("");
                  show(false);
                }}
              >
                下一句 →
              </button>
            </div>
          )}
        </section>
      )}
    </>
  );
}

function Reader({ s, save, t }: Props & { t: Text }) {
  const [yomi, showYomi] = useState(t.stage < 4),
    [blind, setBlind] = useState(false),
    [speed, setSpeed] = useState(1),
    [playingIdx, setPlayingIdx] = useState(-1),
    [open, reveal] = useState<number[]>([]),
    [order] = useState(() =>
      t.quiz.map((q) => shuffle(q.options.map((_, i) => i))),
    ),
    [picks, pick] = useState<Record<number, number>>({}),
    [readStart, setReadStart] = useState(0),
    [lastCpm, setLastCpm] = useState(0);

  const playerRef = useRef<HTMLAudioElement | null>(null);
  const stopFlag = useRef(false);

  useEffect(
    () => () => {
      stopFlag.current = true;
      playerRef.current?.pause();
    },
    [],
  );

  const charCount = t.lines.reduce(
    (sum, [ja]) => sum + plain(ja).replace(/[\s、。！？「」『』]/g, "").length,
    0,
  );
  const bestCpm = Number(s.notes["path/cpm/" + t.id] || 0);
  const noteCard = readerNotes[t.id];
  const next = texts[texts.indexOf(t) + 1];

  function stopPassage() {
    stopFlag.current = true;
    playerRef.current?.pause();
    playerRef.current = null;
    stop();
    setPlayingIdx(-1);
  }

  function playAll(from = 0) {
    stop();
    stopFlag.current = false;
    const playLine = (idx: number) => {
      if (stopFlag.current || idx >= t.lines.length) {
        setPlayingIdx(-1);
        return;
      }
      setPlayingIdx(idx);
      const a = new Audio(`./audio/B${t.id}-${idx}.mp3`);
      playerRef.current = a;
      a.playbackRate = speed;
      a.onended = () => {
        if (!stopFlag.current) setTimeout(() => playLine(idx + 1), 320);
      };
      a.onerror = () => {
        if (!stopFlag.current) playLine(idx + 1);
      };
      a.play().catch(() => setPlayingIdx(-1));
    };
    playLine(from);
  }

  return (
    <>
      <a href="#train/read">← 分級讀物</a>
      <small className="eyebrow reader-kind">
        第 {t.stage} 階　{t.genre}　·　全文 {charCount} 字
        {noteCard ? `　·　${noteCard.targetCpm}` : ""}
      </small>
      <h1 lang="ja">{t.title}</h1>
      <p>
        建議三遍流：① 開「盲聽模式」按整篇連播抓大意 → ② 關盲聽邊跟讀重疊朗讀 → ③
        計時直讀測 CPM 並作答理解題。
      </p>

      <section className="reader-bar">
        <div className="row">
          {playingIdx >= 0 ? (
            <button type="button" className="primary" onClick={stopPassage}>
              ■ 停止連播（第 {playingIdx + 1} / {t.lines.length} 句）
            </button>
          ) : (
            <button type="button" className="primary" onClick={() => playAll(0)}>
              ▶ 整篇連播（盲聽／重疊跟讀）
            </button>
          )}
          <label>
            語速{" "}
            <select
              aria-label="連播語速"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              <option value={0.78}>0.78x 慢速</option>
              <option value={1}>1.0x 常速</option>
              <option value={1.15}>1.15x 提速</option>
            </select>
          </label>
          {!readStart ? (
            <button type="button" onClick={() => setReadStart(Date.now())}>
              計時直讀（測 CPM）
            </button>
          ) : (
            <button
              type="button"
              className="primary"
              onClick={() => {
                const sec = Math.max(3, (Date.now() - readStart) / 1000);
                const cpm = Math.round((charCount * 60) / sec);
                setLastCpm(cpm);
                setReadStart(0);
                save({
                  notes: {
                    ...s.notes,
                    ["path/cpm/" + t.id]: String(Math.max(cpm, bestCpm)),
                    ["path/act/fluency/" + day()]: String(
                      Number(s.notes["path/act/fluency/" + day()] || 0) + 1,
                    ),
                  },
                });
              }}
            >
              讀完了，計算讀速 →
            </button>
          )}
        </div>
        <div className="row">
          <label>
            <input
              type="checkbox"
              checked={yomi}
              onChange={() => showYomi(!yomi)}
            />
            顯示漢字讀音
          </label>
          <label>
            <input
              type="checkbox"
              checked={blind}
              onChange={() => setBlind(!blind)}
            />
            盲聽模式（遮蔽日文文字）
          </label>
        </div>
        {(lastCpm > 0 || bestCpm > 0) && (
          <p role="status">
            {lastCpm > 0 && (
              <>
                本次讀速：<strong>{lastCpm} 字/分（CPM）</strong>　·　
              </>
            )}
            本篇最高紀錄：<strong>{Math.max(lastCpm, bestCpm)} CPM</strong>
            <small>（參考：入門 120、中級 250–350、近母語 400+）</small>
          </p>
        )}
      </section>

      <section className="story">
        {t.lines.map(([ja, zh], i) => (
          <div key={i} className={playingIdx === i ? "reading-on" : ""}>
            <button
              className="text"
              aria-label={`播放第 ${i + 1} 句`}
              onClick={() => {
                stopPassage();
                play("B" + t.id + "-" + i, speed, plain(ja));
              }}
            >
              ▶
            </button>
            <div>
              {blind ? (
                <p className="blind-mask">
                  （第 {i + 1} 句盲聽中——聽完可取消勾選「盲聽模式」核對）
                </p>
              ) : (
                <p lang="ja">
                  {ruby(ja).map(([a, b], k) =>
                    b && yomi ? (
                      <ruby key={k}>
                        {a}
                        <rt>{b}</rt>
                      </ruby>
                    ) : (
                      a
                    ),
                  )}
                </p>
              )}
              {open.includes(i) ? (
                <p>{zh}</p>
              ) : (
                <button
                  className="text"
                  aria-label={`看中文 第 ${i + 1} 句`}
                  onClick={() => reveal([...open, i])}
                >
                  看中文
                </button>
              )}
            </div>
          </div>
        ))}
      </section>

      {noteCard && (
        <section>
          <details>
            <summary>本篇精讀重點卡（句型・搭配・語感）</summary>
            <dl className="sheet-grid">
              {noteCard.takeaways.map(([k, v]) => (
                <div key={k}>
                  <dt lang="ja">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </details>
        </section>
      )}

      {t.quiz.map((q, n) => (
        <section key={n}>
          <h2 lang={t.stage > 2 ? "ja" : undefined}>{q.q}</h2>
          <div className="stack">
            {order[n].map((k) => (
              <button
                key={k}
                disabled={n in picks}
                className={
                  !(n in picks)
                    ? ""
                    : k === q.answer
                      ? "yes"
                      : k === picks[n]
                        ? "no"
                        : ""
                }
                onClick={() => {
                  const all = { ...picks, [n]: k };
                  pick(all);
                  if (Object.keys(all).length < t.quiz.length) return;
                  const full = t.quiz.every((x, i) => x.answer === all[i]);
                  if (!full) return;
                  const notes = {
                    ...s.notes,
                    ["path/best/text-" + t.id]: "100",
                    ["path/act/input/" + day()]: String(
                      Number(s.notes["path/act/input/" + day()] || 0) + 1,
                    ),
                  };
                  const mine = texts.filter((x) => x.stage === t.stage),
                    hit = mine.filter(
                      (x) => notes["path/best/text-" + x.id] === "100",
                    ).length;
                  notes["path/best/read-" + t.stage] = String(
                    Math.round((hit * 100) / mine.length),
                  );
                  save({ notes });
                }}
              >
                {q.options[k]}
              </button>
            ))}
          </div>
          <div role="status">{n in picks && <p>{q.why}</p>}</div>
        </section>
      ))}
      <section>
        <h2>讀完接著做</h2>
        <p>{t.after}</p>
        <div className="row">
          <a className="btn" href={"#train/write/" + t.stage}>
            寫下來
          </a>
          <a className="btn" href={"#train/dictation/" + t.stage}>
            用這篇練聽寫
          </a>
          {next && (
            <a className="btn" href={"#train/read/" + next.id}>
              下一篇 →
            </a>
          )}
        </div>
      </section>
    </>
  );
}

function AnthologyReader({ s, save, t }: Props & { t: AnthologyText }) {
  const [yomi, showYomi] = useState(t.stage < 4),
    [blind, setBlind] = useState(false),
    [speed, setSpeed] = useState(1),
    [open, reveal] = useState<string[]>([]),
    [order] = useState(() =>
      t.quiz.map((q) => shuffle(q.options.map((_, i) => i))),
    ),
    [picks, pick] = useState<Record<number, number>>({}),
    [readStart, setReadStart] = useState(0),
    [lastCpm, setLastCpm] = useState(0);

  const allLines = t.paragraphs.flatMap((p) => p.lines);
  const charCount = allLines.reduce(
    (sum, [ja]) => sum + plain(ja).replace(/[\s、。！？「」『』]/g, "").length,
    0,
  );
  const bestCpm = Number(s.notes["path/cpm/" + t.id] || 0);
  const next = anthology[anthology.indexOf(t) + 1];

  return (
    <>
      <a href="#train/read">← 分級讀物（28 篇）</a>
      <small className="eyebrow reader-kind">
        多體裁深度精讀庫 · 第 {t.stage} 階　{t.genre}　·　全文 {charCount} 字　·　
        {t.targetCpm}
      </small>
      <h1 lang="ja">{t.title}</h1>
      <p>
        本篇附篇章骨架角色標記（看清日本文章怎麼轉折與收束），支援朗讀、盲聽與
        CPM 讀速實測。
      </p>

      <section className="reader-bar">
        <div className="row">
          <button
            type="button"
            className="primary"
            onClick={() =>
              speakJa(allLines.map(([ja]) => plain(ja)).join("。"), speed)
            }
          >
            ▶ 整篇朗讀
          </button>
          <button type="button" onClick={() => stop()}>
            ■ 停止朗讀
          </button>
          <label>
            語速{" "}
            <select
              aria-label="精讀語速"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              <option value={0.78}>0.78x 慢速</option>
              <option value={1}>1.0x 常速</option>
              <option value={1.15}>1.15x 提速</option>
            </select>
          </label>
          {!readStart ? (
            <button type="button" onClick={() => setReadStart(Date.now())}>
              計時直讀（測 CPM）
            </button>
          ) : (
            <button
              type="button"
              className="primary"
              onClick={() => {
                const sec = Math.max(3, (Date.now() - readStart) / 1000);
                const cpm = Math.round((charCount * 60) / sec);
                setLastCpm(cpm);
                setReadStart(0);
                save({
                  notes: {
                    ...s.notes,
                    ["path/cpm/" + t.id]: String(Math.max(cpm, bestCpm)),
                    ["path/act/fluency/" + day()]: String(
                      Number(s.notes["path/act/fluency/" + day()] || 0) + 1,
                    ),
                  },
                });
              }}
            >
              讀完了，計算讀速 →
            </button>
          )}
        </div>
        <div className="row">
          <label>
            <input
              type="checkbox"
              checked={yomi}
              onChange={() => showYomi(!yomi)}
            />
            顯示漢字讀音
          </label>
          <label>
            <input
              type="checkbox"
              checked={blind}
              onChange={() => setBlind(!blind)}
            />
            盲聽模式（遮蔽日文文字）
          </label>
        </div>
        {(lastCpm > 0 || bestCpm > 0) && (
          <p role="status">
            {lastCpm > 0 && (
              <>
                本次讀速：<strong>{lastCpm} 字/分（CPM）</strong>　·　
              </>
            )}
            本篇最高紀錄：<strong>{Math.max(lastCpm, bestCpm)} CPM</strong>
          </p>
        )}
      </section>

      {t.paragraphs.map((para, pi) => (
        <section key={para.role + pi} className="story para-block">
          <span className="pill para-role">{para.role}</span>
          {para.lines.map(([ja, zh], li) => {
            const kId = `${pi}-${li}`;
            return (
              <div key={kId}>
                <button
                  className="text"
                  aria-label={`朗讀第 ${pi + 1} 段第 ${li + 1} 句`}
                  onClick={() => speakJa(plain(ja), speed)}
                >
                  ▶
                </button>
                <div>
                  {blind ? (
                    <p className="blind-mask">
                      （盲聽中——聽完可取消勾選「盲聽模式」核對）
                    </p>
                  ) : (
                    <p lang="ja">
                      {ruby(ja).map(([a, b], k) =>
                        b && yomi ? (
                          <ruby key={k}>
                            {a}
                            <rt>{b}</rt>
                          </ruby>
                        ) : (
                          a
                        ),
                      )}
                    </p>
                  )}
                  {open.includes(kId) ? (
                    <p>{zh}</p>
                  ) : (
                    <button
                      className="text"
                      aria-label={`看中文 第 ${pi + 1} 段第 ${li + 1} 句`}
                      onClick={() => reveal([...open, kId])}
                    >
                      看中文
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      ))}

      <section>
        <details open>
          <summary>本篇精讀重點卡（句型・搭配・篇章技巧）</summary>
          <dl className="sheet-grid">
            {t.takeaways.map(([k, v]) => (
              <div key={k}>
                <dt lang="ja">
                  {ruby(k).map(([a, b], idx) =>
                    b ? (
                      <ruby key={idx}>
                        {a}
                        <rt>{b}</rt>
                      </ruby>
                    ) : (
                      a
                    ),
                  )}
                </dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </details>
      </section>

      {t.quiz.map((q, n) => (
        <section key={n}>
          <h2 lang={t.stage > 2 ? "ja" : undefined}>{q.q}</h2>
          <div className="stack">
            {order[n].map((k) => (
              <button
                key={k}
                disabled={n in picks}
                className={
                  !(n in picks)
                    ? ""
                    : k === q.answer
                      ? "yes"
                      : k === picks[n]
                        ? "no"
                        : ""
                }
                onClick={() => {
                  const all = { ...picks, [n]: k };
                  pick(all);
                  if (Object.keys(all).length < t.quiz.length) return;
                  const full = t.quiz.every((x, i) => x.answer === all[i]);
                  if (!full) return;
                  save({
                    notes: {
                      ...s.notes,
                      ["path/best/text-" + t.id]: "100",
                      ["path/act/input/" + day()]: String(
                        Number(s.notes["path/act/input/" + day()] || 0) + 1,
                      ),
                    },
                  });
                }}
              >
                {q.options[k]}
              </button>
            ))}
          </div>
          <div role="status">{n in picks && <p>{q.why}</p>}</div>
        </section>
      ))}

      <section>
        <h2>讀完輸出任務</h2>
        <p>{t.after}</p>
        <div className="row">
          <a className="btn" href={"#train/write/" + t.stage}>
            前往寫作
          </a>
          <a className="btn" href={"#train/speak/" + t.stage}>
            前往口說
          </a>
          {next && (
            <a className="btn" href={"#train/read/" + next.id}>
              下一篇擴充讀物 →
            </a>
          )}
        </div>
      </section>
    </>
  );
}

function ReadLab({ s, save, id }: Props & { id?: string }) {
  const t = texts.find((x) => x.id === id);
  if (t) return <Reader key={t.id} s={s} save={save} t={t} />;
  const ext = anthology.find((x) => x.id === id);
  if (ext) return <AnthologyReader key={ext.id} s={s} save={save} t={ext} />;
  return (
    <>
      <h1>分級讀物</h1>
      <p>
        共 28 篇原創分級文本（14 篇含離線 MP3 過關精讀 ＋ 14
        篇多體裁深度精讀庫），全數支援盲聽模式、CPM 讀速計時與精讀重點卡。
      </p>
      <h2>過關精讀系列（14 篇 · 離線 MP3 整篇連播）</h2>
      <ul className="shelf">
        {texts.map((x) => {
          const cpm = Number(s.notes["path/cpm/" + x.id] || 0);
          return (
            <li key={x.id}>
              <a href={"#train/read/" + x.id}>
                <small>
                  第 {x.stage} 階　{x.genre}
                </small>
                <strong lang="ja">{x.title}</strong>
                <span>
                  {x.zh}
                  {best(s, "text-" + x.id) ? "　✓" : ""}
                  {cpm > 0 ? `　·　${cpm} CPM` : ""}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <h2>多體裁深度精讀庫（14 篇擴充 · 篇章骨架解剖）</h2>
      <p>
        涵蓋社區公告、LINE 約飯、獨旅日記、網購換貨、播客相槌、商務危機致歉、報紙社論、微小說、DX 稟議、心理語言學摘要、金繼隨筆與四文體對照：
      </p>
      <ul className="shelf">
        {anthology.map((x) => {
          const cpm = Number(s.notes["path/cpm/" + x.id] || 0);
          return (
            <li key={x.id}>
              <a href={"#train/read/" + x.id}>
                <small>
                  第 {x.stage} 階　{x.genre}
                </small>
                <strong lang="ja">{x.title}</strong>
                <span>
                  {x.zh}
                  {best(s, "text-" + x.id) ? "　✓" : ""}
                  {cpm > 0 ? `　·　${cpm} CPM` : ""}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}

const StageTabs = ({ n, to }: { n: number; to: string }) => (
  <div className="row">
    {stages.map((x, i) => (
      <a
        key={i}
        className={"btn " + (i === n ? "primary" : "")}
        aria-current={i === n ? "true" : undefined}
        href={"#train/" + to + "/" + i}
      >
        {i}　{x.name}
      </a>
    ))}
  </div>
);

const Model = ({ x, speak = false }: { x: Prompt; speak?: boolean }) => (
  <details>
    <summary>看示範</summary>
    <p lang="ja" className="model">
      {x.model}
    </p>
    {speak && <SpeakText text={x.model} />}
    <p>{x.zh}</p>
  </details>
);

function Draft({ s, save, x, n }: Props & { x: Prompt; n: number }) {
  const key = "path/draft/" + x.id,
    v1Key = "path/draft1/" + x.id,
    [text, type] = useState(s.notes[key] || ""),
    [seen, check] = useState(""),
    [ticks, tick] = useState<number[]>([]),
    [copied, setCopied] = useState("");
  const size = count(text),
    tips = seen ? proof(seen) : [],
    ratio = kanjiRatio(text),
    v1 = s.notes[v1Key] || "",
    finished = !!s.notes["path/wrote/" + x.id];

  async function copyReviewPack() {
    const pack = [
      `【日語寫作批改請求｜階段 ${n}（${stages[n].level} ${stages[n].name}）】`,
      `題目：${x.title} — ${x.brief}`,
      `評量重點：${x.checks.join("／")}`,
      `我的草稿：\n${text}`,
      `請依序提供：1) 文法與助詞修正 2) 更像日本母語者的自然搭配改寫（保留原意） 3) 一項最值得下次優先改善的語感重點。`,
    ].join("\n\n");
    try {
      await navigator.clipboard.writeText(pack);
      setCopied("已複製批改指令包！可直接貼給母語老師、LangCorrect 或 AI 教練。");
    } catch {
      setCopied("瀏覽器未授權剪貼簿，請直接選取下方草稿複製。");
    }
  }

  return (
    <section>
      <h2>
        {x.title}
        {finished && <small>　✓ 已完成</small>}
      </h2>
      <p>{x.brief}</p>
      <textarea
        aria-label={x.title + "作文"}
        lang="ja"
        value={text}
        onChange={(e) => type(e.target.value)}
        onBlur={() =>
          text !== (s.notes[key] || "") &&
          save({ notes: { ...s.notes, [key]: text } })
        }
      />
      <p className="meter">
        <small>
          {size} 字　/　至少 {x.min} 字　·　漢字率 {ratio.pct}%（{ratio.kanji}/
          {ratio.total}）
        </small>
      </p>
      {ratio.total >= 40 && <small>{ratio.note}</small>}
      <div className="row">
        <button disabled={!size} onClick={() => check(text)}>
          檢查文字
        </button>
        <button
          type="button"
          disabled={!size}
          onClick={() =>
            save({ notes: { ...s.notes, [v1Key]: text, [key]: text } })
          }
        >
          {v1 ? "更新初稿存檔" : "封存為初稿（練二稿精修）"}
        </button>
        <button type="button" disabled={!size} onClick={copyReviewPack}>
          複製母語／AI 批改包
        </button>
      </div>
      {copied && <small role="status">{copied}</small>}
      <div role="status">
        {seen &&
          (tips.length ? (
            <ul>
              {tips.map((t) => (
                <li key={t.title}>
                  <b>{t.title}：</b>
                  {t.detail}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              沒有找到字形、文體、敬語、翻譯腔或標點問題。自然度與語脈仍建議請母語者過目。
            </p>
          ))}
      </div>
      {v1 && (
        <details className="draft-diff">
          <summary>對照初稿與目前修訂稿（初稿 {count(v1)} 字 → 現稿 {size} 字）</summary>
          <p lang="ja" className="model">
            {v1}
          </p>
        </details>
      )}
      {x.checks.map((c, i) => (
        <label key={c}>
          <input
            type="checkbox"
            checked={ticks.includes(i)}
            onChange={() =>
              tick(
                ticks.includes(i)
                  ? ticks.filter((k) => k !== i)
                  : [...ticks, i],
              )
            }
          />
          {c}
        </label>
      ))}
      <button
        className="primary"
        disabled={size < x.min || ticks.length < x.checks.length || !seen}
        onClick={() =>
          save({
            notes: {
              ...keepBest(s, "write-" + n, 100),
              [key]: text,
              ["path/wrote/" + x.id]: day(),
              ["path/act/output/" + day()]: String(
                Number(s.notes["path/act/output/" + day()] || 0) + 1,
              ),
            },
          })
        }
      >
        完成這篇
      </button>
      <Model x={x} />
    </section>
  );
}

function SpeakCard({ s, save, x, n }: Props & { x: Prompt; n: number }) {
  const baseSec = n <= 1 ? 45 : n <= 3 ? 90 : 120;
  const phases = [
    { label: "準備構思", sec: 30 },
    { label: "第一遍完整說", sec: baseSec },
    { label: "第二遍壓縮提速", sec: Math.round(baseSec * 0.75) },
  ];
  const [phase, setPhase] = useState(-1);
  const [left, setLeft] = useState(0);
  const [ticks, setTicks] = useState<number[]>([]);
  const done = !!s.notes["path/spoke/" + x.id];

  useEffect(() => {
    if (phase < 0 || left <= 0) return;
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, left]);

  return (
    <section>
      <h2>
        {x.title}
        {done && <small>　✓ 已完成</small>}
      </h2>
      <p>{x.brief}</p>
      <div className="row">
        {phases.map((p, idx) => (
          <button
            key={p.label}
            type="button"
            aria-pressed={phase === idx && left > 0}
            onClick={() => {
              setPhase(idx);
              setLeft(p.sec);
            }}
          >
            {p.label}（{p.sec} 秒）
          </button>
        ))}
        {phase >= 0 && (
          <button
            type="button"
            onClick={() => {
              setPhase(-1);
              setLeft(0);
            }}
          >
            重設計時
          </button>
        )}
      </div>
      {phase >= 0 && (
        <p role="status">
          <strong>
            {phases[phase].label}：{left > 0 ? `剩餘 ${left} 秒` : "時間到！"}
          </strong>
        </p>
      )}
      {x.checks.map((c, idx) => (
        <label key={c}>
          <input
            type="checkbox"
            checked={ticks.includes(idx)}
            onChange={() =>
              setTicks(
                ticks.includes(idx)
                  ? ticks.filter((k) => k !== idx)
                  : [...ticks, idx],
              )
            }
          />
          {c}
        </label>
      ))}
      <Mic />
      <div className="row">
        <button
          type="button"
          className="primary"
          disabled={ticks.length < x.checks.length}
          onClick={() => {
            const notes: State["notes"] = {
              ...s.notes,
              ["path/spoke/" + x.id]: day(),
              ["path/act/output/" + day()]: String(
                Number(s.notes["path/act/output/" + day()] || 0) + 1,
              ),
            };
            const allDone = stages[n].speak.every(
              (sp) => sp.id === x.id || !!notes["path/spoke/" + sp.id],
            );
            if (allDone) {
              const gateIdx = n === 0 ? 4 : n < 5 ? 4 : 3;
              notes[`path/gate/${n}-${gateIdx}`] = day();
            }
            save({ notes });
          }}
        >
          {done ? "✓ 已記錄口說達標" : "勾完檢查項，標記本題達標"}
        </button>
      </div>
      <Model x={x} speak />
    </section>
  );
}

const clamp = (v: string | undefined, lo: number, hi = stages.length - 1) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= lo && n <= hi ? n : lo;
};

export default function Train({
  s,
  save,
  kind,
  at,
}: Props & { kind: string; at?: string }) {
  useEffect(() => stop, []);
  const n = clamp(at, 0),
    body = () => {
      switch (kind) {
        case "ears":
          return <EarLab s={s} save={save} />;
        case "grammar":
          return (
            <Suspense fallback={<p>載入文法藍圖…</p>}>
              <GrammarLab key={at} s={s} save={save} at={at} />
            </Suspense>
          );
        case "prosody":
          return (
            <Suspense fallback={<p>載入重音韻律專修室…</p>}>
              <ProsodyLab key={at} s={s} save={save} at={at} />
            </Suspense>
          );
        case "particles":
          return (
            <ParticleLab key={at} s={s} save={save} n={clamp(at, 1, 4)} />
          );
        case "kanji":
          return <KanjiLab key={at} s={s} save={save} mode={at} />;
        case "collocations":
          return <CollocationLab key={at} s={s} save={save} deckId={at} />;
        case "verbs":
          return <VerbLab key={at} s={s} save={save} n={clamp(at, 1, 4)} />;
        case "dictation":
          return <DictationLab key={at} s={s} save={save} n={clamp(at, 1)} />;
        case "read":
          return <ReadLab s={s} save={save} id={at} />;
        case "write":
          return (
            <>
              <h1>寫作</h1>
              <p>
                先自己寫，跑本機語病與漢字率診斷並勾完自評項目，再對照示範；可封存初稿隔天重寫二稿，或一鍵複製批改指令包請母語者回饋。
              </p>
              <StageTabs n={n} to="write" />
              {stages[n].write.map((x) => (
                <Draft key={x.id} s={s} save={save} x={x} n={n} />
              ))}
            </>
          );
        case "speak":
          return (
            <>
              <h1>口說</h1>
              <p>
                先構思 30 秒再完整說一遍，回聽修正後用 75%
                時間壓縮重說第二遍（Paul Nation 流暢度原理）。
              </p>
              <StageTabs n={n} to="speak" />
              <details className="filler-box">
                <summary>開口不卡殼：日語自然填補語與修復句小抄</summary>
                {speakingFillers.map((g) => (
                  <div key={g.kind}>
                    <h3>{g.kind}</h3>
                    <ul>
                      {g.items.map(([ja, zh]) => (
                        <li key={ja}>
                          <strong lang="ja">{ja}</strong>　{zh}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </details>
              {stages[n].speak.map((x) => (
                <SpeakCard key={x.id} s={s} save={save} x={x} n={n} />
              ))}
              <p>
                本階口說任務全部標記達標後，會自動同步到
                <a href={"#path/" + n}>第 {n} 階的過關檢核</a>。
              </p>
            </>
          );
        default:
          return <KanaLab s={s} save={save} />;
      }
    };
  return (
    <>
      {kind !== "read" &&
        kind !== "grammar" &&
        kind !== "prosody" &&
        kind !== "particles" &&
        kind !== "kanji" &&
        kind !== "collocations" && <a href="#path">← 學習路徑</a>}
      {body()}
    </>
  );
}
