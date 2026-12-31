// E144 driven: every highlight that changes the notebook puts up the undo bar,
// a plain new one included, over the real notebook store on fake-indexeddb.
// Until 2026-11-17 only a removal or a colour cutting into another did, so in
// Chrome on a laptop BVJ saw no bar after a highlight unless it overlapped an
// earlier one. Pressed as a reader presses them (SITE-FEATHERBOA.md, "Beside
// scripture"): the verse menu's Highlight marks the words in the last color
// used (BS-03), then shows the colors beneath it; a color recolors and closes
// the menu.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
// An open channel keeps node alive; the store here is never closed.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};
// The CSS Custom Highlight API, which the desk needs before it offers Highlight.
CSS.highlights = new Map();
globalThis.Highlight = class Highlight {};

const ctx = () => ({ client: "web/test", contentVersion: "v1" });

const menu = await import("./helpers/verse-menu.mjs");
menu.chapterPage();
const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory } = await import("../src/scripts/desk/history.js");
const { initActions } = await import("../src/scripts/desk/actions.js");
const { hideUndo } = await import("../src/scripts/desk/undo-bar.js");

const store = await openStore({ ctx });
createHistory({ store, ctx });
initActions({ store, ctx });

const bar = () => document.querySelector(".desk-undo__bar");
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const undoButton = () => document.querySelector(".desk-undo__undo");
const live = () => document.querySelector("[data-undo-live]")?.textContent ?? "";
const highlights = async () => (await store.byChapter("john", 3)).filter((r) => r.kind === "highlight");
const pressed = (panel) => [...panel.querySelectorAll(".desk-hl-dot")].filter((d) => d.getAttribute("aria-pressed") === "true").map((d) => d.dataset.color);

/** The verse menu on `start`–`end` with its Highlight pressed; returns the menu, its colors showing. */
async function pressHighlight(start, end = start) {
  const panel = await menu.openVerse(start, end);
  assert.ok(panel, `the menu on ${start} opened`);
  menu.act(panel, "highlight").click();
  await menu.until(() => panel.querySelector(".desk-hl-dot"), "the colors beneath Highlight");
  await settle(80); // the bar's spoken notice lands after a short timeout
  return panel;
}

/** Press a color among Highlight's choices; the menu closes. */
async function choose(panel, color) {
  const dot = panel.querySelector(`.desk-hl-dot[aria-label="Highlight ${color}"]`);
  assert.ok(dot, `the menu offers ${color}`);
  dot.click();
  await menu.until(() => !panel.isConnected, "the menu to close after the press");
  await settle(80);
}

beforeEach(() => hideUndo());

test("E144: the first highlight in an empty notebook shows the undo bar, and its Undo takes the highlight off", async () => {
  const panel = await pressHighlight(16);
  assert.equal(bar().hidden, false, "the bar is showing");
  assert.equal(barText(), "John 3:16 highlighted yellow.", "the first of the colors, with none used yet");
  assert.equal(undoButton().textContent, "Undo");
  assert.equal(undoButton().hidden, false);
  assert.match(live(), /^John 3:16 highlighted yellow\. Press (Ctrl\+Z|⌘Z) to undo\.$/, "it is still announced (BA18)");
  assert.equal((await highlights()).length, 1);
  assert.deepEqual(pressed(panel), ["yellow"], "the colors show beneath, the one used pressed");
  assert.equal(panel.isConnected, true, "the menu stays open on them");

  undoButton().click();
  await menu.until(async () => (await highlights()).length === 0, "the highlight to be taken off");
  await menu.until(() => /^Undone:/.test(barText()), "the bar to say it was undone");
  assert.equal(undoButton().textContent, "Redo");
});

test("E144 and BS-03: a plain highlight after earlier marks shows the bar too, in the last color used", async () => {
  await choose(await pressHighlight(17), "green");
  assert.equal(barText(), "John 3:17 highlighted green.");
  hideUndo();
  // Apart from the green on 3:17, touching no other colour.
  await pressHighlight(19);
  assert.equal(bar().hidden, false, "the bar is showing for the second highlight");
  assert.equal(barText(), "John 3:19 highlighted green.");
  assert.equal(undoButton().textContent, "Undo");
});

test("E144: widening a highlight of the same colour shows the bar", async () => {
  // Words that hold a highlight are left as they are by the press, which
  // shows their color pressed; choosing it takes in the rest.
  const panel = await pressHighlight(17, 18);
  assert.equal(bar().hidden, true, "the press wrote nothing");
  assert.deepEqual(pressed(panel), ["green"]);
  await choose(panel, "green");
  assert.equal(bar().hidden, false);
  assert.equal(barText(), "John 3:17–18 highlighted green.");
});

test("a colour over another still shows the bar, and a press that changes nothing shows none", async () => {
  await pressHighlight(21);
  assert.equal(barText(), "John 3:21 highlighted green.");
  hideUndo();
  await choose(await pressHighlight(21), "pink");
  assert.equal(bar().hidden, false);
  assert.equal(barText(), "John 3:21 highlighted pink.");
  hideUndo();
  const panel = await pressHighlight(21);
  assert.deepEqual(pressed(panel), ["pink"]);
  await choose(panel, "pink");
  assert.equal(bar().hidden, true, "the words were already pink, so nothing was written and nothing is offered");
});
