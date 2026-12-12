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
// The one exception is a reference's preview hovered while a panel is open
// (in a footnote's words, a note's popover, or anywhere else on the page): it
// shows over that panel, which stays (showOver; BVJ, 2026-12-05). Where Study
// runs, a computer reads a footnote in the margin, the list at the chapter's
// foot out of the flow, and that list was where a footnote's references
// previewed; and a note's popover left open stopped every preview.
//
// The Study Desk's docked panel is not one of these: it is part of the page
// frame (audit C12). A click inside it doesn't close a floating panel, and a
// floating panel is placed clear of it.
//
// A panel opens between the header and the window's foot, and nothing that
// happens to it there puts it off the screen or over the header: not its own
// growth, not a resized window, not a drag (window-room.js; BVJ, 2026-12-02).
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
import { watchRoom, windowRoom } from "./window-room.js";

let openPanel = null;
/** The panel shown over the open one ({ el, trigger, stopWatching, ...extra }), or null. */
let overPanel = null;

/** What a panel keeps from the window's edges and the header's foot. */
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

/** The panel's top in the window. Its own place, not what is drawn: one still rising to it is 4px short. */
const topOf = (el) => (parseFloat(el.style.top) || 0) - (el.classList.contains("lit-panel--pinned") ? 0 : window.scrollY);

/** A top, in window px, that keeps a panel `height` tall in the room: under the header, and its foot in the window if both can be. */
const inRoom = (top, height, room) =>
  Math.max(room.top + PANEL_MARGIN, Math.min(top, room.bottom - PANEL_MARGIN - height));

/** How tall a panel may be, for its stylesheet (`--window-room`); past that, it scrolls inside itself. */
function sayRoom(el, room) {
  el.style.setProperty("--window-room", `${Math.max(0, room.height - 2 * PANEL_MARGIN)}px`);
}

/**
 * Keep the open panel on the screen and off the header (BVJ, 2026-12-02:
 * "It shouldn't be able to move or expand itself off the screen. ... They
 * also shouldn't be able to cover the header."). A panel is measured when it
 * is placed, and then grows: the Study Desk adds rows to the verse menu once
 * it has read the notebook, and a label added to a bookmark's form makes it
 * taller. One that has grown moves up by what runs past the window's foot,
 * never above the room's top; past the room's height it scrolls inside
 * itself. A smaller window brings it back the same way. One pinned to the
 * screen also goes down as the header comes back, while one that scrolls
 * with the page is the reader's to scroll: it goes under the header with the
 * words around it, and past the window's foot. One being dragged is under
 * the reader's hand (panel-drag.js keeps it in). Returns what stops it.
 */
function keepInRoom(el) {
  const pinned = () => el.classList.contains("lit-panel--pinned");
  let tall = el.offsetHeight;
  let last = windowRoom();

  function fit(room) {
    if (!el.isConnected || el.classList.contains("lit-panel--dragging")) return;
    const top = topOf(el);
    const height = el.offsetHeight;
    if (!pinned() && (top < room.top + PANEL_MARGIN || top >= room.bottom)) return; // scrolled there
    const by = inRoom(top, height, room) - top;
    if (by && (pinned() || by < 0)) el.style.top = `${(parseFloat(el.style.top) || 0) + by}px`;
  }

  const sizes =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => {
          const was = tall;
          tall = el.offsetHeight;
          if (tall > was) fit(windowRoom());
        })
      : null;
  sizes?.observe(el);
  const stop = watchRoom((room) => {
    const resized = room.bottom !== last.bottom;
    last = room;
    sayRoom(el, room);
    if (pinned() || resized) fit(room);
  });
  return () => {
    sizes?.disconnect();
    stop();
  };
}

/** Keep a phone's sheet below the bar at the window's top, which `holdBars` has just brought back. */
function keepBelowBar(el) {
  const say = ({ top }) => el.style.setProperty("--window-top", `${top}px`);
  say(windowRoom());
  return watchRoom(say);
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
  closeOver();
  const { el, restoreFocus, onClose, stopWatching } = openPanel;
  openPanel = null;
  stopWatching?.();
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
  // A press in a panel shown over the open one is inside it, its × too, which
  // has taken that panel away by now.
  const over = path.some((n) => n instanceof Element && n.classList.contains("lit-panel--over"));
  if (openPanel && !over && !within(openPanel.el) && !within(openPanel.trigger)) {
    openPanel.restoreFocus = null;
    closePanel();
  }
});

let escapeFallback = null;

/** What Escape does when no panel is open (Chapter View clears its highlight). */
export function setEscapeFallback(fn) {
  escapeFallback = fn;
}

// Escape closes what is on top: a panel shown over the open one goes first.
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (overPanel) closeOver();
  else if (openPanel) closePanel();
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
 * document-relative {left, top}, which is then kept in the room. `sheet:
 * false` keeps a small screen on the floating layout, for a panel a mouse
 * opened.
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
  const room = windowRoom();
  sayRoom(el, room);

  if (place) {
    document.body.appendChild(el);
    const { left, top } = place(el);
    el.style.left = left + "px";
    el.style.top = `${window.scrollY + inRoom(top - window.scrollY, el.offsetHeight, room)}px`;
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
    placeNear(trigger, el, room, { preferAbove, replacing });
  }

  const pin = pinned || (trigger instanceof Node && trigger.parentElement?.closest("[data-panels-pin]"));
  if (pin && !el.classList.contains("lit-panel--sheet")) pinToScreen(el);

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
  const stopWatching = el.classList.contains("lit-panel--sheet") ? keepBelowBar(el) : keepInRoom(el);
  openPanel = { el, trigger, restoreFocus, onClose, stopWatching, ...extra };
  return el;
}

/**
 * Place an attached floating panel beside its trigger: centered on it, below
 * it (above where `preferAbove` asks and there is room, or where only above
 * has room), across the room the Study Desk's panel leaves, and between the
 * header and the window's foot.
 */
function placeNear(trigger, el, room, { preferAbove = false, replacing = false } = {}) {
  const rect = trigger.getBoundingClientRect();
  const across = panelRoom();
  const panelWidth = Math.min(panelMaxWidth(el), across - 2 * PANEL_MARGIN);
  el.style.maxWidth = panelWidth + "px";
  const width = el.offsetWidth;
  let left = window.scrollX + rect.left + rect.width / 2 - width / 2;
  left = Math.max(window.scrollX + PANEL_MARGIN, Math.min(left, window.scrollX + across - width - PANEL_MARGIN));
  const height = el.offsetHeight;
  const fitsAbove = rect.top > room.top + height + 16;
  const fitsBelow = rect.bottom + height + 16 <= room.bottom;
  let top;
  const above = preferAbove ? fitsAbove : !fitsBelow && fitsAbove;
  if (above) {
    // Above the trigger (the verse menu prefers this so the text that
    // follows — where the user taps to extend a selection — stays clear)
    top = rect.top - height - 8;
  } else {
    top = rect.bottom + 8;
  }
  // Which side it opened on, so it can rise toward its trigger, and
  // whether it rises at all (global.css, .lit-panel--rise; Q194).
  el.classList.toggle("lit-panel--above", above);
  el.classList.toggle("lit-panel--rise", !replacing);
  // Final clamp: keep the panel between the header and the window's foot
  // even when neither side has room (e.g. very long footnotes)
  el.style.left = left + "px";
  el.style.top = `${window.scrollY + inRoom(top, height, room)}px`;
}

/** Fix a placed panel to the screen where it stands, so text scrolling under it leaves it there. */
function pinToScreen(el) {
  el.style.left = parseFloat(el.style.left) - window.scrollX + "px";
  el.style.top = parseFloat(el.style.top) - window.scrollY + "px";
  el.classList.add("lit-panel--pinned");
}

/**
 * Show a panel over the open one and leave the open one as it is: a
 * reference's preview hovered while a footnote, a note's popover, or a verse
 * menu is open, in its words or elsewhere (ref-preview.js). It goes when the
 * open panel goes (and
 * with it, when another panel takes that one's place); a press in it counts
 * as inside the open one (`.lit-panel--over` on its path); Escape closes it
 * first. One at a time: another takes its place. It floats beside its link,
 * never a sheet, pinned to the screen where the open one is. Returns the
 * panel, or null with no panel open, when nothing is shown.
 */
export function showOver(trigger, el, { extra = null } = {}) {
  if (!openPanel) return null;
  const replacing = Boolean(overPanel);
  closeOver();
  el.classList.add("lit-panel", "lit-panel--over");
  const room = windowRoom();
  sayRoom(el, room);
  document.body.appendChild(el);
  placeNear(trigger, el, room, { replacing });
  if (trigger instanceof Element && trigger.closest(".lit-panel--pinned")) pinToScreen(el);
  overPanel = { el, trigger, stopWatching: keepInRoom(el), ...extra };
  return el;
}

/** The panel shown over the open one ({ el, trigger, ...extra }), or null. The live object. */
export function currentOver() {
  return overPanel;
}

/** Close the panel shown over the open one, if there is one; the open one stays. */
export function closeOver() {
  if (!overPanel) return;
  const { el, stopWatching } = overPanel;
  overPanel = null;
  stopWatching?.();
  el.remove();
}
