// The Read page's three panes (BVJ, 2026-11-29): "the text in the center
// pane, and what was the notebook panel in the right pane with no option to
// 'close' or 'minimize' it." Driven over the real panel and rail: beside the
// text the Notebook is always open, and its minimize, Escape, the place
// line's Notebook and "Your marks" off fold nothing; where the window can't
// hold the panes it floats, folded to its tab until the reader asks, and the
// old ways to fold it work there. Nothing about it is kept.
//
// happy-dom has no layout, so the page has a small one, as in
// test/desk-e137-painted-in-place.test.js: the column where Featherboa's three
// columns put it (openingColumn), each window the page and a 15px scrollbar.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";

resetDom("http://localhost/john-3/");
localStorage.clear();
sessionStorage.clear();

const { FIRST_PAINT, openingColumn } = await import("../src/lib/desk-margin.mjs");
const CHAR = FIRST_PAINT.char[""] * FIRST_PAINT.body * 16;
const SCROLLBAR = 15;
let viewport = 1425; // a 1440px window less its scrollbar
const root = document.documentElement;
Object.defineProperty(root, "clientWidth", { get: () => viewport, configurable: true });
Object.defineProperty(window, "innerWidth", { get: () => viewport + SCROLLBAR, configurable: true });

document.body.innerHTML = `
  <a class="skip-link" href="#main">Skip to content</a>
  <button type="button" data-desk-toggle aria-expanded="false">Notebook</button>
  <main id="main"><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
    <h1 id="chapter-title">John 3</h1>
    <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
      <div class="chapter-paragraphs"><div class="p">
        <span data-verse="16"><sup class="vn" id="v16" tabindex="-1">16</sup>For God so loved the world.</span>
      </div></div>
    </article>
  </div></div></main>`;
const main = document.querySelector("main");
main.getBoundingClientRect = () => ({ left: 0, right: viewport, top: 100, bottom: 4000, width: viewport, height: 3900 });
const column = document.querySelector(".scripture-main");
column.getBoundingClientRect = () => {
  const at = openingColumn({ viewport, windowWidth: viewport + SCROLLBAR, char: CHAR });
  const left = at.left + (parseFloat(column.style.translate) || 0);
  return { left, right: left + (at.right - at.left), top: 200, bottom: 3800, width: at.right - at.left, height: 3600 };
};
// As the pre-paint script leaves a chapter's page with the desk on.
root.setAttribute("data-desk", "on");

const { createPanel } = await import("../src/scripts/desk/panel.js");
const { HIDE_EVENT } = await import("../src/scripts/desk/note-settings.js");
const panel = createPanel({ store: null });
await settle(20);

const el = document.getElementById("deskPanel");
const toggle = document.querySelector("button[data-desk-toggle]");
const panes = () => root.hasAttribute("data-desk-panes");
/** An Escape from inside the panel, and whether the page heard it. */
function escape() {
  let heard = false;
  const on = () => { heard = true; };
  document.addEventListener("keydown", on);
  el.querySelector('[role="tab"]').dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  document.removeEventListener("keydown", on);
  return heard;
}
async function windowAt(width) {
  viewport = width;
  window.dispatchEvent(new window.Event("resize"));
  await settle(20);
}

test("beside the text the Notebook is the right pane: open from the start, with nothing kept", () => {
  assert.equal(panes(), true, "html[data-desk-panes]");
  assert.equal(el.hidden, false);
  assert.equal(panel.isOpen(), true, "expanded, never started folded");
  assert.equal(root.getAttribute("data-desk-panel"), "open");
  assert.equal(root.hasAttribute("data-desk-shown"), true);
  for (const k of ["lit-desk-panel", "lit-desk-min", "lit-desk-start"]) assert.equal(localStorage.getItem(k), null, k);
});

test("the Notebook pane draws no stage badge: Study's sidebar shows it, once (NX-24, Q266)", () => {
  assert.ok(!el.querySelector(".desk-panel__badge"), "no badge element");
  const head = el.querySelector(".desk-panel__head").textContent;
  assert.ok(!/\b(beta|preview)\b/i.test(head), `the head says only its title: ${head.trim()}`);
});

test("beside the text nothing folds it: its minimize, Escape, the Notebook button, or Your marks off", () => {
  el.querySelector(".desk-panel__collapse").click();
  assert.equal(panel.isOpen(), true, "its minimize does nothing (and desk.css hides it here)");
  assert.equal(escape(), true, "Escape goes on to the page");
  assert.equal(panel.isOpen(), true, "and folds nothing");
  toggle.click();
  assert.equal(panel.isOpen(), true, "the place line's Notebook (hidden here) only brings focus in");
  assert.equal(document.activeElement, el);
  document.dispatchEvent(new CustomEvent(HIDE_EVENT, { detail: { hidden: true } }));
  assert.equal(panel.isOpen(), true, "hiding the marks leaves the pane be");
  document.dispatchEvent(new CustomEvent(HIDE_EVENT, { detail: { hidden: false } }));
  assert.equal(panel.isOpen(), true);
  assert.equal(panes(), true);
});

test("too narrow for the panes it floats, folded to its tab until asked, and folds again the old ways", async () => {
  await windowAt(985); // a 1000px window: the panes hold from a 1082px page
  assert.equal(panes(), false, "floating is not the panes");
  assert.equal(panel.isOpen(), false, "folded by itself, so it never lands on the text unasked");
  assert.equal(root.getAttribute("data-desk-panel"), "open", "still open, as its tab");
  toggle.click();
  assert.equal(panel.isOpen(), true, "the Notebook button expands it");
  assert.equal(escape(), false, "Escape is the panel's here");
  assert.equal(panel.isOpen(), false, "and folds it");
  toggle.click();
  el.querySelector(".desk-panel__collapse").click();
  assert.equal(panel.isOpen(), false, "so does its minimize");
  for (const k of ["lit-desk-panel", "lit-desk-min", "lit-desk-start"]) assert.equal(localStorage.getItem(k), null, k);
});

test("widened again, the panes come back with the Notebook expanded beside the text", async () => {
  await windowAt(1425);
  assert.equal(panes(), true);
  assert.equal(panel.isOpen(), true, "never folded beside the text");
});
