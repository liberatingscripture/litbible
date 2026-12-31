// The saved passage's Edit window, its labels and the collections that add
// by them (saved-passage-form.js; Q415, BVJ 2026-12-01, of the bookmark
// window: "the label field should be there when creating or editing any
// bookmark, as well as the ability to have it auto add to collections from
// that dialogue"; labels moved to saved passages with E324, and the window
// with them). A box for each label, ticked where the saved passage has it, a
// field that adds one, and under each label ticked a group of boxes, "Add
// every saved passage labeled Lent automatically."
// Nothing is written until Save, which writes it all in one change: one undo.
// Over the real store on fake-indexeddb.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createRecord } from "../src/lib/desk-records.mjs";
import { createCollection, ruleMember } from "../src/lib/desk-collections.mjs";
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

const advent = await store.save(make("label", { name: "Advent" }));
const lent = await store.save(make("label", { name: "Lent" }));
const marked = await store.save(make("savedPassage", { bookKey: "mark", chapter: 3, verse: 1, endVerse: 1, labels: [lent.id] }));
const other = await store.save(make("savedPassage", { bookKey: "mark", chapter: 4, verse: 1, endVerse: 1, labels: [lent.id] }));

async function aCollection(name, members = []) {
  const made = createCollection({ name, members }, opCtx());
  await store.change(async () => planSave(made));
  return made;
}
const fresh = (id) => store.get(id);

let trigger;
async function open(record) {
  trigger = document.createElement("button");
  trigger.textContent = "Edit";
  document.body.append(trigger);
  const panel = openSavedPassageForm({ trigger, store, ctx, record: await fresh(record.id) });
  await until(() => !panel.querySelector(".desk-labels-boxes").hidden, "the labels, once read");
  return panel;
}
afterEach(async () => {
  closePanel({ force: true });
  trigger?.remove();
  for (const r of await store.all()) if (r.kind === "collection") await store.remove(r.id);
  // The saved passages back as they began, and no label but the two.
  await store.change(async ({ all }) => {
    const put = [];
    for (const r of await all()) {
      if (r.kind === "savedPassage" && (r.labels?.length !== 1 || r.labels[0] !== lent.id)) put.push({ ...r, labels: [lent.id] });
    }
    return put.length ? { put, remove: [] } : null;
  });
  for (const l of liveLabels(await store.all())) if (l.id !== advent.id && l.id !== lent.id) await store.remove(l.id);
});

const labelBoxes = (panel) => [...panel.querySelectorAll(".desk-labels-boxes:not(.desk-save-collections) .desk-labels__list input[type=checkbox]")];
const ruleBoxes = (panel) => [...panel.querySelectorAll(".desk-labels__rules input[type=checkbox]")];
const heads = (panel) => [...panel.querySelectorAll(".desk-labels__rules .desk-labels__for")].map((p) => p.textContent);
const named = (boxes) => boxes.map((b) => [b.parentElement.textContent, b.checked]);
const tick = (box, checked) => {
  box.checked = checked;
  box.dispatchEvent(new Event("change", { bubbles: true }));
};
function addLabel(panel, name) {
  panel.querySelector(".desk-labels-boxes .desk-labels__input").value = name;
  panel.querySelector(".desk-labels-boxes .desk-labels__new").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
}
const save = (panel) => panel.querySelector(".desk-editor__save").click();
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const barLink = () => document.querySelector(".desk-undo__link")?.textContent ?? "";
const closed = (panel) => () => !panel.isConnected;

// BVJ, 2026-12-02: "The edit bookmark dialogue (this window's before E324) expanded below the edge of the
// screen when I added a label. It shouldn't be able to move or expand itself
// off the screen." lit-panel.js watches its size; happy-dom has none, so the
// test sets its height and tells the watcher, a stand-in.
test("the window's foot stays on the screen as its labels come, and as one is added", async () => {
  const watchers = [];
  const real = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class {
    constructor(fn) {
      watchers.push(fn);
    }
    observe() {}
    disconnect() {}
  };
  try {
    trigger = document.createElement("button");
    document.body.append(trigger);
    trigger.getBoundingClientRect = () => ({ left: 100, right: 160, top: 400, bottom: 414, width: 60, height: 14, x: 100, y: 400 });
    const panel = openSavedPassageForm({ trigger, store, ctx, record: await fresh(marked.id) });
    assert.equal(panel.style.top, "422px", "under what opened it");
    let height = 300;
    Object.defineProperty(panel, "offsetHeight", { get: () => height });
    const tall = (px) => {
      height = px;
      for (const fn of watchers) fn([]);
    };
    await until(() => !panel.querySelector(".desk-labels-boxes").hidden, "the labels, once read");
    tall(500);
    assert.equal(panel.style.top, `${innerHeight - 512}px`, "the labels, read once it was placed");
    addLabel(panel, "Easter");
    await until(() => labelBoxes(panel).length === 3, "the label added");
    tall(560);
    assert.equal(panel.style.top, `${innerHeight - 572}px`, "and the reader's own press");
    tall(innerHeight + 200);
    assert.equal(panel.style.top, "12px", "as far as the window's top, where it scrolls inside itself");
    assert.equal(panel.style.getPropertyValue("--window-room"), `${innerHeight - 24}px`);
  } finally {
    globalThis.ResizeObserver = real;
  }
});

test("the window lists the labels, ticked where the saved passage has them, and a group for each one ticked; Cancel writes nothing", async () => {
  const c = await aCollection("Seasons");
  const panel = await open(marked);
  const group = panel.querySelector(".desk-labels-boxes");
  assert.equal(group.getAttribute("role"), "group");
  assert.equal(panel.querySelector(`#${group.getAttribute("aria-labelledby")}`).textContent, "Labels");
  assert.deepEqual(named(labelBoxes(panel)), [["Advent", false], ["Lent", true]]);
  assert.deepEqual(heads(panel), ["Add every saved passage labeled Lent automatically"]);
  assert.deepEqual(named(ruleBoxes(panel)), [["Seasons", false]]);

  tick(labelBoxes(panel)[0], true);
  assert.deepEqual(heads(panel), ["Add every saved passage labeled Advent automatically", "Add every saved passage labeled Lent automatically"]);
  tick(ruleBoxes(panel)[0], true);
  panel.querySelector(".desk-editor__cancel").click();
  assert.deepEqual((await fresh(marked.id)).labels, [lent.id], "nothing written");
  assert.deepEqual((await fresh(c.id)).members, []);
});

test("Save writes a new label, the saved passage, and a rule in one change, says so, and one undo takes it all back", async () => {
  const c = await aCollection("Lent series");
  const panel = await open(marked);
  tick(ruleBoxes(panel)[0], true);
  addLabel(panel, "  Holy   Week ");
  assert.deepEqual(named(labelBoxes(panel)), [["Advent", false], ["Lent", true], ["Holy Week", true]], "made at Save, ticked now");
  assert.deepEqual(heads(panel), ["Add every saved passage labeled Lent automatically", "Add every saved passage labeled Holy Week automatically"]);
  assert.equal(liveLabels(await store.all()).length, 2, "not made yet");

  save(panel);
  await until(closed(panel), "the window to close");
  const week = liveLabels(await store.all()).find((l) => l.name === "Holy Week");
  assert.ok(week, "the label is made");
  assert.deepEqual((await fresh(marked.id)).labels, [lent.id, week.id]);
  assert.deepEqual((await fresh(c.id)).members.map((m) => m.match), [{ kind: "savedPassage", label: lent.id }]);
  await until(() => barText() === "Saved passage on Mark 3:1 updated. 2 saved passages labeled Lent added to Lent series, and new ones will be.", "the bar");
  assert.match(barLink(), /^Open collection/);

  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await fresh(c.id)).members.length === 0, "the undo");
  assert.deepEqual((await fresh(marked.id)).labels, [lent.id]);
  assert.equal(liveLabels(await store.all()).some((l) => l.name === "Holy Week"), false, "the label made goes too");
});

test("a name the list has already ticks that label; an empty one says so", async () => {
  const panel = await open(marked);
  addLabel(panel, " advent ");
  assert.deepEqual(named(labelBoxes(panel)), [["Advent", true], ["Lent", true]], "no second Advent");
  addLabel(panel, "   ");
  const said = panel.querySelector(".desk-labels-boxes .desk-labels__error");
  assert.equal(said.hidden, false);
  assert.equal(said.textContent, "Type a name first.");
  addLabel(panel, "Easter");
  assert.equal(said.hidden, true, "the line goes with the next name");
  save(panel);
  await until(closed(panel), "the window to close");
  const easter = liveLabels(await store.all()).find((l) => l.name === "Easter");
  assert.deepEqual((await fresh(marked.id)).labels, [lent.id, advent.id, easter.id]);
  await until(() => barText() === "Saved passage on Mark 3:1 updated.", "the bar");
});

test("unticking a label hides its group, and Save forgets what was ticked there", async () => {
  const c = await aCollection("Seasons");
  const panel = await open(marked);
  tick(ruleBoxes(panel)[0], true);
  tick(labelBoxes(panel)[1], false);
  assert.deepEqual(heads(panel), []);
  save(panel);
  await until(closed(panel), "the window to close");
  assert.deepEqual((await fresh(marked.id)).labels, []);
  assert.deepEqual((await fresh(c.id)).members, [], "no rule");
  await until(() => barText() === "Saved passage on Mark 3:1 updated.", "the bar");
});

test("unticking a rule's box keeps what it held as items, and the bar says only that", async () => {
  const c = await aCollection("Lent series", [ruleMember({ kind: "savedPassage", label: lent.id })]);
  const panel = await open(marked);
  assert.deepEqual(named(ruleBoxes(panel)), [["Lent series", true]]);
  tick(ruleBoxes(panel)[0], false);
  save(panel);
  await until(closed(panel), "the window to close");
  const members = (await fresh(c.id)).members;
  assert.ok(members.every((m) => m.type === "item"));
  assert.deepEqual(members.map((m) => m.recordId), [marked.id, other.id]);
  await until(() => barText() === "The 2 saved passages labeled Lent stay in Lent series, and new ones won’t be added.", "the bar");
  assert.deepEqual((await fresh(marked.id)).labels, [lent.id], "the saved passage is unchanged");
});

test("rules in two collections, one by a label made here, say how many changed", async () => {
  const seasons = await aCollection("Seasons");
  const days = await aCollection("Holy days");
  const panel = await open(marked);
  tick(ruleBoxes(panel).find((b) => b.parentElement.textContent === "Seasons"), true);
  addLabel(panel, "Holy Week");
  const week = [...panel.querySelectorAll(".desk-labels__rules [role=group]")].find((g) => g.textContent.includes("Holy Week"));
  tick([...week.querySelectorAll("input")].find((b) => b.parentElement.textContent === "Holy days"), true);
  save(panel);
  await until(closed(panel), "the window to close");
  const made = liveLabels(await store.all()).find((l) => l.name === "Holy Week");
  assert.deepEqual((await fresh(seasons.id)).members.map((m) => m.match), [{ kind: "savedPassage", label: lent.id }]);
  assert.deepEqual((await fresh(days.id)).members.map((m) => m.match), [{ kind: "savedPassage", label: made.id }]);
  await until(() => barText() === "Saved passage on Mark 3:1 updated. Rules changed in two collections.", "the bar");
  assert.equal(barLink(), "", "no one collection to open");
});

/* ── E324: the verses, and Unsave ─────────────────────────────────────── */

const live = async (id) => (await store.all()).find((r) => r.id === id && r.kind === "savedPassage") ?? null;

test("Verses moves it; the exact verses of another saved passage are refused; Unsave puts it in the trash", async () => {
  const p = await store.save(make("savedPassage", { bookKey: "luke", chapter: 2, verse: 1, endVerse: 3, labels: [lent.id] }));
  let panel = await open(p);
  const verses = panel.querySelector(".desk-bookmark-form__verse");
  assert.equal(verses.value, "Luke 2:1–3");
  assert.equal(document.activeElement === verses, true, "focus in the verses");
  verses.value = "Mark 4:1";
  save(panel);
  const error = panel.querySelector(".desk-editor__error");
  await until(() => !error.hidden, "the reason");
  assert.equal(error.textContent, "Mark 4:1 is saved already.");
  assert.equal(panel.isConnected, true, "the window stays open");
  assert.equal((await live(p.id)).verse, 1, "nothing written");

  // An overlap is welcome: Enter in the field saves.
  verses.value = "Luke 2:2-5";
  verses.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  await until(closed(panel), "the window to close");
  const moved = await live(p.id);
  assert.deepEqual([moved.bookKey, moved.chapter, moved.verse, moved.endVerse], ["luke", 2, 2, 5]);
  assert.deepEqual(moved.labels, [lent.id], "its labels go with it");
  await until(() => barText() === "Saved passage moved to Luke 2:2–5.", "the bar");
  closePanel({ force: true });

  // Unsave puts it in the trash, says so, and Undo brings it back.
  panel = await open(moved);
  const unsave = panel.querySelector(".desk-editor__delete");
  assert.equal(unsave.textContent, "Unsave");
  assert.equal(unsave.getAttribute("aria-label"), "Unsave Luke 2:2–5");
  unsave.click();
  await until(closed(panel), "the window to close");
  assert.equal(await live(p.id), null, "in the trash");
  await until(() => barText() === "Luke 2:2–5 unsaved.", "the bar");
  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await live(p.id)) !== null, "the undo");
});
