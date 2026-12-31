// Save's Collections (save-collections.js; E324, BVJ 2026-12-12: “Adding to
// a collection should not require interacting with the undo bar. It should be
// part of the menu itself.” and “just notebook or both”): under the labels, a
// box for each collection, ticked where it shows the passage, "All N
// collections" past the five changed last, and a New collection field. Nothing
// is written until Save, which writes the saved passage and the collections in
// one change: one undo. The Save window (saved-passage-form.js) in its two
// ways: Edit, and a new one with a collection ticked to start, as a
// collection's Passage… opens it. Over the real store on fake-indexeddb.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createRecord } from "../src/lib/desk-records.mjs";
import { createCollection, itemMember, passageMember } from "../src/lib/desk-collections.mjs";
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

const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory } = await import("../src/scripts/desk/history.js");
const { initUndo } = await import("../src/scripts/desk/undo-bar.js");
const { openSavedPassageForm } = await import("../src/scripts/desk/saved-passage-form.js");
const { closePanel } = await import("../src/scripts/lit-panel.js");

let n = 0;
const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const make = (kind, fields) => createRecord(kind, fields, { ...opCtx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });

const store = await openStore({ ctx });
createHistory({ store, ctx });
initUndo();

async function until(fn, what = "the condition") {
  const end = Date.now() + 3000;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

let stamp = Date.parse("2026-12-01T00:00:00Z");
async function aCollection(name, members = []) {
  // Each one changed after the last, so "the five changed last" is known.
  const made = createCollection({ name, members }, { ...ctx(), now: new Date((stamp += 60000)).toISOString() });
  await store.change(async () => planSave(made));
  return made;
}
const fresh = (id) => store.get(id);
const saved = async () => (await store.all()).filter((r) => r.kind === "savedPassage");

let trigger;
async function open(options) {
  trigger = document.createElement("button");
  document.body.append(trigger);
  const panel = openSavedPassageForm({ trigger, store, ctx, ...options });
  await until(() => !panel.querySelector(".desk-save-collections").hidden, "the collections, once read");
  return panel;
}
afterEach(async () => {
  closePanel({ force: true });
  trigger?.remove();
  for (const r of await store.all()) if (r.kind === "collection" || r.kind === "savedPassage" || r.kind === "trash") await store.remove(r.id);
});

const group = (panel) => panel.querySelector(".desk-save-collections");
const boxes = (panel) => [...group(panel).querySelectorAll(".desk-labels__list input[type=checkbox]")];
const named = (panel) => boxes(panel).map((b) => [b.parentElement.textContent, b.checked]);
const tick = (box, checked) => {
  box.checked = checked;
  box.dispatchEvent(new Event("change", { bubbles: true }));
};
const boxFor = (panel, name) => boxes(panel).find((b) => b.parentElement.textContent === name);
function addCollection(panel, name) {
  group(panel).querySelector(".desk-labels__input").value = name;
  group(panel).querySelector(".desk-labels__new").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
}
const save = (panel) => panel.querySelector(".desk-editor__save").click();
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const barLink = () => document.querySelector(".desk-undo__link")?.textContent ?? "";
const closed = (panel) => () => !panel.isConnected;
const items = (c) => c.members.filter((m) => m.type === "item").map((m) => m.recordId);

test("the Collections group: a box for each, ticked where it shows the passage, the five changed last, then All N collections", async () => {
  const p = await store.save(make("savedPassage", { bookKey: "mark", chapter: 2, verse: 1, endVerse: 3, labels: [] }));
  const names = ["One", "Two", "Three", "Four", "Five", "Six", "Seven"];
  const made = [];
  for (const name of names) made.push(await aCollection(name));
  // "One," changed first, holds it: it is listed though it isn't among the five.
  await store.change(async ({ get }) => {
    const c = await get(made[0].id);
    return { put: [{ ...c, members: [itemMember(p.id)] }], remove: [] };
  });
  const panel = await open({ record: p });
  const head = panel.querySelector(`#${group(panel).getAttribute("aria-labelledby")}`);
  assert.equal(group(panel).getAttribute("role"), "group");
  assert.equal(head.textContent, "Collections");
  assert.deepEqual(named(panel), [["Seven", false], ["Six", false], ["Five", false], ["Four", false], ["Three", false], ["One", true]]);
  const more = group(panel).querySelector(".desk-save-collections__more button");
  assert.equal(more.textContent, "All 7 collections");
  more.click();
  assert.equal(group(panel).querySelector(".desk-save-collections__more").hidden, true);
  assert.deepEqual(named(panel).map(([name]) => name), ["Seven", "Six", "Five", "Four", "Three", "One", "Two"], "the rest after, by name");
  assert.equal(document.activeElement === boxFor(panel, "Two"), true, "focus on the first one brought in");
  panel.querySelector(".desk-editor__cancel").click();
});

test("Edit: ticking puts the saved passage in as an item, unticking takes it out, one change, and Undo takes back both", async () => {
  const p = await store.save(make("savedPassage", { bookKey: "mark", chapter: 2, verse: 1, endVerse: 1, labels: [] }));
  const lent = await aCollection("Lent");
  const advent = await aCollection("Advent", [itemMember(p.id)]);
  const panel = await open({ record: p });
  assert.deepEqual(named(panel), [["Advent", true], ["Lent", false]]);
  tick(boxFor(panel, "Lent"), true);
  tick(boxFor(panel, "Advent"), false);
  assert.deepEqual(items(await fresh(lent.id)), [], "nothing written yet");

  save(panel);
  await until(closed(panel), "the window to close");
  assert.deepEqual(items(await fresh(lent.id)), [p.id]);
  assert.deepEqual(items(await fresh(advent.id)), []);
  await until(() => barText() === "Mark 2:1 added to “Lent” and taken out of “Advent.”", "the bar");
  assert.equal(barLink(), "", "two collections: no one to open");

  document.querySelector(".desk-undo__undo").click();
  await until(async () => items(await fresh(advent.id)).length === 1, "the undo");
  assert.deepEqual(items(await fresh(lent.id)), []);
});

test("Edit: an older passage on its verses counts as holding it, and unticking takes that out too", async () => {
  const p = await store.save(make("savedPassage", { bookKey: "mark", chapter: 2, verse: 4, endVerse: 5, labels: [] }));
  const old = passageMember({ bookKey: "mark", chapter: 2, verse: 4, endVerse: 5, verseCopy: "words", verseCopyAsOf: "v1" });
  const c = await aCollection("Older", [old]);
  const panel = await open({ record: p });
  assert.deepEqual(named(panel), [["Older", true]]);
  tick(boxFor(panel, "Older"), false);
  save(panel);
  await until(closed(panel), "the window to close");
  assert.deepEqual((await fresh(c.id)).members, []);
  await until(() => barText() === "Mark 2:4–5 taken out of “Older.”", "the bar");
  assert.match(barLink(), /^Open collection/);
});

test("New collection: a name typed and added is ticked, made at Save holding the passage, and an empty one says so", async () => {
  const p = await store.save(make("savedPassage", { bookKey: "mark", chapter: 2, verse: 6, endVerse: 6, labels: [] }));
  const panel = await open({ record: p });
  addCollection(panel, "   ");
  const said = group(panel).querySelector(".desk-labels__error");
  assert.equal(said.hidden, false);
  assert.equal(said.textContent, "Type a name first.");
  addCollection(panel, "  Holy   Week ");
  assert.equal(said.hidden, true);
  assert.deepEqual(named(panel), [["Holy Week", true]]);
  assert.equal((await store.all()).some((r) => r.kind === "collection"), false, "not made yet");
  // A name left typed in the field is made too, as if Add were pressed.
  group(panel).querySelector(".desk-labels__input").value = "Easter";
  save(panel);
  await until(closed(panel), "the window to close");
  const made = (await store.all()).filter((r) => r.kind === "collection");
  assert.deepEqual(made.map((c) => c.name).sort(), ["Easter", "Holy Week"]);
  for (const c of made) assert.deepEqual(items(c), [p.id]);
  // In the order the boxes show them, the newest first.
  await until(() => barText() === "Mark 2:6 added to “Easter” and “Holy Week.”", `the bar, not “${barText()}”`);
});

test("a collection's Passage…: the window opens empty with that collection ticked; Save makes the saved passage and puts it there, at the seam", async () => {
  const first = await store.save(make("note", { bookKey: "mark", chapter: 1, verse: 1, endVerse: 1, body: "first", marker: "note" }));
  const c = await aCollection("Advent", [itemMember(first.id)]);
  const seam = c.members[0].id;
  const panel = await open({ tick: { collectionId: c.id, name: "Advent", before: seam } });
  assert.equal(panel.querySelector(".lit-panel__heading").textContent, "Save passage");
  assert.equal(panel.querySelector(".desk-bookmark-form__verse").value, "");
  assert.equal(panel.querySelector(".desk-editor__delete"), null, "no Unsave for a new one");
  assert.equal(panel.querySelector(".desk-save-choices__lead").textContent, "It’s saved to your Notebook too.");
  assert.deepEqual(named(panel), [["Advent", true]]);

  save(panel);
  const error = panel.querySelector(".desk-editor__error");
  await until(() => !error.hidden, "the reason");
  assert.equal(error.textContent, "Type the verses first, such as John 3:16–18.");
  assert.equal((await saved()).length, 0);

  panel.querySelector(".desk-bookmark-form__verse").value = "Luke 1:46–48";
  save(panel);
  await until(closed(panel), "the window to close");
  const [made] = await saved();
  assert.deepEqual([made.bookKey, made.chapter, made.verse, made.endVerse], ["luke", 1, 46, 48]);
  assert.deepEqual(items(await fresh(c.id)), [made.id, first.id], "before the row after the seam");
  await until(() => barText() === "Luke 1:46–48 saved to your Notebook and “Advent.”", "the bar");
  assert.match(barLink(), /^Open collection/);

  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await saved()).length === 0, "the undo");
  assert.deepEqual(items(await fresh(c.id)), [first.id], "one step back takes both");
});

test("a collection's Passage… on verses saved already uses that saved passage, and one the collection holds says so", async () => {
  const p = await store.save(make("savedPassage", { bookKey: "luke", chapter: 2, verse: 1, endVerse: 2, labels: [] }));
  const c = await aCollection("Advent");
  let panel = await open({ tick: { collectionId: c.id, name: "Advent", before: null } });
  panel.querySelector(".desk-bookmark-form__verse").value = "Luke 2:1-2";
  save(panel);
  await until(closed(panel), "the window to close");
  assert.equal((await saved()).length, 1, "no second saved passage");
  assert.deepEqual(items(await fresh(c.id)), [p.id]);
  await until(() => barText() === "Luke 2:1–2 added to “Advent.”", "the bar");

  panel = await open({ tick: { collectionId: c.id, name: "Advent", before: null } });
  panel.querySelector(".desk-bookmark-form__verse").value = "Luke 2:1–2";
  save(panel);
  await until(closed(panel), "the window to close");
  await until(() => barText() === "Luke 2:1–2 is already in Advent.", "the notice");
  assert.deepEqual(items(await fresh(c.id)), [p.id], "nothing added");
});

test("a full collection refuses, and nothing is saved", async () => {
  // At the members' limit, as desk-collections-save-to.test.js builds it.
  const fill = Array.from({ length: 1000 }, (_, i) => passageMember({ bookKey: "matthew", chapter: 1, verse: 1 + (i % 17), endVerse: 1 + (i % 17), verseCopy: "w", verseCopyAsOf: "v1" }));
  const c = { ...createCollection({ name: "Full", members: [] }, opCtx()), members: fill };
  await store.change(async () => ({ put: [c], remove: [] }));
  const panel = await open({ tick: { collectionId: c.id, name: "Full", before: null } });
  panel.querySelector(".desk-bookmark-form__verse").value = "John 1:1";
  save(panel);
  const error = panel.querySelector(".desk-editor__error");
  await until(() => !error.hidden, "the reason");
  assert.equal(error.textContent, "Full is full, so nothing was saved.");
  assert.equal(panel.isConnected, true, "the window stays open");
  assert.equal((await saved()).length, 0);
});
