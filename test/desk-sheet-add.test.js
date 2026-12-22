import test from "node:test";
import assert from "node:assert/strict";
import {
  ADD_MENU_SHEETS,
  addMenuSheets,
  addableSheets,
  addedMessage,
  againNote,
  needsAllSheets,
  newSheetWithPassage,
  planAddPassages,
  planAddToSheet,
  repeatsOn,
} from "../src/lib/desk-sheet-add.mjs";
import { SHEET_LIMITS } from "../src/lib/desk-sheet-format.mjs";
import { createSheet, makeModule, templateFromSheet } from "../src/lib/desk-sheets.mjs";
import { validateRecord } from "../src/lib/desk-records.mjs";

const ctx = { now: "2026-11-08T12:00:00.000Z", client: "web/test", contentVersion: "test" };
const john316 = { bookKey: "john", chapter: 3, verse: 16, endVerse: 16 };
const sheet = (title, modified, modules) => ({ ...createSheet({ title, modules }, ctx), modified });

test("the flyout lists the reader's sheets, newest change first, at most five", () => {
  const records = Array.from({ length: 7 }, (_, i) => sheet(`S${i}`, `2026-11-0${i + 1}T00:00:00.000Z`));
  const got = addMenuSheets(records);
  assert.equal(got.length, ADD_MENU_SHEETS);
  assert.deepEqual(got.map((s) => s.name), ["S6", "S5", "S4", "S3", "S2"]);
});

test("templates, other records, newer formats and full sheets stay off the list", () => {
  const mine = sheet("Mine", "2026-11-01T00:00:00.000Z");
  const template = templateFromSheet(mine, ctx);
  const newer = { ...sheet("Newer", "2026-11-02T00:00:00.000Z"), sheetFormat: 999 };
  const full = sheet("Full", "2026-11-03T00:00:00.000Z", Array.from({ length: SHEET_LIMITS.modules }, () => makeModule("text")));
  const note = { kind: "note", id: "n1" };
  assert.deepEqual(addMenuSheets([mine, template, newer, full, note]).map((s) => s.name), ["Mine"]);
});

test("All sheets… (E154) lists every sheet the flyout could take, with when it changed, and shows only past five", () => {
  const records = Array.from({ length: 7 }, (_, i) => sheet(`S${i}`, `2026-11-0${i + 1}T00:00:00.000Z`));
  const template = templateFromSheet(records[0], ctx);
  const all = addableSheets([...records, template]);
  assert.deepEqual(all.map((s) => s.name), ["S6", "S5", "S4", "S3", "S2", "S1", "S0"]);
  assert.equal(all[6].modified, "2026-11-01T00:00:00.000Z");
  assert.deepEqual(addMenuSheets(records), all.slice(0, ADD_MENU_SHEETS).map(({ id, name }) => ({ id, name })));
  assert.equal(needsAllSheets(all), true);
  assert.equal(needsAllSheets(all.slice(0, ADD_MENU_SHEETS)), false);
});

test("an untitled sheet is named as the lists name it", () => {
  assert.equal(addMenuSheets([sheet("", "2026-11-01T00:00:00.000Z")])[0].name, "Untitled sheet");
});

test("a passage goes after the sheet's last passage, as a valid sheet", () => {
  const s = createSheet({ title: "Study", modules: [makeModule("text"), makeModule("passage", { bookKey: "mark", chapter: 1, verse: 1, endVerse: 1 }), makeModule("question")] }, ctx);
  const plan = planAddToSheet(s, john316, ctx);
  assert.equal(plan.changed, true);
  assert.equal(plan.again, false);
  assert.deepEqual(plan.sheet.modules.map((m) => m.type), ["text", "passage", "passage", "question"]);
  assert.equal(plan.sheet.modules[2].bookKey, "john");
  assert.deepEqual(plan.put, [plan.sheet]);
  assert.deepEqual(validateRecord(plan.sheet), []);
});

test("a gathered run of passages goes after the last passage, in order, as a valid sheet (SH8-3)", () => {
  const s = createSheet({ title: "Study", modules: [makeModule("text"), makeModule("passage", { bookKey: "mark", chapter: 1, verse: 1, endVerse: 1 }), makeModule("question")] }, ctx);
  const run = [john316, { bookKey: "romans", chapter: 8, verse: 1, endVerse: 2 }, { bookKey: "acts", chapter: 2, verse: 1, endVerse: 1 }];
  const plan = planAddPassages(s, run, ctx);
  assert.equal(plan.changed, true);
  assert.deepEqual(plan.sheet.modules.map((m) => m.type), ["text", "passage", "passage", "passage", "passage", "question"]);
  assert.deepEqual(plan.sheet.modules.slice(2, 5).map((m) => m.bookKey), ["john", "romans", "acts"]);
  assert.deepEqual(validateRecord(plan.sheet), []);
});

test("a gathered run counts the passages the sheet holds already, and adds them all (E302)", () => {
  const s = createSheet({ title: "Study", modules: [makeModule("passage", john316)] }, ctx);
  const run = [john316, { bookKey: "romans", chapter: 8, verse: 1, endVerse: 2 }];
  const plan = planAddPassages(s, run, ctx);
  assert.deepEqual([plan.sheet.modules.length, plan.again], [3, 1]);
  assert.equal(repeatsOn(s, run), 1);
  assert.equal(repeatsOn(null, run), 0);
});

test("the sentence that says how much was on the sheet already (E302)", () => {
  assert.equal(againNote(0, 3), "");
  assert.equal(againNote(1, 1), " It was on the sheet already.");
  assert.equal(againNote(2, 2), " Both were on the sheet already.");
  assert.equal(againNote(3, 3), " All 3 were on the sheet already.");
  assert.equal(againNote(1, 4), " One of them was on the sheet already.");
  assert.equal(againNote(2, 4), " 2 of them were on the sheet already.");
  assert.equal(againNote(2, 4, { where: "this sheet" }), " 2 of them were on this sheet already.");
  // After a sentence naming one thing (“Advent added to …”), the parts are “it.”
  assert.equal(againNote(4, 4, { it: true }), " All of it was on the sheet already.");
  assert.equal(againNote(1, 4, { it: true }), " Part of it was on the sheet already.");
  assert.equal(againNote(1, 1, { it: true }), " It was on the sheet already.");
});

test("the same words again are added and said to be again", () => {
  const s = createSheet({ title: "Study", modules: [makeModule("passage", john316)] }, ctx);
  const plan = planAddToSheet(s, john316, ctx);
  assert.equal(plan.again, true);
  assert.equal(plan.sheet.modules.length, 2);
});

test("a full sheet, a deleted one or a newer format writes nothing", () => {
  const full = createSheet({ modules: Array.from({ length: SHEET_LIMITS.modules }, () => makeModule("text")) }, ctx);
  assert.equal(planAddToSheet(full, john316, ctx).full, true);
  assert.equal(planAddToSheet(undefined, john316, ctx).gone, true);
  assert.equal(planAddToSheet({ ...createSheet({}, ctx), sheetFormat: 999 }, john316, ctx).gone, true);
});

test("New sheet… holds the passage alone, with the title given (E172), else named after it", () => {
  const s = newSheetWithPassage(john316, ctx, "  Lent study ");
  assert.equal(s.title, "Lent study");
  assert.equal(s.template, "blank");
  assert.deepEqual(s.modules.map((m) => m.type), ["passage"]);
  assert.deepEqual(validateRecord(s), []);
  assert.equal(newSheetWithPassage(john316, ctx).title, "John 3:16");
  assert.equal(newSheetWithPassage(john316, ctx, "   ").title, "John 3:16");
  assert.equal(newSheetWithPassage(john316, ctx, "x".repeat(SHEET_LIMITS.title + 9)).title.length, SHEET_LIMITS.title);
});

test("what the undo bar says, for a sheet kept or one just made (E172: as New collection…'s does)", () => {
  assert.equal(addedMessage(john316, "Easter"), "John 3:16 added to “Easter.”");
  assert.equal(addedMessage(john316, "Easter", { again: true }), "John 3:16 added to “Easter” again; it was already there.");
});

// Where the row shows (Chapter View and, since E170, /desk's LIT pane) is
// driven in test/desk-lit-pane-add-to-sheet.test.js.
