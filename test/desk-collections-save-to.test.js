// test/desk-collections-save-to.test.js
//
// Saving a passage into collections (E324; BVJ, 2026-12-12): a passage put in
// a collection is always saved to the Notebook too, so it goes in as its
// saved passage's item. The planner Save's Collections boxes write through
// (`planSaveTo`), the saved passage found or made (`savedPassageFor`), one
// passage per collection (`holdsPassage`, `passageHeld`, `collectionRows`),
// and "Save to Notebook" on an older passage member (`passageToSaved`,
// `planPassageToSaved`). The boxes themselves are driven in
// test/desk-save-collections-dom.test.js.

import { test } from "node:test";
import assert from "node:assert/strict";

import { createRecord, validateRecord } from "../src/lib/desk-records.mjs";
import {
  collectionRows,
  createCollection,
  holdsPassage,
  itemMember,
  passageHeld,
  passageInside,
  passageMember,
  passageToSaved,
  planPassageToSaved,
  planSaveTo,
  ruleMember,
  savedPassageFor,
  textMember,
} from "../src/lib/desk-collections.mjs";

const VERSION = "v20261212.1a2b3c4d";
const T0 = "2026-12-12T09:00:00.000Z";
const T1 = "2026-12-12T10:00:00.000Z";
const ctx = { now: T0, client: "web/2026.12", contentVersion: VERSION };
const later = { ...ctx, now: T1 };

let counter = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`;
const make = (kind, fields) => createRecord(kind, fields, { ...ctx, id: nextId() });
const verses = (chapter, verse, endVerse = verse) => ({ bookKey: "john", chapter, verse, endVerse });
const saved = (chapter, verse, endVerse = verse, labels = []) => make("savedPassage", { ...verses(chapter, verse, endVerse), labels });
const items = (c) => c.members.filter((m) => m.type === "item").map((m) => m.recordId);

test("savedPassageFor: the saved passage on exactly those verses, or a new one with the words' copy", () => {
  const there = saved(3, 16, 17);
  assert.equal(savedPassageFor([there], verses(3, 16, 17), ctx).record, there);
  assert.equal(savedPassageFor([there], verses(3, 16, 17), ctx).made, false);

  const fields = { ...verses(3, 16), verseCopy: "For God so loved", verseCopyAsOf: VERSION, quote: "loved" };
  const { record, made } = savedPassageFor([there], fields, ctx);
  assert.equal(made, true, "overlapping verses aren't the same verses");
  assert.equal(record.kind, "savedPassage");
  assert.deepEqual(
    [record.verse, record.endVerse, record.verseCopy, record.verseCopyAsOf, record.labels],
    [16, 16, "For God so loved", VERSION, []],
  );
  assert.equal(record.quote, undefined, "whole verses: anything else the fields carry is left behind");
  assert.deepEqual(validateRecord(record), []);
});

test("holdsPassage and passageHeld: an older passage member, or the saved passage as an item or by a rule", () => {
  const sp = saved(3, 16, 17, ["L1"]);
  const label = { ...make("label", { name: "Advent" }), id: "L1" };
  const records = [sp, label];
  const asItem = createCollection({ name: "A", members: [itemMember(sp.id)] }, ctx);
  const byRule = createCollection({ name: "B", members: [ruleMember({ kind: "savedPassage", label: "L1" })] }, ctx);
  const old = createCollection({ name: "C", members: [passageMember(verses(3, 16, 17))] }, ctx);
  const none = createCollection({ name: "D", members: [] }, ctx);

  assert.equal(holdsPassage(asItem, verses(3, 16, 17), records), true);
  assert.equal(holdsPassage(asItem, verses(3, 16, 17)), false, "without the notebook only passage members count");
  assert.equal(holdsPassage(byRule, verses(3, 16, 17), records), true);
  assert.equal(holdsPassage(old, verses(3, 16, 17), records), true);
  assert.equal(holdsPassage(none, verses(3, 16, 17), records), false);
  assert.equal(holdsPassage(asItem, verses(3, 16), records), false, "only the same verses");

  assert.equal(passageHeld(old, sp, sp, records).passage, old.members[0].id);
  assert.equal(passageHeld(old, sp, null, records).held, true, "a passage not saved yet is held by an older member");
  assert.equal(passageHeld(byRule, sp, sp, records).rule?.type, "rule");
  assert.equal(passageHeld(none, sp, sp, records).held, false);
});

test("planSaveTo: ticked puts the saved passage in as an item, unticked takes it out, in one plan", () => {
  const sp = saved(3, 16);
  const a = createCollection({ name: "Advent", members: [] }, ctx);
  const b = createCollection({ name: "Lent", members: [itemMember(sp.id), passageMember(verses(3, 16))] }, ctx);
  const records = [sp, a, b];
  const out = planSaveTo(records, sp.id, [{ collectionId: a.id, on: true }, { collectionId: b.id, on: false }], later);
  assert.equal(out.refused, null);
  const byId = new Map(out.put.map((r) => [r.id, r]));
  assert.deepEqual(items(byId.get(a.id)), [sp.id]);
  assert.deepEqual(byId.get(b.id).members, [], "its item and the older passage on its verses both go");
  assert.deepEqual(out.changed.map((x) => [x.where, x.on]), [["Advent", true], ["Lent", false]]);
  assert.ok(!out.put.some((r) => r.id === sp.id), "the saved passage itself is the save's to write");
});

test("planSaveTo: what is as asked changes nothing, a gone collection is passed over, a full one refuses", () => {
  const sp = saved(3, 16);
  const held = createCollection({ name: "Held", members: [itemMember(sp.id)] }, ctx);
  const records = [sp, held];
  assert.deepEqual(planSaveTo(records, sp.id, [{ collectionId: held.id, on: true }, { collectionId: "gone", on: true }], later).put, []);
  assert.deepEqual(planSaveTo(records, "not saved", [{ collectionId: held.id, on: false }], later).put, []);

  const fill = Array.from({ length: 1000 }, (_, i) => passageMember(verses(1, 1 + (i % 51), 1 + (i % 51))));
  const full = { ...createCollection({ name: "Full", members: [] }, ctx), members: fill };
  const refused = planSaveTo([sp, full], sp.id, [{ collectionId: full.id, on: true }], later);
  assert.deepEqual(refused.put, []);
  assert.equal(refused.refused, "Full is full, so nothing was saved.");
});

test("planSaveTo: a rule's record unticked is left out of the rule; ticked again it comes back", () => {
  const label = make("label", { name: "Advent" });
  const sp = saved(3, 16, 16, [label.id]);
  const rule = ruleMember({ kind: "savedPassage", label: label.id });
  const c = createCollection({ name: "Advent", members: [rule] }, ctx);
  const out = planSaveTo([label, sp, c], sp.id, [{ collectionId: c.id, on: false }], later);
  const next = out.put[0];
  assert.deepEqual(next.members.find((m) => m.type === "rule").except, [sp.id], "left out, not the rule removed");
  const back = planSaveTo([label, sp, next], sp.id, [{ collectionId: c.id, on: true }], { ...ctx, now: "2026-12-12T11:00:00.000Z" });
  assert.deepEqual(items(back.put[0]), [sp.id], "brought back as an item");
});

test("planSaveTo: a seam's place, and new collections holding it", () => {
  const sp = saved(3, 16);
  const note = make("note", { ...verses(1, 1), body: "x", marker: "note" });
  const first = itemMember(note.id);
  const c = createCollection({ name: "Advent", members: [first] }, ctx);
  const records = [sp, note, c];
  const placed = planSaveTo(records, sp.id, [{ collectionId: c.id, on: true, before: first.id }], later);
  assert.deepEqual(items(placed.put[0]), [sp.id, first.recordId], "before the row the seam names");

  const fresh = planSaveTo(records, sp.id, [], later, { fresh: [{ name: "  Week 1 " }] });
  assert.equal(fresh.made.length, 1);
  assert.equal(fresh.made[0].name, "Week 1");
  assert.deepEqual(items(fresh.made[0]), [sp.id]);
  assert.deepEqual(fresh.put, fresh.made);
  assert.deepEqual(fresh.changed, [{ id: fresh.made[0].id, where: "Week 1", on: true, made: true }]);
});

test("passageInside and planSaveTo's inside: the narrowest passage the collection holds around the verses (E194)", () => {
  const sp = saved(1, 5);
  const wide = passageMember(verses(1, 1, 18));
  const held = saved(1, 4, 6);
  const elsewhere = saved(1, 5, 9);
  const same = passageMember(verses(1, 5));
  const c = createCollection({ name: "Prologue", members: [wide, itemMember(held.id)] }, ctx);
  const records = [sp, held, elsewhere, c];
  assert.equal(passageInside(c, sp, records, sp.id), "John 1:4–6", "a saved passage held as an item, narrower than the older passage");
  assert.equal(passageInside({ ...c, members: [wide] }, sp, records, sp.id), "John 1:1–18");
  assert.equal(passageInside({ ...c, members: [same] }, sp, records, sp.id), "", "the same verses are no passage around");
  assert.equal(passageInside(c, verses(2, 1), records), "", "another chapter");

  const into = planSaveTo(records, sp.id, [{ collectionId: c.id, on: true }], later);
  assert.deepEqual(into.changed, [{ id: c.id, where: "Prologue", on: true, inside: "John 1:4–6" }]);
  const plain = planSaveTo([sp, createCollection({ name: "Empty", members: [] }, ctx)], sp.id, [], later);
  assert.equal(plain.changed.some((ch) => "inside" in ch), false);
});

test("passageToSaved: the item takes the passage's place under a new id, keeping when it was added and its kept text", () => {
  const sp = saved(3, 16, 17);
  const before = itemMember(nextId());
  const old = { ...passageMember(verses(3, 16, 17)), added: "2026-12-01T09:00:00.000Z" };
  const after = itemMember(nextId());
  const c = createCollection({ name: "Advent", members: [before, old, after] }, ctx);
  const kept = { ...textMember("<p>Read it twice.</p>"), with: old.id };
  const withText = { ...c, members: [before, old, kept, after], editedAt: T0 };
  const next = passageToSaved(withText, old.id, sp.id, later);
  const item = next.members[1];
  assert.equal(item.type, "item");
  assert.equal(item.recordId, sp.id);
  assert.notEqual(item.id, old.id, "a new id, so another copy's list can't bring the passage back");
  assert.equal(item.added, old.added);
  assert.equal(next.members[2].with, item.id, "the kept text keeps with the item");
  assert.ok(next.removed.includes(old.id), "the old id on removed");
  assert.equal(next.editedAt, T0, "taking the same place arranges nothing");

  const both = { ...c, members: [before, old, itemMember(sp.id), after] };
  const merged = passageToSaved(both, old.id, sp.id, later);
  assert.deepEqual(merged.members.map((m) => m.type), ["item", "item", "item"], "held as the saved passage already: the passage just goes");
  assert.equal(passageToSaved(c, "no such member", sp.id, later), c);
});

test("planPassageToSaved: one write of the saved passage (made from the member) and the collection", () => {
  const old = { ...passageMember({ ...verses(4, 7, 10), verseCopy: "A woman of Samaria", verseCopyAsOf: VERSION }) };
  const c = createCollection({ name: "Advent", members: [old] }, ctx);
  const plan = planPassageToSaved([c], c.id, old.id, later);
  assert.equal(plan.changed, true);
  assert.equal(plan.made, true);
  assert.equal(plan.record.verseCopy, "A woman of Samaria");
  assert.deepEqual(plan.put.map((r) => r.kind), ["savedPassage", "collection"]);
  assert.deepEqual(items(plan.collection), [plan.record.id]);

  const there = saved(4, 7, 10);
  const reuse = planPassageToSaved([there, c], c.id, old.id, later);
  assert.equal(reuse.made, false);
  assert.equal(reuse.record, there);
  assert.deepEqual(reuse.put.map((r) => r.id), [c.id]);

  assert.deepEqual(planPassageToSaved([c], "gone", old.id, later), { gone: true });
  assert.equal(planPassageToSaved([c], c.id, "no such member", later).changed, false);
});

test("collectionRows: an older passage gives way to the saved passage on the same verses", () => {
  const sp = saved(3, 16, 17);
  const c = createCollection({ name: "Advent", members: [passageMember(verses(3, 16, 17)), itemMember(sp.id), passageMember(verses(3, 18))] }, ctx);
  const rows = collectionRows(c, [sp], { order: "mine" }).rows;
  assert.deepEqual(rows.map((r) => r.type), ["record", "passage"], "one row for John 3:16–17, and John 3:18 still shows");
  assert.equal(rows[0].record.id, sp.id);
});
