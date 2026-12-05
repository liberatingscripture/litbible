// Checkpoint A, fix 4: two places that reached only the page's own chapter now
// reach every chapter a reading page holds. A pinned footnote on a chapter read
// on into gets its change notice (change-notice.js), and "Show in the text"
// (shell.js) works on a record in any chapter the page holds: it scrolls to the
// chapter's own prefixed verse and lights its verses, and never puts another
// chapter's verse in this page's address (read-on.js keeps that).
//
// One page for the whole file: page.js reads whether the page reads on once.

import { test } from "node:test";
import assert from "node:assert/strict";
import { resetDom } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";

const ctx = { client: "web/test", contentVersion: "v1" };
const make = (kind, fields) => createRecord(kind, fields, { now: "2026-11-01T12:00:00.000Z", ...ctx });

function readOn(chapter, verses, notes) {
  const p = `john-${chapter}-`;
  const spans = verses
    .map(([v, words, fn]) =>
      `<span data-verse="${v}"><sup class="vn" id="${p}v${v}" tabindex="-1">${v}</sup>${words}${
        fn ? `<sup class="fn-ref"><a href="#${p}fn-${fn}" id="${p}fnref-${fn}" data-fn="fn-${fn}">${fn}</a></sup>` : ""
      }</span>`)
    .join(" ");
  const items = notes
    .map(([fn, words]) => `<li id="${p}fn-${fn}"><div class="fn-body"><a href="#${p}fnref-${fn}" class="footnote-backlink">${fn}</a> <span>${words}</span></div></li>`)
    .join("");
  return `<article class="read-on__chapter" data-book="john" data-chapter="${chapter}" aria-labelledby="${p}heading">
      <div class="chapter-head"><h2 id="${p}heading">John ${chapter}</h2></div>
      <div class="chapter-paragraphs"><div class="p">${spans}</div></div>
      <section class="footnotes-wrap"><h2>Footnotes</h2><ol class="footnotes">${items}</ol></section>
    </article>`;
}

resetDom("http://localhost/john-3/");
document.documentElement.dataset.contentVersion = "v1";
document.body.innerHTML = `
  <main id="main"><div class="scripture-main">
    <h1 id="chapter-title">John 3</h1>
    <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
      <div class="chapter-paragraphs"><div class="p">
        <span data-verse="16"><sup class="vn" id="v16" tabindex="-1">16</sup>For God so loved the world.<sup class="fn-ref"><a href="#fn-a" id="fnref-a">a</a></sup></span>
      </div></div>
      <script type="application/json" id="read-on-data">{}</script>
      <section class="footnotes-wrap"><h2>Footnotes</h2><ol class="footnotes">
        <li id="fn-a"><div class="fn-body"><a href="#fnref-a" class="footnote-backlink">a</a> <span>The world, here the whole of it.</span></div></li>
      </ol></section>
    </article>
    <div class="read-on read-on--after">${readOn(4, [[15, "Before.", null], [16, "Jesus learned of it.", "a"], [17, "After.", null]], [["a", "Now it reads this way."]])}</div>
  </div></div></main>`;

const { noticeFor } = await import("../src/scripts/desk/change-notice.js");
const { goToVerse, holdsChapter } = await import("../src/scripts/desk/shell.js");

test("a pinned footnote on a chapter read on into carries its change notice, as on the page's own chapter", () => {
  const read = make("footnotePin", { bookKey: "john", chapter: 4, verse: 16, endVerse: 16, footnote: "Now it reads that way." });
  const notice = noticeFor(read);
  assert.ok(notice, "John 4 is on the page");
  assert.equal(notice.kind, "changed");
  assert.equal(notice.now, "Now it reads this way.");

  const own = make("footnotePin", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, footnote: "The world, here all of it." });
  assert.equal(noticeFor(own)?.kind, "changed", "the page's own chapter still does");

  const away = make("footnotePin", { bookKey: "john", chapter: 9, verse: 1, endVerse: 1, footnote: "Elsewhere." });
  assert.equal(noticeFor(away), null, "a chapter the page doesn't hold has none");
});

test("Show in the text can go to a record in any chapter the page holds", () => {
  const rec = (chapter) => make("highlight", { bookKey: "john", chapter, verse: 16, endVerse: 16, color: "yellow" });
  assert.equal(holdsChapter(rec(3)), true);
  assert.equal(holdsChapter(rec(4)), true, "read on into");
  assert.equal(holdsChapter(rec(9)), false);
});

test("going to a verse on a chapter read on into scrolls to its own verse, lights it, and leaves the address alone", () => {
  const lit = new Map();
  globalThis.CSS ??= {};
  CSS.highlights = lit;
  globalThis.Highlight = class {
    constructor(...ranges) {
      this.ranges = ranges;
    }
  };
  const target = document.getElementById("john-4-v15");
  const other = document.getElementById("v16");
  target.getBoundingClientRect = () => ({ top: 900, left: 0, right: 10, bottom: 920, width: 10, height: 20 });
  other.getBoundingClientRect = () => ({ top: 100, left: 0, right: 10, bottom: 120, width: 10, height: 20 });
  window.matchMedia = () => ({ matches: false });
  const scrolls = [];
  window.scrollTo = (o) => scrolls.push(o);
  const hashBefore = window.location.hash;
  const addressBefore = window.location.href;
  // The chip that clears them is chapter-tools.js's (desk-show-in-text-chip.test.js).
  const told = [];
  const hear = (e) => told.push(e.detail?.label);
  document.addEventListener("lit:verse-range", hear);

  goToVerse(make("highlight", { bookKey: "john", chapter: 4, verse: 15, endVerse: 16, color: "yellow" }));
  assert.deepEqual(told, ["John 4:15–16"], "the page is told which verses Study lit");
  assert.equal(window.location.href, addressBefore, "no hash pushed onto this page's address");
  assert.equal(window.location.hash, hashBefore);
  assert.equal(scrolls.length, 1);
  // John 4:15 (the range's first verse) own number, not the page's verse: a third of the window down.
  assert.equal(scrolls[0].top, window.scrollY + 900 - window.innerHeight / 3);
  const highlight = lit.get("lit-verse-range");
  assert.ok(highlight, "its verses are lit as a link to a verse lights them");
  assert.equal(highlight.ranges.length, 2, "verses 15 and 16 of John 4");
  assert.ok(highlight.ranges.every((r) => document.getElementById("john-4-v16").closest(".read-on__chapter").contains(r.commonAncestorContainer)));

  // The page's own chapter keeps its way: the address takes the verse.
  goToVerse(make("highlight", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, color: "yellow" }));
  assert.equal(window.location.hash, "#v16");
  assert.equal(scrolls.at(-1).top, window.scrollY + 100 - window.innerHeight / 3);
  assert.equal(told.length, 1, "the address lights those, and its chip with them");
  document.removeEventListener("lit:verse-range", hear);
});
