// The words and rules of Study's page of labels (src/lib/desk-label-list.mjs;
// E338): what a row says a label is on, by kind; which commands can act on
// the labels chosen, and why one can't; what Delete… asks, with a collection's
// rule on the label and without; and the one plan that deletes several, the
// rules kept as the records they hold. The page itself is driven in
// desk-labels-pane-dom.test.js.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createCollection, ruleMember } from "../src/lib/desk-collections.mjs";
import { LABEL_COMMANDS, labelCommandsFor, labelDeleteWords, labelLine, labelUses, planDeleteLabels, usesOf } from "../src/lib/desk-label-list.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";

let n = 0;
const ctx = () => ({ now: "2026-12-29T12:00:00.000Z", client: "web/test", contentVersion: "v1" });
const make = (kind, fields) => createRecord(kind, fields, { ...ctx(), id: `r${String(++n).padStart(4, "0")}` });
const label = (name) => make("label", { name });
const passage = (verse, ...labels) => make("savedPassage", { bookKey: "luke", chapter: 2, verse, endVerse: verse, labels: labels.map((l) => l.id) });
const footnote = (verse, ...labels) => make("footnotePin", { bookKey: "luke", chapter: 1, verse, footnote: "Or “the holy one born.”", labels: labels.map((l) => l.id) });
const collection = (name, ...members) => createCollection({ name, members }, ctx());

test("a row says what its label is on, by kind, and two records with one name are one label", () => {
  const [advent, twin, lent, someday] = [label("Advent"), label("advent"), label("Lent"), label("Someday")];
  const records = [advent, twin, lent, someday, passage(1, advent), passage(2, twin), passage(3, advent, twin), footnote(35, advent), passage(4, lent)];
  const uses = labelUses(records);
  assert.equal(labelLine(uses, advent.id), "3 saved passages, 1 saved footnote", "one carrying both of the pair counts once");
  assert.equal(labelLine(uses, lent.id), "1 saved passage");
  assert.equal(labelLine(uses, someday.id), "Not used yet");
  assert.deepEqual(usesOf(uses, advent.id), [["savedPassage", 3], ["footnotePin", 1]]);
  assert.deepEqual(usesOf(uses, someday.id), []);
});

test("a label on a bookmark, a kind that takes none now, isn't counted (E324)", () => {
  const advent = label("Advent");
  const mark = make("bookmark", { bookKey: "john", chapter: 3, verse: 16, labels: [advent.id] });
  assert.equal(labelLine(labelUses([advent, mark]), advent.id), "Not used yet");
});

test("the commands, in order, and what each can do with one label, a label on nothing, and several", () => {
  assert.deepEqual(LABEL_COMMANDS.map((c) => c.label), ["Open", "Rename…", "Add all to collection…", "Delete…"]);
  const [advent, someday] = [label("Advent"), label("Someday")];
  const uses = labelUses([advent, someday, passage(1, advent)]);
  const states = (chosen) => labelCommandsFor(chosen, uses).map((s) => [s.key, s.ok, s.reason]);
  assert.deepEqual(states([advent]), [["open", true, null], ["rename", true, null], ["collect", true, null], ["delete", true, null]]);
  assert.deepEqual(states([someday])[2], ["collect", false, "Nothing has this label yet."]);
  assert.deepEqual(states([advent, someday]), [
    ["open", false, "Open works on one at a time."],
    ["rename", false, "Rename works on one at a time."],
    ["collect", false, "Add all to collection works on one label at a time."],
    ["delete", true, null],
  ]);
  assert.ok(states([]).every(([, ok, reason]) => !ok && reason === null), "nothing chosen gives no reason");
});

test("Delete… asks plainly where no rule uses the label, saying what it comes off", () => {
  const [advent, lent, someday] = [label("Advent"), label("Lent"), label("Someday")];
  const records = [advent, lent, someday, passage(1, advent), passage(2, advent, lent), footnote(35, advent), passage(3, lent)];
  const ask = (...labels) => labelDeleteWords(records, labels);
  assert.deepEqual(ask(advent), {
    question: "Delete the label “Advent”? It comes off 2 saved passages and 1 saved footnote, which stay in your Notebook.",
    answers: null,
  });
  assert.equal(ask(someday).question, "Delete the label “Someday”?");
  assert.equal(ask(advent, lent).question, "Delete the 2 labels? They come off 3 saved passages and 1 saved footnote, which stay in your Notebook.", "one under both counts once");
  const one = [lent, passage(9, lent)];
  assert.equal(labelDeleteWords(one, [lent]).question, "Delete the label “Lent”? It comes off 1 saved passage, which stays in your Notebook.");
});

test("where a collection's rule uses the label, Delete… asks what becomes of what it holds (D13, step 5; E324)", () => {
  const [advent, lent, hope] = [label("Advent"), label("Lent"), label("Hope")];
  const marks = [passage(1, advent), passage(2, advent), passage(3, lent)];
  const series = collection("Advent series", ruleMember(advent.id));
  const both = collection("Seasons", ruleMember(advent.id), ruleMember(lent.id), ruleMember({ kind: "footnotePin", label: advent.id }));
  const words = (records, ...labels) => labelDeleteWords([advent, lent, hope, ...marks, ...records], labels);

  const plain = words([series], advent);
  assert.equal(plain.question, "Advent is used by Advent series. Keep its 2 saved passages there?");
  assert.deepEqual(plain.answers, [
    { label: "Yes, keep them", keep: true },
    { label: "No, just delete the label", keep: false },
  ]);
  const kinds = words([both, footnote(35, advent)], advent);
  assert.equal(kinds.question, "Advent is used by Seasons. Keep its 2 saved passages and 1 saved footnote there?");
  const one = words([collection("Lent series", ruleMember(lent.id))], lent);
  assert.equal(one.question, "Lent is used by Lent series. Keep its saved passage there?");
  assert.equal(one.answers[0].label, "Yes, keep it");
  const several = words([series, both, footnote(35, advent)], advent, lent, hope);
  assert.equal(several.question, "Delete the 3 labels? Advent and Lent are used by Advent series and Seasons. Keep their 3 saved passages and 1 saved footnote there?");
  assert.equal(several.answers[1].label, "No, just delete the labels");
});

test("several labels are deleted in one plan: each comes off every record, no change to one lost to the next", () => {
  const [advent, lent, hope] = [label("Advent"), label("Lent"), label("Hope")];
  const both = passage(1, advent, lent, hope);
  const only = passage(2, lent);
  const records = [advent, lent, hope, both, only];
  const done = planDeleteLabels(records, [advent.id, lent.id], {}, ctx());
  assert.equal(done.ok, true);
  assert.deepEqual([...done.plan.remove].sort(), [advent.id, lent.id].sort());
  const put = (id) => done.plan.put.filter((r) => r.id === id);
  assert.equal(put(both.id).length, 1, "written once");
  assert.deepEqual(put(both.id)[0].labels, [hope.id], "both came off, and Hope stays");
  assert.deepEqual(put(only.id)[0].labels, []);
  assert.deepEqual(done.plan.put.filter((r) => r.kind === "trash").map((t) => t.record.name).sort(), ["Advent", "Lent"], "each goes to the trash");
  assert.equal(done.said, "2 labels deleted. They were on 2 items.");
  assert.deepEqual(both.labels, [advent.id, lent.id, hope.id], "nothing given is changed");
});

test("kept, a rule becomes the records it holds, in the same plan; a label already gone is passed over", () => {
  const [advent, lent] = [label("Advent"), label("Lent")];
  const marks = [passage(1, advent), passage(2, advent), passage(3, lent)];
  const both = collection("Seasons", ruleMember(advent.id), ruleMember(lent.id));
  const records = [advent, lent, ...marks, both];
  const kept = planDeleteLabels(records, [advent.id, "gone", lent.id], { keep: true }, ctx());
  const seasons = kept.plan.put.filter((r) => r.id === both.id);
  assert.equal(seasons.length, 1, "the collection is written once, with both rules turned");
  assert.deepEqual(seasons[0].members.map((m) => [m.type, m.recordId]).sort(), marks.map((m) => ["item", m.id]).sort());
  assert.equal(kept.said, "2 labels deleted. They were on 3 items. Their saved passages stay in the collections that used them.");

  const one = planDeleteLabels(records, [advent.id], { keep: true }, ctx());
  assert.equal(one.said, "Label “Advent” deleted. It was on 2 items. Its saved passages stay in the collections that used it.");
  const left = planDeleteLabels(records, [advent.id], {}, ctx());
  assert.equal(left.plan.put.some((r) => r.id === both.id), false, "not kept, the rule is left as it is");
  assert.deepEqual(planDeleteLabels(records, ["gone"], {}, ctx()), { ok: false, reason: "missing" });
});
