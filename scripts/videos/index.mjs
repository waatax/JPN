// 影片系列編譯器：腳本範本 v6（純聽也完整）→ 語音提示時間軸 → 品質檢查 → 輸出
//   public/video/*.svg      插圖、圖表、單字卡、加碼卡（App 與 Markdown 共用）
//   public/video/<集>.json  App 分鏡頁：每段的完整中日語音提示
//   docs/videos/*.md        逐集腳本（含完整中日逐字稿）；docs/videos/README.md 系列總規劃
//   YouTube 標題、說明、章節與三軌字幕不另存檔，由 npm run render 直接封裝進 videos/*.mp4
//   src/videos.json         App 影片清單與可播放的示範音
import fs from "node:fs";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import { listening } from "./listening.mjs";
import kana from "./kana.mjs";
import patterns from "./patterns.mjs";
import talk1 from "./talk1.mjs";
import talk2 from "./talk2.mjs";
import extra from "./extra.mjs";
import * as F from "./figures.mjs";
const extraEx = Object.fromEntries(
  Object.entries(extra).map(([id, v]) => [id, v.x || {}]),
);

export const episodes = [...kana, ...patterns, ...talk1, ...talk2].map((e) => ({
  ...e,
  words: extra[e.id]?.w || [],
  more: extra[e.id]?.m || [],
}));
// 15 週上片順序：先五十音，再讓句型集先於用到它的會話集
export const order = [
  ["K01", "K02", "K03"],
  ["K04", "K05", "P01"],
  ["C16", "P02", "C06"],
  ["C05", "P03", "C03"],
  ["P04", "C07", "C08"],
  ["P05", "C02", "C01"],
  ["C04", "C09", "P06"],
  ["C17", "C18", "P07"],
  ["C10", "C11", "C12"],
  ["P08", "C20", "C13"],
  ["P09", "C19", "C14"],
  ["C15", "C23", "C22"],
  ["P10", "C21", "C25"],
  ["C24", "C26", "C27"],
  ["C28", "C29", "C30"],
];
export const SITE = "https://waatax.github.io/JPN/";
const json = (f) =>
  fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
// readings.json：示範音（public/audio/V*）的讀音與秒數，由 voice.py 產生
// cues.json：旁白（Z*）與日語片段（J*）的秒數，由 speech.mjs 產生
const DOC = "docs/videos";
export const readings = json("scripts/videos/readings.json");
export const cueTimes = json("scripts/videos/cues.json");
// 中文旁白語音：Windows 內建台灣語音（離線）。換聲音：ZH_VOICE=Yating
export const ZH = { voice: process.env.ZH_VOICE || "Zhiwei", rate: 1.1 };
// 對話第二個角色把音高降 3 個半音，閉眼也聽得出是兩個人
export const OTHER_TONE = -3;

// 全系列日語語料的雙字組：判斷說明文字裡緊貼假名的漢字是不是日語的一部分（例：「待っています」的「待」）
const BI = new Set(
  episodes
    .flatMap((e) => [
      ...e.lines.map((l) => l[1]),
      ...e.swap.map((l) => l[0]),
      ...e.words.map((l) => l[0]),
      ...e.more.map((l) => l[0]),
      ...e.key.map((k) => k[0]),
      ...e.quiz.map((q) => q[1]),
      e.trap[1],
    ])
    .flatMap((t) => {
      const c = [...F.plain(t)];
      return c.slice(1).map((ch, i) => c[i] + ch);
    }),
);
const JP = episodes
  .flatMap((e) => [
    ...e.lines.map((l) => l[1]),
    ...e.swap.map((l) => l[0]),
    ...e.words.map((l) => l[0]),
    ...e.more.map((l) => l[0]),
    ...e.key.map((k) => k[0]),
    ...e.quiz.map((q) => q[1]),
    e.trap[1],
  ])
  .map(F.plain)
  .join("｜");
const KANJI = /[\u4e00-\u9fff々〇]/;
// 未加「」的說明文字：自動切出日語片段
export function splitMixed(text) {
  const c = [...text],
    j = c.map((ch) => /[ぁ-ゖァ-ヺ]/.test(ch));
  for (let changed = true; changed;) {
    changed = false;
    c.forEach((ch, i) => {
      if (j[i]) return;
      const ok =
        (ch === "ー" && (j[i - 1] || j[i + 1])) ||
        (KANJI.test(ch) &&
          ((j[i + 1] &&
            BI.has(ch + c[i + 1]) &&
            // 前一個字也是漢字時，必須同屬日語詞（避免把中文的「用」黏進「用で」）
            (!KANJI.test(c[i - 1] || "") ||
              j[i - 1] ||
              BI.has(c[i - 1] + ch))) ||
            (j[i - 1] && BI.has(c[i - 1] + ch)))) ||
        (/[、・→／]/.test(ch) && j[i - 1] && j[i + 1]);
      if (ok) changed = j[i] = true;
    });
  }
  const out = [];
  c.forEach((ch, i) => {
    const lang = j[i] ? "ja" : "zh";
    if (out.at(-1)?.lang === lang) out.at(-1).s += ch;
    else out.push({ lang, s: ch });
  });
  return out;
}
const norm = (s) => F.plain(s).replace(/[。、！？!?…「」・\s]/g, "");
const KANA = /[ぁ-ゖァ-ヺ]/;
// 「漢字{よみ}」→ 朗讀用文字
export const speakable = (s) =>
  s.replace(/([一-鿿々〇A-Za-z]+)\{([^}]*)\}/g, "$2");
// 讀音覆寫：台詞裡的「漢字{よみ}」連同後面兩個字一起記下，圖表與旁白中的日語片段沿用同一讀法
const READ = new Map(
  episodes
    .flatMap(
      (e) =>
        JSON.stringify(e).match(
          /[\u4e00-\u9fff々〇A-Za-z]+\{[^}]*\}[^{"\\]{0,2}/g,
        ) || [],
    )
    .map((m) => {
      const [, k, r, tail] = m.match(/^(.+?)\{(.*?)\}(.*)$/);
      return [
        [k + tail, r + tail],
        [k, r],
      ];
    })
    .flat()
    .filter(([k]) => [...k].length >= 2),
);
const fixRead = (s) => {
  for (const [k, r] of READ) s = s.split(k).join(r);
  return s;
};
const sayJa = (s) =>
  fixRead(speakable(s))
    .replace(/［[^］]*］/g, "")
    .replace(/[〜～]/g, "")
    .replace(/\s*(?:→|＋|＝|／|\/|・)\s*/g, "、")
    .replace(/…+/g, "")
    .replace(/\s+/g, "、")
    .replace(/^[、。\s]+|[、\s]+$/g, "");
export const sayZh = (s) => {
  const out = F.plain(s)
    .replace(/(^|[\u4e00-\u9fff])[〜～](?=[\u4e00-\u9fff？?]|$)/g, "$1某某")
    .replace(/[〜～]/g, "")
    .replace(/「ー」|(?<![ァ-ヺ])ー(?![ァ-ヺ])/g, "長音符號")
    .replace(/\s*→\s*/g, "，")
    .replace(/\s*[／/]\s*/g, "或")
    .replace(/＋/g, "加")
    .replace(/≈/g, "接近")
    .replace(/＝/g, "等於")
    .replace(/✗/g, "錯誤")
    .replace(/✓/g, "正確")
    .replace(/…+/g, "，")
    .replace(/・/g, "、")
    .replace(/[［］]/g, "")
    .replace(/\s+/g, " ")
    .replace(/[，、]+([。？！?!])/g, "$1")
    .replace(/[，、\s]+$/, "")
    .trim();
  return /[\p{L}\p{N}]/u.test(out) ? out : "";
};
const hash = (s) =>
  crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);
export const zhId = (say) => "Z" + hash(`${ZH.voice}|${ZH.rate}|${say}`);
export const jaId = (say) => "J" + hash(say);
const fmt = (sec, srt = false) => {
  const ms = Math.round(sec * 1000),
    h = Math.floor(ms / 3600000),
    m = Math.floor(ms / 60000) % 60,
    s = Math.floor(ms / 1000) % 60;
  return srt
    ? `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`
    : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};
const end = (s) => (/[。？！?!]$/.test(s) ? s : s + "。");
const r1 = (x) => Math.round(x * 100) / 100;

// 示範音：台詞、替換、單字、加碼句（public/audio/V*.mp3，網站與影片共用）
function voice(ep) {
  const names = Object.values(ep.roles || {}),
    tone = (role) =>
      !ep.roles
        ? 0
        : names.includes("林")
          ? ep.roles[role] === "林"
            ? 0
            : OTHER_TONE
          : role === "A"
            ? 0
            : OTHER_TONE;
  const all = [
    ...ep.lines.map(([role, ja, zh], i) => ({
      id: `V${ep.id}-${i}`,
      kind: "line",
      role: ep.roles?.[role] || "",
      tone: tone(role),
      ja,
      zh,
    })),
    ...ep.swap.map(([ja, zh], i) => ({
      id: `V${ep.id}-s${i}`,
      kind: "swap",
      role: "替換",
      tone: 0,
      ja,
      zh,
    })),
    ...ep.words.map(([ja, zh], i) => ({
      id: `V${ep.id}-w${i}`,
      kind: "word",
      role: "單字",
      tone: 0,
      ja,
      zh,
    })),
    ...ep.more.map(([ja, zh, tip], i) => ({
      id: `V${ep.id}-m${i}`,
      kind: "more",
      role: "加碼",
      tone: 0,
      ja,
      zh,
      tip,
    })),
  ];
  for (const l of all) {
    l.say = speakable(l.ja);
    const rd = readings[l.id],
      ok = rd?.say === l.say && (rd.v ?? 0) === l.tone;
    l.text = F.plain(l.ja);
    l.kana = ok ? rd.r : "";
    l.dur = ok ? rd.d : Math.max(1, [...l.say].length * 0.14 + 0.4);
  }
  return all;
}

// ───────── 語音提示（cue）─────────
// 每個 cue：t＝zh 中文旁白｜ja 日語片段｜line 示範音｜count 倒數
//   dur 秒數、pause 之後的停頓、show 字幕（同一句旁白拆成中日多段時共用一行字幕）
function cueKit(ep, all) {
  const jp = JP;
  const isJa = (s) => {
    const p = F.plain(s).replace(/[？?！!。、]+$/, "");
    return (
      KANA.test(s) ||
      (/^[\u4e00-\u9fff々〇0-9０-９]+$/.test(p) && jp.includes(p))
    );
  };
  // 夾有假名的中文一律拆成中日兩種語音
  const zh = (text, o = {}) => {
    if (KANA.test(F.plain(text))) return talk(text, o);
    const say = sayZh(text);
    if (!say) return [];
    const id = zhId(say);
    return [
      {
        t: "zh",
        text: F.plain(text),
        say,
        id,
        dur: cueTimes[id] ?? r1([...say].length * 0.23 + 0.5),
        pause: 0.25,
        ...o,
      },
    ];
  };
  const ja = (text, o = {}) => {
    const say = sayJa(text);
    if (!say || !(KANA.test(say) || /[一-鿿]/.test(say))) return [];
    const id = jaId(say);
    return [
      {
        t: "ja",
        text: F.plain(text),
        say,
        id,
        dur: cueTimes[id] ?? r1([...say].length * 0.14 + 0.4),
        pause: 0.3,
        ...o,
      },
    ];
  };
  const line = (l, o = {}) => [
    {
      t: "line",
      id: l.id,
      text: l.text,
      dur: r1(l.dur / (o.rate || 1)),
      pause: 0.6,
      subs: true,
      ...o,
    },
  ];
  // 旁白裡的日語必須放在「」中；「」裡有假名（或是本集出現過的日語漢字詞）就改用日語語音
  const talk = (text, o = {}) => {
    const { show: s0, ...rest } = o,
      show = s0 ?? F.plain(text),
      out = [];
    for (const part of F.plain(text).split(/(「[^」]*」)/)) {
      if (!part) continue;
      const inner = part.startsWith("「") ? part.slice(1, -1) : "";
      if (inner && isJa(inner))
        out.push(...ja(inner, { show, ...rest, pause: 0.2 }));
      else if (inner) out.push(...zh(part, { show, ...rest, pause: 0.15 }));
      else
        for (const x of splitMixed(part))
          out.push(
            ...(x.lang === "ja"
              ? ja(x.s, { show, ...rest, pause: 0.15 })
              : zh(x.s, { show, ...rest, pause: 0.15 })),
          );
    }
    if (out.length) out.at(-1).pause = 0.3;
    return out;
  };
  // 圖表格子：中日混寫時拆開念
  const cell = (text) => {
    const out = [];
    for (const tok of F.plain(String(text))
      .split(/\s*(?:→|／|\/|・|＋|＝|≈|　|\s)\s*/)
      .filter(Boolean)) {
      const lang = isJa(tok) ? "ja" : "zh",
        last = out.at(-1);
      if (last?.lang === lang) last.s += "、" + tok;
      else out.push({ lang, s: tok });
    }
    return out.flatMap((x) => (x.lang === "ja" ? ja(x.s) : zh(x.s)));
  };
  return { zh, ja, line, talk, cell, isJa };
}

// 圖表的口語版：不看畫面也知道圖上寫什麼
function chartCues(g, ep, K) {
  const { zh, ja, talk, cell } = K,
    title = talk(F.chartTitle(g));
  switch (g.type) {
    case "vowel":
      return talk(
        "舌位圖：「い」和「う」舌頭最高；「え」和「お」在中間；「あ」嘴巴張最大。「い」嘴角往兩邊拉，「う」嘴唇放鬆、不要嘟嘴。",
      );
    case "kana":
      return [
        ...zh(
          g.script === "kata"
            ? "片假名表，一行一行念："
            : "平假名表，一行一行念：",
        ),
        ...g.rows.flatMap((n) =>
          ja(
            [...(g.script === "kata" ? F.kata(F.HIRA[n]) : F.HIRA[n])]
              .filter((ch) => ch !== "・")
              .join("、"),
            { pause: 0.5 },
          ),
        ),
      ];
    case "shape":
      return talk(
        "容易搞混的片假名，看最後一筆：「シ」的點在左邊上下排，最後一筆由下往上挑；「ツ」的點在上面左右排，最後一筆由上往下撇。「ソ」往下撇，「ン」往上挑。",
      );
    case "kosoa":
      return talk(
        "「これ」「この」：東西靠近說話的人；「それ」「その」：靠近聽話的人；「あれ」「あの」：離兩個人都遠；問哪一個，用「どれ」「どの」。",
      );
    case "give":
      return talk(
        "東西往「我」這邊來，用「くれる」；從「我」給出去，用「あげる」；站在「我」的角度說收到，用「もらう」，給的人後面加「に」或「から」。",
      );
    case "map":
      return talk(
        "路線圖：從現在的位置「まっすぐ」直走，到第二個紅綠燈「右に曲がる」，右轉之後，車站就在左邊：「左に駅が見えます」。",
      );
    case "body":
      return [
        ...zh("身體部位："),
        ...[
          ["あたま", "頭"],
          ["め", "眼睛"],
          ["のど", "喉嚨"],
          ["おなか", "肚子"],
          ["て", "手"],
        ].flatMap(([j, z]) => [...ja(j), ...zh(z)]),
        ...talk(
          "哪裡痛，就說部位加「が痛いです」，例如「頭が痛いです」、「のどが痛いです」。",
        ),
      ];
    case "voicing":
      return talk(
        "華語分辨送氣和不送氣，日語分辨有聲和無聲。華語的ㄍ，接近詞中間的「か」；ㄎ，接近詞首的「か」。華語沒有「が」這種有聲音，台語「牛」的開頭比較接近。",
      );
    case "mora":
      return [
        ...title,
        ...g.words.flatMap(([w, m]) => [...ja(w), ...zh(m.length + " 拍")]),
      ];
    case "pitch":
      return [
        ...title,
        ...g.words.flatMap(([w, , lv]) => [
          ...ja(w.split("（")[0] + "が"),
          ...zh(lv.map((x) => (x ? "高" : "低")).join("")),
        ]),
      ];
    case "structure": {
      const names = { N: "名詞", P: "助詞", V: "述語", A: "修飾", X: "連接" };
      return [
        ...title,
        ...ja(g.blocks.map((b) => b[0]).join("")),
        ...g.blocks.flatMap(([b, k]) =>
          k === "X" ? [] : [...ja(b, { pause: 0.15 }), ...zh(names[k])],
        ),
      ];
    }
    case "route":
      return [
        ...title,
        ...g.parts.flatMap(([j, z]) => [...ja(j), ...zh(z)]),
        ...ja(g.parts.map((p) => p[0]).join("")),
      ];
    case "calendar":
      return [
        ...title,
        ...Object.entries(g.marks).flatMap(([d, [mark, txt]]) => [
          ...zh(
            "星期" +
              "一二三四五六日"[d] +
              (mark === "✗" ? "，不行：" : mark === "✓" ? "，可以：" : "："),
          ),
          ...cell(txt),
        ]),
      ];
    case "vocab":
      return [
        ...title,
        ...g.items.flatMap(([w, m]) => {
          const toks = F.plain(m).split(/[・、]/),
            read = toks.find((x) => /^[ぁ-ゖー]+$/.test(x)),
            rest = toks.filter((x) => x !== read).join("、");
          return [...ja(read || w), ...(rest ? cell(rest) : [])];
        }),
      ];
    case "table":
      return [
        ...title,
        ...g.rows.flatMap((row) =>
          row.flatMap((c) => {
            const m = String(c).match(/^([KPC])(\d\d)$/);
            return m ? zh(`見${F.SERIES[m[1]].name}第 ${+m[2]} 集`) : cell(c);
          }),
        ),
      ];
    default:
      return [
        ...title,
        ...(g.steps || g.items || []).flatMap((x) => x.flatMap((c) => cell(c))),
      ];
  }
}

// 每個重點念一句完整例句：重點本身可念就念重點，有〜或［］的骨架就找本集用到它的句子
function example(ep, all, k, i) {
  if (extraEx[ep.id]?.[i]) return { text: extraEx[ep.id][i] };
  const raw = F.plain(k[0]);
  if (!/[〜［]|(^|[^A-Za-z])[XYAB]([^A-Za-z]|$)/.test(raw))
    return { text: k[0] };
  const parts = raw
    .replace(/［[^］]*］/g, "|")
    .replace(/〜/g, "|")
    .replace(/(^|[^A-Za-z])[XYAB](?=[^A-Za-z]|$)/g, "$1|")
    .split(/[|／/・→、\s]+/)
    .map(norm)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  for (const p of parts) {
    const hit = all.find(
      (l) => (l.kind === "line" || l.kind === "swap") && norm(l.ja).includes(p),
    );
    if (hit) return { line: hit };
  }
  return { text: k[0] };
}

// 腳本範本 v6：純聽也完整。每段都是「中文旁白＋日語示範」的語音提示序列
export function build(ep) {
  const s = ep.id[0],
    kanaMode = s === "K",
    all = voice(ep),
    K = cueKit(ep, all),
    { zh, ja, line, talk } = K,
    kind = (k) => all.filter((l) => l.kind === k),
    lines = kind("line"),
    find = (a) => all.find((l) => norm(l.ja) === norm(a)),
    charts = ep.charts.map((g, i) => ({
      file: `${ep.id}-chart${i + 1}.svg`,
      title: F.chartTitle(g),
      type: g.type,
    })),
    exs = ep.key.map((k, i) => example(ep, all, k, i)),
    exCue = (i, o = {}) =>
      exs[i].line
        ? line(exs[i].line, { pause: 0.4, ...o })
        : ja(exs[i].text, { zh: ep.key[i][1], ...o }),
    who = (l) => (ep.roles && l.role ? l.role + "：" : ""),
    flat = order.flat(),
    next = episodes.find(
      (x) => x.id === flat[(flat.indexOf(ep.id) + 1) % flat.length],
    ),
    seg = [],
    add = (k, name, visual, cues, o = {}) =>
      seg.push({ k, name, visual, cues: cues.flat(Infinity), ...o });

  add("hook", "今天的任務", "thumb", [
    zh(`${F.SERIES[s].name}第 ${+ep.id.slice(1)} 集：${ep.title}。`),
    talk(ep.hook),
    zh("通勤時只聽就好。開車請專心看路，不必跟讀或作答。"),
  ]);
  add("goal", "本集目標", "thumb", [
    zh(`這一集學 ${ep.key.length} 件事。`),
    ep.key.map((k, i) => [zh(`第${"一二三"[i]}，${k[1]}：`), exCue(i)]),
  ]);
  add("blind", "盲聽挑戰", "scene", [
    kanaMode
      ? zh("先別看字，只用耳朵聽，猜猜每個詞是什麼意思。")
      : zh(
          `先聽一段對話。場景是：${ep.title.split("：")[0]}。說話的是${Object.values(ep.roles || {}).join("和")}。`,
        ),
    lines.map((l) => line(l, { subs: false, pause: 0.8 })),
  ]);
  add("read", "逐句精讀", "scene", [
    zh(
      kanaMode
        ? "現在一個詞一個詞聽。先聽日語，再聽中文，最後留一點時間回想發音。"
        : "現在一句一句來。每句先聽日語，再聽中文意思，然後再聽一次，留意剛才沒聽清楚的部分。",
    ),
    lines.map((l) => [
      line(l, { pause: 0.4 }),
      talk(who(l) + l.zh, { sub: l.id }),
      line(l, { pause: Math.max(1.2, r1(l.dur + 0.3)) }),
    ]),
  ]);
  ep.key.forEach((k, i) =>
    add(
      "key",
      `重點 ${i + 1}：${k[1]}`,
      i < charts.length ? charts[i].file : `${ep.id}-key${i + 1}.svg`,
      [
        zh(end(`重點${"一二三"[i]}：${k[1]}`)),
        exCue(i),
        talk(k[2]),
        i < ep.charts.length
          ? [chartCues(ep.charts[i], ep, K)]
              .flat(Infinity)
              .map((c) => ({ ...c, diagram: true }))
          : [],
        zh("再聽一次："),
        exCue(i, { pause: 1 }),
      ],
      { big: F.plain(k[0]) },
    ),
  );
  add("swap", kanaMode ? "辨音配對" : "替換練習", charts.at(-1).file, [
    zh(
      kanaMode
        ? "辨音配對：這幾個詞聲音很像，仔細聽差在哪裡。"
        : "替換練習：骨架不變，換一塊積木，就是一句新的話。",
    ),
    ep.charts.slice(ep.key.length).map((g) => chartCues(g, ep, K)),
    kind("swap").map((l) => [
      line(l, { pause: 0.4 }),
      talk(l.zh, { sub: l.id }),
      line(l, { pause: Math.max(1.2, r1(l.dur + 0.3)) }),
    ]),
  ]);
  add("words", "本集單字", `${ep.id}-words.svg`, [
    zh("本集單字。每個字先聽日語，再聽中文，然後跟著念一次。"),
    kind("word").map((l) => [
      line(l, { pause: 0.3 }),
      talk(l.zh, { sub: l.id }),
      line(l, { pause: Math.max(1, r1(l.dur + 0.3)) }),
    ]),
  ]);
  add("more", "實用加碼", `${ep.id}-more.svg`, [
    zh("實用加碼：再多學四句，這個情境一定用得到。"),
    kind("more").map((l) => [
      line(l, { pause: 0.4 }),
      talk(l.zh, { sub: l.id }),
      talk(l.tip, { show: l.tip }),
      line(l, { pause: Math.max(1.2, r1(l.dur + 0.3)) }),
    ]),
  ]);
  const right = find(ep.trap[1]);
  add("trap", "中文母語者陷阱", `${ep.id}-trap.svg`, [
    zh("中文母語者陷阱。"),
    talk("常見錯誤：" + ep.trap[0]),
    zh("正確說法："),
    right ? line(right) : ja(ep.trap[1]),
    talk(ep.trap[2]),
    zh("再說一次："),
    right ? line(right, { pause: 1.2 }) : ja(ep.trap[1], { pause: 1.2 }),
  ]);
  const [question, focus, answer] = listening[ep.id];
  const space = (l) => r1(Math.min(7, Math.max(3, l.dur * 1.25 + 1.5)));
  const prompt = (l) => {
    const meaning = l.zh.replace(/（[^）]*）/g, "").trim() || l.zh;
    const cues = talk(meaning);
    cues.at(-1).pause = space(l);
    return [cues, line(l, { pause: r1(l.dur + 0.9) })];
  };
  // 同一組素材分三種聽法：意義回想、角色接話、帶問題聽完整段落。
  const vocabulary = kind("word"),
    alternatives = kind("swap"),
    extras = kind("more");
  add("recall", "聽中文，想日語", ep.id + "-words.svg", [
    zh(
      "剛才從日語聽意思，現在反過來。先聽中文，在心裡想想日語怎麼說。停一下，就會聽到示範。",
    ),
    [2, 0, 4, 1, 3].map((i) => prompt(vocabulary[i])),
    zh(
      kanaMode
        ? "接著換三個詞。留意每個音占幾拍。"
        : "把剛才練過的句子換個順序。留意替換的部分。",
    ),
    [1, 2, 0].map((i) => prompt(alternatives[i])),
  ]);
  const partner = lines.some((l) => l.role === "林") ? "林" : ep.roles?.B;
  add("turn", kanaMode ? "打散詞序，聽音辨義" : "換位接話", "scene", [
    kanaMode
      ? [
          zh(
            "現在打散順序。先聽一個詞，回想意思。聽到中文後，再聽一次原音，留意每一拍。",
          ),
          [7, 1, 4, 0, 8, 3, 6, 9, 2, 5].map((i) => {
            const l = lines[i];
            return [
              line(l, { subs: false, pause: 2.5 }),
              talk(l.zh.replace(/（[^）]*）/g, "")),
              line(l, { pause: 1.4 }),
            ];
          }),
        ]
      : [
          zh(
            "現在換位聽對話。把自己想成" +
              partner +
              "。對方說日語，輪到你時會先聽到中文提示，再聽日語示範。",
          ),
          lines.map((l) =>
            l.role === partner ? prompt(l) : line(l, { pause: 1.1 }),
          ),
        ],
    zh("離開剛才的順序，再聽四個實用說法。先聽中文，接著核對日語。"),
    [2, 0, 3, 1].map((i) => prompt(extras[i])),
  ]);
  add("focus", "帶著問題重聽", "scene", [
    zh(
      kanaMode
        ? "最後再聽一遍這組詞。這次只留意一件事。"
        : "再聽一次完整對話。這次只抓一個重點。",
    ),
    zh(question, { pause: 1.3 }),
    lines.map((l, i) =>
      line(l, {
        subs: false,
        pause: i === lines.length - 1 ? 3.5 : kanaMode ? 1.2 : 0.65,
      }),
    ),
    zh(answer, { pause: 0.7 }),
    line(lines[focus], { pause: 2 }),
  ]);
  add("quiz", "聽提示，核對答案", ep.id + "-quiz.svg", [
    zh("接下來有三個提示。聽完中文，稍等一下就會聽到日語。只聽答案也可以。"),
    ep.quiz.map(([q, a], i) => {
      const l = find(a);
      return [
        zh(`第${"一二三"[i]}題：${q}`, { quiz: q }),
        { t: "count", text: q, dur: l ? space(l) : 4, pause: 0.3 },
        l
          ? line(l, { pause: Math.max(1.5, r1(l.dur + 0.5)) })
          : ja(a, { pause: 2 }),
      ];
    }),
  ]);
  add("shadow", "雙速跟讀", "scene", [
    zh("現在聽兩種速度。慢速先聽清每個音，原速再聽整句的節奏。"),
    lines.map((l) => line(l, { rate: 0.8, pause: 0.7 })),
    zh("原速："),
    lines.map((l) => line(l, { pause: 0.7 })),
  ]);
  if (ep.culture)
    add("culture", "文化小筆記", "scene", [
      zh("文化小筆記。"),
      talk(ep.culture),
    ]);
  add("recap", "本集總複習", "thumb", [
    zh("本集總複習。"),
    ep.key.map((k, i) => [exCue(i, { pause: 0.3 }), zh(k[1])]),
    zh("還有五個單字："),
    kind("word").map((l) => [
      line(l, { pause: 0.2 }),
      talk(l.zh, { sub: l.id }),
    ]),
  ]);
  add("cta", "本集結束", "thumb", [
    zh(
      "今天就聽到這裡。等到方便練習的時候，再挑一句自己最想用的話，試著說說看。",
    ),
    talk(
      ep.id === "C30"
        ? "這是最後一集。謝謝你一路聽到這裡。"
        : `下一集：${next.title}。我們下次見！`,
    ),
  ]);

  // 初學者先建立音形連結，會話先聽情境，再補充詞彙與結構。
  const sequence = (
    kanaMode
      ? "hook goal key blind read swap words trap recall more shadow turn quiz culture focus recap cta"
      : s === "P"
        ? "hook goal blind key read swap trap words more recall shadow turn quiz culture focus recap cta"
        : "hook blind goal words read key swap trap recall more shadow turn quiz culture focus recap cta"
  ).split(" ");
  seg.sort((a, b) => sequence.indexOf(a.k) - sequence.indexOf(b.k));
  // 排時間：每段開頭留 0.6 秒，結尾留 0.8 秒；YouTube 章節至少 10 秒
  let at = 0;
  for (const x of seg) {
    x.at = r1(at);
    let t = 0.6;
    for (const c of x.cues) {
      c.at = r1(at + t);
      t += c.dur + c.pause;
    }
    x.sec = r1(Math.max(10, t + 0.8));
    at += x.sec;
  }
  return { ...ep, charts, all, seg, total: Math.ceil(at), s };
}

// 品質關卡：任何一條不過，編譯就失敗
export function check(list) {
  assert.equal(list.filter((e) => e.s === "K").length, 5, "五十音 5 集");
  assert.equal(list.filter((e) => e.s === "P").length, 10, "句型 10 集");
  assert.equal(list.filter((e) => e.s === "C").length, 30, "會話 30 集");
  assert.equal(new Set(list.map((e) => e.id)).size, 45);
  assert.deepEqual(
    order.flat().toSorted(),
    list.map((e) => e.id).toSorted(),
    "上片順序涵蓋全部 45 集",
  );
  for (const e of list) {
    const m = e.id + " ";
    assert(
      e.key.length >= 1 && e.key.length <= 3,
      m + "新句型最多 3 個（認知負荷）",
    );
    assert(e.lines.length >= 6 && e.lines.length <= 10, m + "台詞 6–10 句");
    assert.equal(e.swap.length, 3, m + "替換 3 句");
    assert.equal(e.words.length, 5, m + "本集單字 5 個");
    assert.equal(e.more.length, 4, m + "實用加碼 4 句");
    assert.equal(e.quiz.length, 3, m + "測驗 3 題");
    assert(e.charts.length >= 1, m + "至少一張圖表");
    for (const [, a] of e.quiz)
      assert(
        e.all.some((l) => norm(l.ja).includes(norm(a))),
        m + "測驗答案必須在本集教過：" + a,
      );
    for (const l of e.all)
      assert(F.plain(l.ja).length <= 40, m + "單句 40 字內：" + l.ja);
    const seen = new Set();
    for (const l of e.all) {
      assert(!seen.has(norm(l.ja)), m + "示範句重複：" + l.ja);
      seen.add(norm(l.ja));
    }
    for (const x of e.seg) {
      assert(x.sec >= 10, m + "YouTube 章節至少 10 秒");
      assert(x.cues.length, m + x.name + " 沒有語音");
    }
    assert(
      e.total >= 300 && e.total <= 1200,
      m + "片長 5–20 分鐘，目前 " + e.total,
    );
    if (e.id[0] === "C") assert(e.arc, m + "季別");
  }
}

const mmss = (x) => fmt(x);
export function youtube(e) {
  const S = F.SERIES[e.s],
    title = `${e.title}｜日語${S.name} ${e.id}`.slice(0, 100);
  const desc = [
    e.hook,
    "通勤可全程純聽。開車時請專心看路，不必操作或作答。",
    "",
    "全程中文講解＋日語示範：不看畫面、只用聽的，也能學完整集。",
    "",
    "▍本集重點",
    ...e.key.map((k) => `・${F.plain(k[0])}：${k[1]}`),
    "",
    "▍本集單字",
    ...e.words.map(([j, z]) => `・${F.plain(j)}　${z}`),
    "",
    "▍實用加碼",
    ...e.more.map(([j, z]) => `・${F.plain(j)}　${z}`),
    "",
    "▍章節",
    ...e.seg.map((x) => `${mmss(x.at)} ${x.name}`),
    "",
    `▍跟讀練習與複習（免費、可離線）：${SITE}#video/${e.id}`,
    "▍系列：JPN 東京日語散步｜五十音 5 集・常用句型 10 集・日常會話 30 集",
    "",
    "示範日語由 Open JTalk 與 HTS Voice Mei 合成（© 2009–2013 Nagoya Institute of Technology, MMDAgent Project Team, CC BY 3.0）。",
    "劇情與人物皆為原創虛構。",
    "",
    `#日語 #日文學習 #${S.short} #${F.plain(e.ja).replace(/[・〜\s]/g, "")}`,
  ].join("\n");
  const tags = [
    "日語",
    "日文",
    "學日文",
    "日語會話",
    "日語初學",
    "日語聽力",
    S.name,
    F.plain(e.ja),
    e.title,
    "JLPT N5",
    "東京",
  ].filter(Boolean);
  return { title, desc, tags, list: S.name };
}
// 平鋪的語音提示（含字幕資訊），字幕與算圖共用
export function timeline(e) {
  const by = Object.fromEntries(e.all.map((l) => [l.id, l]));
  return e.seg.flatMap((x) =>
    x.cues.map((c) => ({
      ...c,
      seg: x,
      end: r1(c.at + c.dur + c.pause),
      line: c.t === "line" ? by[c.id] : c.sub ? by[c.sub] : undefined,
    })),
  );
}
// 字幕三軌：ja 日語、zh 中文、all 日中對照（日語＋讀音＋中文，等同舊版燒在畫面上的字幕）
export function srt(e, lang) {
  const out = [];
  const seen = new Set();
  for (const c of timeline(e)) {
    const key = c.seg.at + "-" + c.id;
    const guess =
      c.t === "line" &&
      ["read", "swap", "words", "more"].includes(c.seg.k) &&
      !seen.has(key);
    const hide =
      guess || (c.seg.k === "shadow" && c.t === "line" && c.rate !== 0.8);
    if (c.t === "line") seen.add(key);
    let text = "";
    if (lang === "all") {
      const l = c.line;
      if (c.t === "line" && c.subs === false)
        text = ""; // 盲聽：畫面已有 🎧 提示
      else if (l && (c.t === "line" || c.sub))
        text = [
          (l.role && l.kind === "line" ? l.role + "：" : "") + F.plain(l.text),
          !hide && l.kana && l.kana !== F.plain(l.text) ? l.kana : "",
          hide ? "" : l.zh,
        ]
          .filter(Boolean)
          .join("\n");
      else if (c.t === "count") text = c.text + "（想一想）";
      else if (c.t === "ja") text = [c.text, c.zh].filter(Boolean).join("\n");
      else text = c.show || c.text || "";
    } else if (lang === "ja") {
      if (c.t === "line" && c.subs) text = c.line.text;
      else if (c.t === "ja") text = c.text;
    } else if (c.t === "line") text = c.subs && !hide ? c.line.zh : "";
    else if (c.t === "count") text = c.text + "（想一想）";
    else if (c.t === "zh" && c.sub) text = c.line.zh;
    else if (c.t === "zh" || c.t === "ja") text = c.show || c.text;
    if (!text) continue;
    const last = out.at(-1);
    if (last && last.text === text && c.at - last.end < 1) last.end = c.end;
    else out.push({ at: c.at, end: c.end, text });
  }
  return out
    .map(
      (v, i) =>
        `${i + 1}\n${fmt(v.at, true)} --> ${fmt(Math.min(out[i + 1]?.at ?? e.total, Math.max(v.end, v.at + 1)), true)}\n${v.text}\n`,
    )
    .join("\n");
}
const md = (s) => String(s).replace(/\|/g, "／").replace(/\n/g, " ");
const ruby = (s) =>
  md(s.replace(/([一-鿿々〇A-Za-z]+)\{([^}]*)\}/g, "$1（$2）"));
function transcript(e, x) {
  const by = Object.fromEntries(e.all.map((l) => [l.id, l])),
    rows = [];
  let last = "";
  for (const c of x.cues) {
    if (c.show && c.show === last) continue;
    last = c.show || "";
    if (c.t === "line") {
      const l = by[c.id];
      rows.push(
        `- 🎌 ${c.subs === false ? "（字幕關閉）" : ""}${l.role && l.kind === "line" ? md(l.role) + "：" : ""}**${md(l.text)}**${c.rate ? `（${c.rate} 倍速）` : ""}`,
      );
    } else if (c.t === "count") rows.push("- ⏱ 留白後播放示範");
    else if (c.show) rows.push(`- 🗣 ${md(c.show)}`);
    else
      rows.push(c.t === "ja" ? `- 🎌 **${md(c.text)}**` : `- 🗣 ${md(c.text)}`);
  }
  return rows.join("\n");
}
const vis = (e, v) =>
  v === "thumb"
    ? "標題卡"
    : v === "scene"
      ? "情境插圖"
      : v.includes("chart")
        ? "圖表：" + (e.charts.find((x) => x.file === v)?.title || "")
        : v.includes("-key")
          ? "重點卡"
          : v.includes("words")
            ? "單字卡"
            : v.includes("more")
              ? "加碼卡"
              : v.includes("trap")
                ? "陷阱卡（✗／✓）"
                : "聽提示，核對答案卡";
function script(e) {
  const S = F.SERIES[e.s],
    img = (f, alt) => `![${alt}](../../public/video/${f})`;
  return `# ${e.id}｜${e.title}（${F.plain(e.ja)}）

> 系列：${S.name}　·　程度：${e.level}${e.arc ? "　·　季：" + e.arc : ""}　·　片長：約 ${Math.floor(e.total / 60)} 分 ${String(Math.round(e.total % 60)).padStart(2, "0")} 秒　·　腳本範本 v6（純聽也完整）
> 練習頁：[${SITE}#video/${e.id}](${SITE}#video/${e.id})　·　YouTube：上傳後填入 \`scripts/videos/youtube.json\`

${img(e.id + "-thumb.svg", "縮圖")}

## 1. 本集目標

${e.key.map((k, i) => `${i + 1}. **${ruby(k[0])}**——${k[1]}。${k[2]}`).join("\n")}

**今天的任務**：${e.hook}

## 2. 分鏡總表

| 時間 | 段落 | 畫面 | 長度 |
| --- | --- | --- | --- |
${e.seg.map((x) => `| ${mmss(x.at)} | ${x.name} | ${{ blind: "遮字聽辨", recall: "反向提示卡", turn: "接話練習", focus: "聽力問題與解析", goal: "目標與例句", read: "逐句揭示", swap: "替換與跟讀", shadow: "雙速逐句卡", culture: "文化筆記", recap: "逐項回顧" }[x.k] || vis(e, x.visual)} | ${Math.round(x.sec)} 秒 |`).join("\n")}

${img(e.id + "-scene.svg", "情境插圖")}

## 3. 完整逐字稿（🗣 中文旁白　🎌 日語示範）

閉上眼睛只聽聲音，也能拿到下面每一項資訊：翻譯、重點說明、圖表內容、陷阱與答案都會念出來。

${e.seg.map((x) => `### ${mmss(x.at)} ${x.name}\n\n${transcript(e, x)}`).join("\n\n")}

## 4. 台詞、單字與加碼句

| # | 類別 | 日語 | 發音（Open JTalk 自動標注，待審訂） | 中文 | 音檔 |
| --- | --- | --- | --- | --- | --- |
${e.all.map((l, i) => `| ${i + 1} | ${md(l.role || "台詞")} | ${ruby(l.ja)} | ${l.kana || "（待產生）"} | ${md(l.zh)}${l.tip ? "。" + md(l.tip) : ""} | \`${l.id}\` |`).join("\n")}

## 5. 圖表與插圖

${e.charts.map((c) => img(c.file, c.title)).join("\n\n")}

${img(e.id + "-words.svg", "本集單字")}

${img(e.id + "-more.svg", "實用加碼")}

${img(e.id + "-trap.svg", "中文母語者陷阱")}

- **陷阱**：${md(e.trap[0])} → **正確**：${ruby(e.trap[1])}。${md(e.trap[2])}

## 6. 聽提示，核對答案

${e.quiz.map(([q, a], i) => `${i + 1}. ${md(q)}　→　**${md(F.plain(a))}**`).join("\n")}

${e.culture ? `## 7. 文化小筆記\n\n${md(e.culture)}\n` : ""}
## 8. 製作備註

- 畫面 16:9、1280×720；字幕不燒進畫面，封裝成 MP4 內三軌可開關字幕（日中對照／中文／日本語），逐句教材直接放在畫面上。
- 盲聽段不顯示字幕；精讀時提供中文翻譯，重聽時保留連續的日語對話。
- 對話中林以外的角色音高降 3 個半音，並在中文翻譯前念出角色名稱。
- 草稿旁白為 Windows 台灣語音（${ZH.voice}）；正式版可由中文講者依第 3 節逐字稿錄製。日語示範定稿前請東京方言母語者審聽，換真人錄音時沿用相同音檔 ID。
- 本集連動 App 卡片：${e.cards.length ? e.cards.map((c) => "`" + c + "`").join("、") : "無（以本頁音檔練習）"}。

${img(e.id + "-runtime.svg", "節奏表")}
`;
}

export function compile() {
  const yt = json("scripts/videos/youtube.json");
  const list = episodes.map(build);
  check(list);
  for (const d of ["public/video", DOC]) fs.mkdirSync(d, { recursive: true });
  const write = (f, s) =>
    (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== s) &&
    fs.writeFileSync(f, s);
  for (const e of list) {
    const raw = episodes.find((x) => x.id === e.id);
    write(`public/video/${e.id}-thumb.svg`, F.thumb(raw));
    write(`public/video/${e.id}-scene.svg`, F.scene(raw));
    raw.charts.forEach((g, i) =>
      write(`public/video/${e.charts[i].file}`, F.chart(g, raw)),
    );
    raw.key.forEach((_, i) =>
      write(`public/video/${e.id}-key${i + 1}.svg`, F.keyCard(raw, i)),
    );
    write(`public/video/${e.id}-words.svg`, F.wordsCard(raw));
    write(`public/video/${e.id}-more.svg`, F.moreCard(raw));
    write(`public/video/${e.id}-trap.svg`, F.trapCard(raw));
    write(`public/video/${e.id}-quiz.svg`, F.quizCard(raw));
    write(`public/video/${e.id}-runtime.svg`, F.runtimeChart(raw, e.seg));
    write(`${DOC}/${e.id}.md`, script(e));
    // App 分鏡頁：只在打開該集時才下載
    write(
      `public/video/${e.id}.json`,
      JSON.stringify({
        id: e.id,
        seg: e.seg.map(({ k, name, sec, at, visual, big, cues }) => ({
          k,
          name,
          sec,
          at,
          visual,
          big: big || "",
          cues: cues.map((c) => ({
            t: c.t,
            text: c.text,
            ...(c.t === "ja" || c.t === "zh" ? { say: c.say } : {}),
            ...(c.id ? { id: c.id } : {}),
            dur: c.dur,
            pause: c.pause,
            ...(c.show ? { show: c.show } : {}),
            ...(c.sub ? { sub: c.sub } : {}),
            ...(c.subs === false ? { subs: false } : {}),
            ...(c.rate ? { rate: c.rate } : {}),
          })),
        })),
      }),
    );
  }
  const ordered = order.flat().map((id) => list.find((e) => e.id === id));
  write("public/video/roadmap.svg", F.roadmap(order, list));
  write(DOC + "/README.md", readme(list));
  write(
    "public/video/runtimes.svg",
    F.runtimes(
      ordered,
      ordered.map((e) => e.total),
    ),
  );
  fs.writeFileSync(
    "src/videos.json",
    JSON.stringify({
      order,
      series: F.SERIES,
      episodes: list.map((e) => ({
        id: e.id,
        title: e.title,
        ja: F.plain(e.ja),
        level: e.level,
        arc: e.arc || "",
        hook: e.hook,
        total: e.total,
        key: e.key.map((k) => [F.plain(k[0]), k[1], k[2]]),
        trap: e.trap.map(F.plain),
        culture: e.culture || "",
        cards: e.cards,
        youtube: yt[e.id] || "",
        charts: e.charts,
        lines: e.all.map((l) => ({
          id: l.id,
          kind: l.kind,
          role: l.role,
          ja: l.text,
          say: l.say,
          tone: l.tone,
          kana: l.kana,
          zh: l.zh,
          tip: l.tip || "",
          dur: l.dur,
        })),
      })),
    }),
  );
  return list;
}

const dur = (s) =>
  `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
export function readme(list) {
  const S = F.SERIES,
    week = Object.fromEntries(
      order.flatMap((w, i) => w.map((id) => [id, i + 1])),
    ),
    sum = (k) => list.filter((e) => e.s === k).reduce((n, e) => n + e.total, 0),
    count = (k) =>
      list.reduce(
        (n, e) =>
          n +
          e.seg.reduce((m, x) => m + x.cues.filter((c) => c.t === k).length, 0),
        0,
      ),
    table = (k) =>
      `| 集 | 標題 | 日語 | 程度 | ${k === "C" ? "季 | " : ""}片長 | 上片週 | 腳本 |\n| --- | --- | --- | --- | ${k === "C" ? "--- | " : ""}--- | --- | --- |\n` +
      list
        .filter((e) => e.s === k)
        .map(
          (e) =>
            `| ${e.id} | ${e.title} | ${F.plain(e.ja)} | ${e.level} | ${k === "C" ? e.arc + " | " : ""}${dur(e.total)} | 第 ${week[e.id]} 週 | [腳本](${e.id}.md) |`,
        )
        .join("\n");
  return `# JPN 影音課程系列：總規劃（Series Bible）

> 規劃 plan-v0.5.1　·　共 45 集：發音五十音 5 集、常用句型 10 集、日常會話情境 30 集　·　總片長約 ${Math.round(list.reduce((n, e) => n + e.total, 0) / 60)} 分鐘　·　腳本範本 v6（純聽也完整）
> 本資料夾由 \`scripts/videos/\` 自動產生，請改資料檔再執行 \`npm test\`，不要直接改這裡的 Markdown。

![15 週上片路線](../../public/video/roadmap.svg)

## 1. 定位

- **觀眾**：零基礎到 A2 的繁體中文使用者，以赴日旅遊、留學、打工度假、移居者為主（對應 JPN.MD 0.5 首發客群）。
- **承諾**：每集只教 1–3 個句型，看完立刻能在一個真實情境中開口；**通勤、做家事時只用聽的，也能學完整集**。
- **和網站的關係**：影片負責「第一次接觸＋示範」，網站負責「複習＋產出」。每集說明欄提供 \`#video/集數\`，該頁可逐段播放分鏡、聽每個單字與加碼句、跟讀錄音、把連動卡片加入 FSRS 複習。
- **發布**：MP4 只在本機產生（\`videos/\`），不進 GitHub；上傳 YouTube 後把影片 ID 填進 \`scripts/videos/youtube.json\`，網站會改用 youtube-nocookie 嵌入播放。

## 2. 三個系列

| 系列 | 集數 | 總片長 | 目標 | 主視覺 |
| --- | --- | --- | --- | --- |
| ${S.K.name} | 5 | ${dur(sum("K"))} | 聽辨與念出全部假名、拍、促音長音與高低音 | 假名分格卡與五十音表、舌位口形圖、拍數方塊、音高折線 |
| ${S.P.name} | 10 | ${dur(sum("P"))} | 以 12 個核心句型為主幹，掌握 A1–A2 必備句型 | 句子積木（名詞／助詞／述語配色）、變化表 |
| ${S.C.name} | 30 | ${dur(sum("C"))} | 6 季 × 5 集的生活情境，從入境到道別 | 角色插畫、對話流程圖、禮貌階梯、單字卡 |

全系列共有 ${count("zh")} 段中文旁白、${count("line") + count("ja")} 段日語示範；每集另有 5 個單字與 4 句實用加碼，合計 ${list.length * 5} 個單字、${list.length * 4} 句加碼句。

![45 集片長](../../public/video/runtimes.svg)

## 3. 腳本範本 v6 與迭代紀錄

每集 ${list[0].seg.length} 段，每一段都是「中文旁白＋日語示範」的語音提示序列。段落長度由每段語音的實際秒數累加，所以片長與章節時間可以直接貼到 YouTube。

各系列採用不同次序。下表按首集的時間軸產生，其他各集以各自的分鏡表為準。

| 系列 | 學習次序 |
| --- | --- |
${["K", "P", "C"].map((k) => "| " + S[k].name + " | " + [...new Set(list.find((e) => e.s === k).seg.map((x) => (x.k === "key" ? "分解重點" : x.name)))].join(" → ") + " |").join("\n")}

盲聽只顯示角色和進度。精讀先聽日語並猜意思，再看中文，最後跟著念。跟讀第一輪以 0.8 倍速示範，第二輪回到原速並收起中文提示。測驗依答案長度留白，再播放示範。參考來源與設計取捨見[改版筆記](../video-study.md)。

**迭代紀錄**

| 版本 | 做法 | 發現的問題 | 下一版的修正 |
| --- | --- | --- | --- |
| v1 | 傳統課堂式：講解 → 例句 → 練習，字幕全程開啟 | 前 60 秒都是講解；觀眾只「看懂」沒有「聽懂」；一集塞 6–8 個句型 | v2：盲聽移到第 3 段，句型上限 3 個 |
| v2 | 聲音先行＋句型上限 | 練習只有跟讀、沒有提取；測驗題常考沒教過的句子 | v3：加入限時應答與陷阱卡，答案必須出自本集 |
| v3 | 11 段固定範本＋自動品質關卡 | **不看螢幕就漏資訊**：中文翻譯、重點說明、圖表、陷阱與題目只在畫面上；兩個角色同一個聲音；內容只夠「會這一句」 | v4：全部改成語音提示，旁白念出所有畫面資訊；角色分音高；加入單字、加碼句與總複習 |
| v4 | 純聽也完整＋單字＋實用加碼 | 盲聽插圖透露台詞，精讀缺少逐句畫面 | 分開聽、看與開口練習 |
| v5 | 分系列安排次序，逐句教材搭配旅行插畫 | 尚待真人錄音與觀眾數據 | 上片後依第 7 節指標調整（列為假設，不當事實） |

通勤版 v6 新增中文反向回想、換位接話、聽力問題與解析。開車時只需聆聽，不必操作或作答。

**自動品質關卡**（\`npm test\` 會檢查，任何一條不過就無法建置）：

1. 每集新句型 1–3 個；台詞 6–10 句；替換 3 句；單字 5 個；加碼 4 句；測驗 3 題；示範句不重複。
2. 測驗答案必須出現在本集示範句中（不考沒教過的東西）。
3. 旁白裡的日語自動改用日語語音：假名一定是日語，緊貼假名的漢字要和全系列日語語料吻合才算日語；判斷不了的寫成「」引號。
4. 每句日語 40 字以內；每個章節至少 10 秒（YouTube 章節規則）；每段都要有語音；片長 5–20 分鐘。
5. 每集至少一張圖表；所有連動卡片 ID 都存在於句庫；45 集都排進上片順序；每個示範句都有音檔與發音。

## 4. 視覺與聲音規格

- **畫布**：全部插圖、圖表、單字卡、加碼卡與縮圖都是 1280×720 SVG（\`public/video/\`），可直接當影片畫面；\`npm run render\` 另外轉成 PNG 縮圖。
- **配色**：${S.K.name} 朱紅 \`${S.K.color}\`、${S.P.name} 深綠 \`${S.P.color}\`、${S.C.name} 藍 \`${S.C.color}\`；文字 \`#193c40\`、底色 \`#faf9f4\`，與網站一致。
- **句子積木**：名詞淺綠、助詞紅框、述語深色、修飾黃色。
- **角色**：主角「林（リン）」固定穿青綠色上衣，來自台灣；人物與店名全部原創虛構。
- **聲音**：中文旁白為 Windows 內建台灣語音（${ZH.voice}，離線合成）；日語示範為 Open JTalk＋HTS Voice Mei，對話中另一個角色降 3 個半音。最終混音的響度目標是 −16 LUFS，另留出 AAC 壓縮的峰值餘裕。
- **字幕**：不燒進畫面，以可開關的字幕軌封裝在 MP4 裡：「日中對照」（日語、讀音、中文，預設開啟）、「中文」、「日本語」三軌；盲聽台詞不顯示字幕。畫面已有教材，建議跟讀時關閉字幕。

## 5. 製作流程

1. **改腳本**：只改 \`scripts/videos/*.mjs\` 的資料（單字與加碼句在 \`extra.mjs\`），執行 \`npm test\` 重新產生插圖與腳本並跑品質關卡（字幕與 YouTube 說明在算圖時直接封裝進 MP4）。
2. **示範音**：\`python scripts/voice.py\` 以 Open JTalk 產生缺少的 \`public/audio/V*.mp3\`，同時寫入讀音與秒數（\`scripts/videos/readings.json\`）。
3. **旁白與日語片段**：\`npm run speech\` 合成中文旁白與圖表裡的日語片段到 \`scripts/.cache/videos/audio/\`（不進 Git），秒數寫進 \`scripts/videos/cues.json\`，時間軸跟著更新。
4. **草稿影片**：\`npm run render -- C01\`（不加參數則全部）逐格算圖、混音並輸出完整的 \`videos/C01 集名.mp4\`：三軌字幕、YouTube 標題與說明（含章節、單字、加碼句、標籤）、MP4 章節與縮圖封面都封裝在同一個檔案裡，\`videos/\` 存放 45 支 MP4 與輕量播放清單，不進 Git。只改字幕或說明時用 \`npm run render -- --pack\` 重新封裝，不必重算畫面。
5. **審訂**：日語示範交給東京方言母語者審聽；想換真人中文旁白時，依各集腳本第 3 節逐字稿錄製。
6. **上傳 YouTube**：上傳 MP4 後，標題、說明、標籤可從檔案內容複製（檔案內容：\`ffprobe 檔名\`）。YouTube 不會讀取 MP4 內嵌的字幕軌，需要 YouTube 字幕時用 \`npm run render -- --srt C01\` 從 MP4 取出 SRT 上傳。
7. **連回網站**：把影片 ID 寫進 \`scripts/videos/youtube.json\`（例如 \`{"C01": "影片ID"}\`），推送後網站自動改為嵌入播放。

## 6. YouTube 發布規格

- **播放清單**：三個系列各一個清單，另建「15 週完整路線」清單依第 1 週到第 15 週排序；因為純聽也完整，可另建「通勤聽力」清單。
- **節奏**：每週 3 集（建議週一、三、五），15 週上完；第 1–2 週先上完五十音。
- **章節**：說明欄的章節時間由範本自動產生，第一個章節固定 00:00。
- **授權標示**：示範音使用 HTS Voice Mei（CC BY 3.0），說明欄已自動附上出處。
- **兒童設定**：本系列對象為一般觀眾，上傳時選「不是為兒童打造」。

## 7. 成效指標（皆為待驗證假設）

| 指標 | 初始目標 | 用途 |
| --- | --- | --- |
| 30 秒留存率 | 先觀察前 6 集，再訂基準 | 驗證「開場鉤子＋盲聽」是否比講解開場更留得住人 |
| 平均觀看比例 | 先觀察 | v4 片長變長；若加碼或總複習段大量跳出，再縮短 |
| 背景播放比例 | 先觀察 | 驗證「純聽也完整」是否帶來通勤收聽 |
| 說明欄連結點擊 | 先觀察 | 影片 → 網站練習的轉換 |

## 8. 集數總表

### 8.1 ${S.K.name}（5 集）

${table("K")}

### 8.2 ${S.P.name}（10 集）

${table("P")}

### 8.3 ${S.C.name}（30 集）

${table("C")}
`;
}
