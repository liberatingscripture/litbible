// test/desk-copy-constants.test.js
//
// Copy that states a limit in words must agree with the constant that
// enforces it (Audit 2, CP-16). Where a sentence is typed beside its constant
// (help.astro, awaiting Audit 3's CP3-6), the test checks the typed number. Where
// a sentence is built from its constant (Audit 3, CP3-2, 3, 5, 7), the test
// checks that it reads the constant, so a changed limit can't leave it stale.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { TRASH_DAYS } from "../src/lib/desk-records.mjs";
import { DESK_TOUR_STEPS, REMIND_AFTER_DAYS } from "../src/lib/desk-first-use.mjs";
import { MAX_TERMS } from "../src/lib/greek-query.mjs";
import { MAX_FOLLOWING } from "../src/lib/desk-bookmarks.mjs";
import { MAX_PANES } from "../src/lib/desk-study.mjs";
import { FOLLOW_LIMIT_REACHED } from "../src/lib/desk-bookmark-change.mjs";
import { numberWord } from "../src/lib/desk-wording.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

const WORDS = { 1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven" };

// The Trash's lines stay on My Notebook; Delete in bulk's moved to All
// settings in Featherboa's Phase 4 (its lede and "Empty the trash now").
for (const [page, file, least] of [
  ["the Trash lede (the notebook page and Study’s Trash pane)", "src/scripts/desk/trash-list.js", 2],
  ["All settings", "src/scripts/desk/settings-page.js", 2],
]) {
  test(`${page} builds the trash's days from TRASH_DAYS (CP3-7)`, () => {
    const src = read(file);
    assert.match(src, /import \{ TRASH_DAYS \} from "\.\.\/\.\.\/lib\/desk-records\.mjs"/);
    const code = src.split("\n").filter((line) => !line.trimStart().startsWith("//")).join("\n");
    assert.doesNotMatch(code, /\b\d+ days\b/, "no typed number of days in the code");
    assert.ok(src.match(/\$\{TRASH_DAYS\} days/g).length >= least, "every trash sentence reads TRASH_DAYS");
  });
}

test("the help page reads the trash's days from TRASH_DAYS (CP3-6)", () => {
  const src = read("src/pages/study/help.astro");
  assert.match(src, /import \{ TRASH_DAYS \} from "\.\.\/\.\.\/lib\/desk-records\.mjs"/);
  assert.ok(src.match(/\{TRASH_DAYS\} days/g).length >= 2, "both trash sentences read TRASH_DAYS");
  assert.doesNotMatch(src, /\b\d+ days\b/, "no typed number of days");
});

test("the backup's \"a week\" is REMIND_AFTER_DAYS", () => {
  assert.equal(REMIND_AFTER_DAYS, 7);
  // The first-time card that said so went in Featherboa's Phase 5; the help
  // page says when the Notebook's foot line calls a backup due.
  assert.match(read("src/pages/study/help.astro"), /A week after your last\s+backup, or, if you have never made one, a week after your\s+oldest note or mark/);
});

test("the Greek command line's \"Up to four words\" is MAX_TERMS", () => {
  const m = read("src/lib/greek-query.mjs").match(/Up to (\w+) words/);
  assert.ok(m, "the comma command names its limit");
  assert.equal(m[1], WORDS[MAX_TERMS]);
});

test("copy that reads MAX_FOLLOWING does so, not a typed number", () => {
  assert.ok(MAX_FOLLOWING >= 1);
  assert.match(read("src/pages/study/help.astro"), /\{MAX_FOLLOWING\}/);
  assert.match(read("src/scripts/desk/trash-list.js"), /\$\{MAX_FOLLOWING\}/);
});

test("numberWord spells 1 to 10, capitalized when asked, and writes anything else in figures", () => {
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    assert.match(numberWord(n), /^[a-z]+$/);
  }
  assert.equal(numberWord(6), "six");
  assert.equal(numberWord(6, { capital: true }), "Six");
  assert.equal(numberWord(4, { capital: true }), "Four");
  assert.equal(numberWord(11), "11");
  assert.equal(numberWord(0), "0");
  assert.equal(numberWord(2.5), "2.5");
});

test("the bookmark limit's sentences are built from MAX_FOLLOWING (CP3-2, CP3-3)", () => {
  assert.equal(
    FOLLOW_LIMIT_REACHED,
    `${numberWord(MAX_FOLLOWING, { capital: true })} of your bookmarks already move as you read. Turn that off on one of them first.`,
  );
  const form = read("src/scripts/desk/bookmark-form.js");
  assert.match(form, /numberWord\(MAX_FOLLOWING, \{ capital: true \}\)/);
  assert.match(form, /Up to \$\{numberWord\(MAX_FOLLOWING\)\} of your bookmarks can move\./);
  for (const file of ["src/lib/desk-bookmark-change.mjs", "src/scripts/desk/bookmark-form.js"]) {
    assert.doesNotMatch(read(file), /Six of your|Up to six of your/, `${file} types no number`);
  }
});

// Add pane and its tour card went in Featherboa's Phase 9b; the commands card
// names the pane count's choices instead.
test("the commands card's \"Panes (one, two, or three)\" is built from MAX_PANES (CP3-5)", () => {
  const card = DESK_TOUR_STEPS.find((s) => s.id === "title");
  assert.ok(card, "the Study Desk tour has its commands card");
  assert.equal(DESK_TOUR_STEPS.find((s) => s.id === "add"), undefined, "no Add pane card");
  const words = Array.from({ length: MAX_PANES }, (_, i) => numberWord(i + 1));
  const list = words.length < 3 ? words.join(" or ") : `${words.slice(0, -1).join(", ")}, or ${words.at(-1)}`;
  assert.ok(card.body.default.includes(`Panes (${list})`), "the card names MAX_PANES");
  const src = read("src/lib/desk-first-use.mjs");
  assert.match(src, /import \{ MAX_PANES \} from "\.\/desk-study\.mjs"/);
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((line) => !line.trimStart().startsWith("//")).join("\n");
  assert.doesNotMatch(code, /Four panes fit|one, two, or three/, "no typed count");
});
