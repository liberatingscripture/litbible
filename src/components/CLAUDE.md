# Components

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory.

## The header, the line under it, and the footer

Featherboa's Phases 3 and 4 (`SITE-FEATHERBOA.md`, "Four places: the
header," "The phone and the footer," "The phone," "The menu," and "Finding
a passage"). Narrower than the full header the row is the brand, the
magnifier, Aa, and "Menu," which opens the menu sheet; a chapter or an
introduction on a phone has the phone's two bars instead
(`src/layouts/CLAUDE.md`).

- **One list of places, `src/lib/places.mjs`** (pure; `test/places.test.js`):
  Read, Study, Learn, and About with their rows, and `placeOf(path)`, which
  says which place a page is in, which row it is, its name, whether it
  gets the line under the header, and whether that line lists the place's
  pages (`list`). The header, the line, the footer, and the menu sheet all
  draw from it, so a page's name or a row's address changes
  there and nowhere else. **A new page needs an answer there**: a row in a
  place's menu, a page inside a row (`INSIDE`, as an article is inside
  Articles), or a page in no place (`NO_PLACE`, with its name).
  `test/places.test.js` fails on a page under `src/pages/` with none.
  **Every place is a menu** (Read's is BVJ's of 2026-12-02, in place of
  HD-02's link). Read's rows are Scripture, Apps, and Release Notes;
  Scripture is /read, the Read page with the books, where the header's Read
  led from Checkpoint A (Q169; before that it opened the passage picker's
  panel, FP-15). `placeOf` counts /read as a Read page (`readPage`, row and
  name "Scripture") and a chapter or an introduction as inside that row, so
  the menus mark Scripture there. **Help is About's last row, never
  Study's** (BVJ, 2026-12-22; Q494): /help is the site's help page, and
  Study's menu shows only on a computer. Under its rows Study's menu offers
  "Take the tour," the
  notebook tour Home's Study panel offers, to a first-time visitor (NX-22,
  Q26): drawn hidden with `data-tour-offer` (an offer, not a place, so
  not in `places.mjs`), and shown by `src/scripts/tour-offer.js`, which
  loads the rule by a dynamic import where Study runs.
- **The header** (`SiteHeader.astro`, `header.css`): "LIT Bible" always
  (HD-10; a visually hidden tail names the translation in full, and every
  `<title>` keeps the full name, HD-11). The places are the kit's tabs; the
  one the page is in carries `aria-current` and the tab's underline in LIT
  Green (`--color-mark`). Each is a `<details>` sharing one
  `name`, so they open, and their links work, without JavaScript;
  `header-menus.js` adds the keys (Arrow Down or Up on a place opens its
  menu at the first or last row, then the arrows, Home, End, and Escape back
  to the place), one menu open at a time, and closing on a press elsewhere
  or Tab out. A menu hangs from the header's foot, never over the header,
  as tall as the window leaves (`src/scripts/CLAUDE.md`, “Windows keep to
  the screen”). **Study shows only with `html[data-desk]` from 1100px**
  (ST-16), in the footer too, so a tablet or a narrow window has Read,
  Learn, and About. The full header holds from 700px, from 900px in
  OpenDyslexic (measured with “Account ▾” at its right: 10px to spare at
  700, where the gaps are the narrow row's up to 768, and 45 in OpenDyslexic
  at 900). Its
  right end is the magnifier, Aa, and the account's entry
  (`src/scripts/desk/account/CLAUDE.md`, rule 17). Aa opens the Display tray
  (`src/styles/CLAUDE.md`), which holds every setting the site has but a
  sheet's paper: there is no settings page (Q492). Narrower, "Menu" (the
  kit's plain button, its icon and its word; the word alone under 400px,
  430px in OpenDyslexic, measured)
  takes the places' room.
- **A phone's reading row** (PH-01, PH-05 to PH-09): a page that passes
  Layout a `picker` (a chapter or an introduction, `ScriptureLayout`, and
  /read, `read.astro`) gets
  `site-header--reading`, which under 700px is the emblem alone (named
  "Home"), the chapter's name centered as the picker, and Aa, sticky at the
  window's top below the app banner (`AppInstallBanner.astro`, which scrolls
  away), with `PhoneBar.astro` at the thumb (Previous, Search, Menu, Next).
  Without JavaScript the picker is a link to /read; with it, it opens the
  passage picker's sheet at the chapter (PH-10, below). On /read the row
  names the page ("Scripture"), its press goes to the picker's field, and the
  bar's Previous and Next are drawn unavailable (Q169). The row's
  `site-header__find` is where the bar's Search puts the page's search
  field (`phone-bars.js`). The header's own "Menu" isn't drawn there: the
  bar's is.
- **The header comes back** (BVJ, Checkpoint A, and Q85; `header.css`,
  "The header that comes back"; the rule is `src/lib/header-return.mjs`,
  and `src/scripts/header-return.js` writes `html[data-top]`). Every
  header but Study's own page's (`site-header--returns`; that page's panes
  scroll inside themselves) stays at the window's top, leaves on a scroll
  down past its place (rising 8px and fading at Settled, as the phone's
  bars do, and taking no clicks), and comes back on any scroll up. **The
  lines the reader works stay too** (`place-line--sticky`: the place line,
  the glossary's, and About's), at the window's top while the header is away and
  under it while it shows (`--header-shown`). Two kinds of hold: the
  header **shows** before the reader's own first scroll or press, and
  comes back and stays while one of its menus, its search, or the Display
  tray is open or a keyboard's focus is in it; the header and the line
  **stay as they are**, shown or away, while the line's list or search, a
  dialog, or a sheet is open, while a keyboard's focus is in the line, and
  after a press in either, or in the rail of what is on the page (below),
  until the reader's next scroll or press
  elsewhere. So ‹ › step with the line where it was: a header that came
  back under the pointer would cover the line at once and take the click.
  The page's own scrolls (`keepReadingPlace`, a chapter read on into
  above) change nothing, and a jump of more than a window shows it only
  going up. The script measures both (`--stuck-header`, `--stuck-line`),
  and the root's scroll padding is their sum whether the header shows or
  not, and everything that opens keeps below them (`window-room.js`): a link
  lands below where the header comes back to (links scroll
  smoothly, a frame at a time, so the header may come back on the way), a
  page's own `scroll-margin-top` is only its breathing room, and the
  Notebook pins below them. A phone's reading page keeps its two bars
  (`src/layouts/CLAUDE.md`). Without JavaScript the header scrolls away
  and the line sticks at the top.
- **The menu sheet** (`MenuSheet.astro`, drawn by SiteHeader after the
  header; `header-menus.js`; PH-11 to PH-15, HD-35): one sheet rising from
  the window's foot for every "Menu" button (the header's, narrower than the
  full header, and the phone bar's), no wider than the text column. A modal `<dialog>` titled "Menu"
  with its ×: the page behind dims and goes inert, focus moves to the × and
  stays inside, and Escape, a tap on the dimmed page, the ×, one of its
  links, or a finger dragging it down by its handle or its head (Q175)
  closes it and gives focus back to the button that opened it. Its
  groups are the places, Read and Learn down the left and About down the
  right (Study a third column only where the header shows it), the place
  the page is in underlined in LIT Green and the page's row on. **A
  group's name is set as a heading**, in Fraunces at the Text size over
  rows in the controls' face (700 in the two faces that replace Fraunces;
  BVJ, 2026-12-19: “it's too hard to differentiate between headings and
  links here,” when only a lighter ink told them apart). Then Search
  (under 360px, 380px in OpenDyslexic, on a page whose magnifier opens the
  strip), the account (under 700px with accounts open: “Sign in,” or
  the account page and “Sign out,” as the header's entry has them;
  `src/scripts/desk/account/CLAUDE.md`, rule 17), and
  "Get the app" (NX-11). Continue reading isn't there: it is the passage
  picker's first row (PH-14). Without a modal dialog or JavaScript it never opens,
  and the bar's Menu stays a link to the footer's links.
- **The magnifier has three modes**, which `Layout.astro` picks (HD-13):
  `"strip"` opens the search strip under the header (`header-search.js`);
  `"page"`, on a page passing `pageSearch`, takes the reader to the page's
  own box, since `SearchBar` renders once a page; `"none"` on the Read page
  (a chapter, an introduction, or /read, whose search is the place line's
  Search).
  On /study, once Study is up, the strip's press opens a Search tab instead
  (`lit:desk-search`, SD-40; `src/scripts/desk/CLAUDE.md`, rule 18). Without
  JavaScript it is a link to /search.
- **Without JavaScript**, Aa and the menu button go (a `<noscript>` style),
  and below the full header's width a row of two links stands in: Read, and
  Menu, which goes to the footer's links (`#footer-nav`). A phone's reading
  row doesn't draw them: its picker and the bar's four links do that work.
- **The line under the header** (`PlaceLine.astro`; HD-14, HD-22) is on
  every page but Home and Study's pages (/study draws its title row there,
  `desk/title-row.js`, on the same classes). On a chapter or an
  introduction it is the place line (`readingLine`; `src/layouts/CLAUDE.md`),
  and on /read the same line naming no passage (`readingLine` `{ books:
  true }`): "Read ▾ / Scripture" in the trail's place, then ‹ ›, drawn
  unavailable, and Search where a chapter's stands (Q289), without the
  Notebook or Study's way in, which need a passage (BVJ, Q169).
  On /glossary and /about it is **the contents line**, sticky under the
  header (`src/scripts/contents-line.js`): the page's name opens a native
  `<details>` list of its parts, the part in view is named after it (cut
  short, and gone with its slash on a phone too narrow to show six of its
  letters: under 372px, or 458px in OpenDyslexic; Q306), ‹ ›
  step from part to part, and the page's Back to top floats at the
  window's foot once the first part has scrolled away. The glossary's is
  `GlossaryLine.astro` ("Learn ▾ / Glossary ▾ / trust": the entries, with
  the order switch, `GlossaryOrder.astro` and `glossary-line.js`); About's is
  `AboutLine.astro`
  ("About ▾ / The LIT ▾ / About this site": the page's four sections, which
  took the place of its contents panel and of the "Back to top" links at
  the sections' ends; BVJ, Checkpoint A; `about-line.js`; the sections are
  `src/lib/about-contents.mjs`'s, as the rail's are). **Its
  stylesheet, `src/styles/contents-line.css`, is the page's to import**:
  PlaceLine is on every page, and a component's stylesheet goes wherever
  the component is imported. Elsewhere it names the place and the page
  ("Learn ▾ / Glossary"), or the page alone for a page in no place, the
  page's name a link up when the page is inside a row ("Learn ▾ /
  Articles" over an article). **A slash stands the same distance from what
  is on either side** (E276): the space is the slash's own margin, none at
  a button's side, so a new part beside one is a `.kit-btn` or a
  `.line-list` (or `header.css`'s sibling rules learn its kind), never a gap
  on the trail. Its right end takes one or two of the page's
  main commands through Layout's `place-line` slot (none does yet); nothing
  else goes at its left. A page keeps its own heading. It never prints, and
  the menu sheet, a modal dialog, makes it inert while open.
- **On a page in Read, Learn, or About the place's name is a list of the
  place's pages** (`PlaceList.astro`, `src/scripts/place-list.js`; BVJ,
  2026-11-29, HD-37 to HD-41; Read's since it has a menu, /read's place line
  among them): "About ▾ / License," the header menu's rows
  from `places.mjs` in its order, the page's own marked (`aria-current`
  "page", or "true" on Articles' row over an article), `placeOf()`'s
  `list` saying where. It is the contents line's native `<details>`, never
  Study's floating menu, so its links work without JavaScript; the script
  adds the header menus' keys and closes it as theirs close. **Its hook is
  `data-place-list`, never `data-line-list`**, which `contents-line.js`
  takes as the page's parts; on /about and /glossary both lists share one
  `name` (`place-line-lists`), so one is open at a time, and the script
  closes the other where a browser doesn't. No news marks: those stay the
  header's and the menu sheet's. The lists' look is `header.css`'s
  (`.line-list`, moved there from `contents-line.css` since the place's
  is on every page of the two places), and a line that lists its place
  starts a step nearer its edge, so the name inside its button stands
  where the line's words stand elsewhere. The plain line is placed and
  over the page (`z-index` 920), so its list floats over what follows and
  hangs from the line's own edges under 480px. A chapter's or an
  introduction's place line has the passage picker there instead, Study's
  title row (Q307) keeps the place as words, and a page in no place has none.
- **The rail of what is on the page** (`ContentsRail.astro`,
  `src/styles/contents-rail.css`, `src/scripts/contents-rail.js`; BVJ,
  2026-12-01, Q305: “I think the rail should show the page's contents, not
  the other pages under About”), on a computer, at the page's left: The
  LIT's sections and their parts (`about-contents.mjs`), the podcast's
  seasons, and the glossary's entries under the switch that orders them. No
  other page has one: BVJ's answer names Commitments, License, The
  Collective, Release Notes, Support, and Contact as without. It took the
  place of About's rail of pages (HD-42 to HD-45), which the line's "About ▾"
  lists.
  - **A page draws it in Layout's `rail` slot**, and Layout then wraps
    `<main>` in `.rail-shell`, the rail first and outside `<main>`, so the
    skip link passes it and Pagefind doesn't hold it. The podcast's stands
    in its episodes, from the first season down, in a shell of its own
    (`PodcastEpisodesFlat.astro`).
  - **A page says from which width, in its own stylesheet**: `--rail: flex`
    and `--rail-shell: grid` on `html` in a `screen` media query, with
    `--rail-page` (the page's own widest column) and `--rail-top` where they
    differ. Until then the rail isn't drawn and the shell is a plain block,
    so phones, tablets, and narrow windows are as they were. The shell is
    the rail's 220 at least, the page, and the rest, so the page stays
    centered while there is room and moves right only as far as the rail
    needs. Narrower, the way is the line's list, or the podcast's row of
    seasons with each season's “↑ All seasons.”
  - **The glossary has columns of its own** (`pages/glossary.css`): the
    shell's first column is the room the text's column leaves at its left
    (the chapter's rule, restated; `test/contents-rail.test.js` holds the two
    alike), so the text stands where it does with no rail. It is drawn from
    1200px, 1320 in OpenDyslexic at Extra large. `--gloss-rail` (1 there)
    takes the column's own left and the margin note's count of it to 0.
  - **The marked row is the part in view** (`aria-current="true"`), by the
    contents line's one rule (`partInView`), so the rail and the line name
    the same part. The rows scroll inside the rail where the window is
    shorter, and the marked one is kept in sight unless the reader has the
    pointer or a keyboard's focus in them. **Nothing contains that scroll**:
    a wheel past either end scrolls the page (BVJ, 2026-12-01, of Study's
    sidebar). It remembers nothing, and folds nowhere.
  - **The glossary's two switches and two pairs of lists are one**
    (`glossary-line.js` drives every `[data-gloss-order]` and
    `[data-gloss-list]` on the page), and changing the order holds the entry
    being read where it is in the window.
- **News marks** (`src/lib/news.mjs`; NX-26, NX-27, NX-29, HD-31): a list,
  empty until there is news, of `{ id, place, row, until }`. SiteHeader draws
  a dot on the place, "New" beside the row, and "See what’s new →" at the
  menu's foot, hidden, for each entry (to the What's New entry that shares
  the newest such entry's id, else the page's top: `whatsNewHrefFor`,
  `src/pages/CLAUDE.md`, "The What's New page"); `header-menus.js` shows
  what this browser hasn't seen, and opening the menu sees it (the dot goes at once,
  the rest when the menu closes), kept in `localStorage['lit-news-seen']`.
  **An empty list draws nothing and reads no storage.** Before the first
  entry the What's New page must exist and `/privacy` must name the key
  (it does, since BVJ's words of 2026-12-04, Q479): `test/news.test.js`
  fails otherwise, and `test/desk-storage-keys.test.js` allows the key. News
  may mark any of the four: an app update
  marks Read's Apps row (HD-32), and About has no "What's new" row (NX-29).
  The menu sheet draws the same
  marks on its groups and rows, and each "Menu" button a dot while a place
  the sheet shows has unseen news; opening the sheet sees what it shows
  (Study only where the header shows it): the buttons' dots go at once, the
  sheet's own marks when it closes. **A launch's entry** (`launch: true`,
  no row; `launchNews` in `src/lib/launch.mjs` writes it while a launch
  is set) spells its mark out after the place's name, “Study · New”
  (`.site-nav__launch`, `data-news-launch`), in the dot's stead, and goes
  as the rows' “New” does, when its menu closes, so the place keeps its
  width while the menu is open (NX-30).
- **The footer** (`SiteFooter.astro`, `footer.css`; HD-36, BS-24): the same
  four places as groups under their names (Study as in the header), the
  newsletter beside them from 1100px and under them below that, the brand
  marks under the newsletter (the social ones, then the apps' Apple and
  Android marks in their own labeled list, `social-links--apps`, linking
  `APP_STORE_HREF` and `GOOGLE_PLAY_HREF` from `src/lib/app-platform.mjs`),
  and along the bottom (BVJ, 2026-12-02, Q397) Search, What's New, and the
  colophon (`FOOTER_PAGES`; BVJ put Search there at Checkpoint A, Q27),
  Privacy, and the Terms of Use (`LEGAL`), 32px under what is over it
  (Q469), where the newsletter keeps 48 under the groups. /unsubscribe has the marks without
  the newsletter. All of it works without JavaScript. The newsletter's own rules and the license band under the
  footer stay in `global.css`. **The band carries the SBLGNT's credit on
  every page** (BVJ, 2026-11-29, following Fable's licensing research):
  beside the emblem, BVJ's CC BY-NC-ND line, then `SblgntCredits`'
  one sentence (`part="line"`) and "Source text and license" to
  `/license#sblgnt-disclaimer`, its words unchanged. It is all a page ends
  with (BVJ, 2026-12-01, Q285, which took `SblgntNotice` off the ends of
  chapters, introductions, and /study), and a print's credit ends with the
  same sentence (`PrintCredit.astro`).
- **Home lies on the page's own color** since Phase 7. `header.css` still
  pins the ink on the places and the tools of a green header
  (`body.bg-green`), which no page uses now.

## Shared by Home and the Read page or the glossary

- **`ChapterText.astro`** draws a chapter's verses as the Read page does
  (`[slug].astro`); its styles are scoped to it and
  travel with the box when `read-on.js` moves it. `fixed` marks text on a
  page that is not a chapter's (`data-static-text`), which no page draws
  since Home's John 1:1 to 5 left it (Q460). The scripts that open a verse menu are the page's to
  import, never the component's.
- **`GlossaryPair.astro` and `GlossaryGreek.astro`** draw an entry's word
  pair and Greek line for /glossary and Home, from the entry's own words
  (`src/styles/glossary-pair.css`). `hooks` is the glossary's alone (the
  `entries-strike` class Study reads and the indexer's slash spaces).

## The passage picker

Featherboa's Phase 4 (`SITE-FEATHERBOA.md`, "Finding a passage"; FP-01 to
FP-16; `test/featherboa-picker.test.js`). **One component,
`PassagePicker.astro`, and one script, `src/scripts/passage-picker.js`, in
three places**: /read, the Read page with the books, where it is the page
(`full`), standing where a chapter would under a chapter's header and place
line, so a chapter picked opens where the grid was (BVJ, Checkpoint A,
Q169; `read.astro` prefetches a chapter on intent); a panel hanging from
what opened it, from 700px, at Quick speed; and a sheet rising nearly to the
top under 700px, at Large speed, with the phone's sheets' handle, by which or
by the field's row a finger drags it down to close it (Q175; `picker.css`). The panel and the sheet are
one modal `<dialog>` that `Layout.astro` draws, closed, on every page but
/read (`pickerInPage`), Study's included (queue Q246), so G works anywhere. **Its picker
waits in a `<template>`** that the first opening puts in place, so a page
that never opens it carries none of its thousand-odd elements, only about
58 KB of markup (under 4 KB gzipped); Layout loads the script, since inside
the template it would never run. Its ways in are links marked
`data-picker-open` (what takes focus: "books" is the field, "chapters" the
page's chapter), which go to /read without JavaScript: the place line's
passage ("books"; a finger's press on it goes to the chapter too, so no
keyboard comes up over the panel), the phone row's name, and Home's "Choose a
passage" (the header's Scripture is a plain link to /read). G sends `lit:picker-open`
(`keyboard-shortcuts.js`), which the dialog answers, or on /read the
field, as the phone row's name ("Scripture") does there.

- **Top to bottom**: the field ("book, chapter, or verse"), where typing
  wins over picking: `readTyping` (`src/lib/passage-picker.mjs`) reads it as
  the search box does (`parseReferenceJump`), then by the 404 page's
  guesser, so "rom 8" offers "Go to Romans 8" at once and Enter goes there,
  and anything else offers "Search for ‘…’." Then Continue reading from
  `lit_last_read` (hidden when it names the page being read), the 27 books
  as tabs, the chosen book's chapters as a grid with its introduction under
  it, and Release Notes last. **The books read downward, Matthew over
  Mark** (BVJ, Checkpoint A): three columns of nine where the picker is
  640px or wider (a grid flowing by column, `picker.css`), and elsewhere as
  many columns as fit (CSS columns), so ↓ is the next book and → the one a
  column on (`stepIndex` given the rows, which `rowsOf` counts from where
  the books are drawn). **Where the two would stack** (a phone's sheet,
  /read on a phone, OpenDyslexic's stacked panes) **they come one step at a
  time** (BVJ, Checkpoint A, Q187): every opening shows the books, a book
  chosen (a press, Enter, or Space; the arrows only move) puts its chapters
  and introduction in their place with focus on them, and "Books" over
  them goes back. The script keeps `data-picker-step` ("books" or
  "chapters") on the picker always; `picker.css` hides by it only inside
  the container queries where the panes stack, and says so to the script
  by `--picker-steps`. Release Notes stays at the foot in both steps.
- **A draft is dimmed, still opens, and says "in progress"**:
  `kit-tab--draft` and `kit-row--draft` (`kit.css`) take the third ink, never
  `opacity`; the words show beside a book or an introduction, and a
  chapter's number says them to a screen reader, under the book's note.
- **Keys and focus**: focus stays inside while it is open, Escape empties
  the field and then closes, a press outside, its ×, or a chosen link (a
  frame later) closes it, and focus goes back to what opened it. The books
  are tabs (the arrows, Home, End, Space); the chapters are one stop with the
  arrows inside.
- **Without JavaScript** /read's books link to `#picker-<book>` on the page,
  shown by `:target` (Matthew's when the address names none), and the
  field is a search form for /search.

On a chapter's page that has read on, the picker follows the chapter being
read: read-on.js moves the root's `data-chapter` and the grid's
`aria-current` (in the live picker and its template), and Continue reading's
row is left out while it names that chapter (`refreshContinue` reads the
root's chapter as it is now). ReadMenu, Read View's own panel, retired with it.

## The announcement popover

Featherboa keeps it **for launches only** (the apps, the Study Desk's
opening, the What's New page; BVJ names each), under the rules below;
ordinary news is marked on the header menu it belongs to ("News marks,"
above; `SITE-FEATHERBOA.md`, "Nothing interrupts the reader").

- **A launch's words and set time are one module, `src/lib/launch.mjs`**
  (BVJ's, from `STUDY-DESK.md`'s Phase 6, "The announcement"; none yet,
  Q4): its id, its last day, and any of its mark (above), Home's band
  (`src/pages/CLAUDE.md`, "The front page"), and its window. **The window
  is `LaunchPopover.astro`** (NX-32, NX-33), which `Layout.astro` renders
  while `LAUNCH.window` holds words, and nothing in its place until then:
  the apps' window retired (BVJ, 2026-12-04, Q479: “It'll be replaced by a
  Study announcement before launch”). It announces Study's opening and the
  What's New page in one: its own words, and always "See what’s new →,"
  to the entry that shares the launch's id (`study-opening`).
  `src/scripts/launch-window.js`
  opens it under `shouldAnnounce`, with two rules of its own passed as
  `skip`: only where Study runs (`html[data-desk]`, so never on a phone
  or tablet) and only through the launch's last day. Its cookie is
  `lit_launch_<id>`, a fresh one for each launch, and `/privacy` must name
  it before the words go in, as it must name `lit-news-seen` before the
  mark does (`test/launch.test.js`, `test/news.test.js`). It names both for
  Study's opening (BVJ, 2026-12-04, Q479), the cookie as
  `lit_launch_study-opening`, so that launch's id is `study-opening` unless
  `/privacy` changes with it.

- **One announcement popover at a time.** `Layout.astro` renders at most
  ONE popover component (none until the launch's window has words).
  Retiring an announcement means removing its import and leaving the old
  component in the repo **unimported**, not deleting it
  (`WelcomePopover.astro` is the retired Collective announcement, and
  `AppsLaunchPopover.astro` the apps' launch) — so a past one can be
  brought back by importing it again. Two rules for any
  replacement: (1) give it a **fresh cookie name**, or everyone who dismissed
  the previous announcement never sees the new one; (2) gate it with
  **`shouldAnnounce`** from `src/scripts/announcement-gate.js`, which holds the
  rules every announcement shares, whatever it is about:
  1. never on a session's first pageview (the `lit_pv` sessionStorage
     counter), which with the next rule exists to avoid Google's
     intrusive-interstitial penalty on search-landing pages (FIXLIST O3, an
     owner decision);
  2. never on a link shared into scripture (`#v16`, a range `#v16-17`, a part
     anchor `#john-8-p9`, a Read View verse `#john-3-v16`);
  3. never on the pages BVJ named (2026-12-03; `SUPPRESSED_PATHS`):
     `/whats-new`, `/support`, `/contact` and `/app-support` with their
     thanks pages, `/unsubscribe`, `/help` (Study's when BVJ named them),
     Study's pages (`/study`, `/notebook`, `/sheets`, `/collections`; E73),
     and the account pages (`/account`,
     `/account/connect`, `/delete-account`), most of them opened mid-task.
     BVJ named the rest as yes: Home, `/read`, `/apps`, `/release-notes`,
     the glossary, articles, the podcast, `/about`, the commitments,
     `/license`, the Collective's page, `/search`, `/privacy`, `/terms`, the
     colophon, and the 404 page (“It might help give the user some
     direction”). `/apps`, `/privacy`, and `/terms` were on the no list
     until then. A page neither list names (`/courses` today) follows the
     other rules; a new page goes on one list or the other;
  4. **never over scripture**: a chapter or an intro, or Read View (owner,
     2026-09-28; BVJ again, 2026-12-03: “none of the pages for a scripture
     book”), and /study and a sheet's page (Featherboa, "Nothing
     appears over scripture unless the reader asked for it"). A reader who
     chose a passage came to read it. An announcement can opt out with
     `{ overScripture: true }`.
  Home counted as scripture for its John 1:1–5 from Checkpoint A until the
  passage left (Q460). Since then an announcement may open there as on any
  page, never on a visit's first page (rule 1; BVJ, 2026-12-03: “Let it
  open there as long as it's not the landing page when someone first
  arrives at the site”).
  What belongs to one announcement stays in its component, passed to the gate
  as `skip` or kept in its own markup, so the slot never learns about apps.
  The apps' window added one such rule of its own (owner, 2026-09-28): its
  dismissal (the 365-day `lit_apps_launch_v1` cookie) was separate from the
  Android banner's (`AppInstallBanner.astro`, still on every page, a 90-day
  timestamp in `lit_app_banner_dismissed`). On a computer it showed a QR code
  to `/apps` (`public/images/apps-qr.svg`, from `npm run build:apps-qr`,
  kept with it), and it showed on phones too: the owner declined a "not on
  phones" rule. `/privacy` says the site no longer sets its cookie (BVJ,
  2026-12-04, Q479), and `test/desk-storage-keys.test.js` counts the
  launch's cookie in its place while Layout renders the launch's window.
