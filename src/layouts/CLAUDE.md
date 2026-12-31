# Layouts

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory.

- **A chapter or an introduction has the place line, not a toolbar**
  (Featherboa's Phase 4; `SITE-FEATHERBOA.md`, "The reading page" and
  "Finding a passage"; RP-29 to RP-32, FP-27, FP-28). `ScriptureLayout`
  passes Layout a `readingLine` (`{ book, chapter, studyHref }`, chapter
  `"intro"` on an introduction), and Layout draws `PlaceLine.astro`'s
  reading half under the header, drafts included: "John / Chapter 3 ▾"
  (one button that opens the passage picker, with one caret, since two with
  a caret each opened one menu: BVJ, 2026-12-02, Q453; a link to the book's
  chapters on /read without JS) with ‹ › right after it,
  then Search over the text's right edge, and at the line's right the
  Notebook and "Study John 3" (BVJ, 2026-11-29). **Search stands where the
  text column ends as the page opens it**, at the window's width and the
  reader's size and face, moved with the column when Study moves it for the
  Notebook, and never with a dragged line (BVJ: "it should not move if the
  user resizes the panes"): `place-line.js` measures the column, or, on a
  chapter whose widths were dragged (`html[data-desk-widths]`), works the
  opening column out by Study's own rules (`openingColumn` and `firstPaint`,
  `src/lib/desk-margin.mjs`, imported only where Study runs), which also say
  where a column wider than 660 gives way for the Notebook, stamped the same
  way (Q146). Where it
  would meet the passage or the commands, and without JS, it stays with the
  commands at the line's right. It opens the page's one `SearchBar`
  ("Search the LIT, or go to a passage") in place of the line (a link to
  /search without JS), and `/` presses it.
  **‹ ›** are plain icons named for where they go ("Previous: John 2", from
  `navFor`, which steps over drafts), disabled at the ends; the big
  buttons at the foot stay, Next alone at the book's end where the page
  reads on (Q480). **The Notebook and "Study John 3"** (a link to
  `/study/?place=john-3`; "Study John" at chapter 1 on an introduction,
  `deskPlaceHref`) show only from 1100px under `html[data-desk]`
  (`header.css`), the Notebook only beside a reading column (`global.css`)
  and only where it floats: on Study's three panes it is always open beside
  the text, so the button goes (`html[data-desk-panes]`; BVJ, 2026-11-29).
  A tablet's line is the picker, the arrows, and Search. **The line
  stays at the window's top** (BVJ, Q85: the picker, ‹ ›, Search, and Study
  "accessible as a user scrolls"), under the header while that shows
  (`src/components/CLAUDE.md`, "The header comes back"), and the page's
  scroll padding is the two, so a verse's link lands below them, and
  Continue reading's line (`readingLine`, `last-read.js`) and the line
  `keepReadingPlace` holds stay clear of them. The toolbar, its "Go to passage" (ReadMenu), "Switch to
  Read View," and the title's round ‹ › are gone, and Read View retired in
  Phase 4.
- **/read is a Read page too, the books in the chapter's place** (BVJ,
  Checkpoint A, Q169). `read.astro` passes Layout `readingLine`
  `{ books: true }`, `picker` ("Scripture", from `placeOf`), and `pickerInPage`,
  and draws `PhoneBar` with no passage, so it has a chapter's frame: from
  700px the place line naming no passage ("Read ▾ / Scripture," ‹ › drawn
  unavailable, and Search where a chapter's stands, so it holds still as
  one is picked (BVJ, 2026-12-01, Q289): over the end of an empty box with a
  chapter's column's place, `.place-line__column`, moved as Study will move
  the column, with the room of "Study Matthew 1" held unseen at the line's
  right; `PlaceLine.astro`, `place-line.js`),
  and under 700px the two bars, the
  row's name taking the reader to the picker's field and the bar's arrows
  unavailable. Where the chapter would be is the passage picker at full
  size, and its speculation rules prefetch a chapter, an introduction, or
  Continue reading on intent (prefetch, never prerender, as below), so a
  chapter picked opens under the same header and line where the grid was.
  The header has no magnifier there (`placeOf`'s `readPage`).
  **A chapter picked there, and /read from a chapter, cross over** (BVJ,
  2026-12-01; Q291) where the browser draws transitions between pages
  (Chrome, Edge, Safari): the books and the chapter fade at Settled while
  the header, the line, and a phone's bottom bar hold still, each shown at
  once as the page it goes to has it (`src/styles/read-crossfade.css`).
  Only these two pages load it, and a browser crosses over only where both
  sides opt in; `src/scripts/read-crossfade.js` skips the transition as a
  chapter's page leaves for anything but /read (`pageswap`), so one
  chapter to another loads as before, and reduced motion opts nothing in.
  The three named parts are each on the page once: a name given twice
  cancels the transition.
  **The page arrived at is whole when the fade begins** (BVJ, 2026-12-02: on
  a first click “it just looked like it loaded various pieces”). A browser
  draws a page as soon as its stylesheets are in, which on a first visit is
  before it has read the text, so the books faded into an empty page. So
  each of the two, reached from the other, waits before it is first drawn
  until the browser has read its part: a chapter's text (`#read-on-data`
  follows it) or the books (`#read-books`). `src/lib/read-hold.mjs` is the
  script in their heads that says so (`rel="expect"`, `blocking="render"`);
  a browser that can't wait (Safari) loads the page with no fade when the
  part isn't read yet. **What came in after the drawing is there from it**:
  Search (`src/lib/line-search.mjs`, one rule, run by a script in the page
  and then by `place-line.js`) and /read's Continue row and the reader's
  book (`src/lib/picker-first.mjs`, then `passage-picker.js`). And /read,
  once it is idle, fetches the files a chapter needs
  (`src/scripts/read-ahead.js`), Study's too where it runs beside the text,
  none where the reader's device asks to save data; the build writes the
  list into /read (`scripts/CLAUDE.md`, "Build Pipeline," step 10). **A
  function written into a page stands alone**: it uses nothing but its
  arguments and the browser's own names, and holds no comment.
- **On a chapter's page the line follows the chapter being read**, since the
  page reads on into the chapters around it (`src/scripts/read-on.js`;
  `src/scripts/CLAUDE.md`, "Reading on through a book"). "Chapter 4 ▾,"
  the arrows (from the `nav` map `[slug].astro` writes into
  `#read-on-data`, the one rule's Previous and Next for every chapter of
  the book), "Study John 4," the phone row's name and arrows, and the
  title change with it; the address changes by `replaceState`, so Back
  leaves the book. **The progress line** is the line's bottom edge in
  place of its border, or the phone row's (`header.css`, from
  `--read-progress` on `<html>`, the verses before the reading line over
  the book's: `bookProgress`, `src/lib/read-on.mjs`), a pseudo-element
  scaled along the edge, so it adds no height and nothing a screen reader
  meets (WB-33 to WB-36, PH-08). The row hides with `html[data-bars]`, and the line
  with it.
- **On a phone the two bars do the line's work** (Featherboa's Phase 3;
  `SITE-FEATHERBOA.md`, "The phone"; PH-01 to PH-10, PH-26). Under 700px the
  line isn't drawn: `ScriptureLayout` passes Layout a `picker` ("John 3",
  "John · Intro"), which turns SiteHeader's row into the reading row (the
  emblem, named "Home"; the chapter's name, which opens the passage
  picker's sheet at the chapter; Aa), sticky under the app banner, and
  draws `PhoneBar.astro` at the thumb: Previous, Search, Menu, Next. The
  title is drawn for no one on screen while staying the page's h1
  (`ScriptureHeader.astro`, screen only: a printed page is narrower than
  700px too). The bar's Search moves the line's `SearchBar` into the row
  while it is open, so the page still has one; Menu opens the menu sheet
  (`src/components/CLAUDE.md`). Both bars leave together on a scroll down
  past the row's place and come back on any scroll up
  (`src/lib/phone-bars.mjs` is the rule, `phone-bars.js` writes
  `html[data-bars]`, `header.css` draws it): each slides 8px toward its own
  edge and fades, at Settled, leaving in two thirds of it (MO-03). A faded
  bar takes no taps, so the page under it gets them; keyboard focus still
  reaches it and brings both back, and reduced motion moves nothing. They
  never leave while the picker, search, the tray, or the menu is open, nor
  while a sheet is (a verse's, a footnote's, or Go deeper's: `holdBars` in
  `src/scripts/bottom-sheet.js` marks `html[data-sheet-open]`), which rises
  over the bottom bar until it closes. Without JS the row never leaves, the name goes to /read,
  Search to /search, and Menu to the footer's links. Layout's critical CSS
  holds the row's 52px from the first paint.
- **Chapter navigation is prefetched, never prerendered.** `ScriptureLayout`
  carries speculation rules that prefetch the place line's ‹ ›, the phone
  bar's Previous and Next, and the bottom chapter links' targets
  (`.place-line a[rel]`, `.phone-bar a[rel]`, `.chapter-ctas a.chapter-cta`)
  at `moderate` eagerness. Don't upgrade it to
  prerender: a prerendered page runs its scripts, so it would count a pageview
  toward the announcement's `lit_pv` gate (`src/components/CLAUDE.md`, "One announcement popover at a time"), could
  open the announcement in a page nobody has seen yet, and may log an analytics visit
  for a chapter nobody opened. None of those scripts check
  `document.prerendering`. With JavaScript a chapter's page loads the
  chapters around it into itself (read-on.js: `fetch` and `DOMParser`, so
  a loaded chapter runs none of its page's scripts and counts no `lit_pv`),
  fetching the next published chapter's page once at the start, and it
  answers the arrows itself; the rules stay for readers without it and for
  the way on into the next book.
