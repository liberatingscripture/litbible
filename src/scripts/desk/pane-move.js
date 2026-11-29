// src/scripts/desk/pane-move.js
//
// Dragging a tab from one of Scripture's panes to another (Featherboa, Phase
// 9b; SITE-FEATHERBOA.md, "Opening, moving, and following"; SD-32, SD-61):
// a drop anywhere on another pane moves the tab to the end of that pane's
// row, and that pane becomes the working one. There are no edge splits and
// no swaps: tabs moving is how panes change places. Over the pane the tab is
// in, or over nothing a tab can land on, a label by the pointer says so, and
// letting go announces "not moved." Escape or a cancelled pointer drops
// nothing. "Move this tab to" in a tab's More is the keyboard's way
// (study-tabs.js). The model's rule is `moveTab` (desk-study.mjs); the page
// hands in what to call.

import { el } from "./dom.js";

/**
 * Start dragging tab `tabId` (the `pointerdown` event `e` on its tab): past
 * 5px it moves, the drop box covers the pane letting go would move it to,
 * and a drop calls `move`. A press that never moves 5px is a click.
 * @param {PointerEvent} e
 * @param {string} tabId
 * @param {{ panesBox: HTMLElement, from: number, drop: HTMLElement, miss: HTMLElement,
 *   name: string, paneName: (index: number) => string,
 *   move: (tabId: string, toPane: number) => void, announce: (text: string) => void }} page
 *   `from` is the drawn pane the tab is in; each pane is a `.desk-pane` with
 *   `data-pane` (its drawn index); `name` the tab's name, for the words.
 */
export function startTabMove(e, tabId, { panesBox, from, drop, miss, name, paneName, move, announce }) {
  if (e.button !== 0 || e.target.closest?.(".desk-tabrow__x")) return;
  const tab = e.currentTarget;
  const x0 = e.clientX;
  const y0 = e.clientY;
  let moving = false;
  let target = null; // the drawn pane a drop would move the tab to
  try {
    tab.setPointerCapture?.(e.pointerId);
  } catch (_) {}
  const stop = () => {
    tab.removeEventListener("pointermove", onMove);
    tab.removeEventListener("pointerup", onUp);
    tab.removeEventListener("pointercancel", stop);
    document.removeEventListener("keydown", onKey, true);
    drop.hidden = true;
    miss.hidden = true;
    document.documentElement.classList.remove("desk-ws--moving");
    tab.classList.remove("desk-tabrow__tab--moving");
  };
  const onMove = (ev) => {
    if (!moving) {
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return;
      moving = true;
      document.documentElement.classList.add("desk-ws--moving");
      tab.classList.add("desk-tabrow__tab--moving");
    }
    const pane = document.elementsFromPoint(ev.clientX, ev.clientY)
      .map((n) => n.closest?.(".desk-pane"))
      .find((n) => n && panesBox.contains(n));
    const index = pane ? Number(pane.dataset.pane) : -1;
    const box = panesBox.getBoundingClientRect();
    if (!pane || index === from || !Number.isInteger(index)) {
      target = null;
      drop.hidden = true;
      miss.textContent = "Drop on another pane to move this tab";
      miss.style.left = `${ev.clientX - box.left + 14}px`;
      miss.style.top = `${ev.clientY - box.top + 14}px`;
      miss.hidden = false;
      return;
    }
    miss.hidden = true;
    target = index;
    const rect = pane.getBoundingClientRect();
    Object.assign(drop.style, {
      left: `${rect.left - box.left}px`,
      top: `${rect.top - box.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    });
    // The words sit on a chip of their own, or the pane's text under the
    // box's faint tint would run through them.
    drop.replaceChildren(el("span", "desk-ws__drop-label", `Move to the ${paneName(index)}`));
    drop.hidden = false;
  };
  const onUp = () => {
    const to = target;
    stop();
    if (!moving) return;
    // The press was a drag, so the click that follows it is not a choice. A
    // browser sends that click in the same turn as the pointerup; where none
    // comes, the next click is the reader's own.
    const swallow = (c) => {
      c.preventDefault();
      c.stopImmediatePropagation();
    };
    tab.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => tab.removeEventListener("click", swallow, { capture: true }), 0);
    if (to === null) {
      announce(`${name} not moved.`);
      return;
    }
    move(tabId, to);
    announce(`${name} moved to the ${paneName(to)}.`);
  };
  const onKey = (ev) => {
    if (ev.key !== "Escape") return;
    ev.preventDefault();
    ev.stopPropagation();
    stop();
  };
  tab.addEventListener("pointermove", onMove);
  tab.addEventListener("pointerup", onUp);
  tab.addEventListener("pointercancel", stop);
  document.addEventListener("keydown", onKey, true);
}
