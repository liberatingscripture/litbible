// src/scripts/header-return.js
//
// The header that comes back (BVJ, Featherboa's Checkpoint A; the rule is
// src/lib/header-return.mjs). header.css keeps the header at the window's
// top wherever scripts run (`scripting: enabled`), so it holds its place
// from the first paint, and this writes when it leaves and comes back, on
// <html> as data-top:
//
// - It leaves on a scroll down past its own place in the page (the top of
//   <main>, below any line under it) and comes back on any scroll up, by the
//   phone bars' rule and nudge. Nothing leaves before the reader first
//   scrolls, touches, clicks, or types, so a link to a verse or an entry
//   arrives with the header showing.
// - It comes back, and stays, while one of its menus, the search strip, or
//   the Display tray is open, or while a keyboard's focus is in it. A hidden
//   header has faded where it was, as the phone's bars do, so focus still
//   reaches it and brings it back.
// - The header and the line stay as they are, shown or away, while the
//   line's list or search is open, the menu sheet, the passage picker, or a
//   phone's sheet is, or a keyboard's focus is in the line; and after a
//   press in either, until the reader next scrolls, touches, clicks, or
//   types elsewhere. The line's ‹ › then step from part to part with the
//   line where it was: had the header come back as the button was pressed,
//   it would have covered the button and taken the click. A press in the
//   rail of what is on the page (ContentsRail.astro), which stands under the
//   two and moves with them, holds them the same way.
// - The page's own moves aren't the reader's (`stepped`): a scroll that
//   holds the reader's line (keepReadingPlace; a chapter read on into
//   above, which read-on.js announces just before) changes nothing, and a
//   jump of more than a window brings the header back only going up.
// - It measures the header and the line that stays under it
//   (.place-line--sticky: the Read page's place line from 700px, the
//   glossary's, and About's) as --stuck-header and --stuck-line on <html>,
//   from which header.css places that line under the header while it shows,
//   gives the page its scroll padding (a link to a verse or a heading stops
//   below both), and Study pins the Notebook below them.
//
// It stands aside on a phone's reading page, whose two bars are
// phone-bars.js's, and on Study's own page ([data-desk-page]), whose header
// SiteHeader.astro draws without .site-header--returns. It runs once as the
// page loads; test/header-return.test.js calls start() with its own page and
// window.

import { PHONE_QUERY, heightValue, returnsHere, stepped, topValue } from "../lib/header-return.mjs";
import { isHoldingPlace } from "./keep-reading-place.js";

/** read-on.js's READ_ON_EVENT, named here so every page needn't load it. */
const READ_ON = "lit:read-on";

/**
 * Wires the header of the page in `doc`.
 *
 * @param {{ doc?: Document, win?: Window, holding?: () => boolean }} [env]
 * @returns {() => void} takes the listeners away again (a test's next page)
 */
export function start({ doc = globalThis.document, win = globalThis.window, holding = isHoldingPlace } = {}) {
  const header = doc?.querySelector(".site-header--returns");
  if (!header) return () => {};

  const page = new AbortController();
  const { signal } = page;
  const root = doc.documentElement;
  const line = doc.querySelector(".place-line--sticky");
  const rail = doc.querySelector("[data-contents-rail]");
  const main = doc.getElementById("main-content");
  const banner = doc.getElementById("lit-app-banner");
  // Study's own page keeps its header still, whatever header it draws
  // (ST-04: its panes scroll, the page doesn't).
  const desk = doc.querySelector("[data-desk-page]") !== null;
  const reading = header.classList.contains("site-header--reading");
  const phone = win.matchMedia?.(PHONE_QUERY) ?? { matches: false };
  const active = () => returnsHere({ desk, reading, phone: phone.matches });

  let engaged = false;
  let pressed = false;
  let rebase = false;
  let state = { afloat: false, away: false, mark: 0 };
  let last = 0;
  let queued = false;

  /** The scroll position, held inside the page, so the bounce past either
   *  end of it is no scroll at all. */
  const position = () => {
    const max = Math.max(0, root.scrollHeight - win.innerHeight);
    return Math.min(Math.max(win.scrollY, 0), max);
  };

  /** Where the header's own place in the page ends: the top of <main>,
   *  below the header and any line under it. Measured at every draw, since
   *  the app banner above the header can leave at any time. */
  const home = () => (main ? main.getBoundingClientRect().top + win.scrollY : header.offsetHeight);

  /** Where it begins: below the app banner while that shows (Android). */
  const place = () => (banner && !banner.hidden ? banner.getBoundingClientRect().bottom + win.scrollY : 0);

  /** Whether `target` is in the header, the line, or the rail under them. */
  const inBars = (target) =>
    Boolean(target?.nodeType) && (header.contains(target) || Boolean(line?.contains(target)) || Boolean(rail?.contains(target)));

  const keyboardIn = (el) => {
    const focused = doc.activeElement;
    if (!el || !focused || !el.contains(focused)) return false;
    try {
      return focused.matches(":focus-visible");
    } catch {
      return true;
    }
  };

  /** A menu, a disclosure, or a search open inside `el`: every one of the
   *  header's and the line's says so with aria-expanded, and the places'
   *  menus and the glossary's list are <details>. The line's Notebook
   *  ([data-desk-toggle]) says so too, of a panel docked beside the text
   *  rather than one over it, and holds nothing. */
  const opened = (el) => Boolean(el?.querySelector('[aria-expanded="true"]:not([data-desk-toggle]), details[open]'));

  /** What brings the header back and keeps it: the time before the reader
   *  first scrolls or presses, one of its menus, its search strip, or the
   *  Display tray open, or a keyboard's focus in it (a hidden header has
   *  faded where it was, so a Tab still reaches it). */
  const shows = () => !engaged || opened(header) || keyboardIn(header);

  /** What holds the header and the line as they are, shown or away: a press
   *  in either, the line's list or search open, a dialog or a sheet open
   *  over the page, or a keyboard's focus in the line. Bringing the header
   *  back then would slide the line down from under the pointer that
   *  pressed it (the press would land on the header, which takes clicks
   *  again at once), or away from a passage picker opened under it. */
  const keeps = () =>
    pressed ||
    opened(line) ||
    Boolean(line?.hasAttribute("data-search-open")) ||
    doc.querySelector("dialog[open]") !== null ||
    root.hasAttribute("data-sheet-open") ||
    keyboardIn(line);

  function measure() {
    if (!active()) {
      root.style.removeProperty("--stuck-header");
      root.style.removeProperty("--stuck-line");
      return;
    }
    root.style.setProperty("--stuck-header", heightValue(header.getBoundingClientRect().height));
    if (line) root.style.setProperty("--stuck-line", heightValue(line.getBoundingClientRect().height));
  }

  function draw() {
    const y = position();
    if (!active()) {
      state = { afloat: false, away: false, mark: y };
      last = y;
      rebase = false;
      root.removeAttribute("data-top");
      return;
    }
    const hold = rebase || holding() || keeps();
    rebase = false;
    state = stepped({ y, last, height: win.innerHeight, mark: state.mark, home: home(), away: state.away, held: shows(), hold });
    last = y;
    root.setAttribute("data-top", topValue({ ...state, lifted: y > place() + 0.5 }));
  }

  const soon = () => {
    if (queued) return;
    queued = true;
    win.requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  };

  // The reader's own hand: a wheel is always a scroll of the page; a press,
  // a touch, or a key in the header, the line, or the rail holds them (above).
  const listen = { capture: true, passive: true, signal };
  win.addEventListener(
    "wheel",
    () => {
      engaged = true;
      pressed = false;
    },
    listen,
  );
  for (const type of ["touchstart", "pointerdown", "keydown"]) {
    win.addEventListener(
      type,
      (event) => {
        engaged = true;
        pressed = inBars(event.target);
      },
      listen,
    );
  }
  win.addEventListener("scroll", soon, { passive: true, signal });
  win.addEventListener(
    "resize",
    () => {
      measure();
      soon();
    },
    { passive: true, signal },
  );
  doc.addEventListener("lit:sheet", soon, { signal });
  // A chapter read on into: one above comes with a scroll that holds the
  // reader's line, made in the same task, so the next frame is the page's.
  doc.addEventListener(
    READ_ON,
    (event) => {
      if (event.detail?.type === "loaded") rebase = true;
    },
    { signal },
  );
  for (const el of [header, line].filter(Boolean)) {
    el.addEventListener("focusin", draw, { signal });
    el.addEventListener("click", soon, { signal });
  }
  phone.addEventListener?.(
    "change",
    () => {
      measure();
      draw();
    },
    { signal },
  );

  // The header grows while its search strip is open, and both settle as
  // their fonts arrive: the line under the header follows.
  const sizes = typeof win.ResizeObserver === "function" ? new win.ResizeObserver(() => measure()) : null;
  for (const el of [header, line].filter(Boolean)) sizes?.observe(el);

  state.mark = position();
  last = state.mark;
  measure();
  draw();

  return () => {
    page.abort();
    sizes?.disconnect();
    root.removeAttribute("data-top");
    root.style.removeProperty("--stuck-header");
    root.style.removeProperty("--stuck-line");
  };
}

start();
