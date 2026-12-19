// test/desk-panel-show-record.test.js
//
// A bookmark's mark in the margin opens the Notebook panel on its Notebook tab
// at the bookmark's row (panel.js, `showRecord`; BVJ, 2026-12-05): a folded
// panel expands, the tab is chosen, and the row is ringed with focus on it.
// On a page that has read on, the tab lists the bookmark's own chapter, which
// may be one below the chapter in view, and goes back to following the reader
// when the chapter in view changes.
//
// One page for the whole file, in order: page.js reads whether the page reads
// on once, as it loads.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createRecord } from "../src/lib/desk-records.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
// An open channel keeps node alive; the store here is never closed.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => "" });

let n = 0;
const ctx = () => ({ client: "web/test", contentVersion: "v1", now: new Date(Date.now() - 60_000 + n * 10).toISOString() });
const make = (kind, fields) => createRecord(kind, fields, { ...ctx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });

resetDom("http://localhost/john-3/");
localStorage.clear();
sessionStorage.clear();
document.body.innerHTML = `
  <main id="main"><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
    <h1 id="chapter-title">John 3</h1>
    <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
      <div class="chapter-paragraphs"><div class="p">
        <span data-verse="16"><sup class="vn" id="v16" tabindex="-1">16</sup>For God so loved the world.</span>
        <span data-verse="17"><sup class="vn" id="v17" tabindex="-1">17</sup>God did not send the Child to judge.</span>
      </div></div>
      <script type="application/json" id="read-on-data">{}</script>
    </article>
    <div class="read-on read-on--after">
      <article class="read-on__chapter" data-book="john" data-chapter="4" aria-labelledby="john-4-heading">
        <div class="chapter-head"><h2 class="chapter-head__title read-on__heading" id="john-4-heading">John 4</h2></div>
        <div class="chapter-paragraphs"><div class="p"><span data-verse="1"><sup class="vn" id="john-4-v1" tabindex="-1">1</sup>Jesus learned of it.</span></div></div>
      </article>
    </div>
  </div></div></main>`;

const { openStore } = await import("../src/scripts/desk/store.js");
const { createPanel } = await import("../src/scripts/desk/panel.js");

const store = await openStore({ ctx });
const B3 = make("bookmark", { bookKey: "john", chapter: 3, verse: 16 });
const N3 = make("note", { bookKey: "john", chapter: 3, verse: 17, endVerse: 17, body: "Not to judge.", marker: "note" });
const B4 = make("bookmark", { bookKey: "john", chapter: 4, verse: 1 });
for (const r of [B3, N3, B4]) await store.save(r);

const panel = createPanel({ store, ctx });
await settle(30);

const el = document.getElementById("deskPanel");
const $ = (s) => el.querySelector(s);
const tabSelected = (id) => $(`[role="tab"][data-tab="${id}"]`).getAttribute("aria-selected") === "true";
const ringed = () => [...el.querySelectorAll(".desk-item--ring")].map((li) => li.dataset.id);
const rowOf = (id) => $(`.desk-mine .desk-item[data-id="${id}"]`);
const chapterName = () => $(".desk-mine__chapter").textContent;
const place = (chapter) => document.dispatchEvent(new CustomEvent("lit:read-on", { detail: { type: "place", book: "john", chapter } }));

test("a folded Notebook on another tab opens on its Notebook tab at the bookmark's row, ringed, focus on it", async () => {
  panel.showTab("footnotes", { focus: false });
  panel.restore({ ...panel.snapshot(), hidden: false, collapsed: true });
  await settle(10);
  assert.equal(panel.isOpen(), false, "folded to its tab");

  assert.equal(await panel.showRecord(B3), true);
  assert.equal(panel.isOpen(), true, "expanded");
  assert.ok(tabSelected("mine"));
  assert.equal(chapterName(), "John 3");
  assert.deepEqual(ringed(), [B3.id]);
  assert.equal(document.activeElement, rowOf(B3.id).querySelector(".desk-item__ref"));
});

test("a bookmark in the chapter below the one in view lists that chapter, until the reader's chapter changes", async () => {
  assert.equal(await panel.showRecord(B4), true);
  assert.equal(chapterName(), "John 4");
  assert.deepEqual(ringed(), [B4.id]);
  assert.equal(rowOf(B3.id), null, "John 3's are not in John 4's list");
  // Reading on into John 4 changes nothing; back in John 3, the list follows.
  place(4);
  await settle(30);
  assert.equal(chapterName(), "John 4");
  place(3);
  await settle(30);
  assert.equal(chapterName(), "John 3");
  assert.ok(rowOf(B3.id));
});

test("a record the page doesn't hold is false, and nothing is ringed", async () => {
  const elsewhere = make("bookmark", { bookKey: "romans", chapter: 8, verse: 28 });
  await store.save(elsewhere);
  await settle(1600);
  assert.equal(await panel.showRecord(elsewhere), false);
  assert.deepEqual(ringed(), []);
  assert.equal(chapterName(), "John 3", "the list stays on the chapter in view");
});
