// "Panes 1 2 3" (pane-count.js; Featherboa's Phase 9b, SD-15 to SD-17),
// driven in a browser DOM: the count drawn is pressed, and a count the window
// can't hold is the kit's unavailable choice, dimmed, with its reason ("Needs a
// wider window") as its description, so a keyboard reader hears it on Tab;
// pressing it chooses nothing and says why.

import { test } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";

const { createPaneCount } = await import("../src/scripts/desk/pane-count.js");

function count() {
  const chose = [];
  const said = [];
  const c = createPaneCount({ onChoose: (n) => chose.push(n), announce: (t) => said.push(t) });
  document.body.replaceChildren(c.el);
  return { c, chose, said };
}

const ALL = [{ count: 1, fits: true, reason: null }, { count: 2, fits: true, reason: null }, { count: 3, fits: true, reason: null }];
const NARROW = [{ count: 1, fits: true, reason: null }, { count: 2, fits: true, reason: null }, { count: 3, fits: false, reason: "wider" }];

test("the count is a group named “Panes,” three choices in words, the one drawn pressed", () => {
  const { c } = count();
  c.update({ fits: ALL, shown: 2 });
  assert.equal(c.el.getAttribute("role"), "group");
  assert.equal(document.getElementById(c.el.getAttribute("aria-labelledby")).textContent, "Panes");
  assert.deepEqual(c.buttons.map((b) => b.textContent), ["1", "2", "3"]);
  // Each number after its icon, which says nothing of its own (BVJ, 2026-12-03, Q455).
  assert.deepEqual(c.buttons.map((b) => b.firstElementChild.dataset.icon), ["panes-1", "panes-2", "panes-3"]);
  assert.ok(c.buttons.every((b) => b.firstElementChild.getAttribute("aria-hidden") === "true" && b.lastElementChild.textContent === b.dataset.count));
  assert.deepEqual(c.buttons.map((b) => b.getAttribute("aria-label")), ["1 pane", "2 panes", "3 panes"]);
  assert.deepEqual(c.buttons.map((b) => b.getAttribute("aria-pressed")), ["false", "true", "false"]);
  assert.ok(c.buttons.every((b) => b.classList.contains("kit-tab")), "the kit's choices");
  c.update({ fits: ALL, shown: 3 });
  assert.deepEqual(c.buttons.map((b) => b.getAttribute("aria-pressed")), ["false", "false", "true"]);
});

test("a count the window can't hold is unavailable, its reason its description, and still reached by Tab", () => {
  const { c } = count();
  c.update({ fits: NARROW, shown: 2 });
  const three = c.buttons[2];
  assert.equal(three.getAttribute("aria-disabled"), "true");
  assert.equal(three.disabled, false, "not disabled, so Tab reaches it");
  assert.notEqual(three.tabIndex, -1);
  const why = document.getElementById(three.getAttribute("aria-describedby"));
  assert.ok(why, "its description is on the page");
  assert.equal(why.textContent, "Needs a wider window");
  assert.ok(why.classList.contains("sr-only"), "heard, and shown to a pointer in its tooltip");
  // The others are as ever.
  for (const b of c.buttons.slice(0, 2)) {
    assert.equal(b.getAttribute("aria-disabled"), null);
    assert.equal(b.getAttribute("aria-describedby"), null);
  }
  // A wider window gives it back.
  c.update({ fits: ALL, shown: 2 });
  assert.equal(three.getAttribute("aria-disabled"), null);
  assert.equal(three.getAttribute("aria-describedby"), null);
  assert.equal(three.nextElementSibling.textContent, "");
});

test("pressing a count chooses it; pressing one the window can't hold says why and chooses nothing", () => {
  const { c, chose, said } = count();
  c.update({ fits: NARROW, shown: 2 });
  c.buttons[0].click();
  assert.deepEqual(chose, [1]);
  c.buttons[2].click();
  assert.deepEqual(chose, [1], "nothing chosen");
  assert.deepEqual(said, ["3 panes: needs a wider window."]);
});
