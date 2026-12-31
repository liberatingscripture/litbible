// src/lib/desk-start.mjs
//
// The Notebook's start, retired (BVJ, 2026-11-29). On a chapter's page the
// Notebook is the right pane of the Read page's three panes, always open,
// with no close or minimize (desk-margin.mjs), so there is no start to
// choose or to remember. Until then it started open and minimized, then as
// the reader left it (lit-desk-panel "closed", lit-desk-min "0"), or as All
// settings fixed it (lit-desk-start: Open, Minimized, As I left it, or
// Closed; BVJ, 2026-10-13). Nothing reads or writes those keys now:
// desk/note-settings.js removes them as the desk starts (`forgetStart`), and
// /privacy says so in one line, which goes when this file does (queue Q294
// in SITE-FEATHERBOA-BUILD.md; BVJ, 2026-12-15). Where the window can't hold the panes the
// Notebook floats and starts folded to its tab, and that is remembered
// nowhere either.
//
// The Display tray's "Show the Notebook" left the tray in Featherboa's
// Phase 4 (DI-16), and note-settings.js removes its key, lit-desk-show, the
// same way.

export const START_KEY = "lit-desk-start";
export const OPEN_KEY = "lit-desk-panel";
export const MIN_KEY = "lit-desk-min";

/** The keys the retired start kept, which a reader's browser may still hold. */
export const RETIRED_START_KEYS = [START_KEY, OPEN_KEY, MIN_KEY];

/**
 * Remove the retired start's keys. `remove` is localStorage's removeItem (a
 * key → void function); where storage refuses, the keys stay, harmlessly,
 * since nothing reads them.
 */
export function forgetStart(remove) {
  for (const key of RETIRED_START_KEYS) {
    try { remove(key); } catch (_) {}
  }
}
