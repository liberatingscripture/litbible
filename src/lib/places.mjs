// src/lib/places.mjs
//
// The four places (SITE-FEATHERBOA.md, "Four places: the header"): Read,
// Study, Learn, and About, each with the pages it lists, and which place a
// page is in. The header (SiteHeader.astro), the line under it
// (PlaceLine.astro), and the footer (SiteFooter.astro) all read this, so a
// page joins or leaves a place here and nowhere else. Pure: no DOM, no Astro.
// test/places.test.js holds every page under src/pages to an answer.
//
// - Read has no menu: the header's Read is a link to /read, the Read page
//   with the books in the chapter's place (BVJ, Checkpoint A, Q169; until
//   then it opened the passage picker's panel, FP-15). Its rows are the
//   footer's and the menu sheet's Read group: the books, the apps (BVJ,
//   2026-12-01; About's until then), and Release Notes, which sits at the
//   foot of Read's picker as well as under About (HD-29). Release Notes is
//   About's page, so a row listed in two places names its home with `also`.
// - Study's rows are the Study sidebar's places (HD-07). "Help for study
//   tools" left the menu for the sidebar's foot in Phase 9c (HD-09; Q25), so
//   the help page is Study's without being a row (STUDY_PAGES). Study shows
//   only on a computer with Study on.
// - A page in no menu marks no place (HD-22): Home, Privacy, the Terms of
//   Use, the account pages, the 404 page, and Courses until a course opens
//   (HD-27). The line under the header names such a page alone.
// - A menu's names are the names of the pages they open (HD-23, BP-04),
//   never with "My."
// - On a page in Learn or About the line under the header lists the place's
//   pages from its name, the header menu's rows in its order (HD-38, HD-39;
//   PlaceList.astro), and four of About's pages have a rail of About's pages
//   beside them on a computer (HD-42; PlaceRail.astro). Neither has a list
//   of its own: both read the place's `rows`.

import { BOOKS } from "../data/books.js";

/** The License page (BP-04, FP-18). The old addresses on /read forward to it. */
export const LICENSE_HREF = "/license";

/** Study's first page. A chapter or an introduction puts its own address
 *  here (?place=) in the header, so the header and the page agree. /desk
 *  was its address until Phase 9c, and doesn't forward (ST-12). */
export const STUDY_HREF = "/study/";

/**
 * A row of a place's menu and of its group in the footer.
 * @typedef {object} Row
 * @property {string} key
 * @property {string} label
 * @property {string} href
 * @property {boolean} [separate] set apart from the rows above by a line
 * @property {boolean} [also] another place's page, listed here too
 * @property {boolean} [rail] its page has About's rail beside it, from 1100px
 */

/**
 * A place.
 * @typedef {object} Place
 * @property {string} key
 * @property {string} label
 * @property {string} [href] where the header's link goes, for a place with no menu
 * @property {boolean} menu
 * @property {boolean} [study] shown only where Study runs, on a computer
 * @property {readonly Row[]} rows
 */

/**
 * @template T
 * @param {T} value
 * @returns {T}
 */
function deepFreeze(value) {
  if (value && typeof value === "object") {
    for (const v of Object.values(value)) deepFreeze(v);
    Object.freeze(value);
  }
  return value;
}

/**
 * The four places, in the header's order. Each: `key`, `label`, `menu` (the
 * header opens a menu of its rows, or links straight to `href`), `study`
 * (shown only where Study runs, on a computer), and `rows`, each
 * `{ key, label, href }`, with `separate` for a row set apart by a line and
 * `also` for a row whose page is another place's, and `rail` for one whose
 * page has About's rail beside it (HD-42).
 * @type {readonly Place[]}
 */
export const PLACES = deepFreeze([
  {
    key: "read",
    label: "Read",
    href: "/read",
    menu: false,
    rows: [
      { key: "books", label: "Books", href: "/read" },
      // The apps are another way to read the LIT, so their page is Read's
      // (BVJ, 2026-12-01); it was About's.
      { key: "apps", label: "Apps", href: "/apps" },
      { key: "release-notes", label: "Release Notes", href: "/release-notes", also: true },
    ],
  },
  {
    key: "study",
    label: "Study",
    href: STUDY_HREF,
    menu: true,
    study: true,
    rows: [
      { key: "scripture", label: "Scripture", href: STUDY_HREF },
      { key: "notebook", label: "Notebook", href: "/study/?notebook" },
      { key: "sheets", label: "Sheets", href: "/study/?sheets" },
      { key: "collections", label: "Collections", href: "/study/?collections" },
    ],
  },
  {
    key: "learn",
    label: "Learn",
    menu: true,
    rows: [
      { key: "glossary", label: "Glossary", href: "/glossary" },
      { key: "articles", label: "Articles", href: "/articles" },
      { key: "podcast", label: "Podcast", href: "/found-in-translation-podcast" },
    ],
  },
  {
    key: "about",
    label: "About",
    menu: true,
    rows: [
      { key: "lit", label: "The LIT", href: "/about", rail: true },
      { key: "commitments", label: "Commitments", href: "/translation-commitments", rail: true },
      { key: "license", label: "License", href: LICENSE_HREF, rail: true },
      { key: "collective", label: "The Collective", href: "/liberating-scripture-collective", rail: true },
      { key: "release-notes", label: "Release Notes", href: "/release-notes" },
      { key: "support", label: "Support", href: "/support" },
      { key: "contact", label: "Contact", href: "/contact" },
    ],
  },
]);

/**
 * The pages under the footer's groups, after them: the two in no place.
 * @type {readonly Row[]}
 */
export const LEGAL = deepFreeze([
  { key: "privacy", label: "Privacy", href: "/privacy" },
  { key: "terms", label: "Terms of Use", href: "/terms" },
]);

/**
 * Three more pages in no place that the footer links, before those two:
 * Search (BVJ, Checkpoint A, Q27), the What's New page (HD-33), which no
 * menu lists (HD-30), and the colophon (DA-04).
 * @type {readonly Row[]}
 */
export const FOOTER_PAGES = deepFreeze([
  { key: "search", label: "Search", href: "/search" },
  { key: "whats-new", label: "What’s new", href: "/whats-new" },
  { key: "colophon", label: "How this site is made", href: "/colophon" },
]);

/**
 * Pages in no menu, by path: the name the line under the header gives each,
 * and for a page inside another (a thank-you page, a step of the account),
 * that page's address, so the name leads back to it. /search, /app-support,
 * /unsubscribe, and the thank-you pages are in no menu either (BVJ,
 * Checkpoint A, Q27): /search is in the footer, and /app-support is the
 * apps' own page, which they link.
 */
const NO_PLACE = deepFreeze({
  "/privacy": { name: "Privacy" },
  "/terms": { name: "Terms of Use" },
  "/account": { name: "Account" },
  "/account/connect": { name: "Account", up: "/account/" },
  "/delete-account": { name: "Delete account" },
  "/404": { name: "Page not found" },
  "/courses": { name: "Courses" },
  "/search": { name: "Search" },
  "/app-support": { name: "App support" },
  "/app-support/thanks": { name: "App support", up: "/app-support" },
  "/unsubscribe": { name: "Unsubscribe" },
  "/colophon": { name: "How this site is made" },
  "/whats-new": { name: "What’s new" },
  // All settings, reached from the Display tray's foot (DI-19, BP-19).
  "/settings": { name: "All settings" },
});

/** Study's pages that no menu lists: the help page, which the sidebar's
 *  foot opens (HD-09); /notebook, the Notebook's old page, which forwards to
 *  its place in Study since Phase 10 (NB-30) and draws no header of its own;
 *  and /sheets and /collections, whose lists and records are Study's places
 *  since Phase 11d and which forward there (/sheets keeps the presenter's
 *  window, the Sheets tour, and a phone's shared sheet). The header marks
 *  Study on them, and like Study's other pages they have no line naming
 *  them. */
const STUDY_PAGES = deepFreeze(["/study/help", "/notebook", "/sheets", "/collections"]);

/** Pages inside a place's row: the row they belong to, which the line names
 *  as a link back to it. An article is under Articles. */
const INSIDE = deepFreeze([
  { pattern: /^\/articles\/.+$/, place: "learn", row: "articles" },
  { pattern: /^\/contact\/thanks$/, place: "about", row: "contact" },
]);

/** A path as the site serves it: no query or fragment, no index.html, and
 *  no trailing slash (but the root's). */
export function normalizePath(path) {
  let p = String(path ?? "/").split(/[?#]/)[0] || "/";
  p = p.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
  if (p.length > 1) p = p.replace(/\/+$/, "");
  return p || "/";
}

/** The book key of a chapter (/john-3), an introduction (/john-intro), or
 *  Read View (/read/john), or null: the Read page. */
export function readPageBook(path) {
  const p = normalizePath(path);
  let m = /^\/([a-z0-9]+)-(\d+)$/.exec(p);
  if (m && BOOKS[m[1]] && Number(m[2]) >= 1 && Number(m[2]) <= BOOKS[m[1]]) return m[1];
  m = /^\/([a-z0-9]+)-intro$/.exec(p);
  if (m && BOOKS[m[1]]) return m[1];
  m = /^\/read\/([a-z0-9]+)$/.exec(p);
  if (m && BOOKS[m[1]]) return m[1];
  return null;
}

/**
 * A place by its key.
 * @param {string} key
 * @returns {Place | null}
 */
export function placeBy(key) {
  return PLACES.find((place) => place.key === key) ?? null;
}

/**
 * A row of a place by their keys.
 * @param {string} placeKey
 * @param {string} rowKey
 * @returns {Row | null}
 */
export function rowOf(placeKey, rowKey) {
  return placeBy(placeKey)?.rows.find((row) => row.key === rowKey) ?? null;
}

/**
 * Where a page is, for the header, the line under it, and the footer:
 *
 * - `place`: the place's key, underlined in the header, or null for a page
 *   in no place (HD-22);
 * - `row`: the key of the row the page is, or is inside, in that place;
 * - `current`: "page" where the page is that row's own page, "true" where it
 *   is inside it (an article, under Articles), for aria-current;
 * - `name`: what the line under the header calls the page;
 * - `up`: where that name links, for a page inside another, or null;
 * - `line`: whether the line that names the page shows (never on Home,
 *   the Read page, whose chapters, introductions, and /read draw the place
 *   line instead (Layout's `readingLine`), or Study's pages, whose title row
 *   is their line in Phase 9);
 * - `list`: whether that line lists the place's pages under its name (a
 *   row's own page in Learn or About, or a page inside one; HD-38). Read has
 *   no menu, Study's pages have no line, and a page in no place has no
 *   place to list;
 * - `rail`: whether About's rail stands beside the page (The LIT,
 *   Commitments, License, and The Collective, and no page inside them;
 *   HD-42);
 * - `readPage`: a chapter, an introduction, Read View, or /read, the Read
 *   page with the books (BVJ, Q169), which have no header magnifier (HD-13):
 *   their search is the place line's;
 * - `home`: the front page.
 *
 * @param {string} path
 * @returns {{ place: string | null, row: string | null,
 *   current: "page" | "true" | null, name: string | null, up: string | null,
 *   line: boolean, list: boolean, rail: boolean, readPage: boolean,
 *   home: boolean }}
 */
export function placeOf(path) {
  const p = normalizePath(path);
  const where = {
    place: null, row: null, current: null, name: null, up: null,
    line: false, list: false, rail: false, readPage: false, home: false,
  };
  if (p === "/") return { ...where, home: true };
  if (readPageBook(p)) return { ...where, place: "read", readPage: true };
  // /read is the Read page too, the books in the chapter's place (BVJ,
  // Checkpoint A, Q169): Books is its row and its name, and its line is the
  // place line, which names no passage there.
  const books = rowOf("read", "books");
  if (p === normalizePath(books.href)) {
    return { ...where, place: "read", row: books.key, current: "page", name: books.label, readPage: true };
  }

  for (const place of PLACES) {
    for (const row of place.rows) {
      if (row.also || normalizePath(row.href) !== p) continue;
      return {
        ...where,
        place: place.key,
        row: row.key,
        current: "page",
        name: row.label,
        // Study's pages draw no line here: /study's title row is its line,
        // drawn with the page (desk/title-row.js, Phase 9c), and its other
        // rows are its places' addresses: the Notebook's since Phase 10
        // (/notebook forwards there), and the Sheets' and Collections' lists
        // since Phase 11d (their pages forward there).
        line: !place.study,
        list: place.menu && !place.study,
        rail: Boolean(row.rail),
      };
    }
  }
  for (const inside of INSIDE) {
    if (!inside.pattern.test(p)) continue;
    const row = rowOf(inside.place, inside.row);
    return {
      ...where, place: inside.place, row: row.key, current: "true", name: row.label, up: row.href,
      line: true, list: placeBy(inside.place).menu,
    };
  }
  if (STUDY_PAGES.includes(p)) return { ...where, place: "study" };
  const alone = NO_PLACE[p];
  if (alone) return { ...where, name: alone.name, up: alone.up ?? null, line: true };
  return where;
}
