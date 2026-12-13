// 單字閃卡語音：每個單字的中文音檔（<ID>-zh.mp3），以及每組 50 字的跟讀 MP3（public/words/T-01.mp3…）
// 跟讀順序：日 → 中 → 日 → 中 → 日 → 中 → 日 → 日（最後兩次日語之間留跟讀時間）
// 中文用 Windows 內建台灣語音（scripts/videos/zh.ps1），日語沿用 public/audio 的單字音檔。
// 用法：npm run words（先執行 python scripts/words.py 產生日語音檔）
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readWav, writeWav, resample, tidy, RATE } from "./videos/wav.mjs";

export const ORDER = ["ja", "zh", "ja", "zh", "ja", "zh", "ja", "ja"];
const VOICE = process.env.ZH_VOICE || "Zhiwei",
  SPEED = 1,
  CACHE = "scripts/.cache/words",
  OUT = "public/words",
  TIMES = "scripts/words-times.json",
  ZHREC = "scripts/words-zh.json";
const { topics } = JSON.parse(fs.readFileSync("src/words.json", "utf8"));
for (const d of [CACHE, OUT]) fs.mkdirSync(d, { recursive: true });
const sha = (s) => createHash("sha1").update(s).digest("hex").slice(0, 12);
const zhSay = (s) => s.replace(/[；;／]/g, "，").replace(/[（）()]/g, "，");
const zhFile = (text) =>
  `${CACHE}/zh-${sha(VOICE + "|" + SPEED + "|" + text)}.wav`;
const num = "一二三四五六七八九十";
const intro = (t, i) =>
  `第${num[i]}組：${t.name}，共五十個。每個詞先聽日語、再聽中文，重複三次，最後日語再說兩次，請跟著唸。`;
const outro = (t, i) => `第${num[i]}組，${t.name}，結束。`;

// 1. 合成缺少的中文
const texts = new Set();
topics.forEach((t, i) => {
  texts.add(intro(t, i));
  texts.add(outro(t, i));
  for (const w of t.words) texts.add(zhSay(w.zh));
});
const todo = [...texts]
  .filter((x) => !fs.existsSync(zhFile(x)))
  .map((text) => ({ text, out: path.resolve(zhFile(text)) }));
if (todo.length) {
  const list = path.resolve(`${CACHE}/zh-list.json`);
  fs.writeFileSync(list, JSON.stringify(todo));
  console.log(`合成中文 ${todo.length} 段（${VOICE}）…`);
  execFileSync(
    "powershell",
    [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-File",
      path.resolve("scripts/videos/zh.ps1"),
      list,
      VOICE,
      String(SPEED),
    ],
    { stdio: "inherit" },
  );
}
const zhClip = (text) => {
  const { rate, samples } = readWav(zhFile(text));
  return tidy(resample(samples, rate, RATE));
};
const jaClip = (id) => {
  const raw = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      `public/audio/${id}.mp3`,
      "-ar",
      String(RATE),
      "-ac",
      "1",
      "-f",
      "s16le",
      "-",
    ],
    { maxBuffer: 1 << 26 },
  );
  const s = new Float32Array(raw.length / 2);
  for (let i = 0; i < s.length; i++) s[i] = raw.readInt16LE(i * 2) / 32768;
  return tidy(s);
};
const mp3 = (wav, out, title) =>
  execFileSync("ffmpeg", [
    "-y",
    "-v",
    "error",
    "-i",
    wav,
    "-af",
    "loudnorm=I=-16:TP=-1.5:LRA=11",
    "-ar",
    String(RATE),
    "-ac",
    "1",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "48k",
    ...(title
      ? [
          "-metadata",
          `title=${title}`,
          "-metadata",
          "artist=JPN 東京日語散步",
          "-metadata",
          "album=JPN 單字閃卡",
        ]
      : []),
    out,
  ]);

// 2. 每個單字的中文音檔（網站閃卡逐字播放用）
const rec = fs.existsSync(ZHREC)
  ? JSON.parse(fs.readFileSync(ZHREC, "utf8"))
  : {};
let made = 0;
for (const w of topics.flatMap((t) => t.words)) {
  const out = `public/audio/${w.id}-zh.mp3`,
    say = zhSay(w.zh);
  if (rec[w.id] === say && fs.existsSync(out)) continue;
  const tmp = `${CACHE}/one.wav`;
  writeWav(tmp, zhClip(say));
  mp3(tmp, out);
  rec[w.id] = say;
  made++;
}
fs.writeFileSync(
  ZHREC,
  JSON.stringify(
    Object.fromEntries(Object.entries(rec).sort()),
    null,
    0,
  ).replace(/,"/g, ',\n"'),
);
console.log(`中文單字音檔：新增 ${made} 個`);

// 3. 每組 50 字的跟讀 MP3，並記下每個字的開始秒數（網站播放時對應目前的字）
const times = fs.existsSync(TIMES)
  ? JSON.parse(fs.readFileSync(TIMES, "utf8"))
  : {};
const gap = { ja: 0.5, zh: 0.6 };
topics.forEach((t, i) => {
  const out = `${OUT}/${t.file}.mp3`,
    sig = sha(
      JSON.stringify([
        ORDER,
        gap,
        VOICE,
        intro(t, i),
        t.words.map((w) => [
          w.id,
          w.zh,
          fs.statSync(`public/audio/${w.id}.mp3`).size,
        ]),
      ]),
    );
  if (times[t.file]?.sig === sig && fs.existsSync(out)) return;
  const parts = [],
    at = {};
  let pos = 0;
  const put = (s, pause) => {
    parts.push([pos, s]);
    pos += s.length / RATE + pause;
  };
  put(zhClip(intro(t, i)), 1.2);
  for (const w of t.words) {
    const ja = jaClip(w.id),
      zh = zhClip(zhSay(w.zh)),
      dj = ja.length / RATE;
    at[w.id] = Math.round(pos * 100) / 100;
    ORDER.forEach((k, n) => {
      const last = n === ORDER.length - 1;
      // 最後兩次日語後面留「跟著唸」的時間，再進下一個字
      const pause =
        n >= ORDER.length - 2
          ? Math.max(last ? 1.3 : 0.9, dj + (last ? 0.6 : 0.4))
          : gap[k];
      put(k === "ja" ? ja : zh, pause);
    });
  }
  put(zhClip(outro(t, i)), 0.6);
  const buf = new Float32Array(Math.ceil(pos * RATE) + 1);
  for (const [p, s] of parts) buf.set(s, Math.round(p * RATE));
  const wav = `${CACHE}/${t.file}.wav`;
  writeWav(wav, buf);
  mp3(wav, out, `${t.file} ${t.name}`);
  times[t.file] = { sig, dur: Math.round(pos), at };
  console.log(
    `${t.file}.mp3  ${t.name}  ${Math.floor(pos / 60)}:${String(Math.round(pos % 60)).padStart(2, "0")}  ${(fs.statSync(out).size / 1048576).toFixed(1)} MB`,
  );
});
fs.writeFileSync(TIMES, JSON.stringify(times));
