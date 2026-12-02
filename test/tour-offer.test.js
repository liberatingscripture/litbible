// test/tour-offer.test.js
//
// The front door's "Take the tour" (NX-22, FR-13; queue Q26): Home's Study
// panel and the header's Study menu offer the notebook tour to a first-time
// visitor. src/scripts/tour-offer.js shows every [data-tour-offer] by the
// Notebook panel's rule (startHereShown), loaded by a dynamic import only
// with the Study preview on. The script runs as it loads, so each case
// imports a fresh copy.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resetDom, settle } from "./helpers/browser-env.mjs";
import { TOUR_KEY, TOUR_LINK, TOUR_STEPS } from "../src/lib/desk-first-use.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

let copy = 0;
/** Draws Home's link and the header's row, then runs a fresh copy of the script. */
async function run({ desk = "on", tour = null } = {}) {
  resetDom();
  if (desk) document.documentElement.dataset.desk = desk;
  else delete document.documentElement.dataset.desk;
  localStorage.clear();
  if (tour !== null) localStorage.setItem(TOUR_KEY, tour);
  document.body.innerHTML = `
    <ul class="site-nav__menu">
      <li><a class="kit-row" href="/study/">Scripture</a></li>
      <li class="site-nav__menu-sep" role="separator" data-tour-offer hidden></li>
      <li data-tour-offer hidden><a class="kit-row" href="${TOUR_LINK}">Take the tour</a></li>
    </ul>
    <a class="kit-btn kit-btn--plain" href="${TOUR_LINK}" data-tour-offer hidden>Take the tour</a>`;
  await import(`../src/scripts/tour-offer.js?copy=${++copy}`);
  await settle(20);
  return [...document.querySelectorAll("[data-tour-offer]")].map((el) => el.hidden);
}

beforeEach(() => localStorage.clear());

test("a first-time visitor with the preview on sees every offer", async () => {
  assert.deepEqual(await run(), [false, false, false]);
});

test("once a step of the tour is seen, or “I know my way around,” none shows", async () => {
  assert.deepEqual(await run({ tour: JSON.stringify([TOUR_STEPS[0].id]) }), [true, true, true]);
  assert.deepEqual(await run({ tour: JSON.stringify(["never"]) }), [true, true, true]);
});

test("without the preview nothing is read and nothing shows", async () => {
  assert.deepEqual(await run({ desk: null }), [true, true, true]);
});

test("the header's Study menu draws the row hidden, to the notebook tour Home offers (NX-22, Q26)", () => {
  const header = read("src/components/SiteHeader.astro");
  const at = header.indexOf('{place.key === "study" && (');
  assert.ok(at > 0, "under the Study menu's rows");
  const block = header.slice(at, header.indexOf("{newsPlaces.has(place.key)", at));
  assert.ok(block.includes('<li class="site-nav__menu-sep" role="separator" data-tour-offer hidden></li>'));
  assert.ok(block.includes(`<li data-tour-offer hidden>\n                        <a class="kit-row" href="${TOUR_LINK}">Take the tour</a>`), "the tour's own address");
  assert.ok(read("src/pages/index.astro").includes(`href="${TOUR_LINK}" data-tour-offer hidden>Take the tour</a>`), "Home's panel offers the same");
  assert.match(header, /import "\.\.\/scripts\/tour-offer\.js";/, "the header loads the script on every page");
  assert.doesNotMatch(read("src/pages/index.astro"), /scripts/tour-offer/, "so Home loads none of its own");
  const script = read("src/scripts/tour-offer.js");
  assert.doesNotMatch(script, /^import /m, "the desk's rule is never imported statically");
  assert.match(script, /import\("\.\.\/lib\/desk-first-use\.mjs"\)/);
});
