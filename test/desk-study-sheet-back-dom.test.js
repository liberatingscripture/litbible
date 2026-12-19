// A sheet's way back to the list of sheets in Study (BVJ, 2026-12-08): the ‹
// before the sheet's name in its row, named "All sheets." The page booted in
// a browser DOM over the real notebook store on fake-indexeddb, alone in its
// file, as test/desk-study-sheet-file-dom.test.js is. A press opens the list's
// place in a history entry of its own (pushed, so Back returns to the sheet),
// with focus on the sheet's row; a sheet someone shared, which isn't on that
// list, has none.

import { test } from "node:test";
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

const { openStore } = await import("../src/scripts/desk/store.js");

const PAGE = `
<header class="site-header"></header>
<main><div class="desk-page"><h1 class="sr-only">Study</h1><script type="application/json" id="desk-drafts">{}</script>
<div data-desk-page><p class="desk-page__loading">Loading Study…</p></div></div></main>`;

globalThis.fetch = window.fetch = async () =>
  new Response(`<html><body><article class="chapter"><div class="chapter-paragraphs"><p><span data-verse="1"><sup class="vn">1</sup> The first verse.</span></p></div></article></body></html>`, {
    status: 200,
    headers: { "content-type": "text/html" },
  });

Object.defineProperty(window.HTMLElement.prototype, "clientWidth", {
  configurable: true,
  get() {
    return this.classList?.contains("desk-ws__panes") ? 1400 : 0;
  },
});

async function until(fn, ms = 4000, what = "the condition") {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

const own = () => document.querySelector(".desk-ws__panes > .desk-pane--own");
const line = () => [...document.querySelectorAll(".desk-titlerow .place-line__trail > :not(.sr-only, .place-line__sep)")].map((n) => n.textContent);
const address = () => `${location.pathname}${location.search}`;

test("a sheet's ‹ goes to All sheets in a new history entry, focus on its row, and Back returns to the sheet", async () => {
  localStorage.setItem("lit-desk-page-tour", JSON.stringify(["never"]));
  const ctx = { client: "web/test", contentVersion: "v1" };
  const store = await openStore({ ctx: () => ctx });
  const now = new Date().toISOString();
  const sheet = createSheet({ title: "Lent study", modules: [makeModule("text", { html: "<p>Words</p>" })] }, { now, ...ctx });
  const other = createSheet({ title: "Advent study", modules: [makeModule("text", { html: "<p>More</p>" })] }, { now, ...ctx });
  await store.save(sheet);
  await store.save(other);

  window.happyDOM.setURL(`http://localhost/study/?sheet=${sheet.id}`);
  history.replaceState(null, "", `/study/?sheet=${sheet.id}`);
  document.documentElement.setAttribute("data-desk", "on");
  document.body.innerHTML = PAGE;
  await import("../src/scripts/desk/desk-page.js");
  await settle(80);
  await until(() => own()?.querySelector(".desk-sheet__back"), 6000, "the sheet's row");
  assert.deepEqual(line(), ["Study", "Sheets", "Lent study"]);

  const back = own().querySelector(".desk-sheet__back");
  const row = back.parentElement;
  assert.equal(back.tagName, "BUTTON");
  assert.equal(back.getAttribute("type"), "button");
  assert.equal(back.getAttribute("aria-label"), "All sheets");
  assert.ok(back.querySelector("svg"), "the kit's back icon");
  assert.ok(back.nextElementSibling === row.querySelector(".desk-sheet__name"), "it comes right before the sheet's name");

  const entries = history.length;
  back.click();
  await until(() => own()?.querySelector(".desk-sheet__list-head"), 6000, "All sheets");
  assert.deepEqual(line(), ["Study", "Sheets"]);
  assert.equal(address(), "/study/?sheets", "the address is the list's");
  assert.equal(history.length, entries + 1, "a new entry, so Back returns to the sheet");
  await until(() => document.activeElement?.dataset?.focusKey === `open-${sheet.id}`, 3000, "focus on the sheet's row");

  // Back: the sheet's own place again.
  history.back();
  await until(() => address() === `/study/?sheet=${sheet.id}`, 3000, "the sheet's address");
  window.dispatchEvent(new window.PopStateEvent("popstate"));
  await until(() => line().at(-1) === "Lent study" && own()?.querySelector(".desk-sheet__back"), 6000, "the sheet again");
});
