// Print… among Share's choices on a chapter the Read page has read on into
// (E270; BVJ, 2026-12-07: a tester's checklist named it, and it was there only
// in the chapter the page opened on, though the address follows the reader
// into the next). Over the real desk/actions.js, desk/print-part.js and
// desk/print-notes.js, on a page holding its own chapter (John 3), one read on
// into (John 4) as read-on.js builds it, every id prefixed, and a run of
// drafts' entry. A print is caught at window.print(): what is marked then is
// what the paper holds, and read-on.js is told the chapter by
// `data-desk-print-chapter` (its own test, featherboa-continuous.test.js).
// Compare words, ids and booleans, never two elements.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";

globalThis.Highlight = class Highlight {};
CSS.highlights = new Map();

/** A chapter read on into, as read-on.js builds it: every id prefixed, a block a verse. */
function readOnChapter(chapter, verses) {
  const p = `john-${chapter}-`;
  const blocks = verses
    .map(([v, words, fn]) =>
      `<div class="p"><span data-verse="${v}"><sup class="vn" id="${p}v${v}" tabindex="-1">${v}</sup>${words}${
        fn ? `<sup class="fn-ref"><a href="#${p}fn-${fn}" id="${p}fnref-${fn}" data-fn="fn-${fn}">${fn}</a></sup>` : ""
      }</span></div>`)
    .join("");
  const notes = verses
    .filter(([, , fn]) => fn)
    .map(([, , fn]) => `<li id="${p}fn-${fn}"><div class="fn-body"><a href="#${p}fnref-${fn}" class="footnote-backlink">${fn}</a> <span>A note.</span></div></li>`)
    .join("");
  return `<article class="read-on__chapter" data-book="john" data-chapter="${chapter}" aria-labelledby="${p}heading">
      <div class="chapter-head"><h2 class="chapter-head__title read-on__heading" id="${p}heading">John ${chapter}</h2></div>
      <div class="chapter-paragraphs" data-print-number="${chapter}">${blocks}</div>
      <section class="footnotes-wrap"><ol class="footnotes">${notes}</ol></section>
    </article>`;
}

document.body.innerHTML = `
  <main id="main"><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
    <h1 id="chapter-title">John 3</h1>
    <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
      <div class="chapter-paragraphs" data-print-number="3">
        <div class="p"><span data-verse="1"><sup class="vn" id="v1" tabindex="-1">1</sup>There was a Pharisee named Nicodemus.<sup class="fn-ref"><a href="#fn-a" id="fnref-a">a</a></sup></span></div>
        <div class="p"><span data-verse="2"><sup class="vn" id="v2" tabindex="-1">2</sup>He came to Jesus at night.</span></div>
      </div>
      <script type="application/json" id="read-on-data">{}</script>
      <section class="footnotes-wrap"><ol class="footnotes">
        <li id="fn-a"><div class="fn-body"><a href="#fnref-a" class="footnote-backlink">a</a> <span>A note in John 3.</span></div></li>
      </ol></section>
    </article>
    <div class="read-on read-on--after">
      ${readOnChapter(4, [[1, "Jesus learned of it.", "a"], [2, "His students were baptizing.", "b"], [3, "He left Judea."]])}
      <article class="read-on__chapter read-on__chapter--draft" data-book="john" data-chapter="5" data-chapters="5 6">
        <div class="chapter-head"><h2 id="john-5-heading">John 5–6</h2></div><p class="read-on__stub">Still being translated.</p>
      </article>
    </div>
  </div></div></main>`;

let n = 0;
const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const note = (chapter, verse, body) =>
  createRecord("note", { bookKey: "john", chapter, verse, body, marker: "note" }, { ...ctx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });
const records = [note(4, 1, "At the well."), note(4, 3, "Leaving Judea."), note(3, 1, "Nicodemus.")];

/** A notebook holding `records`; every read answers at once. */
const store = {
  byChapter: async (bookKey, chapter) => records.filter((r) => r.bookKey === bookKey && r.chapter === chapter),
  byKind: async () => [],
  all: async () => records,
  get: async () => null,
  change: async () => null,
  save: async () => {},
  remove: async () => null,
  lastEntry: () => null,
  subscribe: () => () => {},
  onEntry: () => () => {},
};

// What the paper holds, read at the moment the browser would print.
let paper = null;
const html = document.documentElement;
const john4 = () => document.querySelector(".read-on__chapter[data-chapter='4'] > .chapter-paragraphs");
const own = () => document.querySelector("article.chapter > .chapter-paragraphs");
const skipped = (root) => [...root.querySelectorAll("[data-desk-print-skip]")];
window.print = () => {
  paper = {
    look: html.getAttribute("data-desk-print"),
    part: html.getAttribute("data-desk-part"),
    chapter: html.getAttribute("data-desk-print-chapter"),
    heading: john4().querySelector(".desk-print-part-ref")?.textContent ?? null,
    headingFirst: john4().firstElementChild?.classList.contains("desk-print-part-ref") ?? false,
    versesKept: [...john4().querySelectorAll("[data-verse]")].filter((el) => !el.closest("[data-desk-print-skip]")).map((el) => el.dataset.verse),
    footnotesKept: [...document.querySelectorAll(".read-on__chapter .footnotes > li")].filter((li) => !li.hasAttribute("data-desk-print-skip")).map((li) => li.id),
    notes: [...john4().querySelectorAll(".desk-print-notes .desk-print-note__body")].map((el) => el.textContent.trim()),
    ownTouched: skipped(own()).length > 0 || Boolean(own().querySelector("[data-desk-print-extra]")),
    excerpt: john4().querySelector(".desk-print-excerpt__text")?.textContent.trim() ?? null,
  };
};
const afterPrint = () => window.dispatchEvent(new window.Event("afterprint"));

/** After a print: nothing it added or marked is left. */
function putBack() {
  assert.equal(html.hasAttribute("data-desk-print"), false);
  assert.equal(html.hasAttribute("data-desk-part"), false);
  assert.equal(html.hasAttribute("data-desk-print-chapter"), false);
  assert.equal(skipped(document.body).length, 0, "nothing left hidden from paper");
  assert.equal(document.querySelectorAll("[data-desk-print-extra]").length, 0, "nothing left added");
}

// The helper empties the body while chapter-tools.js loads, then puts it back.
const menu = await import("./helpers/verse-menu.mjs");
const { createPrintNotes } = await import("../src/scripts/desk/print-notes.js");
const { createPrintPart } = await import("../src/scripts/desk/print-part.js");
const printPart = createPrintPart({ store, printNotes: createPrintNotes({ store }) });
html.dataset.desk = "on";
const { initActions } = await import("../src/scripts/desk/actions.js");
initActions({ store, ctx, printPart });

const where = (chapter) => ({ bookKey: "john", chapter });

test("a part prints from the page's own chapter and from one read on into, never from one it doesn't hold", () => {
  assert.equal(printPart.can(), true, "the page's own");
  assert.equal(printPart.can(where(3)), true, "the page's own, named");
  assert.equal(printPart.can(where(4)), true, "read on into");
  assert.equal(printPart.can(where(5)), false, "a run of drafts has no text");
  assert.equal(printPart.can(where(9)), false, "not on the page");
  assert.equal(printPart.can({ bookKey: "mark", chapter: 4 }), false, "another book's");
});

test("Share's choices hold Print… in a chapter read on into, as in the page's own, and its choice prints that chapter", async () => {
  for (const [chapter, ref] of [[3, "John 3:1"], [4, "John 4:1"]]) {
    const panel = await menu.offerPanel({ view: "study", kind: "verse", start: 1, end: 1, book: "john", chapter, ref, acting: () => {} });
    menu.act(panel, "share").click();
    await settle(20);
    assert.ok(menu.choiceWords(panel).includes("Print…"), `${ref}: ${menu.choiceWords(panel).join(", ")}`);
    menu.closePanel({ force: true });
  }

  const panel = await menu.offerPanel({ view: "study", kind: "verse", start: 2, end: 2, book: "john", chapter: 4, ref: "John 4:2", acting: () => {} });
  menu.act(panel, "share").click();
  await settle(20);
  [...panel.querySelectorAll(".lit-panel__choices button")].find((b) => b.textContent.trim() === "Print…").click();
  await settle(20);
  paper = null;
  [...panel.querySelectorAll(".lit-panel__choices button")].find((b) => b.textContent.trim() === "This verse").click();
  await menu.until(() => paper, "the print");
  assert.equal(paper.chapter, "john-4", "read-on.js is told which chapter to print");
  assert.equal(paper.heading, "John 4:2 (LIT)");
  assert.deepEqual(paper.versesKept, ["2"]);
  afterPrint();
  putBack();
});

test("verses of a chapter read on into print with its footnotes and its notes, and the page's own is left alone", async () => {
  paper = null;
  await printPart.printVerses("notes", { start: 1, end: 2, ref: "John 4:1–2", ...where(4) });
  assert.ok(paper, "printed");
  assert.equal(paper.look, "notes");
  assert.equal(paper.part, "verses");
  assert.equal(paper.chapter, "john-4");
  assert.equal(paper.heading, "John 4:1–2 (LIT)");
  assert.equal(paper.headingFirst, true, "the heading opens that chapter's text");
  assert.deepEqual(paper.versesKept, ["1", "2"]);
  assert.deepEqual(paper.footnotesKept, ["john-4-fn-a", "john-4-fn-b"], "only the notes its verses cite");
  assert.deepEqual(paper.notes, ["At the well."], "the reader's notes on those verses alone");
  assert.equal(paper.ownTouched, false, "John 3 isn't marked");
  afterPrint();
  putBack();

  // The page's own chapter prints as it always has, naming itself.
  paper = null;
  await printPart.printVerses("plain", { start: 2, end: 2, ref: "John 3:2" });
  assert.equal(paper.chapter, "john-3");
  afterPrint();
  putBack();
});

test("a selection in a chapter read on into prints its words in that chapter's place", async () => {
  paper = null;
  await printPart.printSelection("plain", { start: 3, end: 3, ref: "John 4:3", richText: "He left Judea.", ...where(4) });
  assert.equal(paper.part, "selection");
  assert.equal(paper.chapter, "john-4");
  assert.equal(paper.excerpt, "He left Judea.");
  assert.deepEqual(paper.versesKept, [], "the chapter's own text gives way to the words");
  assert.equal(paper.ownTouched, false);
  afterPrint();
  putBack();
});
