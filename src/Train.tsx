import { useEffect, useState } from "react";
import { play, shuffle, stop, Mic } from "./practice";
import { norm, type State } from "./engine";
import { stages, type Prompt } from "./path-data";
import { best, keepBest } from "./Path";
import { texts, plain, reading, ruby, type Text } from "./reader-data";
import {
  kana,
  kanaSets,
  kanaOk,
  pairs,
  asks,
  formLevels,
  dictation,
  proof,
  count,
  type Ask,
} from "./language";
type Props = { s: State; save: (p: Partial<State>) => Promise<void> };
const Listen = ({ id, text }: { id: string; text: string }) => (
  <span className="row">
    <button onClick={() => play(id, 1, text)}>▶ 播放</button>
    <button onClick={() => play(id, 0.72, text)}>慢速</button>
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
            save({ notes: keepBest(s, "kana-" + set, r) });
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
    mark = q && open ? dictation(plain(q.ja), reading(q.ja), typed) : null;
  return (
    <>
      <h1>聽寫</h1>
      <p>每輪五句。先聽完整句再打字，漢字或假名都可以。標點不計分。</p>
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
                add([
                  ...rates,
                  dictation(plain(q.ja), reading(q.ja), typed).rate,
                ]);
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
                      notes: keepBest(
                        s,
                        "dictation-" + n,
                        Math.round(
                          rates.reduce((a, b) => a + b, 0) / rates.length,
                        ),
                      ),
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
    [open, reveal] = useState<number[]>([]),
    [order] = useState(() =>
      t.quiz.map((q) => shuffle(q.options.map((_, i) => i))),
    ),
    [picks, pick] = useState<Record<number, number>>({});
  const next = texts[texts.indexOf(t) + 1];
  return (
    <>
      <a href="#train/read">← 分級讀物</a>
      <small className="eyebrow reader-kind">
        第 {t.stage} 階　{t.genre}
      </small>
      <h1 lang="ja">{t.title}</h1>
      <p>第一遍只聽不看，第二遍讀完再點句子看中文。</p>
      <label>
        <input
          type="checkbox"
          checked={yomi}
          onChange={() => showYomi(!yomi)}
        />
        顯示漢字讀音
      </label>
      <section className="story">
        {t.lines.map(([ja, zh], i) => (
          <div key={i}>
            <button
              className="text"
              aria-label={`播放第 ${i + 1} 句`}
              onClick={() => play("B" + t.id + "-" + i, 1, plain(ja))}
            >
              ▶
            </button>
            <div>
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
function ReadLab({ s, save, id }: Props & { id?: string }) {
  const t = texts.find((x) => x.id === id);
  if (t) return <Reader key={t.id} s={s} save={save} t={t} />;
  return (
    <>
      <h1>分級讀物</h1>
      <p>14 篇原創短文，從自我介紹到隨筆。每句都有合成語音、讀音和中文。</p>
      <ul className="shelf">
        {texts.map((x) => (
          <li key={x.id}>
            <a href={"#train/read/" + x.id}>
              <small>
                第 {x.stage} 階　{x.genre}
              </small>
              <strong lang="ja">{x.title}</strong>
              <span>
                {x.zh}
                {best(s, "text-" + x.id) ? "　✓" : ""}
              </span>
            </a>
          </li>
        ))}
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
const Model = ({ x }: { x: Prompt }) => (
  <details>
    <summary>看示範</summary>
    <p lang="ja" className="model">
      {x.model}
    </p>
    <p>{x.zh}</p>
  </details>
);
function Draft({ s, save, x, n }: Props & { x: Prompt; n: number }) {
  const key = "path/draft/" + x.id,
    [text, type] = useState(s.notes[key] || ""),
    [seen, check] = useState(""),
    [ticks, tick] = useState<number[]>([]);
  const size = count(text),
    tips = seen ? proof(seen) : [],
    finished = !!s.notes["path/wrote/" + x.id];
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
      <small>
        {size} 字　/　至少 {x.min} 字
      </small>
      <div>
        <button disabled={!size} onClick={() => check(text)}>
          檢查文字
        </button>
      </div>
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
            <p>沒有找到字形、文體或標點問題。文法和自然度仍要請人看。</p>
          ))}
      </div>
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
              ["path/wrote/" + x.id]: new Date().toISOString().slice(0, 10),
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
const clamp = (v: string | undefined, lo: number) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= lo && n < stages.length ? n : lo;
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
        case "verbs":
          return <VerbLab key={at} s={s} save={save} n={clamp(at, 1)} />;
        case "dictation":
          return <DictationLab key={at} s={s} save={save} n={clamp(at, 1)} />;
        case "read":
          return <ReadLab s={s} save={save} id={at} />;
        case "write":
          return (
            <>
              <h1>寫作</h1>
              <p>
                先自己寫，檢查並勾完自評項目，再看示範。隔天不看原稿重寫一次。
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
              <p>準備一分鐘就開口。錄音、回聽、對照檢查項目，再說第二次。</p>
              <StageTabs n={n} to="speak" />
              {stages[n].speak.map((x) => (
                <section key={x.id}>
                  <h2>{x.title}</h2>
                  <p>{x.brief}</p>
                  <ul>
                    {x.checks.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                  <Mic />
                  <Model x={x} />
                </section>
              ))}
              <p>
                兩個任務都符合檢查項目後，到
                <a href={"#path/" + n}>第 {n} 階的過關檢核</a>勾選。
              </p>
            </>
          );
        default:
          return <KanaLab s={s} save={save} />;
      }
    };
  return (
    <>
      {!(kind === "read" && at) && <a href="#path">← 學習路徑</a>}
      {body()}
    </>
  );
}
