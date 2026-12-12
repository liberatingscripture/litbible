// "Import sheet file" opened in Study (Featherboa's Phase 11d; SH-25): the
// page booted in a browser DOM over the real notebook store on
// fake-indexeddb, alone in its file, as test/desk-study-shared-dom.test.js
// is (a page copy booted earlier keeps writing its own place to the
// address). A file picked from All sheets opens the shared place as a link
// would, its sheet in a history entry of its own (pushed, so Back returns to
// the list), and a second file picked there makes the place again for that
// sheet; nothing is written until "Import into my notebook."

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
const { fragmentInFile, shareFile } = await import("../src/lib/desk-sheet-share.mjs");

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
const byText = (root, words) => [...root.querySelectorAll("button")].find((b) => b.textContent.trim() === words) ?? null;

/** The file picker's answer: `file` chosen in the input the command left in the page. */
function choose(file) {
  const input = document.body.querySelector('input[type="file"]');
  Object.defineProperty(input, "files", { configurable: true, value: [file] });
  input.dispatchEvent(new window.Event("change"));
}

test("a sheet file picked in All sheets opens as Study's shared place, in a history entry of its own, and Back returns to the list", async () => {
  localStorage.setItem("lit-desk-page-tour", JSON.stringify(["never"]));
  const ctx = { client: "web/test", contentVersion: "v1" };
  const store = await openStore({ ctx: () => ctx });
  const made = (title) => createSheet({ title, modules: [makeModule("text", { html: `<p>Words of ${title}</p>` })] }, { now: new Date().toISOString(), ...ctx });
  const echoFile = await shareFile(made("Echo study"), { scope: "participant" });
  const deltaFile = await shareFile(made("Delta study"), { scope: "participant" });

  window.happyDOM.setURL("http://localhost/study/?sheets");
  history.replaceState(null, "", "/study/?sheets");
  document.documentElement.setAttribute("data-desk", "on");
  document.body.innerHTML = PAGE;
  await import("../src/scripts/desk/desk-page.js");
  await settle(80);
  await until(() => own()?.querySelector(".desk-sheet__list-head"), 6000, "All sheets");
  assert.deepEqual(line(), ["Study", "Sheets"]);

  byText(own(), "Import sheet file").click();
  choose(new window.File([echoFile], "echo.lit-sheet.md", { type: "text/markdown" }));
  await until(() => own()?.classList.contains("desk-pane--shared") && line().length === 3, 6000, "the shared place");
  assert.deepEqual(line(), ["Study", "Shared sheet", "Echo study"]);
  assert.equal(`${location.pathname}${location.search}`, "/study/?shared", "the address holds the place, never the sheet");
  assert.equal(history.state?.litSharedSheet, fragmentInFile(echoFile), "the sheet is in the entry");
  assert.ok(byText(own(), "Import into my Notebook"), "read only until imported");
  assert.equal(own().querySelector(".desk-sheet__back"), null, "no ‹ to All sheets: a shared sheet isn't on that list");
  assert.deepEqual(await store.all(), [], "opening it writes nothing");

  // A second file, picked from the shared sheet's More, makes the place again for it.
  own().querySelector(".desk-sheet__more").click();
  await until(() => document.querySelector(".desk-tabmenu"), 3000, "More");
  assert.equal(
    [...document.querySelectorAll('.desk-tabmenu [role^="menuitem"]')].some((b) => b.textContent.includes("Import sheet file")),
    false,
    "a shared sheet's More has none: its Import is the row's own",
  );
  document.querySelector(".desk-tabmenu").dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  history.replaceState(history.state, "", "/study/?sheets");
  window.dispatchEvent(new window.PopStateEvent("popstate"));
  await until(() => own()?.querySelector(".desk-sheet__list-head"), 4000, "the list again");
  byText(own(), "Import sheet file").click();
  choose(new window.File([deltaFile], "delta.lit-sheet.md", { type: "text/markdown" }));
  await until(() => line().at(-1) === "Delta study", 6000, "the second sheet");
  assert.equal(history.state?.litSharedSheet, fragmentInFile(deltaFile));

  // Back from one shared sheet to another: the place is the same, its sheet the entry's.
  history.replaceState({ litSharedSheet: fragmentInFile(echoFile) }, "", "/study/?shared");
  window.dispatchEvent(new window.PopStateEvent("popstate"));
  await until(() => line().at(-1) === "Echo study", 6000, "the first sheet again");
  assert.deepEqual(await store.all(), [], "still nothing written");
});
