// Notes (tab-mine.js, the Notebook panel's tab and Study's Notes tab) lists a chapter, narrowed and
// ordered only by its menus since Q414 (BDR's E238; test/desk-mine-filters.test.js): the words field
// and choosing rows stay the Notebook place's (notebook-list.js; Featherboa's Checkpoint A, built at
// Checkpoint B), and E176's "Add these N to a collection…", which followed the search and the label
// filter, went with them (the Notebook's Ctrl+A and "Add to collection…" do it there). What stays is the line under the count: a link to the
// Notebook, whose place in Study (Phase 10) a plain press opens in place on /study. A row's own
// buttons say "Label…" and "Add to collection…", as the Notebook's commands do. Driven over the real
// store on fake-indexeddb.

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

/** Notes over a notebook with a label on three saved passages, a highlight, a note, and one empty collection. */
async function openTab(options = {}) {
  globalThis.indexedDB = new IDBFactory();
  const label = make("label", { name: "Advent" });
  const marks = [1, 2, 3].map((v) => make("savedPassage", { bookKey: "luke", chapter: 2, verse: v, labels: [label.id] }));
  const note = make("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "grace", marker: "note" });
  const highlight = make("highlight", { bookKey: "john", chapter: 3, verse: 17, endVerse: 17, color: "yellow", quote: { exact: "not to condemn", prefix: "", suffix: "" } });
  const collection = createCollection({ name: "Advent series", members: [] }, opCtx());
  const { openStore } = await import(`../src/scripts/desk/store.js?seed=${++n}`);
  const store = await openStore({ ctx });
  await store.commit({ put: [label, ...marks, note, highlight, collection], remove: [] }, { record: false });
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
const buttonTexts = (tab) => [...tab.el.querySelectorAll("button")].map((b) => b.textContent);

test("Notes links to the Notebook's place in the same tab, right under its count, and the line holds nothing else", async () => {
  const { tab } = await openTab();
  assert.equal(line(tab).hidden, false);
  const link = line(tab).querySelector("a");
  assert.equal(link.textContent, "Notebook");
  assert.equal(link.getAttribute("href"), "/study/?notebook");
  assert.equal(link.getAttribute("target"), null);
  assert.equal(line(tab).textContent, "Notebook");
  assert.ok(!line(tab).querySelector("button"), "no Add these N");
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

for (const inPanel of [false, true]) {
  test(`only its menus narrow the list${inPanel ? " in the panel" : ""}: no words field, no swatch or label button, no Add these N (Q414)`, async () => {
    const { tab } = await openTab({ inPanel });
    // Every row is listed: three saved passages, the note, and the highlight.
    assert.equal(tab.el.querySelectorAll(".desk-item").length, 5);
    assert.deepEqual(
      [...tab.el.querySelectorAll("input, select, textarea")].map((f) => f.type || f.tagName),
      [],
      "no field of any kind: the words filter is the Notebook's",
    );
    assert.ok(!tab.el.querySelector('[role="search"]'));
    const menus = [...tab.el.querySelectorAll(".desk-mine__filters button")].filter((b) => !b.hidden);
    assert.deepEqual(menus.map((b) => b.querySelector("span").textContent), ["Kind", "Color", "Label", "Sort by: Book"]);
    assert.ok(menus.every((b) => b.getAttribute("aria-haspopup") === "menu"), "each a menu, whose choices are its own");
    assert.ok(!tab.el.querySelector("[data-choice]"), "no All, color, or label choice");
    assert.ok(!tab.el.querySelector("button.desk-swatch"), "a highlight's color is words, never a button");
    // A label is a chip with a menu of its own (E254), never a filter's choice standing in the list's head.
    assert.ok(![...tab.el.querySelectorAll(".desk-mine__filters button")].some((b) => b.textContent.trim() === "Advent"));
    assert.ok([...tab.el.querySelectorAll("button.kit-chip")].every((b) => b.closest(".desk-chips") && b.getAttribute("aria-haspopup") === "menu"));
    assert.ok(!buttonTexts(tab).some((t) => /^Add th(ese|is one)\b/.test(t)));
    assert.doesNotMatch(tab.el.textContent, /Search my notebook/i);
    // The panel's head links to the Notebook ("All 5 in the Notebook"), so its line under the count doesn't.
    assert.equal(line(tab).hidden, inPanel);
    tab.destroy();
  });
}

test("a saved passage's row says Label… and Add to collection…, as the Notebook's commands do", async () => {
  const { tab, marks } = await openTab();
  const row = tab.el.querySelector(`.desk-item[data-id="${marks[0].id}"]`);
  assert.ok(row);
  const labels = row.querySelector(".desk-item__labels");
  assert.equal(labels.textContent, "Label…");
  assert.equal(labels.getAttribute("aria-label"), "Label: saved passage on Luke 2:1");
  const collections = await until(() => {
    const b = row.querySelector(".desk-item__collections");
    return b?.getAttribute("aria-label") ? b : null;
  });
  assert.equal(collections.textContent, "Add to collection…");
  assert.equal(collections.getAttribute("aria-label"), "Add to collection: saved passage on Luke 2:1");
  assert.ok(!buttonTexts(tab).includes("Labels…") && !buttonTexts(tab).includes("Collections…"), "the old names are gone");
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
