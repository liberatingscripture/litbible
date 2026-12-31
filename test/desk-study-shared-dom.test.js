// A sheet someone shared, opened as a place of Study's (Featherboa's Phase
// 11d; SH-42, SH-37): `/study/?shared`, its sheet in this tab's history entry
// (`history.state.litSharedSheet`), where sheets.astro's head script puts it
// before it reloads the entry at that address. The whole page booted in a
// browser DOM over the real notebook store on fake-indexeddb, as
// test/desk-study-places-dom.test.js boots it, but alone in its file, as
// test/desk-study-present-arrival-dom.test.js is: a page copy booted earlier
// keeps writing its own place to the address when the notebook changes, and
// this test reads the address and the history entry.
//
// What it holds: the place's own pane and line ("Study / Shared sheet / Echo
// study"), the tab's title, the sheet read only (its row's one filled button
// "Import into my notebook," no Share… or Present, the "Shared with you."
// notice, no License card, no add row, the participant's copy alone), nothing
// written; then Import: one sheet in the notebook, its place opened in the
// same history entry (the address its, the share gone from the entry), said,
// and focus in its pane.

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
const { shareFragment } = await import("../src/lib/desk-sheet-share.mjs");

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

const own = () => document.querySelector(".desk-ws__panes > .desk-pane--own");
const line = () => [...document.querySelectorAll(".desk-titlerow .place-line__trail > :not(.sr-only, .place-line__sep)")].map((n) => n.textContent);
const byText = (root, words) => [...root.querySelectorAll("button")].find((b) => b.textContent.trim() === words) ?? null;

test("a shared sheet opens as Study's place, read only and unwritten, and Import opens the reader's own copy in the same history entry (SH-42, SH-37)", async () => {
  localStorage.setItem("lit-desk-page-tour", JSON.stringify(["never"]));
  const ctx = { client: "web/test", contentVersion: "v1" };
  const store = await openStore({ ctx: () => ctx });
  const sheet = createSheet(
    {
      title: "Echo study",
      modules: [makeModule("text", { html: "<p>Words for the group</p>" }), makeModule("text", { html: "<p>Words for the leader</p>", leaderOnly: true })],
    },
    { now: new Date().toISOString(), ...ctx },
  );
  const fragment = await shareFragment(sheet, { scope: "participant" });

  window.happyDOM.setURL("http://localhost/study/?shared");
  history.replaceState({ litSharedSheet: fragment }, "", "/study/?shared");
  document.documentElement.setAttribute("data-desk", "on");
  document.body.innerHTML = PAGE;
  document.title = "Study | Liberation and Inclusion Translation";
  await import("../src/scripts/desk/desk-page.js");
  await settle(80);
  await until(() => document.querySelector(".desk-shared .desk-sheet__row"), 6000, "the shared sheet");
  await until(() => line().length === 3, 3000, "the line to name the sheet");

  const pane = own();
  assert.ok(pane?.classList.contains("desk-pane--shared"), "the shared place's own pane");
  assert.equal(pane.getAttribute("aria-label"), "Shared sheet");
  assert.equal(document.querySelectorAll(".desk-ws__panes > .desk-pane").length, 1, "alone, as the Trash is");
  assert.deepEqual(line(), ["Study", "Shared sheet", "Echo study"]);
  assert.ok(document.title.startsWith("Echo study · "), `the tab's title names the sheet: ${document.title}`);

  const row = pane.querySelector(".desk-sheet__row");
  const take = byText(row, "Import into my Notebook");
  assert.ok(take, "Import into my Notebook");
  assert.ok(take.classList.contains("kit-btn--filled"), "the row's one filled button");
  assert.equal(row.querySelectorAll(".kit-btn--filled").length, 1);
  assert.equal(byText(row, "Share…"), null, "no Share…: the sheet isn't the reader's to send on");
  assert.equal(byText(row, "Present"), null, "no Present (SH6-11)");
  assert.ok(byText(row, "Print…"), "Print… stays");

  const notice = pane.querySelector(".desk-sheet__shared");
  assert.ok(notice, "the notice above the page");
  assert.equal(notice.textContent, "Shared with you. This is the participant’s copy of a sheet. It isn’t in your Notebook until you import it.");
  assert.equal(pane.querySelector(".desk-sheet__license"), null, "the License card is the sharer's, so none");
  assert.equal(pane.querySelector(".desk-sheet__add"), null, "no add row: read only");
  assert.equal(pane.querySelector(".desk-sheet__grip"), null, "nothing to drag, so no grip");
  assert.equal(pane.querySelector('[id^="deskSheetGapKeys-"]'), null, "no gaps to add in, so no word on their keys");
  assert.ok(pane.querySelector(".desk-sheet__title")?.disabled, "the title can't be typed in");
  const tabs = [...pane.querySelectorAll(".desk-sheet__copy-tab")].map((t) => t.textContent);
  assert.deepEqual(tabs, ["Participant’s copy"], "a participant share holds no more than that copy");
  assert.match(pane.querySelector(".desk-sheet__page")?.textContent ?? "", /Words for the group/);
  assert.doesNotMatch(pane.querySelector(".desk-sheet__page")?.textContent ?? "", /Words for the leader/, "a Leader only part never travels in a participant share");

  assert.deepEqual(await store.all(), [], "opening it writes nothing");
  assert.equal(`${location.pathname}${location.search}`, "/study/?shared", "the address holds the place, never the sheet");
  assert.equal(history.state?.litSharedSheet, fragment, "the sheet stays in the entry, for a reload or Back");
  assert.notEqual(readState(localStorage.getItem(STATE_KEY)).open?.kind, "shared", "the saved state never opens on a shared sheet");

  take.click();
  await until(() => own()?.classList.contains("desk-pane--sheet"), 6000, "the imported sheet's place");
  const kept = await store.all();
  assert.equal(kept.length, 1, "one sheet, the reader's own");
  assert.equal(kept[0].kind, "sheet");
  assert.equal(kept[0].title, "Echo study");
  assert.notEqual(kept[0].id, sheet.id, "a copy with fresh ids, never the sharer's");
  assert.equal(`${location.pathname}${location.search}`, `/study/?sheet=${encodeURIComponent(kept[0].id)}`);
  assert.equal(history.state?.litSharedSheet, undefined, "the share leaves the entry, so Back never offers the import again");
  await until(() => [...document.querySelectorAll("[role='status']")].some((n) => n.textContent === "Imported into your Notebook. The sheet is yours to change now."), 3000, "the announcement");
  await until(() => own()?.contains(document.activeElement), 3000, "focus in the sheet's pane");
  assert.deepEqual(readState(localStorage.getItem(STATE_KEY)).open, { kind: "sheet", id: kept[0].id });
});
