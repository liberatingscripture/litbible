// src/scripts/desk/desk-lead.js
//
// What Study's LIT tab tells the rest of the page (E28; BVJ, 2026-11-06): a
// bookmark that moves as the reader reads follows the LIT tab the reader last
// moved in, the one the other tabs follow (`leadLit`, desk-study.mjs; run by
// bookmark-follow.js with `page: DESK_PAGE`), and Continue reading offers its
// place back (desk-last-read.js). Each report names its tab, so a follow
// keeps to the tab it reads from: another LIT tab becoming the one followed
// pauses it and asks, never moves it (E153). The opening place, a restore and
// the tour report nothing. Cut from desk-page.js's `start()` (Audit 8,
// LG8-8), which calls `tell()` after each commit.

import { DESK_PAGE } from "../../lib/desk-bookmarks.mjs";
import { findTab, leadLit } from "../../lib/desk-study.mjs";
import { parsePassage } from "../../lib/desk-passage.mjs";
import { initBookmarkFollow } from "./bookmark-follow.js";
import { showPausedBar } from "./bookmark-stop.js";
import { createDeskLastRead } from "./desk-last-read.js";

/**
 * @param {{ store: object | null, ctx: () => object, drafts: object,
 *   getPlace: () => object, frozen: () => boolean }} options
 *   `getPlace` is Scripture's place as it stands (desk-study.mjs); `frozen` is
 *   true while a tour has the panes, which aren't the reader's reading.
 * @returns {{ tell: () => void, position: () => (object | null) }}
 */
export function createLeadReporter({ store, ctx, drafts, getPlace, frozen }) {
  // The LIT tab the others follow, and its place in last-read's shape; null
  // with no LIT tab, or one that hasn't said where it is.
  const lead = () => leadLit(getPlace());
  const placeOf = (tab) => (tab?.at ? tab.at : null);
  const position = () => {
    const p = parsePassage(placeOf(lead()));
    return p ? { book: p.bookKey, chapter: p.chapter, verse: p.verse ?? null, view: "desk" } : null;
  };
  const panes = {
    leading: () => lead()?.id ?? null,
    open: (id) => findTab(getPlace(), id)?.tab.kind === "lit",
  };
  const follower = initBookmarkFollow({ store, ctx, tell: showPausedBar, page: DESK_PAGE, place: position, panes });
  // What the follower was last told: nothing at load, since the place the
  // tabs open at isn't reading (and a chapter alone would mean verse 1).
  let toldLead = lead()?.id ?? null;
  let toldAt = placeOf(lead());
  // Reading in the followed LIT tab is what Continue reading offers back.
  const lastRead = createDeskLastRead(drafts);

  /** After a commit: report the followed tab's place, or a new tab followed, and which tab it is. */
  function tell() {
    if (frozen()) return;
    const tab = lead();
    const id = tab?.id ?? null;
    const at = placeOf(tab);
    if (id === toldLead && at === toldAt) return;
    toldLead = id;
    toldAt = at;
    if (!at) return;
    lastRead.note(position());
    if (follower) follower.hear(position(), id);
  }

  return { tell, position };
}
