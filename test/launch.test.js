// test/launch.test.js
//
// A launch (src/lib/launch.mjs; SITE-FEATHERBOA.md, "Nothing interrupts the
// reader"; NX-30 to NX-33, FR-15): its mark spelled out on its menu, the
// front page's band, and the announcement window, each for a set time.
// Featherboa's Phase 14 built the three with no words and no set time (Q4):
// the words and the day are BVJ's. These hold the shape a launch takes, what
// must be true before one is set, and the window's rules, driven in
// happy-dom.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resetDom } from "./helpers/browser-env.mjs";
import { LAUNCH, checkLaunch, launchCookie, launchLive, launchNews } from "../src/lib/launch.mjs";
import { checkNews, launchedPlaces } from "../src/lib/news.mjs";
import { PLACES } from "../src/lib/places.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const SAMPLE = {
  id: "study-opening",
  until: "2027-03-10",
  mark: "study",
  band: { text: "Study is open.", href: "/study/", label: "Open Study" },
  window: { title: "Study is open", text: "Notes, sheets, and the Greek beside the LIT.", href: "/study/", label: "Open Study" },
};

test("the launch ships with no words and no set time (Q4), so nothing shows", () => {
  assert.equal(LAUNCH, null);
  assert.deepEqual(checkLaunch(LAUNCH), []);
  assert.deepEqual(launchNews(LAUNCH), []);
  assert.equal(launchLive(LAUNCH, "2027-02-10"), false);
});

test("a launch is an id, a last day, and its mark, band, or window, each in words", () => {
  assert.deepEqual(checkLaunch(SAMPLE), []);
  assert.deepEqual(checkLaunch({ id: "apps", until: "2027-01-31", window: SAMPLE.window }), [], "a window alone");
  assert.deepEqual(
    checkLaunch({ id: "Big News", until: "soon", mark: "read", band: { text: " ", href: "/", label: "Go" }, words: "x" }),
    [
      '"Big News" is not an id (lowercase letters, digits, and hyphens)',
      "until is the last day it shows, written YYYY-MM-DD",
      '"read" is not a place whose menu can carry the mark (study, learn, about)',
      "band.text has no words",
      "words is not part of a launch",
    ],
  );
  assert.deepEqual(checkLaunch({ id: "nothing", until: "2027-01-31" }), ["a launch shows a mark, a band, or a window"]);
});

test("it shows through its last day, in the reader's own day", () => {
  assert.equal(launchLive(SAMPLE, "2027-02-10"), true);
  assert.equal(launchLive(SAMPLE, "2027-03-10"), true, "its last day included");
  assert.equal(launchLive(SAMPLE, "2027-03-11"), false);
});

test("its mark is a news entry that spells itself out on its place, “Study · New” (NX-30)", () => {
  const news = launchNews(SAMPLE);
  assert.deepEqual(news, [{ id: "study-opening", place: "study", launch: true, until: "2027-03-10" }]);
  assert.deepEqual(checkNews(news, PLACES), []);
  assert.deepEqual(launchedPlaces(news, []), ["study"]);
  assert.deepEqual(launchNews({ ...SAMPLE, mark: null }), [], "a launch without a mark adds no news");
});

test("before a window is set, /privacy must name its cookie (as news.test.js holds lit-news-seen for the mark)", () => {
  assert.equal(launchCookie(SAMPLE), "lit_launch_study-opening");
  if (!LAUNCH?.window) return;
  assert.ok(read("src/pages/privacy.astro").includes(`<code>${launchCookie(LAUNCH)}</code>`), `/privacy must name ${launchCookie(LAUNCH)}: BVJ words it`);
});

test("one announcement at a time: the launch's window, only while it has words; the apps' is retired (Q479)", () => {
  const layout = read("src/layouts/Layout.astro");
  assert.ok(layout.includes("{LAUNCH?.window && <LaunchPopover />}"));
  assert.ok(!layout.includes("AppsLaunchPopover"), "the apps' window left the page (BVJ, 2026-12-04)");
  const popover = read("src/components/LaunchPopover.astro");
  assert.ok(popover.includes('<a class="kit-btn kit-btn--tinted" href={whatsNew}>See what’s new</a>'), "the window links the What's New page (NX-33)");
  assert.ok(popover.includes("const whatsNew = whatsNewHref(LAUNCH?.id);"), "at the entry that shares the launch's id");
  assert.ok(popover.includes('import "../scripts/launch-window.js";'));
});

test("Home's band reads the launch, and is gone once its last day has passed (FR-15, NX-31)", () => {
  const home = read("src/pages/index.astro");
  assert.ok(home.includes("const LAUNCH_BAND = LAUNCH?.band && launchLive(LAUNCH, dayOf())"));
  assert.ok(home.includes("data-launch-until={LAUNCH_BAND.until}"));
  assert.ok(home.includes("<script is:inline set:html={BAND_DAY} />"));
});

// ── The window, driven ─────────────────────────────────────────────────

let copy = 0;
/** Draws the window, then starts a fresh copy of its script with the
 *  launch, the day, and a gate that answers as `allow` says. */
async function open({ desk = "on", today = "2027-02-20", allow = true, launch = SAMPLE } = {}) {
  resetDom();
  if (desk) document.documentElement.dataset.desk = desk;
  else delete document.documentElement.dataset.desk;
  document.body.innerHTML = `
    <dialog id="launch-window"><div>
      <button type="button" id="launch-window-close">Close</button>
      <a class="kit-btn" href="/study/">Open Study</a>
      <a class="kit-btn" href="/whats-new">See what’s new →</a>
    </div></dialog>`;
  const dialog = document.getElementById("launch-window");
  dialog.showModal ??= function () {
    this.setAttribute("open", "");
  };
  dialog.close ??= function () {
    this.removeAttribute("open");
  };
  const asked = [];
  const { start } = await import(`../src/scripts/launch-window.js?copy=${++copy}`);
  const opened = start({
    doc: document,
    launch,
    today,
    idle: (fn) => fn(),
    gate: (options) => {
      asked.push({ cookie: options.cookie, skipped: options.skip() });
      return allow && !options.skip();
    },
  });
  return { opened, asked, dialog };
}

test("the window opens under the shared rules, with its own cookie, where Study runs, through its last day", async () => {
  const yes = await open();
  assert.equal(yes.opened, true);
  assert.deepEqual(yes.asked, [{ cookie: "lit_launch_study-opening", skipped: false }]);
  assert.equal(yes.dialog.hasAttribute("open"), true);

  const phone = await open({ desk: null });
  assert.equal(phone.opened, false, "no Study, no window: a phone or tablet never sees it");
  assert.equal(phone.asked[0].skipped, true);

  assert.equal((await open({ today: "2027-03-11" })).opened, false, "not after its last day");
  assert.equal((await open({ allow: false })).opened, false, "the gate's rules come first");
  assert.equal((await open({ launch: null })).opened, false, "no launch, no window");
});

test("closing it, or following one of its links, keeps the cookie, so it never opens again", async () => {
  const cookies = () => document.cookie;
  await open();
  document.getElementById("launch-window-close").click();
  assert.match(cookies(), /lit_launch_study-opening=1/);

  await open();
  document.cookie = "lit_launch_study-opening=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
  assert.doesNotMatch(cookies(), /lit_launch_study-opening=1/);
  const stay = (event) => event.preventDefault();
  document.addEventListener("click", stay, true); // no navigation in the test's window
  try {
    document.querySelector('#launch-window a[href="/whats-new"]').click();
  } finally {
    document.removeEventListener("click", stay, true);
  }
  assert.match(cookies(), /lit_launch_study-opening=1/);
});
