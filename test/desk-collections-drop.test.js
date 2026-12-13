// test/desk-collections-drop.test.js
//
// A drag from beside a collection put into it (E302): what of a drop is new
// (`newFromDrop`), where it goes in each order (`addDropped`), where the line
// shows when the order places it (`dropLanding`), and the plan that writes it
// (`planDrop`). The drop zone that calls them is driven in
// test/desk-e302-drag-dom.test.js.

import { test } from "node:test";
import assert from "node:assert/strict";

import { createRecord } from "../src/lib/desk-records.mjs";
import {
  addDropped,
  collectionRows,
  createCollection,
  dropLanding,
  headingMember,
  itemMember,
  newFromDrop,
  passageMember,
  planDrop,
  ruleMember,
} from "../src/lib/desk-collections.mjs";

const VERSION = "v20261208.1a2b3c4d";
const T0 = "2026-12-08T09:00:00.000Z";
const ctx = { now: T0, client: "web/2026.12", contentVersion: VERSION };

let counter = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`;
const make = (kind, fields) => createRecord(kind, fields, { ...ctx, id: nextId() });
const note = (chapter, verse) => make("note", { bookKey: "john", chapter, verse, endVerse: verse, body: "A note", marker: "note" });
const highlight = (chapter, verse, color = "yellow") => make("highlight", { bookKey: "john", chapter, verse, endVerse: verse, color });
const verses = (chapter, verse, endVerse = verse) => ({ bookKey: "john", chapter, verse, endVerse });

/** What a row stands for, in a few characters, so an order reads at a glance. */
function show(row) {
  if (row.type === "heading") return `# ${row.text}`;
  if (row.type === "group") return `[${row.title}]`;
  if (row.type === "passage") {
    const m = row.member;
    return `P ${m.chapter}:${m.verse}${m.endVerse && m.endVerse !== m.verse ? `-${m.endVerse}` : ""}`;
  }
  return `${row.record.kind} ${row.record.chapter}:${row.record.verse}${row.rule ? " (rule)" : ""}`;
}
const shown = (c, records, order) => collectionRows(c, records, { order }).rows.map(show);

test("newFromDrop: what the collection doesn't show yet, each once, in the order given", () => {
  const held = note(3, 16);
  const fresh = note(3, 17);
  const ruled = highlight(4, 1);
  const c = createCollection({ name: "Advent", members: [itemMember(held.id), passageMember(verses(3, 1, 2)), ruleMember({ kind: "highlight", color: "yellow" })] }, ctx);
  const tag = make("label", { name: "Advent" });
  const records = [held, fresh, ruled, tag];
  const out = newFromDrop(c, { recordIds: [held.id, fresh.id, fresh.id, ruled.id, "gone", tag.id], passages: [verses(3, 1, 2), verses(3, 5), verses(3, 5)] }, records);
  assert.deepEqual(out.recordIds, [fresh.id], "held as an item, brought in by a rule, twice, not in the notebook, or a label: left out");
  assert.deepEqual(out.passages, [verses(3, 5)], "a passage on verses it holds, or twice: left out");
});

test("addDropped in My order: before the row the line showed, or after every member", () => {
  const a = note(3, 16);
  const b = note(3, 17);
  const dropped = note(1, 1);
  const heading = headingMember("Week 1");
  const c = { ...createCollection({ name: "Advent", members: [heading, itemMember(a.id), itemMember(b.id)] }, ctx), order: "mine" };
  const records = [a, b, dropped];
  const before = collectionRows(c, records, { order: "mine" }).rows[2].key; // b's row
  const next = addDropped(c, { recordIds: [dropped.id], passages: [verses(2, 1)] }, before, records, { ...ctx, now: "2026-12-08T10:00:00.000Z" });
  assert.deepEqual(shown(next, records, "mine"), ["# Week 1", "note 3:16", "note 1:1", "P 2:1", "note 3:17"], "records first, then passages, where the line was");
  assert.equal(next.arranged, true, "a place chosen in My order is an arrangement");
  assert.equal(next.order, "mine");

  const end = addDropped(c, { recordIds: [dropped.id] }, null, records, ctx);
  assert.deepEqual(shown(end, records, "mine"), ["# Week 1", "note 3:16", "note 3:17", "note 1:1"]);
  assert.equal(end.arranged, undefined, "the end is where anything new goes: no arrangement");
});

test("addDropped in Bible order and By type: at the end of My order, the order kept, `before` not read", () => {
  const a = note(3, 16);
  const c = { ...createCollection({ name: "Advent", members: [itemMember(a.id)] }, ctx), order: "bible" };
  const records = [a];
  const next = addDropped(c, { passages: [verses(1, 1)] }, "not a row", records, ctx);
  assert.equal(next.order, "bible", "the order stays");
  assert.equal(next.arranged, undefined);
  assert.deepEqual(next.members.map((m) => m.type), ["item", "passage"], "appended");
  assert.deepEqual(shown(next, records, "bible"), ["P 1:1", "note 3:16"], "where Bible order puts it");
});

test("addDropped: the collection itself when nothing is new, and a full one refuses", () => {
  const a = note(3, 16);
  const c = createCollection({ name: "Advent", members: [itemMember(a.id), passageMember(verses(3, 1))] }, ctx);
  assert.equal(addDropped(c, { recordIds: [a.id], passages: [verses(3, 1)] }, null, [a], ctx), c);
  const full = { ...c, members: Array.from({ length: 1000 }, (_, i) => passageMember(verses(1, i + 1))) };
  assert.throws(() => addDropped(full, { recordIds: [a.id] }, null, [a], ctx), /too many|1,000|members/i);
});

test("dropLanding: the row a drop would sit before in the order on screen, null for the end, undefined for nothing new", () => {
  const a = note(3, 16);
  const b = note(5, 1);
  const c = createCollection({ name: "Advent", members: [itemMember(a.id), itemMember(b.id)] }, ctx);
  const records = [a, b];
  const rows = collectionRows(c, records, { order: "bible" }).rows;
  assert.equal(dropLanding(c, { passages: [verses(4, 1)] }, records, "bible", ctx), rows[1].key, "John 4 sits before John 5");
  assert.equal(dropLanding(c, { passages: [verses(1, 1)] }, records, "bible", ctx), rows[0].key, "John 1 sits first");
  assert.equal(dropLanding(c, { passages: [verses(9, 1)] }, records, "bible", ctx), null, "John 9 sits last");
  assert.equal(dropLanding(c, { recordIds: [a.id] }, records, "bible", ctx), undefined, "nothing new");
});

test("planDrop: one write, with what went in, the new members' ids, and how many the drop held", () => {
  const a = note(3, 16);
  const b = note(3, 17);
  const c = createCollection({ name: "Advent", members: [itemMember(a.id)] }, ctx);
  const records = [a, b, c];
  const plan = planDrop(records, c.id, { recordIds: [a.id, b.id], passages: [verses(1, 1)] }, null, ctx);
  assert.equal(plan.changed, true);
  assert.deepEqual(plan.added.recordIds, [b.id]);
  assert.equal(plan.added.passages.length, 1);
  assert.equal(plan.asked, 3);
  assert.equal(plan.newIds.length, 2);
  const [saved] = plan.saved;
  assert.equal(saved.kind, "savedPassage", "the passage is saved to the Notebook (E324)");
  assert.deepEqual(plan.put.map((r) => r.id), [saved.id, c.id], "the saved passage and the collection, in one write");
  assert.ok(plan.collection.members.some((m) => m.type === "item" && m.recordId === saved.id), "it goes in as the saved passage's item");
  assert.ok(!plan.collection.members.some((m) => m.type === "passage"), "no passage member is written");

  const again = planDrop(records, c.id, { recordIds: [a.id] }, null, ctx);
  assert.equal(again.changed, false);
  assert.deepEqual(again.newIds, []);
  assert.equal(again.asked, 1);
  assert.deepEqual(planDrop(records, "no such", { recordIds: [b.id] }, null, ctx), { gone: true, added: { recordIds: [], passages: [] }, newIds: [], saved: [], asked: 1 });
});

test("planDrop: a passage reuses the saved passage on its verses, and one the collection shows is there already (E324)", () => {
  const kept = make("savedPassage", { ...verses(3, 16, 17), labels: [] });
  const old = passageMember(verses(5, 1));
  const c = createCollection({ name: "Advent", members: [old] }, ctx);
  const records = [kept, c];

  const plan = planDrop(records, c.id, { passages: [verses(3, 16, 17), verses(3, 16, 17)] }, null, ctx);
  assert.deepEqual(plan.saved, [], "nothing new is saved");
  assert.deepEqual(plan.put.map((r) => r.id), [c.id]);
  assert.deepEqual(plan.collection.members.filter((m) => m.type === "item").map((m) => m.recordId), [kept.id], "once, as the saved passage there");
  assert.deepEqual(plan.added.passages, [verses(3, 16, 17)], "the bar names the passage");

  const after = [kept, plan.collection];
  assert.equal(planDrop(after, c.id, { passages: [verses(3, 16, 17)] }, null, ctx).changed, false, "held as its saved passage");
  assert.equal(planDrop(after, c.id, { passages: [verses(5, 1)] }, null, ctx).changed, false, "held as an older passage");
});
