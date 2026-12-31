// Parts put on a sheet from elsewhere, brought into view where the sheet is
// shown (E298; BVJ, 2026-12-08: "bring the place on the sheet where it was
// added into view on the screen"). Study's Search tab asks after its write
// (`askReveal`), and the editor showing that sheet, open already beside the
// search or opened for it, takes the ask once the parts are drawn
// (`takeReveal`; sheet-editor.js's `revealAsked`). An ask is good for a few
// seconds and taken once, so a sheet opened later for another reason never
// jumps. It imports nothing, so the Search tab and the editor share it
// without either importing the other.

/** How long an ask waits for its sheet to be drawn. */
export const REVEAL_WAIT_MS = 5000;

let asked = null; // { sheetId, partIds, until }
const hearers = new Set();

/**
 * Ask that the parts `partIds` of the sheet `sheetId` be brought into view
 * where it is shown. A new ask replaces one not yet taken.
 */
export function askReveal(sheetId, partIds) {
  const ids = (partIds ?? []).filter((id) => typeof id === "string" && id);
  asked = sheetId && ids.length ? { sheetId, partIds: ids, until: Date.now() + REVEAL_WAIT_MS } : null;
  if (asked) for (const fn of [...hearers]) fn();
}

/**
 * The parts asked for on the sheet `sheetId`, taken, once every one is drawn
 * (`drawn(id)`); else null, and the ask kept for a later draw. One past its
 * wait is dropped.
 */
export function takeReveal(sheetId, drawn) {
  if (!asked) return null;
  if (Date.now() > asked.until) {
    asked = null;
    return null;
  }
  if (asked.sheetId !== sheetId || !asked.partIds.every((id) => drawn(id))) return null;
  const { partIds } = asked;
  asked = null;
  return partIds;
}

/** Hear each ask (an editor whose sheet is drawn already); returns the way to stop. */
export function onReveal(fn) {
  hearers.add(fn);
  return () => hearers.delete(fn);
}
