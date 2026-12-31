// This verse's Collections section (D13, step 4, decision 11) over the real
// store on fake-indexeddb: the sentence naming the collections that hold the
// verse (one, two, three), its links, "Save…" opening the Save window (E324:
// a verse put in a collection is saved to the Notebook too, and goes in as
// its saved passage), and the section hearing a collection's write (which
// wakes no view of marks). Also the pick window's action row on its own.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { prepareStudyParagraph } from "../src/lib/chapter-html.ts";
import { createRecord } from "../src/lib/desk-records.mjs";
import { createCollection, itemMember, passageMember } from "../src/lib/desk-collections.mjs";
import { passageFromVerses } from "../src/lib/desk-sheet-passages.mjs";
import { planSave } from "../src/lib/desk-store-core.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};

const john3 = JSON.parse(readFileSync(new URL("../src/data/chapters/john-3.json", import.meta.url), "utf8"));
let n = 0;
const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const make = (kind, fields) => createRecord(kind, fields, { ...opCtx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });

function chapterPage() {
  const seen = new Set();
  const state = { currentVerse: null };
  const body = john3.paragraphs.map((p) => `<div class="p">${prepareStudyParagraph(p, "john", 3, seen, state)}</div>`).join("");
  document.body.innerHTML = `
    <main><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
      <h1 id="chapter-title">John 3</h1>
      <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
        <div class="chapter-paragraphs">${body}</div>
      </article>
    </div></div></main>`;
}

chapterPage();
const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory } = await import("../src/scripts/desk/history.js");
const { hideUndo } = await import("../src/scripts/desk/undo-bar.js");
const { createVerseTab } = await import("../src/scripts/desk/tab-verse.js");
const { openPickWindow, closePickWindow } = await import("../src/scripts/desk/pick-window.js");
const { collectionHref } = await import("../src/scripts/desk/collections/add-passage.js");

const store = await openStore({ ctx });
createHistory({ store, ctx });

const tab = createVerseTab({
  store,
  here: { bookKey: "john", chapter: 3, label: "John 3" },
  visible: () => true,
  panelOpen: () => true,
  onEdit() {},
  onAddNote() {},
  ctx,
});
document.body.append(tab.el);

const section = () => tab.el.querySelector(".desk-verse__collections");
const line = () => section().querySelector(".desk-verse__collections-line");
const addButton = () => section().querySelector(".desk-verse__collections-add");
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const pick = () => document.querySelector(".desk-pick");

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

async function clearCollections() {
  for (const r of await store.all()) if (r.kind === "collection") await store.remove(r.id);
}
async function aCollection(name, members = []) {
  const made = createCollection({ name, members }, opCtx());
  await store.change(async () => planSave(made));
  return made;
}
const p16 = (verse = 16) => passageMember(passageFromVerses(null, { bookKey: "john", chapter: 3 }, verse));
const collections = async () => (await store.all()).filter((r) => r.kind === "collection");

async function showVerse(v) {
  tab.setVerse(v);
  await tab.render();
  await settle(20);
}

beforeEach(async () => {
  hideUndo();
  closePickWindow("page");
  for (const w of document.querySelectorAll(".desk-pick")) w.remove();
  await clearCollections();
});

test("with no collection the section shows its line and its button, so the reader can start one", async () => {
  await showVerse(16);
  assert.equal(section().hidden, false);
  assert.equal(section().querySelector(".desk-verse__subhead").textContent, "Collections");
  assert.equal(line().textContent, "Not in any collection yet.");
  assert.equal(addButton().textContent, "Save…");
  assert.ok(addButton().classList.contains("desk-item__tag"));
});

test("the sentence names the collections that hold the verse: one, two, three, each a link", async () => {
  const a = await aCollection("Advent series", [p16()]);
  await showVerse(16);
  assert.equal(line().textContent, "In Advent series.");
  assert.equal(line().querySelector("a").getAttribute("href"), collectionHref(a.id));

  const note = await store.save(make("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "x", marker: "note" }));
  await aCollection("Christmas Eve service", [itemMember(note.id)]);
  await showVerse(16);
  assert.equal(line().textContent, "In Advent series and Christmas Eve service.");

  await aCollection("Baptism class", [p16()]);
  await showVerse(16);
  assert.equal(line().textContent, "In Advent series, Baptism class, and Christmas Eve service.");
  assert.equal(line().querySelectorAll("a").length, 3);

  // Another verse, held by none of them.
  await showVerse(17);
  assert.equal(line().textContent, "Not in any collection yet.");
  await store.remove(note.id);
});

test("the section hears a collection written, though a collection wakes no view of marks", async () => {
  await showVerse(16);
  assert.equal(line().textContent, "Not in any collection yet.");
  await aCollection("Lent", [p16()]);
  await until(() => line().textContent === "In Lent.", 3000, "the line redrawn");
});

// E324 (BVJ, 2026-12-12: a passage put in a collection is always saved to the
// Notebook too): Save… opens the Save window, whose Collections boxes the
// verse's saved passage goes into.
const saveWindow = () => document.querySelector(".desk-saved-form");
const windowBoxes = () => [...saveWindow().querySelectorAll(".desk-save-collections .desk-labels__list input[type=checkbox]")];
const savedOn16 = async () => (await store.all()).filter((r) => r.kind === "savedPassage" && r.chapter === 3 && r.verse === 16);
async function openSave() {
  addButton().click();
  await until(() => saveWindow() && !saveWindow().querySelector(".desk-save-collections").hidden, 3000, "the Save window");
  return saveWindow();
}

test("Save… opens the Save window for the verse, its Collections listed, none ticked", async () => {
  await aCollection("Lent");
  await aCollection("Easter");
  await showVerse(16);
  const win = await openSave();
  assert.equal(win.querySelector(".lit-panel__heading").textContent, "Save passage");
  assert.equal(win.querySelector(".desk-bookmark-form__verse").value, "John 3:16");
  assert.deepEqual(windowBoxes().map((b) => [b.parentElement.textContent, b.checked]).sort(), [["Easter", false], ["Lent", false]]);
  win.querySelector(".desk-editor__cancel").click();
  assert.equal((await savedOn16()).length, 0, "Cancel saves nothing");
});

test("a collection ticked in the Save window saves the verse to the Notebook and puts its saved passage in; opened again, it is that saved passage", async () => {
  const c = await aCollection("Advent series");
  await showVerse(16);
  let win = await openSave();
  const [box] = windowBoxes();
  box.checked = true;
  box.dispatchEvent(new Event("change", { bubbles: true }));
  win.querySelector(".desk-editor__save").click();
  await until(async () => (await savedOn16()).length === 1, 3000, "the saved passage");
  const [saved] = await savedOn16();
  await until(async () => (await collections())[0].members.length === 1, 3000, "the item");
  const held = (await collections())[0].members[0];
  assert.deepEqual([held.type, held.recordId], ["item", saved.id], "its saved passage, not a passage of the collection's own");
  await until(() => barText() === "John 3:16 saved to your Notebook and “Advent series.”", 3000, "the bar");
  assert.equal(document.querySelector(".desk-undo__link").getAttribute("href"), collectionHref(c.id));
  await until(() => line().textContent === "In Advent series.", 3000, "the sentence");

  win = await openSave();
  assert.equal(win.querySelector(".lit-panel__heading").textContent, "Edit saved passage");
  assert.deepEqual(windowBoxes().map((b) => [b.parentElement.textContent, b.checked]), [["Advent series", true]]);
  win.querySelector(".desk-editor__cancel").click();
  await store.remove(saved.id);
});

test("New collection in the Save window makes one holding the verse's saved passage", async () => {
  await showVerse(16);
  const win = await openSave();
  win.querySelector(".desk-save-collections .desk-labels__input").value = "Advent series";
  win.querySelector(".desk-save-collections .desk-labels__new").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  win.querySelector(".desk-editor__save").click();
  await until(async () => (await collections()).length === 1, 3000, "the collection");
  const [saved] = await savedOn16();
  const made = (await collections())[0];
  assert.equal(made.name, "Advent series");
  assert.deepEqual(made.members.map((m) => [m.type, m.recordId]), [["item", saved.id]]);
  await until(() => barText() === "John 3:16 saved to your Notebook and “Advent series.”", 3000, "the bar");
  await until(() => line().textContent === "In Advent series.", 3000, "the sentence");
  await store.remove(saved.id);
});

test("the pick window's action row is never filtered away, and isn't counted or picked", async () => {
  let pressed = 0;
  const picked = [];
  openPickWindow({
    heading: "Add to collection",
    title: "All collections",
    noun: ["collection", "collections"],
    items: [
      { id: "a", name: "Advent series" },
      { id: "b", name: "Lent" },
    ],
    onPick: (item) => picked.push(item.id),
    action: { label: "New collection…", onPress: () => pressed++ },
  });
  const win = pick();
  const input = win.querySelector(".desk-pick__filter");
  const names = () => [...win.querySelectorAll(".desk-pick__row")].map((b) => b.textContent);
  assert.deepEqual(names(), ["New collection…", "Advent series", "Lent"]);
  input.value = "zzz";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  assert.deepEqual(names(), ["New collection…"], "a filter that matches nothing still leaves it");
  assert.equal(win.querySelector(".desk-pick__list").hidden, false);
  input.value = "len";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  assert.deepEqual(names(), ["New collection…", "Lent"]);
  win.querySelector("[data-pick-action]").click();
  assert.equal(pressed, 1);
  assert.deepEqual(picked, [], "onPick never hears it");
  assert.ok(!pick(), "pressing it closes the window");
});

test("with no notebook the Collections section stays hidden", async () => {
  const quiet = createVerseTab({
    store: null,
    here: { bookKey: "john", chapter: 3, label: "John 3" },
    visible: () => true,
    panelOpen: () => true,
    ctx: null,
  });
  document.body.append(quiet.el);
  quiet.setVerse(16);
  await quiet.render();
  assert.equal(quiet.el.querySelector(".desk-verse__collections").hidden, true);
  quiet.destroy();
});
