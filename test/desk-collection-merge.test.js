// test/desk-collection-merge.test.js
//
// Collections merge member by member (collectionFormat 2; BVJ, 2026-12-04;
// STUDY-DESK-FORMAT.md, "Collections (kind 12)", "When two copies meet").
// The shared cases are merge vectors versions 10 to 12 (test/desk-merge.test.js runs
// them); this file holds what they don't: what each of the website's changes
// writes for the merge (`removed`, `editedAt`, `collectionFormat`), undo and
// redo, the merge's limits, and copies meeting in any order.

import { test } from "node:test";
import assert from "node:assert/strict";

import { COLLECTION_FORMAT, COLLECTION_LIMITS, REMOVED_LIMIT, addRemoved, collectionEdited } from "../src/lib/desk-collection-format.mjs";
import {
  addHeading,
  addItems,
  addPassage,
  addRule,
  carryHighlights,
  createCollection,
  editHeading,
  leaveOut,
  moveRow,
  planCollectionChange,
  removeMember,
  setCollectionFields,
  setOrder,
} from "../src/lib/desk-collections.mjs";
import { createRecord, trashRecord, validateRecord } from "../src/lib/desk-records.mjs";
import { inversePlan, makeEntry, redoPlan, stillCurrent } from "../src/lib/desk-history.mjs";
import { mergeSets } from "../src/lib/desk-merge.mjs";

const T0 = "2026-12-01T09:00:00.000Z";
const T1 = "2026-12-02T09:00:00.000Z";
const T2 = "2026-12-03T09:00:00.000Z";
const T3 = "2026-12-04T09:00:00.000Z";
const NOW = "2026-12-10T09:00:00.000Z";
const at = (now) => ({ now, client: "web/2026.12", contentVersion: "v1" });
let counter = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`;
const note = () => createRecord("note", { bookKey: "john", chapter: 3, verse: 16, body: "A note", marker: "note" }, { ...at(T0), id: nextId() });

const ids = (c) => c.members.map((m) => m.id);

/* ── What a change writes ────────────────────────────────────────────── */

test("a collection is made in collectionFormat 2, with editedAt its making", () => {
  const c = createCollection({ name: "Advent" }, at(T0));
  assert.equal(c.collectionFormat, COLLECTION_FORMAT);
  assert.equal(COLLECTION_FORMAT, 2);
  assert.equal(c.editedAt, T0);
  assert.equal("removed" in c, false, "no list until something is taken out");
  assert.deepEqual(validateRecord(c), []);
});

test("adding and removing are what it holds: editedAt stays, and a removal lists the member's id", () => {
  const [a, b] = [note(), note()];
  const c = addItems(createCollection({ name: "Advent" }, at(T0)), [a.id, b.id], at(T1));
  assert.equal(c.editedAt, T0, "adding moves no editedAt");
  assert.equal(c.modified, T1);
  const taken = c.members[0].id;
  const out = removeMember(c, taken, at(T2));
  assert.equal(out.editedAt, T0, "removing moves no editedAt");
  assert.deepEqual(out.removed, [taken]);
  const passage = addPassage(out, { bookKey: "luke", chapter: 1, verse: 26, endVerse: 38 }, at(T3));
  assert.equal(passage.editedAt, T0);
  assert.deepEqual(passage.removed, [taken], "the list carries on through later changes");
  assert.deepEqual(validateRecord(passage), []);
});

test("describing, the order, a heading and a move are the collection itself: editedAt moves", () => {
  const [a, b] = [note(), note()];
  const c = addItems(createCollection({ name: "Advent" }, at(T0)), [a.id, b.id], at(T0));
  assert.equal(setCollectionFields(c, { description: "Four weeks" }, at(T1)).editedAt, T1);
  assert.equal(setOrder(c, "type", at(T1)).editedAt, T1);
  const headed = addHeading(c, "Week one", null, [a, b], at(T1));
  assert.equal(headed.editedAt, T1);
  const heading = headed.members.find((m) => m.type === "heading");
  assert.equal(editHeading(headed, heading.id, "Week two", at(T2)).editedAt, T2);
  assert.equal(removeMember(headed, heading.id, at(T2)).editedAt, T2, "a heading taken out is the collection itself");
  const moved = moveRow(c, c.members[1].id, c.members[0].id, [a, b], at(T2));
  assert.deepEqual(moved.members.map((m) => m.recordId), [b.id, a.id]);
  assert.equal(moved.editedAt, T2);
  assert.equal("removed" in moved, false, "a move takes nothing out");
});

test("collectionEdited: a member put anywhere but the end is an arrangement; at the end, or a rule's except, isn't", () => {
  const base = { name: "A", members: [{ id: "a" }, { id: "b" }] };
  assert.equal(collectionEdited(base, { ...base, members: [{ id: "a" }, { id: "b" }, { id: "c" }] }), false);
  assert.equal(collectionEdited(base, { ...base, members: [{ id: "a" }, { id: "c" }, { id: "b" }] }), true);
  assert.equal(collectionEdited(base, { ...base, members: [{ id: "b" }] }), false);
  assert.equal(collectionEdited(base, { ...base, members: [{ id: "b" }, { id: "a" }] }), true);
  const ruled = { name: "A", members: [{ id: "r", type: "rule", match: { kind: "highlight", color: "yellow" }, except: [] }] };
  assert.equal(collectionEdited(ruled, { name: "A", members: [{ ...ruled.members[0], except: ["x"] }] }), false);
});

test("leaving out a held record lists its item's id; the record comes back under a new one", () => {
  const label = createRecord("label", { name: "Advent" }, { ...at(T0), id: nextId() });
  const bm = createRecord("savedPassage", { bookKey: "luke", chapter: 1, verse: 2, endVerse: 2, labels: [label.id] }, { ...at(T0), id: nextId() });
  const records = [label, bm];
  let c = addItems(createCollection({ name: "Advent" }, at(T0)), [bm.id], at(T0));
  c = addRule(c, { kind: "savedPassage", label: label.id }, records, at(T0));
  const item = c.members[0].id;
  const out = leaveOut(c, bm.id, records, at(T1));
  assert.deepEqual(out.removed, [item]);
  assert.equal(out.editedAt, T0, "leaving out is what it holds");
});

test("planCollectionChange lists the members a write prunes, so another copy doesn't put them back", () => {
  const a = note();
  const c = addItems(createCollection({ name: "Advent" }, at(T0)), [a.id], at(T0));
  const gone = { ...trashRecord(a, { ...at(T1), id: nextId() }), record: null };
  const plan = planCollectionChange([c, gone], c.id, (x) => setCollectionFields(x, { name: "Advent, year C" }, at(T2)));
  assert.equal(plan.collection.members.length, 0);
  assert.deepEqual(plan.collection.removed, [c.members[0].id]);
});

test("addRemoved keeps the last REMOVED_LIMIT ids, each once, the oldest dropped first", () => {
  const many = Array.from({ length: REMOVED_LIMIT }, (_, i) => `r${i}`);
  assert.deepEqual(addRemoved(many, ["r5"]), many, "an id already there isn't listed twice");
  const more = addRemoved(many, ["new"]);
  assert.equal(more.length, REMOVED_LIMIT);
  assert.equal(more[0], "r1");
  assert.equal(more.at(-1), "new");
});

test("the format check takes removed and editedAt, and refuses either malformed", () => {
  const c = createCollection({ name: "Advent" }, at(T0));
  assert.deepEqual(validateRecord({ ...c, removed: ["a", "b"] }), []);
  assert.ok(validateRecord({ ...c, removed: "a" }).some((p) => /removed/.test(p)));
  assert.ok(validateRecord({ ...c, removed: [3] }).some((p) => /removed/.test(p)));
  assert.ok(validateRecord({ ...c, editedAt: "yesterday" }).some((p) => /editedAt/.test(p)));
  assert.ok(validateRecord({ ...c, editedAt: "2026-12-01T09:00:00+00:00" }).some((p) => /editedAt/.test(p)));
});

/* ── Undo and redo ───────────────────────────────────────────────────── */

test("undoing a removal brings the member back under a new id, which outlasts another copy's removed", () => {
  const [a, b] = [note(), note()];
  const c = addItems(createCollection({ name: "Advent" }, at(T0)), [a.id, b.id], at(T0));
  const taken = c.members[0].id;
  const out = removeMember(c, taken, at(T1));
  const entry = makeEntry({ put: [out], remove: [] }, new Map([[c.id, c]]), "e1");

  const undo = inversePlan(entry, { ...at(T2), current: new Map([[c.id, out]]) }).put[0];
  assert.deepEqual(undo.members.map((m) => m.recordId), [a.id, b.id]);
  assert.notEqual(undo.members[0].id, taken, "a new id: the old one is on removed");
  assert.deepEqual(undo.removed, [taken]);
  assert.equal(undo.editedAt, T2, "an undo outranks what it goes back over");
  assert.ok(stillCurrent(entry, new Map([[c.id, undo]]), "redo"), "the undone state is what the entry started from, ids aside");

  // A phone that took the removal keeps it on its list; the undo still stands when they meet.
  const phone = { ...out, client: "ios/2.3", modified: T1 };
  const merged = mergeSets([undo], [phone], { now: NOW })[0];
  assert.deepEqual(merged.members.map((m) => m.recordId), [a.id, b.id]);

  // Redo takes it out again, listing the new id too: the desk hands the
  // plan what the notebook holds now (history.js), which has the new id.
  const redo = redoPlan(entry, { ...at(T3), current: new Map([[c.id, undo]]) }).put[0];
  assert.deepEqual(redo.members.map((m) => m.recordId), [b.id]);
  assert.deepEqual(new Set(redo.removed), new Set([taken, undo.members[0].id]));
  const again = mergeSets([redo], [undo], { now: NOW })[0];
  assert.deepEqual(again.members.map((m) => m.recordId), [b.id], "the undone copy can't bring it back");
});

test("undoing an add lists the added member, so a copy holding it can't put it back", () => {
  const a = note();
  const c = createCollection({ name: "Advent" }, at(T0));
  const added = addItems(c, [a.id], at(T1));
  const entry = makeEntry({ put: [added], remove: [] }, new Map([[c.id, c]]), "e1");
  const undo = inversePlan(entry, at(T2)).put[0];
  assert.deepEqual(undo.members, []);
  assert.deepEqual(undo.removed, [added.members[0].id]);
  assert.deepEqual(mergeSets([undo], [added], { now: NOW })[0].members, []);
});

/* ── The merge ───────────────────────────────────────────────────────── */

const coll = (fields) => ({
  ...createCollection({ name: "Advent" }, { ...at(T0), id: "c1" }),
  ...fields,
});
const passage = (n) => ({ id: `p${n}`, type: "passage", bookKey: "john", chapter: 3, verse: n });

test("the other copy's new members stop at the first that would pass 1,000 members", () => {
  const full = Array.from({ length: COLLECTION_LIMITS.members - 1 }, (_, i) => passage(i + 1));
  const computer = coll({ modified: T1, editedAt: T1, members: full });
  const phone = coll({ modified: T2, client: "ios/2.3", members: [passage(1), { ...passage(500), id: "n1", verse: 150, chapter: 4 }, { ...passage(1), id: "n2", chapter: 5 }] });
  const merged = mergeSets([computer], [phone], { now: NOW })[0];
  assert.equal(merged.members.length, COLLECTION_LIMITS.members);
  assert.equal(merged.members.at(-1).id, "n1", "the first new one fits; the next would pass the limit");
});

test("the other copy's new members stop at the first that would pass 512 KB", () => {
  const big = (n) => ({ ...passage(n), verseCopy: "x".repeat(120000) });
  const computer = coll({ modified: T1, editedAt: T1, members: [big(1), big(2), big(3), big(4)] });
  const phone = coll({ modified: T2, members: [big(5), passage(6)].map((m, i) => ({ ...m, id: `n${i}` })) });
  const merged = mergeSets([computer], [phone], { now: NOW })[0];
  assert.deepEqual(ids(merged), ["p1", "p2", "p3", "p4"], "the big one doesn't fit, and nothing after it goes in");
  assert.ok(new TextEncoder().encode(JSON.stringify(merged)).length <= COLLECTION_LIMITS.bytes);
});

test("joining two removed lists never takes a collection past 512 KB: the oldest ids go", () => {
  const big = (n) => ({ ...passage(n), verseCopy: "x".repeat(129000) });
  const computer = coll({ modified: T1, editedAt: T1, members: [big(1), big(2), big(3), big(4)] });
  const size = new TextEncoder().encode(JSON.stringify(computer)).length;
  assert.ok(size < COLLECTION_LIMITS.bytes && size > COLLECTION_LIMITS.bytes - 30000, `${size} bytes`);
  const gone = Array.from({ length: REMOVED_LIMIT }, (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`);
  const phone = coll({ modified: T2, members: computer.members, removed: gone });
  const merged = mergeSets([computer], [phone], { now: NOW })[0];
  assert.ok(new TextEncoder().encode(JSON.stringify(merged)).length <= COLLECTION_LIMITS.bytes);
  assert.ok(merged.removed.length > 0 && merged.removed.length < REMOVED_LIMIT);
  assert.equal(merged.removed.at(-1), gone.at(-1), "the newest stay");
  assert.deepEqual(validateRecord(merged), []);
});

test("a collection in a newer format merges whole, by the later modified", () => {
  const mine = coll({ modified: T1, members: [passage(1), passage(2)] });
  const newer = coll({ modified: T2, collectionFormat: COLLECTION_FORMAT + 1, members: [passage(3)] });
  assert.deepEqual(mergeSets([mine], [newer], { now: NOW }), [newer]);
});

test("three copies meeting in any order end alike", () => {
  const made = coll({ members: [passage(1), passage(2), passage(3)] });
  const one = { ...made, modified: T1, editedAt: T1, name: "Arranged", namedAt: T1, members: [passage(3), passage(1), passage(2)] };
  const two = { ...made, modified: T2, client: "ios/2.3", members: [passage(1), passage(3), passage(4)], removed: ["p2"] };
  const three = { ...made, modified: T3, client: "android/2.3", members: [passage(1), passage(2), passage(3), passage(5)] };
  const m = (x, y) => mergeSets([x], [y], { now: NOW })[0];
  const left = m(m(one, two), three);
  const right = m(one, m(two, three));
  const other = m(three, m(two, one));
  assert.deepEqual(ids(left), ["p3", "p1", "p4", "p5"]);
  assert.deepEqual(right, left);
  assert.deepEqual(other, left);
});

/* ── The name's own clock, `namedAt` (BDR's ask 5 of 2026-12-09; BVJ, 2026-12-10) ─ */

test("a rename moves namedAt and not editedAt; nothing else moves namedAt", () => {
  const [a, b] = [note(), note()];
  const c = addItems(createCollection({ name: "Advent" }, at(T0)), [a.id, b.id], at(T0));
  assert.equal(c.namedAt, T0, "made: named then");
  const renamed = setCollectionFields(c, { name: "Advent, year C" }, at(T1));
  assert.equal(renamed.namedAt, T1);
  assert.equal(renamed.editedAt, T0, "a rename is no arrangement");
  assert.equal(setCollectionFields(c, { description: "Four weeks" }, at(T1)).namedAt, T0);
  const moved = moveRow(c, c.members[1].id, c.members[0].id, [a, b], at(T2));
  assert.equal(moved.editedAt, T2);
  assert.equal(moved.namedAt, T0, "an arrangement is no rename");
  assert.deepEqual(validateRecord(renamed), []);
});

test("a collection written before namedAt gains it on its next change, read as it was", () => {
  const [a, b] = [note(), note()];
  const { namedAt: _gone, ...old } = addItems(createCollection({ name: "Advent" }, at(T0)), [a.id, b.id], at(T0));
  const older = { ...old, editedAt: T1 };
  const moved = moveRow(older, older.members[1].id, older.members[0].id, [a, b], at(T2));
  assert.equal(moved.editedAt, T2);
  assert.equal(moved.namedAt, T1, "the name's time as it read before the change, not the arrangement's");
  const { editedAt: _e, ...oldest } = old;
  assert.equal(addPassage(oldest, { bookKey: "john", chapter: 3, verse: 16 }, at(T2)).namedAt, oldest.modified);
});

test("a phone's rename and a computer's later arrangement both hold, from either side", () => {
  const [a, b] = [note(), note()];
  const base = addItems(createCollection({ name: "Advent" }, at(T0)), [a.id, b.id], at(T0));
  const phone = setCollectionFields(base, { name: "Advent, year C" }, { ...at(T1), client: "ios/2.3" });
  const computer = moveRow(base, base.members[1].id, base.members[0].id, [a, b], at(T2));
  for (const [local, incoming] of [[phone, computer], [computer, phone]]) {
    const [merged] = mergeSets([local], [incoming], { now: NOW });
    assert.equal(merged.name, "Advent, year C", "the phone's rename");
    assert.equal(merged.namedAt, T1);
    assert.deepEqual(merged.members.map((m) => m.recordId), [b.id, a.id], "the computer's arrangement");
    assert.equal(merged.editedAt, T2);
  }
});

test("an undo moves namedAt only when it puts another name back", () => {
  const [a, b] = [note(), note()];
  const base = addItems(createCollection({ name: "Advent" }, at(T0)), [a.id, b.id], at(T0));
  const undo = (after) => {
    const entry = makeEntry({ put: [after], remove: [] }, new Map([[base.id, base]]), "e1");
    return inversePlan(entry, { ...at(T2), current: new Map([[base.id, after]]) }).put[0];
  };
  const unnamed = undo(setCollectionFields(base, { name: "Advent, year C" }, at(T1)));
  assert.equal(unnamed.name, "Advent");
  assert.ok(Date.parse(unnamed.namedAt) >= Date.parse(T2), "the old name put back is a rename now");
  const unmoved = undo(moveRow(base, base.members[1].id, base.members[0].id, [a, b], at(T1)));
  assert.ok(Date.parse(unmoved.editedAt) >= Date.parse(T2), "the arrangement put back leads");
  assert.equal(unmoved.namedAt, T0, "the same name: its clock stays");
});

test("a namedAt from the future is clamped as editedAt is", () => {
  const ahead = "2030-01-01T00:00:00.000Z";
  const theirs = coll({ modified: T2, namedAt: ahead, name: "From the future" });
  const [merged] = mergeSets([], [theirs], { now: NOW });
  assert.equal(merged.namedAt, NOW);
});

/* ── A highlight that changes id: its member is replaced, not re-pointed (BDR, 2026-12-09) ─ */

test("BDR's case: a highlight's replaced member and an add on another copy both survive, whichever copy leads", () => {
  const [h1, h2] = [nextId(), nextId()];
  let base = addPassage(createCollection({ name: "Advent" }, at(T0)), { bookKey: "luke", chapter: 1, verse: 26, endVerse: 38 }, at(T0));
  base = addItems(base, [h2], at(T0));
  const web = addPassage(base, { bookKey: "john", chapter: 3, verse: 16 }, at(T1));
  const [phone] = carryHighlights([base], { moved: new Map([[h2, h1]]) }, at(T2));
  assert.equal(web.editedAt, phone.editedAt, "neither moves editedAt, so the tie decides which leads");
  const named = (c) => c.members.filter((m) => m.type === "item").map((m) => m.recordId);
  const verses = (c) => c.members.filter((m) => m.type === "passage").map((m) => `${m.bookKey} ${m.chapter}`);
  for (const [local, incoming] of [[web, phone], [phone, web]]) {
    const [merged] = mergeSets([local], [incoming], { now: NOW });
    assert.deepEqual(named(merged), [h1], "the survivor, never the highlight that's gone");
    assert.deepEqual(verses(merged).sort(), ["john 3", "luke 1"], "the other copy's add holds too");
  }
});
