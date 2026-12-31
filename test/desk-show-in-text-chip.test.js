// Study's "Show in the text" on a chapter the page has read on into lights its
// verses itself and leaves the address alone (desk/shell.js, goToVerse; the
// fourth of Checkpoint A's read-on fixes). It says so with `lit:verse-range`,
// and chapter-tools.js, whose chip clears a link's verses, shows that chip
// for these too: one chip at a time, named for the verses lit, and pressing it
// puts the light out without touching an address that never named them.
//
// One page for the whole file: chapter-tools.js starts on the page's chapter
// as it loads, and listens to the address from then on.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resetDom } from "./helpers/browser-env.mjs";
import { prepareStudyParagraph } from "../src/lib/chapter-html.ts";

const john3 = JSON.parse(readFileSync(new URL("../src/data/chapters/john-3.json", import.meta.url), "utf8"));

resetDom("http://localhost/john-3/");
CSS.highlights = new Map();
globalThis.Highlight = class Highlight {
  constructor(...ranges) {
    this.ranges = ranges;
  }
};
const seen = new Set();
const state = { currentVerse: null };
document.body.innerHTML = `
  <main id="main"><div class="scripture-main">
    <h1 id="chapter-title">John 3</h1>
    <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
      <div class="chapter-paragraphs">${john3.paragraphs.map((p) => `<div class="p">${prepareStudyParagraph(p, "john", 3, seen, state)}</div>`).join("")}</div>
    </article>
  </div></main>`;
await import("../src/scripts/chapter-tools.js");

const chips = () => [...document.querySelectorAll(".lit-clear-chip")];
const studyLights = (label) => {
  CSS.highlights.set("lit-verse-range", new Highlight());
  document.dispatchEvent(new CustomEvent("lit:verse-range", { detail: { label } }));
};

test("nothing lit, no chip: the event alone shows none", () => {
  document.dispatchEvent(new CustomEvent("lit:verse-range", { detail: { label: "John 4:15–16" } }));
  assert.equal(chips().length, 0);
});

test("Study's verses get the chip, named for them, and pressing it puts the light out and leaves the address", () => {
  const before = window.location.href;
  studyLights("John 4:15–16");
  assert.equal(chips().length, 1);
  assert.equal(chips()[0].textContent, "John 4:15–16 ✕");
  assert.equal(chips()[0].getAttribute("aria-label"), "Clear highlight for John 4:15–16");

  chips()[0].click();
  assert.equal(CSS.highlights.has("lit-verse-range"), false, "the light is out");
  assert.equal(chips().length, 0);
  assert.equal(window.location.href, before);
});

test("after a link's verses, Study's take the one chip; the link's address stays, since its light is gone", () => {
  window.location.hash = "#v16";
  window.dispatchEvent(new HashChangeEvent("hashchange"));
  assert.equal(chips().length, 1);
  assert.equal(chips()[0].textContent, "John 3:16 ✕", "the link's own chip");

  studyLights("John 4:2");
  assert.equal(chips().length, 1, "one chip, never two");
  assert.equal(chips()[0].textContent, "John 4:2 ✕");

  chips()[0].click();
  assert.equal(CSS.highlights.has("lit-verse-range"), false);
  assert.equal(window.location.hash, "#v16", "the chip took no address it didn't light");
});

test("a label that isn't words gives the plain chip", () => {
  CSS.highlights.set("lit-verse-range", new Highlight());
  document.dispatchEvent(new CustomEvent("lit:verse-range", { detail: { label: 42 } }));
  assert.equal(chips().length, 1);
  assert.equal(chips()[0].textContent, "✕");
  assert.equal(chips()[0].getAttribute("aria-label"), "Clear highlight");
  chips()[0].click();
  assert.equal(chips().length, 0);
});
