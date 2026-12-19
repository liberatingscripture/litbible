// test/desk-e302-drag-dom.test.js
//
// E302: a row of the Search tab or the Notebook tab dragged onto a sheet's
// page or into a collection's list beside it. The drag holds one offer
// (desk/drag-offers.js) that a sheet takes as parts and a collection as
// members; each target lets by an offer it can't use. Driven in a browser
// DOM over the real store on fake-indexeddb, the real Search tab, Notebook
// tab, Collections pane and sheet editor. The model's rules are
// test/desk-collections-drop.test.js.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createCollection, passageMember } from "../src/lib/desk-collections.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";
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
localStorage.setItem("lit-sheet-paper", "letter");

// The verse index (John 3:16 and 3:17 hold "loved") and John 3's page; nothing else answers.
const john3 = Array.from({ length: 17 }, (_, i) => (i === 15 ? "For God so loved the world." : i === 16 ? "God loved the world, not to condemn it." : "Nothing to find here."));
const VERSES = { verses: { john: { 3: john3 } }, vocab: ["god", "loved", "world", "condemn"] };
globalThis.fetch = window.fetch = async (url) => {
  const path = String(url).split("?")[0];
  if (path.endsWith("/search/verses.json")) return new Response(JSON.stringify(VERSES), { status: 200, headers: { "content-type": "application/json" } });
  if (!/\/john-3\/?$/.test(path)) return new Response("", { status: 404 });
  return new Response(
    `<!doctype html><html data-content-version="v1"><body><article class="chapter"><div class="chapter-paragraphs">` +
      `<p><span data-verse="16"><sup class="vn" id="v16">16</sup> For God so loved the world.</span> ` +
      `<span data-verse="17"><sup class="vn" id="v17">17</sup> God loved the world, not to condemn it.</span></p>` +
      `</div></article></body></html>`,
    { status: 200, headers: { "content-type": "text/html" } },
  );
};
globalThis.__pagefind = { search: async () => ({ results: [] }) };

const { createSearchPane } = await import("../src/scripts/desk/search-pane.js");
const { createMineTab } = await import("../src/scripts/desk/tab-mine.js");
const { createCollectionPane } = await import("../src/scripts/desk/collections/collection-pane.js");
const { createSheetEditor } = await import("../src/scripts/desk/sheets/sheet-editor.js");
const { OFFER_TYPE, heldOffer, holdOffer, releaseOffer } = await import("../src/scripts/desk/sheets/sheet-offers.js");
const { dragOffer } = await import("../src/scripts/desk/drag-offers.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory } = await import("../src/scripts/desk/history.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const store = await openStore({ ctx });
createHistory({ store, ctx });

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  let v;
  while (!(v = await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
  return v;
}

const live = [];
afterEach(async () => {
  for (const destroy of live.splice(0)) destroy();
  for (const el of document.querySelectorAll("[data-test-root]")) el.remove();
  document.querySelector(".desk-undo__close")?.click();
  for (const r of await store.all()) await store.remove(r.id).catch(() => {});
});

async function keep(record) {
  await store.change(async () => planSave(record));
  return record;
}
const noteOn = (verse, body = "Love is sent, not condemning.") =>
  createRecord("note", { bookKey: "john", chapter: 3, verse, endVerse: verse, body, marker: "note" }, opCtx());
const verses = (chapter, verse, endVerse = verse) => ({ bookKey: "john", chapter, verse, endVerse });

/** A drag event carrying `dt` (happy-dom's DragEvent drops both from its init). */
function drag(type, el, dt, clientY = 0) {
  const e = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(e, "dataTransfer", { value: dt });
  Object.defineProperty(e, "clientY", { value: clientY });
  el.dispatchEvent(e);
  return e;
}
/** Lay `els` out one under another, 100px each from `top`, as happy-dom doesn't. */
function stack(els, top = 0) {
  els.forEach((el, i) => {
    const y = top + i * 100;
    el.getBoundingClientRect = () => ({ top: y, bottom: y + 100, height: 100, left: 0, right: 600, width: 600, x: 0, y });
  });
}
const notice = () => document.querySelector(".desk-undo__text")?.textContent ?? "";

/* ── The places a drag starts ── */

/** The Search tab, searched for "loved." */
async function searchTab() {
  const pane = createSearchPane({
    paneId: "s1",
    env: { store, ctx, showPassage: () => "moved", showSheet: () => ({ changed: true }), openGreekHit: () => {}, backPlace: () => "" },
    getPlace: () => ({ bookKey: "john" }),
    sheets: { addTarget: () => null, onAddTarget: () => () => {} },
  });
  pane.el.dataset.testRoot = "search";
  document.body.append(pane.el);
  live.push(() => pane.destroy?.());
  const input = pane.el.querySelector("input.desk-stab__input");
  input.value = "loved";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  await until(() => pane.el.querySelectorAll("li.search-row--verse").length === 2, 3000, "two verse rows");
  const row = (ref) => [...pane.el.querySelectorAll("li.search-row--verse")].find((li) => li.querySelector(".search-row__ref").textContent === ref);
  return { pane, row };
}

/** The Notebook tab at John 3. */
async function notebookTab() {
  const scope = {
    label: "John 3",
    dynamic: true,
    empty: () => "Nothing kept in John 3 yet.",
    load: async (st) => (await st.all()).filter((r) => r.bookKey === "john" && r.chapter === 3),
  };
  const tab = createMineTab({ store, storeError: null, visible: () => true, inPanel: true, scope, ctx });
  tab.el.dataset.testRoot = "mine";
  document.body.append(tab.el);
  live.push(() => tab.destroy());
  tab.follow({ bookKey: "john", chapter: 3, label: "John 3" });
  await tab.render();
  return tab;
}

/* ── The places a drag lands ── */

/** A collection's own pane, its members drawn. */
async function collectionPane(collection) {
  const field = { value: collection.id };
  const body = document.createElement("div");
  body.className = "desk-pane__body";
  body.dataset.testRoot = "collection";
  document.body.append(body);
  const p = createCollectionPane({
    store,
    ctx,
    paneId: "c1",
    getCollection: () => field.value,
    setCollection: (next) => (field.value = next),
    chapterText: async () => null,
    passageText: async () => "For God so loved the world.",
    parse: () => null,
  });
  body.append(p.el);
  live.push(() => p.destroy());
  const zone = () => p.el.querySelector(".collection-page__members");
  const rows = () => [...p.el.querySelectorAll(".collection-page__members [data-row-key]")];
  await until(() => rows().length === collection.members.length, 3000, "the members");
  return { p, zone, rows };
}

/** A sheet's editor, its page drawn: "Opening," then "Closing." */
async function sheetEditor({ modules = [makeModule("text", { html: "<h2>Opening</h2>" }), makeModule("text", { html: "<h2>Closing</h2>" })] } = {}) {
  const sheet = await keep(createSheet({ title: "Lent study", modules }, opCtx()));
  let shown = sheet.id;
  const editor = createSheetEditor({ store, ctx, idSuffix: "t", getSheet: () => shown, setSheet: (id) => (shown = id), askFirst: false });
  editor.el.dataset.testRoot = "editor";
  document.body.append(editor.el);
  live.push(() => editor.destroy());
  await until(() => editor.el.querySelector(".desk-sheet__title"), 3000, "the sheet");
  const card = (heading) => [...editor.el.querySelectorAll(".desk-sheet__module")].find((c) => c.textContent.includes(heading));
  stack([...editor.el.querySelectorAll(".desk-sheet__module")]);
  return { sheet, editor, card };
}
const savedModules = async (id) => (await store.get(id)).modules;
const headsOf = (modules) => modules.map((m) => (m.type === "passage" ? `John 3:${m.verse}${m.endVerse !== m.verse ? `–${m.endVerse}` : ""}` : (m.html ?? "").replace(/<[^>]+>/g, "").slice(0, 26).trim()));
const keysOf = (c) => c.members.map((m) => (m.type === "passage" ? `P ${m.chapter}:${m.verse}` : m.type === "item" ? `item` : m.type));

/* ── The Search tab ── */

test("a verse row drags its verse alone; a checked one brings every checked verse; it stays a link", async () => {
  const { pane, row } = await searchTab();
  const dt = new DataTransfer();
  drag("dragstart", row("John 3:17").querySelector("a"), dt);
  assert.ok([...dt.types].includes(OFFER_TYPE), "the drag holds an offer");
  assert.equal(dt.effectAllowed, "copyLink", "still a link wherever else it is dropped");
  assert.deepEqual(heldOffer(dt).members, { recordIds: [], passages: [verses(3, 17)] });
  drag("dragend", row("John 3:17").querySelector("a"), dt);
  assert.equal(heldOffer(dt), null, "let go when it ends");

  pane.el.querySelector(".search-tools__select").click();
  for (const ref of ["John 3:16", "John 3:17"]) {
    const box = row(ref).querySelector(".search-row__pick");
    box.checked = true;
    box.dispatchEvent(new Event("change", { bubbles: true }));
  }
  const two = new DataTransfer();
  drag("dragstart", row("John 3:16").querySelector("a"), two);
  assert.deepEqual(heldOffer(two).members.passages, [verses(3, 16, 17)], "neighbors join, as Select's sheet does");
  drag("dragend", row("John 3:16").querySelector("a"), two);

  row("John 3:17").querySelector(".search-row__pick").checked = false;
  row("John 3:17").querySelector(".search-row__pick").dispatchEvent(new Event("change", { bubbles: true }));
  const alone = new DataTransfer();
  drag("dragstart", row("John 3:17").querySelector("a"), alone);
  assert.deepEqual(heldOffer(alone).members.passages, [verses(3, 17)], "a row not checked goes alone");
  drag("dragend", row("John 3:17").querySelector("a"), alone);
});

test("a verse dragged from the Search tab goes into a collection in My order where the line showed, and once", async () => {
  const c = await keep({ ...createCollection({ name: "Advent", members: [passageMember(verses(3, 1)), passageMember(verses(5, 1))] }, opCtx()), order: "mine" });
  const { zone, rows } = await collectionPane(c);
  const { row } = await searchTab();
  const link = row("John 3:17").querySelector("a");
  const dt = new DataTransfer();
  drag("dragstart", link, dt);
  stack(rows());
  const over = drag("dragover", zone(), dt, 120);
  assert.equal(over.defaultPrevented, true, "the list takes it");
  assert.equal(dt.dropEffect, "copy");
  const line = zone().querySelector(".desk-sheet__drop");
  assert.ok(line, "the green line shows");
  assert.equal(line.nextElementSibling === rows()[1], true, "above the row under the pointer's half");
  drag("drop", zone(), dt, 120);
  drag("dragend", link, dt);
  await until(async () => (await store.get(c.id)).members.length === 3, 3000, "the verse in");
  // A passage dropped in is saved to the Notebook too, and goes in as its saved passage (E324).
  const held = await store.get(c.id);
  assert.deepEqual(keysOf(held), ["P 3:1", "item", "P 5:1"]);
  const sp = await store.get(held.members[1].recordId);
  assert.deepEqual([sp.kind, sp.chapter, sp.verse, sp.endVerse], ["savedPassage", 3, 17, 17]);
  assert.equal(zone().querySelector(".desk-sheet__drop"), null, "the line goes with the drop");
  await until(() => notice() === "John 3:17 added to Advent.", 3000, "the bar's words");

  const again = new DataTransfer();
  drag("dragstart", row("John 3:17").querySelector("a"), again);
  await until(() => rows().length === 3, 3000, "the new row");
  stack(rows());
  drag("dragover", zone(), again, 10);
  drag("drop", zone(), again, 10);
  await until(() => notice() === "John 3:17 is in Advent already.", 3000, "said it is there");
  assert.equal((await store.get(c.id)).members.length, 3, "nothing written twice");
});

/* ── The Notebook tab ── */

test("a Notebook tab's row drags its record onto a sheet's page: a note goes on headed “From my notes”", async () => {
  const note = await keep(noteOn(17));
  const { sheet, card } = await sheetEditor();
  const tab = await notebookTab();
  const ref = await until(() => tab.el.querySelector(`.desk-item[data-id="${note.id}"] .desk-item__ref`), 3000, "the note's row");
  const dt = new DataTransfer();
  drag("dragstart", ref, dt);
  assert.deepEqual(heldOffer(dt).members, { recordIds: [note.id], passages: [] });
  assert.equal(drag("dragover", card("Closing"), dt, 120).defaultPrevented, true, "the page takes it");
  drag("drop", card("Closing"), dt, 120);
  drag("dragend", ref, dt);
  await until(async () => (await savedModules(sheet.id)).length === 3, 3000, "the note's part");
  assert.deepEqual(headsOf(await savedModules(sheet.id)), ["Opening", "From my notes · John 3:17", "Closing"]);
});

test("what a drag puts on a sheet that holds it goes on again, and the bar says how much was there (E302)", async () => {
  // BVJ, 2026-12-08: “all the ways of adding should allow the add but always note it if it's a duplicate.”
  const note = noteOn(17);
  const store = { all: async () => [note] };
  const one = dragOffer({ store, ctx: () => ({ contentVersion: "v1" }), recordIds: [note.id], name: "Note on John 3:17", chapterText: () => null });
  const got = await one.ready;
  const fresh = one.parts({ modules: [] }, got);
  const held = one.parts({ modules: fresh.parts }, got);
  assert.deepEqual([held.parts.length, held.again], [1, 1]);
  assert.equal(one.said(held), "Note on John 3:17 added again; it was already there.");
  assert.equal(one.said(held, "Lent"), "Note on John 3:17 added to “Lent” again; it was already there.");

  // Two dragged, one of them there already: counted, not named.
  const two = dragOffer({ store, ctx: () => ({ contentVersion: "v1" }), recordIds: [note.id], passages: [verses(3, 18)], chapterText: () => null });
  const both = two.parts({ modules: fresh.parts }, await two.ready);
  assert.deepEqual([both.parts.length, both.again], [2, 1]);
  assert.equal(two.said(both), "2 parts added. One of them was on the sheet already.");
  assert.equal(two.said(both, "Lent"), "2 parts added to “Lent.” One of them was on the sheet already.");

  // On a sheet's page: shown as well as heard.
  await keep(note);
  const { sheet, card } = await sheetEditor({ modules: [makeModule("text", { html: "<h2>Opening</h2>" }), ...fresh.parts, makeModule("text", { html: "<h2>Closing</h2>" })] });
  const tab = await notebookTab();
  const ref = await until(() => tab.el.querySelector(`.desk-item[data-id="${note.id}"] .desk-item__ref`), 3000, "the note's row");
  const dt = new DataTransfer();
  drag("dragstart", ref, dt);
  drag("dragover", card("Closing"), dt, 220);
  drag("drop", card("Closing"), dt, 220);
  drag("dragend", ref, dt);
  await until(async () => (await savedModules(sheet.id)).length === 4, 3000, "the note on again");
  assert.deepEqual(headsOf(await savedModules(sheet.id)), ["Opening", "From my notes · John 3:17", "From my notes · John 3:17", "Closing"]);
  await until(() => /added again; it was already there\.$/.test(notice()), 3000, "said and shown");
});

test("a highlight dragged onto a sheet goes on as “From my notes…” puts it, its words with no line, and into a collection in Bible order at its place", async () => {
  const hl = await keep(
    createRecord("highlight", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, color: "yellow", quote: { exact: "God so loved", prefix: "For ", suffix: " the world" } }, opCtx()),
  );
  const offer = dragOffer({ store, ctx, recordIds: [hl.id], name: "Highlight on John 3:16" });
  const made = offer.parts(null, await offer.ready);
  assert.deepEqual(headsOf(made.parts), ["John 3:16"], "no “Highlighted yellow” (BVJ, 2026-12-08)");
  assert.equal(made.parts[0].quote?.exact, "God so loved", "the words it marks");
  assert.equal(offer.said(made), "Highlight on John 3:16 added.");

  // Bible order places it: the line shows where it will sit, and the order stays.
  const c = await keep({ ...createCollection({ name: "Advent", members: [passageMember(verses(1, 1)), passageMember(verses(5, 1))] }, opCtx()), order: "bible" });
  const { zone, rows } = await collectionPane(c);
  const dt = new DataTransfer();
  const token = holdOffer(offer);
  dt.setData(OFFER_TYPE, token);
  drag("dragover", zone(), dt, 0);
  assert.equal(zone().querySelector(".desk-sheet__drop").nextElementSibling === rows()[1], true, "between John 1 and John 5");
  drag("drop", zone(), dt, 0);
  releaseOffer(token);
  await until(async () => (await store.get(c.id)).members.length === 3, 3000, "the highlight in");
  const saved = await store.get(c.id);
  assert.equal(saved.order, "bible", "the order kept");
  assert.deepEqual(keysOf(saved), ["P 1:1", "P 5:1", "item"], "added at the end of My order");
  await until(() => notice() === "Highlight on John 3:16 added to Advent.", 3000, "the bar's words");
});

/* ── What a target lets by ── */

test("a sheet lets by an offer with no parts, and a collection one with no members", async () => {
  const { card } = await sheetEditor();
  const toCollection = new DataTransfer();
  const t1 = holdOffer({ members: { recordIds: [], passages: [verses(3, 16)] } });
  toCollection.setData(OFFER_TYPE, t1);
  assert.equal(drag("dragover", card("Closing"), toCollection, 120).defaultPrevented, false);
  releaseOffer(t1);

  const c = await keep(createCollection({ name: "Advent", members: [passageMember(verses(1, 1))] }, opCtx()));
  const { zone } = await collectionPane(c);
  const toSheet = new DataTransfer();
  const t2 = holdOffer({ ready: Promise.resolve(null), parts: () => ({ parts: [] }), said: () => "", none: () => "" });
  toSheet.setData(OFFER_TYPE, t2);
  assert.equal(drag("dragover", zone(), toSheet, 0).defaultPrevented, false);
  assert.equal(zone().querySelector(".desk-sheet__drop"), null);
  releaseOffer(t2);
});

/* ── Step 2: the sidebar's sheets and collections ── */

const { createSidebar } = await import("../src/scripts/desk/sidebar.js");

/** Study's sidebar over the store, its recent lists drawn. */
async function sidebar() {
  const side = createSidebar({ store, ctx });
  side.el.dataset.testRoot = "sidebar";
  document.body.append(side.el);
  live.push(() => side.destroy());
  await side.refresh();
  const name = (kind, id) => side.el.querySelector(`a.desk-side__item[data-place-kind="${kind}"][data-place-id="${id}"]`);
  return { side, name };
}
const marked = (side) => [...side.el.querySelectorAll(".kit-row--on")].map((a) => a.textContent.trim());

test("step 2: a Search tab's verse dropped on a sheet's name in the sidebar goes on after its last passage, the sheet unopened", async () => {
  const sheet = await keep(
    createSheet({ title: "Lent study", modules: [makeModule("text", { html: "<h2>Opening</h2>" }), makeModule("passage", verses(3, 1)), makeModule("text", { html: "<h2>Closing</h2>" })] }, opCtx()),
  );
  const { side, name } = await sidebar();
  const row = await until(() => name("sheet", sheet.id), 3000, "the sheet's name");
  const { row: result } = await searchTab();
  const link = result("John 3:17").querySelector("a");
  const dt = new DataTransfer();
  drag("dragstart", link, dt);
  const over = drag("dragover", row.querySelector(".desk-side__word"), dt);
  assert.equal(over.defaultPrevented, true, "the name takes it");
  assert.equal(dt.dropEffect, "copy");
  assert.deepEqual(marked(side), ["Lent study"], "the name under the drag takes the chosen tint");
  drag("drop", row, dt);
  drag("dragend", link, dt);
  assert.deepEqual(marked(side), [], "and lets it go");
  await until(async () => (await savedModules(sheet.id)).length === 4, 3000, "the verse on");
  assert.deepEqual(headsOf(await savedModules(sheet.id)), ["Opening", "John 3:1", "John 3:17", "Closing"], "where Add to sheet puts a passage");
  await until(() => notice() === "John 3:17 added to “Lent study.”", 3000, "the bar says where");

  // Undo takes it back, as Ctrl+Z would.
  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await savedModules(sheet.id)).length === 3, 3000, "taken back");

  // Dropped again after Undo, then once more: the second goes on again, and the bar says so (E302).
  for (let i = 0; i < 2; i++) {
    const again = new DataTransfer();
    drag("dragstart", result("John 3:17").querySelector("a"), again);
    drag("dragover", row, again);
    drag("drop", row, again);
    drag("dragend", result("John 3:17").querySelector("a"), again);
    await until(async () => (await savedModules(sheet.id)).length === 4 + i, 3000, i ? "on twice" : "on again");
  }
  await until(() => notice() === "John 3:17 added to “Lent study” again; it was already there.", 3000, "said it was there");
  assert.deepEqual(headsOf(await savedModules(sheet.id)), ["Opening", "John 3:1", "John 3:17", "John 3:17", "Closing"]);
});

test("step 2: a Notebook tab's note dropped on a collection's name goes in at the end, the order kept, and once", async () => {
  const note = await keep(noteOn(17));
  const c = await keep({ ...createCollection({ name: "Advent", members: [passageMember(verses(1, 1)), passageMember(verses(5, 1))] }, opCtx()), order: "bible" });
  const { side, name } = await sidebar();
  const row = await until(() => name("collection", c.id), 3000, "the collection's name");
  const tab = await notebookTab();
  const ref = await until(() => tab.el.querySelector(`.desk-item[data-id="${note.id}"] .desk-item__ref`), 3000, "the note's row");
  const dt = new DataTransfer();
  drag("dragstart", ref, dt);
  assert.equal(drag("dragover", row, dt).defaultPrevented, true, "the name takes it");
  assert.deepEqual(marked(side), ["Advent"]);
  drag("drop", row, dt);
  drag("dragend", ref, dt);
  await until(async () => (await store.get(c.id)).members.length === 3, 3000, "the note in");
  const saved = await store.get(c.id);
  assert.equal(saved.order, "bible", "the order kept");
  assert.deepEqual(keysOf(saved), ["P 1:1", "P 5:1", "item"], "at the end of My order");
  assert.equal(saved.members[2].recordId, note.id, "the note itself, by id");
  await until(() => notice() === "Note on John 3:17 added to Advent.", 3000, "the bar's words");

  const again = new DataTransfer();
  drag("dragstart", ref, again);
  drag("dragover", row, again);
  drag("drop", row, again);
  drag("dragend", ref, again);
  await until(() => notice() === "Note on John 3:17 is in Advent already.", 3000, "said it is there");
  assert.equal((await store.get(c.id)).members.length, 3, "nothing written twice");
});

test("step 2: the sidebar lets by an offer from beside a sheet, and its other rows take nothing", async () => {
  const sheet = await keep(createSheet({ title: "Lent study", modules: [makeModule("text", { html: "<h2>Opening</h2>" })] }, opCtx()));
  const c = await keep(createCollection({ name: "Advent", members: [passageMember(verses(1, 1))] }, opCtx()));
  const { side, name } = await sidebar();
  await until(() => name("sheet", sheet.id) && name("collection", c.id), 3000, "both names");

  // A Collection tab's or a Sheet tab's offer is for the page's own sheet.
  const beside = new DataTransfer();
  const t1 = holdOffer({ ready: Promise.resolve(null), parts: () => ({ parts: [] }), said: () => "", none: () => "" });
  beside.setData(OFFER_TYPE, t1);
  assert.equal(drag("dragover", name("sheet", sheet.id), beside).defaultPrevented, false);
  assert.equal(drag("dragover", name("collection", c.id), beside).defaultPrevented, false);
  releaseOffer(t1);

  // The tabs' own offer, over "All sheets," a place's row, and nothing held.
  const offer = dragOffer({ store, ctx, passages: [verses(3, 16)], name: "John 3:16" });
  const dt = new DataTransfer();
  const t2b = holdOffer(offer);
  dt.setData(OFFER_TYPE, t2b);
  const all = side.el.querySelector('a.desk-side__item[data-place-kind="sheet-list"]');
  assert.equal(drag("dragover", all, dt).defaultPrevented, false, "a list's “All” takes nothing");
  const notebookRow = side.el.querySelector('a[data-place-kind="notebook"]');
  assert.equal(drag("dragover", notebookRow, dt).defaultPrevented, false, "nor a place's own row");
  assert.equal(drag("dragover", name("sheet", sheet.id), dt).defaultPrevented, true);
  assert.deepEqual(marked(side), ["Lent study"]);
  document.dispatchEvent(new Event("dragend"));
  assert.deepEqual(marked(side), [], "a drag ending elsewhere leaves nothing marked");
  releaseOffer(t2b);
  assert.equal(drag("dragover", name("sheet", sheet.id), dt).defaultPrevented, false, "nothing held, nothing taken");
});

/* ── Step 3: a LIT tab's selection ── */

class FakeResizeObserver {
  observe() {}
  disconnect() {}
  unobserve() {}
}
globalThis.ResizeObserver ??= FakeResizeObserver;
window.ResizeObserver ??= FakeResizeObserver;
const { createLitPane } = await import("../src/scripts/desk/lit-pane.js");

/** A LIT tab at John 3:16, its chapter drawn; `span(n)` is verse n's words. */
async function litTab() {
  const pane = createLitPane({ paneId: "l1", start: { bookKey: "john", chapter: 3, verse: 16 }, drafts: {}, onPlace: () => {} });
  pane.el.dataset.testRoot = "lit";
  document.body.append(pane.el);
  live.push(() => {
    window.getSelection()?.removeAllRanges();
    pane.destroy();
  });
  const span = (n) => pane.el.querySelector(`.desk-lit__chapter[data-key="john 3"] [data-verse="${n}"]`);
  await until(() => span(16) && span(17), 3000, "John 3 in the tab");
  return { pane, span };
}

/** Select `from` in verse `a`'s words through `to` in verse `b`'s, as a mouse would. */
function select(span, a, from, b = a, to = from) {
  const textOf = (n) => [...span(n).childNodes].find((t) => t.nodeType === 3 && t.data.trim());
  const start = textOf(a);
  const end = textOf(b);
  const range = document.createRange();
  range.setStart(start, start.data.indexOf(from));
  range.setEnd(end, end.data.indexOf(to) + to.length);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

test("step 3: a LIT tab's selection drags as its words for a sheet and the verses they touch for a collection", async () => {
  const { span } = await litTab();
  select(span, 16, "loved the world");
  const dt = new DataTransfer();
  drag("dragstart", span(16), dt);
  const offer = heldOffer(dt);
  assert.ok(offer, "the drag holds an offer");
  assert.equal(offer.members.recordIds.length, 0);
  assert.equal(offer.members.passages.length, 1);
  const [whole] = offer.members.passages;
  assert.deepEqual([whole.verse, whole.endVerse, whole.verseCopy, "quote" in whole], [16, 16, "For God so loved the world.", false], "the whole verse, with its words to compare");
  const made = offer.parts(null, await offer.ready);
  assert.equal(made.parts.length, 1);
  assert.equal(made.parts[0].type, "passage");
  assert.equal(made.parts[0].quote?.exact, "loved the world", "the words selected");
  assert.equal(made.again, 0);
  assert.equal(offer.said(made), "John 3:16 added.");
  assert.equal(offer.said(made, "Lent"), "John 3:16 added to “Lent.”");
  // On a sheet that holds those words, they go on again, as Add to sheet puts them.
  const twice = offer.parts({ modules: [made.parts[0]] }, null);
  assert.deepEqual([twice.parts.length, twice.again], [1, 1]);
  assert.equal(offer.said(twice), "John 3:16 added again; it was already there.");
  assert.equal(offer.said(twice, "Lent"), "John 3:16 added to “Lent” again; it was already there.");
  assert.equal(document.documentElement.hasAttribute("data-desk-dragging"), true, "the selection panel steps aside");
  drag("dragend", span(16), dt);
  assert.equal(heldOffer(dt), null, "let go when it ends");
  assert.equal(document.documentElement.hasAttribute("data-desk-dragging"), false, "and comes back");

  // Across two verses: both verses for a collection, the words for a sheet.
  select(span, 16, "loved", 17, "world");
  const two = new DataTransfer();
  drag("dragstart", span(17), two);
  const across = heldOffer(two);
  assert.deepEqual([across.members.passages[0].verse, across.members.passages[0].endVerse], [16, 17]);
  const part = across.parts(null, null).parts[0];
  assert.deepEqual([part.verse, part.endVerse, Boolean(part.quote?.exact)], [16, 17, true]);
  drag("dragend", span(17), two);

  // A drag that isn't of the selection, or with none, holds nothing.
  select(span, 17, "condemn");
  const other = new DataTransfer();
  drag("dragstart", span(16), other);
  assert.equal([...other.types].includes(OFFER_TYPE), false, "a drag from outside the selection");
  window.getSelection().removeAllRanges();
  const none = new DataTransfer();
  drag("dragstart", span(16), none);
  assert.equal([...none.types].includes(OFFER_TYPE), false, "no selection");
});

test("step 3: the selection dropped on a sheet's page goes on as its words, and again as Add to sheet does; on a collection's name, as its verse", async () => {
  const { sheet, card } = await sheetEditor();
  const c = await keep(createCollection({ name: "Advent", members: [passageMember(verses(3, 1))] }, opCtx()));
  const { name } = await sidebar();
  await until(() => name("collection", c.id), 3000, "the collection's name");
  const { span } = await litTab();
  select(span, 16, "loved the world");

  const dt = new DataTransfer();
  drag("dragstart", span(16), dt);
  assert.equal(drag("dragover", card("Closing"), dt, 120).defaultPrevented, true, "the page takes it");
  drag("drop", card("Closing"), dt, 120);
  drag("dragend", span(16), dt);
  await until(async () => (await savedModules(sheet.id)).length === 3, 3000, "the words on the sheet");
  const saved = await savedModules(sheet.id);
  assert.deepEqual(headsOf(saved), ["Opening", "John 3:16", "Closing"]);
  assert.equal(saved[1].quote?.exact, "loved the world");
  const heard = () => [...document.querySelectorAll('[data-test-root="editor"] [aria-live="polite"]')].some((p) => p.textContent === "John 3:16 added.");
  await until(heard, 3000, "what the editor says");

  const again = new DataTransfer();
  drag("dragstart", span(16), again);
  drag("dragover", card("Opening"), again, 10);
  drag("drop", card("Opening"), again, 10);
  drag("dragend", span(16), again);
  await until(async () => (await savedModules(sheet.id)).length === 4, 3000, "the words on again");
  assert.deepEqual(headsOf(await savedModules(sheet.id)), ["John 3:16", "Opening", "John 3:16", "Closing"]);
  await until(() => notice() === "John 3:16 added again; it was already there.", 3000, "said, and shown");

  // On the sheet's name in the sidebar, the same, the bar naming it.
  const onSheet = new DataTransfer();
  drag("dragstart", span(16), onSheet);
  const sheetRow = name("sheet", sheet.id);
  assert.equal(drag("dragover", sheetRow, onSheet).defaultPrevented, true, "the sheet's name takes it");
  drag("drop", sheetRow, onSheet);
  drag("dragend", span(16), onSheet);
  await until(async () => (await savedModules(sheet.id)).length === 5, 3000, "on a third time");
  await until(() => notice() === "John 3:16 added to “Lent study” again; it was already there.", 3000, "the bar names the sheet");

  const toName = new DataTransfer();
  drag("dragstart", span(16), toName);
  const row = name("collection", c.id);
  assert.equal(drag("dragover", row, toName).defaultPrevented, true, "the name takes it");
  drag("drop", row, toName);
  drag("dragend", span(16), toName);
  await until(async () => (await store.get(c.id)).members.length === 2, 3000, "the verse in");
  const member = (await store.get(c.id)).members[1];
  assert.equal(member.type, "item", "saved to the Notebook too, and in as its saved passage (E324)");
  const sp = await store.get(member.recordId);
  assert.deepEqual([sp.kind, sp.verse, sp.endVerse, sp.verseCopy], ["savedPassage", 16, 16, "For God so loved the world."]);
  await until(() => notice() === "John 3:16 added to Advent.", 3000, "the bar's words");
});
