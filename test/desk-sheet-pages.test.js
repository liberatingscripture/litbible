// The /sheets copy as pages (sheet-pages.js; BVJ, 2026-11-10). happy-dom has no
// layout, so where the breaks fall in a real sheet was checked in the Browser
// pane; these hold the paper lengths, that the spacers never reach Copy or a
// saved file, and the editor's zoom and held part over boxes given by hand.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "./helpers/browser-env.mjs";

const { lengthPx, paginate, removeSpacers, setPageHead, unpaged, unpaginate } = await import("../src/scripts/desk/sheets/sheet-pages.js");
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
  // A spacer inside a paragraph splits its text, as a line break between
  // pages does, and says so, as the paginator's does.
  const p = article.querySelector("p");
  const tail = p.firstChild.splitText(10);
  const gap = document.createElement("span");
  gap.className = "sheet-page-gap";
  gap.setAttribute("data-split", "");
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

// In the editor the browser's undo finds its words by the text nodes it typed
// into, so taking the pages away joins only the words a spacer split.
test("removeSpacers joins the words a spacer split, and no others", () => {
  const p = document.createElement("p");
  // The browser's own text nodes: two side by side, and an empty one.
  const typed = p.appendChild(document.createTextNode("Typed "));
  const more = p.appendChild(document.createTextNode("words, "));
  const empty = p.appendChild(document.createTextNode(""));
  // A line split between pages, as the paginator splits one.
  const line = p.appendChild(document.createTextNode("then a line split here"));
  const tail = line.splitText(12);
  const split = p.insertBefore(document.createElement("span"), tail);
  split.className = "sheet-page-gap";
  split.setAttribute("data-split", "");
  // A spacer put before a whole text node, splitting nothing.
  const plain = p.appendChild(document.createElement("span"));
  plain.className = "sheet-page-gap";
  const next = p.appendChild(document.createTextNode("and on."));

  assert.equal(removeSpacers(p), true);
  assert.equal(p.querySelector(".sheet-page-gap"), null);
  assert.equal(line.data, "then a line split here", "the split words are one again");
  assert.ok(tail.parentNode === null, "in the text node they were split from");
  const kept = [typed, more, empty, line, next];
  assert.equal(p.childNodes.length, kept.length, "nothing else joined or dropped, and nothing left in the spacers' place");
  kept.forEach((node, i) => assert.ok(p.childNodes[i] === node, `child ${i} is the text node it was`));
  assert.deepEqual(
    kept.map((n) => n.data),
    ["Typed ", "words, ", "", "then a line split here", "and on."],
  );
  assert.equal(removeSpacers(p), false, "none left");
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

/** A part from 900 under a block filling page 1 to there, its blocks at `boxes`, the last one that moves whole. */
function partAtFoot(...boxes) {
  const article = document.body.appendChild(document.createElement("article"));
  Object.defineProperty(article, "offsetHeight", { value: 1000, configurable: true });
  at(article, 0, 1100);
  at(article.appendChild(document.createElement("div")), 0, 900);
  const part = at(article.appendChild(document.createElement("div")), 900, 1100);
  const blocks = boxes.map(([top, bottom]) => at(part.appendChild(document.createElement("div")), top, bottom));
  blocks.at(-1).style.breakInside = "avoid";
  return { article, part, blocks };
}

test("paginate: a part whose words all start the next page starts there itself, leaving nothing on the page before (E292)", () => {
  // Under its own space above, its one block can't fit page 1 and moves whole.
  const whole = partAtFoot([920, 1100]);
  assert.equal(paginate(whole.article, PAPER), 2);
  assert.ok(gapBefore(whole.part), "the spacer goes before the part");
  assert.equal(whole.part.querySelector(".sheet-page-gap"), null, "not inside it, where its bar and controls line would stay on page 1");
  whole.article.remove();
  // A part with words left on page 1 still breaks inside itself.
  const split = partAtFoot([905, 935], [940, 1100]);
  paginate(split.article, PAPER);
  assert.equal(gapBefore(split.part), null);
  assert.ok(gapBefore(split.blocks[1]), "its first line stays, and what follows goes on");
  split.article.remove();
});

// OS-21: the paper's running head and foot (pageRule with a head), drawn on
// the screen's pages where print.css's margin boxes put them: a head's foot
// and a later page's number 0.7cm above the text, a foot's top 0.7cm below.
const FROM_TEXT = (0.7 / 2.54) * 96;
const MARGIN_WORDS = ".sheet-page-head, .sheet-page-foot, .sheet-page-number";

/** Two pages: the second block moves whole to page 2. */
function twoPages() {
  const { article, blocks: [, b] } = stack([0, 560], [560, 1100]);
  b.style.breakInside = "avoid";
  return article;
}

function near(el, px) {
  assert.ok(Math.abs(parseFloat(el.style.top) - px) < 0.01, `${el.className} at ${el.style.top}, not ${px}px`);
}

test("paginate: a sheet's running head on every page, and its foot, page 1's number the foot's first line (OS-21)", () => {
  const article = twoPages();
  assert.equal(paginate(article, PAPER, { head: "Psalms at dusk", foot: "The credit." }), 2);
  const heads = [...article.querySelectorAll(":scope > .sheet-page-head")];
  const feet = [...article.querySelectorAll(":scope > .sheet-page-foot")];
  const numbers = [...article.querySelectorAll(".sheet-page-number")];
  assert.deepEqual(heads.map((h) => h.textContent), ["Psalms at dusk", "Psalms at dusk"]);
  assert.deepEqual(feet.map((f) => f.textContent), ["1\nThe credit.", "The credit."]);
  assert.deepEqual(numbers.map((n) => n.textContent), ["1", "2"]);
  assert.ok(numbers[0].parentElement === feet[0], "page 1's number is its foot's first line");
  assert.ok(numbers[1].parentElement === article, "page 2's stands at the top right alone");
  // No reader hears them: what the paper says is heard as the copy.
  for (const el of [...heads, ...feet, ...numbers]) assert.equal(el.getAttribute("aria-hidden"), "true");
  near(heads[0], 72 - FROM_TEXT);
  near(heads[1], STEP + 72 - FROM_TEXT);
  near(numbers[1], STEP + 72 - FROM_TEXT);
  near(feet[0], 984 + FROM_TEXT);
  near(feet[1], STEP + 984 + FROM_TEXT);
  // Out of what Copy and the files read, and gone with the pages.
  assert.equal(unpaged(article).querySelectorAll(MARGIN_WORDS).length, 0);
  unpaginate(article);
  assert.equal(article.querySelectorAll(MARGIN_WORDS).length, 0);
  article.remove();
});

test("paginate: without a head or a foot, the numbers alone, page 1's at its foot", () => {
  const article = twoPages();
  paginate(article, PAPER);
  assert.equal(article.querySelectorAll(".sheet-page-head, .sheet-page-foot").length, 0);
  const numbers = [...article.querySelectorAll(":scope > .sheet-page-number")];
  assert.deepEqual(numbers.map((n) => n.className), ["sheet-page-number sheet-page-number--first", "sheet-page-number"]);
  near(numbers[0], 984 + FROM_TEXT);
  near(numbers[1], STEP + 72 - FROM_TEXT);
  article.remove();
});

test("paginate: laid out again, the margins' words are drawn once a page", () => {
  const article = twoPages();
  paginate(article, PAPER, { head: "Psalms at dusk", foot: "The credit." });
  paginate(article, PAPER, { head: "Psalms at dusk", foot: "The credit." });
  assert.equal(article.querySelectorAll(".sheet-page-head").length, 2);
  assert.equal(article.querySelectorAll(".sheet-page-foot").length, 2);
  assert.equal(article.querySelectorAll(".sheet-page-number").length, 2);
  article.remove();
});

test("setPageHead: a renamed sheet's head changes its words in place, taking no node out of the page (SH-39)", () => {
  const article = twoPages();
  paginate(article, PAPER, { head: "Psalms at dusk", foot: "The credit." });
  const heads = [...article.querySelectorAll(":scope > .sheet-page-head")];
  const words = heads.map((h) => h.firstChild);
  const watcher = new MutationObserver(() => {});
  watcher.observe(article, { childList: true, subtree: true, characterData: true });
  setPageHead(article, "Psalms at dawn");
  const records = watcher.takeRecords();
  watcher.disconnect();
  assert.deepEqual(heads.map((h) => h.textContent), ["Psalms at dawn", "Psalms at dawn"]);
  assert.ok(heads.every((h, i) => h.firstChild === words[i]), "the same text nodes, their words changed");
  assert.equal(records.reduce((n, r) => n + r.removedNodes.length, 0), 0);
  // The feet and numbers are untouched.
  assert.ok(records.every((r) => r.target === words[0] || r.target === words[1]), "only the heads' words");
  article.remove();
});

/** `p`'s words on two lines, as a layout engine draws them: from its `from`th character on (counted through its text), the second. */
function twoLines(p, from, first, second) {
  const offset = (node, i) => {
    let n = 0;
    for (const t of p.childNodes) {
      if (t === node) return n + i;
      if (t.nodeType === Node.TEXT_NODE) n += t.length;
    }
    return Infinity;
  };
  const own = Object.getOwnPropertyDescriptor(Range.prototype, "getBoundingClientRect");
  Range.prototype.getBoundingClientRect = function () {
    const [top, bottom] = offset(this.startContainer, this.startOffset) < from ? first : second;
    return { top, bottom, height: bottom - top, left: 0, right: 8, width: 8, x: 0, y: top };
  };
  return () => {
    if (own) Object.defineProperty(Range.prototype, "getBoundingClientRect", own);
    else delete Range.prototype.getBoundingClientRect;
  };
}

/** A page whose one paragraph, of these text nodes, crosses page 1's foot; its first 14 characters on a line inside page 1's text. */
function crossing(...texts) {
  const article = document.body.appendChild(document.createElement("article"));
  Object.defineProperty(article, "offsetHeight", { value: 1000, configurable: true });
  at(article, 0, 1100);
  const p = at(article.appendChild(document.createElement("p")), 900, 1100);
  p.style.display = "block";
  const nodes = texts.map((t) => p.appendChild(document.createTextNode(t)));
  const restore = twoLines(p, 14, [940, 970], [970, 1000]);
  return { article, p, nodes, done: () => (restore(), article.remove()) };
}

test("paginate: a line crossing a page's foot is split off at its first word, and taking the pages away joins it back where it came from", () => {
  const { article, p, nodes: [words], done } = crossing("A first line, then the second");
  try {
    assert.equal(paginate(article, PAPER), 2);
    assert.equal(p.childNodes.length, 3);
    const [head, gap, tail] = p.childNodes;
    assert.ok(head === words, "the words before the break keep their text node");
    assert.equal(words.data, "A first line, ");
    assert.ok(gap.classList.contains("sheet-page-gap") && gap.hasAttribute("data-split"), "the spacer says it split them");
    assert.equal(tail.data, "then the second");
    unpaginate(article);
    assert.equal(p.childNodes.length, 1);
    assert.ok(p.firstChild === words, "joined into the text node they were split from");
    assert.equal(words.data, "A first line, then the second");
  } finally {
    done();
  }
});

test("paginate: a line that begins a text node of the browser's splits nothing, and the two stay two", () => {
  const { article, p, nodes: [first, second], done } = crossing("A first line, ", "then the second");
  try {
    assert.equal(paginate(article, PAPER), 2);
    const gap = second.previousSibling;
    assert.ok(gap?.classList?.contains("sheet-page-gap"), "the break goes before the second");
    assert.ok(!gap.hasAttribute("data-split"), "and split nothing");
    unpaginate(article);
    assert.equal(p.childNodes.length, 2);
    assert.ok(p.firstChild === first && first.nextSibling === second, "the browser's two text nodes, as they were");
    assert.deepEqual([first.data, second.data], ["A first line, ", "then the second"]);
  } finally {
    done();
  }
});

// Laid out again with the caret in it (fonts loading, before a part's first
// key), a line is joined and split again at the same place. The joined words
// can't say which side of the break the caret was on, so the paginator
// remembers.
test("paginate: a caret at a page's top stays there when its paragraph is laid out again, and one at the foot of the page before stays there", () => {
  const { article, p, nodes: [words], done } = crossing("A first line, then the second");
  const sel = document.getSelection();
  try {
    paginate(article, PAPER);
    // A click at the start of page 2's first line.
    sel.collapse(p.childNodes[2], 0);
    assert.equal(paginate(article, PAPER), 2);
    const again = p.childNodes[2];
    assert.equal(again.data, "then the second");
    assert.ok(sel.focusNode === again && sel.focusOffset === 0, "at the start of the words on page 2");
    // A click past the end of page 1's last line, the same place once joined.
    sel.collapse(words, words.length);
    assert.equal(paginate(article, PAPER), 2);
    assert.ok(sel.focusNode === words && sel.focusOffset === words.length, "at the end of the words on page 1");
  } finally {
    sel.removeAllRanges();
    done();
  }
});

// Print keeps a paragraph's lines together at a break (print.css's orphans
// and widows, 3, which the copy's stylesheets repeat on screen), and so do
// the screen's pages, reading the same values. Each word here is a line.

/** A page holding one paragraph of `words`, one a line, each line `height` tall from `top`; `keep` its orphans and widows. */
function paragraph(words, top, height, keep) {
  const article = document.body.appendChild(document.createElement("article"));
  Object.defineProperty(article, "offsetHeight", { value: 1000, configurable: true });
  const bottom = top + words.length * height;
  at(article, 0, Math.max(bottom, 1100));
  const p = at(article.appendChild(document.createElement("p")), top, bottom);
  p.style.display = "block";
  if (keep) p.style.orphans = p.style.widows = String(keep);
  p.textContent = words.join(" ");
  const text = p.textContent;
  const offset = (node, i) => {
    let n = 0;
    for (const t of p.childNodes) {
      if (t === node) return n + i;
      if (t.nodeType === Node.TEXT_NODE) n += t.length;
    }
    return Infinity;
  };
  const own = Object.getOwnPropertyDescriptor(Range.prototype, "getBoundingClientRect");
  Range.prototype.getBoundingClientRect = function () {
    const line = text.slice(0, offset(this.startContainer, this.startOffset)).split(" ").length - 1;
    const t = top + line * height;
    return { top: t, bottom: t + height, height, left: 0, right: 8, width: 8, x: 0, y: t };
  };
  const done = () => {
    if (own) Object.defineProperty(Range.prototype, "getBoundingClientRect", own);
    else delete Range.prototype.getBoundingClientRect;
    article.remove();
  };
  return { article, p, done };
}

const WORDS = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta"];
const firstOnNextPage = (p) => p.querySelector(".sheet-page-gap")?.nextSibling?.data.split(" ")[0];

test("paginate: a paragraph leaves at least its widows to begin the next page, as print does", () => {
  // Seven lines from 810: the sixth (960 to 990) crosses page 1's foot at 984.
  const { article, p, done } = paragraph(WORDS, 810, 30);
  try {
    assert.equal(paginate(article, PAPER), 2);
    assert.equal(firstOnNextPage(p), "zeta", "a browser that keeps no widows breaks where the line crosses");
    p.style.orphans = p.style.widows = "3";
    assert.equal(paginate(article, PAPER), 2);
    assert.equal(firstOnNextPage(p), "epsilon", "with three, three lines begin page 2");
    assert.equal(p.querySelectorAll(".sheet-page-gap").length, 1, "one break");
  } finally {
    done();
  }
});

test("paginate: a paragraph that would leave fewer than its orphans at a page's foot starts the next page whole", () => {
  // Six lines from 920: two fit above 984, and the third crosses.
  const short = paragraph(WORDS.slice(0, 6), 920, 30, 3);
  try {
    assert.equal(paginate(short.article, PAPER), 2);
    assert.ok(gapBefore(short.p), "the spacer goes before the paragraph");
    assert.equal(short.p.querySelector(".sheet-page-gap"), null, "and nothing splits it");
  } finally {
    short.done();
  }
  // Five lines from 894: three fit and two cross, so leaving three to begin
  // page 2 would leave two at page 1's foot.
  const both = paragraph(WORDS.slice(0, 5), 894, 30, 3);
  try {
    paginate(both.article, PAPER);
    assert.ok(gapBefore(both.p), "too short for both, it moves whole");
    assert.equal(both.p.querySelector(".sheet-page-gap"), null);
  } finally {
    both.done();
  }
});

// In Study a part's words sit in its editor (page > part > editor > text >
// paragraphs), and the paginator enters only block flow. desk.css draws the
// editor as a flex column, so until desk-sheet-page.css put it back in block
// flow on the page, a text part crossing a foot moved whole and one taller
// than a page ran over it. These load the stylesheets' own rules, so the
// cascade decides it as a browser's would.

const STYLES = {
  "desk.css": readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8"),
  "desk-sheet-page.css": readFileSync(new URL("../src/styles/desk-sheet-page.css", import.meta.url), "utf8"),
};

/** The rule whose selector list is exactly `selector`, whole, from one of STYLES. */
function cssRule(file, selector) {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = STYLES[file].match(new RegExp(`(?:^|\\})\\s*${esc}\\s*\\{([^}]*)\\}`, "m"));
  assert.ok(m, `no rule for ${selector} in ${file}`);
  return `${selector} {${m[1]}}`;
}

const EDITOR_FLEX = cssRule("desk.css", ".desk-rich-editor");
const ON_THE_PAGE = [
  cssRule("desk-sheet-page.css", ".desk-sheet__page .desk-rich-editor"),
  cssRule("desk-sheet-page.css", ".desk-sheet__page :is(p, li)"),
  cssRule("desk-sheet-page.css", ".desk-sheet__page .desk-rich:is([data-empty], [data-hint])"),
];

/** A sheet's page holding one text part, its paragraph of `words` one a line from `top`, `height` each, under `rules`; `mark` an attribute on its text (data-empty, data-hint). */
function textPart(words, top, height, rules, mark) {
  const style = document.head.appendChild(document.createElement("style"));
  style.textContent = rules.join("\n");
  const article = document.body.appendChild(document.createElement("article"));
  article.className = "desk-sheet__page";
  Object.defineProperty(article, "offsetHeight", { value: 1000, configurable: true });
  const bottom = top + words.length * height;
  at(article, 0, Math.max(bottom, 1100));
  const add = (parent, tag, className) => at(parent.appendChild(Object.assign(document.createElement(tag), { className })), top, bottom);
  const part = add(article, "div", "desk-sheet__module desk-sheet__module--text");
  const editor = add(part, "div", "desk-rich-editor");
  const rich = add(editor, "div", "desk-rich");
  rich.contentEditable = "true";
  if (mark) rich.setAttribute(mark, "");
  const p = add(rich, "p", "");
  p.textContent = words.join(" ");
  const text = p.textContent;
  const own = Object.getOwnPropertyDescriptor(Range.prototype, "getBoundingClientRect");
  Range.prototype.getBoundingClientRect = function () {
    const before = this.startContainer === p.firstChild ? this.startOffset : Infinity;
    const t = top + (text.slice(0, before).split(" ").length - 1) * height;
    return { top: t, bottom: t + height, height, left: 0, right: 8, width: 8, x: 0, y: t };
  };
  const done = () => {
    if (own) Object.defineProperty(Range.prototype, "getBoundingClientRect", own);
    else delete Range.prototype.getBoundingClientRect;
    article.remove();
    style.remove();
  };
  return { article, editor, rich, p, done };
}

test("paginate: a text part on a sheet's page breaks between its lines, keeping three on either side, as its paper does", () => {
  assert.match(EDITOR_FLEX, /display:\s*flex/, "desk.css's editor is the flex column the page undoes");
  // Seven lines from 810: the sixth (960 to 990) crosses page 1's foot at 984.
  const { article, editor, rich, p, done } = textPart(WORDS, 810, 30, [EDITOR_FLEX, ...ON_THE_PAGE]);
  try {
    assert.equal(getComputedStyle(editor).display, "block");
    assert.equal(paginate(article, PAPER), 2);
    assert.equal(gapBefore(editor), null, "the part stays where it falls");
    assert.equal(gapBefore(rich), null);
    assert.equal(firstOnNextPage(p), "epsilon", "the page's orphans and widows, 3, begin page 2 three lines back");
    assert.equal(p.querySelectorAll(".sheet-page-gap").length, 1);
  } finally {
    done();
  }
});

test("paginate: left a flex column (desk.css alone), the same part moves whole to the next page", () => {
  const { article, editor, p, done } = textPart(WORDS, 810, 30, [EDITOR_FLEX]);
  try {
    assert.equal(paginate(article, PAPER), 2);
    // Before the part, which the editor begins (E292).
    assert.ok(gapBefore(editor.parentNode), "the spacer goes before the part");
    assert.equal(p.querySelector(".sheet-page-gap"), null, "and nothing breaks its words");
  } finally {
    done();
  }
});

test("paginate: a part showing its prompt or a heading's hint, drawn after its words where no line is read, moves whole", () => {
  for (const mark of ["data-empty", "data-hint"]) {
    const { article, rich, p, done } = textPart(WORDS, 810, 30, [EDITOR_FLEX, ...ON_THE_PAGE], mark);
    try {
      assert.equal(paginate(article, PAPER), 2);
      // Before the part, which its text begins (E292).
      assert.ok(gapBefore(rich.parentNode.parentNode), `${mark}: the spacer goes before the part`);
      assert.equal(p.querySelector(".sheet-page-gap"), null, `${mark}: and nothing breaks it`);
    } finally {
      done();
    }
  }
});

test("paginate: a paragraph that begins its page, and so can't move, breaks where its line crosses", () => {
  // Lines 300px tall from page 1's text top: the fourth (972 to 1272) crosses,
  // and three lines can't both stay and begin page 2.
  const { article, p, done } = paragraph(WORDS.slice(0, 4), 72, 300, 3);
  try {
    assert.equal(paginate(article, PAPER), 2);
    assert.equal(gapBefore(p), null);
    assert.equal(firstOnNextPage(p), "delta");
  } finally {
    done();
  }
});

// E296: a Leader only part's tag is a line of its own before its words
// (`p.desk-sheet__only` on the page, an inline box on paper). At 18pt a
// passage whose words moved to the next page left "Leader only" at the
// foot of the page before.

test("paginate: a part's Leader only tag goes to the next page with the words after it (E296)", () => {
  const style = document.head.appendChild(document.createElement("style"));
  // happy-dom computes an element's float as "", which the paginator would
  // read as a floated figure to take along: a browser's default is "none".
  style.textContent = `.desk-sheet__page * { float: none; }\n${cssRule("desk-sheet-page.css", ".desk-sheet__page .desk-sheet__only")}`;
  const article = document.body.appendChild(document.createElement("article"));
  article.className = "desk-sheet__page";
  Object.defineProperty(article, "offsetHeight", { value: 1000, configurable: true });
  at(article, 0, 1100);
  const add = (parent, tag, className, top, bottom) =>
    at(parent.appendChild(Object.assign(document.createElement(tag), { className })), top, bottom);
  add(article, "div", "", 0, 880);
  const part = add(article, "div", "desk-sheet__module desk-sheet__module--passage", 900, 1100);
  const tag = add(part, "p", "desk-sheet__only", 905, 930);
  // The passage's reference and words, which move whole (its first lines and
  // what keeps with them).
  const words = add(part, "div", "desk-sheet__words", 935, 1100);
  words.style.breakInside = "avoid";
  try {
    assert.equal(getComputedStyle(tag).breakAfter, "avoid");
    assert.equal(paginate(article, PAPER), 2);
    assert.ok(gapBefore(part), "the spacer goes before the part, tag and all");
    assert.equal(part.querySelector(".sheet-page-gap"), null, "nothing of the part stays on page 1");
    // Without the rule the tag stayed behind, the words going on alone.
    style.textContent = ".desk-sheet__page * { float: none; }";
    paginate(article, PAPER);
    assert.equal(gapBefore(part), null);
    assert.ok(gapBefore(words), "the old break: between the tag and its words");
  } finally {
    article.remove();
    style.remove();
  }
});

test("the paper's Leader only tag keeps the block after it (E296), where Chrome's print broke between them", () => {
  const css = readFileSync(new URL("../src/styles/sheet-copy.css", import.meta.url), "utf8");
  const m = css.match(/(?:^|\})\s*\.sheet-copy > section > \.sheet-copy__tag \+ \*\s*\{([^}]*)\}/m);
  assert.ok(m, "no rule for the block after a part's tag in sheet-copy.css");
  const style = document.head.appendChild(document.createElement("style"));
  style.textContent = `.sheet-copy > section > .sheet-copy__tag + * {${m[1]}}`;
  const copy = document.body.appendChild(document.createElement("article"));
  copy.className = "sheet-copy";
  copy.innerHTML = `
    <section class="sheet-copy__text"><span class="sheet-copy__tag">Leader only</span><div class="desk-rich"><p>Words</p></div></section>
    <section class="sheet-copy__space"><span class="sheet-copy__tag">Leader only</span><div class="sheet-copy__lines"></div></section>
    <section class="sheet-copy__text"><div class="desk-rich"><p>No tag</p></div></section>`;
  try {
    const [text, space, plain] = copy.querySelectorAll("section");
    assert.equal(getComputedStyle(text.querySelector(".desk-rich")).breakBefore, "avoid", "a text part's words");
    assert.equal(getComputedStyle(space.querySelector(".sheet-copy__lines")).breakBefore, "avoid", "a space's lines");
    assert.notEqual(getComputedStyle(plain.querySelector(".desk-rich")).breakBefore, "avoid", "a part with no tag breaks as before");
  } finally {
    copy.remove();
    style.remove();
  }
});
