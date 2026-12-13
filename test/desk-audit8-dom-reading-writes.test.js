// NB8-2 driven: a bookmark, highlight or pin that fails to save says so in the
// undo bar's notice instead of failing silently, and a failed bookmark press
// leaves the verse menu open and the button usable again. The verse menu is
// the real one (chapter-tools.js), pressed as a reader presses it: Bookmark
// and Highlight across its top (SITE-FEATHERBOA.md, "Beside scripture").

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import { prepareStudyParagraph } from "../src/lib/chapter-html.ts";

// The CSS Custom Highlight API, which the desk needs before it offers Highlight.
CSS.highlights = new Map();
globalThis.Highlight = class Highlight {};

const john3 = JSON.parse(readFileSync(new URL("../src/data/chapters/john-3.json", import.meta.url), "utf8"));
const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const menu = await import("./helpers/verse-menu.mjs");

/** John 3 as Chapter View renders it, footnotes list included. */
function chapterPage() {
  const seen = new Set();
  const state = { currentVerse: null };
  const body = john3.paragraphs.map((p) => `<div class="p">${prepareStudyParagraph(p, "john", 3, seen, state)}</div>`).join("");
  const notes = john3.footnotes
    .map((f) => `<li id="${f.id}"><span class="fn-body">${f.html}</span> <a class="footnote-backlink" href="#${f.refId}">${f.label}</a></li>`)
    .join("");
  document.body.innerHTML = `
    <main><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
      <h1 id="chapter-title">John 3</h1>
      <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
        <div class="chapter-paragraphs">${body}</div>
        <section class="footnotes-wrap"><ol class="footnotes">${notes}</ol></section>
      </article>
    </div></div></main>`;
}

/** An empty page of John 3 with its verse menu; the undo bar, built once per process, is kept and cleared. */
function fresh() {
  const bar = document.querySelector(".desk-undo");
  resetDom();
  chapterPage();
  menu.tools.attachChapter(document.querySelector(".chapter-paragraphs"), { book: "john", chapter: 3, label: "John 3" });
  if (bar) {
    bar.querySelector(".desk-undo__text").textContent = "";
    bar.querySelector(".desk-undo__bar").hidden = true;
    document.body.append(bar);
  }
}

/** A notebook whose writes all fail. */
function failingStore() {
  const fail = async () => {
    throw new Error("quota");
  };
  return {
    byChapter: async () => [],
    byKind: async () => [],
    all: async () => [],
    get: async () => null,
    change: fail,
    save: fail,
    remove: fail,
    lastEntry: () => null,
    subscribe: () => () => {},
    onEntry: () => () => {},
  };
}

const barText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const barShown = () => document.querySelector(".desk-undo__bar")?.hidden === false;

// Study's part of the verse menu, over a notebook whose writes fail; once for
// the file, on the page's own chapter, as the shell starts it.
fresh();
const { initActions } = await import("../src/scripts/desk/actions.js");
initActions({ store: failingStore(), ctx });

test("NB8-2: a bookmark that can't be saved shows the notice, keeps the menu open and frees the button", async () => {
  fresh();
  const panel = await menu.openVerse(16);
  const bookmark = menu.act(panel, "bookmark");
  assert.equal(bookmark.hidden, false, "the menu offers Bookmark");
  // The verse holds none, so the press offers a name, and Add bookmark adds it (E324).
  bookmark.click();
  await settle(20);
  const add = [...panel.querySelectorAll(".lit-panel__choices button")].find((b) => b.textContent.trim() === "Add bookmark");
  assert.ok(add, "Add bookmark is offered");
  add.click();
  await settle(20);
  assert.match(barText(), /couldn’t be saved in this browser, so nothing changed/);
  assert.ok(barShown(), "the bar is showing");
  assert.equal(panel.isConnected, true, "the menu stays open");
  assert.equal(add.hasAttribute("aria-disabled"), false, "the button can be pressed again");
});

test("NB8-2: a highlight that can't be saved shows the notice", async () => {
  fresh();
  const panel = await menu.openVerse(16);
  const highlight = menu.act(panel, "highlight");
  assert.equal(highlight.hidden, false, "the menu offers Highlight");
  highlight.click();
  await settle(20);
  assert.match(barText(), /highlight couldn’t be saved in this browser, so nothing changed/);
  assert.equal(panel.isConnected, true, "the menu stays open, so it can be pressed again");
});

test("NB8-2: a footnote that can't be saved says so in its Save window and frees both buttons (E324's part C)", async () => {
  fresh();
  const { initPins } = await import("../src/scripts/desk/pins.js");
  assert.ok(initPins({ store: failingStore(), ctx }));
  await settle(20);
  const pin = document.querySelector("button[data-desk-pin]");
  assert.ok(pin, "a footnote has its Save button");
  pin.click();
  await settle(20);
  assert.equal(pin.hasAttribute("aria-disabled"), false, "the footnote's button is free again");
  const form = document.querySelector(".desk-saved-form");
  assert.ok(form, "the press opens the footnote's Save window");
  const save = form.querySelector(".desk-editor__save");
  save.click();
  await settle(20);
  assert.match(form.querySelector(".desk-editor__error").textContent, /^That couldn’t be saved in this browser, so nothing changed/);
  assert.equal(save.hasAttribute("aria-disabled"), false, "Save is free again");
  form.querySelector(".desk-editor__cancel").click();
  // Cancel gives focus back to the footnote's button, whose tooltip shows on
  // focus and checks every 400ms that its control is still there; blurring it
  // hides the tip and ends that check, so the file can exit.
  assert.equal(document.activeElement === pin, true, "focus goes back to the footnote's button");
  pin.blur();
});
