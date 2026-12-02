// src/scripts/window-room.js
//
// The room a window, a menu, or a dialog may use: from the foot of the
// header to the window's foot (BVJ, 2026-12-02). “It shouldn't be able to
// move or expand itself off the screen. … That should be true of all
// dialogue boxes or windows that open sitewide. … They also shouldn't be
// able to cover the header.” The header is the header and the line that
// stays under it: the Read page's place line, the glossary's and About's
// line, and Study's title row.
//
// Every window on the site that places itself asks here, so a new one does
// too. It imports nothing, so anything may import it.

const HEADER = ".site-header";
const LINE = ".place-line--sticky";
const TITLE_ROW = ".desk-titlerow";

const px = (value) => parseFloat(value) || 0;

/** Where a bar ends, in window px: 0 for one that isn't drawn or has scrolled away. */
function footOf(bar, win) {
  const r = bar?.getBoundingClientRect();
  if (!r?.height) return 0;
  // One coming back rises the last 8px to its place (header.css): counted there.
  const stuck = r.top < 0 && /sticky|fixed/.test(win.getComputedStyle(bar).position);
  return Math.max(0, stuck ? r.height : r.bottom);
}

/**
 * The room there is now, in window px. A header that has gone leaves its
 * room, and one that has come back is counted at its place however far its
 * coming has got: what header-return.js has said, not what is drawn.
 *
 * @param {Document} [doc]
 * @returns {{ top: number, bottom: number, height: number }}
 */
export function windowRoom(doc = document) {
  const win = doc.defaultView ?? window;
  const root = doc.documentElement;
  const said = `${root.dataset.top ?? ""} ${root.dataset.bars ?? ""}`.split(" ");
  const line = doc.querySelector(LINE);
  let top = footOf(doc.querySelector(TITLE_ROW), win);
  if (said.includes("lifted")) {
    const css = win.getComputedStyle(root);
    const under = line?.getBoundingClientRect().height ? px(css.getPropertyValue("--stuck-line")) : 0;
    top = Math.max(top, px(css.getPropertyValue("--header-shown")) + under);
  } else {
    top = Math.max(top, said.includes("away") ? 0 : footOf(doc.querySelector(HEADER), win), footOf(line, win));
  }
  const bottom = win.innerHeight;
  return { top: Math.min(top, bottom), bottom, height: Math.max(0, bottom - top) };
}

/**
 * The part of the window an element can be seen in, in window px: the room,
 * cut to the box it scrolls in where it has one (a sheet in its pane).
 *
 * @param {Element} el
 * @returns {{ top: number, bottom: number, left: number, right: number }}
 */
export function roomAround(el) {
  const doc = el.ownerDocument;
  const win = doc.defaultView ?? window;
  const { top, bottom } = windowRoom(doc);
  for (let box = el.parentElement; box && box !== doc.body; box = box.parentElement) {
    if (!/^(?:auto|scroll)$/.test(win.getComputedStyle(box).overflowY)) continue;
    const r = box.getBoundingClientRect();
    return { top: Math.max(top, r.top), bottom: Math.min(bottom, r.bottom), left: Math.max(0, r.left), right: Math.min(win.innerWidth, r.right) };
  }
  return { top, bottom, left: 0, right: win.innerWidth };
}

/**
 * The room a tray hanging from a field has: under it, or over it where that
 * is more and the room under it too little. The heights are what it may be.
 *
 * @param {{ top: number, bottom: number }} field its box, in window px
 * @param {{ top: number, bottom: number }} room
 * @param {{ gap?: number, margin?: number, least?: number }} [by] from the field, from the room's ends, and what is enough under it
 * @returns {{ up: boolean, under: number, over: number }}
 */
export function trayRoom(field, room, { gap = 8, margin = 16, least = 240 } = {}) {
  const under = room.bottom - margin - (field.bottom + gap);
  const over = field.top - gap - (room.top + margin);
  return { up: under < least && over > under, under, over };
}

/**
 * Call `fn` with the room each time it changes: the window resized, the page
 * scrolled from under the header, the header gone or come back, or grown by
 * its search. Returns a function that stops.
 *
 * @param {(room: ReturnType<typeof windowRoom>) => void} fn
 * @param {Document} [doc]
 */
export function watchRoom(fn, doc = document) {
  const win = doc.defaultView ?? window;
  const page = new AbortController();
  let last = windowRoom(doc);
  const look = () => {
    const room = windowRoom(doc);
    if (room.top === last.top && room.bottom === last.bottom) return;
    last = room;
    fn(room);
  };
  win.addEventListener("resize", look, { signal: page.signal });
  win.addEventListener("scroll", look, { passive: true, signal: page.signal });
  const header =
    typeof win.MutationObserver === "function" ? new win.MutationObserver(look) : null;
  header?.observe(doc.documentElement, { attributes: true, attributeFilter: ["data-top", "data-bars", "style"] });
  return () => {
    page.abort();
    header?.disconnect();
  };
}

/**
 * Say the room's top on a dialog, as `--window-top`, while it is open: its
 * stylesheet keeps it below that. Called just before it is shown; it stops
 * by itself as the dialog closes.
 *
 * @param {HTMLElement} dialog
 */
export function roomFor(dialog) {
  const doc = dialog.ownerDocument;
  const say = ({ top }) => dialog.style.setProperty("--window-top", `${top}px`);
  say(windowRoom(doc));
  const stop = watchRoom(say, doc);
  dialog.addEventListener("close", stop, { once: true });
  return stop;
}
