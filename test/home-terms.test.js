// Home's twelve terms (BVJ, 2026-12-05; SITE-FEATHERBOA-BUILD.md, Q487):
// src/scripts/home-terms.js run over the markup it reads, with its clock (the
// wide dot's fill, a Web Animation) in the test's hands. On a computer, four
// sets of three that move on by themselves and start over after the fourth;
// Pause, a dot, or the reader's own sideways move stops them. On a phone a
// row the reader swipes, which never moves by itself.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resetDom } from "./helpers/browser-env.mjs";

const { startHomeTerms, SET_MS, PER_SET } = await import("../src/scripts/home-terms.js");

const PAGE = readFileSync(new URL("../src/pages/index.astro", import.meta.url), "utf8");
const SETS = 4;

/** A Web Animation the test finishes, holds, and reads. */
class Clock {
  constructor(el, keyframes, options) {
    this.el = el;
    this.keyframes = keyframes;
    this.options = options;
    this.playState = "running";
    this.finished = new Promise((resolve, reject) => {
      this.end = () => {
        this.playState = "finished";
        resolve(this);
      };
      this.reject = reject;
    });
  }
  play() {
    if (this.playState !== "idle") this.playState = "running";
  }
  pause() {
    if (this.playState !== "idle") this.playState = "paused";
  }
  cancel() {
    this.playState = "idle";
    this.reject(new DOMException("aborted", "AbortError"));
  }
}

/** The terms' markup, as index.astro writes what the script reads, and the script run over it. */
function setup({ wide = true, reduced = false, onScreen = true } = {}) {
  resetDom();
  const items = Array.from({ length: SETS * PER_SET }, (_, i) => `<li class="home-pair"><a href="/glossary/#t${i}">Term ${i}</a></li>`).join("");
  const dots = Array.from({ length: SETS }, (_, i) => `<button type="button" data-home-terms-dot${i ? "" : ' aria-current="true"'}><span><i></i></span></button>`).join("");
  document.body.innerHTML = `<section class="home-pairs" data-home-terms>
    <ul class="home-pairs__list" tabindex="0" data-home-terms-row>${items}</ul>
    <span data-home-terms-probe></span>
    <div class="home-pairs__controls"><button type="button" data-home-terms-pause><span data-home-terms-word>Pause</span></button><div>${dots}</div></div>
  </section>`;
  window.matchMedia = (query) => ({
    matches: query.includes("reduce") ? reduced : query.includes("820px") ? wide : false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
  const seen = { observer: null };
  window.IntersectionObserver = class {
    constructor(callback) {
      this.callback = callback;
      seen.observer = this;
    }
    observe() {
      this.callback([{ isIntersecting: onScreen }]);
    }
  };
  window.ResizeObserver = class {
    observe() {}
  };
  const clocks = [];
  window.HTMLElement.prototype.animate = function (keyframes, options) {
    const clock = new Clock(this, keyframes, options);
    clocks.push(clock);
    return clock;
  };
  const row = document.querySelector("[data-home-terms-row]");
  const scrolled = [];
  row.scrollTo = (o) => scrolled.push(o);
  const terms = startHomeTerms(document);
  return {
    terms,
    clocks,
    scrolled,
    row,
    box: document.querySelector("[data-home-terms]"),
    pause: document.querySelector("[data-home-terms-pause]"),
    word: document.querySelector("[data-home-terms-word]"),
    dots: [...document.querySelectorAll("[data-home-terms-dot]")],
    seen,
  };
}

const settle = () => new Promise((r) => setTimeout(r, 0));
/** The current set's time runs out. */
async function runOut(terms) {
  terms.clock.end();
  await settle();
}
/** Which dot is current, by aria-current. */
const current = (dots) => dots.findIndex((d) => d.getAttribute("aria-current") === "true");

beforeEach(() => {
  delete window.HTMLElement.prototype.animate;
});

test("the page holds twelve terms in four sets of three, and what the script reads", () => {
  const ids = PAGE.match(/const PAIR_IDS = \[([\s\S]*?)\];/)[1].match(/"[a-z-]+"/g);
  assert.equal(ids.length, SETS * PER_SET);
  for (const hook of ["data-home-terms>", "data-home-terms-row", "data-home-terms-probe", "data-home-terms-pause", "data-home-terms-word", "data-home-terms-dot"]) {
    assert.ok(PAGE.includes(hook), hook);
  }
  assert.match(PAGE, /const SETS = PAIR_IDS\.length \/ 3;/);
  assert.equal(SET_MS, 10000, "ten seconds a set (BVJ: “maybe 10 seconds instead of 12”)");
});

test("on a computer it moves on every set by itself, and starts over after the fourth", async () => {
  const { terms, dots, scrolled, box } = setup();
  assert.equal(terms.mode, "sets");
  assert.equal(box.dataset.mode, "sets");
  assert.equal(current(dots), 0);
  assert.equal(terms.clock.playState, "running", "it starts by itself, on screen");
  for (const next of [1, 2, 3, 0]) {
    await runOut(terms);
    assert.equal(terms.set, next);
    assert.equal(current(dots), next, "the current set's dot");
  }
  assert.equal(scrolled.at(-1).left, 0, "back at the first set");
  assert.equal(terms.stopped, false);
});

test("the wide dot's fill is the clock: ten seconds, even, on the current dot", () => {
  const { terms, dots } = setup();
  const { el, keyframes, options } = terms.clock;
  assert.ok(el === dots[0].querySelector("i"), "the first dot's fill");
  assert.equal(options.duration, SET_MS);
  assert.equal(options.easing, "linear");
  assert.deepEqual(keyframes.map((k) => k.clipPath), ["inset(0 100% 0 0)", "inset(0 0 0 0)"], "it fills from the left");
});

test("off screen, it waits, and starts when it comes into view", () => {
  const { terms, seen } = setup({ onScreen: false });
  assert.equal(terms.clock.playState, "paused");
  seen.observer.callback([{ isIntersecting: true }]);
  assert.equal(terms.clock.playState, "running");
});

test("a pointer moved over the row holds it, and its fill, until it leaves", async () => {
  const { terms, row } = setup();
  row.dispatchEvent(new PointerEvent("pointermove", { movementX: 0, movementY: 0 }));
  assert.equal(terms.clock.playState, "running", "the page scrolling the row under a pointer at rest doesn't hold it");
  row.dispatchEvent(new PointerEvent("pointermove", { movementX: 3, movementY: 1 }));
  assert.equal(terms.clock.playState, "paused");
  const held = terms.clock;
  row.dispatchEvent(new PointerEvent("pointerleave"));
  assert.ok(terms.clock === held, "the same clock goes on, from where it was");
  assert.equal(terms.clock.playState, "running");
});

test("Pause stops it and says Play; Play starts the set's time again", async () => {
  const { terms, pause, word, box } = setup();
  pause.click();
  assert.equal(terms.stopped, true);
  assert.equal(terms.clock, null);
  assert.equal(word.textContent, "Play");
  assert.ok(box.hasAttribute("data-stopped"));
  pause.click();
  assert.equal(word.textContent, "Pause");
  assert.equal(terms.clock.playState, "running");
  await runOut(terms);
  assert.equal(terms.set, 1);
});

test("a dot shows its set and stops the row there", async () => {
  const { terms, dots } = setup();
  dots[2].click();
  assert.equal(terms.set, 2);
  assert.equal(current(dots), 2);
  assert.equal(terms.stopped, true);
  assert.equal(terms.clock, null, "nothing moves on");
});

test("the reader's own sideways move stops it; a wheel down the page or Tab doesn't", () => {
  for (const [what, act, stops] of [
    ["a wheel down the page", (row) => row.dispatchEvent(new WheelEvent("wheel", { deltaY: 120 })), false],
    ["Tab through its links", (row) => row.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" })), false],
    ["a sideways wheel", (row) => row.dispatchEvent(new WheelEvent("wheel", { deltaX: 120 })), true],
    ["an arrow key", (row) => row.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" })), true],
    ["a press on the row", (row) => row.dispatchEvent(new PointerEvent("pointerdown")), true],
  ]) {
    const { terms, row } = setup();
    act(row);
    assert.equal(terms.stopped, stops, what);
  }
});

test("with reduced motion it starts stopped; played, it moves on at once and fills in steps", () => {
  const { terms, word, pause } = setup({ reduced: true });
  assert.equal(terms.stopped, true);
  assert.equal(terms.clock, null);
  assert.equal(word.textContent, "Play");
  pause.click();
  assert.equal(terms.clock.options.easing, "steps(4, end)");
});

test("on a phone it is a row the reader swipes: it never moves by itself, and nothing stops", () => {
  const { terms, box, row } = setup({ wide: false });
  assert.equal(terms.mode, "row");
  assert.equal(box.dataset.mode, "row");
  assert.equal(terms.clock, null);
  row.dispatchEvent(new WheelEvent("wheel", { deltaX: 120 }));
  assert.equal(terms.clock, null);
});

test("Pause carries its word, as every icon but six does", () => {
  assert.match(PAGE, /<button class="kit-btn kit-btn--plain home-pairs__pause" type="button" data-home-terms-pause>\s*<Icon name="pause" class="icon home-pairs__when-moving" \/>\s*<Icon name="play" class="icon home-pairs__when-stopped" \/>\s*<span data-home-terms-word>Pause<\/span>/);
});
