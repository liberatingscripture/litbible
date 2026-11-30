// src/scripts/desk/whats-new.js
//
// The line about what changed in the reader's verses (STUDY-DESK.md B3,
// phase 2a), which the Notebook panel's Notes tab and Study's sidebar show
// (`panelLine`) when a publish touched a note, highlight, bookmark, or
// pinned footnote since the reader last looked, linking to the Notebook's
// place with “Changed since you marked it” open (NB-16). The list itself is
// the Notebook's (notebook-list.js, Featherboa's Phase 10), which also moves
// the “last looked” day on; the notebook page's section that did both until
// then is gone.
//
// The rules (which changes touch which marks) are src/lib/desk-whats-new.mjs;
// how they are presented is src/lib/desk-whats-new-view.mjs. This only reads
// the notebook's meta and the feed: it writes nothing.

import { whatsNewForYou, whatsNewLine } from "../../lib/desk-whats-new.mjs";
import { SEEN_KEY, hasVerseMarks, seenMark } from "../../lib/desk-whats-new-view.mjs";
import { loadReleaseNotes } from "./release-feed.js";

/** Where the changes are, for the panel's line: the Notebook's place, its
 *  "Changed since you marked it" open (`notebookAnchor`, Phase 10). */
export const WHATS_NEW_HREF = "/study/?notebook#whats-new";

/** The saved "last looked" value as it is stored ("2026-10-26+3"), or null. */
async function lastLooked(store) {
  try {
    const value = await store.getMeta?.(SEEN_KEY);
    return seenMark(value) ? value : null;
  } catch (_) {
    return null;
  }
}

/**
 * The line for the Notebook panel, or null for nothing to say: no mark on a
 * verse (the feed isn't even fetched then), the feed out of reach, or nothing
 * in the reader's verses since they last looked. Before a first look there is
 * no "since", so it counts everything and doesn't say "since your last
 * visit".
 *
 * @param {object} store the desk's store (only getMeta is used)
 * @param {object[]} records the notebook
 * @returns {Promise<{ text: string, href: string } | null>}
 */
export async function panelLine(store, records) {
  if (!hasVerseMarks(records)) return null;
  const entries = await loadReleaseNotes();
  if (!entries) return null;
  const seen = await lastLooked(store);
  const text = whatsNewLine(whatsNewForYou(entries, records, { since: seen }), { sinceVisit: seen !== null });
  return text ? { text, href: WHATS_NEW_HREF } : null;
}
