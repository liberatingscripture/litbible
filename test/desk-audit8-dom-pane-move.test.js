// Dragging one of Study's tabs, driven (Audit 8, LG8-8 cut the drag from
// desk-page.js into desk/pane-move.js; Featherboa's Phase 9b made it a tab's:
// SD-32, SD-61; along its row, Q457). The rules (moveTab, dropTab) are
// desk-study.test.js's and desk-study-drawing.test.js's; these hold the drag
// to them: the line between two tabs, the line at the end of another pane's
// row with its words (Q466), the label over nothing,
// the tab in the pointer's hand (Q459), the new pane at the right edge (Q461),
// Escape, a click that is not a drag, and what a drop asks for.
//
// happy-dom lays nothing out, so each pane, row, and tab is handed its box.

import { test } from "node:test";
import assert from "node:assert/strict";
import { resetDom, settle } from "./helpers/browser-env.mjs";

const { startTabMove } = await import("../src/scripts/desk/pane-move.js");

const box = (left, top, width, height) => () => ({ left, top, width, height, right: left + width, bottom: top + height });

/**
 * Two panes, 0 to 600 and 606 to 1000. The left one's row holds t1, t2 (the
 * one dragged), and t3, 100px each from 10, 4px apart, then t4 folded away;
 * the right one's holds t5 and t6, from 616. `one` leaves out the right pane.
 * `adds`: the page can add a pane at the right (Q461), and says it did unless
 * `refuses`; the panes then show 1000 by 600.
 */
function page({ one = false, adds = false, refuses = false } = {}) {
  resetDom();
  const panesBox = document.body.appendChild(document.createElement("div"));
  panesBox.getBoundingClientRect = box(0, 0, 1000, 600);
  const paneEls = [];
  const rows = [];
  const tabs = {};
  for (const [index, left, width, names] of [[0, 0, 600, ["t1", "t2", "t3", "t4"]], [1, 606, 394, ["t5", "t6"]]].slice(0, one ? 1 : 2)) {
    const el = panesBox.appendChild(document.createElement("section"));
    el.className = "desk-pane";
    el.dataset.pane = String(index);
    el.getBoundingClientRect = box(left, 0, width, 600);
    paneEls.push(el);
    const row = el.appendChild(document.createElement("div"));
    row.className = "desk-tabrow";
    rows.push(row);
    names.forEach((id, i) => {
      const b = row.appendChild(document.createElement("button"));
      b.className = "kit-tab desk-tabrow__tab";
      b.dataset.tab = id;
      b.getBoundingClientRect = box(left + 10 + i * 104, 4, 100, 32);
      tabs[id] = b;
    });
  }
  tabs.t4.hidden = true;
  const tab = tabs.t2;
  tab.setPointerCapture = () => {};
  const x = tab.appendChild(document.createElement("span"));
  x.className = "desk-tabrow__x";
  const [line, drop, miss, held, peek] = [0, 1, 2, 3, 4].map(() => {
    const mark = panesBox.appendChild(document.createElement("div"));
    mark.hidden = true;
    return mark;
  });
  const moved = [];
  const added = [];
  const said = [];
  const clicks = [];
  tab.addEventListener("click", () => clicks.push("click"));
  // What lies under the pointer.
  let over = null;
  document.elementsFromPoint = () => (over ? [over] : []);
  let answer = { place: 3, of: 4 };
  const opts = {
    panesBox, from: 0, line, drop, miss, held, name: "Notes",
    missed: "Drop along this row or on another pane to move this tab",
    paneName: (k) => `${["left", "right"][k]} pane`,
    move: (id, to, place) => {
      moved.push([id, to, place]);
      return answer;
    },
    announce: (t) => said.push(t),
  };
  if (adds) {
    Object.assign(opts, { peek, newPane: (id) => added.push(id) && !refuses });
    for (const [k, v] of Object.entries({ clientWidth: 1000, clientHeight: 600 })) Object.defineProperty(panesBox, k, { configurable: true, value: v });
  }
  /** The marks that show: the line, the words over another pane, the label, the new pane, or none. */
  const marks = () => Object.entries({ line, drop, miss, peek }).filter(([, m]) => !m.hidden).map(([k]) => k);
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
  return { tab, tabs, rows, x, paneEls, line, drop, miss, held, peek, marks, moved, added, said, clicks, press, answers: (a) => { answer = a; } };
}

test("dropping a tab anywhere on another pane moves it to the end of its row, where the line stands, and says so (Q466)", () => {
  const { paneEls, line, drop, marks, moved, said, press } = page();
  const drag = press();
  drag.to(800, 300, paneEls[1]);
  assert.deepEqual(marks(), ["line", "drop"], "the line, and words by the tab");
  assert.deepEqual([line.style.left, line.style.top, line.style.height], ["822px", "4px", "32px"], "past the row's last tab, as tall as the tabs");
  assert.equal(drop.textContent, "Move to right pane");
  assert.deepEqual([drop.style.width, drop.style.height], ["", ""], "nothing covers the pane");
  assert.ok(document.documentElement.classList.contains("desk-ws--moving"));
  drag.up();
  assert.deepEqual(moved, [["t2", 1, null]], "to the pane's end");
  assert.deepEqual(said, ["Notes moved to the right pane."]);
  assert.deepEqual(marks(), [], "both go when the drag ends");
  assert.equal(document.documentElement.classList.contains("desk-ws--moving"), false);
});

test("over a pane whose row shows no tab, the words alone say where it goes (Q466)", () => {
  const { tabs, paneEls, drop, marks, moved, press } = page();
  tabs.t5.hidden = tabs.t6.hidden = true;
  const drag = press();
  drag.to(800, 300, paneEls[1]);
  assert.deepEqual(marks(), ["drop"]);
  assert.equal(drop.textContent, "Move to right pane");
  drag.up();
  assert.deepEqual(moved, [["t2", 1, null]]);
});

test("over the tab's own pane, or over nothing, a label says where a tab can land and a drop moves nothing", () => {
  for (const where of ["own", "nothing"]) {
    const { paneEls, miss, marks, moved, said, press } = page();
    const drag = press();
    drag.to(300, 300, where === "own" ? paneEls[0] : null);
    assert.deepEqual(marks(), ["miss"], where);
    assert.equal(miss.textContent, "Drop along this row or on another pane to move this tab");
    drag.up();
    assert.deepEqual(moved, []);
    assert.deepEqual(said, ["Notes not moved."]);
    assert.deepEqual(marks(), []);
  }
});

test("the label stays inside the panes, above the pointer at their foot, so it never makes them scroll", () => {
  const { paneEls, miss, press } = page();
  const panesBox = paneEls[0].parentElement;
  for (const [node, sizes] of [[panesBox, { clientWidth: 1000, clientHeight: 600 }], [miss, { offsetWidth: 300, offsetHeight: 30 }]]) {
    for (const [k, v] of Object.entries(sizes)) Object.defineProperty(node, k, { configurable: true, value: v });
  }
  const at = () => [miss.style.left, miss.style.top];
  const drag = press();
  drag.to(300, 300, paneEls[0]);
  assert.deepEqual(at(), ["314px", "324px"], "under the tab, which reaches 16px below the grip");
  drag.to(980, 300, null);
  assert.deepEqual(at(), ["700px", "324px"]);
  drag.to(980, 590, null);
  assert.deepEqual(at(), ["700px", "536px"]);
});

test("over another pane the words are by the tab in hand, inside the panes, so they never cover it or make the panes scroll (Q459, Q466)", () => {
  const { paneEls, drop, press } = page();
  const panesBox = paneEls[0].parentElement;
  for (const [node, sizes] of [[panesBox, { clientWidth: 1000, clientHeight: 600 }], [drop, { offsetWidth: 140, offsetHeight: 30 }]]) {
    for (const [k, v] of Object.entries(sizes)) Object.defineProperty(node, k, { configurable: true, value: v });
  }
  const drag = press();
  const at = () => [drop.style.left, drop.style.top];
  drag.to(706, 300, paneEls[1]);
  assert.deepEqual(at(), ["720px", "324px"], "under the tab, which reaches 16px below the grip");
  drag.to(980, 590, paneEls[1]);
  assert.deepEqual(at(), ["860px", "536px"], "over it at the panes' foot, and inside their right edge");
});

test("at the panes' right edge a new pane peeks in, and a tab let go there is in a pane of its own (Q461)", () => {
  const { rows, paneEls, peek, marks, moved, added, said, press } = page({ adds: true });
  const drag = press();
  drag.to(950, 300, paneEls[1]);
  assert.deepEqual(marks(), ["line", "drop"], "50px from the edge is still the pane");
  drag.to(975, 300, paneEls[1]);
  assert.deepEqual(marks(), ["peek"], "within 32px of it, the new pane");
  assert.equal(peek.textContent, "New pane");
  assert.deepEqual([peek.style.left, peek.style.top, peek.style.width, peek.style.height], ["880px", "0px", "120px", "600px"], "over the panes' right end, as tall as they are");
  const face = peek.firstElementChild;
  drag.to(890, 300, paneEls[1]);
  assert.deepEqual(marks(), ["peek"], "it stays while the pointer is over it");
  assert.ok(peek.firstElementChild === face, "made once, so it slides in once");
  drag.to(870, 300, paneEls[1]);
  assert.deepEqual(marks(), ["line", "drop"], "off it, the pane again");
  drag.to(990, 20, rows[1]);
  assert.deepEqual(marks(), ["peek"], "the edge wins over a row of tabs");
  drag.to(1010, 300, null);
  assert.deepEqual(marks(), ["peek"], "and past the edge counts");
  drag.up();
  assert.deepEqual([added, moved], [["t2"], []]);
  assert.deepEqual(said, ["Notes moved to a new pane at the right."]);
  assert.deepEqual(marks(), []);
});

test("where no pane can be added the edge is like anywhere else, above or below the panes isn't the edge, and a refused drop says so (Q461)", () => {
  {
    const { paneEls, peek, marks, press } = page();
    Object.defineProperty(paneEls[0].parentElement, "clientWidth", { configurable: true, value: 1000 });
    const drag = press();
    drag.to(990, 300, paneEls[1]);
    assert.deepEqual(marks(), ["line", "drop"]);
    assert.equal(peek.hidden, true);
    drag.up();
  }
  const { paneEls, marks, added, said, press } = page({ adds: true, refuses: true });
  const drag = press();
  drag.to(990, 650, null);
  assert.deepEqual(marks(), ["miss"], "below the panes");
  drag.to(990, -10, null);
  assert.deepEqual(marks(), ["miss"], "above them");
  drag.to(990, 300, paneEls[1]);
  assert.deepEqual(marks(), ["peek"]);
  drag.up();
  assert.deepEqual(added, ["t2"]);
  assert.deepEqual(said, ["Notes not moved."]);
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

test("along its own row, a line stands where the tab would land, and letting go puts it there", () => {
  const cases = [
    // Past the middle of the last tab that shows: after it, before the folded one.
    [330, { at: 2, after: "t3" }, "320px"],
    // Anywhere past the row's tabs (its “3 more” and More): the same place.
    [590, { at: 2, after: "t3" }, "320px"],
    // Before the middle of the first: ahead of it.
    [40, { at: 0, after: null }, "8px"],
    [2, { at: 0, after: null }, "8px"],
  ];
  for (const [px, place, left] of cases) {
    const { rows, line, marks, moved, said, press } = page();
    const drag = press();
    drag.to(px, 20, rows[0]);
    assert.deepEqual(marks(), ["line"], String(px));
    assert.deepEqual([line.style.left, line.style.top, line.style.height], [left, "4px", "32px"], "as tall as the tabs");
    drag.up();
    assert.deepEqual(moved, [["t2", 0, place]]);
    assert.deepEqual(said, ["Notes moved to place 3 of 4."]);
    assert.deepEqual(marks(), []);
  }
});

test("over its own place in the row, nothing would move: no line, and letting go says so", () => {
  // From the middle of the tab before it to the middle of the one after.
  for (const px of [62, 114, 160, 214, 260]) {
    const { rows, marks, moved, said, press } = page();
    const drag = press();
    drag.to(px, 20, rows[0]);
    assert.deepEqual(marks(), ["miss"], String(px));
    drag.up();
    assert.deepEqual(moved, []);
    assert.deepEqual(said, ["Notes not moved."]);
  }
});

test("on another pane's row it lands between the tabs there, before the first, or after the last", () => {
  for (const [px, place, left] of [[610, { at: 0, after: null }, "614px"], [700, { at: 1, after: "t5" }, "718px"], [980, { at: 2, after: "t6" }, "822px"]]) {
    const { rows, line, marks, moved, said, press } = page();
    const drag = press();
    drag.to(px, 20, rows[1]);
    assert.deepEqual(marks(), ["line"]);
    assert.equal(line.style.left, left);
    drag.up();
    assert.deepEqual(moved, [["t2", 1, place]]);
    assert.deepEqual(said, ["Notes moved to the right pane, place 3 of 4."]);
  }
});

test("the marks follow the pointer, and a pane scrolled along still has its line in place", () => {
  const { rows, paneEls, line, marks, press } = page();
  const panesBox = paneEls[0].parentElement;
  const drag = press();
  drag.to(330, 20, rows[0]);
  assert.deepEqual(marks(), ["line"]);
  drag.to(800, 300, paneEls[1]);
  assert.deepEqual(marks(), ["line", "drop"]);
  drag.to(300, 300, paneEls[0]);
  assert.deepEqual(marks(), ["miss"]);
  panesBox.scrollLeft = 50;
  drag.to(330, 20, rows[0]);
  assert.deepEqual(marks(), ["line"]);
  assert.equal(line.style.left, "370px");
});

test("in the only pane, a tab goes along its row and nowhere else", () => {
  const { rows, paneEls, marks, moved, press } = page({ one: true });
  const drag = press();
  drag.to(300, 300, paneEls[0]);
  assert.deepEqual(marks(), ["miss"]);
  drag.to(330, 20, rows[0]);
  drag.up();
  assert.deepEqual(moved, [["t2", 0, { at: 2, after: "t3" }]]);
});

test("a drop the page couldn't make says the tab didn't move", () => {
  const { rows, said, press, answers } = page();
  answers(null);
  const drag = press();
  drag.to(330, 20, rows[0]);
  drag.up();
  assert.deepEqual(said, ["Notes not moved."]);
});

test("Escape or a canceled pointer along the row drops nothing, and the release after Escape opens nothing", async () => {
  const { tab, rows, marks, moved, said, clicks, press } = page();
  let drag = press();
  drag.to(330, 20, rows[0]);
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  assert.deepEqual(marks(), []);
  drag.to(340, 20, rows[0]);
  assert.deepEqual(marks(), [], "the drag is over");
  drag.up();
  tab.click(); // the click the release brings
  assert.deepEqual([moved, said, clicks], [[], [], []]);
  await settle(10);
  tab.click();
  assert.deepEqual(clicks, ["click"], "the reader's own");
  drag = press();
  drag.to(330, 20, rows[0]);
  tab.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true }));
  drag.up();
  assert.deepEqual([marks(), moved, said], [[], [], []]);
});

test("held, the tab itself is in the pointer's hand: it goes where the pointer goes, and is gone however the drag ends (Q459)", () => {
  const { tab, rows, paneEls, held, moved, press } = page();
  tab.prepend("Notes");
  const looks = {
    drop: { open: false, away: false },
    nothing: { open: true, away: false },
    Escape: { open: true, away: true },
    cancel: { open: false, away: true },
  };
  for (const end of ["drop", "nothing", "Escape", "cancel"]) {
    tab.setAttribute("aria-selected", String(looks[end].open));
    rows[0].classList.toggle("kit-tabs--away", looks[end].away);
    const drag = press();
    drag.to(102, 21, rows[0]);
    assert.equal(held.hidden, true, "a press isn't a drag until it has moved 5px");
    drag.to(330, 20, rows[0]);
    assert.equal(held.hidden, false);
    assert.equal(held.style.translate, "330px 20px", "at the pointer");
    assert.ok(tab.classList.contains("desk-tabrow__tab--moving"), "its own place is kept, empty");
    // A copy of the tab, lying over it, that lifts from where it was gripped.
    const lifted = held.querySelector(".desk-ws__held-tab");
    assert.deepEqual([lifted.style.left, lifted.style.top, lifted.style.width, lifted.style.height], ["14px", "-16px", "100px", "32px"]);
    assert.equal(lifted.style.transformOrigin, "-14px 16px");
    const copy = lifted.querySelector(".kit-tab");
    assert.equal(copy.textContent, "Notes");
    // Nothing a screen reader, the row, or a key could take for the tab itself.
    assert.deepEqual(["id", "role", "tabindex", "data-tab", "aria-selected", "aria-controls"].filter((n) => copy.hasAttribute(n)), []);
    assert.equal(copy.classList.contains("desk-tabrow__tab"), false);
    assert.equal(held.children.length, 1);
    // An open tab is drawn open, in the ink or the green its row has.
    const { open, away } = looks[end];
    assert.deepEqual([copy.classList.contains("kit-tab--on"), lifted.classList.contains("kit-tabs--away")], [open, away], end);
    drag.to(end === "nothing" ? 300 : 800, 300, end === "nothing" ? null : paneEls[1]);
    assert.equal(held.style.translate, `${end === "nothing" ? 300 : 800}px 300px`, "over anything");
    assert.ok(held.querySelector(".desk-ws__held-tab") === lifted, "taken in hand once, so it lifts once");
    if (end === "Escape") document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    if (end === "cancel") tab.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true }));
    if (end === "drop" || end === "nothing") drag.up();
    assert.deepEqual([held.hidden, held.children.length], [true, 0], end);
    assert.equal(tab.classList.contains("desk-tabrow__tab--moving"), false, end);
    if (end === "Escape") drag.up();
  }
  assert.equal(moved.length, 1);
});
