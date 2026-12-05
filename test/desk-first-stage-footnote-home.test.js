// "In the footnotes →" before the shell is up (WB-21; src/scripts/margin-footnote.js,
// desk/first-stage.js): where the chapter's footnote list is out of the flow
// (WB-18), the press is taken and held, the shell is asked for, and the event
// is sent again once it is up, for the Notebook's Footnotes tab to answer
// (desk/panel.js). Where the list is in the flow, the link goes there itself,
// so nothing takes the event. Compare booleans and ids, never two elements.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";

const { start } = await import("../src/scripts/desk/first-stage.js");

function page({ listShown }) {
  resetDom("http://localhost/john-3/");
  localStorage.clear();
  sessionStorage.clear();
  document.body.innerHTML = `
    <main id="main-content"><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
      <h1 id="chapter-title">John 3</h1>
      <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
        <div class="chapter-paragraphs"><p><sup class="vn" id="v16">16</sup> text<sup class="fn-ref"><a href="#fn-a" data-fn="fn-a">a</a></sup></p></div>
        <div class="footnotes-wrap"><ol class="footnotes"><li id="fn-a"><div class="fn-body"><p>A note.</p></div></li></ol></div>
      </article>
    </div></div></main>`;
  document.getElementById("fn-a").getClientRects = () => (listShown ? [{ top: 0, height: 20 }] : []);
}

/** No observer fires here: the list nearing the window is E80's test. */
function quietObservers() {
  const real = globalThis.IntersectionObserver;
  globalThis.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  };
  return () => (globalThis.IntersectionObserver = real);
}

const home = (detail) => {
  const e = new CustomEvent("lit:footnote-home", { detail, cancelable: true });
  document.dispatchEvent(e);
  return e;
};

test("with the list out of the flow, the press is held, the shell is asked for, and the Footnotes tab hears it once it is up", async () => {
  page({ listShown: false });
  const restore = quietObservers();
  const heard = [];
  let loads = 0;
  // As desk/panel.js listens once the shell is up. The document outlives the
  // test (resetDom keeps it), so the listener is taken off at the end.
  const shellHears = (e) => {
    heard.push({ ...e.detail, prevented: e.defaultPrevented });
    e.preventDefault();
  };
  try {
    await start({
      importShell: async () => {
        loads += 1;
        return {
          startShell: async ({ handOver }) => {
            document.addEventListener("lit:footnote-home", shellHears);
            handOver();
            return { panel: { open() {} } };
          },
        };
      },
    });
    const e = home({ id: "fn-a", book: "john", chapter: 3 });
    assert.equal(e.defaultPrevented, true, "taken, so the footnote closes as it would");
    await settle(50);
    assert.equal(loads, 1, "the shell was asked for");
    assert.deepEqual(heard, [{ id: "fn-a", book: "john", chapter: 3, prevented: false }], "sent again, once");
    // Once the shell is up, the first stage stands aside.
    const later = home({ id: "fn-a", book: "john", chapter: 3 });
    assert.equal(later.defaultPrevented, true, "answered by the shell's own listener");
    assert.equal(heard.length, 2);
  } finally {
    document.removeEventListener("lit:footnote-home", shellHears);
    restore();
  }
});

test("with the list in the flow, nothing takes the press: the link goes to the list itself", async () => {
  page({ listShown: true });
  const restore = quietObservers();
  let loads = 0;
  try {
    await start({ importShell: async () => { loads += 1; return { startShell: async () => null }; } });
    const e = home({ id: "fn-a", book: "john", chapter: 3 });
    assert.equal(e.defaultPrevented, false);
    await settle(50);
    assert.equal(loads, 0, "no shell was asked for by it");
  } finally {
    restore();
  }
});

test("a press someone already answered, or one naming no note on the page, is left alone", async () => {
  page({ listShown: false });
  const restore = quietObservers();
  let loads = 0;
  try {
    await start({ importShell: async () => { loads += 1; return { startShell: async () => null }; } });
    assert.equal(home({ id: "fn-z" }).defaultPrevented, false, "no such note");
    assert.equal(home({}).defaultPrevented, false, "no id");
    const answered = new CustomEvent("lit:footnote-home", { detail: { id: "fn-a" }, cancelable: true });
    answered.preventDefault();
    document.dispatchEvent(answered);
    await settle(50);
    assert.equal(loads, 0);
  } finally {
    restore();
  }
});
