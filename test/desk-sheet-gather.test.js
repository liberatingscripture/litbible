import test from "node:test";
import assert from "node:assert/strict";
import {
  addToSheetLabel,
  checkAllLabel,
  checkedLine,
  checkedSaid,
  checkedVerses,
  gatherMessage,
  includeLabel,
  passagesFromChapters,
  passagesFromVerses,
  roomOnSheet,
  searchSheetTitle,
} from "../src/lib/desk-sheet-gather.mjs";
import { SHEET_LIMITS } from "../src/lib/desk-sheet-format.mjs";
import { makeModule } from "../src/lib/desk-sheets.mjs";
import { passageReference } from "../src/lib/desk-sheet-passages.mjs";

const v = (bookKey, chapter, verse) => ({ bookKey, chapter, verse });
const refs = (list) => list.passages.map(passageReference);

test("verses come out in Bible order, whatever order they came in", () => {
  const got = passagesFromVerses([v("romans", 8, 2), v("matthew", 5, 3), v("john", 3, 16), v("romans", 1, 7)]);
  assert.deepEqual(refs(got), ["Matthew 5:3", "John 3:16", "Romans 1:7", "Romans 8:2"]);
  assert.equal(got.leftOut, 0);
});

test("consecutive verses of one chapter become one range", () => {
  const got = passagesFromVerses([v("john", 3, 17), v("john", 3, 16), v("john", 3, 18), v("john", 3, 20)]);
  assert.deepEqual(refs(got), ["John 3:16–18", "John 3:20"]);
  assert.equal(got.passages[0].verse, 16);
  assert.equal(got.passages[0].endVerse, 18);
});

test("a run never crosses a chapter or a book", () => {
  const got = passagesFromVerses([v("john", 3, 36), v("john", 4, 1), v("john", 4, 2), v("acts", 1, 1)]);
  assert.deepEqual(refs(got), ["John 3:36", "John 4:1–2", "Acts 1:1"]);
});

test("repeats collapse, and a reference that is not a verse is ignored", () => {
  const got = passagesFromVerses([
    v("john", 3, 16),
    v("john", 3, 16),
    v("psalms", 23, 1),
    v("john", 99, 1),
    v("john", 3, 0),
    v("john", 3, 1.5),
    null,
    { bookKey: "john" },
  ]);
  assert.deepEqual(refs(got), ["John 3:16"]);
  assert.deepEqual(passagesFromVerses(null).passages, []);
  assert.deepEqual(passagesFromVerses([]).passages, []);
});

test("a passage from a search holds a reference and no copy of the words", () => {
  const [p] = passagesFromVerses([v("john", 3, 16)]).passages;
  assert.deepEqual(Object.keys(p).sort(), ["bookKey", "chapter", "endVerse", "verse"]);
  const module = makeModule("passage", p);
  assert.equal(module.type, "passage");
  assert.deepEqual(module.blanks, []);
  assert.deepEqual(module.footnotes, []);
  assert.equal("verseCopy" in module, false);
});

test("what does not fit on the sheet is counted, not dropped silently", () => {
  const every = [];
  // Separate passages: four single verses in each chapter of five books.
  for (const [book, chapters] of [["matthew", 28], ["mark", 16], ["luke", 24], ["john", 21], ["acts", 28]]) {
    for (let c = 1; c <= chapters; c++) for (const verse of [1, 3, 5, 7]) every.push(v(book, c, verse));
  }
  // A room larger than the limit is held to the limit, so count them unbounded
  // by taking the runs a chapter at a time.
  const all = { passages: [] };
  for (const [book, chapters] of [["matthew", 28], ["mark", 16], ["luke", 24], ["john", 21], ["acts", 28]]) {
    for (let c = 1; c <= chapters; c++) all.passages.push(...passagesFromVerses(every.filter((r) => r.bookKey === book && r.chapter === c)).passages);
  }
  assert.ok(all.passages.length > SHEET_LIMITS.modules, "the fixture is bigger than a sheet");
  const got = passagesFromVerses(every);
  assert.equal(got.passages.length, SHEET_LIMITS.modules);
  assert.equal(got.leftOut, all.passages.length - SHEET_LIMITS.modules);
  assert.deepEqual(got.passages, all.passages.slice(0, SHEET_LIMITS.modules), "the first in Bible order are kept");

  const some = passagesFromVerses(every.slice(0, 20), { room: 5 });
  assert.equal(some.passages.length, 5);
  assert.equal(some.leftOut, 15);
  assert.equal(passagesFromVerses(every.slice(0, 20), { room: 0 }).leftOut, 20);
});

test("room on a sheet is what its parts leave of the limit", () => {
  assert.equal(roomOnSheet(0), SHEET_LIMITS.modules);
  assert.equal(roomOnSheet(12), SHEET_LIMITS.modules - 12);
  assert.equal(roomOnSheet(SHEET_LIMITS.modules + 5), 0);
  assert.equal(roomOnSheet(undefined), SHEET_LIMITS.modules);
});

test("topic chapters are whole chapters, one each, in Bible order", () => {
  const got = passagesFromChapters([
    { bookKey: "romans", chapter: 8, lastVerse: 39 },
    { bookKey: "john", chapter: 3, lastVerse: 36 },
    { bookKey: "john", chapter: 3, lastVerse: 36 },
    { bookKey: "mark", chapter: 16, lastVerse: 20 },
  ]);
  assert.deepEqual(refs(got), ["Mark 16:1–20", "John 3:1–36", "Romans 8:1–39"]);
  assert.equal(got.leftOut, 0);
  assert.equal(got.unknown, 0);
});

test("a chapter whose length is not known is counted and left out", () => {
  const got = passagesFromChapters([
    { bookKey: "john", chapter: 3, lastVerse: 36 },
    { bookKey: "john", chapter: 4 },
    { bookKey: "john", chapter: 5, lastVerse: 0 },
    { bookKey: "genesis", chapter: 1, lastVerse: 31 },
  ]);
  assert.deepEqual(refs(got), ["John 3:1–36"]);
  assert.equal(got.unknown, 2);
});

test("topic chapters respect the room too", () => {
  const list = [1, 2, 3, 4].map((c) => ({ bookKey: "matthew", chapter: c, lastVerse: 25 }));
  const got = passagesFromChapters(list, { room: 3 });
  assert.equal(got.passages.length, 3);
  assert.equal(got.leftOut, 1);
});

test("the title of a search sheet", () => {
  assert.equal(searchSheetTitle("liberation"), "Search: “liberation”");
  assert.equal(searchSheetTitle('  "good  news" '), "Search: “good news”");
  assert.equal(searchSheetTitle("forgive", { kind: "topic", label: "forgiveness" }), "forgiveness");
  assert.equal(searchSheetTitle("forgive", { kind: "topic" }), "Topic: “forgive”");
  assert.equal(searchSheetTitle("forgive", { kind: "topic", label: "  " }), "Topic: “forgive”");
  // A Greek search's verses (E165) are named for the word they were found for.
  assert.equal(searchSheetTitle("πίστις", { kind: "greek" }), "Greek: “πίστις”");
  assert.equal(searchSheetTitle("πίστις.gen, Ἰησοῦς/Χριστός.gen", { kind: "greek" }), "Greek: “πίστις.gen, Ἰησοῦς/Χριστός.gen”");
  const long = searchSheetTitle("x".repeat(500));
  assert.ok(Array.from(long).length <= SHEET_LIMITS.title);
  assert.ok(long.endsWith("…”"));
});

test("what the reader is told", () => {
  assert.equal(gatherMessage({ made: true, name: "Search: “liberation”", added: 12 }), "Made “Search: ‘liberation’” with 12 passages.");
  assert.equal(gatherMessage({ made: true, name: "Mercy", added: 1 }), "Made “Mercy” with 1 passage.");
  assert.equal(gatherMessage({ made: false, name: "Thursday group", added: 3 }), "Added 3 passages to “Thursday group.”");
  assert.equal(
    gatherMessage({ made: false, name: "Big", added: 2, leftOut: 1 }),
    `Added 2 passages to “Big.” 1 more passage didn’t fit, since a sheet holds at most ${SHEET_LIMITS.modules} parts.`,
  );
  assert.match(gatherMessage({ made: true, name: "A", added: 300, leftOut: 7 }), /7 more passages didn’t fit/);
  // What the sheet held already goes on again, said (E302).
  assert.equal(gatherMessage({ made: false, name: "Lent", added: 3, again: 1 }), "Added 3 passages to “Lent.” One of them was on the sheet already.");
  assert.equal(gatherMessage({ made: false, name: "Lent", added: 1, again: 1 }), "Added 1 passage to “Lent.” It was on the sheet already.");
  for (const text of [gatherMessage({ made: true, name: "A", added: 1, leftOut: 2 })]) assert.equal(text.includes("—"), false);
});

test("what the reader is told: unread chapters are told apart from the limit (BA131)", () => {
  const two = gatherMessage({ made: false, name: "Big", added: 2, unread: 2 });
  assert.equal(two, "Added 2 passages to “Big.” 2 chapters couldn’t be read just now, so they weren’t added.");
  assert.equal(two.includes("at most"), false);
  assert.equal(two.includes(String(SHEET_LIMITS.modules)), false);

  const one = gatherMessage({ made: true, name: "A", added: 1, unread: 1 });
  assert.equal(one, "Made “A” with 1 passage. 1 chapter couldn’t be read just now, so it wasn’t added.");
  assert.equal(one.includes("at most"), false);

  const both = gatherMessage({ made: false, name: "Big", added: 300, leftOut: 7, unread: 2 });
  assert.equal(
    both,
    `Added 300 passages to “Big.” 7 more passages didn’t fit, since a sheet holds at most ${SHEET_LIMITS.modules} parts. ` +
      "2 chapters couldn’t be read just now, so they weren’t added.",
  );
  assert.ok(both.indexOf("didn’t fit") < both.indexOf("couldn’t be read"));

  // Nothing unread: the message is what it was before the option existed.
  const before = gatherMessage({ made: false, name: "Big", added: 2, leftOut: 1 });
  assert.equal(gatherMessage({ made: false, name: "Big", added: 2, leftOut: 1, unread: 0 }), before);
  assert.equal(gatherMessage({ made: false, name: "Big", added: 2, leftOut: 1, unread: undefined }), before);
  assert.equal(gatherMessage({ made: true, name: "A", added: 3, unread: 0 }), "Made “A” with 3 passages.");

  for (const text of [two, one, both]) assert.equal(text.includes("—"), false);
});

test("E116, E117: the checks' words, which /search and the Search pane share", () => {
  assert.equal(checkedVerses(1, 119), "1 verse");
  assert.equal(checkedVerses(4, 119), "4 verses");
  assert.equal(checkedVerses(119, 119), "all 119 verses");
  assert.equal(checkedVerses(1, 1), "1 verse", "one of one is not “all 1 verses”");
  assert.equal(checkedVerses(1500, 1500), "all 1,500 verses");

  // The head row's button: the count, or with none checked "checked verses", never "0".
  assert.equal(addToSheetLabel(4, 119), "Add 4 verses to a sheet…");
  assert.equal(addToSheetLabel(1, 119), "Add 1 verse to a sheet…");
  assert.equal(addToSheetLabel(119, 119), "Add all 119 verses to a sheet…");
  assert.equal(addToSheetLabel(0, 119), "Add checked verses to a sheet…");
  assert.equal(addToSheetLabel(4, 119, { ellipsis: false }), "Add 4 verses to a sheet", "the chooser's heading");

  // The line: a count set apart, and with none checked both ways to check.
  assert.deepEqual(checkedLine(0, 119), { count: "", text: "Check the verses you want, or check all 119." });
  assert.deepEqual(checkedLine(0, 1), { count: "", text: "Check the verse to add it." });
  assert.deepEqual(checkedLine(4, 119), { count: "4 of 119", text: " checked." });
  assert.deepEqual(checkedLine(119, 119), { count: "All 119", text: " checked." });
  assert.deepEqual(checkedLine(1, 1), { count: "", text: "The verse is checked." });
  assert.deepEqual(checkedLine(2, 1500), { count: "2 of 1,500", text: " checked." });

  // What a screen reader hears after a change: one sentence.
  assert.equal(checkedSaid(0, 119), "No verses checked.");
  assert.equal(checkedSaid(4, 119), "4 of 119 checked.");
  assert.equal(checkedSaid(119, 119), "All 119 checked.");
  assert.equal(checkedSaid(1, 1), "The verse is checked.");

  assert.equal(checkAllLabel(119), "Check all 119 verses");
  assert.equal(checkAllLabel(1), "Check the verse");
  assert.equal(includeLabel("John 3:16"), "Include John 3:16 in the sheet");

  // None of them says "0 verses", and none uses an em dash.
  for (const noun of ["verse", "chapter"]) {
    for (const total of [1, 2, 119]) {
      for (const k of [0, 1, total]) {
        for (const words of [addToSheetLabel(k, total, { noun }), checkedLine(k, total, noun).text, checkedSaid(k, total, noun)]) {
          assert.doesNotMatch(words, /\b0 (verse|chapter)s/);
          assert.equal(words.includes("—"), false);
        }
      }
    }
  }
});

test("E163: the chapters by topic are checked in the same words, with “chapter” for “verse”", () => {
  assert.equal(checkedVerses(4, 12, "chapter"), "4 chapters");
  assert.equal(checkedVerses(12, 12, "chapter"), "all 12 chapters");
  assert.equal(addToSheetLabel(1, 12, { noun: "chapter" }), "Add 1 chapter to a sheet…");
  assert.equal(addToSheetLabel(12, 12, { noun: "chapter" }), "Add all 12 chapters to a sheet…");
  assert.equal(addToSheetLabel(0, 12, { noun: "chapter" }), "Add checked chapters to a sheet…");
  assert.equal(addToSheetLabel(4, 12, { ellipsis: false, noun: "chapter" }), "Add 4 chapters to a sheet");
  assert.deepEqual(checkedLine(0, 12, "chapter"), { count: "", text: "Check the chapters you want, or check all 12." });
  assert.deepEqual(checkedLine(0, 1, "chapter"), { count: "", text: "Check the chapter to add it." });
  assert.deepEqual(checkedLine(1, 1, "chapter"), { count: "", text: "The chapter is checked." });
  assert.deepEqual(checkedLine(4, 12, "chapter"), { count: "4 of 12", text: " checked." });
  assert.equal(checkedSaid(0, 12, "chapter"), "No chapters checked.");
  assert.equal(checkAllLabel(12, "chapter"), "Check all 12 chapters");
  assert.equal(checkAllLabel(1, "chapter"), "Check the chapter");
  assert.equal(includeLabel("John 3"), "Include John 3 in the sheet");
});
