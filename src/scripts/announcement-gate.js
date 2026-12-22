// src/scripts/announcement-gate.js
//
// When the site's announcement popover may open. Layout.astro renders one
// announcement at a time (a launch's window, LaunchPopover, while
// src/lib/launch.mjs holds its words; AppsLaunchPopover and WelcomePopover
// are retired ones kept for reuse), and every one of them inherits these
// rules, whatever it is about:
//
//   - never on a session's first pageview (lit_pv). A modal on a
//     search-landing page is what Google's intrusive-interstitial penalty
//     targets (FIXLIST O3)
//   - never on a link shared into scripture: a verse (#v16), a range
//     (#v16-17), part of a verse (#john-8-p9), a Read View verse
//     (#john-3-v16)
//   - never on the pages BVJ named (2026-12-03; SUPPRESSED_PATHS): /whats-new,
//     /support, /contact and /app-support with their thanks pages,
//     /unsubscribe, /help (Study's help page when BVJ named them), Study's
//     pages (/study and its places' own addresses: /notebook, which forwards to the
//     Notebook's place, /sheets, and /collections; E73, 2026-11-10, and
//     Featherboa's Phases 9c and 10), which people open in the middle of a
//     task, the account pages (/account, /account/connect, /delete-account;
//     step 4h, 2026-11-25: it came up over a device list in the middle of a
//     removal). All settings (/settings) was on it until it retired (Q492).
//     /apps, /privacy, and /terms were on this list until
//     BVJ took them off (2026-12-03)
//   - never over scripture: a chapter or an intro, or Read View. A reader
//     who chose a passage came to read it (audit F5). /study counts too,
//     since its panes hold the text (STUDY-DESK.md, D9), and so does
//     /sheets/, which shows a shared sheet's passages (Featherboa: "Nothing
//     appears over scripture unless the reader asked for it"). An
//     announcement can opt out with { overScripture: true }
//
// Home counted as scripture for its John 1:1–5 until the passage left
// (Q460). Since then it is a page like any other: an announcement may open
// there, though never when Home is where a visit lands, which the first
// rule already says (BVJ, 2026-12-03).
//
// What is particular to one announcement (the app popover's shared dismissal
// with the Android banner, say) is passed in as `skip`, so nothing about one
// announcement is written into the slot itself.

const SUPPRESSED_PATHS = /^\/(whats-new|support|contact|contact\/thanks|app-support|app-support\/thanks|unsubscribe|delete-account|account|account\/connect|help|study|notebook|sheets|collections)\/?$/;
const VERSE_LINK = /^#(?:v\d+(?:-\d+)?|[0-9a-z]+-\d+-[pv]\d+)$/;
const SCRIPTURE_SURFACES = ".scripture-layout--scripture, .scripture-layout--intro, .rm-page, [data-desk-page], [data-sheet-page]";

/** Counts this pageview and returns the session's total so far. */
export function countPageview() {
  try {
    const n = (parseInt(sessionStorage.getItem("lit_pv") || "0", 10) || 0) + 1;
    sessionStorage.setItem("lit_pv", String(n));
    return n;
  } catch (_) {
    return 1; // storage unavailable: treat it as a first pageview
  }
}

export function hasCookie(name) {
  return document.cookie.split("; ").some((c) => c.startsWith(name + "="));
}

export const isVerseDeepLink = (hash = location.hash) => VERSE_LINK.test(hash);
export const isOverScripture = (root = document) => !!root.querySelector(SCRIPTURE_SURFACES);

// iOS, iPadOS or Android, by the device's OS, or by a touch screen where a
// tablet's browser passes for a computer's (app-platform.mjs). It lives in
// src/lib/ now, since the Study Desk's gate reads it too.
export { isAppPlatform } from "../lib/app-platform.mjs";

/**
 * Whether the announcement may open on this pageview. Counts the pageview
 * either way, so call it once per page.
 *
 * @param {object} options
 * @param {string} options.cookie  the announcement's own dismissal cookie
 * @param {boolean} [options.overScripture]  allow it over scripture
 * @param {() => boolean} [options.skip]  the announcement's own rules
 */
export function shouldAnnounce({ cookie, overScripture = false, skip = null } = {}) {
  const pageviews = countPageview();
  if (cookie && hasCookie(cookie)) return false;
  if (pageviews < 2) return false;
  if (isVerseDeepLink()) return false;
  if (SUPPRESSED_PATHS.test(location.pathname)) return false;
  if (!overScripture && isOverScripture()) return false;
  if (skip && skip()) return false;
  return true;
}
