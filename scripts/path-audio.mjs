// 匯出學習路徑要配音的句子（假名、聽辨詞組、分級讀物），由 path-voice.py 合成
import fs from "node:fs";
import { kana, pairs } from "../src/language.ts";
import { texts, ruby } from "../src/reader-data.ts";
const out = [];
for (const k of kana)
  if (!k.id.startsWith("A") && !out.some((x) => x.id === k.id))
    out.push({ id: k.id, parts: [[k.ja, ""]] });
for (const p of pairs)
  for (const x of ["a", "b"]) out.push({ id: p.id + x, parts: [[p[x], ""]] });
for (const t of texts)
  t.lines.forEach(([ja], i) =>
    out.push({ id: `B${t.id}-${i}`, parts: ruby(ja) }),
  );
fs.mkdirSync("scripts/.cache", { recursive: true });
fs.writeFileSync("scripts/.cache/path-lines.json", JSON.stringify(out));
console.log(out.length, "句");
