// What is cut off and scrolls fades at its cut edge while there is more to
// come, the same everywhere (src/scripts/scroll-fade.js, global.css's "What is
// cut off and scrolls"; BVJ, 2026-12-01, for BDR's E246: “that's the site's
// convention for things that scroll because they're cut off. Ensure that it's
// how things behave sitewide,” and “Fade alone”). src/styles/CLAUDE.md, "What
// is cut off fades."

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom, window } from "./helpers/browser-env.mjs";
import { declarations, scriptSources, splitTop, styleSources } from "./helpers/featherboa-css.mjs";

const { BOXES, CARDS, PANES, ROWS, startScrollFade } = await import("../src/scripts/scroll-fade.js");

// ---------- every rule that makes a box scroll ----------

const COLUMN = "a whole column or pane";
const WIDE = "a wide thing, scrolled sideways";
const OWN = "its own fade";

/** What scrolls with no fade from the script, each with why. A text field's
 *  scrolling is the browser's own, so no rule of ours names one. */
const NO_FADE = {
  ".desk-beside__body": COLUMN,
  ".desk-dp__content": COLUMN,
  ".desk-greek__scroller": COLUMN,
  ".desk-lit__scroll": COLUMN,
  ".desk-pane__body": COLUMN,
  ".desk-pane__empty": COLUMN,
  ".desk-panel__body": COLUMN,
  ".desk-sheet": COLUMN,
  ".desk-sheet__desk": COLUMN,
  ".desk-side__places": COLUMN,
  ".desk-stab__entry": COLUMN,
  ".desk-stab__main": COLUMN,
  ".desk-ws__panes": COLUMN,
  ".nbhelp__toc": COLUMN,
  ".present-screen": COLUMN,
  ".article__body pre": WIDE,
  ".card-carousel__track": WIDE,
  ".sheets-page__paper": WIDE,
  ".fit-season-nav": OWN,
  ".welcome-dialog": "on no page",
};

/** A selector with its `:is()` written out: `.a :is(.b, .c)` as `.a .b` and `.a .c`. */
function writtenOut(selector) {
  const at = selector.indexOf(":is(");
  if (at < 0) return [selector];
  let depth = 0;
  let end = at + 3;
  do {
    if (selector[end] === "(") depth++;
    if (selector[end] === ")") depth--;
    end++;
  } while (depth);
  const inside = splitTop(selector.slice(at + 4, end - 1));
  return inside.flatMap((one) => writtenOut(selector.slice(0, at) + one + selector.slice(end)));
}

/** What a selector styles: its last compound, without its states or its `--modifiers`. */
function styled(selector) {
  const plain = selector.replace(/:(?:not|has|where)\([^()]*\)/g, "").replace(/::?[a-z-]+(?:\([^()]*\))?/g, "");
  const last = plain.trim().split(/[\s>+~]+/).at(-1);
  return { last, classes: [...last.matchAll(/\.([\w-]+?)(?:--[\w-]+)?(?![\w-])/g)].map((m) => `.${m[1]}`) };
}

/** Every box a stylesheet makes scroll: { rel, line, selector, sideways, last, classes }. */
function scrollers() {
  const out = [];
  for (const { rel, css } of styleSources()) {
    for (const d of declarations(css)) {
      if (!/^overflow(?:-[xy])?$/.test(d.prop) || !/\b(?:auto|scroll)\b/.test(d.value)) continue;
      const rule = d.context.filter((p) => !p.startsWith("@")).at(-1);
      for (const selector of splitTop(rule).flatMap(writtenOut)) {
        out.push({ rel, line: d.line, selector, sideways: d.prop === "overflow-x", ...styled(selector) });
      }
    }
  }
  return out;
}

const matches = (box, name) => box.selector === name || (!name.includes(" ") && box.classes.includes(name));

test("every box a stylesheet makes scroll fades where it is cut off, or is one of the few that don't", () => {
  const found = scrollers();
  assert.ok(found.length > 40, "the stylesheets were read");
  const named = [...BOXES, ...CARDS, ...ROWS, ...Object.keys(NO_FADE)];
  for (const box of found) {
    assert.ok(
      named.some((name) => matches(box, name)),
      `${box.rel}:${box.line}: ${box.selector} scrolls. Name it in scroll-fade.js (BOXES, CARDS, or ROWS), so what it cuts off fades (src/styles/CLAUDE.md, "What is cut off fades")`,
    );
  }
});

test("a name in either list is a box that scrolls, and in one list alone", () => {
  const found = scrollers();
  const lists = [...BOXES, ...CARDS, ...ROWS, ...Object.keys(NO_FADE)];
  for (const name of lists) assert.ok(found.some((box) => matches(box, name)), `${name} scrolls nowhere`);
  assert.equal(new Set(lists).size, lists.length, "each is named once");
  for (const name of [...BOXES, ...CARDS]) {
    assert.ok(found.some((box) => matches(box, name) && !box.sideways), `${name} scrolls up and down`);
  }
  for (const name of ROWS) assert.ok(found.some((box) => matches(box, name) && box.sideways), `${name} scrolls sideways`);
});

test("every pane that keeps a wheel to itself is told when it has nothing to scroll (Q423)", () => {
  const holds = new Set();
  let passes = [];
  for (const { css } of styleSources()) {
    for (const d of declarations(css)) {
      if (d.prop !== "overscroll-behavior") continue;
      const rule = d.context.filter((p) => !p.startsWith("@")).at(-1);
      const written = splitTop(rule).flatMap(writtenOut);
      if (d.value === "contain") for (const one of written.flatMap((w) => styled(w).classes)) holds.add(one);
      if (d.value === "auto" && rule.includes("[data-still]")) passes = written;
    }
  }
  const panes = Object.keys(NO_FADE).filter((name) => NO_FADE[name] === COLUMN && holds.has(name));
  assert.deepEqual([...PANES].sort(), panes.sort());
  assert.deepEqual(passes.sort(), PANES.map((name) => `${name}[data-still]`).sort(), "and desk.css lets each pass it on");
});

test("the one script that makes a box scroll makes a panel, which fades", () => {
  const set = scriptSources().filter(({ text }) => /\.style\.overflow(?:X|Y)?\s*=\s*["'`](?:auto|scroll)/.test(text));
  assert.deepEqual(set.map(({ rel }) => rel), ["src/scripts/panel-pieces.js"]);
  assert.ok(CARDS.includes(".lit-panel"));
});

// ---------- what the script says ----------

const observers = [];
globalThis.ResizeObserver = class {
  constructor(heard) {
    this.heard = heard;
    this.watched = new Set();
    observers.push(this);
  }
  observe(el) {
    this.watched.add(el);
  }
  unobserve(el) {
    this.watched.delete(el);
  }
};

/** A box's sizes, which happy-dom has none of: what shows, what it holds, its place in it. */
function sized(el, { view = 100, holds = 100, pad = 0, wide = 0, across = 0, bar = 0 } = {}) {
  const is = (name, get) => Object.defineProperty(el, name, { configurable: true, get });
  const at = { holds, view };
  is("clientHeight", () => at.view);
  is("offsetHeight", () => at.view);
  is("scrollHeight", () => Math.max(at.view, at.holds + pad));
  is("clientTop", () => 0);
  is("clientWidth", () => wide);
  is("offsetWidth", () => wide + bar);
  is("scrollWidth", () => Math.max(wide, across));
  el.getBoundingClientRect = () => ({ top: 0, bottom: at.view, height: at.view });
  el.words = () => at.holds;
  return at;
}

// What a box's words reach, measured as they are drawn: down from its top, less what has scrolled past.
window.Range.prototype.getBoundingClientRect = function () {
  const box = this.startContainer;
  return { bottom: box.words() - box.scrollTop };
};

startScrollFade(document);
const watching = () => observers.at(-1);
const resized = (...els) => watching().heard(els.map((target) => ({ target })));

beforeEach(async () => {
  resetDom();
  await settle(20);
});

/** A box of the page's, measured: its class (its style with it), its sizes, its children. */
function box(className, { style = "overflow-y: auto", children = 1, ...sizes } = {}) {
  const el = document.createElement("div");
  el.className = className;
  el.style.cssText = style;
  for (let i = 0; i < children; i++) el.append(document.createElement("p"));
  const at = sized(el, sizes);
  return { el, at };
}

const put = async (...made) => {
  document.body.append(...made.map(({ el }) => el));
  await settle(20);
  resized(...made.map(({ el }) => el));
};

const scrolled = async (el, to, name = "scrollTop") => {
  el[name] = to;
  el.dispatchEvent(new window.Event("scroll"));
  await settle();
};

const more = (el) => [el.getAttribute("data-more"), el.style.getPropertyValue("--more")];

test("a box that is cut off says so, says less as its end nears, and is plain at the end", async () => {
  const note = box("lit-window__body", { view: 100, holds: 400 });
  await put(note);
  assert.deepEqual(more(note.el), ["box", "96px"], "a long way is written once");
  await scrolled(note.el, 150);
  assert.deepEqual(more(note.el), ["box", "96px"]);
  await scrolled(note.el, 290);
  assert.deepEqual(more(note.el), ["box", "10px"], "the fade thins");
  await scrolled(note.el, 300);
  assert.deepEqual(more(note.el), [null, ""], "nothing more");
  await scrolled(note.el, 0);
  assert.deepEqual(more(note.el), ["box", "96px"], "and back");
});

test("the space under the last line is nothing more to read", async () => {
  const menu = box("desk-tabmenu", { view: 100, holds: 110, pad: 16 });
  await put(menu);
  assert.deepEqual(more(menu.el), ["card", "10px"]);
  await scrolled(menu.el, 10);
  assert.deepEqual(more(menu.el), [null, ""], "its last line is whole, 16px short of the end");
});

test("what fits, and what shows what doesn't fit, are plain", async () => {
  const fits = box("desk-labels__list", { view: 100, holds: 100 });
  const visible = box("desk-note", { style: "overflow-y: visible", view: 100, holds: 400 });
  const clipped = box("lit-panel", { style: "overflow-y: clip", view: 100, holds: 400 });
  await put(fits, visible, clipped);
  for (const { el } of [fits, visible, clipped]) assert.deepEqual(more(el), [null, ""], el.className);
});

test("a hovered margin note, cut off with no way to scroll it, says there is more", async () => {
  const note = box("desk-note", { style: "overflow-y: hidden", view: 100, holds: 400 });
  await put(note);
  assert.deepEqual(more(note.el), ["card", "96px"]);
});

test("a card's own gap and its foot's padding, and a box's scrollbar, are said with it", async () => {
  const card = box("desk-tabmenu", { style: "overflow-y: auto; display: flex; row-gap: 4px; padding-bottom: 12px", view: 100, holds: 400 });
  const plain = box("lit-panel", { style: "overflow-y: auto; row-gap: 4px", view: 100, holds: 400 });
  const barred = box("lit-window__body", { style: "overflow-y: auto; padding-bottom: 12px", view: 100, holds: 400, wide: 300, bar: 15 });
  await put(card, plain, barred);
  const said = ({ el }) => ["--more-gap", "--more-pad", "--more-bar"].map((name) => el.style.getPropertyValue(name));
  assert.deepEqual(said(card), ["4px", "12px", ""], "a card's cover lies in its padding and never reaches its scrollbar");
  assert.deepEqual(said(plain), ["", "", ""], "a block has no gap");
  assert.deepEqual(said(barred), ["", "", "15px"], "a box's fade is drawn on the box itself");
});

test("where a card's cover lies is its stylesheet's: held over the padding, down to the card's own foot", () => {
  const { css } = styleSources().find(({ rel }) => rel === "src/styles/global.css");
  const cover = [...declarations(css)].filter((d) => d.context.at(-1) === '[data-more="card"]::after');
  const value = (prop) => cover.find((d) => d.prop === prop)?.value;
  assert.equal(value("position"), "sticky");
  assert.equal(value("bottom"), "calc(-1 * var(--more-pad, 0px))");
  assert.equal(value("pointer-events"), "none");
});

test("a row says what is past each of its ends", async () => {
  const bar = document.createElement("div");
  bar.className = "search-bar-row";
  const row = box("kit-tabs", { style: "overflow-x: auto", wide: 300, across: 400 });
  bar.append(row.el);
  await put({ el: bar });
  resized(row.el);
  const ends = () => [row.el.getAttribute("data-more"), row.el.style.getPropertyValue("--more-start"), row.el.style.getPropertyValue("--more-end")];
  assert.deepEqual(ends(), ["row", "", "96px"]);
  await scrolled(row.el, 60, "scrollLeft");
  assert.deepEqual(ends(), ["row", "60px", "40px"]);
  await scrolled(row.el, 100, "scrollLeft");
  assert.deepEqual(ends(), ["row", "96px", ""]);
  const other = box("kit-tabs", { style: "overflow-x: auto", wide: 300, across: 400 });
  await put(other);
  assert.equal(other.el.getAttribute("data-more"), null, "a row of tabs elsewhere is none of these");
});

test("what a box holds growing, going, or coming says it again", async () => {
  const list = box("desk-pick__list", { view: 100, holds: 80, children: 2 });
  await put(list);
  assert.deepEqual(more(list.el), [null, ""]);
  assert.ok(watching().watched.has(list.el.children[1]), "each thing in it is watched");
  list.at.holds = 130;
  resized(list.el.children[1]);
  assert.deepEqual(more(list.el), ["box", "30px"], "one of them grew");
  list.at.holds = 180;
  const row = document.createElement("p");
  list.el.append(row);
  await settle(20);
  assert.deepEqual(more(list.el), ["box", "80px"], "one came");
  assert.ok(watching().watched.has(row));
  list.at.holds = 90;
  row.remove();
  await settle(20);
  assert.deepEqual(more(list.el), [null, ""], "one went");
  assert.ok(!watching().watched.has(row), "and is watched no more");
});

test("a box inside what comes later is found, and one gone from the page is forgotten", async () => {
  const pane = document.createElement("section");
  const list = box("desk-labels__list", { view: 100, holds: 400 });
  pane.append(document.createElement("h2"), list.el);
  await put({ el: pane });
  resized(list.el);
  assert.deepEqual(more(list.el), ["box", "96px"]);
  pane.remove();
  await settle(20);
  resized(list.el);
  assert.ok(!watching().watched.has(list.el));
  assert.ok(!watching().watched.has(list.el.children[0]));
});

test("a pane is marked while it has nothing to scroll, and never fades (Q423)", async () => {
  const pane = box("desk-panel__body", { view: 300, holds: 120 });
  const full = box("desk-stab__main", { view: 300, holds: 900 });
  await put(pane, full);
  const still = (el) => [el.hasAttribute("data-still"), el.hasAttribute("data-more")];
  assert.deepEqual(still(pane.el), [true, false], "all of it shows: a wheel goes on to the page");
  assert.deepEqual(still(full.el), [false, false], "a pane that scrolls keeps the wheel");
  pane.at.holds = 500;
  resized(pane.el.children[0]);
  assert.deepEqual(still(pane.el), [false, false], "what it holds grew past it");
  pane.at.holds = 120;
  pane.el.append(document.createElement("p"));
  await settle(20);
  assert.deepEqual(still(pane.el), [true, false], "and back");
  await scrolled(full.el, 600);
  assert.deepEqual(still(full.el), [false, false], "at its end it still keeps the wheel (BVJ, 2026-10-21)");
});

test("a pane that isn't showing is not marked", async () => {
  const hidden = box("desk-dp__content", { view: 0, holds: 0 });
  await put(hidden);
  assert.equal(hidden.el.hasAttribute("data-still"), false);
});

test("a browser without the observers is left as it was", () => {
  const own = globalThis.ResizeObserver;
  delete globalThis.ResizeObserver;
  try {
    assert.doesNotThrow(() => startScrollFade(document));
  } finally {
    globalThis.ResizeObserver = own;
  }
});
