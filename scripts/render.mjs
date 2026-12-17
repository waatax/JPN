// 本機影片算圖：語音提示時間軸 → 1280×720 畫格（Chrome）＋中日混音（Node）→ MP4（ffmpeg）
// 用法：npm run render -- [集數…]          算圖並封裝
//       npm run render -- --remix [集數…]  沿用畫面，以原始語音重新混音（時間軸須一致）
//       npm run render -- --pack [集數…]   只重新封裝字幕與說明（沿用現有 MP4 的畫面與聲音）
//       npm run render -- --srt [集數…]    從 MP4 取出三軌 SRT 到 scripts/.cache/videos/srt/（上傳 YouTube 用）
// 先執行 python scripts/voice.py 與 npm run speech，讓示範音、中文旁白、日語片段都備齊。
// 輸出 videos/<集數> <集名>.mp4：字幕不燒進畫面，三軌可開關字幕（日中對照／中文／日本語）、
// YouTube 標題與說明（含章節、單字、加碼句、標籤）、MP4 章節與縮圖封面都封裝在同一個檔案。此資料夾不進 Git。
import fs from "node:fs";
import { checkPlayback } from "./videos/validate.mjs";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { episodes, build, timeline, srt, youtube } from "./videos/index.mjs";
import { slides, raster } from "./videos/slides.mjs";
import { readWav, writeWav, tidy, RATE } from "./videos/wav.mjs";

const args = process.argv.slice(2),
  ids = args.filter((a) => !a.startsWith("--")),
  list = episodes.map(build).filter((e) => !ids.length || ids.includes(e.id)),
  OUT = "videos",
  WORK = "scripts/.cache/videos/render",
  CLIPS = "scripts/.cache/videos/audio/clip",
  mode = args.includes("--pack")
    ? "pack"
    : args.includes("--srt")
      ? "srt"
      : "render";
// 檔名：集數＋集名（去掉 Windows 不允許的字元），YouTube 預設會拿檔名當標題草稿
const named = (e) =>
  `${OUT}/${e.id} ${e.title.replace(/[<>:"/\\|?*]/g, "")}.mp4`;
const existing = (e) =>
  fs.existsSync(OUT)
    ? fs
        .readdirSync(OUT)
        .filter((f) => f.startsWith(e.id + " ") && f.endsWith(".mp4"))
        .map((f) => OUT + "/" + f)
    : [];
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
if (mode === "render")
  for (const e of list)
    for (const c of timeline(e)) {
      const f =
        c.t === "line"
          ? `public/audio/${c.id}.mp3`
          : c.t === "count"
            ? ""
            : `${CLIPS}/${c.id}.wav`;
      if (f && !fs.existsSync(f))
        fail(
          `${e.id} 缺少音檔 ${f}：請先執行 python scripts/voice.py 與 npm run speech`,
        );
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
    else if (c.t === "count") continue;
    else put(readWav(`${CLIPS}/${c.id}.wav`).samples, c.at);
  }
  for (let i = 0; i < buf.length; i++)
    buf[i] = Math.max(-1, Math.min(1, buf[i]));
  writeWav(file, buf.subarray(0, Math.ceil(e.total * RATE)));
}

const ff = (a) =>
  execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...a], {
    stdio: "inherit",
  });
const dur = (s) =>
  `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
// 三軌字幕：順序即播放器選單順序；日中對照預設開啟，其餘可切換或全部關閉
const TRACKS = [
  ["all", "jpn", "日中對照（日語・讀音・中文）"],
  ["zh", "chi", "中文"],
  ["ja", "jpn", "日本語"],
];
const meta = (s) => String(s).replace(/([=;#\\\n])/g, "\\$1");
// 把畫面＋聲音（raw）、字幕、說明、章節、封面封裝成最終 MP4
function pack(e, raw, thumb, dir) {
  const y = youtube(e),
    chapters = e.seg
      .map(
        (x) =>
          `[CHAPTER]\nTIMEBASE=1/1000\nSTART=${Math.round(x.at * 1000)}\nEND=${Math.round((x.at + x.sec) * 1000)}\ntitle=${meta(x.name)}`,
      )
      .join("\n");
  fs.writeFileSync(
    `${dir}/meta.txt`,
    `;FFMETADATA1\ntitle=${meta(y.title)}\nartist=JPN 東京日語散步\nalbum=${meta(y.list)}\ngenre=Education\ndescription=${meta(y.desc)}\ncomment=${meta(y.desc + "\n\n標籤：" + y.tags.join(", "))}\nkeywords=${meta(y.tags.join(", "))}\n${chapters}\n`,
  );
  TRACKS.forEach(([k]) => fs.writeFileSync(`${dir}/${k}.srt`, srt(e, k)));
  const out = named(e),
    tmp = `${dir}/out.mp4`;
  ff([
    "-i",
    raw,
    ...TRACKS.flatMap(([k]) => ["-i", `${dir}/${k}.srt`]),
    "-i",
    thumb,
    "-i",
    `${dir}/meta.txt`,
    "-map",
    "0:v:0",
    "-map",
    "0:a:0",
    ...TRACKS.flatMap((_, i) => ["-map", String(i + 1)]),
    "-map",
    String(TRACKS.length + 1),
    "-map_metadata",
    String(TRACKS.length + 2),
    "-map_chapters",
    String(TRACKS.length + 2),
    "-c:v:0",
    "copy",
    "-c:a",
    "copy",
    "-c:s",
    "mov_text",
    "-c:v:1",
    "png",
    "-disposition:v:1",
    "attached_pic",
    "-metadata:s:a:0",
    "language=chi",
    ...TRACKS.flatMap(([, lang, name], i) => [
      `-metadata:s:s:${i}`,
      `language=${lang}`,
      `-metadata:s:s:${i}`,
      `title=${name}`,
      `-metadata:s:s:${i}`,
      `handler_name=${name}`,
      `-disposition:s:${i}`,
      i === 0 ? "default" : "0",
    ]),
    "-movflags",
    "+faststart",
    tmp,
  ]);

  // 在取代既有檔案前驗證新片，不產生第二份長期存檔。
  const info = JSON.parse(
    execFileSync(
      "ffprobe",
      ["-v", "error", "-show_streams", "-show_chapters", "-of", "json", tmp],
      { encoding: "utf8" },
    ),
  );
  const [v, a] = info.streams;
  if (
    v.width !== 1280 ||
    v.height !== 720 ||
    v.codec_name !== "h264" ||
    a.codec_name !== "aac" ||
    !(
      Math.abs(+v.duration - e.total) < 0.05 &&
      Math.abs(+a.duration - e.total) < 0.05
    ) ||
    info.streams.filter((t) => t.codec_name === "mov_text" && +t.nb_frames > 10)
      .length !== 3 ||
    !info.streams.some((t) => t.disposition.attached_pic) ||
    info.chapters.length !== e.seg.length ||
    info.chapters.some(
      (ch, i) =>
        ch.tags.title !== e.seg[i].name ||
        Math.abs(+ch.start_time - e.seg[i].at) > 0.02,
    )
  )
    throw Error(e.id + " 影音軌或章節驗證失敗");
  checkPlayback(tmp);
  fs.renameSync(tmp, out);
  return out;
}

const voiceOptions = [
  "-af",
  "loudnorm=I=-16:TP=-4.5:LRA=11",
  "-ar",
  "48000",
  "-c:a",
  "aac",
  "-b:a",
  "80k",
];
fs.mkdirSync(OUT, { recursive: true });
if (mode === "srt") {
  for (const e of list) {
    const [mp4] = existing(e);
    if (!mp4) fail(`${e.id} 還沒有 MP4，請先 npm run render -- ${e.id}`);
    const dir = "scripts/.cache/videos/srt";
    fs.mkdirSync(dir, { recursive: true });
    const names = ["日中對照", "zh-TW", "ja"];
    ff([
      "-i",
      mp4,
      ...TRACKS.flatMap((_, i) => [
        "-map",
        `0:s:${i}`,
        `${dir}/${e.id}.${names[i]}.srt`,
      ]),
    ]);
    console.log(
      `${e.id}：${names.map((n) => `${dir}/${e.id}.${n}.srt`).join("、")}`,
    );
  }
  process.exit(0);
}
if (mode === "pack" || args.includes("--remix")) {
  for (const e of list) {
    const [mp4] = existing(e);
    if (!mp4) fail(`${e.id} 還沒有 MP4，請先 npm run render -- ${e.id}`);
    const dir = `${WORK}/${e.id}`;
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    if (args.includes("--remix")) {
      mix(e, dir + "/mix.wav");
      decoded.clear();
      ff([
        "-i",
        mp4,
        "-i",
        dir + "/mix.wav",
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-c:v",
        "copy",
        ...voiceOptions,
        dir + "/raw.mp4",
      ]);
    } else
      ff([
        "-i",
        mp4,
        "-map",
        "0:v:0",
        "-map",
        "0:a:0",
        "-c",
        "copy",
        `${dir}/raw.mp4`,
      ]);
    ff(["-i", mp4, "-map", "0:v:1", "-c", "copy", `${dir}/thumb.png`]);
    console.log(pack(e, `${dir}/raw.mp4`, `${dir}/thumb.png`, dir));
    fs.rmSync(dir, { recursive: true, force: true });
  }
  process.exit(0);
}
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  for (const e of list) {
    const t0 = Date.now(),
      dir = `${WORK}/${e.id}`;
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    await raster(
      page,
      fs.readFileSync("public/video/" + e.id + "-thumb.svg", "utf8"),
      dir + "/thumb.png",
    );
    const seen = new Map(),
      concat = [];
    for (const { svg, dur } of slides(e)) {
      if (!seen.has(svg)) {
        const f = "f" + seen.size + ".png";
        await raster(page, svg, dir + "/" + f);
        seen.set(svg, f);
      }
      concat.push(
        "file '" +
          seen.get(svg) +
          "'\noption framerate 100\nduration " +
          dur.toFixed(3),
      );
    }
    concat.push(concat.at(-1).split("duration")[0]);
    fs.writeFileSync(`${dir}/frames.txt`, concat.join("\n"));
    mix(e, `${dir}/mix.wav`);
    decoded.clear();
    ff([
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
      "-fps_mode",
      "vfr",
      "-bf",
      "0",
      "-crf",
      "19",
      "-preset",
      "veryfast",
      "-threads",
      "3",
      "-c:v",
      "libx264",
      "-tune",
      "stillimage",
      "-pix_fmt",
      "yuv420p",
      ...voiceOptions,
      "-t",
      String(e.total + 0.01),
      `${dir}/raw.mp4`,
    ]);
    const out = pack(e, `${dir}/raw.mp4`, `${dir}/thumb.png`, dir);
    fs.rmSync(dir, { recursive: true, force: true });
    console.log(
      `${out}  ${dur(e.total)}  ${seen.size} 張畫格  ${Math.round((Date.now() - t0) / 1000)} 秒`,
    );
  }
} finally {
  await browser.close();
}
