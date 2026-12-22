// test/contents-rail.test.js
//
// The rail of what is on a page (ContentsRail.astro, contents-rail.css,
// contents-rail.js; BVJ, 2026-12-01, Q305: “the rail should show the page's
// contents, not the other pages under About”): About's sections and their
// parts, the podcast's seasons, and the glossary's entries under the switch
// that orders them, on a computer; no other page has one.
//
// The first tests drive the script and its rules; the next hold the markup
// and the stylesheets, since Astro doesn't run here and happy-dom has no
// layout; the last read the built pages in dist/ when a build newer than the
// code is there (CI tests before it builds, so there they skip).

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import "./helpers/browser-env.mjs";
import { ABOUT_CONTENTS } from "../src/lib/about-contents.mjs";

const { contentsRail, scrollToShow } = await import("../src/scripts/contents-rail.js");
const { IN_VIEW, partInView } = await import("../src/scripts/contents-line.js");

const repo = join(import.meta.dirname, "..");
const read = (rel) => readFileSync(join(repo, rel), "utf8");
/** A component's markup, after its frontmatter. */
const markup = (rel) => read(rel).split(/\r?\n---\r?\n/)[1];

// ── The rules ──────────────────────────────────────────────────────────

const at = (top) => ({ getBoundingClientRect: () => ({ top }) });

test("the part in view is the last whose heading has reached the window's upper third, and none above the first", () => {
  const win = { innerHeight: 900 };
  const edge = 900 * IN_VIEW;
  assert.equal(partInView([at(edge + 1), at(900)], win), -1);
  assert.equal(partInView([at(edge), at(900)], win), 0, "at the third, it is in view");
  assert.equal(partInView([at(-4000), at(-20), at(600)], win), 1);
  assert.equal(partInView([], win), -1);
});

test("a marked row is shown whole, a row's room inside the box's two ends, and a row that shows moves nothing", () => {
  const box = { scroll: 400, height: 300, room: 36 };
  assert.equal(scrollToShow({ ...box, top: 500, bottom: 538 }), 400, "it shows");
  assert.equal(scrollToShow({ ...box, top: 436, bottom: 474 }), 400, "a row's room under the top: it shows");
  assert.equal(scrollToShow({ ...box, top: 420, bottom: 458 }), 384, "too near the top: up by what it lacks");
  assert.equal(scrollToShow({ ...box, top: 10, bottom: 48 }), 0, "the first row: never above the box's start");
  assert.equal(scrollToShow({ ...box, top: 640, bottom: 678 }), 414, "too near the foot: down by what it lacks");
});

// ── The script ─────────────────────────────────────────────────────────

const WINDOW = 900;
const ROW = 38;
const BOX = 120;
const PLACES = { one: 800, two: 2000, "two-a": 2400, three: 3500 };

/** A page with a rail of three parts, the second with a part of its own,
 *  and a window whose scroll the test moves. happy-dom lays nothing out, so
 *  the rows, the box, and the parts are given their places. */
function start({ drawn = true, second = false } = {}) {
  document.body.innerHTML = `
    <nav class="contents-rail" data-contents-rail>
      <div data-rail-box>
        <ul data-gloss-list="lit">
          <li><a class="kit-row" href="#one" data-rail-target="one">One</a></li>
          <li><a class="kit-row" href="#two" data-rail-target="two">Two</a>
            <ul><li><a class="kit-row" href="#two-a" data-rail-target="two-a">Two, a</a></li></ul></li>
          <li><a class="kit-row" href="#three" data-rail-target="three">Three</a></li>
          <li><a class="kit-row" href="#gone" data-rail-target="gone">A part the page hasn't</a></li>
        </ul>
        ${second ? `<ul data-gloss-list="traditional" hidden>
          <li><a class="kit-row" href="#three" data-rail-target="three">Drei</a></li>
          <li><a class="kit-row" href="#one" data-rail-target="one">Eins</a></li>
        </ul>` : ""}
      </div>
    </nav>
    <main>${Object.keys(PLACES).map((id) => `<h2 id="${id}">${id}</h2>`).join("")}</main>`;
  const listeners = new Map();
  const win = {
    innerHeight: WINDOW,
    scrollY: 0,
    addEventListener: (type, fn) => listeners.set(type, fn),
    requestAnimationFrame: (fn) => {
      fn();
      return 1;
    },
    cancelAnimationFrame: () => {},
    scroll: (y) => {
      win.scrollY = y;
      listeners.get("scroll")();
    },
    reorder: () => listeners.get("glossary-reordered")(),
  };
  for (const [id, top] of Object.entries(PLACES)) {
    document.getElementById(id).getBoundingClientRect = () => ({ top: top - win.scrollY });
  }
  const rail = document.querySelector("[data-contents-rail]");
  const box = rail.querySelector("[data-rail-box]");
  let shown = drawn;
  rail.getClientRects = () => (shown ? [{}] : []);
  box.getBoundingClientRect = () => ({ top: 100 });
  Object.defineProperty(box, "clientHeight", { value: BOX, configurable: true });
  rail.querySelectorAll("[data-rail-target]").forEach((row, i) => {
    row.getBoundingClientRect = () => ({ top: 100 + i * ROW - box.scrollTop });
    Object.defineProperty(row, "offsetHeight", { value: ROW, configurable: true });
  });
  const it = contentsRail(rail, { doc: document, win });
  return { it, win, rail, box, show: (on) => (shown = on), marked: () => [...rail.querySelectorAll('[aria-current="true"]')].map((row) => row.textContent) };
}

test("it marks the row of the part in view, one at a time, and none above the first", () => {
  const { win, marked } = start();
  assert.deepEqual(marked(), [], "the page's top");
  win.scroll(800 - 100);
  assert.deepEqual(marked(), ["One"]);
  win.scroll(2000 - 100);
  assert.deepEqual(marked(), ["Two"]);
  win.scroll(2400 - 100);
  assert.deepEqual(marked(), ["Two, a"], "a part inside a part is a row of its own");
  win.scroll(3500);
  assert.deepEqual(marked(), ["Three"], "a row whose part the page hasn't is passed over");
  win.scroll(0);
  assert.deepEqual(marked(), [], "back at the top, none");
});

test("the marked row is kept in sight where the rows scroll, unless the reader has the pointer or a keyboard's focus in them", () => {
  const { win, box, rail } = start();
  win.scroll(3500);
  // The fourth row: 114 to 152 of the rows, the box 120 tall.
  assert.equal(box.scrollTop, 152 + 36 - BOX);
  win.scroll(700);
  assert.equal(box.scrollTop, 0, "and back up");
  const matches = box.matches.bind(box);
  box.matches = (s) => (s === ":hover" ? true : matches(s));
  win.scroll(3500);
  assert.equal(box.scrollTop, 0, "the pointer over them: they stay");
  box.matches = (s) => (s === ":hover" ? false : matches(s));
  win.scroll(700);
  const row = rail.querySelector('[data-rail-target="one"]');
  row.focus();
  const visible = row.matches.bind(row);
  row.matches = (s) => (s === ":focus-visible" ? true : visible(s));
  win.scroll(3500);
  assert.equal(box.scrollTop, 0, "a keyboard's focus in them: they stay");
  assert.equal(rail.querySelector('[aria-current="true"]').textContent, "Three", "and the mark still moves");
});

test("it writes nothing while the rail isn't drawn, and catches up when it is", () => {
  const { win, show, marked } = start({ drawn: false });
  win.scroll(2000);
  assert.deepEqual(marked(), []);
  show(true);
  win.scroll(2001);
  assert.deepEqual(marked(), ["Two"]);
});

test("the glossary's other order: the list that shows has the mark", () => {
  const { win, rail, marked } = start({ second: true });
  win.scroll(3500);
  assert.deepEqual(marked(), ["Three"]);
  rail.querySelectorAll("[data-gloss-list]").forEach((list) => (list.hidden = !list.hidden));
  // The page's entries were put in the other order too: "three" first, then
  // "one," which the reader has reached.
  document.getElementById("three").getBoundingClientRect = () => ({ top: -900 });
  document.getElementById("one").getBoundingClientRect = () => ({ top: 200 });
  win.reorder();
  assert.deepEqual(marked(), ["Eins"]);
});

// ── The markup and the stylesheets ─────────────────────────────────────

test("the rail is a navigation landmark of plain links, kit rows, with no fold and no heading of its own", () => {
  const rail = markup("src/components/ContentsRail.astro");
  assert.ok(rail.includes('<nav class="contents-rail" aria-label={label} data-contents-rail data-pagefind-ignore>'));
  assert.match(rail, /<slot \/>\s*<div class="contents-rail__box" data-rail-box>/, "what stands over the rows doesn't scroll with them");
  assert.match(rail, /<a class="kit-row" href=\{`#\$\{part\.id\}`\} data-rail-target=\{part\.id\}>/);
  assert.match(rail, /<a class="kit-row" href=\{`#\$\{inside\.id\}`\} data-rail-target=\{inside\.id\}>/);
  assert.doesNotMatch(rail, /kit-row--side|<details|<h[1-6]/, "never the sidebar's look");
  assert.match(rail, /import "\.\.\/scripts\/contents-rail\.js";/);
  // The script takes nothing of Study's.
  assert.deepEqual([...read("src/scripts/contents-rail.js").matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1]), ["./contents-line.js"]);
});

test("Layout draws a page's rail before <main>, so the skip link passes it; a page without one is as it was", () => {
  const layout = read("src/layouts/Layout.astro");
  assert.match(
    layout,
    /\{Astro\.slots\.has\("rail"\) \? \(\s*<div class="rail-shell">\s*<slot name="rail" \/>\s*<main id="main-content" class="rail-shell__page"/,
  );
  assert.doesNotMatch(layout, /place-rail|PlaceRail|where\.rail/);
  assert.ok(!existsSync(join(repo, "src/components/PlaceRail.astro")) && !existsSync(join(repo, "src/styles/place-rail.css")), "About's rail of pages is gone");
  for (const [rel, rail] of [
    ["src/pages/about.astro", '<ContentsRail slot="rail" label="On this page" lists={[{ parts: ABOUT_CONTENTS }]} />'],
    ["src/pages/glossary.astro", '<ContentsRail\n    slot="rail"\n    label="On this page"'],
  ]) {
    assert.ok(read(rel).includes(rail), rel);
  }
});

test("a page says from which width its rail is drawn and how wide the page beside it is; until then nothing changes", () => {
  const css = read("src/styles/contents-rail.css");
  assert.match(css, /^\.contents-rail \{\s*display: var\(--rail, none\);/m);
  assert.match(css, /^\.rail-shell \{\s*display: var\(--rail-shell, block\);/m);
  assert.match(
    css,
    /minmax\(var\(--col-side\), 1fr\)\s*minmax\(0, var\(--rail-page, var\(--col-text\)\)\)\s*minmax\(0, 1fr\)/,
    "the quiet side's 220, the page as wide as itself, the rest",
  );
  assert.match(css, /position: sticky;\s*top: calc\(var\(--header-shown\) \+ var\(--stuck-line\) \+ var\(--space-5\)\);/, "in view under the header and the line");
  assert.match(css, /\.contents-rail__box \{\s*min-height: 0;\s*overflow-y: auto;\s*\}/, "a wheel past its ends scrolls the page: nothing contains it");
  assert.doesNotMatch(css, /overscroll-behavior/);
  assert.match(css, /@media print \{\s*\.contents-rail \{\s*display: none;/);
  // Each page's own words for it, on a screen alone.
  const pages = {
    "src/styles/pages/about.css": [/@media screen and \(min-width: 1100px\) \{\s*html \{\s*--rail: flex;\s*--rail-shell: grid;\s*--rail-page: calc\(60 \* var\(--ch\) \* var\(--reading-scale, 1\) \+ 2 \* var\(--space-5\)\);/],
    "src/styles/pages/found-in-translation-podcast.css": [/@media screen and \(min-width: 1100px\) \{\s*html \{\s*--rail: flex;\s*--rail-shell: grid;\s*--rail-page: 1000px;/],
    "src/styles/pages/glossary.css": [
      /@media screen and \(min-width: 1200px\) \{\s*html:not\(\[data-font="dyslexic"\]\[data-size="xl"\]\) \{\s*--gloss-rail: 1;\s*--rail: flex;\s*--rail-shell: grid;/,
      /@media screen and \(min-width: 1320px\) \{\s*html \{\s*--gloss-rail: 1;\s*--rail: flex;\s*--rail-shell: grid;/,
    ],
  };
  for (const [rel, rules] of Object.entries(pages)) for (const rule of rules) assert.match(read(rel), rule, rel);
  for (const rel of readdirSync(join(repo, "src/styles/pages")).map((f) => `src/styles/pages/${f}`)) {
    if (!pages[rel]) assert.doesNotMatch(read(rel), /--rail(-shell)?:|place-shell|--place-page|@container place-page/, rel);
  }
  // The widths are the pages' own columns.
  assert.match(read("src/styles/pages/about.css"), /\.about-body \{\s*max-width: calc\(60 \* var\(--ch\)\);/);
  assert.match(read("src/styles/pages/found-in-translation-podcast.css"), /\.fit-episodes__inner \{\s*max-width: 1000px;/);
});

test("the glossary's column stands where it stands with no rail: the rail's first column is that room, and the two formulas are one", () => {
  const css = read("src/styles/pages/glossary.css");
  const formula = (text) => text.replace(/\s+/g, " ").trim();
  const column = /\.gloss-col \{[^}]*?left: calc\(\(1 - var\(--gloss-rail, 0\)\) \* max\(\s*38px,\s*(min\([\s\S]*?\n {6}\))\s*\)\);/.exec(css);
  assert.ok(column, "the column's left, none beside the rail");
  const shell = /html \.rail-shell \{[\s\S]*?grid-template-columns:\s*max\(\s*calc\(var\(--col-side\) \+ 16px\),\s*(min\([\s\S]*?\n {6}\))\s*\)\s*minmax\(0, 1fr\);/.exec(css);
  assert.ok(shell, "the shell's first column, never less than the rail's");
  assert.equal(formula(shell[1]), formula(column[1].replaceAll("var(--reading-width)", "var(--gloss-rw)")));
  assert.match(css, /--gloss-left: calc\(\(1 - var\(--gloss-rail, 0\)\) \* max\(/, "the margin's note counts the column's left the same way");
});

test("the podcast's seasons: the rail in place of the row of seasons and each season's way back to it, which stay in a narrower window", () => {
  const list = markup("src/components/PodcastEpisodesFlat.astro");
  assert.ok(list.includes('<ContentsRail\n    label="Seasons"\n    lists={[{ parts: seasonKeys.map((key) => ({ id: `fit-season-${key}`, label: seasonLabel(key) })) }]}\n  />'));
  assert.ok(list.indexOf("<ContentsRail") < list.indexOf('<div class="rail-shell__page">'), "the rail, then the episodes");
  assert.ok(list.includes('<nav id="fit-season-nav" class="fit-season-nav" aria-label="Jump to season">'), "the row of seasons is still the way on a phone");
  assert.ok(read("src/pages/found-in-translation-podcast.astro").includes('<div class="fit-episodes__inner rail-shell">'));
  const css = read("src/styles/pages/found-in-translation-podcast.css");
  assert.match(css, /\.fit-episodes \.fit-season-nav-wrap,\s*\.fit-episodes \.fit-season-top \{\s*display: none;/);
});

test("the glossary's switch stands in the rail and in the line, one component, and one script keeps the two alike", () => {
  const order = markup("src/components/GlossaryOrder.astro");
  assert.ok(order.includes('<div class="gloss-order" data-gloss-order hidden>'), "it waits for the script");
  assert.match(order, /class="kit-choices kit-segments gloss-order__choices" role="group" aria-labelledby=\{id\}/, "the kit's outlined row");
  assert.ok(read("src/components/GlossaryLine.astro").includes('<GlossaryOrder id="gloss-order-label" />'));
  assert.ok(read("src/pages/glossary.astro").includes('<GlossaryOrder id="gloss-rail-order-label" />'));
  const js = read("src/scripts/glossary-line.js");
  assert.match(js, /const switches = Array\.from\(document\.querySelectorAll\("\[data-gloss-order\]"\)\);/);
  assert.match(js, /const lists = Array\.from\(document\.querySelectorAll\("\[data-gloss-list\]"\)\);/);
  // The entry being read stays where it is as the order changes around it.
  assert.match(js, /window\.scrollBy\(\{ top: read\.getBoundingClientRect\(\)\.top - before, behavior: "instant" \}\);\s*window\.dispatchEvent\(new CustomEvent\("glossary-reordered"\)\);/);
});

test("About's contents are its headings: the sections' and their parts', in the page's order, a part in its heading's own words", () => {
  const page = read("src/pages/about.astro");
  const headings = [...page.matchAll(/<h([23]) id="([^"]+)">([^<]+)<\/h\1>/g)].map((m) => ({ level: m[1], id: m[2], words: m[3] }));
  const listed = ABOUT_CONTENTS.flatMap((section) => [
    { level: "2", id: section.id },
    ...(section.parts ?? []).map((part) => ({ level: "3", id: part.id, words: part.label })),
  ]);
  assert.deepEqual(headings.map(({ level, id }) => ({ level, id })), listed.map(({ level, id }) => ({ level, id })));
  for (const part of listed.filter((l) => l.words)) {
    assert.equal(headings.find((h) => h.id === part.id).words, part.words, part.id);
  }
});

// ── The built pages ────────────────────────────────────────────────────

const dist = join(repo, "dist");
const INPUTS = [
  "src/components/ContentsRail.astro",
  "src/components/PodcastEpisodesFlat.astro",
  "src/layouts/Layout.astro",
  "src/lib/about-contents.mjs",
  "src/pages/about.astro",
  "src/pages/glossary.astro",
];

/** Why the built pages can't be read now, or null. */
function noBuild() {
  const probe = join(dist, "about", "index.html");
  if (!existsSync(probe)) return "no build in dist/ (CI tests before it builds)";
  const built = statSync(probe).mtimeMs;
  const newer = INPUTS.find((rel) => statSync(join(repo, rel)).mtimeMs > built);
  return newer ? `dist/ is older than ${newer}: build first` : null;
}

function builtPages(dir = dist, base = "") {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const rel = `${base}/${e.name}`;
    if (e.isDirectory()) out.push(...builtPages(join(dir, e.name), rel));
    else if (e.name.endsWith(".html")) out.push(rel);
  }
  return out;
}

test("built: a rail on The LIT, the podcast page, and the glossary, and no other page; every row goes to a part of its page", (t) => {
  const why = noBuild();
  if (why) return t.skip(why);
  const railed = [];
  for (const file of builtPages()) {
    const html = readFileSync(join(dist, file), "utf8");
    if (!/<nav class="contents-rail"/.test(html)) continue;
    const path = file.replace(/index\.html$/, "");
    railed.push(path);
    const nav = html.slice(html.indexOf('<nav class="contents-rail"'), html.indexOf("</nav>", html.indexOf('<nav class="contents-rail"')));
    const ids = [...nav.matchAll(/href="#([^"]+)" data-rail-target="([^"]+)"/g)].map((m) => (assert.equal(m[1], m[2]), m[1]));
    assert.ok(ids.length > 3, `${path}: its rows`);
    for (const id of ids) assert.equal(html.split(` id="${id}"`).length - 1, 1, `${path}: #${id} is one part of the page`);
    const main = html.indexOf('<main id="main-content"');
    if (path !== "/found-in-translation-podcast/") assert.ok(html.indexOf('<nav class="contents-rail"') < main, `${path}: before <main>`);
  }
  assert.deepEqual(railed.sort(), ["/about/", "/found-in-translation-podcast/", "/glossary/"]);
});
