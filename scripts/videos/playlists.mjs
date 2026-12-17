// 建立相對路徑播放清單，不複製媒體。執行 node scripts/videos/playlists.mjs
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { episodes, build, order } from "./index.mjs";
const files = fs.readdirSync("videos");
const index = new Map(
  episodes.map((ep) => {
    const e = build(ep),
      hits = files.filter(
        (f) => f.startsWith(e.id + " ") && f.endsWith(".mp4"),
      );
    assert.equal(hits.length, 1, e.id);
    const name = hits[0];
    const info = JSON.parse(
      execFileSync(
        "ffprobe",
        [
          "-v",
          "error",
          "-show_entries",
          "stream=codec_type,duration:chapter=start_time:chapter_tags=title",
          "-of",
          "json",
          "videos/" + name,
        ],
        { encoding: "utf8" },
      ),
    );
    const audio = info.streams.find((t) => t.codec_type === "audio");
    assert.ok(Math.abs(audio.duration - e.total) < 0.05, e.id);
    assert.deepEqual(
      info.chapters.map((ch) => ch.tags.title),
      e.seg.map((x) => x.name),
      e.id,
    );
    return [e.id, { name, sec: e.total }];
  }),
);
const dir = "videos/通勤";
fs.mkdirSync(dir, { recursive: true });
const playlist = (ids, prefix) =>
  "#EXTM3U\n" +
  ids
    .map((id) => {
      const { sec, name } = index.get(id);
      return "#EXTINF:" + sec + "," + name.slice(0, -4) + "\n" + prefix + name;
    })
    .join("\n") +
  "\n";
fs.writeFileSync(
  "videos/東京日語散步－45集學習順序.m3u8",
  playlist(order.flat(), ""),
);
for (const [i, ids] of order.entries()) {
  const file = dir + "/" + String(i + 1).padStart(2, "0") + ".m3u8";
  fs.writeFileSync(file, playlist(ids, "../"));
  const seconds = ids.reduce((sum, id) => sum + index.get(id).sec, 0);
  console.log(
    file,
    ids.join(" "),
    Math.floor(seconds / 60) + " 分 " + (seconds % 60) + " 秒",
  );
}
