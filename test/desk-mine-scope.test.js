// Notes (tab-mine.js) driven in a browser DOM: E118 (no "Open all" / "Close
// all"; a pinned footnote has the caret a note has), E119's "This chapter /
// Everything" choice, which tab-mine.js still draws for a page that asks for
// it, and Study's Notes tab, which since Featherboa's Phase 9b is the
// Notebook panel's list of one chapter (ST-69), following the LIT tab, and
// since Phase 13b is Study's empty state while the notebook holds nothing
// (AC-01, AC-05).

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";

const { createMineTab } = await import("../src/scripts/desk/tab-mine.js");

const ctx = () => ({ now: "2026-11-09T12:00:00.000Z", client: "web/test", contentVersion: "v1" });
const note = (bookKey, chapter, body) =>
  createRecord("note", { bookKey, chapter, verse: 1, endVerse: 1, body, marker: "note" }, ctx());
const pin = (bookKey, chapter, footnote) =>
  createRecord("footnotePin", { bookKey, chapter, verse: 2, footnote }, ctx());

function fakeStore(records) {
  return {
    all: async () => records,
    byChapter: async (bookKey, chapter) => records.filter((r) => r.bookKey === bookKey && r.chapter === chapter),
    subscribe: () => () => {},
    lastEntry: () => null,
  };
}

const bodies = (tab) => [...tab.el.querySelectorAll(".desk-list:not(.desk-mine__pin-list) .desk-item")].map((r) => r.textContent);

test("My Notes has no Open all or Close all, and a stored lit-desk-list is ignored", async () => {
  window.localStorage.setItem("lit-desk-list", "full");
  const tab = createMineTab({ store: fakeStore([note("john", 3, "light")]), storeError: null, visible: () => true });
  document.body.append(tab.el);
  await tab.render();
  assert.equal(tab.el.querySelector(".desk-mine__all"), null);
  assert.ok(!/Open all|Close all/.test(tab.el.textContent));
  assert.equal(document.documentElement.getAttribute("data-desk-list"), null);
  tab.destroy();
  tab.el.remove();
});

test("a pinned footnote that is cut shows a caret that opens that one for the visit", async () => {
  const proto = window.HTMLElement.prototype;
  const cut = (node) => node.classList?.contains("desk-item__pin-text");
  Object.defineProperty(proto, "scrollHeight", { configurable: true, get() { return cut(this) ? 100 : 0; } });
  Object.defineProperty(proto, "clientHeight", { configurable: true, get() { return cut(this) ? 40 : 0; } });
  try {
    const tab = createMineTab({
      store: fakeStore([pin("john", 3, "A long pinned footnote."), pin("john", 4, "Another.")]),
      storeError: null,
     
      visible: () => true,
    });
    document.body.append(tab.el);
    await tab.render();
    await settle(30);
    const rows = [...tab.el.querySelectorAll(".desk-item__pin-row")];
    assert.equal(rows.length, 2);
    const caret = rows[0].querySelector(".desk-item__more");
    assert.equal(caret.hidden, false, "shown because the text is cut");
    assert.equal(caret.getAttribute("aria-expanded"), "false");
    caret.click();
    assert.equal(caret.getAttribute("aria-expanded"), "true");
    assert.ok(rows[0].classList.contains("desk-item__pin-row--open"));
    assert.ok(!rows[1].classList.contains("desk-item__pin-row--open"), "only that one opens");
    tab.destroy();
    tab.el.remove();
  } finally {
    delete proto.scrollHeight;
    delete proto.clientHeight;
  }
});

test("a pin that is not cut has no caret", async () => {
  const tab = createMineTab({ store: fakeStore([pin("john", 3, "Short.")]), storeError: null, visible: () => true });
  document.body.append(tab.el);
  await tab.render();
  await settle(30);
  assert.equal(tab.el.querySelector(".desk-item__pin-row .desk-item__more").hidden, true);
  tab.destroy();
  tab.el.remove();
});

function paneScopeOptions(chosen) {
  return {
    label: "This chapter",
    dynamic: true,
    start: "everything",
    onChoose: (s) => chosen.push(s),
    empty: (p) => `Nothing kept in ${p ? `${p.bookKey} ${p.chapter}` : "?"}.`,
    load: async (st, p) => (p ? st.byChapter(p.bookKey, p.chapter) : []),
  };
}

test("the pane starts on Everything, switches to This chapter, and redraws when the leading pane changes chapter", async () => {
  const records = [note("john", 3, "in john three"), note("john", 4, "in john four"), pin("john", 3, "pin in three")];
  const chosen = [];
  const tab = createMineTab({
    store: fakeStore(records),
    storeError: null,
   
    visible: () => true,
    scope: paneScopeOptions(chosen),
  });
  document.body.append(tab.el);
  tab.follow({ bookKey: "john", chapter: 3, verse: 1 });
  await tab.render();
  await settle();
  const radios = [...tab.el.querySelectorAll(".desk-mine__scope input")];
  assert.equal(radios.length, 2);
  assert.equal(radios[1].checked, true, "Everything is chosen");
  assert.equal(bodies(tab).length, 2);

  radios[0].checked = true;
  radios[0].dispatchEvent(new window.Event("change", { bubbles: true }));
  await settle(10);
  assert.deepEqual(chosen, ["chapter"]);
  assert.equal(bodies(tab).length, 1);
  assert.ok(bodies(tab)[0].includes("in john three"));
  assert.equal(tab.el.querySelector(".desk-mine__pins").hidden, false, "the pin of this chapter follows the scope");

  tab.follow({ bookKey: "john", chapter: 4, verse: 1 });
  await settle(10);
  assert.ok(bodies(tab)[0].includes("in john four"), "redrawn for the new chapter");
  assert.equal(tab.el.querySelector(".desk-mine__pins").hidden, true, "no pin in chapter 4");

  // A move inside the same chapter redraws nothing new.
  const before = tab.el.querySelector(".desk-list:not(.desk-mine__pin-list)").firstElementChild;
  tab.follow({ bookKey: "john", chapter: 4, verse: 9 });
  await settle(10);
  assert.ok(tab.el.querySelector(".desk-list:not(.desk-mine__pin-list)").firstElementChild === before);

  tab.follow({ bookKey: "john", chapter: 5, verse: 1 });
  await settle(10);
  assert.equal(bodies(tab).length, 0);
  assert.equal(tab.el.querySelector(".desk-panel__empty").textContent, "Nothing kept in john 5.");
  tab.destroy();
  tab.el.remove();
});

test("a pane starting on This chapter, and the panel's own scope, still work", async () => {
  const records = [note("john", 3, "three"), note("john", 4, "four")];
  const tab = createMineTab({
    store: fakeStore(records),
    storeError: null,
   
    visible: () => true,
    scope: { ...paneScopeOptions([]), start: "chapter" },
  });
  document.body.append(tab.el);
  tab.follow({ bookKey: "john", chapter: 4 });
  await tab.render();
  assert.equal(bodies(tab).length, 1);
  assert.ok(tab.el.querySelector('.desk-mine__scope input[value="chapter"]').checked);
  tab.destroy();
  tab.el.remove();

  // The panel: no `dynamic`, so a followed passage never redraws it.
  const panel = createMineTab({
    store: fakeStore(records),
    storeError: null,
   
    visible: () => true,
    scope: { label: "John 3", empty: "none", load: async (st) => st.byChapter("john", 3) },
  });
  document.body.append(panel.el);
  await panel.render();
  assert.equal(bodies(panel).length, 1);
  panel.follow({ bookKey: "john", chapter: 4 });
  await settle(10);
  assert.ok(bodies(panel)[0].includes("three"));
  panel.destroy();
  panel.el.remove();
});

test("AC-01, AC-05: while the notebook holds nothing, Study's Notes tab is the empty state, first, in place of its head and its empty line", async () => {
  const { mountPane } = await import("../src/scripts/desk/desk-panes.js");
  // Only what was deleted: a trash record, as the store keeps one.
  const at = "2026-11-09T12:00:00.000Z";
  const records = [{ id: "t1", kind: "trash", deletedAt: at, record: { id: "n0", kind: "note" }, created: at, modified: at }];
  const store = fakeStore(records);
  const subs = new Set();
  store.subscribe = (fn) => (subs.add(fn), () => subs.delete(fn));
  store.getMeta = async () => undefined;
  const asked = [];
  const env = {
    store, storeError: null, ctx, drafts: {}, showPassage: () => null, onEdit: () => {},
    firstVisit: { onMark: () => asked.push("mark"), onSheet: () => asked.push("sheet"), onTour: () => asked.push("tour") },
  };
  const body = document.createElement("div");
  document.body.append(body);
  const tab = mountPane("mine", body, env, { id: "t6", get: () => ({ bookKey: "john", chapter: 3, verse: 1 }) });
  await settle(30);
  const first = body.querySelector(".desk-first");
  assert.ok(first, "drawn");
  assert.equal(first.hidden, false);
  assert.equal(body.querySelector(".desk-mine").firstElementChild === first, true, "first in the tab");
  assert.equal(body.querySelector(".desk-mine__head").hidden, true, "no “This chapter” head over it");
  assert.equal(body.querySelector(".desk-panel__empty").hidden, true, "no empty line beside it");
  for (const cls of ["mark", "sheet", "tour"]) body.querySelector(`.desk-first__${cls}`).click();
  assert.deepEqual(asked, ["mark", "sheet", "tour"]);

  // The first record: the tab is the ordinary list again.
  records.push(note("john", 3, "a first note"));
  for (const fn of subs) fn({ kinds: ["note"] });
  await settle(60);
  assert.equal(first.hidden, true);
  assert.equal(body.querySelector(".desk-mine__head").hidden, false);
  assert.deepEqual(bodies({ el: body }).map((t) => t.includes("a first note")), [true]);
  tab.destroy();
  body.remove();
});

test("the empty state is Study's alone: the Notebook panel's Notes, given no firstVisit, keeps its own empty line", async () => {
  const tab = createMineTab({
    store: fakeStore([]),
    storeError: null,
    visible: () => true,
    inPanel: true,
    scope: { label: "John 3", empty: "No notes in John 3 yet.", load: async (st) => st.byChapter("john", 3) },
  });
  document.body.append(tab.el);
  await tab.render();
  assert.equal(tab.el.querySelector(".desk-first"), null);
  assert.equal(tab.el.querySelector(".desk-mine__head").hidden, false);
  assert.equal(tab.el.querySelector(".desk-panel__empty").hidden, false);
  tab.destroy();
  tab.el.remove();
});

test("E236: over a notebook holding only what Notes shows, the head says “Notebook,” not a second count", async () => {
  const scope = { label: "John 3", empty: "No notes in John 3 yet.", load: async (st) => st.byChapter("john", 3) };
  const head = async (records) => {
    const tab = createMineTab({ store: fakeStore(records), storeError: null, visible: () => true, inPanel: true, scope });
    document.body.append(tab.el);
    await tab.render();
    const words = tab.el.querySelector(".desk-mine__all").textContent;
    const count = tab.el.querySelector(".desk-mine__count");
    const shown = { words, count: count.hidden ? null : count.textContent, tab };
    return shown;
  };
  const one = await head([pin("john", 3, "A note.")]);
  assert.equal(one.words, "Notebook", "one pinned footnote, shown here");
  assert.equal(one.count, null, "the pins' group heading counts them, not the line above the list");
  // Where the chapter's footnotes aren't at hand, the row has no letter, and
  // its Pin is named without one.
  const row = one.tab.el.querySelector(".desk-mine__pin-list .desk-item--pin");
  assert.deepEqual([...row.querySelector(".desk-item__pin-head").children].map((n) => n.className.split(" ")[0]), ["desk-item__ref", "desk-pin"]);
  assert.equal(row.querySelector(".desk-item__unpin").getAttribute("aria-label"), "Save footnote on John 3:2");
  one.tab.destroy();
  one.tab.el.remove();
  const more = await head([pin("john", 3, "A note."), note("john", 3, "light"), note("romans", 8, "elsewhere")]);
  assert.equal(more.words, "All 3 in the Notebook", "more kept than shown here");
  assert.equal(more.count, "1 note.", "the notes, without the pin");
  more.tab.destroy();
  more.tab.el.remove();
  const elsewhere = await head([note("romans", 8, "elsewhere")]);
  assert.equal(elsewhere.words, "1 in the Notebook", "one thing kept, in another chapter");
  elsewhere.tab.destroy();
  elsewhere.tab.el.remove();
});

test("ST-69: Study's Notes tab lists the chapter the LIT tab reads, as the panel's Notes does, and follows it", async () => {
  const { mountPane } = await import("../src/scripts/desk/desk-panes.js");
  const records = [note("john", 3, "in john three"), note("john", 4, "in john four"), note("romans", 8, "in romans")];
  const body = document.createElement("div");
  document.body.append(body);
  let at = { bookKey: "john", chapter: 3, verse: 1 };
  const env = { store: fakeStore(records), storeError: null, ctx, drafts: {}, showPassage: () => null, onEdit: () => {} };
  const tab = mountPane("mine", body, env, { id: "t5", get: () => at });
  await settle(30);
  const list = { el: body };
  assert.equal(body.querySelector(".desk-mine__scope"), null, "no This chapter / Everything choice (E119's went with Phase 9b)");
  assert.equal(body.querySelector(".desk-mine__title").textContent.replace(/\s+/g, " "), "This chapter · , John 3");
  assert.deepEqual(bodies(list).map((t) => t.includes("in john three")), [true]);
  const all = body.querySelector(".desk-mine__all");
  // The whole notebook is the Notebook's place in Study, opened here (Phase 10; it was a new tab, E176).
  assert.equal(all.textContent.replace(/\s+/g, " ").trim(), "All 3 in the Notebook");
  assert.equal(all.getAttribute("href"), "/study/?notebook");
  assert.equal(all.getAttribute("target"), null);
  at = { bookKey: "john", chapter: 4, verse: 1 };
  tab.setPassage(at);
  await settle(30);
  assert.deepEqual(bodies(list).map((t) => t.includes("in john four")), [true], "it follows the LIT tab's chapter");
  assert.match(body.querySelector(".desk-mine__chapter").textContent, /^John 4$/);
  tab.destroy();
  body.remove();
});

test("in Study a chapter holding nothing points on to the whole Notebook, and one holding something doesn't (E309)", async () => {
  let opened = 0;
  const records = [note("john", 3, "in john three"), note("john", 4, "in john four"), pin("john", 4, "pin in four")];
  const scope = { label: "This chapter", dynamic: true, start: "chapter", empty: (p) => `Nothing kept in ${p?.label ?? "?"} yet.`, load: async (st, p) => (p ? st.byChapter(p.bookKey, p.chapter) : []) };
  const tab = createMineTab({ store: fakeStore(records), storeError: null, visible: () => true, inPanel: true, scope, openNotebook: () => opened++ });
  document.body.append(tab.el);
  const onward = () => tab.el.querySelector(".desk-mine__onward");
  tab.follow({ bookKey: "john", chapter: 7, label: "John 7" });
  await tab.render();
  assert.equal(tab.el.querySelector(".desk-panel__empty").textContent, "Nothing kept in John 7 yet.");
  assert.equal(onward().hidden, false);
  const link = onward().querySelector("a");
  assert.equal(link.textContent, "All 3 in the Notebook");
  assert.equal(link.getAttribute("href"), "/study/?notebook");
  link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
  assert.equal(opened, 1, "a plain press opens the Notebook's place");
  tab.follow({ bookKey: "john", chapter: 3, label: "John 3" });
  await tab.render();
  assert.equal(onward().hidden, true, "a chapter holding something has no empty line");
  tab.destroy();
  tab.el.remove();
});

test("outside Study (no openNotebook) the empty chapter has no such line", async () => {
  const scope = { label: "John 7", empty: "Nothing kept in John 7 yet.", load: async () => [] };
  const tab = createMineTab({ store: fakeStore([note("john", 3, "in john three")]), storeError: null, visible: () => true, inPanel: true, scope });
  document.body.append(tab.el);
  await tab.render();
  assert.equal(tab.el.querySelector(".desk-mine__onward"), null);
  tab.destroy();
  tab.el.remove();
});
