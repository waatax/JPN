// 影片插圖與圖表產生器：全部輸出 1280×720（16:9）SVG，可直接當影片畫面、YouTube 縮圖底稿與 App 插圖。
export const W = 1280,
  H = 720;
export const FONT = `'Noto Sans JP','Hiragino Sans','Yu Gothic','Microsoft JhengHei',sans-serif`;
export const SERIES = {
  K: { name: "發音五十音", short: "五十音", color: "#b8422e", soft: "#f6e3dd" },
  P: { name: "常用句型", short: "句型", color: "#175953", soft: "#dcebe7" },
  C: { name: "日常會話", short: "會話", color: "#2f4f8f", soft: "#e0e6f3" },
};
const INK = "#193c40",
  PAPER = "#faf9f4",
  LINE = "#dedfd7",
  RED = "#b8422e",
  TEAL = "#175953",
  GOLD = "#c48a1c",
  MUTE = "#6b7a78";
export const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
// 「漢字{よみ}」→ 顯示用文字
export const plain = (s) => s.replace(/\{[^}]*\}/g, "");
const t = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.size || 28}" font-weight="${o.weight || 400}" fill="${o.fill || INK}" text-anchor="${o.anchor || "start"}"${o.extra || ""}>${esc(plain(String(s)))}</text>`;
const r = (x, y, w, h, fill, o = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 14}" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}"` : ""}${o.extra || ""}/>`;
const c = (x, y, rad, fill, o = "") =>
  `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}"${o}/>`;
const p = (d, fill = "none", stroke = INK, sw = 3, o = "") =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${o}/>`;
const arrowDef = (id, color) =>
  `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${color}"/></marker>`;
// 粗略估計字寬（全形 1、半形 0.55）
export const wide = (s) =>
  [...plain(String(s))].reduce(
    (n, ch) => n + (ch.charCodeAt(0) > 255 ? 1 : 0.56),
    0,
  );
const fit = (s, width, max) =>
  Math.max(14, Math.min(max, Math.floor(width / Math.max(1, wide(s)))));

function frame(
  body,
  { title = "", ep, label = "", bg = PAPER, defs = "" } = {},
) {
  const s = ep ? SERIES[ep.id[0]] : SERIES.P;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label || title)}" font-family="${FONT}">
<defs>${arrowDef("ar", INK)}${arrowDef("arR", RED)}${arrowDef("arT", TEAL)}${defs}</defs>
<rect width="${W}" height="${H}" fill="${bg}"/>
${title ? `${r(60, 40, 10, 50, s.color, { rx: 4 })}${t(88, 80, title, { size: fit(title, 980, 40), weight: 700 })}` : ""}
${ep ? `${r(W - 220, 40, 160, 46, s.color, { rx: 23 })}${t(W - 140, 72, ep.id + "・" + s.short, { size: 22, weight: 700, fill: "#fff", anchor: "middle" })}` : ""}
${body}
${t(W - 60, H - 26, "JPN 東京日語散步", { size: 18, fill: MUTE, anchor: "end" })}
</svg>`;
}

// ───────── 圖表 ─────────
export const HIRA = [
  "あいうえお",
  "かきくけこ",
  "さしすせそ",
  "たちつてと",
  "なにぬねの",
  "はひふへほ",
  "まみむめも",
  "や・ゆ・よ",
  "らりるれろ",
  "わ・・・を",
  "ん・・・・",
  "がぎぐげご",
  "ざじずぜぞ",
  "だぢづでど",
  "ばびぶべぼ",
  "ぱぴぷぺぽ",
];
export const ROMA = [
  "a i u e o",
  "ka ki ku ke ko",
  "sa shi su se so",
  "ta chi tsu te to",
  "na ni nu ne no",
  "ha hi fu he ho",
  "ma mi mu me mo",
  "ya · yu · yo",
  "ra ri ru re ro",
  "wa · · · o",
  "n · · · ·",
  "ga gi gu ge go",
  "za ji zu ze zo",
  "da ji zu de do",
  "ba bi bu be bo",
  "pa pi pu pe po",
];
export const kata = (s) =>
  [...s]
    .map((ch) =>
      ch >= "ぁ" && ch <= "ゖ"
        ? String.fromCharCode(ch.charCodeAt(0) + 96)
        : ch,
    )
    .join("");
function kanaChart(g) {
  const rows = g.rows,
    top = 150,
    h = Math.min(92, Math.floor(500 / rows.length)),
    cw = 170,
    x0 = 230;
  let out = ["a", "i", "u", "e", "o"]
    .map((v, i) =>
      t(x0 + cw * i + cw / 2, top - 14, v, {
        size: 22,
        fill: MUTE,
        anchor: "middle",
      }),
    )
    .join("");
  rows.forEach((n, k) => {
    const y = top + k * h,
      chars = [...(g.script === "kata" ? kata(HIRA[n]) : HIRA[n])],
      ro = ROMA[n].split(" ");
    out += t(
      x0 - 30,
      y + h * 0.62,
      ro.find((x) => x !== "·").replace(/[aiueo]$/, "") + "行",
      { size: Math.min(24, h * 0.4), fill: MUTE, anchor: "end" },
    );
    chars.forEach((ch, i) => {
      if (ch === "・") return;
      out += r(
        x0 + cw * i + 6,
        y + 4,
        cw - 12,
        h - 8,
        k % 2 ? "#fff" : "#f3f1ea",
        { rx: 10, stroke: LINE, sw: 1 },
      );
      out += t(x0 + cw * i + cw * 0.36, y + h * 0.7, ch, {
        size: Math.floor(h * 0.58),
        weight: 700,
        anchor: "middle",
      });
      out += t(x0 + cw * i + cw * 0.78, y + h * 0.66, ro[i], {
        size: Math.min(22, Math.floor(h * 0.3)),
        fill: RED,
        anchor: "middle",
      });
    });
  });
  return out;
}
function vowelChart() {
  // 左：舌位梯形；右：口形
  let out = p("M120 200 L560 200 L470 600 L250 600 Z", "#fff", LINE, 3);
  out += t(340, 640, "舌位圖（左＝前、上＝高）", {
    size: 22,
    fill: MUTE,
    anchor: "middle",
  });
  const pts = [
    ["い", "i", 160, 230],
    ["う", "u", 500, 230],
    ["え", "e", 220, 410],
    ["お", "o", 470, 410],
    ["あ", "a", 360, 570],
  ];
  for (const [k, ro, x, y] of pts)
    out +=
      c(x, y, 38, TEAL) +
      t(x, y + 14, k, {
        size: 40,
        weight: 700,
        fill: "#fff",
        anchor: "middle",
      }) +
      t(x + 52, y + 10, ro, { size: 24, fill: RED });
  const mouths = [
    ["あ", 70, 60, "嘴張大"],
    ["い", 90, 18, "嘴角往兩邊"],
    ["う", 46, 18, "放鬆不嘟嘴"],
    ["え", 74, 36, "比ㄝ更收"],
    ["お", 46, 46, "微圓"],
  ];
  mouths.forEach(([k, rx, ry, note], i) => {
    const x = 790 + (i % 2) * 300,
      y = 220 + Math.floor(i / 2) * 170;
    out += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#7a2e22" stroke="${RED}" stroke-width="6"/>`;
    out +=
      t(x - 110, y + 14, k, { size: 40, weight: 700, anchor: "end" }) +
      t(x, y + Math.max(ry, 30) + 36, note, {
        size: 22,
        fill: MUTE,
        anchor: "middle",
      });
  });
  return out;
}
function tableChart(g, top = 140) {
  const cols = g.head.length,
    lens = g.head.map((_, i) =>
      Math.max(...[g.head, ...g.rows].map((row) => wide(row[i] || "")), 2),
    ),
    sum = lens.reduce((a, b) => a + b, 0),
    widths = lens.map((l) => (1120 * l) / sum),
    rh = Math.min(84, Math.floor((H - top - 70) / (g.rows.length + 1)));
  let x = 80,
    out = "";
  const xs = widths.map((w) => ((x += w), x - w));
  const row = (cells, y, head) =>
    cells
      .map((cell, i) => {
        const size = Math.min(
          head ? 26 : 28,
          fit(cell, widths[i] - 28, 32),
          Math.floor(rh * 0.46),
        );
        return t(xs[i] + 14, y + rh * 0.62, cell, {
          size,
          weight: head || i === 0 ? 700 : 400,
          fill: head ? "#fff" : INK,
        });
      })
      .join("");
  out += r(80, top, 1120, rh, INK, { rx: 10 }) + row(g.head, top, true);
  g.rows.forEach((cells, k) => {
    const y = top + rh * (k + 1);
    out +=
      r(80, y, 1120, rh, k % 2 ? "#fff" : "#f3f1ea", { rx: 0 }) +
      row(cells, y, false);
  });
  return (
    out +
    xs
      .slice(1)
      .map(
        (x) =>
          `<line x1="${x}" y1="${top}" x2="${x}" y2="${top + rh * (g.rows.length + 1)}" stroke="${LINE}"/>`,
      )
      .join("") +
    (cols ? "" : "")
  );
}
function voicingChart(g) {
  let out = "";
  const x0 = 360,
    y0 = 190,
    cw = 400,
    ch = 200;
  g.x.forEach(
    (s, i) =>
      (out += t(x0 + cw * i + cw / 2, y0 - 20, s, {
        size: 28,
        weight: 700,
        anchor: "middle",
        fill: TEAL,
      })),
  );
  g.y.forEach(
    (s, i) =>
      (out += t(x0 - 24, y0 + ch * i + ch / 2 + 10, s, {
        size: 28,
        weight: 700,
        anchor: "end",
        fill: RED,
      })),
  );
  g.cells.forEach((row, i) =>
    row.forEach((s, j) => {
      out += r(
        x0 + cw * j + 8,
        y0 + ch * i + 8,
        cw - 16,
        ch - 16,
        i ? "#fff" : SERIES.K.soft,
        { stroke: LINE },
      );
      s.split("　").forEach(
        (part, n) =>
          (out += t(x0 + cw * j + cw / 2, y0 + ch * i + 90 + n * 44, part, {
            size: fit(part, cw - 50, 28),
            anchor: "middle",
          })),
      );
    }),
  );
  return (
    out +
    t(640, 640, "華語靠「送氣」分辨，日語靠「聲帶振動」分辨", {
      size: 26,
      anchor: "middle",
      fill: MUTE,
    })
  );
}
function moraChart(g) {
  let out = "";
  const top = 160,
    h = Math.min(96, 480 / g.words.length);
  g.words.forEach(([word, moras], k) => {
    const y = top + k * h;
    out += t(300, y + h * 0.62, word, { size: 34, weight: 700, anchor: "end" });
    moras.forEach((m, i) => {
      const special = /^[っんー]$|^[あいうえお]$/.test(m) && i > 0;
      out += r(340 + i * 110, y + 8, 96, h - 16, special ? "#fde9b8" : "#fff", {
        stroke: special ? GOLD : LINE,
        sw: 3,
        rx: 12,
      });
      out += t(388 + i * 110, y + h * 0.66, m, {
        size: 34,
        weight: 700,
        anchor: "middle",
        fill: m === "っ" ? MUTE : INK,
      });
    });
    out += t(360 + moras.length * 110, y + h * 0.62, moras.length + " 拍", {
      size: 26,
      fill: RED,
      weight: 700,
    });
  });
  return (
    out +
    t(640, 670, "黃色＝促音、撥音、長音：看起來小、聽起來短，但一樣佔一拍", {
      size: 24,
      fill: MUTE,
      anchor: "middle",
    })
  );
}
function pitchChart(g) {
  let out = "";
  g.words.forEach(([word, moras, hl], k) => {
    const x0 = 120 + (k % 2) * 560,
      y0 = 170 + Math.floor(k / 2) * 240;
    out += r(x0, y0, 520, 210, "#fff", { stroke: LINE });
    out += t(x0 + 30, y0 + 50, word, { size: 32, weight: 700 });
    const pts = moras.map((_, i) => [
      x0 + 110 + i * 140,
      y0 + (hl[i] ? 95 : 150),
    ]);
    out += p("M" + pts.map((q) => q.join(" ")).join(" L"), "none", RED, 5);
    pts.forEach(([x, y], i) => {
      const particle = i === moras.length - 1;
      out += c(
        x,
        y,
        14,
        particle ? "#fff" : RED,
        particle
          ? ` stroke="${RED}" stroke-width="4" stroke-dasharray="4 4"`
          : "",
      );
      out += t(x, y0 + 196, moras[i], {
        size: 28,
        weight: particle ? 400 : 700,
        fill: particle ? MUTE : INK,
        anchor: "middle",
      });
    });
  });
  return out;
}
function shapeChart() {
  let out = "";
  const glyphs = [
    ["シ", "shi", true],
    ["ツ", "tsu", false],
    ["ソ", "so", false],
    ["ン", "n", true],
  ];
  glyphs.forEach(([g, ro, up], i) => {
    const x = 180 + i * 300;
    out += r(x - 120, 170, 240, 320, "#fff", { stroke: LINE });
    out += t(x, 420, g, { size: 230, weight: 400, anchor: "middle" });
    out += up
      ? p(
          `M${x - 70} 410 Q${x - 10} 370 ${x + 80} 230`,
          "none",
          RED,
          8,
          ' marker-end="url(#arR)" opacity=".85"',
        )
      : p(
          `M${x + 70} 230 Q${x + 60} 340 ${x - 40} 420`,
          "none",
          TEAL,
          8,
          ' marker-end="url(#arT)" opacity=".85"',
        );
    out += t(x, 540, ro, {
      size: 34,
      weight: 700,
      anchor: "middle",
      fill: up ? RED : TEAL,
    });
    out += t(x, 585, up ? "最後一筆 往上挑" : "最後一筆 往下撇", {
      size: 24,
      anchor: "middle",
      fill: MUTE,
    });
  });
  return out;
}
const ROLE = {
  N: ["#dcebe7", TEAL, "名詞"],
  P: ["#f6e3dd", RED, "助詞"],
  V: [INK, "#fff", "述語"],
  A: ["#fde9b8", "#7a5410", "修飾"],
  X: ["#eceae3", MUTE, "其他"],
};
function structureChart(g, y = 300) {
  const total = g.blocks.reduce((n, [s]) => n + wide(s) * 52 + 40, 0),
    scale = Math.min(1, 1100 / total);
  let x = 640 - (total * scale) / 2,
    out = "";
  g.blocks.forEach(([s, role]) => {
    const w = (wide(s) * 52 + 24) * scale,
      [bg, fg] = ROLE[role];
    out += r(x, y, w, 120, bg, {
      stroke: role === "P" ? RED : "none",
      sw: role === "P" ? 3 : 0,
    });
    out += t(x + w / 2, y + 78, s, {
      size: Math.floor(46 * scale),
      weight: 700,
      fill: fg,
      anchor: "middle",
    });
    out += t(x + w / 2, y + 160, ROLE[role][2], {
      size: 20,
      fill: MUTE,
      anchor: "middle",
    });
    x += w + 16 * scale;
  });
  return (
    out +
    t(640, 560, "動詞、です 一定在最後；助詞（紅框）標示前面名詞的角色", {
      size: 24,
      fill: MUTE,
      anchor: "middle",
    })
  );
}
function kosoaChart() {
  let out = c(340, 400, 170, "#dcebe7") + c(840, 400, 170, "#f6e3dd");
  out += `<ellipse cx="590" cy="400" rx="560" ry="250" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="12 10"/>`;
  out += person(300, 520, {
    shirt: "#2f7f86",
    label: "我（說話者）",
    scale: 0.62,
  });
  out += person(880, 520, {
    shirt: "#c46d3c",
    label: "對方",
    scale: 0.62,
    hair: "#5a3a22",
  });
  out += t(340, 205, "これ・この", {
    size: 36,
    weight: 700,
    fill: TEAL,
    anchor: "middle",
  });
  out += t(840, 205, "それ・その", {
    size: 36,
    weight: 700,
    fill: RED,
    anchor: "middle",
  });
  out += t(1220, 170, "あれ・あの", {
    size: 36,
    weight: 700,
    fill: GOLD,
    anchor: "end",
  });
  out += t(1220, 206, "（離兩人都遠）", {
    size: 22,
    fill: MUTE,
    anchor: "end",
  });
  out += t(640, 690, "問「哪個」：どれ・どの", {
    size: 26,
    anchor: "middle",
    fill: MUTE,
  });
  return out;
}
function flowChart(g) {
  const n = g.steps.length,
    w = Math.min(230, (1120 - (n - 1) * 40) / n),
    gap = (1120 - n * w) / Math.max(1, n - 1);
  let out = "";
  g.steps.forEach(([a, b], i) => {
    const x = 80 + i * (w + gap);
    out += r(x, 260, w, 200, i === n - 1 ? INK : "#fff", {
      stroke: i === n - 1 ? "none" : LINE,
    });
    out +=
      c(x + 34, 296, 20, RED) +
      t(x + 34, 304, i + 1, {
        size: 22,
        weight: 700,
        fill: "#fff",
        anchor: "middle",
      });
    out += t(x + w / 2, 360, a, {
      size: fit(a, w - 30, 32),
      weight: 700,
      anchor: "middle",
      fill: i === n - 1 ? "#fff" : INK,
    });
    out += t(x + w / 2, 420, b, {
      size: fit(b, w - 30, 26),
      anchor: "middle",
      fill: i === n - 1 ? "#f6e3dd" : RED,
    });
    if (i < n - 1)
      out += p(
        `M${x + w + 6} 360 L${x + w + gap - 8} 360`,
        "none",
        INK,
        4,
        ' marker-end="url(#ar)"',
      );
  });
  return out;
}
function mapChart() {
  let out = r(80, 130, 1120, 540, "#eef0e6", { rx: 20 });
  out +=
    r(560, 130, 90, 540, "#fff", { rx: 0 }) +
    r(80, 300, 1120, 80, "#fff", { rx: 0 }) +
    r(80, 500, 1120, 80, "#fff", { rx: 0 });
  for (let x = 100; x < 1200; x += 60)
    out +=
      r(x, 336, 30, 8, LINE, { rx: 2 }) + r(x, 536, 30, 8, LINE, { rx: 2 });
  const light = (x, y, n) =>
    r(x, y, 34, 70, INK, { rx: 8 }) +
    c(x + 17, y + 18, 9, RED) +
    c(x + 17, y + 46, 9, "#3a8f5a") +
    t(x + 50, y + 44, n, { size: 22, fill: MUTE });
  out += light(670, 600, "一つ目") + light(670, 400, "二つ目");
  out +=
    r(990, 170, 190, 110, "#fff", { stroke: TEAL, sw: 4 }) +
    t(1085, 240, "駅", { size: 46, weight: 700, fill: TEAL, anchor: "middle" });
  out += p(
    "M605 660 L605 340 L960 340",
    "none",
    RED,
    8,
    ' stroke-dasharray="18 12" marker-end="url(#arR)"',
  );
  out +=
    c(605, 660, 18, RED) +
    t(560, 668, "現在地", { size: 24, weight: 700, fill: RED, anchor: "end" });
  out +=
    t(380, 470, "① まっすぐ", { size: 30, weight: 700 }) +
    t(670, 285, "② 二つ目の信号を右", { size: 28, weight: 700 }) +
    t(975, 215, "③ 左に駅", { size: 28, weight: 700, anchor: "end" });
  return out;
}
function vocabChart(g) {
  const n = g.items.length,
    cols = n > 6 ? 4 : 3,
    rows = Math.ceil(n / cols),
    w = (1120 - (cols - 1) * 24) / cols,
    h = Math.min(220, (520 - (rows - 1) * 24) / rows);
  return g.items
    .map(([a, b], i) => {
      const x = 80 + (i % cols) * (w + 24),
        y = 140 + Math.floor(i / cols) * (h + 24);
      return (
        r(x, y, w, h, "#fff", { stroke: LINE }) +
        t(x + w / 2, y + h * 0.5, a, {
          size: fit(a, w - 40, 64),
          weight: 700,
          anchor: "middle",
        }) +
        t(x + w / 2, y + h * 0.82, b, {
          size: fit(b, w - 30, 26),
          fill: RED,
          anchor: "middle",
        })
      );
    })
    .join("");
}
function calendarChart(g) {
  let out = "";
  [..."月火水木金土日"].forEach((d, i) => {
    const x = 80 + i * 162,
      m = g.marks[i];
    out += r(x, 180, 146, 400, m ? "#fff" : "#f3f1ea", {
      stroke: m ? (m[0] === "✗" ? RED : TEAL) : LINE,
      sw: m ? 4 : 2,
    });
    out += t(x + 73, 240, d + "曜日", {
      size: 28,
      weight: 700,
      anchor: "middle",
      fill: i > 4 ? RED : INK,
    });
    if (m) {
      out += t(x + 73, 400, m[0], {
        size: 88,
        weight: 700,
        anchor: "middle",
        fill: m[0] === "✗" ? RED : TEAL,
      });
      out += t(x + 73, 500, m[1], {
        size: fit(m[1], 130, 24),
        anchor: "middle",
      });
    }
  });
  return out;
}
function ladderChart(g) {
  const n = g.steps.length,
    w = 1120 / n;
  return (
    g.steps
      .map(([a, b], i) => {
        const x = 80 + i * w,
          h = 140 + (i * 360) / Math.max(1, n - 1),
          y = 660 - h;
        return (
          r(
            x + 6,
            y,
            w - 12,
            h,
            i === n - 1 ? INK : i ? SERIES.C.soft : "#fff",
            { stroke: LINE },
          ) +
          t(x + w / 2, y + 60, a, {
            size: fit(a, w - 30, 32),
            weight: 700,
            anchor: "middle",
            fill: i === n - 1 ? "#fff" : INK,
          }) +
          t(x + w / 2, y + 104, b, {
            size: fit(b, w - 30, 22),
            anchor: "middle",
            fill: i === n - 1 ? "#f6e3dd" : RED,
          })
        );
      })
      .join("") +
    t(1160, 130, "越往右越正式、越有距離", {
      size: 22,
      fill: MUTE,
      anchor: "end",
    })
  );
}
function bodyChart() {
  let out = person(640, 640, { shirt: "#2f7f86", scale: 1.25 });
  const tag = (x1, y1, x2, y2, ja, zh) =>
    p(`M${x1} ${y1} L${x2} ${y2}`, "none", RED, 3) +
    c(x1, y1, 7, RED) +
    t(x2 + (x2 > 640 ? 12 : -12), y2 + 10, ja, {
      size: 34,
      weight: 700,
      anchor: x2 > 640 ? "start" : "end",
    }) +
    t(x2 + (x2 > 640 ? 12 : -12), y2 + 44, zh, {
      size: 22,
      fill: MUTE,
      anchor: x2 > 640 ? "start" : "end",
    });
  out += tag(640, 290, 360, 210, "頭（あたま）", "頭");
  out += tag(620, 345, 360, 330, "目（め）", "眼睛");
  out += tag(640, 410, 920, 360, "のど", "喉嚨");
  out += tag(640, 520, 920, 500, "おなか", "肚子");
  out += tag(560, 500, 360, 520, "手（て）", "手");
  return (
    out +
    t(640, 700, "［部位］が痛いです", {
      size: 28,
      weight: 700,
      anchor: "middle",
      fill: RED,
    })
  );
}
function giveChart() {
  let out = person(640, 600, {
    shirt: "#2f7f86",
    label: "私（我方）",
    scale: 0.7,
  });
  out += person(1040, 600, {
    shirt: "#c46d3c",
    hair: "#5a3a22",
    label: "友達",
    scale: 0.6,
  });
  out += person(240, 600, { shirt: "#7d4f9e", label: "姉・先生", scale: 0.6 });
  out +=
    p("M720 360 L960 360", "none", TEAL, 8, ' marker-end="url(#arT)"') +
    t(840, 340, "あげる", {
      size: 36,
      weight: 700,
      fill: TEAL,
      anchor: "middle",
    });
  out +=
    p("M320 330 L560 330", "none", RED, 8, ' marker-end="url(#arR)"') +
    t(440, 310, "くれる", {
      size: 36,
      weight: 700,
      fill: RED,
      anchor: "middle",
    });
  out +=
    p(
      "M320 400 Q440 450 560 400",
      "none",
      GOLD,
      6,
      ' stroke-dasharray="10 8" marker-end="url(#ar)"',
    ) +
    t(440, 480, "もらう", {
      size: 30,
      weight: 700,
      fill: "#7a5410",
      anchor: "middle",
    });
  return (
    out +
    t(640, 160, "東西往「我」來＝くれる，從「我」出去＝あげる", {
      size: 30,
      weight: 700,
      anchor: "middle",
    }) +
    t(
      640,
      210,
      "もらう＝站在「我」的角度說「收到」：先生に辞書をもらいました",
      { size: 24, anchor: "middle", fill: "#7a5410" },
    )
  );
}
function routeChart(g) {
  const n = g.parts.length,
    w = 1120 / n;
  let out = r(80, 380, 1120, 18, LINE, { rx: 9 });
  g.parts.forEach(([a, b], i) => {
    const x = 80 + i * w + w / 2,
      particle = a.match(/(に|から|で|へ|まで)$/);
    out += c(x, 389, 22, i === n - 1 ? INK : RED);
    const stem = particle ? a.slice(0, -particle[0].length) : a;
    out += t(x, 320, stem, {
      size: fit(a, w - 20, 40),
      weight: 700,
      anchor: "middle",
    });
    if (particle)
      out += t(x, 270, particle[0], {
        size: 40,
        weight: 700,
        fill: RED,
        anchor: "middle",
      });
    out += t(x, 470, b, { size: 26, fill: MUTE, anchor: "middle" });
  });
  return (
    out +
    t(640, 600, "時間に → 起點から → 手段で → 方向へ → 動詞", {
      size: 28,
      anchor: "middle",
      fill: TEAL,
      weight: 700,
    })
  );
}
const CHARTS = {
  kana: kanaChart,
  vowel: vowelChart,
  table: tableChart,
  voicing: voicingChart,
  mora: moraChart,
  pitch: pitchChart,
  shape: shapeChart,
  structure: structureChart,
  kosoa: kosoaChart,
  flow: flowChart,
  map: mapChart,
  vocab: vocabChart,
  calendar: calendarChart,
  ladder: ladderChart,
  body: bodyChart,
  give: giveChart,
  route: routeChart,
};
const DEFAULT_TITLE = {
  kana: "五十音表",
  vowel: "五個母音：舌位與口形",
  shape: "易混片假名：看最後一筆",
  kosoa: "こ・そ・あ・ど：以說話雙方為中心",
  map: "問路：路線圖",
  body: "身體部位",
  give: "授受動詞的箭頭",
};
export const chartTitle = (g) => g.title || DEFAULT_TITLE[g.type] || "";
export function chart(g, ep) {
  if (!CHARTS[g.type]) throw new Error("unknown chart " + g.type);
  return frame(CHARTS[g.type](g), { title: chartTitle(g), ep });
}

// ───────── 人物與場景插圖 ─────────
const SKIN = "#f3c9a5";
export function person(x, y, o = {}) {
  const s = o.scale || 1,
    shirt = o.shirt || "#2f7f86",
    hair = o.hair || "#2b2b2b";
  let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
  g += r(-78, -190, 156, 190, shirt, { rx: 60 });
  if (o.apron) g += r(-50, -150, 100, 150, o.apron, { rx: 16 });
  if (o.coat) g += p("M-20 -186 L0 -120 L20 -186", "none", "#c9d4d2", 5);
  if (o.tie) g += p("M0 -180 L-10 -120 L0 -100 L10 -120 Z", o.tie, "none", 0);
  g += c(0, -250, 64, SKIN);
  g += o.long
    ? p(
        "M-66 -250 Q-70 -330 0 -322 Q70 -330 66 -250 L70 -170 L46 -170 L44 -270 Q0 -280 -44 -270 L-46 -170 L-70 -170 Z",
        hair,
        "none",
        0,
      )
    : p(
        "M-66 -252 Q-62 -330 0 -322 Q62 -330 66 -252 Q40 -290 0 -284 Q-40 -290 -66 -252 Z",
        hair,
        "none",
        0,
      );
  if (o.cap)
    g +=
      p("M-70 -280 Q0 -350 70 -280 Z", o.cap, "none", 0) +
      r(-80, -286, 160, 14, o.cap, { rx: 7 });
  g +=
    c(-22, -248, 6, INK) +
    c(22, -248, 6, INK) +
    p("M-18 -218 Q0 -204 18 -218", "none", INK, 4);
  g +=
    c(-36, -226, 9, "#f0a8a0", ' opacity=".6"') +
    c(36, -226, 9, "#f0a8a0", ' opacity=".6"');
  if (o.phone) g += r(52, -170, 34, 60, INK, { rx: 6 });
  g += `</g>`;
  if (o.label)
    g +=
      r(x - 90, y + 12, 180, 44, "#fff", { stroke: LINE, rx: 22 }) +
      t(x, y + 43, o.label, { size: 24, weight: 700, anchor: "middle" });
  return g;
}
export const STYLE = {
  林: { shirt: "#2f7f86" },
  田中: { shirt: "#2b3f66", tie: RED },
  佐藤: { shirt: "#c46d3c", hair: "#5a3a22", long: true },
  前輩: { shirt: "#444f63", tie: GOLD },
  上司: { shirt: "#2b3f66", tie: GOLD, hair: "#6b6b6b" },
  同事: { shirt: "#7d4f9e", long: true },
  店長: { shirt: "#3f4a3c", apron: "#8a6a3c" },
  審查官: { shirt: "#22345a", cap: "#22345a" },
  警察: { shirt: "#22345a", cap: "#22345a" },
  醫生: { shirt: "#ffffff", coat: true, hair: "#4a4a4a" },
  職員: { shirt: "#5c6f8a", tie: "#2b3f66" },
  仲介: { shirt: "#2b3f66", tie: TEAL },
  站員: { shirt: "#1f4a7a", cap: "#1f4a7a" },
  櫃台: { shirt: "#5a2a3a", long: true },
  路人: { shirt: "#8a8f3c", hair: "#5a3a22" },
  店員: { shirt: "#e9e4d8", apron: TEAL },
  示範: { shirt: SERIES.K.color, long: true },
};
const PLACE = {
  studio: { wall: "#f3efe4", floor: "#d9cdb5" },
  airport: { wall: "#e6eef5", floor: "#c9d3dc", sign: "入国審査 IMMIGRATION" },
  station: { wall: "#e9eef0", floor: "#b9bfc2", sign: "3番線　渋谷・新宿方面" },
  street: { wall: "#dcecf5", floor: "#9aa3a6" },
  hotel: { wall: "#efe6d8", floor: "#b49a7a", sign: "FRONT　フロント" },
  konbini: { wall: "#f4f6f2", floor: "#d8dcd4", sign: "コンビニ" },
  cafe: { wall: "#efe3d2", floor: "#a77b55", sign: "喫茶　コーヒー" },
  ramen: { wall: "#f1e6d2", floor: "#8a5a3a", sign: "ラーメン" },
  izakaya: { wall: "#3d2b25", floor: "#5a3d2e", sign: "居酒屋" },
  register: { wall: "#f0e9de", floor: "#b99a78", sign: "レジ　お会計" },
  restaurant: { wall: "#f3ead9", floor: "#b5916b", sign: "食堂" },
  clothing: { wall: "#f4efef", floor: "#d6c8c2", sign: "試着室" },
  drugstore: { wall: "#eef6f0", floor: "#cfd9d2", sign: "ドラッグストア　薬" },
  koban: { wall: "#dfe9f2", floor: "#9aa3a6", sign: "交番 KOBAN" },
  post: { wall: "#f6ece6", floor: "#cdbfb5", sign: "〒 郵便局" },
  party: { wall: "#f6efe0", floor: "#c9b28c", sign: "ようこそ" },
  park: { wall: "#dff0f7", floor: "#9ccf8a" },
  phone: { wall: "#eef0f4", floor: "#d0d4dc" },
  office: { wall: "#eef1f3", floor: "#b8bec4", sign: "OFFICE" },
  home: { wall: "#f5ecdc", floor: "#c8a878", sign: "玄関" },
  apartment: { wall: "#eef3ea", floor: "#c4cbb8", sign: "不動産　物件情報" },
  cityhall: { wall: "#eef0ea", floor: "#c2c6bc", sign: "区役所　3番窓口" },
  clinic: { wall: "#eef7f6", floor: "#cfe0dd", sign: "受付　クリニック" },
  shop: { wall: "#eef1f8", floor: "#c8ccd8", sign: "スマホ　SHOP" },
  neighborhood: { wall: "#e2eef5", floor: "#b8b2a6", sign: "ごみ集積所" },
  interview: { wall: "#f1efe9", floor: "#b9a98e", sign: "面接" },
  farewell: { wall: "#f7dcc4", floor: "#9a8f86", sign: "出発 DEPARTURES" },
  souvenir: { wall: "#f6eadc", floor: "#c4a27c", sign: "お土産" },
};
function props(place, ep) {
  const counter = (y = 470, color = "#8a6a4a") =>
    r(140, y, 1000, 90, color, { rx: 8 }) +
    r(120, y - 14, 1040, 22, "#5c4630", { rx: 6 });
  const shelf = (x, colors) =>
    r(x, 170, 220, 300, "#fff", { stroke: LINE }) +
    [0, 1, 2]
      .map(
        (k) =>
          r(x + 10, 190 + k * 95, 200, 6, LINE, { rx: 2 }) +
          colors
            .map((col, i) =>
              r(x + 18 + i * 48, 146 + k * 95 + 44, 38, 50, col, { rx: 6 }),
            )
            .join(""),
      )
      .join("");
  const win = (x, y, w, h) =>
    r(x, y, w, h, "#cfe6f3", { stroke: "#fff", sw: 8 });
  switch (place) {
    case "studio": {
      const kanaLine = ep.lines
        .slice(0, 4)
        .map((l) => plain(l[1]))
        .join("　");
      return (
        r(220, 120, 840, 300, "#24453f", {
          rx: 12,
          stroke: "#8a6a4a",
          sw: 12,
        }) +
        t(640, 270, kanaLine, {
          size: fit(kanaLine, 760, 80),
          weight: 700,
          fill: "#fff",
          anchor: "middle",
        }) +
        t(
          640,
          360,
          ep.lines
            .slice(0, 4)
            .map((l) => l[2].replace(/（.*）/, ""))
            .join("　"),
          { size: 28, fill: "#cfe0d8", anchor: "middle" },
        )
      );
    }
    case "airport":
      return (
        win(160, 130, 960, 200) +
        p(
          "M760 220 L900 200 L940 180 L950 200 L1010 196 L1020 210 L950 220 L930 250 L910 250 L920 220 L790 236 Z",
          "#fff",
          "#8aa0b4",
          2,
        ) +
        counter(470, "#3c4c63")
      );
    case "station":
      return (
        r(80, 150, 1120, 230, "#7fa59a", { rx: 30 }) +
        [0, 1, 2, 3, 4].map((i) => win(140 + i * 210, 190, 150, 110)).join("") +
        r(80, 380, 1120, 20, "#f2c230", { rx: 0 }) +
        r(1060, 420, 120, 200, "#2f4f8f", { rx: 10 }) +
        r(1080, 450, 80, 60, "#cfe6f3", { rx: 6 })
      );
    case "street":
      return (
        [0, 1, 2, 3, 4, 5]
          .map((i) =>
            r(
              80 + i * 190,
              120 + (i % 3) * 40,
              160,
              340 - (i % 3) * 40,
              ["#c9d6dc", "#e3d6c4", "#d4dccf"][i % 3],
              { rx: 6 },
            ),
          )
          .join("") +
        r(80, 560, 1120, 20, "#fff", { rx: 0 }) +
        [0, 1, 2, 3, 4, 5, 6, 7]
          .map((i) => r(400 + i * 60, 600, 36, 100, "#fff", { rx: 2 }))
          .join("") +
        r(1090, 260, 40, 110, INK, { rx: 10 }) +
        c(1110, 290, 13, RED) +
        c(1110, 340, 13, "#3a8f5a") +
        r(140, 380, 200, 60, TEAL, { rx: 8 }) +
        t(240, 422, "駅 →", {
          size: 32,
          weight: 700,
          fill: "#fff",
          anchor: "middle",
        })
      );
    case "hotel":
      return (
        r(840, 150, 300, 220, "#6b4a30", { rx: 8 }) +
        [0, 1, 2, 3, 4, 5]
          .map((i) =>
            c(890 + (i % 3) * 100, 210 + Math.floor(i / 3) * 90, 16, GOLD),
          )
          .join("") +
        counter(470, "#6b4a30") +
        c(300, 456, 22, GOLD)
      );
    case "konbini":
      return (
        shelf(100, [RED, GOLD, TEAL, "#2f4f8f"]) +
        shelf(960, ["#3a8f5a", RED, GOLD, "#7d4f9e"]) +
        counter(480, "#d8dcd4") +
        r(380, 400, 120, 80, INK, { rx: 8 })
      );
    case "cafe":
      return (
        r(150, 130, 360, 200, "#2b2b2b", { rx: 10, stroke: "#8a6a4a", sw: 8 }) +
        t(330, 190, "MENU", {
          size: 30,
          weight: 700,
          fill: "#fff",
          anchor: "middle",
        }) +
        t(330, 240, "アイスコーヒー", {
          size: 26,
          fill: "#fff",
          anchor: "middle",
        }) +
        t(330, 290, "ホットコーヒー", {
          size: 26,
          fill: "#fff",
          anchor: "middle",
        }) +
        counter(480) +
        r(860, 400, 90, 80, "#fff", { rx: 10 }) +
        p(
          "M880 390 Q890 360 880 330 M910 390 Q920 360 910 330",
          "none",
          "#bbb",
          4,
        )
      );
    case "ramen":
      return (
        r(140, 120, 1000, 120, "#24315a", { rx: 0 }) +
        [0, 1, 2, 3]
          .map((i) =>
            r(160 + i * 250, 120, 230, 120, i % 2 ? "#24315a" : "#2c3b6b", {
              rx: 0,
            }),
          )
          .join("") +
        t(640, 200, "ラーメン", {
          size: 60,
          weight: 700,
          fill: "#fff",
          anchor: "middle",
        }) +
        counter(480) +
        [0, 1]
          .map(
            (i) =>
              c(590 + i * 100, 470, 40, "#fff") +
              p(
                `M${575 + i * 100} 420 Q${585 + i * 100} 390 ${575 + i * 100} 360 M${605 + i * 100} 420 Q${615 + i * 100} 390 ${605 + i * 100} 360`,
                "none",
                "#ccc",
                4,
              ),
          )
          .join("")
      );
    case "izakaya":
      return (
        [0, 1, 2, 3]
          .map(
            (i) =>
              `<ellipse cx="${260 + i * 250}" cy="200" rx="56" ry="74" fill="${RED}"/>` +
              t(260 + i * 250, 214, "酒", {
                size: 40,
                weight: 700,
                fill: "#fff",
                anchor: "middle",
              }),
          )
          .join("") +
        counter(490, "#6b4a30") +
        [0, 1]
          .map(
            (i) =>
              r(560 + i * 120, 400, 70, 100, GOLD, { rx: 8 }) +
              r(560 + i * 120, 396, 70, 24, "#fff", { rx: 8 }),
          )
          .join("")
      );
    case "register":
    case "restaurant":
      return (
        win(160, 130, 340, 220) +
        counter(480) +
        r(860, 390, 200, 90, INK, { rx: 8 }) +
        r(880, 400, 160, 40, "#9cd1c4", { rx: 4 })
      );
    case "clothing":
      return (
        p("M140 170 L560 170", "none", "#8a8f98", 8) +
        [0, 1, 2, 3, 4]
          .map(
            (i) =>
              p(
                `M${180 + i * 80} 170 L${180 + i * 80} 190`,
                "none",
                "#8a8f98",
                4,
              ) +
              r(
                150 + i * 80,
                190,
                64,
                150,
                [RED, TEAL, GOLD, "#2f4f8f", "#7d4f9e"][i],
                { rx: 12 },
              ),
          )
          .join("") +
        r(880, 140, 220, 340, "#cfe6f3", { stroke: "#8a8f98", sw: 6 }) +
        r(840, 120, 300, 30, "#7d4f9e", { rx: 6 })
      );
    case "drugstore":
      return (
        shelf(100, ["#fff", "#9cd1c4", "#f6e3dd", "#fde9b8"]) +
        shelf(960, ["#9cd1c4", "#fff", "#fde9b8", "#f6e3dd"]) +
        r(600, 160, 80, 80, "#3a8f5a", { rx: 8 }) +
        r(626, 172, 28, 56, "#fff", { rx: 2 }) +
        r(612, 186, 56, 28, "#fff", { rx: 2 }) +
        counter(500, "#d8dcd4")
      );
    case "koban":
      return (
        r(360, 140, 560, 330, "#fff", { stroke: "#8a8f98", sw: 4, rx: 8 }) +
        p("M340 150 L640 90 L940 150 Z", "#5c6f8a", "none", 0) +
        c(640, 120, 16, RED) +
        r(560, 300, 160, 170, "#cfe6f3", { rx: 4 })
      );
    case "post":
      return (
        r(1010, 300, 140, 270, RED, { rx: 30 }) +
        r(1040, 340, 80, 14, "#fff", { rx: 6 }) +
        t(1080, 450, "〒", {
          size: 60,
          weight: 700,
          fill: "#fff",
          anchor: "middle",
        }) +
        counter(480, "#cdbfb5") +
        r(300, 400, 160, 80, "#c8a878", { rx: 6 })
      );
    case "party":
      return (
        p("M100 140 Q340 220 640 140 Q940 220 1180 140", "none", GOLD, 4) +
        [0, 1, 2, 3, 4, 5, 6]
          .map((i) =>
            p(
              `M${170 + i * 160} ${160 + (i % 2) * 20} l20 40 l20 -40 z`,
              [RED, TEAL, GOLD][i % 3],
              "none",
              0,
            ),
          )
          .join("") +
        r(440, 470, 400, 40, "#8a6a4a", { rx: 8 }) +
        [0, 1, 2]
          .map((i) =>
            r(520 + i * 90, 410, 40, 60, ["#fde9b8", "#f6e3dd", "#9cd1c4"][i], {
              rx: 6,
            }),
          )
          .join("")
      );
    case "park":
      return (
        c(1100, 160, 50, "#f2c230") +
        [0, 1, 2]
          .map(
            (i) =>
              r(150 + i * 420, 330, 30, 140, "#7a5a3a", { rx: 4 }) +
              c(165 + i * 420, 290, 90, "#5aa36a"),
          )
          .join("") +
        r(480, 520, 320, 30, "#8a6a4a", { rx: 6 })
      );
    case "office":
    case "interview":
      return (
        win(140, 130, 300, 220) +
        win(840, 130, 300, 220) +
        r(380, 480, 520, 30, "#8a6a4a", { rx: 6 }) +
        r(560, 390, 160, 100, INK, { rx: 8 }) +
        r(572, 400, 136, 70, "#9cd1c4", { rx: 4 })
      );
    case "home":
      return (
        r(140, 130, 300, 420, "#a77b55", { rx: 8 }) +
        c(410, 350, 10, GOLD) +
        r(100, 560, 1080, 40, "#8a6a4a", { rx: 0 }) +
        [0, 1]
          .map((i) => r(560 + i * 70, 590, 54, 24, INK, { rx: 10 }))
          .join("") +
        r(980, 300, 70, 160, "#3a8f5a", { rx: 30 }) +
        r(990, 450, 50, 60, "#c46d3c", { rx: 6 })
      );
    case "apartment":
      return (
        r(160, 150, 360, 300, "#fff", { stroke: "#8a8f98", sw: 4 }) +
        p(
          "M180 170 L340 170 L340 300 L180 300 Z M340 170 L500 170 L500 300 M180 300 L180 430 L500 430 L500 300",
          "none",
          "#8a8f98",
          4,
        ) +
        t(260, 250, "洋室", { size: 26, fill: MUTE, anchor: "middle" }) +
        t(420, 250, "K", { size: 26, fill: MUTE, anchor: "middle" }) +
        t(340, 380, "1K・駅徒歩5分", {
          size: 28,
          weight: 700,
          anchor: "middle",
        }) +
        counter(480, "#c4cbb8")
      );
    case "cityhall":
      return (
        [0, 1, 2]
          .map(
            (i) =>
              r(160 + i * 340, 160, 300, 90, i === 2 ? TEAL : "#fff", {
                stroke: LINE,
              }) +
              t(310 + i * 340, 218, i + 1 + "番窓口", {
                size: 34,
                weight: 700,
                anchor: "middle",
                fill: i === 2 ? "#fff" : INK,
              }),
          )
          .join("") + counter(480, "#c2c6bc")
      );
    case "clinic":
      return (
        r(160, 150, 120, 120, "#3a8f5a", { rx: 10 }) +
        r(205, 165, 30, 90, "#fff", { rx: 2 }) +
        r(175, 195, 90, 30, "#fff", { rx: 2 }) +
        counter(480, "#cfe0dd") +
        r(900, 420, 200, 60, "#9cd1c4", { rx: 12 })
      );
    case "shop":
      return (
        [0, 1, 2, 3]
          .map(
            (i) =>
              r(220 + i * 230, 180, 90, 160, INK, { rx: 14 }) +
              r(
                230 + i * 230,
                196,
                70,
                120,
                ["#9cd1c4", "#f6e3dd", "#fde9b8", "#dcebe7"][i],
                { rx: 6 },
              ),
          )
          .join("") + counter(480, "#c8ccd8")
      );
    case "neighborhood":
      return (
        r(120, 140, 600, 340, "#e8e2d6", { rx: 6 }) +
        [0, 1]
          .map(
            (i) =>
              r(170 + i * 280, 200, 160, 280, "#8a6a4a", { rx: 6 }) +
              t(250 + i * 280, 250, 203 + i, {
                size: 30,
                weight: 700,
                fill: "#fff",
                anchor: "middle",
              }),
          )
          .join("") +
        r(1010, 380, 110, 150, "#3a8f5a", { rx: 14 }) +
        r(1135, 380, 110, 150, "#2f4f8f", { rx: 14 }) +
        t(1065, 470, "燃", {
          size: 44,
          weight: 700,
          fill: "#fff",
          anchor: "middle",
        }) +
        t(1190, 470, "資", {
          size: 44,
          weight: 700,
          fill: "#fff",
          anchor: "middle",
        })
      );
    case "farewell":
      return (
        c(640, 330, 120, "#f6b58a") +
        r(80, 380, 1120, 20, "#f2c230", { rx: 0 }) +
        r(1010, 470, 130, 150, "#c46d3c", { rx: 16 }) +
        r(1050, 450, 50, 30, "none", { stroke: INK, sw: 6, rx: 10 })
      );
    case "souvenir":
      return (
        shelf(100, [RED, "#3a8f5a", GOLD, "#f6e3dd"]) +
        shelf(960, ["#3a8f5a", "#3a8f5a", "#fde9b8", RED]) +
        counter(480, "#c4a27c") +
        r(560, 410, 160, 70, "#3a8f5a", { rx: 8 }) +
        t(640, 456, "抹茶", {
          size: 30,
          weight: 700,
          fill: "#fff",
          anchor: "middle",
        })
      );
  }
  return "";
}
// 兩行斷句：找最接近中間的標點，避免把詞切開
const splitAt = (chars) => {
  const mid = chars.length / 2,
    near = (re, range) => {
      let best = -1;
      chars.forEach(
        (ch, i) =>
          re.test(ch) &&
          i + 1 < chars.length - 1 &&
          Math.abs(i + 1 - mid) <= range &&
          (best < 0 || Math.abs(i + 1 - mid) < Math.abs(best - mid)) &&
          (best = i + 1),
      );
      return best;
    };
  let cut = near(/[、。！？…]/, chars.length / 3);
  if (cut < 0) cut = near(/[をにでがはもへと]/, chars.length / 4);
  if (cut < 0)
    for (
      cut = Math.ceil(mid);
      /[っゃゅょャュョァィゥェォーッ]/.test(chars[cut] || "") &&
      cut < chars.length - 1;
    )
      cut++;
  return cut;
};
function bubble(x, y, text, left) {
  const s = plain(text),
    size = 30,
    w = Math.min(560, wide(s) * size + 60),
    lines = wide(s) * size + 60 > 560 ? 2 : 1,
    h = lines * 44 + 40,
    bx = Math.max(40, Math.min(W - 40 - w, x - w / 2)),
    by = y - h;
  let out =
    r(bx, by, w, h, "#fff", { stroke: INK, sw: 3, rx: 24 }) +
    p(
      `M${x - 20} ${y - 2} L${x + (left ? 30 : -30)} ${y + 36} L${x + 20} ${y - 2}`,
      "#fff",
      INK,
      3,
    );
  out += r(x - 18, y - 6, 36, 8, "#fff", { rx: 0 });
  const chars = [...s],
    cut = lines === 2 ? splitAt(chars) : chars.length;
  out += t(bx + w / 2, by + 58, chars.slice(0, cut).join(""), {
    size,
    weight: 700,
    anchor: "middle",
    extra: ' lang="ja"',
  });
  if (lines === 2)
    out += t(bx + w / 2, by + 102, chars.slice(cut).join(""), {
      size,
      weight: 700,
      anchor: "middle",
      extra: ' lang="ja"',
    });
  return out;
}
export function sceneBody(ep, compact = false) {
  const pl = PLACE[ep.place] || PLACE.studio,
    roles = ep.roles || { A: "示範" };
  let out = `<rect width="${W}" height="${H}" fill="${pl.wall}"/><rect y="560" width="${W}" height="160" fill="${pl.floor}"/>`;
  out += props(ep.place, ep);
  if (pl.sign)
    out +=
      r(
        640 - (wide(pl.sign) * 32 + 60) / 2,
        40,
        wide(pl.sign) * 32 + 60,
        64,
        ep.place === "izakaya" ? "#f6e3dd" : INK,
        { rx: 10 },
      ) +
      t(640, 84, pl.sign, {
        size: 32,
        weight: 700,
        fill: ep.place === "izakaya" ? INK : "#fff",
        anchor: "middle",
      });
  const first = ep.lines[0],
    names = Object.keys(roles);
  if (ep.place === "phone") {
    out = `<rect width="${W}" height="${H}" fill="#eef0f4"/><rect width="640" height="${H}" fill="#e3ecf0"/><line x1="640" y1="0" x2="640" y2="${H}" stroke="#fff" stroke-width="10"/>`;
    names.forEach(
      (k, i) =>
        (out += person(i ? 960 : 320, 620, {
          ...STYLE[roles[k]],
          phone: true,
          label: roles[k],
        })),
    );
  } else if (ep.place === "studio") {
    out += person(1130, 600, { ...STYLE["示範"], label: "老師", scale: 0.75 });
  } else
    names.forEach((k, i) => {
      out += person(i ? 900 : 380, 640, {
        ...(STYLE[roles[k]] || STYLE["店員"]),
        label: roles[k],
      });
    });
  if (!compact && ep.place !== "studio") {
    const idx = names.indexOf(first[0]);
    out += bubble(
      ep.place === "phone" ? (idx ? 960 : 320) : idx ? 900 : 380,
      300,
      first[1],
      !idx,
    );
  }
  return out;
}
export const scene = (ep) =>
  frame(sceneBody(ep), {
    ep,
    label: (ep.place === "studio" ? "教學黑板：" : "情境插圖：") + ep.title,
  });
// 旅行手帳插畫。遠山、街景與列車共用，每站更換前景物件。
export function postcard(ep, role) {
  const id = ep.id,
    ink = "#193450",
    sun = "#ef6043",
    cream = "#fff6da",
    gold = "#ffbf47",
    jade = "#197c78",
    box = (x, y, w, h, f, d = 0) => r(x, y, w, h, f, { rx: d }),
    shape = (d, f) => p(d, f, "none", 0),
    repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const motif = {
    K01: "あ",
    K02: "ち",
    K03: "ぱ",
    K04: "っ",
    K05: "ア",
    P01: "は",
    P02: "の",
    P03: "に",
    P04: "を",
    P05: "へ",
    P06: "たい",
    P07: "て",
    P08: "贈",
    P09: "から",
    P10: "なら",
    C01: "pass",
    C02: "ticket",
    C03: "map",
    C04: "key",
    C05: "bag",
    C06: "cup",
    C07: "bowl",
    C08: "bowl",
    C09: "ticket",
    C10: "bowl",
    C11: "bag",
    C12: "med",
    C13: "bag",
    C14: "pass",
    C15: "mail",
    C16: "hello",
    C17: "cup",
    C18: "phone",
    C19: "mail",
    C20: "bag",
    C21: "key",
    C22: "pass",
    C23: "med",
    C24: "phone",
    C25: "hello",
    C26: "pass",
    C27: "ticket",
    C28: "phone",
    C29: "phone",
    C30: "mail",
  }[id];
  const art = {
    cup:
      p("M60 -40 Q142 -55 106 2 Q90 27 51 20", "none", cream, 18) +
      shape("M-88 -52 H86 Q85 72 0 72 Q-85 72 -88 -52", cream) +
      box(-108, 58, 216, 13, gold, 7) +
      p(
        "M-28 -80 q-19 -20 0 -48 M8 -80 q-19 -20 0 -48 M44 -80 q-19 -20 0 -48",
        "none",
        cream,
        8,
      ) +
      c(0, 0, 26, sun),
    bowl:
      p("M-72 -49 L108 -116 M-72 -40 L115 -86", "none", ink, 8) +
      c(-38, -30, 42, cream) +
      c(-38, -30, 22, gold) +
      box(-40, 51, 80, 18, cream) +
      shape("M-111 -30 H111 Q88 62 0 62 Q-88 62 -111 -30", sun) +
      box(-109, -24, 218, 9, cream),
    bag:
      p("M-40 -20 V-54 A40 40 0 0 1 40 -54 V-20", "none", ink, 12) +
      shape("M-73 -41 H73 L91 77 H-91Z", gold) +
      shape("M-73 -41 L-56 77 H-91Z", sun) +
      c(6, 13, 29, cream),
    phone:
      box(-59, -108, 118, 198, ink, 20) +
      box(-50, -90, 100, 158, cream, 9) +
      box(-37, -65, 97, 46, jade, 12) +
      box(-71, -4, 93, 42, sun, 12) +
      repeat(3, (i) => c(-47 + i * 22, 17, 5, cream)),
    mail:
      box(-105, -59, 210, 134, cream, 8) +
      p("M-99 -51 L0 21 99 -51", "none", sun, 8) +
      c(0, 19, 20, sun),
    key:
      c(-48, 0, 55, gold) +
      c(-50, 0, 27, ink) +
      box(-10, -11, 126, 24, gold) +
      box(89, 6, 25, 34, gold) +
      box(53, 6, 18, 25, gold),
    med:
      box(-80, -73, 160, 151, cream, 25) +
      box(-51, -99, 102, 28, ink, 7) +
      box(-15, -45, 30, 96, sun) +
      box(-48, -12, 96, 30, sun),
    ticket:
      box(-110, -60, 220, 140, gold, 14) +
      box(-110, -35, 220, 25, ink) +
      box(-91, 13, 80, 12, ink) +
      c(68, 35, 25, cream),
    map:
      shape(
        "M-97 -54 L-32 -77 L35 -50 L98 -78 V55 L35 82 L-32 55 L-97 81Z",
        cream,
      ) +
      shape("M-32 -77 L35 -50 V82 L-32 55Z", "#aad5c2") +
      shape("M0 40 Q-97 -70 0 -82 Q97 -70 0 40", sun) +
      c(0, -40, 19, cream),
    pass:
      box(-71, -105, 142, 189, ink, 11) +
      box(-62, -101, 3, 181, gold) +
      c(0, -23, 39, gold) +
      p("M-39 -23 H39 M0 -62 Q-35 -23 0 16 Q35 -23 0 -62", "none", ink, 4) +
      box(-35, 42, 70, 7, gold),
    hello:
      box(-109, -65, 218, 122, cream, 36) +
      shape("M30 49 L73 84 66 40", cream) +
      repeat(3, (i) => c(-46 + i * 46, -4, 12, sun)),
  };
  return (
    `<defs><clipPath id="window"><circle cx="240" cy="240" r="236"/></clipPath></defs><g clip-path="url(#window)">` +
    box(0, 0, 480, 480, "#9edbd8") +
    c(315, 133, 79, sun) +
    box(24, 99, 144, 12, cream, 6) +
    box(90, 78, 114, 13, cream, 7) +
    box(362, 153, 99, 10, cream, 5) +
    shape("M-30 293 L172 122 H203 L423 293", "#4077a1") +
    shape(
      "M109 176 L172 122 H203 L280 181 L225 164 211 188 180 155 162 176 151 161",
      cream,
    ) +
    shape("M0 219 Q104 269 194 231 T480 191 V310 H0", jade) +
    repeat(14, (i) => {
      let h = 22 + ((i * 17) % 65);
      return (
        box(i * 37, 298 - h, 34, h, i % 2 ? "#5fae9e" : "#368a89") +
        box(i * 37 + 8, 305 - h, 8, 9, cream)
      );
    }) +
    box(0, 311, 480, 175, ink) +
    box(0, 281, 480, 55, cream) +
    box(0, 320, 480, 9, sun) +
    repeat(11, (i) => box(i * 47, 289, 37, 23, ink, 4)) +
    p("M0 261 H480 M71 237 V349 M421 237 V349", "none", ink, 4) +
    shape("M0 360 Q130 300 243 449 L265 480 H0", jade) +
    shape("M480 336 Q371 350 240 480 H480", "#206363") +
    repeat(14, (i) =>
      c(i % 2 ? 38 + i * 10 : 440 - i * 9, 362 + i * 10, 5 + (i % 4), gold),
    ) +
    (role
      ? '<g clip-path="url(#window)">' +
        person(240, 598, {
          ...STYLE[role],
          scale: 1.26,
          phone: ep.place === "phone",
        }) +
        "</g>"
      : '<g transform="translate(244 336) rotate(-10)">' +
        (art[motif] ||
          c(0, -15, 111, cream) +
            t(0, 18, motif, {
              size: motif.length > 1 ? 76 : 108,
              anchor: "middle",
              weight: 800,
              fill: ink,
            })) +
        "</g>") +
    "</g>"
  );
}
export function thumb(ep) {
  const s = SERIES[ep.id[0]],
    [title, sub] = ep.title.split("："),
    ink = "#193450";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720" font-family="${FONT}" role="img" aria-label="${esc(ep.title)}">` +
    r(0, 0, W, H, "#fff9eb", { rx: 0 }) +
    r(0, 0, 18, H, s.color, { rx: 0 }) +
    c(93, 89, 18, "#ef6043") +
    t(130, 100, "東京日語散步   /   " + s.name + "   " + ep.id, {
      size: 30,
      fill: ink,
      weight: 700,
    }) +
    '<g transform="translate(730 88) scale(1.08)">' +
    postcard(ep) +
    "</g>" +
    t(73, 290, title, { size: fit(title, 642, 88), weight: 800, fill: ink }) +
    t(77, 383, sub || ep.key[0][1], {
      size: fit(sub || ep.key[0][1], 620, 41),
      weight: 600,
      fill: s.color,
    }) +
    r(78, 446, 90, 7, "#ef6043") +
    t(75, 545, ep.ja, { size: fit(ep.ja, 635, 56), weight: 700, fill: ink }) +
    t(77, 651, ep.level + "     /     中文講解   ·   日語跟讀", {
      size: 25,
      fill: "#495d68",
    }) +
    "</svg>"
  );
}
const wrapText = (s, x, y, width, size, o = {}, max = 4) => {
  const chars = [...plain(s)],
    per = Math.max(4, Math.floor(width / size)),
    out = [];
  for (let i = 0; i < chars.length && out.length < max; i += per)
    out.push(
      t(x, y + out.length * (size + 14), chars.slice(i, i + per).join(""), {
        size,
        ...o,
      }),
    );
  return out.join("");
};
export function keyCard(ep, i) {
  const [ja, zh, note] = ep.key[i],
    col = SERIES[ep.id[0]].color;
  let out = r(80, 150, 1120, 250, "#fff", { stroke: col, sw: 4 });
  out += t(640, 285, ja, {
    size: fit(ja, 1040, 84),
    weight: 800,
    anchor: "middle",
    fill: col,
    extra: ' lang="ja"',
  });
  out += t(640, 360, zh, {
    size: 34,
    weight: 700,
    anchor: "middle",
    fill: RED,
  });
  out += wrapText(note, 100, 470, 1080, 32);
  return frame(out, { title: "重點 " + (i + 1) + "：" + zh, ep });
}
// v4：本集單字與實用加碼卡
export function wordsCard(ep) {
  const col = SERIES[ep.id[0]].color;
  let out = "";
  ep.words.forEach(([ja, zh], i) => {
    const y = 140 + i * 104;
    out +=
      r(120, y, 1040, 88, "#fff", { stroke: LINE }) +
      c(180, y + 44, 28, col) +
      t(180, y + 54, i + 1, {
        size: 28,
        weight: 700,
        fill: "#fff",
        anchor: "middle",
      }) +
      t(240, y + 58, plain(ja), {
        size: fit(plain(ja), 520, 44),
        weight: 800,
        extra: ' lang="ja"',
      }) +
      t(1120, y + 56, zh, {
        size: fit(zh, 340, 30),
        anchor: "end",
        fill: MUTE,
      });
  });
  return frame(out, { title: "本集單字", ep });
}
export function moreCard(ep) {
  const col = SERIES[ep.id[0]].color;
  let out = "";
  ep.more.forEach(([ja, zh, tip], i) => {
    const y = 130 + i * 132;
    out +=
      r(80, y, 1120, 116, "#fff", { stroke: col, sw: 3 }) +
      t(110, y + 50, plain(ja), {
        size: fit(plain(ja), 640, 38),
        weight: 800,
        fill: col,
        extra: ' lang="ja"',
      }) +
      t(1170, y + 50, zh, {
        size: fit(zh, 380, 28),
        weight: 700,
        anchor: "end",
      }) +
      t(110, y + 94, tip, { size: fit(tip, 1060, 24), fill: MUTE });
  });
  return frame(out, { title: "實用加碼：這個情境還會用到", ep });
}
export function trapCard(ep) {
  const [wrong, right, why] = ep.trap;
  let out =
    r(80, 150, 540, 330, "#fff", { stroke: RED, sw: 5 }) +
    r(660, 150, 540, 330, "#fff", { stroke: TEAL, sw: 5 });
  out +=
    t(130, 240, "✗", { size: 80, weight: 700, fill: RED }) +
    t(710, 240, "✓", { size: 80, weight: 700, fill: TEAL });
  const wrap = (s, x, y, width, size, o = {}) => {
    const chars = [...plain(s)],
      per = Math.max(4, Math.floor(width / size)),
      out2 = [];
    for (let i = 0; i < chars.length && out2.length < 4; i += per)
      out2.push(
        t(x, y + out2.length * (size + 14), chars.slice(i, i + per).join(""), {
          size,
          ...o,
        }),
      );
    return out2.join("");
  };
  out +=
    wrap(wrong, 130, 320, 460, 32, { weight: 700 }) +
    wrap(right, 710, 320, 460, 40, {
      weight: 700,
      fill: TEAL,
      extra: ' lang="ja"',
    });
  out += wrap(why, 100, 550, 1080, 28, { fill: INK });
  return frame(out, { title: "中文母語者陷阱", ep });
}
export function quizCard(ep) {
  let out = "";
  ep.quiz.forEach(([q], i) => {
    const y = 150 + i * 160;
    out +=
      r(80, y, 960, 130, "#fff", { stroke: LINE }) +
      c(150, y + 65, 36, SERIES[ep.id[0]].color) +
      t(150, y + 78, i + 1, {
        size: 34,
        weight: 700,
        fill: "#fff",
        anchor: "middle",
      });
    out += t(210, y + 80, q, { size: fit(q, 800, 34), weight: 700 });
  });
  out +=
    c(1130, 390, 70, RED) +
    t(1130, 418, "3", {
      size: 84,
      weight: 800,
      fill: "#fff",
      anchor: "middle",
    }) +
    t(1130, 500, "秒內說出口", { size: 22, anchor: "middle", fill: MUTE });
  return frame(out, { title: "聽中文提示，核對日語答案", ep });
}
export function runtimeChart(ep, segs) {
  const total = segs.reduce((n, s) => n + s.sec, 0),
    colors = {
      hook: RED,
      goal: GOLD,
      blind: "#2f4f8f",
      read: TEAL,
      key: "#5aa36a",
      swap: "#7d4f9e",
      trap: "#c46d3c",
      quiz: RED,
      shadow: "#2f7f86",
      culture: GOLD,
      cta: INK,
      words: "#3a8f5a",
      more: "#b8422e",
      recap: "#6b5b95",
      recall: "#284e69",
      turn: "#98613b",
      focus: "#1c6754",
    };
  let x = 80,
    out = "",
    lab = 0;
  segs.forEach((s) => {
    const w = (1120 * s.sec) / total;
    out += r(x, 260, Math.max(1, w - 2), 110, colors[s.k], { rx: 4 });
    if (w > 54)
      out += t(x + w / 2, 330, Math.round(s.sec) + "s", {
        size: 20,
        weight: 700,
        fill: "#fff",
        anchor: "middle",
      });
    x += w;
  });
  const legend = [
    ...new Map(
      segs.map((s) => [s.k, s.name.replace(/ \d：.*/, "").replace(/：.*/, "")]),
    ).entries(),
  ];
  legend.forEach(([k, name], i) => {
    const lx = 80 + (i % 4) * 280,
      ly = 425 + Math.floor(i / 4) * 52;
    out +=
      r(lx, ly - 22, 26, 26, colors[k], { rx: 6 }) +
      t(lx + 40, ly, name, { size: 24 });
    lab++;
  });
  out += t(
    80,
    220,
    `總長 ${Math.floor(total / 60)} 分 ${String(Math.round(total % 60)).padStart(2, "0")} 秒・${segs.length} 個段落`,
    { size: 34, weight: 700 },
  );
  return frame(out, { title: "節奏表：本集時間配置", ep });
}
// 系列總覽圖
export function roadmap(order, eps) {
  let out = "";
  const by = Object.fromEntries(eps.map((e) => [e.id, e]));
  order.forEach((week, w) => {
    const x = 70 + (w % 5) * 232,
      y = 130 + Math.floor(w / 5) * 186;
    out += t(x, y + 18, "第 " + (w + 1) + " 週", {
      size: 22,
      weight: 700,
      fill: MUTE,
    });
    week.forEach((id, k) => {
      const s = SERIES[id[0]];
      out +=
        r(x, y + 30 + k * 48, 214, 42, s.soft, {
          stroke: s.color,
          sw: 2,
          rx: 8,
        }) +
        t(x + 12, y + 59 + k * 48, id, {
          size: 20,
          weight: 700,
          fill: s.color,
        }) +
        t(x + 64, y + 59 + k * 48, by[id].title, {
          size: fit(by[id].title, 140, 18),
        });
    });
  });
  return frame(out, {
    title: "15 週上片路線：每週 3 集，五十音 → 句型 → 會話交錯",
  });
}
export function runtimes(eps, secs) {
  const max = Math.max(...secs),
    bw = 1120 / eps.length;
  let out = [0, 120, 240, 360, 480, 600, 720, 840, 960, 1080, 1200]
    .filter((v) => v <= max + 60)
    .map(
      (v) =>
        `<line x1="80" x2="1200" y1="${620 - (v / (max + 60)) * 440}" y2="${620 - (v / (max + 60)) * 440}" stroke="${LINE}"/>` +
        t(70, 628 - (v / (max + 60)) * 440, v / 60 + " 分", {
          size: 18,
          fill: MUTE,
          anchor: "end",
        }),
    )
    .join("");
  eps.forEach((e, i) => {
    const h = (secs[i] / (max + 60)) * 440;
    out += r(80 + i * bw + 2, 620 - h, bw - 4, h, SERIES[e.id[0]].color, {
      rx: 3,
    });
    if (i % 5 === 0 || e.id === "K01")
      out += t(80 + i * bw + bw / 2, 650, e.id, {
        size: 15,
        fill: MUTE,
        anchor: "middle",
      });
  });
  Object.values(SERIES).forEach(
    (s, i) =>
      (out +=
        r(800 + i * 140, 130, 22, 22, s.color, { rx: 4 }) +
        t(830 + i * 140, 149, s.short, { size: 20 })),
  );
  return frame(out, { title: "45 集片長（分鐘）" });
}
