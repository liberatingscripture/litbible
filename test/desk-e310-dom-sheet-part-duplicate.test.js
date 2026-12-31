// Duplicate, one part of a sheet copied right after it (STUDY-DESK-FIXES.md
// E310; BVJ, 2026-12-08: repetition "for liturgical or didactic effect").
// The rule (`duplicateModule`, desk-sheets.mjs), the button in a part's row
// of moves (sheet-cards.js), and the command in the editor (sheet-editor.js),
// driven in a browser DOM over the real notebook store on fake-indexeddb.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { SHEET_LIMITS, validateSheet } from "../src/lib/desk-sheet-format.mjs";
import { addModule, copiesPart, createSheet, duplicateModule, duplicateWhy, makeModule } from "../src/lib/desk-sheets.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
// An open channel keeps node alive; the stores here are never closed.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};
// No chapter page answers: a passage here is never read.
globalThis.fetch = window.fetch = async () => new Response("", { status: 404 });

const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory } = await import("../src/scripts/desk/history.js");
const { createSheetEditor } = await import("../src/scripts/desk/sheets/sheet-editor.js");
const { createSheetCards } = await import("../src/scripts/desk/sheets/sheet-cards.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const here = await openStore({ ctx });
createHistory({ store: here, ctx });
// The parts live in a host of their own, so the undo bar, which goes on
// <body>, stays there between tests.
const host = document.body.appendChild(document.createElement("main"));

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  let v;
  while (!(v = await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
  return v;
}

const passage = () =>
  makeModule("passage", {
    bookKey: "john",
    chapter: 3,
    verse: 16,
    endVerse: 16,
    leaderOnly: true,
    minutes: 5,
    blanks: [{ id: "b1", verse: 16, exact: "loved", prefix: "God ", suffix: " the", hint: "custom", hintText: "cared for" }],
  });

// ---- the rule ----

test("a copy is the part whole under a new id, right after it, on a sheet that still checks", () => {
  const first = makeModule("text", { html: "<h2>Opening</h2><p>Gather.</p>" });
  const reading = passage();
  const last = makeModule("question", { html: "<p>What stays with you?</p>" });
  const sheet = createSheet({ title: "Study", modules: [first, reading, last] }, opCtx());
  const next = duplicateModule(sheet, reading.id, opCtx(), { id: "copy-1" });
  assert.deepEqual(next.modules.map((m) => m.id), [first.id, reading.id, "copy-1", last.id]);
  // The copy is a new part, so its time (`editedAt`) is the change's, not the part's it copies (E319).
  const { id, editedAt, ...copied } = next.modules[2];
  assert.equal(editedAt, next.modified);
  const { id: _, ...original } = reading;
  assert.deepEqual(copied, original, "every field but the id and the time: blanks, hints, Leader only, the minutes");
  assert.deepEqual(validateSheet(next), [], "a blank's id need only be unique within its passage");
  next.modules[2].blanks[0].exact = "changed";
  assert.equal(reading.blanks[0].exact, "loved", "the copy shares nothing with the original");
  assert.notEqual(duplicateModule(sheet, first.id, opCtx()).modules[1].id, first.id, "a fresh id when none is given");
});

test("never the key terms box, nor a part a newer version made", () => {
  const terms = makeModule("keyTerms");
  const later = { id: "later", type: "timeline", years: 3 };
  const sheet = createSheet({ title: "Study", modules: [terms, later] }, opCtx());
  assert.equal(copiesPart(terms), false);
  assert.equal(copiesPart(later), false);
  for (const m of ["text", "passage", "question", "space", "pageBreak"]) assert.equal(copiesPart(makeModule(m)), true, m);
  assert.throws(() => duplicateModule(sheet, terms.id, opCtx()), /can't be duplicated/);
  assert.throws(() => duplicateModule(sheet, later.id, opCtx()), /can't be duplicated/);
});

test("a full sheet refuses one more, and says why", () => {
  let sheet = createSheet({ title: "Full", modules: [] }, opCtx());
  for (let i = 0; i < SHEET_LIMITS.modules; i++) sheet = addModule(sheet, makeModule("space"), i, opCtx());
  assert.equal(duplicateWhy(sheet.modules.length), `A sheet holds at most ${SHEET_LIMITS.modules} parts.`);
  assert.equal(duplicateWhy(sheet.modules.length - 1), "");
  assert.throws(() => duplicateModule(sheet, sheet.modules[0].id, opCtx()), /at most/);
});

// ---- the button ----

function cardsOn(modules, { readOnly = false } = {}) {
  host.replaceChildren();
  const sheet = createSheet({ title: "Study", modules }, opCtx());
  const asked = [];
  const cards = new Map();
  const cardHost = { readOnly: () => readOnly, sheet: () => sheet, change: async () => true, opCtx, say: () => {}, idSuffix: "t", showPassage: null };
  const view = createSheetCards({
    cards,
    cardHost,
    idSuffix: "t",
    sheet: () => sheet,
    readOnly: () => readOnly,
    insertForm: () => null,
    forgetForm: () => {},
    worked: () => {},
    move: () => {},
    moveTo: () => {},
    remove: () => {},
    duplicate: (id, called, from) => asked.push([id, called, from]),
    openInsertMenu: () => {},
    showConflict: () => {},
  });
  const list = host.appendChild(view.makeList());
  view.draw();
  const card = (m) => list.querySelector(`[data-module-id="${m.id}"]`);
  const dup = (m) => card(m).querySelector(".desk-sheet__card-moves [data-duplicate]");
  return { list, asked, card, dup };
}

test("each part but the key terms box has Duplicate, before ×, named for the part", () => {
  const opening = makeModule("text", { html: "<h2>Opening</h2>" });
  const plain = makeModule("text");
  const terms = makeModule("keyTerms");
  const brk = makeModule("pageBreak");
  const { card, dup, asked } = cardsOn([opening, plain, terms, brk]);
  const labels = (m) => [...card(m).querySelectorAll(".desk-sheet__card-moves button")].map((b) => b.getAttribute("aria-label"));
  assert.deepEqual(labels(opening).slice(-2), ["Duplicate Opening", "Remove Text"], "a text part by its heading, as the gap's pill calls it");
  assert.equal(dup(plain).getAttribute("aria-label"), "Duplicate Text");
  assert.equal(dup(brk).getAttribute("aria-label"), "Duplicate Page break");
  assert.equal(dup(terms), null, "a sheet holds one key terms box");
  assert.equal(dup(opening).dataset.tip, "Duplicate", "an icon alone, with the shared tooltip");
  assert.ok(dup(opening).querySelector('[data-icon="duplicate"]'), "Lucide's copy-plus, not Copy's clipboard");
  assert.equal(dup(opening).hasAttribute("aria-disabled"), false);
  dup(opening).click();
  assert.deepEqual(asked.map(([id, called, from]) => [id, called, from === dup(opening)]), [[opening.id, "Opening", true]]);
});

test("a sheet that can't be changed here offers no Duplicate", () => {
  const part = makeModule("question");
  const { dup } = cardsOn([part], { readOnly: true });
  assert.equal(dup(part), null);
});

test("on a full sheet Duplicate is unavailable, keeps its focus, and says why", () => {
  const parts = Array.from({ length: SHEET_LIMITS.modules }, () => makeModule("space"));
  const { dup, asked } = cardsOn(parts);
  const b = dup(parts[0]);
  assert.equal(b.getAttribute("aria-disabled"), "true");
  assert.equal(b.disabled, false, "never disabled, so focus can stay on it");
  const why = document.getElementById(b.getAttribute("aria-describedby"));
  assert.equal(why.textContent, `A sheet holds at most ${SHEET_LIMITS.modules} parts.`);
  assert.equal(b.dataset.tip, `Duplicate is unavailable: a sheet holds at most ${SHEET_LIMITS.modules} parts.`);
  b.click();
  assert.equal(asked.length, 1, "the press still reaches the editor, which says why");
});

// ---- the command ----

let editor = null;
afterEach(() => {
  editor?.destroy();
  editor = null;
  // A tooltip shown on focus checks every 400ms until its control leaves the
  // page (tip.js), which would keep node running after the last test.
  host.replaceChildren();
});

async function editorOn(modules) {
  const sheet = createSheet({ title: "Study", modules }, opCtx());
  await here.save(sheet);
  let shown = sheet.id;
  editor = createSheetEditor({ store: here, ctx, idSuffix: "t", getSheet: () => shown, setSheet: (id) => { shown = id; }, askFirst: false });
  host.replaceChildren(editor.el);
  await until(() => editor.el.querySelector(".desk-sheet__title"), 3000, "the sheet");
  const card = (m) => editor.el.querySelector(`[data-module-id="${typeof m === "string" ? m : m.id}"]`);
  return { sheet, card };
}

test("Duplicate puts the copy right after the part in one change, chosen, with focus on its own Duplicate", async () => {
  const opening = makeModule("text", { html: "<h2>Opening</h2><p>Gather in.</p>", leaderOnly: true, minutes: 3 });
  const closing = makeModule("question", { html: "<p>What stays with you?</p>" });
  const { sheet, card } = await editorOn([opening, closing]);
  const before = (await here.get(sheet.id)).modules.length;
  card(opening).querySelector("[data-duplicate]").click();
  const saved = await until(async () => {
    const s = await here.get(sheet.id);
    return s.modules.length === before + 1 && s;
  }, 3000, "the copy");
  const [first, copy, last] = saved.modules;
  assert.equal(first.id, opening.id);
  assert.equal(last.id, closing.id);
  assert.notEqual(copy.id, opening.id);
  assert.equal(copy.html, opening.html);
  assert.equal(copy.leaderOnly, true);
  assert.equal(copy.minutes, 3);
  await until(() => card(copy.id), 3000, "the copy's card");
  assert.ok(card(copy.id).hasAttribute("data-chosen"), "the copy is chosen");
  assert.equal(card(opening).hasAttribute("data-chosen"), false);
  // Booleans, never two elements: a failing comparison of two hangs (happy-dom).
  assert.ok(document.activeElement === card(copy.id).querySelector("[data-duplicate]"), "focus on the copy's Duplicate, so a second press makes a third");
  await until(() => document.querySelector(".desk-undo__text")?.textContent.startsWith("A copy of"), 3000, "the undo bar");
  assert.equal(document.querySelector(".desk-undo__text").textContent, "A copy of Opening added after it.");
  // Ctrl+Z from the copy's own button takes the copy away, and focus with it
  // goes to the original's Duplicate, never to the page.
  document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
  await until(async () => (await here.get(sheet.id)).modules.length === before, 3000, "Ctrl+Z to take the copy back");
  assert.deepEqual((await here.get(sheet.id)).modules.map((m) => m.id), [opening.id, closing.id]);
  await until(() => !card(copy.id), 3000, "the copy's card to go");
  assert.ok(document.activeElement === card(opening).querySelector("[data-duplicate]"), "focus on the original's Duplicate");
});

test("a part with no heading is named by its kind in the undo bar, whose Undo takes the copy back", async () => {
  const q = makeModule("question", { html: "<p>Why?</p>" });
  const { sheet, card } = await editorOn([q]);
  card(q).querySelector("[data-duplicate]").click();
  await until(() => document.querySelector(".desk-undo__text")?.textContent === "A copy of the question added after it.", 3000, "the undo bar");
  assert.equal((await here.get(sheet.id)).modules.length, 2);
  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await here.get(sheet.id)).modules.length === 1, 3000, "Undo to take the copy back");
});

test("on a full sheet a press writes nothing, and the reason is seen and heard", async () => {
  const parts = Array.from({ length: SHEET_LIMITS.modules }, () => makeModule("space"));
  const { sheet, card } = await editorOn(parts);
  const b = card(parts[0]).querySelector("[data-duplicate]");
  assert.equal(b.getAttribute("aria-disabled"), "true");
  b.focus();
  b.click();
  const reason = `A sheet holds at most ${SHEET_LIMITS.modules} parts.`;
  await until(() => editor.el.querySelector(".desk-sheet__saved")?.textContent === reason, 3000, "the reason beside Saved");
  await until(() => [...editor.el.querySelectorAll('[aria-live="polite"]')].some((r) => r.textContent === reason), 3000, "the reason said");
  assert.equal((await here.get(sheet.id)).modules.length, SHEET_LIMITS.modules, "nothing written");
  assert.ok(document.activeElement === b, "focus stays on the button");
});
