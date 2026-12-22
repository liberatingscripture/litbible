// The "Manage labels…" window (src/scripts/desk/manage-labels.js), driven in
// happy-dom over the real store on fake-indexeddb: make, rename (a duplicate is
// refused), delete (with the question when a collection's rule uses the
// label), "Add all saved passages labeled X…", Escape, focus back to the trigger,
// and one window at a time. Ported from the Labels section of /notebook.

import { test } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory, IDBDatabase } from "fake-indexeddb";
import { settle, resetDom, window } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";
import { createCollection, ruleMember } from "../src/lib/desk-collections.mjs";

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
const { createHistory } = await import("../src/scripts/desk/history.js");
const { openManageLabels, MANAGE_LABELS_LEDE } = await import("../src/scripts/desk/manage-labels.js");

let n = 0;
let store = null;
let trigger = null;
let handle = null;
let said = [];
// createHistory keeps one history for the page, so it is made once over a stand-in
// that always forwards to the store of the test running.
const entryHandlers = [];
createHistory({
  store: new Proxy({}, { get: (_, name) => (name === "onEntry" ? (fn) => entryHandlers.push(fn) : (...args) => store[name](...args)) }),
  ctx: () => ({ client: "web/test", contentVersion: "v1" }),
});
const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const make = (kind, fields) => createRecord(kind, fields, { ...opCtx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });

async function until(fn, tries = 150) {
  for (let i = 0; i < tries; i++) {
    const v = await fn();
    if (v) return v;
    await settle(10);
  }
  throw new Error("timed out");
}

/** A notebook with an "Advent" label on three bookmarks (and a rule on it in one collection, unless withRule is false). */
async function openWindow({ withRule = true, seeded = true, at = null } = {}) {
  handle?.close();
  globalThis.indexedDB = new IDBFactory();
  const label = make("label", { name: "Advent" });
  const marks = [1, 2, 3].map((v) => make("savedPassage", { bookKey: "luke", chapter: 2, verse: v, endVerse: v, labels: [label.id] }));
  const collection = createCollection({ name: "Advent series", members: withRule ? [ruleMember(label.id)] : [] }, opCtx());
  const { openStore } = await import(`../src/scripts/desk/store.js?seed=${++n}`);
  store = await openStore({ ctx });
  store.onEntry((entry) => entryHandlers.forEach((fn) => fn(entry)));
  if (seeded) await store.commit({ put: [label, ...marks, collection], remove: [] }, { record: false });
  resetDom("http://localhost/study/");
  document.documentElement.dataset.contentVersion = "v1";
  document.body.innerHTML = `<button id="trig">Manage labels…</button>`;
  document.body.append(undoBar);
  trigger = document.getElementById("trig");
  said = [];
  if (at) trigger.getBoundingClientRect = () => at;
  handle = await openManageLabels({ store, ctx, trigger, announce: (m) => said.push(m) });
  await settle(30);
  return { label, marks, collection };
}

const q = (sel) => document.querySelector(`.desk-manage-labels ${sel}`);
const click = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
const submit = (form) => form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
const key = (el, k, extra = {}) => el.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));
const reread = async (id) => (await store.all()).find((r) => r.id === id);
const names = () => [...document.querySelectorAll(".desk-manage-labels__name")].map((s) => s.textContent);
const rowOf = (name) => [...document.querySelectorAll(".desk-manage-labels__label")].find((li) => li.querySelector(".desk-manage-labels__name")?.textContent === name);
const btn = (root, text) => [...root.querySelectorAll("button")].find((b) => b.textContent.trim() === text);
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const addLabel = async (name) => {
  q("#deskManageLabelsNew").value = name;
  submit(q("form"));
  await until(() => names().includes(name));
  await settle(20);
};

test("it opens as a Notebook window named Manage labels, with the new words, the form, and the labels", async () => {
  await openWindow();
  const win = document.querySelector(".desk-manage-labels");
  assert.ok(win);
  assert.equal(win.querySelector(".lit-panel__heading").textContent, "Notebook");
  assert.equal(win.querySelector(".lit-window__title").textContent, "Manage labels");
  assert.equal(q(".desk-manage-labels__lede").textContent, MANAGE_LABELS_LEDE);
  assert.match(MANAGE_LABELS_LEDE, /Choose saved passages in the list, then press Label… to put one on them\. The Label filter shows the saved passages that carry one\.$/);
  assert.deepEqual(names(), ["Advent"]);
  assert.equal(rowOf("Advent").querySelector(".desk-manage-labels__used").textContent, "On 3 items");
});

test("it is never taller than the room it has, so many labels scroll inside it", async () => {
  const tallest = () => document.querySelector(".desk-manage-labels").style.getPropertyValue("--window-most");
  await openWindow({ at: { left: 100, right: 260, top: 264, bottom: 300, width: 160, height: 36 } });
  assert.equal(tallest(), `${window.innerHeight - 308 - 8}px`, "the room under what opened it");
  const low = window.innerHeight - 100;
  await openWindow({ at: { left: 100, right: 260, top: low - 36, bottom: low, width: 160, height: 36 } });
  assert.equal(tallest(), `${window.innerHeight - 16 - 8}px`, "the whole window, where little room is left under it");
});

test("with no labels it says so; making one adds it, clears the field, and announces", async () => {
  await openWindow({ seeded: false });
  assert.equal(q(".desk-manage-labels__empty").hidden, false);
  await addLabel("Hope");
  assert.equal(q("#deskManageLabelsNew").value, "");
  assert.equal(q(".desk-manage-labels__empty").hidden, true);
  assert.equal(rowOf("Hope").querySelector(".desk-manage-labels__used").textContent, "Not used yet");
  assert.ok(!btn(rowOf("Hope"), "Add all saved passages labeled Hope…"), "no saved passages, no Add all");
  assert.deepEqual(said, ["Label “Hope” added."]);
  assert.ok((await store.all()).some((r) => r.kind === "label" && r.name === "Hope"));
});

test("an empty name, and a duplicate one, are refused with a line and write nothing", async () => {
  await openWindow({ seeded: false });
  await addLabel("Hope");
  q("#deskManageLabelsNew").value = "   ";
  submit(q("form"));
  await until(() => !q(".desk-manage-labels__error").hidden);
  assert.equal(q(".desk-manage-labels__error").textContent, "Type a name first.");
  q("#deskManageLabelsNew").value = "hope";
  submit(q("form"));
  await until(() => q(".desk-manage-labels__error").textContent === "You already have a label with that name.");
  assert.deepEqual(names(), ["Hope"]);
});

test("a refused write says so and changes nothing", async () => {
  await openWindow({ seeded: false });
  const log = console.error;
  console.error = () => {};
  const real = IDBDatabase.prototype.transaction;
  IDBDatabase.prototype.transaction = function (stores, mode, ...rest) {
    if (mode === "readwrite") throw new Error("QuotaExceededError");
    return real.call(this, stores, mode, ...rest);
  };
  try {
    q("#deskManageLabelsNew").value = "Hope";
    submit(q("form"));
    await settle(50);
    assert.equal(q(".desk-manage-labels__error").hidden, false);
    assert.match(q(".desk-manage-labels__error").textContent, /couldn’t be saved/);
    assert.deepEqual(names(), []);
  } finally {
    IDBDatabase.prototype.transaction = real;
    console.error = log;
  }
});

test("Rename: Enter saves and puts focus back on Rename; the new name is announced", async () => {
  await openWindow();
  click(btn(rowOf("Advent"), "Rename"));
  const input = q(".desk-manage-labels__rename input");
  assert.equal(document.activeElement === input, true);
  input.value = "Waiting";
  submit(q(".desk-manage-labels__rename"));
  await until(() => !q(".desk-manage-labels__rename"));
  assert.deepEqual(names(), ["Waiting"]);
  await settle(20);
  assert.equal(document.activeElement === btn(rowOf("Waiting"), "Rename"), true);
  assert.ok(said.includes("Label renamed to “Waiting.”"));
});

test("Rename to a name another label has is refused and the form stays", async () => {
  await openWindow();
  await addLabel("Hope");
  click(btn(rowOf("Hope"), "Rename"));
  const input = q(".desk-manage-labels__rename input");
  input.value = "advent";
  submit(q(".desk-manage-labels__rename"));
  await until(() => !q(".desk-manage-labels__error").hidden);
  assert.equal(q(".desk-manage-labels__error").textContent, "You already have a label with that name.");
  assert.ok(q(".desk-manage-labels__rename"));
  assert.ok(names().includes("Advent"));
});

test("Escape in the rename field cancels the rename only; one that ends a composition does nothing", async () => {
  await openWindow();
  click(btn(rowOf("Advent"), "Rename"));
  const input = q(".desk-manage-labels__rename input");
  input.value = "Waiting";
  key(input, "Escape", { isComposing: true });
  await settle(30);
  assert.ok(q(".desk-manage-labels__rename"), "the composition's Escape leaves the form open");
  key(input, "Escape");
  await until(() => !q(".desk-manage-labels__rename"));
  assert.ok(document.querySelector(".desk-manage-labels"), "the window is still open");
  assert.deepEqual(names(), ["Advent"]);
  await settle(20);
  assert.equal(document.activeElement === btn(rowOf("Advent"), "Rename"), true);
});

test("Add all saved passages labeled Advent… opens the pick window with the two choices", async () => {
  await openWindow({ withRule: false });
  const button = btn(rowOf("Advent"), "Add all saved passages labeled Advent…");
  assert.ok(button);
  click(button);
  const pick = await until(() => document.querySelector(".desk-pick"));
  assert.deepEqual([...pick.querySelectorAll(".desk-setting__label")].map((s) => s.textContent), [
    "Only the 3 labeled Advent now",
    "These 3, and any you label Advent from now on",
  ]);
});

test("a label no rule uses is deleted at once, with the undo bar", async () => {
  const { label, marks } = await openWindow({ withRule: false });
  click(btn(rowOf("Advent"), "Delete"));
  await until(async () => (await reread(label.id))?.kind !== "label");
  assert.ok(!q(".desk-manage-labels__ask"));
  await until(() => barText());
  assert.match(barText(), /^Label “Advent” deleted\. It was on 3 items\.$/);
  assert.deepEqual(names(), []);
  assert.equal(document.activeElement === q("#deskManageLabelsNew"), true, "focus lands on the New label field");
  click(document.querySelector(".desk-undo__undo"));
  await until(async () => (await reread(label.id))?.kind === "label");
  await until(async () => (await reread(marks[0].id)).labels?.[0] === label.id);
  await until(() => names().includes("Advent"));
});

test("deleting a label a rule uses asks first; Yes keeps its saved passages as items and one undo restores both", async () => {
  const { label, marks, collection } = await openWindow();
  click(btn(rowOf("Advent"), "Delete"));
  const ask = await until(() => q(".desk-manage-labels__ask"));
  assert.equal(ask.querySelector(".desk-manage-labels__ask-text").textContent, "Advent is used by Advent series. Keep its 3 saved passages there?");
  assert.equal((await reread(collection.id)).members[0].type, "rule", "asking writes nothing");
  assert.equal(document.activeElement === btn(ask, "Cancel"), true);
  click(btn(ask, "Yes, keep them"));
  await until(async () => (await reread(collection.id)).members.every((m) => m.type === "item"));
  assert.deepEqual((await reread(collection.id)).members.map((m) => m.recordId).sort(), marks.map((m) => m.id).sort());
  await until(() => barText());
  assert.match(barText(), /^Label “Advent” deleted\./);
  assert.match(barText(), /Its saved passages stay in the collections that used it\./);
  click(document.querySelector(".desk-undo__undo"));
  await until(async () => (await reread(collection.id)).members[0]?.type === "rule");
  await until(async () => (await reread(label.id))?.kind === "label");
});

test("No deletes the label and leaves the rule; Cancel changes nothing and Escape in the question only cancels it", async () => {
  const { label, collection } = await openWindow();
  click(btn(rowOf("Advent"), "Delete"));
  let ask = await until(() => q(".desk-manage-labels__ask"));
  click(btn(ask, "Cancel"));
  await until(() => !q(".desk-manage-labels__ask"));
  assert.equal((await reread(label.id)).kind, "label");
  await settle(20);
  assert.equal(document.activeElement === btn(rowOf("Advent"), "Delete"), true);

  click(btn(rowOf("Advent"), "Delete"));
  ask = await until(() => q(".desk-manage-labels__ask"));
  key(btn(ask, "Cancel"), "Escape");
  await until(() => !q(".desk-manage-labels__ask"));
  assert.ok(document.querySelector(".desk-manage-labels"), "the window is still open");

  click(btn(rowOf("Advent"), "Delete"));
  ask = await until(() => q(".desk-manage-labels__ask"));
  click(btn(ask, "No, just delete the label"));
  await until(async () => (await reread(label.id))?.kind !== "label");
  assert.equal((await reread(collection.id)).members[0].type, "rule");
});

test("a label on a saved footnote has its own Add all, and the delete question counts saved footnotes too (E324's part C)", async () => {
  const { label, collection } = await openWindow();
  const fn = make("footnotePin", { bookKey: "luke", chapter: 1, verse: 35, footnote: "Or “the holy one born.”", labels: [label.id] });
  const withFootnotes = { ...collection, members: [...collection.members, ruleMember({ kind: "footnotePin", label: label.id })] };
  await store.commit({ put: [fn, withFootnotes], remove: [] }, { record: false });
  await until(() => btn(rowOf("Advent"), "Add all saved footnotes labeled Advent…"));
  assert.ok(btn(rowOf("Advent"), "Add all saved passages labeled Advent…"), "the saved passages' button stays beside it");
  click(btn(rowOf("Advent"), "Delete"));
  const ask = await until(() => q(".desk-manage-labels__ask"));
  assert.equal(ask.querySelector(".desk-manage-labels__ask-text").textContent, "Advent is used by Advent series. Keep its 3 saved passages and 1 saved footnote there?");
  click(btn(ask, "Cancel"));
  await until(() => !q(".desk-manage-labels__ask"));
});

test("it redraws when the notebook changes elsewhere", async () => {
  await openWindow({ seeded: false });
  assert.deepEqual(names(), []);
  await store.commit({ put: [make("label", { name: "Lent" })], remove: [] }, { record: false });
  await until(() => names().includes("Lent"));
});

test("a second call focuses the open window and returns the same handle; only one is ever on the page", async () => {
  await openWindow();
  q("#deskManageLabelsNew").focus();
  const again = await openManageLabels({ store, ctx, trigger, announce: () => {} });
  assert.equal(again === handle, true);
  assert.equal(document.querySelectorAll(".desk-manage-labels").length, 1);
  assert.equal(document.activeElement === document.querySelector(".desk-manage-labels .lit-window__title"), true);
});

test("Escape in the window, its ×, and close() each close it and put focus back on the trigger", async () => {
  await openWindow();
  q("#deskManageLabelsNew").focus();
  key(q("#deskManageLabelsNew"), "Escape");
  assert.ok(!document.querySelector(".desk-manage-labels"));
  assert.equal(document.activeElement === trigger, true);

  const first = handle;
  handle = await openManageLabels({ store, ctx, trigger });
  assert.equal(handle === first, false, "a closed window opens anew");
  click(document.querySelector(".desk-manage-labels .lit-panel__close"));
  assert.ok(!document.querySelector(".desk-manage-labels"));
  assert.equal(document.activeElement === trigger, true);

  handle = await openManageLabels({ store, ctx, trigger });
  trigger.blur();
  handle.close();
  assert.ok(!document.querySelector(".desk-manage-labels"));
  assert.equal(document.activeElement === trigger, true);
});

test("a trigger gone from the page is not refocused, and closing removes the window's listeners", async () => {
  await openWindow();
  trigger.remove();
  handle.close();
  assert.ok(!document.querySelector(".desk-manage-labels"));
  // The store's subscription is gone: a change draws nothing into a closed window.
  await store.commit({ put: [make("label", { name: "Later" })], remove: [] }, { record: false });
  await settle(40);
  assert.equal(document.querySelectorAll(".desk-manage-labels").length, 0);
});
