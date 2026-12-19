// Study's Collections pane driven in a browser DOM (D13, step 2; the
// /collections page, which these tests first drove, went in Featherboa's
// Phase 11e): the list and the empty list, "New collection…," one collection
// (add a passage, the order switch, headings, moving, Remove, Rename, Delete).
// Over the real store on fake-indexeddb, with the chapter reader and the
// passage reader faked, so nothing touches the network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createCollection, passageMember } from "../src/lib/desk-collections.mjs";
import { TRASH_DAYS } from "../src/lib/desk-records.mjs";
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
const { openNewCollection } = await import("../src/scripts/desk/collections/new-collection.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

const store = await openStore({ ctx });
initUndo();
const collections = async () => (await store.all()).filter((r) => r.kind === "collection" && !r.deleted);

const live = [];
async function clearAll() {
  for (const p of live.splice(0)) p.destroy();
  for (const old of document.querySelectorAll("[data-test-root], .desk-pick")) old.remove();
  for (const r of await store.all()) await store.remove(r.id).catch(() => {});
}

// No chapter text: a typed reference is read by `parse` alone.
const fakeChapter = async () => null;

let serial = 0;

/**
 * A Collections pane as desk-panes.js mounts one, opened on the collection a
 * `?id=` names (none: the list), with the chapter reader and the passage
 * reader faked. `page` is the pane, with `toList()` for its "All collections."
 */
async function mount(search = "") {
  // Only the last test's pane and windows go; the undo bar is made once and kept.
  for (const old of document.querySelectorAll("[data-test-root], .desk-pick")) old.remove();
  const paneId = `pg${++serial}`;
  const field = { value: new URLSearchParams(search).get("id") };
  const page = createCollectionPane({
    store,
    ctx,
    paneId,
    getCollection: () => field.value,
    setCollection: (id) => (field.value = id),
    chapterText: fakeChapter,
    passageText: async () => "For God so loved the world.",
    parse: (raw) => {
      const m = /^john (\d+):(\d+)(?:-(\d+))?$/i.exec(raw.trim());
      return m ? { bookKey: "john", chapter: Number(m[1]), verse: Number(m[2]), endVerse: m[3] ? Number(m[3]) : undefined } : null;
    },
  });
  page.el.dataset.testRoot = paneId;
  document.body.append(page.el);
  live.push(page);
  await until(() => page.el.firstElementChild, 3000, "the pane's first draw");
  const toList = async () => {
    click(byText(page.el, "button", "All collections"));
    await until(() => title(page.el) === "Collections", 3000, "the list");
  };
  // Focus left on a control with a tooltip (More, E309) keeps the tip's watch
  // running, and the test with it, so it goes first.
  const destroy = () => {
    document.activeElement?.blur?.();
    page.destroy();
  };
  return { root: page.el, page: { destroy, toList, paneId, field } };
}

const title = (root) => root.querySelector(".desk-sheet__list-title")?.textContent;
const click = (el, init = {}) => el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }));

const byText = (root, sel, text) => [...root.querySelectorAll(sel)].find((el) => el.textContent.trim() === text);
// More's menu (E309) holds Rename…, Print…, and Delete: open it in `root` and
// return the line named `words`, or undefined where it has none.
const moreLine = (root, words) => {
  root.querySelector(".collection-page__more").click();
  return byText(document, "[role=menuitem]", words);
};

test("with no collections the pane says what they are, offers New collection…, and links the help in a new tab", async () => {
  await clearAll();
  const { root, page } = await mount();
  assert.equal(root.querySelector("h3").textContent, "Collections");
  assert.ok(byText(root, "button", "New collection…"));
  assert.match(root.querySelector(".desk-np__intro").textContent, /^A collection gathers your notes, highlights, bookmarks, sheets, and passages for one purpose/);
  const link = [...root.querySelectorAll("a")].find((a) => a.textContent.startsWith("How collections work"));
  assert.equal(link.getAttribute("href"), "/study/help/#collections");
  assert.equal(link.target, "_blank");
  assert.equal(link.rel, "noopener noreferrer");
  assert.equal(root.querySelectorAll('[role="option"]').length, 0);
  assert.equal(root.querySelector('[role="listbox"]'), null, "no list to choose from");
  assert.ok(!byText(root, "button", "Make a sheet"));
  page.destroy();
});

/* ── New collection, in place (E190) ─────────────────────────────── */

const newForm = (root) => root.querySelector(".collection-page__new");
const field = (root, name) => newForm(root).querySelector(`[data-focus-key^="new-${name}--"]`);
const type = (input, text) => {
  input.value = text;
  input.dispatchEvent(new Event("input", { bubbles: true }));
};
const primaries = (root) => root.querySelectorAll(".desk-sheet__btn--primary, .desk-editor__save");
const focused = (el) => document.activeElement === el;

test("E190: New collection… opens its form in place under the title row, as a Sheets pane's New sheet… opens its templates", async () => {
  await clearAll();
  const { root, page } = await mount();
  const fresh = byText(root, "button", "New collection…");
  assert.equal(fresh.getAttribute("aria-expanded"), "false");
  assert.equal(fresh.getAttribute("aria-controls"), newForm(root).id);
  click(fresh);
  assert.equal(document.querySelector(".desk-pick"), null, "no window");
  assert.equal(newForm(root).hidden, false);
  assert.ok(newForm(root).previousElementSibling === root.querySelector(".desk-sheet__list-head"), "under the title row");
  assert.ok(newForm(root).classList.contains("desk-sheet__passage-form"), "the Sheets chooser's card");
  assert.ok(focused(field(root, "name")), "focus in Name");
  assert.equal(newForm(root).querySelector("form").getAttribute("aria-label"), "New collection");
  // The name window's fields: Name, then an optional Description (E174).
  assert.deepEqual([...newForm(root).querySelectorAll("label")].map((l) => l.textContent), ["Name", "Description"]);
  assert.equal(field(root, "description").tagName, "TEXTAREA");
  // The opener says what it does now (E121), so Create is the one primary (E126).
  assert.equal(fresh.textContent, "Cancel");
  assert.equal(fresh.getAttribute("aria-expanded"), "true");
  assert.equal(fresh.classList.contains("desk-sheet__btn--primary"), false);
  assert.deepEqual([...primaries(root)].map((b) => b.textContent), ["Create"]);
  // Pressing it again closes the form, focus staying on it.
  click(fresh);
  assert.equal(newForm(root).hidden, true);
  assert.equal(fresh.textContent, "New collection…");
  assert.ok(fresh.classList.contains("desk-sheet__btn--primary"));
  assert.ok(focused(fresh), "focus stays on the button");
  page.destroy();
});

test("E190: Create makes the collection, description and all, and shows it in the pane with the undo bar", async () => {
  await clearAll();
  const { root, page } = await mount();
  click(byText(root, "button", "New collection…"));
  type(field(root, "name"), "Advent series");
  type(field(root, "description"), "Four weeks of waiting");
  click(byText(newForm(root), "button", "Create"));
  await until(() => title(root) === "Advent series", 3000, "the new collection in the pane");
  const all = await collections();
  assert.equal(all.length, 1);
  assert.equal(all[0].name, "Advent series");
  assert.equal(all[0].description, "Four weeks of waiting");
  assert.equal(page.field.value, all[0].id, "kept in the layout");
  assert.equal(document.querySelector(".desk-undo__text").textContent, "Advent series made.");
  // Back on the list, the form is shut and empty again.
  await page.toList();
  assert.equal(newForm(root).hidden, true);
  click(byText(root, "button", "New collection…"));
  assert.equal(field(root, "name").value, "");
  page.destroy();
});

test("E190: Enter in Name creates, and a description left empty is not kept", async () => {
  await clearAll();
  const { root, page } = await mount();
  click(byText(root, "button", "New collection…"));
  type(field(root, "name"), "Lent");
  newForm(root).querySelector("form").requestSubmit();
  await until(() => title(root) === "Lent", 3000, "the new collection in the pane");
  const [made] = await collections();
  assert.equal("description" in made, false);
  page.destroy();
});

test("E190: an empty name is told so and nothing is written; Cancel and Escape put the form away and forget the words", async () => {
  await clearAll();
  const { root, page } = await mount();
  const fresh = byText(root, "button", "New collection…");
  click(fresh);
  type(field(root, "name"), "   ");
  newForm(root).querySelector("form").requestSubmit();
  await settle();
  assert.match(newForm(root).querySelector(".desk-sheet__problem").textContent, /Type a name first/);
  assert.equal((await collections()).length, 0);
  assert.ok(focused(field(root, "name")), "focus stays in Name");
  click(byText(newForm(root), "button", "Cancel"));
  assert.equal(newForm(root).hidden, true);
  assert.ok(focused(fresh), "focus back on New collection…");
  assert.equal(fresh.textContent, "New collection…");
  click(fresh);
  assert.equal(field(root, "name").value, "", "Cancel forgot the words");
  assert.equal(newForm(root).querySelector(".desk-sheet__problem").textContent, "", "and the problem line");
  type(field(root, "name"), "Pentecost");
  field(root, "name").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  assert.equal(newForm(root).hidden, true);
  assert.ok(focused(fresh), "focus back on New collection…");
  click(fresh);
  assert.equal(field(root, "name").value, "");
  assert.equal((await collections()).length, 0);
  page.destroy();
});

test("E190: a change elsewhere draws the list again with the form still open, its words kept and focus in its field", async () => {
  await clearAll();
  const { root, page } = await mount();
  click(byText(root, "button", "New collection…"));
  type(field(root, "name"), "Holy Week");
  field(root, "description").focus();
  type(field(root, "description"), "Palm Sunday to Easter");
  const before = newForm(root);
  // Another tab makes a collection: the list is drawn again.
  await store.change(async () => planSave(createCollection({ name: "Lent" }, opCtx())));
  await until(() => root.querySelector('[role="option"]'), 3000, "the other tab's collection");
  assert.ok(newForm(root) !== before, "a new form");
  assert.equal(newForm(root).hidden, false, "still open");
  assert.equal(field(root, "name").value, "Holy Week");
  assert.equal(field(root, "description").value, "Palm Sunday to Easter");
  assert.ok(focused(field(root, "description")), "focus where it was");
  const opener = root.querySelector(`[data-focus-key="new--${page.paneId}"]`);
  assert.equal(opener.textContent, "Cancel", "the opener still says Cancel");
  assert.equal(opener.getAttribute("aria-expanded"), "true");
  page.destroy();
});

test("the list shows name, description, count and when it changed; Delete… on the rows chosen asks, then trashes them with an undo (NB-11)", async () => {
  await clearAll();
  const made = createCollection({ name: "Lent", description: "Forty days", members: [] }, opCtx());
  await store.change(async () => planSave(made));
  const { root, page } = await mount();
  await until(() => root.querySelector('[role="option"]'), 3000, "the row");
  const row = root.querySelector('[role="option"]');
  assert.equal(row.querySelector(".desk-lists__name").textContent, "Lent");
  const meta = row.querySelector(".desk-nb__line").textContent;
  assert.match(meta, /Forty days/);
  assert.match(meta, /0 items|none|nothing/i);
  // Ctrl chooses rather than opens, and New collection… gives its place to what can be done.
  click(row, { ctrlKey: true });
  assert.equal(row.getAttribute("aria-selected"), "true");
  assert.equal(page.field.value, null, "nothing opened");
  const bar = root.querySelector(".desk-choice");
  assert.equal(bar.hidden, false);
  assert.equal(root.querySelector(".desk-sheet__list-acts").hidden, true);
  click(byText(bar, "button", "Delete…"));
  const ask = root.querySelector(".desk-lists__ask");
  assert.equal(ask.hidden, false);
  assert.equal(ask.querySelector(".desk-ask__text").textContent, `Delete the collection “Lent”? It waits in the Trash for ${TRASH_DAYS} days.`);
  assert.ok(focused(byText(ask, "button", "Cancel")), "Cancel first, under the reader's hand");
  click(byText(ask, "button", "Delete"));
  await until(() => !root.querySelector('[role="option"]'), 3000, "the row to go");
  assert.equal((await collections()).length, 0);
  assert.equal(document.querySelector(".desk-undo__text").textContent, "Lent deleted.");
  assert.ok(focused(byText(root, "button", "New collection…")), "focus on New collection…, with no row left");
  page.destroy();
});

test("a collection that isn't there is never drawn: the pane goes to its list, tells its host, and says why (Q352)", async () => {
  await clearAll();
  const { root, page } = await mount("?id=nope");
  await until(() => title(root) === "Collections", 3000, "the list");
  assert.equal(page.field.value, null, "the host hears the list, as Study's place does (desk-page.js's `onRecord`)");
  assert.ok(![...root.querySelectorAll("h3")].some((h) => h.textContent === "Collection not found"));
  assert.equal(document.querySelector(".desk-undo__text").textContent, "That collection isn’t in this browser’s Notebook. It may have been deleted.");
  page.destroy();
});

test("Add ▾ › Passage…: the Save window refuses what it cannot read and writes nothing (E324)", async () => {
  await clearAll();
  const made = createCollection({ name: "Readings", members: [] }, opCtx());
  await store.change(async () => planSave(made));
  const { root, page } = await mount(`?id=${made.id}`);
  assert.equal(root.querySelector("h3").textContent, "Readings");
  byText(root, "button", "Add").click();
  byText(document, "[role=menuitem]", "Passage…").click();
  const win = document.querySelector(".desk-saved-form");
  const error = win.querySelector(".desk-editor__error");
  win.querySelector(".desk-editor__save").click();
  await until(() => !error.hidden, 3000, "the empty field's line");
  assert.equal(error.textContent, "Type the verses first, such as John 3:16–18.");
  win.querySelector(".desk-bookmark-form__verse").value = "Nonsense";
  win.querySelector(".desk-editor__save").click();
  await until(() => error.textContent !== "Type the verses first, such as John 3:16–18.", 3000, "the refusal");
  assert.ok(error.textContent.length > 0);
  assert.ok(win.isConnected, "the window stays open");
  assert.equal((await collections())[0].members.length, 0);
  assert.equal((await store.all()).filter((r) => r.kind === "savedPassage").length, 0, "nothing saved");
  win.querySelector(".desk-editor__cancel").click();
  page.destroy();
});

test("the order switch writes the collection's order, and Add heading is in every order (E320)", async () => {
  await clearAll();
  const made = { ...createCollection({ name: "Ordered", members: [passageMember({ bookKey: "john", chapter: 3, verse: 16, endVerse: 16 })] }, opCtx()), order: "bible" };
  await store.change(async () => planSave(made));
  const { root, page } = await mount(`?id=${made.id}`);
  assert.ok(byText(root, "button", "Add heading"), "Add heading in every order (E320)");
  const mine = [...root.querySelectorAll(".desk-seg__input")].find((i) => i.value === "mine");
  mine.checked = true;
  mine.dispatchEvent(new Event("change", { bubbles: true }));
  await until(() => byText(root, "button", "Add heading"), 3000, "My order's heading button");
  assert.equal((await collections())[0].order, "mine");
  byText(root, "button", "Add heading").click();
  const input = root.querySelector('[data-focus-key^="heading-input--"]');
  assert.ok(!input.closest(".collection-page__form").hidden, "the field opens");
  input.value = "Week 1";
  // What the pane brings into view (happy-dom lays nothing out, so it is counted).
  const shown = [];
  const had = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function () {
    shown.push(this);
  };
  try {
    input.closest("form").requestSubmit();
    await until(() => root.querySelector(".collection-page__heading"), 3000, "the heading row");
    assert.match(root.querySelector(".collection-page__heading").textContent, /Week 1/);
    const members = (await collections())[0].members;
    assert.equal(members.filter((m) => m.type === "heading").length, 1);
    assert.equal(members.at(-1).type, "heading", "at the end of the order, as Add ▾ and Add text put things");
    // E312: the field closes, and the new heading is brought into view with
    // focus in its words, which are its field since E313.
    await until(() => document.activeElement?.closest?.(".collection-page__heading"), 3000, "focus on the new heading");
    assert.equal(document.activeElement.matches(".collection-page__heading-words"), true, "focus in the heading's words");
    assert.equal(document.activeElement.textContent, "Week 1");
    assert.ok(shown.some((n) => n.classList?.contains("collection-page__heading")), "the heading is brought into view");
    assert.ok(root.querySelector('[data-focus-key^="heading-input--"]').closest(".collection-page__form").hidden, "the field closes");
    assert.equal(byText(root, "button", "Add heading").getAttribute("aria-expanded"), "false");
  } finally {
    Element.prototype.scrollIntoView = had;
  }
  page.destroy();
});

test("Rename… changes the name and description, and Delete goes back to the list with the collection in the trash", async () => {
  await clearAll();
  const made = createCollection({ name: "Old", members: [] }, opCtx());
  await store.change(async () => planSave(made));
  const { root, page } = await mount(`?id=${made.id}`);
  moreLine(root, "Rename…").click();
  const win = document.querySelector(".desk-pick");
  const [name, description] = win.querySelectorAll("input, textarea");
  name.value = "New name";
  description.value = "About it";
  win.querySelector("form").requestSubmit();
  await until(() => root.querySelector("h3")?.textContent === "New name", 3000, "the renamed title");
  assert.match(root.querySelector(".collection-page__description").textContent, /About it/);
  moreLine(root, "Delete").click();
  await until(() => root.querySelector("h3")?.textContent === "Collections", 3000, "the list");
  assert.equal((await collections()).length, 0);
  page.destroy();
});

test("openNewCollection keeps a first member for step 3, and gives focus back after Create", async () => {
  await clearAll();
  let got = null;
  const member = { type: "passage", id: "m1", bookKey: "john", chapter: 3, verse: 16, endVerse: 16 };
  const from = document.createElement("button");
  from.id = "from-the-menu";
  document.body.append(from);
  openNewCollection({ store, ctx, firstMember: member, lead: "John 3:16 will be its first passage.", back: () => from, onCreated: (c) => (got = c) });
  const win = document.querySelector(".desk-pick");
  assert.match(win.textContent, /first passage/);
  win.querySelector("input").value = "From a verse";
  win.querySelector("form").requestSubmit();
  await until(() => got, 3000, "onCreated");
  const [saved] = await collections();
  assert.equal(saved.members.length, 1);
  assert.equal(saved.members[0].type, "passage");
  await until(() => !document.querySelector(".desk-pick"), 3000, "the window to close");
  assert.equal(document.activeElement?.id, "from-the-menu");
  from.remove();
});

test("a passage shows its words, ↓ moves it in My order, and Remove takes it out", async () => {
  await clearAll();
  const a = passageMember({ bookKey: "john", chapter: 3, verse: 16, endVerse: 16 });
  const b = passageMember({ bookKey: "john", chapter: 1, verse: 1, endVerse: 1 });
  const made = { ...createCollection({ name: "Two", members: [a, b] }, opCtx()), order: "mine" };
  await store.change(async () => planSave(made));
  const { root, page } = await mount(`?id=${made.id}`);
  await until(() => root.querySelectorAll("[data-row-key]").length === 2, 3000, "two rows");
  assert.match(root.textContent, /For God so loved the world/);
  const rows = () => [...root.querySelectorAll("[data-row-key]")].map((r) => r.dataset.rowKey);
  const first = rows()[0];
  const arrow = (where, key) => root.querySelector(`[data-focus-key="${where}-${key}--${page.paneId}"]`);
  // As in the sheet editor, ↑ is off on the first row and ↓ on the last.
  assert.deepEqual([arrow("up", first).disabled, arrow("down", first).disabled, arrow("down", rows()[1]).disabled], [true, false, true]);
  arrow("down", first).click();
  await until(() => rows()[1] === first, 3000, "the row to move down");
  root.querySelector(`[data-focus-key="remove-${rows()[0]}--${page.paneId}"]`).click();
  await until(() => rows().length === 1, 3000, "the row to go");
  assert.equal((await collections())[0].members.length, 1);
  page.destroy();
});

test("a collection's actions put Add to sheet… right after Add, and have no Make a sheet (decision 36)", async () => {
  await clearAll();
  const c = createCollection({ name: "Advent series", members: [passageMember({ bookKey: "john", chapter: 3, verse: 16, endVerse: 16 })] }, { now: new Date().toISOString(), ...ctx() });
  await store.change(async () => planSave(c));
  const { root, page } = await mount(`?id=${encodeURIComponent(c.id)}`);
  const actions = root.querySelector(".collection-page__actions");
  const words = [...actions.children].map((n) => n.getAttribute("aria-label") ?? n.textContent.trim());
  assert.deepEqual(words, ["Add", "Add to sheet…", "More for Advent series"], "Rename…, Print…, and Delete wait in More (E309)");
  const lines = [...document.querySelectorAll("[role=menuitem]")];
  actions.querySelector(".collection-page__more").click();
  const named = [...document.querySelectorAll("[role=menuitem]")].filter((l) => !lines.includes(l)).map((l) => l.textContent.trim());
  assert.ok(named.includes("Rename…") && named.includes("Delete"));
  assert.ok(!words.includes("Make a sheet") && !named.includes("Make a sheet"));
  actions.querySelector(".collection-page__more").click();
  page.destroy();
});

test("an older passage's Save to Notebook saves it and puts its saved passage in its place, focus on the new row's Remove (E324)", async () => {
  await clearAll();
  const a = passageMember({ bookKey: "john", chapter: 3, verse: 16, endVerse: 16 });
  const b = passageMember({ bookKey: "john", chapter: 1, verse: 1, endVerse: 1 });
  const made = { ...createCollection({ name: "Older", members: [a, b] }, opCtx()), order: "mine" };
  await store.change(async () => planSave(made));
  const { root, page } = await mount(`?id=${made.id}`);
  // Focus left on Remove keeps its tooltip's watch running, so the pane goes whatever happens.
  try {
    await until(() => root.querySelectorAll("[data-row-key]").length === 2, 3000, "two rows");
    const save = root.querySelector(`[data-focus-key="save-${a.id}--${page.paneId}"]`);
    assert.equal(save.textContent.trim(), "Save to Notebook");
    assert.equal(save.getAttribute("aria-label"), "Save John 3:16 to your Notebook");
    click(save);
    await until(async () => (await store.all()).some((r) => r.kind === "savedPassage" && !r.deleted), 3000, "the saved passage");
    const all = await store.all();
    const sp = all.find((r) => r.kind === "savedPassage");
    assert.deepEqual([sp.bookKey, sp.chapter, sp.verse, sp.endVerse], ["john", 3, 16, 16]);
    const c = all.find((r) => r.id === made.id);
    assert.deepEqual(c.members.map((m) => m.type), ["item", "passage"], "in the passage's place");
    assert.equal(c.members[0].recordId, sp.id);
    assert.equal(document.querySelector(".desk-undo__text")?.textContent, "John 3:16 saved to your Notebook.");
    const item = c.members[0].id;
    await until(() => document.activeElement?.dataset.focusKey === `remove-${item}--${page.paneId}`, 3000, "focus on the new row's Remove");
    assert.equal(root.querySelector(`[data-focus-key="save-${item}--${page.paneId}"]`), null, "a saved passage's row has no Save to Notebook");
  } finally {
    page.destroy();
  }
});
