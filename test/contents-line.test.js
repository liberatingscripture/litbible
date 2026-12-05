// test/contents-line.test.js
//
// The contents line (src/scripts/contents-line.js): the line under the
// header on the glossary and on About, which names the part in view, steps
// from part to part with ‹ ›, lists every part, and runs the page's Back to
// top (BVJ, Checkpoint A: About's “should match the design of the sticky
// line on /glossary, including the back to top button like on /glossary.”).
// The first tests drive the module with its own page and window; the last
// hold About's line to About's page.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { window as happy } from "./helpers/browser-env.mjs";
import { ABOUT_CONTENTS } from "../src/lib/about-contents.mjs";

const { contentsLine, IN_VIEW } = await import("../src/scripts/contents-line.js");

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

const WINDOW = 900;
// Where each part's heading lies in the page.
const PLACES = [800, 2000, 3500, 5000];
const PARTS = [
  { id: "about-translator", label: "About the translator" },
  { id: "about-lit", label: "About the LIT Bible" },
  { id: "about-site", label: "About this site" },
  { id: "faq", label: "FAQs" },
];
// Where the page's scroll padding leaves a heading it scrolls to.
const PADDING = 117;

function testWindow() {
  const events = new happy.EventTarget();
  const win = {
    innerHeight: WINDOW,
    scrollY: 0,
    address: "/about/",
    addEventListener: (type, fn, o) => events.addEventListener(type, fn, o),
    removeEventListener: (type, fn) => events.removeEventListener(type, fn),
    // Frames run at once: the line draws in the frame after a scroll.
    requestAnimationFrame: (fn) => {
      fn();
      return 1;
    },
    cancelAnimationFrame: () => {},
    history: { replaceState: (_state, _title, url) => (win.address = url) },
    location: { pathname: "/about/", search: "" },
    scrollTo: ({ top }) => win.scroll(top),
    scroll: (y) => {
      win.scrollY = y;
      events.dispatchEvent(new Event("scroll"));
    },
  };
  return win;
}

/** About's line and page, as AboutLine.astro and about.astro draw them. */
function draw(win) {
  document.body.innerHTML = `
    <div class="place-line place-line--about place-line--contents place-line--sticky" data-place-line data-about-line>
      <div class="place-line__inner">
        <div class="place-line__trail">
          <span class="place-line__place">About</span><span class="place-line__sep" aria-hidden="true">/</span>
          <details class="line-list" data-line-list>
            <summary class="kit-btn kit-btn--plain line-list__button"><span class="place-line__page">The LIT</span></summary>
            <div class="line-list__panel">
              <ul class="line-list__rows" aria-label="On this page">
                ${PARTS.map((p) => `<li><a class="kit-row" href="#${p.id}" data-line-target="${p.id}">${p.label}</a></li>`).join("")}
              </ul>
            </div>
          </details>
          <span class="place-line__sep" aria-hidden="true" data-line-sep hidden>/</span>
          <span class="place-line__page" data-line-current hidden></span>
        </div>
        <nav class="place-line__turn" aria-label="Sections" data-line-turn hidden>
          <button class="kit-icon" type="button" aria-label="Previous section" data-line-step="-1"></button>
          <button class="kit-icon" type="button" aria-label="Next section" data-line-step="1"></button>
        </nav>
      </div>
    </div>
    <main id="main-content">
      <h1 id="about-title">So… who am I?</h1>
      ${PARTS.map((p) => `<section><h2 id="${p.id}">${p.label}</h2><p>Words.</p></section>`).join("")}
    </main>
    <div class="back-to-top" data-line-top><button type="button">Back to top</button></div>`;
  PARTS.forEach((p, i) => {
    const h = document.getElementById(p.id);
    h.getBoundingClientRect = () => ({ top: PLACES[i] - win.scrollY });
    h.scrollIntoView = () => win.scroll(PLACES[i] - PADDING);
  });
}

function start() {
  const win = testWindow();
  draw(win);
  const line = document.querySelector("[data-about-line]");
  const rows = new Map(PARTS.map((p) => [p.id, p.label]));
  const contents = contentsLine({
    line,
    headings: () => PARTS.map((p) => document.getElementById(p.id)),
    name: (h) => rows.get(h.id) ?? "",
    top: document.querySelector("[data-line-top]"),
    title: document.getElementById("about-title"),
    doc: document,
    win,
  });
  const $ = (s) => document.querySelector(s);
  return {
    win,
    contents,
    current: $("[data-line-current]"),
    sep: $("[data-line-sep]"),
    turn: $("[data-line-turn]"),
    prev: $('[data-line-step="-1"]'),
    next: $('[data-line-step="1"]'),
    menu: $("[data-line-list]"),
    summary: $("[data-line-list] summary"),
    top: $("[data-line-top]"),
    currentRow: () => document.querySelector('[data-line-target][aria-current="true"]')?.dataset.lineTarget ?? null,
  };
}

test("a part is the one in view once its heading reaches the window's upper third", () => {
  assert.equal(IN_VIEW, 0.33);
  const page = start();
  // Above the first part (the page's title): no name, no slash, only ›.
  assert.equal(page.turn.hidden, false, "‹ › show once the script runs");
  assert.equal(page.current.hidden, true);
  assert.equal(page.sep.hidden, true);
  assert.equal(page.currentRow(), null);
  assert.equal(page.prev.getAttribute("aria-disabled"), "true");
  assert.equal(page.next.getAttribute("aria-disabled"), "false");

  // The first heading at 300px is just below the third (297px) …
  page.win.scroll(PLACES[0] - 300);
  assert.equal(page.current.hidden, true);
  // … and at 297px it's in view.
  page.win.scroll(PLACES[0] - Math.floor(WINDOW * IN_VIEW));
  assert.equal(page.current.hidden, false);
  assert.equal(page.current.textContent, "About the translator");
  assert.equal(page.sep.hidden, false);
  assert.equal(page.currentRow(), "about-translator", "its row in the list is the current one");
  assert.equal(page.prev.getAttribute("aria-disabled"), "true", "nothing before the first part");

  page.win.scroll(PLACES[2] - 100);
  assert.equal(page.current.textContent, "About this site");
  assert.equal(page.currentRow(), "about-site");
  assert.equal(page.prev.getAttribute("aria-disabled"), "false");

  page.win.scroll(PLACES[3]);
  assert.equal(page.current.textContent, "FAQs");
  assert.equal(page.next.getAttribute("aria-disabled"), "true", "nothing after the last part");
});

test("‹ › step to the next or previous part's heading, which takes focus, and the address names it", () => {
  const page = start();
  // From the page's title, › goes to the first part.
  page.next.click();
  assert.equal(page.win.scrollY, PLACES[0] - PADDING);
  assert.equal(page.win.address, "#about-translator");
  assert.equal(document.activeElement?.id, "about-translator", "focus on the heading, not left on ›");
  assert.equal(page.current.textContent, "About the translator");

  page.next.click();
  assert.equal(page.win.address, "#about-lit");
  assert.equal(document.activeElement?.id, "about-lit");
  assert.equal(page.current.textContent, "About the LIT Bible");

  page.prev.click();
  assert.equal(page.win.address, "#about-translator");
  assert.equal(page.current.textContent, "About the translator");

  // ‹ at the first part does nothing.
  const y = page.win.scrollY;
  page.prev.click();
  assert.equal(page.win.scrollY, y);
  assert.equal(page.win.address, "#about-translator");
});

test("the list says when it is open, and closes on Escape, a press elsewhere, or a part chosen", () => {
  const page = start();
  const open = () => {
    page.menu.open = true;
    page.menu.dispatchEvent(new Event("toggle"));
  };
  assert.equal(page.summary.getAttribute("aria-expanded"), "false");
  open();
  assert.equal(page.summary.getAttribute("aria-expanded"), "true");

  page.menu.querySelector("a").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(page.menu.open, false, "Escape closes it");

  open();
  document.getElementById("about-title").dispatchEvent(new Event("pointerdown", { bubbles: true }));
  assert.equal(page.menu.open, false, "a press elsewhere closes it");

  open();
  page.menu.querySelector('[data-line-target="about-site"]').dispatchEvent(new Event("pointerdown", { bubbles: true }));
  assert.equal(page.menu.open, true, "a press inside leaves it open");
  page.menu.querySelector('[data-line-target="about-site"]').dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  assert.equal(page.menu.open, false, "a part chosen closes it; the link does the jump");
});

test("Back to top shows once the first part has scrolled away, and goes to the top with focus on the title", () => {
  const page = start();
  assert.equal(page.top.classList.contains("is-visible"), false);
  page.win.scroll(PLACES[0] - 1);
  assert.equal(page.top.classList.contains("is-visible"), false, "the first heading still in the window");
  page.win.scroll(PLACES[0] + 1);
  assert.equal(page.top.classList.contains("is-visible"), true);

  page.win.address = "/about/#about-lit";
  page.top.querySelector("button").click();
  assert.equal(page.win.scrollY, 0);
  assert.equal(page.win.address, "/about/", "the address loses its part");
  assert.equal(document.activeElement?.id, "about-title", "focus on the title, not on a button that hides");
  assert.equal(page.top.classList.contains("is-visible"), false);
});

test("update() redraws the line after the page reorders its parts (the glossary's order switch)", () => {
  const win = testWindow();
  draw(win);
  const line = document.querySelector("[data-about-line]");
  let order = PARTS.map((p) => p.id);
  const contents = contentsLine({
    line,
    headings: () => order.map((id) => document.getElementById(id)),
    name: (h) => h.id,
    doc: document,
    win,
  });
  win.scroll(PLACES[1] - 100);
  const current = document.querySelector("[data-line-current]");
  assert.equal(current.textContent, "about-lit");
  // Reordered, the parts' places follow their new order.
  order = [...order].reverse();
  order.forEach((id, i) => {
    document.getElementById(id).getBoundingClientRect = () => ({ top: PLACES[i] - win.scrollY });
  });
  contents.update();
  assert.equal(current.textContent, "about-site");
});

// ---- About's line and page ----

test("About's line lists the page's four sections, by their headings' ids, in the page's order, with the old contents' words", () => {
  const line = read("src/components/AboutLine.astro");
  const page = read("src/pages/about.astro");
  // The rail's list of the page (test/contents-rail.test.js), its sections.
  assert.deepEqual(ABOUT_CONTENTS.map(({ id, label }) => ({ id, label })), PARTS);
  assert.match(line, /\{ABOUT_CONTENTS\.map\(\(s\) => \(\s*<li><a class="kit-row" href=\{`#\$\{s\.id\}`\} data-line-target=\{s\.id\}>\{s\.label\}<\/a><\/li>/);
  const h2 = [...page.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(h2, PARTS.map((p) => p.id), "every section is an h2 on the page, in order");
  assert.match(line, /class="place-line place-line--about place-line--contents place-line--sticky"/);
  assert.match(line, /<details class="line-list" name="place-line-lists" data-line-list>/, "the page's list shares the place's list's name, one open at a time (HD-40)");
  assert.match(line, /aria-label="Previous section" data-line-step="-1"/);
  assert.match(line, /aria-label="Next section" data-line-step="1"/);
  assert.match(line, /data-line-turn hidden/, "‹ › wait for the script");
  assert.match(line, /import "\.\.\/scripts\/about-line\.js";/);
  // The place line draws it for /about, with places.mjs's names.
  assert.match(read("src/components/PlaceLine.astro"), /where\.place === "about" && where\.row === "lit" && !where\.up \? \(\s*<AboutLine place=\{place\?\.label\} name=\{where\.name\} \/>/);
});

test("About's page: the line in place of its contents panel, and one Back to top, as the glossary's", () => {
  const page = read("src/pages/about.astro");
  assert.doesNotMatch(page, /about-toc/, "the contents panel is gone");
  assert.doesNotMatch(page, /about-back|href="#top">Back to top/, "the in-flow links give way to the floating one");
  assert.match(page, /<div class="back-to-top" data-line-top data-pagefind-ignore>\s*<button type="button" class="kit-btn kit-btn--plain"><Icon name="up" \/>Back to top<\/button>/);
  assert.match(page, /<h1 class="about-hero__title" id="about-title">So… who am I\?<\/h1>/, "the title Back to top focuses");
  assert.match(read("src/scripts/about-line.js"), /getElementById\("about-title"\)/);
  assert.match(read("src/pages/glossary.astro"), /<div class="back-to-top" data-line-top data-pagefind-ignore>/);
  // The pages import the line's stylesheet; the components don't, since
  // PlaceLine.astro is on every page.
  for (const rel of ["src/pages/about.astro", "src/pages/glossary.astro"]) {
    assert.match(read(rel), /import "\.\.\/styles\/contents-line\.css";/, rel);
  }
  for (const rel of ["src/components/AboutLine.astro", "src/components/GlossaryLine.astro", "src/components/PlaceLine.astro"]) {
    assert.doesNotMatch(read(rel), /import "\.\.\/styles\/contents-line\.css"/, rel);
  }
  const css = read("src/styles/pages/about.css");
  assert.doesNotMatch(css, /about-toc|about-back/);
  assert.match(css, /\.about-page :is\(h2, h3\)\[id\] \{\s*scroll-margin-top: var\(--space-6\);/, "the glossary's breathing room below the bars");
});
