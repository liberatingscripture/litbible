// Share in the verse menu and the selection panel, as BVJ laid it out at
// Checkpoint A (Q149: "it should act like “copy”"; SITE-FEATHERBOA.md,
// "Beside scripture"; E111), driven through the real chapter-tools.js,
// verseActions and imageStep, with no Study: Copy and Share on one line, and
// no rows. Pressing Share shares nothing; it opens its choices beneath the
// line, as Copy does: Share text… and Share image…. Choosing Share image…
// keeps them open and its questions replace it there, one after another;
// putting the choices away (Escape, or another action) puts the button back.
// A finger without Study keeps PH-20: Copy alone, then Share's two standing
// on their own. Compare indexes and booleans, never two elements (a failing
// assert.equal on DOM nodes hangs out of memory).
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
// A share sheet, so Share's choices hold Share text… (a test takes it away);
// it counts what it is handed.
let shared = 0;
const shareSheet = (on) =>
  on
    ? Object.defineProperty(window.navigator, "share", { configurable: true, value: async () => void shared++ })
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
const { act, choiceWords, choicesOf, openVerse, rowKeys, selectVerses, topKeys, topLines } = menu;

const labels = (el) => [...el.querySelectorAll("button")].map((b) => b.textContent.trim());
const click = (el, detail = 1) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, detail }));
const box = (panel) => panel.querySelector(".lit-panel__choices");
const step = (panel) => panel.querySelector(".lit-panel__choices .lit-image");
const escape = (el) => el.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

/** The verse menu on `start` (to `end`) with Share's choices open, by a mouse (`detail` 1) or a key (0). */
async function shareOpen(start = 16, end = start, detail = 1) {
  const panel = await openVerse(start, end);
  click(act(panel, "share"), detail);
  await settle();
  return panel;
}

beforeEach(() => {
  shareSheet(true);
  shared = 0;
  menu.chapterPage();
});

test("Q149: without Study, Copy and Share share one line, with no rows, and Share's press opens its choices beneath it and shares nothing", async () => {
  const panel = await openVerse(16);
  assert.deepEqual(topLines(panel), [["copy", "share"]], "Study's line is hidden");
  assert.deepEqual(topKeys(panel), ["copy", "share"]);
  assert.deepEqual(rowKeys(panel), []);
  assert.equal(panel.querySelector(".lit-flyout"), null, "no flyout");
  const share = act(panel, "share");
  assert.equal(share.textContent.trim(), "Share");
  assert.ok(share.querySelector("svg"), "an icon and a word");
  assert.equal(share.getAttribute("aria-expanded"), "false");
  assert.equal(share.getAttribute("aria-controls"), box(panel).id);
  assert.equal(share.hasAttribute("aria-haspopup"), false, "a disclosure, not a menu");

  click(share);
  await settle();
  assert.equal(shared, 0, "the press shares nothing");
  assert.equal(choicesOf(panel), "share");
  assert.equal(share.getAttribute("aria-expanded"), "true");
  assert.deepEqual(choiceWords(panel), ["Share text…", "Share image…"]);
  assert.equal(share.nextElementSibling?.classList.contains("lit-panel__choices"), true, "the choices follow Share in the tab order");
  assert.equal(box(panel).closest(".lit-panel__actline")?.contains(share), true, "and are drawn under its line");
  assert.equal(menu.currentPanel()?.kind, "verse", "the menu stays open");
});

test("one action's choices at a time: Copy's put Share's away, and Share's put Copy's away", async () => {
  const panel = await openVerse(16);
  click(act(panel, "copy"));
  await settle();
  assert.equal(choicesOf(panel), "copy");
  click(act(panel, "share"));
  await settle();
  assert.equal(choicesOf(panel), "share");
  assert.equal(act(panel, "copy").getAttribute("aria-expanded"), "false");
  assert.deepEqual(choiceWords(panel), ["Share text…", "Share image…"]);
  click(act(panel, "copy"));
  await settle();
  assert.equal(choicesOf(panel), "copy");
  assert.equal(act(panel, "share").getAttribute("aria-expanded"), "false");
});

test("Share text… opens the share sheet", async () => {
  const panel = await shareOpen();
  click([...box(panel).querySelectorAll("button")].find((b) => b.textContent.trim() === "Share text…"));
  await settle();
  assert.equal(shared, 1);
});

test("choosing Share image… keeps Share's choices open and its questions replace it in its place, on a line of their own", async () => {
  const panel = await shareOpen();
  click(step(panel).querySelector("button"), 0);
  await settle();
  assert.equal(choicesOf(panel), "share", "the choices stay open");
  assert.deepEqual(choiceWords(panel), ["Share text…", "Ink", "Paper"]);
  assert.equal(step(panel).classList.contains("lit-image--open"), true, "the open step takes a line of its own");
  // Ink puts Paper's question in its own place at once (reduced motion), so
  // the button pressed has left the panel by the time its click is heard.
  click([...step(panel).querySelectorAll("button")][0], 0);
  await settle();
  assert.deepEqual(choiceWords(panel), ["Share text…", "Square", "Story"]);
  assert.equal(choicesOf(panel), "share");
  assert.equal(menu.currentPanel()?.kind, "verse", "the menu stays open");
});

test("a keyboard press of Share focuses Share text…, and of Share image… its first question; the questions are plain buttons Tab reaches", async () => {
  const panel = await shareOpen(16, 16, 0);
  assert.equal(document.activeElement.textContent.trim(), "Share text…");
  const start = step(panel).querySelector("button");
  start.focus();
  click(start, 0);
  await settle();
  const choices = [...step(panel).querySelectorAll("button")];
  assert.ok(document.activeElement === choices[0], "focus is on the first question");
  assert.equal(choices.some((b) => b.hasAttribute("role")), false, "no menu items: they are no menu");
});

test("a mouse press in the selection panel (pointerFocus: false) moves no focus", async () => {
  const panel = await selectVerses(16);
  assert.ok(panel, "the selection panel opened");
  assert.deepEqual(topKeys(panel), ["copy", "share"]);
  click(act(panel, "share"), 1);
  await settle();
  assert.deepEqual(choiceWords(panel), ["Share text…", "Share image…"]);
  click(step(panel).querySelector("button"), 1);
  await settle();
  assert.equal(panel.contains(document.activeElement), false, "focus did not go into the panel");
  assert.deepEqual(choiceWords(panel), ["Share text…", "Ink", "Paper"]);
});

test("Escape in Share's choices mid-question puts them away and Share image… back, and focus on Share; the menu stays open", async () => {
  const panel = await shareOpen(16, 16, 0);
  click(step(panel).querySelector("button"), 0);
  await settle();
  assert.deepEqual(labels(step(panel)), ["Ink", "Paper"]);
  escape(document.activeElement);
  await settle();
  assert.equal(choicesOf(panel), null);
  assert.ok(document.activeElement === act(panel, "share"), "focus is back on Share");
  assert.equal(menu.currentPanel()?.kind, "verse", "the menu stays open");
  click(act(panel, "share"));
  await settle();
  assert.deepEqual(choiceWords(panel), ["Share text…", "Share image…"], "opening them again starts over");
  assert.equal(step(panel).classList.contains("lit-image--open"), false);
});

test("Copy pressed mid-question puts Share image… back too", async () => {
  const panel = await shareOpen();
  click(step(panel).querySelector("button"), 1);
  await settle();
  click(act(panel, "copy"));
  await settle();
  click(act(panel, "share"));
  await settle();
  assert.deepEqual(choiceWords(panel), ["Share text…", "Share image…"]);
});

test("too long: the reason replaces the step, Share text… stays beside it, and keyboard focus lands on it", async () => {
  const panel = await shareOpen(16, 21, 0);
  measureWidth = 1000; // every word fills a line, so six verses overflow both sizes
  try {
    const start = step(panel).querySelector("button");
    start.focus();
    click(start, 0);
    await settle();
  } finally {
    measureWidth = 10;
  }
  const note = step(panel).querySelector(".lit-image__note");
  assert.ok(note !== null, "the reason is shown: " + step(panel).textContent);
  assert.equal(choicesOf(panel), "share", "among Share's choices, which stay open");
  assert.ok(document.activeElement === note, "focus is on the reason");
  assert.deepEqual(choiceWords(panel), ["Share text…"], "Share text… is still there");
  escape(note);
  await settle();
  click(act(panel, "share"));
  await settle();
  assert.deepEqual(choiceWords(panel), ["Share text…", "Share image…"], "opening them again starts over");
});

test("with no share sheet Share's choices are Share image… alone", async () => {
  shareSheet(false);
  const panel = await shareOpen();
  assert.deepEqual(choiceWords(panel), ["Share image…"]);
});

test("PH-20: a finger without Study gets Copy alone, then Share text… and Share image… standing on their own in one row, with no Share", async () => {
  const panel = await openVerse(16, 16, { pointerType: "touch" });
  assert.equal(panel.classList.contains("lit-panel--chips"), true);
  assert.deepEqual(topKeys(panel), ["copy"]);
  assert.equal(act(panel, "share").hidden, true, "no Share");
  const own = panel.querySelector(".lit-panel__acts + .lit-panel__row");
  assert.ok(own !== null, "a row of their own after the actions");
  assert.deepEqual(labels(own), ["Share text…", "Share image…"]);
  assert.equal(own.classList.contains("lit-panel__row--halves"), true, "exact halves");
  assert.equal(panel.querySelector(".lit-panel__acts").classList.contains("lit-panel__acts--rows"), true, "past the line");
  shareSheet(false);
  menu.chapterPage();
  const alone = await openVerse(16, 16, { pointerType: "touch" });
  assert.deepEqual(labels(alone.querySelector(".lit-panel__acts + .lit-panel__row")), ["Share image…"]);
});
