// test/helpers/verse-menu.mjs
//
// The verse menu and the selection panel, for tests of what they hold and of
// what Study puts in them. chapter-tools.js builds both from the one list
// (src/lib/verse-actions.mjs) and offers each to Study through
// `lit:panel-actions`, whose `action` and `place` desk/actions.js fills by
// key. Two ways in:
//
//   - `openVerse(16)` and `selectVerses(16, 17)` open the real panels on John
//     3 as the Read page draws it (`chapterPage()`), as a mouse would.
//   - `offerPanel(fields)` builds a panel's frame from the same list and sends
//     the event with `fields`, as chapter-tools.js does, for a view no page
//     here draws (/desk's LIT pane, `view: "desk"`).
//
// Import browser-env.mjs first, then this with `await import(...)` once
// `CSS.highlights` and `Highlight` are set, since chapter-tools.js reads them
// as it loads. Compare keys, words and booleans, never two elements.

import { readFileSync } from "node:fs";
import { prepareStudyParagraph } from "../../src/lib/chapter-html.ts";
import { settle, window } from "./browser-env.mjs";

export const john3 = JSON.parse(readFileSync(new URL("../../src/data/chapters/john-3.json", import.meta.url), "utf8"));

// chapter-tools.js starts its tools on the page's own chapter as it loads. It
// loads here with no chapter showing, and `chapterPage()` attaches them to
// each page a test draws, as read-on.js does for a chapter it loads.
const held = [...document.body.childNodes];
document.body.replaceChildren();
export const tools = await import("../../src/scripts/chapter-tools.js");
document.body.append(...held);
const { closePanel, currentPanel, showPanel } = await import("../../src/scripts/lit-panel.js");
const { verseActions } = await import("../../src/scripts/panel-pieces.js");

/**
 * John 3 as the Read page draws it, in a `<main>` of its own (anything else in
 * the body stays, the undo bar's root among it), with the verse menu and the
 * selection panel on it. Returns its text's box.
 */
export function chapterPage() {
  closePanel({ force: true });
  document.getSelection()?.removeAllRanges();
  document.querySelector("main")?.remove();
  const seen = new Set();
  const state = { currentVerse: null };
  const body = john3.paragraphs.map((p) => `<div class="p">${prepareStudyParagraph(p, "john", 3, seen, state)}</div>`).join("");
  const main = document.createElement("main");
  main.innerHTML = `
    <div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
      <h1 id="chapter-title">John 3</h1>
      <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
        <div class="chapter-paragraphs">${body}</div>
      </article>
    </div></div>`;
  document.body.prepend(main);
  const container = main.querySelector(".chapter-paragraphs");
  tools.attachChapter(container, { book: "john", chapter: 3, label: "John 3" });
  return container;
}

/** A press by `pointerType`, as the panels hear one: down, up, then the click. */
export function press(el, pointerType = "mouse") {
  el.dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true, pointerType }));
  el.dispatchEvent(new window.PointerEvent("pointerup", { bubbles: true, pointerType }));
  el.click();
}

/** The open panel's element when it is of `kind`, else null. */
const openOf = (kind) => (currentPanel()?.kind === kind ? currentPanel().el : null);

/**
 * A new verse menu on `start` (to `end`, by a press of the second number, as a
 * reader makes a range), opened by `pointerType`; a panel still open is closed
 * first, as a press elsewhere closes it (a press of another verse number
 * would extend its range). Returns the panel, or null.
 */
export async function openVerse(start, end = start, { pointerType = "mouse" } = {}) {
  closePanel();
  press(document.querySelector(`#v${start}`), pointerType);
  if (end !== start) press(document.querySelector(`#v${end}`), pointerType);
  await settle(20);
  return openOf("verse");
}

/**
 * The selection panel over the words of verses `start` to `end`, selected as
 * a mouse leaves them (the panel opens once the selection settles). Returns
 * the panel, or null.
 */
export async function selectVerses(start, end = start) {
  const first = document.querySelector(`[data-verse="${start}"]`);
  const ends = document.querySelectorAll(`[data-verse="${end}"]`);
  const last = ends[ends.length - 1];
  first.dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true, pointerType: "mouse" }));
  const range = document.createRange();
  range.setStart(first, 0);
  range.setEnd(last, last.childNodes.length);
  const sel = document.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  last.dispatchEvent(new window.PointerEvent("pointerup", { bubbles: true, pointerType: "mouse" }));
  document.dispatchEvent(new window.Event("selectionchange"));
  await settle(260);
  return openOf("selection");
}

/**
 * A panel's frame built from the one list, as chapter-tools.js builds it,
 * offered to Study with `fields` (`view`, `kind`, `start`, `end`, `book`,
 * `chapter`, …) and then shown beside verse `start`'s number. Print joins
 * Share's choices, as the Read page puts it (Q149), and Share shows them when
 * pressed. Returns the panel once Study's part is drawn.
 */
export async function offerPanel(fields, { chips = false } = {}) {
  const panel = document.createElement("div");
  panel.classList.add("lit-panel--menu");
  if (chips) panel.classList.add("lit-panel--chips");
  const acts = verseActions({ chips });
  panel.append(acts.top, ...acts.rows);
  const shares = [];
  acts.action("share", ({ show }) => show(shares));
  const detail = {
    panel,
    append: (node) => panel.append(node),
    action: acts.action,
    place: (key, node) => (key === "print" ? shares.push(node) : acts.place(key, node)),
    ...fields,
  };
  document.dispatchEvent(new CustomEvent("lit:panel-actions", { detail }));
  showPanel(document.querySelector(`#v${fields.start}`), panel);
  await settle(20);
  return panel;
}

const shown = (panel) => [...panel.querySelectorAll(".lit-panel__act")].filter((b) => !b.hidden);

/** The actions over a panel's rows, by key, in order. */
export const topKeys = (panel) => shown(panel).map((b) => b.dataset.action);

/** Their words, as a reader sees them. */
export const topWords = (panel) => shown(panel).map((b) => b.textContent.trim());

/** The actions on each of the lines that shows, by key (Q149: Study's three, then Copy and Share). */
export const topLines = (panel) =>
  [...panel.querySelectorAll(".lit-panel__actline")]
    .filter((l) => !l.hidden)
    .map((l) => [...l.querySelectorAll(".lit-panel__act")].filter((b) => !b.hidden).map((b) => b.dataset.action));

/** A top action's button. */
export const act = (panel, key) => panel.querySelector(`.lit-panel__act[data-action="${key}"]`);

/** The rows that hold something, by key, in order. */
export const rowKeys = (panel) =>
  [...panel.querySelectorAll(".lit-panel__slot")].filter((s) => s.childElementCount > 0).map((s) => s.dataset.slot);

/** A row's slot. */
export const row = (panel, key) => panel.querySelector(`.lit-panel__slot[data-slot="${key}"]`);

/** What shows beneath the pressed action's line (one action's choices at a time): its buttons' words. */
export function choiceWords(panel) {
  const box = panel.querySelector(".lit-panel__choices");
  return box.hidden ? [] : [...box.querySelectorAll("button")].map((b) => b.textContent.trim());
}

/** Which action's choices are showing, by key, or null. */
export function choicesOf(panel) {
  const box = panel.querySelector(".lit-panel__choices");
  return box.hidden ? null : (panel.querySelector(".lit-panel__act[aria-expanded='true']")?.dataset.action ?? null);
}

/** The words of a flyout row's trigger and of the buttons in its menu. */
export function flyoutWords(slot) {
  return {
    trigger: slot.querySelector(".lit-flyout__trigger")?.textContent.trim() ?? null,
    items: [...slot.querySelectorAll(".lit-flyout__menu button")].map((b) => b.textContent.trim()),
  };
}

/** Waits until `fn()` (which may be async) is truthy, or fails after `ms`. */
export async function until(fn, what, ms = 3000) {
  const end = Date.now() + ms;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await settle(10);
  }
}

export { closePanel, currentPanel };
