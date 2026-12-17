import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { episodes, build, order, youtube } from "./index.mjs";
const target = "scripts/videos/youtube.json";
const existing = fs.existsSync(target)
  ? JSON.parse(fs.readFileSync(target, "utf8"))
  : {};
const ids = order.flat();
const normalize = (s) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
const index = new Map(episodes.map((e) => [e.id, e]));
const args = process.argv.slice(2);
const source = args.find((a) => !a.startsWith("--"));
const dir = "scripts/.cache/youtube";
fs.mkdirSync(dir, { recursive: true });
const ready = [];
const files = fs.readdirSync("videos");
for (const id of ids) {
  const e = build(index.get(id)),
    y = youtube(e);
  const file = files.filter(
    (f) => f.startsWith(id + " ") && f.endsWith(".mp4"),
  );
  if (file.length !== 1) throw Error(id + " 需要唯一的 MP4");
  ready.push({
    id,
    file: file[0],
    title: y.title,
    description: y.desc,
    tags: y.tags,
    linked: existing[id] || null,
  });
  fs.writeFileSync(
    dir + "/" + id + ".txt",
    [y.title, y.desc, y.tags.join(", ")].join("\n\n"),
  );
}
fs.writeFileSync(dir + "/manifest.json", JSON.stringify(ready, null, 2));
console.log(
  "本機教材",
  ready.length,
  "已登記連結",
  Object.keys(existing).length,
  "上傳資料",
  dir,
);
if (!source) {
  if (args.includes("--apply")) throw Error("缺少播放清單或 JSON");
  process.exit(0);
}
let rows;
if (source.startsWith("https://")) {
  const url = new URL(source);
  if (
    ![
      "youtube.com",
      "www.youtube.com",
      "m.youtube.com",
      "music.youtube.com",
    ].includes(url.hostname) ||
    url.pathname !== "/playlist" ||
    !/^[-\w]+$/.test(url.searchParams.get("list") || "")
  )
    throw Error("請使用 YouTube 播放清單網址");
  const output = execFileSync(
    "yt-dlp",
    [
      "--ignore-config",
      "--encoding",
      "utf-8",
      "--flat-playlist",
      "--skip-download",
      "--dump-single-json",
      "--",
      "https://www.youtube.com/playlist?list=" + url.searchParams.get("list"),
    ],
    { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
  );
  rows = JSON.parse(output);
} else
  rows = JSON.parse(fs.readFileSync(source, "utf8").replace(/^\uFEFF/, ""));
// Some flat playlists omit per-item attribution. Only accept that case for
// the known WL course, with an exact title match and matching runtime.
const course =
  rows?.id === "PLV2uN8Qqm-Cw" &&
  rows.channel_id === "UCoeeNfI2mJBBmThLKfIiiQQ" &&
  rows.channel === "WL 學習頻道"
    ? rows
    : null;
if (course) rows = course.entries;
if (!Array.isArray(rows)) throw Error("需要播放清單項目陣列");
const map = { ...existing };
const problems = [],
  seen = new Set(),
  channels = new Set();
for (const row of rows) {
  const {
    id: video,
    title,
    channel_id = course?.channel_id,
    channel = course?.channel,
  } = row || {};
  if (
    !channel_id ||
    channel?.normalize("NFKC").replace(/\s/g, "") !== "WL學習頻道" ||
    !/^[-\w]{11}$/.test(video || "") ||
    !title
  ) {
    problems.push("請核對頻道或影片 " + (title || video || "不可見"));
    continue;
  }
  channels.add(channel_id);
  const codes = [
    ...title.toUpperCase().matchAll(/(?<![A-Z0-9])[KPC]\d{2}(?![A-Z0-9])/g),
  ].map((m) => m[0]);
  const matches = ready.filter((r) =>
    [r.file.slice(0, -4), r.title, index.get(r.id).title].some(
      (t) => normalize(t) === normalize(title),
    ),
  );
  if (matches.length !== 1 || codes.some((code) => code !== matches[0].id)) {
    problems.push("標題不符 " + title);
    continue;
  }
  const key = matches[0].id;
  if (
    course &&
    (!Number.isFinite(row.duration) ||
      Math.abs(row.duration - build(index.get(key)).total) > 2)
  ) {
    problems.push("片長不符 " + key);
    continue;
  }
  if (seen.has(key) || (map[key] && map[key] !== video)) {
    problems.push("重複或換版 " + key);
    continue;
  }
  seen.add(key);
  map[key] = video;
}
if (channels.size !== 1) problems.push("缺少唯一來源頻道");
if (new Set(Object.values(map)).size !== Object.keys(map).length)
  problems.push("多集使用同一影片");
for (const id of ids) if (!seen.has(id)) problems.push("缺少 " + id);
console.log("頻道 ID", [...channels], "配對", seen.size, "問題", problems);
fs.writeFileSync(
  dir + "/review.json",
  JSON.stringify({ channels: [...channels], map, problems }, null, 2),
);
if (problems.length) process.exitCode = 1;
else if (args.includes("--apply")) {
  if (!args.includes("--channel=" + [...channels][0]))
    throw Error("請先核對 Studio 的頻道 ID，再帶入 --channel=頻道ID");
  fs.writeFileSync(target, JSON.stringify(map, null, 2) + "\n");
  console.log("已更新本機", target);
} else console.log("僅預覽。請核對 " + dir + "/review.json");
