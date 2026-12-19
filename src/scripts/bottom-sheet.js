// src/scripts/bottom-sheet.js
//
// What the phone's sheets share (SITE-FEATHERBOA.md, "The phone" and
// "Motion": a sheet travels its full height at the Large speed while the
// page dims behind it; PH-21, MO-04). Two kinds of sheet use it:
//
// - lit-panel.js's sheets on a phone: the verse sheet, a footnote, a key
//   term's card, and a reference preview. They are not modal, so a tap on
//   another verse number still extends the range, another letter swaps the
//   note, and the text still scrolls under them. Their dim (`dimPage`)
//   takes no taps: a tap on the page closes them as a press elsewhere closes
//   every panel.
// - go-deeper-sheet.js's sheet, a modal <dialog> whose own ::backdrop is its
//   dim, as the menu sheet's (header-menus.js) and the passage picker's
//   (passage-picker.js) are; those two take the handle and the drag alone
//   (Q175).
//
// Both have a handle a finger drags (`dragSheet`); a keyboard has the
// sheet's × and Escape instead, so the handle is drawn for the eye alone.
// While any sheet is open the phone's two bars are shown and stay
// (`holdBars`, which phone-bars.js reads as `held`): a sheet rises over the
// bottom one, which is there when it closes, and neither comes and goes as
// the text scrolls under the sheet.

import { windowRoom } from "./window-room.js";

/** Whether the reader asked for less motion. */
export const reducedMotion = () => Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/** A token's number (`--dur-large-out`'s milliseconds, `--space-7`'s pixels), read from tokens.css. */
function token(name, fallback) {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(v) ? v : fallback;
}

/* ── The bars' hold ─────────────────────────────────────────────────── */

const holds = new Set();

/**
 * Hold the phone's two bars while a sheet is open (`key` names whose hold
 * it is, so two sheets never lift each other's). phone-bars.js reads
 * <html data-sheet-open> in its `held` and hears `lit:sheet` on document.
 */
export function holdBars(key, on) {
  const had = holds.size > 0;
  if (on) holds.add(key);
  else holds.delete(key);
  const open = holds.size > 0;
  if (open === had) return;
  if (open) document.documentElement.setAttribute("data-sheet-open", "");
  else document.documentElement.removeAttribute("data-sheet-open");
  document.dispatchEvent(new CustomEvent("lit:sheet", { detail: { open } }));
}

/* ── The page dimmed behind ─────────────────────────────────────────── */

/** The dim while a sheet is up, and the one fading out (taken back when a sheet replaces a sheet). */
let scrim = null;
let fading = null;

/**
 * Dim the page behind a sheet: one layer under it that takes no taps, fading
 * in at the Large speed (global.css, `.sheet-scrim`).
 */
export function dimPage() {
  if (!scrim && fading) {
    clearTimeout(fading.timer);
    scrim = fading.el;
    fading = null;
    scrim.classList.remove("sheet-scrim--leaving");
  }
  if (scrim?.isConnected) return;
  scrim = document.createElement("div");
  scrim.className = "sheet-scrim";
  scrim.setAttribute("aria-hidden", "true");
  document.body.appendChild(scrim);
}

/** Take the dim away, fading at the Large speed's leaving time (none under reduced motion). */
export function undimPage() {
  const el = scrim;
  scrim = null;
  if (!el) return;
  if (reducedMotion()) {
    el.remove();
    return;
  }
  el.classList.add("sheet-scrim--leaving");
  const timer = setTimeout(() => {
    el.remove();
    if (fading?.el === el) fading = null;
  }, token("--dur-large-out", 173));
  fading = { el, timer };
}

/* ── The handle ─────────────────────────────────────────────────────── */

/** The handle drawn at a sheet's top: for the eye, since a keyboard has the × and Escape. */
export function sheetHandle(className = "sheet-handle") {
  const handle = document.createElement("div");
  handle.className = className;
  handle.setAttribute("aria-hidden", "true");
  return handle;
}

/** A finger moving faster than this, in px per ms, flicks the sheet. */
const FLICK = 0.5;
/** The least drag that counts, in px. */
const LEAST = 48;

/**
 * Let a finger drag `sheet` by `handles` (its handle and its head; a press on
 * a control in them is left to the control). Dragged down past a quarter of
 * its height, or flicked down, it goes (`onClose`), finishing its travel
 * first; less, and it comes back. A sheet that `expands` (a footnote's)
 * drags up to the window's full height when its words run past its own
 * (`scroller`, the sheet unless its words scroll in a box of their own),
 * marked with `fullClass`, and down from there back to its own height. The
 * sheet is moved by its inline transform and max-height while the finger is
 * on it, with `draggingClass` taking its transition away; its stylesheet
 * brings it back to rest. `enabled` says whether a drag may start now (the
 * Go deeper sheet is a tablet's panel at 700px and wider, which doesn't drag).
 *
 * @param {HTMLElement} sheet
 * @param {(HTMLElement | null)[]} handles
 * @param {{ onClose: () => void, expands?: boolean, scroller?: HTMLElement,
 *   fullClass?: string, draggingClass?: string, leavingClass?: string,
 *   enabled?: () => boolean, signal?: AbortSignal }} o
 */
export function dragSheet(sheet, handles, { onClose, expands = false, scroller = sheet, fullClass = "is-full", draggingClass = "is-dragging", leavingClass = "is-leaving", enabled = () => true, signal } = {}) {
  let drag = null;
  let own = 0; // the sheet's own height, before it grew

  // Below the bar at the window's top, where that shows (window-room.js).
  const fullHeight = () => window.innerHeight - Math.max(token("--space-7", 48), windowRoom().top);
  const overflowing = () => scroller.scrollHeight > scroller.clientHeight + 1;

  function settle() {
    sheet.classList.remove(draggingClass);
    sheet.style.transform = "";
    sheet.style.maxHeight = "";
  }

  function finishClose() {
    if (reducedMotion()) {
      settle();
      onClose();
      return;
    }
    sheet.classList.remove(draggingClass);
    sheet.classList.add(leavingClass);
    sheet.style.transform = "translateY(100%)";
    setTimeout(() => {
      sheet.classList.remove(leavingClass);
      settle();
      onClose();
    }, token("--dur-large-out", 173));
  }

  function down(e) {
    if (drag || (e.pointerType === "mouse" && e.button !== 0) || !enabled()) return;
    if (e.target instanceof Element && e.target.closest("button, a, input, select, textarea, summary, [role='tab']")) return;
    const height = sheet.getBoundingClientRect().height;
    const full = sheet.classList.contains(fullClass);
    if (!full) own = height;
    drag = { id: e.pointerId, y: e.clientY, height, full, last: e.clientY, at: e.timeStamp, speed: 0 };
    sheet.classList.add(draggingClass);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.y;
    drag.speed = (e.clientY - drag.last) / Math.max(1, e.timeStamp - drag.at);
    drag.last = e.clientY;
    drag.at = e.timeStamp;
    if (drag.full) {
      // Down from the full height: the top follows the finger, as far as the
      // sheet's own height.
      sheet.style.maxHeight = `${Math.max(own, Math.min(fullHeight(), drag.height - dy))}px`;
    } else if (dy >= 0) {
      sheet.style.transform = `translateY(${dy}px)`;
    } else if (expands && (overflowing() || sheet.style.maxHeight)) {
      sheet.style.transform = "";
      sheet.style.maxHeight = `${Math.min(fullHeight(), drag.height - dy)}px`;
    }
  }

  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { full, height, y, speed } = drag;
    drag = null;
    const dy = e.clientY - y;
    const flick = speed > FLICK;
    if (full) {
      if (dy > LEAST || flick) sheet.classList.remove(fullClass);
      settle();
      return;
    }
    if (dy > 0 && (dy > Math.max(LEAST, height / 4) || flick)) {
      finishClose();
      return;
    }
    if (expands && dy < -LEAST && sheet.style.maxHeight) sheet.classList.add(fullClass);
    settle();
  }

  function cancel(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    settle();
  }

  for (const h of handles.filter(Boolean)) {
    h.addEventListener("pointerdown", down, { signal });
    h.addEventListener("pointermove", move, { signal });
    h.addEventListener("pointerup", up, { signal });
    h.addEventListener("pointercancel", cancel, { signal });
  }
}
