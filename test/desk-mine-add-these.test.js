// E176: Notes (tab-mine.js, the Notebook panel's tab and Study's Notes tab) has a line under its count:
// "Add these N to a collection…" while the search or a label narrows the list, and a link to the Notebook,
// whose place in Study (Phase 10) a plain press opens in place on /study. Driven over the real store on
// fake-indexeddb.

import { test } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory } from "fake-indexeddb";
import { settle, resetDom, window } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";
import { createCollection } from "../src/lib/desk-collections.mjs";

const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref();
  }
};

const { initUndo } = await import("../src/scripts/desk/undo-bar.js");
initUndo();
const undoBar = document.querySelector(".desk-undo");

let n = 0;
async function until(fn, tries = 150) {
  for (let i = 0; i < tries; i++) {
    const v = await fn();
    if (v) return v;
    await settle(10);
  }
  throw new Error("timed out waiting for the tab");
}

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const make = (kind, fields) => createRecord(kind, fields, { ...opCtx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });

/** My Notes over a notebook with a label on three bookmarks, a note, and one empty collection. */
async function openTab(options = {}) {
  globalThis.indexedDB = new IDBFactory();
  const label = make("label", { name: "Advent" });
  const marks = [1, 2, 3].map((v) => make("bookmark", { bookKey: "luke", chapter: 2, verse: v, label: `Mark ${v}`, labels: [label.id] }));
  const note = make("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "grace", marker: "note" });
  const collection = createCollection({ name: "Advent series", members: [] }, opCtx());
  const { openStore } = await import(`../src/scripts/desk/store.js?seed=${++n}`);
  const store = await openStore({ ctx });
  await store.commit({ put: [label, ...marks, note, collection], remove: [] }, { record: false });
  resetDom("http://localhost/study/");
  document.documentElement.dataset.contentVersion = "v1";
  document.body.append(undoBar);
  const { createMineTab } = await import(`../src/scripts/desk/tab-mine.js?n=${++n}`);
  const tab = createMineTab({ store, storeError: null, visible: () => true, ctx, ...options });
  document.body.append(tab.el);
  await tab.render();
  return { tab, store, label, marks, note, collection };
}

const line = (tab) => tab.el.querySelector("[data-mine-links]");
const addThese = (tab) => line(tab).querySelector("button");
const reread = async (store, id) => (await store.all()).find((r) => r.id === id);
// The line's words as they show: its hidden parts left out.
const shownText = (tab) => [...line(tab).children].filter((c) => !c.hidden).map((c) => c.textContent).join("");

test("Notes links to the Notebook's place in the same tab, with nothing to add while nothing narrows the list", async () => {
  const { tab } = await openTab();
  assert.equal(line(tab).hidden, false);
  const link = line(tab).querySelector("a");
  assert.equal(link.textContent, "Notebook");
  assert.equal(link.getAttribute("href"), "/study/?notebook");
  assert.equal(link.getAttribute("target"), null);
  assert.equal(addThese(tab).hidden, true);
  // The line sits right under the count.
  assert.equal(line(tab).previousElementSibling, tab.el.querySelector(".desk-mine__count"));
  tab.destroy();
});

test("in Study a plain press opens the Notebook's place here, and a modified one is the link's", async () => {
  let opened = 0;
  const { tab } = await openTab({ openNotebook: () => opened++ });
  const link = line(tab).querySelector("a");
  // No new tab now that the Notebook is a place of the page (it was, E176).
  assert.equal(link.getAttribute("target"), null);
  assert.equal(link.querySelector(".desk-newtab"), null);
  // Whether the tab kept the press; the window then stops happy-dom from following the link.
  const press = (init) => {
    let kept = null;
    const stop = (e) => {
      kept = e.defaultPrevented;
      e.preventDefault();
    };
    window.addEventListener("click", stop);
    link.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }));
    window.removeEventListener("click", stop);
    return kept;
  };
  assert.equal(press({}), true, "a plain press stays on the page");
  assert.equal(opened, 1);
  for (const init of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }]) {
    assert.equal(press(init), false, `${JSON.stringify(init)} goes as a link`);
  }
  assert.equal(opened, 1);
  tab.destroy();
});

test("a search offers Add these N, and a pick adds exactly what the list shows", async () => {
  const { tab, store, marks, collection } = await openTab();
  const box = tab.el.querySelector('input[type="search"]');
  box.value = "Mark";
  box.dispatchEvent(new window.Event("input", { bubbles: true }));
  await until(() => !addThese(tab).hidden);
  assert.equal(addThese(tab).textContent, "Add these 3 to a collection…");
  assert.equal(shownText(tab), "Add these 3 to a collection… · Notebook");
  addThese(tab).click();
  const win = await until(() => document.querySelector(".desk-pick"));
  win.querySelector(`.desk-pick__row[data-pick="${collection.id}"]`).click();
  await until(async () => (await reread(store, collection.id)).members.length === 3);
  assert.deepEqual((await reread(store, collection.id)).members.map((m) => m.recordId).sort(), marks.map((m) => m.id).sort());
  await until(() => document.querySelector(".desk-undo__text")?.textContent);
  assert.equal(document.querySelector(".desk-undo__text").textContent, "3 added to Advent series.");

  // Clearing the search takes the offer away; the link stays.
  box.value = "";
  box.dispatchEvent(new window.Event("search", { bubbles: true }));
  await until(() => addThese(tab).hidden);
  assert.equal(shownText(tab), "Notebook");
  tab.destroy();
});

test("a label alone offers it too, and a search that finds one says “this one”", async () => {
  const { tab, label } = await openTab();
  const pill = [...tab.el.querySelectorAll(".desk-mine__label")].find((b) => b.dataset.choice === label.id);
  pill.click();
  await until(() => !addThese(tab).hidden);
  assert.equal(addThese(tab).textContent, "Add these 3 to a collection…");
  pill.click(); // lets go of it
  await until(() => addThese(tab).hidden);

  const box = tab.el.querySelector('input[type="search"]');
  box.value = "grace";
  box.dispatchEvent(new window.Event("input", { bubbles: true }));
  await until(() => !addThese(tab).hidden);
  assert.equal(addThese(tab).textContent, "Add this one to a collection…");
  tab.destroy();
});

test("without a notebook there is no line at all", async () => {
  resetDom("http://localhost/study/");
  const { createMineTab } = await import(`../src/scripts/desk/tab-mine.js?n=${++n}`);
  const tab = createMineTab({ store: null, storeError: null, visible: () => true, ctx });
  document.body.append(tab.el);
  await tab.render();
  assert.equal(line(tab).hidden, true);
  tab.destroy();
});
