// A sheet's address in Study asking it to present (Featherboa's Phase 11d):
// `/study/?sheet=<id>&present`, which /sheets' old `&view=present` forwards
// to (sheets.astro). The whole page booted in a browser DOM over the real
// notebook store on fake-indexeddb, as test/desk-study-places-dom.test.js
// boots it, but alone in its file: a page copy booted by an earlier test
// there keeps writing its own place to the address when the notebook
// changes, which this test reads.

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

const { STATE_KEY, readState } = await import("../src/lib/desk-study.mjs");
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

test("a sheet's address with &present opens its place presenting, without full screen, and the address keeps the place alone", async () => {
  localStorage.setItem("lit-desk-page-tour", JSON.stringify(["never"]));
  const ctx = { client: "web/test", contentVersion: "v1" };
  const store = await openStore({ ctx: () => ctx });
  const echo = createSheet({ title: "Echo study", modules: [makeModule("text", { html: "<p>Words</p>" })] }, { now: new Date().toISOString(), ...ctx });
  await store.save(echo);
  const asked = [];
  const proto = window.HTMLElement.prototype;
  const had = Object.hasOwn(proto, "requestFullscreen");
  const real = proto.requestFullscreen;
  proto.requestFullscreen = function () {
    asked.push(this);
    return Promise.resolve();
  };
  try {
    window.happyDOM.setURL(`http://localhost/study/?sheet=${encodeURIComponent(echo.id)}&present`);
    document.documentElement.setAttribute("data-desk", "on");
    document.body.innerHTML = PAGE;
    await import("../src/scripts/desk/desk-page.js");
    await settle(80);
    await until(() => document.querySelector(".present-stage"), 6000, "present mode");
    const stage = document.querySelector(".present-stage");
    assert.equal(stage.getAttribute("aria-label"), "Presenting Echo study");
    assert.equal(asked.length, 0, "full screen waits for the leader's click, which a browser requires");
    assert.equal(`${location.pathname}${location.search}`, `/study/?sheet=${encodeURIComponent(echo.id)}`, "present leaves the address, so a reload doesn't present again");
    assert.deepEqual(readState(localStorage.getItem(STATE_KEY)).open, { kind: "sheet", id: echo.id });
    stage.querySelector(".present-btn--close").click();
    await until(() => !document.querySelector(".present-stage"), 3000, "present mode to close");
    const own = document.querySelector(".desk-ws__panes > .desk-pane--own");
    assert.ok(own?.classList.contains("desk-pane--sheet"), "the sheet's place, under it");
  } finally {
    if (had) proto.requestFullscreen = real;
    else delete proto.requestFullscreen;
  }
});
