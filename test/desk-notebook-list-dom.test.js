// test/desk-notebook-list-dom.test.js
//
// The Notebook place's list (src/scripts/desk/notebook-list.js; Featherboa's
// Phase 10) driven in a browser DOM: what it lists and says (NB-01, NB-06),
// choosing by mouse and keyboard (NB-08) and the LIT tab a plain choice moves
// (NB-13), what a row shows and when a saved passage's verses are read (E332),
// the commands' reasons (NB-09, NB-10), Delete… asking in place and
// writing one change (NB-28), the filter menus and their counts (NB-03), the
// words field, "Changed since you marked it" (NB-16, NB-17), the chapter in
// view marked, More, and an old /notebook address's anchor (NB-30).

import { test, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { TRASH_DAYS } from "../src/lib/desk-records.mjs";
import { SEEN_KEY } from "../src/lib/desk-whats-new-view.mjs";

const at = "2026-08-01T12:00:00.000Z";
const change = (description, type = "text_updated") => ({ type, description });
const entry = (date, changes) => ({ version: `v${date.replaceAll("-", "")}.00000000`, date, label: date, changes });
const FEED = [
  entry("2026-11-01", [change("John 3:16 — footnote a updated", "footnote_updated"), change("John 3:16–17 — text updated")]),
  entry("2026-10-02", [change("Romans 8:28 — text updated"), change("John 3:5 — footnote c updated", "footnote_updated")]),
  entry("2026-07-01", [change("Matthew 5:3 — text updated")]),
];
// happy-dom has an IntersectionObserver that never reports; without one a saved passage's verses are read at once.
delete globalThis.IntersectionObserver;
// The release notes, which release-feed.js fetches once for the page.
globalThis.fetch = async () => ({ ok: true, json: async () => FEED });

const { createNotebookList } = await import("../src/scripts/desk/notebook-list.js");
const { hideUndo } = await import("../src/scripts/desk/undo-bar.js");
const { closePanel } = await import("../src/scripts/lit-panel.js");

const ctx = () => ({ now: "2026-11-29T12:00:00.000Z", client: "web/test", contentVersion: "v1" });
const rec = (id, kind, fields = {}) => ({ id, kind, schema: 1, created: at, modified: at, client: "web/2026.08", labels: [], ...fields });
const note = (id, book, chapter, verse, body) => rec(id, "note", { bookKey: book, chapter, verse, body, marker: "note" });
const hl = (id, book, chapter, verse, color, exact) => rec(id, "highlight", { bookKey: book, chapter, verse, color, quote: { exact } });
const bm = (id, book, chapter, verse, extra = {}) => rec(id, "bookmark", { bookKey: book, chapter, verse, follow: true, ...extra });
const sp = (id, book, chapter, verse, extra = {}) => rec(id, "savedPassage", { bookKey: book, chapter, verse, ...extra });

const notebook = () => [
  note("n1", "john", 3, 16, "God's love"),
  note("n2", "romans", 8, 28, "All things"),
  note("n3", "matthew", 5, 3, "Blessed are the poor"),
  hl("h1", "john", 3, 17, "yellow", "not to condemn"),
  hl("h2", "john", 1, 5, "green", "the light shines"),
  sp("b1", "john", 3, 16, { labels: ["L1"] }),
  bm("b2", "luke", 2, 7, { name: "Evening" }),
  rec("p1", "footnotePin", { bookKey: "john", chapter: 3, verse: 5, footnote: "Or born from above." }),
  rec("s1", "sheet", { title: "Advent 2" }),
  rec("L1", "label", { name: "Advent" }),
];
// Bible order, the saved footnote in its chapter, at its verse.
const ORDER = ["n3", "b2", "h2", "p1", "n1", "b1", "h1", "n2"];

/** A store over an array: change() runs the callback and applies the plan it returns, as the real one does. */
function fakeStore(records) {
  const listeners = new Set();
  const store = {
    records,
    writes: [],
    meta: new Map(),
    all: async () => [...store.records],
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    async change(fn) {
      const plan = await fn({ get: async (id) => store.records.find((r) => r.id === id) ?? null, all: async () => [...store.records] });
      if (!plan) return;
      store.writes.push(plan);
      for (const r of plan.put) store.records = [...store.records.filter((x) => x.id !== r.id), r];
      for (const id of plan.remove) store.records = store.records.filter((x) => x.id !== id);
      for (const l of listeners) l();
    },
    lastEntry: () => ({ undo: "the history's entry" }),
    getMeta: async (key) => store.meta.get(key) ?? null,
    setMeta: async (key, value) => void store.meta.set(key, value),
  };
  return store;
}

let open = [];
beforeEach(() => {
  for (const l of open) l.destroy();
  open = [];
  closePanel({ force: true });
  hideUndo();
});
after(() => {
  for (const l of open) l.destroy();
  hideUndo();
});

async function openList(records = notebook(), { readVerses = async () => "" } = {}) {
  const store = fakeStore(records);
  const moves = [];
  const said = [];
  const went = [];
  const list = createNotebookList({
    env: { store, ctx, showPassage: (p) => moves.push(p), showLabels: () => went.push("labels") },
    announce: (m) => said.push(m),
    readLines: async () => null,
    readVerses,
  });
  document.body.append(list.el);
  open.push(list);
  await settle();
  await settle();
  return { list, el: list.el, store, moves, said, went };
}

const rowsOf = (el) => [...el.querySelectorAll('[role="option"]')];
const ids = (el) => rowsOf(el).map((r) => r.dataset.id);
const rowEl = (el, id) => el.querySelector(`[role="option"][data-id="${id}"]`);
const countText = (el) => el.querySelector(".desk-nb__count").textContent;
const chosen = (el) => rowsOf(el).filter((r) => r.getAttribute("aria-selected") === "true").map((r) => r.dataset.id);
const command = (el, key) => el.querySelector(`[data-command="${key}"]`);
const click = (node, init = {}) => node.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, ...init }));
const press = (node, key, init = {}) => {
  const e = new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  node.dispatchEvent(e);
  return e;
};
const menuOf = (button) => document.getElementById(button.getAttribute("aria-controls"));

test("it says how many are kept and lists every chapter's rows under its name, in Bible order (NB-01, NB-06, NB-07)", async () => {
  const { el } = await openList();
  assert.equal(countText(el), "8 kept, sorted by Book");
  assert.deepEqual(
    [...el.querySelectorAll(".desk-nb__heading")].map((h) => h.textContent),
    ["Matthew 5", "Luke 2", "John 1", "John 3", "Romans 8"],
  );
  assert.deepEqual(ids(el), ORDER, "no sheet or label is a row");
  assert.equal(el.querySelector('[role="listbox"]').getAttribute("aria-multiselectable"), "true");
  for (const group of el.querySelectorAll('[role="group"]')) {
    assert.ok(document.getElementById(group.getAttribute("aria-labelledby")), "each chapter's rows are a group named by the chapter");
  }
  assert.deepEqual(rowsOf(el).filter((r) => r.tabIndex === 0).map((r) => r.dataset.id), ["n3"], "one row takes Tab");
  assert.equal(el.querySelector(".desk-nb__commands").hidden, true, "no commands while nothing is chosen");
  assert.match(rowEl(el, "n1").querySelector(".desk-nb__words").textContent, /God's love/);
  const top = (id) => rowEl(el, id).querySelector(".desk-nb__top").textContent.replace(/\s+/g, " ").trim();
  assert.match(top("n1"), /^John 3:16 Note · Aug 1/);
  assert.match(top("h2"), /^John 1:5 Green highlight · Aug 1/);
  assert.match(top("b1"), /^John 3:16 Advent Saved passage · Aug 1/, "what it has is on its first line, before its kind");
  assert.match(top("p1"), /^John 3:5 Saved footnote · Aug 1/);
  assert.deepEqual([...rowEl(el, "b1").querySelectorAll(".kit-chip")].map((c) => c.textContent), ["Advent"], "a saved passage's labels are chips");
});

test("a row starts with its mark and reference; what a note is about is quoted under it, and the reader's own words stay first (E332)", async () => {
  const about = { ...note("n4", "john", 3, 16, "Again!"), quote: { exact: "“For God loved the world" } };
  const { el } = await openList([...notebook(), about]);
  const row = rowEl(el, "n4");
  assert.deepEqual([...row.children].map((c) => c.className), ["desk-nb__tick", "desk-nb__mark", "desk-nb__main"], "the tick box shows only while something is chosen (E335)");
  assert.deepEqual([...row.querySelector(".desk-nb__main").children].map((c) => c.classList[0]), ["desk-nb__top", "desk-nb__words", "desk-nb__about", "desk-nb__line"], "the change is last");
  assert.equal(row.querySelector(".desk-nb__words").textContent, "Again!", "no mark among the words");
  assert.equal(row.querySelector(".desk-nb__about").textContent, "“For God loved the world”", "one pair of quotation marks");
  assert.equal(rowEl(el, "n1").querySelector(".desk-nb__about"), null, "a note on whole verses quotes nothing");
  const mark = (id) => rowEl(el, id).querySelector(".desk-nb__mark");
  for (const id of ORDER) {
    assert.equal(mark(id).getAttribute("aria-hidden"), "true", `${id}: the kind is said in words`);
    assert.equal(mark(id).querySelectorAll("svg").length, 1, id);
  }
  assert.equal(mark("h1").firstElementChild.dataset.icon, "highlight");
  assert.equal(mark("b1").firstElementChild.dataset.icon, "pin");
  assert.equal(mark("p1").firstElementChild.dataset.icon, "pin");
  assert.ok(mark("b2").querySelector(".desk-bookmark-glyph"));
  assert.equal(rowEl(el, "b2").querySelectorAll("svg").length, 1, "its line draws no second ribbon");
  assert.equal(rowEl(el, "b2").querySelector(".desk-nb__kind").textContent, "Bookmark");
});

test("a saved passage's verses are read for its row and kept through a redraw; with none to read the first line stands alone (E332)", async () => {
  const asked = [];
  const readVerses = async (r) => {
    asked.push(`${r.bookKey} ${r.chapter}:${r.verse}`);
    return r.bookKey === "acts" ? "" : "For God loved the world in this way.";
  };
  const { el, list } = await openList([...notebook(), sp("b3", "acts", 1, 1)], { readVerses });
  const words = (id) => rowEl(el, id).querySelector(".desk-nb__words--verses");
  assert.equal(words("b1").textContent, "For God loved the world in this way.");
  assert.equal(words("b1").hidden, false);
  assert.equal(words("b3").hidden, true, "a draft, or offline");
  assert.deepEqual([...new Set(asked)].sort(), ["acts 1:1", "john 3:16"]);
  const kept = asked.length;
  await list.refresh();
  assert.equal(words("b1").textContent, "For God loved the world in this way.", "there at once, not read again");
  assert.equal(asked.slice(kept).includes("john 3:16"), false);
});

test("a bookmark's mark in the list follows its state, and its line keeps its words alone (E28, E332)", async () => {
  const { drawBookmarkLine, drawBookmarkMark, syncBookmarkLines } = await import("../src/scripts/desk/bookmark-follow.js");
  const box = document.createElement("div");
  box.innerHTML = "<span></span><span></span><span></span>";
  const [mark, alone, led] = box.children;
  drawBookmarkMark(mark, { id: "b2" });
  drawBookmarkLine(alone, { id: "b2" }, "Bookmark", { mark: false });
  drawBookmarkLine(led, { id: "b2" }, "Bookmark");
  const look = () => mark.querySelector("svg").getAttribute("class");
  assert.match(look(), /desk-bookmark-glyph--moves/);
  sessionStorage.setItem("lit-desk-follow", JSON.stringify({ id: "b2", bookKey: "luke", tab: "t" }));
  try {
    syncBookmarkLines(box);
    assert.match(look(), /desk-bookmark-glyph--resting/, "drawn again with the lines");
    assert.equal(alone.querySelector("svg"), null, "still no mark of its own");
    assert.equal(alone.textContent, "Bookmark · Following");
    assert.equal(led.querySelectorAll("svg").length, 1, "elsewhere the line leads with it, as ever");
  } finally {
    sessionStorage.removeItem("lit-desk-follow");
  }
});

test("Label ▾ ends in “Manage labels,” and holds it alone before there is a label; it and #labels go to Study's page of labels (E332, E338)", async () => {
  const { el, list, went } = await openList();
  assert.equal([...el.querySelectorAll("button")].some((b) => /Manage labels/.test(b.textContent)), false, "no button of its own in the row");
  const label = el.querySelector('[data-filter="labelId"]');
  click(label);
  const lines = [...menuOf(label).querySelectorAll('[role^="menuitem"]')];
  assert.equal(lines.at(-1).textContent, "Manage labels", "no ellipsis: it goes to a page");
  assert.equal(lines.at(-1).getAttribute("role"), "menuitem", "something to do, not a choice");
  assert.equal(lines.at(-1).hasAttribute("aria-haspopup"), false);
  assert.equal(lines.at(-1).previousElementSibling.getAttribute("role"), "separator");
  click(lines.at(-1));
  await settle();
  assert.deepEqual(went, ["labels"]);
  assert.deepEqual(ids(el), ORDER, "it filters nothing");
  list.open("#labels");
  assert.deepEqual(went, ["labels", "labels"]);

  const none = await openList(notebook().filter((r) => r.kind !== "label"));
  const button = none.el.querySelector('[data-filter="labelId"]');
  assert.equal(button.hidden, false, "the way to a first label");
  click(button);
  assert.deepEqual([...menuOf(button).querySelectorAll('[role^="menuitem"]')].map((l) => l.textContent), ["Manage labels"]);
  assert.equal(menuOf(button).querySelector('[role="separator"]'), null);
  click(button);
});

test("a label asked for as the list is made narrows it once the notebook is read (E338)", async () => {
  const records = notebook();
  const label = records.find((r) => r.kind === "label");
  const list = createNotebookList({ env: { store: fakeStore(records), ctx, showPassage: () => {} }, readLines: async () => null, readVerses: async () => "" });
  document.body.append(list.el);
  open.push(list);
  list.showLabel(label.id);
  await settle();
  await settle();
  const button = list.el.querySelector('[data-filter="labelId"]');
  assert.equal(button.textContent.trim(), label.name);
  assert.equal(document.activeElement === button, true, "focus on Label ▾, which lets it go");
  assert.ok(ids(list.el).length > 0 && ids(list.el).every((id) => records.find((r) => r.id === id).labels?.includes(label.id)));
});

test("a click chooses a row alone and takes the LIT tab beside to its verse; Ctrl adds and Shift reaches, moving nothing (NB-08, NB-13)", async () => {
  const { el, moves } = await openList();
  click(rowEl(el, "n1"));
  assert.deepEqual(chosen(el), ["n1"]);
  assert.equal(countText(el), "1 chosen");
  assert.deepEqual(moves, [{ bookKey: "john", chapter: 3, verse: 16 }]);
  assert.equal(el.querySelector(".desk-nb__commands").hidden, false);
  click(rowEl(el, "n2"), { ctrlKey: true });
  assert.deepEqual(chosen(el), ["n1", "n2"]);
  click(rowEl(el, "b1"), { shiftKey: true });
  assert.deepEqual(chosen(el), ["b1", "h1", "n2"], "Shift reaches from the row last added");
  assert.equal(countText(el), "3 chosen");
  click(rowEl(el, "n2"), { ctrlKey: true });
  assert.deepEqual(chosen(el), ["b1", "h1"], "Ctrl takes one away");
  assert.equal(moves.length, 1, "only a plain click moves the LIT tab");
});

test("a second click lets go of a row, and moves no LIT tab; the row left alone is still chosen (E335)", async () => {
  const { el, moves } = await openList();
  click(rowEl(el, "n1"));
  click(rowEl(el, "n1"));
  assert.deepEqual(chosen(el), []);
  assert.equal(countText(el), "8 kept, sorted by Book");
  assert.equal(el.querySelector(".desk-nb__commands").hidden, true, "the commands go with the choice");
  assert.equal(moves.length, 1, "letting go moves nothing");
  assert.equal(document.activeElement, rowEl(el, "n1"), "the keyboard stays on the row");
  click(rowEl(el, "n1"));
  click(rowEl(el, "n3"));
  assert.deepEqual(chosen(el), ["n3"], "one chosen: a click elsewhere still chooses that row alone");
  assert.equal(moves.length, 3, "and takes the LIT tab to it");
});

test("while anything is chosen every row has a tick box, which adds the row or takes it away; the boxes go with the last (E335)", async () => {
  const { el, moves } = await openList();
  const listEl = el.querySelector(".desk-nb__list");
  const showing = () => listEl.hasAttribute("data-choosing");
  const tick = (id) => rowEl(el, id).querySelector(".desk-nb__tick");
  const ticked = () => rowsOf(el).filter((r) => r.querySelector(".desk-nb__tick .kit-check").checked).map((r) => r.dataset.id);
  assert.equal(showing(), false, "none at rest");
  click(rowEl(el, "n1"));
  assert.equal(showing(), true);
  assert.equal(rowsOf(el).filter((r) => r.querySelector(".desk-nb__tick")).length, ORDER.length, "every row has one");
  assert.deepEqual(ticked(), ["n1"]);
  assert.equal(moves.length, 1);

  click(tick("h1"));
  assert.deepEqual(chosen(el), ["n1", "h1"].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)), "a box adds its row to what is chosen");
  assert.deepEqual(ticked(), chosen(el), "the boxes say what the rows do");
  click(rowEl(el, "n2"));
  assert.equal(chosen(el).length, 3, "with several chosen, a click beside the box loses none");
  click(rowEl(el, "n2"));
  click(tick("h1"));
  assert.deepEqual(chosen(el), ["n1"]);
  assert.equal(moves.length, 1, "adding and taking away move no LIT tab");
  assert.equal(showing(), true, "one is still chosen");
  click(tick("n1"));
  assert.deepEqual(chosen(el), []);
  assert.equal(showing(), false, "the last one gone, so are the boxes");

  press(rowEl(el, "n2"), " ");
  assert.equal(showing(), true, "the keyboard's choice shows them too");
  press(rowEl(el, "n2"), "Escape");
  assert.equal(showing(), false);
});

test("Shift on a tick box adds the reach to what is chosen (E335)", async () => {
  const { el } = await openList();
  const [first, second, , fourth, fifth] = ORDER;
  const tick = (id) => rowEl(el, id).querySelector(".desk-nb__tick");
  click(rowEl(el, first));
  click(tick(second));
  click(tick(second));
  click(tick(fifth));
  click(tick(fourth), { shiftKey: true });
  assert.deepEqual(chosen(el), [first, fourth, fifth]);
});

test("a tick box is a picture of the row's state: nothing to focus, nothing heard (E335)", async () => {
  const { el } = await openList();
  click(rowEl(el, "n1"));
  for (const box of el.querySelectorAll(".desk-nb__tick .kit-check")) {
    assert.equal(box.inert, true);
    assert.equal(box.tabIndex, -1);
    assert.equal(box.closest(".desk-nb__tick").getAttribute("aria-hidden"), "true");
  }
});

test("from the keyboard the arrows move, Space adds, Shift reaches, Enter chooses alone, Ctrl+A takes all, and Escape lets go", async () => {
  const { el, moves } = await openList();
  rowEl(el, "n3").focus();
  press(rowEl(el, "n3"), "ArrowDown");
  assert.equal(document.activeElement, rowEl(el, "b2"), "↓ moves without choosing");
  assert.deepEqual(chosen(el), []);
  press(rowEl(el, "b2"), " ");
  assert.deepEqual(chosen(el), ["b2"], "Space adds");
  press(rowEl(el, "b2"), "ArrowDown", { shiftKey: true });
  assert.deepEqual(chosen(el), ["b2", "h2"], "Shift+↓ reaches");
  assert.equal(document.activeElement, rowEl(el, "h2"));
  assert.deepEqual(moves, [], "adding and reaching move no LIT tab");
  press(rowEl(el, "h2"), "End");
  assert.equal(document.activeElement.dataset.id, "n2");
  press(rowEl(el, "n2"), "Enter");
  assert.deepEqual(chosen(el), ["n2"], "Enter chooses it alone");
  assert.deepEqual(moves, [{ bookKey: "romans", chapter: 8, verse: 28 }]);
  press(rowEl(el, "n2"), "a", { ctrlKey: true });
  assert.equal(countText(el), "8 chosen");
  const escape = press(rowEl(el, "n2"), "Escape");
  assert.deepEqual(chosen(el), []);
  assert.equal(escape.defaultPrevented, true, "Escape lets go of the choice and goes no further");
  assert.equal(countText(el), "8 kept, sorted by Book");
  assert.equal(press(rowEl(el, "n2"), "Escape").defaultPrevented, false, "with nothing chosen, Escape is the page's");
  assert.deepEqual(rowsOf(el).filter((r) => r.tabIndex === 0).map((r) => r.dataset.id), ["n2"], "Tab comes back to the row the keyboard was on");
});

test("a command that can't act with what is chosen is unavailable, with its reason (NB-09, NB-10)", async () => {
  const { el, said } = await openList();
  click(rowEl(el, "n1"));
  click(rowEl(el, "n2"), { ctrlKey: true });
  const reason = (button) => document.getElementById(button.getAttribute("aria-describedby"))?.textContent;
  assert.equal(command(el, "edit").getAttribute("aria-disabled"), "true");
  assert.equal(reason(command(el, "edit")), "Edit works on one at a time.");
  assert.equal(command(el, "label").getAttribute("aria-disabled"), "true");
  assert.equal(reason(command(el, "label")), "Labels are for saved passages and footnotes.");
  assert.equal(command(el, "collect").getAttribute("aria-disabled"), null);
  assert.equal(command(el, "delete").getAttribute("aria-disabled"), null);
  click(command(el, "edit"));
  assert.deepEqual(said, ["Edit works on one at a time."], "pressing it says why");
  press(rowEl(el, "b1"), "Enter");
  assert.equal(command(el, "label").getAttribute("aria-disabled"), null, "Label… acts on saved passages");
  assert.equal(command(el, "label").getAttribute("aria-describedby"), null);
  click(rowEl(el, "b2"), { ctrlKey: true });
  assert.equal(command(el, "label").getAttribute("aria-disabled"), "true", "a bookmark takes no labels, so a choice holding one can't");
});

test("Delete… asks in place with the kind's verb, takes every chosen row in one change, and offers Undo (NB-28)", async () => {
  const { el, store } = await openList();
  click(rowEl(el, "b2"));
  click(rowEl(el, "b1"), { ctrlKey: true });
  click(command(el, "delete"));
  let ask = el.querySelector(".desk-ask");
  assert.equal(ask.querySelector(".desk-ask__text").textContent, `Delete the 2 items? They wait in the Trash for ${TRASH_DAYS} days.`);
  assert.equal(document.activeElement.textContent, "Cancel", "Cancel takes focus");
  click(document.activeElement);
  assert.equal(el.querySelector(".desk-ask"), null, "Cancel puts the question away");
  assert.equal(document.activeElement, command(el, "delete"), "and focus goes back to Delete…");
  assert.equal(store.writes.length, 0);

  click(command(el, "delete"));
  ask = el.querySelector(".desk-ask");
  click([...ask.querySelectorAll("button")].find((b) => b.textContent === "Delete"));
  await settle();
  await settle();
  assert.equal(store.writes.length, 1, "one change, so one Undo");
  assert.deepEqual([...store.writes[0].remove].sort(), ["b1", "b2"]);
  assert.equal(store.writes[0].put.filter((r) => r.kind === "trash").length, 2, "both wait in the Trash");
  assert.deepEqual(ids(el), ORDER.filter((id) => id !== "b1" && id !== "b2"));
  assert.equal(el.querySelector(".desk-ask"), null);
  assert.equal(countText(el), "6 kept, sorted by Book");
  assert.equal(document.querySelector(".desk-undo__text")?.textContent, "2 items deleted.");
  assert.equal(document.activeElement, rowEl(el, "h1"), "focus goes to the next row not chosen");
});

test("Delete… asks just above the first row chosen, wherever the list is scrolled to (E275)", async () => {
  const { el } = await openList();
  click(rowEl(el, "h1"));
  click(rowEl(el, "b2"), { ctrlKey: true });
  click(command(el, "delete"));
  const slot = el.querySelector(".desk-nb__ask");
  assert.ok(slot.querySelector(".desk-ask"));
  assert.equal(slot.nextElementSibling, rowEl(el, "b2"), "just above the first chosen, in the list's order");
  assert.ok(el.querySelector('[role="listbox"]').contains(slot), "inside the list, not at the pane's top");
  assert.equal(document.activeElement.textContent, "Cancel");
  click(document.activeElement);
  assert.equal(slot.hidden, true, "Cancel puts it away");
});

test("the Delete key, or Backspace, asks Delete… of what is chosen; a row alone is chosen first, moving no LIT tab (E275)", async () => {
  const { el, store, moves } = await openList();
  rowEl(el, "n1").focus();
  const del = press(rowEl(el, "n1"), "Delete");
  assert.equal(del.defaultPrevented, true);
  assert.deepEqual(chosen(el), ["n1"], "the row with focus is chosen");
  assert.deepEqual(moves, [], "and the LIT tab beside stays where it is");
  let ask = el.querySelector(".desk-ask");
  assert.match(ask.querySelector(".desk-ask__text").textContent, /^Delete the note/);
  assert.equal(el.querySelector(".desk-nb__ask").nextElementSibling, rowEl(el, "n1"), "asked just above it");
  assert.equal(document.activeElement.textContent, "Cancel", "Cancel takes focus");
  press(document.activeElement, "Escape");
  assert.equal(el.querySelector(".desk-ask"), null, "Escape cancels");
  assert.equal(document.activeElement, rowEl(el, "n1"), "and focus goes back to the row the key was pressed on");
  assert.equal(store.writes.length, 0);

  // With rows chosen, the key asks of them, wherever focus is in the list.
  click(rowEl(el, "b1"));
  click(rowEl(el, "b2"), { ctrlKey: true });
  rowEl(el, "n3").focus();
  press(rowEl(el, "n3"), "Backspace");
  assert.deepEqual(chosen(el), ["b2", "b1"]);
  ask = el.querySelector(".desk-ask");
  assert.match(ask.querySelector(".desk-ask__text").textContent, /^Delete the 2 items\?/);
  click([...ask.querySelectorAll("button")].find((b) => b.textContent === "Delete"));
  await settle();
  await settle();
  assert.equal(store.writes.length, 1);
  assert.deepEqual([...store.writes[0].remove].sort(), ["b1", "b2"]);

  // Held with Ctrl, Alt, or Shift, the key is something else's.
  rowEl(el, "n1").focus();
  for (const mod of ["ctrlKey", "altKey", "shiftKey"]) {
    assert.equal(press(rowEl(el, "n1"), "Delete", { [mod]: true }).defaultPrevented, false, mod);
  }
  assert.equal(el.querySelector(".desk-ask"), null);
});

test("each filter is a menu of its choices with their counts, and a pick narrows the list (NB-03)", async () => {
  const { el } = await openList();
  const kind = el.querySelector('[data-filter="kind"]');
  click(kind);
  const lines = [...menuOf(kind).querySelectorAll('[role="menuitemradio"]')];
  assert.deepEqual(
    lines.map((l) => [l.querySelector(".desk-title__label").textContent, l.querySelector(".desk-pane__menu-count")?.textContent]),
    [
      ["All kinds", "8"],
      ["Notes", "3"],
      ["Highlights", "2"],
      ["Bookmarks", "1"],
      ["Saved passages", "1"],
      ["Saved footnotes", "1"],
    ],
  );
  assert.equal(lines[0].getAttribute("aria-checked"), "true");
  assert.equal(document.activeElement, lines[0], "focus starts on the choice in force");
  click(lines[1]);
  assert.equal(countText(el), "3 of 8 kept, sorted by Book");
  assert.deepEqual(ids(el), ["n3", "n1", "n2"]);
  assert.equal(kind.querySelector("span").textContent, "Notes");
  assert.equal(kind.getAttribute("aria-label"), "Kind: Notes");
  assert.equal(document.activeElement, kind, "focus goes back to the menu's button");
  assert.equal(el.querySelector('[data-filter="color"]').hidden, false, "Color ▾ shows where there are highlights");
  assert.equal(el.querySelector('[data-filter="labelId"]').hidden, false);

  click(kind);
  assert.equal(menuOf(kind).querySelector('[aria-checked="true"] .desk-title__label').textContent, "Notes");
  click(menuOf(kind).querySelector('[role="menuitemradio"]'));
  assert.equal(countText(el), "8 kept, sorted by Book", "All kinds lets go of it");
  assert.equal(kind.getAttribute("aria-label"), null);
});

test("the order is a menu, “Sort by: Book” or Newest; Newest is one run by when each was kept, filtered as chosen, and prints so (Q414)", async () => {
  const days = { n1: "11-05", b1: "11-04", h1: "11-03", p1: "11-02", n2: "11-01", b2: "10-30", h2: "10-25", n3: "10-20" };
  const { el } = await openList(notebook().map((r) => (days[r.id] ? { ...r, created: `2026-${days[r.id]}T12:00:00.000Z` } : r)));
  const sort = el.querySelector("[data-sort]");
  const listbox = el.querySelector('[role="listbox"]');
  assert.equal(sort.querySelector("span").textContent, "Sort by: Book");
  assert.equal(sort.getAttribute("aria-label"), "Sort by: Book");
  assert.equal(listbox.getAttribute("aria-label"), "Kept, sorted by Book");
  click(sort);
  const lines = [...menuOf(sort).querySelectorAll('[role="menuitemradio"]')];
  assert.deepEqual(lines.map((l) => l.querySelector(".desk-title__label").textContent), ["Newest", "Book"], "the iOS app's order (E323)");
  assert.equal(document.activeElement, lines[1], "focus starts on the order in force");
  click(lines[0]);
  assert.deepEqual(ids(el), ["n1", "b1", "h1", "p1", "n2", "b2", "h2", "n3"]);
  assert.equal(el.querySelectorAll(".desk-nb__heading").length, 0, "no chapter names over the rows");
  assert.equal(countText(el), "8 kept, sorted by Newest");
  assert.equal(sort.getAttribute("aria-label"), "Sort by: Newest");
  assert.equal(listbox.getAttribute("aria-label"), "Kept, sorted by Newest");
  assert.equal(document.activeElement, sort);

  // It prints as it shows: one run, no chapter names, the order in its count.
  let paper = null;
  const realPrint = window.print;
  window.print = () => {
    const p = document.querySelector(".desk-nb-print");
    paper = {
      count: p.querySelector(".desk-nb-print__count").textContent,
      headings: p.querySelectorAll(".desk-nb-print__heading").length,
      rows: [...p.querySelectorAll("[data-id]")].map((r) => r.dataset.id),
      boxes: p.querySelectorAll("input").length,
    };
  };
  try {
    const more = el.querySelector(".desk-nb__more");
    click(more);
    click([...menuOf(more).querySelectorAll('[role="menuitem"]')].find((l) => l.textContent === "Print…"));
    for (let i = 0; i < 100 && !paper; i++) await settle(10);
    assert.ok(paper, "it printed");
    assert.equal(paper.count, "8 kept, sorted by Newest");
    assert.equal(paper.headings, 0);
    assert.equal(paper.boxes, 0, "no tick box on paper (E335)");
    assert.deepEqual(paper.rows, ["n1", "b1", "h1", "p1", "n2", "b2", "h2", "n3"]);
    window.dispatchEvent(new window.Event("afterprint"));
  } finally {
    window.print = realPrint;
  }

  const kind = el.querySelector('[data-filter="kind"]');
  click(kind);
  click([...menuOf(kind).querySelectorAll('[role="menuitemradio"]')].find((l) => l.querySelector(".desk-title__label").textContent === "Notes"));
  assert.deepEqual(ids(el), ["n1", "n2", "n3"], "a filter keeps the order");
  assert.equal(countText(el), "3 of 8 kept, sorted by Newest");
  click(sort);
  click([...menuOf(sort).querySelectorAll('[role="menuitemradio"]')].find((l) => l.querySelector(".desk-title__label").textContent === "Book"));
  assert.deepEqual(ids(el), ["n3", "n1", "n2"], "Book puts the names back");
  assert.deepEqual([...el.querySelectorAll(".desk-nb__heading")].map((h) => h.textContent), ["Matthew 5", "John 3", "Romans 8"]);
});

test("the words field filters after a pause, and the browser's own clear clears at once (LV3-1)", async () => {
  const { el } = await openList();
  const field = el.querySelector(".desk-nb__field");
  field.value = "love";
  field.dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.equal(countText(el), "8 kept, sorted by Book", "not before the pause");
  await settle(200);
  assert.deepEqual(ids(el), ["n1"]);
  assert.equal(countText(el), "1 of 8 kept, sorted by Book");
  field.value = "";
  field.dispatchEvent(new window.Event("search"));
  assert.equal(countText(el), "8 kept, sorted by Book");
  field.value = "zzz";
  field.dispatchEvent(new window.Event("change"));
  assert.equal(el.querySelector('[role="listbox"]').hidden, true);
  assert.equal(el.querySelector(".desk-nb__empty").hidden, false);
  assert.equal(el.querySelector(".desk-nb__empty").textContent, "Nothing matches. Clear the words or a filter to see more.");
});

test("“Changed since you marked it” counts the rows the text changed under; Show narrows to them and counts as looking (NB-16, NB-17)", async () => {
  const { el, store } = await openList();
  const notice = el.querySelector(".desk-nb__notice");
  assert.equal(notice.hidden, false);
  assert.equal(notice.querySelector(".desk-nb__notice-text").textContent, "Changed since you marked it: 5");
  assert.equal(notice.querySelector(".desk-nb__dot").hidden, false, "new since the reader last looked");
  const link = rowEl(el, "n1").querySelector("a.desk-nb__changed");
  assert.match(link.textContent, /^Text changed Nov 1/);
  assert.equal(link.getAttribute("href"), "/release-notes/#2026-11-01");
  assert.equal(link.target, "_blank");
  assert.equal(link.tabIndex, -1, "an option holds no Tab stop of its own");
  assert.match(rowEl(el, "p1").querySelector("a.desk-nb__changed").textContent, /^Footnote changed Oct 2/);
  assert.equal(rowEl(el, "n3").querySelector("a.desk-nb__changed"), null, "Matthew 5:3 changed before it was kept");

  const show = notice.querySelector(".desk-nb__show");
  assert.equal(show.textContent, "Show");
  assert.equal(show.getAttribute("aria-label"), "Show 5 rows changed since you marked them");
  click(show);
  await settle();
  assert.deepEqual(ids(el), ["p1", "n1", "b1", "h1", "n2"]);
  assert.ok(store.meta.get(SEEN_KEY), "looking is kept, so the sidebar's dot goes");
  assert.equal(notice.querySelector(".desk-nb__dot").hidden, true);
  assert.equal(show.textContent, "Show all");
  click(show);
  assert.equal(countText(el), "8 kept, sorted by Book");
});

test("an old /notebook address's anchor opens what it named, the changed rows once they are known (NB-30)", async () => {
  const first = await openList();
  first.list.open("#q=love");
  assert.equal(first.el.querySelector(".desk-nb__field").value, "love");
  assert.deepEqual(ids(first.el), ["n1"]);

  const store = fakeStore(notebook());
  const list = createNotebookList({ env: { store, ctx, showPassage() {} }, readLines: async () => null });
  document.body.append(list.el);
  open.push(list);
  list.open("#whats-new"); // before the release notes are read
  await settle();
  await settle();
  assert.deepEqual(ids(list.el), ["p1", "n1", "b1", "h1", "n2"]);
});

test("the chapter the LIT tab beside shows is marked, and the mark follows it", async () => {
  const { el, list } = await openList();
  const here = () => [...el.querySelectorAll(".desk-nb__heading[data-here]")].map((h) => h.textContent);
  list.setPassage({ bookKey: "john", chapter: 3, verse: 16 });
  assert.deepEqual(here(), ["John 3"]);
  list.setPassage({ bookKey: "luke", chapter: 2, verse: null });
  assert.deepEqual(here(), ["Luke 2"]);
  list.setPassage({ bookKey: "acts", chapter: 1, verse: 1 });
  assert.deepEqual(here(), [], "a chapter with nothing kept marks nothing");
  list.setPassage({ bookKey: "john", chapter: 1, verse: 5 });
  await list.refresh();
  assert.deepEqual(here(), ["John 1"], "a redraw keeps the mark");
});

test("More holds Choose all and Print…, and while rows are chosen the release note and Clear choice", async () => {
  const { el } = await openList();
  const more = el.querySelector(".desk-nb__more");
  click(more);
  assert.deepEqual([...menuOf(more).querySelectorAll('[role="menuitem"]')].map((l) => l.textContent), ["Choose all", "Print…"]);
  click(more);
  assert.equal(more.getAttribute("aria-expanded"), "false", "a second press closes it");
  click(rowEl(el, "n1"));
  click(more);
  const lines = [...menuOf(more).querySelectorAll('[role="menuitem"]')];
  assert.deepEqual(lines.map((l) => l.textContent), ["Open release note", "Choose all", "Clear choice", "Print…"]);
  click(lines[2]);
  assert.deepEqual(chosen(el), []);
  assert.ok(document.activeElement === more);
  // Choose all (Q437), then nothing left to choose.
  click(more);
  click(menuOf(more).querySelector('[role="menuitem"]'));
  const every = [...el.querySelectorAll('[role="option"]')].map((r) => r.dataset.id);
  assert.deepEqual(chosen(el), every);
  assert.equal(countText(el), `${every.length} chosen`);
  assert.ok(document.activeElement === more);
  click(more);
  assert.deepEqual([...menuOf(more).querySelectorAll('[role="menuitem"]')].map((l) => l.textContent), ["Clear choice", "Print…"]);
  click(more);
});

test("while exactly one row is chosen the count says more can be, for the eye alone, and first to give way (Q437)", async () => {
  const { el } = await openList();
  const adds = el.querySelector(".desk-nb__adds");
  assert.equal(adds.hidden, true, "nothing at rest");
  click(rowEl(el, "n1"));
  assert.equal(adds.hidden, false);
  assert.equal(adds.textContent, "· Ctrl or Shift adds more");
  assert.equal(adds.getAttribute("aria-hidden"), "true");
  assert.equal(countText(el), "1 chosen", "the count itself is said without it");
  assert.ok(el.querySelector(".desk-nb__count").nextElementSibling === adds);
  const two = [...el.querySelectorAll('[role="option"]')].find((r) => r.dataset.id !== "n1");
  click(two, { ctrlKey: true });
  assert.equal(adds.hidden, true, "gone once two are");
  // A row too narrow for them all: the words go before the count does.
  click(two, { ctrlKey: true });
  assert.equal(adds.hidden, false);
  const head = el.querySelector(".desk-nb__head");
  Object.defineProperty(head, "clientWidth", { configurable: true, get: () => 600 });
  for (const [prop, px] of [["scrollWidth", 170], ["clientWidth", 120]]) Object.defineProperty(adds, prop, { configurable: true, get: () => px });
  click(two, { ctrlKey: true });
  click(two, { ctrlKey: true });
  assert.equal(adds.hidden, true);
  assert.equal(el.querySelector(".desk-nb__count").classList.contains("sr-only"), false);
});

test("an empty notebook says how to start one and shows no filters; a browser that keeps none says why", async () => {
  const { el } = await openList([]);
  assert.equal(countText(el), "Nothing kept yet.");
  assert.equal(el.querySelector(".desk-nb__filters").hidden, true);
  assert.equal(el.querySelector('[role="listbox"]').hidden, true);
  assert.match(el.querySelector(".desk-nb__empty").textContent, /^Nothing kept yet\. Select a verse number/);
  assert.equal(el.querySelector(".desk-nb__notice").hidden, true);

  const none = createNotebookList({ env: { store: null, ctx } });
  open.push(none);
  assert.match(none.el.querySelector(".desk-nb__count").textContent, /isn’t letting the site keep a Notebook/);
});

test("the place takes its address's anchor on arrival and on a later hashchange, and takes it off the address (NB-30, SEC8-3)", async () => {
  const { createOwnPane } = await import("../src/scripts/desk/place-pane.js");
  history.replaceState(null, "", "/study/?notebook#q=love");
  const pane = createOwnPane({ kind: "notebook" }, {
    env: { store: fakeStore(notebook()), ctx, showPassage() {} },
    announce() {},
    passage: () => null,
  });
  document.body.append(pane.el);
  await settle();
  await settle();
  const field = pane.el.querySelector(".desk-nb__field");
  assert.equal(field.value, "love");
  assert.equal(location.hash, "", "the words leave the address");
  assert.equal(location.search, "?notebook", "and the place stays");
  // A link to the place followed while it is open changes only the fragment.
  history.replaceState(null, "", "/study/?notebook#q=grace");
  window.dispatchEvent(new window.Event("hashchange"));
  assert.equal(field.value, "grace");
  assert.equal(location.hash, "");
  pane.destroy();
  // Gone, it hears nothing.
  history.replaceState(null, "", "/study/?notebook#q=after");
  window.dispatchEvent(new window.Event("hashchange"));
  assert.equal(location.hash, "#q=after");
  history.replaceState(null, "", "/");
});

/* ── Paging (LG8-2), read sequencing, Add to collection…, ported from the old page's tests ── */

const bigNotebook = (count) => Array.from({ length: count }, (_, i) => note(`big${i}`, "john", 3, (i % 30) + 1, `note ${i}`));
const moreRows = (el) => el.querySelector(".desk-nb__more-rows");

test("237 rows draw 200, Show 37 more draws the rest and keeps focus on the first new row, and a words filter starts again at the first page (LG8-2)", async () => {
  const { el } = await openList(bigNotebook(237));
  assert.equal(rowsOf(el).length, 200, "a page of 200");
  assert.equal(countText(el), "237 kept, sorted by Book", "the count covers the whole list");
  assert.equal(moreRows(el).hidden, false);
  assert.equal(moreRows(el).textContent, "Show 37 more");
  assert.equal(moreRows(el).getAttribute("aria-label"), "Show 37 more of the 37 not yet listed");

  click(moreRows(el));
  assert.equal(rowsOf(el).length, 237, "the rest are drawn");
  assert.equal(moreRows(el).hidden, true, "nothing is left to show");
  assert.ok(document.activeElement === rowEl(el, ids(el)[200]), "focus goes to the first row just shown");

  // Words that match every row start again at the first page.
  const field = el.querySelector(".desk-nb__field");
  field.value = "note";
  field.dispatchEvent(new window.Event("input", { bubbles: true }));
  await settle(200);
  assert.equal(countText(el), "237 kept, sorted by Book", "all 237 still match");
  assert.equal(rowsOf(el).length, 200, "back to one page");
  assert.equal(moreRows(el).hidden, false);
  assert.equal(moreRows(el).textContent, "Show 37 more");
});

test("showRecord lets go of the words hiding a row, draws its page, rings it, and focuses it, choosing nothing; false for what it doesn't list (E309)", async () => {
  const { list, el, moves } = await openList([...bigNotebook(237), note("far", "revelation", 22, 21, "Amen"), rec("s1", "sheet", { title: "Advent 2" })]);
  const field = el.querySelector(".desk-nb__field");
  field.value = "note 5";
  field.dispatchEvent(new window.Event("change"));
  assert.equal(rowEl(el, "far"), null, "the words hide it");
  assert.equal(await list.showRecord("far"), true);
  assert.equal(field.value, "", "the words gave way");
  const row = rowEl(el, "far");
  assert.ok(row, "its page is drawn: it is the 238th in Bible order");
  assert.equal(rowsOf(el).length, 238);
  assert.equal(row.classList.contains("desk-item--ring"), true, "ringed");
  assert.ok(document.activeElement === row, "focus is on it");
  assert.equal(row.tabIndex, 0);
  assert.equal(rowsOf(el).filter((r) => r.tabIndex === 0).length, 1, "one Tab stop");
  assert.deepEqual(chosen(el), [], "nothing is chosen");
  assert.deepEqual(moves, [], "the LIT tab beside stays where it is");
  // Another asked for moves the ring, and what the Notebook doesn't list is refused.
  assert.equal(await list.showRecord("big3"), true);
  assert.equal(row.classList.contains("desk-item--ring"), false);
  assert.equal(rowEl(el, "big3").classList.contains("desk-item--ring"), true);
  assert.equal(await list.showRecord("s1"), false, "a sheet is a place, not a row");
  assert.equal(await list.showRecord("nope"), false);
  document.activeElement?.blur();
});

/** A fake store whose reads wait to be answered, and whose change listener the test can call. */
function heldStore(records) {
  const store = fakeStore(records);
  const listeners = new Set();
  store.subscribe = (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  };
  // A note's change, said as the store says it (a collection's would be read for the chips too).
  store.hear = () => listeners.forEach((l) => l(["n1"], "other-tab", ["note"]));
  store.reads = [];
  store.calls = 0;
  const live = store.all;
  store.hold = () => {
    store.all = () => {
      store.calls++;
      return new Promise((resolve) => store.reads.push(resolve));
    };
  };
  store.release = () => {
    store.all = live;
  };
  return store;
}

async function openHeld(records = notebook()) {
  const store = heldStore(records);
  const list = createNotebookList({ env: { store, ctx, showPassage() {} }, readLines: async () => null });
  document.body.append(list.el);
  open.push(list);
  await settle();
  await settle();
  return { list, el: list.el, store };
}

test("reads answered out of order leave what the newest read found, and words typed meanwhile filter it", async () => {
  const { el, store } = await openHeld();
  store.hold();
  store.hear(); // a change arrives: read A starts
  const field = el.querySelector(".desk-nb__field");
  field.value = "love";
  field.dispatchEvent(new window.Event("input", { bubbles: true }));
  await settle(200);
  assert.deepEqual(ids(el), ["n1"], "typed while the read is out: filtered from what is drawn");
  store.hear(); // another change: read B starts, and A is stale
  assert.equal(store.reads.length, 2);
  const [answerA, answerB] = store.reads;
  const stale = notebook();
  const newer = [...notebook(), note("n9", "john", 3, 1, "new love")];
  answerB([...newer]);
  await settle();
  await settle();
  assert.deepEqual(ids(el), ["n9", "n1"], "the newer read is what shows, under the words typed");
  answerA([...stale]); // the older read answers last
  await settle();
  await settle();
  assert.deepEqual(ids(el), ["n9", "n1"], "a read overtaken by a newer one is dropped");
  assert.equal(countText(el), "2 of 9 kept, sorted by Book");
});

test("changing a filter or the words redraws from what is held and reads nothing again", async () => {
  const { el, store } = await openHeld();
  store.hold(); // any read now is counted and never answers
  const kind = el.querySelector('[data-filter="kind"]');
  click(kind);
  click(menuOf(kind).querySelectorAll('[role="menuitemradio"]')[1]);
  assert.equal(countText(el), "3 of 8 kept, sorted by Book", "the filter narrowed the list");
  const field = el.querySelector(".desk-nb__field");
  field.value = "love";
  field.dispatchEvent(new window.Event("input", { bubbles: true }));
  await settle(200);
  assert.deepEqual(ids(el), ["n1"]);
  // refresh() is the only reader (store.all, once per change heard); a filter or a word draws from `all`.
  assert.equal(store.calls, 0, "no read for a filter or for words");
});

test("Add to collection… on two chosen rows adds exactly those two to the collection picked, and says so", async () => {
  const { IDBFactory } = await import("fake-indexeddb");
  const RealChannel = globalThis.BroadcastChannel;
  globalThis.BroadcastChannel = class extends RealChannel {
    constructor(name) {
      super(name);
      this.unref();
    }
  };
  const { createRecord } = await import("../src/lib/desk-records.mjs");
  const { createCollection } = await import("../src/lib/desk-collections.mjs");
  const { initUndo } = await import("../src/scripts/desk/undo-bar.js");
  globalThis.indexedDB = new IDBFactory();
  const opCtx = () => ({ now: new Date().toISOString(), client: "web/test", contentVersion: "v1" });
  let k = 0;
  const made = (kind, fields) => createRecord(kind, fields, { ...opCtx(), id: `00000000-0000-4000-8000-${String(++k).padStart(12, "0")}` });
  const a = made("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "grace", marker: "note" });
  const b = made("note", { bookKey: "romans", chapter: 8, verse: 28, endVerse: 28, body: "all things", marker: "note" });
  const c = made("note", { bookKey: "matthew", chapter: 5, verse: 3, endVerse: 3, body: "blessed", marker: "note" });
  const collection = createCollection({ name: "Advent series", members: [] }, opCtx());
  const { openStore } = await import(`../src/scripts/desk/store.js?add=${++k}`);
  const store = await openStore({ ctx });
  await store.commit({ put: [a, b, c, collection], remove: [] }, { record: false });
  initUndo();
  const reread = async () => (await store.all()).find((r) => r.id === collection.id);
  const until = async (fn) => {
    for (let i = 0; i < 150; i++) {
      const v = await fn();
      if (v) return v;
      await settle(10);
    }
    throw new Error("timed out");
  };

  const list = createNotebookList({ env: { store, ctx, showPassage() {} }, readLines: async () => null });
  document.body.append(list.el);
  open.push(list);
  const el = list.el;
  await until(() => rowsOf(el).length === 3);
  click(rowEl(el, a.id));
  click(rowEl(el, b.id), { ctrlKey: true });
  assert.equal(countText(el), "2 chosen");
  click(command(el, "collect"));
  const win = await until(() => document.querySelector(".desk-pick"));
  win.querySelector(`.desk-pick__row[data-pick="${collection.id}"]`).click();
  await until(async () => (await reread()).members.length === 2);
  assert.deepEqual((await reread()).members.map((m) => m.recordId).sort(), [a.id, b.id].sort(), "only the two chosen");
  await until(() => document.querySelector(".desk-undo__text")?.textContent);
  assert.equal(document.querySelector(".desk-undo__text").textContent, "2 added to Advent series.");
});
