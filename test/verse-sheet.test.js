// The phone's verse sheet, and a finger's panels wherever Study is off
// (chapter-tools.js, panelActions; SITE-FEATHERBOA.md, "The phone" and "Beside
// the text"; BS-10, PH-16 to PH-20; Q170): the chips with Study's actions
// absent, so Copy alone across the top (it copies nothing: it opens Copy text,
// Copy link, and Copy with footnotes), then Share text… and Share image… in
// one row of exact halves; no Share, no Print, and no flyout; and the
// sheet itself: the page dimmed, the bars held, Escape closing it with focus
// back on the verse number. Driven through the real chapter-tools.js on John
// 3 (test/helpers/verse-menu.mjs), opened by a finger. Compare keys, words,
// and booleans, never two elements (a failing assert.equal on DOM nodes
// hangs out of memory).
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";
import { COPY_CHOICES, labelOf } from "../src/lib/verse-actions.mjs";

// A phone: every query matches (under 700px, and reduced motion, so a sheet
// comes and goes at once).
window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
globalThis.matchMedia = window.matchMedia;
document.fonts = { load: async () => [] };
CSS.highlights = new Map();
globalThis.Highlight = class Highlight {};
// A clipboard that keeps what is written, and a share sheet that keeps what it is handed.
const clipboard = [];
const shared = [];
Object.defineProperty(window.navigator, "clipboard", {
  configurable: true,
  value: { writeText: async (text) => void clipboard.push(text) },
});
const shareSheet = (on) =>
  on
    ? Object.defineProperty(window.navigator, "share", { configurable: true, value: async (data) => void shared.push(data) })
    : delete window.navigator.share;

const menu = await import("./helpers/verse-menu.mjs");
const { currentPanel, openVerse, until } = menu;

const words = (nodes) => [...nodes].map((b) => b.textContent.trim());
const act = (panel, key) => panel.querySelector(`.lit-panel__act[data-action="${key}"]`);
const shown = (panel) => words([...panel.querySelectorAll(".lit-panel__act")].filter((b) => !b.hidden));
// PH-20's row: Share's two standing on their own after the actions.
const shareRow = (panel) => panel.querySelector(".lit-panel__acts + .lit-panel__row");
const shareWords = (panel) => words(shareRow(panel).querySelectorAll("button"));
const choiceWords = (panel) => words(panel.querySelectorAll(".lit-panel__choices button"));
const choice = (panel, label) => [...panel.querySelectorAll(".lit-panel__choices button")].find((b) => b.textContent.trim() === label);

/** The selection panel over verse `n`'s words, selected by a finger. */
async function selectByFinger(n) {
  const verse = document.querySelector(`[data-verse="${n}"]`);
  verse.dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" }));
  const range = document.createRange();
  range.selectNodeContents(verse);
  const sel = document.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  verse.dispatchEvent(new window.PointerEvent("pointerup", { bubbles: true, pointerType: "touch" }));
  document.dispatchEvent(new window.Event("selectionchange"));
  await settle(260);
  return currentPanel()?.el ?? null;
}

beforeEach(() => {
  delete document.documentElement.dataset.desk;
  shareSheet(true);
  clipboard.length = 0;
  shared.length = 0;
  menu.chapterPage();
});

test("a finger's verse sheet without Study: Copy alone across the top, then Share text… and Share image… in one row, tinted, with no Print and no flyout (PH-16 to PH-20, Q170)", async () => {
  const panel = await openVerse(16, 16, { pointerType: "touch" });
  assert.equal(panel.classList.contains("lit-panel--sheet"), true, "a bottom sheet");
  assert.equal(panel.classList.contains("lit-panel--chips"), true);
  assert.deepEqual(shown(panel), [labelOf("copy")], "Copy alone across the top");
  assert.ok(act(panel, "copy").querySelector("svg"), "Copy has its icon");
  assert.equal(act(panel, "copy").classList.contains("kit-btn--tinted"), true, "the kit's tinted button");
  assert.deepEqual(shareWords(panel), [labelOf("text"), labelOf("image")], "Share's two, one name per action");
  assert.equal(shareRow(panel).classList.contains("lit-panel__row--halves"), true, "in exact halves");
  assert.equal(panel.querySelector(".lit-flyout"), null, "no flyout");
  assert.equal(panel.querySelector(".lit-panel--flat, .lit-panel__flat"), null, "no flat layout");
  assert.equal(choiceWords(panel).length, 0, "no choices until Copy is pressed");
  assert.equal([...panel.querySelectorAll("button")].some((b) => /^Print/.test(b.textContent.trim())), false, "no Print");
});

test("Copy copies nothing: it opens Copy text, Copy link, and Copy with footnotes, with focus on Copy text; Copy text copies the words", async () => {
  const panel = await openVerse(16, 16, { pointerType: "touch" });
  const copy = act(panel, "copy");
  copy.click();
  await until(() => choiceWords(panel).length === 3, "Copy's choices");
  assert.equal(clipboard.length, 0, "the press copied nothing");
  assert.deepEqual(choiceWords(panel), COPY_CHOICES.map((c) => c.label));
  assert.deepEqual(choiceWords(panel), ["Copy text", "Copy link", "Copy with footnotes"]);
  assert.equal(copy.getAttribute("aria-expanded"), "true");
  assert.equal(copy.hasAttribute("aria-haspopup"), false, "a disclosure, not a menu");
  assert.equal(document.activeElement === choice(panel, "Copy text"), true, "focus on Copy text");
  choice(panel, "Copy text").click();
  await until(() => clipboard.length === 1, "the text");
  assert.match(clipboard[0], /\n— John 3:16 \(LIT\)\nhttp:\/\/localhost\/john-3#v16$/);
});

test("Copy link copies the link and Copy with footnotes the handout", async () => {
  let panel = await openVerse(16, 16, { pointerType: "touch" });
  act(panel, "copy").click();
  await until(() => choice(panel, "Copy link"), "Copy's choices");
  choice(panel, "Copy link").click();
  await until(() => clipboard.length === 1, "the link");
  assert.equal(clipboard[0], "http://localhost/john-3#v16");
  menu.chapterPage();
  panel = await openVerse(16, 16, { pointerType: "touch" });
  act(panel, "copy").click();
  await until(() => choice(panel, "Copy with footnotes"), "Copy's choices");
  choice(panel, "Copy with footnotes").click();
  await until(() => clipboard.length === 2, "the handout");
  assert.match(clipboard[1], /John 3:16/);
  assert.match(clipboard[1], /http:\/\/localhost\/john-3#v16/);
});

test("Escape in Copy's choices puts them away and returns focus to Copy; a second Escape closes the sheet", async () => {
  const panel = await openVerse(16, 16, { pointerType: "touch" });
  const copy = act(panel, "copy");
  copy.click();
  await until(() => choiceWords(panel).length === 3, "Copy's choices");
  choice(panel, "Copy text").dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(choiceWords(panel).length, 0);
  assert.equal(copy.getAttribute("aria-expanded"), "false");
  assert.equal(document.activeElement === copy, true, "focus back on Copy");
  assert.equal(currentPanel() !== null, true, "the sheet stays");
  copy.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await settle(20);
  assert.equal(currentPanel(), null, "the second Escape closes it");
});

test("Share text… hands the share sheet the words and the link; with no share sheet it isn't drawn, and Share image… is the row's alone", async () => {
  let panel = await openVerse(16, 16, { pointerType: "touch" });
  [...shareRow(panel).querySelectorAll("button")].find((b) => b.textContent.trim() === "Share text…").click();
  await until(() => shared.length === 1, "the share sheet");
  assert.equal(shared[0].url, "http://localhost/john-3#v16");
  assert.match(shared[0].text, /John 3:16 \(LIT\)/);
  shareSheet(false);
  menu.chapterPage();
  panel = await openVerse(16, 16, { pointerType: "touch" });
  assert.deepEqual(shareWords(panel), ["Share image…"]);
  assert.equal(shareRow(panel).classList.contains("lit-panel__row--halves"), false, "alone, the row's width");
});

test("the selection panel, opened by a finger without Study, holds the same: Copy, then Share's two", async () => {
  const panel = await selectByFinger(16);
  assert.ok(panel, "the selection panel opened");
  assert.deepEqual(shown(panel), ["Copy"]);
  assert.deepEqual(shareWords(panel), ["Share text…", "Share image…"]);
  act(panel, "copy").click();
  await until(() => choiceWords(panel).length >= 3, "Copy's choices");
  assert.deepEqual(choiceWords(panel).slice(0, 3), ["Copy text", "Copy link", "Copy with footnotes"]);
  assert.equal(clipboard.length, 0, "the press copied nothing");
});

test("with Study's preview on a finger's chips put Share beside Copy, its choices beneath their line (Q149), and a mouse keeps Copy and Share at any width", async () => {
  document.documentElement.dataset.desk = "on";
  let panel = await openVerse(16, 16, { pointerType: "touch" });
  assert.equal(panel.classList.contains("lit-panel--chips"), true);
  assert.deepEqual(shown(panel), ["Copy", "Share"]);
  assert.equal(shareRow(panel), null, "no row of Share's own");
  act(panel, "share").click();
  await until(() => choiceWords(panel).length === 2, "Share's choices");
  assert.deepEqual(choiceWords(panel), ["Share text…", "Share image…"]);
  assert.equal(shared.length, 0, "the press shared nothing");
  delete document.documentElement.dataset.desk;
  menu.chapterPage();
  panel = await openVerse(16, 16, { pointerType: "mouse" });
  assert.equal(panel.classList.contains("lit-panel--chips"), false);
  assert.deepEqual(shown(panel), ["Copy", "Share"]);
  assert.equal(shareRow(panel), null);
});

test("the sheet dims the page and holds the bars while open; Escape closes it, with focus back on the verse number", async () => {
  const panel = await openVerse(16, 16, { pointerType: "touch" });
  assert.ok(panel.querySelector(":scope > .sheet-handle"), "a handle at its top");
  assert.ok(document.querySelector(".sheet-scrim"), "the page dimmed");
  assert.equal(document.documentElement.hasAttribute("data-sheet-open"), true, "the bars held");
  assert.equal(document.activeElement === panel, true, "focus moved in");
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await settle(20);
  assert.equal(currentPanel(), null, "closed");
  assert.equal(panel.isConnected, false);
  assert.equal(document.querySelector(".sheet-scrim"), null, "the dim gone (at once, with reduced motion)");
  assert.equal(document.documentElement.hasAttribute("data-sheet-open"), false, "the bars let go");
  assert.equal(document.activeElement?.id, "v16", "focus back on the verse number");
});
