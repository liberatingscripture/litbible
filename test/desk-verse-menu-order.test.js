// The verse menu and the selection panel, built from one list
// (src/lib/verse-actions.mjs; SITE-FEATHERBOA.md, "Beside scripture"):
// Highlight, Note, Bookmark, and Copy across the top, each an icon and a word,
// then the rows Add to sheet…, Add to collection…, Share… (Share text…, Share
// image…, and Print), and Show in Notebook last (BS-01, BS-07, BS-08); the
// selection panel the same, under the same names, in the same order (BS-09).
// This replaces E112's order of the "My Notebook" rows (BS-11). Over the real
// chapter-tools.js and desk/actions.js, opened as a reader opens them, with a
// notebook that holds nothing. Compare keys and words, never two elements.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";
import { ROW_ACTIONS, SHARE_ITEMS, TOP_ACTIONS } from "../src/lib/verse-actions.mjs";
import { prepareStudyParagraph } from "../src/lib/chapter-html.ts";
import { pageAnchorText } from "../src/lib/desk-anchor-dom.mjs";

globalThis.Highlight = class Highlight {};
CSS.highlights = new Map();
// A share sheet, so Share… holds Share text… as it does on a phone or in Chrome.
Object.defineProperty(window.navigator, "share", { configurable: true, value: async () => {} });

const menu = await import("./helpers/verse-menu.mjs");
const { act, flyoutWords, openVerse, press, row, rowKeys, selectVerses, topKeys, topWords } = menu;

const ctx = () => ({ client: "web/test", contentVersion: "v1" });

/** A notebook with nothing in it; every read answers at once. */
function emptyStore() {
  return {
    byChapter: async () => [],
    byKind: async () => [],
    all: async () => [],
    get: async () => null,
    change: async () => null,
    save: async () => {},
    remove: async () => null,
    lastEntry: () => null,
    subscribe: () => () => {},
    onEntry: () => () => {},
  };
}

// initActions adds a document listener, so it runs once for the file, on the
// page's own chapter (Print reads which that is as it starts). What the
// scenarios vary (whether Print can print) is read at each opening.
let printOn = true;
const shown = [];
// Study runs only with its preview on; without it a finger gets the flat
// five instead (test/verse-sheet.test.js).
document.documentElement.dataset.desk = "on";
menu.chapterPage();
const { initActions } = await import("../src/scripts/desk/actions.js");
initActions({
  store: emptyStore(),
  ctx,
  showVerse: (verse, at) => shown.push({ verse, ...at }),
  printPart: { can: () => printOn, printVerses: () => {}, printSelection: () => {} },
});

beforeEach(() => {
  menu.chapterPage();
  printOn = true;
  shown.length = 0;
});

const TOP = TOP_ACTIONS.map((a) => a.key);
const ROWS = ROW_ACTIONS.map((a) => a.key);
const shareItems = (...keys) => SHARE_ITEMS.filter((i) => keys.includes(i.key)).map((i) => i.label);

/** Each row's words, as a reader sees them: a flyout's trigger, else its button. */
function rowWords(panel) {
  return rowKeys(panel).map((key) => {
    const slot = row(panel, key);
    return (slot.querySelector(".lit-flyout__trigger") ?? slot).textContent.trim();
  });
}

/** What a panel shows, for comparing two of them. */
const layout = (panel) => ({
  top: topWords(panel),
  rows: rowWords(panel),
  share: flyoutWords(row(panel, "share")).items,
});

test("BS-01, BS-07, BS-08: the verse menu is the list: four across the top, each an icon and a word, then the four rows, Show in Notebook last", async () => {
  const panel = await openVerse(16);
  assert.ok(panel, "the menu opened");
  assert.equal(panel.querySelector(".lit-panel__heading").textContent, "John 3:16 (LIT)");
  assert.equal(panel.querySelector(".lit-panel__hint").textContent, "Click another verse number to select a range.");
  assert.equal(panel.querySelector(".lit-panel__close").classList.contains("kit-icon"), true, "the kit's × closes it");

  assert.deepEqual(topKeys(panel), TOP);
  assert.deepEqual(topWords(panel), TOP_ACTIONS.map((a) => a.label));
  for (const key of TOP) assert.ok(act(panel, key).querySelector("svg"), `${key} has its icon`);
  // A press shows choices beneath, all but Note, which opens the editor.
  for (const key of ["highlight", "bookmark", "copy"]) assert.equal(act(panel, key).getAttribute("aria-expanded"), "false", key);
  assert.equal(act(panel, "note").getAttribute("aria-haspopup"), "dialog");
  assert.equal(act(panel, "note").hasAttribute("aria-expanded"), false);

  assert.deepEqual(rowKeys(panel), ROWS);
  assert.deepEqual(rowWords(panel), ROW_ACTIONS.map((a) => a.label));
  assert.deepEqual(flyoutWords(row(panel, "share")).items, shareItems("text", "image", "print"));
});

test("where the page can't print, Share… holds Share text… and Share image…, and nothing else moves", async () => {
  printOn = false;
  const panel = await openVerse(16);
  assert.deepEqual(topKeys(panel), TOP);
  assert.deepEqual(rowKeys(panel), ROWS);
  assert.deepEqual(flyoutWords(row(panel, "share")).items, shareItems("text", "image"));
});

test("BS-09: the selection panel has the same actions under the same names, in the same order, and no ×", async () => {
  const verse = await openVerse(16);
  const want = layout(verse);
  menu.closePanel();
  const panel = await selectVerses(16);
  assert.ok(panel, "the selection panel opened");
  assert.deepEqual(topKeys(panel), TOP);
  assert.deepEqual(layout(panel), want);
  assert.equal(panel.querySelector(".lit-panel__close"), null, "it closes with the selection");
});

test("BS-08: Show in Notebook opens This verse at the menu's first verse, and closes the menu", async () => {
  const panel = await openVerse(16, 18);
  assert.equal(panel.querySelector(".lit-panel__heading").textContent, "John 3:16–18 (LIT)");
  row(panel, "notebook").querySelector("button").click();
  assert.deepEqual(shown, [{ verse: 16, book: "john", chapter: 3 }]);
  assert.equal(menu.currentPanel() === null, true);
});

test("BS-20, WB-14: on a chapter the page has read on into, Show in Notebook names that chapter, and Print stays with the page's own", async () => {
  const article = document.createElement("article");
  article.className = "read-on__chapter";
  article.innerHTML = `<div class="chapter-paragraphs"><p><span data-verse="7"><sup class="vn" id="john-4-v7">7</sup>A woman of Samaria came to draw water.</span></p></div>`;
  document.querySelector("main").append(article);
  menu.tools.attachChapter(article.firstElementChild, { book: "john", chapter: 4, label: "John 4" });
  press(document.querySelector("#john-4-v7"));
  await settle(20);
  const panel = menu.currentPanel()?.el;
  assert.equal(panel?.querySelector(".lit-panel__heading").textContent, "John 4:7 (LIT)");
  assert.equal(rowKeys(panel).at(-1), "notebook");
  assert.deepEqual(flyoutWords(row(panel, "share")).items, shareItems("text", "image"));
  row(panel, "notebook").querySelector("button").click();
  assert.deepEqual(shown, [{ verse: 7, book: "john", chapter: 4 }]);
});

/** /desk's LIT pane, as lit-pane.js hands it to chapter-tools.js: John 3 under the pane's ids. */
function litPane() {
  const seen = new Set();
  const state = { currentVerse: null };
  const body = menu.john3.paragraphs
    .map((p) => `<div class="p">${prepareStudyParagraph(p, "john", 3, seen, state)}</div>`)
    .join("")
    .replace(/id="v(\d+)"/g, 'id="p1-john-3-v$1"');
  const text = document.createElement("div");
  text.className = "desk-lit__text";
  text.innerHTML = `<section class="desk-lit__chapter" data-key="john-3"><div class="chapter-paragraphs">${body}</div></section>`;
  document.body.append(text);
  const box = text.querySelector(".chapter-paragraphs");
  const tools = menu.tools.attachVerseTools({
    name: "desk",
    container: text,
    chapterOf: () => "john-3",
    spans: (_key, verse) => [...box.querySelectorAll(`[data-verse="${verse}"]`)],
    ref: (_key, start, end) => `John 3:${start}${end > start ? `–${end}` : ""}`,
    url: (_key, start, end) => `http://localhost/john-3#v${start}${end > start ? `-${end}` : ""}`,
    partUrl: (_key, id) => `http://localhost/john-3#${id}`,
    scope: async () => null,
    detail: () => ({ book: "john", chapter: 3, paneId: "p1", textFor: () => pageAnchorText(box.children) }),
  });
  return () => {
    tools.destroy();
    text.remove();
  };
}

test("/desk's LIT pane: the same four across the top and Share…, Add to sheet… and Add to collection…, and no Print or Show in Notebook", async () => {
  const done = litPane();
  try {
    press(document.querySelector("#p1-john-3-v16"));
    await settle(20);
    const panel = menu.currentPanel()?.el;
    assert.ok(panel, "the pane's menu opened");
    assert.deepEqual(topKeys(panel), TOP);
    assert.deepEqual(rowKeys(panel), ["sheet", "collection", "share"]);
    assert.deepEqual(flyoutWords(row(panel, "share")).items, shareItems("text", "image"));
  } finally {
    done();
  }
});

test("a finger's chips: the same four, tinted; Share text… and Share image… flat in Share's row, Print's three under “Print,” then Show in Notebook", async () => {
  const panel = await openVerse(16, 16, { pointerType: "touch" });
  assert.equal(panel.classList.contains("lit-panel--chips"), true);
  assert.deepEqual(topKeys(panel), TOP);
  for (const key of TOP) assert.equal(act(panel, key).classList.contains("kit-btn--tinted"), true, key);
  assert.deepEqual(rowKeys(panel), ROWS);
  const share = row(panel, "share");
  assert.equal(share.querySelector(".lit-flyout__menu"), null, "no flyout");
  assert.deepEqual(
    [...share.querySelectorAll("button")].map((b) => b.textContent.trim()),
    ["Share text…", "Share image…", "This verse", "This verse with my notes", "This verse with room to write"],
  );
  assert.equal(share.querySelector(".lit-panel__subheading")?.textContent, "Print");
});
