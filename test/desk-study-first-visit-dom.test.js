// Study's first visit at /study (desk-page.js, tab-mine.js, sidebar.js,
// first-use.js; Featherboa's Phase 13b, SITE-FEATHERBOA.md, "First visit,
// signing in, and sync"; AC-01 to AC-05, NX-08, NX-18 to NX-20), the whole
// page booted in a browser DOM over the real notebook store on
// fake-indexeddb: a new reader's Notes tab is the empty state, the sidebar's
// "Start here" standing aside for it; its three ways (the LIT tab's passage
// field, the list of sheets with its templates, Study's tour); nothing
// offering the tour unasked; and the first record a reader makes, which
// brings back the ordinary Notes and Start here at the sidebar's head.
//
// As in test/desk-study-places-dom.test.js, each boot is a fresh copy of the
// page module over a fresh body, and the copies before it keep their
// listeners. Every test here starts from an empty notebook (`emptyNotebook`).

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { settle, window } from "./helpers/browser-env.mjs";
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

let run = 0;
async function boot(url = "http://localhost/study/") {
  window.happyDOM.setURL(url);
  document.documentElement.setAttribute("data-desk", "on");
  const bar = document.querySelector(".desk-undo");
  document.body.innerHTML = PAGE;
  if (bar) document.body.append(bar);
  run++;
  await import(`../src/scripts/desk/desk-page.js?first=${run}`);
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

const ctx = { client: "web/test", contentVersion: "v1" };

/** Deletes every record a test made: what is left in the trash still reads as an empty notebook (AC-05). */
async function emptyNotebook() {
  const store = await openStore({ ctx: () => ctx });
  for (const r of await store.all()) if (r.kind !== "trash") await store.remove(r.id);
  return store;
}

beforeEach(async () => {
  localStorage.clear();
  sessionStorage.clear();
  await emptyNotebook();
  // Settle what a copy booted before may still be doing.
  await settle(500);
});

const first = () => document.querySelector(".desk-first");
const startHere = () => document.querySelector(".desk-side__start");
// There once the sidebar has read the notebook: that read alone writes the Notebook row's count (here
// none), in the same step that settles Start here.
const sidebarRead = () => document.querySelector('.desk-side__place[data-place="notebook"] .desk-side__aside[data-text]');
const own = () => document.querySelector(".desk-ws__panes > .desk-pane--own");
const lead = () => document.querySelector(".desk-ws__panes > .desk-pane");

test("a new reader's Study: Notes is the empty state, first in its tab, and Start here stands aside for it", async () => {
  await boot();
  await until(() => first() && !first().hidden, 4000, "the empty state");
  const tab = first().closest(".desk-mine");
  assert.equal(tab.firstElementChild === first(), true);
  assert.equal(tab.querySelector(".desk-mine__head").hidden, true);
  assert.equal(tab.querySelector(".desk-panel__empty").hidden, true);
  assert.equal(first().querySelector(".desk-first__title").textContent, "Your Notebook is empty, and it is yours");
  // The sidebar reads the notebook apart from the Notes tab, and Start here is hidden until it has.
  await until(sidebarRead, 4000, "the sidebar's read of the notebook");
  assert.equal(startHere().hidden, true, "one “Take the tour” at a time");
  // Nothing offers the tour unasked (NX-18): no window over the panes, however long the page waits.
  await settle(1500);
  assert.equal(document.querySelector(".lit-window"), null);
  assert.equal(document.documentElement.hasAttribute("data-desk-tour"), false);
  assert.equal(localStorage.getItem("lit-desk-page-tour"), null, "and nothing is written for it");
});

test("“Open a chapter and mark a verse” puts the reader in the LIT tab's passage field", async () => {
  await boot();
  await until(() => first() && !first().hidden, 4000, "the empty state");
  first().querySelector(".desk-first__mark").click();
  await settle(20);
  const field = document.activeElement;
  assert.equal(field?.classList.contains("desk-passage__field"), true, "focus in the passage field");
  assert.equal(lead().contains(field), true, "the LIT tab's, in the first pane");
  assert.equal(`${location.pathname}${location.search}`, "/study/", "Scripture, where it was");
});

test("“Start a sheet from a template” opens the list of sheets with its templates", async () => {
  await boot();
  await until(() => first() && !first().hidden, 4000, "the empty state");
  first().querySelector(".desk-first__sheet").click();
  await until(() => own()?.classList.contains("desk-pane--sheet-list"), 4000, "the list of sheets");
  await until(() => own().querySelector(".desk-sheet__templates:not([hidden])"), 4000, "its templates, open");
  assert.equal(`${location.pathname}${location.search}`, "/study/?sheets");
});

test("“Take the tour” starts Study's tour in place, which marks itself seen", async () => {
  await boot();
  await until(() => first() && !first().hidden, 4000, "the empty state");
  first().querySelector(".desk-first__tour").click();
  await until(() => document.documentElement.hasAttribute("data-desk-tour"), 4000, "the tour, running");
  const seen = JSON.parse(localStorage.getItem("lit-desk-page-tour"));
  assert.equal(Array.isArray(seen) && seen.includes("panes"), true, "seen from the moment it starts");
  await until(() => document.querySelector(".desk-tour__skip"), 4000, "the tour's card");
  document.querySelector(".desk-tour__skip").click();
  await until(() => !document.documentElement.hasAttribute("data-desk-tour"), 4000, "the tour, ended");
});

test("the first record a reader makes brings back the ordinary Notes, and Start here at the sidebar's head", async () => {
  await boot();
  await until(() => first() && !first().hidden, 4000, "the empty state");
  const store = await openStore({ ctx: () => ctx });
  const now = new Date().toISOString();
  await store.save(createRecord("note", { bookKey: "matthew", chapter: 1, verse: 1, endVerse: 1, body: "A first note", marker: "note" }, { now, ...ctx }));
  await until(() => first().hidden, 4000, "the empty state, gone");
  const tab = first().closest(".desk-mine");
  assert.equal(tab.querySelector(".desk-mine__head").hidden, false);
  await until(() => !startHere().hidden, 4000, "Start here, back");
  // Under the icon that folds the sidebar (E257), and over the places.
  const parts = [...document.querySelector(".desk-side").children];
  assert.equal(parts[0].classList.contains("desk-side__top"), true);
  assert.equal(parts.indexOf(startHere()), 1);
});
