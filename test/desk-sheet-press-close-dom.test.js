// What a press does while a passage's blank menu or one of its floats (All
// blanks, Footnotes) is open on a sheet's page, driven in a browser DOM.
//
// - A press on a float's or the menu's own words keeps it open. The browser
//   focuses the nearest focusable box around what was pressed, and that was
//   the pane, outside the part, which closed it; each now takes focus itself.
// - A plain click on the passage's words while the menu is open only closes
//   it (BVJ, 2026-12-08); Shift and a click still extends.
// - Every other button keeps working while the menu is open: the press
//   closes the menu and does what it says (BVJ, 2026-12-08).
// - A click far from every word opens nothing.

import { test } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";
import { blankFromOffsets } from "../src/lib/desk-sheet-lit.mjs";
import { passageFromVerses } from "../src/lib/desk-sheet-passages.mjs";

// happy-dom's Range.intersectsNode answers false for a node that holds the
// range; the passage card needs the DOM standard's answer (as in
// desk-e85-dom-sheet-hints.test.js).
const index = (n) => [...n.parentNode.childNodes].indexOf(n);
function comparePoints(nodeA, offA, nodeB, offB) {
  if (nodeA === nodeB) return Math.sign(offA - offB);
  const pos = nodeA.compareDocumentPosition(nodeB);
  if (pos & 2) return -comparePoints(nodeB, offB, nodeA, offA);
  if (pos & 16) {
    let child = nodeB;
    while (child.parentNode !== nodeA) child = child.parentNode;
    if (index(child) < offA) return 1;
  }
  return -1;
}
window.Range.prototype.intersectsNode = function (node) {
  if (node.getRootNode() !== this.startContainer.getRootNode()) return false;
  const parent = node.parentNode;
  if (!parent) return true;
  const i = index(node);
  return comparePoints(parent, i, this.endContainer, this.endOffset) === -1 && comparePoints(parent, i + 1, this.startContainer, this.startOffset) === 1;
};

// happy-dom lays nothing out, so the passage's words are given a layout: one
// line 20px tall, each character 10px wide, counted through the words' text.
const CHAR = 10;
const WORDS = '[data-focus-key="passage-words"]';
function charsBefore(root, node, offset) {
  let n = 0;
  let found = false;
  (function walk(cur) {
    if (cur === node) {
      if (cur.nodeType === 3) n += offset;
      else for (let i = 0; i < offset; i++) n += cur.childNodes[i].textContent.length;
      found = true;
      return;
    }
    if (cur.nodeType === 3) {
      n += cur.data.length;
      return;
    }
    for (const c of cur.childNodes) {
      walk(c);
      if (found) return;
    }
  })(root);
  return found ? n : null;
}
const near = (node) => (node.nodeType === 3 ? node.parentElement : node)?.closest(WORDS) ?? null;
window.Range.prototype.getClientRects = function () {
  const root = near(this.startContainer);
  if (!root || near(this.endContainer) !== root) return [];
  const a = charsBefore(root, this.startContainer, this.startOffset);
  const b = charsBefore(root, this.endContainer, this.endOffset);
  if (a == null || b == null) return [];
  return [{ left: a * CHAR, right: b * CHAR, top: 0, bottom: 20, width: (b - a) * CHAR, height: 20 }];
};
window.Range.prototype.getBoundingClientRect = function () {
  return this.getClientRects()[0] ?? { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };
};

globalThis.fetch = window.fetch = async (url) => {
  if (!/\/romans-4\/?$/.test(String(url))) return new Response("", { status: 404 });
  return new Response(
    `<!doctype html><html data-content-version="v1"><body><article class="chapter"><div class="chapter-paragraphs">` +
      `<p><span data-verse="1"><sup class="vn" id="v1">1</sup> Abraham trusted God.<sup class="fn-ref"><a id="fnref-a" href="#fn-a">a</a></sup></span> ` +
      `<span data-verse="2"><sup class="vn" id="v2">2</sup> Whoever relies on God has confidence.</span></p>` +
      `</div></article>` +
      `<ol class="footnotes"><li id="fn-a"><span class="fn-body">A note on verse one. <a class="footnote-backlink" href="#fnref-a">a</a></span></li></ol>` +
      `</body></html>`,
    { status: 200, headers: { "content-type": "text/html" } },
  );
};

const { cardBody } = await import("../src/scripts/desk/sheets/part-cards.js");
const { loadChapterPage } = await import("../src/scripts/desk/chapter-page.js");
const { updateModule } = await import("../src/lib/desk-sheets.mjs");

const ctx = () => ({ now: new Date().toISOString(), client: "web/test", contentVersion: "v1" });
const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await tick(10);
  }
}

/** What a browser focuses on a press: the nearest focusable box around it, else nothing. */
function focusLikeABrowser(target) {
  for (let n = target.nodeType === 3 ? target.parentElement : target; n; n = n.parentElement) {
    const control = /^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(n.tagName) && !n.disabled;
    if (control || (n.tagName === "A" && n.hasAttribute("href")) || n.hasAttribute("tabindex")) {
      if (document.activeElement !== n) n.focus();
      return;
    }
  }
  document.activeElement?.blur?.();
}

/** A mouse press and release on `target` at (x, y), in the order a browser sends them. */
async function press(target, { x = 0, y = 0, shiftKey = false } = {}) {
  const opts = { bubbles: true, cancelable: true, composed: true, button: 0, clientX: x, clientY: y, shiftKey };
  target.dispatchEvent(new window.PointerEvent("pointerdown", opts));
  const down = new window.MouseEvent("mousedown", opts);
  target.dispatchEvent(down);
  if (!down.defaultPrevented) focusLikeABrowser(target);
  target.dispatchEvent(new window.PointerEvent("pointerup", opts));
  target.dispatchEvent(new window.MouseEvent("mouseup", opts));
  target.dispatchEvent(new window.MouseEvent("click", opts));
  await tick();
}

/**
 * A passage part over Romans 4:1–2 as the editor draws it (its card, the
 * controls line its floats hang from) in a pane that takes focus, as Study's
 * does, with something else in the pane to press.
 */
async function partWith(blanks) {
  const source = await loadChapterPage("romans", 4);
  const chapter = source.anchorText();
  const blankOn = (id, words) => {
    const start = chapter.text.indexOf(words);
    return blankFromOffsets(chapter, start, start + words.length, { id, hint: "none" });
  };
  const m = makeModule("passage", {
    ...passageFromVerses(chapter, { bookKey: "romans", chapter: 4 }, 1, 2, "v1"),
    blanks: blanks.map((w, i) => blankOn(`b${i}`, w)),
  });
  let sheet = createSheet({ title: "Study", modules: [m] }, ctx());
  let inst = null;
  const host = {
    idSuffix: "t",
    readOnly: () => false,
    sheet: () => sheet,
    opCtx: ctx,
    say: () => {},
    change: async (fn) => {
      sheet = fn(sheet);
      inst.update(sheet.modules[0]);
      return true;
    },
  };
  const pane = document.createElement("section");
  pane.tabIndex = -1;
  const card = document.createElement("div");
  card.className = "desk-sheet__module";
  const tools = document.createElement("div");
  tools.className = "desk-sheet__module-tools";
  card.append(tools);
  const elsewhere = document.createElement("p");
  elsewhere.textContent = "Another part of the pane.";
  pane.append(card, elsewhere);
  document.body.replaceChildren(pane);
  inst = cardBody(host, card, m);
  const words = () => card.querySelector(WORDS);
  await until(() => words()?.textContent.includes("Whoever"), 3000, "the passage's words");
  const menu = () => {
    const el = card.querySelector(".desk-sheet__blank-menu");
    return el && !el.hidden ? el : null;
  };
  // The menu's name: "Blank “Abraham”" for words, "Blank on “relies on”" for a blank.
  const title = () => menu()?.getAttribute("aria-label") ?? null;
  const toggle = (label) => [...tools.querySelectorAll(".desk-sheet__float-btn")].find((b) => b.textContent.startsWith(label));
  const float = (label) => document.getElementById(toggle(label).getAttribute("aria-controls"));
  /** A click on `word` in the passage, by the layout above. */
  const pressWord = (word, opts = {}) => {
    const at = words().textContent.indexOf(word);
    assert.ok(at >= 0, `“${word}” is in the passage`);
    const span = [...words().querySelectorAll("[data-verse]")].find((s) => s.textContent.includes(word));
    return press(span, { x: (at + word.length / 2) * CHAR, y: 10, ...opts });
  };
  return { pane, card, elsewhere, inst, words, menu, title, toggle, float, pressWord };
}

test("a click on a word opens its menu, and with the menu open a click on another word only closes it (BVJ, 2026-12-08)", async () => {
  const { inst, menu, title, pressWord } = await partWith([]);
  await pressWord("Abraham");
  assert.equal(title(), "Blank “Abraham”", "a click opens the word's menu");
  await pressWord("Whoever");
  assert.ok(!menu(), "the next click closes it and chooses nothing");
  await pressWord("Whoever");
  assert.equal(title(), "Blank “Whoever”", "with it closed, a click chooses again");
  // Shift and a click still extends what is chosen while the menu is open.
  await pressWord("relies", { shiftKey: true });
  assert.equal(title(), "Blank “Whoever relies”");
  inst.destroy();
});

test("a click far from every word opens nothing", async () => {
  const { inst, words, menu, pressWord } = await partWith([]);
  // Well under the line, though still in the words' box.
  await press(words().querySelector("[data-verse]"), { x: 50, y: 200 });
  assert.ok(!menu());
  // Past the line's end.
  await press(words().querySelector("[data-verse]"), { x: 5000, y: 10 });
  assert.ok(!menu());
  await pressWord("Abraham");
  assert.ok(menu(), "a word still opens one");
  inst.destroy();
});

test("a press on the menu's own words keeps it open, and a press elsewhere in the pane closes it", async () => {
  const { inst, words, menu, elsewhere } = await partWith([]);
  // Opened from the keyboard, so focus is in it.
  words().focus();
  words().dispatchEvent(new window.KeyboardEvent("keydown", { key: "Home", bubbles: true }));
  words().dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  await until(() => menu() && menu().contains(document.activeElement), 3000, "the menu, with focus in it");
  await press(menu().querySelector(".desk-sheet__preview-text"));
  assert.ok(menu(), "pressing its preview keeps it open");
  assert.ok(document.activeElement === menu(), "the press focuses the menu itself");
  await press(elsewhere);
  assert.ok(!menu(), "a press outside it and the words closes it");
  inst.destroy();
});

test("another button works while the menu is open: the press closes the menu and does what it says (BVJ, 2026-12-08)", async () => {
  const { inst, menu, title, toggle, float, pressWord } = await partWith(["trusted", "relies on"]);
  await pressWord("Abraham");
  assert.equal(title(), "Blank “Abraham”");
  await press(toggle("All blanks"));
  assert.ok(!menu(), "the menu closes");
  assert.equal(float("All blanks").hidden, false, "and All blanks opens");
  const go = [...float("All blanks").querySelectorAll(".desk-sheet__blank-go")].find((b) => b.textContent.includes("relies on"));
  await press(go);
  await until(() => title() === "Blank on “relies on”", 3000, "the blank's menu");
  inst.destroy();
});

test("a press on a float's own words keeps it open, and a press elsewhere in the pane closes it", async () => {
  const { inst, toggle, float, elsewhere } = await partWith([]);
  await press(toggle("Footnotes"));
  const notes = float("Footnotes");
  assert.equal(notes.hidden, false, "Footnotes opens");
  // Focus in it, on a control, as after choosing what prints.
  const all = [...notes.querySelectorAll("button")].find((b) => b.textContent === "Select all");
  all.focus();
  // The list holds no control of its own where it is pressed.
  await press(notes.querySelector(".desk-sheet__note-list"));
  await tick(30);
  assert.equal(notes.hidden, false, "pressing its words keeps it open");
  assert.ok(document.activeElement === notes, "the press focuses the float itself");
  await press(elsewhere);
  await tick(30);
  assert.equal(notes.hidden, true, "a press outside it closes it");
  inst.destroy();
});
