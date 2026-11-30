// The seasons' carousel on /apps makes one pass, then rests (queue Q279;
// BDR, 2026-11-29; FEATHERBOA-LEDGER.md, AP-29 and MO-07: nothing loops).
// Its script is taken from the mirrored component, its types stripped, and
// run over the markup it reads, with the clock in the test's hands.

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
  const chips = Array.from({ length: SEASONS }, (_, i) => `<button class="church-year__chip" data-index="${i}" data-accent-var="--season-${i}">Season ${i}</button>`);
  const frames = Array.from({ length: SEASONS }, (_, i) => `<div class="church-year__frame${i ? "" : " is-active"}" data-index="${i}"></div>`);
  document.body.innerHTML = `<div class="church-year" data-carousel>${chips.join("")}${frames.join("")}</div>`;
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

/** The season showing: its tab pressed and its picture shown. */
function showing() {
  const pressed = [...document.querySelectorAll(".church-year__chip")].findIndex((c) => c.getAttribute("aria-pressed") === "true");
  const frame = [...document.querySelectorAll(".church-year__frame")].findIndex((f) => f.classList.contains("is-active"));
  assert.equal(frame, pressed, "the picture is the pressed season's");
  return pressed;
}

const wait = (steps) => mock.timers.tick(STEP * steps);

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
});
