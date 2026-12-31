// A collection beside a sheet (Featherboa's Phase 11e; SITE-FEATHERBOA.md,
// "What each place shows beside it"; ST-42 to ST-48):
// collections/collection-beside.js, the Collection tab in a sheet's place,
// driven in a browser DOM over the real store on fake-indexeddb, with the
// chapter readers faked. First the tab alone, beside a stand-in for the
// page's editor: its first line, its rows, choosing them, the foot bar, and
// a row's drag. Then beside a real sheet editor, where Add to sheet lands
// after the part chosen on the page and a drop lands where its line showed
// (sheet-editor.js's `putParts`, sheet-cards.js's `wireOffers`), each one
// change that one undo takes back. And a change to the page's own sheet,
// which its autosave makes as the reader types, takes no node out of the
// tab (SH-39).

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { assembleChapter } from "../src/lib/anchor-core.mjs";
import { createCollection, headingMember, itemMember, passageMember, ruleMember, textMember } from "../src/lib/desk-collections.mjs";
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

// John 3, as the chapter page a sheet's passages are read from; nothing else answers.
globalThis.fetch = window.fetch = async (url) => {
  if (!/\/john-3\/?$/.test(String(url))) return new Response("", { status: 404 });
  return new Response(
    `<!doctype html><html data-content-version="v1"><body><article class="chapter"><div class="chapter-paragraphs">` +
      `<p><span data-verse="16"><sup class="vn" id="v16">16</sup> For God so loved the world.</span> ` +
      `<span data-verse="17"><sup class="vn" id="v17">17</sup> For God did not send the Child to condemn.</span></p>` +
      `</div></article></body></html>`,
    { status: 200, headers: { "content-type": "text/html" } },
  );
};

const { createCollectionBeside, LEDE_IN, LEDE_OUT, nothingWords } = await import(
  "../src/scripts/desk/collections/collection-beside.js"
);
const { plainWords } = await import("../src/scripts/desk/sheets/offer-rows.js");
const { OFFER_TYPE, holdOffer, offerHeld, releaseOffer, takeOffer } = await import("../src/scripts/desk/sheets/sheet-offers.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory, undoEntry } = await import("../src/scripts/desk/history.js");
const { createSheetEditor } = await import("../src/scripts/desk/sheets/sheet-editor.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const store = await openStore({ ctx });
createHistory({ store, ctx });

// The same two verses as anchor text, which the tab's chapter reader hands the converter.
const JOHN3 = assembleChapter(
  new Map([
    [16, "For God so loved the world."],
    [17, "For God did not send the Child to condemn."],
  ]),
);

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
let editor = null;
afterEach(async () => {
  for (const t of live.splice(0)) t.destroy();
  editor?.destroy();
  editor = null;
  for (const el of document.querySelectorAll("[data-test-root]")) el.remove();
  for (const r of await store.all()) await store.remove(r.id).catch(() => {});
});

async function keep(record) {
  await store.change(async () => planSave(record));
  return record;
}
const sheetOf = (title, modules = []) => createSheet({ title, modules }, opCtx());
const noteOn = (verse, body) => createRecord("note", { bookKey: "john", chapter: 3, verse, endVerse: verse, body, marker: "note" }, opCtx());
const john316 = () => passageMember({ bookKey: "john", chapter: 3, verse: 16, endVerse: 16 });

/**
 * The collection "Advent series" in `order`, holding the page's sheet, another
 * sheet, John 3:16, and a note on John 3:17 (and in My order a heading first).
 */
async function setUp({ order = "bible", ownIn = true } = {}) {
  const page = await keep(sheetOf("Lent study", [makeModule("text", { html: "<h2>Opening</h2>" }), makeModule("text", { html: "<h2>Closing</h2>" })]));
  const other = await keep(sheetOf("Echo study"));
  const note = await keep(noteOn(17, "Love is sent, not condemning."));
  const members = [
    ...(order === "mine" ? [headingMember("Opening")] : []),
    ...(ownIn ? [itemMember(page.id)] : []),
    itemMember(other.id),
    john316(),
    itemMember(note.id),
  ];
  const collection = await keep({ ...createCollection({ name: "Advent series", members }, opCtx()), order });
  return { page, other, note, collection };
}

/** A stand-in for the page's editor: its sheet, and the offers it was handed. */
function standIn(sheet) {
  const offers = [];
  return { offers, sheet: () => sheet, putParts: async (offer) => (offers.push(offer), true) };
}

/** The tab, as desk-panes.js mounts it beside the sheet `here` names. */
function tab(collectionId, { here = null, showCollection = null, showInNotebook = null, paneId = "c1" } = {}) {
  const t = createCollectionBeside({
    store,
    ctx,
    paneId,
    getCollection: () => collectionId,
    sheetHere: () => (typeof here === "function" ? here() : here),
    showCollection,
    showInNotebook,
    chapterText: async () => JOHN3,
    passageText: async (where) => `Verse ${where.verse} words.`,
  });
  t.el.dataset.testRoot = paneId;
  document.body.append(t.el);
  live.push(t);
  return t;
}

const rowsOf = (t) => [...t.el.querySelectorAll('[role="option"]')];
const lineOf = (row) => row.querySelector(".desk-nb__line").textContent;
const rowLined = (t, line) => rowsOf(t).find((r) => lineOf(r) === line);
const chosen = (t) => rowsOf(t).filter((r) => r.getAttribute("aria-selected") === "true").map(lineOf);
const bar = (t) => t.el.querySelector(".desk-beside__bar");
const count = (t) => t.el.querySelector(".search-pickbar__count").textContent;
const buttonNamed = (t, name) => [...t.el.querySelectorAll("button")].find((b) => b.textContent === name);
const notice = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const click = (el, init = {}) => {
  const e = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init });
  el.dispatchEvent(e);
  return e;
};
const key = (el, k, init = {}) => {
  const e = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(e);
  return e;
};
/** A drag event carrying `dt` (happy-dom's DragEvent drops both from its init). */
function drag(type, el, dt, clientY = 0) {
  const e = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(e, "dataTransfer", { value: dt });
  Object.defineProperty(e, "clientY", { value: clientY });
  el.dispatchEvent(e);
  return e;
}
const drawn = (t) => until(() => rowsOf(t).length > 0 && t.el.querySelector(".desk-beside__verses")?.textContent.startsWith("Verse"), 3000, "the rows");

/* ── Pure pieces ── */

test("an offer waits under its token until its drag ends, and only a drag carrying it finds it", () => {
  const dt = new DataTransfer();
  assert.equal(offerHeld(dt), false, "nothing held");
  const offer = { parts: () => ({ parts: [] }) };
  const token = holdOffer(offer);
  assert.equal(offerHeld(dt), false, "a drag without the type");
  dt.setData(OFFER_TYPE, token);
  assert.equal(offerHeld(dt), true);
  assert.ok(takeOffer(dt) === offer);
  const stale = new DataTransfer();
  stale.setData(OFFER_TYPE, "offer-0");
  assert.equal(takeOffer(stale), null, "another token finds nothing");
  releaseOffer("offer-0");
  assert.ok(takeOffer(dt) === offer, "releasing another token keeps this one");
  releaseOffer(token);
  assert.equal(offerHeld(dt), false);
  assert.equal(takeOffer(dt), null);
});

test("a passage's words run on one line, without its verse numbers or footnote letters", () => {
  const box = document.createElement("div");
  box.innerHTML =
    `<p><sup class="vn">16</sup> For God so <em>loved</em> the world<sup class="fn-ref">a</sup>.</p>` +
    `<blockquote><p>that God gave</p><p>the only Child.</p></blockquote>`;
  assert.equal(plainWords(box), "For God so loved the world. that God gave the only Child.");
  assert.equal(plainWords("  Two\n lines  "), "Two lines");
  assert.equal(plainWords(null), "");
});

test("when nothing goes on, the reader is told why", () => {
  // What the sheet holds goes on again (E302), so a sheet full is the one reason left.
  assert.equal(nothingWords({ again: 0, leftOut: 3 }), "The sheet has no room for what’s chosen, so nothing was added.");
  assert.equal(nothingWords({ again: 0, leftOut: 0 }), "Nothing chosen can go on a sheet.");
});

/* ── The tab alone ── */

test("with no notebook the tab is one line", () => {
  const t = createCollectionBeside({ store: null, ctx, getCollection: () => null });
  assert.match(t.el.textContent, /collections can’t be saved here/);
  assert.equal(t.el.querySelector("button, [role='option']"), null);
});

test("its first line says how the two meet and links to the collection's place (ST-43)", async () => {
  const { page, collection } = await setUp();
  const opened = [];
  const t = tab(collection.id, { here: { id: page.id, editor: standIn(page) }, showCollection: (id) => opened.push(id) });
  await drawn(t);
  assert.equal(t.el.querySelector(".desk-beside__lede").textContent, LEDE_IN);
  assert.equal(LEDE_IN, "The collection this sheet is in");
  const open = t.el.querySelector("a.desk-beside__open");
  assert.equal(open.textContent, "Open Advent series");
  assert.match(open.getAttribute("href"), new RegExp(`study/\\?collection=${collection.id}$`));
  // A plain click opens the place here; a modified one is the link's (a new tab).
  assert.equal(click(open).defaultPrevented, true);
  assert.deepEqual(opened, [collection.id]);
  assert.equal(click(open, { ctrlKey: true }).defaultPrevented, false);
  assert.deepEqual(opened, [collection.id]);
});

test("beside a sheet it doesn't hold, its first line says so", async () => {
  const { collection } = await setUp({ ownIn: false });
  const elsewhere = await keep(sheetOf("Psalm night"));
  const t = tab(collection.id, { here: { id: elsewhere.id, editor: standIn(elsewhere) } });
  await drawn(t);
  assert.equal(t.el.querySelector(".desk-beside__lede").textContent, LEDE_OUT);
  assert.equal(LEDE_OUT, "A collection this sheet isn’t in");
});

test("its rows are the collection's, in its order, with this sheet shown but not offered (ST-44)", async () => {
  const { page, collection } = await setUp();
  const t = tab(collection.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  const list = t.el.querySelector('[role="listbox"]');
  assert.equal(list.getAttribute("aria-multiselectable"), "true");
  assert.equal(list.getAttribute("aria-label"), "Advent series");
  // Bible order: its sheets under "Sheets," then the verses.
  assert.deepEqual(rowsOf(t).map(lineOf), ["This sheet", "Sheet", "John 3:16 · Passage", "John 3:17 · Note"]);
  const group = t.el.querySelector('[role="group"]');
  assert.equal(document.getElementById(group.getAttribute("aria-labelledby")).textContent, "Sheets");
  assert.equal(group.querySelectorAll('[role="option"]').length, 2, "the group holds its sheets alone");
  const own = rowLined(t, "This sheet");
  assert.equal(own.getAttribute("aria-disabled"), "true");
  assert.equal(own.getAttribute("draggable"), null);
  assert.equal(own.textContent.startsWith("Lent study"), true);
  assert.equal(rowLined(t, "Sheet").getAttribute("draggable"), "true");
  assert.equal(rowLined(t, "John 3:16 · Passage").querySelector(".desk-nb__words").textContent, "Verse 16 words.");
  assert.match(rowLined(t, "John 3:17 · Note").textContent, /Love is sent, not condemning\./);
  // Nothing tends the collection here: no ordering, removing, or renaming (ST-48).
  assert.deepEqual(
    [...t.el.querySelectorAll("button")].map((b) => b.textContent),
    ["Clear", "Add to sheet"],
  );
});

test("in My order its headings are rows too", async () => {
  const { page, collection } = await setUp({ order: "mine" });
  const t = tab(collection.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  assert.deepEqual(rowsOf(t).map(lineOf), ["Heading", "This sheet", "Sheet", "John 3:16 · Passage", "John 3:17 · Note"]);
  assert.equal(rowsOf(t)[0].querySelector(".desk-beside__heading").textContent, "Opening");
  assert.equal(t.el.querySelector('[role="group"]'), null, "no groups in My order");
});

test("in My order a text is a row, its words one plain line, and an empty one its line alone (E308)", async () => {
  const { page, collection } = await setUp({ order: "mine" });
  const members = [textMember("<p>Ask <strong>who</strong> is missing.</p><p>Then wait.</p>"), textMember(""), ...collection.members];
  await keep({ ...collection, members, modified: new Date(Date.parse(collection.modified) + 1000).toISOString() });
  const t = tab(collection.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  assert.deepEqual(rowsOf(t).slice(0, 3).map(lineOf), ["Text", "Text", "Heading"]);
  assert.equal(rowsOf(t)[0].querySelector(".desk-beside__text").textContent, "Ask who is missing. Then wait.");
  assert.equal(rowsOf(t)[1].querySelector(".desk-nb__words"), null, "an empty text has no words");
});

test("a click chooses, Ctrl adds, Shift reaches; the bar at the foot counts them, and Clear clears (ST-45)", async () => {
  const { page, collection } = await setUp();
  const t = tab(collection.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  assert.equal(bar(t).hidden, true, "no bar with nothing chosen");
  click(rowLined(t, "John 3:16 · Passage"));
  assert.deepEqual(chosen(t), ["John 3:16 · Passage"]);
  assert.equal(bar(t).hidden, false);
  assert.equal(count(t), "1 chosen");
  click(rowLined(t, "John 3:17 · Note"), { ctrlKey: true });
  assert.equal(count(t), "2 chosen");
  // This sheet's row takes focus but no choosing.
  click(rowLined(t, "This sheet"));
  assert.equal(count(t), "2 chosen");
  assert.ok(document.activeElement === rowLined(t, "This sheet"));
  // Clear, and a plain click chooses that row alone; Shift reaches from it.
  click(buttonNamed(t, "Clear"));
  click(rowLined(t, "Sheet"));
  assert.deepEqual(chosen(t), ["Sheet"]);
  click(rowLined(t, "John 3:17 · Note"), { shiftKey: true });
  assert.deepEqual(chosen(t), ["Sheet", "John 3:16 · Passage", "John 3:17 · Note"]);
  click(buttonNamed(t, "Clear"));
  assert.deepEqual(chosen(t), []);
  assert.equal(bar(t).hidden, true);
  assert.ok(document.activeElement?.getAttribute("role") === "option", "focus goes back to a row");
});

test("while any row is chosen every row that can be has a tick box, and a second click lets go of one (E337)", async () => {
  const { page, collection } = await setUp();
  const t = tab(collection.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  const list = t.el.querySelector(".desk-beside__list");
  const tick = (line) => rowLined(t, line).querySelector(".desk-nb__tick");
  const ticked = () => rowsOf(t).filter((r) => r.querySelector(".kit-check")?.checked).map(lineOf);
  const passage = "John 3:16 · Passage";
  const note = "John 3:17 · Note";
  assert.equal(list.hasAttribute("data-choosing"), false, "no boxes with nothing chosen");
  assert.equal(rowLined(t, "This sheet").querySelector(".kit-check"), null, "the sheet's own row has none");
  const box = tick(passage).querySelector(".kit-check");
  assert.equal(box.inert, true, "a picture of the row's state, no control of its own");
  assert.equal(tick(passage).getAttribute("aria-hidden"), "true");

  click(rowLined(t, passage));
  assert.equal(list.hasAttribute("data-choosing"), true);
  assert.deepEqual(ticked(), [passage]);
  // One chosen: a click on another chooses that one in its place, and on its box adds it.
  click(rowLined(t, note));
  assert.deepEqual(chosen(t), [note]);
  click(tick(passage));
  assert.deepEqual(chosen(t), [passage, note]);
  // Several chosen: a click anywhere on a row adds it or takes it away.
  click(rowLined(t, "Sheet"));
  assert.deepEqual(chosen(t), ["Sheet", passage, note]);
  click(rowLined(t, passage));
  assert.deepEqual(chosen(t), ["Sheet", note]);
  assert.deepEqual(ticked(), ["Sheet", note]);
  assert.equal(count(t), "2 chosen");
  // The last let go, the boxes go with it.
  click(tick("Sheet"));
  click(rowLined(t, note));
  assert.deepEqual(chosen(t), []);
  assert.equal(list.hasAttribute("data-choosing"), false);
  assert.equal(bar(t).hidden, true);
});

test("from the keyboard: the arrows, Space, Shift, Ctrl+A, and Escape", async () => {
  const { page, collection } = await setUp();
  const t = tab(collection.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  // One row takes Tab; the focus method puts the reader on it.
  assert.deepEqual(rowsOf(t).map((r) => r.tabIndex), [0, -1, -1, -1]);
  t.focus();
  assert.ok(document.activeElement === rowsOf(t)[0]);
  key(document.activeElement, "ArrowDown");
  assert.ok(document.activeElement === rowLined(t, "Sheet"), "the arrows go row by row");
  key(document.activeElement, " ");
  assert.deepEqual(chosen(t), ["Sheet"]);
  key(document.activeElement, "ArrowDown", { shiftKey: true });
  assert.deepEqual(chosen(t), ["Sheet", "John 3:16 · Passage"]);
  key(document.activeElement, "a", { ctrlKey: true });
  assert.deepEqual(chosen(t), ["Sheet", "John 3:16 · Passage", "John 3:17 · Note"], "everything but this sheet");
  let heard = false;
  const outer = () => (heard = true);
  document.addEventListener("keydown", outer);
  const esc = key(document.activeElement, "Escape");
  assert.equal(esc.defaultPrevented, true);
  assert.equal(heard, false, "Escape that clears goes no further");
  assert.deepEqual(chosen(t), []);
  assert.equal(key(document.activeElement, "Escape").defaultPrevented, false, "with nothing chosen it passes by");
  assert.equal(heard, true);
  document.removeEventListener("keydown", outer);
  key(document.activeElement, "End");
  assert.ok(document.activeElement === rowLined(t, "John 3:17 · Note"));
  key(document.activeElement, "Enter");
  assert.deepEqual(chosen(t), ["John 3:17 · Note"]);
});

test("Add to sheet hands the page an offer of the chosen rows; a note goes on headed “From my notes” (ST-45, ST-47)", async () => {
  const { page, collection } = await setUp();
  const ed = standIn(page);
  const t = tab(collection.id, { here: { id: page.id, editor: ed } });
  await drawn(t);
  click(rowLined(t, "John 3:16 · Passage"));
  click(rowLined(t, "John 3:17 · Note"), { ctrlKey: true });
  const add = buttonNamed(t, "Add to sheet");
  assert.ok(add.classList.contains("kit-btn--filled"), "the bar's one filled button");
  assert.equal(add.getAttribute("aria-disabled"), null);
  click(add);
  assert.equal(ed.offers.length, 1);
  const [offer] = ed.offers;
  const chapters = await offer.ready;
  const made = offer.parts(page, chapters);
  assert.deepEqual(made.parts.map((m) => m.type), ["passage", "text"], "the chosen rows, in the collection's order");
  assert.equal(made.parts[0].verse, 16);
  assert.match(made.parts[1].html, /<strong>From my notes · John 3:17<\/strong> Love is sent, not condemning\./);
  assert.equal(offer.said(made), "2 parts added from Advent series.");
  // Landed, the choice is done with.
  offer.done(made);
  assert.deepEqual(chosen(t), []);
  assert.equal(bar(t).hidden, true);
});

test("another sheet chosen goes on as the Leader only line naming it, and the reader is shown why (Q364)", async () => {
  const { page, collection } = await setUp();
  const ed = standIn(page);
  const t = tab(collection.id, { here: { id: page.id, editor: ed } });
  await drawn(t);
  click(rowLined(t, "Sheet"));
  click(buttonNamed(t, "Add to sheet"));
  const [offer] = ed.offers;
  const made = offer.parts(page, await offer.ready);
  assert.equal(made.parts.length, 1);
  assert.equal(made.parts[0].leaderOnly, true);
  assert.match(made.parts[0].html, /Also in this collection: the sheet “Echo study\.”/);
  assert.equal(made.skippedSheets.length, 1);
  offer.done(made);
  assert.equal(notice(), "1 part added from Advent series. 1 sheet wasn’t added; it is a sheet of its own.");
});

test("Add to sheet says why it can't act yet", async () => {
  const { page, collection } = await setUp();
  let ed = null;
  const t = tab(collection.id, { here: () => ({ id: page.id, editor: ed }) });
  await drawn(t);
  click(rowLined(t, "John 3:16 · Passage"));
  const add = buttonNamed(t, "Add to sheet");
  const why = () => document.getElementById(add.getAttribute("aria-describedby"))?.textContent ?? "";
  assert.equal(add.getAttribute("aria-disabled"), "true", "unavailable, but still focusable");
  assert.equal(why(), "The sheet is still opening. Try again in a moment.");
  click(add);
  assert.equal(notice(), "The sheet is still opening. Try again in a moment.");
  // A sheet made with a newer version of Study can't take parts here.
  ed = standIn({ ...page, sheetFormat: 99 });
  click(rowLined(t, "John 3:17 · Note"), { ctrlKey: true });
  assert.equal(why(), "This sheet was made with a newer version of Study, so it can’t be changed here.");
  click(add);
  assert.equal(ed.offers.length, 0);
  // Once the sheet is there, it acts.
  ed = standIn(page);
  click(rowLined(t, "John 3:16 · Passage"), { ctrlKey: true });
  assert.equal(add.getAttribute("aria-disabled"), null);
  click(add);
  assert.equal(ed.offers.length, 1);
});

test("a row drags a token for its offer: the chosen rows when it is one of them, else that row alone (ST-46)", async () => {
  const { page, collection } = await setUp();
  const t = tab(collection.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  const note = rowLined(t, "John 3:17 · Note");
  const dt = new DataTransfer();
  drag("dragstart", note, dt);
  assert.deepEqual([...dt.types], [OFFER_TYPE], "a token alone: dropped anywhere else, it puts no words down");
  assert.equal(dt.effectAllowed, "copy");
  let offer = takeOffer(dt);
  assert.ok(offer, "held while the drag lasts");
  assert.deepEqual(offer.parts(page, await offer.ready).parts.map((m) => m.type), ["text"]);
  drag("dragend", note, dt);
  assert.equal(takeOffer(dt), null, "let go when it ends");

  click(rowLined(t, "John 3:16 · Passage"));
  click(note, { ctrlKey: true });
  const two = new DataTransfer();
  drag("dragstart", rowLined(t, "John 3:16 · Passage"), two);
  offer = takeOffer(two);
  assert.deepEqual(offer.parts(page, await offer.ready).parts.map((m) => m.type), ["passage", "text"]);
  drag("dragend", rowLined(t, "John 3:16 · Passage"), two);

  const own = new DataTransfer();
  drag("dragstart", rowLined(t, "This sheet"), own);
  assert.deepEqual([...own.types], [], "this sheet's row doesn't drag");
});

test("a change to the page's own sheet sets its row's name in place and takes no node out of the tab (SH-39)", async () => {
  const { page, other, collection } = await setUp();
  const t = tab(collection.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  const removed = [];
  const watch = new MutationObserver((records) => {
    for (const r of records) removed.push(...r.removedNodes);
  });
  watch.observe(t.el, { childList: true, subtree: true });
  await keep({ ...page, title: "Lent study, week 2", modified: new Date(Date.now() + 1000).toISOString() });
  await until(() => rowLined(t, "This sheet").textContent.startsWith("Lent study, week 2"), 3000, "the new name");
  await new Promise((r) => setTimeout(r, 120)); // past the tab's redraw delay
  watch.disconnect();
  assert.deepEqual(removed, [], "nothing taken out");
  // Any other change draws again: another sheet's new name, a new passage.
  await keep({ ...other, title: "Echo study, again", modified: new Date(Date.now() + 1000).toISOString() });
  await until(() => rowLined(t, "Sheet")?.textContent.startsWith("Echo study, again"), 3000, "the other sheet's name");
  const john317 = passageMember({ bookKey: "john", chapter: 3, verse: 17, endVerse: 17 });
  await keep({ ...collection, members: [...collection.members, john317], modified: new Date(Date.now() + 2000).toISOString() });
  await until(() => rowLined(t, "John 3:17 · Passage"), 3000, "the new passage");
});

test("a collection gone says so", async () => {
  const { page, collection } = await setUp();
  const t = tab(collection.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  await store.remove(collection.id);
  await until(() => !t.el.querySelector(".desk-nb__empty").hidden, 3000, "the empty line");
  assert.equal(t.el.querySelector(".desk-nb__empty").textContent, "This collection isn’t in your Notebook anymore.");
  assert.equal(t.el.querySelector(".desk-beside__head").hidden, true);
  assert.deepEqual(rowsOf(t), []);
});

test("beside the Notebook it is the collection to look at: a plain list, nothing to choose or drag (E304)", async () => {
  const { collection } = await setUp();
  const opened = [];
  // No sheet in the place: sheetHere is null when the tab is made.
  const t = tab(collection.id, { here: null, showCollection: (id) => opened.push(id) });
  const shown = () => [...t.el.querySelectorAll('[role="listitem"].desk-beside__row')];
  await until(() => shown().length === 4 && t.el.querySelector(".desk-beside__verses")?.textContent.startsWith("Verse"), 3000, "the rows");
  assert.equal(t.el.querySelector(".desk-beside__lede").hidden, true, "no line about a sheet");
  const list = t.el.querySelector(".desk-beside__list");
  assert.equal(list.getAttribute("role"), "list");
  assert.equal(list.getAttribute("aria-multiselectable"), null);
  assert.equal(list.getAttribute("aria-label"), "Advent series");
  assert.deepEqual(shown().map(lineOf), ["Sheet", "Sheet", "John 3:16 · Passage", "John 3:17 · Note"], "no sheet here, so none is this sheet");
  // Bible order's "Sheets" is an item holding its heading and a list of its own.
  const group = list.querySelector('.desk-nb__group[role="list"]');
  assert.equal(document.getElementById(group.getAttribute("aria-labelledby")).textContent, "Sheets");
  assert.equal(group.closest(".desk-nb__section").getAttribute("role"), "listitem");
  assert.equal(group.querySelectorAll('[role="listitem"]').length, 2);
  // Nothing chooses, offers, or drags: no options, no foot bar, no buttons, no tab stops in the rows.
  assert.deepEqual(rowsOf(t), []);
  assert.equal(bar(t), null);
  assert.equal(t.el.querySelector("[draggable]"), null);
  assert.equal(t.el.querySelector("button"), null);
  assert.equal(shown().some((r) => r.hasAttribute("tabindex")), false);
  // So the keyboard scrolls the tab itself, a named region, as the LIT tab's text.
  const scroller = t.el.querySelector(".desk-beside__body");
  assert.deepEqual([scroller.tabIndex, scroller.getAttribute("role"), scroller.getAttribute("aria-label")], [0, "region", "Advent series"]);
  click(shown()[2]);
  assert.equal(t.el.querySelector('[aria-selected="true"]'), null, "a press chooses nothing");
  // Its place's link is the way to tend it, and focus starts there.
  const open = t.el.querySelector("a.desk-beside__open");
  assert.equal(open.textContent, "Open Advent series");
  t.focus();
  assert.ok(document.activeElement === open, "focus goes to the place's link");
  assert.equal(click(open).defaultPrevented, true);
  assert.deepEqual(opened, [collection.id]);
  // A change still draws it again, and a collection gone says so.
  await store.remove(collection.id);
  await until(() => !t.el.querySelector(".desk-nb__empty").hidden, 3000, "the empty line");
  assert.equal(t.el.querySelector(".desk-nb__empty").textContent, "This collection isn’t in your Notebook anymore.");
  assert.deepEqual(shown(), []);
});

test("beside the Notebook a press on a row the Notebook lists shows it there; one Tab stop, the arrows among them (E309)", async () => {
  const { collection, note } = await setUp();
  const later = await keep(noteOn(18, "Not condemned."));
  await store.change(async ({ get }) => {
    const c = await get(collection.id);
    return planSave({ ...c, members: [...c.members, itemMember(later.id)] });
  });
  const asked = [];
  const t = tab(collection.id, { here: null, showInNotebook: async (id) => (asked.push(id), true) });
  const shown = () => [...t.el.querySelectorAll('[role="listitem"].desk-beside__row')];
  const shows = () => [...t.el.querySelectorAll("button.desk-beside__show")];
  await until(() => shown().length === 5 && shows().length === 2, 3000, "the rows");
  // The notes have a press; the sheets (places of their own) and the passage (no row there) stay plain.
  const pressable = shown().filter((r) => r.querySelector(".desk-beside__show")).map(lineOf);
  assert.deepEqual(pressable, ["John 3:17 · Note", "John 3:18 · Note"]);
  assert.deepEqual(shows().map((b) => b.getAttribute("aria-label")), ["Show John 3:17 note in the Notebook", "Show John 3:18 note in the Notebook"]);
  assert.equal(t.el.querySelector(".desk-beside__list").classList.contains("desk-beside__list--shown"), true, "hairlines part the rows");
  // One Tab stop among them, the first to start.
  assert.deepEqual(shows().map((b) => b.tabIndex), [0, -1]);
  // A press anywhere on the row is its button's, which asks the Notebook beside.
  click(shows()[1]);
  assert.deepEqual(asked, [later.id]);
  assert.deepEqual(shows().map((b) => b.tabIndex), [-1, 0], "the Tab stop goes with the press");
  // The arrows, Home, and End move among them.
  shows()[1].focus();
  key(shows()[1], "ArrowUp");
  assert.ok(document.activeElement === shows()[0]);
  key(shows()[0], "End");
  assert.ok(document.activeElement === shows()[1]);
  key(shows()[1], "Home");
  assert.ok(document.activeElement === shows()[0]);
  key(document.activeElement, "Enter");
  click(document.activeElement);
  assert.deepEqual(asked, [later.id, note.id]);
  // A redraw keeps the Tab stop and focus where they were.
  await store.change(async ({ get }) => {
    const c = await get(collection.id);
    return planSave({ ...c, name: "Advent series, again" });
  });
  await until(() => t.el.querySelector(".desk-beside__list").getAttribute("aria-label") === "Advent series, again", 3000, "the redraw");
  assert.deepEqual(shows().map((b) => b.tabIndex), [0, -1]);
  assert.ok(document.activeElement === shows()[0], "focus stays on the row's press");
  document.activeElement?.blur();
});

test("beside the Notebook with no way to show a row, the rows are only shown", async () => {
  const { collection } = await setUp();
  const t = tab(collection.id, { here: null });
  await until(() => t.el.querySelectorAll('[role="listitem"].desk-beside__row').length === 4, 3000, "the rows");
  assert.equal(t.el.querySelector("button"), null);
});

/* ── Beside a real sheet ── */

/** The page's sheet in the editor, as Study's sheet place has it, with the tab beside it. */
async function besideEditor() {
  const set = await setUp();
  let shown = set.page.id;
  editor = createSheetEditor({
    store,
    ctx,
    idSuffix: "t",
    getSheet: () => shown,
    setSheet: (id) => {
      shown = id;
    },
    askFirst: false,
  });
  editor.el.dataset.testRoot = "editor";
  document.body.append(editor.el);
  await until(() => editor.el.querySelector(".desk-sheet__title"), 3000, "the sheet");
  const t = tab(set.collection.id, { here: { id: set.page.id, editor } });
  await drawn(t);
  return { ...set, t };
}

const card = (heading) => [...editor.el.querySelectorAll(".desk-sheet__module")].find((c) => c.textContent.includes(heading));
const savedModules = async (id) => (await store.get(id)).modules;
const headsOf = (modules) => modules.map((m) => (m.type === "passage" ? `John 3:${m.verse}` : (m.html ?? "").replace(/<[^>]+>/g, "").slice(0, 24)));

test("Add to sheet lands after the part chosen on the page, in one change that one undo takes back (ST-45)", async () => {
  const { page, t } = await besideEditor();
  card("Opening").dispatchEvent(new Event("pointerdown", { bubbles: true }));
  assert.ok(card("Opening").hasAttribute("data-chosen"));
  click(rowLined(t, "John 3:16 · Passage"));
  click(rowLined(t, "John 3:17 · Note"), { ctrlKey: true });
  click(buttonNamed(t, "Add to sheet"));
  await until(async () => (await savedModules(page.id)).length === 4, 3000, "the parts");
  assert.deepEqual(headsOf(await savedModules(page.id)), ["Opening", "John 3:16", "From my notes · John 3:1", "Closing"]);
  await until(() => chosen(t).length === 0, 3000, "the choice cleared");
  assert.equal(bar(t).hidden, true);
  // The last part added is chosen, so the next lands after it.
  const added = (await savedModules(page.id))[2];
  await until(() => editor.el.querySelector(`[data-module-id="${added.id}"]`)?.hasAttribute("data-chosen"), 3000, "the last part chosen");
  // One change: one undo takes both back.
  await undoEntry(store.lastEntry());
  await until(async () => (await savedModules(page.id)).length === 2, 3000, "the undo");
  assert.deepEqual(headsOf(await savedModules(page.id)), ["Opening", "Closing"]);
});

test("with no part chosen on the page, Add to sheet lands at the end, and a second add goes on again, said (E302)", async () => {
  const { page, t } = await besideEditor();
  click(rowLined(t, "John 3:16 · Passage"));
  click(buttonNamed(t, "Add to sheet"));
  await until(async () => (await savedModules(page.id)).length === 3, 3000, "the passage");
  assert.deepEqual(headsOf(await savedModules(page.id)), ["Opening", "Closing", "John 3:16"]);
  await until(() => chosen(t).length === 0, 3000, "the choice cleared");
  click(rowLined(t, "John 3:16 · Passage"));
  click(buttonNamed(t, "Add to sheet"));
  await until(() => notice() === "1 part added from Advent series. It was on the sheet already.", 3000, "the notice");
  assert.deepEqual(headsOf(await savedModules(page.id)), ["Opening", "Closing", "John 3:16", "John 3:16"]);
});

test("a row dropped on the page lands where its green line showed, and no part's words take it (ST-46)", async () => {
  const { page, t } = await besideEditor();
  // The parts' places on the page, which happy-dom doesn't lay out.
  const box = (top) => () => ({ top, bottom: top + 100, height: 100, left: 0, right: 600, width: 600, x: 0, y: top });
  card("Opening").getBoundingClientRect = box(0);
  card("Closing").getBoundingClientRect = box(100);
  const row = rowLined(t, "John 3:17 · Note");
  const dt = new DataTransfer();
  drag("dragstart", row, dt);
  const target = card("Closing");
  assert.equal(drag("dragenter", target, dt, 120).defaultPrevented, true);
  const over = drag("dragover", target, dt, 120);
  assert.equal(over.defaultPrevented, true);
  assert.equal(dt.dropEffect, "copy");
  const line = editor.el.querySelector(".desk-sheet__drop");
  assert.ok(line, "the green line shows");
  assert.ok(line.nextElementSibling === card("Closing"), "above the part under the pointer's half");
  const drop = drag("drop", target, dt, 120);
  assert.equal(drop.defaultPrevented, true);
  assert.equal(editor.el.querySelector(".desk-sheet__drop"), null, "the line goes with the drop");
  drag("dragend", row, dt);
  await until(async () => (await savedModules(page.id)).length === 3, 3000, "the note's part");
  assert.deepEqual(headsOf(await savedModules(page.id)), ["Opening", "From my notes · John 3:1", "Closing"]);
  assert.doesNotMatch((await savedModules(page.id))[2].html, /Love/, "the part it was dropped on took no words");
});

test("a record a rule brings in says how on its line, “by its color” (Q415)", async () => {
  const page = await keep(sheetOf("Rules study"));
  await keep(createRecord("highlight", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, color: "yellow", quote: { exact: "words", prefix: "", suffix: "" } }, opCtx()));
  const c = await keep(createCollection({ name: "Yellow ones", members: [ruleMember({ kind: "highlight", color: "yellow" })] }, opCtx()));
  const t = tab(c.id, { here: { id: page.id, editor: standIn(page) } });
  await until(() => rowsOf(t).length > 0, 3000, "the rows");
  assert.deepEqual(rowsOf(t).map(lineOf), ["John 3:16 · Yellow highlight · by its color"]);
});

test("a drag of anything else passes the page by", async () => {
  await besideEditor();
  const dt = new DataTransfer();
  dt.setData("text/plain", "Some words");
  assert.equal(drag("dragover", card("Closing"), dt, 120).defaultPrevented, false);
  assert.equal(editor.el.querySelector(".desk-sheet__drop"), null);
});
