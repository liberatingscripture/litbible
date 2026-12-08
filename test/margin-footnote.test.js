// A footnote opened from its letter on the Read page (SITE-FEATHERBOA.md,
// "The margin"; RP-11 to RP-18, RP-26, BS-16, BS-17, WB-21;
// src/scripts/margin-footnote.js): in the 320 margin beside its line where
// the window has one, else the popover; one at a time, swapped by another
// letter, closed by its ×, Escape, or a press elsewhere; the whole note,
// scrolling inside itself past the window's height; "See in footnotes →" at its
// foot, which Study, or on a phone or a tablet the Go deeper sheet
// (go-deeper-sheet.js; test/go-deeper-sheet.test.js), may answer, else it
// goes to the list. On the Read page's three panes (BVJ, 2026-11-29) it
// hovers over the left pane where that holds it, else over the Notebook's.
// happy-dom has no layout, so the text's and the letter's boxes are
// stand-ins the test sets. Compare ids and booleans, never two elements.

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { resetDom, window } from "./helpers/browser-env.mjs";

let small = false;
window.matchMedia = (q) => ({ matches: /max-width:\s*699px/.test(q) ? small : false, addEventListener() {}, removeEventListener() {} });
globalThis.matchMedia = window.matchMedia;

const { leftSpot, marginSpot, marginTop, FOOTNOTE_LEAST, MARGIN_EDGE, TAB_ROOM } = await import("../src/scripts/margin-footnote.js");
const { attachChapter } = await import("../src/scripts/chapter-tools.js");
const { closePanel, currentPanel, keepClearOfDock } = await import("../src/scripts/lit-panel.js");
const notes = await import("../src/lib/desk-notes.mjs");

const repo = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const root = document.documentElement;
let viewport = 1425;
Object.defineProperty(root, "clientWidth", { configurable: true, get: () => viewport });
Object.defineProperty(window, "innerHeight", { configurable: true, get: () => 900 });
Object.defineProperty(window, "innerWidth", { configurable: true, get: () => viewport + 15 });

beforeEach(() => {
  resetDom();
  small = false;
  viewport = 1425;
  for (const a of ["data-desk", "data-desk-panel", "data-desk-panes", "data-desk-shown"]) root.removeAttribute(a);
});

afterEach(() => closePanel({ force: true }));

/**
 * A chapter's text and its footnote list. `prefix` makes it a chapter read on
 * into (its ids prefixed, each letter keeping the plain id in data-fn).
 */
function chapter({ prefix = "", textRight = 992.5 } = {}) {
  const article = document.createElement("article");
  article.className = prefix ? "read-on__chapter" : "chapter";
  if (!prefix) {
    article.dataset.lastReadBook = "john";
    article.dataset.lastReadChapter = "3";
  }
  article.innerHTML = `
    <div class="chapter-paragraphs">
      <p><span data-verse="1"><sup class="vn" id="${prefix}v1">1</sup>Words<sup class="fn-ref"><a href="#${prefix}fn-a" id="${prefix}fnref-a" data-fn="fn-a">a</a></sup>
      and more<sup class="fn-ref"><a href="#${prefix}fn-b" id="${prefix}fnref-b" data-fn="fn-b">b</a></sup>.</span></p>
    </div>
    <div class="footnotes-wrap"><ol class="footnotes">
      <li id="${prefix}fn-a"><div class="fn-body"><p>The first note, whole.</p></div></li>
      <li id="${prefix}fn-b"><div class="fn-body"><p>The second note.</p></div></li>
    </ol></div>`;
  document.body.append(article);
  const text = article.querySelector(".chapter-paragraphs");
  text.getBoundingClientRect = () => ({ left: textRight - 660, right: textRight, top: 0, bottom: 2000, width: 660, height: 2000, x: textRight - 660, y: 0 });
  for (const a of article.querySelectorAll(".fn-ref a")) {
    a.getBoundingClientRect = () => ({ left: 500, right: 506, top: 300, bottom: 314, width: 6, height: 14, x: 500, y: 300 });
  }
  return { article, text, letter: (l) => article.querySelector(`#${prefix}fnref-${l}`), note: (l) => article.querySelector(`#${prefix}fn-${l}`) };
}

const panel = () => document.querySelector(".lit-panel");
const panels = () => document.querySelectorAll(".lit-panel").length;
const click = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
const link = () => [...panel().querySelectorAll("a")].find((x) => x.textContent === "See in footnotes");

// ---------- Where it opens ----------

test("the margin's spot: --space-5 right of the text, the margin's 296 wide, narrower to the room, and none under the least", () => {
  assert.deepEqual(marginSpot({ textRight: 992.5, viewport: 1425 }), { left: 1016.5, width: 296 });
  // An 1100px window (a 1085px page) keeps the 320 margin (SZ-20): with the
  // Notebook closed the text ends at 765 and the footnote is the margin's
  // less the window's edge.
  assert.deepEqual(marginSpot({ textRight: 765, viewport: 1085 }), { left: 789, width: 1085 - MARGIN_EDGE - 789 });
  assert.equal(marginSpot({ textRight: 765, viewport: 1085 }).width, 280);
  // With it minimized the column moves 16px for it and its tab takes its room.
  const tabbed = marginSpot({ textRight: 749, viewport: 1085, tab: true });
  assert.equal(tabbed.left, 773);
  assert.equal(tabbed.width, 1085 - MARGIN_EDGE - TAB_ROOM - 773);
  // The panel showing: the footnote floats over it, so only the window's edge counts.
  assert.equal(marginSpot({ textRight: 749, viewport: 1085 }).width, 296);
  // A 1099px window is a tablet's: the text is centered and the margin too narrow.
  assert.equal(marginSpot({ textRight: 872, viewport: 1084 }), null);
  const least = 992.5 + 24 + FOOTNOTE_LEAST + MARGIN_EDGE;
  assert.equal(marginSpot({ textRight: 992.5, viewport: least }).width, FOOTNOTE_LEAST);
  assert.equal(marginSpot({ textRight: 992.5, viewport: least - 1 }), null);
});

test("it keeps the reader's notes' width, edge, and tab room (src/lib/desk-notes.mjs)", () => {
  assert.equal(MARGIN_EDGE, notes.EDGE);
  assert.equal(TAB_ROOM, notes.TAB_ROOM);
  assert.equal(marginSpot({ textRight: 0, viewport: 10000 }).width, notes.NOTE_WIDTH);
  assert.equal(marginSpot({ textRight: 0, viewport: 10000 }).left, notes.NOTE_GAP);
});

test("the left pane's spot: mirrored, its right edge --space-5 left of the text, the margin's 296 wide, narrower to the room, and none under the least", () => {
  // A wide window: the pane holds the whole width.
  assert.deepEqual(leftSpot({ textLeft: 400 }), { left: 400 - 24 - 296, width: 296 });
  // A 1440px window: the text starts at 332.5, and the window's edge takes a little.
  assert.deepEqual(leftSpot({ textLeft: 332.5 }), { left: MARGIN_EDGE, width: 332.5 - 24 - MARGIN_EDGE });
  // Narrower, it keeps MARGIN_EDGE from the window's left edge.
  const least = 24 + FOOTNOTE_LEAST + MARGIN_EDGE;
  assert.deepEqual(leftSpot({ textLeft: least }), { left: MARGIN_EDGE, width: FOOTNOTE_LEAST });
  // Folded toward its icons, the pane holds no footnote: it goes over the right pane.
  assert.equal(leftSpot({ textLeft: least - 1 }), null);
  assert.equal(leftSpot({ textLeft: 89 }), null, "an 1100px window");
  // The note a circle opens there keeps the same least (desk-notes.mjs).
  assert.equal(notes.PANE_POP_LEAST, FOOTNOTE_LEAST);
});

test("a note opened from its circle lies where a footnote does, over either pane (desk-notes.mjs's panePopover)", () => {
  const circle = (textLeft) => notes.paneIcons({ textLeft }).circleLeft;
  const pop = (textLeft, textRight, viewport) =>
    notes.panePopover({ circleLeft: circle(textLeft), circleTop: 300, height: 100, textRight, viewport, viewBottom: 900 });
  // Over the left pane at 1440: its right edge nearer the circles than the
  // footnote's, beside the same text.
  const wide = pop(332.5, 992.5, 1425);
  assert.equal(wide.side, "left");
  assert.ok(leftSpot({ textLeft: 332.5 }));
  // Where the left pane holds neither (1280 and 1100), both open over the
  // Notebook from one spot, one width.
  for (const [textLeft, textRight, viewport] of [[252.5, 912.5, 1265], [89, 749, 1085]]) {
    assert.equal(leftSpot({ textLeft }), null);
    const note = pop(textLeft, textRight, viewport);
    const footnote = marginSpot({ textRight, viewport });
    assert.equal(note.side, "right");
    assert.deepEqual({ left: note.left, width: note.width }, footnote, `at a ${viewport}px page`);
  }
});

test("its top is level with the letter's line, moved up to keep its foot in the window, never above its top", () => {
  assert.equal(marginTop({ lineTop: 300, height: 200, viewH: 900 }), 300);
  assert.equal(marginTop({ lineTop: 800, height: 200, viewH: 900 }), 900 - 12 - 200);
  assert.equal(marginTop({ lineTop: 300, height: 2000, viewH: 900 }), 12, "taller than the window: from its top, scrolling inside");
  assert.equal(marginTop({ lineTop: -40, height: 100, viewH: 900 }), 12);
});

// ---------- Opening, swapping, closing ----------

test("a letter opens its footnote in the margin beside its line, whole, with its grip and “See in footnotes →”", () => {
  const ch = chapter();
  attachChapter(ch.text);
  click(ch.letter("a"));
  const p = panel();
  assert.ok(p, "a panel opened");
  assert.equal(p.classList.contains("lit-panel--margin"), true);
  assert.equal(p.classList.contains("lit-panel--fn"), true);
  assert.equal(p.style.left, "1016.5px");
  assert.equal(p.style.width, "296px");
  assert.equal(p.style.top, "307px", "level with the letter's line");
  // Headed as both apps head a footnote (BDR, 2026-12-01, E234): the letter
  // in its box, the word it hangs on as the panel's name, and its verse.
  assert.equal(p.querySelector(".lit-fn-letter").textContent, "a");
  assert.equal(p.querySelector(".lit-fn-letter").getAttribute("aria-hidden"), "true", "the panel's own name says the letter");
  assert.equal(p.querySelector(".lit-panel__heading").textContent, "“Words”");
  assert.equal(p.querySelector(".lit-fn-head__ref").textContent, "John 3:1");
  assert.equal(p.getAttribute("aria-label"), "Footnote a, John 3:1");
  const parts = ["lit-panel__grip", "lit-fn-letter", "lit-fn-head__names", "lit-panel__close"];
  assert.deepEqual(
    [...p.querySelector(".lit-panel__header").children].map((n) => parts.find((c) => n.classList.contains(c)) ?? n.className),
    parts,
    "the grip, the letter, the names, then the ×",
  );
  assert.match(p.querySelector(".lit-panel__body").textContent, /The first note, whole\./);
  assert.ok(link(), "“See in footnotes →” at its foot");
  assert.equal(link().getAttribute("href"), "#fn-a");
  assert.equal(link().classList.contains("kit-btn") && link().classList.contains("kit-btn--plain"), true, "the kit's plain button");
  assert.equal(/Read the whole note/.test(p.textContent), false);
  const header = p.querySelector(".lit-panel__header");
  assert.equal(header.classList.contains("lit-panel__header--drag"), true, "it drags by its header");
  assert.ok(header.querySelector(".lit-panel__grip"));
  assert.equal(p.querySelector(".lit-panel__close").classList.contains("kit-icon"), true, "its × is the kit's icon alone");
  assert.equal(currentPanel()?.trigger?.id, "fnref-a");
});

test("another letter swaps it; its own letter again closes it", () => {
  const ch = chapter();
  attachChapter(ch.text);
  click(ch.letter("a"));
  click(ch.letter("b"));
  assert.equal(panels(), 1, "one at a time");
  assert.equal(panel().querySelector(".lit-panel__heading").textContent, "“more”");
  assert.equal(panel().querySelector(".lit-fn-letter").textContent, "b");
  click(ch.letter("b"));
  assert.equal(panels(), 0);
});

test("opening a letter's footnote says so (lit:footnote-open), naming the note on the page and its chapter, for the Notebook's Footnotes tab (E269)", () => {
  const own = chapter();
  const later = chapter({ prefix: "john-4-" });
  attachChapter(own.text);
  attachChapter(later.text, { book: "john", chapter: 4, label: "John 4" });
  const heard = [];
  const hear = (e) => heard.push([e.detail.id, e.detail.book, e.detail.chapter]);
  document.addEventListener("lit:footnote-open", hear);
  try {
    click(own.letter("a"));
    click(own.letter("a")); // its own letter again closes it: nothing opened
    click(later.letter("b"));
  } finally {
    document.removeEventListener("lit:footnote-open", hear);
  }
  assert.deepEqual(heard, [["fn-a", "john", 3], ["john-4-fn-b", "john", 4]]);
});

test("its ×, Escape, and a press elsewhere close it", () => {
  const ch = chapter();
  attachChapter(ch.text);
  click(ch.letter("a"));
  click(panel().querySelector(".lit-panel__close"));
  assert.equal(panels(), 0, "×");
  click(ch.letter("a"));
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(panels(), 0, "Escape");
  click(ch.letter("a"));
  click(document.body);
  assert.equal(panels(), 0, "a press elsewhere");
});

test("Study's Pin is offered before it is placed, with the note named as today", () => {
  const ch = chapter();
  attachChapter(ch.text);
  let seen = null;
  const listen = (e) => {
    seen = { id: e.detail.note.id, book: e.detail.book ?? null, inPanel: e.detail.panel.classList.contains("lit-panel--fn") };
    const pin = document.createElement("button");
    pin.className = "test-pin";
    e.detail.panel.append(pin);
  };
  document.addEventListener("lit:footnote-actions", listen);
  click(ch.letter("a"));
  document.removeEventListener("lit:footnote-actions", listen);
  assert.deepEqual(seen, { id: "fn-a", book: null, inPanel: true });
  assert.ok(panel().querySelector(".test-pin"));
});

test("it floats over the Notebook: the Notebook growing doesn't push it aside (BS-16)", () => {
  const ch = chapter();
  attachChapter(ch.text);
  root.setAttribute("data-desk-panel", "open");
  root.setAttribute("data-desk-shown", "");
  root.style.setProperty("--desk-dock-width", "420px");
  click(ch.letter("a"));
  const left = panel().style.left;
  keepClearOfDock();
  assert.equal(panel().style.left, left);
  root.style.removeProperty("--desk-dock-width");
});

test("the minimized Notebook's tab narrows it; with no room it opens as the popover, whole, with the same link (RP-26)", () => {
  root.setAttribute("data-desk-panel", "open"); // minimized: no data-desk-shown
  viewport = 1085; // an 1100px window, the column moved 16px for the Notebook
  let ch = chapter({ textRight: 749 });
  attachChapter(ch.text);
  click(ch.letter("a"));
  assert.equal(panel().classList.contains("lit-panel--margin"), true);
  assert.equal(panel().style.width, `${1085 - 16 - 40 - 773}px`);
  closePanel({ force: true });
  resetDom();
  viewport = 1084; // a tablet's 1099px window: the column centered, unmoved
  root.removeAttribute("data-desk-panel");
  ch = chapter({ textRight: 872 });
  attachChapter(ch.text);
  click(ch.letter("a"));
  assert.equal(panel().classList.contains("lit-panel--margin"), false, "the popover");
  assert.equal(panel().classList.contains("lit-panel--fn"), true);
  assert.ok(link(), "the same “See in footnotes →”");
  assert.equal(panel().querySelector(".lit-panel__header").classList.contains("lit-panel__header--drag"), true, "it drags too");
});

test("on a phone (under 700px) it is the bottom sheet, with the link, a handle and no grip, and its word marked until it closes (PH-21)", () => {
  small = true;
  const marks = new Map();
  globalThis.Highlight = class {
    constructor(...ranges) {
      this.ranges = ranges;
    }
  };
  const highlights = CSS.highlights;
  CSS.highlights = marks;
  try {
    const ch = chapter();
    attachChapter(ch.text);
    click(ch.letter("a"));
    assert.equal(panel().classList.contains("lit-panel--sheet"), true);
    assert.ok(link());
    assert.equal(panel().querySelector(".lit-panel__grip"), null);
    assert.ok(panel().querySelector(":scope > .sheet-handle"), "a handle at its top");
    assert.equal(marks.get("lit-fn-word")?.ranges[0].toString(), "Words", "the word before its letter");
    click(ch.letter("b"));
    assert.equal(marks.get("lit-fn-word")?.ranges[0].toString(), "more", "another letter marks its own word");
    panel().querySelector(".lit-panel__close").click();
    assert.equal(marks.has("lit-fn-word"), false, "closing takes the mark away");
  } finally {
    CSS.highlights = highlights;
    delete globalThis.Highlight;
  }
});

test("the phone's sheet dims the page and holds the bars while open; Escape closes it, with focus back on its letter", () => {
  small = true;
  const ch = chapter();
  attachChapter(ch.text);
  click(ch.letter("a"));
  assert.equal(panel().classList.contains("lit-panel--sheet"), true);
  assert.ok(document.querySelector(".sheet-scrim"), "the page dimmed");
  assert.equal(root.hasAttribute("data-sheet-open"), true, "the bars held");
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(panels(), 0, "Escape");
  assert.equal(root.hasAttribute("data-sheet-open"), false, "the bars let go");
  assert.equal(document.activeElement?.id, "fnref-a", "focus back on its letter");
});

// ---------- "See in footnotes →" ----------

test("“See in footnotes →” asks first: Study answering it opens the note there, and the footnote closes", () => {
  const ch = chapter();
  attachChapter(ch.text);
  click(ch.letter("a"));
  let detail = null;
  const answer = (e) => {
    detail = { ...e.detail, cancelable: e.cancelable };
    e.preventDefault();
  };
  document.addEventListener("lit:footnote-home", answer);
  click(link());
  document.removeEventListener("lit:footnote-home", answer);
  assert.deepEqual(detail, { id: "fn-a", book: "john", chapter: 3, cancelable: true });
  assert.equal(panels(), 0, "closed");
  assert.equal(window.location.hash, "", "the address is left alone");
});

test("left alone, it goes to the note in the list, and focus with it", () => {
  const ch = chapter();
  attachChapter(ch.text);
  const note = ch.note("a");
  note.getClientRects = () => [{ top: 0 }];
  let scrolled = false;
  note.scrollIntoView = () => (scrolled = true);
  click(ch.letter("a"));
  click(link());
  assert.equal(panels(), 0);
  assert.equal(scrolled, true);
  assert.equal(window.location.hash, "#fn-a");
  assert.equal(document.activeElement?.id, "fn-a");
});

test("left alone with the list out of the flow, it stays open rather than go nowhere", () => {
  const ch = chapter();
  attachChapter(ch.text);
  ch.note("a").getClientRects = () => [];
  click(ch.letter("a"));
  click(link());
  assert.equal(panels(), 1);
});

test("on a chapter read on into, the event names that chapter and the note's id on the page, and the address stays", () => {
  chapter();
  const four = chapter({ prefix: "john-4-" });
  attachChapter(four.text, { book: "john", chapter: 4, label: "John 4" });
  let pinFor = null;
  const pins = (e) => (pinFor = { id: e.detail.note.id, book: e.detail.book, chapter: e.detail.chapter });
  document.addEventListener("lit:footnote-actions", pins);
  click(four.letter("a"));
  document.removeEventListener("lit:footnote-actions", pins);
  assert.deepEqual(pinFor, { id: "fn-a", book: "john", chapter: 4 }, "Pin names the note by its own page's id");
  assert.equal(panel().querySelector(".lit-fn-head__ref").textContent, "John 4:1", "the header names the chapter read on into");
  assert.equal(link().getAttribute("href"), "#john-4-fn-a");
  let detail = null;
  const listen = (e) => (detail = e.detail);
  document.addEventListener("lit:footnote-home", listen);
  four.note("a").getClientRects = () => [{ top: 0 }];
  four.note("a").scrollIntoView = () => {};
  click(link());
  document.removeEventListener("lit:footnote-home", listen);
  assert.deepEqual(detail, { id: "john-4-fn-a", book: "john", chapter: 4 });
  assert.equal(window.location.hash, "", "a chapter read on into leaves the address alone");
  assert.equal(document.activeElement?.id, "john-4-fn-a");
});

test("a letter with no word before it, or on a page with no chapter, heads its card with what it has", () => {
  // The letter first in the text: no word, so the reference is the name.
  const ch = chapter();
  const first = ch.text.querySelector("p");
  first.innerHTML = `<span data-verse="2"><sup class="fn-ref"><a href="#fn-a" id="fnref-a" data-fn="fn-a">a</a></sup> Words.</span>`;
  first.querySelector("a").getBoundingClientRect = () => ({ left: 500, right: 506, top: 300, bottom: 314, width: 6, height: 14, x: 500, y: 300 });
  attachChapter(ch.text);
  click(ch.letter("a"));
  assert.equal(panel().querySelector(".lit-panel__heading").textContent, "John 3:2");
  assert.equal(panel().querySelector(".lit-fn-head__ref"), null, "no second line saying it again");
  closePanel({ force: true });
  // No chapter on the page and no word: "Footnote a," as before.
  delete ch.article.dataset.lastReadBook;
  click(ch.letter("a"));
  assert.equal(panel().querySelector(".lit-panel__heading").textContent, "Footnote a");
  assert.equal(panel().getAttribute("aria-label"), "Footnote a");
});

// ---------- The styles ----------

test("the styles: it stops at the window's edges and scrolls inside itself; in the margin it slides in at Settled, the popover at Quick", () => {
  const css = readFileSync(join(repo, "src/styles/reading-page.css"), "utf8");
  assert.match(css, /\.lit-panel--fn:not\(\.lit-panel--sheet\)\s*\{\s*max-height:\s*var\(--window-room, calc\(100dvh - 2 \* var\(--space-3\)\)\);/);
  assert.match(css, /\.lit-panel--margin\s*\{[^}]*animation:\s*lit-fn-in var\(--dur-settled\) var\(--ease\);/);
  const global = readFileSync(join(repo, "src/styles/global.css"), "utf8");
  // The popover rises at Quick as every panel beside its trigger does (Q194).
  assert.match(global, /\n\.lit-panel--rise \{\s*animation:\s*lit-panel-rise var\(--dur-quick\) var\(--ease\);/);
  assert.match(global, /\n\.lit-panel\s*\{[^}]*overflow-y:\s*auto;/);
});

test("no “Read the whole note” anywhere (RP-18)", () => {
  const found = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(js|mjs|ts|astro|md)$/.test(name) && /Read the whole note/.test(readFileSync(p, "utf8"))) found.push(p);
    }
  };
  walk(join(repo, "src"));
  assert.deepEqual(found, []);
});

// ---------- The Read page's three panes ----------

test("on the three panes a letter opens its footnote over the left pane, sliding in from the text's side", () => {
  root.setAttribute("data-desk", "on");
  root.setAttribute("data-desk-panel", "open");
  root.setAttribute("data-desk-shown", "");
  root.setAttribute("data-desk-panes", "");
  const ch = chapter(); // the text from 332.5 to 992.5, as at 1440
  attachChapter(ch.text);
  click(ch.letter("a"));
  const p = panel();
  assert.equal(p.classList.contains("lit-panel--margin"), true);
  assert.equal(p.classList.contains("lit-panel--left"), true);
  assert.equal(p.style.left, `${MARGIN_EDGE}px`);
  assert.equal(p.style.width, `${332.5 - 24 - MARGIN_EDGE}px`, "its right edge --space-5 left of the text");
  assert.equal(p.style.top, "307px", "level with the letter's line");
});

test("on the three panes, where the left pane holds too little, it hovers over the right pane instead", () => {
  root.setAttribute("data-desk", "on");
  root.setAttribute("data-desk-panel", "open");
  root.setAttribute("data-desk-shown", "");
  root.setAttribute("data-desk-panes", "");
  viewport = 1185; // a 1200px window: the text from 205 to 865
  const ch = chapter({ textRight: 865 });
  attachChapter(ch.text);
  click(ch.letter("a"));
  const p = panel();
  assert.equal(p.classList.contains("lit-panel--left"), false);
  assert.equal(p.style.left, `${865 + 24}px`, "--space-5 right of the text, over the Notebook");
  assert.equal(p.style.width, `${1185 - MARGIN_EDGE - 865 - 24}px`);
});

test("a box with its own edge (Study's LIT tab) never takes the left pane's spot", async () => {
  root.setAttribute("data-desk-panes", "");
  const { openFootnote } = await import("../src/scripts/margin-footnote.js");
  const ch = chapter();
  openFootnote({ a: ch.letter("a"), note: ch.note("a"), noteId: "fn-a", container: ch.text, edge: 1400 });
  assert.equal(panel().classList.contains("lit-panel--left"), false);
  assert.equal(panel().style.left, "1016.5px");
});
