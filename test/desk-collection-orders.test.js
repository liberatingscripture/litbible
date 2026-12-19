// test/desk-collection-orders.test.js
//
// A collection's orders and its kept texts, at the model's level (E320; BDR's
// ask of 2026-12-10, #844, and BVJ's answers): a new collection in My order;
// `added` on every member a change brings in; Recently added, by `added`, a rule's
// record by the later of its rule's and its own; what another order hides
// from My order (`hidden`, `hiddenWords`); a heading or a text added from
// another order; and a text kept with a passage or an item (`with`):
// keepText, keepTogether, keepCandidate, collectionRows' `kept`, flatKept,
// a move carrying it, the highlight carry re-pointing it, the record's check,
// and the sheet it becomes. The page is test/desk-collections-orders-dom.test.js.

import { test } from "node:test";
import assert from "node:assert/strict";

import { assembleChapter } from "../src/lib/anchor-core.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";
import { keepTogether, validateCollection } from "../src/lib/desk-collection-format.mjs";
import {
  addHeading,
  addItems,
  addRule,
  addText,
  carryHighlights,
  collectionRows,
  createCollection,
  flatKept,
  headingMember,
  hiddenWords,
  itemMember,
  keepCandidate,
  keepText,
  moveShown,
  passageMember,
  ruleToItems,
  setOrder,
  textMember,
} from "../src/lib/desk-collections.mjs";
import { chapterKey, collectionSheetParts } from "../src/lib/desk-collection-sheet.mjs";

const VERSION = "v20261210.1a2b3c4d";
const T0 = "2026-12-10T09:00:00.000Z";
const T1 = "2026-12-10T10:00:00.000Z";
const T2 = "2026-12-10T11:00:00.000Z";
const T3 = "2026-12-10T12:00:00.000Z";
const ctx = { now: T0, client: "web/2026.12", contentVersion: VERSION };
const at = (now) => ({ ...ctx, now });

let counter = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`;
const john = (verse) => passageMember({ bookKey: "john", chapter: 3, verse, endVerse: verse }, { id: nextId() });
const text = (words) => textMember(`<p>${words}</p>`, { id: nextId() });
const heading = (words) => headingMember(words, { id: nextId() });
const highlight = (verse, color = "yellow", created = T0) =>
  createRecord("highlight", { bookKey: "john", chapter: 3, verse, endVerse: verse, color, exact: "loved" }, { ...ctx, now: created, id: nextId() });
const note = (verse, created = T0) =>
  createRecord("note", { bookKey: "john", chapter: 3, verse, endVerse: verse, body: "A note", marker: "note" }, { ...ctx, now: created, id: nextId() });

/** The collection's members in a few characters each: a passage's verse, else its type (a text's words). */
const shape = (c) => c.members.map((m) => (m.type === "passage" ? m.verse : m.type === "text" ? `t:${m.html.replace(/<[^>]+>/g, "")}` : m.type));
/** Rows as keys, a kept text as "row>text". */
const keys = (rows) => rows.map((r) => [r.key, ...(r.kept ?? []).map((k) => `>${k.key}`)].join(""));

/* ── A new collection, and `added` ───────────────────────────────────── */

test("a new collection starts in My order, each member it starts with added as it was made", () => {
  const a = john(16);
  const c = createCollection({ name: "Advent", members: [a, { ...john(17), added: T3 }] }, ctx);
  assert.equal(c.order, "mine");
  assert.deepEqual(c.members.map((m) => m.added), [T0, T3], "one that says when it was added keeps it");
  assert.deepEqual(validateCollection(c), []);
});

test("every way in writes `added` on what it brings, once, and a change never moves it", () => {
  const n = note(5);
  let c = createCollection({ name: "Advent" }, ctx);
  c = addItems(c, [n.id], at(T1));
  c = addText(c, "<p>Ask.</p>", null, [n], at(T2));
  c = addHeading(c, "Week 1", null, [n], at(T3));
  assert.deepEqual(c.members.map((m) => [m.type, m.added]), [
    ["item", T1],
    ["text", T2],
    ["heading", T3],
  ]);
  const later = setOrder(c, "bible", at("2026-12-11T09:00:00.000Z"));
  assert.deepEqual(later.members.map((m) => m.added), [T1, T2, T3], "a change to the collection leaves them be");
});

test("`added` and `with` are checked when they're there", () => {
  const c = createCollection({ name: "Advent", members: [john(16)] }, ctx);
  const bad = { ...c, members: [{ ...c.members[0], added: "yesterday" }, { ...text("Ask."), with: 5 }] };
  const problems = validateCollection(bad);
  assert.ok(problems.some((p) => p.includes("added is not an ISO 8601 UTC time")), problems.join(" | "));
  assert.ok(problems.some((p) => p.includes("with is not a member's id")), problems.join(" | "));
  const gone = { ...c, members: [...c.members, { ...text("Ask."), with: nextId() }] };
  assert.deepEqual(validateCollection(gone), [], "a `with` naming no member here is no problem: it reads as none");
});

/* ── Recently added ──────────────────────────────────────────────────────────── */

test("Recently added puts the latest added first, two at one time the later in members first, then those with no time, the last first", () => {
  const [a, b, c2, d, e] = [john(1), john(2), john(3), john(4), john(5)];
  const c = {
    ...createCollection({ name: "Advent" }, ctx),
    members: [
      { ...a, added: T1 },
      { ...b, added: T3 },
      { ...c2 }, // no time
      { ...d, added: T1 },
      { ...e }, // no time
    ],
  };
  const { rows, order } = collectionRows(c, [], { order: "newest" });
  assert.equal(order, "newest");
  assert.deepEqual(rows.map((r) => r.member.verse), [2, 4, 1, 5, 3]);
});

test("Recently added dates a rule's record by the later of the rule's `added` and its own `created`, and making it an item keeps that", () => {
  const old = highlight(16, "yellow", T0); // made before the rule
  const fresh = highlight(17, "yellow", T3); // made after it
  const item = note(18, T0);
  let c = createCollection({ name: "Advent" }, ctx);
  c = addItems(c, [item.id], at(T2));
  const records = [old, fresh, item];
  c = addRule(c, { kind: "highlight", color: "yellow" }, records, at(T1));
  const rule = c.members.find((m) => m.type === "rule");
  assert.equal(rule.added, T1);
  const newest = collectionRows(c, records, { order: "newest" }).rows;
  assert.deepEqual(
    newest.map((r) => r.record.id),
    [fresh.id, item.id, old.id],
    "the new highlight (T3), the note (T2), the old highlight (the rule's T1)",
  );
  const items = ruleToItems(c, rule.id, records, at("2026-12-11T09:00:00.000Z"));
  const byRecord = new Map(items.members.filter((m) => m.type === "item").map((m) => [m.recordId, m.added]));
  assert.deepEqual([byRecord.get(old.id), byRecord.get(fresh.id)], [T1, T3], "each keeps the time Recently added showed it at");
  assert.deepEqual(
    collectionRows(items, records, { order: "newest" }).rows.map((r) => r.record.id),
    newest.map((r) => r.record.id),
    "so nothing jumps",
  );
});

test("Recently added, Bible order and By type hide headings and loose texts, and say how many; My order hides none", () => {
  const c = createCollection({ name: "Advent", members: [heading("Week 1"), john(16), text("Read slowly."), heading("Week 2"), john(17)] }, ctx);
  for (const order of ["newest", "bible", "type"]) {
    const { rows, hidden } = collectionRows(c, [], { order });
    assert.equal(rows.some((r) => r.type === "heading" || r.type === "text"), false, `${order}: none drawn`);
    assert.deepEqual(hidden, { headings: 2, texts: 1 }, order);
  }
  const mine = collectionRows(c, [], { order: "mine" });
  assert.deepEqual(mine.hidden, { headings: 0, texts: 0 });
  assert.equal(mine.rows.length, 5);
});

test("hiddenWords says what is in My order, a link's words apart, and nothing when there is none", () => {
  const say = (h) => {
    const w = hiddenWords(h);
    return w && `${w.before}[${w.link}]${w.after}`;
  };
  assert.equal(say({ headings: 3, texts: 1 }), "3 headings and a text show when sorted by [Custom].");
  assert.equal(say({ headings: 1, texts: 0 }), "A heading shows when sorted by [Custom].");
  assert.equal(say({ headings: 0, texts: 2 }), "2 texts show when sorted by [Custom].");
  assert.equal(say({ headings: 1, texts: 1 }), "A heading and a text show when sorted by [Custom].");
  assert.equal(say({ headings: 0, texts: 0 }), null);
  assert.equal(say(undefined), null);
});

/* ── A heading or a text added from another order ────────────────────── */

test("a text added in Bible order, not yet arranged, goes after Bible order's rows, and the collection goes to My order", () => {
  const c = { ...createCollection({ name: "Advent", members: [john(17), john(16)] }, ctx), order: "bible" };
  const next = addText(c, "", null, [], at(T1));
  assert.deepEqual(shape(next), [16, 17, "t:"]);
  assert.equal(next.order, "mine");
  assert.equal(next.arranged, true);
  assert.equal(next.editedAt, T1);
});

test("a heading added in By type, once arranged, goes at the end of My order, which stays", () => {
  const c = { ...createCollection({ name: "Advent", members: [john(17), heading("Week 1"), john(16)] }, ctx), order: "type", arranged: true };
  const next = addHeading(c, "Week 2", null, [], at(T1));
  assert.deepEqual(next.members.map((m) => m.text ?? m.verse), [17, "Week 1", 16, "Week 2"]);
  assert.equal(next.order, "mine");
});

test("in My order an add at the end is only an add", () => {
  const c = createCollection({ name: "Advent", members: [john(17), john(16)] }, ctx);
  const next = addText(c, "", null, [], at(T1));
  assert.deepEqual(shape(next), [17, 16, "t:"]);
});

/* ── A text kept with a passage or an item ───────────────────────────── */

test("keepText keeps a text with a passage, puts it right after it, and moves editedAt; again changes nothing", () => {
  const [p16, t, p17] = [john(16), text("Ask."), john(17)];
  const c = createCollection({ name: "Advent", members: [p16, p17, t] }, ctx);
  const kept = keepText(c, t.id, p16.id, at(T1));
  assert.deepEqual(shape(kept), [16, "t:Ask.", 17], "right after its passage");
  assert.equal(kept.members[1].with, p16.id);
  assert.equal(kept.editedAt, T1, "an arrangement");
  assert.equal(keepText(kept, t.id, p16.id, at(T2)) === kept, true, "kept already: the same object");
  const let_go = keepText(kept, t.id, null, at(T2));
  assert.deepEqual(shape(let_go), [16, "t:Ask.", 17], "let go, it stays where it is");
  assert.equal("with" in let_go.members[1], false);
  assert.equal(let_go.editedAt, T2);
  assert.equal(keepText(let_go, t.id, null, at(T3)) === let_go, true, "not kept: the same object");
});

test("keepText refuses a heading, a text, or a member not there to keep with", () => {
  const [h, t, other] = [heading("Week 1"), text("Ask."), text("More.")];
  const c = createCollection({ name: "Advent", members: [h, t, other] }, ctx);
  assert.throws(() => keepText(c, t.id, h.id, ctx), /kept with a passage or an item/);
  assert.throws(() => keepText(c, t.id, other.id, ctx), /kept with a passage or an item/);
  assert.throws(() => keepText(c, t.id, nextId(), ctx), /kept with a passage or an item/);
});

test("keepTogether: each kept text right after its member, after those kept with it already, the rest where they stand", () => {
  const n = itemMember(nextId(), { id: nextId() });
  const [p, a, b, c, loose] = [john(16), text("A"), text("B"), text("C"), text("Loose")];
  const list = [{ ...a, with: n.id }, p, loose, n, { ...b, with: p.id }, { ...c, with: n.id }];
  const out = keepTogether(list);
  assert.deepEqual(
    out.map((m) => (m.type === "text" ? m.html.replace(/<[^>]+>/g, "") : m.type)),
    ["passage", "B", "Loose", "item", "A", "C"],
  );
  const already = [p, { ...b, with: p.id }, loose];
  assert.equal(keepTogether(already) === already, true, "so already: the very list");
  const nothing = [p, { ...a, with: nextId() }, { ...b, with: loose.id }, loose];
  assert.equal(keepTogether(nothing) === nothing, true, "a `with` naming no passage or item moves nothing");
});

test("every write keeps a kept text with its member, a move by another client put right", () => {
  const [p16, t, p17] = [john(16), text("Ask."), john(17)];
  // A client that doesn't know `with` moved the passage to the end.
  const c = createCollection({ name: "Advent", members: [{ ...t, with: p16.id }, p17, p16] }, ctx);
  assert.deepEqual(shape(c), ["t:Ask.", 17, 16], "making the collection takes members as given");
  const next = addItems(c, [nextId()], at(T1));
  assert.deepEqual(shape(next).slice(0, 3), [17, 16, "t:Ask."], "the next write puts it back under its passage");
});

test("collectionRows puts a kept text in its member's row, in every order, and flatKept lays them out flat", () => {
  const [p16, t1, t2, p17, loose] = [john(16), text("One."), text("Two."), john(17), text("Loose.")];
  const c = createCollection(
    { name: "Advent", members: [{ ...p16, added: T1 }, { ...t1, with: p16.id }, { ...t2, with: p16.id }, { ...p17, added: T2 }, loose] },
    ctx,
  );
  assert.deepEqual(keys(collectionRows(c, [], { order: "mine" }).rows), [`${p16.id}>${t1.id}>${t2.id}`, p17.id, loose.id]);
  const newest = collectionRows(c, [], { order: "newest" });
  assert.deepEqual(keys(newest.rows), [p17.id, `${p16.id}>${t1.id}>${t2.id}`]);
  assert.deepEqual(newest.hidden, { headings: 0, texts: 1 }, "a kept text shows, so it isn't counted");
  assert.deepEqual(newest.rows[1].kept.map((k) => k.host), [p16.id, p16.id], "each names its row");
  assert.deepEqual(
    flatKept(newest.rows).map((r) => r.key),
    [p17.id, p16.id, t1.id, t2.id],
  );
  assert.deepEqual(flatKept(null), []);
});

test("a text kept with a record not shown is loose, and one kept with itself too", () => {
  const n = note(16);
  const item = itemMember(n.id, { id: nextId() });
  const t = text("Ask.");
  const c = createCollection({ name: "Advent", members: [item, { ...t, with: item.id }] }, ctx);
  assert.deepEqual(keys(collectionRows(c, [n], { order: "bible" }).rows), [`${item.id}>${t.id}`], "shown, it holds it");
  const without = collectionRows(c, [], { order: "bible" });
  assert.deepEqual(without.rows, [], "the note gone, the text is My order's alone");
  assert.deepEqual(without.hidden, { headings: 0, texts: 1 });
  const self = { ...t, with: t.id };
  assert.deepEqual(collectionRows({ ...c, members: [self] }, [], { order: "mine" }).rows.map((r) => r.key), [t.id]);
});

test("keepCandidate is the row above a text when it is a passage or an item", () => {
  const n = note(16);
  const [p, t, h, t2, t3] = [john(17), text("A"), heading("Week"), text("B"), text("C")];
  const item = itemMember(n.id, { id: nextId() });
  const ruled = highlight(18);
  let c = createCollection({ name: "Advent", members: [t3, p, t, h, t2, item, text("D")] }, ctx);
  c = addRule(c, { kind: "highlight", color: "yellow" }, [n, ruled], ctx);
  const rows = collectionRows(c, [n, ruled], { order: "mine" }).rows;
  const above = (key) => keepCandidate(rows, key)?.key ?? null;
  assert.equal(above(t3.id), null, "the first row");
  assert.equal(above(t.id), p.id, "a passage");
  assert.equal(above(t2.id), null, "a heading");
  assert.equal(above(c.members[6].id), item.id, "an item");
  assert.equal(keepCandidate(null, t.id), null);
});

test("a row moved in Bible order takes its kept text with it, into My order", () => {
  const [p16, t, p17, p18] = [john(16), text("Ask."), john(17), john(18)];
  const c = { ...createCollection({ name: "Advent", members: [p16, { ...t, with: p16.id }, p17, p18] }, ctx), order: "bible" };
  const moved = moveShown(c, "bible", p16.id, null, [], at(T1));
  assert.deepEqual(shape(moved), [17, 18, 16, "t:Ask."]);
  assert.equal(moved.order, "mine");
});

test("a kept text follows its highlight's member when it is replaced, or when the survivor was held already", () => {
  const [old, survivor, other] = [nextId(), nextId(), nextId()];
  const t = text("Ask.");
  const replacedOne = createCollection({ name: "One" }, ctx);
  const withItem = addItems(replacedOne, [old], at(T1));
  const oldMember = withItem.members[0];
  const a = { ...withItem, members: [...withItem.members, { ...t, with: oldMember.id }] };
  const [out] = carryHighlights([a], { moved: new Map([[old, survivor]]) }, at(T2));
  const fresh = out.members.find((m) => m.type === "item");
  assert.equal(fresh.recordId, survivor);
  assert.notEqual(fresh.id, oldMember.id, "replaced, not re-pointed");
  assert.equal(fresh.added, T1, "the replacement keeps its time");
  assert.equal(out.members.find((m) => m.type === "text").with, fresh.id);

  let b = addItems(createCollection({ name: "Two" }, ctx), [other, survivor, old], at(T1));
  const oldInB = b.members[2];
  b = { ...b, members: [...b.members, { ...text("More."), with: oldInB.id }] };
  const [outB] = carryHighlights([b], { moved: new Map([[old, survivor]]) }, at(T2));
  const keeper = outB.members.find((m) => m.type === "item" && m.recordId === survivor);
  const kept = outB.members.find((m) => m.type === "text");
  assert.equal(kept.with, keeper.id, "kept with the member already holding the survivor");
  assert.equal(outB.members[outB.members.indexOf(keeper) + 1] === kept, true, "and right after it");
});

/* ── Onto a sheet ────────────────────────────────────────────────────── */

const john3 = assembleChapter(
  new Map([
    [16, "For God so loved the world that God gave the only Child."],
    [17, "For God did not send the Child into the world to condemn the world."],
  ]),
);
const chapters = new Map([[chapterKey("john", 3), john3]]);
const plain = (html) => html.replace(/<[^>]+>/g, "");
const show = (parts) => parts.map((m) => (m.type === "passage" ? `P ${m.verse}` : `T ${plain(m.html)}`));

test("on a sheet a kept text goes with its passage, in any order", () => {
  const [p16, t, p17] = [john(16), text("Ask."), john(17)];
  const c = createCollection({ name: "Advent", members: [{ ...p16, added: T1 }, { ...t, with: p16.id }, { ...p17, added: T2 }] }, ctx);
  const convert = (order) => collectionSheetParts(c, [], null, { chapters, contentVersion: VERSION, order }).parts;
  assert.deepEqual(show(convert("mine")), ["P 16", "T Ask.", "P 17"]);
  assert.deepEqual(show(convert("newest")), ["P 17", "P 16", "T Ask."], "newest first, the text still under John 3:16");
  assert.deepEqual(show(convert("bible")), ["P 16", "T Ask.", "P 17"]);
});

test("on a sheet a kept text chosen without its passage stands on its own, and its passage alone leaves it", () => {
  const [p16, t] = [john(16), text("Ask.")];
  const c = createCollection({ name: "Advent", members: [p16, { ...t, with: p16.id }] }, ctx);
  const chosen = (only) => show(collectionSheetParts(c, [], null, { chapters, contentVersion: VERSION, order: "bible", only }).parts);
  assert.deepEqual(chosen([t.id]), ["T Ask."]);
  assert.deepEqual(chosen([p16.id]), ["P 16"]);
  assert.deepEqual(chosen([p16.id, t.id]), ["P 16", "T Ask."]);
});
