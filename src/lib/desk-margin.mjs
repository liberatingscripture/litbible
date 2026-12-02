// src/lib/desk-margin.mjs
//
// Where the Study Desk's Notebook panel goes: in the right margin beside the
// reading column, so the text stays where it is (BVJ, 2026-10-06: "the
// notebook should fill the margin, not just push everything aside"). Pure:
// the shell (src/scripts/desk/margin.js) measures the page and applies the
// answer.
//
// On a chapter's page the panel is the right pane of the Read page's three
// panes (BVJ, 2026-11-29): the reader's note and bookmark icons in the left
// pane, the text in the middle, the Notebook on the right, always open, with
// no close or minimize, wherever rules 1 and 2 below place it; only where
// they can't (rule 3) does it float and fold, as before.
//
// The rule, in order:
//   1. The margin is wide enough (MIN_WIDTH): the panel fills it, from a gap
//      after the column to just short of the window's edge, up to MAX_WIDTH,
//      and keeps to the text's side when the margin is wider than that.
//      Nothing on the page moves.
//   2. It isn't: the column moves left only as far as the panel needs, and no
//      further than the column's own left margin allows (on a chapter, the
//      left pane folded to its icons, KEEP_LEFT). Only the column moves
//      (a translate on its own elements, so nothing reflows): the header, the
//      tool row and the full-width bands, the license band above the footer
//      among them, stay where they are and keep their full width. An earlier
//      version padded <main> instead, which cut the license band short.
//   3. Even that isn't enough (a narrow window): the panel floats (`over`),
//      save on a chapter whose column opens wider than 660px (OpenDyslexic's
//      45 characters), which gives way toward 660 first (giveWay below; Q146).
//      It becomes a window the reader can expand and collapse (BVJ,
//      2026-10-07), placed by placeFloating below: expanded, it takes
//      MIN_WIDTH at the window's edge and lies over the ends of the lines;
//      collapsed, it is a tab at the window's edge that keeps clear of the
//      text. The reader can drag the expanded panel's left edge to widen or
//      narrow it (floatWidth below).
// Only pages with a reading column have the panel at all
// (src/scripts/desk-frame.js, READING_SURFACES); BVJ, 2026-10-06.
//
// Vertically, the panel's height is fixed, never fitted to the scroll (BVJ,
// 2026-11-29): beside the text, the right pane is the window's height less
// the place line, and floating, a card of the window's height less the
// header, the line, and EDGE above and below. The stylesheet sets both
// (desk.css, `.desk-panel`); what the page can't show is hidden above or
// below the window. What the header, while it shows, leaves below the window
// the pane rises to show (riseRoom below; BVJ, 2026-12-01).

export const GAP = 24; // between the column and the panel
export const EDGE = 16; // between the panel and the window's edge
// The narrowest the panel gets; where the margin is narrower, the text
// column moves instead. 220px was tried, which kept the text still down to
// about 1157px windows but left the panel noticeably narrow; BVJ chose the
// 280px panel with the column moving (2026-10-06). Since Featherboa's
// Phase 5 a chapter opens at Featherboa's column, the Notebook open or
// closed (openingColumn below), so at the default font and size nothing
// moves from about 1247px windows (a 1232px page), where the panel gets
// 280px; it gets 296px at 1280 and 376px at 1440. From an 1100px window
// to there the column keeps the whole 320 margin (SZ-20), which leaves the
// panel 264px once the column's padding, the gap and the edge are taken, so
// the column moves 16px at most. Under 1100 the column is centered and
// moves left as far as the panel needs, 124px at a 1099px window, and
// under about 1065px the notebook floats. (At the 48 measure chapters had
// while it was open, from 2026-10-08, nothing moved from about 1194px.)
export const MIN_WIDTH = 280;
export const MAX_WIDTH = 440;

/**
 * @param {object} m measurements, in px from the viewport's left edge
 * @param {number} m.viewport the width the page lays out in (clientWidth)
 * @param {{ left: number, right: number }} m.column the reading column as
 *   measured now
 * @param {{ left: number }} m.main <main>'s box
 * @param {number} [m.shift] how far the column is moved left already, so its
 *   unmoved position can be worked out
 * @param {number} [m.keepLeft] the margin the column keeps on its left
 *   however far it moves (KEEP_LEFT on a chapter, for the footnotes' Pin)
 * @returns {{ left: number, width: number, shift: number, over: boolean }}
 *   the panel's left edge and width, how far left the column should be moved,
 *   and whether the panel lies over the text
 */
export function placeInMargin({ viewport, column, main, shift = 0, keepLeft = 0 }) {
  // Where the column would be with nothing moved.
  const left = column.left + shift;
  const right = column.right + shift;

  const room = viewport - EDGE - (right + GAP);
  if (room >= MIN_WIDTH) {
    return { left: right + GAP, width: Math.min(room, MAX_WIDTH), shift: 0, over: false };
  }

  const need = MIN_WIDTH - room;
  const canMove = Math.max(0, left - main.left - keepLeft);
  const move = Math.min(need, canMove);
  const width = Math.min(MIN_WIDTH, Math.max(0, viewport - 2 * EDGE));
  return {
    left: viewport - EDGE - width,
    width,
    shift: Math.round(move),
    over: move < need,
  };
}

/* ── The right pane's foot while the header shows ────────────────────── */

/**
 * How far the right pane can rise (src/scripts/desk/pane-rise.js): as much of
 * its foot as is below the window, which is the header's height while the
 * header shows, or less where the rail ends (the license band) nearer than
 * that; 0 where the whole pane shows.
 *
 * @param {{ header: number, railBottom: number, windowHeight: number }} m
 *   `header` the height the header takes at the window's top now (0 while it
 *   is away), `railBottom` the rail's end in the window
 */
export function riseRoom({ header, railBottom, windowHeight }) {
  return Math.max(0, Math.min(Math.round(header), Math.round(railBottom - windowHeight)));
}

/* ── A narrow window: the floating notebook ─────────────────────────── */

// The collapsed notebook: a tab at the window's right edge, TAB_EDGE from it
// and at least TAB_GAP from the text.
export const TAB_WIDTH = 40;
export const TAB_EDGE = 8;
export const TAB_GAP = 8;

/**
 * Where the floating notebook goes, once placeInMargin has said the margin
 * can't hold it (`over`). The column moves left only as far as the collapsed
 * tab needs (`shift`), and the tab never lies over the text (BVJ,
 * 2026-10-14), but that is the only reason the column moves while the
 * notebook is folded. Expanded, the panel lies over the ends of the lines,
 * as a floating window does.
 *
 * @param {object} m the same measurements placeInMargin takes, and
 *   optionally `width`, the width the reader dragged the expanded panel to
 *   (floatWidth keeps it within what the window allows)
 * @returns {{ panel: { left: number, width: number },
 *   tab: { left: number, width: number }, shift: number, tabOver: boolean }}
 */
export function placeFloating({ viewport, column, main, shift = 0, width: kept = null, keepLeft = 0 }) {
  const left = column.left + shift;
  const right = column.right + shift;
  const tabLeft = viewport - TAB_EDGE - TAB_WIDTH;
  const need = Math.max(0, right + TAB_GAP - tabLeft);
  const move = Math.min(need, Math.max(0, left - main.left - keepLeft));
  const width = floatWidth(viewport, kept);
  return {
    panel: { left: viewport - EDGE - width, width },
    tab: { left: tabLeft, width: TAB_WIDTH },
    shift: Math.round(move),
    tabOver: move < need,
  };
}

/* ── The floating panel's width, which the reader drags ──────────────── */

// BVJ, 2026-10-14: where the expanded notebook lies over the text, its left
// edge can be dragged to change its width (src/scripts/desk/float-resize.js).
// It keeps its right edge EDGE from the window's, so only the left edge moves.
// It is MIN_WIDTH until the reader drags it, no wider than the window less an
// EDGE each side, and a window narrower than MIN_WIDTH + 2 * EDGE leaves it
// only that one width.

/** The narrowest and widest the floating panel can be in this window. */
export function floatBounds(viewport) {
  const max = Math.max(0, viewport - 2 * EDGE);
  return { min: Math.min(MIN_WIDTH, max), max };
}

/** The floating panel's width: what the reader kept (or MIN_WIDTH), within the window. */
export function floatWidth(viewport, kept = null) {
  const { min, max } = floatBounds(viewport);
  return Math.round(clamp(Number.isFinite(kept) ? kept : MIN_WIDTH, min, max));
}

/**
 * The width after dragging the panel's left edge by `dx` from where the drag
 * started at `width`. The right edge stays put, so dragging left (dx < 0)
 * widens it.
 */
export function dragFloatEdge({ width, dx, viewport }) {
  return floatWidth(viewport, width - dx);
}

/**
 * Whether the open notebook is collapsed to its tab after a placement. The
 * reader opening it just now asks to see it, so it opens expanded. Beside
 * the text it is never collapsed: it is the Read page's right pane, with no
 * way to close or minimize it (BVJ, 2026-11-29; until then the reader could
 * minimize it anywhere, BVJ 2026-10-09). Floating, it collapses whenever it
 * starts floating, so it never lands on the text unasked: a page opening in
 * a window too narrow for the panes, or a window narrowed under it;
 * otherwise it stays as the reader left it.
 *
 * @param {{ floating: boolean, wasFloating: boolean, collapsed: boolean,
 *   opening: boolean }} s
 */
export function nextCollapsed({ floating, wasFloating, collapsed, opening }) {
  if (opening || !floating) return false;
  if (!wasFloating) return true;
  return collapsed;
}

/* ── Widths the reader drags (Chapter View, the notebook open) ─────────── */

// BVJ, 2026-10-08 ("Decisions", the Greek tab, item 13): the reader can drag
// the widths of the left margin, the LIT and the notebook, and they last
// the visit. What is kept is the LIT's measure, in the site's character unit
// (--ch), and the notebook's width in px; the left margin takes what's left.
// The notebook then sits at the window's edge, EDGE from it, with the
// column GAP before it, and is at least MIN_WIDTH. Until the reader drags,
// the column is Featherboa's (openingColumn), and the first drag starts from
// it as it stands (widthsFromLayout, with the column's width measured).
//
// The LIT drags only within 45 to 75 characters a line (Featherboa, "Sizes,
// space, and the measure"; SZ-17, DI-24), counted in the face's average
// character (--char), so its range in --ch is each face's own
// (measureRange). It was 36 to 72 in every face until Featherboa's Phase 4.

/** --ch, the face's "0", in em, by data-font (tokens.css; "" is Source Sans 3). */
export const CH = { "": 0.497, dyslexic: 0.5, atkinson: 0.648 };
/** --char, the face's average character, in em, by data-font (tokens.css). */
export const CHAR = { "": 0.4164, dyslexic: 0.7364, atkinson: 0.4433 };
/**
 * The characters a line holds, fewest and most: what the LIT can be dragged
 * to, and the bounds of the column a chapter opens at (global.css's
 * --reading-width).
 */
export const LINE_CHARS = { min: 45, max: 75 };

/**
 * The narrowest and widest the reader can drag the LIT, in --ch, in a face
 * (its data-font, "" for the default): 45 and 75 of its characters, to the
 * tenth inside them. The column a chapter opens at is held to the same 45 to
 * 75 (openingColumn), so a first drag starts inside the range, or within a
 * tenth of it, which the drag's own rounding takes up. Until Featherboa's
 * Phase 5 chapters opened at a measure of 48, about 33 of OpenDyslexic's
 * characters, and the range was stretched to reach it.
 *
 * @param {string} [face]
 * @returns {{ min: number, max: number }}
 */
export function measureRange(face = "") {
  const per = (CHAR[face] ?? CHAR[""]) / (CH[face] ?? CH[""]); // --ch to a character
  return {
    min: Math.ceil(LINE_CHARS.min * per * 10 - 1e-9) / 10,
    max: Math.floor(LINE_CHARS.max * per * 10 + 1e-9) / 10,
  };
}

/** Each face's range, for the pre-paint script, which can't import (FIRST_PAINT). */
export const MEASURE_RANGES = Object.fromEntries(Object.keys(CH).map((face) => [face, measureRange(face)]));
/** The range in the default face, Source Sans 3: 37.8 to 62.8. */
export const MIN_MEASURE = MEASURE_RANGES[""].min;
export const MAX_MEASURE = MEASURE_RANGES[""].max;
const DEFAULT_RANGE = MEASURE_RANGES[""];

/**
 * How many of the face's characters a line holds at a measure in --ch: what
 * the text's line reads out (widths.js).
 *
 * @param {number} measure
 * @param {string} [face]
 */
export function measureChars(measure, face = "") {
  return (measure * (CH[face] ?? CH[""])) / (CHAR[face] ?? CHAR[""]);
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Where everything goes with the reader's widths, in a window of this size.
 * A window too narrow for them gives way in order (the recommended
 * details): the left margin first (it is only what's left), then the
 * notebook down to MIN_WIDTH, then the LIT down to its narrowest. Past that
 * the widths don't fit at all (`over`), and the page goes back to the
 * ordinary placement, floating notebook and all. Nothing here changes what
 * is kept: a wider window brings the reader's widths back, and so does the
 * face a measure was kept in, since a measure outside this face's range is
 * held to it here.
 *
 * @param {object} m
 * @param {number} m.viewport the width the page lays out in (clientWidth)
 * @param {number} m.parentLeft the left edge of the column's containing box,
 *   the furthest left the column can go
 * @param {number} m.ch px per measure unit (one --ch at the column's size)
 * @param {number} m.pad the column's own horizontal padding, which its box
 *   adds to measure × ch
 * @param {number} m.measure the LIT's measure the reader kept
 * @param {number} m.width the notebook's width the reader kept
 * @param {number} [m.keepLeft] the margin the column keeps on its left
 *   (KEEP_LEFT), which the widths never take
 * @param {{ min: number, max: number }} [m.range] the LIT's range in the
 *   reader's face (measureRange); the default face's when not given
 * @returns {{ over: boolean, measure: number, width: number, panelLeft: number,
 *   columnLeft: number, columnRight: number }}
 */
export function placeWithWidths({ viewport, parentLeft, ch, pad, measure, width, keepLeft = 0, range = DEFAULT_RANGE }) {
  let m = clamp(measure, range.min, range.max);
  let w = Math.max(MIN_WIDTH, width);
  const room = viewport - EDGE - GAP - parentLeft - keepLeft; // for the column and the notebook
  let short = m * ch + pad + w - room;
  if (short > 0) {
    const give = Math.min(short, w - MIN_WIDTH);
    w -= give;
    short -= give;
  }
  if (short > 0) {
    const give = Math.min(short, (m - range.min) * ch);
    m -= give / ch;
    short -= give;
  }
  // Placed from the rounded values the page will be given, so the notebook
  // keeps its EDGE exactly and the column matches what global.css draws.
  const kept = Math.round(w);
  const measured = round(m);
  const panelLeft = viewport - EDGE - kept;
  const columnRight = panelLeft - GAP;
  return {
    over: short > 0.5,
    measure: measured,
    width: kept,
    panelLeft,
    columnLeft: columnRight - (measured * ch + pad),
    columnRight,
  };
}

/**
 * The widths to start a drag from when the reader hasn't kept any: the page
 * as it stands, with the notebook reaching to the window's edge. Where the
 * margin is wide the ordinary placement stops the panel at MAX_WIDTH beside
 * the text, so the first drag widens it to the edge rather than moving the
 * text.
 *
 * @param {{ viewport: number, measure: number, panelLeft: number }} m
 */
export function widthsFromLayout({ viewport, measure, panelLeft }) {
  return { measure: round(measure), width: Math.max(MIN_WIDTH, Math.round(viewport - EDGE - panelLeft)) };
}

/**
 * The handle between the left margin and the LIT: it trades width between
 * those two, so only the LIT's measure changes (the notebook, and so the
 * column's right edge, stay put). Dragging right (dx > 0) narrows the LIT.
 * `maxMeasure` is the widest the LIT can get before the left margin is
 * gone, and `range` the face's (placeWithWidths).
 *
 * @param {{ measure: number, dx: number, ch: number, range?: { min: number, max: number },
 *   maxMeasure?: number }} m
 */
export function dragTextEdge({ measure, dx, ch, range = DEFAULT_RANGE, maxMeasure = range.max }) {
  return round(clamp(measure - dx / ch, range.min, Math.max(range.min, Math.min(range.max, maxMeasure))));
}

/**
 * The handle between the LIT and the notebook: it trades width between those
 * two, so the column's left edge stays put. Dragging right (dx > 0) narrows
 * the notebook and widens the LIT by the same amount, within the face's
 * `range` (placeWithWidths).
 *
 * @param {{ measure: number, width: number, dx: number, ch: number,
 *   range?: { min: number, max: number } }} m
 */
export function dragNotebookEdge({ measure, width, dx, ch, range = DEFAULT_RANGE }) {
  const lo = -(measure - range.min) * ch; // the LIT can narrow this far
  const hi = Math.min(width - MIN_WIDTH, (range.max - measure) * ch);
  const d = clamp(dx, Math.min(0, lo), Math.max(0, hi));
  return { measure: round(measure + d / ch), width: Math.round(width - d) };
}

/**
 * The widest the LIT's measure can be, with this notebook, before the notes'
 * margin is down to `keepLeft`, and never past the face's `range`.
 *
 * @param {{ viewport: number, parentLeft: number, ch: number, pad: number, width: number,
 *   keepLeft?: number, range?: { min: number, max: number } }} m
 */
export function widestMeasure({ viewport, parentLeft, ch, pad, width, keepLeft = 0, range = DEFAULT_RANGE }) {
  return round(Math.min(range.max, (viewport - EDGE - GAP - parentLeft - keepLeft - width - pad) / ch));
}

/* ── Before first paint ─────────────────────────────────────────────── */

// Layout.astro's pre-paint script stamps <html data-desk-expanded> (the open
// notebook's room) and the reader's kept widths, so a page opening with the
// notebook open doesn't reflow. Since Featherboa's Phase 5 the open notebook
// keeps its room minimized as well as expanded (BS-15: opening and closing
// the panel moves no scripture; margin.js), so it is stamped wherever the
// notebook opens, in any window, and folding it by itself where it floats
// never reflows the column (once BA25). Since the Read page's three panes
// (BVJ, 2026-11-29) it opens on every chapter's page, and the script also
// stamps <html data-desk-panes> where it will be the right pane beside the
// text rather than float (`panes` below), so the rules that hang on the
// panes (the place line's Notebook button and the minimize button hidden,
// the first stage loading the panel at once) hold from the first paint.
// Widths kept in a wider window opened
// the column off center until widths.js gave way (BA30). So the script works
// out, before anything is laid out, what the first placement will decide:
// firstPaint below, which it repeats, since it can't import
// (test/desk-prepaint.test.js holds the two together and this to the
// placements it predicts).
//
// Until the reader drags, the column is the one the page has without the
// desk, open or closed: Featherboa's three columns (openingColumn below), so
// the open notebook changes no width, and moves the text only where the
// margin can't hold it.
//
// It stamps the column's move left the same way (E137). In a window whose
// margin is too narrow for the notebook (under about 1247px at the default
// font and size), a chapter opening with it open painted with the column
// unmoved and moved it only when the desk's code arrived, a moment later on
// every chapter (BVJ, 2026-11-17: the pages "shift back and forth"). So
// firstPaint also says how far placeInMargin will move the column (`shift`),
// which the script stamps as --desk-move (MOVE_PROP below), the translate
// global.css puts on the column until margin.js takes it over, and where
// that leaves the column's center (`center`, as --desk-bar-center).
//
// It reads the chapter's column from the reader's settings, from these
// values, which test/desk-margin.test.js holds to tokens.css, global.css
// and ScriptureLayout.astro. The window is the width the script sees less a
// scrollbar's, which the page reserves (scrollbar-gutter) before it has one;
// whether it is a computer's (`computer`) the script asks the media query
// the stylesheet asks, scrollbar included, so the two never disagree.
export const FIRST_PAINT = {
  pad: 32, // .scripture-main's side padding (ScriptureLayout.astro)
  body: 1.33, // the column's font size at Medium, in rem (tokens.css, --size-scripture)
  // --ch in em, by data-font (tokens.css; "" is Source Sans 3, the default)
  ch: CH,
  // --char in em, by data-font (tokens.css): what the opening column counts
  // its characters in
  char: CHAR,
  // The characters a line holds, fewest and most (global.css's --reading-width)
  lines: LINE_CHARS,
  // Featherboa's three columns, in px: the quiet side, the text, and the
  // margin (tokens.css's --col-side, --col-text and --col-margin)
  col: { side: 220, text: 660, margin: 320 },
  // The window's width from which a chapter's column keeps the whole margin
  // (openingColumn; SZ-20): ScriptureLayout.astro's `min-width` media query
  computer: 1100,
  // The range a kept measure is held to, by data-font (measureRange)
  range: MEASURE_RANGES,
  // --reading-scale, by data-size (global.css; "" is Medium)
  scale: { "": 1, sm: 16 / 18, lg: 20 / 18, xl: 23 / 18 },
  // The least margin the opening column's box keeps on its left on a
  // computer (openingColumn): PIN_MARGIN (desk-footnote-pills.mjs, 54) less
  // half of `pad`, written out because Layout.astro imports this file and
  // shared code imports no other desk module; test/desk-margin.test.js holds
  // the two together.
  keepLeft: 38,
  // KEEP_LEFT below: the left pane folded to its icons, the most the panes'
  // placements let the column's box come to the window's left edge. The
  // icons reach 58px out from the box (desk-notes.mjs's PANE_ICONS: a note's
  // circle, then a bookmark's lane), and 12px are kept from the window's
  // edge; test/desk-margin.test.js holds the two together.
  paneLeft: 70,
};

/**
 * The margin a chapter's column keeps on its left, whatever the Notebook
 * and the reader's widths ask of it: the left pane of the Read page's three
 * panes, folded to its icons (BVJ, 2026-11-29: "only wide enough to show the
 * bookmark icon and note icon"), measured from the column's box, whose text
 * starts half its padding in. The placements above take it as `keepLeft`;
 * margin.js and widths.js pass it on a chapter. It was a footnote's Pin as a
 * thumbtack alone (E81, 38px) until the panes; the opening column still
 * keeps that much (FIRST_PAINT.keepLeft), so a window that leaves the column
 * less than this floats the Notebook instead.
 */
export const KEEP_LEFT = FIRST_PAINT.paneLeft;

/**
 * The line the reader drags or presses to set the text's width (widths.js):
 * where it starts, in px from the column's left edge, and how wide it is. It
 * lies wholly inside the column's left padding, between a footnote's Pin,
 * whose right edge is 2px inside the column (half of `pad` less
 * PILL_OFFSET), and the text, so it covers neither (E83). Until then it
 * started 6px outside the column, 18px wide, and took the clicks meant for
 * the last 8px of Pin. test/desk-margin.test.js holds it to both.
 */
export const TEXT_HANDLE = { inset: 2, width: 12 };

/**
 * The custom property on <html> that carries the column's move left from
 * Layout.astro's pre-paint script to the page (E137). Its value is a whole
 * `translate` ("-104px 0"), which global.css puts on a Chapter View
 * chapter's column, so no stamp means no translate at all. margin.js takes
 * the move over when its rail is made and removes the stamp; standDown
 * (desk-frame.js) removes it too.
 */
export const MOVE_PROP = "--desk-move";

/**
 * The column a chapter opens at, Study on or off, until the
 * reader drags (SZ-13; SITE-FEATHERBOA.md, "Three columns, always the same
 * widths"): the text --col-text wide, held to 45 to 75 of the face's
 * characters (global.css's --reading-width), and placed as
 * ScriptureLayout.astro places it. The quiet side, the text and the margin
 * are centered together, so the text sits half the side and margin's
 * difference (50px) left of the middle. On a computer, from an 1100px window
 * (FIRST_PAINT.computer), where the window holds less than the three the
 * quiet side gives way and the margin keeps its 320 (SZ-20): the text ends
 * the margin's width from the page's right edge, and the column's box keeps
 * KEEP_LEFT on its left, as the desk's placements do, so a face whose 45
 * characters are wider than 660 (OpenDyslexic at Large and Extra large)
 * gives up some of the margin there instead. Under 1100 the column is
 * centered, as on a tablet: a jump at 1100, where the record's table moves
 * the notes from a panel into the margin.
 *
 * @param {object} m
 * @param {number} m.viewport the width of the column's containing box: the
 *   page's on a chapter (clientWidth)
 * @param {number} [m.windowWidth] the window's width as the media query
 *   reads it (innerWidth, its scrollbar included); `viewport` when not given
 * @param {number} m.char px per character at the column's size (one --char)
 * @param {number} [m.pad] the column's side padding, both sides together
 * @returns {{ width: number, left: number, right: number }} the text's
 *   width, and the column's box (the text and its padding), in px from the
 *   containing box's left edge
 */
export function openingColumn({ viewport, windowWidth = viewport, char, pad = FIRST_PAINT.pad }) {
  const { side, margin } = FIRST_PAINT.col;
  const width = openingWidth(char);
  const half = (viewport - width) / 2;
  // The text's left edge: the three centered together, or the page less the
  // margin and the text where that is further left, the box held KEEP_LEFT
  // in; centered on a tablet.
  const computer = windowWidth >= FIRST_PAINT.computer;
  const at = computer ? Math.min(half - (margin - side) / 2, viewport - margin - width) : half;
  const left = Math.max(computer ? FIRST_PAINT.keepLeft : 0, at - pad / 2);
  return { width, left, right: left + width + pad };
}

/**
 * The text's width a chapter opens at, in px: --col-text's 660 held to 45 to
 * 75 of the face's characters (global.css's --reading-width).
 *
 * @param {number} char px per character at the column's size (one --char)
 */
export function openingWidth(char) {
  return Math.max(LINE_CHARS.min * char, Math.min(FIRST_PAINT.col.text, LINE_CHARS.max * char));
}

/**
 * px per --ch and per --char at a chapter's text size, from the reader's face
 * and size (data-font and data-size) and the root's font size, multiplied in
 * the order Layout.astro's pre-paint script multiplies them, so a placement
 * made from them meets the stamp the page painted with exactly.
 *
 * @param {{ face?: string, size?: string, rootPx: number }} m
 */
export function chapterUnits({ face = "", size = "", rootPx }) {
  const f = FIRST_PAINT;
  const scale = f.scale[size] || 1;
  return {
    ch: (f.ch[face] || f.ch[""]) * scale * f.body * rootPx,
    char: (f.char[face] || f.char[""]) * scale * f.body * rootPx,
  };
}

/**
 * Where the Notebook can't sit beside the column a chapter opens at
 * (placeInMargin's `over`) and that column is wider than Featherboa's text,
 * --col-text's 660px, the column gives way toward 660 before the Notebook
 * floats over the ends of its lines (BVJ, 2026-12-01, Q146: Extra large
 * stays in OpenDyslexic “as long as we have a fix that doesn't involve
 * characters floating out of bounds”). At the default root size only
 * OpenDyslexic's 45 characters are wider (705, 784 and 901px at Medium,
 * Large and Extra large), so only it gives way, and it keeps the panes
 * wherever the default face does: from a 1082px page, the Notebook's 280
 * and the 660 with their padding, gap, edge and left pane. The column is placed as the reader's widths place it
 * (placeWithWidths; global.css): the Notebook at MIN_WIDTH, the column GAP
 * before it, and the line under 45 characters only as far as the window
 * needs. Nothing is kept: a wider window brings the 45 back.
 *
 * @param {object} m
 * @param {number} m.viewport the width the page lays out in (clientWidth)
 * @param {number} m.ch px per measure unit at the column's size (one --ch)
 * @param {number} m.char px per character at the column's size (one --char)
 * @param {number} [m.pad] the column's side padding, both sides together
 * @returns {ReturnType<typeof placeWithWidths> | null} where everything goes,
 *   or null where the column opens no wider than 660, or even 660 leaves the
 *   Notebook no room, and it floats
 */
export function giveWay({ viewport, ch, char, pad = FIRST_PAINT.pad }) {
  const text = openingWidth(char);
  const floor = FIRST_PAINT.col.text;
  if (!(text > floor)) return null;
  const range = { min: floor / ch, max: text / ch };
  const lay = placeWithWidths({ viewport, parentLeft: 0, ch, pad, measure: text / ch, width: MIN_WIDTH, keepLeft: KEEP_LEFT, range });
  return lay.over ? null : lay;
}

/**
 * What the first placement will make of a chapter's page, the Notebook open
 * as it always is there (the Read page's three panes; BVJ, 2026-11-29): its
 * room (`expanded`, always, since the open notebook keeps its room; BS-15),
 * whether it will be the right pane beside the text (`panes`) or float, the
 * widths to draw the page with
 * (`widths`: the kept ones, given way as placeWithWidths gives them, or null
 * where they don't fit and the ordinary placement takes over; or the column
 * given way toward 660 where it opens wider and the Notebook can't sit beside
 * it, giveWay's, Q146), how far left
 * the column will be moved (`shift`, in px: what placeInMargin decides for
 * the opening column, openingColumn's; 0 with the reader's widths, which
 * place the column without a move), and the column's center (`center`, in
 * px from the window's left edge) where the kept widths place the column or
 * the move takes it, else null: unmoved, the column is where the page puts
 * it, and margin.js's first placement says where that is. The column's
 * containing box starts at the window's left edge on a chapter.
 *
 * @param {object} m
 * @param {number} m.viewport the window's width, less its scrollbar
 * @param {number} [m.windowWidth] the window's width as the media query
 *   reads it, its scrollbar included (openingColumn); `viewport` when not given
 * @param {number} m.ch px per measure unit at the column's size (one --ch)
 * @param {number} [m.char] px per character at the column's size (one
 *   --char); required
 * @param {{ measure: number, width: number } | null} [m.kept] the widths the
 *   reader kept this visit, already checked to be numbers and the width at
 *   least MIN_WIDTH; a measure outside `range` is held to it
 * @param {{ min: number, max: number }} [m.range] the LIT's range in the
 *   reader's face (FIRST_PAINT.range); the default face's when not given
 * @returns {{ expanded: boolean, panes: boolean,
 *   widths: { measure: number, width: number } | null,
 *   shift: number, center: number | null }} `panes`: the Notebook will sit
 *   beside the text as the Read page's right pane (html[data-desk-panes]),
 *   false where it floats
 */
export function firstPaint({ viewport, windowWidth = viewport, ch, char, kept = null, range = DEFAULT_RANGE }) {
  // Required: the face's character is not the default face's, and a caller
  // that leaves it out would be drawn wrong for Atkinson and OpenDyslexic.
  if (!(typeof char === "number" && char > 0)) throw new TypeError(`firstPaint needs the face's char, a positive number (got ${char})`);
  // The left pane folded to its icons, which the placements keep.
  const keepLeft = KEEP_LEFT;
  // The column ends GAP before the notebook (global.css's margin-right),
  // written out in the pre-paint script's order so the two agree exactly.
  const beside = (lay) => ({
    expanded: true,
    panes: true,
    widths: { measure: lay.measure, width: lay.width },
    shift: 0,
    center: viewport - EDGE - lay.width - GAP - (lay.measure * ch + FIRST_PAINT.pad) / 2,
  });
  const lay = kept ? placeWithWidths({ viewport, parentLeft: 0, ch, pad: FIRST_PAINT.pad, keepLeft, range, ...kept }) : null;
  if (lay && !lay.over) return beside(lay);
  // placeInMargin's rule for the opening column, free to move left to the
  // margin it keeps (keepLeft): where the room right of it is short of
  // MIN_WIDTH by more than the rest of its left margin can give, the
  // notebook floats and the column is painted where it stands; the few
  // pixels the tab at the window's edge may need come with the first
  // placement, as before. A column that opens wider than 660 gives way
  // toward 660 before that (giveWay; Q146).
  const { left, right } = openingColumn({ viewport, windowWidth, char });
  const need = MIN_WIDTH - (viewport - EDGE - (right + GAP));
  if (need > Math.max(0, left - keepLeft)) {
    const given = giveWay({ viewport, ch, char });
    return given ? beside(given) : { expanded: true, panes: false, widths: null, shift: 0, center: null };
  }
  // And its move: what MIN_WIDTH lacks of that room, which the left margin
  // can give.
  const shift = need > 0 ? Math.round(need) : 0;
  return { expanded: true, panes: true, widths: null, shift, center: shift ? (left + right) / 2 - shift : null };
}

// Measures are kept to a tenth: enough for a smooth drag, short in storage.
function round(v) {
  return Math.round(v * 10) / 10;
}
