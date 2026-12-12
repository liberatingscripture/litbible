// One row per record in a collection, drawn in Study's Collections pane (BVJ,
// 2026-11-20; the /collections page went in Featherboa's Phase 11e): members
// with a sheet part's head, a run per kind (E192), Bible order's nesting
// (E193), the group labels' type (E195), My order's gap pills (E196), a
// pinned footnote cut at three lines (E199), the moves' tooltips (E200),
// Bring back keeping its place (E201), the column’s marker (E207), a move
// from another order holding the row on screen (E213), a heading's line
// level and draggable (E214), and the passage form's "It's also inside"
// (E194). Driven through the real pane over
// fake-indexeddb, as test/desk-collections-page.test.js is.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createRecord } from "../src/lib/desk-records.mjs";
import { readFileSync } from "node:fs";
import { addItems, addRule, createCollection, headingMember, passageMember } from "../src/lib/desk-collections.mjs";
import { planSave } from "../src/lib/desk-store-core.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";
import { assembleChapter } from "../src/lib/anchor-core.mjs";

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
const { initUndo } = await import("../src/scripts/desk/undo-bar.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
let n = 0;
const make = (kind, fields) => createRecord(kind, fields, { ...opCtx(), id: `00000000-0000-4000-9000-${String(++n).padStart(12, "0")}` });

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

const store = await openStore({ ctx });
initUndo();
const collections = async () => (await store.all()).filter((r) => r.kind === "collection" && !r.deleted);
const save = (record) => store.change(async () => planSave(record));

const live = [];
async function clearAll() {
  for (const p of live.splice(0)) p.destroy();
  for (const r of await store.all()) await store.remove(r.id).catch(() => {});
}

let serial = 0;

/**
 * A Collections pane on the collection a `?id=` names. `scroller` puts it in a
 * pane body that scrolls, as desk-panes.js does; `page.body` is that body.
 */
async function mount(search = "", { scroller = false } = {}) {
  for (const old of document.querySelectorAll("[data-test-root], .desk-pick")) old.remove();
  const paneId = `ps${++serial}`;
  const field = { value: new URLSearchParams(search).get("id") };
  const page = createCollectionPane({
    store,
    ctx,
    paneId,
    getCollection: () => field.value,
    setCollection: (id) => (field.value = id),
    chapterText: async () => luke1,
    passageText: async () => "My soul magnifies the Lord.",
    parse: (raw) => {
      const m = /^luke (\d+):(\d+)(?:-(\d+))?$/i.exec(raw.trim());
      return m ? { bookKey: "luke", chapter: Number(m[1]), verse: Number(m[2]), endVerse: m[3] ? Number(m[3]) : undefined } : null;
    },
  });
  const root = page.el;
  root.dataset.testRoot = "";
  let body = null;
  if (scroller) {
    body = document.createElement("div");
    body.className = "desk-pane__body";
    body.dataset.testRoot = "";
    body.style.overflowY = "auto";
    body.append(root);
    document.body.append(body);
  } else {
    document.body.append(root);
  }
  live.push(page);
  await until(() => root.firstElementChild, 3000, "the pane's first draw");
  return { root, page: { destroy: page.destroy, paneId, body } };
}

// Luke 1:1–56, one short line a verse, so the passage form can check what it adds.
const luke1 = assembleChapter(new Map(Array.from({ length: 56 }, (_, i) => [i + 1, `Verse ${i + 1} of Luke 1.`])));

const byText = (root, sel, text) => [...root.querySelectorAll(sel)].find((el) => el.textContent.trim() === text);

/** Luke 1:46–55, and inside it a note, a bookmark and a pinned footnote; a note on 1:56 that only touches it; a sheet. */
async function magnificat(order) {
  const note = make("note", { bookKey: "luke", chapter: 1, verse: 47, endVerse: 47, body: "My spirit rejoices", marker: "note" });
  const mark = make("bookmark", { bookKey: "luke", chapter: 1, verse: 50, endVerse: 50, label: "" });
  const pin = make("footnotePin", { bookKey: "luke", chapter: 1, verse: 48, endVerse: 48, footnote: "Lowliness: the word is the one used of a slave." });
  const across = make("note", { bookKey: "luke", chapter: 1, verse: 55, endVerse: 56, body: "Mary stays three months", marker: "note" });
  for (const r of [note, mark, pin, across]) await save(r);
  const passage = passageMember({ bookKey: "luke", chapter: 1, verse: 46, endVerse: 55 });
  let c = createCollection({ name: "Advent small group", members: [passage] }, opCtx());
  c = addItems(c, [note.id, mark.id, pin.id, across.id], opCtx());
  c = { ...c, order };
  await save(c);
  return { c, note, mark, pin, across, passage };
}

test("E192: each member is its own row, one run per kind, and the pane marks its column (E207)", async () => {
  await clearAll();
  const { c } = await magnificat("type");
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelectorAll(".collection-page__member").length === 5, 3000, "five members");
  const members = root.querySelector(".collection-page__members");
  const runs = [...members.querySelectorAll(".collection-page__run")];
  assert.deepEqual(
    runs.map((r) => r.querySelectorAll(":scope > .collection-page__member").length),
    [1, 2, 1, 1],
    "Passages, Notes (two), Highlights none, Bookmarks, Pinned footnotes",
  );
  assert.equal(root.querySelector("h3").dataset.collectionShown, c.id);
  page.destroy();
});

test("E195: the group labels are the notebook's small headings, one level under the pane's title", async () => {
  await clearAll();
  const { c } = await magnificat("type");
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelector(".collection-page__group"), 3000, "a group label");
  const labels = [...root.querySelectorAll(".collection-page__group")];
  assert.ok(labels.every((h) => h.tagName === "H4" && h.classList.contains("desk-np__h3")));
  assert.deepEqual(
    labels.map((h) => h.textContent),
    ["Passages", "Notes", "Bookmarks", "Pinned footnotes"],
  );
  page.destroy();
});

test("E193: in Bible order a record wholly inside a passage nests in its row; one that runs past stands alone", async () => {
  await clearAll();
  const { c, passage } = await magnificat("bible");
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelector(".collection-page__nested"), 3000, "the nested list");
  const host = root.querySelector(`[data-row-key="${passage.id}"]`);
  const nested = [...host.querySelectorAll(".collection-page__nested > [data-row-key]")];
  assert.equal(nested.length, 3, "the note, the bookmark and the pin");
  const bookmarkRow = nested.find((li) => /Bookmark/.test(li.querySelector(".desk-item__kind")?.textContent ?? ""));
  assert.ok(bookmarkRow, "the bookmark is among them");
  assert.equal(bookmarkRow.querySelector(".desk-sheet__words"), null, "a nested bookmark drops its words");
  const acrossRow = [...root.querySelectorAll(".collection-page__members [data-row-key]")].find(
    (li) => li.querySelector(".desk-item__body, .desk-note__body")?.textContent.includes("Mary stays") || li.textContent.includes("Mary stays"),
  );
  assert.ok(acrossRow, "the note across 55–56 is drawn");
  assert.equal(acrossRow.closest(".collection-page__nested"), null, "a partial overlap stands alone");
  assert.ok(acrossRow.classList.contains("collection-page__member"));
  assert.equal(root.querySelector(".collection-page__group"), null, "no group label without a Sheets group above");
  // By type never nests.
  const type = [...root.querySelectorAll(".desk-seg__input")].find((i) => i.value === "type");
  type.checked = true;
  type.dispatchEvent(new Event("change", { bubbles: true }));
  await until(() => !root.querySelector(".collection-page__nested"), 3000, "By type to draw flat");
  assert.equal((await collections())[0].order, "type");
  page.destroy();
});

test("E199: a pinned footnote is cut at three lines with a caret, as a passage's words are", async () => {
  await clearAll();
  const { c } = await magnificat("type");
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelector(".desk-item__pin-row"), 3000, "the pin's row");
  const row = [...root.querySelectorAll(".collection-page__member")].find((li) => li.textContent.includes("Lowliness"));
  assert.ok(row, "the pinned footnote's row");
  assert.ok(row.querySelector(".desk-item__pin-row .desk-item__more"), "a caret beside it");
  assert.equal(row.querySelector(".desk-np-row__pin"), null, "not the notebook's own clamp");
  assert.match(row.querySelector(".desk-item__more").getAttribute("aria-label"), /^Show (all|less) of the pinned footnote on Luke 1:48$/);
  page.destroy();
});

test("E196, E200, E306: My order puts an Add pill (with the New icon) in every gap, one Tab stop, and the arrows name Alt", async () => {
  await clearAll();
  const { c } = await magnificat("mine");
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelectorAll(".collection-page__member").length === 5, 3000, "five members");
  const pills = [...root.querySelectorAll(".desk-sheet__after-btn")];
  assert.equal(pills.length, 6, "one above the first row and one under each");
  assert.equal(pills.filter((p) => p.tabIndex === 0).length, 1, "one Tab stop");
  assert.deepEqual(
    pills.map((p) => p.textContent),
    Array(6).fill("Add"),
  );
  assert.ok(pills.every((p) => p.querySelector("svg")?.getAttribute("data-icon") === "new"), "each has the New icon");
  assert.equal(pills[0].getAttribute("aria-label"), "Add at the top");
  assert.equal(pills[0].getAttribute("aria-haspopup"), "menu");
  const up = root.querySelector('[data-focus-key^="up-"]');
  assert.equal(up.dataset.tip, "Move up (Alt+↑)");
  assert.equal(root.querySelector('[data-focus-key^="down-"]').dataset.tip, "Move down (Alt+↓)");

  // The arrow keys move among the pills.
  pills[0].focus();
  pills[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  assert.equal(document.activeElement === pills[1], true);

  // The second pill (under the passage) opens a menu, as a sheet's does between parts (E306).
  const firstKey = root.querySelector(".collection-page__members [data-row-key]").dataset.rowKey;
  pills[1].click();
  await until(() => document.querySelector("[role=menu]"), 3000, "the seam's menu");
  assert.deepEqual(
    [...document.querySelectorAll("[role=menu] [role=menuitem]")].map((b) => b.textContent.trim().replace(/\s+/g, " ")),
    ["Heading", "Text", "Passage…", "Sheet…no sheets yet"],
    "Heading, Text (E308), Passage…, and Sheet…, unavailable with its reason when there are no sheets",
  );
  assert.equal(pills[1].getAttribute("aria-expanded"), "true");
  // Heading opens a field there; Add puts the heading after the passage.
  byText(document, "[role=menuitem]", "Heading").click();
  await until(() => root.querySelector('[data-focus-key^="gap-input--"]'), 3000, "the gap's field");
  const title = root.querySelector(".collection-page__gap-form .desk-sheet__insert-title").textContent;
  assert.match(title, /^Add heading after /);
  const input = root.querySelector('[data-focus-key^="gap-input--"]');
  input.value = "Week 1: Hope";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.closest("form").requestSubmit();
  await until(() => root.querySelector(".collection-page__heading"), 3000, "the heading");
  const saved = (await collections())[0];
  const at = saved.members.findIndex((m) => m.type === "heading");
  assert.equal(saved.members[at - 1].id, firstKey, "right after the first row");
  assert.equal(saved.members[at].text, "Week 1: Hope");
  page.destroy();
});

test("E306: a seam's Passage… puts each passage at the seam, the next after the last, and Escape gives the pill back", async () => {
  await clearAll();
  const { c, note, mark } = await magnificat("mine");
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelectorAll(".collection-page__member").length === 5, 3000, "five members");
  // The seam under the note on 1:47 (the third pill: the top, the passage, then the note).
  const pill = () => root.querySelector(`[data-gap="${c.members.find((m) => m.recordId === note.id).id}"]`);
  pill().click();
  await until(() => document.querySelector("[role=menu]"), 3000, "the seam's menu");
  byText(document, "[role=menuitem]", "Passage…").click();
  await until(() => root.querySelector('[data-focus-key^="gap-input--"]'), 3000, "the seam's passage field");

  assert.match(root.querySelector(".collection-page__gap-form .desk-sheet__insert-title").textContent, /^Add passage after /);
  const add = async (ref, count) => {
    const input = root.querySelector('[data-focus-key^="gap-input--"]');
    input.value = ref;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.closest("form").requestSubmit();
    await until(() => root.querySelectorAll(".collection-page__member").length === count, 3000, `${ref} drawn`);
  };
  await add("Luke 2:1", 6);
  await add("Luke 2:2", 7);

  const saved = (await collections())[0];
  const ids = saved.members.map((m) => (m.type === "passage" ? `${m.chapter}:${m.verse}` : m.recordId));
  const after = ids.indexOf(note.id);
  assert.deepEqual(ids.slice(after, after + 4), [note.id, "2:1", "2:2", mark.id], "at the seam, in the order added, before the bookmark that followed");
  assert.equal(saved.arranged, true);
  // The field stays open under the last passage added, focus in it.
  await until(() => document.activeElement?.dataset.focusKey?.startsWith("gap-input--"), 3000, "focus in the field");
  const last = saved.members.find((m) => m.type === "passage" && m.chapter === 2 && m.verse === 2);
  const form = root.querySelector(".collection-page__gap-form");
  // The run of rows before it ends with Luke 2:2.
  assert.equal(form.previousElementSibling?.lastElementChild?.dataset.rowKey, last.id, "under Luke 2:2");
  // Escape closes it and gives focus to the seam's pill.
  form.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await until(() => !root.querySelector(".collection-page__gap-form"), 3000, "the field closed");
  await until(() => document.activeElement?.dataset.gap === last.id, 3000, "focus on the pill under Luke 2:2");
  // The pill's tooltip watches it while it has keyboard focus (tip.js), which keeps Node running.
  document.activeElement.blur();
  page.destroy();
});

test("E306: a seam's Sheet… puts the sheet picked at the seam", async () => {
  await clearAll();
  const { c, passage } = await magnificat("mine");
  const sheet = createSheet({ title: "Week 1", template: "blank", modules: [makeModule("text")] }, opCtx());
  await save(sheet);
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelectorAll(".collection-page__member").length === 5, 3000, "five members");
  // The seam at the top.
  root.querySelector(`[data-gap="\u0000top"]`).click();
  await until(() => document.querySelector("[role=menu]"), 3000, "the seam's menu");
  byText(document, "[role=menuitem]", "Sheet…").click();
  await until(() => document.querySelector(".desk-pick"), 3000, "the pick window");
  const row = [...document.querySelectorAll(".desk-pick [role=option], .desk-pick button")].find((b) => b.textContent.includes("Week 1"));
  row.click();
  await until(async () => (await collections())[0]?.members.some((m) => m.recordId === sheet.id), 3000, "the sheet added");
  const saved = (await collections())[0];
  assert.equal(saved.members[0].recordId, sheet.id, "first, above the passage");
  assert.equal(saved.members[1].id, passage.id);
  page.destroy();
});

test("E201: Bring back puts a left-out bookmark back where it was, after a reload too", async () => {
  await clearAll();
  const advent = make("label", { name: "Advent" });
  await save(advent);
  const marks = [];
  for (const verse of [1, 2, 3]) {
    const b = make("bookmark", { bookKey: "luke", chapter: 1, verse, endVerse: verse, label: "", labels: [advent.id] });
    await save(b);
    marks.push(b);
  }
  let c = createCollection({ name: "Labeled", members: [] }, opCtx());
  c = addItems(c, marks.map((b) => b.id), opCtx());
  c = addRule(c, advent.id, [advent, ...marks], opCtx());
  c = { ...c, order: "mine" };
  await save(c);
  const before = c.members.map((m) => m.recordId ?? m.type);
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelectorAll(".collection-page__member").length === 3, 3000, "three bookmarks");
  const middle = root.querySelector(`[data-focus-key="remove-${c.members[1].id}--${page.paneId}"]`);
  assert.ok(middle, "the middle bookmark's Leave it out");
  middle.click();
  await until(() => byText(root, "a, button", "Bring back Luke 1:2"), 3000, "Bring back");
  const out = (await collections())[0];
  assert.equal(out.members.length, 3, "two items and the rule");
  assert.deepEqual(Object.keys(out.members.find((m) => m.type === "rule").exceptAt), [marks[1].id], "the rule keeps the place");
  // A reload: the page drawn afresh from the notebook.
  page.destroy();
  const again = await mount(`?id=${c.id}`);
  await until(() => byText(again.root, "a, button", "Bring back Luke 1:2"), 3000, "Bring back, after the reload");
  byText(again.root, "a, button", "Bring back Luke 1:2").click();
  await settle();
  await until(() => again.root.querySelectorAll(".collection-page__member").length === 3, 3000, "three again");
  const back = (await collections())[0];
  assert.deepEqual(back.members.map((m) => m.recordId ?? m.type), before, "the same members in the same order");
  assert.ok(!back.members.some((m) => back.removed.includes(m.id)), "under a new id, the old one being on removed");
  assert.equal("exceptAt" in back.members.find((m) => m.type === "rule"), false, "the place is forgotten");
  again.page.destroy();
});

test("E212: a move in Bible order starts My order from the screen; once arranged, a move is made in My order", async () => {
  await clearAll();
  const { c, across, passage } = await magnificat("bible");
  const acrossKey = c.members.find((m) => m.recordId === across.id).id;
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelector(`[data-focus-key="down-${passage.id}--${page.paneId}"]`), 3000, "the passage's sheet");
  const head = root.querySelector(`[data-row-key="${passage.id}"] > .collection-page__head`);
  assert.ok(head, "a sheet part's head in Bible order (E211)");
  assert.deepEqual([...head.querySelectorAll("button")].map((b) => b.querySelector("svg")?.dataset.icon ?? b.textContent), ["to-top", "arrow-up", "arrow-down", "to-bottom", "close"]);

  // Not arranged: ↓ on the passage puts it under the note it lies over, and My order is the screen's order.
  root.querySelector(`[data-focus-key="down-${passage.id}--${page.paneId}"]`).click();
  await until(() => document.querySelector(".desk-undo__text")?.textContent.includes("moved"), 3000, "the undo bar");
  assert.equal(document.querySelector(".desk-undo__text").textContent, "Luke 1:46–55 moved. Now sorted by Custom, starting from Book.");
  let saved = (await collections())[0];
  assert.equal(saved.order, "mine");
  assert.equal(saved.arranged, true);
  const order = (col) => col.members.map((m) => m.id === passage.id ? "passage" : m.recordId);
  assert.equal(order(saved)[1], "passage", "right under the note on Luke 1:47");
  await until(() => [...root.querySelectorAll(".desk-seg__input")].find((i) => i.checked)?.value === "mine", 3000, "My order shown");

  // Arranged: back in Bible order, ↑ on the note across 1:55–56 puts it above the bookmark in My order.
  const bible = [...root.querySelectorAll(".desk-seg__input")].find((i) => i.value === "bible");
  bible.checked = true;
  bible.dispatchEvent(new Event("change", { bubbles: true }));
  // Bible order drawn again: the note on 1:47 lies on the passage's sheet.
  await until(() => root.querySelector(".collection-page__nested [data-focus-key^='up-']"), 3000, "Bible order");
  const before = order((await collections())[0]);
  root.querySelector(`[data-focus-key="up-${acrossKey}--${page.paneId}"]`).click();
  await until(() => /moved\. Now sorted by Custom\.$/.test(document.querySelector(".desk-undo__text")?.textContent ?? ""), 3000, "the undo bar's words");
  saved = (await collections())[0];
  assert.equal(saved.order, "mine");
  const mark = before[before.length - 2];
  assert.deepEqual(order(saved), [...before.slice(0, -2), across.id, mark], "just above the bookmark it passed, the rest as it was");
  page.destroy();
});

test("E213: a move from Bible order keeps the row where it was on screen, scrolled at once, with no reveal", async () => {
  await clearAll();
  const { c, passage } = await magnificat("bible");
  const { root, page } = await mount(`?id=${c.id}`, { scroller: true });
  await until(() => root.querySelector(`[data-focus-key="down-${passage.id}--${page.paneId}"]`), 3000, "the passage's sheet");
  // The passage's sheet is 300px down the pane's body; drawn again in My order
  // it would be 650px down, so the body must scroll 350px, at once. (happy-dom
  // has no layout: the body is given a height to scroll.)
  const scroller = page.body;
  Object.defineProperty(scroller, "scrollHeight", { configurable: true, get: () => 2000 });
  Object.defineProperty(scroller, "clientHeight", { configurable: true, get: () => 600 });
  let moved = false;
  const realRect = Element.prototype.getBoundingClientRect;
  const realReveal = Element.prototype.scrollIntoView;
  const realScrollBy = scroller.scrollBy;
  const scrolls = [];
  const reveals = [];
  Element.prototype.getBoundingClientRect = function () {
    if (this === scroller) return { top: 0, bottom: 800, left: 0, right: 600, width: 600, height: 800, x: 0, y: 0 };
    if (this.dataset?.rowKey !== passage.id) return realRect.call(this);
    const top = moved ? 650 : 300;
    return { top, bottom: top + 100, left: 0, right: 600, width: 600, height: 100, x: 0, y: top };
  };
  Element.prototype.scrollIntoView = function (how) {
    if (this.closest?.(`[data-row-key="${passage.id}"]`)) reveals.push(how);
  };
  scroller.scrollBy = (how) => scrolls.push(how);
  try {
    root.querySelector(`[data-focus-key="down-${passage.id}--${page.paneId}"]`).click();
    moved = true;
    await until(() => scrolls.length > 0, 3000, "the scroll");
    assert.deepEqual(scrolls[0], { top: 350, behavior: "instant" });
    assert.deepEqual(reveals, [], "no scroll into view, smooth or not");
    assert.equal((await collections())[0].order, "mine");
  } finally {
    Element.prototype.getBoundingClientRect = realRect;
    Element.prototype.scrollIntoView = realReveal;
    scroller.scrollBy = realScrollBy;
    page.destroy();
  }
});

test("E214, E313: a heading's name sits level with its grip and buttons, its line drags, and its words are its field", async () => {
  await clearAll();
  const heading = headingMember("Matthew");
  const passage = passageMember({ bookKey: "luke", chapter: 1, verse: 46, endVerse: 55 });
  const c = { ...createCollection({ name: "Gospels", members: [heading, passage] }, opCtx()), order: "mine" };
  await save(c);
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelector(".collection-page__heading h3"), 3000, "the heading");
  const row = root.querySelector(".collection-page__heading");
  const press = (el) => el.dispatchEvent(new Event("pointerdown", { bubbles: true }));
  const lift = () => document.dispatchEvent(new Event("pointerup"));
  press(row.querySelector(".desk-sheet__grip"));
  assert.equal(row.draggable, true, "the grip drags");
  lift();
  assert.equal(row.draggable, false, "until the press ends");
  press(row);
  assert.equal(row.draggable, true, "and the line around it");
  lift();
  press(row.querySelector("h3"));
  assert.equal(row.draggable, false, "the words don't: they are the heading's field (E313)");
  press(row.querySelector('button[aria-label^="Move"]'));
  assert.equal(row.draggable, false, "nor a button");
  // No Rename (E313): the line holds the moves and × alone.
  assert.equal(byText(row, "button", "Rename"), undefined, "no Rename");
  // Closed until pressed (E314): a heading, one Tab stop, Enter to open.
  const h3 = row.querySelector("h3");
  assert.equal(h3.hasAttribute("contenteditable"), false, "a heading at rest");
  assert.equal(h3.tabIndex, 0);
  assert.equal(h3.getAttribute("aria-keyshortcuts"), "Enter");
  h3.dispatchEvent(new MouseEvent("pointerdown", { button: 0, bubbles: true }));
  assert.equal(h3.getAttribute("contenteditable"), "plaintext-only", "a press opens it");
  lift();
  // Layout happy-dom can't measure: the name keeps no margin, which the row
  // would center with it, the buttons are centered and at the line's right,
  // and where the line can't hold both they go above the words (E313); they
  // are a member's size, so they line up with the members' (E314).
  const css = readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8");
  assert.match(css, /\.collection-page__heading :is\(h2, h3, h4\) \{\s*margin: 0;/);
  assert.match(css, /\.collection-page__heading > \.desk-np-row__buttons \{\s*align-items: center;\s*margin-left: auto;\s*font-size: calc\(var\(--size-label\) \* var\(--sheet-ui, 1\)\);/);
  assert.match(css, /\.collection-page__heading \{[^}]*flex-wrap: wrap-reverse;/);
  assert.match(css, /\.collection-page__head\.desk-sheet__module-head \{\s*flex-wrap: wrap-reverse;/);
  page.destroy();
});

test("E314: a row's moves and × show only while it is pointed at or holds focus, never for a row nested in it or its gap", () => {
  // Layout and hover happy-dom can't do: the rule itself (headless Chrome
  // checked the nine states: at rest, a heading, a member, its gap, focus,
  // a nested row and the row it is in).
  const css = readFileSync(new URL("../src/styles/desk.css", import.meta.url), "utf8");
  const block = css.match(/@media \(hover: hover\) \{\s*\.collection-page__members \.desk-np-row__buttons \{\s*opacity: 0;\s*\}([\s\S]*?)\n\}/);
  assert.ok(block, "hidden where the pointer hovers, and only there");
  const shown = block[1];
  for (const own of [":hover:not(:has(.collection-page__nested:hover, > .collection-page__gap:hover))", ":focus-within:not(:has(.collection-page__nested :focus, > .collection-page__gap :focus))"]) {
    for (const where of ["> .collection-page__head > .desk-np-row__buttons", "> .desk-np-row__buttons"]) {
      assert.ok(shown.includes(`.collection-page__members [data-row-key]${own} ${where}`), `${own} ${where}`);
    }
  }
  assert.match(shown, /opacity: 1;/);
  assert.doesNotMatch(block[0], /transition/, "at once: pointing is Instant");
});

test("E313, E314: a heading is renamed in its words: Enter or a press opens them, Enter or leaving saves, with the undo bar; Escape puts the words back; emptied, it keeps its words", async () => {
  await clearAll();
  const heading = headingMember("Week 1");
  const passage = passageMember({ bookKey: "luke", chapter: 1, verse: 46, endVerse: 55 });
  const c = { ...createCollection({ name: "Advent", members: [heading, passage] }, opCtx()), order: "mine" };
  await save(c);
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelector(".collection-page__heading-words"), 3000, "the heading");
  const words = () => root.querySelector(".collection-page__heading-words");
  const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  const isOpen = () => words().getAttribute("contenteditable") === "plaintext-only";
  const open = () => {
    words().focus();
    key(words(), "Enter");
    assert.equal(isOpen(), true, "Enter opens it");
  };
  const text = async () => (await collections())[0].members.find((m) => m.type === "heading").text;
  // Escape puts back the words saved, closes them, and writes nothing.
  open();
  words().textContent = "Week one";
  key(words(), "Escape");
  assert.equal(words().textContent, "Week 1");
  assert.equal(isOpen(), false, "Escape closes it");
  // Typed and left, it saves, says so, and Undo is there.
  open();
  words().textContent = "  Week   one: Hope ";
  words().blur();
  await until(async () => (await text()) === "Week one: Hope", 3000, "the new words saved");
  await until(() => document.querySelector(".desk-undo__text")?.textContent === "Heading changed.", 3000, "the undo bar");
  // Enter saves too and closes it, focus staying on the words (E314), and
  // every "s" stays a letter (E313's spaces were /s+/, which ate them).
  await until(() => words()?.textContent === "Week one: Hope", 3000, "the heading drawn again");
  open();
  words().textContent = "Jesus’   sayings";
  key(words(), "Enter");
  await until(async () => (await text()) === "Jesus’ sayings", 3000, "Enter saves");
  await until(() => document.activeElement === words(), 3000, "focus stays on the words");
  assert.equal(isOpen(), false, "closed");
  // Emptied and left, it keeps its words.
  open();
  words().textContent = "   ";
  words().blur();
  await settle();
  assert.equal(words().textContent, "Jesus’ sayings");
  assert.equal(await text(), "Jesus’ sayings");
  page.destroy();
});

test("E313: a page that closes with a heading's words unsaved writes them, over a change made while they were typed", async () => {
  await clearAll();
  const heading = headingMember("Week 1");
  const passage = passageMember({ bookKey: "luke", chapter: 1, verse: 46, endVerse: 55 });
  const c = { ...createCollection({ name: "Advent", members: [heading, passage] }, opCtx()), order: "mine" };
  await save(c);
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => root.querySelector(".collection-page__heading-words"), 3000, "the heading");
  const words = root.querySelector(".collection-page__heading-words");
  words.focus();
  words.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
  assert.equal(words.getAttribute("contenteditable"), "plaintext-only", "open (E314)");
  // Another change lands while the caret is in the heading: the pane holds
  // its draw, but reads the collection, so the close doesn't write it away.
  const before = (await collections())[0];
  const added = passageMember({ bookKey: "john", chapter: 3, verse: 16 });
  await save({ ...before, members: [...before.members, added], modified: new Date(Date.parse(before.modified) + 1000).toISOString() });
  await settle();
  await settle();
  words.textContent = "Week one: Hope";
  window.dispatchEvent(new Event("pagehide"));
  await until(async () => (await collections())[0].members.find((m) => m.type === "heading").text === "Week one: Hope", 3000, "the words written as the page closed");
  const after = (await collections())[0];
  assert.equal(after.members.some((m) => m.id === added.id), true, "the passage added meanwhile is kept");
  words.blur();
  page.destroy();
});

test("E194: a passage added inside one already there says so", async () => {
  await clearAll();
  const passage = passageMember({ bookKey: "luke", chapter: 1, verse: 46, endVerse: 55 });
  const c = createCollection({ name: "Magnificat", members: [passage] }, opCtx());
  await save(c);
  const { root, page } = await mount(`?id=${c.id}`);
  await until(() => byText(root, "button", "Add"), 3000, "Add ▾");
  byText(root, "button", "Add").click();
  byText(document, "[role=menuitem]", "Passage…").click();
  const input = root.querySelector('[data-focus-key^="add-input--"]');
  input.value = "Luke 1:54";
  input.closest("form").requestSubmit();
  await until(() => document.querySelector(".desk-undo")?.textContent.includes("Luke 1:54 added"), 3000, "the undo bar");
  assert.match(document.querySelector(".desk-undo").textContent, /Luke 1:54 added to Magnificat\. It’s also inside Luke 1:46–55\./);
  page.destroy();
});
