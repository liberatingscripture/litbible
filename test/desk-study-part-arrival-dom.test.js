// A sheet's address in Study naming parts just put on it (E298):
// `/study/?sheet=<id>&part=<id>`, the link /search's "Open sheet" carries
// after an add to a sheet that was kept. The sheet opens with the part
// chosen (and brought into view, which happy-dom can't lay out), and the
// address keeps the place alone. The whole page booted in a browser DOM
// over the real notebook store on fake-indexeddb, as
// test/desk-study-present-arrival-dom.test.js boots it, alone in its file.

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

/** Waits until `fn()` is truthy, or fails after `ms`. */
async function until(fn, ms = 4000, what = "the condition") {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

test("a sheet's address with &part opens its place with that part chosen, and the address keeps the place alone", async () => {
  localStorage.setItem("lit-desk-page-tour", JSON.stringify(["never"]));
  const ctx = { client: "web/test", contentVersion: "v1" };
  const store = await openStore({ ctx: () => ctx });
  const parts = [
    makeModule("text", { html: "<p>Opening</p>" }),
    makeModule("question", { html: "<p>What do you notice?</p>" }),
    makeModule("text", { html: "<p>Added from a search</p>" }),
  ];
  const echo = createSheet({ title: "Echo study", modules: parts }, { now: new Date().toISOString(), ...ctx });
  await store.save(echo);
  const added = echo.modules[2].id;
  window.happyDOM.setURL(`http://localhost/study/?sheet=${encodeURIComponent(echo.id)}&part=${encodeURIComponent(added)}`);
  document.documentElement.setAttribute("data-desk", "on");
  document.body.innerHTML = PAGE;
  await import("../src/scripts/desk/desk-page.js");
  await settle(80);
  const card = (id) => document.querySelector(`.desk-pane--own [data-module-id="${id}"]`);
  await until(() => card(added)?.hasAttribute("data-chosen"), 6000, "the added part chosen");
  assert.equal(card(echo.modules[0].id).hasAttribute("data-chosen"), false, "only the added part");
  assert.equal(`${location.pathname}${location.search}`, `/study/?sheet=${encodeURIComponent(echo.id)}`, "the address keeps the place alone, so a reload opens it as any sheet");
});
