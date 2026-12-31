// test/desk-sheet-merge.test.js
//
// Sheets merge part by part (sheetFormat 2; E319, BVJ 2026-12-10, for BDR to
// confirm; STUDY-DESK-FORMAT.md, "Sheets (kind 9)," "When two copies meet").
// The rules both sides share are the merge vectors (version 13, in
// test/fixtures/merge-vectors.json). These are the website's side of them:
// what each change writes (sheetStamps, through editRecord), the checks, the
// rule too large for the shared vectors (past 512 KB, a sheet merges whole),
// shares, and undo and redo.

import { test } from "node:test";
import assert from "node:assert/strict";

import { inversePlan, makeEntry, redoPlan, stillCurrent } from "../src/lib/desk-history.mjs";
import { mergeRecords } from "../src/lib/desk-merge.mjs";
import { createRecord, editRecord, validateRecord } from "../src/lib/desk-records.mjs";
import { SHEET_FORMAT, SHEET_LIMITS, SHEET_REMOVED_LIMIT, sheetStamps, validateSheet } from "../src/lib/desk-sheet-format.mjs";
import { sharedSheet, sheetFromShared } from "../src/lib/desk-sheet-share.mjs";
import {
  addModule,
  createSheet,
  duplicateModule,
  duplicateSheet,
  makeModule,
  moveModule,
  removeModule,
  setSheetFields,
  updateModule,
} from "../src/lib/desk-sheets.mjs";

const VERSION = "v20261201.1a2b3c4d";
const T0 = "2026-12-01T09:00:00.000Z";
const T1 = "2026-12-02T09:00:00.000Z";
const T2 = "2026-12-03T09:00:00.000Z";
const T3 = "2026-12-04T09:00:00.000Z";
const NOW = "2026-12-10T12:00:00.000Z";
const ctx = { client: "web/2026.12", contentVersion: VERSION };
const at = (now) => ({ ...ctx, now });

let n = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;

/** A sheet of three parts (a text, a passage, a question), made at T0. */
function sheet() {
  return createSheet(
    {
      title: "Advent study",
      modules: [
        makeModule("text", { html: "<p>Read it aloud.</p>" }, { id: "t" }),
        makeModule("passage", { bookKey: "luke", chapter: 1, verse: 46, endVerse: 55 }, { id: "p" }),
        makeModule("question", { html: "<p>Who is lifted up?</p>" }, { id: "q" }),
      ],
    },
    { ...at(T0), id: nextId() },
  );
}
const timeOf = (s, id) => s.modules.find((m) => m.id === id)?.editedAt;
const ids = (s) => s.modules.map((m) => m.id);

/* ── What each change writes ─────────────────────────────────────────── */

test("a new sheet is stamped as made: every part, the order, its own fields, the commercial box, and no removed", () => {
  const s = sheet();
  assert.equal(s.sheetFormat, SHEET_FORMAT);
  assert.equal(SHEET_FORMAT, 2);
  assert.deepEqual(s.modules.map((m) => m.editedAt), [T0, T0, T0]);
  assert.deepEqual([s.arrangedAt, s.editedAt, s.commercialAt], [T0, T0, T0]);
  assert.equal("removed" in s, false);
  assert.deepEqual(validateRecord(s), []);
});

test("adding a part moves only that part's time, wherever it goes", () => {
  const s = sheet();
  for (const index of [0, 1, 3]) {
    const next = addModule(s, makeModule("text", { html: "<p>New.</p>" }, { id: "new" }), index, at(T1));
    assert.equal(timeOf(next, "new"), T1);
    assert.deepEqual(["t", "p", "q"].map((id) => timeOf(next, id)), [T0, T0, T0]);
    assert.deepEqual([next.arrangedAt, next.editedAt, next.commercialAt], [T0, T0, T0], "adding arranges nothing");
  }
  const copy = duplicateModule(s, "q", at(T1), { id: "copy" });
  assert.equal(timeOf(copy, "copy"), T1, "a duplicate is a new part");
  assert.equal(timeOf(copy, "q"), T0);
});

test("moving a part moves arrangedAt and nothing else", () => {
  const next = moveModule(sheet(), "q", 0, at(T1));
  assert.deepEqual(ids(next), ["q", "t", "p"]);
  assert.equal(next.arrangedAt, T1);
  assert.deepEqual(next.modules.map((m) => m.editedAt), [T0, T0, T0]);
  assert.deepEqual([next.editedAt, next.commercialAt], [T0, T0]);
});

test("changing a part moves that part's time, and nothing else", () => {
  const next = updateModule(sheet(), "q", { lines: 6, leaderOnly: true }, at(T1));
  assert.deepEqual(["t", "p", "q"].map((id) => timeOf(next, id)), [T0, T0, T1]);
  assert.deepEqual([next.arrangedAt, next.editedAt, next.commercialAt], [T0, T0, T0]);
  const blanks = updateModule(sheet(), "p", { blanks: [{ id: "b", verse: 48, exact: "lowly", prefix: "", suffix: "", hint: "traditional", hintText: "" }] }, at(T1));
  assert.equal(timeOf(blanks, "p"), T1, "a passage's blanks are the passage's");
});

test("a passage's first comparison copy moves nothing; a new wording kept later moves the part", () => {
  const s = sheet();
  const quiet = updateModule(s, "p", { verseCopy: "My life lifts up the Holy One.", verseCopyAsOf: VERSION }, at(T1));
  assert.equal(quiet.modified, T1, "it is still a change");
  assert.equal(timeOf(quiet, "p"), T0, "the editor took it unasked, so a copy made elsewhere still wins the part");
  assert.deepEqual([quiet.arrangedAt, quiet.editedAt], [T0, T0]);
  const kept = updateModule(quiet, "p", { verseCopy: "My life lifts high the Holy One.", verseCopyAsOf: "v20261210.2b3c4d5e" }, at(T2));
  assert.equal(timeOf(kept, "p"), T2, "Keep the new wording is the reader's");
  const withMore = updateModule(s, "p", { verseCopy: "My life lifts up the Holy One.", verseCopyAsOf: VERSION, endVerse: 50 }, at(T1));
  assert.equal(timeOf(withMore, "p"), T1, "a copy written with another change moves the part");
});

test("the title, the subtitle, and Text size move the sheet's editedAt; the commercial box moves its own clock", () => {
  const titled = setSheetFields(sheet(), { title: "Advent study, week two" }, at(T1));
  assert.deepEqual([titled.editedAt, titled.commercialAt, titled.arrangedAt], [T1, T0, T0]);
  assert.deepEqual(titled.modules.map((m) => m.editedAt), [T0, T0, T0]);
  const sized = setSheetFields(titled, { textSize: 14 }, at(T2));
  assert.equal(sized.editedAt, T2);
  const back = setSheetFields(sized, { textSize: 12 }, at(T3));
  assert.equal("textSize" in back, false, "the standard size is written as no size");
  assert.equal(back.editedAt, T3, "and going back to it is a change");
  const ticked = setSheetFields(sheet(), { commercial: true }, at(T1));
  assert.deepEqual([ticked.commercialAt, ticked.editedAt], [T1, T0], "BVJ, 2026-12-10: a clock of its own");
});

test("removing a part lists its id on removed, once, and arranges nothing", () => {
  const once = removeModule(sheet(), "q", at(T1));
  assert.deepEqual(once.removed, ["q"]);
  assert.deepEqual([once.arrangedAt, once.editedAt], [T0, T0]);
  const twice = removeModule(once, "t", at(T2));
  assert.deepEqual(twice.removed, ["q", "t"]);
  assert.deepEqual(validateRecord(twice), []);
});

test("removed keeps the last 300, the oldest dropped first", () => {
  const s = { ...sheet(), removed: Array.from({ length: SHEET_REMOVED_LIMIT }, (_, i) => `old-${i}`) };
  const next = removeModule(s, "q", at(T1));
  assert.equal(next.removed.length, SHEET_REMOVED_LIMIT);
  assert.equal(next.removed[0], "old-1");
  assert.equal(next.removed.at(-1), "q");
});

test("a sheet of format 1 is written back as 2, each time it lacked as its old modified", () => {
  const old = { ...sheet(), sheetFormat: 1, modified: T1 };
  for (const f of ["arrangedAt", "editedAt", "commercialAt"]) delete old[f];
  old.modules = old.modules.map(({ editedAt: _e, ...m }) => m);
  assert.deepEqual(validateRecord(old), []);
  const next = updateModule(old, "t", { html: "<p>Read it twice.</p>" }, at(T2));
  assert.equal(next.sheetFormat, 2);
  assert.deepEqual(["t", "p", "q"].map((id) => timeOf(next, id)), [T2, T1, T1], "a part the change didn't touch reads as the old save, not as now");
  assert.deepEqual([next.arrangedAt, next.editedAt, next.commercialAt], [T1, T1, T1]);
});

test("sheetStamps on its own: nothing is changed by a change that changes nothing", () => {
  const s = sheet();
  const out = sheetStamps(s, s, T1);
  assert.deepEqual(out.modules, s.modules);
  assert.deepEqual([out.arrangedAt, out.editedAt, out.commercialAt], [T0, T0, T0]);
  assert.equal("removed" in out, false);
  // A part this code doesn't know is stamped too, since the time is the sheet's field.
  const odd = editRecord({ ...s, modules: [...s.modules, { id: "u", type: "mapPin" }] }, { modules: [...s.modules, { id: "u", type: "mapPin", caption: "Nazareth" }] }, at(T1));
  assert.equal(timeOf(odd, "u"), T1);
});

test("copies, templates, and shares made from a sheet are new sheets, stamped now, with no removed", () => {
  const s = removeModule(moveModule(sheet(), "q", 0, at(T1)), "t", at(T2));
  const dup = duplicateSheet(s, at(T3));
  assert.deepEqual([dup.arrangedAt, dup.editedAt, dup.commercialAt], [T3, T3, T3]);
  assert.ok(dup.modules.every((m) => m.editedAt === T3));
  assert.equal("removed" in dup, false);
});

/* ── The checks ──────────────────────────────────────────────────────── */

test("the stamps are checked: times in UTC, removed a list of ids, a part's time on any type", () => {
  const s = sheet();
  const bad = (over) => validateSheet({ ...s, ...over });
  assert.deepEqual(bad({}), []);
  for (const f of ["arrangedAt", "editedAt", "commercialAt"]) {
    assert.ok(bad({ [f]: "2026-12-01T09:00:00+01:00" }).some((p) => p.includes(f)), `${f} must end Z`);
    assert.ok(bad({ [f]: "yesterday" }).some((p) => p.includes(f)));
  }
  assert.ok(bad({ removed: "q" }).some((p) => p.includes("removed")));
  assert.ok(bad({ removed: ["q", ""] }).some((p) => p.includes("removed")));
  assert.deepEqual(bad({ removed: Array.from({ length: 400 }, (_, i) => `x${i}`) }), [], "a long list is the merge's to cut");
  assert.ok(bad({ modules: [{ ...s.modules[0], editedAt: "soon" }] }).some((p) => p.includes("editedAt")));
  assert.ok(bad({ modules: [{ id: "u", type: "mapPin", editedAt: "soon" }] }).some((p) => p.includes("editedAt")), "on a type this code doesn't know too");
});

/* ── The merge: what the shared vectors leave out ────────────────────── */

const big = (letter, bytes) => `<p>${letter.repeat(bytes)}</p>`;

test("past 512 KB with the parts both copies hold, each at its later version, a sheet merges whole by rule a", () => {
  const base = sheet();
  const local = editRecord(base, { modules: base.modules.map((m) => (m.id === "t" ? { ...m, html: big("a", 270000) } : m)) }, at(T2));
  const incoming = editRecord(base, { modules: base.modules.map((m) => (m.id === "q" ? { ...m, html: big("b", 270000) } : m)) }, at(T1));
  assert.deepEqual(validateRecord(local), []);
  assert.deepEqual(validateRecord(incoming), []);
  const plan = mergeRecords([local], [incoming], { now: NOW });
  assert.deepEqual(plan.put, [], "the local copy is the newer, and it stands whole");
  const back = mergeRecords([incoming], [local], { now: NOW });
  assert.deepEqual(back.put, [local]);
});

test("the other copy's new parts stop at the first past the limits", () => {
  const base = sheet();
  // The local copy holds 299 parts: room for one more.
  const many = Array.from({ length: 296 }, (_, i) => makeModule("space", { lines: 2 }, { id: `s${i}` }));
  const local = editRecord(base, { modules: [...base.modules, ...many] }, at(T1));
  const incoming = editRecord(base, {
    modules: [...base.modules, makeModule("text", { html: "<p>One.</p>" }, { id: "n1" }), makeModule("text", { html: "<p>Two.</p>" }, { id: "n2" })],
  }, at(T2));
  const [merged] = mergeRecords([local], [incoming], { now: NOW }).put;
  assert.equal(merged.modules.length, SHEET_LIMITS.modules);
  assert.ok(ids(merged).includes("n1"));
  assert.ok(!ids(merged).includes("n2"), "the second would pass 300 parts");
  assert.deepEqual(validateRecord(merged), []);
});

test("merging the merged copy with either copy again writes nothing, the cap on removed included", () => {
  const base = sheet();
  const local = { ...removeModule(moveModule(base, "q", 0, at(T1)), "t", at(T2)), removed: [...Array.from({ length: 299 }, (_, i) => `old-${i}`), "t"] };
  const incoming = { ...removeModule(base, "p", at(T3)), removed: ["p", "gone-1"] };
  for (const [a, b] of [[local, incoming], [incoming, local]]) {
    const [merged] = mergeRecords([a], [b], { now: NOW }).put;
    assert.equal(merged.removed.length, SHEET_REMOVED_LIMIT);
    assert.deepEqual(validateRecord(merged), []);
    for (const copy of [a, b]) assert.deepEqual(mergeRecords([merged], [copy], { now: NOW }).put, [], "an id the cap dropped stays dropped");
  }
});

/* ── Shares ──────────────────────────────────────────────────────────── */

test("a share carries none of the stamps, and the sheet made from it is stamped as made", () => {
  const s = removeModule(moveModule(sheet(), "q", 0, at(T1)), "t", at(T2));
  const data = sharedSheet(s);
  const text = JSON.stringify(data);
  for (const f of ["editedAt", "arrangedAt", "commercialAt", "removed"]) assert.equal(text.includes(f), false, `${f} doesn't travel`);
  const made = sheetFromShared(data, { now: T3, client: "web/2026.12" });
  assert.deepEqual([made.arrangedAt, made.editedAt, made.commercialAt], [T3, T3, T3]);
  assert.ok(made.modules.every((m) => m.editedAt === T3));
  assert.equal("removed" in made, false);
  assert.deepEqual(validateRecord(made), []);
});

/* ── Undo and redo ───────────────────────────────────────────────────── */

/** The entry for one change to a sheet, and what the notebook holds after it. */
function change(before, after) {
  return makeEntry({ put: [after], remove: [] }, new Map([[before.id, before]]), nextId());
}

test("undoing a rewording moves only that part's time, so it doesn't outrank an arrangement made elsewhere", () => {
  const s = sheet();
  const reworded = updateModule(s, "t", { html: "<p>Read it twice.</p>" }, at(T1));
  const entry = change(s, reworded);
  assert.equal(stillCurrent(entry, new Map([[s.id, reworded]])), true);
  const { put } = inversePlan(entry, { ...ctx, now: T2, current: new Map([[s.id, reworded]]) });
  const [undone] = put;
  assert.equal(undone.modules[0].html, "<p>Read it aloud.</p>");
  assert.ok(Date.parse(timeOf(undone, "t")) > Date.parse(T1), "the part put back outranks the rewording");
  assert.deepEqual([timeOf(undone, "p"), timeOf(undone, "q")], [T0, T0]);
  assert.equal(undone.arrangedAt, T0, "the order it puts back is the order it goes over");
  assert.deepEqual(validateRecord(undone), []);
  // An arrangement made on another copy since still leads when the two meet.
  const moved = moveModule(reworded, "q", 0, at(T1.replace("09:", "10:")));
  const [merged] = mergeRecords([undone], [moved], { now: NOW }).put;
  assert.deepEqual(ids(merged), ["q", "t", "p"]);
  assert.equal(merged.modules[1].html, "<p>Read it aloud.</p>");
});

test("undoing a removal brings the part back under a new id, and removed keeps the old one", () => {
  const s = sheet();
  const removed = removeModule(s, "q", at(T1));
  const entry = change(s, removed);
  const [undone] = inversePlan(entry, { ...ctx, now: T2, current: new Map([[s.id, removed]]) }).put;
  assert.equal(undone.modules.length, 3);
  const back = undone.modules[2];
  assert.notEqual(back.id, "q", "another copy's removed would take it out again");
  assert.equal(back.html, "<p>Who is lifted up?</p>");
  assert.ok(undone.removed.includes("q"));
  assert.ok(Date.parse(back.editedAt) > Date.parse(T1));
  // The undo is still what the notebook holds, though the part has a new id: a redo is offered.
  assert.equal(stillCurrent(entry, new Map([[s.id, undone]]), "redo"), true);
  // A copy from before the removal can't bring the old id back.
  const [merged] = mergeRecords([undone], [s], { now: NOW }).put ?? [];
  const after = merged ?? undone;
  assert.equal(ids(after).filter((id) => id === "q").length, 0);
  assert.equal(after.modules.length, 3);
});

test("redoing a move moves the order's clock past the undo", () => {
  const s = sheet();
  const moved = moveModule(s, "q", 0, at(T1));
  const entry = change(s, moved);
  const [undone] = inversePlan(entry, { ...ctx, now: T2, current: new Map([[s.id, moved]]) }).put;
  assert.deepEqual(ids(undone), ["t", "p", "q"]);
  assert.ok(Date.parse(undone.arrangedAt) > Date.parse(T1));
  const [redone] = redoPlan(entry, { ...ctx, now: T3, current: new Map([[s.id, undone]]) }).put;
  assert.deepEqual(ids(redone), ["q", "t", "p"]);
  assert.ok(Date.parse(redone.arrangedAt) > Date.parse(undone.arrangedAt));
  assert.deepEqual(redone.modules.map((m) => m.editedAt), [T0, T0, T0], "a move changes no part");
});
