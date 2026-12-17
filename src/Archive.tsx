import { useState } from "react";
import { kanLevels } from "./kanji";
import { jpLevels } from "./nihongo";
import { day } from "./engine";
const ksite = "https://www.kanken.or.jp/kanken/";
const nsite = "https://www.nihongokentei.jp/";
const jlpt = "https://www.jlpt.jp/e/";
type Entry = { name: string; kind: string; links: string[][]; note: string };
function archive(t: number, i: number): Entry[] {
  if (t === 0)
    return [2018, 2012].map((year, n) => ({
      name: year + " 年出版 · 第" + (n ? "一" : "二") + "集",
      kind: "官方歷屆選題",
      links: [
        ["官方問題集", jlpt + "samples/sampleindex.html"],
        ["題型範例", jlpt + "samples/forlearners.html"],
      ],
      note:
        "選 N" +
        (5 - i) +
        "，再選 " +
        (n ? "2012 年版" : "Vol. 2（2018 年版）") +
        "。下載各科題目、答案用紙、聽力及解答。年份是出版年，內容選自改制後真題，並非當年單場試卷。",
    }));
  if (t === 1) {
    const grade = jpLevels[i];
    const exam = (n: number) => ({
      name:
        n === 40
          ? "2026 年第 2 回 · 11 月 7 日"
          : "2026 年第 1 回 · 6 月場（週六）",
      kind: "官方解答速報",
      links: [
        [
          "第 " + grade + " 級解答 PDF",
          nsite +
            "common/pdf/result_exam/q_answer/s_" +
            n +
            "_" +
            grade +
            "b.pdf",
        ],
        ["結果與解說", nsite + "result/index.php"],
      ],
      note: "只有答案與配點，請先核對考試日期及卷別。詳細解說須依主辦方規定登入。",
    });
    return [
      ...(grade ? [exam(40), ...(i >= 3 ? [exam(39)] : [])] : []),
      {
        name: "日本語検定 · 各級試題",
        kind: "官方例題與出版品",
        links: [
          ["線上例題", nsite + "check/"],
          ["歷屆試題集（付費）", nsite + "guide/textbook/"],
        ],
        note: "例題按級別和領域選擇。完整年度卷可查東京書籍的官方過去問題集。",
      },
    ];
  }
  const code = kanLevels[i]?.replace("準", "j");
  const base = ksite + "grades/sample/data/outline_degree_example_" + code;
  return [
    {
      name: "2026 年度第 1 回",
      kind: "公開歷屆試卷",
      links: [
        ...(code
          ? [
              ["試卷 PDF", base + "m_3.pdf"],
              ["標準解答 PDF", base + "k_3.pdf"],
            ]
          : []),
        ["各級下載頁", ksite + "grades/sample/"],
      ],
      note: "先印出試卷作答，再對照標準解答與容許字體。主辦方會更新下載頁，若檔案更動請核對封面年度與級別。",
    },
    {
      name: "其他年度 · 漢検過去問題集",
      kind: "官方出版品",
      links: [["試題集目錄（付費）", ksite + "materials/past.html"]],
      note: "選擇自己持有的年度與回次，在下方記錄原始得分及需重寫的題號。",
    },
  ];
}
export function Sources({ track }: { track: number }) {
  const links = [
    [
      ["JLPT 題型綱要", jlpt + "guideline/testsections.html"],
      [
        "國際交流基金《いろどり》文法練習",
        "https://www.irodori.jpf.go.jp/resources.html",
      ],
      ["日本語NET 分級文型", "https://nihongokyoshi-net.com/jlpt-grammars/"],
    ],
    [
      ["官方分級能力表", nsite + "exam/common/PDF/Japanese_ability_by-l-a.pdf"],
      ["官方六領域練習", nsite + "check/"],
      ["認定方法", nsite + "news/notice/2025/02_25.pdf"],
    ],
    [
      ["出題與採點範圍", ksite + "grades/overview/"],
      [
        "官方配當漢字表",
        ksite + "outline/data/outline_degree_national_list20200217.pdf",
      ],
      ["筆順與部首查詢", "https://kanji.jitenon.jp/"],
    ],
  ][track];
  return (
    <div className="jx-note">
      <b>綱要與延伸學習</b>
      <p>
        {
          [
            "依官方題型安排聽讀與語言知識。《いろどり》適合生活情境，進階用日本語NET 查文型。教學網站分級僅供參考。",
            "對照能力表學習六領域。另讀一段完整文章，把敬語、詞義和上下文放在一起判斷。",
            "先看該級配當範圍，逐字查讀音、筆順和部首。1 級與準 1 級另查官方要覽。",
          ][track]
        }
      </p>
      <Links links={links} />
    </div>
  );
}
function Links({ links }: { links: string[][] }) {
  return (
    <div className="jx-links">
      {links.map(([name, url]) => (
        <a key={name} href={url} target="_blank" rel="noreferrer">
          {name} ↗
        </a>
      ))}
    </div>
  );
}
export function Archive({
  track,
  i,
  level,
  read,
  write,
}: {
  track: number;
  i: number;
  level: string;
  read: (k: string) => string;
  write: (k: string, v: string) => Promise<void>;
}) {
  const entries = archive(track, i);
  const [choice, choose] = useState(0);
  const records = read("past").split("\n").filter(Boolean);
  return (
    <>
      <section>
        <h2>{level} · 歷屆考題庫</h2>
        <p>
          按目前級別列出官方來源。題目與音檔由主辦方提供，須連線開啟。
          {!track &&
            "JLPT 不逐場公布完整考卷。日站維護時可使用自己持有的題本。"}
        </p>
        {entries.map((entry, n) => (
          <div className="jx-note" key={entry.name}>
            <small className="eyebrow">{entry.kind}</small>
            <h3>{entry.name}</h3>
            <p>{entry.note}</p>
            <Links links={entry.links} />
            <button aria-pressed={choice === n} onClick={() => choose(n)}>
              {choice === n ? "已選為本次題本" : "選取這份題本"}
            </button>
          </div>
        ))}
        <Sources track={track} />
      </section>
      <section>
        <h2>歷屆練習紀錄</h2>
        <p>
          {entries[choice].name} ·
          依題本解答記錄原始得分或答對題數，兩欄單位須一致。
        </p>
        <form
          key={choice}
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget,
              data = new FormData(form),
              v = Number(data.get("score")),
              total = Number(data.get("total"));
            if (v > total) return alert("取得分數不能超過滿分。");
            const entry = [
              day(),
              entries[choice].name,
              data.get("title"),
              v + "/" + total + "（" + Math.round((v / total) * 100) + "%）",
              data.get("review"),
            ]
              .filter(Boolean)
              .join(" · ");
            await write("past", [entry, ...records].slice(0, 60).join("\n"));
            form.reset();
          }}
        >
          <label>
            卷別或科目　
            <input name="title" maxLength={70} placeholder="例如 讀解" />
          </label>
          <div className="jx-stat">
            <label>
              得分　
              <input name="score" type="number" min={0} max={9999} required />
            </label>
            <label>
              滿分　
              <input name="total" type="number" min={1} max={9999} required />
            </label>
          </div>
          <p>
            <label>
              錯題號碼和原因　
              <input
                name="review"
                maxLength={250}
                placeholder="第 3 題漏看否定"
              />
            </label>
          </p>
          <button className="primary">儲存這次練習</button>
        </form>
        <div aria-live="polite">
          {records.map((x, j) => (
            <p key={j}>{x}</p>
          ))}
        </div>
      </section>
    </>
  );
}
