// The lock on a Read page line keeps its word, "Follow," wherever the line
// holds it (E269's rule, CT-19), and gives it up only where the word would
// wrap what is beside it onto a second row or push the line past its end
// (`fit`, follow-lock.js). E273: the line's own height said nothing, since
// the lock's padding alone may set it. Beside the Footnotes tab's small
// heading the line was always taller with the word, so the word always went,
// with room to spare (BVJ, 2026-12-07: "Look how much room there is").
//
// happy-dom lays nothing out, so each case gives the line and the heading
// the sizes a browser would, with the word shown and without it.

import { test } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";

const { createFollowLock } = await import("../src/scripts/desk/follow-lock.js");

const BARE = "desk-follow--bare";

/**
 * A line holding a heading and the lock, sized as a browser would size it.
 * @param {{ width?: number, flex?: boolean, line: (word: boolean) => number,
 *   head: (word: boolean) => number, scroll?: (word: boolean) => number }} sizes
 *   heights (and the line's scrolled width) with the word shown or not
 */
function lineWith({ width = 300, flex = true, line: lineHeight, head: headHeight, scroll }) {
  const line = document.createElement("div");
  if (flex) line.style.display = "flex";
  const head = document.createElement("h3");
  head.textContent = "Footnotes on John 1";
  const lock = createFollowLock({ onToggle() {} });
  line.append(head, lock.el);
  document.body.append(line);
  const word = () => !lock.el.classList.contains(BARE);
  const box = (height) => ({ x: 0, y: 0, top: 0, left: 0, right: width, bottom: height, width, height });
  line.getBoundingClientRect = () => box(lineHeight(word()));
  head.getBoundingClientRect = () => box(headHeight(word()));
  Object.defineProperty(line, "clientWidth", { get: () => width });
  Object.defineProperty(line, "clientHeight", { get: () => lineHeight(word()) });
  Object.defineProperty(line, "scrollWidth", { get: () => (scroll ? scroll(word()) : width) });
  return { line, lock };
}

test("a line made taller only by the lock's own padding keeps the word (E273)", () => {
  // The Footnotes heading's line: an 18px heading, and the lock 26px with its
  // word and padding, 16px bare. The heading never wraps.
  const { line, lock } = lineWith({ line: (word) => (word ? 26 : 18), head: () => 18 });
  lock.fit();
  assert.equal(lock.el.classList.contains(BARE), false, "the word shows");
  line.remove();
});

test("a word that wraps the heading beside it onto a second row goes", () => {
  const { line, lock } = lineWith({ line: (word) => (word ? 36 : 26), head: (word) => (word ? 36 : 18) });
  lock.fit();
  assert.equal(lock.el.classList.contains(BARE), true, "the lock alone");
  line.remove();
});

test("a word that pushes the line past its end goes", () => {
  const { line, lock } = lineWith({ line: () => 26, head: () => 18, scroll: (word) => (word ? 340 : 300) });
  lock.fit();
  assert.equal(lock.el.classList.contains(BARE), true, "the lock alone");
  line.remove();
});

test("a line with room for both keeps the word, and a narrower one then takes it away", () => {
  let narrow = false;
  const { line, lock } = lineWith({
    line: (word) => (word && narrow ? 36 : 26),
    head: (word) => (word && narrow ? 36 : 18),
  });
  lock.fit();
  assert.equal(lock.el.classList.contains(BARE), false, "the word shows");
  narrow = true;
  lock.fit();
  assert.equal(lock.el.classList.contains(BARE), true, "the lock alone once the heading would wrap");
  narrow = false;
  lock.fit();
  assert.equal(lock.el.classList.contains(BARE), false, "the word back with the room");
  line.remove();
});

test("a line that isn't a flex row (a draft's sentence) keeps the word", () => {
  const { line, lock } = lineWith({ flex: false, line: () => 40, head: () => 18 });
  lock.el.classList.add(BARE);
  lock.fit();
  assert.equal(lock.el.classList.contains(BARE), false, "the word shows");
  line.remove();
});
