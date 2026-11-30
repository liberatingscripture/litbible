// The /sheets copy as pages (sheet-pages.js; BVJ, 2026-11-10). happy-dom has no
// layout, so where the breaks fall in a real sheet was checked in the Browser
// pane; these hold the paper lengths, that the spacers never reach Copy or a
// saved file, and the editor's zoom and held part over boxes given by hand.

import { test } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";

const { lengthPx, paginate, unpaged, unpaginate } = await import("../src/scripts/desk/sheets/sheet-pages.js");
const { copyForWord } = await import("../src/scripts/desk/sheets/sheet-word.js");

test("lengthPx: inches and millimeters in CSS pixels", () => {
  assert.equal(lengthPx("11in"), 1056);
  assert.equal(lengthPx("0.75in"), 72);
  assert.ok(Math.abs(lengthPx("297mm") - 1122.52) < 0.01);
  assert.ok(Number.isNaN(lengthPx("12pt")));
});

function copyWithSpacers() {
  const article = document.createElement("article");
  article.className = "sheet-copy";
  article.innerHTML =
    '<header class="sheet-copy__head"><h1 class="sheet-copy__title">Romans 8</h1></header>' +
    '<div class="sheet-page-gap" aria-hidden="true"></div>' +
    '<section class="sheet-copy__text"><div class="desk-rich">' +
    '<p>The first line and <em>the</em></p>' +
    '<div class="sheet-page-gap" aria-hidden="true"></div>' +
    "</div></section>" +
    '<footer class="sheet-copy__foot"><p class="sheet-copy__credit">Credit</p></footer>';
  // A spacer inside a paragraph splits its text, as a line break between pages does.
  const p = article.querySelector("p");
  const tail = p.firstChild.splitText(10);
  const gap = document.createElement("span");
  gap.className = "sheet-page-gap";
  p.insertBefore(gap, tail);
  return article;
}

test("unpaged: Copy reads the copy as if there were no pages", () => {
  const article = copyWithSpacers();
  const clean = copyWithSpacers();
  for (const s of clean.querySelectorAll(".sheet-page-gap")) s.remove();
  clean.normalize();
  assert.deepEqual(copyForWord(article), copyForWord(clean));
  // The copy on screen keeps its spacers; only what is read loses them.
  assert.equal(article.querySelectorAll(".sheet-page-gap").length, 3);
  assert.equal(unpaged(article).querySelectorAll(".sheet-page-gap").length, 0);
});

test("unpaginate: the copy as one block again, its text whole", () => {
  const article = copyWithSpacers();
  article.dataset.paged = "";
  article.style.height = "2136px";
  unpaginate(article);
  assert.equal(article.querySelectorAll(".sheet-page-gap").length, 0);
  assert.equal(article.dataset.paged, undefined);
  assert.equal(article.style.height, "");
  assert.equal(article.querySelector("p").childNodes[0].nodeValue, "The first line and ");
});

// The editor's page (sheet-page-layout.js) hands the paginator a zoom and a
// part to hold. A layout engine is stood in for by boxes given by hand, in
// the window's pixels, as a browser reports a zoomed page's.

const PAPER = { height: "11in", margin: "0.75in" }; // text from 72 to 984; page 2's from 1152
const STEP = 1056 + 24;

function at(el, top, bottom) {
  el.getBoundingClientRect = () => ({ top, bottom, height: bottom - top, left: 0, right: 600, width: 600, x: 0, y: top });
  return el;
}

/** A page of blocks at the given [top, bottom] boxes. */
function stack(...boxes) {
  const article = document.body.appendChild(document.createElement("article"));
  Object.defineProperty(article, "offsetHeight", { value: 1000, configurable: true });
  at(article, 0, boxes.at(-1)[1]);
  const blocks = boxes.map(([top, bottom]) => at(article.appendChild(document.createElement("div")), top, bottom));
  return { article, blocks };
}

const gapBefore = (el) => (el.previousElementSibling?.classList.contains("sheet-page-gap") ? el.previousElementSibling : null);

test("paginate: a page drawn zoomed is measured at its own size", () => {
  // At 80%, 560 to 880 in the window is 700 to 1100 on the page, past page
  // 1's text, so the block moves whole to page 2's top.
  const { article, blocks: [, b] } = stack([0, 560], [560, 880]);
  b.style.breakInside = "avoid";
  assert.equal(paginate(article, PAPER, { zoom: 0.8 }), 2);
  assert.equal(gapBefore(b)?.style.height, `${STEP + 72}px`, "to page 2's text, in the page's own pixels");
  // Read as the window's pixels, the same boxes would fit on one page.
  assert.equal(paginate(article, PAPER), 1);
  assert.equal(gapBefore(b), null);
  article.remove();
});

test("paginate: the part being typed in is left where it falls, though it still starts a page it begins below", () => {
  const { article, blocks: [, b] } = stack([0, 560], [560, 1100]);
  b.style.breakInside = "avoid";
  paginate(article, PAPER, { hold: (el) => el === b });
  assert.equal(gapBefore(b), null, "held, it runs over the page's foot");
  paginate(article, PAPER);
  assert.ok(gapBefore(b), "let go, it moves");
  at(b, 990, 1100);
  paginate(article, PAPER, { hold: (el) => el === b });
  assert.ok(gapBefore(b), "beginning below page 1's text, it starts page 2");
  article.remove();
});

test("paginate: what is laid over the page (the controls line) neither moves nor is moved past", () => {
  const { article, blocks: [, line] } = stack([0, 500], [900, 1000]);
  line.style.position = "absolute";
  line.style.breakInside = "avoid";
  assert.equal(paginate(article, PAPER), 1);
  assert.equal(gapBefore(line), null);
  article.remove();
});
