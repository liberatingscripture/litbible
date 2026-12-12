// test/header-return.test.js
//
// The header that comes back (BVJ, Featherboa's Checkpoint A, and Q85: the
// place line "accessible as a user scrolls"): on every page but Study's own,
// the header stays at the window's top, leaves on a scroll down, and comes
// back on any scroll up, the line under it that the reader works staying
// too. The first tests hold src/lib/header-return.mjs's rule; the next hold
// the markup and the stylesheet, since happy-dom has no layout and Astro
// doesn't run here; the rest drive src/scripts/header-return.js over a
// page's header and line, written out below, with a window whose scroll the
// test moves.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import "./helpers/browser-env.mjs";
import { NUDGE, PHONE_QUERY, heightValue, returnsHere, stepped, topValue } from "../src/lib/header-return.mjs";

const { start } = await import("../src/scripts/header-return.js");

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

// ── The rule ───────────────────────────────────────────────────────────

test("it comes back on every page but Study's own, and a phone's reading page keeps its two bars", () => {
  assert.equal(returnsHere({ desk: false, reading: false, phone: false }), true, "a page on a computer");
  assert.equal(returnsHere({ desk: false, reading: true, phone: false }), true, "the Read page on a computer");
  assert.equal(returnsHere({ desk: false, reading: false, phone: true }), true, "a page on a phone");
  assert.equal(returnsHere({ desk: false, reading: true, phone: true }), false, "the Read page on a phone: its bars");
  assert.equal(returnsHere({ desk: true, reading: false, phone: false }), false, "Study's own page");
});

const HOME = 120;
const frame = (s, y, rest = {}) =>
  stepped({ y, last: s.y, height: 800, mark: s.mark, home: HOME, away: s.away, held: false, ...rest });

test("the reader's own scrolling follows the phone bars' rule, nudge and all", () => {
  assert.equal(NUDGE, 8);
  let s = { y: 500, mark: 500, away: false };
  const go = (y, rest) => (s = { ...frame(s, y, rest), y });
  go(504);
  assert.equal(s.away, false, "four pixels down: still showing");
  go(520);
  assert.equal(s.away, true, "a scroll down past its place: away");
  go(510);
  assert.equal(s.away, false, "any scroll up: back");
  go(900, { held: true });
  assert.equal(s.away, false, "held: it stays");
  go(60);
  assert.deepEqual({ afloat: s.afloat, away: s.away }, { afloat: false, away: false }, "in its place: shown");
});

test("a scroll the page makes to hold the reader's line neither hides the header nor brings it back", () => {
  const shown = frame({ y: 500, mark: 500, away: false }, 3500, { hold: true });
  assert.deepEqual(shown, { afloat: true, away: false, mark: 3500 }, "a chapter above, the reader scrolling up: still shown");
  const hidden = frame({ y: 3000, mark: 3000, away: true }, 2990, { hold: true });
  assert.deepEqual(hidden, { afloat: true, away: true, mark: 2990 }, "the Display tray's size, the header away: still away");
  assert.equal(frame({ y: 500, mark: 500, away: true }, 900, { hold: true, held: true }).away, false, "held, it shows");
});

test("a jump of more than a window brings it back going up, and going down leaves it as it was", () => {
  assert.equal(frame({ y: 500, mark: 500, away: false }, 4000).away, false, "a link down the page, the header showing: still shown");
  assert.equal(frame({ y: 500, mark: 500, away: true }, 4000).away, true, "the header away: still away");
  assert.equal(frame({ y: 4000, mark: 4000, away: true }, 1500).away, false, "a jump up: back, as any scroll up");
  assert.equal(frame({ y: 500, mark: 500, away: false }, 4000).mark, 4000, "the next scroll is measured from where it landed");
});

test("the attribute: away, afloat, and lifted, in that order, empty at the page's top", () => {
  assert.equal(topValue({ lifted: false, afloat: false, away: false }), "");
  assert.equal(topValue({ lifted: true, afloat: false, away: false }), "lifted", "scrolled a little, over the page");
  assert.equal(topValue({ lifted: true, afloat: true, away: false }), "afloat lifted");
  assert.equal(topValue({ lifted: true, afloat: true, away: true }), "away afloat lifted");
  assert.equal(topValue({ lifted: false, afloat: false, away: true }), "", "away means nothing in its own place");
});

test("a height is whole pixels, rounded down, and nothing for a box that isn't drawn", () => {
  assert.equal(heightValue(80.6), "80px");
  assert.equal(heightValue(37), "37px");
  assert.equal(heightValue(0), "0px");
  assert.equal(heightValue(Number.NaN), "0px");
});

// ── The markup and the stylesheet ──────────────────────────────────────

test("every header but Study's own page's comes back, and the lines the reader works stay", () => {
  const header = read("src/components/SiteHeader.astro");
  // Study's own page: /desk's deskTitle until Phase 9c, /study's place after.
  assert.match(header, /const returns = !(deskTitle|studyPage);/);
  assert.match(header, /\$\{returns \? "site-header--returns" : ""\}/);
  assert.match(header, /import "\.\.\/scripts\/header-return\.js";/);
  assert.match(read("src/components/PlaceLine.astro"), /class="place-line place-line--reading place-line--sticky"/);
  assert.match(read("src/components/GlossaryLine.astro"), /class="place-line place-line--glossary place-line--contents place-line--sticky"/);
  assert.match(read("src/components/AboutLine.astro"), /class="place-line place-line--about place-line--contents place-line--sticky"/);
});

test("the header stays only where scripts run; away it rises 8px and fades at Settled and takes no clicks (MO-03)", () => {
  const css = read("src/styles/header.css");
  assert.match(css, /@media screen and \(scripting: enabled\) \{[^]*?\.site-header--returns \{\s*position: sticky;\s*top: 0;/);
  assert.match(
    css,
    /:root\[data-top~="away"\] \.site-header--returns \{\s*opacity: 0;\s*pointer-events: none;\s*transform: translateY\(calc\(-1 \* var\(--space-2\)\)\);\s*transition:\s*transform var\(--dur-settled-out\) var\(--ease\),\s*opacity var\(--dur-settled-out\) var\(--ease\);/,
  );
  assert.match(css, /\.place-line--sticky \{\s*position: sticky;\s*top: var\(--header-shown\);/, "the line under the header while it shows");
  assert.match(css, /:root\[data-top~="away"\] \{\s*--header-shown: 0px;/, "and at the window's top while it's away");
  assert.match(css, /scroll-padding-top: calc\(var\(--stuck-header\) \+ var\(--stuck-line\)\);/, "a link lands below both");
  assert.doesNotMatch(
    css,
    /\.place-line--reading:has\(\.place-line__find:not\(\[hidden\]\)\) \{\s*position: relative;/,
    "searching keeps the line sticky",
  );
});

// ── Driving it ─────────────────────────────────────────────────────────

const HEADER = 80;
const LINE = 37;
const MAIN_TOP = HEADER + LINE; // where the page's main content starts

/** A page's header and the line under it, as SiteHeader.astro and
 *  PlaceLine.astro draw them, cut to what the script reads. */
function draw({ reading = false, desk = false, line = true, rail = false } = {}) {
  document.body.innerHTML = `
    <header class="site-header site-header--returns${reading ? " site-header--reading" : ""}">
      <div class="site-header__inner">
        <nav class="site-nav"><details class="site-nav__group" name="site-nav"><summary>About</summary><ul class="site-nav__menu"></ul></details></nav>
        <div class="site-header__actions"><button type="button" class="kit-icon" data-font-toggle aria-expanded="false">Aa</button></div>
      </div>
    </header>
    ${line ? `<div class="place-line place-line--reading place-line--sticky" data-place-line>
      <div class="place-line__inner"><details class="line-list" data-line-list><summary>The LIT</summary></details>
      <nav class="place-line__turn"><a class="kit-icon" href="/john-4" rel="next" id="next">Next</a></nav>
      <button type="button" class="place-line__notebook" data-desk-toggle aria-expanded="false" aria-controls="deskPanel" id="notebook">Notebook</button></div>
    </div>` : ""}
    <dialog id="picker"></dialog>
    ${rail ? `<nav class="contents-rail" data-contents-rail><a class="kit-row" href="#faq" id="faq-row">FAQs</a></nav>` : ""}
    <main id="main-content">${desk ? "<div data-desk-page></div>" : ""}<p id="text">For God so loved the world.</p></main>`;
  const root = document.documentElement;
  Object.defineProperty(root, "scrollHeight", { value: 20000, configurable: true });
  const header = document.querySelector(".site-header");
  header.getBoundingClientRect = () => ({ top: 0, bottom: HEADER, height: HEADER });
  const placeLine = document.querySelector(".place-line--sticky");
  if (placeLine) placeLine.getBoundingClientRect = () => ({ top: HEADER, bottom: MAIN_TOP, height: LINE });
  return {
    root,
    header,
    placeLine,
    menu: document.querySelector("details"),
    list: document.querySelector("[data-line-list]"),
    aa: document.querySelector("[data-font-toggle]"),
    next: document.getElementById("next"),
    notebook: document.getElementById("notebook"),
    text: document.getElementById("text"),
    picker: document.getElementById("picker"),
    top: () => root.getAttribute("data-top"),
  };
}

/** A window whose scroll position and width the test sets, its frames run
 *  when the test says. Its events are happy-dom's window's. */
function testWindow({ phone = false } = {}) {
  const frames = [];
  const media = {
    matches: phone,
    listeners: [],
    addEventListener(type, fn) {
      this.listeners.push(fn);
    },
  };
  let y = 0;
  return {
    get scrollY() {
      return y;
    },
    innerHeight: 800,
    matchMedia: (query) => {
      assert.equal(query, PHONE_QUERY);
      return media;
    },
    addEventListener: (...args) => window.addEventListener(...args),
    requestAnimationFrame: (fn) => frames.push(fn),
    media,
    /** Scrolls to `to` and lets the frame the scroll asked for run. */
    scrollTo(to) {
      y = to;
      window.dispatchEvent(new Event("scroll"));
      while (frames.length) frames.shift()();
    },
    /** The reader's own hand on the page: a wheel. */
    wheel() {
      window.dispatchEvent(new Event("wheel"));
    },
  };
}

/** Draws the page, starts the script on it, and stops it after `fn`. */
async function withHeader(options, fn) {
  const page = draw(options);
  const win = testWindow(options);
  let hold = false;
  // happy-dom has no layout: the main content starts at MAIN_TOP in the page.
  document.getElementById("main-content").getBoundingClientRect = () => ({ top: MAIN_TOP - win.scrollY });
  const stop = start({ doc: document, win, holding: () => hold });
  try {
    await fn({ ...page, win, setHold: (on) => (hold = on) });
  } finally {
    stop();
  }
  assert.equal(page.root.hasAttribute("data-top"), false, "stopping takes the attribute away");
  assert.equal(page.root.style.getPropertyValue("--stuck-header"), "", "and the measures");
}

const press = (el, type = "pointerdown") => el.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }));

test("nothing leaves before the reader first scrolls, touches, clicks, or types, so a link arrives with the header", () =>
  withHeader({}, ({ win, top }) => {
    assert.equal(top(), "");
    win.scrollTo(2400);
    assert.equal(top(), "afloat lifted", "a jump down the page by a link: shown, over the text");
    win.wheel();
    win.scrollTo(2500);
    assert.equal(top(), "away afloat lifted", "the reader's own scroll down: away");
  }));

test("it leaves on a scroll down past its place and comes back on any scroll up; in its place it always shows", () =>
  withHeader({}, ({ win, top }) => {
    win.wheel();
    win.scrollTo(60);
    assert.equal(top(), "lifted", "scrolled, still in its own place");
    win.scrollTo(400);
    assert.equal(top(), "away afloat lifted");
    win.scrollTo(395);
    assert.equal(top(), "away afloat lifted", "a nudge back up is nothing");
    win.scrollTo(380);
    assert.equal(top(), "afloat lifted", "a scroll up is");
    win.scrollTo(0);
    assert.equal(top(), "");
  }));

test("it measures the header and the line, from which the line, the scroll padding, and the Notebook are placed", () =>
  withHeader({}, ({ root }) => {
    assert.equal(root.style.getPropertyValue("--stuck-header"), `${HEADER}px`);
    assert.equal(root.style.getPropertyValue("--stuck-line"), `${LINE}px`);
  }));

test("a press in the header or the line holds both as they are, so ‹ › step with the line where it was; the reader's next scroll lets go", () =>
  withHeader({}, ({ win, top, next, text }) => {
    win.wheel();
    win.scrollTo(400);
    win.scrollTo(300);
    assert.equal(top(), "afloat lifted");
    press(next);
    win.scrollTo(700);
    assert.equal(top(), "afloat lifted", "the next chapter's heading, landed on by a scroll down: still shown");
    win.wheel();
    win.scrollTo(900);
    assert.equal(top(), "away afloat lifted", "a wheel is the reader's own: away again");
    // The header away. Had the press brought it back, the header would have
    // covered the line at once and taken the click: a real press, in
    // Chrome, stepped nowhere.
    press(next);
    next.dispatchEvent(new Event("focusin", { bubbles: true }));
    assert.equal(top(), "away afloat lifted", "pressed while away: still away, the line where it was");
    win.scrollTo(1300);
    assert.equal(top(), "away afloat lifted", "› lands on the next part");
    win.scrollTo(1000);
    assert.equal(top(), "away afloat lifted", "‹ lands on the one before, a scroll up: still away");
    win.wheel();
    win.scrollTo(980);
    assert.equal(top(), "afloat lifted", "the reader's own scroll up brings it back");
    win.scrollTo(1100);
    assert.equal(top(), "away afloat lifted");
    press(next);
    press(text);
    win.scrollTo(1000);
    assert.equal(top(), "afloat lifted", "a press elsewhere lets go too: a scroll up brings it back again");
  }));

test("a press in the rail of what is on the page holds them the same way, so a row goes to its part with the rail where it was", () =>
  withHeader({ rail: true }, ({ win, top, text }) => {
    const row = document.getElementById("faq-row");
    win.wheel();
    win.scrollTo(400);
    win.scrollTo(300);
    assert.equal(top(), "afloat lifted");
    press(row);
    win.scrollTo(700);
    assert.equal(top(), "afloat lifted", "the part landed on by a scroll down: still shown");
    win.wheel();
    win.scrollTo(900);
    assert.equal(top(), "away afloat lifted", "the reader's own scroll lets go");
    press(row);
    win.scrollTo(500);
    assert.equal(top(), "away afloat lifted", "away: a row up the page leaves it away");
    press(text);
    win.scrollTo(400);
    assert.equal(top(), "afloat lifted", "a press elsewhere lets go");
  }));

test("a menu or the Display tray open in the header, or a keyboard's focus in it, brings it back and keeps it", () =>
  withHeader({}, ({ win, top, menu, aa }) => {
    win.wheel();
    win.scrollTo(600);
    assert.equal(top(), "away afloat lifted");
    menu.open = true;
    win.scrollTo(500);
    win.scrollTo(900);
    assert.equal(top(), "afloat lifted", "a place's menu is open");
    menu.open = false;
    aa.setAttribute("aria-expanded", "true");
    win.scrollTo(1300);
    assert.equal(top(), "afloat lifted", "the Display tray is open");
    aa.setAttribute("aria-expanded", "false");
    win.wheel();
    win.scrollTo(1700);
    assert.equal(top(), "away afloat lifted");
    aa.focus();
    win.scrollTo(2100);
    assert.equal(top(), "afloat lifted", "a Tab into the faded header brings it back");
    aa.blur();
    win.scrollTo(2500);
    assert.equal(top(), "away afloat lifted");
  }));

test("the line's list or search, a dialog, or a keyboard's focus in the line keeps the header as it is, shown or away", () =>
  withHeader({}, ({ win, top, list, picker, next, placeLine }) => {
    win.wheel();
    win.scrollTo(600);
    assert.equal(top(), "away afloat lifted");
    picker.setAttribute("open", "");
    win.scrollTo(500);
    assert.equal(top(), "away afloat lifted", "the passage picker, drawn under the line: the line stays where it was");
    picker.removeAttribute("open");
    win.scrollTo(450);
    assert.equal(top(), "afloat lifted", "closed, a scroll up brings it back");
    picker.setAttribute("open", "");
    win.scrollTo(900);
    assert.equal(top(), "afloat lifted", "opened with the header showing, it stays");
    picker.removeAttribute("open");
    win.scrollTo(1000);
    assert.equal(top(), "away afloat lifted");
    list.open = true;
    win.scrollTo(950);
    assert.equal(top(), "away afloat lifted", "the line's list is open");
    list.open = false;
    placeLine.setAttribute("data-search-open", "");
    win.scrollTo(900);
    assert.equal(top(), "away afloat lifted", "the line's search is open");
    placeLine.removeAttribute("data-search-open");
    next.focus();
    win.scrollTo(850);
    assert.equal(top(), "away afloat lifted", "a keyboard's focus is in the line");
    next.blur();
    win.scrollTo(800);
    assert.equal(top(), "afloat lifted", "and then a scroll up brings it back");
  }));

test("the Notebook docked open beside the text holds nothing, though its button in the line says it's expanded", () =>
  withHeader({}, ({ win, top, notebook }) => {
    notebook.setAttribute("aria-expanded", "true");
    win.wheel();
    win.scrollTo(400);
    assert.equal(top(), "away afloat lifted");
    win.scrollTo(380);
    assert.equal(top(), "afloat lifted");
  }));

test("the page's own moves aren't the reader's: a hold changes nothing, and a chapter read on into above is a hold", () =>
  withHeader({}, ({ win, top, setHold }) => {
    win.wheel();
    win.scrollTo(3000);
    win.scrollTo(2900);
    assert.equal(top(), "afloat lifted", "the reader scrolling up");
    setHold(true);
    win.scrollTo(2950);
    assert.equal(top(), "afloat lifted", "keepReadingPlace's scroll down: still shown");
    setHold(false);
    document.dispatchEvent(new CustomEvent("lit:read-on", { detail: { type: "loaded", book: "john", chapter: 2 } }));
    win.scrollTo(3500);
    assert.equal(top(), "afloat lifted", "a chapter above and its hold: still shown");
    win.scrollTo(3600);
    assert.equal(top(), "away afloat lifted", "the reader's next scroll down counts again");
  }));

test("a phone's reading page and Study's own page are left to their own bars and header", async () => {
  await withHeader({ reading: true, phone: true }, ({ win, top, root }) => {
    win.wheel();
    win.scrollTo(900);
    assert.equal(top(), null, "the phone's bars are phone-bars.js's");
    assert.equal(root.style.getPropertyValue("--stuck-header"), "");
  });
  await withHeader({ reading: true, phone: false }, ({ win, top }) => {
    win.wheel();
    win.scrollTo(400);
    assert.equal(top(), "away afloat lifted", "the Read page on a computer comes back like any page");
    win.media.matches = true;
    for (const fn of win.media.listeners) fn();
    assert.equal(top(), null, "narrowed to a phone: the bars take over");
  });
  await withHeader({ desk: true }, ({ win, top }) => {
    win.wheel();
    win.scrollTo(900);
    assert.equal(top(), null);
  });
});

test("a page whose header doesn't come back is left alone", () => {
  document.body.innerHTML = '<header class="site-header"></header><main id="main-content"></main>';
  const stop = start({ doc: document, win: testWindow() });
  assert.equal(document.documentElement.hasAttribute("data-top"), false);
  stop();
});
