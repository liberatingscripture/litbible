// A collection's "Add ▾" (STUDY-DESK-FIXES.md, E177; BVJ, 2026-11-19), driven
// in a browser DOM through Study's Collections pane (the /collections page went
// in Featherboa's Phase 11e): the menu and its keys, Passage… and its ×,
// Sheet…, Saved passages by label…, Saved footnotes by label… (E324's part
// C), Highlights by color…, and Notes by marker… (E154's pick window; the last
// two Q415's), and the pane's From Notes. Over
// the real store on fake-indexeddb, with the readers faked. The
// menu is the desk's one button menu (button-menu.js), which the sheet's gap
// pill uses too.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createCollection, isLabelRule } from "../src/lib/desk-collections.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";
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
const { openButtonMenu } = await import("../src/scripts/desk/button-menu.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { initUndo } = await import("../src/scripts/desk/undo-bar.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const store = await openStore({ ctx });
initUndo();

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

const live = [];
async function clearAll() {
  for (const p of live.splice(0)) p.destroy();
  for (const old of document.querySelectorAll("[data-test-root], .desk-pick, [role=menu]")) old.remove();
  for (const r of await store.all()) await store.remove(r.id).catch(() => {});
}

let n = 0;
const make = (kind, fields) => createRecord(kind, fields, { ...opCtx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });
async function keep(record) {
  await store.change(async () => planSave(record));
  return record;
}
const keepCollection = (name, members = []) => keep(createCollection({ name, members }, opCtx()));
const collection = async (id) => (await store.all()).find((r) => r.id === id);

/** A pane showing collection `id`, as the old page's helper did; returns its element. */
async function page(id, options = {}) {
  const p = pane(`pg${++n}`, id, options);
  await until(() => p.el.firstElementChild, 3000, "the pane's first draw");
  return p.el;
}

function pane(paneId, shows, { showMine } = {}) {
  const p = createCollectionPane({
    store,
    ctx,
    paneId,
    getCollection: () => shows,
    setCollection: () => {},
    showPassage: () => null,
    showSheet: () => ({ changed: true }),
    ...(showMine ? { showMine } : {}),
    chapterText: async () => null,
    passageText: async () => "For God so loved the world.",
    parse: () => null,
  });
  p.el.dataset.testRoot = paneId;
  document.body.append(p.el);
  live.push(p);
  return p;
}

const byText = (root, sel, text) => [...root.querySelectorAll(sel)].find((el) => el.textContent.trim() === text);
const addButton = (root) => root.querySelector(".collection-page__add");
const menuEl = () => document.querySelector("[role=menu]");
const lines = () => [...menuEl().querySelectorAll("[role=menuitem]")];
const lineWords = () => lines().map((b) => b.querySelector(".desk-title__label").textContent);
const lineNamed = (words) => lines().find((b) => b.querySelector(".desk-title__label").textContent === words);
const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";

test("Add ▾ is the pane's one primary button, and opens a menu of seven: Passage…, Sheet…, Saved passages by label…, Saved footnotes by label…, Highlights by color…, Notes by marker…, From Notebook", async () => {
  await clearAll();
  const c = await keepCollection("Readings");
  const root = await page(c.id, { showMine: () => null });
  await until(() => addButton(root), 3000, "the collection");
  const add = addButton(root);
  assert.equal(add.textContent.trim(), "Add");
  assert.ok(add.classList.contains("desk-sheet__btn--primary"));
  assert.equal(root.querySelectorAll(".desk-sheet__btn--primary").length, 1, "one primary button (E126)");
  assert.equal(add.getAttribute("aria-haspopup"), "menu");
  assert.equal(add.getAttribute("aria-expanded"), "false");
  add.click();
  assert.ok(menuEl(), "the menu opens");
  assert.equal(menuEl().getAttribute("aria-label"), "Add to Readings");
  assert.equal(add.getAttribute("aria-expanded"), "true");
  assert.equal(add.getAttribute("aria-controls"), menuEl().id);
  assert.deepEqual(lineWords(), ["Passage…", "Sheet…", "Saved passages by label…", "Saved footnotes by label…", "Highlights by color…", "Notes by marker…", "From Notebook"]);
  assert.ok(document.activeElement === lineNamed("Passage…"), "focus on its first line");
  // Nothing to choose from: each says why, beside it and in its description.
  const sheet = lineNamed("Sheet…");
  assert.equal(sheet.getAttribute("aria-disabled"), "true");
  assert.equal(sheet.querySelector(".desk-title__hint").textContent, "no sheets yet");
  const label = lineNamed("Saved passages by label…");
  assert.equal(label.getAttribute("aria-disabled"), "true");
  assert.equal(label.querySelector(".desk-title__hint").textContent, "no labeled saved passages yet");
  assert.notEqual(sheet.getAttribute("aria-describedby"), label.getAttribute("aria-describedby"), "each reason has its own id");
  const footnotes = lineNamed("Saved footnotes by label…");
  assert.equal(footnotes.getAttribute("aria-disabled"), "true");
  assert.equal(footnotes.querySelector(".desk-title__hint").textContent, "no labeled saved footnotes yet");
  const colors = lineNamed("Highlights by color…");
  assert.equal(colors.getAttribute("aria-disabled"), "true");
  assert.equal(colors.querySelector(".desk-title__hint").textContent, "no highlights yet");
  const markers = lineNamed("Notes by marker…");
  assert.equal(markers.getAttribute("aria-disabled"), "true");
  assert.equal(markers.querySelector(".desk-title__hint").textContent, "no notes with a marker yet");
  // BVJ: "On /desk, it should open the My Notes pane": a button, not a link.
  const notebook = lineNamed("From Notebook");
  assert.equal(notebook.tagName, "BUTTON");
  // The arrows pass over the disabled lines.
  key(document.activeElement, "ArrowDown");
  assert.ok(document.activeElement === notebook, "focus");
  key(document.activeElement, "ArrowDown");
  assert.ok(document.activeElement === lineNamed("Passage…"), "and wrap");
  // Escape closes it and hands focus back to Add.
  key(document.activeElement, "Escape");
  assert.equal(menuEl(), null);
  assert.ok(document.activeElement === add, "focus");
  assert.equal(add.getAttribute("aria-expanded"), "false");
  // A second press while it is open closes it.
  add.click();
  add.click();
  assert.equal(menuEl(), null);
});

test("a mouse's second press on a menu's button closes the menu and is only that: the click that follows opens nothing", async () => {
  await clearAll();
  const c = await keepCollection("Readings");
  const root = await page(c.id);
  await until(() => addButton(root), 3000, "the collection");
  const add = addButton(root);
  const down = (el) => el.dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true }));
  const click = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
  down(add);
  click(add);
  assert.ok(menuEl(), "open");
  down(add);
  assert.equal(menuEl(), null, "shut at the press");
  click(add);
  assert.equal(menuEl(), null, "and its click opens nothing");
  assert.ok(document.activeElement === add, "focus is the button's");
  down(add);
  click(add);
  assert.ok(menuEl(), "the next press opens it");
  // Let go elsewhere, the press brings no click to the button, and the next one is its own.
  down(add);
  assert.equal(menuEl(), null);
  click(document.body);
  click(add);
  assert.ok(menuEl());
  down(add);
  key(add, "Enter"); // a key meanwhile is its own too
  click(add);
  assert.ok(menuEl());
  down(document.body);
  assert.equal(menuEl(), null, "a press anywhere else closes it");
});

test("Passage… opens the Save window, its Verses empty with focus and this collection ticked; Cancel and Escape hand focus back to Add (E324)", async () => {
  await clearAll();
  const c = await keepCollection("Readings");
  const root = await page(c.id);
  await until(() => addButton(root), 3000, "the collection");
  const win = () => document.querySelector(".desk-saved-form");
  addButton(root).click();
  lineNamed("Passage…").click();
  assert.equal(menuEl(), null, "the menu closes first");
  assert.ok(win(), "the Save window");
  assert.equal(win().querySelector(".lit-panel__heading").textContent, "Save passage");
  const verses = win().querySelector(".desk-bookmark-form__verse");
  assert.equal(verses.value, "", "nothing typed yet");
  assert.ok(document.activeElement === verses, "focus");
  await until(() => !win().querySelector(".desk-save-collections").hidden, 3000, "the Collections group");
  const box = [...win().querySelectorAll(".desk-save-collections input[type=checkbox]")].find((b) => b.closest("label")?.textContent.trim() === "Readings");
  assert.ok(box?.checked, "this collection ticked to start");
  byText(win(), "button", "Cancel").click();
  assert.equal(win(), null);
  assert.ok(document.activeElement === addButton(root), "focus");
  addButton(root).click();
  lineNamed("Passage…").click();
  key(win().querySelector(".desk-bookmark-form__verse"), "Escape");
  assert.equal(win(), null);
  assert.ok(document.activeElement === addButton(root), "focus");
  assert.equal((await collection(c.id)).members.length, 0, "nothing written");
});

test("Sheet… lists the reader's sheets, no templates; a pick adds the sheet, and the bar says so", async () => {
  await clearAll();
  const sheet = await keep(createSheet({ title: "Week 1", template: "blank", modules: [makeModule("text")] }, opCtx()));
  await keep({ ...createSheet({ title: "My template", template: "blank", modules: [makeModule("text")] }, opCtx()), isTemplate: true });
  const c = await keepCollection("Readings");
  const root = await page(c.id);
  await until(() => addButton(root), 3000, "the collection");
  addButton(root).click();
  const line = lineNamed("Sheet…");
  assert.equal(line.getAttribute("aria-disabled"), null, "there is a sheet to choose");
  line.click();
  await until(() => document.querySelector(".desk-pick"), 3000, "the pick window");
  const rows = [...document.querySelectorAll(".desk-pick .desk-pick__row")];
  assert.deepEqual(rows.map((r) => r.querySelector(".desk-pick__name").textContent), ["Week 1"], "no template");
  rows[0].click();
  await until(async () => (await collection(c.id)).members.some((m) => m.type === "item" && m.recordId === sheet.id), 3000, "the sheet added");
  await until(() => barText() === "Week 1 added to Readings.", 3000, "the bar");
  // Opened again, the window says the collection holds it.
  await until(() => addButton(root), 3000, "the view drawn again");
  addButton(root).click();
  lineNamed("Sheet…").click();
  await until(() => document.querySelector(".desk-pick .desk-pick__detail"), 3000, "the window again");
  assert.equal(document.querySelector(".desk-pick .desk-pick__detail").textContent, "In Readings already");
  document.querySelector(".desk-pick").remove();
});

test("Saved passages by label… lists the labels on a saved passage with their counts, and decision 23's two choices; the first choice adds a rule", async () => {
  await clearAll();
  const advent = await keep(make("label", { name: "Advent" }));
  await keep(make("label", { name: "Unused" }));
  await keep(make("savedPassage", { bookKey: "luke", chapter: 1, verse: 38, endVerse: 38, labels: [advent.id] }));
  await keep(make("savedPassage", { bookKey: "luke", chapter: 2, verse: 10, endVerse: 10, labels: [advent.id] }));
  const c = await keepCollection("Readings");
  const root = await page(c.id);
  await until(() => addButton(root), 3000, "the collection");
  addButton(root).click();
  lineNamed("Saved passages by label…").click();
  await until(() => document.querySelector(".desk-pick"), 3000, "the pick window");
  const win = document.querySelector(".desk-pick");
  const rows = [...win.querySelectorAll(".desk-pick__row")];
  assert.deepEqual(rows.map((r) => r.querySelector(".desk-pick__name").textContent), ["Advent"], "only a label on a saved passage");
  assert.equal(rows[0].querySelector(".desk-pick__detail").textContent, "2 saved passages");
  const choices = [...win.querySelectorAll("input[type=radio]")];
  assert.deepEqual(
    choices.map((r) => r.closest("label").textContent.trim()),
    ["Only the ones with that label now", "Those, and any you give that label from now on"],
  );
  assert.ok(choices[1].checked, "the rule is chosen to start, as the label's own shortcut");
  // Labels are the reader's own and may be many, so they keep the filter box (E313).
  assert.equal(document.activeElement === win.querySelector(".desk-pick__filter"), true, "focus in the filter box");
  rows[0].click();
  await until(async () => (await collection(c.id)).members.some(isLabelRule), 3000, "the rule added");
  await until(() => barText() === "2 saved passages labeled Advent added to Readings, and new ones will be.", 3000, "the bar");
});

test("Saved footnotes by label… lists the labels on a saved footnote, and its rule is saved footnotes' own (E324's part C)", async () => {
  await clearAll();
  const advent = await keep(make("label", { name: "Advent" }));
  const lent = await keep(make("label", { name: "Lent" }));
  await keep(make("footnotePin", { bookKey: "luke", chapter: 1, verse: 35, footnote: "Or “the holy one born.”", labels: [advent.id] }));
  await keep(make("savedPassage", { bookKey: "luke", chapter: 2, verse: 10, endVerse: 10, labels: [lent.id] }));
  const c = await keepCollection("Readings");
  const root = await page(c.id);
  await until(() => addButton(root), 3000, "the collection");
  addButton(root).click();
  const line = lineNamed("Saved footnotes by label…");
  assert.equal(line.getAttribute("aria-disabled"), null, "a saved footnote carries a label");
  line.click();
  await until(() => document.querySelector(".desk-pick"), 3000, "the pick window");
  const win = document.querySelector(".desk-pick");
  const rows = [...win.querySelectorAll(".desk-pick__row")];
  assert.deepEqual(rows.map((r) => r.querySelector(".desk-pick__name").textContent), ["Advent"], "only a label on a saved footnote");
  assert.equal(rows[0].querySelector(".desk-pick__detail").textContent, "1 saved footnote");
  assert.equal(win.querySelector(".desk-pick__lead").textContent, "Choose the label whose saved footnotes go in Readings.");
  rows[0].click();
  const ruled = (m) => m.type === "rule" && m.match.kind === "footnotePin" && m.match.label === advent.id;
  await until(async () => (await collection(c.id)).members.some(ruled), 3000, "saved footnotes' rule added");
  await until(() => barText() === "1 saved footnote labeled Advent added to Readings, and new ones will be.", 3000, "the bar");
});

test("Highlights by color… lists the colors in use, in the Highlight menu's order, with counts; Only the ones now adds them as items (Q415)", async () => {
  await clearAll();
  const y1 = await keep(make("highlight", { bookKey: "luke", chapter: 1, verse: 46, endVerse: 46, color: "yellow", quote: { exact: "words", prefix: "", suffix: "" } }));
  const y2 = await keep(make("highlight", { bookKey: "luke", chapter: 1, verse: 47, endVerse: 47, color: "yellow", quote: { exact: "words", prefix: "", suffix: "" } }));
  await keep(make("highlight", { bookKey: "luke", chapter: 1, verse: 48, endVerse: 48, color: "pink", quote: { exact: "words", prefix: "", suffix: "" } }));
  const c = await keepCollection("Readings");
  const root = await page(c.id);
  await until(() => addButton(root), 3000, "the collection");
  addButton(root).click();
  const line = lineNamed("Highlights by color…");
  assert.equal(line.getAttribute("aria-disabled"), null, "there are highlights to choose");
  assert.equal(lineNamed("Notes by marker…").getAttribute("aria-disabled"), "true");
  line.click();
  await until(() => document.querySelector(".desk-pick"), 3000, "the pick window");
  const win = document.querySelector(".desk-pick");
  const rows = [...win.querySelectorAll(".desk-pick__row")];
  assert.deepEqual(rows.map((r) => r.querySelector(".desk-pick__name").textContent), ["Yellow", "Pink"]);
  assert.deepEqual(rows.map((r) => r.querySelector(".desk-pick__detail").textContent), ["2 highlights", "1 highlight"]);
  const choices = [...win.querySelectorAll("input[type=radio]")];
  assert.deepEqual(
    choices.map((r) => r.closest("label").textContent.trim()),
    ["Only the ones in that color now", "Those, and any you highlight in that color from now on"],
  );
  assert.ok(choices[1].checked, "the rule is chosen to start");
  // Four colors at most, so no box to filter them, and focus starts on the choice (E313).
  assert.equal(win.querySelector(".desk-pick__filter"), null, "no filter box");
  assert.equal(document.activeElement === choices[1], true, "focus on the chosen choice");
  assert.equal(win.querySelector(".desk-pick__count").hidden, true, "no count line over two rows");
  choices[0].checked = true;
  choices[0].dispatchEvent(new Event("change", { bubbles: true }));
  rows[0].click();
  await until(async () => (await collection(c.id)).members.length === 2, 3000, "the highlights added");
  assert.deepEqual((await collection(c.id)).members.map((m) => [m.type, m.recordId]), [["item", y1.id], ["item", y2.id]]);
  await until(() => barText() === "2 added to Readings.", 3000, "the bar");
});

test("Notes by marker… lists the markers in use but the plain note's; a pick adds the rule, and opened again the window says so (Q415)", async () => {
  await clearAll();
  await keep(make("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "Why the world?", marker: "question" }));
  await keep(make("note", { bookKey: "john", chapter: 3, verse: 17, endVerse: 17, body: "Sent in love", marker: "heart" }));
  await keep(make("note", { bookKey: "john", chapter: 3, verse: 18, endVerse: 18, body: "Plain", marker: "note" }));
  const c = await keepCollection("Readings");
  const root = await page(c.id);
  await until(() => addButton(root), 3000, "the collection");
  addButton(root).click();
  assert.equal(lineNamed("Highlights by color…").getAttribute("aria-disabled"), "true");
  lineNamed("Notes by marker…").click();
  await until(() => document.querySelector(".desk-pick"), 3000, "the pick window");
  const rows = () => [...document.querySelectorAll(".desk-pick .desk-pick__row")];
  assert.deepEqual(rows().map((r) => r.querySelector(".desk-pick__name").textContent), ["Question", "Heart"]);
  assert.deepEqual(rows().map((r) => r.querySelector(".desk-pick__detail").textContent), ["1 note", "1 note"]);
  assert.deepEqual(
    [...document.querySelectorAll(".desk-pick input[type=radio]")].map((r) => r.closest("label").textContent.trim()),
    ["Only the ones with that marker now", "Those, and any you give that marker from now on"],
  );
  assert.equal(document.querySelector(".desk-pick .desk-pick__filter"), null, "a handful of markers: no filter box (E313)");
  rows()[0].click();
  await until(async () => (await collection(c.id)).members.some((m) => m.type === "rule"), 3000, "the rule added");
  assert.deepEqual((await collection(c.id)).members.map((m) => m.match), [{ kind: "note", marker: "question" }]);
  await until(() => barText() === "1 note with the Question marker added to Readings, and new ones will be.", 3000, "the bar");
  await until(() => root.querySelector(".collection-page__rule"), 3000, "the rule's line");
  assert.ok(root.querySelector(".collection-page__rule").textContent.startsWith("Every note with the Question marker · 1"));
  // Opened again, the marker says its new ones are added already.
  await until(() => addButton(root), 3000, "the view drawn again");
  addButton(root).click();
  lineNamed("Notes by marker…").click();
  await until(() => rows().length === 2, 3000, "the window again");
  assert.deepEqual(rows().map((r) => r.querySelector(".desk-pick__detail").textContent), ["1 note, new ones added already", "1 note"]);
  document.querySelector(".desk-pick").remove();
});

test("in Study's Collections pane the last line is From Notebook, which asks for a Notebook tab and keeps this one", async () => {
  await clearAll();
  const c = await keepCollection("Readings");
  const asked = [];
  const p = pane("p3", c.id, { showMine: (keepId) => asked.push(keepId) });
  await until(() => addButton(p.el), 3000, "the collection");
  addButton(p.el).click();
  assert.deepEqual(lineWords(), ["Passage…", "Sheet…", "Saved passages by label…", "Saved footnotes by label…", "Highlights by color…", "Notes by marker…", "From Notebook"]);
  assert.equal(menuEl().id, "collectionAddMenu-p3", "the pane's id on the menu's");
  const mine = lineNamed("From Notebook");
  assert.equal(mine.tagName, "BUTTON");
  mine.click();
  assert.deepEqual(asked, ["p3"], "this pane keeps its place");
  assert.equal(menuEl(), null);
});

test("a host with no way to the notebook's list has no From Notebook line", async () => {
  await clearAll();
  const c = await keepCollection("Readings");
  const p = pane("p4", c.id);
  await until(() => addButton(p.el), 3000, "the collection");
  addButton(p.el).click();
  assert.deepEqual(lineWords(), ["Passage…", "Sheet…", "Saved passages by label…", "Saved footnotes by label…", "Highlights by color…", "Notes by marker…"]);
  key(document.activeElement, "Escape");
});

test("the button menu: a link line is a link, a click on a line closes the menu first, and a menu with every line disabled still takes focus", async () => {
  for (const old of document.querySelectorAll("[role=menu]")) old.remove();
  const button = document.createElement("button");
  document.body.append(button);
  const picked = [];
  openButtonMenu({
    button,
    id: "testMenu",
    label: "Test",
    items: [
      { label: "One", type: "one" },
      { label: "Two", type: "two", disabled: true, why: "not now" },
      { label: "Away", type: "away", href: "/elsewhere/" },
    ],
    onPick: (type) => picked.push([type, Boolean(menuEl())]),
  });
  assert.ok(menuEl().classList.contains("desk-pane__menu--plain"));
  lineNamed("Two").click();
  assert.deepEqual(picked, [], "a disabled line does nothing");
  assert.equal(lineNamed("Away").getAttribute("href"), "/elsewhere/");
  lineNamed("One").click();
  assert.deepEqual(picked, [["one", false]], "closed before the pick runs");
  openButtonMenu({ button, id: "testMenu2", label: "Test", items: [{ label: "Only", type: "x", disabled: true, why: "no" }], onPick: () => {} });
  assert.ok(document.activeElement === menuEl(), "focus");
  key(menuEl(), "Escape");
  assert.ok(document.activeElement === button, "focus");
  button.remove();
  await settle();
});
