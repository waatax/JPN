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
