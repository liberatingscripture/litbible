// test/desk-store-core.test.js
//
// src/lib/desk-store-core.mjs: what each notebook change writes. The
// IndexedDB shell (src/scripts/desk/store.js) commits these plans as they
// come, so a plan that's wrong here is a notebook that's wrong in the browser.

import { test } from "node:test";
import assert from "node:assert/strict";

import { createRecord } from "../src/lib/desk-records.mjs";
import {
  CHANNEL,
  anotherMovesOn,
  bookmarksOn,
  planSavePassage,
  savedCovering,
  savedOn,
  byPlace,
  changeKinds,
  changeMessage,
  currentSlug,
  forChapter,
  forProse,
  hearsChange,
  kindName,
  listenerSet,
  MOVE_KIND,
  NO_CHAPTER_KINDS,
  QUIET_KINDS,
  liveRecords,
  metaMessage,
  planBookmark,
  planDelete,
  planEdit,
  planPurge,
  planSave,
  planUnbookmark,
  planUndo,
  planWrite,
  readChangeKinds,
  restingPlace,
  readChangeMessage,
  readMetaMessage,
  recordHref,
  recordReference,
  takeOff,
  touched,
  webClient,
} from "../src/lib/desk-store-core.mjs";

const base = { client: "web/2026.10", contentVersion: "v20261005.5d2c847d" };
let n = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;

function note(where, extra = {}) {
  return createRecord(
    "note",
    { body: "mine", marker: "note", ...where, ...extra },
    { ...base, now: "2026-10-05T12:00:00.000Z", id: nextId() },
  );
}

test("planSave puts a valid record and refuses a malformed one", () => {
  const r = note({ bookKey: "romans", chapter: 8, verse: 3 });
  assert.deepEqual(planSave(r), { put: [r], remove: [] });
  assert.throws(() => planSave({ ...r, marker: "spark" }), /not saved/);
  assert.throws(() => planSave({ ...r, chapter: 17 }), /chapter is out of range/);
});

function highlight(where, extra = {}) {
  return createRecord(
    "highlight",
    {
      ...where,
      color: "yellow",
      quote: { exact: "patient", prefix: "Love is ", suffix: ", love is kind." },
      ...extra,
    },
    { ...base, now: "2026-10-05T12:00:00.000Z", id: nextId() },
  );
}

test("planWrite passes a plan whose records are all well formed, and keeps only put and remove", () => {
  const a = highlight({ bookKey: "1corinthians", chapter: 13, verse: 1 });
  const b = highlight({ bookKey: "1corinthians", chapter: 13, verse: 1, endVerse: 2 }, { color: "pink" });
  const gone = highlight({ bookKey: "1corinthians", chapter: 13, verse: 3 });
  const plan = { put: [a, b], remove: [gone.id], created: a, summary: { merged: 0 }, undo: { put: [], remove: [] } };
  const checked = planWrite(plan);
  assert.deepEqual(checked, { put: [a, b], remove: [gone.id] });
  assert.deepEqual(touched(checked), [a.id, b.id, gone.id]);
  assert.notEqual(checked.put, plan.put, "a copy, so the caller's plan can't change under the commit");
});

test("planWrite refuses the whole plan when one record is malformed", () => {
  const good = highlight({ bookKey: "1corinthians", chapter: 13, verse: 1 });
  const bad = highlight({ bookKey: "1corinthians", chapter: 13, verse: 1 }, { color: "teal" });
  assert.throws(() => planWrite({ put: [good, bad], remove: [] }), /desk-store: not saved \(color "teal"/);
  assert.throws(() => planWrite({ put: [good, { ...good, quote: undefined }], remove: [] }), /a highlight needs a quote/);
  assert.throws(() => planWrite({ put: [{ ...good, chapter: 17 }], remove: ["x"] }), /chapter is out of range/);
});

test("planWrite does not judge a trash record, which holds a record of any kind", () => {
  const r = highlight({ bookKey: "1corinthians", chapter: 13, verse: 1 }, { color: "teal" });
  const trash = planDelete(r, { ...base, now: "2026-10-06T00:00:00.000Z" });
  assert.deepEqual(planWrite(trash), { put: [trash.trash], remove: [r.id] });
});

test("planWrite takes the plans the other operations make, and an empty one", () => {
  const r = note({ bookKey: "romans", chapter: 8, verse: 3 });
  const deleted = planDelete(r, { ...base, now: "2026-10-06T00:00:00.000Z" });
  assert.deepEqual(planWrite(deleted).remove, [r.id]);
  const undone = planUndo(deleted.trash, { ...base, now: "2026-10-06T00:00:05.000Z" });
  assert.deepEqual(planWrite(undone), { put: [undone.record], remove: [deleted.trash.id] });
  assert.deepEqual(planWrite({ put: [], remove: [] }), { put: [], remove: [] });
  assert.deepEqual(planWrite({}), { put: [], remove: [] });
  assert.throws(() => planWrite({ put: [{ id: "x" }], remove: [] }), /not saved/);
});

test("planDelete puts the trash record and removes the live one", () => {
  const r = note({ bookKey: "romans", chapter: 8, verse: 3 });
  const plan = planDelete(r, { ...base, now: "2026-10-06T00:00:00.000Z" });
  assert.equal(plan.put.length, 1);
  assert.equal(plan.put[0], plan.trash);
  assert.equal(plan.trash.kind, "trash");
  assert.equal(plan.trash.deletedId, r.id);
  assert.deepEqual(plan.remove, [r.id]);
  assert.deepEqual(touched(plan), [plan.trash.id, r.id]);
});

test("planUndo puts the record back and removes its trash record", () => {
  const r = note({ bookKey: "romans", chapter: 8, verse: 3 });
  const { trash } = planDelete(r, { ...base, now: "2026-10-06T00:00:00.000Z" });
  const plan = planUndo(trash, { ...base, now: "2026-10-06T00:00:05.000Z" });
  assert.equal(plan.record.id, r.id);
  assert.equal(plan.record.modified, "2026-10-06T00:00:05.000Z");
  assert.deepEqual(plan.put, [plan.record]);
  assert.deepEqual(plan.remove, [trash.id]);
});

test("planUndo has nothing to do once the trash is emptied", () => {
  const r = note({ bookKey: "romans", chapter: 8, verse: 3 });
  const { trash } = planDelete(r, { ...base, now: "2026-10-06T00:00:00.000Z" });
  const [emptied] = planPurge([trash], "2026-12-01T00:00:00.000Z").put;
  assert.equal(planUndo(emptied, base), null);
});

test("planPurge empties only trash past its 30 days", () => {
  const r = note({ bookKey: "romans", chapter: 8, verse: 3 });
  const old = planDelete(r, { ...base, now: "2026-10-06T00:00:00.000Z" }).trash;
  const fresh = planDelete(note({ bookKey: "john", chapter: 3, verse: 16 }), { ...base, now: "2026-11-04T00:00:00.000Z" }).trash;
  const plan = planPurge([r, old, fresh], "2026-11-06T00:00:00.000Z");
  assert.equal(plan.put.length, 1);
  assert.equal(plan.put[0].id, old.id);
  assert.equal("record" in plan.put[0], false);
  assert.deepEqual(plan.remove, []);
  assert.deepEqual(planPurge([r, fresh], "2026-11-06T00:00:00.000Z"), { put: [], remove: [] });
});

test("change messages: what tabs send each other, and nothing else is read", () => {
  assert.equal(CHANNEL, "lit-desk");
  assert.deepEqual(changeMessage(["a", "b", "a"]), { v: 1, ids: ["a", "b"] });
  assert.deepEqual(readChangeMessage({ v: 1, ids: ["a"] }), ["a"]);
  assert.deepEqual(readChangeMessage({ v: 1, ids: [] }), []);
  for (const bad of [null, "a", { v: 2, ids: ["a"] }, { v: 1 }, { v: 1, ids: [1] }]) {
    assert.equal(readChangeMessage(bad), null);
  }
});

test("meta messages name a meta key, and a change message never reads as one (BA96)", () => {
  assert.deepEqual(metaMessage("whatsNewSeen"), { v: 1, meta: "whatsNewSeen" });
  assert.equal(readMetaMessage(metaMessage("whatsNewSeen")), "whatsNewSeen");
  assert.equal(readChangeMessage(metaMessage("whatsNewSeen")), null, "no tab redraws its marks for it");
  for (const bad of [null, "a", { v: 2, meta: "x" }, { v: 1, meta: "" }, { v: 1, meta: 3 }, changeMessage(["a"]), { v: 1, ids: [], meta: "x" }]) {
    assert.equal(readMetaMessage(bad), null);
  }
});

test("liveRecords leaves trash out and orders by Bible order, then verse, then age", () => {
  const john = note({ bookKey: "john", chapter: 3, verse: 16 });
  const rom8v28 = note({ bookKey: "romans", chapter: 8, verse: 28 });
  const rom8v3 = note({ bookKey: "romans", chapter: 8, verse: 3 });
  const matt = note({ bookKey: "matthew", chapter: 5, verse: 3 });
  const label = createRecord("label", { name: "Lent" }, { ...base, id: nextId() });
  const { trash } = planDelete(note({ bookKey: "mark", chapter: 1, verse: 1 }), base);
  const got = liveRecords([rom8v28, label, john, trash, rom8v3, matt]);
  assert.deepEqual(got.map((r) => r.id), [matt.id, john.id, rom8v3.id, rom8v28.id, label.id]);
});

test("byPlace orders by Bible order, chapter, verse, then created, with no-book records last (BA93)", () => {
  const at = (bookKey, chapter, verse, created) => ({ bookKey, chapter, verse, created });
  const list = [
    { id: "label", created: "2026-01-01T00:00:00.000Z" },
    at("romans", 8, 28, "2026-01-02"),
    at("romans", 8, 3, "2026-01-03"),
    at("romans", 4, 30, "2026-01-04"),
    at("matthew", 28, 20, "2026-01-05"),
    at("romans", 8, 3, "2026-01-01"),
  ];
  const name = (r) => (r.id ? r.id : `${r.bookKey} ${r.chapter}:${r.verse} ${r.created}`);
  const expected = [
    "matthew 28:20 2026-01-05",
    "romans 4:30 2026-01-04",
    "romans 8:3 2026-01-01",
    "romans 8:3 2026-01-03",
    "romans 8:28 2026-01-02",
    "label",
  ];
  assert.deepEqual([...list].sort(byPlace).map(name), expected);
  assert.deepEqual([...list].reverse().sort(byPlace).map(name), expected);
  assert.ok(byPlace(at("romans", 1, 1, "a"), {}) < 0, "a record with a book sorts before one without");
  assert.ok(byPlace({}, at("romans", 1, 1, "a")) > 0);
  assert.equal(byPlace(at("romans", 1, 1, "a"), at("romans", 1, 1, "a")), 0);
});

test("forChapter keeps one chapter's records", () => {
  const a = note({ bookKey: "romans", chapter: 8, verse: 3 });
  const b = note({ bookKey: "romans", chapter: 9, verse: 3 });
  const c = note({ bookKey: "1corinthians", chapter: 8, verse: 1 });
  assert.deepEqual(forChapter([a, b, c], "romans", 8), [a]);
});

test("references and links use the site's address form", () => {
  const one = { bookKey: "1corinthians", chapter: 13, verse: 4 };
  const range = { ...one, endVerse: 7 };
  assert.equal(recordReference(one), "1 Corinthians 13:4");
  assert.equal(recordReference(range), "1 Corinthians 13:4–7");
  assert.equal(recordReference({ ...one, endVerse: 4 }), "1 Corinthians 13:4");
  assert.equal(recordReference({ kind: "label" }), "");
  assert.equal(recordHref(one), "/1corinthians-13/#v4");
  assert.equal(recordHref(range), "/1corinthians-13/#v4-7");
  assert.equal(recordHref({ bookKey: "romans", chapter: 8 }), "/romans-8/");
  assert.equal(recordHref({ kind: "sheet" }), null);
});

test("kindName names every kind but trash, and an unknown kind plainly", () => {
  assert.equal(kindName("note"), "Note");
  assert.equal(kindName("hidden"), "Item", "kind 3 left the format on 2026-11-23 (4d)");
  assert.equal(kindName("footnotePin"), "Saved footnote", "a pinned footnote is a saved one on screen (E324)");
  assert.equal(kindName("savedPassage"), "Saved passage");
  assert.equal(kindName("bookmark"), "Bookmark");
  assert.deepEqual(takeOff("savedPassage"), ["Unsave", "unsaved"]);
  assert.deepEqual(takeOff("footnotePin"), ["Unsave", "unsaved"]);
  assert.deepEqual(takeOff("bookmark"), ["Remove", "removed"]);
  assert.equal(kindName("collection"), "Collection");
  assert.deepEqual(takeOff("collection"), ["Delete", "deleted"]);
  assert.equal(kindName("voiceMemo"), "Item");
});

test("webClient is the year and month of the page's text", () => {
  assert.equal(webClient("v20261005.5d2c847d"), "web/2026.10");
  assert.equal(webClient("unversioned"), "web/dev");
  assert.equal(webClient(undefined), "web/dev");
});

/* ── Notes on a glossary entry or an article (N11, provisional) ────────── */

/** The record as if made on the given day of October 2026 (createRecord takes no `created`). */
const on = (record, day) => ({ ...record, created: `2026-10-0${day}T12:00:00.000Z` });

test("forProse keeps an article's notes, matched by its slug", () => {
  const a = note({ article: "many-and-all" });
  const b = note({ article: "where-theres-a-will" });
  const verse = note({ bookKey: "romans", chapter: 8, verse: 3 });
  const entry = note({ glossaryEntry: "flesh-body" });
  assert.deepEqual(forProse([verse, b, a, entry], "article", "many-and-all"), [a]);
  assert.deepEqual(forProse([verse, b, a, entry], "article", "no-such-article"), []);
});

test("forProse lists a glossary entry's notes by its id, oldest first", () => {
  const newer = on(note({ glossaryEntry: "flesh-body" }), 3);
  const older = on(note({ glossaryEntry: "flesh-body" }), 1);
  const other = on(note({ glossaryEntry: "hell-hades" }), 2);
  assert.deepEqual(forProse([newer, other, older], "glossaryEntry", "flesh-body"), [older, newer]);
});

test("forProse follows a renamed article: a note made under the old slug is found under the new one", () => {
  const renamed = { "old-slug": "new-slug" };
  const before = on(note({ article: "old-slug" }), 1);
  const after = on(note({ article: "new-slug" }), 2);
  const other = on(note({ article: "another-article" }), 3);
  assert.deepEqual(forProse([after, other, before], "article", "new-slug", renamed), [before, after]);
  assert.deepEqual(forProse([after, other, before], "article", "another-article", renamed), [other]);
});

test("forProse knows no renames for glossary entries", () => {
  const entry = note({ glossaryEntry: "old-id" });
  assert.deepEqual(forProse([entry], "glossaryEntry", "new-id", { "old-id": "new-id" }), []);
  assert.deepEqual(forProse([entry], "glossaryEntry", "old-id", { "old-id": "new-id" }), [entry]);
});

test("forProse leaves out trashed records, and anything that isn't a note", () => {
  const live = note({ article: "many-and-all" });
  const gone = note({ article: "many-and-all" });
  const { trash } = planDelete(gone, { ...base, now: "2026-10-06T00:00:00.000Z" });
  const forced = { ...live, id: "forced", kind: "trash" };
  const bookmark = { ...live, id: "bookmark", kind: "bookmark" };
  assert.deepEqual(forProse([trash, forced, bookmark, live], "article", "many-and-all"), [live]);
  assert.deepEqual(forProse([trash, forced, bookmark], "article"), []);
});

test("forProse ignores a target that isn't text", () => {
  const odd = note({ article: 42 });
  const nothing = note({ article: null });
  assert.deepEqual(forProse([odd, nothing], "article"), []);
  assert.deepEqual(forProse([odd, nothing], "article", "42"), []);
});

test("forProse with no id takes every note of that type, and no other", () => {
  const e1 = on(note({ glossaryEntry: "flesh-body" }), 2);
  const e2 = on(note({ glossaryEntry: "hell-hades" }), 1);
  const a1 = note({ article: "many-and-all" });
  const verse = note({ bookKey: "john", chapter: 3, verse: 16 });
  const records = [e1, a1, verse, e2];
  assert.deepEqual(forProse(records, "glossaryEntry"), [e2, e1]);
  assert.deepEqual(forProse(records, "glossaryEntry", null), [e2, e1]);
  assert.deepEqual(forProse(records, "article", null, { "old-slug": "many-and-all" }), [a1]);
  assert.deepEqual(forProse([], "article"), []);
});

test("a note on a glossary entry reads as 'Glossary: <title>' and links to the entry", () => {
  const titled = { kind: "note", glossaryEntry: "flesh-body", targetTitle: "Flesh" };
  assert.equal(recordReference(titled), "Glossary: Flesh");
  assert.equal(recordHref(titled), "/glossary/#flesh-body");
  assert.equal(recordReference({ ...titled, targetTitle: undefined }), "Glossary: flesh-body", "the id stands in for a missing title");
  assert.equal(recordReference({ ...titled, targetTitle: "" }), "Glossary: flesh-body");
});

test("a note on an article reads as its title, or its slug, and links to the article", () => {
  const titled = { kind: "note", article: "many-and-all", targetTitle: "Many and All" };
  assert.equal(recordReference(titled), "Many and All");
  assert.equal(recordHref(titled), "/articles/many-and-all/");
  assert.equal(recordReference({ ...titled, targetTitle: undefined }), "many-and-all");
  assert.equal(recordReference({ ...titled, targetTitle: "" }), "many-and-all");
});

test("a prose target wins over verse fields, and a prose note has no verse address", () => {
  const stray = { glossaryEntry: "flesh-body", bookKey: "romans", chapter: 8, verse: 3 };
  assert.equal(recordReference(stray), "Glossary: flesh-body");
  assert.equal(recordHref(stray), "/glossary/#flesh-body");
  assert.equal(recordReference({ article: 5 }), "", "a target that isn't text is no target");
  assert.equal(recordHref({ article: 5 }), null);
});

test("forProse follows a chain of renames to the current slug", () => {
  const n = note({ article: "a" });
  assert.deepEqual(forProse([n], "article", "c", { a: "b", b: "c" }), [n]);
});

test("currentSlug stops at a loop instead of running forever", () => {
  assert.equal(currentSlug("a", { a: "b", b: "a" }), "b");
  assert.equal(currentSlug("x", {}), "x");
});

test("a note left on a footnote (withdrawn by E79) is named by its verse, as any note on verses is", () => {
  const left = { kind: "note", bookKey: "romans", chapter: 8, verse: 3, footnote: "Greek sarx, flesh." };
  assert.equal(recordReference(left), "Romans 8:3");
});

/* ── planEdit (BA6) ──────────────────────────────────────────────────── */

const SAVED = { now: "2026-10-09T08:00:00.000Z", client: "web/2026.11" };
const edit = { body: "second thoughts", marker: "question" };

test("planEdit puts the edit over the record as the notebook holds it now, stamped", () => {
  const opened = note({ bookKey: "romans", chapter: 8, verse: 3 });
  const plan = planEdit(opened, opened, edit, SAVED);
  assert.deepEqual(plan.remove, []);
  assert.equal(plan.put.length, 1);
  const [saved] = plan.put;
  assert.equal(saved.id, opened.id);
  assert.equal(saved.body, "second thoughts");
  assert.equal(saved.marker, "question");
  assert.equal(saved.modified, SAVED.now);
  assert.equal(saved.client, SAVED.client);
  assert.equal(saved.created, opened.created);
});

test("planEdit is null when the record is gone, or is not the one that was opened", () => {
  const opened = note({ bookKey: "romans", chapter: 8, verse: 3 });
  assert.equal(planEdit(null, opened, edit, SAVED), null);
  assert.equal(planEdit(undefined, opened, edit, SAVED), null);
  assert.equal(planEdit({ ...opened, id: nextId() }, opened, edit, SAVED), null);
  assert.equal(planEdit({ ...opened, kind: "bookmark" }, opened, edit, SAVED), null);
});

test("planEdit is null when anything besides the edited fields changed since the editor opened", () => {
  const opened = note({ bookKey: "romans", chapter: 8, verse: 3 });
  assert.equal(planEdit({ ...opened, labels: ["a-label"] }, opened, edit, SAVED), null, "a label was added elsewhere");
  assert.equal(planEdit({ ...opened, quote: { exact: "flesh", prefix: "the ", suffix: " is" } }, opened, edit, SAVED), null);
  assert.equal(planEdit({ ...opened, verseCopy: "x" }, opened, edit, SAVED), null);
  assert.equal(planEdit({ ...opened, verse: 4 }, opened, edit, SAVED), null);
  assert.equal(planEdit({ ...opened, created: "2026-10-01T00:00:00.000Z" }, opened, edit, SAVED), null);
});

test("planEdit tolerates a restamp and what changed in the fields being edited, and keeps everything else as held", () => {
  const opened = note({ bookKey: "romans", chapter: 8, verse: 3 });
  // Another tab saved a different body and marker, and stamped the record: the editor's wording wins.
  const current = { ...opened, body: "from another tab", marker: "heart", modified: "2026-10-08T00:00:00.000Z", client: "ios/9", novel: { a: [1] } };
  // A field the editor did not open with is a change it never saw, so it blocks; one it did open with is carried.
  assert.equal(planEdit(current, opened, edit, SAVED), null);
  const both = { ...opened, novel: { a: [1] } };
  const held = { ...both, body: "from another tab", marker: "heart", modified: "2026-10-08T00:00:00.000Z", client: "ios/9" };
  const [saved] = planEdit(held, both, edit, SAVED).put;
  assert.equal(saved.body, "second thoughts");
  assert.equal(saved.marker, "question");
  assert.equal(saved.modified, SAVED.now);
  assert.equal(saved.client, SAVED.client);
  assert.deepEqual(saved.novel, { a: [1] }, "a field it doesn't know is carried");
});

test("planEdit counts a property holding undefined as missing", () => {
  const opened = note({ bookKey: "romans", chapter: 8, verse: 3 });
  assert.notEqual(planEdit({ ...opened, extra: undefined }, opened, edit, SAVED), null);
  assert.notEqual(planEdit(opened, { ...opened, extra: undefined }, edit, SAVED), null);
  assert.equal(planEdit({ ...opened, extra: null }, opened, edit, SAVED), null, "null is a value");
});

test("planEdit refuses what planSave refuses", () => {
  const opened = note({ bookKey: "romans", chapter: 8, verse: 3 });
  assert.throws(() => planEdit(opened, opened, { body: "x", marker: "spark" }, SAVED), /not saved/);
});

/* ── Bookmarks: one to a verse (BA16) ────────────────────────────────── */

function bookmark(where, extra = {}) {
  return createRecord("bookmark", { ...where, ...extra }, { ...base, now: "2026-10-05T12:00:00.000Z", id: nextId() });
}

const HERE = { bookKey: "romans", chapter: 8, verse: 3 };

test("bookmarksOn returns only the bookmarks on that exact verse", () => {
  const mine = bookmark(HERE);
  const otherVerse = bookmark({ bookKey: "romans", chapter: 8, verse: 4 });
  const otherChapter = bookmark({ bookKey: "romans", chapter: 9, verse: 3 });
  const otherBook = bookmark({ bookKey: "john", chapter: 8, verse: 3 });
  const aNote = note(HERE);
  const { trash } = planDelete(bookmark(HERE), { ...base, now: "2026-10-06T00:00:00.000Z" });
  assert.deepEqual(bookmarksOn([otherVerse, aNote, mine, trash, otherChapter, otherBook], HERE), [mine]);
  assert.deepEqual(bookmarksOn([aNote, trash, otherVerse], HERE), []);
  assert.deepEqual(bookmarksOn(undefined, HERE), [], "a missing notebook holds none");
});

test("planBookmark puts the new bookmark when the verse has none", () => {
  const fresh = bookmark(HERE);
  const elsewhere = bookmark({ bookKey: "romans", chapter: 8, verse: 4 });
  assert.deepEqual(planBookmark([elsewhere, note(HERE)], fresh), { put: [fresh], remove: [] });
  assert.deepEqual(planBookmark([], fresh), { put: [fresh], remove: [] });
});

test("planBookmark writes nothing when the verse already holds a bookmark (the second press)", () => {
  const first = bookmark(HERE);
  const second = bookmark(HERE);
  assert.equal(planBookmark([first], second), null);
});

test("planBookmark still refuses a malformed record, as planSave does", () => {
  const bad = { ...bookmark(HERE), chapter: 17 };
  assert.throws(() => planBookmark([], bad), /not saved/);
});

test("planUnbookmark removes every bookmark on the verse, each through its own trash record", () => {
  const a = bookmark(HERE);
  const b = bookmark(HERE);
  const other = bookmark({ bookKey: "romans", chapter: 8, verse: 4 });
  const aNote = note(HERE);
  const plan = planUnbookmark([a, other, aNote, b], HERE, { ...base, now: "2026-10-06T00:00:00.000Z" });
  assert.deepEqual(plan.remove, [a.id, b.id]);
  assert.equal(plan.put.length, 2);
  assert.deepEqual(plan.trash, plan.put, "trash lists the trash records the plan puts");
  assert.ok(plan.put.every((t) => t.kind === "trash"));
  assert.deepEqual(plan.put.map((t) => t.deletedId), [a.id, b.id]);
  assert.notEqual(plan.put[0].id, plan.put[1].id, "each trash record has its own id");
  assert.ok(!plan.remove.includes(other.id) && !plan.remove.includes(aNote.id), "other records are left alone");
});

test("planUnbookmark has nothing to do when the verse holds no bookmark", () => {
  const other = bookmark({ bookKey: "romans", chapter: 8, verse: 4 });
  assert.equal(planUnbookmark([other, note(HERE)], HERE, base), null);
  assert.equal(planUnbookmark([], HERE, base), null);
});

/* ── Who hears a change (BA107) ──────────────────────────────────────── */

const ribbon = (extra = {}) =>
  createRecord(
    "place",
    { name: "Mine", ribbon: true, bookKey: "john", chapter: 3, verse: 16, ...extra },
    { ...base, now: "2026-10-05T12:00:00.000Z", id: nextId() },
  );

test("changeKinds names the kinds a plan puts, replaces and removes", () => {
  const r = ribbon();
  const moved = { ...r, verse: 17 };
  assert.deepEqual(changeKinds({ put: [moved], remove: [] }, [r]), ["place"]);
  assert.deepEqual(changeKinds({ put: [moved], remove: [] }, [null]), ["place"], "a new record has no before");
  const n = note(HERE);
  assert.deepEqual(changeKinds({ put: [n, moved], remove: [] }, [null, r]), ["note", "place"]);
});

test("changeKinds counts a deletion as the kind it deleted as well as trash, and a kind change as both kinds", () => {
  const n = note(HERE);
  const plan = planDelete(n, { ...base, now: "2026-10-06T00:00:00.000Z" });
  assert.deepEqual(changeKinds(plan, [null, n]), ["note", "trash"]);
  assert.deepEqual(changeKinds({ put: [plan.trash], remove: [] }, [null]), ["note", "trash"], "from the trash record alone");
  // A restore puts the record back and removes the trash record.
  assert.deepEqual(changeKinds(planUndo(plan.trash, base), [plan.trash]), ["note", "trash"]);
  // The same id, a different kind now.
  const was = ribbon();
  const now = { ...n, id: was.id };
  assert.deepEqual(changeKinds({ put: [now], remove: [] }, [was]), ["note", "place"]);
});

test("changeKinds is null when the kinds can't be told", () => {
  assert.equal(changeKinds({ put: [{ id: "x" }], remove: [] }, [null]), null, "a record with no kind");
  assert.equal(changeKinds({ put: [], remove: ["x"] }, undefined), null, "a removal nobody read first");
  assert.deepEqual(changeKinds({ put: [ribbon()], remove: [] }, undefined), ["place"], "puts alone need no read");
});

test("a change message carries its kinds, and one without them reads as unknown", () => {
  assert.deepEqual(changeMessage(["a"], ["place"]), { v: 1, ids: ["a"], kinds: ["place"] });
  assert.deepEqual(changeMessage(["a"]), { v: 1, ids: ["a"] });
  assert.deepEqual(changeMessage(["a"], null), { v: 1, ids: ["a"] });
  assert.deepEqual(readChangeKinds(changeMessage(["a"], ["note", "trash"])), ["note", "trash"]);
  assert.equal(readChangeKinds(changeMessage(["a"])), null, "an older tab's message");
  assert.equal(readChangeKinds({ v: 1, ids: ["a"], kinds: [1] }), null);
  assert.equal(readChangeKinds(metaMessage("k")), null);
  assert.deepEqual(readChangeMessage(changeMessage(["a"], ["place"])), ["a"], "the ids read as before");
});

test("hearsChange: no filter hears everything, kinds and except narrow it, unknown kinds reach all", () => {
  assert.equal(hearsChange(undefined, ["place"]), true);
  assert.equal(hearsChange({}, ["place"]), true);
  assert.equal(hearsChange({ kinds: ["note"] }, ["place"]), false);
  assert.equal(hearsChange({ kinds: ["note"] }, ["place", "note"]), true);
  assert.equal(hearsChange({ except: ["place"] }, ["place"]), false);
  assert.equal(hearsChange({ except: ["place"] }, ["place", "note"]), true);
  assert.equal(hearsChange({ except: ["place"] }, ["place", "trash"]), true, "a place's deletion");
  assert.equal(hearsChange({ kinds: ["note"] }, null), true);
  assert.equal(hearsChange({ except: ["place"] }, null), true);
  assert.equal(hearsChange({ kinds: ["note"] }, []), false);
  assert.equal(hearsChange({ kinds: ["note"], except: ["trash"] }, ["note", "trash"]), true);
});

test("listenerSet: a place-only change doesn't reach a listener that doesn't draw places; a note's deletion does", () => {
  const heard = { all: [], notes: [], noPlaces: [] };
  const set = listenerSet();
  set.add((ids, origin, kinds) => heard.all.push([ids, origin, kinds]));
  set.add((ids) => heard.notes.push(ids), { kinds: ["note"] });
  const off = set.add((ids) => heard.noPlaces.push(ids), { except: ["place"] });

  // A following ribbon moves.
  const r = ribbon();
  const move = { put: [{ ...r, verse: 17 }], remove: [] };
  set.notify(touched(move), "this-tab", changeKinds(move, [r]));
  assert.equal(heard.all.length, 1, "a listener with no filter hears it");
  assert.deepEqual(heard.all[0], [[r.id], "this-tab", ["place"]]);
  assert.deepEqual(heard.notes, []);
  assert.deepEqual(heard.noPlaces, []);

  // The same, arriving from another tab, then one from an older tab (no kinds).
  set.notify([r.id], "other-tab", readChangeKinds(changeMessage([r.id], ["place"])));
  assert.deepEqual(heard.notes, []);
  set.notify([r.id], "other-tab", readChangeKinds(changeMessage([r.id])));
  assert.deepEqual(heard.notes, [[r.id]], "unknown kinds reach every listener");
  heard.notes.length = 0;
  heard.noPlaces.length = 0;

  // A note is deleted: its trash record goes in and it comes out.
  const n = note(HERE);
  const del = planDelete(n, { ...base, now: "2026-10-06T00:00:00.000Z" });
  set.notify(touched(del), "this-tab", changeKinds(del, [null, n]));
  assert.deepEqual(heard.notes, [touched(del)]);
  assert.deepEqual(heard.noPlaces, [touched(del)]);

  // A ribbon's deletion reaches a listener that doesn't draw places, by its trash record.
  const delRibbon = planDelete(r, { ...base, now: "2026-10-06T00:00:00.000Z" });
  set.notify(touched(delRibbon), "this-tab", changeKinds(delRibbon, [null, r]));
  assert.equal(heard.noPlaces.length, 2);
  assert.equal(heard.notes.length, 1, "a notes-only listener doesn't hear a ribbon's deletion");

  off();
  set.notify([n.id], "this-tab", ["note"]);
  assert.equal(heard.noPlaces.length, 2, "an unsubscribed listener hears nothing more");
});

test("E9: a bookmark moving as the reader reads is heard by a view that leaves out QUIET_KINDS only if something else changed too", () => {
  assert.deepEqual([...QUIET_KINDS].sort(), ["bookmarkMove", "place"]);
  const set = listenerSet();
  const heard = [];
  set.add((ids) => heard.push(ids), { except: QUIET_KINDS });
  set.notify(["a"], "this-tab", [MOVE_KIND]);
  set.notify(["b"], "other-tab", ["place"]);
  assert.deepEqual(heard, [], "neither a move nor a reading place redraws a list");
  set.notify(["c"], "this-tab", ["bookmark"]);
  set.notify(["d"], "this-tab", [MOVE_KIND, "note"]);
  assert.deepEqual(heard, [["c"], ["d"]], "a bookmark the reader made or removed does");
});

test("NO_CHAPTER_KINDS: a sheet's autosave or a place wakes no view of marks, but a bookmark's move does (DK-5)", () => {
  const filter = { except: NO_CHAPTER_KINDS };
  assert.equal(hearsChange(filter, ["sheet"]), false);
  assert.equal(hearsChange(filter, ["place", "sheet"]), false);
  assert.equal(hearsChange(filter, ["collection"]), false, "a collection's change draws no mark (D13)");
  assert.equal(hearsChange(filter, ["highlight", "collection"]), true, "a highlight that carries its collections still does");
  assert.equal(hearsChange(filter, [MOVE_KIND]), true);
  for (const k of ["note", "highlight", "bookmark", "label", "footnotePin", "trash"]) {
    assert.equal(hearsChange(filter, [k]), true, k);
  }
  assert.equal(hearsChange(filter, null), true, "unknown kinds reach all");
});

test("a verse holds one bookmark; the one being followed rests there, and counts (BA16, Q485, E324)", () => {
  const first = bookmark(HERE, { follow: true, name: "First" });
  const moves = bookmark(HERE, { follow: true, name: "Followed" });
  const second = bookmark(HERE, { follow: true, name: "Second" });
  const context = { ...base, now: "2026-10-05T12:00:00.000Z" };

  // A second on the verse is refused (the double press, BA16).
  assert.ok(planBookmark([], first));
  assert.equal(planBookmark([first], second), null);

  // The bookmark this tab is following doesn't belong to the verse yet: the
  // menu's lines leave it out (bookmarksOn's `except`). It still counts as the
  // verse's bookmark (BVJ, 2026-12-05, Q485), and another on its verse keeps
  // it following (anotherMovesOn).
  assert.deepEqual(bookmarksOn([moves], HERE, { except: moves.id }), []);
  assert.equal(planBookmark([moves], second), null, "no second one where the followed one rests");
  assert.equal(anotherMovesOn([moves], moves), false);
  assert.equal(anotherMovesOn([moves, second], moves), true);

  // A saved passage on the verse is another kind, and leaves room.
  const passage = createRecord("savedPassage", { ...HERE, endVerse: 5 }, { ...base, id: nextId() });
  assert.ok(planBookmark([passage], first));
  assert.equal(anotherMovesOn([passage, moves], moves), false);

  // Remove takes the one chosen (and any copy a sync brought), never the resting one.
  const plan = planUnbookmark([first, passage], HERE, context, { id: first.id });
  assert.deepEqual(plan.remove, [first.id]);
  assert.equal(planUnbookmark([moves], HERE, context, { id: moves.id, except: moves.id }), null, "the resting one is never removed from the verse menu, and nothing else goes with it");
});

test("E324: saved passages may overlap, but exactly the same verses are saved once", () => {
  const at = (verse, endVerse = verse, where = HERE) =>
    createRecord("savedPassage", { ...where, verse, endVerse }, { ...base, id: nextId() });
  const one = at(3);
  const run = at(3, 6);
  const later = at(5, 8);
  const all = [one, run, later, bookmark(HERE, { follow: true, name: "Here" })];

  assert.deepEqual(savedOn(all, { ...HERE, verse: 3 }).map((r) => r.id), [one.id], "one verse is its own range");
  assert.deepEqual(savedOn(all, { ...HERE, verse: 3, endVerse: 6 }).map((r) => r.id), [run.id]);
  assert.deepEqual(savedOn(all, { ...HERE, verse: 3, endVerse: 5 }), [], "an overlap is not the same verses");
  assert.deepEqual(savedOn(all, { bookKey: "romans", chapter: 9, verse: 3 }), []);
  assert.deepEqual(savedCovering(all, { ...HERE, verse: 5 }).map((r) => r.id), [run.id, later.id]);
  assert.deepEqual(savedCovering(all, { ...HERE, verse: 9 }), []);

  assert.equal(planSavePassage(all, at(3, 6)), null, "a second press saves nothing");
  const fresh = at(4, 5);
  assert.deepEqual(planSavePassage(all, fresh).put.map((r) => r.id), [fresh.id], "an overlap is saved");
});

test("Q486: the bookmark being followed never rests where another moves: it waits a verse back, or on at a chapter's start", () => {
  const at = (verse, extra = {}) => bookmark({ bookKey: "romans", chapter: 8, verse }, extra);
  const followed = at(1, { follow: true });
  const pos = (verse) => ({ bookKey: "romans", chapter: 8, verse });
  const other = at(12, { follow: true });

  assert.deepEqual(restingPlace([followed, other], followed, pos(11)), pos(11), "a free verse is where the reader is");
  assert.deepEqual(restingPlace([followed, other], followed, pos(12)), pos(11), "a verse with another that moves: the one before it");
  assert.deepEqual(restingPlace([followed, other, at(11, { follow: true })], followed, pos(12)), pos(10), "the nearest free one before it");
  const passage = createRecord("savedPassage", { bookKey: "romans", chapter: 8, verse: 12, endVerse: 14 }, { ...base, id: nextId() });
  assert.deepEqual(restingPlace([followed, passage], followed, pos(12)), pos(12), "a saved passage leaves room");
  assert.deepEqual(restingPlace([{ ...followed, verse: 12, endVerse: 12 }], followed, pos(12)), pos(12), "itself doesn't count");
  assert.deepEqual(restingPlace([followed, at(1, { follow: true }), at(2, { follow: true })], followed, pos(1)), pos(3), "at a chapter's start, the nearest after it");

  // A verse the LIT leaves out is passed over (Matthew 17:21).
  const there = (verse, extra = {}) => bookmark({ bookKey: "matthew", chapter: 17, verse }, extra);
  assert.deepEqual(restingPlace([there(22, { follow: true })], followed, { bookKey: "matthew", chapter: 17, verse: 22 }), { bookKey: "matthew", chapter: 17, verse: 20 });

  // Every verse of the chapter taken: nowhere to rest, so it stays where it is.
  const full = Array.from({ length: 25 }, (_, i) => bookmark({ bookKey: "philemon", chapter: 1, verse: i + 1 }, { follow: true }));
  assert.equal(restingPlace(full, followed, { bookKey: "philemon", chapter: 1, verse: 10 }), null);
});

test("a change message carries a saved sheet whole, and only a sheet it names (DI8-4)", async () => {
  const { readChangeSheets } = await import("../src/lib/desk-store-core.mjs");
  const sheet = { id: "s", kind: "sheet", modified: "2026-11-10T00:00:00.000Z" };
  const note = { id: "n", kind: "note" };
  const m = changeMessage(["s", "n"], ["sheet", "note"], [sheet, note]);
  assert.deepEqual(m.sheets, [sheet], "a note isn't carried");
  assert.deepEqual(readChangeSheets(structuredClone(m)), [sheet]);
  assert.equal("sheets" in changeMessage(["n"], ["note"], [note]), false, "no field when no sheet was saved");
  assert.deepEqual(readChangeSheets(changeMessage(["n"])), []);
  assert.deepEqual(readChangeSheets({ v: 1, ids: ["x"], sheets: [sheet] }), [], "a sheet the message doesn't name is ignored");
  assert.deepEqual(readChangeSheets({ v: 1, ids: ["s"], sheets: [{ ...sheet, kind: "note" }] }), []);
  assert.deepEqual(readChangeSheets({ v: 2, ids: ["s"], sheets: [sheet] }), []);
});
