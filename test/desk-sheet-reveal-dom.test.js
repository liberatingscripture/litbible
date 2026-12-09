// E298: parts put on a sheet from Study's Search tab are brought into view
// where the sheet shows, and the last is chosen (BVJ, 2026-12-08: "it would
// make more sense ... to bring the place on the sheet where it was added into
// view on the screen"). The Search tab asks (`askReveal`, sheet-reveal.js)
// and the editor showing that sheet takes the ask once the parts are drawn:
// opened for it, or open beside the search already. The editor is driven in
// a browser DOM over the real notebook store on fake-indexeddb, as in
// desk-audit8-dom-sheets-editor.test.js; a second store on the same database
// is another pane's write. happy-dom has no layout, so the scroller and the
// part are given their boxes.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { addModule, createSheet, makeModule, planSheetChange } from "../src/lib/desk-sheets.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
// An open channel keeps node alive; the stores here are never closed.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};

const { openStore } = await import("../src/scripts/desk/store.js");
const { createSheetEditor } = await import("../src/scripts/desk/sheets/sheet-editor.js");
const { askReveal, takeReveal, REVEAL_WAIT_MS } = await import("../src/scripts/desk/sheets/sheet-reveal.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const here = await openStore({ ctx });
const other = await openStore({ ctx });

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

/** What the Search tab writes: parts added to the stored sheet, as another pane's change. */
const addElsewhere = (id, parts) =>
  other.change(async ({ get }) => planSheetChange(await get(id), (s) => parts.reduce((acc, m) => addModule(acc, m, acc.modules.length, opCtx()), s)));

let editor = null;
afterEach(() => {
  editor?.destroy();
  editor = null;
  askReveal(null, []);
});

/**
 * The editor on a new sheet of `modules`, inside a box that scrolls, whose
 * scrolling is recorded: the pane's body, 800px tall from the window's top.
 */
async function editorOn(modules) {
  const sheet = createSheet({ title: "Study", modules }, opCtx());
  await here.save(sheet);
  let shown = sheet.id;
  editor = createSheetEditor({ store: here, ctx, idSuffix: "r", getSheet: () => shown, setSheet: (id) => { shown = id; }, askFirst: false });
  const box = document.createElement("div");
  box.style.overflowY = "auto";
  let top = 0;
  const moves = [];
  Object.defineProperty(box, "scrollTop", { get: () => top, set: (v) => { moves.push(v - top); top = v; }, configurable: true });
  box.getBoundingClientRect = () => ({ top: 0, bottom: 800, height: 800, left: 0, right: 800, width: 800 });
  box.append(editor.el);
  document.body.replaceChildren(box);
  await until(() => editor.el.querySelector(".desk-sheet__title"), 3000, "the sheet");
  const card = (m) => editor.el.querySelector(`[data-module-id="${m.id}"]`);
  return { sheet, box, moves, card };
}

/** Give a part's card its place in the window. */
const at = (el, top, bottom) => {
  el.getBoundingClientRect = () => ({ top, bottom, height: bottom - top, left: 0, right: 600, width: 600 });
  return el;
};

test("parts added to a sheet beside the search are chosen and brought into view, the sheet's scroller alone moving", async () => {
  const opening = makeModule("text", { html: "<p>Opening</p>" });
  const { sheet, card, moves } = await editorOn([opening]);
  const q = makeModule("question", { html: "<p>What do you notice?</p>" });
  // The Search tab asks once its write has landed; this editor hears the
  // write and draws the part, then takes the ask.
  askReveal(sheet.id, [q.id]);
  assert.equal(moves.length, 0, "nothing moves for a part not drawn yet");
  // Its card is drawn below the window by the refresh the write brings,
  // and measured in the same task as it is drawn.
  const scrollBefore = window.scrollY;
  const proto = window.HTMLElement.prototype;
  const realRect = proto.getBoundingClientRect;
  proto.getBoundingClientRect = function () {
    return this.dataset?.moduleId === q.id ? { top: 1500, bottom: 1600, height: 100, left: 0, right: 600, width: 600 } : realRect.call(this);
  };
  try {
    await addElsewhere(sheet.id, [q]);
    await until(() => card(q)?.hasAttribute("data-chosen"), 3000, "the added part chosen");
  } finally {
    proto.getBoundingClientRect = realRect;
  }
  assert.equal(card(opening).hasAttribute("data-chosen"), false, "only the added part is chosen");
  assert.equal(moves.length, 1, "the sheet's scroller moved once");
  // Its top goes a quarter of the way down the 768px window (192px).
  assert.equal(moves[0], 1500 - 192);
  assert.equal(window.scrollY, scrollBefore, "the page itself didn't scroll");
  assert.equal(takeReveal(sheet.id, () => true), null, "the ask was taken once");
});

test("a part already drawn when the ask comes is taken at once; one high in view moves nothing, one low in view comes up", async () => {
  const q = makeModule("question", { html: "<p>Who speaks?</p>" });
  const { sheet, card, moves } = await editorOn([q]);
  at(card(q), 100, 200);
  askReveal(sheet.id, [q.id]);
  assert.equal(card(q).hasAttribute("data-chosen"), true);
  assert.deepEqual(moves, [], "above the quarter line already: no scroll");
  // Wholly in view but at the window's foot, it comes up to the line (BVJ,
  // 2026-12-08: “higher on the screen, not right at the bottom”).
  at(card(q), 600, 700);
  askReveal(sheet.id, [q.id]);
  assert.deepEqual(moves, [600 - 192]);
});

test("an ask for another sheet, or one past its wait, chooses nothing and moves nothing", async (t) => {
  const q = makeModule("question", { html: "<p>Who listens?</p>" });
  const { sheet, card, moves } = await editorOn([q]);
  at(card(q), 1500, 1600);
  askReveal("another-sheet", [q.id]);
  assert.equal(card(q).hasAttribute("data-chosen"), false);
  // Past its wait: the ask is dropped by the next draw that could take it.
  const realNow = Date.now;
  askReveal("not-yet", ["nothing"]);
  askReveal(sheet.id, ["not-drawn-yet"]);
  t.after(() => { Date.now = realNow; });
  Date.now = () => realNow() + REVEAL_WAIT_MS + 1;
  const late = makeModule("question", { html: "<p>Late</p>" });
  await addElsewhere(sheet.id, [late]);
  await until(() => card(late), 3000, "the late part drawn");
  await settle(20);
  assert.equal(card(late).hasAttribute("data-chosen"), false);
  assert.deepEqual(moves, []);
});

test("the part is held where it was brought while the words above it arrive, until the reader's own hand", async (t) => {
  // A ResizeObserver the test fires: the page growing as passages' words come.
  const observers = [];
  const Real = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class {
    constructor(fn) {
      this.fn = fn;
      observers.push(this);
    }
    observe() {}
    unobserve() {}
    disconnect() {
      this.gone = true;
    }
  };
  t.after(() => {
    globalThis.ResizeObserver = Real;
  });
  const opening = makeModule("text", { html: "<p>Opening</p>" });
  const q = makeModule("question", { html: "<p>What changed?</p>" });
  const { sheet, box, card } = await editorOn([opening, q]);
  let above = 0;
  card(q).getBoundingClientRect = () => {
    const top = 1500 + above - box.scrollTop;
    return { top, bottom: top + 100, height: 100, left: 0, right: 600, width: 600 };
  };
  const before = observers.length;
  askReveal(sheet.id, [q.id]);
  const hold = observers.slice(before);
  assert.equal(hold.length, 1, "one watch while it is held");
  assert.equal(card(q).getBoundingClientRect().top, 192, "a quarter of the way down");
  above = 300; // the words of the passages above it arrive
  hold[0].fn([]);
  assert.equal(card(q).getBoundingClientRect().top, 192, "put back where it was brought");
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  assert.equal(hold[0].gone, true, "the reader's key ends the hold");
});
