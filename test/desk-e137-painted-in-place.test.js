// A chapter opening with the Notebook open paints once, in place (E137).
// BVJ, 2026-11-17, clicking from chapter to chapter in a window about 1120px
// wide: each page loaded "without the notebook and then a second later adds
// the notebook," the text shifting back and forth. Where the margin is too
// narrow for the notebook the column moves left, and that move came only with
// the desk's code. Layout.astro's pre-paint script now stamps it on <html>
// (test/desk-prepaint.test.js) and global.css draws it; this file drives
// margin.js taking the move over: the same place, its own from then on.
//
// happy-dom has no layout, so the page here has a small one: the column where
// Featherboa's three columns put it (openingColumn: 660px of text held to 45
// to 75 of the face's characters, the same with the Notebook open or closed
// since Featherboa's Phase 5, the 320 margin kept whole from an 1100px window
// since SZ-20), moved by its translate, inline or stamped. Each window is the
// page and a 15px scrollbar.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";

const { createRail } = await import("../src/scripts/desk/margin.js");
const { standDown } = await import("../src/scripts/desk-frame.js");
const { FIRST_PAINT, MOVE_PROP, firstPaint, openingColumn } = await import("../src/lib/desk-margin.mjs");

const root = document.documentElement;
// Source Sans 3 at Medium: px per --ch, and per character (--char).
const CH = FIRST_PAINT.ch[""] * FIRST_PAINT.body * 16;
const CHAR = FIRST_PAINT.char[""] * FIRST_PAINT.body * 16;
const SCROLLBAR = 15;
const opening = () => openingColumn({ viewport, windowWidth: viewport + SCROLLBAR, char: CHAR });

let viewport = 1085; // an 1100px window less its scrollbar
Object.defineProperty(root, "clientWidth", { get: () => viewport, configurable: true });

/** A chapter's page, laid out as the browser would. */
function page() {
  resetDom();
  for (const a of ["data-desk", "data-desk-panel", "data-desk-panes", "data-desk-expanded", "data-desk-widths"]) root.removeAttribute(a);
  root.removeAttribute("style");
  localStorage.clear();
  document.body.innerHTML = `<main><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
        <h1 id="chapter-title">Luke 4</h1>
        <article class="chapter"><div class="chapter-paragraphs"><div class="p">text</div></div></article>
      </div></div></main>`;
  const main = document.querySelector("main");
  main.getBoundingClientRect = () => ({ left: 0, right: viewport, top: 100, bottom: 4000, width: viewport, height: 3900 });
  const column = document.querySelector(".scripture-main");
  column.getBoundingClientRect = () => {
    const at = opening();
    const width = at.right - at.left;
    // The column's own translate wins; else global.css's rule draws the stamp
    // on a chapter's column while the notebook is expanded.
    const drawn = column.style.translate
      || (root.hasAttribute("data-desk-expanded") ? root.style.getPropertyValue(MOVE_PROP) : "");
    const left = at.left + (parseFloat(drawn) || 0);
    return { left, right: left + width, top: 200, bottom: 3800, width, height: 3600 };
  };
  const panel = document.createElement("section");
  panel.className = "desk-panel";
  const tab = document.createElement("button");
  return { column, panel, tab };
}

/** <html> as the pre-paint script leaves it for an expanded notebook in this window. */
function prePaint() {
  const fp = firstPaint({ viewport, windowWidth: viewport + SCROLLBAR, ch: CH, char: CHAR });
  root.setAttribute("data-desk", "on");
  root.setAttribute("data-desk-panel", "open");
  if (fp.expanded) root.setAttribute("data-desk-expanded", "");
  if (fp.shift) root.style.setProperty(MOVE_PROP, `${-fp.shift}px 0`);
  if (fp.center !== null) root.style.setProperty("--desk-bar-center", `${fp.center}px`);
  if (fp.panes) root.setAttribute("data-desk-panes", "");
  return fp;
}

/** How many times the column is reported moved, from here on. */
function countMoves() {
  let n = 0;
  const on = () => { n += 1; };
  document.addEventListener("desk:column-moved", on);
  return { get count() { return n; }, stop: () => document.removeEventListener("desk:column-moved", on) };
}

test("E137: the rail takes over the move the page was painted with, and the column never moves", async () => {
  viewport = 1085;
  const { column, panel, tab } = page();
  const fp = prePaint();
  assert.equal(fp.shift, 16);
  const painted = column.getBoundingClientRect().left;
  assert.equal(painted, 73, "painted moved: 16px left of the column's 89, its 320 margin kept (SZ-20)");

  const moves = countMoves();
  const rail = createRail(panel, tab);
  // Taken over as the rail is made: its own translate, and the stamp gone.
  assert.equal(column.style.translate, "-16px 0");
  assert.equal(root.style.getPropertyValue(MOVE_PROP), "");
  assert.equal(column.getBoundingClientRect().left, painted, "in the same place");

  rail.show(); // as the panel does on every chapter's page
  assert.deepEqual(rail.state(), { floating: false, collapsed: false }, "expanded, in the margin");
  assert.equal(root.hasAttribute("data-desk-panes"), true, "the right pane beside the text");
  assert.equal(column.style.translate, "-16px 0", "the first placement makes the same move");
  assert.equal(column.getBoundingClientRect().left, painted);
  assert.equal(root.hasAttribute("data-desk-expanded"), true);
  assert.equal(root.style.getPropertyValue("--desk-bar-center"), "419px", "the center it was stamped with");
  assert.equal(moves.count, 0, "nothing was told the column moved, since it didn't");

  // From here the move is the rail's as before: a wider window needs less…
  viewport = 1216; // past 1200 the margin grows beyond 320
  window.dispatchEvent(new window.Event("resize"));
  await settle(5);
  assert.equal(column.style.translate, "-8px 0");
  assert.equal(moves.count, 1);
  // …and one whose margin holds the notebook, none: no translate at all, and
  // no stamp left behind to bring one back.
  viewport = 1265;
  window.dispatchEvent(new window.Event("resize"));
  await settle(5);
  assert.equal(column.style.translate, "");
  assert.equal(root.style.getPropertyValue(MOVE_PROP), "");
  assert.equal(column.getBoundingClientRect().left, 236.5, "where the three columns put it");
  moves.stop();
  rail.destroy();
});

test("the three panes: beside the text the Notebook never folds and the column stays; hiding it puts the column back", () => {
  viewport = 1085;
  const { column, panel, tab } = page();
  prePaint();
  const rail = createRail(panel, tab);
  rail.show();
  assert.equal(column.style.translate, "-16px 0");
  // The right pane has no way to fold (BVJ, 2026-11-29): asking changes
  // nothing, and the column keeps its place (BS-15).
  rail.collapse();
  assert.deepEqual(rail.state(), { floating: false, collapsed: false });
  assert.equal(root.hasAttribute("data-desk-panes"), true);
  assert.equal(root.hasAttribute("data-desk-expanded"), true);
  assert.equal(column.style.translate, "-16px 0");
  rail.expand();
  assert.equal(column.style.translate, "-16px 0");
  // Only taking it away (the tour's restore of a page found closed) gives
  // the room back, and the panes with it.
  rail.hide();
  assert.equal(root.hasAttribute("data-desk-expanded"), false);
  assert.equal(root.hasAttribute("data-desk-panes"), false);
  assert.equal(column.style.translate, "");
  // The undo bar stays under the text, not the window, with the Notebook
  // closed (CPA fix 1): the column's center, where it now stands.
  const box = column.getBoundingClientRect();
  assert.equal(root.style.getPropertyValue("--desk-bar-center"), `${(box.left + box.right) / 2}px`);
  assert.equal(root.style.getPropertyValue(MOVE_PROP), "");
  rail.destroy();
});

test("Q147: a page that opens with the Notebook closed centers the undo bar on the text, and keeps it there as the window changes", async () => {
  viewport = 1425;
  const { column, panel, tab } = page();
  // Never shown (no chapter's page starts so since the three panes, BVJ,
  // 2026-11-29; the tour's restore can leave it so), so nothing is placed.
  const rail = createRail(panel, tab);
  const center = () => {
    const box = column.getBoundingClientRect();
    return `${(box.left + box.right) / 2}px`;
  };
  window.dispatchEvent(new window.Event("resize"));
  await settle();
  assert.equal(root.hasAttribute("data-desk-expanded"), false);
  assert.equal(root.style.getPropertyValue("--desk-bar-center"), center(), "under the text, not the window's 712.5px");
  assert.notEqual(center(), `${viewport / 2}px`);
  viewport = 1085;
  window.dispatchEvent(new window.Event("resize"));
  await settle();
  assert.equal(root.style.getPropertyValue("--desk-bar-center"), center(), "and it follows the column as the window narrows");
  rail.destroy();
});

test("Featherboa's Phase 5: where the margin holds the Notebook, opening and closing it move nothing", () => {
  viewport = 1425; // a 1440px window less its scrollbar
  const { column, panel, tab } = page();
  assert.equal(prePaint().shift, 0);
  const placed = column.getBoundingClientRect().left;
  assert.equal(placed, 316.5, "the three columns: 220, 660, and 320, centered");
  const moves = countMoves();
  const rail = createRail(panel, tab);
  rail.show();
  rail.collapse();
  rail.expand();
  rail.hide();
  rail.show({ expand: true });
  assert.equal(column.style.translate, "");
  assert.equal(column.getBoundingClientRect().left, placed);
  assert.equal(moves.count, 0);
  moves.stop();
  rail.destroy();
});

test("E137: with no stamp the rail starts from an unmoved column, as before", () => {
  // A wide window: nothing is stamped and nothing moves.
  viewport = 1265;
  let { column, panel, tab } = page();
  assert.equal(prePaint().shift, 0);
  let rail = createRail(panel, tab);
  assert.equal(column.style.translate, "");
  rail.show();
  assert.equal(column.style.translate, "");
  assert.equal(rail.state().collapsed, false);
  rail.destroy();

  // A page that was not stamped though its margin is narrow (the notebook
  // expanded by the reader after load, say): the rail makes the move itself.
  viewport = 1085;
  ({ column, panel, tab } = page());
  root.setAttribute("data-desk", "on");
  const moves = countMoves();
  rail = createRail(panel, tab);
  assert.equal(column.style.translate, "");
  rail.show({ expand: true });
  assert.equal(column.style.translate, "-16px 0");
  assert.equal(moves.count, 1);
  moves.stop();
  rail.destroy();
});

test("E137: a stamp is taken over only where it is drawn", () => {
  viewport = 1085;
  // Not while the notebook isn't marked expanded (global.css's rule needs it).
  let { column, panel, tab } = page();
  root.setAttribute("data-desk", "on");
  root.style.setProperty(MOVE_PROP, "-16px 0");
  let rail = createRail(panel, tab);
  assert.equal(column.style.translate, "");
  assert.equal(root.style.getPropertyValue(MOVE_PROP), "", "and it doesn't linger");
  rail.destroy();
});

test("E137: if the desk never loads, standing down puts the column back", () => {
  viewport = 1085;
  const { column } = page();
  prePaint();
  assert.equal(column.getBoundingClientRect().left, 73, "painted moved");
  standDown();
  assert.equal(root.style.getPropertyValue(MOVE_PROP), "");
  assert.equal(root.style.getPropertyValue("--desk-bar-center"), "");
  assert.equal(root.hasAttribute("data-desk-expanded"), false);
  assert.equal(column.style.translate, "");
  // Without the stamp the column is where the page's own rules put it.
  assert.equal(column.getBoundingClientRect().left, opening().left);

  // The same after the rail has taken the move over and the Notebook then failed.
  const next = page();
  prePaint();
  createRail(next.panel, next.tab);
  assert.equal(next.column.style.translate, "-16px 0");
  standDown();
  assert.equal(next.column.style.translate, "");
});
