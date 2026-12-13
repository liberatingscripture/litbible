// test/desk-label-rules.test.js
//
// The rule boxes under a ticked label (Q415), written with a saved passage:
// planLabelRules plans them inside the save's own transaction, and rulesSaid
// is what the undo bar adds. The verse menu's Save and a saved passage's
// Edit… share both (BVJ, 2026-12-12: “should be included from the
// beginning”).

import { test } from "node:test";
import assert from "node:assert/strict";

import { planLabelRules, rulesSaid } from "../src/lib/desk-label-rules.mjs";
import { COLLECTION_LIMITS } from "../src/lib/desk-collection-format.mjs";
import { addRule, createCollection, headingMember, ruleFor } from "../src/lib/desk-collections.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";

const ctx = { now: "2026-12-12T10:00:00.000Z", client: "web/test", contentVersion: "v1" };
const later = { ...ctx, now: "2026-12-12T10:05:00.000Z" };
let n = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;

const label = (name) => createRecord("label", { name }, { ...ctx, id: nextId() });
const saved = (verse, labels) =>
  createRecord("savedPassage", { bookKey: "john", chapter: 3, verse, endVerse: verse, labels }, { ...ctx, id: nextId() });
const collection = (name, members = []) => createCollection({ name, members }, { ...ctx, id: nextId() });
const match = (labelId) => ({ kind: "savedPassage", label: labelId });

test("a box ticked adds the rule, and the bar counts what it brought in", () => {
  const lent = label("Lent");
  const readings = collection("Lent readings");
  const one = saved(16, [lent.id]);
  const two = saved(18, [lent.id]);
  const after = [lent, readings, one, two];
  const asks = [{ label: { key: "lent", name: "Lent" }, collectionId: readings.id, on: true }];
  const plan = planLabelRules(after, asks, new Map([["lent", lent.id]]), later);
  assert.equal(plan.refused, null);
  assert.equal(plan.put.length, 1, "the collection, written once");
  assert.ok(ruleFor(plan.put[0], match(lent.id), after), "it now adds every saved passage labeled Lent");
  assert.deepEqual(
    plan.changed.map(({ on, count, id, where }) => [on, count, id, where]),
    [[true, 2, readings.id, "Lent readings"]],
  );
  assert.deepEqual(rulesSaid(plan.changed), {
    words: "2 saved passages labeled Lent added to Lent readings, and new ones will be.",
    link: readings.id,
  });
});

test("a label made at this Save works: its id comes from the save's own write", () => {
  const made = label("Advent");
  const series = collection("Advent series");
  const passage = saved(5, [made.id]);
  const asks = [{ label: { key: "new:advent", name: "Advent" }, collectionId: series.id, on: true }];
  const plan = planLabelRules([series, made, passage], asks, new Map([["new:advent", made.id]]), later);
  assert.ok(ruleFor(plan.put[0], match(made.id), [made, passage]));
  // A label with no id yet (none was written for it) asks for nothing.
  const none = planLabelRules([series], asks, new Map(), later);
  assert.deepEqual(none, { put: [], changed: [], refused: null });
});

test("a box unticked stops the rule and keeps what it held as items", () => {
  const lent = label("Lent");
  const passage = saved(16, [lent.id]);
  const ruled = addRule(collection("Lent readings"), match(lent.id), [lent, passage], ctx);
  const after = [lent, passage, ruled];
  const asks = [{ label: { key: "lent", name: "Lent" }, collectionId: ruled.id, on: false }];
  const plan = planLabelRules(after, asks, new Map([["lent", lent.id]]), later);
  const [next] = plan.put;
  assert.equal(ruleFor(next, match(lent.id), after), null, "the rule is gone");
  assert.ok(next.members.some((m) => m.type === "item" && m.recordId === passage.id), "its passage stays, as an item");
  assert.deepEqual(rulesSaid(plan.changed), {
    words: "The saved passage labeled Lent stays in Lent readings, and new ones won’t be added.",
    link: ruled.id,
  });
});

test("a box asking for what is already so writes nothing", () => {
  const lent = label("Lent");
  const ruled = addRule(collection("Lent readings"), match(lent.id), [lent], ctx);
  const plan = planLabelRules([lent, ruled], [{ label: { key: "lent", name: "Lent" }, collectionId: ruled.id, on: true }], new Map([["lent", lent.id]]), later);
  assert.deepEqual(plan, { put: [], changed: [], refused: null });
});

test("several rules: one collection is “Rules changed in X,” several are counted, and a deleted one is passed over", () => {
  const lent = label("Lent");
  const hope = label("Hope");
  const a = collection("Lent readings");
  const b = collection("Sermon prep");
  const ids = new Map([["lent", lent.id], ["hope", hope.id]]);
  const both = [
    { label: { key: "lent", name: "Lent" }, collectionId: a.id, on: true },
    { label: { key: "hope", name: "Hope" }, collectionId: a.id, on: true },
  ];
  const one = planLabelRules([lent, hope, a, b], both, ids, later);
  assert.equal(one.put.length, 1, "one collection, one write");
  assert.deepEqual(rulesSaid(one.changed), { words: "Rules changed in Lent readings.", link: a.id });

  const spread = [...both, { label: { key: "lent", name: "Lent" }, collectionId: b.id, on: true }];
  const two = planLabelRules([lent, hope, a, b], spread, ids, later);
  assert.equal(two.put.length, 2);
  assert.deepEqual(rulesSaid(two.changed), { words: "Rules changed in two collections.", link: null });

  const gone = planLabelRules([lent, hope, a], spread, ids, later);
  assert.equal(gone.refused, null);
  assert.equal(gone.put.length, 1, "Sermon prep was deleted meanwhile: passed over");
});

test("a full collection refuses the whole save, by name", () => {
  const lent = label("Lent");
  const members = Array.from({ length: COLLECTION_LIMITS.members }, (_, i) => headingMember(`Part ${i + 1}`, { id: nextId() }));
  const full = collection("Lent readings", members);
  const plan = planLabelRules([lent, full], [{ label: { key: "lent", name: "Lent" }, collectionId: full.id, on: true }], new Map([["lent", lent.id]]), later);
  assert.deepEqual(plan, { put: [], changed: [], refused: "Lent readings is full, so nothing was saved." });
});

test("nothing changed says nothing", () => {
  assert.deepEqual(rulesSaid([]), { words: "", link: null });
  assert.deepEqual(rulesSaid(undefined), { words: "", link: null });
});
