// src/lib/desk-whats-new-view.mjs
//
// The reader's side of "What's new for you" (STUDY-DESK.md B3), kept pure so
// it can be tested: the day the reader last looked, and whether they have a
// mark a change could touch. The rules for which publishes touch which marks
// are desk-whats-new.mjs's; the panel's line is desk/whats-new.js's, and the
// Notebook's "Changed since you marked it" (NB-16) is desk/notebook-list.js's,
// since the notebook page that listed the publishes went (Featherboa's Phase
// 10).
//
// "Last looked" is kept in the notebook's meta as the date of the newest
// publish in the feed at the time, never the device's clock, and how many
// changes that publish held ("2026-10-26+3", seenValue): a wrong clock can't
// hide news, a publish that lands later the same day as a look still counts
// as new, and so does one the drafter folded into the day already seen (BA92).

import { markVerses, seenMark } from "./desk-whats-new.mjs";

/** The notebook meta key holding the day the reader last looked. */
export const SEEN_KEY = "whatsNewSeen";

export { seenMark };

/** The date of the newest publish in the feed, or null for an empty one. */
export function newestDate(entries) {
  let newest = null;
  for (const entry of Array.isArray(entries) ? entries : []) {
    if (typeof entry?.date === "string" && (newest === null || entry.date > newest)) newest = entry.date;
  }
  return newest;
}

/**
 * What to save as "last looked" after a look at `entries`: the newest date
 * and the number of changes its publish holds ("2026-10-26+3"), or null for an
 * empty feed. Where a day has two entries, the newest (listed first) counts.
 */
export function seenValue(entries) {
  const day = newestDate(entries);
  if (!day) return null;
  const entry = entries.find((e) => e?.date === day);
  return `${day}+${Array.isArray(entry?.changes) ? entry.changes.length : 0}`;
}

/** Whether any record sits on a verse, so a change to verses could matter to it. */
export function hasVerseMarks(records) {
  return (records ?? []).some((r) => markVerses(r) !== null);
}
