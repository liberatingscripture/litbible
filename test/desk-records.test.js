// test/desk-records.test.js
//
// src/lib/desk-records.mjs: the Study Desk's record kinds (STUDY-DESK-FORMAT.md,
// draft 1). The tests that matter most guard the format's principles: unknown
// fields and kinds survive untouched (6), `modified` moves only on an edit (4),
// and a client never rewrites an anchor made on newer text (7).

import { test } from "node:test";
import assert from "node:assert/strict";

import { chapterAnchorText } from "../scripts/lib/anchor-text.mjs";
import {
  COLORS,
  KINDS,
  MARKERS,
  MAX_NOTE_BODY,
  MAX_RECORD_BYTES,
  PROSE_TARGETS,
  RENAMED_MARKERS,
  SCHEMA_VERSION,
  TRASH_DAYS,
  canEdit,
  compareContentVersions,
  createRecord,
  currentMarker,
  editRecord,
  emptyTrashRecord,
  mayRewriteAnchor,
  migrateRecord,
  placeRecord,
  proseTarget,
  quoteFields,
  restoreFromTrash,
  trashRecord,
  validateRecord,
  verseCopyFor,
} from "../src/lib/desk-records.mjs";
import { collectionTextHtml, collectionTextWords } from "../src/lib/desk-collection-format.mjs";

const ctx = {
  now: "2026-10-05T12:00:00.000Z",
  client: "web/2026.10",
  contentVersion: "v20261005.5d2c847d",
  id: "00000000-0000-4000-8000-000000000001",
};

const chapter = chapterAnchorText([
  '<p id="t-1-p1"><span class="vglue"><sup id="v1" class="vn">1</sup>&nbsp;Love</span> is patient, love is kind.<sup class="fn-ref"><a href="#fn-a">a</a></sup> <span class="vglue"><sup id="v2" class="vn">2</sup>&nbsp;It</span> is not envious.</p>',
  '<p id="t-1-p2">It does not boast. <span class="vglue"><sup id="v3" class="vn">3</sup>&nbsp;Love</span> never fails.</p>',
]);

function highlight(extra = {}) {
  const s = chapter.text.indexOf("patient");
  return createRecord(
    "highlight",
    {
      bookKey: "1corinthians",
      chapter: 13,
      ...quoteFields(chapter, s, s + "patient".length),
      color: "yellow",
      verseCopy: verseCopyFor(chapter, 1),
      verseCopyAsOf: ctx.contentVersion,
      ...extra,
    },
    ctx,
  );
}

test("the constants are the format's lists", () => {
  assert.equal(SCHEMA_VERSION, 1);
  assert.equal(KINDS.length, 11);
  assert.ok(KINDS.includes("footnotePin"), "draft 2's tenth kind (BDR, 2026-10-09)");
  assert.ok(KINDS.includes("collection"), "kind 12, collections (D13, 2026-11-18)");
  assert.ok(KINDS.includes("savedPassage"), "kind 13, saved passages (E324, 2026-12-12)");
  assert.ok(!KINDS.includes("legend"), "colour meanings were dropped 2026-10-07");
  assert.ok(!KINDS.includes("hidden"), "kind 3, the hidden passage, was dropped from all three on 2026-11-23");
  assert.deepEqual(COLORS, ["yellow", "green", "blue", "pink"]);
  assert.equal(MARKERS.length, 6);
});

test("createRecord fills in the fields every record carries", () => {
  const h = highlight();
  assert.deepEqual(
    { id: h.id, kind: h.kind, schema: h.schema, created: h.created, modified: h.modified, client: h.client, contentVersion: h.contentVersion, labels: h.labels },
    { id: ctx.id, kind: "highlight", schema: 1, created: ctx.now, modified: ctx.now, client: ctx.client, contentVersion: ctx.contentVersion, labels: [] },
  );
  assert.deepEqual(h.quote, { exact: "patient", prefix: "Love is ", suffix: ", love is kind. It is not enviou" });
  assert.equal(h.verse, 1);
  assert.equal(h.endVerse, 1);
  assert.equal(h.verseCopy, "Love is patient, love is kind.");
  assert.deepEqual(validateRecord(h), []);
});

test("createRecord makes a random UUID when none is given", () => {
  const { id, ...rest } = ctx;
  const a = createRecord("label", { name: "Lent" }, rest);
  const b = createRecord("label", { name: "Lent" }, rest);
  assert.match(a.id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.notEqual(a.id, b.id);
  void id;
});

test("createRecord refuses an unknown kind, a trash record, and fixed fields passed in", () => {
  assert.throws(() => createRecord("scribble", {}, ctx));
  assert.throws(() => createRecord("trash", {}, ctx));
  assert.throws(() => createRecord("label", { name: "x", id: "mine" }, ctx));
});

test("editRecord moves modified and keeps every field it wasn't told to change, known or not", () => {
  const h = { ...highlight(), futureField: { kept: true } };
  const later = "2026-10-06T09:30:00.000Z";
  const e = editRecord(h, { color: "green" }, { now: later, client: "web/2026.11" });
  assert.equal(e.color, "green");
  assert.equal(e.modified, later);
  assert.equal(e.created, h.created);
  assert.equal(e.client, "web/2026.11");
  assert.deepEqual(e.futureField, { kept: true });
  assert.deepEqual(e.quote, h.quote);
  assert.equal(h.color, "yellow", "the original is not mutated");
});

test("editRecord refuses to change a fixed field", () => {
  assert.throws(() => editRecord(highlight(), { created: "2020-01-01T00:00:00Z" }, ctx));
});

test("a record of an unknown kind or a newer schema can't be edited, and survives validation whole", () => {
  const future = { ...highlight(), schema: 2, color: "teal" };
  const alien = { ...highlight(), kind: "voiceMemo", audio: "…" };
  for (const r of [future, alien]) {
    assert.equal(canEdit(r), false);
    assert.throws(() => editRecord(r, { color: "pink" }, ctx));
    assert.deepEqual(validateRecord(r), [], "its own fields aren't this code's to judge");
    assert.equal(migrateRecord(r), r);
  }
  assert.equal(canEdit({ ...highlight(), kind: "trash" }), false);
});

test("validateRecord names the problems with known fields", () => {
  const bad = { ...highlight(), color: "teal", chapter: 99, quote: { exact: "", prefix: "", suffix: "" } };
  const problems = validateRecord(bad);
  assert.ok(problems.some((p) => p.startsWith('color "teal"')), problems.join("; "));
  assert.ok(problems.some((p) => p.startsWith("chapter")), problems.join("; "));
  assert.ok(problems.some((p) => p.startsWith("quote.exact")), problems.join("; "));
});

test("a note on a glossary term needs no verse", () => {
  const n = createRecord("note", { glossaryId: "flesh-body", body: "Paul's word for the self turned inward.", marker: "note" }, ctx);
  assert.deepEqual(validateRecord(n), []);
});

test("placeRecord: a quoted record resolves; a whole-verse record is found while its verses exist", () => {
  const h = highlight();
  assert.deepEqual(placeRecord(chapter, h), { status: "found", start: 8, end: 15 });
  const n = createRecord("note", { bookKey: "1corinthians", chapter: 13, verse: 2, endVerse: 3, body: "", marker: "question" }, ctx);
  const r = placeRecord(chapter, n);
  assert.equal(r.status, "found");
  assert.equal(chapter.text.slice(r.start, r.end), "It is not envious. It does not boast. Love never fails.");
  assert.equal(placeRecord(chapter, { ...n, verse: 9, endVerse: 9 }).status, "lost");
});

test("content versions order by date; one day's two publishes can't be ordered", () => {
  assert.equal(compareContentVersions("v20261004.aaaaaaaa", "v20261005.bbbbbbbb"), -1);
  assert.equal(compareContentVersions("v20261005.bbbbbbbb", "v20261004.aaaaaaaa"), 1);
  assert.equal(compareContentVersions("v20261005.bbbbbbbb", "v20261005.bbbbbbbb"), 0);
  assert.equal(compareContentVersions("v20261005.aaaaaaaa", "v20261005.bbbbbbbb"), null);
  assert.equal(compareContentVersions("garbage", "v20261005.bbbbbbbb"), null);
});

test("mayRewriteAnchor: never on older text than the record, nor when it can't tell", () => {
  const h = highlight();
  assert.equal(mayRewriteAnchor(h, "v20261005.5d2c847d"), true);
  assert.equal(mayRewriteAnchor(h, "v20261101.00000000"), true);
  assert.equal(mayRewriteAnchor(h, "v20261001.00000000"), false);
  assert.equal(mayRewriteAnchor(h, "v20261005.00000000"), false);
});

/* ── Deleting (STUDY-DESK.md, talk-through item 20, rule c) ──────────── */

const later = "2026-10-06T09:30:00.000Z";
const trashCtx = { now: later, client: "web/2026.10", contentVersion: ctx.contentVersion };

test("trashRecord holds the whole record, unknown fields included, under a new id", () => {
  const h = { ...highlight(), futureField: { kept: true } };
  const t = trashRecord(h, { ...trashCtx, id: "trash-1" });
  assert.equal(t.id, "trash-1");
  assert.equal(t.kind, "trash");
  assert.equal(t.schema, SCHEMA_VERSION);
  assert.equal(t.created, later);
  assert.equal(t.modified, later);
  assert.equal(t.deletedId, h.id);
  assert.equal(t.deletedKind, "highlight", "the deleted record's kind (BDR, 2026-10-09)");
  assert.equal(t.deletedAt, later);
  assert.deepEqual(t.record, h);
  assert.deepEqual(validateRecord(t), []);
  assert.equal(canEdit(t), false, "a trash record is written whole, never edited");
});

test("trashRecord makes its own id, and refuses to delete a trash record", () => {
  const t = trashRecord(highlight(), trashCtx);
  assert.notEqual(t.id, ctx.id);
  assert.throws(() => trashRecord(t, ctx));
  assert.throws(() => trashRecord(null, ctx));
});

test("restoreFromTrash brings the record back with modified moved, since undoing is the reader acting", () => {
  const h = { ...highlight(), futureField: 1 };
  const t = trashRecord(h, trashCtx);
  const back = restoreFromTrash(t, { now: "2026-10-06T09:31:00.000Z", client: "web/2026.11" });
  assert.equal(back.id, h.id);
  assert.equal(back.created, h.created);
  assert.equal(back.modified, "2026-10-06T09:31:00.000Z");
  assert.equal(back.client, "web/2026.11");
  assert.equal(back.futureField, 1);
  assert.deepEqual(back.quote, h.quote);
});

test("restoreFromTrash brings back a record it can't edit with only `modified` and `client` restamped (DI8-2)", () => {
  const alien = { ...highlight(), kind: "voiceMemo", audio: "…" };
  const t = trashRecord(alien, trashCtx);
  const back = restoreFromTrash(t, { now: "2026-10-07T00:00:00.000Z", client: "web/restore" });
  assert.deepEqual(back, { ...alien, modified: "2026-10-07T00:00:00.000Z", client: "web/restore" });
  assert.ok(back.modified > t.deletedAt, "the restore outranks its deletion");
  assert.throws(() => restoreFromTrash(highlight(), ctx));
});

test("emptyTrashRecord keeps only the tombstone, and only after 30 days", () => {
  const t = trashRecord(highlight(), { ...trashCtx, now: "2026-10-06T00:00:00.000Z" });
  assert.equal(TRASH_DAYS, 30);
  assert.equal(emptyTrashRecord(t, "2026-11-04T23:59:59.000Z"), t, "not due on day 29");
  const empty = emptyTrashRecord(t, "2026-11-05T00:00:00.000Z");
  assert.equal("record" in empty, false);
  assert.equal(empty.deletedId, t.deletedId);
  assert.equal(empty.deletedAt, t.deletedAt);
  assert.equal(empty.modified, t.modified, "emptying isn't the reader changing anything");
  assert.equal(emptyTrashRecord(empty, "2027-01-01T00:00:00.000Z"), empty);
  assert.equal(restoreFromTrash(empty, ctx), null, "nothing left to bring back");
  const h = highlight();
  assert.equal(emptyTrashRecord(h, "2030-01-01T00:00:00.000Z"), h, "only trash records are emptied");
});

/* ── Notes on a glossary entry or an article (N11, provisional) ────────── */

function proseNote(target, extra = {}) {
  return createRecord("note", { ...target, body: "Worth coming back to.", marker: "note", ...extra }, ctx);
}

test("PROSE_TARGETS are a glossary entry and an article", () => {
  assert.deepEqual([...PROSE_TARGETS], ["glossaryEntry", "article"]);
  assert.ok(Object.isFrozen(PROSE_TARGETS));
});

test("proseTarget names a note's entry or article, and is null for anything else", () => {
  assert.deepEqual(proseTarget({ glossaryEntry: "flesh-body" }), { type: "glossaryEntry", id: "flesh-body" });
  assert.deepEqual(proseTarget({ article: "many-and-all" }), { type: "article", id: "many-and-all" });
  assert.equal(proseTarget({ bookKey: "romans", chapter: 8, verse: 3 }), null);
  assert.equal(proseTarget({ glossaryEntry: "" }), null);
  assert.equal(proseTarget({ article: 7 }), null);
  assert.equal(proseTarget({ glossaryId: "flesh-body" }), null, "N2's term id is a different target");
  assert.equal(proseTarget(null), null);
  assert.equal(proseTarget(undefined), null);
});

test("a note on a glossary entry or an article needs no book, chapter or verse", () => {
  const entry = proseNote({ glossaryEntry: "flesh-body", targetTitle: "Flesh" });
  const article = proseNote({ article: "many-and-all", targetTitle: "Many and All" });
  for (const n of [entry, article]) {
    assert.deepEqual(validateRecord(n), []);
    assert.equal(n.bookKey, undefined);
    assert.equal(n.verse, undefined);
  }
});

test("a note on prose may quote the words it hangs on", () => {
  const quote = { exact: "turned inward", prefix: "name the self ", suffix: ", and not the body" };
  assert.deepEqual(validateRecord(proseNote({ glossaryEntry: "flesh-body", quote })), []);
  assert.deepEqual(validateRecord(proseNote({ article: "many-and-all", quote })), []);
  const empty = validateRecord(proseNote({ article: "many-and-all", quote: { ...quote, exact: "" } }));
  assert.ok(empty.some((p) => p.startsWith("quote.exact")), empty.join("; "));
});

test("a note with two targets is refused", () => {
  const both = proseNote({ glossaryEntry: "flesh-body", article: "many-and-all" });
  assert.deepEqual(validateRecord(both), ["a note has one target"]);
});

test("a note whose target is empty or not text is refused", () => {
  assert.deepEqual(validateRecord(proseNote({ glossaryEntry: "" })), ["the note's target is empty"]);
  assert.deepEqual(validateRecord(proseNote({ article: "" })), ["the note's target is empty"]);
  assert.deepEqual(validateRecord(proseNote({ article: 42 })), ["the note's target is empty"]);
});

test("a note with no target and no verse is still refused for the verse it lacks", () => {
  const problems = validateRecord(proseNote({}));
  assert.ok(problems.some((p) => p.startsWith("bookKey")), problems.join("; "));
  const nulled = validateRecord(proseNote({ article: null, glossaryEntry: null }));
  assert.ok(nulled.some((p) => p.startsWith("bookKey")), nulled.join("; "));
});

test("only a note may sit on prose: any other kind still needs its verses", () => {
  const problems = validateRecord(createRecord("bookmark", { glossaryEntry: "flesh-body" }, ctx));
  assert.ok(problems.some((p) => p.startsWith("bookKey")), problems.join("; "));
});

test("a note on prose still keeps the note rules for its body and marker", () => {
  const problems = validateRecord(proseNote({ article: "many-and-all" }, { marker: "spark", body: 5 }));
  assert.ok(problems.some((p) => p.startsWith('marker "spark"')), problems.join("; "));
  assert.ok(problems.some((p) => p.startsWith("body")), problems.join("; "));
});

test("editing a note on prose keeps its target, its title and its quote", () => {
  const quote = { exact: "turned inward", prefix: "name the self ", suffix: ", and not the body" };
  const n = proseNote({ glossaryEntry: "flesh-body", targetTitle: "Flesh", quote });
  const e = editRecord(n, { body: "Changed my mind." }, { now: "2026-10-09T08:00:00.000Z" });
  assert.equal(e.glossaryEntry, "flesh-body");
  assert.equal(e.targetTitle, "Flesh");
  assert.deepEqual(e.quote, quote);
  assert.deepEqual(validateRecord(e), []);
});

test("migrateRecord gives a phase 1b trash record the kind of the record it holds", () => {
  const h = highlight();
  const { deletedKind: _k, ...old } = trashRecord(h, trashCtx);
  assert.equal(migrateRecord(old).deletedKind, "highlight");
  const emptied = { ...old };
  delete emptied.record;
  assert.equal(migrateRecord(emptied), emptied, "an emptied tombstone can't recover its kind");
  const current = trashRecord(h, trashCtx);
  assert.equal(migrateRecord(current), current);
});

/* ── Step 4d: kind 3 (`hidden`) left the format ──────────────────────── */

test("4d: a `hidden` record is a kind this code doesn't know: valid, never edited, never made, carried whole", () => {
  // No client ever wrote one. One met anyway (a hand-made file) is kept as it
  // arrived, like any unknown kind (principle 6), and hides nothing.
  const hidden = {
    id: "00000000-0000-4000-8000-0000000000f3", kind: "hidden", schema: 1,
    created: ctx.now, modified: ctx.now, client: "ios/3.2.0", contentVersion: ctx.contentVersion, labels: [],
    bookKey: "mark", chapter: 9, verse: 44, endVerse: 48, body: "Skip for now",
  };
  assert.equal(canEdit(hidden), false);
  assert.deepEqual(validateRecord(hidden), [], "only the fields every record carries are checked");
  assert.deepEqual(validateRecord({ ...hidden, chapter: 99, verse: "x" }), [], "its own fields aren't this code's to judge");
  assert.throws(() => editRecord(hidden, { body: "changed" }, ctx), /can't be edited/);
  assert.throws(() => createRecord("hidden", { bookKey: "mark", chapter: 9, verse: 44 }, ctx), /unknown kind/);
  assert.equal(migrateRecord(hidden), hidden, "read as it arrived");
  // Deleting and restoring keep every field; only `modified` and `client` are restamped (DI8-2).
  const trash = trashRecord(hidden, trashCtx);
  assert.equal(trash.deletedKind, "hidden");
  assert.deepEqual(trash.record, hidden);
  const back = restoreFromTrash(trash, { now: "2026-10-07T00:00:00.000Z", client: "web/2026.11" });
  assert.deepEqual({ ...back, modified: hidden.modified, client: hidden.client }, hidden);
});

/* ── Note markers: `ribbon` left the list (4d), and `bookmark` before it (E10) ─ */

const ribbonNote = (marker, extra = {}) =>
  createRecord("note", { bookKey: "john", chapter: 3, verse: 16, body: "Come back to this.", marker, ...extra }, ctx);

test("4d: MARKERS has six names, and ribbon, bookmark and star each read as a name in it", () => {
  assert.deepEqual(MARKERS, ["note", "emphasis", "question", "heart", "lightbulb", "flame"]);
  assert.deepEqual(RENAMED_MARKERS, { bookmark: "note", ribbon: "note", star: "emphasis" });
  assert.equal(currentMarker("ribbon"), "note", "the ribbon marker left on 2026-11-23");
  assert.equal(currentMarker("bookmark"), "note", "its name until E10");
  assert.equal(currentMarker("star"), "emphasis", "iOS's old name (DI3-5)");
  for (const m of MARKERS) assert.equal(currentMarker(m), m);
  for (const to of Object.values(RENAMED_MARKERS)) assert.ok(MARKERS.includes(to), `${to} is a marker a client writes`);
  for (const from of Object.keys(RENAMED_MARKERS)) assert.ok(!MARKERS.includes(from), `${from} is never written`);
  assert.equal(currentMarker("spark"), "spark");
  assert.equal(currentMarker(undefined), undefined);
  assert.equal(currentMarker("constructor"), "constructor", "an own entry only, never something off the prototype");
});

test("4d: a note still marked ribbon or bookmark validates, and an unknown marker doesn't", () => {
  assert.deepEqual(validateRecord(ribbonNote("ribbon")), [], "nothing stored is rewritten, so the old name stays valid");
  assert.deepEqual(validateRecord(ribbonNote("bookmark")), [], "every client reads the old name as the new one");
  const problems = validateRecord(ribbonNote("spark"));
  assert.deepEqual(problems, ['marker "spark" is not one of note, emphasis, question, heart, lightbulb, flame']);
  assert.ok(validateRecord(ribbonNote(undefined)).some((p) => p.startsWith("marker")));
});

test("DI3-5: an iOS note still carrying `star` validates, reads as emphasis, and is written back renamed", () => {
  assert.deepEqual(validateRecord(ribbonNote("star")), []);
  const read = migrateRecord(ribbonNote("star"));
  assert.equal(read.marker, "emphasis");
  const held = { ...trashRecord(ribbonNote("star"), trashCtx), id: "trash-star" };
  assert.equal(migrateRecord(held).record.marker, "emphasis", "and so in the trash");
  const newer = { ...ribbonNote("star"), schema: SCHEMA_VERSION + 1 };
  assert.equal(migrateRecord(newer), newer, "a note this code can't edit is left as it arrived");
});

for (const old of ["ribbon", "bookmark"]) {
  test(`4d: migrateRecord reads a ${old} marker as note and changes nothing else`, () => {
    const was = ribbonNote(old);
    const read = migrateRecord(was);
    assert.notEqual(read, was, "a new object: the record passed in isn't changed");
    assert.equal(was.marker, old);
    assert.deepEqual(read, { ...was, marker: "note" });
    assert.equal(read.modified, was.modified, "reading isn't an edit");
    assert.equal(migrateRecord(read), read, "idempotent");
    // The next write of that note carries the current name.
    const edited = editRecord(read, { body: "Came back to it." }, { now: "2026-11-24T09:00:00.000Z" });
    assert.equal(edited.marker, "note");
  });

  test(`4d: a deleted note marked ${old}, held in the trash, comes back as note`, () => {
    const trash = trashRecord(ribbonNote(old), trashCtx);
    const read = migrateRecord(trash);
    assert.equal(read.record.marker, "note");
    assert.equal(trash.record.marker, old);
    assert.equal(restoreFromTrash(read, trashCtx).marker, "note");
  });

  test(`4d: a note marked ${old} from a newer schema, or a record of another kind, is carried as it arrived`, () => {
    const newer = { ...ribbonNote(old), schema: SCHEMA_VERSION + 1 };
    assert.equal(migrateRecord(newer), newer);
    const other = { ...createRecord("place", { bookKey: "john", chapter: 3, verse: 16, name: "" }, ctx), marker: old };
    assert.equal(migrateRecord(other), other);
  });
}

test("4d: a note already marked note is returned as it is", () => {
  const now = ribbonNote("note");
  assert.equal(migrateRecord(now), now);
});

test("a footnotePin needs its verse and the footnote's text, never its letter", () => {
  const pin = createRecord(
    "footnotePin",
    { bookKey: "john", chapter: 3, verse: 16, footnote: "Greek monogenēs, one of a kind." },
    ctx,
  );
  assert.deepEqual(validateRecord(pin), []);
  assert.deepEqual(validateRecord({ ...pin, n: 2 }), []);
  assert.ok(validateRecord({ ...pin, footnote: "" }).includes("footnote is empty"));
  assert.ok(validateRecord({ ...pin, n: 0 }).includes("n is not a positive integer"));
  assert.ok(validateRecord({ ...pin, verse: undefined }).length > 0);
});

test("a note left on a footnote (M11, withdrawn by E79) is still valid, and an edit keeps its fields untouched", () => {
  // Notes on a footnote were removed (BVJ, 2026-11-10). One made before reads
  // as a note on its verse; `footnote` and `n` are carried, never checked.
  const left = createRecord(
    "note",
    { bookKey: "romans", chapter: 8, verse: 3, footnote: "Greek sarx, flesh; the whole self.", n: 2, body: "mine", marker: "note" },
    ctx,
  );
  assert.deepEqual(validateRecord(left), []);
  const edited = editRecord(left, { body: "mine, edited" }, { now: "2026-11-10T12:00:00.000Z", client: "web" });
  assert.equal(edited.footnote, left.footnote);
  assert.equal(edited.n, 2);
  assert.deepEqual(validateRecord(edited), []);
  const { verse: _v, ...noVerse } = left;
  assert.ok(validateRecord(noVerse).some((p) => p.startsWith("verse")), "it still needs its verse, as any note on verses does");
});

test("ask 29: a note's bodyHtml is carried, never checked, and an edit to its body leaves the copy to lose to it", () => {
  // `bodyHtml` (BDR, 2026-12-11; format, kind 2) is written by no client in
  // version 1, and `body` wins, so the website refuses no note for its copy.
  const note = createRecord("note", { bookKey: "john", chapter: 3, verse: 16, body: "God so loved", marker: "note" }, ctx);
  const copy = "<p><strong>God</strong> so loved</p>";
  assert.equal(collectionTextHtml(copy), copy, "the copy is in a collection Text's form");
  assert.deepEqual(validateRecord({ ...note, bodyHtml: copy }), []);
  assert.deepEqual(validateRecord({ ...note, bodyHtml: "x".repeat(2 * MAX_NOTE_BODY + 1) }), [], "past its 131,072 units");
  assert.deepEqual(validateRecord({ ...note, bodyHtml: '<p onclick="x">God so loved</p>' }), [], "out of the form");
  assert.deepEqual(validateRecord({ ...note, bodyHtml: 42 }), [], "not even text");
  assert.ok(
    validateRecord({ ...note, bodyHtml: "x".repeat(MAX_RECORD_BYTES) }).some((p) => /MB/.test(p)),
    "the 1 MB ceiling still holds for every record",
  );

  // The website writes no copy, so its edit to `body` carries the old one
  // untouched (principle 6); its words are no longer `body`'s, so a client
  // that draws copies shows `body`, and the note's formatting is dropped.
  const formatted = { ...note, bodyHtml: copy };
  assert.equal(collectionTextWords(formatted.bodyHtml), formatted.body, "the copy's words are body's, so it may show");
  const edited = editRecord(formatted, { body: "God so loved the world" }, { now: "2026-12-12T12:00:00.000Z", client: "web" });
  assert.equal(edited.bodyHtml, copy);
  assert.notEqual(collectionTextWords(edited.bodyHtml), edited.body, "after the edit the copy loses to body");
  assert.deepEqual(validateRecord(edited), []);
});

/* ── E9: a ribbon reads as a bookmark that moves as the reader reads ─── */

const oldRibbon = (extra = {}) =>
  createRecord(
    "place",
    { name: "Thursday group", ribbon: true, bookKey: "romans", chapter: 8, verse: 30, endVerse: 30, ...extra },
    { ...ctx, id: "rib-1" },
  );

test("E9, E324: a ribbon reads as a bookmark with its name as `name` and `follow: true`, on the same id", () => {
  const ribbon = oldRibbon({ labels: ["l1"], novel: { a: 1 } });
  const read = migrateRecord(ribbon);
  assert.equal(read.kind, "bookmark");
  assert.equal(read.id, "rib-1");
  assert.equal(read.name, "Thursday group");
  assert.equal(read.follow, true);
  assert.equal("label" in read, false);
  assert.equal("ribbon" in read, false);
  // Everything else survives, unknown fields included, and nothing is touched in `modified`.
  assert.deepEqual({ ...read, kind: "place", ribbon: true, follow: undefined }, { ...ribbon, follow: undefined });
  assert.equal(read.modified, ribbon.modified);
  assert.deepEqual(validateRecord(read), []);
});

test("E9: a ribbon with no name reads as an unnamed bookmark that moves", () => {
  const read = migrateRecord(oldRibbon({ name: "" }));
  assert.equal(read.kind, "bookmark");
  assert.equal(read.follow, true);
  assert.equal("label" in read, false);
  assert.equal("name" in read, false);
});

test("E9: a place that is not a ribbon, and one from a newer schema, are carried as they arrived", () => {
  const reading = createRecord("place", { name: "", bookKey: "mark", chapter: 4, verse: 35 }, ctx);
  assert.equal(migrateRecord(reading), reading);
  const newer = { ...oldRibbon(), schema: SCHEMA_VERSION + 1 };
  assert.equal(migrateRecord(newer), newer);
});

test("E9: a deleted ribbon in the trash comes back as a bookmark that moves, and deletedKind follows", () => {
  const trash = trashRecord(oldRibbon(), trashCtx);
  assert.equal(trash.deletedKind, "place");
  const read = migrateRecord(trash);
  assert.equal(read.deletedKind, "bookmark");
  assert.equal(read.record.kind, "bookmark");
  assert.equal(read.record.name, "Thursday group");
  const back = restoreFromTrash(read, trashCtx);
  assert.equal(back.kind, "bookmark");
  assert.equal(back.follow, true);
  assert.equal(back.id, "rib-1");
  // Already migrated: nothing changes a second time.
  assert.equal(migrateRecord(read), read);
  // A trash record written before deletedKind existed takes it from the converted record.
  const { deletedKind: _kind, ...bare } = trash;
  assert.equal(migrateRecord(bare).deletedKind, "bookmark");
});

test("E9: a bookmark's follow is checked and optional, and an old label is carried unchecked", () => {
  const plain = createRecord("bookmark", { bookKey: "john", chapter: 3, verse: 16 }, ctx);
  assert.deepEqual(validateRecord(plain), []);
  assert.deepEqual(validateRecord({ ...plain, label: "Sunday", follow: true }), []);
  assert.deepEqual(validateRecord({ ...plain, label: 7 }), [], "a name left from before is not read");
  assert.ok(validateRecord({ ...plain, follow: "yes" }).includes("follow is not true or false"));
});

/* ── E324: a bookmark that stayed put is a saved passage, and a bookmark has a name ── */

const stayPut = (extra = {}) =>
  createRecord(
    "bookmark",
    { bookKey: "romans", chapter: 8, verse: 38, endVerse: 38, label: "Comfort", labels: ["l1"], from: { kind: "search" }, novel: 1, ...extra },
    { ...ctx, id: "bm-1" },
  );

test("E324: a bookmark without follow: true reads as a saved passage on the same id, its bookmark fields dropped", () => {
  for (const follow of [undefined, false]) {
    const old = stayPut(follow === false ? { follow } : {});
    const read = migrateRecord(old);
    assert.equal(read.kind, "savedPassage");
    assert.equal(read.id, "bm-1");
    for (const gone of ["follow", "from", "placedAt", "editedAt", "label"]) assert.equal(gone in read, false, gone);
    // Its verses, labels, times, and fields this code doesn't know stay as they were.
    assert.deepEqual(read.labels, ["l1"]);
    assert.equal(read.novel, 1);
    assert.equal(read.modified, old.modified);
    assert.equal(read.verse, 38);
    assert.deepEqual(validateRecord(read), []);
    assert.equal(migrateRecord(read), read, "a second read changes nothing");
  }
});

test("E324: a deleted bookmark that stayed put comes back from the trash as a saved passage, and deletedKind follows", () => {
  const trash = trashRecord(stayPut(), trashCtx);
  assert.equal(trash.deletedKind, "bookmark");
  const read = migrateRecord(trash);
  assert.equal(read.deletedKind, "savedPassage");
  assert.equal(read.record.kind, "savedPassage");
  assert.equal(migrateRecord(read), read);
  const back = restoreFromTrash(read, trashCtx);
  assert.equal(back.kind, "savedPassage");
  assert.equal("placedAt" in back, false, "a saved passage carries no bookmark stamps");
});

test("E324: a bookmark that moves takes its old label as its name, cut to 40 code points; its own name wins", () => {
  const moving = createRecord("bookmark", { bookKey: "john", chapter: 3, verse: 16, follow: true, label: "Sermon prep" }, ctx);
  const read = migrateRecord(moving);
  assert.equal(read.name, "Sermon prep");
  assert.equal("label" in read, false);
  assert.equal(read.modified, moving.modified);
  assert.equal(migrateRecord(read), read);
  const named = { ...moving, name: "Mine" };
  assert.equal(migrateRecord(named), named, "a bookmark with a name keeps any old label untouched");
  const long = migrateRecord({ ...moving, label: `${"🕊".repeat(45)}` });
  assert.equal(Array.from(long.name).length, 40);
  const blank = { ...moving, label: "   " };
  assert.equal(migrateRecord(blank), blank, "a blank label isn't a name");
});

test("E324: a bookmark's name is checked when it has one", () => {
  const b = createRecord("bookmark", { bookKey: "john", chapter: 3, verse: 16, follow: true }, ctx);
  assert.deepEqual(validateRecord(b), [], "one from before 2026-12-12 has none");
  assert.deepEqual(validateRecord({ ...b, name: "x".repeat(40) }), []);
  assert.ok(validateRecord({ ...b, name: "x".repeat(41) }).some((p) => p.startsWith("name is too long")));
  assert.ok(validateRecord({ ...b, name: 7 }).includes("name is not text"));
});

test("E324: a saved passage is whole verses with an optional copy of their words", () => {
  const p = createRecord("savedPassage", { bookKey: "romans", chapter: 8, verse: 38, endVerse: 39, verseCopy: "You see…", verseCopyAsOf: "v20261201.1a2b3c4d" }, ctx);
  assert.equal("placedAt" in p, false);
  assert.deepEqual(validateRecord(p), []);
  assert.ok(validateRecord({ ...p, endVerse: 37 }).includes("endVerse comes before verse"));
  assert.ok(validateRecord({ ...p, verseCopy: 1 }).includes("verseCopy is not text"));
  assert.ok(validateRecord({ ...p, bookKey: "enoch" }).some((x) => x.includes("is not a book")));
});

test("E324: a collection's rule for labeled bookmarks reads as one for labeled saved passages, live or in the trash", () => {
  const rule = { id: "m1", type: "rule", match: { kind: "bookmark", label: "l1" }, except: ["x"], exceptAt: { x: 0 } };
  const other = { id: "m2", type: "rule", match: { kind: "highlight", color: "yellow" }, except: [] };
  const c = { id: "c1", kind: "collection", schema: 1, created: ctx.now, modified: ctx.now, client: "web", contentVersion: "v", labels: [], name: "Advent", members: [rule, other] };
  const read = migrateRecord(c);
  assert.deepEqual(read.members[0], { ...rule, match: { kind: "savedPassage", label: "l1" } });
  assert.equal(read.members[1], other);
  assert.equal(read.modified, c.modified);
  assert.equal(migrateRecord(read), read);
  const held = migrateRecord(trashRecord(c, trashCtx));
  assert.equal(held.record.members[0].match.kind, "savedPassage");
  assert.equal(held.deletedKind, "collection");
  const newer = { ...c, collectionFormat: 99 };
  assert.equal(migrateRecord(newer), newer, "a newer collection format is carried as it arrived");
});

/* ── A bookmark's two stamps (audit 3 DI3-3; merge vectors version 5) ──── */

test("DI3-3: a bookmark carries placedAt and editedAt, and a change moves only the group it touches", () => {
  const b = createRecord("bookmark", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, label: "Advent", follow: true }, { ...ctx, id: "b-1" });
  assert.equal(b.placedAt, ctx.now);
  assert.equal(b.editedAt, ctx.now);
  assert.deepEqual(validateRecord(b), []);
  const moved = editRecord(b, { chapter: 4, verse: 2, endVerse: 2, contentVersion: "v20261012.1a2b3c4d" }, { now: "2026-10-06T09:00:00.000Z" });
  assert.equal(moved.placedAt, "2026-10-06T09:00:00.000Z");
  assert.equal(moved.editedAt, ctx.now, "a move leaves the edit stamp alone");
  assert.equal(moved.modified, moved.placedAt);
  const renamed = editRecord(moved, { label: "Advent, week 2", labels: ["l1"] }, { now: "2026-10-06T10:00:00.000Z" });
  assert.equal(renamed.editedAt, "2026-10-06T10:00:00.000Z");
  assert.equal(renamed.placedAt, moved.placedAt, "a rename leaves the place stamp alone");
  const stopped = editRecord(renamed, { follow: undefined }, { now: "2026-10-06T11:00:00.000Z" });
  assert.equal(stopped.editedAt, "2026-10-06T11:00:00.000Z");
  const both = editRecord(renamed, { verse: 3, endVerse: 3, label: "x" }, { now: "2026-10-06T12:00:00.000Z" });
  assert.equal(both.placedAt, "2026-10-06T12:00:00.000Z");
  assert.equal(both.editedAt, "2026-10-06T12:00:00.000Z");
  // A copy without the stamps (an app's, or a ribbon read as a bookmark) gains them on its first edit here.
  const { placedAt: _p, editedAt: _e, ...plain } = b;
  const first = editRecord(plain, { label: "named" }, { now: "2026-10-06T13:00:00.000Z" });
  assert.equal(first.placedAt, "2026-10-06T13:00:00.000Z");
  assert.equal(first.editedAt, "2026-10-06T13:00:00.000Z");
  assert.deepEqual(validateRecord(plain), [], "and is valid without them");
  assert.ok(validateRecord({ ...b, placedAt: "yesterday" }).some((p) => p.startsWith("placedAt")));
  // A restore is the reader acting on the whole bookmark.
  const back = restoreFromTrash(trashRecord(renamed, { ...trashCtx, now: "2026-10-07T00:00:00.000Z" }), { now: "2026-10-07T01:00:00.000Z" });
  assert.equal(back.placedAt, back.modified);
  assert.equal(back.editedAt, back.modified);
  // Other kinds carry none.
  assert.equal("placedAt" in highlight(), false);
  assert.equal("placedAt" in editRecord(highlight(), { color: "green" }, { now: "2026-10-06T09:00:00.000Z" }), false);
});
