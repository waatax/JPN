import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { initial, rate, restore, norm } from "../src/engine.ts";
const d = JSON.parse(fs.readFileSync("src/data.json")),
  ids = new Set(d.cards.map((c) => c.id));
test("all card references have audio", () => {
  for (const c of d.cards)
    assert(fs.statSync("public/audio/" + c.id + ".mp3").size > 500, c.id);
  for (const p of d.plays) for (const id of p.lines) assert(ids.has(id));
});
test("independent tracks and review after backup", async () => {
  let s = await rate(initial(), "L:D001", 3, 1000);
  s = await rate(s, "P:D001", 1, 500);
  assert.notEqual(+s.deck["L:D001"].dueAt, +s.deck["P:D001"].dueAt);
  let r = restore(JSON.stringify(s), ids);
  r = await rate(r, "L:D001", 4, 1000, false, new Date(Date.now() + 864000000));
  assert.equal(r.deck["L:D001"].reps, 2);
  assert.equal(r.deck["P:D001"].reps, 1);
  assert.equal(r.events[2].fresh, false);
});
test("reject unknown versions and broken card references", () => {
  assert.throws(() => restore("{}", ids));
  assert.throws(() =>
    restore(JSON.stringify({ ...initial(), deck: { bad: {} } }), ids),
  );
});
test("punctuation and width normalization", () =>
  assert.equal(norm("ｶｰﾄﾞ です。"), "カードです"));
test("every video line has audio, reading and timing", () => {
  const v = JSON.parse(fs.readFileSync("src/videos.json"));
  assert.equal(v.episodes.length, 45);
  assert.equal(new Set(v.episodes.map((e) => e.youtube)).size, 45);
  for (const e of v.episodes) assert.match(e.youtube, /^[-\w]{11}$/, e.id);
  const narration = JSON.parse(fs.readFileSync("scripts/videos/cues.json"));
  for (const e of v.episodes) {
    const by = new Set(e.lines.map((l) => l.id));
    assert.equal(e.lines.filter((l) => l.kind === "word").length, 5, e.id);
    assert.equal(e.lines.filter((l) => l.kind === "more").length, 4, e.id);
    for (const l of e.lines) {
      assert(fs.statSync("public/audio/" + l.id + ".mp3").size > 500, l.id);
      assert(l.kana, "missing reading " + l.id);
    }
    for (const c of e.cards) assert(ids.has(c), e.id + " " + c);
    // 純聽也完整：每段都有中文旁白，每句日語示範都配中文翻譯
    const { seg } = JSON.parse(
      fs.readFileSync("public/video/" + e.id + ".json"),
    );
    for (const s of seg) {
      const file =
        s.visual === "thumb"
          ? e.id + "-thumb.svg"
          : s.visual === "scene"
            ? e.id + "-scene.svg"
            : s.visual;
      assert(fs.existsSync("public/video/" + file), e.id + " " + file);
      assert(
        s.cues.some((c) => c.t === "zh"),
        e.id + " 沒有旁白：" + s.name,
      );
      for (const c of s.cues) {
        if (c.t === "line") assert(by.has(c.id), e.id + " " + c.id);
        if (c.t === "zh" || c.t === "ja")
          assert(
            narration[c.id] > 0,
            e.id + " 旁白未合成（npm run speech）：" + c.text,
          );
      }
    }
    const read = seg.find((s) => s.k === "read");
    for (const l of e.lines.filter((l) => l.kind === "line"))
      assert(
        read.cues.some((c) => c.sub === l.id),
        e.id + " 缺中文翻譯 " + l.id,
      );
  }
});
test("vocabulary flashcards have Japanese, Chinese and drill audio", () => {
  const { topics } = JSON.parse(fs.readFileSync("src/words.json"));
  assert.equal(topics.length, 8);
  for (const t of topics) {
    assert.equal(t.words.length, 50, t.name);
    // 整組跟讀 MP3：日中日中日中日日，每個字都有開始秒數
    assert(fs.statSync("public/words/" + t.file + ".mp3").size > 1e6, t.file);
    assert(t.dur > 300, t.file);
    let last = 0;
    for (const w of t.words) {
      assert(ids.has(w.id), w.id);
      assert(fs.statSync("public/audio/" + w.id + ".mp3").size > 500, w.id);
      assert(fs.statSync("public/audio/" + w.id + "-zh.mp3").size > 500, w.id);
      assert(w.at > last && w.at < t.dur, t.file + " " + w.id);
      last = w.at;
    }
  }
});

test("all lesson frames cover the soundtrack and blind listening hides the script", async () => {
  const { build, episodes } = await import("./videos/index.mjs");
  const { slides } = await import("./videos/slides.mjs");
  for (const ep of episodes) {
    const e = build(ep),
      frames = slides(e);
    assert.ok(
      frames.every((f) => f.dur > 0),
      e.id,
    );
    assert.ok(
      Math.abs(frames.reduce((sum, f) => sum + f.dur, 0) - e.total) < 0.001,
      e.id,
    );
    const pos = (k) => e.seg.findIndex((x) => x.k === k);
    assert.ok(pos("shadow") < pos("quiz"));
    assert.ok(
      e.s === "K"
        ? pos("key") < pos("blind")
        : e.s === "P"
          ? pos("key") < pos("read")
          : pos("blind") < pos("words"),
    );
    const blind = e.seg[pos("blind")];
    for (const f of frames.filter(
      (f) => f.at >= blind.at && f.at < blind.at + blind.sec - 0.001,
    )) {
      // The spoken setup displays the lesson title, which can contain kana.
      const screen =
        f.at < blind.cues.find((c) => c.t === "line").at
          ? f.svg.replace(e.title, "")
          : f.svg;
      assert.ok(!/[ぁ-ゖァ-ヺ]/.test(screen), e.id);
    }
  }
});

test("commute lessons give distinct spoken questions and replay the matching line", async () => {
  const { episodes, build, timeline } = await import("./videos/index.mjs");
  const { listening } = await import("./videos/listening.mjs");
  assert.equal(
    new Set(Object.values(listening).map((q) => q[0])).size,
    episodes.length,
  );
  for (const ep of episodes) {
    const e = build(ep);
    const section = (k) => e.seg.find((s) => s.k === k).cues;
    const focus = section("focus");
    const [question, i, answer] = listening[e.id];
    assert.equal(focus[1].text, question);
    assert.equal(focus.at(-2).text, answer);
    assert.equal(focus.at(-1).id, e.all.filter((l) => l.kind === "line")[i].id);
    assert.equal(focus.filter((c) => c.subs === false).length, e.lines.length);
    assert.equal(
      new Set(
        section("recall")
          .filter((c) => c.t === "line")
          .map((c) => c.id),
      ).size,
      8,
    );
    assert.ok(section("turn").some((c) => c.pause >= 3));
    assert.ok(
      timeline(e).every((c) => c.dur > 0 && c.pause >= 0 && c.pause <= 7),
    );
    assert.ok(
      section("quiz")
        .filter((c) => c.t === "count")
        .every((c) => c.dur >= 3 && c.dur <= 7),
    );
  }
});
import { banks, part, paper, times } from "../src/jlpt.ts";
import { nativeBanks } from "../src/native.ts";
test("exam banks, audio and non-overlapping papers", () => {
  const seen = new Set();
  for (const [i, bank] of [...banks, ...nativeBanks].entries()) {
    assert.equal(bank.length, i < 5 ? 52 : 36);
    for (const q of bank) {
      assert(!seen.has(q.id));
      seen.add(q.id);
      assert(q.prompt && q.why && q.options.every(Boolean), q.id);
      assert.equal(new Set(q.options).size, q.options.length, q.id);
      if (i < 5 && q.skill === 3)
        assert(q.body && fs.statSync("public/" + q.audio).size > 3000);
    }
    if (i >= 5) {
      for (let k = 0; k < 6; k++)
        assert.equal(bank.filter((q) => q.skill === k).length, 6);
      continue;
    }
    const forms = [paper(i, 0), paper(i, 1)];
    assert.equal(new Set(forms.flat()).size, 28);
    for (const form of forms) {
      assert.deepEqual(
        [0, 1, 2, 3].map((k) => form.filter((q) => q.skill === k).length),
        [6, 4, 2, 2],
      );
      assert.deepEqual(
        [...new Set(form.map((q) => part(i, q.skill)))],
        times[i].map((_, k) => k),
      );
    }
  }
});
test("exam progress survives backup", () => {
  const s = initial();
  s.notes["jlpt-level"] = "N1";
  s.notes["jlpt-N1-N1g0"] = "wrong";
  assert.deepEqual(restore(JSON.stringify(s), ids).notes, s.notes);
});
import { gradeSheet } from "../src/jlpt.ts";
test("paper answer marking accepts full-width digits and rejects misalignment", () => {
  assert.deepEqual(gradeSheet("１ ０ ３,２", "1234"), {
    right: 2,
    total: 4,
    missed: [2, 4],
  });
  for (const key of ["", "12", "101", "125", "1a3"])
    assert.equal(gradeSheet("123", key), null);
});
import { challenges } from "../src/advanced.ts";
test("advanced assessments stay separate from worked examples", () => {
  const pool = [...banks, ...nativeBanks].flat();
  const all = [...pool, ...challenges.flat()];
  assert.equal(all.length, 365);
  assert.equal(new Set(all.map((q) => q.id)).size, 365);
  challenges.forEach((block, t) =>
    block.forEach((q) => {
      assert(q.prompt && q.why && q.options.every(Boolean));
      assert.equal(q.options.length, t === 0 ? 4 : t === 1 ? 3 : 1);
      assert(!pool.some((x) => x.prompt === q.prompt));
    }),
  );
});
import { catalog } from "../src/catalog.ts";
test("all 24 exam levels have five distinct papers covering every taught skill", () => {
  const graded = catalog.map((track, t) => (t ? track.slice(0, -1) : track));
  assert.deepEqual(
    graded.map((track) => track.length),
    [5, 7, 12],
  );
  const ids = new Set();
  for (const [t, track] of graded.entries()) {
    for (const [i, g] of track.entries()) {
      assert.equal(g.forms.length, 5, g.level);
      if (t) assert.equal(g.syllabus.length, g.skills.length + 1);
      const seen = new Set();
      for (const form of g.forms) {
        assert.equal(form.length, [14, 11, 14][t]);
        assert.equal(new Set(form.map((q) => q.skill)).size, g.skills.length);
        if (!t)
          assert.deepEqual(
            [...new Set(form.map((q) => part(i, q.skill)))],
            times[i].map((_, k) => k),
          );
        for (const q of form) {
          assert(g.bank.includes(q));
          assert(
            q.prompt && q.why && q.options.every(Boolean) && q.options.length,
          );
          assert.equal(q.options.length, new Set(q.options).size, q.id);
          assert(!ids.has(q.id), q.id);
          ids.add(q.id);
          const key = JSON.stringify([q.prompt, q.body]);
          assert(!seen.has(key), g.level + " " + key);
          seen.add(key);
          if (!t && q.skill === 3)
            assert(q.body && fs.statSync("public/" + q.audio).size > 3000);
          if (t === 2) assert.equal(q.options.length, 1);
        }
      }
    }
  }
  assert.equal(ids.size, 1575);
});
import {
  newsCases,
  soundRules,
  magazineArticles,
  dramaScenes,
  registerScenarios,
  keigoChecks,
  pragmaticMissions,
  emotionLexicon,
  piItems,
  fluencyTopics,
} from "../src/immersion-data.ts";
test("real-world immersion studio datasets and lesson isolation are valid", () => {
  assert.equal(d.lessons.length, 9);
  assert(
    !d.lessons[0].includes("### 4.2"),
    "lesson 4.1 should not bleed into 4.2",
  );
  assert(newsCases.length >= 7);
  for (const n of newsCases) {
    assert(n.tag.includes("原創虛構"), n.id);
    assert(n.options[n.answer], n.id);
    assert(n.chunks.length >= 3, n.id);
  }
  assert(soundRules.length >= 4);
  assert(magazineArticles.length >= 4);
  for (const a of magazineArticles) {
    for (const part of a.parts) {
      if (part.blankId) {
        const b = a.blanks[part.blankId];
        assert(b && b.choices.includes(b.answer), a.id + " " + part.blankId);
      }
    }
  }
  assert(dramaScenes.length >= 6);
  assert(registerScenarios.length >= 8);
  for (const r of registerScenarios) assert.equal(r.levels.length, 5, r.id);
  assert(keigoChecks.length >= 12);
  assert(pragmaticMissions.filter((m) => m.category === "讀空氣").length >= 6);
  assert(
    pragmaticMissions.filter((m) => m.category === "交心劇場").length >= 6,
  );
  assert(emotionLexicon.length >= 50);
  assert(piItems.length >= 18);
  assert(fluencyTopics.length >= 12);
});
import * as planner from "../src/planner.ts";
import { guide, guideLevels, others, rounds, alerts } from "../src/facts.ts";
test("exam mistakes return on widening intervals and graduate", () => {
  const { schedule, shift, steps } = planner;
  let today = "2026-12-23",
    x = schedule("", false, today);
  assert.equal(x, "0|2026-12-24");
  assert.equal(schedule("", true, today), "");
  assert.equal(schedule(x, true, today), x, "early review keeps the date");
  for (let n = 1; n < steps.length; n++) {
    today = x.split("|")[1];
    x = schedule(x, true, today);
    assert.equal(x, n + "|" + shift(today, steps[n]));
  }
  assert.equal(schedule(x, true, x.split("|")[1]), "");
  assert.equal(schedule(x, false, today).split("|")[0], "0");
});
test("study plan covers every day up to the exam without gaps", () => {
  for (const days of [1, 5, 30, 200]) {
    const end = planner.shift("2027-01-01", days),
      rows = planner.plan("2027-01-01", end);
    assert.equal(rows[0].from, "2027-01-01");
    assert.equal(rows.at(-1).to, end);
    rows.slice(1).forEach((r, n) => assert.equal(r.from, rows[n].to));
  }
  assert.deepEqual(planner.plan("2027-01-01", "2027-01-01"), []);
  const rows = planner.plan("2027-01-01", "2027-04-11");
  assert.equal(planner.phaseAt(rows, "2027-01-01"), 0);
  assert.equal(planner.phaseAt(rows, "2027-04-10"), 3);
});
test("placement converges on every grade and only uses written items", () => {
  for (const [t, track] of catalog.entries()) {
    const list = t ? track.slice(0, -1) : track;
    for (const g of list) {
      const items = planner.probeItems(g, (x) => x);
      assert.equal(new Set(items).size, 4, g.level);
      assert(items.every((q) => !q.audio && g.forms[0].includes(q)));
    }
    for (let skill = 0; skill <= list.length; skill++) {
      let p = { low: 0, high: list.length },
        turns = 0;
      while (p.low < p.high) {
        p = planner.advance(p, planner.middle(p) < skill ? 4 : 0);
        assert(++turns <= 5);
      }
      assert.equal(p.low, skill);
    }
  }
});
test("daily tasks, readiness and history adapt to progress", () => {
  const g = catalog[0][0],
    notes = {},
    read = (k) => notes[k] || "",
    today = "2026-12-23";
  let list = planner.tasks(g, read, today, 0);
  assert.deepEqual(
    list.map((t) => t.kind),
    ["lesson", "skill", "form"],
  );
  assert(planner.readiness(g, read, today).every((r) => !r.ok));
  notes[g.bank[0].id] = "wrong"; // 舊版紀錄沒有排程
  assert.equal(planner.tasks(g, read, today, 0)[0].kind, "due");
  for (const q of g.bank) notes[q.id] = "right";
  g.skills.forEach((_, k) => (notes["lesson" + k] = "1"));
  "ABCDE"
    .split("")
    .forEach((x) => (notes["form-模考 " + x + " 卷"] = "14 / 14"));
  notes.log = [
    today + "　模考 E 卷　14 / 14　文法 4/4",
    today + "　長卷　60 / 70",
    today + "　官方第二集　80/100 · 80%　文法 8/10",
    today + "　模考 D 卷　13 / 14",
  ].join("\n");
  const m = planner.marks(notes.log);
  assert.equal(m.length, 4);
  assert.equal(m.filter(planner.isMock).length, 3);
  assert(planner.readiness(g, read, today).every((r) => r.ok));
  assert(planner.tasks(g, read, today, 3).some((t) => t.kind === "long"));
});
test("study time is capped and the calendar is well formed", () => {
  let log = planner.addTime("", "2026-12-22", 600);
  log = planner.addTime(log, "2026-12-23", 99999);
  log = planner.addTime(log, "2026-12-23", 60);
  assert.equal(planner.minutes(log, "2026-12-23"), 121);
  assert.equal(planner.minutes(log, "2026-12-21"), 131);
  const ics = planner.calendar(
    "漢検 2 級",
    [{ date: "2027-02-14", title: "考試日" }],
    "2026-12-23",
  );
  assert.match(ics, /DTSTART;VALUE=DATE:20270214\r\nDTEND;VALUE=DATE:20270215/);
  assert.equal(ics.split("BEGIN:VEVENT").length, 2);
});
test("all 24 grades have a complete, sourced guide", () => {
  assert.deepEqual(
    guideLevels.map((x) => x.length),
    [5, 7, 12],
  );
  for (const [t, list] of guideLevels.entries())
    list.forEach((level, i) => {
      const { rows, sources } = guide(t, i);
      assert.equal(rows.length, 19, level);
      assert.equal(new Set(rows.map(([k]) => k)).size, 19);
      for (const [k, v] of rows)
        assert(v && !/undefined|NaN|null/.test(v), level + k + v);
      assert(sources.every(([, u]) => u.startsWith("https://")));
    });
  const find = (t, i, k) => guide(t, i).rows.find(([x]) => x === k)[1];
  assert.match(find(0, 4, "合格標準"), /100 分/);
  assert.match(find(1, 6, "費用"), /6,800/);
  assert.match(find(1, 6, "合格標準"), /80%.*70%/);
  assert.match(find(2, 8, "合格標準"), /70%.*140/);
  assert.match(find(2, 9, "合格標準"), /80%.*160/);
  assert.match(find(2, 11, "費用"), /6,700/);
  for (const r of rounds.flat()) assert(r.from < r.to && r.to < r.date, r.name);
  assert(others.length >= 6 && alerts.every((a) => a.url));
});
import {
  panoramaRows,
  goalProfiles,
  jlptBlueprints,
  jlptCurricula,
  jpMasteryTiers,
  kanMasteryTiers,
  jftCurriculum,
  bjtCurriculum,
} from "../src/exam-curriculum.ts";
import {
  jlptFullMocks,
  specialMondaiExtra,
  jftMockItems,
  bjtMockItems,
  evalJftTier,
  evalBjtBand,
} from "../src/exam-mocks.ts";
test("exam panorama, deep curricula and unseen full-spectrum/JFT/BJT mocks are complete and valid", () => {
  assert.equal(panoramaRows.length, 7);
  assert.equal(goalProfiles.length, 6);
  assert.equal(jlptBlueprints.length, 5);
  assert.equal(jlptCurricula.length, 5);
  for (const c of jlptCurricula) {
    assert.equal(c.chapters.length, 4, c.level);
    for (const ch of c.chapters) {
      assert(ch.pillars.length >= 2 && ch.confusions.length >= 1, ch.id);
      assert(ch.quiz.options[ch.quiz.answer], ch.id);
      for (const ex of ch.examples)
        if (ex.audio)
          assert(fs.statSync("public/" + ex.audio).size > 500, ex.audio);
    }
  }
  assert.equal(jpMasteryTiers.length, 3);
  assert.equal(kanMasteryTiers.length, 4);
  for (const tier of [...jpMasteryTiers, ...kanMasteryTiers])
    for (const ex of tier.examples)
      if (ex.audio)
        assert(fs.statSync("public/" + ex.audio).size > 500, ex.audio);
  for (const sec of [...jftCurriculum.sections, ...bjtCurriculum.sections])
    assert(
      fs.statSync("public/" + sec.example.audio).size > 500,
      sec.example.audio,
    );

  const existingIds = new Set(
    catalog
      .flatMap((t) => t.flatMap((g) => [...g.bank, ...g.extra]))
      .map((q) => q.id),
  );
  const newItems = [
    ...jlptFullMocks.flatMap((m) => m.items),
    ...specialMondaiExtra,
    ...jftMockItems,
    ...bjtMockItems,
  ];
  assert.equal(jlptFullMocks.length, 5);
  for (const m of jlptFullMocks) {
    assert.equal(m.items.length, 14, m.level);
    assert(
      m.items.some((q) => q.mondai?.includes("★") && q.prompt.includes("★")),
      m.level,
    );
    assert(
      m.items.some((q) => q.mondai?.includes("文章の文法")),
      m.level,
    );
    assert(
      m.items.some((q) => q.mondai?.includes("情報検索")),
      m.level,
    );
    assert.equal(m.items.filter((q) => q.skill === 3).length, 3, m.level);
  }
  assert.equal(jftMockItems.length, 16);
  assert.equal(bjtMockItems.length, 15);
  // BJT 第2部 聴読解必須同時具備視覺圖表（context）與語音音檔（audio）
  const bjtPart2 = bjtMockItems.filter((q) => q.skill === 1);
  assert.equal(bjtPart2.length, 5);
  for (const q of bjtPart2) assert(q.context && q.audio, q.id);

  const seenNew = new Set();
  for (const q of newItems) {
    assert(!existingIds.has(q.id), "collision with catalog: " + q.id);
    assert(!seenNew.has(q.id), "duplicate new id: " + q.id);
    seenNew.add(q.id);
    assert(q.prompt && q.why && q.options.length >= 3, q.id);
    assert.equal(new Set(q.options).size, q.options.length, q.id);
    if (q.audio) assert(fs.statSync("public/" + q.audio).size > 500, q.audio);
  }
  assert.equal(seenNew.size, 106);
  assert.match(evalJftTier(14, 16).tier, /A2\.2/);
  assert.match(evalJftTier(10, 16).tier, /A1/);
  assert.match(evalBjtBand(14, 15).band, /J1/);
  assert.match(evalBjtBand(11, 15).band, /J2/);
});
