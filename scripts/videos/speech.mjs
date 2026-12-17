// 旁白與日語片段合成：中文用 Windows 內建台灣語音（zh.ps1），日語片段用 Open JTalk（ja.py）
// 輸出 scripts/.cache/videos/audio/clip/<ID>.wav（24 kHz、已去頭尾靜音、音量一致，不進 Git），
// 秒數寫進 scripts/videos/cues.json，時間軸與 YouTube 章節依此計算。
// 用法：npm run speech（PYTHON 環境變數可指定裝了 pyopenjtalk 的 Python）
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { episodes, build, ZH } from "./index.mjs";
import { readWav, writeWav, resample, tidy, RATE } from "./wav.mjs";

const DIR = "scripts/.cache/videos/audio",
  CLIP = DIR + "/clip",
  RAW = DIR + "/raw",
  OUT = "scripts/videos/cues.json";
for (const d of [CLIP, RAW]) fs.mkdirSync(d, { recursive: true });

const want = new Map();
for (const e of episodes.map(build))
  for (const x of e.seg)
    for (const c of x.cues) if (c.t === "zh" || c.t === "ja") want.set(c.id, c);
const missing = [...want.values()].filter(
  (c) => !fs.existsSync(`${CLIP}/${c.id}.wav`),
);
const abs = (f) => path.resolve(f);
const run = (lang, list, cmd, args) => {
  if (!list.length) return;
  const file = `${RAW}/${lang}-list.json`;
  fs.writeFileSync(file, JSON.stringify(list));
  console.log(
    `合成${lang === "zh" ? "中文旁白" : "日語片段"} ${list.length} 段…`,
  );
  execFileSync(cmd, [...args, abs(file)], {
    stdio: "inherit",
    env: { ...process.env, PYTHONIOENCODING: "utf-8" },
  });
};
const todo = (t) =>
  missing
    .filter((c) => c.t === t && !fs.existsSync(`${RAW}/${c.id}.wav`))
    .map((c) => ({ text: c.say, say: c.say, out: abs(`${RAW}/${c.id}.wav`) }));
const zh = todo("zh"),
  ja = todo("ja");
// zh.ps1 的參數順序：清單、語音、語速
if (zh.length) {
  fs.writeFileSync(`${RAW}/zh-list.json`, JSON.stringify(zh));
  console.log(`合成中文旁白 ${zh.length} 段（${ZH.voice}）…`);
  execFileSync(
    "powershell",
    [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-File",
      abs("scripts/videos/zh.ps1"),
      abs(`${RAW}/zh-list.json`),
      ZH.voice,
      String(ZH.rate),
    ],
    { stdio: "inherit" },
  );
}
run("ja", ja, process.env.PYTHON || "python", [abs("scripts/videos/ja.py")]);

for (const c of missing) {
  const { rate, samples } = readWav(`${RAW}/${c.id}.wav`);
  const processed = tidy(resample(samples, rate, RATE));
  if (!processed.length) throw Error("空白語音 " + c.id);
  writeWav(`${CLIP}/${c.id}.wav`, processed);
  if (fs.statSync(`${CLIP}/${c.id}.wav`).size === 44 + processed.length * 2)
    fs.unlinkSync(`${RAW}/${c.id}.wav`);
}
const times = {};
for (const id of [...want.keys()].sort()) {
  const b = fs.statSync(`${CLIP}/${id}.wav`).size;
  times[id] = Math.round(((b - 44) / 2 / RATE) * 100) / 100;
}
fs.writeFileSync(OUT, JSON.stringify(times, null, 0).replace(/,"/g, ',\n"'));
console.log(`完成：${want.size} 段（新增 ${missing.length}），秒數寫入 ${OUT}`);
