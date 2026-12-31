// src/lib/verse-actions.mjs
//
// The verse menu's and the selection panel's actions: their order, words, and
// icons, the one list both panels build from (chapter-tools.js, through
// `verseActions` in panel-pieces.js) and Study fills by key (desk/actions.js
// answers `lit:panel-actions` with `action(key, …)` and `place(key, …)`).
// Featherboa's "Beside scripture" (SITE-FEATHERBOA.md; BS-01 to BS-09), as BVJ
// laid it out at Checkpoint A (Q149): Highlight, Note, Save, and Bookmark on
// the first line (Save since E324, BVJ 2026-12-12), Copy and Share on the second, each doing its usual thing in one
// press and then showing its choices beneath its line (Copy and Share only
// open theirs: Copy text, Copy link, Copy with footnotes, Q170; Share text…,
// Share image…, Print…); then a line, and the rows, Show in Notebook last. The
// selection panel has the same actions under the same names, in the same order
// (BS-09). A finger's panel without Study (a phone's) keeps PH-20: Copy alone
// on its line, then Share text… and Share image… standing on their own.
//
// Pure, with no DOM and no imports, so shared reader code imports it (it never
// imports Study's code) and a test holds both panels to it.

/**
 * The actions over the rows, icon and word, on two lines (`line`; BVJ,
 * Checkpoint A, Q149): Highlight, Note, Save (E324), and Bookmark, then Copy
 * and Share. A
 * `study` action is Study's and shows only once Study answers the panel, so
 * without Study the first line is empty and the second is Copy and Share.
 */
export const TOP_ACTIONS = Object.freeze([
  Object.freeze({ key: "highlight", label: "Highlight", icon: "highlight", study: true, line: 1 }),
  Object.freeze({ key: "note", label: "Note", icon: "note", study: true, line: 1 }),
  Object.freeze({ key: "save", label: "Save", icon: "pin", study: true, line: 1 }),
  Object.freeze({ key: "bookmark", label: "Bookmark", icon: "bookmark", study: true, line: 1 }),
  Object.freeze({ key: "copy", label: "Copy", icon: "copy", study: false, line: 2 }),
  Object.freeze({ key: "share", label: "Share", icon: "share", study: false, line: 2 }),
]);

/**
 * The rows under them, past a line, in order; each a place Study fills. No
 * Add to collection… since E324: Save puts a passage in a collection, saving
 * it to the Notebook too (BVJ, 2026-12-12).
 */
export const ROW_ACTIONS = Object.freeze([
  Object.freeze({ key: "sheet", label: "Add to sheet…", icon: "sheet", study: true }),
  Object.freeze({ key: "notebook", label: "Show in Notebook", icon: "notebook", study: true }),
]);

/**
 * Copy's choices, shown when it is pressed (BVJ, Q170, 2026-11-28): Copy copies
 * nothing itself, it only opens these three, in this order. "copytext" is the
 * key of Copy text, since "text" is Share text…'s; its run is the copies'
 * `text`.
 */
export const COPY_CHOICES = Object.freeze([
  Object.freeze({ key: "copytext", label: "Copy text", run: "text" }),
  Object.freeze({ key: "link", label: "Copy link", run: "link" }),
  Object.freeze({ key: "footnotes", label: "Copy with footnotes", run: "footnotes" }),
]);

/** Under Copy's choices, for a single verse set in parts. */
export const PARTS_LABEL = "Or copy one part";

/**
 * Share's choices, shown when it is pressed (Q149), as Copy's are: Share
 * text… only where the browser has a share sheet; Print is Study's (its
 * three, `partChoices` in desk-print-part.mjs), a step that its choices take
 * the place of, as Share image…'s questions do (E111).
 */
export const SHARE_ITEMS = Object.freeze([
  Object.freeze({ key: "text", label: "Share text…" }),
  Object.freeze({ key: "image", label: "Share image…" }),
  Object.freeze({ key: "print", label: "Print…", study: true }),
]);

// Every key is one action's, across the four lists, so one lookup names any.
const LABELS = new Map(
  [...TOP_ACTIONS, ...ROW_ACTIONS, ...COPY_CHOICES, ...SHARE_ITEMS].map((a) => [a.key, a.label]),
);

/**
 * The label of an action by key (a top action, a row, one of Copy's choices,
 * or one of Share's: "text" is Share text…); throws on a key none has.
 */
export function labelOf(key) {
  const label = LABELS.get(key);
  if (label === undefined) throw new Error(`no verse action "${key}"`);
  return label;
}

/** A top action or a row, by key, or null. */
export function actionOf(key) {
  return [...TOP_ACTIONS, ...ROW_ACTIONS].find((a) => a.key === key) ?? null;
}

/**
 * How far to move a floating panel whose height just changed (a top action's
 * choices shown or put away), in px, negative up. A panel placed above what
 * opened it keeps its foot where it was, so the text it sits above stays
 * clear, and goes below that text where it no longer fits above (as
 * `showPanel` would place it); any other, and one the reader has moved
 * (`moved`), stays put, moved up only as far as the window's foot needs.
 * Either way its top stays `edge` under `ceiling`, the header's foot or the
 * window's own top (`windowRoom`'s top, window-room.js). Window coordinates.
 *
 * @param {{ before: { top: number, bottom: number }, after: { top: number, bottom: number },
 *   trigger: { top: number, bottom: number } | null, viewport: number,
 *   ceiling?: number, edge?: number, gap?: number, moved?: boolean }} m
 * @returns {number}
 */
export function panelShift({ before, after, trigger, viewport, ceiling = 0, edge = 12, gap = 8, moved = false }) {
  const highest = ceiling + edge;
  const height = after.bottom - after.top;
  const change = height - (before.bottom - before.top);
  let dy = 0;
  if (!moved && trigger && before.bottom <= trigger.top + 1) {
    if (after.top - change >= highest) dy = -change;
    else if (trigger.bottom + gap + height <= viewport - edge) dy = trigger.bottom + gap - after.top;
    else dy = highest - after.top;
  } else {
    const over = after.bottom - (viewport - edge);
    if (over > 0) dy = -over;
  }
  if (after.top + dy < highest) dy = highest - after.top;
  return Math.round(dy);
}
