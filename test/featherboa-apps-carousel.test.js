// The seasons' carousel on /apps makes one pass, then rests (queue Q279;
// BDR, 2026-11-29; FEATHERBOA-LEDGER.md, AP-29 and MO-07: nothing loops),
// and its seasons are tabs (queue Q282; AP-26): one Tab stop, the arrows,
// Home, and End inside, each tab's panel its picture. Its script is taken
// from the mirrored component, its types stripped, and run over the markup
// it reads, with the clock in the test's hands.

import { test, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { resetDom } from "./helpers/browser-env.mjs";

const SOURCE = readFileSync(new URL("../src/components/apps/ChurchYearCarousel.astro", import.meta.url), "utf8");
const SCRIPT = stripTypeScriptTypes(/<script>([\s\S]*?)<\/script>/.exec(SOURCE)[1]);
const SEASONS = 5;
const STEP = Number(/const DURATION = (\d+);/.exec(SOURCE)[1]);

/** The carousel's markup, as the component writes it (what its script reads), and the script run over it. */
function setup({ reduced = false } = {}) {
  resetDom();
  const chips = Array.from(
    { length: SEASONS },
    (_, i) =>
      `<button class="church-year__chip${i ? "" : " is-active"}" role="tab" id="church-year-tab-${i}" aria-controls="church-year-frame-${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-index="${i}" data-accent-var="--season-${i}">Season ${i}</button>`,
  );
  const frames = Array.from(
    { length: SEASONS },
    (_, i) =>
      `<div class="church-year__frame${i ? "" : " is-active"}" role="tabpanel" id="church-year-frame-${i}" aria-labelledby="church-year-tab-${i}"${i ? ' aria-hidden="true"' : ""} data-index="${i}"></div>`,
  );
  document.body.innerHTML = `<div class="church-year" data-carousel><h2 id="church-year-title">Seasons</h2><div class="church-year__chips" role="tablist" aria-labelledby="church-year-title">${chips.join("")}</div><div class="church-year__stage" role="group">${frames.join("")}</div></div>`;
  window.matchMedia = (query) => ({ matches: reduced && query.includes("reduce"), media: query, addEventListener() {}, removeEventListener() {} });
  // The card is on screen from the start.
  class OnScreen {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {
      this.callback([{ isIntersecting: true }]);
    }
  }
  window.IntersectionObserver = OnScreen;
  globalThis.IntersectionObserver = OnScreen;
  mock.timers.enable({ apis: ["setInterval"] });
  new Function(SCRIPT)();
  return {
    card: document.querySelector("[data-carousel]"),
    chips: [...document.querySelectorAll(".church-year__chip")],
  };
}

/**
 * The season showing: the one tab selected, the row's one Tab stop, its
 * picture the one shown, and the pictures not shown hidden from a screen
 * reader too.
 */
function showing() {
  const chips = [...document.querySelectorAll(".church-year__chip")];
  const frames = [...document.querySelectorAll(".church-year__frame")];
  const selected = chips.flatMap((c, i) => (c.getAttribute("aria-selected") === "true" ? [i] : []));
  assert.equal(selected.length, 1, "one season selected");
  const [at] = selected;
  assert.deepEqual(chips.map((c) => c.tabIndex), chips.map((_, i) => (i === at ? 0 : -1)), "the row is one Tab stop, the season showing");
  assert.deepEqual(chips.map((c) => c.classList.contains("is-active")), chips.map((_, i) => i === at), "is-active, which LSC's bridge draws the chip by, follows the tab");
  assert.deepEqual(frames.map((f) => f.classList.contains("is-active")), frames.map((_, i) => i === at), "the picture is the selected season's");
  assert.deepEqual(frames.map((f) => f.getAttribute("aria-hidden")), frames.map((_, i) => (i === at ? null : "true")), "the others are hidden from a screen reader");
  return at;
}

const wait = (steps) => mock.timers.tick(STEP * steps);

/** A key pressed on a season; the event, to see whether the page's own handling was kept. */
function press(chip, key, init = {}) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  chip.dispatchEvent(event);
  return event;
}

afterEach(() => mock.timers.reset());

test("one pass through the seasons, then it rests on the last", () => {
  setup();
  assert.equal(showing(), 0);
  wait(1);
  assert.equal(showing(), 1);
  wait(3);
  assert.equal(showing(), SEASONS - 1);
  wait(SEASONS * 2);
  assert.equal(showing(), SEASONS - 1, "nothing loops");
});

test("a press on a season ends the pass there", () => {
  const { chips } = setup();
  wait(1);
  chips[3].click();
  assert.equal(showing(), 3);
  wait(SEASONS * 2);
  assert.equal(showing(), 3);
  chips[0].click();
  assert.equal(showing(), 0, "the seasons still work");
});

test("keyboard focus among the seasons ends the pass", () => {
  const { chips } = setup();
  chips[0].dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  wait(SEASONS * 2);
  assert.equal(showing(), 0);
});

test("the arrows, Home, and End show a season, wrapping at the ends, and the focus goes with it", () => {
  const { chips } = setup();
  assert.ok(press(chips[0], "ArrowRight").defaultPrevented);
  assert.equal(showing(), 1);
  assert.ok(document.activeElement === chips[1], "the focus is on the season showing");
  press(chips[1], "ArrowLeft");
  assert.equal(showing(), 0);
  press(chips[0], "ArrowLeft");
  assert.equal(showing(), SEASONS - 1, "from the first, Left is the last");
  press(chips[SEASONS - 1], "ArrowRight");
  assert.equal(showing(), 0, "from the last, Right is the first");
  press(chips[0], "End");
  assert.equal(showing(), SEASONS - 1);
  press(chips[SEASONS - 1], "Home");
  assert.equal(showing(), 0);
  assert.ok(document.activeElement === chips[0]);
  wait(SEASONS * 2);
  assert.equal(showing(), 0, "a key ends the pass too");
});

test("other keys, and an arrow with a modifier, are the page's", () => {
  const { chips } = setup();
  assert.equal(press(chips[0], "ArrowDown").defaultPrevented, false);
  assert.equal(press(chips[0], "ArrowRight", { altKey: true }).defaultPrevented, false);
  assert.equal(press(chips[0], "ArrowRight", { ctrlKey: true }).defaultPrevented, false);
  assert.equal(showing(), 0);
});

test("the pointer pauses the pass, which goes on when it leaves", () => {
  const { card } = setup();
  wait(1);
  card.dispatchEvent(new Event("mouseenter"));
  wait(3);
  assert.equal(showing(), 1, "paused");
  card.dispatchEvent(new Event("mouseleave"));
  wait(1);
  assert.equal(showing(), 2);
  wait(SEASONS * 2);
  assert.equal(showing(), SEASONS - 1, "and it still rests at the end");
});

test("with reduced motion nothing moves, and the seasons still work", () => {
  const { chips } = setup({ reduced: true });
  wait(SEASONS * 2);
  assert.equal(showing(), 0);
  chips[2].click();
  assert.equal(showing(), 2);
  press(chips[2], "ArrowRight");
  assert.equal(showing(), 3);
});
