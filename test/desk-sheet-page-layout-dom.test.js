// How a sheet's page lies on its desk in the editor (sheet-page-layout.js;
// Featherboa's Phase 11, SITE-FEATHERBOA.md, "A sheet's page"), driven over a
// page with no layout engine: the desk's width is given, so these hold which
// way the page is drawn, the part held while it is typed in, and when the
// pages are laid out again (and when not: SH-39's tests below, with
// desk-sheet-typing-undo-dom.test.js). Where the breaks fall is the
// paginator's (desk-sheet-pages.test.js), and a real browser's to show.

import { test } from "node:test";
import assert from "node:assert/strict";
import { resetDom, settle } from "./helpers/browser-env.mjs";

const { besidePane, createPageLayout } = await import("../src/scripts/desk/sheets/sheet-page-layout.js");

const LETTER = { width: "8.5in", height: "11in", margin: "0.75in" };

function make(tag, cls = "") {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  return el;
}

/** Draw `el` at a width, as a layout engine would report it. */
const shown = (el, width) => Object.defineProperty(el, "offsetWidth", { get: () => width, configurable: true });

let last = null;

/** Study's panes with the editor's desk and page in the first; `beside`, a second pane drawn beside it. */
function setup({ beside = false } = {}) {
  last?.destroy();
  resetDom();
  const panes = document.body.appendChild(make("div", "desk-ws__panes"));
  const pane = shown(panes.appendChild(make("section", "desk-pane")), 600);
  const other = shown(panes.appendChild(make("section", "desk-pane")), beside ? 300 : 0);
  const desk = pane.appendChild(make("div", "desk-sheet__desk"));
  const page = desk.appendChild(make("article", "desk-sheet__page"));
  page.innerHTML =
    '<header class="desk-sheet__head"><h1 class="desk-sheet__title">Study</h1></header>' +
    '<div class="desk-sheet__modules" role="list">' +
    '<div class="desk-sheet__module" role="listitem"><div class="desk-rich" contenteditable="true"><p>Hello world</p></div></div>' +
    '<div class="desk-sheet__module" role="listitem"><div class="desk-rich" contenteditable="true"><p>Second part</p></div></div>' +
    "</div>";
  let width = 0;
  Object.defineProperty(desk, "clientWidth", { get: () => width, configurable: true });
  // Something to lay out: with no height, the paginator does nothing.
  Object.defineProperty(page, "offsetHeight", { get: () => 1000, configurable: true });
  const layout = createPageLayout({ desk, page, paper: LETTER });
  last = layout;
  const resize = (w) => {
    width = w;
    layout.refit();
  };
  const parts = () => [...page.querySelectorAll(".desk-sheet__module")];
  const editorOf = (part) => part.querySelector('[contenteditable="true"]');
  return { desk, page, other, layout, resize, parts, editorOf };
}

/** A page break inside a part's paragraph, as the paginator leaves one between two lines, marked as having split them. */
function breakInside(part) {
  const p = part.querySelector("p");
  const tail = p.firstChild.splitText(6);
  const gap = make("span", "sheet-page-gap");
  gap.setAttribute("contenteditable", "false");
  gap.setAttribute("data-split", "");
  p.insertBefore(gap, tail);
  return p;
}

const key = (el, k, more = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...more }));

/** Counts the page's layouts: each draws the page numbers again. */
function countLayouts(page) {
  let count = 0;
  const watch = new MutationObserver((records) => {
    for (const r of records) for (const n of r.addedNodes) if (n.classList?.contains("sheet-page-number")) count++;
  });
  watch.observe(page, { childList: true });
  return {
    get count() {
      return count;
    },
    stop: () => watch.disconnect(),
  };
}

test("alone, the page is true size where the desk holds it and reflows where it doesn't; it never scales", () => {
  const { desk, page, resize } = setup();
  resize(900);
  assert.equal(desk.dataset.fit, "true");
  assert.equal(page.dataset.reflow, undefined);
  assert.equal(page.dataset.paged, "", "drawn as pages");
  assert.ok(page.querySelector(".sheet-page-number"), "with their numbers");
  assert.equal(page.style.zoom, "");
  resize(800);
  assert.equal(desk.dataset.fit, "reflow");
  assert.equal(page.dataset.reflow, "");
  assert.equal(page.dataset.paged, undefined, "no pages");
  assert.equal(page.querySelector(".sheet-page-number"), null);
  assert.equal(page.style.zoom, "");
});

test("beside a pane, the page scales down to 80% at most, the desk's other lines and the controls line keeping their size", () => {
  const { desk, page, resize } = setup({ beside: true });
  resize(800);
  assert.equal(desk.dataset.fit, "scaled");
  assert.equal(page.style.zoom, "0.909");
  assert.equal(Number(page.style.getPropertyValue("--sheet-unzoom")), 1 / 0.909, "the page's controls zoom back");
  assert.equal(desk.style.getPropertyValue("--sheet-zoom"), "0.909", "what lies on the desk is as wide as the page drawn");
  assert.equal(page.dataset.paged, "", "a scaled page has its pages");
  resize(900);
  assert.equal(desk.dataset.fit, "true");
  assert.equal(page.style.zoom, "");
  assert.equal(page.style.getPropertyValue("--sheet-unzoom"), "");
  assert.equal(desk.style.getPropertyValue("--sheet-zoom"), "");
  resize(700);
  assert.equal(desk.dataset.fit, "reflow");
  assert.equal(page.style.zoom, "");
  assert.equal(page.dataset.reflow, "");
});

test("the window's resize measures the desk again", () => {
  const { desk, resize } = setup();
  resize(900);
  Object.defineProperty(desk, "clientWidth", { get: () => 800, configurable: true });
  window.dispatchEvent(new Event("resize"));
  assert.equal(desk.dataset.fit, "reflow");
});

test("a desk that isn't drawn (a tab behind another) keeps its last fit", () => {
  const { desk, page, resize } = setup({ beside: true });
  resize(800);
  resize(0);
  assert.equal(desk.dataset.fit, "scaled");
  assert.equal(page.style.zoom, "0.909");
});

test("besidePane counts the panes drawn beside the page's own", () => {
  const { desk, other } = setup();
  assert.equal(besidePane(desk), false, "a pane drawn at no width isn't beside it");
  shown(other, 300);
  assert.equal(besidePane(desk), true);
  const lone = document.body.appendChild(make("div"));
  assert.equal(besidePane(lone), false, "no panes at all, as on /sheets");
});

test("the first key that changes a part's words takes that part's breaks out and holds it", () => {
  const { resize, parts, editorOf } = setup();
  resize(900);
  const [a, b] = parts();
  const p = breakInside(a);
  const editor = editorOf(a);
  editor.focus();
  key(editor, "a");
  assert.equal(a.querySelector(".sheet-page-gap"), null, "its break is gone");
  assert.equal(p.childNodes.length, 1, "the words the break split are one again");
  assert.equal(p.textContent, "Hello world");
  assert.ok(a.hasAttribute("data-held"));
  assert.ok(!b.hasAttribute("data-held"));
});

test("keys that only move, copy, or switch hold nothing; a shortcut that formats or pastes does", () => {
  const { resize, parts, editorOf } = setup();
  resize(900);
  const [a] = parts();
  breakInside(a);
  const editor = editorOf(a);
  for (const [k, more] of [["ArrowDown"], ["Shift"], ["Tab"], ["Home"], ["c", { ctrlKey: true }], ["a", { ctrlKey: true }], ["b", { ctrlKey: true, altKey: true }]]) {
    key(editor, k, more);
    assert.ok(!a.hasAttribute("data-held"), `${more?.ctrlKey ? "Ctrl+" : ""}${k}`);
  }
  assert.ok(a.querySelector(".sheet-page-gap"), "the break is still there");
  key(editor, "b", { ctrlKey: true });
  assert.ok(a.hasAttribute("data-held"), "Ctrl+B");
});

test("a paste, a cut, a drop, a composition, or any other input holds the part too", () => {
  for (const type of ["paste", "cut", "drop", "compositionstart", "beforeinput"]) {
    const { resize, parts, editorOf } = setup();
    resize(900);
    const [a] = parts();
    editorOf(a).dispatchEvent(new Event(type, { bubbles: true, cancelable: true }));
    assert.ok(a.hasAttribute("data-held"), type);
  }
});

// An input method's commit (dictation, the emoji panel) sends no key, so its
// part is held only in its beforeinput, after Chrome has counted where its
// caret goes after the words: the characters drawn before it, which the hold
// changes by drawing again the space that ended the line before the break.
// So a caret just after that space came out one short. These play the
// browser's part by hand (the words put in, its caret put where it counted);
// a real browser's is checked over CDP (the ledger's Phase 11a note).

/** A part with a break after "Hello ", its caret just after the space, as a click past the line's end puts it. */
function caretAtBreak() {
  const s = setup();
  s.resize(900);
  const [a] = s.parts();
  const p = breakInside(a);
  const editor = s.editorOf(a);
  editor.focus();
  document.getSelection().collapse(p.firstChild, 6);
  return { ...s, a, p, editor };
}

const inputEvent = (el, type, inputType, data) =>
  el.dispatchEvent(new InputEvent(type, { inputType, data, bubbles: true, cancelable: type === "beforeinput" }));

/** The browser's commit, after its beforeinput: `put` in at the caret, its own caret at `at`, then its input. */
function browserCommits(editor, p, { put, at, inputType = "insertText" }) {
  const text = p.firstChild;
  text.insertData(6, put);
  document.getSelection().collapse(text, at);
  inputEvent(editor, "input", inputType, put);
  return text;
}

/** Where the caret is in `node`, or -1 where it is in another (a node itself is never compared: happy-dom can't print one). */
const caretIn = (node) => {
  const sel = document.getSelection();
  return sel.focusNode === node ? sel.focusOffset : -1;
};

test("words an input method commits with no key end with the caret after them, not one short", () => {
  for (const [words, put] of [["X", "X"], ["😀", "😀"], ["two words ", "two words\u00a0"]]) {
    const { a, p, editor } = caretAtBreak();
    inputEvent(editor, "beforeinput", "insertText", words);
    assert.equal(a.querySelector(".sheet-page-gap"), null, `${words}: the commit held the part`);
    assert.equal(p.childNodes.length, 1);
    // Chrome counted 6 drawn characters before the caret, the space at the line's end not drawn.
    const text = browserCommits(editor, p, { put, at: 6 });
    assert.equal(text.data, `Hello ${put}world`);
    assert.equal(caretIn(text), 6 + put.length, `${JSON.stringify(words)}: the caret after the words`);
  }
});

test("a caret after a key's words, a composition's, a commit cancelled, or other words is the browser's to place", async () => {
  const ways = [
    ["a key first", ({ editor }) => {
      key(editor, "X");
      inputEvent(editor, "beforeinput", "insertText", "X");
    }],
    ["a composition", ({ editor }) => {
      editor.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
      inputEvent(editor, "beforeinput", "insertCompositionText", "X");
    }, "insertCompositionText"],
    ["a commit cancelled, then another input", async ({ editor }) => {
      inputEvent(editor, "beforeinput", "insertText", "X");
      await settle(5);
    }],
    ["other words than the commit's", ({ editor }) => {
      inputEvent(editor, "beforeinput", "insertText", "Y");
    }],
  ];
  for (const [name, before, inputType] of ways) {
    const s = caretAtBreak();
    await before(s);
    assert.equal(s.a.querySelector(".sheet-page-gap"), null, `${name}: held`);
    const text = browserCommits(s.editor, s.p, { put: "X", at: 6, inputType });
    assert.equal(caretIn(text), 6, `${name}: left where the browser put it`);
  }
});

test("a commit into a part with no break, or one already held, needs nothing put right", () => {
  const { resize, parts, editorOf } = setup();
  resize(900);
  const [a] = parts();
  const editor = editorOf(a);
  const p = a.querySelector("p");
  editor.focus();
  document.getSelection().collapse(p.firstChild, 6);
  inputEvent(editor, "beforeinput", "insertText", "X");
  assert.ok(a.hasAttribute("data-held"));
  const text = browserCommits(editor, p, { put: "X", at: 6 });
  assert.equal(caretIn(text), 6, "no break was taken out, so the browser counted true");
});

// The browser's undo reaches back into any part it remembers typing in, and
// finds its words by the text nodes it typed into, which a break splits.
test("an undo or a redo takes every part's breaks out first, then lays the page out again", async () => {
  const ways = [
    ["Ctrl+Z", (el) => key(el, "z", { ctrlKey: true })],
    ["Ctrl+Y", (el) => key(el, "y", { ctrlKey: true })],
    ["Ctrl+Shift+Z", (el) => key(el, "Z", { ctrlKey: true, shiftKey: true })],
    ["⌘Z", (el) => key(el, "z", { metaKey: true })],
    ["the Edit menu's Undo", (el) => el.dispatchEvent(new InputEvent("beforeinput", { inputType: "historyUndo", bubbles: true, cancelable: true }))],
    ["the Edit menu's Redo", (el) => el.dispatchEvent(new InputEvent("beforeinput", { inputType: "historyRedo", bubbles: true, cancelable: true }))],
  ];
  for (const [name, press] of ways) {
    const { page, resize, parts, editorOf } = setup();
    resize(900);
    const [a, b] = parts();
    const earlier = breakInside(a);
    const here = breakInside(b);
    const runs = countLayouts(page);
    const laidOut = page.querySelector(".sheet-page-number");
    editorOf(b).focus();
    press(editorOf(b));
    // Laid out again now, the parts not held would be broken again before the undo lands.
    assert.ok(laidOut.isConnected, `${name}: nothing is laid out again before the undo lands`);
    assert.equal(page.querySelector(".sheet-page-gap"), null, `${name}: no break is left on the page`);
    assert.equal(earlier.childNodes.length, 1, `${name}: a part typed in earlier is whole again too`);
    assert.equal(earlier.textContent, "Hello world");
    assert.equal(here.childNodes.length, 1);
    assert.ok(b.hasAttribute("data-held"), `${name}: the part with the cursor is held`);
    assert.ok(!a.hasAttribute("data-held"));
    await settle(40);
    assert.equal(runs.count, 1, `${name}: the page is laid out again, once`);
    runs.stop();
  }
});

test("Ctrl+Alt+Z (AltGr) is no undo, and takes no break out", () => {
  const { page, resize, parts, editorOf } = setup();
  resize(900);
  const [a, b] = parts();
  breakInside(a);
  breakInside(b);
  key(editorOf(b), "z", { ctrlKey: true, altKey: true });
  assert.equal(page.querySelectorAll(".sheet-page-gap").length, 2);
  assert.ok(!b.hasAttribute("data-held"));
});

test("a reflowed page holds nothing", () => {
  const { resize, parts, editorOf } = setup();
  resize(800);
  const [a] = parts();
  key(editorOf(a), "a");
  assert.ok(!a.hasAttribute("data-held"));
});

test("typing in another part takes the hold from the first", () => {
  const { resize, parts, editorOf } = setup();
  resize(900);
  const [a, b] = parts();
  key(editorOf(a), "a");
  key(editorOf(b), "a");
  assert.ok(!a.hasAttribute("data-held"));
  assert.ok(b.hasAttribute("data-held"));
});

test("focus leaving the part lets it go a moment later; focus that never left keeps it", async () => {
  const { resize, parts, editorOf } = setup();
  resize(900);
  const [a, b] = parts();
  const editor = editorOf(a);
  editor.focus();
  key(editor, "a");
  // Focus that comes straight back (a menu of the part's own closing) keeps the hold.
  editor.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: null }));
  await settle(5);
  assert.ok(a.hasAttribute("data-held"));
  const other = editorOf(b);
  other.focus();
  editor.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: other }));
  await settle(5);
  assert.ok(!a.hasAttribute("data-held"));
});

test("a change on the page lays it out again, once, from a page without breaks", async () => {
  const { page, resize, parts } = setup();
  resize(900);
  const runs = countLayouts(page);
  // A break a redraw left behind: the next layout starts from none.
  parts()[1].before(make("div", "sheet-page-gap"));
  await settle(80);
  assert.equal(runs.count, 1, "laid out once: its own changes ask for nothing more");
  assert.equal(page.querySelector(".sheet-page-gap"), null);
  runs.stop();
});

test("changed() lays the page out in a moment, and nothing is laid out while a part is dragged", async () => {
  const { page, layout, resize, parts } = setup();
  resize(900);
  const runs = countLayouts(page);
  layout.changed();
  await settle(60);
  assert.equal(runs.count, 1);
  parts()[0].dispatchEvent(new Event("dragstart", { bubbles: true }));
  layout.changed();
  page.querySelector(".desk-sheet__title").textContent = "Moved";
  await settle(60);
  assert.equal(runs.count, 1, "nothing under the pointer moves");
  parts()[0].dispatchEvent(new Event("dragend", { bubbles: true }));
  await settle(60);
  assert.equal(runs.count, 2, "the drop lays it out");
  runs.stop();
});

test("now() measures the desk the first time, and after that lays the pages out", async () => {
  const { desk, page, layout } = setup({ beside: true });
  Object.defineProperty(desk, "clientWidth", { get: () => 800, configurable: true });
  layout.now();
  assert.equal(desk.dataset.fit, "scaled");
  const runs = countLayouts(page);
  layout.now();
  await settle(0);
  assert.equal(runs.count, 1);
  runs.stop();
});

// Chrome ends the undo step being typed whenever the page removes a node, and a
// layout takes the page's breaks and numbers out and puts them back: laid out
// at each pause in typing, a slow typist's every letter was an undo of its own
// (SH-39). Typing that moves nothing after the part needs no layout.
const tall = (el, of) => {
  el.getBoundingClientRect = () => ({ top: 0, bottom: of(), left: 0, right: 600, width: 600, height: of(), x: 0, y: 0 });
};

test("words typed that leave their part as tall as it was lay nothing out; a line more lays the page out", async () => {
  const { page, resize, parts, editorOf } = setup();
  resize(900);
  const [a] = parts();
  let height = 40;
  tall(a, () => height);
  const editor = editorOf(a);
  editor.focus();
  assert.equal(document.activeElement === editor, true);
  key(editor, "a");
  assert.ok(a.hasAttribute("data-held"));
  const runs = countLayouts(page);
  const words = a.querySelector("p").firstChild;
  words.data += "a";
  await settle(300);
  assert.equal(runs.count, 0, "nothing after it moved, so nothing is laid out");
  words.data += " and a line more";
  height = 60;
  await settle(300);
  assert.equal(runs.count, 1, "a line more moves what follows it");
  words.data += "b";
  await settle(300);
  assert.equal(runs.count, 1, "and from its new height, nothing again");
  runs.stop();
});

test("a change elsewhere is laid out though typing waits beside it, in either order", async () => {
  for (const typedFirst of [true, false]) {
    const { page, resize, parts, editorOf } = setup();
    resize(900);
    const [a, b] = parts();
    tall(a, () => 40);
    const editor = editorOf(a);
    editor.focus();
    key(editor, "a");
    const runs = countLayouts(page);
    const type = () => (a.querySelector("p").firstChild.data += "a");
    const grow = () => (b.querySelector("p").firstChild.data += " grown");
    (typedFirst ? type : grow)();
    await settle(5);
    (typedFirst ? grow : type)();
    await settle(300);
    assert.equal(runs.count, 1, typedFirst ? "typed, then changed elsewhere" : "changed elsewhere, then typed");
    runs.stop();
  }
});

test("an attribute set to the value it had lays nothing out; a new value does", async () => {
  const { page, resize, parts } = setup();
  resize(900);
  const [a] = parts();
  const runs = countLayouts(page);
  const told = new MutationObserver(() => {});
  told.observe(a, { attributes: true });
  a.setAttribute("class", a.getAttribute("class"));
  assert.equal(told.takeRecords().length, 1, "the browser tells of it");
  await settle(60);
  assert.equal(runs.count, 0, "nothing changed, so nothing is laid out");
  a.hidden = true;
  await settle(60);
  assert.equal(runs.count, 1);
  told.disconnect();
  runs.stop();
});

test("a press in a part's formatting bar holds the part before the command acts (desk:rich-command)", () => {
  const { resize, parts, editorOf } = setup();
  resize(900);
  const [a, b] = parts();
  const p = breakInside(a);
  // sheet-text.js sends it from the editor before it acts.
  editorOf(a).dispatchEvent(new CustomEvent("desk:rich-command", { bubbles: true }));
  assert.equal(a.querySelector(".sheet-page-gap"), null, "its break is gone");
  assert.equal(p.childNodes.length, 1, "the words the break split are one again");
  assert.ok(a.hasAttribute("data-held"));
  assert.ok(!b.hasAttribute("data-held"));
});

test("what a part's formatting bar changes in itself, the class that shows it, the part's room for it, and a fade lay nothing out; the part's words do", async () => {
  const { page, resize, parts } = setup();
  resize(900);
  const [a] = parts();
  // The bar and its link form, as sheet-text.js draws them beside the text, laid over the page.
  const editor = a.appendChild(make("div", "desk-rich-editor"));
  const bar = editor.appendChild(make("div", "desk-rich-toolbar"));
  const status = bar.appendChild(make("div", "desk-rich-status"));
  const form = editor.appendChild(make("form", "desk-rich-link"));
  form.hidden = true;
  await settle(80);
  const runs = countLayouts(page);
  bar.append(make("div", "desk-rich-menu")); // a menu opens
  status.textContent = "Select words first."; // a message
  bar.setAttribute("aria-label", "Formatting for Text");
  form.hidden = false; // the link form takes the bar's place
  editor.classList.add("desk-rich-editor--tools", "desk-rich-editor--linking");
  a.style.setProperty("--sheet-head-room", "42px"); // sheet-cards.js measures the room
  a.style.setProperty("--sheet-head-room", "58px");
  const float = a.querySelector(".desk-sheet__float") ?? a.querySelector("p");
  float.style.setProperty("--more", "96px"); // scroll-fade.js says how much more there is
  float.style.setProperty("--more-gap", "8px");
  float.style.setProperty("--more", "12px");
  float.style.removeProperty("--more");
  await settle(80);
  assert.equal(runs.count, 0, "none of it moves a word");
  a.querySelector("p").append(" and more");
  await settle(80);
  assert.equal(runs.count, 1, "the part's words are laid out");
  a.style.setProperty("--sheet-head-room", "42px");
  a.style.marginTop = "12px";
  await settle(80);
  assert.equal(runs.count, 2, "a style that does more than the room is laid out");
  runs.stop();
});

test("destroyed, it measures and holds nothing", () => {
  const { desk, layout, resize, parts, editorOf } = setup();
  resize(900);
  layout.destroy();
  const [a] = parts();
  key(editorOf(a), "a");
  assert.ok(!a.hasAttribute("data-held"));
  resize(800);
  assert.equal(desk.dataset.fit, "true", "it keeps the fit it last had");
});
