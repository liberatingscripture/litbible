// test/desk-notebook-place.test.js
//
// src/lib/desk-notebook-place.mjs: the Notebook place's list (Featherboa's
// Phase 10; SITE-FEATHERBOA.md, "The Notebook"). What these guard: the list
// holds only the reader's notes, highlights, bookmarks, and pinned footnotes
// (NB-01), headed "128 kept, sorted by Book" (NB-06); each filter menu counts
// what its choice would show (NB-03), and a color or a label never leaves a
// kind that can't hold it; a row's small line dates it in the reader's words
// (NB-07); a row the text changed under links its release note (NB-16,
// NB-17); each command for the chosen rows says why it can't act (NB-10); the
// row folds the count first, then Add to collection… and Label… (ST-76); and
// every old /notebook anchor opens its thing (NB-30).
import { test } from "node:test";
import assert from "node:assert/strict";
import { labelMap } from "../src/lib/desk-labels.mjs";
import {
  COMMANDS,
  NO_FILTERS,
  changedMarks,
  changedNotice,
  changedWords,
  chooseFilter,
  chosenSubject,
  colorChoices,
  commandsFor,
  dayWords,
  deleteWords,
  drawnOrder,
  emptyWords,
  filtering,
  foldRow,
  keptDay,
  keptLine,
  kindChoices,
  kindWords,
  labelChoices,
  menuWords,
  narrow,
  notebookAnchor,
  notebookRecords,
  notebookSections,
  passageWords,
  quotedWords,
  headed,
  labelsHere,
} from "../src/lib/desk-notebook-place.mjs";
import { chapterEmptyWords } from "../src/lib/desk-list-filters.mjs";
import { SORTS, newestFirst } from "../src/lib/desk-notebook.mjs";
import { TRASH_DAYS } from "../src/lib/desk-records.mjs";

const at = "2026-08-01T12:00:00.000Z";
const rec = (id, kind, fields = {}) => ({ id, kind, schema: 1, created: at, modified: at, client: "web/2026.08", labels: [], ...fields });
const note = (id, book, chapter, verse, body = "words", extra = {}) => rec(id, "note", { bookKey: book, chapter, verse, body, marker: "note", ...extra });
const hl = (id, book, chapter, verse, color = "yellow") => rec(id, "highlight", { bookKey: book, chapter, verse, color, quote: { exact: "so loved" } });
const bm = (id, book, chapter, verse, extra = {}) => rec(id, "bookmark", { bookKey: book, chapter, verse, follow: true, ...extra });
const sp = (id, book, chapter, verse, extra = {}) => rec(id, "savedPassage", { bookKey: book, chapter, verse, ...extra });
const label = (id, name) => rec(id, "label", { name });

const ADVENT = label("L1", "Advent");
const SERMON = label("L2", "Sermon ideas");
const ALL = [
  note("n1", "john", 3, 16, "God's love"),
  note("n2", "romans", 8, 28),
  note("n3", "matthew", 5, 3),
  hl("h1", "john", 3, 17, "yellow"),
  hl("h2", "john", 1, 5, "green"),
  sp("b1", "john", 3, 16, { labels: ["L1"] }),
  sp("b2", "luke", 2, 7, { labels: ["L1", "L2"] }),
  rec("p1", "footnotePin", { bookKey: "john", chapter: 3, verse: 5, footnote: "Or born from above." }),
  rec("s1", "sheet", { title: "Advent 2" }),
  rec("c1", "collection", { name: "Wilderness" }),
  ADVENT,
  SERMON,
  rec("t1", "trash", { held: {} }),
];
const ROWS = notebookRecords(ALL);
const LABELS = labelMap(ALL);

test("the Notebook lists notes, highlights, bookmarks, saved passages, and saved footnotes: no sheet, collection, label, or trash (NB-01)", () => {
  assert.deepEqual(ROWS.map((r) => r.id).sort(), ["b1", "b2", "h1", "h2", "n1", "n2", "n3", "p1"]);
});

test("the rows are drawn in Bible order, saved footnotes among them (E332)", () => {
  assert.deepEqual(drawnOrder(ROWS).map((r) => r.id), ["n3", "b2", "h2", "p1", "n1", "b1", "h1", "n2"], "a verse's rows in the order they were kept");
});

test("“128 kept, sorted by Book” heads the list, and a filter says how many of them show (NB-06, NB-18)", () => {
  assert.equal(keptLine(128, 128), "128 kept, sorted by Book");
  assert.equal(keptLine(12, 128), "12 of 128 kept, sorted by Book");
  assert.equal(keptLine(1, 1), "1 kept, sorted by Book");
  assert.equal(keptLine(0, 0), "Nothing kept yet.");
  assert.match(emptyWords(0), /^Nothing kept yet\. Press a verse number/);
  assert.equal(emptyWords(5), "Nothing matches. Clear the words or a filter to see more.");
});

test("the order is Newest or Book, under “Sort by,” and the line says which (Q414, E323)", () => {
  assert.deepEqual(SORTS.map((s) => [s.value, s.label]), [["newest", "Newest"], ["bible", "Book"]], "the iOS app's order");
  assert.equal(keptLine(128, 128), "128 kept, sorted by Book", "a list starts in Book");
  assert.equal(keptLine(128, 128, "unknown"), "128 kept, sorted by Book", "an order it doesn't know is Book");
  assert.equal(keptLine(128, 128, "newest"), "128 kept, sorted by Newest");
  assert.equal(keptLine(12, 128, "newest"), "12 of 128 kept, sorted by Newest");
  assert.equal(keptLine(12, 128, "bible"), "12 of 128 kept, sorted by Book");
  assert.equal(keptLine(0, 0, "newest"), "Nothing kept yet.");
  assert.equal(headed("bible"), true, "Bible order names its chapters");
  assert.equal(headed("newest"), false, "newest first is one run of rows");
});

test("newest first is by when each was kept: a tie in Bible order, one with no time last, the list given left alone (Q414)", () => {
  const kept = (id, created, verse) => note(id, "john", 3, verse, "w", { created });
  const rows = [
    kept("a", "2026-11-01T00:00:00.000Z", 5),
    kept("b", "2026-11-03T00:00:00.000Z", 9),
    kept("c", "2026-11-03T00:00:00.000Z", 2),
    kept("d", "never", 1),
    kept("e", "2026-11-02T00:00:00.000Z", 7),
  ];
  assert.deepEqual(newestFirst(rows).map((r) => r.id), ["c", "b", "e", "a", "d"]);
  assert.deepEqual(rows.map((r) => r.id), ["a", "b", "c", "d", "e"]);
  const sections = notebookSections(rows, "newest");
  assert.deepEqual(sections.map((s) => [s.title, s.records.length]), [["Newest first", 5]], "one section, which draws no name");
  assert.deepEqual(drawnOrder(rows, "newest").map((r) => r.id), ["c", "b", "e", "a", "d"], "choosing reaches across the order drawn");
  assert.deepEqual(notebookSections([], "newest"), []);
});

test("a list with no words field says only “a filter” (a chapter's Notes, Q414)", () => {
  assert.equal(emptyWords(3, { words: false }), "Nothing matches. Clear a filter to see more.");
  assert.match(emptyWords(0, { words: false }), /^Nothing kept yet. Press a verse number/);
});

test("a chapter holding nothing says “Nothing kept in John 3 yet.” in the panel's Notebook tab and Study's (Q418)", () => {
  assert.equal(chapterEmptyWords("John 3"), "Nothing kept in John 3 yet. Press a verse number or select any words, then choose Note, Highlight, or Bookmark.");
  assert.doesNotMatch(chapterEmptyWords("Romans 8"), /No notes/);
});

test("a menu keeps the choice in force where the list holds none of it, so it is named and can be cleared (Q414)", () => {
  const notes = ROWS.filter((r) => r.kind === "note");
  const kinds = kindChoices(notes, { ...NO_FILTERS, kind: "highlight" }, LABELS);
  assert.deepEqual(kinds.map((c) => [c.value, c.label, c.count]), [
    [null, "All kinds", 3],
    ["note", "Notes", 3],
    ["highlight", "Highlights", 0],
  ]);
  assert.equal(menuWords("Kind", kinds, "highlight"), "Highlights");
  assert.deepEqual(kindChoices(notes, { ...NO_FILTERS, kind: "savedPassage" }, LABELS).at(-1), { value: "savedPassage", label: "Saved passages", count: 0 });
  assert.deepEqual(colorChoices(notes, { ...NO_FILTERS, color: "pink" }, LABELS).map((c) => [c.value, c.label, c.count]), [
    [null, "All colors", 0],
    ["pink", "Pink", 0],
  ]);
  assert.deepEqual(kindChoices(ROWS, { ...NO_FILTERS, kind: "note" }, LABELS).map((c) => c.value), [null, "note", "highlight", "savedPassage", "footnotePin"], "a kind held stays in its place");
});

test("a chapter's Label ▾ offers the labels its saved passages carry, each by its group's id (Q414)", () => {
  const john3 = ROWS.filter((r) => r.bookKey === "john" && r.chapter === 3);
  assert.deepEqual([...labelsHere(john3, LABELS)], ["L1"]);
  assert.deepEqual([...labelsHere(ROWS, LABELS)].sort(), ["L1", "L2"]);
  assert.equal(labelsHere(john3.filter((r) => r.kind !== "savedPassage"), LABELS).size, 0, "a note's stored labels are not a saved passage's");
  const twin = { ...label("L9", "advent"), created: "2026-09-01T12:00:00.000Z" };
  const joined = labelMap([...ALL, twin]);
  assert.deepEqual([...labelsHere([sp("b9", "john", 3, 1, { labels: ["L9"] })], joined)], ["L1"], "two label records of one name are one label");
  assert.equal(labelsHere([sp("b8", "john", 3, 1, { labels: ["gone"] })], LABELS).size, 0, "a label no record names is not one");
});

test("filtering is on for any filter, and off with none", () => {
  assert.equal(filtering(NO_FILTERS), false);
  assert.equal(filtering({ ...NO_FILTERS, query: "  " }), false, "spaces alone filter nothing");
  for (const f of [{ query: "love" }, { kind: "note" }, { color: "green" }, { labelId: "L1" }, { changed: true }]) {
    assert.equal(filtering({ ...NO_FILTERS, ...f }), true, JSON.stringify(f));
  }
});

test("Kind ▾ counts what each choice would show, under the other filters (NB-03)", () => {
  const all = kindChoices(ROWS, NO_FILTERS, LABELS);
  assert.deepEqual(
    all.map((c) => [c.value, c.label, c.count]),
    [
      [null, "All kinds", 8],
      ["note", "Notes", 3],
      ["highlight", "Highlights", 2],
      ["savedPassage", "Saved passages", 2],
      ["footnotePin", "Saved footnotes", 1],
    ],
  );
  const inJohn = kindChoices(ROWS, { ...NO_FILTERS, query: "john 3" }, LABELS);
  assert.equal(inJohn.find((c) => c.value === "note").count, 1, "words narrow the counts");
  assert.equal(inJohn[0].count, narrow(ROWS, { ...NO_FILTERS, query: "john 3" }, LABELS).length);
});

test("Color ▾ offers the colors in use, counting highlights alone", () => {
  assert.deepEqual(
    colorChoices(ROWS, NO_FILTERS, LABELS).map((c) => [c.value, c.label, c.count]),
    [
      [null, "All colors", 2],
      ["yellow", "Yellow", 1],
      ["green", "Green", 1],
    ],
  );
});

test("Label ▾ names each label and counts the saved passages and saved footnotes that carry it (E149, NB-22, E324)", () => {
  assert.deepEqual(
    labelChoices(ALL, ROWS, NO_FILTERS, LABELS).map((c) => [c.value, c.label, c.count]),
    [
      [null, "All labels", 3],
      ["L1", "Advent", 2],
      ["L2", "Sermon ideas", 1],
    ],
  );
});

test("a color leaves a kind that can't hold it, and a label the same; another kind leaves both behind", () => {
  let f = chooseFilter(NO_FILTERS, "kind", "note");
  f = chooseFilter(f, "color", "yellow");
  assert.equal(f.kind, null, "a color means highlights");
  assert.equal(f.color, "yellow");
  f = chooseFilter(f, "kind", "highlight");
  assert.equal(f.color, "yellow", "highlights keep their color");
  f = chooseFilter(f, "kind", "savedPassage");
  assert.equal(f.color, null, "saved passages have no color");
  f = chooseFilter(f, "labelId", "L1");
  assert.equal(f.kind, "savedPassage", "a label keeps saved passages");
  f = chooseFilter(f, "kind", "bookmark");
  assert.equal(f.labelId, null, "a bookmark takes no label, so choosing Bookmarks lets go of it");
  f = chooseFilter(f, "kind", "note");
  assert.equal(f.labelId, null, "notes take no label");
  f = chooseFilter({ ...NO_FILTERS, kind: "highlight" }, "labelId", "L2");
  assert.equal(f.kind, null);
  assert.equal(chooseFilter(f, "labelId", null).labelId, null, "All clears it");
});

test("a menu's button names its choice once one is made", () => {
  const choices = kindChoices(ROWS, NO_FILTERS, LABELS);
  assert.equal(menuWords("Kind", choices, null), "Kind");
  assert.equal(menuWords("Kind", choices, "note"), "Notes");
  assert.equal(menuWords("Kind", choices, "gone"), "Kind", "a choice no longer offered names the menu");
});

test("a row's day is “Nov 1,” with its year outside this one, from the day the reader kept it in their own zone (NB-07)", () => {
  assert.equal(dayWords("2026-11-01", 2026), "Nov 1");
  assert.equal(dayWords("2025-12-25", 2026), "Dec 25, 2025");
  for (const bad of ["", null, "2026-13-01", "2026-11-1", "yesterday"]) assert.equal(dayWords(bad, 2026), "", String(bad));
  const local = new Date(2026, 10, 1, 23, 30); // 11:30 p.m. on Nov 1 wherever the test runs
  assert.equal(keptDay({ created: local.toISOString() }), "2026-11-01");
  assert.equal(keptDay({ created: "never" }), null);
});

test("a row's kind in words", () => {
  assert.equal(kindWords(note("x", "john", 1, 1)), "Note");
  assert.equal(kindWords(hl("x", "john", 1, 1, "pink")), "Pink highlight");
  assert.equal(kindWords(hl("x", "john", 1, 1, "mauve")), "Highlight", "a color the format doesn't know is plain");
  assert.equal(kindWords(bm("x", "john", 1, 1)), "Bookmark");
  assert.equal(kindWords({ kind: "footnotePin" }), "Saved footnote");
  assert.equal(kindWords(sp("x", "john", 1, 1)), "Saved passage");
  assert.equal(kindWords({ kind: "future" }), "Item");
});

const change = (description, type = "text_updated") => ({ type, description });
const entry = (date, changes) => ({ version: `v${date.replaceAll("-", "")}.00000000`, date, label: date, changes });

test("a row the text changed under since it was marked carries its newest publish, as a link (NB-16, NB-17)", () => {
  const feed = [
    entry("2026-11-01", [change("John 3:16 — footnote a updated", "footnote_updated"), change("John 3:16–17 — text updated")]),
    entry("2026-10-02", [change("Romans 8:28 — text updated"), change("John 3:5 — footnote c updated", "footnote_updated")]),
    entry("2026-07-01", [change("Matthew 5:3 — text updated")]),
  ];
  const marks = changedMarks(feed, ROWS);
  assert.deepEqual([...marks.keys()].sort(), ["b1", "h1", "n1", "n2", "p1"], "Matthew 5:3 changed before n3 was kept");
  assert.deepEqual(marks.get("n1"), { day: "2026-11-01", href: "/release-notes/#2026-11-01", footnote: false }, "the words outrank a footnote that day");
  assert.equal(marks.get("p1").footnote, true, "a pinned footnote is touched by its footnote alone");
  assert.equal(changedWords(marks.get("n1"), 2026), "Text changed Nov 1");
  assert.equal(changedWords(marks.get("p1"), 2026), "Footnote changed Oct 2");
  assert.deepEqual(narrow(ROWS, { ...NO_FILTERS, changed: true }, LABELS, marks).map((r) => r.id).sort(), ["b1", "h1", "n1", "n2", "p1"]);
  assert.deepEqual(narrow(ROWS, { ...NO_FILTERS, changed: true }, LABELS, null), [], "with no feed, nothing is known to have changed");
  assert.equal(changedMarks(null, ROWS).size, 0);
});

test("the notice names the filter and how many, and its button turns it on and off (NB-16)", () => {
  assert.equal(changedNotice(0), null);
  assert.deepEqual(changedNotice(3, { fresh: true }), {
    text: "Changed since you marked it: 3",
    fresh: true,
    button: "Show",
    label: "Show 3 rows changed since you marked them",
  });
  assert.equal(changedNotice(1).label, "Show 1 row changed since you marked it");
  const on = changedNotice(3, { on: true, fresh: true });
  assert.equal(on.button, "Show all");
  assert.equal(on.fresh, false, "looking at them is what “new” waited for");
});

test("each command says what it can do with what is chosen, and why not (NB-09, NB-10)", () => {
  const byKey = (list) => Object.fromEntries(commandsFor(list).map((c) => [c.key, c]));
  assert.deepEqual(COMMANDS.map((c) => c.label), ["Edit", "Label…", "Add to collection…", "Add to sheet…", "Delete…"]);
  const one = byKey([ROWS.find((r) => r.id === "n1")]);
  assert.equal(one.edit.ok, true);
  assert.equal(one.label.ok, false);
  assert.equal(one.label.reason, "Labels are for saved passages and footnotes.");
  assert.equal(one.collect.ok, true);
  assert.equal(one.sheet.ok, true);
  assert.equal(one.delete.ok, true);
  const two = byKey(["n1", "b1"].map((id) => ROWS.find((r) => r.id === id)));
  assert.equal(two.edit.reason, "Edit works on one at a time.");
  assert.equal(two.label.reason, "Labels are for saved passages and footnotes. Choose only those.");
  const marks = byKey(["b1", "b2"].map((id) => ROWS.find((r) => r.id === id)));
  assert.equal(marks.label.ok, true, "Label… acts on saved passages");
  assert.equal(byKey([ROWS.find((r) => r.id === "h1")]).edit.reason, "A highlight has no words of yours to edit.");
  assert.equal(byKey([ROWS.find((r) => r.id === "p1")]).edit.ok, false);
  assert.equal(byKey([{ ...ROWS.find((r) => r.id === "n1"), schema: 99 }]).edit.reason, "Saved by a newer version, so it can’t be changed here.");
  assert.ok(commandsFor([]).every((c) => !c.ok && c.reason === null), "nothing chosen: no commands, no reasons");
});

test("the chosen rows' name for a window", () => {
  assert.equal(chosenSubject([ROWS.find((r) => r.id === "n1")], "John 3:16"), "note on John 3:16");
  assert.equal(chosenSubject(["b1", "b2"].map((id) => ROWS.find((r) => r.id === id))), "2 saved passages");
  assert.equal(chosenSubject(["n1", "b1", "h1"].map((id) => ROWS.find((r) => r.id === id))), "3 items");
});

test("Delete… asks with the kind's own verb, and says the rows wait in the Trash (NB-28)", () => {
  const pick = (...ids) => ids.map((id) => ROWS.find((r) => r.id === id));
  const wait = (n) => `${n === 1 ? "It waits" : "They wait"} in the Trash for ${TRASH_DAYS} days.`;
  assert.deepEqual(deleteWords(pick("n1"), "John 3:16"), { question: `Delete the note on John 3:16? ${wait(1)}`, confirm: "Delete", done: "Note on John 3:16 deleted." });
  assert.deepEqual(deleteWords(pick("h1"), "John 3:17"), {
    question: `Remove the yellow highlight on John 3:17? ${wait(1)}`,
    confirm: "Remove",
    done: "Yellow highlight on John 3:17 removed.",
  });
  assert.deepEqual(deleteWords(pick("b1", "b2")), { question: `Unsave the 2 saved passages? ${wait(2)}`, confirm: "Unsave", done: "2 saved passages unsaved." });
  assert.deepEqual(deleteWords(pick("p1"), "John 3:5"), { question: `Unsave the footnote on John 3:5? ${wait(1)}`, confirm: "Unsave", done: "Footnote on John 3:5 unsaved." });
  assert.deepEqual(deleteWords(pick("n1", "b1", "h1")), { question: `Delete the 3 items? ${wait(3)}`, confirm: "Delete", done: "3 items deleted." }, "a mix is deleted");
});

test("the list's sections are its chapters in Bible order, under their names, a saved footnote at its verse among the rest; none is empty (E332)", () => {
  assert.deepEqual(
    notebookSections(ROWS).map((s) => [s.title, s.records.map((r) => r.id)]),
    [
      ["Matthew 5", ["n3"]],
      ["Luke 2", ["b2"]],
      ["John 1", ["h2"]],
      ["John 3", ["p1", "n1", "b1", "h1"]],
      ["Romans 8", ["n2"]],
    ],
  );
  const lost = { ...ROWS.find((r) => r.id === "p1"), id: "p2", bookKey: undefined };
  assert.deepEqual(notebookSections([lost]).map((s) => s.title), ["Saved footnotes"], "one that names no chapter still shows");
  assert.deepEqual(notebookSections([]), []);
  assert.deepEqual(drawnOrder(ROWS), notebookSections(ROWS).flatMap((s) => s.records), "the rows are drawn as the sections run");
});

test("a saved passage's words are its verses run together, cut at a word past two lines; none for what can't be read (E332)", () => {
  const verses = ["One.", "Two  two.", "", "Four."];
  assert.equal(passageWords(verses, 1), "One.");
  assert.equal(passageWords(verses, 1, 4), "One. Two two. Four.", "a verse the LIT leaves out is passed over");
  assert.equal(passageWords(verses, 4, 999), "Four.", "a span past the chapter's end stops there");
  assert.equal(passageWords(verses, 9), "");
  assert.equal(passageWords(null, 1), "");
  assert.equal(passageWords(verses, "1"), "");
  const long = passageWords(["word, ".repeat(100)], 1);
  assert.ok(long.length <= 241 && long.endsWith("word…"), long.slice(-12));
});

test("what a note is about is quoted in one pair of marks, the LIT's own inside them single (E332)", () => {
  assert.equal(quotedWords("son"), "“son”");
  assert.equal(quotedWords("“Go in peace.”"), "“Go in peace.”");
  assert.equal(quotedWords("“Go in"), "“Go in”");
  assert.equal(quotedWords("in peace.”"), "“in peace.”");
  assert.equal(quotedWords("Jesus said, “Go.” Then"), "“Jesus said, ‘Go.’ Then”");
  assert.equal(quotedWords("“Go,” he said. “Now.”"), "“‘Go,’ he said. ‘Now.’”");
  assert.equal(quotedWords(undefined), "");
  assert.equal(quotedWords("  "), "");
});

test("a narrow row drops the count first, then Add to sheet…, Add to collection…, and Label… (ST-76, E336)", () => {
  const widths = { count: 80, edit: 50, label: 70, collect: 150, sheet: 120, delete: 70, more: 32, gap: 8 };
  const full = 80 + 50 + 70 + 150 + 120 + 70 + 32 + 6 * 8;
  assert.deepEqual(foldRow(full, widths), { count: true, inMore: [] });
  assert.deepEqual(foldRow(full - 1, widths), { count: false, inMore: [] });
  assert.deepEqual(foldRow(full - 88 - 1, widths), { count: false, inMore: ["sheet"] });
  assert.deepEqual(foldRow(full - 88 - 128 - 1, widths), { count: false, inMore: ["collect", "sheet"] });
  assert.deepEqual(foldRow(full - 88 - 128 - 158 - 1, widths), { count: false, inMore: ["label", "collect", "sheet"] });
  assert.deepEqual(foldRow(0, widths), { count: false, inMore: ["label", "collect", "sheet"] }, "Edit and Delete… stay, whatever the room");
});

test("every old /notebook anchor opens its thing (NB-30)", () => {
  assert.deepEqual(notebookAnchor("#backup"), { open: "backup", query: "" });
  assert.deepEqual(notebookAnchor("#whats-new"), { open: "changed", query: "" });
  assert.deepEqual(notebookAnchor("#labels"), { open: "labels", query: "" });
  assert.deepEqual(notebookAnchor("#q=love%20one%20another"), { open: null, query: "love one another" });
  assert.deepEqual(notebookAnchor("#q=grace+alone"), { open: null, query: "grace alone" });
  assert.deepEqual(notebookAnchor("#q=100%"), { open: null, query: "100%" }, "a stray % stays as typed");
  for (const other of ["", "#", "#kept", "#trash", null]) assert.deepEqual(notebookAnchor(other), { open: null, query: "" }, String(other));
});
