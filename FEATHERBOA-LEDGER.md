# Featherboa: the ledger

The build's checklist: one row for each decision in `SITE-FEATHERBOA.md`, in the record's order. That file is the specification and `SITE-FEATHERBOA-BUILD.md` the plan; a row names a decision, its phase (the plan's "Order of work"; "all (N)" for a rule every phase from N on applies), and how it is checked, so read the record's section before building it. A row's state is open, built (the commit), checked, queued (Qn, the plan's queue), or superseded → ID (the later row that holds); n/a (record only) marks history with nothing to build. A Check that starts "Kept:" confirms today's behavior still works, and "Covered by" points to the row whose check covers it. The run keeps this file current.

## Notes for later phases

### Phase 3: the phone's bars

Saved from Site 2.0's `src/scripts/v2-scripture.js` and `src/styles/v2/scripture.css`
(removed in Phase 0, commit 63d07ac0; `git show 63d07ac0^:src/scripts/v2-scripture.js`
recovers the whole file). Featherboa's two bars hide together on a scroll down and return on
any scroll up ("The phone"), so the same state machine drives both.

The state after each scroll, as a pure function (2.0 tested it in `test/v2-scripture.test.js`):

```js
// y, lastY: scroll position now and before; home: the scroll position at which
// the bar leaves its own place in the page; away: whether it was hidden; held:
// true while its search or picker is open or focus is inside it.
export function barState({ y, lastY, home, away, held }) {
  const afloat = y > home;
  if (!afloat || held) return { afloat, away: false };
  if (y > lastY) return { afloat, away: true };   // scrolling down: hide
  if (y < lastY) return { afloat, away: false };  // any scroll up: return
  return { afloat, away };
}
export function barValue({ afloat, away }) {
  return [away && afloat ? "away" : "", afloat ? "afloat" : ""].filter(Boolean).join(" ");
}
```

Wiring: listen to `scroll` and `resize` (passive), plus `focusin` and `click` on the bar,
so a keyboard's Tab brings it back. Only below the phone width (2.0 used
`(max-width: 640px)`; Featherboa's phone is under 700, "Sizes"). `held()` was
`row.hasAttribute("data-search-open") || row.contains(document.activeElement) ||
row.querySelector('[aria-expanded="true"]')`. The state is written as an attribute
(`data-v2-bar="away afloat"`), and the CSS does the rest:

```css
@media (max-width: 640px) {
  .bar { position: sticky; top: 0; transition: transform 180ms ease; }
  .bar[data-bar~="afloat"] { box-shadow: 0 1px 0 var(--hairline); }
  .bar[data-bar~="away"]:not(:focus-within, [data-search-open]) {
    transform: translateY(-100%); box-shadow: none;
  }
  /* A link's target stops below the floating row, never under it. */
  main [id] { scroll-margin-top: 68px; }
}
@media (max-width: 640px) and (prefers-reduced-motion: reduce) { .bar { transition: none; } }
```

For Featherboa: the bottom bar takes `translateY(100%)` with the same state; the timing is
"Motion"'s Settled (180 ms, the one curve), leaving at two thirds; the progress line rides the
top row's bottom edge and hides with it.

Built in 782271a5 as `src/lib/phone-bars.mjs` and `src/scripts/phone-bars.js`: the
state kept, with an 8px give from the turning point (queue Q36), and `scroll-padding`
on `html` in place of `scroll-margin-top` (Q40). The progress line is Phase 4's.

### What Phase 2 left to each surface's phase

Phase 2 put every control on the kit by its old name (queue Q15) and kept
its size. These are drawn as they were, each for the phase that redraws its
surface:

- **Phase 3 (the header and footer)**: the header's narrow Study link shows
  the notebook icon alone, as it did before; the account button's drawing
  and the menu button's bars are the header's own, not from `icons.mjs`;
  the footer's brand marks stand alone (Q17); the About group's other names
  ("What's new" becomes "Release Notes," "Names" in "Four places"). The
  footer's groups (HD-36, BS-24) were Site 2.0's, behind its preview, and
  went with it in Phase 0: `git show 63d07ac0^:src/components/SiteFooter.astro`
  has its `FOOTER_GROUPS` and `SOCIAL` lists to start from. The menu
  button's bars went in Phase 3's second part (782271a5; queue Q47).
- **Phase 4 (the Read page)**: verse numbers and footnote letters join the
  kit's "inline" (Q16); Read View's toolbar draws its own icons (its
  close, the faders, focus, and the cycle), as did /read's Study pill
  (`ReadLayout.astro`, gone with its layout in 246ab483); the term lens's
  clear chip (`.lit-clear-chip`) is a translucent chip over the text.
- **Phase 5 (beside scripture)**: a floating window's grip
  (`.lit-window__move`) takes no level, since its dots are its background
  and a level's fill would erase them; the minimized Notebook tab
  (`.desk-tab`) is plain, green words in an edge strip with no card; a
  note's "Show all" caret (`.desk-item__more`) is the down icon alone,
  which CT-19 doesn't allow, so it gains a word or becomes "more." Icons
  still drawn by hand (Q20), for Lucide's: the Pin (`pins.js`'s
  `ICON_PIN`; Lucide's pin since Q474, d434c663), the Notebook panel's fold
  and its Study icon (`panel.js`), the Notebook tab's icon, and the
  margin's kind and note markers (`glyphs.js`).
- **Phase 6 (search)**: a result's "›" is drawn by CSS (`.result-link::after`),
  and the result cards keep their fill and edge.
- **Phase 7 (the other pages)**: four controls (queue Q18): the
  glossary's sort switch (`.toggle-switch`), its "Where it appears" rows
  (`.occ-title`, in capitals at 0.9 opacity, and `.occ-summary`), and its
  back-to-top button (the "up" icon alone), and About's contents toggle
  (the "down" icon alone). Also the articles index's featured card.
  Done: the glossary's three in 2be9767b; About's toggle, which now reads
  "On this page" beside its chevron, and the featured card, a link no
  longer drawn with a fill and an edge, in 2e2bd8df.
- **Phase 9 (Study's frame)**: icons still drawn by hand (Q20): the pane's
  lock, grip, flag, and shape (`desk-page.js`), the Show eye
  (`lit-show.js`), the way back's arrow (`lit-back.js`, an arrow, since
  the bar's chevrons step a chapter: Lucide's `arrow-left`), the "open on
  its page" icon (`glyphs.js`), and the Search pane's sort
  (`search-pane.js`).
- **Phase 10 (the Notebook place)**: the change notice's refresh icon
  (`change-notice.js`) is drawn by hand (Q20).
- **Phase 11 (Sheets)**: the rich editor's text box (`.desk-rich-editor`),
  a field with a toolbar inside, keeps `--desk-field`; a sheet's pick row
  whose checkbox is unavailable (`.desk-sheet__pick:has(input:disabled)`)
  has no level; /sheets' copy link (`.sheets-page__copy-link`) draws its
  own filled button, which the kit test can't see by its class alone, and
  present mode its own buttons (`.present-btn`), as `sheet-present.css`
  (split from `sheets-page.css` in 11c) stays on the kit test's LATER;
  the text tools (`sheet-text.js`) and /sheets' copy icon (`sheet-page.js`)
  are drawn by hand (Q20). Done: the copy link, the kit's filled button
  since 11f (e310a320); present mode's controls, the kit's plain buttons
  since 11g (eae8e176), the touch strip's arrows and close its icon alone,
  which empties the kit test's LATER.
- **Phase 12 (the Greek)**: the Greek's words that open their details take
  no level (queue Q16). Done (6f690440): the words stay spans that act as
  buttons, drawn by the tints alone.
- **Phase 13 (first visit)**: the welcome and launch popovers' feature
  lists draw their own pictures (decorative, beside words, not controls).
  Phase 13 changed neither popover.

### Phase 7: what left /read

Phase 4's first part (246ab483) made /read the picker at full size under its
lede, so these left the page; FP-23 and FP-24 bring them to Home.
`git show 7da9c1b7:src/pages/read.astro` holds them whole. BP-23 (516d168a,
BVJ's Q169) retired the emblem, the title “Read the LIT Online,” and the
owner's lede as well; `git show 505575bd:src/pages/read.astro` holds that
page whole, the lede's words included.

- **“Ways to read”** (FP-24, FR-13): the lede “Read the LIT however suits
  you: two ways on the web, plus free apps for iPhone and Android,” and
  four cards. Chapter View (“Scripture pages” with the preview), to
  /matthew-5: “One chapter at a time, with its footnotes, key terms, and
  linked references. Nothing to set up, and it works on any device.” Read
  View, to /read/matthew#ch-5: “A whole book on one page, read straight
  through, with no notes and no page turns between chapters.” Study Desk,
  badged “Available now,” to /desk/?place=matthew-5: “The whole New
  Testament in one scroll, with your notes and the Greek alongside when
  you want them.” Apps, badged “Available now,” to /apps: “iPhone and
  Android apps with the whole translation offline, plus notes,
  highlights, and daily and Lectionary readings.” Read View's card
  doesn't come back (FP-25), and Study's takes Featherboa's names.
- **Continue reading's chip**: now the picker's first row (FP-07), and
  Home's first row with Phase 7 (NX-12).
- **“What's new”**: a disclosure of the three latest release notes, each
  linked to /release-notes/#id, then “See all release notes →” (FP-23:
  “Latest text changes” stays on Home and with Release Notes).
- **ReadLayout's search bar and its Study Desk pill**: gone with the
  layout; /read kept the header's magnifier (queue Q64) until BP-23 made
  it a Read page, whose Search is its place line's.

### Phase 4, part two: what reading on leaves

Reading on (9b7c10ed) is `src/scripts/read-on.js` with its rules in
`src/lib/read-on.mjs` and its look in `src/styles/reading-page.css`; a
chapter read on into is an `article.read-on__chapter`, the page's own is
still `article.chapter`, and Study hears each through the `lit:read-on`
event and `pageTextBox` (`desk/page.js`).

- **Phase 4's third part (the Display tray)**: a face change loses the
  reader's place, on main too (OpenDyslexic moved John 3's line 520px and
  Atkinson 334px, with the browser's anchoring on or off), since the text
  reflows again when the face's file arrives; it isn't held by
  `keepReadingPlace` today. Hold the line through it, on a chapter read on
  into as well. Done (96b343e1): `keepReadingPlace`'s `fonts` option holds the
  line through both reflows, within 0.5px in headless Chrome, a chapter
  read on into included.
- **Phase 5 (beside scripture)**: with the preview, Study still places the
  column, so the three columns hold only without it (SZ-13); without the
  preview the footnote list and Go deeper sit between chapters until the
  panel's Footnotes tab takes them (WB-18); on a phone Go deeper scrolls
  to its chapter's section until the sheet (WB-23); Print, Show in
  Notebook, the Greek tab, printing with notes, and the tour still serve
  the page's own chapter (WB-14); verse numbers and footnote letters join
  the kit's inline list (queue Q16). In OpenDyslexic at Extra large a
  320px phone's chapter is still 343px wide: Go deeper's term links
  ("Acknowledgment" alone is wider than its column) and a footnote letter
  run past the window. Check again once Go deeper and the letters are
  redrawn, at 320 and 375.
- **Checkpoint A's fixes**, done early: the 404 page's
  `resolveMistypedPath` sent a mistyped `/read/<book>` to Read View's
  address, two hops from its chapter; it now lands on the chapter's page,
  a book alone at its chapter 1 (`test/search-core.test.js`), and the five
  helpers left with no caller (`readingJumpLink`, `makeReadJumpHref`,
  `makeReadReferenceHref`, `makeReadBookHref`, and Study's Reading link
  `makeDeskReadingHref`) are gone. The book introduction's BreadcrumbList,
  which gave the book's level as `/read/<book>/`, points at `/<book>-1/`
  as the chapter page's does (2be9767b). The source-text notice's "Source
  text and license" wraps inside its column: as the kit's button it kept
  one line, which in OpenDyslexic on a 320px phone made every chapter and
  introduction 331px wide and pushed the phone bar's Next past the window
  (b2925a9f). The notice left the pages with Q285 (6a4e501b).
- **Phase 9 (Study's frame)**: Study still has a Read View branch in seven
  files, keyed on `[data-rm-root]`, which no page draws now, so none runs:
  `desk/first-stage.js`, `highlights.js`, `page-kind.js`, `panel.js` (its
  `inReadView`, which sends `desk/tab-mine.js` to `recordReadHref` in
  `desk-store-core.mjs`, tested in `test/desk-chapter-address.test.js`),
  `print-notes.js`, `read-marks.js`, and `tour.js`. Removed in 9e (44096928,
  Q328). Also the draft's Greek arrival (queue Q86); and
  `desk.css`'s `html[data-desk-workspace]` turns scroll anchoring off on
  the root alone, the shape that held the Read page at its end; probed in
  headless Chrome at 40, 120, and 400px down and at the end, /desk holds,
  since nothing arrives below while the window sits at its end. Give body
  the rule too if that changes.
- **Every surface's phase**: comments and names that still say Read View
  (`chapter-html.ts`'s “Read View passes,” `Layout.astro`,
  `SiteHeader.astro`, `desk-bookmarks.mjs`, and others) are rewritten as
  their surface is redrawn; check first whether `chapter-html.ts`'s Read
  View pipeline still has a caller.
- **Checking a scroll in headless Chrome**: emulate
  `prefers-reduced-motion: reduce`, or global.css's smooth scrolling turns a
  script's jump into a glide and the measure is taken mid-way; and try a
  jump to the page's very end, which is what showed the anchoring bug
  (d1160921). Since that fix, reduced motion transitions only what
  declares a transition (`global.css`), so a layout change lands at once
  there as it does without it.
- **A flaky test**: `test/desk-greek-slow-load.test.js:39` failed once in a
  full `npm test` under load and passes alone (4 of 4); it is main's. Widen
  its timers if CI meets it.

### Phase 4, part three: what the Display tray leaves

The tray (96b343e1) is `src/lib/display-tray.mjs` (its settings and markup)
and `src/scripts/display-tray.js`; “Your marks” is `src/lib/desk-marks.mjs`
with `desk/note-settings.js`; Keyboard, at its foot, is the shortcuts'
switch with its keys folded under it, since All settings
(`src/pages/settings.astro`) retired (Q492). Its hooks for a headless check:
`[data-font-toggle]`, `#fontTray`, `[data-tray-choices="size|font|leading|theme"]
[data-tray-choice]`, `[data-tray-switch="justify|vn|fn|terms|marks"]`,
`[data-tray-shortcuts]`, `.font-tray__keys`; the choices are buttons, so
click them.

- **Phase 5 (beside scripture)**: the opening columns (220, 660, 320) set
  in each face's characters settles OpenDyslexic's narrow end (Q101); the
  notes' lettering stays in the panel's Settings tab (“View,” with the
  All settings link) until Playpen Sans goes (DI-17); `footnote-pills.js`
  and `notes-margin.js` re-measure on `data-justify`, so
  keep it in any rewrite's attribute filter; and reading on should ignore
  a scroll while `isHoldingPlace()` is true (Q107).
- **Phase 9 (Study's frame)**: stale copy left for the sweep:
  `src/pages/desk/help.astro` (about line 275: “In Read View… “My
  highlights” is on in the Display settings”), the tour's “read” step in
  `src/lib/desk-first-use.mjs` (about line 202, “My highlights” in
  Display options, pinned by `test/desk-first-use.test.js`), the tour's
  step title “Undo, and Your marks,” and /desk's title menu's “Display
  options” with the help page's mentions of it (SD-12).
  `lit-desk-read-highlights` is still in “Your marks”' memory and read by
  `desk/notebook-search.js`'s `notesHidden()` (Q88). BVJ said yes to
  removing its /privacy line (2026-11-28): the key and the line go
  together in Phase 9's fifth part. **Gone** (BVJ, 2026-12-15; Q382): Phase 9
  kept the key in the hide (Q328), so both went then, the key from
  `desk-marks.mjs` and `note-settings.js` and its line from /privacy.
- **Every later phase's docs**: `src/scripts/desk/CLAUDE.md` is 111,752
  bytes against its 114,688 limit (`test/claude-docs.test.js`) since Phase
  5, part one, so prune before adding to it.
- **The launch** (Phase 14, whose list came back from `STUDY-DESK.md`'s
  Phase 6, BVJ 2026-11-30, that evening; BP-32): built (b181c26c,
  9a2057bc). A stored Closed start needed nothing: the start retired with
  the Read page's three panes (Q99, superseded). The account link shows when accounts open, by their
  stamp (Q104; `src/scripts/desk/account/CLAUDE.md`, rule 11).

### Phase 7: what Learn leaves

- **Phase 5 (Beside scripture)**: done for the glossary: "Where it
  appears" takes the Read page's margin from 1100px with Study off, its
  column placed by the chapter's rule (a7f24ec5, Q92). An article's
  footnotes still wait for 1300px (`pages/article.css`, Q98); move them
  to the chapter's rule when an article has footnotes (Q152).
- **Phase 9 (Study's frame)**: `desk/page-kind.js` finds an entry's title
  by `.entries-strike strong` and its head by `.entries-strike`, which the
  glossary keeps as bare hooks on the traditional word (no strike draws
  now). Rename both together.
- **Checkpoint A's audit**: Phase 2 put controls on the kit's looks by
  name and dropped some sizes with the old looks; the app announcement's
  “Get the app” lost its padding (36c00d4b), and has it back as the kit's
  filled button (a095c300). Compare each name in
  `kit.css`'s lists with its size on `main` where it still draws.

### Phase 5, part one: what the Notebook panel leaves

The panel (a095c300) is `desk/panel.js` with `notebook-menu.js` (the title
menu), `tab-mine.js` (Notes, `inPanel`), `tab-footnotes.js`, and
`tab-verse.js`; the foot line, “Start here,” and the first mark's reply are
`desk/first-use.js` over `src/lib/desk-first-use.mjs` and
`desk-reminder.mjs`. Hooks for a headless check: `.desk-tab` (the
minimized tab; click it), `#deskPanel`, `.desk-panel__title-button`,
`#deskPanelMenu`, `#deskPanelPrint`, `#deskTab-mine|footnotes|verse`,
`#deskTabpanel-…`, `.desk-start`, `.desk-panel__foot`, and
`<html data-desk-shown>`. Queue Q118 to Q137.

- **Done in part two (2106840a)**: This verse follows the chapter in view
  (Q121), pins reach chapters read on into, the menu says “Note” and
  “Bookmark” (CT-08), and the title's word is Fraunces 500 (Q124). Still
  drawn by hand: the Pin glyph (`ICON_PIN`; Lucide's pin since Q474,
  d434c663) and the margin's markers; `.desk-item__more`'s caret
  in Notes rows is an icon alone (CT-19). Keep `data-justify` in
  `notes-margin.js`'s attribute filter.
- **Dead code to take out with its phase**: the `needs: "greek"` branch in
  `desk-commands.mjs` (no command needs it now), and `greek-commands.js`'s
  `source: "notebook"` path with its `lit:notebook-state` listener.
  Done at Checkpoint B (33f96abe).
- **Phase 9 and the docs**: `src/scripts/desk/CLAUDE.md` is under the 8 KB
  of headroom it asks for (the next section has its size): trim before
  adding (9e). /desk has no backup line until Study's sidebar has
  the foot line (Q122). Continue reading is still /notebook's section and
  Home's card (Q133).
- **Five files are CRLF on disk** though their index copies are LF:
  `SearchBar.astro`, `SearchLayout.astro`, `greek-commands.js`,
  `header.css`, `test/search-page-enter.test.js`. An edit to one must
  strip the CRs before committing.
- **The sync (after the run)**: its status line's words wait for NX-15's,
  and its stopped or waiting dot still names the Settings tab and places
  that are gone (Q135). BVJ said yes (2026-11-28) to a session on the
  sync after the run, with NX-15's words; the run reads AC-13 and AC-17
  as that session's too.

### Phase 5, part two: what the margin and the menu leave

The margin footnote is `src/scripts/margin-footnote.js` (`openFootnote`;
`marginSpot` and `marginTop`, the room it needs `FOOTNOTE_LEAST`, 240) with
`panel-drag.js` (moved out of chapter-tools.js); the verse menu and the
selection panel build from `src/lib/verse-actions.mjs` through
`verseActions` (`panel-pieces.js`: `action(key, onPress, { choices, reset })`
and `place(key, node)`); the notes' look is `desk-notes.mjs`
(`freeBeside`, `NOTE_WIDTH`, `noteHeading`) and `notes-margin.js`; the
opening column is `openingColumn` (`desk-margin.mjs`), which
ScriptureLayout.astro and Layout.astro's pre-paint restate. Hooks for a
headless check: `.lit-panel--margin` (a footnote in the margin),
`.lit-panel--menu` and `.lit-panel--selection`,
`.lit-panel__act[data-action]`, `#deskPanel .desk-verse__ref`, and
`#john-4-v9` once John 4 has loaded below John 3. Queue Q138 to Q153
(Q152 and Q153 came with the margin from 1100, c2c0b48f).

- **Part three**: `lit:footnote-home` (cancelable, `{ id, book, chapter }`)
  is the hook the Footnotes sheet and the tablet's panel answer where the
  Notebook panel doesn't run; `desk/first-stage.js` holds it until Study is
  up. The phone's verse sheet takes its names from `verse-actions.mjs`. On
  /mark-1/ in OpenDyslexic at Extra large at 320, two older overflows: the
  letter after “10 Straightaway,” runs to 326 (`vglue` holds no break), and
  Go deeper's `1fr` track widens to “Acknowledgment,” (343), widening the
  page and the phone bar with it. The phone bar sits over the footnote
  sheet's foot at 320.
- **Checkpoint A's fixes** (built, dce4228c): the undo bar centered on
  the window, not the text, while the Notebook was closed (Q147); a step
  on the text's line could say the same count twice, so each step lands
  on whole characters; `firstPaint`'s `char` is required. Not a fault,
  found while checking: a drag that starts on the first pixel or two of a
  verse's first word selects nothing, since the number's 24px target
  reaches over its no-break space into the word, so the press lands in the
  number, and Chrome won't carry a selection out of the number's inline
  block. The live site has the same zone (0.8px into John 3:16's “You”
  against this build's 1.5px); see Q140.
- **Chapters read on into** (built, dce4228c): `change-notice.js`'s text
  reader missed their pins (now `chapterFootnoteList`), and “Show in the
  text” reached only the page's own chapter (WB-14). It now lights a
  chapter read on into's verses and leaves the address alone, and sends
  `lit:verse-range` with their reference, so `chapter-tools.js` shows
  them the clear chip a link to a verse gets (one chip at a time;
  pressing it leaves the address, which never named them).
- **Names left for their phases**: Pin keeps `.desk-pin` and its
  hand-drawn glyph until CT-19, and a footnote's × keeps `lit-panel__close`
  beside `kit-icon`; the × in `float-window.js`, `ref-preview.js`, and
  `term-lens.js` isn't the kit's; old words in code that is off or later: the
  glossary's “Copied ✓” and `glossary-selection.js`'s comments naming
  Chapter View (“Add to collection” without its ellipsis went with the
  collections page's code in 11e, aafe1a66); the
  desk-tour-collections test's stub uses the old names. `prose-actions.js`'s
  words and `read-marks.js` went in 9e (44096928; Q328).
- **The docs**: `src/scripts/desk/CLAUDE.md` is about 106 KB of its 114,688
  (`test/claude-docs.test.js`) since 9e trimmed its history (44096928).

### The three panes reopen Phase 5

BVJ's message of 2026-11-29 (`SITE-FEATHERBOA.md`, “Decided at Checkpoint A,”
“The Read page's three panes”) replaces the Notebook panel and the reader's
notes in the right margin with three panes on the Read page: the reader's
notes and bookmarks as icons on the left, the text in the middle, and what
was the Notebook panel on the right, with no close or minimize; footnotes
open over the left pane, or over the right pane where the window folds the
left to its icons. That reopens the rows about the Notebook panel (BS-12 to
BS-16, BS-25, BS-27, and BS-30 among them), the notes in the right margin
(RP-19, RP-20, RP-22, BS-15, MO-08), and the margin footnote (RP-10, RP-11,
RP-26, BS-17). Built in f74d6e3b (BP-24); each row's state says what became of
it. The tour's margin step draws a note's circle in the left pane there,
its card narrowed to that pane where the pane nearly holds it (from 260px),
and the help page says the three panes.

### Phase 8: what paper leaves

The paper is `src/styles/print.css` (its look) and `src/lib/print-head.mjs`
(the running head and footer's words, as `@page` rules: `printPageCss`,
`printPageCssFor`, `printLearnCss`). A chapter or an introduction gets its
rules from `PrintCredit.astro` as `<style id="print-page">`, which
read-on.js rewrites at `beforeprint` for the chapter in view; the glossary
and an article get theirs from Layout's `printHead`. Check paper only in
real PDFs (`src/scripts/CLAUDE.md`, "Printing and handouts"). Queue Q154
to Q160.

- **Phase 11**: a sheet's paper copy and slides take the same head, faces,
  and footer (OS-21, TY-10, TY-21): `printPageCss({ passage, address, name })`
  takes any head, and a sheet's page numbers already follow the rule.
  E222's rule in `src/scripts/desk/sheets/CLAUDE.md` is rewritten then.
- **Checkpoint A**: a print with notes was checked for its layout, head,
  and faces, but with no note seeded; seed one and print it. The handout
  (“Copy with footnotes”) is a copy, not a print, and is unchanged.

### Phase 9, part one: what the model leaves

Study's model (7ed9170a) is `src/lib/desk-study.mjs`, pure, with
`test/desk-study.test.js`; /desk's Scripture reads it since 9b (3a1569f6). Its rows (SD-15 to
SD-18, SD-20, SD-29 to SD-38, SD-58 to SD-63, SZ-22, ST-08, ST-24, ST-26,
ST-28, ST-33, ST-53, ST-65, ST-68, RP-41 to RP-43, CT-13) stay open until a
reader can see them, each checked when 9b to 9d draw it. Queue Q110 to Q117.

- **9b (Scripture's panes of tabs)**: read and write the key with
  `readState` and `writeState` (the same `lit-desk-layout`), then delete
  `desk-layout.mjs` and its test; `MAX_PANES` becomes 3 in
  `test/desk-copy-constants.test.js`. /desk already reads a Greek word's
  arrival (`&greek=16.7`) through `parseAddress` (a095c300): keep it. A tab
  keeps only the fields `checkTab` lists, so anything else a tab must
  keep (a Search tab's query) needs a line there. Which control a
  following tab shows, "Pin to this passage," the "Follow reading" switch,
  or both, is 9b's: the model holds one state (`pin`). A saved count wider
  than the window isn't forced down by the model: draw the largest count
  that fits, keeping the saved one. A LIT tab opened with no passage has
  none (`passageOf` is null): open it at the followed passage. Done in
  3a1569f6; what it leaves is the next section's.
- **9c (the frame)**: the room the panes share, with the sidebar open or
  folded, is the page's arithmetic, passed in as `available`;
  `parseAddress` takes the Study page's path as data (`studyPath`, "/desk"
  until the rename).
- **9d (the places)**: `/sheets` and `/collections` with no `?id=` name no
  place (`parseAddress` gives `list`), so what they open is 9d's; reading
  `location` into `parseAddress` and `arrive` is too. Done in 2b60bc6b for
  Study's own addresses (`?notebook`, `?sheet=`, `?collection=`, `?trash`);
  /notebook, /sheets, and /collections stay their pages until Phases 10
  and 11 (Q315).

### Phase 9b: what Scripture's panes leave

/desk's Scripture is panes of tabs (3a1569f6), its calls queued Q197 to Q213.

- **9b2 (the LIT tab and the Search tab)**: SD-39 and SD-42, done in e8b548d2
  (its calls are Q214 to Q239; Q214's one book undone, 380cc173). The LIT
  tab's passage bar stays under the row
  until 9c (Q199, Q216): the field, “Show ▾,” “Open on its page,” and the way
  back. A Greek result chooses its word in the Greek tab without bringing it
  forward where the two share a pane (Q201), and a Search tab keeps its
  question and chosen tab over a reload (Q211, Q226).
- **9c (the frame)**: “Panes 1 2 3” moves from the command row to the
  title row (SD-15); the sidebar (SD-44 to SD-46, SZ-22), the magnifier
  and “/” (SD-40, ST-52), dragging from the sidebar gone (ST-68), /study,
  the header and `command-row.js`, and two stale comments: desk.astro's
  (“one to four panes”) and title-menu.js's (kind-menu.js, Add pane).
- **9d (the places)**: built in 2b60bc6b and 52608fb7, its calls queued
  Q309 to Q320. The Sheets pane is a sheet's own pane again, and its “Take
  the Sheets tour” goes to /sheets (Q204, Q320); `setCollectionOpener`
  opens the collection's place; tab-mine.js's whole notebook (E119, E22)
  is the Notebook place's own pane. The stale words are fixed
  (insert-menu.js's comment was true: `button-menu.js` exists), and the
  Sheets doc's Search tab with them (Q228). Left for Phase 11:
  `collections/collection-pane.js`'s `way.undoLayout()` and its replaced
  and no-way notices, unused (Q319; the notices went at Checkpoint B,
  bd8ec1fa); for Phase 10, Notes' rows beside
  their list, if BVJ takes Q223's recommendation.
- **9e (help and words)**: done in 44096928, its calls queued Q321 to Q329:
  /study/help says what Study does now (Q271), the Layout window, Add
  pane, Reading, “Stay here,” and `/desk/?sheet-tour` gone from it;
  Study's labels and every “Study Desk” a reader sees but BVJ's words;
  the tab's title names the place (Q314); and Read View's
  code is gone (Q328). /privacy's `lit-desk-layout` line (Q213) goes with
  Q88's, in BVJ's words.
- **9f (the places' lists and About's rail)**: done in 96488cc3, its calls
  queued Q304 to Q308; the rail undone by Q305 (HD-48, cfcae088). The Collective's moving row has no `@container`
  twins after all (Q305): it lies inside its essay column, so the rail
  leaves its room as it is. The part in view on a narrow phone gets
  little room or none (Q306), and goes there since ce7457a1. The
  place's name in its button stands at 12.8px, the kit's 1px edge right
  of the plain name's 12; a correction would break the new stylesheets'
  scale, so it stays. For Phase 10, which works in Study's tests:
  `test/desk-study-beside-dom.test.js`'s last test failed once in the
  whole suite (its LIT tab at Matthew 2, the test before's place, saved
  after the reset under load) and passes alone.
- **Phase 13**: the tours are rewritten (Q204). Done (b71e93e1, b41f38f8):
  Study's tour in two parts, “What's in Study” and “Study's commands,” and
  the Sheets tour in Study's list place.
- **Checkpoint B**, what the build couldn't check: a tab dragged with a
  real mouse, × on hover, Extra large and OpenDyslexic in 280-pixel
  panes, a screen reader, Print…, the whole tour, a moving bookmark with
  two LIT tabs, the way back after a jump, and Q201's flows; for 9f, the
  place's list and the rail with a screen reader, and the list on a real
  phone's touch.

### Phase 10: what the Notebook place leaves

- **Phase 11, the collections' and sheets' lists (NB-11).** `record-rows.js`
  still draws Edit, Labels…, Collections…, and Delete for a host that asks,
  but since the notebook page went none does: a collection's list clears
  them, and the Trash draws Restore alone. When those lists choose rows,
  then act (`desk-choose.mjs`), the buttons and `onCollections` can go,
  with the two tests in `test/desk-collections-rows.test.js` that draw them.
  Done (ac454024): both went with NB-11, and that test file now holds a
  row with no buttons of its own but the Trash's Restore.
- **A label that waits** (`test/featherboa-labels.test.js`, `LATER`):
  `SELECTION_NOTES_TITLE`, “My Notes” over a selection's printed notes, is
  Phase 11's with the rest of `desk-print-part.mjs`. Done (cb81ec46):
  “Notes.”
- **Sync, when it next changes.** `src/scripts/desk/sync/status-line.js`'s
  header and `sync/CLAUDE.md` still name /notebook and the Notebook's
  Settings tab among the status line's slots; both went (Phases 5 and 10).
  Sync was off limits to this build, so they wait for its next change.
- **Notes' `start: "everything"`** has had no caller but a test since the
  Notebook stopped being Notes on “Everything” (ST-74), though the scope
  stays the reader's choice; drop the option when the tab next changes.

### Phase 11a: what the sheet's page leaves

- **11b, the formatting bar's commands.** They run through
  `document.execCommand` (`sheet-text.js`'s `exec`), which sends no
  `beforeinput`, so nothing holds the part they act on. A part typed in
  stays held while focus is inside it, and its toolbar is inside it today;
  a bar outside the part lets it go, so a command would run over words a
  break splits, and the browser's undo of it would find them joined away
  by the next hold. The bar should hold the part (`hold` in
  `sheet-page-layout.js`) before it acts and while it is in use. Done
  (21549eef): the bar is still inside the part's editor, floating over the
  part only on screen, so focus in it keeps the part held, and every
  command sends `desk:rich-command` first, which holds the part before it
  acts.
- **A part's first words that come with no key** (dictation, the emoji
  panel: an input method's commit, whose `beforeinput` follows no keydown)
  can leave the caret one character short of their end. Chrome places the
  caret after a commit by counting the rendered characters before it,
  counted before `beforeinput`, and the hold made in that event takes the
  part's breaks out, which draws again the space that ended page 1's last
  line before a break. So a caret just after that space (a click past the
  line's end can put it there) comes out one short. Found in the Browser
  pane with `Input.insertText`; a key press is right, and so is a caret
  anywhere else. Holding after the commit instead would cost the commit's
  undo, since the words it went into would be joined away. Still open:
  11b moved the bar and left how the editor takes its input as it was. An
  editor that takes its input in hand can put the caret at the commit's
  end itself. Done (814f12cd), without taking the input in hand: where a
  commit's hold took breaks out, its `beforeinput` notes the point its
  words go in as a live range, and its `input`, which Chrome sends once
  its own caret is placed, puts the caret after the words, only where they
  are there and it isn't (`noteCommit`, `placeCommit` in
  `sheet-page-layout.js`). Only the caret moves, so the words and the
  browser's undo of them stay the browser's; a key, a composition (held at
  `compositionstart`), and a part already held note nothing. Checked on the
  built site in headless Chrome over CDP: with the rule stopped the caret
  came out one short, as found; with it, it lands after a commit, an emoji,
  several words, and a composition's, after and before the line's last
  space, mid-line, at page 2's top, and on its first line, Ctrl+Z takes a
  commit back exactly and Ctrl+Y puts it back once, and the breaks return
  when focus leaves. That check needed a break inside a part, which the
  page didn't draw until the next bullet's fix, so a style added for the
  run put the part's editor box in block flow.
- **A text part is never broken inside on the page** (found 2026-12-01,
  checking the bullet above). A part's editor box is `display: flex`
  (desk.css's `.desk-rich-editor`, since Audit 8), and the paginator enters
  block flow alone (`enterable`, `sheet-pages.js`), so on Study's page it
  moves a text part whole to the next page and never splits its words.
  Paper breaks the same part between lines (nothing keeps
  `.sheet-copy__text` whole), so where a text part crosses a page's foot
  the page's break and the paper's differ, and a part taller than a page's
  room runs on over page 1's foot, its number and footer, the gap between
  the sheets, and page 2's running head: seen in headless Chrome on a new
  sheet and on the same sheet opened again. The rules for breaks inside a
  part (the hold, the held part's white in `desk-sheet-page.css`, the
  caret kept at a page's top, the bullet above) wait on it. Done
  (bc1d4b17): on the page the editor box is in block flow
  (`desk-sheet-page.css`), as the paper's text is, its bar and link form
  lying over the part out of the flow, so a part breaks between its lines
  with three on either side. A part showing its prompt or a heading's hint
  keeps `break-inside: avoid` and moves whole, as before: both are drawn
  by `::after`, where the paginator reads no line, and swept a line at a
  time across a foot without that rule, the Bible study template's hint
  crossed it in 5 of 80 steps. Checked on the built site in headless
  Chrome over CDP: on Letter and A4 a sheet's pages begin and end on the
  same words as its printed PDF's, page by page, with a part crossing a
  foot and one of 800 words breaking across two; no character lies
  outside a page's text area; a paragraph with fewer than three lines left
  moves whole; nothing saved carries a spacer; typing, a commit with no
  key, an emoji, a composition, Ctrl+Z and Ctrl+Y work across a break
  (the bullet above's slip comes back with its rule stopped); and the
  template sheet as it opens, the bar over each of its ten editors (the
  question parts' two each included), and the link form are drawn where
  the flex column drew them, to the pixel. Not checked: the page scaled
  beside a pane, whose zoom path is unchanged.
  `test/desk-sheet-pages.test.js` loads the stylesheets' own rules.
- **11d, a sheet's running head and footer (OS-21).** A sheet's paper
  prints its page numbers by the Sheets' rule (`pageRule` in
  `desk-sheet-copy.mjs`) and its foot once at the end (`sheetFoot`), but
  not the running head and footer a chapter's paper carries
  (`printPageCss` in `print-head.mjs`; “Phase 8: what paper leaves”). What
  a sheet's head reads (its title, or its passages, beside “Liberation and
  Inclusion Translation”) goes to the queue. Study's page then draws them
  in its margins, as it draws the numbers (`sheet-pages.js`). They are
  margin boxes, so Q345's checked breaks hold; print the James 2 check
  again after (the four PDFs Q345 names). Done (298e6ebc): the head is the
  sheet's name alone and the footer the credit line (Q362); Study's page
  draws them, and the four PDFs, printed again from Study's row, break
  where Study's page does.

### Phase 11c: what the sheet's row leaves

- **11d, what Study's page doesn't yet show of the paper.** Show QR codes
  and Add answer key change only what leaves the page (Print…, Copy, Save
  as, the slides): the page draws no code and no answer key's page, and
  while the key is on, its note says the key prints last. The “what prints”
  notice (`copyLeaks`, SH-35), which /sheets draws above its copy, isn't
  drawn in Study. 11d draws the three on the page, as it draws the running
  head (“Phase 11a: what the sheet's page leaves”). Done (c0e79082): each
  passage's code under its reference, the answer key as the participant's
  copy's last page, and the notice above the page (Q360).
- **11d, Import.** More's Import (SH-25) waits for 11d, which brings
  /sheets' “Import a sheet file” into Study and opens what it makes as a
  place. Done (c0e79082; Q359).
- **11d, the way to the list.** Settled (f8017c62, Q351): the list is a
  place of Study, `/study/?sheets`, which the sidebar's “All sheets,” the
  line's “Sheets ▾,” and the header's “Sheets” open. A sheet's pane
  showed the list when its sheet was deleted, keeping its address (Q352);
  since ea0d3ed5 the place becomes the list, address and all. The list's
  “Take the Sheets tour” goes to /sheets until Phase 13 (Q353). Since 13c
  (b41f38f8) it starts the tour in the list's place.
- **11d, /sheets' editor.** Its header (“‹ All sheets,” Save as template,
  Preview), its size row, and its `from=desk` go when 11d retires it
  (SH-06, ST-14). Its Save as reads the copy on screen (`readCopy`), where
  Study's renders a fresh one (`renderCopy`): the files hold the same
  words, and an RTF's runs split differently. One path remains after 11d.
  Moved to Phase 13: the Sheets tour still runs in /sheets' editor
  (Q353), so it goes when SH-40 rewrites the tour for Study, and with it
  `sheet-page.js`'s versions view and the computer's half of its
  `sharedBanner` (“Import into my notebook” on /sheets), which nothing has
  reached since a shared link opens in Study (04ed2db4); the phone's half
  stays for 11f's viewer. Done in 13c (b41f38f8).
- **The paper's rules kept off a sheet's page.**
  `test/desk-sheet-copy-style.test.js` finds the paper's classes Study's
  page draws (a passage's notes, the key terms, the foot, the blanks, the
  page numbers and gaps) and holds each `sheet-copy.css` rule that could
  reach one to `:where(:not(.desk-sheet__page *))`. Six such rules had
  reached /sheets' editor page from `sheets-page.css` before the split,
  with nothing to see (that page sets the same parts itself, the paginator
  never reads the `break-before: avoid` among them, and the two blank lines
  they touched are empty and 0px wide), so that page now computes as
  Study's does.
- **The typed “+”** before the Add row's words, the gap's “+ Add,” a
  collection's “+ Heading” (11e), and the Greek builder's “+ Another word”
  (Phase 12) wait on Q347 together.
- **The stylesheets' tokens.** `sheet-copy.css`, `sheet-present.css`, and
  `pages/sheets-page.css` stay on the sizes, spacing, and shapes tests'
  LATER, and `sheet-present.css` on the kit test's (present mode's
  `.present-btn`), until Phase 11 redraws them. Done in 11g (eae8e176):
  the paper and present mode are on the tokens but for what keeps its own
  measure (the paper's points, `onPaper`; the room's screens, `onSlide`),
  `desk-sheet-view.css` left the shapes test's LATER, and the tests read a
  rule without the paper's guard (`unguarded`), whose `.desk-` had passed
  it off as Study's. `pages/sheets-page.css` stays on three of them until
  Phase 13 takes the Sheets tour into Study (SH-40). Study's own rules that
  no phase redrew wait for the pass after Phase 13 (Q374). Done:
  `sheets-page.css` left them in 13c (b41f38f8), and Study's own came onto
  the tokens in 13e (434920c7), but for the sync's stylesheet (Q135).

### Phase 11e: what the lists leave

- **SH-40, the Sheets tour's list step.** The tour runs on /sheets, whose
  list keeps a card for each sheet, with its own Duplicate and Delete, so the
  step's words (`desk-first-use.mjs`) still name them. When SH-40 brings
  the tour into Study, that step shows NB-11's way instead: a press opens,
  Ctrl chooses, and the head row's commands act on the rows chosen.
- **The Notebook's own choosing.** `notebook-list.js` keeps its copy of
  the press and the keys, where `choose-rows.js` serves the tabs beside a
  sheet and the lists of sheets and collections; the two share
  `desk-choose.mjs`'s rules, `focusAfter` among them since ac454024.
  Moving the Notebook onto `chooseRows` (its plain click, which also moves
  the LIT tab beside, would be its `plain`) changes nothing a reader sees,
  so it waits for a pass that touches that list.
- **Where Undo puts rows back.** The lists of sheets and collections run
  newest change first, and an undo restamps what it puts back
  (`src/scripts/desk/CLAUDE.md`, rule 11), so rows deleted together and
  brought back by Undo return at the top, in the order the undo wrote
  them. Accepted: each row's “changed” says why.

### Phase 11f: what the phone's viewer leaves

- **Where its rules live (SH-46).** The record puts “every Featherboa rule
  it needs” in `desk-sheet-view.css`, with its faces, because the viewer
  never loads `desk.css`. Built as the rule it restates means it
  (`src/scripts/desk/sheets/CLAUDE.md`, rule 21, from Audit 8's LG8-10):
  what the viewer borrows from Study goes there (the tints, `.desk-rich`,
  and Literata until SH-50), and its own page's rules stay /sheets'
  (`pages/sheets-page.css`, under `.sheets-page--phone`), where the phone's
  rules always were. Every visitor to /sheets loads that file, and Study's
  pages don't; they load `desk-sheet-view.css` too (`boot.js`), so the
  phone's page rules there would ride along on every one of them.
- **“What to share” before the buttons.** The phone's scope row, “Share”
  until 11f, takes the words of the Share dialog on a computer
  (`sheet-share-dialog.js`) and stays above the buttons it governs: the
  setting, then the act, with the buttons parting it from the copy tabs,
  which name the same two copies (Q372).
- **A tablet held wide** shows the reflowed page at the column's width
  (745px at 1180, under a Letter page's 816), not pages: /sheets lays its
  copy out as pages on a computer only (`layOutPages` in `sheet-page.js`).
  The three buttons share the column's width there as on a phone, layout
  A's row, so each is about 420px wide at 1180. Accepted: a tablet gets the
  phone's viewer (SM-07).

### Phase 13: what first visit and the tours leave

- **Phase 14**: done (9a2057bc). The help page's lede says Study is open
  to everyone as a beta, every reader of the stamp says where Study runs
  (`src/scripts/desk/CLAUDE.md`, "The opening"), and the desk file is
  106,399 bytes, over 8 KB under its 114,688-byte limit again.
- **Steps SK4 and SK5**: both are on `main` and merged here (d821cdfb,
  ab5b0301), so AC-08, AC-11, and AC-20 are built and AC-09's draft is
  replaced. Q382's list was compared with what SK5 wrote and put to BVJ
  on 2026-12-15; the answers are under Q382.
- **The sync's words** (AC-13 to AC-15, AC-17, NX-15) are the session on
  the sync's (Q135): Phase 13 changed no sync code or notice, and
  `desk-sync.css` stays on the token tests' `LATER`.
- **Checkpoint B's dead code**: `tourOffer`, `withOffered`,
  `withLater`, and `localDay` (`desk-first-use.mjs`), which only the
  tours' offers used (13b, 13c); `checkSummary` (`desk-sheet-check.mjs`);
  `sheet-pane.js`'s `desk:sheet-new` listener, which nothing sends
  (check the command row first); `sheet-editor.js`'s header lines on “My
  sheets” and `showList`; and the Pins on the Read page's own footnote
  list (`footnote-pills.js`, `desk-footnote-pills.mjs`, `pins.js`'s
  `markList` and `markReadOn`, `desk.css`'s `.footnotes > li.desk-fn`
  pill rules, and Layout.astro's `FIRST_PAINT.keepLeft`): wherever Study
  runs that list is off the screen (WB-18 from 1100px, and Study never
  runs under it), and Study's LIT tab draws no list. Check paper before
  removing them. **Done at Checkpoint B** (33f96abe), save the Read page
  list's Pins: Study runs on a computer under 1100px too, where that list
  is on the screen with a Pin under each note (31 on John 3, checked
  headless), so “Study never runs under it” was wrong and they stay. **Not the Footnotes tab's Pins** (`footnotes-view.js`)
  or the footnote popover's: the Notebook panel's Footnotes tab draws a
  Pin under every note, on the page's own chapter and on each one it reads
  on into, checked headless at 1440 (31 on John 3, 22 on John 4, pressing
  one pins its note). BVJ, 2026-11-30: “The footnotes should have pin
  pills in the footnotes tab in the margin on the read page too.”
- **Checkpoint B, BDR's notes** (BVJ passed them on, 2026-11-29): each
  built as Claude's try for BVJ to judge (Q395 to Q401): Home's panels in
  a suite of their own (CO-08, FR-13; none since BVJ's Q395, 9ee73730) and an arrow after a link
  that stands alone there, 1b14c08c (on every page since Q396, 4bb899a0); the apps' marks in the footer (NX-11),
  37a7d073; the Display tray's groups, its choices filled and checked,
  Size's green dot, and “Typeface” (DI-01, DI-02, KT-12), 0bccfadc, with
  Q105 and Q106's leftovers (RP-38). A choice's look site-wide (BDR:
  “also site-wide”) is Q398's answer (CT-28, 4bb899a0).
- **Checkpoint B, the final audit** (2026-12-01): Study's built pages read
  against the record, section by section: 9 differences, 31 points it
  couldn't tell, and 110 matches. Built: Notes lists the chapter with
  nothing to narrow it (ST-69), 77152b88; the panel's stage badge gone
  (SU-10, SU-11, NX-24), 0abddbcb; no capitals set by a stylesheet and no
  slanted footnote letters (CT-02, RP-06), 8b049828; arrows and a grip
  where ↑ ↓ ⠿ stood (CT-17 to CT-19), f60dc3af; labels without articles
  (CT-05), 0b1f00d1; a shared sheet with no prompts to type, a387d631.
  The rest is the queue's Q402 to Q409, with notes on Q216 and Q217.
- **After Checkpoint B, BDR's notes from the preview** (2026-12-01; E234 to
  E240, from BDR's pull request #766, on `main` since 44177f11): three built
  as Claude's tries for BVJ to judge, 5c3653c3: a footnote's card headed as
  the apps head one (RP-11, FR-09; Q410), Study's Pin at the right of its
  header (BS-18, RP-16; Q411), and a pinned footnote said once in Notes
  (BS-18, ST-69; Q412). Four went to BVJ, who answered them the same day,
  all built: a bookmark's name removed and its labels and their collections
  set in its window (Q413; 2b735f4a, 80a4e5df), the Notebook's sort and
  Notes' menus (Q414; NB-06, ST-69; 1b671696), collection rules by a
  highlight's color and a note's marker, set from a row too (Q415;
  4b23c299), and “Notebook” capitalized everywhere (Q416; CT-06; 14f1bb1b).
  BDR on Checkpoint B's tries (Q395, Q398 to Q400): “The color blocks look
  much better. Format menu is better, too.” Checking them found the
  first-mark reply answering a pin (NX-21), fixed in fd3c84d8.
- **BDR's notes on Home and after** (E241 to E255, BDR's pull request #768)
  came with BVJ's answers and are built: E241 to E243 in Home's opening
  (FR-20), E244 (FR-04), E245 (FR-09), E246 (SU-14), E247 to E251 (FR-10,
  FR-11, FR-13, FR-14), and E254 and E255 (NB-35 to NB-37, KT-16). E252's
  question, “How would a reader find it?,” is in the plan's “Every phase,”
  and its pass over the build is Q436 to Q443. E253 (/apps' “No account.”)
  is BDR's. BVJ approved as a group what BDR changes in the queue's sections
  C and D, tentatively: a look is still asked for, naming the category.
- **What the second run after Checkpoint B leaves**: Q441, as built unless BVJ
  says otherwise (Q198 and Q291, the last two open, were answered on
  2026-12-02); BDR's Q275, Q277, Q280, and Q281; the launch list, which is
  `STUDY-DESK.md`'s Phase 6 whole; and the testers' two checklists, which
  are written before the launch, the testers on the branch's preview
  (BVJ, 2026-12-02). “Study in Sunshine” is scrapped (BVJ, 2026-12-02; E256).
- **Checkpoint B, what Phase 13 couldn't check**: signing in with Apple or
  Google (both off), a synced browser's status line in the three feet,
  the sheets' drags on a real phone (checked with emulated touch and in
  happy-dom), and the account page's signed-in basics on a phone.

### Where the record is unclear

Found while writing and checking this ledger. Each is settled when its phase
is built: by the record if a closer reading settles it, otherwise by the
run's best reading, entered in the plan's queue with what was done.

- **Phase 2, the kit.** The sixteen named icons lack "forward" (one of the
  five allowed to stand alone), a ▾ chevron, and the Trash icon the folded
  sidebar needs, and "Layout" loses its use once the Layout window goes.
  "Controls" says typed glyphs (× ‹ › ▾) stop standing in for icons, while
  the record writes ‹ › ▾ × → ↓ in labels throughout: which become icons,
  and whether → and ↓ stay typed. How an unavailable control gives its
  reason (a line beside it, or a description it points to), and its words
  beyond the Greek and the Notebook's dimmed commands. Labels that break the
  record's own rules: "From my notes…", "Import into my Notebook," and
  "Follows my account" use "my"; "Add to a sheet…", "Add a note on verse
  1," and "Empty the trash now" use articles (the last is also a second name
  for "Empty trash…"); the labels test needs an exceptions list or BVJ's
  words.
- **Phase 3, the bars.** How far a scroll hides the phone's bars: the
  record says they return on any scroll up; the notes above keep 2.0's
  rule. Where a news dot or a "New" mark shows on a phone, whose menu is a
  bottom sheet. Both read by the run in 782271a5: queue Q36 and Q44.
- **Phase 4, the Read page.** The place line's order: "Search · ‹ › ·
  Notebook" ("Finding a passage") against the plan's "‹ ›, Search,
  Notebook." The picker's size beyond showing all 27 books unscrolled
  (FP-08 checks at 1100 by 700). Whether "jn 3 16," with no colon, resolves
  through `resolveMistypedPath`. The reader's notes' pale sunshine tint and
  sunshine bar have no values, and the progress line no thickness. The
  first three read by the run in 246ab483: the record's order (FP-28); a
  50rem panel, 60rem in OpenDyslexic, 492px tall (queue Q58 and Q75); and
  “jn 3 16” through the search box's jump before the guesser (FP-04).
- **Phase 5, beside scripture.** The width of the panel that slides over the
  right edge on a tablet (footnotes, Go deeper).
- **Phase 7, the front door.** The front page's "Three panels" names four
  things (the apps, the podcast, "Ways to read," and Study). /read's
  "Latest text changes" "stays on Home" while the front page keeps one quiet
  "Latest change" line: one element or two. What a phone shows of John
  1:1 to 5 beside the buttons, and whether its margin note shows there.
  Answered by the build (9c94eefe): three panels, four with the preview;
  one element, the quiet line as today; and on a phone John 1:1 to 5
  after the buttons (BP-16), its note under the text.
- **Phase 8, off the screen.** The verse image was built ahead
  (60952c32), its readable floor, which has no number, kept as today's
  code (OS-20); Phase 8 is printing and the handouts.
- **Phase 9, Study's frame.** Study's header menu: "The header" lists
  Scripture, Notebook, Sheets, and Collections, "Names" three of them, and
  Trash is in neither. How "Sheets ▾" in the Study line behaves in the
  Notebook's and a collection's places. Where the "Follow reading" switch
  sits beside "Pin to this passage" in a following tab's More. Whether Search
  opened from the Trash, which has no pane beside it, moves the reader into
  Scripture's place. Whether the sidebar foot's status line (AC-16, needed
  by SD-45) is built here or in Phase 13. The model (7ed9170a) reads two:
  the switch and the pin are one state, the controls 9b's; and Search from
  the Trash opens in Scripture, as “The places” says. The status line:
  since 9c (426417d0) the sidebar's foot is the Notebook panel's foot line,
  with the slot the sync's status line fills (AC-16).
- **Phase 10, the Notebook place.** Where Print… sits once it moves there.
  Settled (664b4526): in More at the pane row's end, whatever is chosen (Q335).
- **Phase 11, Sheets.** The leader's paper label: E95's paper said "Leader
  copy"; the record says the paper "keeps the other half" but quotes
  "Leader's copy." Settled (cb81ec46): "Leader's copy," as quoted (SH-22).
- **Phase 12, the Greek.** Whether "stays hidden" outside glossary words
  hides the card's whole "In the LIT here" row, footnote letters included,
  or only "rendered here as." Built (6f690440): only "rendered here as," so the
  row hides when it holds nothing; queued for BVJ as Q376. The letters are gone
  since (BVJ, 2026-12-02; Q454), so the whole row hides.
- **Phase 13, accounts.** The account page's end-to-end encryption switch is
  step SK4's work: build it, or only style it once SK4 is on `main`.
  Settled in 13d (51a00fd7): neither, since SK4 isn't on `main`; the step
  that adds the switch draws it with the kit, and AC-20 waits for it.
  **Since** (d821cdfb): SK4 is on `main` and merged, its switch drawn with
  the kit (AC-20).

## Where it starts (WS)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| WS-01 | Featherboa replaces Site 2.0; where the two disagree, `SITE-FEATHERBOA.md` wins | 0 | `SITE-2.0.md` opens with a line saying Featherboa replaced it | built (63d07ac0) |
| WS-02 | Site 2.0's decisions don't carry over by themselves: a 2.0 choice holds only once a section of the record says so | all (0) | Checkpoint audits find no 2.0 pattern built without a row here | built (63d07ac0); held every phase |
| WS-03 | Site 2.0's code stays on `main` behind `data-restyle` until Featherboa decides what becomes of it | 0 | None; settled by BP-02 | superseded → BP-02 |
| WS-04 | BVJ makes every call; “Landing it”'s split of the calls between BVJ and BDR is not taken | all (0) | Every judgment call the run makes is a queue entry for BVJ | built (cf1cf82d, the queue); held every phase |
| WS-05 | The front page comes last: Design Directions' questions are taken one at a time, each answer gets a section, and the front page is answered and built last (BVJ, 2026-11-26) | 7 | Home is built after every other page's phase, in Phase 7's last step | built (9c94eefe): Home was the last page built |

## Type (TY)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| TY-01 | The rule: “A reading face on a site should be sans-serif. Serif fonts are for headings and titles, heros, etc. only.” | all (1) | `test/featherboa-fonts.test.js`: no serif family on any reading-text rule | built (c1bb5383); held by the fonts test |
| TY-02 | The rule covers everything read at length: scripture, footnotes, introductions, articles, the glossary, the reader's notes, and the Greek, on screen and on paper | 1, 8 | Computed font-family of each kind at 1440, and the fonts in a printed PDF | built on screen (c1bb5383); on paper (4c6c2447): `pdffonts` on PDFs of John 1, John's introduction, an article, and the glossary lists Fraunces and Source Sans 3 alone |
| TY-03 | Literata is out as the reading face, since it is a serif | 1 | `test/featherboa-fonts.test.js`: Literata only in a sheet's Style set and the viewer (SH-16) | built (c1bb5383); since SH-50 (47b4b695) Literata is nowhere, and the same test holds it |
| TY-04 | Headings, titles, heroes, and the chapter numeral: Fraunces, the variable font, with its softness (`SOFT`) and wonk (`WONK`) axes | 1 | The served Fraunces files list `SOFT` and `WONK`; h1 to h3 compute to Fraunces | built (c1bb5383); its file is cut with fonttools after OP-01 (Q8, BVJ's yes) |
| TY-05 | Reading text: Source Sans 3, in place of Inter | 1 | Scripture, articles, and footnotes compute to Source Sans 3 at 1440 and 390 | built (c1bb5383); Latin Extended too (Q9) |
| TY-06 | Controls (buttons, labels, menus, a panel's own words): Atkinson Hyperlegible Next, in place of Inter | 1, 2 | Buttons, tabs, and menu rows compute to Atkinson Hyperlegible Next | built (c1bb5383, 7216b1ef) |
| TY-07 | Greek in sans text, and the Greek tab's SBLGNT: Source Sans 3's own polytonic Greek | 1, 12 | John 1:1's Greek in a footnote and in the Greek tab draws in Source Sans 3 | built (c1bb5383); the Greek tab checked in Phase 12 (6f690440): John 1's Greek there draws in Source Sans 3 (Chrome's platform fonts) |
| TY-08 | Hebrew in sans text: Noto Sans Hebrew, as today | 1 | Kept: a footnote with Hebrew still draws it in Noto Sans Hebrew | built (c1bb5383, kept) |
| TY-09 | Greek and Hebrew in Fraunces: Cardo, as today | 1 | Kept: Greek inside a Fraunces heading draws in Cardo | built (c1bb5383, kept) |
| TY-10 | Paper (a printed chapter or introduction, handouts, a sheet's paper copy, its slides) and the verse image: the same as the screen, Fraunces headings and Source Sans 3 text (a Read View book's print goes with Read View, WB-44) | 8, 11 | PDFs of a chapter, an intro, and a sheet; the slides; the verse image's fonts | printing and the handouts built (4c6c2447), the verse image (60952c32): PDFs of John 1 and John's introduction in Fraunces headings and Source Sans 3 text; a sheet's paper copy, Copy, saved files, and slides take the screen's faces (571192f0), and the PDFs of a sheet's two copies, printed from /sheets (330e4d72) and from Study (298e6ebc), embed Fraunces and Source Sans 3 alone |
| TY-11 | A sheet's serif, a leader's choice for a handout's words: Literata, in place of Crimson Text | 11 | Style's serif draws Literata in the editor, the PDF, and the phone's viewer | superseded → SH-50: built (571192f0), declared in `desk-sheet-view.css` alone, so the editor, the paper, and a phone's shared sheet drew a stored “Serif” in it, and the colophon credited it (Q342); Literata left with the serif, and the colophon names it no more (47b4b695) |
| TY-12 | Source Sans 3 is set larger than Inter (about 20.2px matches Inter's 18px), so the change is never the family name alone | 1 | Measure x-heights of the refit sizes against Inter's at the old sizes | built (c1bb5383); Q11 |
| TY-13 | `--ch` is per face, so Source Sans 3 gets its own, and the reading measure is checked again in it | 1 | `test/featherboa-css-rules.test.js` (`--ch`, never `ch`); count characters a line per face and size | built (c1bb5383) |
| TY-14 | Fraunces loads as its variable font (`@fontsource-variable`), in place of the static 400 and 500 | 1 | `global.css` loads the variable files only; the package's axes checked | built (c1bb5383); a cut file after OP-01 (Q8, BVJ's yes) |
| TY-15 | Fraunces's settings wait for the first heading drawn in it; the specimen used softness 50 with wonk on for headings, softness 100 for the numeral (the start settled by BP-13) | 1 | Computed `font-variation-settings` on a heading and on the paper's numeral | built (c1bb5383) at BP-13's start; OP-01; BVJ's picks from the mock are built (61d38d6e; Q168): wonk off except on page titles and Home's claim and question; Home's name has it too since BVJ's pick of 2026-12-02 (Q241; `--fraunces-name`, 2f263ac7) |
| TY-16 | Fraunces's italic gets one large line on a front-door page, never more, and never in reading or Study (DA-01) | 7 | Italic Fraunces appears only on Home, About, and the 404 page, once each | built (bae1d1cb, 9c94eefe): Home's one italic line is the letter's first (`test/home-front.test.js`); BVJ, 2026-12-01: the line is the page's one flourish, “more than just italics,” so Home's “for” (fc6ee034) and “also” (9ee73730) in italics are emphasis and don't count |
| TY-17 | “Keep Atkinson”: controls stay Atkinson Hyperlegible Next, so two sans families stand side by side | 2 | No control computes to Source Sans 3 | built (7216b1ef, f47df065) |
| TY-18 | The Greek moves to Source Sans 3's own in both places, replacing the C27 plan's Greek from Inter | 1, 12 | No Greek glyph draws in Inter or Crimson Text | built (c1bb5383); checked in the Greek tab in Phase 12 (6f690440), where no Greek draws in Inter or Crimson Text, and the Greek in search's rows lost its size bump, being the words' own face |
| TY-19 | Atkinson and OpenDyslexic, which have no Greek, borrow Source Sans 3's | 1 | Greek in a footnote with Atkinson and with OpenDyslexic chosen draws in Source Sans 3 | built (c1bb5383) |
| TY-20 | Cardo stays for the SBLGNT's text-critical signs (⸀ and its kin), from its patch, unless Source Sans 3 has them (OP-03) | 12 | A verse with ⸀ in the Greek tab draws the sign, no missing glyph | built (c1bb5383), checked in Phase 12 (6f690440): no Fontsource subset of Source Sans 3 carries U+2E00 to 2E05, so Cardo's six signs are registered under its family name (`greek-hebrew-fonts.css`); John 1:15's ⸂ draws in that face, with no missing glyph (OP-03) |
| TY-21 | Paper follows the screen, knowingly reversing E222 (the Sheets' paper “shouldn't use Fraunces at all”) | 8, 11 | A sheet's PDF titles in Fraunces; the E222 rule in `src/scripts/desk/sheets/CLAUDE.md` rewritten | built: Phase 8's part (4c6c2447), print following the screen; the Sheets' paper with Phase 11 (571192f0), E222's rule in `src/scripts/desk/sheets/CLAUDE.md` rewritten in the same commit; a sheet's PDF titles are in Fraunces, printed from /sheets (330e4d72) and from Study (298e6ebc) |

## Color (CO)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| CO-01 | Green is ink, not paint: every color has one job, and color comes off everything that has none | all (1) | Checkpoint audits: no color outside the rows below | built (c1bb5383); held at the checkpoints |
| CO-02 | Paper `#FAFAF8`: the page | 1 | `test/featherboa-tokens.test.js` | built (c1bb5383) |
| CO-03 | Ink `#1D231C`: all text; grays are ink at 78% and 66%, never a separate gray | 1 | `test/featherboa-tokens.test.js`; grep the stylesheets for gray hex values | built (c1bb5383) |
| CO-04 | LIT Green `#209D50`: the mark (the emblem, the chapter numeral, “you are here,” one band on the front page); never behind small text | 1 | `test/featherboa-tokens.test.js`; no LIT Green behind words in the preview | built (c1bb5383); Home's green sections gone (9c94eefe) |
| CO-05 | Deep green `#0F6B33`: what can be pressed (links, and the one filled button on a view) | 1, 2 | `test/featherboa-tokens.test.js`; links compute to deep green | built (c1bb5383, 7216b1ef) |
| CO-06 | Sunshine `#FFD23F`: the reader's own; no longer a bar over titles | 1 | `test/featherboa-tokens.test.js` | built (c1bb5383) |
| CO-07 | Red `#B3261E`: deleting and errors, and bookmarks | 1 | `test/featherboa-tokens.test.js` | built (c1bb5383) |
| CO-08 | /apps' cobalt, red, and forest: the front page's feature panels only, never in reading or study | 7 | Grep: the three colors only in the home panels' rules and /apps | built (9c94eefe): the six values, by day and by night, only in `home.css`'s panels and /apps' own stylesheet; at Checkpoint B Home's panels take a suite of their own, teal, clay, and plum (BDR's note; Claude's try, Q395; 1b14c08c), so the three colors are /apps' alone; the clay a step darker, `#7F412B`, so “Listen now” holds 4.5:1 even pressed (8c2f91b5, Q283); since BVJ's answer to Q395 (2026-12-01, 9ee73730) Home's cards have no colors of their own, so the three, which stand for seasons, are /apps' alone by rule |
| CO-09 | Links stay green, in the deep green (“the dark green of the proposal”) | 1 | Links on an article and a glossary entry compute to deep green, day and night | built (c1bb5383) |
| CO-10 | No longer green: the full green sections on Home | 7 | Home at 1440 and 390 has no green section | built (9c94eefe): no green section at 1440 or 390 |
| CO-11 | No longer green: the round arrow buttons | 2, 4 | No round green arrow button on any page | built (f47df065, 246ab483): the round arrows are gone, the line's ‹ › plain icons; no `nav-button` left in `src` (tested) |
| CO-12 | No longer green: the accents sky and ocean (Site 2.0's), which leave with the home page's chat bubbles | 0, 7 | Grep: no sky or ocean value left | built (63d07ac0): no sky or ocean left |
| CO-13 | Unchanged: the four highlighter colors | 1 | Kept: the four highlights draw by day as on `main` | built (c1bb5383, kept) |
| CO-14 | Unchanged: the six note markers (the reader's own labels) | 1 | Kept: the six markers' colors match `main` | built (c1bb5383, kept); overtaken 2026-12-28 by E333: the Android app's icons and shades, and Lucide's `text-pen` for the plain note |
| CO-15 | The cream goes as a page color, with “Surfaces” | 1 | Grep: no `#E1DFD9` left | built (c1bb5383); the verse image's cream went with 60952c32 (Q22); the link-preview cards, which no decision names, keep theirs |
| CO-16 | Bookmarks stay red | 1 | Kept: a bookmark draws in red | built (c1bb5383, kept) |
| CO-17 | The note icons keep their own colors | 1 | Kept: note icons' colors match `main` | built (c1bb5383, kept) |
| CO-18 | Verse numbers and footnote letters are deep green, with no underline | 1, 4 | John 3 at 1440: both compute to deep green with `text-decoration: none` | built (c1bb5383) |
| CO-19 | What can be pressed is deep green, and nothing else is; the rule has no exception | all (1) | Checkpoint audits: no deep green on anything that can't be pressed | built (c1bb5383); green button fills wait for the kit (Phase 2); held at the checkpoints |

## Surfaces (SU)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| SU-01 | The page is the paper (`#FAFAF8`); the cream (`#E1DFD9`) and the sheet laid on it go | 1 | John 3 and Home at 1440: no sheet, no cream | built (c1bb5383) |
| SU-02 | Site 2.0's cream everywhere, scripture “on a sheet,” and the page frame with the Marks go | 0, 1 | Grep: no `data-restyle` rule and no page frame left | built (63d07ac0, c1bb5383) |
| SU-03 | Things are set apart by space first, a hairline second, and a tint third | all (1) | Checkpoint audits: no box where space or a hairline serves | built (c1bb5383): the green bands outside Home now the page or a tint; held at the checkpoints |
| SU-04 | Two corner radii: 6px on what is pressed, 10px on what floats | 1, 2 | `test/featherboa-shapes.test.js`: no radius but 6, 10, and a switch's round | built (c1bb5383, 7216b1ef); the shapes test holds it |
| SU-05 | One shadow, and it means “this floats over the page and will go away”: menus, popovers, and dialogs have it, nothing else | 1 | `test/featherboa-shapes.test.js`: one shadow token, used only by floating things | built (c1bb5383): `test/featherboa-shapes.test.js`; the desk's button kinds wait for Phase 2, the Sheets for Phase 11; at Checkpoint A the glossary's Back to top lost its shadow (ac755911), and Home's “Conversation” note keeps a margin footnote's (Q186); the card in view in Home's row of terms on a phone has it, lifted, BVJ's exception (Q488) |
| SU-06 | No ornament: the sunshine bar over titles goes | 1 | No title carries a bar | built (63d07ac0, c1bb5383): no title carries a bar |
| SU-07 | No ornament: the Marks go | 0, 1 | Grep: no Marks markup or rule | built (63d07ac0) |
| SU-08 | No ornament: the emblem watermark (Site 2.0's 404 and forms) goes | 0, 7 | The 404, Contact, and App support pages show no watermark | built (63d07ac0) |
| SU-09 | One exception: a sheet's page in its editor sits on a tinted desk | 11 | A sheet at 1440: a white page on a tinted desk | built (d8d96e1a): the desk, a tinted surface, holds the white page at the paper's size |
| SU-10 | The stage badge stays while Study is in a stage (“It's not a decoration. It's information.”) | 9 | The badge shows while `DESK_STAGE` is set | built (426417d0, 0abddbcb): the stage badge only at the sidebar's foot; the Read page's panel draws none since Checkpoint B (Q266) |
| SU-11 | The badge's place: once, at the foot of the Study sidebar (NX-24) | 9 | The badge appears only at the sidebar's foot | built (426417d0, 0abddbcb): the stage badge only at the sidebar's foot; the Read page's panel draws none since Checkpoint B (Q266) |
| SU-12 | The badge's word turns from “preview” to “beta” at the public opening (`STUDY-DESK.md`, "Launching") | 14 | `DESK_STAGE` reads “beta” at the launch | built (9a2057bc): `DESK_STAGE` reads “beta”: the badge at the foot of Study's sidebar, which screen readers hear as “Study is in Beta,” and “Send feedback on the beta” |
| SU-13 | Whether a beta stage is left if the opening and sync land on the same day (open in `STUDY-DESK.md`) | 14 | BVJ's answer at Checkpoint B | moved to Study Desk Phase 6 (Q5, BVJ 2026-11-28): the badge reads `DESK_STAGE` and draws nothing for an empty string (Phase 9's third part); live now, since the opening and the sync land on the same day (BVJ 2026-11-30). The opening (9a2057bc) sets “beta” (BP-32); an empty stage, for a merge timed for the sync's day, stays Q5's |
| SU-14 | What is cut off and scrolls fades where it is cut, only where the words are too long to fit and whole at the end; a row of tabs that scrolls sideways on a phone fades at its cut end (BDR's E246; BVJ, 2026-12-01: “Ensure that it's how things behave sitewide,” “Fade alone”) | all (14) | `test/scroll-fade.test.js`: every rule that makes a box scroll is in `scroll-fade.js`'s lists or the test's NO_FADE | built (e2e1c128); text fields, whole columns and panes, and wide things are as they were (Q419 to Q421) |
| SU-15 | What opens stays on the screen and off the header: every window, menu, panel, and dialog opens, grows, and is dragged between the header's foot and the window's, and scrolls inside itself past that (BVJ, 2026-12-02: “It shouldn't be able to move or expand itself off the screen. … They also shouldn't be able to cover the header.”) | all (14) | `test/window-room.test.js`; each window at a short height, after a label is added, and after a drag | built (37361f42), replacing 0c471141's rule that what the reader's own press adds grows in place; what “the header” is to each is Q430 |

## Sizes, space, and the measure (SZ)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| SZ-01 | Headline: Fraunces 300 to 800, 56 to 104 / 0.95; the front door only, one per screen | 1, 7 | `test/featherboa-tokens.test.js`; Home's first screen at 1440 and 390 | tokens built (c1bb5383); Home's claim built (9c94eefe), following the column's width on a phone (Q162); refit with Q162's opening (96b1a463): the claim 34 to 66px / 1.06 in Fraunces 300, the LIT's name larger than it |
| SZ-02 | Title: Fraunces 400, 48 to 62 / 1.0; the name of a book or a page | 1 | `test/featherboa-tokens.test.js`; an intro and /about at 1440 | tokens built (c1bb5383); checked at Checkpoint A: every title on the public pages at Title (ed02c887), held by `test/featherboa-sizes.test.js` |
| SZ-03 | Heading: Fraunces 500, 28 / 1.15; sections of an article, a sheet's title | 1 | `test/featherboa-tokens.test.js` | tokens built (c1bb5383); checked at Checkpoint A: sections' names at Heading, an introduction's with them (ed02c887, 2a713798; Q196) |
| SZ-04 | Subhead: Fraunces 500, 21 / 1.2; panel and pane titles | 1 | `test/featherboa-tokens.test.js` | tokens built (c1bb5383); panel and pane titles in Fraunces 500 now (the Notebook's again from part two, 2106840a; Q124), the size with Phases 2 and 9; a floating panel's name is Label (ed02c887; Q195) |
| SZ-05 | Scripture: Source Sans 3 400, refit from the proposal's 20 / 1.62; the reader's size M, with S, L, and XL still scaling it | 1 | x-height measured against the proposal; `test/display-scale.test.js` kept green | built (c1bb5383); Q11 |
| SZ-06 | Text: Source Sans 3 400, refit from the proposal's 17 / 1.6; articles, introductions, footnotes at full length, the reader's notes | 1 | x-height measured on an article at 1440 | built (c1bb5383); Q11 |
| SZ-07 | Margin: Source Sans 3 400, refit from the proposal's 15 / 1.5; notes beside a line, list rows in Study | 1 | x-height measured on a margin note | token built (c1bb5383); margin notes take it (626f38c7), and at Checkpoint A fine print too (ed02c887); Q11 |
| SZ-08 | Label: Atkinson Hyperlegible Next 600, 14.5 / 1.4; every button, tab, and menu row | 1, 2 | `test/featherboa-tokens.test.js` | token built (c1bb5383); the kit's classes apply it (7216b1ef); checked at Checkpoint A: every public size is one of the ten (ed02c887), held by `test/featherboa-sizes.test.js`, Study's own sheets with their phases (Q15) |
| SZ-09 | Small label: Atkinson Hyperlegible Next 600, 12.5 / 1.4; counts, dates, captions; nothing is smaller | 1 | `test/featherboa-tokens.test.js`; no computed size under 12.5px | token built (c1bb5383); the kit applies it (Phase 2); checked at Checkpoint A: nothing smaller on the public pages (ed02c887) |
| SZ-10 | Verse number: Atkinson Hyperlegible Next 600 at 0.56 of the text, growing and shrinking with it, in deep green with no underline | 1, 4 | The ratio measured at S and XL | built (c1bb5383) |
| SZ-11 | The three reading sizes are refit so Source Sans 3's small letters stand as tall as the proposal drew them, measured when built; their line heights are checked with them | 1 | The measured values written beside the tokens; John 1, the specimen, on the preview | built (c1bb5383): the values beside the tokens; Q11 |
| SZ-12 | One spacing scale: every gap, padding, and margin is 4, 8, 12, 16, 24, 32, 48, 64, or 96 | all (1) | `test/featherboa-spacing.test.js` over the new stylesheets | built (c1bb5383, 00df0212): from Checkpoint A every gap, padding, and margin in the site's stylesheets is a step, held by `test/featherboa-spacing.test.js`, but for Study's own and print, which their phases bring under it; the poetry and chiasm indents joined the scale at BVJ's yes (Q193, 71d46a0a); Study's panes, frame, sheet's page, paper, and present mode since (Phases 9 and 11), the Greek tab's own sheet, `desk-greek.css`, in Phase 12 (6f690440), and the rest of Study's own at the end of Phase 13 (434920c7, Q374), but for the sync's stylesheet, the session on the sync's (Q135) |
| SZ-13 | On a computer the reading page is a 220 quiet side, a 660 text column, and a 320 margin | 4 | Measure at 1440: 220, 660, 320 | built without the preview (9b7c10ed): 220, 660, 320 at 1440; in a real browser the outer space is even (113 and 112px); with the preview too (2106840a): the text 332.5 to 992.5 at 1440 with the Notebook expanded; under 1200 the quiet side gives way (c2c0b48f, Q138) |
| SZ-14 | The text column never gets wider; on a bigger screen only the outer space grows | 4 | The column measured at 1440 and 1920 | built (9b7c10ed): the column is 660 from 1100 to 1920; only the outer space grows |
| SZ-15 | The measure stays inside 45 to 75 characters (the 660 column's count measured again in Source Sans 3 through `--ch`); larger sizes shorten it | 1, 4 | Count characters a line on John 3 at each size and face | built (c1bb5383): `--reading-width` holds 45 to 75 `--char`; counted again in Phase 4 |
| SZ-16 | These widths are where every page starts, not a limit (“Keep dragging”): with Study on, the reader still drags the lines between the text, their notes' margin, and the Notebook (E189) | 4, 5 | Kept: `test/desk-e189-lines.test.js` green; drag each line at 1440 | kept in Phase 4 (96b343e1): each line still drags, with its menu and its own reset (`test/desk-e189-lines.test.js` green); the opening widths set (2106840a): the record's columns, and the first drag starts from them; the lines are the text's left edge and the Notebook's (Q143) |
| SZ-17 | The text column drags only within 45 to 75 characters a line | 4 | Drag to each end and count characters | built (96b343e1): 45 to 75 of the face's own characters (`test/desk-widths-range.test.js`); from part two (2106840a) exactly that in every face, and OpenDyslexic opens at its 45, wider than 660 (Q101, Q146); where the Notebook finds no room beside OpenDyslexic's 45 characters the column gives way toward 660 rather than the Notebook floating over the lines' ends (2b0f8e92; Q146) |
| SZ-18 | Phone, under 700: text full width with 24 at each side; notes and footnotes a sheet from the bottom; one row on top and a bar at the thumb | 3, 5 | The preview at 390 | built (626f38c7): 24 at each side from 360 to 699px on the Read page, the glossary, and an article, and on every page laid out on `--gutter` at every phone width, measured at 390 over 22 pages; under 360 those three keep 16 (4 in OpenDyslexic at Extra large) and 12 (Q179); footnotes a sheet from the bottom (0c4c37ec); the row and the bar (782271a5); /articles' list had taken its sides twice, 48 on a phone, and has 24 (f1a4a1bc) |
| SZ-19 | Tablet, 700 to 1099: text 660, centered; notes and footnotes a panel that slides over the right edge; the full header | 3, 5 | The preview at 820 | built (0c4c37ec): under 1100 without Study, Go deeper's panel slides over the right edge, the margin's 320 at the reading scale, and a single footnote keeps its popover (Q174); the text centered at 660 and the full header as before; checked at 820; a tablet's panel starts under the header, not at the window's top (37361f42; SU-15) |
| SZ-20 | Computer, 1100 and up: text 660; the 320 margin, beside the line; the full header and the place line | 4, 5 | The preview at 1100 and 1440 | built (2106840a, c2c0b48f): from an 1100px window the text is 660 (OpenDyslexic's 45 characters wider) and the margin 320 beside it, the quiet side giving way under a 1200px page, for every reader (Q138); a footnote opens in the margin from 1100, 280 wide there; the column keeps 38px on its left, so OpenDyslexic at Large and Extra large gives up some margin near 1100 (Q153); the glossary takes the same rule (a7f24ec5, Q92); an introduction and articles keep Phase 4's placement (Q152) |
| SZ-21 | Study, 1100 and up: two panes share what is left; the companion pane; “A 236 sidebar that never moves” | 9 | None; see SD-46 | superseded → SD-46 |
| SZ-22 | Study's row as changed with proposal 21: one to three panes of tabs, and a sidebar that folds | 9 | Covered by SD-15 and SD-46 | the panes built (3a1569f6); the sidebar with SD-46 (9c) |
| SZ-23 | Anything pressed is 36px tall with a mouse, 44 on touch, and 32 only inside the Study sidebar | 2, 9 | Measure controls at 1440 and 390, sidebar rows at 1440 | the kit's classes built (7216b1ef); the old names keep their size until their surface's redraw (Q15); the sidebar's rows 32px with a mouse, 44px by touch (426417d0) |
| SZ-24 | Old-style figures in running text, lining figures in the interface (counts and dates) | 1 | `font-variant-numeric` on text and on labels, once OP-04 is answered | waits for OP-01: BVJ said yes to a Source Sans 3 file with old-style figures, cut with Q8's (Q7); lining figures meanwhile |

## Controls (CT)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| CT-01 | Labels: verb, then thing (“Add note,” “Copy verse,” “Print sheet”) | all (2) | Checkpoint audits of every label | held from Phase 2 (f47df065) for the shared pieces; checked at Checkpoint A (Q181 to Q185) |
| CT-02 | Sentence case; capitals only for the names of places (the Notebook, Sheets, Collections) | all (2) | Checkpoint audits of every label | held from Phase 2 (f47df065) for the shared pieces; checked at Checkpoint A: the podcast's season names in sentence case (ed02c887); at Checkpoint B (8b049828) no stylesheet sets capitals (no `text-transform: uppercase`, no small caps), held by `test/featherboa-case-and-letters.test.js` |
| CT-03 | An ellipsis only when the command needs more from the reader before it acts (“Add to sheet…,” “Share…”) | all (2) | Checkpoint audits: every label with “…” asks for more | held from Phase 2 (f47df065) for the shared pieces; checked at Checkpoint A; the collections' list says “New collection…” in 11e (aafe1a66), and the lists' Delete…, which asks above the rows, carries its ellipsis where the Delete it replaced acted at once (ac454024) |
| CT-04 | One name per thing, and no “My”; inside Study everything is the reader's | all (2) | `test/featherboa-labels.test.js`: no reader-facing “My ” but the record's own exceptions | built for the shared pieces (7216b1ef, f47df065); each surface's phase takes its files off the test's LATER; at Checkpoint A one name for the front page, “Home” (Q182, ada80946), and “Get the app” on Home's panel (Q181, ada80946); the phone's banner keeps “Get app” until its 320 fit is settled (Q181, open again for Checkpoint B); Study's own in 9e (44096928): the Notebook search group, the change notice's “Your note,” and “Choose sheet” (Q324); the collections' in 11e (18c96c00): their list is “Collections,” and the order switch's third choice “Your order” (Q368), their four files off LATER, its names the apps' Notebook's since 2026-12-12 (E323: “Sort by” Custom, Book, Entry type, Newest); Phases 10 to 13 take the rest (Q329); “Get app” on the phone's banner settled (BVJ, 2026-12-01, Q181: “leave it 12 and ‘Get app’”) |
| CT-05 | No articles: “Add note,” not “Add a note” | all (2) | `test/featherboa-labels.test.js` | built for the shared pieces (7216b1ef, f47df065); each surface's phase takes its files off the test's LATER; checked at Checkpoint A: links that read as phrases (Q183); Study's in 9e (44096928): “Add note on this verse,” “Add note on this article,” “Choose sheet,” and “Start over,” with “Choose a result first.” kept as a sentence (Q324 to Q326); the undo bar's and /search's “Open sheet” in 11d (1bafe95a, Q355); the collections' in 11e (18c96c00): “Open collection,” “Add heading,” “Add passage,” “Remove rule,” and “Choose label”; the Greek tab's in 12 (6f690440): “Add note,” named “Add note on verse 1 with this word,” the selection menu's “Add note on verse 1” (GK-22 quotes “Add a note”; Q329), and “Show note” (GK-27 quotes “Show the note”); at Checkpoint B (0b1f00d1): “Import sheet file,” “Export sheet file (.md),” “Download full backup,” “Add to collection,” “Bookmarks by label…” (Q403), and “Add to sheet” for the chooser and the add row, the test catching “Add to a …” and Download, Import, and Export; a preposition's object waits on Q405; four commands without “the” (ec0b10d5; Q405), “Show in the text” keeping it |
| CT-06 | Rename: Notebook, My Notebook, the Notebook, and My Notes become Notebook (the place) and Notes (what is in it) | 2, 5, 9, 10 | `test/featherboa-labels.test.js` | the header's part built (f47df065); the panel's built (a095c300): “Notebook ▾,” “Whole notebook,” “All 12 in the Notebook,” This verse's “Notes”; Study's built in 9e (44096928): the commands “Show Notebook” and “Open Notebook” (Q323) and search's “Notebook” group; the Notebook place's in Phase 10 (664b4526), and /notebook, which said “My Notebook,” forwards to it; since Q416 (BDR's E240) “Notebook” takes its capital in all a reader sees, “Whole Notebook” and “Back up my Notebook” among them, /privacy and the Terms since 2026-12-15 (BVJ; Q382); since Q418 (BVJ, 2026-12-01) the chapter's list is the “Notebook” tab in the panel and Study, a collection's Add has “From Notebook,” and “Show Notebook” is one command (66226cb9), and This verse's section of what is kept is “Notebook” too, “Nothing kept on this verse.” when empty (BVJ's answer to Q418; c81a59fb), and the tab's empty line begins “Nothing kept in John 3 yet.” (BVJ's second answer; 43c59aa3) |
| CT-07 | Rename: Sheets, My sheets, and Sheets page become Sheets | 9, 11, 13 | `test/featherboa-labels.test.js` | built: the list is “Sheets” and the reader's templates “Your templates” (cb81ec46); the help page names Study's lists since /sheets forwards (1bafe95a); the Sheets tour's first step is “Sheets” since it moved into Study (b41f38f8), and no “My sheets” is left anywhere a reader sees |
| CT-08 | Rename: Add a note, Add bookmark, and Add a bookmark that moves become Add note and Add bookmark | 5 | The verse menu's and the selection panel's labels | built (2106840a): “Note” and “Bookmark” on the menu, and “Add bookmark” for the kind a verse lacks (Q150) |
| CT-09 | Rename: Open in Study Desk, Edit in Study Desk, and Open the Study Desk become one label, the verb with its passage, “Study Romans 8”; the proposal's “Open in Desk” is not taken | 4, 9 | `test/featherboa-labels.test.js`: no “Study Desk” a reader sees | the place line's built (246ab483), and Search's second row (f1a6b2af); Home's “Study John 1” (Q185, ada80946); Study's own built in 9e (44096928): “Edit in Study,” “Open in Study,” “Open Study,” and the LIT tab's “Read John 3” (Q321) |
| CT-10 | Rename: “Show” (four different controls) becomes View for what a page displays and Filter for lists | 4, 10 | No reader-facing “Show” heading in the tray or a list | built for the tray (96b343e1): its heading is “View”; the Notebook's list (664b4526) filters by words and by Kind ▾, Color ▾, and Label ▾, with no “Show” heading (its notice's Show button, Q336) |
| CT-11 | Rename: Display settings, Display, and Display options become Display | 4 | The tray and its button say “Display” | built (96b343e1): the tray's heading and Aa's name are “Display,” and its close button “Close Display” (Q108, 3d8341dd); /desk's title menu is Phase 9's (SD-12) |
| CT-12 | Rename: Stay here and Stop following become one switch, Follow reading | 9 | A following tab offers the switch; no “Stay here” or “Stop following” | built (3a1569f6); Q197, Q212; since E269 (BVJ, 2026-12-07) also a lock inside the end of the tab's passage field, “Follow” beside Lucide's `lock-open` or `lock`, which turned on waits for the reader's next move |
| CT-13 | Rename: Layout… and Make this pane wider become a layout switch in view (the pane count) and dragging the divider | 9 | No “Layout…” or “Make this pane wider” in Study | built (3a1569f6); Q205 |
| CT-14 | This reverses “My Notes” (BA138, BA139) and “My Notebook” (E70), which `src/scripts/desk/CLAUDE.md` holds until Featherboa is built | 9, 10 | The desk file's rules rewritten in the same commit | built in 9e (44096928): the desk file's “Words used here” and its rules carry the new labels; “My Notebook” (E70) went with the notebook page in Phase 10 (664b4526), and the desk file says so |
| CT-15 | “Notes” is the reader's and “footnotes” the translation's; the two words are never used for each other | all (2) | Checkpoint audits of labels and the help page | held from Phase 2 (f47df065); checked at Checkpoint A: the record's own “In the notes ↓” is now “In the footnotes ↓” (Q184, ada80946, 02fd44be); the Greek card's in 12 (6f690440): “Footnotes on verse 1: a” for GK-11's “LIT notes on verse 1,” and the Dictionary's “The LIT’s footnotes give its reasons” |
| CT-16 | The workspace is “Study”; the proposal's “Desk” (“Open in Desk,” and Desk among the places) is not taken | 9 | `test/featherboa-labels.test.js` | built in 9e (44096928): every “Study Desk” a reader sees, the help page's included, the account pages' last in 13a (ce605602, “turn on the Study Desk”); /privacy's six and the Terms' one became “Study” on 2026-12-15 (BVJ; Q382), held by `test/desk-spare-key-words.test.js` |
| CT-17 | One icon set, in place of the sixteen scattered today: a 24-pixel grid, a 1.5-pixel stroke, round ends, sized to sit beside its label (Lucide's, BP-12) | 2 | `test/featherboa-icons.test.js`: every icon comes from `src/lib/icons.mjs` | the set built (7216b1ef); every shared piece draws from it (f47df065); Study's icons still drawn by hand go with their phases (Q20, the notes above); at Checkpoint B a sheet's part and a collection's row move by Lucide's arrows and grip (f60dc3af); the Pin's thumbtack and a pinned footnote's line are Lucide's pin (BVJ, 2026-12-04, Q474; d434c663) |
| CT-18 | Typed glyphs (× ‹ › ▾) stop standing in for icons | 2 | Grep the markup and scripts for typed ×, ‹, ›, and ▾ drawn as controls | built (f47df065); ↑ ↓ ⠿ at Checkpoint B (f60dc3af), `test/featherboa-icons.test.js` failing a typed arrow or grip alone; the typed “+” waits on Q347 |
| CT-19 | An icon stands alone only if it is one of five everyone knows (search, close, back, forward, and more); every other icon keeps its word | 2 | `test/featherboa-icons.test.js`: an icon-only control is one of the five and has an accessible name | built (7216b1ef, f47df065; the four Q18 left for Phase 7, 2be9767b and 2e2bd8df); a note's “Show all” caret in the Notebook panel waits for Phase 5 (the notes above); Move up and Move down stand alone as arrows (Q404); Study's “Lead” stands alone as its circle in a bar too narrow for its word, as the way back does (Q198, 0766974b, 86f03876); the icon that folds Study's sidebar is the sixth, in both its drawings (BVJ, 2026-12-02, E257; 5a348761) |
| CT-20 | The set the proposal draws: Read, Notebook, Sheet, Collection, Highlight, Note, Bookmark, Copy, Share, Print, Layout, New, Search, Close, Back, More | 2 | `src/lib/icons.mjs` exports each by name, for `.astro` files and client scripts | built (7216b1ef) |
| CT-21 | Emphasis, filled (deep green): the one main action; a view may use it once | 2 | `test/featherboa-kit.test.js`; count filled buttons per view in the preview | built (7216b1ef, f47df065) |
| CT-22 | Emphasis, tinted: the usual next step | 2 | `test/featherboa-kit.test.js` | built (7216b1ef, f47df065) |
| CT-23 | Emphasis, plain (words and an icon, no box until pointed at): everything else, most commands on a tool surface | 2 | `test/featherboa-kit.test.js` | built (7216b1ef, f47df065) |
| CT-24 | Emphasis, red words: deleting; never filled | 2 | `test/featherboa-kit.test.js`: no red fill on a button | built (7216b1ef, f47df065) |
| CT-25 | The ladder replaces Study's four kinds of button (E126: primary, ordinary, toggle, and quiet or glyph) | 2 | `test/desk-buttons-css.test.js` rewritten to the kit | built (f47df065) |
| CT-26 | It relaxes E159 for plain commands only; a tinted or filled button still never matches its background | 2 | Tinted and filled buttons on every surface, by day and night | built (f47df065) |
| CT-27 | A link that stands alone, outside a sentence, ends in an arrow, not read aloud and not printed; a row, a card, a menu's line, a link with an icon or an arrow of its own, and one that opens a new tab take none (BVJ, 2026-12-01, Q396: “Yes, go with the best practice.”) | all (14) | `test/featherboa-standalone-links.test.js` | built (4bb899a0; the Display tray's “All settings,” 96af6e7b, which left with its page, Q492); a footnote's way to its place points right with them, not down (BVJ, 2026-12-01) |
| CT-28 | A row of choices in settings is one outlined row, the chosen choice filled, heavier, and checked; tabs keep the underline (BDR's note; BVJ, 2026-12-01, Q398: “yes, but also remove the two descriptions that are added under the toggles”) | all (14) | `test/featherboa-kit.test.js`; the tray, a collection's order, the Greek's Dictionary, and a phone's “What to share” | built (4bb899a0); “Panes 1 2 3” keeps its underline (Q422); the glossary's “Order by” since cfcae088 and “English \| Greek” since ad26232d are the same row |
| CT-29 | A link drawn as a control isn't underlined when pointed at, by the kit's own rule | all (14) | `test/featherboa-kit.test.js` | built (68131031; Q435) |

## The kit (KT)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| KT-01 | If a screen needs something not in the kit, that is a design conversation before it is a line of code | all (2) | Every addition the run makes is a queue entry | held (7216b1ef); every addition the run makes is a queue entry; checked at Checkpoint A: /articles's tags and the footer's newsletter came into the kit (34a42c74, 0b3b1521) |
| KT-02 | Ten controls: filled, tinted, plain, destructive, icon alone, field, checkbox, switch, tabs, and list row | 2 | `src/styles/kit.css` defines each; `test/featherboa-kit.test.js` | built (7216b1ef, f47df065); eleven since 2026-12-01, the chip the eleventh (E255, Q426; 2c4f5097) |
| KT-03 | Five states: at rest, pointed at, pressed or on, keyboard focus, and unavailable | 2 | `test/featherboa-kit.test.js`: each control has each state | built (7216b1ef, f47df065) |
| KT-04 | One small stylesheet of control classes, shared by the header, the reading page, and Study, in place of rules in `global.css`, `restyle.css`, and `desk.css` | 2 | `test/featherboa-kit.test.js`: no button rule outside `kit.css` | built (7216b1ef); the old names take its looks by name (Q15) |
| KT-05 | Pointed at is one step stronger, with no movement and no shadow (no lift on hover) | 2 | `test/featherboa-kit.test.js`: no transform or shadow on hover | built (7216b1ef, f47df065) |
| KT-06 | On is a fill or a green underline plus a heavier weight, so it never depends on color alone | 2 | Tabs, choices, and switches at 1440 by day and night, and in grayscale | built (7216b1ef, f47df065) |
| KT-07 | Focus is the same 2-pixel green ring everywhere, 2 pixels off the control (`--focus-ring`, as today) | 2 | Kept: walk each new control with the keyboard | built (f47df065): one rule, global.css's :focus-visible; the kit test's "focus is the one ring" |
| KT-08 | Unavailable stays legible: its fill stays, its words stand at 4.5:1 or more on every surface, and it is never faded with `opacity` | 2 | `test/featherboa-kit.test.js`: no `opacity` on an unavailable control; contrast measured | built (7216b1ef, f47df065) |
| KT-09 | An unavailable control's reason is given where a keyboard or a finger reaches it too (beside the line, and to screen readers) | 2 | Tab to an unavailable control; read its description with `read_page` | kept as today (f47df065): the Study's menus give each unavailable row its reason beside it and to screen readers (menu-reasons.js); each Study phase rechecks its own |
| KT-10 | Tabs change what a pane shows; a switch turns one thing on at once; a checkbox is for a list of things to tick, then act on | 2 | Checkpoint audits: each control used for its own job | built (7216b1ef, f47df065) |
| KT-11 | Today's green-filled pills (“John 1 / Everything,” Theme, Text size) become tabs or a plain row of choices | 2, 4 | No green-filled pill left in the tray or the panel | built (f47df065) for the Display tray's Theme and Text size and the panel's “John 1 / Everything”; Phase 4 rechecks the tray; rechecked (96b343e1): the tray's faces are kit rows, Size, Line spacing, and Theme kit-tab radios, the rest switches; a row of choices in settings is the outlined row since Q398 (CT-28; 4bb899a0) |
| KT-12 | This settles E160: a chosen segment and a lone toggle that is on share one look (a fill or a green underline with a heavier weight) | 2 | A chosen segment beside an on switch at 1440 | built (7216b1ef, f47df065); at Checkpoint B the Display tray's choices are an outlined row, the chosen one filled, heavier, and checked, with no underline (BDR's note; Claude's try, Q398; 0bccfadc); tabs keep the underline, and the rest waits on BVJ; Q398 answered (BVJ, 2026-12-01): every row of choices in settings so, and the descriptions under the toggles gone (4bb899a0) |
| KT-13 | Everything pressed has 6-pixel corners | 2 | `test/featherboa-shapes.test.js` | built (7216b1ef, f47df065); the shapes test holds it |
| KT-14 | The only round things are switches, color dots, and the emblem | 2 | `test/featherboa-shapes.test.js`: a full round only on those three | built (7216b1ef, f47df065); the shapes test holds it |
| KT-15 | This changes E141: chips take the 6-pixel corner too, and a real switch (“Follow reading,” in place of the Stay here toggle) is the one round control | 2, 9 | Chips at 6px; the Follow reading switch round | chips built (f47df065); the Follow reading switch (3a1569f6) |
| KT-16 | A chip is what a record has: an outline with the 6-pixel corner and no fill, 24 tall with the target's whole reach, its name in the second ink; pressed, it opens a small menu and goes nowhere by itself (BDR's E255; BVJ, 2026-12-01) | 14 | `test/featherboa-kit.test.js`; a bookmark with two labels in two collections | built (2c4f5097; Q426) |

## Motion (MO)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| MO-01 | Instant, 0: pointing, pressing, selecting, switching tabs, turning a setting on, highlighting a verse; nothing moves | 1 | `test/featherboa-motion.test.js` | built (c1bb5383) |
| MO-02 | Quick, 120 ms: menus, popovers, tooltips; fades in and rises 4 pixels toward where it was called from | 1 | `test/featherboa-motion.test.js` | built (c1bb5383): the speed; at Checkpoint A the rise toward the trigger for the header's menus, the picker, and the footnote's popover (4ad94201); in Phase 13 (7609899a, Q194) every panel opened beside what called it (the verse menu, the selection's panel, a key term's card, a preview, the footnote's popover) and the tooltip rise toward it, or drop onto it, on a first opening, and none moves when one takes another's place |
| MO-03 | Settled, 180 ms: a margin note opening, the Notebook panel, the phone bar hiding; slides 8 pixels from its edge and fades | 1, 3, 5 | `test/featherboa-motion.test.js` | built (c1bb5383): the speed; the Notebook panel's slide and fade built (a095c300), none under reduced motion; the margin footnote and a note's circle popover slide 8 pixels and fade at Settled, the popover fades at Quick (2106840a), and none animates leaving (Q139); the phone bars slide 8 pixels and fade, going at two thirds of Settled and coming back at it, at once under reduced motion (0c4c37ec; Q177); a dragged tab lifting out of its row (Q459, bbd40a8f); the new pane at the right edge sliding in (Q461, 10d92844) |
| MO-04 | Large, 260 ms: bottom sheets, dialogs, present mode; travels its full height while the page dims behind it | 1, 5 | `test/featherboa-motion.test.js` | built (c1bb5383): the speed; the sheets (0c4c37ec): a phone's verse, footnote, and Go deeper sheets travel in at Large while the page dims behind them on `--color-scrim`, which the menu's and the picker's sheets take too (Q173, Q176); present mode with Phase 11 |
| MO-05 | One curve: everything arrives fast and settles gently (a sharp ease-out) | 1 | `test/featherboa-motion.test.js`: one easing token, no bare `ease` | built (c1bb5383) |
| MO-06 | Leaving takes two thirds as long as arriving | 1 | `test/featherboa-motion.test.js` | built (c1bb5383); the header's menus and the picker close at once, as every panel does (Q139, Q192) |
| MO-07 | Nothing bounces, and nothing loops | 1 | Grep: no `infinite` animation and no overshooting curve | built (c1bb5383); BVJ's one exception, Home's terms on a computer or a tablet, start over after their last set (Q487, Q489) |
| MO-08 | Scripture never moves: it does not animate, shift, or reflow when a note or panel opens, since the margin is already reserved | 4, 5 | Open a footnote and the panel at 1440; the first verse keeps its position | Phase 4's part held (9b7c10ed): a chapter loading above keeps the line; the panel's held (a095c300): opening and minimizing the Notebook keep the first verse in place at 1440; the floating footnote's held (2106840a): #v1 doesn't move when it opens; at 1100 the column moves 16px when the Notebook opens (c2c0b48f, Q145); on the three panes (f74d6e3b) the Notebook is open from the first paint, so nothing opens beside the text to move it |
| MO-09 | Reduced motion is unchanged: a reader whose device asks for less gets no movement | 1 | Kept: emulate `prefers-reduced-motion`; open a menu, a sheet, and the panel | built (c1bb5383, kept) |
| MO-10 | Built as four duration tokens and one easing token, then one pass pointing every transition at one of them | 1 | `test/featherboa-motion.test.js`: no transition or animation outside the four durations | built (c1bb5383); Q12 |

## Night (NI)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| NI-01 | The page is `#111411`, and text `#ECEEE8` (15.9:1) | 1 | `test/featherboa-tokens.test.js` | built (c1bb5383) |
| NI-02 | One page color by night: today's `#0E0E0F` page and `#161617` surfaces go | 1 | Grep: neither value left | built (c1bb5383) |
| NI-03 | LIT Green brightens to `#2DB463` at night | 1 | `test/featherboa-tokens.test.js` | built (c1bb5383) |
| NI-04 | A highlight becomes a low amber wash at night, the words on it at 8:1 | 1 | `test/featherboa-contrast.test.js` | built (c1bb5383) |
| NI-05 | Each of the four highlighter colors gets such a night wash, its words at 8:1 or more | 1 | `test/featherboa-contrast.test.js` for all four | built (c1bb5383) |
| NI-06 | Depth without shadows: what floats at night gets a slightly lighter surface and a hairline edge in place of the one shadow | 1 | A menu and a dialog at night, 1440 | built (c1bb5383) |
| NI-07 | Built as the dark values in the token file, every dark style written for both the device setting and the reader's own switch | 1 | `test/featherboa-css-rules.test.js`: every dark rule in both selectors | built (c1bb5383) |
| NI-08 | Every text pairing needs 4.5:1, save LIT Green, held to 3:1 because it marks and sets large type and never words | 1 | `test/featherboa-contrast.test.js` | built (c1bb5383) |
| NI-09 | Contrast: ink on paper (scripture, all body text), 15.4 by day and 15.9 by night | 1 | `test/featherboa-contrast.test.js` | built (c1bb5383) |
| NI-10 | Contrast: second ink on paper (captions, secondary labels), 7.6 and 9.0 | 1 | `test/featherboa-contrast.test.js` | built (c1bb5383) |
| NI-11 | Contrast: third ink on paper (counts, dates), 5.1 and 5.9 | 1 | `test/featherboa-contrast.test.js` | built (c1bb5383) |
| NI-12 | Contrast: third ink on the darkest tint (counts in a selected sidebar row), 4.8 and 5.4 | 1 | `test/featherboa-contrast.test.js` | built (c1bb5383) |
| NI-13 | Contrast: deep green on paper (links, plain green commands), 6.3 and 9.6 | 1 | `test/featherboa-contrast.test.js`; the night deep green chosen to reach 9.6 | built (c1bb5383); Q10 |
| NI-14 | Contrast: the label on the filled button (the one main action), 6.6 and 9.7 | 1 | `test/featherboa-contrast.test.js` | built (c1bb5383) |
| NI-15 | Contrast: ink on a highlight (highlighted scripture), 13.3 and 8.1 | 1 | `test/featherboa-contrast.test.js` | built (c1bb5383): 13.4 by day; Q10 |
| NI-16 | Contrast: red on paper (deleting, errors), 6.3 and 7.5 | 1 | `test/featherboa-contrast.test.js`; the night red chosen to reach 7.5 | built (c1bb5383); Q10 |
| NI-17 | Contrast: LIT Green on paper (the chapter numeral, the “you are here” line), 3.4 and 6.9 | 1 | `test/featherboa-contrast.test.js` | built (c1bb5383) |
| NI-18 | Green words are always the deep green; LIT Green serves a large numeral or a marker line, not words | 1 | Grep: LIT Green never sets the color of words | built (c1bb5383) for words; the menu sheet's group headings (782271a5: ink, the current one underlined in LIT Green); the green on ink buttons' hover (Phase 2) and Home (Phase 7) wait |

## Nothing interrupts the reader (NX)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| NX-01 | Nothing appears over scripture unless the reader asked for it | all (5) | Load John 3 fresh at 1440 and 390: nothing opens over the text unasked | checked at Checkpoint A: John 3 fresh at 1440 and 390 opens nothing over the text; the launch window no longer opens over Home's John 1:1–5 (38b13308) |
| NX-02 | Nothing asks to be dismissed | all (5) | Checkpoint audits: no “Got it,” “Remind me later,” or “Don't show this again” | checked at Checkpoint A: no “Got it,” “Remind me later,” or “Don't show this again”; the first highlight's line closes by itself after 10 seconds; the app banner is the record's kept exception |
| NX-03 | If a message matters, it has a permanent place; if it does not, it is not shown | all (5) | Checkpoint audits | checked at Checkpoint A: the Notebook panel's foot line says “Kept in this browser only.” as the record's drawing does, with “Back up…” once there is something to keep (Q129) |
| NX-04 | Pull, and push: a message waits in its place; what a reader doesn't know exists, or doesn't know is ready, is pushed, once and never over scripture; any new message is tested by which of the two it is | all (5) | Each new message's queue entry says which it is | checked at Checkpoint A: the launch window is the one push, never on a session's first page or over scripture (38b13308), and dims the page with the one scrim (270e94d5) |
| NX-05 | Anything that would lose a reader's writing (a failed save, a notebook this computer can no longer open) may interrupt, once, in plain words, with the fix as its button | 5, 13 | Kept: force a failed save; one notice, its fix the button | kept (a095c300), unchanged; Phase 13 changed no notice (Q135) |
| NX-06 | Two more exceptions, never over scripture: a launch's announcement window, and the app banner on phones | 5, 14 | `test/announcement-gate.test.js` kept green; the banner at 390 | the gate kept (a095c300; `announcement-gate` green) and the window's controls the kit's; the app banner checked at 390 on Android (0c4c37ec): above the row, which sticks under it once the banner scrolls away, and a verse's sheet leaves it alone; the launch's window moved to Study Desk Phase 6, "At launch" (BVJ 2026-11-30) |
| NX-07 | Status: one line at the foot of the thing it is about, changing its words, never its place (in place of the notice card atop the Notebook panel, the reminder checkbox, and a dot on a tab) | 5, 13 | The panel's foot line in each state; no notice card | the Notebook's built (a095c300): one foot line, the card, the reminder's bar and checkbox, and the dots gone (the sync's dot stays for a session on the sync after the run, Q135); Study's sidebar has the same foot line since 9c (426417d0), with the sync's slot (AC-16) |
| NX-08 | Teaching: the empty state, one sentence and one button, shown exactly when there is nothing else to show; Help holds the rest (tour cards over the page, with Take the tour now, Remind me later, and Don't show this again, go) | 5, 13 | A fresh profile with the preview: no tour card; the empty state shows | the Notebook's built (a095c300): Notes' empty state is one sentence and “Show me how,” and Help lists the tour; Study's built (b71e93e1): its Notes tab is the empty state while the notebook holds nothing a reader made (AC-01), and Help lists the tours |
| NX-09 | News: where its subject lives, and a “Changed since you marked it” filter in the Notebook; nothing opens by itself, save a launch's window | 3, 10 | The header's popover never opens outside a launch | the header's part built (ec3378b6); the Notebook's filter built (664b4526): “Changed since you marked it” (Q336) |
| NX-10 | News behind a dot beside About (the proposal's) | 3 | None; see NX-26 | superseded → NX-26 |
| NX-11 | Asks: the front page and the footer, never above scripture; the phone menu carries one “Get the app” row | 3, 7 | The newsletter in the footer; no ask above scripture at 390 and 1440 | the footer's newsletter kept (ec3378b6); the menu sheet's row built (782271a5); Home's two panels, the apps' and the podcast's, under its first screen (9c94eefe); the apps' marks beside the social ones in the footer at Checkpoint B (BDR's note, Q397; 37a7d073); the marks are under “Stay informed” (BVJ, 2026-12-02, Q397; 65e5fef6) |
| NX-12 | Your place: “Continue: Romans 8” is the first row of the book picker and of Home, in place of “Continue reading” chips to dismiss | 4, 7 | Read Romans 8, then open the picker and Home | the picker's row built (246ab483), and Home's (9c94eefe), with nothing to forget |
| NX-13 | The empty state for a chapter with none of the reader's notes: “No notes on John 1 yet. Press a verse number or select any words, then choose Note, Highlight, or Bookmark” (reworded, E331), with “Show me how” | 5 | The panel's Notes tab on an unmarked chapter | built (a095c300) |
| NX-14 | The foot line's first state, “Kept on this computer only” with “Back up…” | 5 | None; see NB-34 | superseded → NB-34 |
| NX-15 | The foot line's other states: “In sync,” “Offline. Your changes are saved here.,” and “Signed out. Your notebook is still here.” with “Sign in” | 5, 13 | `test/desk-sync-status-line.test.js` rewritten to these words | the foot line's slot built (a095c300): the sync's status line draws there; the record's words go to a session on the sync after the run (Q135, BVJ's yes) |
| NX-16 | The backup reminder becomes the foot line's words, not a bar: when due (E113: 7 days after the last backup) the line says so (“Last backed up 9 days ago”) beside “Back up…” | 5 | `test/desk-reminder-bar.test.js` rewritten; set the last backup 9 days back | built (a095c300): “Last backed up 9 days ago.” beside “Back up…” |
| NX-17 | The tour stays, behind “Show me how” in the empty state, and Help lists it; it is the acting tour, not rewritten as text | 5, 13 | Press “Show me how”; the tour acts | the Notebook's built (a095c300): “Show me how” runs the acting tour; Study's built (b71e93e1): the empty state's “Take the tour” runs Study's acting tour |
| NX-18 | The tour offer stays prominent by its place rather than a floating window | 5, 13 | No floating tour offer on any page | the Read page's built (a095c300): no floating tour offer; Study's floating window (b71e93e1) and the Sheets tour's offer (b41f38f8) are gone, so nothing offers a tour unasked (Q132) |
| NX-19 | “Start here” heads Study until the tour is taken: the first time the Notebook or the workspace opens, its first line is “Start here: Take the tour,” the view's one filled button | 13 | A fresh profile: open Study, then the Notebook | the Notebook's built (a095c300): “Start here: Take the tour” under its title on every tab (Q128); Study's built (b71e93e1): “Start here: Take the tour” heads the sidebar until Study's tour is taken or declined, standing aside while the empty state offers it |
| NX-20 | It keeps its place across visits and never asks to be dismissed; taking the tour, or “I know my way around,” moves it into Help | 13 | Take the tour and reload: the line has moved into Help | the Notebook's built (a095c300): it stays until the tour is taken or “I know my way around,” then the title menu and Help hold the tour; Study's built (b71e93e1): taken or declined, it leaves the sidebar's head, and Help keeps the tour |
| NX-21 | A reply at the first use: the first highlight, note, or bookmark adds “New here? Take the tour” to the line the action brings (“Highlighted · Undo”) | 5 | A fresh profile with the preview: highlight a verse | built (a095c300); only for the write that made the first mark since fd3c84d8 (a pin made first in a visit said “Note saved.” for a note kept before) |
| NX-22 | The front door: Study's way in on Home (its panel) and the header's Study menu offer “Take the tour” to a first-time visitor | 3, 7 | A fresh profile with the preview: Home's Study panel and the Study menu | built: Home's Study panel (9c94eefe) and the Study menu's row under its places (7609899a, Q26) offer “Take the tour,” the notebook tour, until a step of it is seen; checked headless at 1440 with the preview, shown on a fresh profile and hidden once a step is seen; which tour the menu offers is Q383 |
| NX-23 | The app banner stays on phones, dismissed for 90 days as today | 3 | Kept: the banner at 390 with an Android user agent; dismiss and reload | built (ec3378b6, kept) |
| NX-24 | The stage badge is shown once, at the foot of the Study sidebar, not on every panel | 9 | The Notebook panel and Study's panes show no badge | built (426417d0, 0abddbcb): the badge only at the sidebar's foot; the panel draws none since Checkpoint B (Q266) |
| NX-25 | News shows where its subject lives, and a launch adds the window (“Yes, both”) | 3, 14 | Covered by the rows below | built (ec3378b6), by the rows below; the launch's window built (b181c26c) |
| NX-26 | Ordinary news is marked on the place it is about: a dot on the header menu that holds what changed and “New” beside the item inside it, the dot clearing once the reader opens that menu | 3 | Put an entry in the news data file; open the menu; reload | built (ec3378b6), tested; the menu sheet's marks and the Menu buttons' dots (782271a5), tested with entries; when “New” goes queued (Q31) |
| NX-27 | A new article or episode marks Learn; a Study feature marks Study | 3 | The same, with a Learn entry and a Study entry | built (ec3378b6), tested with Learn and Study entries |
| NX-28 | Text changes stay where reading starts, as Release Notes already is (/read's “Latest text changes,” Home's “Latest change,” and the footer; /read's moves by FP-23) | 3, 4, 7 | Release Notes reachable from the picker, Home, and the footer | the footer built (ec3378b6), the picker (246ab483), and Home's line (9c94eefe); Release Notes under Read alone in the menus and the footer (358d8b93; HD-47) |
| NX-29 | Never only under About: the preview's About menu drops its “What's new” link | 3 | The About menu with the preview has no “What's new” row | built (ec3378b6) |
| NX-30 | A launch (the apps, Study's opening, the What's New page itself; BVJ names each) spells its mark out on its menu (“Study · New”) for a set time | 14 | The Study menu with the launch's entry set | built (b181c26c): a launch's mark spells itself out after the place's name (“Study · New”) in the dot's stead, and goes when its menu closes, as the rows' “New” does (Q390); `src/lib/launch.mjs` holds no launch yet, its words and day BVJ's (Study Desk Phase 6; Q4, Q5) |
| NX-31 | A launch adds the front page's band for its set time | 7, 14 | Home with the launch's entry set | built (9c94eefe, b181c26c): `LAUNCH_BAND` reads the launch's words and last day from `src/lib/launch.mjs`, none yet (Q4, Q5); a build after that day leaves it out, and a browser whose day has passed it removes it |
| NX-32 | A launch adds the announcement window, kept for launches only under today's rules (one at a time, never on a session's first page or over scripture, once per reader) | 5, 14 | `test/announcement-gate.test.js` kept green | the gate kept (a095c300; `announcement-gate` green), its close and “Get the app” the kit's; the launch's window built (b181c26c): `LaunchPopover.astro`, in the apps' window's place while a launch holds words, opened under `shouldAnnounce` through the last day, once per reader by its cookie, and only where Study runs (Q389); none yet (Q4) |
| NX-33 | The window announcing the What's New page is how readers learn it exists; after that the marks point to it | 14 | The launch window links /whats-new | built (b181c26c): the launch window always links the What's New page; its words wait for BVJ (Q4) |
| NX-34 | Home's “Continue” sits on the front page's first screen | 7 | Covered by FR-07 | built (9c94eefe) |

## The reading page (RP)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| RP-01 | The chapter page feels like a well-made reader's Bible: a book face, a true measure, quiet numbers, and margins that do work; no paper texture, no page curl, no card | 4 | John 3 at 1440 against the proposal's drawing | built for the screen (9b7c10ed): John 3 at 1440, the book face, a 660 column, quiet numbers; the margin's work with Phase 5 |
| RP-02 | Built mostly as styles on today's markup; every Display setting keeps working; the margin footnote is the new behavior | 4 | Each tray setting on the new page | built (9b7c10ed): styles on the chapter's markup; the tray's settings reach every chapter read on into (seen: Extra large in OpenDyslexic at 375, numbers off, night) |
| RP-03 | Scripture in Source Sans 3 at its refit size, about 70 characters a line in the 660 column | 1, 4 | Count characters a line on John 3 at size M | built (c1bb5383): the size; counted in Phase 4 |
| RP-04 | The chapter number is a drop numeral in LIT Green, as in the apps | 4 | None; see WB-16 | superseded → WB-16 |
| RP-05 | Verse numbers and footnote letters are deep green with no underline, not the proposal's small gray figures and small italics (CO-18) | 4 | Covered by CO-18 | built (c1bb5383), by CO-18; kept on every chapter read on into (9b7c10ed) |
| RP-06 | Footnote letters stand upright, never italic | 4 | Computed `font-style: normal` on footnote letters | built (9b7c10ed): every footnote letter computes `font-style: normal`, on the page's chapter and loaded ones; the Footnotes tab's and This verse's lists' letters, and Go deeper's, at Checkpoint B (8b049828), held by `test/featherboa-case-and-letters.test.js` |
| RP-07 | No sheet: the text sits on the page | 1, 4 | John 3 at 1440: no card behind the text | built (63d07ac0, c1bb5383) |
| RP-08 | The way on at the foot is large type in deep green (“John 2 →,” with “Luke 24” back), not a filled button | 4 | The foot of John 21, and John 3 without JavaScript | built (9b7c10ed): large type in deep green, not a filled button: after Luke 24, and at John 3's foot without JavaScript |
| RP-09 | The way on at every chapter's foot | 4 | None; see WB-10 | superseded → WB-10 |
| RP-10 | Footnotes and the reader's notes share the 320 margin, one place for everything about a line | 5 | John 3 at 1440 with notes and a footnote open | built (2106840a): notes and footnotes beside the text's right edge, 296 wide and 24 from the text (“What the margin holds is one width,” `src/styles/CLAUDE.md`); changed with Study's three panes (f74d6e3b, BP-24): the notes' circles and a footnote share the left pane instead, the footnote over the Notebook below about a 1320px page (Q300); without Study, as built |
| RP-11 | A footnote opens in the margin when its letter is pressed, one at a time | 5 | Press a letter at 1440 | built (2106840a): at 1440 the footnote opens at the text's right plus 24, its head level with the letter, one at a time; from an 1100px window for every reader, 280 wide there (c2c0b48f, Q138); on Study's three panes (f74d6e3b) over the left pane, its right edge 24 from the text, else over the Notebook (Q300); headed by its letter in a box, the word it hangs on, and the verse, as the apps head it (5c3653c3, Q410) |
| RP-12 | Another letter swaps it; ×, Escape, or a press elsewhere closes it | 5 | Each way, by pointer and keyboard | built (2106840a): another letter swaps it; ×, Escape (focus back to the letter), and a press elsewhere close it |
| RP-13 | The opened footnote floats over the reader's notes beside its line, never pushing them down | 5 | The notes below don't move when a footnote opens | built (2106840a): it floats over the notes, which don't move |
| RP-14 | It has the one shadow and the 10-pixel corner | 5 | Computed shadow and radius | built (2106840a): `--shadow-float` and the 10px corner |
| RP-15 | It shows the whole note right there; taller than the window, it stops at the window's edge and scrolls inside itself, as menus do (E179) | 5 | The longest footnote in a 1100 by 700 window | built (2106840a): at 1100 by 700 the longest note stops 12px from each window edge and scrolls inside |
| RP-16 | At its foot, “In the notes ↓”, the other way to read it | 5 | The link shows on every margin footnote | built (2106840a): on every margin footnote and popover (Q141); alone there since Study's Pin moved to the header (5c3653c3, Q411) |
| RP-17 | “In the notes ↓” goes to the note's entry in the list at the chapter's end | 5 | None; see WB-21 | superseded → WB-21 |
| RP-18 | The proposal's “Read the whole note →” is not used | 5 | Grep: no such label | built (2106840a): no such label (`test/margin-footnote.test.js`) |
| RP-19 | The reader's notes lie flat on the page, on a pale sunshine tint with a sunshine bar down the left edge | 5 | A note at 1440, by day and night | built (2106840a): `--color-own-tint` (sunshine at 20% by day, 12% at night) and a 3px sunshine bar (Q144) |
| RP-20 | A note is headed “Your note · verse 5,” with its marker's dot when it has a label | 5 | A labeled and an unlabeled note | built (2106840a): “Your note · verse 5,” led by the marker's glyph, since notes have had no labels since E149 (Q144) |
| RP-21 | Notes and footnotes differ by floating against flat, printed against tinted, and a letter against “Your note,” never by color alone | 5 | A grayscale screenshot at 1440 still tells them apart | built (2106840a): floating against flat, printed against tinted, a letter against “Your note”; in grayscale at 1440, by day and by night, the footnote is a card with a hairline edge and round corners (the shadow by day) and the notes a flat tint with a bar, told apart at a glance |
| RP-22 | Notes stack beside their lines as today (five on a line, then “N more notes”) | 5 | Kept: six notes on one verse | built (2106840a): five beside the line, then “N more notes,” which opens This verse at the right verse on a chapter read on into too; where the Notebook floats, as built; on the three panes (f74d6e3b) each note is its circle, one under another beside its line (Q301) |
| RP-23 | Playpen Sans goes, and the notes' “Plain” setting with it | 5 | Grep: no Playpen Sans file or rule, no “Plain” setting | the notes' part built (a095c300): no lettering setting; Playpen's file and its `faces.css` entry stay for the Sheets until Phase 11 |
| RP-24 | The reader's notes follow the reader's Display face at the Margin size (Source Sans 3 by default, or Atkinson or OpenDyslexic) | 5 | Switch faces; a note follows | built (a095c300): notes take `--font-text` at the Margin size |
| RP-25 | The site keeps three reading faces | 4 | The tray's Text row has three choices | built (96b343e1): three kit rows, each name in its own face |
| RP-26 | Without a margin, the popover is the fallback and shows the whole note, with the same “In the notes ↓” | 5 | Press a letter at 820 | built (2106840a): at 820 the popover shows the whole note with “In the notes ↓” |
| RP-27 | On a phone, a footnote opens as a sheet from the bottom, whole | 5 | Covered by PH-21 | built (0c4c37ec): covered by PH-21 |
| RP-28 | The reader's notes are Study's, which a phone doesn't have | 5 | At 390 with `?desk=on`: no margin notes | built (0c4c37ec): at 390 on Android `?desk=on` sets the preview's flag and cleans the address, but draws no `data-desk`, no Study, and no margin notes; a verse shows the five (Q172) |
| RP-29 | One line under the header says where the reader is, and is the picker: one button for the book and the chapter, “John / Chapter 3 ▾,” with one caret (BVJ, 2026-12-02: “It doesn't make sense to have a caret on both the book and chapter number on the reading page since they both open the same menu”; it was a picker in each part, “John” the books and “Chapter 1” the chapters) | 4, 14 | Press it at 1440; `test/featherboa-picker.test.js` | built (246ab483, as two; 0b4b8f4e, as one): at 1440 it opens the panel with focus in the field, and a finger's press with focus on the chapter; checked in the three faces at the four sizes from 700 to 1280, by day and night, and in high contrast (Q453) |
| RP-30 | Previous and next are plain arrows in the line, and large type at the foot | 4 | The line's arrows at 1440 | built (246ab483, 9b7c10ed): plain icons named “Previous: John 2” and “Next: John 4,” unavailable at the ends and stepping over drafts as Previous and Next do; the foot's way on in large type (RP-08) |
| RP-31 | The line's right end loses “Switch to Read View” | 4 | Grep: no such label | built (246ab483): no “Switch to Read View” on a chapter (grep) |
| RP-32 | The line keeps Study's way in at its right end | 4, 9 | The line at 1440 with the preview | built (246ab483): from 1100px with the preview, Notebook and “Study John 3” end the line; a tablet has neither (Q53); Study's own side with Phase 9 |
| RP-33 | That way in labeled “Open in Study Desk” | 4 | None; see ST-15 | superseded → ST-15 |
| RP-34 | Read View retires at launch (E8), and its pill goes with it | 4 | Covered by WB-44 | built (9b7c10ed), by WB-44 |
| RP-35 | The phone's bars are proposal 15's (one row at the top, a bar at the thumb, both hiding on a scroll down), replacing today's one row (audit F3) | 3 | Covered by PH-01 to PH-06 | built (782271a5), by PH-01 to PH-06 |
| RP-36 | One switch, “Justify,” in the Display tray, directly under Line spacing | 4 | The tray at 1440 | built (96b343e1): under Line spacing, on chapter pages and /desk only |
| RP-37 | Justify brings hyphenation with it, as E106 does | 4 | `hyphens: auto` with Justify on, seen in headless Chrome (the Browser pane draws no hyphens) | built (96b343e1): `text-align: justify` and `hyphens: auto` in headless Chrome (Romans 3) |
| RP-38 | E106's exceptions stay: poetry, OpenDyslexic and Atkinson, and a column under 22em are never justified | 4 | Kept: `test/desk-reading-justify.test.js` rewritten for the switch | built (96b343e1): never poetry, Atkinson, OpenDyslexic, or a column under 22em (a container query; a 390 phone stays left aligned, Q106); the test rewritten; at Checkpoint B the switch is drawn unavailable where it can't apply, with its reason under it (0bccfadc; Q106, Q401) |
| RP-39 | Justify is off by default | 4 | A fresh profile: text is left-aligned | built (96b343e1): `lit-justify` is stored only as “on”; a fresh profile reads left-aligned |
| RP-40 | Justify reaches Study's LIT panes too, like the face and the size; it replaces E106 there and is typography, not one of the marks each pane keeps | 9 | Turn it on; a LIT tab in Study follows | built (96b343e1); its test for Justify alone (3a1569f6) |
| RP-41 | /desk's Reading layout (E8) goes (“Retire it”) | 9 | Grep: no Reading layout code or label | built (3a1569f6) |
| RP-42 | The Layout window loses its “Reading” row | 9 | Covered by SD-60 | built (3a1569f6), with SD-60 |
| RP-43 | Reading's own rules go: the mark that tells it from One pane (E107), turning the marks off and restoring only those, the undo bar naming them, and the `&layout=reading` arrival (E114) | 9 | Grep: no `layout=reading` handling; an old link opens Study at its passage | built (3a1569f6): `&layout=reading` ignored and the address cleaned; `undoOldReading` kept for `lit-desk-reading-off` |
| RP-44 | E106's justification of Reading alone becomes the Justify switch everywhere | 4, 9 | Covered by RP-36 and RP-40 | built for Phase 4 (96b343e1): E106's rule follows `html[data-justify]` on chapter pages and in Study's LIT panes; Reading's retirement is Phase 9's |
| RP-45 | The links that stood for Read View (the search's second jump and the picker's footer, E114) open Study at the passage like every other link into it, keeping the reader's own layout | 6, 9 | `test/desk-e114-reading-links-search.test.js` and `-tray` rewritten | Search's built (f1a6b2af): “Study John 3:16” opens `/desk/?place=john-3:16` with no `&layout=reading` (both E114 tests rewritten); ReadMenu's footer leaves with Read View (Q70) |
| RP-46 | The search's second row reads “Open in Study Desk” | 6 | None; see ST-15 | superseded → ST-15 |
| RP-47 | The new picker has no “Read the whole book” row | 4 | Covered by FP-11 | built (246ab483), by FP-11 |
| RP-48 | Proposal 14's switch on the reading page (Chapter \| Whole book) is not taken; every chapter reads on into the next | 4 | No such switch on any page | built (9b7c10ed): no such switch on any page |

## Beside scripture (BS)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| BS-01 | The verse menu: four actions across the top, icon and word: Highlight, Note, Bookmark, Copy | 5 | A verse's menu at 1440 with the preview | built (2106840a): Highlight, Note, Bookmark, and Copy across the top with Study on, from one list (`src/lib/verse-actions.mjs`); changed at Checkpoint A (c7d4aa90; Q149): the one list puts Highlight, Note, and Bookmark each on a line, then Copy and Share |
| BS-02 | Each does its usual thing in one press, then shows its choices beneath it | 5 | Press each; its choices show | built (2106840a): each acts in one press, then shows its choices beneath (Q151); Copy alone only opens its choices, Copy text, Copy link, and Copy with footnotes (Q170, BVJ 2026-11-28); Share, like Copy, only opens its choices (c7d4aa90; Q149) |
| BS-03 | Highlight highlights in the last color used, then shows the four colors and Remove | 5 | Highlight two verses; the second takes the last color | built (2106840a): the last color is read from the notebook (Q151) |
| BS-04 | Bookmark adds one to a verse that has none; on a verse that has one, it shows today's “Bookmark ▸” choices: Remove, Edit, Add another that moves or stays put, and Leave it here | 5 | Kept choices: `test/bookmark-follow.test.js` and `test/desk-bookmarks.test.js` green | built (2106840a): the kept choices; `test/bookmark-follow.test.js` and `test/desk-bookmarks.test.js` green; Q484 (ad198e25): the press works again on a verse holding one that moves, which Q413 broke, held by `test/desk-verse-actions-dom.test.js`; Q485 (7fb21d90): the bookmark followed counts as its verse's one that moves, and isn't left where another moves; Q486 (54efa3b2): it steps aside from a verse that already has one that moves; since 2026-12-07 (BVJ: the menu “needs work” with more than one, E265) one line a kind, led by its mark and word, the buttons' words short |
| BS-05 | Copy copies the text, then offers Copy link and Copy with footnotes, so E39's three copies stay together | 5 | Press Copy; read the clipboard | built (2106840a): “Copied,” then Copy link, Copy with footnotes, and “Or copy one part”; on a real clipboard Copy carries the words, the reference, and the link as text and HTML, Copy link the link alone, Copy with footnotes the letters, the notes, and the notice, a part (1 Peter 2:6) its block's link, and the selection panel's Copy its whole words |
| BS-06 | Note opens the editor | 5 | Press Note | built (2106840a) |
| BS-07 | Rows below: Add to sheet…, Add to collection…, and Share… (Share text…, Share image…, and Print) | 5 | The menu at 1440 with the preview | built (2106840a): Add to sheet…, Add to collection…, and Share… (Share text…, Share image…, and Print…) as flyouts (Q149); changed at Checkpoint A (c7d4aa90; Q149): Share leaves the rows for the line above them, its choices opening beneath it; the rows are Add to sheet…, Add to collection…, and Show in Notebook, under a hairline |
| BS-08 | Show in Notebook last, the one-press way to This verse, which stays | 5 | Press it; This verse opens at the verse | built (2106840a): on a chapter read on into too |
| BS-09 | The selection panel matches: the same actions under the same names in both | 5 | Select words; compare with the verse menu | built (2106840a): the selection panel draws the same list |
| BS-10 | Where Study is off (phones), a sheet at the thumb with Copy text, Copy link, Share text…, Share image…, and Copy with footnotes; Share's two stand alone, with no Print | 5 | Covered by PH-16 and PH-20 | built (0c4c37ec), changed by Q170 (BVJ 2026-11-28): Copy alone across the top, opening Copy text, Copy link, and Copy with footnotes; Share text… and Share image… in one row of halves; `test/verse-sheet.test.js`; kept by Q149 (c7d4aa90): a finger with Study off keeps this list (PH-20) |
| BS-11 | This replaces E39's “Copy text” split row and the Share flyout as the menu's layout, and E112's order of the Notebook's rows | 5 | `test/desk-verse-menu-order.test.js` and `test/share-image-flyout.test.js` rewritten | built (2106840a): both tests rewritten; the order, sheet, and list tests follow the lines, and `share-image-flyout.test.js` is `share-choices.test.js` (c7d4aa90) |
| BS-12 | The Notebook panel's four tabs in BVJ's order: Notes, Footnotes, This verse, Greek | 5 | None; see ST-61 | superseded → ST-61 |
| BS-13 | Greek has left the panel: it is Notes, Footnotes, and This verse | 5 | Covered by ST-61 | built (a095c300), with ST-61 |
| BS-14 | Notes and Footnotes each list the chapter one kind at a time; This verse gathers every kind for one verse | 5 | Each tab on John 3 | built (a095c300) |
| BS-15 | The panel takes the margin's column: while it is open, the reader's notes are its Notes list rather than beside their lines; closing it brings the margin back | 5 | Open and close the panel at 1440; the text doesn't move | built (a095c300): the margin draws no notes while the panel shows (Q120); from part two (2106840a) the column is the record's 660 whether the Notebook is open, minimized, or closed (Q119 superseded), and it moves 16px when the Notebook opens at 1100 (c2c0b48f, Q145); superseded beside the text by the three panes (f74d6e3b, BP-24): the Notebook never closes there, and the notes are both its list and circles in the left pane; where it floats, as built |
| BS-16 | A footnote letter opens its footnote floating beside its line whatever the panel shows, over the panel; the Footnotes list doesn't scroll or change | 5 | With the Footnotes tab open, press another letter | built (2106840a): with the Footnotes tab open, a letter's footnote floats over the panel, and the list doesn't move; on the three panes (f74d6e3b) it floats over the left pane, and over the Notebook only below about a 1320px page (Q300); amended by E269 (BVJ, 2026-12-07): with the Footnotes tab showing, the list moves to the letter's note, focus left on the footnote |
| BS-17 | The floating footnote drags aside by its header, as the verse menu and the selection panel do | 5 | Drag it by its header | built (2106840a): by its header's grip (`panel-drag.js`); a real pointer's drag moves the margin footnote and the verse menu by exactly the drag, selects nothing, and leaves them where they were dropped through a scroll |
| BS-18 | It keeps its Pin button; pinned footnotes are listed in Notes | 5 | Pin one; Notes lists it | kept (a095c300): Pin stays, and Notes lists pinned footnotes; in the floating footnote and on chapters read on into (2106840a), arriving about half a second after a first press while Study loads; at the header's right, before the × (5c3653c3, Q411), and in Notes a pinned footnote's row is the card cut short, its Pin pressed, which unpins (Q412); a pinned one's tooltip says “Unpin footnote a” (Q438, 0766974b) |
| BS-19 | This verse stays: its words, footnotes (with Pin), and Greek; the reader's notes, highlights, and bookmark with every action (E148); notes elsewhere that cite it (N4); the collections that hold it; stepping verse by verse; the gap view (E157) | 5 | Kept: `test/desk-verse.test.js` and `test/desk-verse-gap.test.js` green | kept (a095c300); its Greek words open Study (ST-62) |
| BS-20 | “N more notes” opens This verse, and opening a verse's menu moves it to that verse, as today | 5 | Kept: press “N more notes,” then open another verse's menu | kept (a095c300); on a chapter read on into fixed (2106840a): This verse follows the chapter in view (Q148); since E269 it follows the reader's verse once a scroll settles, with a lock to keep it where it is, and Footnotes stays put |
| BS-21 | The panel's Settings tab goes, and nothing in it is lost | 5 | Each of the next eight rows reachable | built (a095c300): the switches in Display, where it is kept in the foot line, the rest in the title menu, the lines about keeping in the backup sections (Q131, Q137) |
| BS-22 | Settings' Show (the switches) goes to Display, merged into “Your marks,” still on the H key | 4, 5 | Covered by DI-11 | built (96b343e1), with DI-11 |
| BS-23 | Where the notebook is kept goes to the panel's foot line, “Kept in this browser only. Back up…” | 5 | The panel's foot line | built (a095c300) |
| BS-24 | My sheets and My collections go to the header's Study menu and the footer's Study group, as today | 3 | The Study menu and the footer with the preview | built (ec3378b6) |
| BS-25 | Print… (with notes, or with room to write) goes to the panel's title menu | 5 | Open “Notebook ▾” | built (a095c300) |
| BS-26 | The notebook page goes to the title menu and the header's Study menu | 3, 5 | Both menus | Study ▾ built (ec3378b6); the title menu's built (a095c300) |
| BS-27 | Notebook actions go to the title menu, and stay in the search tray and /search | 5, 6 | All three places | the tray's and /search's built (f1a6b2af): “Notebook actions” in the field's row; the title menu's built (a095c300) |
| BS-28 | Take the tour goes to the title menu, beside “Start here” | 5 | The title menu | built (a095c300) |
| BS-29 | Help and Feedback go to the title menu | 5 | The title menu | built (a095c300) |
| BS-30 | The panel's title is a menu, “Notebook ▾”: Print…, Whole Notebook, Notebook actions, Take the tour, Help, and Feedback | 5 | Open it by keyboard and pointer | built (a095c300) (Q124, Q125) |
| BS-31 | The title menu opens over the reader's notes rather than replacing them | 5 | The notes stay beneath the open menu | built (a095c300) |

## Finding a passage (FP)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| FP-01 | The place line is the picker: the “Go to passage” button, the reading row's search box, and /read's job all come into the line that says where the reader is | 4 | No “Go to passage” button left | built (246ab483) for every page but Read View, whose own “Go to passage” goes with it in Phase 4 (Q73) |
| FP-02 | Pressing the book's name in the place line, or G as now, opens one panel | 4 | Press “John” and G at 1440 | built (246ab483), seen at 1440: John and G open one panel; G with the line scrolled away opens it centered at the window's top (Q58); since the line stays at the window's top (Q85, Checkpoint A), G hangs it under the line's book wherever the reader is (1440, the header away: 7px under the line) |
| FP-03 | A field at the top (“book, chapter, or verse”): typing wins over picking, so “rom 8” offers “Go to Romans 8” at once and Enter goes there | 4 | `test/featherboa-picker.test.js` | built (246ab483), tested |
| FP-04 | It is forgiving (“jn 3 16,” “1 cor 13,” “romans”) with the guesser the 404 page uses | 4 | `test/featherboa-picker.test.js` through `resolveMistypedPath` | built (246ab483), tested: `readTyping` reads the search box's jump first, then the 404 page's guesser |
| FP-05 | “Matthew intro” offers the introduction (E123) | 4 | `test/featherboa-picker.test.js` | built (246ab483), tested; its words queued (Q56), and since Checkpoint B (a3a492dd, Q236) the row reads “Go to Matthew introduction” |
| FP-06 | When what is typed isn't a passage, the last row is “Search for ‘forgiveness’,” and Enter runs it | 4 | Type “forgiveness”; Enter lands on /search | built (246ab483), tested |
| FP-07 | Continue reading is its first row | 4 | After reading Romans 8, open the picker | built (246ab483): “Continue: Romans 8” first, to the verse recorded, and hidden on the page it names (Q59) |
| FP-08 | All 27 books in canonical order, with no groups, fitting the panel with no scrolling | 4 | The panel at 1100 by 700 shows all 27 without scrolling | built (246ab483): 27 books in order, three columns of nine in a panel 640px or wider, Mark under Matthew (e6893f7e); at 1100 by 700 all 27 show without scrolling (the panel 492px tall), in the text face and OpenDyslexic (Q75); a phone's sheet takes the books and the chapters one step at a time, Release Notes at the foot of both (c777e98d; Q187) |
| FP-09 | The chosen book's chapters as a grid, with its introduction under it | 4 | Choose Mark | built (246ab483): Mark's 16 chapters with “Introduction” under them, the book's name heading the grid (Q66) |
| FP-10 | Drafts as today: a book or chapter still being translated is dimmed and still opens, now with “in progress” beside it | 4 | Acts in the grid; its dimmed words still 4.5:1 | built (246ab483), with a draft state in the kit (Q49): Acts 2–28, Revelation, and three introductions dimmed, still opening, “in progress” beside them; the dimmed ink 5.11:1 by day and 5.68:1 on the night panel (measured); a whole draft's tab queued (Q54) |
| FP-11 | No “Read the whole book” row | 4 | Grep: no such label | built (246ab483): no such row (grep) |
| FP-12 | Release Notes at its foot | 4 | The picker's last row | built (246ab483): Release Notes is the picker's last row |
| FP-13 | Keys stay: G opens the picker, / opens Search, and the arrows turn the chapter | 4 | Kept: `test/desk-keyboard-chapter.test.js` green; press each | built (246ab483): G, /, ← →, and [ ] pressed on John 3; `test/desk-keyboard-chapter.test.js` green; Escape empties the field first (Q57), and G in Read View keeps its own picker (Q69) |
| FP-14 | On a phone the picker opens from the chapter's name in the top row, as a sheet rising nearly to the top | 4 | Covered by PH-10 | built (246ab483), by PH-10 |
| FP-15 | “Read” in the header opens the picker panel on a computer with JavaScript | 3, 4 | None; see BP-23 | superseded → BP-23: Read is a link to /read since 516d168a; from 246ab483 it hung the panel under it from 700px; since 2026-12-02 Read opens a menu whose first row is /read (HD-46; 358d8b93) |
| FP-16 | /read becomes the picker at full size, which is also where “Read” leads without JavaScript | 4 | /read at 1440, and Read with JavaScript off | built (246ab483): /read is the emblem, the title, the owner's lede unchanged, and the picker at full size, with no dialog; without JavaScript each book shows its chapters by `:target` (Q62); its frame queued (Q61); redrawn as BP-23 (516d168a): a chapter's frame over the picker, the emblem, title, and lede gone, and Read leads here with JavaScript too; without JavaScript Matthew's chapters show again, which the two-step picker's “Books” had hidden; as Read's menu's first row since 358d8b93 (HD-46) |
| FP-17 | Home has the picker too, as “Choose a passage ▾” on its first screen | 7 | Covered by FR-06 | built (9c94eefe): it opens the picker at 1440 and 390 |
| FP-18 | The license gets its own page, “License,” under About and in the footer, with the owner's words unchanged | 4 | Diff /license's words against /read's license section on `main` | built (de0085a8): its words match /read's on `main` word for word (466) |
| FP-19 | `/read#license`, `#license-terms`, and `#sblgnt-disclaimer` forward to it, because the apps and Study link them | 4 | `test/featherboa-old-addresses.test.js` | built (de0085a8): `test/featherboa-old-addresses.test.js`, and a real load of /read#license-terms on dist lands on /license with the terms open |
| FP-20 | BDR points the apps' link at the new page in a later release; the forwarding covers installed apps meanwhile | 14 | BDR's note in the launch list at Checkpoint B | open |
| FP-21 | The repo's own links to the license move: `LICENSE`, `CONTRIBUTING.md`, `public/llms.txt`, the Terms, and About | 4 | Grep: no `/read#license` left in the repo | built (de0085a8), held by the same test; the records keep the old address as history, and it forwards |
| FP-22 | The rest of /read goes where its subject lives: Continue reading is the picker's first row | 4 | Covered by FP-07 | built (246ab483), by FP-07 |
| FP-23 | “Latest text changes” stays on Home and with Release Notes | 7 | Home's line and /release-notes | built (9c94eefe): Home's line as today, opening the newest note on /release-notes |
| FP-24 | “Ways to read” goes to the front page | 7 | Covered by FR-13 | built (9c94eefe); one row, “Read a book,” since “Read a chapter” was outdated (Q165, ada80946) |
| FP-25 | Read View's card goes with Read View | 4 | /read shows no Read View card | built (246ab483): /read has no cards; “Ways to read” waits for Home (FP-24), and the notes for Phase 7 hold it |
| FP-26 | BVJ's first answer: the rest of /read stays below the picker | 4 | None; see FP-16 | superseded → FP-16 |
| FP-27 | The reading row's search box goes | 4 | No search field in John 3's row | built (246ab483): no search field in John 3's line |
| FP-28 | “Search” (magnifier and word) joins the place line, ordered Search · ‹ › · Notebook, with Study's way in | 4 | The line at 1440 in that order | built (246ab483): John ▾ / Chapter 3 ▾, Search, ‹ ›, Notebook, “Study John 3,” at 1440 with the preview; its order replaced (BVJ, 2026-11-29) → BP-25 |
| FP-29 | The place line's way in to Study named “Open in Study Desk” | 4 | None; see ST-15 | superseded → ST-15 |
| FP-30 | Pressing Search, or /, opens the field in place of the line, reading “Search the LIT, or go to a passage,” with results dropping below, verses first | 4, 6 | Press / on John 3 at 1440 | built (246ab483, f1a6b2af): Search or / opens “Search the LIT, or go to a passage” in place of the line, the field at the line's height (Q67), results below with verses first |
| FP-31 | One way in per page holds (audit U6): a reading page's is the place line's Search, and every other page keeps the header's magnifier | 3, 4 | John 3 has no magnifier in the header; /about has one | built: the magnifier (ec3378b6), and the place line's Search (246ab483); John 3's header has no magnifier, and /about's opens the strip; an article's own box is gone (Q188, ada80946) |
| FP-32 | What search finds and how its results look is “Search”'s: the same rows as /search | 6 | Covered by SE-31 | built (f1a6b2af), by SE-31 |

## Display (DI)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| DI-01 | The tray keeps what changes how the page reads; the rest moves to All settings | 4 | The tray at 1440 with the preview holds only the rows below | built (96b343e1): Text, Size, Line spacing, Justify, Theme, View, then “All settings →”; seen at 1440 and 390, by day and night, in each face; at Checkpoint B a hairline between groups, Line spacing and Theme one outlined row, the chosen choice filled, heavier, and checked (0bccfadc; Q105, Q398); Q398 to Q401 answered (BVJ, 2026-12-01; 4bb899a0): the outlined rows kept, and no words under a switch but a reason; “All settings →” gave way to Keyboard, the shortcuts' switch with its keys folded under it, closed (62b53677, Q492; BVJ, 2026-12-10) |
| DI-02 | Text: Default, Atkinson, OpenDyslexic, each set in its own face; the default keeps the name “Default” | 4 | The tray's Text row | built (96b343e1); the group named “Typeface” at Checkpoint B (BDR's note, Q400) and the chosen face checked (Q398), 0bccfadc; named “Font” with 12 pixels under it (BVJ, Q400: “use Font. And right now it looks like just another option in that stack of options.”; 4bb899a0) |
| DI-03 | Size: four steps, drawn as a small A, four dots, and a large A, in place of S, M, L, and XL | 4 | The tray's Size row | built (96b343e1) |
| DI-04 | To a screen reader the sizes are four labeled choices: Small, Medium, Large, Extra large | 4 | `read_page` on the Size row | built (96b343e1): a radiogroup named “Size” with four radios |
| DI-05 | Line spacing: Normal or Roomy | 4 | Kept: both choices work | built (96b343e1): kit tabs |
| DI-06 | Justify directly under Line spacing, off by default | 4 | Covered by RP-36 and RP-39 | built (96b343e1), with RP-36 and RP-39 |
| DI-07 | Theme: Auto, Light, Dark | 4 | Kept: each choice works | built (96b343e1): Auto (was “System”), Light, Dark |
| DI-08 | The heading is “View,” not “Show” | 4 | The tray's heading | built (96b343e1) |
| DI-09 | View's switches: Footnote letters, Key terms, and Your marks, after the numbers switch (DI-14) | 4 | Each switch works | built (96b343e1): kit switches; Your marks with the preview |
| DI-10 | View's first switch named “Verse numbers” | 4 | None; see DI-14 | superseded → DI-14 |
| DI-11 | “Your marks” merges My bookmarks, My highlights, Notes in the margin, and Hide my marks into one switch, and H still flips it (“Hide your marks (H)”) | 4, 5 | Old keys read or migrated (`test/desk-storage-keys.test.js`); press H | built (96b343e1): one switch over notes in the margin, bookmarks, and highlights (`src/lib/desk-marks.mjs`, every combination tested); H flips it; “Hide your marks” and “Show your marks” |
| DI-12 | It is “Your,” not the proposal's “My,” as the margin's “Your note · verse 5” says | 4 | The switch's label | built (96b343e1) |
| DI-13 | The finer mark choices (only highlights, say) are in All settings | 4 | /settings with the preview | built (96b343e1), then taken off (d2866c97, Q464; BVJ, 2026-12-03): the tray's “Your marks” shows all or none, and a kind turned off alone comes back |
| DI-14 | “Verse numbers” became “Verse and chapter numbers,” the desk's own name for its pane's switch, since it hides the chapters' headings too | 4 | Turn it off with John 3 and 4 loaded | built (96b343e1) |
| DI-15 | “All settings →” at the tray's foot | 4 | The tray's last row | built (96b343e1): a kit plain button to /settings/, on every page; its arrow the kit's, unheard (96af6e7b; CT-27); then taken off with the page (62b53677, Q492; BVJ, 2026-12-10): the foot is Keyboard |
| DI-16 | “Show the Notebook” is the Notebook button itself, on the place line | 4 | No “Show the Notebook” switch in the tray | built (96b343e1): no switch in the tray; a stored `lit-desk-show` “off” reads as shown and is removed once (Q51) |
| DI-17 | The notes' lettering choice is gone with Playpen Sans | 5 | No lettering row anywhere | built (a095c300) |
| DI-18 | No reader loses a setting | 4 | Each `localStorage` key the tray wrote is still read or migrated; /privacy names what is written | built (96b343e1): every key still read, listed in `src/styles/CLAUDE.md`, “The Display tray”; /privacy names `lit-justify` and the changed meanings (Q109, BVJ's yes, 3d8341dd); old settings carried over in headless Chrome, all 16 mark combinations in tests; Read View's verse numbers no longer carry over, by BVJ's choice (Q89, 3d8341dd) |
| DI-19 | All settings: one page every reader can reach from the tray, showing Study's parts only where Study is on (at /settings, BP-19) | 4 | /settings with and without the preview | built (96b343e1): noindex, out of the sitemap and Pagefind; Study's sections only with the preview; a phone's tray leaves out its link (5ebd0963, Q491; BVJ, 2026-12-10); then retired (62b53677, Q492; BVJ, 2026-12-10): each setting is where it is used, and `/settings`, never live, forwards nowhere |
| DI-20 | All settings holds the keyboard-shortcuts switch, required for every reader (WCAG 2.1.4) | 4 | Turn shortcuts off; G does nothing | built (96b343e1): off writes `lit-shortcuts` “off,” and G does nothing; the switch is the Display tray's again, under Keyboard at its foot, with “The keys” folded under it, and not on a phone (62b53677, Q492; BVJ, 2026-12-10) |
| DI-21 | Its other parts: the finer mark choices, backup, and a link to the account pages, which it doesn't replace | 4 | /settings with the preview | built (96b343e1): backup (on /notebook too) and the account link where accounts are open (Q104); the finer choices left (d2866c97, Q464; BVJ); backup left, and Study's settings came: the lexicon, Notebook results in Greek searches, and the paper for sheets (5ebd0963, Q491; BVJ, 2026-12-10); then the page retired (62b53677, Q492; BVJ, 2026-12-10): the account is the header's “Sign in” |
| DI-22 | The Notebook adds the panel's start setting and, last, Delete in bulk | 4 | Covered by NB-25 and NB-27 | built (96b343e1), with NB-25 and NB-27; Delete in bulk left with NB-27 (5ebd0963, Q491); the page retired (62b53677, Q492; BVJ, 2026-12-10) |
| DI-23 | The reader still drags the reading page's lines (the text column, the notes' margin, the Notebook's edge), each with its menu of steps and its own reset (E189) | 4, 5 | Kept: `test/desk-e189-lines.test.js` green | kept in Phase 4 (96b343e1) and part two (2106840a): `test/desk-e189-lines.test.js` green; the notes moved right (RP-10), so the lines are the text's left edge and the edge between the text and the Notebook (Q143) |
| DI-24 | The text column drags only within 45 to 75 characters a line | 4 | Covered by SZ-17 | built (96b343e1), with SZ-17 (Q101, Q102, Q146); Q146 answered (2b0f8e92) |
| DI-25 | “Reset widths” leaves the tray and goes nowhere: each line's own menu is the local reset, and the widths are kept only for the visit | 4 | Grep: no “Reset widths” | built (96b343e1): gone from the tray and the panel; each line's menu keeps its own (Q100) |

## A whole book (WB)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| WB-01 | Chapter View retires into one reading page by “Continuous chapters”; the proposal's switch (Chapter \| Whole book \| Focus), title page, and green numerals in the text are not built | 4 | Covered by the rows below | built (9b7c10ed): no switch, title page, “Read the whole book,” or green numerals; the rows below |
| WB-02 | Every chapter keeps its address and opens as itself (`/luke-3`, `/luke-3#v16`) | 4 | `test/featherboa-continuous.test.js`; open `/luke-3#v16` | built (9b7c10ed): /luke-3 and /luke-3/#v16 open as themselves (`test/featherboa-continuous.test.js`, and seen) |
| WB-03 | With JavaScript, the next chapter loads below as the reader nears it, and the previous one above on a scroll up, as Study's text pane does (`desk-corpus.mjs`, `desk/lit-pane.js`) | 4 | `test/featherboa-continuous.test.js`; scroll John 3 into John 4 and back | built (9b7c10ed, d1160921): below once the last entry's end is within 2.5 windows, above only on a scroll up near the top (wheel, a finger drawn down, ↑, Page Up, Home, Shift+Space); John 2 up into John 1 held the line to 0.5px, nothing above John 1; a jump to the page's end loads one chapter, not the book (d1160921: scroll anchoring off on body too); Study's LIT tab reads on through the same engine (e8b548d2; Q214); Study's LIT tab reads on through the whole New Testament again, the Read page in its book (380cc173; SD-39) |
| WB-04 | The place line and the address follow the chapter in view | 4 | Scroll into John 4: the line and the address say John 4 | built (9b7c10ed): the place line, the address, the title, the phone's “John 4 ▾,” the picker, and Study's link follow the chapter at the reading line (seen at 1440, 820, and 390) |
| WB-05 | Continue reading keeps following the verse at the reading line | 4 | Stop at John 4:10, leave, open the picker | built (9b7c10ed): John 4:10 recorded from John 3's page, in the chapter that holds it |
| WB-06 | It needs no Study, so phones and tablets read straight through too | 4 | At 390 and 820 without the preview, chapters read on | built (9b7c10ed): chapters read on at 390, at 820 in a window, and on an 820 touch tablet, without the preview |
| WB-07 | Without JavaScript a page is one chapter, with the way on at its foot | 4 | John 3 with JavaScript off | built (9b7c10ed): with JavaScript off, John 3 is one chapter with “John 2” and “John 4” at its foot, and Back to top |
| WB-08 | The address changes without adding to the browser's history, so Back leaves the book | 4 | `test/featherboa-continuous.test.js`: `history.length` unchanged | built (9b7c10ed): `replaceState` only, `history.length` unchanged (tested); Back and a reload land on John 4:10 |
| WB-09 | The place line's ‹ › go to the start of the previous or next chapter, loading it first if it isn't on the page, and so do ← → and [ ] | 4 | `test/featherboa-continuous.test.js`; press each | built (9b7c10ed): ‹ › ← → [ ] load the neighbor if needed and land on its heading with focus (tested, and seen) |
| WB-10 | Previous and Next in large type appear at the book's end (“John 1 →” after Luke 24) and, without JavaScript, at each chapter's foot | 4 | The end of Luke 24; John 3 with JavaScript off | built (9b7c10ed): after Luke 24, “John 1” with “Luke 23” back; without JavaScript at each chapter's foot; after a run of drafts the end names none of them again (Acts 1); Next alone at the book's end while the page reads on (BVJ, 2026-12-04, Q480, 4ac720df), both without JavaScript |
| WB-11 | Not one page per book: the chapter addresses stay, for the links already out there and the apps' link files | 4 | `test/link-files.test.js` kept green; no book page built | built (9b7c10ed): every chapter address kept, no book page; `test/link-files.test.js` green |
| WB-12 | Link previews and search entries stay one per chapter | 4 | Each chapter's preview tags and Pagefind entry name it | built (9b7c10ed): each chapter's page keeps its own preview tags and Pagefind entry (Pagefind reads the built pages, one chapter each; a chapter read on into is drawn in the browser only) |
| WB-13 | The whole-book browser tools (Ctrl+F, Read Aloud, page translation, printing a book) were let go on 2026-11-02 (E8) | 4 | None | n/a (record only) |
| WB-14 | Every tool on the page works across chapters: the verse menu, footnotes, key terms, and Study's marks and margin notes | 4, 5 | Use each on a second, loaded chapter | built (9b7c10ed): on a loaded chapter the verse menu (“John 4:7 (LIT)”), footnote popovers and “See in footnotes,” the selection panel, key terms, and reference previews work; with the preview Study's marks and margin notes reach it through `lit:read-on`; from part two (2106840a) Show in Notebook, This verse, the margin footnote with Pin, and “N more notes” do too (checked on John 4 from John 3's page); Print and printing with notes stay with the page's own chapter until Phase 8; the notebook tour, taken on a chapter read on into, acts there since Phase 13 (de9a1e62: all ten steps on John 4 from John 3's page); Study's LIT tab, reading on through the same engine, holds a footnote in its margin and “In the footnotes ↓” on every chapter it loads (e8b548d2) |
| WB-15 | Between chapters, only the next chapter's heading, set close as Study's text pane sets it (“James 2” in Fraunces at about 23px, 32px below the last line, no rule) | 4 | Measure 88px from James 1's last line to James 2's first | built (9b7c10ed): the next chapter's heading in Fraunces, no rule; 75px from James 1's last line to James 2's first with the preview against the record's 88, from Study's pane's values at the page's size (Q84); Study's LIT tab's chapter headings are plain, as the page's (e8b548d2; Q218) |
| WB-16 | The drop numeral goes on the screen | 4 | No drop numeral on any chapter at any width | built (9b7c10ed): no drop numeral on any chapter at any width |
| WB-17 | Paper keeps the drop numeral, since a print is one chapter | 8 | Covered by OS-04 | built (4c6c2447): covered by OS-04 |
| WB-18 | The footnote list and Go deeper leave the reading flow on the screen | 4 | John 3 at 1440: neither sits between chapters | built where Study runs and under 1100: with the preview from 1100px the footnote list and Go deeper leave the flow (Go deeper opens This verse at “This chapter”; 9b7c10ed), which is tinted for a moment as it opens, as the verse's notes are (Q332, approved at Checkpoint B); under 1100 without Study they leave it for Go deeper's sheet or panel (0c4c37ec; Q174); from 1100 without the preview they stay in the flow until Phase 14 puts Study on every computer; a footnote's references, which previewed in the list, preview over the margin footnote on hover (BVJ, 2026-12-05, Q481, d55fb682), and any reference hovered while a panel is open previews over it (Q483, d75346fe) |
| WB-19 | The list stays in the page for printing, and both stay for readers without JavaScript and for Study, which reads them from the chapter's page (`desk/chapter-page.js`) | 4, 8 | JavaScript off shows both; a print shows the list; Study still loads them | built (9b7c10ed): JavaScript off shows both; a print shows the list (in two columns from 4c6c2447); Study reads them from the chapter's page as before |
| WB-20 | Where the Notebook panel runs, they are its Footnotes tab and This verse's “This chapter,” which shows the chapter's Go deeper rows | 5 | The panel with the preview | built (a095c300) |
| WB-21 | A margin footnote's “In the notes ↓” opens the Footnotes tab at its note where the panel runs; elsewhere, the Footnotes sheet or panel (PH-23) | 5 | Press it with and without the preview, at 1440 and 820 | built: where the Notebook panel runs, “In the notes ↓” opens the Footnotes tab at the note, held until Study is up (2106840a); without the preview, from 1100 it goes to the page's list, and under 1100 it opens Go deeper's sheet, or a tablet's panel, at Footnotes with the note marked and focused (0c4c37ec, through `lit:footnote-home`; Q174); its arrow points right (BVJ, 2026-12-01; 4bb899a0) |
| WB-22 | On a phone or tablet the heading's Go deeper opens a sheet (a panel on a tablet) with “Go deeper” and “Footnotes” tabs | 5 | Covered by PH-23 and PH-25 | built (0c4c37ec): covered by PH-23 and PH-25 |
| WB-23 | “Go deeper” sits at the right end of each chapter's heading (not the place line, not the margin) and opens the Notebook on This verse, scrolled to “This chapter” for that chapter | 4, 5 | Press it on James 2's heading | built: Go deeper at the heading's right end on every chapter (9b7c10ed); with the preview it opens This verse at “This chapter” for that chapter (retested with the new tabs, a095c300); without it, from 1100 to the chapter's own Go deeper section, and under 1100 Go deeper's sheet, or a tablet's panel (0c4c37ec; Q174) |
| WB-24 | The Verse and chapter numbers switch hides the headings too; with it off, the chapters run on with an ordinary paragraph's gap, as one long passage | 4 | Turn it off with John 3 and 4 loaded | built (9b7c10ed): numbers off clips each heading to 1×1 and the chapters run on with a paragraph's gap |
| WB-25 | With it off, the headings stay for screen readers and come back into view when a keyboard reaches them | 4 | `read_page` lists them; Tab to one | built (9b7c10ed): the headings stay in the tree for screen readers and come back over the chapter's first line on focus |
| WB-26 | Go deeper hides with its heading and stays in This verse; the place line and the progress line still say where the reader is | 4 | The same, at 1440 | built (9b7c10ed): Go deeper hides with its heading and shows its row (35px) while focused; the place line and the progress line still say where the reader is |
| WB-27 | Footnote letters start again each chapter, as today | 4 | Kept: John 4's first letter is “a” | built (9b7c10ed): kept; John 4's first letter is “a” |
| WB-28 | The Footnotes tab lists the chapter in view | 5 | Scroll into John 4; the tab lists John 4's | built (a095c300): after reading on, the tab lists John 4's 22 |
| WB-29 | A chapter still being translated loads as Study's text pane loads it: a run of drafts in one book is one entry, headed “Luke 23–24” (or “Acts” when the whole book is in draft), saying they are still being translated | 4 | `test/featherboa-continuous.test.js`: drafts as one entry | built (9b7c10ed): a run of drafts is one entry (“Acts 2–28,” or the book's name when all are drafts), saying it is still being translated (tested); its place in the address and Continue reading is Q87; Study's LIT tab, on the same engine, loads a run of drafts the same way (e8b548d2) |
| WB-30 | The draft entry's line about the Greek points to the Notebook's Greek tab | 4 | None; see WB-32 | superseded → WB-32 |
| WB-31 | A draft asked for by name, from the picker or its address, still opens its own page | 4 | Open `/acts-5`, and pick Acts 5 | built (9b7c10ed): /acts-5 opens its own page and reads on into nothing |
| WB-32 | The draft entry's line links to the chapter's Greek in Study, since the Read page's panel has no Greek tab | 4 | Press the line with the preview | built (9b7c10ed): the draft entry's line links to its Greek in Study with the preview only (`draftGreekLink`, tested); where it lands waits on Study's Greek arrival (Q86); in Study's LIT tab it opens the Greek tab beside the LIT tab at the run's first chapter and says so (e8b548d2; Q219) |
| WB-33 | The progress line is kept: a thin green line along the place line's bottom edge, in place of its border, adding no height | 4 | The line's height with and without it | built (9b7c10ed): along the place line's bottom edge, adding no height; since Checkpoint A it stays at the window's top with the line, under the header that comes back (Q85) |
| WB-34 | It fills as the reader moves through the book, measured in verses, so a long chapter counts for more | 4 | Half of Luke's verses read: half full | built (9b7c10ed): by verses through the book (`bookProgress`, tested); Luke 24:53 fills it |
| WB-35 | Screen readers skip it, since the place line names the chapter | 4 | `read_page` shows no progress node | built (9b7c10ed): a pseudo-element on the place line (`header.css`), so no node for a screen reader |
| WB-36 | On a phone it runs along the top row's bottom edge and hides with it | 3, 4 | At 390, scroll down and up | built (9b7c10ed): at 390 the line runs along the top row's bottom edge (`.site-header--reading::after`) and hides with it |
| WB-37 | Printing stays one chapter with its notes, the chapter in view | 8 | `test/featherboa-continuous.test.js`: a print is one chapter; a PDF of John 4 reached from John 3 | built early (9b7c10ed): a print is the chapter in view with its notes (print media, tested); the PDF of John 4 printed from John 3's page holds John 4 alone, its head “John 4” and its foot “litbible.net/john-4” (4c6c2447) |
| WB-38 | “Read the whole book,” the switch, and the title page aren't needed, since any chapter reads on | 4 | None of the three built | built (9b7c10ed): none of the three |
| WB-39 | The introduction keeps its own page (`/mark-intro`) | 7 | Kept: `/mark-intro` at its address | built (2be9767b): `/mark-intro` at its address, its breadcrumb now to chapter 1's |
| WB-40 | “Introduction to Mark →” at the top of chapter 1, and the picker's row under the chapter grid | 4, 7 | Mark 1 at 1440; the picker on Mark | the chapter's side built (9b7c10ed): “Introduction to Mark” at Mark 1's top, above the text; the picker's row built in 246ab483 (`picker__intro`, under the chapter grid); the introduction's side (2be9767b): its breadcrumb points at `/mark-1/` |
| WB-41 | The introduction ends with “Mark 1 →” into the text | 7 | The foot of `/mark-intro` | built (2be9767b): the introduction's foot ends with “Mark 1 ›” into the text, after “‹ Matthew 28”; Q191 |
| WB-42 | Focus retires: neither Read View's (every paragraph dimmed but one) nor the proposal's (the header and place line fading) | 4 | Grep: no Focus code or label | built (9b7c10ed): Focus, `read-mode.js`, `read-mode.css`, and ReadMenu gone (grep), `lit_rm_focus` with them |
| WB-43 | /privacy's line about Focus goes too | 4 | /privacy's text | built (9b7c10ed): /privacy's Focus phrase removed; of the two more Read View clauses (Q88, BVJ's yes), the place clause went in 3d8341dd, and `lit-desk-read-highlights`'s line went with its key on 2026-12-15 (BVJ; Q382), Phase 9 having kept the key in the hide (Q328) |
| WB-44 | Read View still retires as E8 planned: `/read/<book>` forwards to chapter 1, and `#ch-N` to chapter N | 4 | `test/featherboa-old-addresses.test.js`; `test/read-view-retirement.test.js` green | built (9b7c10ed): every book tested; /read/luke/#luke-10-v25 forwards to /luke-10/#v25, and without JavaScript a meta refresh goes to chapter 1 |
| WB-45 | One reading page replaces the 2026-09-30 rule that Chapter View and Read View decide where a new tool goes: a tool about a verse or a word goes on the reading page | 14 | The root `CLAUDE.md`'s "Key Conventions" rewritten at Checkpoint B | built early (9b7c10ed): the root `CLAUDE.md`'s Key Conventions say a tool about a verse or a word goes on the reading page; Checkpoint B reads it again |
| WB-46 | Go deeper names its chapter by where it sits in the heading, adds no height, and works the same at every width (the margin's and the place line's placements were rejected) | 4 | A chapter heading at 1440, 820, and 390: Go deeper is in the heading row, the row is no taller with it, and nothing of it sits in the margin or the place line | built (9b7c10ed): in the heading row at 1440, 820, and 390, the row no taller with it, nothing of it in the margin |

## The phone (PH)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| PH-01 | One row at the top: the emblem (home), the chapter's name as the picker (“John 1 ▾”), and Aa | 3 | At 390, John 1's first verse about 82px down (banner dismissed) | built (782271a5); at 320, 375, and 390, in the text face and OpenDyslexic, the first line 65px down and its verse number 70px; the row's measures queued (Q37), the picker until Phase 4 (Q35) |
| PH-02 | The name “LIT Bible” leaves the reading page's top row; the emblem is the way home | 3 | John 1 at 390 | built (782271a5) |
| PH-03 | A bar at the bottom: Previous · Search · Menu · Next, four 44px targets with a word under each | 3 | The targets measured at 390 | built (782271a5); 44px measured at 320, 360, and 390 in all three faces; its drawing queued (Q38), OpenDyslexic under 360px (Q39) |
| PH-04 | “Previous,” not the proposal's “Back,” which reads as the browser's Back | 3 | The bar's first label | built (782271a5) |
| PH-05 | Both bars hide together on a scroll down and return on any scroll up, one rule, at “Motion”'s timing | 3 | At 390, scroll down and up (this file's Phase 3 notes) | built (782271a5), with an 8px give (Q36) and `scroll-padding` for a link's target (Q40); the feel on a real phone for BVJ |
| PH-06 | This replaces today's one-row toolbar on a phone (audit F3), the round ‹ › beside the title there, and the title row itself | 3 | None of the three at 390 | built (782271a5): none of the three from 320 to 699px, all back at 700; Read View on a phone until Phase 4 queued (Q48) |
| PH-07 | The app banner stays above the row | 3 | Kept: the banner at 390 with an Android user agent | built (782271a5, kept): the banner on top at 360 and 412 with an Android user agent, the row sticking at 0 once it scrolls away |
| PH-08 | The progress line runs along the top row's bottom edge, as on a computer, and hides with it | 3, 4 | Covered by WB-36 | built (9b7c10ed), by WB-36 |
| PH-09 | Search opens the field in place of the top row, results below and verses first | 3, 6 | Press Search at 390 | built (782271a5, f1a6b2af): at 390 the bar's Search opens the field in place of the top row, and “light” lists John 12:36 first; the page stays 390 wide; the results are as wide as the row and end above the bar at the thumb, and the book and type menus show their words whole at 320 (f1a4a1bc) |
| PH-10 | “John 1 ▾” opens the picker as a sheet rising nearly to the top: the typing field first, then Continue reading, the 27 books, the chapter grid, and the introduction | 4 | At 390 | built (246ab483): at 390, “John 3 ▾” raises the sheet nearly to the top at the Large speed, focus on 3 (Q52), and Escape gives focus back to the row |
| PH-11 | The menu is a sheet rising from the bar, not today's panel from the top corner | 3 | Press Menu at 390 | built (782271a5): 526px tall at 390 by 844, the page dimmed (Q46), focus on its × (Q43), Escape back to Menu; one sheet at every width (Q42) |
| PH-12 | Its rows are Read, Learn, and About, each with its own, the current place marked; Study stays off a phone | 3 | At 390 with and without `?desk=on` | built (782271a5), no Study at 390 with or without `?desk=on`; its groups and marks queued (Q44) |
| PH-13 | Then “Get the app” | 3 | The menu's last row | built (782271a5); the sheet's foot queued (Q45) |
| PH-14 | Today's “Continue” button leaves the menu, since Continue reading is the picker's first row | 3 | No Continue in the menu | built (782271a5); Continue reading comes with Phase 4's picker |
| PH-15 | A page without the bar keeps the header's menu button, which opens the same sheet from the bottom | 3 | /about at 390 | built (782271a5), on /glossary and an article at 390; the header's Menu queued (Q47) |
| PH-16 | The verse sheet holds five actions: Copy text, Copy link, Share text…, and Share image… across, with icons, then Copy with footnotes | 5 | Press a verse number at 390 | built (0c4c37ec), changed by Q170 (BVJ 2026-11-28): the sheet is the chips layout with Study's actions absent, so Copy (it copies nothing) opens Copy text, Copy link, and Copy with footnotes beneath it, then Share text… and Share image… in one row of exact halves (the flat two-by-two layout, Q171, is gone); `test/verse-sheet.test.js` |
| PH-17 | The names are the computer's, one name per action everywhere (E39, E111), not the proposal's Copy, Link, Share, and Image | 5 | The labels match the computer's menu | built (0c4c37ec): the names take `labelOf`'s words, the computer's; “Copy” is the opener's name and “Copy text” its first choice (`COPY_CHOICES`, `verse-actions.mjs`; Q170, BVJ 2026-11-28) |
| PH-18 | In OpenDyslexic a label may take two lines | 5 | The sheet at 390 in OpenDyslexic | built (0c4c37ec): a label may take two lines; checked at 390 and 320 in OpenDyslexic at Extra large |
| PH-19 | The selection panel matches, as today | 5 | Select words at 390 | built (0c4c37ec): a finger's selection panel shows the five with Study off, as a verse's sheet does (Q172) |
| PH-20 | Share, revisited: on a phone Share text… and Share image… stand on their own, with no “Share…” group and no Print; the computer keeps Share… with Share text…, Share image…, and Print | 5 | At 390 and at 1440 | built (0c4c37ec): with Study off a finger gets Share text… and Share image… alone, with no Print; a mouse keeps Share… and its flyout (Q172); `test/verse-sheet.test.js`, `share-choices` (renamed in c7d4aa90); unchanged by Q149 |
| PH-21 | A footnote opens as a sheet, as tall as its note needs up to about half the screen; it drags up to full height and scrolls inside, and its word stays marked | 5 | The longest footnote at 390 | built (0c4c37ec): as tall as its note up to 55% of the screen, dragging up to the screen less 48 pixels and back, its words scrolling under a still grip and heading, its word marked (Q173); the longest notes checked at 390 and 320 |
| PH-22 | No “Read the whole note →” | 5 | Grep: no such label | built: no such label (grep, 0c4c37ec) |
| PH-23 | The chapter heading's “Go deeper” opens a sheet for that chapter with two tabs: “Go deeper” (Listen, Read, Key terms, and Book) and “Footnotes” (the chapter's whole list, each note whole) | 5 | John 3 at 390 | built (0c4c37ec): the heading's Go deeper opens the chapter's sheet, “Go deeper” and “Footnotes,” each note whole (Q174); `test/go-deeper-sheet.test.js`; John 3 at 390 |
| PH-24 | A footnote's sheet links to that list | 5 | At 390 | built (0c4c37ec): a footnote's sheet ends with “In the notes ↓,” which opens that list at its note |
| PH-25 | Tablets get the same, drawn as the panel over the right edge | 5 | At 820 | built (0c4c37ec): from 700 to 1099 the same as a panel over the right edge (Q174); checked at 820 |
| PH-26 | Without JavaScript the bar is plain links and doesn't hide: Previous and Next go to the chapters, Search to /search, Menu to the footer's links, and “John 1 ▾” to /read | 3 | At 390 with JavaScript off | built (782271a5), checked at 390 with JavaScript off |

## Search (SE)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| SE-01 | Site 2.0's /search (“Yes to two panes,” in its quieter redraw) is not taken | 0, 6 | /search has no two-pane layout | built (63d07ac0, f1a6b2af): /search is one column, with no two panes |
| SE-02 | The field is the page, with the count at its right end (“75 results”) | 6 | /search for “light” at 1440 | built (f1a6b2af): the field is the page, its count at its right end (seen for “light” at 1440; `resultsCount` tested) |
| SE-03 | The visible title and the instruction go; a “Search” heading stays for screen readers | 6 | `read_page` finds the heading; nothing visible above the field | built (f1a6b2af): an sr-only “Search” heading, nothing visible above the field |
| SE-04 | One row of tabs does the filtering: Scripture, Chapters, Glossary, Articles, Introductions, and with Study on, the notebook's tab (BP-03) and Greek | 6 | /search at 1440, with and without the preview | built (f1a6b2af): Scripture, Chapters (named so since BVJ's call of 2026-11-29), Glossary, Articles, Introductions, and with the preview Notebook and Greek (`visibleTabs`, tested; seen at 1440 both ways); the tabs wrap, and the menus take a line of their own (Q76); since 2026-12-02 the Greek is no tab but a choice over them (SE-33; ad26232d) |
| SE-05 | The notebook's tab named “My Notebook” | 6 | None; overridden by BP-03 | superseded → BP-03 |
| SE-06 | The tabs replace the type filter, its help button, and the list of result groups | 6 | None of the three left | built (f1a6b2af): no type menu, help button, or list of groups; the hidden `#searchbar-mode` select holds the tab |
| SE-07 | Every tab shows its count; a tab with none reads 0 and is dimmed (still 4.5:1, KT-08) | 6 | Search a word with no glossary entry | built (f1a6b2af, d30c03c5): each tab's count; a tab with none takes the kit's `.kit-tab--none` (the draft state's third ink), still opens, and is named “no results” (tested); a query that can only be Greek (Greek letters, a Strong's number, or a command) draws the other tabs unavailable, with the reason under the row (Q77, 20e0fa36; tested); the Greek's count once its tab opens (Q189); such a query turns “English \| Greek” to Greek, “English” unavailable with the reason (SE-33; ad26232d) |
| SE-08 | The page opens on Scripture, or on the first tab with results when Scripture has none | 6 | Search “light,” then a word found only in an article | built (f1a6b2af): `openingTab` (tested), Scripture or the first tab with results |
| SE-09 | “All books ▾” and the sort sit at the row's right end | 6 | /search at 1440 | built (f1a6b2af): “All books ▾” and the sort at the right end, on a line of their own under the tabs at 1440 with the preview or without, since the five tabs take 618 of the column's 647px (Q76); where the Greek is searched they end the line over the tabs, and where that line has no room for them they are one of their own, at the left (BVJ, 2026-12-02: “The ‘All Books’ filter row needs to be left-aligned”; ad26232d) |
| SE-10 | Relevance stays the default (exact forms above related ones) | 6 | Kept: `test/search-core.test.js` green; “liberation” lists its own verses first | built (f1a6b2af): Relevance the default; `search-core.js` and `test/search-core.test.js` unchanged and green |
| SE-11 | The sort's other choice is “Bible order,” today's “Book order” | 6 | The sort menu | built (f1a6b2af): Relevance and Bible order |
| SE-12 | Book headings appear only in Bible order; under Relevance each verse stands with its reference | 6 | Switch the sort | built (f1a6b2af): book headings only in Bible order (`verseRowsHtml`, tested, and seen) |
| SE-13 | Results are reading: each match is the verse in the book face with its reference, the matched word bold with a green underline | 6 | A result row's computed styles | built (f1a6b2af, 563f837b): the verse in the text face with its reference, the match bold with an underline in LIT Green; the Greek tab's hits are rows too, not cards (Q83) |
| SE-14 | No sunshine on a match, since yellow means “yours” | 6 | Grep the search styles for sunshine | built (f1a6b2af): no sunshine in search.css, SearchLayout.astro, or search-rows.mjs (grep) |
| SE-15 | “Chapters” is today's “Topic matches,” avoiding the word “topic” (BVJ, 2026-11-29, in place of “Chapters about it”) | 6 | The tab's label | built (f1a6b2af, 24408884; renamed 92a6bea9): the tab is “Chapters,” and the tray's status line counts “6 chapters,” never “topic”; the tray finds the chapters /search finds, for a word that is only part of a topic too, and a little word (“the”) finds none (Q444, 614cbcbe) |
| SE-16 | On a phone the tabs scroll sideways in one row, with the book and sort menus on a row under them | 6 | /search at 390 | built (f1a6b2af): at 390 the tabs scroll sideways in one row with the page staying 390 wide, and the menus take the row under them |
| SE-17 | A reference goes there: “john 3:16” makes the first row “Go to John 3:16,” and Enter goes there | 6 | `test/search-page-enter.test.js` kept or rewritten | built (f1a6b2af): “john 3:16” answers “Go to John 3:16” first, and Enter goes there (`test/search-page-enter.test.js` rewritten, green) |
| SE-18 | /search carries no passage picker of its own | 6 | /search at 1440 | built (f1a6b2af): no picker of its own on /search |
| SE-19 | With Study on, the second row stays “Open in Study Desk” at the passage | 6 | None; see ST-15 | superseded → ST-15 |
| SE-20 | Over the verses, one line for the chapters: “John 1 is one of 6 chapters about light,” with “See all 6 →” opening that tab | 6 | Search “light” | built (f1a6b2af): “John 1 is one of 6 chapters about light,” and “See all 6 →” opens the tab (`chaptersLineHtml`, tested, and seen); a word that is only part of the topics found is quoted, “one of 4 chapters about ‘forgive’” (Q444, 614cbcbe) |
| SE-21 | The glossary still answers first: when a term matches, one line above the verses, as “Trust is in the glossary →” | 6 | Search “trust” and “logos” | built (24408884, a475a2f3): first, and only when what was typed is one of an entry's own words (its traditional word, a LIT word, or its transliteration), named as the entry writes it, found in SearchBar's term map since Pagefind names /glossary's entries only as sub-results; on /search and in the tray, and after “No results for …” when nothing else matched; seen for “trust,” “pistis,” and “trusting” in both (`test/search-page-lines.test.js`; Q81) |
| SE-22 | Book introductions keep a group of their own, now the “Introductions” tab, so an introduction is never mistaken for scripture | 6 | Search a word found in an intro | built (f1a6b2af): the Introductions tab |
| SE-23 | With Study on, the notebook stays in search: its tab (matches in the reader's own notes), the “Notebook actions” link in the field's row, and “>” in the field offering commands | 6 | /search with the preview; type “>” | built (f1a6b2af, 24408884): with the preview, the Notebook tab (page state, not an address: Q82), “Notebook actions” in the field's row, and “>” listing the notebook's commands where the results go, Enter running the first (`test/search-page-commands.test.js`); in a narrow row “Notebook actions” goes under the field, which keeps its magnifier (f1a4a1bc) |
| SE-24 | The Greek tab shows only where the Greek search runs, with Study on, as today; a Greek word or a Strong's number typed there opens it | 6 | Kept: `test/search-greek-auto.test.js` green | built (f1a6b2af): kept; `test/search-greek-auto.test.js` unchanged and green |
| SE-25 | Underneath, nothing changes: the verse index, Pagefind, and the Greek search (`search-core.js`'s logic) | 6 | Kept: `test/search-core.test.js` unchanged and green | built (f1a6b2af): `search-core.js` unchanged (git diff); the verse index, Pagefind, and the Greek search as they were; 9e (44096928) changed only its console lines (“Study:”) |
| SE-26 | The page links stay, and so do the “Showing results for ‘jerusalem’” note, related forms, and the topics a chapter matched | 6 | Kept: a misspelled search, and “liberation” | built (f1a6b2af): the page links (Q80), “Showing results for “jerusalem.”” on a misspelling, related forms for “liberation,” and the topics a chapter matched, seen |
| SE-27 | “Select” sits at the right end of the tab row, with Study on only | 6 | /search with and without the preview | built (f1a6b2af): Select ends the menus' line, with the preview only (Q76); and the line over the tabs where the Greek is searched (ad26232d) |
| SE-28 | Select puts a box on each row of Scripture and Chapters, and a bar at the foot reads “3 chosen · Add to a sheet… · Cancel” | 6 | Choose three rows | built (f1a6b2af): boxes on Scripture, Chapters, and Greek rows (Q79) while Select is on, and the foot bar “3 chosen · Add to sheet… · Cancel” (no article, as the verse menu's Add to sheet…) |
| SE-29 | A reader who is only looking sees no boxes | 6 | /search before Select | built (f1a6b2af): no boxes before Select |
| SE-30 | One verse still goes to a sheet from its own verse menu | 5 | Kept: Add to sheet… in the verse menu | kept (2106840a): Add to sheet… in the verse menu |
| SE-31 | The results under a reading page's Search and the header's magnifier use the same rows as /search: the verse in the book face, the word bold and underlined, book headings in Bible order | 6 | A row in each of the three places | built (f1a6b2af): the tray under a reading page's Search and the header's magnifier draw /search's rows from `search-rows.mjs` (seen on John 3 and /about); the tray keeps its menus (Q190); Study's Search tab draws them too (e8b548d2; Q229 to Q233, Q239, Q240) |
| SE-32 | Their “See all results →” opens /search on the same tab | 6 | Press it from the Glossary tab | built (f1a6b2af): “See all results →” keeps the tab and the book (`seeAllHref`, tested) |
| SE-33 | The Greek leaves the row of tabs for a choice of its own under the field, “English \| Greek,” wherever the Greek is searched: a line over the tabs on /search and in Study's Search tab, first in the tray's controls (BVJ, 2026-12-01: “We need to do something to make it obvious that there's another search mode available for Greek.”; Q425) | 14 | `test/search-language.test.js`; /search, the tray, and a Search tab in both, and over a reload | built (ad26232d; a Search tab keeps the Greek over a reload, c716f5c5); amends SE-04, SE-07, SE-09, GK-37, Q76, and Q77; approved (BVJ, 2026-12-02: Q425, “yes”) |
| SE-34 | In the search tray a filter in force is the kit's tinted button with the close icon, named by its menu's own word, and “Clear all” a plain one (seen on the way; Phase 6 had taken their styles away) | 14 | `test/desk-e114-reading-links-tray.test.js`; the tray on /articles | built (8a8f49a1) |

## The glossary and articles (GL)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| GL-01 | Articles and book introductions take the reading page's column, margin, and faces | 7 | An article and an intro at 1440 | built (2be9767b): an article's and an introduction's text take the Read page's column, faces, and measure; the introduction's title stays today's (Q97) |
| GL-02 | Site 2.0's choices (the glossary's list in a left column, an article's picture edge to edge, an introduction's headings beside the text) are not taken | 0, 7 | None of the three on the branch | built (63d07ac0); Phase 7 draws the pages; amended (BVJ, 2026-12-01, Q305): the first is taken after all on a computer, with the switch that orders the entries (HD-48; cfcae088) |
| GL-03 | /glossary stays one page, read on, each entry at its anchor, so every `/glossary#faith-trust` link keeps working | 7 | `test/featherboa-old-addresses.test.js`: every entry's anchor present | built (2be9767b): one page; `test/glossary-learn.test.js` holds every entry's anchor on its heading |
| GL-04 | The line at the top reads “Learn / Glossary ▾ / trust,” naming the entry in view | 7 | Scroll the glossary at 1440 | built (2be9767b): the line names the entry in view by its LIT word (Q91) and stays at the window's top (Q93) |
| GL-05 | “Glossary ▾” lists the entries, in place of today's jump list | 7 | Open it; no jump list on the page | built (2be9767b): the list under “Glossary ▾,” a list of links without JavaScript; the jump list is gone |
| GL-06 | ‹ › step from entry to entry | 7 | Press › on the “trust” entry | built (2be9767b): ‹ › step to the next or previous entry and put focus on its heading |
| GL-07 | BVJ's opening words stay at the top | 7 | Kept: the opening diffed against `main` | built (2be9767b): the opening held verbatim by `test/glossary-learn.test.js` |
| GL-08 | The opening's third paragraph describes today's styling, so Claude drafts a replacement for BVJ to approve or rewrite; it stays as written until answered | 7 | BVJ's answer at Checkpoint A | built (ada80946): BVJ approved the draft (Q1) |
| GL-09 | Both orders stay (by the LIT word or by the traditional word), as a switch at the top of the “Glossary ▾” list; the page follows it | 7 | Kept: `test/glossary-sort.test.js` green; flip the switch | built (2be9767b): the switch at the list's top, shown with JavaScript; `test/glossary-sort.test.js` green |
| GL-10 | The copy-link button stays beside each entry's pair | 7 | Kept: press it on an entry | built (2be9767b): “Copy link” in words beside its icon, since copy may not stand alone (Q94) |
| GL-11 | The pair is the headline: “Traditionally” and the traditional word, lighter and gray, beside “In the LIT” and the LIT's word in full weight | 7 | An entry at 1440 and 390 | built (2be9767b) |
| GL-12 | No arrow and no strike-through; today's ink scribble through the traditional word goes | 7 | Grep the glossary's styles | built (2be9767b): no arrow, no strike, no ink scribble; `.entries-strike strong` stays only as Study's hook (the ledger's Phase 9 notes) |
| GL-13 | The gray still meets 4.5:1, like every word on the site | 7 | Covered by NI-10 | built (2be9767b): the traditional word in the second ink |
| GL-14 | The LIT side is as the entry has it: “trust / faithfulness” keeps its slash | 7 | The faith-trust entry | built (2be9767b) |
| GL-15 | Each word on its own line on a phone, as today | 7 | Kept: an entry at 390 | built (2be9767b): under 780px each option on its own line, the slash hidden |
| GL-16 | A note such as “(prepared for sacred purposes)” sits under the word | 7 | That entry at 1440 | built (2be9767b) |
| GL-17 | Where the LIT keeps the traditional word (Demon / demon), the pair still shows | 7 | That entry | built (2be9767b) |
| GL-18 | The Greek spelling beside its transliteration (“πίστις pistis”) comes from the alignment's lemma map, `scripts/lib/glossary-lemmas.mjs` | 7 | Every entry shows its Greek, read at build time | built (2be9767b): from `GLOSSARY_LEMMAS` at build time, every entry matched |
| GL-19 | No entry gains a field, and the apps' glossary feed doesn't change | 7 | The contract guard over `src/content/glossary/`; `test/build-glossary-feed.test.js` green | built (2be9767b): the contract guard empty; `test/build-glossary-feed.test.js` green |
| GL-20 | “Where it appears” moves to the margin, where footnotes sit on a chapter page | 7 | An entry at 1440 | built (2be9767b, a7f24ec5): in the margin from 1100px with Study off, as a chapter's footnotes, the column placed by the chapter's rule; 296 wide, 280 near 1100; the entry growing to hold it (Q92) |
| GL-21 | It carries today's numbers: the total (“N occurrences”) and each rendering with its count, not the drawing's first three verses | 7 | The numbers compared with `main` | built (2be9767b) |
| GL-22 | “Every place →” opens the full list under the entry, as today's folded list does, without JavaScript too | 7 | With JavaScript off | built (2be9767b): checked headless with JavaScript off (`#places-<id>` by `:target`) |
| GL-23 | With no margin (a phone, a narrow window), the list sits under the entry, as today | 7 | At 820 and 390 | built (2be9767b, a7f24ec5): under the entry below 1100px and with Study on; checked at 1099, 390, and 320 |
| GL-24 | Articles and introductions: a Fraunces title, Source Sans 3 at the reading size, and the reading measure | 7 | An article at 1440: faces and measure | built (2be9767b): checked at 1440 and 390, and in OpenDyslexic at Extra large at 320 and 375; at Checkpoint A an introduction's lines and sections' names as an article's (2a713798; Q196) |
| GL-25 | Footnotes go in the margin where a piece has them (none does today) | 7 | Nothing to check until a piece has one | built (2be9767b) as a place, since no article has footnotes (Q98) |
| GL-26 | The author and date share one small line under the title | 7 | An article at 1440 | built (2be9767b): every article's own `author`, with the date; the lead paragraph kept (Q96) |
| GL-27 | Every article keeps its picture, under the title and byline at the column's width, not edge to edge | 7 | All 13 articles at 1440 | built (2be9767b) |
| GL-28 | Tags move to the article's foot | 7 | An article's foot | built (2be9767b) |

## Off the screen (OS)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| OS-01 | Print's faces are the screen's: Source Sans 3 for the text and Fraunces for headings | 8 | A PDF of John 1 from headless Chrome; the fonts it embeds | built (4c6c2447): `pdffonts` on John 1's PDF lists Fraunces and Source Sans 3 alone |
| OS-02 | The size stays 12pt times the reader's text size, refit to Source Sans 3's letter height | 8 | PDFs at the smallest and largest sizes | built (4c6c2447, b56b437a): 12pt times the reader's size, since BVJ found the 12.8pt refit by the letter heights (0.516 over 0.484) “a tad bigger than it needs to be” (b56b437a); John 1 is 7 pages at the smallest size, 8 at the default, and 13 at the largest (Q158) |
| OS-03 | A reader's accessibility face prints as chosen, as today | 8 | Kept: a PDF with OpenDyslexic chosen | kept (4c6c2447): John 1's PDF with OpenDyslexic chosen embeds it, the numeral included; the head and foot stay Fraunces and Source Sans 3 (Q159) |
| OS-04 | Paper keeps the drop numeral: the chapter's number as a drop capital in Fraunces, beside its first lines | 8 | A PDF of John 3 | built (4c6c2447): the chapter's number in Fraunces at softness 100, three lines deep, from `data-print-number`; verse 1's number and the heading row aren't printed (Q155) |
| OS-05 | A running head and a footer, drawn with page-margin boxes, as the Sheets' page numbers are | 8 | A PDF's first and second pages | built (4c6c2447): `@page` margin boxes, their words written per chapter by `src/lib/print-head.mjs`; the glossary and an article carry their title alone (Q160) |
| OS-06 | The head reads the passage (“John 1”) and “Liberation and Inclusion Translation” | 8 | The PDF's text | built (4c6c2447): “John 1” at the top left and “Liberation and Inclusion Translation” at the center, on every page |
| OS-07 | The footer carries the address (“litbible.net/john-1”) and the license's credit line (`LIT_CREDIT_LINE`, unchanged) | 8 | `test/lit-credit.test.js` green; the PDF's text | built (4c6c2447): “litbible.net/john-1” over `LIT_CREDIT_LINE`, unchanged; `test/lit-credit.test.js` green |
| OS-08 | A browser that can't draw page margins prints neither, so the credit line and address still print once at the end, as today | 8 | Kept: the end notice in the printed HTML | kept (4c6c2447): the end notice prints in every browser, so Chrome shows the credit twice (Q154); with the SBLGNT's one sentence under it since the notice left (6a4e501b; Q433) |
| OS-09 | The SBLGNT notice still prints after the text | 8 | Kept: a PDF of John 1 | superseded (BVJ, 2026-12-01, Q285: “let's go ahead and only have the short version that's in the footer. The full version can live on /license.”; 6a4e501b): its one sentence prints with the credit, the addresses it links written out; until then kept (4c6c2447): John 1's and Ephesians 5's PDFs end with the SBLGNT notice |
| OS-10 | Page numbers follow the Sheets' rule: page 1's centered at the foot, then at the top right | 8 | A PDF of three pages | built (4c6c2447): page 1's number centered at the foot over the address and the credit, then at the top right from page 2 (Q157) |
| OS-11 | Footnotes print after the chapter, whole, in two columns | 8 | A PDF of John 1 | built (4c6c2447): after the chapter, in two columns (Q156) |
| OS-12 | No script that rebuilds the page into sheets before printing (Paged.js) | 8 | `package.json` has no such dependency | built (4c6c2447): no such dependency (`test/print-head.test.js`) |
| OS-13 | No note is cut, and no “Continues at…” | 8 | A PDF of the chapter with the longest note | built (4c6c2447): Ephesians 5's note bb, the corpus's longest (3,904 characters), runs whole from the second column of page 5 onto page 6, with no “Continues at” (Q156) |
| OS-14 | The verse image: the verse in Source Sans 3 | 8 | `test/verse-image.test.js` rewritten; an image of John 1:5 | built (60952c32) |
| OS-15 | The image's reference stays in Fraunces, as a heading | 8 | The same image | built (60952c32); a canvas can't set Fraunces's softness and wonk, so the reference draws at the font's defaults |
| OS-16 | One small line under the verse: the emblem and “John 1:5” (Fraunces) at the left; “Liberation & Inclusion Translation” over “litbible.net/john-1” (Source Sans 3) at the right | 8 | The same image, Square and Story | built (60952c32) |
| OS-17 | The address is kept, the link back the license's social-media exception asks for | 8 | The same image | built (60952c32) |
| OS-18 | The green bar goes; the emblem is the green | 8 | The same image | built (60952c32) |
| OS-19 | Inter leaves the image | 8 | `test/featherboa-fonts.test.js` covers `verse-image.js` | built (60952c32): the fonts test's `LATER` map no longer lists it |
| OS-20 | The rest stays: Ink and Paper, Square and Story (Story the same layout, taller), the one button that asks each question in turn, the text as large as fits down to a readable floor, and nothing stored | 8 | Kept: each choice makes an image | built (60952c32): Ink and Paper take Featherboa's two colors (Q22); the readable floor kept |
| OS-21 | A sheet printed from Study uses this same page: the same head, faces, and footer | 8, 11 | PDFs of a sheet's two copies | Phase 8's part built (4c6c2447); a sheet's paper, Copy, saved files, and slides take the screen's faces (571192f0); PDFs of a four-page sheet's two copies, printed from /sheets on Letter and A4 (330e4d72), are in the screen's faces with page numbers by the Sheets' rule, as a chapter's paper is, and break where Study's page of the sheet does, save where the leader types (Q345); and a chapter's running head and footer (298e6ebc): the sheet's name at the top left of every page, cut at a word's end to 72 characters, and the credit line across the foot, page 1's number over it, later pages' numbers at the top right, with no translation's name and no address (Q362). Study's page draws them where they print, and a rename changes the head in place. PDFs of James 2's two copies printed from Study's row on Letter and A4: the head on every page, the credit at the foot (Letter's ends 13.1pt above the paper's edge, A4's 9.7pt), and each page beginning with the words Study's page begins it with. Copy, the saved files, and the slides carry neither |
| OS-22 | Leader and participant copies differ in content, never in look | 11 | The same two PDFs | built on screen (d8d96e1a): the copies bar's two copies differ in what they hold (the participant's leaves out Leader only parts, answers, and the leader's line, and draws a blank as its line); checked (330e4d72): the two PDFs differ only in what they hold (the leader's line, Leader only parts with their tag, answers, a blank's words), in one look |

## Four places: the header (HD)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| HD-01 | Read, Study, Learn, and About, the current one underlined in green (the mark's green) | 3 | The header at 1440 on a page in each place | built (ec3378b6); widths measured in three fonts: 700px, 900 in OpenDyslexic, 1100 with Study |
| HD-02 | The black “Read” button goes: Read is a place like the others | 3 | No filled button in the header | built (ec3378b6); since 2026-12-02 it opens a menu as the others do (HD-46; 358d8b93) |
| HD-03 | Read opens the passage picker, as “Finding a passage” decided | 3, 4 | None; see BP-23 | superseded → BP-23 (516d168a); until then built (246ab483), by FP-15, a link to /read without JavaScript and under 700px (Q24); since 2026-12-02 a menu whose first row is /read (HD-46; 358d8b93) |
| HD-04 | The proposal's “Read View becomes a whole-book switch” falls away, since every chapter reads on into the next | 4 | No such switch built | built (9b7c10ed): no such switch |
| HD-05 | Learn, Study, and About open menus, and keep their ▾ | 3 | `test/header-menus.test.js` rewritten; each menu at 1440 | built (ec3378b6) |
| HD-06 | No address changes, so no page gathers Learn's or About's pages for the word to lead to | 3 | No /learn page; `npm run check:links` passes | built (ec3378b6) |
| HD-07 | Study's rows are the Study sidebar's places: Scripture, Notebook, Sheets, and Collections | 3, 9 | Study ▾ at 1440 with `?desk=on` | built (ec3378b6); Scripture opens /study/ since Phase 9c (426417d0); Labels is a fifth row since 2026-12-29 (E338) |
| HD-08 | So the decisions that assumed a Study menu hold: “New” beside a Study feature, “Take the tour” for a first-time visitor, and sheets within reach from any page | 3 | Covered by NX-27 and NX-22 | NX-27 built (ec3378b6); NX-22 queued (Q26) |
| HD-09 | “Help for study tools” leaves the menu for the foot of Study's sidebar | 3, 9 | Study ▾ has no Help row; covered by SD-45 | built (426417d0): Help has left the Study menu; it is the sidebar's Help (Q25), and since 2026-12-22 About's last row too, as the site's help page (Q494) |
| HD-10 | The name in the header is always “LIT Bible,” reversing E138 (the full name where it fits); the script that chooses between the two retires | 3 | `test/header-title.test.js` retires with the script; the header at 1440 and 1024 | built (ec3378b6) |
| HD-11 | The full name stays in every page's tab title | 3 | Kept: each page's `<title>` | built (ec3378b6, kept) |
| HD-12 | The right end always holds Aa and the account (“Sign in” until a reader signs in) | 3 | The header at 1440, signed out and in | built (ec3378b6); the entry from 700px (Q29) |
| HD-13 | The magnifier is there on every page but the Read page, whose Search is on its place line (one way in per page) | 3 | /about and John 3 at 1440 | built (ec3378b6); on a page with its own box it goes to that box (Q30); /read is a Read page since BP-23 (516d168a), so none there either (Q64 superseded) |
| HD-14 | Every page but Home has one line under the header that names the page, its one or two main commands at the right (“Learn / Glossary ▾ / trust,” “About / Contact”) | 3 | Each page at 1440; none on Home | built (ec3378b6); each page's commands with its phase |
| HD-15 | The Read page's place line is this line | 4 | Covered by RP-29 | built (246ab483), by RP-29 |
| HD-16 | A part with ▾ is a menu of what sits beside the page: “Glossary ▾” lists the entries | 3, 7 | Covered by GL-05 | built (2be9767b): “Glossary ▾” lists the entries |
| HD-17 | On Study, the title row is the line: “Fold sidebar” at its left, then “Study / Sheets ▾ / Advent 2 handout,” then the pane count and Full screen at its right | 9 | Study at 1440 with a sheet open | built (426417d0, 2b60bc6b): “Study / Scripture”; a sheet's “Study / Sheets ▾ / Alpha study” and a collection's alike, seen at 1440 on dist; the tab's title names the place (Q314, 44096928); a long name ends in an ellipsis before the count, and a window too narrow for the row wraps it, so no word lies over another (c5563807; Q448); the sidebar starts folded where a pane beside it would be under 280px (Q448, 0766974b); “Fold sidebar” left the line for the sidebar's top, an icon alone (BVJ, 2026-12-02, E257; 5a348761) |
| HD-18 | “Sheets ▾” lists the reader's sheets and “Collections ▾” their collections, so a reader switches without the sidebar | 9, 11 | Fold the sidebar; switch sheets from the line | built: the line's menu lists the ten most recent, then New sheet… (or New collection…) and All sheets (or All collections), the lists being places of Study since f8017c62 (Q351); a collection's place in 11e, its line “Study / Collections ▾ / <its name>,” the menu on the group as on a sheet's line (Q369), each line opening here (`test/desk-study-places-dom.test.js`, 53364dcf) |
| HD-19 | Scripture, Notebook, and Trash list nothing, so their line reads plainly (“Study / Notebook”) | 9 | Each place's line at 1440 | built (426417d0, 2b60bc6b): “Study / Notebook” and “Study / Trash,” seen at 1440 on dist; the help page's line is Q245's |
| HD-20 | Study's line adds no height, since the row is there already | 9 | The title row's height against `main`'s | built (426417d0): the site's header on /study |
| HD-21 | A sheet's own row (its name, “saved,” Print…, Share…, and Present) stays with its pane; alone, the sheet's name shows in both | 11 | A sheet alone and beside another at 1440 | built (dab8ce83): the row is the sheet's pane's own (`sheet-row.js`), its name in Fraunces, then Print…, Share…, Present, and More, on one line alone at 1440 (1,145px wide), beside a pane at 1440 (819px), and with two panes at 1100 (519px); the title row names the sheet too (“Study / Sheets ▾ / Trust that acts”), alone or beside a pane; “saved” is beside the copy tabs, where ST-59 puts it (Q349) |
| HD-22 | A page in no menu marks no place: Privacy, the Terms of Use, the account pages, and the 404 page | 3 | Each at 1440: nothing underlined | built (ec3378b6); the pages the record doesn't place queued (Q27) |
| HD-23 | A menu's names match the pages they open; Study's: Notebook, Sheets, and Collections, without “My” | 3 | `test/featherboa-labels.test.js`; each menu's rows | built (ec3378b6) |
| HD-24 | About's rows: The LIT, Commitments, The Collective, Apps, Release Notes, Support, and Contact | 3 | None; overridden by BP-04 | superseded → BP-04 |
| HD-25 | /about stays as it is, at its address, and its row is “The LIT” (not “About the LIT” or the proposal's “The translation”) | 3 | Kept: /about's words unchanged; About ▾'s first row | built (ec3378b6, kept) |
| HD-26 | A page's own heading stays as written (“So… who am I?”, “Contact me”); the line under the header carries the matching name | 3, 7 | /about and /contact at 1440 | built (ec3378b6) |
| HD-27 | Courses joins Learn when a course opens; until then /courses is in no menu | 3 | No menu links /courses | built (ec3378b6) |
| HD-28 | Release Notes is every text change, and the What's New page everything else (site and app updates, feature releases, launches) | 7 | /release-notes and /whats-new's entries | built (1253bf85) |
| HD-29 | Release Notes sits at the foot of Read's picker as well as under About | 3, 4 | The picker's foot and About ▾ | built: About ▾ and the footer (ec3378b6), and the picker's foot (246ab483); Read's menu and Read's group everywhere since 358d8b93, About's no longer (HD-47) |
| HD-30 | The What's New page has no row of its own | 3 | No menu has a What's New row | built (ec3378b6) |
| HD-31 | A menu carrying a “New” mark ends with “See what's new →” | 3 | Mark a menu with a news entry, at 1440 | built (ec3378b6), tested with entries; the list is empty |
| HD-32 | An app update marks About's Apps row | 3, 7 | An app-update entry marks Apps | built (ec3378b6), tested with an Apps entry; retired (bf09f2de): the apps' page is Read's (BVJ, 2026-12-01; Q417), and Read has no menu to mark, as `news.mjs` says; an app update marks Read's Apps row now that Read has a menu (358d8b93) |
| HD-33 | The footer links the What's New page | 3 | The footer at 1440 | built (1253bf85) |
| HD-34 | The launch window introduces the What's New page when it opens | 14 | Covered by NX-33 | built with NX-33 (b181c26c) |
| HD-35 | On a phone the menu sheet lists Read, Learn, and About, each with its rows, the current place marked, then “Get the app”; Study stays off it | 3 | Covered by PH-12 and PH-13 | built (782271a5), by PH-12 and PH-13 |
| HD-36 | The footer takes the same four groups and names, plus Privacy, the Terms of Use, and the newsletter | 3 | The footer at 1440 and 390 | built (ec3378b6); seen at 1440, 820, and 390 (Q33); the marks under “Stay informed,” and the line with Search along the bottom (HD-49); the line 32px under what is over it (124de1df, Q469; BVJ, 2026-12-03) |
| HD-37 | Learn and About get no Study-style frame: the sidebar, its places, and their panes stay Study's alone, and still no page gathers Learn's or About's pages (BVJ, 2026-11-29; HD-06 holds) | 9f | No /learn page and no sidebar outside Study's pages; `npm run check:links` passes | built (96488cc3): no /learn page and no sidebar outside Study's pages; `npm run check:links` passes |
| HD-38 | On a page in Learn or About, the place's name in the line under the header is a menu of the place's pages (“About ▾ / License,” “Learn ▾ / Glossary”), amending HD-14's plain place; Read's line, Study's title row, and a page in no place don't change | 9f | `test/places.test.js` (`list`); each kind of line at 1440 | built (96488cc3): `placeOf()`'s `list` in `test/places.test.js`; the plain line (/license, an article) and both contents lines (/about, /glossary) at 1440 on dist; by the same rule Read's pages now: “Read ▾ / Scripture” on /read, “Read ▾ / Apps,” and “Read ▾ / Release Notes”; a chapter's and an introduction's lines keep their picker (358d8b93) |
| HD-39 | The list is the header menu's: the same rows, names, and order from `src/lib/places.mjs`, the page's own row marked, and under an article Articles' row (“Learn ▾ / Articles,” Articles still the link up) | 9f | The built-page test: every Learn and About line's rows against the header menu's | built (96488cc3): the built-page test holds every Learn and About line's rows to the header menu's; under an article Articles is marked |
| HD-40 | Where the page's own name is already a menu of its parts the line has both (“About ▾ / The LIT ▾ / About this site,” “Learn ▾ / Glossary ▾ / trust”), one open at a time, and the contents line works as before | 9f | `test/place-list.test.js`; `test/contents-line.test.js` unchanged; /about and /glossary at 1440 | built (96488cc3): `test/place-list.test.js`; `test/contents-line.test.js` and `test/glossary-learn.test.js` each changed one regex, for the shared `name`; /about at 1440 by day and night, one list open at a time |
| HD-41 | The list is the same on a phone, hanging from the line's own edges; it has the header menus' keys, and without JavaScript it is a native disclosure of links; the menu sheet is unchanged | 9f | `test/place-list.test.js` (the keys, Escape's focus); the two contents lines at 320, 360, and 390 in the three faces; one page with JavaScript off | built (96488cc3): the keys and Escape's focus in `test/place-list.test.js`, and walked on dist; the two contents lines at 320, 360, and 390 in the three faces, one row 37px tall with no sideways scroll (the part in view's room is Q306); without JavaScript, native disclosures of links; Q306 answered (BVJ, 2026-12-01; ce7457a1): the part in view goes where fewer than about six of its letters would show |
| HD-42 | Four of About's pages have a rail of About's pages, built before launch: The LIT (/about), Commitments, License, and The Collective, on a computer from 1100px; narrower there is none, and “About ▾” is the way | 9f | `test/places.test.js` (`rail`: those four and no other); the built-page test; each page at 1440, 1100, and 820 | superseded → HD-48 (BVJ, 2026-12-01, Q305; cfcae088); until then built (96488cc3): `placeOf()`'s `rail`, those four only (`test/places.test.js`); the built-page test; each page at 1440, 1100, and 820 on dist |
| HD-43 | The rail is the reading page's 220 quiet side at the page's left: plain links in the controls' face listing all of About's pages as the menu does, the page's own marked as a menu's row is (never the sidebar's tint and green bar), staying in view under the header and the line; it never folds and stores nothing | 9f | The rail at 1440 by day and night, scrolled; no `kit-row--side` on it | superseded → HD-48 (BVJ, 2026-12-01, Q305; cfcae088); until then built (96488cc3): all eight rows (Q304), seven since the apps' page moved under Read (bf09f2de; Q417); the rail at 1440 by day and night; no `kit-row--side` |
| HD-44 | The rail adds navigation and changes no words: each of the four pages keeps its text, headings, anchors, and approved layout (/about's essay and contents line, Commitments' grid, the Collective's moving row, License's column), its content in what is left beside the rail, centered in the window where there is room | 9f | Each page beside a capture from before, above and below 1100; `git diff` shows no change to the pages' words; `/license`'s three anchors and /about's four | superseded → HD-48 (BVJ, 2026-12-01, Q305; cfcae088); until then built (96488cc3): no word of the four pages changed; under 1100px each is today's to the pixel (1099, 820, 390); above, /about, /license, and the Collective stay centered, and Commitments moves right for the rail (Q305) |
| HD-45 | Beside the rail, the pages' rules that count the window (Commitments' grid, the Collective's moving row) count their own room instead, with the same numbers, and the pages are unchanged under 1100px | 9f | Both pages at 1100, 1280, and 1440 at the smallest and largest sizes in the three faces: no sideways scroll, no text column under 45 characters | superseded → HD-48 (BVJ, 2026-12-01, Q305; cfcae088); until then built (96488cc3): Commitments' grid has `@container` twins (two columns from 1100 to about 1215px, three above); the Collective's moving row lies inside its essay column and has none (Q305); the four pages at 1100, 1280, and 1440 at the smallest and largest sizes in the three faces: no sideways scroll, and no reading column narrower than without the rail but at 1100 in Atkinson at Extra large (/about 77 characters rather than 84) |
| HD-46 | Read opens a menu too: Scripture (/read), Apps, and Release Notes (BVJ, 2026-12-02: “I'm thinking the Read in the header nav should have a menu that opens as well.”), reversing Q169's link and HD-02's; “Scripture” is Claude's choice of BVJ's three names (Q429) | 14 | `test/places.test.js`, `test/header-menus.test.js`; the header at 700 to 767 and 1440, the menu sheet, and the footer | built (358d8b93): the name takes the place of “Books” wherever the page had that (Q290), and on a chapter or an introduction the menu marks Scripture |
| HD-47 | Release Notes is in one place in the menus and the footer: Read's (BVJ, 2026-12-01: “Release notes is under both Read and About in the footer nav. It should only be under one.”; 2026-12-02, in Read's menu) | 14 | `test/places.test.js`; the footer and the menu sheet | built: About's alone (03515992), then Read's alone (358d8b93) |
| HD-48 | A rail shows its page's own contents, not About's pages (BVJ, 2026-12-01, Q305: “I know that's changing a decision.”): The LIT's sections, the podcast's seasons from where the cards start, in place of the line of seasons, and the glossary's entries under the switch that orders them; none on Commitments, License, the Collective, Release Notes, Support, or Contact (supersedes HD-42 to HD-45) | 14 | `test/contents-rail.test.js`; the three pages at their widths, by day and night, in the three faces, without JavaScript | built (cfcae088): `ContentsRail.astro`, `contents-rail.*`, `about-contents.mjs`, and `GlossaryOrder.astro`; from 1100px, the glossary's from 1200 (1320 in OpenDyslexic at Extra large); Q432 |
| HD-49 | The footer's marks go under “Stay informed,” and the line with Search runs along the bottom (BVJ, 2026-12-02, choosing the third of three mockups: “c”; Q397) | 14 | `test/footer-app-marks.test.js`; the footer at 1280, 1100, 820, 390, and 320, at night, in OpenDyslexic at Extra large, and on /unsubscribe, /apps, Home, a chapter, and Study | built (65e5fef6): the marks follow the newsletter, beside the groups from 1100px and under them below that; the line is last and a landmark of its own, “More pages”; /unsubscribe has the marks alone |

## The front page (FR)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| FR-01 | A fourth direction built from today's decisions, in place of “Three front doors”' A, B, and C: A's words in B's layout | 7 | Covered by the rows below | built (9c94eefe); B's layout rethought in four rounds of mockups (BVJ, Q162; FR-20) |
| FR-02 | The first screen opens with BVJ's claim and question (“The Bible is a library of sacred literature from oppressed & marginalized communities. So why do we translate it to justify more trauma, authoritarianism, and exclusion?”) in large, light Fraunces | 7 | Home at 1440 and 390 | built (9c94eefe): the claim at the Headline size, the question at Title; on a phone both follow the column's width (Q162); both Fraunces 300, the claim 34 to 66px and the question 22 to 34, indented (96b1a463; FR-20) |
| FR-03 | Under it the full name (“Introducing the Liberation & Inclusion Translation of the Christian Scriptures”), since the header always says “LIT Bible” | 7 | Home at 1440 | built (9c94eefe); in three parts, the LIT's the largest thing on the page (96b1a463; FR-20) |
| FR-04 | After that, “A Bible that's FOR everyone” (BVJ's addition, in BVJ's capitals) | 7 | The words and capitals as written | built (9c94eefe); “for” in italics, its own line's font and size, not capitals (BDR's E244; BVJ, 2026-12-01: “Not all caps.”; fc6ee034) |
| FR-05 | “Read John 1,” the page's one filled button | 7 | One filled button on Home | built (9c94eefe): `test/home-front.test.js` |
| FR-06 | “Choose a passage ▾” opens the picker | 7 | Press it at 1440 and 390 | built (9c94eefe): checked at 1440 and 390 |
| FR-07 | “Continue: Romans 8” for a returning reader | 7 | Read Romans 8, then open Home | built (9c94eefe): hidden until a record exists; with Romans 8 recorded, “Continue: Romans 8”; nothing to forget |
| FR-08 | A quiet “Latest change” line under the buttons, as today | 7 | Kept: the line links the latest release note | built (9c94eefe): the newest note's date and places, linking it, as today |
| FR-09 | Beside them, John 1:1–5 drawn by the Read page itself, with the “Conversation” note in the margin | 7 | Home at 1440: the passage comes from the Read page's own code | built (9c94eefe): `ChapterText.astro`, the Read page's own; footnote a open beside the text where the text keeps 45 characters beside it (from 1360px at Medium; a container query per face) and under it elsewhere (Q163, Q164); headed as the Read page's card heads a footnote, its word and verse read at build (5c3653c3, Q410); a letter shows its own note in the card where the card stands beside the text (BDR's E245; Q164; 57e22007), the two moving together as the window narrows, still side by side (BVJ, 2026-12-01) |
| FR-10 | The letter, whole (“Hi there. I'm Brandon.”), as today, ending “One Greek word at a time,” which leads into the pairs | 7 | Kept: the letter's words diffed against `main` | built (9c94eefe): every line as on `main`, at the reading width (Q166); its last four lines Fraunces 300 at 26px (BDR's E247; Q166; 9ee73730) |
| FR-11 | “One Greek word at a time”: three pairs, faith, salvation, and righteousness, each drawn as the glossary draws an entry's head, worded as its entry (`faith-trust`, `salvation-liberation`, `righteousness-justness`), and opening it | 7 | Each pair's words match its entry, and each opens it | built (9c94eefe): `GlossaryPair` and `GlossaryGreek`, the glossary's own, each opening its entry; “Traditionally” always over “In the LIT” on Home (BDR's E248; 9ee73730); since 2026-12-05 twelve pairs in four sets of three, a row a phone swipes and a computer's moves on every ten seconds, with Pause and dots (Q487; `test/home-terms.test.js`); on a phone each pair on a card that grows into place and lifts as the reader swipes, the first and the last peeking one way (Q488); two across on a tablet held upright, three held sideways (Q489) |
| FR-12 | B's first pair, Word → Conversation, isn't taken: it has no entry, and John 1 shows it on the first screen | 7 | Three pairs only | built (9c94eefe) |
| FR-13 | Three panels in /apps' colors: the apps (cobalt) and the podcast (red), the “Ways to read” /read hands to the front page, and, on a computer, Study (forest), offering “Take the tour” to a first-time visitor | 7 | Home at 1440 with and without the preview, and at 390 | built (9c94eefe): three panels, four with the preview; at 1440, 1000, 820, and 390 (Q165, Q167); Study's button says “Study John 1” (Q185) and the apps' “Get the app” (Q181) (ada80946); at Checkpoint B in teal, clay, and plum, their titles white (1b14c08c; Q395); since Q395 (BVJ, 2026-12-01: “Forget all the colors. … have the cards match the cards elsewhere on the site (except /apps)”; 9ee73730) three cards like the site's others, the apps, Study on a computer, and the podcast, each title a question (E249, E250) |
| FR-14 | The questions as a list, their pictures gone: four of today's six (the values, who is translating, who keeps it going, and the work shown) | 7 | Home's questions | built (9c94eefe): the four as on `main`, with no pictures; the first one's link says “Read the Commitments” (BDR's E251; 9ee73730); drawn as cards with tinted buttons, the second rewritten by BVJ (E263; c05d80c1) |
| FR-15 | No green band, save a launch's, under the first screen for its set time | 7, 14 | Home with and without the launch's band | no green band built (9c94eefe); a launch's band reads its words and last day from `src/lib/launch.mjs` (b181c26c), none yet (Q4, Q5) |
| FR-16 | Left out: the conversation, and the Luke 3:4–6 after it | 7 | Neither on Home | built (9c94eefe); the passage's leaving confirmed (BVJ, 2026-11-29, answering the docs audit: “Luke 3 doesn't need to be on the front page”) |
| FR-17 | Left out: C's book list, since “Choose a passage” opens the same picker and /read is the picker at full size | 7 | No book list on Home | built (9c94eefe) |
| FR-18 | Left out: “This Sunday,” until the site has the lectionary data the apps already have | 7 | None on Home | built (9c94eefe) |
| FR-19 | Left out: B's /apps headline, and A's green band holding the name | 7 | Neither on Home | built (9c94eefe) |
| FR-20 | Home's opening is BVJ's pick from four rounds of mockups (2026-12-01: “I like number 1,” “Yes, record it”; Q162; BDR's E241 to E243): the claim and the question at the left, the name across the page in three parts with “Liberation & Inclusion Translation” the largest thing on it, the buttons and “Latest change” level with its foot from 900px, then the passage and its note at the full width | 14 | `test/home-front.test.js`; 280 to 1920 in three faces and the reader's sizes, by day and night | built (96b1a463); the name with Fraunces's wonk, BVJ's pick of the mockup with it and without (2026-12-02, Q241: “I like the wonk for Q241”; 2f263ac7): one line from 900px, two from 480, three on a phone; since 2026-12-02 two lines wider than 600px, the first as wide as the column, and three at 600 and narrower (BVJ: “At 600, it should break to 3 lines,” “Keep it”; Q451; 441d9b2d), with as much room over John 1 as over the name (“add some space before the John 1 passage”; 71e7d88c), 96px each (“More space both above and below the name band”; b9559059) and 64 on a phone, under 480px (“Yes, 64 on phones”; “the spacing break should be narrower than 600, not wider”; “Yes, 480”; e2ac5074), the name larger there (“bump the font size a bit on mobile”; 5371a36e); since 2026-12-03 BVJ's version (Q460, from BDR's E258 to E260): all of it centered, the claim and the question at 500 on a gray band the window's width, the name's large part in three lines (the column's width on a phone, two thirds of it from 480px), the line under it at the size of “Introducing the” and underlined by hand in LIT Green, the kit's larger buttons, no John 1 and no note, and a thin line before the letter (“build it”; d60e4c18); since 2026-12-04 a short hairline over each of the three terms, where their words start, half a card's width across and a third stacked (Q473; “add it to featherboa”); since 2026-12-10 the line under the name stands apart, 48px under it and a third larger than “Introducing the” as far as one line holds, never smaller (BDR's E317; BVJ: “build the mock”) |

## The Study Desk (SD)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| SD-01 | The Notebook, Sheets, Collections, and the Study Desk become one workspace: the site's header, a sidebar of the reader's things, and scripture beside the work, in panes of tabs | 9 | Covered by the rows below | the frame built (426417d0); the places become the page's own in 9d |
| SD-02 | “Study and its places” changes this section: the page is “Study,” the Notebook, sheets, collections, and the Trash open as places, and what follows holds for Scripture's panes | 9 | Read with ST-20 | the frame built (426417d0); the places become the page's own in 9d |
| SD-03 | The workspace keeps the name “Study Desk,” settling what “Controls” left open, and its ways in keep “Open in Study Desk” | 9 | None; see ST-02 and ST-15 | superseded → ST-02 |
| SD-04 | The site's ordinary header replaces the desk's own, reversing BVJ's 2026-10-21 decision; one header everywhere marks where the reader is | 9 | Study at 1440 shows the site's header; `SiteHeader`'s `deskTitle` gone | built (426417d0): the site's header on /study; with the title row 116px (80 and 36), as the header and the command row were, at 1440 and 1163, day and night |
| SD-05 | The title row starts with “Fold sidebar” (icon and word) | 9 | Study at 1440 | built (426417d0), then superseded by E257 (BVJ, 2026-12-02): the sidebar's own, an icon alone at its top, “Fold sidebar” or “Open sidebar” on hover and as its name (5a348761); `test/desk-sidebar.test.js` |
| SD-06 | The title row's heading, “Study Desk” | 9 | None; see HD-17 | superseded → HD-17 |
| SD-07 | At the title row's right, “Panes 1 2 3” and “Full screen” (the browser's own, E43) | 9 | Press Full screen; Esc leaves it | built (426417d0): the title row reads “Study / Scripture … Panes 1 2 3 · Full screen” since E257 (5a348761), Full screen with Lucide's maximize, and “Exit full screen” its minimize (BVJ, 2026-12-02; Q452) |
| SD-08 | The command row and the title menu go (E68's row, and “Study Desk ▾”), each command to a home | 9 | `command-row.js` and `title-menu.js` gone | built (426417d0): the command row and the title menu are gone |
| SD-09 | Add pane and Layout… become the pane count | 9 | Covered by SD-15 | built (426417d0): the title row reads “Study / Scripture … Panes 1 2 3 · Full screen” since E257 (Q256, Q257; 5a348761) |
| SD-10 | New sheet… and New collection… go to “New…” in the sidebar | 9 | Press New… at 1440 | built (426417d0): New… holds New sheet… and New collection…, each in a new tab until 9d (Q265) |
| SD-11 | Print… goes on what it prints (drawn first as a sheet's Share… and the Notes tab's More menu; now SH-24 and ST-70) | 10, 11 | Print a sheet and the Notebook's list | Study's built (426417d0): Print… is the last line of a LIT tab's More (Q267); the Notes list's and a sheet's with Phases 10 and 11 |
| SD-12 | Display options is the header's Aa, as on every page | 9 | Aa on Study at 1440 | built (426417d0): the header's Aa on /study shows Justify and no View group, checked headless (Q247) |
| SD-13 | My Notebook is the sidebar's Notebook | 9 | The sidebar's Notebook row | built (426417d0): the sidebar's Notebook row, its count and its news dot (Q255) |
| SD-14 | Help, the tour, and feedback go to the sidebar's foot | 9 | Covered by SD-45 | built (426417d0): the sidebar's foot: New…, Help (the help page, “Start here,” feedback), the “Preview” badge, and “Kept in this browser only.” (Q252, Q261) |
| SD-15 | One, two, or three panes, chosen with “Panes 1 2 3” on the title row, always in view and in words (E68's reason) | 9 | Press each count at 1440 | the count built in the command row (3a1569f6); on the title row with 9c; each number after its icon, Lucide's rectangle-horizontal, columns-2, and columns-3 (BVJ, 2026-12-03, Q455; 5eb5cfae), checked from 768 to 1440 in the three faces, by day and night, and in high contrast |
| SD-16 | A pane is at least 280px wide | 9 | Narrow the window: no pane under 280px | built (3a1569f6) |
| SD-17 | A count the window can't hold is dimmed, its reason (“Needs a wider window”) reachable without a pointer | 9 | Narrow the window until “3” dims; Tab to it | built (3a1569f6); Q207 |
| SD-18 | Every pane is one row of tabs, and a tab is one thing: the LIT at a place (“Luke 3”), Greek, Footnotes, This verse, Notes, or Search | 9 | Open each kind | built (3a1569f6) |
| SD-19 | A sheet or a collection (by its name) as a tab in any pane | 9 | None; see ST-23 | superseded → ST-23 |
| SD-20 | Any kind can be in any pane, any number of times: two LIT tabs compare passages, and two searches keep two questions open | 9 | Open two LIT tabs and two Search tabs | built (3a1569f6) |
| SD-21 | Two sheets in panes, so a reader can copy from one to the other | 11 | None; see ST-67 | superseded → ST-67 |
| SD-22 | The row is the pane's only bar: the tabs, then at its right end the open tab's one or two key actions (the LIT's ‹ ›; in a list, the commands for what is chosen; a sheet's, SH-24), then More (⋯) | 9 | Each kind's row at 1440 | built (3a1569f6); the LIT tab's bar stays until SD-39 (Q199) |
| SD-23 | Tabs are plain words; the open tab in each pane is underlined in ink | 9 | Two panes at 1440 | built (3a1569f6); Q198, Q209; SD-71's circle is the one mark a tab carries, after the name of a LIT tab that leads from behind another in its pane (BVJ, 2026-12-02: “C, circle-check,” in place of the footprints: “the glyph in the corner… feels busy or crowded visually”; 86f03876) |
| SD-24 | In the pane the reader is working in, the underline is green, and it also shows where something new will open | 9 | Click into each pane, then open a verse's Greek | built (3a1569f6); Q201, Q208 |
| SD-25 | × shows on hover or focus only | 9 | Hover a tab, and Tab to one | built (3a1569f6); Q206 |
| SD-26 | Everything else a tab can do is in More: “Open in this pane ▸,” “Move this tab to” Left, Middle, or Right (each “… pane” since E278), “Pin to this passage” on a tab that follows, and Close | 9 | Open More on a following tab | built as Q197 (3a1569f6): the switch, no “Pin to this passage”; “Place in row” (Q457, 6a0c008d) |
| SD-27 | Tabs that don't fit fold into “2 more ▾,” and the open tab always shows | 9 | Open eight tabs in a 280px pane | built (3a1569f6) |
| SD-28 | What a pane can show is one grouped list: Scripture (The LIT, Greek, Footnotes, This verse), Yours (Notes, Sheets, Collections), and Search | 9 | None; see ST-65 | superseded → ST-65 |
| SD-29 | More's “Open in this pane ▸” holds the list, and an empty pane shows it whole | 9 | An empty pane at 1440 | built (3a1569f6); with no row of tabs, so no second line under the title row's (BVJ, 2026-12-03, Q456; fe2d55a5); since 2026-12-07 (BVJ, E264) no pane is empty: a New tab shows the list, and a row's + opens one |
| SD-30 | Nothing is ever replaced, so nothing needs an undo: opening something brings its tab forward if it is open in any pane, else adds a tab to the pane marked green | 9 | Open the same chapter twice | built (3a1569f6); E127's undo bars gone; Q201, Q202 |
| SD-31 | To choose the pane, drag the item from the sidebar onto it | 9 | None; see ST-68 | superseded → ST-68 |
| SD-32 | Tabs move between panes by dragging, or with “Move this tab to,” which is how panes switch places; along its row, or between another pane's tabs, a tab lands where it is let go, and “Place in row” steps it without dragging (Q457) | 9 | Drag a tab; then move one from the keyboard; drag one along its row, then step it in More: only the order changes | built (3a1569f6); along its row, 6a0c008d (Q457): a real mouse's drag in Chrome, 768 to 1440, the three fonts, by day and night, and in high contrast; held, the tab itself goes with the pointer (Q459, bbd40a8f; BVJ, 2026-12-03: “The tab itself”); at the panes' right edge a new pane peeks in, and a tab let go there is in a pane of its own, or with More's “New pane at the right” (Q461, 10d92844); over the rest of another pane, the line at the end of its row, nothing covering the pane (Q466, 146474fd; BVJ: “B: line at row end”) |
| SD-33 | Changing the count keeps everything: going down a pane moves its tabs into the last pane still open, and a new pane opens empty, showing the list | 9 | Three panes to two and back | built (3a1569f6); Q200; a tab let go at the panes' right edge adds a pane with it in, the others keeping theirs (Q461, 10d92844) |
| SD-34 | Following stays: Notes (on “This chapter”), This verse, Footnotes, and Greek follow the LIT, unless pinned; with two LIT tabs or more, the one that leads (SD-71) | 9 | Kept: move in a LIT tab, each follows; pin one | built (3a1569f6); Q197, Q198; BVJ, 2026-12-01 (Q198): “It should just automatically follow whichever LIT tab you interacted with most recently. There needs to be a way to designate one as the primary,” then, 2026-12-02, “it should not just follow the tab last used” (SD-71) |
| SD-35 | Widths still drag: each line between panes has its menu of steps and its own reset, as on the reading page (E189) | 9 | Kept: `test/desk-e189-lines.test.js` green | built (3a1569f6); Q205; “Column widths…” in a pane's More, and in the Notebook's menu on the Read page, opens the steps too (Q436, 0766974b) |
| SD-36 | Each pane count remembers its own widths, so three panes to two and back returns the three-pane sizes | 9 | Drag, change the count, and return | built (3a1569f6) |
| SD-37 | A new reader starts with two panes: the LIT, and beside it Notes, Footnotes, This verse, and Greek, the reading page's own panel | 9 | A fresh profile at 1440 | built (3a1569f6) |
| SD-38 | After that, the page reopens as the reader left it | 9 | Reload | built (3a1569f6); a Search tab's question and chosen tab with SD-42 (e8b548d2; Q211, Q226) |
| SD-39 | The LIT tab is the reading page's text: chapters read on, footnotes float in the margin, and Display reaches it | 9 | Scroll a LIT tab past a chapter's end; change the text size | built (e8b548d2): the tab reads on through its book on the Read page's engine (`readOn(host)`, one for the page and the tab), in the page's type and column and its three columns, a footnote floating in the margin from about 960px and opening as the popover where the tab is narrower; the Display tray's face, size, spacing, and Justify reach it (Q214 to Q221); through the whole New Testament, Matthew to Revelation, again (BVJ, 2026-12-01: “What happened to LIT pane being continuous scroll of the whole NT?”; 380cc173): Phase 9's one book was Q214's recommendation, which didn't say it reversed the decision of 2026-10-18; Q424, built: with the numbers off, a new book's name still shows (0766974b) |
| SD-40 | Search is a tab: the header's magnifier, or “/”, brings it forward or opens one in the pane marked green | 9 | Press “/” on Study | Scripture's built (426417d0): “/” and the magnifier open a Search tab, the strip staying shut; the other places with 9d |
| SD-41 | The sidebar has no field of its own, so the page keeps one way in (audit U6) | 9 | No field in the sidebar | Scripture's built (426417d0): the sidebar has no field; the header's magnifier is the way in |
| SD-42 | The Search tab shows /search's tabs and rows | 6, 9 | Covered by SE-31 | built (e8b548d2): the Search tab draws /search's tabs, menus, and rows from the same modules (`search-rows.mjs` over `search-core.js`), with its own Select and foot bar (Q222 to Q235) |
| SD-43 | A Sheets or Collections tab opens the last one the reader had there, or the list, and its name is a menu (another sheet, a new one, or all of them) | 11 | None; see ST-66 | superseded → ST-66 |
| SD-44 | The sidebar, top to bottom: Notebook (its count, and a dot while there is news), Sheets (its count, the three most recent, and All sheets), Collections (the same), and Trash, with Scripture added first (ST-17) | 9 | The sidebar at 1440 | built (426417d0): Scripture with its passage, Notebook, Sheets, Collections, and Trash, with counts and the three most recent (unit-tested; Q253); a long passage comes closer to the name, or stands under it in OpenDyslexic, and never cuts it (385b921f) |
| SD-45 | At the sidebar's foot: “New…,” Help with “Start here” (the tour) and Feedback, the stage badge, and the line “Kept in this browser only. Back up….” | 9 | The foot at 1440 | built (426417d0): the sidebar's foot: New… and Help, the badge, and the foot line with the sync's slot (Q259) |
| SD-46 | The sidebar folds to a strip of icons, each with its word, and the page remembers whether it is folded | 9 | Fold and reload; at 1163, three panes are about 300px each open and 360 folded | built (426417d0): it folds to 95px of icons with their words, kept after a reload; three panes at 1163 are 286px open, 333px folded (Q260, Q272, Q273); Help's icon, Lucide's circle-help, at Checkpoint B (a1125fae); folded and opened by the icon at its top, the strip's first while folded (E257, 5a348761) |
| SD-47 | Each of /notebook's tools goes where its subject lives, not to the account page | 10 | Covered by the table's rows below | built (b1d4a319, 664b4526): covered by SD-50, SD-51, SD-53, and SD-55; nothing went to the account page |
| SD-48 | One kind, “Notes,” with “This chapter / Everything” at its top, serves the passage and the whole list | 10 | None; see ST-69 | superseded → ST-69 |
| SD-49 | The list and its filters (words, kind, color, label) become Notes on “Everything,” opened by the sidebar's Notebook | 10 | None; see ST-70 | superseded → ST-70 |
| SD-50 | Labels (make, rename, delete) become “Manage labels…” beside the filters | 10 | Make, rename, and delete a label | built (b1d4a319): Manage labels… (`manage-labels.js`) at the filter row's end makes, renames, and deletes a label; since 2026-12-28 it is the last line of Label ▾ (E332); since 2026-12-29 Study’s page of labels does all three (`labels-pane.js`, E338, Q496), and the line goes there |
| SD-51 | Deleting becomes choosing rows, then Delete…, for what is chosen | 10 | Choose three rows, then Delete… | built (664b4526): choose rows, then Delete… |
| SD-52 | The bulk deletes reached by choosing rows (the table's first answer) | 4 | None; see NB-27 | superseded → NB-27 |
| SD-53 | Back up, its “Other formats” (Markdown, and Web Annotation for other tools), and Merge a backup become the sidebar foot's “Back up…,” one window holding all three (the other formats named by the docs audit, 2026-11-29) | 9, 10 | Press Back up…; download each format; merge a backup file | built (b1d4a319): one Back up window (`backup-window.js`) from the foot line's “Back up…,” holding Back up, Other formats, and Merge a backup; `#backup` opens it (664b4526) |
| SD-54 | The Trash (30 days) in the sidebar, opening as a tab | 9 | None; see ST-30 | superseded → ST-30 |
| SD-55 | What's new for you moves to the top of the list, with the dot on Notebook, renamed “Changed since you marked it” | 10 | Covered by NB-16 and ST-70 | built (664b4526): covered by NB-16 and ST-70 |
| SD-56 | The Notebook panel's start setting goes to All settings | 4 | Covered by NB-25 | built (96b343e1), with NB-25 |
| SD-57 | Print… on the Notes tab's More menu | 10 | None; see ST-70 | superseded → ST-70 |
| SD-58 | 8 of the 11 arrangements go: the seven with rows, and four panes | 9 | `test/desk-layout.test.js` rewritten | built (3a1569f6): `desk-layout.mjs` and its test gone |
| SD-59 | The fourth pane goes, reversing BVJ's 2026-10-18 arrangements and the four-pane limit (`MAX_PANES`) | 9 | `MAX_PANES` is 3 | built (3a1569f6): `MAX_PANES` is 3 |
| SD-60 | The Layout window, and Add pane with its four directions, go; the pane count replaces both | 9 | Grep: no Layout window or Add pane | built (3a1569f6); help.astro's words in 9e |
| SD-61 | Dragging a pane onto another's edge to split it goes; dropping a tab on a pane moves it there | 9 | Drop a tab on a pane's edge | built (3a1569f6) |
| SD-62 | “My default” goes; the page reopens as the reader left it | 9 | Grep: no “My default” | built (3a1569f6) |
| SD-63 | No saved data needs moving (the preview has one user); a saved layout with rows reopens as panes | 9 | Load a saved layout with rows | built (3a1569f6): every old shape opens as panes |
| SD-64 | Every address and link (/notebook, /sheets, /collections, a sheet's `?id=`, present mode, and shared sheets' links) opens the workspace on what it names; /desk is the exception (ST-12) | 9 | Kept: open each with the preview | partly built (2b60bc6b): /study's own addresses (`?notebook`, `?sheet=`, `?collection=`, `?trash`) open their places; /notebook in Phase 10, /sheets and /collections in Phase 11 |
| SD-65 | Tablets and phones are proposal 26's (“Small screens”): the website's study tools are for computers | 13 | Covered by SM-01 | built (ce605602), as SM-01 |
| SD-66 | When it is built is decided with the beta's launch date, so beta readers learn the desk only once | 14 | None; settled by BP-31 | superseded → BP-31 |
| SD-67 | More (⋯) is one of the five icons that may stand alone ("Controls"), so a pane's row carries it as an icon with no word | 9 | More on a tab at 1440 is an icon alone; no other pane control is | built (3a1569f6) |
| SD-68 | The site's ordinary header replaces the desk's own at no cost in height: today a header plus the command row, now a header plus the title row | 9 | Study's header and title row at 1440 measured against `main`'s header and command row: no taller | built (426417d0): the header and the title row are 116px at 1440 and 1163, the row's hairline inside it (Q249) |
| SD-69 | A wheel over Study's sidebar scrolls the page, its places' list first in a window too short for them (BVJ, 2026-12-01: “trying to scroll the page while the mouse is over the sidebar on Study does nothing. Users should be able to scroll the page there”) | 14 | A wheel over the sidebar at 1440×900 and 1440×500 | built (d4287d62); a pane with nothing to scroll passes the wheel on too (Q423, 0766974b) |
| SD-70 | The Read page's right pane shows its foot at the page's top, its own top going under the line and the header (BVJ, 2026-12-01: “It would require allowing the top of that pane to scroll under the places line and header. I approve that.”) | 14 | `test/desk-margin.test.js`; This verse's tab scrolled at a page's top | built (08995e0f); superseded by E272 (BVJ, 2026-12-07): the pane's foot is always in the window, so nothing rises |
| SD-71 | With two LIT tabs or more in a place, one leads, and the tabs that follow keep with it whichever LIT tab is used: the one there first, until “Lead” is pressed on another; pressed on the one that leads, following is off until it is pressed again (BVJ, 2026-12-02: “It needs a way for the user to designate a primary one,” “What if the primary button says ‘Lead’ instead and uses the footprints? Let's try that,” then “one is on by default when a second LIT pane is added (the one that was already there), and if a user presses it on the other, it switches, but if the user presses it on the one that's already on, it turns following off completely until they turn one on again”; Q198) | 14 | `test/desk-study.test.js`, `test/desk-study-tabs-dom.test.js`, `test/desk-study-page-dom.test.js`; two LIT tabs, one the lead, read in the other; in the three faces, by day and night, and in a narrow pane | built (0766974b, then 72bdc165): `lit-lead.js`, and `lead` in the kept layout, with no new key; its tab closed, the first left leads; the word gives way to the icon in a narrow bar (CT-19); a note, a search result, or an address moves the tab that leads (BVJ, 2026-12-02: “tab that leads”); its look (BVJ, 2026-12-02: “C, circle-check”; 86f03876) is a circle and its word inside the end of the passage field, green with a check on the tab that leads and gray with an empty circle on another (`.kit-btn--in-field`), checked in the three faces at the four sizes and four pane widths, by day and by night, by keyboard, by touch, and in high contrast |

## The Notebook (NB)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| NB-01 | The Notebook is only the reader's notes, in Bible order, each opening its passage beside it | 10 | Covered by the rows below | built (664b4526): the Notebook place lists the reader's notes, highlights, bookmarks, and pinned footnotes in Bible order, and a row chosen opens its passage beside (ST-74); since 2026-12-28 a saved footnote is in its chapter at its verse, not after the books (E332) |
| NB-02 | The Notebook is the Notes tab on “Everything” | 10 | None; see ST-74 | superseded → ST-74 |
| NB-03 | Kinds, colors, and labels stay a filter row (Kind ▾, Color ▾, Label ▾), each choice with its count (“Notes 41”) | 10 | The Notebook at 1440 | built (664b4526): Kind ▾, Color ▾ (with highlights), and Label ▾ (with labels), each choice with its count (`kindChoices`, `colorChoices`, `labelChoices`) |
| NB-04 | The filters are not sidebar rows, as drawn | 10 | The sidebar has no filter rows | built (664b4526): the sidebar's Notebook row has its count and dot, and no filters |
| NB-05 | No “Search your notebook” field: the list filters by words, and the header's magnifier opens Search | 10 | Filter by a word; press the magnifier | built (664b4526): the field is “Filter by words” (Q333); the header's magnifier opens Search |
| NB-06 | “128 kept, in Bible order” heads the list, and Bible order stays the only order, as today | 10 | The count matches the rows | built (664b4526): “128 kept, in Bible order,” or “12 of 128 kept…” while a filter narrows it (`keptLine`); since Q414 (BDR's E238; 1b671696) “Newest first” is the other order, “128 kept, newest first,” one run of rows with no chapter names (`SORTS`, `newestFirst`, `headed`); since 2026-12-12 (E323) “Sort by: Book” or “Sort by: Newest,” the count “128 kept, sorted by Book” |
| NB-07 | A row carries only the reader's words, with a small line under them: the kind, the date, and a bookmark's label chips | 10 | A note, a highlight, and a labeled bookmark | built (664b4526): the words, then a small line of the reference, the kind, the day kept, and a bookmark's labels (Q333); the labels are chips on a line of their own under it since E255 (NB-35; 2c4f5097); changed 2026-12-28 (E332; “Build it all”): a row starts with its mark, reference, chips, and at the right its kind and day, then its words, a saved passage's two lines and what a note is about in the second ink |
| NB-08 | Clicking a row chooses it, in place of each row's Edit, Labels…, Collections…, and Delete; Ctrl- or Shift-click adds more, and Space does the same from the keyboard | 10 | Choose rows by mouse and by keyboard | built (664b4526): `desk-choose.mjs`; a click chooses, Ctrl or ⌘ adds, Shift reaches, Space and Shift+Space from the keyboard, Escape lets go (Q334); a second click lets go of a row, and every row has a tick box while any is chosen (E335) |
| NB-09 | While anything is chosen, five commands sit at the end of the pane's row: Edit, Label…, Add to collection…, Add to sheet… (E336), and Delete… | 10 | Choose one row, then two | built (664b4526); focus after Delete… lands on a row again when the first and the last rows go with rows left between (`focusAfter`, ac454024); Add to sheet…, `openAddRecordsToSheet` (`sheets/offer-to-sheet.js`, E336) |
| NB-10 | Edit acts on one row, and Label… only on bookmarks; a command that can't act is dimmed with its reason | 10 | Choose two notes: Edit and Label… dimmed, with reasons | built (664b4526): a command that can't act says why (`commandsFor`); Label… for bookmarks alone (Q335) |
| NB-11 | The sheets' and collections' lists work the same way | 11 | All sheets, and a collection's list | built (ac454024; Q370): All sheets and All collections are one listbox of kit rows each (`choose-rows.js` over `desk-choose.mjs`); a plain press, or Enter, opens, as the rows' names did, and Ctrl or ⌘, Shift, Space, and Ctrl+A choose; while any are chosen, the head row's buttons give their place to “N chosen,” the commands (sheets: Duplicate, Add to collection…, Delete…; collections: Delete…), and Clear, one that can't act saying why (`desk-list-choice.mjs`); Delete… asks above the rows and deletes them in one change, with Undo; checked in the browser at 800px in OpenDyslexic at Extra large, and driven in `test/desk-lists-choose-dom.test.js`; “Choose all” is on the row, and “· Ctrl or Shift adds more” follows “1 chosen” where it adds no line (Q437, 0766974b) |
| NB-12 | This replaces the “Select” button drawn for “The Study Desk” | 10 | No Select button in Study | built (664b4526): no Select button in Study |
| NB-13 | Choosing a note takes the LIT tab the reader last read in to its verse, with the note in the margin; it is not a pane inside the list | 10 | Choose a note on Luke 3:8 | built in part (664b4526): the LIT tab beside moves to the verse (ST-74); the note in the margin waits on Q217 (Q334), which the audit at Checkpoint B found too (list 1, item 2); the note in the margin dropped (BVJ, 2026-12-01, Q217: “keep as is”): a LIT tab draws nothing beside its text |
| NB-14 | If that LIT tab shares the list's pane, the passage opens in the pane beside instead; with one pane, the LIT tab comes forward | 10 | None; see ST-75 | superseded → ST-75 |
| NB-15 | The drawing's toggle button isn't needed | 10 | No toggle in the Notebook | built (664b4526): no toggle |
| NB-16 | What's new for you is renamed “Changed since you marked it,” the filter the notice at the top of the list opens; the dot stays on Notebook in the sidebar | 10 | `test/desk-whats-new.test.js` rewritten | built (664b4526): the notice and the sidebar's dot (`changedNotice`, `test/desk-notebook-place.test.js`; Q336) |
| NB-17 | A changed row says “Text changed Nov 1,” as a link to that release note, so its green is a link's | 10 | A row on a changed verse | built (664b4526): “Text changed Nov 1” or “Footnote changed Nov 1,” a link to the release note, in a new tab (Q336) |
| NB-18 | “Notebook” is the place; “Notes,” “Highlights,” and “Bookmarks” are what it holds, and “kept” counts them together (“128 kept”) | 10 | `test/featherboa-labels.test.js` | built (664b4526): “kept” counts the three; `test/featherboa-labels.test.js` green |
| NB-19 | “Marks” stops naming the things kept: “Delete all notes and marks” becomes “Delete all notes, highlights, and bookmarks” | 4, 10 | Grep labels: “marks” only in “Your marks” | built for Phase 4 (96b343e1): “Delete all notes, highlights, and bookmarks”; /settings' group is “Which of your marks show” |
| NB-20 | The tab is still “Notes,” holding all three kinds as it does on the reading page | 5, 9 | The panel's tab and Study's | the panel's built (a095c300); Study's with Phase 9 |
| NB-21 | The Display tray's “Your marks” stays, since it names what is drawn on the text | 4 | Covered by DI-11 | built (96b343e1) |
| NB-22 | Labels stay on bookmarks (E149), so the drawing's labels on notes aren't taken: Label… acts on bookmarks, the Label filter counts bookmarks, and renaming and deleting stay in “Manage labels…” | 10 | Kept: `test/desk-labels.test.js` green | kept (b1d4a319, 664b4526): Label… acts on bookmarks, the Label filter counts bookmarks, and Manage labels… renames and deletes; Manage labels… is Label ▾'s last line since E332, and goes to the page of labels since E338 |
| NB-23 | The format and the apps' sync are untouched | 10 | No change to `STUDY-DESK-FORMAT.md` or the sync code | kept: Phase 10 changed neither `STUDY-DESK-FORMAT.md` nor the sync code (b1d4a319, 664b4526) |
| NB-24 | The drawing's Settings is All settings, not a new sidebar row | 4, 9 | No Settings row in the sidebar | built for Phase 4 (96b343e1): /settings is a page; the sidebar is Phase 9's; the page retired (62b53677, Q492; BVJ, 2026-12-10), and there is still no Settings row |
| NB-25 | The Notebook panel's start setting (“When a page opens, the Notebook panel is” Open, Minimized, or As I left it) goes to All settings | 4 | Set each, then open a chapter | built (96b343e1): Open, Minimized, As I left it; a stored Closed still shows, last (Q99) |
| NB-26 | The bulk deletes choosing rows can't reach (labels, the reader's own templates, and “Empty the trash now”) go to All settings | 4 | Covered by NB-27 | built (96b343e1), with NB-27, then taken off with it (5ebd0963, Q491): templates are chosen with the sheets, the Trash has “Empty trash…,” and labels go one at a time |
| NB-27 | Delete in bulk is All settings' last section, in red words, with today's four choices: all notes, highlights, and bookmarks (with pinned footnotes and labels), all sheets (with templates), all collections, and Empty the trash now | 4 | /settings with the preview: the four choices, in red | built (96b343e1): last, in red words, each asking again in place; unit-tested (the headless notebook was empty); then taken off (5ebd0963, Q491; BVJ, 2026-12-10): each place's Choose all, then Delete…, and the Trash's “Empty trash…” |
| NB-28 | Choosing rows still deletes whatever is chosen | 10 | Covered by SD-51 | built (664b4526): Delete… removes whatever is chosen, asking in place, as one undoable change (Q335) |
| NB-29 | All settings is reached from the Aa tray, as on every page | 4 | Covered by DI-15 | built (96b343e1); the page retired (62b53677, Q492; BVJ, 2026-12-10) |
| NB-30 | Every /notebook link keeps working, its anchors too: `#backup` opens Back up, `#whats-new` “Changed since you marked it,” `#q=` the list filtered by its words, `#labels` Manage labels…, and any other the list | 10 | `test/featherboa-old-addresses.test.js`; open each | built (664b4526): /notebook forwards with its query and anchor, which `notebookAnchor` opens; `test/featherboa-old-addresses.test.js` (Q337); `#labels` opens the page of labels since E338 |
| NB-31 | Printing the list, drawn first from the Notes tab's More menu (now the Notebook place, ST-70) | 10 | Kept: print the Notebook's list | built (664b4526): More's Print… prints the list as filtered, every row of it (Q335) |
| NB-32 | Continue reading, already the picker's first row and Home's | 4, 7 | Kept: covered by NX-12 | the picker's row built (246ab483), and Home's (9c94eefe) |
| NB-33 | The Trash's 30 days, in the sidebar | 9 | Kept: an item older than 30 days is gone from the Trash | built (426417d0, 2b60bc6b): the sidebar's Trash row opens the Trash place, whose lede says 30 days (`TRASH_DAYS`) |
| NB-34 | The foot line says “browser,” not the drawing's “computer,” since a notebook is kept in one browser | 5, 9 | Grep labels: no “this computer” | the panel's built (a095c300): “Kept in this browser only.”; Study's built (426417d0), at the sidebar's foot |
| NB-35 | A row's chips are what its record has, in one line that wraps: its labels first, then one for each collection it is in (BDR's E254 and E255; BVJ, 2026-12-01: “LOL, yes,” “yes, but is it possible to have two labels on the same bookmark?”); a chip opens a small menu and goes nowhere by itself (“yes, small menu”) | 14 | `test/desk-row-chips.test.js`; the Notebook tab, This verse, the Notebook place, a collection's rows, the Trash, and paper | built (2c4f5097; Q426, Q428); in the Notebook place the chips stand beside the reference since E332 |
| NB-36 | A row's words are what the reader can do, one line of commands under the chips in Edit's look: “Edit,” “Label…” for a bookmark, “Add to collection…,” and “Delete” or “Remove” at the far end in its red; a pinned footnote keeps its thumbtack and caret (BDR's E255) | 14 | Each kind of row at 280 to 660px in three faces | built (2c4f5097; Q426) |
| NB-37 | Where a list has no label filter (This verse, a collection's rows), a label's “Show only Advent” opens the Notebook tab at the bookmark's chapter, narrowed by its Label ▾, focus there (BDR's E255; BVJ, 2026-12-02: “I suppose it should open Notebook tab to fulfill the request”) | 14 | `test/desk-row-chips.test.js`, `test/desk-mine-filters.test.js`, `test/desk-notebook-panel-dom.test.js`, `test/desk-collections-rows.test.js`, `test/desk-study-places-dom.test.js`; the Read page's panel, and Study's Scripture, Notebook, and a collection | built (55581c19; Q427) |

## Sheets (SH)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| SH-01 | The editor is the page: a sheet is edited as it prints, at the paper's proportions (Letter or A4), its parts set as they print rather than as cards | 11 | A sheet alone at 1920, in Letter and in A4 | built (d8d96e1a): the page at the paper's width, height, and margins, its head and parts set as they print; with the paper's notes, key terms, and foot (330e4d72), every heading, paragraph, and item of a four-page sheet lies where the paper's does, to the pixel on Letter, and its breaks fall where its PDFs' do on Letter and A4 (SH-04); what differs, where the leader types, is Q345; a long title takes the lines the paper sets it on (its field cut it at the page's edge), and an address in the paper's head breaks instead of making the browser print the sheet smaller (17559e15; `test/desk-sheet-title-field.test.js`) |
| SH-02 | The page sits on a tinted desk, the one exception to “Surfaces” | 11 | Covered by SU-09 | built (d8d96e1a), as SU-09 |
| SH-03 | The page stays white paper in either theme, as today | 11 | Kept: a sheet in Night | built (d8d96e1a): the page pins the day's colors, as `.sheet-copy` does |
| SH-04 | Where the pane holds the paper's width, the page shows as pages, broken where print will break it (today's print layout, BVJ 2026-11-10) | 11 | A three-page sheet: the breaks match its PDF | built (d3a02d19), by the paginator /sheets' copy uses, which keeps print's orphans and widows (330e4d72); checked (330e4d72): a four-page sheet's breaks, both copies, with and without a blank, on Letter and A4, fall where its PDFs' do, save after an empty answer (the leader's copy with two runs to a fifth page on Letter) and beside a blank on A4 (Q345) |
| SH-05 | In a narrower pane the page fits the pane with its words at their true size and no page breaks drawn, rather than shrinking the type | 11 | With ST-57: a sheet beside a pane at 1163 | built (d3a02d19): at 1163 it reflows with the sidebar folded too (Q340) |
| SH-06 | Edit and Preview (E209) retire: the page being edited is the preview | 11 | No Edit or Preview switch | built: Study's sheet has no Edit or Preview switch (dab8ce83), and the page being edited draws what its paper prints: each passage's QR code, the answer key, and the “what prints” notice (c0e79082), and the running head and footer (298e6ebc). The help page's “Going back to editing” paragraph went with it (c0e79082). /sheets' versions view and its editor's Preview remain only for the Sheets tour, which runs there until Phase 13 rewrites it (SH-40; Q353), and leave with it |
| SH-07 | The drawing's two view icons aren't taken, since the copy tabs already choose what is shown | 11 | No view icons on the sheet's row | built (dab8ce83): Study's row has none; the copy tabs choose what is shown |
| SH-08 | A chosen part has a green bar at its left and its own controls in a small line at its top (Leader only, minutes, Move, Remove, a passage's blanks and footnotes); none of it prints | 11 | Choose a part, then print | built (d8d96e1a): the controls line laid over the part's top (Q343); none of it reaches the paper, which is drawn from the sheet, not the editor |
| SH-09 | A leader-only part has a dashed rule and a plain label, and is gone from the participant's copy | 11 | Both copies of a sheet with one | built (d8d96e1a): a dashed rule in the margin and a plain label; the participant's copy leaves the part out |
| SH-10 | A small bar holds Bold, Italic, Link, Paragraph ▾ (Paragraph, Heading, Subheading, Quotation), and List ▾ (bulleted and numbered lists, with indent and outdent) | 11 | The bar on a text part | built (21549eef): Bold, Italic, Link, Paragraph ▾ (its four, the button naming the one the cursor is in), and List ▾ (Bulleted list, Numbered list, Indent, Outdent, a line that can't be used saying why), in that order, one Tab stop; checked in headless Chrome at 1440 (Q346) |
| SH-11 | “More formatting ▾” holds the rest: Underline, Strikethrough, Superscript, Subscript, Alignment, Style (font, size, text color, background), Horizontal line, and Clear formatting | 11 | Open the menu | built (21549eef): four columns (Underline, Strikethrough, Superscript, Subscript, and Alignment; Font and Size; Text color; Background) and a foot (Horizontal line, Clear formatting), 550px wide with every line in view at 1440 by 900 (Q346) |
| SH-12 | BVJ's set (2026-10-18) stays whole, only quieter at first; the proposal's site-set font, size, color, and alignment aren't taken | 11 | Kept: `test/handout-rich.test.js` green | built (21549eef): every command kept; `test/handout-rich.test.js` green |
| SH-13 | The bar shows whenever a part has the cursor, not only over a selection | 11 | Click into a part without selecting | built (21549eef): a click into a part's words, nothing selected, shows the bar over the part |
| SH-14 | Tab from the text reaches the bar, and it never covers the words being chosen | 11 | Tab from a part's text; select its first line | built (21549eef): Tab from the words reaches Bold; the bar lies above the part and its controls line, its foot 54px above the part's first line; Escape goes back to the words, and Escape or Tab in a menu back to its button |
| SH-15 | The bar replaces today's toolbar under the part (SH5-6) | 11 | No toolbar under a part | built (21549eef): no toolbar under a part; every sheet editor is the page, the bar floating over it |
| SH-16 | Style's fonts are Source Sans 3 (the default), Literata, Fraunces, and Atkinson Next; Literata is the serif BVJ kept for a sheet's words, the site's reading face staying sans | 11 | Style's font menu; Literata loads only on a sheet | superseded → SH-50: built (571192f0), each named and drawn in its own face, then cut to the sheet's own two (47b4b695) |
| SH-17 | “Sans” (Inter) and “Handwriting” (Playpen Sans) leave the format's set | 11 | Style's menu lists neither | built (571192f0); Playpen Sans and its package are gone |
| SH-18 | A stored one, which only the preview's sheets can hold, shows in the default face | 11 | A sheet with stored “Sans” text | built (571192f0): the sanitizer drops it, its words show in the default face, and the next edit writes it without; a copy or a restore cleans it too (abcd50fb) |
| SH-19 | A stored “Serif” is drawn in Literata | 11 | A sheet with stored “Serif” text | superseded → SH-50: built (571192f0); a stored “Serif” now shows in the default face, as SH-18's do (47b4b695) |
| SH-20 | This changes the set in `STUDY-DESK-FORMAT.md` (“can grow later … but never shrink”) when it is built | 11 | `STUDY-DESK-FORMAT.md` changed in the same commit, with a note for BDR | built (571192f0): `STUDY-DESK-FORMAT.md` says the set shrank once, before any app read a sheet; `STUDY-DESK-FOR-THE-APPS.md` carries the note for BDR. It shrank a second time with SH-50 (47b4b695), and one entry for BDR covers both, which BDR confirmed (2026-12-01) |
| SH-50 | Style's fonts are the sheet's own two, “Body text” (the default, Source Sans 3) and “Heading” (`display`, Fraunces); `serif` and `atkinson` leave the format's set and Literata the site (BVJ, 2026-11-30; E223; queue Q391, option C) | 14 | Style's font menu in a sheet; `test/desk-sheets.test.js` and `test/featherboa-fonts.test.js`; `STUDY-DESK-FORMAT.md` and `STUDY-DESK-FOR-THE-APPS.md` changed in the same commit | built (47b4b695): in headless Chrome the Font group reads “Body text” and “Heading,” each in its face and checked where the caret stands, and Heading stores `data-font="display"`; a stored `serif` or `atkinson` is dropped as `sans` is; no stylesheet, script, or package names Literata; “Body text” is Claude's pick of BVJ's three (Q394); BDR confirmed both cuts for the apps (2026-12-01, on PR #736); then the Font group left the editor (4dcf7d49, Q467; BVJ, 2026-12-03), the format keeping `display` |
| SH-21 | “Leader's copy” and “Participant's copy,” everywhere on screen: the copy tabs, the page's title, Copy's status, a saved file's properties, and the Share dialog's choice (undoing half of E95) | 11 | `test/featherboa-labels.test.js`; each place | built (cb81ec46): `COPY_NAMES` in the copy tabs, the page's title, Copy's status, a saved file's properties, Save as (“Save leader's copy as”), and the Share dialog's choice, its “Sends:” line, and a shared sheet's banner; the labels test green |
| SH-22 | The paper keeps the other half: the leader's says “Leader's copy,” and the participant's says nothing | 11 | PDFs of both copies | built (cb81ec46): `PAPER_NAMES`; the leader's PDF prints “Leader's copy” after the subtitle, from Study and from /sheets alike (dab8ce83), and the participant's paper names nothing (`test/desk-sheet-page-print-dom.test.js`) |
| SH-23 | “Key terms box” becomes “Key terms” in the Add row | 11 | The Add row | built (cb81ec46): “+ Key terms” in the Add row, and “Key terms” in the gap's menu and as a part's name |
| SH-24 | Three commands stay in view: Print…, Share…, and a filled Present, at the right end of the sheet's row | 11 | A sheet at 1440 | built (dab8ce83): Print… and Share… plain and Present filled in deep green, each 36px tall, at the row's right end before More; one line at 1440 alone and beside a pane, and at 1100; each acts in Study (`sheets/CLAUDE.md`, "The sheet's row") |
| SH-25 | More (⋯) holds the rest: Copy, Save as ▸ (the documents and the slides), Show QR codes, Import, Save as template, the paper (Letter or A4), the sheet's text size (E101), and Add answer key (on the participant's copy only, never remembered, E102) | 11 | Open More on each copy | built (dab8ce83; Import c0e79082): Copy; Save as ▸ (A document: .docx, .odt, .rtf, PDF…; Slides: .pptx, .odp, PDF…); Show QR codes, on at first; Add answer key on the participant's copy only, off at first and never remembered, its note above the page while on; the Paper, US Letter or A4; Text size ▸, 11 to 18 pt; Import a sheet file; and Save as template last. Grouped, not in the drawing's order (Q348). Import a sheet file opens a file someone sent as a shared link opens (SH-42), and also heads All sheets beside New sheet… and stands in the shared place when it has nothing to show (Q359). A shared sheet's More has none of Add answer key, Text size, Save as template, or Import a sheet file (Q357) |
| SH-26 | The Add row at the page's end: Passage…, Text, Question, From my notes…, Space to write, Page break, and Key terms; Page break stays, though the drawing drops it | 11 | The Add row | built (cb81ec46): “+ Passage…,” “+ Text,” “+ Question,” “+ From my notes…,” “+ Space to write,” “+ Page break,” and “+ Key terms,” each keeping its typed “+” (Q347); the New icon for the typed “+” (BVJ, 2026-12-01, Q347; ec0b10d5) |
| SH-27 | Adding between parts stays | 11 | Kept: add a part between two | kept: the gap between two parts adds there; `test/desk-insert-menu.test.js` and `test/desk-audit8-dom-sheet-cards.test.js` green after 11c |
| SH-28 | New sheet… lists the seven templates, each with one line on who it is for, as today's chooser does | 11 | `test/desk-sheet-templates.test.js` green; press New sheet… | kept: /sheets' New sheet… lists the seven, each with its one line, pressed in the browser after 11c; the test green; Study's New sheet… opens that list (`/sheets/?new`) until 11d |
| SH-29 | The template's longer description stays a notice in the editor (E84) | 11 | Kept: a new sheet from a template | kept: on the desk above the page since d8d96e1a, drawn as E84's notice; `test/desk-sheet-about.test.js` green |
| SH-30 | The room's screen stays dark in either theme, with today's strip: ‹ ›, Reveal, Footnotes, Blank, the screen count, Presenter view, and Close | 11 | Kept: `test/desk-present.test.js` green | built (kept): Present from Study's row opens the room's screen, checked in headless Chrome (c0e79082); `test/desk-present.test.js` green |
| SH-31 | The presenter view and its minutes are kept | 11 | Kept: open Presenter view | built (kept): Presenter view, from Present in Study, opens `/sheets/?id=…&view=presenter` in a window of its own, which /sheets doesn't forward (Q353), checked in headless Chrome (c0e79082) |
| SH-32 | Present's words are Source Sans 3 and its titles Fraunces, as on paper (the drawing set the verses in Literata) | 11 | Present a sheet: the computed faces | built (571192f0) |
| SH-33 | A blank stays covered until it is revealed (the drawing's gray would let the room read it) | 11 | Present a sheet with a blank | held (571192f0): covered until revealed, as it was; `test/desk-present-blank-cover.test.js` holds the covered words hidden outright, keeping their room |
| SH-34 | The License card and the commercial check (E94) | 11 | Kept: `test/desk-sheet-commercial-confirm.test.js` green | kept: the card under the page (d8d96e1a); the test green after 11a |
| SH-35 | The “what prints” notice | 11 | Kept: the notice on a sheet | built (c0e79082): above Study's page on the participant's copy, never on a shared sheet, worked out half a second after the sheet settles and at once on a change of copy; its words change in place and a line no longer needed is hidden, never removed (SH-39; Q360) |
| SH-36 | Sharing and its dialog, with “Include the answer key” | 11 | Kept: `test/desk-sheet-share.test.js` green | kept: the test green after 11a |
| SH-37 | “Import into my Notebook” as a shared sheet's one filled button | 11 | Kept: open a shared link | built (04ed2db4): filled, where Share… and Present stand on the reader's own sheet; Import opens the copy's own place in the same history entry, says so, and puts focus in its pane (Q357, Q358). Checked in headless Chrome at 1440 with SH-42's check |
| SH-38 | The warning when another tab has the sheet open | 11 | Kept: `test/desk-audit8-dom-sheet-conflict.test.js` green | kept: the test green after 11a |
| SH-39 | Undo | 11 | Kept: Ctrl+Z after an edit | checked, with a fix (163279e6): removing a part and Ctrl+Z puts it back, Ctrl+Y takes it out again; typing in a part had become an undo step a letter (a label set at every key, a layout at every save and every pause), and is one step again in headless Chrome at 1000 and 1440, keys 60 and 300 ms apart (`test/desk-sheet-typing-undo-dom.test.js`). Left as found: keys about half a second apart get one more step, once, after the first save (`src/scripts/desk/sheets/CLAUDE.md`) |
| SH-40 | The Sheets tour (E63) is rewritten for the new page | 13 | `test/desk-sheet-tour.test.js` rewritten; run the tour | built (b41f38f8): the Sheets tour runs in Study's list place, the same eight steps, ids, and seen list, its sheet made in memory and never saved; `test/desk-sheet-tour.test.js` rewritten; run at 1440 headless; /sheets' own list and editor are gone |
| SH-41 | A shared sheet takes every Featherboa decision the rest of the site does | 11 | Covered by the rows below | built, by SH-42 to SH-47 |
| SH-42 | On a computer a shared link opens a place on the Study page, read only until “Import into my Notebook” | 11 | Open a shared link at 1440 | built (04ed2db4): a shared link on a computer with Study's preview on opens Study's `?shared` place, the sheet kept in the tab's history entry and never in the address (Q356); a phone, a tablet, or a computer without the preview stays on /sheets (11f). Checked in headless Chrome at 1440, James 2: a participant's link lands on `/study/?shared`, the line “Study / Shared sheet / Works that show it,” “Shared with you.” above the page, the participant's copy alone, nothing editable, no License card or grips, Print…, Import into my notebook (the one filled button), and More; a reload keeps it; a leader's link shows both copies; Import lands on `/study/?sheet=<the copy>` in the same history entry, says so, and the copy is editable, with Share… back |
| SH-43 | On a phone or tablet it opens the viewer that reads, presents with taps, prints, and shares, with nothing saved | 11 | Kept: `test/desk-sheet-phone.test.js` green; a shared link at 390 | built (e310a320; a tablet's edges, 2feeaea0): it reads, presents with taps and no presenter view, prints (Print…), and shares (Share…, the phone's share sheet with the same link), and saves nothing; `test/desk-sheet-phone.test.js` green and `test/desk-sheet-phone-viewer-dom.test.js` new. Checked in headless Chrome with a James 2 sheet: an iPhone at 390, a leader's link and a participant's, in both themes; an iPad at 820 and at 1180 |
| SH-44 | Each shows the sheet as this section draws it (on a phone, at the screen's width with words at true size), with “Leader's copy” or “Participant's copy,” the stored fonts as Style's set shows them, and present mode's dark screen in Source Sans 3 and Fraunces | 11 | A shared link at 1440 and 390 | built (e310a320), at 1440 by SH-42: at 390 the page is the screen's width less 16px a side, its words at true size, white with a hairline edge on a tinted desk that runs to the screen's edges, as Study reflows a page in a narrow pane; the copy tabs, “Leader's copy” and “Participant's copy” (one tab on a participant's link), stand over it as Study's copies bar (Q372); Style's faces as stored, Literata, Fraunces, and Atkinson Next, with a color and a mark, computed in Chrome; present mode's dark screen in Source Sans 3 and Fraunces; since SH-50 the stored faces are Fraunces alone (47b4b695) |
| SH-45 | Its own buttons, its messages (a link that can't be read, a browser too old for the viewer), and its page around the sheet follow “Type,” “Color,” “Controls,” “The kit,” and “Night” | 11 | A broken link at 390, in both themes | built (e310a320): Present and Print… plain and Share… filled, the kit's (Q371); “What to share” the kit's row of choices; “Shared with you.” in the look of Study's notice; a broken link (“This link or file is damaged…”) at 390 in both themes in the page's type; a browser too old for the viewer with the kit's filled “Copy link,” the last button /sheets drew itself; by night the kit's night green, and the desk's tint the night ink at 7.5%; “What to share” an outlined row since Q398 (4bb899a0) |
| SH-46 | The phone's viewer loads only `desk-sheet-view.css`, never `desk.css`, so every Featherboa rule it needs, and its faces (Literata among them), go there too | 11 | `test/desk-sheet-view-styles.test.js` extended to hold them | built (e310a320), as the rule it restates means it (“Phase 11f: what the phone's viewer leaves”): what the viewer borrows from Study (the tints, `.desk-rich`, Literata) is `desk-sheet-view.css`'s, and its own page's rules are /sheets' (`pages/sheets-page.css`). The test draws the viewer and fails any class it draws that only Study's stylesheets style, and finds Style's seven attributes styled; since SH-50 it finds five, Fraunces the one font (47b4b695) |
| SH-47 | The viewer must work at its floor, Safari 16.4, so a newer CSS feature needs a fallback there | 11 | `test/desk-audit8-j-viewer-floor.test.js` green | built (e310a320): the test reads the viewer's stylesheets (the site's, the page's, and `desk-sheet-view.css`) and its code's static imports for what Safari 16.4 would drop; allowed are what only fails to animate or wrap there (`@starting-style`, `allow-discrete`, `text-wrap`), header.css's `scripting` query (the header without scripts stays), and print.css's `::details-content`. Vite builds the code's syntax for 16.4, save a regular expression's v flag, which a tokenizer looks for |
| SH-48 | Claude's sixth adjustment: the sheet a tab in any pane, with Print…, Share…, and Present at its row's right end, and the template's name and “saved” beside the copy tabs | 11 | None; see SH-49 | superseded → SH-49 |
| SH-49 | A sheet opens as a place of its own on the Study page (BVJ's idea of a sheet's own layout, grown into places) | 11 | Covered by ST-23 | built (2b60bc6b), as ST-23: a sheet's place, its own pane and a pane of tabs beside it; the list of all sheets a place too (f8017c62), and /sheets forwarding there (1bafe95a) |
| SH-51 | A reader's own sheet, opened by an app at `/sheets/?own#share1.<data>`, shows in the phone's viewer with one line of its own, “To change this sheet, open Study on a computer.” The mark is in the address alone, and no link made there keeps it (BVJ, 2026-12-02, “yes”; `STUDY-DESK-FOR-THE-APPS.md`, 2026-12-01) | 14 | `test/desk-audit8-h-gate.test.js`, `test/desk-sheet-phone-viewer-dom.test.js`, `test/featherboa-old-addresses.test.js`; a phone's shared sheet with and without the mark | built (25c9def8; Q447) |

## Study and its places (ST)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| ST-01 | A “place” is one of the things the sidebar opens; the word is the record's, not a label a reader sees | 9 | No label calls one a “place” | open |
| ST-02 | The page is “Study,” and the header's “Study” leads to it, reversing “The workspace keeps the name ‘Study Desk’” | 9 | `test/featherboa-labels.test.js`: no “Study Desk” a reader sees | built (426417d0): the title is “Study” |
| ST-03 | Only what a reader sees changes: the help page (about fifty mentions), the tours, the account pages, Privacy (four), and the Terms of Use (one) | 9 | Grep reader text in `src/pages/`, `src/components/`, and `src/scripts/` for “Study Desk” | open |
| ST-04 | Code and records keep the old name (`desk-*`, `data-desk`, `STUDY-DESK.md`) | 9 | No file, attribute, or key renamed | open |
| ST-05 | The title row has no heading: “Fold sidebar” at its left, the pane count and “Full screen” at its right | 9 | None; see HD-17 | superseded → HD-17 |
| ST-06 | A place's name is its pane's title (“Advent 2 handout ▾”), and the sidebar marks the place | 9 | A sheet's place at 1440 | built (2b60bc6b), as “Four places: the header” reverses it: the name is the title row's last part (HD-17), not a pane's title, and the sidebar marks the place (ST-19) |
| ST-07 | The page keeps “Study” as a heading for screen readers, out of sight | 9 | `read_page` finds the heading | built (426417d0): an sr-only h1, “Study” (Q248) |
| ST-08 | The word is “pane,” not “column”: “Panes 1 2 3” (“Panes 1 2” in a place), “Open in this pane ▸,” and “This pane is empty.” | 9 | `test/featherboa-labels.test.js`: no “column” in Study's labels | built in Scripture (3a1569f6); the places' words with 9d; “This pane is empty.” went with the empty pane (BVJ, 2026-12-07: a New tab, “Choose what this tab shows.”) |
| ST-09 | The reading page keeps “column” for its text column, a layout | 4 | Display's column labels | held (9b7c10ed): Display's column labels unchanged |
| ST-10 | The reading page is “the Read page,” replacing E130's “Scripture page(s)” | 4, 9 | `test/featherboa-labels.test.js`: no “Scripture page” | Phase 4's part held (9b7c10ed): the reader's words say “the Read page”; Study's labels keep “Scripture page(s)” until Phase 9; Study's in 9e (44096928): none of Study's words says “Scripture page” now, the help page's included |
| ST-11 | Each label is worded case by case, a verb often serving better than the name (“Read Romans 8,” not “Read Romans 8 on its Read page”) | all (4) | The checkpoints' label audits | checked at Checkpoint A for the public pages (Q181 to Q185); Study's with Phases 9 to 13 |
| ST-12 | The address is /study, and /desk does not forward to it | 9 | `test/featherboa-old-addresses.test.js`: /study builds, /desk is the 404 page | built (426417d0): /study builds; /desk, /desk/, and /desk/help/ are the 404 page, which guesses nothing for them |
| ST-13 | The help page moves with it (BP-20) | 9 | `test/desk-help-page.test.js` rewritten for /study/help | built (426417d0): /study/help builds; its words rewritten for the new frame in 9e (the places and the sidebar, panes and tabs, the Search tab, and the Trash) (44096928, Q271); the site's own help page at /help since Q494 |
| ST-14 | /notebook, /sheets (with a sheet's `?id=`, present mode, and shared links), and /collections open their places on the Study page | 9 | Open each with the preview | open: the places it opens built (2b60bc6b); /notebook forwards (664b4526); the lists of sheets and collections are places too (f8017c62, Q351); /sheets and /collections forward (1bafe95a): a sheet's `?id=` to its place, `&view=present` presenting it there without full screen, `?new` to the list with its templates, a collection's `?id=` to its place, anything else to the list, each checked in the browser; /sheets keeps the presenter's window, the tour, and a shared sheet (Q353), whose link opens in Study on a computer with SH-42; in 11e a collection's place prints it (870c610f, Q354), and a place whose sheet or collection is gone becomes its list, an old link's included (ea0d3ed5, Q352); the collections page's own code went (aafe1a66); both checked in headless Chrome: a collection in Your order printed on Letter as one page, its name across the head, the page's number over the credit line at the foot, its headings, sheet, and passages whole, no control words, and the look gone after; and a collection deleted from a second store, as another tab would, put its place on the list |
| ST-15 | The link that opens a passage in Study is the verb and the passage, “Study Romans 8,” as the Read page's is “Read Romans 8” (not “Open study”); it only ever opens a passage | 4, 6, 9 | The place line and Search's second row, with the preview | the place line's built (246ab483): “Study John 3,” and “Study John” on an introduction, to its chapter 1 (Q65); Search's second row (f1a6b2af), “Study John 3:16”; Study's own with Phase 9 |
| ST-16 | Where no passage is named, the header's “Study” is the way in | 3 | Covered by HD-01 | built (ec3378b6) |
| ST-17 | The sidebar, top to bottom: Scripture, Notebook, Sheets (the three most recent, and All sheets), Collections (the same), and Trash, with the foot “The Study Desk” drew | 9 | The sidebar at 1440 | built (426417d0): the sidebar's places, their counts and recent lists; 9d makes them places of the page (Q251); Labels stands between Collections and Trash since 2026-12-29 (E338, BVJ) |
| ST-18 | Each sidebar row opens its place in the page's panes | 9 | Press each row | built (2b60bc6b): Scripture, Notebook, a recent sheet or collection, and Trash open their places here; “All sheets” and “All collections” open their pages until Phase 11 (Q251) |
| ST-19 | The sidebar marks the open place with a tint and a green bar; folded, it marks the group's icon | 9 | Open a sheet, with the sidebar open and folded | built (426417d0, 2b60bc6b): every place's row, and folded its group's icon (`test/desk-sidebar.test.js`) |
| ST-20 | Scripture is “The Study Desk”'s panes of tabs: Panes 1 2 3, any of its kinds in any pane, following, and the widths | 9 | Covered by SD-15 and the rows after it | open |
| ST-21 | “Scripture” is also the word the place's own lists use: the first group of what a pane can show, and Search's first tab | 6, 9 | An empty pane's list; Search's tabs | Search's built (f1a6b2af): “Scripture” is its first tab; an empty pane's list with Phase 9 |
| ST-22 | Scripture's row shows the passage it holds at its right (“Scripture … Luke 3”) | 9 | The sidebar with Luke 3 open | built (426417d0): the sidebar's places, their counts and recent lists; 9d makes them places of the page |
| ST-23 | The Notebook, a sheet, and a collection are places of their own: the place's own pane, and beside it a pane of tabs | 9 | Open each at 1440 | built (2b60bc6b): seen at 1440 on dist (`test/desk-study-places-dom.test.js`) |
| ST-24 | A place's title row shows “Panes 1 2,” never 3 | 9 | The title row in each place | built (2b60bc6b): “Panes 1 2” in the Notebook, a sheet, and a collection, none in the Trash; seen at 1440 |
| ST-25 | A sheet starts with one pane, or two when it is in a collection; the Notebook and a collection start with two, the list and the passage beside it | 10, 11 | A fresh profile: open each | built (7ed9170a, 664b4526): the Notebook opens with two panes, its list and the LIT with This verse beside (`openingPlace`, `test/desk-study.test.js`); checked in Phase 11 at 1440 in a fresh profile: a sheet alone opens one pane, a sheet in a collection two (Panes 2, the collection beside it), and a collection two, its list and the LIT with Search behind it |
| ST-26 | Each place keeps its own count and what is beside it, and Scripture keeps its panes while the reader is elsewhere | 9 | Change Scripture's panes, open a sheet, and come back | built (2b60bc6b): each place's own count and tabs in the state; Scripture as it was after the Notebook (`test/desk-study-places-dom.test.js`) |
| ST-27 | Beside a sheet, the pane keeps its own width (320px at first) and the page takes the rest; the Notebook and a collection start half and half | 10, 11 | Measure each at 1440 | built (664b4526): at 1440 the Notebook opens half and half, 570 and 569px of 1145; checked in Phase 11: beside a sheet the pane is 320px and the sheet's 819px, its page scaled to 0.913 (745px wide), and a collection opens half and half, 570 and 569px |
| ST-28 | Every line drags, with its menu and its reset (E189) | 9 | Kept: `test/desk-e189-lines.test.js` green; drag one in a place | built (3a1569f6, 2b60bc6b): the line beside a place's own pane is drawn as Scripture's, beside a sheet keeping 320 (`test/desk-study.test.js`); not dragged by hand (Checkpoint B) |
| ST-29 | The pane beside is on the right, as drawn | 9 | Each place at 1440 | built (2b60bc6b): seen at 1440 |
| ST-30 | The Trash is one pane, with no Panes control: each row with Restore, and “Empty trash…” at the row's end, which asks first | 9 | Open the Trash; restore one; empty it | built (2b60bc6b): `trash-pane.js`, “Empty trash…” at its head row's end, asking in place (`test/desk-trash-pane-dom.test.js`); seen at 1440, empty |
| ST-31 | The header's magnifier and “/” open Search beside the place's own pane, making the second pane if there was one | 9 | Press “/” on a sheet alone | built (2b60bc6b): `test/desk-study-places-dom.test.js` (“/ beside the Notebook”) |
| ST-32 | In the Trash they open Search in Scripture; in Scripture they work as “The Study Desk” says | 9 | Press “/” in the Trash | built (2b60bc6b): `test/desk-study-places-dom.test.js` (the Trash) |
| ST-33 | Scripture (study a passage): beside it the LIT, Greek, Footnotes, This verse, Notes, and Search; it opens as “The Study Desk” says | 9 | Its pane list | built (3a1569f6) |
| ST-34 | Notebook (reread and tend what is kept): beside it the LIT, This verse, Greek, and Search; it opens with the LIT and This verse | 10 | The pane list; a fresh profile | built (7ed9170a): `OFFERS.notebook` and `openingPlace` (`test/desk-study.test.js`, “Opens with”); the place drawn in 664b4526 |
| ST-35 | A collection (gather around a theme): beside it the LIT, Search, and Notes; it opens with the LIT and Search | 11 | The pane list; a new collection | built (7ed9170a, 2b60bc6b): the LIT, Search, and Notes in its empty pane and “Open in this pane” (`offers`); it opens with the LIT and Search (`openingPlace`; `test/desk-study.test.js`, “each place offers its own set” and “each place opens with its own tabs”) |
| ST-36 | A sheet (build a handout): beside it the LIT, Search, Notes, a collection, and another sheet; it opens with its collection, the LIT, Search, and Notes | 11 | The pane list; a sheet in a collection | built (7ed9170a, 2b60bc6b; 792decca): the LIT, Search, Notes, “Collection…,” and “Sheet…,” the last two asking which in the pick window (Q312, Q367); it opens with its collection, the LIT, Search, and Notes, and one in no collection with one pane (`test/desk-study.test.js`, `test/desk-study-places-dom.test.js`) |
| ST-37 | Trash (restore or empty): nothing beside it | 9 | Covered by ST-30 | built (2b60bc6b), by ST-30 |
| ST-38 | A collection beside a sheet (BVJ's addition): its passages and notes go onto the page as Search's and Notes' do | 11 | Add a collection's passage to a sheet | built (81bf5e13): the Collection tab's rows go onto the page by “Add to sheet” or a drag, made by `collectionSheetParts` (`test/desk-collection-beside-dom.test.js`) |
| ST-39 | Another sheet beside a sheet is there to copy from | 11 | Copy a part from one sheet into another | built (18858e3f; its way in, 792decca): the Sheet tab, “A sheet to copy from” over “Open “Echo study”” (Q366), the other sheet's parts as rows; chosen ones go on by “Add to sheet” or a drag, whole, under new ids, in its order, one already on the sheet word for word not again, and never a second Key terms box (`sheetParts`; `test/desk-sheet-beside-dom.test.js`, `test/desk-sheet-from-sheet.test.js`) |
| ST-40 | A sheet in a collection opens with that collection beside it: from the collection's place always, from the sidebar or All sheets at first, and after that as the reader left it | 11 | Open one from each way in | built (`openingPlace` and `openPlace`, 9d; the tab, 81bf5e13): checked in Chrome from the collection's place, the sidebar, and All sheets, and as left at one pane (`test/desk-study.test.js`) |
| ST-41 | A sheet in more than one collection opens with the one the reader came from, else the one it was added to last; a sheet in none starts with one pane | 11 | A sheet in two collections, and one in none | built, as ST-40: the one the reader came from, else the collection changed last (Q365); a sheet in none opens with one pane |
| ST-42 | The tab beside is for using the collection; its place is for tending it | 11 | Covered by the rows below | built (81bf5e13), by ST-43 to ST-48 |
| ST-43 | The tab's first line names it (“The collection this sheet is in”) and links to its place (“Open Wilderness”) | 11 | The tab beside a sheet | built (81bf5e13): “The collection this sheet is in,” or “A collection this sheet isn’t in” (Q363), over “Open Works and trust” |
| ST-44 | Under it, the collection's groups and items, each cut to three lines, with this sheet shown but not offered | 11 | The same tab | built (81bf5e13): its groups and rows in its own order, each cut at three lines; this sheet's row, “This sheet,” unavailable; another sheet goes on as a line naming it (Q364) |
| ST-45 | Choosing rows (Ctrl, Shift, or a row's tick box adds, E337) brings a bar to the pane's foot, “2 chosen · Clear · Add to sheet,” which adds them after the part chosen on the page | 11 | Choose two, then add them | built (81bf5e13): “2 chosen · Clear · Add to sheet” at the pane's foot; they land after the chosen part, else at the end, and the last one added is chosen; one undo takes them back |
| ST-46 | Or a row drags onto the page, where a green line shows where it lands | 11 | Drag a row onto the page | built (81bf5e13): the green line before the part under the pointer's half (`sheet-offers.js`, `wireOffers`); checked in Chrome with drag events made in the page |
| ST-47 | A note goes on as a text part headed “From my notes · Luke 3:8” | 11 | Add a note from the tab | built (81bf5e13): “From my notes · James 2:17” heads it, from the tab, “+ From my notes…,” and a whole collection alike |
| ST-48 | Ordering, removing, and renaming stay in the collection's place | 11 | The tab offers none of them | built (81bf5e13): the tab orders, removes, and renames nothing; “Open Works and trust” goes to the place that does |
| ST-49 | A sheet and a collection stay two places, since a collection holds more than sheets and a sheet can be in several collections or none | 11 | A sheet in two collections opens from each | built (7ed9170a; `openingPlace` and `openPlace`, `test/desk-study.test.js`): checked in headless Chrome in 11e, a James 2 sheet in two collections opening from each one's place with that one beside it (“Open Works and trust,” then “Open Lima readings”), and from its address alone with the one changed last |
| ST-50 | No Notes beside the Notebook, which is the notes | 10 | The Notebook's pane list | built (7ed9170a): `kindAllowed("notebook", "mine")` is false (`test/desk-study.test.js`) |
| ST-51 | No Footnotes outside Scripture: the LIT floats a verse's footnotes in its margin, This verse lists them, and a sheet's passage chooses its own with “Footnotes…” | 9, 11 | Each place's pane list | built (7ed9170a; e8b548d2; d8d96e1a): no Footnotes tab in any set but Scripture's (`kindAllowed`); the LIT tab floats a verse's footnotes in its margin (SD-39); This verse lists them; a sheet's passage chooses its own in the Footnotes float on its controls line (SH-08) |
| ST-52 | Search is in every set, so the magnifier never takes the reader away from their work | 9 | Press the magnifier in each place | built (426417d0, 2b60bc6b): Search is in every place's set; from the Trash it opens in Scripture |
| ST-53 | The empty pane and “Open in this pane ▸” list only the place's set | 9 | An empty pane in each place | built (3a1569f6, 2b60bc6b; 792decca): each lists the place's whole set, beside a sheet “Collection…” and “Sheet…” too (Q312, Q367); “Open in this pane” drew one blank line outside Scripture until 792decca, and lists each place's set line by line now (`test/desk-study-tabs-dom.test.js`) |
| ST-54 | The LIT tab's More offers “Open in Scripture” at the same passage, for anything a place doesn't hold | 9 | More on a LIT tab beside a sheet | built (2b60bc6b): “Open in Scripture” in a LIT tab's More outside Scripture (`test/desk-study.test.js`) |
| ST-55 | No Greek beside a sheet | 11 | A sheet's pane list | built (7ed9170a): `kindAllowed("sheet", "greek")` is false, and a sheet's list has no Greek (`test/desk-study.test.js`) |
| ST-56 | Alone, a sheet's page shows at true size wherever the pane holds the paper and its margin (a Letter page needs about 880px) | 11 | A Letter sheet alone at 1440 | built (d3a02d19): a Letter sheet alone at 1440 draws its page at 816px, zoom 1, paged, in a 1145px pane (headless Chrome, 11g); `pageFit` in `test/desk-sheet-page-fit.test.js` |
| ST-57 | With a pane beside it, the page scales down to 80% at most, then reflows at true type size with no page breaks drawn | 11 | At 1163: reflowed with the sidebar open, about 86% with it folded | built (d3a02d19): 80% at most, then reflowed; at 1163 it reflows with the sidebar folded as well as open, not 86% (Q340) |
| ST-58 | The sheet's commands are at the right end of its row: Print…, Share…, a filled Present, and More | 11 | Covered by SH-24 | built (dab8ce83), as SH-24 |
| ST-59 | Under the row, a bar holds the copy tabs, with the template's name and “saved” at its right (“Bible study · saved”) | 11 | A sheet at 1440 | built (d8d96e1a): the copies bar under the row, the two copy tabs at its left, and at its right the template's name and the saved line, “Bible study · Saved” once a change is written (“Saved” capitalized, as it always was) |
| ST-60 | The formatting bar sits over the part holding the cursor, at the part's left edge and above its own controls | 11 | Type in a part: the bar sits above it | built (21549eef): at the part's left edge, 4px above its controls line, alone at true size and beside a pane (the page at 0.913, the bar at true size) |
| ST-61 | The Read page's Notebook panel loses its Greek tab, leaving Notes, Footnotes, and This verse (reversing BVJ's four in “Beside scripture”) | 5 | The panel with the preview | built (a095c300) |
| ST-62 | This verse's Greek words open Study at that verse, with the Greek tab at the word | 5, 9 | Press a Greek word in This verse | built (a095c300): `/desk/?place=john-3:16&greek=16.7` opens the Greek pane at the word; Study's tab with Phase 9 |
| ST-63 | A draft chapter's line links to that chapter's Greek in Study | 4 | Covered by WB-32 | built (9b7c10ed), by WB-32 |
| ST-64 | Study keeps the Greek: Scripture's panes start with it beside the LIT, and it is beside the Notebook | 9, 10 | A fresh profile; the Notebook's pane list | built (7ed9170a): Scripture opens with the Greek in the pane beside the LIT (`openingPlace`), and the Notebook's pane list holds it (`OFFERS.notebook`) |
| ST-65 | Sheets and collections leave the panes: a pane can show Scripture (The LIT, Greek, Footnotes, This verse), Yours (Notes), and Search | 9 | An empty pane in Scripture | built (3a1569f6); Q203 |
| ST-66 | “A Sheets or Collections tab opens the last one” becomes the place's title, whose name is still a menu (another, a new one, or all) | 11 | Press a sheet's title | built as HD-18 has it (Q369): on a sheet's or a collection's line the group is the menu, “Sheets ▾” or “Collections ▾” (the others, New sheet… or New collection…, and All), and the name is the place, plain; a collection's checked in 11e (53364dcf) |
| ST-67 | Two sheets side by side are now a sheet with another beside it | 11 | Covered by ST-39 | built (18858e3f), by ST-39: the sheet beside is the Sheet tab, which copies and changes nothing, and the other sheet is edited in its own place |
| ST-68 | Dragging an item from the sidebar onto a pane goes | 9 | Drag a sidebar row: nothing opens | built (426417d0): the sidebar's rows don't drag (`draggable=false`) |
| ST-69 | The Notes tab lists the chapter (“This chapter”), with a link to the Notebook (“All 128 in the Notebook”) | 5, 9 | The panel's and Study's Notes tab on John 3 | the panel's built (a095c300); Study's (3a1569f6); nothing narrowed it from Checkpoint B (77152b88, Q402) until Q414 (BDR's E238; 1b671696) gave it the Notebook's Kind ▾, Color ▾, Label ▾ (the labels here), and order over the chapter's marks and pins, kept for the visit, with no words field (`list-menus.js`, `desk-list-filters.mjs`); the head says “Notebook” while the notebook holds nothing more than the tab shows, and the count line leaves pins to their heading (5c3653c3, Q412); a row's reference shows its passage beside the list, a second pane opening where the list had the one (Q223, approved at Checkpoint B); named “Notebook” since Q418 (66226cb9) |
| ST-70 | “Everything” is the Notebook place: the list and its filters, Manage labels…, Print…, and “Changed since you marked it” go there | 10 | Each in the Notebook place | built (b1d4a319, 664b4526): the list and its filters, Manage labels…, Print…, and “Changed since you marked it” are the Notebook place's; labels have a place of their own since E338 |
| ST-71 | The Trash is a place rather than a tab | 9 | Covered by ST-30 | built (2b60bc6b), by ST-30 |
| ST-72 | Every address keeps working but /desk, now /study | 9 | Covered by ST-12 | built (426417d0): /study builds; /desk answers the 404 page |
| ST-73 | The title row has no heading (restated in the changes to “The Study Desk”) | 9 | None; see HD-17 | superseded → HD-17 |
| ST-74 | The Notebook is a place, not the Notes tab on “Everything”: choosing a note takes the LIT tab beside it to the note's verse, and with one pane it opens the second | 10 | Choose a note with one pane and with two | built (664b4526): a plain choice takes the LIT tab beside to the verse, and with one pane opens the second (`showPassage`) |
| ST-75 | The rule for a LIT tab sharing the list's pane goes | 10 | Covered by ST-74 | built (664b4526): covered by ST-74 |
| ST-76 | When the commands for what is chosen don't fit the pane, the count goes first, then “Add to sheet…” (E336), “Add to collection…,” and “Label…” move into More | 10 | Narrow the Notebook's pane with rows chosen | built (664b4526): `foldRow`: the count first, then Add to sheet…, Add to collection…, and Label… into More; before the count goes “· Ctrl or Shift adds more,” and More holds “Choose all” (Q437, 0766974b) |
| ST-77 | A sheet's page at true size with a pane beside it (320px) needs a window about 1,450px wide with the sidebar open or 1,275px folded; at 80%, about 1,280px or 1,110px | 11 | Measure at 1,450 and 1,275 (true size) and 1,280 and 1,110 (80%), the sidebar open and folded | measured (d3a02d19): true size needs 1,516px with the sidebar open and 1,375px folded, 80% needs 1,340px and 1,199px, 60 to 100px more than the estimates (Q340) |
| ST-78 | A place opens with the title row at the window's top, the header scrolled away, from the header's Study menu as from the sidebar (BVJ, 2026-12-01: “Navigating to Scripture, Sheets, or Collections from the header nav should place the page at the same spot that clicking on one of those in the sidebar does”); a reload and Back keep the browser's place | 14 | Open Sheets from the header's Study menu and from the sidebar, from the page's top and from its foot | built: `toSpot` in `desk-page.js`, at once and before focus (`test/desk-study-spot-dom.test.js`); seen at 1366×768: the header's Sheets, a fresh `?collections`, and the sidebar's Scripture and Collections all land at 80, the panes' foot at the window's, where the sidebar's lists had glided there a second late and Scripture had stayed |
| ST-79 | A collection's items are rows with no fill and no box (BVJ, 2026-12-02: “Why are the items in the collection shaded? They shouldn't be.”): a hairline under each, a heading or a group's name over its own rows, 24px under the row before it | 14 | A collection with headings and groups by day and night | built (d8d91a1a; Q431), in place of E192's cards, drawn to match a sheet's parts, which lost theirs in Phase 11a |
| ST-80 | A line that shows where something can be added never runs through the words that add it: it stops either side of them, between a collection's rows and a sheet's parts alike (BVJ, 2026-12-02: “The line going straight through ‘Heading’ makes it difficult to read”) | 14 | Point between two rows, and between two parts | built (d8d91a1a) |

## The Greek (GK)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| GK-01 | The drawing's frame (a “John 1 with the Greek” heading and layout icons) isn't taken; “Study and its places” replaced it | 12 | No such heading or icons | built (6f690440): no such heading or icons; the tab's title, “John 1 in Greek,” is for screen readers only |
| GK-02 | A word's partner in the other language doesn't light up yet, not even for the glossary's terms; it waits for the word links, and will show here | 12 | Choose λόγος: nothing lights in the LIT | kept (6f690440): choosing λόγος lights nothing in the LIT |
| GK-03 | The Greek is Source Sans 3's own polytonic Greek, set as today: paragraphs with their verse numbers, not a table of words (not the proposal's Literata) | 12 | The Greek tab's computed face on John 1 | kept (6f690440): John 1's Greek draws in Source Sans 3, as paragraphs with their verse numbers (TY-07) |
| GK-04 | Its verse numbers are ink at 66%, not deep green, since nothing happens when one is pressed | 12 | The computed color, still 4.5:1 | kept (6f690440): the second ink, 66% by day (about 5:1), and 4.5:1 or better at night |
| GK-05 | A word's other forms are marked in two tints: pointing tints its forms in the chapter gray; choosing tints it green with a rule under it and its other forms a lighter green (the text green at 22% and 12%) | 12 | Point at one word while another is chosen | kept (6f690440): pointing at θεόν while λόγος is chosen tints θεόν and θεὸς gray (the ink at 7.5%), λόγος green at 22% with its rule, and its other forms green at 12% |
| GK-06 | The proposal's faint underline is not taken | 12 | No underline on pointing | kept (6f690440): no underline or rule on pointing |
| GK-07 | The marking reads the Greek's own dictionary forms, not the tagging the partner lighting waits for | 12 | Kept: the same forms marked as on `main` | kept (6f690440): the forms marked by the Greek's own dictionary forms, as on `main` |
| GK-08 | Choosing a word opens its card under the text, in the house's plain rows; its meaning before the rest (BVJ, 2026-12-07, Q490: the card was “better in the previous version overall, with the definitions being more accessible”), under a strip that stays at its top | 12 | Choose a word at 1440; the first gloss's place at 1366×768 | built (6f690440): the card under the text in plain rows, at 1440 by day and by night; meaning first (17bcef1e; Q490): the strip, the form's line, the parsing, “In the LIT here,” then the Dictionary, the first gloss at 249px for σάρξ at two panes (398px before) in a card showing 284px |
| GK-09 | The card's first row: the word, its dictionary form, and that form's transliteration (“λόγος logos”), made by one rule at build time, matching the glossary's | 12 | The card for λόγος; the rule shared with GL-18 | built (6f690440): “λόγος logos,” “πιστεύω pisteuo”; the transliteration made in the browser by one rule held to the glossary's lines, not when the site is built (Q377); the × the kit's icon alone; “· Strong’s G3056” joins the form's line, and the word, form, and number are links (967c4db5; Q458; `test/desk-greek-card-dom.test.js`); the chapter's count ends the form's line (“· 4 in this chapter”; 17bcef1e; Q490) |
| GK-10 | Form: the parsing in words, with MorphGNT's code beside it, as today; a plain line under the form's, with no “Form” label (Q490) | 12 | Kept: the card's Form row | kept (6f690440): “noun, nominative masculine singular” with “N- ----NSM-” beside it; a plain line since 17bcef1e (Q490) |
| GK-11 | In the LIT here: “rendered here as ‘Conversation’” with its glossary link, for the glossary's words; the verse's footnotes aren't listed (BVJ, 2026-12-02: “The Greek term card on Featherboa doesn't need to list the footnotes of the verse”; it was also “LIT notes on verse 1: a,” each letter opening This verse) | 12, 14 | The card for λόγος in John 1:1; `test/desk-greek-card-dom.test.js` | built (6f690440): “Rendered here as “trust.” Glossary: Trust / Faithfulness” on John 1:7's πιστεύσωσιν; the footnotes' line gone (4f2e530b; Q454) |
| GK-12 | It never names one footnote as a word's explanation, so the proposal's “footnote a explains the choice” goes | 12 | No such line on any card | built (6f690440): no card names a footnote as a word's explanation |
| GK-13 | Outside the glossary's words the row stays hidden | 12 | The card for a word not in the glossary | built (6f690440, and 4f2e530b): hidden outside the glossary's words (John 1:1's ἀρχή), since the footnote letters that kept it there (Q376) are gone (Q454) |
| GK-14 | Dictionary: “UBS dictionary · STEPBible” as a plain row of choices at its top, not a menu that hides the second | 12 | The card's Dictionary row | built (6f690440): the kit's radios in one row, one Tab stop, with the arrows, Home, and End; the Dictionary sat last on the card (Q378) until Q490, and follows “In the LIT here” since, its name and its choices on one line (17bcef1e); an outlined row since Q398 (CT-28; 4bb899a0) |
| GK-15 | STEPBible keeps the full LSJ entry under its brief one (BVJ, 2026-10-13), and UBS its “At this word” and “Other senses” | 12 | Kept: both dictionaries for λόγος | kept (6f690440): for λόγος, STEPBible's brief entry with the full LSJ under it, and UBS's senses; the choice kept (`lit-desk-lexicon`) and given back; each UBS sense leads with its glosses, in full ink, then its definition and domain (17bcef1e; Q490) |
| GK-16 | The line “A lexicon and the LIT can differ” moves into the Dictionary row, after the first meaning (Q490) | 12 | The row at 1440 | built (6f690440): “A lexicon and the LIT can differ. The LIT’s footnotes give its reasons.” under the Dictionary's choices (CT-15: it said “notes”); after the first meaning since 17bcef1e (UBS's “At this word,” STEPBible's brief entry; Q490) |
| GK-17 | Elsewhere: “4 in this chapter · Every place it appears →,” the chapter's count as today, its link the search for every form (not the proposal's verse count); the row goes in Q490, its count joining the dictionary form's line, whose own link is that search (Q458) | 12 | The count matches `main`'s; press the link | built (6f690440): “4 in this chapter · Every place it appears →” for λόγος, the count as on `main`; the link is /search's Greek for every form, and a plain click opens it in the Search tab; the row gone in 17bcef1e (Q490), “· 4 in this chapter” ending the form's line |
| GK-18 | “Find this word ▾”: one press, then today's four searches as its choices: this form, every form of λόγος, Strong's G3056, and words parsed the same | 12 | Run each | built (6f690440): “This form, λόγος,” “Every form of λόγος,” “Strong’s G3056,” and “Words parsed the same”; This form and Strong's run in headless Chrome, all four in `test/desk-greek-card-dom.test.js`; kept beside the card's links to the first three (BVJ, 2026-12-03; Q458) |
| GK-19 | Its results open in a Search tab in the Greek's own pane, right after the Greek tab, a later search reusing it | 12 | Run two searches: one Search tab | built (6f690440): a Search tab right after the Greek tab (t6 after t5), which the second search used again |
| GK-20 | Choosing a result moves the LIT tab to its verse, and the Greek follows to the word | 12 | Choose a result | built (6f690440): choosing Matthew 5:32 moved the LIT tab there, and the Greek tab, behind the list in its pane, followed to λόγου (Q201) |
| GK-21 | This reverses E219's results in place of the text (with “← John 1” and “See results on the search page”) | 12 | The Greek's text stays in place after a search | built (6f690440): the Greek's text stays in place after a search; `greek-find.js` is gone |
| GK-22 | A note from the Greek stays (step 4k, PR #693): from a chosen word, or from a selection of the Greek (“Add a note on verse 1”) | 12 | Kept: `test/desk-note-from-greek.test.js` green | kept (6f690440): `test/desk-note-from-greek.test.js` green; the selection menu's line says “Add note on verse 1” (CT-05, as Q329 planned) |
| GK-23 | The card's button says “Add note,” beside “Find this word ▾,” in place of the note icon alone; both in the strip at the card's top, folding into More where they don't fit beside the word (Q490) | 12 | The card at 1440; three panes | built (6f690440): “Add note,” its icon and words, beside “Find this word ▾”; its name “Add note on verse 1 with this word”; in the strip since 17bcef1e (Q490), and at three panes at 1366 in More, after the four searches and a rule |
| GK-24 | A chapter still being translated takes no note, since the record format never anchors a mark on a draft | 12 | Kept: no note can be saved on Acts 2 | kept (6f690440): no note can be saved on Acts 2 |
| GK-25 | Where a chapter can't take a note, “Add note” stays on the card, unavailable and legible, with its reason (“This chapter is still being translated, so it can't take notes yet.”) | 12 | The card on Acts 2 | built (6f690440): on Acts 2 “Add note” stays, unavailable, with “This chapter is still being translated, so it can’t take notes yet.” under it, as its description; folded into More, its line there unavailable with the reason beside it (17bcef1e; Q490; `test/desk-note-from-greek.test.js`) |
| GK-26 | A selection of the Greek on such a chapter opens its menu with that line unavailable and the same reason beside it | 12 | Select Greek on Acts 2 | kept (6f690440): a selection on Acts 2 opens the menu, “Add note on verse 1” unavailable with the reason beside it and as the menu's description |
| GK-27 | The text-critical signs, “Show the note,” and the Apparatus view stay | 12 | Kept: a verse with ⸀ in each view | kept (6f690440): the signs, the Apparatus view, and the sign's line, whose button says “Show note” (CT-05; the record quotes today's “Show the note”); the sign at the margin size, the nearest step to its old 0.85em |
| GK-28 | Sources and licenses stay, which the licenses require | 12 | Kept: `test/greek-credits.test.js` green | kept (6f690440): `test/greek-credits.test.js` green; Sources and licenses at the text's foot |
| GK-29 | The draggable line between the text and the card stays (BVJ, 2026-10-17) | 12 | Kept: drag it | kept (6f690440): the line moved by its keys (to 75%) |
| GK-30 | Following the LIT tab, with “Go to verse N,” stays | 12 | Kept: move in the LIT tab | kept (6f690440): following unchanged; the Greek tab follows its LIT tab (to Matthew 5 with a result) |
| GK-31 | The arrow keys through the words stay | 12 | Kept: arrow through John 1:1 | kept (6f690440): Right from λόγος to καὶ, Down to verse 2's οὗτος |
| GK-32 | The line saying where John 7:53–8:11 and Romans 16:25–27 take their Greek stays | 12 | Kept: John 8 and Romans 16 | kept (6f690440): John 8's line on John 7:53–8:11, from the code Romans 16's shares |
| GK-33 | A copy that pastes as plain Greek stays | 12 | Kept: copy and paste a verse | kept (6f690440): a copy of John 1:1's first words pastes as “Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ,” its HTML in `lang="grc"` spans |
| GK-34 | The Greek search commands and their builder stay (`public/greek/CLAUDE.md`, rule 17), in a window of their own | 6 | Kept: `test/greek-builder.test.js` green | built (f1a6b2af): the window kept; `test/greek-builder.test.js` green |
| GK-35 | The window stays a window opened on request, dragged aside and keeping its place, in Featherboa's look | 6 | Open it, drag it, close it, and reopen it | built (f1a6b2af): the same float window, opened on request; its drag and saved place are unchanged code, not dragged again in this review |
| GK-36 | What it holds stays: the builder on top, “Examples and all commands” under it, and nothing about the notebook | 6 | Kept: the window's contents | built (f1a6b2af): the builder on top, “Examples and all commands” under it, nothing about the notebook (seen) |
| GK-37 | Its one way in is a quiet link in the field's row, shown only while the Greek tab is chosen, wherever that row is: /search, the tray, and Study's Search tab | 6 | Each of the three, with the Greek tab chosen and not | /search's and the tray's built (f1a6b2af): “Build a search…” in the field's row, on the Greek tab only; Study's Search tab built (e8b548d2), the link on the Greek tab alone; since 2026-12-02 it shows while Greek is chosen in “English \| Greek,” which took the tab's place (SE-33; ad26232d) |
| GK-38 | The link replaces today's three “Search commands” buttons | 6 | No “Search commands” button left | /search's and the tray's built (f1a6b2af); Study's Search tab has none (e8b548d2) |
| GK-39 | A Greek tab with nothing searched yet shows a few examples where results would be, as today | 6 | Kept: the Greek tab, empty | built (f1a6b2af): kept, the empty Greek tab's examples; as before with the Greek chosen (ad26232d) |
| GK-40 | It meets “Find this word ▾” through the field: each of the card's four searches puts its search in the Search tab's field, and the builder reads it, starting with that word as its first card | 12 | Run a card's search, then open the builder | built (6f690440): after “This form,” the builder's Word 1 reads λόγος (“λόγος · logos · G3056 · word · 330 times”) |
| GK-41 | “Find this word ▾” takes no fifth item | 12 | The menu has four | built (6f690440): four lines |
| GK-42 | Typed commands keep working in every field that searches the Greek | 6 | Kept: `test/greek-commands.test.js` green | built (f1a6b2af): `test/greek-commands.test.js` green |
| GK-43 | The field's placeholder keeps its example (“Try πίστις.gen or *.aor.impv”) | 6 | Kept: the placeholder | built (f1a6b2af): the placeholder kept |
| GK-44 | It is called “Build a search” (not “Search commands” or “Advanced search”): the link reads “Build a search…,” the window carries the name as its title, and the commands sit under a heading of their own inside it | 6 | `test/greek-commands-ui.test.js` rewritten | /search's and the tray's built (f1a6b2af): the link reads “Build a search…,” the window's title is “Build a search,” the commands sit under “Examples and all commands” (`test/desk-commands-window.test.js` holds the link's name; `greek-commands-ui.test.js` covers the window's pure pieces, unchanged); Study's Search tab built (e8b548d2): the link opens the same window, and since Checkpoint B after a failed search at the command its message names, as /search's does (a3a492dd, Q234) |

## First visit, signing in, and sync (AC)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| AC-01 | The first visit is Study's empty state: “Your Notebook is empty” (E277: “, and it is yours” dropped, BVJ 2026-12-07), with three ways to begin, “Open a chapter and mark a verse,” “Start a sheet from a template,” and “Take the tour” (not “See how Study works”), the one filled button | 13 | A fresh profile at 1440 | built (b71e93e1): while the notebook holds nothing a reader made (`notebookEmpty`), Study's Notes tab is the empty state: “Your Notebook is empty,” then “Open a chapter and mark a verse,” “Start a sheet from a template,” and “Take the tour,” the one filled button; looked at headless at 1440; the two ways keep their articles (Q379) |
| AC-02 | “Take the tour” is the acting tour, with “Start here” at Study's head; the help page stays under Help | 13 | Covered by NX-19 | built (b71e93e1): the empty state's “Take the tour” runs Study's acting tour, and “Start here: Take the tour” heads the sidebar until that tour is taken or declined; the help page stays under Help |
| AC-03 | It says “this browser,” never “this computer” | 13 | Covered by NB-34 | built (b71e93e1): nothing in the empty state says “this computer,” and the foot line under it says “Kept in this browser only.” (NB-34) |
| AC-04 | Its foot offers both setting up an account and signing in, so keeping the notebook in this browser stays a plain choice | 13 | The empty state's foot | built (b71e93e1): where accounts are open and this browser doesn't sync, its foot offers to “set up an account or sign in,” one link to /account/; step SK5 left the words as drafted, and `test/desk-spare-key-words.test.js` holds them true at either setting (ab5b0301; Q382) |
| AC-05 | It shows only while the notebook is empty, and replaces today's first-use card | 13 | `test/desk-first-use.test.js` rewritten; add a note and reload | built (b71e93e1): only while `notebookEmpty` holds (the trash's records and another client's reading places don't count), in place of Notes' head and empty line; the first-use card it replaces is gone; `test/desk-first-use.test.js` and `test/desk-study-first-visit-dom.test.js` cover it |
| AC-06 | Signing in puts Apple and Google first, and “Sign in with a passkey” as a quieter third, not three equal buttons | 13 | The sign-in screen at 1440 | built (51a00fd7): Apple and Google first once the service names either and the website has its client id, and “Sign in with a passkey” the quieter third, the kit's tinted button, on /account/ and in /delete-account/'s box; both providers are on since 2026-12-18 (Featherboa's branch), so a reader sees Apple and Google, then “Sign in with a passkey,” tinted, one column at one width and the site's button size (BVJ, 2026-12-18, layout B), and under it “Create account,” plain |
| AC-07 | Apple's and Google's buttons follow each provider's own rules, so neither is one of the house's filled buttons and the screen has no filled button among the three | 13 | `test/desk-account-providers.test.js` green | built (51a00fd7): no filled button among the three; each provider's own rules for its button since 2026-12-18 (BVJ's Option 1: the kit's provider level, white by day and by night, each company's own mark); `test/desk-account-providers.test.js` and `test/featherboa-kit.test.js` green |
| AC-08 | The drawing's sentence about locking isn't used, since it isn't true by default; the screen says what is true at the default, with the one quiet line about the option every setup shows | 13 | The screen's words | built by step SK4 (543dae13 on `main`, merged in d821cdfb), its words step SK5's (ec2b82c5, merged in ab5b0301): the sign-in screen says the Notebook is locked before it is sent and that LIT Bible keeps a spare key; setup says the service can open it and that no person at the Liberating Scripture Collective does, with one quiet line about the option; `test/desk-spare-key-words.test.js` and `test/desk-account-page-spare.test.js` green |
| AC-09 | Claude's draft: “No passwords, and no codes by email. Your notes are encrypted on our service, and we never read, sell, or share them. Turn on End-to-end encryption and only you can open your notes, not even LIT.” | 13 | The words as drafted, until AC-24 | replaced (recorded 2026-12-15; Q382): the draft was never used. The sign-in screen says step SK4's sentence, which BVJ took as written on 2026-12-14, with step SK5's “LIT Bible” (`signInLede`, `desk-account-words.mjs`; ab5b0301): “An account keeps your Notebook in step across your devices. It is locked on your devices before it is sent, and LIT Bible keeps a spare key so that your notes are there when you sign in on a new device. Turn on end-to-end encryption, and only you can open your notes, not even LIT Bible.” The draft's “encrypted on our service” and “we never read” are what SK5's rule rules out |
| AC-10 | “As planned, the LIT Bible apps” loses “as planned” | 13 | No “As planned” left | built: no “As planned” anywhere a reader sees (`git grep` finds it only in the record and this ledger); the account page's sentence about the apps is SM-09's (ce605602) |
| AC-11 | “Save your recovery code” shows only to a reader who turns on End-to-end encryption | 13 | Set up with and without the option | built by step SK4 (543dae13 on `main`, merged in d821cdfb): by default setup asks nothing and makes no recovery code; turning the option on shows the code once and asks for two of its groups (`test/desk-account-page-spare.test.js`) |
| AC-12 | The two groups are still typed back, in place of the drawing's “I have saved it” box, and Done waits until both match; Print and Copy stay | 13 | Type one group wrong: Done waits | kept (as built): the code's check asks for two of its groups, and Finish says “That doesn’t match the code” until both match; Print and Copy stay; `test/desk-account-page.test.js` green |
| AC-13 | The drawing's lines, in the house's words: “Kept in this browser only” with “Back up…” (and “Last backed up 9 days ago”), “Syncing…,” “In sync,” “Offline. Your changes are saved here.,” and “Signed out. Your notebook is still here.” with “Sign in” | 13 | `test/desk-sync-status-line.test.js` extended | moved to the session on the sync after the run (Q135, BVJ's yes): Phase 13 changed no sync code or notice |
| AC-14 | For a stop only the reader can settle, “This browser can't open your notebook.” with “Reconnect” (not “Fix…”), which opens the account page | 13 | `test/desk-sync-stop.test.js` green | moved to the session on the sync after the run (Q135, BVJ's yes): Phase 13 changed no sync code or notice |
| AC-15 | The states the drawing leaves out get a line in the same short form, and the full account's words stay BVJ's | 13 | Each state's line | moved to the session on the sync after the run (Q135, BVJ's yes): Phase 13 changed no sync code or notice |
| AC-16 | One set of words, shown at the foot of what it is about: the Study sidebar's foot, the Read page's Notebook panel, and the header's account menu | 13 | The same state in all three | built: the foot line, with the one slot the sync's status line fills (`mountStatusLines`), is at Study's sidebar foot (426417d0) and the Notebook panel's (a095c300), and the header's account menu has the slot (618f78dd), so the words are one set in all three; the words are the sync session's (Q135) |
| AC-17 | A stop moves to the foot line and a dot, with no bar, reversing part of BVJ's 2026-11-24 call | 13 | A stop on /about: no bar | moved to the session on the sync after the run (Q135, BVJ's yes): Phase 13 changed no sync code or notice |
| AC-18 | Two notices keep their bar on the page being read: a request that waits (to delete the account, or to replace its notebook), and a device that joined; the one exception to “nothing floats over the page” | 13 | `test/desk-sync-account-notice.test.js` green | kept (as built): both keep their bar on the page being read; `test/desk-sync-account-notice.test.js` green; their words are the sync session's (Q135) |
| AC-19 | The account page stays a page of its own (`/account`), as built: setup, devices, the recovery code, signing out, and deleting | 13 | Kept: `test/desk-account-page.test.js` green | kept (as built): `/account` stays a page of its own; `test/desk-account-page.test.js` green |
| AC-20 | It gains step SK4's “End-to-end encryption,” on and off, holding “Follows my account” and “This device only” | 13 | Drawn once SK4 is on `main` | built by step SK4 (543dae13 on `main`, merged in d821cdfb): the home's “End-to-end encryption” says On or Off and turns either way, with where the key lives under it while on, its buttons the kit's; `test/desk-account-page-spare.test.js` green; the home was not looked at in a browser when this was recorded (2026-12-15), since it needs an account on the preview service |
| AC-21 | The proposal's three screens are its first steps, drawn in Featherboa's look | 13 | /account's setup at 1440 | built (51a00fd7): /account's setup in the kit's buttons, its labels without articles but for the four Q379 kept, three of which lost theirs on 2026-12-15 (BVJ; Q379): “Create account,” “Show code for new device instead,” and “Make new recovery code,” with “Start a new Notebook,” a heading, keeping its own; looked at headless at 1440 |
| AC-22 | All settings links to the account page | 4 | Covered by DI-21 | built (96b343e1), where accounts are open (Q104); the page retired (62b53677, Q492; BVJ, 2026-12-10): the header's “Sign in” is the way in |
| AC-23 | The header's “Sign in” stays | 3 | Kept: covered by HD-12 | built (ec3378b6, kept) |
| AC-24 | The words wait for step SK5, which rewrites /privacy, /terms/, the help page, the first-time card, the tour, and the Settings tab; the drafts here are Claude's, to be checked there | 13 | Each draft listed for SK5 | done: step SK5 is written (ec2b82c5 on `main`, 2026-12-14) and merged (ab5b0301); each draft on Q382's list was compared with it and put to BVJ on 2026-12-15, whose answers are under Q382: /privacy and the Terms take “Notebook” and “Study,” /privacy's paragraph on Study and its retired keys are settled, and the labels test's `LATER` lets go of both pages; of the four labels that kept their article, the three buttons lose it and the heading keeps it (Q379) |
| AC-25 | The joined device's notice carries more weight under the default, so its bar stays | 13 | Covered by AC-18 | kept, as AC-18 |
| AC-26 | Nothing here changes the sync, the encryption, or the record format; the spare key's changes are steps SK1 to SK5 | 13 | No change to `src/lib/desk-sync*.mjs` or `STUDY-DESK-FORMAT.md` | built: `git diff 55861784..HEAD` over `src/lib/desk-sync*.mjs`, `STUDY-DESK-FORMAT.md`, `STUDY-DESK-ENCRYPTION.md`, and `workers/` is empty at the end of Phase 13 |

## Small screens (SM)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| SM-01 | Study stays on computers: phones and tablets use the free apps, and neither of the proposal's versions is built | 13 | /study at 390 and 820 | built (ce605602): /study at 390 and 820 says Study is made for a computer, with the two stores, checked headless as an iPhone and an iPad |
| SM-02 | On a phone or tablet, Study says so in one sentence with the two store links, in place of today's “The Study Desk is a preview that isn't switched on in this browser.” | 13 | /study at 390 and 820 | built (ce605602): the sentence and the two store links in place of the preview's line, on a phone or tablet and with JavaScript off; the preview's line went with the opening (9a2057bc), so a computer where Study can't start sees the sentence too (Q388) |
| SM-03 | The sentence, Claude's draft (approved in BP-15): “Study is made for a computer. On a phone or tablet, the free LIT Bible app keeps your notes, highlights, and bookmarks.” | 13 | The words at 390 | built (ce605602): the words at 390, as approved (BP-15) |
| SM-04 | Once the apps sync, it adds “and, once you sign in, the notebook you keep here.” | 13 | Once the apps sync | open: once the apps sync, after the launch |
| SM-05 | The sentence's words are BVJ's to approve | 13 | None; settled by BP-15 | superseded → BP-15 |
| SM-06 | Tablets use the apps too, with no tablet version planned, dropping the version 2 idea of 2026-10-28 | 13 | /study at 820 says so | built (ce605602): /study at 820 says so; no tablet version |
| SM-07 | A shared sheet's link opens its viewer on a phone or tablet, as built | 11 | Covered by SH-43 | built (e310a320), as SH-43: an iPad at 820 and 1180 gets the phone's viewer, its desk to the screen's edges since 2feeaea0 |
| SM-08 | The account page gives a phone the basics (signing in, a request that waits, deleting, and signing out), as built | 13 | Kept: /account at 390 | kept (as built): /account at 390, signed out, offers signing in and creating an account, nothing wider than the window; the signed-in basics are `test/desk-account-page.test.js`'s |
| SM-09 | Where that page says where the notebook can be opened, it uses the sentence above | 13 | /account at 390 | built (ce605602): the account page's two lines for a phone end in the sentence, held to it by `test/featherboa-small-screens.test.js` |
| SM-10 | A computer where Study couldn't start, because its code failed to load or the browser refuses the site's storage, says so in place of the sentence and the stores: “Study couldn’t start in this browser. Reload the page, or check that this site may keep data.” (BVJ, 2026-12-01, Q388) | 14 | /study and /sheets with the code blocked and with storage refused | built (e8824444) |

## The dares (DA)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| DA-01 | Taken, viii: one line of Fraunces's italic, large, on Home, About, and the 404 page, never two on a page and never in reading or Study | 7 | Covered by TY-16 | built (bae1d1cb, 9c94eefe); BVJ, 2026-12-01: one flourish for each page that is neither scripture nor legal, an italic word at its line's size being emphasis (TY-16) |
| DA-02 | It stays one large line, never a sentence of reading text | 7 | Each line at 1440 and 390 | built (bae1d1cb, 9c94eefe) |
| DA-03 | Each line BVJ's to choose (on Home the letter's first, “No, I don't want my kids near most Bibles, either.”, or “A Bible that's FOR everyone”) | 7 | None; settled by BP-14 | superseded → BP-14 |
| DA-04 | Taken, ix: a colophon at /colophon, “How this site is made,” linked from the footer | 7 | The footer's link; the page builds | built (b8fcd43b, 1253bf85) |
| DA-05 | In plain words it gives the faces and why, what each color means, and the site's promises about contrast, motion, and reading without JavaScript, so it is also the accessibility statement | 7 | The page at 1440 | built (b8fcd43b): “How this site is made” gives the three faces and why (no serif for reading, with the research's limits), each color's one job with its hex, night's colors, and the promises on contrast, focus, size, the measure, motion's four speeds, and reading without JavaScript; checked at 1440 (2026-11-28) |
| DA-06 | The dare's sentence that people direct the site and an AI writes much of its code is BVJ's to word or leave out | 7 | BVJ's answer at Checkpoint A | decided: BVJ dropped it (Q2, “Drop it”), with its section (ada80946) |
| DA-07 | If it is in, the page says as plainly who translates the text | 7 | BVJ's answer at Checkpoint A | not needed: the sentence is out (Q2) |
| DA-08 | Declined, i: the front page is John 1 (“The front page” took John 1 open on the first screen) | 7 | Covered by FR-09 | built (9c94eefe): covered by FR-09; Home's passage is at the page's full width under the opening since Q162 (96b1a463) |
| DA-09 | Declined, ii: a reader's edition by default (Display's “Verse and chapter numbers” and “Footnote letters” put it one switch away) | 4 | Both switches on by default | kept (9b7c10ed): both switches on by default |
| DA-10 | Declined for now, iii: show the argument (a “Compare” switch), revisited with the word links | 4 | No Compare switch | kept (9b7c10ed): no Compare switch |
| DA-11 | Declined where it is left, iv: “Notebook” doesn't become “Notes” | 9, 10 | Covered by NB-18 | kept (664b4526): the place is “Notebook,” its tab “Notes” |
| DA-12 | Declined, v: one highlighter (“Color” kept the four highlighter colors and the six note markers) | 1 | Covered by CO-13 | built (c1bb5383, kept) |
| DA-13 | Declined, vi: pages, not a scroll | 4 | Covered by WB-01 | kept (9b7c10ed): every chapter keeps its page; by WB-01 |
| DA-14 | Declined, vii: retire the header while you read | 3 | The header stays on John 3 at 1440 | built (ec3378b6, kept) |

## Decided with the build plan (BP)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| BP-01 | Featherboa and Study launch together, in one merge that is also Study's public beta, so no computer ever has the new site without Study (settles SD-66) | 14 | Phase 14's launch list | superseded → BP-31 |
| BP-02 | Site 2.0's code is removed, and `SITE-2.0.md` stays as the record (settles WS-03) | 0 | No `data-restyle`, `restyle.css`, or `v2/` left; `SITE-2.0.md` kept | built (63d07ac0) |
| BP-03 | Search's tab for the reader's notes is “Notebook,” not “My Notebook,” by “Controls”' rule of no “My” (overrides SE-05) | 6 | /search with the preview | built (f1a6b2af): the tab is “Notebook” |
| BP-04 | About's rows include License: The LIT, Commitments, License, The Collective, Apps, Release Notes, Support, Contact (overrides HD-24; FP-18 put it under About) | 3 | About ▾ at 1440; `test/featherboa-labels.test.js` | built (ec3378b6); Apps and Release Notes are Read's now (bf09f2de, 358d8b93; HD-46, HD-47) |
| BP-05 | The What's New page is built with the rest, its entries written by hand, with no feed, at `/whats-new` | 7 | /whats-new builds, with no feed | built (1253bf85) |
| BP-06 | Its entries: the apps, dated to their release; the new site (“Featherboa” isn't a public name); and the Study page and its features as a mock-up near the end (words in OP-07) | 7, 13 | The three entries on /whats-new | three drafted: the apps' and the new site's (1253bf85), and Study's public beta, dated with the new site's (ce605602); kept for now (Q3), and Study Desk Phase 6 reviews them all; rebuilt for real as data the page draws whole (Q493): kind and day, summary, pictures, parts, sections, and ways in; the new site's and Study's merged into one announcement under the launch's id, a section each with a screenshot by day and by night (BVJ, 2026-12-19), then accounts and syncing with the apps as a third section, the new look opening with how the site's pages are grouped, and the newest entry's share card, which a new entry must have (the same evening) |
| BP-07 | The pages no section draws (About, Commitments, the Collective, Contact, App support, Support, Courses, Podcast, Privacy, Terms, Unsubscribe, the 404 page, Release Notes, the delete-account page, and the account pages) take the foundations, the header and its line, and the footer, with their words and order as today | 7 | Each page at 1440 and 390; words diffed against `main` | built (bae1d1cb; the account pages, cf6f21c8); words unchanged; Courses since hidden → BP-29; the Collective without its moving row, its top as tall as it holds (Q468), and /contact and its thanks page without the emblem (Q470), 124de1df (BVJ, 2026-12-03); App support's two pages without it too (Q470), and /support without its stock photo (Q472), 8b860d75 |
| BP-08 | /read is the picker at full size under its lede | 4 | None; see BP-23 | built (246ab483), by FP-16; superseded → BP-23, the lede retired (516d168a) |
| BP-09 | /license is the owner's words in the reading column | 4 | /license at 1440 | built (de0085a8; its terms at the reading size in 94a0069e): seen at 1440 on dist |
| BP-10 | BVJ reviews those pages built, and any redrawn becomes its own decision | 7 | At Checkpoint A | answered at Checkpoint A (Q169): BVJ redrew /read (BP-23, built in 516d168a) and left the footer's Books link open (Q290); the link is “Scripture” since 358d8b93 (HD-46) |
| BP-11 | /apps keeps its own look and faces inside the new header and footer, since its stylesheet is the LSC site's too | 7 | /apps at 1440: only the header and footer change | built (c1bb5383); superseded at Checkpoint A (BVJ, 2026-11-28) by the /apps overhaul (af7be978; the AP rows) |
| BP-12 | The icons are Lucide's (ISC license) at a 1.5-pixel stroke, credited in the colophon (the set for CT-17) | 2, 7 | `test/featherboa-icons.test.js`; the colophon's credit | the icons built (7216b1ef); credited in the colophon (b8fcd43b) |
| BP-13 | Fraunces starts at the specimen's settings: softness 50 and wonk on for headings, softness 100 for the paper's numeral, for BVJ to adjust on the preview (settles TY-15's start) | 1, 8 | Computed `font-variation-settings` on a heading and the numeral | built (c1bb5383); the paper's numeral at softness 100 (4c6c2447); BVJ's picks from the side-by-side mock are built (61d38d6e): wonk on for page titles and Home's claim and question only (`--fraunces-title`), off for every other heading and the numerals; Home's name with the wonk too (BVJ, 2026-12-02, Q241; 2f263ac7) |
| BP-14 | The italic lines are each page's own words: on Home the letter's first line, set as its opening; on About “So… who am I?”; on the 404 page “Page not found.” (settles DA-03) | 7 | Each page at 1440 | built (bae1d1cb, 9c94eefe); Home's line asked again now that “for” is in italics, and kept (BVJ, 2026-12-01: “So, yes, keep it”) |
| BP-15 | Study on a phone or tablet says “Study is made for a computer. On a phone or tablet, the free LIT Bible app keeps your notes, highlights, and bookmarks.” (approved; settles SM-05) | 13 | /study at 390 | built (ce605602): /study at 390 says it, with the two stores |
| BP-16 | The front page on a phone keeps the computer's order: the buttons right under the claim and the name, John 1 after them | 7 | Home at 390 | built (9c94eefe): at 390 the claim and the question, then the name and the buttons, then John 1 |
| BP-17 | New address: `/license` (for FP-18) | 4 | The page builds; `npm run check:links` passes | built (de0085a8): the page builds, and `check:links` passes (362 pages) |
| BP-18 | New address: `/colophon` (for DA-04) | 7 | The page builds; `npm run check:links` passes | built (b8fcd43b): the page builds, and `check:links` passes (362 pages) |
| BP-19 | New address: `/settings` for All settings (DI-19) | 4 | The page builds; `npm run check:links` passes | built (96b343e1): it builds, and `npm run check:links` passes; retired before the launch (62b53677, Q492; BVJ, 2026-12-10), so nothing forwards |
| BP-20 | New address: `/study/help` for the help page (ST-13) | 9 | The page builds; `npm run check:links` passes | built (426417d0): /study/help builds, and `npm run check:links` passes (363 pages); moved to /help (Q494) |
| BP-21 | New address: `/whats-new` (BP-05) | 7 | The page builds; `npm run check:links` passes | built (1253bf85) |
| BP-22 | The SBLGNT's credit is in the band under every page's footer: the source-text notice's one sentence beside BVJ's CC BY-NC-ND line, with “Source text and license” to the whole credit on /license, in the words they had; the notice at the end of the Read page and Study, /license's whole credit, and the print's notice stay (BVJ, 2026-11-29, following Fable's licensing research) | 3 | The sentence in the band on /, /john-3/, /glossary/, /search/, an article, and /whats-new/ at 1440 and 390, by day and by night; `test/sblgnt-credit.test.js`; `npm run check:links` | built (f50ab0f9): on all six, at both widths, both themes; the band is the emblem beside a block as wide as the text column (Q285, Q286); BVJ, 2026-12-01 (Q285, Q286): the notice at the end of the Read page, the introductions, /read, and Study is gone, and its sentence prints with the credit (6a4e501b; OS-09) |
| BP-23 | /read is what the header's Read opens, and looks like the Read page in every way above where the chapter would be (the header, the place line, and on a phone the two bars), with the books grid where the chapter and its margins would be, so that a chapter picked seems to open in place; the lede, its heading, and the emblem retire (BVJ, Checkpoint A, Q169; supersedes FP-15, HD-03, and BP-08) | 4 | /read at 1440, 820, and 375, by day and by night, and without JavaScript: the line, the bars, a chapter picked, “/” and G; `test/featherboa-picker.test.js`, `test/places.test.js` | built (516d168a): checked on dist at 1440 by day, 820 and 375 by night, and without JavaScript at 1440; Romans 8 picked opens under the same header and line; the queue's Q287 to Q293; its line says “Read ▾ / Scripture” (358d8b93); its Search stands where a chapter's does (BVJ, Q289; 84758b81, Q434); and the two pages cross over, the header and line held still (Q291; 5b662b28), from the first click (80443731), kept as it is (BVJ, 2026-12-02: “Yes, keep it”) |
| BP-24 | With Study the Read page is three panes: the reader's note and bookmark icons on the left (the text's own margin, moving with it), the text in the middle, and the Notebook on the right, scrolling on its own, with no close or minimize; the lines between them drag; a footnote opens over the left pane, or over the right pane where the window folds the left to its icons (BVJ, 2026-11-29; supersedes BS-15 beside the text) | 9 | John 3 at 1440, 1280, and 1100, by day and by night: the icons, a note's circle, a footnote, the lines, and the floating Notebook below the panes; `test/desk-read-panes-dom.test.js`, `test/desk-tour-panes-dom.test.js` | built (f74d6e3b); the queue's Q294 to Q303; a bookmark's icon shows its row in the Notebook tab, ringed for a moment (BVJ, 2026-12-05, Q482, c7335170) |
| BP-25 | On the Read page's place line ‹ › sit right after the picker, moving with the book's name, and Search stands over the text column's right edge as the page opens it: the window, the reader's size and face, and Study's move for the Notebook move it, and a dragged line never does; Search is the Read page's alone (BVJ, 2026-11-29; replaces FP-28's order) | 4, 9 | `test/featherboa-picker.test.js`: the line's order, Search over the text's edge, a drag never moving it, an introduction's column measured; John 3 at 1440 with the preview, before and after a drag, in Chrome with real scroll bars | built (db9d1ff6): Search's edge on the text's, unmoved by a drag; which of BVJ's two places ‹ › take is the queue's Q330; as built (BVJ, 2026-12-01, Q330: “yes”) |
| BP-26 | Panes are parted by lines, not boxes: the Notebook beside the text has the page's background and a hairline down its left from the place line's progress line to the license band's line, and Study's sidebar and panes have no box, parted by lines that meet the title row's and the notice's; a Notebook floating over the text keeps its card (BVJ, 2026-11-29) | 9 | John 3 and /study at 1440, by day and by night; `test/desk-widths-hint.test.js` (the line's grip against the right pane's line) | built (db9d1ff6) |
| BP-27 | The Notebook beside the text is always its full height, the window less the place line, the rest hidden above or below as the page scrolls, and it is not height-adjustable; Study takes the same rule, its sidebar and panes the window less its sticky title row (BVJ, 2026-11-29; Study's is the build's reading of “the same for the Study screen”) | 9 | `test/desk-margin.test.js` (the height is the stylesheet's alone); John 3 at 1440 scrolled from the header to the license band; /study at 1440 | built (db9d1ff6); Study's reading is the queue's Q331; approved (BVJ, 2026-12-01, Q331: “yes”); at the page's top the pane shows its foot, its own top under the line and the header (SD-70; 08995e0f); since E272 (BVJ, 2026-12-07) the pane is pinned where the line sits while the header is away, its title row and tabs riding with the line over a list that holds still |
| BP-28 | The Notebook pane runs beside every chapter the page holds, a chapter read on into above included (BVJ's bug of 2026-11-29: after picking John 3, John 1 and 2 had none) | 9 | `test/desk-frame.test.js` (the Notebook starts at the top of `<main>`); John 3 scrolled up into John 1 at 1440 | built (db9d1ff6) |
| BP-29 | /courses is hidden until a course opens: in no menu, not in the footer, out of search and the sitemap, and noindex, all of which goes when a course opens and Courses joins Learn (BVJ, 2026-11-29, answering the docs audit: “courses should be kept out of the footer, search, and sitemap” and “no index until courses are developed”; amends BP-07 for Courses) | 7 | `test/courses-hidden.test.js` | built (d9fe99ca) |
| BP-30 | A sheet always keeps at least two thirds of Study's space: the pane beside a sheet drags, or steps by the line's menu, no wider than a third of the panes' width (the sidebar not counted), the 280px floor still holding; the Notebook and a collection keep the floor alone (BVJ, 2026-11-29, answering the docs audit: “Yes, cap it”) | 9 | `test/desk-study.test.js`: “a sheet always keeps two thirds” (`lineBounds` and `dragLine`, which the drag, the arrow keys, and the menu's steps share) and “the Notebook and a collection keep the 280px floor alone” | built (d9fe99ca) |
| BP-31 | Featherboa, Study, and accounts go public together on the day sync launches, by the steps in `STUDY-DESK.md`'s Phase 6, "At launch," which take Phase 14's list; merging PR #736 changes nothing for most visitors, the three active only with the preview on (BVJ, 2026-11-30: “When PR 736 merges, there should be no changes for most site visitors. Only with previews turned on in the browser.”; amends BP-01, settles SD-66) | 14 | `STUDY-DESK.md`'s "At launch" holds the list; when the merge comes is Q373 | superseded → BP-32 |
| BP-32 | PR #736 waits to merge until the launch, and the merge opens the new site and Study's public beta together by default: Phase 14 builds Study's opening into it, leaving `STUDY-DESK.md`'s Phase 6 only BVJ's words and the day; accounts open by their own change, with the merge or after it; another staging (the site shortly before Study and accounts, all three at once, or three stages) stays BVJ's to choose later, recorded in that Phase 6 (BVJ, 2026-11-30, that evening: “we can finish all the way through Phase 14 without deferring anything to Study Desk Phase 6”; “can we have Phase 14 include turning on Study for all users as the public beta once the PR merges? that would make the site and Study launch together by default, without any extra step on my part.”; answers Q373, amends BP-31, restores BP-01's one merge) | 14 | Phase 14's last commit opens Study (Q375); `STUDY-DESK.md`'s Phase 6 records the default and the stagings | built (b181c26c, 9a2057bc): the launch's mark, band, and window with no words of their own, then Study's opening as one commit, the phase's last; BVJ's words and day (Q4, Q5) and accounts' own change wait (Study Desk Phase 6) |

## /apps under the mirror's new principle (AP)

BVJ at Checkpoint A (2026-11-28): /apps takes the same overhaul as every
page, to the same standards, and the mirror with the LSC site carries the
content and the page's own design while each site keeps its own design
(`SITE-FEATHERBOA.md`, Checkpoint A's section B). The rows are the
record's rules as they meet /apps. They supersede BP-11.

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| AP-01 | The mirror carries the content and the page's own design; site design (faces, sizes, inks, links, buttons, corners, shadows, speeds, spacing) is each site's, reaching the page through `--apps-*` hooks the mirror reads and each site answers | 7 | `test/featherboa-apps.test.js`: the hooks the mirror reads are exactly those `pages/apps-site.css` and the Studio's board answer, and the mirror defines none | built (af7be978): 33 hooks, listed at the head of `apps.css`; LSC's bridge answers them before its next copy (Q274) |
| AP-02 | Every hook litbible answers is a decided token | 7 | The same test: each answer is a size, leading, face, color, corner, speed, curve, gutter, or `--ch` token, or `none` or `normal` | built (af7be978) |
| AP-03 | The mirror writes no site design: no face, size, weight, tracking, capitals, corner, shadow, filter, speed, link, or button look, and no color but the page's own | 7 | The same test reads every mirrored stylesheet | built (af7be978): the page's own exceptions are named in the test (the app icons' corners, a device picture's 18px, the dot's circle and ring, white on a band) |
| AP-04 | Reading text in Source Sans 3 (TY-05): the body, the ledes, and the comparison's texts | 7 | `test/featherboa-fonts.test.js` with no /apps exemption; computed families at 1440 and 390 | built (af7be978): `pages/apps-legacy.css` is deleted, so Inter and Crimson Text leave /apps |
| AP-05 | Serif for headings only (TY-01): the serif ledes, the comparison's texts, the negations, and emphasis leave Crimson Text | 7 | The same | built (af7be978) |
| AP-06 | Headings in Fraunces, the variable font (TY-04): the title with the titles' axes, the other titles with the headings' (Q168) | 7 | Computed `font-variation-settings` on the h1 and an h2 | built (af7be978): `--apps-axes-hero` and `--apps-axes-display`, set after the `font` shorthand, which resets them |
| AP-07 | Controls in Atkinson Hyperlegible Next (TY-06): the store buttons, the seasons, and the small labels | 7 | Computed family on a button, a season, an eyebrow | built (af7be978): the buttons and the seasons are the kit's; the eyebrows and the comparison's labels are Small label |
| AP-08 | The ten sizes: every text size on /apps is one of them, and the page's private scale goes | 7 | `test/featherboa-sizes.test.js` with no /apps exemption; the mirror's sizes only through `--apps-type-*` | built (af7be978): nine roles; the private relaxing at 640px went, since Title and Heading set their own |
| AP-09 | The page's title is a Title (SZ-02), not the front door's Headline (SZ-01) | 7 | Measured: 62px at 1440, 48px at 390, leading 1 | built (af7be978) (Q275) |
| AP-10 | Sections' titles at Heading, cards' at Subhead (SZ-03, SZ-04): the callouts', the carousel's, the comparison's reference | 7 | Computed sizes at 1440 | built (af7be978) (Q276) |
| AP-11 | Text columns in `--ch`, never the `ch` unit | 7 | The apps test: no `ch` width in the mirror, each `calc(N * var(--apps-ch))` | built (af7be978) |
| AP-12 | What can be pressed is deep green, and nothing else is (CO-19): the eyebrows, the negations, and the LIT column's label in the second ink, in sentence case | 7 | Computed color and `text-transform` of an eyebrow | built (af7be978): `--apps-accent` is the second ink, `--apps-case-small` `none` |
| AP-13 | The grays are the ink at 78 and 66 percent; the page, the tint, and the hairline are the site's | 7 | No color in `apps-site.css` but tokens | built (af7be978) |
| AP-14 | Night is the site's (NI-01): /apps' night page, bands, and cards come from the tokens | 7 | /apps at night: no seam at the header or the footer | built (af7be978): Q161 is superseded |
| AP-15 | The season colors and bands are the iOS app's, the page's own design, and stay in the mirror | 7 | `test/apps-studio.test.js`; CO-08's grep | held (af7be978) |
| AP-16 | Words on a band reach 4.5:1 | 7 | The apps test: white on each band by day and by night, at rest and under a pointed season's wash | built (af7be978), and checked by the apps test: Easter's band by day is BDR's web gold, `#946F00` (Q278, 9aadd4f1), 4.6:1 at rest; a tab pointed at shades the band by day (a tenth of black, 5.5:1 on the gold) and lights it after dark (a tenth of white, over 9:1), so every band passes pointed at too, with no known miss (BDR, 2026-11-30, Q278) |
| AP-17 | One spacing scale (SZ-12): the page's private steps go, and it reads each site's | 7 | `test/featherboa-spacing.test.js` over the mirror, each value that places a box named | built (af7be978): `--space-8` is now the site's 64 |
| AP-18 | Two corners (SU-04): a card's is the floating 10, a control's the pressed 6 | 7 | The apps test; the kit's own | built (af7be978): the callouts, the carousel's card, and the comparison's columns take `--apps-radius-card`; the app icons' corners and the devices' 18px are the pictures' own |
| AP-19 | One shadow, for what floats (SU-05): the devices' pictures cast none | 7 | Computed `filter` on a device's picture | built (af7be978) (Q280) |
| AP-20 | Space first, a hairline second, a tint third (SU-03): the comparison's columns | 7 | Both columns at 1440 by day and by night | built (af7be978): the LIT's on the page with a hairline, the traditional text on the tint (Q281) |
| AP-21 | The kit's buttons (KT-02): the mirror draws none, and each site passes its class names | 7 | The apps test: `apps.astro` passes the kit's names, and no stylesheet here draws the fallbacks | built (af7be978): `classes` (`render.ts`) |
| AP-22 | A view uses filled once: App Store filled, Google Play tinted | 7 | The hero's and the closing section's pairs at 1440 and 390 | built (af7be978) (Q277) |
| AP-23 | Pointed at is one step stronger, at once (KT-05, MO-01) | 7 | `test/featherboa-motion.test.js` | built (af7be978): the links' fade and the buttons' transitions left with their rules |
| AP-24 | Links are deep green, underlined when pointed at | 7 | Computed color of a link in /apps' body | built (af7be978): `.apps a` left the mirror |
| AP-25 | Brands' marks from simple-icons | 7 | The Apple and Android marks' paths; `board/page.js` in step | built (fde735ea): simple-icons' Apple and Android, written out in the mirror, held to the package by the apps test (Q282, BDR) |
| AP-26 | The seasons are tabs: they change what the stage shows | 7 | A tablist with the arrow keys; `page.js` in step | built: the kit's tab look (af7be978), and a tablist with the arrows, Home, and End, each tab's panel its screenshot (fde735ea; Q282, BDR) |
| AP-27 | The seasons take the kit's target and corner, white on their band | 7 | Measured at 1440 and 390; contrast on every band | built (af7be978): `kit-tab`, the kit's inks pinned to white on their row |
| AP-28 | Four speeds, one curve (MO) | 7 | The apps test: the carousel's transitions read `--apps-dur-*` and `--apps-ease` | built (af7be978): its crossfade at Settled, its change of season at Large |
| AP-29 | Nothing loops (MO-07) | 7 | The carousel rests after the decided passes; a keyboard can stop it | built (9aadd4f1): one pass, then rest (Q279, BDR); a press or keyboard focus on a season ends it |
| AP-30 | Emphasis is each site's; the comparison's note is upright | 7 | Computed `font-style` | built (af7be978) |
| AP-31 | Dead rules go | 7 | No rule left for markup that is gone | built (af7be978): `.btn--soon`, `.hero__beta`, `.apps .greek`, and the unread tokens |
| AP-32 | Night in both selectors | all (1) | `test/featherboa-css-rules.test.js`, which now reads the mirror and `apps-site.css` | held (af7be978) |
| AP-33 | The Display tray leaves designed pages to the browser's zoom | 4 | The tray at its largest leaves /apps as it is | held |
| AP-34 | BP-11 is superseded | 7 | BP-11's row and Q161 | done with the record |
| AP-35 | /apps no longer names Inter (OP-02) | 1 | `test/featherboa-fonts.test.js` without /apps | built (af7be978) |
| AP-36 | The Studio's board draws the page as it ships | 7 | `test/apps-studio.test.js` | built (af7be978): `board-css.mjs`'s `BASE` answers every hook at litbible's numbers in system faces, with stand-in controls, and `page.css` is regenerated; republishing the board from BDR's account is open (Q274) |
| AP-37 | The docs move with the code | all (0) | `src/components/apps/CLAUDE.md`, `src/styles/CLAUDE.md`, `BDR-ONBOARDING.md` | built (af7be978) |
| AP-38 | The words and pictures are BDR's | 7 | `git diff origin/main` over `src/content/` and `public/assets/` is empty | held (af7be978) |
| AP-39 | A way to App support near the foot of /apps (BVJ, Q27), the site's own | 7 | `test/featherboa-apps.test.js`: the line after the sections links /app-support, and nothing mirrored does | built (f7fe42b9) (Q284); BVJ's answer (2026-12-01, Q284: “yes, and it can be mirrored on the LSC site also”): the line ends the closing section, in a mirrored file (a1c0383c); on litbible.net it is written from the root, so a preview's opens the preview's page (124de1df, Q471) |

## Open (OP)

| ID | Decision | Phase | Check | State |
|---|---|---|---|---|
| OP-01 | Fraunces's settings, adjusted on the preview from the starting values (BP-13) | 1 | BVJ on the preview | built (61d38d6e): BVJ's picks from the side-by-side mock (Q168); the file's cut follows (Q7, Q8); Home's name line took the headings' setting, which BVJ looks at on the preview (Q241); answered (BVJ, 2026-12-02: “I like the wonk for Q241”; 2f263ac7) |
| OP-02 | What else names Inter, beyond the two settled: the verse image's name and address (OS-19) and the margin notes' Plain face (RP-23); /apps keeps it | 1 | A search of the code when it is built | answered (c1bb5383): print and the verse image (Phase 8), a sheet's faces (Phase 11), and /apps; the fonts test's `LATER` map lists them; /apps no longer names it (af7be978) |
| OP-03 | Whether Source Sans 3 has the SBLGNT's text-critical signs | 12 | ⸀ and its kin drawn in Source Sans 3, or Cardo kept (TY-20) | answered in Phase 12 (6f690440): it hasn't them as served, so Cardo's signs stay (TY-20) |
| OP-04 | Whether Source Sans 3's served file has old-style figures | 1 | The served file's `onum` feature, for SZ-24 | answered: no; BVJ said yes to cutting a file that has them, after OP-01 (Q7) |
| OP-05 | The glossary's third opening paragraph: Claude's draft (“As you look through the entries below…”) for BVJ to approve or rewrite at the build's review | 7 | BVJ's answer at Checkpoint A | answered: BVJ approved the draft (Q1, ada80946) |
| OP-06 | The colophon's sentence about how the site is made: Claude drafts it, and it is decided at the build's review | 7 | BVJ's answer at Checkpoint A | answered: “Drop it” (Q2); the section is gone (ada80946) |
| OP-07 | The What's New page's words: its three entries, drafted in the build | 7, 13 | BVJ's answer at Checkpoint A | answered: kept for now, and reviewed in Study Desk Phase 6 (Q3) |
| OP-08 | The launch's announcement, drafted in the build | 14 | BVJ's answer at Checkpoint B | moved to Study Desk Phase 6 (Q4, BVJ 2026-11-28), and what shows it too (BVJ 2026-11-30) |
| OP-09 | When a part is built, its rules go into the area file for its code (`src/styles/CLAUDE.md` for fonts), and the record keeps the decisions and their reasons | all (1) | Each phase's commit updates its area file | held: each phase's commit updates its area file; at Checkpoint A `src/styles/CLAUDE.md` took the ten sizes and the nine steps (ed02c887, 00df0212) |
