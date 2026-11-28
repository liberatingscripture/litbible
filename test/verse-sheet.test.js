// The phone's verse sheet, and a finger's panels wherever Study is off
// (chapter-tools.js, flatActions; FLAT_ACTIONS in src/lib/verse-actions.mjs;
// SITE-FEATHERBOA.md, "The phone" and "Beside the text"; BS-10, PH-16 to
// PH-20): Copy and Copy link, then Share text… and Share image…, two by two
// with an icon beside each word, then Copy with footnotes the panel's width;
// no Print, no Share… group, and no flyout, each acting in one press; and the
// sheet itself: the page dimmed, the bars held, Escape closing it with focus
// back on the verse number. Driven through the real chapter-tools.js on John
// 3 (test/helpers/verse-menu.mjs), opened by a finger. Compare keys, words,
// and booleans, never two elements (a failing assert.equal on DOM nodes
// hangs out of memory).
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";
import { FLAT_ACTIONS, labelOf } from "../src/lib/verse-actions.mjs";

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

const KEYS = FLAT_ACTIONS.map((a) => a.key);
const keys = (panel) => [...panel.querySelectorAll("[data-action]")].map((b) => b.dataset.action);
const words = (panel) => [...panel.querySelectorAll("[data-action]")].map((b) => b.textContent.trim());
const button = (panel, key) => panel.querySelector(`[data-action="${key}"]`);
/** The button an action is pressed by (Share image… is a step that holds its button). */
const pressable = (panel, key) => { const el = button(panel, key); return el.matches("button") ? el : el.querySelector("button"); };
const pairs = (panel) => [...panel.querySelectorAll(".lit-panel__pair")].map((p) => [...p.querySelectorAll("[data-action]")].map((b) => b.dataset.action));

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

test("the list: Copy, Copy link, Share text…, and Share image… across, each with an icon, then Copy with footnotes alone; no Print", () => {
  assert.deepEqual(KEYS, ["copy", "link", "text", "image", "footnotes"]);
  assert.deepEqual(KEYS.map(labelOf), ["Copy", "Copy link", "Share text…", "Share image…", "Copy with footnotes"]);
  assert.deepEqual(FLAT_ACTIONS.filter((a) => a.across).map((a) => a.icon), ["copy", "link", "share", "image"]);
  assert.equal(FLAT_ACTIONS.find((a) => a.key === "footnotes").icon, null);
  assert.equal(FLAT_ACTIONS.some((a) => a.key === "print"), false);
});

test("a finger's verse sheet without Study: the five, two by two with their icons, then Copy with footnotes the sheet's width (PH-16 to PH-20)", async () => {
  const panel = await openVerse(16, 16, { pointerType: "touch" });
  assert.equal(panel.classList.contains("lit-panel--sheet"), true, "a bottom sheet");
  assert.equal(panel.classList.contains("lit-panel--flat"), true);
  assert.deepEqual(keys(panel), KEYS);
  assert.deepEqual(words(panel), KEYS.map(labelOf), "the list's words, one name per action");
  assert.deepEqual(pairs(panel), [["copy", "link"], ["text", "image"]]);
  assert.equal(button(panel, "footnotes").parentElement.classList.contains("lit-panel__flat"), true, "its own line");
  for (const key of ["copy", "link", "text", "image"]) assert.ok(button(panel, key).querySelector("svg"), `${key} has its icon`);
  assert.equal(button(panel, "footnotes").querySelector("svg"), null, "Copy with footnotes is its word alone");
  for (const key of KEYS) assert.equal(pressable(panel, key).classList.contains("kit-btn--tinted"), true, `${key} is the kit's tinted button`);
  assert.equal(panel.querySelector(".lit-flyout"), null, "no flyout");
  assert.equal(panel.querySelector(".lit-panel__slot"), null, "no rows");
  assert.equal([...panel.querySelectorAll("button")].some((b) => /^Print/.test(b.textContent.trim())), false, "no Print");
});

test("each acts in one press: Copy the words, the reference, and the link; Copy link the link; Copy with footnotes the handout", async () => {
  const panel = await openVerse(16, 16, { pointerType: "touch" });
  button(panel, "copy").click();
  await until(() => clipboard.length === 1, "the copy");
  assert.match(clipboard[0], /\n— John 3:16 \(LIT\)\nhttp:\/\/localhost\/john-3#v16$/);
  await until(() => button(panel, "copy").textContent.trim() === "Copied", "Copy's word");
  button(panel, "link").click();
  await until(() => clipboard.length === 2, "the link");
  assert.equal(clipboard[1], "http://localhost/john-3#v16");
  button(panel, "footnotes").click();
  await until(() => clipboard.length === 3, "the handout");
  assert.match(clipboard[2], /John 3:16/);
  assert.match(clipboard[2], /http:\/\/localhost\/john-3#v16/);
});

test("Share text… hands the share sheet the words and the link; with no share sheet it isn't drawn, and Share image… keeps its pair", async () => {
  let panel = await openVerse(16, 16, { pointerType: "touch" });
  button(panel, "text").click();
  await until(() => shared.length === 1, "the share sheet");
  assert.equal(shared[0].url, "http://localhost/john-3#v16");
  assert.match(shared[0].text, /John 3:16 \(LIT\)/);
  shareSheet(false);
  menu.chapterPage();
  panel = await openVerse(16, 16, { pointerType: "touch" });
  assert.deepEqual(keys(panel), ["copy", "link", "image", "footnotes"]);
  assert.deepEqual(pairs(panel), [["copy", "link"], ["image"]]);
});

test("the selection panel, opened by a finger without Study, holds the same five", async () => {
  const panel = await selectByFinger(16);
  assert.ok(panel, "the selection panel opened");
  assert.equal(panel.classList.contains("lit-panel--flat"), true);
  assert.deepEqual(keys(panel), KEYS);
  assert.deepEqual(words(panel), KEYS.map(labelOf));
});

test("with Study's preview on a finger keeps Study's chips, and a mouse keeps Copy and Share… at any width", async () => {
  document.documentElement.dataset.desk = "on";
  let panel = await openVerse(16, 16, { pointerType: "touch" });
  assert.equal(panel.classList.contains("lit-panel--chips"), true);
  assert.equal(panel.classList.contains("lit-panel--flat"), false);
  assert.ok(panel.querySelector('.lit-panel__slot[data-slot="share"]'), "Share's row");
  delete document.documentElement.dataset.desk;
  menu.chapterPage();
  panel = await openVerse(16, 16, { pointerType: "mouse" });
  assert.equal(panel.classList.contains("lit-panel--flat"), false);
  assert.equal(panel.classList.contains("lit-panel--chips"), false);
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
