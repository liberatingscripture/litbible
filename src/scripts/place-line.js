// src/scripts/place-line.js
//
// Search on the place line (PlaceLine.astro; SITE-FEATHERBOA.md, "Search on
// a reading page"; FP-27, FP-28, FP-30): "Search" opens the page's one
// search field in place of the line, reading "Search the LIT, or go to a
// passage," its results dropping below. Its ×, or Escape once the results
// are closed, closes it and gives focus back to Search; `/` presses Search
// (keyboard-shortcuts.js). Without JavaScript Search is a link to /search.
// Under 700px the line isn't drawn, and the phone's top row borrows the same
// field (phone-bars.js), so the search closes here when the window narrows.
//
// It places Search over the text column's right edge as the page opens it
// (BVJ, 2026-11-29: "the magnifying glass on Read pages should be above the
// text column, right-aligned to the column width," and "over the right edge
// of where the text pane is located AT ITS DEFAULT SETTING; it should not
// move if the user resizes the panes"): the word's end over the text's, at
// the window's width and the reader's size and face, and moved as Study
// moves the column for the Notebook beside it, but never where the reader
// drags the panes' lines. The column is a chapter's or an introduction's, or
// on /read the empty box where a chapter's would be (PlaceLine.astro), so
// Search holds still as a chapter is picked (BVJ, 2026-12-01, Q289; it stood
// over the picker's right edge until then). Undragged,
// the column is measured; on a chapter whose widths the reader has dragged
// (html[data-desk-widths], global.css), the column the page would open at
// comes from Study's own rules for it (openingColumn and firstPaint in
// src/lib/desk-margin.mjs), imported only where Study runs, as the
// gate loads the desk. Those rules also say where a column wider than 660
// has given way for the Notebook (Q146), which is stamped the same way and
// is the page's own column there; and on /read, how far Study will move a
// chapter's column for it. Where Search would meet the passage and ‹ › or the
// commands left at the line's right, it stays with those commands, as it
// does without JavaScript (header.css).
//
// It also gives the line's icon-only controls (‹ › and ×) the shared
// tooltip. It runs once as the page loads; test/featherboa-picker.test.js
// calls start() with its own page.

import { asButton } from "./link-button.js";
import { setTip } from "./tip.js";

const PHONE_QUERY = "(max-width: 699px)";
/** The column Search stands over: a chapter's or an introduction's, or the place a chapter's would take on /read. */
const COLUMN = ".scripture-main, .place-line__column";
/** A chapter's column, the one the reader's widths can move (global.css). */
const CHAPTER = ".scripture-layout--scripture .scripture-main";
/** /read's, where a chapter's would be (header.css). */
const PICKED = ".place-line__column";
/** The room Search keeps from the passage and ‹ ›, and from the commands: the line's gap. */
const GAP = 12;
/**
 * Who says the column may have moved without changing size: the Notebook's
 * move (margin.js), which Search follows, and a drag starting or the widths
 * going (widths.js), which tell it to stop measuring or start again.
 */
const MOVED = ["desk:column-moved", "desk:widths"];

const px = (value) => parseFloat(value) || 0;

/**
 * Wires the place line of the page in `doc`.
 *
 * @param {{ doc?: Document, win?: Window }} [env]
 * @returns {() => void} takes the listeners away again (a test's next page)
 */
export function start({ doc = globalThis.document, win = globalThis.window } = {}) {
  const line = doc?.querySelector("[data-place-line]");
  const link = line?.querySelector("[data-line-search]");
  const find = line?.querySelector("[data-line-find]");
  if (!line || !link || !find) return () => {};

  const page = new AbortController();
  const { signal } = page;
  const phone = win.matchMedia?.(PHONE_QUERY) ?? { matches: false };

  for (const el of line.querySelectorAll(".kit-icon[aria-label]")) setTip(el, el.getAttribute("aria-label"));

  const search = asButton(link, find.id);
  const isOpen = () => line.hasAttribute("data-search-open");
  // The field is the page's one SearchBar, which the phone's row may be
  // holding; it is looked for each time.
  const searchbar = () => find.querySelector("[data-searchbar]");

  function open() {
    const bar = searchbar();
    if (isOpen() || !bar) return;
    find.hidden = false;
    line.setAttribute("data-search-open", "");
    search.setAttribute("aria-expanded", "true");
    bar.querySelector("input[type='search']")?.focus({ preventScroll: true });
  }

  function close({ focus = true } = {}) {
    if (!isOpen()) return;
    // The results close the way their own close button closes them
    // (searchbar.js), so its suggestion and tips go with them.
    const bar = searchbar();
    const shut = bar?.querySelector(".searchbar__close");
    if (shut) shut.click();
    else if (bar) bar.dataset.open = "false";
    find.hidden = true;
    line.removeAttribute("data-search-open");
    search.setAttribute("aria-expanded", "false");
    // Placed again, since the window may have changed while it was open.
    placeSearch();
    if (focus) search.focus({ preventScroll: true });
  }

  const root = doc.documentElement;
  const column = typeof win.getComputedStyle === "function" ? doc.querySelector(COLUMN) : null;
  const chapter = column?.matches(CHAPTER) ?? false;
  const picked = column?.matches(PICKED) ?? false;
  const lead = line.querySelector(".place-line__lead");

  // Study's rules for the column a chapter opens at, for when the reader has
  // dragged the panes' lines, and for how far Study will move the column of
  // a chapter picked on /read; loaded only where Study runs, whose
  // desk loads the same module (widths.js), and only a chapter's widths drag.
  let rules = null;
  if ((chapter || picked) && root.hasAttribute("data-desk")) {
    import("../lib/desk-margin.mjs").then(
      (module) => {
        rules = module;
        schedule();
      },
      () => {},
    );
  }
  const dragged = () =>
    chapter && root.hasAttribute("data-desk") && root.hasAttribute("data-desk-expanded") && root.hasAttribute("data-desk-widths");

  /**
   * Where the text's right edge stands at the panes' default widths, in px
   * from the window's left edge: the column itself where nothing is dragged
   * (Study's move for the Notebook included), else the column the page would
   * open at, moved as Study would move it (firstPaint's `shift`), or given
   * way for the Notebook (its `widths`; Q146). On /read that is a chapter's
   * column once Study's rules are here, and until then, or where Study isn't,
   * the box that stands for one. Null while a dragged page waits for Study's
   * rules.
   */
  function homeEnd() {
    if (picked ? !rules : !dragged()) {
      const col = column.getBoundingClientRect();
      const style = win.getComputedStyle(column);
      return col.width ? col.right - px(style.paddingRight) - px(style.borderRightWidth) : null;
    }
    if (!rules) return null;
    const { EDGE, FIRST_PAINT, GAP, firstPaint, openingColumn } = rules;
    const face = root.getAttribute("data-font") || "";
    const size = px(win.getComputedStyle(column).fontSize);
    const char = (FIRST_PAINT.char[face] ?? FIRST_PAINT.char[""]) * size;
    const ch = (FIRST_PAINT.ch[face] ?? FIRST_PAINT.ch[""]) * size;
    const viewport = root.clientWidth;
    const windowWidth = win.innerWidth;
    const { shift, widths } = firstPaint({ viewport, windowWidth, ch, char });
    // The column given way toward 660 (Q146) ends GAP before the Notebook,
    // as dragged widths do; else it is the opening column, moved.
    const right = widths ? viewport - EDGE - widths.width - GAP : openingColumn({ viewport, windowWidth, char }).right - shift;
    // Both are counted from the column's containing box, the page's.
    const parent = column.parentElement;
    const from = parent.getBoundingClientRect().left + px(win.getComputedStyle(parent).paddingLeft);
    return from + right - FIRST_PAINT.pad / 2;
  }

  /** Search over the column's right edge, or back with the commands where that has no room. */
  function placeSearch() {
    if (!column || isOpen()) return;
    const end = homeEnd();
    if (end == null) {
      line.removeAttribute("data-search-at");
      return;
    }
    line.setAttribute("data-search-at", "");
    const box = line.getBoundingClientRect();
    const own = win.getComputedStyle(search);
    // The word's end inside the button over the text's right edge.
    const width = search.offsetWidth;
    const left = Math.round(end - box.left + px(own.paddingRight) + px(own.borderRightWidth) - width);
    line.style.setProperty("--line-search-x", `${left}px`);
    const after = lead ? lead.getBoundingClientRect().right - box.left + GAP : 0;
    const rest = [...search.parentElement.children].filter((el) => el !== search && el.getClientRects().length > 0);
    const before = rest.length ? Math.min(...rest.map((el) => el.getBoundingClientRect().left)) - box.left - GAP : box.width;
    if (!width || left < after || left + width > before) line.removeAttribute("data-search-at");
  }

  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    const run = () => {
      queued = false;
      if (!signal.aborted) placeSearch();
    };
    if (typeof win.requestAnimationFrame === "function") win.requestAnimationFrame(run);
    else run();
  }

  search.addEventListener(
    "click",
    (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      isOpen() ? close() : open();
    },
    { signal },
  );
  find.querySelector("[data-line-find-close]")?.addEventListener("click", () => close(), { signal });
  // Capture, so this sees the results' state before searchbar.js closes
  // them: Escape closes the results first, then the field.
  find.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || searchbar()?.dataset.open === "true") return;
      event.preventDefault();
      close();
    },
    { capture: true, signal },
  );
  phone.addEventListener?.("change", () => phone.matches && close({ focus: false }), { signal });

  // Placed now, and again whenever the column's place, the passage, or
  // Search itself may have changed: the window, the Notebook's move, a drag
  // starting or the widths going, the Display tray's size or face, a chapter
  // read on into (the passage's words), and the fonts arriving. A drag
  // changes the column's size too, and placing again then finds the same
  // place.
  placeSearch();
  win.addEventListener?.("resize", schedule, { signal });
  for (const name of MOVED) doc.addEventListener(name, schedule, { signal });
  doc.fonts?.addEventListener?.("loadingdone", schedule, { signal });
  doc.fonts?.ready?.then(schedule);
  if (typeof win.ResizeObserver === "function") {
    const sizes = new win.ResizeObserver(schedule);
    for (const el of [column, lead, search]) if (el) sizes.observe(el);
    signal.addEventListener("abort", () => sizes.disconnect());
  }

  return () => page.abort();
}

start();
