// The right pane's list holds still as the header comes and goes (BVJ,
// 2026-12-07: "Build Option 1"). The pane keeps its fixed height and place
// (test/desk-margin.test.js); its title row, "Start here," and tabs ride with
// the place line over the top of the list, and the list's scroll answers the
// room at its top as the header comes and goes, so its words don't move.
// Driven over the real panel; happy-dom has no layout, so the header's
// height and the lists' scrolling are given.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { settle, resetDom } from "./helpers/browser-env.mjs";

/* ── What the stylesheet draws ───────────────────────────────────────── */

const css = readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8");
const rule = (sel) => {
  const at = css.indexOf(`${sel} {`);
  assert.ok(at >= 0, `desk.css has ${sel}`);
  return css.slice(at, css.indexOf("}", at)).replace(/\s+/g, " ");
};

test("beside the text the title's block rides with the place line, at its speeds, over the list", () => {
  const top = rule("html[data-desk-panes] .desk-panel__top");
  // The pane is pinned where the line sits while the header is away, so the
  // header's height down it is right under the line; at the footer the block
  // goes up with the pane, never leaving it without a list.
  assert.match(top, /position: relative;/);
  assert.match(top, /top: var\(--header-shown, 0px\);/, "right under the line, wherever it is");
  assert.match(top, /z-index: 1;/, "over the list");
  assert.match(top, /transition: top var\(--dur-settled\) var\(--ease\);/, "the line's speed coming back");
  assert.match(
    rule('html[data-desk-panes][data-top~="away"] .desk-panel__top'),
    /transition: top var\(--dur-settled-out\) var\(--ease\);/,
    "and leaving",
  );
  assert.doesNotMatch(rule(".desk-panel__top"), /position|top:/, "floating, it is only a block");
});

test("each list has the header's height of room at its top, and its own scroll keeps its words still", () => {
  assert.match(rule("html[data-desk-panes] .desk-panel__body::before"), /height: var\(--header-shown, 0px\);/);
  const body = rule("html[data-desk-panes] .desk-panel__body");
  assert.match(body, /overflow-anchor: none;/, "Chrome's anchoring would move it a second time");
  assert.match(body, /scroll-padding-top: calc\(var\(--header-shown, 0px\) \+ 8px\);/, "a keyboard's focus stops below the block");
  assert.match(body, /isolation: isolate;/, "the block lies over all of the list");
});

/* ── The panel itself ────────────────────────────────────────────────── */

resetDom("http://localhost/john-3/");
localStorage.clear();
sessionStorage.clear();

const { FIRST_PAINT, openingColumn } = await import("../src/lib/desk-margin.mjs");
const CHAR = FIRST_PAINT.char[""] * FIRST_PAINT.body * 16;
const SCROLLBAR = 15;
let viewport = 1425; // a 1440px window less its scrollbar
const root = document.documentElement;
Object.defineProperty(root, "clientWidth", { get: () => viewport, configurable: true });
Object.defineProperty(window, "innerWidth", { get: () => viewport + SCROLLBAR, configurable: true });
Object.defineProperty(window, "innerHeight", { get: () => 900, configurable: true });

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
const tab = (id) => document.getElementById(`deskTab-${id}`);
const bodyOf = (id) => document.getElementById(`deskTabpanel-${id}`);

/** The header showing over the line, or away, as header-return.js and header.css leave them. */
async function header(shown) {
  root.style.setProperty("--header-shown", shown ? "80px" : "0px");
  root.style.setProperty("--stuck-line", "41px");
  root.setAttribute("data-top", shown ? "" : "away afloat lifted");
  await settle(5);
}

/** A list scrolled to `at`. */
function list(id, at) {
  const body = bodyOf(id);
  body.scrollTop = at;
  return body;
}

test("the title row, Start here, the tabs, and the title's menu are one block over the lists", () => {
  const top = panel.querySelector(".desk-panel__top");
  assert.ok(top, "the block");
  assert.equal(top.parentElement === panel, true, "the panel's first part");
  assert.equal(top.contains(panel.querySelector(".desk-panel__head")), true, "the title row");
  assert.equal(top.contains(panel.querySelector(".desk-panel__tabs")), true, "the tabs");
  const start = panel.querySelector(".desk-start");
  if (start) assert.equal(top.contains(start), true, "Start here");
  assert.equal(top.contains(panel.querySelector(".desk-panel__menu")), true, "the menu hangs from the block, so it moves with it");
  for (const body of panel.querySelectorAll(".desk-panel__body")) assert.equal(top.contains(body), false, "no list in it");
});

test("beside the text, the header coming back scrolls the showing list by its height, and leaving scrolls it back", async () => {
  assert.ok(root.hasAttribute("data-desk-panes"), "the Notebook is the right pane here");
  await header(false);
  tab("verse").click();
  const body = list("verse", 300);
  await header(true);
  assert.equal(body.scrollTop, 380, "the room at its top grew by 80, and the words stay where they were");
  await header(true);
  assert.equal(body.scrollTop, 380, "nothing new, nothing moves");
  await header(false);
  assert.equal(body.scrollTop, 300, "away: back by as much");
});

test("the progress line's writes to <html>'s style move nothing, but a taller header does", async () => {
  await header(true);
  const body = list("verse", 300);
  root.style.setProperty("--read-progress", "0.4");
  await settle(5);
  assert.equal(body.scrollTop, 300);
  root.style.setProperty("--header-shown", "120px");
  root.style.setProperty("--stuck-header", "120px");
  await settle(5);
  assert.equal(body.scrollTop, 340, "the search strip opening: 40 more");
  root.style.setProperty("--header-shown", "80px");
  root.style.setProperty("--stuck-header", "80px");
  await settle(5);
  assert.equal(body.scrollTop, 300);
});

test("a list hidden behind another tab catches up when it shows, and a list showing for the first time starts at its top", async () => {
  await header(true);
  const verse = list("verse", 300);
  tab("footnotes").click();
  assert.equal(bodyOf("footnotes").scrollTop, 0, "first shown: at its top, the room above its first line");
  await header(false);
  assert.equal(verse.scrollTop, 300, "a hidden list's scroll is left alone");
  tab("verse").click();
  assert.equal(verse.scrollTop, 220, "shown again: the 80 it missed");
  tab("verse").click();
  assert.equal(verse.scrollTop, 220, "a press on the open tab moves nothing");
  const notes = list("footnotes", 150);
  await header(true);
  tab("footnotes").click();
  assert.equal(notes.scrollTop, 230, "the other way too");
  tab("verse").click();
  assert.equal(verse.scrollTop, 300);
});

test("floating over the text there is no room at the list's top, so the header moves nothing", async () => {
  await header(true);
  const body = list("verse", 300);
  viewport = 985; // a 1000px window: the panes hold from a 1082px page
  window.dispatchEvent(new window.Event("resize"));
  await settle(20);
  assert.equal(root.hasAttribute("data-desk-panes"), false);
  assert.equal(body.scrollTop, 220, "the room goes with the panes, and the words stay");
  await header(false);
  await header(true);
  assert.equal(body.scrollTop, 220);
  viewport = 1425;
  window.dispatchEvent(new window.Event("resize"));
  await settle(20);
  assert.equal(root.hasAttribute("data-desk-panes"), true);
  assert.equal(body.scrollTop, 300, "and comes back with them");
});

test("a row brought into its list moves the list alone, never the page, and stops below what covers its top", async () => {
  const { bringIntoList, listTop } = await import("../src/scripts/desk/dom.js");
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
  assert.equal(listTop(box), 8, "nothing over its top: the gap");
  box.style.scrollPaddingTop = "88px";
  if (getComputedStyle(box).scrollPaddingTop === "88px") {
    assert.equal(listTop(box), 88, "the title row over its top: its scroll padding");
    assert.equal(at([200, 800], [260, 300]), -28, "under the row: down to 8px below it");
    assert.equal(at([200, 800], [500, 1900]), 212, "taller than the room: its top below the row");
  }
  assert.equal(called, 0, "scrollIntoView, which moves the page too, is never asked");
  box.remove();
  document.body.append(row);
  bringIntoList(row);
  assert.equal(called, 1, "outside any list, the browser's own");
  row.remove();
});
