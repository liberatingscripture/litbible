// Home's John 1:1–5: a footnote letter shows its own note in the card where
// the card stands beside the text, and is a link to the note on the chapter's
// page everywhere else (BDR's E245; BVJ, 2026-12-01; src/scripts/home-notes.js).
// happy-dom has no layout, so the text's and the cards' boxes are stand-ins
// the test sets. Compare ids and booleans, never two elements.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resetDom, window } from "./helpers/browser-env.mjs";

const { cardBeside, initHomeNotes } = await import("../src/scripts/home-notes.js");

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

/** A box for getBoundingClientRect, its right edge and top as given. */
const box = ({ left = 0, right = 0, top = 0 }) => () => ({ left, right, top, bottom: top + 200, width: right - left, height: 200 });

let scrolled = [];

/** Home's passage with three letters and their notes, the first showing. */
function home({ beside = true, cardTop = 300 } = {}) {
  const ids = ["fn-a", "fn-b", "fn-c"];
  document.body.innerHTML = `
    <div data-home-passage>
      <div class="home-passage__text"><div class="chapter-paragraphs"><p>
        ${ids.map((id) => `word<sup class="fn-ref"><a id="${id.replace("fn", "fnref")}" href="/john-1/#${id}" role="doc-noteref"><span>${id.at(-1)}</span></a></sup>`).join(" ")}
        <a id="plain" href="/john-1/#v1">not a letter</a>
        <sup class="fn-ref"><a id="stray" href="/john-1/#fn-z">z</a></sup>
      </p></div></div>
      <div data-home-notes>
        ${ids.map((id, i) => `<div class="home-fn" id="card-${id}" data-home-note="${id}" ${i ? "hidden" : ""}>
          <div class="home-fn__body" id="body-${id}" role="region" tabindex="0">note ${id}</div>
          <a href="/john-1/#${id}">In the footnotes ↓</a></div>`).join("")}
      </div>
    </div>`;
  document.querySelector(".home-passage__text").getBoundingClientRect = box({ left: 40, right: 700 });
  document.querySelector("[data-home-notes]").getBoundingClientRect = box(beside ? { left: 724, right: 1020 } : { left: 40, right: 336 });
  for (const card of document.querySelectorAll("[data-home-note]")) {
    card.getBoundingClientRect = box({ left: 724, right: 1020, top: cardTop });
    card.scrollIntoView = (o) => scrolled.push({ id: card.id, ...o });
  }
  initHomeNotes(document);
}

const shown = () => [...document.querySelectorAll("[data-home-note]")].filter((n) => !n.hidden).map((n) => n.id);
const focused = () => document.activeElement?.id ?? null;
/** A click on `id`, and whether it was prevented from following the link. */
const click = (id, init = {}) => {
  const e = new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init });
  // happy-dom keeps no modifier keys on a MouseEvent.
  for (const k of ["metaKey", "ctrlKey", "shiftKey", "altKey"]) Object.defineProperty(e, k, { value: Boolean(init[k]) });
  (document.querySelector(`#${id} span`) ?? document.getElementById(id)).dispatchEvent(e);
  return e.defaultPrevented;
};

beforeEach(() => {
  resetDom();
  scrolled = [];
  document.documentElement.style.cssText = "--header-shown: 80px; --stuck-line: 0px;";
});

test("beside the text, a letter shows its own note, from its top, and focus goes to it", () => {
  home();
  document.getElementById("body-fn-b").scrollTop = 40;
  assert.equal(click("fnref-b"), true, "the link is not followed");
  assert.deepEqual(shown(), ["card-fn-b"], "one at a time");
  assert.equal(focused(), "body-fn-b");
  assert.equal(document.getElementById("body-fn-b").scrollTop, 0);
  assert.equal(click("fnref-c"), true);
  assert.deepEqual(shown(), ["card-fn-c"]);
  assert.equal(click("fnref-a"), true);
  assert.deepEqual(shown(), ["card-fn-a"]);
  assert.deepEqual(scrolled, [], "the page stays where it is while the card is in sight");
});

test("under the text, a letter goes to its note on the chapter's page", () => {
  home({ beside: false });
  assert.equal(click("fnref-b"), false, "an ordinary link");
  assert.deepEqual(shown(), ["card-fn-a"]);
});

test("a click that asks for a new tab or window, or that another button made, is a link's", () => {
  home();
  for (const key of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) assert.equal(click("fnref-b", { [key]: true }), false, key);
  assert.equal(click("fnref-b", { button: 1 }), false, "the middle button");
  assert.deepEqual(shown(), ["card-fn-a"]);
});

test("only a letter whose note is drawn changes the card", () => {
  home();
  assert.equal(click("plain"), false);
  assert.equal(click("stray"), false, "a letter with no card is a link");
  assert.deepEqual(shown(), ["card-fn-a"]);
});

test("Escape in the card goes back to the letter, and nowhere before one was pressed", () => {
  home();
  const escape = () => {
    const e = new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    (document.activeElement ?? document.body).dispatchEvent(e);
  };
  document.getElementById("body-fn-a").focus();
  escape();
  assert.equal(focused(), "body-fn-a");
  click("fnref-b");
  escape();
  assert.equal(focused(), "fnref-b");
});

test("a card whose top is above the window, or under the header, is brought into sight", () => {
  home({ cardTop: -120 });
  click("fnref-c");
  assert.deepEqual(scrolled, [{ id: "card-fn-c", block: "start", behavior: "smooth" }]);
  scrolled = [];
  home({ cardTop: 60 });
  click("fnref-c");
  assert.equal(scrolled.length, 1, "under the header's 80");
  scrolled = [];
  document.documentElement.style.cssText = "--header-shown: 0px; --stuck-line: 0px;";
  home({ cardTop: 16 });
  click("fnref-c");
  assert.deepEqual(scrolled, [], "with the header away, the window's top is clear");
});

test("a page with no passage is left alone, and beside is read from where the two are drawn", () => {
  document.body.innerHTML = "<main></main>";
  initHomeNotes(document);
  const el = (b) => ({ getBoundingClientRect: box(b) });
  assert.equal(cardBeside(el({ left: 0, right: 660 }), el({ left: 684, right: 980 })), true);
  assert.equal(cardBeside(el({ left: 0, right: 660 }), el({ left: 0, right: 296 })), false);
});

test("Home starts it, and it is the page's only script for the text", () => {
  const page = read("src/pages/index.astro");
  assert.match(page, /import \{ initHomeNotes \} from "\.\.\/scripts\/home-notes\.js";\s*initHomeNotes\(\);/);
  assert.doesNotMatch(read("src/scripts/home-notes.js"), /^import /m, "it loads nothing of the Read page's, nor Study's");
});
