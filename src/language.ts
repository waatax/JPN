import { norm } from "./engine.ts";

// ---------- 假名 ----------
const table = (s: string): [string, string][] =>
  s
    .trim()
    .split(/\s+/)
    .map((x) => x.split(":") as [string, string]);
const basic = table(`あ:a い:i う:u え:e お:o か:ka き:ki く:ku け:ke こ:ko
さ:sa し:shi す:su せ:se そ:so た:ta ち:chi つ:tsu て:te と:to
な:na に:ni ぬ:nu ね:ne の:no は:ha ひ:hi ふ:fu へ:he ほ:ho
ま:ma み:mi む:mu め:me も:mo や:ya ゆ:yu よ:yo
ら:ra り:ri る:ru れ:re ろ:ro わ:wa を:o ん:n`);
const voiced =
  table(`が:ga ぎ:gi ぐ:gu げ:ge ご:go ざ:za じ:ji ず:zu ぜ:ze ぞ:zo
だ:da ぢ:ji づ:zu で:de ど:do ば:ba び:bi ぶ:bu べ:be ぼ:bo ぱ:pa ぴ:pi ぷ:pu ぺ:pe ぽ:po`);
const glide =
  table(`きゃ:kya きゅ:kyu きょ:kyo しゃ:sha しゅ:shu しょ:sho ちゃ:cha ちゅ:chu ちょ:cho
にゃ:nya にゅ:nyu にょ:nyo ひゃ:hya ひゅ:hyu ひょ:hyo みゃ:mya みゅ:myu みょ:myo りゃ:rya りゅ:ryu りょ:ryo
ぎゃ:gya ぎゅ:gyu ぎょ:gyo じゃ:ja じゅ:ju じょ:jo びゃ:bya びゅ:byu びょ:byo ぴゃ:pya ぴゅ:pyu ぴょ:pyo`);
export const kata = (s: string) =>
  s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96));
const loan =
  table(`ファ:fa フィ:fi フェ:fe フォ:fo ティ:ti ディ:di デュ:dyu ウィ:wi ウェ:we ウォ:wo
シェ:she ジェ:je チェ:che トゥ:tu ドゥ:du ヴァ:va`);
export type Kana = { id: string; ja: string; roma: string; set: string };
const make = (
  rows: [string, string][],
  set: string,
  p: string,
  f = (s: string) => s,
) => rows.map(([ja, roma], i) => ({ id: p + i, ja: f(ja), roma, set }));
// 片假名與平假名共用同一個音檔
export const kana: Kana[] = [
  ...make(basic, "平假名清音", "A"),
  ...make(voiced, "平假名濁音", "JD"),
  ...make(glide, "平假名拗音", "JY"),
  ...make(basic, "片假名清音", "A", kata),
  ...make(voiced, "片假名濁音", "JD", kata),
  ...make(glide, "片假名拗音", "JY", kata),
  ...make(loan, "外來語音", "JL"),
];
export const kanaSets = [...new Set(kana.map((k) => k.set))];
const same: Record<string, string> = {
  si: "shi",
  ti: "chi",
  tu: "tsu",
  hu: "fu",
  zi: "ji",
  di: "ji",
  du: "zu",
  dzu: "zu",
  o: "wo",
  nn: "n",
  sya: "sha",
  syu: "shu",
  syo: "sho",
  tya: "cha",
  tyu: "chu",
  tyo: "cho",
  zya: "ja",
  zyu: "ju",
  zyo: "jo",
  jya: "ja",
  jyu: "ju",
  jyo: "jo",
};
export function kanaOk(k: Kana, typed: string) {
  const t = typed.trim().toLowerCase();
  // 外來語的 ティ、トゥ 等音本身就寫作 ti、tu，不套用訓令式對照
  return t === k.roma || (k.set !== "外來語音" && same[t] === k.roma);
}

// ---------- 聽辨最小對立 ----------
export type Pair = {
  id: string;
  kind: string;
  a: string;
  b: string;
  za: string;
  zb: string;
};
const P = (kind: string, rows: string) =>
  rows
    .trim()
    .split("\n")
    .map((r) => [kind, ...r.trim().split(/\s+/)]);
export const pairs: Pair[] = [
  ...P(
    "長音",
    `おばさん おばあさん 阿姨 奶奶
おじさん おじいさん 叔叔 爺爺
ビル ビール 大樓 啤酒
ゆき ゆうき 雪 勇氣
ここ こうこう 這裡 高中
へや へいや 房間 平原`,
  ),
  ...P(
    "促音",
    `きて きって 請來 郵票
かこ かっこ 過去 括號
もと もっと 原本 更加
また まった 又 等了
せけん せっけん 世間 肥皂
いて いって 在（て形） 去（て形）`,
  ),
  ...P(
    "清濁音",
    `かき かぎ 柿子 鑰匙
てんき でんき 天氣 電
たいがく だいがく 退學 大學
きん ぎん 金 銀
くち ぐち 嘴巴 牢騷
また まだ 又 還沒`,
  ),
  ...P(
    "撥音與拗音",
    `かに かんい 螃蟹 簡易
きやく きゃく 規章 客人
びよういん びょういん 美容院 醫院
じゆう じゅう 自由 十
しゅじん しゅうじん 丈夫 囚犯
こな こんな 粉 這樣的`,
  ),
  ...P(
    "高低音",
    `箸が 橋が 筷子（高低低） 橋（低高低）
雨が 飴が 雨（高低低） 糖果（低高高）
牡蠣が 柿が 牡蠣（高低低） 柿子（低高高）
酒が 鮭が 酒（低高高） 鮭魚（高低低）
今が 居間が 現在（高低低） 客廳（低高低）
花が 鼻が 花（低高低） 鼻子（低高高）`,
  ),
].map(([kind, a, b, za, zb], i) => ({ id: "JP" + i, kind, a, b, za, zb }));

// ---------- 動詞與形容詞活用 ----------
export type Kind =
  "u" | "ru" | "suru" | "kuru" | "iku" | "aru" | "i" | "ii" | "na";
export type Word = [ja: string, kana: string, kind: Kind, zh: string];
const V = (kind: Kind, s: string): Word[] =>
  s
    .trim()
    .split(/\s+/)
    .map((x) => {
      const [ja, yomi, zh] = x.split(":");
      return [ja, yomi, kind, zh];
    });
export const verbs: Word[] = [
  ...V(
    "u",
    `書く:かく:寫 聞く:きく:聽、問 泳ぐ:およぐ:游泳 急ぐ:いそぐ:趕快 話す:はなす:說話 出す:だす:拿出 待つ:まつ:等 持つ:もつ:拿
死ぬ:しぬ:死 遊ぶ:あそぶ:玩 呼ぶ:よぶ:叫 読む:よむ:讀 飲む:のむ:喝 休む:やすむ:休息 買う:かう:買 使う:つかう:使用 手伝う:てつだう:幫忙
作る:つくる:製作 乗る:のる:搭乘 帰る:かえる:回去 入る:はいる:進入 走る:はしる:跑 切る:きる:切 知る:しる:知道`,
  ),
  ...V(
    "ru",
    `食べる:たべる:吃 見る:みる:看 起きる:おきる:起床 寝る:ねる:睡 教える:おしえる:教 開ける:あける:打開 借りる:かりる:借入 着る:きる:穿 覚える:おぼえる:記住 続ける:つづける:繼續`,
  ),
  ...V("iku", "行く:いく:去"),
  ...V("kuru", "来る:くる:來"),
  ...V(
    "suru",
    "する:する:做 勉強する:べんきょうする:學習 連絡する:れんらくする:聯絡",
  ),
];
export const adjectives: Word[] = [
  ...V(
    "i",
    "高い:たかい:高、貴 安い:やすい:便宜 寒い:さむい:冷 忙しい:いそがしい:忙 楽しい:たのしい:開心 新しい:あたらしい:新",
  ),
  ...V("ii", "いい:いい:好"),
  ...V(
    "na",
    "静か:しずか:安靜 便利:べんり:方便 元気:げんき:有精神 大切:たいせつ:重要 簡単:かんたん:簡單",
  ),
];
const rows: Record<string, string> = {
  う: "わいうえお",
  く: "かきくけこ",
  ぐ: "がぎぐげご",
  す: "さしすせそ",
  つ: "たちつてと",
  ぬ: "なにぬねの",
  ぶ: "ばびぶべぼ",
  む: "まみむめも",
  る: "らりるれろ",
};
const onbin: Record<string, string> = {
  う: "って",
  つ: "って",
  る: "って",
  く: "いて",
  ぐ: "いで",
  す: "して",
  ぬ: "んで",
  ぶ: "んで",
  む: "んで",
};
export const forms = [
  "ます形",
  "ました",
  "ません",
  "て形",
  "た形",
  "ない形",
  "なかった",
  "たい形",
  "可能形",
  "意向形",
  "ば形",
  "たら形",
  "命令形",
  "受身形",
  "使役形",
  "使役受身",
] as const;
export type Form = (typeof forms)[number];
export const formHelp: Record<Form, string> = {
  ます形: "禮貌說法，肯定",
  ました: "禮貌說法，過去",
  ません: "禮貌說法，否定",
  て形: "連接動作、請求",
  た形: "普通體過去",
  ない形: "普通體否定",
  なかった: "普通體過去否定",
  たい形: "想做",
  可能形: "能夠做",
  意向形: "一起做吧、打算做",
  ば形: "如果",
  たら形: "如果、做了之後",
  命令形: "命令",
  受身形: "被",
  使役形: "讓、叫人做",
  使役受身: "被迫做",
};
const td = (te: string, ta: string) =>
  te.slice(0, -1) + (te.endsWith("で") ? (ta === "た" ? "だ" : "だら") : ta);
export function conjugate(base: string, kind: Kind, form: Form): string {
  let a: string,
    i: string,
    e: string,
    o: string,
    te: string,
    passive: string,
    cause: string,
    can: string,
    order: string;
  if (kind === "suru") {
    const s = base.slice(0, -2);
    a = s + "し";
    i = s + "し";
    e = s + "すれ";
    o = s + "しよう";
    te = s + "して";
    passive = s + "される";
    cause = s + "させる";
    can = s + "できる";
    order = s + "しろ";
  } else if (kind === "kuru") {
    // 来る 的漢字不變、讀音改變，假名輸入時依序為 こ・き・く
    const k = base.startsWith("来"),
      s = base.slice(0, -2);
    const ko = s + (k ? "来" : "こ"),
      ki = s + (k ? "来" : "き"),
      ku = s + (k ? "来" : "く");
    a = ko;
    i = ki;
    e = ku + "れ";
    o = ko + "よう";
    te = ki + "て";
    passive = ko + "られる";
    cause = ko + "させる";
    can = ko + "られる";
    order = ko + "い";
  } else if (kind === "ru") {
    const s = base.slice(0, -1);
    a = s;
    i = s;
    e = s + "れ";
    o = s + "よう";
    te = s + "て";
    passive = s + "られる";
    cause = s + "させる";
    can = s + "られる";
    order = s + "ろ";
  } else {
    const s = base.slice(0, -1),
      r = rows[base.slice(-1)];
    a = s + r[0];
    i = s + r[1];
    e = s + r[3];
    o = s + r[4] + "う";
    te = s + (kind === "iku" ? "って" : onbin[base.slice(-1)]);
    passive = a + "れる";
    cause = a + "せる";
    can = e + "る";
    order = e;
  }
  switch (form) {
    case "ます形":
      return i + "ます";
    case "ました":
      return i + "ました";
    case "ません":
      return i + "ません";
    case "て形":
      return te;
    case "た形":
      return td(te, "た");
    case "ない形":
      return a + "ない";
    case "なかった":
      return a + "なかった";
    case "たい形":
      return i + "たい";
    case "可能形":
      return can;
    case "意向形":
      return o;
    case "ば形":
      return e + "ば";
    case "たら形":
      return td(te, "たら");
    case "命令形":
      return order;
    case "受身形":
      return passive;
    case "使役形":
      return cause;
    case "使役受身":
      return cause.slice(0, -1) + "られる";
  }
}
// 五段動詞的使役受身另有短形：書かされる。す 結尾不用短形。
export function shortForm(base: string, kind: Kind, form: Form) {
  if (
    form !== "使役受身" ||
    !["u", "iku"].includes(kind) ||
    base.endsWith("す")
  )
    return "";
  return conjugate(base, kind, "使役形").slice(0, -2) + "される";
}
export const adjForms = [
  "否定",
  "過去",
  "過去否定",
  "て形",
  "ば形",
  "修飾名詞",
  "修飾動詞",
] as const;
export function conjugateAdj(
  base: string,
  kind: Kind,
  form: (typeof adjForms)[number],
) {
  const n = adjForms.indexOf(form);
  if (kind === "na")
    return (
      base + ["じゃない", "だった", "じゃなかった", "で", "なら", "な", "に"][n]
    );
  const s = kind === "ii" ? "よ" : base.slice(0, -1);
  return n === 5
    ? base
    : s + ["くない", "かった", "くなかった", "くて", "ければ", "", "く"][n];
}
// 每個階段的活用範圍
export const formLevels: {
  stage: number;
  name: string;
  forms: Form[];
  adj: boolean;
}[] = [
  {
    stage: 1,
    name: "禮貌體",
    forms: ["ます形", "ました", "ません", "たい形"],
    adj: false,
  },
  {
    stage: 2,
    name: "普通體與て形",
    forms: ["て形", "た形", "ない形", "なかった"],
    adj: true,
  },
  {
    stage: 3,
    name: "可能、意向與條件",
    forms: ["可能形", "意向形", "ば形", "たら形"],
    adj: false,
  },
  {
    stage: 4,
    name: "受身與使役",
    forms: ["受身形", "使役形", "使役受身", "命令形"],
    adj: false,
  },
];
export type Ask = {
  shown: string;
  zh: string;
  form: string;
  help: string;
  answers: string[];
};
export function asks(stage: number): Ask[] {
  const level = formLevels.find((x) => x.stage === stage) ?? formLevels[0];
  const out: Ask[] = [];
  // 「死ぬ」唯一的 ぬ 動詞，只留在基本形；「知る」的可能、使役等形在日常幾乎不用
  for (const [ja, yomi, kind, zh] of verbs)
    for (const form of level.forms) {
      if (stage > 2 && ["死ぬ", "知る"].includes(ja)) continue;
      out.push({
        shown: ja,
        zh,
        form,
        help: formHelp[form],
        answers: [ja, yomi]
          .flatMap((b) => [conjugate(b, kind, form), shortForm(b, kind, form)])
          .filter(Boolean),
      });
    }
  if (level.adj)
    for (const [ja, yomi, kind, zh] of adjectives)
      for (const form of adjForms) {
        if (kind !== "na" && form === "修飾名詞") continue;
        const answers = [ja, yomi].map((b) => conjugateAdj(b, kind, form));
        if (kind === "na")
          answers.push(...answers.map((x) => x.replace("じゃ", "では")));
        if (kind === "na" && form === "ば形")
          answers.push(...[ja, yomi].map((b) => b + "ならば"));
        out.push({
          shown: ja,
          zh,
          form,
          help: "形容詞",
          answers: [...new Set(answers)],
        });
      }
  return out;
}

// ---------- 聽寫比對 ----------
export function diff(target: string, typed: string) {
  const a = [...norm(target)],
    b = [...norm(typed)];
  const d = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      d[i][j] =
        a[i] === b[j]
          ? d[i + 1][j + 1] + 1
          : Math.max(d[i + 1][j], d[i][j + 1]);
  const marks: { ch: string; ok: boolean }[] = [];
  let i = 0,
    j = 0;
  while (i < a.length) {
    if (j < b.length && a[i] === b[j]) {
      marks.push({ ch: a[i++], ok: true });
      j++;
    } else if (j < b.length && d[i][j + 1] >= d[i + 1][j]) j++;
    else marks.push({ ch: a[i++], ok: false });
  }
  const size = Math.max(a.length, b.length);
  return { marks, rate: size ? Math.round((d[0][0] * 100) / size) : 0 };
}
// 可以打漢字，也可以全部打假名，取較接近的一種
export const dictation = (kanji: string, yomi: string, typed: string) => {
  const x = diff(kanji, typed),
    y = diff(yomi, typed);
  return y.rate > x.rate ? y : x;
};

// ---------- 作文檢查 ----------
const shin =
  "學学國国會会體体來来對対發発經経實実當当應応點点氣気圖図廣広讀読寫写賣売變変邊辺歸帰觀観關関歡歓權権勸勧價価兒児圓円單単彈弾戰戦獨独擇択澤沢驛駅譯訳釋釈擔担膽胆聲声藝芸萬万與与餘余傳伝轉転團団壓圧圍囲醫医榮栄營営鹽塩櫻桜假仮畫画繪絵擴拡覺覚樂楽藥薬卷巻陷陥舊旧據拠擧挙狹狭區区驅駆徑径輕軽繼継雞鶏檢検險険驗験劍剣顯顕嚴厳效効號号濟済齋斎劑剤雜雑參参慘惨贊賛殘残絲糸齒歯辭辞濕湿壽寿收収從従澀渋獸獣縱縦處処將将稱称燒焼條条狀状乘乗淨浄剩剰疊畳繩縄孃嬢讓譲釀醸觸触寢寝愼慎眞真盡尽粹粋醉酔穗穂隨随髓髄數数靜静齊斉攝摂專専淺浅踐践錢銭潛潜纖繊雙双壯壮搜捜插挿爭争總総裝装藏蔵臟臓屬属續続帶帯滯滞臺台遲遅晝昼蟲虫廳庁鐵鉄黨党稻稲燈灯德徳腦脳惱悩拜拝廢廃拔抜濱浜祕秘冰氷佛仏拂払步歩寶宝豐豊沒没每毎默黙搖揺謠謡樣様賴頼亂乱覽覧龍竜兩両獵猟綠緑淚涙禮礼靈霊齡齢戀恋勞労爐炉樓楼錄録灣湾黃黄黑黒溫温說説稅税閱閲銳鋭內内歲歳戶戸查査產産麵麺麥麦橫横曆暦歷歴舍舎顏顔鬥闘";
export const shinjitai = new Map<string, string>();
for (let i = 0; i < shin.length; i += 2) shinjitai.set(shin[i], shin[i + 1]);
export type Tip = { title: string; detail: string };
const POLITE =
  /(です|ます|ました|ません|でした|でしょう|ましょう|ください)(か|ね|よ|よね|が|けど)?$/;
export function proof(text: string): Tip[] {
  const tips: Tip[] = [];
  const old = [...new Set([...text].filter((c) => shinjitai.has(c)))];
  if (old.length)
    tips.push({
      title: "字形",
      detail:
        "日本通用字形不同：" +
        old.map((c) => c + " → " + shinjitai.get(c)).join("、"),
    });
  const zh = [
    ...new Set(text.match(/[這你們嗎吧呢哪]|沒有|什麼|因為|所以|但是/g) ?? []),
  ];
  if (zh.length)
    tips.push({
      title: "中文殘留",
      detail: "這些是中文寫法：" + zh.join("、"),
    });
  if (/[，,]/.test(text))
    tips.push({ title: "標點", detail: "日文橫寫多用「、」，不用「，」。" });
  const lines = text
    .split(/[。！？!?\n]+/)
    .map((x) => x.trim())
    .filter(Boolean);
  // 引號內的對話不列入文體判斷
  const ends = lines
    .map((x) => x.replace(/「[^」]*」/g, ""))
    .filter((x) => POLITE.test(x) || /[うくぐすつぬぶむるただい]$/.test(x));
  const polite = ends.filter((x) => POLITE.test(x)).length;
  if (polite && polite < ends.length)
    tips.push({
      title: "文體",
      detail: `です・ます ${polite} 句、普通體 ${ends.length - polite} 句。同一篇通常統一，刻意切換時請確認理由。`,
    });
  const long = lines.filter((x) => x.length > 60);
  if (long.length)
    tips.push({
      title: "長句",
      detail: `有 ${long.length} 句超過 60 字，試著拆開：「${long[0].slice(0, 18)}…」`,
    });
  const me = (text.match(/私は/g) ?? []).length;
  if (me > 2)
    tips.push({
      title: "主語",
      detail: `「私は」出現 ${me} 次。上下文清楚時可以省略。`,
    });
  const think = (text.match(/と思い?ます|と思う/g) ?? []).length;
  if (think > 2)
    tips.push({
      title: "句尾",
      detail: `「と思う／と思います」出現 ${think} 次，可換成 ではないか、と考える，或直接斷言。`,
    });
  let run = 1;
  for (let i = 1; i < lines.length; i++) {
    run = lines[i].slice(-2) === lines[i - 1].slice(-2) ? run + 1 : 1;
    if (run === 5) {
      tips.push({
        title: "節奏",
        detail: `連續五句都以「${lines[i].slice(-2)}」結尾，可以變化句型。`,
      });
      break;
    }
  }
  return tips;
}
export const count = (s: string) => s.replace(/\s/g, "").length;
