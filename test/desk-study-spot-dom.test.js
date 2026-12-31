// Where the page stands when Study shows a place (desk-page.js's `toSpot`;
// BVJ, 2026-12-01: "Navigating to Scripture, Sheets, or Collections from the
// header nav should place the page at the same spot that clicking on one of
// those in the sidebar does"). The spot is the header scrolled away and the
// title row at the window's top, where the sidebar and the panes show whole.
// A link's arrival goes there once the page is drawn, unless the reader
// scrolled meanwhile; a reload and Back keep the browser's own place; and a
// press of the sidebar's rows goes there at once, before focus moves, so
// focus never scrolls the page itself (it gave Sheets and Collections a
// glide a second late, and Scripture and the Notebook none).
//
// The whole page is booted in a browser DOM over the real notebook store on
// fake-indexeddb, as test/desk-study-places-dom.test.js does; the window's
// scrolling and the page's top are stood in for here, since happy-dom lays
// nothing out: the header is 80px tall.

import { test, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { settle, studyDrawn, window } from "./helpers/browser-env.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
// An open channel keeps node alive; the stores here are never closed.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};

const PAGE = `
<header class="site-header"></header>
<main><div class="desk-page"><h1 class="sr-only">Study</h1><script type="application/json" id="desk-drafts">{}</script>
<div data-desk-page><p class="desk-page__loading">Loading Study…</p></div></div></main>`;

const chapterPage = (path) => {
  const [, book, chapter] = /^\/([a-z0-9]+)-(\d+)\/$/.exec(path) ?? [null, "john", "1"];
  return `<html><body><article class="chapter"><div class="chapter-paragraphs"><p id="${book}-${chapter}-p1"><span data-verse="1"><sup class="vn">1</sup> The first verse.</span></p></div></article></body></html>`;
};
globalThis.fetch = window.fetch = async (url) => {
  const path = new URL(String(url), "http://localhost/").pathname;
  return new Response(chapterPage(path), { status: 200, headers: { "content-type": "text/html" } });
};

Object.defineProperty(window.HTMLElement.prototype, "clientWidth", {
  configurable: true,
  get() {
    return this.classList?.contains("desk-ws__panes") ? 1400 : 0;
  },
});

// The window's scrolling: where it stands, and each scroll the page asks for
// with what had focus at the time.
const HEADER = 80;
let scrollY = 0;
const scrolls = [];
Object.defineProperty(window, "scrollY", { configurable: true, get: () => scrollY });
window.scrollTo = (opts) => {
  scrolls.push({ top: opts.top, behavior: opts.behavior, focus: document.activeElement });
  scrollY = opts.top;
};
// The page's root starts under the header.
const realRect = window.HTMLElement.prototype.getBoundingClientRect;
window.HTMLElement.prototype.getBoundingClientRect = function () {
  if (!this.hasAttribute?.("data-desk-page")) return realRect.call(this);
  const top = HEADER - scrollY;
  return { top, bottom: top + 900, left: 0, right: 1400, width: 1400, height: 900, x: 0, y: top };
};
// How the page was reached (the Navigation Timing entry's `type`).
let navigation = null;
const realEntries = performance.getEntriesByType;
performance.getEntriesByType = (type) => (type === "navigation" && navigation ? [{ type: navigation }] : realEntries.call(performance, type));
after(() => {
  delete performance.getEntriesByType;
});

let run = 0;
async function boot(url = "http://localhost/study/", { how = null, at = 0 } = {}) {
  window.happyDOM.setURL(url);
  document.documentElement.setAttribute("data-desk", "on");
  const bar = document.querySelector(".desk-undo");
  document.body.innerHTML = PAGE;
  if (bar) document.body.append(bar);
  navigation = how;
  scrollY = at;
  scrolls.length = 0;
  run++;
  await import(`../src/scripts/desk/desk-page.js?spot=${run}`);
  await studyDrawn();
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem("lit-desk-page-tour", JSON.stringify(["never"]));
});

const sideRow = (key) => document.querySelector(`.desk-side [data-place="${key}"]`);
const press = (a) => a.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
const inPanes = (node) => Boolean(node && document.querySelector(".desk-ws__panes")?.contains(node));

test("a link to Scripture, Sheets, or Collections (the header's Study menu) lands with the title row at the window's top", async () => {
  for (const url of ["http://localhost/study/", "http://localhost/study/?sheets", "http://localhost/study/?collections", "http://localhost/study/?notebook"]) {
    await boot(url, { how: "navigate" });
    assert.equal(scrolls.length, 1, `${url}: one scroll`);
    assert.deepEqual({ top: scrolls[0].top, behavior: scrolls[0].behavior }, { top: HEADER, behavior: "instant" }, `${url}: to the spot, at once`);
    assert.equal(scrollY, HEADER);
  }
});

test("a reload and Back keep the browser's own place, and a reader who scrolled while Study loaded stays", async () => {
  await boot("http://localhost/study/?sheets", { how: "reload" });
  assert.equal(scrolls.length, 0, "a reload");
  await boot("http://localhost/study/?collections", { how: "back_forward", at: 0 });
  assert.equal(scrolls.length, 0, "Back");
  await boot("http://localhost/study/?sheets", { how: "navigate", at: 30 });
  assert.equal(scrolls.length, 0, "scrolled already");
  assert.equal(scrollY, 30);
});

test("the browser's own place holds through a reload: no scroll anchoring and no smooth scrolling on Study's page from its first paint", () => {
  // Chrome, /study/?notebook at 1214×674, reloaded with the title row at the
  // window's top (80px; BVJ, 2026-12-09: "pressing ctrl r also makes the page
  // scroll when it reloads"). With anchoring on until desk.css arrived, the
  // panes drawn above the footer took the page from 127 to 462, the footer
  // held where it was. With anchoring off but the site's smooth scrolling,
  // the browser's restored place glided in from 0 on Scripture and was cut
  // short at 0 on the Notebook and a collection. With both off, all three
  // stay at 80 (and at 200) from the first frame. The page's own stylesheet
  // loads with it, before any script, so the rules live there; happy-dom
  // lays nothing out, so they are held here as rules.
  const css = readFileSync(new URL("../src/styles/pages/desk-page.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rule = (decl) => {
    const found = css.match(new RegExp(`([^{}]*)\\{\\s*${decl};\\s*\\}`));
    return found ? found[1].split(",").map((s) => s.trim()) : [];
  };
  const anchoring = rule("overflow-anchor: none");
  assert.ok(anchoring.includes("html:has([data-desk-page])"), "anchoring off on the root");
  assert.ok(anchoring.includes("html:has([data-desk-page]) body"), "and on body, which Chrome reads too");
  assert.deepEqual(rule("scroll-behavior: auto"), ["html:has([data-desk-page])"], "no glide on the root");
});

test("the sidebar's rows go to the same spot before focus moves, from the header and from the footer alike", async () => {
  await boot("http://localhost/study/", { at: 0 });
  assert.equal(scrolls.length, 0, "an arrival not by a link stays where it is");

  press(sideRow("sheets"));
  await settle(60);
  assert.equal(scrolls.length, 1);
  assert.equal(scrolls[0].top, HEADER);
  assert.equal(scrolls[0].behavior, "instant");
  assert.equal(inPanes(scrolls[0].focus), false, "the page moved before focus went to the place");
  assert.ok(inPanes(document.activeElement), "then focus went to the place");

  press(sideRow("scripture"));
  await settle(60);
  assert.equal(scrolls.length, 1, "already at the spot: no scroll");
  assert.ok(inPanes(document.activeElement));

  scrollY = 600;
  press(sideRow("collections"));
  await settle(60);
  assert.equal(scrolls.length, 2, "scrolled down to the footer");
  assert.equal(scrolls[1].top, HEADER);

  scrollY = 0;
  press(sideRow("notebook"));
  await settle(60);
  assert.equal(scrolls.length, 3, "the Notebook too");
  assert.equal(scrolls[2].top, HEADER);

  scrollY = 0;
  press(sideRow("scripture"));
  await settle(60);
  assert.equal(scrolls.length, 4, "and Scripture, from the header");
  assert.equal(scrolls[3].top, HEADER);
});
