// The right pane's foot while the header shows (BVJ, 2026-12-01: "At the top
// of the page, it won't let me scroll the right margin pane [down] to see the
// rest of the This verse tab. It should allow that. It would require allowing
// the top of that pane to scroll under the places line and header. I approve
// that."). The pane keeps its fixed height (test/desk-margin.test.js), and
// rises by the header's while its list is at its end. Driven over the real
// panel and its rail; happy-dom has no layout, so the rail, the header's
// height, and the lists' scrolling are given.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import { riseRoom } from "../src/lib/desk-margin.mjs";

/* ── How far it can rise ─────────────────────────────────────────────── */

test("it can rise by what the header leaves below the window, never past the rail's end, and not at all where the whole pane shows", () => {
  assert.equal(riseRoom({ header: 80, railBottom: 6000, windowHeight: 900 }), 80, "the header showing: its whole height");
  assert.equal(riseRoom({ header: 80, railBottom: 930, windowHeight: 900 }), 30, "the footer coming: what is left of the rail below");
  assert.equal(riseRoom({ header: 80, railBottom: 900, windowHeight: 900 }), 0, "the footer at the window's foot: the pane ends there");
  assert.equal(riseRoom({ header: 80, railBottom: 700, windowHeight: 900 }), 0, "the footer up the window");
  assert.equal(riseRoom({ header: 0, railBottom: 6000, windowHeight: 900 }), 0, "the header away: the pane is whole");
  assert.equal(riseRoom({ header: 80.4, railBottom: 6000, windowHeight: 900 }), 80, "whole pixels");
});

/* ── What the stylesheet draws ───────────────────────────────────────── */

const css = readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8");
const rule = (sel) => {
  const at = css.indexOf(`${sel} {`);
  assert.ok(at >= 0, `desk.css has ${sel}`);
  return css.slice(at, css.indexOf("}", at)).replace(/\s+/g, " ");
};

test("the rise is a translate of the pane alone, held to the header's height, and leaves with the header at one speed", () => {
  const pane = rule("html[data-desk-panes] .desk-panel");
  assert.match(pane, /translate: 0 calc\(-1 \* min\(var\(--desk-pane-rise, 0px\), var\(--header-shown, 0px\)\)\);/);
  // Both at one speed each way, so a raised pane holds still as the header goes.
  assert.match(pane, /transition: top var\(--dur-settled\) var\(--ease\), translate var\(--dur-settled\) var\(--ease\);/);
  assert.match(
    rule('html[data-desk-panes][data-top~="away"] .desk-panel'),
    /transition: top var\(--dur-settled-out\) var\(--ease\), translate var\(--dur-settled-out\) var\(--ease\);/,
  );
  assert.doesNotMatch(rule(".desk-panel"), /translate/, "floating, the whole card shows, and never rises");
  assert.match(rule("html[data-desk-panes] .desk-panel__body"), /scroll-padding-bottom: var\(--header-shown, 0px\);/);
});

/* ── The panel itself ────────────────────────────────────────────────── */

resetDom("http://localhost/john-3/");
localStorage.clear();
sessionStorage.clear();

const { FIRST_PAINT, openingColumn } = await import("../src/lib/desk-margin.mjs");
const CHAR = FIRST_PAINT.char[""] * FIRST_PAINT.body * 16;
const SCROLLBAR = 15;
const HEIGHT = 900;
let viewport = 1425; // a 1440px window less its scrollbar
let railBottom = 6000;
const root = document.documentElement;
Object.defineProperty(root, "clientWidth", { get: () => viewport, configurable: true });
Object.defineProperty(window, "innerWidth", { get: () => viewport + SCROLLBAR, configurable: true });
Object.defineProperty(window, "innerHeight", { get: () => HEIGHT, configurable: true });

document.body.innerHTML = `
  <main id="main"><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
    <h1 id="chapter-title">John 3</h1>
    <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
      <div class="chapter-paragraphs"><div class="p">
        <span data-verse="16"><sup class="vn" id="v16" tabindex="-1">16</sup>For God so loved the world.</span>
      </div></div>
    </article>
  </div></div></main>`;
const main = document.querySelector("main");
main.getBoundingClientRect = () => ({ left: 0, right: viewport, top: 121, bottom: 6000, width: viewport, height: 5879 });
const column = document.querySelector(".scripture-main");
column.getBoundingClientRect = () => {
  const at = openingColumn({ viewport, windowWidth: viewport + SCROLLBAR, char: CHAR });
  const left = at.left + (parseFloat(column.style.translate) || 0);
  return { left, right: left + (at.right - at.left), top: 200, bottom: 5800, width: at.right - at.left, height: 5600 };
};
root.setAttribute("data-desk", "on");

const { createPanel } = await import("../src/scripts/desk/panel.js");
createPanel({ store: null });
await settle(20);

const panel = document.getElementById("deskPanel");
panel.parentElement.getBoundingClientRect = () => ({ left: 1060, right: viewport, top: 121, bottom: railBottom, width: 365, height: railBottom - 121 });
const tab = (id) => document.getElementById(`deskTab-${id}`);
const bodyOf = (id) => document.getElementById(`deskTabpanel-${id}`);
const rise = () => panel.style.getPropertyValue("--desk-pane-rise");

/** The header showing over the line, or away, as header-return.js and header.css leave them. */
async function header(shown) {
  root.style.setProperty("--header-shown", shown ? "80px" : "0px");
  root.style.setProperty("--stuck-line", "41px");
  root.setAttribute("data-top", shown ? "" : "away afloat lifted");
  await settle(5);
}

/** Give a tab's list its scrolling: how tall what it holds is, and how tall it is. */
function list(id, { holds, shows = 600, at = 0 }) {
  const body = bodyOf(id);
  Object.defineProperty(body, "scrollHeight", { get: () => holds, configurable: true });
  Object.defineProperty(body, "clientHeight", { get: () => shows, configurable: true });
  body.scrollTop = at;
  return body;
}

/** The reader scrolls the list to `at`. */
function scrollTo(body, at) {
  body.scrollTop = at;
  body.dispatchEvent(new window.Event("scroll"));
}

/** A wheel over `el`. happy-dom's WheelEvent leaves the keys out, so they are set on it. */
function wheel(el, deltaY, keys = {}) {
  const e = new window.WheelEvent("wheel", { deltaY, bubbles: true });
  for (const key of ["ctrlKey", "shiftKey"]) Object.defineProperty(e, key, { value: Boolean(keys[key]) });
  el.dispatchEvent(e);
}

/** A keyboard's focus lands on `el`, drawn at `top` and 30px tall. */
function focusAt(el, top, { height = 30, keyboard = true } = {}) {
  el.getBoundingClientRect = () => ({ top, bottom: top + height, left: 0, right: 100, width: 100, height });
  const real = el.matches.bind(el);
  el.matches = (sel) => (sel === ":focus-visible" ? keyboard : real(sel));
  el.dispatchEvent(new window.FocusEvent("focusin", { bubbles: true }));
}

test("beside the text, with the header showing, the list's end raises the pane and scrolling up from it brings it back", async () => {
  assert.ok(root.hasAttribute("data-desk-panes"), "the Notebook is the right pane here");
  await header(true);
  tab("verse").click();
  const body = list("verse", { holds: 1500 });
  scrollTo(body, 400);
  assert.equal(rise(), "", "not at its end yet");
  scrollTo(body, 899); // a fraction short, as a zoomed window leaves it
  assert.equal(rise(), "80px", "at its end: up by the header's height, its title under the line and the header");
  scrollTo(body, 890);
  assert.equal(rise(), "80px", "a nudge up leaves it");
  scrollTo(body, 870);
  assert.equal(rise(), "", "scrolled up from the end, it is back where it was");
});

test("a list at its end already, or with nothing to scroll, answers the wheel", async () => {
  await header(true);
  const body = list("verse", { holds: 1500, at: 900 });
  const inside = body.firstElementChild ?? body;
  wheel(inside, 120);
  assert.equal(rise(), "80px", "a wheel down at the end");
  wheel(inside, -120);
  assert.equal(rise(), "80px", "a wheel up is the list's own, which can scroll up");
  scrollTo(body, 780);
  assert.equal(rise(), "", "and that scroll brings it back");

  list("verse", { holds: 500 });
  wheel(inside, 120);
  assert.equal(rise(), "80px", "too short to scroll: the foot line still comes up");
  wheel(inside, -120);
  assert.equal(rise(), "", "and goes back down");
});

test("a wheel elsewhere in the pane, a zoom, and a sideways wheel raise nothing", async () => {
  await header(true);
  const body = list("verse", { holds: 500 });
  wheel(panel.querySelector(".desk-panel__head"), 120);
  wheel(panel.querySelector(".desk-panel__tabs"), 120);
  assert.equal(rise(), "", "over the head and the tabs the wheel is the page's");
  wheel(body, 120, { ctrlKey: true });
  wheel(body, 120, { shiftKey: true });
  wheel(body, 0);
  assert.equal(rise(), "");
});

test("something inside the list that scrolls on its own keeps its wheel", async () => {
  await header(true);
  const body = list("verse", { holds: 500 });
  const box = document.createElement("div");
  box.style.overflowY = "auto";
  Object.defineProperty(box, "scrollHeight", { get: () => 300, configurable: true });
  Object.defineProperty(box, "clientHeight", { get: () => 100, configurable: true });
  body.append(box);
  wheel(box, 120);
  assert.equal(rise(), "", "the box has more below");
  box.scrollTop = 200;
  wheel(box, 120);
  assert.equal(rise(), "80px", "at its own end the wheel is the list's");
  wheel(box, -120);
  assert.equal(rise(), "80px", "up, the box scrolls again");
  box.remove();
  scrollTo(body, 0);
  assert.equal(rise(), "");
});

test("another tab starts with the tabs in sight, and only the showing list counts", async () => {
  await header(true);
  const verse = list("verse", { holds: 1500 });
  scrollTo(verse, 900);
  assert.equal(rise(), "80px");
  tab("verse").click();
  assert.equal(rise(), "80px", "a press on the open tab moves nothing");
  tab("footnotes").click();
  assert.equal(rise(), "", "another tab");
  scrollTo(verse, 900);
  assert.equal(rise(), "", "a hidden list's scroll is no one's");
  tab("verse").click();
});

test("the header leaving gives back the whole pane, and coming back it starts down", async () => {
  await header(true);
  const body = list("verse", { holds: 1500 });
  scrollTo(body, 900);
  assert.equal(rise(), "80px");
  await header(false);
  assert.equal(rise(), "", "away: the pane is whole, so nothing is raised");
  wheel(body, 120);
  assert.equal(rise(), "", "and nothing to raise");
  await header(true);
  assert.equal(rise(), "", "the header is back, the pane below it");
  wheel(body, 120);
  assert.equal(rise(), "80px", "until the reader scrolls for the rest");
  scrollTo(body, 0);
});

test("near the footer it rises only as far as the rail runs", async () => {
  await header(true);
  const body = list("verse", { holds: 1500 });
  railBottom = HEIGHT + 30;
  scrollTo(body, 900);
  assert.equal(rise(), "30px");
  scrollTo(body, 0);
  railBottom = HEIGHT - 200;
  scrollTo(body, 900);
  assert.equal(rise(), "", "the footer is in the window: the pane ends above it, whole");
  railBottom = 6000;
  scrollTo(body, 0);
});

test("a keyboard's focus below the window, or under the bars, moves the pane as far as that needs", async () => {
  await header(true);
  list("verse", { holds: 500 });
  const below = panel.querySelector(".desk-panel__foot a, .desk-panel__foot button") ?? panel.querySelector(".desk-panel__foot");
  focusAt(below, HEIGHT + 4); // ends 34px below the window
  assert.equal(rise(), "42px", "34 and a gap of 8");
  focusAt(tab("notebook") ?? tab("mine"), 121 - 10); // 10px under the bars
  assert.equal(rise(), "24px", "down by 10 and the gap");
  focusAt(tab("verse"), 121 - 60);
  assert.equal(rise(), "", "and all the way down, never past it");
  focusAt(below, HEIGHT + 4, { keyboard: false });
  assert.equal(rise(), "", "a mouse's press never takes the control from under the pointer");
  focusAt(bodyOf("verse"), HEIGHT + 4);
  focusAt(panel, HEIGHT + 4);
  assert.equal(rise(), "", "nor the list or the pane as a landing point");
  focusAt(below, HEIGHT - 700, { height: 1400 });
  assert.equal(rise(), "", "nor something taller than the room");
});

test("floating over the text it never rises", async () => {
  await header(true);
  const body = list("verse", { holds: 1500 });
  scrollTo(body, 900);
  assert.equal(rise(), "80px");
  viewport = 985; // a 1000px window: the panes hold from a 1082px page
  window.dispatchEvent(new window.Event("resize"));
  await settle(20);
  assert.equal(root.hasAttribute("data-desk-panes"), false);
  assert.equal(rise(), "", "put back as the panes go");
  scrollTo(body, 899);
  wheel(body, 120);
  assert.equal(rise(), "");
  viewport = 1425;
  window.dispatchEvent(new window.Event("resize"));
  await settle(20);
  scrollTo(body, 0);
});

test("a row brought into its list moves the list alone, never the page", async () => {
  const { bringIntoList } = await import("../src/scripts/desk/dom.js");
  const box = document.createElement("div");
  box.style.overflowY = "auto";
  const row = document.createElement("div");
  box.append(row);
  document.body.append(box);
  let called = 0;
  row.scrollIntoView = () => { called += 1; };
  const at = (b, r) => {
    box.scrollTop = 100;
    box.getBoundingClientRect = () => ({ top: b[0], bottom: b[1] });
    row.getBoundingClientRect = () => ({ top: r[0], bottom: r[1] });
    bringIntoList(row);
    return box.scrollTop - 100;
  };
  assert.equal(at([200, 800], [300, 400]), 0, "in view already");
  assert.equal(at([200, 800], [150, 250]), -58, "above: down to 8px under the list's top");
  assert.equal(at([200, 800], [760, 860]), 68, "below: up to 8px over its foot");
  assert.equal(at([200, 960], [860, 940]), 48, "the list's foot below the window: over the window's");
  assert.equal(at([200, 800], [500, 1900]), 292, "taller than the list: its top at the list's, never past it");
  assert.equal(called, 0, "scrollIntoView, which moves the page too, is never asked");
  box.remove();
  document.body.append(row);
  bringIntoList(row);
  assert.equal(called, 1, "outside any list, the browser's own");
  row.remove();
});
