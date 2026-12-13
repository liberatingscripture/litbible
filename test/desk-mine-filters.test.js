// test/desk-mine-filters.test.js
//
// A chapter's Notes (tab-mine.js, the Notebook panel's tab and Study's Notes
// tab) narrows and orders as the Notebook place does (BDR's E238; BVJ,
// 2026-12-01, Q414): Kind ▾, Color ▾, Label ▾, and the order, the place's own
// menus (list-menus.js), over the chapter's marks and its pinned footnotes.
// What these guard: when the row shows; that Label ▾ offers only the labels
// here; that a pick narrows the rows, the pins, and the count, and says so;
// that the choices hold as the chapter in view changes, a chapter they leave
// empty saying so without "Show me how"; newest first; and where focus goes
// when a pick takes its button away.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";

const { createMineTab } = await import("../src/scripts/desk/tab-mine.js");

let seq = 0;
/** A record kept on day `day` of November 2026. */
const make = (kind, fields, day = "01") =>
  createRecord(kind, fields, {
    now: `2026-11-${day}T12:00:00.000Z`,
    client: "web/test",
    contentVersion: "v1",
    id: `00000000-0000-4000-8000-${String(++seq).padStart(12, "0")}`,
  });
const quote = (exact) => ({ exact, prefix: "", suffix: "" });

const ADVENT = make("label", { name: "Advent" });
const LENT = make("label", { name: "Lent" });
// John 3: a note, two highlights, a bookmark, a saved passage (labeled), and a pinned footnote, kept on six days.
const N1 = make("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "God's love", marker: "note" }, "01");
const H2 = make("highlight", { bookKey: "john", chapter: 3, verse: 20, endVerse: 20, color: "green", quote: quote("hates the light") }, "02");
const H1 = make("highlight", { bookKey: "john", chapter: 3, verse: 5, endVerse: 5, color: "yellow", quote: quote("born of water") }, "03");
const B2 = make("bookmark", { bookKey: "john", chapter: 3, verse: 30 }, "04");
const B1 = make("savedPassage", { bookKey: "john", chapter: 3, verse: 2, labels: [ADVENT.id] }, "05");
const P1 = make("footnotePin", { bookKey: "john", chapter: 3, verse: 10, footnote: "Or from above." }, "06");
// John 4: a note, a saved passage labeled Lent, and a pinned footnote; no highlight.
const N2 = make("note", { bookKey: "john", chapter: 4, verse: 7, endVerse: 7, body: "Living water", marker: "note" }, "07");
const B3 = make("savedPassage", { bookKey: "john", chapter: 4, verse: 1, labels: [LENT.id] }, "08");
const P2 = make("footnotePin", { bookKey: "john", chapter: 4, verse: 3, footnote: "Or Judea." }, "10");
// John 5: one note.
const N3 = make("note", { bookKey: "john", chapter: 5, verse: 1, endVerse: 1, body: "A feast", marker: "note" }, "09");
const ALL = [ADVENT, LENT, N1, H1, H2, B1, B2, P1, N2, B3, P2, N3];

function fakeStore(records) {
  return {
    all: async () => records,
    byChapter: async (bookKey, chapter) => records.filter((r) => r.bookKey === bookKey && r.chapter === chapter),
    subscribe: () => () => {},
    lastEntry: () => null,
  };
}

const at = (chapter) => ({ bookKey: "john", chapter, label: `John ${chapter}` });
// As the Notebook panel's (panel.js): the chapter in view.
const scope = {
  label: "John 3",
  dynamic: true,
  empty: (p) => `Nothing kept in ${(p ?? at(3)).label} yet.`,
  load: async (st, p) => {
    const where = p ?? at(3);
    return st.byChapter(where.bookKey, where.chapter);
  },
};

let open = [];
beforeEach(() => {
  for (const t of open) {
    t.destroy();
    t.el.remove();
  }
  open = [];
});

/** The panel's Notes at John `chapter`, or with `everything`, the list of the whole notebook. */
async function openTab({ chapter = 3, everything = false } = {}) {
  const tab = everything
    ? createMineTab({ store: fakeStore(ALL), storeError: null, visible: () => true })
    : createMineTab({
        store: fakeStore(ALL),
        storeError: null,
        visible: () => true,
        inPanel: true,
        scope,
        emptyAction: { label: "Show me how", run: () => {} },
      });
  document.body.append(tab.el);
  open.push(tab);
  if (!everything) tab.follow(at(chapter));
  await tab.render();
  return tab;
}

async function goTo(tab, chapter) {
  tab.follow(at(chapter));
  await tab.render();
}

const row = (tab) => tab.el.querySelector(".desk-mine__filters");
const button = (tab, key) => tab.el.querySelector(key === "sort" ? "[data-sort]" : `[data-filter="${key}"]`);
const words = (b) => b.querySelector("span").textContent;
const ids = (tab) => [...tab.el.querySelectorAll(":scope > .desk-list > .desk-item")].map((li) => li.dataset.id);
const pinIds = (tab) => [...tab.el.querySelectorAll(".desk-mine__pin-list > .desk-item")].map((li) => li.dataset.id);
const count = (tab) => {
  const line = tab.el.querySelector(".desk-mine__count");
  return line.hidden ? null : line.textContent;
};
const status = (tab) => tab.el.querySelector("[data-mine-status]").textContent;
const menuOf = (b) => document.getElementById(b.getAttribute("aria-controls"));
const lines = (b) => [...menuOf(b).querySelectorAll('[role="menuitemradio"]')];
const choices = (b) => lines(b).map((l) => [l.querySelector(".desk-title__label").textContent, l.querySelector(".desk-pane__menu-count")?.textContent ?? null]);

/** Open `key`'s menu and pick the line saying `label`. */
async function pick(tab, key, label) {
  const b = button(tab, key);
  b.click();
  const line = lines(b).find((l) => l.querySelector(".desk-title__label").textContent === label);
  assert.ok(line, `“${label}” is offered`);
  line.click();
  await settle(5);
}

test("over a chapter of two marks or more, a row of Kind ▾, Color ▾, Label ▾, and the order heads the list (Q414)", async () => {
  const tab = await openTab();
  assert.equal(row(tab).hidden, false);
  assert.equal(row(tab).getAttribute("role"), "group");
  assert.equal(row(tab).getAttribute("aria-label"), "Filter and sort");
  const shown = [...row(tab).querySelectorAll("button")].filter((b) => !b.hidden);
  assert.deepEqual(shown.map(words), ["Kind", "Color", "Label", "Sort by: Book"]);
  assert.ok(shown.every((b) => b.getAttribute("aria-haspopup") === "menu" && b.getAttribute("aria-expanded") === "false"), "each a menu's button");
  assert.equal(button(tab, "sort").getAttribute("aria-label"), "Sort by: Book");
  assert.equal(button(tab, "kind").getAttribute("aria-label"), null, "a filter choosing nothing is named by its words");
  assert.equal(tab.el.querySelectorAll("input, select, textarea").length, 0, "no words field: that is the Notebook's");
  assert.ok(row(tab).compareDocumentPosition(tab.el.querySelector(".desk-mine__count")) & window.Node.DOCUMENT_POSITION_FOLLOWING, "over the count");
  assert.deepEqual(ids(tab), [B1.id, H1.id, N1.id, H2.id, B2.id], "in Bible order");
  assert.deepEqual(pinIds(tab), [P1.id]);
  assert.equal(count(tab), "1 note, 2 highlights, 1 bookmark, 1 saved passage.");
});

test("one mark and no filter: no row; a chapter with no highlight has no Color ▾ (Q414)", async () => {
  const tab = await openTab({ chapter: 5 });
  assert.equal(row(tab).hidden, true, "nothing to narrow or order");
  await goTo(tab, 4);
  assert.equal(row(tab).hidden, false);
  assert.equal(button(tab, "color").hidden, true);
  assert.equal(button(tab, "kind").hidden, false);
});

test("Label ▾ offers only the labels on this chapter's saved passages and saved footnotes, counting them (Q414, E324)", async () => {
  const tab = await openTab();
  button(tab, "labelId").click();
  assert.deepEqual(choices(button(tab, "labelId")), [["All labels", "2"], ["Advent", "1"]], "Lent is on John 4's saved passage, not here; the saved footnote counts among what takes labels");
  button(tab, "labelId").click();
  assert.equal(menuOf(button(tab, "labelId")), null, "a second press closes it");
  await goTo(tab, 4);
  button(tab, "labelId").click();
  assert.deepEqual(choices(button(tab, "labelId")), [["All labels", "2"], ["Lent", "1"]]);
});

test("a kind narrows the rows, the pinned footnotes, and the count, and says what is left (Q414)", async () => {
  const tab = await openTab();
  const kind = button(tab, "kind");
  kind.click();
  assert.deepEqual(choices(kind), [
    ["All kinds", "6"],
    ["Notes", "1"],
    ["Highlights", "2"],
    ["Bookmarks", "1"],
    ["Saved passages", "1"],
    ["Saved footnotes", "1"],
  ]);
  assert.equal(document.activeElement, lines(kind)[0], "focus starts on the choice in force");
  lines(kind)[2].click();
  await settle(5);
  assert.deepEqual(ids(tab), [H1.id, H2.id]);
  assert.deepEqual(pinIds(tab), []);
  assert.equal(tab.el.querySelector(".desk-mine__pins").hidden, true);
  assert.equal(count(tab), "2 highlights.");
  assert.equal(words(kind), "Highlights");
  assert.equal(kind.getAttribute("aria-label"), "Kind: Highlights");
  assert.equal(document.activeElement, kind, "focus goes back to the menu's button");
  await settle(650);
  assert.equal(status(tab), "2 highlights.", "and the change is said");

  await pick(tab, "color", "Green");
  assert.deepEqual(ids(tab), [H2.id], "a color keeps highlights");
  assert.equal(words(button(tab, "color")), "Green");

  await pick(tab, "kind", "Saved footnotes");
  assert.deepEqual(ids(tab), [], "a pinned footnote has no color, so the color goes");
  assert.equal(button(tab, "color").querySelector("span").textContent, "Color");
  assert.deepEqual(pinIds(tab), [P1.id]);
  assert.equal(count(tab), null, "the pins' group heading counts them");
  assert.equal(tab.el.querySelector(".desk-panel__empty").hidden, true, "the pins are what is listed");
  await settle(650);
  assert.equal(status(tab), "1 saved footnote.");
});

test("the choices hold as the chapter in view changes; one they leave empty says so, with no “Show me how” (Q414)", async () => {
  const tab = await openTab();
  await pick(tab, "kind", "Highlights");
  await goTo(tab, 4);
  assert.deepEqual(ids(tab), []);
  assert.deepEqual(pinIds(tab), []);
  assert.equal(row(tab).hidden, false, "the row stays while a filter is on");
  const kind = button(tab, "kind");
  assert.equal(words(kind), "Highlights", "still named, though John 4 has none");
  kind.click();
  assert.deepEqual(choices(kind), [
    ["All kinds", "3"],
    ["Notes", "1"],
    ["Saved passages", "1"],
    ["Saved footnotes", "1"],
    ["Highlights", "0"],
  ]);
  kind.click();
  const empty = tab.el.querySelector(".desk-panel__empty");
  assert.equal(empty.hidden, false);
  assert.equal(empty.textContent, "Nothing matches. Clear a filter to see more.");
  assert.equal(tab.el.querySelector(".desk-mine__how").hidden, true, "Show me how is for a chapter holding nothing");
  await pick(tab, "kind", "All kinds");
  assert.deepEqual(ids(tab), [B3.id, N2.id]);
  assert.deepEqual(pinIds(tab), [P2.id]);
  assert.equal(empty.hidden, true);

  await goTo(tab, 6);
  assert.equal(row(tab).hidden, true, "a chapter holding nothing has no row");
  assert.equal(empty.textContent, "Nothing kept in John 6 yet.");
  assert.equal(tab.el.querySelector(".desk-mine__how").hidden, false);
});

test("Sort by: Newest orders the rows by when they were kept, with no heading; a filter keeps it, and Book puts them back (Q414, E323)", async () => {
  const tab = await openTab({ everything: true });
  const headings = () => [...tab.el.querySelectorAll(".desk-mine__heading")].map((h) => h.textContent);
  assert.deepEqual(headings(), ["John 3", "John 4", "John 5"], "Bible order names the chapters");
  assert.deepEqual(pinIds(tab), [P1.id, P2.id]);
  const sort = button(tab, "sort");
  sort.click();
  assert.deepEqual(choices(sort), [["Newest", null], ["Book", null]], "the iOS app's order (E323)");
  assert.equal(document.activeElement, lines(sort)[1], "focus starts on the order in force");
  lines(sort)[0].click();
  await settle(5);
  assert.deepEqual(ids(tab), [N3.id, B3.id, N2.id, B1.id, B2.id, H1.id, H2.id, N1.id]);
  assert.deepEqual(headings(), [], "one run of rows");
  assert.deepEqual(pinIds(tab), [P2.id, P1.id], "the pins too");
  assert.equal(words(sort), "Sort by: Newest");
  assert.equal(sort.getAttribute("aria-label"), "Sort by: Newest");
  assert.equal(document.activeElement, sort);

  await pick(tab, "kind", "Notes");
  assert.deepEqual(ids(tab), [N3.id, N2.id, N1.id]);
  await pick(tab, "sort", "Book");
  assert.deepEqual(ids(tab), [N1.id, N2.id, N3.id]);
  assert.deepEqual(headings(), ["John 3", "John 4", "John 5"]);
});

test("showLabel narrows the list to one label, lets go of what else narrowed it, and puts focus on Label ▾ (E255)", async () => {
  const tab = await openTab();
  await pick(tab, "color", "Yellow");
  assert.deepEqual(ids(tab), [H1.id]);
  assert.equal(await tab.showLabel(ADVENT.id), true);
  assert.deepEqual(ids(tab), [B1.id]);
  assert.equal(words(button(tab, "labelId")), "Advent");
  assert.equal(words(button(tab, "color")), "Color", "the color let go");
  assert.ok(document.activeElement === button(tab, "labelId"));
  await settle(700);
  assert.equal(status(tab), "1 saved passage.", "what is left is said");
  // Label ▾ is the way back.
  await pick(tab, "labelId", "All labels");
  assert.deepEqual(ids(tab), [B1.id, H1.id, N1.id, H2.id, B2.id]);
});

test("showLabel where the chapter holds nothing with the label says so, and where it holds nothing at all is false (E255)", async () => {
  const tab = await openTab({ chapter: 5 });
  assert.equal(await tab.showLabel(ADVENT.id), true, "John 5's one note is left out");
  assert.deepEqual(ids(tab), []);
  assert.equal(words(button(tab, "labelId")), "Advent");
  const nothing = await openTab({ chapter: 6 });
  assert.equal(await nothing.showLabel(ADVENT.id), false, "no row of menus to hold it");
});

test("clearing the last filter over a chapter of one mark takes the row away, and focus goes to that mark (Q414)", async () => {
  const tab = await openTab();
  await pick(tab, "kind", "Notes");
  await goTo(tab, 5);
  assert.equal(row(tab).hidden, false, "a filter on keeps the row over one mark");
  assert.deepEqual(ids(tab), [N3.id]);
  await pick(tab, "kind", "All kinds");
  assert.equal(row(tab).hidden, true);
  assert.equal(document.activeElement, tab.el.querySelector(`.desk-item[data-id="${N3.id}"] a.desk-item__ref`));
});

test("clearing a color where nothing here is highlighted takes Color ▾ away, and focus goes to Kind ▾ (Q414)", async () => {
  const tab = await openTab();
  await pick(tab, "color", "Yellow");
  assert.deepEqual(ids(tab), [H1.id]);
  await goTo(tab, 4);
  assert.equal(button(tab, "color").hidden, false, "shown while its choice is in force");
  assert.equal(words(button(tab, "color")), "Yellow");
  await pick(tab, "color", "All colors");
  assert.equal(button(tab, "color").hidden, true);
  assert.equal(document.activeElement, button(tab, "kind"));
  assert.deepEqual(ids(tab), [B3.id, N2.id]);
});

test("a label deleted while it filters lets go, and closing the tab closes its open menu (Q414)", async () => {
  const records = [...ALL];
  const store = fakeStore(records);
  const tab = createMineTab({ store, storeError: null, visible: () => true, inPanel: true, scope });
  document.body.append(tab.el);
  open.push(tab);
  tab.follow(at(3));
  await tab.render();
  await pick(tab, "labelId", "Advent");
  assert.deepEqual(ids(tab), [B1.id]);
  records.splice(records.indexOf(ADVENT), 1);
  await tab.render();
  assert.equal(button(tab, "labelId").hidden, true, "no label is left here to offer");
  assert.deepEqual(ids(tab), [B1.id, H1.id, N1.id, H2.id, B2.id], "every row is back");
  assert.equal(row(tab).hidden, false);

  button(tab, "kind").click();
  const id = button(tab, "kind").getAttribute("aria-controls");
  assert.ok(document.getElementById(id));
  tab.destroy();
  assert.equal(document.getElementById(id), null);
});
