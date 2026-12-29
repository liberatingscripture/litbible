// test/desk-choose.test.js
//
// src/lib/desk-choose.mjs: choosing rows, then acting on what is chosen
// (Featherboa's Phase 10; SITE-FEATHERBOA.md, "Select, then act"; NB-08). What
// these guard: a plain press chooses one row alone; Ctrl (or Space) adds or
// takes away; Shift reaches from the row last chosen, alone or (with Ctrl)
// added to what is chosen; what is chosen is always in the list's order; a
// filter that hides a chosen row takes it out of the choice; and once the
// chosen rows are deleted, focus goes to the nearest row left (every list
// that chooses: the Notebook's, the sheets', and the collections').
import { test } from "node:test";
import assert from "node:assert/strict";
import { NOTHING, addsMoreWords, chooseAll, chooseRow, chosenWords, clickAdds, focusAfter, isDeleteKey, keepChosen } from "../src/lib/desk-choose.mjs";

const ORDER = ["a", "b", "c", "d", "e"];

test("a plain press chooses that row alone, and anchors there", () => {
  let c = chooseRow(NOTHING, "c", { order: ORDER });
  assert.deepEqual(c, { chosen: ["c"], anchor: "c" });
  c = chooseRow(c, "a", { order: ORDER });
  assert.deepEqual(c, { chosen: ["a"], anchor: "a" });
});

test("Ctrl adds a row or takes it away, keeping the list's order", () => {
  let c = chooseRow(NOTHING, "d", { order: ORDER });
  c = chooseRow(c, "b", { order: ORDER, add: true });
  assert.deepEqual(c.chosen, ["b", "d"]);
  assert.equal(c.anchor, "b");
  c = chooseRow(c, "d", { order: ORDER, add: true });
  assert.deepEqual(c.chosen, ["b"], "a chosen row is taken away");
  c = chooseRow(c, "b", { order: ORDER, add: true });
  assert.deepEqual(c.chosen, [], "the last one too");
});

test("Shift reaches from the anchor to the row, in either direction, and replaces the choice", () => {
  let c = chooseRow(NOTHING, "b", { order: ORDER });
  c = chooseRow(c, "d", { order: ORDER, reach: true });
  assert.deepEqual(c, { chosen: ["b", "c", "d"], anchor: "b" });
  c = chooseRow(c, "a", { order: ORDER, reach: true });
  assert.deepEqual(c, { chosen: ["a", "b"], anchor: "b" }, "the anchor stays put as the reach changes");
});

test("Ctrl and Shift together add the reach to what is chosen", () => {
  let c = chooseRow(NOTHING, "a", { order: ORDER });
  c = chooseRow(c, "d", { order: ORDER, add: true });
  c = chooseRow(c, "e", { order: ORDER, add: true, reach: true });
  assert.deepEqual(c.chosen, ["a", "d", "e"]);
});

test("a reach with no anchor in the list starts at the row itself", () => {
  const c = chooseRow({ chosen: [], anchor: "gone" }, "c", { order: ORDER, reach: true });
  assert.deepEqual(c, { chosen: ["c"], anchor: "c" });
});

test("a row not in the list changes nothing but drops what left it", () => {
  const c = chooseRow({ chosen: ["b", "gone"], anchor: "b" }, "zzz", { order: ORDER });
  assert.deepEqual(c, { chosen: ["b"], anchor: "b" });
});

test("a plain click adds or takes away only on a chosen row, or once several are chosen (E335)", () => {
  assert.equal(clickAdds(NOTHING, "a"), false, "the first click chooses");
  const one = { chosen: ["b"], anchor: "b" };
  assert.equal(clickAdds(one, "b"), true, "a second click lets go");
  assert.equal(clickAdds(one, "c"), false, "one chosen: another row is chosen in its place");
  const two = { chosen: ["b", "d"], anchor: "d" };
  assert.equal(clickAdds(two, "c"), true, "several chosen: none is lost to a click beside a box");
  assert.equal(clickAdds(two, "d"), true);
});

test("Ctrl+A chooses every row, keeping an anchor still in the list", () => {
  assert.deepEqual(chooseAll({ chosen: ["c"], anchor: "c" }, ORDER), { chosen: ORDER, anchor: "c" });
  assert.deepEqual(chooseAll(NOTHING, ORDER), { chosen: ORDER, anchor: "a" });
  assert.deepEqual(chooseAll(NOTHING, []), { chosen: [], anchor: null });
});

test("a filter that hides a chosen row takes it out, and the anchor with it", () => {
  const before = { chosen: ["b", "d"], anchor: "d" };
  assert.equal(keepChosen(before, ORDER), before, "nothing changed: the same object");
  assert.deepEqual(keepChosen(before, ["a", "b", "c"]), { chosen: ["b"], anchor: null });
  assert.deepEqual(keepChosen(before, []), { chosen: [], anchor: null });
});

test("the count in words", () => {
  assert.equal(chosenWords(1), "1 chosen");
  assert.equal(chosenWords(12), "12 chosen");
  assert.equal(addsMoreWords("Ctrl"), "· Ctrl or Shift adds more");
  assert.equal(addsMoreWords("⌘"), "· ⌘ or Shift adds more");
});

test("focus after a delete: the first row left after the last deleted, else the nearest left before it", () => {
  assert.equal(focusAfter(ORDER, ["b"]), "c");
  assert.equal(focusAfter(ORDER, ["b", "d"]), "e", "past the last deleted");
  assert.equal(focusAfter(ORDER, ["d", "e"]), "c", "none after: the nearest before");
  // The first and the last deleted, rows left between: one of those, never none.
  assert.equal(focusAfter(ORDER, ["a", "c", "e"]), "d");
  assert.equal(focusAfter(ORDER, ["e", "a"]), "d", "whatever order they were chosen in");
  assert.equal(focusAfter(ORDER, ORDER), null, "no row left");
  assert.equal(focusAfter(ORDER, []), null);
  assert.equal(focusAfter(ORDER, ["z"]), null, "none of this list's");
});

test("the Delete key is Delete or Backspace, alone or with ⌘, never with Ctrl, Alt, or Shift, nor while composing (E275)", () => {
  const k = (key, extra = {}) => ({ key, ctrlKey: false, altKey: false, shiftKey: false, metaKey: false, isComposing: false, ...extra });
  assert.equal(isDeleteKey(k("Delete")), true);
  assert.equal(isDeleteKey(k("Backspace")), true, "a Mac's “delete”");
  assert.equal(isDeleteKey(k("Backspace", { metaKey: true })), true, "⌘⌫");
  for (const mod of ["ctrlKey", "altKey", "shiftKey", "isComposing"]) assert.equal(isDeleteKey(k("Delete", { [mod]: true })), false, mod);
  assert.equal(isDeleteKey(k("d")), false);
});
