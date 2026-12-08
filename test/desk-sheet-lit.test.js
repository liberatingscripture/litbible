// test/desk-sheet-lit.test.js
//
// What a sheet knows about the LIT (STUDY-DESK.md, 3h): the pure module
// src/lib/desk-sheet-lit.mjs. Covers the key terms box, blanks, the footnotes
// that give a blank away, which footnotes print, and the commercial check.
// Chapters are small made-up ones built with anchor-core's assembleChapter.

import { test } from "node:test";
import assert from "node:assert/strict";

import { assembleChapter, rangeOf } from "../src/lib/anchor-core.mjs";
import {
  blankFromOffsets,
  blankHint,
  blankWords,
  blanksGivenAway,
  booksToCheck,
  collectKeyTerms,
  commercialFindings,
  commercialShare,
  completeBooks,
  countWords,
  flaggedWord,
  footnoteKey,
  footnoteRows,
  groupBlanks,
  hintIsAnswer,
  htmlToText,
  keyTermLine,
  locateBlank,
  marksInRange,
  blanksTouching,
  overlapsBlank,
  pickedChoice,
  setFootnoteChoices,
  startingHint,
  telltaleStems,
  termBlanksLeft,
  termForWords,
  termMarkOffsets,
  traditionalWord,
  traditionalWords,
  verseLabel,
} from "../src/lib/desk-sheet-lit.mjs";

const V6 = "Sin is a deviation from the way.";
const V7 = "People who miss the mark are sinners.";
const V8 = "Grace abounds for everyone here.";

const chapter = assembleChapter(
  new Map([
    [6, V6],
    [7, V7],
    [8, V8],
  ]),
);

/** Offsets of `needle` in the chapter's text (kth occurrence from 0). */
function at(ch, needle, k = 0, fold = false) {
  const hay = fold ? ch.text.toLowerCase() : ch.text;
  const want = fold ? needle.toLowerCase() : needle;
  let from = 0;
  let i = -1;
  for (let n = 0; n <= k; n++) {
    i = hay.indexOf(want, from);
    from = i + 1;
  }
  return { start: i, end: i + needle.length };
}

const TERMS = {
  hamartia: { traditional: "Sin", greek: "hamartia", title: "Sin" },
  sarx: { traditional: "Flesh", greek: "sarx", title: "Flesh" },
};

/* ── termMarkOffsets ─────────────────────────────────────────────────── */

test("termMarkOffsets: finds the kth occurrence, case-insensitively", () => {
  // "the" appears in v6 ("the way") and "The" nowhere else in v6; use v7 "mark"/"sinners"
  const ch = assembleChapter(new Map([[1, "Sin and SIN and sin."]]));
  const data = {
    marks: [
      { v: 1, text: "sin", k: 0, id: "hamartia" },
      { v: 1, text: "sin", k: 2, id: "hamartia" },
    ],
  };
  const got = termMarkOffsets(ch, data);
  assert.deepEqual(
    got.map((m) => [m.start, m.end]),
    [
      [0, 3],
      [ch.text.lastIndexOf("sin"), ch.text.lastIndexOf("sin") + 3],
    ],
  );
  assert.equal(ch.text.slice(got[1].start, got[1].end), "sin");
  const second = termMarkOffsets(ch, { marks: [{ v: 1, text: "Sin", k: 1, id: "x" }] });
  assert.equal(second[0].start, ch.text.toLowerCase().indexOf("sin", 1));
  assert.equal(ch.text.slice(second[0].start, second[0].end), "SIN");
});

test("termMarkOffsets: offsets are in chapter text, past earlier verses", () => {
  const got = termMarkOffsets(chapter, { marks: [{ v: 7, text: "sinners", k: 0, id: "hamartia" }] });
  const want = at(chapter, "sinners");
  assert.deepEqual(got, [{ start: want.start, end: want.end, id: "hamartia", v: 7 }]);
});

test("termMarkOffsets: a mark whose text is not in its verse is skipped", () => {
  const got = termMarkOffsets(chapter, {
    marks: [
      { v: 6, text: "sinners", k: 0, id: "hamartia" }, // that word is in v7
      { v: 6, text: "deviation", k: 1, id: "hamartia" }, // only one occurrence
      { v: 6, text: "deviation", k: 0, id: "hamartia" },
    ],
  });
  assert.equal(got.length, 1);
  assert.equal(chapter.text.slice(got[0].start, got[0].end), "deviation");
});

test("termMarkOffsets: a mark whose verse is missing is skipped", () => {
  const got = termMarkOffsets(chapter, { marks: [{ v: 99, text: "Sin", k: 0, id: "hamartia" }] });
  assert.deepEqual(got, []);
});

test("termMarkOffsets: no term data, or no marks, gives nothing", () => {
  assert.deepEqual(termMarkOffsets(chapter, null), []);
  assert.deepEqual(termMarkOffsets(chapter, {}), []);
});

test("termMarkOffsets: of two overlapping marks the first wins", () => {
  const got = termMarkOffsets(chapter, {
    marks: [
      { v: 6, text: "a deviation", k: 0, id: "hamartia" },
      { v: 6, text: "deviation from", k: 0, id: "sarx" },
    ],
  });
  assert.equal(got.length, 1);
  assert.equal(got[0].id, "hamartia");
});

test("termMarkOffsets: result is sorted by start whatever the order given", () => {
  const got = termMarkOffsets(chapter, {
    marks: [
      { v: 8, text: "Grace", k: 0, id: "sarx" },
      { v: 6, text: "deviation", k: 0, id: "hamartia" },
      { v: 7, text: "mark", k: 0, id: "hamartia" },
    ],
  });
  assert.deepEqual(
    got.map((m) => chapter.text.slice(m.start, m.end)),
    ["deviation", "mark", "Grace"],
  );
});

test("termMarkOffsets: g is carried only when present", () => {
  const got = termMarkOffsets(chapter, {
    marks: [
      { v: 6, text: "deviation", k: 0, id: "hamartia", g: 0 },
      { v: 7, text: "mark", k: 0, id: "hamartia" },
    ],
  });
  assert.equal(got[0].g, 0);
  assert.equal("g" in got[1], false);
});

/* ── marksInRange ────────────────────────────────────────────────────── */

test("marksInRange: overlap is half-open", () => {
  const marks = [
    { start: 0, end: 5, id: "a" },
    { start: 5, end: 10, id: "b" },
    { start: 10, end: 15, id: "c" },
  ];
  assert.deepEqual(
    marksInRange(marks, 5, 10).map((m) => m.id),
    ["b"],
  );
  // A mark ending exactly at start is out; one starting exactly at end is out.
  assert.deepEqual(
    marksInRange(marks, 4, 11).map((m) => m.id),
    ["a", "b", "c"],
  );
  assert.deepEqual(marksInRange(marks, 15, 20), []);
});

/* ── collectKeyTerms ─────────────────────────────────────────────────── */

function marksFor(ch, specs) {
  return specs.map(({ text, id, g, k = 0 }) => {
    const { start, end } = at(ch, text, k, true);
    return g === undefined ? { start, end, id } : { start, end, id, g };
  });
}

test("collectKeyTerms: terms come in the order the passages first use them", () => {
  const p1 = { chapter, terms: TERMS, marks: marksFor(chapter, [{ text: "Grace", id: "sarx" }]) };
  const p2 = {
    chapter,
    terms: TERMS,
    marks: marksFor(chapter, [
      { text: "deviation", id: "hamartia" },
      { text: "Grace", id: "sarx" },
    ]),
  };
  const got = collectKeyTerms([p1, p2]);
  assert.deepEqual(
    got.map((t) => t.id),
    ["sarx", "hamartia"],
  );
});

test("collectKeyTerms: renderings are deduplicated without case, keeping the first casing", () => {
  const ch = assembleChapter(new Map([[1, "Sin and sin and SIN and deviation."]]));
  const marks = marksFor(ch, [
    { text: "Sin", id: "hamartia" },
    { text: "sin", id: "hamartia", k: 1 },
    { text: "SIN", id: "hamartia", k: 2 },
    { text: "deviation", id: "hamartia" },
  ]);
  const [term] = collectKeyTerms([{ chapter: ch, marks, terms: TERMS }]);
  assert.deepEqual(term.renderings, ["Sin", "deviation"]);
});

test("collectKeyTerms: a split rendering (shared g) is joined with an ellipsis, once", () => {
  const ch = assembleChapter(new Map([[1, "She speaks about Christ contemptuously."]]));
  const marks = marksFor(ch, [
    { text: "speaks about", id: "hamartia", g: 3 },
    { text: "contemptuously", id: "hamartia", g: 3 },
  ]);
  const [term] = collectKeyTerms([{ chapter: ch, marks, terms: TERMS }]);
  assert.deepEqual(term.renderings, ["speaks about … contemptuously"]);
});

test("collectKeyTerms: the same split rendering in a second passage is not repeated", () => {
  const ch = assembleChapter(new Map([[1, "She speaks about Christ contemptuously."]]));
  const marks = marksFor(ch, [
    { text: "speaks about", id: "hamartia", g: 0 },
    { text: "contemptuously", id: "hamartia", g: 0 },
  ]);
  const p = { chapter: ch, marks, terms: TERMS };
  const [term] = collectKeyTerms([p, p]);
  assert.equal(term.renderings.length, 1);
});

test("collectKeyTerms: omitted reflects the omit list", () => {
  const marks = marksFor(chapter, [
    { text: "deviation", id: "hamartia" },
    { text: "Grace", id: "sarx" },
  ]);
  const got = collectKeyTerms([{ chapter, marks, terms: TERMS }], ["sarx"]);
  assert.deepEqual(
    got.map((t) => [t.id, t.omitted]),
    [
      ["hamartia", false],
      ["sarx", true],
    ],
  );
});

test("collectKeyTerms: carries traditional, greek and title from the term info", () => {
  const marks = marksFor(chapter, [{ text: "deviation", id: "hamartia" }]);
  const [term] = collectKeyTerms([{ chapter, marks, terms: TERMS }]);
  assert.equal(term.traditional, "sin");
  assert.equal(term.greek, "hamartia");
  assert.equal(term.title, "Sin");
});

test("collectKeyTerms: a mark whose id has no term info is skipped", () => {
  const marks = marksFor(chapter, [
    { text: "deviation", id: "mystery" },
    { text: "Grace", id: "sarx" },
  ]);
  const got = collectKeyTerms([{ chapter, marks, terms: TERMS }]);
  assert.deepEqual(
    got.map((t) => t.id),
    ["sarx"],
  );
});

/* ── keyTermLine ─────────────────────────────────────────────────────── */

// keyTermLine prints one of collectKeyTerms' terms, whose traditional word is
// ready to print: lowercase, or with the capital the word list gives a name.
// The word is in single quotes, as a hint's is, and the comma before the
// Greek goes inside the closing quote (E294).
test("keyTermLine: rendering, traditionally the traditional word, then the Greek", () => {
  assert.equal(
    keyTermLine({ renderings: ["self-preservation"], traditional: "flesh", greek: "sarx" }),
    "self-preservation, traditionally ‘flesh,’ sarx",
  );
});

test("keyTermLine: several renderings are joined with a slash", () => {
  assert.equal(
    keyTermLine({ renderings: ["self-preservation", "family"], traditional: "flesh", greek: "sarx" }),
    "self-preservation / family, traditionally ‘flesh,’ sarx",
  );
});

test("keyTermLine: leaves out a missing traditional or Greek", () => {
  assert.equal(keyTermLine({ renderings: ["x"], traditional: "", greek: "" }), "x");
  assert.equal(keyTermLine({ renderings: ["x"], traditional: "sin", greek: "" }), "x, traditionally ‘sin’");
  assert.equal(keyTermLine({ renderings: ["x"], traditional: "", greek: "sarx" }), "x, sarx");
});

test("traditionalWords: each word in single quotes, the comma that follows inside the last (E294)", () => {
  assert.equal(traditionalWords("believe"), "traditionally ‘believe’");
  assert.equal(traditionalWords("believe", { comma: true }), "traditionally ‘believe,’");
  assert.equal(traditionalWords("faith / believe"), "traditionally ‘faith’ / ‘believe’");
  assert.equal(traditionalWords("faith / believe", { comma: true }), "traditionally ‘faith’ / ‘believe,’");
  // A word written with a slash of its own is one word.
  assert.equal(traditionalWords("hell/Hades", { comma: true }), "traditionally ‘hell/Hades,’");
});

test("keyTermLine: a name keeps the capital collectKeyTerms hands it (E85)", () => {
  assert.equal(
    keyTermLine({ renderings: ["the Adversary"], traditional: "Satan", greek: "Satanas" }),
    "the Adversary, traditionally ‘Satan,’ Satanas",
  );
});

test("collectKeyTerms: an entry's heading is lowercased, and a name in the page's list keeps its capital (E85)", () => {
  const ch = assembleChapter(new Map([[1, "Sin gives way when the Adversary falls."]]));
  // A page with no list: the heading, lowercase, as before.
  const plain = collectKeyTerms([{ chapter: ch, marks: [{ ...at(ch, "Sin"), id: "hamartia" }], terms: TERMS }]);
  assert.equal(keyTermLine(plain[0]), "Sin, traditionally ‘sin,’ hamartia");
  // The list spells the name; the mark's own word and the entry's fallback agree on it.
  const terms = { adversary: { traditional: "Satan", greek: "Satanas", title: "Adversary", words: [["Satan", "Satanas"]] } };
  const where = at(ch, "the Adversary");
  const held = collectKeyTerms([{ chapter: ch, marks: [{ ...where, id: "adversary", w: [0] }], terms }]);
  assert.equal(keyTermLine(held[0]), "the Adversary, traditionally ‘Satan,’ Satanas");
  const silent = collectKeyTerms([{ chapter: ch, marks: [{ ...where, id: "adversary" }], terms }]);
  assert.equal(keyTermLine(silent[0]), "the Adversary, traditionally ‘Satan,’ Satanas");
});

/* ── blankFromOffsets ────────────────────────────────────────────────── */

test("blankFromOffsets: stores verse, exact, prefix and suffix from makeAnchor", () => {
  const { start, end } = at(chapter, "deviation");
  const b = blankFromOffsets(chapter, start, end, { id: "b1" });
  assert.equal(b.id, "b1");
  assert.equal(b.verse, 6);
  assert.equal(b.exact, "deviation");
  assert.equal(b.prefix, "Sin is a ");
  assert.equal(b.suffix, chapter.text.slice(end, end + 32));
  assert.ok(b.suffix.startsWith(" from the way. People"));
  assert.equal(b.hint, "none");
  assert.equal("hintText" in b, false);
});

test("blankFromOffsets: hintText is kept only for hint custom", () => {
  const { start, end } = at(chapter, "deviation");
  const custom = blankFromOffsets(chapter, start, end, { id: "b", hint: "custom", hintText: "a word" });
  assert.equal(custom.hint, "custom");
  assert.equal(custom.hintText, "a word");
  const emptyCustom = blankFromOffsets(chapter, start, end, { id: "b", hint: "custom" });
  assert.equal(emptyCustom.hintText, "");
  const trad = blankFromOffsets(chapter, start, end, { id: "b", hint: "traditional", hintText: "ignored" });
  assert.equal("hintText" in trad, false);
});

/* ── locateBlank ─────────────────────────────────────────────────────── */

test("locateBlank: a blank found inside the passage prints", () => {
  const { start, end } = at(chapter, "deviation");
  const blank = blankFromOffsets(chapter, start, end, { id: "b" });
  const [s, e] = rangeOf(chapter, 6, 7);
  const r = locateBlank(chapter, blank, { start: s, end: e }, 7);
  assert.equal(r.status, "found");
  assert.equal(r.start, start);
  assert.equal(r.end, end);
  assert.equal(r.prints, true);
});

test("locateBlank: a blank whose words now sit outside the passage is lost", () => {
  const { start, end } = at(chapter, "Grace");
  const blank = blankFromOffsets(chapter, start, end, { id: "b" });
  const [s, e] = rangeOf(chapter, 6, 6); // the passage no longer reaches v8
  const r = locateBlank(chapter, blank, { start: s, end: e }, 6);
  assert.deepEqual(r, { status: "lost", start: null, end: null, prints: false });
});

test("locateBlank: a blank whose words moved within the passage still prints", () => {
  // The blank is on "mark" in v7; the word is now in v6 instead, which is
  // outside the blank's own verse but inside the passage (6-7).
  const { start, end } = at(chapter, "mark");
  const blank = blankFromOffsets(chapter, start, end, { id: "b" });
  const moved = assembleChapter(
    new Map([
      [6, "Sin is a deviation from the way. People who miss the mark"],
      [7, "are sinners."],
      [8, V8],
    ]),
  );
  const [s, e] = rangeOf(moved, 6, 7);
  const r = locateBlank(moved, blank, { start: s, end: e }, 7);
  assert.equal(r.status, "moved");
  assert.equal(r.prints, true);
  assert.equal(moved.text.slice(r.start, r.end), "mark");
});

test("locateBlank: words deleted from the text, verse still there, gives verse and does not print", () => {
  const { start, end } = at(chapter, "deviation");
  const blank = blankFromOffsets(chapter, start, end, { id: "b" });
  const now = assembleChapter(
    new Map([
      [6, "Completely different sentence entirely."],
      [7, V7],
      [8, V8],
    ]),
  );
  const [s, e] = rangeOf(now, 6, 7);
  const r = locateBlank(now, blank, { start: s, end: e }, 7);
  assert.deepEqual(r, { status: "verse", start: null, end: null, prints: false });
});

test("locateBlank: words deleted and the verse gone gives lost", () => {
  const { start, end } = at(chapter, "deviation");
  const blank = blankFromOffsets(chapter, start, end, { id: "b" });
  // No verse from 6 to 8 is left in the chapter.
  const now = assembleChapter(new Map([[1, "Something else entirely."]]));
  const [s, e] = rangeOf(now, 1, 1);
  const r = locateBlank(now, blank, { start: s, end: e }, 8);
  assert.deepEqual(r, { status: "lost", start: null, end: null, prints: false });
});

test("locateBlank: reworded words with the context surviving is changed and prints", () => {
  const { start, end } = at(chapter, "deviation");
  const blank = blankFromOffsets(chapter, start, end, { id: "b" });
  const now = assembleChapter(
    new Map([
      [6, "Sin is a departure from the way."],
      [7, V7],
      [8, V8],
    ]),
  );
  const [s, e] = rangeOf(now, 6, 7);
  const r = locateBlank(now, blank, { start: s, end: e }, 7);
  assert.equal(r.status, "changed");
  assert.equal(now.text.slice(r.start, r.end), "departure");
  assert.equal(r.prints, true);
});

test("locateBlank: an endVerse before the blank's verse still searches the blank's verse", () => {
  const { start, end } = at(chapter, "deviation");
  const blank = blankFromOffsets(chapter, start, end, { id: "b" });
  const [s, e] = rangeOf(chapter, 6, 6);
  const r = locateBlank(chapter, blank, { start: s, end: e }, 1);
  assert.equal(r.status, "found");
  assert.equal(r.prints, true);
});

/* ── blankWords (SH5-16) ─────────────────────────────────────────────── */

function locatedBlank(hint, hintText) {
  const where = at(chapter, "deviation");
  const blank = { id: "b", hint, ...(hint === "custom" ? { hintText } : {}) };
  return { blank, start: where.start, end: where.end, prints: true };
}

test("blankWords: with no hint, the term's traditional word is the blank's telltale", () => {
  const marks = marksFor(chapter, [{ text: "deviation", id: "hamartia" }]);
  assert.deepEqual(blankWords(locatedBlank("none"), chapter.text, marks, TERMS), { exact: "deviation", telltale: "sin" });
});

test("blankWords: the traditional hint already shows the word, so no telltale", () => {
  const marks = marksFor(chapter, [{ text: "deviation", id: "hamartia" }]);
  assert.deepEqual(blankWords(locatedBlank("traditional"), chapter.text, marks, TERMS), { exact: "deviation" });
});

test("blankWords: a custom hint naming the traditional word drops the telltale, one that doesn't keeps it", () => {
  const marks = marksFor(chapter, [{ text: "deviation", id: "hamartia" }]);
  assert.deepEqual(blankWords(locatedBlank("custom", "the old word was Sin"), chapter.text, marks, TERMS), { exact: "deviation" });
  assert.deepEqual(blankWords(locatedBlank("custom", "what we turn away from"), chapter.text, marks, TERMS), {
    exact: "deviation",
    telltale: "sin",
  });
});

test("blankWords: words under no term mark, or a blank with no place, have no telltale", () => {
  assert.deepEqual(blankWords(locatedBlank("none"), chapter.text, [], TERMS), { exact: "deviation" });
  const marks = marksFor(chapter, [{ text: "deviation", id: "hamartia" }]);
  const lost = { blank: { id: "b", hint: "none" }, start: null, end: null, prints: false };
  assert.deepEqual(blankWords(lost, chapter.text, marks, TERMS), { exact: "" });
});

test("blanksGivenAway: a note naming the telltale gives the blank away; without one it doesn't", () => {
  const withTelltale = { exact: "deviation", telltale: "sin" };
  const without = { exact: "deviation" };
  assert.deepEqual(blanksGivenAway("Traditionally, ‘sin’", [withTelltale, without]), [withTelltale]);
  assert.deepEqual(blanksGivenAway("since the law", [withTelltale]), []);
});

/* ── overlapsBlank ───────────────────────────────────────────────────── */

test("overlapsBlank: half-open overlap, ignoring blanks with no place", () => {
  const located = [
    { start: 10, end: 20 },
    { start: null, end: null },
  ];
  assert.equal(overlapsBlank(located, 15, 18), true);
  assert.equal(overlapsBlank(located, 0, 10), false);
  assert.equal(overlapsBlank(located, 20, 25), false);
  assert.equal(overlapsBlank(located, 19, 25), true);
  assert.equal(overlapsBlank([], 0, 100), false);
});

test("blanksTouching: every blank a span reaches, whole, none for blanks with no place", () => {
  const a = { start: 10, end: 20, blank: { id: "a" } };
  const b = { start: 30, end: 40, blank: { id: "b" } };
  const lost = { start: null, end: null, blank: { id: "c" } };
  const located = [a, b, lost];
  assert.deepEqual(blanksTouching(located, 15, 18), [a]);
  assert.deepEqual(blanksTouching(located, 5, 35), [a, b]);
  assert.deepEqual(blanksTouching(located, 20, 30), []);
  assert.deepEqual(blanksTouching([], 0, 100), []);
});

/* ── blankHint / termForWords ────────────────────────────────────────── */

test("blankHint: a custom hint is the trimmed text", () => {
  assert.equal(blankHint({ hint: "custom", hintText: "  a word  " }, null, [], TERMS), "a word");
});

test("blankHint: a custom hint of only spaces, or none, is null", () => {
  assert.equal(blankHint({ hint: "custom", hintText: "   " }, null, [], TERMS), null);
  assert.equal(blankHint({ hint: "custom" }, null, [], TERMS), null);
});

test("blankHint: traditional reads the term of the overlapping mark, lowercased", () => {
  const marks = marksFor(chapter, [{ text: "deviation", id: "hamartia" }]);
  const where = at(chapter, "deviation");
  assert.equal(blankHint({ hint: "traditional" }, where, marks, TERMS), "traditionally ‘sin’");
});

test("blankHint: traditional with no mark under the words is null", () => {
  const marks = marksFor(chapter, [{ text: "Grace", id: "sarx" }]);
  const where = at(chapter, "deviation");
  assert.equal(blankHint({ hint: "traditional" }, where, marks, TERMS), null);
});

test("blankHint: traditional with the blank's place unknown is null", () => {
  const marks = marksFor(chapter, [{ text: "deviation", id: "hamartia" }]);
  assert.equal(blankHint({ hint: "traditional" }, null, marks, TERMS), null);
  assert.equal(blankHint({ hint: "traditional" }, { start: null, end: null }, marks, TERMS), null);
});

test("blankHint: no hint is null", () => {
  const marks = marksFor(chapter, [{ text: "deviation", id: "hamartia" }]);
  assert.equal(blankHint({ hint: "none" }, at(chapter, "deviation"), marks, TERMS), null);
});

test("termForWords: the first overlapping mark with a traditional wins", () => {
  const marks = marksFor(chapter, [
    { text: "deviation", id: "mystery" }, // no term info
    { text: "from the way", id: "sarx" },
  ]);
  const { start } = at(chapter, "deviation");
  const end = at(chapter, "from the way").end;
  // A page that says nothing of the verse's Greek gives the entry's own word.
  assert.deepEqual(termForWords(start, end, marks, TERMS), { id: "sarx", traditional: "flesh", choices: ["flesh"] });
});

test("termForWords: null when nothing overlaps or terms are missing", () => {
  const marks = marksFor(chapter, [{ text: "Grace", id: "sarx" }]);
  const w = at(chapter, "deviation");
  assert.equal(termForWords(w.start, w.end, marks, TERMS), null);
  assert.equal(termForWords(0, 5, marks, undefined), null);
});

/* ── telltaleStems / blanksGivenAway ─────────────────────────────────── */

test("telltaleStems: short and common words never count", () => {
  const stems = telltaleStems("the that this with from they were");
  assert.equal(stems.size, 0);
  assert.equal(telltaleStems("the cat sat").size, 0);
});

test("telltaleStems: stems related words alike and folds diacritics", () => {
  const a = telltaleStems("Café");
  const b = telltaleStems("cafe");
  assert.deepEqual([...a], [...b]);
  assert.equal(a.size, 1);
  assert.deepEqual([...telltaleStems("deviation")], [...telltaleStems("deviating")]);
});

test("telltaleStems: tolerates null", () => {
  assert.equal(telltaleStems(null).size, 0);
  assert.equal(telltaleStems(undefined).size, 0);
});

test("blanksGivenAway: a note with the blank's stem gives it away", () => {
  const blanks = [{ exact: "deviating" }, { exact: "grace" }];
  assert.deepEqual(blanksGivenAway("People characterized by deviation", blanks), [{ exact: "deviating" }]);
});

test("blanksGivenAway: common and short words never trigger", () => {
  const blanks = [{ exact: "the" }, { exact: "that" }];
  assert.deepEqual(blanksGivenAway("the way that it was", blanks), []);
});

test("blanksGivenAway: folds diacritics when matching", () => {
  assert.deepEqual(blanksGivenAway("A Café nearby", [{ exact: "cafe" }]), [{ exact: "cafe" }]);
});

test("blanksGivenAway: an empty note, or no blanks, gives nothing away", () => {
  assert.deepEqual(blanksGivenAway("", [{ exact: "deviation" }]), []);
  assert.deepEqual(blanksGivenAway("deviation", []), []);
});

test("blanksGivenAway: repeated calls agree, and hand back the caller's own blanks (BA133)", () => {
  const dev = { exact: "deviating" };
  const grace = { exact: "grace" };
  const blanks = [dev, grace];
  const first = blanksGivenAway("People characterized by deviation", blanks);
  const second = blanksGivenAway("People characterized by deviation", blanks);
  assert.deepEqual(first, [dev]);
  assert.deepEqual(second, first);
  assert.equal(first[0], dev);
  assert.equal(second[0], dev);
  assert.equal(blanks.length, 2);
});

test("blanksGivenAway: the cache shares no set with a caller (BA133)", () => {
  const blanks = [{ exact: "deviating" }];
  const note = "people characterized by deviation";
  assert.equal(blanksGivenAway(note, blanks).length, 1);
  // Emptying a set telltaleStems returned must not reach what blanksGivenAway remembers.
  const mine = telltaleStems("deviation");
  assert.ok(mine.size > 0);
  mine.clear();
  assert.equal(blanksGivenAway(note, blanks).length, 1);
  telltaleStems("deviating").clear();
  assert.equal(blanksGivenAway(note, blanks).length, 1);
  assert.equal(telltaleStems("deviation").size, 1);
});

test("blanksGivenAway: a sheet's worth of footnotes against a few thousand blanks stays quick (BA133)", () => {
  const blanks = [];
  for (let i = 0; i < 2900; i++) blanks.push({ exact: `word${i}ing` });
  const real = [{ exact: "deviating" }, { exact: "righteousness" }, { exact: "mercy" }];
  blanks.splice(500, 0, real[0]);
  blanks.splice(1500, 0, real[1]);
  blanks.splice(2500, 0, real[2]);

  const start = performance.now();
  for (let n = 0; n < 23; n++) {
    const got = blanksGivenAway(`Note ${n}: people characterized by deviation and righteous living, not mercy-less`, blanks);
    assert.equal(got.length, 3);
    assert.equal(got[0], real[0]);
    assert.equal(got[1], real[1]);
    assert.equal(got[2], real[2]);
  }
  const elapsed = performance.now() - start;
  // A smoke check against the cost growing as footnotes x blanks stemming, not a benchmark.
  assert.ok(elapsed < 1000, `took ${Math.round(elapsed)} ms`);
});

test("blanksGivenAway: still right after more texts than the cache holds (BA133)", () => {
  const blanks = [{ exact: "deviating" }, { exact: "grace" }];
  for (let i = 0; i < 10500; i++) blanksGivenAway(`filler note number${i}words`, blanks);
  assert.deepEqual(blanksGivenAway("People characterized by deviation", blanks), [blanks[0]]);
  assert.deepEqual(blanksGivenAway("Unmerited grace given", blanks), [blanks[1]]);
  assert.deepEqual(blanksGivenAway("nothing relevant here", blanks), []);
  // And the earliest texts, long since evicted, still answer correctly.
  assert.deepEqual(blanksGivenAway("filler note number0words", [{ exact: "number0words" }]), [{ exact: "number0words" }]);
});

test("blanksGivenAway: a short blank word is given away by the whole word, folded (BA76)", () => {
  for (const [word, note] of [
    ["God", "a note about god and mercy"],
    ["joy", "Rejoicing, or Jöy, here"],
    ["law", "Under the Law, here"],
    ["sin", "the SIN offering"],
    ["Son", "the SON of man"],
  ]) {
    const blank = { exact: word };
    assert.deepEqual(blanksGivenAway(note, [blank]), [blank], `${word} in "${note}"`);
  }
});

test("blanksGivenAway: a short blank word is never given away by a longer word that contains it (BA76)", () => {
  assert.deepEqual(blanksGivenAway("since the business was lawful", [{ exact: "sin" }, { exact: "law" }]), []);
  assert.deepEqual(blanksGivenAway("the person is a reason", [{ exact: "son" }]), []);
  assert.deepEqual(blanksGivenAway("joyful and godly", [{ exact: "joy" }, { exact: "God" }]), []);
});

test("blanksGivenAway: only the blank's content words count, never its function words (BA76)", () => {
  const blank = { exact: "the law" };
  assert.deepEqual(blanksGivenAway("the way of the people", [blank]), []);
  assert.deepEqual(blanksGivenAway("the law of Moses", [blank]), [blank]);
  assert.deepEqual(blanksGivenAway("the way of the people", [{ exact: "of the" }]), []);
  assert.deepEqual(blanksGivenAway("it is not so, but he and we or you do as I", [{ exact: "of the" }, { exact: "is not" }]), []);
});

test("blanksGivenAway: short content words count, apostrophe fragments do not (BA76)", () => {
  for (const w of ["all", "one", "way"]) {
    assert.deepEqual(blanksGivenAway(`note on ${w} here`, [{ exact: w }]), [{ exact: w }], w);
  }
  // "God's" splits into "god" and "s"; a stray "s" in Paul's must not flag it.
  assert.deepEqual(blanksGivenAway("Paul’s letter", [{ exact: "God’s" }]), []);
  assert.deepEqual(blanksGivenAway("God’s letter", [{ exact: "God’s" }]).length, 1);
});

test("blanksGivenAway: long-word stem matching is unchanged by the short-word rule (BA76)", () => {
  const blank = { exact: "deviating" };
  assert.deepEqual(blanksGivenAway("People characterized by deviation", [blank]), [blank]);
  assert.deepEqual(blanksGivenAway("the that this with", [{ exact: "the that" }]), []);
  assert.deepEqual(blanksGivenAway("lawful behavior", [{ exact: "lawful" }]), [{ exact: "lawful" }]);
});

test("telltaleStems: short words still never become stems (BA76)", () => {
  assert.equal(telltaleStems("God joy law sin Son").size, 0);
});

/* ── footnoteKey ─────────────────────────────────────────────────────── */

const notes = [
  { id: "a", verse: 6, text: "Lit. “missing the mark.”" },
  { id: "b", verse: 6, text: "Or “a path.”" },
  { id: "c", verse: 7, text: "Or “a path.”" },
];

test("footnoteKey: verse and full text, no n when the note has no twin", () => {
  assert.deepEqual(footnoteKey(notes, "a"), { verse: 6, footnote: "Lit. “missing the mark.”" });
  // Same text in a different verse is not a twin.
  assert.deepEqual(footnoteKey(notes, "b"), { verse: 6, footnote: "Or “a path.”" });
});

test("footnoteKey: identical notes in one verse get n by position", () => {
  const twins = [
    { id: "x", verse: 3, text: "See also." },
    { id: "y", verse: 3, text: "See also." },
    { id: "z", verse: 3, text: "Other." },
  ];
  assert.deepEqual(footnoteKey(twins, "x"), { verse: 3, footnote: "See also.", n: 1 });
  assert.deepEqual(footnoteKey(twins, "y"), { verse: 3, footnote: "See also.", n: 2 });
  assert.equal("n" in footnoteKey(twins, "z"), false);
});

test("footnoteKey: an unknown id is null", () => {
  assert.equal(footnoteKey(notes, "nope"), null);
});

/* ── footnoteRows ────────────────────────────────────────────────────── */

test("footnoteRows: with no choice a footnote prints, undecided", () => {
  const rows = footnoteRows(notes, ["a", "c"], [], []);
  assert.deepEqual(rows, [
    { id: "a", verse: 6, text: "Lit. “missing the mark.”", print: true, decided: false, givesAway: [] },
    { id: "c", verse: 7, text: "Or “a path.”", print: true, decided: false, givesAway: [] },
  ]);
});

test("footnoteRows: a spoiler footnote defaults to not printing and lists the blank", () => {
  const list = [{ id: "s", verse: 6, text: "People characterized by deviation." }];
  const blank = { exact: "deviating" };
  const [row] = footnoteRows(list, ["s"], [], [blank]);
  assert.equal(row.print, false);
  assert.equal(row.decided, false);
  assert.deepEqual(row.givesAway, [blank]);
});

test("footnoteRows: an explicit choice overrides the default both ways and sets decided", () => {
  const list = [
    { id: "s", verse: 6, text: "People characterized by deviation." },
    { id: "t", verse: 6, text: "Plain note." },
  ];
  const blank = { exact: "deviating" };
  const choices = [
    { verse: 6, footnote: "People characterized by deviation.", print: true },
    { verse: 6, footnote: "Plain note.", print: false },
  ];
  const rows = footnoteRows(list, ["s", "t"], choices, [blank]);
  assert.equal(rows[0].print, true);
  assert.equal(rows[0].decided, true);
  assert.deepEqual(rows[0].givesAway, [blank]); // still reported
  assert.equal(rows[1].print, false);
  assert.equal(rows[1].decided, true);
});

test("footnoteRows: choices match by wording, ignoring quote and dash typography", () => {
  const list = [{ id: "a", verse: 2, text: "He said “yes” – twice." }];
  const choices = [{ verse: 2, footnote: 'He said "yes" - twice.', print: false }];
  const [row] = footnoteRows(list, ["a"], choices, []);
  assert.equal(row.decided, true);
  assert.equal(row.print, false);
});

test("footnoteRows: a choice for another verse does not match", () => {
  const choices = [{ verse: 7, footnote: "Lit. “missing the mark.”", print: false }];
  const [row] = footnoteRows(notes, ["a"], choices, []);
  assert.equal(row.decided, false);
  assert.equal(row.print, true);
});

test("footnoteRows: n tells apart identical notes in one verse", () => {
  const twins = [
    { id: "x", verse: 3, text: "See also." },
    { id: "y", verse: 3, text: "See also." },
  ];
  const choices = [{ verse: 3, footnote: "See also.", n: 2, print: false }];
  const rows = footnoteRows(twins, ["x", "y"], choices, []);
  assert.equal(rows[0].decided, false);
  assert.equal(rows[0].print, true);
  assert.equal(rows[1].decided, true);
  assert.equal(rows[1].print, false);
});

test("footnoteRows: a choice with no n means the first of identical notes", () => {
  const twins = [
    { id: "x", verse: 3, text: "See also." },
    { id: "y", verse: 3, text: "See also." },
  ];
  const choices = [{ verse: 3, footnote: "See also.", print: false }];
  const rows = footnoteRows(twins, ["x", "y"], choices, []);
  assert.equal(rows[0].decided, true);
  assert.equal(rows[1].decided, false);
});

test("footnoteRows: a choice whose footnote has gone is ignored, as is an unknown id", () => {
  const choices = [{ verse: 6, footnote: "A note that no longer exists.", print: false }];
  const rows = footnoteRows(notes, ["a", "nope"], choices, []);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].decided, false);
  assert.equal(rows[0].print, true);
});

test("footnoteRows: tolerates choices being null", () => {
  const rows = footnoteRows(notes, ["a"], null, []);
  assert.equal(rows[0].print, true);
});

/* ── setFootnoteChoices ──────────────────────────────────────────────── */

test("setFootnoteChoices: writes a decision for each footnote given", () => {
  const next = setFootnoteChoices([], notes, ["a", "b"], false);
  assert.deepEqual(next, [
    { verse: 6, footnote: "Lit. “missing the mark.”", print: false },
    { verse: 6, footnote: "Or “a path.”", print: false },
  ]);
});

test("setFootnoteChoices: replaces an existing choice rather than duplicating it", () => {
  const before = [{ verse: 6, footnote: "Lit. “missing the mark.”", print: false }];
  const next = setFootnoteChoices(before, notes, ["a"], true);
  assert.equal(next.length, 1);
  assert.equal(next[0].print, true);
});

test("setFootnoteChoices: replaces by wording, so a typographic variant is not duplicated", () => {
  const list = [{ id: "a", verse: 2, text: "He said “yes” – twice." }];
  const before = [{ verse: 2, footnote: 'He said "yes" - twice.', print: false }];
  const next = setFootnoteChoices(before, list, ["a"], true);
  assert.equal(next.length, 1);
  assert.equal(next[0].print, true);
  assert.equal(next[0].footnote, "He said “yes” – twice.");
});

test("setFootnoteChoices: keeps unrelated choices, and does not mutate its input", () => {
  const other = { verse: 99, footnote: "Gone note.", print: false };
  const before = [other];
  const next = setFootnoteChoices(before, notes, ["a"], true);
  assert.equal(next.length, 2);
  assert.deepEqual(next[0], other);
  assert.equal(before.length, 1);
});

test("setFootnoteChoices: ignores ids that are not footnotes, and a null choices list", () => {
  assert.deepEqual(setFootnoteChoices(null, notes, ["nope"], true), []);
});

test("setFootnoteChoices: twins each get their own choice by n", () => {
  const twins = [
    { id: "x", verse: 3, text: "See also." },
    { id: "y", verse: 3, text: "See also." },
  ];
  const next = setFootnoteChoices([], twins, ["x", "y"], true);
  assert.deepEqual(next, [
    { verse: 3, footnote: "See also.", n: 1, print: true },
    { verse: 3, footnote: "See also.", n: 2, print: true },
  ]);
});

/* ── countWords / htmlToText / commercialShare ───────────────────────── */

test("countWords: counts runs holding a letter or digit", () => {
  assert.equal(countWords("In the beginning"), 3);
  assert.equal(countWords("  spaced   out  "), 2);
  assert.equal(countWords("— – ... 3:16 word"), 2);
  assert.equal(countWords(""), 0);
  assert.equal(countWords(null), 0);
});

test("htmlToText: block tags become spaces so adjacent blocks count as separate words", () => {
  const text = htmlToText("<p>a</p><p>b</p>");
  assert.equal(countWords(text), 2);
  assert.equal(countWords(htmlToText("<h2>One</h2><ul><li>two</li><li>three</li></ul>")), 3);
  assert.equal(countWords(htmlToText("line one<br>line two")), 4);
});

test("htmlToText: inline tags vanish and entities are decoded", () => {
  assert.equal(htmlToText("<p>one <strong>two</strong>three</p>").replace(/\s+/g, " ").trim(), "one twothree");
  assert.equal(htmlToText("a &amp; b &lt;c&gt; &quot;d&quot;&nbsp;e"), 'a & b <c> "d" e');
  assert.equal(htmlToText(null), "");
});

test("htmlToText: &amp;lt; decodes once, not twice", () => {
  assert.equal(htmlToText("&amp;lt;"), "&lt;");
});

test("commercialShare: totals and share", () => {
  assert.deepEqual(commercialShare(30, 70), { lit: 30, own: 70, total: 100, share: 0.3, over: false });
});

test("commercialShare: an empty sheet has a null share and is not over", () => {
  assert.deepEqual(commercialShare(0, 0), { lit: 0, own: 0, total: 0, share: null, over: false });
});

test("commercialShare: over only when strictly above half", () => {
  assert.equal(commercialShare(50, 50).over, false);
  assert.equal(commercialShare(51, 49).over, true);
  assert.equal(commercialShare(10, 0).over, true);
  assert.equal(commercialShare(0, 10).over, false);
});

/* ── commercialFindings (S7's sentences, shared by the License card and E94) ── */

const counts = (lit, own, extra = {}) => ({ ...commercialShare(lit, own), whole: [], notesOff: 0, blanks: 0, ...extra });

test("commercialFindings: an empty sheet says so and is not over", () => {
  assert.deepEqual(commercialFindings(counts(0, 0)), [{ kind: "empty", text: "Nothing on the sheet to count yet.", over: false }]);
});

test("commercialFindings: a share within the terms is one line, not over", () => {
  const [f, ...rest] = commercialFindings(counts(300, 700));
  assert.equal(rest.length, 0);
  assert.deepEqual(f, { kind: "share", pct: 30, over: false, text: "LIT material: 300 of 1,000 words (30%). That’s within the 50% the commercial terms allow." });
});

test("commercialFindings: a share just over half shows a tenth (GF8b-13)", () => {
  const [f] = commercialFindings(counts(126, 124));
  assert.equal(f.pct, 50.4);
  assert.equal(f.over, true);
  assert.equal(f.text, "LIT material: 126 of 250 words (50.4%). The commercial terms allow at most 50%.");
});

test("commercialFindings: a complete book, footnotes off, and blanks are each over, in the card's order", () => {
  const found = commercialFindings(counts(10, 90, { whole: ["philemon"], notesOff: 1, blanks: 2 }));
  assert.deepEqual(found.map((f) => [f.kind, f.over]), [["share", false], ["whole", true], ["notes", true], ["blanks", true]]);
  assert.equal(found[1].text, "These passages quote all of Philemon. The commercial terms don’t cover a complete book of the Bible.");
  assert.equal(found[2].text, "1 footnote in these passages is set not to print. The commercial terms ask that footnotes be kept with the verses they reference.");
  assert.equal(found[3].text, "This sheet leaves 2 blanks. The commercial terms ask that the text be quoted as written; blanks are part of the noncommercial terms.");
});

test("commercialFindings: plural footnotes and a single blank read as such", () => {
  const found = commercialFindings(counts(10, 90, { notesOff: 3, blanks: 1 }));
  assert.match(found[1].text, /^3 footnotes in these passages are set not to print\./);
  assert.match(found[2].text, /^This sheet leaves 1 blank\./);
});

/* ── booksToCheck / completeBooks ────────────────────────────────────── */

test("booksToCheck: a one-chapter book is checked once its chapter is touched", () => {
  assert.deepEqual(booksToCheck([{ bookKey: "philemon", chapter: 1 }]), ["philemon"]);
  assert.deepEqual(
    booksToCheck([
      { bookKey: "philemon", chapter: 1 },
      { bookKey: "jude", chapter: 1 },
    ]),
    ["philemon", "jude"],
  );
});

test("booksToCheck: a multi-chapter book needs every chapter touched", () => {
  const some = [1, 2, 3].map((chapter) => ({ bookKey: "colossians", chapter }));
  assert.deepEqual(booksToCheck(some), []);
  const all = [1, 2, 3, 4, 2].map((chapter) => ({ bookKey: "colossians", chapter }));
  assert.deepEqual(booksToCheck(all), ["colossians"]);
});

test("booksToCheck: an unknown book is never checked", () => {
  assert.deepEqual(booksToCheck([{ bookKey: "notabook", chapter: 1 }]), []);
});

const range = (n) => Array.from({ length: n }, (_, i) => i + 1);

test("completeBooks: a passage covering every verse makes the book complete", () => {
  const passages = [{ bookKey: "philemon", chapter: 1, verse: 1, endVerse: 25 }];
  assert.deepEqual(
    completeBooks(passages, () => range(25)),
    ["philemon"],
  );
});

test("completeBooks: several passages together can cover a chapter", () => {
  const passages = [
    { bookKey: "jude", chapter: 1, verse: 1, endVerse: 10 },
    { bookKey: "jude", chapter: 1, verse: 11, endVerse: 25 },
  ];
  assert.deepEqual(
    completeBooks(passages, () => range(25)),
    ["jude"],
  );
});

test("completeBooks: a passage without endVerse covers just its verse", () => {
  assert.deepEqual(
    completeBooks([{ bookKey: "philemon", chapter: 1, verse: 1 }], () => [1]),
    ["philemon"],
  );
  assert.deepEqual(
    completeBooks([{ bookKey: "philemon", chapter: 1, verse: 1 }], () => [1, 2]),
    [],
  );
});

test("completeBooks: a missing verse means the book is not complete", () => {
  const passages = [{ bookKey: "philemon", chapter: 1, verse: 1, endVerse: 24 }];
  assert.deepEqual(
    completeBooks(passages, () => range(25)),
    [],
  );
});

test("completeBooks: verses unknown (null or empty) keep the book from counting", () => {
  const passages = [{ bookKey: "philemon", chapter: 1, verse: 1, endVerse: 25 }];
  assert.deepEqual(
    completeBooks(passages, () => null),
    [],
  );
  assert.deepEqual(
    completeBooks(passages, () => []),
    [],
  );
});

test("completeBooks: every chapter of a multi-chapter book must be covered", () => {
  const verses = { 1: 3, 2: 2, 3: 2, 4: 2 };
  const full = [1, 2, 3, 4].map((chapter) => ({ bookKey: "colossians", chapter, verse: 1, endVerse: verses[chapter] }));
  assert.deepEqual(
    completeBooks(full, (_b, c) => range(verses[c])),
    ["colossians"],
  );
  const gap = full.map((p) => (p.chapter === 3 ? { ...p, endVerse: 1 } : p));
  assert.deepEqual(
    completeBooks(gap, (_b, c) => range(verses[c])),
    [],
  );
});

test("completeBooks: only the books that are complete are returned", () => {
  const passages = [
    { bookKey: "philemon", chapter: 1, verse: 1, endVerse: 25 },
    { bookKey: "jude", chapter: 1, verse: 1, endVerse: 5 },
  ];
  assert.deepEqual(
    completeBooks(passages, (b) => range(25)),
    ["philemon"],
  );
});

test("traditionalWord: lowercases and drops the glossary's own disambiguator", () => {
  assert.equal(traditionalWord({ traditional: "Good [2]" }), "good");
  assert.equal(traditionalWord({ traditional: "Sin" }), "sin");
  assert.equal(traditionalWord(null), "");
});

test("collectKeyTerms and termForWords print a disambiguated term plainly", () => {
  const terms = { good: { traditional: "Good [2]", greek: "agathos", title: "Beneficial" } };
  const marks = marksFor(chapter, [{ text: "deviation", id: "good" }]);
  const [term] = collectKeyTerms([{ chapter, marks, terms }]);
  assert.equal(term.traditional, "good");
  assert.equal(keyTermLine(term), "deviation, traditionally ‘good,’ agathos");
  assert.equal(termForWords(marks[0].start, marks[0].end, marks, terms).traditional, "good");
});

test("wordSpans lists the words of a passage for the keyboard cursor (DK-1)", async () => {
  const { wordSpans } = await import("../src/lib/desk-sheet-lit.mjs");
  const text = "In the beginning, God’s well-known word.";
  const spans = wordSpans(text, 3, text.length);
  assert.deepEqual(spans.map(([s, e]) => text.slice(s, e)), ["the", "beginning", "God’s", "well-known", "word"]);
  assert.deepEqual(wordSpans(text, 0, 2).map(([s, e]) => text.slice(s, e)), ["In"]);
  assert.deepEqual(wordSpans("", 0, 0), []);
});

// Two wrapped lines of boxes, 100px wide a word, 20px a line, 30px apart:
//   line 0:  w0 [0-100]  w1 [110-210]  w2 [220-320]
//   line 1:  w3 [0-100]  w4 [110-150]
//   line 2:  w5 [0-60]
const box = (left, right, line) => ({ left, right, top: line * 30, bottom: line * 30 + 20 });
const BOXES = [box(0, 100, 0), box(110, 210, 0), box(220, 320, 0), box(0, 100, 1), box(110, 150, 1), box(0, 60, 2)];

test("Up and Down move by line, keeping the column the run began at", async () => {
  const { wordOnLine, wordLines } = await import("../src/lib/desk-sheet-lit.mjs");
  assert.deepEqual(wordLines(BOXES).lines, [[0, 1, 2], [3, 4], [5]]);
  // From w2 (center 270) down: the line below stops at w4, the nearest across.
  assert.equal(wordOnLine(BOXES, 2, 1, 270), 4);
  // Down again with the same goal stays as near as the short line allows.
  assert.equal(wordOnLine(BOXES, 4, 1, 270), 5);
  // Up from w5 with the goal column still 270 returns to w4, then w2.
  assert.equal(wordOnLine(BOXES, 5, -1, 270), 4);
  assert.equal(wordOnLine(BOXES, 4, -1, 270), 2);
  // A word inside the goal column wins over a nearer edge.
  assert.equal(wordOnLine(BOXES, 1, 1, 50), 3);
  // Past the first or last line: the first or last word.
  assert.equal(wordOnLine(BOXES, 1, -1, 160), 0);
  assert.equal(wordOnLine(BOXES, 5, 1, 30), 5);
  // With no layout it steps a word at a time, within the list.
  assert.equal(wordOnLine([null, null, null], 1, 1, 0), 2);
  assert.equal(wordOnLine([null, null, null], 2, 1, 0), 2);
});

test("wordAtPoint finds the word under the pointer, else the nearest", async () => {
  const { wordAtPoint } = await import("../src/lib/desk-sheet-lit.mjs");
  assert.equal(wordAtPoint(BOXES, 150, 10), 1);
  // In the gap between lines 0 and 1 (y 21), the nearer line, line 0.
  assert.equal(wordAtPoint(BOXES, 150, 21), 1);
  assert.equal(wordAtPoint(BOXES, 105, 40), 3);
  // Right of the last word on a line is that line's last word; below everything, the last line.
  assert.equal(wordAtPoint(BOXES, 900, 40), 4);
  assert.equal(wordAtPoint(BOXES, 10, 500), 5);
  assert.equal(wordAtPoint([], 1, 1), null);
});

test("wordAtPoint's reach: a click far from every word is no word's", async () => {
  const { wordAtPoint } = await import("../src/lib/desk-sheet-lit.mjs");
  // Within reach: on a word, in the space between two, in the gap between lines.
  assert.equal(wordAtPoint(BOXES, 150, 10, 10), 1);
  assert.equal(wordAtPoint(BOXES, 105, 10, 10), 0);
  assert.equal(wordAtPoint(BOXES, 150, 24, 10), 1);
  assert.equal(wordAtPoint(BOXES, 158, 40, 10), 4);
  // Out of reach: the empty end of a short line, and under the last line.
  assert.equal(wordAtPoint(BOXES, 900, 40, 10), null);
  assert.equal(wordAtPoint(BOXES, 161, 40, 10), null);
  assert.equal(wordAtPoint(BOXES, 10, 500, 10), null);
  assert.equal(wordAtPoint(BOXES, 10, 89, 10), 5);
  assert.equal(wordAtPoint(BOXES, 10, 91, 10), null);
});

test("wordsTouching turns a chosen run of text into the cursor's words", async () => {
  const { wordSpans, wordsTouching } = await import("../src/lib/desk-sheet-lit.mjs");
  const text = "the quick brown fox";
  const list = wordSpans(text, 0, text.length);
  assert.deepEqual(wordsTouching(list, 4, 9), [1, 1]);
  assert.deepEqual(wordsTouching(list, 6, 12), [1, 2]);
  assert.deepEqual(wordsTouching(list, 0, text.length), [0, 3]);
  assert.equal(wordsTouching(list, 3, 4), null);
});

/* ── groupBlanks / verseLabel / termBlanksLeft (SH5-9, SH5-17) ──────── */

// Four blanks of "sin" (marks 0-3, 10-13, 30-33, 50-53) and a phrase blank.
const GMARKS = [
  { start: 0, end: 3, id: "hamartia", v: 1 },
  { start: 10, end: 13, id: "hamartia", v: 1 },
  { start: 30, end: 33, id: "hamartia", v: 2 },
  { start: 50, end: 53, id: "hamartia", v: 3 },
  { start: 20, end: 25, id: "sarx", v: 1 },
];
const loc = (id, start, end, verse, extra = {}) => ({
  blank: { id, verse, hint: "traditional", ...(extra.blank ?? {}) },
  start,
  end,
  prints: extra.prints ?? true,
  status: extra.status ?? "found",
});

test("groupBlanks: a term's blanks share one row, in order of first occurrence", () => {
  const located = [
    loc("p", 40, 45, 2), // a phrase with no term
    loc("s3", 50, 53, 3),
    loc("s1", 0, 3, 1),
    loc("f", 20, 25, 1),
    loc("s2", 10, 13, 1),
    loc("s4", 30, 33, 2),
  ];
  const groups = groupBlanks(located, GMARKS, TERMS);
  assert.deepEqual(groups.map((g) => g.key), ["term-hamartia", "term-sarx", "blank-p"]);
  assert.deepEqual(groups[0].blanks.map((b) => b.blank.id), ["s1", "s2", "s4", "s3"]);
  assert.deepEqual(groups[0].verses, [1, 2, 3]);
  assert.equal(groups[0].termId, "hamartia");
  assert.equal(groups[2].termId, null);
});

test("groupBlanks: blanks with no term keep a row each", () => {
  const groups = groupBlanks([loc("a", 60, 63, 4), loc("b", 70, 73, 4)], GMARKS, TERMS);
  assert.deepEqual(groups.map((g) => g.key), ["blank-a", "blank-b"]);
});

test("groupBlanks: a blank that no longer prints, or whose words changed, keeps its own row", () => {
  const located = [
    loc("s1", 0, 3, 1),
    loc("gone", null, null, 1, { prints: false }),
    loc("chg", 10, 13, 1, { status: "changed" }),
    loc("s2", 30, 33, 2),
  ];
  const groups = groupBlanks(located, GMARKS, TERMS);
  assert.deepEqual(groups.map((g) => g.key), ["term-hamartia", "blank-chg", "blank-gone"]);
  assert.deepEqual(groups[0].blanks.map((b) => b.blank.id), ["s1", "s2"]);
});

test("groupBlanks: the row's hint is the blanks' own when they agree, mixed when they do not", () => {
  const same = groupBlanks([loc("a", 0, 3, 1), loc("b", 10, 13, 1)], GMARKS, TERMS);
  assert.equal(same[0].hint, "traditional");
  assert.equal(same[0].hintText, "");
  const custom = { blank: { hint: "custom", hintText: "missing the mark" } };
  const agree = groupBlanks([loc("a", 0, 3, 1, custom), loc("b", 10, 13, 1, custom)], GMARKS, TERMS);
  assert.equal(agree[0].hint, "custom");
  assert.equal(agree[0].hintText, "missing the mark");
  const differ = groupBlanks([loc("a", 0, 3, 1, custom), loc("b", 10, 13, 1, { blank: { hint: "none" } })], GMARKS, TERMS);
  assert.equal(differ[0].hint, "mixed");
  const texts = groupBlanks(
    [loc("a", 0, 3, 1, custom), loc("b", 10, 13, 1, { blank: { hint: "custom", hintText: "other" } })],
    GMARKS,
    TERMS,
  );
  assert.equal(texts[0].hint, "mixed");
  assert.equal(texts[0].hintText, "");
});

test("groupBlanks: no blanks gives no rows, and the input is not reordered", () => {
  assert.deepEqual(groupBlanks([], GMARKS, TERMS), []);
  const located = [loc("b", 10, 13, 1), loc("a", 0, 3, 1)];
  groupBlanks(located, GMARKS, TERMS);
  assert.deepEqual(located.map((b) => b.blank.id), ["b", "a"]);
});

test("verseLabel: one verse, several, and runs", () => {
  assert.equal(verseLabel([2]), "v. 2");
  assert.equal(verseLabel([3, 2, 2]), "vv. 2, 3");
  assert.equal(verseLabel([1, 2, 3, 4, 7]), "vv. 1–4, 7");
  assert.equal(verseLabel([1, 3, 5]), "vv. 1, 3, 5");
});

test("termBlanksLeft: counts the term's other printing blanks", () => {
  const located = [loc("s1", 0, 3, 1), loc("s2", 10, 13, 1), loc("s3", 30, 33, 2), loc("gone", null, null, 1, { prints: false })];
  assert.equal(termBlanksLeft(located, GMARKS, TERMS, "hamartia", ["s1"]), 2);
  assert.equal(termBlanksLeft(located, GMARKS, TERMS, "hamartia", ["s1", "s2", "s3"]), 0);
  assert.equal(termBlanksLeft(located, GMARKS, TERMS, null, ["s1"]), 0);
});

/* ── E85: each word of a term's family has its own traditional word ──── */

// One entry governs a family of Greek words, each with its own pair in
// `words`, and a mark says which of them its verse holds (`w`, indexes into
// `words`): what the page's #term-lens-data carries (term-words.mjs).
const FAMILY = {
  trust: {
    traditional: "Faith",
    greek: "pistis",
    title: "Trust",
    lemmas: ["πίστις", "πιστός", "πιστεύω"],
    words: [["faith", "pistis"], ["faithful", "pistos"], ["believe", "pisteuo"]],
  },
  sin: {
    traditional: "Sin",
    greek: "hamartia",
    title: "Deviation",
    lemmas: ["ἁμαρτία", "ἁμαρτάνω", "ἁμαρτωλός"],
    words: [["sin", "hamartia"], ["sin", "hamartano"], ["sinner", "hamartolos"]],
  },
};
const famChapter = assembleChapter(
  new Map([
    [1, "Their trust was counted to them."],
    [2, "Whoever trusted was kept."],
    [3, "The one who trusts has confidence."],
    [4, "Those deviating keep on straying."],
  ]),
);
/** A mark on `text` in the family chapter, with the family words its verse holds. */
const fam = (text, id, w) => ({ ...at(famChapter, text), id, ...(w ? { w } : {}) });
/** A printing blank on `text` there. */
const famBlank = (id, text, verse, blank = {}) => ({
  blank: { id, verse, hint: "traditional", ...blank },
  ...at(famChapter, text),
  prints: true,
  status: "found",
});

test("termMarkOffsets: a mark's family words come along, and only where the page gives them (E85)", () => {
  const ch = assembleChapter(new Map([[1, "Whoever trusted kept trust."]]));
  const data = {
    marks: [
      { v: 1, text: "trusted", k: 0, id: "trust", w: [2] },
      { v: 1, text: "trust", k: 1, id: "trust" },
    ],
  };
  const marks = termMarkOffsets(ch, data);
  assert.deepEqual(marks.map((m) => ch.text.slice(m.start, m.end)), ["trusted", "trust"]);
  assert.deepEqual(marks[0].w, [2]);
  assert.equal("w" in marks[1], false);
});

test("termForWords: the traditional word is the Greek word's own, not the entry's (E85)", () => {
  const marks = [fam("trust", "trust", [0]), fam("trusted", "trust", [2])];
  const noun = at(famChapter, "trust");
  const verb = at(famChapter, "trusted");
  assert.deepEqual(termForWords(noun.start, noun.end, marks, FAMILY), { id: "trust", traditional: "faith", choices: ["faith"] });
  assert.deepEqual(termForWords(verb.start, verb.end, marks, FAMILY), { id: "trust", traditional: "believe", choices: ["believe"] });
});

test("termForWords: family words sharing a traditional word leave no choice; ones that differ leave it open (E85)", () => {
  const marks = [fam("deviating", "sin", [0, 1]), fam("straying", "sin", [1, 2])];
  const same = at(famChapter, "deviating");
  const differ = at(famChapter, "straying");
  assert.deepEqual(termForWords(same.start, same.end, marks, FAMILY), { id: "sin", traditional: "sin", choices: ["sin"] });
  assert.deepEqual(termForWords(differ.start, differ.end, marks, FAMILY), { id: "sin", traditional: null, choices: ["sin", "sinner"] });
});

test("blankHint: the traditional hint is the blank's own word, and nothing where the verse leaves a choice (E85)", () => {
  const marks = [fam("trusted", "trust", [2]), fam("trusts", "trust", [0, 2])];
  const hint = { hint: "traditional" };
  assert.equal(blankHint(hint, at(famChapter, "trusted"), marks, FAMILY), "traditionally ‘believe’");
  assert.equal(blankHint(hint, at(famChapter, "trusts"), marks, FAMILY), null);
  // The word a leader picks there is kept as their own hint.
  assert.equal(
    blankHint({ hint: "custom", hintText: "traditionally ‘believe’" }, at(famChapter, "trusts"), marks, FAMILY),
    "traditionally ‘believe’",
  );
});

test("groupBlanks: a term's blanks on different words of its family get a row each (E85)", () => {
  const marks = [
    fam("trust", "trust", [0]),
    fam("trusted", "trust", [2]),
    fam("trusts", "trust", [0, 2]),
    fam("confidence", "trust", [0, 2]),
  ];
  const located = [
    famBlank("d", "confidence", 3),
    famBlank("a", "trust", 1),
    famBlank("c", "trusts", 3),
    famBlank("b", "trusted", 2),
  ];
  const groups = groupBlanks(located, marks, FAMILY);
  // The entry's own word keeps the plain key; another word is named in it. A
  // choice still to make is each blank's own: "trusts" and "confidence" are
  // in one verse and may render different words of the family.
  assert.deepEqual(groups.map((g) => g.key), ["term-trust", "term-trust-believe", "blank-c", "blank-d"]);
  assert.deepEqual(groups.map((g) => g.termId), ["trust", "trust", "trust", "trust"]);
  assert.deepEqual(groups.map((g) => g.traditional), ["faith", "believe", null, null]);
  assert.deepEqual(groups.map((g) => g.choices), [["faith"], ["believe"], ["faith", "believe"], ["faith", "believe"]]);
  assert.deepEqual(groups.map((g) => g.blanks.map((b) => b.blank.id)), [["a"], ["b"], ["c"], ["d"]]);
});

test("groupBlanks: blanks that share another word of the family share its row (E85)", () => {
  const ch = assembleChapter(new Map([[1, "She trusted and he trusted too."]]));
  const first = at(ch, "trusted", 0);
  const second = at(ch, "trusted", 1);
  const marks = [{ ...first, id: "trust", w: [2] }, { ...second, id: "trust", w: [2] }];
  const blank = (id, where) => ({ blank: { id, verse: 1, hint: "traditional" }, ...where, prints: true, status: "found" });
  const groups = groupBlanks([blank("a", first), blank("b", second)], marks, FAMILY);
  assert.deepEqual(groups.map((g) => [g.key, g.traditional, g.blanks.length]), [["term-trust-believe", "believe", 2]]);
});

test("groupBlanks: a blank under no term has no word and no choices (E85)", () => {
  const groups = groupBlanks([famBlank("x", "counted", 1, { hint: "none" })], [], FAMILY);
  assert.deepEqual(groups.map((g) => [g.key, g.termId, g.traditional, g.choices]), [["blank-x", null, null, []]]);
});

test("blankWords: the word a traditional hint shows, and the one no hint hides, is the blank's own (E85)", () => {
  const marks = [fam("trusted", "trust", [2])];
  assert.deepEqual(blankWords(famBlank("b", "trusted", 2), famChapter.text, marks, FAMILY), { exact: "trusted" });
  // With no hint, its entry's own word tells as well: the glossary and most
  // notes name the whole family by it.
  assert.deepEqual(blankWords(famBlank("b", "trusted", 2, { hint: "none" }), famChapter.text, marks, FAMILY), {
    exact: "trusted",
    telltale: "believe",
    also: "faith",
  });
});

test("blankWords: the entry's own word is added only where it is not the blank's, and a hint naming it drops it (E85)", () => {
  const marks = [fam("trust", "trust", [0]), fam("trusted", "trust", [2])];
  // The blank's own word is the entry's: nothing to add.
  assert.deepEqual(blankWords(famBlank("a", "trust", 1, { hint: "none" }), famChapter.text, marks, FAMILY), {
    exact: "trust",
    telltale: "faith",
  });
  // A leader's hint naming the entry's word shows it, and hides the blank's own still.
  const entryNamed = famBlank("b", "trusted", 2, { hint: "custom", hintText: "a word about faith" });
  assert.deepEqual(blankWords(entryNamed, famChapter.text, marks, FAMILY), { exact: "trusted", telltale: "believe" });
  // One naming the blank's own word says as much as a traditional hint.
  const ownNamed = famBlank("b", "trusted", 2, { hint: "custom", hintText: "often “believed”" });
  assert.deepEqual(blankWords(ownNamed, famChapter.text, marks, FAMILY), { exact: "trusted" });
  // One naming neither hides both.
  const neither = famBlank("b", "trusted", 2, { hint: "custom", hintText: "relied on" });
  assert.deepEqual(blankWords(neither, famChapter.text, marks, FAMILY), { exact: "trusted", telltale: "believe", also: "faith" });
});

test("blankWords: a name's capital never makes the entry's word look like another (E85)", () => {
  const ch = assembleChapter(new Map([[1, "Then the Adversary left."]]));
  const terms = { adversary: { traditional: "Satan", greek: "Satanas", words: [["Satan", "Satanas"]] } };
  const where = at(ch, "the Adversary");
  const marks = [{ ...where, id: "adversary", w: [0] }];
  const blank = { blank: { id: "b", verse: 1, hint: "none" }, ...where, prints: true, status: "found" };
  assert.deepEqual(blankWords(blank, ch.text, marks, terms), { exact: "the Adversary", telltale: "Satan" });
  // And its row keeps the plain key, being the entry's own word.
  const groups = groupBlanks([blank], marks, terms);
  assert.deepEqual(groups.map((g) => [g.key, g.traditional]), [["term-adversary", "Satan"]]);
});

test("blanksGivenAway: the entry's own word gives a blank away as its own traditional word does (E85)", () => {
  const blank = { exact: "trusted", telltale: "believe", also: "faith" };
  assert.deepEqual(blanksGivenAway("Traditionally, ‘believed’", [blank]), [blank]);
  assert.deepEqual(blanksGivenAway("See the glossary entry for “faith”", [blank]), [blank]);
  assert.deepEqual(blanksGivenAway("Or ‘relied on’", [blank]), []);
});

test("blanksGivenAway: a phrase tells by its own word, never by the small word that carries it (E85)", () => {
  const mercy = { exact: "shows compassion", telltale: "have mercy" };
  assert.deepEqual(blanksGivenAway("Traditionally, ‘mercy’", [mercy]), [mercy]);
  assert.deepEqual(blanksGivenAway("Or ‘is merciful’", [mercy]), [mercy]);
  assert.deepEqual(blanksGivenAway("Those who have nothing", [mercy]), []);
  const peace = { exact: "make peace", telltale: "make atonement/be merciful" };
  assert.deepEqual(blanksGivenAway("Or ‘atonement’", [peace]), [peace]);
  assert.deepEqual(blanksGivenAway("Or ‘merciful to me’", [peace]), [peace]);
  // "Makes" names nothing of "make atonement": it would flag every note that says so.
  assert.deepEqual(blanksGivenAway("God makes all things new", [{ exact: "reconciles", telltale: "make atonement/be merciful" }]), []);
  const others = [
    { exact: "exploits", telltale: "commit sexual immorality" },
    { exact: "reveres", telltale: "worship/show godliness" },
    { exact: "celebrate", telltale: "call blessed" },
  ];
  assert.deepEqual(blanksGivenAway("They commit to showing up when called", others), []);
  assert.deepEqual(blanksGivenAway("Or ‘blessed’", others), [others[2]]);
  assert.deepEqual(blanksGivenAway("Or ‘godliness’", others), [others[1]]);
  assert.deepEqual(blanksGivenAway("Often ‘immorality’", others), [others[0]]);
});

test("blanksGivenAway: a common word counts where a note quotes it, never in passing (E85)", () => {
  const just = { exact: "just" };
  const justness = { exact: "justness" };
  // 255 notes say "just" in passing; "just" is also one of the LIT's renderings.
  assert.deepEqual(blanksGivenAway("It’s not just about one person, just as the prophets said", [just, justness]), []);
  assert.deepEqual(blanksGivenAway("Or ‘just.’ Traditionally, ‘righteous.’", [just, justness]), [just, justness]);
  assert.deepEqual(blanksGivenAway("Or ‘is just’ or ‘promotes justice’", [just]), [just]);
  assert.deepEqual(blanksGivenAway("Literally, ‘does/makes justness’", [just]), [just]);
  assert.deepEqual(blanksGivenAway("Literally something like “our being-calculated-as-just”", [just]), [just]);
  // Double marks, and a quotation inside one.
  assert.deepEqual(blanksGivenAway("often paired with “just”", [justness]), [justness]);
  assert.deepEqual(blanksGivenAway("“He said, ‘just’”", [just]), [just]);
  // An apostrophe inside a word does not end the quotation.
  assert.deepEqual(blanksGivenAway("Or ‘God’s just one’", [just]), [just]);
});

test("blanksGivenAway: a blank of common words is told on whole, and a carrying word tells nothing (E85)", () => {
  const being = { exact: "very being" };
  assert.deepEqual(blanksGivenAway("here as ‘very being’", [being]), [being]);
  assert.deepEqual(blanksGivenAway("A better single word might be ‘being.’", [being]), [being]);
  assert.deepEqual(blanksGivenAway("Or ‘being made right’", [being]), []);
  assert.deepEqual(blanksGivenAway("their very being was at stake", [being]), []);
  // A quoted common word that only carries a blank's telling word names nothing of it.
  assert.deepEqual(blanksGivenAway("Or ‘in’ or ‘with’", [{ exact: "cooperate with" }]), []);
  assert.deepEqual(blanksGivenAway("all instances of ‘you’ and ‘your’ are singular", [{ exact: "transformation of your mind" }]), []);
  assert.deepEqual(blanksGivenAway("Or ‘their own’", [{ exact: "their faithfulness" }]), []);
  assert.deepEqual(blanksGivenAway("Or ‘being’", [{ exact: "well-being" }]), []);
  // Nothing but grammatical words in the marks matches nothing.
  assert.deepEqual(blanksGivenAway("the verb ‘to be’", [being, { exact: "just" }, { exact: "is" }]), []);
});

test("flaggedWord: the flag names the blank's own traditional word, or its entry's where that is what the note names (E85)", () => {
  const blank = { exact: "trusted", telltale: "believe", also: "faith" };
  assert.deepEqual(flaggedWord("Traditionally, ‘believed’", blank), { word: "believe", entry: false });
  assert.deepEqual(flaggedWord("See the glossary entry for “faith”", blank), { word: "faith", entry: true });
  // A note naming both, or the blank's own words, is the blank's own word's.
  assert.deepEqual(flaggedWord("‘Believe’ and ‘faith’ are one word in Greek", blank), { word: "believe", entry: false });
  assert.deepEqual(flaggedWord("They trusted and held to their faith", blank), { word: "believe", entry: false });
  // No entry word beside it: the telltale, whole, as before.
  assert.deepEqual(flaggedWord("Or ‘in faith’", { exact: "trusts", telltale: "faith / believe" }), { word: "faith / believe", entry: false });
  // A blank with no traditional word to hide names none.
  assert.equal(flaggedWord("deviation", { exact: "deviation" }), null);
  assert.equal(flaggedWord("deviation", null), null);
});

test("hintIsAnswer: a traditional word that is the blanked word itself would print the answer (E85)", () => {
  assert.equal(hintIsAnswer("faithful", "faithful"), true);
  assert.equal(hintIsAnswer("demon", "Demon"), true);
  assert.equal(hintIsAnswer("Satan", "satan"), true);
  // Either side of a slashed word is the word.
  assert.equal(hintIsAnswer("forgive/leave", "leave"), true);
  assert.equal(hintIsAnswer("forgive/leave", "let go"), false);
  // Only the word itself: another form of it is what a hint is for.
  assert.equal(hintIsAnswer("faith", "faithfulness"), false);
  assert.equal(hintIsAnswer("demon", "demons"), false);
  assert.equal(hintIsAnswer("heaven", "the heavens"), false);
  assert.equal(hintIsAnswer("believe", "trusted"), false);
  assert.equal(hintIsAnswer(null, "trusted"), false);
  assert.equal(hintIsAnswer("faith", ""), false);
});

test("startingHint: a new key-term blank starts with its traditional word, unless there is none to give or it is the answer (E85)", () => {
  assert.equal(startingHint("trusted", { id: "trust", traditional: "believe", choices: ["believe"] }), "traditional");
  // The LIT keeps the traditional word: the hint would be the answer.
  assert.equal(startingHint("faithful", { id: "trust", traditional: "faithful", choices: ["faithful"] }), "none");
  assert.equal(startingHint("Faithful", { id: "trust", traditional: "faithful", choices: ["faithful"] }), "none");
  // A selection that takes in more than the word is not that word.
  assert.equal(startingHint("faithful God", { id: "trust", traditional: "faithful", choices: ["faithful"] }), "traditional");
  // A verse that leaves the word in doubt, and words under no term.
  assert.equal(startingHint("trusts", { id: "trust", traditional: null, choices: ["faith", "believe"] }), "none");
  assert.equal(startingHint("counted", null), "none");
});

test("pickedChoice: a pick stored as the leader's own hint is read back as the word picked (E85)", () => {
  const open = { id: "trust", traditional: null, choices: ["faith", "believe"] };
  assert.equal(pickedChoice({ hint: "custom", hintText: "traditionally ‘believe’" }, open), "believe");
  assert.equal(pickedChoice({ hint: "custom", hintText: "  traditionally ‘faith’ " }, open), "faith");
  // A pick stored before the word took its quotes reads the same (E294).
  assert.equal(pickedChoice({ hint: "custom", hintText: "traditionally believe" }, open), "believe");
  // The leader's own words, however near, are their own hint.
  assert.equal(pickedChoice({ hint: "custom", hintText: "traditionally ‘believed’" }, open), null);
  assert.equal(pickedChoice({ hint: "custom", hintText: "believe" }, open), null);
  assert.equal(pickedChoice({ hint: "custom" }, open), null);
  // Only a custom hint holds a pick, and only where there is a choice to make.
  assert.equal(pickedChoice({ hint: "traditional" }, open), null);
  assert.equal(pickedChoice({ hint: "none", hintText: "traditionally ‘believe’" }, open), null);
  const settled = { id: "trust", traditional: "believe", choices: ["believe"] };
  assert.equal(pickedChoice({ hint: "custom", hintText: "traditionally ‘believe’" }, settled), null);
  assert.equal(pickedChoice({ hint: "custom", hintText: "traditionally ‘believe’" }, null), null);
  assert.equal(pickedChoice(null, open), null);
  // A name's capital is part of the word picked.
  const names = { id: "hell", traditional: null, choices: ["Gehenna/hell", "hell/Hades"] };
  assert.equal(pickedChoice({ hint: "custom", hintText: "traditionally ‘hell/Hades’" }, names), "hell/Hades");
});

test("blankWords: with a choice still to make, any of the family's words tells, traditional hint or not (E85)", () => {
  const marks = [fam("trusts", "trust", [0, 2])];
  const none = blankWords(famBlank("b", "trusts", 3, { hint: "none" }), famChapter.text, marks, FAMILY);
  assert.deepEqual(none, { exact: "trusts", telltale: "faith / believe" });
  // A traditional hint prints nothing there, so it hides neither word.
  assert.deepEqual(blankWords(famBlank("b", "trusts", 3), famChapter.text, marks, FAMILY), none);
  // A leader's hint naming one of them says as much.
  const picked = famBlank("b", "trusts", 3, { hint: "custom", hintText: "traditionally ‘believe’" });
  assert.deepEqual(blankWords(picked, famChapter.text, marks, FAMILY), { exact: "trusts" });
  const older = famBlank("b", "trusts", 3, { hint: "custom", hintText: "traditionally believe" });
  assert.deepEqual(blankWords(older, famChapter.text, marks, FAMILY), { exact: "trusts" });
  // Either word in a note gives the blank away; another word doesn't.
  assert.deepEqual(blanksGivenAway("Traditionally, ‘believes’", [none]), [none]);
  assert.deepEqual(blanksGivenAway("Or ‘in faith’", [none]), [none]);
  assert.deepEqual(blanksGivenAway("Or ‘relies on’", [none]), []);
});

test("collectKeyTerms: the traditional word and the Greek are those of the words the passages hold (E85)", () => {
  const passage = (marks) => ({ chapter: famChapter, terms: FAMILY, marks });
  // Only the verb: its own pair, not the entry's "faith" and "pistis".
  const verb = collectKeyTerms([passage([fam("trusted", "trust", [2])])]);
  assert.equal(keyTermLine(verb[0]), "trusted, traditionally ‘believe,’ pisteuo");
  // Both: each once, in order of first use.
  const both = collectKeyTerms([passage([fam("trust", "trust", [0]), fam("trusted", "trust", [2])])]);
  assert.equal(keyTermLine(both[0]), "trust / trusted, traditionally ‘faith’ / ‘believe,’ pistis / pisteuo");
  // A verse holding two words of the family adds both: the box lists the
  // term's words, and need not say which rendering goes with which.
  const two = collectKeyTerms([passage([fam("trusts", "trust", [0, 2])])]);
  assert.equal(keyTermLine(two[0]), "trusts, traditionally ‘faith’ / ‘believe,’ pistis / pisteuo");
  const mixed = collectKeyTerms([passage([fam("trusted", "trust", [2]), fam("trusts", "trust", [0, 2])])]);
  assert.equal(keyTermLine(mixed[0]), "trusted / trusts, traditionally ‘believe’ / ‘faith,’ pisteuo / pistis");
  // Two family words with one traditional word: the word once, both spellings.
  const half = collectKeyTerms([passage([fam("deviating", "sin", [0, 1])])]);
  assert.equal(keyTermLine(half[0]), "deviating, traditionally ‘sin,’ hamartia / hamartano");
  // Marks that say nothing of their verses keep the entry's own words.
  const silent = collectKeyTerms([passage([fam("trusts", "trust")])]);
  assert.equal(keyTermLine(silent[0]), "trusts, traditionally ‘faith,’ pistis");
});
