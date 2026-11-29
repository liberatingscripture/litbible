// Dragging a tab from one of Study's panes to another, driven (Audit 8,
// LG8-8 cut the drag from desk-page.js into desk/pane-move.js; Featherboa's
// Phase 9b made it a tab's: SD-32, SD-61). The rule (moveTab) is
// desk-study.test.js's; these hold the drag to it: the drop box, the label
// over nothing, Escape, a click that is not a drag, and what a drop asks for.

import { test } from "node:test";
import assert from "node:assert/strict";
import { resetDom, settle } from "./helpers/browser-env.mjs";

const { startTabMove } = await import("../src/scripts/desk/pane-move.js");

function page() {
  resetDom();
  const panesBox = document.body.appendChild(document.createElement("div"));
  panesBox.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600, right: 1000, bottom: 600 });
  const paneEls = [];
  for (const [index, left, width] of [[0, 0, 600], [1, 606, 394]]) {
    const el = panesBox.appendChild(document.createElement("section"));
    el.className = "desk-pane";
    el.dataset.pane = String(index);
    el.getBoundingClientRect = () => ({ left, top: 0, width, height: 600, right: left + width, bottom: 600 });
    paneEls.push(el);
  }
  // A tab in the left pane, with its ×.
  const tab = paneEls[0].appendChild(document.createElement("button"));
  tab.className = "kit-tab desk-tabrow__tab";
  tab.dataset.tab = "t2";
  tab.setPointerCapture = () => {};
  const x = tab.appendChild(document.createElement("span"));
  x.className = "desk-tabrow__x";
  const drop = panesBox.appendChild(document.createElement("div"));
  drop.hidden = true;
  const miss = panesBox.appendChild(document.createElement("div"));
  miss.hidden = true;
  const moved = [];
  const said = [];
  const clicks = [];
  tab.addEventListener("click", () => clicks.push("click"));
  // What lies under the pointer.
  let over = null;
  document.elementsFromPoint = () => (over ? [over] : []);
  const opts = {
    panesBox, from: 0, drop, miss, name: "Notes",
    paneName: (k) => `${["left", "right"][k]} pane`,
    move: (id, to) => moved.push([id, to]),
    announce: (t) => said.push(t),
  };
  tab.addEventListener("pointerdown", (ev) => startTabMove(ev, "t2", opts));
  const press = (on = tab) => {
    on.dispatchEvent(new PointerEvent("pointerdown", { button: 0, clientX: 100, clientY: 20, bubbles: true }));
    return {
      to(px, py, el) {
        over = el;
        tab.dispatchEvent(new PointerEvent("pointermove", { clientX: px, clientY: py, bubbles: true }));
      },
      up() { tab.dispatchEvent(new PointerEvent("pointerup", { bubbles: true })); },
    };
  };
  return { tab, x, paneEls, drop, miss, moved, said, clicks, press };
}

test("dropping a tab anywhere on another pane moves it there, and says so", () => {
  const { paneEls, drop, moved, said, press } = page();
  const drag = press();
  drag.to(800, 300, paneEls[1]);
  assert.equal(drop.hidden, false, "the drop box shows");
  assert.equal(drop.textContent, "Move to the right pane");
  assert.equal(drop.style.left, "606px", "over the pane a drop would move it to");
  assert.equal(drop.style.width, "394px");
  assert.ok(document.documentElement.classList.contains("desk-ws--moving"));
  drag.up();
  assert.deepEqual(moved, [["t2", 1]]);
  assert.deepEqual(said, ["Notes moved to the right pane."]);
  assert.equal(drop.hidden, true, "the box goes when the drag ends");
  assert.equal(document.documentElement.classList.contains("desk-ws--moving"), false);
});

test("over the tab's own pane, or over nothing, a label says where a tab can land and a drop moves nothing", () => {
  for (const where of ["own", "nothing"]) {
    const { paneEls, miss, drop, moved, said, press } = page();
    const drag = press();
    drag.to(300, 300, where === "own" ? paneEls[0] : null);
    assert.equal(miss.hidden, false, where);
    assert.equal(miss.textContent, "Drop on another pane to move this tab");
    assert.equal(drop.hidden, true);
    drag.up();
    assert.deepEqual(moved, []);
    assert.deepEqual(said, ["Notes not moved."]);
    assert.equal(miss.hidden, true);
  }
});

test("a press that never moves 5px is a click, and Escape drops nothing", () => {
  const { paneEls, moved, said, press } = page();
  const still = press();
  still.to(102, 21, paneEls[1]);
  still.up();
  assert.deepEqual(moved, []);
  assert.equal(said.length, 0, "nothing to say for a click");
  const drag = press();
  drag.to(800, 300, paneEls[1]);
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  drag.up();
  assert.deepEqual(moved, []);
  assert.equal(document.documentElement.classList.contains("desk-ws--moving"), false);
});

test("a press on a tab's × starts no drag", () => {
  const { x, paneEls, moved, press } = page();
  const drag = press(x);
  drag.to(800, 300, paneEls[1]);
  drag.up();
  assert.deepEqual(moved, []);
  assert.equal(document.documentElement.classList.contains("desk-ws--moving"), false);
});

test("the click a drag ends with chooses nothing, and the reader's next click does", async () => {
  const { tab, paneEls, clicks, press } = page();
  const drag = press();
  drag.to(800, 300, paneEls[1]);
  drag.up();
  tab.click(); // the browser's, in the same turn as the pointerup
  assert.deepEqual(clicks, [], "swallowed");
  const again = press();
  again.to(800, 300, paneEls[1]);
  again.up();
  await settle(10); // a drag that brought no click
  tab.click();
  assert.deepEqual(clicks, ["click"], "the reader's own");
});
