// Study's Collections pane (STUDY-DESK.md, D13, "A Collections pane on /desk",
// decisions 26 to 36; step 4 of its order of work), driven in a browser DOM:
// the list and one collection in a pane, the layout field it keeps, two panes
// at once, references that move the LIT pane, a sheet shown in a Sheets pane,
// the command row's "New collection…", the actions with Print… and what it
// prints (Phase 11e, Q354), and the one line a browser keeping no notebook
// gets. Over the real store on
// fake-indexeddb, with the readers faked.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createCollection, itemMember, passageMember, planAddPassage } from "../src/lib/desk-collections.mjs";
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
  for (const old of document.querySelectorAll("[data-test-root], .desk-pick")) old.remove();
  for (const r of await store.all()) await store.remove(r.id).catch(() => {});
}

async function keep(record) {
  await store.change(async () => planSave(record));
  return record;
}
const keepCollection = (name, members = []) => keep(createCollection({ name, members }, opCtx()));
const john316 = () => passageMember({ bookKey: "john", chapter: 3, verse: 16, endVerse: 16 });

/**
 * A pane as desk-panes.js mounts one: `field` is the layout's collection for
 * it, and `asked` records every showPassage and showSheet the pane makes.
 */
function pane(paneId, { shows = null, store: s = store, sheetWay = { changed: true } } = {}) {
  const field = { value: shows };
  const asked = [];
  const p = createCollectionPane({
    store: s,
    ctx,
    paneId,
    getCollection: () => field.value,
    setCollection: (id) => (field.value = id),
    showPassage: (passage, options) => asked.push(["passage", passage, options]),
    showSheet: (id, keepId) => {
      asked.push(["sheet", id, keepId]);
      return { undoLayout() { asked.push(["undo layout"]); }, ...sheetWay };
    },
    chapterText: async () => null,
    passageText: async () => "For God so loved the world.",
    parse: () => null,
  });
  p.el.dataset.testRoot = paneId;
  document.body.append(p.el);
  live.push(p);
  return { ...p, field, asked };
}

const title = (p) => p.el.querySelector(".desk-sheet__list-title")?.textContent;
const byText = (root, sel, text) => [...root.querySelectorAll(sel)].find((el) => el.textContent.trim() === text);
// More's menu (E309) holds Rename…, Print…, and Delete: open it in `root` and
// return the line named `words`, or undefined where it has none.
const moreLine = (root, words) => {
  root.querySelector(".collection-page__more").click();
  return byText(document, "[role=menuitem]", words);
};
const click = (el, init = {}) => {
  const e = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init });
  el.dispatchEvent(e);
  return e;
};
const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";

test("a browser keeping no notebook gets one line, as the Sheets pane does", () => {
  const p = createCollectionPane({ store: null, ctx, paneId: "p9", getCollection: () => null, setCollection: () => {} });
  assert.match(p.el.textContent, /collections can’t be saved here/);
  assert.equal(p.el.querySelector("button"), null);
});

test("the pane opens on the list; a row opens its collection and keeps it in the layout; ‹ All collections goes back to that row", async () => {
  await clearAll();
  const c = await keepCollection("Advent series", [john316()]);
  const p = pane("p2");
  await until(() => title(p) === "Collections", 3000, "the list");
  assert.equal(p.el.querySelector(".desk-sheet__list-title").tagName, "H3", "a pane's title is under its bar's");
  // A row is an option of the list: a press chooses it, and Enter opens it (NB-11, E286).
  const row = p.el.querySelector('[role="listbox"] [role="option"]');
  click(row);
  row.dispatchEvent(new row.ownerDocument.defaultView.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
  await until(() => title(p) === "Advent series", 3000, "the collection");
  assert.equal(p.field.value, c.id, "kept on the pane in the layout (decision 26)");
  assert.equal(document.activeElement, p.el.querySelector(".desk-sheet__list-title"), "focus is on its title");
  const back = byText(p.el, "button", "All collections");
  assert.ok(back.closest(".desk-sheet__top"), "in the Sheets pane's top row");
  click(back);
  await until(() => title(p) === "Collections", 3000, "the list again");
  assert.equal(p.field.value, null);
  assert.equal(document.activeElement?.dataset.focusKey, `open-${c.id}--p2`, "back on the row it came from");
});

test("E186: the list's New collection… sits beside its title, as the Sheets list's New sheet… does, with or without collections (CT-03)", async () => {
  await clearAll();
  const p = pane("p2");
  await until(() => title(p) === "Collections", 3000, "the empty list");
  const head = () => p.el.querySelector(".desk-sheet__list-head");
  // What the row shows: the choice's bar waits there, hidden, and its live
  // region, empty, until rows are chosen (NB-11).
  const words = () => [...head().children].filter((n) => !n.hidden && !n.classList.contains("sr-only")).map((n) => n.textContent.trim());
  assert.deepEqual(words(), ["Collections", "New collection…"], "one row, the ellipsis since Phase 11e (CT-03)");
  assert.ok(head().querySelector("button").classList.contains("desk-sheet__btn--primary"));
  assert.equal(p.el.firstElementChild, head(), "the row comes first");
  const form = head().nextElementSibling;
  assert.ok(form.classList.contains("collection-page__new") && form.hidden, "its form, shut, under the row (E190)");
  assert.equal(form.nextElementSibling.className, "desk-np__intro", "the intro under it");
  assert.equal(p.el.querySelector(".collection-page__actions"), null, "no second row of its own");
  await keepCollection("Advent series", [john316()]);
  await until(() => p.el.querySelector('[role="option"]'), 3000, "the row");
  assert.deepEqual(words(), ["Collections", "New collection…"]);
  const ask = head().nextElementSibling.nextElementSibling;
  assert.ok(ask.classList.contains("desk-lists__ask") && ask.hidden, "Delete…'s place, empty, above the rows (NB-11)");
  assert.equal(ask.nextElementSibling.getAttribute("role"), "listbox", "the rows under it");
});

test("E190: the pane's New collection… opens its form under the title row, as a Sheets pane's New sheet… opens its templates; Create shows the new one here", async () => {
  await clearAll();
  const p = pane("p2");
  await until(() => title(p) === "Collections", 3000, "the list");
  const fresh = byText(p.el, "button", "New collection…");
  click(fresh);
  const form = p.el.querySelector(".collection-page__new");
  assert.equal(document.querySelector(".desk-pick"), null, "no window");
  assert.equal(form.hidden, false);
  assert.equal(form.previousElementSibling, p.el.querySelector(".desk-sheet__list-head"));
  assert.equal(form.id, "collectionNew-p2", "its ids carry the pane's");
  assert.equal(fresh.getAttribute("aria-controls"), form.id);
  assert.equal(fresh.textContent, "Cancel");
  assert.equal(fresh.getAttribute("aria-expanded"), "true");
  const name = form.querySelector('[data-focus-key="new-name--p2"]');
  assert.equal(document.activeElement, name, "focus in Name");
  name.value = "Advent series";
  name.dispatchEvent(new Event("input", { bubbles: true }));
  click(byText(form, "button", "Create"));
  await until(() => title(p) === "Advent series", 3000, "the new collection in the pane");
  const made = (await store.all()).find((r) => r.kind === "collection");
  assert.equal(p.field.value, made.id, "kept in the layout");
  assert.match(barText(), /^Advent series made\./);
  click(byText(p.el, "button", "All collections"));
  await until(() => title(p) === "Collections", 3000, "the list again");
  assert.equal(p.el.querySelector(".collection-page__new").hidden, true, "shut again");
  assert.equal(byText(p.el, "button", "New collection…").classList.contains("desk-sheet__btn--primary"), true);
});

test("a reload shows the collection the layout kept", async () => {
  await clearAll();
  const c = await keepCollection("Lent", [john316()]);
  const p = pane("p3", { shows: c.id });
  await until(() => title(p) === "Lent", 3000, "the kept collection");
});

test("the place's actions have Print… and no Open on its own page (11d, 11e), and its members lie on the pane", async () => {
  await clearAll();
  const c = await keepCollection("Advent series", [john316()]);
  const p = pane("p2", { shows: c.id });
  await until(() => title(p) === "Advent series");
  const actions = p.el.querySelector(".collection-page__actions");
  const words = [...actions.children].map((b) => b.getAttribute("aria-label") ?? b.childNodes[0].textContent.trim());
  assert.deepEqual(words, ["Add", "Add to sheet…", "More for Advent series"]);
  // Print… prints the collection alone (11e, Q354); its page forwards here,
  // so it isn't offered. Rename…, Print…, and Delete wait in More (E309).
  actions.querySelector(".collection-page__more").click();
  assert.deepEqual([...document.querySelectorAll("[role=menuitem]")].map((l) => l.textContent.trim()), ["Rename…", "Print…", "Delete"]);
  actions.querySelector(".collection-page__more").click();
  assert.equal(actions.querySelector("a"), null);
  // Each member is a row of its own (E192; BVJ, 2026-12-02).
  assert.equal(p.el.querySelectorAll(".collection-page__member").length, 1);
});

test("Print… prints the collection alone, under its name and the credit line, in a look that goes again after (Q354)", async () => {
  await clearAll();
  const c = await keepCollection("Advent series", [john316()]);
  const p = pane("p2", { shows: c.id });
  await until(() => title(p) === "Advent series");
  const print = moreLine(p.el, "Print…");
  let atPrint = null;
  const realPrint = window.print;
  window.print = () => {
    const paper = document.querySelector(".collection-print");
    atPrint = {
      look: document.documentElement.getAttribute("data-desk-print"),
      inBody: paper?.parentElement === document.body,
      text: paper?.textContent ?? null,
      hidden: paper?.getAttribute("aria-hidden"),
      title: paper?.querySelector("h1.collection-print__title")?.textContent ?? null,
      buttons: paper ? paper.querySelectorAll(".collection-page__actions").length : -1,
      shown: paper ? paper.querySelectorAll("[data-collection-shown]").length : -1,
      page: document.querySelector("style[data-collection-print-page]")?.textContent ?? "",
      paneIds: paper ? [...paper.querySelectorAll("[id]")].filter((el) => el.id.endsWith("--p2")).length : -1,
    };
  };
  try {
    click(print);
    await until(() => atPrint, 6000, "the print");
    assert.equal(atPrint.look, "collection");
    assert.ok(atPrint.inBody, "the paper is on <body>, beside the page");
    assert.equal(atPrint.hidden, "true", "which no screen reader meets");
    assert.equal(atPrint.title, "Advent series", "its name heads the paper");
    assert.match(atPrint.text, /For God so loved the world\./, "with each passage's words");
    assert.match(atPrint.text, /Scripture and footnote quotations are from the LIT Bible/, "and the credit line at its end");
    assert.equal(atPrint.shown, 0, "the undo bar isn't told the copy is the collection on screen (E205)");
    assert.equal(atPrint.paneIds, 0, "the copy's ids are its own, not the pane's");
    // A Learn page's head and foot: the name at the top left of every page,
    // the credit line across the foot.
    assert.match(atPrint.page, /@top-left \{ content: "Advent series"; \}/);
    assert.match(atPrint.page, /@bottom-center \{ content: counter\(page\) "\\A " "Scripture and footnote quotations are from the LIT Bible/);
    window.dispatchEvent(new Event("afterprint"));
    assert.equal(document.documentElement.hasAttribute("data-desk-print"), false);
    assert.ok(!document.querySelector(".collection-print"), "the paper goes");
    assert.ok(!document.querySelector("style[data-collection-print-page]"), "and its page rule");
    assert.equal(title(p), "Advent series", "the place is as it was");
  } finally {
    window.print = realPrint;
  }
});

test("Print… on a collection deleted meanwhile says so and prints nothing", async () => {
  await clearAll();
  const c = await keepCollection("Gone soon", [john316()]);
  const p = pane("p2", { shows: c.id });
  await until(() => title(p) === "Gone soon");
  const print = p.el.querySelector(".collection-page__more");
  const { printCollection } = await import("../src/scripts/desk/collections/collection-print.js");
  let printed = false;
  const realPrint = window.print;
  window.print = () => (printed = true);
  try {
    // As a press that lands after another tab's deletion: the pane's own copy
    // still shows, but the notebook no longer holds it.
    await printCollection({ store: { all: async () => [] } }, c.id);
    assert.equal(printed, false);
    assert.match(barText(), /can’t be printed here/);
    assert.ok(print.isConnected, "the place is untouched");
  } finally {
    window.print = realPrint;
  }
});

test("two Collections panes at once keep their own order switch and keys", async () => {
  await clearAll();
  const c = await keepCollection("Twice", [john316()]);
  const a = pane("pa", { shows: c.id });
  const b = pane("pb", { shows: c.id });
  await until(() => title(a) === "Twice" && title(b) === "Twice");
  const names = (p) => new Set([...p.el.querySelectorAll(".desk-seg__input")].map((r) => r.name));
  assert.deepEqual([...names(a)], ["collection-order-pa"]);
  assert.deepEqual([...names(b)], ["collection-order-pb"]);
  // Opening one in a pane leaves the other alone.
  click(byText(a.el, "button", "All collections"));
  await until(() => title(a) === "Collections");
  assert.equal(title(b), "Twice");
  assert.equal(b.field.value, c.id);
});

test("a passage's reference moves the LIT pane beside this one, as a jump; a modified click is the browser's", async () => {
  await clearAll();
  const c = await keepCollection("Advent series", [john316()]);
  const p = pane("p2", { shows: c.id });
  await until(() => p.el.querySelector(".desk-item__ref"));
  const ref = p.el.querySelector(".desk-item__ref");
  assert.equal(ref.textContent, "John 3:16");
  const modified = click(ref, { ctrlKey: true });
  assert.equal(modified.defaultPrevented, false);
  assert.deepEqual(p.asked, []);
  const plain = click(ref);
  assert.equal(plain.defaultPrevented, true);
  assert.deepEqual(p.asked, [["passage", { bookKey: "john", chapter: 3, verse: 16 }, { beside: "p2" }]]);
});

test("a note's reference moves the LIT pane too (decision 29)", async () => {
  await clearAll();
  const note = await keep(createRecord("note", { bookKey: "romans", chapter: 8, verse: 18, endVerse: 18, body: "hope", marker: "note" }, ctx()));
  const c = await keepCollection("Hope", [itemMember(note.id)]);
  const p = pane("p2", { shows: c.id });
  await until(() => p.el.querySelector(".desk-item__ref"));
  click(p.el.querySelector(".desk-item__ref"));
  assert.equal(p.asked.length, 1);
  assert.equal(p.asked[0][0], "passage");
  assert.equal(p.asked[0][1].bookKey, "romans");
  assert.equal(p.asked[0][1].chapter, 8);
  assert.deepEqual(p.asked[0][2], { beside: "p2" });
});

test("a member row opens with a sheet part's head: grip, reference, kind, then its buttons, before the words (E211, E309)", async () => {
  await clearAll();
  const c = await keepCollection("Order", [john316()]);
  const p = pane("p2", { shows: c.id });
  await until(() => p.el.querySelector(".desk-np-row .desk-item__pin-row"));
  const li = p.el.querySelector(".desk-np-row");
  const classes = [...li.children].map((n) => n.className.split(" ")[0]);
  assert.equal(classes[0], "desk-sheet__module-head", classes.join(" "));
  assert.ok(!classes.includes("desk-item__ref"), "the reference is on the head's line (E309)");
  assert.ok(classes.indexOf("desk-item__pin-row") > 0, "the words come after the head");
  const head = li.firstElementChild;
  assert.ok(head.classList.contains("collection-page__head"));
  // The grip, the reference, and the kind are one box, the name, so where the
  // line can't hold them with the buttons, the buttons go above them (E313).
  assert.deepEqual([...head.children].map((n) => n.className.split(" ")[0]), ["collection-page__name", "desk-np-row__buttons"]);
  assert.deepEqual([...head.firstElementChild.children].map((n) => n.className.split(" ")[0]), ["desk-sheet__grip", "desk-item__ref", "desk-item__kind"]);
  assert.match(head.textContent, /^John 3:16 · Passage/, "the reference, then the kind, as the Notebook says them");
  assert.ok(head.querySelector(".desk-item__kind").classList.contains("desk-sheet__module-name"), "the kind as the part's name");
  assert.ok(head.lastElementChild.classList.contains("desk-sheet__module-tools"));
  // The arrows are Lucide's icons, named for a screen reader (Q20), and so is Remove's × (E309).
  const drawn = (b) => b.querySelector("svg")?.dataset.icon ?? b.textContent;
  // The four moves and the × are one group, as a sheet part's are (E305, E309).
  const tools = head.lastElementChild;
  assert.ok(tools.firstElementChild.classList.contains("desk-sheet__card-moves"));
  assert.deepEqual([...tools.querySelectorAll("button")].map(drawn), ["to-top", "arrow-up", "arrow-down", "to-bottom", "close"], "in Bible order too (E212)");
  assert.deepEqual([...tools.querySelectorAll(".desk-sheet__card-moves > button")].map((b) => b.getAttribute("aria-label")), ["Move John 3:16 to the top", "Move John 3:16 up", "Move John 3:16 down", "Move John 3:16 to the bottom", "Remove John 3:16 from Order"]);
  assert.equal(tools.querySelector(".desk-sheet__card-moves > button:last-child").dataset.tip, "Remove from this collection");
  assert.equal(head.querySelector(".desk-sheet__grip svg")?.dataset.icon, "grip");
});

test("a sheet in the collection opens its own place, this pane's id given, and nothing is said (Phase 9d; Q319)", async () => {
  await clearAll();
  const sheet = await keep(createSheet({ title: "Week 1", template: "blank", modules: [makeModule("text")] }, opCtx()));
  const c = await keepCollection("Series", [itemMember(sheet.id)]);
  // The answer desk-page.js's showSheet gives: its place opened, nothing replaced.
  const p = pane("p2", { shows: c.id });
  await until(() => byText(p.el, ".desk-item__ref", "Week 1"));
  const before = barText();
  const plain = click(byText(p.el, ".desk-item__ref", "Week 1"));
  assert.equal(plain.defaultPrevented, true);
  assert.deepEqual(p.asked, [["sheet", sheet.id, "p2"]]);
  await settle(20);
  assert.equal(barText(), before, "no notice and no undo bar of its own");
});

test("desk:collection-new for this pane opens the list's form there (E190), and Create shows the new collection here", async () => {
  await clearAll();
  const a = pane("pa");
  const b = pane("pb");
  await until(() => title(a) === "Collections" && title(b) === "Collections");
  document.dispatchEvent(new CustomEvent("desk:collection-new", { detail: { paneId: "pb" } }));
  assert.equal(document.querySelector(".desk-pick"), null, "no window");
  const form = b.el.querySelector(".collection-page__new");
  assert.equal(form.hidden, false, "open in the pane that asked");
  assert.equal(a.el.querySelector(".collection-page__new").hidden, true, "not in the other");
  const input = form.querySelector('[data-focus-key="new-name--pb"]');
  assert.equal(document.activeElement, input, "focus in Name");
  input.value = "Holy Week";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  click(byText(form, "button", "Create"));
  await until(() => title(b) === "Holy Week", 3000, "the new collection in the pane that asked");
  assert.equal(title(a), "Collections", "the other pane is left as it was");
  const made = (await store.all()).find((r) => r.kind === "collection");
  assert.equal(b.field.value, made.id);
  assert.match(barText(), /^Holy Week made\./);
});

test("E190: desk:collection-new while the pane shows a collection goes back to the list with the form open; Cancel leaves the list there", async () => {
  await clearAll();
  const c = await keepCollection("Lent", [john316()]);
  const p = pane("p2", { shows: c.id });
  await until(() => title(p) === "Lent", 3000, "the collection");
  document.dispatchEvent(new CustomEvent("desk:collection-new", { detail: { paneId: "p2" } }));
  await until(() => title(p) === "Collections", 3000, "the list");
  assert.equal(p.field.value, null, "the layout keeps the list, as New sheet… leaves a sheet for the list");
  const form = p.el.querySelector(".collection-page__new");
  assert.equal(form.hidden, false);
  assert.equal(document.activeElement, form.querySelector('[data-focus-key="new-name--p2"]'), "focus in Name");
  // Sent again with the form open, it only takes focus back to Name.
  form.querySelector('[data-focus-key="new-description--p2"]').focus();
  document.dispatchEvent(new CustomEvent("desk:collection-new", { detail: { paneId: "p2" } }));
  assert.equal(p.el.querySelector(".collection-page__new"), form, "not drawn again");
  assert.equal(document.activeElement, form.querySelector('[data-focus-key="new-name--p2"]'));
  click(byText(form, "button", "Cancel"));
  assert.equal(form.hidden, true);
  assert.equal(document.activeElement, byText(p.el, "button", "New collection…"), "focus on the pane's own button");
  assert.equal(title(p), "Collections");
});

test("a change to the notebook draws the pane again: a passage added elsewhere appears at once (decision 31)", async () => {
  await clearAll();
  const c = await keepCollection("Grows", []);
  const p = pane("p2", { shows: c.id });
  await until(() => title(p) === "Grows");
  assert.equal(p.el.querySelector(".desk-item__ref"), null);
  // As the LIT pane's "Add to collection ▸" adds one (add-passage.js).
  await store.change(async ({ all }) => planAddPassage(await all(), c.id, { bookKey: "john", chapter: 1, verse: 1, endVerse: 1 }, opCtx()));
  await until(() => byText(p.el, ".desk-item__ref", "John 1:1"), 3000, "the added passage");
});

test("destroy stops the pane listening", async () => {
  await clearAll();
  const p = pane("p2");
  await until(() => title(p) === "Collections");
  p.destroy();
  live.splice(live.indexOf(p), 1);
  document.dispatchEvent(new CustomEvent("desk:collection-new", { detail: { paneId: "p2" } }));
  await settle();
  assert.equal(document.querySelector(".desk-pick"), null);
  assert.equal(p.el.querySelector(".collection-page__new").hidden, true, "its form stays shut");
});
