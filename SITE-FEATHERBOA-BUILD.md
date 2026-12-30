# Building Featherboa

How Featherboa gets built. `SITE-FEATHERBOA.md` (the record) says **what**
to build, with BVJ's words and reasons. This file says **how**: the order of
work, the rules that keep the build faithful to the record, how it is
checked, and how the questions reach BVJ. BVJ makes every call (2026-11-27:
“I make all the calls”).

**Status: approved by BVJ on 2026-11-27**, with the answers in "Questions
answered before the run." An Opus session at maximum effort builds it, with
subagents, running as far as it can without asking. The sections
"Progress" and "The queue" are the run's own to edit; every other section
changes only with BVJ's say.

## The run in one paragraph

One branch, `claude/featherboa-build`, cut from `main` in a fresh worktree,
with a draft pull request opened at once so CI runs on every push and
Cloudflare Pages keeps a preview of the branch at
`claude-featherboa-build.litbible.pages.dev`. Fifteen phases (0 to 14),
foundations first, then the public site, then Study, then the launch:
**the pull request waits to merge until the launch, and the merge opens
the new site and Study's public beta together by default** (BVJ,
2026-11-30, that evening, answering Q373), so Phase 14 builds Study's
opening into it and leaves `STUDY-DESK.md`'s Phase 6 only BVJ's words and
the day. Accounts open with the merge too, since the beta address tests
them live first (BVJ, `STUDY-DESK.md`, the private beta's decision 3, 2026-12-18, which replaced "by
their own change"), and another staging stays BVJ's to choose later
(Q375). Each
phase starts by merging `main` in, ends with every check green and the
preview updated, and marks its rows in the ledger. Where the record doesn't settle something,
the run takes the most reversible choice that follows the record's own
rules, writes it in "The queue," and keeps going; the queue goes to BVJ at
the two checkpoints. Nothing goes to `main` until BVJ merges the pull
request.

## Rules for the run

### Fidelity

1. **The record is the specification.** Before building a part, read its
   section of `SITE-FEATHERBOA.md` whole, and the sections it points to.
   Build what it says, in its words. A label, a name, or a sentence in
   reader-facing text comes from the record when the record gives it.
2. **Where two sections disagree, the later decision wins**, and the record
   says so in the later one. The pairs are listed under "Where the record
   reverses itself" below, so none is built from the superseded half.
3. **Nothing outside the record without a note.** "The kit" says it: if a
   screen needs something the record doesn't draw, that is a design
   conversation before it is code. The run takes the nearest pattern the
   record does decide, builds it, and writes it in the queue with what it
   chose, why, and what it would cost to change. It never invents a new
   control, color, size, or word for a reader when a decided one serves.
4. **Site 2.0's decisions don't carry over** (BVJ, 2026-11-26). A 2.0 page
   is not a precedent; only the record is.
5. **The ledger is the checklist.** Phase 0 turns every decision in the
   record into a row (below). A phase isn't done until each of its rows is
   built and checked, or queued with a reason.

### What the run never changes

Any of these is a **hard stop**: the run leaves it alone, writes the
question in the queue as blocking, and works on something else.

- **The apps' contract**: `public/api/` and everything that generates it
  (`src/data/` but the release-notes skip file, `src/content/glossary/`,
  `src/data/intros/`, and the `scripts/build-*` steps that write
  `public/api/`, `public/glossary.json`, the manifest, and the release-notes
  feed). `git diff origin/main...HEAD` over those paths stays empty. The
  glossary's Greek spelling is read at build time from
  `scripts/lib/glossary-lemmas.mjs`, never added to an entry.
- **Scripture and the owner's words**: chapter JSON, footnotes, intros,
  articles, glossary entries, the letter on Home, the license terms, About,
  and every page BVJ wrote. The record moves some of them (the license to
  its own page, the letter whole on Home) with the words unchanged.
- **The record format** (`STUDY-DESK-FORMAT.md`) except the one change the
  record makes (Sheets' Style fonts: "Sans" and "Handwriting" leave the
  set), and the encryption spec, the sync, and the notebook service, which
  Featherboa doesn't touch ("First visit, signing in, and sync").
- **The mirrored /apps files** (`src/components/apps/CLAUDE.md`): byte for
  byte the LSC site's too.
- **Merging, pushing to `main`, deploying a Worker, or anything in a
  dashboard.** The run pushes only its own branch.

### Words

- American conventions, the Oxford comma, curly quotes, and no em dashes in
  any reader-facing text the run writes (root `CLAUDE.md`, "Key
  Conventions").
- Labels follow "Controls": verb then thing, sentence case, an ellipsis
  only when more is asked, no "My," no articles.
- **"Study," never "Study Desk,"** in anything a reader sees; code and
  records keep `desk-*`, `data-desk`, and `STUDY-DESK.md`. The reading page
  is "the Read page" in docs; reader labels are worded case by case ("Read
  Romans 8").
- Drafts of words that wait for someone else are marked in the queue: the
  account and privacy words wait for step SK5 ("First visit, signing in,
  and sync"). Step SK5 is written and merged (2026-12-14), and its
  list is settled under Q382.

### Code

- The repo's rules stand: every dark style in both selectors, text columns
  sized in `--ch`, focus rings from `--focus-ring`, every page working
  without JavaScript, reduced motion honored, a link off the site in a new
  tab with `rel="noopener noreferrer"`, the Study code downloaded only with
  `data-desk="on"`, and the chapter-file and alignment rules (root
  `CLAUDE.md`, "Rules that apply everywhere").
- **Docs move with the code.** Each area `CLAUDE.md` holds notes of the
  form "Featherboa … (`SITE-FEATHERBOA.md`, "…"); until it is built, this
  holds" (58 of them in 13 files on 2026-11-27). When the part is built, the
  note becomes the rule, in the same commit, and the old rule goes. The
  docs test's size limits hold; move detail rather than raise them.
- **Tests follow the new behavior.** A test that checks old markup or
  wording is rewritten to check the new; a test that guards a contract (the
  API, chapter files, the print credit, the license anchors, storage keys,
  the CSP) is never weakened. New rules get tests (below).
- **Subagents** follow the root `CLAUDE.md` rule: at most two Sonnet, two
  Haiku, and one Opus at a time. Haiku for fully specified mechanical
  passes (pointing every transition at a duration token, a rename across
  files); Sonnet for a scoped component or a test rewrite; Opus for the
  ledger, Study's architecture, and the audits. Two tasks that touch the
  same files run one after the other. Subagents work in the run's own
  worktree.

## Where the record reverses itself

Build the right-hand side.

| Earlier | Later, and built |
|---|---|
| "Study Desk," "Open in Study Desk," and "Study Desk ▾" ("Controls," "The reading page," "Finding a passage," "Search," "The Study Desk") | The page is **Study** at **/study**, and the link is the verb and the passage, **"Study Romans 8"**, in the place line and in Search's second row ("Study and its places," "The names") |
| Study's title row with the heading "Study Desk" ("The Study Desk"), then no heading ("Study and its places") | The row carries the line under the header: "Fold sidebar," "Study / Sheets ▾ / Advent 2 handout," then the pane count and Full screen ("Four places: the header") |
| Sheets and collections as tabs in any pane; two sheets side by side; dragging from the sidebar onto a pane ("The Study Desk") | Places of their own on the Study page, with a pane beside ("Study and its places") |
| The Notebook as the Notes tab on "Everything" ("The Study Desk," "The Notebook") | The Notebook is a place; the Notes tab lists "This chapter," with "All 128 in the Notebook" |
| The Trash as a tab | A place of one pane |
| The Read page's Notebook panel with four tabs, Greek among them ("Beside scripture") | Three tabs: Notes, Footnotes, This verse; This verse's Greek words open Study ("The Greek is Study's") |
| Study's row in the widths table, "A 236 sidebar that never moves" | A sidebar that folds to icons ("The sidebar") |
| The drop numeral on the screen ("The reading page") | Gone on the screen, kept on paper ("A whole book," "Off the screen") |
| The way on at every chapter's foot ("The reading page") | At the book's end, and at each chapter's foot without JavaScript ("A whole book") |
| "In the notes ↓" going to the list at the chapter's end ("The reading page") | The Notebook's Footnotes tab at the note where the panel runs, the Footnotes sheet or panel elsewhere ("A whole book," "The phone") |
| Display's "Verse numbers" | "Verse and chapter numbers," hiding the chapters' headings too ("A whole book") |
| /read's rest staying under the picker | Split: /read is the picker at full size, the license its own page ("Finding a passage") |
| A "Select" button for the desk's lists | Choosing rows, then acting ("The Notebook," "Select, then act") |
| The bulk deletes on choosing rows | All settings' last section, "Delete in bulk" ("The Notebook"), then each place's Choose all and Delete…, and the Trash's "Empty trash…" (Q491) |
| News behind a dot beside About | Marked where its subject lives; Release Notes and the What's New page placed in "Four places: the header" |
| The line under the header naming the place in plain words, "About / Contact" ("The line under the header") | On a page in Learn or About the place is a menu of its pages, "About ▾ / Contact" ("The places' lists and About's rail") |
| Four of About's pages with a rail of About's pages ("The places' lists and About's rail," HD-42 to HD-45) | A rail of the page's own contents on The LIT, the podcast, and the glossary, with its order's switch; none on Commitments, the license, the Collective, or the rest ("The contents rails," BVJ, Q305) |
| Read in the header with no menu, /apps after The LIT under About, Release Notes under About (Q169, HD-02) | Read's menu: Scripture, Apps, Release Notes ("Four places: the header," BVJ, Q429) |
| "My Notes," "My Notebook," "Scripture page(s)" (E70, BA138, E130) | "Notes," "Notebook," "the Read page" ("Controls," "Study and its places") |

Two pairs the record had left unsettled are settled in its last decided
section, "Decided with the build plan": Search's tab is "Notebook," and
License is among About's rows. That section holds wherever it differs from
an earlier one.

## Branch, preview, and launch

- **The branch** is `claude/featherboa-build`, cut from `main` in a new
  worktree. It is pushed after every phase, and more often when a phase is
  long. `main` is merged in (never rebased: the branch is pushed and has a
  pull request) at the start of each phase and whenever a pull request
  touching the same files lands. A conflict keeps `main`'s behavior and
  reapplies Featherboa's look and structure to it; the merge commit says
  what was resolved.
- **The pull request** is opened as a draft in Phase 0, titled "Featherboa:
  the site's new design," with Auto-fix on (never auto-merge). Its
  description carries the phase list and links this file; each phase adds a
  line. It says that `/privacy` changes (Phase 9 renames Study there), so
  the LSC notice will fire at merge (`src/pages/CLAUDE.md`, rule 1).
- **The preview** is Cloudflare Pages' build of the branch. Pages marks
  preview builds noindex; check the header once. The Study parts need
  `?desk=on` once on that address, as on the live site.
- **Checkpoint A** comes after Phase 8, when the public site is done: an
  audit and the queue to BVJ. The run keeps going into Phase 9 while BVJ
  answers (BVJ, 2026-11-27: “keep going through Checkpoint A and
  beyond”): the queue is sent as a file, and the run doesn't wait for it.
- **Checkpoint B** comes after Phase 14: the final audit, the queue, and
  the launch list.
- **The merge is the launch: the new site and Study's public beta
  together, by default** (BVJ, 2026-11-30, two messages that evening,
  answering Q373: “OK, since we're going to merge the PR when we're ready
  to launch, we can finish all the way through Phase 14 without deferring
  anything to Study Desk Phase 6. We will decide later whether to merge it
  and have featherboa go live shortly before launching the desk/Study and
  accounts or at the same time or in three stages, with each launching
  separately. Have that be what is recorded in Phase 6.” Then: “If we're
  going to wait to merge it instead of putting it behind a preview switch,
  can we have Phase 14 include turning on Study for all users as the
  public beta once the PR merges? that would make the site and Study
  launch together by default, without any extra step on my part.”). It
  amends that morning's record, under which the three went public on the
  sync's day, merging changed nothing for most visitors, and Phase 14's
  list moved to `STUDY-DESK.md`'s Phase 6: the list is Phase 14's again,
  and Phase 6 records the default and the stagings BVJ may still choose
  (the site shortly before Study and accounts, all three at once, or three
  stages, each launching separately). Accounts open with the merge
  (`src/scripts/desk/account/CLAUDE.md`, rule 11; the private beta's decision 3, 2026-12-18, which
  replaced "by their own change, with the merge or after it"). Phase 14
  keeps a later staging cheap (Q375). Until Phase 14 the branch kept
  Study and accounts behind their preview switches, as `main` does; since
  2026-12-18 the branch has no account switch, and accounts are open where
  the production service takes the page (the beta address now). The merge method is a merge commit, so each phase stays a unit for
  a later bisect. The merge commit touches
  `src/data/release-notes-skip.md` (a design isn't a text change) and logs
  why there. BVJ times the merge.
- **Study work on `main` continues meanwhile** (the sync, the service, and
  BDR's work), and Phases 9 to 13 collide with any of it that changes
  Study's interface. The run merges `main` at the start of each phase and
  resolves the conflicts, keeping `main`'s behavior.

## The ledger

Phase 0 writes `FEATHERBOA-LEDGER.md` at the root, with a row in the root
`CLAUDE.md`'s Important Files table.

- **One row per decision**, in the record's order: every bullet, every row
  of a decision table, and every "goes," "stays," and "kept." An ID by
  section (TY Type, CO Color, SU Surfaces, SZ Sizes, CT Controls, KT the
  kit, MO Motion, NI Night, NX Nothing interrupts, RP the reading page, BS
  Beside scripture, FP Finding a passage, DI Display, WB A whole book, PH
  the phone, SE Search, GL the glossary and articles, OS Off the screen, HD
  Four places, FR the front page, SD the Study Desk, NB the Notebook, SH
  Sheets, ST Study and its places, GK the Greek, AC First visit and sync,
  SM Small screens, DA the dares), then a number: `RP-07`.
- **Columns**: ID, the decision in one line (the record's words where they
  fit), the phase, how it is checked (a test's name, a measurement, or what
  to look at in the preview), and its state: open, built (the commit),
  checked, or queued (the queue's number). A row superseded by a later one
  ("Where the record reverses itself") is marked so and points at it.
- **Made by an Opus subagent and checked by a Sonnet one** that reads the
  record without the ledger and lists any decision it can't find a row for.
  The run adds the missing rows before Phase 1.

## Order of work

Each phase names the record's sections it builds, the code it mainly
touches, and what has to be true before it is done. File names are from a
survey on 2026-11-27; grep when one has moved.

### Phase 0: Set up, clear Site 2.0, write the ledger

- The worktree, the branch, `npm install` in the worktree (it then has its
  own `node_modules`), the draft pull request, and Auto-fix.
- **Site 2.0's code goes** (if BVJ says so, question 2): `src/styles/v2/`
  (24 files), `restyle.css`, the four `v2-*.js` scripts, the `data-v2`
  elements (80 in 32 files; their `data-v1` twins stay, unwrapped), every
  `data-restyle` rule left in the other stylesheets, the stamp and the
  critical CSS in `Layout.astro`, and the tests that hold them
  (`restyle-css`, `site2-css`, `v2-*`). First save, in the ledger's notes,
  what Phase 3 reuses: `v2-scripture.js`'s hiding of the phone's bar on a
  scroll down and its return on a scroll up. `SITE-2.0.md` stays as the
  record, with a first line saying Featherboa replaced it.
- The ledger, made and checked.
- **Baselines**, written into this file's "Progress": the font bytes and the
  gzipped page weight of `dist/john-3/` and the home page, from a build of
  `main`, and the current contrast pairs.

Done when: the build, tests, and links pass with 2.0 gone and the site
looking as it does on `main` without the preview; the ledger is complete.

### Phase 1: Foundations

"Type," "Color," "Surfaces," "Sizes, space, and the measure," "Motion,"
and "Night."

- **Fonts**: add `@fontsource-variable/fraunces` (check that its files
  carry the `SOFT` and `WONK` axes, and serve only the axes and weights
  used) and `@fontsource-variable/source-sans-3` (Latin and polytonic
  Greek). Literata waits for Phase 11, where only a sheet uses it.
  Atkinson Hyperlegible Next, OpenDyslexic, Cardo, Noto Sans Hebrew, and
  the two built fonts in `public/fonts/` stay. **Inter and Crimson Text
  leave every page but /apps** (question 9 keeps /apps' faces); the verse
  image keeps them until Phase 8, and a sheet's stored "Sans" until Phase
  11. `Layout.astro`'s preloads follow.
- **One token file**, `src/styles/tokens.css`, imported first: the colors
  by day and by night (paper, ink and its 78% and 66%, LIT Green, deep
  green, sunshine, red, the four highlighter washes by night), the ten
  sizes, the nine spacing steps, the two radii, the one shadow, the four
  durations and the curve, the focus ring, and `--ch` per face. The
  existing custom properties in `global.css` point at the tokens or go.
- **The three reading sizes refit**: measure Source Sans 3's x-height
  against the proposal's drawing, as "Type" found 20.2px for Inter's 18,
  and check the line heights. The measure stays 45 to 75 characters in
  every face, at every size, through `--ch`.
- **Fraunces's settings**: the specimen's to start (question 12).
- **Surfaces**: the cream and the sheet go; space, then a hairline, then a
  tint; the one shadow only on what floats. **Motion**: one pass pointing
  every transition and animation at a token (a Haiku task). **Night**: the
  dark page `#111411`, text `#ECEEE8`, green lifted to `#2DB463`, depth by a
  lighter surface and a hairline.
- **New tests**: the token values; the contrast table, computed from the
  tokens with the WCAG formula, by day and by night, at the record's
  thresholds; no transition outside the four durations; no font family
  outside the decided faces (but /apps).

Done when: every page is in the new faces, colors, and spacing, on the old
layouts. John 1 on the preview is the proposal's specimen page, ready for
BVJ's look and the five-reader test (question 11).

### Phase 2: The kit and its words

"Controls" and "The kit."

- `src/styles/kit.css`: the ten controls (eleven since the Notebook rows'
  chip, 2c4f5097, Q426) in five states, used by the
  header, the reading page, and the desk, in place of the button rules in
  `global.css`, `desk.css` (E126's four kinds), and the page stylesheets.
  Unavailable stays legible (4.5:1, never `opacity`), its reason reachable
  without a pointer. Six-pixel corners on what is pressed; switches, color
  dots, and the emblem the only round things.
- **The icon set**: the sixteen icons the record names, on a 24-pixel grid,
  1.5-pixel stroke, round ends (question 10 on their source), in one module
  that both `.astro` files and client scripts read
  (`src/lib/icons.mjs`), since the desk builds its interface in script.
  Typed glyphs (× ‹ › ▾) stop standing in for icons.
- **The labels' grammar and renames** ("Controls"' table), done here for
  the shared pieces and with each surface's own phase for the rest.
- Today's green-filled pills become tabs or a row of choices; "on" is a
  fill or a green underline with a heavier weight (E160 settled).

Done when: no button rule outside `kit.css`; every control on every page
draws from the kit; the icon module serves both sides.

### Phase 3: The header, the line under it, the footer, and the phone's bars

"Four places: the header," and "The phone"'s two bars and menu.

- `SiteHeader.astro` and `header-menus.js`: Read, Study, Learn, and About,
  the current one underlined in green; menus with ▾ for Learn, Study, and
  About, with the record's names; "LIT Bible" always, so **the title swap
  retires** (its inline script, and `test/header-title.test.js`); Aa and
  the account at the right; the magnifier on every page but the Read page.
  **Study shows on a computer only**, never on a phone or tablet; until
  the launch (`STUDY-DESK.md`, Phase 6) that means with the preview on.
- **The line under the header**, one component, on every page but Home,
  naming the page, with the page's one or two main commands at its right;
  pages in no menu mark no place.
- **News marks**: the dot on a header menu, "New" beside its item, cleared
  when that menu opens, read from one small data file, empty until there is
  news; a menu with a mark ends with "See what's new →," to the What's New
  page Phase 7 builds.
- **The footer**: the four groups and their names, then Privacy, the Terms
  of Use, the newsletter, and the links to the What's New page and the
  colophon (Phase 7 makes both).
- **The phone**: one row at the top (the emblem, the chapter's name as the
  picker, Aa), the bar at the thumb (Previous, Search, Menu, Next), both
  hiding together on a scroll down and returning on any scroll up (reuse
  2.0's logic), the progress line on the top row's edge, the menu as a
  sheet from the bar with Read, Learn, and About and "Get the app." The app
  banner stays above the row. Without JavaScript the bar is plain links.

Done when: the header, its line, and the footer are the same on every page,
at every width, by day and night, in all three faces, with and without the
Study preview.

### Phase 4: The Read page

"The reading page" (the page and its controls, the Justify switch, the
Reading layout's retirement), "Finding a passage," "Display," and "A whole
book."

- **The place line**: "John ▾ / Chapter 1 ▾," ‹ ›, Search, Notebook (with
  the Study preview), and "Study Romans 8" (linking `/desk` until Phase 9
  moves it to `/study`). The reading row's search box and Chapter View's
  toolbar go. (This order was out of date when written: the record had
  Search · ‹ › · Notebook, and the build followed the record, FP-28; the
  docs audit of 2026-11-29 found it. BVJ's order of 2026-11-29 replaces
  both: the picker, ‹ › right after it, Search over the text's right edge
  as the page opens it, then the Notebook and "Study John 3";
  `SITE-FEATHERBOA.md`, "Decided later, outside a checkpoint.")
- **The picker**: one panel, from the book's name, G, or the header's Read;
  the typing field first (the 404 page's `resolveMistypedPath`, "Matthew
  intro," and "Search for ‘…’" when it isn't a passage), Continue reading,
  the 27 books in order with no groups, the chapter grid, the
  introduction, drafts marked "in progress," and Release Notes at its foot.
  `ReadMenu.astro` and its grid are the start.
- **/read becomes the picker at full size** under its lede; **the license
  moves to /license** with the owner's words unchanged, and `/read#license`,
  `#license-terms`, and `#sblgnt-disclaimer` forward to it (a script on
  /read, since a server redirect can't see an anchor), with the repo's own
  links (`LICENSE`, `CONTRIBUTING.md`, `public/llms.txt`, Terms, About)
  moved. "Ways to read" goes to the front page (Phase 7).
- **Continuous chapters**: each chapter keeps its address and opens as
  itself; with JavaScript the next loads below and the previous above, as
  the desk's text pane does (`desk-corpus.mjs`, `desk/lit-pane.js`), but
  without the desk; the address follows with `history.replaceState`; the
  arrows and keys go to a chapter's start, loading it first; each chapter
  after the first gets the close heading ("James 2," about 23px Fraunces,
  32px above, no rule) with **Go deeper at its right**; drafts as the desk
  loads them, as one entry per run, its line linking the Greek in Study;
  the footnote list and Go deeper stay in the page for printing, for
  readers without JavaScript, and for the desk's reader, and leave the
  reading flow on the screen. Continue reading follows the verse at the
  reading line. **The progress line** on the place line's edge, by verses.
- **Read View retires** (E8): `/read/<book>` forwards to chapter 1 and
  `#ch-N` to chapter N (`read-view-retirement.mjs` and
  `read-view-redirect.js` were prepared for this), and its page, layout,
  script, and styles go. **Focus retires**, and /privacy's line about it.
  The Reading layout's retirement (the Layout window's row, its rules, and
  `&layout=reading`) is Study's, in Phase 9.
- **The Display tray**: Text, Size (a small A, four dots, a large A), Line
  spacing, Justify (off by default, with hyphenation and E106's
  exceptions), Theme, View (Verse and chapter numbers, Footnote letters,
  Key terms, and Your marks with the preview), and "All settings →."
  **All settings** is a page every reader reaches (question 18 on its
  address), holding the keyboard switch, and with the preview the finer
  mark choices, backup, the account link, the panel's start setting, and
  last, Delete in bulk in red words (since Q491, the lexicon, Notebook
  results, the paper, and the account link: settings alone; since Q492, no
  page: Keyboard, the shortcuts' switch with its keys folded under it, is
  the tray's foot, and each other setting is where it is used). "Reset widths" goes; each drag line
  keeps its menu and reset, and the text column drags only within 45 to 75
  characters.

Done when: every chapter reads on into the next and back, at every width;
every old address and anchor lands; no reader setting is lost (each
`localStorage` key the tray wrote is still read, or migrated, and /privacy
names what is written).

### Phase 5: Beside scripture

"The reading page"'s margin, "Beside scripture," "Nothing interrupts the
reader," and "The phone"'s sheets.

- **The margin**: a footnote opens in the 320 margin, whole, floating with
  the one shadow over the reader's notes beside its line, scrolling inside
  itself when taller than the window, with "In the notes ↓"; another letter
  swaps it; it drags aside by its header and keeps Pin. Without a margin,
  the popover, whole. **The reader's notes** lie flat on a pale sunshine
  tint with a bar at the left, headed "Your note · verse 5," in the
  reader's Display face at the Margin size; **Playpen Sans and the "Plain"
  setting go**. The margin is reserved, so scripture never moves.
- **The verse menu**: Highlight, Note, Bookmark, and Copy across the top,
  each acting at once and then showing its choices beneath; then Add to
  sheet…, Add to collection…, Share… (Share text…, Share image…, Print),
  and Show in Notebook last. **The selection panel matches.** On a phone or
  tablet, where Study never runs, the phone's actions below.
- **The phone**: the verse sheet (Copy text, Copy link, Share text…, Share
  image…, then Copy with footnotes, no Print); a footnote as a sheet up to
  about half the screen, dragging to full height; the chapter heading's Go
  deeper opening a sheet with "Go deeper" and "Footnotes" tabs; on a tablet
  the same as a panel over the right edge.
- **The Notebook panel** (with the preview): Notes, Footnotes, This verse;
  it takes the margin's column while open; its title is the menu "Notebook
  ▾" (Print…, the whole notebook, Notebook actions, Take the tour, Help,
  Feedback); the Settings tab goes, each thing to the home "Beside
  scripture"'s table gives it; the foot line carries status and "Back up…"
  with the backup reminder's words.
- **Nothing interrupts**: the first-use card, the reminder bar, the tour's
  floating offer, and "Continue reading" chips go; "New here? Take the
  tour" joins the line after a reader's first highlight, note, or bookmark;
  the announcement popover is gated to launches only; the app banner stays
  on phones.

Done when: nothing opens over scripture unasked; every action of today's
menus and panel has its home; the phone's sheets work with a finger and the
computer's menus with a keyboard.

### Phase 6: Search

"Search," and "Searching the Greek."

- /search: the field is the page, the count at its end, a "Search" heading
  for screen readers; one row of tabs with counts (Scripture, Chapters
  about it, Glossary, Articles, Introductions, and with the preview
  Notebook and Greek, question 5); "All books ▾" and the sort at the row's
  end (Relevance, Bible order); results as reading, the word bold with a
  green underline, no sunshine; the reference answer first ("Go to John
  3:16," then "Study John 3:16" with the preview); the chapters line and
  the glossary line over the verses; Select at the row's end (with the
  preview) and the foot bar.
- **The same rows** under the place line's Search and the header's
  magnifier, with "See all results →."
- **"Build a search…"**: one quiet link in the field's row on the Greek tab
  only, wherever that row is, opening the window under that name (the
  builder, then the commands under their own heading); the window keeps its
  place and is restyled. Typed commands and the placeholder stay.
- `search-core.js`'s logic doesn't change.

### Phase 7: Learn, the front door, and every other page

"The glossary and articles," "The front page," "The dares," and the pages
no decision draws (question 8).

- **The glossary**: one page, the line "Learn / Glossary ▾ / trust" naming
  the entry in view, ‹ › between entries, the list's order switch; each
  entry's pair as its headline ("Traditionally" beside "In the LIT"), no
  arrow and no strike-through; "πίστις pistis" from the lemma map; "Where
  it appears" in the margin, under the entry with no margin. The opening's
  third paragraph is BVJ's words, so it stays as it is until BVJ answers at
  the review (the queue's first entry).
- **Articles and introductions**: the reading column and type, a Fraunces
  title, author and date on one line, the picture at the column's width,
  tags at the foot; "Introduction to Mark →" above chapter 1 and "Mark 1 →"
  at the intro's end.
- **The front page**, top to bottom as the record has it, with John 1:1–5
  drawn by the Read page's own components and its "Conversation" note open
  in the margin; the three panels in /apps' colors (Advent's blue
  `#1A4FA0`, Christmas red `#C62D25`, and Ordinary Time's green `#186420`,
  their night values with them), the Study panel only with the preview; the
  four questions as a list; on a phone the same order (question 17). The
  conversation and its Luke 3 go.
- **The italic lines** (question 14) and **/colophon**, "How this site is
  made," linked from the footer, with Claude's draft of its sentence about
  AI in place and marked in the queue for BVJ's answer at the review
  (question 15).
- **The What's New page** at `/whats-new` (question 7): news that isn't a
  change to the text, written by hand in one data file, with no feed (the
  apps don't read it, and nothing writes it automatically). It follows the
  Display tray's size and spacing, with its column in `--ch`. Its entries:
  the apps, dated to the day they were released (find the date in the
  repo's record; queue it if unsure); the new site, never calling it
  "Featherboa," which isn't a public name; and, made near the end of the
  run once Study is built, the Study page and its features as a mock-up for
  BVJ's review. The entries' words are drafts in the queue.
- **Every other page** takes the foundations, the header and its line, and
  the footer (question 8). /apps takes only the header and footer (question
  9).

### Phase 8: Off the screen

"Off the screen: print and the verse image."

- `print.css`: Source Sans 3 and Fraunces, 12pt times the reader's size
  refit, the drop numeral, a running head and footer in page-margin boxes
  (the passage and "Liberation and Inclusion Translation"; the address and
  `LIT_CREDIT_LINE`), page numbers by the Sheets' rule, the footnotes after
  the chapter in two columns with no note cut, and the end notice kept for
  browsers without margin boxes. A print is one chapter, the one in view.
- **The verse image**: the verse in Source Sans 3, one small line (the
  emblem and the reference in Fraunces at the left; the name over the
  address at the right), the green bar gone, Inter gone. Ink, Paper,
  Square, Story, and the one button stay.
- **Handouts**: a sheet's paper copy takes the same head, faces, and footer
  (Phase 11 finishes the sheet's side).
- Checked by real PDFs from headless Chrome against a built `dist/`, in
  print media with the fonts loaded first (`src/scripts/CLAUDE.md`,
  "Printing and handouts"), and the drawn glyphs read from the content
  stream where a ligature matters.

### Checkpoint A: the public site

- **The audit**: an Opus subagent, given the record and the preview's
  address but not the ledger or the run's notes, checks every public
  section against the built site and lists what differs. The run fixes
  what is a miss, and queues what is a judgment.
- The ledger's public rows all checked or queued; the docs and tests
  current.
- **The queue goes to BVJ**, and the run goes on to Phase 9.

### Phase 9: Study's frame

"The Study Desk," "Study and its places," and the Reading layout's
retirement. The largest phase; `src/scripts/desk/` is some 47,000 lines and
`src/lib/desk-*.mjs` 27,000.

- **The Study page at /study**, `/desk` not forwarding; /notebook, /sheets
  (with `?id=`, present mode, and shared links), and /collections opening
  their places; the help page at `/study/help` (`/help` since Q494).
- **The site's header** with Study underlined, and **the title row as the
  line**: "Fold sidebar," "Study / Sheets ▾ / Advent 2 handout," then
  "Panes 1 2 3" and Full screen. The desk's own header mode
  (`SiteHeader`'s `deskTitle`), the command row (`command-row.js`), and the
  title menu (`title-menu.js`) go, each command to its home.
- **The sidebar**: Scripture (with its passage at the right), Notebook,
  Sheets (the three most recent and All sheets), Collections (the same),
  Trash; at its foot New…, Help with Start here and Feedback, the stage
  badge (`DESK_STAGE`), and the status line. It folds to icons with words
  and remembers.
- **Scripture's panes of tabs**: one to three panes, each a row of tabs
  (the LIT, Greek, Footnotes, This verse, Notes, Search), More with "Open
  in this pane ▸," "Move this tab to," "Pin to this passage," and Close; ×
  on hover or focus; "2 more ▾"; the green underline marking the working
  pane; nothing replaced; tabs dragged between panes; widths per count;
  following; a new reader's two panes. **Gone**: the eleven arrangements
  but the three, the fourth pane (`MAX_PANES`), the Layout window, Add pane,
  splitting by an edge, "My default," and the Reading layout. A saved
  layout with rows reopens as panes.
- **The places**: the Notebook, a sheet, and a collection as places with a
  pane beside (Panes 1 2), each with the tabs "What each place shows beside
  it" gives it and its opening state; the Trash as one pane; the magnifier
  and "/" opening Search beside the place.
- **The renames in reader text**: "Study Desk" to "Study" (93 times in
  `src/pages/`, 23 in `src/components/`, 273 in `src/scripts/` on
  2026-11-27), the help page rewritten for the new frame, and "Chapter
  View" and "Read View" out of every label. Privacy's four and the Terms'
  one included.

### Phase 9f: The places' lists on Learn and About, and About's rail

"Four places: the header," "The places' lists and About's rail" (BVJ,
2026-11-29; the ledger's HD-37 to HD-45). It is the public site's, reopening
Phases 3 and 7, and it comes after 9e (help and words) for two reasons: 9d
built the title row's "Sheets ▾" and "Collections ▾," the grammar this
matches, and nothing in Phases 10 to 14 depends on it, so it is built once
the title row is settled and seen at Checkpoint B with the rest. It is named
9f because 9e is Phase 9's help and words (the ledger's notes, Q213, Q245,
Q271). No Study code is touched,
and **shared reader code imports nothing of the desk's**: the list is the
contents line's native `<details>`, not `study-tabs.js`'s `floatMenu`.

**The list under the place's name** (HD-38 to HD-41):

- `src/lib/places.mjs`: `placeOf()` also answers `list`, true for a page in
  Learn or About (a row's own page, or a page inside a row), false for
  Read, Study, and a page in no place. No new list of pages: the rows are
  the place's `rows`, as the header's menu reads them.
- A new `src/components/PlaceList.astro` (props: the place, `where`): a
  `<details class="line-list" data-place-list name="place-line-lists">`
  whose `<summary class="kit-btn kit-btn--plain line-list__button">` is the
  place's name and the down icon, and whose panel is a `<ul
  class="line-list__rows">` labelled with the place's name, one `<a
  class="kit-row">` a row, `aria-current="page"` on the page's own row and
  `"true"` on the row a page is inside (an article's Articles), `separate`
  drawn as the header draws it. No news marks: those stay the header's and
  the menu sheet's (`header-menus.js`).
- `PlaceLine.astro`'s plain line, `AboutLine.astro`, and
  `GlossaryLine.astro` (which writes "Learn" itself today) draw `PlaceList`
  where they drew `<span class="place-line__place">`, when `where.list`.
  The page's own `<details data-line-list>` on /about and /glossary takes
  the same `name`, so the browser keeps one open at a time. The visually
  hidden comma and the slash after the place stay.
- **The hook is `data-place-list`, never `data-line-list`**:
  `contents-line.js` takes the line's first `[data-line-list]` as the
  page's parts, and must keep finding the page's own.
- `.line-list`'s rules (the button, the panel, the rows, the narrow
  phone's rule, and their night rules, in both selectors) move from
  `src/styles/contents-line.css` to `header.css`, beside the line's own,
  since the list is now on pages that never import the contents line's
  file. What is the contents line's alone (the trail that doesn't wrap, the
  part in view cut short, Back to top) stays there.
- A new `src/scripts/place-list.js`, loaded by `PlaceList`: `aria-expanded`
  on the summary kept true to `open`; closed by a press elsewhere, by
  Escape (focus back to the summary), by focus leaving, and by a choice;
  and the header menus' keys, so the two behave alike: Arrow Down or Up on
  the summary opens the list at its first or last row, and the arrows,
  Home, and End move among the rows. It also closes the page's own list
  when it opens, and the reverse, for a browser without `name` on
  `<details>`. Without it the list is a native disclosure of plain links.
- **On a phone** the line already shows on these pages (only the Read
  page's is replaced by the two bars). The panel hangs from the line's own
  edges under 480px, by the rule that moves with `.line-list`. Measure
  "Learn ▾ / Glossary ▾ / trust ‹ ›" and "About ▾ / The LIT ▾ / About this
  site ‹ ›" at 320, 360, and 390px in the three faces: the two buttons and
  the arrows must fit on one line with the part in view cut short. If the
  part's name gets less than about six characters' room, queue it; don't
  hide it unasked.
- **Display**: the line is in the controls' face at Label, so it follows
  the tray's face (OpenDyslexic's wider words are why the measuring is in
  all three) and not its text size or spacing, as the header's menus don't.
- **What it must not break**: `header-return.js` already holds the header
  and a sticky line while a `<details>` in the line is open or focus is in
  it, so nothing changes there, and the plain line on other pages stays
  unstuck; `test/contents-line.test.js`'s line (the part in view, ‹ ›,
  Back to top, the glossary's order switch); the Read page's place line
  and /read's "Read / Books"; Study's title row; the menu sheet, which
  makes the line inert while open; the line never prints.

**About's rail** (HD-42 to HD-45; superseded, below):

- **Superseded by BVJ's answer to Q305** (2026-12-01, cfcae088): “I think
  the rail should show the page's contents, not the other pages under About.
  I know that's changing a decision.” The LIT, the podcast, and the glossary
  have a rail of their own contents (`ContentsRail.astro`,
  `contents-rail.*`, `GlossaryOrder.astro`); Commitments, the license, the
  Collective, Release Notes, Support, and Contact have none.
  `PlaceRail.astro`, `place-rail.css`, `placeOf()`'s `rail`, and the two
  wide pages' container twins are gone. What follows is what 9f built.
- `places.mjs`: `rail: true` on About's rows The LIT, Commitments,
  License, and The Collective, and `placeOf()` answers `rail` for those
  four pages only (/contact/thanks and the rest: false).
- A new `src/components/PlaceRail.astro`: `<nav class="place-rail"
  aria-label="About" data-pagefind-ignore>`, a list of all of About's rows
  from `places.mjs` in the menu's order, each `<a class="kit-row">`, the
  page's own with `aria-current="page"`. The plain row's "on" look, never
  `kit-row--side` (the sidebar's tint and green bar are Study's). No
  heading drawn, no fold, no script, nothing stored.
- `Layout.astro`, when `where.rail`, wraps `<main>`: `<div
  class="place-shell">`, the rail, then `<main id="main-content"
  class="place-shell__page">` as it is, so the rail is outside `<main>`
  and the skip link passes it. The four pages' own files change only where their
  stylesheets count the window (below); **their words don't change.**
- `header.css` (or a small `place-rail.css` Layout imports): under 1100px
  the rail isn't drawn and the shell is a plain block, so phones, tablets,
  and narrow windows get today's pages exactly. From 1100px the shell is
  `grid-template-columns: minmax(220px, 1fr) minmax(0, auto) minmax(0,
  1fr)` in effect: the rail in the first column at the reading page's
  quiet-side width, the page centered in the window while there is room
  for that, and moved right only as far as the rail needs when there
  isn't. The rail is sticky under the header and the line (`top:
  calc(var(--header-shown) + var(--stuck-line) + var(--space-5))`, the
  header's speeds), scrolls inside itself if the window is shorter than it,
  and doesn't print. Dark rules in both selectors.
- **The two wide pages**: `translation-commitments.css`'s grid steps at
  980 and 640px of the window, and `liberating-scripture-collective.css`'s
  moving row sizes by `100vw` and steps at 1100, 820, and 520px. Beside a
  rail those would count room the page no longer has, so
  `.place-shell__page` is an inline-size container and those rules count
  the container instead (`@container`, `100cqi`), with the same numbers,
  so "Today's grid" and the "Moving row" step at the same width of their
  own room as they do now. Check both pages are pixel-for-pixel today's
  under 1100px.
- **As built** (Phase 9f): the page's column is `minmax(0,
  var(--place-page))`, each page's stylesheet giving its own widest column,
  since `auto` grows to the widest content and leaves no page centered.
  Commitments' grid has the twins. The Collective's moving row has none:
  it lies inside the essay column (`width: 100%`; the `100vw` in its
  `max-width` never binds), so beside the rail its room is today's 599px
  in the default face, and twins counting the page's 695px gave it the
  tablet's 1.6 cards on every computer, where today's computer shows cards
  of 240px, about 2.4 in view (Q305).
- **/about** keeps its contents line, Back to top, and section anchors;
  **/license** keeps `#license`, `#license-terms`, and
  `#sblgnt-disclaimer` and the forwarding from /read. Links into a page
  still land below the header and the line (the root's scroll padding is
  unchanged).
- **Keyboard and screen readers**: the rail is a second navigation
  landmark named "About," after the line and before `<main>` in the
  source, reached by Tab after the line; the skip link still lands on the
  content, and Pagefind's body (`<main>`) doesn't hold it.
- **Display**: the rail's words are controls (Label size, the tray's
  face). The page beside it follows the tray as today; at Extra large and
  in OpenDyslexic the text column is wider, which the grid above absorbs.
  Check the four pages at the smallest and largest sizes in the three
  faces at 1100, 1280, and 1440px: no sideways scroll, and no text column
  under 45 characters.

**Checks**: `test/places.test.js` (every page's `list` and `rail`; the
four rail pages and no other); a new `test/place-list.test.js` in the
style of `test/header-menus.test.js` (the keys, one list open at a time,
Escape's focus, `aria-current`, and that the contents line still wires the
page's own list on /about and /glossary; compare an index or a boolean,
never two elements); a built-page test that the rail is in the four
pages' HTML and no other's, and that every line in Learn and About has the
place's list with the header menu's rows in its order;
`test/contents-line.test.js`, `test/header-return.test.js`, and
`npm run check:links` as they are. The rendered check at 1440, 1100, 820,
and 390, by day and night, in the three faces, with JavaScript off on one
page of each kind, and each of the four pages beside a capture of it
before the change.

Done when: every page in Learn and About lists its place's pages from the
line, at every width, and the four About pages have the rail from 1100px
with their own layouts unchanged below it.

### Phase 10: The Notebook place

"The Notebook."

- The list ("128 kept, in Bible order"), Kind ▾, Color ▾, and Label ▾ with
  counts, filtering by words; rows carrying only the reader's words and a
  small line; choosing rows, then Edit, Label…, Add to collection…, and
  Delete… at the pane row's end, folding into More when they don't fit;
  choosing a note moving the LIT tab beside to its verse with the note in
  the margin; "Changed since you marked it," its rows saying "Text changed
  Nov 1" as a link; Manage labels…, labels on bookmarks only (E149); "Back
  up…" holding Merge; every /notebook anchor kept (`#backup`,
  `#whats-new`, `#q=`, `#labels`).

### Phase 11: Sheets, collections, and shared sheets

"Sheets," "Shared sheets," "A sheet's page," and the collection place.

- The editor is the page at the paper's proportions on a tinted desk;
  pages where the pane holds them, 80% at most beside a pane, then
  reflowed at true size; Edit and Preview retire; a chosen part's green bar
  and its small line of controls; leader-only parts dashed.
- The formatting bar over the part with the cursor (Bold, Italic, Link,
  Paragraph ▾, List ▾, More formatting ▾ with the rest of BVJ's set);
  Style's fonts Source Sans 3, Literata (loaded only here), Fraunces, and
  Atkinson Next, with "Sans" and "Handwriting" leaving the format's set
  (`STUDY-DESK-FORMAT.md` changed with a note for BDR).
- "Leader's copy" and "Participant's copy" on the screen; Print…, Share…,
  and a filled Present, then More; the Add row with Page break; New sheet…
  listing the seven templates; present mode in Source Sans 3 and Fraunces,
  dark, blanks covered until revealed. The Sheets tour is rewritten with
  the other tours in Phase 13 (SH-40), since it still runs on /sheets' own
  list and editor, which go with it.
- A collection beside a sheet, as the record draws it, and the collection's
  own place.
- **The phone's shared-sheet viewer** takes all of it in
  `desk-sheet-view.css` alone, within Safari 16.4, and its test holds that.

### Phase 12: The Greek in Study

"The Greek."

- Source Sans 3's Greek set as text, verse numbers in ink at 66%, a word's
  forms gray on hover and green when chosen (22% and 12%), no underline;
  the card's rows (the word and "λόγος logos," Form, In the LIT here,
  Dictionary as a row of choices with "A lexicon and the LIT can differ,"
  Elsewhere, "Find this word ▾," and "Add note"); results in a Search tab
  beside the Greek (E219 reversed); on a draft, "Add note" unavailable with
  its reason, and the selection's menu the same; everything "Kept from
  today" kept. The partner word doesn't light (it waits for the word links).

### Phase 13: First visit, signing in, status, small screens, and the tours

"First visit, signing in, and sync," and "Small screens."

- Study's empty state, with "Take the tour" filled and both setup and
  sign-in at its foot, replacing the first-use card; the sign-in screen
  with Apple and Google first, a passkey third; the recovery code shown only
  with End-to-end encryption, typed back; the status lines, one set of
  words at the sidebar's foot, the panel's foot, and the account menu; a
  stop as the foot line and a dot; the two notices that keep their bar;
  the account pages in Featherboa's look. The words are Claude's drafts
  until step SK5, which is written (2026-12-14; queue Q382).
- On a phone or tablet, /study says so in one sentence with the two store
  links (question 16), and the account page uses it.
- **The tours** rewritten for the new frame: "Start here" heading Study
  until taken, the Study tour, and the Sheets tour (E63), which moves into
  Study (SH-40), so /sheets' own list and editor, and
  `pages/sheets-page.css`'s rules for them, go.
- The What's New page's Study entry, as a mock-up (Phase 7).
- **Study's last rules onto the tokens** (Q374), once this phase and
  Phase 12 have redrawn theirs: every size and spacing value Study's own
  stylesheets still set off the ten sizes and the nine steps, so the
  sizes and spacing tests' `LATER` and `LATER_RULE` empty.

### Phase 14: The launch switch, in the merge

**Back in the build** (BVJ, 2026-11-30, that evening; "Branch, preview,
and launch"): the merge opens the new site and Study's public beta
together by default, so this phase builds Study's opening into the
branch, its list brought back from `STUDY-DESK.md`'s Phase 6 with what
Featherboa changed: the stamp and every reader of it (the "Launching"
list in `src/scripts/desk/CLAUDE.md`), `DESK_STAGE` reading “beta,”
indexing and the docs, the announcement window, the header's mark and
the front page's band (their words and set times are BVJ's, from Phase
6: Q4 and Q5), and the check of "Before launch." **Study's opening is one
commit, the phase's last** (Q375), so a later choice to open Study after
the site is that commit's revert before the merge. Accounts aren't in it:
they are open on the branch already wherever the production service takes
the page, so the merge opens them on litbible.net (the private beta's decision 3, 2026-12-18). Until the launch the run keeps the branch
current with `main`, merging it every week.

**Built**: the launch's mark, band, and window, with no words and no set
time (14a, b181c26c); Study's opening (14b, 9a2057bc), the phase's last
commit; its record in the commit after (queue Q384 to Q391). Two wishes
BVJ relayed that evening (`STUDY-DESK-FIXES.md`) follow the opening, in
commits that touch none of its lines so its revert stays clean: E225, the
site's own install offer on a computer (615d47e9; queue Q392, Q393), and
E223, a sheet's own fonts, which BVJ settled with fewer fonts in Style
(Q391, option C): its Font group is the sheet's own two, “Body text” and
“Heading,” and Literata left the site (47b4b695; queue Q394). E217, Greek
passages on a sheet, waits for Version 2 (BVJ,
2026-11-30: “I think the Greek on sheets can wait until V2.”).

### Checkpoint B: the whole build

- The audit again, for Study's sections, unanchored as before; then one
  last pass over the whole ledger.
- **E226's widths** (BVJ, 2026-11-30; `STUDY-DESK-FIXES.md`, E226): the
  header on /study at 759, 760, 900, 1100, and 1101px, in the default face
  and OpenDyslexic, where Study runs and where it couldn't start, with one
  way to the site's menu at every width.
- **E225 in desktop Chrome** (`STUDY-DESK-FIXES.md`, E225; headless
  Chrome can't show it): the address bar's install icon on a computer, on
  Home and on a chapter; none on a phone or a tablet; the installed window
  opening at Home and keeping every page of the site inside it, with no
  bar saying a page is out of scope.
- The docs: each area file's Featherboa notes turned into rules; the root
  `CLAUDE.md`'s "Chapter View and Read View" convention replaced by the
  Read page's; the README; `SITE-FEATHERBOA.md` saying "Built" under each
  section with the commit; the memory updated.
- The weight measured against Phase 0's baselines, and the fonts trimmed to
  what is used.
- **The launch list** for BVJ: the merge, which opens the new site and
  Study's public beta together (Q373, Q375), with BVJ's words it needs
  first (Q4, Q5); the release-notes skip, the LSC notice for `/privacy`,
  BDR's note about
  `/license` and the Sheets' font set (BDR, 2026-11-29, on PR #736: “We
  can point both apps to the new litbible.net/license as soon as we need
  it”; `/read`'s forward to `/license` is built and stays for installs
  not yet updated; BDR confirmed the font set on 2026-12-01, Q391), and
  the launch day's steps, which are `STUDY-DESK.md`'s
  Phase 6, "At launch," with what is left of its "Before launch" and the
  watch on Cloudflare's 404s and `/read/<book>` traffic in the first weeks.
- **The testers' preview checklists rewritten**: the long tester list and
  the short friends list (Claude docs outside the repo, not repo files)
  describe today's screens, so they are rewritten for the new ones after
  the build, as proposal 21 counted among its costs (the docs audit of
  2026-11-29, A6). **Early, not right before the merge** (BVJ, 2026-12-02:
  “I'll have the testers use the cloudflare previews”): `STUDY-DESK.md`'s
  Phase 6, "Before launch," has the item and what the lists must say.
- **The queue to BVJ.**
- **BDR's notes, word for word** (BVJ passed them on, 2026-11-29, to be
  addressed here):

  > * The color blocks on the front page should not have attempted to replicate the color blocks on the apps page. Their colors are drawn from the hex codes for liturgical seasons in the apps. They stand out and don't fit on the home screen. Please offer a suite of colors which will compliment LIT's signature green and whose contrasts are sufficient to either host black or white text on them.
  >
  > * Review web and design best practices, including for accessibility, for how to display links not embedded in a text block. Namely the green ones on the home screen. BDR suggests a right-arrow character after each one, or a thin underline, or the established button style. What is faithful to best practices and to our emerging visual design language?
  >
  > * Add Apple (, etc) and Android symbols which link to their respective apps, alongside the social media links in the footer.
  >
  > * Format menu items Size, Line Spacing, and Justify do not have clear visual distinction from one another. Their subheaders being adjacent to selectable items Normal and Roomy (or Auto Light Dark) but only being nominally different dilutes distinction. Vertical padding and/or thin horizontal lines or something like that may help. More broadly we should review selection indicators within our wider hierarchy, menu, and (adjustable) design decisions. The wide underline for a selection, for example, is easily confusable with a section-separating partial line. Consider a different option for selection indicators for this menu, and also site-wide. They don't need to be the same everywhere (probably shouldn't be!) but they should ease user orientation and delight within a coherent design language.
  >
  > * Selected dot on size in Format menu – should it be green as well?
  >
  > * Rename "Text" as "Typeface" in format menu.

  BDR on these notes (2026-11-29, on PR #736): “Nothing to add for
  now... I'm sure I'll have more once we're done with all of this.”

## Checks

### Every phase

- `npm test`, `npm run check`, `npm run validate:chapters`, `npm run
  build`, and `npm run check:links`, all green; `npm ci` once whenever
  `package-lock.json` changed (an install can leave an old version in
  place).
- **The contract guard**: `git diff --stat origin/main...HEAD` over the
  paths in "What the run never changes" is empty. A build rewrites
  `src/data/podcast-feed.xml`; restore it after each build and never commit
  it.
- **The rendered check**: build the branch and serve its own `dist/`
  (never trust a dev server started from a worktree: it may serve `main`),
  then look in the Browser pane at 1440, 1100, 820, and 390 pixels, by day
  and by night, in the three faces, at the smallest and largest sizes, with
  and without `?desk=on`. Read the accessibility tree (`read_page`) for
  names, headings, and landmarks; walk the new controls with the keyboard.
  Check one page with JavaScript off (headless Chrome or the built HTML).
  The memory's notes on the Browser pane apply: no hyphenation there, no
  animation frames while it is hidden, a narrow width emulates a phone.
- **How would a reader find it?** (BDR's E252; BVJ, 2026-12-01: “E252 sounds
  good.”) Before anything a reader can do counts as done, say what on the
  screen tells a reader who doesn't know it is there: a word, an icon with its
  word, a grip, a caret, a fade. Something that only pointing, a drag, a
  modifier key, a shortcut, or a tooltip shows needs another way that shows,
  or a queue entry saying why not. The help page and a tour are not the sign.
  The first pass over what the branch builds is Q436 to Q443.
- The phase's ledger rows marked, "Progress" updated, committed, and
  pushed.

### New tests the build adds

- The token values, and **the contrast table computed from them**, by day
  and by night (4.5:1 for words, 3:1 for LIT Green's marks).
- No transition or animation outside the four durations; no `font-family`
  outside the decided faces (and /apps'); no radius but 6, 10, and a
  switch's round; one shadow token; no spacing value off the scale in the
  new stylesheets.
- No `opacity` on an unavailable control; every dark rule in both
  selectors; `--ch`, never `ch`.
- The old addresses: `/read/<book>`, `#ch-N`, `/read#license`,
  `#license-terms`, `#sblgnt-disclaimer`, and the /notebook anchors.
- Continuous chapters: the address follows without adding history; the
  arrows load and land; drafts as one entry; printing is one chapter.
- No reader-facing "Study Desk," "Chapter View," "Read View," or "My " in
  labels (with the record's exceptions).

### What the build can't check, for BVJ at the end

From "Landing it"'s "What I have not checked," and the desk's real-device
audit:

- **The five-reader test** on the specimen (question 11).
- **Real phones**: an iPhone in Safari and an Android phone in Chrome, on
  the preview (the bars hiding, the sheets dragging, the picker, a verse
  number's tap (Q140), and Go deeper's sheet on a tablet).
- **A Mac with Safari and VoiceOver**, and a screen reader pass on the
  place line, the picker, and the margin notes.
- **Paper**: a printed chapter and a printed sheet, on a real printer.
- **Projecting a shared sheet from a phone**: Present mirrored to a screen
  (AirPlay or an HDMI adapter on an iPhone, Cast or USB-C video out on
  Android), turned sideways, the phone staying awake (`SITE-FEATHERBOA.md`,
  "Shared sheets"; the docs audit of 2026-11-29, C1).
- **The words** marked as drafts in the queue.

## The queue

How a question waits. The run adds to it; BVJ answers at a checkpoint.

- **One entry per question**: a number (Q1, Q2…), the ledger rows or the
  place in the code it concerns, the question in one sentence, what the
  run did meanwhile, the other choices, and what changing it would cost.
- **Blocking** questions (a hard stop above) are marked so and listed
  first; the run works around them.
- **Asked at Checkpoints A and B**, all at once, in plain words with a
  recommendation for each, as BVJ prefers; answers recorded here and in
  the record when they are decisions, and built.
- **Checkpoint A** (2026-11-28): BVJ answered section A's questions one by
  one, each entry ending with the answer; approved section C (“Built as
  recommended”) and section D (“Settled by the build”) whole, each entry so
  marked. Section B, the choices to look at on the preview, BVJ answered
  the same day, each entry ending with the answer (Q6, Q11, Q12, Q22, Q23,
  Q27, Q28, Q36, Q38, Q56, Q84, Q85, Q93, Q97, Q105, Q106, Q130, Q138,
  Q144, Q145, Q146, Q149, Q158, Q162, Q163, Q168, Q169, Q171, Q173, Q174,
  Q180, Q186, Q187, Q195, and Q196), and the margin question by a message
  on 2026-11-29 (three panes: Q138, Q144, and Q145); Q28 and Q146's
  question stay open. Q181 is open again. Section E was BDR's.
- **Checkpoint B** (2026-11-30): BDR's six notes, which BVJ passed on for
  it, built as Claude's tries for BVJ to judge (Q395 to Q401), with Q105
  and Q106's leftovers built. The final audit (2026-12-01), section by
  section of the record, found 9 differences, 31 points it couldn't tell,
  and 110 matches. The build fixed the clear misses (the Notes tab's
  filters and its rows' “Labels…” and “Collections…,” the panel's stage
  badge, capitals set by the stylesheet, slanted footnote letters, typed
  arrows and grips, labels with articles, a shared sheet's prompts) and
  queued the rest (Q402 to Q409, and notes on Q216 and Q217). BVJ
  approved section C (“Built as recommended”) and section D (“Settled by
  the build”) whole on 2026-12-01, each entry so marked, and the four of
  section C that waited on the answer were built then (Q223, Q239, Q261,
  and Q332's arrival tint). Section A BVJ answered that evening and section
  B just after midnight (2026-12-02, 00:00; the code and the entries say
  2026-12-01), each entry ending with the answer, and closed the review:
  “That should complete reviewing of Checkpoint B.” Put back to BVJ and
  answered on 2026-12-02: Q198's second sentence, Q340's question, Q241's
  pick, and Q397's marks, with “for the not built: yes to all,” which built
  Q423, Q424, Q436 to Q438, Q444, and Q448. Q291 and
  Q198's “Lead” were tries (“let's try it,” “Let's try that”), and BVJ settled
  both later that day: the fade kept as it is, from the first click (“Yes, keep
  it”), and “Lead”'s ways and look (“C, circle-check”).
  That day BVJ also said yes to what was built since, to look at or as recommended
  (Q419 to Q422, Q425 to Q435, Q439, Q440, Q445, and Q447).
- **After Checkpoint B** (2026-12-01): BDR's notes from the preview (E234
  to E240, on BDR's pull request #766), three built as Claude's tries for
  BVJ to judge (Q410 to Q412) and four put to BVJ (Q413 to Q416). BVJ
  answered all seven the same day, each entry ending with the answer, and
  the four were built. BVJ's own messages that day moved the apps' page
  under Read (Q417), opened Study's places at the title row (ST-78), and
  named the chapter's list the Notebook tab, with This verse's section and
  the tab's empty line (Q418).
  **BDR's notes on Home and after** (E241 to E255, on BDR's pull request #768)
  came with BVJ's answers, relayed in BVJ's quoted words by the session that
  had put them to BVJ, and are built: Q162 to Q166, Q395, the fade (e2e1c128),
  and the Notebook's rows (2c4f5097, Q426 to Q428); E252's check is in “Every
  phase,” above, and its pass is Q436 to Q443. E253 (/apps's “No account.”) is
  BDR's. E256 is settled by Q395, and the design explored from it, “Study in
  Sunshine,” on a branch of its own, is scrapped (BVJ, 2026-12-02: “We're going
  to scrap the sunshine branch.”).
  **Home's name** is BVJ's of 2026-12-02, from a session on Home alone (Q451).
  **BVJ's own messages** of 2026-12-01 and 2026-12-02 changed more than the
  queue asked: Release Notes under one place (03515992), then Read's menu
  (358d8b93, Q429); the right pane showing its foot at the page's top
  (08995e0f); a wheel over Study's sidebar (d4287d62); the LIT tab through the
  whole New Testament again (380cc173, Q214, Q424); the Greek as a switch
  under the search field (ad26232d, c716f5c5, Q425); a footnote's arrow
  (4bb899a0); a collection's items with no shading, and no line through “+
  Heading” (d8d91a1a, Q431); every window kept on the screen and off the
  header (37361f42, Q430); the search's filters (8a8f49a1); and
  `STUDY-DESK.md`'s Phase 6, updated from the launch list (788c74f2).
- **BDR's changes are tentatively approved** (BVJ, 2026-12-01: “I want to
  rethink my standing permission for BDR. I think it can be a tentative
  approval, but still ask me to look it over, but just let me know that it
  falls into that category of tentative approval.”): a change BDR asks for to
  what BVJ approved whole goes to BVJ as “tentatively approved,” and isn't
  built until BVJ has looked.

Entered before the run, from BVJ's answers:

- **Q1. The glossary's third opening paragraph** (BVJ: “ask me at the
  review”). It describes today's styling ("in bold… In italics…
  Underlined…"), so it stops matching in Phase 7, but it is BVJ's, so it
  stays until answered. Claude's draft: “As you look through the entries
  below, you’ll find the traditional word first, then what the LIT Bible
  uses in its place most often (it can change based on context), and
  under them the Greek behind it.” (“First,” not “on the left,” since a
  phone stacks the pair.)
  **Checkpoint A** (BVJ, 2026-11-28): yes. The draft is the glossary's
  third paragraph (ada80946).
- **Q2. The colophon's sentence about AI** (BVJ: “ask me at the review.
  You can draft it, but we'll see what is decided”). The run drafts it and
  puts it in place, marked here; BVJ words it, keeps it, or drops it. If it
  stays, the page says as plainly who translates the text. Claude's first
  draft: “People make every decision about this site, and much of its code
  is written with Claude, an AI model made by Anthropic. The translation is
  not: Brandon translates every word of the LIT.”
  In place: /colophon's “Who makes it” (b8fcd43b).
  **Checkpoint A** (BVJ, 2026-11-28): “Drop it.” The sentences are gone,
  and with them “Who makes it,” the section made for them (ada80946); words
  of that kind are BVJ's to add.
- **Q3. The What's New page's words**: the apps' entry and its date, the
  new site's entry, and the Study entry as a mock-up (Phase 7 and Phase
  13).
  In place: /whats-new, its entries in `src/lib/whats-new.mjs`. The apps'
  entry is dated July 20, 2026, the day the site announced them (PR #27);
  the stores' own date is BVJ's or BDR's to give. The new site's entry is
  dated February 10, 2027, the sync's launch date, when the new site goes
  public too (BVJ, 2026-11-30; set to the day once it is fixed), and its
  paragraph on Display and the phone's bar is checked then against what
  Phases 3 and 4 built. Both entries' words are drafts: BVJ keeps,
  rewords, or drops each.
  **Checkpoint A** (BVJ, 2026-11-28): “keep for now. Update the Phase 6
  entry about that point to make it about reviewing the draft instead of
  building it from scratch.” Both entries stay as drafted.
  `STUDY-DESK.md`'s Phase 6 item is now a review of the drafts (9a732257),
  and Phase 13 still drafts the Study entry for it.
  **BDR** (2026-11-29, on PR #736): “I think 7/20 is when the apps were
  released.” The apps' entry keeps its date, July 20, 2026.
- **Q4. The launch's words**: the announcement window, and the band's and
  the mark's set time (Phase 14).
  **Checkpoint A** (BVJ, 2026-11-28): “Study Desk Phase 6,” with Q5. The
  launch's words and set times are decided in `STUDY-DESK.md`'s Phase 6
  (9a732257). Phase 14 builds what shows them, with none of its own: a
  window with no words, and a band and a mark with no set time. **Since
  2026-11-30 that is built at the launch too** (`STUDY-DESK.md`, Phase 6,
  "At launch"), since Phase 14's list moved there; the band's place,
  `LAUNCH_BAND`, stays built and off. **That evening the list came back**
  (BVJ: the merge opens Study's public beta, “without deferring anything
  to Study Desk Phase 6”), so Phase 14 builds what shows them as
  Checkpoint A had it, a window with no words and a band and a mark with
  no set time, until Phase 6 gives them. **Built** (b181c26c):
  `src/lib/launch.mjs`, holding no launch until then.
- **Q5. Study's stage at launch**: "beta," unless the opening and sync land
  on the same day (Phase 14; `STUDY-DESK.md`, "Launching").
  **Checkpoint A** (BVJ, 2026-11-28): “Study Desk Phase 6,” with Q4. The
  stage badge reads `DESK_STAGE` and draws nothing for an empty string
  (Phase 9's third part builds it). The opening and the sync now land on
  the same day (BVJ, 2026-11-30), so that question is live there. **That
  evening** the opening became Featherboa's merge by default (BVJ), so
  “beta” stands unless BVJ times the merge for the sync's day. The
  opening (9a2057bc) sets it.

Entered by the run:

- **Q6. The new-tab mark** (Phase 0; `SITE-FEATHERBOA.md` has no row for
  it). Site 2.0's `restyle.css` drew E71's open-page mark after every link
  that opens a new tab, prose included (D7 of E132, BVJ 2026-11-13), and
  it went with `restyle.css`; the Study Desk's own marks (`newTabMark`,
  E71) stay. The record draws no mark. Meanwhile: none on prose links.
  Other choices: a mark in the kit (Phase 2) from the icon set, after the
  link's last word, kept off pictures, icons, and /apps' body as D7 was.
  Cost: one rule and one icon; the period-after-a-link case 2.0 handled
  (BVJ, 2026-11-17) comes back with it.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Built (b56b437a): `kit.css`
  draws the icon set’s new-tab mark after every link that opens a new tab,
  on screen only, kept off pictures, icons, store buttons, /apps’ body, and
  Study’s own mark. Punctuation after such a link comes before the mark
  (`.newtab-tail`), as 2.0’s did.
- **Q7. Old-style figures** (SZ-24, OP-04). "Sizes" asks for old-style
  figures in running text and lining figures in counts and dates, but the
  Source Sans 3 files Fontsource serves have none (no `onum` feature);
  Adobe's own release has them. Meanwhile: lining figures everywhere. Other
  choices: cut a Source Sans 3 file that keeps them, with a script run by
  hand into `public/fonts/` (as the bracket and text-critical fonts are),
  and set `oldstyle-nums` on reading text; or drop old-style figures. Cost:
  the script needs fonttools (Python), which isn't installed here and is
  BVJ's go-ahead to install; one session. Recommendation: cut it with
  Q8's file, since both need the same tool.
  **Checkpoint A** (BVJ, 2026-11-28): yes. fonttools is installed (4.69.1,
  on the owner's machine, not in the repo); this file and Q8's are cut
  together once OP-01 is settled.
- **Q8. Fraunces's file size** (TY-04, TY-14, OP-01). Only Fontsource's
  "full" files carry softness and wonk; the Latin one is 121 KB, with all
  four axes at every weight, and it is preloaded. The plan says to serve
  only the axes and weights used. Meanwhile: the full file. Other choice:
  once BVJ settles Fraunces's settings on the preview (OP-01), cut a file
  with fonttools' instancer: weights 300 to 800, softness held to the range
  used, wonk fixed on, into `public/fonts/` by a script run by hand. Cost:
  fonttools (BVJ's go-ahead), one script, and a new cut if the settings
  change later. Recommendation: cut it after OP-01, together with Q7.
  **Checkpoint A** (BVJ, 2026-11-28): yes, after OP-01, with Q7's file.
- **Q9. Source Sans 3's Latin Extended** (TY-05). The plan names Latin and
  polytonic Greek; 29 chapters' footnotes have transliterations with ē, ō,
  and their kin, which drew those letters from a system face in the middle
  of a word (as Inter did). Meanwhile: served (`faces.css`), with ranges
  that leave out the Latin file's, so a page fetches it (60 KB) only for
  such a letter. Other choice: drop its two rules. Cost: none either way.
  Recommendation: keep it.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q10. Values the record gives only as ratios or ranges** (CO and NI
  rows, SZ-01, SZ-02). The run chose them and the tests hold them: the
  night press green `#4DD383` (9.7:1 on the night page; the table says 9.6
  for links and 9.7 for the filled button's label, which is one pair), the
  night red `#EA8A85` (7.5:1), the night sunshine `#E2AD00`, the night float
  `#181C18`, the hairline at 14% of the text by day and 16% by night, the
  tints at 4% and 7.5%, the night grays at 74% and 57.8% (9.0 and 5.9:1),
  the four night highlighter washes (words on each 8:1 or more), the
  float's shadow, and the headline (56 to 104px) and title (48 to 62px)
  growing with the window from about 380 to 1450 wide. The day highlight
  is 13.4:1, where the table says 13.3: "Color" keeps today's four
  highlighter colors, and today's yellow gives 13.4. Meanwhile: built as
  listed (`tokens.css`). Recommendation: accept; any of them changes in
  `tokens.css` alone.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q11. The reading sizes** (SZ-05 to SZ-07, SZ-11, TY-12; question 11).
  Refit so Source Sans 3's small letters stand as tall as the proposal drew
  them in Literata, each keeping the proposal's line in pixels: Scripture
  1.33rem (21.3px) on 1.52, Text 1.13rem (18.1px) on 1.5, Margin 1rem on
  1.4. John 1 on the preview is the specimen, ready for BVJ's look and the
  five-reader test. Meanwhile: built. Recommendation: accept, and adjust by
  eye if a size reads large.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q12. The motion pass's calls** (MO rows). Each moving thing took the
  nearest of the four speeds. Large: the launch and welcome dialogs, the
  menu's overlay and side tray, Read View's phone tools sheet, and present
  mode's blanking and strip. Settled: the home chat's bubbles and Read
  View's floating button. Quick: menus, popovers, tooltips (the search
  tooltip's delay too), the footnote pill, the grips, the desk tour, and
  What's New. Motion on hover, press, color, and chevrons became Instant:
  the glossary's and Home's drawn underlines now appear whole, focus mode's
  dimming switches at once, and the menu's links no longer arrive one after
  another. E147's flash on the notes runs once at Large (260 ms; it was
  1.6 s). Meanwhile: built. Other choices: per item. Cost: one token each.
  Recommendation: accept, but look at the notes' flash, which may now be
  too short to notice.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q13. A doc under a hard stop** (`src/data/chapters/CLAUDE.md`,
  "Bracketed passages"). It says the ⟦ ⟧ patch is registered in
  `global.css` under Inter; Phase 1 moved it to `faces.css` under Source
  Sans 3. The hard stop covers all of `src/data/` but
  `release-notes-skip.md`, so the run left it, and `faces.css` and
  `src/styles/CLAUDE.md` say where the patch is. Other choice: let the run
  edit the `CLAUDE.md` files under `src/data/`, which nothing that builds
  the apps' content reads (the manifest takes `chapters/*.json` only).
  Cost: none to the apps. Recommendation: allow it, for docs only.
  Phase 4's part two (9b7c10ed) adds to what waits on it: `src/data/chapters/CLAUDE.md`
  (lines 59, 81 to 89, 110 to 113, and 326) and `src/data/alignment/CLAUDE.md`
  (line 445) still describe Read View, ReadMenu, `read-mode.js`, and
  `read-mode.css`, all gone, and a comment in `books.js` names ReadMenu's
  book grid. The comment is in a data file, so it stays either way.
  Phase 7 adds `src/data/alignment/CLAUDE.md`'s paragraph on how /glossary
  draws "Where it appears": now an `aside.entry-occ` in the margin from
  1300px with Study off (under the entry otherwise), and the full list a
  `div.entry-places` at `#places-<id>`, opened by `:target` or the
  script's `data-open` (`src/pages/glossary.astro`).
  **Checkpoint A** (BVJ, 2026-11-28): yes, docs only. The chapters' and the
  alignment's `CLAUDE.md` say what is built (9a732257), and the hard stop's
  check leaves `src/data/**/CLAUDE.md` out.
- **Q14. Tabs and list rows keep the ink** (KT-06; "Color"). "Color"
  makes deep green the color of what can be pressed, and the kit draws the
  words of filled, tinted, plain, and red buttons in it. A tab's and a
  list row's words are names (a pane's, a menu item's), so the kit keeps
  them in the ink (a tab at the second strength) and gives green only to
  "on," the underline. Meanwhile: built so. Other choice: every pressable
  word in deep green, tabs and rows too. Cost: two declarations in
  `kit.css`. Recommendation: keep the ink, since a menu of green words
  reads as a page of links.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q15. The kit's other names** (KT-04; Phase 2's "Done when").
  Rewriting every control's markup with the kit's classes now would touch
  some 300 places that the phases after this one redraw anyway.
  Meanwhile: today's names take the kit's looks by name, listed level by
  level in `kit.css` (`scripts/kit-names.mjs` keeps the lists alike), and
  each surface's phase moves its markup to the kit's classes and takes its
  names out. A control keeps its size (height, padding, text size) until
  then, so nothing jumps between phases; the label size and the 36px
  target arrive with each redraw. Other choice: rewrite the markup now.
  Cost: about two sessions more now, and the same markup redrawn again by
  its phase. Recommendation: accept.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q16. Two controls the record doesn't list** (KT-01, KT-02). The ten
  have no place for a press inside a line of text (a footnote letter, a
  key term, a reference, a "More" at a paragraph's end) or for a color dot
  (Highlight's swatches, a label's color), which "Shapes" names among the
  round things. Meanwhile: the kit draws both, "inline" (the text's own
  face and weight in deep green, underlined when pointed at, a tint while
  its panel is open) and "dot" (a 24px circle with a 3:1 edge and a green
  ring when chosen). Verse numbers and footnote letters join "inline" with
  the Read page (Phase 4), which draws them without an underline
  ("Color"). They are deep green without the underline since Phase 1
  (CO-18) and upright (RP-06), but Phase 4 left them out of the kit's
  list: they join it in Phase 5, which redraws the verse menu and the
  footnotes they open. The Greek's words that open their details (the Greek tab's
  words and signs, This verse's Greek words) are presses inside a line
  too: they take no level until Phase 12 redraws the Greek, This verse's
  keeping its own hover tint, since "inline" would color every Greek word
  deep green. Other choices: inline presses as plain buttons (a box in the
  line), and dots as tinted chips. Cost: none now; each is one set of
  rules in `kit.css`. Recommendation: accept both.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q17. The footer's brand marks stand alone** (CT-19). Facebook,
  Threads, Bluesky, and Instagram are four links in the footer, each a
  brand's mark with no word beside it. "Icons" lets an icon stand alone
  only if it is one of five, but a brand's mark is its name rather than an
  icon from the set, and every site draws these links this way. Meanwhile:
  the marks stay alone, each named for screen readers ("Liberation and
  Inclusion Translation on Facebook," as today), drawn by the kit's plain
  level (no box until pointed at) in place of the outlined square they
  had. Other choice: a word beside each mark ("Facebook"). Cost: four
  short words in the footer, which Phase 3 redraws anyway.
  Recommendation: keep the marks alone.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q18. Four controls wait for Phase 7** (CT-19, KT-02; Phase 2's "Done
  when"). On the glossary, the sort switch (a green track whose two
  labels fade to 0.7), the "Where it appears" rows (in capitals, at 0.9),
  and the back-to-top button (an arrow alone); on About, the contents
  toggle (an arrow alone, beside the words "On this page"). Phase 7
  redraws each as the record says: the sort becomes a switch in the
  "Glossary ▾" list, "Where it appears" moves to the margin, the jump list
  becomes that menu, and About's contents go on a sheet. Meanwhile: left
  as they were, and listed in the ledger's notes for Phase 7. Other
  choice: an interim fix for each now. Cost: an hour, thrown away by
  Phase 7. Recommendation: wait for Phase 7.
  Done in Phase 7: the glossary's three with its redraw (2be9767b: the
  order switch in the “Glossary ▾” list, “Where it appears” as the kit's
  rows in the margin, Back to top with its words). About's contents stay
  as the record has the pages no section draws, so its toggle reads “On
  this page” beside its chevron on a phone (2e2bd8df), and the articles
  index's featured card, the ledger's other note, is no longer a link
  drawn as a button (2e2bd8df).
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
  Then About's contents became the glossary's line, Back to top included
  (BVJ, section B; “Decided at Checkpoint A” in `SITE-FEATHERBOA.md`).
- **Q19. The LIT pane's way back is tinted at every width** (CT-22,
  CT-23, E168). On 2026-11-19 BVJ found the way back's arrow alone, drawn
  quietly, “subtle and easy to miss,” and had it read as a button whenever
  it shows only its arrow, and as a quiet link while it names its place.
  The kit draws an icon alone plain (no box until pointed at), and a
  level can't change with a pane's width. Meanwhile: tinted at every width
  (a box at rest, its place's name included), and its arrow stays an
  arrow, not the set's back chevron, since the bar's chevrons step a
  chapter. Other choice: plain at every width, as every other icon alone.
  Cost: one line in `kit.css`. Recommendation: tinted, for BVJ's reason.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q20. Icons the record doesn't name** (CT-17, CT-20, KT-01). The
  record's sixteen lack some the screens need: forward (one of the five
  that may stand alone), the ▾ that marks a menu and its twin pointing up,
  Trash (the folded sidebar's), a check, and the phone's menu. Meanwhile:
  each is Lucide's, at the set's stroke, in `src/lib/icons.mjs` (forward,
  down, up, trash, check, menu), so the set stays one set. Study still
  draws some icons of its own (the Pin, the Notebook panel's fold, the
  pane's lock, grip, and flag, the Show eye, the way back's arrow, the
  sort, the refresh, the Sheets editor's text tools): each surface's phase
  takes Lucide's for them as it redraws the surface (the ledger's notes
  list them). Other choice: only the sixteen, with words where an icon is
  missing. Cost: none now. Recommendation: accept.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
  At Checkpoint B (f60dc3af) a sheet's part and a collection's row took
  Lucide's arrow-up, arrow-down, and grip where typed ↑ ↓ ⠿ stood (the
  audit's list 1, item 6); whether the arrows keep words is Q404.
- **Q21. About names the Read page for the license** (FP-21). About says
  licensing details are “on the Read page,” twice (the LIT's license, and
  the SBLGNT text's credits), in BVJ's words. The record moves About's
  links to /license. Meanwhile: both links go to /license, with the words
  unchanged, so each says “Read” and opens the License page. (The License
  rows in About ▾ and the footer open /license too, by `LICENSE_HREF` in
  `src/lib/places.mjs`. Study's own links, its export's license line, the
  Sheets' terms links, and its help page moved too, as the repo's own;
  `llms-full.txt` with `llms.txt`.)
  Other choice: leave About's links on /read's old anchors, which forward
  to /license (the words still name a page that no longer holds it).
  Cost: two words. Recommendation: “on the License page” in both.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Both name the License page
  (ada80946).
- **Q22. The verse image's Paper and Ink take Featherboa's two colors**
  (OS-20, "Color"). "The rest stays: Ink and Paper" could keep today's
  colors, the share cards' bright cream `#F2F0E9`; "Color" gives Paper
  `#FAFAF8` the page and Ink `#1D231C` all text, with grays as ink at 78%.
  Meanwhile: Paper is `#FAFAF8` with ink text, Ink is `#1D231C` with paper
  text, and the name and address are the text at 78%. The link-preview
  cards (`build-og-images.mjs`), which no decision names, keep the cream.
  Other choice: today's `#F2F0E9`. Cost: two values. Recommendation: the
  record's two colors, so an image matches the page it came from.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q23. The pages no decision draws, as drawn** (BP-07; question 8).
  They take the foundations with today's words and order, and five calls
  came with it. A page's name is at the Title size, 48 to 62px ("Type":
  "The name of a book or a page"), larger than today's on every one, and
  /license, /colophon, and /whats-new match. Small capitals are gone
  (eyebrows, dates, badges, the podcast's season heading), by "Labels"'
  sentence case. A lede is at the Text size, where today's were a step
  larger. A box that neither floats nor is pressed (the FAQ's questions,
  the podcast's episodes) takes the 10px corner. The podcast page's photo
  and its cover still overlap by negative margins, off the spacing scale,
  which has no step for an overlap. Other choices: today's title sizes,
  the capitals, ledes at the Subhead size, 6px corners. Cost: a line
  each. Recommendation: as built; BVJ looks at each page on the preview
  and names any to redraw, which becomes its own decision.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q24. Read is a link until the picker** (HD-02, FP-15, HD-29). The
  record makes Read open the passage picker in place, which Phase 4
  builds. Meanwhile: Read is a link to /read, the footer's Read group
  lists “Books” (/read) and “Release Notes,” and /read's line reads
  “Read / Books” (its heading stays “Read the LIT Online”). Other
  choices: a small Read menu now, or “Read the LIT Online” as the row's
  name. Cost: none, since Phase 4 replaces the link. Recommendation: the
  link, and “Books” until Phase 4. Phase 4's first part (246ab483): with
  JavaScript from 700px Read opens the picker's panel, and otherwise it
  stays the link to /read, which is now the picker at full size, so
  “Books” still names it.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
  Since Q169 (516d168a) Read is a link to /read at every width, with
  JavaScript or without, and /read's line reads “Read / Books” over the
  picker; “Read the LIT Online” retired.
- **Q25. Study's menu keeps “Help for study tools” until Phase 9**
  (HD-09). The record puts help at the foot of Study's sidebar, which
  Phase 9 builds. Meanwhile: it is the menu's last row, below a line, and
  it is in the footer's Study group. Other choice: drop it now, which
  leaves help reachable only from /desk's title menu. Cost: a row and a
  test line in Phase 9. Recommendation: keep it until then.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q26. “Take the tour” waits for Home's Study panel** (NX-22). Knowing
  who is visiting for the first time means reading Study's tour state on
  every page, and Study's code loads only behind its gate. Meanwhile:
  Study's menu has no tour row. Other choice: an inline check of the
  tour's stored key in the header, without Study's code. Cost: NX-22 stays
  open until Phase 7. Recommendation: build it with Home's Study panel in
  Phase 7.
  Done in Phase 7: Home's Study panel (9c94eefe) shows “Take the tour,” the
  notebook tour on John 3 that the Notebook's “Start here” offers, until a
  step of it is seen, reading the tour's key through a dynamic import only
  with the preview on (`src/scripts/home-study.js`). The Study menu's row
  comes with the tours in Phase 13: the menu draws on every page, and its
  rows are the sidebar's places (HD-07).
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
  Done in Phase 13 (7609899a): under the Study menu's places, “Take the
  tour” offers the notebook tour Home's panel offers, by the same rule;
  `home-study.js` became `src/scripts/tour-offer.js`, which the header
  loads on every page. Which tour it offers is Q383.
- **Q27. Pages the record doesn't place** (HD-22). Meanwhile, each of
  these is in no place, and its line gives its name alone: /search,
  /app-support and its thank-you page, /unsubscribe, /courses,
  /colophon, /whats-new, /delete-account, /account, /account/connect, and
  the 404. Contact's thank-you page sits under About and Contact. Other
  choices: /app-support under About and Apps, since it is the apps'
  support page, and /search under Read. Cost: a line each.
  Recommendation: /app-support under About and Apps; the rest as built.
  **Checkpoint A** (BVJ, 2026-11-28): “/app-support doesn’t need a way in
  from the site. It’s actually intended for app users, and it’s linked in
  the apps. I suppose we could add a link near the bottom of the page on
  /apps. When you say ‘show their own name alone’ what do you mean? I think
  you mean that they aren’t in the header; that’s correct. /search and
  /colophon can go in the footer.” So these pages stay in no place, and
  /app-support gets no way in from the site. Built (b56b437a): Search joins
  What’s New and the colophon among the pages in no place, in the footer.
  The link near the foot of /apps is built (f7fe42b9): a line under the
  page's last section, litbible.net's own, outside the mirror (Q284).
- **Q28. The account button's tooltip repeats “Account”** (CT-19). A
  tooltip that repeats the button's own word adds nothing. Meanwhile:
  kept, because removing it changes sync's `test/desk-sync-gate.test.js`,
  and sync is off limits to this run. Other choice: drop it now. Cost: an
  import and a test line. Recommendation: drop it in sync's next change.
  **Checkpoint A** (BVJ, 2026-11-28): “Nothing actually happens when I
  hover over the Sign in button if that’s what you’re talking about.” Still
  open: Claude answers BVJ separately, and the entry waits for the reply.
  Answered at Checkpoint B: the tooltip is on “Account ▾,” which takes
  Sign in's place once a browser is signed in, and none of BVJ's has been,
  since accounts aren't open; it shows “Account,” the button's own word.
  Recommendation unchanged.
  **Checkpoint B** (BVJ, 2026-12-01): “Having the tooltip on Account is good.
  I'm ok not having the tool tip on Sign In as long as there is still
  something for screenreaders on it.” As built: “Account ▾” keeps its tooltip,
  and “Sign in,” whose words name it to a screen reader, has none.
- **Q29. The account entry shows from 700px** (HD-12). It showed from
  760px; the full header now starts at 700px, and the entry comes with it.
  In OpenDyslexic, from 700 to 899px, it sits in the phone's row.
  Other choice: keep it in the menu there. Cost: none now, since Phase 3's
  second part redraws the phone. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q30. The magnifier on a page with its own box** (HD-13; the feature
  audit's U6). /read, /search, /articles, and an article had no
  magnifier, since each has its own search box. Meanwhile: the magnifier
  takes the reader to the page's box, and without JavaScript it is a link
  to /search. Other choice: no magnifier there, as before. Cost: none.
  Recommendation: keep it, so the header is the same on every page.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q31. When “New” goes** (NX-26). Meanwhile: a place's dot goes as soon
  as its menu opens; a row's “New” stays while that menu is open, and an
  entry's `until` date ends it everywhere. The phone's menu shows no marks
  until Phase 3's second part. Other choice: clear “New” with the dot.
  Cost: none. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q32. /privacy names `lit-news-seen` before the first news entry**
  (NX-25 to NX-27). Opening a menu that holds news keeps what was seen
  under that key, on the reader's device, and /privacy lists every key
  the site keeps; `test/news.test.js` fails if an entry goes in before
  /privacy names it. /privacy is BVJ's page and words, so the run adds
  nothing there, and the news list is empty, so nothing is kept yet.
  Recommendation: BVJ words the line when the first entry goes in.
  **Checkpoint A** (BVJ, 2026-11-28): “This should go in Study Desk Phase
  6.” It is an item there (9a732257). The run adds no news entry, so
  nothing is kept under the key.
- **Q33. The footer's layout** (HD-36). From 1100px the four groups sit
  in a row with the newsletter beside them; below that the groups come
  first and the newsletter under them, and a phone sets the groups two by
  two. Release Notes is in both the Read and About groups (HD-29).
  Other choice: the newsletter first on a phone. Cost: a line.
  Recommendation: as built (seen at 390, 820, and 1440).
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q34. A disclosure's question is at the Text size** (SZ-08; About's
  and /license's questions). “Sizes” puts every button, tab, and menu row
  at the Label size, 14.5px, and a disclosure's summary takes the kit's
  plain look. A question there is a full sentence, read before its
  answer, so it is drawn at the Text size in the controls' face, and it
  follows the Display tray as its answer does. Other choice: the Label
  size, which sets a long question smaller than the answer under it.
  Cost: a line each. Recommendation: the Text size. A summary that is a
  command, not a question, stays at the Label size as a plain control:
  the account page's “Enter a code from the other device instead” and
  “I can’t do any of these” (cf6f21c8).
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q35. The passage picker before Phase 4** (PH-01, PH-10, PH-26). “John
  3 ▾” in a phone's top row must open something until Phase 4's picker
  sheet. Meanwhile: with JavaScript, ReadMenu makes the row's link a
  second button for today's picker panel, which hangs from that button,
  and its × gives focus back there; without JavaScript it is a link to
  /read. Its name is “Go to passage. Current: John 3” (an introduction's,
  “John · Intro”), with no draft mark. Other choice: a link to /read even
  with JavaScript. Cost: ReadMenu serves two buttons for one panel until
  Phase 4 removes it. Recommendation: keep until Phase 4. Done in 246ab483:
  the row's “John 3 ▾” opens the picker's sheet, ReadMenu's second button
  (`data-rm-also`) is gone, and ReadMenu serves Read View alone.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q36. How far a scroll moves the bars** (PH-05; the ledger's “Where the
  record is unclear”). The record says any scroll up brings them back;
  Site 2.0 answered every pixel. Meanwhile: the ledger's `barState`, plus
  an 8px give measured from the turning point (the lowest point while they
  are away, the highest while they show), so a resting thumb, an image
  settling, or Safari's own bars never flicker them, and a slow scroll
  still adds up. Nothing hides before the reader's first wheel, touch,
  pointer, or key, so a link to /john-3/#v16 arrives with both bars
  showing and the verse below the row. They hold while search, the picker,
  Aa's tray, or the menu is open, or while keyboard focus is in either
  bar. Other choices: 2.0's every pixel, or a 16 to 24px give.
  Recommendation: keep 8, and feel it on a real iPhone and Android phone.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q37. The top row's measures** (PH-01, PH-02, PH-06). The record names
  the row's contents, not its measures. Meanwhile: sticky through CSS, so
  it holds without JavaScript; 52px and a hairline, on the page's surface;
  the emblem 40px inside a 44px link; the chapter's name centered, cut
  short with an ellipsis only at 320px in OpenDyslexic (“2 Thessalonians
  3” loses 31px); the page's h1 visually hidden under 700px. Other choice:
  no hairline. Recommendation: keep; Phase 4's progress line takes the
  hairline's place.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q38. The bar's drawing** (PH-03, PH-04). Meanwhile: the kit's plain
  buttons, the icon over the word at the Label size, in four columns on
  the page's surface under a hairline; a missing Previous or Next keeps
  its place in the kit's unavailable look; the page's foot gains 64px so
  the footer clears the bar; no safe-area inset, since the page's viewport
  has no `viewport-fit=cover`. Other choice: hide a missing button, which
  moves the others. Recommendation: keep, and check the band above an
  iPhone's home indicator.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q39. OpenDyslexic on the narrowest phones** (PH-03, PH-15). The bar's
  four words need 360px in OpenDyslexic with its edges and gaps, so Next
  overran 320 by 12px, and the header's “Menu” cut 8px off “LIT Bible” at
  360. Meanwhile, the room is bought back and the type is never shrunk:
  under 375px the bar drops its edges and gaps; under 360px Previous,
  Search, and Next show their icons alone (three of the five icons the
  record lets stand alone, their words kept as their names) and Menu keeps
  its word; under 380px the magnifier moves into the menu sheet as its
  Search row; Menu's icon shows from 430px (400px in the other faces).
  Re-measured, nothing is cut or overruns from 320 to 430px. Other
  choices: smaller OpenDyslexic type, which the styles' rules make the
  last resort, or the overrun. Recommendation: keep; it breaks “a word
  under each” only in OpenDyslexic under 360px.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q40. Where a link's target stops** (PH-05). The plan said
  `scroll-margin-top`. Meanwhile: `scroll-padding-top` and
  `scroll-padding-bottom` of 53px on `html` on a phone's reading pages,
  one rule for every anchor and focus scroll, which `readingLine` counts.
  Other choice: `scroll-margin-top` on `main [id]`, as Site 2.0 had.
  Recommendation: keep. The place line isn't sticky (246ab483), so Continue
  reading's line needs nothing more on a computer.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q41. Search in place of the top row** (PH-09, HD-13). A page's
  SearchBar renders once, with fixed ids, and its toolbar is hidden on a
  phone. Meanwhile: the bar's Search moves that one SearchBar into the row
  and back, its × beside the field's 44px submit button, and the row grows
  from 53 to 60px (68 in OpenDyslexic) while it is open, since the field
  is that tall. Other choice: a second SearchBar, which repeats ids.
  Recommendation: keep; Phase 6's field takes the row's height.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q42. One sheet wherever a “Menu” shows** (PH-11, PH-15). The record
  says the same sheet rises “from the bottom, so the menu looks the same
  everywhere.” The header's Menu also shows in Study's own header at every
  width, from 700 to 899px in OpenDyslexic, and in a narrow computer
  window (where BVJ's side tray of 2026-11-04 was). Meanwhile: one bottom
  sheet everywhere, at most 660px wide and centered, so on /desk at 1440px
  it rises from the window's foot. Other choice: with a mouse or trackpad,
  hang it from its button like the header's menus. Cost: at 1440px it
  opens far from its button. Recommendation: keep until Phase 9 redraws
  Study's header.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q43. The sheet's head and focus** (PH-11). Meanwhile: the title “Menu”
  and a ×; opening moves focus to the ×, Tab stays inside, and closing
  gives focus back to the button that opened it. Other choice: focus the
  first row. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q44. The sheet's groups and marks** (PH-12, HD-35, NI-18, NX-26; the
  ledger's “Where the record is unclear”). Meanwhile: two columns, Read
  and Learn on the left and About on the right, with Study a third only
  where the header shows Study (its own header from 1100px with the
  preview on); the page's place underlined in LIT Green; news as in the
  header's menus (a dot on a group's name, “New” beside a row, “See what’s
  new →” at the group's foot), with a dot on both Menu buttons, and
  opening the sheet sees what it shows. Other choice: one column, 20 rows
  long. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q45. The sheet's foot** (PH-13, NX-11). Meanwhile: Search under 360px
  (380px in OpenDyslexic) on a page whose magnifier opens the strip;
  Account under 700px with accounts open (a phone never has the preview,
  so in practice a narrow computer window), left out of Study's own
  header, which shows the entry itself; and “Get the app” at every width.
  Other choice: “Get the app” under 700px only. Recommendation: at every
  width.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q46. The dim behind the sheet** (PH-11). tokens.css has no scrim
  color. Meanwhile: 40% black by day and night, fading at the Large speed.
  Other choice: a `--color-scrim` token now. Recommendation: add the token
  when Phase 5's phone sheets need a dim too. Done (0c4c37ec):
  `--color-scrim`, under every sheet's dim (Q176).
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q47. The header's “Menu”** (PH-15). The old button was three bars
  drawn with backgrounds, its word hidden, which the record's icon rule
  forbids. Meanwhile: the kit's plain button with the `menu` icon and the
  word “Menu,” the word alone under 400px (430px in OpenDyslexic), where
  the icon stops fitting. Other choice: the word alone at every phone
  width. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q48. Read View on a phone until Phase 4** (PH-06). Today's phone
  toolbar had an icon-only “Switch to Read View,” and that toolbar is gone
  on a phone. Meanwhile: Read View is reached from /read. Other choice: a
  “Read View” row in the sheet on chapter pages. Cost: one more step on a
  phone, until Phase 4 makes the two views one. Recommendation: keep.
  Since 246ab483 /read has no Read View card, so Read View is reached only
  from search's second link and from old links until it retires.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q49. The kit's draft state** (FP-10). The record wants drafts dimmed
  and saying “in progress,” and the kit had no draft state. Meanwhile:
  `.kit-tab--draft` and `.kit-row--draft`, whose words take the third ink
  (never opacity), still opening and still marking the current page;
  5.11:1 by day and 5.68:1 on the night panel. Other choice: no new state,
  “in progress” at full ink. Cost: drafts read as finished at a glance in
  the grid. Recommendation: keep, as a kit state.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q50. The picker's markup on every page** (FP-02, FP-15). G and Read
  open it anywhere, and the whole picker is 59 KB raw (3.7 KB gzipped) and
  1,018 elements. Meanwhile: it waits in a `<template>` that its first
  opening puts in place, so a page carries none of those elements live
  (John 3: 1,060 live of 2,078), and without JavaScript no dialog opens
  anyway. Other choice: fetch /read's picker on the first opening. Cost: a
  wait and a loading state on the first G, and a failure path.
  Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q51. “Show the Notebook” stays in the tray for now** (DI-16).
  Meanwhile: the Notebook button is on the line, the tray's switch stays,
  and turning it off hides the line's Notebook with the tab. Other choice:
  remove the switch in this part. Cost: the tray and the first stage's tab
  rules reworked here rather than with the Display tray. Recommendation:
  the Display tray's part of Phase 4 removes it. Done (96b343e1): the tray
  has no such switch, and a stored `lit-desk-show` “off” is read as shown
  and removed once.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q52. The phone's “John 3 ▾” focuses chapter 3** (PH-10, FP-14). The
  sheet's order is as written, the field first, but focus starts on the
  chapter, as “Chapter 3” does on a computer, so at 390 the sheet opens
  scrolled to John's grid, with the field and Continue above it, out of
  view. Other choices: focus the field, which raises the keyboard over the
  grid at once; or focus the sheet's ×, as the menu sheet does, which
  shows the field and Continue but puts the chapters a scroll away.
  Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q53. A tablet's line has no Notebook or Study** (RP-32, ST-15). From
  700 to 1099px the line is the picker, Search, and the arrows, matching
  ST-16; Read opens the panel from 700px. Other choice: show both from
  700px. Cost: Study is made for a computer, and a tablet never gets the
  preview's stamp. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q54. A whole draft's tab** (FP-10). Revelation's tab reads “Revelation
  in progress.” Measured: one line at 1440 and 820 in the text face and at
  1440 in OpenDyslexic; at 768 in OpenDyslexic it wraps inside its tab,
  which is 3px taller than its neighbors. Other choice: dim the tab and
  keep the words for screen readers and the note under the grid. Cost: a
  test change. Recommendation: keep; the wrap stays inside the tab and
  moves nothing else.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q55. A book alone offers chapter 1 first** (FP-04, FP-05). “romans”
  offers Romans 1, then its introduction. Other choice: the introduction
  first. Cost: the search box's jump goes to chapter 1, so the two would
  disagree. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q56. “Go to Matthew introduction”** (FP-05). Labels take no articles,
  and the line's arrows already say “Previous: Matthew introduction.”
  Other choice: “Go to Matthew’s introduction.” Cost: a word, and the
  arrows would differ. Recommendation: keep, unless BVJ prefers the
  possessive.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built. Q236 brings
  /search’s and Study’s “Go to Matthew” in line with it, still to come.
- **Q57. Escape empties the field first, then closes** (FP-13), as the
  search box closes its results first. Other choice: Escape always closes.
  Cost: none to build. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q58. Where the panel hangs** (FP-02, FP-15). Meanwhile: 8px under what
  opened it and kept 16px inside the window; G hangs it under the line's
  book, else the header's Read, and where both are scrolled away, centered
  at the window's top. Other choice: a centered dialog every time. Cost:
  the panel loses its tie to what opened it. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q59. Continue hides when it names this page** (FP-07, NX-12). Other
  choice: always show it. Cost: a row that goes nowhere. Recommendation:
  keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q60. The dialog's names** (FP-02). The dialog is “Choose passage,” its
  × “Close picker,” and the field “Book, chapter, or verse.” Other choice:
  “Find a passage” and “Close.” Cost: a word change. Recommendation: keep
  (a verb, then a thing).
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q61. /read's frame, and the picker's size** (FP-16, BP-08). Meanwhile:
  /read keeps its emblem and title over the lede, at 60rem rather than the
  content width, and like the other display pages is left to browser zoom;
  the picker is drawn at the kit's sizes everywhere, not with the
  `--control-scale` ReadMenu followed. Other choice: scale the picker with
  `--control-scale`. Cost: picker.css would size the kit's controls, which
  the kit's rules forbid. Recommendation: keep, and measure Extra large in
  the accessibility pass.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
  Q169 (516d168a) replaced the frame with a chapter's header and place line,
  the emblem, title, and lede gone; the picker keeps its 60rem, centered
  inside the three columns' span.
- **Q62. /read without JavaScript** (FP-16). Each book links to
  `#picker-<book>` and is shown by `:target` (Matthew's first), and the
  field is a form to /search. Other choice: all 27 books' chapters at
  once. Cost: a long page of 260 numbers. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q63. /read with JavaScript opens at the reader's book** (FP-07,
  FP-16): the address's `#picker-luke`, else Continue's book, else
  Matthew. Other choice: always Matthew. Cost: a returning reader picks
  their book again. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q64. /read keeps the header's magnifier** (FP-31), the strip, as on
  every page that isn't a reading page. Other choice: none on /read, since
  its field searches too. Cost: none to build, but /read would break
  FP-31's rule. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
  Superseded by Q169 (516d168a): /read is a Read page, whose Search is its
  place line's, so the header has no magnifier there.
- **Q65. “Study John” on an introduction opens chapter 1** (ST-15, CT-09),
  since no pane shows an introduction (E173). Other choice: no Study link
  on an introduction. Cost: no way into Study from one. Recommendation:
  keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q66. The book's name heads its grid** (FP-09): an h2 in Fraunces at
  the subhead size, which also names the grid to a screen reader. Other
  choice: no visible heading. Cost: the grid loses its name.
  Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q67. The line's Search keeps today's box** (FP-30). Meanwhile: the
  SearchBar's height and its submit button under 900px, so at 1440 the
  line grows from 37 to 59px while Search is open and the page below moves
  down 22px. Other choice: redraw the box in this part. Cost: Phase 6's
  redraw lands early. Recommendation: leave it to Phase 6, whose field
  takes the line's height. Done in f1a6b2af: the field takes the line's
  height (`--target`), so at 1440 the line stays 37px with Search open.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q68. /search loses “Go to passage” until Phase 6** (FP-01). Its field
  still jumps to a reference, G and Read open the picker, and its toolbar
  stays. Other choice: keep ReadMenu on /search. Cost: ReadMenu's Chapter
  View mode stays alive. Recommendation: keep it removed.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q69. G in Read View presses Read View's own picker** (FP-13). The
  dialog is on that page too, but G uses ReadMenu's trigger there. Other
  choice: the passage picker. Cost: two pickers that disagree on one page.
  Recommendation: keep until Read View retires, later in Phase 4.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q70. ReadMenu's Chapter View mode is dead code** (FP-01, FP-11). Its
  Chapter View footer, with the preview's “Open Romans in Study Desk →”
  and `&layout=reading` (E114), is never drawn now; E114's link lives only
  in search's second jump. Other choice: strip it now. Cost: a riskier
  diff in a file Read View still uses. Recommendation: remove it with Read
  View.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q71. Study help's sentences** (RP-32, ST-15). `desk/help.astro` named
  the toolbar's “Open in Study Desk” and /read's “Study Desk” button.
  Meanwhile: four sentences name the line's “Notebook” and “Study John 3”
  (named for the chapter being read) at the end of the line under a
  Scripture page's header, and the chapter picker's “Open Romans in Study
  Desk →” is gone. Other choice: leave them until Phase 9. Cost: help
  describes buttons that are gone. Recommendation: keep; BVJ skims the
  four sentences.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q72. The tour's search step presses the line's Search** (FP-30): it
  shows “>” in the field, and on skip or end puts back the reader's words
  and closes the line. Other choice: skip the step on chapters. Cost: the
  tour loses its search step there. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q73. FP-01's grep still finds “Go to passage,”** in ReadMenu.astro
  alone (Read View's trigger). Other choice: leave FP-01 open until Read
  View retires. Cost: the row stays open for a page that is leaving.
  Recommendation: mark it built for every page but Read View.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q74. The picker's two ×** (FP-02). Its field is `type="search"`, so
  Chrome draws its own clear × inside the field, beside the picker's
  “Close picker” ×: two × a few pixels apart, one clearing and one closing
  (seen at 1440). Meanwhile: both stay. Other choice: hide the browser's
  clear button in a field that sits beside a close (the picker's, and the
  line's Search box, which is the SearchBar's), since Escape empties the
  field (Q57). Cost: a mouse loses its one-press clear. Recommendation:
  hide it, decided with Phase 6's field, which redraws the SearchBar too.
  Done: the line's field leaves it out (f1a6b2af), and the picker's
  (e896463b) in the panel, the dialog, and the phone's sheet; /read's
  picker has no close, and keeps it.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q75. OpenDyslexic's picker** (FP-08, FP-09). At 50rem its three
  columns of book names took about 630px, leaving the chapters two to a
  row, so a long book's panel scrolled, and at 768 a chapter cell was
  about 40px. Meanwhile: in OpenDyslexic the panel is 60rem from 700px, as
  the window allows, and in a picker under 880px its books and chapters
  stack: at 1440 the chapters stand five to a row, at 768 fourteen, and at
  1100 by 700 the panel shows all 27 books without scrolling. Other
  choice: smaller book names in OpenDyslexic. Cost: the styles' rules make
  shrinking that font's type the last resort. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).

- **Q76. One row of tabs, and the menus** (SE-04, SE-09, SE-27). The
  record puts the tabs, then “All books ▾,” the sort, and with Study on
  Select, at the row's right end. In the 647px column at 1440 the five
  tabs take 618px, so the menus (292px, 360 with Select) never fit beside
  them, and the preview's seven tabs take two lines. Meanwhile: the tabs
  wrap, and the menus take a line of their own under them, at the right
  end. Other choices: the tabs scroll sideways on a computer as on a
  phone, the menus at the row's end; a top wider than the column; or the
  menus moved down into the results they sort and filter. Cost: a scroll
  hides tabs on a computer; a wider top parts the field from the results'
  edge, which this review joined; menus in the results move as the tab
  changes. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
  Amended after Checkpoint B: the Greek left the tabs for the switch over
  them (ad26232d, Q425), and where the menus need a line of their own it is
  at the left, as BVJ asked on 2026-12-02 (“The ‘All Books’ filter row needs
  to be left-aligned”; the same commit).
- **Q77. A Greek search and the other tabs** (SE-07). A query in Greek
  letters or a Strong's number is searched in the Greek alone, as before
  (BA40), with the reader's notes holding it listed above. Meanwhile: the
  other tabs show their names with no number, and choosing one shows the
  Greek again, since the query is still Greek. Other choices: draw the
  other tabs unavailable on a Greek query, with the reason in words; or
  search the English too, for every tab's count. Cost: the first, a reason
  under the row; the second, an English search that finds little, run
  every time. Recommendation: the first, with the Checkpoint A fixes.
  Done ahead of Checkpoint A (20e0fa36): the first. A search command
  counts as Greek too, and an English query under the chosen Greek tab is
  not one, so its tabs stay and the reader can leave the Greek. The
  reason, drafted for BVJ: “Greek letters, Strong’s numbers, and search
  commands are searched in the Greek only.”
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
  Amended after Checkpoint B (ad26232d, Q425): such a query turns the
  switch to Greek, “English” unavailable with the same reason, and the
  English tabs aren't drawn.
- **Q78. Study's Search pane waits for Phase 9** (SD-42, GK-37, GK-38,
  GK-44). The record gives Study's Search tab /search's tabs and rows and
  the one “Build a search…” link; that pane is part of Study's frame,
  which Phase 9 redraws. Meanwhile: the pane (`desk/search-pane.js`) keeps
  its type menu, its rows, and its “Search commands” button, which opens
  the same window, now titled “Build a search.” Other choice: redraw the
  pane now. Cost: Phase 9's frame work done twice. Recommendation: keep
  until Phase 9.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q79. Select also boxes Greek rows** (SE-28 names Scripture and
  Chapters about it). Before Phase 6 the Greek results could already be
  gathered for a sheet (`test/desk-search-sheet-greek.test.js`), so Select
  keeps them. Other choice: Scripture and Chapters about it only. Cost:
  the Greek loses its way to a sheet. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q80. The page links** (SE-26). Meanwhile: Previous, the numbers, and
  Next are plain kit buttons, the current page tinted and named as current
  (`aria-current`), since the kit has no “on” for a button. Other choice:
  the numbers as a kit tab row. Cost: a tab row says “one of these views,”
  not “a page of a list.” Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q81. When the glossary line shows** (SE-21: “when a term matches”).
  Meanwhile (24408884): only when what was typed is one of an entry's own
  words (its traditional word, a LIT word, or its transliteration), named
  as the entry writes it (“Trust is in the glossary →”), first over the
  verses. Other choice: whenever the Glossary tab has a hit. Cost: an
  entry that only uses the word in its prose is named, as Phase 6 first
  built it (“Faith → trust / faithfulness is in the glossary →” for
  “trusting”). Recommendation: keep. 24408884's line read the entry from
  a result's address and never showed, since Pagefind indexes /glossary as
  one page and names its entries only as sub-results; a475a2f3 finds them
  in the term map SearchBar embeds, shows the line in the tray too (which
  had named any matching entry's title after the chapters line), and
  after “No results for “pistis.”” when nothing else matched.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q82. The Notebook tab is not an address** (SE-23, BP-03). The URL's
  `mode` names the other tabs; the Notebook's is page state, since
  `search-core.js` and its hidden `#searchbar-mode` select have no
  notebook mode, and a link to it would open an empty tab for anyone
  without the preview. Other choice: `?mode=notebook`. Cost: a new mode in
  `search-core.js`, which Phase 6 left unchanged. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q83. The Greek tab's hits are rows** (SE-13). Phase 6 had left them
  bordered cards, under the class name of the builder's word cards.
  Meanwhile (563f837b): a row like the others: its reference drawn as a
  verse row's but taller, since it is the row's only link (27px), then the
  Greek with the match marked, the parsing, and the LIT's verse, with a
  step more space between hits than between verse rows, since a hit is
  four lines. Other choice: the cards. Cost: the one place results looked
  unlike the rest. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q84. The gap between chapters** (WB-15). The record's mock measured
  88px from one chapter's last line to the next one's first. Built from
  the record's own values (the next chapter's name in Fraunces at the
  Subhead size, 32px above it, no rule), it is 75px at the page's text
  size, measured with the preview from James 1 into James 2. Meanwhile:
  75. Other choice: 88, by 13px more under the heading. Cost: one margin.
  Recommendation: keep 75; both are close beside the first drawing's 141,
  which BVJ found too big.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q85. The progress line on a computer** (WB-33). It runs along the
  place line's bottom edge as the record says, and on a computer the line
  scrolls away with the page, so the progress line is out of sight while
  the reader reads; on a phone it rides the top row, which comes back on
  any scroll up. Meanwhile: it scrolls away. Other choices: once the line
  has gone, the progress line alone rides the window's top edge (2px,
  adding no height); or the place line stays at the window's top. Cost:
  the first, a few rules and a class read-on.js sets; the second, a line's
  height over the text all the time, which BVJ has kept off reading pages.
  Recommendation: the first, since a line that is seen only at a
  chapter's top hardly says how far through the book the reader is.
  **Checkpoint A** (BVJ, 2026-11-28): “The place line should move with it;
  scripture picker, < and > buttons, magnifying glass, Study [book chapter]
  all need to be accessible as a user scrolls.” Built: from 700px the
  place line stays at the window’s top, under the header, which leaves on a
  scroll down and comes back on any scroll up (BVJ’s note on the header,
  “Decided at Checkpoint A” in `SITE-FEATHERBOA.md`). The progress line
  goes with it, and G hangs the picker under the line’s book.
- **Q86. A draft's Greek link opens Study at the chapter, not its Greek**
  (WB-32, ST-63). “Read its Greek in Study” goes to `/desk/?place=acts-2`,
  which moves Study's leading text pane to that chapter in the layout the
  reader last had (E8), so the Greek shows only if that layout holds a
  Greek pane. Meanwhile: that link, with the preview only. Other choice:
  an arrival that opens the Greek pane at the chapter. Cost: a new
  parameter in /desk's arrival, which is Phase 9's frame. Recommendation:
  build it in Phase 9 and point the link at it then.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q87. A draft entry's place** (WB-04, WB-05, WB-29). With the reading
  line in “Acts 2–28,” the address and the place line name the run's
  first chapter (/acts-2/, a draft's own page), and Continue reading keeps
  the last published verse the reader passed, since a draft has no verse
  to keep. Meanwhile: that. Other choice: the address stays on the last
  published chapter until the next one is reached. Cost: a branch in
  read-on.js's address. Recommendation: keep; a reload there opens Acts
  2's own page, which says the same thing the entry does.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q88. Two Read View clauses left on /privacy** (WB-43). The phase took
  out the Focus phrase. Two more describe what retired with Read View:
  “the place you last reached in each book in Read View” (nothing writes
  those places now) and `lit-desk-read-highlights` (“whether your
  highlights show in Read View”). They are BVJ's words, so they stay.
  Other choice: remove both. Cost: none to the apps, but /privacy is
  mirrored with LSC, so its apps-mirror-notify issue would name them.
  Recommendation: remove both, with BVJ's yes. Since the Display tray
  (96b343e1), the key is kept in “Your marks”' memory with the rest and read by
  the search box's notebook results (`desk/notebook-search.js`), so if
  its line goes, the key goes with Study's frame (Phase 9).
  **Checkpoint A** (BVJ, 2026-11-28): yes. The place clause is gone
  (3d8341dd). `lit-desk-read-highlights` and its line go together in Phase
  9's fifth part: until Study's frame replaces it, “Your marks” still keeps
  the key and the notebook's search results read it.
  **Gone** (BVJ, 2026-12-15, asked with Q382's list: “is there a way to
  just remove that since it's obsolete and then it won't need to be
  mentioned?”): Phase 9 kept the key in the hide (Q328), so the key left
  the code and its line left /privacy then. A browser that holds it keeps
  a value nothing reads, as with `lit-desk-preview` (Q385).
- **Q89. Read View's verse-number setting still reaches the Read page**
  (`src/styles/CLAUDE.md`, “The Display tray,” rule 6). The plan keeps
  every reader setting, so a reader who hid verse numbers in Read View
  (`lit-read-numbers`, or the older `lit_rm_markers`) has them hidden on
  every chapter's page until the switch is next set. There a hidden
  number is a 1px box, so on a touch screen the verse menu has nothing to
  tap. Meanwhile: the fallback, as the plan says. Other choice: drop both
  fallbacks, so such a reader sees numbers again and turns them off once.
  Cost: one line in Layout.astro's first-paint script and one in the
  tray. Recommendation: drop them; the setting was for a whole-book page
  that is gone.
  **Checkpoint A** (BVJ, 2026-11-28): yes. The page reads
  `lit-verse-numbers` alone; Read View's keys are left where a browser
  holds them, and nothing reads them (3d8341dd).
- **Q90. Analytics count each chapter read on into** (`src/pages/CLAUDE.md`,
  on page views). In a browser with the Navigation API, Cloudflare's
  beacon hears each `replaceState` as the address moves to the next
  chapter and reports it as a page view; elsewhere only the chapter opened
  counts, so a chapter's page views mix the two. Meanwhile: as it comes,
  noted in that file. Other choice: a beacon placed by hand with its
  single-page counting off. Cost: turning off the automatic beacon in
  Cloudflare's dashboard, which is BVJ's. Recommendation: keep; a chapter
  read is a fair page view, and the note says how to read the numbers.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q91. The glossary's line names the LIT word in either order** (GL-04,
  GL-09). It names the entry in view by its LIT word's first option
  (“trust” for “trust / faithfulness”), as the record's example does, and
  keeps doing so when the page is ordered by the traditional word.
  Meanwhile: the LIT word in both orders. Other choice: the traditional
  word while the page is in that order. Cost: a second name per entry in
  the line's data. Recommendation: keep; the LIT word is the entry's
  answer, and the list under “Glossary ▾” already shows the order chosen.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q92. “Where it appears” takes the margin from 1100px** (GL-20, GL-23).
  It needs the 320px margin beside the text. From an 1100px window with
  Study off, the glossary's column takes the Read page's rule (SZ-20), so
  its margin is 320 wherever a chapter's is and a reader meets one margin:
  the column's quiet left side gives way, never nearer the window's edge
  than 38px. The note is the margin's one width, 296, narrower only where
  the window holds less (280 near 1100, and in OpenDyslexic at Large and
  Extra large), never into the window's 16px edge. The glossary's text
  starts where its own width puts it (242px at 1163, a chapter's 168),
  since the rule places each column by its width and the glossary's
  measure is 564px to a chapter's 660. Narrower than 1100, and with Study
  on (whose frame moves the text), the note sits under the entry. A long
  note makes its entry taller rather than running into the next.
  Meanwhile: that (a7f24ec5; from 1300px with Phase 4's placement before
  it). Other choice: 1300px, leaving the glossary's margin narrower than a
  chapter's between 1100 and 1300. Cost: none either way. Recommendation:
  as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q93. The glossary's line stays at the window's top** (GL-04). It names
  the entry in view and steps between entries, so it sticks under the
  header at every width (37px). The Read page's line scrolls away on a
  computer (Q85) and hides on a scroll down on a phone. Meanwhile: it
  sticks at every width. Other choice: the Read page's behavior. Cost: a
  few lines reusing `phone-bars.js`'s rule. Recommendation: keep it; a
  reader moves about the glossary more than reading it straight through,
  and the line is how they do it and where it says what they are reading.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built. Since then
  the Read page's line stays too, under the header that comes back (Q85),
  and this line goes under that header the same way.
- **Q94. “Copy link” shows its words** (GL-10). The record keeps the
  button “as today,” and today's is a copy icon with hover text (BVJ,
  2026-10-09). The kit lets only five icons stand alone (search, close,
  back, forward, more), so it reads “Copy link” beside its icon, with no
  hover text. Meanwhile: the words. Other choice: the icon alone with its
  tooltip, an exception to the kit. Cost: none either way.
  Recommendation: the words.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q95. The glossary keeps “Back to top”** (GL-03). Today's page has one
  and the record doesn't mention it. Meanwhile: the kit's plain button,
  floating at the window's bottom right once the first entry has passed
  the top, which puts focus on the page's title. Other choice: drop it,
  since the line's “Glossary ▾” reaches every entry. Cost: none.
  Recommendation: keep; 47 entries make a long page, on a phone above all.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q96. An article's lead paragraph stays** (GL-26). The record puts the
  author and date on one small line under the title, and every article's
  own `author` names BVJ, so all 13 now show “Brandon C. Vélez Johnson ·
  4/10/2024” where today shows the date alone. The article's description
  stays under that line as its lead paragraph, in the second ink, as
  today; the record doesn't mention it. Meanwhile: kept. Other choice:
  drop it, since search results and shared links show it too. Cost: none.
  Recommendation: keep; it says what the article argues before the
  picture.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q97. An introduction's title stays centered** (GL-01, GL-24). Its text
  now has the Read page's column, faces, and measure, but its title is
  today's, “Mark — Introduction,” centered in Fraunces at 32px, where an
  article's title is left-aligned at the title size and a chapter's
  heading is left-aligned at the Subhead size. Meanwhile: centered. Other
  choice: left-aligned, at an article's title size. Cost: two rules in
  `ScriptureHeader.astro`. Recommendation: left, so an introduction reads
  as an article does. At Checkpoint A the title took the Title size, as an
  article's (ed02c887); it stays centered until this is answered.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Built (b56b437a): an
  introduction’s title and a draft’s sit at the left, as an article’s does.
- **Q98. An article's footnotes would sit at the margin's top** (GL-25).
  No article has any, so this is a place made ready: from 1300px with
  Study off a footnotes section sits in the margin beside the article's
  top, and under the text elsewhere. Meanwhile: that. Other choice: each
  note beside the line that calls it, as Phase 5 sets a chapter's notes.
  Cost: Phase 5's code, reused. Recommendation: reuse Phase 5's when an
  article first has footnotes.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q99. A stored “Closed” start is still honored** (NB-25, SD-56). The
  record names three ways the Notebook panel opens (Open, Minimized, As I
  left it); before it, a reader could also choose Closed. Meanwhile: a
  reader who stored Closed sees it as a fourth choice, last, and it still
  works; everyone else sees three. Other choice: change a stored Closed
  to “As I left it” once and drop the code. Cost: a few lines either way.
  Recommendation: keep it until the launch, then change it once.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
  **Superseded** (Phase 14): the start setting retired with the Read
  page's three panes (BVJ, 2026-11-29; `forgetStart`), so the launch had
  no stored Closed to change.
- **Q100. “Reset widths” stays in each line's own menu** (DI-25, DI-23).
  DI-25's check is “no Reset widths,” but DI-23 and E189 keep each drag
  line's menu, whose last choice is “Reset widths” (tested in
  `test/desk-e189-lines.test.js`). Meanwhile: the tray's and the panel's
  buttons are gone and the line menus keep theirs. Other choice: rename
  the menus' choice. Cost: one label and its test. Recommendation: keep
  the name, and read DI-25's check as “no Reset widths outside the line
  menus.”
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q101. OpenDyslexic's narrowest column** (SZ-17, DI-24). The text drags
  within 45 to 75 of the face's own characters, but 45 OpenDyslexic
  characters are wider than the column every page opens with, so its
  narrow end is the opening width instead (about 33 of its characters).
  Atkinson and the default face fit inside 45 to 75. Meanwhile: that.
  Other choice: open the page wider for OpenDyslexic readers so 45 holds.
  Cost: Phase 5 sets the opening columns anyway. Recommendation: Phase 5
  sets them in each face's characters, which settles this. Settled in part
  two (2106840a): Q146.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q102. The text column's width is spoken in characters** (SZ-17). The
  drag line tells a screen reader “Text 74 characters wide” (at 1440 since
  part two's 660 column), counting the
  face's characters, and each arrow step moves one character; a width
  kept from another face is held to this face's range when the page
  opens, where it used to be dropped. Meanwhile: that. Other choice: the
  page's own units. Cost: none. Recommendation: keep; characters are the
  record's measure.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q103. Delete in bulk and how the panel opens moved, not copied**
  (NB-25, NB-27). They left /notebook for All settings, which a line on
  /notebook points to; backup is on both pages. Meanwhile: moved.
  Other choice: on both pages. Cost: none. Recommendation: keep; one
  home each.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q104. All settings links the account page only where accounts are
  open** (DI-21, AC-22). Elsewhere the link would reach a page that says
  accounts aren't open. Meanwhile: hidden until then. Other choice: always
  shown. Cost: none. Recommendation: keep until accounts open.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q105. The tray scrolls in OpenDyslexic with Study on** (DI-01). At a
  1440 by 900 window it is 360px wide and taller than the window, so it
  scrolls inside itself, stopping 8px from the foot. Meanwhile: that.
  Other choice: tighter rows in OpenDyslexic. Cost: a few rules.
  Recommendation: look at it in the pane first.
  **Checkpoint A** (BVJ, 2026-11-28): “The scroll is ok. It’s a bit hard to
  tell what is a heading and what is a control.” The scroll stays. Still to
  come: the tray’s group headings set apart from its controls.
  Built at Checkpoint B (0bccfadc): a hairline between the groups, 12px
  above and below it, and the chosen choice filled, heavier, and checked
  (Q398).
- **Q106. Justify where it can't apply** (RP-38). On most phones (a 390px
  phone's column is too narrow) and in Atkinson or OpenDyslexic, the
  switch does nothing visible, by E106's rule. Meanwhile: the switch shows
  and does nothing there. Other choice: a quiet line under it, only where
  it can't apply (“Your text is set ragged at this width,” say), or the
  switch unavailable with that reason. Cost: a few lines.
  Recommendation: the quiet line.
  **Checkpoint A** (BVJ, 2026-11-28): “A quiet line? It should be disabled
  visibly. It’s left aligned, not ‘ragged.’” Still to come: Justify drawn
  unavailable where it can’t apply, with its reason, and “left aligned” in
  every word that says “ragged.”
  Built at Checkpoint B (0bccfadc): Q401. No word a reader sees said
  “ragged”; the ledger's RP-38 now says “left aligned.”
- **Q107. A smaller size near a chapter's top loads the chapter above**
  (WB, the tray). Keeping the reader's place scrolls the page up there,
  which reading on takes for the reader nearing the top. The place holds
  and the tray stays open, but a chapter loads unasked. Meanwhile: built
  in Phase 5, part one (a095c300; Q118): reading on ignores the scroll
  that holds the place. Other choice: as it was. Cost: none now.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q108. The tray's close button says “Close display settings”**
  (CT-11). The tray and its button say “Display.” Meanwhile: today's
  words. Other choice: “Close Display.” Cost: one label.
  Recommendation: “Close Display,” so the names agree.
  **Checkpoint A** (BVJ, 2026-11-28): yes, “Close Display” (3d8341dd).
- **Q109. /privacy's words for the new and changed settings** (DI-18;
  `src/pages/CLAUDE.md`, “The privacy page”). /privacy names every key
  the site keeps, so three lines changed, drafted for BVJ: the display
  settings add “justification”; `lit-desk-show` is “an older note that
  the Display menu's “Show the Notebook” was off. That switch is gone, so
  the note is removed the next time you read a chapter with Study on”;
  and `lit-desk-hide` is what was showing “while “Your marks” is off.”
  One sentence of BVJ's is now out of date and left as it is: “You can
  remove everything with the notebook page's “Delete in bulk” buttons,”
  which are on All settings now. Meanwhile: the three drafts; the
  sentence unchanged; the effective date unchanged. Other choice: none
  for the keys (a test holds /privacy to them). Recommendation: approve
  the three; reword the sentence to “with the “Delete in bulk” buttons on
  All settings”; call it not a material change, so the date stays.
  **Checkpoint A** (BVJ, 2026-11-28): yes to the three drafts and the
  reworded sentence (“with the ‘Delete in bulk’ buttons on All settings”),
  and not a material change, so the effective date stays (3d8341dd).
- **Q110. A pane hidden beside a place keeps its tabs** (SD-33, ST-24).
  The Notebook, a sheet, and a collection have “Panes 1 2.” Going to one
  hides the pane beside rather than emptying it, so going back to two
  returns its tabs. Meanwhile: kept, hidden (7ed9170a). Other choice:
  close them. Cost: none. Recommendation: keep, since “changing the count
  keeps everything.”
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q111. Where a new reader's green underline starts** (SD-37). A new
  reader's two panes are the LIT and, beside it, Notes, Footnotes, This
  verse, and Greek. The underline, where something new opens, starts on
  the pane beside, so the header's search opens next to the text, not over
  it. Meanwhile: beside. Other choice: on the LIT's pane, as today's
  active pane is. Cost: none. Recommendation: beside.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q112. Opening what is already open leaves the underline** (SD-30).
  Opening something open in another pane brings its tab forward there; the
  green underline stays where it was, and only a click on a tab moves it.
  Meanwhile: that. Other choice: the underline goes with every tab
  brought forward. Cost: none. Recommendation: as built, so opening from
  the sidebar doesn't move where the next thing opens.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q113. A saved layout's sheet and collection panes** (SD-63). Sheets
  and collections are places now, so a pane that held one isn't carried
  over, and the sheet opens as it first does. The preview's few readers
  lose only which sheet sat in a pane. Meanwhile: dropped. Other choice:
  start that sheet's place from the pane. Cost: a little code.
  Recommendation: drop.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q114. A Reading layout's hidden marks stay hidden** (RP-41, SD-63). A
  layout saved with the Reading layout on had turned its LIT pane's marks
  off for reading. It reopens with them still off in that tab, so no
  notes or highlights reappear unasked. Meanwhile: that. Other choice: the
  marks come back, since the Reading layout is gone. Cost: none.
  Recommendation: keep them off.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q115. One LIT tab per chapter when opening a passage** (SD-30).
  Opening a passage in a chapter a LIT tab already shows brings that tab
  forward at the verse; another chapter adds a tab, and so does choosing
  to open a second (to compare). Meanwhile: that. Other choice: one per
  passage, so Romans 8:1 and 8:28 are two tabs. Cost: none.
  Recommendation: per chapter.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q116. Widths are kept as shares of the room** (SD-36). Each pane count
  keeps its widths as fractions, so a dragged width keeps its share when
  the window changes; the pane beside a sheet keeps its pixels (320 at
  first). Meanwhile: that. Other choice: pixels, which drift as the window
  changes. Cost: none. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q117. Twenty sheets and twenty collections keep their panes** (ST-26).
  Each place keeps its own panes, and the saved layout keeps the 20
  sheets and the 20 collections opened most recently, so it can't grow
  without end; an older one opens as it first did. Meanwhile: 20 each.
  Other choice: another number. Cost: none. Recommendation: 20.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q118. What reading on ignores while the place is held** (Q107, WB).
  The scroll that holds the reader's line no longer counts as a scroll up,
  so a smaller size near a chapter's top loads nothing above. Only the
  “up” is ignored; the address, the chapter in view, and loading below
  still follow the scroll. Meanwhile: that (a095c300). Other choice:
  ignore that whole moment of scrolling. Cost: none. Recommendation: as
  built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q119. The column stays 48 while the Notebook is open** (BS-15). So
  that opening and minimizing the Notebook move no scripture, the column
  is 48 whenever it is open, minimized included, where BVJ's rule of
  2026-10-14 gave 52 while minimized. A page that opens with the Notebook
  closed still narrows once, 52 to 48, the first time it opens.
  Meanwhile: 48 while open. Other choice: 52 throughout, now that the
  Greek tab that needed the room has left the panel. Cost: a few rules.
  Recommendation: keep 48 until the 220, 660, and 320 columns are built
  (SZ-20), then measure again. Superseded in part two (2106840a): the column
  is the record's 660 whether the Notebook is open, minimized, or closed.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q120. What leaves the margin while the Notebook shows** (BS-15). Only
  the notes, which Notes lists: bookmarks and highlights stay on the text.
  Meanwhile: that. Other choice: every mark leaves. Cost: a line.
  Recommendation: as built, since a highlight is on the words themselves
  and a bookmark marks a place.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q121. This verse and a chapter read on into** (BS-20). This verse
  keeps to the page's own chapter, as Phase 4 left it, and that has a
  fault: on a chapter read on into, the margin's “N more notes” opens This
  verse at that verse number in the page's own chapter, the wrong verse
  (only while the Notebook is minimized or closed and six or more notes
  stack). Meanwhile: the fault stands until part two. Other choice: This
  verse keeps to the page's own chapter, and on a chapter read on into
  “N more notes” opens that chapter's page at the verse. Cost: part two's
  work either way. Recommendation: This verse follows the chapter in view,
  with BS-08 and RP-22, which fixes it. Built in part two (2106840a): Q148.
  Settled by Q148, which BVJ approved at Checkpoint A (2026-11-28).
- **Q122. /desk loses its backup reminder for now** (NX-07). The
  reminder's bar and the title's dot are gone everywhere, so /desk says
  nothing about backups until Study's sidebar has the foot line (Phase 9);
  /notebook's backup section stays. Meanwhile: that. Other choice: keep
  /desk's bar until then. Cost: a few lines back. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q123. Where a Greek result leads** (ST-61, ST-62). Every Greek result
  (the tray, /search, Study's Search pane, and Add to sheet) and every
  Greek word in This verse opens Study at the verse with the Greek pane at
  the word. An old `?greek=` link to a chapter lands on its verse, the
  parameter left unread. Meanwhile: that. Other choice: the chapter's page
  at the verse. Cost: none. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q124. The Notebook's title** (BS-30). “Notebook ▾” is the kit's plain
  button in the controls' face; the “Preview” badge stays until NX-24
  (Phase 9); the head's link to Study is gone, since the header's Study
  and the place line's “Study John 3” lead there. Meanwhile: that. Other
  choice: the title's word in Fraunces, as “Type” names panel titles and
  /desk's “Study Desk ▾” is set. Cost: a few lines. Recommendation:
  Fraunces for the word, the button and chevron the kit's, in part two.
  Built in part two (2106840a).
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q125. The title menu's words** (BS-30). “Whole notebook” stands for
  the record's “the whole notebook,” since “Notebook” alone reads as the
  panel; Feedback keeps the shared “Send feedback on the preview.”
  Meanwhile: that. Other choice: “Open the notebook page.” Cost: one
  label. Recommendation: keep, and make Feedback's “Send feedback” when the
  stage word goes (NX-24).
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q126. What Notes' count counts** (ST-69). “All 128 in the Notebook”
  counts everything the notebook lists but sheets, says “1 in the
  Notebook” for one, and hides while the notebook is empty. Meanwhile:
  that. Other choice: notes, highlights, and bookmarks only. Cost: none.
  Recommendation: as built, so the number matches the page it opens.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q127. The empty state's names** (NX-08, NX-13). “No notes on John 3
  yet. Select a verse number or any words, then choose Note, Highlight, or
  Bookmark.” uses the record's names, while the verse menu says “Add a
  note” and “Add bookmark” until CT-08 renames them in part two. “Show me
  how” is tinted, since “Take the tour” above it is the view's one filled
  button. Meanwhile: that. Recommendation: keep; part two makes the menu
  agree. It does (2106840a): “Note” and “Bookmark” (Q150).
  Settled by Q150, which BVJ approved at Checkpoint A (2026-11-28).
- **Q128. Where “Start here” stands** (NX-19, NX-20). Under the title, on
  every tab, until any step of the tour is seen or the reader chooses “I
  know my way around”; the reply to a first mark comes only while it
  stands. Meanwhile: that. Other choice: on Notes only. Cost: none.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q129. The foot line's “Back up…”** (NX-16, NB-34). It opens
  /notebook's backup section in the same tab, and shows only when the
  notebook holds something and the browser doesn't sync. The line reads
  the notebook again on a mark, on its settings, and when the window takes
  focus, not on each sheet or collection save, which can come every few
  hundred milliseconds. Meanwhile: that. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q130. Three tabs in a narrow panel** (BS-13). At 280px and the largest
  sizes the tabs can wrap to two rows. Meanwhile: they wrap. Other choice:
  a row that scrolls sideways. Cost: a few rules. Recommendation: keep,
  and check OpenDyslexic at Extra large at 1100 at Checkpoint A. Checked
  there: at 1100 OpenDyslexic takes two rows at every size, each tab
  whole on its line; the other faces, and all three at 1440, one row.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q131. Where the lines about keeping went** (BS-21, DI-17). Safari's
  seven-day line, “Ask this browser to keep it,” and the line to an
  account moved from the Settings tab to the backup section on /notebook
  and All settings. Meanwhile: there. Other choice: the foot line, which
  would need more than its one line. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q132. The tours' offers** (NX-18). The notebook tour's Greek step is a
  Footnotes step now, and the Read page's floating offer is gone; /desk's
  and the Sheets' offers stay until Phase 13. Meanwhile: that.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
  Done in Phase 13 (b71e93e1, b41f38f8): Study's floating window and the
  Sheets tour's offer are gone, so nothing offers a tour unasked.
- **Q133. Continue reading left Notes** (NX-12). Notes no longer starts
  with it; the passage picker's first row is the way back. /notebook's
  section and Home's card stay until Phases 9 and 7. Meanwhile: that.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q134. Three lines of /privacy name keys nothing writes now** (DI-17,
  NX-07): `lit-desk-home` (where the notebook is kept), `lit-desk-remind`
  (the reminder put off), and `lit-desk-note-font` (the notes' lettering).
  They are BVJ's words, so they stay, and the storage test lists the three
  as named until BVJ edits them; values a browser already holds are left.
  Meanwhile: that. Other choice: clear the old values when a page loads.
  Cost: a few lines. Recommendation: BVJ drops the three lines, then the
  test's list goes; not a material change, so the date stays.
  **Checkpoint A** (BVJ, 2026-11-28): yes. The three lines are gone and the
  storage test names none (3d8341dd); not a material change, so the date
  stays.
- **Q135. The sync's leftovers** (NX-15). The sync is outside this run, so
  its status line keeps today's words, and its stopped or waiting dot
  still names places that are gone (the minimized tab, the Notebook
  buttons, /desk's title, and the Settings tab: `notice-parts.js`,
  `desk-sync.css`), as do comments in `status-line.js`,
  `stopped-notice.js`, and the sync's doc; two sync tests fake a Settings
  tab. Meanwhile: untouched. Recommendation: a session on the sync after
  the run, with NX-15's words.
  **Checkpoint A** (BVJ, 2026-11-28): yes. A session on the sync after the
  run, with NX-15's words. The run reads that as moving AC-13, AC-17, and
  NX-15 to the session, so Phase 13 changes no sync code or notice.
- **Q136. A pinned footnote's link from 1100px** (WB-18, WB-21). The
  page's footnote list leaves the flow there, so a pinned footnote's link
  (a Notes row, or a change notice's “Show in the text”) opens the
  Footnotes tab at its note, marked and focused; under 1100px it goes to
  the page's list as before. Meanwhile: that. Recommendation: as built
  until part two's WB-21. Part two built WB-21 (2106840a): a footnote's “In the
  notes ↓” does the same.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”), with
  the link's words Q184 gave: “In the footnotes ↓.”
- **Q137. All settings has no row in the title menu** (BS-21). The
  record's table gives the Settings tab's link to All settings no home;
  the Display tray's foot reaches /settings for every reader. Meanwhile:
  no row. Other choice: an “All settings” row in the menu. Cost: one row.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).

- **Q138. What gives way between 1100 and 1200** (SZ-13, SZ-20). The
  record puts footnotes and notes in “the 320 margin, beside the line” from
  1100, but a 220 side, the 660 text, and a 320 margin need 1200. Phase 4
  let the margin give way first, so under about 1200 a footnote opened over
  the text for a reader without Study, and with Study's Notebook closed the
  notes drew as circles. Meanwhile: from an 1100px window the quiet side
  gives way and the margin keeps 320 (c2c0b48f). At 1100 the text runs 105 to
  765 and a footnote opens in the margin, 280 wide; from a 1200px page (a
  1215 window beside a scrollbar) the three are centered together as
  before. Under 1100 the text centers, as on a tablet, so it steps 107px
  left at 1100 (212 to 105). The breakpoint is the window as the media
  query reads it, scrollbar included, and the pre-paint script asks the same
  query (`matchMedia`), so the two can't disagree by a pixel. Other choice:
  the margin gives way, with footnotes over the text up to about 1200.
  Cost: none now. Recommendation: as built, since the record's table puts
  the margin at 1100.
  **Checkpoint A** (BVJ, 2026-11-28): “maybe this is still to come in
  phases 9-14, but the ‘notebook’ panel is supposed to go away and be
  replaced by a right-margin column. Isn’t that right? What you said is
  fine, as long as that’s going to transition.” Settled by BVJ’s message of
  2026-11-29, which makes the Read page three panes (“Decided at Checkpoint
  A” in `SITE-FEATHERBOA.md`). Still to come, after Phase 9c; the widths
  above stand until then.
- **Q139. Nothing animates leaving** (MO-03). The margin footnote and a
  note's circle popover slide 8 pixels and fade in at Settled, the popover
  fades in at Quick, and each goes at once on closing, since the shared
  panel (`lit-panel.js`) removes a panel at once. Meanwhile: no leave.
  Other choice: one leave step there for every floating panel. Cost: a
  small change shared by every panel. Recommendation: as built, since the
  record's motion names the opening.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q140. The verse number's target** (BS-01). A verse number is about 12
  pixels wide (24 with its invisible target), under the record's 36 for
  anything pressed; a target inside a line of text is excused by WCAG.
  Meanwhile: unchanged. The 24px target already reaches over the number's
  no-break space and about 1.5px into the verse's first letter, so a drag
  begun there starts in the number and selects nothing, as on the live
  site (0.8px there). Other choice: a larger invisible target, which
  covers more of the words beside it. Recommendation: keep, and look again
  with part three's touch work. Part three left it as it was (0c4c37ec):
  a finger's tap on the number opens the five, so it stays for a real
  phone (“What the build can't check”).
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q141. “In the notes ↓” on every footnote** (RP-16, WB-21). It shows on
  every margin footnote and popover: where the Notebook panel runs it opens
  the Footnotes tab at the note, elsewhere it goes to the chapter's list on
  the page, and on a phone part three's sheet will answer it. Meanwhile:
  that. Recommendation: as built. Done (0c4c37ec): under 1100px without
  Study it opens the Go deeper sheet, or a tablet's panel, at its note
  (Q174).
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”), with
  the link's words Q184 gave: “In the footnotes ↓.”
- **Q142. Study's help page, reworded** (BS-18, DI-23). Pin's paragraph
  drops the margin note's case; the footnotes paragraph says a letter opens
  its footnote “in the margin beside its line, or over the text where there
  is no margin”; the widths paragraph says “drag the text's left edge, and
  the edge between the text and the Notebook.” Meanwhile: those words.
  Recommendation: keep; Phase 13 reads all of help again.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q143. The lines' names** (DI-23, SZ-16). With the notes on the right,
  the two lines a reader drags are the text's left edge, “Resize the text,”
  and the edge between the text and the Notebook, “Resize the text and the
  Notebook”; the record still speaks of a line at “their notes' margin.”
  Meanwhile: those two names. Recommendation: keep.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q144. The notes' look** (RP-19, RP-20, RP-22). A note lies on
  `--color-own-tint`, sunshine at 20% by day and 12% at night (its
  faintest words 4.96:1 and 5.31:1), with a 3px sunshine bar, which is
  decoration (1.38:1 by day). “Your note · verse 5” is led by the marker's
  glyph, since notes have had no labels since E149, in the controls' face
  at 600 in the second ink. Edit shows on hover, on focus, or while open;
  notes stack 4px apart; a circle is 36px (44 on touch); the tour's example
  note looks the same, on the right. Meanwhile: that. Other choice: a
  colored dot for the marker, as RP-20's words have it. Recommendation: as
  built.
  **Checkpoint A** (BVJ, 2026-11-28): “The left margin does not display
  anything right now. I added a note, nothing there. I clicked a footnote
  marker, nothing there; it opened a window over the notebook panel. That’s
  only supposed to happen if there’s not room in the left margin.” Settled
  by the same message of 2026-11-29: the reader’s notes and bookmarks go to
  the left pane, and a footnote opens over it. Still to come, after Phase
  9c.
- **Q145. The column when the Notebook opens near 1100** (MO-08, BS-15).
  Part two left the column moving 124px when the Notebook opened at 1100,
  since it placed the column as the side-keeping rule did. Meanwhile: with
  Q138's margin it moves 16px from 1100 to a 1200px page, less above
  that, and nothing from about a 1247px window (c2c0b48f); minimizing and
  expanding move nothing. The 320 margin leaves the panel 264 pixels once
  the column's padding, the gap, and the window's edge are taken, under its
  least width, 280, hence the 16. Other choice: let the panel take 264
  there, which changes where it floats. Recommendation: as built.
  **Checkpoint A** (BVJ, 2026-11-28): The same answer as Q138’s (“as long
  as that’s going to transition”). The three panes replace the Notebook
  panel and this column’s opening, so what is built stays until they do.
  Still to come, after Phase 9c.
- **Q146. OpenDyslexic's column** (SZ-17, DI-24; Q101). The drag holds
  exactly 45 to 75 of the face's characters in every face, and 45
  OpenDyslexic characters are wider than 660 (705, 784, and 901 pixels at
  Medium, Large, and Extra large), so its column opens at its 45, wider
  than 660, and the Notebook floats over the text in narrower windows.
  Meanwhile: that. Other choice: hold it to 660 and let its line fall
  under 45 characters. Recommendation: as built.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built. BVJ also
  asks: “I’m starting to wonder if it would be better to disable ‘extra
  large’ when using OpenDyslexic. It already enlarges itself by design.
  Thoughts?” Open: Claude answers it separately (“Open” in
  `SITE-FEATHERBOA.md`).
  Answered at Checkpoint B: keep Extra large in OpenDyslexic, since a
  reader who picks both chose both. At Extra large, 45 of its characters
  are 901 pixels wide, so in a narrower window the Notebook floats over
  the line ends, and nothing breaks. Other choice: Extra large drawn
  unavailable in OpenDyslexic with its reason under it, as Justify is.
  **Checkpoint B** (BVJ, 2026-12-01): “I'm ok keeping it as long as we have a
  fix that doesn't involve characters floating out of bounds.” Built
  (2b0f8e92): Extra large stays, and where the Notebook finds no room beside a
  column wider than 660 pixels, the column gives way toward 660, never under
  it, so the panes hold from the same 1082-pixel page as in the default face
  and nothing lies over a line's end. At Extra large in a 1280-pixel window a
  line holds about 42 characters. Nothing is kept: a wider window brings the
  45 back.
- **Q147. The undo bar with the Notebook closed** (BS-15). The bar centered
  on the window, about 50 pixels off the text's center. Meanwhile: built
  in Checkpoint A's fixes (dce4228c): it centers on the text, the Notebook
  open, minimized, or closed. Other choice: the window's center. Cost:
  none now. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Settled by the build”).
- **Q148. This verse across chapters** (BS-08, BS-20, RP-22; Q121). Until
  the reader picks a verse, This verse follows the verse being read, into
  each chapter read on into; a picked verse stays, and Go deeper's “This
  chapter” counts as a pick. Its steps pass over drafts and chapters that
  failed to load and stop at the page's ends; Footnotes keeps another
  chapter's note until the chapter in view changes; revealing a pin there
  leaves the address alone. Meanwhile: that. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
  **Amended** (BVJ, 2026-12-07; STUDY-DESK-FIXES.md E269): as built, This
  verse moved only when the chapter in view changed; it now follows the
  verse being read once each scroll settles, under a lock the reader opens
  and closes, and Footnotes stays where it is, its own lock closed to
  begin with, moving to a letter's note while it shows.
- **Q149. Share… and the other flyouts** (BS-07). The record lists Share…
  with Share text…, Share image…, and Print…, which may mean a row whose
  three open under it in place. Share… is a flyout, as Add to sheet… and
  Add to collection… are, and stays one without Study, where it holds two.
  Meanwhile: flyouts. Other choice: Share's three opening in place under
  its row. Cost: a few lines. Recommendation: BVJ's call; as built until
  then.
  **Checkpoint A** (BVJ, 2026-11-28): “this is what it was already doing. I
  think it should act like ‘copy’ instead of like ‘Add to sheet…’ or ‘add
  to collection…’. So let’s have the menu be organized with Highlight,
  Note, and bookmark at the top, as they are shown in the preview. Then the
  next line is Copy and Share, both with their sub-options opening in line.
  Then the dividing line, and the other three items.” Built (c7d4aa90): the
  one list in `verse-actions.mjs` puts Highlight, Note, and Bookmark on a
  line each, then Copy and Share; pressing Share, like Copy, shares
  nothing, and its choices (Share text…, Share image…, and Study’s Print…)
  open beneath it; a hairline, then Add to sheet…, Add to collection…, and
  Show in Notebook. A finger with Study off keeps PH-20, since this was
  about the computer’s menu. The menu holds its 420px whatever its choices
  hold.
- **Q150. Note and Bookmark** (CT-08, BS-01). The record's two rows
  differ: BS-01 names the top row's “Note” and “Bookmark,” and CT-08
  renames “Add a note” to “Add note.” The menu says “Note” and
  “Bookmark,” with “Add bookmark” among Bookmark's choices for the kind a
  verse lacks; “Add note” appears nowhere. Meanwhile: that.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q151. The menu's smaller calls** (BS-02 to BS-05, BS-09). Highlight
  takes the last color the notebook holds, with no new setting; on a verse
  already highlighted it writes nothing and shows the choices. “Print…”
  has an ellipsis, since it opens a dialog. Without Study the top row is
  Copy alone. Copy's choices end with “Or copy one part”; “Copied” shows
  with a check and is spoken. Choices draw under the whole row; a panel
  above its verse grows upward (E179); both panels are 420 wide, since at
  380 the top row takes two lines. Meanwhile: that. Recommendation: as
  built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q152. An introduction keeps Phase 4's placement** (SZ-13, SZ-20).
  Nothing is drawn in an introduction's margin, so it keeps the rule by
  which the margin gives way first and then the column centers, as
  articles do (the glossary, which draws “Where it appears” in its margin,
  takes the chapter's rule: Q92). Meanwhile: that (c2c0b48f). Other
  choice: the chapter's rule, which moves an introduction's text up to
  20px at 1100 to 1119 and adds a 59px step at 1100. Recommendation: as
  built, until introductions use their margin; then move introductions
  and articles together.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q153. OpenDyslexic at Large and Extra large near 1100** (SZ-17, SZ-20;
  Q146). Their 45 characters (784 and 901 pixels) leave no room for the
  whole margin until about an 1173 and a 1290 window. Meanwhile: the
  column keeps 38px on its left (`KEEP_LEFT`, Study's room for its marks
  and a footnote's Pin), so the text starts 54px in and the margin takes
  what is left (c2c0b48f): a footnote opens over the text at Large up to about
  1132, and at Extra large up to about 1250. Other choices: the column at
  the window's edge (the text 16px in, which keeps Large's footnote in the
  margin from 1100 and Extra large's from about 1212, but cramps the text
  and leaves Study no room for its bookmark marks), or centered until the
  margin can hold a footnote, which CSS can't say simply. Recommendation:
  as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q154. The end notice prints in Chrome too** (OS-08). The credit
  line and the address print once at the end for a browser that can't
  draw page margins, and CSS can't tell which browsers can, so Chrome
  prints them in every page's foot and once more at the end. Meanwhile:
  always printed (4c6c2447). Other choice: hide the end notice where margin
  boxes work, which needs a test CSS doesn't have. Recommendation: as
  built; the license asks for the notice, and a second copy is harmless.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q155. A chapter's heading isn't printed** (OS-04, OS-06). The head
  names the passage on every page and the drop numeral opens the text, so
  the heading row is hidden on paper; an introduction keeps its title.
  Meanwhile: that. Other choice: a “John 1” title over the numeral.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q156. A long footnote breaks across columns and pages** (OS-11,
  OS-13). It runs on, whole, rather than being held together and leaving
  a gap (E178's rule). Meanwhile: that. Other choice: `break-inside:
  avoid` on each note, which leaves gaps as long as the note.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q157. Page 1's number** (OS-10). It is the first line of the centered
  foot, at the foot's size, over the address and the credit line.
  Meanwhile: that. Other choice: a box of its own, larger.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q158. The printed size, on a real printer** (OS-02). 12pt refit to
  Source Sans 3's letter height is 12.8pt (its small letters stand 0.484
  of the em, the proposal's face 0.516). Meanwhile: 12.8pt, until BVJ's
  answer below. Recommendation: BVJ prints John 1 from the preview and
  adjusts by eye.
  **Checkpoint A** (BVJ, 2026-11-28): “I think it’s just a tad bigger than
  it needs to be as the default. 12pt would probably be right.” Built
  (b56b437a): print sets the text at 12pt times the Display tray’s size,
  not the 12.8pt refit.
- **Q159. The head and foot with OpenDyslexic chosen** (OS-03, OS-05).
  The text prints in the reader's face, the numeral included; the head and
  foot stay in Fraunces and Source Sans 3. Meanwhile: that. Other choice:
  the head and foot follow the reader's face too. Recommendation: as
  built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q160. What the glossary's and an article's head say** (OS-05, OS-06).
  They have no passage. Meanwhile: the page's title alone across the head
  (“Glossary”; an article's title, which at its longest needs the head's
  whole width, so the translation's name is left out), over the same foot
  and page numbers as a chapter. Other choice: the translation's name at
  the center, as a chapter has, with a short title or none at the left.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q161. /apps at night sits on the site's night** (BP-11). Its
  stylesheet is the LSC site's, unchanged, and leaves the page's color to
  the site; main's night page was #1D1D1F, Featherboa's is #111411, so
  the page behind /apps' unbanded sections is darker, and its soft bands
  (#161617, its own) now sit a hair lighter than the page instead of a
  step darker. By day nothing changes. Meanwhile: the site's night, so
  the header, the page, and the footer are one surface. Other choice:
  pin /apps' night page to #1D1D1F in `pages/apps-legacy.css` (the site's
  own file), which keeps its bands' step but draws a seam at the header
  and the footer. Recommendation: as built; moving /apps to Featherboa's
  colors is BDR's and BVJ's later change on both sites.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
  Superseded the same day: /apps took the same overhaul as every page
  (af7be978; the ledger's AP rows), so its sections and soft bands lie on
  Featherboa's night as every page's do.
- **Q162. The first screen's two lines at two sizes** (FR-02, SZ-01). The
  record sets BVJ's claim and question in large, light Fraunces; both at
  the Headline size fill a 1440 by 900 window before the name. Meanwhile:
  the claim at the Headline size and the question at Title, so the name,
  the buttons, and John 1:1 to 5 share the first screen at 1440. On a
  phone neither line's longest word fits at those sizes (“communities.”
  and “authoritarianism,” are 5.8 and 7.6 of their em), so under about 380
  and 415px each follows its column's width, never broken, and the
  phone's first screen is the two lines, the name and the buttons next
  (BP-16). Other choice: both at the Headline size, with the name and the
  text under the first screen. Recommendation: as built.
  **Checkpoint A** (BVJ, 2026-11-28): yes, with more. “there should be a
  little something else to set it apart. Italics or indented or spaced
  further down, or something. You decide what to try and I’ll see if it
  works at the next checkpoint. Also, there definitely needs to be more
  space after it before the ‘Introducing…’ and John 1 band begins.” And:
  “the Ways to read the LIT card has become irrelevant.” Built (b56b437a)
  as Claude’s try, for BVJ to judge at Checkpoint B: the question sits
  further down and, from 820px, indented as a reply, with more room after
  it. It is not italic, since the record keeps Home’s one italic line the
  letter’s first (“The dares,” viii). “Ways to read” left Home, so its
  panels are two, three with Study. Not a decision until BVJ says it works.
  **Answered** (BVJ, 2026-12-01, of the fourth round of mockups, from BDR's
  E241 to E243): “I like number 1,” then “Yes, record it.” Built (96b1a463):
  the claim and the question in light Fraunces, the name in three parts, its
  middle one the largest thing on the page, and the buttons at the right from
  900 pixels (`SITE-FEATHERBOA.md`, “The front page”).
- **Q163. The “Conversation” note is open, whole, and scrolls** (FR-09,
  DA-08). It is John 1:1's footnote a, on “Conversation,” some 600 words.
  Meanwhile: drawn as the Read page opens a footnote in its margin (296
  wide, “Footnote a,” the whole note with its references linked, and “In
  the notes ↓” to /john-1/#fn-a), with no × since it never closes. Its
  words scroll inside it: beside the text it is as tall as the passage
  (about seven lines show at 1440), and under the text it shows about
  twelve. It stands beside only where the text keeps 45 characters a line
  beside it: from 1360px at Medium and Large, about 1390 at Extra large
  (1440 in Atkinson), and never in OpenDyslexic, whose 45 characters are
  wider than the passage ever is. Other choice: the note's first
  sentences and “Read the whole note,” which isn't the note as the Read
  page shows it. Recommendation: as built.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
  **Answered again** (BVJ, 2026-12-01, for BDR's E246, that the note stops
  abruptly): “Your pick for 163; that's the site's convention for things that
  scroll because they're cut off. Ensure that it's how things behave
  sitewide,” and “Fade alone.” Built (e2e1c128): what is cut off at the foot
  of a box that scrolls fades there, on every page (`src/styles/CLAUDE.md`,
  “What is cut off fades”). What has none is Q419 to Q421.
- **Q164. Home's John 1 is a picture of reading, not a Read page**
  (FR-09). Meanwhile: the Read page's own text component draws it, but
  none of the reader's tools load: no verse menu, footnote popover, or key
  term card, nothing recorded for Continue reading, and nothing of Study's
  (it takes Home for no chapter's page); a footnote letter goes to its
  note on /john-1/. Other choice: load the Read page's tools on Home,
  which makes Home a chapter for Continue reading and for Study's marks.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
  **Answered again** (BVJ, 2026-12-01, for BDR's E245): a letter shows its own
  note in the card where the card stands beside the text, with BVJ's caveat:
  “the first step if the screen needs to reflow to adjust to a narrower screen
  is to move the passage and the footnote together, so they're still side by
  side.” Built (57e22007).
- **Q165. Home's words that aren't the old page's** (FR-13, FP-24,
  NX-22). The panels and the questions keep the old page's words, and the
  Study panel takes /read's old Study Desk card's (“The whole New
  Testament in one scroll, with your notes and the Greek alongside when
  you want them.”). New: “Ways to read the LIT” keeps /read's lede only to
  “Read the LIT however suits you.” (its “two ways on the web, plus free
  apps” no longer fits beside the apps' own panel), and its two rows are
  “Read a chapter” (Chapter View's card's words, to /matthew-5/) and “Read
  a book” (“A chapter reads on into the next, so a whole book reads
  straight through.,” to /read/), Read View's card being gone; the Study
  panel's title is “Study” and its buttons “Open Study” and “Take the
  tour”; and two headings only a screen reader hears name the pairs
  (“Three words in the LIT”) and the panels (“Ways in”). Meanwhile: as
  written. Recommendation: BVJ words them at the review.
  **Checkpoint A** (BVJ, 2026-11-28): “Keep most. ‘Read a chapter’ is
  outdated. You can decide what to do with that, and I’ll edit it later if
  needed.” The run's call: one row, “Read a book,” whose line says what the
  two did (any chapter, with its footnotes, key terms, and linked
  references, reading on into the next, with nothing to set up)
  (ada80946). The rest stays.
  **Answered again** (BVJ, 2026-12-01, for BDR's E249 to E251): the three
  cards' titles are questions, the second “What if I'm *also* a Bible nerd?”
  (“yes”), Study stands before the podcast (“sure, make it so”), and the first
  question's link says “Read the Commitments” (“your pick”). Built (9ee73730).
- **Q166. The letter at the reading width, and the callout gone** (FR-10,
  BP-14). Meanwhile: the letter, every line as on `main`, is one column at
  the reading width in the Scripture size, “Hi there. I'm Brandon.” at the
  Heading size as on `main`, and its first line the page's one italic
  line at the Title size. The callout after it (“Turns out there's some
  really good stuff in there.” and “Read Now”) goes with the conversation
  it led into, since the record has the letter lead straight into the
  pairs and “Read John 1” is the page's one filled button. Other choice:
  keep the callout's line between the letter and the pairs.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
  **Answered again** (BVJ, 2026-12-01, for BDR's E247): the letter's last four
  lines are Fraunces 300 at 26 pixels, “Use your pick,” and its first line
  alone is the page's flourish: “it's one textual flourish, which is more than
  just italics.” A word pair on Home always stacks (E248, “yes”). Built
  (9ee73730).
- **Q167. The panels' grid** (FR-13, CO-08). Meanwhile: three across from
  820px and one column on a phone; with the Study preview two by two from
  820 and four across from 1100. “Ways to read” lies on the page's tint,
  the other three on their seasons' colors under white words. Other
  choice: four across from 820 with the preview, each about 170px wide.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q168. Fraunces's look** (OP-01, BP-13). Meanwhile: the specimen's
  starting settings, headings at softness 50 with the wonk on and
  numerals at softness 100 (`--fraunces-heading` and
  `--fraunces-numeral` in `tokens.css`, one line each). BVJ adjusts them
  on the preview; Fraunces's file is cut to what the site uses after
  that (Q7, Q8). Recommendation: look at Home's claim, a chapter's title,
  and the glossary's pairs, then say softer, sharper, or no wonk.
  **Checkpoint A** (BVJ, 2026-11-28): BVJ asked for “a mock up of
  variations side by side,” and then picked: “Home claim and question:
  Today / Chapter title and drop numeral: Today, except wonk off. / Drop
  numeral alone: Today, except wonk off. / Glossary pair: Today, except
  wonk off / Page title: today / Section heading: today, except wonk off.”
  Built (61d38d6e): the wonk is on for page titles and Home’s claim and
  question only (`--fraunces-title`), off for every other heading and the
  numerals. Home’s name line is a heading in size, so its ampersand changes
  shape: Q241.
- **Q169. The pages built, for BVJ's review** (BP-10). Meanwhile: every
  public page is drawn as the record has it (Home, the Read page, /read,
  /search, the glossary, articles and introductions, About and the pages
  like it, the forms, the podcast page, /apps' frame, the colophon,
  What's New, the license, Release Notes, the 404, and paper). Any BVJ
  wants redrawn becomes its own decision. Recommendation: look through
  them on the preview, at a computer and on a phone, by day and by night.
  **Checkpoint A** (BVJ, 2026-11-28): “The /read page should be what opens
  when someone clicks ‘read’ in the header. But it should look like the
  scripture page, including the places line and everything above it in
  every way, except that where the chapter would be displayed … along with
  whatever would be in the right and left margins on a scripture page, it’s
  the current books grid. The effect should be that picking a book and
  chapter should appear to just open it in the same location, even though
  the site is actually navigating. My paragraph explaining the project and
  its heading, and the logo can be retired. I’m not sure what to do with
  the ‘books’ link in the footer; maybe leave it, maybe rename it, maybe
  remove it.” Built (516d168a): the header's Read is a link to /read, which
  has a chapter's header and, from 700px, its place line naming the page
  (“Read / Books,” then Search and ‹ ›, drawn unavailable); under 700px the
  phone's row, named “Books,” over the bar. The passage picker at full size
  stands where the chapter would be, and a chapter picked is prefetched on
  intent, so it opens where the grid was. The emblem, the heading, and the
  lede are gone, the h1 kept for screen readers. The footer’s Books link is
  open (“Open” in `SITE-FEATHERBOA.md`; Q290), and what the build chose is
  Q287 to Q293. Without JavaScript Matthew's chapters had stopped showing
  on /read when the picker came in two steps (c777e98d); they show again.
  **Reversed in part** (BVJ, 2026-12-01): the header's Read, a link straight
  to /read by this entry's answer, opens a menu: “I'm thinking the Read in the
  header nav should have a menu that opens as well. It would have
  ‘Scripture’/‘LIT’/‘LIT Bible’ then Apps, then Release notes. The first one
  would take it to /read, like it does now.” Built (358d8b93); its choices are
  Q429.
- **Q170. “Copy” or “Copy text” on a phone** (PH-16, PH-17, BS-10). The
  record's phone list says “Copy text,” and PH-17 asks for one name per
  action everywhere, while the computer's menu and every list call the
  action that copies a verse's words “Copy.” Meanwhile: “Copy,” the
  computer's name (`labelOf` in `verse-actions.mjs`). Other choice: rename
  the action “Copy text” everywhere, the computer's menu too, which reads
  better beside “Copy link” in the phone's row. Cost: one word and its
  tests. Recommendation: BVJ's call; “Copy text” everywhere reads best.
  **Checkpoint A** (BVJ, 2026-11-28): “It should be ‘copy’ because it’s
  supposed to open the next options of Copy text, copy link, or copy with
  footnotes. Don’t have it auto copy on that first click. It should always
  open the three options.” Copy now copies nothing itself and opens its
  three choices everywhere, with a mouse or a finger, with Study on or off,
  and the flat five are gone (13e1a1b0). The record's phone list changes
  with it (`SITE-FEATHERBOA.md`, “Decided at Checkpoint A”). The close a
  beat after a copy now closes only its own panel, since the next verse's
  menu, opened within the beat, was closing too (f8b207f9).
- **Q171. The phone's five, laid out** (PH-16, PH-18). Four across with
  their icons need 384 pixels on a 390 phone, and the sheet holds about
  370. Meanwhile: two pairs in exact halves, Copy beside Copy link and
  Share text… beside Share image…, each icon before its word and a label
  free to take two lines (OpenDyslexic), then Copy with footnotes across
  the whole width, a word with no icon. The icons are Lucide's copy, link,
  share, and image (link and image new in `icons.mjs`). Other choice: four
  across, each icon over its word. Recommendation: as built.
  **Checkpoint A** (BVJ, 2026-11-28): “Copy with footnotes should come
  directly after the other copy buttons. Otherwise, it looks good.” As
  built: Copy opens its three choices together, Copy text, Copy link, and
  Copy with footnotes (Q170); c7d4aa90 kept PH-20’s phone list for a finger
  with Study off.
- **Q172. Where the five apply** (PH-16, PH-19, PH-20). Meanwhile:
  wherever a finger opens a verse's panel or the selection panel with
  Study off: a phone's sheet, a tablet's card, and a touchscreen laptop
  without the preview. A mouse keeps Copy and the Share… flyout. The
  shared panel's sheet now runs under 700px, the record's phone width (it
  was 640 and under). Other choice: by width alone, the five under 700
  whatever the pointer. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”), as
  Q170 changed it: the five are gone, and a finger's panel with Study off
  is Copy across the top, then Share text… and Share image… beneath it.
- **Q173. How a phone's verse and footnote sheets behave** (PH-21, MO-04,
  SZ-18). Meanwhile: neither is modal. The page dims behind them, but the
  dim takes no taps, so a tap on another verse extends the range and a tap
  elsewhere closes the sheet. Both phone bars are held shown while a sheet
  is open, and the sheet rises over the bottom bar. A sheet travels in at
  Large and goes at once as its dim fades, except a drag down, which
  finishes its travel; a sheet that replaces another doesn't travel again.
  A footnote's sheet is as tall as its note up to 55% of the screen, drags
  up to the screen less 48 pixels, and keeps its grip and heading still
  while its words scroll. Its word is marked in the selection's green (16%
  by day, 32% at night), on the phone's sheet only, and the page scrolls
  the word above the sheet when the sheet would cover it. Other choices: a
  dim that catches taps; the bars left where they were; the sheet seated
  on the bottom bar so its four stay usable; travel down on every close.
  Recommendation: as built.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q174. Go deeper's sheet and panel** (PH-23 to PH-25, WB-18, WB-21,
  WB-22). Meanwhile: under 1100px without Study, a chapter's Go deeper and
  footnote list leave the flow on the screen (paper keeps them, and they
  stay with JavaScript off or the verse numbers off). The heading's Go
  deeper, a link to a note, or a footnote's “In the notes ↓” opens one
  modal sheet, a panel over the right edge on a tablet: the chapter's
  name, ×, and two tabs, “Go deeper” and “Footnotes,” each note whole.
  Focus goes to the tab, or to the note asked for. On a phone the sheet is
  the screen less 48 pixels whichever tab shows; a tablet's panel is the
  margin's 320 at the reading scale, no wider than the window less 48,
  and doesn't drag. A tab with nothing says so (“Mark 16 has no
  footnotes.”). The page's own chapter, whose heading isn't drawn, gets a
  stand-in “Go deeper” at the column's start. A link in the sheet goes
  where it says, with no reference preview, which would open under the
  dialog. A tablet's single footnote keeps its popover. With Study's
  preview on in a narrow window nothing changes. The Footnotes tab is
  drawn by `footnote-item.js`, which Study's own Footnotes tab now shares.
  Other choices: a panel beside the text that isn't modal; a sheet as
  tall as its tab; previews drawn over the dialog. Recommendation: as
  built.
  **Checkpoint A** (BVJ, 2026-11-28): yes, “except that they should swap,
  with Footnotes tab left, then Go deeper to the right.” Built (c777e98d):
  the sheet and the panel put Footnotes first and Go deeper second.
- **Q175. The menu's and the picker's sheets have no grip** (PH-11,
  PH-21). Part three's sheets have a grip and drag; Phase 3's menu sheet
  and Phase 4's picker sheet have neither. Meanwhile: as they were. Other
  choice: the same grip and drag on both, so every sheet behaves as one
  family. Cost: small, since `bottom-sheet.js` has both. Recommendation:
  do it in Phase 13's pass over small screens.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”):
  Phase 13a's pass over small screens, with Q194. Done in Phase 13
  (7609899a): the menu sheet and the picker's phone sheet carry
  `.sheet-handle`, and a finger drags either closed by it or by the
  sheet's head (`dragSheet`).
- **Q176. The dim behind every sheet** (PH-11, MO-04; settles Q46).
  Meanwhile: `--color-scrim` in `tokens.css`, 40% black by day and night,
  under the menu's sheet, the picker's, and part three's. Other choice: a
  darker dim at night. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q177. How fast the phone's bars go** (MO-03). The record's Settled
  speed is 180ms. Meanwhile: the bars slide 8 pixels and fade, going at
  two thirds of it (120ms, `--dur-settled-out`) and coming back at 180; a
  faded bar takes no taps, so a tap there reaches the text, and focus
  inside one brings both back; with reduced motion they show and go at
  once. Other choice: 180 both ways. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q178. A verse's first word joined by dashes, on a 320 phone** (SZ-18).
  A verse number shares one unbreakable line with its verse's first word
  (`.vglue`, so a number never ends a line alone). Where that word is a
  run joined by dashes, as “Then—unexpectedly—there” (Matthew 8:24), the
  run can't break, and in a 320 window it runs past the screen: in
  OpenDyslexic at Medium, Large, and Extra large (Matthew 8:24 by 120,
  165, and 209 pixels; Matthew 3:17, 12:10, 17:3, and Luke 23:29; Matthew
  8:34 at Large and Extra large; 28:9 at Extra large), and in the default
  face and Atkinson at Extra large (Matthew 8:24, 12:10, and 3:17). It is
  so on the live site too. Letting the glue wrap was tried and undone: CSS
  breaks after the number's box even before a no-break space, so a number
  was left at a line's end (Mark 1:8). Meanwhile: unchanged. Other
  choices: (a) the number drawn inline on phones (it is a box so that a
  link to a verse scrolls it in with room above); (b) the number glued
  only to the run's first piece, up to its first dash, where a chapter's
  HTML is drawn (`chapter-html.ts`). Cost: (b) is a few lines there; the
  alignment's tools read the chapter files themselves
  (`scripts/lib/verse-text.mjs`), so nothing of theirs moves, and the
  notes' anchors (`desk-anchor-dom.mjs`), which read the drawn text, see
  the same letters, so their tests must stay green as they are.
  Recommendation: (b).
  **Checkpoint A** (BVJ, 2026-11-28): yes. A number is glued to its first
  word's first piece, up to and including the first dash, in eleven verses;
  the letters drawn, the notes' anchors, and the alignment are unchanged
  (71d46a0a).
- **Q179. A phone's sides under 360px, and words wider than any column**
  (SZ-18). Meanwhile: 24 at each side from 360 to 699px on the Read page,
  the glossary, and an article, and on every page laid out on `--gutter`
  at every phone width (626f38c7). Under 360 the Read page keeps 16 (4 in
  OpenDyslexic at Extra large, so Mark 1:10's “Straightaway,” with its
  number and footnote letter, 310 pixels, fits a 320 phone's column), and
  the glossary and an article keep 12. In OpenDyslexic at Extra large six
  words at the Scripture size are wider than the 312 a 360 phone leaves
  (“hardship/evil/harm,” 334 pixels; “praiseworthiness—,” 327; then
  “praiseworthiness?”,” “nondiscriminatory,” “conscientiousness,” and
  “disrespectfulness,” 318 to 324; a footnote letter adds about 16):
  from 360 they run into the right side's 24 and stay on the screen, and
  at 320 Romans 8:30's “praiseworthiness.” with its letter (320 pixels)
  moves the page 10 pixels sideways, as on the live site. Other choices:
  24 under 360 too, which puts more first words past a 320 screen; or
  such words broken inside a letter run there, which the fonts' rule
  (`src/styles/CLAUDE.md`, rule 4 of the reader font's list) keeps for
  runs that aren't words. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q180. The panels of text at the Margin size, and runs joined by
  slashes** (SZ-06, SZ-07, RP-27, PH-21). A footnote's popover, its margin
  note, and a phone's footnote sheet, with a key term's card and a
  reference preview, were 0.95rem on a 1.55 line, none of the ten sizes.
  The record's Margin is for “notes beside a line,” its Text for
  “footnotes at full length.” Meanwhile: those panels at the Margin size
  (16 on a 1.4 line, at the reader's size and spacing), a preview's verses
  with them (they were meant a step larger), and a chapter's list and the
  Go deeper sheet's Footnotes tab at the Text size (626f38c7). Other
  choice: a phone's sheet at the Text size, since it shows the note whole
  and alone. A run joined by slashes (“affliction/oppression/suffering/
  distress,” 1 Corinthians 7) has no break Chrome will take, so where it
  can't fit a line of a sheet or popover, the rule kept for raw web
  addresses (`overflow-wrap: anywhere` on `.lit-panel__body`) breaks it
  inside a word; four did in a 320 phone's sheet in OpenDyslexic at Extra
  large. Meanwhile: unchanged. Other choice: a break drawn after each
  slash between letters (`<wbr>`, which copying leaves out) where
  footnotes are drawn. Cost: a few lines and their tests.
  Recommendation: the Margin size as built, and the `<wbr>`.
  **Checkpoint A** (BVJ, 2026-11-28): yes. A slash between two letters in a
  footnote takes a break after it where `[slug].astro` draws the notes
  (`breakSlashRuns`, 71d46a0a); web addresses and links are left alone.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q181. The app's button has three names** (CT-04). Home's apps panel
  says “Get the apps,” the phone's banner “Get app,” both as on `main`,
  and the menu sheet, the footer, and the launch window “Get the app,” the
  record's own. Meanwhile: as they are. Other choice: “Get the app” on all
  three. Cost: two labels; the banner's button grows by a word beside
  “LIT Bible” and its line, so it is measured at 320 when it changes.
  Recommendation: “Get the app” on all three, if the banner keeps one
  line at 320.
  **Checkpoint A** (BVJ, 2026-11-28): yes, “as long as the banner still
  fits a 320 phone on one line.” Home's panel says “Get the app”
  (ada80946). The banner doesn't fit: at 320 its “LIT Bible” wraps, 1.8
  pixels short, so it keeps “Get app” (afe4ba53). **Open again, for
  Checkpoint B**: the banner's gaps at 8 in place of 12 make room for “Get
  the app”; or the banner keeps “Get app.”
  Put to BVJ at Checkpoint B. Recommendation: the gaps at 8, so the
  button has one name everywhere.
  **Checkpoint B** (BVJ, 2026-12-01): “leave it 12 and ‘Get app’.” As built:
  the banner keeps its gaps and “Get app.”
- **Q182. The front page's name in three links** (CT-01, CT-04, CT-05).
  The 404 says “Go to the home page,” and the two thank-you pages “Back to
  the homepage,” as on `main`; the header names its way there “Home”
  (PH-01). Meanwhile: as they are. Other choice: “Go to Home” on all
  three, the verb and then the page's name. Cost: three labels.
  Recommendation: “Go to Home.”
  **Checkpoint A** (BVJ, 2026-11-28): yes. “Go to Home” on the 404 and both
  thank-you pages (ada80946).
- **Q183. Links that read as phrases keep their articles** (CT-01, CT-05;
  extends Q165). The rule's examples are commands (“Add note,” “Copy
  verse,” “Print sheet”), and the record's own links keep their articles
  (“Get the app,” “Choose a passage,” “Take the tour”). As written it
  also reaches Home's “Read the glossary,” “Read a chapter,” “Read a
  book,” “Read the articles,” “More about Commitments,” “I'm just a
  person,” and “Listen now” (all `main`'s but the glossary's and the two
  ways to read, Q165); the podcast's “Read the passage” under each
  episode; and /about's contents buttons, “About the translator” and
  “About the LIT Bible.” Meanwhile: as they are, the rule held for
  commands: buttons, menu rows, tabs, and fields. Other choice: every one
  in the grammar (“Read glossary,” “Read articles,” “Read passage,” “Read
  Commitments”), which reads clipped where a link ends a paragraph, and
  “I'm just a person” answers its question's joke. Cost: ten labels.
  Recommendation: as built, the rule written down as the commands'.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”); its
  example “Read a chapter” has left Home (Q165).
- **Q184. “In the notes ↓” calls footnotes notes** (CT-15). The record's
  own label, at a margin footnote's foot and under Home's “Conversation”
  note, uses “notes” for the translation's footnotes, which its rule
  keeps for the reader's own. Meanwhile: the record's words. Other
  choice: “In the footnotes ↓.” Cost: one label and its tests (fourteen
  mention it). Recommendation: “In the footnotes ↓.”
  **Checkpoint A** (BVJ, 2026-11-28): yes. “In the footnotes ↓” under a
  margin footnote and Home's note (ada80946), and in the comments and docs
  that quote it (02fd44be).
- **Q185. Home's “Open Study”** (CT-09, ST-15; extends Q165). The record
  makes every way into Study the verb with its passage (“Study Romans
  8”), and the link “only ever opens a passage”; Home's Study panel has no
  passage of its own, so its button opens /desk as it is. Meanwhile:
  “Open Study.” Other choice: “Study John 1,” the passage Home's first
  screen shows, opening Study there. Cost: one link. Recommendation:
  “Study John 1.”
  **Checkpoint A** (BVJ, 2026-11-28): yes. “Study John 1,” opening Study at
  John 1 (ada80946).
- **Q186. The “Conversation” note's shadow** (SU-05, FR-09; extends
  Q163). Home draws the note as a margin footnote is drawn, with the float's
  shadow and its 10-pixel corner, but it never closes; the record's one
  shadow means “this floats over the page and will go away,” and the
  glossary's Back to top lost its shadow for that reason (ac755911).
  Meanwhile: as a margin footnote looks, since Home's John 1 is a picture
  of reading (Q164). Other choice: the float's surface and edge without
  the shadow. Cost: one rule. Recommendation: as built.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q187. The phone's picker sheet scrolls** (FP-08, PH-10). The record
  has the 27 books “fitting the panel with no scrolling,” and on a phone
  the picker “a sheet rising nearly to the top” holding the field,
  Continue reading, the books, the chapter grid, and the introduction. At
  390 by 844 those are 1,061 pixels in a 795-pixel sheet. Meanwhile: the
  sheet scrolls; on a computer the books and the grid stand side by side
  and nothing scrolls. Other choice: the chapter grid in place of the
  books once a book is chosen, so each fits. Cost: a second step on the
  phone. Recommendation: as built.
  **Checkpoint A** (BVJ, 2026-11-28): “It should not display the chapter
  numbers at first; they should replace the book names when a book is
  selected. Introduction should do the same. Release notes can be at the
  bottom at both stages.” Built (c777e98d): where the books and the
  chapters would stack (a phone’s sheet, /read on a phone, OpenDyslexic’s
  stacked panes) they come one step at a time. Every opening shows the
  books; a book chosen puts its chapters and its introduction in their
  place, with focus on them and “Books” to go back; Release Notes stays at
  the foot of both. A computer’s panel is unchanged.
- **Q188. An article page's own search box** (FP-31, HD-13; extends Q30).
  An article page keeps `main`'s “Search…” box (articles first) above
  its title, which the record's article doesn't draw; under Q30 the
  header's magnifier takes the reader to it. /articles's “Search
  articles…” filters the page's own list. Meanwhile: both as they are.
  Other choice: the article page without its box, its magnifier opening
  the header's strip as on /about. Cost: the box and its rules.
  Recommendation: remove the article page's box; keep the index's.
  **Checkpoint A** (BVJ, 2026-11-28): yes. The article page's box is gone
  (ada80946); /articles keeps its own.
- **Q189. The Greek tab shows no count until it opens** (SE-07). “Every
  tab shows its count”; the Greek's search downloads its index (5.8 MB)
  only when its tab is chosen, so its tab has no number until then.
  Meanwhile: that. Other choice: count the Greek with the other tabs,
  which downloads the index for every search with Study on. Cost: the
  download. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q190. The search tray keeps its two menus** (SE-06, SE-31). The
  header's tray has “All books” and a menu of kinds (“All results,”
  “Chapters about it,” and the rest), and its count line names verses
  last; /search has the row of tabs. The record asks the tray for
  /search's rows (the verse in the book face, the word bold and
  underlined, books in Bible order), which it has. Meanwhile: as Phase 6
  left it. Other choice: the tray with /search's tabs. Cost: the tray's
  room, which is a dropdown's. Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q191. An introduction's way back, and chapter 1's chevron** (WB-40,
  WB-41). The record ends an introduction with “Mark 1 →” and opens
  chapter 1 with “Introduction to Mark →.” Meanwhile: an introduction
  ends as a chapter does, “‹ Luke 24” back and “John 1 ›” on, and chapter
  1 begins “Introduction to John” with the chevron icon, since typed
  arrows stopped standing in for icons (CT-18). Other choice: the way on
  alone at an introduction's foot. Cost: one line of the template.
  Recommendation: as built.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q192. The header's menus and the picker close at once** (MO-06;
  extends Q139). Leaving takes two thirds of arriving, and the leaving
  speeds are tokens (`--dur-quick-out`, 80ms), but the header's menus, the
  picker's panel, and every floating panel go at once. Meanwhile: as
  Q139. Other choice: a leave for the header's menus and the picker,
  which close by a class and could fade. Cost: a few rules, and a menu
  kept in the page until it has faded. Recommendation: as Q139.
  Approved at Checkpoint A (BVJ, 2026-11-28; “Built as recommended”).
- **Q193. The poetry and chiasm indents** (SZ-12). A poetry quotation
  (`blockquote.hbq`) sits 9.6 pixels in, with 15.2 to its rule and 9.6
  and 14.4 above and below it; 1 Corinthians 11's chiasm, in a footnote,
  steps 20, 40, 60, and 80 pixels in. Neither is on the scale. Meanwhile:
  as they are. Other choice: the poetry 8 in and 16 to its rule, 8 above
  and 16 below; the chiasm 16, 32, 48, and 64, each a step and still even.
  Cost: two rules, and the poetry's verse numbers checked in Luke 1 and
  Romans 3. Recommendation: the steps.
  **Checkpoint A** (BVJ, 2026-11-28): yes. A poem sits 8 in, 16 to its
  rule, 8 above and 16 below; the chiasm steps 16, 32, 48, and 64, its
  lines 4 apart (were 2.4) with an 8 gap; a poem's numbers now end exactly
  at its rule, where they were 0.4 pixels short (71d46a0a).
- **Q194. The verse menu, a key term's card, a reference's preview, and
  a tooltip appear at once** (MO-02). Quick is for “menus, popovers,
  tooltips”: a fade and a 4-pixel rise toward the trigger, which the
  header's menus, the picker, and the footnote's popover now have
  (4ad94201). These four open with no movement. Meanwhile: that, since
  each is often replaced in place (a range grown, a color chosen, the
  next term), and a rise there flashes. Other choice: the rise on a first
  opening and none when one panel replaces another, as the phone's
  sheets do. Cost: a few lines in `lit-panel.js` and one rule.
  Recommendation: the rise, in Phase 13's pass.
  **Checkpoint A** (BVJ, 2026-11-28): yes, in Phase 13's pass over small
  screens (13a), with Q175. Done in Phase 13 (7609899a): a first opening
  is `.lit-panel--rise`, and `.lit-panel--above` turns the rise into a
  drop where the panel opens above; the tooltip the same; nothing moves
  when one panel takes another's place.
- **Q195. A floating panel's name at Label** (SZ-04, SZ-08). The record's
  Subhead is for “panel and pane titles.” Meanwhile: the Notebook
  panel's and Study's panes' titles at Subhead in Fraunces (Q124), and
  the small panels' names (the verse menu's “John 3:16,” “Footnote a,” a
  key term, a reference) at Label, since they name what the panel is
  about rather than title a place (ed02c887). Other choice: Subhead in
  Fraunces for those too, 21 pixels over a 14.5-pixel menu. Cost: one
  rule. Recommendation: as built.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q196. A book introduction set as an article** (GL-01, GL-24, SZ-06).
  An introduction's lines were the old page's (1.75 for its paragraphs,
  1.6 for its lists) and its sections' names the browser's 1.5em, where
  the record sets introductions and articles alike, in Text on its 1.5
  line with sections at Heading. Meanwhile: an article's tokens and
  spacing (2a713798), so an introduction's lines sit closer: 27 pixels
  apart in place of 32 at Medium. Other choice: the old lines.
  Recommendation: as built.
  **Checkpoint A** (BVJ, 2026-11-28): yes. Approved as built.
- **Q197. The following control** (SD-26, CT-12, KT-15). SD-26 puts “Pin
  to this passage” in More; CT-12 and KT-15 make “Follow reading” a switch
  in place of “Stay here,” the kit's one round control. The model keeps
  one state (`pin`). Meanwhile: the switch alone, a `kit-switch` line in
  More on a tab that follows (Notes, This verse, Footnotes, Greek), on by
  default; off keeps the tab at the passage it shows, which its passage
  bar names, and the row marks nothing. Other choice: both, two controls
  for one state; or the pin alone, which leaves KT-15's switch no home.
  Cost: one line. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  **Amended** (BVJ, 2026-12-07; STUDY-DESK-FIXES.md E269): the switch stays,
  and a following tab's passage field has the same state as a lock
  (Lucide's lock and lock-open, beside “Follow”), which, opened, makes the
  tab follow from the next move rather than at once.
- **Q198. Nothing marks the LIT tab the others follow** (SD-23, SD-34).
  With two LIT panes open, the old page flagged the followed one
  “Leading,” with a tooltip; the record keeps no flag, and tabs are plain
  words. Meanwhile: no mark. The others follow the LIT tab last moved in,
  by pointer, key, wheel, or focus (opening a tab doesn't count), and a
  following tab's bar names its passage. Other choice: a quiet mark, or
  words in the tab's accessible name. Cost: small. Recommendation: as
  built.
  **Checkpoint B** (BVJ, 2026-12-01): “It should just automatically follow
  whichever LIT tab you interacted with most recently. There needs to be a way
  to designate one as the primary.” The first sentence is as built, checked
  again in the code (`desk-page.js`): a press, a key, a wheel, or focus in a
  LIT tab makes it the one the others follow, and so does pressing its tab;
  opening one behind another doesn't count. **The second went back to BVJ**:
  it reads either as asking for a way to designate one (a thumbtack on a LIT
  tab, say) or, with “doesn't need” meant, as saying none is needed.
  Meanwhile: none.
  **Answered** (BVJ, 2026-12-02): “it should not just follow the tab last
  used. It needs a way for the user to designate a primary one. A thumbtack
  could work, but it's not exactly pinning, which is what the tack is used to
  indicate elsewhere on the site. What about another icon?” Built as “Primary”
  with the footprints, and BVJ was shown five icons for it in the real page
  (footprints, signpost, arrow, flag, star). Then: “What if the primary button
  says ‘Lead’ instead and uses the footprints? Let's try that.” **Built as a
  try (0766974b): BVJ judges it on the preview.** While a place holds two LIT
  tabs or more, each one's passage bar ends in “Lead.” Pressed, that tab is the
  one the others follow, whichever LIT tab is used; pressed again, or the tab
  closed, they follow the one used last, as before. The lead's tab carries the
  footprints, and a screen reader hears “, lead” after its name. Claude's
  calls: the footprints on that one tab, where tabs are otherwise plain words
  (SD-23); the icon alone in a bar under 17.5em (23 in OpenDyslexic), where the
  word has no room (CT-19); and the choice kept with Study's layout (`lead`),
  with no new key. What follows from it: Q449.
  **Answered again** (BVJ, 2026-12-02): “For the lead button, it should be that
  one is on by default when a second LIT pane is added (the one that was already
  there), and if a user presses it on the other, it switches, but if the user
  presses it on the one that's already on, it turns following off completely
  until they turn one on again.” Built (72bdc165): the LIT tab that was there
  first leads, with nothing kept for it; “Lead” on another switches to it; on
  the one that leads, every tab that would follow stays where it is and moves
  by its own passage. While following is off, a LIT tab alone shows “Lead,” so
  it can come back, and “Follow reading” in More is unavailable (“Turn on Lead
  first”). A tab the reader pinned stays pinned throughout. Claude's calls: a
  passage asked for elsewhere (a note, a search result, an address) takes the
  LIT tab that leads, even where the reader last used another; a second LIT tab
  opened any way leaves the first leading, even one behind it in the same pane;
  a moving bookmark and Continue reading still go by the LIT tab last used,
  whichever leads (E28, E153); and the tour's third step, whose words BVJ chose
  (2026-11-02), says “With two LIT tabs open, they follow the first, until you
  press ‘Lead’ on the other,” where it said they follow the one last moved in.
  **The look is open**: “I'm uncertain about the button itself (and the glyph
  in the corner). It just feels busy or crowded visually. But I don't know what
  the alternative would be.” Four were drawn in the real page, by day and by
  night: (a) as built; (b) the footprints alone at the end of the passage's box,
  green on the tab that leads and gray on the other, with no button, no word,
  and no mark on the tab; (c) the same with its word; (d) a “Lead” switch in the
  LIT tab's More, with small gray footprints after the leading tab's name.
  Recommendation: (b), one press and a state the eye can see, with the least
  added. It makes an icon stand alone, which CT-19 keeps to five, as the
  narrow bar's button already does. None is built until BVJ picks.
  **BVJ on Claude's calls** (2026-12-02), put as four: that the first leads even
  behind the second in its pane, “yes”; that a note or a search result moves the
  tab that leads, “Hmm... not sure which makes more sense”; that a moving
  bookmark and Continue reading go by the LIT tab last used, “yes”; and the
  tour's sentence, “how about just "the one marked 'lead'".” Built (403bb026):
  “With two LIT tabs open, they follow the one marked ‘Lead.’” It fits the looks
  that show the word, (a) and (c); with (b) or (d) it would say “marked with
  footprints.” **Which tab a note or a search result moves is open.** **(1)** As
  built: the one that leads. **(2)** The LIT tab last read in, as the record
  said (“The passage beside it”). Recommendation: (1). The Notebook tab lists the
  leading tab's chapter, so a note chosen there that moved the other would leave
  both on one chapter; and the tab that leads is marked, where nothing marks the
  one last read in. With following off, it is the one last read in.
  **Answered** (BVJ, 2026-12-02): “tab that leads.” As built.
  **The look, tried in the real page** (BVJ, the same day: “Q198, let's look at
  it together.”): a switcher outside the site's code, by day and by night, with
  (a), (b), (c), and a new one, (e): the icon after each LIT tab's name, green
  on the one that leads and gray on the other, pressed there. (b) and (c) gained
  one thing: where the tab that leads is behind another in its pane, its name
  carries the mark. (d) was left out. BVJ: “B, C, or E. Not sure which,” with
  nine of Lucide's icons to try: “arrow-down-to-dot / flag-triangle-right /
  square-star / square-chevrons-up / square-check / workflow / network / split,
  merge (one for having it follow, one for stopping it).” All were added. Then:
  “I've ruled out arrow-down-to-dot, square-star, workflow, and network. For
  square-check, it's non-leading counterpart should just be an empty square.”
  And then: “Ruled out square-chevron-up and merge/split. Add
  circle/circle-check-big,” “Take out footprints and checked-square. Add
  circle/circle-check,” “take out circle-check-big / add
  circle-dot/circle-dashed,” and “take out flags.” **Left: (b), (c), or (e),
  with circle-check and an empty circle, or circle-dot and a dashed circle**
  (the dot read as the tab that leads). (b) and (e) show an icon with no word, a
  seventh beside the sidebar's (CT-19, E257), and (e) puts it on a tab's name
  (SD-23); with either, the tour's “the one marked ‘Lead’” and the help page's
  “Tabs that follow, and the way back” are written again. Recommendation: (c)
  with circle-check. A check reads as on or off at once, where the dot is small;
  the ring stays and only the check comes and goes, where the dashes add marks
  of their own; its word says what is on, which neither icon says alone; and no
  rule changes.
  **Answered** (BVJ, 2026-12-02): “C, circle-check.” Built (86f03876), in place
  of the button and the footprints: a circle and “Lead” inside the end of the
  passage field, green with a check on the tab that leads, and gray with an
  empty circle on another. A tab's name carries the circle only while that tab
  leads from behind another in its pane; a screen reader hears “, lead” on the
  tab that leads wherever it stands, as before. How the tabs follow is
  unchanged. The kit gains a toggle at the end of a field
  (`.kit-btn--in-field`). Claude's calls: the word is heavier while it is on,
  as every kit control that is on; it shades lightly when pointed at; its
  circle is drawn with the site's icon line, a little thinner than in the
  switcher; the circle stands alone in a pane too narrow for the word, as the
  footprints did; and the help page's paragraph, “Tabs that follow, and the way
  back,” is written again. The tour's sentence stays. The bar is no longer
  taller with “Lead” than without it, so the words below it don't move.
- **Q199. The LIT tab keeps its passage bar under the row** (SD-22,
  SD-39). Meanwhile: only ‹ › moved into the row; the field, “Show ▾,”
  “Open on its page,” and the way back stay on a bar under it, and
  following tabs keep their bars. Other choice: move them now, the field
  to 9c's picker and the rest into More. Cost: they would move twice,
  since SD-39 redraws the LIT tab. Recommendation: leave them until SD-39
  (9b2).
  Built (e8b548d2): 9b2 moved nothing. Q216 says where each part goes.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q200. A saved count wider than the window** (SD-15, SD-17, SD-33).
  Meanwhile: the page draws the largest count that fits and keeps the
  saved one; the tabs of panes not drawn go at the end of the last drawn
  pane. The drawn count is pressed, pressing it saves it, and a wider
  window brings the saved count back. Other choice: keep those tabs out of
  view. Cost: none. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q201. A tab brought forward over the one that asked** (SD-24, SD-30).
  A new reader's second pane holds This verse and Greek, and “/” opens
  Search there too, so a word in This verse's Greek, or a Greek search
  result, brings the Greek tab forward over the tab that asked, and the
  next result is a click on Search away. The old page kept a Search pane
  in view. Meanwhile: as SD-30 says. Other choice: where the two share a
  pane, choose the word in the Greek tab without bringing it forward; the
  LIT tab still moves to the verse. Cost: one condition. Recommendation:
  as built for This verse; the other choice for a Greek result, since a
  reader works down a list of results, built with SD-42 (9b2).
  Built (e8b548d2): the other choice for a Greek result. It chooses its
  word in the Greek tab without bringing it forward where the two share a
  pane; the LIT tab still moves to the verse. With no Greek tab open, Q222.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q202. This verse's Greek word with no Greek tab at its chapter**
  (SD-30, SD-34). Before, a notice asked the reader to open a Greek pane.
  Meanwhile: a Greek tab opens in the working pane at the word, following,
  or pinned to the verse when the word's chapter isn't the followed one.
  Other choice: the notice. Cost: none. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q203. Sheets and collections until 9d** (ST-65). Meanwhile: “New
  sheet…” opens /sheets/?new, and “New collection…” /collections/ (which
  has no `?new`); /desk/?sheet= and ?collection= forward to /sheets/?id=
  and /collections/?id=, and ?sheet-tour to /sheets/?sheet-tour; a Search
  tab's new sheet says “Sheets open on their own page.” with “Open the
  sheet”; “Add to sheet…” already linked to the sheet's page; and “Open
  the collection” opens the Collections page. Other choice: hide those
  items until 9d. Cost: none. Recommendation: as built. Phase 9d
  (2b60bc6b): `?sheet=` and `?collection=` are places now, a Search tab's
  new sheet opens as its place, and “Open the collection” opens the
  collection's place; New sheet… and New collection… still open their
  pages in a new tab (Q313), and `?sheet-tour` still forwards.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q204. The tours' cards about split panes** (SD-58 to SD-62).
  Meanwhile: Study's tour drops its cards for “Stay here,” Add pane, the
  New sheet chooser in a pane, and the Layout window; its Sheets and
  Collections cards point at the command row's links; the kept cards'
  words were made true, and no `since` moved. The Sheets tour no longer
  runs on /desk. Other choice: new cards now. Recommendation: as built;
  Phase 13 rewrites the tours. Done in Phase 13 (b71e93e1, b41f38f8):
  Study's tour in two parts, “What's in Study” and “Study's commands,” its
  cards naming Study, and the Sheets tour in Study's list place.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q205. The lines' words** (SD-35, CT-13, ST-08). The old steps named
  panes by kind (“Make the LIT wider”), and the reset said “Make the
  columns the same width.” Meanwhile: “Resize left and middle panes,” its
  menu “Pane widths,” the steps “Widen left pane” and “Widen middle pane,”
  and “Reset widths.” Other choice: the old words with “pane.” Cost: none.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q206. A tab keeps room for its hidden ×** (SD-25, SD-27). Meanwhile:
  the row never shifts under the pointer; with three panes at 1440, the
  middle pane folds two of its four tabs into “2 more.” Other choice: the
  × takes room only while shown, so more tabs fit, but the row reflows on
  hover. Cost: one rule. Recommendation: as built.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q207. “3” dims below about 898 pixels, not at 900** (SD-16, SD-17).
  Three 280-pixel panes and their two 6-pixel lines need 852, and a
  900-pixel window leaves them 853, so “3” is still offered at 900, where
  the brief expected it dimmed; the dimming was checked at 880. Meanwhile:
  the model's arithmetic. Other choice: a larger minimum. Recommendation:
  as built; 9c's sidebar takes its width from the panes.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q208. An empty working pane shows no green** (SD-24, SD-29). When the
  reader closes the working pane's last tab, new things still open there,
  but no underline shows it. Meanwhile: “This pane is empty.” and the
  list. Other choice: a green mark on the empty working pane. Cost: one
  rule. Recommendation: as built.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q209. The ink underline is the kit's** (SD-23, SD-24). Meanwhile:
  `.kit-tabs--away` in kit.css. Other choice: a rule in desk-panes.css.
  Recommendation: as built, since the kit owns how its tabs look.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q210. The tab row at the kit's sizes** (SD-22, E109). The old pane
  header took the pane's size, which the Display tray scales
  (`--desk-ui`). Meanwhile: the row, its menus, and the count stay at the
  kit's sizes, and a tab's body still scales. Other choice: scale the row.
  Cost: one rule. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q211. A Search tab's question over a reload** (SD-20, SD-38). The
  model saves only what `checkTab` lists, and today's Search “keeps
  nothing of a search.” Meanwhile: a hidden tab keeps its body while the
  page is open, but a reload opens Search tabs empty. Other choice: add
  `query` to `checkTab` and run it again on load. Cost: a line and its
  test, and a hook in search-pane.js. Recommendation: the other choice,
  built with SD-42 (9b2).
  Built (e8b548d2): the other choice. A Search tab keeps its question and
  its chosen tab over a reload and runs the search again; Q226 caps the
  question.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q212. CT-12's “Stop following”** (CT-12). The phrase is the moving
  bookmark's link (`src/scripts/desk/CLAUDE.md`, “"Stop following" and
  "Start following" are one quiet link”; BVJ, 2026-11-04; E44), not a
  tab's control; the old panes said only “Stay
  here.” Meanwhile: the link unchanged. Other choice: a switch on the
  bookmark too. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q213. /privacy's line for `lit-desk-layout`** (SD-58 to SD-63). The
  line still describes the old panes: “how you arranged the panes on the
  Study Desk page, your default arrangement, the passages its panes show,
  which sheet each sheet pane shows, and what each LIT pane’s ‘Show’ has
  turned off.” The key is the same and stays on the device; since 9b it
  holds no default arrangement and no sheet panes, but each pane's tabs,
  the count, the widths, and which tabs follow. /privacy's words are
  BVJ's. Meanwhile: the line as it is. Other choice: “how you’ve laid out
  Study’s panes (how many it shows, the tabs in each and their widths, the
  passages they show, and which stay at a passage rather than follow your
  reading) and what each LIT tab’s ‘Show’ has turned off” (from 9b's
  draft). Cost: one line, and an LSC issue at merge; not material (the
  same key and the same kind of setting, never sent), so the effective
  date stays. Recommendation: the new words, changed with Q88's line in
  9e if BVJ approves them by then, else at Checkpoint B.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” Built with Q227's line
  (1e9928de); the effective date stays, and the LSC issue is filed at the
  merge.
- **Q214. How far a LIT tab reads on** (SD-39). The old tab scrolled the
  whole New Testament; the Read page reads one book. Meanwhile: one book,
  as the Read page does; a passage in another book starts the tab again
  there, and the book's end carries its way on. Other choice: run on
  across books. Recommendation: one book.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  **Reversed** (BVJ, 2026-12-01): “What happened to LIT pane being continuous
  scroll of the whole NT?” The recommendation narrowed the tab to one book
  without saying that it reversed BVJ's decision of 2026-10-18; told so, BVJ
  answered “yes” to having it back. Built (380cc173): the tab reads on through
  the whole New Testament, as the old pane did, and past 40 chapters stops
  drawing the far ones. The Read page reads on through its own book, as
  before. What follows from it: Q424.
- **Q215. What a LIT tab keeps for itself** (SD-39, E108). Meanwhile: the
  face, size, line spacing, and Justify come from the Display tray (/desk's
  tray has no View group), and each tab keeps its own marks (numbers,
  footnote letters, key terms, and highlights, E108's "Show ▾"). Other
  choice: one set of marks, the tray's, for every tab. Recommendation:
  keep E108, which was BVJ's call.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q216. Where the LIT tab's bar goes** (Q199, SD-22, SD-39). Meanwhile:
  9b2 moved nothing; the bar keeps the field, the way back ("← John
  3:16"), "Show ▾," and "Open on its page." Proposal: Show's four switches
  go into the tab's More as a group and "Open on its page" as a row; the
  field and the way back go to a header picker once one can send the LIT
  tab, and stay until then. Other choice: keep the bar. Recommendation:
  the proposal; Phase 9c moves the two into More.
  At Checkpoint B: Show's switches and “Open on its page” are in the
  tab's More (SD-11); the field and the way back still stand under the
  row, which the audit found against the record's “The row is the pane's
  only bar” (1794–1797; list 1, item 5). No header picker sends the LIT
  tab yet, so the recommendation waits for one.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q217. The reader's notes in a LIT tab's margin** (3g, E28). The tab now
  has the Read page's margin. Meanwhile: no notes there; the Notes tab
  follows instead (E28). Other choice: draw them, as on the Read page.
  Recommendation: keep E28 unless BVJ wants the margin used; ask at
  Checkpoint B.
  Asked at Checkpoint B, where the audit found the same (list 1, item 2):
  choosing a note in the Notebook moves the LIT tab beside it to the verse
  (NB-13), and nothing is drawn beside the text, where the record says
  “with the note in the margin” (1947–1948).
  **Checkpoint B** (BVJ, 2026-12-01): “keep as is.” As built: nothing is drawn
  beside the text in a LIT tab. The record's “with the note in the margin” is
  amended to say so.
- **Q218. A LIT tab's chapter headings** (SD-39). Meanwhile: plain, as the
  Read page's are; "Open on its page" opens the chapter. Other choice: the
  old new-tab links. Recommendation: plain.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q219. "Read their Greek" in a LIT tab** (WB-32). Meanwhile: a run of
  drafts' link opens the Greek tab beside the LIT tab at the run's first
  chapter and says so ("Greek shows Luke 23."). Other choice: the Read
  page's link to Study. Recommendation: beside.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q220. The LIT tab's column** (SD-39, SZ-13). Meanwhile: the Read page's
  660px, held to 45 to 75 characters, in three columns of 220, 660, and
  320; a footnote floats in the margin where the tab is about 960px wide,
  and opens as the popover where it is narrower (two panes at 1440). Other
  choice: the old 52-character measure with no margin. Recommendation: as
  built.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q221. How the Read page's reading-on styles reach Study** (SD-39).
  Meanwhile: `reading-page.css` is added once on /desk
  (`style[data-reading-page]`). Other choice: copy its rules into
  `desk.css`. Recommendation: as built, one source.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q222. A Greek result with no Greek tab open** (Q201, SD-42). Meanwhile:
  a Greek tab opens right after the Search tab and behind it, so the list
  stays in view; the LIT tab moves beside to the verse, and the Greek tab
  draws the word when shown. Other choice: open it forward in the pane
  beside. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q223. How far "beside" reaches** (SD-30, SD-42). Meanwhile: Search's
  rows, "In the footnotes ↓," and a draft's "Read their Greek" show what
  they ask for beside the asker; Notes' rows, This verse, and a footnote's
  references still move the LIT tab the others follow. Other choice: every
  asker. Recommendation: Notes' rows too, in Phase 9d. Phase 9d kept the
  meanwhile, the question being open: in the Notebook place a row moves
  the LIT tab beside it, the place's only one; in Scripture, Notes' rows
  still move the one the others follow. Taken, it is a small change
  (`goToRecord` passing its tab as `beside`), in Phase 10.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  Built (c4736b9f): a reference pressed in Scripture's Notes tab moves
  the LIT tab the others follow to the verse and shows it beside the list
  (`goToRecord` passing its tab as `beside`): in its own pane when the two
  are apart, in the pane beside when they share one, and with one pane in
  a second opened where two fit. This verse and a footnote's references
  are unchanged.
- **Q224. The Greek tab's searches open beside it** (GK-19). Meanwhile:
  only the model's half is built (`openThing`'s `after`, and `after` in
  `lit:desk-search`). Other choice: route the Greek tab's four searches
  now. Recommendation: Phase 12, as planned.
  Built in Phase 12 (6f690440): the word card's four searches each open a
  Search tab right after the Greek tab.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q225. Where focus goes when Study is sent a search** (SD-40).
  Meanwhile: the Search tab's field, always. Other choice: the first row.
  Recommendation: the field, as /search does.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q226. How much of a question a Search tab keeps** (Q211). Meanwhile: up
  to 1,000 characters. Other choice: no cap, or a smaller one.
  Recommendation: 1,000.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q227. /privacy's `lit-desk-layout` line, again** (Q213, Q211). Since
  9b2 the key also holds each Search tab's last question and its tab, so
  Q213's draft needs a clause for it. Meanwhile: the line as it is (the
  words are BVJ's). Draft: “how you’ve laid out Study’s panes (how many it
  shows, the tabs in each and their widths, the passages they show, and
  which stay at a passage rather than follow your reading), what each LIT
  tab’s ‘Show’ has turned off, and the words each Search tab last searched
  for, with the tab of results it showed.” No key is added, so the storage
  keys' test needs nothing. Recommendation: these words, with Q213's, in
  9e if BVJ approves them by then.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” Built with Q213's line
  (1e9928de).
- **Q228. The Sheets doc's "Search pane"** (`src/scripts/desk/sheets/CLAUDE.md`).
  It still names the old pane and its strips. Meanwhile: left.
  Recommendation: fix in Phase 9d. Done with 9d's record: rule 18
  describes the Search tab's Select and its foot bar.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q229. Select in the Search tab** (SE-31). `search-sheet.js` serves one
  page, on fixed ids. Meanwhile: the tab has its own Select and foot bar.
  Other choice: make `search-sheet.js` take a root. Recommendation: that,
  when a third surface needs it.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q230. The old "open its page" link beside a passage row** (SE-31).
  Meanwhile: dropped; a row is a real link, so a modified click opens its
  page. Recommendation: dropped.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q231. E115's link to /search from Study's Search** (E115). Meanwhile:
  gone, since the tab now shows what /search shows. Other choice: a "See
  it on /search" link. Recommendation: gone.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q232. "Build a search…" looks different in two places** (GK-37). The
  tab draws it as an inline link (`kit-inline`), /search as a plain button
  (`kit-btn--plain`). Recommendation: /search's matches the tab's.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q233. Paging and Sort in the Search tab** (SE-31). Meanwhile: 20 rows,
  then "Show 20 more"; Sort shows on Scripture only. Other choice: /search's
  numbered pages. Recommendation: as built, since a pane has no room for
  the pages.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q234. "Build a search…" after a Greek search fails** (GK-44). The old
  pane opened the builder filtered to the error. Meanwhile: unfiltered.
  Other choice: pass the filter (`openBuilder(filter)` exists).
  Recommendation: pass it, a small later fix.
  Built at Checkpoint B (a3a492dd): the tab keeps a failed search's
  filter, so the builder opens at the command its message names, as
  /search's link does.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q235. A search sent from outside resets the chosen tab** (SD-40).
  Meanwhile: unless the sender names a tab, as /search does.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q236. A typed "Matthew intro" reads "Go to Matthew"** (E123, Q56). The
  label is the shared `search-rows.mjs`'s, which /search, the search box,
  and Study all draw; the old Study pane said "Go to Matthew
  introduction." Recommendation: "Go to Matthew introduction" in
  `search-rows.mjs`, for all three at once, as Q56's answer has it.
  Built at Checkpoint B (a3a492dd).
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q237. The new-tab mark on the Search tab's article and introduction
  rows** (Q6, E71). The kit's rule draws its mark after a link, which put it
  on a line of its own under an introduction's excerpt. Meanwhile: Study's
  own mark (E71) and "(opens in a new tab)" sit on the title's line, before
  the excerpt, and the kit's rule leaves Study's mark alone. Other choice:
  give the kit a way to mark a row's title. Recommendation: as built until
  the kit has one.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q238. The LIT tab's links that answer in place** (SD-39). They had
  `target="_blank"`, so they would draw the new-tab mark though a plain
  press stays in Study. Meanwhile: no target; a modified click still opens
  the page, as `footnote-links.js` does for references. Other choice: keep
  the target and exclude them in `kit.css`. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q239. The Greek word search said its count twice** (SE-31), in the
  status line and over the rows. Meanwhile: the status line alone ("143
  times in the New Testament"). Other choice: /search's words, "143 Greek
  occurrences of πίστις," with the word set as Greek, which needs the
  status line to take more than plain text. Recommendation: /search's
  words.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  Built (dbe59e6b): the status line says “143 Greek occurrences of
  πίστις,” the word set as Greek there and in the live region that reads
  it out (`say(text, parts)`), with the Notebook's count after a bullet as
  before. “, in this form” went with the old words, since /search has
  never said it (its “Exact form only” box does).
- **Q240. The Search tab's tabs wrap in a narrow pane** (SE-31). At 1163
  with two panes, "Greek" sits alone on a second row under "Scripture";
  /search's tabs scroll sideways on a phone. Meanwhile: they wrap.
  Other choice: scroll sideways, as on a phone. Recommendation: as built
  until Phase 13's small screens look again. Looked at again in Phase 13
  (ce605602): Study stays on computers, so a narrow pane is one of a
  computer's two or three, and the tabs still wrap there.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q241. Home's name line and Fraunces's wonk** (Q168). “Introducing the
  Liberation & Inclusion Translation” is Home's h1 but a heading in size
  and weight, so it took the headings' setting (wonk off), and its
  ampersand changes shape. Meanwhile: the headings' setting. Other choice:
  the titles' (wonk on), as Home's claim and question have it.
  Recommendation: as built; BVJ looks at Checkpoint B.
  **Checkpoint B** (BVJ, 2026-12-01): “I'd like to see a mockup with and
  without wonk, based on what it's like after all the updates we have already
  made to that page.” Boards of the built page sent, by day and by night and
  on a phone. **Answered** (BVJ, 2026-12-02): “I like the wonk for Q241.”
  Built (2f263ac7): all three parts of the name have it, so its “&” curls as
  the claim's does. The curled one is wider, so the large part steps down 1.6%
  (80 pixels at 1440, from 81) and keeps its lines.
- **Q242. The longest word in Home's question on a 320px phone** (Q162).
  “authoritarianism,” fills 98.5% of the column in the default face (it
  did before Q162; the stylesheet's comment says 97%). Meanwhile: as it
  is. Other choice: ease the question's size on the narrowest phones.
  Recommendation: as it is; it fits.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q243. /license without its slash in the dev server** (BP-04). On
  Windows, `astro dev` answers /license with the repository's own
  `LICENSE` file (the file system ignores case), which Vite fails to read
  as a module: a 500. /license/ works there, and the built site serves
  both addresses. Meanwhile: nothing, since only the dev server on Windows
  does it. Recommendation: nothing to change.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q244. The draft's Greek link on Study** (Q86, WB-32). A run of drafts'
  “Read its Greek” needs a word to open the Greek tab at. Meanwhile: the
  run's first chapter at its first word (`&greek=1.1`). Other choice: a
  Greek tab with no word chosen, which needs a change to the model.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q245. /study/help's place** (HD-19). The help page marks Study in the
  header and draws no line under it (`STUDY_PAGES`). Other choice: a
  “Study / Help” line. Recommendation: no line until Phase 9e rewrites the
  page. **Phase 9e kept it so** (44096928): none of Study's pages draws
  the line, the header marks Study, and the h1 names the page.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q246. The passage picker on /study** (FP). The header's Read row and G
  open it there, and a chapter chosen goes to the Read page. Other choice:
  no picker on /study until it can move the LIT tab. Recommendation: keep
  it, and let 9d or Phase 10 decide whether it moves the LIT tab. Phase
  9d left it as it is; Phase 10 decides.
  Kept at Checkpoint B: Phase 10 left it as it was, so a chapter chosen
  there still goes to the Read page.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q247. Justify in Study's Aa** (SD-12). The tray shows Justify on
  Study's page by the page's place (`studyPage`). Other choice: a prop
  from study.astro. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q248. Study's heading** (ST-07). An sr-only h1, “Study,” with the line
  as words beside it, as on every page. Other choice: a visible h1 in the
  line. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q249. The title row's hairline** (SD-68). Drawn inside its 36px, so
  the header and the row are 116px, as the header and the command row
  were. Other choice: a border outside it (117px). Recommendation: as
  built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q250. One box for the sidebar and the panes**. One sticky box holds
  both, and `fitHeight` sizes it. Other choice: a sidebar sticky on its
  own. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q251. Where the sidebar's rows open** (ST-14, ST-18). Notebook,
  Sheets, Collections, Trash, the recent items, and “All…” open today's
  pages in this tab, as the header's Study rows do; New… and Help's lines
  open a new tab. That departs from E176's “every way off Study opens
  beside it.” Other choice: new tabs for the rows too. Recommendation: this
  tab, since 9d makes them places of this page. Phase 9d (2b60bc6b): the
  places open here; “All sheets” and “All collections” open their pages
  in this tab until Phase 11.
  Phase 11d (f8017c62): “All sheets” and “All collections” open their
  lists as places of this page too.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q252. “Start here” in Help** (NX-19). Always there, named “Start here:
  take the tour,” and the offer's “Remind me later” asks again another
  day. Other choice: only until the tour is taken. Recommendation: always.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q253. A count of zero** (SD-44). The sidebar shows nothing for none.
  Other choice: “0.” Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q254. The sidebar's landmark name**. “Sidebar.” Other choice: “Study.”
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q255. The Notebook row's news dot to a screen reader** (SD-13). It
  says What's new's panel line (“, One change touches your verses”). Other
  choice: one fixed word. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q256. Full screen's words** (E43). “Full screen” and “Exit full
  screen,” without “(F11)”; the key is named only when the browser
  refuses. Other choice: the key in the label. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q257. “Fold sidebar”** (SD-46). Keeps its words while pressed
  (`aria-pressed`) and announces nothing. Other choice: words that change
  to “Open sidebar.” Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  **Changed** (BVJ, 2026-12-02; E257): an icon alone at the sidebar's top, “Fold
  sidebar” while it is open and “Open sidebar” while it is folded, on hover and
  as its name, which takes the place of `aria-pressed`. Built (5a348761).
- **Q258. The frame's sizes** (SD-68, DI). The title row and the sidebar
  keep the kit's sizes, as the header does, so the Display tray's size
  (`--desk-ui`) doesn't reach them. Other choice: follow it.
  Recommendation: as built, which holds SD-68.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q259. Chevrons on the sidebar's two menus**. New… and Help have down
  chevrons, and New… a plus as well. Other choice: no chevrons.
  Recommendation: keep them.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q260. What folding hides** (SD-46). The counts, the passage, the
  recent lists, the chevrons, and the foot line; the badge stays. Other
  choice: keep the foot line as an icon. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q261. The feedback line without a stage** (SD-14). `FEEDBACK_LABEL`
  is “Send feedback on the ” plus the stage, so an empty stage reads
  wrong. Meanwhile: left, since it is shared. Recommendation: derive “Send
  feedback” for an empty stage at the launch (`STUDY-DESK.md`, Phase 6,
  "At launch").
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  Built now rather than at the launch (41a896d6): `feedbackLabel(stage)`
  says “Send feedback” for an empty stage, and the help page's sentence
  about feedback opens “The site” without one, so the launch changes the
  stage alone (`STUDY-DESK.md`, Phase 6, "At launch").
- **Q262. A dead selector in the sync's files**. `desk-sync.css` and
  `sync/notice-parts.js` still name the title menu's button, now gone; the
  dot finds the sidebar's Notebook row by `data-desk-notebook-item`.
  Meanwhile: left, since the sync's files are outside the run.
  Recommendation: drop it in the next change to the sync.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q263. Unavailable lines in Study's floating menus**. The arrows, Home,
  and End pass over a disabled line, and its reason is its hint and the
  menu's reasons note. Other choice: focusable `aria-disabled` lines.
  Recommendation: as built, the site's rule for every menu.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q264. The switches' heading in More** (E108). The four switches are
  “View.” Other choice: E108's “Show.” Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q265. New collection… until 9d** (ST-65). It opens /collections/, and
  New sheet… opens /sheets/?new, both in a new tab. Recommendation: as
  built until 9d. Phase 9d left both as they are (Q313).
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q266. The stage badge on the Read page's Notebook panel** (NX-24).
  The panel still draws its own badge, and `panel.js` is Phase 10's.
  Recommendation: Phase 10 drops it.
  Built at Checkpoint B (0abddbcb), which the audit found still undone
  (list 1, item 3): the panel draws no badge, and Study's sidebar shows
  it once.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q267. Where a chapter's Print… sits on Study** (SD-11). The last line
  of a LIT tab's More; its menu hangs under More at that tab's chapter,
  and Escape returns to More. Other choice: the title row.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q268. The Study tour's cards** (Phase 13b). The commands card points
  at the title row and the sidebar's foot, and the Sheets and Collections
  cards at the sidebar's rows; their ids and `since` are kept, and the
  tour gives focus back to Help. Other choice: skip the commands card.
  Recommendation: as built until Phase 13. Phase 13's rewrite (b41f38f8)
  kept the commands card and named Study on every card; the Notes and
  Sheets cards open their tours in a new tab (Q380).
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q269. New words for BVJ to read** (CT). The tour's commands card:
  “Under the header: “Fold sidebar,” Panes (…), and Full screen. At the
  sidebar’s foot, “New…” starts a sheet or a collection, and Help has the
  help page, this tour, and feedback. To print a chapter, choose “Print…”
  in its LIT tab’s More.” The Sheets and Collections cards: “…, in the
  sidebar, lists your newest, and “New…” at its foot starts one…” The
  paper notice: “To print a chapter from Study, choose “Print…” in the
  More menu of its tab.” Recommendation: as built, for BVJ's reading.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As written.
- **Q270. “My highlights” in View** (CT-04). The LIT tab's highlights
  switch still reads “My highlights” (`desk-lit-marks.mjs`, Phase 10's).
  Recommendation: “Highlights,” in Phase 10.
  Built in Phase 10 (b1d4a319).
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q271. The help page describes the old frame** (ST-13). /study/help
  still speaks of the title menu, “Show,” and Print in the command row.
  Meanwhile: left. Recommendation: Phase 9e rewrites it. **Built in 9e**
  (44096928): a new topic, “Places and the sidebar,” and the panes, tabs,
  the Search tab, and the Trash as they are now; the Layout window, Add
  pane, Reading, “Stay here,” and `/desk/?sheet-tour` gone from it.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q272. The panes' widths beside the sidebar** (SD-46). At 1163, three
  panes are 286px with the sidebar open and 333px folded (the ledger's
  “about 300 / 360”); at 1440, 378 and 425: the page's 16px margins, the
  scrollbar, and the folded strip's 95px of words. Other choice: a
  narrower strip. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q273. Help has no icon** (SD-46). The icon set has none, so folded,
  Help is its word alone. Other choice: Lucide's circle-help, through
  `build:icons`. Recommendation: add it in 9e or Phase 13.
  Built at Checkpoint B (a1125fae): Lucide's circle-help, so folded, Help
  is an icon over its word like the other rows.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q274. /apps' seam with the LSC site** (AP-01, AP-36). BVJ's principle
  (Checkpoint A, section B) is built as hooks: 33 `--apps-*` custom
  properties that the mirrored files read and each site answers, listed
  at the head of `apps.css`, with the store buttons' and the seasons'
  class names passed in by each site's page. LSC's page keeps its look
  only if its `apps-bridge.css` answers every hook, and takes the rules
  that left the mirror, before its next copy (the block is in PR #736's
  description); the Studio's board, regenerated here, is republished from
  BDR's account. Four small changes reach LSC with the copy: the
  comparison's title is set a little tighter (U1), the negations' lines
  too (U2), the showcase's and the carousel's words at 1.5 (U3), and two
  link lines at the body size (U4). Other choice: each site edits its copy
  by hand, which the mirror exists to prevent. Recommendation: as built,
  with BDR told before the merge.
  **BDR** (2026-11-29, on PR #736): BDR has been told, and plans to have
  the Studio's session rebuild the board once the design is mostly
  settled.
- **Q275. /apps' title at Title** (AP-09; SZ-01, SZ-02). The record gives
  the Headline to the front door and the Title to a page's name; /apps'
  title was 80px. Meanwhile: Title (62px at 1440, 48 on a phone), as About
  and Support have it, the wonk kept. Other choice: Headline, which makes
  /apps a second front door. Recommendation: as built.
  **BDR** (2026-12-03, on BDR's questions page; `STUDY-DESK-FIXES.md`,
  E258 to E262): as built.
- **Q276. /apps' card titles at Subhead** (AP-10; SZ-03, SZ-04). The
  callouts', the carousel's, and the comparison's reference are cards'
  titles, so 21px, down from 30; in the callouts' large bands they read
  quietly. Other choice: Heading (28px), the sections' size.
  Recommendation: as built; BVJ looks on the preview.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
  **Reopened by BDR** (2026-12-03, E262): the callouts' titles “should be
  larger.” **BVJ** (2026-12-03): “Go ahead with the /apps changes.”
  Built: the callouts' and the carousel's titles at Heading (28px), as the
  page's h2s; the comparison's reference, its one h3, keeps Subhead
  (21px) under its section's title, by a second answer to the card hook
  on `.apps .examples` (`apps-site.css`), so no hook changed.
- **Q277. /apps' store buttons** (AP-22; KT-02). A view uses filled once,
  and the two stores are one action twice. Meanwhile: App Store filled,
  Google Play tinted, the order the page had. Other choice: both tinted.
  Recommendation: as built.
  **BDR** (2026-12-03, E261): “One tinted, one filled is fine, but the
  buttons are too small.” **BVJ** (2026-12-03): “Go ahead with the /apps
  changes.” Built: the pair as it was, both at the kit's large size,
  `.kit-btn--large` (48px at any pointer, words at the Text size), the
  kit's one size besides its own.
- **Q278. Easter's gold under white words** (AP-16). BDR matched the iOS
  app's gold, `#A67C00`, and white on it is 3.8:1 (3.3:1 under a pointed
  season's wash); every other band passes by day and by night
  (`test/featherboa-apps.test.js` names Easter's by day as the one known
  miss). Options: keep the app's gold (BDR's call); a web gold, `#946F00`,
  4.6:1 at rest but 3.9:1 pointed at; or the app's own high-contrast
  amber, `#7A5C0F`, which the file uses for “increase contrast,” 6.2:1 and
  5.0:1. Meanwhile: the app's gold. Recommendation: the amber, by day, on
  the bands only (the season's dot and tint keep the gold), with BDR's
  agreement, since the color is BDR's.
  **BDR** (2026-11-29, on PR #736): the web gold, `#946F00`. Built
  (9aadd4f1): Easter's band by day, the season's dot and tint keeping the
  app's gold and `prefers-contrast: more` the amber; white on it is 4.6:1
  at rest and 3.9:1 under a pointed season's wash, which the apps test
  keeps as the page's one known miss.
  **BDR** (2026-11-30, on PR #736): keep the web gold, and soften the
  pointed-at look so white words pass there too. A white wash that keeps
  4.5:1 on the gold is about 1.5%, too faint to see, so the pointed-at
  look is a shade by day instead (`apps-site.css`): a tenth of black, the
  band a step deeper as its foot is, which gives white words 5.5:1 on the
  gold and more on every other band; after dark, where a shade of the
  near-black bands wouldn't show, a tenth of white as before (over 9:1).
  Every band now passes by day and by night, at rest and pointed at, and
  the apps test holds them all with no known miss. Other choice: no wash,
  a hairline ring of white around the tab pointed at. As built; BVJ looks
  on the preview.
- **Q279. The seasons' carousel cycles without end** (AP-29; MO-07). It
  moves on every 3.8 seconds while the page is open (resting when pointed
  at, off screen, and with reduced motion); the record says nothing
  loops, and a keyboard or touch reader can't pause it (WCAG 2.2.2).
  Options: one pass through the five seasons, then rest; the loop with a
  Pause button; as it is. Meanwhile: as it was. Recommendation: one pass,
  then rest, the seasons' tabs still working; BDR's to agree, since the
  demonstration is BDR's.
  **BDR** (2026-11-29, on PR #736): one pass, then rest. Built
  (9aadd4f1): it rests on the last season; the pointer pauses it, and a
  press on a season or keyboard focus among them ends it
  (`test/featherboa-apps-carousel.test.js` runs the component's script).
- **Q280. The devices cast no shadow** (AP-19; SU-05). Each tablet's and
  foldable's picture had two soft shadows; the record keeps its one
  shadow for what floats. Meanwhile: none, the devices' own bezels
  separating them where they overlap. Other choice: keep them as the
  pictures' art. Recommendation: as built.
  **BDR** (2026-12-03, on BDR's questions page): as built.
- **Q281. The comparison's two columns** (AP-20; SU-03). The LIT's column
  had a faint green wash and the traditional text a gray card. Meanwhile:
  the LIT's on the page with a hairline, the traditional text on the
  tint, each labeled, since green is for what can be pressed. Other
  choice: keep the green wash. Recommendation: as built.
  **BDR** (2026-12-04, on BDR's questions page): as built.
- **Q282. BDR's markup on /apps** (AP-25, AP-26). Two links end in a typed
  arrow (→), which the record retires; the callouts' headings come after
  the comparison's h2, so the outline puts them under it; the seasons are
  buttons in a list with `aria-pressed`, where tabs would be a tablist
  with the arrow keys; and the store marks are drawn by hand, not
  simple-icons'. Meanwhile: unchanged, since the markup is BDR's and the
  board's `page.js` writes the same. Recommendation: for BDR, in one /apps
  PR with `page.js` in step.
  **BDR** (2026-11-29, on PR #736): fix the callouts' headings, the
  seasons' tabs, and the store logos; leave the typed arrows for now.
  BDR adds: “I lean toward the arrows for non-button non-paragraph-laid
  links” (thin underlines were the other idea), which is BDR's second
  Checkpoint B note again, for BVJ. Built (fde735ea), with `page.js` in
  step: the callouts' and the carousel's titles are h2s (the page is one
  h1, then h2s, the only h3 a comparison's reference); the seasons are a
  tablist named by the carousel's title, one Tab stop with the arrows,
  Home, and End, each tab's panel its screenshot, and `is-active` kept,
  so LSC's bridge needs no change; and the store marks are simple-icons'
  Apple and Android, written out in the mirror at the hand-drawn marks'
  heights. The typed arrows stay, as BDR asked.
- **Q283. Home's red panel when its button is pointed at** (CO-08, KT-05).
  White words on “Listen now” fall to 4.3:1 when pointed at and 3.9:1
  while pressed (the kit's tinted fill is white at 16% and 22% there); the
  green panel's pressed state is 4.35:1. Meanwhile: as built at
  Checkpoint A. Other choice: leave it, since pointing and pressing pass.
  Recommendation: Home's red a step darker, `#AA2720` (5.8:1 at rest, 4.5:1
  pressed), and its green `#17601F`, the app's colors staying on /apps.
  Overtaken by Q395 at Checkpoint B: the cobalt, red, and forest left Home
  for teal, clay, and plum. Checked the same way, the clay's pressed button
  fell to 4.12:1, so the clay went a step darker (8c2f91b5, `#7F412B`:
  4.53:1 pressed), and Home's test now works out every panel's button at
  rest, pointed at, and pressed, by day and by night.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q284. The way to App support on /apps** (Q27; AP-39). The line under
  the closing section reads “Something not working, or an idea for the
  app? Write to App support.”, after App support's own first words, at
  the margin's size in the second ink, a step under the store buttons.
  It is litbible.net's own line, outside the mirror. Other choice: put it
  in the mirror's closing section, which carries it to the LSC site too.
  Recommendation: as built, for BVJ to read the words.
  **Checkpoint B** (BVJ, 2026-12-01): “yes, and it can be mirrored on the LSC
  site also.” Built (a1c0383c), in place of “as built”: the line is the last
  of the mirrored closing section, its words and its address in full in the
  section's data, so the LSC site's copy takes it with its next one. A change
  to those files files an issue there at the merge.
- **Q285. The SBLGNT's sentence twice at a chapter's end** (BP-22). With
  the credit in the band under every page's footer (BVJ, 2026-11-29), a
  chapter, an introduction, and /study end with the source-text
  notice's sentence, then the footer, then the same sentence in the
  band. Meanwhile: both, as decided. Options: leave both; leave the
  band's sentence out where the notice is drawn above it (one rule),
  the notice being those pages' credit; or drop the notice's sentence
  and keep only its “Source text and license” disclosure. Cost: one
  rule either way. Recommendation: leave the band's sentence out where
  the notice is drawn, since the notice carries the same sentence with
  the whole credit a press away; BVJ looks at John 3's end on the
  preview.
  **Checkpoint B** (BVJ, 2026-12-01): “let's go ahead and only have the short
  version that's in the footer. The full version can live on /license.” Built
  (6a4e501b): the notice is gone from chapters, introductions, /read, and
  Study's page, and /license keeps the whole credit. The panes' lines run down
  to the footer's own. What paper keeps is Q433.
- **Q286. The footer's band with the credit** (BP-22). The band was the
  emblem beside one line; now the emblem sits beside a block no wider
  than the text column (660px), BVJ's line, then the sentence with
  “Source text and license” after it on its line, kept whole: five
  lines at 1440, and nine on a phone, with the emblem above the words
  there as before. Other choice: a block as wide as the band, about
  three lines at 1440, each line twice the text's. Recommendation: as
  built.
  **Checkpoint B** (BVJ, 2026-12-01): “see Q285.” The band stays as built, now
  the only credit a page ends with.
- **Q287. /read's line names the page** (BP-23). From 700px the line's
  left reads “Read / Books,” as every other page's line names its place
  and page, the first word where a chapter's book stands. Other choices:
  “Books” alone; or the place line's two buttons as “Choose a book ▾,”
  which would open nothing the page doesn't already show. Recommendation:
  as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  **Overtaken** (BVJ, 2026-12-01): Read's menu calls /read “Scripture,” so its
  line does too (Q429).
- **Q288. The arrows on /read are drawn unavailable** (BP-23; RP-30,
  PH-03). The line's ‹ › and the phone bar's Previous and Next have
  nowhere to go, so they stand dimmed, as at a book's ends, and the line
  and the bar keep a chapter's shape. Other choice: leave them out, so
  the line ends with Search and the bar holds Search and Menu. Cost:
  none either way. Recommendation: as built, so nothing on either bar
  moves when a chapter opens.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q289. The Notebook and Study's way in on /read** (BP-23; RP-32). Both
  need a passage, so /read's line leaves them out; with Study's preview on,
  which the launch makes every computer's, a chapter picked adds them, and
  Search and ‹ › move about 230px left as it opens (at 1440). Options: as
  built; hold their room unseen on /read, so Search and the arrows stand
  where a chapter's do; or draw them unavailable. Cost: one rule in
  `header.css`. Recommendation: hold their room, since BVJ asked that a
  chapter picked seem to open in place.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” Built (84758b81), and the
  question's premise had changed: BVJ's notes of 2026-11-29 put the arrows
  after the passage and Search over the text's right edge, so holding the
  Notebook's and Study's room no longer kept Search still. Search on /read now
  stands where a chapter's will, at every width, face, and size, and the room
  of “Study Matthew 1” is held unseen where Search stands beside it. The
  arrows still follow the passage's words, and an introduction's narrower
  column still moves Search about 50 pixels (Q434).
- **Q290. The footer's “Books” link** (BVJ's question in Q169). Options:
  leave it, since /read's line, the phone's row, and the menu sheet's
  Read group all name the page “Books”; rename it “Read,” which the group
  is already headed; or remove it, leaving the group Release Notes alone,
  with /read reached from the header's Read. Cost: a word in
  `places.mjs` either way. Recommendation: leave it, the one name the page
  has everywhere.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  **Overtaken** (BVJ, 2026-12-01): Read's menu's first row is “Scripture,” so
  the footer's and the menu sheet's is too (358d8b93; Q429).
- **Q291. A crossfade between /read and a chapter** (BP-23; MO-01). Not
  built: picking a chapter is an ordinary page load, which with the
  prefetch draws the same header and line at once and the chapter where
  the grid was. A cross-document view transition could hold the header
  and line still while the grid fades into the chapter, in Chrome, Edge,
  and Safari (Firefox would load as now). Cost: an opt-in rule on both
  pages, names for the header and the line, and reduced motion's off
  switch; every chapter's page would then fade on any page load from the
  site. Recommendation: try it for BVJ to see, limited to /read and a
  chapter, at the Settled speed.
  **Checkpoint B** (BVJ, 2026-12-01): “let's try it.” Built (5b662b28),
  between /read and a chapter alone, at the Settled speed, the header, the
  line, and a phone's bottom bar held still; Chrome, Edge, and Safari draw it,
  Firefox loads as before, and reduced motion turns it off. **BVJ judges it on
  the preview.** BVJ, 2026-12-02: “I'll take a look.” Then: “On the first click,
  it didn't look like it faded because it just looked like it loaded various
  pieces. When I went back and then to the passage again, then I could see the
  fade.” Measured on a connection like the live site's, with nothing stored: the
  page was first drawn at 116 ms with none of its words, the fade over it ended
  at 301, its words were all in at 410, Search then moved (428), and Study's
  pane came at 659. Built (80443731): a page opened from the other of the two is
  first drawn once its words are read (`src/lib/read-hold.mjs`), and /read, while
  it is idle, fetches the files a chapter's page needs
  (`src/scripts/read-ahead.js`): 66 files, 229 KB, on a computer with Study, and
  15, 35 KB, elsewhere; none for a reader saving data or on a 2G line; nothing is
  stored by the site. Now the first click is drawn at 59 ms with its words, fades
  from 62 to 295, with Search in its place from the start and Study's pane at
  275; clicked before those files are in, it still opens whole (221 to 258 ms).
  Safari, which can't wait, shows the fade where it has read the words in time
  and else loads as before. Claude's call: the 229 KB, fetched for a reader who
  may pick no chapter. Other choice: only the holding, a first click fading
  whole but slower. **Answered** (BVJ, 2026-12-02): “I think the fade is better.
  What did you do?” Told what was done, what the first click was before and is
  now, the 229 KB (35 KB on a phone), and where it won't always fade (Firefox,
  and Safari when the words come late), and asked whether to record it as
  settled: “Yes, keep it.” As built.
- **Q292. /read and the three panes** (BP-23; BVJ's message of
  2026-11-29). When the Read page becomes three panes, /read keeps the
  books where the three are, as BVJ's Q169 asked (“along with whatever
  would be in the right and left margins”), with no panes or lines
  between them drawn, since nothing of the reader's lies beside the books.
  Recommendation: as described, built with the panes.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q293. The phone row's “Books ▾” on /read** (BP-23; PH-05). Its press
  goes to the picker's field, as G does, since the picker is the page;
  its chevron stays, so the row looks as a chapter's does. Other choice:
  drop the chevron on /read. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q294. /privacy's three keys for the Notebook's start** (the three
  panes; BP-24). `lit-desk-panel`, `lit-desk-min`, and `lit-desk-start`
  are read by nothing now, and `forgetStart` removes them when a chapter's
  page loads; /privacy still names them, in BVJ's words, and a change to it
  files an LSC issue. Recommendation: at the launch's /privacy pass (Phase
  14), say once that they are removed, and drop them when `forgetStart`
  goes.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” Not built yet: /privacy says once
  that the three keys are removed, and drops them with `forgetStart`, at its
  pass before the merge (SK5, with Q382 and Q385).
  **Built** (2026-12-15, with Q382's list; BVJ's yes to the words): one
  line names the three, “older notes of whether the Notebook was open,
  whether it was minimized, and how it opened on each page. Nothing reads
  them now, and they are removed the next time you read a chapter with
  Study on.” It goes when `forgetStart` does.
- **Q295. All settings' “How the Notebook opens” is gone** (BP-24; DI-19).
  Its three starts (open, minimized, as left) meant nothing once the
  Notebook never closes or minimizes beside the text, and where it floats
  it starts folded. Other choice: keep the setting for the floating
  Notebook alone. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q296. H and “Your marks” off on the panes** (BP-24; NB-1). They folded
  the Notebook with the marks; beside the text it can't fold, so H hides
  the marks on the text and in the left pane, and the Notes tab still
  lists the reader's notes. Other choice: the Notes tab says the marks are
  hidden and lists nothing until they're back. Recommendation: as built,
  since the list is the Notebook, not the page.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q297. Too narrow for the panes, the Notebook floats** (BP-24; BVJ's
  message: “If the window narrows enough, the left pane is supposed to be
  collapsed”). The left pane folds to its icons first (70px, `KEEP_LEFT`);
  below a 1082px page in the default face (1128 in OpenDyslexic at Medium)
  even that leaves the Notebook under its 280px, so it lies over the line
  ends, folded to a tab at the window's edge, with its minimize, Escape,
  and the place line's Notebook, as before. Other choice: let the Notebook
  narrow under 280. Recommendation: as built; under 1100px the column
  centers as on a tablet anyway.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q298. The place line's Notebook button on the panes** (BP-24; RP-32).
  It goes where the panes hold, since the Notebook is always open there,
  and shows where it floats. Other choice: keep it, moving focus into the
  Notebook, which the skip link already does. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q299. A note opened from its circle** (BP-24; RP-19 to RP-21). It lies
  over the left pane, its right edge 8px left of the circles, 296 wide
  where the pane holds that and at least 240, level with the circle;
  where the pane holds less, over the Notebook just where a footnote
  opens there, 24px right of the text and 296 wide (one test holds the
  two spots together). Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q300. A footnote over the left pane needs about a 1320px page**
  (BP-24; RP-11). Its right edge is 24px left of the text, and it opens
  there only where that leaves it 240 wide (296 at most); narrower, it
  opens right of the text over the Notebook, as BVJ's message has it for a
  folded left pane. It lies over the reader's icons on its lines. Other
  choice: let it narrow further before it moves to the Notebook.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q301. The left pane's order** (BP-24; Q120). Each note's circle is
  nearest the text, 18px from it; a bookmark's mark and a highlight's
  changed-wording flag are in lanes 6px further out, fixed whether or not
  the chapter has notes, so nothing jumps as notes come and go; notes on
  one line stand one under another. Other choice: the lanes nearest the
  text, the circles outside them. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q302. The Notebook's look as the right pane** (BP-24). It keeps the
  panel's card in the margin, sticky under the header, its foot 16px above
  the window's, so only the line between it and the text says it is a
  pane. Other choice: a full-height pane with a hairline down its left
  edge and no card. Recommendation: keep the card until Phase 10 draws
  the Notebook place, then draw the two alike.
  Settled by BVJ with the three panes (2026-11-29): “the right pane
  (notebook) should not be enclosed by its own box. It should be separated
  from the text by the thin line,” as built (`desk.css`).
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q303. The shell loads at once beside the text** (BP-24; LG3-2). The
  Notebook is drawn wherever the panes hold, so a chapter's page loads
  Study's shell and `desk.css` at once, as it did when the Notebook
  started expanded; the first stage alone serves a window too narrow for
  the panes. Recommendation: measure the two stages again at Checkpoint B
  and at the launch (LG6-4's figures; `STUDY-DESK.md`, Phase 6, "At
  launch").
  Measured at Checkpoint B (2026-12-01; `dist/john-3/`, gzip at level 9,
  static imports beyond the page's own): the first stage 21.3 KB in 13
  modules (14.6 KB on 2026-11-08), and the shell 164.3 KB in 36, its
  styles included (about 138 KB then). Where the panes hold, a chapter's
  page loads both at once: 317.2 KB with its HTML, stylesheets, and
  scripts (“Progress,” the baselines). Again at the launch.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q304. The rail lists all of About's pages** (Phase 9f; HD-42, HD-43;
  Fable's question). The rail on The LIT, Commitments, License, and The
  Collective lists every row of About's menu (Apps, Release Notes,
  Support, and Contact too), from `places.mjs`, as the header's menu does.
  Meanwhile: the plan builds all eight. Other choice: only the four pages
  that have the rail. Recommendation: all eight, so the rail and the menu
  are one list.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  Since the apps' page moved under Read (Q417, bf09f2de), the rail and the
  menu list About's seven.
  **Reversed** by Q305's answer (BVJ, 2026-12-01): a rail shows what is on its
  own page, and the pages are About's menu.
- **Q305. Commitments and the Collective beside the rail** (Phase 9f;
  HD-44, HD-45; Fable's question). Commitments' grid (1120px) and the
  Collective's moving row (up to 1400px) leave no margin for a rail, so
  the plan gives the rail a column of its own and the page what is left,
  their breakpoints counting their own room (`@container`). Meanwhile: the
  plan builds that. Other choice: a rail on /about and /license only.
  Recommendation: the column, so the four pages are alike.
  **Found in the build** (96488cc3): the Collective's moving row lies
  inside its essay column (599px in the default face, at every window
  over 1100px), so the rail leaves its room as it is, and it is built
  with no twins: today's page with the rail beside it (twins counting
  the page's 695px gave it a tablet's 1.6 cards on every computer, where
  today shows cards of 240px, about 2.4 in view). So the question is
  Commitments': beside the rail it shows two columns from 1100 to about
  1215px (three there today) and three a little narrower above (300px at
  1280, 325 today), its column against the rail, 68px right of center at
  1440.
  **Checkpoint B** (BVJ, 2026-12-01): “I think the rail should show the page's
  contents, not the other pages under About. I know that's changing a
  decision. Commitments probably doesn't need one. Podcast page should get one
  for seasons nave that starts where the episode cards start. It would replace
  the line of seasons links that's there right now. LIT needs one. License
  doesn't. The Collective doesn't. Release notes, support, and contact don't.
  Glossary needs one, and it should include the toggle for arranging by
  traditional or LIT term, like on Site 2.0.” Built (cfcae088), reversing
  HD-42 to HD-45 and Q304: The LIT's sections, the podcast's seasons from the
  first card down, and the glossary's entries under their order switch. Where
  each starts is Q432.
- **Q306. The line on a narrow phone** (Phase 9f; HD-41; Fable's
  question). “Learn ▾ / Glossary ▾ / trust ‹ ›” may leave the entry's name
  little room under 400px. Meanwhile: the run measures it in the three
  faces and keeps the name, cut short, saying here what it found. Other
  choice: drop the part's name under 400px where it would get fewer than
  about six characters. Recommendation (Fable's): drop it there; the run
  hides nothing until BVJ says. **Measured** (96488cc3): the line is one row,
  37px, with no sideways scroll at 320, 360, and 390 in the three faces.
  The part in view gets about 7 characters (the glossary) to 9 (About) at
  390, 3 to 5 at 360, and none at 320, in the default face and Atkinson
  alike; in OpenDyslexic none at any of the three. Where it gets none,
  its slash still shows. The place's button is about 45px wider than the
  plain name was (its arrow and padding), five or six characters taken
  from the part. Dropping the part and its slash under about six
  characters would hide it under about 380px in the default face and on
  every phone in OpenDyslexic.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” Built (ce7457a1): the part in
  view and its slash go where they would get under about six letters, which is
  under 372 pixels in the default face and Atkinson and under 458 in
  OpenDyslexic.
- **Q307. “Study ▾” in Study's title row** (Phase 9f; HD-38; Fable's
  question). Learn's and About's lines get a ▾ on the place's name; Study's
  title row could do the same, a menu of Study's places, for sameness.
  Meanwhile: no. Recommendation: no, since the sidebar lists them.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q308. News marks in the line's list** (Phase 9f; HD-39; Fable's
  question). The header's menus and the menu sheet mark what is new
  (`src/lib/news.mjs`); the line's list could too. Meanwhile: none.
  Recommendation: none, so a mark shows in one place.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q309. What moves Continue reading and a moving bookmark** (Phase 9d;
  ST-26; E28). Only Scripture's LIT tab the others follow moves them
  (`desk-lead.js`, `desk-last-read.js`); a LIT tab beside the Notebook, a
  sheet, or a collection moves neither. Other choice: the open place's LIT
  tab. Recommendation: as built, since a passage looked up beside a sheet
  is not where the reader is reading.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q310. Greek from a sheet or a collection** (Phase 9d; ST-52, ST-53,
  WB-32). A sheet's and a collection's sets have no Greek, so a Greek
  result in a Search tab beside them, or a run of drafts' “Read its
  Greek,” opens the Greek in Scripture, which comes forward; the
  Notebook's set has Greek, so there it opens beside the Notebook. Other
  choice: Greek in a sheet's set too. Recommendation: as built, as “What
  each place shows beside it” lists the sets.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q311. “In the footnotes ↓” outside Scripture** (Phase 9d; SD-30; the
  desk's rule 9). Footnotes are Scripture's alone, so in a LIT tab beside
  the Notebook, a sheet, or a collection, “In the footnotes ↓” goes to the
  note in the list at its chapter's end, in that tab (margin-footnote.js's
  own way). Other choice: Scripture's Footnotes tab at the note, leaving
  the place. Recommendation: as built: the reader stays where they are.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q312. What an empty pane beside a sheet offers** (Phase 9d; ST-53).
  It lists the LIT, Search, and Notes, and so does “Open in this pane”;
  another sheet and a collection, which the set holds, are left out, since
  each needs a way to choose which. Meanwhile they come beside a sheet
  only with its place (a sheet opened from its collection brings the
  collection). Other choice: a list of the reader's sheets or collections
  in the pane. Recommendation: that, in Phase 11, with the Sheets' own
  chooser. **Built in 11e** (792decca): “Collection…” and “Sheet…” in the
  empty pane and in “Open in this pane,” each asking which in the pick
  window (Q367).
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q313. New sheet… and New collection…** (Phase 9d; ST-65; Q203,
  Q265). The title row's Sheets ▾ and Collections ▾ and the sidebar's
  New… still open their pages in a new tab (/sheets/?new, /collections/).
  Other choice: a new sheet's place here. Recommendation: Phase 11, with
  the template chooser.
  Built in Phase 11d (f8017c62): New sheet… and New collection… open the
  list's place on this page, with its templates or its New collection
  form.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q314. The tab's title** (Phase 9d; HD-17). It reads “Study | Liberation
  and Inclusion Translation” in every place. Other choice: the place's
  name first, as /sheets names a sheet (a sheet's or collection's title,
  else Notebook or Trash). Recommendation: name the place, in 9e, so the
  browser's tabs and history tell places apart. **Built in 9e**: “Notebook ·
  Study | …,” “Trash · Study | …,” a sheet's or a collection's name first
  (“Sheets” or “Collections” while its pane shows the list), and
  Scripture's title as it was.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q315. /notebook, /sheets, and /collections** (Phase 9d; ST-14, SD-64,
  Q251). They are still their own pages: /notebook opens Study's Notebook
  place in Phase 10, and /sheets and /collections theirs in Phase 11, and
  “All sheets” and “All collections” open those pages in this tab until
  then. Recommendation: as planned.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q316. A tab brought forward in a place with one pane** (Phase 9d;
  ST-24, ST-31). Beside a place's own pane with Panes 1, what opens or
  brings forward a tab there (“/”, the magnifier, a collection's “From My
  Notes”) shows the pane of tabs again (Panes 2). Other choice: show the
  tab in place of the own pane. Recommendation: as built, since the
  place's own pane is never replaced.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q317. Study's tour from another place** (Phase 9d; Q204). The tour
  runs in a new reader's Scripture, so started in the Notebook, a sheet,
  or a collection, it opens Scripture for the run and comes back to the
  place, its own pane drawn again. Recommendation: as built until Phase 13
  rewrites the tours. Kept in Phase 13's rewrite (b71e93e1, b41f38f8): the
  tour still runs in a new reader's Scripture and comes back to the place.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q318. A sheet with Panes 2 and no tabs** (Phase 9d; ST-53). The pane
  beside it shows the empty pane's list (the LIT, Search, and Notes). Other
  choice: Panes 1 once its last tab closes. Recommendation: as built, as
  in Scripture, where a pane with no tabs shows its list.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q319. The Collections pane's unused notices** (Phase 9d). Since a
  sheet opened from a collection opens its place, the pane's replaced and
  no-way notices and `way.undoLayout()` (`collection-pane.js`) are never
  reached. Recommendation: remove them in Phase 11, when Collections are
  rebuilt.
  Built at Checkpoint B (bd8ec1fa): the notices went, with their tests;
  `undoLayout` stays, since a search's Undo takes the layout back too.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q320. “Take the Sheets tour” in a Sheets pane** (Phase 9d; Q204;
  52608fb7). It sent an event nothing on /study heard after 9b; it now goes
  to /sheets/?sheet-tour in this tab, as `?sheet-tour` forwards.
  Recommendation: as built until Phase 13. Done in Phase 13 (b41f38f8): it
  starts the Sheets tour in the list's place, in this tab.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q321. “Edit in Study” and “Open in Study”** (Phase 9e; CT-09,
  CT-16). CT-09's label is the verb with its passage (“Study Romans 8”),
  but a sheet or a collection has none, so /sheets' link reads “Edit in
  Study” (it was “Edit in Study Desk”), a collection's “Open in Study,”
  and /notebook's “Open Study” (it was “Open the Study Desk”). The LIT
  tab's This chapter offers “Read John 3” for the chapter's page. Other
  choice: “Study this sheet.” Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q322. The Contact form's line for Study** (Phase 9e; CT-16).
  `?about=study-desk` now starts the message “About Study: ” (it was
  “About the Study Desk: ”). The address is kept, so links to it still
  work. An inbox rule that sorts on the old words needs the new ones.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q323. “Show Notebook” and “Open Notebook”** (Phase 9e; CT-05, CT-06).
  The commands were “Open the Notebook” (the panel) and “Open My
  Notebook” (/notebook), and two commands can't share one name. Now
  “Show Notebook” brings up the panel and “Open Notebook” goes to the
  page. Recommendation: as built until Phase 10, when /notebook becomes
  the Notebook place and the two may be one.
  Kept at Checkpoint B: “Show Notebook” brings up the panel on a
  chapter's page, and “Open Notebook” opens the Notebook's place
  (`/study/?notebook`), still two things.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q324. “Choose sheet”** (Phase 9e; CT-05). The window that asks which
  sheet takes what was chosen was “Choose a sheet” in three places (the
  Search tab's Select and two of a collection's windows). Recommendation:
  as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q325. “Choose a result first.”** (Phase 9e; CT-05). A message is a
  sentence, so it keeps its article and takes a period, the same in the
  Search tab and on /search (E166). Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q326. “Start over” in “Build a search”** (Phase 9e; CT-05). The
  builder's button after a search was “Start a new search.”
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q327. The maker's name in a saved file** (Phase 9e; CT-16). A sheet
  saved as a document or slides (ODT, ODP) names its maker “LIT Bible
  Study” (it was “LIT Bible Study Desk”), which a word processor shows in
  the file's properties. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q328. Read View's code in Study is gone** (Phase 9e; E8). Read View
  retired in Phase 4, but Study still carried its part: `read-marks.js`
  (its bookmarks and highlights), which `shell.js` still started, and
  every reader of its page (`[data-rm-root]`). Removed: `read-marks.js`,
  and Read View's paths in the first stage, the highlights, the verse
  menu's actions, the print menu and printing with notes or room to write,
  the tour and first use's steps, and Notes' links (`inReadView`,
  `recordReadHref`), with their print rules in `desk.css`. Kept:
  `/read/<book>` still forwards, an old Continue reading record still
  leads to its chapter, and the hide still puts back Read View's highlight
  switch (`lit-desk-read-highlights`, Q88). Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q329. Words 9e leaves** (Phase 9e; CT-04, CT-05, CT-16; SK5). The
  plan's 9e names /privacy's four “Study Desk” and the Terms' one, but
  they are BVJ's words and SK5 (AC-24) holds the privacy and account words
  for Phase 13 (/privacy has five; the account pages' words have one).
  The sync code's console lines keep “Study Desk:”, since sync is off
  limits. Left by phase, each file on the labels test's LATER: Phase 10's
  “My Notebook” (tab-mine.js's link, /notebook's title) and Q270's “My
  highlights”; Phase 11's “the LIT pane” in the Sheets' words (the empty
  list, the reading part's prompt, the unread passage's step); Phase 12's
  “Add a note on verse 16 with this word” (`desk-note-from-greek.mjs`,
  which the test's pattern misses); and Phase 13's first-use texts, which
  say “LIT pane.” Recommendation: as planned.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  **/privacy's and the Terms'** became “Study” on 2026-12-15 (BVJ; Q382):
  six on /privacy, one broken across two lines, and one on the Terms.
- **Q330. Where ‹ › sit on the Read page's line** (BVJ's notes,
  2026-11-29; FP-28, BP-25). BVJ offered two places: “directly follow the
  picker, which will mean it shifts location as the book titles change
  lengths, or have it right-aligned with the default seam between the left
  pane (margin notes) and the center pane (text).” Built: right after the
  picker, 12px on. The seam is the text column's left edge as the page
  opens: about 316px from the window's left at 1,440, 236 at 1,280, 139 at
  1,150, and 89 at 1,100 (16 less where Study moves the column for the
  Notebook). “John ▾ / Chapter 3 ▾” ends near 195px, so arrows ending at
  the seam would meet the picker in any window under about 1,360px, and a
  long name (“1 Thessalonians ▾ / Chapter 5 ▾”) at every width; there they
  would have to fall back to following the picker, jumping when the window
  or the book crossed the line. Following the picker, they move only as
  the picker's own words do. Other choice: the seam where it fits, the
  picker's end below that. Cost: one rule in `header.css` and its test.
  Recommendation: as built.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q331. Study's height** (BVJ's notes, 2026-11-29; BP-27). BVJ's lines
  cover Study in so many words (“That should be the same for the Study
  screen also”); the height was said of the Notebook (“it should always be
  what its current maximum height would be”). Built for Study too: the
  sidebar and the panes are always the window's height less the title row,
  which sticks at the window's top, so their lines meet the row's line and
  the notice's; the page scrolls on to the notice and the footer, and the
  panes' tops go up under the row. Before, the panes stopped a gutter
  short of the window and grew as the header left (BVJ, 2026-10-21 and
  2026-10-22). Other choice: the old growing height, with lines. Cost:
  `fitHeight` in `desk-page.js` and `desk-frame.css`. Recommendation: as
  built, since a fixed height keeps the panes' foot line still as the
  header comes and goes.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q332. Three small things from the mocks** (the docs audit of
  2026-11-29, A1, A3, A5; each an aside or a mock's detail BVJ never took
  up). (1) **A tint behind Study's panes**: proposal 3 said one could set
  them apart; BVJ's “just the background separated by lines” of
  2026-11-29 answers it. Built: none. Recommendation: none. (2) **Go
  deeper's arrival tint**: the James mock tinted "This chapter" green for a
  moment when Go deeper opened it, so the eye finds it; the record names
  where it lands, not the tint. Built: none. Recommendation: the brief
  tint a verse gets when a link lands on it, reused; small. (3)
  **Double-clicking a pane line to reset it**: the Study mock did; the
  agreed words name each line's menu and its reset (E189). Built: the menu
  alone. Recommendation: no double-click, since a thin line is easily
  double-clicked by accident while dragging.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  Built (83002a2c), part 2: “This chapter” is tinted for a moment when Go
  deeper opens it. A verse a link lands on keeps its tint until it is
  cleared, so the brief tint reused is E147's, the one the verse's notes
  get when the margin's “N more notes” opens them (a change of color that
  reduced motion keeps). Parts 1 and 3 build nothing, as recommended.
- **Q333. The Notebook's list, as drawn** (Phase 10; NB-05, NB-07).
  (1) **The pane's row sticks**: “128 kept, in Bible order,” the commands
  for what is chosen, and More stay at the pane's top while the rows
  scroll, so the commands are in reach wherever the choice was made. Other
  choice: the row scrolls away with the list. (2) **The field says
  “Filter by words,”** its placeholder and its name, since it narrows the
  list rather than searching (NB-05; the header's magnifier is Search).
  Other choice: “Filter.” (3) **A row's small line leads with the
  reference** (“John 3:16 · Note · Nov 1”): the drawing's line was the kind
  and the date, but a list of words in Bible order needs to say where each
  is. (4) **A changed pinned footnote says “Footnote changed Nov 1,”** not
  “Text changed,” since its verse's words may be the same. Built: each as
  described (`notebook-list.js`, `desk-notebook-place.mjs`). Cost: none.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  (3) overtaken 2026-12-28 by E332 (Q495): the reference leads the row.
- **Q334. Choosing rows** (Phase 10; NB-08, NB-13, ST-74;
  `desk-choose.mjs`). The list is a listbox, each row an option, so a link
  inside a row (a reference in a note's words, “Text changed”) is out of the
  Tab order, and More's “Open release note” is the keyboard's way to a
  changed row's note. Shift with an arrow reaches, as in a file list;
  Escape lets go, as does More's “Clear choice”; Ctrl+A chooses every row.
  A chosen row takes the kit's chosen tint. **Only a plain choice moves the
  LIT tab beside**: a Ctrl or Shift choice gathers rows without moving the
  text under them. **Choosing a bookmark neither starts nor stops a
  follow**, which stays the bookmark's own link in Notes. The chapter the
  LIT tab shows wears a small dot in the mark's green beside its heading
  (“you are here”). The note in the margin beside the moved text waits on
  Q217. Other choice: a follow started by choosing a moving bookmark, which
  would move it on a click meant to look. Cost: none. Recommendation: as
  built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  Since E335 (BVJ, 2026-12-28) a second click lets go of a chosen row, and
  every row has a tick box while any is chosen.
- **Q335. The commands for what is chosen** (Phase 10; NB-10, NB-28,
  NB-31, ST-76; and the ledger's “where Print… sits”). Edit acts on one note
  or bookmark, and Label… on bookmarks alone (E149); a command that can't
  act is unavailable and says why. **Delete… asks in place** under the
  pane's row, then removes every row chosen as one undoable change, with
  the undo bar; for a pinned footnote its words are “Unpin the footnote.”
  **Print… is in More**, whatever is chosen, and prints the list as
  filtered, every row of it, through a copy only paper sees, so the screen
  never changes. Other choice: a window asking before Delete…; Print…
  beside the count. Cost: none. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  Since E336 (BVJ, 2026-12-28) Add to sheet… stands after Add to
  collection…, and is the first command to move into More.
- **Q336. “Changed since you marked it”** (Phase 10; NB-16, NB-17, NX-09,
  CT-10). The notice heads the list while any publish has touched a marked
  verse since it was marked: “Changed since you marked it: 3 · Show.” Show
  (named “Show 3 rows changed since you marked them”) narrows the list to
  those rows and counts as looking, which takes the sidebar's dot away. A
  changed row's “Text changed Nov 1” is a link to that release note, which
  opens in a new tab, since the release notes are a page outside Study.
  Other choice: “View” for Show (CT-10 takes “Show” off headings, and this
  is a button that narrows a list); the release note in this tab. Cost:
  none. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q337. The old address** (Phase 10; NB-30, ST-14). /notebook forwards
  to `/study/?notebook` before anything draws, keeping its other
  parameters and its anchor, which `notebookAnchor` opens: `#backup` the
  Back up window, `#labels` Manage labels…, `#whats-new` “Changed since
  you marked it,” and `#q=` the words. The place also answers a later
  change of anchor (`hashchange`), so a help link followed while it is
  open works. An old `?q=` query, which the site never wrote, isn't read.
  Links to “Back up my notebook” stay `/study/?notebook#backup`. Without
  scripts the page says “The Notebook is now in Study.” with “Open
  Notebook,” and a meta refresh goes to the place without the anchor.
  Other choice: Astro's `redirects`, whose static page drops the anchor
  (as /notebook/help's does). Cost: none. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q338. The ways in** (Phase 10; ST-69, CT-06, E176, E177). Notes'
  “All 12 in the Notebook” opens the place in this tab, since it is now a
  place of the same page; E176 opened /notebook in a new tab beside Study.
  From a chapter's page it goes to Study, and Back returns. A collection's
  “Add ▾” ends “From the Notebook” on its page (a link to the place) and
  “From Notes” in its pane (a Notes tab beside). The header's Study menu
  marks its Scripture row current on every /study address, the Notebook's
  included, since a row is found by its path (`placeOf`); the sidebar
  marks the open place. Other choice: the new tab kept; a Notebook row
  current in the header. Cost: a header that reads the query, for the
  second. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q339. What the list leaves out** (Phase 10; NB-01, DK-5, D13 step 6).
  The list hears no sheet's autosave, no collection, and no bookmark
  moving as the reader reads, since it draws none of them, as the old
  page's list ignored moves. **Searching collections by name went with the
  page** (`collectionsNamed`, D13 step 6): a collection is a place in the
  sidebar, and the words field filters records alone. /collections' intro
  now names the Notebook's “Add to collection…” (it named “Collections…”
  on a row in My Notebook). Other choice: a “Collections” group under the
  words field. Cost: restoring `collectionsNamed` from history.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q340. A sheet's page beside a pane: the windows it needs** (ST-77;
  `SITE-FEATHERBOA.md`, "A sheet's page"). The record estimated that the
  page at true size beside a 320px pane needs a window about 1,450px wide
  with the sidebar open or 1,275px folded, and at 80% about 1,280px or
  1,110px. Measured in Chrome (d3a02d19): 1,516 and 1,375 for true size,
  1,340 and 1,199 for 80%. The estimates left out part of the open
  sidebar (about 248px wide, 107 folded), the page's scrollbar (15), the
  16px Study leaves at each side, the lines between the panes (about 6),
  and the desk's gutter (15). So the mock's 1,163px window, drawn at 86%,
  reflows now even with the sidebar folded. Meanwhile: the record's rule
  with the measured windows. Other choices: take back the 47px of sides
  and gutter around the desk, which brings 80% to about 1,152px folded,
  so the mock's window scales; or a floor of 75%, which scales the page
  there at 76%, a step smaller than the record's floor. Recommendation:
  as built, the record's numbers corrected; BVJ to say whether the mock's
  window should scale.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built, and the record's
  numbers stand corrected. **The question inside it went back to BVJ**:
  whether the mock's window should scale a sheet's page, as the record had it,
  and if so by taking back 47 pixels of the sides and the gutter, or with a
  floor of 75%. As built it reflows there.
  **Answered** (BVJ, 2026-12-02): “a,” which was put to BVJ as “(a) it reflows,
  as built.” Nothing changes.
- **Q341. The part being typed in keeps no page breaks until it is left**
  (d3a02d19; `src/scripts/desk/sheets/CLAUDE.md`). At true size and
  scaled, the page is drawn as pages, a part's breaks being spacers.
  Typing in a part takes its own breaks out at the first key that changes
  its words, and the part runs on where it falls, past a page's foot if
  it must, until focus leaves it; then the page is laid out again. So no
  spacer moves under the caret. An undo or a redo first takes every part's
  breaks out, because the browser's undo can reach back into a part typed
  in earlier, whose words a break may have split since (it did nothing
  there, or took back half of them, and a redo then doubled them); the
  page is laid out again before it is drawn. Meanwhile: that. Other choice: lay the page out again at
  each pause in typing, which moves words under the caret whenever a line
  crosses a page's foot. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q342. The colophon names Literata** (TY-11, SH-16; `src/pages/CLAUDE.md`,
  "The colophon"). The page follows the code, and a sheet's words can now
  be set in Literata, which the page's test had held off it as a face no
  longer used. Its credits now name “Literata (for a sheet’s words)”
  under the SIL Open Font License, and “Why no serif for reading?” ends:
  “Serifs stay in headings, where they are short and large, and on a sheet
  made in Study whose maker chooses Literata, a serif, for its words.”
  Recommendation: as built, for BVJ to read the words.
  Overtaken by Q391's answer (47b4b695): a sheet's fonts are “Body text”
  and “Heading,” Literata has left the site, and the colophon no longer
  names it.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q343. A chosen part's controls line: where it lies, and its size**
  (SH-08; d8d96e1a, 21549eef; `desk-sheet-page.css`). The record puts a
  chosen part's controls “in a small line at its top.” Meanwhile: the line
  floats over the part's top edge, never in the flow, so choosing a part
  moves no words and the page breaks where print breaks it. Since the
  formatting bar came (11b, 21549eef) its buttons are the kit's 36px, as
  the bar's are, so the line is 46px tall with its edge and reaches past
  the 14pt gap between parts to cover about the last line and a half of
  the part above while the part is chosen; a question's “Lines to write
  on” sits level with the line's other controls, so its line is no taller.
  A passage's Blanks and Footnotes open from it as floats, down over the
  chosen part's first lines. Other choices: the line in the flow at the
  part's top, which pushes the part and everything after it down whenever
  a part is chosen, so the page's breaks move with the choosing; or the
  Sheets' own buttons, about 27px tall (the ↑ ↓ × icons 26), as before
  11b, which make the line about 37px and cover about one line above.
  Recommendation: over the part, as built, at the kit's 36px, so the
  page's two bars share one size (the bar's looks are Q346).
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built: over the part, its
  buttons the kit's 36 pixels since.
- **Q344. The page's title and subtitle have no field's edge** (SH-01;
  d8d96e1a). Meanwhile: both are text fields drawn as the paper's title
  and subtitle, with no edge at rest, when pointed at, or with focus;
  focus shows as the head's green bar, as a chosen part's does, and an
  empty one shows its prompt in the third ink (“Title,” “Subtitle, such as
  your group and the date”), which the paper doesn't print. Other choice:
  the kit's field edge when pointed at and with focus. Recommendation: as
  built, since the page is the page as it prints, and a part's words draw
  no edge either.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q345. Where the page still prints otherwise** (SH-01, SH-04; d8d96e1a,
  d3a02d19, 330e4d72). The page is drawn as pages broken where print
  breaks them, but it drew four things otherwise than the paper prints
  them: a passage's footnotes (every letter in the words, the list in the
  Footnotes float, where the paper prints the chosen notes under the
  words, at 9.5pt under a rule, with only their letters); the key terms
  box (a row for each term with its box, its Greek, and a Glossary link,
  where the paper prints “Key terms” over a plain list of the chosen
  ones); the credit (the paper ends with the credit line, the chapters'
  addresses, and the “as of” line); and blanks and empty parts. The
  recommendation was to draw the first three as the paper does and keep
  the blanks as highlights and an empty part's prompt, since a blank's
  words are the passage's own, chosen by selecting them, and a leader
  needs a place to type.
  Meanwhile: the first three are drawn as the paper does, as recommended
  (330e4d72), the footnotes' boxes staying in the passage's Footnotes
  float and the key terms' in a Terms float on the box's controls line.
  With them the page took the paper's own line heights and spacing, which
  it had copied wrong (a part's text at 1.45 for the paper's 1.55, its
  paragraphs and headings spaced otherwise, and a passage's words at the
  cards' 1.65 for the paper's 1.45); the leader's words onto the
  subtitle's line; the Leader only tag as the paper's; and print's
  orphans and widows in the paginator (three lines at least on either
  side of a break, as print.css keeps them). A last verse's closing note
  had gone unprinted, on paper too (`passageWords`), and now prints.
  Measured against the paper's own layout on Letter, every heading,
  paragraph, and item lies where the paper's does, to the pixel; against
  PDFs of a four-page check sheet (James 2, Letter and A4, both copies,
  with and without a blank), every break falls where the PDF's does. What
  still differs is where the leader types, which the paper doesn't print:
  - **An empty answer**: its label and box, about 62px each. The check
    sheet's leader's copy, with two questions unanswered, runs to a fifth
    page on Letter, where its PDF has four.
  - **An empty part's prompt**, and on the participant's copy an empty
    subtitle's.
  - **A blank**, a highlight over its words (on the participant's copy,
    the words in white over a line as wide as they are), where the paper
    prints a line at least 6em wide: on A4 the lines beside the check
    sheet's blank wrap otherwise on the participant's copy, so one break
    falls between the same two lines a word or two apart.
  - **A title or subtitle long enough to wrap** on paper, since each
    field holds one line; and a browser without `field-sizing` puts the
    leader's words on a line of their own.
  /sheets' own copy, narrower on the screen than its paper, breaks
  elsewhere until 11d brings a sheet's address to Study (ST-14). Other
  choice: an empty answer takes no room until opened from its question's
  controls line, at the cost of the template's cue until it is.
  Recommendation: as built, since the leader needs the place to type and
  its cue, and a sheet whose answers are written breaks as its paper
  does.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q346. The formatting bar's looks** (SH-10 to SH-15, ST-60; 21549eef;
  `sheet-text.js`, `desk-sheet-page.css`, `desk.css`). The record says
  what the bar holds and where it sits, not how it is drawn. Meanwhile:
  - **Bold and Italic are their words**, each in its own style, since the
    kit lets no icon stand alone but search, close, back, forward, and
    more, and a typed B or I would be a glyph standing in for one. Link is
    the link icon and its word.
  - **Paragraph ▾ names the block the cursor is in** (“Heading ▾”), as
    wide as its longest name, so the bar never shifts as the cursor moves.
  - **More formatting opens as four columns and a foot**: Underline,
    Strikethrough, Superscript, Subscript, and Alignment; Font and Size;
    Text color; Background; then Horizontal line and Clear formatting. The
    record's “Style (font, size, text color, and background)” is there as
    its four groups, with no line of its own opening another menu. It is
    550px wide, every line in view in a 1440 by 900 window; in a shorter
    one it scrolls inside itself, as every menu does.
  - **A line that can't be used says why** beside it (Indent and Outdent:
    “Only in a list”), as the site's other menus do.
  - **Ctrl+K or Link puts the link form in the bar's place**, and Escape
    goes back to the words.
  - **Where it sits** (ST-60): over the part, at its left edge, just above
    the controls line, both at the kit's 36px (Q343). While a part has the
    cursor the two cover about 100px above it, about the last three lines
    of the part before at 12pt. A part taller than the window has its bar
    at its top, out of view while writing near its foot; Tab from the
    words still reaches it.
  Other choices: the bar over the line being written, following the
  cursor, which covers the lines just above the caret rather than the
  part before, and moves as the reader types; the letters B and I for
  Bold and Italic, which would need an exception to the kit's rule for
  icons; and Style as one line in More formatting opening a menu of its
  own, a step more to a font or a color. Recommendation: as built.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q347. The Add row's typed “+”** (SH-26; cb81ec46; `add-bar.js`). The
  record lists the Add row as “Passage…, Text, Question, From my notes…,
  Space to write, Page break, and Key terms,” and “Controls” stops typed
  glyphs from standing in for icons, while the set has one for this, New
  (Lucide's plus). Meanwhile: each button keeps the typed “+” it had
  (“+ Passage…”), as do the gap's “+ Add,” a collection's “+ Heading,”
  and the Greek builder's “+ Another word.” Other choice: the set's New
  icon before each word, in all four at once, the help page naming the
  buttons without the “+.” Cost: four files, their tests, and the help
  page's names. Recommendation: the New icon, since the set has it and the
  record keeps typed glyphs from standing in for icons, built in all four
  once BVJ says.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” Built (ec0b10d5): the New icon
  before the word in the Add row, the gap's pills, and the Greek builder's
  Another word.
- **Q348. More's lines, and how they behave** (SH-25; dab8ce83;
  `sheet-row.js`). The record lists More's lines “as drawn” (Copy, Save as
  ▸, Show QR codes, Import, Save as template, and the paper), then the
  text size and Add answer key, which the drawing left out. Meanwhile:
  - **Grouped**: Copy and Save as ▸; Show QR codes, and on the
    participant's copy Add answer key; the Paper heading over US Letter
    and A4, then Text size ▸; and after a rule Save as template, last, as
    E208 put it after the sheet's other commands. Import joins with 11d.
  - **Save as ▸ is “Save leader's copy as”** (or the participant's), its
    documents and its slides under two headings, as /sheets' Save as is.
  - **Text size ▸ opens its five sizes as choices** beside More, 11 pt to
    “18 pt (large print),” with “12 pt (standard)” among them, and the
    line names the size chosen (“12 pt”).
  - **A switch or a choice keeps More open** (Show QR codes, Add answer
    key, the paper, a size), so the reader sees it take; an action closes
    it.
  - **A scroll inside the sheet's desk leaves More open**, since its
    button doesn't move; a scroll of the page or of anything holding the
    row closes it, as E179 closes a menu fixed to the window.
  - **Add answer key's note stands on the desk above the page** while the
    key is on and the participant's copy has blanks, where /sheets' editor
    has its size row.
  Other choices: the drawing's order, with the text size and the answer
  key after it; and the paper as a submenu, as Save as and Text size are.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q349. What left Study's sheet row** (HD-21, ST-59; dab8ce83). Before
  11c, a Sheets pane's head had “All sheets,” Present, “Print or share,”
  “Open on its own page,” and Save as template. Meanwhile: the row is the
  record's (its name, Print…, Share…, Present, and More), so “All sheets”
  and “Open on its own page” left it. The sidebar's Sheets and the title
  row's “Sheets ▾” list the other sheets and end in “All sheets” (/sheets),
  and a sheet's pane shows the list only when its sheet is deleted, here or
  in another tab. The commands act in place, so nothing needs the sheet's
  own page. “Saved” sits beside the copy tabs, where ST-59 puts it, though
  HD-21's list names it in the row. Other choice: keep “All sheets” on the
  row until 11d decides where the list lives. Recommendation: as built,
  11d's addresses (ST-14) settling the list.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  Reversed in part by E285 (BVJ, 2026-12-08): the row opens with ‹, “All
  sheets,” since the sidebar and the title row's menu weren't an obvious
  way back.
- **Q350. Save as template's short reasons** (dab8ce83; `keepShortWhy` in
  `sheet-editor.js`). When Save as template can't be used, More shows why
  beside its line in a few words, where /sheets' button gives a sentence
  as its description (`keepWhyNot`). Meanwhile: “Made with a newer version
  of Study,” “The tour's example sheet,” and “Needs more than passages,”
  as a dimmed pane count says “Needs a wider window” (“Panes of tabs”).
  Other choice: /sheets' whole sentences under the line, which make More
  wide or tall for one line. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q351. The lists' places and their addresses** (ST-14, HD-18, NB-11;
  f8017c62; `desk-study.mjs`, `place-pane.js`). The record has the
  sidebar's “All sheets” and “All collections” open lists of their own,
  and ST-14 brings /sheets' and /collections' addresses into Study, but it
  names no address for a list. Meanwhile: each list is a place of Study,
  with a kind of its own (`sheet-list`, `collection-list`) and an address,
  `/study/?sheets` and `/study/?collections`, which the header's “Sheets”
  and “Collections” open. A list keeps nothing (no tabs, no count), as the
  Trash keeps none, so it is drawn again from its address. A sheet or a
  collection opened from it becomes the place in the same pane, and Back
  is the list again. `&new` opens a list with its templates, or with its
  New collection form. Other choice: a list as a view inside a sheet's or
  a collection's place, with no address, as it was before 11d.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q352. A place whose sheet or collection is gone** (ST-14; f8017c62,
  1bafe95a). A sheet or collection can be deleted in another tab, and an
  old link can name one long gone; since /sheets and /collections forward,
  such links land in Study. Meanwhile: a sheet's place shows the list of
  sheets in its pane, and the line names the group alone; a collection's
  place says “Collection not found,” with “All collections” above it, and
  the line and the tab's title still call it “Untitled collection.” Both
  keep the id in the address. Other choice: either place becomes its list
  (`/study/?sheets`, `/study/?collections`), replacing the address, so a
  reload and Back show the list too. Recommendation: the other choice, built
  with 11e's collection place, so the two are alike. **Built in 11e**
  (ea0d3ed5): the other choice. Either place becomes its list, keeping its
  pane, in the same history entry when the record can't be shown (deleted
  here or in another tab, an old link's, the two-tab question's Cancel),
  and as a new entry when the reader pressed “‹ All collections.” A record
  never shown says so on the undo bar (“That collection isn’t in this
  browser’s notebook. It may have been deleted.” and a sheet's the same),
  and a Delete in its place leaves the bar its Undo.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q353. What /sheets still hosts** (ST-14, SH-40, SH-42; 1bafe95a;
  `sheets.astro`, `sheet-page.js`). ST-14 moves /sheets' addresses into
  Study, but three things live only on /sheets: the presenter view's window
  (`&view=presenter`, which Present's “Presenter view” opens), the Sheets
  tour (`?sheet-tour`, which SH-40 rewrites for Study in Phase 13), and a
  shared sheet (`#share1.`, which SH-42 brings to Study on a computer, the
  next step of 11d). Meanwhile: /sheets forwards every other address before
  it draws (`data-forwarding` keeps `sheet-page.js` from writing history,
  which would cancel the forwarding). The tour runs on /sheets' old views,
  as it did, and ends in Study's list; the tour's offer on a first visit,
  which came with /sheets' list, waits for Phase 13. Other choices: keep
  /sheets whole until Phase 13, with two editors meanwhile; or give the
  presenter's window a /study address now. Recommendation: as built, the
  presenter's window and a phone's shared sheet (11f) staying on /sheets
  for good, since neither needs Study's panes. Done in Phase 13 (b41f38f8):
  the tour runs in Study's list, /sheets' own list, editor, and versions
  view are gone, and nothing offers the tour (NX-18); /sheets keeps the
  presenter's window and a phone's shared sheet.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q354. A collection's Print waits for 11e** (ST-14; 1bafe95a;
  `collection-pane.js`, `collection-view.js`). The collections page had
  Print, and Study's collection place had “Open on its own page” (a new
  tab) where Print would be, since a print from Study prints Study's page.
  With /collections forwarding to the place, that link would come back to
  Study. Meanwhile: the place's buttons are Add, Add to sheet…, Rename…,
  and Delete, with no Print, and the help page says nothing of printing a
  collection. The page's code (`collection-page.js`, `desk-gate.js`'s
  `[data-collections-page]` branch, `styles/pages/collections.css`) stays,
  reached only by its tests, until 11e takes what it needs and removes the
  rest. Other choice: keep /collections/?id= as a page for printing alone,
  which the place's Print opens in a new tab. Recommendation: as built,
  11e printing a collection from its place as a sheet's Print… does.
  **Built in 11e** (870c610f): Print…, between Rename… and Delete as on
  the old page, prints the collection alone, as a sheet's Print… prints
  its copy (`collection-print.js`, through `printLook`): its name across
  the head, the credit line across the foot, every passage and pinned
  footnote whole, and none of the controls. The help page says again that
  a collection prints. The page's own code went in 11e (aafe1a66):
  `collection-page.js`, `desk-gate.js`'s branch,
  `styles/pages/collections.css`, and the host's fields only the page
  used.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q355. “Open sheet”** (CT-05; 1bafe95a; `sheet-link.js`,
  `search-sheet.js`). The undo bar's link read “Open the sheet,” and
  /search's line, after its Select added to a sheet, offered “Open the
  sheet” (on /sheets) or “open it in Study.” Meanwhile: “Open sheet,” made
  one way (`sheetLink`), opens the sheet's place: in the same tab on
  /study, in a new tab elsewhere. /search's line has the one link, “Open
  sheet,” to Study in the same tab. “Open the collection” keeps its words
  until 11e renames a collection's commands. Other choice: “Open in Study.”
  Recommendation: as built. **Built in 11e** (18c96c00): “Open collection,”
  the undo bar's link after an add to a collection, wherever it was made
  (`collectionLink` in `add-passage.js`).
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q356. A shared link's way into Study** (SH-42; 04ed2db4; `sheets.astro`,
  `shared-sheet.js`, `desk-page.js`). A shared link is `/sheets/#share1.…`,
  the sheet itself in the fragment, which never reaches a server.
  Meanwhile: on a computer with Study's preview on, /sheets' head script
  moves the fragment into the tab's history entry, gives the entry
  `/study/?shared`, and reloads it, so the sheet never rides in Study's
  address, a bookmark, or a request, and a reload or Back still finds it.
  The line reads “Study / Shared sheet / <its name>,” with no menu, since
  the sheet is in none of the reader's lists, and the tab's title starts
  with the name. `/study/?shared` with no sheet in its entry (a bookmark,
  or the address typed) says “There is no shared sheet in this tab. Open
  the link you were sent again to see it.” A phone, a tablet, or a
  computer without the preview stays on /sheets (11f's viewer). Other
  choices: carry the fragment into Study's address
  (`/study/?shared#share1.…`), where a bookmark or a copied address would
  hold the sheet; or open it in a pane beside the reader's own place.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q357. What a shared sheet shows** (SH-25, SH-37, SH-42; 04ed2db4;
  `sheet-editor.js`'s shared mode, `sheet-row.js`). Meanwhile: read only
  and never written; a participant's share shows the participant's copy
  alone, a leader's both copies. “Shared with you.” stands above the page
  where a sheet's template description would, saying which copy it is and
  that it isn't in the reader's notebook until imported. There is no
  License card (the commercial check is the sharer's) and no add row;
  parts show no drag grip, and the page no word on the gaps' keys. The row
  has Print…, “Import into my notebook” (its one filled button, where
  Share… and Present stand on the reader's own sheets, both waiting for the
  import), and More, without Add answer key (a share brings its key or
  not, E122), Text size, or Save as template, which change the sheet or are
  the reader's own to add, and without “Import a sheet file,” beside the
  row's Import. SH-37's “my” stays, as its own words, though CT-04 keeps
  “My” out of labels. Other choices: Present a shared sheet as it is, read
  only; or Text size for this tab alone. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q358. After Import** (SH-37; 04ed2db4; `desk-page.js`'s `onImported`).
  Meanwhile: Import opens the copy's own place in the same history entry,
  so Back doesn't return to the read-only sheet, whose Import would make a
  second copy; it says “Imported into your notebook. The sheet is yours to
  change now.” and puts focus in the sheet's pane. Other choices: a new
  history entry, Back showing the shared sheet again; or focus on the
  sheet's title, to rename it at once. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q359. Import a sheet file** (SH-25, CT-05; c0e79082; `sheet-file.js`).
  A sheet file (.md) is what the Share dialog's “Export a sheet file (.md)”
  saves, for a sheet sent by email rather than as a link. Meanwhile:
  “Import a sheet file” opens one as a shared link opens, in Study's shared
  place, in a history entry of its own, so Back returns. It stands at the
  head of All sheets beside New sheet…, in a sheet's More before Save as
  template (never a shared sheet's), and in the shared place when it has
  nothing to show, with what was wrong with a file said under it. The pair
  keep their articles, as BVJ named them (2026-11-06), though CT-05 (“Add
  note,” not “Add a note”) came after; the labels test's verbs don't
  include Import or Export. Other choices: “Import sheet file” and “Export
  sheet file (.md),” by CT-05; or Import in More alone. Recommendation:
  “Import sheet file” and “Export sheet file (.md),” CT-05 being the later
  and general rule.
  Built at Checkpoint B (0b1f00d1), where the audit found the articles
  against CT-05 with the other labels; BVJ's own names come back if BVJ
  says.
  **Checkpoint B** (BVJ, 2026-12-01): “as built.”
- **Q360. The paper's parts on Study's page** (SH-06, SH-35; c0e79082;
  `sheet-page-paper.js`, `desk-sheet-leaks.mjs`). With Edit and Preview
  gone, the page being edited shows what its paper prints. Meanwhile: each
  passage's QR code under its reference, where the paper puts it, marked
  for one copy where only one prints it; the answer key as the
  participant's copy's last page, after the foot, while Add answer key is
  on; and the “what prints” notice above the page on the participant's
  copy, never on a shared sheet, worked out half a second after the sheet
  settles and at once on a change of copy. The notice names a question by
  its first six words, so a sentence that ends on one reads “A blank’s
  words also print in the question ‘What does trust do in verses….’”: an
  ellipsis, then the period inside the quote. Other choices: name a part
  by its place (“the second question”); or the notice on both copies.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q361. Study's name in a sheet file** (CT-16; c0e79082;
  `desk-sheet-share.mjs`, `sheet-share-dialog.js`). A sheet file begins with
  a few lines for someone who opens it as text. Meanwhile, they read: “A
  sheet made in Study on litbible.net. To open it, go to
  https://litbible.net/study/?sheets on a computer and choose ‘Import a
  sheet file.’” The Share dialog says the file opens with “Import a sheet
  file” in Study, and a link or file that holds no sheet says “This link or
  file doesn’t hold a sheet from Study.” Until launch that address shows
  Study only with the preview on, as /sheets did; a file saved before names
  /sheets/, which forwards there. Other choice: https://litbible.net/study/
  alone. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q362. A sheet's running head and footer** (OS-21, TY-10; 298e6ebc;
  `desk-sheet-copy.mjs`'s `pageRule` and `paperHead`, `sheet-pages.js`). A
  chapter's paper carries the passage and the translation's name across
  the head, and the page's address and the credit line at the foot.
  Meanwhile: a sheet's head is its name alone, at the top left, as an
  article's title is (Q160), its spaces evened out and cut at a word's end
  to 72 characters with “…”, so the page's number keeps its corner. The
  foot is the credit line, page 1's number over it, later pages' numbers at
  the top right. No translation's name, which the credit gives, and no
  address, since a sheet has none its reader could open. The head prints
  on page 1 too, just above the title that repeats it, as an article's
  does. Study's page draws both where they print, and /sheets' print has
  them too. Copy, the saved files, and the slides carry neither (the files
  have their page numbers, and the credit at the end). Other choices: no
  head on page 1 (an `@page :first` rule), since the title stands under
  it; the sheet's passages in the head; the head in the saved files too.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q363. The Collection tab's first line** (ST-43; 81bf5e13;
  `collections/collection-beside.js`). ST-43 words it for a sheet in the
  collection, “The collection this sheet is in,” over “Open Advent
  series,” the collection's place. A sheet's place can also hold a
  collection the sheet isn't in: a tab kept after the sheet was taken out
  of it, and later one opened beside it on purpose. Meanwhile that line
  reads “A collection this sheet isn’t in,” over the same link, and turns
  to the other the moment the sheet goes in or comes out. Other choices:
  the collection's name alone, for both; or no first line for one the
  sheet isn't in. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q364. Another sheet in the Collection tab** (ST-38, ST-44; 81bf5e13;
  `desk-collection-sheet.mjs`'s `only`, `collection-beside.js`). A
  collection can hold other sheets, and a sheet can't go onto a sheet.
  Meanwhile another sheet's row is offered as the collection's own “Add to
  sheet…” offers it: it goes on as a Leader only line naming it, “Also in
  this collection: the sheet ‘Echo study.’” The notice says why it went on
  that way: “1 part added from Works and trust. 1 sheet wasn’t added; it is
  a sheet of its own.” That notice shows only when a sheet was named or
  something was left out; otherwise what was added is only announced.
  Other choices: draw another sheet's row as this sheet's is, shown but not
  offered; or leave other sheets out of the tab. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q365. Which collection a sheet in several opens beside** (ST-41;
  `openingPlace`, built in 9d; `memberOf` in `desk-page.js`). ST-41 says
  the one the reader came from, else the one the sheet was added to last.
  A collection's members carry no date, and the record format is frozen.
  Meanwhile the collection changed last stands for it (its `modified`), so
  one renamed or added to since comes first. Checked in Chrome from each
  way in: the sidebar and All sheets the first time, a collection's place
  always, and a sheet in none with one pane. Other choice: a date on each
  member, a change to the format after launch. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q366. The Sheet tab beside a sheet** (ST-39, ST-67; 18858e3f;
  `sheets/sheet-beside.js`, `desk-sheet-from-sheet.mjs`). The record says
  only “Another sheet is there to copy from.” Meanwhile the tab is the
  Collection tab's twin: its first line, “A sheet to copy from,” over
  “Open “Echo study”,” the other sheet's place; its rows the other sheet's
  parts in its order, each cut at three lines, with a small line naming
  the part as the page does (“John 3:16–17 · Passage · 2 blanks”); and
  what is chosen goes on by “Add to sheet” or a drag, as copies under new
  ids, in the other sheet's order. A part already on the sheet word for
  word isn't added twice, and a second Key terms box never is. The tab
  changes nothing in the other sheet, which is edited in its own place, so
  no sheet is edited in two panes at once. Other choices: a second editor
  beside the first, as the Sheets pane was before 11e, which edits one
  sheet in two places at once; or the other sheet's page drawn read only,
  its parts chosen on the page. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q367. How “Sheet…” and “Collection…” choose** (ST-36, ST-53; Q312;
  792decca; `chooseHere` in `desk-page.js`). Q312 recommended a list of
  the reader's sheets or collections in the pane. Meanwhile each opens the
  window “All sheets…” opens (E154) under the control pressed: every sheet
  but the place's own and the templates, or every collection, the one
  changed last first, each with the date it changed, under a filter box.
  The one picked opens in that pane, or comes forward where it is open
  already. One window serves both ways in, the empty pane's list and
  More's “Open in this pane,” which is a menu. With none to list, the bar
  at the foot says so (“You have no collections yet.”) and no window
  opens. Other choices: the list drawn in the empty pane itself, which
  More's menu can't hold; or a menu of the five changed last and “All
  sheets…,” as “Add to sheet ▸” has. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q368. “My order”** (CT-04; 18c96c00; `ORDER_NAMES` in
  `collection-view.js`). A collection's order switch read Bible order, By
  type, and My order, the last the order the reader arranges. CT-04 takes
  “My” out of every label but names nothing for this one. Meanwhile: “Your
  order,” after “Your templates” (cb81ec46) and the change notice's “Your
  note” (9e), lowercase inside a sentence, as sentence case has it: the
  undo bar's “Luke 1:46–55 moved in your order.” and “… moved. Your order
  now starts from Bible order.” The record, the code (`mine`), and the
  docs keep the name My order. Other choices: “Arranged” or “Own order,”
  which name no one; or “Custom.” Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  **Overtaken** (BVJ, 2026-12-12, approving BDR's #861; STUDY-DESK-FIXES.md
  E323): the switch is “Sort by,” and its choices are the apps' Notebook's
  names, Custom, Newest, Book, and Entry type; the bar says “… moved. Now
  sorted by Custom, starting from Book.”
- **Q369. Which part of a collection's line is its menu** (ST-66, HD-18;
  53364dcf; `drawTitle` in `desk-page.js`). ST-66 makes the old tab's
  menu the place's title, “whose name is still a menu (another, a new one,
  or all),” and HD-18 has “Collections ▾” list the reader's collections.
  Meanwhile, as a sheet's line has been since 9d: “Study / Collections ▾ /
  Lima readings,” the group the menu (the other collections kept most
  recently, New collection…, and All collections, each opening here) and
  the name the place, plain. Other choice: the name the menu (“Lima
  readings ▾”), with “Collections” a link to the list. Recommendation: as
  built: one menu, where HD-18 puts it, on a sheet's line and a
  collection's alike.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q370. What a plain press does in the lists of sheets and
  collections** (NB-11; ac454024; `choose-rows.js`, `my-sheets.js`,
  `collection-list.js`). NB-11 has those lists “work the same way” as the
  Notebook's, where a press chooses a row (NB-08) and the commands act on
  what is chosen (NB-09, NB-10). But a row there is a place to open, as
  its name was, and a press that only chose would leave no plain way in.
  Meanwhile: a plain press, or Enter, opens the row; Ctrl or ⌘ and Shift
  choose, as Space and Ctrl+A do from the keyboard, and Escape clears.
  While any are chosen, the head row holds “N chosen,” the commands, and
  Clear: for sheets Duplicate (one sheet), Add to collection… (sheets
  alone), and Delete…; for collections Delete…. A row keeps no buttons of
  its own, and a collection's things keep their moves and Remove, which
  NB-11 doesn't reach. Other choice: a press chooses, as in the Notebook,
  and a double-click, Enter, or an Open command opens. Recommendation: as
  built: opening is what a reader comes to these lists for, and choosing
  is one key away.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q371. The phone's filled button** (SH-45, ST-58; e310a320;
  `sheet-page.js`). Study's row fills Present (ST-58: “Print…, Share…, a
  filled Present, and More”). BVJ's layout A for a shared sheet on a phone
  (Audit 6, NB6-8, 2026-11-08) has Present, Print, and Share… in one row,
  and Share… was its filled button. Meanwhile the phone keeps layout A's
  order and its fill, in the kit's buttons: Present and Print… plain,
  Share… filled. Someone opening a shared link on a phone is most often
  reading it or passing it on; presenting from a phone means mirroring its
  screen (“Shared sheets”). Other choice: fill Present, as Study's row
  does. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q372. Where the phone's copy tabs sit** (SH-44; e310a320; `copyTabs`
  in `sheet-page.js`). Layout A put the Version choice (“Which copy”) first,
  above Present, Print, and Share…. Meanwhile the copies are the kit's tabs
  directly over the paper, which is their panel, as Study's copies bar sits
  over a sheet's page, and a participant's link names its one copy there
  too. “What to share” (a leader's link only) stays above the buttons it
  governs. So the order is the notice, “What to share,” the three buttons,
  the copy tabs, and the paper. Other choice: layout A's order, the copy
  tabs first. Recommendation: as built: tabs sit on what they switch, and
  the buttons part the two rows that name the same two copies.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q373. How the merge stays unseen until the launch** (BVJ,
  2026-11-30; BP-31; "Branch, preview, and launch"). Featherboa, Study,
  and accounts go public together on the day sync launches, and merging
  should change nothing for most visitors before then. Merging to `main`
  publishes (the Pages project builds `main` for litbible.net), and the
  branch replaced today's site rather than sitting beside it behind a
  switch (question 1), so there are two ways:
  1. **Wait to merge.** The pull request, reviewed at Checkpoint B, stays
     open until the launch day and keeps taking in `main`; its merge is
     the day's first step. No new code. Testers see the new site on the
     branch's preview address, and Study there with `?desk=on`.
  2. **Merge sooner, behind the preview.** Today's site stays in the code
     beside Featherboa until the launch (the branch changes some 440 of
     the site's own source files), both built together, with something
     choosing a whole page by the preview switch: a small Cloudflare
     function reading a cookie (a second cookie, which `/privacy`, the
     LSC mirror's file, would have to name), or a service worker for
     testers alone. Two or three sessions to build and check, every change
     to today's pages made twice until the launch, and the copy and the
     chooser removed on the day. It lets other work build on Featherboa
     sooner, and testers use litbible.net itself.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).

  BVJ: “I suppose we could just wait to merge it,” asking what about six
  weeks of waiting would risk. **The risks of waiting**, each with what
  keeps it small:
  - **`main` moves under the branch.** The sync's steps, BDR's work, and
    fixes land on `main` meanwhile, some in files the branch rewrote
    (Study's frame, its help page, and `Layout.astro`). Each merge keeps
    `main`'s behavior, as each phase's has, but a fix in a rewritten file
    can merge without a conflict and still be lost. Kept small by merging
    `main` every week rather than once a phase, running the whole suite
    each time, and checking each of `main`'s commits since the last merge
    against the branch.
  - **Study's interface work done twice.** A change to Study on `main`
    (the sync's words or controls) is made in today's frame, which never
    goes public, and carried into Featherboa's at the next merge. Kept
    small by doing Study's interface work on this branch or on branches
    cut from it, and keeping `main`'s sync work to the service and the
    reference.
  - **The new site and real accounts meet first on the launch day.** The
    notebook service takes only `https://litbible.net` (and, on its
    preview, `http://localhost:4321`), and passkeys and the Turnstile
    widget belong to `litbible.net`, so the branch's preview address can't
    sign in or sync. Kept small by running the account file's rig (a local
    service, a built `dist/`, and a stand-in passkey;
    `src/scripts/desk/account/CLAUDE.md`) on the branch, and by a
    rehearsal of "At launch" on a copy of the branch. Closer still, an
    address under litbible.net pointed at the branch's preview for the
    last weeks, if Pages allows it for a branch (BVJ's DNS and Pages
    settings, and the service's and Turnstile's lists of hosts).
  - **One large launch day**: the merge, Study's switch, accounts, and
    sync together, so a fault is harder to place. Kept small by that
    rehearsal and a known way back: Pages can return the site to the
    previous deployment at once, and the merge commit can be reverted.
  - **Testers' notes stay where they were made.** A notebook belongs to one
    address, so what testers make on the preview address doesn't come to
    litbible.net; they back it up there and import it after. Notebooks
    made on litbible.net with the preview on open in the new frame on the
    day, since Featherboa keeps the record format.

  Meanwhile the build goes on (BVJ: “After you weigh in, keep going with
  the build”) as if the merge waits, so Phase 14 builds nothing until BVJ
  answers. Recommendation: wait to merge. A
  few weeks of keeping the branch current costs less than building a
  second copy of the site and taking it out again, and the launch then
  changes the site in one step that can be undone at once.
  **BVJ** (2026-11-30, that evening): wait to merge, and the merge is the
  launch, the new site's and by default Study's public beta's (the two
  messages are quoted under "Branch, preview, and launch"). Answered; the
  risks above stand, each kept small as it says, the weekly merges of
  `main` first. How a later staging stays cheap is Q375.
- **Q374. Study's own rules that no phase redrew are still off the
  tokens** (SZ-12, SZ-01 to SZ-10; `test/featherboa-sizes.test.js` and
  `test/featherboa-spacing.test.js`, their `LATER` and `LATER_RULE`).
  Phases 9 and 11 redrew Study's panes, frame, a sheet's page, the
  paper, and present mode onto the tokens, but much of `desk.css` (what a
  tab shows: the LIT's text, Notes, This verse, the cards and windows)
  and Study's rules elsewhere were never a phase's to redraw. At Phase
  11's close (eae8e176) they set 257 text sizes off the ten and 607
  spacing values off the nine steps: `desk.css` 183 and 443,
  `global.css`'s Study rules 28 and 38, `pages/sheets-page.css` 12 and 44
  (with 3 radii; it goes in Phase 13), `desk-help.css` 11 and 28,
  `desk-search.css` 10 and 31, `desk-sheet-view.css` 6 and 10 (the
  Sheets' buttons' size among them), `desk-sync.css` 4 and 9, and a few
  in `desk-tab.css`, `search.css`, and `pages/desk-page.css`. No shadow
  is off (the shapes test reads Study's rules already). The question is
  whether they come onto the tokens before the launch, in one pass BVJ
  first sees at Checkpoint B. What the run does meanwhile: plans that
  pass at the end of Phase 13 (its last bullet), once Phases 12 and 13 have redrawn the Greek's
  rules and the tours', each value to its nearest step (a tie to the
  smaller, as Checkpoint A did for the public pages) and each size to its
  role (a panel's name Label, a caption Small label, fine print Margin, a
  card's title Subhead), checked at 1440 in both themes and at Extra
  large in OpenDyslexic, emptying both tests' lists. Other choice: leave
  them until after the launch, which keeps those parts of Study as they
  look today and leaves SZ-12 and the ten sizes unmet there; or bring
  them on part by part as each is touched, which leaves the tests' lists
  standing. Recommendation: the pass after Phase 13, so Checkpoint B
  sees Study whole on the tokens.
  Done at the end of Phase 13 (434920c7): every value in `desk.css`,
  `desk-search.css`, `desk-sheet-view.css`, `desk-tab.css`,
  `pages/desk-help.css`, and `global.css`'s floating windows to its
  step or its role, keeping its multiplier (the Display tray's, a sheet's,
  or a pane's), checked at 1440 by day and by night and at Extra large in
  OpenDyslexic. What a reader sees move: Study's panes and the Notebook
  panel are 16px (15), as are the rows of Notes, This verse, and its
  Footnotes (14); every button, tab, and menu row is Label, 14.5, the
  footnote Pin and a note's flags among them (12); the titles of windows,
  notices, and the tours, and the Notebook page's headings, are Subhead,
  21 (15 to 24); a sheet's title is Heading, 28 (24); the help page's
  title is Title, 48 to 62 (36 to 48). A sheet's paper keeps its own
  measures. Ten values that aren't gaps keep theirs, each with its reason
  in the spacing test's `EXEMPT`, the 14px between a footnote's Pin and
  its note among them (`PILL_OFFSET`, E83). Both tests' `LATER` now hold
  only the sync's stylesheet (Q135), and for spacing print and the tokens.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q375. Keeping a later staging cheap** (BVJ, 2026-11-30, that
  evening; Q373; BP-32). The merge opens the new site and Study's public
  beta together by default, and BVJ may still choose another staging
  later: the site shortly before Study and accounts, all three at once,
  or three stages, each launching separately. What the run does: Phase 14
  builds Study's opening as one commit, the phase's last, so opening Study
  after the site is that commit's revert before the merge, and the commit
  again on Study's own day; accounts open by their own change whatever
  the staging. Other choice: a switch in the code that the pre-paint
  script and the gates read, which every reader of the stamp would then
  check and a later change would remove. A staging with the site first
  brings back a reader question 3 said would never exist, a computer with
  the new site and no Study, for whom nothing is designed: it gets what a
  computer with the preview off gets on the branch today, which
  Checkpoint B would then check from 1100px to 1440px. Recommendation: one
  commit, and the default as BVJ set it.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q376. "In the LIT here" outside the glossary's words** (GK-11,
  GK-13; 6f690440). The record says the row "stays hidden" outside the
  glossary's words, and the ledger had asked whether that hides the whole
  row, footnote letters included, or only "rendered here as." What the
  run does: only the glossary's line goes, so the row hides when it holds
  nothing. A word outside the glossary on a verse with footnotes shows
  “Footnotes on verse 1: a” (John 1:1's ἀρχή), and one on a verse without
  shows no row. The letters are the LIT's own reasons, which the
  Dictionary's line points to (“The LIT’s footnotes give its reasons.”),
  and each opens This verse; hidden, most words' cards would lose them.
  Other choice: the whole row hidden outside the glossary's words, so most
  cards hold Form and Elsewhere alone and the letters show only beside a
  glossary word; one condition in `tab-greek.js`. Recommendation: as
  built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  Replaced by Q454 (BVJ, 2026-12-02): the letters are gone, so the whole row
  is hidden outside the glossary's words.
- **Q377. The transliteration is made in the browser** (GK-09, GL-18;
  6f690440). The record says one rule makes the card's “λόγος logos” when
  the site is built, matching the glossary's. What the run does:
  `glossaryTranslit` (`src/lib/greek-translit.mjs`, pure, 1.5 KB gzipped
  before minifying, loaded with the Greek tab) spells the dictionary form
  as the card draws, and `test/greek-translit.test.js` holds it to every
  transliteration the glossary writes by hand (`LEMMA_WORDS`) but the four
  that spell a headword in English or quote a form. Made at build time, it
  would be a field in `public/greek/`'s committed data, which `npm run
  build:greek` writes from the Greek sources outside the repo, and which
  the run doesn't regenerate. Search's lines keep SBL's spelling, so a
  Search tab beside the card can say “ψυχή · psychē” where the card says
  “ψυχή psuche”; one style across the corpus is an open item in
  `STUDY-DESK.md`. Other choice: add the field at the next `build:greek`
  and have the tab read it, the rule moving into the build.
  Recommendation: as built, and into the build the next time
  `public/greek/` is regenerated for its own reasons.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q378. The Dictionary last on the card** (GK-08, GK-14, GK-17, GK-18;
  6f690440). The record lists the card as the word, Form, In the LIT
  here, the Dictionary, then Elsewhere, “Find this word ▾,” and “Add
  note.” What the run does: the Dictionary comes last, after Elsewhere and
  the two buttons. Its entries are long (λόγος's UBS entry alone is five
  times the card's height at 1440, and STEPBible's carries the full LSJ
  under its brief one), so in the record's order Elsewhere and the
  buttons would sit under it, out of sight. The card scrolls on its own,
  under the line that resizes it (GK-29). Other choice: the record's
  order, the Dictionary third; one move in `tab-greek.js`'s markup.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  Revised by Q490 (BVJ, 2026-12-07): the Dictionary follows “In the LIT
  here” again, Elsewhere's row goes, and the two buttons sit in a strip
  at the card's top, so nothing is left under the Dictionary.
- **Q379. Labels that keep their article** (CT-05; AC-01, AC-21;
  b71e93e1, 51a00fd7). CT-05 drops the article after a label's verb, and
  the labels test allows six by their exact text: the empty state's “Open
  a chapter and mark a verse” and “Start a sheet from a template,” which
  are AC-01's own words; and the account's “Create an account,” which
  /privacy quotes, and “Start a new notebook,” “Show a code for the new
  device instead,” and “Make a new recovery code,” which the encryption
  spec and the apps' file quote. The account's “Add a device,” a heading
  and the connect page's title, became “Adding a device.” Other choice:
  drop the articles (“Open chapter and mark verse,” “Create account”), and
  change the documents that quote the account's four in the same step.
  Recommendation: AC-01's two as the record words them, and the account's
  four with the rest of the account's words in step SK5 (Q382).
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
  **After SK5** (2026-12-15): step SK5 left all four as they were, and
  /privacy and the help page still quote “Create an account.” Put to BVJ
  with Q382's list, who asked whether they are on buttons or in headings:
  three are buttons (“Create an account,” “Show a code for the new device
  instead,” “Make a new recovery code”) and “Start a new Notebook” is a
  heading, over the button “Ask to start a new Notebook.”
  **Answered** (BVJ, 2026-12-15): “Yes, drop it.” The three buttons read
  “Create account,” “Show code for new device instead,” and “Make new
  recovery code,” the last beside “Make new code” and “Make recovery
  code,” which never had one; the heading keeps its article, since the
  rule is for labels. /privacy and the help page quote the first and
  change with it. The encryption spec and the apps' file name the steps
  in their own words (“Make a new recovery code”), and stay.
  **“Create account,” not “Sign up”** (BVJ asked what Claude thought of
  “Sign up,” 2026-12-15, and answered “Keep Create account”): the button
  sits beside “Sign in with a passkey,” under the heading “Sign in,” and
  “Sign up” differs from those by two letters, harder still for a screen
  reader's listener or voice control; “Sign up” is the site's word for
  the email list (Courses), and an account asks for no email; and the
  sentences around the button all say “account.”
- **Q380. The tours' ways in** (SH-40, NX-18, Q268; b41f38f8). The Sheets
  tour starts from the list's “Take the Sheets tour,” from `?sheet-tour`
  on /study (/sheets forwards its own), from the help page, and from the
  Study tour's Sheets card. The Study tour's Notes and Sheets cards open
  their tours in a new tab, since one tour runs at a time and ending
  Study's to start another would lose its place. Other choice: the card
  ends Study's tour and starts the other in this tab. Recommendation: as
  built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q381. New words for BVJ to read** (Phase 13; CT). /sheets, for an
  address it can't place (a presenter's window naming no sheet) or where
  Study isn't on: “Your sheets are in Study, under All sheets.” (“All
  sheets” a link to the list). The presenter's window in a browser that
  keeps no notebook: “This browser isn’t letting the site keep a
  notebook, so the presenter view can’t find the sheet. Private windows
  sometimes don’t. Present from a regular window.” The tours: Study's
  parts “What's in Study” and “Study's commands,” and the notebook tour's
  “The verse menu” and “Writing a note” (once “Open the menu” and “Write a
  note,” CT-05). Recommendation: as written. **Corrected in Phase 14**:
  “Your sheets are in Study” is for an address /sheets can't place where
  Study runs; where Study isn't, /sheets said the preview's line, and
  since the opening (9a2057bc) it says /study's sentence with the two
  stores (Q387).
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As written.
- **Q382. What waits for step SK5's words** (AC-24). The drafts the run
  wrote or kept for SK5 to settle: the empty state's foot, “To keep it in
  step across your devices, set up an account or sign in.” (AC-04); the
  account's four labels that keep their article (Q379); AC-09's sentence
  on the sign-in screen, which waits for SK4 too; the account page's two
  lines for a phone, which end in SM-09's sentence; /privacy's four “Study
  Desk” and the Terms' two (CT-16, Q329); and the help page's account and
  sync lines, the Study tour's sync card, and Study's settings (AC-24's
  “Settings tab” is All settings, /settings, since Phase 9).
  Recommendation: SK5 takes this list as its own.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” Step SK5 takes the list.
  **After SK5** (2026-12-15). Step SK5 was written on `main` (ec2b82c5,
  2026-12-14) without this list, and merged here (ab5b0301). Each draft,
  beside what it wrote:
  - **Unchanged, and held true at either setting** by SK5's test
    (`test/desk-spare-key-words.test.js`): the empty state's foot, and
    the account page's two lines for a phone.
  - **SK5's own words now**: the help page's account and sync lines,
    carried to `study/help.astro` in the merge, and the notebook tour's
    “kept” card (the “sync card” above), whose linked form ends “Your
    account page says whether end-to-end encryption is on.”
  - **Gone**: Study's settings, since All settings retired (Q492); its one
    account line is the Back up window's, which the same test holds.
  - **Replaced**: AC-09's sentence was never used. The sign-in screen says
    step SK4's (BVJ took it as written, 2026-12-14) with SK5's “LIT
    Bible.” The draft's “encrypted on our service” and “we never read”
    are what SK5's rule rules out.
  - **Counted again**: /privacy had six “Study Desk” (one broken across
    two lines, which the labels test can't see) and one “Read View”; the
    Terms had one “Study Desk.”
  **BVJ's answers** (2026-12-15), to a list of seven:
  - **“Notebook” takes its capital on /privacy and the Terms** (“yes”): 79
    on /privacy, its description's among them, and 19 on the Terms, with
    its two descriptions and its heading, “Your Notebook is yours.” Names
    alone, so neither effective date moves.
  - **“Study” for “the Study Desk”** (“yes”), each reworded as put:
    “Study: On a computer, Study, the site's study tools, keeps…”; “what
    you keep in Study itself”; “Study's settings”; “the Study tour”; “the
    apps, and Study all work without one”; and on the Terms “What you
    write in Study or the apps.”
  - **/privacy's paragraph on Study** (Q385; “yes”): the run's draft with
    those names, and “A backup you make from the Back up window.”
  - **The three retired keys in one line** (Q294; “yes”).
  - **`lit-desk-read-highlights`**: offered a line without “Read View,”
    BVJ asked: “is there a way to just remove that since it's obsolete and
    then it won't need to be mentioned?” There is, and it is Q88's yes of
    2026-11-28: the key left the code and its line left /privacy.
  - **The four labels that keep their article** (Q379): BVJ asked whether
    they are on buttons or in headings. Three are buttons, and lose it
    (“Yes, drop it”); the heading keeps it.
  - **/privacy's date at the launch** (“yes”): SK5 went live on `main` by
    itself, effective 2026-12-15, ahead of this branch's own changes to
    the page, so Q385's “the date moves once” no longer holds. The date
    moves again on the launch day, with one “What changed” line for what
    the launch changes (Study on every computer, the announcement's
    cookie): a step of the launch (`STUDY-DESK.md`, Phase 6, “At
    launch”), not built here.
  `test/desk-spare-key-words.test.js` holds both pages to the names, and
  the labels test's `LATER` let go of them.
- **Q383. Which tour the Study menu offers** (NX-22, Q26; 7609899a). The
  header's Study menu offers “Take the tour” to a first-time visitor, as
  Home's Study panel does, and both offer the notebook tour on John 3
  (`/john-3/?desk-tour`), shown until a step of it is seen, so the front
  door teaches marking the text first. Study's own tour, of its panes and
  places, is what the sidebar's “Start here” offers, so on /study a
  first-time visitor can see both, each called “Take the tour.” Other
  choice: the menu offers Study's tour (`/study/?desk-tour`), shown by its
  own key, so the menu and the sidebar agree on /study and Home's differs.
  Recommendation: as built, since the menu draws on every page and most
  of them are reading pages.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q384. The Greek stays with Study** (Phase 14b; `public/greek/CLAUDE.md`,
  rule 15). The Greek's search was to open to everyone at the launch
  (“Launch is that one function returning true”), but a Greek result opens
  Study's Greek tab, which a phone or tablet doesn't have. Meanwhile:
  `greekSearchEnabled()` stays Study's stamp, so every computer searches
  the Greek and a phone's search is as it was. Other choice: true
  everywhere, once a phone has somewhere to open a Greek result.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q385. /privacy at the opening** (Phase 14b; SK5, Q382). /privacy is
  BVJ's. The run drafted its notebook paragraph for a Study every computer
  has (“The Study Desk: On a computer, the Study Desk, the site’s study
  tools, keeps the notes, highlights, bookmarks, labels, sheets, and
  collections you make.”) and dropped the `lit-desk-preview` line, since
  nothing stores it now; the effective date is unchanged, and the lines
  for the start's three retired keys (`lit-desk-panel`, `lit-desk-min`,
  and `lit-desk-start`; Q294) stay until BVJ rewords them. The old key
  is left, unread, in the three browsers that hold it. Other choice:
  remove it once as Study starts, as `forgetStart` does the start's keys. Recommendation: SK5 takes the
  paragraph with Q382's list and Q294's three lines, and the date moves
  once, with SK5's words, before the merge.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” Step SK5 takes /privacy's
  paragraph with Q382's list and Q294's lines, and the effective date moves
  once, before the merge. So if the merge comes before SK5, those words are
  written without it.
  **Settled** (BVJ, 2026-12-15; Q382): the paragraph is BVJ's, with
  “Study” and “the Back up window”; Q294's keys are one line; and since
  SK5's date moved on `main` without these words, the date moves again on
  the launch day (`STUDY-DESK.md`, Phase 6, “At launch”).
- **Q386. Study's help page in search engines** (Phase 14b). /study/help
  reads on any device and says what Study is, so since the opening it is
  indexed and in the sitemap; like every page that isn't scripture or
  Learn's, it stays out of Pagefind. /study (a tool whose words the
  browser draws), /sheets, /collections, /notebook, and /settings stay
  noindex. Other choice: the help page stays noindex. Recommendation: as
  built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q387. New words at the opening** (Phase 14b; CT). The help page's
  lede, “Study is a set of study tools for reading the LIT on a computer,
  open to everyone as a beta. This page explains it, and you can read it
  on any device.”; its description, “Help for Study, the LIT Bible’s study
  tools for reading on a computer: …”; and its tour line, “Take the
  notebook tour on John 3. It runs on a computer, as Study does.” /sheets
  where Study isn't: /study's sentence with the two stores. The badge,
  “Beta,” and “Send feedback on the beta.” Recommendation: as written.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As written.
- **Q388. A computer where Study can't start** (Phase 14b; BA29, BA153).
  Where the browser refuses the site's storage, or Study's code fails to
  load (offline, an old page after a deploy), the stamp comes off and
  /study shows the phone's sentence, “Study is made for a computer…,” to a
  computer; before the opening it said the preview wasn't switched on.
  Meanwhile: that sentence. Other choice: a line of its own for a
  computer (“Study couldn’t start in this browser. Reload the page, or
  check that this site may keep data.”), which `standDown` shows on a
  computer. Cost: a sentence, a stamp, and a test, in lines the opening's
  commit also changed. Recommendation: build it at Checkpoint B once BVJ
  keeps the default staging, so the opening's revert stays clean until
  then.
  **Checkpoint B** (BVJ, 2026-12-01): “yes. We're keeping the staging.” Built
  (e8824444): /study and /sheets say “Study couldn’t start in this browser.
  Reload the page, or check that this site may keep data.”
- **Q389. Who sees the launch's window** (Phase 14a; NX-32). It opens only
  where Study runs, since the one launch named so far is Study's opening
  and a phone or tablet can't open Study; the header's mark is on Study's
  place, which only a computer from 1100px shows; Home's band shows on
  every device, so its words are read on a phone too (Q4). A later launch
  about what a phone has (the apps, the What's New page) would need its
  own audience. Other choice: a field in `launch.mjs` naming who sees the
  window. Recommendation: as built, and the field with the first launch
  that needs it.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q390. The launch's mark goes once seen** (Phase 14a; NX-30). The
  spelled-out mark (“Study · New”) goes when the reader closes its menu,
  as every news mark does, so the set time is how long it waits for a
  reader who hasn't opened the menu. Other choice: it stays the whole set
  time, seen or not. Recommendation: as built, since a mark that stays
  after it is read becomes noise.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q391. A sheet's fonts** (E223; was blocking: the record format, a hard
  stop but for Style's two fonts leaving; **answered**). E223 asks for a
  leader's choice of font for a sheet's headings and for the words the
  Sheets draw themselves (its title, a passage's reference, “Key terms,”
  “Answer key,” the tags, a blank's hint, verse numbers, footnotes, and
  the credit line), which Featherboa sets in Fraunces and Source Sans 3.
  Style's Font group gives the leader's own words Literata, Fraunces, or
  Atkinson Next, so a sheet can mix faces; a named font reaches the screen
  (where a face the reader chose in the Display tray wins) and the paper,
  never Copy or the saved files. BVJ, 2026-11-30, that evening, asked for
  the proposal and weighed cutting E223 with the Font group (“It doesn't
  make sense to have the fonts mismatched. Font styling should stay, but
  with only one font option.”), or “two options, for headings and body
  text typed into the fields.” Three ways: (A) E223 as asked, an optional
  `faces` on the sheet, `{ headings, text }`, each one of Style's names or
  absent for the default, reaching the screen, the paper, present mode,
  the slides, Copy, and the files: a new field in the shared format for
  BDR to confirm, the apps drawing four faces to show and print a sheet as
  the website does, and the Font group still letting a span differ; (B) no
  Font group, `data-font` leaving the set, every sheet in Fraunces and
  Source Sans 3, and Literata leaving the site; (C) two choices, the
  sheet's own faces: the default (Source Sans 3) and `display` (Fraunces),
  with `serif` and `atkinson` leaving the set and Literata the site, so
  every face on a sheet is one it already uses. B and C shrink the set a
  second time, which only this side of the merge allows
  (`STUDY-DESK-FORMAT.md`, “Formatted text”: “From here the set only
  grows”), with a `STUDY-DESK-FOR-THE-APPS.md` entry for BDR to confirm,
  as the first shrink had; a stored name outside the set shows in the
  default face and the sheet's next edit drops it, and no test vector
  holds one. Meanwhile: nothing built. Recommendation: C, which closes
  E223 (a sheet-wide choice would have nothing left to choose), its two
  labels by job (“Body text,” “Heading”) or by face as now; a serif could
  return later as a sheet-wide choice, since the set may grow.
  **Answered** (BVJ, 2026-11-30, that evening): “Option C, naming them as
  Heading and Paragraph, Body, or Body Text (recommendation?)”. Built
  (47b4b695) with “Heading” and “Body text” (Q394). BVJ's choice widens the
  hard stop's one exception to the record format to `serif` and
  `atkinson`, under the same `STUDY-DESK-FOR-THE-APPS.md` entry.
  **BDR confirmed both cuts** (2026-12-01, on this pull request): no app
  asks for a name back, and both apps will carry the two faces
  (`STUDY-DESK-FOR-THE-APPS.md`, “2026-11-30, a sheet's fonts”).
  Approved at Checkpoint B (BVJ, 2026-12-01; “Settled by the build”).
- **Q392. How E225 tells a computer** (E225; `src/scripts/install-offer.js`).
  E225's plan named a mouse (`(pointer: fine)`) and a width of 768px or
  more. The offer uses Study's own test instead (`isAppPlatform`,
  `src/lib/app-platform.mjs`, which the pre-paint script repeats), so
  the install offer and Study agree on what a computer is: a touch screen
  on a browser that reports a Mac or Linux is a tablet, a Chromebook stays
  a computer, and a narrow window on a computer is still offered it (an
  installed window can be resized anyway). Other choice: the plan's
  pointer and width, which would offer it to an iPad with a trackpad and
  withhold it from a narrow desktop window. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q393. A shortcut to Study in the installed app's menu** (E225, its
  open question; `public/app.webmanifest`). The app's manifest has no
  `shortcuts`, so its icon's menu offers only the browser's own lines.
  One entry, “Study” (`/study/`), would take a reader straight there. It
  waits because Study's opening is the commit a later staging would
  revert, and a shortcut to a page that then showed only Study's sentence
  and the stores would mislead. Recommendation: add it once BVJ settles
  the staging, in a commit of its own.
  **Checkpoint B** (BVJ, 2026-12-01): “yes. we're keeping the staging.” Built
  (af35f647), in a commit of its own.
- **Q394. The name of a sheet's default font** (Q391; `STYLE_DEFAULTS`
  in `src/scripts/desk/sheets/sheet-text.js`). BVJ offered “Paragraph,”
  “Body,” or “Body Text” and asked for Claude's recommendation. Built as
  “Body text,” in sentence case like every label: “Paragraph” is already
  the Paragraph style menu's name and its first line, so two menus would
  offer “Paragraph” for different things, and “Body” alone reads as
  printers' jargon. In a heading, “Body text” leaves the heading's own
  face (Fraunces), as the default did before. Other choice: either of the
  other two. Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q395. Home's panels in a suite of their own** (BDR's first note;
  FR-13, CO-08; `src/styles/pages/home.css`). BDR: the season colors “stand
  out and don't fit on the home screen. Please offer a suite of colors
  which will compliment LIT's signature green and whose contrasts are
  sufficient to either host black or white text on them.” Built as
  Claude's try: teal for the apps (`#035A69`), clay for the podcast
  (`#8C482F`), and plum for Study (`#6B3A57`), at one lightness and a low
  chroma, their hues spaced around LIT Green, so they sit beside the deep
  green where the cobalt, red, and forest stood out. White words hold
  6.8:1 or more by day, and 12:1 or more on each one's deeper value by
  night (`#033A44`, `#562A1A`, `#452337`). The record's color table keeps
  /apps' row, with a note pointing here, until BVJ judges; the row's job
  (feature panels on the front page only) holds either way. Other choices, pictured side by side for BVJ and BDR: indigo,
  berry, and teal (brighter jewel tones); slate, clay, and plum (the
  quietest); or today's. Recommendation: as built.
  At Checkpoint B's check (8c2f91b5) the clay went a step darker,
  `#7F412B`, so “Listen now” holds 4.5:1 while pressed (Q283); white
  words hold 7.8:1 or more on each by day.
  BDR, 2026-12-01 (E234 to E240's notes): “The color blocks look much
  better.”
  **Checkpoint B** (BVJ, 2026-12-01): “Forget all the colors. The site
  convention is that color means something and is not purely for decoration.
  The reason the cards on /apps can do it is because they represent liturgical
  seasons; they mean something. For the home page, have the cards match the
  cards elsewhere on the site (except /apps).” Built (9ee73730): the three
  cards are a hairline on the page's own color. It answers E256; the design
  explored from E256's third choice, “Study in Sunshine,” on a branch of its
  own, is scrapped (BVJ, 2026-12-02).
- **Q396. A link that stands alone ends in an arrow** (BDR's second note;
  `src/pages/index.astro`). BDR asked what best practice says for links
  outside a block of text, “Namely the green ones on the home screen,”
  offering an arrow after each, a thin underline, or the button style.
  Built: “Read the glossary” and the four questions' links end in “→”,
  hidden from screen readers, as the tray's “All settings →” already
  does. Why the arrow: a link outside a sentence needs a sign beyond its
  color that it can be pressed (WCAG's rule on color asks it of links in
  text; for a link alone the same reason holds for a reader who can't
  tell the green), and the arrow says “this goes somewhere,” which is
  what each does. An underline is already the site's mark for the tab
  that is on, the very look BDR found confusable in the tray, and a
  button says “do this,” where these say “go there.” Other choices: the
  underline, or tinted buttons. A link inside a sentence stays underlined
  (Latest change's “Release Notes”). Recommendation: as built, and the
  same for links that stand alone on other pages, in a later pass.
  **Checkpoint B** (BVJ, 2026-12-01): “Yes, go with the best practice.” Built
  (4bb899a0) on every page: a link outside a sentence that goes somewhere ends
  in an arrow, drawn by the kit (`.kit-go`), on screen only and unheard. With
  it, BVJ's note on a footnote's “In the footnotes”: “The arrow glyph on ‘Open
  in footnotes’ is pointed down, which made sense when each page was a chapter
  and the footnotes were below, but now they're beside in another pane. Have
  the arrow point to the right like other links that open another place on the
  site.” The tray's “All settings” takes the kit's arrow too.
  **Changed by E263** (BVJ, 2026-12-04; STUDY-DESK-FIXES.md): Home's four
  questions are cards now, each ending in a tinted button with no arrow
  (c05d80c1). The rule holds everywhere else, Home's “Read the glossary”
  included.
- **Q397. The apps' marks in the footer** (BDR's third note;
  `src/components/SiteFooter.astro`). Built as asked: Apple and Android
  from simple-icons after the social marks, on one row, in a list of
  their own named “The LIT Bible app,” linking the App Store and Google
  Play (`src/lib/app-platform.mjs`), each named for a screen reader.
  Recommendation: as built.
  **Checkpoint B** (BVJ, 2026-12-01): “I think as built. But I'm also curious
  what you think about all them marks going above the line with Search.” As
  built. Claude's opinion, asked for: yes, above the line is better, since the
  line (Search, What's new, How this site is made, Privacy, Terms of Use) is
  then the last thing on the page, as small print is on most sites; better
  still under “Stay informed,” since following is another way to stay informed
  and that column has room, the line last on a phone too. BVJ, 2026-12-02: “I'd
  want to see mockups.” Three were drawn in the real page, on a computer and a
  phone: A, as built; B, BVJ's idea, the marks above the line; and C, Claude's
  pick, the marks under “Stay informed” and the line along the bottom.
  **Answered** (BVJ, 2026-12-02): “c.” Built (65e5fef6): the marks follow the
  newsletter, beside the groups from 1100px and under them on anything
  narrower, and the line is the last thing in the footer. /unsubscribe, which
  has no newsletter, has the marks alone there. Claude's call: the line is a
  landmark of its own for a screen reader, “More pages,” since the marks now
  stand between it and the groups.
- **Q398. The tray's groups and how a choice shows it is chosen** (BDR's
  fourth note, and Q105's “a bit hard to tell what is a heading and what
  is a control”; `src/styles/global.css`, "The Display tray"). BDR: the
  groups “do not have clear visual distinction from one another,” and
  “The wide underline for a selection ... is easily confusable with a
  section-separating partial line. Consider a different option for
  selection indicators for this menu, and also site-wide.” Built in the
  tray as Claude's try: a hairline between groups, with 12px above and
  below; Line spacing and Theme as one outlined row across the tray, the
  chosen choice filled, heavier, and checked; the chosen face's row keeps
  its fill and gets a check at its end. No underline marks a choice in
  the tray. It keeps “The kit”'s rule (on is a fill and a heavier weight,
  never color alone) and adds a check. **Site-wide is BVJ's call**: E160
  settled that a chosen segment and a tab share the underline, so the
  recommendation is to keep the underline for tabs, which change what a
  pane shows (Study's panes, /search), and to give rows of choices in
  settings (/settings, Study's own) the tray's outlined row, once BVJ has
  seen it. Recommendation: as built in the tray; the rest after BVJ looks.
  BDR, 2026-12-01, on Q398 to Q400: “Format menu is better, too.”
  **Checkpoint B** (BVJ, 2026-12-01): “yes, but also remove the two
  descriptions that are added under the toggles.” Built (4bb899a0): the
  descriptions are gone, and the outlined row is every row of choices in
  settings (`.kit-segments`), tabs keeping the underline.
- **Q399. Size's chosen dot is green** (BDR's fifth note: “Selected dot on
  size in Format menu – should it be green as well?”). Yes: the chosen
  dot is filled and edged in deep green, the color of what is on, and the
  underline under it goes (Q398). Recommendation: as built.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q400. “Typeface” for “Text”** (BDR's sixth note: “Rename "Text" as
  "Typeface" in format menu”; DI-02). Built: the tray's first group is
  “Typeface.” “Text” could be read as the text's size or its words.
  Other choice: “Font,” the plainer word most reading apps use.
  Recommendation: as built, since it is what BDR asked for.
  **Checkpoint B** (BVJ, 2026-12-01): “use Font. And right now it looks like
  just another option in that stack of options. It should be visually
  distinct. I think just a little more space under it before the options would
  do it.” Built (4bb899a0): “Font,” with 12 pixels under it.
- **Q401. Justify drawn unavailable where it can't apply** (Q106's
  answer, left to build at Checkpoint A: “It should be disabled visibly.
  It’s left aligned, not ‘ragged.’”; RP-38). Built: in Atkinson, in
  OpenDyslexic, and where no text column is 22em wide (a 390 phone), the
  switch is the kit's unavailable switch (its words quieter, its state
  kept, presses ignored), with the reason under it: “Atkinson is always
  left aligned.”, “OpenDyslexic is always left aligned.”, or “Left
  aligned at this width.” No reader-facing word said “ragged.”
  Recommendation: as built.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.

From the final audit at Checkpoint B (2026-12-01):

- **Q402. Notes lists a chapter, and nothing narrows it** (ST-69, NB-01
  to NB-31; E176, E202, NB8-4; the audit's list 1, items 1 and 8). The
  audit found the chapter's Notes tab, the Read page's panel's and
  Study's, still carrying the old notebook page's tools: the word search,
  the Show menu, the color chips, and each row's “Labels…” and
  “Collections…,” where the record gives the whole list and its filters
  to the Notebook's place (2406–2410). Built (77152b88): Notes is the
  chapter's list under “This chapter · John 3” and “All 128 in the
  Notebook,” and nothing narrows it; a row's buttons say “Label…” and
  “Add to collection…” (a row already in one keeps E202's “In Advent
  small group” or “In 2 collections”). Three things went with the
  filters: E176's “Add these 12 to a collection…” (the Notebook's Ctrl+A
  and “Add to collection…” do the same), NB8-4's test of the tab's pause
  before searching, and a timer the tab's `destroy()` still cleared,
  which would have thrown whenever a Notes tab closed (the new test caught
  it). Recommendation: as built.
  Since BDR's E238 (Q414, 1b671696), the Notebook's Kind, Color, and Label
  menus and its order narrow a chapter's Notes too, held for the visit, so
  BVJ's answer there settles this entry's “nothing narrows it”; Notes
  still has no words field, and the rest stands as built.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q403. “Bookmarks by label…”** (CT-05; a collection's Add menu). Its
  third line was “A label's bookmarks…,” which without its article needed
  new words. Built (0b1f00d1): “Bookmarks by label…,” beside Passage… and
  Sheet…, and in the window it opens, the help page, and the docs. Other
  choices: “Labeled bookmarks…” or “Bookmarks with a label….”
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q404. Move up and Move down stand alone as arrows** (CT-19; Q20; the
  audit's list 1, item 6). Built (f60dc3af): a sheet's part and a
  collection's row move by Lucide's arrow-up and arrow-down, each with its
  name and a tooltip, and drag by a grip, where typed ↑ ↓ ⠿ stood. The
  record lets an icon stand alone only if it is search, close, back,
  forward, or more (327–329). Other choice: words, “Up” and “Down,”
  which a part's controls line has little room for once the page is
  scaled beside a pane. Cost: two labels and a line's width. Recommendation: as built,
  the two arrows joining the icons that may stand alone where an order is
  changed.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q405. A preposition's object keeps its article** (CT-05; Q183). The
  labels test now catches “Add to a …,” but a few commands keep an
  article on another preposition's object: the change notice's “Show in
  the text” (on a Pin, “Show in the footnotes”); a floating window's grip,
  “Move to the other side” (XA8-1); the label a dragged tab shows over a
  pane, “Move to the right pane” (or left, or middle); and the Back up
  window's “Merge a backup…,” under its heading “Merge a backup into this
  notebook.” Not counted: “Show in the LIT” (the tab's name), “Open in the
  glossary” (a link, Q183), and the Sheets tour's card “Start from a
  template” (a title). Meanwhile: as they are. Other choice: take the
  articles off (“Show in text,” “Show in footnotes,” “Move to other
  side,” “Move to right pane,” “Merge backup…”), as “Add to sheet…” and
  “Show in Notebook” have none. Cost: five labels, the help page and the
  docs that quote them, and the tests that name them. Recommendation: take
  them off, so one rule holds every command; the heading keeps its
  article.
  **Checkpoint B** (BVJ, 2026-12-01): “‘show in text’ is ambiguous, since it
  could be interested to mean ‘show as text.’ Take it off the other four, but
  leave it on that one.” Built (ec0b10d5): “Show in footnotes,” “Move to other
  side,” “Move to right pane,” and “Merge backup…”; “Show in the text” stays.
- **Q406. An empty notebook's foot line has no “Back up…”** (NX-07,
  NX-16; the audit's list 1, item 9). The record's foot line is “Kept in
  this browser only. Back up…” (1849–1852, 2635–2636); on a first visit
  it reads “Kept in this browser only.” alone, and “Back up…” comes once
  something is kept (`footLine`'s `backUp`, `desk-reminder.mjs`), since
  there is nothing to back up. Other choice: offer it from the start,
  opening the Back up window with nothing in it to save.
  Recommendation: as built.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q407. Study in a computer's window under 1100px** (the record's
  table, 268; the audit's list 2, item 5). Under 1100 the header has no
  Study and the Read page's line no “Study John 3,” as the table gives
  Study 1100 and up; yet /study, opened at 1050 or 900, works, its pane
  count drawing the panes the window can't hold unavailable (“Needs a
  wider window”). The record doesn't say what a narrower window shows. Meanwhile: Study works
  at any computer width, with the panes the window holds; only the ways
  in wait for 1100. Other choice: under 1100, /study says to widen the
  window. Recommendation: as built, so a reader who narrows the window
  keeps their place.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).
- **Q408. Two filled buttons beside a sheet** (NX-19; the audit's list 2,
  item 11). The sidebar's “Start here: Take the tour,” filled (555–556:
  “the view's one filled button”), shows beside a sheet's filled Present
  (2122) and a shared sheet's filled “Import into my notebook”
  (2153–2154), and a view uses the filled level once (337). The record
  asks for all three, so which yields is BVJ's call. Meanwhile: all
  filled, Start here standing only until the tour is taken or declined
  (AC-02). Other choices: Start here tinted while a place shows a filled
  button of its own, or Start here in Scripture's place alone. Cost: a
  rule in the sidebar. Recommendation: as built: the sidebar and the place
  are two regions, each with its one filled button, and the sidebar's
  leaves once the tour is taken.
  **Checkpoint B** (BVJ, 2026-12-01): “yes.” As built.
- **Q409. Choosing rows in the chapter's Notes tab** (NB-08, NB-11,
  ST-69; the audit's list 2, item 10). “Select, then act” (1934–1942) was
  written while the Notebook was the Notes tab; since Checkpoint A split
  the two (2406–2410, 2416), the record doesn't say whether the chapter's
  tab chooses rows too. Meanwhile: its rows keep their own buttons (Edit,
  Label…, Add to collection…, and Remove, Delete, or Unpin), and choosing
  many is the Notebook place's, a press away (“All 128 in the Notebook”). Other
  choice: the Notebook's choosing in the tab (Ctrl, Shift, Space, Ctrl+A,
  and a bar of commands). Cost: the tab's rows and their tests.
  Recommendation: as built, the tab being a chapter's short list.
  Since BDR's E236 (Q412), a pinned footnote's Unpin is its own Pin,
  pressed.
  Approved at Checkpoint B (BVJ, 2026-12-01; “Built as recommended”).

From BDR's notes on the preview (2026-12-01; E234 to E240 in
`STUDY-DESK-FIXES.md`, from BDR's pull request #766, whose entries quote
them whole). BDR asks to talk over the design of what is built too:
“For the stuff I brought up that is already there, like the label stuff,
it's still worth a discussion about improving the design.” #766 reached
`main` the same day with BVJ's answers in each entry (44177f11), merged
here in c383c448; its E234 to E236 point at Q410 to Q412, and E237 to
E240 still say “open,” though this branch built them (below).

- **Q410. A footnote's card headed as the apps head one** (BDR's E234;
  RP-11, FR-09; `footnotePanel` in `src/scripts/panel-pieces.js`,
  `src/lib/footnote-head.mjs`). BDR: the header “should be closer to how
  the apps do it: superscript letter(s) in colorized block with their
  anchoring word or phrase in the header along with the
  book-chapter-verse.” Built as Claude's try (5c3653c3): the letter in a
  box of deep green's tint (6px corners, upright, Atkinson at 700; 5.0:1
  by day and 6.5:1 by night), the word it hangs on in quotes as the
  heading (“Conversation”), and under it the book, chapter, and verse in
  the small label's size and the third ink (“John 1:1”). The reference
  alone heads a note with no word before its letter, and “Footnote a” one
  on a page with no chapter. The dialog is named “Footnote a, John 1:1,”
  the box hidden from a screen reader. The margin card, the popover, the
  phone's sheet, and Study's LIT tab share it, and Home's “Conversation”
  note takes the same header (FR-09), its word and verse read at build by
  the rule the card uses in the browser (`test/footnote-head.test.js`
  holds the two to one word over all 5,768 letters). The text names no
  phrase for a note, only the word before its letter, so a note on a
  phrase is headed by its last word. Other choices: the word without
  quotes, or the reference as the heading with the word under it.
  Recommendation: as built.
  **Answered** (BVJ, 2026-12-01): “Add notes to go ahead with E234, E235,
  E236, E238, E240.” Kept as built.
- **Q411. Study's Pin at the right of a footnote's header** (BDR's E235;
  BS-18, RP-16; `src/scripts/desk/pins.js`). BDR: “Footnote pin should be
  in right side of modal header, not the very bottom. Aren't actionable
  tools like that generally best at the top?” Built (5c3653c3): where
  Study runs, the Pin is the thumbtack alone at the header's right, before
  the ×, where both apps put it, named and tipped as before (E67); “In the
  footnotes ↓” stands alone at the foot. Other choice: the Pin back at the
  foot, beside “In the footnotes ↓,” as before. Recommendation: as built.
  **Answered** (BVJ, 2026-12-01): “Add notes to go ahead with E234, E235,
  E236, E238, E240.” Kept as built.
- **Q412. A pinned footnote said once in Notes** (BDR's E236; BS-18,
  ST-69; `src/scripts/desk/tab-mine.js`). BDR's screenshot of Notes on
  John 1 with one footnote pinned read “This chapter · John 1,” “1 in the
  Notebook,” “1 pinned footnote.,” “Pinned footnotes,” “John 1:5,” a pin
  and “Pinned footnote,” “Unpin,” the note, and “Add to collection…”:
  “HILARIOUSLY redundant and cluttered,” BDR wrote, proposing that a
  pinned footnote look like “an abridged version of the footnote in the
  Reader,” with “a simple pin button with mouseover option to unpin.”
  Built as Claude's try (5c3653c3): the row is the card cut short: the
  letter in its box (read from the text, never stored, as iOS reads it,
  and left out where the chapter isn't at hand), the reference, and at the
  right the footnote's own Pin, pressed, as the card shows a pinned
  footnote, named as that Pin is (“Pin footnote c on John 1:4”) with the
  tooltip “Unpin.” A press unpins, with the undo bar. No kind line and no
  “Unpin” button. The count line over the list counts notes, highlights,
  and bookmarks and leaves pins to their group's heading, and the head
  says “Notebook” while the notebook holds nothing more than the tab
  shows. In the screenshot's case, “This chapter · John 1,” “Notebook,”
  and “Pinned footnotes” now lead to the row (the letter, the reference,
  and the Pin), then the note and “Add to collection…” as before. Other
  choice: a button named “Unpin footnote c,” not
  pressed, which E67 turned down (the thumbtack shows its state, never
  the press to come). Recommendation: as built.
  **Answered** (BVJ, 2026-12-01): “Add notes to go ahead with E234, E235,
  E236, E238, E240.” Kept as built.
- **Q413. A bookmark's name and its labels** (BDR's E237, for BVJ;
  `src/scripts/desk/bookmark-form.js`). BDR: “Bookmarks names vs labels is
  confusing. I wanted to just add a label (meta-tag?) to a bookmark when I
  created it, with no need to name. If BVJ wants both name and labels,
  then users should be able to add the labels/tags in the initial
  bookmark making modal.” Today pressing Bookmark makes it and opens “Edit
  bookmark” (Verse, Name, which is optional, and “Move as I read”); a
  label comes later, from a row's “Label…” or the Notebook. The choices:
  (a) both, the labels in that first window under Name, picked as
  “Label…” picks them, with a line under each saying what it is for (a
  name shows in the bookmark's place; labels sort bookmarks into groups
  that a collection can keep); (b) labels only, the name dropped; (c) the
  name only, labels dropped. (b) and (c) change what the apps read and
  write (the format keeps a bookmark's name in its `label` field and its
  labels in `labels`), and (c) takes away what a collection's rule
  matches (Q415). Cost of (a): the window's fields, its tests, and the
  help page. Meanwhile: as it is. Recommendation: (a).
  **Answered** (BVJ, 2026-12-01): “remove bookmark names for E237,” and
  then: “The apps haven't done anything yet with bookmark names. Just
  remove it. Yes, the label field should be there when creating or
  editing any bookmark, as well as the ability to have it auto add to
  collections from that dialogue.” So (b), with the labels in the window
  as (a) had them. Built: the name is gone (2b735f4a) from the window,
  every row, card, and menu, search, and the backup files, and the
  format's kind 4 loses its `label` (a record that still has one keeps it
  untouched and shows it nowhere), for BDR to confirm
  (`STUDY-DESK-FOR-THE-APPS.md`, 2026-12-01). The window, made or edited,
  lists the reader's labels as boxes with a New label field, and under
  each label ticked the collections that would add every bookmark with it
  (80a4e5df, with Q415); Save writes it all as one change, undone at once.
- **Q414. Sorting and filtering what is kept** (BDR's E238, for BVJ;
  ST-69, NB-01 to NB-31; Q402). BDR: “Notes pane needs sort and filter
  options like the apps have. Show just highlights, just one bookmark
  label, just notes, etc. And sort options like by-book-order or
  by-date-added etc.” Today the chapter's Notes narrows nothing (Q402),
  and the Notebook's place filters by words, Kind, Color, and Label, in
  Bible order only (`SITE-FEATHERBOA.md`, “The list”); iOS's My Notes
  shows All, Notes, Highlights, or Pinned Footnotes and sorts by Newest,
  Book, Highlight Color, or Note Type. So BDR's filters are built, in the
  Notebook's place, and a sort is what is new. The choices: (a) a sort in
  the Notebook's place beside its filters, Bible order or Newest first (by
  when each was made), with the books' headings only in Bible order, as
  /search's sort has them; (b) the Kind filter in the chapter's Notes
  too, which Q402 took away; (c) both. Cost of (a): a menu, the list's
  grouping, its tests, and a line in the record and the help page.
  Meanwhile: as it is. Recommendation: (a), the chapter's tab staying a
  short list a press away from the Notebook.
  **Answered** (BVJ, 2026-12-01): “Add notes to go ahead with E234, E235,
  E236, E238, E240.” Read as BDR's note whole, so (c): BDR
  asked for the sort and for the Notes pane's filters. Built (1b671696):
  “Bible order ▾” beside the Notebook place's Kind ▾, Color ▾, and Label ▾
  offers “Newest first,” by the day each was kept, one run of rows with no
  chapter names over it (“128 kept, newest first”); a chapter's Notes
  takes the same four menus over its marks and pinned footnotes once it
  holds two things, its Label ▾ listing the chapter's labels, held for the
  visit with no stored setting. That ends Q402's “nothing narrows it” for
  the menus; Notes still has no words field, and following the reading
  place still walks the chapter in Bible order.
- **Q415. Labels and collections together** (BDR's E239, for BVJ; D13,
  step 5). BDR: “I'd like a deeper consideration of how bookmark labels
  and Collections can work together. Should we offer to make a rule for
  users "Always add [label] bookmarks to [Collection]"... not sure that we
  need rules for offering that for note types or highlight colors, but
  maybe?” The rule BDR describes is built: a collection can hold every
  bookmark labeled “Advent,” now and later, made from Manage labels… or
  from the collection's Add, “Bookmarks by label…” (Q403). BDR didn't
  find it, since nothing offers it where a label is put on a bookmark.
  The choices: (a) offer it there: once a bookmark is given a label that
  no collection keeps (by “Label…,” or in Q413's window), a line under its
  labels, “Keep bookmarks labeled Advent in a collection…”; (b) rules by a
  note's marker or a highlight's color, which the format leaves room for
  (a rule's `match`: “Version 1 matches by label only”), so both apps
  would read them; (c) neither. Cost of (a): the line, the window it opens
  (Manage labels…'s), and tests; of (b), the format, the merge vectors,
  and both apps. Meanwhile: as it is. Recommendation: (a) now, and (b) on
  the Version 2 list.
  **Answered** (BVJ, 2026-12-01): “We already built E239 to work that
  way, didn't we?” and then: “For E239, I would expect it from the
  bookmark dialogue too, as well as collections. I'm fine adding
  automatically adding highlight colors and note types also. It's just
  not something we had discussed. Go for it.” And: “As with bookmark
  labels, there should be a way from highlights/notes as well as from
  collections to turn on/off the auto adding to collections.” So (a) and
  (b) both, now. Built (4b23c299): a rule matches a bookmark's label, a
  highlight's color, or a note's marker (never the plain note's), made
  from a collection's Add (“Bookmarks by label…,” “Highlights by color…,”
  “Notes by marker…”) or from a row's “Add to collection…,” which has a
  group for each rule its record could come in by (“Add every yellow
  highlight automatically”), a tick adding the rule and an untick keeping
  what it held as items; the format's kind 12 takes the two new kinds of
  match, for BDR to confirm (`STUDY-DESK-FOR-THE-APPS.md`, 2026-12-01).
  From the bookmark's window (80a4e5df): under each label ticked, “Add
  every bookmark labeled Lent automatically,” for every collection.
- **Q416. “Notebook” capitalized everywhere** (BDR's E240, for BVJ;
  BA138, BA139; `src/scripts/desk/CLAUDE.md`, “Its names”). BDR: “I, BDR,
  strongly advocate for a rule to always capitalize Notebook. It's a
  distinct thing that we offer compared to other sites and capitalization
  enunciates that somewhat. Also helps with glanceability in text blocks
  kinda.” BDR asked the same for the apps' style guide on 2026-11-29.
  Today's rule (BVJ, 2026-10-26) capitalizes the panel and the place
  (“Show in Notebook,” “All 12 in the Notebook”) and keeps the lowercase
  for what the reader has kept and for the feature as a whole (“Back up my
  notebook,” “Search my notebook,” “Merge a backup into this notebook”).
  The choice: BDR's one rule, a capital wherever the word names what the
  reader keeps, or today's two. Cost of BDR's rule: the lines that say
  “notebook” (over a hundred quoted strings in the site's code, by a rough
  count: Back up, merging, the foot line, the tours, the account and sync
  pages), the help page, the tests that name them, and the docs; /privacy's
  and the Terms' words are BVJ's, changed only with BVJ (SK5). Meanwhile:
  as it is. Recommendation: BDR's rule. Since Phase 10 the Notebook is one
  place holding everything kept, so “the Notebook” and “my notebook” no
  longer name two things, and the apps would follow the same rule.
  **Answered** (BVJ, 2026-12-01): “Add notes to go ahead with E234, E235,
  E236, E238, E240.” BDR's rule. Built (14f1bb1b):
  “Notebook” takes its capital in everything a reader sees, what the
  reader keeps included (“Back up my Notebook,” “Whole Notebook,” “Your
  Notebook is in sync.”): 171 strings in 38 files, the help page, the
  account pages' descriptions, and /delete-account. A Markdown copy is
  titled “LIT Notebook,” and the importer still opens one titled “LIT
  notebook” or “My LIT notebook.” Lowercase still: keys, code, and the
  format's marks (“lit-notebook”); the passkey's name, “LIT Bible
  notebook,” which the notebook service sets, outside the run; the
  encryption spec's quotation of “Start a new notebook”; and /privacy's
  and the Terms' words, which waited for BVJ (SK5) and took the capital on
  2026-12-15 (Q382).
  `STUDY-DESK-FOR-THE-APPS.md` gives the apps the rule.

From BVJ's messages after Checkpoint B (2026-12-01):

- **Q417. The apps' page is Read's** (HD-32, HD-42, HD-43; Q304;
  `src/lib/places.mjs`). BVJ: “The apps page should be under Read in the
  nav menus.” Built (bf09f2de): Read's rows are Books, Apps, and Release
  Notes, so the menu sheet's and the footer's Read groups list it, its
  line says “Read / Apps,” and the header's Read is marked there; About's
  menu, its line's list, and its rail no longer hold it, so they list
  About's seven (Q304). Read has no menu, so an app update has no row to
  mark, and HD-32 is retired (`news.mjs` says so). Nothing to answer.
  **Changed** (BVJ, 2026-12-01): Read has a menu, which holds Apps and Release
  Notes (Q429), so an app update marks its Apps row again (HD-32).
- **Q418. The chapter's list is the “Notebook” tab** (CT-06, ST-69;
  `NAMES` in `desk-page.js`, `TABS` in `panel.js`). BVJ: “I think the
  Notes tab and Notes pane should be Notebook instead of notes. It holds
  the notebook contents, not just notes.” Built (66226cb9): the tab is
  “Notebook” in the Read page's panel, under its “Notebook ▾” title, and
  in Study, with its status lines (“Notebook stays at Matthew 1”), “Open
  in this pane,” and an empty pane's list; a collection's last Add line
  is “From Notebook”; and “Show Notebook” is one command that shows the
  tab, opening the panel if it is closed, where “Show Notes” chose the tab
  and “Show Notebook” only opened the panel. The tour and the help page
  say “the Notebook tab.” A saved layout keeps the kind `mine`, so nothing
  moves. Asked back: This verse's “Notes” section lists highlights and
  bookmarks too, and the empty lines say “No notes on John 3 yet” and “No
  notes of yours on this verse.” Claude's recommendation: “Notebook,”
  “Nothing kept in John 3 yet,” and “Nothing kept on this verse,” for the
  same reason. **Answered** (BVJ, 2026-12-01): “Yes, This verse's items
  should change.” Built (c81a59fb): This verse's section is headed
  “Notebook,” and a verse with nothing kept says “Nothing kept on this
  verse.” beside its Note button; the tour's This verse step lists “what
  you’ve kept on it” where it said “your notes.” Asked back: the answer
  named This verse's items, so the Notebook tab's own empty line was
  unchanged: “No notes on John 3 yet. Select a verse number or any words,
  then choose Note, Highlight, or Bookmark.” Claude's recommendation was to
  begin it “Nothing kept in John 3 yet.” and keep the rest, in the words
  the Notebook's own lines already use (“Nothing kept in John 3.” for a
  chapter it follows that holds none, and “Nothing kept yet.”).
  **Answered** (BVJ, 2026-12-01): “Yes, change it.” Built (43c59aa3): a
  chapter holding nothing says “Nothing kept in John 3 yet.” and the rest
  as before, in the panel's Notebook tab and Study's, both from one
  sentence, `chapterEmptyWords` in `desk-list-filters.mjs`. The lines
  for an article and the glossary, which hold notes alone and are out of
  version 1 (N11), say “No notes” still. Nothing to answer.
- **Q419. Text fields and the fade** (Q163; `test/scroll-fade.test.js`). A
  text field taller than its box (a note's editor, a sheet's words) scrolls by
  the browser, with no fade at its foot. Meanwhile: none; its scrollbar shows,
  and the reader is writing in it. Other choice: the fade boxes have. Cost:
  its names in `scroll-fade.js`, and care that the fade never lies on the line
  being typed. Recommendation: none, since the fade would dim the reader's own
  line.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q420. Whole columns and panes and the fade** (Q163; the test's `COLUMN`).
  A column or a pane that is read as a page has no fade where it is cut off: a
  LIT tab, the Greek, a sheet's desk, the Notebook beside a chapter and as a
  place, Study's sidebar, a column of three panes, the help page's contents,
  and the room's screen. Meanwhile: none; it runs to its foot line, as a page
  does to the window's. Other choice: the fade. Cost: a line each.
  Recommendation: none, since a page isn't faded at the window's foot.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q421. Wide things that scroll sideways and the fade** (Q163; the test's
  `WIDE`). Three wide things scroll sideways with no fade at their cut-off
  end: an article's block of code, /apps' carousel (the mirror's own), and a
  phone's shared sheet. The podcast's seasons draw their own. Meanwhile: none.
  Other choice: the fade `ROWS` have. Cost: a line each, and the carousel's in
  the mirror. Recommendation: none, since each shows half of what follows.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q422. “Panes 1 2 3” keeps the tabs' underline** (Q398; `.kit-segments`). A
  row of choices in settings is one outlined row (Q398). The glossary's “Order
  by” took it with its rail (cfcae088). “Panes 1 2 3,” in Study's title row,
  keeps the underline a tab has. Meanwhile: the underline, because an outline
  as tall as the title row meets the row's own lines. Other choice: the
  outlined row at a smaller height, or with the three numbers as one button
  that opens a menu. Cost: a rule. Recommendation: as built.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q423. A pane with nothing to scroll holds the wheel** (BVJ's note on the
  sidebar, d4287d62). A wheel over Study's sidebar scrolls the page now (BVJ,
  2026-12-01). A pane still keeps its scrolling to itself, as BVJ decided on
  2026-10-21, and Chrome holds that even for a pane whose content is short, so
  a wheel over an empty pane or a short list goes nowhere. Meanwhile: as it
  was. Other choice: let a pane with nothing to scroll pass the wheel to the
  page. Cost: the pane says whether it scrolls (`data-more`, which
  `scroll-fade.js` already works out), and one rule. Recommendation: let it,
  since that is the sidebar's trouble again, and the panes that scroll stay as
  BVJ decided.
  **Answered** (BVJ, 2026-12-02): “for the not built: yes to all.” Built
  (0766974b), in Study's panes and the Notebook beside a chapter:
  `scroll-fade.js` marks one with nothing to scroll (`data-still`), and
  `desk.css` lets that one pass the wheel to the page. One with more to show
  keeps the wheel at its ends, as BVJ decided.
- **Q424. A LIT tab with numbers off runs a book's end into the next book**
  (Q214; E29). With “Verse and chapter numbers” off in a LIT tab's View, its
  headings hide (E29), so Matthew's last line runs straight into Mark's first,
  with nothing between. Meanwhile: that. The tab's row still names the book at
  the reading line. Other choices: a new book's name shows as a heading even
  then, or with the room above it alone. Cost: one rule. Recommendation: the
  name, since a new book is not a chapter going on.
  **Answered** (BVJ, 2026-12-02): “for the not built: yes to all.” Built
  (0766974b): with the numbers off, a book's first chapter keeps its heading as
  the book's name, without the number.
- **Q425. The Greek is a switch under the search field** (Q76, Q77, SE-03,
  GK-37; ad26232d, c716f5c5). BVJ: “There's no way for a user to doesn't
  already know to learn that clicking the Greek tab in search opens up new
  options unless they just happen to click. That seems less likely because
  none of the other tabs change the behavior of the pane. We need to do
  something to make it obvious that there's another search mode available for
  Greek.” Built: “English | Greek,” the kit's outlined row, on a line over the
  tabs on /search and in Study's Search tab and first in the tray's controls,
  wherever the Greek is searched; the tabs are English's alone; a query that
  can only be Greek turns the row to Greek, with “English” unavailable and
  why. It amends “one row of tabs,” Q76, Q77, and GK-37, and a book menu and a
  sort that leave the row no room are a line of their own, at the left. Other
  choices, none built: a standing “Search the Greek” link in the field's row;
  a line under the English results; a divider and words setting a Greek tab
  apart. Cost of changing it: the row's module, two pages' markup, and the
  tray's. Recommendation: as built, BVJ to look on the preview.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q426. The Notebook's rows, and the kit's chip** (BDR's E254 and E255;
  KT-02, NB rows; 2c4f5097). BVJ had two mockups and said “LOL, yes,” “yes,
  but is it possible to have two labels on the same bookmark? If so, that's
  great,” and, of pressing one, “yes, small menu.” What the mockups left to
  the build, as built: (1) one module draws every chip (`row-chips.js`), and
  every list has one commands line; (2) a flag and “follow” links stay under a
  row's words, above the chips, and the Notebook tab's narrow rows keep their
  own grid and buttons; (3) the chip is the kit's eleventh control, a 24-pixel
  outline with a 36-pixel press, names in the second ink, no caret; (4) in the
  Notebook's place the chips are a line of their own under the small line, out
  of the Tab order, reached from a row with → and left with ← or Escape; (5) a
  collection's rows keep the moves and Remove at their head, the collection
  named in the menu (“Take out of Dinosaurs are great”), and plain chips stand
  in the Trash and on paper; (6) “Take out” and “Remove this label” are each
  one change with the undo bar, focus going to the next chip or else the row's
  first command; (7) the commands stand 36 pixels tall, and at 280 pixels in
  OpenDyslexic at Extra large they take up to three lines, Delete or Remove at
  the far end. Found on the way and fixed: Study's button menus stood under
  the panel on the Read page and were set in the page's reading size, and a
  second press on a menu's button opened it again; they are above, 38 pixels a
  line, in the kit's label type. The small type is this build's choice too:
  BVJ's only words were the sizes the mockups drew. Other choices: a fill in
  place of an outline; a caret on each chip. Cost: the kit's one rule.
  Recommendation: as built, BVJ to look.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
  (4) overtaken 2026-12-28 by E332 (Q495): the chips stand beside the
  reference; → and ← are as they were.
- **Q427. “Show only Advent” where a list has no label filter** (E255;
  2c4f5097). A label's chip opens “Show only Advent” where the list has a
  Label menu (the Notebook tab, the Notebook's place), and “Show all again”
  once it is on. This verse and a collection's rows have no such menu, so
  there the chip's menu was “Remove this label” alone. Other choice: open the
  Notebook's place with that label chosen. Cost: one line in the menu.
  Recommendation: as it was, since that other choice would go somewhere from
  a chip that otherwise doesn't.
  **Answered on `main`** (E255's entry in `STUDY-DESK-FIXES.md`, pull request
  #768, merged 2026-12-02): “Where a list has no label filter, as in This
  verse, “Show only Advent” opens the Notebook tab (BVJ, 2026-12-02: “I
  suppose it should open Notebook tab to fulfill the request”), narrowed to
  that label by the tab's own Label ▾,” “For #736 to build.” Built (55581c19),
  for This verse and a collection's rows, the two lists with no such menu. In
  Study the Notebook tab showing the bookmark's chapter comes forward, else one
  opens in the working pane, pinned where that isn't the chapter the LIT tab
  shows (a collection's row may be from any), since a Notebook tab lists one
  chapter.
  Beside the Notebook's own list, whose place holds no Notebook tab, that
  list is narrowed. What else narrowed the list gives way, and focus goes to
  Label ▾, the way back. Other choice in a collection: leave it out there, as
  it was. Cost: a second Notebook tab beside the collection. Recommendation:
  as built.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q428. This verse's Collections section** (E254; 2c4f5097). This verse's
  Collections section lists the collections the verse is in as a sentence with
  links (“In Advent small group and Dinosaurs are great”), not as chips,
  because it is about the verse and not about a row. Other choice: chips there
  too, with their menu. Cost: small. Recommendation: the sentence.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q429. Read's menu, its first row's name, and /read's line** (HD-02, HD-32,
  HD-38, FP-15; Q169, Q287, Q290; 358d8b93). BVJ named three:
  ““Scripture”/“LIT”/“LIT Bible.”” Built: **“Scripture”**, which is Study's
  first row too; “LIT” would read as About's The LIT, and “LIT Bible” is the
  name beside the menu, which goes Home. So the page is “Scripture” wherever
  it was “Books,” a chapter or an introduction marks that row, and /read's
  line says “Read ▾ / Scripture,” /apps “Read ▾ / Apps,” and the release notes
  “Read ▾ / Release Notes” (HD-38's rule for a place with a menu). An app
  update marks Read's Apps row (HD-32). It **reverses Q169 and HD-02**: the
  one press that opened /read is two. Up to a 768-pixel window the header's
  gaps are 12, so “Account ▾” fits beside four places with a chevron each.
  Other choices: “LIT” or “LIT Bible” for the name; /read's line as the words
  “Read / Scripture” with no menu; a press on Read that goes to /read and a
  chevron that opens the menu (as a page's place line once had). Cost: a word
  in `places.mjs` and the tests that name it. Recommendation: as built.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q430. What “the header” is to a window** (BVJ, 2026-12-02; 37361f42;
  `window-room.js`). BVJ: “They also shouldn't be able to cover the header,”
  said of a window that grew past the screen's foot and “true of all dialogue
  boxes or windows that open sitewide.” Built (37361f42): the header is the
  header, the line under it, and Study's title row; every window, menu, panel,
  and dialog opens, grows, and is dragged between their foot and the window's,
  and scrolls inside itself past that. What the build decided: the header's
  own menus, its search, and the Display tray hang from the header's foot and
  may lie over the line; a modal dialog's dim covers the header, and present
  mode is the whole screen; a tablet's Go deeper panel starts under the
  header; a panel's name and × stay at its top as it scrolls; what scrolls
  with the page goes under the header and past the window's foot, with the
  words around it; and the articles page's search results stay on the screen,
  over the field where there is more room. Cost of changing any: a rule.
  Recommendation: as built, BVJ to look.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q431. A collection's rows have no box** (BVJ, 2026-12-02; E192; d8d91a1a).
  BVJ: “Why are the items in the collection shaded? They shouldn't be.” They
  were cards (E192, 2026-11-20), drawn to match a sheet's parts, which lost
  theirs to the white page in Phase 11a. Built: rows, with a hairline under
  each, no fill, and no box; the outline went with the fill because it, too,
  ran through the gap's “+ Heading.” A heading and a group's name stand 24
  pixels under the row before and close over their own. The green line of a
  gap is two halves, one each side of its word, in a collection and on a
  sheet's page alike, and a row's hairline steps aside while it shows. Other
  choice: keep a thin box around each item, the line cut where the word is.
  The New collection form and the passage form keep their card color, which
  BVJ didn't name. Cost: a rule. Recommendation: as built.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q432. The rails' widths and places** (Q305; cfcae088). As built
  (cfcae088): The LIT's rail from a 1100-pixel window, its four sections and
  their parts; the podcast's seasons beside the cards from 1100 pixels, from
  the first card down, with the row of seasons and its “All seasons” left to
  narrower windows, and “All Episodes” centered over the cards; the glossary's
  entries under the order switch from 1200 pixels (1320 in OpenDyslexic at
  Extra large), in the quiet side, so the text and “Where it appears” stay
  where they were. Narrower, the glossary's line keeps its list, with the same
  switch. Rows scroll inside a rail taller than the window, and a wheel past
  their ends scrolls the page. Other choice: the rails wider, or on from a
  narrower window, which would move the text. Cost: a rule each.
  Recommendation: as built, BVJ to look.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q433. What paper keeps of the SBLGNT's credit** (Q285; 6a4e501b). A
  printed page has no footer, so with the notice gone nothing on paper would
  have named the Greek. CC BY 4.0 asks for the credit wherever the text is
  shared, so each print ends with the one sentence, under the credit line and
  the address, its two links written out. The whole credit is on /license.
  Other choice: the address alone, the sentence on /license. Cost: one rule.
  Recommendation: as built, since a print is the copy that travels.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q434. What still moves as a chapter is picked on /read** (Q289; 84758b81).
  With Search still (Q289), what still moves as a chapter is picked on /read:
  the arrows ‹ ›, which follow the passage's words (BVJ, 2026-11-29); Search
  by about 50 pixels on an introduction, whose column is narrower; and the
  line's passage itself, where a name is longer. Other choice for an
  introduction: hold its column's edge to a chapter's on the line alone. Cost:
  a rule. Recommendation: as built.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q435. A link drawn as a control isn't underlined when pointed at** (KT-11;
  68131031). The kit says a link drawn as a button, a row, or a tab takes one
  step stronger when pointed at; an underline marks the tab that is on, and a
  link in a sentence. The page's own `a:hover` outweighed the kit's class, so
  such links were underlined too, on the menus' lists, the rails, the picker,
  and Study's sidebar, with four exceptions each written by hand. Fixed
  without being asked: the kit says it once, and a whole-card link (Home's
  pairs, the featured article, a search result) underlines its title alone.
  Other choice: put any one back. Cost: a line. Recommendation: as built.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q436. E252's pass: the lines that set a width** (`widths.js`,
  `desk-panes.css`, `desk-greek.css`). A column's width is set by dragging the
  line between the text and the Notebook, between Study's panes, or under the
  Greek's line: its grip, and the text's left edge, show only when pointed at,
  since BVJ asked for no line there to distract, and the help page and the
  line's own menu are the only words on it (beside a chapter, “Reset widths”
  is in that menu). Nothing on the screen says a width can be changed at all.
  Proposal: a row, “Column widths…,” in the “Notebook ▾” menu beside a chapter
  and in a pane's More in Study, opening the line's own menu of steps. No mark
  stands at rest. Cost: two rows and their tests. Not built: it touches what
  BVJ decided. Recommendation: build it.
  **Answered** (BVJ, 2026-12-02): “for the not built: yes to all.” Built
  (0766974b): “Column widths…” is in the Notebook's menu wherever a width can
  be set there (the lines between the columns, or the edge of a Notebook that
  lies over the text), and in a pane's More with two panes or more. It opens
  the steps under the button that held it, and focus goes back to that button.
- **Q437. E252's pass: choosing several rows** (NB-19 to NB-31;
  `notebook-list.js`). One click chooses a row, shows what can be done, and is
  natural; Ctrl (⌘), Shift, and Ctrl+A for several are on the help page alone.
  Proposals: (a) “Choose all,” a row in the commands' More; (b) while exactly
  one row is chosen, a quiet tail after “1 chosen”: “· Ctrl or Shift adds
  more” (⌘ on a Mac), gone once two are. Both lists of sheets and collections
  would take the same. Cost: a line and a menu row. Not built. Recommendation:
  (a) and (b), since the tail says it when it helps and adds nothing at rest;
  BVJ has removed words of this kind before (Q398), so (b) is BVJ's to judge.
  **Answered** (BVJ, 2026-12-02): “for the not built: yes to all.” Built
  (0766974b), both, in the Notebook's list and the lists of sheets and
  collections. “Choose all” is in the Notebook's More, and on the row in the
  other two. The words show only where they add no line to the row. **In the
  Notebook's list they need a row about 630px wide**: a pane by itself, or two
  panes in a window about 1,650px wide, so on most laptops with two panes they
  give way. Other choice, for BVJ: the words at the end of the chosen row
  itself, where there is more room. With it, choosing a sheet or a collection
  no longer moves the list by four pixels.
  **Answered again** (BVJ, 2026-12-02): “Q437, a”: the words stay as built,
  over (b), the words at the end of the chosen row.
- **Q438. E252's pass: a pinned footnote's Pin** (Q412; E67; `pins.js`). A
  footnote's Pin, pressed, says “Pin footnote a (pinned)” in its tooltip (E67:
  the state, not the press to come), and no words on the card say it can be
  unpinned; the Notebook tab's thumbtack and the place's “Unpin” do. Proposal:
  the tooltip names the press to come, “Unpin footnote a,” as the place's
  button does. Cost: one line, and E67's reason to weigh. Not built: E67 is
  recorded. Recommendation: change it.
  **Answered** (BVJ, 2026-12-02): “for the not built: yes to all.” Built
  (0766974b): pinned, the tooltip says “Unpin footnote a.” **It changes E67's
  rule for that tooltip**, which said the state. A screen reader hears what it
  did, “Pin footnote a, pressed.”
- **Q439. E252's pass: the six keys** (`keyboard-shortcuts.js`; All settings).
  The keys `/`, `g`, `h`, and ← → or `[` `]` are listed on All settings alone
  (its Keyboard switch; since Q492, the tray's “The keys,” folded under its
  Keyboard switch). Each has a button that shows, so none is needed to do
  anything. Proposal: name the key in a tooltip that already exists (the place
  line's ‹ ›: “Previous chapter (←)”); none is put on a button that has none.
  Cost: two strings. Not built. Recommendation: as built, unless BVJ wants
  them told: nothing depends on a key.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q440. E252's pass: a verse number is a button** (BS-01; a phone, and a
  computer where Study can't start). On a computer where Study runs, the
  Notebook's empty line and the tour say “Select a verse number or any
  words…”; on a phone, and on a computer where Study can't start, nothing says
  that a verse number can be pressed or words selected. Proposals: a line in
  Go deeper's sheet (“Press a verse number to copy or share it”), which adds
  nothing to the page; or nothing. Cost: a line. Not built. Recommendation: as
  built, since BVJ wants no extra marks or words on a page of scripture, and
  the sheet is a reader's own choice to open.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q441. E252's pass: present mode's keys, and its double-click**
  (`sheet-present.js`). Present mode's keys (R, F, B, and Esc, with the
  arrows) are on its buttons for a screen reader (`aria-keyshortcuts`) and
  shown nowhere, and a double-click on the room's screen turns on Full screen,
  which the strip's button does too. Every key has a button with its word.
  Proposal: each key in a tooltip on its button. Cost: strings. Not built.
  Recommendation: as built, or the tooltips if BVJ wants a presenter to find
  the keys.
  **BVJ asked** (2026-12-02): “Q441, ?” **This entry was wrong**: read in the code
  only (Q443), it missed the tooltips the strip's buttons have had since present
  mode was built. “Reveal,” “Footnotes,” “Blank,” and “Close” each name their
  key (“Show or hide this passage’s footnotes (F)”). What no words name are the
  arrows (Previous and Next), the double-click, and, in the presenter's own
  window, R, Shift+R, and F; each has a button with its word. Told to BVJ, with
  the recommendation: as built.
- **Q442. E252's pass: what shows only when pointed at, with another way that
  shows** (for the record). Each of these shows only when pointed at, on a
  keyboard, or on a drag, and each has another way that shows: a footnote's,
  the verse menu's, and the selection panel's grip (it shows in the header,
  with a grab cursor; all three looked at);
  Copy, Highlight, Note, and Bookmark from a verse number or a selection; the
  previous chapter on a scroll up (‹ in the line); a sheet's or a collection's
  gap pills, “Add” and “Heading” (the Add row, and a collection's “Add
  heading”); a sheet part's controls line (the part, chosen); a Footnotes
  row's Pin (the card's Pin shows); a tab's × and its drag (More's Close and
  “Move this tab to”); a collection row's Alt+↑ and drag (its Move buttons);
  the “>” commands (“Notebook actions”); the phone's swipe to accept a
  completion (pressing the words); the bars' return on a scroll up. Auto-add
  to collections is offered in four places. Nothing to answer.
- **Q443. E252's pass: what it read in code and did not look at** (a phone,
  present mode, the account pages, the Greek pane). The pass was rendered on a
  computer. A phone, present mode, the account pages, and the Greek pane were
  read in the code only, so the real-device audit looks at those for this
  question. Nothing to answer.
- **Q444. The search tray counts no chapters for a word that isn't a whole
  topic** (SE-15; `searchbar.js`; older than the branch). For “love,” /search
  lists Chapters 28 (chapters whose topics hold the word, `topicMatches`), and
  the tray says “0 chapters • 169 verses,” because it counts a chapter only
  where the query is a whole topic. Seen while checking Q425. `main` has the same rule, read in
  its code, and says “0 topic matches.” Other choice: leave it. Cost: the tray
  takes `topicMatches`, and shows the line “… is one of 28 chapters about
  love” it already draws for a whole topic. Not built. Recommendation: take
  it, so the two agree.
  **Answered** (BVJ, 2026-12-02): “for the not built: yes to all.” Built
  (614cbcbe). **The example above was wrong**: “love” is a whole topic, and the
  tray already said 28. The gap was a word that is only part of one: for
  “forgive” the tray said 0 chapters, and /search lists 4. Now both find 4. Two
  things came with it, on /search and in Study's Search tab too: a little word
  by itself (“the,” “and”) finds no chapters, and where the word is only part
  of the topics found, the line quotes it: “Matthew 6 is one of 4 chapters
  about ‘forgive.’”
- **Q445. /search's sixth tab takes a second line where Study runs** (SE-03;
  older than Q425). Where Study runs, /search has six tabs (Scripture,
  Chapters, Glossary, Articles, Introductions, Notebook), which need about 690
  pixels of a 647-pixel column at 1440, so “Notebook” takes a second line. A
  phone's scroll sideways. It had seven tabs and the same wrap before Q425.
  Other choices: the tabs a little closer (about 25 pixels, which a count of
  four digits would undo), or scrolling sideways as on a phone with its fade.
  Not built. Recommendation: as built, since every tab shows.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q446. Small things seen on the way and left** (for the record). With Study
  on, margin notes draw in full at no window from 1000 to 1400 pixels, by the
  panes' arithmetic. The announcement window on a phone is taller than the
  screen, so it scrolls and fades at its foot. The Notebook's title menu hangs
  past a 300-pixel-tall window's foot. At 600 pixels tall a bookmark's window
  with five labels cuts its Save a little at its scrolling foot. Find in page
  doesn't search a LIT tab's chapters that aren't drawn, past 40. A podcast
  episode's date can wrap inside its title's line. In print the credit line
  also stands in the page's foot in Chrome (older, by design). At 280 pixels
  in OpenDyslexic the footer's “Source text and license” runs 13 pixels past
  the window, and nothing does at 320. Nothing to answer unless BVJ wants one
  changed.
- **Q447. A reader's own sheet in the phone's viewer** (25c9def8). BVJ's
  “yes” is on `main` (`STUDY-DESK-FOR-THE-APPS.md`, 2026-12-01, pull request
  #770): an app opens a reader's own sheet at `/sheets/?own#share1.<data>`,
  and for a marked link the viewer says only “To change this sheet, open Study
  on a computer.” “For #736 to build, with Study's name.” Built. What the
  build settled: a screen reader hears that line's region as “About this
  sheet” (a shared sheet's is “A shared sheet”); the page's heading, while the
  sheet loads or where it can't be read, is “Your sheet”; and on a computer,
  which forwards the address to Study, the mark goes, so Study's own “Shared
  with you.” notice stands there with its “Import into my Notebook.” Other
  choice for the last: Study keeps the mark and says the same one line. Cost:
  small. Recommendation: as built, since the apps open the link on a phone or
  a tablet, and on a computer importing is the way to change the sheet.
  **Approved** (BVJ, 2026-12-02: “yes”), as built.
- **Q448. Study in a very narrow computer window** (HD-17, SD-05; seen in the
  last look over every page). A computer's window under about 500 pixels is
  mostly a zoomed one: a 1280-pixel screen at 250% is 512 wide, and at 400%,
  320. Study's title row now wraps there instead of laying its words over each
  other (c5563807), but the sidebar keeps its 248 pixels, so the panes have 205 at
  500 and 25 at 320 until “Fold sidebar” is pressed. The record says nothing
  of so narrow a window. **(a)** As built: “Fold sidebar” is the row's first
  control, and pressed, it leaves the pane most of the window. **(b)** The
  sidebar starts folded wherever the panes would have under 280 pixels, a
  pane's least, with the reader's own choice kept for a wider window. Cost of
  (b): small. Not built. Recommendation: (b).
  **Answered** (BVJ, 2026-12-02): “for the not built: yes to all.” Built
  (0766974b), as (b). Pressing “Fold sidebar” there opens it, for as long as
  the window is so narrow. Under about 405 pixels even the folded sidebar
  leaves less than a pane's 280, so a pane scrolls sideways inside its own box,
  and the page itself doesn't.
- **Q449. /privacy on Study's kept layout** (Q198; `src/pages/privacy.astro`,
  BVJ's words). The line for `lit-desk-layout` lists what is kept of Study's
  panes. It now also holds which LIT tab the reader made the lead. And it says
  what each LIT tab's “Show” has turned off, where the menu is now “View” in
  More (Q216). The page is BVJ's, so nothing is edited. Proposal, the part
  that changes: “and which stay at a passage rather than follow your reading),
  which LIT tab the others follow, if you chose one, what each LIT tab's ‘View’
  has turned off…” Cost: one line. Recommendation: the proposal.
  **Answered** (BVJ, 2026-12-02): “Q449, yes.” Applied (72bdc165).
- **Q450. /privacy on following turned off** (Q198, Q449;
  `src/pages/privacy.astro`, BVJ's words). Study's kept layout now also holds
  that the reader turned following off. The page says which LIT tab the others
  follow, “if you chose one,” and nothing of none. Proposal: “which LIT tab the
  others follow, if you chose one, or that none does,” Cost: four words. Not
  applied: the page is BVJ's. Recommendation: the proposal.
  **Answered** (BVJ, 2026-12-02): “Q450, yes.” Applied (80443731).
- **Q451. Home's name on two lines on a computer** (Q162, FR-20;
  `src/styles/pages/home.css`). BVJ, 2026-12-02: “Try keeping the same basic
  layout of the Name band, but increasing font size so that Liberation &
  Inclusion take up the full line and Translation wraps to the next one.”
  Then, of the try: “At 600, it should break to 3 lines.”
  Built as a try: in a window wider than 600px “Liberation & Inclusion” fills
  the line (125 pixels at 1440, from 80) and “Translation” wraps under it, and
  the rest of the band stands as it did; at 600 and narrower it is three lines,
  at the phone's size. It replaces Q162's one line from 900px and two from 480.
  The two lines don't grow with the text size, or the first wouldn't hold its
  words. In OpenDyslexic, whose letters are wider, it is two lines from 900px
  and three below that and at Large and Extra large. The cost: at 1440 by 900
  John 1 starts 180 pixels lower, so its first line alone is on the first
  screen. Built (441d9b2d). **Answered** (BVJ, 2026-12-02): “Keep it. Also add
  some space before the John 1 passage. That'll help the name stand out a bit
  more.” The space is 64 pixels, as over the name, from 32, at every width, so
  at 1440 by 900 the first screen ends at the passage's reference (71e7d88c).
  Then, the same day: “More space both above and below the name band.” Both
  are 96 pixels, the scale's largest step, at every width, so at 1440 by 900
  the first screen ends at the “Latest change” line (b9559059). Then: “It looks
  good on computer. Can you bump the font size a bit on mobile?” “Yes, 64 on
  phones,” and “I don't know that 600 should be the breakpoint for the spacing.”
  Built: the three lines 16% larger on a phone (53 pixels at 390, from 46), to
  74 at most, as they were at 600; and the gaps 64 pixels under a 900px window
  (5371a36e). **Answered** on the 900: “I was actually thinking the spacing
  break should be narrower than 600, not wider.” So the gaps are 64 pixels
  under 480px, which is every phone held upright (the widest are about 440),
  and 96 from there: a phone held sideways, a tablet, a computer (e2ac5074).
  **Answered** on the 480, which was Claude's: “Yes, 480.”
- **Q452. Full screen's icons** (SD-07, E43). BVJ, 2026-12-02: “Use Lucide
  maximize with the fullscreen button and minimize with Exit fullscreen.” Built
  (5a348761) on Study's title row, where the button had its words alone: the icon
  comes before the word, and changes with it. Present mode's own “Full screen”
  has its words alone, as the buttons beside it do, so it is as it was. Other
  choice: the same two icons there. Cost: small. Recommendation: as built.
- **Q453. The line's book and chapter, one button** (RP-29;
  `PlaceLine.astro`). BVJ, 2026-12-02: “It doesn't make sense to have a caret on
  both the book and chapter number on the reading page since they both open the
  same menu.” Each part was its own button, as the record had it (“John” lists
  the books, “Chapter 1” the chapters), and both opened the one picker, the
  book's with focus in its field and the chapter's with focus on the chapter.
  Built (0b4b8f4e): one button, “John / Chapter 3 ▾,” with one caret, the picker
  hanging under it. Claude's calls: the words stay as they were; pressed, focus
  is in the field, so a passage can be typed at once, as with G, and a finger's
  press goes to the chapter, so no keyboard comes up over the panel; without
  JavaScript it leads to the book's chapters on /read; a screen reader hears
  “Choose passage. Current: John, Chapter 3,” as on the phone. Other choices:
  “John 3 ▾,” as the phone has it; two buttons with one caret; a menu of its own
  for each part. Cost: small. Recommendation: as built.
- **Q454. The card without the verse's footnotes** (GK-11, GK-13;
  `tab-greek.js`). BVJ, 2026-12-02: “The Greek term card on Featherboa doesn't
  need to list the footnotes of the verse.” "In the LIT here" ended with
  “Footnotes on verse 1: a, b,” each letter opening This verse (Q376). Built
  (4f2e530b): the line is gone, and with it the row on every word outside the
  glossary, as GK-13 says. Claude's calls: the Dictionary's line, “The LIT’s
  footnotes give its reasons,” stays, since it lists none; the help page's
  words follow. Cost: small.
- **Q455. The pane counts' icons** (SD-15; `pane-count.js`). BVJ, 2026-12-03:
  “On study, add glyphs with the numbers of panes. 1 rectangle-horizontal, 2
  columns-2, 3 columns-3.” Built (5eb5cfae): each number in “Panes 1 2 3” has its
  icon before it, in the number's color, and dimmed with it where the window
  can't hold the count; the Notebook, a sheet, and a collection have theirs on
  1 and 2. “Panes,” the numbers, the underline, and what a screen reader hears
  are as they were. Claude's call: the icon comes before its number, as Full
  screen's comes before its words. Cost: none left. Recommendation: as built.
- **Q456. An empty pane's second line** (SD-29; `study-tabs.js`,
  `desk-panes.css`). A pane with no tabs kept 5 pixels of its row, whose line
  stood just under the title row's. BVJ, asked on 2026-12-03 whether to remove
  it: “Yes.” Built (fe2d55a5): an empty pane has no row. A tab still drops anywhere
  on it. Cost: none left.
- **Q457. A tab dragged along its row** (SD-32; `pane-move.js`,
  `desk-study.mjs`, `study-tabs.js`). BVJ, 2026-12-03, on hearing that tabs
  already drag from pane to pane: “I didn't realize they were draggable. Leave
  that as it is,” then “Dragging to reorder the tabs could be nice.” Built
  (6a0c008d): a tab let go along its row, or between another pane's tabs, lands
  there, and a line shows where while it is held; on the rest of another pane it
  goes to the end, as before. Along its own row only the order changes. The
  open tab, the working pane, Lead, and what follows it stay as they were,
  which the tests hold in every arrangement of five tabs over three panes,
  drawn as one, two, and three. The way without dragging is “Place in row: 2 of
  4” in More, under “Move this tab to,” with “Move one place left” and “Move one
  place right.” **The words are Claude's, and BVJ's answer to them is “Yes, keep
  them”** (2026-12-03): those three; at an end, “Already first” and “Already last”; the label by the pointer where a
  tab can't land, “Drop along this row or on another pane to move this tab”; and
  what a screen reader hears, “Greek moved to place 2 of 4.” Claude's other
  calls: the step keeps its menu open, so a tab can go several places; tabs
  folded into “2 more” count as after the ones that show, so a tab let go at the
  end still shows; the open tab shown out of its order, ahead of folded ones,
  keeps its own place unless a tab is let go just after it; in a narrow window's
  row that stands for two panes, a tab joins the pane of the tabs it lands by,
  save the open tab, whose pane the others come to; with only one tab showing
  there is no row to drag along, so More's steps are the way. The line is the
  brand green with a foot and a head, so it isn't color alone; in high contrast
  it is thicker, clear of the open tab's frame. Two flaws in the drag before it
  are fixed: the label by the pointer, near the right edge, made the panes
  scroll, and after Escape the mouse's release opened the tab. Other choices:
  dragging alone, with nothing in More (WCAG 2.5.7 asks for a way without it);
  Ctrl and an arrow on a tab, which nothing on the page would show. Cost: none
  left. Recommendation for the rest: as built.
- **Q458. The card's terms as links** (GK-09, GK-18; `tab-greek.js`). BVJ,
  2026-12-03: “I'd really like the word, lemma, and Strong number to be
  clickable. Keep the search selection menu that's already there, but add the
  terms as links as well.” Built (967c4db5): the word finds this form, the dictionary
  form every form, and the number its words, each in the Search tab after the
  Greek, as the menu's lines do; "Find this word ▾" keeps its four. Claude's
  calls: the card showed no Strong's number, so “· Strong’s G3056” joins the
  dictionary form's line; the three are in the links' green; pointed at or
  focused, each says what it finds (“Find this form,” “Find every form,” “Find
  this Strong’s number”), since the word and its form can read the same; a
  Ctrl-click opens the search page. Cost: small. Recommendation: as built.
- **Q459. What the pointer holds while a tab is dragged** (SD-32, MO-03; `pane-move.js`,
  `desk-panes.css`). BVJ, 2026-12-03: “Can we try having an animation of the tab
  shrinking and becoming lucide "folder" (but bigger than the other glyphs we
  use as icons on the site) held by the curser fist instead of just the curser
  fist not looking attached to anything?” Built to look at (566d88c7): once a
  press has moved 5px, a copy of the tab shrinks into the fist and the folder
  takes its place, then goes wherever the pointer goes. Claude's calls: the
  folder is 48px, where icons beside words are 14 to 20; its stroke is 2px, as
  the line's and the box's are, and it is filled, so words under it don't run
  through it; it hangs from the fist by its top edge, with the folder's own tab
  in view; the change takes 260 ms (Large), which is long enough to see it
  shrink; the tab's place in the row is kept, faded to 40%; the line, the box,
  and the label stay above the folder, and the label moves to below it; in high
  contrast it is an outline in the system's highlight color; a reader who asks
  for less motion gets the folder at once; a screen reader hears nothing new.
  Letting go ends it at once, with nothing played backward. The browser draws
  the fist, and the folder is placed for Chrome's on Windows; another browser's
  may sit a few pixels off. Other choices: a quicker change (180 ms); the folder
  in the middle of the fist, which covers more of it; a folder that opens back
  into the tab where it is let go; the tab's name under the folder; the fist
  alone, as before. Cost: none left. Recommendation: as built. BVJ, the same
  day, having seen it green: “Let's make it not green” (d0d35f08). Its line is now
  the text's ink, and its fill is the page with a tenth of that ink in it, by
  day and night; the line and the box that show where a tab lands stay green.
  BVJ, having seen that: “I like it ok. Is there a way to have the actual tab
  pop out and move with the mouse?” Built to look at in the folder's place
  (bbd40a8f); undoing that commit brings the folder back. Past 5px the tab
  itself lifts out of its row, gripped where it was pressed, and goes where the
  pointer goes. Claude's calls: it grows by 8% and takes a float's surface,
  edge, and shadow over 180 ms (Settled), at once for a reader who asks for
  less motion; an open tab keeps the line under its name; its place in the row
  stays, empty; over another pane the words “Move to left pane” are by the tab,
  not in the pane's middle, where they covered it; a screen reader hears nothing
  new. The line that shows where it would land is drawn over it, and the tab in
  hand covers the names of the tabs under it. Other choices: the tabs sliding
  apart to make room, as a browser's do, in place of the line; the tab flying to
  its new place when it is let go; the folder; the fist alone. Cost: none left,
  save for the first two. Recommendation: the tab itself. **Answered** (BVJ,
  2026-12-03, offered the tab as built, the tab with the others sliding apart,
  and the folder): “The tab itself.” As built, then, with the line.
- **Q460. BVJ's version of Home's first screen** (Q162, Q451, FR-20; BDR's
  E258 to E260; `index.astro`, `home.css`). From a session on Home alone,
  2026-12-03, by mockups on the real page (a private artifact, “Home: BDR's
  ideas”). BVJ, in order: “Center the Q&A too”; the claim and the question at
  Fraunces's heading weight, the claim smaller; “Have the left edges of each
  term in the three terms align with the left edge of the text in the cards
  below them. Have the Fraunces Light change to Regular, and give them both
  wonk”; “give "A Bible that's *for* everyone" the same size as the
  "Introducing..."”; more room above it, and “if it's not the same font color,
  it should be”; “Make the Q&A smaller on mobile”; “Underline "A Bible that's
  *for* everyone" with green,” then “Try replacing the plain underline with
  one that looks hand drawn”; “Make the CTA Buttons bigger”; “Put a band, full
  width across the screen, behind the Q&A”; “Take the passage and footnote out
  of BVJ's version. Take out some of the space above the buttons”; “Add a thin
  dark line between the buttons and the Letter”; and, after the band in green,
  Sunshine, and gray, one band and two: “Make BVJ's version gray band at the
  top, no band and keep thin line for Letter,” then “build it.” Built as drawn
  (d60e4c18; src/pages/CLAUDE.md, "The front page," has it whole). Claude's calls: the
  band's gray is the strong tint (the text at 7.5%), not a gray of its own;
  the name's three lines are in the markup, so they break nowhere else; the
  large part's two thirds start at 480px, where the site's other phone rules
  do, not at 601; the underline is an SVG mask over LIT Green, which draws
  nothing in forced colors or on paper; Continue reading's button is the
  larger size too, beside the other two; on a phone the line before the letter
  has 32px above and below it, the scale's step nearest the mockup's 40, and
  48 from 480px; the pairs line up by a 1px unseen edge, as a card's is, and
  not a 25px padding the scale has no step for. **What follows from it**: the
  announcement gate kept the apps' window off Home because of the passage,
  so with it gone the window would open over Home from a visit's second
  page. Claude kept Home free of it by its address and put it to BVJ: “Let
  it open there as long as it's not the landing page when someone first
  arrives at the site.” The gate's first rule already says that (never on a
  visit's first page), so the address check came out again and Home is a
  page like any other (`announcement-gate.js`). BVJ then went through the
  site page by page: “It should not open on /study but yes on /read and
  /apps and /release-notes. Not on /whats-new but yes on glossary, articles,
  and podcast pages. Yes on /about, the commitments, the license page, and
  the LSC page. No on /support and /contact. No on the settings and
  accounts pages. No on /help. Yes on /search, /privacy, terms and
  conditions, and colophon,” “and of course, none of the pages for a
  scripture book.” So `/apps`, `/privacy`, and `/terms` left the gate's list
  of pages and `/whats-new`, `/support`, and `/contact` joined it; Claude
  put `/contact/thanks` with `/contact`, and “/help” is Study's help page,
  already on it (62dfaa78). Of the pages left unnamed, BVJ: “no for
  /app-support, /unsubscribe, the 404 page,” and then of the last, “Maybe
  we should allow it on 404. It might help give the user some direction.”
  So `/app-support` (with its thanks page) and `/unsubscribe` joined the
  list and the 404 page stays open to it; `/courses` alone is unnamed (`src/components/CLAUDE.md`, "The announcement
  popover," has the whole list). `home-notes.js` is gone. At
  1440 by 900 “Read John 1” starts below the first screen, as the mockups
  showed; on a phone it already did.
- **Q461. A new pane at the right edge for a dragged tab** (SD-32, SD-33;
  `pane-move.js`, `desk-study.mjs`, `study-tabs.js`, `desk-panes.css`). BVJ,
  2026-12-03: “Would it work to have it so that if I drag it to the far right
  side of the screen while there are 1 or 2 panes, it would have another pane
  peek onto the screen to receive it, and if I release it there, it adds that
  pane?” Then, told how it would go: “Yes, build it.” Built (10d92844): a tab
  dragged to within 32px of the panes' right edge (the screen's, in Full
  screen) brings in a strip 120px wide with a dashed green edge, “New pane,”
  sliding in from the edge at the Settled speed; the panes under it don't move
  or shrink. Let go there, the count goes up by one and the tab is in the new
  pane at the right, open, that pane the working one; the other panes keep
  their tabs, and the count's own widths are used. Let go anywhere else,
  nothing changes. Claude's calls: the strip stays while the pointer is
  anywhere over it, so it doesn't flicker at its edge; the edge wins over a row
  of tabs or a pane under it; above or below the panes isn't the edge; it
  isn't offered at three panes, where the window can't hold one more pane of
  280px, in a narrow window that draws fewer panes than the count, or for the
  last pane's only tab, which would leave the same tabs with an empty pane
  where it was (BVJ was told of the only tab of the only pane, which is one
  case of it); only Scripture has it, since a side place's second pane is the
  one beside it; the label by the pointer where a tab can't land adds “or at
  the right edge”; a screen reader hears “Footnotes moved to a new pane at the
  right.”; in high contrast the strip's edge is the highlight color; a reader
  who asks for less motion gets it at once. The way without dragging is “New
  pane at the right” under “Move this tab to” in More (“Move this tab to a new
  pane at the right” to a screen reader), there whenever the drag offers it,
  with one pane too. It brings back a small part of what “What goes from
  today's desk” let go, dragging onto a pane's edge to split it: one edge, the
  right, and only to add a pane. Other choices: the panes shrinking to make
  room as it peeks in; the left edge too; a drop on any pane's edge splitting
  it, as before. Cost: none left. Recommendation: as built. (Numbered Q460
  in its first commits, until #782, opened first, was found to hold that
  number; renumbered in ab9f047a.)
- **Q462. The tour's step about the Notebook tab** (`tour.js`). BVJ,
  2026-12-03: “The step introducing the notebook tab highlights the
  notebook menu instead.” Fixed (fc1deb45): the step marks the Notebook tab
  itself. Cost: none left.
- **Q463. The Footnotes tab's Pin** (`footnotes-view.js`, `desk.css`). BVJ,
  2026-12-03: “Let's move the pins in the footnote tab to the right edge of
  the same line as the footnote marker and reference.” Built (87c3c0fc):
  Pin stands at the right end of the letter's line, centered on it, so its
  word keeps the line's height. Cost: none left.
- **Q464. All settings without switches for marks** (DI-13, DI-21;
  `note-settings.js`, `settings-page.js`). BVJ, 2026-12-03: “I don't think
  the marks toggles need to be on the settings page.” Built (d2866c97): All
  settings has no marks section, and the Display tray's “Your marks” is the
  one switch, so a reader shows all of their marks or none. That reverses
  DI-13's finer choices and part of DI-21. A kind turned off alone there
  comes back on when Study opens, unless the reader's marks are hidden.
  Cost: none left.
- **Q465. A hint that “>” lists the commands** (BVJ's question, 2026-12-03:
  “Would it be good to add a tooltip, or just taking up space and creating
  clutter?”). Meanwhile: “Notebook actions” in the search tray opens the
  same list, whose window says to type “>”. Claude's recommendation: no
  tooltip, since a field's tooltip shows only to a mouse resting on it; if
  one more hint is wanted, the field's placeholder could read “Search, or
  type > for commands” where Study is on, which takes no room. **Open**
  (BVJ's).
- **Q466. Over another pane, a line at its row's end, not a box over the
  pane** (SD-32; `pane-move.js`, `desk-panes.css`). BVJ, 2026-12-03, trying
  Q461: “I'm not sure about the pane outline for a pane that's already
  there. It can allow the tab to be dropped, but maybe not mark the whole
  pane? I'm not decided.” Four ways were mocked over the right pane: A, as
  built, the dashed box and tint over the whole pane; B, the line at the
  end of its row, the words by the tab; C, a box around its row of tabs
  alone; D, no mark, the words alone. Claude recommended B: it shows where
  the tab will land, it is the mark a row already uses, and it covers none
  of the pane's text, which leaves the new pane at the edge the only box.
  BVJ: “B: line at row end.” Built (146474fd): letting go anywhere on the
  rest of another pane still puts the tab at the end of its row; while it
  is held, the line stands past the row's last tab that shows (where the
  tab, open, will be drawn, folded tabs or not), and “Move to right pane”
  is a label by the tab in hand, inside the panes. Claude's call: a row
  that shows no tab gets the words alone. Other choices: C or D; a faint
  tint on the pane with the line. Cost: none left. Recommendation: as
  built. (Numbered Q462 in its first commits; Featherboa's own Q462 to
  Q464 landed first, and its record runs the queue to Q465, so this is
  Q466.)
- **Q467. The sheet editor's font** (SH-50; `sheet-text.js`). BVJ,
  2026-12-03: “The font options in the sheet editor can be removed. It's
  redundant with the heading/quotation/etc. setting.” Built (4dcf7d49,
  whose message says Q466): More formatting has no Font group, since the
  Paragraph menu's Heading and Subheading set the headings' face. That
  reverses SH-50's menu. The format keeps `display`, so a sheet that holds
  one draws and prints it as before. Cost: none left.
- **Q468. The Collective's page** (BP-07; the page and its stylesheet).
  BVJ, 2026-12-03: “There's a lot of
  extra space above ‘Who we are’ on the LSC page. Also, remove the carousel
  from that page.” Built (124de1df): the moving row of six brief cards is
  gone, so the commitments and goals are the details under their heading;
  the top, which was a window tall, is as tall as what it holds, with a
  section's 48px after it. `CardCarousel.astro`, used nowhere else, went
  with it. Cost: none left.
- **Q469. The footer's last line** (HD-36, HD-49; `footer.css`). BVJ,
  2026-12-03: “in the footer, the row of links that starts with ‘search’
  can move up.” Built (124de1df): it stands 32px under what is over it,
  where it was 48 (64 on a computer). Claude's call: 32, the groups' own
  gap, with the newsletter keeping its 48 under the groups. Other choice:
  24. Recommendation: as built.
- **Q470. /contact's emblem** (BP-07). BVJ, 2026-12-03: “Remove the logo
  from the /contact page.” Built (124de1df): /contact has none, nor its
  thanks page, which ends the same form. App support's two pages, drawn the
  same way, kept theirs until BVJ: “Scrap the logo from the app support
  form page too.” Built (8b860d75): none of the four has it. Cost: none
  left.
- **Q471. /apps' links to the site's own pages** (AP-39; `apps.astro`,
  `SameSiteLinks.astro`, `src/lib/same-site-links.mjs`). BVJ, 2026-12-03:
  “The app support contact link on the /apps page took me to the live site
  instead of that page in the preview I was looking at.” The mirror writes
  App support's and the commitments' addresses in full, for the LSC site's
  copy. Fixed (124de1df): litbible.net writes a link to its own pages from
  the root, so a preview's opens the preview's page; the mirrored files are
  unchanged. Cost: none left.
- **Q472. The stock photos** (`IMAGE-CREDITS.md`). BVJ, 2026-12-03: “I
  think there's only one stock photo left on the site: /support. Keep it or
  scrap it?” and then “oh, they're still on articles too.” There are more:
  each of the 13 articles has one (BVJ kept them: “Every article keeps its
  picture,” `SITE-FEATHERBOA.md`), the podcast page's top has one, and a
  draft chapter shows one. /support's book-heart is among the ones never
  traced to a source or terms. Claude's recommendation: scrap /support's,
  since its terms can't be shown and the page reads whole without it; keep
  the articles', each its article's and the picture a shared link shows,
  but trace the nine untraced ones and replace any that can't be traced.
  BVJ: “Remove support's stock photo.” Built (8b860d75): /support's top
  is its words alone, in the body's column, and the photo left the site and
  `IMAGE-CREDITS.md`. The articles' pictures, and tracing them, are still
  **open** (BVJ's).
- **Q473. A hairline over each of Home's three terms** (Q460, FR-20;
  `home.css`). From the mockups in the artifact “Home: BDR's ideas,”
  2026-12-04. BVJ asked to see “a hairline above each of the glossary
  terms,” then the line at a third, a half, two thirds, and the full width,
  then “how it breaks up the sections above and below them,” and said why:
  “I'm trying to help visually break things up so that it's not all one
  long trail of text, but I am hoping to keep some connection between the
  Letter and the terms. That's why I'm thinking about partial lines. I think
  my favorite for desktop are 1/2 and 2/3. For mobile, full or 1/3.”
  Claude recommended half on a computer (two thirds is near the width of
  the longest pair, so it reads as an underline cut short) and a third
  where the pairs stack (a full line there boxes each pair and puts an edge
  under the letter), each starting where the pair's words start rather
  than at the card's edge, since a short line belongs to the words under
  it. BVJ: “Draw that,” then, against no line, “add it to featherboa.”
  Built so: the cards' hairline color, 24px over “Traditionally,” half a
  card's width from 820px (where the pairs stand across) and a third under
  it, and none over “Read the glossary.” Claude's call: the half follows the
  820px rule that puts the pairs across, so at the larger text sizes, where
  fewer stand across from 820px, it is half of a wider column. The full-width
  lines over the questions further down stayed the page's firmer break until
  E263 (BVJ, 2026-12-04) drew the questions as cards (c05d80c1); the cards'
  boxes, the apps' through the questions', are that break now.
- **Q474. The pin glyphs** (CT-17, E67; `pins.js`, `glyphs.js`). BVJ,
  2026-12-04: “sitewide, replace the pin glyphs with Lucide ‘pin.’” The
  thumbtack was one of Study's icons still drawn by hand (the ledger's
  Phase 2 note). Built (d434c663): Lucide's pin is in the set, and it
  draws a footnote's Pin wherever it shows (the Footnotes tab, the margin,
  a pinned row in the Notebook tab) and a pinned footnote's kind line (a
  collection, the Trash). It still shows its state (E67), outlined and then
  filled, at its 14px, in the set's 1.5 stroke. Claude's calls: the
  thumbtack alone stays where it stood alone (a pinned row, NB-36, and a
  tight margin, E81), named as before; the help page and the tour keep the
  word “thumbtack,” which still says what it is. Cost: none left.
- **Q475. The help page and the tours, up to date** (/study/help/,
  `desk-first-use.mjs`). BVJ, 2026-12-04: “ensure /help and all tours are
  up-to-date,” before the testers' checklists were written from them.
  Built (292e112b): the three tours (the Notebook's 10 cards, Study's 7,
  the Sheets' 8) walked on the built site, every card finding its target and
  every name it quotes on the screen; Study's “Your panes” now says a tab
  dragged to the right edge gets a new pane, up to three (Q461). The help
  page read against the code, and nine places mended: the Footnotes tab
  lists each footnote in full with its verse and its Pin at the right end of
  its letter's line (Q463; it offered a note, which a footnote has not had
  since E79); a label's chip opens its menu (E255), where it said a press
  acted; the names as the screens draw them (“Import sheet file,” “Download
  full backup,” “This selection,” “Wider text” and “Narrower text”); the
  Notebook's menu always has “Take the tour”; the search box looks in
  the Notebook on a computer, not “with Study on”; and the Greek's
  apparatus compares five editions, the Greek text behind the NIV the
  fifth (`tab-greek.js`'s `EDITIONS`; found as the testers' checklist was
  walked, 2cc63606). Claude's calls: the
  accounts' sections stay on the page as they were, marked as being tested,
  since accounts open by their own change; nothing was added for what the
  page already covers in other words. Cost: none left.
- **Q476. The Glossary tab counts what its line names** (/search, the
  tray, Study's Search tab; `glossary.astro`). Found walking the testers'
  checklist: in Study's Search tab, “pistis” showed Glossary 0 over
  “Pistis is in the glossary →.” The line finds an entry by its own words
  in the term map (SE-21), its transliteration among them; the tab counts
  Pagefind's results, and Pagefind never held the transliteration, the
  Greek line under the pair being out of the index. Asked “Make the Search
  tab's Glossary count match its ‘is in the glossary’ line?”, BVJ,
  2026-12-04: “Yes, fix it here.” Built (b9e30f8f): each entry's
  index-only words in its heading end with its transliteration, so
  “pistis” and “sarx” open on the Glossary tab with Faith and Flesh (1
  each) on /search and in Study's Search tab, where they said “No
  results”; “trust” still opens on Scripture with the line over its
  verses. The span stays unseen and unheard, and no glossary file changes
  (`test/glossary-learn.test.js`). Claude's call: BVJ's rule against
  transliterated Greek in topics (2026-11-04) governs chapters' topics,
  where a plain search looked Greek; a transliteration that finds its own
  entry is the line's promise kept. Cost: none left.
- **Q477. The sidebar's counts keep up** (Study's sidebar, `sidebar.js`).
  Found walking the testers' checklist: the Notebook's and Collections'
  counts changed a moment after the pane they belong to. The sidebar
  waited 400 ms after every change before reading the notebook again,
  each change starting the wait over, for a sheet that autosaves as it is
  typed in; every other change waited too. Asked “Fix the sidebar's count
  lag here?”, BVJ, 2026-12-04: “Yes, fix it here.” Built (142d2cfe):
  the first change counts at once, and the wait holds only the changes
  that follow it, which count once more when the notebook has been quiet
  for 400 ms. On the built site a bookmark made in Study's text shows in
  the Notebook's count 6 to 11 ms after the press, with the pane's list;
  a run of saves costs two counts (`test/desk-sidebar.test.js`). Cost:
  none left.
- **Q478. A question's caret** (/about's questions, /license's
  disclosures). BVJ, 2026-12-04: “On the FAQ's, I don't like the caret
  placement. I think it should be right-aligned on the last line of the
  question.” It trailed the words, and on a phone often stood alone on a
  line of its own. Built (0c30da3f): the summary is a grid of the words
  and the caret, the caret at the right edge and one line tall at the
  foot, so it sits in the middle of the last line (measured on every
  question at 320, 340, 359, 375, 768, and 1280px, in the default face at
  Medium and Extra large, Atkinson at Extra large, and OpenDyslexic at
  Large and Extra large: within a pixel of the line's middle, at the
  padding's edge). In OpenDyslexic under 360px the question's padding and the gap
  give way (16 and 12, the gap 8), since at Extra large on a 320px phone
  “commentary?” and the caret took the card's edge. Cost: none left.
- **Q479. The apps' announcement window leaves** (`Layout.astro`). BVJ,
  2026-12-04: “Let's go ahead and remove the app popover too. It'll be
  replaced by a Study announcement before launch.” Built (c326f021):
  Layout renders the launch's window while `src/lib/launch.mjs` holds its
  words, and nothing otherwise; `AppsLaunchPopover.astro` stays in the
  repo unimported, as `WelcomePopover.astro` does
  (`src/components/CLAUDE.md`, "The announcement popover"), with its QR
  code. The Android banner stays. On the built site no window opens on a
  visit's second to fifth page, on a computer or a phone, and nothing
  writes `lit_pv` or a cookie. `/privacy` still said the site sets the
  apps' `lit_apps_launch_v1`, and that page count waited for “the app
  announcement.” Asked whether to draft new words now, BVJ: “Draft it
  about the Study Announcement”; shown the draft, “Apply as drafted.”
  Applied (278adf8f): the one cookie is the Study announcement's,
  `lit_launch_study-opening`, set only on a computer, where Study runs; a
  sentence says the site no longer sets the apps' flag, and one already
  in a browser expires on its own; `lit-news-seen` joins the local
  storage list, for the “Study · New” mark; and the page count waits for
  “the announcement.” So Study's launch has the id `study-opening`
  (`src/lib/launch.mjs`), or /privacy changes with it: the cookie check
  holds the named cookie to `launchCookie`, and `test/launch.test.js` to
  the launch's id once it is set. The policy's date moves once, with step
  SK5's words (`STUDY-DESK.md`, Phase 6). Cost: none left. **Since**
  (2026-12-15; Q382): SK5's date moved on `main` by itself, so the date
  moves again on the launch day.
- **Q480. No Previous at the book's end** (`ChapterCtas.astro`; RP-08,
  WB-10). BVJ, 2026-12-04: “The "previous" button at the bottom of Read
  book pages don't really make sense, taking the reader back to the
  previous chapter when it's all on the same page. We can remove that
  button (unless you think it should offer to go back to the previous
  book or the book intro).” Claude's call: remove it. At the book's end
  the reader has read the book on that page, and the place line's ‹
  already goes back (to the previous book from chapter 1), and chapter 1
  links its introduction at its top. Built (4ac720df): the end that
  reading on places is Next alone, and a page opened at the book's last
  chapter hides its own Previous, with the note on drafts going back,
  while it reads on (`data-way-back`, `reading-page.css`). Without
  JavaScript a page is one chapter and keeps both; an introduction and a
  draft's page, which don't read on, keep theirs. On the built site: John
  21 “Acts 1” alone, the end of Titus after reading on “Philemon 1” alone,
  John 3 and Titus 2 without JavaScript both ways. A one-chapter book
  loses its way back with the rest (Philemon's “Titus 3”), and Jude, the
  last book published, keeps only its note, “Revelation is still being
  translated.” Cost: none left.
- **Q481. A footnote's references preview over it** (`lit-panel.js`,
  `ref-preview.js`; WB-18, RP-11). BVJ, 2026-12-05: “It looks like this
  build took away the feature of displaying the contents of a verse when
  the mouse hovers over a link to it. can we bring it back? There were
  guiding rules for Study Desk about it before featherboa. Check on them.”
  The rules: a reference previews on a mouse's hover, opens on a finger's
  tap, and is only followed from the keyboard (`src/lib/CLAUDE.md`,
  “Previews”); a typed reference in a note “links and previews as a
  footnote's does” (`src/scripts/desk/CLAUDE.md`, rule 16; N4, 2a); the
  Footnotes tab's references “still preview” (`footnotes-view.js`); and
  a panel opened on purpose is never replaced by a hover
  (`ref-preview.js`). What broke: where Study runs, a computer reads a
  footnote in the margin, and WB-18 took the list at the chapter's foot
  out of the flow, which was where a footnote's references previewed
  (they still do on the live site, Study on or off). The margin footnote
  is a panel opened on purpose, so its references previewed nothing; a
  note's popover on the three panes was the same. Built (d55fb682):
  a reference in the open panel's words previews over that panel, which
  stays (`showOver`). Leaving the link closes the preview alone, Escape
  closes it first and the footnote next, a press in it (its × too) is
  inside the footnote, and another panel taking the footnote's place
  takes it too. A finger's tap is unchanged, and so is Go deeper's sheet,
  whose links go where they say (Q174). The Footnotes tab was never
  broken. On the built site: 1 Corinthians 1's note u, “See Matthew
  16:18,” at 900, 1100, 1440, and 1920, and from a LIT tab on /study,
  the preview under the link and over the note's foot. Cost: none left.
- **Q482. A bookmark's mark shows its row in the Notebook**
  (`notes-margin.js`, `panel.js`, `tab-mine.js`). BVJ, 2026-12-05: “In
  featherboa, I think clicking on a bookmark icon in the margin should
  reveal it in the notebook tab for that page,” “opening the tab with the
  bookmark entry visible, but maybe also flashing a boarder around the
  entry briefly.” Built in c7335170, on its own PR: the mark is the kit's
  plain button, named “Bookmark that stays put, John 3:16. Show in
  Notebook” (the verse menu's row's words) with the shared tooltip, its
  glyph where the picture's was. A press opens or expands the Notebook on
  its Notebook tab at the mark's own chapter, draws the row's page where
  it is past the first 200, lets go of a filter that hides it, brings it
  into view, and rings it in `--color-press` for 1.4 seconds, fading at
  the Settled leaving speed; focus goes to its reference. Claude's calls:
  near a chapter's end the mark may be in the chapter read on into below
  the one in view, and the tab lists that chapter until the reader's
  chapter changes (This verse and Footnotes keep to the chapter in view);
  reduced motion keeps the ring and loses only the fade; where there is no
  panel the mark stays a picture. The help page's line on bookmarks says
  “Click it to find it in the Notebook tab.” Cost: none left.
- **Q483. A reference anywhere previews over an open panel**
  (`ref-preview.js`; Q481). BVJ, 2026-12-05, from a screenshot of John 3
  at 1536 with a note's popover open in the left pane: the popover's “John
  4” previews (“the one that is fixed”); the Notebook tab's headings,
  “John 3:1” and “John 3:3,” “do not and should not show the preview”;
  and the same note's “John 4” in the Notebook tab “*should* show the
  preview but *doesn't*.” Why: a panel opened on purpose was never
  replaced by a hover, and Q481 let only a link in that panel's own words
  preview over it, so a note's popover left open stopped every other
  reference on the page; with nothing open, the tab's link previewed.
  Built (d75346fe): while a panel the reader opened is up (a footnote, a
  note's popover, a verse menu), a reference hovered anywhere previews over
  it, and it stays. One a hover opened (a preview, a key term's card) is
  still replaced, since covered it would close itself as the pointer left
  its word and take the preview with it. The headings stay unpreviewed:
  they aren't among the links the preview takes. On the built site: a note
  written through the verse menu, its popover opened from its circle, and
  the Notebook tab's “John 4” hovered, the popover staying and the preview
  under the link. Cost: none left.
- **Q484. Bookmark works again on a verse holding one that moves**
  (`desk/actions.js`; Q413). BVJ, 2026-12-05: “when a verse is full of
  bookmarks, the bookmark button doesn't work but it doesn't tell you
  why.” Why: Q413 (2b735f4a6, a bookmark has no name) took away the name
  that Start following's accessible name was read from, so on any verse
  holding a bookmark that moves, wherever the page follows the reader, the
  press threw before its lines were drawn, full or not, and only the
  console said so. Built (ad198e25): the name is the line's own (“Start
  following bookmark that moves,” or “Start following bookmark” where the
  verse holds one), and `test/desk-verse-actions-dom.test.js` presses
  Bookmark on a verse holding one of each kind. On the built site, BVJ's
  steps on John 3:3 (one that stays put, one that moves and is followed,
  then another that moves): Bookmark shows each one's lines and the
  resting one's. Q413's other files hold no other name it took away and
  still used. BVJ's other question, why the followed bookmark took no
  place on its verse, is E9's rule (settled with BVJ, 2026-11-06: the
  verse it rests on doesn't count as bookmarked), and is put to BVJ;
  nothing changed. Cost: none left.
- **Q485. The bookmark you follow counts on its verse, and isn't left
  where another moves** (`desk-store-core.mjs`, `desk-bookmark-change.mjs`,
  `desk/actions.js`, `bookmark-stop.js`; E9). BVJ, 2026-12-05: “It allowed
  me to create two moving bookmarks (plus a stationary one) on the same
  verse,” “It seems like the one that was following didn't take up a slot.
  Is that how it should be?” Since E9 (BVJ, 2026-11-06) the verse a followed
  bookmark rests on didn't count it. Answered: “Yes it should count.” Of the
  followed one landing, as the reader reads, on a verse that already has
  one of each: “maybe a simpler fix is just that it can't be made to stop
  following if there is already a moving mark there.” Built (7fb21d90): the
  bookmark this tab follows counts as its verse's one that moves
  (`followChoices`, `planBookmark`, `roomAt`, and `planBookmarkEdit` take no
  `except`), so where it rests the menu's Add bookmark is for one that
  stays put, its switch fixed, and the form refuses to make another one
  move there or move one there; Remove and the menu's lines still leave it
  out (`bookmarksOn`'s `except`), as E9 has it. It still lands on any verse
  as the reader reads. On a verse that already has another that moves
  (`anotherMovesOn`), the menu's “Leave it here” is unavailable, its reason
  added to the resting line (“This verse already has a bookmark that
  moves, so it can’t be left here.”), and the Notebook row's “Stop
  following” says in the bar “John 3:22 already has a bookmark that moves,
  so this one can’t stop following there. Read on to another verse first.”
  and follows on. Claude's calls: the words, and that only those two stops
  refuse; a follow that ends there another way (following another
  bookmark, a pause running out, another tab taking it) leaves the two, as
  E9 accepts. BVJ also asked that “only one bookmark should be able to have
  following turned on at a time,” and then: “I meant only one followed, but
  I suppose if there are more than one tab open, then each can have a
  following. It sounds like it's already built that way.” It is: one per
  tab (BVJ, 2026-10-29). The help page says it in its paragraph on a
  bookmark that follows. On the built site at 1536: John 3:20 with one that
  stays put and the followed one resting offers no Add bookmark; read on
  to 3:22, which has one of each, the followed one lands there, “Leave it
  here” is unavailable with its reason, and the row's “Stop following”
  shows the bar and keeps the follow. Cost: none left.
- **Q486. The bookmark you follow steps aside from a verse that already
  has one that moves** (`desk-store-core.mjs`, `bookmark-follow.js`,
  `store.js`; E9, Q485). BVJ, 2026-12-05: “In the off chance that following
  gets paused while it's resting on a slot with a moving bookmark, we need a
  rule for what happens to it if the user leaves the site and it
  automatically stops following,” and “forcing the user to go back and take
  care of it is asking too much. The solution should be automatic.” Closing
  a tab ends a follow without running any of the site's code, so no rule
  applied as a follow ends could cover it. Claude offered two automatic
  ways, the followed bookmark stepping aside or the next visit repairing it,
  and recommended the first. BVJ: “your recommendation.” Built (54efa3b2):
  the follower and “Move it here” never put it on a verse that already has
  another bookmark that moves. It waits on the nearest verse before it in
  the chapter, or at a chapter's start the nearest after it, passing over a
  verse the LIT leaves out (`restingPlace`); where every verse has one, it
  stays where it is. The move reads the chapter in its own transaction
  (`byChapter`, new among `store.change`'s reads), so two tabs' followers
  can't both take one verse. Q485's refusals stay, for two that a merged
  copy of the notebook (a sync, an import) brings together. The help page
  says it in its paragraph on a bookmark that follows. On the built site at
  1536, with one that moves on John 3:22 and the followed one reading on
  from 3:20: at 3:22 it waits on 3:21, whose menu offers “Leave it here,”
  and left there, 3:21 and 3:22 each hold one that moves. Cost: in that one
  case its mark sits a verse back from where the reader is.
- **Q487. Home's terms are twelve, in a row that moves by itself on a
  computer** (`index.astro`, `home-terms.js`, `home.css`; FR-11, MO-07).
  BVJ, 2026-12-05, from options drawn as pictures: “It'll be different
  mobile vs desktop. 12 total. Agathos and kakos should be included. I'll
  let you recommend the rest. One at a time on mobile, with the next card
  peeking into view so that it is clear it's swipeable. It doesn't move by
  itself on mobile. It also doesn't loop back to the beginning. No dots.
  For desktop, it should move itself but be able to have the user control
  it as well. It should be pausable, but also, as soon as a reader
  controls it manually, that should also pause the auto-movement. Desktop
  should be three at a time, moving in sets of three (four total sets),
  with enough time to read all three before it moves. With dots. The
  current dot should be stretched wider. It should start over at the first
  set after the fourth set.” After a working prototype: “replace submit
  and Hell,” “add a feature of the wide dot filling in gradually to show
  how much time before it moves,” “maybe 10 seconds instead of 12,” and
  “It should start on its own once it comes into view.” Asked whether
  twelve was too many on a phone, BVJ took Claude's recommendation that
  both show the same twelve. “Build it.” So the start-over is BVJ's one
  exception to MO-07's “nothing loops,” and only on a computer. Claude's
  calls: the ten terms beside agathos and kakos (faith, salvation,
  righteousness; sin; repentance, forgiveness, grace; church, atonement,
  spirit), each an entry's own words, “Good [2]” shown as “Good”; the wide
  dot's fill is the clock, a Web Animation, so global.css's reduced-motion
  rule doesn't end it at once; it waits while off screen or in a hidden
  tab, and holds (its fill with it) while a pointer is moved over the row
  or the keyboard is in it; a sideways wheel, a press, or an arrow key on
  the row stops it, but a wheel down the page and Tab through its links
  don't; with reduced motion it starts stopped, moves on at once when
  played, and fills in four steps; Pause carries its word, since a pause
  icon isn't one of those that stand alone; it is sets from 820px where
  three of the pairs' columns fit at the reader's text size and face, and
  the phone's row anywhere else; a LIT word's part wraps at its spaces in a
  card (“reorienting the mind”); without JavaScript the row scrolls with
  nothing moving and no dots; on paper the twelve print in three columns.
  On the built site at 820, 1024, and 1440 (three faces, Extra large, night)
  and at 320 and 375 on a phone, the computer's row moved on after ten
  seconds and the phone's ended at the twelfth, and no word ran past its
  card from 280px up; under a 340px window a pair's title follows the
  card's width in every face, as OpenDyslexic's did. Cost: none left.
- **Q488. Home's terms on a phone, each on a card that grows into place
  and lifts** (`home.css`, `home-terms.js`; FR-11, SU-05). BVJ,
  2026-12-05: “Instead of the fade on mobile, let's put each on a
  discreet card. The peeking ones should be smaller and grow into place.
  Then they should shrinking back into a peeking card on the left as the
  user continues swiping. The first one should only have a peeking card
  on the right, and the last one should have it only on the left.” Then,
  having seen it: “The card in view should be shadowed, so that the
  shrinking and growing looks like lifting.” Claude's calls: a card is
  drawn as Home's other cards are (a hairline at `--radius-float`), and
  the short hairline over each term leaves the row, the card's edge
  saying the same; the card in view stands in the middle
  (`scroll-snap-align: center`), and the room either side of the middle
  is the list's `::before` and `::after`, so the first and the last stand
  there too; the script sets each card's `--peek` from its distance to the
  middle, at most once a frame as the row scrolls, and the edge it keeps
  still (the one nearest the middle, so the 8px between cards holds), and
  a peek is 90% of a card, its size following the finger with no
  transition of its own; the lift is the float's surface, edge, and one
  shadow under the card's words, as opaque as the card is near the middle
  (by night, which has no shadow, the float's lighter surface), the one
  card on the site that floats without going away, by BVJ's word; the
  list's padding above and below, taken back by its margins, keeps the
  shadow whole, and “Read the glossary” stands 32px under the card; the
  row reaches 24px past the column at each side (the screen's edges on a
  phone), so the card in view is the column's width, lined up with the
  cards under it, and a peek is 16px of a card's blank edge, never its
  words (a narrower card, tried first, cut letters into the peek, and one
  held to a pair's width did at 600 to 700px); its edge drawn, a card's
  padding is whole at both sides and its title follows its width
  (OpenDyslexic's words came within 1px of the edge at 320 to 360px
  before); with reduced motion the cards keep their size and the one in
  view still lifts; nothing fades once the script runs. The cards are
  4b5dc5af, the lift b4a6f727. On the built site from 320 to 768px in three
  faces at Medium and Extra large, by day and night, every card kept
  24px right of its words, every peek was 16px, the first card had a peek
  on its right alone and the last on its left, the card in view lifted
  and the lift went as it shrank, the page never widened, and the console
  was clean. Cost: none left.
- **Q489. Home's terms on a tablet: two across held upright, three held
  sideways** (`home-terms.js`, `home.css`, `index.astro`; FR-11). BVJ,
  2026-12-05: “Desktop seems good as is,” and “Maybe tablets should show
  two at a time in portrait or three in landscape or something like
  that. You can do the measuring to see what makes sense.” Measured on
  the built site at the tablets' own sizes (744, 768, 820, 834, and 1024
  wide upright; 1133, 1180, and 1366 sideways): upright, three across
  left columns of 212 to 240px, the LIT's words on two lines and, at 744
  and 768, reaching the column's edge, where two across leave 330 to
  460px and from 820px line up with the two cards under them; sideways,
  three across leave 335 to 413px. So: three from 820px in a window wider
  than it is tall, where three fit (a computer's window, or a tablet held
  sideways); two from 700px where two fit (a tablet held upright, or a
  text size too large for three); the phone's cards anywhere else.
  Claude's calls: the window's orientation rather than a width alone, so
  every computer window keeps its three (BVJ: “Desktop seems good as
  is”); sets of two move on and stop as sets of three do, with six dots,
  each named for its two words (“Words 1 and 2”); without JavaScript the
  same widths and orientation decide; the probe became one pair's least
  width and the sets' gap before it, held against the section, so neither
  the row's narrower gap nor its reach past the column moves the line
  between sets and the row (its padding outside its width: the site sizes
  boxes border-box, and inside it put OpenDyslexic at Extra large three
  across on a tablet held sideways, 6px past the column). The code is
  b4a6f727. On the
  built site in three faces at Medium and Extra large: phones have the
  cards; upright tablets two (OpenDyslexic at Extra large at 744 and 768,
  where two don't fit, the cards); sideways tablets three (two in
  OpenDyslexic at Extra large at 1133 and 1180); computer windows at 900,
  1280, and 1920 three, as before (two at 900 at Extra large, where three
  don't fit and the row stood before); no words past a column, the page
  never wider than the window, and the console clean. Cost: none left.
- **Q490. The Greek word card's meaning first** (`tab-greek.js`,
  `desk-greek.css`; GK-08 to GK-10, GK-14, GK-16, GK-17, GK-23, GK-25;
  revises Q378). BVJ, 2026-12-07, comparing the card with main's: “It
  was better in the previous version overall, with the definitions being
  more accessible to the user, but there are some improvements with the
  newer version too,” then, on a mock of the recommended card beside
  today's, “Yes, build it.” Measured at 1366×768 before: at two panes
  the first definition was 398px down a card that shows 284px (σάρξ;
  λόγος 362px), and at three panes 492px, since Q378 put the Dictionary
  after the rows and the buttons. Now, top to bottom: a strip that stays
  at the card's top while it scrolls (the word, "Find this word ▾," "Add
  note," and Close on one line, a hairline under it once the card has
  scrolled); the dictionary form's line, which takes the chapter's count
  ("· 4 in this chapter"); the parsing as a plain line, with no "Form"
  label; "In the LIT here," for the glossary's words; then the
  Dictionary, its name and its two lexicons on one line, each UBS sense
  leading with its glosses in full ink, then its definition and its
  domain; and "A lexicon and the LIT can differ" after the first meaning.
  Elsewhere's row goes: its count is on the form's line, and its link was
  the dictionary form's own search (Q458). From main, the meaning first
  and its glosses leading; from Featherboa, the transliteration and the
  links (Q458), the two lexicons side by side (Q398), "Find this word ▾"
  with its four searches, and no footnotes (Q454). Claude's calls: where
  the word and the buttons don't fit on the strip's line, the two buttons
  fold into More (⋯), the kit's icon for it, holding the same four
  searches, a rule, and Add note (unavailable on a draft, with its
  reason), measured as `study-tabs.js` folds tabs and never while the
  strip isn't laid out; a draft's reason stays under the strip's line;
  the strip carries the card's top padding, since a sticky box stops at
  its scroller's padding, and the card keeps a keyboard's focus clear of
  it (`scroll-padding-top`); with no word chosen the hint comes first,
  and the strip shows only for Add note on a selection; while a lexicon
  loads, the caveat waits at the Dictionary's foot. The code is
  17bcef1e, and the help page's "A word's details" follows it in
  a0be4547. On the built site at 1366×768: at two panes (the Greek 508px
  wide) the first gloss at 249px for σάρξ and 189px for λόγος and ἀρχῇ,
  inside the card's 284px; at three panes (329px) 258px for λόγος and
  234px for ἀρχῇ, and 336px for σάρξ, whose "In the LIT here" comes
  first; the buttons in More at three panes and at 1024 wide, its menu
  the four searches, a rule, and Add note; the hairline once scrolled;
  the console clean. Cost: none left.
- **Q491. All settings holds settings, and each bulk delete is its
  place's** (`desk/settings-page.js`, `settings.astro`, `settings.css`,
  `display-tray.js`, `study/help.astro`, `privacy.astro`; DI-19, DI-21,
  DI-22, NB-26, NB-27). BVJ, 2026-12-10: “I notice the settings page has
  almost no settings. Only one in fact: toggle keyboard shortcuts on/off.
  The rest of it is telling users what the shortcuts are and then global
  notebook actions, not settings,” and of the actions, “The Notebook Place
  might make sense.” Each was in a place already: the Notebook's, All
  sheets', and All collections' Choose all (Ctrl+A), then Delete…, one
  undoable step; the Trash's “Empty trash…”; and the sidebar foot's “Back
  up…,” a window holding the same section. So Claude recommended taking
  them off rather than moving them, and filling the page with the choices
  Study keeps between visits, and BVJ: “Yes, build it.” All settings is
  Keyboard (the switch and the keys), then with Study a “Study” section of
  three, each writing the key its own control writes, so the two always
  agree: “Dictionary in the Greek tab” (UBS dictionary or STEPBible),
  “Notebook results in Greek searches” (a switch), and “Paper for sheets”
  (US Letter or A4, guessed from the browser's languages until chosen);
  then Account, once accounts open. Labels stay one at a time in Manage
  labels…. Claude's calls: Study's section opens no notebook, so a browser
  that refuses IndexedDB still shows it, and it follows other tabs; the
  paper's constants moved to `desk-sheet-paper.mjs`, which imports
  nothing, so the page doesn't load the copy's rules; a row of choices
  stacks where it doesn't fit, sooner in OpenDyslexic; a phone's Display
  tray leaves out “All settings,” where the page would hold only a switch
  for a keyboard, told by the device (one the apps serve, with a screen
  under 700px on its shorter side) and never by the window, so a computer
  zoomed in keeps it (WCAG 2.1.4); the help page's “Deleting everything”
  became the steps in each place, then clearing the site's data, for a
  shared computer; and /privacy's two sentences that named the old
  buttons were reworded, not a material change, so its date stays. The
  bulk plans went with their only caller. The code is 5ebd0963.
  On the built site at 900 wide: Keyboard, then Study's three, and no
  backup or delete; each choice wrote its key and took it back, one Tab
  stop a row; OpenDyslexic at Extra large kept each row on one line in
  the column; the notebook's store never loaded; the console was clean.
  In the pane's phone (Android, 375×812) the tray has no All settings; on
  a computer it is still the tray's last line. `npm test`, `npm run
  check`, and `npm run check:links` pass.
  Cost: none left; a “Delete all labels…” in
  Manage labels… could follow if wanted.
- **Q492. All settings retires: Keyboard is the tray's foot, its keys
  folded** (`display-tray.mjs`, `display-tray.js`, `global.css`,
  `study/help.astro`, `desk-sheet-copy.mjs`; DI-01, DI-15, DI-19 to DI-22,
  NB-24, NB-29, AC-22, BP-19). BVJ, 2026-12-10, of Q491's page: “Honestly,
  I don't think the two Greek settings need to be there,” then “If we move
  the paper size setting to sheets, and the keyboard shortcuts to display
  settings, we could just eliminate the need for the whole page.” Each was
  already made where it is used: the paper in a sheet's More, the lexicon
  in the Greek tab, Notebook results beside a Greek search, and the account
  in the header's “Sign in.” Claude asked whether the tray should list the
  keys under the switch, since Q398 keeps lines of words from under its
  switches, and BVJ: “Maybe it can be an expandable section to show what
  the commands are but is collapsed by default?” So the tray's foot is
  Keyboard: the “Keyboard shortcuts” switch, then “The keys,” a `<details>`
  closed on every page, its ▾ turning while open as the header's menus'
  do, listing `/`, `g`, ← → or `[` `]`, and where Study runs `h`. Claude's
  calls: the switch is described by the list, so a screen reader hears the
  keys closed or open; opening them scrolls the tray, never the page, as
  far as they need; a phone's tray leaves Keyboard out, by Q491's device
  rule (`offersShortcuts`, renamed from `linksAllSettings`), as the live
  site's tray leaves its keys out on a small touch screen; the page, its two
  scripts, its stylesheet, its tests, and its place in the sitemap, the
  places, and the announcement gate went, with nothing forwarding, since
  `/settings` never went live; the paper's constants went back into
  `desk-sheet-copy.mjs`, keeping Q491's one `PAPER_KEY`; the help page's
  links to the page went, and its Keys paragraph names Keyboard at the foot
  of Display. The code is 62b53677.
  On the built site at 1024 wide: the tray ends with Keyboard; the switch
  wrote `lit-shortcuts` and took it back, telling the page each time (“Your
  marks” kept H); “The keys” opened with its ▾ turned, the four keys listed
  with Study on, and the tray, not the page, scrolled to show them; the
  console was clean. In the pane's phone (Android, 375×812) the tray ends
  at View. `npm test`, `npm run check`, and `npm run check:links` pass.
  Cost: none left.
- **Q493. The What's New page, built for real** (`whats-new.astro`,
  `whats-new.mjs`, `pages/whats-new.css`, `SiteHeader.astro`,
  `MenuSheet.astro`, `LaunchPopover.astro`; BP-05, BP-06, NX-33). BVJ,
  2026-12-19: “The current /whats-new page (featherboa) is a placeholder,
  a quick build just to get an idea of what the page was about. Let's
  build it for real now.” Phase 7 had drawn each entry as a date, a title,
  and paragraphs. Now an entry is data the page draws whole: what it is
  about (the site, Study, or the apps) and its day over its title, the day
  a link to the entry itself, as a Release Notes entry's is; a summary a
  step larger (Subhead), so the summaries alone tell a skimming reader the
  news; then any of pictures side by side, its parts (a name over a
  sentence or two), closing paragraphs, and its ways in, each a link that
  stands alone (`.kit-go`). A hairline and space part the entries. The
  three drafts took the shape with their words kept, split at their
  sentences: the new site's five paragraphs are five parts, Study's four
  features four parts under its first paragraph, and the apps' entry
  shows the two phones from /apps' hero. **“See what's new →” opens the
  page at the entry it is about**: a header mark or the launch whose id is
  an entry's id links `/whats-new#<id>`, so Study's entry took the
  launch's id, `study-opening`, and the launch's window and “Study · New”
  open it there; anything else opens the page's top. Claude's calls, each
  BVJ's to change: no rail, since BVJ's Q305 answer names Release Notes,
  the page's sibling, as without; no filter by kind while there are so few
  entries; the day is the third ink until pointed at, as Release Notes'
  is; the parts' names are the text face at 600, with no icons, since the
  Greek has none in Study to match.
  **BVJ, the same day, on the preview: “Let's merge the new look and Study
  as one announcement. Include screenshots.”** So the launch is one entry,
  `study-opening`, since one merge opens both (Q373, Q375): a summary that
  says both, then a section for each under a heading (`h3`), “A new look”
  (“Here is what you may notice.” and its five parts) and “Study, in a
  public beta” (its first paragraph and its four features), the beta's
  paragraph after them, and four ways in: Read John 1, Open Study, Study
  help, and How this site is made. Each section shows a computer's
  screen: the Read page at John 1 with the Notebook beside the text, and
  Study in three panes (John 1, the Greek, and the chapter's footnotes),
  each with a night copy that the page shows in the reader's night (CSS,
  by both of the site's ways), so a page lit by day never lights up a dark
  one. They are 1200×750 WebP, about 100 KB each, taking the column in a
  hairline at a card's corners. `npm run build:whats-new-shots` takes them
  from a built site in headless Chrome, with Study's state made by its own
  model, as a reader who has met the tour sees them, so they are retaken
  from the launch's build. Claude's calls: the entry's kind is “The site”
  (Study is a page of it); its title, “A new look for the site, and
  Study”; the screenshots' corners, a card's (`--radius-float`).
  **BVJ, the same evening, four more:** (1) “Remove the Three typefaces,
  Display, How this site is made sections. Instead, start with a general
  description of the look and way the site and pages are organized,
  including the nav menus and page groupings.” So “A new look” opens with
  three paragraphs (a section's text is now a list of paragraphs): the
  look (space before boxes, green for what can be pressed and where you
  are, type for long reading); the four places in the header, each a menu,
  with the pages each holds; and the line under the header and the footer.
  Its parts are the two left, the Read page that reads on and the phone,
  whose menu the phone's part now names. The way in to the colophon went
  with its part. (2) “use the same Study screenshot except have the
  sidebar folded”: the script folds it with Study's own `setFolded`, and
  takes `--only=<name>` so the Read page's pictures stayed as they were.
  (3) “Include information about accounts and syncing with the apps”: a
  third section, “Accounts, and syncing with the apps,” in the help page's
  facts (signing in with Apple, Google, or a passkey; the spare key by
  default, with the Collective's conduct, and end-to-end encryption), a way
  in to the account page, and the title “A new look for the site, Study,
  and accounts.” Accounts open with the launch's merge (the account doc's
  rule 11), so the entry's old note that they stay out of it went. (4) “Give
  the page a share card that features the newest entry … and have the repo
  remember that the share card needs to be updated whenever there's a new
  entry”: an entry's `card` (a title of a few words and one of its
  pictures), drawn by `build:og` as `/og/whats-new-<id>.png`, the page's
  `og:image`; the newest entry must have one, or `test/whats-new.test.js`
  fails, and `src/pages/CLAUDE.md` says so (“The What's New page,” rule 5).
  Claude's calls: the card's words, “A new look, Study, and accounts,” and
  its picture, Study's three panes; “What’s new” and the title in Fraunces,
  since the cards' Inter has no comma or curly apostrophe; the accounts
  section's three parts and their names. Still open: every entry's words
  and dates, which Study Desk Phase 6 reviews as before (Q3); whether both
  apps sync by the launch (if not, the section says they sync as they add
  accounts, as the help page does); and the pictures, retaken at the
  launch, with the card looked at after.
  On the built site at 1024 wide and in the pane's phone (375×812): each
  entry draws whole, an entry linked by its address lands under the header
  with its day in green, and the phones sit side by side in the column;
  OpenDyslexic at Extra large by night left nothing past the window's edge
  at 320 or 375; the console was clean. After the merge, in headless
  Chrome at 1280 by day and by night, 375 by night, and 320 in
  OpenDyslexic at Extra large: each theme shows its own copy of both
  screenshots, the other copy unfetched on a first visit, nothing runs past
  the window, and the screenshots fill the column (584px on a computer,
  327 on a phone). `npm test`, `npm run check`, and `npm run check:links`
  pass.
  Cost: none left.
- **Q494. The help page is the site's, at /help under About** (`help.astro`,
  `places.mjs`, `announcement-gate.js`, `whats-new.mjs`; HD-09, BP-20,
  ST-13, Q25, Q245). BVJ, 2026-12-22, first asked for a link to /study/help
  in the header's Study menu, then: “Maybe it should be framed as just the
  site's help page instead of specific to Study. I think of Study as the
  specific page. Users won't know that the notebook pane on the read pages
  are part of it”; “it wouldn't be located after /study in the url and it
  should be organized somewhere else in the nav”; and the H1 “shouldn't say
  ‘Study Help.’” So its title is “Help,” the study tools are five (the
  Notebook, Study, sheets, collections, and the Greek, where Study had been
  the name for all of them), Study's part is “Study's places, panes, and tabs,”
  and its opening, which a phone's reader now meets from the menu, ends with
  the approved sentence on the apps. Claude's calls, each BVJ's to change:
  the address, `/help`; its place, About's last row, so the footer and a
  phone's menu have it and the line under its header reads “About ▾ / Help”;
  no forwarding from /study/help, by ST-12's rule; the sidebar's “Help for
  study tools” kept, since it says what the page has for a reader in Study;
  and the site's announcement still never opening over it. No heading's
  address changed.
  **What a page for the whole site also needs** (BVJ, the same day: “think
  through if there's anything else that would be worth adding to the page
  since we're expanding it beyond just the Study features,” then, to
  Claude's list, “Write them now”): it opens with a part for every reader on
  any device, “Reading the LIT” (finding a passage; reading on and coming
  back; Display; footnotes, key terms, references, and Go deeper; copying,
  sharing, and printing; the keyboard shortcuts and how to turn them off; a
  phone's bars and the app), before “Getting started with the study tools.”
  Search starts with “Searching the site,” and “Send feedback” is “Get more
  help,” with App support, the contact page, the colophon's promises on
  accessibility, and About's questions. Left to their own pages: the
  questions' answers and the license's terms. About's “How to use this
  site” stays, since it is about how to approach the text. Claude's list had
  said quotation marks find an exact phrase; two words or more do that
  already, and the marks keep one word from finding its related forms
  (`searchVerses`: 119 verses for “liberation,” 46 in quotation marks), so
  the page says that.
  On the built site at 1280 wide and in the pane's phone (375×812): About is
  marked and Study isn't, Help is the row the page is on in the header's
  menu and in the phone's, and it is in the footer; /notebook/help/ lands on
  /help/; nothing runs past the window; the console was clean. `npm run
  check` and `npm run check:links` pass.
  Cost: none left.
- **Q495. The Notebook's rows, looked at again** (E332; NB-01, NB-06,
  NB-07, NB-22, NB-35, SD-50; Q333 (3) and Q426 (4) overtaken). BVJ,
  2026-12-28, to two bugs and seven changes with a picture: “Build it all.”
  What the picture left to the build, as built: (1) a saved passage's words
  are the LIT's as it reads now, read from the chapter's small file of
  verses (`public/search/chapters/`, about 2 KB) as its row nears the pane;
  a draft, or a browser offline, shows the first line alone; (2) **“Filter
  by words” does not find a saved passage by those words**, only by its
  reference and labels, since the notebook doesn't hold them, and the help
  page says so; (3) Label ▾ shows with no label yet too, holding “Manage
  labels…” alone, the one way to a first label there; (4) a saved footnote's
  words are in the second ink, as a saved passage's are, being the LIT's;
  (5) the LIT's own quotation marks inside a note's quoted words are single,
  and a note's quoted words keep to one line; (6) where the first line
  can't hold it all, the kind and day go under the reference, still at the
  right; (7) on paper the rows are the same, the marks in gray (a note's
  colored marker keeps its color), a saved passage's words run to the 240
  characters its row holds, and a long highlight breaks across pages, where
  it was held whole and left half a page blank; (8) the words
  field gives way as far as its own “Filter by words,” so the filters keep
  to one line in a pane of about 530px, a passage beside it on a 1440px
  screen. Other choices: (2)
  search the verses too, which reads every saved passage's chapter at the
  first word typed; (3) hide Label ▾ until there is a label, as before.
  Cost: (2) about 40 lines. Recommendation: as built, BVJ to look.
- **Q496. The page of labels** (E338; SD-50, NB-22, NB-30, ST-17, HD-07).
  BVJ, 2026-12-29, to pictures of four ways: “build the Labels row in the
  sidebar.” What the picture left to the build, as built: (1) **Delete… asks
  first every time**, as the lists of sheets and collections do, where the
  window deleted a label no rule used at once; it says what the label comes
  off (“It comes off 4 saved passages and 1 saved footnote, which stay in
  your Notebook”), and the undo bar still brings it back; (2) **several
  labels can be deleted at once**, chosen as any list's rows are, where the
  window took them one at a time (Q491); Open, Rename…, and Add all to
  collection… are for one; (3) “Add all to collection…” is one button, and a
  label on both saved passages and saved footnotes asks which in a small
  menu, since each has its own rule; (4) Label ▾'s last line stays, as
  “Manage labels” with no ellipsis, and goes to the page, as `#labels` does;
  (5) with no label yet the page says what labels are, with a link to the
  help page; (6) the sidebar's New… doesn't offer a new label, which wasn't
  in the picture. Other choices: (1) delete at once, with the undo bar
  alone; (4) take the line out, now that the sidebar has the row; (6) add
  “New label…” there. Cost: about 5 lines each. Recommendation: as built,
  BVJ to look.

## Questions answered before the run

Eighteen questions put to BVJ on 2026-11-27, each with Claude's
recommendation, and BVJ's answers. The run follows them.

1. **The launch's shape.** One branch and its preview, launched by one
   merge (Claude's recommendation, over a switch on the live site as Site
   2.0 had, which keeps two versions of every page in the code). BVJ: **the
   site and Study "launch together,"** so Checkpoint A offers no early
   launch, and Phase 14 makes the one merge Study's public beta too.
   **Amended** (BVJ, 2026-11-30): they still launch together, now with
   accounts, on the day sync launches, and the merge is not the launch:
   “When PR 736 merges, there should be no changes for most site
   visitors.” Phase 14's list moved to `STUDY-DESK.md`, Phase 6, and how
   the merge stays unseen is Q373 ("Branch, preview, and launch").
   **Amended again** (BVJ, 2026-11-30, that evening): the merge is the
   launch after all, of the new site and Study's public beta together by
   default, Phase 14 building Study's opening again; accounts open by
   their own change, and another staging stays BVJ's (Q373, Q375).
2. **Site 2.0's code is removed** at the start, its phone bar's scroll
   logic kept for the new bars, and `SITE-2.0.md` kept as the record. BVJ:
   yes.
3. **A computer without Study.** Claude proposed a design for computer
   readers before Study's public beta. BVJ: **they launch together**, so
   there is no such reader and nothing is designed for one. Phones and
   tablets, which never get Study, are drawn by "The phone." The default
   since 2026-11-30's evening keeps it so; a staging with the site first
   would bring that reader back (Q375).
4. **Study's rebuild comes in this run.** BVJ: “It can be fully built
   because they launch together.” Claude's suggestion that other Study
   interface work on `main` pause meanwhile wasn't taken up; the run merges
   `main` and resolves ("Branch, preview, and launch").
5. **Search's tab for the reader's notes is "Notebook,"** not "My
   Notebook" as "Search" recorded it, by "Controls"' rule of no "My." BVJ:
   yes.
6. **License in About's menu**, which "Four places"' list had left out.
   The rows: The LIT, Commitments, License, The Collective, Apps, Release
   Notes, Support, Contact. BVJ: yes.
7. **The What's New page.** Claude proposed leaving it out of the run for
   its own design and a feed. BVJ: “There isn't a feed. It's not automatic
   like the release notes. You can build it with an announcement about the
   apps, dated to when the apps were released, and an announcement about
   the new site (Featherboa, but that's not a public facing name), and the
   Study page and its features as a mock-up near the end.” Built in Phase
   7, its Study entry in Phase 13.
8. **The pages no decision draws** (About, Commitments, the Collective,
   Contact, App support, Support, Courses, Podcast, Privacy, Terms,
   Unsubscribe, the 404 page, Release Notes, the delete-account page, and
   the account pages) take the foundations, the header and its line, and
   the footer, with their words and order as today and no new layouts. /read
   is the picker at full size under its lede, and /license the owner's words
   in the reading column. BVJ looks at them on the preview, and any BVJ
   wants redrawn becomes its own decision. BVJ: yes. Courses since hidden
   (BVJ, 2026-11-29, answering the docs audit): in no menu, the footer,
   search, or the sitemap, and noindex until a course opens (the ledger's
   BP-29).
9. **/apps keeps its own look and faces**, inside the new header and
   footer, since its stylesheet is a byte-for-byte mirror of the LSC site's
   and names Inter and Crimson Text; moving it is a change on both sites,
   for BDR and BVJ later. BVJ: yes. Reversed at Checkpoint A (BVJ,
   2026-11-28): /apps takes the same overhaul, through hooks the mirror
   reads and each site answers (af7be978; the ledger's AP rows).
10. **The icons come from Lucide** (an open set under the ISC license, drawn
    on a 24-pixel grid with round ends), set to the 1.5-pixel stroke and
    credited in the colophon, rather than drawn from scratch. BVJ: yes.
11. **The specimen and the five-reader test**: John 1 is on the preview at
    the end of Phase 1, and the run doesn't wait for the test; BVJ runs it
    when BVJ likes and stops the run if it shows a problem. BVJ: yes.
12. **Fraunces's settings** start as the specimen's (softness 50 and wonk on
    for headings, softness 100 for the paper's numeral), for BVJ to adjust
    on the preview. BVJ: yes.
13. **The glossary's third paragraph.** BVJ: “ask me at the review.” The
    queue's Q1.
14. **The italic lines** are each page's own words: on Home the letter's
    first line, “No, I don't want my kids near most Bibles, either.”, set as
    the letter's opening rather than repeated; on About its heading, “So…
    who am I?”; on the 404 page its heading, “Page not found.” BVJ: yes.
15. **The colophon's sentence about AI.** BVJ: “ask me at the review. You
    can draft it, but we'll see what is decided.” The queue's Q2.
16. **Study on a phone or tablet** says: “Study is made for a computer. On
    a phone or tablet, the free LIT Bible app keeps your notes, highlights,
    and bookmarks.” BVJ: yes. Once the apps sync it adds “and, once you
    sign in, the notebook you keep here” ("Small screens").
17. **The front page on a phone** keeps the computer's order, with the
    buttons right under the claim and the name, and John 1 after them. BVJ:
    yes.
18. **New addresses**: `/license`, `/colophon` (decided), `/settings` for
    All settings, and `/study/help` for the help page. BVJ: yes. (The help
    page is at `/help` since 2026-12-22, Q494.)
    (`/whats-new`, for the page question 7 added, follows the same pattern.)

## Progress

The run's own record, kept current with every phase. Mark a phase `[x]`
with its last commit when done; never delete a line.

- [x] Phase 0: Set up, clear Site 2.0, write the ledger (cf1cf82d; Site 2.0
  removed in 63d07ac0)
- [x] Phase 1: Foundations (c1bb5383)
- [x] Phase 2: The kit and its words (f47df065; the kit and its icons in
  7216b1ef). What each surface's phase redraws is in the ledger's "What
  Phase 2 left to each surface's phase"
- [x] Phase 3: The header, the line under it, the footer, and the phone's bars
  (782271a5; the computer's header, the line, the news marks, and the footer in
  ec3378b6)
- [x] Phase 4: The Read page (/license built ahead, de0085a8; the place
  line, the passage picker, and /read, 246ab483; reading on and Read
  View's retirement, 9b7c10ed, with d1160921; the Display tray, Justify,
  and All settings, 96b343e1)
- [x] Phase 5: Beside scripture (the Notebook panel, a095c300; the margin
  and the menu, 2106840a; the margin from 1100, c2c0b48f; the phone's
  sheets and the tablet's panel, 0c4c37ec, with Study's clear chip read on
  into, 3155a481, and the panels of text and a phone's sides, 626f38c7).
  Nothing interrupting (NX-01 to NX-04) was checked at Checkpoint A
- [x] Phase 6: Search (f1a6b2af; review fixes 24408884, d30c03c5,
  563f837b, e896463b, a475a2f3, 3dcc8475, bf05dafb; Q77's unavailable
  tabs, 20e0fa36)
- [x] Phase 7: Learn, the front door, and every other page (the front
  page, 9c94eefe; built ahead: the colophon, b8fcd43b; What's New, 1253bf85;
  the pages no decision draws, bae1d1cb, and the account pages, cf6f21c8;
  the glossary, articles, and introductions, 2be9767b, with the app
  announcement's button, 36c00d4b; About's toggle and the articles'
  featured card, 2e2bd8df; the glossary's margin from 1100, a7f24ec5)
- [x] Phase 8: Off the screen (the verse image built ahead, 60952c32;
  printing and the handouts, 4c6c2447)
- [x] Checkpoint A: the public site (the audit's fixes 8f8120fc, 38b13308,
  b4e2308c, 0b3b1521, 34a42c74, 4ad94201, ac755911, 270e94d5, ed02c887,
  00df0212, and 2a713798; its judgments Q181 to Q196; the queue, Q1 to
  Q196, sent to BVJ by number on 2026-11-28, the run going on meanwhile;
  BVJ's answers the same day: section A's built in 3d8341dd, ada80946,
  13e1a1b0 (with f8b207f9), 71d46a0a, and afe4ba53, with the docs in
  9a732257 and 02fd44be; sections C and D approved whole; Q181 still
  open. Section B answered the same day and partly built: the books in
  columns, e6893f7e; Go deeper's Footnotes first and the phone's picker
  in two steps, c777e98d; the verse menu's lines, c7d4aa90; Fraunces's
  wonk, 61d38d6e; Home's question, introductions' titles, print at 12pt,
  the footer's Search, and the new-tab mark, b56b437a; the header that
  comes back and the place line staying at the top, d3b4a9a0; /about's
  line, the glossary's contents line, with a press in the line keeping
  the header as it is, 07bc59e9; /apps under the mirror's new principle,
  af7be978, with its way to App support, f7fe42b9, and BDR's answers of
  2026-11-29 (Easter's gold and the carousel's one pass), 9aadd4f1, and
  BDR's markup (the outline, the seasons as tabs, and simple-icons'
  marks; Q282), fde735ea; /read as the Read
  page with the books, 516d168a; the Read page's three panes (BVJ's
  message of 2026-11-29), f74d6e3b, with Q294 to Q303. Still to build: the
  tray's headings and Justify's unavailable look, the “left aligned”
  words, and Q236. Q28 and Q146's question are open. BVJ's two calls of 2026-11-29, outside the
  checkpoint: /search's “Chapters,” 92a6bea9, and the SBLGNT's credit
  in the band under every page's footer, f50ab0f9)
- [x] Phase 9: Study's frame (the model, 7ed9170a; Scripture's panes of
  tabs, 3a1569f6; the LIT tab reads on and the Search tab is /search's,
  Phase 9b2, e8b548d2; Study at /study under the site's header, with
  its title row and sidebar, Phase 9c, 426417d0; the Notebook, a sheet,
  a collection, and the Trash as places, Phase 9d, 2b60bc6b, with
  52608fb7 and Q309 to Q320; Study's help and words, Phase 9e,
  44096928, with Q321 to Q329; the plan for 9f, the places' lists and
  About's rail (BVJ, 2026-11-29), 0b1fbb37, built in 96488cc3, with Q304
  to Q308, put to BVJ the same day; BDR's notes for Checkpoint B,
  dbdf254d; BVJ's notes of 2026-11-29 on the Read page and Study (‹ ›
  after the picker and Search over the text, lines not boxes, the
  Notebook's full height, and the John 3 bug), db9d1ff6, with Q330 and
  Q331; the docs audit's findings (/courses hidden, a sheet's two
  thirds, Luke 3 confirmed, and the record's gaps), d9fe99ca, with Q332;
  their ledger rows, BP-25 to BP-30, in the commit after)
- [x] Phase 10: The Notebook place (the Back up window and Manage
  labels, b1d4a319; the place's list, choosing rows, and /notebook
  forwarding, with the old page retired, 664b4526, with Q333 to Q339; the
  note in the margin beside a chosen note waits on Q217)
- [x] Phase 11: Sheets, collections, and shared sheets (a
  sheet drawn as its page, d8d96e1a, scaled and paged, d3a02d19; a sheet's
  faces, 571192f0, with its old fonts cleaned on a copy or a restore,
  abcd50fb; the record, 18f9da74 and 98c1d38d; an undo reaching a part
  laid out again since, 9d83b12c; the paper's notes, key terms, and foot
  drawn on the page, with its line heights and print's orphans and
  widows, its breaks checked against PDFs, 330e4d72, and its record in the
  commit after; typing in a part one undo step again, 163279e6, with
  SH-39, ST-25, and ST-27 checked in the commit after; the formatting bar
  over the part with the cursor, 21549eef, its record in the commit after;
  a sheet's copies by name, the Add row, and “Sheets,” cb81ec46, and its
  row in Study, with Print…, Share…, Present, and More, the paper's and
  present mode's stylesheets split from /sheets' own, dab8ce83, their
  record in the commit after; all sheets and all collections as places of
  Study, f8017c62, and /sheets and /collections forwarding there, with a
  sheet presented by its address, 1bafe95a, their record in the commit
  after; a shared sheet as a place of Study, with Import into it,
  04ed2db4, the paper's parts on Study's page and Import a sheet file,
  c0e79082, and a sheet's running head and footer, 298e6ebc, their record
  in the commit after; the Collection tab beside a sheet, its rows added or
  dragged onto the page, 81bf5e13, its record, with each way into a sheet's
  place checked (ST-40, ST-41) and the lists' rows set from the left, in
  the commit after; another sheet beside a sheet, its parts onto the page,
  18858e3f, and “Sheet…” and “Collection…” beside a sheet, chosen in the
  pick window, 792decca, their record, with each place's set checked
  (ST-35, ST-36, ST-51, ST-55), in the commit after; the collections'
  tests moved to Study's pane, cb6efa78; Print… in a collection's place,
  870c610f; the collections' labels without “My” or articles, 18c96c00; a
  place whose sheet or collection is gone becoming its list, ea0d3ed5; a
  collection's line and its “Collections ▾” checked, 53364dcf; their
  record in the commit after; the collections page's own code gone,
  aafe1a66; the lists of sheets and collections choosing rows, then
  acting, ac454024, which also fixed where the Notebook's focus goes
  after Delete… when rows are left between the ones deleted;
  their record, with a sheet in two collections opening from each
  (ST-49), a collection's print, and a gone place checked in headless
  Chrome, in the commit after; a shared sheet on a phone drawn as Study
  draws a sheet in a narrow pane, with its tests at its floor, e310a320,
  and its desk to a tablet's edges, 2feeaea0, their record, with an
  iPhone at 390 in both themes, a broken link, a browser too old, present
  mode, and an iPad at 820 and 1180 checked in headless Chrome, in the
  commit after; the paper and present mode on the tokens, present mode's
  controls the kit's plain buttons, and the Share dialog a float, Phase
  11g, eae8e176, its record, with the strip, the presenter view, and the
  dialog by day and by night, an iPad's touch strip, and a Letter sheet
  alone at true size (ST-56) checked in headless Chrome, in the commit
  after; the Sheets tour moved to Phase 13 with the other tours (SH-40);
  queue Q340 to Q372, and Q374)
- [x] Phase 12: The Greek in Study (the word's card, its searches in a
  Search tab right after the Greek, and the tab's own stylesheet,
  6f690440; its record, with each row kept from today checked in headless
  Chrome, in the commit after; queue Q376 to Q378)
- [x] Phase 13: First visit, signing in, status, small screens, and the tours
  (Study on a phone or tablet, ce605602; the empty state and Start here,
  b71e93e1; the Sheets tour in Study, /sheets' own list and editor gone,
  b41f38f8; signing in and the account's labels, 51a00fd7; Study's last
  sizes and spaces on the tokens, 434920c7, Q374; the panels' rise, every
  sheet's drag, and the Study menu's tour, 7609899a, Q194, Q175, Q26; the
  notebook tour on a chapter read on into, de9a1e62, WB-14; SK4's four
  rows and the sync's words left to their steps; its record in the commit
  after; queue Q379 to Q383)
- [x] Phase 14: The launch switch, in the merge (the merge opens the new
  site and Study's public beta together by default, BVJ 2026-11-30, that
  evening; Q373 answered, Q375; the launch's mark, band, and window with
  no words of their own, b181c26c; Study's opening, the phase's last
  commit, 9a2057bc, checked in headless Chrome on a computer with nothing
  stored and on an iPhone; `main` merged, e27fee1d; its record in the
  commit after; queue Q384 to Q391; then E225, 615d47e9, and E223,
  settled by Q391's option C, 47b4b695, with their record; queue Q392 to
  Q394)
- [x] Checkpoint B: the whole build (the fonts trimmed to what is used,
  f439f4f9; the README, 6f1a2126; the code Study no longer reaches,
  33f96abe; BDR's notes, with Q105 and Q106's leftovers: the Display tray,
  0bccfadc, the footer's app marks, 37a7d073, and Home's panels and
  links, 1b14c08c; E226's widths checked; queue Q395 to Q401; the
  recommendations left for later, built: Q236 and Q234, a3a492dd, Q266,
  0abddbcb, Q273, a1125fae, Q319, bd8ec1fa; the final audit, 9
  differences, 31 points it couldn't tell, and 110 matches, its clear
  misses built: capitals and slanted letters, 8b049828, Notes' filters,
  77152b88, typed arrows and grips, f60dc3af, labels' articles, 0b1f00d1,
  a shared sheet's prompts, a387d631, and the clay's pressed contrast,
  8c2f91b5; queue Q402 to Q409, e95eae84; the weights measured again (the
  baselines, “At Checkpoint B”); the queue put to BVJ)
- [x] After Checkpoint B: BDR's notes from the preview (E234 to E240), E234
  to E236 built as tries, 5c3653c3, and the slip in the first-mark reply
  found checking them, fd3c84d8; queue Q410 to Q416, which BVJ answered the
  same day: Q410 to Q412 kept; a bookmark's name removed, 2b735f4a; a
  collection's rules by a highlight's color and a note's marker, set from a
  row too, 4b23c299, and from the bookmark's window with its labels,
  80a4e5df; the Notebook's sort and Notes' menus, 1b671696; “Notebook”
  capitalized, 14f1bb1b. BVJ's messages: the apps' page under Read, bf09f2de
  (Q417), Study's places opening at the title row, 6d02c0c3 (ST-78), and the
  Notebook tab, 66226cb9, with This verse's section, c81a59fb, and the
  tab's empty line, 43c59aa3 (Q418). Sections C and D approved, and the four
  that waited on the answer built: Q261, 41a896d6; Q223, c4736b9f; Q239,
  dbe59e6b; Q332's arrival tint, 83002a2c
- [x] After Checkpoint B, second: BVJ's answers to sections A and B, which
  closed the review, and BDR's E241 to E255 with Q162 to Q166 as BVJ
  answered them. Section A: Q393, af35f647; Q347 and Q405, ec0b10d5; Q388,
  e8824444; Q146, 2b0f8e92; Q306, ce7457a1; Q291, 5b662b28; Q213 and Q227,
  1e9928de; Q284, a1c0383c. BVJ's messages: Release Notes once, 03515992;
  the right pane's foot, 08995e0f; a side list's wheel, d4287d62; a
  bookmark's window, 0c471141. BDR's notes: E244, fc6ee034; E245 (Q164),
  57e22007, with the tour offer's test, 301515e1; E246 (Q163), e2e1c128;
  E241 to E243 (Q162), 96b1a463; E247 to E251 (Q165, Q166, Q395), 9ee73730;
  Q396 and Q398 to Q401, 4bb899a0. The LIT tab running on through the New
  Testament, 380cc173 (Q214, Q424). The Greek switch, with its line at the
  left, ad26232d, and kept over a reload, c716f5c5 (Q425). A collection's
  look, d8d91a1a (Q431). Windows on the screen and off the header, 37361f42
  (Q430). The search tray's filters in force, 8a8f49a1. Read's menu,
  358d8b93 (Q429). Study Desk Phase 6, 788c74f2. Section B: the contents
  rails, cfcae088 (Q305, Q432); links drawn as controls, 68131031 (Q435);
  the notice, 6a4e501b (Q285, Q286, Q433); /read's Search, 84758b81 (Q289,
  Q434); Home's wonk, 2f263ac7 (Q241). The Notebook's rows, 2c4f5097 (E254,
  E255, Q426 to Q428), with “Show only” from a list that has no label filter,
  55581c19 (Q427), and the Display tray's arrow, 96af6e7b (Q396). A reader's
  own sheet in the phone's viewer, 25c9def8 (Q447).
  E252's question in “Every phase,” and its pass (Q436 to
  Q443). A last look over every page at 320 to 1440 pixels, at Extra large,
  and in OpenDyslexic: the search box on a phone and in a narrow window, and
  /articles' sides, f1a4a1bc; titles, buttons, and Study's title row, c5563807 (Q448);
  a sheet's long title on its page, as the paper sets it, 17559e15.
  BVJ's answers of 2026-12-02 (Q198, Q291, Q340, Q397, and “for the not built:
  yes to all”): “Lead,” with Q423, Q424, Q436 to Q438, and Q448, 0766974b; the
  footer's marks, 65e5fef6; the tray's chapters (Q444), 614cbcbe. Seen while
  checking them: a long passage cut “Scripture” in Study's sidebar, mended in
  385b921f. BVJ's second answers of that day (Q198, Q437, Q449, and yes to all
  that was built to look at or as recommended, Q419 to Q447): “Lead” on from
  the first, and the privacy page's line, 72bdc165. BVJ's third (Q198's tab that
  moves, Q450, and the first click of Q291): the fade from the first click, and
  /privacy's words, 80443731. The fade kept as it is (BVJ, “Yes, keep it”; Q291).
  “Lead”'s looks and icons, tried in the real page,
  and the one BVJ picked (Q198), 86f03876. Study's sidebar, folded by an icon at
  its top (E257), and Full screen's icons (Q452), 5a348761. Pull requests #771
  to #775 merged in: E257's
  and E256's records, the rule that Study's work comes here and syncing stays on
  `main`, Study's page tests, and Home's name (Q451).
  “Study in Sunshine” is scrapped (E256). The line's book and chapter are one
  button, with one caret (Q453), 0b4b8f4e. The Greek card lists no footnotes
  (Q454), 4f2e530b. The pane counts' icons (Q455), 5eb5cfae. An empty pane
  has no row (Q456), fe2d55a5. Study's tabs drag into a new order (Q457),
  6a0c008d, merged as #776 (BVJ, 2026-12-03: “Yes, merge it”). The Greek card's
  word, dictionary form, and Strong's number are links (Q458), 967c4db5. A
  dragged tab lifts out of its row and goes with the pointer (Q459), bbd40a8f,
  merged as #777. BDR's notes on Home and /apps (#778), and /apps' larger store
  buttons and callout titles (E261, E262; #779). `main` merged in at 5ffc8593
  (40dcb3ba): the drafts' notice and API 2's notes. The Notebook tour's step
  about the Notebook tab marks that tab (Q462), fc1deb45; the Footnotes tab's
  Pin is at the right end of the letter's line (Q463), 87c3c0fc; and All
  settings has no switches for marks, which are the Display tray's “Your
  marks” alone (Q464), d2866c97 (BVJ, 2026-12-03). Home's first screen is
  BVJ's version (Q460), merged as #782. A tab let go at the panes' right edge
  gets a new pane there (Q461), and over another pane a line stands at its
  row's end (Q466), merged as #783. The sheet editor offers no font, the
  Paragraph menu's headings doing that job (Q467), 4dcf7d49, numbered Q466
  in its commit before #783 took that. The Collective's page has no moving
  row, and its top is as tall as what it holds (Q468); the footer's last
  line stands 32px under the rest (Q469); /contact has no emblem (Q470); and
  /apps' links to the site's own pages keep to a preview (Q471), 124de1df
  (BVJ, 2026-12-03). App support's two pages have no emblem either (Q470),
  and /support has no stock photo (Q472), 8b860d75. Home's three terms each
  have a short hairline over them (Q473), merged as #786. The Pin's
  thumbtack and a pinned footnote's line are Lucide's pin (Q474), d434c663
  (BVJ, 2026-12-04). Study's help page and its tour brought up to date
  (Q475), 292e112b. Search's Glossary tab counts the entry its glossary
  line names (Q476), b9e30f8f. Study's sidebar counts a change at once
  (Q477), 142d2cfe. A question's caret at the right of its last line
  (Q478), 0c30da3f. The apps' announcement window leaves the page
  (Q479), c326f021, and /privacy names Study's announcement's cookie in
  its place, 278adf8f. No Previous at the foot of a page that reads on
  (Q480), 4ac720df. A footnote's references preview over it on hover
  (Q481), d55fb682. A bookmark's mark shows its row in the Notebook
  (Q482), c7335170. A reference anywhere previews over an open panel
  (Q483), d75346fe. Bookmark works again on a verse holding one that
  moves (Q484), ad198e25. The bookmark you follow counts on its verse,
  and isn't left where another moves (Q485), 7fb21d90. The bookmark you
  follow steps aside from a verse that already has one that moves (Q486),
  54efa3b2. Home's terms are twelve, in a row that moves by itself on a
  computer (Q487). Its record in 00bc9ea8 and after. Home's terms on a
  phone, each on a card that grows into place and lifts (Q488),
  4b5dc5af and b4a6f727, and two across on a tablet held upright, three
  held sideways (Q489), b4a6f727. The Greek word card's meaning first
  (Q490), 17bcef1e and a0be4547. All settings holds settings alone,
  and each bulk delete is its place's (Q491), 5ebd0963. All settings
  retires, and Keyboard is the tray's foot, its keys folded (Q492),
  62b53677; queue Q419 to Q492

**Baselines** (Phase 0), from a build of `main` at `18166ff7`, gzip at
level 9, a page counting its HTML, its stylesheets, and the scripts it loads
at once (`import`s followed, not dynamic ones):

- **Fonts**: 43 files, 1,560,020 bytes in `dist/_astro/`. Playpen Sans
  576,192; OpenDyslexic 463,988; Atkinson Hyperlegible Next 110,864; Crimson
  Text 102,788; Inter's Latin 96,744 and its Greek 81,480; Cardo 79,732;
  Fraunces (static 400 and 500) 35,968; Noto Sans Hebrew 12,264. Preloaded:
  67,676 on Home, 49,676 on John 3.
- **Home**: 83,148 bytes (HTML 27,421; CSS 27,108 in 3 files; scripts
  28,619 in 15 modules). After Phase 0's removal of 2.0: 68,001.
- **John 3** (`dist/john-3/`): 108,982 bytes (HTML 34,591; CSS 25,436 in 4
  files; scripts 48,955 in 24 modules). After Phase 0: 101,778.
- **Contrast** (WCAG 2), by day: ink `#1D231C` on the cream `#E1DFD9`
  12.03, on the card `#FAFAF8` 15.35; ink at 78% on the cream 6.57, on the
  card 7.63; at 60% 3.89 and 4.24; deep green `#0F6B33` on the cream 4.97,
  on the card 6.34; white on deep green 6.62; LIT Green `#209D50` on the
  cream 2.63, on the card 3.35; ink on LIT Green 4.58. By night: text
  `#F0F0F0` on the page `#0E0E0F` 16.93, on the surface `#161617` 15.87, on
  a raised surface `#1D1D1F` 14.77; the night green `#3ABF6A` on the page
  8.12, on a raised surface 7.08.

**At Checkpoint B** (2026-12-01, the branch at `e95eae84`, measured the
same way):

- **Fonts**: 25 files, 1,135,068 bytes (Fraunces 270,736 in two files,
  Source Sans 3 225,924 in eight, OpenDyslexic 463,988, Atkinson
  Hyperlegible Next 110,864, Cardo 51,292, Noto Sans Hebrew 12,264).
  Preloaded: 149,888 on Home, John 3, and Study (Fraunces's and Source
  Sans 3's Latin).
- **Home**: 88,853 bytes (HTML 24,430; CSS 22,158 in 3 files; scripts
  42,265 in 24 modules).
- **John 3**: 134,760 bytes (HTML 32,183; CSS 23,916 in 4 files; scripts
  78,661 in 39 modules). On a computer, Study's first stage adds 21,817
  in 13 modules and its shell 168,200 in 36, Study's styles inside its
  scripts; both load at once wherever the panes hold (Q303).
- **Study**: 83,423 bytes (HTML 20,995; CSS 20,231 in 2 files; scripts
  42,197 in 23 modules), its shell loading after.

## The brief for the session that builds it

Pasted to start the run, once BVJ approves this file and PR #732 has
merged:

> Build Featherboa, the site's new design. BVJ has approved the plan in
> `SITE-FEATHERBOA-BUILD.md`; read it whole first, then
> `SITE-FEATHERBOA.md` whole (about 155 KB; it is the specification, so
> read it all, in parts). Work in a new worktree on
> `claude/featherboa-build`. Start at the first unchecked line of
> "Progress," and follow the plan's rules: build what the record says, put
> every open question in "The queue" with what you did meanwhile, and keep
> going; stop only at a hard stop, and at the two checkpoints, where you put
> the queue to BVJ in plain words with a recommendation for each. Use
> subagents within the repo's rule (two Sonnet, two Haiku, one Opus at a
> time). Commit and push after each step that stands on its own, and keep
> "Progress" and the ledger current, so a later session can resume from the
> repo alone. Never merge the pull request.
