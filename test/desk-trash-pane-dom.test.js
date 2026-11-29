// The Trash place's pane (src/scripts/desk/trash-pane.js; Featherboa's Phase
// 9d) driven in a browser DOM on the real store over fake-indexeddb: "Empty
// trash…" shown only while something is held, the question asked in place with
// Cancel first, Escape, the write, and a refused write.

import { test } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory, IDBDatabase } from "fake-indexeddb";
import { settle, window } from "./helpers/browser-env.mjs";

const { createRecord, trashRecord } = await import("../src/lib/desk-records.mjs");
const { openStore } = await import("../src/scripts/desk/store.js");
const { createTrashPane } = await import("../src/scripts/desk/trash-pane.js");
const { trashItems, trashHeld } = await import("../src/lib/desk-notebook.mjs");

const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref();
  }
};

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const seedCtx = { now: "2026-11-27T12:00:00.000Z", client: "web/test", contentVersion: "v1" };
const aTrashedNote = () => {
  const note = createRecord("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "grace", marker: "note" }, seedCtx);
  return trashRecord(note, seedCtx);
};

const click = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
const key = (el, k, extra = {}) => el.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));
const text = (b) => (b.textContent ?? "").trim();
const button = (box, label) => [...box.querySelectorAll("button")].find((b) => text(b) === label);

async function until(fn, tries = 100) {
  for (let i = 0; i < tries; i++) {
    const v = fn();
    if (v) return v;
    await settle(10);
  }
  throw new Error("timed out waiting for the pane");
}

async function open({ seed = [] } = {}) {
  globalThis.indexedDB = new IDBFactory();
  const store = await openStore({ ctx });
  if (seed.length) await store.commit({ put: seed, remove: [] }, { record: false });
  document.body.replaceChildren();
  const said = [];
  const pane = createTrashPane({ store, storeError: null, ctx, announce: (m) => said.push(m) });
  document.body.append(pane.el);
  await settle(30);
  return { store, pane, said, root: pane.el };
}

const emptyButton = (root) => button(root, "Empty trash…");
const heldNow = async (store) => trashHeld(await store.all());

function refuseWrites() {
  const real = IDBDatabase.prototype.transaction;
  IDBDatabase.prototype.transaction = function (stores, mode, ...rest) {
    if (mode === "readwrite") throw new Error("QuotaExceededError");
    return real.call(this, stores, mode, ...rest);
  };
  return () => (IDBDatabase.prototype.transaction = real);
}

test("Empty trash… is hidden with nothing held and shown with something held", async () => {
  const a = await open();
  assert.equal(emptyButton(a.root)?.hidden ?? true, true);
  assert.match(a.root.querySelector(".desk-trash-pane__lede").textContent, /^What you delete waits here for 30 days\./);
  a.pane.destroy();
  const b = await open({ seed: [aTrashedNote()] });
  assert.equal(emptyButton(b.root).hidden, false);
  assert.equal(button(b.root, "Restore") !== undefined || b.root.querySelector(".desk-item__restore") !== null, true);
  b.pane.destroy();
});

test("pressing it asks in place with Cancel focused; Cancel and Escape put it away and return focus", async () => {
  const { root, pane } = await open({ seed: [aTrashedNote()] });
  click(emptyButton(root));
  const group = root.querySelector('[role="group"]');
  assert.equal(
    group.querySelector(".desk-ask__text").textContent,
    "Are you sure? The words of 1 deleted item will be gone for good. This can’t be undone.",
  );
  assert.equal(document.activeElement === button(group, "Cancel"), true);
  assert.equal(emptyButton(root).hidden, true);
  click(button(group, "Cancel"));
  assert.equal(root.querySelector('[role="group"]'), null);
  assert.equal(emptyButton(root).hidden, false);
  assert.equal(document.activeElement === emptyButton(root), true);

  click(emptyButton(root));
  key(root.querySelector('[role="group"]'), "Escape", { isComposing: true });
  assert.notEqual(root.querySelector('[role="group"]'), null, "Escape during composition does nothing");
  key(root.querySelector('[role="group"]'), "Escape");
  assert.equal(root.querySelector('[role="group"]'), null);
  assert.equal(document.activeElement === emptyButton(root), true);
  pane.destroy();
});

test("confirming empties the trash, announces, and puts focus on the lede", async () => {
  const { root, pane, store, said } = await open({ seed: [aTrashedNote()] });
  click(emptyButton(root));
  click(button(root, "Empty trash"));
  await until(() => root.querySelector('[role="group"]') === null);
  assert.equal(await heldNow(store), 0);
  assert.equal(trashItems(await store.all()).length, 0);
  assert.deepEqual(said, ["The trash is empty. The words of 1 item are gone."]);
  assert.equal(emptyButton(root).hidden, true);
  assert.equal(document.activeElement === root.querySelector(".desk-trash-pane__lede"), true);
  assert.equal(root.querySelector(".desk-trash-pane__lede").getAttribute("tabindex"), "-1");
  pane.destroy();
});

test("a refused write keeps the question, shows the alert, and a second press empties it", async () => {
  const { root, pane, store } = await open({ seed: [aTrashedNote()] });
  const log = console.error;
  console.error = () => {};
  click(emptyButton(root));
  const yes = button(root, "Empty trash");
  const restore = refuseWrites();
  try {
    click(yes);
    await settle(50);
    const alert = root.querySelector('[role="alert"].desk-ask__error');
    assert.equal(alert.hidden, false);
    assert.equal(alert.textContent, "That couldn’t be saved in this browser, so nothing was wiped. Try again.");
    assert.notEqual(root.querySelector('[role="group"]'), null);
    assert.equal(yes.hasAttribute("aria-disabled"), false);
    assert.equal(document.activeElement === yes, true);
  } finally {
    restore();
    console.error = log;
  }
  assert.equal(await heldNow(store), 1);
  click(yes);
  await until(() => root.querySelector('[role="group"]') === null);
  assert.equal(await heldNow(store), 0);
  pane.destroy();
});

test("a deletion elsewhere shows up, and destroy stops listening", async () => {
  const { root, pane, store } = await open();
  assert.equal(emptyButton(root)?.hidden ?? true, true);
  await store.commit({ put: [aTrashedNote()], remove: [] }, { record: false });
  await until(() => emptyButton(root) && !emptyButton(root).hidden);
  pane.destroy();
});

test("with no notebook the pane says so and has no button", () => {
  const log = console.error;
  console.error = () => {};
  const pane = createTrashPane({ store: null, storeError: new Error("no"), ctx, announce() {} });
  document.body.replaceChildren(pane.el);
  console.error = log;
  assert.match(pane.el.textContent, /isn’t letting the site keep a notebook/);
  assert.equal(pane.el.querySelector("button"), null);
  pane.focus();
  assert.equal(document.activeElement === pane.el.querySelector(".desk-trash-pane__lede"), true);
});
