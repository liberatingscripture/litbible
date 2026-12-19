// test/desk-sheet-from-sheet.test.js
//
// Parts of another sheet put on this one (Featherboa's Phase 11e; ST-39,
// ST-67): src/lib/desk-sheet-from-sheet.mjs, which the Sheet tab beside a
// sheet hands the editor through its offer. The mistakes these are for: a
// part that keeps its old id (two sheets sharing one), parts in the order the
// rows were chosen rather than the sheet's, a repeat not counted (E302: it
// goes on and the bar says so), a template's empty parts counted as repeats,
// a second key terms box, a newer version's
// part let through, and a sheet pushed past its limits. Every result is put
// on its sheet with `addModule` and checked by the sheet's own validator.

import { test } from "node:test";
import assert from "node:assert/strict";

import { validateRecord } from "../src/lib/desk-records.mjs";
import { SHEET_FORMAT, SHEET_LIMITS, sanitizeSheetHtml } from "../src/lib/desk-sheet-format.mjs";
import { addModule, createSheet, makeModule } from "../src/lib/desk-sheets.mjs";
import { fromSheetExtras, fromSheetNone, fromSheetSaid, partKey, sheetParts } from "../src/lib/desk-sheet-from-sheet.mjs";

const ctx = { now: "2026-11-30T09:00:00.000Z", client: "web/2026.11", contentVersion: "v20261130.1a2b3c4d" };

let counter = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`;
const sheet = (title, modules) => createSheet({ title, template: "custom", modules }, { ...ctx, id: nextId() });
const part = (type, fields = {}) => makeModule(type, fields, { id: nextId() });
const text = (html, fields = {}) => part("text", { html, ...fields });

/** The sheet with the parts put on at its end, checked by the sheet's own rules. */
function putOn(target, parts) {
  const out = parts.reduce((s, m) => addModule(s, m, s.modules.length, ctx), target);
  assert.deepEqual(validateRecord(out), [], "the sheet stays valid");
  return out;
}

// A part's time (`editedAt`) is the change's that put it on (E319), so it is left out too.
const without = ({ id: _id, editedAt: _at, ...rest }) => rest;

test("the parts chosen go on whole, under new ids, in the other sheet's order", () => {
  const welcome = text("<h2>Opening</h2><p>Welcome everyone.</p>", { leaderOnly: true, minutes: 5 });
  const reading = part("passage", { bookKey: "james", chapter: 2, verse: 14, endVerse: 26, verseCopy: "What good is it…" });
  const ask = part("question", { html: "<p>What does trust look like?</p>", answer: "<p>Works.</p>", lines: 5 });
  const from = sheet("Works that show it", [welcome, reading, ask]);
  const target = sheet("Lent", [text("<p>Our own start.</p>")]);

  const r = sheetParts(from, target, { only: [ask.id, welcome.id], newId: nextId });

  assert.equal(r.added, 2);
  assert.deepEqual(r.parts.map((m) => m.type), ["text", "question"], "the other sheet's order, not the order chosen");
  assert.deepEqual(r.parts.map(without), [without(welcome), without(ask)], "every field but the id carries");
  for (const m of r.parts) assert.ok(![welcome.id, reading.id, ask.id].includes(m.id), "a new id");
  assert.equal(new Set(r.parts.map((m) => m.id)).size, 2);
  assert.deepEqual([r.again, r.keyTermsHeld, r.unknown, r.leftOut, r.limit], [0, 0, 0, 0, null]);
  putOn(target, r.parts);

  const passage = sheetParts(from, target, { only: [reading.id], newId: nextId });
  assert.deepEqual(without(passage.parts[0]), without(reading), "a passage keeps its verses' copy");
});

test("nothing goes for an id the other sheet doesn't hold", () => {
  const from = sheet("Echo study", [text("<p>One.</p>")]);
  const r = sheetParts(from, sheet("Lent", []), { only: ["nope"], newId: nextId });
  assert.deepEqual(r.parts, []);
  assert.equal(fromSheetNone(r), "Nothing chosen can go on this sheet.");
});

test("a part the sheet holds word for word goes on again, counted one for one (E302)", () => {
  const pray = text("<p>Pray.</p>");
  const ask = part("question", { html: "<p>Why?</p>" });
  const from = sheet("Echo study", [pray, ask, text("<p>Pray.</p>")]);
  const target = sheet("Lent", [text("<p>Pray.</p>")]);

  const r = sheetParts(from, target, { only: [pray.id, ask.id], newId: nextId });
  assert.equal(r.again, 1);
  assert.deepEqual(r.parts.map((m) => m.type), ["text", "question"]);
  assert.equal(fromSheetSaid(r, "Echo study"), "2 parts added from “Echo study.” One of them was on this sheet already.");
  putOn(target, r.parts);

  const both = sheetParts(from, target, { only: from.modules.map((m) => m.id), newId: nextId });
  assert.equal(both.again, 1, "the sheet held one “Pray.”, so the second isn't a repeat");
  assert.deepEqual(both.parts.map((m) => m.html), ["<p>Pray.</p>", "<p>Why?</p>", "<p>Pray.</p>"]);
});

test("choosing every row again brings them all, the repeats counted", () => {
  const from = sheet("Echo study", [text("<p>One.</p>"), text("<p>Two.</p>"), part("question", { html: "<p>Three?</p>" })]);
  let target = sheet("Lent", []);
  const first = sheetParts(from, target, { only: [from.modules[0].id], newId: nextId });
  target = putOn(target, first.parts);

  const again = sheetParts(from, target, { only: from.modules.map((m) => m.id), newId: nextId });
  assert.equal(again.again, 1);
  assert.deepEqual(again.parts.map((m) => m.html), ["<p>One.</p>", "<p>Two.</p>", "<p>Three?</p>"]);
  target = putOn(target, again.parts);

  const third = sheetParts(from, target, { only: from.modules.map((m) => m.id), newId: nextId });
  assert.deepEqual([third.parts.length, third.again], [3, 3]);
  assert.equal(fromSheetSaid(third, "Echo study"), "3 parts added from “Echo study.” All 3 were on this sheet already.");
});

test("a part with no words of its own always goes on", () => {
  const layout = () => [part("space", { lines: 4 }), part("pageBreak"), part("question", { prompt: "Write a question." }), text("")];
  const from = sheet("A template's sheet", layout());
  const target = sheet("Lent", layout());
  const r = sheetParts(from, target, { only: from.modules.map((m) => m.id), newId: nextId });
  assert.equal(r.again, 0);
  assert.deepEqual(r.parts.map((m) => m.type), ["space", "pageBreak", "question", "text"]);
  putOn(target, r.parts);
});

test("a part is the same whatever its id or the order of its fields", () => {
  assert.equal(partKey({ id: "a", type: "text", html: "<p>x</p>" }), partKey({ html: "<p>x</p>", type: "text", id: "b" }));
  assert.notEqual(partKey({ type: "text", html: "<p>x</p>" }), partKey({ type: "text", html: "<p>x</p>", leaderOnly: true }));
  assert.equal(partKey({ type: "space", lines: 4, extra: undefined }), partKey({ lines: 4, type: "space" }));
});

test("a second key terms box is refused, and a first goes on once", () => {
  const terms = part("keyTerms");
  const from = sheet("Echo study", [terms, text("<p>After.</p>")]);

  const held = sheetParts(from, sheet("Lent", [part("keyTerms")]), { only: [terms.id], newId: nextId });
  assert.equal(held.keyTermsHeld, 1);
  assert.deepEqual(held.parts, []);
  assert.equal(fromSheetNone(held), "This sheet already has a Key terms box, so nothing was added.");

  const target = sheet("Lent", [text("<p>Before.</p>")]);
  const first = sheetParts(from, target, { only: [terms.id, from.modules[1].id], newId: nextId });
  assert.equal(first.keyTermsHeld, 0);
  assert.deepEqual(first.parts.map((m) => m.type), ["keyTerms", "text"]);
  putOn(target, first.parts);
});

test("a part of a type this version doesn't know stays behind, as does a newer sheet's every part", () => {
  const poll = { id: nextId(), type: "poll", choices: ["Yes", "No"] };
  const kept = text("<p>Known.</p>");
  const from = { ...sheet("Echo study", [kept]), modules: [poll, kept] };
  const r = sheetParts(from, sheet("Lent", []), { only: [poll.id, kept.id], newId: nextId });
  assert.equal(r.unknown, 1);
  assert.deepEqual(r.parts.map((m) => m.html), ["<p>Known.</p>"]);
  assert.equal(fromSheetSaid(r, "Echo study"), "1 part added from “Echo study.” 1 part made by a newer version of Study wasn’t added.");

  const newer = { ...sheet("Later", [text("<p>Hi.</p>")]), sheetFormat: SHEET_FORMAT + 1 };
  const refused = sheetParts(newer, sheet("Lent", []), { only: [newer.modules[0].id], newId: nextId });
  assert.deepEqual([refused.parts.length, refused.unknown], [0, 1]);
});

test("the other sheet is cleaned before its parts go on or are compared", () => {
  const raw = "<p>Hi<script>alert(1)</script></p>";
  const dirty = { id: nextId(), type: "text", html: raw };
  const from = { ...sheet("Echo study", []), modules: [dirty] };
  const r = sheetParts(from, sheet("Lent", []), { only: [dirty.id], newId: nextId });
  assert.equal(r.parts[0].html, sanitizeSheetHtml(raw));
  assert.ok(!r.parts[0].html.includes("script"));

  const stored = { ...sheet("Lent", []), modules: [{ id: nextId(), type: "text", html: raw }] };
  const clean = sheet("Echo study", [text(sanitizeSheetHtml(raw))]);
  assert.equal(sheetParts(clean, stored, { only: [clean.modules[0].id], newId: nextId }).again, 1);
});

test("a sheet with room for one more part takes the first and leaves the rest", () => {
  const target = sheet(
    "Full",
    Array.from({ length: SHEET_LIMITS.modules - 1 }, (_, i) => text(`<p>${i}</p>`)),
  );
  const from = sheet("Echo study", [text("<p>A.</p>"), text("<p>B.</p>"), text("<p>C.</p>")]);
  const r = sheetParts(from, target, { only: from.modules.map((m) => m.id), newId: nextId });
  assert.deepEqual([r.added, r.leftOut, r.limit], [1, 2, "parts"]);
  assert.deepEqual(r.parts.map((m) => m.html), ["<p>A.</p>"]);
  putOn(target, r.parts);
  assert.equal(fromSheetSaid(r, "Echo study"), "1 part added from “Echo study.” 2 parts weren’t added; the sheet was full.");
});

test("a sheet near its size takes what fits, in order, and stops at the first that doesn't", () => {
  const big = (n) => text(`<p>${"a".repeat(n)}</p>`);
  const target = sheet("Heavy", [big(250_000), big(250_000)]);
  const from = sheet("Echo study", [big(10_000), big(30_000), text("<p>Small.</p>")]);
  const r = sheetParts(from, target, { only: from.modules.map((m) => m.id), newId: nextId });
  assert.deepEqual([r.added, r.leftOut, r.limit], [1, 2, "size"], "the small part after the one that didn't fit waits too");
  const out = putOn(target, r.parts);
  assert.ok(new TextEncoder().encode(JSON.stringify(out)).length <= SHEET_LIMITS.bytes);
});

test("the words for what went on again and what didn't go on", () => {
  const r = { parts: [{}, {}], again: 2, keyTermsHeld: 1, leftOut: 1, unknown: 3, limit: "size" };
  assert.equal(
    fromSheetSaid(r, "Echo study"),
    "2 parts added from “Echo study.” Both were on this sheet already. This sheet already has a Key terms box, so that one wasn’t added. 1 part wasn’t added; the sheet was full. 3 parts made by a newer version of Study weren’t added.",
  );
  assert.equal(
    fromSheetNone({ parts: [], again: 0, keyTermsHeld: 1, leftOut: 1, unknown: 0 }),
    "Nothing was added. This sheet already has a Key terms box, so that one wasn’t added. 1 part wasn’t added; they didn’t fit the sheet.",
  );
  assert.equal(fromSheetNone({ parts: [], again: 0, keyTermsHeld: 0, leftOut: 2, unknown: 0 }), "The sheet has no room for what’s chosen, so nothing was added.");
  assert.equal(fromSheetExtras({ again: 0, keyTermsHeld: 0, leftOut: 0, unknown: 0 }), "");
});
