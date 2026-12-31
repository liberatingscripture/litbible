// test/helpers/leave-page.mjs
//
// Leaving a Study page, for the tests that open /study more than once in one
// process. A browser drops a page's waiting timers when the page is left; here
// an earlier copy of the page keeps its own, and one of them writes to the
// storage the next page opens from: Continue reading, saved
// LAST_READ_WAIT_MS after a LIT tab moves (desk-last-read.js). Run out after
// `localStorage.clear()` and before the next page read its storage, it opened
// that page where the test before had left off (Luke 5 for Matthew 1).
//
// Import it after browser-env.mjs and before the page. Call `leavePage()`
// before a test clears storage, and before it opens the page again.

import { window } from "./browser-env.mjs";

export const { LAST_READ_WAIT_MS } = await import("../../src/scripts/desk/desk-last-read.js");

const saves = new Set();
const setTimer = window.setTimeout.bind(window);
window.setTimeout = (fn, ms, ...args) => {
  const id = setTimer(fn, ms, ...args);
  if (ms === LAST_READ_WAIT_MS) saves.add(id);
  return id;
};

/** Drops the Continue reading saves still waiting, as leaving the page does. */
export function leavePage() {
  for (const id of saves) window.clearTimeout(id);
  saves.clear();
}
