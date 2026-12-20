// Study's lists of sheets and of collections choose rows, then act
// (Featherboa's Phase 11e; SITE-FEATHERBOA.md, "Select, then act"; NB-11),
// driven in a browser DOM over the real notebook store on fake-indexeddb. A
// press chooses a row, and Enter, a double-click, or Open opens it (E286);
// Ctrl (⌘), Shift, Space, Ctrl+A, and Escape choose; while rows are chosen
// the head row's own buttons give their place to "N chosen," the commands,
// and Clear, and a command that can't act says why; Duplicate opens the copy; Delete… asks above the rows, then
// deletes every row chosen in one change, which one Undo brings back, and a
// write that fails keeps the question. The rules are desk-list-choice.mjs's
// (desk-list-choice.test.js), the press and the keys choose-rows.js's.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createCollection } from "../src/lib/desk-collections.mjs";
import { TRASH_DAYS } from "../src/lib/desk-records.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";
import { planSave } from "../src/lib/desk-store-core.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
// An open channel keeps node alive; the store here is never closed.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};

const { mySheetsList } = await import("../src/scripts/desk/sheets/my-sheets.js");
const { createCollectionPane } = await import("../src/scripts/desk/collections/collection-pane.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory } = await import("../src/scripts/desk/history.js");
const { initUndo } = await import("../src/scripts/desk/undo-bar.js");
const { closePickWindow } = await import("../src/scripts/desk/pick-window.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const store = await openStore({ ctx });
createHistory({ store, ctx });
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
  closePickWindow("page");
  for (const p of live.splice(0)) p.destroy();
  for (const old of document.querySelectorAll("[data-test-root]")) old.remove();
  for (const r of await store.all()) await store.remove(r.id).catch(() => {});
}

const words = [makeModule("text", { html: "<p>Words</p>" })];
async function keepSheet(title, modified, extra = {}) {
  const s = { ...createSheet({ title, modules: words }, opCtx()), modified, ...extra };
  await store.save(s);
  return s;
}
const keepTemplate = (title) => keepSheet(title, "2026-10-01T12:00:00.000Z", { isTemplate: true });
async function keepCollection(name, modified) {
  const c = { ...createCollection({ name }, opCtx()), modified };
  await store.change(async () => planSave(c));
  return c;
}
const liveSheets = async () => (await store.all()).filter((r) => r.kind === "sheet").map((r) => r.title).sort();

/**
 * Study's list of sheets as a Sheets pane draws it (sheet-editor.js's
 * `showList`): the reader's sheets and own templates, read from the store as
 * it stands, with the host's calls recorded. `store` may stand in for the real one.
 */
async function sheetsList({ store: s = store } = {}) {
  const all = (await store.all()).filter((r) => r.kind === "sheet");
  const content = document.createElement("div");
  content.dataset.testRoot = "sheets";
  const said = [];
  const opened = [];
  const shown = [];
  const host = {
    store: s,
    opCtx,
    idSuffix: "lc",
    say: (t) => said.push(t),
    content,
    openSheet: async (id) => {
      opened.push(id);
    },
    startFrom: () => {},
    showList: async (options) => {
      shown.push(options);
    },
    onTour: null,
  };
  const { list, chooser } = mySheetsList(host, { sheets: all.filter((r) => r.isTemplate !== true), mine: all.filter((r) => r.isTemplate === true) });
  content.append(list);
  document.body.append(content);
  return { content, chooser, said, opened, shown };
}

let serial = 0;
/** Study's Collections pane on its list, as All collections shows it. */
async function collectionsPane() {
  const paneId = `lc${++serial}`;
  const field = { value: null };
  const pane = createCollectionPane({
    store,
    ctx,
    paneId,
    getCollection: () => field.value,
    setCollection: (id) => (field.value = id),
    chapterText: async () => null,
    passageText: async () => "",
    parse: () => null,
  });
  pane.el.dataset.testRoot = paneId;
  document.body.append(pane.el);
  live.push(pane);
  await until(() => pane.el.querySelector(".desk-sheet__list-title")?.textContent === "Collections", 3000, "the list");
  return { root: pane.el, field, paneId };
}

const rows = (root) => [...root.querySelectorAll('[role="listbox"] [role="option"]')];
const nameOf = (row) => row.querySelector(".desk-lists__name").textContent;
const rowNamed = (root, name) => rows(root).find((r) => nameOf(r) === name);
const chosenNames = (root) => rows(root).filter((r) => r.getAttribute("aria-selected") === "true").map(nameOf);
const bar = (root) => root.querySelector(".desk-choice");
const acts = (root) => root.querySelector(".desk-sheet__list-acts");
const byText = (root, sel, text) => [...root.querySelectorAll(sel)].find((el) => el.textContent.trim() === text);
const click = (el, init = {}) => el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }));
const key = (el, k, init = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init }));
const dblclick = (el, init = {}) => el.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true, button: 0, ...init }));
const focused = (el) => document.activeElement === el;
/** A button's level in the kit, by its class. */
const levelOf = (b) => ["filled", "tinted", "plain", "danger-tinted", "danger"].find((l) => b.classList.contains(`kit-btn--${l}`));
/** The bar's buttons, each with its level: Open the one filled, Delete… red, the rest tinted (BVJ, 2026-12-08). */
const barLevels = (root) => [...bar(root).querySelectorAll("button")].map((b) => [b.textContent, levelOf(b)]);

/* ── The list of sheets ──────────────────────────────────────────── */

test("a press chooses a sheet; Enter, a double-click, or Open opens one; Ctrl, Shift, Space, and Ctrl+A choose more, and Escape clears (E286)", async () => {
  await clearAll();
  const a = await keepSheet("Alpha", "2026-11-03T12:00:00.000Z");
  const b = await keepSheet("Beta", "2026-11-02T12:00:00.000Z");
  await keepSheet("Gamma", "2026-11-01T12:00:00.000Z");
  const { content, opened } = await sheetsList();
  assert.deepEqual(rows(content).map(nameOf), ["Alpha", "Beta", "Gamma"], "newest change first");
  const box = content.querySelector('[role="listbox"]');
  assert.equal(box.getAttribute("aria-multiselectable"), "true");
  assert.equal(box.getAttribute("aria-labelledby"), content.querySelector("h3").id, "named by the list's heading");
  assert.deepEqual(rows(content).map((r) => r.tabIndex), [0, -1, -1], "one row takes Tab");
  click(rowNamed(content, "Alpha"));
  assert.deepEqual(opened, [], "a press opens nothing");
  assert.deepEqual(chosenNames(content), ["Alpha"], "it chooses the row");
  assert.equal(bar(content).querySelector(".desk-choice__adds").hidden, false, "and says Ctrl or Shift adds more");
  click(byText(bar(content), "button", "Open"));
  assert.deepEqual(opened, [a.id], "Open opens the one chosen");
  key(rowNamed(content, "Beta"), "Enter");
  assert.deepEqual(opened, [a.id, b.id], "so does Enter");
  click(rowNamed(content, "Gamma"));
  dblclick(rowNamed(content, "Gamma"));
  assert.equal(opened.length, 3, "and a double-click");
  click(rowNamed(content, "Alpha"));
  assert.deepEqual(chosenNames(content), ["Alpha"], "a press chooses the row alone");
  click(rowNamed(content, "Beta"), { ctrlKey: true });
  const open = byText(bar(content), "button", "Open");
  assert.equal(open.getAttribute("aria-disabled"), "true", "two chosen: Open is unavailable");
  click(open);
  assert.equal(opened.length, 3, "and opens nothing");
  click(rowNamed(content, "Alpha"));
  assert.deepEqual(chosenNames(content), ["Alpha"]);
  click(rowNamed(content, "Gamma"), { shiftKey: true });
  assert.deepEqual(chosenNames(content), ["Alpha", "Beta", "Gamma"], "Shift reaches from the row last chosen");
  key(rowNamed(content, "Beta"), " ");
  assert.deepEqual(chosenNames(content), ["Alpha", "Gamma"], "Space takes one away");
  key(rowNamed(content, "Gamma"), "Escape");
  assert.deepEqual(chosenNames(content), []);
  key(rowNamed(content, "Gamma"), "a", { ctrlKey: true });
  assert.deepEqual(chosenNames(content), ["Alpha", "Beta", "Gamma"], "Ctrl+A");
  assert.equal(opened.length, 3, "no press that chose opened anything");
  key(rowNamed(content, "Alpha"), "ArrowDown");
  assert.ok(focused(rowNamed(content, "Beta")), "the arrows move focus");
  assert.deepEqual(rows(content).map((r) => r.tabIndex), [-1, 0, -1], "and the Tab stop with it");
  key(rowNamed(content, "Beta"), "End");
  assert.ok(focused(rowNamed(content, "Gamma")));
});

test("while rows are chosen the head row holds the count, the commands, Choose all, and Clear, and a command that can't act says why", async () => {
  await clearAll();
  await keepSheet("Alpha", "2026-11-03T12:00:00.000Z");
  await keepTemplate("Lectio");
  const { content, opened } = await sheetsList();
  const head = content.querySelector(".desk-lists__head");
  assert.equal(bar(content).hidden, true, "nothing chosen: no bar");
  assert.equal(acts(content).hidden, false);
  // The reader's templates are a group of the one list.
  const group = content.querySelector('[role="listbox"] [role="group"]');
  assert.equal(document.getElementById(group.getAttribute("aria-labelledby")).textContent, "Your templates");
  click(rowNamed(content, "Alpha"), { ctrlKey: true });
  // One row chosen: the words that say more can be, for the eye alone (Q437).
  const adds = bar(content).querySelector(".desk-choice__adds");
  assert.equal(adds.hidden, false);
  assert.equal(adds.textContent, "· Ctrl or Shift adds more");
  assert.equal(adds.getAttribute("aria-hidden"), "true");
  assert.equal(byText(bar(content), "button", "Choose all").hidden, false);
  click(rowNamed(content, "Lectio"), { ctrlKey: true });
  assert.equal(adds.hidden, true, "gone once two are");
  assert.equal(byText(bar(content), "button", "Choose all").hidden, true, "every row is chosen");
  assert.equal(acts(content).hidden, true, "the head row's own buttons give their place");
  assert.equal(bar(content).hidden, false);
  assert.equal(bar(content).querySelector(".desk-choice__count").textContent, "2 chosen");
  const said = head.querySelector('[aria-live="polite"]');
  assert.equal(said.textContent, "2 chosen", "said as it changes");
  assert.deepEqual([...bar(content).querySelectorAll("button")].map((b) => b.textContent), ["Open", "Duplicate", "Add to collection…", "Delete…", "Choose all", "Clear"]);
  assert.deepEqual(
    barLevels(content),
    [["Open", "filled"], ["Duplicate", "tinted"], ["Add to collection…", "tinted"], ["Delete…", "danger-tinted"], ["Choose all", "tinted"], ["Clear", "tinted"]],
    "Open is the primary and the rest secondary, Delete… in the kit's red words",
  );
  const filled = [...content.querySelectorAll(".kit-btn--filled, .desk-sheet__btn--primary")].filter((b) => !b.closest("[hidden]"));
  assert.deepEqual(filled.map((b) => b.textContent), ["Open"], "the one filled button in view: New sheet… is put away");
  const reason = (b) => document.getElementById(b.getAttribute("aria-describedby"))?.textContent;
  const dup = byText(bar(content), "button", "Duplicate");
  assert.equal(dup.getAttribute("aria-disabled"), "true", "reachable, and unavailable");
  assert.equal(reason(dup), "Duplicate works on one at a time.");
  assert.equal(reason(byText(bar(content), "button", "Open")), "Open works on one at a time.");
  const collect = byText(bar(content), "button", "Add to collection…");
  assert.equal(reason(collect), "A template can’t go in a collection. Choose only sheets.");
  assert.equal(byText(bar(content), "button", "Delete…").hasAttribute("aria-disabled"), false);
  // Pressed, an unavailable command says why and does nothing.
  click(dup);
  assert.equal(said.textContent, "Duplicate works on one at a time.");
  assert.deepEqual(await liveSheets(), ["Alpha", "Lectio"], "nothing copied");
  // Clear: nothing chosen, the head row's own buttons back, focus on the row the keyboard was on.
  click(byText(bar(content), "button", "Clear"));
  assert.deepEqual(chosenNames(content), []);
  assert.equal(bar(content).hidden, true);
  assert.equal(acts(content).hidden, false);
  assert.ok(focused(rowNamed(content, "Lectio")));
  // Choose all: every row, and focus on the row the keyboard was on, since the button goes.
  click(rowNamed(content, "Lectio"), { ctrlKey: true });
  click(byText(bar(content), "button", "Choose all"));
  assert.deepEqual(chosenNames(content), ["Alpha", "Lectio"]);
  assert.equal(bar(content).querySelector(".desk-choice__count").textContent, "2 chosen");
  assert.ok(focused(rowNamed(content, "Lectio")));
  assert.deepEqual(opened, []);
});

test("Duplicate copies the one sheet chosen and opens the copy, unavailable while it writes", async () => {
  await clearAll();
  const s = await keepSheet("Psalm study", "2026-11-03T12:00:00.000Z");
  const { content, opened, said } = await sheetsList();
  click(rowNamed(content, "Psalm study"), { ctrlKey: true });
  const dup = byText(bar(content), "button", "Duplicate");
  click(dup);
  assert.equal(dup.getAttribute("aria-disabled"), "true", "busy, keeping focus (NB8-8)");
  await until(() => opened.length === 1, 3000, "the copy opened");
  const copy = (await store.all()).find((r) => r.kind === "sheet" && r.id !== s.id);
  assert.equal(copy.title, "Psalm study (copy)");
  assert.deepEqual(opened, [copy.id]);
  assert.ok(said.includes("Duplicated Psalm study."));
  await until(() => !dup.hasAttribute("aria-disabled"), 3000, "Duplicate free again");
});

test("“Ctrl or Shift adds more” shows where it adds no line to the row, and gives way where it would (Q437)", async () => {
  await clearAll();
  await keepSheet("Alpha", "2026-11-03T12:00:00.000Z");
  await keepSheet("Beta", "2026-11-02T12:00:00.000Z");
  const PLAIN = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetHeight");
  let narrow = true;
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
    configurable: true,
    get() {
      const words = this.classList.contains("desk-choice") ? this.querySelector(".desk-choice__adds") : null;
      return words && !words.hidden && narrow ? 80 : 36;
    },
  });
  try {
    const { content } = await sheetsList();
    const adds = () => bar(content).querySelector(".desk-choice__adds").hidden;
    click(rowNamed(content, "Alpha"), { ctrlKey: true });
    assert.equal(adds(), true, "a second line for them: they give way");
    click(rowNamed(content, "Alpha"), { ctrlKey: true });
    narrow = false;
    click(rowNamed(content, "Alpha"), { ctrlKey: true });
    assert.equal(adds(), false, "no line more: they show");
  } finally {
    if (PLAIN) Object.defineProperty(HTMLElement.prototype, "offsetHeight", PLAIN);
    else delete HTMLElement.prototype.offsetHeight;
  }
});

test("Add to collection… opens the pick window over every sheet chosen, and a pick adds them all", async () => {
  await clearAll();
  const a = await keepSheet("Alpha", "2026-11-03T12:00:00.000Z");
  const b = await keepSheet("Beta", "2026-11-02T12:00:00.000Z");
  const lent = await keepCollection("Lent", "2026-11-01T12:00:00.000Z");
  const { content, opened } = await sheetsList();
  click(rowNamed(content, "Alpha"), { ctrlKey: true });
  click(rowNamed(content, "Beta"), { ctrlKey: true });
  const collect = byText(bar(content), "button", "Add to collection…");
  assert.equal(collect.getAttribute("aria-haspopup"), "dialog");
  click(collect);
  await until(() => document.querySelector(".desk-pick"), 3000, "the pick window");
  const win = document.querySelector(".desk-pick");
  assert.match(win.textContent, /Choose the collection for these 2\./);
  win.querySelector(`.desk-pick__row[data-pick="${lent.id}"]`).click();
  await until(async () => (await store.get(lent.id)).members.length === 2, 3000, "both added");
  assert.deepEqual((await store.get(lent.id)).members.map((m) => m.recordId).sort(), [a.id, b.id].sort());
  assert.equal(document.querySelector(".desk-undo__text").textContent, "2 added to Lent.");
  assert.deepEqual(opened, [], "no sheet opened");
});

test("Delete… asks just above the first row chosen, Cancel first; Delete takes every row chosen to the Trash in one change, which one Undo brings back", async () => {
  await clearAll();
  await keepSheet("Alpha", "2026-11-03T12:00:00.000Z");
  await keepSheet("Beta", "2026-11-02T12:00:00.000Z");
  const gamma = await keepSheet("Gamma", "2026-11-01T12:00:00.000Z");
  const { content, shown } = await sheetsList();
  click(rowNamed(content, "Alpha"), { ctrlKey: true });
  click(rowNamed(content, "Beta"), { ctrlKey: true });
  const del = byText(bar(content), "button", "Delete…");
  click(del);
  const ask = content.querySelector(".desk-lists__ask");
  assert.equal(ask.hidden, false);
  assert.ok(ask.nextElementSibling === rowNamed(content, "Alpha"), "right above the first row chosen (E275)");
  assert.equal(ask.querySelector(".desk-ask__text").textContent, `Delete the 2 sheets? They wait in the Trash for ${TRASH_DAYS} days.`);
  const cancel = byText(ask, "button", "Cancel");
  assert.ok(focused(cancel), "Cancel first, under the reader's hand");
  click(cancel);
  assert.equal(ask.hidden, true);
  assert.equal(ask.childElementCount, 0);
  assert.ok(focused(del), "back on Delete…");
  assert.deepEqual(chosenNames(content), ["Alpha", "Beta"], "the choice stays");
  click(del);
  click(byText(ask, "button", "Delete"));
  await until(() => shown.length === 1, 3000, "the list drawn again");
  assert.deepEqual(shown, [{ focus: `open-${gamma.id}` }], "focus to the next row left");
  assert.deepEqual(await liveSheets(), ["Gamma"]);
  assert.equal(document.querySelector(".desk-undo__text").textContent, "2 sheets deleted.");
  click(document.querySelector(".desk-undo__undo"));
  await until(async () => (await liveSheets()).length === 3, 3000, "both back, from one change");
  assert.deepEqual(await liveSheets(), ["Alpha", "Beta", "Gamma"]);
});

test("the Delete key, or Backspace, asks Delete… of what is chosen, a row alone chosen first, opening nothing (E275)", async () => {
  await clearAll();
  await keepSheet("Alpha", "2026-11-03T12:00:00.000Z");
  await keepSheet("Beta", "2026-11-02T12:00:00.000Z");
  const { content, opened } = await sheetsList();
  const beta = rowNamed(content, "Beta");
  beta.focus();
  key(beta, "Delete");
  assert.deepEqual(chosenNames(content), ["Beta"], "the row with focus is chosen");
  assert.deepEqual(opened, [], "and nothing opens");
  const ask = content.querySelector(".desk-lists__ask");
  assert.equal(ask.hidden, false);
  assert.equal(ask.nextElementSibling, beta, "asked just above it");
  assert.equal(ask.querySelector(".desk-ask__text").textContent, `Delete the sheet “Beta”? It waits in the Trash for ${TRASH_DAYS} days.`);
  assert.ok(focused(byText(ask, "button", "Cancel")));
  key(document.activeElement, "Escape");
  assert.equal(ask.hidden, true, "Escape cancels");
  assert.ok(focused(beta), "back on the row the key was pressed on");
  // Held with Ctrl, the key is something else's.
  key(beta, "Delete", { ctrlKey: true });
  assert.equal(ask.hidden, true);
  // With a row chosen, Backspace on another asks of the one chosen.
  const alpha = rowNamed(content, "Alpha");
  alpha.focus();
  key(alpha, "Backspace");
  assert.deepEqual(chosenNames(content), ["Beta"]);
  assert.equal(ask.hidden, false);
  assert.equal(ask.nextElementSibling, beta);
  click(byText(ask, "button", "Cancel"));
});

test("a delete whose write fails keeps the question, says so, and deletes nothing", async () => {
  await clearAll();
  await keepSheet("Psalm study", "2026-11-03T12:00:00.000Z");
  const failing = {
    ...store,
    change: async () => {
      throw new Error("QuotaExceededError");
    },
  };
  const { content, shown } = await sheetsList({ store: failing });
  click(rowNamed(content, "Psalm study"), { ctrlKey: true });
  click(byText(bar(content), "button", "Delete…"));
  const ask = content.querySelector(".desk-lists__ask");
  assert.equal(ask.querySelector(".desk-ask__text").textContent, `Delete the sheet “Psalm study”? It waits in the Trash for ${TRASH_DAYS} days.`);
  const yes = byText(ask, "button", "Delete");
  const error = console.error;
  console.error = () => {};
  try {
    click(yes);
    await settle();
  } finally {
    console.error = error;
  }
  const failure = ask.querySelector(".desk-ask__error");
  assert.equal(failure.hidden, false);
  assert.equal(failure.getAttribute("role"), "alert");
  assert.equal(failure.textContent, "That couldn’t be saved in this browser, so nothing was deleted. Try again.");
  assert.equal(ask.hidden, false, "the question stays");
  assert.ok(focused(yes), "on Delete, to ask again");
  assert.equal(yes.hasAttribute("aria-disabled"), false);
  assert.deepEqual(shown, [], "the list isn't drawn again");
  assert.deepEqual(await liveSheets(), ["Psalm study"]);
});

test("choosing a row puts the open template chooser away, and New sheet… asked for while rows are chosen clears them", async () => {
  await clearAll();
  await keepSheet("Alpha", "2026-11-03T12:00:00.000Z");
  const { content, chooser } = await sheetsList();
  const fresh = byText(content, "button", "New sheet…");
  click(fresh);
  assert.equal(chooser.hidden, false);
  assert.equal(fresh.textContent, "Cancel");
  click(rowNamed(content, "Alpha"), { ctrlKey: true });
  assert.equal(chooser.hidden, true, "put away");
  assert.equal(fresh.textContent, "New sheet…", "its opener says so");
  assert.equal(fresh.getAttribute("aria-expanded"), "false");
  // Study's "New sheet…" from elsewhere (the editor's newSheet toggles the chooser).
  chooser.toggle();
  assert.deepEqual(chosenNames(content), [], "the choice went");
  assert.equal(acts(content).hidden, false, "the button is back");
  assert.equal(chooser.hidden, false, "its templates open");
});

/* ── The list of collections ─────────────────────────────────────── */

test("collections: a press chooses and Open opens; the choice outlives a redraw, and a collection opened and left starts the list with none", async () => {
  await clearAll();
  const lent = await keepCollection("Lent", "2026-11-02T12:00:00.000Z");
  await keepCollection("Advent", "2026-11-03T12:00:00.000Z");
  const { root, field, paneId } = await collectionsPane();
  await until(() => rows(root).length === 2, 3000, "the rows");
  assert.deepEqual(rows(root).map(nameOf), ["Advent", "Lent"]);
  click(rowNamed(root, "Lent"), { ctrlKey: true });
  assert.equal(field.value, null, "nothing opened");
  assert.deepEqual(chosenNames(root), ["Lent"]);
  // Any change to the notebook draws the pane again (decision 31): what is chosen stays.
  await keepCollection("Pentecost", "2026-11-04T12:00:00.000Z");
  await until(() => rows(root).length === 3, 3000, "the list drawn again");
  assert.deepEqual(chosenNames(root), ["Lent"]);
  assert.equal(bar(root).hidden, false);
  assert.equal(bar(root).querySelector(".desk-choice__count").textContent, "1 chosen");
  assert.deepEqual(barLevels(root), [["Open", "filled"], ["Delete…", "danger-tinted"], ["Choose all", "tinted"], ["Clear", "tinted"]], "Open is the primary, the rest secondary");
  // A press chooses it alone, and Open opens it; back on the list, nothing is chosen.
  click(rowNamed(root, "Lent"));
  assert.equal(field.value, null, "a press opens nothing");
  assert.deepEqual(chosenNames(root), ["Lent"]);
  click(byText(bar(root), "button", "Open"));
  await until(() => field.value === lent.id, 3000, "the collection");
  // "‹ All collections."
  const back = () => root.querySelector(`[data-focus-key="back--${paneId}"]`);
  await until(back, 3000, "its way back");
  click(back());
  await until(() => rows(root).length === 3, 3000, "the list again");
  assert.deepEqual(chosenNames(root), []);
  assert.equal(bar(root).hidden, true);
});

test("collections: Delete… deletes every collection chosen in one change, focus going to the row left, and one Undo brings them back", async () => {
  await clearAll();
  await keepCollection("Advent", "2026-11-03T12:00:00.000Z");
  await keepCollection("Lent", "2026-11-02T12:00:00.000Z");
  const easter = await keepCollection("Easter", "2026-11-01T12:00:00.000Z");
  const { root, paneId } = await collectionsPane();
  await until(() => rows(root).length === 3, 3000, "the rows");
  click(rowNamed(root, "Advent"), { ctrlKey: true });
  click(rowNamed(root, "Lent"), { ctrlKey: true });
  click(byText(bar(root), "button", "Delete…"));
  const ask = root.querySelector(".desk-lists__ask");
  assert.equal(ask.querySelector(".desk-ask__text").textContent, `Delete the 2 collections? They wait in the Trash for ${TRASH_DAYS} days.`);
  assert.equal(ask.nextElementSibling, rowNamed(root, "Advent"), "just above the first row chosen (E275)");
  click(byText(ask, "button", "Delete"));
  await until(() => rows(root).length === 1, 3000, "the two gone");
  await until(() => document.activeElement?.dataset?.focusKey === `open-${easter.id}--${paneId}`, 3000, "focus on the row left");
  assert.equal(document.querySelector(".desk-undo__text").textContent, "2 collections deleted.");
  assert.deepEqual(chosenNames(root), []);
  click(document.querySelector(".desk-undo__undo"));
  await until(() => rows(root).length === 3, 3000, "both back");
});

test("collections: the Delete key asks Delete… just above the row it was pressed on (E275)", async () => {
  await clearAll();
  await keepCollection("Advent", "2026-11-03T12:00:00.000Z");
  await keepCollection("Lent", "2026-11-02T12:00:00.000Z");
  const { root, field } = await collectionsPane();
  await until(() => rows(root).length === 2, 3000, "the rows");
  const lent = rowNamed(root, "Lent");
  lent.focus();
  key(lent, "Delete");
  assert.equal(field.value, null, "nothing opened");
  assert.deepEqual(chosenNames(root), ["Lent"]);
  const ask = root.querySelector(".desk-lists__ask");
  assert.equal(ask.nextElementSibling, lent);
  assert.equal(ask.querySelector(".desk-ask__text").textContent, `Delete the collection “Lent”? It waits in the Trash for ${TRASH_DAYS} days.`);
  click(byText(ask, "button", "Cancel"));
  assert.ok(focused(lent), "back on the row");
});

test("collections: choosing puts the open New collection form away with its words, and New collection… asked for while rows are chosen clears them", async () => {
  await clearAll();
  await keepCollection("Lent", "2026-11-02T12:00:00.000Z");
  const { root, paneId } = await collectionsPane();
  await until(() => rows(root).length === 1, 3000, "the row");
  click(byText(root, "button", "New collection…"));
  const form = () => root.querySelector(".collection-page__new");
  const name = () => form().querySelector(`[data-focus-key="new-name--${paneId}"]`);
  name().value = "Holy Week";
  name().dispatchEvent(new Event("input", { bubbles: true }));
  click(rowNamed(root, "Lent"), { ctrlKey: true });
  assert.equal(form().hidden, true, "put away");
  assert.equal(acts(root).hidden, true);
  // Study's "New collection…" for this pane (the sidebar's New…, the title row's menu).
  document.dispatchEvent(new CustomEvent("desk:collection-new", { detail: { paneId } }));
  await until(() => form() && !form().hidden, 3000, "the form again");
  assert.deepEqual(chosenNames(root), [], "the choice went");
  assert.equal(acts(root).hidden, false);
  assert.equal(name().value, "Holy Week", "the words kept");
  assert.ok(focused(name()), "focus in Name");
});
