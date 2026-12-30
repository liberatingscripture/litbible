# Study, the Study Desk

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory. It governs the desk's code wherever it lives, including `src/lib/desk-*.mjs`, the /study and /sheets pages and `desk.css`; read it before touching any of them.
> Its children keep their own rules beside their code: the Greek (the Greek
> tab, `public/greek/`, searching the Greek) is `public/greek/CLAUDE.md`, which
> keeps this file's rule numbers 14, 15 and 17; the Sheets (the Sheets pane
> and its editor, /sheets, present mode, templates, sharing) are
> `sheets/CLAUDE.md`, which keeps rule numbers 18 to 23 in its headings;
> Collections are `collections/CLAUDE.md`; syncing the notebook is
> `sync/CLAUDE.md`, and accounts `account/CLAUDE.md`. A rule lives once, in
> the file whose code it is about.

**This file has a size cap** (`DESK_LIMIT` in `test/claude-docs.test.js`; BVJ,
2026-11-07), lowered as it is trimmed, never raised; keep 8 KB or more of
headroom. The story of how an E number or an audit finding was decided and
built goes under its entry in `STUDY-DESK-FIXES.md` or the audit file, Sheets
material goes in `sheets/CLAUDE.md` (no cap), and a "Built on…" line goes
nowhere.

## The records

**Until Featherboa launches, these change on its branch, and on `main` for
syncing alone** (root `CLAUDE.md`, "Git Workflow").

| Path | Purpose |
|------|---------|
| `STUDY-DESK.md` | **The planning and decision record for the Study Desk**: every idea, owner decision, open question and BDR item with its ID, and what is shelved ("Version 2: deferred and shelved"). Phases 1 to 3 were built behind a preview switch, gone since Study opened ("The opening," below). Read it before proposing or building any part of the desk, and update it when a decision changes. **BDR's Claude reads this repo** (since 2026-10-07), so the website answers by updating `STUDY-DESK.md` on `main` ("One notebook, three homes" holds BDR's sync proposal and the answers); no hand-sent reply documents. |
| `STUDY-DESK-FOR-THE-APPS.md` | **The short list the apps' sessions read first** (BVJ, 2026-11-23). **A decision that changes what the apps build, carry, or wait on gets a dated entry here in the same pull request**, newest first, pointing at the full text; a call BVJ made without BDR is marked "for BDR to confirm". Its top holds what the website is waiting to hear from the apps. |
| `STUDY-DESK-FIXES.md` | **The Phase 5 log: the desk's bugs, rough spots, wording and wishes** (IDs **E1** onward), kept by BVJ's use of Study, with the rules for adding an entry and the work-session grouping. Every "E9" or "E28" in this repo means an entry there. **A new bug or preference BVJ reports goes here as the next E number**, never into `STUDY-DESK.md`; where an entry settles a decision, say so in the entry. |
| `STUDY-DESK-FORMAT.md` | **The Study Desk's record format**, shared with both apps, frozen on 2026-12-22 at `schema` 1 (only additions the apps can ignore): the kinds of record, the anchor text, and how a mark is found again after the wording moves. Its executable form is `scripts/lib/anchor-text.mjs` (pure half in `src/lib/anchor-core.mjs`) with `test/fixtures/anchor-vectors.json`; its merge rules are `src/lib/desk-merge.mjs` with `test/fixtures/merge-vectors.json`, hand-written cases the apps run too (no builder: edit by hand, raise `version`). Change each pair together. |
| `STUDY-DESK-ENCRYPTION.md` | **The encryption spec for the synced notebook (plan C), draft 3, frozen on 2026-12-22** with the service's interface (a change is a new version, never a quiet edit): the keys, how a record is sealed for the service, the holders (a passkey, the recovery code, and the service's: the spare key, built in the reference, the service, and the website, steps SK2 to SK4), "End-to-end encryption" as the reader's option and where the key lives inside it, adding and removing a device, **the service's interface** (every request and what the service checks before accepting it; build `workers/notebook-service/` to it), and the test vectors. **Its executable form is `src/lib/desk-crypto.mjs`** (the reference, and the code the website's connector ships; pure, WebCrypto only, no imports, every random input an argument), with the vectors both apps run (`scripts/CLAUDE.md`, `build-notebook-crypto-vectors.mjs`). **Change the spec, the reference, and the vectors together**, and tell the apps. Where code forces a reading the spec doesn't make, write it into the spec and its "Still open," never only into the code. The connector (`sync/CLAUDE.md`) and the account pages (`account/CLAUDE.md`) import it. "Still open" numbers what BDR has to confirm and what BVJ has not yet seen; the spec, its reference, and its vectors are built on the website's side (BVJ, 2026-11-23). |
| `STUDY-DESK-LEGAL-RESEARCH.md` | **Fable's research on the lawyer questions** (2026-11-30; not legal advice): sources and one recommendation each, for step SK5's words. |
| `STUDY-DESK-AUDIT-*.md` | **The audits, one file each, by number**: 1 (2026-10-20: `BA1` to `BA153`, phases FA1-a onward; read its "How to work a phase on a Pro account" first); 2 (11-03: `SEC`, `DI`, `NB`, `DK`, `GK`, `LG`, `LV`, `CP`, a "Status on main" table, tasks FA2-a to FA2-z); 3 (11-06: the same prefixes with a 3); 4 (11-07, scoped to security, first use, the tours, and the copy: `SEC4`, `FU4`, `TR4`, `CP4`); 5 (11-07, Sheets: `SH5-`); 6 (11-08, repeating 5 and 1 to 3: `SH6`, `SEC6`, `DI6`, `NB6`, `DK6`, `GK6`, `LG6`, `VER6`); 7 (11-09, the tours with the Sheets tour: `TR7`); 8 (11-09, the final full audit: `DI8`, `SEC8`, `SH8`, `NB8`, `DK8`, `GK8`, `XA8`, `LG8`, `CP8`, `MH8`, `GF8a` to `GF8c`, `LV8`, `VER8`, and spot-checks `PC8A` to `PC8C`); 9 (11-25, scoped to plan C's accounts and sync, PRs #680 to #714: `SEC9`, `SV9`, `SY9`, `AC9`, `LP9`, `COH9`, `DOC9`, `VER9`, `VER9b`). |

**Each full audit of the Study Desk is its own file** (BVJ, 2026-11-05):
findings with their own IDs and statuses, never added to `STUDY-DESK.md` or
`STUDY-DESK-FIXES.md`. A finding is marked fixed in its entry in the audit
file as it ships; a bug or preference BVJ raises in daily use goes in
`STUDY-DESK-FIXES.md`. A new audit file joins the row above.

## Routes

| Route | File | Purpose |
|-------|------|---------|
| `/notebook` | `notebook.astro` | The notebook page's old address: since Phase 10 it forwards at once to `/study/?notebook`, keeping its query and anchor (rule 13). No Layout; noindex, out of the sitemap (a `notebook/` prefix rule in `astro.config.mjs`) and Pagefind |
| `/help` | `help.astro` (`desk-help.css`) | **The site's help page, under About, not Study's** (BVJ, 2026-12-22; Q494): Study is the page at /study, and the Notebook, sheets, collections, and the Greek are named beside it, never as its parts. It opens with reading (`src/pages/CLAUDE.md`), then one page for all of them (BVJ, 2026-11-07). `/notebook/help/` redirects to it, `/desk/help` and `/study/help` don't (`redirects` in `astro.config.mjs`; the static redirect page drops a `#fragment`, so link `HELP_HREF`/`WAYS_HREF`, never the old address). A static page that reads without the desk, on any device: indexed and in the sitemap since Study's beta opened (queue Q386), and out of Pagefind. **A feature that adds a pane, a menu item, or a sheet tool gets its sentence there**; counts come from `MAX_PANES` and `TRASH_DAYS`, never typed. **Its verbs, the tours', and every message of Study's** (BVJ, 2026-12-21, E331; `test/helpers/featherboa-labels.mjs`): a control, key, row, word, or verse number is pressed, never clicked, picked, selected, or chosen; words dragged over are selected; choosing is between options. Parts of topics with a contents list (`parts` in its frontmatter; E125): a new topic gets a row there, an old `id` stays on its topic's heading, and nothing is folded away (`test/desk-help-page.test.js`) |
| `/study` | `study.astro` | Study, the Study Desk as a page of its own (D9): its title row, its sidebar, and one to three panes of tabs. noindex, out of the sitemap and Pagefind. Where Study isn't (a phone, a tablet, no JavaScript) it is Study's sentence and the two stores (`SMALL_SCREEN_LINE`; `test/featherboa-small-screens.test.js`), as on a computer where Study couldn't start (rule 1). `?desk-tour` starts its tour; `?notebook`, `?sheet=`, `?collection=`, `?trash`, `?shared` (a sheet someone shared), and the lists `?sheets`, `?collections`, and `?labels` are its places (rule 18, with `&new` and `&present`), and `?sheet-tour` starts the Sheets tour in the list's place. **`/desk` and `/desk/help`, its old addresses, don't forward** (ST-12): they are the 404 page, which guesses nothing for them. See "The rules", rule 18 |
| `/sheets` | `sheets.astro` | A sheet's old address (3i), which **since Phase 11d forwards to Study** (its head script): a sheet, the list, `?sheet-tour`, or a shared sheet (`#share1.<data>`, to `?shared` by its history entry) to its place there. It stays for what only it hosts: the presenter view's window (`&view=presenter`) and a shared sheet where Study isn't; its own list and editor went in Phase 13 (SH-40). Same treatment as `/study`. Routes in full: `sheets/CLAUDE.md`, "The ways in" and rules 19 to 21 |
| `/collections` | `collections.astro` | The collections page's old address (D13), which **since Phase 11d forwards to Study** as `/notebook` does: `?id=` to the collection's place, anything else to the list, with a meta refresh to the list without scripts and no Layout. noindex, out of the sitemap (a `collections` rule in `astro.config.mjs`). Its rules: `collections/CLAUDE.md` |

## The opening

**Study opened to every computer as a public beta with Featherboa's merge**
(BVJ, 2026-11-30; `SITE-FEATHERBOA-BUILD.md`, Phase 14; `STUDY-DESK.md`,
Phase 6, "At launch"), in one commit, the phase's last, so opening Study
after the site would be that commit's revert before the merge. Accounts
open with the merge too (`account/CLAUDE.md`, rule 11). The invited readers'
"preview" is "beta" (`DESK_STAGE`: the sidebar's badge and the feedback
line), and the label comes off only when the apps can sync. What the
opening changed:

- **No switch**: nothing reads `?desk=on`, `?desk=off` or the stored
  `lit-desk-preview` (a hit for one in `src/` is a comment), and there is no
  opt-out of the desk itself (BVJ, 2026-11-04: a reader who doesn't use it
  loses nothing). The pre-paint script stamps every computer (rule 1).
- **The stamp's readers**: `deskEnabled()` and
  `greekSearchEnabled()` in `search-core.js` (the Greek stays with
  Study, queue Q384), `desk-gate.js`, `desk-frame.js`,
  `keyboard-shortcuts.js`, `SiteHeader.astro`, and the CSS under
  `html[data-desk]`, the header's Study place and the place line's
  Notebook and "Study John 3" among it (from 1100px). A shared sheet's
  link loads the viewer wherever the stamp isn't (`sheet-share-gate.js`),
  its computer branch gone.
- **The pages**: /study and /sheets show Study's sentence and the stores
  wherever Study isn't, a computer where it failed to start included
  (rule 1, BA153); /study stays noindex and its help page is indexed
  (queue Q386); `/privacy`'s paragraph on Study is BVJ's (queue Q385).

**The browser floor** (BVJ, 2026-11-04): highlights need the CSS Custom
Highlight API (Chrome 105, Safari 17.2, Firefox 140); below that the desk
offers no Highlight and its switch says so (`highlightsSupported`).
`CompressionStream` (Safari 16.4) is inside that floor, and **a shared
sheet's phone viewer has its own floor, Safari 16.4** (LG8-9;
`sheets/CLAUDE.md`, rule 21). Mac Safari and Firefox passes are still
open from Audit 1's FA1-v.

## Loading in two stages, and the tests

**A reading page loads the desk in two stages** (BVJ, 2026-11-07, Audit 3
decision 3; LG3-2). `desk-gate.js` loads `desk/first-stage.js`: the
minimized tab (`notebook-tab.js`, styled by `desk-tab.css` alone), the
glossary's heading fit, the Display tray's "Your marks" and H
(`note-settings.js`, started once; BVJ, 2026-11-07: opening the tray must not
load the desk, so that file imports only light modules, `undo-bar.js`,
`page-kind.js`, and `widths.js` with its two small imports), and one read of the notebook's `chapter` index
(`peekNotebook`, `src/lib/desk-first-stage.mjs`, which never creates the
database). The shell, `desk.css` and the rest come when the Notebook starts
expanded, a bookmark follows, the address carries `desk-tour` or `print`,
this page has records to draw, or the reader reaches for the
Notebook (the tab, a Notebook button, the skip link, a verse number, a
footnote letter or a selection), or the Footnotes list nears the window
(its Pin buttons are the shell's, E80); `lit:panel-actions`, `lit:footnote-actions`,
`lit:desk-command`, and on a chapter a `lit:footnote-home` whose list is out
of the flow, arriving first, are held and sent again, and a menu still open gets its rows late, moved as `showPanel` would
place it. The shell's `handOver` removes the first stage's tab in the same
task as the panel draws its own, so nothing moves. **A new startup listener
in the shell needs the same**: held in `first-stage.js`, or a reason to load.
The search box loads `notebook-search.js` on first focus, not with the page.
Re-measure the two stages before the merge (queue Q303; the 2026-11-08 figures are under LG6-4).
**Stage one loads only `desk-tab.css`**, so a rule the first stage needs lives
there, not in `desk.css` (NB6-4).
**The search loads only `desk-search.css`** (Audit 8, LG8-10), the same way:
`notebook-search.js` and `sheets/search-sheet.js` add it through
`search-style.js` (the Notebook and Commands groups, the Notebook
actions window, the bar that makes a sheet from a search), and `boot.js`
adds it beside `desk.css`. A rule for those rows goes in `desk-search.css`;
`test/desk-search-styles.test.js` holds both halves.
**A shared sheet on a phone loads only `desk-sheet-view.css`** (LG8-10;
`sheets/CLAUDE.md`, rule 21).

**Tests**: `npm run test:desk` (root `CLAUDE.md`) globs `desk-*`, `greek-*`,
`search-greek-*` and `anchor-text`, so a new desk test takes one of those
names. `test/desk-store.test.js` runs the real `store.js` against
`fake-indexeddb`; `test/desk-storage-keys.test.js` holds `/privacy` to every
storage key. Playwright is not a launch gate (BVJ, 2026-11-04).
**Test client code by driving it, not by reading its source** (Audit 8):
`test/helpers/browser-env.mjs` installs a happy-dom window as globals and
lets Node import the desk's browser modules (`vite-hooks.mjs` handles
stylesheet and JSON imports). Import it first, then the module with
`await import(...)`, and assert on what the page shows, says, focuses or
writes (`test/desk-notebook-list-dom.test.js` is the model).
A test that regex-matches source text passes when the behavior breaks; keep
one only for what happy-dom can't do (layout, a real IME) or a CSS rule.

## The rules

- **Study, the Study Desk** (STUDY-DESK.md is the record), runs on every
  computer, a public beta ("The opening," above). What a change elsewhere
  in the site has to respect:
  1. **Layout.astro's pre-paint script decides it**, beside the theme and
     font ones: on a computer (`isAppPlatform` false) it sets
     `<html data-desk="on">`, needing nothing stored (a browser that
     refuses storage gets no desk). The script repeats
     `src/lib/app-platform.mjs`'s test, since it
     can't import; `test/desk-prepaint.test.js` runs it against the same
     devices, so change the two together. A tablet whose browser passes for
     a computer's (iPadOS reports a Mac; Chrome and Firefox on an Android
     tablet in desktop site mode report Linux) is told by its touch screen,
     and a Chromebook stays a computer (BA26).
     **If the desk doesn't come up, the page stands down** (BA29): where
     either stage fails to load (offline, an old page after a deploy) or the
     shell fails before the Notebook is built, `standDown()` (`desk-frame.js`;
     `loadShell`, `loadStageTwo`, the shell) takes the pre-paint stamps off,
     so the column and the hidden Notebook buttons are the reader's again.
     A failure after the Notebook is up is only logged. `createPanel` builds each tab on its
     own, so one that throws shows a line saying so and the rest work.
  2. **Where Study isn't, none of it is downloaded.** `desk-gate.js`
     imports the desk only with `data-desk="on"` (the header's account
     entry is account code: `account/CLAUDE.md`, rule 17), and on a reading page
     only its first stage ("Loading in two stages, and the tests," above). `boot.js` adds `desk.css` (and each lighter stage's
     own sheet) as a `<style>` (`?inline`): **a plain CSS import is
     gathered into every page's stylesheet by Astro even from a dynamic
     import**. The
     Notebook buttons are in every page's markup, hidden by one rule in
     global.css unless the desk is on and the page has a reading column.
  3. **On a chapter's page the Notebook is the right pane of the Read
     page's three** (BVJ, 2026-11-29): the reader's note and bookmark icons
     in the left pane, the text's own margin, which moves with it; the text;
     and the Notebook, scrolling on its own, always open, with no close or
     minimize. It fills the right margin and moves nothing where that is
     wide enough (BVJ, 2026-10-06). `src/lib/desk-margin.mjs` is
     the rule and `src/scripts/desk/margin.js` places it: an absolutely
     positioned rail from the top of `<main>` to the footer, whose
     left edge is the line between the text and the pane, meeting the
     progress line and the footer's line (no box: BVJ, 2026-11-29); the pane
     is always the window's height less the line, pinned where the line
     sits while the header is away (`desk.css`); its title row and tabs
     ride with the line over the list, which holds still (BVJ, 2026-12-07;
     `pane-still.js`, `listTop`). Where the margin is too
     narrow for its 280px minimum, the
     column moves left only as far as needed, by a `translate` on the page's
     `move` elements (desk-frame.js), keeping the left pane folded to its
     icons (`KEEP_LEFT`, 70px). Never pad `<main>` or move a wrapper
     holding a full-width band: that cut the band short. Nested move
     elements are kept to the outermost, or the inner one moves twice. **`html[data-desk-panes]` says the panes
     hold**: stamped before paint (`firstPaint`'s `panes`; from a 1082px
     page in the default face) and kept in step by margin.js, it hides the
     panel's minimize and the place line's Notebook and loads the shell at
     once (`loadAtOnce`). Write it with `html`: /study's
     `style[data-desk-panes]` is another thing.
     **Where even moving the column leaves no room, the notebook floats**
     (BVJ, 2026-10-07): expanded, it lies over the line ends; collapsed, it
     is a tab at the window's edge (`placeFloating`, `nextCollapsed`). It
     starts folded and folds by itself whenever it starts floating; only
     there do the tab, "Minimize the Notebook," and Escape fold and expand
     it, and nothing about it is remembered. A chapter's column wider than
     660 (OpenDyslexic's 45 characters) first gives way toward 660, drawn as
     widths are, with no line to drag (`giveWay`; Q146).
     **While it floats expanded the reader can drag its left edge to change
     its width** (BVJ, 2026-10-14; `desk/float-resize.js`, rules in
     `desk-margin.mjs`'s `floatWidth`): the right edge stays put, the width
     is kept for the visit (`lit-desk-float-width`, in /privacy) and
     "Reset widths" forgets it.
     **The start setting went with the panes**: nothing reads
     `lit-desk-start`, `lit-desk-panel` or `lit-desk-min`, and
     `forgetStart` (`desk-start.mjs`, run by `note-settings.js`) removes
     them; /privacy says so in one line, which goes with it (queue Q294).
     **The open notebook keeps its room** (BS-15): the column is the same
     open or closed (rule 4), so where the margin holds the panel opening
     and closing it (the tour putting things back) move no scripture, and
     16px at most from 1100 (SZ-20). The dragged widths and the column's
     move left hold while it is open; floating, the column moves only as
     far as the tab needs (`placeFloating`).
     `<html data-desk-expanded>` is that switch, owned by `desk/margin.js`
     (`setExpanded`, inside `keepReadingPlace`) and stamped before paint
     whenever it opens; `data-desk-panel` means open, folded or not, and
     `data-desk-shown` (`panel.js`) that the panel itself shows (rule 7).
     **It appears only on the pages `READING_SURFACES`
     (`src/scripts/desk-frame.js`) lists**: a chapter's page. Intros, articles and the glossary wait in `ALL_SURFACES`, marked
     `prose`, behind `PROSE_NOTES` (E124, BVJ 2026-11-12: the panel did
     nothing there). A page names its kind to Layout as `deskSurface`, and
     the pre-paint script stamps the panel only where `hasPanel` allows.
     Each entry has its column, its heading
     (or, on an article, `start`: the card, whose top edge the panel's top
     edge matches) and its `end`: the seam where the page meets the footer, which
     on the scripture pages is the footer's top line.
     Everywhere else there is no panel, no Notebook button (a `:has()` rule in
     global.css, held to the list by `test/desk-frame.test.js`), and the
     desk's code isn't loaded (the glossary takes only its headings' fit,
     `glossary-titles.js`), and the page keeps its own column and margin.
     **A new reading surface needs an entry in both, and a `deskSurface`.**
     Floating panels keep to `panelRoom()` (`src/scripts/desk-frame.js`):
     the window's width less `dockWidth()`, or the whole window where that
     leaves under 300px (BA27). A shared panel already open when the notebook
     grows under it is moved left, never closed, since it may be a note
     editor (`keepClearOfDock`; BA28). Anything marked `[data-desk-dock]`
     counts as inside it (no outside-click close, shortcuts stand down).
     The notebook's own Escape stands down only for the shared panel's slot
     (`currentPanel()`), not for a floating window (`float-window.js`),
     which wears the panels' class but takes Escape only from inside itself
     (BA24). In a search field holding words it only clears the field (the
     next press folds), and a list filtered by such a field listens to
     `search` and `change` as well as `input`, since the browser's own clear
     sends no `input` (LV3-1, NB3-6).
  4. **Where Study runs, a chapter's page keeps Featherboa's column**
     (SZ-13, SZ-20, BS-15): 660px held to 45 to 75 of the face's
     characters, in the three columns (220, 660, 320) as where it doesn't,
     the quiet side giving way from 1100px, the notebook open or
     closed, the panel taking the margin.
     `html[data-desk-expanded]` (rule 3), which Layout.astro's pre-paint
     script stamps so a page opening with the notebook open never reflows,
     places the panel, the column's move, and the dragged widths below. **The script
     stamps those widths only where the window holds them** (BA30): it
     repeats `firstPaint` (`desk-margin.mjs`), which works out the opening
     column (`openingColumn`) from the reader's face and text size
     (`FIRST_PAINT`, held to global.css, tokens.css and ScriptureLayout.astro
     by `test/desk-margin.test.js`), the window less its scrollbar, and
     `matchMedia`'s answer for 1100 (`FIRST_PAINT.computer`). Widths
     kept in a wider window are given way as `placeWithWidths` gives them,
     or left off. A change to the column's CSS, or to the placement rules,
     needs `firstPaint` to follow.
     **It stamps the column's move too** (E137): `firstPaint`'s `shift` goes on
     `<html>` as `--desk-move` (a `translate` that global.css draws on the
     chapter's `move` list), with `--desk-bar-center` (the undo bar's
     center: the column's, the Notebook open, folded, or closed), so the
     page paints once, in place. `firstPaint` throws without the face's
     `char`. margin.js takes it over as the rail is made
     (`takeOverMove`), and `standDown()` removes it. A chapter's page only.
     **On a chapter's page, with the Notebook beside the text, the reader
     can drag the lines between the three panes**, the text's left edge and
     the line between the text and the Notebook (`desk/widths.js`, rules in
     `desk-margin.mjs`): kept in `sessionStorage` for the visit, stamped
     before first paint as `data-desk-widths` with `--desk-measure` and
     `--desk-width`, and global.css sets the column's measure and right
     margin from them; a first drag starts from the column as it stands.
     **The text drags within 45 to 75 of the face's own characters a line**
     (`SITE-FEATHERBOA.md`, "Display"; `measureRange`, handed to the
     pre-paint script per face as `FIRST_PAINT.range`; OpenDyslexic's 66.3
     to 110.4 `--ch` opens at its narrowest), and a measure kept in another
     face is held to this one's. "Reset widths" is each line menu's last
     line.
     **Every line a reader can drag works one way, through `wireLine`**
     (`desk/line-menu.js`; XA8-1, WCAG 2.5.7; E189, BVJ 2026-11-19): the two
     margin lines, the floating notebook's edge, the Greek tab's line and
     Study's pane lines. A drag moves it; a press released without moving,
     or Enter or Space, opens a small menu of steps ("Wider text", "Widen
     left pane", and the line's reset), which "Column widths…" opens too, in
     the Notebook's menu and a pane's More (`openWidthsMenu`; Q436); the arrow
     keys across it step it (Shift for more; the text's line by whole
     characters), and Home and End take it to its ends, left or top first. Steps keep the menu open, say the line's `aria-valuetext`, and
     disable at its `aria-valuemin`/`aria-valuemax`, so **a new draggable
     line uses `wireLine` and keeps those values true** (a pane line's come
     from `lineBounds`); a press writes only once it moves past
     `CLICK_SLOP`. A pane line has no double-click: its menu's last line
     evens the panes. A floating window's grip (`float-window.js`) is the
     same idea for moving: a button, "Move to other side," with arrow
     keys.
     **The glossary keeps its column**; a heading with several options takes
     only the break it needs (`desk/glossary-titles.js`, measured, and the
     end of `pages/glossary.css`): its options on the heading's line, or
     together on a line of their own, then one per line.
  5. **Records name the text they were made on** through
     `<html data-content-version>`, which Layout.astro reads at build from
     `public/api/version.json` (`src/lib/content-version.mjs`; "unversioned"
     in dev before a build). The same file's `updatedAt` goes on
     `<html data-content-updated>`: the version's day is the build's UTC
     day, so a sheet's "Text as of" line names the build time's day in the
     reader's time zone instead (`textDay`, `desk-sheet-check.mjs`).
     Records never read it.
     **Every record read comes through `migrateRecord`** (`desk-records.mjs`):
     the store's reads (`current` in `desk/store.js`, the history's "before"
     included), `desk/readonly-notebook.js`, `planImport` and the merge. It
     renames an old note marker in memory (`ribbon` and `bookmark` read as
     `note`; `RENAMED_MARKERS`) and reads an old ribbon (a `place` with `ribbon: true`)
     as a bookmark that follows (E9), and never writes back for a read. A new
     way of reading records needs it too.
  6. **Phase 1c's notes reach the reader code through one event.**
     `chapter-tools.js` dispatches `lit:panel-actions` from the verse menu
     and the selection panel before placing them, with the panel, its verses
     and (for a selection) the selected `range`. Only
     `src/scripts/desk/actions.js` listens, filling Study's places by key
     in the one list's order (`src/lib/verse-actions.mjs`; `src/scripts/CLAUDE.md`,
     "One set of actions, two ways in"; BS-11), so
     without Study a menu holds Copy and Share alone. The Notebook's "This verse" tab
     (`desk/tab-verse.js`) listens too: a verse menu opened while the
     notebook is open moves the tab to that verse. Keep the event before `showPanel`, or the panel is measured
     without the row. A panel opened with `extra: { stay: true }` (the note
     editor) ignores outside clicks in `lit-panel.js`, and while its
     `changed()` is true `closePanel`/`showPanel` and a verse number or footnote
     letter (`holdPanel`) say so once instead of closing it (Cancel keeps
     writing; Discard changes, E146); the next ask, with nothing typed
     between, discards (NB-2). The editor also keeps a
     `sessionStorage['lit-desk-note-draft']` and asks the browser before leaving.
     Save and delete close with `{ force: true }`.
  7. **Margin notes never add text to the scripture.** They sit in one
     `<aside class="desk-notes">` at the end of `<body>`, placed beside
     their first word (`src/lib/desk-notes.mjs` holds the rules,
     `notes-margin.js` draws), and the words a note hangs on are lit with
     the CSS Custom Highlight API. Copy, the handout and the desk's
     anchor reader all read the verses off the page. **Without the panes
     they lie in the 320 margin right of the text** (RP-19 to RP-22): 296px wide, `--space-5`
     from the text, narrower where the window's edge or the minimized
     Notebook's tab leaves less (`freeBeside`), then circles (the kit's
     icon button), then none. Each is flat on `--color-own-tint` with a
     `--color-own` bar, under a heading ("Your note · verse 5," its
     marker's glyph first but the plain note's) level with its word's line;
     one `kit-row` laid over it (`.desk-note__hit`) opens and folds it, Edit
     and "N more notes" are plain buttons, and a circle's popover comes in
     at the Settled speed. Bookmarks' marks and highlights' flags stay in
     lanes on the text's left (Q120). Their face is the
     reader's Display face at the Margin size (`--font-text`, which
     `html[data-font]` overrides). **On the panes
     each note is its circle in the left pane** (BVJ, 2026-11-29; `paneIcons`,
     `desk-notes.mjs`), nearest the text, one under another, the lanes
     outward of the circles whether or not the chapter has notes; a circle's
     popover lies over the left pane, else over the Notebook
     (`panePopover`). **Where the Notebook floats and shows, the margin
     draws no notes** (BS-15; `notesInMargin` in `notes-margin.js`);
     bookmarks and highlights stay, and folding it brings the notes back. Bookmarks show in the same `<aside>` as Lucide's
     red ribbon and saved passages as its pin (rule 13), each under its own
     setting (`data-desk-bookmarks`, `data-desk-saved`). **A bookmark's mark shows its row
     in the Notebook tab** (BVJ, 2026-12-05, Q482): a press opens or
     expands the panel on that tab at the mark's own chapter (one read on
     into, until the reader's chapter changes; `showRecord` in `panel.js`
     and `tab-mine.js`), lets go of a filter hiding it, draws its page,
     brings it into view and rings it for a moment (`.desk-item--ring`),
     focus on its reference. The mark is the kit's plain button
     (`button.desk-bookmark-mark`, the glyph inside its 1px edge), and a
     picture where there is no panel.
     **A stack of notes on one line shows five** (GF8b-6, BVJ, 2026-11-10):
     `layoutCapped` folds the rest, and any starting below the text's foot, into
     one "N more notes" button that opens This verse at its notes (`showVerse`,
     E147); no This verse tab, no cap. **A hovered note lets the pointer
     through below its place** (E151, `--desk-note-slot`). **One note stays
     open at a time** (E156): opening one folds the last, and a click outside
     it folds it.
     The notes' setting (`data-desk-notes`) has no pre-paint script. Turning "Your marks" off (M1, key H; the
     tray, `desk-marks.mjs`) saves, turns off and puts back notes, bookmarks,
     saved passages, and highlights (`note-settings.js`). Going to a note
     from the panel still marks its words and focuses their first verse
     number (BA19).
     **A verse holds one bookmark** (below): Add bookmark and Remove plan
     over the notebook in the write's own transaction (`planNewBookmark`,
     `planUnbookmark`), so a second adds nothing and removing takes any a
     copy brought (BA16).
     While the desk is on, each verse number's accessible name
     names the reader's bookmark and highlights and counts their notes on it
     ("Verse 18, bookmarked, saved, highlighted yellow, 1 note of mine";
     `desk/verse-labels.js`, each kind only while its switch is on).
     **Making a mark is announced** (BA18; `src/lib/desk-announce.mjs`):
     a note saved and a bookmark added speak through `announce` in
     `undo-bar.js`; every highlight shows the undo bar (E144). A new way of
     making a mark needs its sentence there. **Focus never drops to the page after a margin redraw** (BA21):
     `notes-margin.js` replaces every control on each draw, so it re-points an
     open circle popover (`keepPopover`) and, when focus was on a control the
     drawing lacks, moves it to the verse number the note sat on, else the
     next note (`focusGone`); the note editor lands it on the verse number
     (`landFocus`).
     **A row pointed at in the panel lights its words** (E334;
     `row-point.js`): any `li[data-id]`, by mouse or keyboard, through the
     margin's and the highlights' `point(id)`, the marks shown or not; in
     Study the Notebook's list too, `highlights.js` shading a note's words.
     **Highlights are a tint only** (BVJ, 2026-10-09: no underline or
     other second cue, which met the term lens's underline), one CSS
     Custom Highlight per colour (`desk/highlights.js`; colours in
     `desk.css`). The overlap rule is `src/lib/desk-highlights.mjs`
     (pure, unit-tested), applied only when this reader makes or removes a
     highlight, never to records from elsewhere, and committed in one
     transaction (`store.commit`). Only "Your marks" switches it (Read View's own setting,
     `lit-desk-read-highlights`, is gone, key and /privacy line; queue Q88). On /study
     each LIT tab has its own (rule 18, E108).
  8. **Notes on a glossary entry or an article** (N11) are **out of
     version 1** (BVJ, 2026-10-29; maybe version 2), and **switched off,
     not removed**: `PROSE_NOTES` in `desk-frame.js` is `false`, so
     `prosePage()` returns null everywhere, and with it go the margin on
     those pages (`proseSource`), the "Notebook" row and "Add note on
     this article" (`desk/prose-actions.js`, `panel.js`), the tray's View
     there (`injectProseView`) and their change notices. The tour's
     first three steps leave out the "prose" view (`desk-first-use.mjs`).
     **The records are kept whole**: `proseTarget`, the export, the merge
     and the format's principle 6 still carry a reader's existing notes,
     both Notebook lists show them, and the editor still opens them.
     Version 2 turns the switch back on and restores the three steps' "prose"
     view and its test in `desk-first-use.test.js` (N11 in `STUDY-DESK.md`).
  9. **Saved footnotes** (`footnotePin` records, pinned footnotes until E324; `desk/pins.js`, rules in
     `src/lib/desk-footnotes.mjs`) reach the footnote a letter opens the same
     way as rule 6: `margin-footnote.js` dispatches `lit:footnote-actions`
     with it, in the margin or as the popover, before placing it, and only
     the desk listens (Pin comes first). Its "See in footnotes →" sends
     `lit:footnote-home`, which `panel.js` answers by opening Footnotes at
     the note where the page's list is out of the flow (under 1100px
     where Study isn't, `go-deeper-sheet.js` does; on /study,
     `desk-page.js`). Every chapter the
     page reads on into has its pins too (`chapterFootnoteList`). A pin names
     its footnote by verse and full text, never its letter, and
     `test/desk-footnotes.test.js` holds the page's text of every published
     footnote equal to the JSON's, so a new render-time transform of
     footnote HTML that adds visible text will fail there.
  10. **The Notebook panel has tabs, one module each**
     (`SITE-FEATHERBOA.md`, "The Notebook panel"), from the `TABS` table
     in `desk/panel.js`: Notebook (`desk/tab-mine.js`), Footnotes
     (`desk/tab-footnotes.js`, over `footnotes-view.js`, whose notes the
     reader's `footnote-item.js` draws, as the Go deeper sheet's) and This verse
     (`desk/tab-verse.js`) on a chapter's page, Notebook alone on a draft's
     (`greekChapter()` in `desk/page.js`, which reads
     `data-draft-book`/`data-draft-chapter`, never the last-read
     attributes). **Notebook follows the chapter in view** by `lit:read-on`
     ("This chapter · John 4," "All 12 in the Notebook"); **This verse
     follows the reader and Footnotes stays put** (E269), each with a lock
     ending its top line (`follow-lock.js`): This verse's open
     (`lit:last-read`; a verse picked closes it), Footnotes' closed (moved by
     a letter pressed while it shows, `lit:footnote-open`, or "See in
     footnotes →"). A lock opened waits for the next scroll; none is kept.
     This verse's Previous and Next cross into the chapters around it, and
     `showVerse(verse, { notes, bookKey, chapter })` and `showChapter` take
     it to another chapter's verse. Its Greek words link into Study at the
     word (`greekWordHref`; `public/greek/CLAUDE.md`, rule 14). With the
     page's footnote list out of the flow, a pinned footnote's link shows its
     note in Footnotes (`setFootnoteHome`, `pins.js`). **This verse
     loads on first draw** (`lazyTab`, LG-10): a new tab on a heavy module
     goes the same way, and a call made before it arrives (a verse, Go
     deeper's chapter) is held, not lost. (No Versions tab:
     deferred, BVJ 2026-10-11.) **The title is the
     Notebook's menu**, "Notebook ▾" (`desk/notebook-menu.js`; BS-25 to
     BS-31): Print… (on a chapter's page), Whole Notebook,
     Notebook actions, Column widths…, Take the tour, Help, and Feedback, the kit's rows in a
     float over the notes. **There is
     no Settings tab** (DI-17), **and no settings page** (Q492): its
     switches are the Display tray's, its lines about keeping the backup
     section's (`mountBackup`,
     `export-import.js`), and where the notebook is kept is the foot line
     (rule 13). **The Notebook has no Close** (BVJ, 2026-10-29), and beside
     the text no minimize (rule 3); floating, Escape and the place line's
     Notebook fold it. (`close()` stays for the tour's restore; "Your
     marks" off and H fold a floating one to its tab and turning them on
     opens it again, NB-1, and leave the right pane be, queue Q296.) **A way into
     Study is a link to /study, never a toggle** (BVJ, 2026-10-30, E50; the
     panel wires `button[data-desk-toggle]` only). **Every page's header has Study** (from 1100px; its Scripture
     row is /study; `src/components/CLAUDE.md`). **A chapter's or an
     introduction's place line has "Study John 3"** (`a[data-study-place]`,
     `PlaceLine.astro`; ST-15). Its `?place=` is the chapter being read
     (`romans-8`), and on an introduction its chapter 1 ("Study John"; no
     pane shows an introduction, E173), written out in the layout
     (`deskPlaceHref`) because shared reader code never imports
     `desk-passage.mjs`. It is in the markup for everyone and shown, with
     the line's Notebook, only from 1100px under `html[data-desk]`
     (`header.css`); /read has no way into Study of its own.
     **Its names** (BVJ, 2026-12-01, Q416; BDR's E240): "Notebook" takes
     a capital in all a reader sees: the panel, the place, and what the
     reader keeps ("Show in Notebook," "Back up my Notebook"); code and
     console lines keep `notebook`; /privacy and the Terms follow (queue Q382).
     The chapter's list (a tab) and This verse's section of what is kept
     are "Notebook," since they hold more than notes (Q418); no "My"
     (`SITE-FEATHERBOA.md`, "Controls"; `test/featherboa-labels.test.js`);
     the margin's switch and region are "Notes in the margin."
     **Words used here**: the feature is "Study," never
     "the Study Desk" or "the notebook preview" in anything a reader sees
     (CT-16; code and records keep `desk`), and a reader works "in Study,"
     never "on" it (E105; the tour's "What's on the desk," a picture of a
     desk, keeps "on"); "Delete" is for what the reader typed or named
     (notes, labels, sheets) and "Remove" for marks on the text (bookmarks,
     highlights), both from `takeOff(kind)` in `desk-store-core.mjs`; a
     sheet's two copies are "Leader's copy" and "Participant's copy"
     everywhere on screen (SH-21), and its paper
     names the leader's alone (SH-22); "Dictionary forms" for lemmas. "Marker" is
     only a note's icon ("Marker: Question," "the Question marker"); a
     trashed item's leftover is "a record that it was deleted," never a
     marker or a note. "Marks" is the umbrella for notes, highlights, saved
     passages, and bookmarks (the help page's "Your marks").
  11. **Ctrl+Z (⌘Z) and redo undo this tab's changes to the notebook**, one
     history per page visit, 50 deep. The store records an entry for every
     write the reader makes (`apply` in `desk/store.js`, which reads the
     touched records inside the same transaction before writing; `record:
     false` is for the purge at open and for the history's own writes, and a
     change from another tab is never an entry). `src/lib/desk-history.mjs`
     builds the entries and decides whether a change was overtaken;
     `desk/history.js` holds the stacks and the keys, and the undo bar's Undo
     button is the same thing (`undoEntry`), so callers capture `store.lastEntry()` right after their write and pass
     `() => undoEntry(entry)` to `showUndo`. Rules that are easy to break:
     an undo restamps `modified` and `client` (the undone state must outrank
     the change under the newer-wins sync rule), and a trash record it puts
     back gets a fresh `deletedAt` too, so entries are compared **without**
     those fields, or nothing could be undone twice in a row; **every stamp
     steps past the times it replaces** (`laterThan`/`laterThanAll` in
     `desk-records.mjs`: an edit past the version, a deletion past the
     record, a restore past the deletion, an undo past everything it goes
     back over; DI3-1), or a deletion or a restore made on the slower of two
     clocks is reversed by the merge, so a new way of writing a record over
     another stamps the same way; undoing an add
     deletes through a trash record (its id allotted in the entry,
     `undoTrash`, which a redo removes), never a bare removal, which a backup
     would bring back as new (BA7); a change that depends on what the
     notebook holds (deleting, restoring, the purge, a history step, the note
     editor's save, every change to a sheet) reads and writes in **one**
     transaction through `store.change`, and any write that throws aborts the
     whole transaction (BA5, BA13). **A write made while a page closes is
     `store.writeNow`** (BA72), which writes before it returns, reads nothing,
     commits at once and first aborts any transaction still waiting on its
     read: Chrome keeps no other kind of write made then. How a sheet is changed (`planSheetChange`, BA128 to BA130)
     and the Sheets pane's write at close are in `sheets/CLAUDE.md`, rule 18.
     **The store reopens after a version change** (DI8-5): another tab's
     upgrade closes the connection, and the next call opens it again; after
     an upgrade by a newer page, calls reject with `NOTEBOOK_UPGRADED`, and a
     failed write says so to the reader rather than only the console. A failed
     bookmark, highlight or pin write is told through `showNotice` (NB8-2), and
     a button busy with a write is `aria-disabled`, not `disabled`, so focus
     stays on it (NB8-8, BA79). The note editor saves onto the note as it is at Save
     (`planEdit`), and refuses if anything but its words and marker changed
     meanwhile (BA6); and the keys stand down in text fields, selects, anywhere in a sheet's
     text editor (its toolbar too, where Ctrl+Z undoes the typing, BA74) and
     while a note editor is open, leaving the browser's own undo alone. Not tied to the Keyboard
     switch (it isn't a single-key shortcut, WCAG 2.1.4). The undo bar closes by itself after ten seconds (BVJ,
     2026-10-09), never while hovered or under keyboard focus (E152); safe
     only because the same undo stays on Ctrl+Z, so keep both.
     **A bar whose Undo is not on Ctrl+Z** (a layout change writes no history
     entry; E131) passes `{ keyless: true }`: it names no key and stays until
     closed, pressed or replaced. A tour starting closes it and the
     sync's notices without answering (`hideStandingBar`; BVJ, 2026-11-13).
     **A listener may ask for only the kinds it draws** (BA107):
     `store.subscribe(fn, { kinds })` or `{ except }`, so a bookmark that moves
     as the reader reads (written with `{ kinds: [MOVE_KIND] }`, which tells
     listeners `bookmarkMove` instead of `bookmark`) redraws nothing
     that listens with `{ except: QUIET_KINDS }` (`place` and `bookmarkMove`). A notice carries the kinds it touched, including what
     a record was before and a trash record's held kind (`changeKinds`,
     `hearsChange`, `listenerSet` in `desk-store-core.mjs`), and so does the
     BroadcastChannel message; one without them (an older tab)
     is heard by all. A view that draws where a bookmark is, or anything not yet checked,
     subscribes with no filter. **A view of marks leaves out sheets**
     (`{ except: NO_CHAPTER_KINDS }`, DK-5; the reading page's marks, margin,
     labels and pins leave out bookmark moves too, NB8-1; the
     Notebook panel still hears moves): a sheet's autosave fires every
     few hundred milliseconds while typing.
  12. **A mark whose words moved says so** (the change notice, N3).
     `src/lib/desk-change.mjs` decides which marks carry
     a notice, from the format's statuses, comparing the marked words (or a
     whole-verse note's `verseCopy`) with typography evened out
     (`desk-wording.mjs`), so a change of quotes or dashes alone never
     raises one, and a `moved` that left the record's verses while they
     still stand raises a "moved" notice (anchor spec version 4, DI3-2); `desk/change-notice.js` shows it and is the only
     place a notice writes (Keep), since a mark is never rewritten until
     the reader acts. A notice is judged only where the chapter's text is
     on the page, a chapter read on into included (a pin's through
     `chapterFootnoteList`); there "Show in the text" lights the verses
     (`lit-verse-range`), leaves the address alone, and sends
     `lit:verse-range` for chapter-tools.js's clear chip. It reads two
     app-contract files: `/api/version.json`,
     before keeping a record whose text can't be ordered against the
     page's, and `/api/data/release-notes.json`, for the date
     (`releaseNoteFor` reads a `text_updated` change's verses from its
     `description`, and one naming no verse as the whole chapter, BA98),
     fetched only when a notice opens. A highlight carrying
     a notice is never merged or trimmed (`placeHighlights`).
  13. **Phase 1d is the notebook around the marks**.
     - **The Notebook is a place of Study's** (`/study/?notebook`, rule 18;
       Featherboa's Phase 10, NB-01 to NB-31): `notebook-list.js` draws what
       `desk-notebook-place.mjs` decides (rows, counts, words, commands; the
       groups and filters are `desk-notebook.mjs`'s). Rows are chosen, then
       acted on (`desk-choose.mjs`; a plain click also moves the LIT tab
       beside, or lets go of a chosen row; while any is chosen every row
       has a tick box, `data-choosing`, E335; More's "Choose all," and, one chosen, "· Ctrl or Shift adds
       more," Q437). The Delete key is Delete…, which asks just above the
       first row chosen (`placeAsk`, E275). It prints as the list of what is kept, as filtered (BA152;
       More's Print…). A row is its mark, its reference, chips, kind, and
       day, then its words, the LIT's in gray (a saved passage's two lines
       from `verse-words.js`; E332). Manage labels ends
       its Label ▾ and goes to the page of labels ("Labels," below), the Back up window (`backup-window.js`) the foot line's. Its old
       page, `/notebook`, forwards there with its query and anchor, which
       `notebookAnchor` opens (`#backup`, `#labels`, `#whats-new`, `#q=`).
       **/study/ and /sheets/ hide their note for where Study isn't under
       `html[data-desk="on"]`** and show “Loading Study…” until the desk's
       code replaces both (BA153). On a computer where it fails
       (`standDown()`) or storage is refused (`cantStart()`), the note says
       Study couldn't start (`data-desk-down`, Q388).
       Shared pieces: `desk/boot.js` (the stylesheet and context the shell
       and the desk's pages need), `record-rows.js` (a collection's rows and
       the Trash's), `row-chips.js` (what each row has, as chips, and its
       commands' line; E254, E255), `labels-ui.js`, `choose-rows.js` (the lists of sheets
       and collections choosing; `collections/CLAUDE.md`).
     - **Back up and merge a backup** (`src/lib/desk-export.mjs`, pure; format in
       STUDY-DESK-FORMAT.md, "The export file"): Markdown, Web Annotation
       and a full backup, the last the only one carrying trash. Opening
       merges through `desk-merge.mjs` in one commit and never deletes for
       absence (C17). **A Markdown copy carries times, so an older one can't
       undo or revive**: each entry's id comment holds its `modified`, and
       words that differ are an edit only when the note here is no newer
       (BA1); an entry whose id is held as trash or a tombstone is left out
       (BA2). Keep both when changing how a Markdown entry is read. A
       heading whose verse runs past its chapter's last is refused (GF8c-1),
       since the record format sets no upper bound and every loop over a
       verse span would run that far; those loops clamp to the chapter too.
       **Open plans again when pressed** (BA3): `planOpen` plans against
       `store.all()` at that moment, and if the outcome (`sameOpen`) differs
       from the summary on screen, the new one is shown and nothing is written.
       **A record dated by a clock running ahead never beats what the notebook
       holds** (BA4, BA12; `desk-merge.mjs`'s clamp, capped at a JSON file's
       `exported`), so opening one file twice writes nothing the second time.
       The summary counts every write the plan makes (BA11). **Two doors every
       record passes, whatever its schema** (`validateRecord`'s common block):
       over 1 MB as JSON is refused (`MAX_RECORD_BYTES`, SEC3-1), and a
       deletion whose held copy fails the check is kept as its tombstone and
       reported in `planImport`'s `warnings`, never skipped whole (DI3-4), so
       an older copy can't bring the record back.
       `META.lastExport` (`store.getMeta/setMeta`) is what the
       "Last backed up" lines read, the Notebook's foot line among them. "Backup" is the noun, "back up" the verb, "merge a backup" opens one.
     - **The trash can be restored from** (E12; BVJ, 2026-11-02): the Trash,
       a place of Study's (`?trash`, `trash-pane.js` over `desk/trash-list.js`; `planRestore` and
       `planRestoreAll` in `desk-notebook.mjs`), each row the ordinary
       `recordRow` with `trash:` set. **A restore is an ordinary, undoable change** (`store.change`
       over the record and its trash record): it writes what
       `restoreFromTrash` says and adds no field or kind, so the format and
       `merge-vectors.json` are untouched. It is **refused, and left in the
       trash**, for a bookmark onto a verse that already has one (BA16), a saved
       passage onto exactly the same verses, and a label whose name is kept; a
       bookmark whose name is taken comes back anyway, both kept as a merge keeps them. A dead label id on a restored note is left (not drawn).
       **`makeEntry` allots no `undoTrash` for a record the change took out of the
       trash**, or undoing a restore would leave two trash records for one
       deletion. **Deleting in bulk is each place's own** (BVJ, 2026-12-10,
       Q491): a list's Choose all
       (Ctrl+A), then Delete…, one undoable step, and the Trash's "Empty
       trash…," which isn't. Labels go from their page.
     - **Labels** (`desk-labels.mjs`): M8's tags, on saved passages and saved
       footnotes (E324; bookmarks' from E149 until then; `LABELED_KINDS`;
       others' stored labels stay), names unique ignoring case
       and accents. **Two label
       records with one name are one label** (BVJ, 2026-11-10, Audit 8
       decision 3): nothing is rewritten when they meet. Every read joins them
       (`labelGroups`: the oldest record's id, the name as last written), and
       renaming, deleting or taking the label off an item acts on every id of
       it (`labelIds`). Anything new
       that reads labels goes through `liveLabels`, `labelMap`, `labelsOf` or
       `shownLabels`, never the raw records, or the label shows twice.
       **Their page is a place of Study's, `?labels`** (E338; BVJ,
       2026-12-29: “build the Labels row in the sidebar”; the kind
       `label-list`, `labels-pane.js` over `desk-label-list.mjs`), in place of
       the Manage labels window: a listbox as the lists' (`choose-rows.js`),
       with New label… (`formUnderButton`, `name-window.js`), Rename…, Add all
       to collection… (`openAddLabel`), and Delete…. A label is no place, so
       it isn't in `LISTS`: opening one is `env.openLabel`, the Notebook
       narrowed to it (`showLabel`, which waits for the list's first read).
       The sidebar's row has a count and never names under it (BVJ's choice).
     - **Saved passages** (format kind 13, `savedPassage`;
       `desk-saved-passages.mjs`, `desk/save-choices.js`,
       `desk/saved-passage-form.js`, `desk/label-boxes.js`; E324, BVJ
       2026-12-12): once a bookmark that stayed put, now unrelated to
       bookmarks; whole verses of one chapter, with labels. `migrateRecord`
       reads a `bookmark` without `follow: true` as one, keeping its id (rule 5).
       **Save always saves to the Notebook and asks for nothing first**: the
       menu's Save (top line, between Note and Bookmark) shows "Save X to your
       Notebook.", Collections, and a filled Save button with focus (BVJ:
       “the Save button being included there”), which saves and closes the
       menu; **labels show only once saved** (BVJ, 2026-12-13), in "Saved"
       and Edit…. **Saved passages may overlap, but exactly the
       same verses are saved once** (`savedOn`): there the top line reads
       "Saved" and Unsave sits beside Save. Under a ticked label, it and a
       row's Edit… offer its collections' rules (Q415; BVJ: “from the
       beginning”), one planner (`desk-label-rules.mjs`) and one set of
       boxes (`label-rules.js`), then Collections (`collections/CLAUDE.md`,
       "Saving into a collection"): one `store.change`, one undo.
       Its mark is a pin at its first verse in the saved footnotes' tint,
       under a setting of its own (BVJ: “no link whatsoever” with bookmarks).
     - **Bookmarks, and Continue reading** (`desk-bookmarks.mjs`,
       `desk-bookmark-change.mjs`, `desk-bookmark-names.mjs`,
       `desk/bookmark-follow.js`, `desk/bookmark-form.js`; STUDY-DESK-FIXES.md
       E9, whose section "Bookmarks: the long account" has more, and E324).
       **There is one feature, Bookmarks, and no Places** (BVJ, 2026-10-22).
       **Every bookmark moves** (E324, BVJ 2026-12-12): a `bookmark` is one
       verse, `follow: true`, and a `name` unique among the reader's bookmarks
       (40 code points; the same ignoring case and outer spaces; a nameless one
       shows as "Bookmark N"; two a merge brings with one name are both kept,
       neither renamed), with no labels and no limit (the six went). **Two
       stamps beside `modified`, `placedAt` for its place and `editedAt` for
       everything else** (`BOOKMARK_PLACE_FIELDS`; the merge takes each group
       from the copy whose stamp is newer, DI3-3), so a bookmark is written
       through `editRecord`, never a spread, and the follower writes the place
       group alone. The website never writes a `place` (`migrateRecord` reads
       an old ribbon, and an old `label` as the name). A bookmark is a row in
       both Notebook lists, its name the row's words and its state line one
       short word so it never wraps (`bookmarkState`; BVJ, 2026-11-04), with
       **Edit** (`bookmark-form.js`: Name, Verse, "Start following now?",
       E47). **The form moves a bookmark to another verse** (E46;
       `bookmarkPlace`), sent only when the reader changed it, so a move the
       follower made meanwhile is kept. It is one undoable `store.change`
       (`planBookmarkEdit`), refused when the name is empty or taken (read
       again in the write) or the verse holds a bookmark (`roomAt`,
       `kindTakenAt`), and writes `verse`, `endVerse` and `contentVersion`
       as a new bookmark gets them. 
**A moving
       bookmark's margin mark jumps rather than glides**: its writes are quiet
       (QUIET_KINDS) and the marks redraw once 1.5 seconds after the last move
       (`redrawAfterMove`); the follower writes at most every second
       (`MOVE_EVERY_MS`; E45, E267) and the settle must stay longer than that
       gap (`test/desk-bookmarks.test.js`). A move is a record write that
       syncs, so tell BDR if the gap changes. A move is read and written in
       one `store.change` (BA102). **"Continue reading" is the one
       place that isn't a bookmark**: `lit_last_read` (last-read.js), never a
       record, and the passage picker's first row (NX-12). **The C25 rule**: following a moving
       bookmark's link sets `sessionStorage['lit-desk-follow']`, and while the
       reader stays in that book in that tab the bookmark follows them (no undo
       entry, as `bookmarkMove`); a page outside the book clears it.
       **A bookmark moves only to where this page says the reader is**:
       `pageLastRead()` and the `lit:last-read` event, never `lit_last_read` in
       storage, which every tab shares (BA99, BA100). A plain click on a
       bookmark's link either takes over (`followBookmark`) or clears the
       flag (`stopFollowing`), and every line redraws (`syncBookmarkLines`); a
       saved passage's link leaves any follow be (E324).
       **A follow pauses rather than ends** (BVJ, 2026-11-04). The flag is
       `{ id, bookKey, tab, paused?, since?, told? }`; each report goes through
       `followStep`: within a chapter of the bookmark (or of the last place the
       follower accepted, for a page that reads on) it moves; a far chapter
       or another book pauses it, and the reader is told once, in the undo bar,
       with "Move it here" (`showPausedBar`, an ordinary undoable edit that may
       cross books); reading on from the bookmark resumes it. **That "last
       place" is the last report the follower accepted**, set when a report is
       judged, never as it arrives (a page landing on a far verse reports twice
       before the first judgment). Pages outside the book pause it too
       (`desk-gate.js`); a pause ends after 12 hours (`PAUSE_EXPIRES_MS`).
       **A following or paused bookmark rests at its verse** (`restingId`):
       the verse menu leaves it out of Remove and offers "Leave it here" and
       Edit…, and it counts as that verse's one bookmark (Q485), never resting
       where another is: it waits on the
       nearest verse before (`restingPlace`; Q486), so a follow that ends by
       a closed tab, which runs no code, leaves no verse with two, and
       `anotherMovesOn` keeps one a merge brought there from stopping. Marks: red
       outline for a followed one, solid red otherwise (`bookmark-mark.js`); **the rows carry the same
       colors** (E28; BVJ, 2026-11-06: `drawBookmarkLine`, `bookmarkLook`).
       **On /study the LIT tab last moved in is the reader, whichever leads**
       (E28): `desk-lead.js` runs the follower
       with `page: DESK_PAGE` and reports that tab's place and id (`hear`).
       It follows the flag's `pane`, a tab's id (E153): another LIT
       tab only pauses it, with the bar, and never moves
       or resumes it; the opening place, a restore and the tour report
       nothing. "Move it here" takes that tab and its place.
       **The menus' Bookmark** (BS-04, E324): on a verse with none it
       shows "A bookmark at X.", Name (the next free "Bookmark N," selected),
       "Start following now," and a filled Add bookmark, which adds it
       (`planNewBookmark`; a taken name is said under the field) and closes
       the menu; on one with any, a line each led by its mark and name
       (`kindLine`): Remove, Edit…, and Start following (E44); for the
       resting one "Leave it here," Edit…, and a sentence. Each button's name
       says which bookmark. A finger's chips show the same.
       **"Stop following" and "Start following" are one quiet link**
       (`bookmark-stop.js`, `drawFollowLink`; E44) under
       the state line of every bookmark, its words swapping with this tab's
       flag; not an On/Off switch, since a follow is the tab's. Stopping
       clears the flag only.
       Starting is `followBookmark` with no link: the next report decides. It
       is offered only where the page follows the reader (`followsHere`); on
       /study a moving bookmark's row moves
       the lead LIT tab to it and then starts the follow (`tab-mine.js`).
       **Every way the flag drops redraws the rows** (`dropFlag`); a Back or
       reload doesn't write verse 1 over the bookmark before the scroll is
       restored, and a restored page reports its own last place (`pageshow`).
       **A bookmark found in a notebook search opens like its row**
       (`openAsBookmark`); the Show menu and a search's count name bookmarks by
       kind (BVJ, 2026-11-04; E9's long account has the words), and the group is
       always "Notebook" (E32).
       **Known and accepted** (BVJ, 2026-11-04): /search clears the
       flag, so Back into the book doesn't resume it; a move overtakes Undo of
       an earlier edit once the reader has read on; the last move before the
       tab closes can be lost (BA72). **One tab follows a bookmark at
       a time** (BVJ, 2026-10-29): Duplicate tab copies session storage, so the
       flag carries the tab's token and a loading page asks on
       `FOLLOW_TAB_CHANNEL` whether a live page holds it; an answer makes this
       tab the copy, which drops the flag. Following a link announces it, and
       any other tab following that bookmark stops (`loseFollow`).
     - **Search and commands**: the notebook reaches the search surfaces only
       through `loadDeskSearch()` in `search-core.js`, which imports
       `desk/notebook-search.js` (read-only IndexedDB) only with
       `data-desk="on"`; commands (`desk-commands.mjs`, `desk/commands.js`)
       travel as one `lit:desk-command` event with a single listener. Keep
       desk code out of the two search UIs themselves.
       **The Notebook actions window** (E31) lists those
       commands (`listCommands` in `desk-commands.mjs`: what a ">" in the box
       offers on this page).
       It is desk code (`desk/commands-window.js`), a `float-window.js`
       window styled in `desk-search.css`, and
       **it is kept apart from the Greek "Build a search" window** (BVJ's
       choice), so don't put desk commands in `greek-commands.js` or Greek
       ones here. A row runs its command and closes the window; link commands
       are plain links. It has three ways in, each a quiet "Notebook actions"
       link (not "prompts", which reads as AI or reflection questions; BVJ
       2026-11-06): the tray's footer row (`SearchBar.astro`), a button in
       /search's field's row with the desk on (SE-23), and the Notebook's title
       menu (`notebook-menu.js`). The tray and /search call `openCommands` on
       `notebook-search.js` through `loadDeskSearch()`, never importing desk
       code (`test/desk-commands-window.test.js` holds it).
     - **First use, and nothing that speaks first**
       (`SITE-FEATHERBOA.md`, "Nothing interrupts the reader"; rules in
       `desk-first-use.mjs` and `desk-reminder.mjs`, drawn by
       `desk/first-use.js`). **"Start here: Take the tour"** heads the
       Notebook, and Study's sidebar for Study's tour (`createStartHere`
       given its key and steps), beside "I know my way around" (`withNever`),
       until the tour is taken or declined (`startHereShown`; NX-19, NX-20).
       **Study's Notebook tab is the empty state while the notebook holds
       nothing** (`notebookEmpty`: trash and another client's places don't
       count; `createFirstVisit`, AC-01 to AC-05): a heading, three ways (the
       LIT tab's passage field, the sheets' templates, the tour, filled), and
       where accounts are open and the browser doesn't sync, a foot to
       /account/; the sidebar's Start here stands aside meanwhile. **The foot line**
       (`createFootLine`; NX-07, NX-16, NB-34) says where the notebook is
       kept ("Kept in this browser only." and "Back up…" to the notebook
       page's backup, or `KEPT_LINKED`) and, once a backup is due (E113: 7
       days after the last, or the oldest record), how long ago the last was
       (`footLine`); in a browser that syncs, the sync's status line takes
       its place (`data-desk-sync-slot`). It changes its words, never its
       place. **The first mark a reader makes** adds "New here? Take the
       tour" to the line the action brings (`replyAtFirstUse`, `addToBar`;
       NX-21) while Start here stands, and **the panel's Notebook tab, empty, is one
       sentence and "Show me how"** (NX-08, NX-13). Nothing writes
       `lit-desk-home` or `lit-desk-remind` (D6, FU4-1), and /privacy no longer names them. **A browser
       that syncs is never told it keeps the notebook alone**: every sentence
       about where it is kept has a `linked` form (the tour's `kept` step,
       `savedLine`, `backupLede`, the foot line;
       `test/desk-first-use-linked.test.js`), so a new one needs one too.
       The privacy page names the tours' keys (`lit-desk-tour`, which holds
       the steps seen and `never`; `lit-desk-page-tour`; and
       `lit-desk-sheet-tour`) and the notebook's storage: keep it in step
       if a key or what is stored changes. **The tour's steps act, and leave nothing behind** (BVJ,
       2026-10-13): they open real menus, the note editor (in an example mode
       that can't save), the panel's tabs and the search tray, and end by
       undoing all of it (`panel.js`'s `snapshot`/`restore`). **It shows the
       Notebook's tabs with `remember: false`** (`showTab`), which leaves
       the tab's key alone, since a tour cut short by a reload never reaches
       `restore` (BA33). While it runs, `data-desk-tour` on `<html>` makes
       `saveLastRead` record nothing. A
       new step that changes anything must undo it the same way (`later` in
       `tour.js`), and must never write a record. It won't start over a note
       editor holding unsaved words (`editorHolds`, BA37).
       **Where the browser keeps no notebook** (`store` null), the foot line
       says nothing and the Notebook tab says why, the tour leaves out the `notebook` steps of `TOUR_STEPS` (`canKeep`), and
       the shell stamps `html[data-desk-no-notebook]`, which the search box's
       command context reads as `keeps` (BA34).
     - **Three tours** (E24, E63; BVJ, 2026-11-02, 2026-11-09): the notebook
       tour (`tour.js`) stays on the chapter pages; the **Study tour**
       (`desk/desk-tour.js`) and the **Sheets tour** (`sheets/sheet-tour.js`;
       `sheets/CLAUDE.md`, "The Sheets tour (E63)") run on /study, the Sheets
       tour in the list of sheets' place (SH-40). Each has **its own steps and
       seen list**: `TOUR_STEPS`/`lit-desk-tour`,
       `DESK_TOUR_STEPS`/`lit-desk-page-tour` and
       `SHEET_TOUR_STEPS`/`lit-desk-sheet-tour` (`desk-first-use.mjs`;
       `parseTourState` and `planTour` take the step list), so finishing one
       says nothing about the others. Ids may not collide (a test holds it). **The
       Study and Sheets tours' `start()` returns while
       `html[data-desk-tour]` is set** (TR7-6). **The card, the way through the steps,
       placement and the ending are `desk/tour-runner.js`**, shared; a tour
       brings `act(step, { live })` (an act that waits checks `live()` after
       each await and stops once its run has ended; a `later` closer added
       after the end runs at once, GF8b-5), `finish` (waited for when it returns a promise,
       before focus returns) and its `more` link. Keep the three in step when
       the card changes.
       **The notebook tour is 10 steps** (BVJ, 2026-11-02): the notebook page and where it's kept are one step (`kept`). The
       retired ids in a stored list are ignored. Its order and
       wording follow Audit 4 (TR4-2, TR4-3; BVJ, 2026-11-07). It acts on
       the verse and footnote in view in whichever chapter the page has read
       on to (`inChapters`, WB-14; `test/desk-tour-read-on.test.js`).
       - **The desk tour acts fully and writes nothing** (BVJ: begin from the
         default layout, and put everything back at the end). It shows a new reader's panes for the run (`openingPlace`, its
         tabs numbered past the reader's), acts out
         each of `DESK_TOUR_STEPS` (the list is under E24), undoing each step
         before the next, and at the end commits the reader's own state back. **What keeps that off disk is `frozen` in
         desk-page.js** (the tour's `freeze`): `save()` and `writeKey` do
         nothing while it is on, so a reload
         mid-tour leaves `lit-desk-layout` as it was (BA33). A new step that changes anything goes
         through the page's `commit` and is undone with `later`, never a direct
         write. The menus' "click elsewhere" and `focusout` closers ignore the
         tour's card (`inTour`), or taking focus to the card would close what a
         step opened.
     - **Nothing offers a tour** (NX-18): Start here at the sidebar's head
       and in its Help, the empty state's "Take the tour," and `?desk-tour`
       (stripped from the address; the help page links to it) start the
       Study tour; the list of sheets' "Take the Sheets tour," `?sheet-tour`
       (/sheets forwards it), the help page, and the Study tour's Sheets card
       start the Sheets tour.
     - **N8, the hidden passage, is dropped** (2026-11-23): a `hidden`
       record (kind 3) is an unknown kind, carried and never edited. Keep it out of `KINDS`.
  14. **Phase 1f, the Greek tab, and its data (`public/greek/`)**: in `public/greek/CLAUDE.md`.
  15. **Phase 1h, searching the Greek**: in `public/greek/CLAUDE.md`.
  16. **Phase 2a's small pieces read, never write** (STUDY-DESK.md,
     "Order of work", 2a): B3 and N4 add no kind of record,
     so each can be taken out cleanly. Two things to know:
     - **A note's body is drawn through `noteBodyHtml`**
       (`src/lib/desk-chains.mjs`, via `desk/note-words.js`), which escapes
       the reader's text and only then runs `linkScriptureRefs`, so a typed
       reference links and previews as a footnote's does and nothing typed
       becomes markup. A new place that shows a note's body uses it too
       (search snippets, fields and accessible names stay plain text). A
       link can't sit inside a button, so a note row's own control is
       stretched over the row behind its words.
       **The note is linked in the linker's note mode** (BA89, BA94;
       `src/lib/CLAUDE.md`, “Scripture references link at render”), and “Mentioned in your note on…” lists the
       citing notes in `byPlace` order, Bible order then when made (BA93).
     - **What's new for you** (`src/lib/desk-whats-new.mjs`) reads the
       release notes through the change notice's `changeVerses`, so the
       description wording rule 12 relies on is load-bearing here as well.
       The feed is fetched once per tab (`desk/release-feed.js`,
       `sessionStorage['lit-desk-release-feed']`; a failed fetch is
       forgotten, BA88), "last looked" is the notebook meta value
       `whatsNewSeen`; both are in /privacy's paragraph. **"Last looked" is a
       day and a count** (`"2026-10-26+3"`, `seenValue`/`seenMark`), since the
       drafter folds a second publish on one day into that day's entry, and
       the changes past the count are new (BA92). The Notebook shows them as
       "Changed since you marked it" (NB-16, `notebook-list.js`), whose Show
       counts as looking and takes the sidebar's dot away. **The feed's days are
       Pacific**, so `textDay` (`desk-change.mjs`) reads a mark's timestamp as
       its Pacific day and a content version's UTC day as the day before. A
       pinned footnote hears only the footnote changes (BA90). Setting a meta
       value tells the other tabs with a message of its own (`metaMessage`,
       `store.onMeta`), without every tab redrawing its marks (BA96).
  17. **Phase 2a's Greek search commands**: in `public/greek/CLAUDE.md`.
  18. **Phases 3c to 3g are /study** (STUDY-DESK.md, D9
     and "Order of work"): `src/pages/study.astro`, which `desk-gate.js`
     fills with `src/scripts/desk/desk-page.js` when `[data-desk-page]` is
     present. It isn't a reading surface (no Notebook panel; not in
     `READING_SURFACES`), and the announcement gate treats it as scripture.
     Featherboa's "Study" (`SITE-FEATHERBOA.md`, "The Study Desk," "Study
     and its places"): Scripture's place is one to three panes of tabs under
     the site's header, beside a sidebar that folds; the Notebook, a sheet,
     a collection, and the Trash are places of their own (below).
     - **`src/lib/desk-study.mjs` is the one set of rules** (pure, tested;
       its head says what the state holds), kept in
       `localStorage['lit-desk-layout']` (`STATE_KEY`, named in /privacy)
       and written on every change: places of panes, each pane a row of
       tabs with one open. Scripture shows one to three ("Panes 1 2 3,"
       `pane-count.js`). A count the window can't hold (`neededWidth`, 280px
       a pane) is the kit's unavailable choice, "Needs a wider window," and a
       saved count wider than the window draws the largest that fits, the
       others' tabs in its last pane (`drawnPanes`), keeping the count. Going
       down a count joins the closed panes' tabs to the last pane's. **No pane
       is empty** (BVJ, 2026-12-07): one left with no tabs holds a New tab
       (`NEW_KIND`, `fillEmpty`), whose body is the place's list
       (`mountNew`), and whatever opens or moves over an open New tab takes
       its place (`giveWay`); a lone one can't close (`canClose`). Panes
       joined leave theirs out beside other tabs (`joinNew`); panes only
       drawn as one leave out a pane that only waits (`rowOf`), never the
       +'s, which goes to the row's end (E266). **Nothing is ever replaced,
       so nothing needs an undo** (`openThing`): what opens comes forward
       where its tab is, else is added to the working pane (its open tab's
       underline green, the others' ink, `.kit-tabs--away`); `after`
       puts it right after a tab, `forward: false` behind the open one
       (GK-19, Q201). **What a list or a letter asks for shows beside it**
       (`forwardBeside`): in the drawn pane beside the asker's, or a second where two fit (`goToBeside`, `showBeside`). **Notebook,
       Footnotes, This verse and Greek follow the LIT tab that leads**
       (`leadLit`, `FOLLOWERS`; Q198, BVJ 2026-12-02): the one there first,
       or the one whose "Lead" was pressed (`lit-lead.js`: in each one's field
       with two, its circle on a tab behind). Pressed on the one that leads, it
       holds them all where they are (`lead: "none"`, `pin.held`) until
       "Lead" is pressed again; "Follow reading" off pins one tab (`pin.at`;
       CT-12), also the lock ending its passage field (E269); turned on, it
       waits for the passage to move (`waking`, never stored). Each count keeps its own widths, as fractions; beside a sheet
       the pane keeps pixels (`side`, 320 at first), a third at most
       (`sideMax`; BVJ, 2026-11-29). The old tree's layouts open
       through `migrateLayout`. A new kind or rule goes there.
     - **`desk-page.js` draws Scripture** from it. A pane's row is
       `study-tabs.js`: the tabs in words, × on hover or focus, the +
       for a New tab (`openNewTab`), then the LIT tab's ‹ › and More at its
       end; tabs that don't fit fold into "N more,"
       the open one always shown (`foldTabs`). More holds the tab's own
       lines first (`on.more`; E280), then "Open in this
       pane," "Move this tab to" a pane or "New pane at the right," "Place
       in row" (Q457), "Column widths…" (`lineBeside`), "Follow reading"
       and Close. A scroll closes it only where it moves More's button (or
       by the reader's wheel), so a LIT tab putting its line back after a
       View switch leaves it open (E280). A tab drags, itself in hand
       (`pane-move.js`), onto another pane, to its end, among a row's tabs,
       its own row's too (`dropTab`), or to the panes' right edge for a new
       pane (`moveToNewPane`, Q461). **In its own
       row only the order changes** (`reorderTab`); "N more" counts as after
       the tabs that show. The lines are `pane-lines.js` over `wireLine`
       (rule 4). A tab's body is drawn when it first
       shows, then kept, hidden (`shown` tells one that
       skipped work). Styles: `desk-panes.css`.
     - **The other places** (9d; `SITE-FEATHERBOA.md`, "What each place
       shows beside it"): the place's own pane first (`place-pane.js`: the
       Notebook's list, rule 13, a sheet's Sheets pane, a collection's
       Collections pane, `trash-pane.js`), made again only for another
       record, then one pane of tabs ("Panes 1 2"; the Trash has none), which
       a tab brought forward shows (`bringForward`). It opens as
       `openingPlace` says, then as left; a sheet opened from its
       collection brings that collection. **The address names the place**
       (`placeAddress`: `?notebook`, `?sheet=`, `?collection=`, `?trash`,
       the lists `?sheets`, `?collections`, and `?labels` (alone, with no `&new`), which keep nothing and
       whose pane, renamed, becomes the place of a record opened from it,
       and `?shared`, which keeps nothing and is never restored;
       `sheets/CLAUDE.md`, rule 21):
       replaced on arrival, pushed on a move, so Back is the place before;
       other parameters stay. **`parseAddress` also says what a place
       starts on arrival** (`start`, 11d): `&new` on a list (its templates
       or its form), `&present` on a sheet (present mode once it is drawn,
       full screen waiting for a click; `own.present()`), and `&part=` on
       a sheet its `parts`, brought into view (E298; `askReveal`), all taken
       off the address (`PAGE_PARAMS`). The old pages forward here
       (`sheets.astro`, `collections.astro`), and the undo bar's "Open
       sheet" and "Open collection" open the place in this tab
       (`setSheetOpener`, `setCollectionOpener`), as a collection named in
       This verse does (`openCollectionHere`). The sidebar's rows are those addresses (a
       plain press opens the place here), and the title row's Sheets or
       Collections is a menu of the ten others most recent, New… (the list,
       its templates or its form open: `startNew`), and All. Only
       Scripture's LIT tab moves Continue reading or a bookmark; Greek from
       a sheet or collection, and `/` in the Trash or a shared sheet, go
       to Scripture (← → do nothing there: it has no panes).
       A sheet or collection deleted is forgotten (`refreshRecords`), and
       a closed editor's late answer is ignored (`gone`).
     - **`?place=`** (E8; BVJ, 2026-11-02): `/study/?place=romans-8`
       (`parsePlaceParam`; also `romans-8:16`, `romans-8-v16`) takes the LIT
       tab the others follow there, or opens one, and never changes the panes
       (`arrive`); `&greek=16.7` beside it brings a Greek tab to that word,
       and `&layout=reading`, Read View's old link, is ignored (RP-43). Each
       is taken off the address once read. The header's Study menu's
       Scripture row carries the chapter (`deskHref`) as the place line's does
       (rule 10); a new link into /study at a passage uses `place`. The LIT tab's reading line and the
       shared `keepReadingPlace` line are both 10% down, as Continue
       reading's (`LINE` in `lit-pane.js`).
     - **A tab's body comes from `desk/desk-panes.js`**, which mounts the
       Notebook's own modules rather than copies, so a tab and the panel's
       can't drift apart: Notebook is `tab-mine.js`, This verse
       `tab-verse.js` (with "This chapter", the chapter's Go deeper, at its
       foot), and Greek `tab-greek.js`. Those tabs take a `source` and an
       `idSuffix` for this; a change to one must keep both callers working.
       **No tab shows a book's introduction** (E173; BVJ, 2026-11-19): an
       introduction opens on its page in a new tab, and a layout saved with
       an `intro` pane reads back with This verse there (`RETIRED_KINDS`).
       A plain click on a scripture reference in a footnote on /study (the
       Footnotes tab, This verse, the LIT tab's footnote popover;
       `footnote-links.js`; Audit 8, DK8-2; BVJ 2026-11-10) moves the LIT tab
       (`env.showPassage`), and any other link in a footnote opens a new tab.
       **Long lists of notes page** (LG8-2, BVJ, 2026-11-10): 200
       rows, then "Show N more" (`LIST_PAGE_SIZE`, `pageRows`, `pagedEntries`,
       `desk-notebook.mjs`), by rows not groups, so a heading shows only with a
       row. Counts and filters cover the whole list; a filter resets to a page;
       `follow` reveals the row it needs. A tab's `onDeskChapters` redraw skips
       chapters holding none of its records (`touchesChapters`).
     **Study's Notebook tab is the panel's** (ST-69;
       `tab-mine.js` with `inPanel`): "This chapter · John 3" for the chapter
       it follows, and "All 128 in the Notebook," which opens the Notebook's
       place in this tab (`openNotebook`), from a collection's place with
       that collection beside it (`bring`; E304).
       **It lists no sheets** (`withoutSheets`, BVJ, 2026-11-07), nor
       does the Notebook: a sheet is a place. A new feature of
       the notebook's list goes in `notebook-list.js`; the tab lists a
       chapter, with its menus (`list-menus.js`, Q414). A
       heading is a row of the list (`li.desk-mine__heading`), so a row is
       found by `.desk-item` and its record id, never by its position. A
       record's reference in it moves the LIT tab there, beside the list
       (`goToRecord`; BA124, Q223), never leaving /study.
       **The three tabs each return a `destroy`** that takes off what they
       add to the window or the document, called when the tab closes or
       builds anew for another chapter (BA31, BA115); a listener a tab
       adds outside its own element goes in it.
       **A tab's scroller must be positioned** (`position: relative`, on the Greek's, the Sheet's and `.desk-pane__body`): `.sr-only` is absolute, so a hidden label below the fold
       otherwise escapes the scroller's clipping and stretches the panes box.
       **`desk/dom.js` holds `make`/`el`, `escapeHtml`, `buttons(cls)`,
       `describe`, `setWords` and `follow`** (LG-13, LG8-6, LG8-7; SH-39, in
       `sheets/CLAUDE.md`; `follow`, a link's plain click run in place), `desk/desk-text.js` `plural` and
       `dateWords`, `desk/record-words.js` `nameOf`, `colorOf` and
       `highlightedWords`: import them, don't write another copy. `announce`
       and `say` are not shared on purpose (the copies differ), nor are
       `first-use.js`, `desk-tour.js` and `sheet-text.js`'s `el`/`make`.
       The LIT tab is `desk/lit-pane.js`, Footnotes
       `desk/footnotes-view.js`, and the Sheets pane
       `desk/sheets/sheet-pane.js` (no tab, ST-65), whose rules
       (the editor, blanks, the gap's Add menu, Duplicate and templates) are in
       `src/scripts/desk/sheets/CLAUDE.md`, rule 18.
     - **A chapter's address is built from a stored book key only through
       `chapterPath` / `isChapterAddress` (`desk-passage.mjs`)**, which refuse a
       book the LIT hasn't got or a chapter outside it. A record from a newer
       schema, or a sheet in a newer format, is carried untouched without its
       fields being checked (`validateRecord` stops at `canEdit`; principle 6), so
       `bookKey` can hold anything a backup file or a sync brought, and
       `/${bookKey}-1/` with "/attacker.example/x" is an address on another site
       that a sheet's passage would fetch and import (SEC-1). So `loadChapterPage` rejects before it fetches
       (`chapterHref` returns null), `recordHref` returns null, and
       `chapterCodes` prints no code. A new place that turns a record's book
       key into a link or a fetch uses the same helper;
       `test/desk-chapter-address.test.js` holds each sink.
     - **Every tab reads a chapter from its built Chapter View page**,
       fetched and parsed once a visit (`desk/chapter-page.js`), so what it
       shows is character-identical to Chapter View. Only the parts the tabs
       read are kept, moved into a document of their own (`keepParts`: the
       text, the footnotes and Go deeper; BA65), so a new reader of `doc`
       finds nothing else there, **and each part is made inert there**
       (`makeInert`, `src/lib/desk-inert.mjs`; SEC3-2), as the Search tab's
       glossary entry is, so no tab scrubs on its own and a new fetch of a site
       page goes through it before anything is imported. Each LIT tab keeps
       where its reader is (`at`), and the one the others follow gives the
       passage they share (`at` on the place, "john 3:16",
       `src/lib/desk-passage.mjs`). A LIT tab opened from More starts there
       and keeps its own place from then on (BA52). **Moving or hiding a
       tab's body keeps its scrolling** (BA51): `keepScroll` notes it first
       and puts it back, with the tab's own `keep()` where its scrolling
       tells where its reader is (the LIT by its verse at the reading line,
       the Greek by not reporting the restored scroll). A new kind that
       reports its place on scroll needs a `keep` too. They lead back: their
       picker (`desk/passage-bar.js`), This verse's Previous and Next, a
       footnote's verse, or scrolling the Greek move the LIT tab they follow.
       With no LIT tab open they share the place among themselves (BVJ,
       2026-10-19, option A); a pinned tab keeps its own in `pin.at`.
     - **A LIT tab reads on as the Read page does, through the whole New
       Testament** (SD-39, Q214): `readOn` (`src/scripts/read-on.js`) with
       the tab as its host (`src/scripts/CLAUDE.md`, "Reading on through a
       book"). A passage neither loaded nor next starts it again; past 40
       chapters far ones aren't drawn (DK-15): `draw` one before measuring
       in it. Its text is the page's with every id prefixed by tab and chapter (`litPrefix`, `prepareLitBlocks`),
       which `test/desk-anchor-dom.test.js` sweeps as a third view; **a new
       render-time change to the chapter text must pass that sweep too.** A
       new size is held at the line (BA54); the room below the text is the
       pane below the line (`--desk-lit-below`, BA57). **Its type and column
       are the Read page's** (`desk.css`), the three columns placed in the
       tab, so a footnote floats in its margin from about 960px
       (`openFootnote`'s `edge`), else opens as the popover; the Display
       tray's face, size, spacing and Justify reach it, and its marks are its
       own (E108). **The verse at the line is read from the verses'
       `[data-verse]` spans, never their numbers** (`indexAtLine` in
       `read-on.mjs`; E29), since View may hide the numbers (a book's name still
       shows where it starts, `nameBook`; Q424). **The scroller
       is positioned**: a hidden number, letter or heading is a 1px absolute
       box (global.css), so without that the location field read verse 1 and
       a jump landed wrong (`src/styles/CLAUDE.md`, "The Display tray," the
       bullet on text size and verse numbers, its rule 4).
       **A run of drafts' "Read its Greek" shows the Greek tab beside**
       (WB-32), a real link.
       **Its own lines in More** (SD-11; `moreLines`): View, E108's
       four switches (numbers, footnote letters, key terms, highlights;
       `viewGroup`, `lit-show.js`), "Open on its page" (E35: the chapter's
       page at the verse the field names, `showPlace`, in a new tab), and
       Print… (rule 19). Its bar keeps the field, the way back, and "Lead"; its ‹ ›
       are the row's (`steps: false`, `step`). **Each LIT tab keeps its own** View: `hide` on the
       tab (`desk-lit-marks.mjs`), stamped on its element (`lit-marks.js`,
       `desk.css`). Its text carries `data-own-marks`, so Chapter View's
       switches never reach it; "Your marks" off still hides every tab's
       highlights, and an open More reads its switches again (`refreshMenus`).
       A switch for one kind goes in that kind's More, never a menu's menu.
       Only the reader's own scrolling reports a new place, so tabs
       never chase each other.
       **A jump gives the tab a way back** (E168; BVJ, 2026-11-19): a move
       from elsewhere (every `showPassage`, a place typed or picked) is
       `commitJump`, and `follow` hands the tab `{ jump: true }`; “← John
       3:16” then leads its bar (`lit-back.js`, rules in `desk-way-back.mjs`),
       a history kept in memory, never stored. Scrolling and the arrows never
       add or take one (BVJ); a tour clears it; Ctrl+Z stays the notebook's. A
       new way to move a LIT tab from elsewhere passes `jump`. Footnote letters open their own chapter's
       note as the Read page's do (`openFootnote`, rule 9);
       key terms are attached per chapter (`attachTermLens` in
       `term-lens.js`). **The verse menu and the selection panel are Study
       View's own**: `attachVerseTools` in `chapter-tools.js` takes the
       tab as a view whose text holds many chapters (each names its own
       reference, link and notes), and one set of selection listeners serves
       every view, so two tabs never answer one selection. A change to
       either panel must keep Chapter View and the LIT tab working.
       **A panel opened from a tab's text is pinned to the screen** where it
       opens (BVJ, 2026-10-26; BA125): the tab's scroller carries
       `data-panels-pin`, and `showPanel` (`lit-panel.js`) pins a panel whose
       trigger is inside it, or one opened with `pinned` (the selection
       panel, whose trigger is a rectangle), since a place in the document
       wouldn't move with text scrolling in its own box. A panel that grows
       stays on the screen (`src/scripts/CLAUDE.md`, “Windows keep to the
       screen”). Its footnote letters
       are `aria-haspopup="dialog"`, as Chapter View's, and a middle-click on
       one is cancelled, so it never opens another /study (BA126). No
       reader's notes or bookmarks beside the tab's text (BVJ; kept in E28,
       though reading there moves a following bookmark and the rows
       carry its colors): the Notebook tab follows instead.
     - **The reader's marks reach the LIT tab through `page.js`**: each
       LIT tab registers its text (`addDeskText`), `deskChapterBoxes()` lists
       every chapter the tabs show, and `chapterTextFor` reads the first. A
       tab says when it gains a chapter or clears its text
       (`deskChaptersMoved`), and **a view that judges records against the text
       redraws when the chapters shown change** (`onDeskChapters`; the Notebook
       and This verse tabs, BA121); a new such view needs it too.
       `desk/lit-records.js` keeps each chapter's records for whatever draws on
       them (BA123; `highlights.js` and `verse-labels.js` have a /study mode on
       it). **A chapter's page that reads on is one such text**: its column
       is registered, `lit:read-on` says a chapter came, and
       `readingChapterBoxes()` lists them, so the /study modes and the
       margin (`readingSource`) draw on every chapter; `pageTextBox()` is
       the page's own (a bare `.chapter-paragraphs` may be one above). Pins work per chapter (`pinButton(id, label, where)` in
       `pins.js`), reading a fetched chapter's footnotes through
       `loadedChapterPage` (`chapter-page.js`), which is also how a pin's
       change notice is judged on /study.
     - **A sheet's passages come from the live text**: in
       `src/scripts/desk/sheets/CLAUDE.md`, rule 18.
     - **The frame** (`SITE-FEATHERBOA.md`, "The Study Desk"): the
       site's header (no "View" in its tray), then **the title row**
       (`title-row.js`), the page's line on the place line's classes:
       "Study / Scripture" (`setLine`; a part may link or be a menu,
       `lines`; a long name yields), "Panes 1 2 3" (icons first),
       and **Full screen** (E43: the browser's own; "Exit full screen," its
       own icon, only for one it entered; none without the API; a refusal
       names the key; check it in a real browser: the Browser pane never
       answers). The heading is study.astro's sr-only "Study." Then
       `.desk-ws__body`: **the
       sidebar** (`sidebar.js`) beside the panes. **The icon that folds it is
       alone at its top** (E257): black at the right edge while open ("Fold
       sidebar"), green and the strip's first while folded ("Open sidebar"),
       one button whose drawing and name change. The open place is marked;
       Scripture has the followed passage at its right (OpenDyslexic:
       under it), and a press there focuses the working pane;
       Notebook has its count and a dot for
       What's new; Sheets and Collections their counts, three most recent,
       and "All" (their lists), lighter than the places and beside a
       line from the place's icon (`kit-row--sub`; E300), the recent ones
       taking a tab's drop (`sidebar-drop.js`, E302); Trash. At its foot, New… and Help
       (`floatMenu`; Help is the help page, "Start here," which starts the
       tour in place, E24, and feedback; Start here heads the sidebar too,
       hidden folded), the stage badge (`DESK_STAGE`, none
       when empty), and the Notebook's foot line with the sync's slot.
       Folded is kept in the state (`setFolded`); where a pane beside it
       would be under 280px it starts folded, unkept (`fitSidebar`; Q448).
       Styles: `desk-frame.css`.
     - **The Display tray's text size and line spacing reach every pane,
       and the Notebook panel beside a chapter** (E109; BVJ, 2026-11-12). On /study
       that is each pane's words, its row and menus, the Print window and
       the undo bar (the title row and the sidebar keep the kit's sizes, as
       the header does); in the panel, everything inside it. Two variables
       carry them, set on `html[data-desk-workspace]`, on `.desk-panel`, and
       (E110) on /search's results (`.search-page`, in `desk-search.css`);
       margin notes' buttons and the
       minimized tab keep their sizes: **`--desk-ui`** is
       `--reading-scale`, and **every size `desk.css`, `desk-search.css`
       and `desk-greek.css` set in rem (a size token too) multiplies by
       `var(--desk-ui, 1)`**, a `font:` shorthand
       included; **`--desk-leading`** is `--reading-leading-extra` (what
       “Roomy” adds), and **every block of running text adds
       `var(--desk-leading, 0)` to its line height**, which means a line
       height of 1.4 or more: a title, a one-line label and a control are
       tighter and keep theirs. `test/desk-text-size.test.js` fails on a rule
       that doesn't, so a new one does the same. Six things to keep:
       1. **A pane sets its size once**, on `.desk-pane`. `.desk-lit__text`
          takes the Read page's from the root, never in em, or the scale is
          squared.
       2. **A bar keeps its line** (`.desk-passage`, `.desk-panel__head`,
          `.desk-panel__tabs` set a plain 1.5; a row's kit tabs their own), so its
          height never moves with line spacing. A control in a pane's content
          with no line height of its own inherits the roomier one.
       3. **The Sheets pane's own words follow through `--sheet-ui`**, set
          in the same rule; a sheet's fields keep the sheet's Text size, and
          a passage's words are set from the root in a pane
          (`.desk-pane .desk-sheet__words`) for that reason.
       4. **The verse menu, the selection panel and the note editor are
          `.lit-panel`s**, every page's, at the size the site gives each
          (`--panel-scale` in `global.css`; E110). `desk.css` sets `--desk-ui`
          to that inside every `.lit-panel`, and `--desk-leading` to 0, so the
          rows the desk adds match the rows around them. The Display tray and
          tooltips are the site's too, at their own size.
       5. **Larger words must never push a control out of a fixed width.**
          The panel is 280 to 440px whatever the size, so its title is
          clipped (`.desk-panel__name`, no stage badge, NX-24) and the
          minimize button stays. Its tabs wrap to more rows, and a row of
          choices stacks. The 280px pane floor stays, a row's tabs folding
          into "N more" first. Check a new row of controls at Extra large in
          OpenDyslexic at 280px.
       6. **`/help` follows both behind the gate** (E110): its sizes
          multiply by `--help-scale` and its text adds `--help-leading`
          (`pages/desk-help.css`), which are 1 and 0 without `html[data-desk]`.
     - **The panes, then the site's whole footer** (E143, BVJ
       2026-11-17; no notice between, Q285). Each pane scrolls on its own, so the page scrolls from
       the header, the sidebar (BVJ, 2026-12-01), a pane with nothing to
       scroll (`data-still`; Q423), the keyboard, or the scrollbar. The title row sticks at
       the window's top, and the sidebar and the panes are always the
       window's height less it (`fitHeight`; BVJ, 2026-11-29), parted by
       lines that meet the row's and the footer's (`desk-frame.css`,
       `desk-panes.css`). **Going to a place, or arriving by a link, puts
       the row at the window's top** (`toSpot`; BVJ, 2026-12-01); a reload
       and Back keep the browser's place. Scroll anchoring (root and body)
       and smooth scrolling are off there from the first paint
       (`pages/desk-page.css`, E311), or a reload moved the page.
     - **The Search tab is /search's** (SD-42, SE-31):
       `desk/search-pane.js`, a third UI beside `searchbar.js` and `search.js`,
       reached only from `desk-panes.js`, drawing /search's tab row and rows
       (`src/lib/search-rows.mjs`) over `search-core.js`; a rule all three
       need goes there. Its pure rules are `src/lib/desk-search-pane.mjs`.
       "Build a search…" is the Greek's alone (`src/scripts/CLAUDE.md`,
       "Search"; GK-37, GK-38, GK-44). **It keeps its question and chosen tab**
       over a reload, run again (`query`, `setTabQuery`; Q211), so /privacy's
       `lit-desk-layout` line must name a search. **It stands alone**: not a
       follower. **A row is a real link** (a modified click opens its page;
       `ref-preview.js` previews it, E136): a plain press on a passage moves
       the LIT tab beside the list (`env.showPassage` with `beside`), and the
       note line says which (`passageMoveMessage`, E34). A glossary entry
       opens in the tab; an article, an introduction, or a typed “Matthew
       intro” opens a new tab (E173; `introPath`). A Greek result goes
       through `env.openGreekHit` (Q201); every Greek group carries
       `creditHtml` (`public/greek/CLAUDE.md`, rule 14). Select is the tab's
       own (`search-sheet.js` serves one page) and adds through the Sheets'
       `addTarget` (`sheets/CLAUDE.md`, rule 18). **`lit:desk-search` is the
       one way in** (`desk-page.js`): `/` sends it (`keyboard-shortcuts.js`,
       which imports nothing of the desk), and so does the header's magnifier
       (`header-search.js`; SD-40, SD-41), whose strip opens only when nothing
       cancels it; its `detail` may carry `q`, `tab`, `exact`, `prefer`, or
       `after` (GK-19). ← → and `[` `]` come the same way as
       `lit:desk-chapter`, a press of the ‹ › where the reader is (the row's
       for a LIT tab, else the passage bar's).
  19. **Phase 3i, a sheet on paper**: in `src/scripts/desk/sheets/CLAUDE.md`.
     Its printing that needs no sheet stays here, since its code is `desk/print-*.js`:
     - **Printing with my notes (M6) needs no sheet**: "Print with my notes"
       in the Print menu (below) and the command list, on the Read page
       (`desk/print-notes.js`, rules in
       `src/lib/desk-print-notes.mjs`). For that one print it sets
       `html[data-desk-print="notes"]`, inserts a print-only
       `aside.desk-print-notes` just before each block holding a note's first
       word (`display: none` on screen, `aria-hidden`, no `[data-verse]` text,
       so no reader of the page sees it), wraps each highlighted run in a
       print-only `mark.desk-print-mark--<colour>`, and undoes all of it on
       `afterprint`, joining every split text node back into the original
       node. **Every print "with my notes" includes them even while "Your
       marks" is off** (BVJ, 2026-11-10; hiding is about the screen only). **A superscript the highlight holds whole (a footnote letter, a
       verse number) is moved into a mark of its own, never marked inside**
       (BVJ, 2026-10-29): a mark inside the raised letter is tinted only as
       tall as the letter, which notched the band at every letter. **Not Custom Highlights**: Firefox prints a copy of the page that
       leaves them behind (BA146). **Not a grid**: `desk.css` floats each
       aside right beside its block, because Firefox moves a whole grid row
       to the next page (BA151).
     - **Print… among Share's choices, in the verse menu and the selection panel**
       (E40; BVJ, 2026-11-06; BS-07): a step, as Share image… is, whose three
       choices take its place (`printChoices` in `desk/actions.js`; a finger's
       chips get the three flat under a "Print" subheading). Any chapter the
       Read page holds, its own or one read on into (E270: `surface(where)`;
       the print names it on `<html>` as `data-desk-print-chapter`, "john-4",
       and read-on.js prints that chapter alone); not Study's LIT tab (a
       print there would need a new-tab route like the Print menu's), and not
       the glossary. The labels come
       from `partChoices` (`src/lib/desk-print-part.mjs`, pure and tested); the page side
       is `desk/print-part.js`, through `printLook` so the one-at-a-time rule and
       the take-away on `afterprint` hold. **Verses are hidden, not copied**: the
       blocks, verse spans and footnotes a print leaves out get
       `data-desk-print-skip` and `html[data-desk-part="verses"]` is stamped, and
       desk.css hides them on paper only; what stays is the real text, so verse
       numbers, footnote letters, the cited footnotes (only those) and print.css's
       credit prints as for a chapter. "With my notes" hands M6's `build`
       a verse range (`print-notes.js` `build(s, only)`) and "with room to write"
       is N9's ruled margin, unchanged. A note spanning verses outside the range
       may leave its aside beside a hidden block; accepted. **A selection**
       prints the same text as Copy (`richText`, through `handoutHtml`) as
       a print-only excerpt appended to the text's container
       (`div.desk-print-excerpt`, `html[data-desk-part="selection"]`),
       everything else skipped; "with my notes" appends the notes on the
       selection's verses (not on footnotes) after it under "My notes".
       Highlights are not tinted in a selection print. Both put a "John 3:16–18
       (LIT)" heading first. Where the browser keeps no notebook, Print… is
       absent.
     - **One Print menu, on /study and in the Notebook** (E16; BVJ,
       2026-10-29, and 2026-11-02): `desk/print-menu.js` is the menu, and what
       each choice does for the chapter picked is `printMenuState`
       (`desk-print-notes.mjs`, pure, tested), so the two homes can't drift
       apart. It is a **chapter picker**, the passage field the panes use
       (`passage-bar.js`), then
       three choices: the chapter plainly, with my notes, with room to write
       (`PRINT_KINDS`). The picker starts at a chapter given by the host each
       time the menu opens (on /study the LIT tab whose More opened it; in
       the Notebook this page's) and changes only what is printed,
       never a pane or the page; a draft chapter (the list is Study's alone)
       or no chapter leaves the choices off, with a line saying why, and "With
       my notes" is left out where the browser keeps no notebook. **A chapter
       other than this page's opens `/<book>-<chapter>/?print=<kind>` in a new
       tab** (`printHref`), where the shell's `desk/print-link.js` strips the
       parameter and starts that print once the page has loaded (a draft page,
       which has no text, prints nothing). **Only the menu's press prints**
       (SEC-4): it leaves a one-time mark for that address
       (`localStorage['lit-desk-print-ask']`, `printWasAsked`, good for a
       minute), so a link from a chat or a shared sheet only opens the chapter. A
       new way to ask for such a print must leave the mark. **This page's own chapter prints in
       place**, with no new tab. Study's is "Print…" in a LIT tab's More
       which hangs the menu under More;
       the Notebook's is "Print…" in its title menu, which opens the menu in
       a window under the title, its picker at the chapter in view
       (`notebook-menu.js`). The host owns the button, Escape and focus; the
       menu's `onChoose` closes it.
     - **Printing with room to write (N9) is M6's blank sibling**: the
       choice right after it in the Print menu, and the command
       `print-with-room`. `desk/print-room.js` only stamps
       `html[data-desk-print="room"]`, waits for the print fonts
       (`printFonts()`: print.css's faces and the notes'), prints, and
       removes the attribute on `afterprint`. **Both prints go through
       `printLook`** (`desk/print-look.js`): one at a time, and where no dialog
       opened (so no `afterprint`), the reader's next focus, pointer or key
       event takes the look away, so plain Ctrl+P never inherits it (BA35). It
       reads no notebook, so unlike M6 it is offered even where the browser
       keeps none. The look is a background on the scripture container (ruled
       lines and a left rule on the right 35%), in `desk.css` beside M6's
       section, so the rules run unbroken across page breaks.
  20. **Phase 3j, present mode**: in `src/scripts/desk/sheets/CLAUDE.md`.
  21. **Phase 3k, getting started and sharing** (templates, share links): in `src/scripts/desk/sheets/CLAUDE.md`.
  22. **Phase 2b, a sheet checked before printing**: in `src/scripts/desk/sheets/CLAUDE.md` (N9 is rule 19 here).
  23. **Phase 2c was notes on a footnote and questions for discussion**
     (STUDY-DESK.md, M11, N6 and "Order of work", 2c). **Notes on a footnote
     are gone** (BVJ, 2026-11-10; E79): no code shows, prints, notices or
     names one. A note left from before keeps its `footnote` and `n`
     untouched (format principle 6) and reads as a note on its letter's
     verse. Don't bring the feature back piecemeal.
     Three things to know:
     - **Pin shows its state, not the press to come** (E67): one thumbtack
       (Lucide's `pin`, Q474), outlined, then filled and tinted green while saved, always named "Save
       footnote a" (E324) with `aria-pressed`; a press opens its Save window
       (`saved-footnote-form.js`; E324's part C, BVJ: “just
       like passages”): Collections, then once saved its labels, their rules,
       and Unsave. Its tooltip says what a press does ("Edit saved footnote
       a…"; Q438). The pin means saving (a
       footnote, or on the text a saved passage) and nothing else. **Glyph controls carry the shared tooltip**
       (`setTip`, `src/scripts/tip.js`, E72; shown on hover and keyboard
       focus, never on touch, `aria-hidden` since the name says it), never
       `title`; the word "Save" shows beside the glyph in the lists (the
       Footnotes list, the Footnotes tab, This verse), not the popover, as
       "Note" does on This verse's "Add note on this verse"
       (`tab-verse.js`). Pin
       sits beside `.fn-body`, never in it, so a footnote's text, the handout
       and `footnoteList()` read only the footnote.
     - **In the Footnotes list, Pin sits in the left margin** (BVJ,
       2026-11-06, E49; `desk/footnote-pills.js`, the rule in
       `src/lib/desk-footnote-pills.mjs`, pure and tested). `initPins` puts it
       in a `.desk-fn-pills` after each footnote's `.fn-body`, so reading and
       tab order are the note, then Pin. The list measures its own left edge
       (on load, resize, `desk:column-moved`, the Display tray's size, face
       and text width, and fonts loading) and sets `data-desk-fn-pills`:
       **`row`** (the thumbtack and "Pin", level with the footnote's first
       line) or **`glyph`** (the thumbtack alone, where the margin is tight).
       **Pin never moves to the note's right, and the left margin never gets
       too narrow for the thumbtack** (BVJ, 2026-11-10, E81): on a chapter the
       column keeps `KEEP_LEFT` (`desk-margin.mjs`) on its left, which
       `placeInMargin`, `placeFloating`, `placeWithWidths`, `widestMeasure`,
       `firstPaint` and the pre-paint script all take as `keepLeft`, so a new
       placement needs it too. Where the window itself leaves less, the list
       is indented by what is missing (`--desk-fn-indent`). **A Pin there
       shows only for the footnote the reader is at** (BVJ, 2026-11-10, E82;
       `desk.css`): on hover of the row or the button, focus on or in the
       footnote, `:target`, and always while pinned; hidden by opacity, so it
       keeps its tab stop. No clue is drawn above the column. Print hides Pin; the popover's own Pin and Study's
       panes are unchanged.
     - **A sheet takes notes, highlights and pinned footnotes from the
       notebook as ordinary parts**: in `src/scripts/desk/sheets/CLAUDE.md`, rule 23.
