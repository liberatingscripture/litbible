// Study's lists of sheets and of collections, chosen then acted on
// (Featherboa's Phase 11e; SITE-FEATHERBOA.md, "Select, then act"; NB-11):
// the rules in src/lib/desk-list-choice.mjs. Which commands the head row
// holds while rows are chosen, what each can do and why one can't, the words
// Delete… asks and the undo bar says. Where focus goes once the chosen rows
// are gone is desk-choose.mjs's (desk-choose.test.js), and the lists
// themselves are driven in desk-lists-choose-dom.test.js.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createCollection } from "../src/lib/desk-collections.mjs";
import {
  COLLECTION_COMMANDS,
  SHEET_COMMANDS,
  collectionCommandsFor,
  listDeleteWords,
  sheetCommandsFor,
} from "../src/lib/desk-list-choice.mjs";
import { TRASH_DAYS } from "../src/lib/desk-records.mjs";
import { createSheet } from "../src/lib/desk-sheets.mjs";

const ctx = () => ({ now: "2026-11-30T12:00:00.000Z", client: "web/test", contentVersion: "v1" });
const sheet = (title) => createSheet({ title }, ctx());
const template = (title) => ({ ...sheet(title), isTemplate: true });
const collection = (name) => createCollection({ name }, ctx());

/** A command's state, as `{ ok, reason }`, by its key. */
const stateOf = (states, key) => {
  const s = states.find((x) => x.key === key);
  return { ok: s.ok, reason: s.reason };
};

test("the commands, in order: an ellipsis only where the command asks for more (CT-03)", () => {
  assert.deepEqual(SHEET_COMMANDS.map((c) => c.label), ["Open", "Duplicate", "Add to collection…", "Delete…"]);
  assert.equal(SHEET_COMMANDS.find((c) => c.key === "collect").popup, "dialog", "its pick window");
  assert.deepEqual(COLLECTION_COMMANDS.map((c) => c.label), ["Open", "Delete…"]);
  assert.ok(Object.isFrozen(SHEET_COMMANDS) && Object.isFrozen(COLLECTION_COMMANDS));
});

test("with nothing chosen no command can act, and none gives a reason", () => {
  for (const states of [sheetCommandsFor([]), sheetCommandsFor(null), collectionCommandsFor([])]) {
    assert.ok(states.every((s) => s.ok === false && s.reason === null), JSON.stringify(states));
  }
});

test("one sheet: every command can act", () => {
  const states = sheetCommandsFor([sheet("Psalm study")]);
  assert.deepEqual(states.map((s) => [s.key, s.ok, s.reason]), [
    ["open", true, null],
    ["duplicate", true, null],
    ["collect", true, null],
    ["delete", true, null],
  ]);
  assert.equal(states[2].label, "Add to collection…", "each state carries its command");
});

test("Open works on one row at a time, a template or a collection too (E286)", () => {
  assert.deepEqual(stateOf(sheetCommandsFor([template("Lectio")]), "open"), { ok: true, reason: null });
  assert.deepEqual(stateOf(sheetCommandsFor([sheet("A"), sheet("B")]), "open"), { ok: false, reason: "Open works on one at a time." });
  assert.deepEqual(stateOf(collectionCommandsFor([collection("Lent")]), "open"), { ok: true, reason: null });
  assert.deepEqual(stateOf(collectionCommandsFor([collection("Lent"), collection("Advent")]), "open"), { ok: false, reason: "Open works on one at a time." });
});

test("Duplicate works on one sheet at a time, and never on a template or a newer format's", () => {
  assert.deepEqual(stateOf(sheetCommandsFor([sheet("A"), sheet("B")]), "duplicate"), { ok: false, reason: "Duplicate works on one at a time." });
  assert.deepEqual(stateOf(sheetCommandsFor([template("Lectio")]), "duplicate"), {
    ok: false,
    reason: "Duplicate works on sheets. “New sheet…” starts one from a template.",
  });
  assert.deepEqual(stateOf(sheetCommandsFor([{ ...sheet("From the future"), sheetFormat: 99 }]), "duplicate"), {
    ok: false,
    reason: "Made with a newer version of Study, so it can’t be duplicated here.",
  });
});

test("Add to collection… takes sheets alone: a template says why, and a mix asks for sheets only", () => {
  assert.deepEqual(stateOf(sheetCommandsFor([template("Lectio")]), "collect"), { ok: false, reason: "A template can’t go in a collection." });
  assert.deepEqual(stateOf(sheetCommandsFor([sheet("A"), template("Lectio")]), "collect"), {
    ok: false,
    reason: "A template can’t go in a collection. Choose only sheets.",
  });
  assert.deepEqual(stateOf(sheetCommandsFor([sheet("A"), sheet("B")]), "collect"), { ok: true, reason: null });
});

test("Delete… takes anything chosen, sheets, templates, and collections", () => {
  assert.deepEqual(stateOf(sheetCommandsFor([sheet("A"), template("Lectio")]), "delete"), { ok: true, reason: null });
  assert.deepEqual(stateOf(collectionCommandsFor([collection("Lent"), collection("Advent")]), "delete"), { ok: true, reason: null });
});

test("Delete… names one record as its row did, and the bar says what that Delete said", () => {
  assert.deepEqual(listDeleteWords([sheet("Advent 2 handout")]), {
    question: `Delete the sheet “Advent 2 handout”? It waits in the Trash for ${TRASH_DAYS} days.`,
    confirm: "Delete",
    done: "Advent 2 handout deleted.",
  });
  assert.equal(listDeleteWords([template("Lectio")]).question, `Delete the template “Lectio”? It waits in the Trash for ${TRASH_DAYS} days.`);
  assert.equal(listDeleteWords([template("Lectio")]).done, "Template Lectio deleted.");
  assert.equal(listDeleteWords([collection("Lent")]).question, `Delete the collection “Lent”? It waits in the Trash for ${TRASH_DAYS} days.`);
  assert.equal(listDeleteWords([collection("Lent")]).done, "Lent deleted.");
  // Untitled, it is named as its row names it.
  assert.equal(listDeleteWords([sheet("  ")]).done, "Untitled sheet deleted.");
});

test("Delete… counts several by kind", () => {
  assert.deepEqual(listDeleteWords([sheet("A"), template("T"), sheet("B")]), {
    question: `Delete the 2 sheets and 1 template? They wait in the Trash for ${TRASH_DAYS} days.`,
    confirm: "Delete",
    done: "2 sheets and 1 template deleted.",
  });
  assert.equal(listDeleteWords([template("T"), template("U")]).done, "2 templates deleted.");
  assert.equal(listDeleteWords([collection("Lent"), collection("Advent")]).question, `Delete the 2 collections? They wait in the Trash for ${TRASH_DAYS} days.`);
});
