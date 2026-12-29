// test/desk-sheet-tour.test.js
//
// The Sheets tour (STUDY-DESK-FIXES.md E63) in Study (Featherboa's Phase 13;
// SH-40; sheets/sheet-tour.js), the whole page booted in a browser DOM over
// the real notebook store on fake-indexeddb: `?sheet-tour` on /study starts
// it in the list of sheets, in a pane of its own; its eight steps show the
// list, the templates, and the tour's sheet with its parts, passage, blanks,
// add row, and row of commands; and at its end the reader's place is back,
// with nothing written but the tour's seen list, not the tour's sheet and not
// Study's layout. Started from the list's "Take the Sheets tour," it ends
// with focus on that link, drawn again. Then what code reading still holds:
// the tour stores nothing else, the editor's example mode writes nothing,
// and the rules a chapter page loads (desk-first-use.mjs) bring no sheet
// module with them.
//
// As in test/desk-study-places-dom.test.js, each boot is a fresh copy of the
// page module over a fresh body, and the copies before it keep their
// listeners (desk-page.js starts the tour only where its page shows).

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { settle, studyDrawn, window } from "./helpers/browser-env.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";
import { SHEET_TOUR_KEY, SHEET_TOUR_LINK, SHEET_TOUR_STEPS } from "../src/lib/desk-first-use.mjs";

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

const { STATE_KEY } = await import("../src/lib/desk-study.mjs");
const { openStore } = await import("../src/scripts/desk/store.js");

const PAGE = `
<header class="site-header"></header>
<main><div class="desk-page"><h1 class="sr-only">Study</h1><script type="application/json" id="desk-drafts">{}</script>
<div data-desk-page><p class="desk-page__loading">Loading Study…</p></div></div></main>`;

// Every chapter's page, two verses: the tour's passage reads its words here.
const chapterPage = (path) => {
  const [, book, chapter] = /^\/([a-z0-9]+)-(\d+)\/$/.exec(path) ?? [null, "john", "1"];
  return `<html><body><article class="chapter"><div class="chapter-paragraphs"><p id="${book}-${chapter}-p1"><span data-verse="1"><sup class="vn">1</sup> The first verse.</span> <span data-verse="2"><sup class="vn">2</sup> The second verse.</span></p></div></article></body></html>`;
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

let run = 0;
async function boot(url) {
  window.happyDOM.setURL(url);
  document.documentElement.setAttribute("data-desk", "on");
  const bar = document.querySelector(".desk-undo");
  document.body.innerHTML = PAGE;
  if (bar) document.body.append(bar);
  run++;
  await import(`../src/scripts/desk/desk-page.js?sheet-tour=${run}`);
  await studyDrawn();
}

/** Waits until `fn()` is truthy, or fails after `ms`. */
async function until(fn, ms = 4000, what = "the condition") {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

const ctx = { client: "web/test", contentVersion: "v1" };

beforeEach(async () => {
  localStorage.clear();
  sessionStorage.clear();
  // Study's own tour stays out of the way.
  localStorage.setItem("lit-desk-page-tour", JSON.stringify(["never"]));
  // Settle what a copy booted before may still be doing.
  await settle(300);
});

const touring = () => document.documentElement.hasAttribute("data-desk-tour");
const card = () => document.querySelector(".desk-tour");

// A test that failed mid-tour leaves it running, and no tour starts over
// another (TR7-6), so the next test would fail too.
afterEach(async () => {
  if (!touring()) return;
  card()?.querySelector(".desk-tour__skip")?.click();
  await until(() => !touring(), 2000, "the tour, ended").catch(() => {});
});
const title = () => card()?.querySelector(".desk-tour__title")?.textContent ?? "";
const own = () => document.querySelector(".desk-ws__panes > .desk-pane--own");

/** The notebook's records, as a plain list to compare. */
async function records(store) {
  return JSON.stringify((await store.all()).map((r) => [r.id, r.kind, r.modified]).sort());
}

/** Presses Next, and waits for the step after `was` to show. */
async function next(was) {
  card().querySelector(".desk-tour__next").click();
  await until(() => title() !== was, 6000, `the step after “${was}”`);
}

test("`?sheet-tour` starts the Sheets tour in the list of sheets, which walks its eight steps and leaves nothing behind", async () => {
  const store = await openStore({ ctx: () => ctx });
  const alpha = createSheet({ title: "Alpha study", modules: [makeModule("text", { html: "<p>Words</p>" })] }, { now: new Date().toISOString(), ...ctx });
  await store.save(alpha);
  const before = await records(store);

  await boot("http://localhost/study/?sheet-tour");
  // The address keeps Study's place: the parameter is read and taken off.
  assert.equal(`${location.pathname}${location.search}`, "/study/");
  const layout = localStorage.getItem(STATE_KEY);
  await until(touring, 4000, "the tour, running");
  await until(() => title(), 4000, "the first card");

  // In the list of sheets, in a pane made for the tour.
  assert.equal(own()?.classList.contains("desk-pane--sheet-list"), true, "the list's place");
  assert.equal(`${location.pathname}${location.search}`, "/study/", "the address doesn't follow the tour");
  // Seen from the moment it starts.
  const seen = JSON.parse(localStorage.getItem(SHEET_TOUR_KEY));
  for (const s of SHEET_TOUR_STEPS) assert.equal(seen.includes(s.id), true, s.id);

  const titles = [];
  for (const [i, step] of SHEET_TOUR_STEPS.entries()) {
    assert.equal(title(), step.title, `step ${i + 1}`);
    titles.push(title());
    // What each step shows is on the page, once its act has opened it: the
    // card takes the step's words first, then waits for the act (tour-runner.js).
    if (step.id === "list") await until(() => own()?.querySelector(".desk-sheet__list-head"), 4000, "the list's head");
    if (step.id === "templates") await until(() => own()?.querySelector(".desk-sheet__templates")?.hidden === false, 4000, "the templates, open");
    if (step.id === "parts") {
      await until(() => own()?.querySelector(".desk-sheet__page"), 4000, "the tour's sheet, drawn as its page");
      await until(() => own()?.querySelector(".desk-sheet__module[data-chosen]"), 4000, "its first part, chosen");
    }
    if (step.id === "blanks") {
      await until(() => own().querySelector(".desk-sheet__module--passage[data-chosen]"), 4000, "the tour's passage, chosen");
    }
    if (step.id === "present") {
      const present = () => [...(own()?.querySelectorAll(".desk-sheet__top-end button") ?? [])].some((b) => b.textContent.trim() === "Present");
      await until(present, 4000, "the sheet's row");
    }
    // Saving stays off for the whole run.
    assert.equal(localStorage.getItem(STATE_KEY), layout, `Study's layout, unwritten at ${step.id}`);
    assert.equal(await records(store), before, `no record written at ${step.id}`);
    if (i < SHEET_TOUR_STEPS.length - 1) await next(step.title);
  }
  assert.equal(titles.length, 8);

  // "Done": the reader's place back, Scripture, and nothing kept of the tour.
  assert.equal(card().querySelector(".desk-tour__next").textContent, "Done");
  card().querySelector(".desk-tour__next").click();
  await until(() => !touring(), 4000, "the tour, ended");
  assert.equal(own(), null, "the list's place gone");
  assert.equal(`${location.pathname}${location.search}`, "/study/");
  assert.equal(await records(store), before, "the tour's sheet was never written");
  assert.equal(JSON.parse(localStorage.getItem(STATE_KEY)).open?.kind ?? "scripture", "scripture", "the reader's state, as it was");
});

test("the list's “Take the Sheets tour” starts it in place, and focus comes back to it at the end", async () => {
  await boot("http://localhost/study/?sheets");
  await until(() => own()?.querySelector(".desk-sheet__tour"), 4000, "the list's tour link");
  const pane = own();
  own().querySelector(".desk-sheet__tour").click();
  await until(touring, 4000, "the tour, running");
  await until(() => title() === SHEET_TOUR_STEPS[0].title, 4000, "the first card");
  assert.ok(own() !== pane, "a pane of the tour's own");
  card().querySelector(".desk-tour__skip").click();
  await until(() => !touring(), 4000, "the tour, ended");
  assert.equal(own()?.classList.contains("desk-pane--sheet-list"), true, "the list, back");
  assert.equal(`${location.pathname}${location.search}`, "/study/?sheets");
  await until(() => document.activeElement?.classList.contains("desk-sheet__tour"), 2000, "focus on the list's link");
  assert.equal(own().contains(document.activeElement), true, "the link drawn again, in the reader's pane");
});

test("a template picked from the list during the tour becomes the tour's sheet, never written", async () => {
  const store = await openStore({ ctx: () => ctx });
  const before = await records(store);
  await boot("http://localhost/study/?sheet-tour");
  await until(() => title() === SHEET_TOUR_STEPS[1].title || title() === SHEET_TOUR_STEPS[0].title, 5000, "the tour");
  if (title() === SHEET_TOUR_STEPS[0].title) await next(SHEET_TOUR_STEPS[0].title);
  // The templates step: the reader picks one.
  await until(() => own()?.querySelector(".desk-sheet__templates:not([hidden]) button"), 4000, "a template to pick");
  const choice = own().querySelector(".desk-sheet__templates button");
  choice.click();
  await until(() => own().querySelector(".desk-sheet__page"), 4000, "the sheet from the template");
  // The next step works on that sheet, still in memory.
  await next(SHEET_TOUR_STEPS[1].title);
  assert.equal(title(), SHEET_TOUR_STEPS[2].title);
  assert.equal(await records(store), before, "nothing written");
  card().querySelector(".desk-tour__skip").click();
  await until(() => !touring(), 4000, "the tour, ended");
  assert.equal(await records(store), before, "nor at the end");
});

test("the Study tour's Sheets card and the help page lead to the tour in Study", () => {
  assert.equal(SHEET_TOUR_LINK, "/study/?sheet-tour");
  const help = readFileSync(new URL("../src/pages/help.astro", import.meta.url), "utf8");
  assert.match(help, /href="\/study\/\?sheet-tour"/);
  assert.doesNotMatch(help, /\/sheets\/\?sheet-tour/);
});

// Comments name what the code must not do, so they are left out of the checks.
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const code = (path) => read(path).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

test("the Sheets tour stores only its seen list, through first-use.js, and writes no record", () => {
  const tour = code("src/scripts/desk/sheets/sheet-tour.js");
  assert.doesNotMatch(tour, /localStorage\./);
  assert.doesNotMatch(tour, /sessionStorage\./);
  assert.doesNotMatch(tour, /\bstore\.(save|change|remove|commit|writeNow)\b/);
  assert.match(tour, /import \{[^}]*\bsaveSheetTourList\b[^}]*\} from "\.\.\/first-use\.js"/);
  // The sheet it shows is the editor's example, made in memory, and the
  // page's saving is frozen while it runs.
  assert.match(tour, /\.setExample\(true\)/);
  assert.match(tour, /api\.freeze\(true\)/);
});

test("the sheet editor's example mode changes nothing in the store", () => {
  const editor = code("src/scripts/desk/sheets/sheet-editor.js");
  // A change to the unwritten sheet in example mode is made in memory, before
  // anything is written (and a shared sheet, Phase 11d, takes none at all).
  assert.match(editor, /if \(destroyed \|\| !sheet \|\| shared\) return Promise\.resolve\(false\);\s*if \(example && draft\) return Promise\.resolve\(changeInMemory\(/);
  // And a new sheet is never written while it is on: not by a change, a
  // command of the sheet's row (Print…, Share…, Present, More's), or an add
  // from another pane.
  assert.match(editor, /function persistDraft\(\) \{\s*if \(!draft \|\| example\) return;/);
  const inMemory = editor.slice(editor.indexOf("function changeInMemory"), editor.indexOf("function failed"));
  assert.ok(inMemory.length > 0);
  assert.doesNotMatch(inMemory, /\bstore\./);
});

test("the tours' rules import no sheet module, so a chapter page loads none", () => {
  const rules = code("src/lib/desk-first-use.mjs");
  for (const m of rules.matchAll(/^import [^;]*? from "([^"]+)"/gm)) {
    assert.doesNotMatch(m[1], /sheet/, m[1]);
  }
});

test("the Sheets page hosts no tour: its address forwards to Study, which starts it", () => {
  assert.doesNotMatch(code("src/scripts/desk/sheets/sheet-page.js"), /sheet-tour/);
  assert.doesNotMatch(code("src/scripts/desk/desk-page.js"), /\/sheets\/\?sheet-tour/);
});
