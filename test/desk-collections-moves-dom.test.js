// A collection's rows move to the top and the bottom in one press, as a sheet
// part does (E305; BVJ, 2026-12-08: "The items could probably use the same
// move to top/bottom buttons used in sheets' parts"): ⤒ ↑ ↓ ⤓ in one group,
// the ends' buttons off where the row is already, and focus left on the
// nearest move still usable, as E291's is on a sheet. Driven in a browser DOM
// over the real store on fake-indexeddb, through Study's Collections pane.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createCollection, passageMember } from "../src/lib/desk-collections.mjs";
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

const { createCollectionPane } = await import("../src/scripts/desk/collections/collection-pane.js");
const { openStore } = await import("../src/scripts/desk/store.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const store = await openStore({ ctx });

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

const verse = (chapter, v) => passageMember({ bookKey: "john", chapter, verse: v, endVerse: v });

async function keepCollection(name, order) {
  // John 3:16, John 1:1, John 4:1: in Bible order 1:1, 3:16, 4:1.
  const made = { ...createCollection({ name, members: [verse(3, 16), verse(1, 1), verse(4, 1)] }, opCtx()), order };
  await store.change(async () => planSave(made));
  return made;
}

const collection = async (id) => (await store.all()).find((r) => r.id === id);
const rowKeys = (root) => [...root.querySelectorAll("[data-row-key]")].map((r) => r.dataset.rowKey);

function mountPane(id, paneId) {
  const body = document.createElement("div");
  body.className = "desk-pane__body";
  document.body.append(body);
  const p = createCollectionPane({
    store,
    ctx,
    paneId,
    getCollection: () => id,
    setCollection: () => {},
    chapterText: async () => null,
    passageText: async () => "In the beginning.",
    parse: () => null,
  });
  body.append(p.el);
  return { p, destroy: () => (p.destroy(), body.remove()) };
}

const press = (root, where, key, paneId) => root.querySelector(`[data-focus-key="${where}-${key}--${paneId}"]`);

test("⤒ and ⤓ move a row of My order to an end in one press, off where it is already, focus on the nearest move left", async () => {
  const made = await keepCollection("To the ends", "mine");
  const [a, b, c] = made.members.map((m) => m.id);
  const { p, destroy } = mountPane(made.id, "pends");
  try {
    await until(() => rowKeys(p.el).length === 3, 3000, "three rows");
    assert.deepEqual(rowKeys(p.el), [a, b, c]);
    // The group is ⤒ ↑ ↓ ⤓, each off at the end it moves to.
    // The group ends in the row's × (E309), which isn't a move.
    const moves = (key) => [...p.el.querySelector(`[data-row-key="${key}"] .desk-sheet__card-moves`).children].filter((m) => !m.dataset.focusKey.startsWith("remove-"));
    assert.deepEqual(moves(a).map((m) => m.dataset.focusKey.split("-")[0]), ["top", "up", "down", "bottom"]);
    assert.deepEqual(moves(a).map((m) => m.disabled), [true, true, false, false], "the first row: no top, no up");
    assert.deepEqual(moves(b).map((m) => m.disabled), [false, false, false, false]);
    assert.deepEqual(moves(c).map((m) => m.disabled), [false, false, true, true], "the last row: no down, no bottom");
    assert.equal(press(p.el, "top", a, "pends").getAttribute("aria-label"), "Move John 3:16 to the top");
    assert.equal(press(p.el, "bottom", a, "pends").getAttribute("aria-label"), "Move John 3:16 to the bottom");

    // ⤓ on the first row: it goes past both others at once.
    press(p.el, "bottom", a, "pends").click();
    await until(async () => (await collection(made.id)).members.map((m) => m.id).join() === [b, c, a].join(), 3000, "the row at the bottom");
    await until(() => rowKeys(p.el).join() === [b, c, a].join(), 3000, "the rows drawn again");
    // ⤓ and ↓ are off now, so focus goes to ↑, the nearest before them.
    await until(() => document.activeElement?.dataset.focusKey === `up-${a}--pends`, 3000, "focus on ↑");

    // ⤒ on it again: back to the top, focus on ↓ (⤒ and ↑ off).
    press(p.el, "top", a, "pends").click();
    await until(() => rowKeys(p.el).join() === [a, b, c].join(), 3000, "the row back at the top");
    await until(() => document.activeElement?.dataset.focusKey === `down-${a}--pends`, 3000, "focus on ↓");

    // A row in the middle keeps focus on the button it pressed while that stays usable.
    press(p.el, "top", c, "pends").click();
    await until(() => rowKeys(p.el).join() === [c, a, b].join(), 3000, "the last row at the top");
    await until(() => document.activeElement?.dataset.focusKey === `down-${c}--pends`, 3000, "focus on ↓ of the row moved");
  } finally {
    destroy();
    await settle(20);
  }
});

test("⤓ from Bible order starts your order from the screen with the row at its end, and says so", async () => {
  const made = await keepCollection("From Bible order", "bible");
  const [john316, john11, john41] = made.members.map((m) => m.id);
  const { p, destroy } = mountPane(made.id, "pbible");
  try {
    await until(() => rowKeys(p.el).length === 3, 3000, "three rows");
    assert.deepEqual(rowKeys(p.el), [john11, john316, john41], "Bible order");
    press(p.el, "bottom", john11, "pbible").click();
    await until(() => document.querySelector(".desk-undo__text")?.textContent.includes("moved"), 3000, "the undo bar");
    assert.equal(document.querySelector(".desk-undo__text").textContent, "John 1:1 moved. Your order now starts from Bible order.");
    const saved = await collection(made.id);
    assert.equal(saved.order, "mine");
    assert.equal(saved.arranged, true);
    assert.deepEqual(saved.members.map((m) => m.id), [john316, john41, john11], "the screen's order, John 1:1 last");
  } finally {
    destroy();
    await settle(20);
  }
});
