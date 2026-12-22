// Saved passages (desk-saved-passages.mjs; format kind 13, E324): Save always
// saves to the Notebook and asks for nothing first; saved passages may
// overlap, but exactly the same verses are saved once; labels chosen in a
// window and made in the same write, so one undo takes back both.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createRecord } from "../src/lib/desk-records.mjs";
import {
  NOT_A_PASSAGE,
  SAVED_GONE,
  SAVED_NEWER,
  labelChoice,
  passagePlace,
  planSaveChoices,
  planUnsave,
  savedAlreadyWords,
} from "../src/lib/desk-saved-passages.mjs";

let n = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
const stamp = () => ({ now: "2026-12-12T12:00:00.000Z", client: "web/test", contentVersion: "v1" });
const make = (kind, fields) => createRecord(kind, fields, { ...stamp(), id: nextId() });
const saved = (verse, endVerse = verse, extra = {}) => make("savedPassage", { bookKey: "john", chapter: 3, verse, endVerse, labels: [], ...extra });
const reads = (records) => ({ get: async (id) => records.find((r) => r.id === id) ?? null, all: async () => records });
const box = (label, on, was = false) => ({ key: label.id ?? `new:${label.name}`, id: label.id ?? null, name: label.name, was, on });

test("passagePlace reads a reference as a saved passage's verses", () => {
  assert.deepEqual(passagePlace({ bookKey: "john", chapter: 3, verse: 16 }).place, { bookKey: "john", chapter: 3, verse: 16, endVerse: 16 });
  assert.deepEqual(passagePlace({ bookKey: "john", chapter: 3, verse: 16, rangeEnd: 18 }).place, { bookKey: "john", chapter: 3, verse: 16, endVerse: 18 });
  assert.deepEqual(passagePlace({ bookKey: "john", chapter: 3 }).place, { bookKey: "john", chapter: 3, verse: 1, endVerse: 36 }, "a chapter alone is all of it");
  assert.equal(passagePlace({ bookKey: "john", chapter: 3, verse: 30, rangeEnd: 90 }).place.endVerse, 36, "a range's end past the chapter comes back");
  assert.equal(passagePlace({ bookKey: "john", chapter: 3, verse: 40 }).problem, "John 3 has 36 verses.");
  assert.equal(passagePlace({ bookKey: "john", chapter: 30, verse: 1 }).problem, "John has 21 chapters.");
  assert.equal(passagePlace({ bookKey: "jude", chapter: 2, verse: 1 }).problem, "Jude has 1 chapter.");
  assert.equal(passagePlace({ bookKey: "genesis", chapter: 1, verse: 1 }).problem, NOT_A_PASSAGE);
  assert.equal(passagePlace(null).problem, NOT_A_PASSAGE);
});

test("Save with nothing picked writes one saved passage, and nothing else", async () => {
  const out = await planSaveChoices(reads([]), { id: null, place: { bookKey: "john", chapter: 3, verse: 16, endVerse: 18 }, labels: [] }, { ...stamp(), id: nextId() });
  assert.equal(out.problem, null);
  assert.equal(out.made, true);
  assert.equal(out.plan.put.length, 1);
  const [r] = out.plan.put;
  assert.equal(r.kind, "savedPassage");
  assert.deepEqual([r.bookKey, r.chapter, r.verse, r.endVerse], ["john", 3, 16, 18]);
  assert.deepEqual(r.labels, []);
  assert.equal(r, out.record);
});

test("a label typed in the window is made in the same write; one the notebook has already is used", async () => {
  const advent = make("label", { name: "Advent" });
  const out = await planSaveChoices(
    reads([advent]),
    { id: null, place: { bookKey: "john", chapter: 3, verse: 5 }, labels: [box({ name: "Holy Week" }, true), box({ name: " advent " }, true)] },
    { ...stamp(), id: nextId() },
  );
  assert.equal(out.labelsMade.length, 1, "one new label");
  const [week] = out.labelsMade;
  assert.equal(week.kind, "label");
  assert.equal(week.name, "Holy Week");
  assert.notEqual(week.id, out.record.id, "the label has an id of its own");
  assert.deepEqual(out.plan.put.map((r) => r.kind), ["label", "savedPassage"], "the label is written before the record that names it");
  assert.deepEqual(out.record.labels, [week.id, advent.id]);
  assert.equal(out.labelIds.get("new: advent "), advent.id);
});

test("Save on verses saved already changes that one: a second is never made", async () => {
  const lent = make("label", { name: "Lent" });
  const there = saved(16, 18);
  const out = await planSaveChoices(reads([lent, there]), { id: null, place: { bookKey: "john", chapter: 3, verse: 16, endVerse: 18 }, labels: [box(lent, true)] }, stamp());
  assert.equal(out.made, false);
  assert.equal(out.record.id, there.id);
  assert.deepEqual(out.record.labels, [lent.id]);
  assert.deepEqual(out.plan.put.map((r) => r.id), [there.id]);
  // With nothing to change, nothing is written.
  const same = await planSaveChoices(reads([there]), { id: null, place: { bookKey: "john", chapter: 3, verse: 16, endVerse: 18 }, labels: [] }, stamp());
  assert.equal(same.plan, null);
  assert.equal(same.problem, null);
  assert.equal(same.record.id, there.id);
});

test("saved passages may overlap; moving one onto exactly another's verses is refused", async () => {
  const a = saved(1, 3);
  const b = saved(5, 8);
  const records = [a, b];
  const overlap = await planSaveChoices(reads(records), { id: a.id, place: { bookKey: "john", chapter: 3, verse: 2, rangeEnd: 6 }, labels: [] }, stamp());
  assert.equal(overlap.problem, null);
  assert.deepEqual([overlap.record.verse, overlap.record.endVerse], [2, 6]);
  assert.equal(overlap.record.id, a.id);
  const onto = await planSaveChoices(reads(records), { id: a.id, place: { bookKey: "john", chapter: 3, verse: 5, rangeEnd: 8 }, labels: [] }, stamp());
  assert.equal(onto.plan, null);
  assert.equal(onto.problem, savedAlreadyWords({ bookKey: "john", chapter: 3, verse: 5, endVerse: 8 }));
  assert.equal(onto.problem, "John 3:5–8 is saved already.");
  // Its own verses again are no move at all.
  const stay = await planSaveChoices(reads(records), { id: a.id, place: { bookKey: "john", chapter: 3, verse: 1, rangeEnd: 3 }, labels: [] }, stamp());
  assert.equal(stay.plan, null);
  assert.equal(stay.problem, null);
});

test("a change is refused when the saved passage is gone, is another kind, or a newer version wrote it", async () => {
  const bookmark = make("bookmark", { bookKey: "john", chapter: 3, verse: 1, endVerse: 1, follow: true, name: "Here" });
  assert.equal((await planSaveChoices(reads([]), { id: "nope", labels: [] }, stamp())).problem, SAVED_GONE);
  assert.equal((await planSaveChoices(reads([bookmark]), { id: bookmark.id, labels: [] }, stamp())).problem, SAVED_GONE);
  const newer = { ...saved(9), schema: 99 };
  assert.equal((await planSaveChoices(reads([newer]), { id: newer.id, labels: [] }, stamp())).problem, SAVED_NEWER);
  const badPlace = await planSaveChoices(reads([saved(10)]), { id: null, place: null, labels: [] }, stamp());
  assert.equal(badPlace.problem, NOT_A_PASSAGE);
});

test("labelChoice writes only what the reader changed, and never puts back a label deleted meanwhile", () => {
  const advent = make("label", { name: "Advent" });
  const lent = make("label", { name: "Lent" });
  const records = [advent];
  const choice = labelChoice(records, [box(advent, false, true), box(lent, true, false), box({ name: "Advent" }, true)], stamp());
  assert.deepEqual(choice.made, [], "a typed name the notebook has is that label");
  assert.equal(choice.idOf.get(lent.id), lent.id);
  assert.equal(choice.labels.on.includes(lent.id), false, "Lent was deleted meanwhile, so it isn't put back on");
  assert.deepEqual(choice.labels.off, [advent.id], "Advent unticked");
  assert.deepEqual(choice.labels.on, [advent.id], "and the typed “Advent” ticks it again: the box the reader ticked last wins");
  assert.equal(labelChoice(records, [box(advent, true, true)], stamp()).labels, null, "nothing changed");
});

test("Unsave sends it, and any copy on exactly its verses, to the trash; null when it is gone", () => {
  const a = saved(16);
  const copy = saved(16);
  const other = saved(16, 17);
  const plan = planUnsave([a, copy, other], a.id, stamp());
  assert.deepEqual(plan.remove.sort(), [a.id, copy.id].sort());
  assert.equal(plan.trash.length, 2);
  assert.ok(plan.put.every((r) => r.kind === "trash" && r.deletedKind === "savedPassage"));
  assert.equal(plan.remove.includes(other.id), false, "an overlap is a saved passage of its own");
  assert.equal(planUnsave([other], a.id, stamp()), null);
});
