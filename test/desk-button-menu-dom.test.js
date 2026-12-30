// The desk's one button menu (button-menu.js), driven in a browser DOM: what
// puts it away when its button moves from under it (STUDY-DESK-FIXES.md, E339).
// Its lines, its keys, and its picks are desk-collections-add-button.test.js's.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";

const { openButtonMenu } = await import("../src/scripts/desk/button-menu.js");

const menuEl = () => document.querySelector("[role=menu]");

// A browser's `contains` takes a Node or null and throws for anything else, the
// window included, where happy-dom's says false: without this the resize test
// passes over the bug it is for.
const { contains } = Node.prototype;
Node.prototype.contains = function (other) {
  if (other != null && !(other instanceof Node)) throw new TypeError("parameter 1 is not of type 'Node'.");
  return contains.call(this, other);
};

function open() {
  const button = document.createElement("button");
  document.body.append(button);
  const closed = [];
  openButtonMenu({
    button, id: "testMenu", label: "Label",
    items: [{ label: "All labels", type: "all" }, { label: "Advent", type: "advent" }],
    onPick: () => {}, onClose: () => closed.push(true),
  });
  assert.equal(button.getAttribute("aria-expanded"), "true");
  return { button, closed };
}

test("resizing the window puts the menu away, and it can be opened again", async () => {
  const { button, closed } = open();
  window.dispatchEvent(new Event("resize"));
  assert.equal(menuEl() === null, true, "no menu left where its button was");
  assert.equal(button.getAttribute("aria-expanded"), "false");
  assert.equal(button.hasAttribute("aria-controls"), false);
  assert.equal(closed.length, 1, "its opener hears of it once");
  window.dispatchEvent(new Event("resize"));
  assert.equal(closed.length, 1, "a later resize finds nothing to close");
  button.remove();
  const again = open();
  window.dispatchEvent(new Event("resize"));
  assert.equal(again.closed.length, 1);
  again.button.remove();
  await settle();
});

test("a scroll of the page puts it away, and a scroll of its own lines doesn't", async () => {
  const { button, closed } = open();
  menuEl().dispatchEvent(new Event("scroll"));
  assert.equal(closed.length, 0, "a long menu scrolls");
  document.dispatchEvent(new Event("scroll"));
  assert.equal(menuEl() === null, true);
  assert.equal(closed.length, 1);
  button.remove();
  await settle();
});
