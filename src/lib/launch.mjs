// src/lib/launch.mjs
//
// A launch (SITE-FEATHERBOA.md, "Nothing interrupts the reader": the apps,
// Study's opening, the What's New page itself; BVJ names each) adds three
// things for a set time: its mark spelled out on its header menu ("Study ·
// New"), the front page's band, and the announcement window, kept for
// launches only (src/components/CLAUDE.md, "The announcement popover").
// Featherboa's Phase 14 built all three with no words and no set time (Q4);
// the words and the day are BVJ's, from STUDY-DESK.md's Phase 6 ("The
// announcement"), and go here, in one place.
//
// While LAUNCH is null nothing shows: no window (Layout renders none, since
// the apps' retired, Q479), no band on Home, and no mark in the header. Set,
// it reads:
//
//   {
//     id: "study-opening",     // never reused: it names the window's cookie
//                              // (launchCookie), the mark's news id, and
//                              // the What's New entry the window and the
//                              // mark open (src/lib/whats-new.mjs)
//     until: "2027-03-10",     // the last day any of the three shows, in the
//                              // reader's own time (YYYY-MM-DD)
//     mark: "study",           // the place whose menu spells it out, or none
//     band: { text, href, label },          // the front page's band, or none
//     window: { title, text, href, label }, // the announcement window, or none
//   }
//
// BEFORE IT IS SET: the mark is a news entry, so /privacy must name
// lit-news-seen (src/lib/news.mjs), and a window writes its own cookie, which
// /privacy must name too. test/launch.test.js fails on either until it is so.
// /privacy names both for Study's opening (BVJ, 2026-12-04, Q479), the
// cookie as lit_launch_study-opening, so that launch's id is study-opening
// unless /privacy changes with it.
//
// Pure: no DOM, no storage.

/**
 * @typedef {{ text: string, href: string, label: string }} LaunchBand
 * @typedef {{ title: string, text: string, href: string, label: string }} LaunchWindow
 * @typedef {{ id: string, until: string, mark?: "study" | "learn" | "about" | null, band?: LaunchBand | null, window?: LaunchWindow | null }} Launch
 */

/** The launch: BVJ's words and its set time. None yet.
 *  @type {Launch | null} */
export const LAUNCH = null;

/** The places whose header menus may spell a launch's mark out. */
const MARK_PLACES = Object.freeze(["study", "learn", "about"]);

/** The cookie that says this browser has closed the launch's window. */
export const launchCookie = (launch) => `lit_launch_${launch.id}`;

/** Whether the launch still shows on `day` (YYYY-MM-DD). */
export const launchLive = (launch, day) => Boolean(launch) && typeof launch.until === "string" && launch.until >= day;

/** The launch's mark as an entry of src/lib/news.mjs's list, or none. */
export function launchNews(launch) {
  if (!launch?.mark) return [];
  return [{ id: launch.id, place: launch.mark, launch: true, until: launch.until }];
}

/** What is wrong with a launch: one sentence per problem, none for a good
 *  one (or for none at all). */
export function checkLaunch(launch) {
  if (launch === null) return [];
  if (typeof launch !== "object") return ["a launch is an object, or null"];
  const problems = [];
  if (typeof launch.id !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(launch.id)) {
    problems.push(`${JSON.stringify(launch.id)} is not an id (lowercase letters, digits, and hyphens)`);
  }
  if (typeof launch.until !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(launch.until)) {
    problems.push("until is the last day it shows, written YYYY-MM-DD");
  }
  if (launch.mark !== undefined && launch.mark !== null && !MARK_PLACES.includes(launch.mark)) {
    problems.push(`${JSON.stringify(launch.mark)} is not a place whose menu can carry the mark (${MARK_PLACES.join(", ")})`);
  }
  for (const [part, fields] of [
    ["band", ["text", "href", "label"]],
    ["window", ["title", "text", "href", "label"]],
  ]) {
    const words = launch[part];
    if (words === undefined || words === null) continue;
    for (const field of fields) {
      if (typeof words[field] !== "string" || !words[field].trim()) problems.push(`${part}.${field} has no words`);
    }
  }
  if (!launch.mark && !launch.band && !launch.window) problems.push("a launch shows a mark, a band, or a window");
  const extra = Object.keys(launch).filter((k) => !["id", "until", "mark", "band", "window"].includes(k));
  if (extra.length) problems.push(`${extra.join(", ")} is not part of a launch`);
  return problems;
}
