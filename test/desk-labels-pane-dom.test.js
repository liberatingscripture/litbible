// Study's page of labels (src/scripts/desk/labels-pane.js; E338), driven in
// happy-dom over the real store on fake-indexeddb: the rows and what each is
// on, making one in place (a duplicate is refused), renaming, deleting (with
// the question, and the two answers when a collection's rule uses the label),
// several at once, "Add all to collection…" by kind, opening one, and what a
// change elsewhere redraws. Ported from the Manage labels window's tests,
// which the page took over. Its words and plans are desk-label-list.test.js's.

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
const { createLabelsPane } = await import("../src/scripts/desk/labels-pane.js");

let n = 0;
let store = null;
let pane = null;
let said = [];
let opened = [];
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

/** The page over a notebook with an "Advent" label on three saved passages (and a rule on it in one collection, unless withRule is false). */
async function openPage({ withRule = true, seeded = true } = {}) {
  pane?.destroy();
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
  document.body.innerHTML = "";
  document.body.append(undoBar);
  said = [];
  opened = [];
  pane = createLabelsPane({ store, ctx, announce: (m) => said.push(m), openLabel: (id) => opened.push(id) });
  document.body.append(pane.el);
  await settle(30);
  return { label, marks, collection };
}

/** More labels, with nothing on them. */
async function add(...labels) {
  const made = labels.map((name) => make("label", { name }));
  await store.commit({ put: made, remove: [] }, { record: false });
  await until(() => labels.every((l) => names().includes(l)));
  return made;
}

const q = (sel) => pane.el.querySelector(sel);
const shown = (el) => Boolean(el) && !el.closest("[hidden]");
const click = (el, init = {}) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, ...init }));
const key = (el, k, extra = {}) => el.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));
const reread = async (id) => (await store.all()).find((r) => r.id === id);
const options = () => [...pane.el.querySelectorAll('[role="option"]')];
const nameOf = (row) => row.querySelector(".desk-lists__name").textContent;
const names = () => options().map(nameOf);
const rowOf = (name) => options().find((r) => nameOf(r) === name);
const lineOf = (name) => rowOf(name).querySelector(".desk-nb__line").textContent;
const chosen = () => options().filter((r) => r.getAttribute("aria-selected") === "true").map(nameOf);
const btn = (root, text) => [...root.querySelectorAll("button")].find((b) => b.textContent.trim() === text);
const command = (text) => btn(q(".desk-lists__head"), text);
const focused = (el) => Boolean(el) && document.activeElement === el;
const ask = () => q(".desk-ask");
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const form = () => q(".collection-page__new");

/** The form under "New label…," filled in and sent. */
async function create(name) {
  if (!shown(form())) click(command("New label…"));
  const input = form().querySelector("input");
  input.value = name;
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
  form().querySelector("form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  await settle(30);
}

/** Choose the labels named, and press Delete…. */
async function askDelete(...labels) {
  labels.forEach((l, i) => click(rowOf(l), i ? { ctrlKey: true } : {}));
  click(command("Delete…"));
  return until(ask);
}

test("the page lists the labels by name, each with what it is on, and “New label…” at its head", async () => {
  await openPage();
  await add("Someday", "Hope");
  assert.equal(q("h3").textContent, "Labels");
  assert.deepEqual(names(), ["Advent", "Hope", "Someday"]);
  assert.equal(lineOf("Advent"), "3 saved passages");
  assert.equal(lineOf("Hope"), "Not used yet");
  const list = q('[role="listbox"]');
  assert.equal(list.getAttribute("aria-multiselectable"), "true");
  assert.equal(document.getElementById(list.getAttribute("aria-labelledby")) === q("h3"), true, "named by the page's title");
  assert.equal(shown(command("New label…")), true);
  assert.equal(shown(command("Open")), false, "no command until a label is chosen");
  assert.equal(shown(form()), false);
  assert.equal(options().filter((r) => r.tabIndex === 0).length, 1, "one Tab stop in the list");
});

test("with no label yet it says what labels are, and links to the help page; the first one takes its place", async () => {
  await openPage({ seeded: false });
  const intro = q(".desk-np__intro");
  assert.equal(shown(intro), true);
  assert.match(intro.textContent, /^Labels are your own words for sorting/);
  const help = intro.parentElement.querySelector("a");
  assert.equal(help.getAttribute("href"), "/help/#labels");
  assert.equal(help.target, "_blank");
  assert.equal(help.rel, "noopener noreferrer");
  assert.equal(shown(q('[role="listbox"]')), false);
  await create("Hope");
  await until(() => names().includes("Hope"));
  assert.equal(shown(intro), false);
  assert.equal(shown(q('[role="listbox"]')), true);
});

test("“New label…” opens a form in place; Create closes it, says so, and puts focus on the new label where the list has it", async () => {
  await openPage();
  await add("Hope");
  const opener = command("New label…");
  click(opener);
  assert.equal(shown(form()), true);
  assert.equal(opener.textContent, "Cancel", "the opener says what a press does now");
  assert.equal(opener.getAttribute("aria-expanded"), "true");
  assert.equal(focused(form().querySelector("input")), true);
  await create("Funerals");
  await until(() => names().includes("Funerals"));
  assert.deepEqual(names(), ["Advent", "Funerals", "Hope"]);
  assert.equal(shown(form()), false);
  assert.equal(opener.textContent, "New label…");
  assert.equal(focused(rowOf("Funerals")), true);
  assert.deepEqual(chosen(), [], "focused, not chosen");
  assert.deepEqual(said, ["Label “Funerals” added."]);
  // The next one starts empty.
  click(command("New label…"));
  assert.equal(form().querySelector("input").value, "");
  key(form().querySelector("input"), "Escape");
  assert.equal(shown(form()), false);
  assert.equal(focused(opener), true);
});

test("an empty name and one already used (whatever its case or accents) are refused in the form, and nothing is written", async () => {
  await openPage();
  const count = async () => (await store.all()).filter((r) => r.kind === "label").length;
  await create("  ");
  assert.match(form().textContent, /Type a name first\./);
  await create("ádvent");
  assert.match(form().textContent, /You already have a label with that name\./);
  assert.equal(shown(form()), true, "the form stays");
  assert.equal(await count(), 1);
});

test("a write that fails says so and leaves the form or the question open", async () => {
  await openPage({ withRule: false });
  const real = IDBDatabase.prototype.transaction;
  const errors = console.error;
  console.error = () => {};
  const broken = async (run) => {
    IDBDatabase.prototype.transaction = function (names, mode, ...rest) {
      if (mode === "readwrite") throw new Error("no writes today");
      return real.call(this, names, mode, ...rest);
    };
    try {
      await run();
    } finally {
      IDBDatabase.prototype.transaction = real;
    }
  };
  try {
    await broken(() => create("Hope"));
    assert.match(form().textContent, /couldn’t be saved in this browser/);
    assert.equal(form().querySelector("input").value, "Hope", "what was typed is kept");
    key(form().querySelector("input"), "Escape");
    const box = await askDelete("Advent");
    await broken(async () => {
      click(btn(box, "Delete"));
      await settle(30);
    });
    assert.equal(shown(ask()), true, "the question stays");
    assert.match(ask().textContent, /couldn’t/);
    assert.equal(focused(btn(box, "Delete")), true);
    assert.deepEqual(names(), ["Advent"]);
  } finally {
    console.error = errors;
  }
});

test("choosing a label puts the commands in the row's end in place of “New label…”; Ctrl adds, and two leave Delete… alone able to act", async () => {
  await openPage();
  await add("Hope");
  click(rowOf("Advent"));
  assert.deepEqual(chosen(), ["Advent"]);
  assert.equal(shown(command("New label…")), false);
  for (const c of ["Open", "Rename…", "Add all to collection…", "Delete…"]) assert.notEqual(command(c).getAttribute("aria-disabled"), "true", c);
  click(rowOf("Hope"), { ctrlKey: true });
  assert.deepEqual(chosen(), ["Advent", "Hope"]);
  assert.deepEqual(["Open", "Rename…", "Add all to collection…", "Delete…"].filter((c) => command(c).getAttribute("aria-disabled") !== "true"), ["Delete…"]);
  click(command("Open"));
  assert.deepEqual(opened, [], "an unavailable command does nothing");
  key(rowOf("Hope"), "Escape");
  assert.deepEqual(chosen(), []);
  assert.equal(shown(command("New label…")), true);
});

test("Open, Enter, and a double-click each open the label", async () => {
  const { label } = await openPage();
  click(rowOf("Advent"));
  click(command("Open"));
  key(rowOf("Advent"), "Enter");
  rowOf("Advent").dispatchEvent(new window.MouseEvent("dblclick", { bubbles: true, cancelable: true }));
  assert.deepEqual(opened, [label.id, label.id, label.id]);
});

test("Rename… opens the name window with the name in it; Save renames every record's label, and a name in use is refused", async () => {
  const { label } = await openPage();
  await add("Hope");
  click(rowOf("Advent"));
  click(command("Rename…"));
  const win = await until(() => document.querySelector(".lit-window"));
  assert.match(win.textContent, /Rename label/);
  const input = win.querySelector("input");
  assert.equal(input.value, "Advent");
  const send = async (name) => {
    input.value = name;
    win.querySelector("form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
    await settle(30);
  };
  await send("hope");
  assert.match(win.textContent, /You already have a label with that name\./);
  await send("Advent 2027");
  await until(() => names().includes("Advent 2027"));
  assert.equal((await reread(label.id)).name, "Advent 2027");
  assert.equal(document.querySelector(".lit-window") === null, true, "the window closes");
  assert.deepEqual(said, ["Label renamed to “Advent 2027.”"]);
  assert.deepEqual(chosen(), ["Advent 2027"], "it stays chosen");
});

test("leaving the page closes the rename window", async () => {
  await openPage();
  click(rowOf("Advent"));
  click(command("Rename…"));
  await until(() => document.querySelector(".lit-window"));
  pane.destroy();
  assert.equal(document.querySelector(".lit-window") === null, true);
});

test("Add all to collection… opens the pick window with the two choices (decision 23)", async () => {
  await openPage({ withRule: false });
  click(rowOf("Advent"));
  assert.equal(command("Add all to collection…").getAttribute("aria-haspopup"), "dialog");
  click(command("Add all to collection…"));
  const pick = await until(() => document.querySelector(".desk-pick"));
  assert.deepEqual([...pick.querySelectorAll(".desk-setting__label")].map((s) => s.textContent), [
    "Only the 3 labeled Advent now",
    "These 3, and any you label Advent from now on",
  ]);
});

test("a label on saved passages and saved footnotes asks which in a small menu, each its own window (E324's part C)", async () => {
  const { label } = await openPage({ withRule: false });
  const fn = make("footnotePin", { bookKey: "luke", chapter: 1, verse: 35, footnote: "Or “the holy one born.”", labels: [label.id] });
  await store.commit({ put: [fn], remove: [] }, { record: false });
  await until(() => lineOf("Advent") === "3 saved passages, 1 saved footnote");
  click(rowOf("Advent"));
  const button = command("Add all to collection…");
  assert.equal(button.getAttribute("aria-haspopup"), "menu");
  click(button);
  const menu = await until(() => document.querySelector('[role="menu"]'));
  const lines = [...menu.querySelectorAll('[role="menuitem"]')];
  assert.deepEqual(lines.map((l) => l.textContent), ["Add all saved passages labeled Advent…", "Add all saved footnotes labeled Advent…"]);
  click(lines[1]);
  const pick = await until(() => document.querySelector(".desk-pick"));
  assert.equal(pick.querySelector(".desk-setting__label").textContent, "Only the one labeled Advent now");
});

test("a label nothing carries has nothing to add, and says why", async () => {
  await openPage();
  await add("Someday");
  click(rowOf("Someday"));
  const button = command("Add all to collection…");
  assert.equal(button.getAttribute("aria-disabled"), "true");
  assert.match(q(".desk-lists__head").textContent, /Nothing has this label yet\./);
});

test("Delete… asks above the label, Cancel focused; Delete takes it off everything, and the undo bar brings it back", async () => {
  const { label, marks } = await openPage({ withRule: false });
  await add("Hope");
  const box = await askDelete("Advent");
  assert.equal(box.querySelector("p").textContent, "Delete the label “Advent”? It comes off 3 saved passages, which stay in your Notebook.");
  assert.equal(focused(btn(box, "Cancel")), true);
  assert.equal(rowOf("Advent").previousElementSibling?.contains(box) ?? false, true, "just above its row");
  assert.equal((await reread(label.id)).kind, "label", "asking writes nothing");
  click(btn(box, "Delete"));
  await until(() => !names().includes("Advent"));
  assert.equal(barText(), "Label “Advent” deleted. It was on 3 items.");
  assert.deepEqual((await reread(marks[0].id)).labels, []);
  assert.equal(focused(rowOf("Hope")), true, "focus goes to the next label");
  assert.equal(ask() === null, true);
  click(document.querySelector(".desk-undo__undo"));
  await until(() => names().includes("Advent"));
  assert.deepEqual((await reread(marks[0].id)).labels, [label.id]);
});

test("the last label deleted leaves the page empty, with focus on “New label…”", async () => {
  await openPage({ withRule: false });
  click(btn(await askDelete("Advent"), "Delete"));
  await until(() => names().length === 0);
  await settle(20);
  assert.equal(shown(q(".desk-np__intro")), true);
  assert.equal(focused(command("New label…")), true);
});

test("a label a rule uses asks what becomes of what it holds; Yes keeps the saved passages as items, and one undo restores both", async () => {
  const { label, marks, collection } = await openPage();
  const box = await askDelete("Advent");
  assert.equal(box.querySelector("p").textContent, "Advent is used by Advent series. Keep its 3 saved passages there?");
  assert.deepEqual([...box.querySelectorAll("button")].map((b) => b.textContent), ["Yes, keep them", "No, just delete the label", "Cancel"]);
  assert.equal(focused(btn(box, "Cancel")), true);
  assert.equal((await reread(collection.id)).members[0].type, "rule", "asking writes nothing");
  click(btn(box, "Yes, keep them"));
  await until(async () => (await reread(collection.id)).members.every((m) => m.type === "item"));
  assert.deepEqual((await reread(collection.id)).members.map((m) => m.recordId).sort(), marks.map((m) => m.id).sort());
  await until(() => barText().startsWith("Label “Advent” deleted."));
  assert.match(barText(), /Its saved passages stay in the collections that used it\./);
  click(document.querySelector(".desk-undo__undo"));
  await until(async () => (await reread(collection.id)).members[0]?.type === "rule");
  await until(async () => (await reread(label.id))?.kind === "label");
});

test("No deletes the label and leaves the rule; Cancel and Escape change nothing and go back to Delete…", async () => {
  const { label, collection } = await openPage();
  click(btn(await askDelete("Advent"), "Cancel"));
  assert.equal(ask() === null, true);
  assert.equal(focused(command("Delete…")), true);
  assert.equal((await reread(label.id)).kind, "label");
  click(command("Delete…"));
  key(btn(await until(ask), "Cancel"), "Escape");
  assert.equal(ask() === null, true);
  assert.deepEqual(chosen(), ["Advent"], "Escape in the question only cancels it");
  click(command("Delete…"));
  click(btn(await until(ask), "No, just delete the label"));
  await until(async () => (await reread(label.id))?.kind !== "label");
  assert.equal((await reread(collection.id)).members[0].type, "rule");
});

test("several labels go in one step, and one undo brings them all back", async () => {
  const { label } = await openPage({ withRule: false });
  const [hope] = await add("Hope", "Lent");
  const box = await askDelete("Advent", "Hope");
  assert.match(box.querySelector("p").textContent, /^Delete the 2 labels\? They come off 3 saved passages/);
  click(btn(box, "Delete"));
  await until(() => names().length === 1);
  assert.deepEqual(names(), ["Lent"]);
  assert.equal(barText(), "2 labels deleted. They were on 3 items.");
  click(document.querySelector(".desk-undo__undo"));
  await until(() => names().length === 3);
  assert.equal((await reread(label.id)).kind, "label");
  assert.equal((await reread(hope.id)).kind, "label");
});

test("the Delete key asks Delete… of the label it is on", async () => {
  await openPage({ withRule: false });
  click(rowOf("Advent"));
  key(rowOf("Advent"), "Delete");
  assert.match((await until(ask)).textContent, /Delete the label “Advent”\?/);
});

test("a change elsewhere is drawn, focus kept on its row; one that changes no row draws nothing; and one heard while Delete… asks waits", async () => {
  await openPage({ withRule: false });
  click(rowOf("Advent"));
  rowOf("Advent").focus();
  await add("Lent");
  assert.equal(focused(rowOf("Advent")), true);
  assert.deepEqual(chosen(), ["Advent"]);
  const row = rowOf("Advent");
  await store.commit({ put: [make("note", { bookKey: "luke", chapter: 2, verse: 1, body: "x", marker: "note" })], remove: [] }, { record: false });
  await settle(40);
  assert.equal(rowOf("Advent") === row, true, "a note redraws no row");

  click(command("Delete…"));
  const box = await until(ask);
  await store.commit({ put: [make("label", { name: "Mercy" })], remove: [] }, { record: false });
  await settle(40);
  assert.equal(ask() === box, true, "the question stands");
  assert.equal(names().includes("Mercy"), false);
  click(btn(box, "Cancel"));
  await until(() => names().includes("Mercy"));
});

test("a browser that keeps no Notebook says so, with nothing to press", () => {
  pane?.destroy();
  pane = createLabelsPane({ store: null, ctx });
  assert.match(pane.el.textContent, /isn’t letting the site keep a Notebook/);
  assert.equal(pane.el.querySelectorAll("button").length, 0);
  pane.destroy();
});
