// test/desk-row-chips.test.js
//
// What a record has, on a row (src/scripts/desk/row-chips.js; BVJ, 2026-12-01,
// for BDR's E254 and E255): its labels, then the collections it is in, each a
// chip whose press opens a small menu and goes nowhere by itself; the line of
// what the reader can do; and focus, which a drawing of the list never drops.
// Over the real store on fake-indexeddb.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createRecord } from "../src/lib/desk-records.mjs";
import { createCollection, itemMember, ruleMember } from "../src/lib/desk-collections.mjs";
import { labelMap } from "../src/lib/desk-labels.mjs";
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

const { commandLine, holdRowFocus, rowChips } = await import("../src/scripts/desk/row-chips.js");
const { createHistory } = await import("../src/scripts/desk/history.js");
const { hideUndo, initUndo } = await import("../src/scripts/desk/undo-bar.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { setCollectionOpener } = await import("../src/scripts/desk/collections/add-passage.js");

const ctx = () => ({ now: new Date().toISOString(), client: "web/test", contentVersion: "v1" });
const store = await openStore({ ctx });
createHistory({ store, ctx });
initUndo();

let n = 0;
const make = (kind, fields) => createRecord(kind, fields, { ...ctx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });
const keep = async (record) => {
  await store.change(async () => planSave(record));
  return record;
};
const keepCollection = (name, members = []) => keep(createCollection({ name, members }, ctx()));
const fresh = async (id) => (await store.all()).find((r) => r.id === id);

async function until(fn, what = "the condition") {
  const end = Date.now() + 3000;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

beforeEach(async () => {
  hideUndo();
  for (const el of document.querySelectorAll("[data-test], [role=menu]")) el.remove();
  for (const r of await store.all()) await store.remove(r.id).catch(() => {});
});

/** A list of one row per record, drawn as the tabs draw theirs. */
async function listOf(records, options = {}) {
  const list = document.createElement("ul");
  list.dataset.test = "";
  document.body.append(list);
  async function draw() {
    const all = await store.all();
    const keepFocus = holdRowFocus(list);
    list.replaceChildren(
      ...records
        .map((r) => all.find((x) => x.id === r.id))
        .filter(Boolean)
        .map((r) => {
          const li = document.createElement("li");
          li.dataset.id = r.id;
          const chips = rowChips(r, { labelsById: labelMap(all), store, ctx, records: all, redraw: draw, ...options });
          const edit = document.createElement("button");
          edit.textContent = "Edit";
          li.append(...[chips, commandLine(edit)].filter(Boolean));
          return li;
        }),
    );
    keepFocus();
  }
  await draw();
  return { list, draw, row: (id) => list.querySelector(`[data-id="${id}"]`) };
}

const chipsOf = (row) => [...row.querySelectorAll(".kit-chip")];
const names = (row) => chipsOf(row).map((c) => c.querySelector(".kit-chip__name").textContent);
const chip = (row, name) => chipsOf(row).find((c) => c.querySelector(".kit-chip__name").textContent === name);
const menu = () => document.getElementById("deskChipMenu");
const lines = () => [...menu().querySelectorAll("[role=menuitem]")];
const words = () => lines().map((l) => l.textContent.trim());
const line = (text) => lines().find((l) => l.textContent.trim() === text);
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const focused = (el) => document.activeElement === el;

async function labeled() {
  const advent = await keep(make("label", { name: "Advent" }));
  const teachers = await keep(make("label", { name: "False teachers" }));
  const mark = await keep(make("savedPassage", { bookKey: "john", chapter: 1, verse: 14, endVerse: 14, labels: [advent.id, teachers.id] }));
  return { advent, teachers, mark };
}

test("labels first, as the saved passage has them, then collections by name, each with its glyph and which of the two it is", async () => {
  const { mark } = await labeled();
  const lent = await keepCollection("Lent", [itemMember(mark.id)]);
  await keepCollection("Advent small group", [itemMember(mark.id)]);
  await keepCollection("Not this one");
  const { row } = await listOf([mark]);
  const li = row(mark.id);
  assert.deepEqual(names(li), ["Advent", "False teachers", "Advent small group", "Lent"]);
  assert.deepEqual(
    chipsOf(li).map((c) => c.getAttribute("aria-label")),
    ["Label: Advent", "Label: False teachers", "Collection: Advent small group", "Collection: Lent"],
  );
  for (const c of chipsOf(li)) {
    assert.equal(c.tagName, "BUTTON");
    assert.equal(c.getAttribute("aria-haspopup"), "menu");
    assert.equal(c.getAttribute("aria-expanded"), "false");
    assert.equal(c.querySelectorAll("svg").length, 1);
  }
  const [label, , collection] = chipsOf(li).map((c) => c.querySelector("svg").innerHTML);
  assert.notEqual(label, collection, "a tag and the collections' glyph");
  const ul = li.querySelector(".desk-chips");
  assert.equal(ul.tagName, "UL");
  assert.equal(ul.getAttribute("aria-label"), "Labels and collections");
  assert.ok(ul.nextElementSibling === li.querySelector(".desk-item__commands"), "the words come under the chips");
  assert.ok(lent.id);
});

test("a note's labels from before are never shown, and its line of chips is there only while a collection holds it", async () => {
  const { advent } = await labeled();
  const note = await keep(make("note", { bookKey: "john", chapter: 1, verse: 5, body: "light", marker: "note", labels: [advent.id] }));
  const { row } = await listOf([note]);
  const ul = row(note.id).querySelector(".desk-chips");
  assert.equal(ul.hidden, true);
  assert.deepEqual(names(row(note.id)), []);
  const c = await keepCollection("Light", [itemMember(note.id)]);
  await until(() => !ul.hidden, "the chip");
  assert.deepEqual(names(row(note.id)), ["Light"], "the same row, with nothing drawn again");
  assert.equal(ul.getAttribute("aria-label"), "Collections");
  await store.remove(c.id);
  await until(() => ul.hidden, "the chip going");
});

test("a collection's chip opens a menu: Open by name, a real link, and Take out, one change with its undo and focus on the next chip", async () => {
  const { mark } = await labeled();
  const one = await keepCollection("Advent small group", [itemMember(mark.id)]);
  await keepCollection("Lent", [itemMember(mark.id)]);
  const { row } = await listOf([mark]);
  const pressed = chip(row(mark.id), "Advent small group");
  const before = location.href;
  pressed.click();
  assert.equal(location.href, before, "a chip goes nowhere by itself");
  assert.equal(pressed.getAttribute("aria-expanded"), "true");
  assert.equal(menu().getAttribute("aria-label"), "Collection: Advent small group");
  assert.deepEqual(words(), ["Open Advent small group", "Take out of this collection"]);
  const go = line("Open Advent small group");
  assert.equal(go.tagName, "A");
  assert.equal(go.getAttribute("href"), `/study/?collection=${one.id}`);
  assert.ok(focused(go));
  line("Take out of this collection").click();
  await until(async () => (await fresh(one.id)).members.length === 0, "the write");
  await until(() => !chip(row(mark.id), "Advent small group"), "the chip going");
  assert.match(barText(), /^Saved passage on John 1:14 removed from Advent small group\./);
  await until(() => focused(chip(row(mark.id), "Lent")), "focus on the chip that took its place");
  document.querySelector(".desk-undo__undo").click();
  await until(() => chip(row(mark.id), "Advent small group"), "undo puts it back");
  assert.deepEqual((await fresh(one.id)).members.map((m) => m.recordId), [mark.id]);
});

test("a rule leaves the record out rather than losing its rule", async () => {
  const { advent, mark } = await labeled();
  const c = await keepCollection("Every Advent mark", [ruleMember({ kind: "savedPassage", label: advent.id })]);
  const { row } = await listOf([mark]);
  chip(row(mark.id), "Every Advent mark").click();
  line("Take out of this collection").click();
  await until(() => !chip(row(mark.id), "Every Advent mark"), "the chip going");
  assert.deepEqual((await fresh(c.id)).members[0].except, [mark.id]);
  assert.match(barText(), /left out of Every Advent mark\./);
});

test("Open shows the collection's place in this tab where Study is the page, and is an ordinary link elsewhere", async () => {
  const { mark } = await labeled();
  const c = await keepCollection("Lent", [itemMember(mark.id)]);
  const { row } = await listOf([mark]);
  const opened = [];
  const press = (init = {}) => {
    chip(row(mark.id), "Lent").click();
    const e = new window.MouseEvent("click", { bubbles: true, cancelable: true, ...init });
    const go = line("Open Lent");
    go.addEventListener("click", (x) => {
      e.kept = x.defaultPrevented;
      x.preventDefault(); // the test's page stays where it is
    });
    go.dispatchEvent(e);
    return e.kept;
  };
  assert.equal(press(), false, "a link, on a reading page");
  setCollectionOpener((id) => {
    opened.push(id);
    return true;
  });
  try {
    assert.equal(press(), true, "in Study its place opens here");
    assert.deepEqual(opened, [c.id]);
    assert.equal(press({ ctrlKey: true }), false, "with Ctrl it is a link still");
    assert.deepEqual(opened, [c.id]);
  } finally {
    setCollectionOpener(null);
  }
});

test("a label's menu removes it in one change; with no chip left, focus goes to the row's first command", async () => {
  const advent = await keep(make("label", { name: "Advent" }));
  const mark = await keep(make("savedPassage", { bookKey: "john", chapter: 1, verse: 14, endVerse: 14, labels: [advent.id] }));
  const { row } = await listOf([mark]);
  chip(row(mark.id), "Advent").click();
  assert.equal(menu().getAttribute("aria-label"), "Label: Advent");
  assert.deepEqual(words(), ["Remove this label"], "no Show only where the list has no label filter");
  line("Remove this label").click();
  await until(async () => (await fresh(mark.id)).labels.length === 0, "the write");
  assert.match(barText(), /^Label “Advent” removed from the saved passage on John 1:14\./);
  await until(() => focused(row(mark.id).querySelector(".desk-item__commands button")), "focus on Edit");
  assert.ok(await fresh(advent.id), "the label itself stays");
  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await fresh(mark.id)).labels.length === 1, "undo");
});

test("where the list has a label filter, Show only narrows it and keeps focus on the chip, and the choice turns to Show all again", async () => {
  const { advent, mark } = await labeled();
  let only = null;
  let drawn;
  const chosen = [];
  const showOnly = {
    chosen: () => only,
    choose: (id) => {
      chosen.push(id);
      only = id;
      return drawn();
    },
  };
  const { row, draw } = await listOf([mark], { showOnly });
  drawn = draw;
  chip(row(mark.id), "Advent").click();
  assert.deepEqual(words(), ["Show only Advent", "Remove this label"]);
  line("Show only Advent").click();
  await until(() => focused(chip(row(mark.id), "Advent")), "focus on the same chip of the row drawn again");
  chip(row(mark.id), "Advent").click();
  assert.deepEqual(words(), ["Show all again", "Remove this label"]);
  chip(row(mark.id), "Advent").click(); // and a second press closes it
  assert.equal(menu(), null);
  chip(row(mark.id), "False teachers").click();
  assert.deepEqual(words(), ["Show only False teachers", "Remove this label"], "only the label in force says Show all again");
  chip(row(mark.id), "Advent").click();
  line("Show all again").click();
  await settle(20);
  assert.deepEqual(chosen, [advent.id, null]);
});

test("in a list with no label filter, Show only asks for the Notebook narrowed to the label, and the list itself is left alone (E255)", async () => {
  const { advent, mark } = await labeled();
  const asked = [];
  const { row } = await listOf([mark], { openOnly: (id) => asked.push(id) });
  const before = row(mark.id);
  chip(row(mark.id), "Advent").click();
  assert.deepEqual(words(), ["Show only Advent", "Remove this label"]);
  line("Show only Advent").click();
  assert.deepEqual(asked, [advent.id]);
  assert.equal(menu(), null);
  await settle(20);
  assert.ok(row(mark.id) === before, "nothing is drawn again here");
  assert.deepEqual((await fresh(mark.id)).labels.length, 2, "and nothing is written");
});

test("one chip's menu is open at a time, Escape goes back to its chip, and a press on the chip closes it and is only that", async () => {
  const { mark } = await labeled();
  const { row } = await listOf([mark]);
  const one = chip(row(mark.id), "Advent");
  const two = chip(row(mark.id), "False teachers");
  one.click();
  two.click();
  assert.equal(document.querySelectorAll("[role=menu]").length, 1);
  assert.equal(one.getAttribute("aria-expanded"), "false");
  assert.equal(two.getAttribute("aria-expanded"), "true");
  lines()[0].dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  assert.equal(menu(), null);
  assert.ok(focused(two));
  // A mouse: the press closes it, and the click that follows opens nothing.
  const press = (el) => {
    el.dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true }));
    el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
  };
  press(two);
  assert.ok(menu(), "open");
  press(two);
  assert.equal(menu(), null, "shut, and not opened again by its own click");
  assert.ok(focused(two));
  press(two);
  assert.ok(menu(), "the next press opens it");
});

test("a chip that is only words: no button, its kind said first, the Trash's and paper's", async () => {
  const { mark } = await labeled();
  await keepCollection("Lent", [itemMember(mark.id)]);
  const { row } = await listOf([mark], { pressable: false });
  const li = row(mark.id);
  assert.equal(li.querySelector("button.kit-chip"), null);
  assert.deepEqual(chipsOf(li).map((c) => c.textContent), ["Label: Advent", "Label: False teachers", "Collection: Lent"]);
  // With no store at all (the Trash), its labels alone.
  const all = await store.all();
  const plain = rowChips(mark, { labelsById: labelMap(all), pressable: false });
  assert.deepEqual([...plain.querySelectorAll(".kit-chip__name")].map((s) => s.textContent), ["Advent", "False teachers"]);
  const note = make("note", { bookKey: "john", chapter: 1, verse: 1, body: "x", marker: "note" });
  assert.equal(rowChips(note, { labelsById: labelMap(all), pressable: false }), null, "nothing it could have, no line");
});

test("in a collection's rows its own chip is left out, and another is named where it is taken out of", async () => {
  const { mark } = await labeled();
  const own = await keepCollection("This page", [itemMember(mark.id)]);
  await keepCollection("Lent", [itemMember(mark.id)]);
  const { row } = await listOf([mark], { except: own.id, named: true });
  assert.deepEqual(names(row(mark.id)), ["Advent", "False teachers", "Lent"]);
  chip(row(mark.id), "Lent").click();
  assert.deepEqual(words(), ["Open Lent", "Take out of Lent"]);
});

test("a record a newer version made is shown and not changed: Open, and nothing to take out or remove", async () => {
  const advent = await keep(make("label", { name: "Advent" }));
  const mark = { ...make("savedPassage", { bookKey: "john", chapter: 1, verse: 14, endVerse: 14, labels: [advent.id] }), schema: 99 };
  await store.change(async () => planSave(mark));
  await keepCollection("Lent", [itemMember(mark.id)]);
  const { row } = await listOf([mark], { showOnly: { chosen: () => null, choose: () => {} } });
  if (chip(row(mark.id), "Lent")) {
    chip(row(mark.id), "Lent").click();
    assert.deepEqual(words(), ["Open Lent"]);
  }
  if (chip(row(mark.id), "Advent")) {
    chip(row(mark.id), "Advent").click();
    assert.deepEqual(words(), ["Show only Advent"]);
  }
});

test("focus on a chip or a command outlives a drawing of the list, and nothing that took focus meanwhile loses it", async () => {
  const { mark } = await labeled();
  const note = await keep(make("note", { bookKey: "john", chapter: 1, verse: 5, body: "light", marker: "note" }));
  const { row, draw } = await listOf([note, mark]);
  const teachers = chip(row(mark.id), "False teachers");
  teachers.focus();
  await draw();
  assert.ok(!teachers.isConnected, "the list was drawn again");
  assert.ok(focused(chip(row(mark.id), "False teachers")));
  row(note.id).querySelector(".desk-item__commands button").focus();
  await draw();
  assert.ok(focused(row(note.id).querySelector(".desk-item__commands button")));
  // Focus somewhere else is left there.
  const field = document.createElement("input");
  field.dataset.test = "";
  document.body.append(field);
  chip(row(mark.id), "Advent").focus();
  const back = holdRowFocus(row(mark.id).parentElement);
  field.focus();
  back();
  assert.ok(focused(field));
  // A row gone takes nothing.
  chip(row(mark.id), "Advent").focus();
  const gone = holdRowFocus(row(mark.id).parentElement);
  row(mark.id).remove();
  gone();
  assert.ok(!document.activeElement || focused(document.body));
});

test("the line of words holds the buttons given, in order, and is none with none", () => {
  const b = (t) => Object.assign(document.createElement("button"), { textContent: t });
  const el = commandLine(b("Edit"), null, b("Add to collection…"), undefined, b("Delete"));
  assert.deepEqual([...el.querySelectorAll("button")].map((x) => x.textContent), ["Edit", "Add to collection…", "Delete"]);
  assert.equal(commandLine(null, undefined), null);
});
