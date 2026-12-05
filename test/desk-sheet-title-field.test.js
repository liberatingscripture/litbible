// test/desk-sheet-title-field.test.js
//
// A sheet's title on its page (src/scripts/desk/sheets/title-field.js; SH-01,
// SH-04): a field as tall as its words, which hold one line. How tall it is is
// layout, which the browser DOM here doesn't do, so the stylesheet's rule is
// read and the browsers that need `fit` are played.

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { resetDom, window } from "./helpers/browser-env.mjs";

const { oneLine, titleField } = await import("../src/scripts/desk/sheets/title-field.js");

const real = { exec: document.execCommand, css: globalThis.CSS, observer: globalThis.ResizeObserver };
beforeEach(() => resetDom("http://localhost/study/"));
afterEach(() => {
  document.execCommand = real.exec;
  globalThis.CSS = real.css;
  globalThis.ResizeObserver = real.observer;
});

/** Put a field in the page, as the editor does. */
function shown(options) {
  const field = titleField(options);
  document.body.replaceChildren(field);
  return field;
}

/** A `beforeinput` of one kind; whether the field refused it. */
function refuses(field, inputType) {
  const e = new window.Event("beforeinput", { bubbles: true, cancelable: true });
  e.inputType = inputType;
  field.dispatchEvent(e);
  return e.defaultPrevented;
}

function paste(field, words) {
  const e = new window.Event("paste", { bubbles: true, cancelable: true });
  e.clipboardData = { getData: (type) => (type === "text/plain" ? words : "") };
  field.dispatchEvent(e);
  return e.defaultPrevented;
}

const type = (field, words) => {
  field.value = words;
  field.dispatchEvent(new window.Event("input", { bubbles: true }));
};

test("lines as one: the breaks between them are a space, and those at the ends go", () => {
  assert.equal(oneLine("Advent 2\r\nComfort, comfort"), "Advent 2 Comfort, comfort");
  assert.equal(oneLine("Advent 2  \n\n  Comfort"), "Advent 2 Comfort");
  assert.equal(oneLine("\nAdvent 2\n"), "Advent 2");
  assert.equal(oneLine("Advent 2 "), "Advent 2 ", "a space being typed stays");
  assert.equal(oneLine(null), "");
});

test("Enter makes no new line, and every other key is the browser's", () => {
  const field = shown();
  assert.equal(field.tagName, "TEXTAREA");
  assert.equal(Number(field.rows), 1);
  assert.ok(refuses(field, "insertLineBreak"), "Enter");
  assert.ok(refuses(field, "insertParagraph"), "Enter, in a browser that calls it a paragraph");
  for (const kind of ["insertText", "insertCompositionText", "deleteContentBackward", "historyUndo", "insertFromPaste"]) assert.equal(refuses(field, kind), false, kind);
});

test("lines pasted go in as one, through the browser's editing; a paste of one line is the browser's own", () => {
  const field = shown();
  const commands = [];
  document.execCommand = (...args) => commands.push([...args, field.selectionStart, field.selectionEnd]);
  field.value = "A study of John";
  field.setSelectionRange(2, 7);
  assert.ok(paste(field, "Advent 2\nComfort, comfort\n"));
  assert.deepEqual(commands, [["insertText", false, "Advent 2 Comfort, comfort", 2, 7]], "in place of the words chosen");
  assert.equal(paste(field, "Advent 2"), false);
  assert.equal(commands.length, 1);
});

test("lines that come another way are one before the editor saves them, and the caret keeps its place", () => {
  const field = shown();
  const saved = [];
  field.addEventListener("input", () => saved.push(field.value)); // as the editor's, after the field's own
  field.value = "Advent 2\nComfort, comfort";
  field.setSelectionRange(16, 16); // after the first "Comfort"
  field.dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.deepEqual(saved, ["Advent 2 Comfort, comfort"]);
  assert.equal(field.selectionStart, 16);
});

test("the page hears a line more or less, and nothing else", () => {
  let seen = null;
  globalThis.ResizeObserver = class {
    constructor(fn) {
      seen = fn;
    }
    observe() {}
  };
  let heard = 0;
  const field = shown({ onHeight: () => heard++ });
  const tall = (px) => {
    Object.defineProperty(field, "offsetHeight", { configurable: true, value: px });
    seen();
  };
  tall(0); // not drawn yet
  tall(37);
  assert.equal(heard, 0, "its first height is no change");
  tall(37); // a new width, the same lines
  assert.equal(heard, 0);
  tall(74);
  assert.equal(heard, 1, "a second line");
  tall(37);
  assert.equal(heard, 2, "and back");
});

test("where a browser can't size it by its words, it is set as tall as they are, only when that may have changed", () => {
  globalThis.CSS = { supports: () => false };
  const field = shown();
  const heights = [];
  let needs = 37;
  Object.defineProperty(field, "scrollHeight", { configurable: true, get: () => needs });
  Object.defineProperty(field, "clientHeight", { configurable: true, get: () => Number.parseFloat(field.style.height) || 37 });
  const style = field.style;
  Object.defineProperty(field, "style", { configurable: true, value: new Proxy(style, { set: (t, k, v) => (k === "height" && heights.push(v), (t[k] = v), true), get: (t, k) => t[k] }) });
  type(field, "Advent");
  assert.deepEqual(heights, [], "one line, as it stands");
  needs = 74;
  type(field, "Advent and Christmas study for the young adults");
  assert.deepEqual(heights, ["auto", "74px"]);
  type(field, "Advent and Christmas study for the young adults’");
  assert.equal(heights.length, 2, "a letter more on the same line sets nothing");
  needs = 37;
  type(field, "Advent");
  assert.deepEqual(heights.slice(2), ["auto", "37px"], "words taken out may need a line less");

  globalThis.CSS = { supports: () => true };
  const own = shown();
  Object.defineProperty(own, "scrollHeight", { configurable: true, value: 99 });
  type(own, "Advent and Christmas study for the young adults");
  assert.equal(own.style.height, "", "a browser that can is left to its stylesheet");
});

test("its stylesheet sizes it by its words, with no edge to drag and nothing to scroll", () => {
  const css = readFileSync(new URL("../src/styles/desk-sheet-page.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rule = /(?:^|\n)\.desk-sheet__page \.desk-sheet__title \{([^}]*)\}/.exec(css)?.[1] ?? "";
  for (const line of ["field-sizing: content;", "resize: none;", "overflow: hidden;"]) assert.ok(rule.includes(line), line);
});

test("the paper breaks a word the page breaks, so a title holding an address doesn't print the sheet smaller", () => {
  const css = readFileSync(new URL("../src/styles/sheet-copy.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rule = /(?:^|\n)\.sheet-copy__head \{([^}]*)\}/.exec(css)?.[1] ?? "";
  assert.ok(rule.includes("overflow-wrap: break-word;"));
});
