// test/desk-tour-read-on.test.js
//
// The notebook tour taken further down the book (WB-14): a chapter's page
// reads on into the chapters around it (read-on.js's `.read-on__chapter`),
// and the tour acts on the verse and the footnote letter in view there, not
// on the page's own chapter's first. One tour per file: every createTour
// listens for the same command, so a second one in the process would start
// with it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";

const { createTour } = await import("../src/scripts/desk/tour.js");
const { COMMAND_EVENT } = await import("../src/scripts/desk/first-use.js");

/** "Visible" (happy-dom has no layout), with its top at `top`: in the window, or far above it. */
function shown(el, top) {
  el.getClientRects = () => [{ width: 20, height: 20 }];
  el.getBoundingClientRect = () => ({ left: 100, right: 120, top, bottom: top + 20, width: 20, height: 20 });
  return el;
}

test("WB-14: on a chapter the page has read on into, the tour opens the verse and the footnote in view", async () => {
  resetDom();
  sessionStorage.clear();
  localStorage.clear();
  document.body.innerHTML = `
    <main><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
      <h1 id="chapter-title">John 3</h1>
      <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
        <div class="chapter-paragraphs"><p><sup class="vn" id="v1">1</sup> text<sup class="fn-ref"><a id="fnref-a" href="#fn-a">a</a></sup> more text</p></div>
      </article>
      <article class="read-on__chapter" data-book="john" data-chapter="4">
        <div class="chapter-paragraphs"><p><sup class="vn" id="john-4-v7">7</sup> text<sup class="fn-ref"><a id="john-4-fnref-b" href="#john-4-fn-b">b</a></sup> more text</p></div>
      </article>
    </div></div></main>
    <aside id="deskPanel"><button role="tab" data-tab="verse">This verse</button><button role="tab" data-tab="greek">Greek</button></aside>`;
  // John 3 is far above the window: the reader has read on into John 4.
  shown(document.getElementById("v1"), -5000);
  shown(document.getElementById("fnref-a"), -5000);
  shown(document.getElementById("john-4-v7"), 300);
  shown(document.getElementById("john-4-fnref-b"), 340);
  const pressed = [];
  document.addEventListener("click", (e) => {
    if (!e.target.id) return; // the tour's own buttons
    pressed.push(e.target.id);
    e.preventDefault();
  });

  const el = document.getElementById("deskPanel");
  const panel = { el, snapshot: () => ({}), restore: () => {}, isOpen: () => true, showTab: () => {}, showGreekWord: null };
  createTour({ panel });
  for (const id of ["actions", "pin"]) {
    document.dispatchEvent(new CustomEvent(COMMAND_EVENT, { detail: { id: "tour", only: [id] } }));
    await settle(600);
    const card = document.querySelector(".desk-tour");
    assert.ok(card, `the ${id} step started`);
    card.querySelector(".desk-tour__skip").click();
    await settle(50);
  }
  assert.deepEqual(pressed, ["john-4-v7", "john-4-fnref-b"], "John 4's verse 7, then its footnote b");
});
