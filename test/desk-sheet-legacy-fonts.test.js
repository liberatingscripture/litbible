// test/desk-sheet-legacy-fonts.test.js
//
// A sheet stored before the span fonts were narrowed to serif, display and
// atkinson may hold data-font="sans" or "handwriting", which is no longer
// canonical, so validateSheet refuses it. An edit cleans it (planSheetChange),
// and so must every path that copies or puts back a stored sheet untouched:
// Duplicate, Save as template, a new sheet from a template, restoring or
// undoing a deletion from the Trash, and undoing or redoing an edit.

import { test } from "node:test";
import assert from "node:assert/strict";

import { createRecord, restoreFromTrash, trashRecord, validateRecord } from "../src/lib/desk-records.mjs";
import { createSheet, duplicateSheet, sheetFromTemplate, templateFromSheet } from "../src/lib/desk-sheets.mjs";
import { inversePlan, redoPlan } from "../src/lib/desk-history.mjs";
import { planUndo, planWrite } from "../src/lib/desk-store-core.mjs";
import { planRestore } from "../src/lib/desk-notebook.mjs";

const ctx = { client: "web/2026.10", contentVersion: "v20261012.1a2b3c4d" };
const T0 = "2026-10-12T09:00:00.000Z";
const T1 = "2026-10-12T10:00:00.000Z";
const T2 = "2026-10-12T11:00:00.000Z";
let counter = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`;

const LEGACY = '<p><span data-font="sans">sans words</span> and <span data-font="handwriting">hand words</span></p>';

/** A sheet as an earlier version stored it: written past the sanitizer, since it was valid then. */
function legacySheet() {
  const s = createSheet({}, { ...ctx, now: T0, id: nextId() });
  return { ...s, modules: s.modules.map((m) => ({ ...m, html: LEGACY })) };
}

const htmlOf = (sheet) => sheet.modules[0].html;
function assertCleaned(sheet) {
  const html = htmlOf(sheet);
  assert.doesNotMatch(html, /data-font="(sans|handwriting)"/);
  assert.match(html, /sans words/);
  assert.match(html, /hand words/);
  assert.deepEqual(validateRecord(sheet), []);
}

test("the legacy sheet used here is refused as stored", () => {
  assert.notDeepEqual(validateRecord(legacySheet()), []);
});

test("Duplicate cleans a stored sheet's old fonts", () => {
  assertCleaned(duplicateSheet(legacySheet(), { ...ctx, now: T1, id: nextId(), newId: nextId }));
});

test("Save as template cleans a stored sheet's old fonts", () => {
  const t = templateFromSheet(legacySheet(), { ...ctx, now: T1, id: nextId(), newId: nextId });
  assertCleaned(t);
});

test("a new sheet from a template cleans the template's old fonts", () => {
  const template = { ...legacySheet(), isTemplate: true };
  assertCleaned(sheetFromTemplate(template, { ...ctx, now: T1, id: nextId(), newId: nextId }));
});

test("restoring a trashed sheet cleans its old fonts (record, Trash restore, and undo)", () => {
  const trash = trashRecord(legacySheet(), { ...ctx, now: T1, id: nextId() });
  assertCleaned(restoreFromTrash(trash, { now: T2, client: ctx.client }));
  const restored = planRestore([trash], trash.id, { now: T2, client: ctx.client });
  assert.equal(restored.ok, true);
  assertCleaned(restored.record);
  const undone = planUndo(trash, { now: T2, client: ctx.client });
  assertCleaned(undone.record);
});

test("undoing and redoing an edit clean a sheet's old fonts", () => {
  const before = legacySheet();
  const edited = { ...before, modified: T1, modules: before.modules.map((m) => ({ ...m, html: "<p>new</p>" })) };
  const entry = { before: [{ id: before.id, record: before }], after: [{ id: before.id, record: edited }] };
  const back = inversePlan(entry, { now: T2, client: ctx.client });
  planWrite(back);
  assertCleaned(back.put[0]);
  // Redo from a "after" that itself holds the old fonts.
  const again = redoPlan({ before: [{ id: edited.id, record: edited }], after: [{ id: before.id, record: before }] }, { now: T2, client: ctx.client });
  planWrite(again);
  assertCleaned(again.put[0]);
});
