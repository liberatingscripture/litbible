// Study's places at /study (desk-page.js; Featherboa's Phase 9d,
// SITE-FEATHERBOA.md, "Study and its places" and "What each place shows
// beside it"), the whole page booted in a browser DOM over the real notebook
// store on fake-indexeddb: the Notebook opened from the sidebar (its own pane,
// the pane of tabs beside it, the line, the address, and Back to Scripture),
// the Trash (its own pane alone, no count, and `/` going to Scripture's
// Search), and a sheet's address (the Sheets pane at the sheet, the line
// naming it, the line's menu opening another sheet's place, and its list's
// "Take the Sheets tour" starting the tour in place), and the lists of sheets
// and of collections (Phase 11d: their addresses, a sheet opened from the
// list in the same pane, Back to the list, and New sheet… and New
// collection… opening the templates and the form), a place whose record is
// gone becoming its list (Q352), a collection's place and its line's
// "Collections ▾" (HD-18), and beside a sheet the
// New tab's whole set, whose "Sheet…" and "Collection…" ask which in the
// pick window (Q312). The tab's title names each place but Scripture (Q314). A sheet's address asking it to present
// (`&present`) is test/desk-study-present-arrival-dom.test.js. At the end, a
// label's "Show only" from This verse and a collection (E255).
//
// As in test/desk-study-page-dom.test.js, each boot is a fresh copy of the
// page module over a fresh body, and the copies before it keep their
// listeners; the last boot's run last, so what is kept is its own.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { settle, studyDrawn, window } from "./helpers/browser-env.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";
import { createCollection, itemMember } from "../src/lib/desk-collections.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";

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
  return `<html><body><article class="chapter"><div class="chapter-paragraphs"><p id="${book}-${chapter}-p1"><span data-verse="1"><sup class="vn" id="v1" tabindex="-1">1</sup> The first verse.</span></p></div></article></body></html>`;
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
  // The undo bar is made once and kept (undo-bar.js), as a page keeps it: it
  // stays in the document when the body is made again.
  const bar = document.querySelector(".desk-undo");
  document.body.innerHTML = PAGE;
  if (bar) document.body.append(bar);
  document.title = TITLE;
  run++;
  await import(`../src/scripts/desk/desk-page.js?places=${run}`);
  await studyDrawn();
}

/**
 * Waits out what the copies booted before have started, so none finishes
 * after the next boot has set its address. They keep their listeners
 * (above), and a sheet or a collection written or deleted sets each one's
 * `refreshRecords` going (400ms after the change, at once after a place
 * falls back to its list): one that then forgets a record commits, and its
 * `syncAddress` pushes its own place over the address the next page is
 * about to read (Q352's test, under load). A test that boots again after
 * such a write waits for this first.
 */
const quiet = () => settle(700);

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
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | This verse | Greek"]);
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
  assert.deepEqual(rows(), ["Romans 8", "Notebook | Footnotes | This verse | Greek"], "the panes as they were, the LIT tab at the place");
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
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | This verse | Greek | Search"], "a Search tab in the working pane");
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

test("a sheet deleted becomes All sheets, keeping the pane, whose “Take the Sheets tour” starts the tour in place (Q352, SH-40)", async () => {
  const ctx = { client: "web/test", contentVersion: "v1" };
  const store = await openStore({ ctx: () => ctx });
  const gamma = createSheet({ title: "Gamma study", modules: [makeModule("text", { html: "<p>Words</p>" })] }, { now: new Date().toISOString(), ...ctx });
  await store.save(gamma);
  await boot(`http://localhost/study/?sheet=${encodeURIComponent(gamma.id)}`);
  await until(() => own()?.querySelector(".desk-sheet__row"), 4000, "the sheet's editor");
  // Study's row has no way to the list (Phase 11c), so the pane shows it when
  // its sheet is deleted, here or in another tab, and the place becomes All
  // sheets, keeping the pane (Q352).
  const pane = own();
  await store.remove(gamma.id);
  await until(() => own().querySelector(".desk-sheet__tour"), 4000, "the list's tour link");
  assert.ok(own() === pane, "the pane, kept");
  assert.deepEqual(line(), ["Study", "Sheets"]);
  assert.equal(`${location.pathname}${location.search}`, "/study/?sheets");
  own().querySelector(".desk-sheet__tour").click();
  await until(() => document.documentElement.hasAttribute("data-desk-tour"), 4000, "the tour, running");
  assert.equal(`${location.pathname}${location.search}`, "/study/?sheets", "in place");
  await until(() => document.querySelector(".desk-tour__skip"), 4000, "the tour's card");
  document.querySelector(".desk-tour__skip").click();
  await until(() => !document.documentElement.hasAttribute("data-desk-tour"), 4000, "the tour, ended");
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
  const deltaRow = own().querySelector(`[data-focus-key="open-${delta.id}"]`);
  deltaRow.click();
  deltaRow.dispatchEvent(new deltaRow.ownerDocument.defaultView.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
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

test("Labels from the sidebar: its page in one pane, the line and the address; a label opened there is the Notebook with only what carries it, and Back is the page (E338)", async () => {
  const store = await openStore({ ctx: labelCtx });
  let n = 0;
  const make = (kind, fields) => createRecord(kind, fields, { ...labelCtx(), id: `00000000-0000-4000-9100-${String(++n).padStart(12, "0")}` });
  const advent = await store.save(make("label", { name: "Advent" }));
  const at = { bookKey: "matthew", chapter: 1 };
  const kept = await store.save(make("savedPassage", { ...at, verse: 1, endVerse: 1, labels: [advent.id] }));
  const other = await store.save(make("savedPassage", { ...at, verse: 2, endVerse: 2 }));
  await boot();
  press(sideRow("labels"));
  await until(() => own()?.querySelector('.desk-label-list [role="option"]'), 4000, "the page of labels");
  assert.ok(own().classList.contains("desk-pane--label-list"));
  assert.equal(own().getAttribute("aria-label"), "Labels");
  assert.deepEqual(line(), ["Study", "Labels"]);
  assert.equal(document.title, `Labels · ${TITLE}`);
  assert.equal(`${location.pathname}${location.search}`, "/study/?labels");
  assert.equal(sideRow("labels").getAttribute("aria-current"), "page");
  assert.deepEqual(countChoices(), [], "one pane, as the lists have");
  assert.equal(tabPanes().length, 0);
  assert.deepEqual(stored().open, { kind: "label-list" });

  const row = own().querySelector('[role="option"]');
  press(row);
  row.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
  await until(() => line().at(-1) === "Notebook", 4000, "the Notebook's place");
  assert.equal(`${location.pathname}${location.search}`, "/study/?notebook");
  const button = () => own().querySelector('[data-filter="labelId"]');
  await until(() => button()?.textContent.trim() === "Advent", 4000, "Label ▾ naming it");
  assert.deepEqual([...own().querySelectorAll('.desk-nb__list [role="option"]')].map((r) => r.dataset.id), [kept.id]);
  assert.ok(document.activeElement === button(), "focus on its Label ▾");

  window.happyDOM.setURL("http://localhost/study/?labels");
  window.dispatchEvent(new window.PopStateEvent("popstate"));
  await until(() => own()?.querySelector(".desk-label-list"), 4000, "the page again");
  assert.deepEqual(line(), ["Study", "Labels"]);
  for (const r of [kept, other, advent]) await store.remove(r.id);
  await quiet();
});

test("an old /notebook#labels arrives at the page of labels, and #labels in the Notebook goes there (E338)", async () => {
  await boot("http://localhost/study/?notebook#labels");
  await until(() => own()?.querySelector(".desk-label-list"), 4000, "the page of labels");
  assert.equal(`${location.pathname}${location.search}${location.hash}`, "/study/?labels");
  assert.deepEqual(line(), ["Study", "Labels"]);

  await quiet();
  await boot("http://localhost/study/?notebook");
  await until(() => own()?.querySelector(".desk-nb__count, .desk-nb"), 4000, "the Notebook");
  window.happyDOM.setURL("http://localhost/study/?notebook#labels");
  window.dispatchEvent(new window.Event("hashchange"));
  await until(() => own()?.querySelector(".desk-label-list"), 4000, "the page of labels");
  assert.equal(`${location.pathname}${location.search}${location.hash}`, "/study/?labels");
  await quiet();
});

test("a place whose sheet or collection is gone becomes its list in the same history entry, and one never shown says so; ‹ All collections is a new entry (Q352)", async () => {
  const ctx = { client: "web/test", contentVersion: "v1" };
  const opCtx = () => ({ now: new Date().toISOString(), ...ctx });
  const store = await openStore({ ctx });
  const said = () => document.querySelector(".desk-undo__text")?.textContent;
  // Count the entries the page pushes; replacing one adds none.
  const realPush = window.history.pushState;
  let pushes = 0;
  window.history.pushState = function (...args) {
    pushes++;
    return realPush.apply(this, args);
  };
  try {
    // An old link to a sheet long gone: the list of sheets, the address and
    // the saved place with it, and the undo bar saying why.
    await boot("http://localhost/study/?sheet=gone-sheet-1");
    await until(() => own()?.classList.contains("desk-pane--sheet-list"), 4000, "the list of sheets");
    assert.deepEqual(line(), ["Study", "Sheets"]);
    assert.equal(`${location.pathname}${location.search}`, "/study/?sheets");
    assert.equal(document.title, `Sheets · ${TITLE}`);
    assert.deepEqual(stored().open, { kind: "sheet-list" });
    assert.equal(said(), "That sheet isn’t in this browser’s Notebook. It may have been deleted.");
    assert.equal(pushes, 0, "the arrival's entry, replaced");

    // The same for a collection: no “Collection not found,” no “Untitled collection.”
    await quiet();
    await boot("http://localhost/study/?collection=gone-collection-1");
    await until(() => own()?.classList.contains("desk-pane--collection-list"), 4000, "the list of collections");
    assert.deepEqual(line(), ["Study", "Collections"]);
    assert.equal(`${location.pathname}${location.search}`, "/study/?collections");
    assert.equal(document.title, `Collections · ${TITLE}`);
    assert.equal(own().querySelector("h3")?.textContent, "Collections");
    assert.equal(said(), "That collection isn’t in this browser’s Notebook. It may have been deleted.");
    assert.equal(pushes, 0);

    // Deleted in its place: the list in the same entry, the pane kept, and
    // the undo bar keeping its Undo.
    const hymns = createCollection({ name: "Hymns in Luke" }, opCtx());
    await store.save(hymns);
    await quiet();
    await boot(`http://localhost/study/?collection=${encodeURIComponent(hymns.id)}`);
    await until(() => own()?.querySelector(".collection-page__actions"), 4000, "the collection's place");
    assert.deepEqual(line(), ["Study", "Collections", "Hymns in Luke"]);
    const pane = own();
    // Delete waits in More (E309).
    own().querySelector(".collection-page__more").click();
    [...document.querySelectorAll("[role=menuitem]")].find((b) => b.textContent.trim() === "Delete").click();
    await until(() => own()?.classList.contains("desk-pane--collection-list"), 4000, "the list, after Delete");
    assert.ok(own() === pane, "the pane, kept");
    assert.equal(`${location.pathname}${location.search}`, "/study/?collections");
    assert.deepEqual(stored().open, { kind: "collection-list" });
    assert.equal(said(), "Hymns in Luke deleted.");
    assert.ok(document.querySelector(".desk-undo__undo:not([hidden])"), "Undo, still offered");
    assert.equal(pushes, 0);

    // “‹ All collections,” pressed: the list's place as a new entry, so Back
    // returns to the collection.
    const psalms = createCollection({ name: "Psalms in the Gospels" }, opCtx());
    await store.save(psalms);
    await quiet();
    await boot(`http://localhost/study/?collection=${encodeURIComponent(psalms.id)}`);
    await until(() => own()?.querySelector(".collection-page__actions"), 4000, "the other collection's place");
    [...own().querySelectorAll(".desk-sheet__top button")].find((b) => b.textContent.trim() === "All collections").click();
    await until(() => own()?.classList.contains("desk-pane--collection-list"), 4000, "the list, asked for");
    assert.equal(`${location.pathname}${location.search}`, "/study/?collections");
    assert.equal(pushes, 1, "a new entry");
    assert.notEqual(said(), "That collection isn’t in this browser’s Notebook. It may have been deleted.");
  } finally {
    window.history.pushState = realPush;
  }
});

test("a collection's place: the line names it, and “Collections ▾” lists the others, New collection…, and All collections, each opening here (HD-18, ST-66)", async () => {
  const ctx = { client: "web/test", contentVersion: "v1" };
  const opCtx = () => ({ now: new Date().toISOString(), ...ctx });
  const store = await openStore({ ctx });
  const kilo = createCollection({ name: "Kilo readings" }, opCtx());
  await store.save(kilo);
  await new Promise((r) => setTimeout(r, 5));
  const lima = createCollection({ name: "Lima readings" }, opCtx());
  await store.save(lima);
  await quiet();
  await boot(`http://localhost/study/?collection=${encodeURIComponent(lima.id)}`);
  await until(() => own()?.querySelector(".collection-page__actions"), 4000, "the collection's place");
  assert.deepEqual(line(), ["Study", "Collections", "Lima readings"]);
  assert.equal(document.title, `Lima readings · ${TITLE}`);
  assert.equal(document.querySelector(".desk-titlerow [aria-current]")?.textContent, "Lima readings");
  // The menu is the group's part of the line, as a sheet's is “Sheets ▾.”
  const pick = () => document.querySelector(".desk-titlerow .place-line__pick");
  assert.equal(pick().getAttribute("aria-haspopup"), "menu");
  assert.match(pick().textContent, /Collections/);
  pick().click();
  const menu = () => [...document.querySelectorAll('.desk-tabmenu[aria-label="Collections"]')].at(-1);
  // (The store is shared with the tests before, so their collections are listed too.)
  const words = [...menu().querySelectorAll('[role^="menuitem"]')].map((b) => b.textContent.trim());
  assert.equal(words[0], "Kilo readings", "the others, the newest first");
  assert.ok(!words.includes("Lima readings"), "never the one open");
  assert.deepEqual(words.slice(-2), ["New collection…", "All collections"]);
  menu().querySelector(`[data-key="collection-${kilo.id}"]`).click();
  await until(() => line().at(-1) === "Kilo readings", 4000, "the other collection's place");
  assert.equal(`${location.pathname}${location.search}`, `/study/?collection=${encodeURIComponent(kilo.id)}`);
  pick().click();
  menu().querySelector('[data-key="all"]').click();
  await until(() => own()?.classList.contains("desk-pane--collection-list"), 4000, "All collections");
  assert.deepEqual(line(), ["Study", "Collections"]);
  assert.equal(`${location.pathname}${location.search}`, "/study/?collections");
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

test("beside a sheet a New tab lists its whole set, and “Sheet…” and “Collection…” ask which in the pick window, then open it there (Q312)", async () => {
  const ctx = { client: "web/test", contentVersion: "v1" };
  const opCtx = () => ({ now: new Date().toISOString(), ...ctx });
  const store = await openStore({ ctx });
  const tick = () => new Promise((r) => setTimeout(r, 5));
  const wild = createCollection({ name: "Wilderness" }, opCtx());
  await store.save(wild);
  await tick();
  const foxtrot = createSheet({ title: "Foxtrot study", modules: [makeModule("text", { html: "<p>Words</p>" })] }, opCtx());
  await store.save(foxtrot);
  await tick();
  const echo = createSheet({ title: "Echo study", modules: [makeModule("question", { html: "<p>What do you hear?</p>" })] }, opCtx());
  await store.save(echo);
  await tick();
  await store.save({ ...createSheet({ title: "Echo template", modules: [makeModule("text")] }, opCtx()), isTemplate: true });
  await boot(`http://localhost/study/?sheet=${encodeURIComponent(foxtrot.id)}`);
  await until(() => own()?.classList.contains("desk-pane--sheet"), 4000, "the sheet's own pane");
  assert.equal(tabPanes().length, 0, "in no collection, the sheet starts alone");
  press([...document.querySelectorAll(".desk-count__choice")].find((b) => b.dataset.count === "2" || b.textContent === "2"));
  await until(() => tabPanes()[0]?.querySelector(".desk-pane__offer-item"), 4000, "the New tab beside it");
  const offers = () => [...tabPanes()[0].querySelectorAll(".desk-pane__offer-item")];
  assert.deepEqual(
    offers().map((b) => b.textContent),
    ["The LIT", "Search", "Notebook", "Collection…", "Sheet…"],
    "the place's set (ST-53), the two to choose with their ellipses",
  );

  // Sheet…: the window lists the reader's sheets, newest first, without this one or a template.
  const sheetOffer = offers().find((b) => b.dataset.kind === "sheet");
  sheetOffer.click();
  await until(() => document.querySelector(".desk-pick"), 4000, "the pick window");
  const win = () => document.querySelector(".desk-pick");
  assert.match(win().textContent, /Choose sheet/);
  assert.match(win().querySelector(".desk-pick__lead").textContent, /^Choose the sheet to open beside this one\.$/);
  const names = () => [...win().querySelectorAll(".desk-pick__row .desk-pick__name")].map((n) => n.textContent);
  assert.equal(names()[0], "Echo study", "the newest sheet first (the template is newer, and not listed)");
  assert.ok(!names().includes("Foxtrot study"), "never the place's own sheet");
  assert.ok(!names().includes("Echo template"), "never a template");
  assert.match(win().querySelector(".desk-pick__row .desk-pick__detail")?.textContent ?? "", /^Changed /);
  // Escape in an empty box closes it, and focus goes back to the offer pressed.
  win().querySelector(".desk-pick__filter").dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  await until(() => !document.querySelector(".desk-pick"), 4000, "the window closed");
  assert.ok(document.activeElement === sheetOffer, "focus back on Sheet…");

  sheetOffer.click();
  await until(() => document.querySelector(".desk-pick"), 4000, "the pick window again");
  [...win().querySelectorAll(".desk-pick__row")].find((b) => b.textContent.includes("Echo study")).click();
  await until(() => rows()[0] === "Echo study", 4000, "the Sheet tab in that pane");
  assert.ok(!document.querySelector(".desk-pick"), "a pick closes the window");
  await until(() => tabPanes()[0].querySelector(".desk-beside__lede"), 4000, "the tab's first line");
  assert.equal(tabPanes()[0].querySelector(".desk-beside__lede").textContent, "A sheet to copy from");
  assert.equal(document.activeElement?.getAttribute("role"), "tab", "its tab focused");
  assert.equal(document.activeElement.querySelector(".desk-tabrow__name")?.textContent, "Echo study");
  const sheetTab = stored().sheets.find((e) => e.id === foxtrot.id);
  assert.ok(sheetTab, "the place is kept");

  // Collection…, from More's "Open in this pane," now the pane has a tab: the window opens under More.
  const more = tabPanes()[0].querySelector(".desk-tabrow__more");
  more.click();
  const moreMenu = [...document.querySelectorAll('.desk-tabmenu[aria-label="More"]')].at(-1);
  moreMenu.querySelector('[data-key="open"]').click();
  const sub = [...document.querySelectorAll('.desk-tabmenu[aria-label="Open in this pane"]')].at(-1);
  const subWords = [...sub.querySelectorAll('[role^="menuitem"]')].map((b) => b.textContent.trim());
  assert.deepEqual(subWords, ["The LIT", "Search", "Notebook", "Collection…", "Sheet…"]);
  sub.querySelector('[data-key="open-collection"]').click();
  await until(() => document.querySelector(".desk-pick"), 4000, "the pick window for collections");
  assert.match(win().textContent, /Choose collection/);
  assert.equal(win().querySelector(".desk-pick__lead").textContent, "Choose the collection to open beside this sheet.");
  [...win().querySelectorAll(".desk-pick__row")].find((b) => b.textContent.includes("Wilderness")).click();
  await until(() => rows()[0] === "Echo study | Wilderness", 4000, "the Collection tab after it");
  const ledes = () => [...tabPanes()[0].querySelectorAll(".desk-beside__lede")].map((p) => p.textContent);
  await until(() => ledes().includes("A collection this sheet isn’t in"), 4000, "its first line");
  assert.equal(document.activeElement.querySelector(".desk-tabrow__name")?.textContent, "Wilderness", "its tab focused");

  // Choosing a sheet already open beside brings its tab forward, adding none.
  more.click();
  [...document.querySelectorAll('.desk-tabmenu[aria-label="More"]')].at(-1).querySelector('[data-key="open"]').click();
  [...document.querySelectorAll('.desk-tabmenu[aria-label="Open in this pane"]')].at(-1).querySelector('[data-key="open-sheet"]').click();
  await until(() => document.querySelector(".desk-pick"), 4000, "the pick window once more");
  [...win().querySelectorAll(".desk-pick__row")].find((b) => b.textContent.includes("Echo study")).click();
  await until(() => document.activeElement?.querySelector?.(".desk-tabrow__name")?.textContent === "Echo study", 4000, "Echo study's tab forward");
  assert.equal(rows()[0], "Echo study | Wilderness", "no second tab");
});

test("with nothing to list, “Sheet…” and “Collection…” say so and open no window (Q312)", async () => {
  // A notebook of its own, holding the one sheet: the page opens the global's store at each boot.
  globalThis.indexedDB = new IDBFactory();
  const ctx = { client: "web/test", contentVersion: "v1" };
  const store = await openStore({ ctx });
  const golf = createSheet({ title: "Golf study", modules: [makeModule("text", { html: "<p>Words</p>" })] }, { now: new Date().toISOString(), ...ctx });
  await store.save(golf);
  await boot(`http://localhost/study/?sheet=${encodeURIComponent(golf.id)}`);
  await until(() => own()?.classList.contains("desk-pane--sheet"), 4000, "the sheet's own pane");
  press([...document.querySelectorAll(".desk-count__choice")].find((b) => b.dataset.count === "2" || b.textContent === "2"));
  await until(() => tabPanes()[0]?.querySelector(".desk-pane__offer-item"), 4000, "the New tab beside it");
  const offer = (kind) => tabPanes()[0].querySelector(`.desk-pane__offer-item[data-kind="${kind}"]`);
  const said = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
  offer("sheet").click();
  await until(() => said() === "You have no other sheets yet.", 4000, "the notice for sheets");
  assert.ok(!document.querySelector(".desk-pick"), "no window");
  offer("collection").click();
  await until(() => said() === "You have no collections yet.", 4000, "the notice for collections");
  assert.ok(!document.querySelector(".desk-pick"), "no window");
});

const labelCtx = () => ({ now: new Date().toISOString(), client: "web/test", contentVersion: "v1" });

/** A bookmark labeled Advent on Matthew 1:1, and one labeled Lent on 2:1; `clean` takes them out again. */
async function keptLabels() {
  const store = await openStore({ ctx: labelCtx });
  let n = 0;
  const make = (kind, fields) => createRecord(kind, fields, { ...labelCtx(), id: `00000000-0000-4000-9000-${String(++n).padStart(12, "0")}` });
  const advent = await store.save(make("label", { name: "Advent" }));
  const lent = await store.save(make("label", { name: "Lent" }));
  const mark = await store.save(make("bookmark", { bookKey: "matthew", chapter: 1, verse: 1, labels: [advent.id] }));
  const other = await store.save(make("bookmark", { bookKey: "matthew", chapter: 2, verse: 1, labels: [lent.id] }));
  return {
    mark,
    other,
    clean: async () => {
      for (const r of [mark, other, advent, lent]) await store.remove(r.id);
      await settle(60);
    },
  };
}

/** Press a tab of Study's by its name, and the label's chip in This verse, then “Show only Advent.” */
async function showOnlyAdvent() {
  const tabs = [...document.querySelectorAll('.desk-tabrow__tabs [role="tab"]')];
  press(tabs.find((t) => t.querySelector(".desk-tabrow__name").textContent === "This verse"));
  const pane = () => tabPanes().find((p) => p.querySelector(".desk-verse__mine .kit-chip"));
  await until(() => pane(), 4000, "the bookmark's chip in This verse");
  press(pane().querySelector(".desk-verse__mine .kit-chip"));
  const line = [...document.querySelectorAll("#deskChipMenu [role=menuitem]")].find((l) => l.textContent.trim() === "Show only Advent");
  assert.ok(line, "Show only Advent is offered");
  press(line);
}

test("a label's Show only in This verse brings the Notebook tab forward, narrowed, or opens one beside its chapter (E255)", async () => {
  const kept = await keptLabels();
  await boot();
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | This verse | Greek"]);
  await showOnlyAdvent();
  const open = () => tabPanes()[1].querySelector('[role="tab"][aria-selected="true"] .desk-tabrow__name').textContent;
  assert.equal(open(), "Notebook", "the Notebook tab comes forward");
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | This verse | Greek"], "no other is opened");
  const label = () => tabPanes()[1].querySelector('[data-filter="labelId"]');
  await until(() => label() && !label().hidden && label().textContent.trim() === "Advent", 4000, "Label ▾ to say Advent");
  await until(() => document.activeElement === label(), 4000, "focus on Label ▾");
  assert.deepEqual([...tabPanes()[1].querySelectorAll(".desk-list > .desk-item")].map((li) => li.dataset.id), [kept.mark.id]);

  // With no Notebook tab, one opens in the working pane.
  const close = [...tabPanes()[1].querySelectorAll('[role="tab"]')].find((t) => t.querySelector(".desk-tabrow__name").textContent === "Notebook");
  close.focus();
  close.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Delete", bubbles: true, cancelable: true }));
  await settle(60);
  assert.deepEqual(rows(), ["Matthew 1", "Footnotes | This verse | Greek"]);
  await showOnlyAdvent();
  assert.deepEqual(rows(), ["Matthew 1", "Footnotes | This verse | Greek | Notebook"]);
  assert.equal(open(), "Notebook");
  await until(() => label() && !label().hidden && label().textContent.trim() === "Advent", 4000, "the new tab's Label ▾");
  await until(() => document.activeElement === label(), 4000, "focus on the new tab's Label ▾");
  await kept.clean();
  await quiet();
});

test("in a collection, a label's Show only opens a Notebook tab at the bookmark's chapter, narrowed, and the same one comes forward again (E255)", async () => {
  const kept = await keptLabels();
  const store = await openStore({ ctx: labelCtx });
  const mike = createCollection({ name: "Mike readings", members: [itemMember(kept.other.id)] }, labelCtx());
  await store.save(mike);
  await quiet();
  await boot(`http://localhost/study/?collection=${encodeURIComponent(mike.id)}`);
  await until(() => own()?.querySelector(".desk-np-row .kit-chip"), 4000, "the bookmark's chip");
  const ask = async () => {
    press(own().querySelector(".desk-np-row .kit-chip"));
    const line = [...document.querySelectorAll("#deskChipMenu [role=menuitem]")].find((l) => l.textContent.trim() === "Show only Lent");
    assert.ok(line, "Show only Lent is offered");
    press(line);
  };
  const tabs = () => [...document.querySelectorAll(".desk-tabrow__name")].map((n) => n.textContent);
  const before = tabs();
  await ask();
  const label = () => [...document.querySelectorAll('.desk-pane [data-filter="labelId"]')].find((b) => !b.closest("[hidden]") && !b.hidden);
  await until(() => label()?.textContent.trim() === "Lent", 4000, "Label ▾ to say Lent");
  await until(() => document.activeElement === label(), 4000, "focus on Label ▾");
  const pane = label().closest(".desk-pane");
  assert.deepEqual([...pane.querySelectorAll(".desk-list > .desk-item")].map((li) => li.dataset.id), [kept.other.id]);
  assert.equal(tabs().length, before.length + 1, "one tab is opened");
  assert.equal(`${location.pathname}${location.search}`.startsWith(`/study/?collection=${encodeURIComponent(mike.id)}`), true, "the collection stays");
  // Asked again, the tab that shows the chapter comes forward: no second one.
  await ask();
  await until(() => document.activeElement === label(), 4000, "focus on Label ▾ again");
  assert.equal(tabs().length, before.length + 1);
  await store.remove(mike.id);
  await kept.clean();
  await quiet();
});

test("beside the Notebook's own list, a label's Show only in This verse narrows that list (E255)", async () => {
  const kept = await keptLabels();
  await boot();
  press(sideRow("notebook"));
  await settle(60);
  assert.deepEqual(rows(), ["Matthew 1 | This verse"]);
  const ids = () => [...own().querySelectorAll('.desk-nb__list [role="option"]')].map((r) => r.dataset.id);
  await until(() => ids().length === 2, 4000, "the Notebook's two rows");
  await showOnlyAdvent();
  const label = own().querySelector('[data-filter="labelId"]');
  assert.equal(label.textContent.trim(), "Advent");
  assert.deepEqual(ids(), [kept.mark.id]);
  assert.ok(document.activeElement === label, "focus on its Label ▾");
  assert.deepEqual(rows(), ["Matthew 1 | This verse"], "no tab is opened");
  await kept.clean();
  await quiet();
});
