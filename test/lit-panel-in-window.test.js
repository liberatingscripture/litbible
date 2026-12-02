// A panel stays on the screen and off the header (BVJ, 2026-12-02: "It
// shouldn't be able to move or expand itself off the screen. ... They also
// shouldn't be able to cover the header."). A panel is measured when it is
// placed and then grows: the Study Desk adds rows to the verse menu once it
// has read the notebook (BVJ, 2026-11-19: the tour's verse menu ran past the
// window's foot, its "Add to collection" row cut off), and a label added to a
// bookmark's form makes it taller. lit-panel.js watches its size and moves it
// up by what runs over, whether it is pinned to the screen or scrolls with
// the page, and no higher than the header's foot, where it scrolls inside
// itself. happy-dom has no layout, so the panel's box follows its `top` and a
// height the test sets, and the watcher is a stand-in the test calls.

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resetDom } from "./helpers/browser-env.mjs";

const { showPanel, closePanel } = await import("../src/scripts/lit-panel.js");

let watchers;
const realObserver = globalThis.ResizeObserver;

beforeEach(() => {
  resetDom();
  watchers = [];
  globalThis.ResizeObserver = class {
    constructor(fn) {
      this.fn = fn;
      this.off = false;
      watchers.push(this);
    }
    observe() {}
    disconnect() {
      this.off = true;
    }
  };
});

afterEach(() => {
  closePanel({ force: true });
  globalThis.ResizeObserver = realObserver;
  window.scrollTo(0, 0);
});

/** A verse number near the top of the window (or where `at` says), inside a pane whose panels pin, or not. */
function verseNumber({ pinned = true, at = 200 } = {}) {
  const pane = document.createElement("div");
  if (pinned) pane.setAttribute("data-panels-pin", "");
  const sup = document.createElement("sup");
  pane.append(sup);
  document.body.append(pane);
  sup.getBoundingClientRect = () => ({ left: 100, right: 110, top: at, bottom: at + 14, width: 10, height: 14, x: 100, y: at });
  return sup;
}

/** A panel `size.height` tall, its box drawn from its own `top`. */
function panelOf(size) {
  const el = document.createElement("div");
  Object.defineProperty(el, "offsetHeight", { get: () => size.height });
  Object.defineProperty(el, "offsetWidth", { get: () => 300 });
  el.getBoundingClientRect = () => {
    const top = parseFloat(el.style.top) || 0;
    return { top, bottom: top + size.height, left: 0, right: 300, width: 300, height: size.height, x: 0, y: top };
  };
  return el;
}

/** The page's header, `height` tall at the window's top. */
function putHeader(height = 80) {
  const header = document.createElement("header");
  header.className = "site-header";
  header.getBoundingClientRect = () => ({ left: 0, right: 1000, top: 0, bottom: height, width: 1000, height, x: 0, y: 0 });
  document.body.append(header);
  return header;
}

const grow = () => {
  for (const w of watchers) if (!w.off) w.fn([]);
};

for (const pinned of [true, false]) {
  const kind = pinned ? "pinned to the screen" : "that scrolls with the page";

  test(`a panel ${kind} that grows past the window's foot moves up by what runs over`, () => {
    const size = { height: 300 };
    const el = showPanel(verseNumber({ pinned }), panelOf(size), { sheet: false });
    assert.equal(el.classList.contains("lit-panel--pinned"), pinned);
    const placed = parseFloat(el.style.top);
    assert.equal(placed, 222, "placed below its verse number, where it fitted");

    // The notebook read, rows added: it now runs 60px past the window's foot, less the margin.
    size.height = innerHeight - placed + 48;
    grow();
    assert.equal(el.getBoundingClientRect().bottom, innerHeight - 12);

    // Growing within the window moves nothing, nor does shrinking.
    const top = el.style.top;
    size.height -= 20;
    grow();
    assert.equal(el.style.top, top);
  });

  test(`a panel ${kind} taller than the window stops at the top margin, where its own max-height scrolls it`, () => {
    const size = { height: 300 };
    const el = showPanel(verseNumber({ pinned }), panelOf(size), { sheet: false });
    size.height = innerHeight + 200;
    grow();
    assert.equal(el.style.top, "12px");
    assert.equal(el.style.getPropertyValue("--window-room"), `${innerHeight - 24}px`);
  });
}

test("a panel opens under the header and never grows up over it", () => {
  putHeader();
  const size = { height: 300 };
  const el = showPanel(verseNumber({ at: 40 }), panelOf(size), { sheet: false });
  assert.equal(el.style.top, "92px", "12px under the header's foot, though its verse number is under it");
  assert.equal(el.style.getPropertyValue("--window-room"), `${innerHeight - 80 - 24}px`);
  size.height = innerHeight;
  grow();
  assert.equal(el.style.top, "92px");
});

test("a panel that prefers to open above its trigger opens below it when the header leaves too little room there", () => {
  const size = { height: 300 };
  const above = () => showPanel(verseNumber({ at: 340 }), panelOf(size), { sheet: false, preferAbove: true });
  assert.equal(above().style.top, `${340 - 300 - 8}px`);
  closePanel();
  putHeader();
  assert.equal(above().style.top, `${354 + 8}px`);
});

test("a panel the page has scrolled under the header, or past the window's foot, is the reader's to scroll", () => {
  putHeader();
  const size = { height: 300 };
  const el = showPanel(verseNumber({ pinned: false }), panelOf(size), { sheet: false });
  const top = el.style.top;
  window.scrollTo(0, 200);
  size.height = innerHeight;
  grow();
  assert.equal(el.style.top, top, "its top is under the header");
});

test("a panel being dragged is left where it is", () => {
  const size = { height: 300 };
  const dragged = showPanel(verseNumber(), panelOf(size), { sheet: false });
  dragged.classList.add("lit-panel--dragging");
  const at = dragged.style.top;
  size.height = innerHeight;
  grow();
  assert.equal(dragged.style.top, at);
});

test("a smaller window brings a panel back into it, and a header that comes back pushes a pinned one down", () => {
  const size = { height: 300 };
  const el = showPanel(verseNumber({ at: 400 }), panelOf(size), { sheet: false });
  assert.equal(el.style.top, "422px");
  const tall = innerHeight;
  window.innerHeight = 600;
  window.dispatchEvent(new window.Event("resize"));
  assert.equal(el.style.top, `${600 - 12 - 300}px`);
  putHeader(320);
  window.dispatchEvent(new window.Event("scroll"));
  assert.equal(el.style.top, "332px", "under the header, though its foot runs past the window's: it is 268 tall there");
  assert.equal(el.style.getPropertyValue("--window-room"), `${600 - 320 - 24}px`);
  window.innerHeight = tall;
});

test("closing the panel stops watching it", () => {
  showPanel(verseNumber(), panelOf({ height: 300 }), { sheet: false });
  assert.equal(watchers.length, 1);
  closePanel();
  assert.equal(watchers[0].off, true);
});

test("the styles: a panel is as tall as its room at most and scrolls inside itself, its name staying at its top", () => {
  const css = readFileSync(new URL("../src/styles/global.css", import.meta.url), "utf8");
  assert.match(css, /\n\.lit-panel \{[^}]*max-height: var\(--window-room, calc\(100dvh - var\(--space-5\)\)\);\s*overflow-y: auto;/);
  assert.match(css, /\n\.lit-panel:not\(\.lit-panel--sheet, \.lit-window\) > \.lit-panel__header:first-child \{\s*position: sticky;\s*top: 0;/);
  // The header takes the panel's padding over it, so nothing shows above it (a negative margin sits wrong in Chrome, whose sticky counts the padding).
  assert.match(css, /\n\.lit-panel:not\(\.lit-panel--sheet, \.lit-window\):has\(> \.lit-panel__header:first-child\) \{\s*padding-top: 0;/);
  assert.match(css, /\n\.lit-panel--sheet\.lit-panel--full \{\s*max-height: calc\(100dvh - max\(var\(--space-7\), var\(--window-top, 0px\)\)\);/);
  assert.match(css, /\n\.lit-window \{[^}]*max-height: min\(var\(--window-most, 100dvh\), var\(--window-room, 100dvh\)\);\s*overflow: visible;/);
  assert.match(css, /\n\.lit-window__body \{\s*min-height: 0;\s*overflow-y: auto;/);
});
