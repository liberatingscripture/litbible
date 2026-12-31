// src/scripts/contents-rail.js
//
// The rail of what is on a page (ContentsRail.astro; BVJ, 2026-12-01, Q305):
// marks the part in view, by the contents line's own rule, so the rail and
// the line always name the same part, and keeps the marked row in sight
// where the rail's rows scroll. Its rows are plain links, so without this the
// rail still reaches every part; it only says none is the one in view.
//
// It writes nothing while the rail isn't drawn (a narrower window), and it
// leaves the rows where they are while the reader has the pointer over them
// or a keyboard's focus in them. The glossary's order switch shows one of its
// two lists and says so (glossary-reordered).

import { partInView } from "./contents-line.js";

/** The room a marked row keeps from the box's two ends: a row of its own. */
const ROOM = 36;

/**
 * The box's scroll that shows a row whole, or the one it has where the row
 * shows already.
 *
 * @param {{ scroll: number, height: number, top: number, bottom: number, room?: number }} o
 *   `scroll` and `height` are the box's; `top` and `bottom` the row's, from
 *   the top of what the box scrolls
 */
export function scrollToShow({ scroll, height, top, bottom, room = ROOM }) {
  if (top - room < scroll) return Math.max(0, top - room);
  if (bottom + room > scroll + height) return bottom + room - height;
  return scroll;
}

/**
 * Wires one rail.
 *
 * @param {HTMLElement} rail
 * @param {{ doc?: Document, win?: Window }} [env]
 * @returns {{ update: () => void }}
 */
export function contentsRail(rail, { doc = document, win = window } = {}) {
  const box = rail.querySelector("[data-rail-box]");
  const rows = Array.from(rail.querySelectorAll("[data-rail-target]"));
  let marked = null;

  /** Whether the reader is in the rows: the pointer over them, or a
   *  keyboard's focus in them. */
  const reading = () => {
    const focused = doc.activeElement;
    try {
      return box.matches(":hover") || Boolean(focused && box.contains(focused) && focused.matches(":focus-visible"));
    } catch {
      return false;
    }
  };

  const update = () => {
    if (!rail.getClientRects().length) return;
    // The rows of the list that shows, each with its part, in the rows' order.
    const pairs = rows
      .filter((row) => !row.closest("[hidden]"))
      .map((row) => ({ row, part: doc.getElementById(row.dataset.railTarget) }))
      .filter((pair) => pair.part);
    const at = partInView(pairs.map((pair) => pair.part), win);
    const row = at < 0 ? null : pairs[at].row;
    if (row === marked) return;
    marked?.removeAttribute("aria-current");
    row?.setAttribute("aria-current", "true");
    marked = row;
    if (!row || reading()) return;
    const top = row.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    box.scrollTop = scrollToShow({ scroll: box.scrollTop, height: box.clientHeight, top, bottom: top + row.offsetHeight });
  };

  let frame = 0;
  const schedule = () => {
    win.cancelAnimationFrame(frame);
    frame = win.requestAnimationFrame(update);
  };
  win.addEventListener("scroll", schedule, { passive: true });
  win.addEventListener("resize", schedule);
  win.addEventListener("glossary-reordered", update);

  update();
  return { update };
}

for (const rail of document.querySelectorAll("[data-contents-rail]")) contentsRail(rail);
