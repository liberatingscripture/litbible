// A reference hovered in an open footnote's words previews its verses over
// the footnote, which stays (BVJ, 2026-12-05: "It looks like this build took
// away the feature of displaying the contents of a verse when the mouse
// hovers over a link to it. can we bring it back?"). Where Study runs, a
// computer reads a footnote in the margin, and the list at the chapter's
// foot, where a footnote's references previewed, is out of the flow; a note's
// popover on the three panes is the same, and one left open stopped every
// preview on the page. lit-panel.js shows the preview over the open panel
// (showOver), and ref-preview.js asks for that whenever a panel the reader
// opened is up. happy-dom has no layout, so this is about which panels are
// open, not where they stand.

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { resetDom, settle } from "./helpers/browser-env.mjs";

const { showPanel, closePanel, currentPanel, showOver, currentOver } = await import("../src/scripts/lit-panel.js");
await import("../src/scripts/ref-preview.js");

const realFetch = globalThis.fetch;

beforeEach(() => {
  resetDom();
  // public/search/chapters/<book>-<chapter>.json: the chapter's verses in order.
  globalThis.fetch = async () => ({ ok: true, json: async () => Array.from({ length: 28 }, (_, i) => `Words of verse ${i + 1}.`) });
});

afterEach(() => {
  closePanel({ force: true });
  globalThis.fetch = realFetch;
});

/** A footnote open in a panel (as margin-footnote.js opens one), its words linking Matthew 16:18. */
function openFootnote({ kind = "footnote" } = {}) {
  const letter = document.createElement("a");
  letter.href = "#fn-u";
  letter.textContent = "u";
  document.body.append(letter);
  const panel = document.createElement("div");
  panel.className = "lit-panel--footnote lit-panel--fn";
  panel.innerHTML = '<div class="lit-panel__body">See <a class="sref" href="/matthew-16/#v18">Matthew 16:18</a> and <a class="sref" href="/john-1/#v42">John 1:42</a>.</div>';
  showPanel(letter, panel, { restoreFocus: letter, extra: { kind } });
  const [first, second] = panel.querySelectorAll("a.sref");
  return { letter, panel, first, second };
}

/** A mouse's pointer event on `el`. */
function point(type, el) {
  const Pointer = window.PointerEvent ?? window.MouseEvent;
  const e = new Pointer(type, { bubbles: true, pointerType: "mouse" });
  if (e.pointerType !== "mouse") Object.defineProperty(e, "pointerType", { value: "mouse" });
  el.dispatchEvent(e);
}

/** Hover `el` long enough for the preview to open (ref-preview.js waits 350ms). */
async function hover(el) {
  point("pointerover", el);
  await settle(400);
}

const escape = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

test("a reference hovered in an open footnote previews its verse over the footnote, which stays", async () => {
  const { panel, first } = openFootnote();
  await hover(first);
  const over = currentOver();
  assert.ok(over, "a preview shows over the footnote");
  assert.equal(over.kind, "preview");
  assert.equal(over.el.classList.contains("lit-panel--preview"), true);
  assert.equal(over.el.classList.contains("lit-panel--over"), true);
  assert.equal(over.el.isConnected, true);
  assert.equal(currentPanel()?.kind, "footnote", "the footnote is still the open panel");
  assert.equal(panel.isConnected, true);
  assert.match(over.el.querySelector(".lit-panel__heading").textContent, /^Matthew 16:18$/);
  assert.match(over.el.querySelector(".ref-preview__text").textContent, /Words of verse 18\./);
  // Leaving the link closes the preview, never the footnote.
  point("pointerout", first);
  await settle(300);
  assert.equal(currentOver(), null);
  assert.equal(over.el.isConnected, false);
  assert.equal(panel.isConnected, true);
});

test("a note's popover on the three panes previews the same way", async () => {
  const { panel, first } = openFootnote({ kind: "desk-note" });
  await hover(first);
  assert.equal(currentOver()?.kind, "preview");
  assert.equal(currentPanel()?.kind, "desk-note");
  assert.equal(panel.isConnected, true);
});

test("another reference in the footnote takes the preview's place, one at a time", async () => {
  const { first, second } = openFootnote();
  await hover(first);
  const one = currentOver().el;
  point("pointerout", first);
  await hover(second);
  assert.equal(one.isConnected, false);
  assert.match(currentOver().el.querySelector(".lit-panel__heading").textContent, /^John 1:42$/);
  assert.equal(document.querySelectorAll(".lit-panel--over").length, 1);
});

test("Escape closes the preview first, then the footnote", async () => {
  const { panel, first } = openFootnote();
  await hover(first);
  escape();
  assert.equal(currentOver(), null);
  assert.equal(panel.isConnected, true, "the first Escape leaves the footnote");
  escape();
  assert.equal(panel.isConnected, false);
});

test("a press in the preview, its × included, leaves the footnote open; a press elsewhere closes both", async () => {
  const { panel, first } = openFootnote();
  await hover(first);
  const over = currentOver().el;
  over.querySelector(".ref-preview__text").dispatchEvent(new MouseEvent("click", { bubbles: true }));
  assert.equal(currentOver()?.el, over);
  assert.equal(panel.isConnected, true);
  over.querySelector(".lit-panel__close").dispatchEvent(new MouseEvent("click", { bubbles: true }));
  assert.equal(currentOver(), null, "the × closes the preview");
  assert.equal(panel.isConnected, true, "and only the preview");

  await hover(first);
  const again = currentOver().el;
  const elsewhere = document.createElement("p");
  document.body.append(elsewhere);
  elsewhere.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  assert.equal(panel.isConnected, false);
  assert.equal(again.isConnected, false);
  assert.equal(currentOver(), null);
});

test("a panel taking the footnote's place takes the preview with it", async () => {
  const { first } = openFootnote();
  await hover(first);
  const over = currentOver().el;
  const other = document.createElement("div");
  const trigger = document.createElement("button");
  document.body.append(trigger);
  showPanel(trigger, other, { extra: { kind: "verse-menu" } });
  assert.equal(over.isConnected, false);
  assert.equal(currentOver(), null);
});

test("a footnote pinned to the screen has its preview pinned there too", async () => {
  const { panel, first } = openFootnote();
  panel.classList.add("lit-panel--pinned");
  await hover(first);
  assert.equal(currentOver().el.classList.contains("lit-panel--pinned"), true);
});

test("nothing shows over no panel", () => {
  const lone = document.createElement("div");
  assert.equal(showOver(document.body, lone), null);
  assert.equal(lone.isConnected, false);
});

test("a reference elsewhere on the page previews over an open note's popover, which stays", async () => {
  // BVJ, 2026-12-05: with a note's popover open in the margin, the same
  // note's "John 4" in the Notebook tab previewed nothing. A panel opened on
  // purpose is never replaced by a hover; the preview shows over it.
  const { panel } = openFootnote({ kind: "desk-note" });
  const outside = document.createElement("a");
  outside.className = "sref";
  outside.href = "/john-4/";
  outside.textContent = "John 4";
  document.body.append(outside);
  await hover(outside);
  assert.equal(currentOver()?.kind, "preview");
  assert.equal(currentOver().trigger, outside);
  assert.match(currentOver().el.querySelector(".lit-panel__heading").textContent, /^John 4$/);
  assert.equal(currentPanel()?.kind, "desk-note");
  assert.equal(panel.isConnected, true);
  point("pointerout", outside);
  await settle(300);
  assert.equal(currentOver(), null);
  assert.equal(panel.isConnected, true);
});

test("a card a hover opened (a key term's) is replaced by the preview, never covered", async () => {
  // Covered, it would close itself as the pointer left its word, and take the
  // preview with it.
  const term = document.createElement("span");
  document.body.append(term);
  const card = document.createElement("div");
  showPanel(term, card, { extra: { kind: "term", hover: true } });
  const link = document.createElement("a");
  link.className = "sref";
  link.href = "/john-4/#v7";
  link.textContent = "John 4:7";
  document.body.append(link);
  await hover(link);
  assert.equal(currentOver(), null);
  assert.equal(currentPanel()?.kind, "preview");
  assert.equal(card.isConnected, false);
});

test("with no panel open, a hovered reference's preview is the open panel, as before", async () => {
  const link = document.createElement("a");
  link.className = "sref";
  link.href = "/romans-8/#v3";
  link.textContent = "Romans 8:3";
  document.body.append(link);
  await hover(link);
  assert.equal(currentOver(), null);
  assert.equal(currentPanel()?.kind, "preview");
  assert.equal(currentPanel()?.hover, true);
});
