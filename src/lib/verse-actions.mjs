// src/lib/verse-actions.mjs
//
// The verse menu's and the selection panel's actions: their order, words, and
// icons, the one list both panels build from (chapter-tools.js, through
// `verseActions` in panel-pieces.js) and Study fills by key (desk/actions.js
// answers `lit:panel-actions` with `action(key, …)` and `place(key, …)`).
// Featherboa's "Beside scripture" (SITE-FEATHERBOA.md; BS-01 to BS-09): four
// across the top, each doing its usual thing in one press and then showing its
// choices beneath; then the rows, Show in Notebook last. The selection panel
// has the same actions under the same names, in the same order (BS-09).
//
// Pure, with no DOM and no imports, so shared reader code imports it (it never
// imports Study's code) and a test holds both panels to it.

/**
 * Across the top, icon and word. A `study` action is Study's and shows only
 * once Study answers the panel, so without Study the row is Copy alone (the
 * record: "the top row would be Copy alone").
 */
export const TOP_ACTIONS = Object.freeze([
  Object.freeze({ key: "highlight", label: "Highlight", icon: "highlight", study: true }),
  Object.freeze({ key: "note", label: "Note", icon: "note", study: true }),
  Object.freeze({ key: "bookmark", label: "Bookmark", icon: "bookmark", study: true }),
  Object.freeze({ key: "copy", label: "Copy", icon: "copy", study: false }),
]);

/** The rows under them, in order; a `study` row is a place Study fills. */
export const ROW_ACTIONS = Object.freeze([
  Object.freeze({ key: "sheet", label: "Add to sheet…", icon: "sheet", study: true }),
  Object.freeze({ key: "collection", label: "Add to collection…", icon: "collection", study: true }),
  Object.freeze({ key: "share", label: "Share…", icon: "share", study: false }),
  Object.freeze({ key: "notebook", label: "Show in Notebook", icon: "notebook", study: true }),
]);

/** Copy's choices, shown once its press has copied the text (E39's three copies). */
export const COPY_CHOICES = Object.freeze([
  Object.freeze({ key: "link", label: "Copy link" }),
  Object.freeze({ key: "footnotes", label: "Copy with footnotes" }),
]);

/** Under Copy's choices, for a single verse set in parts. */
export const PARTS_LABEL = "Or copy one part";

/**
 * What Share… holds. Share text… only where the browser has a share sheet;
 * Print is Study's (its three, `partChoices` in desk-print-part.mjs), a step
 * that its choices take the place of, as Share image…'s questions do (E111).
 */
export const SHARE_ITEMS = Object.freeze([
  Object.freeze({ key: "text", label: "Share text…" }),
  Object.freeze({ key: "image", label: "Share image…" }),
  Object.freeze({ key: "print", label: "Print…", study: true }),
]);

/**
 * Where Study is off (a phone, a tablet, or a computer without its preview),
 * a finger's panel holds five actions, flat (SITE-FEATHERBOA.md, "The
 * phone," "Beside the text"; BS-10, PH-16 to PH-20): Copy, Copy link, Share
 * text…, and Share image… across (`across`), two by two with an icon beside
 * each word, then Copy with footnotes the panel's width, its word alone. No
 * Print, which is Study's, and no Share… group: a phone's own
 * share sheet prints. Keys and icons only, since the words are the lists'
 * (labelOf), one name per action everywhere; `copy` is Copy, which copies
 * the text.
 */
export const FLAT_ACTIONS = Object.freeze([
  Object.freeze({ key: "copy", icon: "copy", across: true }),
  Object.freeze({ key: "link", icon: "link", across: true }),
  Object.freeze({ key: "text", icon: "share", across: true }),
  Object.freeze({ key: "image", icon: "image", across: true }),
  Object.freeze({ key: "footnotes", icon: null, across: false }),
]);

// Every key is one action's, across the four lists, so one lookup names any.
const LABELS = new Map(
  [...TOP_ACTIONS, ...ROW_ACTIONS, ...COPY_CHOICES, ...SHARE_ITEMS].map((a) => [a.key, a.label]),
);

/**
 * The label of an action by key (a top action, a row, one of Copy's choices,
 * or an item of Share…: "text" is Share text…); throws on a key none has.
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
 * Either way its top stays `edge` inside the window. Window coordinates.
 *
 * @param {{ before: { top: number, bottom: number }, after: { top: number, bottom: number },
 *   trigger: { top: number, bottom: number } | null, viewport: number,
 *   edge?: number, gap?: number, moved?: boolean }} m
 * @returns {number}
 */
export function panelShift({ before, after, trigger, viewport, edge = 12, gap = 8, moved = false }) {
  const height = after.bottom - after.top;
  const change = height - (before.bottom - before.top);
  let dy = 0;
  if (!moved && trigger && before.bottom <= trigger.top + 1) {
    if (after.top - change >= edge) dy = -change;
    else if (trigger.bottom + gap + height <= viewport - edge) dy = trigger.bottom + gap - after.top;
    else dy = edge - after.top;
  } else {
    const over = after.bottom - (viewport - edge);
    if (over > 0) dy = -over;
  }
  if (after.top + dy < edge) dy = edge - after.top;
  return Math.round(dy);
}
