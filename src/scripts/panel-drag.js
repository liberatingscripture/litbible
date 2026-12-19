// src/scripts/panel-drag.js
//
// Dragging a floating panel aside by its header, and pinning it to the
// screen: the verse menu, the selection panel (chapter-tools.js), and a
// footnote, in the margin or as the popover (margin-footnote.js). Moved here
// unchanged from chapter-tools.js when the footnote that opens in the margin
// took the same handle (Featherboa's Phase 5; BS-17).

import { PANEL_EDGE } from "./panel-pieces.js";
import { windowRoom } from "./window-room.js";

/** Put a pinned panel at a spot on the screen, kept inside the window and off the header (window-room.js). */
export function placeOnScreen(panel, left, top) {
  const room = windowRoom();
  const maxLeft = window.innerWidth - panel.offsetWidth - PANEL_EDGE;
  const maxTop = room.bottom - panel.offsetHeight - PANEL_EDGE;
  panel.style.left = Math.max(PANEL_EDGE, Math.min(left, maxLeft)) + "px";
  panel.style.top = Math.max(room.top + PANEL_EDGE, Math.min(top, maxTop)) + "px";
}

/**
 * Keep a panel where it is on the screen while the page scrolls under it, as
 * a bottom sheet stays. `at` places it instead (the spot a previous menu
 * held).
 */
export function pinToScreen(panel, at = null) {
  const rect = panel.getBoundingClientRect();
  panel.classList.add("lit-panel--pinned");
  placeOnScreen(panel, at ? at.left : rect.left, at ? at.top : rect.top);
}

/**
 * Let a floating panel be dragged by its header, out of the way of the text
 * it covers. A panel that scrolls with the text is pinned where it is first,
 * so it stays where the reader drops it.
 */
export function makeDraggable(panel, handle, { onStart = null } = {}) {
  handle.classList.add("lit-panel__header--drag");
  handle.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("button")) return;
    e.preventDefault(); // no text selection, no focus change
    if (onStart) onStart();
    if (!panel.classList.contains("lit-panel--pinned")) pinToScreen(panel);
    const x0 = e.clientX;
    const y0 = e.clientY;
    const left0 = parseFloat(panel.style.left);
    const top0 = parseFloat(panel.style.top);
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {
      /* no live pointer to capture (a synthetic event) */
    }
    panel.classList.add("lit-panel--dragging");
    const move = (ev) => placeOnScreen(panel, left0 + ev.clientX - x0, top0 + ev.clientY - y0);
    const end = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      panel.classList.remove("lit-panel--dragging");
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  });
}
