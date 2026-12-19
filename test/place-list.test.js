// test/place-list.test.js
//
// The places' lists (SITE-FEATHERBOA-BUILD.md, Phase 9f; HD-38 to HD-41). On
// a page in Read, Learn, or About the place's name in the line under the
// header lists the place's pages (PlaceList.astro, src/scripts/place-list.js).
// The rail beside some pages lists what is on the page since BVJ's Q305
// (test/contents-rail.test.js).
//
// The first tests hold the components, Layout, and the stylesheets to the
// record, since Astro doesn't run here; the middle ones drive place-list.js
// (and contents-line.js beside it) over the lines' own markup, written out
// below; the last read the built pages in dist/ when a build newer than the
// code is there (CI tests before it builds, so there they skip).

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import "./helpers/browser-env.mjs";
import { PLACES, placeBy, placeOf } from "../src/lib/places.mjs";

const { placeList } = await import("../src/scripts/place-list.js");
const { contentsLine } = await import("../src/scripts/contents-line.js");

const repo = join(import.meta.dirname, "..");
const read = (rel) => readFileSync(join(repo, rel), "utf8");
/** A component's markup, after its frontmatter (whose comments name what
 *  the markup must not hold). */
const markup = (rel) => read(rel).split(/\r?\n---\r?\n/)[1];

// ── The markup and the stylesheets ─────────────────────────────────────

test("the list is a native <details> of the place's rows, its hook data-place-list, with no news marks (HD-38, HD-39)", () => {
  // The markup, after the frontmatter (whose comments name what it isn't).
  const list = markup("src/components/PlaceList.astro");
  assert.ok(list.includes('<details class="line-list" name="place-line-lists" data-place-list>'), "a disclosure that works without JavaScript, one open at a time where the browser can");
  assert.ok(list.includes('<summary class="kit-btn kit-btn--plain line-list__button">'), "the place's name is the kit's plain button");
  assert.ok(list.includes('{place.label}<Icon name="down" />'), "the place's name and the set's ▾");
  assert.ok(list.includes('<ul class="line-list__rows" aria-label={place.label}>'));
  assert.ok(list.includes("{place.rows.map((row) => ("), "the header menu's rows, from places.mjs, in its order: no list of its own");
  assert.ok(list.includes('<a class="kit-row" href={row.href} aria-current={currentOf(row)}>{row.label}</a>'));
  assert.ok(list.includes('{row.separate && <li class="site-nav__menu-sep" role="separator"></li>}'), "a separate row as the header draws it");
  assert.doesNotMatch(list, /data-line-list/, "contents-line.js takes the line's first [data-line-list] as the page's parts");
  assert.doesNotMatch(list, /data-news|news\.mjs/, "news marks stay the header's and the menu sheet's (Q308)");
  assert.match(list, /import "\.\.\/scripts\/place-list\.js";/);
});

test("every line in Learn or About draws the list where it named the place, and the page's own list shares its name (HD-38, HD-40)", () => {
  const line = read("src/components/PlaceLine.astro");
  assert.ok(line.includes('{where.list ? <PlaceList place={place} where={where} /> : <span class="place-line__place">{place.label}</span>}'));
  assert.ok(line.includes('const Trail = where.list ? "div" : "p";'), "a <details> can't sit in a <p>");
  for (const rel of ["src/components/AboutLine.astro", "src/components/GlossaryLine.astro"]) {
    const own = read(rel);
    assert.ok(own.includes("const where = placeOf(Astro.url.pathname);"), rel);
    assert.ok(own.includes("{listed ? <PlaceList place={listed} where={where} /> :"), rel);
    assert.ok(own.includes('<details class="line-list" name="place-line-lists" data-line-list>'), `${rel}: the page's own list, one open at a time`);
    assert.ok(own.indexOf("<PlaceList") < own.indexOf("data-line-list>"), `${rel}: the place's list comes first, so the page's is still the line's first [data-line-list]`);
  }
  // A chapter's place line keeps its picker, where /read's, which names no
  // passage, lists Read's pages (BVJ, 2026-12-02: Read has a menu).
  const reading = line.slice(line.indexOf("{reading ? ("), line.indexOf(') : where.place === "learn"'));
  const [chapter, books] = reading.slice(reading.indexOf("{passage ? ("), reading.indexOf("<nav")).split(") : (");
  assert.deepEqual(chapter.match(/data-picker-open="[a-z]+"/g), ['data-picker-open="books"'], "one button for the passage (Q453)");
  assert.doesNotMatch(chapter, /PlaceList/, "a chapter's line keeps its picker");
  assert.match(books, /<div class="place-line__trail">\s*\{place && <PlaceList place=\{place\} where=\{where\} \/>\}/, "“Read ▾ / Scripture”");
  assert.ok(books.includes('<span class="place-line__page" aria-current="page">{where.name}</span>'));
  assert.doesNotMatch(read("src/scripts/desk/title-row.js"), /place-list|data-place-list/, "Study's title row has no ▾ on Study (Q307)");
});

test("the lists' look moved to header.css, beside the line, and the contents line keeps what is its own", () => {
  const header = read("src/styles/header.css");
  const contents = read("src/styles/contents-line.css");
  for (const rule of [".line-list {", ".line-list__button {", ".line-list__panel {", ".line-list__rows {", ".line-list__rows .kit-row {"]) {
    assert.ok(header.includes(`\n${rule}`), `header.css: ${rule}`);
    assert.ok(!contents.includes(`\n${rule}`), `contents-line.css: ${rule} is gone`);
  }
  assert.match(header, /@media \(max-width: 480px\) \{\s*\.line-list \{\s*position: static;/, "the narrow phone's rule moved with it");
  assert.match(header, /@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme="light"\]\) \.line-list__panel \{\s*box-shadow: none;/);
  assert.match(header, /:root\[data-theme="dark"\] \.line-list__panel \{\s*box-shadow: none;/, "night in both selectors");
  assert.match(header, /\.place-line:has\(\[data-place-list\]\):not\(\.place-line--sticky\) \{\s*position: relative;/, "the plain line places its list, which hangs from it on a phone");
  assert.match(contents, /\.place-line--contents \.place-line__trail \{\s*flex-wrap: nowrap;/);
  assert.match(contents, /\.back-to-top \{/);
});

test("on a narrow phone the part in view goes, with its slash, where it would show fewer than six letters (Q306)", () => {
  const contents = read("src/styles/contents-line.css");
  // Measured in the built pages: six letters from 372px in the line's own
  // face, and from 458px in OpenDyslexic.
  assert.match(
    contents,
    /@media \(max-width: 371px\) \{\s*\.place-line--contents \[data-line-current\],\s*\.place-line--contents \[data-line-sep\] \{\s*display: none;/,
  );
  assert.match(
    contents,
    /@media \(max-width: 457px\) \{\s*html\[data-font="dyslexic"\] \.place-line--contents \[data-line-current\],\s*html\[data-font="dyslexic"\] \.place-line--contents \[data-line-sep\] \{\s*display: none;/,
  );
  // The slash and the part are the line's hooks on both pages.
  for (const line of ["src/components/GlossaryLine.astro", "src/components/AboutLine.astro"]) {
    const html = markup(line);
    assert.match(html, /<span class="place-line__sep" aria-hidden="true" data-line-sep hidden>\/<\/span>/, line);
    assert.match(html, /<span class="place-line__page" data-line-current hidden><\/span>/, line);
  }
});

test("the script imports nothing, so shared reader code takes nothing of Study's", () => {
  const script = read("src/scripts/place-list.js");
  assert.doesNotMatch(script, /^\s*import\b/m);
  assert.doesNotMatch(script, /floatMenu|study-tabs|desk\//, "the contents line's <details>, never Study's floating menu");
});

// ── The script ─────────────────────────────────────────────────────────

/** A place's list as PlaceList.astro draws it, on a page given by path. */
function listHtml(path) {
  const where = placeOf(path);
  const place = placeBy(where.place);
  const rows = place.rows
    .map((row) => {
      const current = where.row === row.key ? ` aria-current="${where.current}"` : "";
      return `<li><a class="kit-row" href="${row.href}"${current}>${row.label}</a></li>`;
    })
    .join("");
  return `<details class="line-list" name="place-line-lists" data-place-list><summary class="kit-btn kit-btn--plain line-list__button">${place.label}</summary><div class="line-list__panel"><ul class="line-list__rows" aria-label="${place.label}">${rows}</ul></div></details>`;
}

const SECTIONS = ["about-translator", "about-lit", "about-site", "faq"];

/** /license's plain line, or /about's contents line with both lists, and a
 *  page under it. */
function draw(path) {
  const about = path === "/about";
  const pageList = `<details class="line-list" name="place-line-lists" data-line-list><summary class="kit-btn kit-btn--plain line-list__button"><span class="place-line__page">The LIT</span></summary><div class="line-list__panel"><ul class="line-list__rows" aria-label="On this page">${SECTIONS.map((id) => `<li><a class="kit-row" href="#${id}" data-line-target="${id}">${id}</a></li>`).join("")}</ul></div></details><span class="place-line__sep" aria-hidden="true" data-line-sep hidden>/</span><span class="place-line__page" data-line-current hidden></span>`;
  document.body.innerHTML = `
    <div class="place-line${about ? " place-line--about place-line--contents place-line--sticky" : ""}" ${about ? "data-place-line data-about-line" : ""}>
      <div class="place-line__inner">
        <div class="place-line__trail">
          ${listHtml(path)}<span class="sr-only">, </span><span class="place-line__sep" aria-hidden="true">/</span>
          ${about ? pageList : `<span class="place-line__page" aria-current="page">${placeOf(path).name}</span>`}
        </div>
        ${about ? '<nav class="place-line__turn" data-line-turn hidden><button type="button" data-line-step="-1"></button><button type="button" data-line-step="1"></button></nav>' : ""}
      </div>
    </div>
    <main id="main-content"><h1 id="title">Title</h1>${about ? SECTIONS.map((id) => `<h2 id="${id}">${id}</h2>`).join("") : ""}<a href="/elsewhere" id="elsewhere">Elsewhere</a></main>`;
  const list = document.querySelector("[data-place-list]");
  return {
    list,
    summary: list.querySelector("summary"),
    rows: () => [...list.querySelectorAll(".line-list__rows a")],
    pageList: document.querySelector("[data-line-list]"),
    elsewhere: document.getElementById("elsewhere"),
  };
}

const key = (el, name) => el.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
const toggle = (details, open) => {
  details.open = open;
  details.dispatchEvent(new Event("toggle"));
};

test("the place's name says the list is shut the moment it shuts, before the toggle event (a browser fires it a task later)", () => {
  const page = draw("/license");
  const stop = placeList({ list: page.list, doc: document });
  // Hold every toggle event back from the list's own listeners, as the
  // browser's task does for a moment.
  const hold = (event) => event.stopPropagation();
  document.addEventListener("toggle", hold, { capture: true });
  try {
    key(page.summary, "ArrowDown");
    assert.equal(page.summary.getAttribute("aria-expanded"), "true", "opened by a key");
    key(page.rows()[0], "Escape");
    assert.equal(page.list.open, false);
    assert.equal(page.summary.getAttribute("aria-expanded"), "false", "shut by Escape, and said at once");
  } finally {
    document.removeEventListener("toggle", hold, { capture: true });
    stop();
  }
});

test("the keys are the header menus': Arrow Down or Up opens at the first or last row, the arrows go round, Home and End, and Escape returns to the summary", () => {
  const page = draw("/license");
  const stop = placeList({ list: page.list, doc: document });
  try {
    assert.equal(page.summary.getAttribute("aria-expanded"), "false");
    key(page.summary, "ArrowDown");
    const rows = page.rows();
    assert.equal(page.list.open, true);
    assert.equal(page.summary.getAttribute("aria-expanded"), "true");
    assert.equal(rows.indexOf(document.activeElement), 0, "the first row");
    key(rows[0], "ArrowDown");
    assert.equal(rows.indexOf(document.activeElement), 1);
    key(rows[1], "End");
    assert.equal(rows.indexOf(document.activeElement), rows.length - 1);
    key(rows.at(-1), "ArrowDown");
    assert.equal(rows.indexOf(document.activeElement), 0, "it goes round");
    key(rows[0], "ArrowUp");
    assert.equal(rows.indexOf(document.activeElement), rows.length - 1, "both ways");
    key(rows.at(-1), "Home");
    assert.equal(rows.indexOf(document.activeElement), 0);
    key(rows[0], "Escape");
    assert.equal(page.list.open, false, "Escape closes it");
    assert.equal(document.activeElement === page.summary, true, "and focus is back on the place's name");

    key(page.summary, "ArrowUp");
    assert.equal(page.rows().indexOf(document.activeElement), rows.length - 1, "Arrow Up opens at the last row");
    page.summary.focus();
    key(page.summary, "Escape");
    assert.equal(page.list.open, false, "Escape on the summary closes it too");
  } finally {
    stop();
  }
});

test("it closes on a press elsewhere, on focus leaving it, and on a page chosen", () => {
  const page = draw("/license");
  const stop = placeList({ list: page.list, doc: document });
  try {
    toggle(page.list, true);
    page.rows()[0].dispatchEvent(new Event("pointerdown", { bubbles: true }));
    assert.equal(page.list.open, true, "a press inside leaves it open");
    page.elsewhere.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    assert.equal(page.list.open, false, "a press elsewhere closes it");

    toggle(page.list, true);
    const [first, second] = page.rows();
    first.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: second }));
    assert.equal(page.list.open, true, "focus moving among its rows keeps it");
    second.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: page.elsewhere }));
    assert.equal(page.list.open, false, "Tab out of it closes it");

    toggle(page.list, true);
    const row = page.rows()[1];
    row.addEventListener("click", (event) => event.preventDefault(), { once: true }); // happy-dom would follow it
    row.click();
    assert.equal(page.list.open, false, "a page chosen closes it; the link goes there");
  } finally {
    stop();
  }
});

test("on /about one list is open at a time, and the contents line still wires the page's own (HD-40)", () => {
  const page = draw("/about");
  const win = {
    innerHeight: 900,
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame: (fn) => (fn(), 1),
    cancelAnimationFrame() {},
    history: { replaceState() {} },
    location: { pathname: "/about/", search: "" },
    scrollTo() {},
  };
  for (const [i, id] of SECTIONS.entries()) document.getElementById(id).getBoundingClientRect = () => ({ top: 1000 * (i + 1) });
  const line = document.querySelector("[data-about-line]");
  contentsLine({
    line,
    headings: () => SECTIONS.map((id) => document.getElementById(id)),
    name: (h) => h.id,
    doc: document,
    win,
  });
  const stop = placeList({ list: page.list, doc: document });
  try {
    const pageSummary = page.pageList.querySelector("summary");
    assert.equal(pageSummary.getAttribute("aria-expanded"), "false", "the contents line took the page's list, not the place's");
    assert.equal(line.querySelector("[data-line-turn]").hidden, false, "and runs as before");

    toggle(page.pageList, true);
    assert.equal(pageSummary.getAttribute("aria-expanded"), "true");
    toggle(page.list, true);
    assert.equal(page.pageList.open, false, "the place's list opening closes the page's");
    toggle(page.pageList, true);
    assert.equal(page.list.open, false, "and the reverse");

    page.summary.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    assert.equal(page.pageList.open, false, "a press on the place's name is a press outside the page's list");
    key(page.summary, "ArrowDown");
    assert.equal(page.list.open, true);
    assert.equal(page.rows().indexOf(document.activeElement), 0);
    assert.equal(page.rows()[0].getAttribute("aria-current"), "page", "The LIT's row is the page's own");
  } finally {
    stop();
  }
});

test("under an article the list marks Articles as the row the page is inside, as the header does (HD-39)", () => {
  const page = draw("/articles/some-article");
  const marked = page.rows().map((a) => a.getAttribute("aria-current"));
  assert.deepEqual(marked, [null, "true", null]);
  assert.equal(page.summary.textContent, "Learn");
});

// ── The built pages ────────────────────────────────────────────────────

const dist = join(repo, "dist");
const INPUTS = [
  "src/lib/places.mjs",
  "src/layouts/Layout.astro",
  "src/components/PlaceLine.astro",
  "src/components/PlaceList.astro",
  "src/components/AboutLine.astro",
  "src/components/GlossaryLine.astro",
];

/** Why the built pages can't be read now, or null: no build, or one older
 *  than the code it would be checked against. */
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

const pathOf = (file) => file.replace(/\/index\.html$/, "/").replace(/\.html$/, "") || "/";
const rowsIn = (html) =>
  [...html.matchAll(/<a class="kit-row" href="([^"]*)"(?: aria-current="([^"]*)")?>([^<]*)<\/a>/g)].map((m) => ({
    href: m[1],
    current: m[2] ?? null,
    label: m[3],
  }));

test("built: every line in Learn and About lists the place's pages, the header menu's rows in its order (HD-38, HD-39)", (t) => {
  const why = noBuild();
  if (why) return t.skip(why);
  let listed = 0;
  for (const file of builtPages()) {
    const html = readFileSync(join(dist, file), "utf8");
    const path = pathOf(file);
    const where = placeOf(path);
    const at = html.indexOf("data-place-list");
    if (!where.list) {
      assert.equal(at, -1, `${path}: no place's list`);
      continue;
    }
    assert.notEqual(at, -1, `${path}: the place's list`);
    listed++;
    const details = html.slice(at, html.indexOf("</details>", at));
    const place = placeBy(where.place);
    assert.match(details, new RegExp(`<summary class="kit-btn kit-btn--plain line-list__button">\\s*${place.label}<svg`), `${path}: the place's name`);
    assert.deepEqual(
      rowsIn(details),
      place.rows.map((row) => ({ href: row.href, current: row.key === where.row ? where.current : null, label: row.label })),
      `${path}: the rows`,
    );
    // The page's own list, where there is one, is the line's second.
    const own = html.indexOf("data-line-list");
    if (own !== -1) assert.ok(own > at, `${path}: the page's list after the place's`);
  }
  const header = PLACES.filter((p) => p.key === "learn" || p.key === "about");
  assert.ok(listed > header.reduce((n, p) => n + p.rows.length, 0), "every row's page, and the articles inside Articles");
});
