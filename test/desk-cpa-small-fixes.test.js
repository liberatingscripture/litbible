// Featherboa, Checkpoint A: four small fixes in Study's code beside a chapter.
//   1. the undo bar's center with the Notebook closed (margin.js)
//   2. the text line's arrow and menu steps, whole characters (widths.js)
//   3. firstPaint's char is required (desk-margin.mjs; the test is in desk-margin.test.js)
//   4. the change notice and "Show in the text" on a chapter read on into

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { settle, resetDom, window } from "./helpers/browser-env.mjs";
import { CH, CHAR, measureChars, measureRange } from "../src/lib/desk-margin.mjs";

/* ── 2. The text line's steps ─────────────────────────────────────────── */

test("the text line's arrow keys and menu step the spoken count by exactly one, ten, or four, from a column that isn't whole characters", async () => {
  const { createWidths } = await import("../src/scripts/desk/widths.js");
  document.body.innerHTML = `
    <main id="main"><div class="scripture-main" style="padding-left: 16px; padding-right: 16px"><p>text</p></div></main>
    <div class="desk-panel" id="panel"></div>`;
  const column = document.querySelector(".scripture-main");
  const panel = document.getElementById("panel");
  const rect = (left, width) => () => ({ left, top: 0, width, height: 100, right: left + width, bottom: 100, x: left, y: 0 });
  Object.defineProperty(document.documentElement, "clientWidth", { value: 1600, configurable: true });
  sessionStorage.clear();

  // One --ch such that the opening 660px column holds about 74.4 characters.
  const perMeasure = measureChars(1, "");
  const ch = 660 / (74.4 / perMeasure);
  const pad = 32;
  column.parentElement.getBoundingClientRect = rect(0, 1600);
  column.getBoundingClientRect = rect(300, 660 + pad);
  panel.getBoundingClientRect = rect(1200, 384);

  let widths;
  const place = () => {
    const lay = widths.layout();
    if (lay) column.getBoundingClientRect = rect(300, lay.measure * ch + pad);
    const col = column.getBoundingClientRect();
    widths.placeHandles({ top: 0, height: 100, column: col, panelLeft: 1200 });
  };
  widths = createWidths({ column, panel, onChange: place });
  // The probe measures --ch: give it the width the stylesheet would.
  column.lastElementChild.getBoundingClientRect = rect(0, 100 * ch);
  place();

  const line = document.querySelector(".desk-gutter--text");
  const spoken = () => Number(/(\d+) characters/.exec(line.getAttribute("aria-valuetext"))[1]);
  const max = () => Number(line.getAttribute("aria-valuemax"));
  const min = () => Number(line.getAttribute("aria-valuemin"));
  const press = async (key, init = {}) => {
    line.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));
    await settle(30);
  };

  assert.equal(spoken(), 74, "opens at about 74.4, said as 74");
  assert.equal(min(), 45);
  assert.equal(max(), 75);

  // Wider: ArrowLeft. One press, one character, to the end of the range, and no further.
  await press("ArrowLeft");
  assert.equal(spoken(), 75, "the first step is not 74 again");
  await press("ArrowLeft");
  assert.equal(spoken(), 75, "stops at aria-valuemax");

  // Narrower, one at a time: 75, 74, 73, ... exactly one each.
  let was = spoken();
  for (let i = 0; i < 5; i++) {
    await press("ArrowRight");
    assert.equal(spoken(), was - 1, `narrower press ${i + 1}`);
    was = spoken();
  }
  // And wider again, one each.
  for (let i = 0; i < 3; i++) {
    await press("ArrowLeft");
    assert.equal(spoken(), was + 1, `wider press ${i + 1}`);
    was = spoken();
  }
  // Shift: ten.
  await press("ArrowRight", { shiftKey: true });
  assert.equal(spoken(), was - 10);
  was = spoken();
  await press("ArrowLeft", { shiftKey: true });
  assert.equal(spoken(), was + 10);

  // The menu: four a step, either way, from the same state.
  await press("Enter");
  const menu = document.getElementById(line.getAttribute("aria-controls"));
  const item = (words) => [...menu.querySelectorAll("button, [role='menuitem']")].find((b) => b.textContent.includes(words));
  was = spoken();
  item("Narrower text").click();
  await settle(30);
  assert.equal(spoken(), was - 4, "Narrower text");
  was = spoken();
  item("Wider text").click();
  await settle(30);
  assert.equal(spoken(), was + 4, "Wider text");

  // The ends: all the way down, then one more press changes nothing.
  for (let i = 0; i < 8; i++) await press("ArrowRight", { shiftKey: true });
  assert.equal(spoken(), min());
  await press("ArrowRight");
  assert.equal(spoken(), min());
});

/* ── 1. The undo bar with the Notebook closed ─────────────────────────── */

// Driven in test/desk-e137-painted-in-place.test.js, where the rail has a
// laid-out page: closing the Notebook (BS-15's test) and a page that opens
// with it closed (Q147's), through a change of window. desk-frame's
// standDown() still takes the property off with the rest.
test("standDown still takes the undo bar's center off with the page's other stamps", () => {
  const frame = readFileSync(new URL("../src/scripts/desk-frame.js", import.meta.url), "utf8");
  assert.match(frame, /DESK_PROPS = \[[^\]]*"--desk-bar-center"/);
});
