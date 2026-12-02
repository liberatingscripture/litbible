// The four places (SITE-FEATHERBOA.md, "Four places: the header";
// src/lib/places.mjs): Read, Study, Learn, and About, the rows each lists, and
// which place every page of the site is in. Every page under src/pages must
// have an answer here, so a new page is placed (or left in no place) on
// purpose.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { FOOTER_PAGES, LEGAL, LICENSE_HREF, PLACES, STUDY_HREF, normalizePath, placeBy, placeOf, readPageBook, rowOf } from "../src/lib/places.mjs";

const repo = join(import.meta.dirname, "..");

test("four places, in the header's order, each a menu of its rows (Read's since BVJ's of 2026-12-02)", () => {
  assert.deepEqual(PLACES.map((p) => p.label), ["Read", "Study", "Learn", "About"]);
  for (const place of PLACES) {
    assert.ok(place.rows.length > 1, place.label);
    assert.equal("href" in place || "menu" in place, false, `${place.label}: no place is a link of its own`);
  }
  assert.deepEqual(PLACES.filter((p) => p.study).map((p) => p.key), ["study"], "only Study waits for the preview");
  assert.ok(Object.isFrozen(PLACES) && Object.isFrozen(PLACES[3].rows[0]), "nobody changes them by accident");
});

test("each menu's rows are the record's names (HD-07, HD-23, BP-04)", () => {
  const rows = (key) => placeBy(key).rows.map((r) => r.label);
  assert.deepEqual(rows("study"), ["Scripture", "Notebook", "Sheets", "Collections"]);
  assert.deepEqual(rows("learn"), ["Glossary", "Articles", "Podcast"]);
  assert.deepEqual(rows("about"), ["The LIT", "Commitments", "License", "The Collective", "Support", "Contact"]);
  // BVJ, 2026-12-02: "It would have "Scripture"/"LIT"/"LIT Bible" then Apps,
  // then Release notes. The first one would take it to /read, like it does
  // now."
  assert.deepEqual(rows("read"), ["Scripture", "Apps", "Release Notes"]);
  assert.equal(rowOf("read", "scripture").href, "/read");
  assert.equal(rowOf("about", "license").href, LICENSE_HREF);
  assert.equal(rowOf("study", "scripture").href, STUDY_HREF);
  assert.equal(rowOf("study", "help"), null, "Help left the menu for the sidebar's foot (HD-09, Q25)");
  assert.equal(STUDY_HREF, "/study/", "Study's address (ST-12)");
  for (const place of PLACES) {
    for (const row of place.rows) assert.doesNotMatch(row.label, /^My\b/, `${place.label} / ${row.label}: no "My" (HD-23)`);
  }
});

test("no menu has a What's New row, and none lists Courses (NX-29, HD-30, HD-27)", () => {
  for (const place of PLACES) {
    for (const row of place.rows) {
      assert.doesNotMatch(row.label, /what.s new/i, `${place.label} / ${row.label}`);
      assert.notEqual(normalizePath(row.href), "/courses", `${place.label} / ${row.label}`);
    }
  }
});

test("Release Notes is listed under Read alone (BVJ, 2026-12-02), and no page is in two places", () => {
  // BVJ, 2026-12-01: "Release notes is under both Read and About in the
  // footer nav. It should only be under one." It was About's for a day, until
  // Read's menu took it. The picker's foot keeps it (HD-29;
  // test/featherboa-picker.test.js).
  assert.equal(rowOf("about", "release-notes"), null);
  assert.equal(placeOf("/release-notes/").place, "read");
  assert.equal(placeOf("/release-notes/").row, "release-notes");
  const listed = PLACES.filter((p) => p.key !== "study").flatMap((p) => p.rows.map((r) => r.href));
  assert.deepEqual(listed.filter((href, i) => listed.indexOf(href) !== i), [], "a page in two places' menus");
});

test("every row, and the footer's own four, opens a page the site builds", () => {
  const page = (href) => {
    const p = normalizePath(href).slice(1);
    return [`src/pages/${p}.astro`, `src/pages/${p}/index.astro`].some((f) => existsSync(join(repo, f)));
  };
  for (const place of PLACES) for (const row of place.rows) assert.ok(page(row.href), `${place.label} / ${row.label}: ${row.href}`);
  for (const row of [...FOOTER_PAGES, ...LEGAL]) assert.ok(page(row.href), `${row.label}: ${row.href}`);
  assert.deepEqual(LEGAL.map((r) => r.label), ["Privacy", "Terms of Use"]);
  assert.deepEqual(FOOTER_PAGES.map((r) => r.label), ["Search", "What’s new", "How this site is made"], "Q27, HD-33, DA-04");
  for (const row of FOOTER_PAGES) assert.equal(placeOf(row.href).place, null, `${row.label} is in no place (HD-30)`);
});

test("addresses are read as the site serves them", () => {
  for (const path of ["/glossary", "/glossary/", "/glossary/index.html", "/glossary.html", "/glossary/?q=x#trust", "/glossary#trust"]) {
    assert.equal(normalizePath(path), "/glossary", path);
  }
  assert.equal(normalizePath("/"), "/");
  assert.equal(normalizePath("/index.html"), "/");
  assert.equal(normalizePath(""), "/");
  assert.equal(normalizePath(undefined), "/");
});

test("the Read page: a chapter, an introduction, or Read View, and nothing that only looks like one", () => {
  assert.equal(readPageBook("/john-3/"), "john");
  assert.equal(readPageBook("/john-21"), "john");
  assert.equal(readPageBook("/john-22"), null, "John has 21 chapters");
  assert.equal(readPageBook("/john-0"), null);
  assert.equal(readPageBook("/1corinthians-intro/"), "1corinthians");
  assert.equal(readPageBook("/read/revelation/"), "revelation");
  assert.equal(readPageBook("/read/nope"), null);
  assert.equal(readPageBook("/nope-1"), null);
  assert.equal(readPageBook("/read"), null, "/read names no book");
  for (const path of ["/john-3", "/philemon-1", "/john-intro", "/read/john", "/read"]) {
    const where = placeOf(path);
    assert.equal(where.place, "read", path);
    assert.equal(where.readPage, true, path);
    assert.equal(where.line, false, `${path}: no line naming the page (a chapter's place line comes from its passage, ScriptureLayout's readingLine; /read's from read.astro's)`);
    // A chapter is inside Read's Scripture, as an article is in Articles.
    assert.equal(where.row, "scripture", path);
    assert.equal(where.current, path === "/read" ? "page" : "true", path);
  }
});

test("/read is the Read page with the books (BVJ, Q169): Scripture is its row and its name, and its line lists Read's pages", () => {
  const where = placeOf("/read");
  assert.equal(where.row, "scripture");
  assert.equal(where.current, "page", "the menus' Scripture marks it as the page itself");
  assert.equal(where.name, "Scripture", "the name its line, the phone's row, and its h1 give it");
  assert.equal(where.list, true, "“Read ▾ / Scripture”");
  assert.deepEqual(placeOf("/read/"), where);
});

/**
 * Every page under src/pages, by file: an address it builds, and where that
 * page is. `place` null is a page in no place; `line` false is no line under
 * the header; `list` true is a line that lists the place's pages (HD-38);
 * `rail` true is About's rail beside the page (HD-42). A new page fails here
 * until it has a row.
 */
const PAGES = {
  "index.astro": { path: "/", place: null, line: false },
  "[slug].astro": { path: "/romans-8", place: "read", line: false },
  "[book]-intro.astro": { path: "/romans-intro", place: "read", line: false },
  "read/[book].astro": { path: "/read/romans", place: "read", line: false },
  "read.astro": { path: "/read", place: "read", name: "Scripture", line: false, list: true },
  "study.astro": { path: "/study", place: "study", line: false },
  "study/help.astro": { path: "/study/help", place: "study", line: false },
  "notebook.astro": { path: "/notebook", place: "study", line: false },
  "sheets.astro": { path: "/sheets", place: "study", line: false },
  "collections.astro": { path: "/collections", place: "study", line: false },
  "glossary.astro": { path: "/glossary", place: "learn", name: "Glossary", list: true },
  "articles.astro": { path: "/articles", place: "learn", name: "Articles", list: true },
  "articles/[...slug].astro": { path: "/articles/some-article", place: "learn", name: "Articles", up: "/articles", list: true },
  "found-in-translation-podcast.astro": { path: "/found-in-translation-podcast", place: "learn", name: "Podcast", list: true },
  "about.astro": { path: "/about", place: "about", name: "The LIT", list: true, rail: true },
  "translation-commitments.astro": { path: "/translation-commitments", place: "about", name: "Commitments", list: true, rail: true },
  "license.astro": { path: "/license", place: "about", name: "License", list: true, rail: true },
  "liberating-scripture-collective.astro": { path: "/liberating-scripture-collective", place: "about", name: "The Collective", list: true, rail: true },
  "apps.astro": { path: "/apps", place: "read", name: "Apps", list: true },
  "release-notes.astro": { path: "/release-notes", place: "read", name: "Release Notes", list: true },
  "support.astro": { path: "/support", place: "about", name: "Support", list: true },
  "contact.astro": { path: "/contact", place: "about", name: "Contact", list: true },
  "contact/thanks.astro": { path: "/contact/thanks", place: "about", name: "Contact", up: "/contact", list: true },
  "privacy.astro": { path: "/privacy", place: null, name: "Privacy" },
  "terms.astro": { path: "/terms", place: null, name: "Terms of Use" },
  "account.astro": { path: "/account", place: null, name: "Account" },
  "account/connect.astro": { path: "/account/connect", place: null, name: "Account", up: "/account/" },
  "delete-account.astro": { path: "/delete-account", place: null, name: "Delete account" },
  "404.astro": { path: "/404", place: null, name: "Page not found" },
  "courses.astro": { path: "/courses", place: null, name: "Courses" },
  "search.astro": { path: "/search", place: null, name: "Search" },
  "app-support.astro": { path: "/app-support", place: null, name: "App support" },
  "app-support/thanks.astro": { path: "/app-support/thanks", place: null, name: "App support", up: "/app-support" },
  "unsubscribe.astro": { path: "/unsubscribe", place: null, name: "Unsubscribe" },
  "colophon.astro": { path: "/colophon", place: null, name: "How this site is made" },
  "whats-new.astro": { path: "/whats-new", place: null, name: "What’s new" },
  "settings.astro": { path: "/settings", place: null, name: "All settings" },
  // The apps' return address: no layout, so no header and no line under it
  // (src/pages/CLAUDE.md, "The apps' return address").
  "app/sign-in/apple.astro": { path: "/app/sign-in/apple", place: null, line: false },
};

function pageFiles(dir = "src/pages", base = "") {
  const out = [];
  for (const e of readdirSync(join(repo, dir), { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...pageFiles(`${dir}/${e.name}`, rel));
    else if (e.name.endsWith(".astro")) out.push(rel);
  }
  return out.sort();
}

test("every page under src/pages has a place, or none on purpose", () => {
  assert.deepEqual(pageFiles(), Object.keys(PAGES).sort(), "a page was added or removed: give it a row in PAGES (and src/lib/places.mjs)");
  for (const [file, want] of Object.entries(PAGES)) {
    const where = placeOf(want.path);
    assert.equal(where.place, want.place, `${file}: place`);
    assert.equal(where.line, want.line ?? true, `${file}: the line under the header`);
    if (want.name) assert.equal(where.name, want.name, `${file}: the line's name`);
    assert.equal(where.up, want.up ?? null, `${file}: the name's link`);
    assert.equal(where.list, want.list ?? false, `${file}: the place's list in the line`);
    assert.equal(where.rail, want.rail ?? false, `${file}: About's rail`);
    // With a trailing slash, as Astro builds it, the answer is the same.
    assert.deepEqual(placeOf(`${want.path}/`.replace(/\/+$/, "/")), where, `${file}: with a slash`);
  }
});

test("a page in no menu marks no place (HD-22), and the line names it alone", () => {
  for (const path of ["/privacy", "/terms", "/account", "/account/connect", "/delete-account", "/404", "/courses"]) {
    const where = placeOf(path);
    assert.equal(where.place, null, path);
    assert.equal(where.row, null, path);
    assert.equal(where.line, true, path);
  }
});

test("Home has no place and no line (HD-14)", () => {
  assert.deepEqual(placeOf("/"), { place: null, row: null, current: null, name: null, up: null, line: false, list: false, rail: false, readPage: false, home: true });
});

test("a row's own page is the current page; a page inside it is current within it", () => {
  assert.equal(placeOf("/glossary").current, "page");
  assert.equal(placeOf("/articles/some-article").current, "true");
  assert.equal(placeOf("/articles/some-article").row, "articles");
  assert.equal(placeOf("/contact/thanks").current, "true");
  // The Notebook is a place in Study (Phase 10): its row is the place's
  // address, and its old page forwards there, marking Study with no row.
  assert.equal(rowOf("study", "notebook").href, "/study/?notebook");
  assert.equal(placeOf("/notebook/").row, null);
  assert.equal(placeOf("/notebook/").place, "study");
  // So are the lists of sheets and of collections (Phase 11d), whose old
  // pages forward there.
  assert.equal(rowOf("study", "sheets").href, "/study/?sheets");
  assert.equal(rowOf("study", "collections").href, "/study/?collections");
  for (const old of ["/sheets/", "/collections/"]) {
    assert.equal(placeOf(old).row, null, old);
    assert.equal(placeOf(old).place, "study", old);
  }
  assert.equal(placeOf("/study/").row, "scripture");
  assert.equal(placeOf("/study/help/").row, null, "the help page is Study's, and no row (HD-09)");
  assert.equal(placeOf("/read/").row, "scripture");
  assert.equal(placeOf("/john-3/").current, "true", "a chapter, inside Read's Scripture");
});

test("an address the site doesn't know has no place and no line", () => {
  for (const path of ["/nope", "/learn", "/read/nope", "/john-99", "/desk", "/desk/help"]) {
    assert.deepEqual(placeOf(path), { place: null, row: null, current: null, name: null, up: null, line: false, list: false, rail: false, readPage: false, home: false }, path);
  }
});

test("the line lists the place's pages in Read, Learn, and About, but on a chapter, whose line is the picker's, and nowhere else (HD-38)", () => {
  for (const [file, want] of Object.entries(PAGES)) {
    const where = placeOf(want.path);
    const passage = readPageBook(want.path) !== null;
    assert.equal(where.list, (where.place === "read" && !passage) || where.place === "learn" || where.place === "about", `${file}`);
    // /read's line is the place line, which its own page asks for.
    if (where.list && want.path !== "/read") assert.equal(where.line, true, `${file}: a list is drawn in the line, so the page has one`);
  }
});

test("About's rail stands beside The LIT, Commitments, License, and The Collective, and no other page (HD-42)", () => {
  const railed = PLACES.flatMap((place) => place.rows.filter((row) => row.rail).map((row) => `${place.key}/${row.key}`));
  assert.deepEqual(railed, ["about/lit", "about/commitments", "about/license", "about/collective"]);
  const pages = Object.values(PAGES).filter((want) => placeOf(want.path).rail).map((want) => want.path);
  assert.deepEqual(pages, ["/about", "/translation-commitments", "/license", "/liberating-scripture-collective"]);
  assert.equal(placeOf("/contact/thanks").rail, false, "a page inside a row has no rail");
  assert.equal(placeOf("/support").rail, false, "About's other pages have none");
});
