// src/lib/desk-notes.mjs
//
// The rules behind the reader's notes on the reading page, right of the text
// in Featherboa's 320 margin (SITE-FEATHERBOA.md, "The margin": "Footnotes
// and the reader's notes share the 320 margin, one place for everything about
// a line"; STUDY-DESK.md, "Decisions", 2026-10-07: the margin switch, and the
// margin notes' look). Pure: positions in, positions out, so Node can test
// what the page does. src/scripts/desk/notes-margin.js measures the page and
// draws.
//
// What the decisions ask of the margin:
//   - each note sits right of the text, NOTE_GAP from its right edge, as wide
//     as the margin's column (NOTE_WIDTH) where the window holds that, and
//     narrower where it doesn't, keeping EDGE from the window's edge and
//     TAB_GAP from the minimized Notebook's tab (freeBeside);
//   - each is headed "Your note · verse 5" (RP-20), and its heading sits level
//     with the first word it was made on;
//   - shown in full where it can be NOTE_LEAST wide (C9's 230 of free space),
//     and as its glyph in a circle where it can't, whatever the reader's
//     setting, and not at all where even a circle has no room;
//   - a note in full shows its heading and at most three lines until it is
//     hovered, focused or opened (BVJ, 2026-10-13), and one that would run
//     into the note below is cut off sooner, where that note begins;
//   - circles sit level with their first word too, and go side by side only
//     where two would overlap, while the row has room; past that, they stack;
//   - a note opened from its circle opens above or below, whichever keeps its
//     words clear and fits the window;
//   - a bookmark's mark and a highlight's flag stay in their lanes on the
//     text's left wherever the notes go (Q120: they are on the text);
//   - while the Notebook is the Read page's right pane (BVJ, 2026-11-29),
//     the margin right of the text is the Notebook's, so the notes are
//     circles in the left pane, nearest the text, the lanes going out from
//     them (paneIcons), and a circle's note opens over that pane
//     (panePopover).

import { EDGE, FIRST_PAINT, GAP, TAB_EDGE, TAB_GAP, TAB_WIDTH } from "./desk-margin.mjs";

export { EDGE };

/** Gap between the text and what the margin holds: --space-5, the panel's GAP. */
export const NOTE_GAP = GAP;
/**
 * A note's width where the margin holds it: --col-margin less --space-5
 * (296px), the width the glossary's "Where it appears," an article's
 * footnotes and the footnote that opens in the margin take, so one width
 * holds across all of them. Where the window holds less, a note narrows.
 */
export const NOTE_WIDTH = FIRST_PAINT.col.margin - NOTE_GAP;
/** Free space beside the text a note in full needs (audit C9). */
export const FULL_ROOM = 230;
/** The narrowest a note in full gets: FULL_ROOM less the gap and the window's edge. */
export const NOTE_LEAST = FULL_ROOM - NOTE_GAP - EDGE;
/**
 * A circle: a note's glyph alone, as the kit's icon button (kit-icon), so
 * the kit's target in size (--target, 36px; notes-margin.js reads the page's,
 * which a touch screen makes 44). Side by side, circles keep --space-1 apart.
 */
export const CIRCLE = 36;
export const CIRCLE_GAP = 4;
/** Below this there is no margin at all: the notes stay in the panel. */
export const CIRCLE_ROOM = NOTE_GAP + CIRCLE + EDGE;
/**
 * What the minimized Notebook's tab takes from the margin: the tab, its gap
 * from the window's edge, and the TAB_GAP a note keeps from it, less the EDGE
 * a note keeps from the window's edge anyway.
 */
export const TAB_ROOM = TAB_EDGE + TAB_WIDTH + TAB_GAP - EDGE;
/** Space between stacked notes in full (--space-1). */
export const STACK_GAP = 4;
/**
 * The most lines a note in full shows before it is hovered, focused or
 * opened, even with nothing below it (BVJ, 2026-10-13). Until then a long
 * note ran on down the margin unless another note stopped it.
 */
export const NOTE_LINES = 3;
/**
 * A bookmark's mark (a trial, BVJ 2026-10-07): its glyph in red, not in a
 * circle, level with the verse, MARK_GAP left of the text. A second mark on
 * the same line, or a highlight's flag there, takes the next lane out, by
 * BOOKMARK_LANE. The marks kept this gap when the notes sat on the left too.
 */
export const MARK_GAP = GAP;
export const BOOKMARK_MARK = 14;
export const BOOKMARK_LANE = BOOKMARK_MARK + 6;

/**
 * The left pane of the Read page's three panes (BVJ, 2026-11-29: "only user
 * notes and bookmarks icons in the left pane"), which is the text's own
 * margin and moves with it: the reader's notes as circles nearest the text,
 * their right edge PANE_NOTE_GAP from it, one under another, and outward from
 * them the bookmarks' marks and the highlights' flags in their lanes, the
 * first lane's right edge PANE_LANE_GAP left of the circles. The gap is less
 * than the margin's NOTE_GAP so the circles clear the text's draggable edge
 * (widths.js, TEXT_HANDLE) and the pane still holds its icons at an 1100px
 * window. PANE_ICONS is how far a circle and the first lane reach left of the
 * text, and with PANE_EDGE kept from the window's edge it is the narrowest
 * the pane folds to ("only wide enough to show the bookmark icon and note
 * icon"): KEEP_LEFT (desk-margin.mjs) restates it from the column's box,
 * whose text starts half its padding in; test/desk-margin.test.js holds the
 * two together.
 */
export const PANE_NOTE_GAP = 18;
export const PANE_LANE_GAP = 6;
export const PANE_ICONS = PANE_NOTE_GAP + CIRCLE + PANE_LANE_GAP + BOOKMARK_MARK;
export const PANE_EDGE = 12;
/** How far a note opened from its circle keeps from the circles. */
export const PANE_POP_GAP = 8;
/**
 * The narrowest a note opened over the left pane gets: a footnote's least in
 * the margin (FOOTNOTE_LEAST, margin-footnote.js, which shared code keeps to
 * itself; test/desk-notes.test.js holds the two together).
 */
export const PANE_POP_LEAST = 240;

/**
 * Where the left pane's icons go, in window px, from the text's left edge
 * (`textLeft`): the circles' left edge, and `laneLeft(lane, width)`, the left
 * edge of a mark `width` wide in a lane, BOOKMARK_LANE further out each lane.
 * A lane that would leave the window stays `least` inside its edge, over the
 * lane within it: the pane keeps room for one lane (KEEP_LEFT), so only a
 * second mark on one line, in the narrowest windows, comes to that.
 *
 * @param {{ textLeft: number, size?: number, least?: number }} m `size` is a
 *   circle's, where the page's differs
 * @returns {{ circleLeft: number, laneLeft: (lane: number, width?: number) => number }}
 */
export function paneIcons({ textLeft, size = CIRCLE, least = 2 }) {
  const circleLeft = textLeft - PANE_NOTE_GAP - size;
  const laneRight = circleLeft - PANE_LANE_GAP;
  return {
    circleLeft,
    laneLeft: (lane, width = BOOKMARK_MARK) => Math.max(least, laneRight - width - lane * BOOKMARK_LANE),
  };
}

/**
 * Where a note opened from its circle in the left pane lies: over the left
 * pane, its right edge PANE_POP_GAP left of the circles, as wide as a note in
 * the margin (NOTE_WIDTH) where the pane holds that, narrower down to
 * PANE_POP_LEAST; where the pane holds less, over the right pane, the
 * Notebook's, just where a footnote opens there: NOTE_GAP right of the text
 * (`textRight`), NOTE_WIDTH wide, less what the window's edge takes
 * (marginSpot, margin-footnote.js). Either way it lies beside the text, not
 * on it, so its top is level with the circle's, kept inside the window. All
 * in viewport px.
 *
 * @param {{ circleLeft: number, circleTop: number, height: number,
 *   textRight: number, viewport: number, viewTop?: number, viewBottom: number,
 *   pad?: number }} m
 * @returns {{ side: "left" | "right", left: number, width: number, top: number }}
 */
export function panePopover({ circleLeft, circleTop, height, textRight, viewport, viewTop = 0, viewBottom, pad = 8 }) {
  const top = Math.max(viewTop + pad, Math.min(circleTop, viewBottom - pad - height));
  const right = circleLeft - PANE_POP_GAP;
  const onLeft = Math.min(NOTE_WIDTH, right - EDGE);
  if (onLeft >= PANE_POP_LEAST) return { side: "left", left: right - onLeft, width: onLeft, top };
  const left = textRight + NOTE_GAP;
  return { side: "right", left, width: Math.max(0, Math.min(NOTE_WIDTH, viewport - EDGE - left)), top };
}

/**
 * The free space right of the text, in px: from its right edge to the
 * window's, less what the minimized Notebook's tab takes there (`tab`), so
 * a note keeps TAB_GAP from the tab as it keeps EDGE from the window's edge.
 *
 * @param {{ right: number, viewport: number, tab?: boolean }} m `right` is
 *   the text's right edge and `viewport` the page's width, in window px
 */
export function freeBeside({ right, viewport, tab = false }) {
  return Math.max(0, viewport - right - (tab ? TAB_ROOM : 0));
}

/**
 * How the margin shows notes: "full", "circles", or "none" when even a circle
 * has no room. `free` is the space beside the text (freeBeside), and
 * `circle` a circle's size where the page's differs.
 */
export function marginMode(free, { circle = CIRCLE } = {}) {
  if (free >= FULL_ROOM) return "full";
  if (free >= NOTE_GAP + circle + EDGE) return "circles";
  return "none";
}

/** The width a note in full takes, given the free space beside the text. */
export function noteWidth(free) {
  return Math.max(0, Math.min(NOTE_WIDTH, free - NOTE_GAP - EDGE));
}

/**
 * Notes in full, top to bottom. Each item gives the top of its first word's
 * line (`top`) and that line's height (`lineHeight`); the note's own line
 * height (`noteLine`); and its height when shown whole (`height`). A note
 * with a heading also gives `head`, what stands above its words (its top
 * padding and its heading), `tail`, what follows them when it is whole (its
 * bottom padding), and `first`, the height that is set level with the word's
 * line (its heading's line, with the padding above and below it); without
 * them a note is its words alone. Returns, in the same order, each note's
 * `y` (the top of its box), and `cut` with the `maxHeight` it is cut to: its
 * heading and `maxLines` lines at most, and sooner where it would run into
 * the note below, but never less than its heading and one line.
 *
 * A note whose word shares a line with the note above starts below that
 * note's heading and first line, so two notes on one line never overlap.
 */
export function layoutFull(items, { gap = STACK_GAP, maxLines = NOTE_LINES } = {}) {
  const sorted = [...items].sort((a, b) => a.top - b.top);
  const placed = [];
  let floor = -Infinity;
  for (const it of sorted) {
    let y = naturalY(it);
    if (y < floor) y = floor;
    const most = (it.head ?? 0) + maxLines * it.noteLine + (it.tail ?? 0);
    placed.push({ id: it.id, y, height: it.height, least: leastOf(it), most });
    floor = y + leastOf(it) + gap;
  }
  return placed.map((p, i) => {
    const next = placed[i + 1];
    const room = Math.min(next ? next.y - p.y - gap : Infinity, p.most);
    const cut = p.height > room + 0.5;
    return { id: p.id, y: p.y, cut, maxHeight: cut ? Math.max(room, p.least) : null };
  });
}

/** Where an item's box starts with nothing above it: its first line level with its word's. */
const naturalY = (it) => it.top + (it.lineHeight - (it.first ?? it.noteLine)) / 2;
/** The least of an item that shows: its heading and one line. */
const leastOf = (it) => (it.head ?? 0) + it.noteLine;

/** How many notes one stack shows before the rest fold into "N more notes" (GF8b-6). */
export const STACK_MAX = 5;

/**
 * The words on a "more notes" control: "3 more notes", "1 more note".
 * @param {number} n
 */
export function moreNotesText(n) {
  return `${n} more ${n === 1 ? "note" : "notes"}`;
}

/**
 * The name a screen reader hears on that control: "3 more notes on John 3:16",
 * or "from John 3:16" when the folded notes sit on more than one verse.
 * `ref` is the first folded note's reference.
 */
export function moreNotesName(n, ref, sameVerse = true) {
  return `${moreNotesText(n)} ${sameVerse ? "on" : "from"} ${ref}`;
}

/**
 * layoutFull for a margin that must not run on without end (GF8b-6, BVJ
 * 2026-11-10). A stack is a run of notes each pushed below the last by
 * sharing its line. Past `maxStack` notes in one stack, or where a note would
 * start below `bottom` (the text column's foot, same coordinates as `top`),
 * the rest are not drawn; one control stands in for them, level with the
 * stack's end, and opens This verse. Each item also gives its `verse`, and
 * may give `key`, which says which verse of which chapter it is (the verse
 * alone where it doesn't). The control is `moreHeight` tall (one `noteLine`
 * where that isn't given).
 *
 * Returns `shown`, layoutFull's answer for the notes drawn and the controls
 * (a control's id is `more:<n>`), and `more`, one entry per control: its
 * `id`, the folded note ids, their `count`, the first one's `verse` and
 * whether they all `sameVerse`.
 */
export function layoutCapped(items, { gap = STACK_GAP, maxLines = NOTE_LINES, maxStack = STACK_MAX, bottom = Infinity, moreHeight = null } = {}) {
  const sorted = [...items].sort((a, b) => a.top - b.top);
  const kept = [];
  const more = [];
  let floor = -Infinity;
  let run = 0; // notes shown in this stack
  let folding = null; // the control being filled, once this stack has overflowed
  let pastFold = null; // the control for notes past the text's foot
  for (const it of sorted) {
    const natural = naturalY(it);
    const pushed = natural < floor;
    if (!pushed) {
      run = 0;
      folding = null;
    }
    const y = pushed ? floor : natural;
    const past = y + leastOf(it) > bottom;
    if (folding || run >= maxStack || past) {
      // Notes past the text's foot all join the one control there, whichever stack they began.
      if (past && !folding && pastFold) folding = pastFold;
      if (!folding) {
        const tall = moreHeight ?? it.noteLine;
        folding = { id: `more:${more.length}`, top: it.top, lineHeight: it.lineHeight, tall, ids: [], verses: [], keys: [] };
        more.push(folding);
      }
      if (past) pastFold = folding;
      folding.ids.push(it.id);
      folding.verses.push(it.verse);
      folding.keys.push(it.key ?? it.verse);
      continue;
    }
    kept.push(it);
    run++;
    floor = y + leastOf(it) + gap;
  }
  const controls = more.map((m) => ({
    id: m.id,
    top: m.top,
    lineHeight: m.lineHeight,
    noteLine: m.tall,
    height: m.tall,
  }));
  const shown = layoutFull([...kept, ...controls], { gap, maxLines });
  return {
    shown,
    more: more.map((m) => ({
      id: m.id,
      ids: m.ids,
      count: m.ids.length,
      verse: m.verses[0],
      sameVerse: m.keys.every((k) => k === m.keys[0]),
    })),
  };
}

/**
 * Circles, top to bottom. Each item gives its first word's line `top` and
 * `lineHeight`. `perRow` is how many circles fit side by side. Returns each
 * circle's `y` and its `slot` counted from the text outward (0 is nearest the
 * text), in reading order: right of the text, the first sits nearest it.
 */
export function layoutCircles(items, { perRow = 1, size = CIRCLE, gap = CIRCLE_GAP } = {}) {
  const sorted = [...items].sort((a, b) => a.top - b.top);
  const rows = [];
  for (const it of sorted) {
    const want = it.top + (it.lineHeight - size) / 2;
    const row = rows[rows.length - 1];
    if (!row || want >= row.y + size + 2) rows.push({ y: want, ids: [it.id] });
    else if (row.ids.length < Math.max(1, perRow)) row.ids.push(it.id);
    else rows.push({ y: row.y + size + gap, ids: [it.id] });
  }
  const out = [];
  for (const row of rows) row.ids.forEach((id, slot) => out.push({ id, y: row.y, slot }));
  return out;
}

/** How many circles fit side by side in a margin `free` wide (freeBeside). */
export function circlesPerRow(free, { size = CIRCLE, gap = CIRCLE_GAP } = {}) {
  return Math.max(1, Math.floor((free - NOTE_GAP - EDGE + gap) / (size + gap)));
}

/**
 * Where a note opened from its circle goes: below the circle when that keeps
 * its words clear and fits the window, otherwise above, otherwise whichever
 * side has more room. All in viewport px. `words` is the top and bottom of
 * the text the note hangs on.
 *
 * @returns {{ side: "below" | "above", top: number }}
 */
export function popoverPlace({ circleTop, size = CIRCLE, words, height, viewTop = 0, viewBottom, pad = 8 }) {
  const below = Math.max(circleTop + size + pad, words.bottom + 6);
  const above = Math.min(circleTop - pad, words.top - 6) - height;
  const roomBelow = viewBottom - pad - (below + height);
  const roomAbove = above - (viewTop + pad);
  if (roomBelow >= 0) return { side: "below", top: below };
  if (roomAbove >= 0) return { side: "above", top: above };
  return roomBelow >= roomAbove ? { side: "below", top: below } : { side: "above", top: above };
}

/**
 * A quotation short enough to read before every note: the first `words`
 * words, then "…" when there were more.
 */
export function shortQuote(text, words = 10) {
  const all = String(text ?? "").trim().split(/\s+/).filter(Boolean);
  if (all.length <= words) return all.join(" ");
  return all.slice(0, words).join(" ") + "…";
}

/**
 * What a screen reader hears before a note's own words (BVJ, 2026-10-07):
 * "Your note on ‘nothing is now a verdict,’ Romans 8:1: " (the reader's own,
 * as the heading says, since Featherboa's Phase 5; "My note" before). The
 * comma goes inside the closing quote, the American way (BA136): it takes the
 * place of a period that ends the quoted words, and a question mark, an
 * exclamation point, a closing quotation mark or a dash keeps its place and
 * takes no comma. A note on whole verses, with no quote, names only the
 * reference.
 */
export function noteOpening(record, ref) {
  const q = record?.quote?.exact ? shortQuote(record.quote.exact).replace(/[.,;:]+$/, "") : "";
  if (!q) return `Your note on ${ref}: `;
  return /[?!”’—–-]$/.test(q) ? `Your note on ‘${q}’ ${ref}: ` : `Your note on ‘${q},’ ${ref}: `;
}

/**
 * The heading over a note in the margin (RP-20): "Your note · verse 5", or
 * "Your note · verses 5–7" (an en dash) for a range; "Your note" alone for one
 * on no verse. The verse alone, since the note sits beside its chapter's line.
 */
export function noteHeading(record) {
  const verse = record?.verse;
  if (!Number.isInteger(verse)) return "Your note";
  const end = record.endVerse;
  return Number.isInteger(end) && end > verse ? `Your note · verses ${verse}–${end}` : `Your note · verse ${verse}`;
}

/** Each marker as a reader names it (the apps' words). */
export const MARKER_NAMES = Object.freeze({
  note: "Note",
  emphasis: "Emphasis",
  question: "Question",
  heart: "Heart",
  lightbulb: "Lightbulb",
  flame: "Flame",
});

/**
 * A marker's name for a record of any origin: a marker this code doesn't
 * know (a newer schema's, or a hostile one such as "constructor", SEC Q2 and
 * SEC3-5) reads as the plain note's, never as something off the prototype.
 */
export function markerName(marker) {
  return typeof marker === "string" && Object.hasOwn(MARKER_NAMES, marker) ? MARKER_NAMES[marker] : MARKER_NAMES.note;
}

/**
 * Whether a note's heading leads with its marker's glyph (RP-20, "with
 * their marker's dot"): every marker but the plain note's, which "Your note"
 * already names. One this code doesn't know reads as the plain note.
 */
export function headingMarker(marker) {
  return markerName(marker) !== MARKER_NAMES.note;
}
