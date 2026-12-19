// A chapter's Go deeper and its footnotes on a phone or a tablet
// (src/scripts/go-deeper-sheet.js; SITE-FEATHERBOA.md, "Beside the text";
// PH-23 to PH-25, WB-21, WB-22, SZ-18, SZ-19): one modal sheet with two
// tabs, "Go deeper" and "Footnotes," opened by the heading's Go deeper (or
// its stand-in at the chapter's end), by "See in footnotes →" (lit:footnote-home,
// canceled), and by an address naming a note; focus moved in and given back;
// Escape, its ×, a press on the dimmed page, and a finger's drag down close
// it. Compare ids, words, and booleans, never two elements (a failing
// assert.equal on DOM nodes hangs out of memory).
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";
import { PHONE_QUERY } from "../src/lib/phone-bars.mjs";

// The window's width, as the two queries read it, live as a browser's are;
// reduced motion, so a drag's close comes at once.
const width = { phone: true, narrow: true };
window.matchMedia = (query) => ({
  get matches() {
    return query === PHONE_QUERY ? width.phone : query === "(max-width: 1099px)" ? width.narrow : true;
  },
  addEventListener() {},
  removeEventListener() {},
});
globalThis.matchMedia = window.matchMedia;
window.scrollTo = () => {};

// The module wires the page it loads on; this one has no chapter yet.
const { start, SHEET_QUERY } = await import("../src/scripts/go-deeper-sheet.js");

const SECTION = (p = "") => `
  <section class="go-deeper" aria-labelledby="${p}go-deeper-title"><h2 id="${p}go-deeper-title">Go deeper</h2>
    <div class="go-deeper__row"><h3 class="go-deeper__kind">Key terms</h3><a href="/glossary/#acknowledgment" id="${p}term-1">Acknowledgment</a></div>
  </section>`;
const NOTES = (p = "") => `
  <div class="footnotes-wrap"><h2>Footnotes</h2><ol class="footnotes">
    <li id="${p}fn-a"><div class="fn-body"><a class="footnote-backlink" href="#${p}fnref-a">a</a> <span>Traditionally, ‘gospel.’ See <a class="sref" href="/romans-1/#v16">Romans 1:16</a>.</span></div></li>
    <li id="${p}fn-b"><div class="fn-body"><a class="footnote-backlink" href="#${p}fnref-b">b</a> <span>Isaiah 40:3.</span></div></li>
  </ol></div>`;
const TEXT = (p = "") => `
  <div class="chapter-paragraphs"><div class="p">
    <span data-verse="1"><span class="vglue"><sup class="vn" id="${p}v1" tabindex="0" role="button">1</sup><span class="vn-gap"> </span>Here</span> is the beginning<sup class="fn-ref"><a href="#${p}fn-a" id="${p}fnref-a">a</a></sup> of the message.</span>
    <span data-verse="2"><span class="vglue"><sup class="vn" id="${p}v2" tabindex="0" role="button">2</sup><span class="vn-gap"> </span>As</span> it is written<sup class="fn-ref"><a href="#${p}fn-b" id="${p}fnref-b">b</a></sup>.</span>
  </div></div>`;

/** Mark 1 as the Read page draws it, with Mark 2 read on into below when `loaded`. */
function draw({ notes = true, loaded = false } = {}) {
  document.body.innerHTML = `
    <main><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
      <header class="scripture-header scripture-header--reads-on"><div class="chapter-head">
        <h1 id="chapter-title" class="chapter-title chapter-head__title">Mark 1</h1>
        <span class="chapter-head__go"><a class="kit-btn kit-btn--plain" href="#go-deeper-title" data-go-deeper data-book="mark" data-chapter="1">Go deeper</a></span>
      </div></header>
      <article class="chapter" data-last-read-book="mark" data-last-read-chapter="1">${TEXT()}${SECTION()}${notes ? NOTES() : ""}</article>
      ${
        loaded
          ? `<article class="read-on__chapter" data-book="mark" data-chapter="2">
              <div class="read-on__head"><h2 class="read-on__heading">Mark 2</h2><a class="kit-btn kit-btn--plain" href="#mark-2-go-deeper-title" data-go-deeper data-book="mark" data-chapter="2">Go deeper</a></div>
              ${TEXT("mark-2-")}${SECTION("mark-2-")}${NOTES("mark-2-")}</article>`
          : ""
      }
    </div></div></main>`;
}

let sheet = null;
const html = document.documentElement;
const dialog = () => document.querySelector("dialog.deeper-sheet");
const heading = () => document.querySelector(".chapter-head__go a");
const standIn = () => document.querySelector(".deeper-stand-in a");
const tabWords = () => [...dialog().querySelectorAll('[role="tab"]')].map((t) => t.textContent + (t.getAttribute("aria-selected") === "true" ? " (on)" : ""));
const shownPanes = () => [...dialog().querySelectorAll('[role="tabpanel"]')].filter((p) => !p.hidden).map((p) => p.id);
const focused = () => document.activeElement;
const press = (el) => {
  const e = new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
  el.dispatchEvent(e);
  return e;
};
const key = (el, name) => el.dispatchEvent(new window.KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
const footnoteHome = (detail) => {
  const e = new CustomEvent("lit:footnote-home", { detail, cancelable: true });
  document.dispatchEvent(e);
  return e;
};

/** Draws the page and starts the sheet on it. */
function begin(options) {
  draw(options);
  sheet = start({ doc: document, win: window });
  return sheet;
}

beforeEach(() => {
  width.phone = true;
  width.narrow = true;
  delete html.dataset.desk;
  delete html.dataset.vn;
  window.location.hash = "";
});

afterEach(() => {
  sheet?.stop();
  sheet = null;
});

test("under 1100px without Study it stamps the page and puts a Go deeper at the chapter's end, where its section was", () => {
  assert.equal(SHEET_QUERY, "(max-width: 1099px)");
  begin();
  assert.equal(html.hasAttribute("data-deeper-sheet"), true, "reading-page.css takes the sections out of the flow");
  const a = standIn();
  assert.ok(a, "the stand-in");
  assert.equal(a.textContent, "Go deeper");
  assert.equal(a.getAttribute("href"), "#go-deeper-title", "without the sheet it goes to the section");
  assert.equal(a.closest(".deeper-stand-in").nextElementSibling.classList.contains("go-deeper"), true, "just before the section");
  assert.equal(a.dataset.book + " " + a.dataset.chapter, "mark 1");
  sheet.stop();
  sheet = null;
  assert.equal(html.hasAttribute("data-deeper-sheet"), false);
  assert.equal(standIn(), null);
});

test("with Study's preview on it does nothing", () => {
  html.dataset.desk = "on";
  assert.equal(begin(), null);
  assert.equal(html.hasAttribute("data-deeper-sheet"), false);
  assert.equal(standIn(), null);
});

test("the heading's Go deeper opens it at its tab: the chapter's name, the two tabs, the section's rows, focus on the tab", () => {
  begin();
  const e = press(heading());
  assert.equal(e.defaultPrevented, true, "the page's own answer (scrolling to the section) stands aside");
  assert.equal(dialog().open, true);
  assert.equal(dialog().querySelector("#deeper-sheet-title").textContent, "Mark 1");
  assert.equal(dialog().getAttribute("aria-labelledby"), "deeper-sheet-title");
  assert.deepEqual(tabWords(), ["Footnotes", "Go deeper (on)"], "Footnotes first (Q174), Go deeper shown");
  assert.deepEqual(shownPanes(), ["deeper-sheet-pane-deeper"]);
  const rows = dialog().querySelector("#deeper-sheet-pane-deeper .go-deeper.go-deeper--sheet");
  assert.ok(rows, "the section, cloned");
  assert.equal(rows.querySelector(":scope > h2"), null, "its heading is the tab's");
  assert.equal(rows.querySelectorAll("[id]").length, 0, "no id twice on the page");
  assert.ok(rows.querySelector('a[href="/glossary/#acknowledgment"]'), "its links");
  assert.equal(focused()?.id, "deeper-sheet-tab-deeper", "focus on the tab");
  assert.equal(html.hasAttribute("data-sheet-open"), true, "the bars held");
  assert.ok(dialog().querySelector(":scope > .deeper-sheet__panel > .sheet-handle"), "a handle at its top");
  assert.ok(dialog().querySelector('.deeper-sheet__close.kit-icon[aria-label="Close"]'), "its ×");
});

test("the arrow keys, Home, and End move between the two tabs, each shown as it is reached", () => {
  begin();
  press(heading());
  key(focused(), "ArrowLeft");
  assert.deepEqual(tabWords(), ["Footnotes (on)", "Go deeper"]);
  assert.deepEqual(shownPanes(), ["deeper-sheet-pane-notes"]);
  assert.equal(focused()?.id, "deeper-sheet-tab-notes");
  key(focused(), "ArrowLeft");
  assert.equal(focused()?.id, "deeper-sheet-tab-deeper", "round to the last");
  key(focused(), "Home");
  assert.equal(focused()?.id, "deeper-sheet-tab-notes");
  key(focused(), "End");
  assert.equal(focused()?.id, "deeper-sheet-tab-deeper");
  assert.equal(dialog().querySelector("#deeper-sheet-tab-notes").tabIndex, -1, "one Tab stop");
});

test("the Footnotes tab: each note with its letter, “Verse N,” and its words, links kept, nothing of the page's ids", () => {
  begin();
  press(heading());
  dialog().querySelector("#deeper-sheet-tab-notes").click();
  const items = [...dialog().querySelectorAll(".deeper-notes > .deeper-notes__item")];
  assert.deepEqual(items.map((li) => li.dataset.fn), ["fn-a", "fn-b"]);
  assert.deepEqual(items.map((li) => li.querySelector(".deeper-notes__label").textContent), ["a", "b"]);
  const verse = items[0].querySelector(".deeper-notes__verse");
  assert.equal(verse.textContent, "Verse 1");
  assert.equal(verse.getAttribute("aria-label"), "Go to Mark 1:1");
  assert.equal(verse.classList.contains("kit-btn"), true);
  const words = items[0].querySelector(".deeper-notes__body");
  assert.match(words.textContent, /Traditionally, ‘gospel\.’ See Romans 1:16\./);
  assert.ok(words.querySelector('a.sref[href="/romans-1/#v16"]'), "its reference link");
  assert.equal(words.querySelector(".footnote-backlink"), null, "the letter is the item's own");
  assert.equal(dialog().querySelector("#deeper-sheet-pane-notes").querySelectorAll("[id]").length, 0);
});

test("“Verse 1” closes it and takes the reader to the verse, focus on its number", () => {
  begin();
  press(heading());
  dialog().querySelector("#deeper-sheet-tab-notes").click();
  dialog().querySelector('.deeper-notes__item[data-fn="fn-a"] .deeper-notes__verse').click();
  assert.equal(dialog().open, false);
  assert.equal(focused()?.id, "v1");
  assert.equal(html.hasAttribute("data-sheet-open"), false);
});

test("“See in footnotes →” is answered and canceled: the Footnotes tab, its note marked and focused", () => {
  begin();
  const e = footnoteHome({ id: "fn-b", book: "mark", chapter: 1 });
  assert.equal(e.defaultPrevented, true, "the footnote's own way (the list on the page) stands aside");
  assert.equal(dialog().open, true);
  assert.deepEqual(tabWords(), ["Footnotes (on)", "Go deeper"]);
  const marked = [...dialog().querySelectorAll('.deeper-notes__item[aria-current="true"]')].map((li) => li.dataset.fn);
  assert.deepEqual(marked, ["fn-b"]);
  assert.equal(focused()?.dataset.fn, "fn-b", "focus on the note");
  key(dialog(), "Escape");
  assert.equal(dialog().open, false);
  assert.equal(focused()?.getAttribute("href"), "#fn-b", "focus back on its letter");
});

test("Escape, its ×, and a press on the dimmed page close it, focus going back to what opened it", () => {
  begin();
  press(heading());
  key(focused(), "Escape");
  assert.equal(dialog().open, false, "Escape");
  assert.equal(focused()?.closest(".chapter-head__go") !== null, true, "back on the heading's Go deeper");
  assert.equal(html.hasAttribute("data-sheet-open"), false, "the bars let go");
  press(heading());
  dialog().querySelector(".deeper-sheet__close").click();
  assert.equal(dialog().open, false, "its ×");
  press(standIn());
  assert.equal(dialog().open, true, "the stand-in opens it too");
  press(dialog());
  assert.equal(dialog().open, false, "a press on the dimmed page");
  assert.equal(focused()?.closest(".deeper-stand-in") !== null, true, "back on the stand-in");
});

test("a link to the page closes it and goes there; one to another page leaves it to the browser", () => {
  begin();
  press(heading());
  const link = dialog().querySelector('a[href="/glossary/#acknowledgment"]');
  const e = press(link);
  assert.equal(e.defaultPrevented, false, "a link goes where it says");
  const here = document.createElement("a");
  here.href = "#v2";
  dialog().querySelector("#deeper-sheet-pane-deeper .go-deeper").append(here);
  press(here);
  assert.equal(dialog().open, false, "a link within the page closes it");
});

test("a finger's drag down its handle closes the phone's sheet; a tablet's panel doesn't drag", async () => {
  begin();
  press(heading());
  // A finger moving 10px each 40ms: slower than a flick.
  const drag = async (el, dy) => {
    const at = (type, y) => el.dispatchEvent(new window.PointerEvent(type, { bubbles: true, pointerId: 1, pointerType: "touch", clientY: y }));
    at("pointerdown", 100);
    for (let y = 10; y <= dy; y += 10) {
      await settle(40);
      at("pointermove", 100 + y);
    }
    await settle(40);
    at("pointerup", 100 + dy);
    await settle(20);
  };
  const handle = () => dialog().querySelector(".sheet-handle");
  await drag(handle(), 30);
  assert.equal(dialog().open, true, "a short drag comes back");
  assert.equal(dialog().style.transform, "", "to where it was");
  await drag(handle(), 120);
  assert.equal(dialog().open, false, "a long one closes it");
  assert.equal(focused()?.closest(".chapter-head__go") !== null, true, "focus back on the heading's Go deeper");
  width.phone = false; // a tablet: 700 to 1099
  press(heading());
  await drag(handle(), 120);
  assert.equal(dialog().open, true, "the tablet's panel stays");
});

test("with the verse numbers off, or from 1100px, nothing answers and the page keeps its sections", () => {
  html.dataset.vn = "off";
  begin();
  assert.equal(press(heading()).defaultPrevented, false);
  assert.equal(footnoteHome({ id: "fn-a", book: "mark", chapter: 1 }).defaultPrevented, false);
  assert.equal(dialog()?.open ?? false, false);
  delete html.dataset.vn;
  width.narrow = false;
  assert.equal(press(heading()).defaultPrevented, false);
  assert.equal(dialog()?.open ?? false, false);
});

test("a chapter read on into opens its own: its name, its rows, its notes by their prefixed ids", () => {
  begin({ loaded: true });
  press(document.querySelector('.read-on__chapter a[data-go-deeper][data-chapter="2"]'));
  assert.equal(dialog().querySelector("#deeper-sheet-title").textContent, "Mark 2");
  dialog().querySelector("#deeper-sheet-tab-notes").click();
  assert.deepEqual([...dialog().querySelectorAll(".deeper-notes__item")].map((li) => li.dataset.fn), ["mark-2-fn-a", "mark-2-fn-b"]);
  key(dialog(), "Escape");
  // margin-footnote.js names the note as its chapter's list does, unprefixed.
  assert.equal(footnoteHome({ id: "fn-a", book: "mark", chapter: 2 }).defaultPrevented, true);
  assert.equal(dialog().querySelector("#deeper-sheet-title").textContent, "Mark 2");
  assert.equal(focused()?.dataset.fn, "mark-2-fn-a");
});

test("a chapter with no footnotes says so in its tab, and “See in footnotes →” is left to the page", () => {
  begin({ notes: false });
  press(heading());
  dialog().querySelector("#deeper-sheet-tab-notes").click();
  assert.equal(dialog().querySelector(".deeper-notes__none").textContent, "Mark 1 has no footnotes.");
  key(dialog(), "Escape");
  assert.equal(footnoteHome({ id: "fn-a", book: "mark", chapter: 1 }).defaultPrevented, false);
});

test("an address naming a note opens the Footnotes tab there", () => {
  begin();
  window.location.hash = "#fn-a";
  window.dispatchEvent(new window.Event("hashchange"));
  assert.equal(dialog().open, true);
  assert.deepEqual(tabWords(), ["Footnotes (on)", "Go deeper"]);
  assert.equal(focused()?.dataset.fn, "fn-a");
});
