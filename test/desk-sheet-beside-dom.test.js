// Another sheet beside a sheet (Featherboa's Phase 11e; SITE-FEATHERBOA.md,
// "What each place shows beside it": "Another sheet is there to copy from";
// ST-39, ST-67): sheets/sheet-beside.js, the Sheet tab in a sheet's place,
// driven in a browser DOM over the real store on fake-indexeddb, with the
// passage reader faked. First the tab alone, beside a stand-in for the page's
// editor: its first line, its rows (each part named as the page names it),
// choosing them, the offer it hands the page, and Add waiting for its write.
// A change to the page's own sheet, which its autosave makes as the reader
// types, draws nothing here (SH-39). Then beside a real sheet editor, where
// Add to sheet puts copies on in one change that one undo takes back.
// Choosing and dragging are offer-rows.js's, which the Collection tab's test
// drives in full (test/desk-collection-beside-dom.test.js).

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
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

const { createSheetBeside, EMPTY, GONE, LEDE, NEWER, SELF, partKind } = await import("../src/scripts/desk/sheets/sheet-beside.js");
const { OFFER_TYPE, takeOffer } = await import("../src/scripts/desk/sheets/sheet-offers.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory, undoEntry } = await import("../src/scripts/desk/history.js");
const { createSheetEditor } = await import("../src/scripts/desk/sheets/sheet-editor.js");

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
const later = (record, fields, ms = 1000) => ({ ...record, ...fields, modified: new Date(Date.now() + ms).toISOString() });
const sheetOf = (title, modules = []) => createSheet({ title, modules }, opCtx());
const POLL = { id: "00000000-0000-4000-8000-0000000009ff", type: "poll", choices: ["Yes", "No"] };

/** The page's sheet, "Lent study," and the sheet beside it, "Echo study," with one part of every kind. */
async function setUp({ pageModules } = {}) {
  const page = await keep(
    sheetOf("Lent study", pageModules ?? [makeModule("text", { html: "<h2>Opening</h2>" }), makeModule("text", { html: "<h2>Closing</h2>" })]),
  );
  const made = sheetOf("Echo study", [
      makeModule("text", { html: "<h2>Gathering</h2><p>Welcome everyone, and pray.</p>" }),
      makeModule("passage", {
        bookKey: "john",
        chapter: 3,
        verse: 16,
        endVerse: 17,
        blanks: [{ id: "b1", verse: 16, exact: "loved", prefix: "God so ", suffix: " the", hint: "none" }],
      }),
      makeModule("question", { html: "<p>What does love send?</p>", leaderOnly: true }),
      makeModule("question", { prompt: "Ask your own question." }),
      makeModule("space", { lines: 4 }),
      makeModule("keyTerms"),
      makeModule("pageBreak"),
  ]);
  // Last, a part only a newer version of Study knows (format principle 6).
  const other = await keep({ ...made, modules: [...made.modules, POLL] });
  return { page, other };
}

/** A stand-in for the page's editor: its sheet, and the offers it was handed. */
function standIn(sheet, { put = null } = {}) {
  const offers = [];
  return { offers, sheet: () => sheet, putParts: async (offer) => (offers.push(offer), put ? put(offer) : true) };
}

/** The tab, as desk-panes.js mounts it beside the sheet `here` names. */
function tab(sheetId, { here = null, openSheet = null, paneId = "s1", reads = [] } = {}) {
  const t = createSheetBeside({
    store,
    paneId,
    getSheet: () => sheetId,
    sheetHere: () => (typeof here === "function" ? here() : here),
    openSheet,
    passageText: async (where) => (reads.push(where), `Verse ${where.verse} words.`),
  });
  t.el.dataset.testRoot = paneId;
  document.body.append(t.el);
  live.push(t);
  return t;
}

const rowsOf = (t) => [...t.el.querySelectorAll('[role="option"]')];
const lineOf = (row) => row.querySelector(".desk-nb__line").textContent;
const wordsOf = (row) => row.querySelector(".desk-nb__words")?.textContent ?? null;
const rowLined = (t, line) => rowsOf(t).find((r) => lineOf(r) === line);
const chosen = (t) => rowsOf(t).filter((r) => r.getAttribute("aria-selected") === "true").map(lineOf);
const bar = (t) => t.el.querySelector(".desk-beside__bar");
const buttonNamed = (t, name) => [...t.el.querySelectorAll("button")].find((b) => b.textContent === name);
const emptyLine = (t) => t.el.querySelector(".desk-nb__empty");
const notice = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const click = (el, init = {}) => {
  const e = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init });
  el.dispatchEvent(e);
  return e;
};
/** A drag event carrying `dt` (happy-dom's DragEvent drops it from its init). */
function drag(type, el, dt) {
  const e = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(e, "dataTransfer", { value: dt });
  el.dispatchEvent(e);
  return e;
}
const drawn = (t) => until(() => rowsOf(t).length > 0 && rowLined(t, "John 3:16–17 · Passage · 1 blank") && wordsOf(rowLined(t, "John 3:16–17 · Passage · 1 blank")) === "Verse 16 words.", 3000, "the rows");

/* ── The tab alone ── */

test("with no notebook the tab is one line", () => {
  const t = createSheetBeside({ store: null, getSheet: () => null });
  assert.match(t.el.textContent, /sheets can’t be saved here/);
  assert.equal(t.el.querySelector("button, [role='option']"), null);
});

test("its first line is “A sheet to copy from,” over a link to the other sheet's place (Q366)", async () => {
  const { page, other } = await setUp();
  const opened = [];
  const t = tab(other.id, { here: { id: page.id, editor: standIn(page) }, openSheet: (id) => opened.push(id) });
  await drawn(t);
  assert.equal(t.el.querySelector(".desk-beside__lede").textContent, LEDE);
  assert.equal(LEDE, "A sheet to copy from");
  const open = t.el.querySelector("a.desk-beside__open");
  assert.equal(open.textContent, "Open “Echo study”");
  assert.match(open.getAttribute("href"), new RegExp(`study/\\?sheet=${other.id}$`));
  // A plain click opens the place here; a modified one is the link's (a new tab).
  assert.equal(click(open).defaultPrevented, true);
  assert.deepEqual(opened, [other.id]);
  assert.equal(click(open, { ctrlKey: true }).defaultPrevented, false);
  assert.deepEqual(opened, [other.id]);
});

test("its rows are the other sheet's parts, in its order, each named as the page names it (ST-39)", async () => {
  const { page, other } = await setUp();
  const t = tab(other.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  const list = t.el.querySelector('[role="listbox"]');
  assert.equal(list.getAttribute("aria-multiselectable"), "true");
  assert.equal(list.getAttribute("aria-label"), "Echo study");
  assert.deepEqual(rowsOf(t).map(lineOf), [
    "Text",
    "John 3:16–17 · Passage · 1 blank",
    "Question · Leader only",
    "Question",
    "Space to write · 4 lines",
    "Key terms",
    "Page break",
    "Part",
  ]);
  assert.deepEqual(rowsOf(t).map(wordsOf), [
    "Gathering Welcome everyone, and pray.",
    "Verse 16 words.",
    "What does love send?",
    "Ask your own question.",
    null,
    null,
    null,
    "Made by a newer version of Study.",
  ]);
  // A text part's heading runs in, in the headings' face; an empty part's prompt is quiet.
  assert.equal(rowsOf(t)[0].querySelector(".desk-beside__lead").textContent, "Gathering");
  assert.ok(rowsOf(t)[3].querySelector(".desk-nb__words").classList.contains("desk-beside__none"));
  // The part only a newer version knows shows, unavailable; every other drags.
  const poll = rowLined(t, "Part");
  assert.equal(poll.getAttribute("aria-disabled"), "true");
  assert.equal(poll.getAttribute("draggable"), null);
  assert.ok(rowsOf(t).slice(0, -1).every((r) => r.getAttribute("draggable") === "true"));
  // Nothing edits the other sheet here: no ordering, removing, or renaming.
  assert.deepEqual(
    [...t.el.querySelectorAll("button")].map((b) => b.textContent),
    ["Clear", "Add to sheet"],
  );
});

test("a part's small line and a passage's words follow the page's names", async () => {
  assert.equal(partKind({ type: "text", leaderOnly: true }), "Text · Leader only");
  assert.equal(partKind({ type: "passage", blanks: [{}, {}] }), "Passage · 2 blanks");
  assert.equal(partKind({ type: "space", lines: 1 }), "Space to write · 1 line");
  assert.equal(partKind({ type: "pageBreak", leaderOnly: true }), "Page break", "a break is on both copies");
  // A passage made from a selection is read as the part of the verse its quote names.
  const quote = { exact: "so loved the world", prefix: "For God ", suffix: "." };
  const page = await keep(sheetOf("Lent study"));
  const part = await keep(sheetOf("Echo study", [makeModule("passage", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, quote })]));
  const reads = [];
  const t = tab(part.id, { here: { id: page.id, editor: standIn(page) }, reads });
  await until(() => rowsOf(t).length === 1 && wordsOf(rowsOf(t)[0]) === "Verse 16 words.", 3000, "the row");
  assert.equal(lineOf(rowsOf(t)[0]), "John 3:16 (part) · Passage");
  assert.deepEqual(reads.at(-1).quote, quote);
});

test("Add to sheet hands the page the chosen parts, whole, under new ids, in the other sheet's order (ST-45)", async () => {
  const { page, other } = await setUp();
  const ed = standIn(page);
  const t = tab(other.id, { here: { id: page.id, editor: ed } });
  await drawn(t);
  click(rowLined(t, "Question · Leader only"));
  click(rowLined(t, "Text"), { ctrlKey: true });
  assert.equal(t.el.querySelector(".search-pickbar__count").textContent, "2 chosen");
  click(buttonNamed(t, "Add to sheet"));
  assert.equal(ed.offers.length, 1);
  const [offer] = ed.offers;
  const made = offer.parts(page, await offer.ready);
  assert.deepEqual(made.parts.map((m) => m.type), ["text", "question"], "the other sheet's order");
  assert.equal(made.parts[1].leaderOnly, true, "Leader only carries");
  assert.equal(made.parts[0].html, other.modules[0].html);
  assert.ok(made.parts.every((m) => !other.modules.some((o) => o.id === m.id)), "new ids");
  assert.equal(offer.said(made), "2 parts added from “Echo study.”");
  // Landed, the choice is done with; nothing left out, so nothing more is shown.
  offer.done(made);
  assert.deepEqual(chosen(t), []);
  assert.equal(bar(t).hidden, true);
});

test("parts are ticked and let go as the Notebook's rows are; a part drawn again keeps its tick, and Add takes the boxes away (E337)", async () => {
  const { page, other } = await setUp();
  const ed = standIn(page);
  const t = tab(other.id, { here: { id: page.id, editor: ed } });
  await drawn(t);
  const list = t.el.querySelector(".desk-beside__list");
  const tick = (line) => rowLined(t, line).querySelector(".desk-nb__tick");
  const ticked = () => rowsOf(t).filter((r) => r.querySelector(".kit-check")?.checked).map(lineOf);
  click(rowLined(t, "Text"));
  assert.equal(list.hasAttribute("data-choosing"), true);
  click(rowLined(t, "Text"));
  assert.equal(list.hasAttribute("data-choosing"), false, "a second click lets go");
  assert.equal(rowLined(t, "Part").querySelector(".kit-check"), null, "a part that can't go on has no box");

  click(rowLined(t, "Text"));
  click(tick("Question · Leader only"));
  click(rowLined(t, "Page break"));
  assert.deepEqual(chosen(t), ["Text", "Question · Leader only", "Page break"]);
  // The part changed in the other sheet: its row is drawn again, chosen and ticked still.
  const before = rowLined(t, "Text");
  await keep(later(other, { modules: other.modules.map((m, i) => (i === 0 ? { ...m, html: "<h2>Gathering</h2><p>Welcome everyone.</p>" } : m)) }));
  await until(() => wordsOf(rowLined(t, "Text")) === "Gathering Welcome everyone.", 3000, "the part's new words");
  assert.equal(rowLined(t, "Text") === before, false, "a new row");
  assert.deepEqual(ticked(), ["Text", "Question · Leader only", "Page break"]);

  click(buttonNamed(t, "Add to sheet"));
  const made = ed.offers[0].parts(page, await ed.offers[0].ready);
  assert.deepEqual(made.parts.map((m) => m.type), ["text", "question", "pageBreak"]);
  ed.offers[0].done(made);
  assert.deepEqual(ticked(), []);
  assert.equal(list.hasAttribute("data-choosing"), false);
});

test("a part on the sheet already goes on again and a second Key terms box doesn't, and the reader sees both (E302)", async () => {
  const { page, other } = await setUp({
    pageModules: [makeModule("text", { html: "<h2>Gathering</h2><p>Welcome everyone, and pray.</p>" }), makeModule("keyTerms")],
  });
  const ed = standIn(page);
  const t = tab(other.id, { here: { id: page.id, editor: ed } });
  await drawn(t);
  click(rowLined(t, "Text"));
  click(rowLined(t, "Key terms"), { ctrlKey: true });
  click(rowLined(t, "Page break"), { ctrlKey: true });
  click(buttonNamed(t, "Add to sheet"));
  const [offer] = ed.offers;
  const made = offer.parts(page, await offer.ready);
  assert.deepEqual(made.parts.map((m) => m.type), ["text", "pageBreak"]);
  offer.done(made);
  assert.equal(
    notice(),
    "2 parts added from “Echo study.” One of them was on this sheet already. This sheet already has a Key terms box, so that one wasn’t added.",
  );
  assert.equal(offer.none({ parts: [], again: 0, keyTermsHeld: 1, leftOut: 0, unknown: 0 }), "This sheet already has a Key terms box, so nothing was added.");
});

test("Add waits for its write: unavailable while it runs, so a second press adds nothing", async () => {
  const { page, other } = await setUp();
  let land;
  const ed = standIn(page, { put: () => new Promise((r) => (land = r)) });
  const t = tab(other.id, { here: { id: page.id, editor: ed } });
  await drawn(t);
  click(rowLined(t, "Text"));
  const add = buttonNamed(t, "Add to sheet");
  click(add);
  assert.equal(add.getAttribute("aria-disabled"), "true", "busy, and still focusable");
  assert.equal(add.getAttribute("aria-describedby"), null, "a busy button gives no reason");
  click(add);
  assert.equal(ed.offers.length, 1, "the second press waited");
  land(true);
  await until(() => add.getAttribute("aria-disabled") === null, 3000, "Add again");
  click(add);
  assert.equal(ed.offers.length, 2);
  land(true);
});

test("a row drags a token for its offer; the part only a newer version knows doesn't drag (ST-46)", async () => {
  const { page, other } = await setUp();
  const t = tab(other.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  const dt = new DataTransfer();
  drag("dragstart", rowLined(t, "Space to write · 4 lines"), dt);
  assert.deepEqual([...dt.types], [OFFER_TYPE]);
  const offer = takeOffer(dt);
  assert.deepEqual(offer.parts(page, await offer.ready).parts.map((m) => m.type), ["space"]);
  drag("dragend", rowLined(t, "Space to write · 4 lines"), dt);
  const none = new DataTransfer();
  drag("dragstart", rowLined(t, "Part"), none);
  assert.deepEqual([...none.types], []);
});

test("for the place's own sheet, a sheet gone, or one made by a newer version, it says so in place of rows", async () => {
  const { page, other } = await setUp();
  const own = tab(page.id, { here: { id: page.id, editor: standIn(page) }, paneId: "own" });
  await until(() => !emptyLine(own).hidden, 3000, "the line");
  assert.equal(emptyLine(own).textContent, SELF);
  assert.equal(own.el.querySelector(".desk-beside__head").hidden, true);

  const newer = await keep(later(sheetOf("Later study", [makeModule("text", { html: "<p>Hi.</p>" })]), { sheetFormat: 99 }));
  const t2 = tab(newer.id, { here: { id: page.id, editor: standIn(page) }, paneId: "newer" });
  await until(() => !emptyLine(t2).hidden, 3000, "the line");
  assert.equal(emptyLine(t2).textContent, NEWER);
  assert.equal(t2.el.querySelector(".desk-beside__open").textContent, "Open “Later study”", "its place is still a link away");
  assert.deepEqual(rowsOf(t2), []);

  const blank = await keep(sheetOf("Nothing yet", []));
  const t3 = tab(blank.id, { here: { id: page.id, editor: standIn(page) }, paneId: "blank" });
  await until(() => !emptyLine(t3).hidden, 3000, "the line");
  assert.equal(emptyLine(t3).textContent, EMPTY);

  const t4 = tab(other.id, { here: { id: page.id, editor: standIn(page) }, paneId: "gone" });
  await drawn(t4);
  await store.remove(other.id);
  await until(() => !emptyLine(t4).hidden, 3000, "the line");
  assert.equal(emptyLine(t4).textContent, GONE);
  assert.deepEqual(rowsOf(t4), []);
});

test("a change to the place's own sheet draws nothing; a change to the other draws only what changed (SH-39)", async () => {
  const { page, other } = await setUp();
  const t = tab(other.id, { here: { id: page.id, editor: standIn(page) } });
  await drawn(t);
  const removed = [];
  const watch = new MutationObserver((records) => {
    for (const r of records) removed.push(...r.removedNodes);
  });
  watch.observe(t.el, { childList: true, subtree: true, characterData: true });
  await keep(later(page, { title: "Lent study, week 2" }));
  await new Promise((r) => setTimeout(r, 150)); // past the tab's redraw delay
  assert.deepEqual(removed, [], "the page's autosave takes nothing out");
  // The other sheet renamed: the link's words change in place.
  const before = rowsOf(t);
  await keep(later(other, { title: "Echo study, again" }, 2000));
  await until(() => t.el.querySelector(".desk-beside__open").textContent === "Open “Echo study, again”", 3000, "the new name");
  assert.ok(rowsOf(t).every((r, i) => r === before[i]), "the rows stay");
  // One part changed: that row alone is drawn again.
  const modules = other.modules.map((m, i) => (i === 2 ? { ...m, html: "<p>What does love ask?</p>" } : m));
  await keep(later(other, { title: "Echo study, again", modules }, 3000));
  await until(() => wordsOf(rowsOf(t)[2]) === "What does love ask?", 3000, "the changed part");
  watch.disconnect();
  assert.ok(rowsOf(t).every((r, i) => i === 2 || r === before[i]), "the other rows stay");
  assert.ok(rowsOf(t)[2] !== before[2]);
});

/* ── Beside a real sheet ── */

const savedModules = async (id) => (await store.get(id)).modules;
const headsOf = (modules) => modules.map((m) => `${m.type}:${(m.html ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()}`);

test("beside the page's editor, Add puts copies on after the part chosen, in one change one undo takes back", async () => {
  const { page, other } = await setUp();
  let shown = page.id;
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
  const t = tab(other.id, { here: { id: page.id, editor } });
  await drawn(t);
  const card = [...editor.el.querySelectorAll(".desk-sheet__module")].find((c) => c.textContent.includes("Opening"));
  card.dispatchEvent(new Event("pointerdown", { bubbles: true }));
  click(rowLined(t, "Text"));
  click(rowLined(t, "Question · Leader only"), { ctrlKey: true });
  click(buttonNamed(t, "Add to sheet"));
  await until(async () => (await savedModules(page.id)).length === 4, 3000, "the parts");
  const firstAdd = store.lastEntry();
  assert.deepEqual(headsOf(await savedModules(page.id)), [
    "text:Opening",
    "text:Gathering Welcome everyone, and pray.",
    "question:What does love send?",
    "text:Closing",
  ]);
  await until(() => chosen(t).length === 0, 3000, "the choice cleared");
  // The other sheet is untouched.
  assert.deepEqual(headsOf(await savedModules(other.id)), headsOf(other.modules));
  // Chosen again, it goes on again, and the bar says it was there already (E302).
  click(rowLined(t, "Text"));
  click(buttonNamed(t, "Add to sheet"));
  await until(() => notice() === "1 part added from “Echo study.” It was on this sheet already.", 3000, "the notice");
  await until(async () => (await savedModules(page.id)).length === 5, 3000, "the repeat");
  await undoEntry(store.lastEntry());
  await until(async () => (await savedModules(page.id)).length === 4, 3000, "the repeat undone");
  // One change: one undo takes both back.
  await undoEntry(firstAdd);
  await until(async () => (await savedModules(page.id)).length === 2, 3000, "the undo");
  assert.deepEqual(headsOf(await savedModules(page.id)), ["text:Opening", "text:Closing"]);
});
