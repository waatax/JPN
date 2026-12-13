// 本機影片算圖：語音提示時間軸 → 1280×720 畫格（Chrome）＋中日混音（Node）→ MP4（ffmpeg）
// 用法：npm run render -- [集數…]
// 先執行 python scripts/voice.py 與 npm run speech，讓示範音、中文旁白、日語片段都備齊。
// 輸出 videos/render/<集數>.mp4 與 <集數>-thumb.png（YouTube 縮圖）。此資料夾不進 Git。
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { episodes, build, timeline } from "./videos/index.mjs";
import { FONT, SERIES, esc } from "./videos/figures.mjs";
import { readWav, writeWav, tidy, RATE } from "./videos/wav.mjs";

const args = process.argv.slice(2),
  ids = args.filter((a) => !a.startsWith("--")),
  list = episodes.map(build).filter((e) => !ids.length || ids.includes(e.id)),
  OUT = "videos/render";
const fail = (msg) => {
  console.error(msg);
  process.exit(1);
};
if (!list.length) fail("找不到集數：" + ids.join(" "));
try {
  execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
} catch {
  fail("需要先安裝 ffmpeg");
}
for (const e of list)
  for (const c of timeline(e)) {
    const f =
      c.t === "line"
        ? `public/audio/${c.id}.mp3`
        : c.t === "count"
          ? ""
          : `videos/audio/clip/${c.id}.wav`;
    if (f && !fs.existsSync(f))
      fail(
        `${e.id} 缺少音檔 ${f}：請先執行 python scripts/voice.py 與 npm run speech`,
      );
  }

const visual = (e, v) =>
  v === "thumb" ? e.id + "-thumb.svg" : v === "scene" ? e.id + "-scene.svg" : v;
const svg = (f) => fs.readFileSync("public/video/" + f, "utf8");
const css = `*{margin:0;box-sizing:border-box}body{width:1280px;height:720px;position:relative;overflow:hidden;font-family:${FONT};background:#faf9f4}
.v{position:absolute;inset:0}.v svg{width:1280px;height:720px}.v.card{display:flex;justify-content:center}.v.card svg{width:1024px;height:576px}
.chip{position:absolute;right:24px;top:100px;padding:6px 16px;border-radius:20px;color:#fff;font-size:22px;font-weight:700}
.sub{position:absolute;left:60px;right:60px;bottom:30px;padding:14px 28px;border-radius:18px;background:rgba(25,60,64,.92);color:#fff;text-align:center}
.ja{font-size:42px;font-weight:700}.kana{font-size:21px;color:#cfe0d8;margin-top:2px}.zh{font-size:28px;margin-top:6px;color:#fde9b8}
.say{font-size:28px;line-height:1.45}.ear{font-size:30px;font-weight:700}.quiz{font-size:38px;font-weight:700}.n{font-size:72px;font-weight:800;color:#fde9b8;line-height:1}
.role{display:inline-block;font-size:20px;padding:2px 12px;border-radius:12px;background:#fde9b8;color:#193c40;margin-bottom:6px}`;
function html(e, st) {
  const c = SERIES[e.s].color;
  let sub = "";
  if (st.line && st.subs !== false)
    sub = `${st.line.role && st.line.kind === "line" ? `<div class="role">${esc(st.line.role)}</div>` : ""}<div class="ja" lang="ja">${esc(st.line.text)}</div>${st.line.kana ? `<div class="kana" lang="ja">${esc(st.line.kana)}</div>` : ""}<div class="zh">${esc(st.line.zh)}</div>`;
  else if (st.line) sub = `<div class="ear">🎧 字幕關閉：只用耳朵聽</div>`;
  else if (st.n)
    sub = `<div class="quiz">${esc(st.quiz)}</div><div class="n">${st.n}</div>`;
  else if (st.ja)
    sub = `<div class="ja" lang="ja">${esc(st.ja)}</div>${st.zh ? `<div class="zh">${esc(st.zh)}</div>` : ""}`;
  else if (st.say) sub = `<div class="say">${esc(st.say)}</div>`;
  // 圖卡縮到字幕列上方，字幕不再蓋住最後幾列
  const card = st.visual !== "thumb" && st.visual !== "scene";
  return `<!doctype html><meta charset="utf-8"><style>${css}</style><div class="v${card ? " card" : ""}">${svg(visual(e, st.visual))}</div><div class="chip" style="background:${c}">${esc(st.name)}</div>${sub ? `<div class="sub">${sub}</div>` : ""}`;
}
// 時間軸 → 「畫面狀態 × 秒數」：每個語音提示一個狀態，停頓期間保留字幕
function states(e) {
  const tl = timeline(e),
    out = [];
  for (const x of e.seg) {
    const base = { visual: x.visual, name: x.name },
      cues = tl.filter((c) => c.seg === x),
      end = x.at + x.sec;
    let at = x.at;
    const push = (to, st) =>
      to - at > 0.02 && (out.push({ ...base, ...st, dur: to - at }), (at = to));
    cues.forEach((c, i) => {
      push(c.at, {});
      const to = Math.min(cues[i + 1]?.at ?? end, end);
      if (c.t === "count")
        for (let n = 3; n > 0; n--)
          push(n > 1 ? c.at + 4 - n : to, { quiz: c.text, n });
      else if (c.line)
        push(to, { line: c.line, subs: c.t === "line" ? c.subs : true });
      else if (c.show) push(to, { say: c.show });
      else if (c.t === "ja") push(to, { ja: c.text, zh: c.zh || "" });
      else push(to, { say: c.quiz || c.text });
    });
    push(end, {});
  }
  return out;
}
// 示範音：mp3 解碼成 24 kHz 單聲道（需要時做 0.8 倍速），音量與旁白一致
const decoded = new Map();
function lineAudio(id, rate = 1) {
  const key = id + "@" + rate;
  if (!decoded.has(key)) {
    const raw = execFileSync(
      "ffmpeg",
      [
        "-v",
        "error",
        "-i",
        `public/audio/${id}.mp3`,
        ...(rate !== 1 ? ["-af", `atempo=${rate}`] : []),
        "-ar",
        String(RATE),
        "-ac",
        "1",
        "-f",
        "s16le",
        "-",
      ],
      { maxBuffer: 1 << 28 },
    );
    const s = new Float32Array(raw.length / 2);
    for (let i = 0; i < s.length; i++) s[i] = raw.readInt16LE(i * 2) / 32768;
    decoded.set(key, tidy(s));
  }
  return decoded.get(key);
}
function mix(e, file) {
  const buf = new Float32Array(Math.ceil((e.total + 1) * RATE)),
    put = (s, at) => {
      const o = Math.round(at * RATE);
      for (let i = 0; i < s.length && o + i < buf.length; i++)
        buf[o + i] += s[i];
    };
  for (const c of timeline(e)) {
    if (c.t === "line") put(lineAudio(c.id, c.rate || 1), c.at);
    else if (c.t === "count")
      for (let k = 0; k < 3; k++) {
        const n = Math.round(RATE * 0.12),
          beep = new Float32Array(n);
        for (let i = 0; i < n; i++)
          beep[i] =
            0.18 *
            Math.sin((2 * Math.PI * (k === 2 ? 1320 : 880) * i) / RATE) *
            Math.min(1, i / 200, (n - i) / 400);
        put(beep, c.at + k);
      }
    else put(readWav(`videos/audio/clip/${c.id}.wav`).samples, c.at);
  }
  for (let i = 0; i < buf.length; i++)
    buf[i] = Math.max(-1, Math.min(1, buf[i]));
  writeWav(file, buf.subarray(0, Math.ceil(e.total * RATE)));
}

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  for (const e of list) {
    const t0 = Date.now(),
      dir = `${OUT}/${e.id}`;
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    await page.setContent(
      `<!doctype html><meta charset="utf-8"><style>${css}</style><div class="v">${svg(e.id + "-thumb.svg")}</div>`,
    );
    await page.screenshot({ path: `${OUT}/${e.id}-thumb.png` });
    const seen = new Map(),
      concat = [];
    for (const st of states(e)) {
      const key = JSON.stringify({ ...st, dur: 0 });
      if (!seen.has(key)) {
        const f = `f${String(seen.size).padStart(4, "0")}.png`;
        await page.setContent(html(e, st));
        await page.screenshot({ path: `${dir}/${f}` });
        seen.set(key, f);
      }
      concat.push(`file '${seen.get(key)}'\nduration ${st.dur.toFixed(3)}`);
    }
    concat.push(concat.at(-1).split("\n")[0]);
    fs.writeFileSync(`${dir}/frames.txt`, concat.join("\n"));
    mix(e, `${dir}/mix.wav`);
    decoded.clear();
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        `${dir}/frames.txt`,
        "-i",
        `${dir}/mix.wav`,
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-r",
        "30",
        "-c:v",
        "libx264",
        "-tune",
        "stillimage",
        "-pix_fmt",
        "yuv420p",
        "-af",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ar",
        "48000",
        "-c:a",
        "aac",
        "-b:a",
        "160k",
        "-t",
        String(e.total),
        "-movflags",
        "+faststart",
        `${OUT}/${e.id}.mp4`,
      ],
      { stdio: "inherit" },
    );
    fs.rmSync(dir, { recursive: true, force: true });
    console.log(
      `${e.id}.mp4  ${Math.floor(e.total / 60)}:${String(e.total % 60).padStart(2, "0")}  ${seen.size} 張畫格  ${Math.round((Date.now() - t0) / 1000)} 秒`,
    );
  }
} finally {
  await browser.close();
}
