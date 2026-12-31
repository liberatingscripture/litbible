// test/desk-add-to-sheet-dom.test.js
//
// "Add to sheet…" on the Notebook's rows chosen (E336;
// src/scripts/desk/sheets/offer-to-sheet.js), driven in a browser DOM over the
// real store: the window it opens, what a sheet gets and in what order, a new
// sheet's name, a repeat said, and one undo for the lot. What a kind of entry
// becomes on a sheet is test/desk-collection-sheet.test.js's.

import { test, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory } from "fake-indexeddb";
import { settle } from "./helpers/browser-env.mjs";

const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref();
  }
};
delete globalThis.IntersectionObserver;
globalThis.fetch = async () => ({ ok: true, json: async () => [] });

const { createRecord } = await import("../src/lib/desk-records.mjs");
const { createSheet, makeModule } = await import("../src/lib/desk-sheets.mjs");
const { createNotebookList } = await import("../src/scripts/desk/notebook-list.js");
const { createHistory } = await import("../src/scripts/desk/history.js");
const { hideUndo, initUndo } = await import("../src/scripts/desk/undo-bar.js");

const ctx = () => ({ now: new Date().toISOString(), client: "web/test", contentVersion: "v1" });
let k = 0;
const made = (kind, fields) => createRecord(kind, fields, { ...ctx(), id: `00000000-0000-4000-8000-${String(++k).padStart(12, "0")}` });
const note = (bookKey, chapter, verse, body) => made("note", { bookKey, chapter, verse, endVerse: verse, body, marker: "note" });

const until = async (fn, what) => {
  for (let i = 0; i < 200; i++) {
    const v = await fn();
    if (v) return v;
    await settle(10);
  }
  throw new Error(`timed out waiting for ${what}`);
};

let list = null;
let store = null;
const clear = () => {
  document.querySelector(".desk-pick .lit-panel__close, .desk-pick button[aria-label^='Close']")?.click();
  list?.destroy();
  list?.el.remove();
  list = null;
  hideUndo();
};
beforeEach(clear);
after(clear);

/** The Notebook's list over a store holding `records`, once its rows are drawn. */
async function open(records, rows) {
  globalThis.indexedDB = new IDBFactory();
  const { openStore } = await import(`../src/scripts/desk/store.js?addsheet=${++k}`);
  store = await openStore({ ctx });
  await store.commit({ put: records, remove: [] }, { record: false });
  createHistory({ store, ctx });
  initUndo();
  list = createNotebookList({ env: { store, ctx, showPassage() {} }, readLines: async () => null, readVerses: async () => "" });
  document.body.append(list.el);
  await until(() => list.el.querySelectorAll('[role="option"]').length === rows, "the rows");
}

const row = (r) => list.el.querySelector(`[role="option"][data-id="${r.id}"]`);
const choose = (...records) =>
  records.forEach((r, i) => row(r).dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: i > 0 })));
const button = () => list.el.querySelector('[data-command="sheet"]');
/** What the bar at the foot says, "" while it is put away (it keeps its last words). */
const bar = () => document.querySelector(".desk-undo__bar:not([hidden]) .desk-undo__text")?.textContent ?? "";
const windowOf = (what) => until(() => document.querySelector(".desk-pick"), what);
/** What a sheet holds, each part by its verses or its words. */
const partsOf = async (id) =>
  (await store.get(id)).modules.map((m) => (m.type === "passage" ? `${m.bookKey} ${m.chapter}:${m.verse}` : m.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()));

const text = (words) => makeModule("text", { html: `<p>${words}</p>` });
const passage = (bookKey, chapter, verse) => makeModule("passage", { bookKey, chapter, verse, endVerse: verse });

test("the entries chosen go on the sheet picked, after its last passage, in the list's order, and one undo takes them all off", async () => {
  const later = note("romans", 8, 28, "all things");
  const saved = made("savedPassage", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, labels: [] });
  const left = note("matthew", 5, 3, "blessed");
  const sheet = createSheet({ title: "Lent study", template: "blank", modules: [text("Opening"), passage("mark", 1, 1), text("Closing")] }, ctx());
  await open([later, saved, left, sheet], 3);
  choose(later, saved);
  assert.equal(button().getAttribute("aria-haspopup"), "dialog");
  button().focus();
  button().click();
  const win = await windowOf("the sheets");
  assert.match(win.textContent, /Choose the sheet for these 2\./);
  win.querySelector(`.desk-pick__row[data-pick="${sheet.id}"]`).click();
  await until(async () => (await store.get(sheet.id)).modules.length === 5, "the parts");
  assert.deepEqual(await partsOf(sheet.id), ["Opening", "mark 1:1", "john 3:16", "From my notes · Romans 8:28 all things", "Closing"]);
  await until(() => bar(), "the bar");
  assert.equal(bar(), "2 parts added to “Lent study.”");
  assert.match(document.querySelector(".desk-undo__bar a")?.textContent, /^Open sheet/);
  assert.ok(document.activeElement === button(), "focus goes back to the command");
  assert.equal(list.el.querySelectorAll('[role="option"][aria-selected="true"]').length, 2, "they stay chosen, for a collection next");

  [...document.querySelectorAll(".desk-undo__bar button")].find((b) => b.textContent.startsWith("Undo")).click();
  await until(async () => (await store.get(sheet.id)).modules.length === 3, "the undo");
  assert.deepEqual(await partsOf(sheet.id), ["Opening", "mark 1:1", "Closing"]);
});

test("“New sheet…” asks for a title and makes a sheet of the entries, nothing written until then", async () => {
  const a = note("john", 3, 16, "grace");
  const b = note("john", 1, 5, "light");
  await open([a, b], 2);
  choose(a, b);
  button().click();
  (await windowOf("the sheets")).querySelector(".desk-pick__action").click();
  const form = await until(() => document.querySelector(".desk-pick form"), "the name window");
  assert.match(form.textContent, /It will start with these 2\./);
  const title = form.querySelector("input");
  assert.equal(title.value, "", "several entries have no name of their own");
  form.querySelector('button[type="submit"]').click();
  await settle();
  assert.equal((await store.byKind("sheet")).length, 0);
  title.value = "  Light and grace ";
  form.querySelector('button[type="submit"]').click();
  const [sheet] = await until(async () => ((await store.byKind("sheet")).length ? store.byKind("sheet") : null), "the sheet");
  assert.equal(sheet.title, "Light and grace");
  assert.deepEqual(await partsOf(sheet.id), ["From my notes · John 1:5 light", "From my notes · John 3:16 grace"], "no empty part of the blank sheet's");
  await until(() => bar(), "the bar");
  assert.equal(bar(), "2 parts added to “Light and grace.”");
  assert.equal(document.querySelector(".desk-pick"), null, "the window closes");
});

test("one entry is named, starts a new sheet's title as its reference, and says so when the sheet had it already", async () => {
  const a = note("john", 3, 16, "grace");
  const sheet = createSheet({ title: "Lent study", template: "blank", modules: [text("Opening")] }, ctx());
  await open([a, sheet], 1);
  choose(a);
  const pick = async () => {
    button().click();
    const win = await windowOf("the sheets");
    assert.match(win.textContent, /Choose the sheet for this one\./);
    return win;
  };
  (await pick()).querySelector(`.desk-pick__row[data-pick="${sheet.id}"]`).click();
  await until(() => bar() === "Note on John 3:16 added to “Lent study.”", "the first add");
  (await pick()).querySelector(`.desk-pick__row[data-pick="${sheet.id}"]`).click();
  await until(() => bar() === "Note on John 3:16 added to “Lent study” again; it was already there.", "the repeat said");
  assert.equal((await store.get(sheet.id)).modules.length, 3);
  (await pick()).querySelector(".desk-pick__action").click();
  const title = await until(() => document.querySelector(".desk-pick form input"), "the name window");
  assert.equal(title.value, "John 3:16");
});

test("a sheet deleted while the window was open takes nothing, and the reader is told", async () => {
  const a = note("john", 3, 16, "grace");
  const sheet = createSheet({ title: "Lent study", template: "blank", modules: [text("Opening")] }, ctx());
  await open([a, sheet], 1);
  choose(a);
  button().click();
  const win = await windowOf("the sheets");
  await store.commit({ put: [], remove: [sheet.id] }, { record: false });
  win.querySelector(`.desk-pick__row[data-pick="${sheet.id}"]`).click();
  await until(() => bar(), "the notice");
  assert.match(bar(), /^“Lent study” couldn’t be changed\./);
  assert.equal((await store.byKind("sheet")).length, 0);
});
