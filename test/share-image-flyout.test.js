// Share… in the verse menu and the selection panel (SITE-FEATHERBOA.md,
// "Beside scripture," BS-07 and BS-11; E111, BVJ 2026-11-12), driven through
// the real chapter-tools.js, flyoutRow and imageStep, with no Study: the top
// row is Copy alone and Share… the one row, a flyout of Share text… and Share
// image…. Choosing Share image… keeps the flyout open and the questions
// replace it there, one after another; closing the flyout puts the button
// back; a finger's chips carry the same names, flat. Compare indexes and
// booleans, never two elements (a failing assert.equal on DOM nodes hangs out
// of memory).
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";

window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} }); // reduced motion: swaps are immediate
globalThis.matchMedia = window.matchMedia;
document.fonts = { load: async () => [] };
window.Image = class {
  decode() {
    return Promise.reject(new Error("no emblem here"));
  }
};
globalThis.Image = window.Image;
// A share sheet, so Share… holds Share text… (a test takes it away).
const shareSheet = (on) =>
  on
    ? Object.defineProperty(window.navigator, "share", { configurable: true, value: async () => {} })
    : delete window.navigator.share;

// A canvas that accepts every drawing call, measures text at `measureWidth`
// per string, and "encodes" an empty PNG.
let measureWidth = 10;
const canvasProto = window.HTMLCanvasElement.prototype;
canvasProto.getContext = function getContext() {
  return new Proxy({}, { get: (t, k) => (k === "measureText" ? () => ({ width: measureWidth }) : k in t ? t[k] : () => ({ addColorStop() {} })), set: (t, k, v) => ((t[k] = v), true) });
};
canvasProto.toBlob = function toBlob(cb) {
  cb(new Blob(["png"], { type: "image/png" }));
};

const menu = await import("./helpers/verse-menu.mjs");
const { openVerse, row, rowKeys, selectVerses, topKeys } = menu;

const labels = (el) => [...el.querySelectorAll("button")].map((b) => b.textContent.trim());
const click = (el, detail = 1) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, detail }));
const flyout = (shareRow) => shareRow.querySelector(".lit-flyout__menu");
const trigger = (shareRow) => shareRow.querySelector(".lit-flyout__trigger");
const wrap = (shareRow) => shareRow.querySelector(".lit-flyout");
const step = (shareRow) => shareRow.querySelector(".lit-image");

/** The verse menu on `start` (to `end`) and its Share row. */
async function build(start = 16, end = start, options) {
  const panel = await openVerse(start, end, options);
  return { panel, shareRow: row(panel, "share") };
}

beforeEach(() => {
  shareSheet(true);
  menu.chapterPage();
});

test("BS-07: without Study the top row is Copy alone and Share… the one row, a flyout of Share text… and Share image…", async () => {
  const { panel, shareRow } = await build();
  assert.deepEqual(topKeys(panel), ["copy"]);
  assert.deepEqual(rowKeys(panel), ["share"]);
  assert.equal(trigger(shareRow).textContent.trim(), "Share…");
  assert.equal(trigger(shareRow).getAttribute("aria-haspopup"), "menu");
  assert.deepEqual(labels(flyout(shareRow)), ["Share text…", "Share image…"]);
});

test("choosing Share image… keeps the flyout open and the questions replace it in its place", async () => {
  const { shareRow } = await build();
  click(trigger(shareRow));
  assert.equal(flyout(shareRow).hidden, false);
  click(step(shareRow).querySelector("button"), 0);
  await settle();
  assert.equal(flyout(shareRow).hidden, false, "the flyout stays open");
  assert.equal(trigger(shareRow).hidden, false, "the Share row stays");
  assert.deepEqual(labels(flyout(shareRow)), ["Share text…", "Ink", "Paper"]);
  click([...step(shareRow).querySelectorAll("button")][0], 0);
  await settle();
  assert.deepEqual(labels(flyout(shareRow)), ["Share text…", "Square", "Story"]);
  assert.equal(flyout(shareRow).hidden, false);
});

test("a keyboard press focuses the first question; the questions are menu items the arrows and Home/End reach", async () => {
  const { shareRow } = await build();
  click(trigger(shareRow), 0);
  const start = step(shareRow).querySelector("button");
  start.focus();
  click(start, 0);
  await settle();
  const choices = [...step(shareRow).querySelectorAll("button")];
  assert.ok(document.activeElement === choices[0], "focus is on the first choice");
  assert.ok(choices.every((b) => b.getAttribute("role") === "menuitem"));
  const key = (k) => document.activeElement.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true }));
  key("ArrowDown");
  assert.ok(document.activeElement === choices[1]);
  key("Home");
  assert.equal(document.activeElement.textContent.trim(), "Share text…");
  key("End");
  assert.ok(document.activeElement === choices[1]);
});

test("a mouse press in the selection panel (pointerFocus: false) moves no focus", async () => {
  const panel = await selectVerses(16);
  assert.ok(panel, "the selection panel opened");
  const shareRow = row(panel, "share");
  click(trigger(shareRow));
  click(step(shareRow).querySelector("button"), 1);
  await settle();
  assert.equal(document.activeElement.closest(".lit-flyout") === null, true, "focus did not go into the flyout");
});

test("closing the flyout mid-question puts Share image… back", async () => {
  const { shareRow } = await build();
  click(trigger(shareRow));
  click(step(shareRow).querySelector("button"), 1);
  await settle();
  assert.deepEqual(labels(step(shareRow)), ["Ink", "Paper"]);
  wrap(shareRow).closeFlyout();
  assert.deepEqual(labels(flyout(shareRow)), ["Share text…", "Share image…"]);
  assert.equal(step(shareRow).classList.contains("lit-image--open"), false);
  click(trigger(shareRow));
  assert.deepEqual(labels(flyout(shareRow)), ["Share text…", "Share image…"]);
});

test("the flyout holds while a swap drops focus for a beat, and while the pointer is over it", async () => {
  const { shareRow } = await build();
  click(trigger(shareRow), 0);
  const start = step(shareRow).querySelector("button");
  start.focus();
  click(start, 0);
  await settle(300);
  assert.equal(flyout(shareRow).hidden, false, "still open after the focus handoff");
  // A hover-opened flyout with the pointer resting on it does not time out.
  wrap(shareRow).closeFlyout();
  wrap(shareRow).dispatchEvent(new window.Event("pointerenter"));
  trigger(shareRow).dispatchEvent(new window.Event("pointerenter"));
  assert.equal(flyout(shareRow).hidden, false);
  wrap(shareRow).dispatchEvent(new window.Event("focusout", { bubbles: true }));
  await settle(300);
  assert.equal(flyout(shareRow).hidden, false);
});

test("too long: the reason replaces the step, Share text… stays above it, and keyboard focus lands on it", async () => {
  const { shareRow } = await build(16, 21);
  measureWidth = 1000; // every word fills a line, so six verses overflow both sizes
  try {
    click(trigger(shareRow), 0);
    const start = step(shareRow).querySelector("button");
    start.focus();
    click(start, 0);
    await settle();
  } finally {
    measureWidth = 10;
  }
  const note = step(shareRow).querySelector(".lit-image__note");
  assert.ok(note !== null, "the reason is shown: " + step(shareRow).textContent);
  assert.equal(flyout(shareRow).hidden, false, "in the flyout, which stays open");
  assert.ok(document.activeElement === note, "focus is on the reason");
  assert.deepEqual(labels(flyout(shareRow)), ["Share text…"], "Share text… is still there");
  document.activeElement.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  assert.equal(document.activeElement.textContent.trim(), "Share text…", "an arrow key leaves the reason for Share text…");
  wrap(shareRow).closeFlyout();
  assert.deepEqual(labels(flyout(shareRow)), ["Share text…", "Share image…"], "reopening starts over");
});

test("with no share sheet Share… holds Share image… alone; a finger's chips carry the same names, flat", async () => {
  shareSheet(false);
  const plain = await build();
  assert.equal(trigger(plain.shareRow).textContent.trim(), "Share…");
  assert.deepEqual(labels(flyout(plain.shareRow)), ["Share image…"]);
  shareSheet(true);
  menu.chapterPage();
  // Without Study a finger gets the chips with Study's actions absent (test/verse-sheet.test.js).
  const chips = await build(16, 16, { pointerType: "touch" });
  assert.equal(chips.panel.classList.contains("lit-panel--chips"), true);
  assert.equal(chips.panel.querySelector(".lit-flyout__menu"), null, "no flyout");
  const shares = [...chips.panel.querySelectorAll('.lit-panel__slot[data-slot="share"] button')].map((b) => b.textContent.trim());
  assert.deepEqual(shares, ["Share text…", "Share image…"]);
});
