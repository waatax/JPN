import fs from "node:fs";
import assert from "node:assert/strict";
const doc = fs.readFileSync("JPN.MD", "utf8").replaceAll("\r", "");
const section = (a, b) => doc.split("\n" + a)[1].split("\n" + b)[0];
const clean = (s) =>
  s
    .replace(/\*\*|`/g, "")
    .replace(/<br\s*\/?>/g, " ")
    .trim();
const rows = (s) =>
  s
    .split("\n")
    .filter((x) => x.startsWith("| "))
    .map((x) => x.split("|").slice(1, -1).map(clean));
const cards = [];
function add(id, g, ja, zh, note = "") {
  assert(ja && zh, id);
  cards.push({ id, g, ja, zh, note });
}
let group = "";
for (const line of doc.split("\n")) {
  if (/^### (\d\d |C\d )/.test(line)) group = line.slice(4);
  if (/^- [DH]\d{3}｜/.test(line)) {
    const [id, ja, ...rest] = clean(line.slice(2)).split("｜");
    add(id, group, ja, rest.join("｜"));
  }
}
const core = rows(doc)
  .filter((r) => r[0].startsWith("CORE-"))
  .map(([, id, , note]) => {
    cards.find((c) => c.id === id).note = note;
    return id;
  });
rows(section("#### 第一層：Tim", "#### 第二層"))
  .slice(2)
  .forEach(([n, j, z], i) => add("G" + i, "句型骨架", j, n, z));
const words = [
  ...section("名詞只是", "#### 第三層")
    .split("\n")
    .filter((x) => x.startsWith("- **"))
    .join("")
    .matchAll(/`([^`]+)`/g),
]
  .map((m) => m[1])
  .slice(-70);
const means =
  "話題 主語 受詞 目標或時間 場所或手段 方向 和 也 所屬 直到 這個 那個 遠處那個 哪個 這裡 那裡 哪裡 什麼 誰 如何 現在 今天 昨天 明天 稍後 先 已經 還沒 總是 偶爾 因為或從 由於 雖然 可是 然後 因此 如果是 如果或之後 一邊 列舉理由 疑問 尋求認同 提醒 只有 僅僅（搭否定） 大約 大概 務必 首先 假如 做 有（無生命） 在（有生命） 去 來 回去 看 聽 說 談話 讀 寫 吃 喝 買 使用 拿 理解 等 能夠".split(
    " ",
  );
words.forEach((w, i) =>
  add("W" + i, i < 50 ? "功能詞" : "核心動詞", w, means[i]),
);
rows(section("### 5.1 ", "### 5.2 "))
  .slice(2)
  .forEach(([, j, z, n, e], i) =>
    add("K" + i, "同形異義", j.split("（")[0], z, [j, n, e].join(" · ")),
  );
rows(section("#### 15 大", "#### 終助詞"))
  .slice(2)
  .forEach(([, j, z, n, e], i) => add("R" + i, "口語縮約", z, j, n + " " + e));
const kana =
  "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん";
const roma =
  "a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n".split(
    " ",
  );
Array.from(kana).forEach((j, i) =>
  add("A" + i, "五十音", j, roma[i], String.fromCharCode(j.charCodeAt(0) + 96)),
);
const plays = doc
  .split("\n### 劇本 ")
  .slice(1)
  .map((s, i) => ({
    title: s.split("\n")[0].split("｜")[1].split("（")[0],
    lines: rows(s)
      .slice(2)
      .map(([role, j, z], k) => {
        let id = "P" + i + "-" + k;
        add(id, "劇場對話", j, z, role);
        return id;
      }),
    notes: s
      .split("\n")
      .filter((x) => x.startsWith("- "))
      .map(clean),
  }));
const guide = rows(section("### 2.4 ", "## 3.")).filter(
  (r) =>
    /週|季篇/.test(r[0]) && !r[0].includes("週次") && r[0].match(/第 |季篇/),
);
const lessons = [
  "4.1",
  "4.2",
  "4.3",
  "4.4",
  "4.5",
  "4.6",
  "5.2",
  "5.3",
  "6.2",
].map((n) =>
  doc
    .split("\n### " + n + " ")[1]
    .split(/\n#{2,3} /)[0]
    .replace(/\n---\s*$/, "")
    .trim(),
);
assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
for (const [p, n] of Object.entries({
  D: 300,
  H: 40,
  G: 12,
  W: 70,
  K: 20,
  R: 15,
  A: 46,
}))
  assert.equal(cards.filter((c) => c.id.startsWith(p)).length, n, p);
assert.equal(new Set(core).size, 30);
assert.equal(plays.length, 7);
assert(plays.every((p) => p.lines.length >= 2));

import scenes from "./scenes.mjs";
const boss = [
  [
    ["同行朋友也想喝，點三杯冰咖啡", "アイスコーヒーを三つください"],
    ["告訴店員想在店裡喝", "店内で飲みたいです"],
    ["詢問能否用電子支付", "電子マネーで払えますか"],
  ],
  [
    ["只剩你一人搭車，買一個便當", "お弁当を一つください"],
    ["已經自備筷子，婉拒餐具", "お箸はいりません"],
    ["詢問能否用交通卡", "交通系ICカードで払えますか"],
  ],
  [
    ["要兩個袋子", "袋を二枚ください"],
    ["請只加熱便當", "お弁当だけ温めてください"],
    ["請另外開正式收據", "領収書をお願いします"],
  ],
];
scenes.forEach(([, title, , lines], i) =>
  lines.forEach(([q, z, j, k, v, a], n) => {
    const id = "S" + i + n;
    add(id + "b", title, boss[i][n][1], boss[i][n][0]);
    add(id + "q", title, q, "店員提問");
    add(id, title, j.replaceAll(" ", ""), z, k);
    add(id + "v", title, a, v);
  }),
);

// 單字閃卡：每組 50 個；與句庫相同的句子沿用原卡片（含日語音檔）
import topics from "./words.mjs";
const plainJa = (s) => s.replace(/[。、？！?!\s]/g, "");
const known = new Map(cards.map((c) => [plainJa(c.ja), c.id]));
const times = fs.existsSync("scripts/words-times.json")
  ? JSON.parse(fs.readFileSync("scripts/words-times.json", "utf8"))
  : {};
let wn = 0;
const wordTopics = topics.map((t, i) => {
  assert.equal(t.words.length, 50, t.name);
  const file = "T-" + String(i + 1).padStart(2, "0"),
    at = times[file]?.at || {};
  return {
    file,
    name: t.name,
    dur: times[file]?.dur || 0,
    words: t.words.map(([ja, kana, zh, note = ""]) => {
      assert(ja && kana && zh, t.name + " " + ja);
      assert(!/[a-zA-Z]/.test(kana) && !/[一-鿿]/.test(kana), ja);
      let id = known.get(plainJa(ja));
      if (!id) {
        id = "T" + String(++wn).padStart(3, "0");
        add(
          id,
          "單字：" + t.name,
          ja,
          zh,
          [kana !== ja && kana, note].filter(Boolean).join(" · "),
        );
        known.set(plainJa(ja), id);
      }
      return { id, ja, kana, zh, note, at: at[id] ?? null };
    }),
  };
});
const allWords = wordTopics.flatMap((t) => t.words.map((w) => w.id));
assert.equal(new Set(allWords).size, allWords.length, "單字重複");
fs.writeFileSync("src/words.json", JSON.stringify({ topics: wordTopics }));

fs.writeFileSync(
  "src/data.json",
  JSON.stringify({ cards, core, plays, guide, lessons, scenes }),
);

import { compile } from "./videos/index.mjs";
const ids = new Set(cards.map((c) => c.id));
for (const e of compile())
  for (const id of e.cards)
    assert(ids.has(id), e.id + " 連動卡片不存在：" + id);
