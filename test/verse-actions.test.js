// The one list the verse menu and the selection panel build from
// (src/lib/verse-actions.mjs; SITE-FEATHERBOA.md, "Beside scripture"), and
// `panelShift`, which keeps a panel whose choices change its height clear of
// the verse it opened from and inside the window (E179). The panels are
// driven in test/desk-verse-menu-order.test.js and
// test/desk-verse-actions-dom.test.js.

import { test } from "node:test";
import assert from "node:assert/strict";
import { COPY_CHOICES, ROW_ACTIONS, SHARE_ITEMS, TOP_ACTIONS, actionOf, labelOf, panelShift } from "../src/lib/verse-actions.mjs";

test("the list (Q149, E324): Study's four on one line, Copy and Share on the next, then two rows, Study's marked, one name per action", () => {
  assert.deepEqual(TOP_ACTIONS.map((a) => a.label), ["Highlight", "Note", "Save", "Bookmark", "Copy", "Share"]);
  assert.deepEqual(TOP_ACTIONS.map((a) => a.line), [1, 1, 1, 1, 2, 2]);
  assert.deepEqual(TOP_ACTIONS.filter((a) => a.study).map((a) => a.line), [1, 1, 1, 1], "Study's line is its own");
  assert.deepEqual(TOP_ACTIONS.filter((a) => !a.study).map((a) => a.key), ["copy", "share"], "without Study the line is Copy and Share");
  assert.deepEqual(ROW_ACTIONS.map((a) => a.label), ["Add to sheet…", "Show in Notebook"], "Add to collection… went with E324: Save's Collections took it over");
  assert.equal(ROW_ACTIONS.every((a) => a.study), true, "every row is Study's");
  assert.deepEqual(COPY_CHOICES.map((a) => a.label), ["Copy text", "Copy link", "Copy with footnotes"], "Copy only opens these, in this order (Q170)");
  assert.deepEqual(SHARE_ITEMS.map((a) => a.label), ["Share text…", "Share image…", "Print…"]);
  const all = [...TOP_ACTIONS, ...ROW_ACTIONS, ...COPY_CHOICES, ...SHARE_ITEMS];
  assert.equal(new Set(all.map((a) => a.key)).size, all.length, "every key is one action's");
  assert.equal(new Set(all.map((a) => a.label)).size, all.length, "and every name");
  for (const a of [...TOP_ACTIONS, ...ROW_ACTIONS]) assert.equal(typeof a.icon, "string", `${a.key} has its icon`);
});

test("labelOf names any action by key and throws on a key none has; actionOf finds a top action or a row", () => {
  assert.equal(labelOf("note"), "Note");
  assert.equal(labelOf("sheet"), "Add to sheet…");
  assert.throws(() => labelOf("collection"), /no verse action "collection"/, "the row went with E324");
  assert.equal(labelOf("text"), "Share text…");
  assert.equal(labelOf("copytext"), "Copy text");
  assert.equal(labelOf("copy"), "Copy");
  assert.equal(labelOf("print"), "Print…");
  assert.throws(() => labelOf("swatch"), /no verse action "swatch"/);
  assert.equal(actionOf("bookmark").label, "Bookmark");
  assert.equal(actionOf("link"), null, "a choice is neither");
});

const VIEW = 900;

test("a panel above its verse keeps its foot as its choices grow it, so the verse stays clear", () => {
  const before = { top: 300, bottom: 400 };
  const after = { top: 300, bottom: 500 };
  assert.equal(panelShift({ before, after, trigger: { top: 410, bottom: 430 }, viewport: VIEW }), -100);
  // Shrinking, it comes back down by as much.
  assert.equal(panelShift({ before: after, after: { top: 300, bottom: 400 }, trigger: { top: 510, bottom: 530 }, viewport: VIEW }), 100);
});

test("with no room above the verse it goes below, as showPanel would place it; with room for neither, its top stays at the edge", () => {
  const trigger = { top: 160, bottom: 180 };
  assert.equal(panelShift({ before: { top: 50, bottom: 150 }, after: { top: 50, bottom: 350 }, trigger, viewport: VIEW }), 138, "8px under the verse");
  assert.equal(panelShift({ before: { top: 50, bottom: 150 }, after: { top: 50, bottom: 850 }, trigger, viewport: VIEW }), -38);
});

test("E179: below its verse, or moved by the reader, it grows in place and is moved up only as far as the window's foot needs", () => {
  const trigger = { top: 470, bottom: 490 };
  assert.equal(panelShift({ before: { top: 500, bottom: 600 }, after: { top: 500, bottom: 700 }, trigger, viewport: VIEW }), 0);
  assert.equal(panelShift({ before: { top: 500, bottom: 600 }, after: { top: 500, bottom: 950 }, trigger, viewport: VIEW }), -62, "12px inside the foot");
  const moved = { before: { top: 300, bottom: 400 }, after: { top: 300, bottom: 500 }, trigger: { top: 410, bottom: 430 }, viewport: VIEW, moved: true };
  assert.equal(panelShift(moved), 0, "a dragged panel isn't put back above the verse");
  assert.equal(panelShift({ ...moved, trigger: null }), 0);
  // Taller than the window: its top stays inside, and it scrolls itself.
  assert.equal(panelShift({ ...moved, after: { top: 100, bottom: 1100 } }), -88);
});
