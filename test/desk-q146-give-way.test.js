// Q146 (BVJ, 2026-12-01): Extra large stays in OpenDyslexic "as long as we
// have a fix that doesn't involve characters floating out of bounds." Where
// the Notebook can't sit beside OpenDyslexic's 45 characters (901px at Extra
// large), the column gives way toward 660 and the Notebook stays beside it as
// the Read page's right pane, rather than floating over the ends of the
// lines. This drives margin.js on a small layout: the column where the page
// would put it, opening or given way. global.css draws the given-way column
// from the same stamp as dragged widths (data-desk-widths): its measure, and
// its end GAP before the Notebook, which is EDGE from the window's edge.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";

const { createRail } = await import("../src/scripts/desk/margin.js");
const { EDGE, FIRST_PAINT, GAP, KEEP_LEFT, MIN_WIDTH, MOVE_PROP, chapterUnits, firstPaint, openingColumn } = await import(
  "../src/lib/desk-margin.mjs"
);

const root = document.documentElement;
const SCROLLBAR = 15;
let viewport = 1265; // a 1280px window less its scrollbar
Object.defineProperty(root, "clientWidth", { get: () => viewport, configurable: true });

const units = () =>
  chapterUnits({ face: root.getAttribute("data-font") || "", size: root.getAttribute("data-size") || "", rootPx: 16 });
const prop = (name) => root.style.getPropertyValue(name);

/** A chapter's page in the reader's face and size, laid out as the browser would. */
function page({ font = "dyslexic", size = "xl" } = {}) {
  resetDom();
  for (const a of ["data-desk", "data-desk-panel", "data-desk-panes", "data-desk-expanded", "data-desk-widths", "data-font", "data-size"]) {
    root.removeAttribute(a);
  }
  root.removeAttribute("style");
  sessionStorage.clear();
  if (font) root.setAttribute("data-font", font);
  if (size) root.setAttribute("data-size", size);
  document.body.innerHTML = `<main><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
        <h1 id="chapter-title">Luke 4</h1>
        <article class="chapter"><div class="chapter-paragraphs"><div class="p">text</div></div></article>
      </div></div></main>`;
  const main = document.querySelector("main");
  main.getBoundingClientRect = () => ({ left: 0, right: viewport, top: 100, bottom: 4000, width: viewport, height: 3900 });
  const column = document.querySelector(".scripture-main");
  column.getBoundingClientRect = () => {
    const { ch, char } = units();
    let left;
    let right;
    if (root.hasAttribute("data-desk-expanded") && root.hasAttribute("data-desk-widths")) {
      // global.css: the measure in --ch, the column's end GAP before the
      // Notebook, which is EDGE from the window's edge.
      right = viewport - parseFloat(prop("--desk-width")) - EDGE - GAP;
      left = right - (parseFloat(prop("--desk-measure")) * ch + FIRST_PAINT.pad);
    } else {
      ({ left, right } = openingColumn({ viewport, windowWidth: viewport + SCROLLBAR, char }));
    }
    const drawn = column.style.translate || (root.hasAttribute("data-desk-expanded") ? prop(MOVE_PROP) : "");
    const dx = parseFloat(drawn) || 0;
    return { left: left + dx, right: right + dx, top: 200, bottom: 3800, width: right - left, height: 3600 };
  };
  const panel = document.createElement("section");
  panel.className = "desk-panel";
  const tab = document.createElement("button");
  return { column, panel, tab };
}

/** <html> as Layout.astro's pre-paint script leaves it in this window (test/desk-prepaint.test.js holds the two). */
function prePaint() {
  const { ch, char } = units();
  const fp = firstPaint({ viewport, windowWidth: viewport + SCROLLBAR, ch, char });
  root.setAttribute("data-desk", "on");
  root.setAttribute("data-desk-panel", "open");
  root.setAttribute("data-desk-expanded", "");
  if (fp.widths) {
    root.setAttribute("data-desk-widths", "");
    root.style.setProperty("--desk-measure", String(fp.widths.measure));
    root.style.setProperty("--desk-width", `${fp.widths.width}px`);
  }
  if (fp.shift) root.style.setProperty(MOVE_PROP, `${-fp.shift}px 0`);
  if (fp.center !== null) root.style.setProperty("--desk-bar-center", `${fp.center}px`);
  if (fp.panes) root.setAttribute("data-desk-panes", "");
  return fp;
}

const handlesShown = () => document.querySelector(".desk-gutters")?.hidden === false;

test("Q146: OpenDyslexic at Extra large in a 1280px window keeps the Notebook beside its text, the column given way", async () => {
  viewport = 1265;
  const { column, panel, tab } = page();
  const fp = prePaint();
  assert.ok(fp.widths, "the page paints with the column given way");
  const painted = column.getBoundingClientRect();

  const rail = createRail(panel, tab);
  rail.show();
  // Beside the text, never floating over it, and never folded.
  assert.deepEqual(rail.state(), { floating: false, collapsed: false });
  assert.equal(root.hasAttribute("data-desk-panes"), true);
  // The first placement meets the stamp: the same measure, the Notebook at
  // its 280, the column where it was painted, nothing moved by a translate.
  assert.equal(prop("--desk-measure"), String(fp.widths.measure));
  assert.equal(prop("--desk-width"), `${MIN_WIDTH}px`);
  assert.deepEqual(column.getBoundingClientRect(), painted);
  assert.equal(column.style.translate, "");
  assert.ok(Math.abs(parseFloat(prop("--desk-bar-center")) - fp.center) < 1e-6);
  // The text keeps its left pane and ends GAP before the Notebook, which
  // takes the rest of the window less EDGE: nothing lies over the lines.
  const col = column.getBoundingClientRect();
  assert.ok(col.left >= KEEP_LEFT - 1, String(col.left));
  assert.equal(col.right, viewport - EDGE - MIN_WIDTH - GAP);
  // Its text is under its 45 characters, so there is no line to drag.
  assert.equal(handlesShown(), false);
  // Nothing was kept: the reader's widths are still the defaults.
  assert.equal(sessionStorage.getItem("lit-desk-measure"), null);
  assert.equal(sessionStorage.getItem("lit-desk-width"), null);
  rail.destroy();
});

test("Q146: a wider window brings the 45 characters back, and a narrower one than even 660 allows floats it", async () => {
  viewport = 1265;
  const { column, panel, tab } = page();
  prePaint();
  const rail = createRail(panel, tab);
  rail.show();
  assert.equal(root.hasAttribute("data-desk-widths"), true);

  // A 1440px window: its 45 characters fit, moved 16px, as before.
  viewport = 1425;
  window.dispatchEvent(new window.Event("resize"));
  await settle(5);
  assert.equal(root.hasAttribute("data-desk-widths"), false);
  assert.equal(prop("--desk-measure"), "");
  assert.equal(column.style.translate, "-16px 0");
  assert.deepEqual(rail.state(), { floating: false, collapsed: false });
  assert.equal(handlesShown(), true, "and its lines drag again");

  // Back to 1280: given way again.
  viewport = 1265;
  window.dispatchEvent(new window.Event("resize"));
  await settle(5);
  assert.equal(root.hasAttribute("data-desk-widths"), true);
  assert.equal(column.style.translate, "");

  // Under a 1082px page even 660 leaves the Notebook no room: it floats and
  // folds to its tab, as in the default face, and the column is the page's.
  viewport = 1060;
  window.dispatchEvent(new window.Event("resize"));
  await settle(5);
  assert.equal(rail.state().floating, true);
  assert.equal(root.hasAttribute("data-desk-panes"), false);
  assert.equal(root.hasAttribute("data-desk-widths"), false);
  rail.destroy();
});

test("Q146: the default face and Atkinson, which open at 660, never give way", async () => {
  for (const font of ["", "atkinson"]) {
    for (const vw of [1085, 1265, 1425]) {
      viewport = vw;
      const { panel, tab } = page({ font, size: "xl" });
      prePaint();
      const rail = createRail(panel, tab);
      rail.show();
      assert.equal(root.hasAttribute("data-desk-widths"), false, `${font} ${vw}`);
      assert.equal(rail.state().floating, false, `${font} ${vw}`);
      rail.destroy();
    }
  }
});

test("Q146: widths the reader kept that no longer fit give way to the column's own give-way", async () => {
  viewport = 1265;
  const { panel, tab } = page();
  // A 480px Notebook beside OpenDyslexic's 45 characters, kept in a wider
  // window: here even the Notebook at 280 leaves its 45 no room.
  sessionStorage.setItem("lit-desk-measure", "90");
  sessionStorage.setItem("lit-desk-width", "480");
  prePaint();
  const rail = createRail(panel, tab);
  // widths.js measures --ch on a probe it puts in the column; give it the
  // width the stylesheet would.
  const probe = document.querySelector(".scripture-main").lastElementChild;
  probe.getBoundingClientRect = () => ({ left: 0, right: 100 * units().ch, width: 100 * units().ch, top: 0, bottom: 0, height: 0 });
  rail.show();
  assert.equal(rail.state().floating, false);
  assert.equal(prop("--desk-width"), `${MIN_WIDTH}px`);
  const { ch } = units();
  assert.ok(parseFloat(prop("--desk-measure")) * ch < 901, "under its 45 characters");
  // What the reader kept is kept, for a wider window.
  assert.equal(sessionStorage.getItem("lit-desk-measure"), "90");
  assert.equal(sessionStorage.getItem("lit-desk-width"), "480");
  rail.destroy();
});
