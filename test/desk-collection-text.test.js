// test/desk-collection-text.test.js
//
// A collection's text member (E308; BVJ, 2026-12-08: "the space to write in
// be a member of the collection, not a new kind of record, and 'Text' is fine
// for the new collection member"): the form its words are kept in
// (collectionTextHtml), the record's check, the model's add and reword, its
// rows (My order only), the merge, the Markdown copy, and the sheet a
// collection becomes. Its editor is test/desk-collections-text-dom.test.js.

import { test } from "node:test";
import assert from "node:assert/strict";

import { createRecord, validateRecord } from "../src/lib/desk-records.mjs";
import {
  COLLECTION_LIMITS,
  collectionTextHtml,
  collectionTextWords,
  validateCollection,
} from "../src/lib/desk-collection-format.mjs";
import {
  addHeading,
  addItems,
  addText,
  collectionCount,
  collectionOutline,
  collectionRows,
  createCollection,
  editText,
  textMember,
  textTooLong,
} from "../src/lib/desk-collections.mjs";
import { mergeRecords } from "../src/lib/desk-merge.mjs";
import { toMarkdown } from "../src/lib/desk-export.mjs";
import { collectionSheetParts } from "../src/lib/desk-collection-sheet.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";

const VERSION = "v20261208.1a2b3c4d";
const T0 = "2026-12-08T09:00:00.000Z";
const T1 = "2026-12-08T10:00:00.000Z";
const T2 = "2026-12-08T11:00:00.000Z";
const ctx = { now: T0, client: "web/2026.12", contentVersion: VERSION };
const at = (now) => ({ ...ctx, now });

let counter = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`;
const note = (verse) =>
  createRecord("note", { bookKey: "john", chapter: 3, verse, endVerse: verse, body: "A note", marker: "note" }, { ...ctx, id: nextId() });

/* ── The form its words are kept in ──────────────────────────────────── */

test("collectionTextHtml keeps paragraphs, line breaks, bold, italics and underline, and nothing else", () => {
  assert.equal(collectionTextHtml("<p>Ask <b>who</b> is <i>missing</i>, <u>first</u>.<br>Then wait.</p>"), "<p>Ask <strong>who</strong> is <em>missing</em>, <u>first</u>.<br>Then wait.</p>");
  assert.equal(collectionTextHtml("<h2>Week one</h2><ul><li>Read</li><li>Talk</li></ul><blockquote><p>Quote</p></blockquote>"), "<p>Week one</p><p>Read</p><p>Talk</p><p>Quote</p>");
  assert.equal(collectionTextHtml('<p data-align="center">See <a href="https://example.com/">this</a> <s>not</s> x<sup>2</sup> <span data-color="red">red</span></p><hr>'), "<p>See this not x2 red</p>");
  assert.equal(collectionTextHtml("<div>One</div><div>Two</div>"), "<p>One</p><p>Two</p>", "a browser's Enter writes divs");
  assert.equal(collectionTextHtml("plain words"), "<p>plain words</p>");
  assert.equal(collectionTextHtml("<script>alert(1)</script><p>kept</p>"), "<p>kept</p>");
  assert.equal(collectionTextHtml(""), "");
  assert.equal(collectionTextHtml(null), "");
  assert.equal(collectionTextHtml("<p><br></p>"), "");
  for (const html of ["<p>a &amp; b &lt;c&gt;</p>", "<ul><li>a<ul><li>b</li></ul></li></ul>", "<h3>x</h3><p><strong><em>y</em></strong></p>"]) {
    const once = collectionTextHtml(html);
    assert.equal(collectionTextHtml(once), once, `idempotent for ${html}`);
    assert.doesNotMatch(once, /<(?!\/?(?:p|br|strong|em|u)>)/, `only the five tags in ${once}`);
  }
});

test("collectionTextWords reads the words, paragraphs and breaks as lines, entities decoded", () => {
  assert.equal(collectionTextWords("<p>One <strong>&amp;</strong> two</p><p>Three<br>four &lt;5&gt;</p>"), "One & two\nThree\nfour <5>");
  assert.equal(collectionTextWords(""), "");
});

/* ── The record's check ──────────────────────────────────────────────── */

test("a text member passes the check in its form, and fails out of it or past 10,000 characters", () => {
  const c = createCollection({ name: "Advent" }, ctx);
  const withText = (html) => ({ ...c, members: [{ id: nextId(), type: "text", html }] });
  assert.deepEqual(validateCollection(withText("<p>Fine <em>words</em></p>")), []);
  assert.deepEqual(validateCollection(withText("")), [], "an empty text is kept");
  assert.match(validateCollection(withText("<p><b>bold</b></p>")).join(" "), /not in a text member's form/);
  assert.match(validateCollection(withText("<h2>Heading</h2>")).join(" "), /not in a text member's form/);
  assert.match(validateCollection(withText(42)).join(" "), /html is not text/);
  const long = `<p>${"a".repeat(COLLECTION_LIMITS.text)}</p>`;
  assert.match(validateCollection(withText(long)).join(" "), /at most 10000 characters/);
  assert.deepEqual(validateRecord(withText("<p>ok</p>")), []);
});

/* ── The model ───────────────────────────────────────────────────────── */

test("addText puts a text where it is asked for, switches to My order, and arranges", () => {
  const a = note(1);
  const b = note(2);
  const records = [a, b];
  const c = addItems(createCollection({ name: "Advent" }, ctx), [a.id, b.id], ctx);
  const rows = collectionRows(c, records, { order: "mine" }).rows;
  const added = addText(c, "<p>Read these <b>slowly</b>.</p>", rows[1].key, records, at(T1), { id: "t1" });
  assert.equal(added.order, "mine");
  assert.equal(added.arranged, true);
  assert.deepEqual(added.members.map((m) => m.type), ["item", "text", "item"]);
  assert.deepEqual(added.members[1], { id: "t1", type: "text", html: "<p>Read these <strong>slowly</strong>.</p>", added: T1 });
  assert.equal(added.editedAt, T1, "a text added moves editedAt, as a heading does");
  const atEnd = addText(c, "", null, records, at(T1));
  assert.deepEqual(atEnd.members.map((m) => m.type), ["item", "item", "text"]);
  assert.equal(atEnd.members[2].html, "", "an empty text is a place to start writing");
  assert.deepEqual(validateRecord(added), []);
});

test("editText rewords a text, moves editedAt, and changes nothing when the kept words are the same", () => {
  const c = addText(createCollection({ name: "Advent" }, ctx), "<p>First</p>", null, [], ctx, { id: "t1" });
  const same = editText(c, "t1", "<p>First</p>", at(T1));
  assert.equal(same, c);
  assert.equal(editText(c, "t1", "<div>First</div>", at(T1)), c, "the same once kept");
  const next = editText(c, "t1", "<p>First <i>and</i> second</p>", at(T1));
  assert.equal(next.members[0].html, "<p>First <em>and</em> second</p>");
  assert.equal(next.editedAt, T1);
  assert.throws(() => editText(c, "nope", "<p>x</p>", at(T1)), /no member/);
  const heading = addHeading(c, "Week one", null, [], at(T1));
  assert.throws(() => editText(heading, heading.members[1].id, "<p>x</p>", at(T2)), /not a text/);
});

test("a text past 10,000 characters is refused, and textTooLong says so", () => {
  const c = createCollection({ name: "Advent" }, ctx);
  let error = null;
  try {
    addText(c, `<p>${"a".repeat(COLLECTION_LIMITS.text)}</p>`, null, [], ctx);
  } catch (e) {
    error = e;
  }
  assert.ok(error, "refused");
  assert.equal(textTooLong(error), true);
  assert.equal(textTooLong(new Error("something else")), false);
  assert.throws(() => textMember(`${"b".repeat(COLLECTION_LIMITS.text + 1)}`), /at most 10,000 characters/);
});

test("a text shows in My order only, is counted nowhere, and the outline carries it when it has words", () => {
  const a = note(3);
  const records = [a];
  let c = addItems(createCollection({ name: "Advent" }, ctx), [a.id], ctx);
  c = addText(c, "<p>Before the note</p>", collectionRows(c, records, { order: "mine" }).rows[0].key, records, ctx, { id: "t1" });
  c = addText(c, "", null, records, ctx, { id: "t2" });
  const types = (order) => collectionRows(c, records, { order }).rows.map((r) => r.type);
  assert.deepEqual(types("mine"), ["text", "record", "text"]);
  assert.deepEqual(collectionRows(c, records, { order: "mine" }).rows[0], { type: "text", key: "t1", member: c.members[0], html: "<p>Before the note</p>" });
  assert.deepEqual(types("bible"), ["record"]);
  assert.deepEqual(types("type"), ["group", "record"]);
  assert.equal(collectionCount(c, records), 1);
  assert.deepEqual(collectionOutline(c, records).map((o) => o.type), ["text", "record"], "an empty text is left out");
});

/* ── Two copies meeting ──────────────────────────────────────────────── */

test("two copies: a text one added survives the other's arrangement, and a reworded one is the leading copy's", () => {
  const a = note(5);
  const base = addText(addItems(createCollection({ name: "Advent" }, ctx), [a.id], ctx), "<p>Old words</p>", null, [a], at(T0), { id: "t1" });
  // One copy rewords the text (later); the other adds a second text at the end.
  const reworded = editText(base, "t1", "<p>New words</p>", at(T2));
  const added = addText(base, "<p>Phone's?</p>", null, [a], at(T1), { id: "t2" });
  const merged = mergeRecords([a, reworded], [added]).put.find((r) => r.kind === "collection");
  const texts = merged.members.filter((m) => m.type === "text");
  assert.deepEqual(
    texts.map((m) => [m.id, m.html]),
    [
      ["t1", "<p>New words</p>"],
      ["t2", "<p>Phone's?</p>"],
    ],
  );
  assert.deepEqual(validateRecord(merged), []);
});

/* ── The Markdown copy ───────────────────────────────────────────────── */

test("the Markdown copy writes a text as its paragraphs, bold and italics marked", () => {
  const a = note(7);
  let c = addItems(createCollection({ name: "Advent" }, ctx), [a.id], ctx);
  c = addText(c, "<p>Ask <strong>who</strong> is <em>missing</em> &amp; <u>why</u>.</p><p># not a heading<br>Line two</p>", null, [a], ctx);
  const md = toMarkdown([a, c], { exported: T1 });
  const section = md.slice(md.indexOf("### Advent"));
  assert.match(section, /- John 3:7 · Note\n\nAsk \*\*who\*\* is \*missing\* & why\.\n\n\\# not a heading\nLine two/);
});

/* ── Onto a sheet ────────────────────────────────────────────────────── */

test("a text becomes a text part of its words, and one the sheet holds already goes on again, counted (E302)", () => {
  let c = createCollection({ name: "Advent" }, ctx);
  c = addText(c, "<p>Open with <strong>silence</strong>.</p>", null, [], ctx);
  c = addText(c, "<p>Then talk.</p>", null, [], ctx);
  const fresh = collectionSheetParts(c, [], null, { contentVersion: VERSION, order: "mine" });
  assert.deepEqual(
    fresh.parts.map((p) => [p.type, p.html]),
    [
      ["text", "<p>Open with <strong>silence</strong>.</p>"],
      ["text", "<p>Then talk.</p>"],
    ],
  );
  assert.equal(fresh.added, 0, "texts aren't passages or records");
  const sheet = { ...createSheet({ title: "Week one" }, ctx), modules: [makeModule("text", { html: "<p>Then talk.</p>" })] };
  const again = collectionSheetParts(c, [], sheet, { contentVersion: VERSION, order: "mine" });
  assert.deepEqual(again.parts.map((p) => p.html), ["<p>Open with <strong>silence</strong>.</p>", "<p>Then talk.</p>"]);
  assert.equal(again.again, 1, "the one the sheet holds is said");
});
