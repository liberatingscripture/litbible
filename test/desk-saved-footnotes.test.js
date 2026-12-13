// Saved footnotes take labels and collections, as saved passages do (E324's
// part C; BVJ, 2026-12-12: “footnotes should be able to be added to
// collections and have labels, just like passages”), with a label's rule of
// their own (BVJ: “One rule per kind”). The planner (desk-saved-footnotes.mjs)
// and the rules (desk-collections.mjs), with no DOM; the window is
// desk-saved-footnote-form.test.js.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createRecord } from "../src/lib/desk-records.mjs";
import { takesLabels } from "../src/lib/desk-labels.mjs";
import {
  addRule,
  createCollection,
  holding,
  isKnownRule,
  labelRecords,
  ruleFor,
  ruleMember,
  ruleRecords,
  rulesFor,
  ruleWords,
} from "../src/lib/desk-collections.mjs";
import {
  FOOTNOTE_GONE,
  FOOTNOTE_NEWER,
  footnoteName,
  planFootnoteChoices,
  planFootnoteSave,
  savedFootnoteOn,
} from "../src/lib/desk-saved-footnotes.mjs";

let n = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
const stamp = () => ({ now: "2026-12-13T12:00:00.000Z", client: "web/test", contentVersion: "v1" });
const make = (kind, fields) => createRecord(kind, fields, { ...stamp(), id: nextId() });
const fields = (verse = 16, footnote = "Or “from above.”", extra = {}) => ({ bookKey: "john", chapter: 3, verse, footnote, ...extra });
const pin = (verse, labels = [], extra = {}) => make("footnotePin", { ...fields(verse), labels, ...extra });
const saved = (verse, labels = []) => make("savedPassage", { bookKey: "john", chapter: 3, verse, endVerse: verse, labels });
const reads = (records) => ({ get: async (id) => records.find((r) => r.id === id) ?? null, all: async () => records });
const box = (label, on, was = false) => ({ key: label.id ?? `new:${label.name}`, id: label.id ?? null, name: label.name, was, on });
const collection = (name, members = []) => createCollection({ name, members }, { ...stamp(), id: nextId() });

test("a saved footnote takes labels; a saved passage's rule never gathers it, nor its rule a saved passage", () => {
  const lent = make("label", { name: "Lent" });
  const note = pin(16, [lent.id]);
  const passage = saved(16, [lent.id]);
  const records = [lent, note, passage];
  assert.equal(takesLabels(note), true);
  assert.deepEqual(labelRecords(records, lent.id, "footnotePin").map((r) => r.id), [note.id]);
  assert.deepEqual(labelRecords(records, lent.id).map((r) => r.id), [passage.id], "the saved passages' stays theirs");
  const rule = ruleMember({ kind: "footnotePin", label: lent.id });
  assert.deepEqual(rule.match, { kind: "footnotePin", label: lent.id });
  assert.equal(isKnownRule(rule), true);
  assert.deepEqual(ruleRecords(records, { kind: "footnotePin", label: lent.id }).map((r) => r.id), [note.id]);
});

test("a saved footnote's rules are its labels', in saved footnotes' words", () => {
  const lent = make("label", { name: "Lent" });
  const advent = make("label", { name: "Advent" });
  const note = pin(16, [lent.id, advent.id]);
  const rules = rulesFor(note, [lent, advent, note]);
  assert.deepEqual(rules.map((r) => r.match), [
    { kind: "footnotePin", label: advent.id },
    { kind: "footnotePin", label: lent.id },
  ]);
  assert.equal(rules[0].words.rule, "Every saved footnote labeled Advent");
  assert.deepEqual(
    [ruleWords({ kind: "footnotePin", label: { name: "Lent" } }).many, ruleWords({ kind: "footnotePin", label: { name: "Lent" } }).kinds],
    ["saved footnotes labeled Lent", "Saved footnotes"],
  );
});

test("a collection with saved footnotes' rule holds a saved footnote with that label, and new ones as they come", () => {
  const lent = make("label", { name: "Lent" });
  const note = pin(16, [lent.id]);
  const series = collection("Lent series");
  const match = { kind: "footnotePin", label: lent.id };
  const ruled = addRule(series, match, [lent, note], stamp());
  assert.ok(ruleFor(ruled, match, [lent, note]));
  assert.equal(holding(ruled, note, [lent, note]).held, true);
  const later = pin(18, [lent.id]);
  assert.equal(holding(ruled, later, [lent, note, later]).held, true, "one labeled after the rule comes in too");
  assert.equal(holding(ruled, pin(20), [lent, note]).held, false, "one without the label doesn't");
});

test("Save with nothing picked writes one saved footnote, with no labels", async () => {
  const out = await planFootnoteChoices(reads([]), { id: null, fields: fields(16, "Or “again.”", { n: 2 }), labels: [] }, { ...stamp(), id: nextId() });
  assert.equal(out.problem, null);
  assert.equal(out.made, true);
  assert.equal(out.plan.put.length, 1);
  const [r] = out.plan.put;
  assert.equal(r.kind, "footnotePin");
  assert.deepEqual([r.bookKey, r.chapter, r.verse, r.footnote, r.n], ["john", 3, 16, "Or “again.”", 2]);
  assert.deepEqual(r.labels, []);
});

test("Save on a footnote saved meanwhile changes that one: a second is never made", async () => {
  const there = pin(16);
  assert.equal(savedFootnoteOn([there], fields(16)), there);
  assert.equal(savedFootnoteOn([there], fields(16, "Or “from above.”", { n: 2 })), null, "a twin is another footnote");
  const out = await planFootnoteChoices(reads([there]), { id: null, fields: fields(16), labels: [] }, stamp());
  assert.equal(out.made, false);
  assert.equal(out.plan, null, "nothing changed writes nothing");
  assert.equal(out.record, there);
});

test("a saved footnote's labels change in one write, a label typed made in it", async () => {
  const advent = make("label", { name: "Advent" });
  const note = pin(16, [advent.id]);
  const out = await planFootnoteChoices(
    reads([advent, note]),
    { id: note.id, labels: [box(advent, false, true), box({ name: "Lent" }, true)] },
    { ...stamp(), now: "2026-12-13T12:05:00.000Z" },
  );
  assert.equal(out.problem, null);
  assert.equal(out.labelsMade.length, 1);
  const [lent] = out.labelsMade;
  assert.equal(lent.name, "Lent");
  assert.deepEqual(out.record.labels, [lent.id], "Advent off, Lent on");
  assert.deepEqual(out.plan.put.map((r) => r.kind).sort(), ["footnotePin", "label"]);
});

test("a change is refused when the saved footnote is gone, is another kind, or a newer version wrote it", async () => {
  const passage = saved(16);
  const newer = { ...pin(16), schema: 99 };
  assert.equal((await planFootnoteChoices(reads([]), { id: nextId(), labels: [] }, stamp())).problem, FOOTNOTE_GONE);
  assert.equal((await planFootnoteChoices(reads([passage]), { id: passage.id, labels: [] }, stamp())).problem, FOOTNOTE_GONE);
  assert.equal((await planFootnoteChoices(reads([newer]), { id: newer.id, labels: [] }, stamp())).problem, FOOTNOTE_NEWER);
});

test("planFootnoteSave writes the footnote, its label's rule, and a collection ticked in one plan", async () => {
  const lent = make("label", { name: "Lent" });
  const note = pin(16, [lent.id]);
  const other = pin(18, [lent.id]);
  const series = collection("Lent series");
  const shelf = collection("Shelf");
  const out = await planFootnoteSave(
    reads([lent, note, other, series, shelf]),
    { id: note.id, labels: [box(lent, true, true)] },
    { ...stamp(), now: "2026-12-13T12:05:00.000Z" },
    {
      rules: [{ label: { key: lent.id, name: "Lent" }, collectionId: series.id, on: true, kind: "footnotePin" }],
      picks: [{ collectionId: shelf.id, on: true }],
    },
  );
  assert.equal(out.problem, null);
  const put = new Map(out.plan.put.map((r) => [r.id, r]));
  const ruled = put.get(series.id);
  assert.ok(ruleFor(ruled, { kind: "footnotePin", label: lent.id }, [lent, note, other]), "saved footnotes' own rule");
  assert.equal(ruleFor(ruled, { kind: "savedPassage", label: lent.id }, [lent, note, other]), null, "not the saved passages'");
  assert.deepEqual(out.rules.map(({ on, count, where }) => [on, count, where]), [[true, 2, "Lent series"]]);
  const shelved = put.get(shelf.id);
  assert.ok(shelved.members.some((m) => m.type === "item" && m.recordId === note.id), "an item for the saved footnote");
  assert.deepEqual(out.collections.map(({ where, on }) => [where, on]), [["Shelf", true]]);
});

test("footnoteName names a footnote by its letter and reference", () => {
  assert.equal(footnoteName("a", "John 3:16"), "Footnote a on John 3:16");
  assert.equal(footnoteName("", "John 3:16"), "Footnote on John 3:16");
  assert.equal(footnoteName("a", ""), "Footnote a");
});
