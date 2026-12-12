// src/scripts/desk/sheets/blank-menu.js
//
// The small menu a passage's words open on a sheet's page (E293): over the
// words it is about, so blanking happens where the reader is looking, not in
// a row of buttons above the part. What it holds is the passage's to say
// (sheet-lit.js draws it); this places it, and closes it on Escape, on a press
// outside it and the words, and when focus leaves both.
//
// It lies over the part's words, in the part (`host`, which is positioned),
// so it scrolls with them. It takes the page's zoom back as the controls line
// does (--sheet-unzoom, desk-sheet-page.css), so its sizes and offsets are the
// screen's own pixels, which is what the boxes it is placed by are measured in.

import { roomAround } from "../../window-room.js";
import { make } from "../dom.js";

/** Its gap from the words, and what it keeps from the edges of what shows. */
const GAP = 6;
const EDGE = 8;

/**
 * @param {{ host: HTMLElement, words: () => HTMLElement | null, onClose?: () => void }} opts
 *   `words` is the passage's words as drawn now (a redraw makes them anew);
 *   `onClose` hears it close, however it closed.
 */
export function createBlankMenu({ host, words, onClose = null }) {
  const el = make("div", "desk-sheet__blank-menu");
  el.setAttribute("role", "dialog");
  // A press on its words (the preview, a note) focuses the menu itself, not
  // the pane around the passage, which would count as focus leaving it.
  el.tabIndex = -1;
  el.hidden = true;
  let anchor = null; // () => DOMRect[]: where the words it is about are drawn now

  const inWords = (node) => Boolean(node && words()?.contains(node));

  function outside(e) {
    if (!el.contains(e.target) && !inWords(e.target)) close();
  }

  function place() {
    if (el.hidden || !anchor) return;
    const rects = anchor().filter((r) => r.width || r.height);
    if (!rects.length) return;
    const first = rects[0];
    const last = rects[rects.length - 1];
    const box = host.getBoundingClientRect();
    const seen = roomAround(host);
    const size = el.getBoundingClientRect();
    // Centered over the words' first line, kept inside the part and what
    // shows of it.
    const lo = Math.max(box.left, seen.left + EDGE);
    const hi = Math.min(box.right, seen.right - EDGE);
    const want = first.left + first.width / 2 - size.width / 2;
    const left = Math.max(lo, Math.min(hi - size.width, want));
    // Above the words, as the reading pages' selection panel opens, over the
    // part's own controls line if need be; below their last line where what
    // shows of the sheet has no room above.
    const above = first.top - GAP - size.height;
    const top = above < seen.top + EDGE ? last.bottom + GAP : above;
    el.classList.toggle("desk-sheet__blank-menu--below", top !== above);
    el.style.left = `${Math.round(left - box.left)}px`;
    el.style.top = `${Math.round(top - box.top)}px`;
  }

  /**
   * Shows `nodes` in the menu, over the words `rects` says are drawn where.
   * `focus` moves focus to its first control (a key opened it).
   */
  function show(nodes, { rects, label, focus = false }) {
    anchor = rects;
    el.replaceChildren(...nodes);
    el.setAttribute("aria-label", label);
    const opening = el.hidden;
    el.hidden = false;
    if (opening) document.addEventListener("pointerdown", outside, true);
    place();
    if (focus) first()?.focus({ preventScroll: true });
  }

  const first = () => el.querySelector("select, input:not([hidden]), button");

  function close({ refocus = false } = {}) {
    if (el.hidden) return;
    const had = el.contains(document.activeElement);
    el.hidden = true;
    el.replaceChildren();
    anchor = null;
    document.removeEventListener("pointerdown", outside, true);
    onClose?.();
    if (refocus || had) words()?.focus({ preventScroll: true });
  }

  el.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    close({ refocus: true });
  });
  // Focus gone from the menu and the words closes it; a redraw that drops
  // focus for a moment (to the page) doesn't, since the passage puts it back.
  el.addEventListener("focusout", () => {
    setTimeout(() => {
      const at = document.activeElement;
      if (el.hidden || !at || at === document.body) return;
      if (!el.contains(at) && !inWords(at)) close();
    });
  });
  const onResize = () => place();
  window.addEventListener("resize", onResize);

  return {
    el,
    show,
    close,
    place,
    isOpen: () => !el.hidden,
    first,
    destroy() {
      document.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("resize", onResize);
    },
  };
}
