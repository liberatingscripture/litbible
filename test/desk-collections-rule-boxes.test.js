// A row's "Add to collection…" popover (collections-popover.js) for a record
// a rule can bring in (Q415; BVJ, 2026-12-01: "there should be a way from
// highlights/notes as well as from collections to turn on/off the auto adding
// to collections"): a group of boxes for each rule the record may come in by,
// "Add every yellow highlight automatically," whose tick adds the rule and
// whose untick keeps what it held as items; the record's own boxes, which
// leave it out of a rule and bring it back; and the row's chips, which name
// a collection holding it by a rule. Over the real store on fake-indexeddb.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createRecord } from "../src/lib/desk-records.mjs";
import { addItems, addRule, createCollection, leaveOut, ruleMember } from "../src/lib/desk-collections.mjs";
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
const { heldCollections, openCollectionsPopover, takeOut } = await import("../src/scripts/desk/collections/collections-popover.js");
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

const first = await store.save(make("highlight", { bookKey: "mark", chapter: 1, verse: 1, endVerse: 1, color: "yellow", quote: { exact: "words", prefix: "", suffix: "" } }));
const second = await store.save(make("highlight", { bookKey: "mark", chapter: 1, verse: 2, endVerse: 2, color: "yellow", quote: { exact: "words", prefix: "", suffix: "" } }));
const asked = await store.save(make("note", { bookKey: "mark", chapter: 2, verse: 1, endVerse: 1, body: "Why?", marker: "question" }));
const plainNote = await store.save(make("note", { bookKey: "mark", chapter: 2, verse: 2, endVerse: 2, body: "Plain", marker: "note" }));
const advent = await store.save(make("label", { name: "Advent" }));
const lent = await store.save(make("label", { name: "Lent" }));
const marked = await store.save(make("savedPassage", { bookKey: "mark", chapter: 3, verse: 1, endVerse: 1, labels: [lent.id, advent.id] }));

async function aCollection(name, members = []) {
  const made = createCollection({ name, members }, opCtx());
  await store.change(async () => planSave(made));
  return made;
}
const fresh = (id) => store.get(id);

let trigger;
async function open(recordId) {
  trigger = document.createElement("button");
  trigger.textContent = "Add to collection…";
  document.body.append(trigger);
  return openCollectionsPopover({ trigger, store, ctx, recordId, name: "this one" });
}
afterEach(async () => {
  closePanel({ force: true });
  trigger?.remove();
  for (const r of await store.all()) if (r.kind === "collection") await store.remove(r.id);
});

const ruleBoxes = (panel) => [...panel.querySelectorAll(".desk-labels__rules input[type=checkbox]")];
const itemBoxes = (panel) => [...panel.querySelectorAll(".desk-labels__list input[type=checkbox]")].filter((b) => !b.closest(".desk-labels__rules"));
const named = (boxes) => boxes.map((b) => [b.parentElement.textContent, b.checked]);
const tick = (box, checked) => {
  box.checked = checked;
  box.dispatchEvent(new Event("change", { bubbles: true }));
};
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const barLink = () => document.querySelector(".desk-undo__link")?.textContent ?? "";

test("with no collection to have it, a record's popover offers no rule", async () => {
  const panel = await open(first.id);
  assert.equal(panel.querySelector(".desk-labels__rules").children.length, 0);
  assert.equal(panel.querySelector(".desk-labels__none").hidden, false);
});

test("a highlight's popover has its color's rule as a group of boxes; a tick adds the rule, and the item's box follows it", async () => {
  const c = await aCollection("Yellow ones");
  const panel = await open(first.id);
  const group = panel.querySelector(".desk-labels__rules [role=group]");
  const head = group.querySelector(".desk-labels__for");
  assert.equal(head.textContent, "Add every yellow highlight automatically");
  assert.equal(group.getAttribute("aria-labelledby"), head.id);
  assert.deepEqual(named(ruleBoxes(panel)), [["Yellow ones", false]]);
  assert.deepEqual(named(itemBoxes(panel)), [["Yellow ones", false]]);

  tick(ruleBoxes(panel)[0], true);
  await until(async () => (await fresh(c.id)).members.some((m) => m.type === "rule"), "the rule");
  assert.deepEqual((await fresh(c.id)).members.map((m) => m.match), [{ kind: "highlight", color: "yellow" }]);
  await until(() => barText() === "2 yellow highlights added to Yellow ones, and new ones will be.", "the bar");
  assert.match(barLink(), /^Open collection/);
  await until(() => itemBoxes(panel)[0]?.checked === true, "the item's box, ticked: the rule holds it");
  assert.equal(ruleBoxes(panel)[0].checked, true);

  // Unticked, the record is left out of the rule, which keeps adding the others; ticked, it comes back.
  tick(itemBoxes(panel)[0], false);
  await until(async () => (await fresh(c.id)).members[0].except?.includes(first.id), "left out");
  assert.equal((await fresh(c.id)).members.length, 1, "no item, and the rule stays");
  await until(() => itemBoxes(panel)[0]?.checked === false, "the item's box");
  assert.equal(ruleBoxes(panel)[0].checked, true);
  tick(itemBoxes(panel)[0], true);
  await until(async () => (await fresh(c.id)).members[0].except?.length === 0, "brought back");
  // As an item at the end, which outlasts another copy still leaving it out (collectionFormat 2).
  assert.deepEqual((await fresh(c.id)).members.map((m) => m.recordId ?? m.type), ["rule", first.id]);
});

test("unticking the rule's box keeps what it held as items, says so, and one undo puts the rule back", async () => {
  const c = await aCollection("Yellow ones", [ruleMember({ kind: "highlight", color: "yellow" })]);
  const panel = await open(second.id);
  assert.deepEqual(named(ruleBoxes(panel)), [["Yellow ones", true]]);
  tick(ruleBoxes(panel)[0], false);
  await until(async () => (await fresh(c.id)).members.every((m) => m.type === "item"), "the rule turned into items");
  assert.deepEqual((await fresh(c.id)).members.map((m) => m.recordId), [first.id, second.id]);
  await until(() => barText() === "The 2 yellow highlights stay in Yellow ones, and new ones won’t be added.", "the bar");
  await until(() => ruleBoxes(panel)[0]?.checked === false && itemBoxes(panel)[0]?.checked === true, "the boxes");
  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await fresh(c.id)).members.some((m) => m.type === "rule"), "the undo");
  assert.equal((await fresh(c.id)).members.length, 1);
});

test("a note with a marker has its marker's group; a plain note has none", async () => {
  const c = await aCollection("Questions");
  let panel = await open(asked.id);
  assert.equal(panel.querySelector(".desk-labels__rules .desk-labels__for").textContent, "Add every note with the Question marker automatically");
  tick(ruleBoxes(panel)[0], true);
  await until(async () => (await fresh(c.id)).members.some((m) => m.type === "rule"), "the rule");
  assert.deepEqual((await fresh(c.id)).members[0].match, { kind: "note", marker: "question" });
  await until(() => barText() === "1 note with the Question marker added to Questions, and new ones will be.", "the bar");
  closePanel({ force: true });

  panel = await open(plainNote.id);
  assert.equal(panel.querySelector(".desk-labels__rules").children.length, 0);
  assert.deepEqual(named(itemBoxes(panel)), [["Questions", false]], "its own box stays");
});

test("a saved passage with two labels has a group for each, by name", async () => {
  const c = await aCollection("Seasons");
  const panel = await open(marked.id);
  assert.deepEqual(
    [...panel.querySelectorAll(".desk-labels__rules .desk-labels__for")].map((p) => p.textContent),
    ["Add every saved passage labeled Advent automatically", "Add every saved passage labeled Lent automatically"],
  );
  tick(ruleBoxes(panel)[1], true);
  await until(async () => (await fresh(c.id)).members.some((m) => m.type === "rule"), "the rule");
  assert.deepEqual((await fresh(c.id)).members[0].match, { kind: "savedPassage", label: lent.id });
  await until(() => ruleBoxes(panel)[1]?.checked === true && ruleBoxes(panel)[0]?.checked === false, "only Lent's box");
});

test("a row's chips name a collection holding the record by a rule, and not one leaving it out, by name", () => {
  const h = make("highlight", { bookKey: "mark", chapter: 4, verse: 1, endVerse: 1, color: "blue", quote: { exact: "words", prefix: "", suffix: "" } });
  const byRule = addRule(createCollection({ name: "Blue ones" }, opCtx()), { kind: "highlight", color: "blue" }, [h], opCtx());
  const named = (records) => heldCollections(records, h.id).map((c) => c.name);
  assert.deepEqual(named([h, byRule]), ["Blue ones"]);
  assert.deepEqual(named([h, leaveOut(byRule, h.id, [h], opCtx())]), []);
  const also = addItems(createCollection({ name: "Also" }, opCtx()), [h.id], opCtx());
  assert.deepEqual(named([h, byRule, also]), ["Also", "Blue ones"]);
  assert.deepEqual(named([also]), [], "a record the notebook doesn't hold is in none");
});

test("taking a record out from its chip leaves it out of a rule that holds it, and takes an item out of the rest", async () => {
  const byRule = await aCollection("Every question", [ruleMember({ kind: "note", marker: "question" })]);
  const item = addItems(await aCollection("Kept by hand"), [asked.id], opCtx());
  await store.change(async () => planSave(item));
  const left = await takeOut({ store, ctx, collectionId: byRule.id, recordId: asked.id });
  assert.equal(left.ruled, true);
  assert.equal(left.plan.changed, true);
  assert.deepEqual((await fresh(byRule.id)).members.find((m) => m.type === "rule").except, [asked.id], "its rule leaves it out and stays");
  const out = await takeOut({ store, ctx, collectionId: item.id, recordId: asked.id });
  assert.equal(out.ruled, false);
  assert.deepEqual((await fresh(item.id)).members, []);
  const again = await takeOut({ store, ctx, collectionId: item.id, recordId: asked.id });
  assert.ok(!again.plan.changed, "out already, so nothing is written");
  const gone = await takeOut({ store, ctx, collectionId: item.id, recordId: "00000000-0000-4000-8000-00000000dead" });
  assert.equal(gone.plan.missing, true);
});
