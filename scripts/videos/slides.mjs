import {
  esc,
  plain,
  wide,
  SERIES,
  postcard,
  HIRA,
  ROMA,
  kata,
} from "./figures.mjs";
import { timeline } from "./index.mjs";
import fs from "node:fs";
const ink = "#193450",
  paper = "#fff9eb",
  coral = "#bd422b",
  gold = "#ffca65",
  muted = "#405c71";
const read = (f) => fs.readFileSync("public/video/" + f, "utf8");
const box = (x, y, w, h, color, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${r}"/>`;
function text(
  x,
  y,
  str,
  max,
  w,
  color = ink,
  weight = 700,
  ja = false,
  anchor = "start",
) {
  if (!str) return "";
  str = plain(str);
  let size = Math.min(max, Math.floor(w / Math.max(1, wide(str) * 1.04)));
  return `<text x="${x}" y="${y}" font-size="${size}" font-family="${ja ? "Yu Gothic,Meiryo" : "Microsoft JhengHei"},sans-serif" font-weight="${weight}" text-anchor="${anchor}" fill="${color}">${esc(str)}</text>`;
}
function block(str, y, w, max, color, ja = false) {
  str = plain(str);
  const len = wide(str);
  if (len <= (w / max) * 1.4) return text(76, y, str, max, w, color, 700, ja);
  let i = Math.ceil(str.length / 2);
  for (let k = 1; k < 5; k++) {
    const b = [i - k, i + k].find(
      (j) => j > 0 && j < str.length && /[。、，！？； ]/.test(str[j - 1]),
    );
    if (b) {
      i = b;
      break;
    }
  }
  const size = Math.min(
    max,
    Math.floor(w / Math.max(wide(str.slice(0, i)), wide(str.slice(i))) / 1.04),
  );
  return (
    text(76, y - size * 0.52, str.slice(0, i), size, w, color, 700, ja) +
    text(76, y + size * 0.72, str.slice(i), size, w, color, 700, ja)
  );
}
const roma = new Map(
  HIRA.flatMap((row, i) =>
    [...row].flatMap((a, j) =>
      [a, kata(a)].map((b) => [b, ROMA[i].split(" ")[j]]),
    ),
  ),
);
function flash(str) {
  const letters = [...str.replace(/[、 ]/g, "")];
  if (
    !letters.length ||
    letters.length > 6 ||
    letters.some((a) => !roma.has(a))
  )
    return "";
  return letters
    .map(
      (a, i) =>
        box(76 + 134 * i, 187, 121, 168, "#f6e5ce", 16) +
        text(136 + 134 * i, 282, a, 78, 108, ink, 700, true, "middle") +
        text(
          136 + 134 * i,
          333,
          roma.get(a),
          29,
          110,
          coral,
          700,
          false,
          "middle",
        ),
    )
    .join("");
}
function slide(e, c, n) {
  const x = c.seg,
    k = x.k,
    l = c.line,
    i = e.seg.indexOf(x),
    s = SERIES[e.s],
    color = s.color;
  if (k === "hook" || k === "cta") return read(e.id + "-thumb.svg");
  if (c.diagram && !(e.s === "K" && c.t === "ja" && !c.show && flash(c.text)))
    return read(x.visual);
  if (k === "trap") return read(x.visual);
  const cues = x.cues,
    idx = cues.findIndex((a) => a.at === c.at);
  const prev = cues.slice(0, idx),
    repeat = l && prev.some((a) => a.id === l.id);
  let label = "",
    main = "",
    hint = "",
    note = "",
    dark = false,
    ja = true,
    art = true,
    body = "";
  if (k === "blind" || c.subs === false) {
    dark = true;
    label = l?.role || "聽力暖身";
    main = l ? "只聽聲音" : "先別看字";
    ja = false;
    hint = l
      ? prev.filter((a) => a.t === "line").length +
        1 +
        "   /   " +
        e.lines.length
      : e.title;
    note =
      k === "focus"
        ? x.cues[1].text
        : e.s === "K"
          ? "試著猜出詞義"
          : "留意誰在問，誰在回答";
    body = Array.from({ length: 29 }, (_, j) => {
      let h = 12 + Math.abs(Math.sin(j * 2 + idx) * Math.cos(j * 0.19)) * 66;
      return box(828 + j * 13, 305 - h, 7, h * 2, gold, 4);
    }).join("");
    art = false;
  } else if (k === "quiz" && (c.quiz || n)) {
    dark = true;
    label = "第 " + (1 + prev.filter((a) => a.t === "count").length) + " 題";
    main = c.quiz || c.text;
    ja = false;
    hint = "想一想，稍後聽示範";
    art = false;
    body = text(1014, 380, "？", 192, 248, gold, 700, false, "middle");
  } else if (l) {
    label =
      k === "quiz"
        ? "參考答案"
        : k === "shadow"
          ? c.rate === 0.8
            ? "慢速  × 0.8"
            : "原速  × 1.0"
          : c.sub
            ? "看懂意思"
            : repeat
              ? "換你跟讀"
              : k === "recap"
                ? "回想意思"
                : "聽示範";
    if (["turn", "focus", "recall"].includes(k))
      label = k === "focus" ? "關鍵原句" : "日語示範";
    if (l.role) label += "    /    " + l.role;
    main = l.text;
    if ((e.s !== "K" || !flash(main)) && l.kana && l.kana !== main)
      hint = l.kana;
    if (!["read", "swap", "words", "more"].includes(k) || repeat || c.sub)
      note = l.zh;
    else note = "先想想，這是什麼意思？";
    if (k === "shadow" && c.rate !== 0.8) {
      hint = "";
      note = "跟著原速，一口氣說完";
    }
  } else if (k === "key") {
    label = x.name;
    main = x.big;
    note = c.show || c.zh || "聽例句，找出關鍵字";
    if (c.diagram) main = c.text;
  } else if (c.t === "ja" && !c.show) {
    label = k === "quiz" ? "參考答案" : x.name;
    main = c.text;
    note = c.zh || "";
  } else {
    label = e.title;
    main = c.show || c.text;
    ja = false;
    if (k === "recap" && prev.at(-1)?.t === "line") {
      main = prev.at(-1).text;
      ja = true;
      note = c.show || c.text;
      label = "確認意思";
    }
    if (["turn", "focus", "recall"].includes(k)) label = x.name;
    if (k === "goal") label = "這一集要學會";
    if (k === "more" && c.show) label = "使用時機";
  }
  const fg = dark ? paper : ink,
    accent = dark ? gold : color;
  const kana = ja && e.s === "K" && flash(main);
  body += text(76, 157, label, 31, 780, accent);
  body += kana || block(main, ja ? 298 : 319, 770, ja ? 78 : 55, fg, ja);
  body += text(76, 402, hint, 31, 786, dark ? gold : muted, 600, ja);
  if (note) body += block(note, 495, 1118, 36, dark ? paper : muted);
  if (art)
    body +=
      '<g transform="translate(880 108) scale(.67)">' +
      postcard(e, l?.role) +
      "</g>";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">` +
    box(0, 0, 1280, 720, dark ? ink : paper) +
    box(0, 0, 1280, 6, dark ? muted : "#ebdfcb") +
    box(0, 0, (1280 * (i + 1)) / e.seg.length, 6, dark ? gold : color) +
    text(
      76,
      67,
      e.id + "    /    " + s.name + "     ·     " + x.name,
      26,
      890,
      fg,
    ) +
    text(
      1200,
      67,
      "東京日語散步   " + String(i + 1).padStart(2, "0") + " / " + e.seg.length,
      22,
      300,
      fg,
      600,
      false,
      "end",
    ) +
    body +
    "</svg>"
  );
}
export function slides(e) {
  const frames = [],
    tl = timeline(e);
  for (let i = 0; i < tl.length; i++) {
    const c = tl[i],
      first = tl[i - 1]?.seg !== c.seg;
    const at = first ? c.seg.at : c.at;
    frames.push({ at, svg: slide(e, c, c.t === "count") });
  }
  return frames.map((f, i) => ({
    ...f,
    dur: (frames[i + 1]?.at ?? e.total) - f.at,
  }));
}
export async function raster(page, svg, path) {
  const data = await page.evaluate(async (source) => {
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 720;
    canvas.getContext("2d").drawImage(img, 0, 0);
    return canvas.toDataURL().split(",")[1];
  }, svg);
  fs.writeFileSync(path, Buffer.from(data, "base64"));
}
