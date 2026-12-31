// src/scripts/margin-footnote.js
//
// A footnote opened from its letter on the Read page (SITE-FEATHERBOA.md,
// "The margin"; RP-11 to RP-18, RP-26, BS-16 to BS-18, WB-21): in the 320
// margin beside its line where the window has one, and the popover over the
// text where it doesn't. One at a time, as every floating panel is
// (lit-panel.js): another letter swaps it, and its ×, Escape, or a press
// elsewhere closes it. Either way it is headed as both apps head a footnote
// (BDR, 2026-12-01, E234; panel-pieces.js): the letter in its box, the word
// the letter hangs on (wordBefore), and under it the book, chapter, and
// verse. It shows the whole note, drags aside by its header, carries Study's
// Pin before its × (the `lit:footnote-actions` event, which only
// desk/pins.js hears; E235), and ends in "See in footnotes →", the other way
// to read it (BVJ, 2026-12-07, E269: it was "In the footnotes"). The old
// popover's link to read the rest is gone (RP-18): the note is whole already.
// Once it is open, `lit:footnote-open` (`{ id, book, chapter }`, as below)
// tells the Notebook's Footnotes tab, which moves to the note if it is the tab
// showing (desk/panel.js; E269).
//
// On a phone it is a sheet at the thumb instead (lit-panel.js and
// bottom-sheet.js; PH-21): as tall as the note needs up to a little over half
// the window, dragged up to the window's full height, scrolling inside, and
// the word the note belongs to stays marked while it is open (the
// `lit-fn-word` highlight), the page moving that word above the sheet when
// the sheet rises over it.
//
// In the margin it floats (the one shadow, the 10px corner) over the
// reader's notes beside its line, never pushing them down, and over the
// Notebook panel when that shows (BS-16). Its left edge is
// --space-5 right of the text and it is --col-margin less that gap wide
// (296px): the width the reader's notes (src/lib/desk-notes.mjs), the
// glossary's "Where it appears," and an article's footnotes take, so the
// right-hand column is one width wherever it says "more about this line."
// Where the window's edge or the minimized Notebook's tab leaves less, it
// narrows, down to FOOTNOTE_LEAST; below that the popover opens instead.
// Either way it stops at the window's edges and scrolls inside itself when
// the note is taller than the window, as menus do (E179).
//
// On the Read page's three panes (BVJ, 2026-11-29; html[data-desk-panes],
// which Study stamps where the Notebook is the right pane beside the text),
// it hovers over the left pane instead, mirrored: its right edge --space-5
// left of the text, over the reader's icons there (leftSpot). Where that
// pane holds less than FOOTNOTE_LEAST, which it does as the window narrows
// and the pane folds toward its icons, it hovers over the right pane, the
// Notebook's, from the same spot right of the text as before.
//
// "See in footnotes →" sends `lit:footnote-home` on document, cancelable, with
// `{ id, book, chapter }`: `id` is the note's id on the page (prefixed on a
// chapter read on into, `john-4-fn-a`), `book` and `chapter` its chapter.
// Whoever reads the note elsewhere answers it and cancels it: where the
// Notebook panel runs, Study opens its Footnotes tab at the note
// (desk/panel.js), and under 1100px without Study, the chapter's Footnotes
// sheet (a phone) or panel (a tablet) opens at it (go-deeper-sheet.js; PH-24,
// WB-21). Left alone, the link goes to the note in the list at its chapter's
// end.

import { bookKeyToLabel } from "../data/books.js";
import { WORD_AT_END } from "../lib/footnote-head.mjs";
import { closePanel, currentPanel, holdPanel, isSmallScreen, showPanel } from "./lit-panel.js";
import { footnotePanel } from "./panel-pieces.js";
import { makeDraggable } from "./panel-drag.js";
import { windowRoom } from "./window-room.js";

/** The narrowest a footnote opens in the margin; with less room, the popover. */
export const FOOTNOTE_LEAST = 240;
/**
 * What the margin keeps from the window's right edge, and what the
 * minimized Notebook's tab takes there (its 8px from the edge, its 40, and
 * the 8 kept from it, less this edge): the reader's notes' EDGE and TAB_ROOM
 * (src/lib/desk-notes.mjs), written out because reader code imports no desk
 * module; test/margin-footnote.test.js holds the two together.
 */
export const MARGIN_EDGE = 16;
export const TAB_ROOM = 40;
/** What a footnote keeps from the window's top and foot (lit-panel.js's margin). */
const WINDOW_PAD = 12;

/**
 * Where a footnote opens in the margin, in window px: its left edge, `gap`
 * right of the text, and its width, the margin's less that gap or what the
 * window leaves beside the text; null where that is under FOOTNOTE_LEAST.
 *
 * @param {{ textRight: number, viewport: number, column?: number, gap?: number, tab?: boolean }} m
 *   `textRight` is the text's right edge, `viewport` the page's width,
 *   `column` the margin (--col-margin) and `gap` --space-5; `tab` whether the
 *   minimized Notebook's tab is at the window's edge.
 * @returns {{ left: number, width: number } | null}
 */
export function marginSpot({ textRight, viewport, column = 320, gap = 24, tab = false }) {
  const left = textRight + gap;
  const room = viewport - MARGIN_EDGE - (tab ? TAB_ROOM : 0) - left;
  const width = Math.min(column - gap, room);
  return width >= FOOTNOTE_LEAST ? { left, width } : null;
}

/**
 * Where a footnote opens over the left pane of the Read page's three panes,
 * in window px: its right edge `gap` left of the text, as wide as the
 * margin's spot where the pane holds that, narrower down to FOOTNOTE_LEAST,
 * keeping MARGIN_EDGE from the window's left edge; null where the pane holds
 * less, so the footnote goes over the right pane (marginSpot).
 *
 * @param {{ textLeft: number, column?: number, gap?: number }} m `textLeft`
 *   is the text's left edge; `column` and `gap` as marginSpot's
 * @returns {{ left: number, width: number } | null}
 */
export function leftSpot({ textLeft, column = 320, gap = 24 }) {
  const right = textLeft - gap;
  const width = Math.min(column - gap, right - MARGIN_EDGE);
  return width >= FOOTNOTE_LEAST ? { left: right - width, width } : null;
}

/**
 * Its top, in window px: level with its letter's line (`lineTop`), moved up
 * only as far as keeps its foot inside the window, and never above the
 * window's top or the header there (`viewTop`, window-room.js); a note
 * taller than that starts at the top and scrolls inside itself.
 */
export function marginTop({ lineTop, height, viewH, viewTop = 0, pad = WINDOW_PAD }) {
  return Math.max(viewTop + pad, Math.min(lineTop, viewH - pad - height));
}

/** The margin's numbers, from tokens.css. */
function marginTokens() {
  const css = getComputedStyle(document.documentElement);
  const px = (name, fallback) => {
    const v = parseFloat(css.getPropertyValue(name));
    return Number.isFinite(v) && v > 0 ? v : fallback;
  };
  return { column: px("--col-margin", 320), gap: px("--space-5", 24) };
}

/** Whether the minimized Notebook's tab stands at the window's edge (Study stamps it). */
function tabAtEdge() {
  const root = document.documentElement;
  return root.hasAttribute("data-desk-panel") && !root.hasAttribute("data-desk-shown");
}

/** Whether the page is the Read page's three panes, the Notebook the right one (Study stamps it). */
function besidePanes() {
  return document.documentElement.hasAttribute("data-desk-panes");
}

/** The page's own chapter, from its article (published chapters carry it). */
function pageChapter() {
  const article = document.querySelector("article.chapter[data-last-read-book]");
  const book = article?.dataset.lastReadBook;
  const chapter = Number(article?.dataset.lastReadChapter) || 0;
  return book && chapter ? { book, chapter } : null;
}

/**
 * The word a footnote's letter follows, as a Range, or null: the last word of
 * the text before the letter, a verse number's or another letter's digits
 * not counted, its punctuation left out (src/lib/footnote-head.mjs, whose
 * rule Home's note reads at build).
 *
 * @param {Element} a  the letter's link
 * @returns {Range | null}
 */
export function wordBefore(a) {
  const sup = a.closest("sup") ?? a;
  const scope = sup.closest(".chapter-paragraphs") ?? sup.parentNode;
  if (!scope) return null;
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest("sup") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  walker.currentNode = sup;
  for (let node = walker.previousNode(); node; node = walker.previousNode()) {
    const m = WORD_AT_END.exec(node.data);
    if (!m) continue; // a space, or punctuation in a node of its own
    const range = document.createRange();
    range.setStart(node, m.index);
    range.setEnd(node, m.index + m[1].length);
    return range;
  }
  return null;
}

/** Room kept between the marked word and a phone's footnote sheet. */
const WORD_ROOM = 24;

/**
 * A phone's footnote sheet keeps its word marked (PH-21) and in sight: the
 * page moves it above the sheet when the sheet rises over it. The sheet's
 * height is read without its rise, which is a transform.
 */
function markWord(a, sheet) {
  const range = wordBefore(a);
  if (!range) return;
  if (typeof Highlight === "function" && globalThis.CSS?.highlights) {
    CSS.highlights.set("lit-fn-word", new Highlight(range));
  }
  const sheetTop = window.innerHeight - sheet.offsetHeight;
  const word = range.getBoundingClientRect();
  const over = word.bottom - (sheetTop - WORD_ROOM);
  if (over <= 0 || !(word.width || word.height)) return;
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.scrollBy({ top: over, behavior: still ? "instant" : "smooth" });
}

function forgetWord() {
  globalThis.CSS?.highlights?.delete("lit-fn-word");
}

/**
 * "See in footnotes →": where Study's panel, or a phone's or tablet's Footnotes
 * sheet or panel, reads the note, they answer `lit:footnote-home`; else it
 * goes to the note in the list at its chapter's end, if the list is in the
 * flow.
 */
function notesLink(noteId, note, chapter) {
  const link = document.createElement("a");
  link.className = "kit-btn kit-btn--plain kit-go lit-panel__jump";
  link.href = "#" + noteId;
  link.textContent = "See in footnotes";
  link.addEventListener("click", (ev) => {
    ev.preventDefault();
    const where = chapter ?? pageChapter();
    const home = new CustomEvent("lit:footnote-home", {
      cancelable: true,
      detail: { id: noteId, book: where?.book ?? null, chapter: where?.chapter ?? null },
    });
    const handled = !document.dispatchEvent(home);
    const shown = note.isConnected && note.getClientRects().length > 0;
    if (!handled && !shown) return; // nowhere to go: the list is out of the flow and no one reads it
    // Focus goes where the note is read, not back to the letter, which would
    // scroll the page back up.
    if (currentPanel()) currentPanel().restoreFocus = null;
    closePanel();
    if (handled) return;
    // A chapter read on into leaves the address alone: its ids are this
    // page's, prefixed, and the address follows the chapter being read.
    if (!chapter) history.pushState(null, "", "#" + noteId);
    note.scrollIntoView({ behavior: "smooth", block: "start" });
    note.setAttribute("tabindex", "-1");
    note.focus({ preventScroll: true });
  });
  return link;
}

/**
 * Open the footnote `a` (a footnote letter's link) points to, `note` its
 * list item, in the margin beside `container` (the chapter's text) or as the
 * popover. `chapter` names a chapter the page has read on into ({ book,
 * chapter }), null for the page's own. `edge` is the right edge, in window
 * px, that stands for the window's where the text lies in a box of its own
 * (Study's LIT tab, desk/lit-pane.js): the margin is what lies between the
 * text and it. Pressing the open footnote's own letter again closes it.
 */
export function openFootnote({ a, note, noteId, container, chapter = null, edge = null }) {
  if (holdPanel()) return; // a note being written keeps the screen (NB-2)
  if (currentPanel()?.trigger === a) {
    closePanel();
    return;
  }

  const label = a.textContent.trim();
  // Headed as both apps head a footnote (E234): the letter, the word it
  // hangs on, and the book, chapter, and verse.
  const where = chapter ?? pageChapter();
  const verse = Number(a.closest("[data-verse]")?.getAttribute("data-verse"));
  const ref = where ? `${bookKeyToLabel(where.book)} ${where.chapter}${verse > 0 ? `:${verse}` : ""}` : "";
  const word = wordBefore(a)?.toString() || null;
  // The note's content wrapper is <div class="fn-body"> ([slug].astro; a div
  // because footnote HTML can contain block elements); "p" is the pre-2026-07
  // markup, kept as a fallback.
  const panel = footnotePanel({ letter: label, word, ref, body: note.querySelector(".fn-body, p") });
  panel.classList.add("lit-panel--fn");
  panel.appendChild(notesLink(noteId, note, chapter));

  // Study's Pin, before the panel is placed (STUDY-DESK.md, pinned
  // footnotes): only desk/pins.js listens, and only with the desk switched
  // on, so a reader's footnote is unchanged. `note` is the footnote's list
  // item and `ref` its letter's link. A chapter the page loaded names itself,
  // as a Study pane's does (lit-pane.js): its note by the id its own page
  // gives it.
  const detail = chapter
    ? { panel, note: { id: a.dataset.fn || noteId }, ref: a, book: chapter.book, chapter: chapter.chapter }
    : { panel, note, ref: a };
  document.dispatchEvent(new CustomEvent("lit:footnote-actions", { detail }));

  // A box's own edge has no Notebook tab beside it, and no panes: the left
  // pane is the Read page's alone.
  const viewport = edge ?? (document.documentElement.clientWidth || window.innerWidth);
  const box = container.getBoundingClientRect();
  const tokens = marginTokens();
  const left = !isSmallScreen() && edge == null && besidePanes() ? leftSpot({ textLeft: box.left, ...tokens }) : null;
  const spot = isSmallScreen()
    ? null
    : left ?? marginSpot({ textRight: box.right, viewport, ...tokens, tab: edge == null && tabAtEdge() });

  const header = panel.querySelector(".lit-panel__header");
  const sheet = !spot && isSmallScreen();
  if (header && !sheet) {
    const grip = document.createElement("span");
    grip.className = "lit-panel__grip";
    grip.setAttribute("aria-hidden", "true");
    header.prepend(grip);
  }

  if (spot) {
    panel.classList.add("lit-panel--margin");
    // Over the left pane it slides in from the text's side too, the other way.
    if (left) panel.classList.add("lit-panel--left");
    showPanel(a, panel, {
      restoreFocus: a,
      extra: { kind: "footnote" },
      place: (el) => {
        el.style.width = spot.width + "px";
        el.style.maxWidth = "none";
        // The heading level with the letter's line.
        const at = a.getBoundingClientRect();
        const head = el.querySelector(".lit-panel__header");
        const headMid = head ? head.offsetTop + head.offsetHeight / 2 : 0;
        const room = windowRoom();
        const top = marginTop({ lineTop: at.top + at.height / 2 - headMid, height: el.offsetHeight, viewH: room.bottom, viewTop: room.top });
        return { left: window.scrollX + spot.left, top: window.scrollY + top };
      },
    });
  } else {
    showPanel(a, panel, { restoreFocus: a, extra: { kind: "footnote" }, onClose: sheet ? forgetWord : null });
  }
  if (panel.classList.contains("lit-panel--sheet")) markWord(a, panel);
  else if (header) makeDraggable(panel, header);
  panel.focus({ preventScroll: true });
  // The Notebook's Footnotes tab moves to this note if it is the tab showing
  // (E269; desk/panel.js), focus staying here. Nothing else listens.
  document.dispatchEvent(
    new CustomEvent("lit:footnote-open", {
      detail: { id: noteId, book: where?.book ?? null, chapter: where?.chapter ?? null },
    }),
  );
}
