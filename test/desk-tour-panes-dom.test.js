// The notebook tour's margin step on the Read page's three panes (BVJ,
// 2026-11-29: "only user notes and bookmarks icons in the left pane"). With
// `html[data-desk-panes]` a note is its circle in the left pane, so the step's
// example is a circle there, beside the verse and clear of the text, never a
// note drawn right of the text over the Notebook; the card stays in the pane
// (`tight: "left"`), and the example goes with the tour.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";

const { createTour } = await import("../src/scripts/desk/tour.js");
const { COMMAND_EVENT } = await import("../src/scripts/desk/first-use.js");
const { CIRCLE, PANE_NOTE_GAP } = await import("../src/lib/desk-notes.mjs");

const TEXT_LEFT = 400;

function page({ panes }) {
  resetDom();
  sessionStorage.clear();
  localStorage.clear();
  if (panes) document.documentElement.setAttribute("data-desk-panes", "");
  else document.documentElement.removeAttribute("data-desk-panes");
  document.body.innerHTML = `
    <main><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
      <h1 id="chapter-title">John 3</h1>
      <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
        <div class="chapter-paragraphs"><p><sup class="vn" id="v1">1</sup> text</p></div>
      </article>
    </div></div></main>
    <aside id="deskPanel"><button class="desk-panel__title-button">Notebook</button></aside>`;
  // happy-dom lays nothing out: the text's column and its verse number get boxes.
  const col = document.querySelector(".chapter-paragraphs");
  const colBox = { top: 100, bottom: 700, left: TEXT_LEFT, right: TEXT_LEFT + 660, width: 660, height: 600, x: TEXT_LEFT, y: 100 };
  col.getBoundingClientRect = () => colBox;
  col.getClientRects = () => [colBox];
  const vn = document.querySelector("sup.vn");
  const vnBox = { top: 200, bottom: 220, left: TEXT_LEFT, right: TEXT_LEFT + 10, width: 10, height: 20, x: TEXT_LEFT, y: 200 };
  vn.getBoundingClientRect = () => vnBox;
  vn.getClientRects = () => [vnBox];
  const panel = {
    el: document.getElementById("deskPanel"),
    snapshot: () => ({}),
    restore: () => {},
    isOpen: () => true,
    showTab: () => true,
  };
  createTour({ panel });
}

async function marginStep() {
  document.dispatchEvent(new CustomEvent(COMMAND_EVENT, { detail: { id: "tour", only: ["margin"] } }));
  await settle(50);
  return document.querySelector(".desk-tour");
}

test("on the panes the margin step draws a note's circle in the left pane, beside the verse", async () => {
  page({ panes: true });
  const card = await marginStep();
  assert.ok(card, "the tour card is up");
  assert.match(card.textContent, /A note shows in the margin beside the words it’s on/);
  const demo = document.querySelector(".desk-tour-demo");
  assert.ok(demo, "the example is drawn");
  assert.equal(demo.getAttribute("aria-hidden"), "true", "the example is not read out as a note");
  assert.equal(demo.querySelector(".desk-note"), null, "no note in full, which would lie over the Notebook");
  const circle = demo.querySelector(".desk-circle");
  assert.ok(circle, "the example is a circle");
  assert.equal(parseFloat(circle.style.left), TEXT_LEFT - PANE_NOTE_GAP - CIRCLE, "left of the text, nearest it");
  assert.equal(circle.classList.contains("desk-tour-target"), true, "the card marks the circle");
  card.querySelector(".desk-tour__skip").click();
  await settle(50);
  assert.equal(document.querySelector(".desk-tour-demo"), null, "the example goes with the tour");
});

test("without the panes the step keeps the note in the margin right of the text", async () => {
  page({ panes: false });
  await marginStep();
  assert.equal(document.querySelector(".desk-tour-demo .desk-circle"), null, "no circle in a left pane");
  document.querySelector(".desk-tour .desk-tour__skip")?.click();
  await settle(50);
});
