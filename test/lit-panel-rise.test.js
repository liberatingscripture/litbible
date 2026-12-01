// test/lit-panel-rise.test.js
//
// A panel opened beside its trigger rises toward it on a first opening and
// comes at once when it takes another's place, a range grown or the next
// term (MO-02, queue Q194; global.css, .lit-panel--rise). happy-dom has no
// layout, so the trigger's box is a stand-in.

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { resetDom } from "./helpers/browser-env.mjs";

const { showPanel, closePanel } = await import("../src/scripts/lit-panel.js");

beforeEach(() => resetDom());
afterEach(() => closePanel({ force: true }));

/** A verse number well down the window, with room above and below it. */
function trigger() {
  const sup = document.createElement("sup");
  document.body.append(sup);
  sup.getBoundingClientRect = () => ({ left: 100, right: 110, top: 400, bottom: 414, width: 10, height: 14, x: 100, y: 400 });
  return sup;
}

const panel = () => document.createElement("div");
const rises = (el) => el.classList.contains("lit-panel--rise");

test("a first opening rises; a panel taking another's place comes at once", () => {
  const first = showPanel(trigger(), panel());
  assert.equal(rises(first), true);
  const next = showPanel(trigger(), panel());
  assert.equal(rises(next), false, "it took the first one's place");
  closePanel({ force: true });
  assert.equal(rises(showPanel(trigger(), panel())), true, "nothing was open");
});

test("a panel shown again after closing rises again", () => {
  const el = panel();
  showPanel(trigger(), el);
  showPanel(trigger(), panel());
  closePanel({ force: true });
  showPanel(trigger(), el);
  assert.equal(rises(el), true);
});

test("a panel its caller places never rises", () => {
  const el = showPanel(trigger(), panel(), { place: () => ({ left: 0, top: 0 }) });
  assert.equal(rises(el), false);
});
