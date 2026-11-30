// A sheet part's formatting bar (sheet-text.js; Featherboa's Phase 11b,
// SITE-FEATHERBOA.md, "Sheets": SH-10 to SH-15), driven in a browser DOM:
// what the bar holds and in what order, its keys, the menus' lines and why a
// line can't be used, More formatting's columns, the link form taking the
// bar's place, and the event every action sends first, which the page's
// layout answers (desk-sheet-page-layout-dom.test.js). Where the bar lies on
// the page is desk-sheet-page.css's, and a real browser's to show.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";

const { createSheetText } = await import("../src/scripts/desk/sheets/sheet-text.js");

let ed = null;
afterEach(() => {
  ed?.destroy();
  ed = null;
});

function editor(html) {
  ed = createSheetText({ html, label: "Text", placeholder: "", idPrefix: "b", onChange: () => {} });
  document.body.replaceChildren(ed.el);
  return { bar: ed.el.querySelector('[role="toolbar"]'), text: ed.el.querySelector(".desk-rich") };
}

/** The selection from `node`'s first text at `from` to `to` (a caret without it), told as the browser tells it. */
function select(node, from = 1, to = from) {
  const r = document.createRange();
  r.setStart(node.firstChild, from);
  r.setEnd(node.firstChild, to);
  const sel = document.getSelection();
  sel.removeAllRanges();
  sel.addRange(r);
  document.dispatchEvent(new Event("selectionchange"));
}

const key = (el, k, more = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...more }));
const nameOf = (b) => b.getAttribute("aria-label") ?? b.textContent.trim();
const button = (bar, name) => [...bar.querySelectorAll(":scope > button")].find((b) => nameOf(b) === name);
const menu = () => ed.el.querySelector('.desk-rich-menu[role="menu"]');
const lineNamed = (name) => [...menu().querySelectorAll("button")].find((r) => r.querySelector(".desk-rich-menu__text").textContent === name);
const focused = () => document.activeElement?.querySelector?.(".desk-rich-menu__text")?.textContent ?? nameOf(document.activeElement);

test("the bar is Bold, Italic, Link, Paragraph, List, and More formatting, one tab stop, its status line its top row (SH-10, SH-15)", () => {
  const { bar } = editor("<p>Some words</p>");
  assert.equal(bar.firstElementChild.className, "desk-rich-status");
  assert.equal(bar.firstElementChild.getAttribute("role"), "status");
  const buttons = [...bar.querySelectorAll(":scope > button")];
  assert.deepEqual(buttons.map(nameOf), ["Bold", "Italic", "Link", "Paragraph style: Paragraph", "List", "More formatting"]);
  assert.deepEqual(buttons.map((b) => b.tabIndex), [0, -1, -1, -1, -1, -1], "one tab stop");
  // Words, not glyphs: Link keeps its icon's word, and each menu has the chevron.
  assert.deepEqual(buttons.map((b) => [...b.querySelectorAll("svg")].map((s) => s.getAttribute("data-icon")).join()), ["", "", "link", "down", "down", "down"]);
  const bold = button(bar, "Bold");
  assert.equal(bold.getAttribute("aria-keyshortcuts"), "Control+B");
  assert.equal(bold.getAttribute("data-tip"), "Bold (Ctrl+B)");
  assert.equal(bold.getAttribute("aria-pressed"), "false");
  assert.equal(button(bar, "Link").getAttribute("aria-keyshortcuts"), "Control+K");
  // The arrows go along it.
  bold.focus();
  key(bold, "ArrowRight");
  assert.equal(focused(), "Italic");
  key(document.activeElement, "End");
  assert.equal(focused(), "More formatting");
  key(document.activeElement, "ArrowRight");
  assert.equal(focused(), "Bold", "and around");
  assert.equal(button(bar, "Bold").tabIndex, 0);
});

test("the Paragraph button holds its width with hidden copies of the four names, which a screen reader never hears", () => {
  const { bar } = editor("<p>Some words</p>");
  const block = button(bar, "Paragraph style: Paragraph");
  const rooms = [...block.querySelectorAll(".desk-rich-tool__room")];
  assert.deepEqual(rooms.map((r) => r.textContent), ["Paragraph", "Heading", "Subheading", "Quotation"]);
  assert.equal(rooms.every((r) => r.getAttribute("aria-hidden") === "true"), true);
  assert.equal(block.querySelector(".desk-rich-tool__text").textContent, "Paragraph");
});

test("Escape in the bar goes back to the text, and goes no further (SH-14)", () => {
  const { bar, text } = editor("<p>Some words</p>");
  select(text.querySelector("p"), 3);
  const heard = [];
  const listen = (e) => heard.push(e.key);
  document.addEventListener("keydown", listen);
  const italic = button(bar, "Italic");
  italic.focus();
  key(italic, "Escape");
  document.removeEventListener("keydown", listen);
  assert.equal(document.activeElement === text, true, "focus is in the text");
  assert.equal(document.getSelection().getRangeAt(0).startOffset, 3, "where the reader was");
  assert.deepEqual(heard, [], "nothing else hears it");
});

test("List's Indent and Outdent say why they can't be used outside a list; the arrows pass them and the menu says so (SH-10)", () => {
  const { bar, text } = editor("<p>Some words</p>");
  select(text.querySelector("p"));
  const list = button(bar, "List");
  list.click();
  const m = menu();
  assert.equal(m.parentElement === bar, true, "the menu hangs in the bar, at its zoom");
  assert.equal(m.getAttribute("aria-label"), "List");
  assert.equal(list.getAttribute("aria-expanded"), "true");
  const rows = [...m.querySelectorAll("button")];
  assert.deepEqual(
    rows.map((r) => [r.querySelector(".desk-rich-menu__text").textContent, r.getAttribute("role"), r.getAttribute("aria-checked"), r.getAttribute("aria-disabled")]),
    [
      ["Bulleted list", "menuitemcheckbox", "false", null],
      ["Numbered list", "menuitemcheckbox", "false", null],
      ["Indent", "menuitem", null, "true"],
      ["Outdent", "menuitem", null, "true"],
    ],
  );
  const indent = lineNamed("Indent");
  const hint = indent.querySelector(".desk-title__hint");
  assert.equal(hint.textContent, "Only in a list");
  assert.equal(indent.getAttribute("aria-describedby"), hint.id);
  const note = document.getElementById(m.getAttribute("aria-describedby"));
  assert.equal(note.textContent, "Indent is unavailable: only in a list. Outdent is unavailable: only in a list.");
  // Focus starts on the first line; Down goes round the two that can be used.
  assert.equal(focused(), "Bulleted list");
  key(document.activeElement, "ArrowDown");
  assert.equal(focused(), "Numbered list");
  key(document.activeElement, "ArrowDown");
  assert.equal(focused(), "Bulleted list");
  key(document.activeElement, "End");
  assert.equal(focused(), "Numbered list");
  // A press on a line that can't be used does nothing, and the menu stays.
  indent.click();
  assert.equal(Boolean(menu()), true);
  key(document.activeElement, "Escape");
  assert.equal(menu(), null);
  assert.equal(document.contains(note), false, "its description goes with it");
  assert.equal(document.activeElement === list, true, "back on its button");
  assert.equal(list.getAttribute("aria-expanded"), "false");
});

test("Escape or Tab in a menu puts focus on its button while the bar still shows, so focus never drops to the page", () => {
  // desk.css hides the bar once its editor neither holds focus nor has a menu
  // or the link form open, and a hidden button can't take focus. Here a
  // button refuses focus whenever that rule would hide it: a menu that left
  // the page before its button took focus left Chrome's focus on the page,
  // with the bar gone.
  const { bar, text } = editor("<p>Some words</p>");
  select(text.querySelector("p"), 2);
  const shown = () => ed.el.classList.contains("desk-rich-editor--tools") || ed.el.contains(document.activeElement);
  const plain = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (...args) {
    if (bar.contains(this) && !shown()) return;
    return plain.apply(this, args);
  };
  try {
    for (const leave of ["Escape", "Tab"]) {
      const more = button(bar, "More formatting");
      more.click();
      assert.equal(focused(), "Underline", `${leave}: the menu opened`);
      key(document.activeElement, leave);
      assert.equal(menu(), null);
      assert.equal(document.activeElement === more, true, `${leave}: back on its button`);
      assert.equal(shown(), true, `${leave}: the bar still shows`);
    }
  } finally {
    HTMLElement.prototype.focus = plain;
  }
});

test("in a numbered list Numbered list is checked and Indent can be used; three lists deep, Indent says why not", () => {
  const { bar, text } = editor("<ol><li>One</li></ol><ul><li>Two<ul><li>Three<ul><li>Four</li></ul></li></ul></li></ul>");
  const items = text.querySelectorAll("li");
  const lines = () => {
    button(bar, "List").click();
    const out = Object.fromEntries(
      [...menu().querySelectorAll("button")].map((r) => [
        r.querySelector(".desk-rich-menu__text").textContent,
        r.getAttribute("aria-checked") ?? r.querySelector(".desk-title__hint")?.textContent ?? "usable",
      ]),
    );
    key(document.activeElement, "Escape");
    return out;
  };
  select(items[0]);
  assert.deepEqual(lines(), { "Bulleted list": "false", "Numbered list": "true", Indent: "usable", Outdent: "usable" });
  select([...items].find((li) => li.firstChild.data === "Four"));
  assert.deepEqual(lines(), { "Bulleted list": "true", "Numbered list": "false", Indent: "Three levels at most", Outdent: "usable" });
});

test("More formatting is four columns and a foot, and Left and Right cross the columns at the same place (SH-11)", () => {
  const { bar, text } = editor("<p>Some words</p>");
  select(text.querySelector("p"));
  button(bar, "More formatting").click();
  const m = menu();
  assert.equal(m.classList.contains("desk-rich-menu--columns"), true);
  const columns = [...m.querySelectorAll(".desk-rich-menu__column")];
  assert.equal(columns.length, 4);
  assert.deepEqual(
    columns.map((c) => [...c.querySelectorAll('[role="group"]')].map((g) => g.getAttribute("aria-label"))),
    [["Alignment"], ["Font", "Size"], ["Text color"], ["Background"]],
  );
  const first = [...columns[0].querySelectorAll(":scope > button")];
  assert.deepEqual(
    first.map((r) => [r.querySelector(".desk-rich-menu__text").textContent, r.getAttribute("role")]),
    [
      ["Underline", "menuitemcheckbox"],
      ["Strikethrough", "menuitemcheckbox"],
      ["Superscript", "menuitemcheckbox"],
      ["Subscript", "menuitemcheckbox"],
    ],
  );
  assert.equal(first[0].querySelector(".desk-rich-menu__text--underline") !== null, true, "Underline is drawn underlined");
  assert.equal(first[1].querySelector(".desk-rich-menu__text--strike") !== null, true, "Strikethrough is drawn struck through");
  const alignments = [...columns[0].querySelectorAll('[role="group"] button')];
  assert.deepEqual(alignments.map((r) => [r.textContent, r.getAttribute("aria-checked")]), [
    ["Left", "true"],
    ["Center", "false"],
    ["Right", "false"],
    ["Justified", "false"],
  ]);
  // The foot: a line across, and clearing, which needs words chosen.
  const foot = [...m.querySelectorAll(".desk-rich-menu__foot button")];
  assert.deepEqual(foot.map((r) => r.querySelector(".desk-rich-menu__text").textContent), ["Horizontal line", "Clear formatting"]);
  assert.equal(foot[1].getAttribute("aria-disabled"), "true");
  assert.equal(foot[1].querySelector(".desk-title__hint").textContent, "Select words first");
  // Left and Right: the next column at the same place, and around.
  assert.equal(focused(), "Underline");
  key(document.activeElement, "ArrowRight");
  assert.equal(focused(), "Source Sans 3 (default)");
  key(document.activeElement, "ArrowRight");
  assert.equal(focused(), "Default");
  key(document.activeElement, "ArrowRight");
  assert.equal(focused(), "None");
  key(document.activeElement, "ArrowRight");
  assert.equal(focused(), "Underline");
  key(document.activeElement, "ArrowLeft");
  assert.equal(focused(), "None");
  // From a column's last line to a shorter column's: its last.
  key(document.activeElement, "ArrowLeft");
  key(document.activeElement, "End");
  assert.equal(focused(), "Horizontal line", "End is the last line that can be used");
  lineNamed("Gray").focus();
  key(document.activeElement, "ArrowRight");
  assert.equal(focused(), "Pink");
});

test("with words chosen, Clear formatting can be used", () => {
  const { bar, text } = editor("<p>Some words</p>");
  select(text.querySelector("p"), 0, 4);
  button(bar, "More formatting").click();
  const clear = lineNamed("Clear formatting");
  assert.equal(clear.getAttribute("aria-disabled"), null);
  assert.equal(clear.querySelector(".desk-title__hint"), null);
  assert.equal(menu().hasAttribute("aria-describedby"), false, "nothing to describe");
});

test("every action sends desk:rich-command from the editor before it acts", () => {
  const { bar, text } = editor("<p>Some words</p>");
  const p = text.querySelector("p");
  select(p, 2);
  const heard = [];
  const listen = (e) => heard.push({ from: e.target === ed.el, bubbles: e.bubbles, align: p.getAttribute("data-align") });
  document.addEventListener("desk:rich-command", listen);
  button(bar, "More formatting").click();
  assert.equal(heard.length, 0, "opening a menu acts on nothing");
  lineNamed("Center").click();
  document.removeEventListener("desk:rich-command", listen);
  assert.deepEqual(heard, [{ from: true, bubbles: true, align: null }], "heard once, before the line was centered");
  assert.equal(p.getAttribute("data-align"), "center");
});

test("a style picked with no words chosen says so on the bar's status line", () => {
  const { bar, text } = editor("<p>Some words</p>");
  select(text.querySelector("p"), 2);
  button(bar, "More formatting").click();
  lineNamed("Literata").click();
  assert.equal(bar.querySelector(".desk-rich-status").textContent, "Select some words first, then choose a style.");
});

test("the link form takes the bar's place while it is open, and Escape goes back to the text", () => {
  const { bar, text } = editor("<p>Some words</p>");
  select(text.querySelector("p"), 0, 4);
  const form = ed.el.querySelector(".desk-rich-link");
  assert.equal(form.parentElement === ed.el, true, "beside the bar, not in it");
  assert.equal(form.hidden, true);
  button(bar, "Link").click();
  assert.equal(form.hidden, false);
  assert.equal(ed.el.classList.contains("desk-rich-editor--linking"), true);
  assert.equal(document.activeElement === form.querySelector("input"), true);
  key(form.querySelector("input"), "Escape");
  assert.equal(form.hidden, true);
  assert.equal(ed.el.classList.contains("desk-rich-editor--linking"), false);
  assert.equal(document.activeElement === text, true);
});
