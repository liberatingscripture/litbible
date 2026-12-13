// The live rule in Study's Collections pane (the /collections page went in
// Featherboa's Phase 11e) and the ways a label's bookmarks get
// in (D13, step 5): the rule's line ("Every saved passage labeled Advent · 2"), "from
// Advent", "Leave it out of this collection" and bringing one back, "Stop adding
// new ones" and "Remove"; addRuleToCollection and addRecordsToCollection; the
// pick window's two choices (decision 23); and rules by color and by marker
// (Q415), "by its color." Over the real store on fake-indexeddb.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createRecord } from "../src/lib/desk-records.mjs";
import { createCollection, itemMember, ruleMember, ruleWords } from "../src/lib/desk-collections.mjs";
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
const { addRuleToCollection, addRecordsToCollection, openAddLabel, openAddRecords } = await import("../src/scripts/desk/collections/add-records.js");
const { openPickWindow, closePickWindow } = await import("../src/scripts/desk/pick-window.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory } = await import("../src/scripts/desk/history.js");
const { initUndo } = await import("../src/scripts/desk/undo-bar.js");

let n = 0;
const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const make = (kind, fields) => createRecord(kind, fields, { ...opCtx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });
const store = await openStore({ ctx });
initUndo();
createHistory({ store, ctx });

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

const advent = await store.save(make("label", { name: "Advent" }));
const lent = await store.save(make("label", { name: "Lent" }));
const b1 = await store.save(make("savedPassage", { bookKey: "luke", chapter: 1, verse: 38, endVerse: 38, labels: [advent.id] }));
const b2 = await store.save(make("savedPassage", { bookKey: "luke", chapter: 2, verse: 10, endVerse: 10, labels: [advent.id] }));
const b3 = await store.save(make("savedPassage", { bookKey: "john", chapter: 1, verse: 5, endVerse: 5, labels: [advent.id] }));
const plain = await store.save(make("savedPassage", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16 }));
const note = await store.save(make("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "grace", marker: "note" }));

async function aCollection(name, members = []) {
  const made = createCollection({ name, members }, opCtx());
  await store.change(async () => planSave(made));
  return made;
}
const reread = async (id) => (await store.all()).find((r) => r.id === id);
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const barLink = () => document.querySelector(".desk-undo__link")?.textContent ?? null;
const byText = (root, sel, text) => [...root.querySelectorAll(sel)].find((el) => el.textContent.trim() === text);
// A ruled row's × leaves it out (E309: the icon, in place of the words).
const leaveOuts = (root) => [...root.querySelectorAll(".desk-sheet__card-moves button[aria-label^='Leave ']")];

async function mount(id) {
  for (const old of document.querySelectorAll("[data-test-root], .desk-pick")) old.remove();
  const page = createCollectionPane({
    store,
    ctx,
    paneId: `rp${++n}`,
    getCollection: () => id,
    setCollection: () => {},
    chapterText: async () => null,
    passageText: async () => "words",
    parse: () => null,
  });
  const root = page.el;
  root.dataset.testRoot = "";
  document.body.append(root);
  await until(() => root.firstElementChild, 3000, "the pane's first draw");
  return { root, page };
}

test("a rule's line counts its bookmarks, and each says it is from the label", async () => {
  const c = await aCollection("Advent series", [ruleMember(advent.id)]);
  const { root, page } = await mount(c.id);
  const line = root.querySelector(".collection-page__rule");
  assert.ok(line.textContent.startsWith("Every saved passage labeled Advent · 3"));
  assert.ok(byText(line, "button", "Stop adding new ones").classList.contains("desk-item__stop"));
  assert.ok(byText(line, "button", "Remove").classList.contains("desk-item__stop"));
  const kinds = [...root.querySelectorAll(".desk-item__kind")].map((k) => k.textContent);
  assert.equal(kinds.length, 3);
  assert.ok(kinds.every((k) => k.endsWith("from Advent")));
  assert.equal(leaveOuts(root).length, 3);
  assert.ok(leaveOuts(root).every((b) => b.dataset.tip === "Leave it out of this collection" && b.querySelector("svg")?.dataset.icon === "close"));
  page.destroy();
});

test("Leave it out puts the bookmark in the rule's exceptions; the line counts it and brings it back", async () => {
  const c = await aCollection("Advent series", [ruleMember(advent.id)]);
  const { root, page } = await mount(c.id);
  leaveOuts(root)[0].click();
  await until(async () => (await reread(c.id)).members[0].except.length === 1);
  assert.match(barText(), /left out of Advent series\.$/);
  const left = (await reread(c.id)).members[0].except[0];
  assert.ok([b1.id, b2.id, b3.id].includes(left));
  await until(() => root.querySelector(".collection-page__rule").textContent.includes("1 left out"));
  assert.ok(root.querySelector(".collection-page__rule").textContent.startsWith("Every saved passage labeled Advent · 2"));
  assert.equal(leaveOuts(root).length, 2);

  byText(root.querySelector(".collection-page__rule"), "button", [...root.querySelectorAll(".collection-page__rule button")].find((b) => b.textContent.startsWith("Bring back")).textContent).click();
  await until(async () => (await reread(c.id)).members[0].except.length === 0);
  await until(() => !root.querySelector(".collection-page__rule").textContent.includes("left out"));
  assert.equal(leaveOuts(root).length, 3);
  page.destroy();
});

test("Stop adding new ones turns the rule into items; Remove takes the rule and keeps a bookmark added by hand", async () => {
  const stop = await aCollection("Advent series", [ruleMember(advent.id)]);
  let { root, page } = await mount(stop.id);
  byText(root, "button", "Stop adding new ones").click();
  await until(async () => (await reread(stop.id)).members.every((m) => m.type === "item"));
  const after = await reread(stop.id);
  assert.deepEqual(after.members.map((m) => m.recordId).sort(), [b1.id, b2.id, b3.id].sort());
  assert.equal(barText(), "The 3 saved passages labeled Advent stay in Advent series, and new ones won’t be added.");
  await until(() => !root.querySelector(".collection-page__rule"));
  assert.ok(![...root.querySelectorAll(".desk-item__kind")].some((k) => k.textContent.includes("from")));
  page.destroy();

  const rm = await aCollection("Both ways", [ruleMember(advent.id), itemMember(b1.id)]);
  ({ root, page } = await mount(rm.id));
  byText(root, "button", "Remove").click();
  await until(async () => (await reread(rm.id)).members.length === 1);
  assert.deepEqual((await reread(rm.id)).members.map((m) => [m.type, m.recordId]), [["item", b1.id]]);
  assert.equal(barText(), "The rule “Every saved passage labeled Advent” was removed from Both ways. Saved passages added by hand stay.");
  await until(() => root.querySelectorAll(".desk-item").length === 1);
  page.destroy();
});

test("a rule whose label is gone says so and can only be removed", async () => {
  const gone = await store.save(make("label", { name: "Gone" }));
  const c = await aCollection("Old", [ruleMember(gone.id)]);
  await store.remove(gone.id);
  const { root, page } = await mount(c.id);
  const line = root.querySelector(".collection-page__rule");
  assert.match(line.textContent, /label for this rule is gone/);
  assert.equal(line.querySelectorAll("button").length, 1);
  assert.equal(line.querySelector("button").textContent, "Remove");
  page.destroy();
});

test("addRuleToCollection adds what a rule reaches as items, or the rule, and says where they went", async () => {
  const words = ruleWords({ kind: "savedPassage", label: { name: "Advent" } });
  const add = (collectionId, rule, name = "") => addRuleToCollection({ store, ctx, collectionId, match: advent.id, words, rule, name });
  const items = await aCollection("Items");
  assert.equal(await add(items.id, false), "added");
  assert.equal(barText(), "3 added to Items.");
  assert.match(barLink(), /^Open collection/);
  assert.deepEqual((await reread(items.id)).members.map((m) => m.type), ["item", "item", "item"]);
  assert.equal(await add(items.id, false), "again");
  assert.equal(barText(), "Those saved passages are in Items already.");
  const some = await aCollection("Some", [itemMember(b1.id)]);
  assert.equal(await add(some.id, false), "added");
  assert.equal(barText(), "2 added to Some. 1 was there already.");

  const ruled = await aCollection("Ruled");
  assert.equal(await add(ruled.id, true), "added");
  assert.equal(barText(), "3 saved passages labeled Advent added to Ruled, and new ones will be.");
  assert.deepEqual((await reread(ruled.id)).members.map((m) => [m.type, m.match?.label]), [["rule", advent.id]]);
  assert.equal(await add(ruled.id, true), "again");
  assert.equal(barText(), "Ruled adds every saved passage labeled Advent already.");

  assert.equal(await add("nope", true, "Nope"), "failed");
  assert.match(barText(), /may have been deleted\. Nothing was added\.$/);
});

test("addRecordsToCollection adds once, counts ones already there, and one undo takes the write back", async () => {
  const c = await aCollection("Mixed", [itemMember(note.id)]);
  assert.equal(await addRecordsToCollection({ store, ctx, collectionId: c.id, recordIds: [note.id, plain.id, b1.id, b1.id] }), "added");
  assert.equal(barText(), "2 added to Mixed. 1 was there already.");
  assert.equal((await reread(c.id)).members.length, 3);
  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await reread(c.id)).members.length === 1);
  assert.equal(await addRecordsToCollection({ store, ctx, collectionId: c.id, recordIds: [note.id] }), "again");
  assert.equal(barText(), "That is in Mixed already.");
});

test("the pick window's choices: the first is chosen unless value names another, and a pick hears the choice", async () => {
  closePickWindow("page");
  const heard = [];
  openPickWindow({
    heading: "Labels",
    title: "Add to collection",
    noun: ["collection", "collections"],
    items: [{ id: "a", name: "Advent series" }],
    choices: { label: "Which bookmarks", options: [{ value: "now", label: "Only the 2 labeled Advent now" }, { value: "rule", label: "These 2, and any you label Advent from now on" }] },
    onPick: (item, choice) => heard.push([item.id, choice]),
  });
  const radios = [...document.querySelectorAll(".desk-pick input[type=radio]")];
  assert.deepEqual(radios.map((r) => r.checked), [true, false]);
  assert.equal(document.querySelector(".desk-pick [role=radiogroup]").getAttribute("aria-label"), "Which bookmarks");
  radios[1].checked = true;
  radios[1].dispatchEvent(new Event("change", { bubbles: true }));
  document.querySelector(".desk-pick__row[data-pick=a]").click();
  assert.deepEqual(heard, [["a", "rule"]]);

  openPickWindow({
    heading: "x",
    title: "y",
    noun: ["a", "b"],
    items: [{ id: "a", name: "A" }],
    choices: { label: "c", value: "rule", options: [{ value: "now", label: "now" }, { value: "rule", label: "rule" }] },
    onPick: (item, choice) => heard.push(choice),
  });
  assert.deepEqual([...document.querySelectorAll(".desk-pick input[type=radio]")].map((r) => r.checked), [false, true]);
  closePickWindow("page");
});

test("a label's window lists the collections with the two choices, and New collection… makes one that follows the choice", async () => {
  closePickWindow("page");
  await openAddLabel({ store, ctx, label: { id: advent.id, name: "Advent" }, count: 3 });
  const win = document.querySelector(".desk-pick");
  const labels = [...win.querySelectorAll(".desk-setting__label")].map((s) => s.textContent);
  assert.deepEqual(labels, ["Only the 3 labeled Advent now", "These 3, and any you label Advent from now on"]);
  assert.deepEqual([...win.querySelectorAll("input[type=radio]")].map((r) => r.checked), [false, true]);
  const names = [...win.querySelectorAll(".desk-pick__row:not(.desk-pick__action) .desk-pick__name")].map((s) => s.textContent);
  assert.ok(names.includes("Advent series"));

  // Choosing a collection with the rule choice adds a rule.
  const target = await aCollection("Pick me");
  closePickWindow("page");
  await openAddLabel({ store, ctx, label: { id: advent.id, name: "Advent" }, count: 3 });
  document.querySelector(`.desk-pick__row[data-pick="${target.id}"]`).click();
  await until(async () => (await reread(target.id)).members.length === 1);
  assert.equal((await reread(target.id)).members[0].type, "rule");

  // New collection… with the first choice holds the bookmarks as items.
  closePickWindow("page");
  await openAddLabel({ store, ctx, label: { id: advent.id, name: "Advent" }, count: 3 });
  const radios = [...document.querySelectorAll(".desk-pick input[type=radio]")];
  radios[0].checked = true;
  radios[0].dispatchEvent(new Event("change", { bubbles: true }));
  document.querySelector(".desk-pick__action").click();
  await until(() => document.querySelector(".desk-pick input[type=text], .desk-pick input:not([type])"));
  const field = document.querySelector(".desk-pick input");
  field.value = "From the label";
  field.closest("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  await until(async () => (await store.all()).some((r) => r.kind === "collection" && r.name === "From the label"));
  const made = (await store.all()).find((r) => r.name === "From the label");
  assert.deepEqual(made.members.map((m) => m.type), ["item", "item", "item"]);
  closePickWindow("page");
});

test("Add to collection… on rows chosen: the window lists the collections and a pick adds the records as items", async () => {
  closePickWindow("page");
  const c = await aCollection("For these");
  await openAddRecords({ store, ctx, recordIds: [note.id, plain.id] });
  const win = document.querySelector(".desk-pick");
  assert.match(win.textContent, /Choose the collection for these 2\./);
  assert.equal(win.querySelector(".desk-pick__action .desk-pick__name").textContent, "New collection…");
  win.querySelector(`.desk-pick__row[data-pick="${c.id}"]`).click();
  await until(async () => (await reread(c.id)).members.length === 2);
  assert.equal(barText(), "2 added to For these.");
  await settle(10);
});

test("a rule by color: its line, “by its color” on each row, Bring back by reference, and Stop adding new ones in its words (Q415)", async () => {
  const h1 = await store.save(make("highlight", { bookKey: "mark", chapter: 1, verse: 1, endVerse: 1, color: "yellow", quote: { exact: "words", prefix: "", suffix: "" } }));
  const h2 = await store.save(make("highlight", { bookKey: "mark", chapter: 1, verse: 2, endVerse: 2, color: "yellow", quote: { exact: "words", prefix: "", suffix: "" } }));
  await store.save(make("highlight", { bookKey: "mark", chapter: 1, verse: 3, endVerse: 3, color: "blue", quote: { exact: "words", prefix: "", suffix: "" } }));
  const c = await aCollection("Yellow ones", [ruleMember({ kind: "highlight", color: "yellow" })]);
  const { root, page } = await mount(c.id);
  await until(() => root.querySelectorAll(".desk-item__kind").length === 2, 3000, "the rows");
  const line = root.querySelector(".collection-page__rule");
  assert.ok(line.textContent.startsWith("Every yellow highlight · 2"), line.textContent);
  assert.equal(byText(line, "button", "Stop adding new ones").getAttribute("aria-label"), "Stop adding new yellow highlights to Yellow ones");
  assert.equal(byText(line, "button", "Remove").getAttribute("aria-label"), "Remove rule “Every yellow highlight” from Yellow ones");
  const kinds = [...root.querySelectorAll(".desk-item__kind")].map((k) => k.textContent);
  assert.ok(kinds.every((k) => k.endsWith(" · by its color")), kinds.join(" | "));

  leaveOuts(root)[0].click();
  await until(() => root.querySelector(".collection-page__rule")?.textContent.includes("1 left out"), 3000, "left out");
  const back = [...root.querySelectorAll(".collection-page__rule button")].find((b) => b.textContent.startsWith("Bring back"));
  assert.equal(back.textContent, "Bring back Mark 1:1");
  back.click();
  await until(async () => (await reread(c.id)).members[0].except.length === 0, 3000, "brought back");
  assert.equal(barText(), "Mark 1:1 brought back into Yellow ones.");

  await until(() => !root.querySelector(".collection-page__rule").textContent.includes("left out"), 3000, "drawn again");
  byText(root.querySelector(".collection-page__rule"), "button", "Stop adding new ones").click();
  await until(async () => (await reread(c.id)).members.every((m) => m.type === "item"), 3000, "turned into items");
  assert.deepEqual((await reread(c.id)).members.map((m) => m.recordId), [h1.id, h2.id]);
  assert.equal(barText(), "The 2 yellow highlights stay in Yellow ones, and new ones won’t be added.");
  page.destroy();
});

test("a rule by marker: “by its Question marker” on each row, and Remove takes the rule and keeps a note added by hand (Q415)", async () => {
  await store.save(make("note", { bookKey: "mark", chapter: 2, verse: 1, endVerse: 1, body: "Why?", marker: "question" }));
  const also = await store.save(make("note", { bookKey: "mark", chapter: 2, verse: 2, endVerse: 2, body: "How?", marker: "question" }));
  const c = await aCollection("Asked", [ruleMember({ kind: "note", marker: "question" }), itemMember(also.id)]);
  const { root, page } = await mount(c.id);
  await until(() => root.querySelectorAll(".desk-item__kind").length === 2, 3000, "the rows");
  assert.ok(root.querySelector(".collection-page__rule").textContent.startsWith("Every note with the Question marker · 2"));
  const kinds = [...root.querySelectorAll(".desk-item__kind")].map((k) => k.textContent);
  assert.ok(kinds.every((k) => k.endsWith(" · by its Question marker")), kinds.join(" | "));
  byText(root.querySelector(".collection-page__rule"), "button", "Remove").click();
  await until(async () => (await reread(c.id)).members.length === 1, 3000, "the rule removed");
  assert.deepEqual((await reread(c.id)).members.map((m) => [m.type, m.recordId]), [["item", also.id]]);
  assert.equal(barText(), "The rule “Every note with the Question marker” was removed from Asked. Notes added by hand stay.");
  page.destroy();
});
