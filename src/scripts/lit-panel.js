// src/scripts/lit-panel.js
//
// The floating panel shared by every reader tool: the Chapter View verse menu,
// footnote popovers and selection panel (chapter-tools.js), and scripture
// reference previews (ref-preview.js). ONE panel is open at a time across all
// of them: opening any panel closes the last, and an outside click or Escape
// closes it. Moved here unchanged from chapter-tools.js when the previews
// arrived (2026-09), so two modules could not each believe they owned the
// screen. Styles are the .lit-panel rules in global.css.
//
// The Study Desk's docked panel is not one of these: it is part of the page
// frame (audit C12). A click inside it doesn't close a floating panel, and a
// floating panel is placed clear of it.
//
// On a phone (under 700px, PHONE_QUERY) a panel a finger opened is a sheet at
// the thumb, as every sheet is (bottom-sheet.js; PH-21, MO-04): it rises at
// the Large speed while the page dims behind it, a finger drags it down by
// its handle or its header to close it (a footnote's up, to the window's
// full height), the phone's bars are shown and stay while it is open, and
// it gives focus back without scrolling the page.

import { inDock, panelRoom, shiftClearOfDock } from "./desk-frame.js";
import { PHONE_QUERY } from "../lib/phone-bars.mjs";
import { dimPage, dragSheet, holdBars, sheetHandle, undimPage } from "./bottom-sheet.js";

let openPanel = null;

/** The room a panel keeps from the window's edges, as showPanel's clamp does. */
const PANEL_MARGIN = 12;

/**
 * The open panel's record ({ el, trigger, restoreFocus, onClose, ...extra }),
 * or null. Callers may set fields on it (restoreFocus, acting); it is the live
 * object, not a copy.
 */
export function currentPanel() {
  return openPanel;
}

/**
 * Move the open panel left, clear of the Notebook, after the Notebook grew
 * under it (BA28): desk/margin.js calls this when a placement widens the room
 * the Notebook keeps (expanding from its tab, a wider floating width). Moved,
 * not closed, since the panel may be a note editor holding unsaved words. A
 * bottom sheet spans the window and stays, as does a panel where the room left
 * is too small to hold one (panelRoom), and one the reader is dragging, whose
 * next move would put it back under the pointer. So does a footnote opened in
 * the margin, which floats over the Notebook on purpose (BS-16;
 * margin-footnote.js).
 */
export function keepClearOfDock() {
  const el = openPanel?.el;
  if (!el || el.classList.contains("lit-panel--sheet") || el.classList.contains("lit-panel--dragging")) return;
  if (el.classList.contains("lit-panel--margin")) return;
  const by = shiftClearOfDock(el.getBoundingClientRect(), panelRoom());
  if (by) el.style.left = `${(parseFloat(el.style.left) || 0) - by}px`;
}

/**
 * Keep a panel pinned to the screen inside the window as it grows. A panel is
 * measured when it is placed, and the Study Desk adds rows to the verse menu
 * once it has read the notebook ("Remove highlight", a verse's bookmarks), so
 * a menu that just fitted below its verse ran past the window's foot, and a
 * pinned panel can't be scrolled to (the Study Desk tour's "Adding to a
 * collection" card found its row cut off there; BVJ, 2026-11-19). It moves up
 * by what runs over, never above the top margin; past the window's height its
 * own max-height scrolls it. A panel that scrolls with the page, a bottom
 * sheet, and one being dragged are left alone. Returns the observer, or null.
 */
function keepInWindow(el) {
  if (typeof ResizeObserver !== "function") return null;
  const observer = new ResizeObserver(() => {
    if (!el.isConnected) return observer.disconnect();
    if (!el.classList.contains("lit-panel--pinned") || el.classList.contains("lit-panel--dragging")) return;
    const r = el.getBoundingClientRect();
    const over = r.bottom - (window.innerHeight - PANEL_MARGIN);
    if (over > 0) el.style.top = `${Math.max(PANEL_MARGIN, r.top - over)}px`;
  });
  observer.observe(el);
  return observer;
}

/**
 * Bring the open panel's foot back into the window once what it waited for has
 * come (a bookmark form's labels, read from the notebook after the panel was
 * measured and placed): up by what runs over, never above the top margin.
 * What opened the panel calls it once, before the reader has pressed anything
 * there; what their own press adds grows in place, since moving it would take
 * the control from under the pointer. A pinned panel is keepInWindow's.
 */
export function keepFootInWindow(el) {
  if (openPanel?.el !== el || el.classList.contains("lit-panel--pinned") || el.classList.contains("lit-panel--sheet")) return;
  const r = el.getBoundingClientRect();
  const by = Math.min(r.bottom - (window.innerHeight - PANEL_MARGIN), r.top - PANEL_MARGIN);
  if (by > 0) el.style.top = `${(parseFloat(el.style.top) || 0) - by}px`;
}

/**
 * Whether the open panel must stay because it holds unsaved words, and is
 * saying so now. True the first time; the next ask, with nothing typed in
 * between (the panel clears `held` on input), lets it go. A caller that is
 * about to replace the panel's content with a page action (a verse number, a
 * footnote letter) asks this first and does nothing when it is true.
 */
export function holdPanel() {
  if (!openPanel?.stay || !openPanel.changed?.() || openPanel.held) return false;
  openPanel.held = true;
  openPanel.onHold?.();
  return true;
}

/**
 * Close the open panel. A `stay` panel that holds unsaved words (`changed()`)
 * is not closed the first time it is asked to: its `onHold` says so, and the
 * call returns false (NB-2). Asking again without typing in between closes it,
 * so "ask once" never traps anyone. `force` skips the question (a save, a
 * delete, the editor's own discard).
 */
export function closePanel({ force = false } = {}) {
  if (!openPanel) return true;
  if (!force && holdPanel()) return false;
  const { el, restoreFocus, onClose, sizeWatch } = openPanel;
  openPanel = null;
  sizeWatch?.disconnect();
  el.remove();
  const sheet = el.classList.contains("lit-panel--sheet");
  if (sheet) {
    undimPage();
    holdBars("panel", false);
  }
  if (onClose) onClose();
  // A sheet's text may have been read on under it, so focus goes back without
  // taking the page back to where it opened.
  if (restoreFocus && document.contains(restoreFocus)) restoreFocus.focus(sheet ? { preventScroll: true } : undefined);
  return true;
}

// An outside click closes without restoring focus: the reader has just put
// focus somewhere else (the search box, say), and handing it back to the
// trigger would steal it and scroll the page back to where the panel was.
// A panel opened with `extra: { stay: true }` (the Study Desk's note editor,
// which may hold unsaved words) ignores outside clicks; its own buttons and
// Escape close it.
//
// Inside is judged by the path the click was pressed along, fixed as it
// started, not by where its target is now: a button that puts something in
// its own place as it is pressed (Print… its three choices, a step of Share
// image… its next question) has left the panel by the time its click arrives
// here, and pressing it once closed the whole menu. A path that no longer
// reaches the page can't say where the press was (a DOM that works the path
// out afresh, as the tests' does), and the panel stays.
document.addEventListener("click", (e) => {
  if (inDock(e.target)) return;
  if (openPanel?.stay) return;
  const path = e.composedPath();
  if (!path.includes(document)) return;
  const within = (el) => !!el && (path.includes(el) || el === e.target || !!el.contains?.(e.target));
  if (openPanel && !within(openPanel.el) && !within(openPanel.trigger)) {
    openPanel.restoreFocus = null;
    closePanel();
  }
});

let escapeFallback = null;

/** What Escape does when no panel is open (Chapter View clears its highlight). */
export function setEscapeFallback(fn) {
  escapeFallback = fn;
}

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (openPanel) closePanel();
  else if (escapeFallback) escapeFallback();
});

/** A phone's width (under 700px, SZ-18), where a finger's panel is a sheet. */
export function isSmallScreen() {
  return window.matchMedia(PHONE_QUERY).matches;
}

/**
 * The widest a floating panel may be, in px: the stylesheet's own max-width
 * (.lit-panel in global.css, 380px times the Display tray's scale for that
 * kind of panel), read back so the number lives in one place. The inline
 * max-width a placement set earlier is cleared first, or a panel shown twice
 * would read its own last answer. The panel must be attached.
 */
export function panelMaxWidth(el) {
  el.style.maxWidth = "";
  return parseFloat(getComputedStyle(el).maxWidth) || 380;
}

/**
 * Show a panel near an inline trigger element (or as a bottom sheet on
 * small screens). Returns the panel element. The trigger only needs
 * getBoundingClientRect, so a selection can stand in for an element. `place`
 * overrides both layouts: it gets the attached panel and returns its
 * document-relative {left, top}. `sheet: false` keeps a small screen on the
 * floating layout, for a panel a mouse opened.
 *
 * A panel opened from text that scrolls inside its own box (a LIT pane on
 * /desk, marked `[data-panels-pin]`) is pinned to the screen where it opens,
 * as a dragged verse menu is, since its place in the document wouldn't move
 * with that text anyway (BA125; BVJ, 2026-10-26). `pinned` asks for the same
 * where the trigger is no element (a selection's rectangle).
 */
export function showPanel(trigger, el, { restoreFocus = null, onClose = null, extra = null, preferAbove = false, place = null, sheet = true, pinned = false } = {}) {
  const wasSheet = Boolean(openPanel?.el.classList.contains("lit-panel--sheet"));
  // A panel taking another's place (a range grown, a color chosen, the next
  // term) comes at once; a first opening rises toward its trigger (Q194).
  const replacing = Boolean(openPanel);
  // A note editor holding words stays; the panel that was to replace it is
  // handed back unattached (its callers only measure and fill it).
  if (!closePanel()) return el;
  el.classList.add("lit-panel");

  if (place) {
    document.body.appendChild(el);
    const { left, top } = place(el);
    el.style.left = left + "px";
    el.style.top = top + "px";
  } else if (sheet && isSmallScreen()) {
    el.classList.add("lit-panel--sheet");
    // One taking another's place (a range extended, another letter) is up
    // already, so it doesn't rise again.
    if (wasSheet) el.classList.add("lit-panel--swap");
    const handle = sheetHandle();
    el.prepend(handle);
    document.body.appendChild(el);
    dragSheet(el, [handle, el.querySelector(".lit-panel__header")], {
      onClose: () => {
        if (openPanel?.el === el) closePanel();
      },
      // Text to read (a footnote, a key term, a preview) drags up to the
      // window's full height when it runs past its own.
      expands: el.classList.contains("lit-panel--footnote"),
      fullClass: "lit-panel--full",
      draggingClass: "lit-panel--sliding",
      leavingClass: "lit-panel--leaving",
    });
    dimPage();
    holdBars("panel", true);
  } else {
    document.body.appendChild(el);
    const rect = trigger.getBoundingClientRect();
    const room = panelRoom();
    const panelWidth = Math.min(panelMaxWidth(el), room - 24);
    el.style.maxWidth = panelWidth + "px";
    const width = el.offsetWidth;
    let left = window.scrollX + rect.left + rect.width / 2 - width / 2;
    left = Math.max(window.scrollX + 12, Math.min(left, window.scrollX + room - width - 12));
    const height = el.offsetHeight;
    const fitsAbove = rect.top > height + 16;
    const fitsBelow = rect.bottom + height + 16 <= window.innerHeight;
    let top;
    const above = preferAbove ? fitsAbove : !fitsBelow && fitsAbove;
    if (above) {
      // Above the trigger (the verse menu prefers this so the text that
      // follows — where the user taps to extend a selection — stays clear)
      top = window.scrollY + rect.top - height - 8;
    } else {
      top = window.scrollY + rect.bottom + 8;
    }
    // Which side it opened on, so it can rise toward its trigger, and
    // whether it rises at all (global.css, .lit-panel--rise; Q194).
    el.classList.toggle("lit-panel--above", above);
    el.classList.toggle("lit-panel--rise", !replacing);
    // Final clamp: keep the panel fully inside the viewport even when
    // neither side has room (e.g. very long footnotes)
    top = Math.max(
      window.scrollY + 12,
      Math.min(top, window.scrollY + window.innerHeight - height - 12)
    );
    el.style.left = left + "px";
    el.style.top = top + "px";
  }

  const pin = pinned || (trigger instanceof Node && trigger.parentElement?.closest("[data-panels-pin]"));
  if (pin && !el.classList.contains("lit-panel--sheet")) {
    el.style.left = parseFloat(el.style.left) - window.scrollX + "px";
    el.style.top = parseFloat(el.style.top) - window.scrollY + "px";
    el.classList.add("lit-panel--pinned");
  }

  // Keep Tab cycling inside the panel while it's open (it's appended to the
  // end of <body>, so without this Tab would silently leave the dialog).
  // Escape closes and, for keyboard-opened panels, restores focus.
  el.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    // A hidden flyout's buttons (panel-flyout.js) can't take focus.
    const focusables = [
      ...el.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
    ].filter((f) => !f.closest("[hidden]"));
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // Pinned here or after this (a finger's menu, one dragged), so watched either way.
  const sizeWatch = el.classList.contains("lit-panel--sheet") ? null : keepInWindow(el);
  openPanel = { el, trigger, restoreFocus, onClose, sizeWatch, ...extra };
  return el;
}
