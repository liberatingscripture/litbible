// A footnote's Save window (saved-footnote-form.js; E324's part C, BVJ
// 2026-12-12: “Since saving passages and saving footnotes functions the same
// way, footnotes should be able to be added to collections and have labels,
// just like passages,” and of the ways offered, “Opens the Save window”).
// Not saved yet, it is “Save footnote a on John 3:16,” Collections, and Save:
// no labels (BVJ, 2026-12-13: “labels should only display on footnotes that
// have been saved”). Saved, it is “Edit saved footnote a on John 3:16,” its
// labels with saved footnotes' own rule under each one ticked (“One rule per
// kind”), and Unsave. Nothing is written until Save, in one change: one undo.
// Over the real store on fake-indexeddb.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createRecord } from "../src/lib/desk-records.mjs";
import { createCollection } from "../src/lib/desk-collections.mjs";
import { liveLabels } from "../src/lib/desk-labels.mjs";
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
const { openSavedFootnoteForm } = await import("../src/scripts/desk/saved-footnote-form.js");
const { closePanel } = await import("../src/scripts/lit-panel.js");

let n = 0;
const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const make = (kind, fields) => createRecord(kind, fields, { ...opCtx(), id: `00000000-0000-4000-9000-${String(++n).padStart(12, "0")}` });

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

const lent = await store.save(make("label", { name: "Lent" }));
const FIELDS = { bookKey: "john", chapter: 3, verse: 16, footnote: "The world, here the whole of it." };
const pins = async () => (await store.all()).filter((r) => r.kind === "footnotePin");

let trigger;
let unsaved = [];
async function open(record = null) {
  trigger = document.createElement("button");
  trigger.textContent = "Save footnote a";
  document.body.append(trigger);
  const panel = openSavedFootnoteForm({
    trigger,
    store,
    ctx,
    record: record ? await store.get(record.id) : null,
    fields: FIELDS,
    letter: "a",
    unsave: async (r) => {
      unsaved.push(r.id);
      await store.remove(r.id);
      return true;
    },
  });
  await until(() => !panel.querySelector(".desk-save-collections").hidden, "the boxes, once read");
  return panel;
}
afterEach(async () => {
  closePanel({ force: true });
  trigger?.remove();
  unsaved = [];
  for (const r of await store.all()) if (r.kind === "collection" || r.kind === "footnotePin") await store.remove(r.id);
  for (const l of liveLabels(await store.all())) if (l.id !== lent.id) await store.remove(l.id);
});

const labelsBox = (panel) => panel.querySelector(".desk-labels-boxes:not(.desk-save-collections)");
const labelBoxes = (panel) => [...(labelsBox(panel)?.querySelectorAll(".desk-labels__list input[type=checkbox]") ?? [])];
const collectionBoxes = (panel) => [...panel.querySelectorAll(".desk-save-collections .desk-labels__list input[type=checkbox]")];
const ruleBoxes = (panel) => [...panel.querySelectorAll(".desk-labels__rules input[type=checkbox]")];
const heads = (panel) => [...panel.querySelectorAll(".desk-labels__rules .desk-labels__for")].map((p) => p.textContent);
const tick = (box, checked) => {
  box.checked = checked;
  box.dispatchEvent(new Event("change", { bubbles: true }));
};
const save = (panel) => panel.querySelector(".desk-editor__save").click();
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const closed = (panel) => () => !panel.isConnected;

async function aCollection(name) {
  const made = createCollection({ name, members: [] }, opCtx());
  await store.change(async () => planSave(made));
  return made;
}

test("a footnote not saved: its name, Collections and Save with focus, no labels; Save saves it, and Undo takes it back", async () => {
  const panel = await open();
  assert.equal(panel.querySelector(".lit-panel__heading").textContent, "Save footnote a on John 3:16");
  assert.equal(panel.querySelector(".desk-save-choices__lead").textContent, "It goes in your Notebook.");
  assert.equal(labelsBox(panel), null, "no labels until it is saved");
  assert.equal(panel.querySelector(".desk-labels__rules"), null, "nor their rules");
  assert.equal(panel.querySelector(".desk-editor__delete"), null, "nothing to unsave yet");
  const button = panel.querySelector(".desk-editor__save");
  assert.equal(document.activeElement === button, true, "focus on Save, so Enter saves");
  assert.equal(button.getAttribute("aria-label"), "Save footnote a on John 3:16");
  assert.equal((await pins()).length, 0, "opening saved nothing");

  save(panel);
  await until(closed(panel), "the window to close");
  const [made, ...more] = await pins();
  assert.equal(more.length, 0);
  assert.deepEqual([made.bookKey, made.chapter, made.verse, made.footnote, made.labels], ["john", 3, 16, FIELDS.footnote, []]);
  await until(() => barText() === "Footnote a on John 3:16 saved.", "the bar");
  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await pins()).length === 0, "the undo");
});

test("a collection ticked takes the new saved footnote as an item, in one write and one undo", async () => {
  const c = await aCollection("Lent series");
  const panel = await open();
  const [box] = collectionBoxes(panel);
  assert.equal(box.parentElement.textContent, "Lent series");
  tick(box, true);
  save(panel);
  await until(closed(panel), "the window to close");
  const [made] = await pins();
  assert.deepEqual((await store.get(c.id)).members.map((m) => [m.type, m.recordId]), [["item", made.id]]);
  await until(() => barText() === "Footnote a on John 3:16 saved to your Notebook and “Lent series.”", "the bar");
  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await pins()).length === 0, "the undo");
  assert.equal((await store.get(c.id)).members.length, 0, "out of the collection too");
});

test("a saved footnote's window has its labels and saved footnotes' own rule; Save writes them in one change, and one undo takes it all back", async () => {
  const c = await aCollection("Lent series");
  const pin = await store.save(make("footnotePin", { ...FIELDS, labels: [] }));
  const panel = await open(pin);
  assert.equal(panel.querySelector(".lit-panel__heading").textContent, "Edit saved footnote a on John 3:16");
  assert.deepEqual(labelBoxes(panel).map((b) => [b.parentElement.textContent, b.checked]), [["Lent", false]]);
  assert.deepEqual(heads(panel), [], "no label ticked, so no rules");
  tick(labelBoxes(panel)[0], true);
  assert.deepEqual(heads(panel), ["Add every saved footnote labeled Lent automatically"], "saved footnotes' own rule, not saved passages'");
  const [ruleBox] = ruleBoxes(panel);
  assert.equal(ruleBox.parentElement.textContent, "Lent series");
  tick(ruleBox, true);
  assert.equal((await store.get(c.id)).members.length, 0, "nothing written before Save");

  save(panel);
  await until(closed(panel), "the window to close");
  assert.deepEqual((await store.get(pin.id)).labels, [lent.id]);
  assert.deepEqual((await store.get(c.id)).members.map((m) => m.match), [{ kind: "footnotePin", label: lent.id }]);
  await until(() => barText() === "Saved footnote a on John 3:16 updated. 1 saved footnote labeled Lent added to Lent series, and new ones will be.", "the bar");

  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await store.get(c.id)).members.length === 0, "the undo");
  assert.deepEqual((await store.get(pin.id)).labels, [], "one step back");
});

test("Unsave on a saved footnote unsaves it through the footnote's own write, and closes the window", async () => {
  const pin = await store.save(make("footnotePin", { ...FIELDS, labels: [lent.id] }));
  const panel = await open(pin);
  const unsave = panel.querySelector(".desk-editor__delete");
  assert.equal(unsave.textContent, "Unsave");
  assert.equal(unsave.getAttribute("aria-label"), "Unsave footnote a on John 3:16");
  unsave.click();
  await until(closed(panel), "the window to close");
  assert.deepEqual(unsaved, [pin.id]);
  assert.equal((await pins()).length, 0);
});
