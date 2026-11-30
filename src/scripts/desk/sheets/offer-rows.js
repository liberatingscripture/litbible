// src/scripts/desk/sheets/offer-rows.js
//
// The rows of a tab beside a sheet, which go onto the sheet's page
// (Featherboa's Phase 11e; SITE-FEATHERBOA.md, "What each place shows beside
// it"): the Collection tab (collections/collection-beside.js; ST-42 to ST-48)
// and the Sheet tab (sheets/sheet-beside.js; ST-39). The tab draws its rows
// in a listbox, each a `rowShell` (`[role="option"][data-key]`, one that
// can't be chosen `aria-disabled`), with its words and `smallLine` under them,
// as the Notebook's rows are; `offerRows` wires the rest, one way for both:
//
// - **Rows are chosen as the Notebook's are** (NB-08, desk-choose.mjs): a
//   click chooses a row, Ctrl (⌘) adds, Shift reaches; the arrows, Home,
//   End, Space, Shift+Space, Enter, Ctrl+A, and Escape from the keyboard.
//   Choosing moves no other tab (the LIT tab may share this pane).
// - **What is chosen goes onto the sheet two ways** (ST-45, ST-46): the foot
//   bar's "Add to sheet," which lands after the part chosen on the page, else
//   at the end; or a drag onto the page, which lands where its green line
//   shows. A row dragged that isn't chosen goes alone. The bar is at the
//   pane's foot because in the tab row, at 320px, it cut off the open tab's
//   name.
// - **The tab makes the offer** (sheet-offers.js): its parts are made by the
//   editor over the sheet as saved, in one change (`putParts`,
//   sheet-editor.js), so one Ctrl+Z takes them back. A drag carries a token,
//   not the parts: a page reads a drag's data only at the drop.
// - **Choosing changes attributes and words only**, so nothing here takes a
//   node out of the page while the reader types (SH-39).

import { NOTHING, chooseAll, chooseRow, chosenWords, keepChosen } from "../../../lib/desk-choose.mjs";
import { canEdit } from "../../../lib/desk-records.mjs";
import { make, setWords } from "../dom.js";
import { showNotice } from "../undo-bar.js";
import { setTip } from "../../tip.js";
import { OFFER_TYPE, holdOffer, releaseOffer } from "./sheet-offers.js";

/** The words of a passage whose chapter couldn't be read. */
export const UNREAD = "These verses couldn’t be read just now.";

/** "1 part" or "3 parts". */
export const partsWords = (n) => (n === 1 ? "1 part" : `${n} parts`);

/**
 * A passage's words as one plain line, for a row cut to three lines: no verse
 * numbers or footnote letters, its paragraphs and poetry lines run together.
 * `words` is an element (`viewHost`'s `passageText`) or plain text (a test's).
 */
export function plainWords(words) {
  if (!(words instanceof Element)) return String(words ?? "").replace(/\s+/g, " ").trim();
  const copy = words.cloneNode(true);
  for (const n of copy.querySelectorAll("sup, .sr-only, [aria-hidden='true']")) n.remove();
  for (const block of copy.querySelectorAll("p, blockquote, li, div, br")) block.after(" ");
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
}

/**
 * One row, empty: the tab adds its words and small line. `sig` is what it
 * shows, so a draw can tell whether its words changed. A row `offered` is
 * chosen and dragged; one that isn't shows but is unavailable.
 */
export function rowShell(key, sig, { offered = true } = {}) {
  const node = make("div", "kit-row desk-nb__row desk-beside__row");
  node.setAttribute("role", "option");
  node.dataset.key = key;
  node.dataset.sig = sig;
  node.tabIndex = -1;
  node.setAttribute("aria-selected", "false");
  if (offered) node.setAttribute("draggable", "true");
  else node.setAttribute("aria-disabled", "true");
  return node;
}

/** The small line under a row's words: its reference, where it has one, then its kind. */
export function smallLine(ref, kind) {
  const line = make("div", "desk-nb__line");
  const parts = [];
  if (ref) parts.push(make("span", "desk-nb__ref", ref));
  parts.push(make("span", "desk-nb__kind", kind));
  parts.forEach((part, i) => line.append(...(i ? [" · ", part] : [part])));
  return line;
}

/**
 * A passage's words as a sheet's passage reads them (sheet-lit.js, loaded
 * when first asked for): its verses, or the part of them its `quote` names.
 * Resolves to an element, or null where they couldn't be read. The
 * collection views' default reader (collection-view.js's `viewHost`) and the
 * Sheet tab's.
 *
 * @param {{ bookKey: string, chapter: number, verse: number, endVerse?: number, quote?: object }} where
 */
export async function readPassageWords(where) {
  try {
    const { readPassage, passageWords } = await import("./sheet-lit.js");
    const m = { bookKey: where.bookKey, chapter: where.chapter, verse: where.verse, endVerse: where.endVerse ?? where.verse };
    if (where.quote) m.quote = where.quote;
    const view = await readPassage(m);
    if (!view.ok) return null;
    // passageWords gives { el, base }: the words are its element.
    return passageWords(view, m)?.el ?? null;
  } catch (err) {
    // Said aloud: a quiet failure here once hid that no live words were ever read.
    console.error("Study: a passage’s words couldn’t be read", err);
    return null;
  }
}

/**
 * `read` (`readPassageWords` by default) with each passage's words read once
 * and kept, by its verses and the words its quote names.
 */
export function passageReader(read = readPassageWords) {
  const kept = new Map();
  return (where) => {
    const key = JSON.stringify([where.bookKey, where.chapter, where.verse, where.endVerse ?? where.verse, where.quote?.exact ?? "", where.quote?.prefix ?? ""]);
    if (!kept.has(key)) kept.set(key, read(where));
    return kept.get(key);
  };
}

/**
 * The words of `where` (a passage, a bookmark's or a highlight's verses) for
 * a row, read from its chapter once (`host.passageText`: collection-view.js's
 * `viewHost`, or a `passageReader`), shown first as the copy kept with it
 * where there is one. Set in place when they arrive.
 */
export function versesOf(host, where, fallback) {
  const p = make("p", "desk-nb__words desk-beside__verses");
  if (fallback) p.textContent = plainWords(fallback);
  const unread = () => {
    if (!fallback) setWords(p, UNREAD);
  };
  const asked = { bookKey: where.bookKey, chapter: where.chapter, verse: where.verse, endVerse: where.endVerse ?? where.verse };
  if (where.quote) asked.quote = where.quote;
  Promise.resolve(host.passageText(asked))
    .then((words) => {
      const text = words ? plainWords(words) : "";
      if (text) setWords(p, text);
      else unread();
    }, unread);
  return p;
}

/**
 * Choosing a tab's rows, its foot bar, and a row's drag onto the page.
 *
 * @param {{ list: HTMLElement, id: string,
 *   here: () => ({ id: string, editor: object | null } | null),
 *   offerOf: (keys: string[]) => object | null, home: () => HTMLElement | null,
 *   cannot?: () => string }} options
 *   `list` is the listbox; `id` names the bar's hidden reason, one per pane;
 *   `here` is desk-page.js's `sheetHere` (the place's sheet and its editor,
 *   null until drawn); `offerOf` makes the offer for the rows `keys`
 *   (sheet-offers.js), or null; `home` takes focus when no row can (the
 *   tab's link); `cannot` is a reason of the tab's own that Add can't act.
 * @returns {{ bar: HTMLElement, setOrder: (order: string[]) => void, draw: () => void,
 *   clear: () => void, refocus: () => void, destroy: () => void }}
 *   `setOrder` takes the keys that can be chosen, in the list's order,
 *   keeping what is still chosen; `draw` shows the choice; `refocus` puts
 *   focus back on the row it was on after the rows were drawn again.
 */
export function offerRows({ list, id, here, offerOf, home, cannot = () => "" }) {
  const bar = make("div", "search-pickbar desk-stab__pickbar desk-beside__bar");
  bar.hidden = true;
  const barRow = make("div", "search-pickbar__row");
  const count = make("span", "search-pickbar__count");
  const clearBtn = make("button", "kit-btn kit-btn--plain", "Clear");
  clearBtn.type = "button";
  const add = make("button", "kit-btn kit-btn--filled", "Add to sheet");
  add.type = "button";
  const why = make("span", "sr-only");
  why.id = id;
  barRow.append(count, clearBtn, add, why);
  bar.append(barRow);

  let order = []; // the keys that can be chosen, in the list's order
  let choice = NOTHING;
  let focusAt = null; // the row the keyboard is on
  let dragToken = null;
  let busy = false; // Add's write is under way
  let destroyed = false;

  const rowEls = () => [...list.querySelectorAll('[role="option"]')];
  const rowEl = (key) => (key ? list.querySelector(`[role="option"][data-key="${CSS.escape(key)}"]`) : null);
  const homeEl = () => home?.() ?? null;

  /** What is chosen, shown: the rows' state, the foot bar, the Tab stop. Attributes and words only. */
  function draw() {
    const on = new Set(choice.chosen);
    const drawn = rowEls();
    for (const node of drawn) {
      const sel = String(on.has(node.dataset.key));
      if (node.getAttribute("aria-selected") !== sel) node.setAttribute("aria-selected", sel);
    }
    const n = choice.chosen.length;
    if (bar.hidden !== (n === 0)) bar.hidden = n === 0;
    setWords(count, n ? chosenWords(n) : "");
    drawAdd();
    // One row takes Tab: the one the keyboard was on, else the first chosen, else the first.
    const stop = rowEl(focusAt) ?? rowEl(choice.chosen[0]) ?? drawn[0] ?? null;
    for (const node of drawn) {
      const t = node === stop ? 0 : -1;
      if (node.tabIndex !== t) node.tabIndex = t;
    }
  }

  /** Why Add to sheet can't act now, or "". */
  function addReason() {
    const s = here();
    const sheet = s?.editor?.sheet?.() ?? null;
    if (!s) return "Open a sheet to add to it.";
    if (!sheet) return "The sheet is still opening. Try again in a moment.";
    if (!canEdit(sheet)) return "This sheet was made with a newer version of Study, so it can’t be changed here.";
    return cannot() || "";
  }

  /** Add as it stands: busy while its write runs (unavailable, with no reason: NB8-8), else as `addReason` says. */
  function drawAdd() {
    const reason = bar.hidden || busy ? "" : addReason();
    setWords(why, reason);
    if (busy) {
      add.setAttribute("aria-disabled", "true");
      add.removeAttribute("aria-describedby");
    } else if (reason) {
      add.setAttribute("aria-disabled", "true");
      add.setAttribute("aria-describedby", why.id);
    } else {
      add.removeAttribute("aria-disabled");
      add.removeAttribute("aria-describedby");
    }
    setTip(add, reason);
  }

  function press(key, { add: adding = false, reach = false } = {}) {
    if (!key || !order.includes(key)) return;
    choice = chooseRow(choice, key, { order, add: adding, reach });
    focusAt = key;
    draw();
  }

  function focusRow(key) {
    const node = rowEl(key);
    if (!node) return;
    focusAt = key;
    for (const r of rowEls()) {
      const t = r === node ? 0 : -1;
      if (r.tabIndex !== t) r.tabIndex = t;
    }
    node.focus();
  }

  function clear() {
    choice = NOTHING;
    draw();
  }

  // A press on a row chooses it; a link in it is the link's.
  list.addEventListener("click", (e) => {
    const node = e.target instanceof Element ? e.target.closest('[role="option"]') : null;
    if (!node || e.target.closest("a")) return;
    if (node.getAttribute("aria-disabled") !== "true") press(node.dataset.key, { add: e.ctrlKey || e.metaKey, reach: e.shiftKey });
    focusAt = node.dataset.key;
    node.focus({ preventScroll: true });
  });
  // Shift-click reaches rather than selecting the words between.
  list.addEventListener("mousedown", (e) => {
    if (e.shiftKey && e.target instanceof Element && e.target.closest('[role="option"]')) e.preventDefault();
  });
  list.addEventListener("focusin", (e) => {
    const node = e.target instanceof Element ? e.target.closest('[role="option"]') : null;
    if (node) focusAt = node.dataset.key;
  });
  list.addEventListener("keydown", (e) => {
    const node = e.target instanceof Element ? e.target.closest('[role="option"]') : null;
    if (!node) return;
    const drawn = rowEls();
    const i = drawn.indexOf(node);
    const adding = e.ctrlKey || e.metaKey;
    const step = (to) => {
      const target = drawn[Math.max(0, Math.min(drawn.length - 1, to))];
      if (!target) return;
      e.preventDefault();
      if (e.shiftKey) press(target.dataset.key, { reach: true, add: adding });
      focusRow(target.dataset.key);
    };
    if (e.key === "ArrowDown") step(i + 1);
    else if (e.key === "ArrowUp") step(i - 1);
    else if (e.key === "Home") step(0);
    else if (e.key === "End") step(drawn.length - 1);
    else if (e.key === " ") {
      e.preventDefault();
      press(node.dataset.key, e.shiftKey ? { reach: true, add: adding } : { add: true });
    } else if (e.key === "Enter") {
      e.preventDefault();
      press(node.dataset.key);
    } else if ((e.key === "a" || e.key === "A") && adding) {
      e.preventDefault();
      choice = chooseAll(choice, order);
      draw();
    } else if (e.key === "Escape" && choice.chosen.length) {
      e.preventDefault();
      e.stopPropagation();
      clear();
    }
  });

  clearBtn.addEventListener("click", () => {
    clear();
    (rowEl(focusAt) ?? rowEls()[0] ?? homeEl())?.focus();
  });

  /** The tab's offer for `keys`, which clears the choice once it lands when it was the choice. */
  function offerFor(keys, { chosen = false } = {}) {
    const offer = keys.length ? offerOf(keys) : null;
    if (!offer) return null;
    return {
      ...offer,
      done: (r) => {
        if (destroyed) return;
        offer.done?.(r);
        if (!chosen) return;
        const inBar = bar.contains(document.activeElement);
        clear();
        if (inBar) (rowEl(focusAt) ?? rowEls()[0] ?? homeEl())?.focus({ preventScroll: true });
      },
    };
  }

  // One write at a time: a second press while the first is under way does nothing.
  add.addEventListener("click", async () => {
    if (busy) return;
    const reason = addReason();
    if (reason) {
      showNotice(reason);
      return;
    }
    const offer = offerFor(choice.chosen, { chosen: true });
    const put = offer ? here()?.editor?.putParts : null;
    if (!put) return;
    busy = true;
    drawAdd();
    try {
      await put(offer);
    } finally {
      busy = false;
      if (!destroyed) drawAdd();
    }
  });

  // A row dragged onto the page (ST-46): the chosen rows when it is one of
  // them, else that row alone. The page shows where they land and makes
  // them at the drop (sheet-cards.js's `wireOffers`).
  list.addEventListener("dragstart", (e) => {
    const node = e.target instanceof Element ? e.target.closest('[role="option"]') : null;
    if (!node || node.getAttribute("aria-disabled") === "true" || !e.dataTransfer) return;
    const key = node.dataset.key;
    const fromChoice = choice.chosen.includes(key);
    const offer = offerFor(fromChoice ? choice.chosen : [key], { chosen: fromChoice });
    if (!offer) {
      e.preventDefault();
      return;
    }
    if (dragToken) releaseOffer(dragToken);
    dragToken = holdOffer(offer);
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData(OFFER_TYPE, dragToken);
  });
  list.addEventListener("dragend", () => {
    if (dragToken) releaseOffer(dragToken);
    dragToken = null;
  });

  return {
    bar,
    setOrder(next) {
      order = next;
      choice = keepChosen(choice, order);
    },
    draw,
    clear,
    refocus() {
      (rowEl(focusAt) ?? rowEls()[0])?.focus({ preventScroll: true });
    },
    destroy() {
      destroyed = true;
      if (dragToken) releaseOffer(dragToken);
      dragToken = null;
    },
  };
}
