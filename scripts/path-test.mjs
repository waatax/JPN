import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  kana,
  kanaOk,
  pairs,
  verbs,
  conjugate,
  conjugateAdj,
  shortForm,
  asks,
  dictation,
  dictationSmart,
  proof,
  kanjiRatio,
  shinjitai,
  count,
} from "../src/language.ts";
import { texts, plain, reading, ruby } from "../src/reader-data.ts";
import {
  stages,
  skills,
  gates,
  placement,
  dailyPlan,
  tally,
  total,
  forecast,
} from "../src/path-data.ts";
import {
  fiveWalls,
  stageMastery,
  parseProfile,
  serializeProfile,
  asymmetryAdvice,
} from "../src/mastery-curriculum.ts";
import {
  grammarStages,
  grammarUnits,
  grammarContrasts,
} from "../src/grammar-atlas.ts";
import {
  pitchWords,
  inflectionAccentRules,
  compoundAccentRules,
  compoundAccentQuiz,
  devoicingItems,
  rendakuRules,
  rendakuQuiz,
  downstepSentences,
} from "../src/prosody-data.ts";
import { anthology } from "../src/reading-anthology.ts";
import {
  particleTiers,
  onyomiRules,
  onyomiQuiz,
  kanjiListenQuiz,
  shinjitaiQuiz,
  homographQuiz,
  collocationDecks,
  readerNotes,
  speakingFillers,
} from "../src/train-data.ts";
const audio = (id) =>
  assert(fs.statSync(`public/audio/${id}.mp3`).size > 500, id);

test("verb conjugation matches reference forms", () => {
  const golden = {
    "書く u":
      "書きます 書いて 書いた 書かない 書ける 書こう 書けば 書いたら 書け 書かれる 書かせる 書かせられる",
    "泳ぐ u":
      "泳ぎます 泳いで 泳いだ 泳がない 泳げる 泳ごう 泳げば 泳いだら 泳げ 泳がれる 泳がせる 泳がせられる",
    "話す u":
      "話します 話して 話した 話さない 話せる 話そう 話せば 話したら 話せ 話される 話させる 話させられる",
    "待つ u":
      "待ちます 待って 待った 待たない 待てる 待とう 待てば 待ったら 待て 待たれる 待たせる 待たせられる",
    "死ぬ u":
      "死にます 死んで 死んだ 死なない 死ねる 死のう 死ねば 死んだら 死ね 死なれる 死なせる 死なせられる",
    "遊ぶ u":
      "遊びます 遊んで 遊んだ 遊ばない 遊べる 遊ぼう 遊べば 遊んだら 遊べ 遊ばれる 遊ばせる 遊ばせられる",
    "読む u":
      "読みます 読んで 読んだ 読まない 読める 読もう 読めば 読んだら 読め 読まれる 読ませる 読ませられる",
    "買う u":
      "買います 買って 買った 買わない 買える 買おう 買えば 買ったら 買え 買われる 買わせる 買わせられる",
    "帰る u":
      "帰ります 帰って 帰った 帰らない 帰れる 帰ろう 帰れば 帰ったら 帰れ 帰られる 帰らせる 帰らせられる",
    "食べる ru":
      "食べます 食べて 食べた 食べない 食べられる 食べよう 食べれば 食べたら 食べろ 食べられる 食べさせる 食べさせられる",
    "行く iku":
      "行きます 行って 行った 行かない 行ける 行こう 行けば 行ったら 行け 行かれる 行かせる 行かせられる",
    "する suru":
      "します して した しない できる しよう すれば したら しろ される させる させられる",
    "来る kuru":
      "来ます 来て 来た 来ない 来られる 来よう 来れば 来たら 来い 来られる 来させる 来させられる",
    "くる kuru":
      "きます きて きた こない こられる こよう くれば きたら こい こられる こさせる こさせられる",
  };
  const order = [
    "ます形",
    "て形",
    "た形",
    "ない形",
    "可能形",
    "意向形",
    "ば形",
    "たら形",
    "命令形",
    "受身形",
    "使役形",
    "使役受身",
  ];
  for (const [k, v] of Object.entries(golden)) {
    const [w, kind] = k.split(" ");
    assert.deepEqual(
      order.map((f) => conjugate(w, kind, f)),
      v.split(" "),
      k,
    );
  }
  assert.equal(shortForm("書く", "u", "使役受身"), "書かされる");
  assert.equal(shortForm("話す", "u", "使役受身"), "");
  assert.equal(conjugateAdj("いい", "ii", "過去"), "よかった");
  assert.equal(conjugateAdj("静か", "na", "過去否定"), "静かじゃなかった");
  assert.equal(conjugateAdj("高い", "i", "ば形"), "高ければ");
  for (const [ja, yomi, kind] of verbs) {
    assert(!/[一-鿿]/.test(yomi));
    if (kind === "ru")
      assert.match(yomi, /[いきしちにひみりぎじびえけせてねへめれげぜでべ]る$/);
    if (ja.endsWith("る") && kind === "u") assert(yomi.endsWith("る"));
  }
  for (const n of [1, 2, 3, 4])
    for (const q of asks(n))
      assert(
        q.answers.length &&
          q.answers.every((a) => a && !a.includes("undefined")),
        q.shown + q.form,
      );
});

test("kana tables, romaji variants and minimal pairs", () => {
  assert.equal(kana.filter((k) => k.set === "平假名清音").length, 46);
  assert.equal(kana.filter((k) => k.set === "片假名拗音").length, 33);
  assert.equal(new Set(kana.map((k) => k.ja)).size, kana.length);
  const find = (ja) => kana.find((k) => k.ja === ja);
  assert(
    kanaOk(find("し"), "si") &&
      kanaOk(find("を"), "o") &&
      kanaOk(find("づ"), "du"),
  );
  assert(!kanaOk(find("お"), "wo") && !kanaOk(find("ティ"), "chi"));
  for (const k of kana) assert(kanaOk(k, k.roma), k.ja);
  for (const k of kana) audio(k.id);
  for (const x of pairs) {
    assert(x.a && x.b && x.za && x.zb && x.a !== x.b, x.id);
    audio(x.id + "a");
    audio(x.id + "b");
  }
});

test("graded reader has readings, audio and growing length", () => {
  assert.equal(texts.length, 14);
  for (const t of texts) {
    t.lines.forEach(([ja, zh], i) => {
      assert(zh);
      assert(!/[一-鿿々{}]/.test(reading(ja)), ja);
      assert.equal(
        ruby(ja)
          .map(([a]) => a)
          .join(""),
        plain(ja),
      );
      assert.equal(dictation(plain(ja), reading(ja), plain(ja)).rate, 100);
      assert.equal(dictation(plain(ja), reading(ja), reading(ja)).rate, 100);
      audio(`B${t.id}-${i}`);
    });
    for (const q of t.quiz) {
      assert(q.options[q.answer] && q.why);
      assert.equal(new Set(q.options).size, 3);
    }
  }
  // 配音紀錄必須和目前課文一致，改了課文卻沒補錄會在這裡失敗
  const said = JSON.parse(fs.readFileSync("scripts/path-ja.json", "utf8"));
  for (const t of texts)
    t.lines.forEach(([ja], i) => {
      const s = said[`B${t.id}-${i}`];
      const ok = ruby(ja).reduce(
        (set, [a, b]) =>
          set
            .flatMap((x) => (b ? [x + a, x + b] : [x + a]))
            .filter((x) => s.startsWith(x)),
        [""],
      );
      assert(ok.includes(s), t.id + i);
    });
});

test("dictation scoring and writing checks", () => {
  assert.equal(dictation("駅で待つ", "えきでまつ", "駅で持つ").rate, 75);
  assert.equal(dictation("駅", "えき", "").rate, 0);
  const titles = (x) => proof(x).map((t) => t.title);
  assert.deepEqual(titles("今日は学校に行きました。楽しかったです。"), []);
  assert.deepEqual(titles("今日，學校に行きました。樂しかった。"), [
    "字形",
    "標點",
    "文體",
  ]);
  assert(!titles("「もう帰る」と言いました。").includes("文體"));
  for (const [a, b] of shinjitai) assert(a !== b && !shinjitai.has(b), a);
  for (const s of stages)
    for (const x of [...s.write, ...s.speak]) {
      assert(count(x.model) >= x.min, x.id);
      assert(
        !proof(x.model).some((t) =>
          ["字形", "標點", "中文殘留"].includes(t.title),
        ),
        x.id,
      );
    }
});

test("eight stages cover four skills with working routes", () => {
  assert.equal(stages.length, 8);
  const episodes = JSON.parse(fs.readFileSync("src/videos.json")).episodes.map(
    (e) => e.id,
  );
  const data = JSON.parse(fs.readFileSync("src/data.json"));
  const ok = (h) => {
    const [page, a, b] = h.split("/");
    if (["story", "library", "words", "exam", "review"].includes(page))
      return !a;
    if (page === "video") return episodes.includes(a);
    if (page === "play") return !!data.plays[a];
    if (page === "read") return !!data.lessons[a];
    if (page === "immersion")
      return [
        "news",
        "magazine",
        "drama",
        "keigo",
        "kuki",
        "heart",
        "science",
      ].includes(a);
    if (page !== "train") return false;
    if (a === "read")
      return !b || texts.some((t) => t.id === b) || anthology.some((t) => t.id === b);
    if (["write", "speak"].includes(a)) return !!stages[b];
    if (a === "dictation") return b >= 1 && b <= 7;
    if (a === "verbs") return b >= 1 && b <= 4;
    if (a === "particles") return b >= 1 && b <= 4;
    if (a === "grammar")
      return !b || /^[1-7]$/.test(b) || ["contrast", "quiz"].includes(b);
    if (a === "prosody")
      return !b || ["pitch", "compound", "rendaku", "downstep"].includes(b);
    if (a === "kanji")
      return !b || ["onyomi", "listen", "shinjitai", "homograph"].includes(b);
    if (a === "collocations")
      return !b || collocationDecks.some((d) => d.id === b);
    return ["kana", "ears"].includes(a);
  };
  stages.forEach((s, n) => {
    if (n) assert.equal(s.hours[0], stages[n - 1].hours[1]);
    assert.equal(
      s.mix.reduce((a, b) => a + b),
      100,
    );
    for (const k of skills) {
      assert(s.can[k]);
      for (const t of s.tasks[k]) assert(ok(t.href), t.href);
      assert(
        gates(n).some((g) => g.skill === k),
        n + k,
      );
    }
    for (const l of s.links) assert(l.href.startsWith("https://"));
  });
  assert.equal(placement.length, 7);
  for (const g of placement)
    for (const q of g) assert.equal(new Set(q.options).size, 3);
});

test("daily plan adds up and rotates all four skills", () => {
  for (let n = 0; n < 8; n++)
    for (const m of [15, 30, 60, 90, 120, 180]) {
      const seen = new Set();
      for (let d = 0; d < 4; d++) {
        const plan = dailyPlan(n, m, d);
        assert.equal(
          plan.reduce((a, x) => a + x.minutes, 0),
          m,
        );
        assert(plan.every((x) => x.minutes > 0 && x.href));
        plan.forEach((x) => seen.add(x.skill));
      }
      assert.equal(seen.size, 5);
    }
  const notes = {
    "path/day/2026-01-01": "聽:10,說:8",
    "path/day/2026-02-01": "聽:5,壞:9",
    other: "聽:99",
  };
  assert.equal(total(tally(notes)), 23);
  assert.equal(tally(notes, "2026-01-15").聽, 5);
  assert.deepEqual(forecast(1, 300, 60), [0, 0]);
  assert.deepEqual(forecast(1, 40, 60), [0, 10]);
});

test("smart mixed kanji/kana dictation and enhanced writing diagnostics", () => {
  const sample = "台湾{たいわん}から来{き}ました。";
  assert.equal(dictationSmart(ruby(sample), "台湾から来ました").rate, 100);
  assert.equal(dictationSmart(ruby(sample), "たいわんからきました").rate, 100);
  assert.equal(dictationSmart(ruby(sample), "台湾からきました").rate, 100);
  assert.equal(dictationSmart(ruby(sample), "たいわんから来ました").rate, 100);
  assert(dictationSmart(ruby(sample), "台湾から来ます").rate < 100);
  for (const t of texts)
    for (const [ja] of t.lines) {
      assert.equal(dictationSmart(ruby(ja), plain(ja)).rate, 100, t.id);
      assert.equal(dictationSmart(ruby(ja), reading(ja)).rate, 100, t.id);
    }

  const titles = (x) => proof(x).map((t) => t.title);
  assert(titles("先生がおっしゃられました。").includes("敬語檢核"));
  assert(titles("了解しました。ご苦労様です。").includes("敬語檢核"));
  assert(titles("とても多い人が来ることができる。見ることができる。").includes("翻譯腔"));
  assert(titles("日本の会社の社員の意見の資料です。").includes("「の」連鎖"));
  assert(titles("手紙を買いました。").includes("同形異義確認"));
  assert(titles("10個と２０個あります。").includes("數字表記"));
  assert(titles("これは大事である。でも食べちゃう。").includes("語域混用"));

  const kr = kanjiRatio("日本語の勉強を毎日続けていますが、聞く力と話す力の差が大きいと感じています。");
  assert(kr.total >= 30 && kr.pct > 20 && kr.pct < 60);
});

test("zero-to-native mastery curriculum, asymmetry prescription and three new trainers are valid", () => {
  assert.equal(fiveWalls.length, 5);
  assert.equal(stageMastery.length, 8);
  stageMastery.forEach((m, idx) => {
    assert.equal(m.stage, idx);
    assert(m.l1Switch && m.weeklyRhythm);
    for (const sk of skills) {
      assert(
        m.protocols[sk].method &&
          m.protocols[sk].routine &&
          m.protocols[sk].pitfall,
        `${idx}-${sk}`,
      );
    }
    assert(m.syllabus.length >= 2, String(idx));
    assert.equal(m.clinic.length, 3, String(idx));
    for (const c of m.clinic) assert(c.bad && c.good && c.why, String(idx));
    assert(m.materials.length >= 5, String(idx));
    for (const mat of m.materials) {
      assert(mat.name && mat.note);
      if (mat.href)
        assert(
          mat.href.startsWith("https://") || mat.href.startsWith("#"),
          mat.href,
        );
    }
  });

  const prof = parseProfile(serializeProfile({ 聽: 2, 說: 1, 讀: 5, 寫: 2 }));
  assert.deepEqual(prof, { 聽: 2, 說: 1, 讀: 5, 寫: 2 });
  assert.equal(parseProfile("bad"), null);
  const adv = asymmetryAdvice(prof);
  assert.equal(adv.weakSkill, "說");
  assert.equal(adv.strongSkill, "讀");
  assert.equal(adv.gap, 4);
  for (const m of [15, 30, 60, 120]) {
    const plan = dailyPlan(4, m, 0, prof);
    assert.equal(
      plan.reduce((a, x) => a + x.minutes, 0),
      m,
    );
    assert(plan.every((x) => x.minutes > 0));
  }

  // 助詞・漢字・搭配詞與慣用句完整度與離線音檔驗證
  assert.equal(particleTiers.length, 4);
  const allChoice = [
    ...particleTiers.flatMap((t) => t.items),
    ...onyomiQuiz,
    ...kanjiListenQuiz,
    ...shinjitaiQuiz,
    ...homographQuiz,
    ...collocationDecks.flatMap((d) => d.items),
  ];
  assert.equal(new Set(allChoice.map((x) => x.id)).size, allChoice.length);
  assert.equal(particleTiers.reduce((n, t) => n + t.items.length, 0), 60);
  assert.equal(onyomiRules.length, 8);
  assert.equal(onyomiQuiz.length, 16);
  assert.equal(kanjiListenQuiz.length, 16);
  assert.equal(shinjitaiQuiz.length, 16);
  assert.equal(homographQuiz.length, 20);
  assert.equal(collocationDecks.length, 4);
  assert.equal(collocationDecks.reduce((n, d) => n + d.items.length, 0), 52);

  for (const q of allChoice) {
    assert(q.prompt && q.zh && q.trap && q.why, q.id);
    assert(q.options.length === 3, q.id);
    assert(q.options[q.answer], q.id);
    assert.equal(new Set(q.options).size, 3, q.id);
    if (q.audio) audio(q.audio);
  }
  for (const q of kanjiListenQuiz) assert(q.audio, q.id);
  for (const q of homographQuiz) assert(q.audio, q.id);
  for (const t of texts) {
    assert(readerNotes[t.id] && readerNotes[t.id].takeaways.length >= 3, t.id);
  }
  assert.equal(speakingFillers.length, 3);
  assert.equal(stages.reduce((n, s) => n + s.write.length, 0), 24);
  assert.equal(stages.reduce((n, s) => n + s.speak.length, 0), 24);
});

test("70-unit grammar atlas, prosody masterclass, and 14-text reading anthology are complete and valid", () => {
  assert.equal(grammarStages.length, 7);
  assert.equal(grammarUnits.length, 70);
  assert.equal(new Set(grammarUnits.map((u) => u.id)).size, 70);
  for (let st = 1; st <= 7; st++)
    assert.equal(
      grammarUnits.filter((u) => u.stage === st).length,
      10,
      "stage " + st,
    );
  for (const u of grammarUnits) {
    assert(u.pattern && u.formula && u.coreImage && u.l1Trap, u.id);
    assert(u.polite[0] && u.polite[1] && u.casual[0] && u.casual[1], u.id);
    assert.equal(new Set(u.check.options).size, 3, u.id);
    assert(u.check.options[u.check.answer] && u.check.why, u.id);
  }
  assert.equal(grammarContrasts.length, 14);
  for (const ct of grammarContrasts) {
    assert(ct.title && ct.summary && ct.rows.length >= 2, ct.id);
  }

  assert.equal(pitchWords.length, 24);
  for (const w of pitchWords) {
    assert.equal(w.moras.length, w.heights.length, w.id);
    assert(w.ja && w.kana && w.zh && w.tip, w.id);
    if (w.audio) audio(w.audio);
  }
  assert.equal(inflectionAccentRules.length, 2);
  assert.equal(compoundAccentRules.length, 3);
  assert.equal(compoundAccentQuiz.length, 12);
  assert.equal(devoicingItems.length, 12);
  for (const d of devoicingItems)
    assert(d.devoiced.every((i) => i >= 0 && i < d.moras.length), d.id);
  assert.equal(rendakuRules.length, 3);
  assert.equal(rendakuQuiz.length, 12);
  for (const q of [...compoundAccentQuiz, ...rendakuQuiz]) {
    assert.equal(new Set(q.options).size, 3, q.id);
    assert(q.options[q.answer] && q.why && q.say, q.id);
  }
  assert.equal(downstepSentences.length, 6);

  assert.equal(anthology.length, 14);
  assert.equal(new Set(anthology.map((t) => t.id)).size, 14);
  for (let st = 1; st <= 7; st++)
    assert.equal(
      anthology.filter((t) => t.stage === st).length,
      2,
      "anthology stage " + st,
    );
  for (const t of anthology) {
    assert(t.title && t.zh && t.after && t.takeaways.length >= 3, t.id);
    for (const p of t.paragraphs) {
      assert(p.role && p.lines.length >= 1, t.id);
      for (const [ja, zh] of p.lines) {
        assert(zh, t.id);
        assert(!/[一-鿿々{}]/.test(reading(ja)), `${t.id}: ${ja}`);
        assert.equal(
          ruby(ja)
            .map(([a]) => a)
            .join(""),
          plain(ja),
          t.id,
        );
      }
    }
    assert.equal(t.quiz.length, 3, t.id);
    for (const q of t.quiz) {
      assert.equal(new Set(q.options).size, 3, t.id);
      assert(q.options[q.answer] && q.why, t.id);
    }
  }
});
