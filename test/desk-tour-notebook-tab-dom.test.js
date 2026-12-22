// The notebook tour's step "The Notebook" marks the Notebook tab, which it is
// about, not the title's menu that the card names after it (BVJ, 2026-12-03:
// "The step introducing the notebook tab highlights the notebook menu
// instead"; Q462). One tour per file: every createTour listens for the same
// command, so a second one in the process would start with it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";

const { createTour } = await import("../src/scripts/desk/tour.js");
const { COMMAND_EVENT } = await import("../src/scripts/desk/first-use.js");

/** happy-dom lays nothing out, so a control the step marks gets a box. */
function shown(el) {
  const box = { left: 900, right: 980, top: 120, bottom: 150, width: 80, height: 30, x: 900, y: 120 };
  el.getClientRects = () => [box];
  el.getBoundingClientRect = () => box;
  return el;
}

test("the step about the Notebook tab marks that tab, and not the title's menu", async () => {
  resetDom();
  sessionStorage.clear();
  localStorage.clear();
  document.body.innerHTML = `
    <main><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
      <h1 id="chapter-title">John 3</h1>
      <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
        <div class="chapter-paragraphs"><p><sup class="vn" id="v1">1</sup> text</p></div>
      </article>
    </div></div></main>
    <aside id="deskPanel">
      <button class="desk-panel__title-button">Notebook</button>
      <div role="tablist">
        <button role="tab" data-tab="mine">Notebook</button>
        <button role="tab" data-tab="verse">This verse</button>
      </div>
    </aside>`;
  const title = shown(document.querySelector(".desk-panel__title-button"));
  const tab = shown(document.querySelector('[data-tab="mine"]'));
  const other = shown(document.querySelector('[data-tab="verse"]'));
  const shownTabs = [];
  const panel = {
    el: document.getElementById("deskPanel"),
    snapshot: () => ({}),
    restore: () => {},
    isOpen: () => true,
    showTab: (id) => {
      shownTabs.push(id);
      return true;
    },
  };
  createTour({ panel });
  document.dispatchEvent(new CustomEvent(COMMAND_EVENT, { detail: { id: "tour", only: ["panel"] } }));
  await settle(50);
  const card = document.querySelector(".desk-tour");
  assert.ok(card, "the tour card is up");
  assert.match(card.textContent, /The Notebook tab lists what you’ve kept/);
  assert.deepEqual(shownTabs, ["mine"], "the step opens the Notebook tab");
  assert.equal(tab.classList.contains("desk-tour-target"), true, "the card marks the Notebook tab");
  assert.equal(title.classList.contains("desk-tour-target"), false, "not the title's menu");
  assert.equal(other.classList.contains("desk-tour-target"), false, "nor another tab");
  card.querySelector(".desk-tour__skip").click();
  await settle(50);
  assert.equal(tab.classList.contains("desk-tour-target"), false, "the mark goes with the tour");
});
