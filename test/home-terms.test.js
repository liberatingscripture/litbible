// Home's twelve terms (BVJ, 2026-12-05; SITE-FEATHERBOA-BUILD.md, Q487):
// src/scripts/home-terms.js run over the markup it reads, with its clock (the
// wide dot's fill, a Web Animation) in the test's hands. On a computer, four
// sets of three that move on by themselves and start over after the fourth
// (on a tablet held upright, six sets of two; Q489); Pause, a dot, or the
// reader's own sideways move stops them. On a phone a row of cards the
// reader swipes, which never moves by itself (Q488).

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
function setup({ wide = true, two = false, reduced = false, onScreen = true, fit = null } = {}) {
  resetDom();
  const items = Array.from({ length: SETS * PER_SET }, (_, i) => `<li class="home-pair"><a href="/glossary/#t${i}">Term ${i}</a></li>`).join("");
  // As the page draws them: a dot for each set of two, the last two hidden.
  const dots = Array.from({ length: (SETS * PER_SET) / 2 }, (_, i) => `<button type="button" data-home-terms-dot${i ? "" : ' aria-current="true"'}${i >= SETS ? " hidden" : ""}><span><i></i></span></button>`).join("");
  document.body.innerHTML = `<section class="home-pairs" data-home-terms>
    <ul class="home-pairs__list" tabindex="0" data-home-terms-row>${items}</ul>
    <span data-home-terms-probe></span>
    <div class="home-pairs__controls"><button type="button" data-home-terms-pause><span data-home-terms-word>Pause</span></button><div>${dots}</div></div>
  </section>`;
  window.matchMedia = (query) => ({
    matches: query.includes("reduce") ? reduced : query.includes("820px") ? wide : query.includes("700px") ? two : false,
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
  if (fit) {
    // The section's width, and one pair's least width with the sets' gap.
    Object.defineProperty(document.querySelector("[data-home-terms]"), "clientWidth", { value: fit.box, configurable: true });
    Object.defineProperty(document.querySelector("[data-home-terms-probe]"), "offsetWidth", { value: fit.probe, configurable: true });
  }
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

/**
 * The reader's row laid out as a phone draws it: 400px wide, cards 200px
 * wide with no gap, the first in the middle at no scroll (the row's padding,
 * 100px either side), and each frame run at once.
 */
function rowLaidOut(row) {
  window.requestAnimationFrame = (fn) => (fn(), 0);
  const cards = [...row.children];
  cards.forEach((card, i) => {
    Object.defineProperty(card, "offsetLeft", { value: 100 + i * 200, configurable: true });
    Object.defineProperty(card, "offsetWidth", { value: 200, configurable: true });
  });
  let left = 0;
  Object.defineProperty(row, "clientWidth", { value: 400, configurable: true });
  Object.defineProperty(row, "scrollLeft", { get: () => left, set: (v) => (left = v), configurable: true });
  /** Each card's `--peek` and the edge it keeps still, with the row scrolled to `to`. */
  return (to) => {
    left = to;
    row.dispatchEvent(new Event("scroll"));
    return cards.map((card) => [card.style.getPropertyValue("--peek"), card.style.getPropertyValue("--peek-from")]);
  };
}

test("Q488: on a phone each pair is a card that grows into place in the middle and shrinks back into a peek beside it", () => {
  const { row } = setup({ wide: false });
  const at = rowLaidOut(row);

  const first = at(0);
  assert.deepEqual(first[0], ["0.000", "right center"], "the first is whole, in the middle");
  assert.deepEqual(first[1], ["1.000", "left center"], "the next peeks in on the right, smaller, kept still at its edge nearest the middle");

  const half = at(100);
  assert.deepEqual(half[0], ["0.500", "right center"], "half a card on, the first shrinks toward the left");
  assert.deepEqual(half[1], ["0.500", "left center"], "and the second grows toward the middle");

  const second = at(200);
  assert.deepEqual(second[0], ["1.000", "right center"], "the first is a peek on the left");
  assert.deepEqual(second[1][0], "0.000");
  assert.deepEqual(second[2], ["1.000", "left center"]);

  const last = at(11 * 200);
  assert.deepEqual(last[11][0], "0.000", "the last is whole, with only the one before it peeking in");
  assert.deepEqual(last[10], ["1.000", "right center"]);
});

test("Q488: with reduced motion the card in view still lifts (home.css keeps the size); a computer's sets have no cards", () => {
  const reduced = rowLaidOut(setup({ wide: false, reduced: true }).row);
  assert.deepEqual(reduced(0)[0], ["0.000", "right center"], "--peek still says which card is in view");
  const sets = rowLaidOut(setup({ wide: true }).row);
  assert.ok(sets(100).every(([size, from]) => size === "" && from === ""));
});

test("Q489: a tablet held upright shows six sets of two, each dot named for its two", async () => {
  const { terms, box, dots } = setup({ wide: false, two: true });
  assert.equal(terms.mode, "sets");
  assert.equal(box.dataset.across, "2");
  assert.deepEqual(dots.map((d) => d.hidden), [false, false, false, false, false, false]);
  assert.deepEqual(dots.map((d) => d.getAttribute("aria-label")), ["Words 1 and 2", "Words 3 and 4", "Words 5 and 6", "Words 7 and 8", "Words 9 and 10", "Words 11 and 12"]);
  for (const next of [1, 2, 3, 4, 5, 0]) {
    await runOut(terms);
    assert.equal(terms.set, next);
    assert.equal(current(dots), next);
  }
});

test("Q489: three across where a window held sideways has room for three, and else two, and else the row", () => {
  const sideways = setup({ wide: true, two: true });
  assert.equal(sideways.box.dataset.across, "3");
  assert.deepEqual(sideways.dots.map((d) => d.hidden), [false, false, false, false, true, true], "four dots for sets of three");
  assert.equal(sideways.dots[3].getAttribute("aria-label"), "Words 10 to 12");

  // A pair's least width with the gap, 300, against a 700px column: two fit, three don't.
  const larger = setup({ wide: true, two: true, fit: { box: 700, probe: 300 } });
  assert.equal(larger.box.dataset.across, "2", "the reader's larger text takes it to two");
  const largest = setup({ wide: true, two: true, fit: { box: 500, probe: 300 } });
  assert.equal(largest.terms.mode, "row", "and then to the row");
  assert.equal(largest.box.dataset.across, undefined);
});

test("Q488: home.css draws the reader's row as cards, centered, sized by --peek", () => {
  const css = readFileSync(new URL("../src/styles/pages/home.css", import.meta.url), "utf8");
  assert.match(css, /\.home-pairs\[data-mode="row"\] \.home-pairs__list \{[^}]*column-gap: var\(--space-2\);\s*margin-inline: calc\(-1 \* var\(--space-5\)\);/, "the row reaches 24px past the column, so the neighbors peek in from there");
  assert.match(css, /\.home-pairs\[data-mode="row"\] \.home-pairs__list::before,\s*\.home-pairs\[data-mode="row"\] \.home-pairs__list::after \{[^}]*width: var\(--space-4\);/, "the first and the last stand in the middle");
  assert.match(css, /\.home-pairs\[data-mode="row"\] \.home-pair \{[^}]*container-type: inline-size;[^}]*width: 100cqi;[^}]*padding-inline-end: var\(--space-5\);/, "a card is the column's width, and its edge is drawn, so its words keep their room on the right");
  assert.match(css, /\.home-pairs\[data-mode="row"\] \.home-pair \{[^}]*isolation: isolate;[^}]*border: 1px solid var\(--color-hairline\);[^}]*scroll-snap-align: center;[^}]*transform-origin: var\(--peek-from, center\);/);
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\) \{\s*\.home-pairs\[data-mode="row"\] \.home-pair \{\s*transform: scale\(calc\(1 - 0\.1 \* var\(--peek, 0\)\)\);/, "smaller at a peek, but not with reduced motion");
  assert.match(css, /\.home-pairs\[data-mode="row"\] \.home-pair::after \{[^}]*z-index: -1;[^}]*background: var\(--color-float\);\s*box-shadow: var\(--shadow-float\);\s*opacity: calc\(1 - var\(--peek, 1\)\);/, "the card in view lifted, as a float, the lift going as it shrinks (BVJ: “looks like lifting”)");
  assert.match(css, /\.home-pairs\[data-mode="row"\] \.home-pairs__list \{[^}]*margin-block: calc\(-1 \* var\(--space-5\)\) calc\(-1 \* var\(--space-6\)\);\s*padding-block: var\(--space-5\) var\(--space-6\);/, "room for the shadow, taken back");
  assert.match(css, /html\[data-font="dyslexic"\] \.home-pairs\[data-mode="row"\] \.home-pair__title \{\s*font-size: min\(calc\(var\(--size-heading\) \* var\(--heading-scale, 1\)\), 10\.7cqi\);/, "OpenDyslexic's title follows the card's width");
  assert.match(css, /\.home-pairs\[data-mode\] \.home-pairs__list \{\s*mask-image: none;/, "no fade once the script runs");
  assert.match(css, /\.home-pairs__probe \{[^}]*box-sizing: content-box;\s*width: var\(--pair-min\);\s*padding-inline-start: var\(--space-5\);/, "the probe is a column and the sets' gap, whichever way the row is drawn (its padding outside its width)");
});

test("Q489: home.css stands two across from 700px and three from 820px held sideways, with or without the script", () => {
  const css = readFileSync(new URL("../src/styles/pages/home.css", import.meta.url), "utf8");
  assert.match(css, /@media \(min-width: 700px\) \{\s*\.home-pairs:is\(:not\(\[data-mode\]\), \[data-across="2"\]\) \.home-pairs__list \{\s*grid-auto-columns: max\(calc\(\(100% - var\(--space-5\)\) \/ 2\), var\(--pair-min\)\);/);
  assert.match(css, /@media \(min-width: 820px\) and \(orientation: landscape\) \{\s*\.home-pairs:is\(:not\(\[data-mode\]\), \[data-across="3"\]\) \.home-pairs__list \{\s*grid-auto-columns: max\(calc\(\(100% - 2 \* var\(--space-5\)\) \/ 3\), var\(--pair-min\)\);/);
  assert.match(css, /\.home-pairs__dot\[hidden\] \{\s*display: none;/, "the dots a set of three doesn't use");
});

test("Pause carries its word, as every icon but six does", () => {
  assert.match(PAGE, /<button class="kit-btn kit-btn--plain home-pairs__pause" type="button" data-home-terms-pause>\s*<Icon name="pause" class="icon home-pairs__when-moving" \/>\s*<Icon name="play" class="icon home-pairs__when-stopped" \/>\s*<span data-home-terms-word>Pause<\/span>/);
});
