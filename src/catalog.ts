import { levels, banks, skills, paper, type Item } from "./jlpt.ts";
import { more } from "./rehearsal.ts";
import { synthesis } from "./applied.ts";
import { nativeBanks, topics, tracks } from "./native.ts";
import { challenges } from "./advanced.ts";
import { jpLevels, jpPapers, jpWords } from "./nihongo.ts";
import { kanLevels, kanPapers, kanTopics, kanWords } from "./kanji.ts";
import { jpSyllabus, kanSyllabus } from "./syllabus.ts";

export type Grade = {
  level: string;
  skills: string[];
  bank: Item[];
  forms: Item[][];
  extra: Item[];
  syllabus: string[];
  words: (typeof kanWords)[number];
};
const jlpt = levels.map((level, i) => {
  const forms = [paper(i, 0), paper(i, 1), ...more(i, banks[i])];
  return {
    level,
    skills,
    forms,
    bank: [...new Set([...banks[i], ...forms.flat()])],
    extra: i === 4 ? challenges[0] : [],
    syllabus: [],
    words: [],
  };
});
function graded(
  t: number,
  names: string[],
  papers: Item[][][],
  course: string[][],
  words: typeof kanWords,
): Grade[] {
  const grades: Grade[] = names.map((name, i) => {
    const forms = papers[i].map((items, n) => [...items, synthesis(t, i, n)]);
    return {
      level: tracks[t] + " " + name + " 級",
      skills:
        t === 1
          ? [...topics[0], "綜合讀解"]
          : [
              ...kanTopics(i),
              i < 2
                ? "順序與方向"
                : i < 8
                  ? "送假名"
                  : i < 10
                    ? "同音異字"
                    : "典故與諺語",
            ],
      bank: forms.flat(),
      forms,
      extra: [],
      syllabus: [
        ...course[i],
        t === 1
          ? [
              "先讀最後的問句。だれ找人、いつ找時間、どちら找比較結果。把答案代回前句。",
              "先圈時間與條件。『雨なら延期』只在下雨時改期，延期和中止不同。",
              "把觀察和感受分開。『五人参加した』可核對人數，『多かった』則含評價。",
              "用一句話寫出段落關係。例外條件常在ただし後，對照觀點看一方。",
              "分清必着與消印，或與且。先將通知改寫成條件清單，再逐項核對。",
              "檢查推論是否跳步。滿意度要看受訪對象，單位時間的成果要和總量分開。",
              "將主張、隱含前提、反例各寫一行。部分否定只排除極端命題，不能推成相反的全稱判斷。",
            ][i]
          : [
              "數字先讀再寫。三減一是二，十比九多一，注意横畫的相對長短。",
              "按春夏秋冬、東西南北排成環，先找基準，再看題目要下一個或反方向。",
              "動詞的變化部分要保留假名。読む變読んだ，歩く變歩いた。不要把整個讀音都換成漢字。",
              "速度快寫速い，時間早寫早い。先看被修飾的是速度還是時刻，最後補上い。",
              "問路是道を尋ねる，拜訪是家を訪ねる。兩者都讀たずねる，送假名都留ねる。",
              "おさめる按語境區分。收納用収，繳交用納，治理用治，修習用修，後面都接める。",
              "同樣的あける，騰出空間寫空ける、打開寫開ける、天亮寫明ける。比較句中助詞與受詞。",
              "公司任職是勤める，擔任角色是務める，致力於改善是努める。先看名詞，再核對助詞。",
              "資格是具備的條件，視覚是看見的能力，四角是形狀。讀到シカク時，先預測句子類別。",
              "補償彌補損害、保証作出承諾、保障確保權益。用損失、品質、自由各造一個句子。",
              "把諺語還原成場景。河童也會被水沖走，和猿も木から落ちる都提醒高手也有失手時。",
              "從故事找關鍵意象。鶏口強調小團體的領導者，牛後指大團體的從屬者。再讀聲音寫出原字。",
            ][i],
      ],
      words: words[i],
    };
  });
  // Preserve the previous mixed classroom and its saved results.
  grades.push({
    level: tracks[t],
    bank: nativeBanks[t - 1],
    skills: topics[t - 1],
    forms: [0, 1].map((n) => nativeBanks[t - 1].filter((_, j) => j % 2 === n)),
    extra: challenges[t],
    syllabus: [],
    words: [],
  });
  return grades;
}
export const catalog: Grade[][] = [
  jlpt,
  graded(1, jpLevels, jpPapers, jpSyllabus, jpWords),
  graded(2, kanLevels, kanPapers, kanSyllabus, kanWords),
];
