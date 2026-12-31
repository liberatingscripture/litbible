// test/print-head.test.js
//
// src/lib/print-head.mjs and the paper's rules (Featherboa's Phase 8,
// SITE-FEATHERBOA.md, "Off the screen"): the running head and footer's words,
// the page numbers by the Sheets' rule, the credit line unchanged, and
// print.css's faces. The layout itself is checked in real PDFs, which no
// unit test can draw.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { LIT_CREDIT_LINE } from "../src/lib/lit-credit.mjs";
import {
  PRINT_TRANSLATION_NAME,
  cssString,
  printLearnCss,
  printPageCss,
  printPageCssFor,
  printPassage,
} from "../src/lib/print-head.mjs";

const css = readFileSync(new URL("../src/styles/print.css", import.meta.url), "utf8");

test("the head names the passage", () => {
  assert.equal(printPassage("john", 1), "John 1");
  assert.equal(printPassage("1corinthians", 13), "1 Corinthians 13");
  assert.equal(printPassage("john", "intro"), "John Introduction");
  assert.equal(PRINT_TRANSLATION_NAME, "Liberation and Inclusion Translation");
});

test("a CSS string is escaped", () => {
  assert.equal(cssString('a"b\\c'), '"a\\"b\\\\c"');
});

test("the rules carry the passage, the name, the address, and the credit line unchanged", () => {
  const rules = printPageCss({ passage: "John 1", address: "https://litbible.net/john-1/" });
  assert.ok(rules.includes('@top-left { content: "John 1"; }'));
  assert.ok(rules.includes(`content: "${PRINT_TRANSLATION_NAME}"`));
  assert.ok(rules.includes('"litbible.net/john-1"'));
  assert.ok(rules.includes(cssString(LIT_CREDIT_LINE)));
});

test("page numbers follow the Sheets' rule: page 1's centered at the foot, then the top right", () => {
  const rules = printPageCss({ passage: "John 1", address: "litbible.net/john-1" });
  const [every, first] = rules.split("@page :first");
  assert.match(every, /@top-right \{ content: counter\(page\); \}/);
  assert.doesNotMatch(every, /@bottom-center \{ content: counter\(page\)/);
  assert.match(first, /@top-right \{ content: none; \}/);
  assert.match(first, /@bottom-center \{ content: counter\(page\) "\\A "/);
});

test("another chapter of the book gets its own head and address", () => {
  const rules = printPageCssFor("john", 4);
  assert.ok(rules.includes('"John 4"'));
  assert.ok(rules.includes('"litbible.net/john-4"'));
  assert.ok(!rules.includes("john-1"));
});

test("a Learn page's head is its title alone, over the same foot and page numbers", () => {
  const rules = printLearnCss({ title: "Glossary", address: "https://litbible.net/glossary/" });
  assert.ok(rules.includes('@top-left { content: "Glossary"; }'));
  assert.ok(!rules.includes("@top-center"), "no translation's name beside a long title");
  assert.ok(rules.includes('"litbible.net/glossary"'));
  assert.ok(rules.includes(cssString(LIT_CREDIT_LINE)));
  assert.match(rules, /@page :first \{ @top-right \{ content: none; \}/);
});

test("the glossary and every article print with their head and foot", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../src/pages/glossary.astro"), /printHead="Glossary"/);
  assert.match(read("../src/pages/articles/[...slug].astro"), /printHead=\{data\.title\}/);
  assert.match(read("../src/layouts/Layout.astro"), /id="print-page" media="print" set:html=\{printLearnCss\(/);
});

test("print.css prints in the screen's faces: no serif, no Crimson, no Georgia", () => {
  const paper = css.slice(css.indexOf("@media print"));
  assert.doesNotMatch(css, /Crimson|Georgia|Times/);
  assert.match(paper, /html:not\(\[data-font\]\) body \*\s*\{\s*font-family: var\(--font-text\) !important;/);
  assert.match(paper, /:is\(h1, h2, h3, \.chapter-title\)\s*\{\s*font-family: var\(--font-display\) !important;/);
});

test("the numeral is Fraunces at softness 100, and the notes are two columns", () => {
  assert.match(css, /\.chapter-paragraphs\[data-print-number\]::before\s*\{\s*content: attr\(data-print-number\);\s*float: left;/);
  assert.match(css, /font-variation-settings: var\(--fraunces-numeral\)/);
  assert.match(css, /\.footnotes\s*\{\s*columns: 2;/);
});

test("the end notice stays for a browser that can't draw page margins", () => {
  assert.match(css, /\.print-credit\[hidden\]\s*\{\s*display: block !important;/);
});

test("no script rebuilds the page into sheets before a print", () => {
  const pkg = readFileSync(new URL("../package.json", import.meta.url), "utf8");
  assert.doesNotMatch(pkg, /pagedjs/i);
});
