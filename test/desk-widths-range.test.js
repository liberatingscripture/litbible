// The text's line keeps to 45 to 75 characters a line in the reader's face
// (Featherboa, "Sizes, space, and the measure"; SZ-17, DI-24), driven in a
// browser DOM: what the line says it is to a screen reader, where its menu's
// steps stop, and how far an arrow key moves it. Until the reader drags, the
// line starts from the column the chapter opens at, Featherboa's three
// columns' text (660px held to 45 to 75 of the face's characters), as the
// page measures it. The rules themselves (measureRange and the drags) are
// test/desk-margin.test.js's; the pre-paint script's hold on a kept measure is
// test/desk-prepaint.test.js's.

import { test } from "node:test";
import assert from "node:assert/strict";
import { window } from "./helpers/browser-env.mjs";

const { createWidths } = await import("../src/scripts/desk/widths.js");
const { lineLimit } = await import("../src/scripts/desk/line-menu.js");
const { CH, CHAR, FIRST_PAINT, measureChars, openingColumn } = await import("../src/lib/desk-margin.mjs");

// The page: a 1800px window, the column from x 300, the Notebook from x 1400.
// happy-dom lays nothing out, so one --ch is widths.js's fallback, 10px.
document.body.innerHTML = `
  <main id="main">
    <div class="scripture-main" style="padding-left: 16px; padding-right: 16px"><p>In the beginning</p></div>
  </main>
  <div class="desk-panel" id="panel"></div>`;
const root = document.documentElement;
Object.defineProperty(root, "clientWidth", { configurable: true, get: () => 1800 });
const column = document.querySelector(".scripture-main");
const panel = document.getElementById("panel");
const box = (left, top, width, height) => () => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });
panel.getBoundingClientRect = box(1400, 100, 384, 800);

// The column a chapter opens at in each face, at the Medium text size: its
// text's measure in --ch (openingColumn's width over the face's --ch), drawn
// at happy-dom's 10px --ch with the column's 32px of padding.
const PX = FIRST_PAINT.body * 16;
const openingMeasure = (name) => openingColumn({ viewport: 1800, char: CHAR[name] * PX }).width / (CH[name] * PX);
const opening = (name) => box(300, 100, openingMeasure(name) * 10 + 32, 1900);
column.getBoundingClientRect = opening("");

const widths = createWidths({ column, panel, onChange: () => {} });
const text = document.querySelector(".desk-gutter--text");
const book = document.querySelector(".desk-gutter--book");
const place = () => widths.placeHandles({ top: 100, height: 1900, column: column.getBoundingClientRect(), panelLeft: 1400 });

function face(name) {
  sessionStorage.clear();
  if (name) root.setAttribute("data-font", name);
  else root.removeAttribute("data-font");
  column.getBoundingClientRect = opening(name);
  place();
}
const values = (line) => ["aria-valuemin", "aria-valuenow", "aria-valuemax"].map((a) => line.getAttribute(a));
const key = (line, k) => line.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const kept = () => sessionStorage.getItem("lit-desk-measure");

test("the text's line reads in the face's characters, from 45 to 75, at the column a chapter opens with", () => {
  // 660px is 74.5 of Source Sans 3's characters at Medium, and 70 of Atkinson's.
  face("");
  assert.deepEqual(values(text), ["45", "74", "75"]);
  assert.equal(text.getAttribute("aria-valuetext"), "Text 74 characters wide");

  face("atkinson");
  assert.deepEqual(values(text), ["45", "70", "75"]);
  assert.equal(text.getAttribute("aria-valuetext"), "Text 70 characters wide");

  // OpenDyslexic's 45 characters are wider than 660px, so it opens at its narrowest.
  face("dyslexic");
  assert.deepEqual(values(text), ["45", "45", "75"]);
  assert.equal(text.getAttribute("aria-valuetext"), "Text 45 characters wide");
  assert.equal(lineLimit({ now: 45, min: 45, max: 75 }), "min", "Narrower text is unavailable there");
  face("");
});

test("an arrow key moves the text a character of the face from where it opens, and stops at the range's ends", () => {
  face("");
  key(text, "ArrowRight");
  // The opening 62.4 is 74.47 characters, said as 74: a step lands on whole characters, so the
  // spoken count falls by exactly one (73, 61.2), never twice 74 (CPA fix 2).
  assert.equal(kept(), "61.2", "73 characters: 0.84 of a --ch in Source Sans 3 below 74, not below 74.47");
  assert.equal(Math.round(measureChars(Number(kept()))), Math.round(measureChars(openingMeasure(""))) - 1);
  face("");
  key(text, "ArrowLeft");
  assert.equal(kept(), "62.8", "no wider than 75 characters, the range's end");

  // From its opening 45 characters, 66.3 to a tenth.
  face("dyslexic");
  key(text, "ArrowLeft");
  assert.equal(kept(), "67.7", "46 characters, 1.4 of a --ch above its 45");
  face("dyslexic");
  key(text, "ArrowRight");
  assert.equal(kept(), "66.3", "no narrower than its 45 characters");

  face("atkinson");
  key(text, "End");
  assert.equal(kept(), "30.8", "End narrows it as far as it goes: 45 characters");
  face("atkinson");
  key(text, "Home");
  assert.equal(kept(), "51.3", "Home widens it to 75");
  face("");
});

test("a measure kept in another face is read, and placed, as this face's nearest", () => {
  face("");
  sessionStorage.setItem("lit-desk-measure", "60");
  sessionStorage.setItem("lit-desk-width", "384");
  root.setAttribute("data-font", "atkinson");
  place();
  assert.equal(widths.layout().measure, 51.3);
  assert.deepEqual(values(text), ["45", "75", "75"]);
  assert.equal(sessionStorage.getItem("lit-desk-measure"), "60", "what the reader kept is left alone");
  root.removeAttribute("data-font");
  place();
  assert.equal(widths.layout().measure, 60, "and comes back in its own face");
  face("");
});

test("the Notebook's line counts its pixels, and can give the text only what the range lets it take", () => {
  face("");
  // 384px now; at the text's narrowest it would have (62.4 - 37.8) x 10 more.
  assert.deepEqual(values(book), ["280", "384", "630"]);
  face("dyslexic");
  assert.deepEqual(values(book), ["280", "384", "384"], "OpenDyslexic's text opens at its narrowest");
  face("");
});
