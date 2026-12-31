// E314 (BVJ, 2026-12-09: "when a heading or text member is added at the end,
// only the pane has to scroll to bring it into view, not the whole screen"):
// a collection's pane is told where the window's usable foot is, as its
// scroll padding, before anything is revealed in it, so the browser scrolls
// the pane and not the page. happy-dom lays nothing out, so the boxes are
// given; what the browser then does was checked in headless Chrome.

import { test } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";

const { keepToWindow, revealRow } = await import("../src/scripts/desk/collections/reveal-row.js");

/** A pane that scrolls, its foot `below` px under the window's, holding a row. */
function paneWith(below) {
  const pane = document.createElement("div");
  pane.style.overflowY = "auto";
  pane.getBoundingClientRect = () => ({ top: 100, bottom: window.innerHeight + below, left: 0, right: 600, width: 600, height: window.innerHeight + below - 100 });
  const row = document.createElement("div");
  pane.append(row);
  document.body.append(pane);
  return { pane, row };
}

test("the pane's padding reaches the window's foot, and the undo bar's room while it is up", () => {
  const { pane, row } = paneWith(80);
  try {
    keepToWindow(row);
    assert.equal(pane.style.scrollPaddingBottom, "96px", "the 80px under the window and 16 more");
    document.documentElement.style.scrollPaddingBottom = "84px";
    keepToWindow(row);
    assert.equal(pane.style.scrollPaddingBottom, "164px", "the 80px and the bar's 84");
  } finally {
    document.documentElement.style.removeProperty("scroll-padding-bottom");
    pane.remove();
  }
});

test("a pane ending well above the window's foot keeps its own padding", () => {
  const { pane, row } = paneWith(-200);
  try {
    pane.style.scrollPaddingBottom = "40px";
    keepToWindow(row);
    assert.equal(pane.style.scrollPaddingBottom, "", "nothing of its own set");
  } finally {
    pane.remove();
  }
});

test("revealRow pads the pane first, then asks for the nearest edge; with no pane it only asks", () => {
  const { pane, row } = paneWith(80);
  const asked = [];
  const real = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (how) {
    asked.push([this === row, pane.style.scrollPaddingBottom, how?.block]);
  };
  try {
    revealRow(row);
    assert.deepEqual(asked, [[true, "96px", "nearest"]]);
    const loose = document.createElement("div");
    document.body.append(loose);
    asked.length = 0;
    revealRow(loose);
    assert.deepEqual(asked, [[false, "96px", "nearest"]], "asked, with nothing padded");
    loose.remove();
    revealRow(null);
  } finally {
    Element.prototype.scrollIntoView = real;
    pane.remove();
  }
});
