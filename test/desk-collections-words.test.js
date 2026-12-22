// A row's "Add to collection…" keeps those words whatever collections the
// record is in (BVJ, 2026-12-01, for BDR's E255; it said "In Advent small
// group" and "In 2 collections" since E202), and `keepCollections` tells a
// row's chips where the record is (E254), live, by the popover's own test.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createRecord } from "../src/lib/desk-records.mjs";
import { collectionName, createCollection, itemMember, removeItem } from "../src/lib/desk-collections.mjs";
import { planSave } from "../src/lib/desk-store-core.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
await import("./helpers/browser-env.mjs");
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};

const { openStore } = await import("../src/scripts/desk/store.js");
const { collectionsTag, collectionsSubject, openCollectionsPopover, keepCollections } = await import(
  "../src/scripts/desk/collections/collections-popover.js"
);
const { closePanel } = await import("../src/scripts/lit-panel.js");

let n = 0;
const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const make = (kind, fields) => createRecord(kind, fields, { ...opCtx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });

const store = await openStore({ ctx });
const note = await store.save(make("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "grace", marker: "note" }));

async function until(fn, what) {
  const end = Date.now() + 3000;
  while (!fn()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

async function aCollection(name, members = []) {
  const made = createCollection({ name, members }, opCtx());
  await store.change(async () => planSave(made));
  return made;
}

beforeEach(() => {
  closePanel({ force: true });
  document.body.replaceChildren();
});

const tagFor = () => {
  const tag = collectionsTag({ store, ctx, record: note, reference: "John 3:16" });
  document.body.append(tag);
  return tag;
};

/** An element that says the names it is told, as a row's chips do. */
const namesFor = (records = null) => {
  const el = document.createElement("p");
  document.body.append(el);
  const kept = keepCollections(el, {
    store,
    recordId: note.id,
    records,
    show: (collections) => (el.textContent = collections.map((c) => collectionName(c)).join(", ")),
  });
  return { el, kept };
};

test("the button is always Add to collection…, and its name begins with those words", async () => {
  const tag = tagFor();
  await aCollection("Not holding it");
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(tag.textContent, "Add to collection…");
  assert.equal(tag.getAttribute("aria-label"), "Add to collection: note on John 3:16");
});

test("none, one, then two, then back to one: what it is in follows every write, from the store directly, by name", async () => {
  const tag = tagFor();
  const { el } = namesFor();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(el.textContent, "");
  const lent = await aCollection("Lent", [itemMember(note.id)]);
  await until(() => el.textContent === "Lent", "the collection's name");
  const advent = await aCollection("Advent small group", [itemMember(note.id)]);
  await until(() => el.textContent === "Advent small group, Lent", "both, by name");
  assert.equal(tag.textContent, "Add to collection…", "the button's words never change");

  // `removeItem` is imported at the top on purpose: a dynamic import() in here
  // yields to the event loop, which ends an IndexedDB transaction, so the
  // store's write after it threw TransactionInactiveError on Node 22 (CI's
  // Node 24 resolves a cached module without yielding, which hid it).
  await store.change(async ({ all }) => {
    const records = await all();
    const [mine] = records.filter((r) => r.id === advent.id);
    return planSave(removeItem(mine, note.id, opCtx()));
  });
  await until(() => el.textContent === "Lent", "one left");
  assert.ok(lent.id, "Lent holds it still");
});

test("a tick in the popover is heard, and so is the untick", async () => {
  await aCollection("Zebra only"); // "Lent" from the test before already holds the note
  const tag = tagFor();
  const { el } = namesFor();
  await until(() => el.textContent === "Lent", "the first read");
  const panel = await openCollectionsPopover({ trigger: tag, store, ctx, recordId: note.id, name: collectionsSubject(note, "John 3:16") });
  const box = [...panel.querySelectorAll("input[type=checkbox]")].find((x) => x.parentElement.textContent === "Zebra only");
  box.checked = true;
  box.dispatchEvent(new Event("change", { bubbles: true }));
  await until(() => el.textContent === "Lent, Zebra only", "the tick");
  box.checked = false;
  box.dispatchEvent(new Event("change", { bubbles: true }));
  await until(() => el.textContent === "Lent", "the untick");
});

test("a list that hands over the notebook it has read is answered at once, and `refresh` reads it again", async () => {
  const all = await store.all();
  const { el, kept } = namesFor(all);
  assert.equal(el.textContent, "Lent", "no read of its own");
  const quiet = await store.all();
  const zebra = quiet.find((r) => r.kind === "collection" && r.name === "Zebra only");
  await store.change(async () => planSave({ ...zebra, members: [...zebra.members, itemMember(note.id)], modified: new Date(Date.now() + 1000).toISOString() }));
  await kept.refresh();
  assert.equal(el.textContent, "Lent, Zebra only");
});

test("a list's rows share one listener and one read, and one that has left the document is dropped", async () => {
  let all = 0;
  let subscribed = 0;
  const fake = {
    all: async () => {
      all++;
      return [];
    },
    subscribe(fn) {
      subscribed++;
      fake.fn = fn;
      return () => {};
    },
  };
  const rows = Array.from({ length: 30 }, () => {
    const ul = document.createElement("ul");
    document.body.append(ul);
    keepCollections(ul, { store: fake, recordId: "x", show: () => {} });
    return ul;
  });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(subscribed, 1, "one listener for the store");
  assert.equal(all, 1, "one read for the whole list");
  fake.fn(["c"], "this-tab", ["collection"]);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(all, 2, "one read for a collection's change");
  fake.fn(["n"], "this-tab", ["note"]);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(all, 2, "no read for a note's change");
  for (const ul of rows) ul.remove();
  fake.fn(["n"], "this-tab", ["note"]);
  fake.fn(["c"], "this-tab", ["collection"]);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(all, 2, "no read once every row has left");
});
