// test/desk-sidebar.test.js
//
// Study's sidebar (src/scripts/desk/sidebar.js; Featherboa's Phase 9c,
// SITE-FEATHERBOA.md, "The sidebar" and "Study and its places"; SD-44 to
// SD-46, ST-17 to ST-19, ST-22, ST-68, NB-33, NB-34, SU-10, SU-11, NX-24),
// driven in a browser DOM over a fake notebook: its six places and where
// each goes, a plain press on one (`onPlace`) against a modified one, the mark (Scripture at first, then `update({ open })`: a listed sheet on its line, an unlisted one on its group, folded the group's icon, kept through a redraw), Scripture's passage at its right,
// the counts and the three most recent sheets and collections (none drawn for
// a count of none, redrawn when the notebook changes, focus kept), the news
// dot, folding (a menu open closes only when the fold changes), the icon
// alone that folds it (E257), the foot's
// two menus by keyboard and pointer, the stage badge (DESK_STAGE, and nothing
// for an empty stage), the Notebook's foot line, Start here at its head
// (NX-19, NX-20, standing aside while Notes' empty state shows), the wheel
// over it, and the tour's names. The
// sidebar inside the page (its place in the frame, the fold's memory) is
// test/desk-study-page-dom.test.js's.

import { test } from "node:test";
import assert from "node:assert/strict";

import { settle, resetDom } from "./helpers/browser-env.mjs";

const { besideChoices, createSidebar, sidebarLists, RECENT } = await import("../src/scripts/desk/sidebar.js");
const { DESK_STAGE, FEEDBACK_HREF, FEEDBACK_LABEL, HELP_HREF } = await import("../src/lib/desk-first-use.mjs");
const { KEPT_HERE, BACK_UP } = await import("../src/lib/desk-reminder.mjs");
const { QUIET_KINDS } = await import("../src/lib/desk-store-core.mjs");
const { SLOT_EVENT } = await import("../src/lib/desk-sync-link.mjs");
const { dateWords } = await import("../src/scripts/desk/desk-text.js");

// The release notes the news dot reads, kept for this tab as release-feed.js
// keeps them, so nothing is fetched: one change on the verse the note is on.
document.documentElement.dataset.contentVersion = "v20261101.abcdef12";
const FEED = [
  {
    version: "v20260801.00000000",
    date: "2026-08-01",
    label: "August 1, 2026",
    changes: [{ type: "text_updated", description: "Romans 4:6–9 — text updated", location: { bookKey: "romans", chapter: 4 } }],
  },
];
sessionStorage.setItem("lit-desk-release-feed", JSON.stringify({ v: "v20261101.abcdef12", entries: FEED }));

// A press on a link would load its page: every link pressed here stays put.
// The places' own presses (a place's row, a recent line) are let through to
// the document first, so a test can tell whether the sidebar kept the page
// from loading.
let placePrevented = null;
document.addEventListener(
  "click",
  (e) => {
    const a = e.target.closest?.("a");
    if (a && !a.matches(".desk-side__place, .desk-side__item")) e.preventDefault();
  },
  true,
);
document.addEventListener("click", (e) => {
  if (!e.target.closest?.("a.desk-side__place, a.desk-side__item")) return;
  placePrevented = e.defaultPrevented;
  e.preventDefault();
});

const at = "2026-08-01T09:00:00.000Z";
const RECORDS = [
  { id: "n1", kind: "note", bookKey: "romans", chapter: 4, verse: 7, text: "Credited", created: at, modified: at },
  { id: "n2", kind: "note", bookKey: "john", chapter: 3, verse: 16, text: "Loved", created: at, modified: at },
  { id: "h1", kind: "highlight", bookKey: "john", chapter: 3, verse: 17, color: "yellow", created: at, modified: at },
  { id: "b1", kind: "bookmark", bookKey: "john", chapter: 1, verse: 1, created: at, modified: at },
  { id: "l1", kind: "label", name: "Advent", created: at, modified: at },
  { id: "t1", kind: "trash", deletedAt: at, record: { id: "n0", kind: "note" }, created: at, modified: at },
  { id: "s1", kind: "sheet", title: "Old sheet", created: at, modified: "2026-01-01T00:00:00.000Z" },
  { id: "s2", kind: "sheet", title: "Advent 2 handout", created: at, modified: "2026-11-20T00:00:00.000Z" },
  { id: "s3", kind: "sheet", title: "", created: at, modified: "2026-11-01T00:00:00.000Z" },
  { id: "s4", kind: "sheet", title: "Lent study", created: at, modified: "2026-11-10T00:00:00.000Z" },
  { id: "s5", kind: "sheet", title: "My template", isTemplate: true, created: at, modified: "2026-11-25T00:00:00.000Z" },
  { id: "c1", kind: "collection", name: "Gifts of the Spirit", created: at, modified: "2026-10-01T00:00:00.000Z" },
  { id: "c2", kind: "collection", name: "Advent series", created: at, modified: "2026-11-15T00:00:00.000Z" },
];

/** A notebook with what the sidebar asks of one: its records, its meta values, and word of a change. */
function fakeStore(records = RECORDS, meta = {}) {
  const subs = new Set();
  const metaSubs = new Set();
  return {
    records,
    meta: { lastExport: new Date().toISOString(), ...meta },
    asked: null,
    reads: 0,
    async all() {
      this.reads++;
      return this.records.map((r) => ({ ...r }));
    },
    async getMeta(key) {
      return this.meta[key];
    },
    subscribe(fn, opts) {
      this.asked = opts;
      subs.add(fn);
      return () => subs.delete(fn);
    },
    onMeta(fn) {
      metaSubs.add(fn);
      return () => metaSubs.delete(fn);
    },
    tell() {
      for (const fn of subs) fn({ kinds: ["sheet"] });
    },
    tellMeta() {
      for (const fn of metaSubs) fn();
    },
    listening: () => subs.size + metaSubs.size,
  };
}

/** A sidebar in the page, its first count done. */
async function mount(options = {}) {
  resetDom("http://localhost/study/");
  const side = createSidebar({ store: fakeStore(), ...options });
  document.body.append(side.el);
  side.placed();
  await side.refresh();
  await settle(10);
  return side;
}

const row = (side, key) => side.el.querySelector(`.desk-side__place[data-place="${key}"]`);
const aside = (side, key) => row(side, key).querySelector(".desk-side__aside");
const items = (side, key) => row(side, key).closest("li").querySelector(".desk-side__items");
const itemLinks = (side, key) => [...items(side, key).querySelectorAll("a")];
const openMenus = () => [...document.querySelectorAll('.desk-tabmenu[role="menu"]')];
const lines = (menu) => [...menu.querySelectorAll('[role^="menuitem"]')];
const label = (line) => line.querySelector(".desk-tabmenu__label").textContent;
const key = (name) =>
  document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));

test("sidebarLists counts what Notes counts, and lists the three most recent sheets (not templates) and collections", () => {
  const lists = sidebarLists(RECORDS);
  assert.equal(lists.notebook, 4, "the notes, the highlight, and the bookmark: no label, no trash, no sheet, no collection");
  assert.equal(RECENT, 3);
  assert.equal(lists.sheets.count, 4, "the reader's template is not a sheet of theirs here");
  assert.deepEqual(lists.sheets.recent, [
    { id: "s2", name: "Advent 2 handout" },
    { id: "s4", name: "Lent study" },
    { id: "s3", name: "Untitled sheet" },
  ]);
  assert.equal(lists.collections.count, 2);
  assert.deepEqual(lists.collections.recent, [
    { id: "c2", name: "Advent series" },
    { id: "c1", name: "Gifts of the Spirit" },
  ]);
  assert.deepEqual(sidebarLists(null), { notebook: 0, sheets: { count: 0, recent: [] }, collections: { count: 0, recent: [] }, labels: 0 });
  // Two label records with one name are one label (E338).
  const label = (id, name) => ({ id, kind: "label", name, created: at, modified: at });
  assert.equal(sidebarLists([label("a", "Advent"), label("b", "advent"), label("c", "Lent")]).labels, 2);
});

test("besideChoices lists the sheets (not templates, never the place's own) or collections a pane beside a sheet can open, newest first (Q312)", () => {
  // The day is the reader's own (dateWords), so the words are made here the same way.
  const changed = (id) => `Changed ${dateWords(RECORDS.find((r) => r.id === id).modified)}`;
  assert.equal(changed("s2").startsWith("Changed November"), true);
  assert.deepEqual(besideChoices(RECORDS, "sheet", { except: "s4" }), [
    { id: "s2", name: "Advent 2 handout", detail: changed("s2") },
    { id: "s3", name: "Untitled sheet", detail: changed("s3") },
    { id: "s1", name: "Old sheet", detail: changed("s1") },
  ]);
  assert.deepEqual(
    besideChoices(RECORDS, "collection").map((c) => [c.id, c.name, c.detail]),
    [
      ["c2", "Advent series", changed("c2")],
      ["c1", "Gifts of the Spirit", changed("c1")],
    ],
  );
  assert.equal(besideChoices([{ id: "s9", kind: "sheet", title: "No date" }], "sheet")[0].detail, "", "no date, no line");
  assert.deepEqual(besideChoices(null, "sheet"), []);
});

test("the places, top to bottom, each a row of the kit's that goes to its place's address in this tab and can't be dragged onto a pane", async () => {
  const side = await mount();
  assert.equal(side.el.tagName, "NAV");
  assert.equal(side.el.getAttribute("aria-label"), "Sidebar");
  assert.equal(side.el.id, "deskSidebar");
  const rows = [...side.el.querySelectorAll(".desk-side__place")];
  assert.deepEqual(
    rows.map((r) => [r.dataset.place, r.querySelector(".desk-side__word").textContent, r.getAttribute("href")]),
    [
      ["scripture", "Scripture", "/study/"],
      ["notebook", "Notebook", "/study/?notebook"],
      ["sheets", "Sheets", "/study/?sheets"],
      ["collections", "Collections", "/study/?collections"],
      ["labels", "Labels", "/study/?labels"],
      ["trash", "Trash", "/study/?trash"],
    ],
  );
  for (const r of rows) {
    assert.ok(r.classList.contains("kit-row") && r.classList.contains("kit-row--side"), `${r.dataset.place}: the kit's row`);
    assert.ok(r.querySelector("svg"), `${r.dataset.place}: its icon`);
    assert.equal(r.getAttribute("target"), null, `${r.dataset.place}: in this tab`);
    assert.equal(r.draggable, false, `${r.dataset.place}: not draggable`);
  }
  for (const a of side.el.querySelectorAll(".desk-side__item")) assert.equal(a.draggable, false, `${a.textContent}: not draggable`);
  assert.ok(row(side, "notebook").hasAttribute("data-desk-notebook-item"), "where the sync's dot looks");
  assert.ok(!side.el.textContent.includes("My "), "no “My”");
  side.destroy();
});

test("Scripture is the place marked at first, its passage at its right", async () => {
  const side = await mount();
  assert.equal(row(side, "scripture").getAttribute("aria-current"), "page");
  assert.equal(side.el.querySelectorAll("[aria-current]").length, 1, "the one place marked");
  assert.equal(aside(side, "scripture").textContent, "", "no passage until the page says");
  side.update({ passage: "Romans 8" });
  assert.equal(aside(side, "scripture").dataset.text, "Romans 8");
  assert.equal(aside(side, "scripture").textContent, ", Romans 8", "a screen reader hears “Scripture, Romans 8”");
  assert.equal(aside(side, "scripture").querySelector(".sr-only").textContent, ", ");
  side.update({ passage: "Luke 3" });
  assert.equal(aside(side, "scripture").textContent, ", Luke 3");
  assert.equal(row(side, "scripture").getAttribute("aria-current"), "page", "an update with no place keeps the mark");
  side.destroy();
});

/** A press on a link, as a mouse's (`opts` adds a modifier); whether the press reached the document already prevented. */
function press(a, opts = {}) {
  placePrevented = null;
  a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...opts }));
  return placePrevented;
}

test("a plain press on a place calls onPlace with it and keeps the page from loading; a modified press is the browser's", async () => {
  const heard = [];
  const side = await mount({ onPlace: (ref) => heard.push(ref) });
  const lent = itemLinks(side, "sheets")[1];
  const gifts = itemLinks(side, "collections")[1];
  assert.equal(press(row(side, "scripture")), true);
  assert.equal(press(row(side, "notebook")), true);
  assert.equal(press(row(side, "labels")), true);
  assert.equal(press(row(side, "trash")), true);
  assert.equal(press(lent), true);
  assert.equal(press(gifts), true);
  // The group rows and the “All” lines open the lists, places of this page since 11d.
  for (const a of [row(side, "sheets"), itemLinks(side, "sheets").at(-1), row(side, "collections"), itemLinks(side, "collections").at(-1)]) {
    assert.equal(press(a), true, `${a.textContent}: in this page`);
  }
  assert.deepEqual(heard, [
    { kind: "scripture" },
    { kind: "notebook" },
    { kind: "label-list" },
    { kind: "trash" },
    { kind: "sheet", id: "s4" },
    { kind: "collection", id: "c1" },
    { kind: "sheet-list" },
    { kind: "sheet-list" },
    { kind: "collection-list" },
    { kind: "collection-list" },
  ]);
  heard.length = 0;
  for (const opts of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
    for (const a of [row(side, "notebook"), lent]) assert.equal(press(a, opts), false, "a modified press isn't prevented");
  }
  assert.equal(heard.length, 0, "and tells the page nothing");
  side.destroy();

  // Without onPlace, every row is a plain link.
  const plain = await mount();
  for (const a of [row(plain, "scripture"), row(plain, "notebook"), itemLinks(plain, "sheets")[0]]) assert.equal(press(a), false);
  plain.destroy();
});

/** The elements marked: a place's key, or "item:" and a line's words. */
const marked = (side) => [...side.el.querySelectorAll("[aria-current]")].map((a) => a.dataset.place ?? `item:${a.textContent}`);

test("update({ open }) moves the mark: exactly one row each time, a listed sheet or collection on its line, an unlisted one on its group", async () => {
  const side = await mount();
  assert.deepEqual(marked(side), ["scripture"]);
  side.update({ open: { kind: "notebook" } });
  assert.deepEqual(marked(side), ["notebook"]);
  side.update({ open: { kind: "sheet", id: "s4" } });
  assert.deepEqual(marked(side), ["item:Lent study"], "a listed sheet is marked on its own line");
  side.update({ open: { kind: "sheet", id: "s1" } });
  assert.deepEqual(marked(side), ["sheets"], "a sheet not among the three marks its group");
  side.update({ open: { kind: "collection", id: "c2" } });
  assert.deepEqual(marked(side), ["item:Advent series"]);
  side.update({ open: { kind: "collection", id: "nope" } });
  assert.deepEqual(marked(side), ["collections"]);
  side.update({ open: { kind: "sheet-list" } });
  assert.deepEqual(marked(side), ["item:All sheets"], "a list on its “All” (11d)");
  side.update({ open: { kind: "collection-list" } });
  assert.deepEqual(marked(side), ["item:All collections"]);
  side.update({ folded: true });
  assert.deepEqual(marked(side), ["collections"], "folded, on its group's icon");
  side.update({ open: { kind: "label-list" } });
  assert.deepEqual(marked(side), ["labels"], "Labels has no list under it, folded or not (E338)");
  side.update({ folded: false });
  assert.deepEqual(marked(side), ["labels"]);
  side.update({ open: { kind: "trash" } });
  assert.deepEqual(marked(side), ["trash"]);
  side.update({ passage: "John 3" });
  assert.deepEqual(marked(side), ["trash"], "no place given keeps the mark");
  side.update({ open: { kind: "scripture" } });
  assert.deepEqual(marked(side), ["scripture"]);
  side.destroy();
});

test("folded, a listed sheet marks its group's icon, and opening the sidebar puts the mark on its line", async () => {
  const side = await mount({ folded: true });
  side.update({ open: { kind: "sheet", id: "s2" } });
  assert.deepEqual(marked(side), ["sheets"], "its line is hidden, so the group's icon carries the mark");
  side.update({ folded: false });
  assert.deepEqual(marked(side), ["item:Advent 2 handout"]);
  side.update({ folded: true });
  assert.deepEqual(marked(side), ["sheets"]);
  side.destroy();
});

test("the mark survives a redraw of the recent lists, and follows a sheet into or out of them", async () => {
  resetDom("http://localhost/study/");
  const book = fakeStore();
  const side = createSidebar({ store: book });
  document.body.append(side.el);
  await side.refresh();
  side.update({ open: { kind: "sheet", id: "s4" } });
  assert.deepEqual(marked(side), ["item:Lent study"]);

  // Renamed: the list is rebuilt, and the new line is marked.
  book.records = book.records.map((r) => (r.id === "s4" ? { ...r, title: "Lent study, week 2" } : r));
  book.tell();
  await settle(500);
  assert.deepEqual(marked(side), ["item:Lent study, week 2"]);

  // Pushed out of the three by newer sheets: its group is marked instead.
  const newer = (id, day) => ({ id, kind: "sheet", title: id, created: at, modified: `2026-11-${day}T00:00:00.000Z` });
  book.records = [...book.records, newer("s6", 26), newer("s7", 27), newer("s8", 28)];
  book.tell();
  await settle(500);
  assert.deepEqual(marked(side), ["sheets"]);

  // Back among them: the line again.
  book.records = book.records.map((r) => (r.id === "s4" ? { ...r, modified: "2026-11-29T00:00:00.000Z" } : r));
  book.tell();
  await settle(500);
  assert.deepEqual(marked(side), ["item:Lent study, week 2"]);

  // Every sheet gone: the list is empty, and the group still carries it.
  book.records = book.records.filter((r) => r.kind !== "sheet");
  book.tell();
  await settle(500);
  assert.deepEqual(marked(side), ["sheets"]);
  side.destroy();
});

test("the counts, and the three most recent sheets and collections, then their “All”; Trash has no count", async () => {
  const side = await mount();
  assert.equal(aside(side, "notebook").textContent, ", 4");
  assert.equal(aside(side, "sheets").textContent, ", 4");
  assert.equal(aside(side, "collections").textContent, ", 2");
  assert.equal(aside(side, "labels").textContent, ", 1");
  assert.equal(row(side, "labels").closest("li").querySelector(".desk-side__items") === null, true, "no names under Labels (E338)");
  assert.equal(aside(side, "trash").textContent, "");
  assert.equal(items(side, "sheets").hidden, false);
  assert.deepEqual(
    itemLinks(side, "sheets").map((a) => [a.textContent, a.getAttribute("href")]),
    [
      ["Advent 2 handout", "/study/?sheet=s2"],
      ["Lent study", "/study/?sheet=s4"],
      ["Untitled sheet", "/study/?sheet=s3"],
      ["All sheets", "/study/?sheets"],
    ],
  );
  assert.deepEqual(
    itemLinks(side, "collections").map((a) => [a.textContent, a.getAttribute("href")]),
    [
      ["Advent series", "/study/?collection=c2"],
      ["Gifts of the Spirit", "/study/?collection=c1"],
      ["All collections", "/study/?collections"],
    ],
  );
  for (const a of side.el.querySelectorAll(".desk-side__item")) {
    assert.ok(a.classList.contains("kit-row--side"), `${a.textContent}: the kit's row`);
    assert.equal(a.getAttribute("target"), null, `${a.textContent}: in this tab`);
  }
  side.destroy();
});

test("a count of none draws nothing: no number, no list, no “All”", async () => {
  resetDom("http://localhost/study/");
  const store = fakeStore(RECORDS.filter((r) => r.kind === "trash"));
  const side = createSidebar({ store });
  document.body.append(side.el);
  await side.refresh();
  for (const k of ["notebook", "sheets", "collections", "labels"]) assert.equal(aside(side, k).textContent, "", `${k}: no “0”`);
  assert.equal(items(side, "sheets").hidden, true);
  assert.equal(items(side, "collections").hidden, true);
  assert.equal(itemLinks(side, "sheets").length, 0);
  side.destroy();
});

test("a change to the notebook counts again at once, and a run of them once more when it stops (Q477), rebuilding a list only when it changed and keeping focus on its line", async () => {
  resetDom("http://localhost/study/");
  const book = fakeStore();
  const live = createSidebar({ store: book });
  document.body.append(live.el);
  await live.refresh();
  assert.deepEqual([...book.asked.except].sort(), [...QUIET_KINDS].sort(), "a place's and a bookmark's moves change nothing here");

  // Told of a change that changed nothing here: the lines are the same nodes.
  const first = itemLinks(live, "sheets")[0];
  book.tell();
  await settle(500);
  assert.ok(first.isConnected, "nothing was rebuilt");

  // A sheet renamed, with focus on its line: the list is rebuilt at once, focus kept.
  const lent = itemLinks(live, "sheets")[1];
  lent.focus();
  const rename = (title) => {
    book.records = book.records.map((r) => (r.id === "s4" ? { ...r, title } : r));
    book.tell();
  };
  const before = book.reads;
  rename("Lent study, week 2");
  await settle(10);
  const now = itemLinks(live, "sheets");
  // One count's reads of the notebook (the foot line reads it too).
  const one = book.reads - before;
  assert.ok(one >= 1);
  assert.equal(now[1].textContent, "Lent study, week 2", "the first change counts at once");
  assert.ok(!lent.isConnected);
  assert.ok(document.activeElement === now[1], "focus on the same line, drawn again");

  // More saves while it waits (a sheet typed in): none counts until they
  // stop, and then one does, the last word kept.
  rename("Lent study, week 3");
  await settle(10);
  rename("Lent study, week 4");
  await settle(10);
  assert.equal(itemLinks(live, "sheets")[1].textContent, "Lent study, week 2", "not while the saves come");
  await settle(500);
  assert.equal(itemLinks(live, "sheets")[1].textContent, "Lent study, week 4");
  assert.equal(book.reads - before, 2 * one, "three saves, two counts: one at once and one when they stopped");

  // A new collection and a note gone: the counts follow at once.
  book.records = [
    ...book.records.filter((r) => r.id !== "n2"),
    { id: "c3", kind: "collection", name: "Psalms in the NT", created: at, modified: "2026-11-28T00:00:00.000Z" },
  ];
  book.tell();
  await settle(10);
  assert.equal(aside(live, "notebook").textContent, ", 3");
  assert.equal(aside(live, "collections").textContent, ", 3");
  assert.deepEqual(itemLinks(live, "collections").map((a) => a.textContent), ["Psalms in the NT", "Advent series", "Gifts of the Spirit", "All collections"]);

  live.destroy();
  assert.equal(book.listening(), 0, "destroy stops listening");
  assert.equal(live.el.isConnected, false);
});

test("Notebook carries a dot while “What's new for you” has something, said in words to a screen reader; looking takes it away", async () => {
  resetDom("http://localhost/study/");
  const book = fakeStore();
  const side = createSidebar({ store: book });
  document.body.append(side.el);
  await side.refresh();
  const dot = row(side, "notebook").querySelector(".desk-side__dot");
  assert.equal(dot.hidden, false, "the change on Romans 4:7 touches the note there");
  assert.equal(dot.getAttribute("aria-hidden"), "true");
  assert.equal(dot.nextElementSibling.className, "sr-only");
  assert.equal(dot.nextElementSibling.textContent, ", One change touches your verses");
  // The notebook page opened ("last looked" moves on): the dot goes.
  book.meta.whatsNewSeen = "2026-08-01+1";
  book.tellMeta();
  await settle(500);
  assert.equal(dot.hidden, true);
  assert.equal(dot.nextElementSibling.textContent, "");
  side.destroy();
});

test("it folds and opens on the page's word; a menu open closes only when the fold changes", async () => {
  resetDom("http://localhost/study/");
  const side = createSidebar({ store: null, folded: true });
  document.body.append(side.el);
  assert.ok(side.el.classList.contains("desk-side--folded"), "folded from the start, as the page kept it");
  side.update({ folded: false });
  assert.equal(side.el.classList.contains("desk-side--folded"), false);
  side.newButton.click();
  assert.equal(openMenus().length, 1);
  side.update({ passage: "John 3" });
  side.update({ folded: false });
  assert.equal(openMenus().length, 1, "a new passage, or the same fold, leaves it open");
  side.update({ folded: true });
  assert.equal(openMenus().length, 0, "folding closes it");
  assert.equal(side.newButton.getAttribute("aria-expanded"), "false");
  assert.ok(side.el.classList.contains("desk-side--folded"));
  for (const r of side.el.querySelectorAll(".desk-side__place")) assert.ok(r.querySelector(".desk-side__word").textContent, "each icon keeps its word");
  // New… and Help fold to an icon over their words too (SD-46; Help's, Q273).
  for (const [b, name] of [[side.newButton, "new"], [side.helpButton, "help"]]) {
    assert.ok(b.querySelector(`.icon[data-icon="${name}"]`), `${name} has its icon`);
    assert.ok(b.querySelector(".desk-side__word").textContent, `${name} keeps its word`);
  }
  side.destroy();
});

test("the fold button: an icon alone at the sidebar's top, whose drawing, color, and name say what a press does (E257)", async () => {
  const asks = [];
  const side = await mount({ onFold: (f) => asks.push(f) });
  const fold = side.foldButton;
  const drawn = () => [fold.querySelector("svg").dataset.icon, fold.getAttribute("aria-label"), fold.getAttribute("data-tip"), fold.classList.contains("kit-icon--ink")];
  // Its own row, first in the sidebar, outside the list that scrolls.
  assert.ok(side.el.firstElementChild === fold.parentElement && fold.parentElement.className === "desk-side__top");
  assert.equal(fold.parentElement.children.length, 1, "nothing else on its row");
  assert.equal(fold.type, "button");
  assert.equal(fold.dataset.tour, "fold");
  assert.deepEqual([...fold.classList].slice(0, 3), ["kit-icon", "kit-icon--side", "desk-side__fold"]);
  assert.equal(fold.textContent, "", "no word under it or beside it");
  // Open: the arrow to the left, in the ink, “Fold sidebar.”
  assert.deepEqual(drawn(), ["sidebar-fold", "Fold sidebar", "Fold sidebar", true]);
  // The name says the state, so nothing else does.
  for (const a of ["aria-pressed", "aria-expanded"]) assert.equal(fold.hasAttribute(a), false, a);
  fold.focus();
  fold.click();
  assert.deepEqual(asks, [true], "it asks to fold");
  assert.deepEqual(drawn(), ["sidebar-fold", "Fold sidebar", "Fold sidebar", true], "the page answers, not the button");
  side.update({ folded: true });
  // Folded: the arrow to the right, in the kit's green, “Open sidebar.”
  assert.deepEqual(drawn(), ["sidebar-open", "Open sidebar", "Open sidebar", false]);
  assert.equal(fold.querySelectorAll("svg").length, 1);
  assert.ok(document.activeElement === fold, "one button, so focus stays on it");
  fold.click();
  assert.deepEqual(asks, [true, false], "and then to open");
  side.update({ folded: false });
  assert.deepEqual(drawn(), ["sidebar-fold", "Fold sidebar", "Fold sidebar", true]);
  side.destroy();
  // Folded from the start, as the page kept it.
  const kept = await mount({ folded: true });
  assert.equal(kept.foldButton.getAttribute("aria-label"), "Open sidebar");
  assert.equal(kept.foldButton.querySelector("svg").dataset.icon, "sidebar-open");
  kept.destroy();
});

test("New… is a menu of New sheet… and New collection…, by keyboard: focus on its first line, the arrows, and Escape back to New…", async () => {
  const made = [];
  const side = await mount({ onNew: (kind) => made.push(kind) });
  assert.equal(side.newButton.getAttribute("aria-haspopup"), "menu");
  assert.equal(side.newButton.querySelector(".desk-side__word").textContent, "New…");
  side.newButton.focus();
  side.newButton.click();
  const [menu] = openMenus();
  assert.equal(menu.getAttribute("aria-label"), "New");
  assert.equal(side.newButton.getAttribute("aria-expanded"), "true");
  const all = lines(menu);
  assert.deepEqual(all.map(label), ["New sheet…", "New collection…"]);
  for (const b of all) {
    assert.equal(b.tagName, "BUTTON", `${label(b)}: in this page (11d)`);
    assert.doesNotMatch(b.textContent, /new tab/);
  }
  assert.ok(document.activeElement === all[0], "focus on its first line");
  key("ArrowDown");
  assert.ok(document.activeElement === all[1]);
  key("ArrowDown");
  assert.ok(document.activeElement === all[0], "round to the first");
  key("End");
  assert.ok(document.activeElement === all[1]);
  key("Escape");
  assert.equal(openMenus().length, 0);
  assert.ok(document.activeElement === side.newButton, "focus back on New…");
  assert.equal(side.newButton.getAttribute("aria-expanded"), "false");
  // A line pressed closes the menu and tells the page which kind, whose list takes focus.
  side.newButton.click();
  lines(openMenus()[0])[0].click();
  assert.equal(openMenus().length, 0);
  side.newButton.click();
  lines(openMenus()[0])[1].click();
  assert.deepEqual(made, ["sheet", "collection"]);
  side.destroy();

  // Without onNew, each is a link to its list's address, which opens it there.
  const plain = await mount();
  plain.newButton.click();
  assert.deepEqual(lines(openMenus()[0]).map((a) => a.getAttribute("href")), ["/study/?sheets&new", "/study/?collections&new"]);
  plain.destroy();
});

test("Help has the help page, “Start here” (Study's tour), and feedback; Start here closes the menu and starts the tour", async () => {
  let tours = 0;
  const side = await mount({ startTour: () => tours++ });
  side.helpButton.click();
  const [menu] = openMenus();
  assert.equal(menu.getAttribute("aria-label"), "Help");
  const all = lines(menu);
  assert.deepEqual(all.map(label), ["Help for study tools", "Start here", FEEDBACK_LABEL]);
  assert.equal(all[0].getAttribute("href"), HELP_HREF);
  assert.equal(all[0].target, "_blank");
  assert.equal(all[1].tagName, "BUTTON");
  assert.equal(all[1].getAttribute("aria-label"), "Start here: take the tour");
  assert.equal(all[2].getAttribute("href"), FEEDBACK_HREF);
  assert.equal(all[2].target, "_blank");
  assert.equal(all[2].rel, "noopener noreferrer");
  assert.ok(document.activeElement === all[0]);
  key("ArrowDown");
  assert.ok(document.activeElement === all[1]);
  document.activeElement.click();
  assert.equal(tours, 1);
  assert.equal(openMenus().length, 0);
  assert.equal(side.helpButton.getAttribute("aria-expanded"), "false");
  side.destroy();
});

test("one foot menu at a time: its button shuts it, the other's opens in its place, and a press, a scroll, a resize, or Tab elsewhere closes it", async () => {
  const side = await mount();
  side.newButton.click();
  side.newButton.click();
  assert.equal(openMenus().length, 0, "its own button shuts it");
  side.newButton.click();
  side.helpButton.click();
  assert.equal(openMenus().length, 1);
  assert.equal(openMenus()[0].getAttribute("aria-label"), "Help");
  assert.equal(side.newButton.getAttribute("aria-expanded"), "false");
  assert.equal(side.helpButton.getAttribute("aria-expanded"), "true");

  const menu = openMenus()[0];
  menu.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  side.helpButton.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  menu.dispatchEvent(new Event("scroll"));
  assert.equal(openMenus().length, 1, "a press on it or its button, or a scroll inside it, leaves it open");
  document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  assert.equal(openMenus().length, 0, "a press elsewhere");
  assert.equal(side.helpButton.getAttribute("aria-expanded"), "false");

  side.newButton.click();
  document.dispatchEvent(new Event("scroll"));
  assert.equal(openMenus().length, 0, "a scroll of the page");
  side.newButton.click();
  window.dispatchEvent(new Event("resize"));
  assert.equal(openMenus().length, 0, "a resize");
  side.newButton.click();
  key("Tab");
  assert.equal(openMenus().length, 0, "Tab out of it");
  assert.equal(side.newButton.getAttribute("aria-expanded"), "false");
  side.destroy();
});

test("the stage badge says DESK_STAGE once, in the foot, and is not drawn for an empty stage", async () => {
  resetDom("http://localhost/study/");
  const badge = (stage) => {
    const side = createSidebar({ store: null, ...(stage === undefined ? {} : { stage }) });
    const b = side.el.querySelector(".desk-side__stage");
    const out = b ? { text: b.textContent, word: b.querySelector(".desk-side__badge").textContent, inFoot: b.parentElement.classList.contains("desk-side__foot") } : null;
    side.destroy();
    return out;
  };
  assert.deepEqual(badge("preview"), { text: "Study is in Preview", word: "Preview", inFoot: true });
  assert.deepEqual(badge("beta"), { text: "Study is in Beta", word: "Beta", inFoot: true });
  assert.equal(badge(""), null, "nothing for an empty stage");
  // Help's feedback line follows the stage: none, and it says only what it does (queue Q261).
  const bare = createSidebar({ store: null, stage: "" });
  bare.helpButton.click();
  assert.equal(label(lines(openMenus()[0]).at(-1)), "Send feedback");
  bare.closeMenu();
  bare.destroy();
  assert.equal(badge("  "), null);
  assert.equal(Boolean(badge()), Boolean(DESK_STAGE.trim()), "the default is DESK_STAGE's");
  if (DESK_STAGE.trim()) assert.equal(badge().word.toLowerCase(), DESK_STAGE.trim().toLowerCase());
});

test("the foot: New… and Help, the badge, then the Notebook's foot line, which a browser keeping no notebook doesn't draw", async () => {
  const side = await mount();
  const foot = side.el.querySelector(".desk-side__foot");
  assert.ok(foot.parentElement === side.el && side.el.lastElementChild === foot, "at the sidebar's foot");
  const kids = [...foot.children].map((c) => c.className);
  assert.deepEqual(kids, ["desk-side__commands", "desk-side__stage", "desk-panel__foot"]);
  assert.deepEqual([...foot.querySelector(".desk-side__commands").children].map((b) => b.querySelector(".desk-side__word").textContent), ["New…", "Help"]);
  const line = foot.querySelector(".desk-panel__foot");
  assert.equal(line.hidden, false);
  assert.equal(line.querySelector(".desk-panel__foot-text").textContent, KEPT_HERE);
  const backUp = line.querySelector(".desk-panel__backup");
  assert.equal(backUp.hidden, false, "a notebook with records can be backed up");
  assert.equal(backUp.textContent, BACK_UP);
  assert.equal(backUp.localName, "button", "it opens the Back up window");
  assert.ok(line.querySelector("[data-desk-sync-slot]"), "the sync's slot, as the panel's");
  side.destroy();

  // placed() tells the sync its slot is in the page.
  let told = 0;
  const hear = () => told++;
  document.addEventListener(SLOT_EVENT, hear);
  const again = createSidebar({ store: fakeStore() });
  document.body.append(again.el);
  again.placed();
  assert.equal(told, 1);
  document.removeEventListener(SLOT_EVENT, hear);
  again.destroy();

  resetDom("http://localhost/study/");
  const none = createSidebar({ store: null });
  document.body.append(none.el);
  await none.refresh();
  assert.equal(none.el.querySelector(".desk-panel__foot").hidden, true);
  for (const k of ["notebook", "sheets", "collections"]) assert.equal(aside(none, k).textContent, "", `${k}: nothing counted`);
  none.destroy();
});

/* ── Start here at its head (NX-19, NX-20; Phase 13b) ────────────── */

const DESK_TOUR = "lit-desk-page-tour";
const startLine = (side) => side.el.querySelector(".desk-side__start");

test("Start here heads the sidebar until Study's tour is taken, and its filled button starts the tour in place", async () => {
  localStorage.removeItem(DESK_TOUR);
  let tours = 0;
  const side = await mount({ startTour: () => tours++ });
  const start = startLine(side);
  assert.equal(side.el.children[1] === start, true, "under the fold button, above the places");
  assert.equal(start.nextElementSibling === side.el.querySelector(".desk-side__places"), true);
  assert.equal(start.hidden, false);
  assert.equal(start.classList.contains("desk-start"), true, "the Notebook's line, drawn by first-use.js");
  const take = start.querySelector(".desk-start__take");
  assert.equal(take.textContent, "Take the tour");
  assert.equal(take.classList.contains("kit-btn--filled"), true);
  take.click();
  assert.equal(tours, 1);
  side.destroy();
});

test("Start here stands aside while the notebook holds nothing a reader made, and comes back with the first record", async () => {
  localStorage.removeItem(DESK_TOUR);
  resetDom("http://localhost/study/");
  const store = fakeStore([
    { id: "t1", kind: "trash", deletedAt: at, record: { id: "n0", kind: "note" }, created: at, modified: at },
    { id: "p1", kind: "place", name: "", bookKey: "john", chapter: 3, verse: 1, created: at, modified: at },
  ]);
  const side = createSidebar({ store });
  document.body.append(side.el);
  side.placed();
  await side.refresh();
  assert.equal(startLine(side).hidden, true, "the Notebook tab's empty state offers the tour meanwhile (AC-01)");
  store.records = RECORDS;
  await side.refresh();
  assert.equal(startLine(side).hidden, false);
  store.records = [];
  await side.refresh();
  assert.equal(startLine(side).hidden, true);
  side.destroy();
});

test("Start here goes once Study's tour is seen or declined, and the notebook tour's list says nothing about it", async () => {
  localStorage.setItem("lit-desk-tour", JSON.stringify(["actions", "never"]));
  localStorage.setItem(DESK_TOUR, JSON.stringify(["panes"]));
  const seen = await mount();
  assert.equal(startLine(seen).hidden, true);
  seen.destroy();

  localStorage.setItem(DESK_TOUR, JSON.stringify(["never"]));
  const declined = await mount();
  assert.equal(startLine(declined).hidden, true);
  declined.destroy();

  localStorage.removeItem(DESK_TOUR);
  const fresh = await mount();
  assert.equal(startLine(fresh).hidden, false, "the notebook tour taken and declined: Study's is still new");
  fresh.destroy();
  localStorage.removeItem("lit-desk-tour");
});

test("“I know my way around” writes Study's never marker, takes the line away, and hands focus to Help, where the tour stays", async () => {
  localStorage.removeItem(DESK_TOUR);
  localStorage.removeItem("lit-desk-tour");
  const side = await mount();
  startLine(side).querySelector(".desk-start__skip").click();
  assert.deepEqual(JSON.parse(localStorage.getItem(DESK_TOUR)), ["never"]);
  assert.equal(localStorage.getItem("lit-desk-tour"), null);
  assert.equal(startLine(side).hidden, true);
  assert.equal(document.activeElement === side.helpButton, true);
  // Help's own "Start here" stays.
  side.helpButton.click();
  assert.deepEqual(lines(openMenus()[0]).map(label), ["Help for study tools", "Start here", FEEDBACK_LABEL]);
  side.destroy();
  localStorage.removeItem(DESK_TOUR);
});

test("with no notebook in this browser, Start here still offers the tour", async () => {
  localStorage.removeItem(DESK_TOUR);
  resetDom("http://localhost/study/");
  const side = createSidebar({ store: null });
  document.body.append(side.el);
  await side.refresh();
  assert.equal(startLine(side).hidden, false, "no Notes empty state stands for it, since Notes says why it keeps nothing");
  side.destroy();
});

test("a wheel over the sidebar is the page's: its list never contains its scrolling (BVJ, 2026-12-01)", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/styles/desk-frame.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.match(css, /\.desk-side__places \{[^}]*overflow-y: auto;/);
  assert.doesNotMatch(css, /overscroll-behavior/, "nothing in the title row or the sidebar keeps a wheel from the page");
});

// Measured in Chrome, 2026-12-02: "1 Thessalonians 5" cut Scripture's name to
// "Script…", and in OpenDyslexic 22 of the 27 books' passages cut it.
test("a long passage doesn't cut Scripture's name: it comes closer first, and in OpenDyslexic it stands under the name", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/styles/desk-frame.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.match(css, /\n\.desk-side__aside \{\s*flex: 1 0 auto;\s*margin-left: calc\(-1 \* var\(--space-2\)\);/);
  const row = 'html[data-font="dyslexic"] .desk-side:not(.desk-side--folded) .desk-side__place[data-place="scripture"]';
  const body = (selector) => css.split(`\n${selector} {`)[1]?.split("}")[0] ?? "";
  assert.match(body(row), /display: grid;\s*grid-template-columns: auto 1fr;/);
  assert.match(body(`${row} .desk-side__aside`), /grid-column: 2;\s*margin-left: 0;\s*text-align: left;/);
});

test("folded, the sidebar has no room for Start here (desk-frame.css)", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/styles/desk-frame.css", import.meta.url), "utf8");
  assert.match(css, /\.desk-side--folded \.desk-start\s*\{\s*display:\s*none;\s*\}/);
});

test("the fold button's look: the rows' height, and 44 on touch; the ink only while open; in view whatever scrolls (desk-frame.css, kit.css)", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const kit = read("../src/styles/kit.css");
  assert.match(kit, /\n\.kit-icon--side \{\s*min-width: calc\(var\(--target-sidebar\) \+ var\(--space-2\)\);\s*min-height: var\(--target-sidebar\);\s*\}/);
  assert.ok(kit.indexOf("\n.kit-icon--side {") < kit.indexOf("@media (pointer: coarse)"), "the touch rule follows it, so a finger's is 44");
  assert.match(kit, /\n\.kit-icon--ink \{\s*color: var\(--color-text\);\s*\}/);
  assert.ok(kit.indexOf("\n.kit-icon--ink {") > kit.indexOf("\n:is(.kit-btn--plain, .kit-icon,"), "after the plain level's green");
  const frame = read("../src/styles/desk-frame.css");
  assert.match(frame, /\n\.desk-side__top \{\s*display: flex;\s*flex: none;\s*justify-content: flex-end;/);
  assert.match(frame, /\n\.desk-side--folded \.desk-side__fold \{\s*flex: 1 1 auto;\s*\}/, "folded, as wide as the strip, its icon in the middle");
});

test("each part a tour points at has its name", async () => {
  const side = await mount();
  assert.equal(side.el.dataset.tour, "sidebar");
  assert.deepEqual(
    [...side.el.querySelectorAll(".desk-side__place")].map((r) => r.dataset.tour),
    ["place-scripture", "place-notebook", "place-sheets", "place-collections", "place-labels", "place-trash"],
  );
  assert.equal(side.newButton.dataset.tour, "new");
  assert.equal(side.helpButton.dataset.tour, "help");
  assert.equal(side.foldButton.dataset.tour, "fold");
  side.destroy();
});
