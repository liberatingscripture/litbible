// Study's places at /study (desk-page.js; Featherboa's Phase 9d,
// SITE-FEATHERBOA.md, "Study and its places" and "What each place shows
// beside it"), the whole page booted in a browser DOM over the real notebook
// store on fake-indexeddb: the Notebook opened from the sidebar (its own pane,
// the pane of tabs beside it, the line, the address, and Back to Scripture),
// the Trash (its own pane alone, no count, and `/` going to Scripture's
// Search), and a sheet's address (the Sheets pane at the sheet, the line
// naming it, the line's menu opening another sheet's place, and its list's
// "Take the Sheets tour" going to the Sheets page), and the lists of sheets
// and of collections (Phase 11d: their addresses, a sheet opened from the
// list in the same pane, Back to the list, and New sheet… and New
// collection… opening the templates and the form). The tab's title names
// each place but Scripture (Q314). A sheet's address asking it to present
// (`&present`) is test/desk-study-present-arrival-dom.test.js.
//
// As in test/desk-study-page-dom.test.js, each boot is a fresh copy of the
// page module over a fresh body, and the copies before it keep their
// listeners; the last boot's run last, so what is kept is its own.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { settle, window } from "./helpers/browser-env.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
// An open channel keeps node alive; the stores here are never closed.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};

const { STATE_KEY, readState } = await import("../src/lib/desk-study.mjs");
const { openStore } = await import("../src/scripts/desk/store.js");

const PAGE = `
<header class="site-header"></header>
<main><div class="desk-page"><h1 class="sr-only">Study</h1><script type="application/json" id="desk-drafts">{}</script>
<div data-desk-page><p class="desk-page__loading">Loading Study…</p></div></div></main>`;

const chapterPage = (path) => {
  const [, book, chapter] = /^\/([a-z0-9]+)-(\d+)\/$/.exec(path) ?? [null, "john", "1"];
  return `<html><body><article class="chapter"><div class="chapter-paragraphs"><p id="${book}-${chapter}-p1"><span data-verse="1"><sup class="vn">1</sup> The first verse.</span></p></div></article></body></html>`;
};
globalThis.fetch = window.fetch = async (url) => {
  const path = new URL(String(url), "http://localhost/").pathname;
  return new Response(chapterPage(path), { status: 200, headers: { "content-type": "text/html" } });
};

Object.defineProperty(window.HTMLElement.prototype, "clientWidth", {
  configurable: true,
  get() {
    return this.classList?.contains("desk-ws__panes") ? 1400 : 0;
  },
});

/** The page's own title, as study.astro writes it. */
const TITLE = "Study | Liberation and Inclusion Translation";

let run = 0;
async function boot(url = "http://localhost/study/") {
  window.happyDOM.setURL(url);
  document.documentElement.setAttribute("data-desk", "on");
  document.body.innerHTML = PAGE;
  document.title = TITLE;
  run++;
  await import(`../src/scripts/desk/desk-page.js?places=${run}`);
  await settle(80);
}

/** Waits until `fn()` is truthy, or fails after `ms`. */
async function until(fn, ms = 4000, what = "the condition") {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem("lit-desk-page-tour", JSON.stringify(["never"]));
});

const columns = () => [...document.querySelectorAll(".desk-ws__panes > .desk-pane")];
const own = () => document.querySelector(".desk-ws__panes > .desk-pane--own");
const tabPanes = () => columns().filter((c) => !c.classList.contains("desk-pane--own"));
const rows = () => tabPanes().map((p) => [...p.querySelectorAll('.desk-tabrow__tabs [role="tab"]')].map((t) => t.querySelector(".desk-tabrow__name").textContent).join(" | "));
const line = () => [...document.querySelectorAll(".desk-titlerow .place-line__trail > :not(.sr-only, .place-line__sep)")].map((n) => n.textContent);
const sideRow = (key) => document.querySelector(`.desk-side [data-place="${key}"]`);
const countChoices = () => [...document.querySelectorAll(".desk-count__choice")].filter((b) => !b.hidden).map((b) => Number(b.dataset.count));
const stored = () => readState(localStorage.getItem(STATE_KEY));
const press = (a) => a.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));

test("the Notebook from the sidebar: its own pane, the LIT and This verse beside it, the line and the address; Back returns to Scripture", async () => {
  await boot();
  assert.deepEqual(line(), ["Study", "Scripture"]);
  press(sideRow("notebook"));
  await settle(60);
  assert.ok(own()?.classList.contains("desk-pane--notebook"), "the Notebook's own pane, first");
  assert.ok(columns()[0] === own());
  assert.equal(own().getAttribute("aria-label"), "Notebook");
  assert.deepEqual(rows(), ["Matthew 1 | This verse"], "one pane of tabs beside it, as it opens the first time");
  assert.equal(tabPanes()[0].getAttribute("aria-label"), "Right pane");
  assert.deepEqual(line(), ["Study", "Notebook"]);
  assert.equal(document.title, `Notebook · ${TITLE}`, "the tab's title names the place (Q314)");
  assert.equal(sideRow("notebook").getAttribute("aria-current"), "page");
  assert.equal(document.querySelectorAll(".desk-side [aria-current]").length, 1, "and no other row");
  assert.deepEqual(countChoices(), [1, 2], "Panes 1 2 beside the Notebook");
  assert.equal(`${location.pathname}${location.search}`, "/study/?notebook", "the address names the place");
  assert.ok(own().contains(document.activeElement) || document.activeElement === own(), "focus goes to the place");
  const s = stored();
  assert.deepEqual(s.open, { kind: "notebook" });
  assert.equal(s.notebook.count, 2);
  // Back: the address names Scripture again, and Scripture is as it was.
  window.happyDOM.setURL("http://localhost/study/");
  window.dispatchEvent(new window.PopStateEvent("popstate"));
  await settle(60);
  assert.equal(own(), null, "no own pane in Scripture");
  assert.deepEqual(rows(), ["Matthew 1", "Notes | Footnotes | This verse | Greek"]);
  assert.deepEqual(line(), ["Study", "Scripture"]);
  assert.deepEqual(countChoices(), [1, 2, 3]);
  assert.equal(document.title, TITLE, "Scripture keeps the page's own title");
  assert.equal(`${location.pathname}${location.search}`, "/study/", "Back pushed nothing");
  assert.deepEqual(stored().open, { kind: "scripture" });
});

test("Panes 1 beside the Notebook hides the pane of tabs and keeps its tabs; 2 brings them back", async () => {
  await boot("http://localhost/study/?notebook");
  assert.deepEqual(rows(), ["Matthew 1 | This verse"]);
  document.querySelector('.desk-count__choice[data-count="1"]').click();
  await settle(40);
  assert.deepEqual(columns().map((c) => c.getAttribute("aria-label")), ["Notebook"], "the own pane alone");
  assert.equal(stored().notebook.count, 1);
  assert.deepEqual(stored().notebook.panes[0].tabs.map((t) => t.kind), ["lit", "verse"], "its tabs kept");
  document.querySelector('.desk-count__choice[data-count="2"]').click();
  await settle(40);
  assert.deepEqual(rows(), ["Matthew 1 | This verse"]);
});

test("an old link's `&layout=reading` is read as its place alone, and what the page read leaves the address (RP-43)", async () => {
  await boot("http://localhost/study/?place=romans-8&layout=reading&from=chat");
  assert.deepEqual(rows(), ["Romans 8", "Notes | Footnotes | This verse | Greek"], "the panes as they were, the LIT tab at the place");
  assert.equal(`${location.pathname}${location.search}`, "/study/?from=chat", "a parameter the page doesn't read is kept");
});

test("the Trash: its own pane alone, no count; / there opens Search in Scripture", async () => {
  await boot("http://localhost/study/?trash");
  assert.ok(own()?.classList.contains("desk-pane--trash"));
  assert.equal(columns().length, 1, "no pane of tabs beside it");
  assert.equal(document.querySelector(".desk-count").hidden, true, "no Panes in the Trash");
  assert.deepEqual(line(), ["Study", "Trash"]);
  assert.equal(document.title, `Trash · ${TITLE}`);
  assert.equal(sideRow("trash").getAttribute("aria-current"), "page");
  assert.equal(`${location.pathname}${location.search}`, "/study/?trash");
  document.dispatchEvent(new window.CustomEvent("lit:desk-search", { cancelable: true, detail: {} }));
  await settle(60);
  assert.equal(own(), null);
  assert.deepEqual(line(), ["Study", "Scripture"]);
  assert.deepEqual(rows(), ["Matthew 1", "Notes | Footnotes | This verse | Greek | Search"], "a Search tab in the working pane");
  const open = tabPanes()[1].querySelector('.desk-tabrow__tabs [role="tab"][aria-selected="true"]');
  assert.equal(open.querySelector(".desk-tabrow__name").textContent, "Search");
  assert.equal(`${location.pathname}${location.search}`, "/study/");
});

test("/ beside the Notebook opens Search in the pane beside its own, which shows", async () => {
  await boot("http://localhost/study/?notebook");
  document.querySelector('.desk-count__choice[data-count="1"]').click();
  await settle(40);
  assert.equal(tabPanes().length, 0);
  document.dispatchEvent(new window.CustomEvent("lit:desk-search", { cancelable: true, detail: {} }));
  await settle(60);
  assert.deepEqual(line(), ["Study", "Notebook"], "the place stays");
  assert.deepEqual(rows(), ["Matthew 1 | This verse | Search"]);
  assert.equal(stored().notebook.count, 2, "the pane beside shows again");
});

test("a sheet's address opens its place: the Sheets pane at the sheet, the line naming it; its menu opens another sheet's place", async () => {
  const ctx = { client: "web/test", contentVersion: "v1" };
  const opCtx = () => ({ now: new Date().toISOString(), ...ctx });
  const store = await openStore({ ctx });
  const alpha = createSheet({ title: "Alpha study", modules: [makeModule("text", { html: "<p>Words</p>" })] }, opCtx());
  await store.save(alpha);
  await new Promise((r) => setTimeout(r, 5));
  const beta = createSheet({ title: "Beta study", modules: [makeModule("text", { html: "<p>More</p>" })] }, opCtx());
  await store.save(beta);
  await boot(`http://localhost/study/?sheet=${encodeURIComponent(alpha.id)}`);
  await until(() => own()?.classList.contains("desk-pane--sheet"), 4000, "the sheet's own pane");
  assert.deepEqual(line(), ["Study", "Sheets", "Alpha study"]);
  assert.equal(document.title, `Alpha study · ${TITLE}`, "the sheet's name first");
  assert.equal(document.querySelector(".desk-titlerow [aria-current]")?.textContent, "Alpha study");
  assert.equal(`${location.pathname}${location.search}`, `/study/?sheet=${encodeURIComponent(alpha.id)}`);
  assert.deepEqual(countChoices(), [1, 2]);
  assert.equal(tabPanes().length, 0, "a sheet in no collection opens with its own pane alone");
  // The line's menu: the other sheet, then New sheet… and All sheets.
  const pick = document.querySelector(".desk-titlerow .place-line__pick");
  assert.equal(pick.getAttribute("aria-haspopup"), "menu");
  pick.click();
  const menu = [...document.querySelectorAll('.desk-tabmenu[aria-label="Sheets"]')].at(-1);
  assert.ok(menu, "the Sheets menu");
  const words = [...menu.querySelectorAll('[role^="menuitem"]')].map((b) => b.textContent.trim());
  assert.deepEqual(words, ["Beta study", "New sheet…", "All sheets"], "each in this page since 11d");
  menu.querySelector(`[data-key="sheet-${beta.id}"]`).click();
  await until(() => line().at(-1) === "Beta study", 4000, "the other sheet's place");
  assert.equal(document.title, `Beta study · ${TITLE}`);
  assert.equal(`${location.pathname}${location.search}`, `/study/?sheet=${encodeURIComponent(beta.id)}`, "pushed");
  const s = stored();
  assert.deepEqual(s.open, { kind: "sheet", id: beta.id });
  assert.deepEqual(s.sheets.map((e) => e.id), [beta.id, alpha.id], "both kept, the last opened first");
  // The first sheet's editor, closed while it asked whether another tab had
  // the sheet open (400 ms), says nothing when its wait ends: the place and
  // its own pane stay as they are.
  const pane = own();
  await settle(900);
  assert.ok(own() === pane, "the same own pane, never made again");
  assert.equal(line().at(-1), "Beta study", "still the second sheet");
  assert.deepEqual(stored().open, { kind: "sheet", id: beta.id });
});

test("the Sheets pane's “Take the Sheets tour” goes to the Sheets page's tour, which no longer runs in Study (Q204)", async () => {
  const ctx = { client: "web/test", contentVersion: "v1" };
  const store = await openStore({ ctx: () => ctx });
  const gamma = createSheet({ title: "Gamma study", modules: [makeModule("text", { html: "<p>Words</p>" })] }, { now: new Date().toISOString(), ...ctx });
  await store.save(gamma);
  await boot(`http://localhost/study/?sheet=${encodeURIComponent(gamma.id)}`);
  await until(() => own()?.querySelector(".desk-sheet__row"), 4000, "the sheet's editor");
  // Study's row has no way to the list (Phase 11c), so the pane shows it when
  // its sheet is deleted, here or in another tab, and the place stays.
  await store.remove(gamma.id);
  await until(() => own().querySelector(".desk-sheet__tour"), 4000, "the list's tour link");
  let went = null;
  window.location.assign = (to) => {
    went = to;
  };
  try {
    own().querySelector(".desk-sheet__tour").click();
    assert.equal(went, "/sheets/?sheet-tour");
  } finally {
    delete window.location.assign;
  }
});

test("All sheets is a place of Study: the list in its own pane, a sheet opened there keeping the pane, and Back to the list (11d)", async () => {
  const ctx = { client: "web/test", contentVersion: "v1" };
  const store = await openStore({ ctx: () => ctx });
  const delta = createSheet({ title: "Delta study", modules: [makeModule("text", { html: "<p>Words</p>" })] }, { now: new Date().toISOString(), ...ctx });
  await store.save(delta);
  await boot("http://localhost/study/?sheets");
  await until(() => own()?.querySelector(`[data-focus-key="open-${delta.id}"]`), 4000, "the list of sheets");
  assert.ok(own().classList.contains("desk-pane--sheet-list"));
  assert.equal(own().getAttribute("aria-label"), "Sheets");
  assert.deepEqual(line(), ["Study", "Sheets"]);
  assert.equal(document.title, `Sheets · ${TITLE}`);
  assert.equal(`${location.pathname}${location.search}`, "/study/?sheets");
  assert.deepEqual(countChoices(), [], "no Panes control: the list is alone, as the Trash is");
  assert.equal(tabPanes().length, 0);
  assert.equal(sideRow("sheets").closest("li").querySelector("[aria-current]")?.textContent, "All sheets", "the sidebar marks All sheets");
  // The line's menu on the list: the sheet, then New sheet…, and no All sheets.
  document.querySelector(".desk-titlerow .place-line__pick").click();
  const menu = [...document.querySelectorAll('.desk-tabmenu[aria-label="Sheets"]')].at(-1);
  // (The store is shared with the tests before, so their sheets are listed too.)
  const words = [...menu.querySelectorAll('[role^="menuitem"]')].map((b) => b.textContent.trim());
  assert.equal(words[0], "Delta study", "the newest first");
  assert.equal(words.at(-1), "New sheet…");
  assert.ok(!words.includes("All sheets"), "no All sheets on the list itself");
  menu.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  // A sheet opened from the list opens its own place in the same pane.
  const pane = own();
  own().querySelector(`[data-focus-key="open-${delta.id}"]`).click();
  await until(() => line().at(-1) === "Delta study", 4000, "the sheet's place");
  assert.ok(own() === pane, "the list's pane, kept");
  assert.ok(own().classList.contains("desk-pane--sheet") && !own().classList.contains("desk-pane--sheet-list"));
  assert.equal(own().getAttribute("aria-label"), "Sheet");
  assert.equal(`${location.pathname}${location.search}`, `/study/?sheet=${encodeURIComponent(delta.id)}`, "pushed");
  assert.deepEqual(stored().open, { kind: "sheet", id: delta.id });
  await until(() => own().querySelector(".desk-sheet__row"), 4000, "its editor");
  // Back is the list again.
  window.happyDOM.setURL("http://localhost/study/?sheets");
  window.dispatchEvent(new window.PopStateEvent("popstate"));
  await until(() => own()?.classList.contains("desk-pane--sheet-list"), 4000, "the list again");
  await until(() => own().querySelector(`[data-focus-key="open-${delta.id}"]`), 4000, "its rows");
  assert.deepEqual(line(), ["Study", "Sheets"]);
  assert.deepEqual(stored().open, { kind: "sheet-list" });
});

test("New sheet… opens the list with its templates; New collection… the list of collections with its form (11d)", async () => {
  await boot("http://localhost/study/?sheets&new");
  await until(() => own()?.querySelector(".desk-sheet__templates:not([hidden])"), 4000, "the templates, open");
  assert.equal(`${location.pathname}${location.search}`, "/study/?sheets", "the address names the list alone");
  // From another place, the sidebar's New… does the same.
  const notebook = sideRow("notebook");
  press(notebook);
  await until(() => own()?.classList.contains("desk-pane--notebook"), 4000, "the Notebook");
  document.querySelector(".desk-side__new").click();
  const menu = [...document.querySelectorAll('.desk-tabmenu[aria-label="New"]')].at(-1);
  menu.querySelector('[data-key="new-collection"]').click();
  await until(() => own()?.classList.contains("desk-pane--collection-list"), 4000, "the list of collections");
  await until(() => own().querySelector(".collection-page__new:not([hidden]) input"), 4000, "its New collection form, open");
  assert.deepEqual(line(), ["Study", "Collections"]);
  assert.equal(`${location.pathname}${location.search}`, "/study/?collections");
  document.querySelector(".desk-side__new").click();
  [...document.querySelectorAll('.desk-tabmenu[aria-label="New"]')].at(-1).querySelector('[data-key="new-sheet"]').click();
  await until(() => own()?.classList.contains("desk-pane--sheet-list"), 4000, "the list of sheets");
  await until(() => own().querySelector(".desk-sheet__templates:not([hidden])"), 4000, "its templates, open");
});
