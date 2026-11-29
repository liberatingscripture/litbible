// Study's Scripture at /desk (desk-page.js; Featherboa's Phase 9b,
// SITE-FEATHERBOA.md, "Panes of tabs" and "Opening, moving, and following"),
// the whole page booted in a browser DOM: a new reader's two panes, the count
// from two to three and back (the third's tabs joining the second, in order),
// a tab moved with "Move this tab to", one pinned with "Follow reading", all
// of it kept across a reload, a narrow window's count, layouts saved in the old
// shape, and the old addresses that forward to a sheet's or a collection's page.
//
// Each boot is a fresh copy of the page module (a query on its address), over
// a fresh body; the copies before it keep their listeners on the window, so
// these tests act only through the page's own elements. happy-dom lays
// nothing out: the panes box is given a width, and chapters come from a stub.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory } from "fake-indexeddb";
import { settle, window } from "./helpers/browser-env.mjs";

globalThis.indexedDB = new IDBFactory();

const { STATE_KEY, readState } = await import("../src/lib/desk-study.mjs");

const PAGE = `
<header class="site-header"><h1 class="site-header__page-title">Study Desk</h1><div data-desk-header-tools></div></header>
<main><div class="desk-page"><script type="application/json" id="desk-drafts">{}</script>
<div data-desk-page><p class="desk-page__loading">Loading the Study Desk…</p></div></div></main>`;

/** A chapter's page, as the LIT tab fetches it (chapter-page.js keeps its text). */
const chapterPage = (path) => {
  const [, book, chapter] = /^\/([a-z0-9]+)-(\d+)\/$/.exec(path) ?? [null, "john", "1"];
  return `<html><body><article class="chapter"><div class="chapter-paragraphs"><p id="${book}-${chapter}-p1"><span data-verse="1"><sup class="vn">1</sup> The first verse.</span></p></div></article></body></html>`;
};
globalThis.fetch = window.fetch = async (url) => {
  const path = new URL(String(url), "http://localhost/").pathname;
  return new Response(chapterPage(path), { status: 200, headers: { "content-type": "text/html" } });
};

// The panes box's width is the window's room for panes; nothing else is laid out.
let width = 1400;
Object.defineProperty(window.HTMLElement.prototype, "clientWidth", {
  configurable: true,
  get() {
    return this.classList?.contains("desk-ws__panes") ? width : 0;
  },
});

let run = 0;
/** The page as it opens at `url`, with what is in storage now. */
async function boot(url = "http://localhost/desk/") {
  window.happyDOM.setURL(url);
  document.documentElement.setAttribute("data-desk", "on");
  document.body.innerHTML = PAGE;
  run++;
  await import(`../src/scripts/desk/desk-page.js?run=${run}`);
  await settle(80);
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  // No tour offer over the panes.
  localStorage.setItem("lit-desk-page-tour", JSON.stringify(["never"]));
  width = 1400;
});

const panes = () => [...document.querySelectorAll(".desk-ws__panes > .desk-pane")];
const rows = () => panes().map((p) => [...p.querySelectorAll('[role="tab"]')].map((t) => t.querySelector(".desk-tabrow__name").textContent).join(" | "));
const openTabs = () => panes().map((p) => p.querySelector('[role="tab"][aria-selected="true"]')?.querySelector(".desk-tabrow__name").textContent ?? null);
const countButton = (n) => document.querySelector(`.desk-count__choice[data-count="${n}"]`);
const pressed = () => [1, 2, 3].filter((n) => countButton(n).getAttribute("aria-pressed") === "true");
const stored = () => readState(localStorage.getItem(STATE_KEY));
const kinds = (s) => s.scripture.panes.map((p) => p.tabs.map((t) => t.kind));
const tab = (name) => [...document.querySelectorAll('.desk-ws__panes [role="tab"]')].find((t) => t.querySelector(".desk-tabrow__name").textContent === name);
/** What the page said last (its own status line, after the panes). */
const status = () => document.querySelector('[data-desk-page] > [role="status"]')?.textContent ?? "";

/** Press a line of the open tab's More in pane `j`. */
async function more(j, key) {
  panes()[j].querySelector(".desk-tabrow__more").click();
  const line = openMenu()?.querySelector(`[data-key="${key}"]`);
  assert.ok(line, `More has ${key}`);
  line.click();
  await settle(20);
  // A switch keeps its menu open; put it away.
  if (openMenu()) panes()[j].querySelector(".desk-tabrow__more").click();
}

/** The More menu opened last. */
const openMenu = () => [...document.querySelectorAll('.desk-tabmenu[aria-label="More"]')].at(-1) ?? null;

test("a new reader's Scripture: the LIT, and beside it Notes, Footnotes, This verse, and Greek, Panes 2 pressed", async () => {
  await boot();
  assert.ok(!document.querySelector(".desk-page__loading"), "the page replaced its loading line");
  assert.deepEqual(rows(), ["Matthew 1", "Notes | Footnotes | This verse | Greek"]);
  assert.deepEqual(openTabs(), ["Matthew 1", "Notes"]);
  assert.deepEqual(panes().map((p) => p.getAttribute("aria-label")), ["Left pane", "Right pane"]);
  assert.equal(document.querySelectorAll(".desk-ws__panes > .desk-panes__line").length, 1, "one line between them");
  assert.deepEqual(pressed(), [2]);
  // The working pane, where something new opens, is the second: its underline green.
  assert.deepEqual(panes().map((p) => p.classList.contains("desk-pane--working")), [false, true]);
  assert.deepEqual(panes().map((p) => p.querySelector('[role="tablist"]').classList.contains("kit-tabs--away")), [true, false]);
  // Each open tab's body shows, and the others' are not drawn yet.
  assert.equal(panes()[0].querySelector(".desk-pane__bodies").children.length, 1);
  // Kept as it opened, in the new shape.
  const s = stored();
  assert.equal(s.scripture.count, 2);
  assert.deepEqual(kinds(s), [["lit"], ["mine", "footnotes", "verse", "greek"]]);
});

test("three panes and back to two: the third's tabs join the second, in their order", async () => {
  await boot();
  countButton(3).click();
  await settle(20);
  assert.deepEqual(pressed(), [3]);
  assert.equal(panes().length, 3);
  assert.equal(panes()[2].querySelector(".desk-pane__empty-head").textContent, "This pane is empty.");
  assert.equal(document.querySelectorAll(".desk-ws__panes > .desk-panes__line").length, 2);
  // Greek, then This verse, moved to the right pane with More.
  tab("Greek").click();
  await settle(10);
  await more(1, "move-right");
  tab("This verse").click();
  await settle(10);
  await more(1, "move-right");
  assert.deepEqual(rows(), ["Matthew 1", "Notes | Footnotes", "Greek | This verse"]);
  assert.deepEqual(panes().map((p) => p.classList.contains("desk-pane--working")), [false, false, true], "the pane a tab lands in is the working one");
  assert.equal(status(), "This verse moved to the right pane.");
  // Back to two.
  countButton(2).click();
  await settle(20);
  assert.deepEqual(pressed(), [2]);
  assert.deepEqual(rows(), ["Matthew 1", "Notes | Footnotes | Greek | This verse"]);
  assert.equal(stored().scripture.count, 2);
});

test("Follow reading off pins a tab, and a reload keeps the panes, the tabs, the pin, and the count", async () => {
  await boot();
  countButton(3).click();
  await settle(20);
  tab("Footnotes").click();
  await settle(10);
  await more(1, "move-right");
  tab("Notes").click();
  await settle(10);
  await more(1, "follow");
  assert.match(status(), /^Notes stays at Matthew 1/);
  const pin = stored().scripture.panes[1].tabs.find((t) => t.kind === "mine").pin;
  assert.deepEqual(pin, { at: "matthew 1:1" });
  const before = { rows: rows(), open: openTabs(), state: localStorage.getItem(STATE_KEY) };

  await boot();
  assert.deepEqual(rows(), before.rows);
  assert.deepEqual(openTabs(), before.open);
  assert.deepEqual(pressed(), [3]);
  assert.equal(localStorage.getItem(STATE_KEY), before.state, "read and written back unchanged");
  // The pinned tab's switch is off; a following one's is on.
  panes()[1].querySelector(".desk-tabrow__more").click();
  assert.equal(openMenu().querySelector('[data-key="follow"]').getAttribute("aria-checked"), "false");
  panes()[1].querySelector(".desk-tabrow__more").click();
  assert.ok(!openMenu(), "More put away");
  tab("Footnotes").click();
  await settle(10);
  panes()[2].querySelector(".desk-tabrow__more").click();
  assert.equal(openMenu().querySelector('[data-key="follow"]').getAttribute("aria-checked"), "true");
  panes()[2].querySelector(".desk-tabrow__more").click();
  // On again, it follows.
  tab("Notes").click();
  await settle(10);
  await more(1, "follow");
  assert.equal(stored().scripture.panes[1].tabs.find((t) => t.kind === "mine").pin, undefined);
  assert.equal(status(), "Notes follows your reading again.");
});

test("a narrow window: three is unavailable with its reason, and a saved three is drawn as two, the count kept", async () => {
  await boot();
  countButton(3).click();
  await settle(20);
  tab("Greek").click();
  await settle(10);
  await more(1, "move-right");
  // A window with room for two panes of 280px, not three.
  width = 800;
  await boot();
  const three = countButton(3);
  assert.equal(three.getAttribute("aria-disabled"), "true");
  assert.equal(three.disabled, false, "Tab reaches it");
  assert.equal(document.getElementById(three.getAttribute("aria-describedby")).textContent, "Needs a wider window");
  assert.deepEqual(pressed(), [2], "the count drawn");
  assert.deepEqual(rows(), ["Matthew 1", "Notes | Footnotes | This verse | Greek"], "the third pane's tabs, in the second");
  assert.equal(stored().scripture.count, 3, "the saved count is kept for a wider window");
  // Pressing three says why, and changes nothing.
  three.click();
  await settle(10);
  assert.equal(status(), "3 panes: needs a wider window.");
  assert.equal(stored().scripture.count, 3);
  // A wider window draws all three again.
  width = 1400;
  await boot();
  assert.deepEqual(rows(), ["Matthew 1", "Notes | Footnotes | This verse", "Greek"]);
  assert.deepEqual(pressed(), [3]);
});

test("a layout saved in the old shape opens as panes of tabs, and is kept in the new", async () => {
  const leaf = (id, kind, more = {}) => ({ pane: { id, kind, pin: null, ...more } });
  const old = {
    v: 1,
    start: "last",
    mine: null,
    last: {
      root: { split: "columns", children: [leaf("p1", "lit", { at: "luke 3:8" }), { split: "rows", children: [leaf("p2", "greek"), leaf("p3", "footnotes")] }, leaf("p4", "kept"), leaf("p5", "sheet", { sheet: "s1" })] },
      active: "p1",
      place: "luke 3:8",
    },
  };
  localStorage.setItem(STATE_KEY, JSON.stringify(old));
  await boot();
  // Left to right, then down; the fourth pane's tab joins the third; My Notes is Notes; the sheet's pane goes.
  assert.deepEqual(rows(), ["Luke 3", "Greek", "Footnotes | Notes"]);
  assert.deepEqual(pressed(), [3]);
  const s = stored();
  assert.equal(s.v, 2);
  assert.deepEqual(kinds(s), [["lit"], ["greek"], ["footnotes", "mine"]]);
  assert.equal(s.scripture.panes[0].tabs[0].at, "luke 3:8");
});

test("the Reading layout saved from before opens as one LIT tab with its marks still off", async () => {
  const old = {
    root: { pane: { id: "p1", kind: "lit", pin: null, at: "romans 8:1", hide: ["vn", "fn", "terms", "highlights"], readingHid: ["vn", "fn", "terms", "highlights"] } },
    active: "p1",
    place: "romans 8:1",
    reading: true,
  };
  localStorage.setItem(STATE_KEY, JSON.stringify({ v: 1, start: "last", last: old, mine: null }));
  await boot();
  assert.deepEqual(rows(), ["Romans 8"]);
  assert.deepEqual(pressed(), [1]);
  assert.deepEqual(stored().scripture.panes[0].tabs[0].hide, ["vn", "fn", "terms", "highlights"]);
  assert.ok(!document.querySelector("[data-desk-reading]"), "nothing stamps Reading");
});

test("junk in storage opens a new reader's panes", async () => {
  localStorage.setItem(STATE_KEY, "{not json");
  await boot();
  assert.deepEqual(rows(), ["Matthew 1", "Notes | Footnotes | This verse | Greek"]);
  assert.equal(stored().scripture.count, 2);
});

test("old links into /desk forward: a sheet's and a collection's to their pages, the Sheets tour to the Sheets page (ST-65)", async () => {
  // With no [data-desk-page] on the page, the module draws nothing.
  document.body.innerHTML = "";
  const { forwardTo } = await import(`../src/scripts/desk/desk-page.js?run=forward`);
  assert.equal(forwardTo("?sheet=abc"), "/sheets/?id=abc");
  assert.equal(forwardTo("?sheet="), "/sheets/");
  assert.equal(forwardTo("?collection=c%201"), "/collections/?id=c%201");
  assert.equal(forwardTo("?sheet-tour"), "/sheets/?sheet-tour");
  assert.equal(forwardTo("?place=john-3:16"), null);
  assert.equal(forwardTo(""), null);
  assert.equal(forwardTo("?desk-tour"), null, "the Study Desk tour stays");
});
