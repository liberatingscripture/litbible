// src/lib/app-platform.mjs
//
// Whether this device is one the LIT apps serve: iOS, iPadOS or Android,
// told apart by the OS rather than the screen width. The one copy of the
// test, read by "Make an image" and the app announcement (both through
// announcement-gate.js, which re-exports it) and by the Study Desk's gate,
// which keeps the desk to computers (STUDY-DESK.md, ground rule 1).
//
// Layout.astro's pre-paint script can't import, so it is handed
// APP_PLATFORM_UA.source through define:vars and repeats the test below.
// Change both together.

export const APP_PLATFORM_UA = /iPhone|iPad|iPod|Android/i;

/**
 * The apps' pages in the two stores, as /apps links them (its section data,
 * src/content/apps-sections/, which the LSC site mirrors, so it isn't read
 * from here): Study's sentence for a phone or tablet links both (study.astro;
 * SITE-FEATHERBOA.md, "Small screens"). test/featherboa-small-screens.test.js
 * holds them to /apps' own.
 */
export const APP_STORE_HREF = "https://apps.apple.com/app/id6772577879";
export const GOOGLE_PLAY_HREF = "https://play.google.com/store/apps/details?id=com.litbible.app&pcampaignid=web_share";

/**
 * What Study says on a phone or tablet, where it isn't (SITE-FEATHERBOA.md,
 * "Small screens"; SM-02, SM-03, approved as BP-15): /study's page, and the
 * account page where it says where the notebook can be opened (SM-09). Once
 * the apps sync, it adds “and, once you sign in, the notebook you keep here”
 * (SM-04).
 */
export const SMALL_SCREEN_LINE =
  "Study is made for a computer. On a phone or tablet, the free LIT Bible app keeps your notes, highlights, and bookmarks.";

// What /study and /sheets say instead on a computer where Study couldn't
// start: its code failed, or the browser refuses the site's storage
// (desk-frame.js, DOWN_ATTR; BVJ, 2026-12-01, Q388).
export const CANT_START_LINE =
  "Study couldn’t start in this browser. Reload the page, or check that this site may keep data.";

/**
 * iOS, iPadOS or Android. Two kinds of tablet pass for a computer in their
 * user agent, so a touch screen decides them: iPadOS Safari reports a Mac,
 * and Chrome and Firefox on an Android tablet in desktop site mode report
 * Linux with no "Android" (BA26). So a Mac or a Linux machine with a touch
 * screen counts as one, except a Chromebook ("CrOS"), which is a computer.
 * A browser that says it is mobile (`userAgentData.mobile`) counts too.
 */
export function isAppPlatform(nav = navigator) {
  const ua = nav.userAgent || "";
  if (APP_PLATFORM_UA.test(ua) || nav.userAgentData?.mobile === true) return true;
  return nav.maxTouchPoints > 1 && (/Macintosh/.test(ua) || (/Linux/.test(ua) && !/CrOS/.test(ua)));
}
