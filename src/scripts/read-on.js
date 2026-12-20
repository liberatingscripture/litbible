// src/scripts/read-on.js
//
// The reading page reads on (SITE-FEATHERBOA.md, "A whole book"; WB-01 to
// WB-12): a published chapter's page loads the next chapter below as the
// reader nears its end, and the one before above when they scroll up, so a
// book reads straight through on one page. Study's LIT tab reads on the same
// way, in a scroller of its own and through the whole New Testament (SD-39;
// desk/lit-pane.js): `readOn` below is the reading on itself, given a host
// that says what is read through, where the chapters go, and what scrolls,
// and `startReadingOn` is the page's host. The desk imports this file; it
// imports nothing of the desk's (test/desk-gate-imports.test.js).
//
// - Each chapter comes from its own built page, fetched once and parsed,
//   never run: its text, its Go deeper section and its footnotes, every id
//   prefixed with its book and chapter ("john-4-v16"; prepareLitBlocks in
//   src/lib/read-on.mjs), so none repeats the page's. Its heading is the
//   chapter's name alone, close above it, with Go deeper at its right (WB-14,
//   WB-15). A run of drafts is one entry, "Luke 23–24," saying it is still
//   being translated, with a line to its Greek in Study (WB-29, WB-32); a
//   draft asked for by its address still opens its own page (WB-31).
// - A loaded chapter gets the page's tools: the verse menu, footnote popovers
//   and the selection panel (chapter-tools.js, attachChapter), and the key
//   terms (term-lens.js, attachTermLens); reference previews listen on the
//   document already. The Study Desk finds it through `lit:read-on` and
//   src/scripts/desk/page.js, never an import: shared code never imports the
//   desk (test/desk-gate-imports.test.js).
// - The reader's line never moves when a chapter loads above: the page
//   scrolls by what was added (the browser's scroll anchoring is off,
//   reading-page.css, on body as well as the root: off on the root alone,
//   Chrome kept a reader at the page's very end at the new end as each
//   chapter arrived, so every one called for the next).
// - The address follows the chapter at the reading line (10% down, as
//   Continue reading's) through history.replaceState, so a reload or a copied
//   address lands there and Back still leaves the book: nothing is pushed.
//   The place line, the phone's row and bar, the title, the passage picker's
//   current chapter and the progress line (by verses through the book, WB-34)
//   follow it, and so does Continue reading, which asks `placeNow`
//   (last-read.js).
// - ‹ › and ← → [ ] (keyboard-shortcuts.js presses ‹ ›) go to the start of
//   the chapter before or after in the book, loading it first; into another
//   book they are links as ever.
// - A print is one chapter: the one being read, or the one a Study print
//   names (reading-page.css).
// - A loaded chapter is never a page view of the site's own: lit_pv counts
//   page loads (announcement-gate.js), and replaceState loads nothing.
//   Cloudflare's beacon is another matter: where the browser has the
//   Navigation API it hears replaceState's `navigate` event and reports the
//   new address as a page view (src/pages/CLAUDE.md, "Measuring the Read page").
//
// Without JavaScript none of this runs: the page is one chapter, with the
// way on at its foot.

import { bookKeyToLabel } from "../data/books.js";
import {
  bookProgress,
  bookUnits,
  draftGreekLink,
  draftStubText,
  indexAtLine,
  prepareLitBlocks,
  readOnPrefix,
  unitBeside,
  unitHeading,
  unitIndex,
} from "../lib/read-on.mjs";
import { printPageCssFor } from "../lib/print-head.mjs";
import { attachChapter } from "./chapter-tools.js";
import { inDock } from "./desk-frame.js";
import { isHoldingPlace } from "./keep-reading-place.js";
import { readingLine } from "./last-read.js";
import { attachTermLens } from "./term-lens.js";
import { setTip } from "./tip.js";

/** The next chapter loads once the last one's end is this many windows below the window's top. */
const BELOW = 2.5;
/** The one before loads on a scroll up within this many windows of the page's top. */
const ABOVE = 1;

/** The event the Study Desk hears: { type: "loaded" | "place", book, chapter, box? }. */
export const READ_ON_EVENT = "lit:read-on";

const parseJson = (text) => {
  try {
    return JSON.parse(text ?? "null");
  } catch {
    return null;
  }
};

const make = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
};

const plainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/** An element's first line's top, in the window (a verse can start mid-line). */
const firstTop = (el) => (el.getClientRects()[0] ?? el.getBoundingClientRect()).top;

/**
 * Reading on, wherever it runs: through its book from the page's own chapter
 * (`startReadingOn`, below), or through the New Testament in a scroller of
 * its own (Study's LIT tab, desk/lit-pane.js). The chapters around the first
 * are entries, each an `article.read-on__chapter`, loaded below as the reader
 * nears the last one's end and above only on a scroll up near the top (a
 * wheel or a finger drawn down, ↑, Page Up, Home, Shift+Space), with the
 * reader's line held when one comes in above. A chapter is named by its book
 * and its number throughout. Where the window is assumed, the host says
 * instead:
 *
 * - `units`, what is read through (bookUnits or corpusUnits), and `before`
 *   and `after`, the boxes entries go into above and below the first. `first`
 *   is an entry already on the page (the page's own chapter); without one,
 *   the unit holding `start` (a passage) is the first `load(1)` brings.
 * - `parts(unit)`: a published chapter's parts, `{ words, intro?, deeper?,
 *   notes?, lens?, title? }`, ready to be put in, or null where it has no
 *   text (a stale list of drafts); a rejection makes a "Try again" entry.
 *   `prefix(book, n)` names its ids, and `heading` is its heading's tag.
 * - `dress(entry)` marks an entry as the host's before it goes in;
 *   `attach(entry)` gives it the tools once it is in; `draftLine(unit)` is a
 *   draft's line about its Greek; `failedHref(book, n)` a failed one's
 *   heading link.
 * - `view`: the reading line (`line()`, in the window's coordinates), what
 *   scrolls (`top()`, `height()`, `y()`), a scroll by (`by(dy)`), and
 *   bringing an element to the top (`reveal(el)`). `listen` hears the
 *   reader's scrolling, wheel, touches, and keys; `holding()` says a scroll is
 *   the host's own, not the reader's.
 * - `end()`: the way on after the last chapter. `prepare()` runs before each
 *   look the scrolling brings (the LIT tab draws again what is near), and
 *   `onLook(where, changed)` hears where the reader is at each (`where()`),
 *   and whether the entry changed; `onAbove()` an entry put in above;
 *   `unreachable(book, n)` a chapter `goTo` couldn't load.
 */
export function readOn({
  units,
  before,
  after,
  first = null,
  start = null,
  parts,
  prefix = readOnPrefix,
  heading = "h2",
  dress = null,
  attach = null,
  draftLine = null,
  failedHref = (bookKey, n) => `/${bookKey}-${n}/`,
  titleTail = "",
  view,
  listen,
  holding = () => false,
  end = null,
  prepare = null,
  onLook = null,
  onAbove = null,
  unreachable = null,
}) {
  const unitOf = (bookKey, n) => units[unitIndex(units, bookKey, n)] ?? null;
  /** @type {Array<{ kind: string, unit: object, chapter: number, parts: Element[], text: Element | null, heading: Element | null, title: string, lens?: object | null }>} */
  const entries = first ? [first] : [];
  let current = first;
  let dead = false;
  const offs = [];

  const topOf = (entry) => entry.parts[0].getBoundingClientRect().top;
  const bottomOf = (entry) => entry.parts.at(-1).getBoundingClientRect().bottom;
  const entryFor = (bookKey, n) => entries.find((e) => e.unit.bookKey === bookKey && e.unit.chapters.includes(n)) ?? null;
  /** The unit just past either end of what is on the page, or null. */
  const beyond = (dir) => {
    const edge = (dir > 0 ? entries.at(-1) : entries[0])?.unit;
    return edge ? unitBeside(units, edge.bookKey, dir > 0 ? edge.chapters.at(-1) : edge.chapters[0], dir) : null;
  };

  /* ── Building an entry ───────────────────────────────────────────── */

  function headRow(pre) {
    const row = make("div", "chapter-head");
    const h = make(heading, "chapter-head__title read-on__heading");
    h.id = `${pre}heading`;
    h.tabIndex = -1;
    row.append(h);
    return { row, heading: h };
  }

  function article(unit, modifier) {
    const n = unit.chapters[0];
    const pre = prefix(unit.bookKey, n);
    const box = make("article", `read-on__chapter${modifier ? ` read-on__chapter--${modifier}` : ""}`);
    box.dataset.book = unit.bookKey;
    box.dataset.chapter = String(n);
    box.setAttribute("aria-labelledby", `${pre}heading`);
    const { row, heading: h } = headRow(pre);
    box.append(row);
    return { box, row, heading: h, prefix: pre, n };
  }

  /** A published chapter, from its parts. */
  function chapterEntry(unit, got) {
    const { box, row, heading: h, prefix: pre, n } = article(unit, null);
    h.textContent = unitHeading(unit);
    const { words, intro = null, deeper = null, notes = null } = got;
    const list = [intro, words, deeper, notes].filter(Boolean);
    prepareLitBlocks(list, pre);
    // As the page's own inline script names them.
    for (const a of words.querySelectorAll(".fn-ref a")) {
      if (!a.hasAttribute("aria-label")) a.setAttribute("aria-label", `Footnote reference ${a.textContent.trim()}`);
    }
    if (deeper) {
      const go = make("span", "chapter-head__go");
      const a = make("a", "kit-btn kit-btn--plain", "Go deeper");
      a.href = `#${pre}go-deeper-title`;
      a.dataset.goDeeper = "";
      a.dataset.book = unit.bookKey;
      a.dataset.chapter = String(n);
      go.append(a);
      row.append(go);
    }
    box.append(...list);
    const entry = { kind: "chapter", unit, chapter: n, parts: [box], text: words, heading: h, title: got.title || `${unitHeading(unit)}${titleTail}`, lens: got.lens ?? null };
    dress?.(entry);
    return entry;
  }

  /** A run of drafts: one entry saying it is still being translated, with its Greek in Study. */
  function draftEntry(unit) {
    const { box, heading: h, n } = article(unit, "draft");
    box.dataset.chapters = unit.chapters.join(" ");
    h.textContent = unitHeading(unit);
    box.append(make("p", "read-on__stub", draftStubText(unit)));
    const line = draftLine?.(unit);
    if (line) box.append(line);
    const entry = { kind: "draft", unit, chapter: n, parts: [box], text: null, heading: h, title: `${unitHeading(unit)}${titleTail}` };
    dress?.(entry);
    return entry;
  }

  /** A chapter that didn't load: its heading links to its page, and Try again fetches it again. */
  function failedEntry(unit, dir) {
    const { box, heading: h, n } = article(unit, "failed");
    const href = failedHref?.(unit.bookKey, n) ?? null;
    if (href) {
      const link = make("a", "kit-inline", unitHeading(unit));
      link.href = href;
      h.append(link);
    } else h.textContent = unitHeading(unit);
    const retry = make("div", "read-on__retry");
    const again = make("button", "kit-btn kit-btn--tinted", "Try again");
    again.type = "button";
    retry.append(again);
    box.append(make("p", "read-on__stub", "This chapter didn’t load."), retry);
    const entry = { kind: "failed", unit, chapter: n, parts: [box], text: null, heading: h, title: `${unitHeading(unit)}${titleTail}` };
    again.addEventListener("click", () => {
      const at = entries.indexOf(entry);
      if (at >= 0) entries.splice(at, 1);
      const hold = dir < 0 ? lineHold() : null;
      box.remove();
      hold?.();
      stalled[dir] = false;
      load(dir).then(() => entryFor(unit.bookKey, n)?.heading?.focus({ preventScroll: true }));
    });
    dress?.(entry);
    return entry;
  }

  /* ── Loading on ──────────────────────────────────────────────────── */

  const busy = { 1: null, [-1]: null };
  const stalled = { 1: false, [-1]: false };
  let endBlock = null;

  /** What keeps the reader's line where it is through a change above it: call it after the change. */
  function lineHold() {
    const line = view.line();
    const entry = entries.find((e) => bottomOf(e) > line) ?? entries.at(-1);
    if (!entry) return () => {};
    // Its last part, not its top: the page's own heading, its first part,
    // grows once a chapter is above it (ScriptureHeader.astro), and only the
    // text below takes the whole change, wherever the line is (on a phone
    // the app banner can put it above that heading).
    const ref = entry.parts.at(-1);
    const was = ref.getBoundingClientRect().top;
    return () => {
      const delta = ref.getBoundingClientRect().top - was;
      if (Math.abs(delta) >= 1) view.by(delta);
    };
  }

  /** The way on after the last chapter, once that has loaded. */
  function placeEnd() {
    if (endBlock || !end) return;
    const node = end();
    if (!node) return;
    endBlock = make("div", "read-on__end");
    endBlock.append(node);
    after.append(endBlock);
  }

  /**
   * Load the unit after the last entry (dir 1) or before the first (-1); with
   * no entry yet, the one holding `start`. Resolves once it is on the page
   * (or has failed, or there is none).
   */
  function load(dir) {
    if (dead) return Promise.resolve();
    if (busy[dir]) return busy[dir];
    if (stalled[dir]) return Promise.resolve();
    if (!entries.length && dir < 0) return Promise.resolve();
    const unit = entries.length ? beyond(dir) : unitOf(start?.bookKey, start?.chapter);
    if (!unit) {
      if (dir > 0 && entries.length) placeEnd();
      return Promise.resolve();
    }
    const job = (async () => {
      let entry = null;
      try {
        const got = unit.draft ? null : await parts(unit);
        if (dead) return;
        entry = unit.draft ? draftEntry(unit) : got ? chapterEntry(unit, got) : draftEntry({ ...unit, draft: true });
      } catch {
        if (dead) return;
        entry = failedEntry(unit, dir);
        stalled[dir] = true;
      }
      if (dir > 0) {
        after.insertBefore(entry.parts[0], endBlock);
        entries.push(entry);
        attach?.(entry);
        if (!beyond(1) && entry.kind !== "failed") placeEnd();
      } else {
        const hold = lineHold();
        before.prepend(entry.parts[0]);
        entries.unshift(entry);
        attach?.(entry);
        // Before the hold measures: it may grow the page's own heading.
        onAbove?.();
        hold();
      }
    })().finally(() => {
      busy[dir] = null;
      schedule();
    });
    busy[dir] = job;
    return job;
  }

  /** Load what the reader is nearing: below as they read on, above as they scroll up near the top. */
  function nearing(up) {
    if (dead || !entries.length) return;
    const room = view.height();
    const top = view.top();
    if (bottomOf(entries.at(-1)) - top < room * BELOW) load(1);
    if (up && topOf(entries[0]) - top > -room * ABOVE) load(-1);
  }

  /* ── Where the reader is ─────────────────────────────────────────── */

  function entryAt(line) {
    const at = indexAtLine(
      (function* () {
        for (const e of entries) yield topOf(e);
      })(),
      line,
    );
    return entries[Math.max(0, at)] ?? null;
  }

  /**
   * The verse at the line in an entry, read from the verses' `[data-verse]`
   * spans, never their numbers, which the Display tray may hide; 0 above the
   * first.
   */
  function verseIn(entry, line) {
    if (!entry.text) return 0;
    const spans = entry.text.querySelectorAll("[data-verse]");
    const at = indexAtLine(
      (function* () {
        for (const s of spans) yield firstTop(s);
      })(),
      line,
    );
    return at < 0 ? 0 : Number.parseInt(spans[at].dataset.verse, 10) || 0;
  }

  /**
   * Where the reading line is: its entry, the chapter (in a run of drafts,
   * the one the line has reached, by how far through the run it is), and the
   * verse (0 before a chapter's first, and in a draft or a failed entry).
   * Null before anything is on the page.
   */
  function where() {
    if (!entries.length) return null;
    const line = view.line();
    const entry = entryAt(line);
    const verse = verseIn(entry, line);
    let chapter = entry.chapter;
    if (entry.kind === "draft" && entry.unit.chapters.length > 1) {
      const r = entry.parts[0].getBoundingClientRect();
      const share = Math.min(0.999, Math.max(0, (line - r.top) / Math.max(1, r.height)));
      chapter = entry.unit.chapters[Math.floor(share * entry.unit.chapters.length)];
    }
    return { entry, chapter, verse };
  }

  /** Tell the host where the reader is. */
  function look() {
    if (dead) return;
    const at = where();
    if (!at) return;
    const changed = at.entry !== current;
    current = at.entry;
    onLook?.(at, changed);
  }

  let frame = 0;
  let lastY = view.y();
  function tick() {
    frame = 0;
    if (dead) return;
    const y = view.y();
    // A scroll the host made to hold the reader's line (keepReadingPlace on
    // the page, for a smaller size or the numbers turned off) is not the
    // reader's: near the top it would read as a scroll up and load the
    // chapter above unasked (Q107).
    const up = y < lastY && !holding();
    prepare?.();
    lastY = view.y();
    look();
    nearing(up);
  }
  function schedule() {
    if (!frame && !dead) frame = requestAnimationFrame(tick);
  }

  const on = (type, fn, options) => {
    listen.addEventListener(type, fn, options);
    offs.push(() => listen.removeEventListener(type, fn, options));
  };
  on("scroll", schedule, { passive: true });

  // At the top a scroll up moves nothing, so no scroll event says the reader
  // wants the chapter before: the wheel, a finger drawn down, and the keys
  // that scroll up say it instead. A key a control has already used scrolls
  // nothing and says nothing (the Display tray's rows of choices take Home
  // and the arrows themselves, display-tray.js), and a wheel, a finger, or a
  // key over the Notebook is for its own list.
  const atTop = () => view.y() < view.height() * ABOVE;
  const wantAbove = (e) => {
    if (atTop() && !inDock(e.target)) load(-1);
  };
  on("wheel", (e) => {
    if (e.deltaY < 0) wantAbove(e);
  }, { passive: true });
  let touchY = null;
  on("touchstart", (e) => {
    touchY = e.touches[0]?.clientY ?? null;
  }, { passive: true });
  on("touchmove", (e) => {
    const y = e.touches[0]?.clientY;
    if (touchY != null && y != null && y - touchY > 12) wantAbove(e);
  }, { passive: true });
  on("keydown", (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!["ArrowUp", "PageUp", "Home"].includes(e.key) && !(e.key === " " && e.shiftKey)) return;
    const t = e.target;
    if (t instanceof Element && t.closest("input, textarea, select, [contenteditable], [role=listbox], [role=menu], [role=grid], dialog")) return;
    wantAbove(e);
  });

  /* ── Going to a chapter ──────────────────────────────────────────── */

  /** Load what lies between the entries and a chapter, and the chapter: its entry, or null. */
  async function reach(bookKey, n) {
    let entry = entryFor(bookKey, n);
    const from = (current ?? entries[0])?.unit;
    const dir = from && unitIndex(units, bookKey, n) > unitIndex(units, from.bookKey, from.chapters[0]) ? 1 : -1;
    while (!entry && !dead) {
      const count = entries.length;
      await load(dir);
      entry = entryFor(bookKey, n);
      if (entries.length === count) break;
    }
    return dead ? null : entry;
  }

  /** Go to a chapter's start, loading it (and what lies between) first; focus goes to its heading. */
  async function goTo(bookKey, n, { focus = true } = {}) {
    const entry = await reach(bookKey, n);
    if (dead) return null;
    if (!entry || entry.kind === "failed") {
      unreachable?.(bookKey, n);
      return null;
    }
    view.reveal(entry.parts[0]);
    if (focus) {
      // The page's own h1 takes focus as a loaded chapter's heading does.
      if (entry.heading && !entry.heading.hasAttribute("tabindex")) entry.heading.tabIndex = -1;
      entry.heading?.focus({ preventScroll: true });
    }
    look();
    return entry;
  }

  return {
    entries,
    entryFor,
    load,
    nearing,
    where,
    look,
    schedule,
    reach,
    goTo,
    /** The entry the last look found the reader in. */
    current: () => current,
    /** The scroll as it is now is where the next one is measured from: the host moved it, not the reader. */
    still: () => {
      lastY = view.y();
    },
    /** For a change the host makes above the reader's line: call it, change, then call what it returned. */
    hold: lineHold,
    /** Whether a chapter is in the unit just past either end (a step away). */
    nextTo: (bookKey, n) => {
      const unit = unitOf(bookKey, n);
      return Boolean(unit) && (unit === beyond(1) || unit === beyond(-1));
    },
    destroy() {
      dead = true;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      for (const off of offs.splice(0)) off();
    },
  };
}

/**
 * Start reading on from this chapter's page. `root` is the page's
 * `article.chapter`, drawn only for a published chapter. Returns
 * `{ placeNow }`, which says where the reading line is ({ book, chapter,
 * verse }, verse null before a chapter's first; null on a draft's entry), or
 * null where the page doesn't read on.
 *
 * @param {HTMLElement} root
 */
export function startReadingOn(root) {
  const data = parseJson(document.getElementById("read-on-data")?.textContent);
  const main = root?.closest(".scripture-main");
  const title = document.getElementById("chapter-title");
  const head = main && title ? [...main.children].find((el) => el.contains(title)) : null;
  const text = root?.querySelector(":scope > .chapter-paragraphs");
  if (!data?.book || !data.chapter || !main || !head || !text) return null;

  const html = document.documentElement;
  const book = data.book;
  const bookName = bookKeyToLabel(book);
  const units = bookUnits(book, data.drafts ?? []);
  const nav = data.nav ?? {};
  const unitOf = (n) => units.find((u) => u.chapters.includes(n)) ?? null;
  const titleTail = document.title.includes(" | ") ? document.title.slice(document.title.indexOf(" | ")) : "";
  const pageAddress = window.location.pathname + window.location.search;
  const endTemplate = root.querySelector("template[data-read-on-end]");

  // The page's own chapter is the first entry; the ones read on into come
  // before and after it, each its own article.
  const page = { kind: "page", unit: unitOf(data.chapter), chapter: data.chapter, parts: [head, root], text, heading: title, title: document.title };
  if (!page.unit) return null;
  const before = make("div", "read-on read-on--before");
  const after = make("div", "read-on read-on--after");
  head.before(before);
  root.after(after);
  head.setAttribute("data-read-on-page", "");
  root.setAttribute("data-read-on-page", "");
  html.setAttribute("data-read-on", "");
  if (unitBeside(units, book, data.chapter, 1)) html.setAttribute("data-read-on-more", "");

  /* ── Fetching a chapter's page ───────────────────────────────────── */

  const pages = new Map(); // chapter -> Promise<Document>, once a visit
  function fetchPage(n) {
    if (!pages.has(n)) {
      const got = fetch(`/${book}-${n}/`, { credentials: "same-origin" })
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${r.status}`))))
        .then((body) => new DOMParser().parseFromString(body, "text/html"));
      // A failure is forgotten, so Try again fetches again.
      got.catch(() => pages.delete(n));
      pages.set(n, got);
    }
    return pages.get(n);
  }

  /** A chapter's parts, moved out of its fetched page. Null when the page has no text (a stale draft list). */
  async function chapterParts(unit) {
    const doc = await fetchPage(unit.chapters[0]);
    const source = doc.querySelector("article.chapter[data-last-read-book]");
    const words = source?.querySelector(":scope > .chapter-paragraphs");
    if (!words) return null;
    return {
      words,
      intro: source.querySelector(":scope > .chapter-intro-link"),
      deeper: source.querySelector(":scope > .go-deeper"),
      notes: source.querySelector(":scope > .footnotes-wrap"),
      lens: parseJson(doc.getElementById("term-lens-data")?.textContent),
      title: doc.title || null,
    };
  }

  /** The page's tools on a chapter just put in, and the desk told. */
  function attach(entry) {
    if (entry.kind !== "chapter") return;
    try {
      attachChapter(entry.text, { book, chapter: entry.chapter, label: unitHeading(entry.unit) });
    } catch (err) {
      console.error("Reading on: the chapter's tools didn't start", err);
    }
    if (entry.lens) {
      try {
        attachTermLens(entry.text, entry.lens);
      } catch (err) {
        console.error("Reading on: the key terms didn't start", err);
      }
    }
    document.dispatchEvent(new CustomEvent(READ_ON_EVENT, { detail: { type: "loaded", book, chapter: entry.chapter, box: entry.text } }));
  }

  /** A draft entry's line: its Greek in Study. */
  function draftLine(unit) {
    const greek = draftGreekLink(unit);
    const line = make("p", "read-on__stub read-on__greek");
    const link = make("a", "kit-inline kit-go", greek.label);
    link.href = greek.href;
    line.append(link);
    return line;
  }

  /* ── Following the reader ────────────────────────────────────────── */

  let moved = false; // the address has left the page's own

  const historyState = () => (history.state && typeof history.state === "object" ? history.state : {});

  function setAddress(entry, verse = null) {
    const to = entry === page ? pageAddress : `/${book}-${entry.chapter}/`;
    try {
      history.replaceState({ ...historyState(), readOn: { book, chapter: entry.chapter, verse } }, "", to);
      if (!moved) {
        // The browser would put a reload of the new address at the old
        // page's scroll: this page restores the verse itself (below).
        history.scrollRestoration = "manual";
        moved = true;
      }
    } catch {
      /* a browser that refuses (too many calls) keeps the address it had */
    }
  }

  function setTurn(a, to, word, named) {
    if (!a) return;
    if (to?.[0]) {
      a.setAttribute("href", to[0]);
      a.setAttribute("rel", word === "Previous" ? "prev" : "next");
      a.removeAttribute("role");
      a.removeAttribute("aria-disabled");
      a.setAttribute("aria-label", `${word}: ${to[1]}`);
    } else {
      a.removeAttribute("href");
      a.removeAttribute("rel");
      a.setAttribute("role", "link");
      a.setAttribute("aria-disabled", "true");
      if (named) a.setAttribute("aria-label", word);
      else a.removeAttribute("aria-label");
    }
    if (a.hasAttribute("data-tip")) setTip(a, a.getAttribute("aria-label") ?? "");
  }

  /** The passage picker's current chapter, in its template and wherever it is drawn. */
  function followPicker(n) {
    const roots = [...document.querySelectorAll("[data-picker]")];
    for (const t of document.querySelectorAll("template[data-picker-template]")) roots.push(...t.content.querySelectorAll("[data-picker]"));
    for (const picker of roots) {
      if (picker.dataset.book !== book) continue;
      picker.dataset.chapter = String(n);
      for (const cell of picker.querySelectorAll(`[data-picker-section="${book}"] [data-picker-chapter]`)) {
        if (Number(cell.dataset.pickerChapter) === n) cell.setAttribute("aria-current", "page");
        else if (cell.getAttribute("aria-current") === "page") cell.removeAttribute("aria-current");
      }
    }
  }

  /** Everything that names the chapter being read, for this entry's. */
  function showPlace(entry) {
    const n = entry.chapter;
    const words = document.querySelector(".place-line__chapter");
    if (words) words.textContent = `Chapter ${n}`;
    const [prevHref = "", prevLabel = "", nextHref = "", nextLabel = ""] = nav[n] ?? [];
    const prev = [prevHref, prevLabel];
    const next = [nextHref, nextLabel];
    const turn = document.querySelectorAll(".place-line__turn > a");
    setTurn(turn[0], prev, "Previous", true);
    setTurn(turn[turn.length - 1], next, "Next", true);
    const bar = [...document.querySelectorAll(".phone-bar > .phone-bar__item")].filter(
      (a) => !a.hasAttribute("data-bar-search") && !a.hasAttribute("data-menu-toggle"),
    );
    if (bar.length >= 2) {
      setTurn(bar[0], prev, "Previous", false);
      setTurn(bar.at(-1), next, "Next", false);
    }
    const label = document.querySelector(".site-header__picker-label");
    if (label) label.textContent = `${bookName} ${n}`;
    for (const study of document.querySelectorAll("a[data-study-place]")) {
      study.textContent = `Study ${bookName} ${n}`;
      study.setAttribute("href", `/study/?place=${book}-${n}`);
    }
    document.title = entry.title;
    followPicker(n);
    document.dispatchEvent(new CustomEvent(READ_ON_EVENT, { detail: { type: "place", book, chapter: n } }));
  }

  const reading = readOn({
    units,
    before,
    after,
    first: page,
    parts: chapterParts,
    attach,
    draftLine,
    titleTail,
    view: {
      line: () => readingLine([text.querySelector("sup.vn")].filter(Boolean)),
      top: () => 0,
      height: () => window.innerHeight,
      y: () => window.scrollY,
      by: (dy) => window.scrollBy({ top: dy, left: 0, behavior: "instant" }),
      reveal: (el) => el.scrollIntoView({ block: "start", behavior: "instant" }),
    },
    listen: window,
    holding: isHoldingPlace,
    end: endTemplate ? () => endTemplate.content.cloneNode(true) : null,
    onLook: ({ entry, verse }, changed) => {
      html.style.setProperty("--read-progress", String(bookProgress(book, entry.chapter, verse)));
      if (!changed) return;
      showPlace(entry);
      setAddress(entry);
    },
    // Before the hold measures: it may grow the page's own heading.
    onAbove: () => html.setAttribute("data-read-on-above", ""),
    unreachable: (bookKey, n) => window.location.assign(`/${bookKey}-${n}/`),
  });
  window.addEventListener("resize", reading.schedule, { passive: true });

  /** Where Continue reading records the reader: null on a draft's or a failed entry. */
  function placeNow() {
    const at = reading.where();
    if (!at || (at.entry.kind !== "page" && at.entry.kind !== "chapter")) return null;
    return { book, chapter: at.entry.chapter, verse: at.verse || null };
  }

  /* ── Turning chapters ────────────────────────────────────────────── */

  const chapterIn = (href) => {
    const m = /^\/([a-z0-9]+)-(\d+)\/?$/.exec(new URL(href, window.location.href).pathname);
    const n = m && m[1] === book ? Number(m[2]) : 0;
    return n && unitOf(n) ? n : 0;
  };

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || !plainClick(e) || !(e.target instanceof Element)) return;

    // ‹ › and the phone bar's Previous and Next, within the book.
    const turn = e.target.closest(".place-line a[rel][href], .phone-bar a[rel][href]");
    if (turn) {
      const n = chapterIn(turn.getAttribute("href"));
      if (!n) return;
      e.preventDefault();
      reading.goTo(book, n);
      return;
    }

    // Go deeper: the chapter's own section where it is drawn; where the
    // Notebook panel runs, it has left the flow (WB-18), and the Notebook's
    // This verse shows it under "This chapter" instead.
    const deeper = e.target.closest("a[data-go-deeper]");
    if (deeper) {
      e.preventDefault();
      const target = document.getElementById((deeper.getAttribute("href") ?? "").slice(1));
      if (target && target.getClientRects().length > 0) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      } else {
        document.dispatchEvent(
          new CustomEvent("lit:desk-command", {
            detail: { id: "show-this-chapter", book: deeper.dataset.book, chapter: Number(deeper.dataset.chapter) },
          }),
        );
      }
      return;
    }

    // A link inside a loaded chapter to another part of it (a footnote's
    // letter and its way back): scrolled to in place, so the address keeps
    // the chapter's own and no history entry is pushed.
    const inner = e.target.closest(".read-on__chapter a[href^='#']");
    if (inner) {
      const target = document.getElementById(inner.getAttribute("href").slice(1));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ block: "start", behavior: "instant" });
      if (!target.matches("a, button, [tabindex]")) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  });

  /* ── Printing: one chapter ───────────────────────────────────────── */

  /**
   * The chapter a Study print names on <html> (`data-desk-print-chapter`,
   * "john-4": the verse menu's Print…, desk/print-part.js, E270), as an entry
   * on this page with text, or null.
   */
  function deskPrintEntry() {
    const named = /^(.+)-(\d+)$/.exec(html.getAttribute("data-desk-print-chapter") ?? "");
    if (!named || named[1] !== book) return null;
    const entry = reading.entryFor(book, Number(named[2]));
    return entry && (entry.kind === "page" || entry.kind === "chapter") ? entry : null;
  }

  let printing = null;
  window.addEventListener("beforeprint", () => {
    // The Study Desk's prints are of the chapter they name (print-part.js),
    // else of the page's own (print-notes.js, print-room.js); a plain print
    // is of the chapter being read.
    const desk = html.hasAttribute("data-desk-print") || html.hasAttribute("data-desk-part");
    const current = reading.current();
    const entry = desk ? (deskPrintEntry() ?? page) : current.kind === "chapter" ? current : page;
    html.setAttribute("data-read-on-print", "");
    for (const el of entry.parts) el.setAttribute("data-read-on-printing", "");
    const credit = document.querySelector(".print-credit__address");
    const was = credit?.textContent ?? null;
    if (credit && was && entry !== page) credit.textContent = was.replace(/\/[^/]*$/, `/${book}-${entry.chapter}`);
    // The running head and footer are @page rules (print-head.mjs), written
    // for the page's own chapter; the chapter in view gets its own.
    const rules = document.getElementById("print-page");
    const wasRules = rules?.textContent ?? null;
    if (rules && entry !== page) rules.textContent = printPageCssFor(book, entry.chapter);
    printing = { entry, credit, was, rules, wasRules };
  });
  window.addEventListener("afterprint", () => {
    if (!printing) return;
    html.removeAttribute("data-read-on-print");
    for (const el of printing.entry.parts) el.removeAttribute("data-read-on-printing");
    if (printing.credit && printing.was != null) printing.credit.textContent = printing.was;
    if (printing.rules && printing.wasRules != null) printing.rules.textContent = printing.wasRules;
    printing = null;
  });

  /* ── Coming back ─────────────────────────────────────────────────── */

  // Where the reader was when the page was left, for a reload or a return
  // from another page that the browser didn't keep whole.
  window.addEventListener("pagehide", () => {
    if (!moved) return;
    const at = placeNow();
    try {
      history.replaceState({ ...historyState(), readOn: { book, chapter: reading.current().chapter, verse: at?.verse ?? null } }, "");
    } catch {
      /* nothing kept: the page opens at the chapter's top */
    }
  });
  let navigation = "";
  try {
    navigation = performance.getEntriesByType?.("navigation")?.[0]?.type ?? "";
  } catch {
    navigation = "";
  }
  const kept = historyState().readOn;
  if ((navigation === "reload" || navigation === "back_forward") && kept?.book === book && kept.chapter === data.chapter) {
    moved = true;
    history.scrollRestoration = "manual";
    const verse = Number(kept.verse) || 0;
    if (verse) text.querySelector(`[data-verse="${verse}"]`)?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  // The first look, once the page has its layout; then the next chapter's
  // page is fetched ahead, so reading on never waits on it.
  requestAnimationFrame(() => {
    reading.still();
    reading.look();
    reading.nearing(false);
    const next = unitBeside(units, book, data.chapter, 1);
    if (next && !next.draft) fetchPage(next.chapters[0]).catch(() => {});
  });

  return { placeNow };
}
