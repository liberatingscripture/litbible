// src/scripts/desk/pane-move.js
//
// Dragging one of Study's tabs (Featherboa, Phase 9b; SITE-FEATHERBOA.md,
// "Opening, moving, and following"; SD-32, SD-61; along its row, Q457):
//
// - **Held, the tab itself lifts out of its row and goes where the pointer
//   goes** (Q459; BVJ, 2026-12-03: "have the actual tab pop out and move with
//   the mouse"), gripped where it was pressed; its own place in the row is
//   kept, empty. What moves is a copy, since the tab must stay in its row for
//   the drag to reach it. The speed is desk-panes.css's, and a reader who asks
//   for less motion gets it lifted at once.
// - **Let go on a row of tabs, its own or another pane's, it lands between the
//   tabs there** (BVJ, 2026-12-03: "Dragging to reorder the tabs could be
//   nice"), where a line stands while it is held. Along its own row only the
//   order changes.
// - **Let go anywhere else on another pane, it goes to the end of that pane's
//   row**, where the line stands meanwhile, the words “Move to right pane” by
//   the tab in hand. Nothing covers the pane (BVJ, 2026-12-03; Q462: “It can
//   allow the tab to be dropped, but maybe not mark the whole pane?”). In
//   another pane it opens, and that pane becomes the working one. No pane's
//   edge splits it, and nothing swaps: tabs moving is how panes change places.
// - **Taken to the panes' right edge, a new pane peeks in to take it** (BVJ,
//   2026-12-03; Q461: "have another pane peek onto the screen to receive it"),
//   where the page says one can be added (`newPane`): a strip, "New pane," over
//   the panes' right end, which move nothing. Let go there, the tab is in a pane
//   of its own at the right. The edge wins over a row or a pane under it, and
//   the strip stays while the pointer is over it.
// - **Over its own place in the row, the rest of its own pane, or nothing a tab
//   can land on**, a label by the pointer says where it can, and letting go
//   announces "not moved." Escape or a cancelled pointer drops nothing.
//
// More's "Move this tab to" and "Place in row" are the way without dragging
// (study-tabs.js), "New pane at the right" among them. The model's rules are
// `dropTab`, `moveTab`, and `moveToNewPane` (desk-study.mjs); the page hands in
// what to call.

import { el } from "./dom.js";

/** Between the tab in hand and the label under it. */
const GAP = 8;
/** How near the panes' right edge the pointer brings the new pane in. */
const EDGE = 32;
/** How wide the new pane peeks in, and how far from the edge it stays. */
const PEEK = 120;

/**
 * Where in a row of tabs `x` is, for the tab `tabId`: `at`, how many of the
 * tabs that show come before it there (itself left out), `after`, the last of
 * those (its id, or null), and `left`, `top`, `height`, the line's place in
 * the window. The tabs folded into "2 more" don't count: they are drawn after
 * the ones that show. Null over its own place, where nothing would move.
 */
export function placeInRow(row, x, tabId) {
  const shown = [...row.querySelectorAll(".desk-tabrow__tab")].filter((t) => !t.hidden);
  if (!shown.length) return null;
  const boxes = shown.map((t) => t.getBoundingClientRect());
  const gap = boxes.filter((b) => (b.left + b.right) / 2 <= x).length;
  const own = shown.findIndex((t) => t.dataset.tab === tabId);
  if (own >= 0 && (gap === own || gap === own + 1)) return null;
  const before = boxes[gap - 1];
  const next = boxes[gap];
  // Midway between two tabs; at an end of the row, as far past it.
  const half = boxes.length > 1 ? (boxes[1].left - boxes[0].right) / 2 : 0;
  const left = before && next ? (before.right + next.left) / 2 : before ? before.right + half : next.left - half;
  return {
    at: own >= 0 && own < gap ? gap - 1 : gap,
    after: shown[gap - 1]?.dataset.tab ?? null,
    left,
    top: (before ?? next).top,
    height: (before ?? next).height,
  };
}

/**
 * The press was a drag, so the click that follows it is not a choice. A
 * browser sends that click in the same turn as the pointerup; where none
 * comes, the next click is the reader's own.
 */
function swallowClick(tab) {
  const swallow = (c) => {
    c.preventDefault();
    c.stopImmediatePropagation();
  };
  tab.addEventListener("click", swallow, { capture: true, once: true });
  setTimeout(() => tab.removeEventListener("click", swallow, { capture: true }), 0);
}

/**
 * Put `tab`, gripped at (x, y) in the window, in the pointer's hand: `held`,
 * which is placed at the pointer, gets a copy of the tab, lying over the tab
 * itself. Answers with how far the tab reaches above and below the grip.
 */
function takeInHand(held, tab, x, y) {
  const at = tab.getBoundingClientRect();
  const copy = tab.cloneNode(true);
  const open = tab.getAttribute("aria-selected") === "true";
  copy.className = `kit-tab${open ? " kit-tab--on" : ""}`;
  for (const name of ["id", "role", "tabindex", "data-tab", "aria-selected", "aria-controls", "aria-label"]) copy.removeAttribute(name);
  // The float it lies on. An open tab of a pane that isn't the working one is
  // underlined in ink, as in its row.
  const lifted = el("div", `desk-ws__held-tab${tab.closest(".kit-tabs--away") ? " kit-tabs--away" : ""}`);
  lifted.append(copy);
  const px = (n) => `${n}px`;
  Object.assign(lifted.style, {
    left: px(at.left - x),
    top: px(at.top - y),
    width: px(at.width),
    height: px(at.height),
    transformOrigin: `${px(x - at.left)} ${px(y - at.top)}`,
  });
  held.replaceChildren(lifted);
  return { above: y - at.top, below: at.bottom - y };
}

/**
 * Start dragging tab `tabId` (the `pointerdown` event `e` on its tab): past
 * 5px it moves, the line shows where letting go would put it, with `drop`'s
 * words over another pane, and a drop calls `move`. A press that never moves
 * 5px is a click. `held` is what the pointer holds meanwhile, and `peek` the
 * new pane at the right edge.
 * @param {PointerEvent} e
 * @param {string} tabId
 * @param {{ panesBox: HTMLElement, from: number, line: HTMLElement, drop: HTMLElement, miss: HTMLElement, held: HTMLElement,
 *   peek?: HTMLElement | null, name: string, missed: string, paneName: (index: number) => string,
 *   move: (tabId: string, toPane: number, place: { at: number, after: string | null } | null) => { place: number, of: number } | null,
 *   newPane?: ((tabId: string) => boolean) | null, announce: (text: string) => void }} page
 *   `from` is the drawn pane the tab is in; each pane is a `.desk-pane` with
 *   `data-pane` (its drawn index); `name` the tab's name, for the words;
 *   `missed` what the label says where it can't land. `move` takes no place
 *   for the pane's end, and answers with the tab's place in its row
 *   afterward, or null where it didn't move. `newPane`, where a pane can be
 *   added, puts the tab in one at the right and says whether it did; without
 *   it the edge is like anywhere else.
 */
export function startTabMove(e, tabId, { panesBox, from, line, drop, miss, held, peek = null, name, missed, paneName, move, newPane = null, announce }) {
  if (e.button !== 0 || e.target.closest?.(".desk-tabrow__x")) return;
  const tab = e.currentTarget;
  const x0 = e.clientX;
  const y0 = e.clientY;
  let moving = false;
  let grip = { above: 0, below: 0 }; // how far the tab reaches from the pointer
  let target = null; // what a drop would do: { pane, place }, place null for the pane's end; or { fresh: true }
  try {
    tab.setPointerCapture?.(e.pointerId);
  } catch (_) {}
  const stop = () => {
    tab.removeEventListener("pointermove", onMove);
    tab.removeEventListener("pointerup", onUp);
    tab.removeEventListener("pointercancel", stop);
    document.removeEventListener("keydown", onKey, true);
    show();
    held.hidden = true;
    held.replaceChildren();
    document.documentElement.classList.remove("desk-ws--moving");
    tab.classList.remove("desk-tabrow__tab--moving");
  };
  /** One mark at a time (the line, the label, the new pane, or none), or over another pane the line with its words. */
  const show = (...marks) => {
    for (const m of [line, drop, miss, peek]) if (m) m.hidden = !marks.includes(m);
  };
  /** Puts the label `node` by the tab in hand, inside the panes: past their edge it would make them scroll. */
  const label = (node, ev, box) => {
    const at = byTab(node, ev, box, panesBox);
    Object.assign(node.style, { left: `${at.x + panesBox.scrollLeft}px`, top: `${at.y + panesBox.scrollTop}px` });
  };
  /** Where in `host` (its place in the window is `box`) the label `node` goes: under the tab in hand, or over it at the foot. */
  const byTab = (node, ev, box, host) => {
    const x = ev.clientX - box.left;
    const y = ev.clientY - box.top;
    const foot = y + grip.below + GAP;
    const fits = foot + node.offsetHeight <= host.clientHeight;
    return {
      x: Math.max(0, Math.min(x + 14, host.clientWidth - node.offsetWidth)),
      y: fits ? foot : Math.max(0, y - grip.above - GAP - node.offsetHeight),
    };
  };
  const onMove = (ev) => {
    if (!moving) {
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return;
      moving = true;
      document.documentElement.classList.add("desk-ws--moving");
      grip = takeInHand(held, tab, x0, y0);
      tab.classList.add("desk-tabrow__tab--moving");
      held.hidden = false;
    }
    held.style.translate = `${ev.clientX}px ${ev.clientY}px`;
    const under = document.elementsFromPoint(ev.clientX, ev.clientY);
    const pane = under.map((n) => n.closest?.(".desk-pane")).find((n) => n && panesBox.contains(n));
    const index = pane ? Number(pane.dataset.pane) : NaN; // a place's own pane has none
    const row = Number.isInteger(index) ? under.map((n) => n.closest?.(".desk-tabrow")).find((n) => n && pane.contains(n)) : null;
    const box = panesBox.getBoundingClientRect();
    // The marks are in the panes' box, which scrolls where it is too narrow.
    const left = (x) => `${x - box.left + panesBox.scrollLeft}px`;
    const top = (y) => `${y - box.top + panesBox.scrollTop}px`;
    if (newPane && peek && nearEdge(ev, box)) {
      target = { fresh: true };
      peekIn(ev);
      return;
    }
    const lineAt = (place) => Object.assign(line.style, { left: left(place.left), top: top(place.top), height: `${place.height}px` });
    const place = row ? placeInRow(row, ev.clientX, tabId) : null;
    if (place) {
      target = { pane: index, place: { at: place.at, after: place.after } };
      lineAt(place);
      show(line);
      return;
    }
    if (index === from || !Number.isInteger(index)) {
      target = null;
      miss.textContent = missed;
      show(miss);
      label(miss, ev, box);
      return;
    }
    // The end of its row, where the tab will land: past the last tab that
    // shows, which the tab will follow, open. A row with none has no line.
    target = { pane: index, place: null };
    const tabRow = pane.querySelector(".desk-tabrow");
    const end = tabRow ? placeInRow(tabRow, Infinity, tabId) : null;
    if (end) lineAt(end);
    drop.textContent = `Move to ${paneName(index)}`;
    show(...(end ? [line, drop] : [drop]));
    label(drop, ev, box);
  };
  /**
   * Whether the pointer is at the panes' right edge, where they show it: within
   * EDGE of it, or once the new pane shows, anywhere over it. Past the edge
   * counts, and above or below the panes doesn't.
   */
  const nearEdge = (ev, box) => {
    const edge = box.left + panesBox.clientWidth;
    const reach = peek.hidden ? EDGE : PEEK;
    const low = Math.min(box.top + panesBox.clientHeight, window.innerHeight);
    return ev.clientX >= edge - reach && ev.clientY >= Math.max(box.top, 0) && ev.clientY < low;
  };
  /** The new pane at the right end of what the panes show, its words beside the tab in hand. */
  const peekIn = (ev) => {
    if (peek.hidden) {
      // Made as it comes in, then kept, so it slides in once.
      const face = el("div", "desk-ws__peek-pane");
      face.append(el("span", "desk-ws__drop-label", "New pane"));
      peek.replaceChildren(face);
    }
    Object.assign(peek.style, {
      left: `${panesBox.scrollLeft + panesBox.clientWidth - PEEK}px`,
      top: `${panesBox.scrollTop}px`,
      width: `${PEEK}px`,
      height: `${panesBox.clientHeight}px`,
    });
    show(peek);
    const words = peek.querySelector(".desk-ws__drop-label");
    const at = byTab(words, ev, peek.getBoundingClientRect(), peek);
    Object.assign(words.style, { left: `${Math.max(0, (peek.clientWidth - words.offsetWidth) / 2)}px`, top: `${at.y}px` });
  };
  const onUp = () => {
    const to = target;
    stop();
    if (!moving) return;
    swallowClick(tab);
    if (to?.fresh) {
      announce(newPane(tabId) ? `${name} moved to a new pane at the right.` : `${name} not moved.`);
      return;
    }
    const got = to && move(tabId, to.pane, to.place);
    if (!got) announce(`${name} not moved.`);
    else if (to.pane === from) announce(`${name} moved to place ${got.place} of ${got.of}.`);
    else if (to.place) announce(`${name} moved to the ${paneName(to.pane)}, place ${got.place} of ${got.of}.`);
    else announce(`${name} moved to the ${paneName(to.pane)}.`);
  };
  const onKey = (ev) => {
    if (ev.key !== "Escape") return;
    ev.preventDefault();
    ev.stopPropagation();
    stop();
    // The button is still down: the click its release brings opens nothing.
    if (moving) tab.addEventListener("pointerup", () => swallowClick(tab), { once: true });
  };
  tab.addEventListener("pointermove", onMove);
  tab.addEventListener("pointerup", onUp);
  tab.addEventListener("pointercancel", stop);
  document.addEventListener("keydown", onKey, true);
}
