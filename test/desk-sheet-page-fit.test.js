// How big a sheet's page is drawn (desk-sheet-page.mjs; Featherboa's Phase 11,
// SITE-FEATHERBOA.md, "A sheet's page"): alone at true size where the desk
// holds it, beside a pane scaled down to 80% at most, and otherwise reflowed.

import { test } from "node:test";
import assert from "node:assert/strict";
import { LEAST_SCALE, PAGE_SIDE, pageFit, roomFor } from "../src/lib/desk-sheet-page.mjs";

const LETTER = 816; // 8.5in
const A4 = (210 * 96) / 25.4;

test("alone, the page is true size wherever the desk holds it and a margin each side, else it reflows", () => {
  assert.equal(PAGE_SIDE, 32);
  assert.deepEqual(pageFit(880, LETTER), { mode: "true", scale: 1 });
  assert.deepEqual(pageFit(1400, LETTER), { mode: "true", scale: 1 });
  assert.deepEqual(pageFit(879, LETTER), { mode: "reflow", scale: 1 }, "alone, it never scales");
  assert.deepEqual(pageFit(400, LETTER), { mode: "reflow", scale: 1 });
});

test("beside a pane, the page scales down to 80% at most, then reflows", () => {
  assert.equal(LEAST_SCALE, 0.8);
  assert.deepEqual(pageFit(880, LETTER, { beside: true }), { mode: "true", scale: 1 }, "room for true size is true size");
  assert.deepEqual(pageFit(800, LETTER, { beside: true }), { mode: "scaled", scale: 0.909 });
  assert.deepEqual(pageFit(704, LETTER, { beside: true }), { mode: "scaled", scale: 0.8 });
  assert.deepEqual(pageFit(703, LETTER, { beside: true }), { mode: "reflow", scale: 1 });
});

test("a scaled page never outgrows its room", () => {
  for (let room = 704; room < 880; room += 7) {
    const { mode, scale } = pageFit(room, LETTER, { beside: true });
    assert.equal(mode, "scaled");
    assert.ok((LETTER + 2 * PAGE_SIDE) * scale <= room, `${room}px`);
  }
});

test("no room or no paper reflows", () => {
  assert.deepEqual(pageFit(0, LETTER), { mode: "reflow", scale: 1 });
  assert.deepEqual(pageFit(NaN, LETTER, { beside: true }), { mode: "reflow", scale: 1 });
  assert.deepEqual(pageFit(900, 0), { mode: "reflow", scale: 1 });
});

test("roomFor: the narrowest desk that holds the paper at a scale", () => {
  assert.equal(roomFor(LETTER), 880);
  assert.equal(roomFor(LETTER, LEAST_SCALE), 704);
  assert.equal(roomFor(A4), 858);
  assert.deepEqual(pageFit(roomFor(A4), A4), { mode: "true", scale: 1 });
  assert.deepEqual(pageFit(roomFor(A4, LEAST_SCALE), A4, { beside: true }).mode, "scaled");
});
