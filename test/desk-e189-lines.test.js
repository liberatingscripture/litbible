// E189 (BVJ, 2026-11-19: "they use different approaches. Probably best to
// consolidate them"): every line the desk lets a reader drag answers the same
// way, through `wireLine` (line-menu.js). The margin lines, the floating
// Notebook's edge, the Greek tab's line and the lines between Study's panes
// (pane-lines.js, Featherboa's Phase 9b) all use it. Driven in a browser
// DOM, with the pane lines' rules (`lineBounds`, `dragLine`, `resetLine`,
// desk-study.mjs) tested beside it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom, window } from "./helpers/browser-env.mjs";

const { wireLine, CLICK_SLOP } = await import("../src/scripts/desk/line-menu.js");
const { HANDLE, MIN_WIDTH, columnWidths, dragLine, freshState, lineBounds, lineIsDefault, resetLine, setCount } = await import("../src/lib/desk-study.mjs");
const { createPaneLine, lineWords } = await import("../src/scripts/desk/pane-lines.js");

const PointerEvent = window.PointerEvent ?? window.MouseEvent;

function line(attrs = {}) {
  const h = document.createElement("div");
  h.setAttribute("role", "separator");
  h.tabIndex = 0;
  h.setPointerCapture = () => {};
  for (const [k, v] of Object.entries(attrs)) h.setAttribute(k, v);
  document.body.append(h);
  return h;
}

function key(target, k, init = {}) {
  const ev = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(ev);
  return ev.defaultPrevented;
}

function pointer(target, type, x, y) {
  target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, button: 0, bubbles: true }));
}

/** A line wired with every call written down. */
function wired(along) {
  const h = line({ "aria-valuenow": "50", "aria-valuemin": "20", "aria-valuemax": "80", "aria-valuetext": "Half and half" });
  const calls = [];
  wireLine(h, {
    along,
    draggingClass: "dragging",
    begin: (e) => ({ x: e.clientX }),
    drag: (s, ev) => calls.push(["drag", ev.clientX - s.x, h.classList.contains("dragging")]),
    end: (_, moved) => calls.push(["end", moved]),
    nudge: (dir, big) => calls.push(["nudge", dir, big]),
    toEnd: (dir) => calls.push(["toEnd", dir]),
    menu: () => ({
      label: "Sizes",
      more: "More",
      less: "Less",
      step: (dir) => calls.push(["step", dir]),
      reset: { label: "Even", run: () => calls.push(["reset"]) },
    }),
  });
  return { h, calls };
}

const menuOf = (h) => document.getElementById(h.getAttribute("aria-controls"));

test("a line running down the page: Left and Right step it, Shift a bigger step, Home and End to its ends", () => {
  resetDom();
  const { h, calls } = wired("vertical");
  assert.equal(key(h, "ArrowRight"), true);
  assert.equal(key(h, "ArrowLeft", { shiftKey: true }), true);
  assert.equal(key(h, "Home"), true);
  assert.equal(key(h, "End"), true);
  // Up and Down run along it, so they are left alone; so is a key with Ctrl.
  assert.equal(key(h, "ArrowUp"), false);
  assert.equal(key(h, "ArrowRight", { ctrlKey: true }), false);
  assert.deepEqual(calls, [["nudge", 1, false], ["nudge", -1, true], ["toEnd", -1], ["toEnd", 1]]);
});

test("a line running across: Up and Down step it", () => {
  resetDom();
  const { h, calls } = wired("horizontal");
  key(h, "ArrowDown");
  key(h, "ArrowUp", { shiftKey: true });
  assert.equal(key(h, "ArrowLeft"), false);
  assert.deepEqual(calls, [["nudge", 1, false], ["nudge", -1, true]]);
});

test("Enter, Space or a click opens the line's menu; a drag doesn't, and says it moved", () => {
  resetDom();
  const { h, calls } = wired("vertical");
  key(h, "Enter");
  assert.equal(menuOf(h)?.getAttribute("aria-label"), "Sizes");
  key(h, "Enter");
  assert.equal(h.hasAttribute("aria-controls"), false, "a second Enter closes it");
  key(h, " ");
  assert.ok(menuOf(h), "Space opens it");
  key(h, " ");

  // A press released without moving is a click.
  pointer(h, "pointerdown", 100, 100);
  pointer(h, "pointermove", 100 + CLICK_SLOP - 1, 100);
  pointer(h, "pointerup", 100 + CLICK_SLOP - 1, 100);
  assert.ok(menuOf(h), "the click opened it");
  assert.deepEqual(calls.at(-1), ["end", false]);
  const open = menuOf(h);
  const items = [...open.querySelectorAll('[role="menuitem"]')].map((b) => b.textContent);
  assert.deepEqual(items, ["More", "Less", "Even"]);

  // A drag puts the menu away, carries the dragging class, and opens nothing.
  calls.length = 0;
  pointer(h, "pointerdown", 100, 100);
  pointer(h, "pointermove", 130, 100);
  pointer(h, "pointerup", 130, 100);
  assert.equal(open.isConnected, false);
  assert.equal(h.hasAttribute("aria-controls"), false);
  assert.deepEqual(calls, [["drag", 30, true], ["end", true]]);
  assert.equal(h.classList.contains("dragging"), false, "the class comes off at the end");
});

test("the grip follows the pointer along the line, and sits mid-line on focus", () => {
  resetDom();
  const { h } = wired("vertical");
  h.getBoundingClientRect = () => ({ left: 0, right: 12, top: 100, bottom: 500, width: 12, height: 400 });
  pointer(h, "pointermove", 4, 340);
  assert.equal(h.style.getPropertyValue("--grip-y"), "240px");
  h.dispatchEvent(new FocusEvent("focus"));
  assert.equal(h.style.getPropertyValue("--grip-y"), "200px");
});

test("after a step the menu says what the line came to", async () => {
  resetDom();
  const { h, calls } = wired("vertical");
  key(h, "Enter");
  menuOf(h).querySelector('[role="menuitem"]').click();
  assert.deepEqual(calls.at(-1), ["step", 1]);
  await settle(10);
  await settle(80);
  const live = document.getElementById("deskLineSaid");
  assert.equal(live?.getAttribute("role"), "status");
  assert.equal(live.textContent, "Half and half");
});

// ---- the floating Notebook's edge, driven ----------------------------------

test("the floating Notebook's edge: Home widens it to the most, End narrows it to the least, Enter opens its menu", async () => {
  resetDom();
  sessionStorage.clear();
  const { createFloatResize } = await import("../src/scripts/desk/float-resize.js");
  const { keptFloatWidth } = await import("../src/scripts/desk/widths.js");
  const { floatBounds } = await import("../src/lib/desk-margin.mjs");
  const panel = document.createElement("div");
  document.body.append(panel);
  panel.getBoundingClientRect = () => ({ left: 600, right: 920, top: 0, bottom: 800, width: 320, height: 800 });
  const edge = createFloatResize(panel, () => {});
  edge.update({ visible: true, width: 320, viewport: 1000 });
  const handle = panel.querySelector(".desk-panel__edge");
  const { min, max } = floatBounds(1000);

  key(handle, "Home");
  assert.equal(keptFloatWidth(), max);
  key(handle, "End");
  assert.equal(keptFloatWidth(), min);
  key(handle, "ArrowLeft");
  assert.equal(keptFloatWidth(), 336, "Left widens it a step from where it is drawn");

  key(handle, "Enter");
  const items = [...menuOf(handle).querySelectorAll('[role="menuitem"]')].map((b) => b.textContent);
  assert.deepEqual(items, ["Wider Notebook", "Narrower Notebook", "Reset widths"]);
});

// ---- the lines between Study's panes (SD-35, SD-36) -------------------------

const SCRIPTURE = { kind: "scripture" };

test("lineWords names each line by the panes beside it", () => {
  const { name, label, more, less, reset } = lineWords(2, 0);
  assert.deepEqual({ name, label, more, less, reset }, {
    name: "Resize left and right panes",
    label: "Pane widths",
    more: "Widen left pane",
    less: "Widen right pane",
    reset: "Reset widths",
  });
  assert.equal(lineWords(3, 0).name, "Resize left and middle panes");
  assert.equal(lineWords(3, 1).more, "Widen middle pane");
  assert.equal(lineWords(3, 1).less, "Widen right pane");
});

test("lineBounds is where dragLine stops the line: no pane under 280px", () => {
  const s = freshState();
  const available = 1000 + HANDLE;
  assert.deepEqual(lineBounds(s, SCRIPTURE, 0, available), { min: MIN_WIDTH, max: 1000 - MIN_WIDTH, value: 500 });
  const after = (dx) => columnWidths(dragLine(s, SCRIPTURE, 0, dx, available), SCRIPTURE, available);
  assert.deepEqual(after(-1e6), [MIN_WIDTH, 1000 - MIN_WIDTH]);
  assert.deepEqual(after(1e6), [1000 - MIN_WIDTH, MIN_WIDTH]);
  // Too little room for both: no line to move. No line there, or nothing measured.
  assert.equal(lineBounds(s, SCRIPTURE, 0, 2 * MIN_WIDTH - 1 + HANDLE), null);
  assert.equal(lineBounds(s, SCRIPTURE, 1, available), null);
  assert.equal(lineBounds(s, SCRIPTURE, 0, 0), null);
});

test("resetLine shares the two panes' room evenly again, and lineIsDefault says when there's nothing to reset", () => {
  const available = 1000 + HANDLE;
  let s = freshState();
  assert.equal(lineIsDefault(s, SCRIPTURE, 0), true);
  assert.equal(resetLine(s, SCRIPTURE, 0), s, "nothing to do");
  s = dragLine(s, SCRIPTURE, 0, 120, available);
  assert.equal(lineIsDefault(s, SCRIPTURE, 0), false);
  s = resetLine(s, SCRIPTURE, 0);
  assert.equal(lineIsDefault(s, SCRIPTURE, 0), true);
  assert.deepEqual(columnWidths(s, SCRIPTURE, available), [500, 500]);
});

test("SD-36: each pane count keeps its own widths, so three panes to two and back returns the three-pane sizes", () => {
  const available = 1200;
  let s = dragLine(freshState(), SCRIPTURE, 0, 100, available);
  const two = columnWidths(s, SCRIPTURE, available);
  s = setCount(s, SCRIPTURE, 3, { available });
  s = dragLine(s, SCRIPTURE, 1, -60, available);
  const three = columnWidths(s, SCRIPTURE, available);
  assert.notDeepEqual(three, columnWidths(setCount(freshState(), SCRIPTURE, 3, { available }), SCRIPTURE, available), "the three-pane sizes are the reader's");
  s = setCount(s, SCRIPTURE, 2, { available });
  assert.deepEqual(columnWidths(s, SCRIPTURE, available), two);
  s = setCount(s, SCRIPTURE, 3, { available });
  assert.deepEqual(columnWidths(s, SCRIPTURE, available), three);
});

/** A line between two panes, wired as desk-page.js wires it, over a state of its own. */
function paneLine(available = 1000 + HANDLE) {
  let s = freshState();
  const saved = [];
  const line = createPaneLine({
    index: 0,
    count: () => 2,
    bounds: () => {
      const b = lineBounds(s, SCRIPTURE, 0, available);
      if (!b) return null;
      const px = columnWidths(s, SCRIPTURE, available);
      return { ...b, next: px[1], room: px[0] + px[1] };
    },
    begin: () => s,
    drag: (base, dx) => { s = dragLine(base, SCRIPTURE, 0, dx, available); },
    end: (_, moved) => { if (moved) saved.push("drag"); },
    step: (px) => { s = dragLine(s, SCRIPTURE, 0, px, available); saved.push("step"); },
    reset: () => { s = resetLine(s, SCRIPTURE, 0); saved.push("reset"); },
    isDefault: () => lineIsDefault(s, SCRIPTURE, 0),
  });
  document.body.append(line.el);
  line.update();
  return { h: line.el, saved, widths: () => columnWidths(s, SCRIPTURE, available) };
}

const menuItems = (h) => [...menuOf(h).querySelectorAll('[role="menuitem"]')].map((b) => b.textContent);

test("a pane line says its panes' widths, and its arrow keys, Home and End move it within them", () => {
  resetDom();
  const { h, saved, widths } = paneLine();
  assert.equal(h.getAttribute("role"), "separator");
  assert.equal(h.getAttribute("aria-orientation"), "vertical");
  assert.equal(h.getAttribute("aria-label"), "Resize left and right panes");
  assert.equal(h.getAttribute("aria-valuemin"), "280");
  assert.equal(h.getAttribute("aria-valuemax"), "720");
  assert.equal(h.getAttribute("aria-valuenow"), "500");
  assert.equal(h.getAttribute("aria-valuetext"), "Left pane 50 percent, right pane 50 percent");
  key(h, "ArrowRight");
  assert.equal(h.getAttribute("aria-valuenow"), "520", "a small step");
  key(h, "ArrowLeft", { shiftKey: true });
  assert.equal(h.getAttribute("aria-valuenow"), "420", "Shift for a bigger one");
  key(h, "End");
  assert.deepEqual(widths(), [720, 280]);
  key(h, "Home");
  assert.deepEqual(widths(), [280, 720]);
  assert.equal(h.getAttribute("aria-valuetext"), "Left pane 28 percent, right pane 72 percent");
  assert.deepEqual(saved, ["step", "step", "step", "step"], "each step is kept");
});

test("a pane line's menu steps it and offers its reset only once it has moved; a drag is kept once, at its end", () => {
  resetDom();
  const { h, saved, widths } = paneLine();
  key(h, "Enter");
  assert.equal(menuOf(h)?.getAttribute("aria-label"), "Pane widths");
  assert.deepEqual(menuItems(h), ["Widen left pane", "Widen right pane"], "even: nothing to reset");
  menuOf(h).querySelector('[role="menuitem"]').click();
  assert.deepEqual(widths(), [600, 400]);
  key(h, "Enter");
  key(h, "Enter");
  assert.deepEqual(menuItems(h), ["Widen left pane", "Widen right pane", "Reset widths"]);
  [...menuOf(h).querySelectorAll('[role="menuitem"]')].find((b) => b.textContent === "Reset widths").click();
  assert.deepEqual(widths(), [500, 500]);
  assert.equal(h.getAttribute("aria-valuenow"), "500");
  key(h, "Enter");

  saved.length = 0;
  pointer(h, "pointerdown", 100, 100);
  pointer(h, "pointermove", 130, 100);
  assert.ok(document.documentElement.classList.contains("desk-ws--resizing"), "the page shows it is resizing");
  pointer(h, "pointermove", 160, 100);
  pointer(h, "pointerup", 160, 100);
  assert.deepEqual(widths(), [560, 440]);
  assert.equal(h.getAttribute("aria-valuenow"), "560");
  assert.deepEqual(saved, ["drag"]);
  assert.equal(document.documentElement.classList.contains("desk-ws--resizing"), false);
});
