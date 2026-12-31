# Study Desk: fixes and experience (Phase 5)

The running log of the Study Desk's bugs and of what using it is like,
starting with BVJ's own use of the preview (IDs **E1** onward). It was the
section "Fixes and experience" of `STUDY-DESK.md` until 2026-11-05, moved here
whole so it can keep growing without swelling that file. The E numbers are
unchanged, so every "E9" or "E28" elsewhere still means the entry below.
Everything else it cites (phases, "Order of work", D-, N-, M- and other IDs,
"Draft 4d") is in `STUDY-DESK.md`; grep it for the ID. Like that file, this one
is too large to read whole: grep for the E number and read that entry.
To find the next number to give, grep for `^- \*\*E[0-9]+` and take the highest
plus one.


Phase 5's log ("Order of work", 5; BVJ, 2026-10-16): bugs in what is built,
and what using it feels like, starting with BVJ's own use of the preview.
Ideas and decisions stay in their sections; this is for things that are
wrong or awkward in what already exists.

**How to add an entry.** Give it the next **E** number (never renumbered or
reused; keep IDs stable like every other ID here). One line says what
happened, then only what helps: where (page, view, tab), what BVJ was doing,
what was expected, the browser if it matters. Note who reported it.
**Status** is one of: *open*; *fixed* (with the commit or PR); *moved* (it
was really a feature, with where it went); *won't fix* (with why, so it
isn't reported again). Don't delete an entry when it's settled. Where a
bug sits in code that a decision here describes, link that decision.

**Kinds.** *Bug* (does the wrong thing), *rough* (works but is awkward,
confusing or slow), *wording* (copy, labels, help), *wish* (the first
sign of a feature: log it, and move it when it's clear where it belongs).

**Open**

- **E1, bug: a possible flash on load from N8's pre-paint addition to
  Layout.astro.** Known when N8 was built and held (2026-10-12; "Still
  open"). Lived on `claude/desk-1d-hidden`, not in this tree. Status:
  **won't fix**: N8 is not in the Study Desk (BVJ, 2026-11-10; dropped from
  the apps too on 2026-11-23), and its branch is deleted before launch
  (`STUDY-DESK.md`, "2026-11-10 (N8, the hidden passage, not included)").
- **E2, bug: a hidden verse's own menu is unreachable.** Same source as
  E1. Status: **won't fix**, as E1.

**BVJ's use of the preview** (add as they come)

- **E4, rough: revisit Places.** BVJ (2026-10-16), from using the preview:
  "underwhelmed. It needs work." The first item the phase took up.
  The specifics weren't recorded; E9 holds what BVJ named. What
  exists to rework (B1, built in 1d; "Order of work", 1d, Places and
  ribbons): a Places section in My Notes and on the notebook page, listing
  this book's places, "Continue reading", ribbons (at most 6, following
  while you read from one, C25), other clients' places, then Read View's.
  "Continue reading" and Read View's places are not notebook records.
  B4's scrollbar ticks and a margin mark for ribbons were not built.
  BVJ is not taking it up yet (2026-10-16); it is here so it stays in the
  plan. **Taken up on 2026-10-22 as E9** (BVJ named the trouble: two
  features for one idea, and a Places section that lists places the reader
  never made). E9 holds the answer; the questions below stay as the
  record of what was weighed. **Closed by E9, built 2026-11-02.** Status:
  moved to E9, fixed (BVJ confirmed the result 2026-11-02; closed in the log
  2026-11-13).
  **Questions to ask when it is picked up**,
  as prompts and not findings:
  - Is the trouble **finding and seeing** places: where the list sits, how
    it is ordered, or that nothing marks a place on the page itself (the
    unbuilt ribbon mark and B4's ticks)?
  - Is it **what a ribbon does by itself**: following while you read from
    it, the 4-second move, or that creating one doesn't start it following?
  - Is it **how little it does** beyond "Continue reading"?
  - Is it **two kinds of place** (ribbons as notebook records, "Continue
    reading" and Read View's in their own storage) showing as one list?
  - Is it **making one**: "Ribbon here…" being in the verse menu and
    selection panel, the 6-ribbon limit, the naming?
  - The answer may send part of it to B4, or to sync's open question on
    whether places sync (BVJ leans against).
- **E5, rough: the Greek search commands window isn't intuitive.** BVJ
  (2026-10-16): it "mostly works but it doesn't feel intuitive." Open.
  **What's wrong** (BVJ, the same day): not the commands themselves, but
  **putting a search together**, and **understanding how the window
  interacts with the search bar**. **What to try** (BVJ): a menu-based
  builder, to see whether it is better, when the work is taken up. A
  direction to try with a mock, not a decision. What exists (2a, Greek
  search commands; CLAUDE.md, the desk's rule 17): the commands window
  (`src/scripts/greek-commands.js`) is the one place for instructions and
  examples, opened by "Search commands"; it lists `COMMANDS` and
  `EXAMPLES` from `src/lib/greek-query.mjs`, and clicking one inserts it
  into the search field. The page itself shows only the readback and, for
  an empty search, examples. **Questions for the mock**, as prompts and
  not findings:
  - **Where the builder lives.** Inside the commands window keeps the
    one-window rule and adds nothing to the search pages ("quiet
    controls"); on the search page beside the field would be easier to
    find but is the kind of control those rules weigh against.
  - **How it relates to the field.** Does the builder write the typed
    command as you choose (so you learn the notation by watching it), or
    keep its own state with the field showing only the result? Either
    way, the field and the builder should never disagree about what is
    being searched, which is the interaction that is unclear today.
  - **What the menus offer.** A word (with its lemma shown), then part
    of speech, case, tense and so on, each listing only what that word
    actually has (which also answers E6's "a noun has no verb forms"),
    and a way to add a second word for a construction.
  - **The same builder in all three places**: the tray, /search and the
    Greek tab, since `searchGreekAuto` is already one search behind them.
  **Decided and built 2026-11-02 (work session 7b).** BVJ looked at a mock
  and took every one of Claude's recommendations:
  - **Where it lives**: the top of the commands window, which already opens
    from the tray, /search and /desk's Search pane (the Greek tab no longer
    opens it, E7). The search pages gain nothing.
  - **How it relates to the field**: the field is the only record of the
    search. The builder reads it with the language's own parser on every
    change and writes it as the reader chooses (typed, so Ctrl+Z works), so
    the two cannot disagree; each card shows the notation it makes
    (`πίστις.gen`) so the reader learns it by watching. A search it can't
    show (`=` exact, plain words, one that doesn't read) is
    said so and left alone, with "Start a new search". Rejected: a locked
    field with "Edit as text" (two modes, the same unclear interaction), and a
    builder on the page beside the field (a new control on every search
    page, and a second place to keep up).
  - **What the menus offer**: a card per word (up to four), a word box that
    shows its lemma, Strong's number, gloss and count, then only the kinds of
    choice the word takes (a noun offers no tense), each choice with how many
    of the word's occurrences it leaves, and each choice narrowing the others
    (θεός, once "genitive" is chosen, offers only singular and masculine, since
    its plural and feminine forms aren't genitive).
    Several of one kind mean either (`.gen/dat`). "+ Then another word" and,
    from two words, "How close" (within 3, next to each other, anywhere in the
    verse, either order). The old list and examples sit under "Examples and all
    commands". Writing a builder search puts the page's type menu on "Greek"
    when the text isn't plainly Greek.
  - E6 (word families) is not started; a card could later gain a "related
    words" choice, and nothing is added for it.
  Rules: `src/lib/greek-builder.mjs`, `src/scripts/greek-builder.js`
  (src/scripts/desk/CLAUDE.md, rule 17).
  **BVJ looked, 2026-11-04** (a pass of the preview items, steps one at a
  time). The builder "feels more intuitive than the old commands window" and
  makes clearer how the choices interact; the steps checked out. One change:
  the window sat at the top of where the Notebook sits, not the top of the
  browser window, so the search bar was hard to see without scrolling. **Built
  (PR #463):** where there is room beside the field the window now opens at the
  window's top edge, below the field only where that would cover it (not for
  the Notebook's placement). The same pass moved a Greek search's type menu:
  "All results" keeps its name and a Latin word that is also a Greek one
  offers the Greek search (rule 15; see the 2026-11-04 note under E11).
  Status: **looked at; the change built.**
  *Build notes (moved from the desk's CLAUDE.md, 2026-11-07):* The search
  builder was mocked first and then built on Claude's recommendation (BVJ,
  2026-11-02).
  *The builder's details (moved from the desk's CLAUDE.md, rule 17,
  2026-11-10):* each card's menus list its lemma's parsings, and a choice
  also narrows the others; there is a "+ Then another word", and "How close"
  once there are two words. A search it can't show (`=` exact, four or more
  plain words, one that doesn't read, over 300 characters) says so and
  leaves the field alone, with "Start a new search". A word that is also a
  command ("perfect", "and") is written quoted, and among several words it
  is left out, since a quote can't sit inside "a/b". A choice already made
  stays listed even when the word takes none of it, so it can be taken off.
- **E6, wish: search a word family, not just one lemma.** BVJ
  (2026-10-16): `hamartia.noun/verb` finds no verbs, `hamartano.noun/verb`
  no nouns, and `hamartia.adj` no ἁμαρτωλός. Checked against the committed
  index the same day: **working as built, but not as a reader expects.**
  Each word in a query resolves to one lemma (hamartia → ἁμαρτία, hamartano
  → ἁμαρτάνω; `resolveGreekQuery`), and a part-of-speech filter only
  narrows that lemma's own forms, so `.verb` on a noun lemma can never
  match. Nothing in the search knows that ἁμαρτία, ἁμαρτάνω, ἁμάρτημα and
  ἁμαρτωλός are one family, and a Greek stem (ἁμαρτ) comes back "unknown."
  **Version 2 (BVJ, 2026-11-03):** out of every phase of version 1; see
  "Version 2: deferred and shelved". Two things to settle when it is
  taken up:
  - **Where the families come from.** Stems or prefix matching would be
    wrong often (ἁμαρτ- is clean; many roots aren't, and compounds hide
    them). A source that groups lemmas by root is better, if one of the
    sources `build:greek` already reads carries it, or another with a
    license that fits `public/greek/` (rule 14). Not yet checked.
  - **How a reader asks for it.** A family command (something like
    `hamartia.family` or a "related words" choice), versus making a
    part-of-speech filter widen to the family by itself, which would
    change what `hamartia.noun` means today. Meanwhile, a filter that
    rules out every form of the lemma could say so ("ἁμαρτία is a noun;
    it has no verb forms") instead of returning nothing; whether it does
    today wasn't checked.
- **E7, rough: is searching too much for the Notebook's Greek tab?** BVJ
  (2026-10-16), thinking aloud and not a decision: the site's search bar
  could keep doing what it does with the Greek, and focused Greek
  searching could be designed for /desk's Greek pane (D9), which happens
  either way. **The Phase 5 question is only whether to take searching out
  of the Notebook's Greek tab.** **Decided** (BVJ, 2026-11-02): **take out
  the typed search, keep the word links.** The search button and field
  leave the tab; a word's form, lemma and Strong's number still start a
  search from the details. Typed Greek searching lives in the search bar,
  /search and /desk's Search pane (3m). Built, as the entry below says
  (the removals listed there, and where the word links' results show).
  What was there before (1h, "The Greek
  tab searches too"; `desk/greek-find.js`): a search button in the tab's
  header opens a field in place, results replace the text until "Back to
  the text," and in a word's details the form, the lemma and the Strong's
  number each start a search. The field also opens the commands window.
  The choices, as prompts:
  - **Keep it as it is.**
  - **Take out the typed search, keep the word links**: a word's form,
    lemma or Strong's number still shows where else it occurs, which
    starts from what the reader is looking at and needs no typing or
    builder. Where those results show (in the tab, or on /search) is part
    of the choice.
  - **Take out both**, leaving the tab for reading the Greek, and send
    every Greek search to the search bar.
  - Either removal also touches the tour's `greek-commands` step (it
    demonstrates the commands in the tab's field), the help page's
    paragraph on searching the Greek, the tab's half of the commands
    window's open-and-close rule, and the desk's rule 15 in CLAUDE.md.
    E5's builder would then live in the search bar's commands window
    until /desk.
  **Built** (2026-11-02, for BVJ to judge on the preview): the tab's search
  button, field and commands link are gone; the form, lemma, Strong's
  number and parsing links in a word's details still search, with results
  in the tab and "Back to the text" (their place is unchanged). The tour's
  `greek-commands` step is removed (14 steps in Study View; a stored old id
  is ignored), the `greek` step and the help page's paragraph are reworded,
  and rules 15 and 17 follow.
  **BVJ looked, 2026-11-04:** all of it works as described, with three
  changes, built in PR #463: **"See results on the search page"** (was "See
  these on the search page") sits at the top of the Greek tab's results beside
  "Back to the text", not at the bottom; **the Search pane's filters are in
  /search's order** (book, then type); and **the Search pane has the same
  "See results on the search page" link**, since it shows less than the page
  does (it carries the query, book and mode). Status: **looked at; changes
  built.**
  **Carried into work session 7b, BVJ took Claude's recommendations
  (2026-11-02):** the focus move to "Back to the text", the header while
  results show and the reworded tour step stay as built unless BVJ's look on
  the preview finds a problem; the parsing link **stays** in a word's details
  (it starts from the word being read, which is the case this item kept); and
  the word links' results **stay in the tab** (the reader keeps their place,
  and "See these on the search page" is the way out; the link's words and
  place changed 2026-11-04, above). Nothing was changed for them. Status:
  fixed (BVJ, 2026-11-13: “addressed”; the built changes are above).
- **E8, rough: there is no way into /desk, and Read View retires at
  launch.** BVJ (2026-10-21): no button or link reaches /desk, and
  switching between Study View and Read View was always clunky. **Decided**
  (BVJ, 2026-10-21; decision log, "Read View retires at launch"): **Read
  View is removed when the desk launches**, with no trial period after, and
  on a computer Study View's "Read View" button becomes the way into the
  desk, whose LIT pane already scrolls the whole New Testament. Phones
  aren't a reason to keep it: BVJ expects people who read on a phone to
  install the apps, which already scroll. Open: decided, to build.
  **Before launch:**
  - **A Reading arrangement** in /desk's Layout menu: one LIT pane at the
    reading width, honoring the Display tray's verse numbers, footnote
    letters, key terms and highlights switches (`data-vn`, `data-fn`,
    `data-terms`). /desk isn't a reading surface today, so check which of
    them it honors.
  - **A way in that carries the passage** (for example
    `/desk/?place=romans-8`), which moves the active LIT pane there and
    never overwrites the reader's saved layout (`lit-desk-layout`); a first
    visit opens the Reading arrangement. A reader who wants to read must
    not land in a four-pane workspace, the first-use card and the tour
    offer.
  - **Other ways in**, to mock: the Notebook panel's foot, the notebook
    page, a header item on a computer.
  **At launch:**
  - **Redirects**: `/read/<book>` to `/<book>-1/`, with a small script
    sending `#ch-N` to `/<book>-N/` and `#<book>-N-vV` to `/<book>-N/#vV`;
    the pages leave the sitemap. Search results that link Read View
    anchors link Study View instead.
  - **Saved places**: "Continue reading" records with `view: "read"` are
    read as Study View places, not dropped; Read View's per-book places
    are carried into Places or let go (to decide).
  - **Copy**: the `/read` landing page (which offers Study View, Read View
    and the apps), the /about FAQ, `/apps` if it names Read View,
    /privacy's storage paragraph (`lit_rm_*`, `lit-read-numbers`), the
    notebook help page and the tour.
  - **Code that goes**: `read/[book].astro`, `read-mode.js` and
    `landOnHash`, `read-mode.css`, Read View's half of `chapter-tools.js`,
    ReadMenu's `mode="read"`, the Display tray's Read View verse-numbers
    setting and its fallbacks, the desk's Read View pieces (bookmarks via
    `read-marks.js`, its "My highlights", printing with notes or room to
    write there), and the whole-book print layout.
  - **Docs**: CLAUDE.md (routing, Key Conventions, print, the Study View
    and Read View rule, the desk's rules) and README.
  - **Chapter View's name goes** (E33, BVJ 2026-11-06): what is left of it
    becomes descriptive ("on its scripture page"), and the /read card's
    description, not its heading, says how it differs. The card's own
    heading and link already read "Scripture pages" and "View Scripture
    page →" behind the preview (2026-11-11): drop its `--public` spans and
    the two `.view-card__copy` rules in `read.css`.
  - **Tag the last commit with Read View** before removing it, as the way
    back.
  **Open, for BVJ:**
  - ~~**The whole-book browser tools.**~~ Ctrl+F across a book, Edge's Read
    Aloud, page translation and printing a whole book need the book on one
    page, and the LIT pane loads chapters as the reader nears them. **Let
    go** (BVJ, 2026-11-02): book-scoped search covers finding a word.
  - **The button's label.** "Study Desk" says study; the button now also
    serves the reader who wants to read straight through. **Decided (BVJ,
    2026-11-04): keep "Study Desk."** Read View is going, the card and the
    picker link use the same name, and the Reading layout is the way to a
    plain page of text.
  **8a built 2026-11-02 (work session 8a).** BVJ's answers: build "Reading"
  and see how it feels (the menu's word is a try, not a decision); the
  recommended `?place=` rules; the whole-book question below (let go).
  - *Reading* is the first row of the Layout window: one LIT pane (the
    active one, else the first, else a new one at the shared place), the
    other panes closed. It is the same shape as "One pane", told apart by
    the pane's kind (`arrangementOf`): One pane over My Notes is still One
    pane. Nothing new was needed to honor the Display tray: `.desk-lit__text`
    already sits at the reading width, centered, in Study View's own markup,
    so verse numbers, footnote letters, key terms and highlights reach it.
  - *`/desk/?place=romans-8`* (also `romans-8:16`, `romans-8-v16`): the
    layout the page would have opened (last, "My default", or for a first
    visit the original LIT beside My Notes) stays, and only the active LIT
    pane and the shared place move (`arrivalLayout`, `parsePlaceParam`).
    **BVJ, 2026-11-02: a link never forces an arrangement**, so E8's "a
    first visit opens the Reading arrangement" is dropped; Reading is a
    Layout choice only. The move is saved as any move on the desk is, and
    the parameter is stripped from the address.
    A value that names no passage is ignored. /desk has no Notebook panel,
    so the tour offer and first-use card never show there.
  - *The way in that carries the passage* is the header's "Study Desk"
    link (BVJ added it, 2026-10-29, and hid the "Switch to Read View" pill
    while the preview is on): on a chapter page it now points at
    `/desk/?place=<book>-<chapter>` (`deskPlace` through Layout to
    SiteHeader). The Notebook panel's foot and the notebook page were
    **not** given links of their own: the header link is on every page and a
    second one would only add a control.
  - *Decided (BVJ, 2026-11-02): the whole-book choice is let go.* Not built. BVJ asked whether
    Ctrl+F across a book is needed when book-scoped search (the bar, /search
    and the Search pane) finds a word anywhere in a book. Search covers
    finding, with stem matching. What it does not cover is a browser tool
    working on the page as read: Edge's Read Aloud past the loaded
    chapters, printing a whole book (the Print menu prints one chapter at a
    time), and Ctrl+F's in-context highlighting. These go with Read View;
    8c says so in the help copy.
  - *BVJ looked, 2026-11-04.* `?place=` and the Layout row behaved as
    described, with two changes. **Reading is told apart from One pane by what
    it takes off the text**: choosing it also turns off verse numbers, footnote
    letters, key terms, and highlights (the undo bar names them and Undo puts
    them back); choosing another layout (or Reset) turns back on only the ones
    Reading turned off.
    And **every reading line is 10% down** (the LIT pane's was 25%, and
    `keepReadingPlace`'s 30%), so a `?place=` verse lands near the top. Left
    at their own lines on purpose: Read View's chapter line and focus line,
    which Read View's retirement (8c) removes, and the Greek pane's "Go to
    verse" tolerance. Status: **8a looked at; both changes built.**
  **8b built 2026-11-02 (work session 8b).** BVJ's answers: swap the /read
  card in place (option A), the picker link too, and the card's wording
  chosen by an Opus subagent; the "Available now" badge moves to the desk
  card.
  - *Behind the preview* (`html[data-desk="on"]`; everyone else keeps Read
    View unchanged): the /read "Ways to read the LIT" grid shows a **Study
    Desk** card in the Read View card's slot (both are in the page and
    `read.css` shows one, so nothing shifts), "On a computer: the whole New
    Testament in one scroll, with your notes and the Greek alongside when
    you want them." with "Try the Study Desk →" to `/desk/?place=matthew-5`;
    the "Available now" badge leaves the apps card for it. The chapter
    picker's footer link reads "Open Matthew in the Study Desk →" and goes
    to `/desk/?place=matthew-1` (ReadMenu.astro reads `data-desk` when it
    builds the footer). Study View's own "Read View" button was already gone
    (8a: the header's Study Desk link, carrying the chapter, replaced it).
    The picker on Read View itself still offers Study View.
  - *BVJ, 2026-11-04:* the desk card drops "On a computer:" (`data-desk="on"`
    is stamped only on a computer, so a phone or tablet never shows it), and
    the Chapter View card's "Made for close reading and study" became "Nothing
    to set up, and it works on any device," since the desk now owns study. The
    name stays "Chapter View" for now (an Opus agent advised keeping it:
    "Classic" reads as "the old one" while Read View is being retired, and the
    name was changed two days ago). **Decided (BVJ, 2026-11-04): keep "Chapter
    View"** ("Classic View" was floated and let go). The same pass made the
    hamburger menu a side tray on a computer (below).
  - *Dormant prep, not switched on:* `src/lib/read-view-retirement.mjs`
    holds the rules named under "At launch": `readViewRedirects()` (the
    Astro redirect entries, `/read/<book>` to `/<book>-1/`),
    `studyAddress(pathname, hash)` (`#ch-N` to `/<book>-N/`,
    `#<book>-N-vV` to `/<book>-N/#vV`, a block id keeps its id, an unknown
    chapter falls back to the book's start), `studyRecord` and
    `studyContinueHref` (a `view: "read"` "Continue reading" record is read
    as a Study View place; Read View's `lit_rm_*` per-book places are let go,
    E9). `src/scripts/read-view-redirect.js` is the page script that applies
    `studyAddress`. Astro's static redirect page is a meta refresh and drops
    the `#fragment`, so at 8c `/read/[book].astro` becomes a noindex page
    that loads that script and carries the meta refresh as the no-script
    fallback. `test/read-view-retirement.test.js` covers all of it, plus a
    test that fails if anything imports these files, so they cannot go live
    by accident; **8c wires them in and deletes that test.** Search
    results' Read View anchors (`search-core.js`) are 8c's too.
  - *Also from BVJ's look, 2026-11-04, built in PR #464:* **the hamburger
    menu is a right-hand side tray on a computer** (mouse and fine pointer,
    including /desk and a narrowed window), 380px at most, over a dimmed
    page, instead of the full-screen overlay; a touch device keeps the full
    screen. The Study Desk card and the header link stay computer-only, also
    after the preview flag is removed (a phone or tablet is sent to the apps),
    which is a requirement for 8c's flip.
  Status: **8b looked at 2026-11-04 and merged (#464); 8c at launch.**
- **E9, rough: Bookmarks and Ribbons are confusing and redundant, and
  Places adds a third layer.** BVJ (2026-10-22), from using the preview.
  **Decided** (BVJ, 2026-10-22; decision log, "Bookmarks and ribbons become
  one"); open to build. It takes up E4. **What exists**: a *bookmark* (B2,
  built in 1c; a `bookmark` record, a verse and an optional label, drawn as
  a red bookmark glyph in the notes' margin) and a *ribbon* (B1, built in
  1d; a `place` record with `ribbon: true`: named, at most 6, moves while
  the reader reads from it, C25), plus a **Places** section in My Notes and
  on the notebook page that lists this book's places, "Continue reading",
  the ribbons, other clients' places and Read View's per-book places. The
  reader meets three words for one idea, and a list that opens with
  entries nobody made.
  **The decision, in BVJ's words, tidied:**
  - **One feature, called Bookmarks**, with **the functionality of
    Ribbons**. The red bookmark glyph, already the mark on the page, is the
    one visual cue, and it is never called a "ribbon". The word "ribbon" is retired from everything a
    reader sees (the verse menu's "Ribbon here…", the Places list, the
    tour's "A ribbon for a reading" step, the help page, the commands).
  - **No Places section, and no default locations.** The notebook's list
    (My Notes, the notebook page) holds **"Continue reading"** first, the
    one place that is always there, and **it gets no red bookmark glyph**
    (it is where the reader stopped, not something they marked), and then
    **only the bookmarks the reader has added**, appearing as they are
    added. Nothing else is listed to begin with: not the book's other
    places, not other clients' places, and not Read View's per-book places
    (which answers E8's open "carried into Places or let go": let go,
    since Read View goes at launch and the reader never made them).
  **What building it involves**, as prompts for the mock and not yet
  findings:
  - **Making one.** The verse menu and selection panel keep one action,
    "Bookmark", where today there are "Bookmark" and "Ribbon here…". It
    can be named at once or later. The 6-ribbon limit and the 40-character
    names stay unless BVJ says otherwise; bookmark labels are optional and
    not unique today while ribbon names are unique ignoring case, so one
    rule has to be chosen.
  - **Following.** The ribbon's behavior (C25: following its link makes it
    follow the reader through the book, moved at most every 4 seconds)
    becomes a bookmark's. **Claude's recommendation, confirmed by BVJ on 2026-11-02**:
    a bookmark stays on its verse unless the reader turns on "Move as I
    read" for it, so that someone who marks John 3:16 to find it again
    isn't surprised, while a "Thursday group" bookmark does what a ribbon
    did. Read as "the functionality of Ribbons" with no switch, every
    bookmark would move once opened, and a plain mark-this-verse bookmark
    would no longer exist.
  - **The mark on the page.** The margin mark B1 never got is the same
    red bookmark glyph; B4's scrollbar ticks (Read View, retiring) are moot.
  - **The record.** One kind where there are two: `bookmark` gains the
    ribbon's name and following flag, and `place` with `ribbon: true`
    retires (`STUDY-DESK-FORMAT.md`, kinds 4 and 5). Preview notebooks that
    hold ribbons are converted on open, and the export file's places
    section, the merge rules and `merge-vectors.json` change with it.
  - **Copy and code.** `desk-places.mjs`, `desk/places.js`,
    `ribbon-follow.js` and `ribbon-form.js` become bookmark code; the
    `lit-desk-ribbon` session key is renamed; the tour, the help page, the
    commands, /privacy's paragraph and CLAUDE.md (the desk's rules 7 and
    13) change.
  **For BDR's Claude: please notice.** This changes what syncs. The apps
  are building "full bookmarks and named ribbons" (R4, in the first synced
  release); that would now be one feature, bookmarks, and ribbons need not
  be built as a separate kind. A reading place doesn't sync in version 1
  (kind 5; BVJ, 2026-10-29); if one does in version 2, "Continue reading"
  is the only place, one per book, and no named place exists. The website will
  update the format draft and the merge vectors when it builds this and
  will say so here. ~~Raise any objection here before the apps build ribbons.~~
  **Accepted by BDR, 2026-10-23**: the apps build one kind, Bookmarks.
  **Built 2026-11-02 (work session 3), with BVJ's answer to the one open
  question: a bookmark stays put unless "Move as I read" is on.** The record
  is `bookmark` with `label` and `follow`; a ribbon reads as one. What was
  built, the judgment calls, and the note to BDR's Claude are in the
  2026-11-02 entry under "Decisions". **BVJ looked, 2026-11-04:** "Bookmarks" is
  fine, and a plain bookmark stays put while a moving one follows. Changes, built
  the same day: the verse menu's "Edit bookmark…" sits right after "Remove
  bookmark"; pressing "Bookmark" opens that form at once; a row shows the name
  under the reference and a line "Bookmark · Stays put" / "Moves" /
  "Following" (the first wording, "Moves as I read" and "Following me now,"
  wrapped to a second line in the Notebook's narrow list, so each is one short
  word with the longer sentence as hover text; BVJ proposed "Smart," "Static" and "Following"; an Opus
  agent advised against the first two, as an AI-sounding gimmick and developer
  vocabulary, so the plain words stand unless BVJ prefers his); and the margin
  mark of a moving bookmark jumps 5 seconds after the reading pauses instead of
  sliding as the reader scrolls. The form's hint gained "Off, it stays put on
  its verse." Also built 2026-11-04: **opening a bookmark that stays put stops
  the one that was moving**, and a **"Stop following"** link (the row of the
  bookmark being followed) and button (the verse menu) end it by hand, leaving
  the bookmark on its verse with the switch still on. **Decided the same day
  (BVJ, after two Opus design passes): a follow pauses instead of ending.**
  Jumping (a far chapter, another book, a page outside the book) pauses it where
  you left off, with a bar and a row link "Move it here"; reading on (the next
  chapter) carries it; a pause ends after 12 hours. A bookmark being followed only
  *rests* at its verse (an outline in the margin, no Remove in the verse menu,
  "Leave it here" instead) and belongs to it only when the follow ends. A verse
  holds one bookmark that stays put and one that moves, the second made with
  "Move as I read" fixed at the kind the verse lacks. **Moves are red, stays put
  are gold.** An Opus audit of "when
  should it stop" followed (2026-11-04); fixed: every way the flag drops redraws
  the rows, turning the switch off stops it at once, a reload or Back no longer
  writes verse 1, a link opened in place on /desk starts no follow, and a
  bookmark found in search follows or stops like its row. **Accepted (BVJ):**
  /desk, /notebook and /search pause the flag instead of clearing it; a move overtakes Undo of an
  earlier edit after the reader reads on; the last move before a tab closes can
  be lost. **Settled (BVJ, 2026-11-06): both stay as built.** Other rows
  (notes, highlights, pins, Continue reading) that go to another chapter
  don't stop a follow: they are jumps like any other, so a far one pauses it
  and the next chapter carries it. And the verse a followed bookmark rests on
  doesn't count as bookmarked in its verse menu: "Bookmark" is still offered,
  with the resting line, "Leave it here" and Edit below it. **Checked in the browser the same day (2026-11-04):** the pause
  bar on a far jump (Luke 1 to Luke 5), "Move it here" (the bookmark goes to the
  new place, follows from there, and the next far jump pauses it again), a gold
  mark in dark mode, the Bookmark flyout in the selection panel (as in the verse
  menu), and a gold mark with a resting outline on one verse (stacked, both
  visible). **That check found a bug, fixed in #470:** a far jump that lands on a
  verse (a link to `/luke-1/#v1`) reports twice before the follower's first
  check, and the second counted the first as reading, so the bookmark moved
  instead of pausing. The place a page "last heard" is now set only when a
  report is accepted (`bookmark-follow.js`, with a test). Merged: #465 (the
  /desk panes box no longer shows an extra scrollbar with a Sheet pane open) and
  #467 (all of the above). Status: **looked at; changes built** (the apps need nothing but to carry `follow`).
- **E10: the `bookmark` note marker clashes with Bookmarks, so rename it
  or retire it. Decided by BDR, 2026-10-23: renamed `ribbon`.** BVJ (2026-10-22): leave it
  for now, and **strongly recommend** one of the two. One of the seven
  note markers (`note`, `emphasis`, `question`, `heart`, `bookmark`,
  `lightbulb`, `flame`) is named `bookmark` and drawn with a bookmark
  glyph, and with E9 that word and picture now belong to the feature, so a
  reader choosing a marker for a note could think it creates a bookmark.
  Not changed: the marker is in both apps and in the shared format
  (`STUDY-DESK-FORMAT.md`, kind 1's `marker`), so either way is a format
  change for BDR's Claude to agree. Precedent for both: iOS already reads
  an old `star` as `emphasis`, so the apps can read an old value and write
  a new one.
  - **Rename it `ribbon`** (BVJ's first suggestion, and BVJ's answer on
    2026-10-22 once the picture was raised). Keeps seven markers and every
    existing note's marker, and **the picture stays the same**: the
    marker's color already differs from the red bookmark glyph, and
    "ribbon" describes what the marker looks like. The red glyph is never
    called a "ribbon" (BVJ, 2026-10-22), so the word belongs to the marker
    alone. Cost: both apps read an old `bookmark` marker as `ribbon` and
    write the new name.
  - **Retire it** (BVJ's other option, 2026-10-22). Six markers remain,
    and nothing shaped like a bookmark is left on a note. Cost: notes
    already marked `bookmark` need somewhere to go, most simply the plain
    `note` marker (the way `star` becomes `emphasis`), which loses a
    reader's choice of picture on those notes, and both apps must stop
    offering it.
  **Claude's recommendation, for BVJ and BDR to decide: rename it.** It
  was to retire it, on the worry that a ribbon-shaped marker would look
  like the bookmark glyph; BVJ's point that the color differs, and that
  the name fits the picture, settles that, and renaming keeps every
  existing note's choice. **BDR, 2026-10-23: rename it.** The format's
  marker list now says `ribbon` (`STUDY-DESK-FORMAT.md`, kind 2); each app
  reads an old `bookmark` as `ribbon` and writes `ribbon` (iOS NB12,
  Android NB12, both small). **The website followed on 2026-10-27, ahead
  of E9** (PR #385): its marker picker says "Ribbon", and it reads an old
  `bookmark` as `ribbon` and writes `ribbon` (see the 2026-10-27 entry
  under "Decisions").
- **E11, wish: a Greek search should let the reader turn their notes on or
  off in its results.** (Since E283, 2026-12-08: notes are listed with the
  Greek chosen too, and the checkbox is “Notebook results,” beside English |
  Greek.) BVJ (2026-10-28), right after BA40's call (FA1-s,
  #399), which made a Greek search under all types list the reader's
  matching notes ahead of the Greek, in the search tray and on /search's
  first page. Today the only way to leave them out is to pick the "Greek"
  type, which also changes how Latin letters are read (as a
  transliteration or a gloss), so it isn't a real off switch. Open: where
  the switch lives (the Greek group's foot beside "Search commands", the
  "Your notebook" group's own title, or /search's filters), whether it
  is remembered (a new storage key goes in /privacy's paragraph), and
  whether it should also govern notes on English searches. **Built**
  (2026-11-02, on Claude's recommendations, for BVJ to judge on the
  preview): a "My notes" checkbox, on by default, in the tray's Greek group
  foot and beside "Search commands" on /search; shown only with the desk on
  and the type "All types"; remembered in `lit-desk-greek-notes` (named in
  /privacy; the LSC site stores none of the desk's keys, so needs no sentence); English
  searches are not governed by it. (Corrected 2026-11-04: /desk's Search pane
  has the same switch and lists notes for a Greek search when it is on, PR
  #463.) The tray shows it only when a Greek group renders.
  Status: looked at 2026-11-04 (below).
  **Placement settled 2026-11-02 (work session 7b, on Claude's
  recommendations):** on /search the link and "My notes" are one box, inline in
  the field's row where there is room and, under 960px, on a line under the
  field with the link at the left and the checkbox at the right, so a narrow
  window no longer squeezes the field (at 768px it was 177px wide); the tray
  re-searches when the box changes, as before; and the tray's switch is now
  **one line under the status for every Greek search under "All types"**, so a
  Greek search with no Greek hits still has it (it had lived in the Greek
  group's foot, which such a search doesn't draw). **The LSC site's
  `/privacy` needs no sentence for it** (BVJ looks after that page; an Opus
  agent reviewed LSC's issue #120 on 2026-11-04: LSC has no Study Desk and
  sets only `lsc_apps_launch_v1`, `lsc_pv` and `lsc-theme`, and its Scope
  section sends readers to litbible's policy for this site's storage). This
  site's sentence, in the storage paragraph: "`lit-desk-greek-notes` (whether Greek
  searches list your notes, once you turn that off)"). **A second one, from
  PR #464 (2026-11-04):** the sentence for `lit-desk-reading-off` ("which
  display settings the Reading layout turned off, so choosing another layout
  can turn them back on"), in the same list on this site's /privacy, just
  before `lit-desk-layout`. Nothing else in
  /privacy changed; the builder keeps nothing.
  **BVJ looked, 2026-11-04, and found three things, all built in PR #463.**
  (1) The "My notes" checkbox didn't show in /desk's Search pane, which had no
  switch; it now has the same one on its link row, beside "See results on the
  search page", for a Greek search under all types. (2) The capital O's in the
  pane's headings looked odd at that size: the other panes' headings are Inter,
  so the Search pane's match them (one style, in the same case, across pane
  kinds). (3) The look raised two things not in E11: **Greek terms in topics**
  (a topic "pistis" made a plain search show results as if it were a Greek one,
  which would confuse), so **BVJ decided to remove transliterated Greek from
  topics corpus-wide** (about 80 tags from 53 chapters and 3 intros;
  TOPICS.md rule 5 rewritten and CLAUDE.md follows); and **the type menu's
  "All except Greek"** was awkward, so an Opus agent was asked for options (a
  relabel, a line offering the Greek search, or a separate English | Greek
  switch) and BVJ took **B, the offer**: "All results" keeps its name, the
  Greek type stays set apart in the menu, and **a single Latin word that is
  also a glossary term's Greek lemma ("pistis") gets one line under the
  status**, "“pistis” is also a Greek word
  (πίστις). Search the Greek," whose link sets the type to Greek (a build step
  writes `public/search/greek-offers.json`, 125 lemma keys; rule 15). The
  offer lists no Greek itself, so a query still never gets English and Greek
  together. Status: **looked at; changes built.**
- **E12, wish: a trash the reader can restore from.** BVJ (2026-10-28),
  with BA39's call (FA1-t, #400). The help page used to say a deleted item
  waits in the trash for 30 days, which suggested it could be brought back;
  on the website only Undo can, until the page is left, and nothing lists
  the trash. The apps' next version lets the reader restore from it, so
  the website should too, and then the help page can say so again. The
  records already allow it: a trash record holds the whole item for 30 days
  (`restoreFromTrash` in `desk-records.mjs`; M7, “A trash with undo”).
  Open: where the list lives (the notebook page, beside “Empty the trash
  now,” is the likely place), and whether restoring is an undoable change
  like any other. **Decided and built 2026-11-02 (work session 11), on
  Claude's recommendations, which BVJ accepted whole:**
  - **Where**: a **Trash** section on the notebook page, above Delete
    everything (a jump link, `#trash`; hidden in print). “Empty the trash
    now” stays under Delete everything, the opposite act. Not in the
    Notebook panel (too narrow for the words) or /desk (not needed for
    version 1).
  - **A row** is the ordinary record row with “Deleted Nov 2, 2026, 21 days
    left” and **Restore** as its only button, latest deletion first; a
    tombstone isn't listed; labels and sheets are listed too. **Restore all**
    sits above the rows; it needs no confirmation, being undoable.
  - **Restoring is an ordinary undoable change**: Ctrl+Z, the undo bar
    (“Note on Romans 8:3 restored.”), redo. Undoing puts the same trash record
    back with a fresh `deletedAt`, as the format already says for any undo
    (rule 10); `makeEntry` no longer allots a second trash record for a
    record a change brought back from the trash, which would have left two
    for one deletion.
  - **A restore writes what the format already says** (the record under its
    own id, `modified` and `client` restamped, the trash record removed; one
    this code can't edit comes back exactly as it was), **so the format, the
    merge and `merge-vectors.json` are unchanged** and the apps need nothing:
    the restored record outranks the deletion by rule b, and the vectors for
    an edit later than a deletion already cover it. For BDR to confirm that
    the apps' restore does the same (same id, trash record removed, no
    tombstone left behind).
  - **What a restore leaves alone**: a label id on a note that names no label
    stays and isn't drawn; restoring a label brings the label back, not its
    use on items (deleting it stripped those, in a step of its own).
    **Refused, and left in the trash, with a sentence**: a bookmark onto a
    verse that already has one of its kind (BA16; since 2026-11-04 a verse
    takes one that stays put and one that moves, so the other kind is
    restored), and a label whose name is already
    kept (names are unique). **A bookmark that moved as the reader reads comes
    back plain when six already move** (and the sentence says so). A mark
    whose words moved since gets the usual change notice (N3), nothing special.
  - **The help page** says so again: Undo puts it back right away; after
    that, Restore in the Trash on the notebook page, for 30 days.
  Code: `trashItems`, `daysLeft`, `planRestore` and `planRestoreAll` in
  `desk-notebook.mjs` (pure, tested), `desk/trash-list.js`, a `trash` option
  on `recordRow`. **BVJ looked at it on the preview (2026-11-04) and said it
  all looks good**: the Trash section, Restore and Restore all, the undo bar
  and redo. The look turned up one change, made the same day: with a verse
  now holding a bookmark that stays put and one that moves (E9), a restore is
  refused only when the verse already holds one of the bookmark's own kind.
  Status: done.
- **E13, bug: the logo and word mark's home link reaches across the
  header's empty space to the page title.** BVJ (2026-10-30), from using
  the preview. The link should cover only the emblem and the "LIT Bible"
  word mark, not the gap between them and the page title (clicking the
  gap goes home, which nobody means). Likely cause, not yet checked: the
  brand anchor (`.site-header__brand`, `SiteHeader.astro`) is a flex item
  that grows to fill the row on the desk's pages. Expected: the hit area
  is the glyph and word mark only, on every page, with the focus ring
  hugging the same box. **Fixed 2026-11-02 (#430):** the brand anchor is a
  grid item in the header's first column, and grid items stretch by default;
  `justify-self: start` sizes the link to its content, with `max-width:
  100%` so a long title still stops it at the column's edge. Status: done.
- **E14, wish: a quick way to add a pane on /desk.** BVJ (2026-10-30). One
  control adds the next pane: with one column open it adds a second, and
  so on. With four panes open (the most /desk holds, D9) it is disabled,
  not hidden, so the limit reads as a limit. Open: what the new pane
  shows (an empty pane that asks what to open, as the layout control does
  today, is the likely answer), and whether it also lives beside the
  Layout choices. **Decided and built 2026-11-02 (work session 6), in E15's
  menu.** BVJ chose **Add pane** to open a flyout to the right with **Add
  column** and **Add row**, and, once one is chosen, the kinds of pane
  replacing those two in the same flyout (a "‹ Add column" row goes back).
  Claude had expected an empty pane that asks what to open, "as the layout
  control does today"; it does not (the Layout choices fill a new slot with the
  first kind not yet open), and the flyout makes the question unnecessary. A
  column is a full-height pane at the page's right edge, a row a full-width pane
  along the bottom (`addPane`, `desk-layout.mjs`); the existing panes keep their
  proportions. With four panes open the item is disabled with "Four is the
  most", and a direction the window can't hold is disabled with "Needs a
  wider/taller window". Add pane is not repeated beside the Layout choices.
  Status: done.
  *Build notes (moved from the desk's CLAUDE.md, 2026-11-07):* Decided
  together with E15: BVJ picked "everything in the title, and Aa moves in
  too" from a mock (2026-11-02).
- **E15, wish: the page title becomes a menu.** BVJ (2026-10-30), thinking
  aloud and not a decision. On /desk the page title would open a drop-down
  that gathers the page-level actions now spread along the bar: **Layout**,
  **Display options**, **Add new pane** (E14), the **Print chapter**
  dialog (E16), and "anything else we decide should be added." Open:
  what else belongs (Settings, the tour, the help page are candidates;
  nothing is chosen), whether the Layout and Print buttons on the bar
  stay as well or give way to the menu, whether the title on `/notebook`
  and `/sheets` becomes a menu too or only `/desk` does, and how it
  announces itself as a button (a caret, as the Layout and Print buttons
  have, and `aria-haspopup`/`aria-expanded`). Needs a mock before it is
  built ("quiet controls"). **Decided and built 2026-11-02 (work session 6).**
  Claude mocked three options (everything in the title; the menu added with
  the bar unchanged; Layout kept on the bar with a "+ Pane" button) and BVJ
  chose the first, **with Aa moved into the menu too**. The title is now
  `Study Desk ▾` (caret, `aria-haspopup="menu"`, `aria-expanded`); its menu
  holds **Add pane** (E14), **Layout…**, **Print…** (the shared Print menu,
  E16), **Display options** (the header's own Aa button moved in whole; the tray
  hangs from the title), then **My notebook page**, **Take the tour** and **Help
  for the Study Desk** (the three links open in a new tab, since they leave the
  desk). BVJ (2026-11-02) asked for a Settings item holding only what applies
  to /desk; Claude found nothing left to put in one (the margin switches mean
  nothing here, highlights are in Display options, the start layout in Layout),
  and BVJ answered that no "Hide my marks" button is needed and the notebook
  items belong in the menu itself; a "Where my notebook is kept" link was
  tried and dropped, since it only went to a section of the notebook page. Layout and Print left
  the bar, which now holds only the menu button; their windows are the same,
  hung under the title. Only `/desk` has the menu; `/notebook` and `/sheets`
  are unchanged. **For BVJ to check:** the tour link goes to John 3 (the tour
  runs on a chapter page, not on /desk), so it opens in a new tab. Status: done.
  *Build notes (moved from the desk's CLAUDE.md, 2026-11-07):* The title
  menu was mocked first; BVJ picked "everything in the title, and Aa moves
  in too" (2026-11-02).
- **E16, rough: printing a chapter needs its own chapter choice, and the
  Notebook lacks the plain-chapter print.** BVJ (2026-10-30), two parts.
  (1) The Print menu on /desk (`desk-page.js`, "the Print menu") prints
  "the leading LIT pane's chapter, else the shared place," so with no LIT
  pane open it has nothing to print. It should carry a **chapter picker**
  (book and chapter) so it is fully usable with no LIT pane open; the
  open pane's chapter stays the default when there is one. (2) /desk
  offers three choices ("The chapter," "With my notes," "With room to
  write"), but the **Notebook offers only the ones with notes**. The
  chapter without notes or room to write should be there too. The menu
  and the picker should be one piece of code that /desk and the Notebook
  both use, so they can't drift again; E15 would open it from the title
  menu. Open: the picker's shape (two selects, or a reference field that
  reads "John 3" the way the search box does) and where the Notebook's
  copy of the menu sits. **Decided and built 2026-11-02 (work
  session 5).** BVJ approved Claude's recommendation on all three open
  points ("Go ahead"). (1) The picker is the **reference field the panes
  use**, with its Previous and Next arrows, not two selects. (2) It starts at
  the leading LIT pane's chapter (else the shared place; in the Notebook,
  the page's own) each time the menu opens, changes only what is printed,
  and with no chapter (or a draft) leaves the choices off with a line
  saying why. (3) The Notebook's two print buttons became one **"Print…"**
  button in the Settings tab that opens the same menu in place, with all
  three choices; this page's own chapter prints in place, another chapter
  opens a new tab, as /desk's does. In Read View the menu has no picker and
  prints the book on the page (the plain choice says "The book"). One
  module, `desk/print-menu.js`, with its rule in `printMenuState`. Not
  tried: a real print of the new tab's output on paper (the print paths
  themselves are unchanged). The Notebook can't tell a draft chapter, since
  only /desk carries the draft list, so a draft picked there opens a tab
  that prints nothing. Status: done.

- **E17, rough: the My Notes pane and the Things I've Kept pane overlap
  too much to be two panes.** BVJ (2026-10-30). Some small differences
  show, but their use is largely the same. They should be consolidated
  into one. **Frontrunner name: "My Notebook"** (BVJ, 2026-10-30), not
  yet decided. Open: which pane's behavior survives, what
  happens to the layouts and saved panes that name either one, and what
  the Notebook's tabs and the tour and help copy say afterward. Needs a
  look at what each pane holds that the other doesn't before it is built.
  **Decided and built 2026-11-02 (work session 4).** BVJ named the one pane
  **"My Notes"** (the Notebook's tab and the pane kind keep their name; not
  "My Notebook," which would collide with "the Notebook" panel and the verse
  menu's "My Notebook" row). My Notes was the base, since it follows the LIT
  pane, shows Continue reading and the change flags, and opens notes in full;
  it took from What I've kept the search ("Search my notebook"), "Show" by
  kind, the count in words, headings by chapter (once the list spans more
  than one), and the "Labels…" button with label chips. That design was
  Claude's recommendation; BVJ confirmed the name first and then the
  design ("Looks good," 2026-11-02, on PR #435). The pane kind `kept`
  is retired: a saved layout that names it reads back as `mine`
  (`RETIRED_KINDS`), "My default" included; a layout that held both keeps
  two My Notes panes. `kept-list.js` stays for /notebook. E19 needed no
  rework (the /desk My Notes pane had no "+ Note" button). A label record is
  no longer listed in My Notes (`listable`). Status: done.
- **E18, wording: pin and unpin on footnotes should be a glyph, not
  words.** BVJ (2026-10-30). Pin becomes a thumbtack; unpin becomes the
  same thumbtack with a diagonal line through it. Each keeps an
  accessible name ("Pin footnote 3," "Unpin footnote 3"), `aria-pressed`
  or the label saying which it is, and a tooltip. Applies to the pin
  buttons in `pins.js` and wherever Study View's Footnotes list shows
  them. **Built 2026-11-02 (#431):** a stroke-only thumbtack to pin and the
  same thumbtack struck through to unpin, in the text's own color so it
  follows the theme and forced colors, named "Pin footnote 3" and "Unpin
  footnote 3" with a tooltip (`pins.js`). The thumbtack now means pinning a
  footnote and nothing else on the desk. Status: done.
- **E19, wording: "Add a note" becomes "+ Note."** BVJ (2026-10-30). On
  the buttons by footnotes (`footnote-notes.js`), in the My Notes pane
  and in the This verse pane. The accessible name stays long ("Add a note
  on footnote 3"), as it is today. The verse menu's and selection panel's
  "Add a note" rows are not named, so they stay unless BVJ says
  otherwise. **Built 2026-11-02 (#431) as "+ Note"** (with the space) on the
  footnote buttons (`footnote-notes.js`) and in This verse (`tab-verse.js`),
  each keeping its long accessible name. The My Notes pane has no such
  button (see E17). Status: done.
- **E20, wish: rename Study View, and put the Study Desk in Ways to Read.**
  BVJ (2026-10-30). On /read, the three cards in the Ways to Read section
  change: the **Read View** card is replaced by the **Study Desk**. And
  **"Study View" is renamed sitewide**, to something not yet chosen
  ("Chapter pages" is a candidate). Open: the name; that this follows E8,
  where Read View retires at launch and its button becomes the way into
  the desk; and the reach of a rename: reader-facing copy, the tour,
  help, the apps' mentions, release notes already written, and the
  "Study View"/"Read View" paragraph in CLAUDE.md. Nothing is renamed
  until BVJ picks the name. **The card part is built behind the preview**
  (work session 8b, 2026-11-02; see E8): with the preview on, the Study Desk
  card takes the Read View card's slot, and it goes to everyone at 8c. The
  rename of "Study View" is still open. BVJ (2026-11-02) floated "Chapter
  View" and "Page View" and asked an Opus subagent to weigh in. **Its
  recommendation, not a decision: "Chapter View."** Keeping "Study View"
  would leave "Study View" and "Study Desk" as the site's two web
  surfaces once Read View is gone; "Page View" is vague and collides with
  "page views" the metric; "Chapter pages" is a plural noun that reads
  badly on a card or button; "Study page" and "Chapter Study" bring the
  collision back. "Chapter View" names the unit, is a one-word swap
  ("Try Chapter View →"), and fits the apps' vocabulary. Cost: about 20
  reader-facing strings in about 14 files (`read.astro`, `ReadMenu.astro`,
  `read/[book].astro`, `Layout.astro`, `SiteHeader.astro`,
  `SblgntNotice.astro`, `notebook/help.astro`, `desk.astro`,
  `searchbar.js`, `search.js`, `read-mode.js`, `desk-first-use.mjs`,
  `desk-bookmarks.mjs` labels only, `desk/lit-pane.js`,
  `desk/desk-panes.js`, `desk/tour.js`), about 10 test files, and the
  CLAUDE docs. **Decided and built (BVJ, 2026-11-02): "Study View" is now
  "Chapter View."** The apps have only the one view, so nothing there
  changes. Every reader-facing string, code comment, test and CLAUDE doc
  in `src/`, `test/`, the root `CLAUDE.md` and `BDR-ONBOARDING.md` was
  swapped in PR #440 (identifiers such as `view: "study"`,
  `scriptureControls: "study"` and `trackStudyView` are storage and code
  names and stay). This file, FIXLIST.md and the audits are records and
  still say "Study View." Status: done (the rename); the Study Desk card
  part ships to everyone at 8c. **At 8c the card and the chapter picker's
  Study Desk link still show only on a computer** (BVJ, 2026-11-04): they are
  hidden on a phone or tablet today only because `data-desk="on"` is stamped
  under the app-platform test (Layout.astro's pre-paint script,
  `src/lib/app-platform.mjs`). When the preview flag goes, keep that test in
  the stamp, or give the card and the link their own device guard, so a
  phone never sees a link to a page it can't use.
- **E21, wording: the panes' "Stay here" buttons become a lock glyph.**
  BVJ (2026-10-30). The thumbtack with "Stay here" becomes a lock when a
  pane stays and an unlocked lock when it follows, with no words
  (`desk-page.js`, the pane header). It keeps an accessible name and
  tooltip ("Stay here," "Follow the LIT pane"), and `aria-pressed`.
  This also frees the thumbtack to mean pinning a footnote only (E18).
  **Built 2026-11-02 (#431):** a lock when a pane stays, an unlocked lock
  when it follows, no words, with the name and tooltip kept and
  `aria-pressed`; the thumbtack is free for pinning a footnote (E18).
  Status: done.

- **E22, bug: the My Notes pane doesn't follow the LIT pane.** BVJ
  (2026-10-30), from using the preview on /desk. By design it should:
  the pane lists notes on the verse at the LIT pane's reading line and
  scrolls to match ("Order of work", 3; the pane's lead title says "My
  Notes, This verse, Greek, and Footnotes follow this pane"), unless its
  lock is on. Not yet reproduced: check whether its own "Stay here" is on,
  whether it follows a scroll but not a picker move (or the reverse), and
  whether it happens only with the LIT pane scrolled by the reader. Fold
  the fix into E17, since the consolidated pane must follow. **Reproduced
  and fixed 2026-11-02.** Tried on /desk with 23 notes in Matthew 1 to 7:
  the pane followed the picker, wheel scrolling and a scrollbar drag, held
  with Stay here on, and caught up when it was turned off. What read as not
  following was the design of `follow`: it stayed put in a chapter with
  nothing kept and whenever the row it wanted was already in view, and
  never marked which row that was. Now `followTarget` (`desk-notebook.mjs`)
  finds the first record at or after the reading line across books, so a
  chapter with nothing kept brings up the nearest records; the row in the
  chapter being read is marked (`aria-current="location"`, a bar at its left
  edge); and a line says "Nothing kept in Matthew 9." Not tried: two LIT
  panes, and a scrollbar drag in Firefox or Safari. The LIT pane's own
  picker keeps the old reference while it has focus and the reader scrolls;
  not changed. Status: fixed.
- **E23, bug: a Septuagint reference opens a translation of the Hebrew.**
  Found 2026-10-30 while planning D10, by running `linkScriptureRefs` on
  footnote wording. "LXX Ps 51:4" stays plain, as intended:
  `QUALIFIER_BEHIND` in `src/lib/scripture-refs.mjs` keeps a reference
  qualified by "LXX" or "Septuagint" from linking, since Sefaria would
  open the Hebrew. But the test looks only at the word right before the
  reference, so "the Septuagint version of Psalm 40:6", "the Septuagint
  version of Proverbs 11:31" and "the Septuagint (Isaiah 24:20)" all link
  to Sefaria's JPS English. Those footnotes usually cite the Septuagint
  where it differs from the Hebrew (Hebrews 10's footnote c quotes the
  Septuagint's Psalm 40:6 and sets it against the Hebrew's "You have
  hollowed out ears for me"), so the link shows the reader the wording
  the footnote contrasts. Affects every
  reader, not only the desk. Expected: a reference the footnote ties to
  the Septuagint doesn't open Sefaria; it stays plain until D10's link
  exists, then opens the Septuagint in English. Open: how wide the test
  reaches (a phrase ending in "of", a parenthesis after "the
  Septuagint"), checked against all 113 mentions so a Hebrew reference
  near the word isn't caught. **Fixed 2026-11-02 (#429):** `QUALIFIER_BEHIND`
  also reads a singular "version, rendering, reading, text or translation
  of" after the Septuagint (with an optional parenthesis), "version
  (Septuagint) of", a parenthesis opening right after it, and a reference
  followed by "(in the Septuagint"; a plural "versions of" or a bare "of"
  can name the Hebrew, so those still link. Across the corpus it unlinks 11
  Sefaria links in 9 footnotes and changes nothing else. D10's link to the
  Septuagint in English is still unplaced. Status: done.
- **E24, wish: split the tour in two, a notebook tour and a Study Desk
  tour.** BVJ (2026-11-02), while the title menu (E15) was being built. The
  one tour (`desk/tour.js`) walks through the notebook on a chapter page, so
  /desk's "Take the tour" link has to send the reader to John 3. The ask: a
  **notebook tour** that stays on the chapter pages, and a **Study Desk
  tour** that runs on /desk (panes, the title menu, the Layout choices, Add
  pane, the shared place and "Stay here", My Notes). Then /desk's menu
  starts the desk tour in place, and the notebook's help and ">tour"
  command keep starting the notebook one. Open (to settle when the session
  starts): the desk tour's steps, whether the two share the seen-steps list
  (`lit-desk-tour`) and the first-use offer, and whether the desk tour is
  offered the first time /desk opens. **Status: done 2026-11-02 (work session
  9), the open choices settled with BVJ the same day.** (1) The desk tour acts
  fully, with the desk in its original layout first and the reader's own put
  back at the end (BVJ: "make sure everything is in the default layout, then
  begin the demonstration. At the end of the tour, it should put everything
  back the way it found it"). Seven steps in two parts: Your panes, My Notes,
  Reading in sync (BVJ's wording and title), Stay here, then the title menu,
  Add pane and Layout. Claude had recommended pointing rather than acting,
  since every layout change saves; the answer was to act and keep any of it
  from being saved while the tour runs (`layoutFrozen`), tested by reloading
  mid-tour. (2) The two tours keep separate lists and offers
  (`lit-desk-tour`, `lit-desk-page-tour`). (3) /desk offers the tour in a
  floating window the first time it opens, as the notebook does (BVJ thought
  the notebook's offer was a window beside the Notebook; it is), and "Remind
  me later" leaves a quiet line at the top of the title menu. The menu's
  "Take the tour" starts it in place; the notebook's help and `>tour` command
  still start the notebook tour. BVJ also found the notebook tour's 14 steps
  too many, and it is now 10 (option 1 of three: Highlight and Bookmark are
  named in "Open the menu", "Set the widths" went to the help page, the
  notebook page and where it's kept merged). Left out of the desk tour, as the notebook tour
  covers or the menu names them: Print, Display options, the Search and Sheet
  panes, the start radios. See `src/scripts/desk/CLAUDE.md`, rule 13, "Two
  tours".
  *The desk tour's steps, as the desk's CLAUDE.md listed them until
  2026-11-10:* it adds a LIT pane, presses a lock, shows a Sheets pane (a
  column, else the first pane that isn't the LIT turned to Sheets; E59, BVJ
  2026-11-08), points at the command row, runs "New sheet…" as the row does
  (`commands.newSheet`; a `notebook` step, left out when neither a column
  nor a row fits), and opens the Add pane menu and the Layout window.
- **E25, rough: how panes behave when dragged.** BVJ (2026-11-02). The drag
  behavior of panes (today: a pane's header is the handle, dropping on an
  edge of another splits it, shown before the drop, a drop that leaves a pane
  too small is refused, Escape cancels) needs a look. **Nothing is specified:
  when the session starts, ask BVJ what to change before doing anything.**
  Status: **built 2026-11-02; BVJ tried it and kept all of it.** BVJ's answer was the swap (candidate 1) and the
  steadier zones (2), then clearer drop feedback (3) and a keyboard route
  (6). Built: **dropping on the middle of a pane swaps the two** (the
  slots keep their sizes, each pane its kind, pin, place and sheet;
  `swapPanes`), **dropping in a band along an edge splits as before**; the
  bands are a fixed depth (120px across, 80px high, never over 30% of a
  small pane) so a wide pane's middle stays and a pointer near a corner goes
  to the nearer edge in band depths (`dropZone`). **The drop box names what
  the drop does** on a chip ("Swap with My Notes," "Left of My Notes," and so
  on; a swap covers the whole pane with a solid border, a split half of it
  dashed); a refused split says why ("No room here (needs a taller
  window)"), and a swap is never refused, since each pane lands in a slot
  that already fit. **The pane's name menu has Move left, right, up, and
  down** under a hairline, offered only where a pane is beside this one, each
  a swap with that pane (`neighborIn`); the menu's label is now "This pane."
  The screen reader hears "<Kind> swapped with <Kind>." or "<Kind> moved."
  After an Opus review (same day): a zone **holds 8px past its own edge**
  while the pointer stays over the same pane (`dropZone`'s `previous`), so a
  pointer on the line doesn't flip between swap and split; the menu is
  "Pane options" with two groups ("Show in this pane," "Move this pane"), the
  name button says "…show something else here, or move it," and the Layout
  window's note names the Move items; Move picks only a pane touching this
  one; a drop is planned again from the layout at release.
  The five ideas left open were settled **2026-11-04 (BVJ)**: **9 built**, a
  label beside the pointer ("Drop on another pane to move this one") while a
  dragged pane is over a line, the gutter, or itself, and "<Kind> not moved."
  for a screen reader when a drop lands nowhere or has no room; **7 built in
  its cheap form**, a hover tooltip on the header ("Drag to move this pane",
  with two or more panes; the grip icon and grab cursor were already there);
  **8 left as it is** (a swap keeps each slot's size, a split halves the
  target); **4 and 5 skipped** (a live preview would rebuild the panes at
  every pointer move, which resets their scrolling, and the Layout menu's 12
  arrangements cover the shapes a desk-edge drop would make).

- **E26, glyph: the leading LIT pane's "Leading" pill becomes a flag.** BVJ
  (2026-11-02), as the lock replaced "Stay here" in E21. Status: **done**, in
  E25's change (the same pane header). The flag shows on the active LIT pane
  while two or more are open, as the pill did; its name for a screen reader
  and its hover text are unchanged ("Leading" and "Leading: My Notes, This
  verse, Greek, and Footnotes follow this pane"), and the desk tour's
  step now says the pane is "marked with a flag." (`desk-first-use.mjs`).

- **E27, wish: Duplicate sheet.** Raised by Audit 2 (DK Qs, owner decision
  12: "is Duplicate sheet planned?"); **BVJ wants it built** (2026-11-04). A
  sheet to reuse as the base of the next one, such as last Lent's study, was
  a copy-by-hand job. **Built 2026-11-04:** "Duplicate" beside "Delete" on each
  row of My sheets (`duplicateSheet`, `desk-sheets.mjs`, pure and tested;
  `duplicate` in `desk/sheets/sheet-pane.js`). The copy is a new sheet with the same
  parts under fresh ids and the title "<title> (copy)" ("Untitled sheet
  (copy)" for an untitled one; cut to the 200-character limit, still ending in
  "(copy)"); labels, a passage's `verseCopy` and any field or part this code
  doesn't know are kept, so the copy is still checked against the wording it
  was made on. It is read from the store at the click, not from the list, and
  the new sheet opens with its title focused. A sheet of a newer sheet format
  gets a disabled button, as it can't be changed here either. No field, kind
  or format change, so nothing for the apps. **BVJ looked, 2026-11-04:** the
  button's place beside Delete and the "(copy)" wording are right, and an
  untitled sheet copies. The button is in the Sheet pane's My sheets list
  only: **/sheets stays read-only** (its list has no Delete either, and the
  page never writes a record), which BVJ accepted. (Undone by E64, 2026-11-09,
  once S12 had given the page an editor.) The look turned up a bug
  that wasn't Duplicate's: with a Sheet pane open /desk's panes box grew a
  scrollbar of its own showing empty space under the panes, because the
  sheet's hidden hints (`.sr-only`, absolute) escaped its scroller (the Greek
  pane's trap, #354); fixed in PR #465, with every pane's body positioned as
  a guard. Status: **looked at; done.**

- **E28, wish: bookmarks on /desk.** BVJ (2026-11-04), raised while deciding
  how a follow pauses (E9). Today /desk follows nothing: its panes don't report
  the reader's place, its LIT pane draws no bookmark marks (BVJ's choice, 3g), and
  /desk counts as a page outside the book, so a follow pauses there. To settle, as
  its own session in Phase 5: should reading in a LIT pane move a following
  bookmark and show its resting outline; should the LIT pane draw bookmarks at
  all (red, gold, outline); how a bookmark's "Move it here" works with several
  LIT panes (the active one?); and what Paused means while a desk is open.
  **BVJ added (2026-11-05, E41):** the bookmarks' colors didn't carry over to
  the desk, and they should; and the moving bookmark should work there too. It
  could still be updated from My Notes, which is where it is reached, even if
  the LIT pane doesn't show it, and it would change This verse as well.
  **BVJ's decisions (2026-11-06):** (1) the colors carry over to the bookmark
  rows of My Notes and This verse, red for one that moves and gold for one that
  stays put, as Chapter View draws them, and the LIT pane still draws no marks
  beside its text (3g stands); (2) reading in the leading LIT pane moves a
  following bookmark by a chapter page's rules, and other LIT panes never do;
  (3) "Move it here" on /desk means the leading LIT pane's place; (4) /desk no
  longer counts as outside the book: reading on moves the bookmark, a far jump
  or another book (scrolled into, as Matthew 28 to Mark 1, or reached by a link,
  the picker, a search result or a My Notes row) pauses it with "Move it here",
  and the 12-hour rule and the tab's end are unchanged; (5) a change of which
  LIT pane is leading pauses the follow too; (6) the pause message sits outside
  the panes, one bar for the desk.
  Status: **fixed** (built 2026-11-06 on `claude/desk-phase5-e28`;
  BVJ closed it 2026-11-30). What was built:
  1. **Row colors**: a bookmark row's state line starts with the bookmark glyph
     in the margin's colors (`bookmarkLook` in `bookmark-follow.js`, which
     `bookmark-mark.js`'s `markLook` now reads too; `.desk-bookmark-glyph--moves`,
     `--stays`, `--resting` in `desk.css`, the same in both themes). It is
     `drawBookmarkLine`, so My Notes (Notebook and pane), the notebook page and
     This verse (`tab-verse.js`, whose fixed red glyph and "Bookmarked" it
     replaces) all show it. My Notes, This verse and `lit-records.js` (the verse
     numbers' names) leave `bookmarkMove` writes out and catch up once the
     reading pauses (`redrawAfterMove`; `desk-panes.js`, `lit-records.js`).
  2. **The follower on /desk**: `desk-page.js` runs `initBookmarkFollow` with
     `page: DESK_PAGE` and `place` (the leading LIT pane's place now), and
     after every `commit` tells it what changed: the leading pane's place
     (`hear`) or a new leading pane (`lead`). So scrolling, the picker,
     `showPassage` and `goToRecord` all report, and a far jump pauses at once.
     Nothing is reported at load (the panes' opening place isn't reading, and
     a chapter alone would mean verse 1) or while the tour runs
     (`layoutFrozen`). `lit:last-read` isn't heard there, nor a restore.
     `positionOnPage` takes any book on `DESK_PAGE`, and `followStep`'s
     `newLead` pauses (`desk-bookmarks.mjs`). `desk-gate.js` no longer pauses
     the flag on /desk. `followsHere()` is now true there, so "Start
     following" shows on /desk's rows.
  3. **The bar** is the ordinary undo bar (`showPausedBar`): fixed at the
     bottom of the window, outside the panes, announced, never taking focus,
     closing after ten seconds, in the theme's tokens. It is shown once per
     pause, so a second change of leading pane while still paused shows no new
     bar; the row's "Move it here" still moves it to the new leading pane.
  4. **A moving bookmark's row clicked in My Notes on /desk**: the row's link
     moves the leading LIT pane to the bookmark first (`goTo`), then the follow
     starts with no link (`followBookmark(r, null)` when the row is handled in
     place, `tab-mine.js`), which forgets that jump's report; reading on from
     the bookmark then moves it. With the link's address the follower would
     have taken /desk as left and heard nothing more.
  No record-format change. Tests: `desk-bookmarks.test.js` (the desk page's
  positions, `newLead`), `bookmark-follow.test.js` (two /desk cases),
  `desk-panes-shared.test.js` (`lit-records.js`' filters). **Not checked in a
  browser**: the row glyphs' size and colors in both themes, a follow moving
  and pausing on /desk and where the bar sits, switching the leading pane,
  clicking a moving bookmark's row in My Notes, Matthew 28 to Mark 1 in the
  pane, This verse after a move, and a duplicated /desk tab.
  **Amended by E153** (BVJ, 2026-11-18): reading on from the bookmark in a
  pane that has newly taken the lead no longer resumes it. The follow keeps
  to the pane it reads from, and any other LIT pane only pauses it and asks.

- **E29, bug and rough: with verse numbers off, /desk's LIT pane keeps its
  chapter headings, and its location field says verse 1 the whole time.** BVJ
  (2026-11-05), from /desk in the Reading arrangement (which turns verse
  numbers off, `reading-display.js`, E8). Two parts, probably one cause: the
  pane may be treating a hidden verse number as if the verse weren't there.
  1. **Chapter headings off whenever the numbers are off, on the surfaces
     that run chapters together.** The point (BVJ, 2026-11-05) is a reading
     experience without the separations between verses and chapters, which
     are arbitrary later additions. So on /desk's LIT pane (in Reading, and
     any time its verse numbers are off, `html[data-vn="off"]`, the Display
     tray's verse-numbers switch) the chapter headings go too. Read View
     already does this (`read-mode.css`, "NUMBERS OFF": `.rm-chapter` is
     `display: none` beside `sup.vn`), so the precedent is there. The LIT
     pane's headings are `.desk-lit__heading` (`desk.css`, drawn by
     `lit-pane.js`). **It does not apply to Chapter View's own pages** (BVJ,
     2026-11-05): a chapter page is already separated from the next by being
     its own page, so removing its heading buys no continuity and would only
     confuse; its heading and `h1` stay whatever the numbers setting.
     **Navigation stays** (BVJ, 2026-11-05): the headings are how a reader
     moves between chapters, so what goes is the visual separation, not the
     heading. The rule is that a chapter heading may remain, for navigation's
     sake, wherever it makes no visual break: no visible text, no gap, no
     rule, and the text flows on as one. The default is the visually hidden
     treatment `global.css` gives `sup.vn` (still a heading for a screen
     reader's heading navigation, still a link and a focus stop for the
     keyboard, brought into view only on focus), not `display: none`, which
     removes it (Read View's choice; revisit it by the same rule). Still to
     settle in the session: what, if anything, a sighted mouse reader gets to
     jump by in the LIT pane (the Go to field and the title may already be
     enough), and that the hidden heading adds no height to the flow.
  2. **The location field must still name the verse being read.** It shows
     the book, chapter and verse 1 and never moves while the reader scrolls.
     Wanted: the verse at the reading line (10%, BVJ 2026-11-04), as it is
     with the numbers showing, **even though the markers are not visible**.
     Where to look first: `placeNow()` and `keep()` in `lit-pane.js` find the
     verse by walking the section's `sup.vn` elements and comparing
     `getBoundingClientRect().top` with the reading line. With
     `html[data-vn="off"]` those numbers are 1px absolutely positioned boxes
     (`global.css`, Chapter View's rule) that may all sit at the paragraph's
     top, or have no box where another rule hides them, so none compares as
     "below the line" and the walk ends on the last number, or none counts and
     it falls back to the first (`verse == null` takes the first `sup.vn`).
     **This is a reading of the code, not yet reproduced**; the session starts
     by confirming it. A fix must not rely on a number being painted: take
     each verse's position from its own `[data-verse]` spans, which stay laid
     out. The same walk drives a following bookmark and "Move it here" on
     /desk, and `keep()` holds the reader's place through a redraw (BA51,
     BA54), so check all three with the numbers off.
  Status: **fixed** (built 2026-11-06 on `claude/desk-phase5-e29-e48`;
  BVJ closed it 2026-11-30). **The cause, confirmed in a browser:** the hidden `sup.vn`
  boxes took `.desk-pane__body` as their containing block, outside the
  scroller, so they stayed where the text was first drawn and the walk always
  stopped near verse 1 (and `goTo()` landed wrong too, since it measures the
  `sup`). Now `placeNow()` and `keep()` take each verse's position from its
  `[data-verse]` spans (`indexAtLine`, `desk-lit-text.mjs`, tested), and
  `.desk-lit__scroll` is positioned, so hidden markers scroll with the text.
  With the numbers off, the pane's chapter headings are visually hidden as
  `sup.vn` is (still a heading, a link and a focus stop; on focus one shows over
  its chapter's first line, adding no height). Chapter View's pages and Read
  View's `display: none` are untouched; the Display tray's rule 6 says Read View
  could follow the same rule. **The guess above was partly wrong**: a following
  bookmark and "Move it here" don't use this walk on /desk (`followsHere()` is
  false there), so only `placeNow` and `keep` read it. Not checked in a
  browser: the ResizeObserver path (BA54), real wheel scrolling, dark mode.

**BVJ's pass of 2026-11-05** (E30 to E50; one list from BVJ's own use of the
preview, logged together and in the order BVJ gave them. None is started.
Where BVJ asked a question, the answer from the code is in the entry. Where
BVJ was only wondering, the entry says so and nothing here is decided.)

- **E30, rough: the dashed outline around what a tour step points at (the
  highlights step) is unnecessary.** BVJ (2026-11-05). `desk.css` draws it for
  every step ("A dashed outline, so it isn't mistaken for focus", about line
  2954). To settle: whether it goes from the highlights step only or from every
  step, and if every step, what (if anything) still tells a reader which thing
  the card means, since the dashed line was chosen so a pointed-at control
  wouldn't look focused. **BVJ's correction (2026-11-06):** "the highlights
  step" was the logging Claude's phrase, not BVJ's. The trouble was that the
  step wasn't about highlights, yet the highlight buttons had a dashed outline.
  That is **"Open the menu"**: its outline went round the menu's whole My
  Notebook row, the highlight color buttons included. Status: **built
  2026-11-06**: that step now outlines nothing (`marks: []`), and neither do
  the two fallbacks that land on scripture (a verse number, a footnote letter).
  Every other step keeps the outline on its control.

- **E31, wish: a way to find the commands that work in the search bar.**
  BVJ (2026-11-05). Today a reader has to know they exist. Wanted: a link on
  the search bar's tray that opens a popup of them, and/or a line on the
  Notebook's Settings tab, "maybe both"; and the same on the search page
  (/search). The commands are the Study Desk's own (`desk-commands.mjs`) and
  the Greek search commands, which already have a commands window with the menu
  builder (E5, `greek-commands.js`). To settle: whether one window lists both
  kinds, with the Greek ones as a section, or two; and the link's wording. It
  must work without the Greek search on, since the desk commands don't need
  it. The desk's code stays out of the two search UIs (a link there dispatches
  the existing window's event, as the commands already travel). Status:
  **built 2026-11-06, two windows** (BVJ's look the same day). The first build
  put both kinds in one window, the Greek commands window with a "Notebook and
  page commands" section above its builder, and BVJ didn't like them combined.
  So the Greek search commands window is back as it was, Greek only, and the
  notebook and page commands have **a window of their own, "Notebook actions"** (desk
  code, a `float-window.js` window): what `>` in the search box would offer on
  this page (`listCommands` in `desk-commands.mjs`); a row runs its command and
  closes the window, with "More appear when you are reading a chapter." where
  some are hidden. Its three ways in are each a quiet "Notebook actions" link: in the
  tray's footer row, on /search (where the Greek's "Search commands" button is
  again shown only for a Greek search), and on the Notebook's Settings tab. The
  search UIs reach it by a gated dynamic import, never a static one. It was "Commands" for an hour, until BVJ found it too like "Search commands" beside it on /search, then "Notebook commands"; BVJ picked "Notebook actions" over "Notebook prompts", which reads as AI or as reflection questions.

- **E32, wording: the notebook's group in search results should always be
  headed "My notebook".** BVJ (2026-11-05). BVJ had the heading changed from
  "Your notebook" to "Bookmarks" because they thought bookmarks were all it
  held. **What a notebook search finds** (`desk-search.mjs`): a **note** by its
  words, the title of the glossary entry or article it is on, and the footnote
  it hangs on; a **highlight** by the words highlighted; a **bookmark** by its
  name; a **place** by its name (one another client kept); a **pinned
  footnote** by its text; and **any of those by the names of the labels on
  it** (the snippet then reads "Label: …"). Hidden and trashed records never
  show. So the group is more than bookmarks, and it should be headed the same
  whatever it holds, bookmarks included. Today `matchTitle` returns "Bookmark
  labels" when every hit is a bookmark and "Your notebook" otherwise (the
  tray, /search and the Search pane read it; also `search.astro` and the
  strings in `search.js`, `notebook-search.js` and `search-pane.js`). Wanted:
  one heading. BVJ wrote it "MY NOTEBOOK" (the groups' titles are drawn in
  capitals), so the string is "My notebook", lowercase as the names rule
  (desk/CLAUDE.md, rule 10) has it for what the reader has kept. The count
  line can keep naming the kind ("1 bookmark match", `matchNouns`) or follow
  the heading; one call for the session. Remove `matchTitle` with the
  rule's sentence in desk/CLAUDE.md ("The Show menu splits bookmarks…").
  Status: **built 2026-11-06**: `matchTitle` is gone, one
  `NOTEBOOK_GROUP_TITLE` ("My notebook") heads the group in the tray, /search
  and the Search pane, and the count line still names the kind.

- **E33, decision: does Chapter View need a name?** BVJ (2026-11-05), only
  wondering: "I still don't really like 'Chapter View.' Maybe it doesn't need a
  name. It's just the standard way to read on the site." Where confusion needs
  a word, "the scripture pages" or "chapter pages". The /read card still needs a
  heading (the card that points at the chapter-by-chapter way to read), and BVJ
  suggests **"Scripture Pages"** for it. **Not decided; the name was settled
  only three days ago** (E20, BVJ 2026-11-02, "Study View" to "Chapter View"),
  so this wants BVJ's yes before any copy moves. If yes, the work is a copy
  pass: reader-facing text (the /read card and landing, Read View's toolbar
  pill, the tour and help, the Display tray, release-note wording, the verse
  menu's "…in Chapter View" strings, `lit-pane.js`'s "Open in Chapter View"
  hover text), the root CLAUDE.md's "Call them 'Chapter View' and 'Read View'"
  rule, and the docs that use the term. It must also decide what the
  Read View side is called once the other has no name (Read View is removed at
  launch, E8, so the question may mostly disappear then). **Decided (BVJ,
  2026-11-06): drop the name at launch (8c), not before.** While Read View
  lives, "Chapter View" stays, since nearly every mention tells the two apart.
  At 8c the mentions that are left become descriptive: where the desk tells a
  reader where else they could read, plain words and an informal, lowercase
  "scripture page" ("Open John 3 on its scripture page"), not a name. The /read
  card's description carries the difference, so its heading needn't ("Scripture
  Pages" was BVJ's suggestion; the words are settled at 8c). The root CLAUDE.md's
  "Call them 'Chapter View' and 'Read View'" rule goes with Read View. Added to
  8c's list under E8. Status: **decided; done at 8c.** **The /read card went
  ahead of 8c, behind the preview (BVJ, 2026-11-11):** with the preview on,
  its heading reads "Scripture pages" and its link "View Scripture page →";
  without it, still "Chapter View" and "Try Chapter View →" (`read.astro`
  carries both, and `read.css` swaps them on `data-desk="on"`). At 8c the
  "Chapter View" spans and their two rules go. The other "Chapter View"
  mentions still wait for 8c.

- **E34, rough: a Search pane result's link to the passage goes to the
  scripture page, not the LIT pane.** BVJ (2026-11-05), from the Search pane on
  /desk. The result offers a link to read the passage, which leaves the desk.
  Wanted: a clear choice of **see it in the LIT pane** or **on a scripture
  page**. To settle: the LIT pane choice moves the leading LIT pane (the flag,
  E26) or opens one when there is none, and says which; two small links or one
  button with a menu; and which is the default for a plain click, since the
  scripture page is what a click does now. Related: E35. Status: **fixed**
  (built 2026-11-06; BVJ closed it 2026-11-30). **A plain click stays on the desk**: it
  moves the leading LIT pane, or opens one, through `showPassage`, and the
  pane's note line says which ("The LIT pane moved to John 7:38.", "A LIT pane
  opened at John 4:10.", or, with no room, a line saying to close a pane or open
  it on its page; `passageMoveMessage`, tested). **A small link beside each
  passage result** (an icon, `awayLink`) opens its page in a new tab. The likely
  culprit was the reference preview's "Open John 3 →", which left the desk in
  the same tab: on /desk it now opens in a new tab (`ref-preview.js`, shared
  code that imports nothing of the desk).

- **E35, wish: a button on the LIT pane that opens the passage on its
  scripture page, at the verse shown.** BVJ (2026-11-05). The chapter headings
  in the LIT pane already do this (their hover text is "Open in Chapter View",
  `lit-pane.js`), "but it's not obvious". Wanted: an explicit button in the
  pane, opening the page at **whatever verse the location field shows**
  (`#vN`), with the headings staying links. The location field names the verse
  at the reading line (see E29 for the numbers-off bug). Mind the new-tab rule
  (a link that leaves the desk opens apart so the layout isn't lost) and the
  name in E33. Touches `lit-pane.js`, so run beside no other `lit-pane.js` work
  (E28, E29). Status: **fixed** (built 2026-11-06; BVJ closed it 2026-11-30): an icon link
  after the passage bar's next-chapter arrow (`OPEN_PAGE_ICON`, a box with an
  arrow leaving it), "Open on its page" as hover text and "Open John 3:26 on
  its page, in a new tab" as its name, following the location field as the
  pane scrolls. The chapter headings, which opened in the same tab against the
  desk's rule, now open in a new tab too; their hover text is unchanged.

- **E36, wording: "Copy for Word" becomes "Copy".** BVJ (2026-11-05): "Copy to
  Word" is "unnecessarily specific". Candidates: "Copy to clipboard", or "Copy"
  with the copy glyph. (S9: the button copies the copy on screen as formatted
  text and plain text, which pastes into Word, Docs or Mail alike.) Lives in
  `sheet-page.js` (the button and its failure line, "Choose Copy for Word
  again."), `sheet-word.js`'s header and desk/CLAUDE.md, which also names it; grep
  "Copy for Word" for any help or tour wording. The file name `sheet-word.js`
  can stay. The names rule (desk/CLAUDE.md,
  rule 10) says "copy" in a button means a saved file, which is why a sheet's
  two forms are "versions"; "Copy" for the clipboard is that rule's own other
  half, but check that the word doesn't now collide with "Save as a file"
  beside it. Status: **built 2026-11-06**: "Copy" with the copy glyph (the
  glossary's two sheets), named "Copy this version to the clipboard", and the
  failure line "Choose Copy again." "Save as a file" doesn't collide. **One
  for BVJ:** a shared sheet's banner button "Copy into my notebook" now sits
  near the clipboard "Copy" with "copy" meaning a saved record. **BVJ
  (2026-11-06): "Import into my notebook"**, so the clipboard "Copy" is the only
  copy on the page; the banner's line and its failure and no-storage lines say
  "import" to match (`sharedBanner`, `sheet-page.js`). Status: **done 2026-11-06.**

- **E37, wish: more file types under a sheet's "Save as a file".** BVJ
  (2026-11-05): the share menu's save-as-file should offer a document as
  **PDF, ODT, DOCX or RTF**, and a presentation as **PPTX, ODP or PDF**. Today
  "Save as a file" (`sheet-page.js`) writes the sheet's own shareable file,
  which another Study Desk opens ("Open a shared file"); it is not a document.
  So the menu would hold two different things, **a copy to share with another
  desk** (what it does now) and **a document to open elsewhere**, and the words
  must keep them apart. Notes for the session: the site has no server, so
  every format is made in the browser, loaded only with the desk (a dynamic
  import behind `data-desk="on"`, like the rest of the desk, and nothing in a
  reader's bundle). ODT, DOCX and PPTX/ODP are zip files of XML; RTF is text;
  PDF can be the browser's own print to PDF (already there) or drawn. The
  presentation forms are present mode's slides (`desk-present.mjs`), the
  document forms the leader's or participant's copy (`desk-sheet-copy.mjs`).
  Fonts, the QR code, the sheet's tables and the license notice
  (`LIT_CREDIT_LINE` must travel into every file, as it does into print) are the
  hard parts, and size and any new dependency need BVJ's eye (a library is
  weight and a license to carry). Design first (Opus), and a mock of the menu.
  **BVJ's decisions (2026-11-06), from the design:** (1) a **"Save as ▾"** menu
  on the sheet page's toolbar, after Copy and before Share…, following the
  Version choice; phase A holds its "A document" group only (Word document
  (.docx), OpenDocument text (.odt), Rich text (.rtf), PDF…), and **phase B** adds
  "A presentation" (slides) to the same menu. (2) The Share dialog's "Save as a
  file" becomes **"Export a Study Desk file"**, with the hint "To open the sheet
  in Word or another program, use Save as."; its behavior is unchanged. (3) PDF
  is the browser's own Print of the version on screen, telling the reader to
  choose "Save as PDF"; no PDF library. (4) Fonts are named, not embedded
  (Crimson Text, falling back to Georgia; Greek and Hebrew in Cardo). No new
  dependency: the zip is hand-written (CompressionStream "deflate-raw" and a
  CRC-32). With it, **"Open a shared file" became "Import a shared file"**
  (BVJ, 2026-11-06), pairing with Export and the banner's "Import into my
  notebook". **BVJ, later the same day, from a look at it:** the button is
  **"Import a Study Desk file"**; the share file is called **"a Study Desk
  file (.md)"** wherever it is mentioned (the Export button reads "Export a
  Study Desk file (.md)"); and the Share dialog's note adds "For a PDF, choose
  Print, then “Save as PDF” in the print window", beside Save as's own "PDF…"
  line, so a reader who wants a PDF now finds it from either place.
  **Phase A built 2026-11-06** (`claude/desk-phase5-e28`). Copy and the files
  read the copy on screen into **one model** (`readCopy`, `desk/sheets/sheet-word.js`;
  the model and Copy's HTML and text writers in `src/lib/desk-sheet-doc.mjs`),
  so they can't disagree; Copy is now that model's HTML writer, held
  byte-identical to the old code by `test/fixtures/sheet-copy-golden.json` (and
  checked so on all 260 chapters before the old walk went). The writers are
  `desk-doc-docx.mjs`, `desk-doc-odt.mjs` and `desk-doc-rtf.mjs` over
  `desk-zip.mjs`, each pure and loaded by a dynamic import only when chosen
  (`desk/sheets/sheet-save.js`, which also draws the menu and the codes as PNGs from
  `qrSvg`, left out when codes are off). Every file ends with
  `LIT_CREDIT_LINE` as its last paragraph and carries it in its properties.
  Files are named "Romans 8 study (leader).docx". `test/desk-sheet-doc.test.js`
  unzips each file independently and reads every XML part strictly. LibreOffice
  (headless, 2026-11-06) turned a .docx, an .odt and an .rtf of the test sheet
  into PDFs that matched the paper copy: headings, lists restarting, raised
  verse numbers, the footnote, blanks, Greek, Hebrew right to left, ruled
  lines, links, the code and the credit line last. **Departures from the
  design:** the credit goes in the description and a custom "Rights" property,
  since neither format's core properties has `dc:rights`; a blank is
  underlined no-break spaces, as Copy writes it, not a tab; a code is an
  inline picture on its own right-aligned line with its caption, not floated.
  **Not checked:** the menu in a browser, and the files opened in Word, Google
  Docs and Pages. **Open for phase B:** blanks on slides (covered, or shown),
  speaker notes (the Leader only parts?), footnotes on slides, and where the
  credit line goes on slides. **Claude's proposal for phase B (2026-11-06)**,
  following present mode (a start screen with the codes, then one 16:9 slide per
  passage, text, question and key terms box; .pptx, .odp, and PDF by Print, one
  slide per landscape page): (1) a passage with blanks gets two slides, covered
  then filled in, rather than animations, which programs play differently; (2)
  Leader only parts and each question's answer go in the speaker notes, as they
  go to the presenter view; (3) the footnotes the sheet prints get a slide of
  their own after the passage, so the verses stay large; (4) the full credit
  line on the first slide and a short closing slide, and in the file's
  properties. A long passage is split across slides by length, with the
  programs' shrink-to-fit as well. **BVJ (2026-11-06): leave phase B as an item
  to come back to**; the proposal isn't decided. **Later the same day BVJ
  decided it: "Build the slides files as you recommended"**, all four points as
  proposed.
  **Phase B built 2026-11-06** (`claude/desk-phase5-e28`). Save as ▾ gains a
  **"Slides"** group: PowerPoint (.pptx), OpenDocument slides (.odp), and
  "PDF…", which prints one slide to a 13.333 by 7.5 inch landscape page and says
  to choose "Save as PDF". **The slides are present mode's screens**:
  `desk/sheets/sheet-slides.js` runs `prepareDeck` (`sheet-present.js`) and reads each
  screen off the stage, a passage twice (no blanks revealed, then all through
  it), so a file shows exactly what present mode shows, the hint and the
  traditional word on a covered blank included; they are the room's, so the
  same whichever version is on screen. The rules are `src/lib/desk-slides.mjs`
  (pure): the deck (`deckSlides`), cutting by length (`SLIDE_CHARS`, between
  paragraphs or before a verse number; a covered and a revealed slide cut
  alike; "(continued)" on the rest), the layout (`slideBoxes`) and a text box's
  paragraphs (`slideParagraphs`), shared by both writers
  (`desk-slides-pptx.mjs`, `desk-slides-odp.mjs`) and the print view, so they lay
  a slide out alike. The look is present mode's room screen: dark ground, Crimson
  Text, Fraunces (falling back to Georgia) for headings in its green, Cardo for
  Greek and Hebrew. The speaker notes say which words a covered slide's blanks
  hold. The programs shrink text to fit; the print view fits each box itself.
  Files are named "Romans 8 study (slides).pptx". `test/desk-slides.test.js`
  unzips both and reads every XML part strictly. **Checked by hand:** a 15-slide
  deck from a Romans 8 test sheet opened in PowerPoint (notes in place) and in
  LibreOffice, rendered alike in both; the print view laid out the same slides
  on landscape pages in headless Chrome. **Not checked:** Keynote and Google
  Slides, and a PDF saved through a real print dialog. **BVJ tried Save as ▸
  Slides on the branch preview (2026-11-06): "looks good."** Status: **built
  (phase A and B), checked by BVJ.**
  **BVJ (2026-11-06), in passing:** the sheet page's "Codes to scan" checkbox
  reads **"Show QR codes"**, and present mode's line for a sheet with no
  passages says "no QR codes".

- **E38, question, answered: can a reader search their labels, and is having
  labels going to get cumbersome? How hard would syncing them to the app be?**
  BVJ (2026-11-05). **Searching: yes, already.** A notebook search matches the
  names of the labels on a record as well as its words (`desk-search.mjs`), and
  says so in the snippet ("Label: Advent"); the label itself is not a result,
  and there is no "show only this label" in the tray. The notebook page sorts
  by label. **Cumbersome:** not measured; the cost is the reader's upkeep (a
  label is something to apply, name and prune), and nothing makes a reader
  use them. Ideas if it is felt: a "show only this label" choice in the
  tray's results (the Show menu already filters by kind), and offering to apply
  a label as a note is saved. **Syncing:** the records carry a `labels` field
  of label ids (STUDY-DESK-FORMAT.md), which the apps keep untouched. The
  **label records themselves** (id and name) are a website-only kind, in the
  separate zone the apps never open (the format's sync section), so the apps
  would carry the ids and show no names. For the website this is no work. For
  the apps it would take BDR choosing to read the `label` kind (a name per id,
  unique ignoring case and accents, as the website keeps them) and to apply
  and show them; that is app work and a format decision (the zone is meant to
  stay generic), not a website change. Raise it with BDR if BVJ wants labels in
  the apps. **BVJ (2026-11-06): ask, and leave it entirely to BDR** whether the
  apps use them. Asked the same day in a note for BDR's Claude at the top of
  "Accounts and sync" in `STUDY-DESK.md`. Status: **answered; asked BDR.**

- **E39, wording and design: the verse menu and selection panel's "Share…" and
  "Make an image".** BVJ (2026-11-05), asking for thoughts. Proposed: "Share…"
  becomes **"Share link"** and "Make an image" becomes **"Share image"**; and
  BVJ wonders about flyouts: **Copy ▸ text / link / with footnotes** and
  **Share ▸ link / image.** Thoughts, for the session: (1) "Share…" is the
  phone's share sheet, and what it sends is the words and the link, so "Share
  link" understates it; "Share" with the ellipsis, or "Share text and link",
  may be truer, which is why this isn't just a rename. "Share image" is right
  (it hands the image on, to the share sheet or a download). (2) These are
  shared reader code for everyone (`panel-pieces.js`, `chapter-tools.js`), with
  names fixed by the 2026-09-29 decision that both panels offer the same
  actions under the same names and kept short so the three copies fit a phone
  row; "Share link" is longer, so check the chips at 360px. (3) **A Copy flyout
  was BVJ's own idea on 2026-11-04, and Claude recommended against it for now,
  with the door left open to revisit it if more reason came** (Copy is the most
  used item and shared code every reader uses, so it stayed flat; only the
  desk's Bookmark flyout was built, `flyoutRow` in `actions.js`, which is
  desk-only). **BVJ (2026-11-05): today's other ideas for this menu (Share
  link and Share image, and E40's Print) make it more compelling, so it is
  being revisited.** What stays true: a flyout here means moving that
  component into shared code and adds a step to the most used actions on a
  computer; on a phone the chips rows are not flyouts at all and stay as they
  are. What changed: with Share and Print also grouped, and Bookmark already a
  flyout, a flat Copy would be the odd one out of the grouped menu. Claude's
  lean now: do it, and soften the extra step by making the row itself the
  default (pressing "Copy" copies the text, as the top item does now) with the
  flyout, opened by hover, the right arrow or a chevron, holding the others,
  so the common press stays one step. Mock first (the phone rig), for the
  menu and the selection panel both. **BVJ (2026-11-06), from the mock: build
  it**, for every reader: "Share text…" (it sends the words, the link an
  addendum, as "Copy text" copies them) and "Share image"; the mock's pale
  explanatory lines were notes for BVJ, not site copy. **Built (2026-11-06).**
  Shared reader code (`panel-pieces.js` family, `chapter-tools.js`): on a
  mouse or the keyboard, the three copy buttons are one split row "Copy text"
  (a press copies the text; the chevron "More ways to copy", hover or → open a
  flyout of Copy text, Copy link, Copy with footnotes), and "Share…" with "Make
  an image" are one row "Share" (a flyout of "Share text…", where there is a
  share sheet, and "Share image"; choosing the image closes the flyout and the
  questions take the row's place; no share sheet leaves a flat "Share image").
  The new names hold everywhere, chips included. A finger's chips stay flat.
  No hint text added. `flyoutRow` moved from `desk/actions.js` to
  `src/scripts/panel-flyout.js`, its CSS from `desk.css` (`.desk-bookmark-fly*`)
  to `global.css` (`.lit-flyout*`). Measured from the fonts' advance widths: at
  360px "Share text…" and "Share image" fit one chip row in Inter, Atkinson and
  OpenDyslexic (`src/scripts/CLAUDE.md` has the numbers). Status: **built.**
  *Build notes (moved from the desk's CLAUDE.md, 2026-11-07):* BVJ proposed
  a Copy flyout on 2026-11-04 and Claude advised against it; BVJ revisited
  it on 2026-11-05 and decided on 2026-11-06 to build it, with the Copy
  row's own press still copying.

- **E40, wish: a Print line in the verse menu and selection panel, with a
  flyout: Selection / With my notes / With room to write.** BVJ (2026-11-05),
  asking whether the print commands on the Notebook's Settings tab can be
  reused. They can: the Print menu is one piece of code for /desk and the
  Notebook (`desk/print-menu.js`, E16), with the notes version
  (`print-notes.js`) and room to write (`print-room.js`, N9), so the row would
  call them for the verse or selection instead of a chapter. "Selection" (the
  plain text of just those verses) is new: the site prints a whole page today.
  It is a desk row ("My Notebook" rows, `actions.js`), so readers without the
  desk see no change, and it is the desk's flyout (`flyoutRow`). Share the
  menu's settings with E39 so the two flyouts are made once. **BVJ
  (2026-11-06): build it**, labeled "This verse" ("These verses" for a range)
  or "This selection", each plain, with my notes, and with room to write; a
  selection prints only the selection. **Built (2026-11-06).** "Print ▸" after
  Bookmark in the My Notebook rows, as in rule 19 of desk/CLAUDE.md. It prints
  only those verses (numbers, cited footnotes, credit and notice) or the
  selected words as a passage. Not offered in /desk's LIT pane or the
  glossary. "With my notes" stands down with "Hide my marks". Print preview
  can't be emulated in the Browser pane; the pure parts are tested
  (`test/desk-print-part.test.js`). **BVJ tested it in Chrome (2026-11-06): all
  worked** (a verse, a range, a selection, each kind, and the page as it was
  after each dialog). Firefox not checked. Status: **done.**

- **E41, bug and wish: bookmark colors, and moving bookmarks, on the desk.**
  BVJ (2026-11-05): "It doesn't look like the colors of the bookmarks
  transferred to the desk. They should." and the moving bookmark should work
  there, updating from My Notes (where it is reached) even if the LIT pane
  doesn't show it, which would also change This verse. **Folded into E28**,
  which is the same question (the LIT pane draws no bookmark marks, BVJ's 3g
  choice, so there is nothing to color), now with BVJ's answer to its first
  question leaning to yes. Status: **moved to E28**, built with it 2026-11-06.

- **E42, glyph: the note marker called "ribbon" should look like a ribbon.**
  BVJ (2026-11-05), thinking of 🎗️ (the awareness ribbon, a loop with two
  tails). Today the marker's drawing (`glyphs.js`, `ribbon`) is a flag-shaped
  bookmark, the same as the bookmark glyph (`PATHS.bookmark = PATHS.ribbon`,
  which is why the two are confusable). Only the drawing changes: the marker's
  stored name stays `ribbon` and its display name "Ribbon", so no record and
  no format. If the bookmark keeps today's shape the ribbon stops sharing
  `PATHS`. Check it at the marker's smallest size in the margin and on the
  menu's chips, and in dark mode. Status: **fixed** (built
  2026-11-06; BVJ closed it 2026-11-30): one stroked path (a loop with two crossed tails, the brand green, 3.6
  wide, round caps) in the same 24 box; the bookmark keeps its flag as its own
  path (`test/desk-glyphs.test.js` holds them apart). A stroke, where the other
  markers are fills, since a filled loop needs two subpaths. Rendered at 14, 18
  and 24px: a ribbon from 18px up; at 14px, the margin's smallest, the loop's
  hole is about a pixel. Not checked in dark mode in a browser.

- **E43, wish: a full-screen button on the desk.** BVJ (2026-11-05): F11 does
  it, but a button would be more reachable. Places weighed: the Display
  settings (obvious, not accessible enough), **a line in the Study Desk title
  menu** (BVJ's lean: "one of the lines in the dropdown"), or both. Notes: the
  button calls the Fullscreen API on the desk's root (`requestFullscreen`; the
  page needs a user gesture, and Escape leaves it). **F11 is not the same
  thing**: it is the browser's own full screen, `document.fullscreenElement`
  stays null under it, so the button can't show "on" for an F11 reader and
  mustn't try to leave a mode it didn't enter; the line can be "Full screen
  (F11)" while off and "Exit full screen" only when the API entered it. The
  desk is a computer tool (website study tools are desktop-only), so a
  browser without the API just gets no line. **Precedent:** present mode for
  sheets already has a full-screen toggle (`sheet-present.js`: the same API,
  a `fullscreenchange` listener, and a line telling the reader to use the
  browser's own command when it refuses), so the desk's wording and handling
  can share it. **To settle** (explored with BVJ, 2026-11-05):
  1. *The goal.* Full screen only reclaims the browser's tabs and address
     bar. If BVJ also wants more room for the panes, a focus mode that hides
     the site header too is a second option, in the same menu line or the same
     button.
  2. *Escape.* The desk uses Escape to close menus, the Notebook and floating
     windows, and in API full screen the browser also treats Escape as "leave
     full screen". **Not tested**: whether one press closes a menu and also
     exits full screen. Test this first, in Chrome, Firefox and Safari; if it
     misbehaves, the desk's Escape handlers or the button's design change.
  3. *No remembered choice.* Browsers refuse to start full screen on page
     load, so "open the desk in full screen" can't be a saved preference; each
     visit needs a click.
  4. *Cheapest version.* One title-menu line, "Full screen (F11)", that
     presses the real API; for a reader already in F11 it is harmless.
  5. *A shortcut* (a single key such as `f`) would sit under the Keyboard
     switch with the others and stand down in text fields. Optional.
  Claude's lean: the title-menu line, with a Display-settings mention that
  points to it rather than duplicating it; settle 2 before building.
  **Decided (BVJ, 2026-11-06): browser full screen only** (1), the cheapest
  version (4): no focus mode hiding the site header. On Escape (2): in full
  screen the browser keeps the first press for itself and the page never sees
  it, so with a menu open the first press leaves full screen and the second
  closes the menu. Nothing is lost or skipped, so it is accepted as is, not
  worked around (Chrome's keyboard lock would make Escape hold-to-exit, which
  is worse); confirm it in a browser once built. **Built (2026-11-06)**: a
  "Full screen (F11)" line ("⌃⌘F" on a Mac) after Display options in the
  title menu (`desk-page.js`), "Exit full screen" while the API's full screen
  is on, absent without the API, a refusal announced. The Browser pane holds
  the request without answering, so neither full screen nor the Escape
  behavior could be seen there. **BVJ tested it in Chrome (2026-11-06): all
  worked** (on, "Exit full screen", Escape leaving full screen with a menu
  open and the second press closing it, F11 alongside). Status: **done.**

- **E44, wish: "Start following" where "Stop following" appears.** BVJ
  (2026-11-05): when a moving bookmark isn't following, the same spot (the
  quiet link under the row's state line, and the verse menu's button beside
  "Edit bookmark…", `bookmark-stop.js`) should offer "Start following". Or
  a toggle, **Following: On / Off.** Today starting a follow means opening the
  bookmark from the list, which BVJ finds hidden. Claude's lean: **the link
  that swaps its own label** ("Stop following" / "Start following"), shown only
  for a bookmark with "Move as I read" on. A "Following: On/Off" toggle reads
  as a setting that stays, but a follow is this tab's, ends when the book is
  left or a tab closes, and is a different thing from the "Move as I read"
  switch, which is the record's; two on/off controls on one row would be
  confused. Starting follows the same rule as opening from the list
  (`followBookmark`: the six-bookmark limit, one tab at a time, the flag in
  `sessionStorage`). The desk copy that describes it needs E48. Status:
  **fixed** (built 2026-11-06 on Claude's lean; BVJ closed it 2026-11-30): the row's quiet
  link reads "Stop following" or "Start following" for any bookmark with "Move
  as I read" on, and the verse menu offers "Start following" beside "Edit
  bookmark…" for a moving bookmark this tab isn't following. Start shows only
  where the page can follow (not /desk or /notebook), and neither moves the
  bookmark nor navigates: the next report decides, reading on from it moves it
  and reading elsewhere pauses it with "Move it here". Starting forgets what the
  last follow heard, or a far bookmark started in place would jump to the
  reader (tested). The resting bookmark's "Leave it here" (BVJ's word,
  2026-11-04) stays as it is.

- **E45, rough: a moving bookmark takes too long to move.** BVJ (2026-11-05).
  Two waits stack: the follower writes at most once every
  `MOVE_EVERY_MS` (4 seconds, `desk-bookmarks.mjs`) and the margin's mark then
  waits for the reading to pause for `MOVE_SETTLE_MS` (5 seconds,
  `move-redraw.js`), so the mark can lag nine seconds behind the reader. The
  settle was chosen so a mark doesn't jump while someone is scrolling, and the
  write gap so the notebook isn't written, and synced, on every scroll. To
  settle: shorter numbers for each (candidates to try: 2 s and 2 s), whether
  the mark redraws on its own clock while the page is still, and the sync side:
  a move is a record write, so a shorter gap raises writes, and BDR's side
  should be told if the gap changes.
  Status: **fixed** (built 2026-11-06; BVJ closed it 2026-11-30): the write gap is 2
  seconds and the settle 2.5 (not 2: a settle no longer than the gap would let
  steady scrolling redraw between writes, and the mark would glide again), so
  the mark lags at most about 4.5 seconds. No redraw clock of its own. **For
  BDR:** a follow can now write a move every 2 seconds instead of 4;
  STUDY-DESK-FORMAT.md states the new rate.
  *Build notes (moved from the desk's CLAUDE.md, 2026-11-07):* The
  follower's write gap and settle were 4 and 5 seconds before this entry
  (2026-11-05); the desk's CLAUDE.md keeps the current values and the rule
  that the settle must stay longer than the gap.

- **E46, wish: change which verse a bookmark belongs to, in its dialog.**
  BVJ (2026-11-05). Today the form (`bookmark-form.js`) edits the name and
  the "Move as I read" switch only; moving a bookmark means making a new one.
  Wanted: a verse choice (book, chapter, verse, as the Go to passage field
  takes them). Rules it must keep: **a verse holds one bookmark that stays put
  and one that moves** (`planBookmark`), so a target that already holds one of
  its kind is refused with a line saying which; the write is one
  `store.change` (`planBookmarkEdit`, BA102) and an ordinary undoable edit; a
  following or paused bookmark's resting place changes with it; and the
  record's anchor (its verse and the text it was made on) is rebuilt for the
  new verse, as a new bookmark's would be. Status: **fixed**
  (built 2026-11-06; BVJ closed it 2026-11-30): a Verse field read by the passage field's
  `parseReference` (a range keeps its first verse; a chapter alone is verse 1;
  "Romans 8 has 39 verses." past the end), sent only if the reader changed it,
  so a move the follower made meanwhile stands. One `planBookmarkEdit` change,
  undoable; refused with "John 3:5 already has a bookmark that stays put." and
  the like; `verse`, `endVerse` and `contentVersion` written as for a new
  bookmark, everything else kept; a followed bookmark's resting place moves
  with it. `planBookmarkEdit` now leaves the bookmark this tab follows out of
  the verse check, as the dialog's lock already did. No format change.

- **E47, wish: "Start following now?" in the dialog.** BVJ (2026-11-05): when
  "Move as I read" is checked in the Bookmark dialog, a second option appears,
  "Start following now?". It is the dialog's version of E44 and starts the same
  follow (and shows at all only if this tab isn't already following it and the
  six-bookmark limit isn't reached; otherwise a line says why). Checked on a
  new bookmark made from the verse menu, it makes the first Bookmark press
  start following at once. Status: **fixed** (built 2026-11-06; BVJ closed
  it 2026-11-30): shown while "Move as I read" is checked; where the tab can't start it, a line
  says why (already following this one, a page that can't follow, six others
  already moving). Checked at Save, the bookmark is saved and then followed,
  even with nothing else changed.

- **E48, wording: the Move as I read blurb.** BVJ (2026-11-05): the copy
  "needs work": "Open this bookmark from your list, and it follows you through
  the book. Off, it stays put on its verse. Up to 6 bookmarks can move."
  (In `bookmark-form.js`.) The trouble is that it explains how a follow starts
  by opening the bookmark from the list, which E44 and E47 give another way
  to do, and "Off," is a fragment. **Write it after E44 and E47 are decided.**
  A starting draft, for BVJ to react to: "Moves along with you as you read this
  book. Off, it stays on its verse. Up to six can move at once." Status:
  **done 2026-11-06**, BVJ approved: "Moves along with you as you read
  its book, once it’s following you. Without this, it stays on its verse. Up to
  six of your bookmarks can move." The "Moves" row's hover text is now "Moves as
  I read, once it’s following me." /privacy's line for `lit-desk-follow` said
  "which bookmark you followed from your list", which E44 and E47 made
  incomplete; it now names every way a follow starts, and that it ends when
  stopped, when the tab closes, or after 12 hours away from the book (BVJ: "however
  is most appropriate"). The key and what it holds are unchanged, so the
  effective date stays.
  *Build notes (moved from the desk's CLAUDE.md, 2026-11-07):* The switch's
  hint, as shipped, no longer explains how a follow starts: "Moves along
  with you as you read its book, once it’s following you. Without this, it
  stays on its verse. Up to six of your bookmarks can move."

- **E49, rough: the footnote's pin and add-note pills.** BVJ (2026-11-05): on
  the scripture pages the two pills (Pin, from `pins.js`, and Add a note, M11,
  `footnote-notes.js`) are **not vertically aligned** with each other and **sit
  awkwardly** with the footnote. Wanted: move them into the **margin, stacked,
  probably the left one** (the right holds the Notebook panel and the margin
  notes); and where the window is too narrow for a margin to hold them, **one
  stacked triple-dot menu that expands**. Notes: the controls must stay
  keyboard and screen-reader reachable in reading order (a menu button per
  footnote is one more tab stop; check it against the footnote popover's own
  Pin button, which stays), still follow the "Notes in the margin" switch,
  and never add text to the scripture page. The left margin is empty at most
  widths but not all, so the narrow rule needs a measure, as the notes' margin
  (`desk-margin.mjs`) has. Mock first, at the real widths. **Mocked
  (2026-11-06, John 3's footnote list at 1366 and 820px):** stacked, the
  two-pill column (about 45px) is taller than a one-line footnote, so note a's
  "+ Note" ran into note b's Pin unless each footnote grew to the stack's
  height (about half a line more under every one-line note); side by side, the
  two pills in one row left of the letter, level with the first line, nothing
  overlaps, no footnote grows, and the pills share a baseline (the
  misalignment that started this); about 90px of margin, which John 3 has from
  about an 820px window up. Where the margin can't hold them, one "⋯" pill per
  footnote opens the two stacked under it (one tab stop per footnote, as
  today). **Decided (BVJ, 2026-11-06): side by side in the left margin**, with
  the "⋯" fallback where it doesn't fit; the popover's own Pin and "+ Note"
  row stays as it is.
  **BVJ, after a look (2026-11-06):** side by side, Pin is drawn nearest the
  footnote, and "+ Note" became the plain note marker's glyph (the one the
  note window shows), named "Add a note on footnote a", everywhere it appears. This verse's "+ Note" (tab and pane) took the same glyph pill,
  named "Add a note on this verse".
  /notebook gained "Open the Study Desk" under its title, its way back to the
  desk now the header link is on home only (E50).
  Status: **built 2026-11-06.** `src/lib/desk-footnote-pills.mjs`
  (`footnotePillMode({ free, row, stack })`,
  `test/desk-footnote-pills.test.js`) picks `row`, `more` or `inline` from the
  list's left margin; `desk/footnote-pills.js` builds each footnote's
  `.desk-fn-pills` (a "⋯" button named "Actions for footnote a", and the group
  holding Pin and "+ Note"), measures on load and resize, and sets
  `data-desk-fn-pills` on the list; `desk.css` draws the three. Side by side,
  the pills are 14px left of the footnote, centered on its first line (22px
  pills in a 1.6 line, plus the Display tray's extra leading), so they share a
  center line and no footnote grows. Thresholds in Inter: `row` from about
  118px of free margin, `more` from about 78px, `inline` below (measured from
  the real pill widths, so a wider face asks for more). One departure from the
  rough note: the notes' margin is also on the LEFT (not the right, which holds
  only the Notebook panel), level with the footnote, so a footnote with a
  margin note drawn beside it keeps the in-line placement
  (`data-desk-fn-margin`, set by `notes-margin.js`). Checked in the Browser
  pane on John 3: side by side at 1366px, the "⋯" at 760px (it opens the two
  stacked, Tab reaches Pin, Escape closes it and returns focus), in-line at
  600px.
  *The thresholds as the desk's CLAUDE.md gave them (moved from rule 23,
  2026-11-10):* `row` needs the two pills and the 4px gap plus 14px and an
  8px window edge; `more` needs the wider pill plus the same 14 and 8 (about
  118px and 78px in Inter; OpenDyslexic needs more). Side by side, "Add a
  note" sits outside Pin and the pair is right-aligned 14px from the
  footnote, level with its first line; the "⋯" is `aria-expanded`.

- **E50, rough: the Study Desk button, where it is and where it shows.**
  BVJ (2026-11-05), "not totally satisfied with the current version." The
  idea: the button only on the pages that are ways into the desk, **scripture
  pages (chapters and chapter intros), home and /read.** On those, either (a)
  everything stays as now (the header link), (b) home stays as now, scripture
  pages put it **where the old "Switch to Read View" pill sat**, and on /read it
  takes that design and sits **beside the verse picker, the two centered
  together on one row**, or (c) a better third. This would change rule 10's
  "the header's Notebook buttons are links to /desk on every page" (BVJ,
  2026-10-30), so that rule and the header's `data-desk-toggle` wiring move
  with it. It also meets 8b (the Read View button and the /read card become
  ways into /desk, and E33's card heading) and the chapter-carrying link
  (8a). To do it: mock the three at the real widths (the toolbar has a fixed
  floor, and the desk is a computer tool, so the phone toolbar rules don't
  apply), then decide. **Mocked (2026-11-06)**, (b) at 1366px on John 3 and
  /read: on a chapter, "Open in the Study Desk" ("Study Desk" where the
  toolbar is tight, as the old pill shortened) fills the toolbar's right end,
  empty since the preview hid "Switch to Read View", and links to /desk at that
  chapter; on /read a "Study Desk" pill matching "Go to passage ▾" sits beside
  it, the two centered on one row; the header's floating link goes from both.
  (c) was offered too: "Study Desk" in the header's own nav row on every page.
  **Decided (BVJ, 2026-11-06): (b).** Home keeps the header link; scripture
  pages (chapters and intros; an intro has no right-hand toolbar slot today, so
  it gets one) and /read take the toolbar pill; every other page has no Study
  Desk button. Rule 10's "links to /desk on every page" changes with it.
  **Built (2026-11-06).** The header's Study Desk link is on the home page
  only (SiteHeader's `deskLink`, which Layout sets for `/`; the `deskPlace`
  prop is gone). Chapters and intros have "Open in the Study Desk" ("Study
  Desk" where the old pill shortened, the icon alone on the compact toolbar)
  in the toolbar's right slot, in the Read View pill's classes, linking to
  `/desk/?place=<book>-<chapter>` (chapter 1 on an intro, as the Read menu's
  footer does). /read has a "Study Desk" pill beside "Go to passage"
  (`.read-menu__desk`, through ReadMenu's new slot), linking to `/desk/`. Both
  show only under `html[data-desk]`. /sheets keeps "Edit on the Study Desk";
  /notebook has no link of its own back to /desk (it opens from the desk's
  title menu in a new tab). Checked in the Browser pane at 1366px on John 3,
  Romans's intro, /read and home. Status: **built.**

- **E51, rough: the Share this sheet dialog needs a close × in its corner, and
  its "Close" button should say "Cancel".** BVJ (2026-11-06), on /sheets.
  Status: **done 2026-11-06**: the shared panels' round × (`lit-panel__close`,
  named "Close") in the dialog's top right corner, and "Cancel" in the button
  row; both close it (`openShareDialog`, `sheet-page.js`).

- **E52, rough: on /sheets the header's buttons overlap the toolbar.** BVJ
  (2026-11-06), with a screenshot. Over 1100px the header's search, Aa and
  Study Desk buttons float below READ NOW, out of the header's flow, and the
  sheets page left them no room. Status: **done 2026-11-06**: `.sheets-page`
  takes 3.5rem of top padding over 1100px (`sheets-page.css`), as the
  notebook page's own padding does.

- **E53, gap: no way to read a book's introduction on /desk.** BVJ
  (2026-11-06), noticed while weighing E50. The LIT pane shows chapters only:
  its passage field takes "John 3", its arrows step chapter to chapter, and an
  intro found in the Search pane opens in a new tab (rule 13). So a reader at
  the desk who wants Romans's introduction beside Romans 1 has to leave the
  desk for it. **To think through with BVJ** (this conversation): where an
  intro shows (the LIT pane itself, as the site's Previous/Next treats it as
  the page before chapter 1, or a pane kind of its own), how a reader asks for
  one (the passage field taking "Romans intro", the arrows stepping back from
  chapter 1, a line in the pane's menu, Search's intro results opening in a
  pane), and what the panes beside it do while it shows (This verse, My Notes,
  the Greek and the Footnotes have no verse to follow in an intro). (The entry
  first said an intro has footnotes of its own; none of the 27 has, though their
  scripture references are linked.) **Decided by BVJ (2026-11-06), taking
  Claude's recommendations, with the pane named "Book Intro":**
  1. *A pane kind of its own*, "Book Intro," that follows the book the leading
     LIT pane is in (switching as the LIT crosses into the next book) and keeps
     one book with "Stay here." The LIT pane's place stays a verse, so the other
     followers, a moving bookmark and `?place=` meet no new state, and nothing
     in the record format changes.
  2. *Ways in*: the pane menus (Show in this pane, Add pane); a Search pane's
     intro result (a plain click shows it in a Book Intro pane, opening one
     beside the search where there is room, and moves the LIT to the book's
     chapter 1 unless it is in that book; the small link beside the row opens
     the page in a new tab); and an introduction page's "Open in the Study
     Desk" pill (`?place=romans-1&intro=romans`, a pane opened only where the
     width holds it, as `?sheet=` does). Not the LIT's arrows, and not "Romans
     intro" in the passage field.
  3. *A scripture reference in it moves the LIT pane* on a plain click, and the
     pane keeps its book while the LIT shows the passage it sent (1 Timothy's
     introduction cites Matthew 5:44). Any other click on a link opens a new
     tab. A draft introduction (Luke, Acts, Revelation) says it isn't ready yet.
  Status: **built 2026-11-06** (`claude/desk-e53-book-intro`): `intro-pane.js`,
  `showIntroIn` in `desk-layout.mjs`, `introPath`, `stepBook` and
  `parseIntroParam` in `desk-passage.mjs`, the `intro` result type and
  `introMoveMessage` in `desk-search-pane.mjs`, the pill in
  `ScriptureLayout.astro`, the styles in `desk.css`. No record or format
  change; a layout saved with the kind reads back in an older copy of the page
  as "needs a newer copy." **The pane is gone** (BVJ, 2026-11-19, E173), to
  make room for a Collections pane.

- **E54, bug: Greek copied from the Greek tab pastes into a sheet as only its
  spaces, commas and verse numbers.** BVJ (2026-11-06): selected in the Greek
  pane, Ctrl+C, then Ctrl+V in a sheet; the same clipboard pasted into Word
  whole. Each Greek word (and each text-critical sign) is a `<button>`, so it
  can be clicked for its details, and the sheet's paste cleaner
  (`pastedSheetHtml`) drops a button with what it holds, on purpose, so a
  pasted web page's controls never land as text. Word ignores the tag. Status:
  **fixed 2026-11-06** in the Greek tab, not the cleaner: `tab-greek.js` writes
  the clipboard itself on a copy inside the tab, the buttons turned to spans
  keeping `lang="grc"`, the screen reader's "Verse " left out, and plain text
  with a space after each verse number and a blank line between paragraphs. A
  test in `desk-sheet-paste.test.js` holds that shape through the cleaner.
  **BVJ confirmed it in Chrome (2026-11-06).**

- **E55, bug: a list in a sheet prints as plain lines on /sheets.** BVJ
  (2026-11-06), with a screenshot: a question's bulleted list ("here?",
  "there?") and its answer's numbered list ("one", "two", "three") showed with
  no bullets or numbers. The editor's list buttons (`execCommand`) can build
  the list inside the paragraph the caret was in, which the page serializes as
  `<p><ul>…</ul></p>`. The sanitizer (`sanitizeSheetHtml`) read that as a list
  nested in a paragraph and flattened it into the paragraph's lines
  ("here?<br>there?"), so the list was lost when saved; the editor kept
  showing bullets until the sheet was reloaded. Status: **fixed 2026-11-06**:
  the sanitizer's parse now ends an open `<p>` where a block starts, as an HTML
  parser does (`CLOSES_P`), so the list is saved as a list. No saved record
  changes (the old reading never wrote a list inside a paragraph), and the
  format's output rules are untouched. Lists saved before the fix were already
  flattened and need to be made again. Checked in the browser with the
  toolbar's button in a question, and in `test/desk-sheets.test.js`.

- **E56, rough: a sheet's parts don't say how to use them.** BVJ
  (2026-11-06): the Question part's question and answer fields need ghost text
  saying what each is for; then a pass over every part. Claude's finding: the
  Question part already had ghost text, but it shows only while a field is
  empty, every template fills its questions in, and the two editors look
  identical with no visible name (only an accessible one). Decided (BVJ,
  "Build as proposed"): a visible label "Answer (leader’s version only)" above
  the answer's editor (`aria-hidden`, since the editor's own name says it);
  ghost text "A question for the group, such as “What surprised you here?”"
  and "Optional. An answer or notes for you as leader. It prints only on the
  leader’s version."; Your text's "Write here…" became "A heading,
  instructions, a prayer, or anything else to print."; and a passage's empty
  Blanks note says how to make one with the mouse ("Select words in the
  passage, then choose “Blank the selected words.” …"). Title, subtitle,
  Space to write, Key terms box, Page break and a blank's hint field were
  already clear and are unchanged. Nothing prints differently. Status:
  **built 2026-11-06** (`sheet-pane.js`, `sheet-lit.js`,
  `.desk-sheet__field-label` in `desk.css`); checked on /desk in light and dark.

- **E57, bug: the key terms box loses its box in a saved file.** BVJ
  (2026-11-06), testing Save as (E37): the box around the key terms printed and
  saved as PDF, but .docx, .odt and .rtf showed the terms with no rule around
  them. The document model (`desk-sheet-doc.mjs`) had no way to say "these
  blocks are boxed", so `readCopy` read the box's heading, list and note as
  ordinary blocks, and Copy lost it too. Status: **fixed 2026-11-06**: a `box`
  block (`DOC_BOX`: 0.75pt, the site's ink, 8 by 10pt of padding) holds the
  heading, the list and the note, the "Leader only" tag staying outside it as
  on paper; each writer draws it as a one-cell table ruled all round (Copy's
  HTML, .docx `w:tbl`, .odt `table:table`, .rtf `\trowd` with `\intbl`), the
  width of the text. **Spacing, from BVJ's look in Word (same day):** the box's
  heading kept a heading's space above it, so the top of the box was deeper than
  the bottom, and the box sat right against the line above it. The heading in a
  box is now `flush` (no space above, as `.sheet-copy__terms-title` has none),
  and 10pt of space goes above the box (`DOC_BOX.gap`; an exactly sized empty
  paragraph in .docx and .rtf, since a table takes no space above it, and the
  table's margin in .odt and Copy). The list's indent stays the documents'
  usual half inch, deeper than the page's. Copy's golden fixture changed on purpose for it. Checked
  in `test/desk-sheet-doc.test.js` and by rendering the three files through
  LibreOffice. In the same report BVJ found no template but Blank Canvas would
  add a key terms box: Bible study, Sermon and Class already hold one, and a
  sheet takes one, so the button is disabled with its reason only as hover text
  and for screen readers; Lectio divina has none. Not a bug (BVJ agreed).
- **E58, rough: a shared sheet's link reads as a string of random
  characters.** BVJ (2026-11-08), after sharing a sheet with BDR: the link
  carried a couple of hundred characters after the `#`, which read as a
  unique id taken to absurd lengths. It is the sheet itself (S8): the shared
  sheet as JSON, compressed and written in base64url, so nothing is stored
  anywhere and litbible.net never sees it. Measured the same day: a blank
  sheet makes a link of about 220 characters, a fresh template 530 to 740,
  a nine-part sheet about 560; a sheet heavy with typed text grows past that.
  Tighter encoding would shave a tenth at best, since the JSON is already
  compressed; the only real shortener is a hosted store (M14), which the
  record keeps for signed-in readers, and there is no sign-in yet. Status:
  **done 2026-11-08** (BVJ's choice: explain it): the Share dialog's note
  opens "The link is long because the whole sheet is in it," and the "Link
  copied" status says the same, so the length reads as the price of needing
  no server rather than as a glitch. The link itself is unchanged.
- **E59, gap: the Study Desk tour says nothing about sheets.** BVJ
  (2026-11-08): "the Desk tour should have at least one step about sheets,
  maybe more than one." The seven steps covered panes, following, the lock,
  the title menu, Add pane and Layout; a first-time leader left the tour not
  knowing the desk makes handouts, which Audit 5 (SH5-5) had found of the
  page itself. Status: **done 2026-11-08**: two steps. "Sheets" ends the
  first part, with a Sheets pane shown for the step (a column where there is
  room, else the My Notes pane turned to Sheets), and says what a sheet is
  and what it is for. "New sheet" follows "The title menu" in the second
  part: it runs "New sheet…" as the menu does, so a Sheets pane appears with
  its template chooser open and the card beside the chooser, and names the
  five templates; nothing is chosen, so nothing is made, and undoing the step
  takes the pane away. Both leave nothing behind, like every other step. The
  tour is nine steps; readers who finished the seven are offered the two as
  "something new in the tour." The title menu step now names a new sheet
  among the menu's items, and the offer says the tour shows sheets. Building
  the step found a race in "New sheet…" itself: with no Sheets pane open, the
  menu adds one and sends its event in the same tick, and the pane's own first
  list render, a microtask later, superseded the chooser's, so the templates
  stayed shut. The pane now leaves the screen to a request that came first.
- **E60, rough: a sheet's part drags only by its grip, and the gap's "Add"
  pill stays showing after use.** BVJ (2026-11-08), using the Sheets pane:
  the ⠿ grip in a card's corner was the only handle, and after adding a part
  from the gap between cards the pill stayed on screen until a click on an
  unrelated card. The pill was shown on `:focus-within`, and the passage
  form's × and the menu's Escape hand focus back to it, so a mouse user's
  close left it lit. Status: **done 2026-11-08**: the whole header drags
  (its buttons and the Leader only box keep their own job, and a press that
  doesn't become a drag leaves the card undraggable, so dragging across a
  part's text never carries the card off), the header's cursor says so, and
  the pill shows on hover, while its menu is open, or on `:focus-visible`,
  so keyboard focus still lights it and a mouse's doesn't. The help page
  says "Drag a part by its header." **Also (same report):** of the add bar's
  buttons only "+ For discussion" had a tooltip, and it ran too long to
  show whole. Each button now says in a short line what it adds, as hover
  text and as its description for a screen reader (`ADD_TIPS`), and For
  discussion's is "Gather your question notes on these passages into a
  section."
- **E61, wish: a template's Reading part should already offer the passage
  form.** BVJ (2026-11-08): the part "should already act as if the user has
  clicked the add passage on it." Its prompt sent the leader to the add bar
  or the LIT pane. Status: **done 2026-11-08**: on a sheet with no passage,
  the passage form (the one the gap's "Passage…" opens) is open under the
  reading part when the sheet is drawn, without taking focus or scrolling;
  a passage typed there lands after the part, as BA69 promised, and the
  form stays for the next. × or Escape closes it until the sheet is opened
  again. The prompt now reads "Type the reference in the form below, or add
  the passage from the LIT pane’s verse numbers."
- **E62, design: "+ For discussion" serves too few.** BVJ (2026-11-08), on
  reading its new tooltip: "The percentage of people who will have added
  notes, selected the question mark glyph, and then created a sheet, and
  wanted to use those notes to guide discussion is probably going to be
  really small. The options for sheets need to be more flexible than that,
  more useful to more people." Three ways were put: a chooser over the whole
  notebook, one button gathering every note, or dropping the button. BVJ
  chose the chooser. Status: **done 2026-11-08**: "+ From my notes…" in the
  add bar opens a list of the notebook's notes (any marker), highlights and
  pinned footnotes on the sheet's passages, in passage order (everything,
  newest first and capped at 60, while the sheet has no passage), each with
  a box to tick and the record's words under its reference; "Add N parts"
  brings them on in one change, so one Ctrl+Z takes them all back. A
  question note becomes a Question part, any other note or a pinned
  footnote Your text (the reference in bold, a footnote's words, then the
  note's), a highlight a passage of its verses (its chapter is read first,
  so part of a verse keeps its words). One already on the sheet is listed
  but can't be ticked (until E302, 2026-12-08: now it can, goes on again,
  and the bar says so). `src/lib/desk-sheet-from-notes.mjs` (pure, tested)
  took over `desk-sheet-discussion.mjs`'s overlap, order, escaping and
  limit rules, and that module and its tests are gone; nothing else read
  them. Bookmarks stay the passage form's business ("From my notebook"
  there), since a bookmark is a place, not words.
- **E63, wish: a tour for the Sheets.** BVJ (2026-11-09): "I think a third
  tour for Sheets is warranted, though it will likely be shorter. The other two
  may need updates at this point since things have developed." The desk tour's
  two sheet steps (E59) say what a sheet is and how one starts, and stop there;
  a first-time leader still left not knowing the parts, the passage and its
  blanks, or where printing and presenting are. Status: **done 2026-11-09**:
  eight cards in two parts, on /desk in a Sheets pane (`sheets/sheet-tour.js`;
  the steps are `SHEET_TOUR_STEPS`). "Making a sheet" shows the list, the
  template chooser, the parts, a passage added from the LIT pane's verse menu,
  its blanks and footnotes, and the add bar with "From my notes…"; "Using a
  sheet" shows how a sheet is printed ("Print or share…") and presented
  ("Present…"). **It writes nothing, not even
  its own sheet**: the layout is frozen as in the desk tour, and the sheet is
  the editor's new example mode (`setExample`, `endExample`), whose changes
  live in memory and are dropped when the tour ends, so even "Print or
  share…" and "Present…" save nothing. The passage is the leading LIT pane's
  chapter from the verse it is at. **Four ways in on /desk:** `?sheet-tour`
  (the help page links it), "Take the Sheets tour" at the foot of the Sheets
  pane's list, a link on the desk tour's "Sheets" card, and an offer in a
  window beside the Sheets pane the first time one shows. The seen list is
  `lit-desk-sheet-tour`, named in /privacy. **It runs on /sheets as well**
  (BVJ, 2026-11-09, after the first round on PR #522): since header C's Study
  menu and S12's ways in, a reader can meet the Sheets on the Sheets page
  first, so the tour acts on that page's list, editor and versions view; an
  offer there that sent readers to /desk was weighed and declined. One core
  (`sheets/sheet-tour.js`) takes a host, the desk's (`sheet-tour-desk.js`) or
  the page's (built in `sheet-page.js`, loaded only when the tour starts or is
  offered); the page's ways in are `/sheets/?sheet-tour`, a "Take the Sheets
  tour" button after the list's intro, and the offer. **The seen list is one
  for both pages** (BVJ's ask), so taking, postponing or declining the tour
  on either counts on both and a tour of new steps is offered once. The
  page's versions view can be drawn for an unsaved sheet (`demo` mode in
  `drawSheet`), which is how "Print or share" and "Present" show a sheet that
  was never written. The runner waits for a `finish` that returns a
  promise before it returns focus, since the page's redraw is async (TR7-9's
  second case). **The other two tours were
  adjusted in the same pass** (STUDY-DESK-AUDIT-7.md, TR7-1 to TR7-6, TR7-9): "New
  sheet" no longer counts five templates (there are seven), the title menu's
  card names full screen and the notebook page, the notebook tour's menu card
  names "Add to sheet," each /desk tour refuses to start over a running one,
  and the help page counts three tours.
- **E64, rough: the Sheets page's list has no Duplicate, Save as template or
  Delete.** BVJ (2026-11-09), from /sheets: "I noticed the /sheets page doesn't
  have the duplicate, save as template, and delete buttons. Shouldn't it?" E27
  kept the page read-only on purpose (it never wrote a record, and BVJ accepted
  that), but S12 gave it an editor and "New sheet…", so the reason was gone and
  nothing went back to the list. It didn't list the reader's own templates
  either, so one couldn't be opened or deleted there. Status: **done
  2026-11-09**: each sheet has the three buttons, in columns, and "My
  templates" follows the sheets, both drawn by the Sheets pane's own code
  (`sheetRow`, `ownTemplatesList` in `sheets/my-sheets.js`), so the two lists
  can't drift apart. A row's name stays a link (a sheet's versions; a
  template's editor, since it has no passages to print). Duplicate opens the
  copy in the page's editor with its title focused, as the pane does; Save as
  template redraws the list on the new template; Delete has Undo and Ctrl+Z.
  The page loads the rows by `import()` (`sheets/sheet-page-list.js`), since
  they bring the history, which a page opened to print or present has no use
  for, and `my-sheets.js` keeps its own `button` so drawing the list never
  loads the editor (`test/desk-sheet-page-list.test.js`). The list now
  redraws when a sheet changes elsewhere (another tab, or Undo), keeping focus
  on the row it was on.
- **E65, rough: a blank can't be taken off from the passage.** BVJ
  (2026-11-09), on a passage card in the Sheets: "No way to unselect text for
  blanking out. Undo works if you just blanked it, but what about later? How do
  you remove the “blank”?" The only way was the × beside the blank's row in the
  list under the passage, which a reader looking at the words never found.
  Status: **done 2026-11-09**: "Fill in the selected words" sits beside "Blank
  the selected words" and fills in every blank the selection touches (a blank is
  one unit; `blanksTouching`, `desk-sheet-lit.mjs`), and Enter on words the
  keyboard cursor holds that are already blank fills them in instead of
  refusing. The row's × gained a "Fill in again" tooltip, and the empty note,
  the keyboard hint and the help page say all three ways.
- **E66, wording: "Your text" on every text card.** BVJ (2026-11-09): "The
  “Your text” on every card in Sheets is confusing. It would only make sense if
  it was as opposed to something else, but they all say it." The name was meant
  against the LIT's Passage, but every sheet is the leader's words except its
  passages, so the contrast never showed. Status: **done 2026-11-09**: the part
  is "Text" in the card's header, the add bar, the gap's Add menu, the field's
  accessible name, the announcement and the help page. No record changes (the
  type is `text`).

**The conventions pass of 2026-11-10** (E67 to E78. BDR, after using the
preview, said it "needs to adhere to some established 'humans will be using
this' design conventions. I got lost very easily," with more recommendations
to come; E67 is BDR's example. BVJ then asked Claude to research current
conventions and suggest improvements, sitewide, changing nothing. **Every
entry below was a proposal; BVJ asked for all twelve to be started
(2026-11-10), and each entry's status says what was built.** E67, E68, and
E72 each reverse a call BVJ had made, named in the entry. How it
was done: two research passes, then a walk through Chapter View, the
Notebook, /desk, /sheets, and /notebook on `main` at `9431deb9`, at 1440 by
900 and at phone width. **How far to trust it:** the general conventions come
from pages that were opened and read, listed below. The comparison with other
Bible tools is thin: only Bible Gateway's, Blue Letter Bible's, and STEP's
help pages opened; what is said of Logos, Sefaria, YouVersion, Olive Tree, and
Kindle is from search summaries and general knowledge, and no published
usability study of any of them was found. Material 3's and Apple's own
guideline pages would not load. BDR's further recommendations take the next E
numbers as they arrive.)

Sources, by the short names the entries use:
[APG button](https://www.w3.org/WAI/ARIA/apg/patterns/button/),
[NN/g state switch](https://www.nngroup.com/articles/state-switch-buttons/),
[Android icon buttons](https://developer.android.com/develop/ui/compose/components/icon-button),
[NN/g hidden navigation](https://www.nngroup.com/articles/hamburger-menus/),
[NN/g new tabs](https://www.nngroup.com/articles/new-browser-windows-and-tabs/),
[Microsoft menus](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus),
[NN/g icons](https://www.nngroup.com/articles/icon-usability/),
[NN/g tooltips](https://www.nngroup.com/articles/tooltip-guidelines/),
[NN/g overlays](https://www.nngroup.com/articles/mobile-instructional-overlay/),
[WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html),
[WCAG 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html).

**Already in line with convention, so nothing is proposed:** the undo bar in
place of "Are you sure?" dialogs, empty states that say what to do next, the
pane menu's one-line description of each kind, the Keyboard switch for
single-key shortcuts, the Move menu beside pane dragging, tabs that mark the
selected one two ways, and the verse numbers' and footnote letters' enlarged
tap areas (`global.css`, never under 24px).

- **E67, rough: the footnote's pin shows what a press will do, which reads as
  its state.** BDR (2026-11-10), relayed by BVJ: "When active it shows a
  slashed pin, and no other change to button. So it is showing 'what will
  happen if you touch this' which simultaneously suggests 'this is not
  pinned.'" BDR's fix: let the button show its state, filled or empty, and
  never a slashed pin. Today's button is what E18 specified (`pins.js`,
  `ICON_PIN` and `ICON_UNPIN`; the name flips between "Pin footnote a" and
  "Unpin footnote a"; no `aria-pressed`), so **taking this reverses E18.**
  What the sources say: APG button allows either a constant label with
  `aria-pressed` or a changing label without it, so today's button is
  accessible and the trouble is for the eye. Android icon buttons shows a
  toggle filled when selected and outlined when not. NN/g state switch accepts
  an unlabeled icon that shows the next state, but names that lone icon as
  the ambiguous case. The pane lock (E21) already shows its state (a closed
  lock, `aria-pressed`, a fixed name), so the desk's two toggles disagree.
  Proposal: one thumbtack, outlined when not pinned and filled and tinted
  when pinned, named "Pin footnote a" with `aria-pressed`, in the popover,
  the Footnotes list, and This verse. My Notes' rows keep the word "Unpin,"
  which is a command on a list of pinned things. The lock takes the same
  pressed tint: an open and a closed lock differ by a few pixels at 14px, and
  its tooltip flips to the action ("Follow the LIT pane") while its name
  stays "Stay here." Status: **done 2026-11-10** (BVJ: “Start E67 to E78”), as
  proposed: one thumbtack, outlined, then filled and tinted green while
  pinned, always named “Pin footnote a” with `aria-pressed`, wherever a Pin is
  drawn; My Notes' rows keep “Unpin.” The lock takes the same tint, and its
  tooltip now says its state (“Stay here (on)”), not the press to come. This
  reverses E18's struck-through glyph.
- **E68, rough: on /desk every command is behind a menu.** Claude's pass
  (2026-11-10). Add pane, Layout, New sheet, Print, Display options, the tour,
  and Help are all under the page title, "Study Desk ▾", and the site's own
  navigation is under the hamburger, so a first look at the page shows panes
  and no commands. NN/g hidden navigation measured this on desktop: hidden
  navigation was used in 27% of cases against 48% to 50% for visible, and
  people were at least 39% slower. Proposal: a slim row of worded buttons
  under the header (Add pane, Layout, New sheet, Print, Help), the title menu
  keeping the rest. **This reverses E15's choice:** BVJ picked "everything in
  the title" from three mocks (2026-11-02), and this is close to the second,
  the menu added with the bar unchanged. Status: **done 2026-11-10**:
  `command-row.js` draws Add pane ▾, Layout…, New sheet…, Print… and Help (new
  tab) under the header, and the title menu keeps Display options, Full
  screen, My Notebook page, Take the tour and feedback. The Layout and Print
  windows hang under their own buttons and give focus back to them. The desk
  tour's “The title menu” card became “The commands” (`since: "e68"`, so it is
  offered again). This reverses E15.
- **E69, rough: a pane's header doesn't say what it is showing.** Claude's
  pass (2026-11-10). The header is the kind ("My Notes ▾"), the lock, and ×.
  That a pane follows the LIT pane is carried by the lock glyph alone, and
  the passage it is on shows only where the pane's body happens to name it;
  an empty My Notes names none. Logos marks linked panels with a link-set
  letter and Sefaria's side panel is opened from, and headed by, the passage
  (search summaries, not opened pages). Proposal: a following pane's header
  carries the passage in muted type ("My Notes · John 3"), and a pane that
  stays put carries its own. Check each follower kind before building, since
  This verse and the Greek already open with the passage. Status: **done
  2026-11-10**, scoped by the check the entry asked for: This verse, Greek and
  Footnotes name their passage in their passage bar, and Book Intro its book
  in its own, so only My Notes lacked one. Its header now names its chapter in
  muted type after its name (“My Notes John 3”), the followed chapter or the
  one it stays on.
- **E70, wording: the notebook page has four names.** Claude's pass
  (2026-11-10). "My Notebook" in the header's Study menu (`SiteHeader.astro`),
  "Notebook" as the page's heading (`notebook.astro`), "My Notebook page" in
  the title menu (`title-menu.js`), and "Open the notebook page" in the
  Settings tab (`panel.js`). The verse menu's group is also headed "My
  Notebook," and the panel is "the Notebook" (the naming rule in the desk's
  CLAUDE.md, BA138 and BA139), so a newcomer meets one word for a panel, a
  page, and a menu group. Proposal: one name for the page, used in all four
  places, chosen by BVJ. Status: **done 2026-11-10**: BVJ chose “My
  Notebook.” The page's title and heading, the title menu, the Settings
  tab's link (“My Notebook · My sheets”), the commands window (“Open My
  Notebook”), the help page, and the tour card all say it; the header's
  Study menu already did. The panel stays “the Notebook” and the tab “My
  Notes.”
- **E71, rough: a link that opens a new tab doesn't look like one.** Claude's
  pass (2026-11-10). In the Sheets pane, "Present…", "Print or share…", and
  "Open on its own page" open new tabs, as do the title menu's "My Notebook
  page" and "Help for the Study Desk." Each says so in its accessible name or
  tooltip, and nothing says so to the eye. NN/g new tabs accepts new tabs
  from a hub the reader will return to, which the desk is, and asks for a
  visible signal first. Microsoft menus keeps the ellipsis for a command that
  needs more information before it acts, so "Present…" reads as "a dialog
  follows." Proposal: the LIT pane's "Open on its page" glyph
  (`OPEN_PAGE_ICON`) after each of these labels, and the ellipsis kept only
  where a window or chooser opens (Layout…, Print…, New sheet…). Status:
  **done 2026-11-10**: the open-page mark (`newTabMark` in `glyphs.js`)
  follows “Print or share,” “Present,” and “Open on its own page” in the
  Sheets pane, “My Notebook page” and the feedback line in the title menu, and
  Help in the command row. “Print or share…” and “Present…” lost their
  ellipsis; Layout…, Print… and New sheet… keep theirs. The Sheets tour and
  the help page follow, and the Sheets tour's page card named “Done,” which is
  “Close” since #534, so that was corrected too.
- **E72, rough: icon-only buttons explain themselves only through `title`.**
  Claude's pass (2026-11-10). The Notebook's lamp (Open the Study Desk), the
  popover's pin and add-note glyphs, the pane lock, a sheet part's arrows,
  and the phone toolbar's Read View glyph have no words. Where one has a
  tooltip it is the browser's own (`title`, set about 80 times in
  `src/scripts/`), which never shows on keyboard focus or on touch and is
  slow on hover; a sheet part's arrows have none. NN/g icons
  finds only a few icons universally read (home, print, the magnifier) and
  recommends a visible label; NN/g tooltips asks that a tooltip show on focus
  as well as hover; WCAG 1.4.13 sets what a custom one must do (dismissible,
  hoverable, persistent). Proposal: one shared tooltip for icon-only
  controls, shown on hover and focus, and words beside the glyph wherever
  there is room (the Footnotes list's pills, a wide pane's header). **Words
  beside the glyph would reverse part of E18, E21, and the 2026-11-06 change
  of "+ Note" to a glyph,** which chose glyphs for quiet; the tooltip alone
  reverses nothing. Status: **done 2026-11-10**: `src/scripts/tip.js`
  (`setTip`) is the shared tooltip: on hover after 350 ms and at once on
  keyboard focus, never on touch, dismissed by Escape, hoverable, and
  `aria-hidden` (the name already says it). It is on the Notebook's lamp and
  Minimize, the popover's Pin and Add a note, This verse's add, the pane lock,
  × and flag, and a sheet part's ↑ ↓ ×. Words beside the glyph: “Pin” and
  “Note” in the Footnotes list, the Footnotes pane and This verse (the list
  still picks row, “⋯”, or inline by measuring, and kept row at 1440 by 900),
  and “Stay here” beside the lock in a pane header wider than 26rem. The
  popover keeps glyphs alone. The phone toolbar's Read View glyph is
  unchanged: a finger gets no tooltip, and F3's one-row toolbar has no room
  for its word. The words reverse part of E18, E21, and the 2026-11-06 glyph
  for “+ Note.”
- **E73, rough: an offer opens over a task.** Claude's pass (2026-11-10). Two
  cases seen. The app announcement opened over /notebook/:
  `announcement-gate.js` keeps it off scripture, /desk, and /sheets
  (`SCRIPTURE_SURFACES`) and off /apps and /privacy (`SUPPRESSED_PATHS`), and
  /notebook/ and /desk/help/ are in neither. And the Study Desk tour's offer,
  at the top right of /desk, covered the My Notes pane's lock and × (three
  columns at 1440 by 900). NN/g overlays, a study of phone apps, found people
  dismiss an instructional overlay quickly and remember little of it.
  Proposal: add `[data-notebook-page]` and
  the help page to the gate; open the tour offer clear of any pane header
  (the bottom right), or lead with the quiet line the title menu already
  has. Status: **done 2026-11-10**: `/notebook` and `/desk/help` are in
  `SUPPRESSED_PATHS` (paths, since `[data-notebook-page]` is on the page for
  everyone); the Study Desk tour's offer opens at the bottom right of the
  panes, and the Sheets tour's on /desk sits level with its pane's foot, clear
  of the next pane's lock and ×.
- **E74, rough: the first pin opens the Notebook and re-wraps the text.**
  Claude's pass (2026-11-10). In the preview's own browser profile, where the
  "kept in this browser" card had never been answered, pressing Pin in a
  footnote's popover expanded the minimized Notebook, and the text re-wrapped
  under the open popover (the column narrows from 52 to 48 while the Notebook
  is expanded). Seen once, and the cause was not
  traced (the first-use card is the likely one). A small press that moves the
  whole page is a surprise; the conventional answer is a quiet confirmation
  where the reader is looking, as the undo bar gives for an unpin. To settle:
  whether the first record should expand the Notebook at all, or the tab
  should carry a mark until the reader opens it. Status: **done 2026-11-10**
  (BVJ took Claude's recommendation): the first record no longer opens the
  Notebook. It puts a green dot on the tab and the header's toggles (named
  “New: where your notebook is kept” to a screen reader) until the Notebook
  is opened, and the undo bar offers “Open the Notebook,” which opens it
  on My Notes, where the card is. When the bar already holds an undo, the
  offer is left out and the dot alone remains. The dot is Highlight in
  forced colors. The
  cause, as traced: it was the first-use card: the first record a visit
  writes while “kept in this browser” is unanswered fires `store.onEntry` in
  `first-use.js`, which calls `reveal()`, and `revealPanel()` in `panel.js`
  opens the Notebook so the card is met (once per page load). Opening it takes
  the column from 52 to 48, so the text re-wraps under the popover. Once the
  card is answered it never happened again, which is why BVJ's own browser
  didn't show it.
- **E75, rough: the Notebook's Settings tab has no order to it.** Claude's
  pass (2026-11-10). In one run it holds three checkboxes and a two-way
  choice (the marks), "Hide my marks," a Print… button with a line of help,
  links styled unlike one another ("Notebook actions" and "Take the tour"
  underlined; "Open the notebook page," "My sheets," and "Help" not), the
  reminder checkbox, where the notebook is kept, the
  feedback link, and "Ask this browser to keep it." Proposal: three small
  headings (Show, Keep and print, Help) and one link style. Status: **done
  2026-11-10**: three headings, Show (the switches), Keep and print (Print…,
  the notebook page and My sheets, the reminder, where it is kept, “Ask this
  browser to keep it”), and Help (Notebook actions, the tour, Help, feedback),
  and one link style (the text green, underlined, regular weight). A page with
  no switches has no Show group.
- **E76, rough: Aa and the search button hang under the header.** Claude's
  pass (2026-11-10). **Sitewide, not the desk's:** above 1100px
  `.site-header__nav-tools` is positioned under "Read Now," outside the
  header's row (`global.css`), so the two utilities float over the top of
  each page. E52 was one symptom (/sheets' toolbar ran under them, fixed by
  padding the page), and /notebook pads itself the same way. The convention
  is utilities in the header's row, after the navigation. If BVJ takes this
  up it belongs in `FIXLIST.md`; it is logged here because this pass found it
  and E52 is its neighbor. Status: **done 2026-11-10**:
  `.site-header__nav-tools` sits in the header's row after Read Now, and
  /sheets' extra top padding (E52's) is gone. The row fits at 1101px and
  1440px with no sideways scroll. Logged in `FIXLIST.md` too.
- **E77, rough: a few controls are under 24px tall.** Claude's pass
  (2026-11-10), measured in the preview: the popover's Pin and "Add a note"
  are 32 by 20, a sheet's "Add a part here" is 55 by 22, and its minutes
  field is 59 by 23. WCAG 2.5.8 asks for 24 by 24, and these pass only by its
  spacing exception. E49 placed the Footnotes list's pills and did not set
  the popover's size. Proposal: a 24px minimum height on all three. Every
  other desk control measured on /desk was 24px or more. Status: **done
  2026-11-10**: every Pin and Add a note pill (the popover's now 32 by 24) and
  the Footnotes list's “⋯” are 24px tall at least, the gap's “+ Add” is 24px,
  and the minutes field 24px at least.
- **E78, rough: the verse menu is eight rows with the desk on.** Claude's pass
  (2026-11-10), **the least certain entry here.** Copy text, Share image,
  then under "My Notebook": Add a note, Add bookmark, Print, Add to sheet,
  Highlight, and Show in Notebook. Opened on John 3:3 it covered the header
  and part of the chapter's title, though it drags and has a ×. Reading apps
  are said to lead with highlight colors and a note and to keep the rest
  behind "more" (search summaries only). Microsoft menus asks for the most
  used commands first and groups of seven or fewer, which the menu meets. To
  settle from BVJ's and BDR's own use, not from this entry: which rows are
  pressed most, and whether Print and Add to sheet belong behind one "More"
  row. Status: **order settled by BVJ, nothing changed** (2026-11-10): “As far
  as the menu order, e-readers start with markup options yes, but I think LIT
  Bible users will be more likely to use the copy buttons.” Copy text and
  Share stay first. Whether Print and Add to sheet go behind one “More” row
  was not taken up and stays open.

**BVJ, 2026-11-10** (after the conventions pass)

- **E79, design: no more notes on a footnote.** BVJ (2026-11-10): “Let's
  actually remove the ability to add notes on footnotes,” and, asked
  whether to keep the ones already made: “I'm the only one using it so
  far. Any notes on footnotes can be deleted.” This reverses M11
  (STUDY-DESK.md). Status: **done 2026-11-10**, in PR #539:
  “Add a note” is gone from beside Pin in all four places (the popover a
  footnote letter opens, Chapter View's Footnotes list, This verse, and
  /desk's Footnotes pane), and with it the Footnotes list's “⋯” fold (E49's
  `more` mode), which existed only to hold two pills where one fitted; Pin
  now sits in the margin or on the note's line. Everything that showed,
  printed, noticed, named or placed a note on a footnote was deleted
  (`desk/footnote-notes.js`, `onFootnote`, `recordWhere`, the pin-style
  notice and Keep for notes, the margin and print placement beside a
  footnote, the “On a footnote” line in My Notes, the sheet and export
  forms). The footnote target is withdrawn from the format (kind 2): a
  note left from before keeps its `footnote` and `n` untouched and reads
  as a note on the verse that holds the letter, where BVJ can delete it.
  A Markdown copy saved before then still has its “Note on a footnote”
  entries refused rather than read as verse notes.
- **E80, bug: the Footnotes list had no Pin buttons until the Notebook was
  opened.** BVJ (2026-11-10): “The pin buttons on footnotes don't appear
  until a user clicks on the notebook tab at least once.” The buttons are
  the shell's (`pins.js`), and since the two-stage load (LG3-2) nothing
  brought the shell for a reader who only scrolled to the notes on a chapter
  with nothing kept. Status: **fixed 2026-11-10**: the first stage loads the
  shell when the chapter's Footnotes list comes within a screen of the
  window (`first-stage.js`, an IntersectionObserver), so the buttons are
  there on arrival by scrolling, “See in footnotes,” or a link to a note.
- **E81, design: Pin stays on the left of its footnote.** BVJ (2026-11-10):
  “I think the pin buttons should never move to the righthand side. They
  can condense by removing the word 'pin' if there's not enough room. The
  lefthand column should not be allowed to get narrow enough that the
  button with just a pin glyph won't fit.” This retires E49's `inline`
  placement. Status: **done 2026-11-10**: the Footnotes list has two modes,
  `row` (the thumbtack and “Pin”) and `glyph` (the thumbtack alone, where
  the margin is too tight for the word), both in the left margin. On a
  chapter the column keeps 38px on its left (`KEEP_LEFT`: the 54px the
  thumbtack needs, less the column's own 16px of padding) whatever the
  Notebook or the reader's dragged widths ask, so at the default font and
  size the expanded Notebook floats below about 935px where it was 897px.
  Where the window itself leaves less than that with nothing moved (a
  narrow window, a large text size), the Footnotes list is indented by
  what is missing, so Pin is still on the left and inside the window
  (Claude's call, since nothing else keeps it left there).
  History moved from the desk doc: until E79 "Add a note" sat beside Pin and
  a `more` mode folded the two behind a "⋯"; until E81 a tight margin put Pin
  on the note's line (`inline`).
- **E82, design: Pin shows only for the footnote the reader is at.** BVJ
  (2026-11-10): “I don't like how cluttered the page looks with all those
  pins buttons running down the column beside the footnotes… What if the
  pin buttons were invisible until the mouse hovers or focus is on either
  the button or the footnote row? When pinned, the active button could
  persist.” Two mocks were shown: only the row under the pointer, or the
  whole list faintly while the pointer is in it. BVJ chose the first. A
  bare thumbtack above the column as a clue was BVJ's own doubt (“That last
  part may not be a good idea”) and was left out: it would look like a
  control and do nothing. Status: **done 2026-11-10**, in `desk.css` alone:
  in Chapter View's Footnotes list a Pin is drawn only while the pointer is
  over its footnote or the button, while focus is on or in the footnote
  (so Tab still reaches every Pin, and “See in footnotes” shows the one it
  lands on), for a footnote a link landed on, and always once the footnote
  is pinned. The popover's Pin, This verse and /desk's Footnotes pane are
  unchanged, and they, the tour and the help page are how a reader who
  never points at the list learns of pinning.
- **E83, bug: the text-width line covered the right edge of a footnote's
  Pin.** Found by Claude while checking E82 (2026-11-10): with the Notebook
  expanded, the line dragged to set the text's width started 6px outside
  the column and was 18px wide, so it lay over the last 8px of every Pin in
  the Footnotes list, and a click there opened the line's menu instead of
  pinning. BVJ: “make the small fix.” Status: **fixed 2026-11-10**: the
  line is 12px wide and lies wholly inside the column's left padding,
  between Pin and the text (`TEXT_HANDLE` in `desk-margin.mjs`, held to
  both by a test).
- **E84, design: a sheet says what its template is for.** BVJ (2026-11-10):
  “when I'm trying to use them, I have a hard time conceptualizing it as a
  whole because it's spread out and the shape of it is not immediately
  clear,” and, of the place: “in the sheet editor, not the template list.”
  A first mock reused the chooser's one sentence; BVJ: “the description
  needs a bit more. Just a list of its parts is helpful but not as much as
  I'd hoped.” So each built-in template has a second, longer text (`about`
  in `desk-sheet-templates.mjs`): who it is for, how a session with it
  moves, and what lands on the page. The chooser keeps its short line (the
  parts line dropped on 2026-11-08 stays dropped). Status: **built
  2026-11-10**, for review. The editor shows it dimmed between the
  subtitle and the first part, with a × that hides it **on that sheet**
  (BVJ: “per sheet”), remembered in the notebook's own settings in this
  browser (the store's meta value `sheetAboutHidden`), so nothing is added
  to the sheet record, a share, or /privacy's list of keys. It never
  prints, copies, shares or presents. Two things Claude decided in the
  building, for BVJ to confirm: (1) **it shows only while the sheet still
  has the template's parts**, in order, by type and heading
  (`templateAbout`); typing in a part and adding passages keep it, while
  adding, removing, moving or renaming a part takes it away, and Undo
  brings it back. A sheet keeps only its template's id, which a sheet made
  from one of the reader's own templates carries too, so the id alone
  would have shown “three questions” over a sheet with none; (2) the
  trailing “Change, move, or remove any part,” which BVJ was undecided
  about, is left out, the paragraph being long enough. Blank canvas has no
  description. The wording is Claude's; “needs no expert in the room” and
  “suits a new group, or one where few people speak” (Swedish method) are
  characterizations for BVJ to check.
- **E85, bug: a blank's “traditionally …” hint, and the key term card on
  every chapter page, named the entry's word for every word of its family.**
  BVJ (2026-11-10): “the blanks on key terms with hints doesn't really work.
  The hints are just the primary gloss of the traditional rendering of a
  Greek word, but words are rendered differently in different places, and
  it's also not responsive to part of speech.” A glossary entry governs a
  family of Greek words and names one (`traditional: Faith`, `greek:
  pistis`), and that pair was printed under, and on the card of, every
  marked word: “traditionally faith” beneath “trusted,” which renders
  *pisteuo*. **Measured over the 4,405 marked words in the text**: 66% sit
  on the Greek word their entry names; 31% on another word of its family
  (*pisteuo* 196, *aphiemi* 146, *sozo* 94); 3% in a verse holding two
  family words that differ. Of the first group, about 1 in 9 sit where a
  literal traditional translation (the Berean Interlinear) prints another
  English word than the glossary's (holy/“saints” 39, soul/“life” 19,
  Gentiles/“nations” 20). So about 4 hints in 10 misfit. BVJ's own example,
  sarx as “people,” is of that second kind, and shows why no rule settles
  it: at Luke 3:6 and Galatians 2:16 the Berean keeps “flesh,” BVJ's own
  notes say “Traditionally, ‘all flesh’” and “‘flesh,’” and “people” is the
  NIV's. **Decided** (BVJ, 2026-11-11, “Yes, both”): fix the word family
  now, on the sheets and the card together; the per-verse word is set aside
  (below). Status: **built 2026-11-11, for review.**
  - **What it does.** `LEMMA_WORDS` (`scripts/lib/glossary-lemmas.mjs`)
    gives each of the 125 Greek words the 47 entries govern its own
    traditional word and Latin spelling. At build, each mark in a page's
    term data is stamped with the family words its verse holds, read from
    `public/greek/text/`; only the choice among the owner's own words goes
    on the page. `src/lib/term-words.mjs` is the one rule both readers
    share. **The card** reads “Traditionally believe · Greek pisteuo” on
    “trusted.” For every reader, 1,888 of the 4,405 cards (43%) now read
    differently: 1,441 name another word, 186 only lose the glossary's
    “[1]” or “[2]” (“good [1]” on *kalos*), 138 only gain a capital
    (“Gentiles,” “Satan”), and 123 list candidates (next bullet). **A
    sheet's** “traditionally …” hint is the blank's own word; the Blanks
    list has a row for each traditional word a term's blanks render; “My
    own hint…” starts from that word, selected; and the Key terms box
    lists the words its passages actually hold (“trusted, traditionally
    believe, pisteuo”). The give-away checks follow, which also catches
    what they missed: a footnote reading “Traditionally, ‘believed’”
    beside a blank on “trusted” was not flagged while the telltale was
    “faith.”
  - **A verse with several family words that differ** (115 marks, 2.6%,
    differ on the traditional word, and 8 more on the Greek alone; Romans
    3:26 has *dikaiosune*, *dikaios* and *dikaioo*): nothing says which
    the rendering renders until alignment phase 2 links words, and nothing
    guesses. **The card names each**: “Traditionally faith or believe ·
    Greek pistis or pisteuo.” It first kept the entry's own pair there,
    which named a Greek word the verse doesn't hold in 16 of the 123
    (“Greek dikaiosune” on “just” at Galatians 3:11); the review below
    caught it. A sheet prints no hint, a new blank starts with none, and
    its menu offers each word (“traditionally righteous,” “traditionally
    justify”); the one picked is stored as the leader's own hint, so the
    record format takes no new field (STUDY-DESK-FORMAT.md, “blank,” says
    so for the apps), and it is read back as a pick: the menu shows it
    chosen, and present mode covers the blank with the word. A blank that
    already asked for the traditional word says in its row why nothing
    prints. Each such blank keeps its own row, since two in one verse can
    want different words, and the Key terms box lists both words for the
    verse.
  - **Hints that would be the answer.** The LIT keeps the traditional word
    in places (“faithful” 41 times, “unclean,” “demon,” “clean,” “spirit”),
    and there the corrected hint is the blanked word itself: 182 marks
    (172 where the word is the same, 10 where it is one side of a slash),
    where the entry's word was the answer in 101 before. A new blank there
    starts with no hint, and its chip says why; the menu still offers the
    word. The Key terms box on the participant's version follows: a
    traditional word that is itself a rendering left blank there goes with
    it (“______, pistos,” where it printed “______, traditionally
    faithful, pistos”). Only the word itself counts: “faithfulness” under
    “traditionally faith,” “the heavens” under “heaven” and “demons” under
    “demon” are left as they were, the first two being the contrast a hint
    is for. Claude's call, for BVJ to confirm.
  - **The words, for BVJ to confirm: they are Claude's draft.** Lowercase
    dictionary forms, with a capital where Bibles print one (Satan,
    Gentiles, Savior, Almighty, Baptist, Gehenna/hell, hell/Hades). The
    judgment calls: *hilasterion* “mercy seat” (from BVJ's own notes) and
    *hilaskomai* “make atonement/be merciful”; *baptismos*
    “washing/baptism”; *kakia* “malice”; *katharismos* and *katharotes*
    “purification”; *koinonos* “partner/partaker,” *koinoneo* “share,”
    *sunkoinonos* “fellow partaker,” *sunkoinoneo* “have fellowship with”;
    *sarkinos* and *sarkikos* “carnal/fleshly”; *eusebes* “devout”;
    *porne* “prostitute,” *pornos* “sexually immoral”; *nomikos* “lawyer”;
    *eleemosune* “alms”; *latreia* “service”; *psuchikos* “natural”;
    *akatharsia* “impurity”; *makarizo* “call blessed”; *hupokrinomai*
    “pretend.” **A slash offers two words where one would mislead**:
    *aphiemi* “forgive/leave” (a literal translation has it as “leave” 54
    times and “forgive” 46 of 143, and “forgive” alone stood on “leave
    your gift there,” Matthew 5:24), *charizomai* “forgive/grant,”
    *eusebeo* “worship/show godliness,” *anistemi* “rise/raise,”
    *blasphemeo* “blaspheme/slander,” *blasphemos*
    “blasphemous/blasphemer,” *exomologeo* “confess/praise,” *hagiasmos*
    “sanctification/holiness,” *dikaioma* “requirement/righteous act,”
    and *moichalis* “adulterous/adulteress.” Each was held against the
    Berean Interlinear's commonest word for the lemma.
  - **Also decided in the building, for BVJ to confirm.** (1) **The Key
    terms box follows**, though only hints and the card were asked for: a
    sheet hinting “traditionally believe” above a box reading “trusted,
    traditionally faith” would have contradicted itself. (2) **The Greek
    is spelled as the glossary spells it**, no macrons, u for upsilon. (3)
    The card no longer shows the glossary's disambiguator. (4) **The
    entry's own word still gives a blank away** beside the blank's own
    (“faith” in a question, beside a blank that is traditionally
    “believe”), and a phrase gives one away by its telling word, never by
    the verb that carries it (“mercy” for “have mercy”; a note saying
    “makes” flags nothing of “make atonement”). A footnote's flag names
    the word the note uses (“whose key term is traditionally ‘faith’”).
  - **Reviewed** by an Opus agent (2026-11-11), which read the list
    against the Berean's word in every marked verse and the code against
    its tests. Taken: the card's candidates; the entry's own word and the
    phrase rule in the give-away checks (`findLeaks` wanted the telltale
    as an exact run, so “commit adultery” had stopped flagging what
    “adultery” used to); the row's line for a stored traditional hint; the
    picked word in present mode; the capitals; and eleven of the slashes
    above. Declined: its objection to “worship/show godliness” (the ESV
    has it at 1 Timothy 5:4), and keeping both candidates as tells after a
    leader picks one (the pick settles it). Its count of 27 cards naming a
    word the verse lacks is 16 by Claude's.
  - **Found in the browser check, and fixed: renderings made of common
    words** (BVJ, 2026-11-11: “address all those issues”). The give-away
    checks pass over a list of common words, so that a note saying “that”
    flags nothing, and “just,” “very,” and “being” are on it. A blank on
    “just” (66 marked words), “very being” (30), or “being” (5) therefore
    had no word to be matched by: the participant's Key terms box printed
    “just” beside its own blank, and a note reading “Or ‘just’” printed
    unflagged. This is older than E85 (the list is phase 3h's) and showed
    when the test sheet blanked Romans 3:26. “Just” can't come off the
    list: 255 of the 5,768 footnotes say “not just” or “just as.” Two
    rules now, one function (`commonTells`, `desk-sheet-lit.mjs`). **In
    the Key terms box** a rendering is a term's word, never said in
    passing, so one made of common words is left blank beside a blank that
    is it or a form of it (“just” beside “justness,” either way round).
    **In a footnote** a common word counts only where the note sets it in
    quotation marks, which is how a note cites a rendering: “Or ‘is just’”
    gives away a blank on “just” or “justness,” and “it’s not just about”
    does not. A common word that only carries a blank's telling word tells
    nothing (“with” in “cooperate with,” “your” in “transformation of your
    mind”); the first draft flagged those, and a run over every footnote
    caught it. With every marked word of a chapter blanked, 30 notes are
    newly flagged, each citing “just,” “being,” or “very being”; a flagged
    note is left out until the leader decides, as any is. Present mode's
    key terms screen follows the box. Claude's rule, for BVJ to confirm.
  - **Not done, and why: the per-verse word.** “Holy” still stands where
    Bibles print “saints,” and *aphiemi* can only say “forgive/leave.”
    **Measured after the fix**, against the Berean Interlinear's word for
    that Greek word in that verse: 506 of the 4,281 marks with one family
    word (11.8%) still differ, beside the 115 left to a choice. By word:
    *kakos* “bad” 45 of 46 (“evil”), *hagios* “holy” 42 of 157 (“saints”),
    *aphiemi* 40 of 146, *psuche* “soul” 36 of 80 (“life”), *hupotasso*
    “submit” 34 of 38 (“subject”), *ethnos* “Gentiles” 31 of 95
    (“nations”), *charis* 19, *kalos* 17, *paraptoma* “transgression” 17
    of 19 (“trespass”), *pistos* 14, *sozo* 14. The honest fix is a
    “traditional here” word on each alignment
    record, decided in review in groups (“holy → saints, 39 verses”), with
    BVJ's footnotes and the Berean Interlinear as suggestions. Neither can
    supply it unattended: only 15% of marks carry a “Traditionally, ‘…’”
    note, and reading them by rule goes wrong (the note on “norms” at
    1 Corinthians 15:56 yields “sin”); the Berean would put another
    translation's choice on LIT sheets under the word “traditionally.”
    Licensing, checked 2026-11-11 at the publishers' pages: the Berean
    Bible is public domain since 2023-04-30 and reaches us through MACULA
    (CC BY 4.0, already credited on the Greek tab); the World English Bible
    is public domain too, but follows the Byzantine text and prints
    “assembly” and “Good News,” so it is the wrong yardstick. Open until
    BVJ takes it up.
  - **Noticed in the entries, reported and not changed** (they are BVJ's;
    fixing one means changing its line in the list in the same change, or
    `test/term-words.test.js` fails). **Six entries' `greek` names a
    different word than their `traditional` translates, or an inflected
    form.** The list keeps each spelling on that word's own line, so a
    mark on it shows it still, and a mark on another word of the family
    now shows its own: `devil-false-accuser` “diabolon” (the accusative of
    *diabolos*), `defiled-common` “koine” (the feminine of *koinos*),
    `salvation-liberation` “soterios” beside “Salvation” (*soteria*, whose
    marks now read “salvation · soteria”), `baptism-immersion` “baptizo”
    beside “Baptism” (*baptisma*; the verb's marks now read “baptize ·
    baptizo”), `forgiveness-letting-go` “aphiemi” beside “Forgiveness”
    (*aphesis*; the verb's marks read “forgive/leave · aphiemi”), and
    `trespass-shortfall` “paraptoma” beside “Transgression.” **Headwords
    that part from what Bibles print**, which the list follows because an
    entry's word must stand on its line: *kakos* “Bad” (“evil” in 45 of
    its 46 marked verses), *paraptoma* “Transgression” (“trespass” in 17
    of 19; “transgression” is *parabasis*), *hilasmos* “Atonement”
    (“propitiation” in both of its verses), *koinos* “Defiled/Profane”
    (“unclean” or “common” in 5 of 8), *hupotasso* “Submit” (a form of
    “subject” in nearly all of its 38), *ethnos* “Gentiles” (“nation” or
    “nations” in a third),
    *psuche* “Soul” (“life” in 45%), and *katharos* “Clean” (“pure” in 9
    of 17).
  - **Open, for BDR.** Nothing under `/api/` carries the per-word data: it
    is in each chapter page's term data, and the glossary feed has only
    each entry's one `traditional`. An app that printed a sheet's hints
    would need it served first (STUDY-DESK-FORMAT.md, “blank”).
- **E86, design: the template's description looks like a message from the
  app.** BVJ (2026-11-11): “The sheet description message that can be
  dismissed should be styled so that it's clear it's not just part of the
  sheet. Right now it shares the same background as the page. Style it more
  like the picture attached,” the picture being /sheets' “what prints”
  notice. Status: **fixed 2026-11-11**: E84's description (`.desk-sheet__about`
  in `desk.css`) takes that notice's look (`.sheets-page__leaks`): a tint of
  ink at 0.05, a 3px `--green-text` rule down the left edge, rounded right
  corners and padding, the × kept at the top right inside the box. Its words
  keep their size and wording. In forced colors, where a background draws
  nothing, the box takes a `CanvasText` outline with the thicker left rule.
- **E87, design: Leader only before the minutes.** BVJ (2026-11-11): “swap
  the location of the minutes field and the Leader Only checkbox.” Status:
  **fixed 2026-11-11**: each part's header tools now read Leader only, the
  minutes field, then Move up, Move down and Remove (`cardTools` in
  `part-cards.js`), in the tab order too. The Sheets tour's “Leader only…
  and the box beside it plans its minutes” already read that way.
- **E88, design: "Add an answer key" sits in the buttons' row.** BVJ
  (2026-11-11): “the link that pops up sometimes about including an answer
  key should be in the same row as the Edit, Save, print buttons, rather
  than appearing on its own row and shifting everything down.” (It is the
  checkbox on /sheets, shown on the leader's version only.) Status: **fixed
  2026-11-11**: `keyBox` moved from the Version, Paper and QR codes row to
  the end of `.sheets-page__actions` in `sheet-page.js`, after Share… and
  before the status line, so the tab order runs from the buttons to it.
  Hidden on the participant's version it keeps its place
  (`.sheets-page__keybox[hidden]` is `visibility: hidden`, which also takes
  it out of the tab order and from screen readers), so choosing a version
  never rewraps the row or moves the paper. A phone has none of these
  choices and is unchanged. Moved again the same day by E95, under Show QR
  codes.
- **E89, design: the Sheets' fields, cards and controls stand apart from
  the page.** BVJ (2026-11-11), of the list of sheets, the template chooser
  and the editor: “Several areas have fields, cards, and controls with the
  same color as the page background. That's not good styling.” An Opus pass,
  with license to decide (“It can make the changes it thinks are best”),
  limited at first to styling in those areas. Found: in the Sheets pane every
  part, field and form was the pane's own `#FAFAF8` (dark `#1d1d1f`), so a
  part was told from the pane by a 14% hairline alone; on /sheets the fields
  matched their cards; buttons, chips and the key terms box's buttons had a
  25% ink edge (about 1.6:1) or none (the quiet ones); the template choices
  and the list's rows were bare text between rules; the title and subtitle
  were a bottom line on the page's color. Status: **built 2026-11-11**, for
  review. Three layers, each a step apart from what it sits on (`desk.css`,
  “The desk's layers”; the rule is in `src/scripts/desk/sheets/CLAUDE.md`):
  **cards** (a part, each sheet in the list, the chooser, a form) with a
  hairline, `#FAFAF8` on /sheets' cream page and, in the Sheets pane, a step
  darker than the pane, `#ecebe8` (dark `#262628`); **fields** (title,
  subtitle, a part's text, minutes, the reference, a hint) white in light and
  `#161617` in dark, a surface the rich text colors are already checked on,
  each with `--field-border`; **controls** (every sheet button but the
  primary, the key term chips, each template choice) white in light, a
  lighter step in dark, with a `--field-border` edge, since white differs
  from `#FAFAF8` by 1.04:1. Three corrections from BVJ in review: a form
  inside a part was first inset in the page's color (“Having the passage
  card share the page background isn't right”), now the card's own; the
  Sheets pane's body was first the page's cream, so both homes matched (“the
  background of the sheets pane should match the other panes”), now a
  pane's color, with the pane's cards tinted, which BVJ chose from three
  mocks in the Browser pane (tinted cards; outlines only; outlines with
  tinted fields); and BVJ asked for the same control look on a sheet's
  versions view (Present, Print, Copy, Save as, Share…) and on /desk's
  command row (“I found more controls that take the page background
  color”), so a sweep for controls drawn in the color behind them also took
  in the passage field in each pane's bar and its “Stay here” lock. Measured:
  control and field edges 3.0:1 on the cream page, 3.4:1 on a pane's card
  and 3.9:1 on a raised card or pane in light, 5.0:1 or more in dark; text
  12:1 or more on fields and controls, dimmed text 5.2:1 or more on every
  surface. The template's description and the License card keep the “what
  prints” notice's look (BVJ: “should keep their current style”). Layout
  changes made for the new edges: the list's rows are separate cards 8px
  apart; in a narrow pane “Blank the selected words” and “Fill in the
  selected words” wrap whole onto lines of their own; and “+ Key terms box”
  and its “already on the sheet” are one group in the add row (BVJ: it
  “should always be to the right or directly below the control”), the one
  markup change. Left alone on purpose: the glyph buttons (↑ ↓ × ▾ ‹ › and
  the grip), which read by their glyph; the passage's words; the Add pill;
  the paper, present mode, the Share dialog, and the phone's shared sheet
  (`desk-sheet-view.css` is unchanged: the button rule is scoped in
  `desk.css`). Forced colors couldn't be emulated in the Browser pane; every
  card, field and control now has a border, which forced colors keeps.
  One card was missed: the question shown when a sheet is already open in
  another tab (“Continue here?”), drawn only when a second tab asks, had an
  edge and no fill, so it took the page's color (BVJ, 2026-11-11, with a
  screenshot). Status: **fixed 2026-11-11**: `.desk-sheet__ask` takes the card
  layer (`--desk-card`, `--desk-card-edge`), so it is `#FAFAF8` on /sheets'
  page and the pane's card color in the Sheets pane; the layers test holds it.
  A sweep of the Sheets' stylesheets for any other box with an edge and no
  fill found only forced-colors rules and present mode's tags.
- **E90, design: present mode's start screen shows one QR code.** BVJ
  (2026-11-11), on a sheet's start screen with four codes side by side:
  “Having several QR codes right next to each is not practical. Phones
  automatically scan the first one they contact,” and, when Claude
  recommended one code for the first chapter with the others named by their
  addresses: “Yes, address all those issues.” Status: **fixed 2026-11-11**:
  `ROOM_CODES_MAX` is 1, so `roomCodes` gives the first chapter's code and
  the rest in `more`. The screen draws that code larger (8em, it was
  5.2em) under "Scan to follow along," captioned with its chapter, and the
  line of addresses beneath names every chapter, beginning “Every chapter:”
  when the sheet reads more than one (`roomAddresses`). The presenter's note
  says “code” and, for several chapters, which one it opens. The title slide
  (PowerPoint, OpenDocument and the slides' PDF, which share `slideBoxes`)
  places one larger code and sits the title a little higher to make room.
  Paper is unchanged: a printed copy keeps a code beside each chapter's
  passage. No control for showing another chapter's code was added; that
  stays an undecided later step.
- **E91, bug: ← and → don't change chapter on /desk.** BVJ (2026-11-11):
  the Display tray lists the arrows as “Previous or next chapter,” and they
  work on scripture pages, “but it doesn't actually work with the LIT pane on
  /desk.” Cause: `keyboard-shortcuts.js` stepped only by Chapter View's
  Previous/Next links or Read View's `#ch-N` headings, and /desk has
  neither. Status: **fixed 2026-11-11**: on a page with the desk on and no
  Previous/Next of its own, ← → and `[` `]` send `lit:desk-chapter`, as `/`
  sends `lit:desk-search`, so the shared file still imports nothing of the
  desk. `desk-page.js` answers by pressing the passage bar's arrow of the
  pane holding focus (a LIT pane there leads already, since working in it
  makes it lead), else the leading LIT pane's, else the first following
  pane's when no LIT pane is open, and says the new chapter (“John 4”) for a
  screen reader. Past Matthew 1 or Revelation 22 the key is taken and does
  nothing, as the bar's disabled arrow does. The keys still stand down in
  the passage field and the other controls that own them, and with the
  Keyboard switch off. The help page's /desk section names the keys.
- **E92, design and wording: the blanks row.** BVJ (2026-11-11): in the
  sheet editor, “the ‘blank the selected words’ and ‘fill in the selected
  words’ buttons should be left-justified instead of spread out across the
  row,” and the row's label “seems vague and the latter two seem
  cumbersome.” Names were proposed by Fable (asked at BVJ's suggestion) and
  BVJ chose them: “Yes, rename them.” Status: **done 2026-11-11**: the
  buttons sit together right after the label (`.desk-sheet__lit-head`,
  `justify-content: flex-start`; a narrow pane still wraps them whole, E89).
  The label is “Fill in the blank,” naming what the row makes; the buttons
  are “Blank” and “Unblank,” plain opposites with no “selected,” since
  they act on the keyboard's word cursor too and their descriptions say
  “chosen.” Every other place that used “fill in” to mean taking a blank off
  says “unblank” now (the list's ×, a blanked key term's chip, the
  announcements, the keyboard hint), so “fill in” means only what the group
  does. The empty line puts the action first and names the key terms only
  where their row is drawn. The Sheets tour, its blanks step, and the help
  page follow.
- **E93, design: the sheet toolbar's link icon.** BVJ (2026-11-11): “The
  link icon is weird. It needs to be redesigned.” It was two half-drawn
  arcs on the diagonal, which read as a squiggle at 16px. Status: **done
  2026-11-11**: two open links joined by a bar, level like the toolbar's
  list and alignment icons (`ICONS.link` in `sheet-text.js`). Chosen from
  three drawn side by side at 16px and 48px; two whole links interlocked on
  the diagonal read well large but closed into a knot at toolbar size.
- **E94, design: the commercial check asks before a sheet leaves the
  page.** BVJ (2026-11-11): “I know we decided to have the commercial
  checkbox be a warning but not block, but maybe that should change.” S7's
  check showed only in the editor's License card, and the Sheets page,
  where Print, Copy, Save as, Share, and Present are, never mentioned it,
  so a sheet marked commercial could go out past every line of it unseen.
  Claude advised against a block (the box is the reader's own word, so a
  block stops only the honest, who would untick it and lose the guidance;
  the 50% is of the whole work, which one sheet may be a part of; and
  written permission allows more) and proposed a confirmation; BVJ chose
  it (“Yes, add it”). Status: **done 2026-11-11**: on the Sheets page, a
  sheet marked “This is for a commercial project” whose check finds
  anything beyond the terms asks first, in a dialog listing those findings
  in the License card's own words (`commercialFindings` in
  `desk-sheet-lit.mjs`, which the card now reads too), with a link to
  contact the LIT and one to the terms, and “Print anyway” (or Copy, Save,
  Share, Present) beside Cancel, which has focus. A sheet within the terms,
  or not marked commercial, is never asked. Going ahead holds for the page
  view until the counts change, so printing and then copying asks once. A
  failed count goes ahead, and a shared sheet or the Sheets tour's is never
  asked. `&view=present` asks before presenting, and Cancel drops the
  parameter. Ctrl+P on the page still prints without asking (a browser
  can't hold a print it didn't start). Rules: `sheets/commercial-confirm.js`.
- **E95, design and wording: the Sheets page's toolbar and the paper's
  version label.** BVJ (2026-11-11), with a screenshot of the toolbar:
  “"Add an Answer Key" should fall directly below "Show QR codes" with the
  check boxes horizontally aligned. The Edit in Study Desk link can move to
  where "Add an Answer Key" currently sits.” Then: “on the printed sheet
  "Leader copy" reads more naturally than "Leader version". It can stay
  "Leader version" everywhere else,” and “For the printed participant
  versions, they don't need to be labeled. They are considered the default
  version,” counting the copy on the page as the printed sheet, as well as
  what is printed and presented. Status: **done 2026-11-11**: on a
  computer the bar is a two-column grid (`.sheets-page__bar--grid`): the
  choices, then the buttons with “Edit in Study Desk” after Share…, and at
  the right Show QR codes over Add an answer key, their boxes in line. The
  answer key's box still keeps its cell while hidden (E88), so choosing a
  version moves nothing, and Show QR codes keeps to the choices' first line
  if they wrap. The paper's subtitle reads from `PAPER_NAMES`
  (`desk-sheet-copy.mjs`): “Leader copy,” and nothing for the participant's,
  whose subtitle line is left out when nothing else is on it. Copy and the
  saved files read the subtitle off the paper, so they follow; present
  mode and the slides never named the version. The Version choice, the
  page's title, Copy's status and the saved files' properties keep
  `COPY_NAMES`. A phone's shared sheet keeps its layout. After the merge
  BVJ added: “Making it say "Add answer key" instead of "Add an answer
  key" would help with space”; the checkbox and the help page say so now.
  Then, of a narrowed window where the rows wrapped round the checkboxes and
  pulled them apart: “the checkbox options should stay the same position
  relative to each other,” and when the bar is narrower still the pair
  “should become one of the rows of controls,” side by side “unless, of
  course it's so narrow that they won't fit.” The two are one group now
  (`.sheets-page__checks`) beside the rows (`.sheets-page__main`, sized to
  its rows on one line), and the bar wraps it under them when both don't
  fit; then `lineUpChecks` (`sheet-page.js`, a ResizeObserver judging with
  the group beside the rows) moves it between the choices and the buttons
  (BVJ: “it shouldn't go below the buttons”), side by side, wrapping only
  where that is too narrow. “Edit in Study Desk” lost its extra left margin, which
  indented it when it wrapped to a line of its own.
- **E96, bug: checking a footnote's box scrolled the editor up to the
  passage.** BVJ (2026-11-11): “In the sheet editor, I checked a footnote
  box, and it autoscrolled up to the passage. It shouldn't do that.” A
  change to the sheet redraws the passage card, and the footnote list was
  drawn after it, once the sheet's printing blanks were worked out
  (`drawNotes`, asynchronous). So when the card gave focus back, the box
  wasn't there yet, focus fell back to “Blank” above the passage, and
  focusing it scrolled the page up; the list also stood empty for that
  moment. Status: **fixed 2026-11-11**: `render` in `sheet-lit.js` works
  out the blanks with the passage, before replacing anything, and draws the
  list in the same step (`paintNotes`), so the box is there to take focus
  back; and `restoreFocus` gives focus back to the same control with
  `preventScroll`, since it is drawn where it was (a fallback to another
  control still scrolls to it). Checked in the Browser pane: the page and
  the box stay put and keep focus.
- **E97, design: the passage card's footnotes are easy to miss.** BVJ
  (2026-11-11): “it's really easy to miss the footnotes section in the
  passage card in the sheet editor.” It was one line of small text at the
  card's foot with the browser's disclosure triangle, reading as text, not
  a control. Claude mocked it live in the Browser pane; BVJ: “Yes, build
  it.” Status: **done 2026-11-11**: the section sits under a rule, and its
  summary is a button in the control layer (E89: `--desk-control`, edged
  with `--field-border`) reading “Footnotes: 8 of 10 print” with a chevron
  that turns when it opens, as Save as's does (`.desk-sheet__notes` in
  `desk.css`). The give-away flag still shows inside it.
- **E98, design: footnote letters are hard to see.** BVJ (2026-11-11):
  “footnote markers in the text are also hard to see,” then, asked whether
  that meant the editor (which showed none) or the sheet's page: “Both.”
  Status: **done 2026-11-11**: the editor's passage text shows every
  footnote letter in the passage (`passageWords` with `keepNotes` of the
  passage's footnotes), bold in Chapter View's footnote green while the
  footnote prints and muted ink while it doesn't (`paintNotes` sets
  `.desk-sheet__fnref--off` from the same rows as the Footnotes list), as
  plain text, not links. On the sheet's page and paper a printing footnote's
  letter is upright and bold at 0.75em (it was italic at 0.65em), and the
  footnote list's labels are bold to match. Present mode keeps its own.
  Anchor text never counts a footnote letter, so blanks and the word cursor
  are unaffected.
- **E99, bug: a heading could end a page with its text on the next.** BVJ
  (2026-11-11): “it shouldn't be possible for a header to be at the bottom
  of the page with the body text it goes with at the top of the next page;
  if that's going to be the situation, then it should be pushed to the next
  page with its body text.” Two causes. The keep-together rules sat inside
  `@media print`, so the screen's pages (`sheet-pages.js`, which reads them
  from computed styles) never saw them; and nothing kept a heading in a
  part's text, or a text part that is only a heading (a template's
  “Reading”), with what follows. Status: **fixed 2026-11-11**: the rules
  are outside `@media print` (break-* does nothing on a continuous screen),
  joined by `.desk-rich` h2 and h3, and by `.sheet-copy__text--heads`,
  which `renderCopy` puts on a text part ending in a heading (past empty
  lines). `startNextPage` looks for a heading past the edge of the box the
  moving text opens (a passage's first line, a list's first item), carries a
  floated code beside it, and is used too when a block starts in the bottom
  margin. Checked in the Browser pane by sweeping a filler's height through a
  page and a half in 6px steps: no heading ended a page, where with the
  rules switched off 59 did. Paper not checked by PDF; Chrome honors the
  same `break-after: avoid`.
- **E100, design: the answer key always prints as a page of its own.** BVJ
  (2026-11-11): “Whatever it ends up displaying, it should always print as
  its own separate page.” Status: **done 2026-11-11**: `.sheet-copy__key`
  is `break-before: page` (outside `@media print`, so the screen's pages
  start it on a new page too; `placeAll` treats a computed `page` as a page
  break), it comes after the sheet's foot so the credit ends the sheet
  rather than heading the key's page, and Copy and Save as put a page break
  before it. Its rule and space above are gone. BVJ found what it showed
  “less than helpful right now. It just duplicates what is already shown in
  the blanks on the leader version, and the numbers don't correspond to
  anything obvious.” E102 settled that.
- **E101, wish: a text size for the sheet in its editor, apart from the
  Display tray.** BVJ (2026-11-11): “It should be possible to adjust the
  font size in the editor sheetwide; the text size in the page display
  controls don't do anything on the page in the sheet editor. Either they
  should work or they should be removed.” Then: “It should be a separate
  control from the page display settings,” and “The page display settings
  would affect the page text, not the sheet fields.” So two things: the
  Display tray's text size should size the editor page's own words (its
  labels, buttons and notes), which keep fixed sizes today, and a control of
  the editor's own sizes the sheet's fields (title, subtitle, the parts'
  text). Only a passage's words followed the tray. Claude's first pass
  scaled the fields with the tray, which this reversed. BVJ picked a
  mocked control (“Yes, build it”) and said the size prints (“It prints”).
  Status: **done 2026-11-11**:
  - **Text size**, a select under the subtitle (11, 12 standard, 14, 16,
    18 large print), is the sheet's own `textSize` (absent at 12; format
    doc, “The sheet's own fields”), set by `setSheetFields`, kept by
    Duplicate and Save as template, and carried by a share.
  - In the editor it scales the title, subtitle, the parts' text and a
    passage's words (`--sheet-text-scale`). On paper it scales everything
    the copy prints but the page numbers, and Copy and the .docx, .odt and
    .rtf files print at it. Present mode and the slides keep their own
    sizes.
  - The Display tray's text size reaches the rest of the /sheets page
    (`--sheet-ui`): the list, the toolbar, notices, dialogs, the editor's
    labels, buttons, menus and notes, and the presenter view. Never a
    sheet field, the paper or the room's screen. BVJ then saw the
    toolbar's buttons grow while its row of choices didn't (“nothing in
    the row above that”), so the whole page follows it now, not only the
    editor. In /desk's Sheets pane the tray changes neither, as in every
    other pane (until E109, which has every pane follow the tray).
  - Checked in the Browser pane: at the tray's largest the editor's
    controls went from 13 to 16.6px with the fields unchanged, and at 16
    points the paper's text went from 16 to 21.3px across three pages.
    The toolbar's row of choices went from 15.2 to 19.4px and the
    presenter view's title, clock and notes grew with it, while the
    paper and the room's previews stayed the same.
- **E102, design: what the answer key is for.** Following E100, BVJ: “I'm
  not sure about the key. I could see an argument for all three options.
  Ask Fable.” The three were A, answers with their verses on the leader's
  version (one glanceable page for the front of the room or a substitute,
  but still what the leader already has); B, a key for the group on the
  participant's version; and C, removing it. Fable recommended B as “the
  only option that gives someone information they do not already have”:
  someone who missed a week, self-study or homeschool use, classes that
  fill in the blanks first and check afterward, and people who couldn't
  keep up in the room. BVJ: “Yes, build B.” Status: **done 2026-11-11**:
  - “Add answer key” moved to the participant's version of the reader's
    own sheet (never a shared one), off by default and **no longer
    remembered** (`lit-sheet-answer-key` is gone, and from /privacy), so a
    key can't ride along on the next handout by accident. The label stayed
    “Add answer key”; “for the group” wrapped the toolbar at 1100px.
  - Checked, a line under the toolbar says the key prints as the last page
    and to hold it back if the group should fill in the blanks first.
  - The key page: “Answer key,” the sheet's name, then each passage's
    reference with one line per verse (“v. 35 hungry, stranger”, a real
    list; “v. 35: hungry, stranger” in Copy and the files), answers in
    reading order, no blank numbers and no hints, and the credit line at
    its foot. A sheet with no blanks gets no key.
  - Present mode, the slides and share links never carry it, and the “what
    prints” check skips it. The help page says so.
  - Checked in the Browser pane on a three-page sheet: the key drew as page
    4 with the toolbar's note, the leader's version hid the box, and the
    .docx and .odt put a page break before it with the sheet's credit in
    place and the key's last.
- **E103, rough spot: the /sheets toolbar's groups didn't read as groups.**
  BVJ (2026-11-11): “it's not immediately visually clear that Version,
  Leader version, and Participant version go together and that Paper, US
  Letter, and A4 go together… And adding more space between the buttons and
  the Edit in Study Desk link would help too.” Status: **done 2026-11-11**:
  the two groups sit 2.5rem apart and a group's own choices 0.75rem, its
  label 0.5rem from its first choice (the radio's own left margin taken
  off), and “Edit in Study Desk” is 1.25rem further from Share…. At 1100px
  the checkboxes still sit beside the rows.
- **E104, rough spot: a question's lines to write on were easy to miss in
  the editor.** BVJ (2026-11-11): the participant's version prints lines
  under a question, but “there's nothing to indicate its presence in the
  editor.” The “Lines to write on” number was there, a small field under
  the answer box. Status: **done 2026-11-11**: the question card draws the
  ruled lines under that field, as a space's card does (up to six, none at
  0), following the number as it changes.
- **E105, rough spot: the line after importing a shared sheet.** BVJ
  (2026-11-11, testing a share link in Edge): “Copied into your notebook.
  Change it here with Edit, or on the Study Desk” showed an extra space
  before the link and its period alone on a second line, and should say
  “in.” The line reused the shared-sheet banner's class, a flex row, so its
  text, link and period were three flex items. Status: **done 2026-11-11**:
  the line is `.sheets-page__shared--line`, plain text, and reads “or in
  the Study Desk,” in the announcement too.
  **This settles a rule** (BVJ, 2026-11-11: “'in' is the rule”): a reader
  works *in* the Study Desk, so every reader-facing “on the Study Desk” became
  “in”: /sheets' intro and “Open it in the Study Desk,” the sheet-from-search
  line, the Sheets tour's list and passage steps, the wording check's advice,
  the unread-passage notice and the help page's tour link. “On the Study Desk
  page” (the page), “switch on” and the desk tour's “What’s on the desk” stay.
- **E106, wish: Reading sets the text justified, with hyphenation.** BVJ
  (2026-11-11) asked what it would take for the Reading layout to have
  “fully justified text and auto-rendered hyphenation of words at line breaks
  to make the word spacing correct,” then chose all three of Claude's
  recommendations: it comes with Reading (no switch, nothing stored, so
  /privacy is unchanged); Atkinson and OpenDyslexic readers keep the ragged
  edge and whole words; and a column under about 45 characters a line stays
  left-aligned. Poetry keeps its lines.
  How: `desk-page.js`'s `draw()` stamps `data-desk-reading` on `.desk-ws`
  whenever the layout is one LIT pane (`arrangementOf`, so a reader who
  closes down to one LIT pane gets it too, as the Layout window shows Reading
  pressed; E107 narrowed this to the layout chosen as Reading), and one rule
  in `desk.css` does the rest. The floor is a
  container query on the text column, in the column's own em, so the Display
  tray's text size is counted. The browser draws the hyphens; the text is
  untouched. Known limits, told to BVJ: a browser breaks lines one at a time,
  so an occasional loose line remains; which words split is each browser's
  dictionary's call; and Chrome fetches its dictionary on first use.
  Status: **done 2026-11-12** (PR #557). Checked in headless Chrome against the built pages, since **the
  app's Browser pane has no hyphenation dictionary** and draws the justified
  text with no hyphens at all: on Romans 7 and 8, 9% of lines end in a hyphen,
  never more than two in a row, and the word gaps wider than twice a normal
  space fall from 11% (justified, no hyphens) to 5%. 1 Peter 1 and 2, with
  longer words, ran to 19% of lines and three in a row in one paragraph;
  Chrome has no cap on hyphens in a row. The limits `6 3 3` beat
  the browser's default (17% of lines, three in a row) and stricter ones
  (wider gaps for few hyphens saved); `text-wrap: pretty` did not help in
  Chrome. The reader's line holds within 3px going into Reading and out.
  Firefox and Safari are not checked.
- **E107, wish: Reading and One pane are told apart.** BVJ (2026-11-12),
  after E106: “Is there a way to differentiate reading layout and single
  pane layout for this?” Until now they were one thing: any layout of one
  LIT pane was Reading, so “One pane” over the LIT, or closing the other
  panes, also justified the text and showed Reading pressed, and a reader
  had no way to keep one plain LIT pane. Status: **done 2026-11-12**
  (PR #558): a layout carries `reading: true` only when
  the reader chose the Reading row (`readingLayout`, `desk-layout.mjs`).
  `settleActive`, which every change to the panes or their kinds ends in,
  takes the mark off a layout that is no longer one LIT pane, and every
  other Layout row takes it off too, so one LIT pane reached another way
  (One pane, closing the rest, a pane's kind changed and changed back) is
  “One pane”: left-aligned, the marks as the reader has them, and “One
  pane” pressed in the Layout window. Choosing One pane while in Reading
  leaves Reading and turns its marks back on, as any way out does. The mark
  is saved with the layout (`checkLayout` keeps it only as `true` on one LIT
  pane), so the last layout and “My default” open as Reading. The page
  needed no change, since it asks `arrangementOf`. No migration (the
  preview has one user): one LIT pane saved before this opens as One pane,
  with whatever marks Reading had turned off still off until Reading is
  chosen once more or they are switched on in Display options (since E108,
  in the LIT pane's “Show”).
- **E108, rough: the LIT text's switches were a menu inside a menu.** BVJ
  (2026-11-12): “Right now, in /desk, the display controls are in the page
  menu, including things that only affect the LIT pane, such as whether to
  show or hide chapter and verse numbers and footnote marks… I think burying
  a menu inside another menu is a surefire way to have people never use
  those options. I'd like to move the things that are only relevant to the
  LIT pane onto the pane itself.” The Display tray opens from “Study Desk ▾,”
  then “Display options” (E15, kept by E68). Status: **done 2026-11-12**
  (PR #560). What was sorted: of the
  tray's groups on /desk, only “Show” (verse numbers, footnote letters, key
  terms, My highlights) reaches the LIT pane alone; the font and theme set
  every pane, text size and line spacing also set the Greek and Book Intro
  panes, and the keyboard switch is the page's, so those stay in the tray. What was
  built: a worded “Show ▾” button at the end of every LIT pane's bar, after
  “Open on its page” (`lit-show.js`), opening one small menu of four
  checkboxes that stays open as they are pressed (in a bar under 22rem,
  a LIT pane among three or four columns, the button is an eye with the
  shared tooltip, so the passage field keeps its room); the tray on /desk has no
  “Show” group any more (`desk.astro` passes no `scriptureControls`; “My
  highlights” is no longer injected there). The first is labeled “Verse and
  chapter numbers,” Read View's label, since in the LIT pane the chapter
  headings go with the numbers (E29); Claude's choice, open to BVJ. As
  first built, the settings were unchanged: the reader's, shared by every
  LIT pane and by a chapter page's tray. The pane also holds its verse at
  the reading line when numbers or letters come or go, which the tray could
  not do on /desk, since its `keepReadingPlace` scrolls the window and not
  the pane.
  BVJ, on seeing it (2026-11-12): “That should apply to every layout,
  including Reading.” It does, since the button belongs to the LIT pane and
  a layout only says which panes there are: checked in all twelve Layout
  rows in Chrome, and in Reading “Show” opens with the four off and turns
  any of them back on without leaving Reading (a second press of Reading
  takes them off again; leaving turns back on only what Reading turned off
  and is still off). A test holds both. BVJ confirmed that reading of it
  (2026-11-12: “You understood my request about the Reading layout
  correctly. Keep it”): Reading goes on turning its marks off by itself.
  BVJ again, the same day: “Different LIT panes open at the same time
  should be able to have different settings active simultaneously.” **So
  the four switches are each pane's own.** A LIT pane's record in the
  layout lists the marks it hides (`hide`; `src/lib/desk-lit-marks.mjs` is
  the table, `setPaneMark` the change), so they are kept in
  `lit-desk-layout` with the last layout and “My default,” travel with the
  pane through every rearrangement, and go when the pane shows another
  kind; a new LIT pane shows all four. The pane stamps them on its own
  element (`.desk-lit[data-vn="off"]` and the rest; `lit-marks.js`), which
  `desk.css` reads; key terms ask the pane (`attachTermLens`'s `off`), and
  highlights and the verse numbers' names are drawn pane by pane
  (`highlightsShownIn`). Chapter View's switches on `<html>` are the
  chapter pages' alone now: a pane's text carries `data-own-marks`, which
  `global.css`'s four rules leave out, so the desk neither follows them nor
  changes them. Reading works on its own pane: `readingLayout` turns that
  pane's four off and lists the ones it turned off on the pane
  (`readingHid`), and `settleActive` turns those back on when Reading ends,
  whatever ends it. `reading-display.js` is gone, and Undo is the layout as
  it was. “Hide my
  marks” (H) still hides highlights in every pane; while it does, checking
  “My highlights” in a pane's Show brings highlights back, the
  most-recent-action rule of `note-settings.js`. Claude's choices, open to
  BVJ: a new LIT pane starts with everything showing (not copying the
  chapter pages' settings or a neighboring pane's), “Reset to the original
  layout” shows everything again, and the button is named “Show in this
  pane.” A layout saved before this has no `hide`, so its panes show
  everything. One cleanup, since Chapter View's switches are the live
  site's: a Reading left on from before had turned those off and listed
  them under `lit-desk-reading-off`, so the page reads that list once, turns
  them back on for the chapter pages and removes the key (`undoOldReading`;
  /privacy names it as read once), and `checkLayout` opens that saved
  Reading with its pane's four off, as it looked. Checked in Chrome with two
  LIT panes on Romans 8: different marks side by side, a highlight drawn in
  one and not the other, a key term's card in one only, the verse held as a
  switch flips, Reading and back, and a reload. Left
  for BVJ to weigh: four small toggles laid out on the bar itself (no
  click to see them) were considered and not built, since they crowd the
  passage field in a narrow pane and put four more marks above the text.
- **E109, bug: the text size reached some panes and not others.** BVJ
  (2026-11-12): “Changing the font size in the page's display settings on
  /desk affects some panes but not all, and I think the This verse pane it
  only affects some of the sections.” Measured in the Browser pane, Medium
  against Extra large: the LIT's and a Book Intro's text grew, and the
  Greek pane's words and apparatus notes; in This verse only the verse's
  Greek line did, its English, footnotes, and Go deeper staying put; My
  Notes, Footnotes, Search, and Sheets did not change at all, nor any
  pane's bar. The panes' styles set their sizes in rem, and only the
  reading text multiplied by the tray's scale (what E101 and E108 recorded
  as “as in every other pane” was this, not a decision).
  Status: **fixed 2026-11-12** (PR #561): on /desk every pane follows the tray, as
  the whole /sheets page does (E101): each pane's words, its bar and menus,
  the command row, the Layout and Print windows, and the undo bar. Every
  size `desk.css` and `desk-search.css` set in rem multiplies by
  `--desk-ui`, which is the tray's scale on the desk page and unset
  elsewhere, and a test fails on a size that doesn't. In the Sheets pane the
  pane's own words follow and the sheet's fields keep the sheet's Text size,
  a passage's words included. Checked at all four sizes in every pane kind:
  each pane's text steps 16 : 18 : 20 : 23 together, once (the LIT's text is
  not scaled twice), with nothing outside its pane at four columns of 286px
  in Inter and OpenDyslexic at Extra large.
  Claude's choices, open to BVJ: the bars, menus, and command row grow with
  the words, since on /sheets BVJ wanted the toolbar's rows to grow
  together; and the verse menu, the selection panel, and the note editor
  that opens from them keep the site's size, since they are the same panels
  as on a chapter page, where the tray has never sized them.
  Noticed then, and put to BVJ: **line spacing** reached only the LIT's
  and a Book Intro's text (not the Greek, which E108's note and the help
  page's “for every pane” said it did); and **the Notebook panel beside a
  chapter** had the same split (its Greek words followed the tray, the
  rest didn't), which was Audit 2's question 4, never answered. BVJ, the
  same day: “Fix the line spacing and notebook panel.” **Done 2026-11-12**:
  - **Line spacing reaches every pane.** “Roomy” adds its quarter line to
    every block of running text (`--desk-leading`, added to each line
    height of 1.4 or more in `desk.css` and `desk-search.css`): the verse
    and its footnotes in This verse, the Footnotes list, the Greek text,
    its apparatus and a word's entry, My Notes' rows, search results, and
    the Sheets pane's own notes. Titles, one-line labels, and buttons keep
    their line, and a pane's header and passage bar keep their height. A
    sheet's fields keep the sheet's own spacing, as they keep its size.
  - **The Notebook panel follows both**, text size and line spacing, in all
    four of its tabs, wherever the panel shows. It sets the two variables
    on itself, so nothing else on a chapter page changes: the margin notes'
    small buttons, the minimized tab, the undo bar, and the verse menu keep
    their sizes, and so does `/notebook`.
  - **Two things the larger words broke, fixed with it.** The panel is 280
    to 440px wide whatever the text size, and its header could not hold
    “Notebook,” the PREVIEW badge, and its two buttons at Extra large (or,
    in OpenDyslexic, at any size in a 280px panel, where the minimize
    button already sat 39px outside the panel before this change). The
    name and badge now share one clipped row, so the badge drops out
    whole and the buttons stay. And a pill of choices (Handwriting /
    Plain, the lexicon switch, My Notes' scope) stacks its choices where a
    line can't hold them, instead of clipping the last.
  Checked in the Browser pane: Normal against Roomy in every pane kind
  (each block of text 0.25 roomier, the bars' heights unchanged); the
  panel's four tabs in Inter at Medium and Extra large at its own width,
  and at 280px in Inter and Atkinson at Extra large and in OpenDyslexic at
  Medium and Extra large (the two buttons always 13px inside its edge,
  nothing clipped in any tab); and four 286px panes at a time at Extra
  large and Roomy in Inter and OpenDyslexic (every kind but Book Intro).
  Left as it was, for BVJ to weigh: the tray's line spacing does not reach
  the /sheets page (its text size does, E101), and the Notebook's
  minimized tab at the window's edge keeps its size.
- **E110, wish: the tray's size and spacing reach the desk's other pages.**
  BVJ (2026-11-12), after E109, asked which pages and pieces of pages still
  ignored the Display tray's text size and line spacing, “for people's
  personal preferences and for A11y accessibility,” then: “Follow all your
  recommendations. For things on pages that are public now, make the changes
  visible now. For things only visible with the preview gate on, make the
  changes behind the preview gate.” The public half (every page of running
  text, the footnote popover, a gentler scale for a few controls) is
  recorded in `src/styles/CLAUDE.md`, the Display tray's rule 1. The desk's
  half, all behind the gate:
  - **`/notebook` follows both**, as /sheets and the panes do: it sets
    `--desk-ui` and `--desk-leading` on `.notebook-page` under
    `html[data-desk]`, with the size on the column so a line keeps its
    length. This reverses E109's “and so does `/notebook`.”
  - **`/desk/help` follows both** with the preview on (`--help-scale`,
    `--help-leading`); without it the page reads as it did.
  - **The rows the desk adds to /search's results follow** with the
    results, which now follow for everyone (`.search-page` sets the two
    variables in `desk-search.css`); the search tray and the Commands
    window are controls and keep their size.
  - **The rows the desk adds to a shared panel take that panel's scale**
    (`--panel-scale`): the verse menu, the selection panel, and the note
    editor that opens from them take the controls' gentler scale (their own
    size up to Medium, the Large step at Large and Extra large), and a
    footnote's popover takes the reader's size and spacing. This replaces
    E109's “keep the site's size,” now that the site sizes them.
  - **Found and fixed: the glossary's entries took the size twice** with
    the desk on (29px for 23 at Extra large, 14 for 16 at Small), because
    the entries' `.wrap` sits inside the hero's and both matched the rule
    that scales the column. The hero was right, so the page looked right
    at the top.
  Status: **done 2026-11-12**. Checked in the Browser pane at Medium against
  Extra large and Normal against Roomy: every block of text on /notebook and
  /desk/help follows once (1.28, never 1.63), nothing leaves the window at
  1024 and 1280px in Inter, Atkinson and OpenDyslexic, and /desk/help is
  unchanged with the gate off. Left as they were: margin notes' buttons and
  the minimized tab.

**BVJ's pass of 2026-11-12** (E111 to E131; from a Word document of BVJ's
with seven screenshots, logged in its order, plus three items BVJ added in
chat the same day: the search bar's Read View jump, folded into E114, the
help page, E125, and a look for the panes' buttons, E126; E127 came from
a question in chat, E128 to E130 came in chat during wave 2, and E131 is
what Claude found checking E127.
Wave 1 is #563 to #567; wave 2 is #569 to #571 and #573 to #575; wave 3,
E125, is #577.
Where the code answers a question, the entry
says so; where BVJ was wondering, nothing is decided.)

- **E111, rough: Share image's questions open where Share was.** BVJ
  (2026-11-12), of the verse menu: “Share > share image” is in a flyout, “but
  when clicked, the next options are where ‘Share’ used to be. Move it to
  where ‘share image’ is, and give ‘share image’ an ellipsis to indicate that
  it’s going to open options.” Today choosing Share image closes the flyout
  and the image questions (Ink or Paper, then Square or Story) take the Share
  row's place (`actionRows` in `chapter-tools.js`), which E39 chose “so the
  panel keeps its height”; this reverses that part of E39. It is every
  reader's verse menu and selection panel, opened by a mouse or the keyboard
  (a finger's chips have no flyout). The one-name rule
  (`src/scripts/CLAUDE.md`, “One set of actions, two ways in”) would put the
  ellipsis on the chips too, so E39's chip widths need measuring again:
  OpenDyslexic had 6px to spare in the selection panel. Keep NB3-2's failure
  path (Share text… comes back with the reason) and focus on a keyboard
  press. Built in wave 1: “Share image…” everywhere, its questions in the
  flyout where it was; in OpenDyslexic it takes a line of its own in a
  narrow selection panel, within the two-button rule (BVJ, 2026-11-12:
  fine). Status: fixed (#565).
- **E112, design: the verse menu's order.** BVJ (2026-11-12): Copy text,
  Share, Highlight, Add a note, Add bookmark, Add to sheet, Print, Show in
  Notebook. Today, under “My Notebook” (`desk/actions.js`): Add a note and
  Add bookmark (one row of halves), the Bookmark box, Print ▸, Add to sheet
  ▸, Highlight, then Show in Notebook. So Highlight moves up to lead the My
  Notebook rows, and Add to sheet moves ahead of Print. This settles E78's
  order for the rows after Copy text and Share; E78's “More” row is still
  not taken up. The same order applies where fewer rows show: Read View
  (Highlight, then Bookmark), /desk's LIT pane (Highlight, Add a note,
  Bookmark), and a finger's chips. The notebook tour's steps and the help
  page name these rows; check them. The notebook tour's sentence lists the
  new order. Status: fixed (#564).
- **E113, wish: a reminder that reminds.** BVJ (2026-11-12), of the
  Notebook's foot (“Remind me to save a copy,” then “It’s been 8 days since
  you saved a copy. Save a copy”): “I wouldn’t call what this does currently
  ‘reminding.’ It’s keeping a running count of the number of days since
  saved.” BVJ's range, most to least insistent: a pop-up or a browser
  notification, a banner, or a dot on the tab saying a message is waiting,
  appearing seven days after the last copy (`REMIND_AFTER_DAYS` is already
  7), “and the design could be a little more urgent.” Today the line in the
  foot is the only sign (`first-use.js`; `reminderDue` and `reminderText` in
  `desk-first-use.mjs`): a reader sees it only by opening the Notebook and
  scrolling to its foot, and never on /desk, which has no panel. What exists
  to build on: E74's dot (`data-desk-nudge` on the Notebook's tab and
  toggles, cleared once the Notebook opens) and the undo bar's offer line. A
  browser notification would need the browser's permission and would add
  nothing while the page is open; not recommended. **BVJ** (2026-11-12):
  “Let's talk design when we come to it. I think the dot, yes. The line in
  the undo bar vs. something on the settings tab is worth mocking up.” So
  the dot is in, and two mocks come before anything is built: a line in the
  undo bar, and something more noticeable on the Notebook's Settings tab,
  whose “Keep and print” group already holds the reminder's checkbox and
  today's line (the old foot, moved there in E75). Also for that talk: where the dot
  goes on /desk, which has no Notebook tab (the title menu's My Notebook is
  one candidate), and whether /notebook needs anything, since saving a copy
  is on that page. **BVJ** (2026-11-13, from Claude's mocks A to D): yes
  to A, the undo-bar line, but with three choices in place of one button:
  save now, remind me later (a snooze), and a dismiss that holds until the
  reminder next comes due, while the reminder is still on in Settings. How
  soon each brings the line back is still to talk through. A second dot on
  the panel's own Settings tab, so a reader who opens the Notebook knows
  where to look. Yes to B, the notice in Settings' “Keep and print.” No
  banner on /notebook (D). And the words: “save a copy” is vague, so say
  what is saved, by context (“Save notebook,” “save a copy of your
  notebook,” “my notebook” where the reader is the one speaking),
  everywhere the desk says it: about thirty strings in
  `desk-first-use.mjs`, `first-use.js`, `export-import.js`,
  `notebook-page.js`, `desk-export.mjs` and `desk-commands.mjs`, the help
  page, and the privacy page's list of what is kept. **The words**
  (BVJ, 2026-11-13, after Claude's tables): “backup,” not “copy,” since
  it says why a reader would do it, and /notebook already calls the full
  file “a full backup.” “Back up” is the verb and “backup” the noun: “Back
  up now,” “It’s been 8 days since you backed up your notebook,” “You
  haven’t backed up your notebook yet,” “Last backed up 3 days ago,”
  “Remind me to back up my notebook,” and /notebook's “Back up your
  notebook.” Only the full JSON file is a backup; the Markdown and Web
  Annotation files go below it as “Other formats.” Opening a backup is
  **“Merge a backup into this notebook”** (button “Merge a backup…”), not
  “Open” or “Restore”: it merges, keeps the newer copy of anything in
  both, removes nothing, and leaves anything deleted since the backup
  deleted (the later action wins, `desk-merge.mjs`), and “Restore” already
  means bringing something back from the trash. Its line: “Adds what the
  backup holds to this notebook, keeping the newer copy of anything that’s
  in both. Nothing here is removed, and anything deleted since the backup
  stays deleted.” The word “restore” stays findable where a reader with an
  empty notebook will look for it: the help page (“To restore your
  notebook on a new computer or browser, merge your backup into it”) and
  the command menu. **A fourth choice**, BVJ's idea: turning reminders off
  from the bar, which Claude proposed as a quiet link after the three
  buttons, with a notice that says where to turn them on again. **BVJ**
  (2026-11-13): “yes to your proposals,” so the rest is decided too. The
  line is due seven days after the last backup, or, never backed up, seven
  days after the oldest note or mark; it shows on chapter pages, Read View
  and /desk (not /notebook or /sheets) and stays until answered. “Back up
  now” downloads the full backup; “Remind me tomorrow” (and ×) puts the
  line off a day and keeps the dots; “Not this week” puts off the line and
  the dots for seven days; “Turn off reminders” is the quiet link. The dots
  mean due and not put off for the week, and opening the Notebook doesn't
  clear them. Built in #582, with three changes found in testing: the
  reminder's code loads only for a reader who asked for reminders (it
  had added 3.6 KB gzipped to every chapter page's first stage), the bar
  brings `desk.css` with it on a page still in that stage (it drew
  unstyled there), and after “Back up now” it says what /notebook says
  for a download (“Started the download of …”; NB-19), since a page
  can't see a cancelled save. Status: fixed (#582).
- **E114, wish: ways straight into the Reading layout from outside the
  desk.** BVJ (2026-11-12): “I wonder if there’s a reasonable place(s) to
  link directly to the Reading layout from anywhere outside the Study Desk.”
  Then, in chat the same day: the search bar “still offers a jump to read
  view when a scripture reference is entered. For the preview (not public),
  that can direct to the Reading layout on the desk instead.” That jump is
  in two places, both from `makeReadReferenceHref` and `makeReadBookHref` in
  `search-core.js`: the tray's second jump link (“in Read View, whole book”)
  with Shift+Enter (`searchbar.js`), and /search's “Read View, whole book”
  (`search.js`). Other candidates, each a way into Read View today: /read's
  card and the chapter picker's footer link (both already lead to the Study
  Desk with the preview on), and at launch 8c's redirects of old Read View
  addresses. **This needs a decision first**: a link to /desk never forces
  an arrangement, Reading included (E8; BVJ, 2026-11-02; `arrivalLayout`), so
  such a link needs a new parameter (say `/desk/?place=john-3:16&layout=reading`)
  and a rule for what it does to the reader's saved layout. Shared reader
  code may read `deskEnabled()` but never imports desk code, so the search's
  address is written out in `search-core.js`, as `ScriptureLayout.astro`
  writes its pill's. **Decided** (BVJ, 2026-11-12, taking Claude's
  recommendation): “The link to the Reading layout is good. It would open
  the desk with that layout active. Other desk links only navigate to /desk
  or do so while also selecting the appropriate passage to show in the LIT
  pane.” So:
  - **Reading links are the ones that stood for Read View**, with the
    preview on: the tray's second jump link and Shift+Enter, /search's
    “Read View, whole book,” and the chapter picker's footer link
    (`ReadMenu.astro`, “Open X in Study Desk →” today, which opens the
    desk at chapter 1 as it is). Each opens /desk in Reading at its passage
    (a book alone at chapter 1). Without the preview they stay Read View.
  - **Every other link into /desk keeps E8's rule**: plain `/desk/`, or
    `?place=` moving the LIT pane and keeping the reader's arrangement
    (the toolbar's pill, the header's Study group, the Notebook's header
    link, /read's card).
  - **Arriving in Reading is choosing the Reading row**: it becomes the
    last layout, as any change does, with Reading's marks turned off and
    given back on the way out (`readingHid`); “My default” is untouched.
  - **At launch** (“Launching”, item 11), these links are the Read View
    jump's successors where the desk runs; the item gains that line.
  Status: fixed (#570; the tray says “in Study Desk, Reading layout,”
  /search “Study Desk, Reading layout”).
- **E115, wish: the Search pane links to /search before anything is
  typed.** BVJ (2026-11-12): a link like “See results on the search page”
  should show in the Search pane before a search is typed, worded
  differently since there are no results yet. Today it shows only while
  there is a search (`showPageLink`, `search-pane.js`). Proposed: “Open the
  search page” until a search is typed. Status: fixed (#563).
- **E116, rough: /search's checks and its sheet button are too subtle.**
  BVJ (2026-11-12), of Keyword matches with the desk on: “The controls here
  are too subtle. I forgot what the check boxes were for, and it took me a
  while to figure it out (and I’m the developer!).” Only the “4 verses
  checked.” line ties the boxes to “Make a sheet of these verses.” BVJ
  suggests a redesigned button might do it, after the recent pass on such
  controls (E89's control look, which reached /desk's command row). The bar
  and the boxes are `sheets/search-sheet.js`, styled in `desk-search.css`.
  Design, mock first. **Decided** (BVJ, 2026-11-12, from Opus's mocks,
  option A “mostly as recommended”): the bar becomes the list's head row, a
  select-all box in the column of the verses' boxes beside one primary
  button whose label carries the count (“Add 4 verses to a sheet…”); checked
  results and the row share a green rule, and the row stays at the top of
  the window while the group is on screen. **BVJ's one change: nothing
  checked adds nothing.** “With no boxes checked, 0 results should be added
  (and the button can be disabled). If the box next to the head row message
  and button is checked, then it selects all.” So the button is disabled
  (`aria-disabled`, with its reason) until a box is checked, the head row's
  box is the way to take every verse (“Add all 119 verses to a sheet…”),
  and the line beside it says so instead of “leave them unchecked to take
  all 119.” This reverses today's “With none checked, all 119 results go on
  the sheet.” Status: fixed (#575, with E126 and E117).
- **E117, wish: search results to a sheet from the Search pane.** BVJ
  (2026-11-12): “I think it should be possible to send search results to a
  sheet from the search pane.” **The pane already offers it**: “Make a sheet
  of these verses” at the head of its verse results (every verse found), and,
  while a Sheets pane shows a sheet, “Add these verses to ‘…’” and a + on each
  verse (`verseGroup` in `search-pane.js`; M5). It is a quiet button in the
  results' bar, so it may be E116's trouble again. **BVJ found it**
  (2026-11-12, with a screenshot of “Bible order” and “Make a sheet of these
  verses” on one line, “Add these verses to ‘Untitled sheet’” on the next):
  “It needs a little design help. Placement mostly. I do wonder about making
  buttons in the pane styled a little differently than this. The solution
  may or may not be to change the color. It could be to add a little
  texturing/shadow/animation, or something to it.” Then: “I had missed it,
  but I think checkboxes are worth adding too.” So the work is three
  things: where the sheet buttons sit in the pane (apart from the sort,
  which is not about sheets); a check on each verse, as on /search, so a
  sheet can take some of the verses found, with whatever E116 settles for
  tying the checks to the button (the pane already has a + per verse while
  a Sheets pane shows a sheet, so the mock shows how the two sit together);
  and a look for the pane's buttons that reads as pressable, color being
  only one way, which BVJ widened to every pane's buttons (E126). Designed
  with E116 and E126, mocks first. **Decided** (BVJ, 2026-11-12, option A,
  “same as E116”): “Bible order” moves to the group's title line; under it a
  strip in the pane's card color holds a select-all box, a count line and the
  buttons, “Add 3 verses to ‘X’” (primary) with “New sheet of 3 verses”
  beside it while a Sheets pane shows a sheet, “New sheet of 3 verses”
  alone otherwise; no button wraps inside, a long sheet name ends in “…”,
  and the strip stays at the top of the results. Every verse gets a box and
  the + stays for one verse. As in E116, **nothing checked adds nothing**:
  the buttons are disabled until a box is checked, and the strip's box
  selects all. “New sheet of N verses” opens a Sheets pane, so it follows
  E127's rule on a full desk. Status: fixed (#575, with E126 and E116,
  after E127's #574). Fixed with it: a Sheets pane already open kept its
  list, since the editor read its sheet only when built (so on main too).
- **E118, design: no “Open all” or “Close all” in My Notes.** BVJ
  (2026-11-12): “I don’t think we need the Close all/open all control. Having
  them collapsed and require manual expansion one at a time is sufficient.”
  It is `allButton` in `tab-mine.js` (the Notebook's tab and the /desk pane),
  with the `listFull` setting, `lit-desk-list`, named in /privacy. A pinned
  footnote has no caret of its own (only “Open all” showed one whole), so it
  needs one, and on /notebook a pin is cut at three lines the same way
  (`record-rows.js`). The key retires with its /privacy line, with no
  migration (the preview has one user). Status: fixed (#566).
- **E119, wish: the My Notes pane chooses this chapter or everything.** BVJ
  (2026-11-12), with a screenshot of the pane on Matthew 2: a toggle “like on
  the My notes tab of the notebook that toggles between displaying the
  current chapter and everything that’s been saved.” The Notebook's tab has
  it on a Chapter View chapter (`scope`, passed by `panel.js`); the pane is
  built without one, so it lists everything and follows the LIT pane (E22).
  In the pane, “this chapter” would be the leading LIT pane's and would
  change as it moves. Built in wave 1 with the tab's “This chapter” and
  “Everything” (BVJ, 2026-11-12: fine). Status: fixed (#566).
- **E120, bug: the Book Intro pane leaves out the Matthew introduction's
  chart.** BVJ (2026-11-12): /matthew-intro shows it, after “The following
  chart shows the mirrored passages and pivotal section.” and before “Visit
  this article to read more about the central passage in Matthew 15:1–28.”;
  the pane goes from one to the other with nothing between. The chart is an
  `<img>` in a `<figure>` (`src/data/intros/matthew-intro.md`, the only
  intro with one), and `makeInert` (`desk-inert.mjs`, SEC3-2) removes every
  `img` from a fetched page, and the figure's inline style with it. Fix:
  keep an `img` whose `src` is the site's own (a path under `/images/`,
  nothing else) with its `alt`, and size it in the pane's CSS as the page
  does; a narrow change to a security rule, with its test. Status: fixed
  (#569).
- **E121, rough: “New sheet” stays while the templates are open.** BVJ
  (2026-11-12), in the Sheets pane: pressing “New sheet” shows the
  templates, but the button keeps its name. It already cancels, so while
  they are open it should say “Cancel” and change from the primary green to
  white (the control look). `my-sheets.js` (`fresh`); check /sheets' “New
  sheet…” for the same. Built in wave 1, /sheets' button included, since it
  shares the chooser (BVJ, 2026-11-12: fine). Status: fixed (#564).
- **E122, wording and design: the Share dialog.** BVJ (2026-11-12), with a
  screenshot: “The copy here is attempting to be clear by being thorough, but
  it’s actually hard to follow. And the ‘What to share’ options are
  misleading. That’s what it displays before importing, but after importing,
  the person has access to all of it. And it was written before Answer Key
  became attached to participant version instead of leader version.” The
  options are “The participant’s version, without answers or Leader only
  parts” and “Everything, for another leader” (`sheet-page.js`). As read
  here: the choice names a version, which is what the link shows before it
  is imported, but once imported the recipient has an editable sheet holding
  everything the link carried. **That is true of the answer key**: the key is
  built from each passage's blanks (`answerKeyGroups`,
  `desk-sheet-leaks.mjs`), and every share, a participant's included, keeps
  the blanks whole with their words (`sharedSheet` in `desk-sheet-share.mjs`
  empties only a question's typed answer). So a participant link shows no
  key (E102: share links never carry it), but once imported the sheet is the
  recipient's own and “Add answer key” prints it. The blanked words are the
  LIT's own text in any case, so nothing can keep them secret; the question
  is what the link offers and what the dialog promises.
  **BVJ's direction** (2026-11-12, inclined, not yet decided): “I'm inclined
  to let the sharer decide whether to include the answer key. It's already
  partly there with the checkbox to ‘Add Answer Key.’ Maybe that's the main
  thing that decides it, and there can be a ‘you're including the answer
  key’ message that pops up and asks if they want to continue.” To work out
  in the design: a link shared with the box checked carries the key and
  shows it to the recipient (reversing E102's “share links never carry it”);
  the box is per page view and never remembered (E102), so the dialog reads
  it at the moment of sharing, and where the box is hidden (Share… pressed on
  the leader's version; the dialog is /sheets' alone) the dialog needs its
  own way to say yes; the
  question comes before the link exists, since the dialog draws its QR code
  at once, and also before a phone's “Share…” forwards a participant link;
  and whether a link shared without the key drops the blanks' words (they
  stay findable in the LIT) or only leaves the key unshown. The format is in
  STUDY-DESK-FORMAT.md, “Sharing a sheet,” which BDR's Claude reads.
  **Decided** (BVJ, 2026-11-12, approving Fable's mocks): the commercial
  check stays first, in its own dialog; the Share dialog offers “The
  participant's version” (the default) with an “Include the answer key” box
  under it, or “The leader's version” (renamed from “Everything, for another
  leader”), and a tinted “Sends: …” line says what goes out. **No opening
  question**: BVJ asked whether it could go, since the box in the dialog
  already makes the choice, so the box always starts unchecked and never
  inherits the page's “Add answer key” (the mocks' “simpler alternative”).
  A participant link with the box checked carries `answerKey: true`, a
  display instruction (the key shows as the shared view's last page and
  prints with it), which reverses E102's “share links never carry it” for
  that case alone; a receiver never stores it. **No lock after importing**:
  the blanks' words are the LIT's own and must stay in the data, so the
  no-key state says once that anyone who imports the sheet can add the key.
  The copy cuts stand (the email line, the phone-or-computer aside, “The
  passages are read from the LIT…”, the long-link reason in “Link copied”).
  BDR gets the field's row in STUDY-DESK-FORMAT.md, with the two stale
  lines there fixed. **Copy link stays the primary button** (BVJ,
  2026-11-12, asked whether the .md file should lead): the default
  recipient often reads on a phone, where a link opens and a file can't,
  and the dialog's QR code is the link; a link over 4,000 characters
  already adds that a file is safer. Status: fixed (#571, built by Fable).
- **E123, bug: “Matthew intro” doesn't reach Matthew's introduction.** BVJ
  (2026-11-12): searching “Matthew Intro” or “Matthew Introduction” doesn't
  take the reader to the introduction; only “Matthew” does. Public search.
  `parseReferenceJump` (`search-core.js`) knows a reference or a book alone;
  only the 404 page's `resolveMistypedPath` reads “intro” and
  “introduction.” The tray, /search and the Search pane share the parser.
  Built in wave 1: the tray and /search offer “Go to Matthew introduction”
  alone, with no Read View link, and the desk's Search pane opens it in a
  Book Intro pane (BVJ, 2026-11-12: fine). Status: fixed (#563).
- **E124, rough: the Notebook panel shows on pages it does nothing for.**
  BVJ (2026-11-12): “We had added the notebook panel to Article pages, book
  intro pages, and /glossary when we thought we were going to allow adding
  notes on those pages, but now the panel doesn’t actually interact with
  those pages at all. It shouldn’t be displayed there.” They are entries in
  `READING_SURFACES` (`desk-frame.js`), and with N11 switched off
  (`PROSE_NOTES`, rule 8) the panel there lists everything and offers
  nothing about the page. Taking them out reaches the pre-paint script's
  stamps and `firstPaint`, the 52 measure on those pages (rule 4), the
  `:has()` rule in `global.css` and `test/desk-frame.test.js`, and the first
  stage (the glossary's heading fit). To decide while building: whether the
  glossary keeps its reading-page look and intros their 52 measure without a
  panel, and how version 2's N11 brings the panel back. The intro's “Study
  Desk” pill stays. Built in wave 1: intros, articles and the glossary wait
  in `ALL_SURFACES` behind `PROSE_NOTES`, so N11 brings all three back
  together; they keep the 52 measure, and the glossary its reading look
  (BVJ, 2026-11-12: fine). Status: fixed (#567).
- **E125, design and wording: the help page needs an overhaul.** BVJ
  (2026-11-12, in chat): /desk/help “needs an overhaul both in the copy
  wording as well as design and useability.” Today it is one long page of
  sixteen sections with no contents (`src/pages/desk/help.astro`,
  `pages/desk-help.css`). The desk links into it by anchor (`HELP_HREF`,
  `WAYS_HREF` and others), so those keep working, and every feature keeps
  its sentence (the Routes table's rule). Best done after E111 to E126 are
  built, so it describes them as they are. **Built** (2026-11-13; BVJ,
  “Yes, open it,” from the screenshots): eight parts in
  the order a reader meets them (Getting started, Marking what you read, The
  Study Desk page, Sheets, The Greek, Search and commands, Keeping your
  notebook, Send feedback), each a few topics under task-shaped headings; a
  contents list of the parts and topics, beside the text and in view while
  it scrolls on a wide window, above it on a narrow one with “Back to
  contents” after each part (the title comes before the list in the markup,
  so a phone and a screen reader meet it first); shorter paragraphs and
  lists; no script and no
  folded text. All sixteen old ids are kept on the headings that hold their
  topics. Copy brought up to date: the verse menu's order (E112), This
  chapter and Everything (E119), the caret (E118), the panel's pages and
  “>tour” (E124), the Reading links (E114), “Matthew intro” (E123), the
  Search pane's link (E115), checked verses (E116, E117), “Cancel” (E121),
  and the rule for a full desk (E127). Status: fixed (#577, after E126's
  #575).
- **E126, design: a look for every button on the panes.** BVJ (2026-11-12),
  widening E117's question about the Search pane's buttons: “That would apply
  to all buttons on panes. There are some (like ‘New Sheet’) that a different
  color is for sure warranted, but I’m not sure about all of them.” What
  E117's screenshot shows is already E89's control look (white, a 3:1 edge),
  so the question is what more a pane's button needs to read as pressable
  (texture, a shadow, motion, or color) and which few earn the primary color.
  The work: list the buttons in every pane kind (the LIT pane's bar, My
  Notes, This verse, Greek, Footnotes, Book Intro, Sheets, Search), sort them
  into a small hierarchy (primary, ordinary, quiet; E89 left the glyph
  buttons alone, since they read by their glyph), and mock it for BVJ in a
  real pane in light and dark. My Notes, This verse and Greek are the
  Notebook panel's own modules (rule 18), so a change there reaches the panel
  too; say in the mock whether the panel follows. Any motion stops under
  `prefers-reduced-motion`, and a shadow needs its dark-mode pair. E117's
  placement goes into the same pass, and the hierarchy decides the look
  E121's Cancel ends with (E121 ships first with today's classes).
  **Decided** (BVJ, 2026-11-12, “as recommended,” from Opus's mocks): four
  kinds of button, one look each.
  - **Primary**: Deep Green, at most one per pane or view (the Sheets
    pane's New sheet, Add, Continue, the main button of E116's row and
    E117's strip, /search's chooser's New sheet). The command row stays all
    ordinary, its New sheet… included, and Delete stays ordinary.
  - **Ordinary**: E89's fill and 3:1 edge everywhere, replacing the older
    outline that My Notes, This verse, Greek, Book Intro and the Search pane
    still use (1.6 to 2.2:1, under 3:1), in the **Raised** look: a soft
    shadow at rest, a 1px lift on hover, sunk when pressed. A toggle that is
    on and a menu button whose menu is open stay sunk, with a text-green
    edge and words. Under reduced motion the lift goes and the shadows stay.
    E121's Cancel is simply one of these.
  - **Toggle**: Pin, label chips, Show sources, the Greek's word choices,
    Bible order.
  - **Quiet**: links (Labels…, Stop following, Verse N, Show the note, the
    Sheets tour, Clear checks). Glyph buttons are unchanged.
  Raised was chosen over Gradient (nearly gone in dark) and Tonal (green on
  every button, which then no longer means primary or on). The build also
  gives Deep Green a dark-theme edge of the text green at 70%, since the fill
  alone is 2.3 to 2.9:1 on the dark surfaces, and needs a disabled primary
  for E116 and E117. `desk-search.css` takes the same tokens, since /search
  doesn't load `desk.css`. The Notebook panel follows with no work of its
  own (rule 18). Status: fixed (#575, with E116 and E117).
- **E127, design: one rule for a pane the desk opens when four are open.**
  BVJ (2026-11-12, in chat), asking what happens when something opens a pane
  by itself and the desk already has four: “It seems like it should be
  consistent: give a link to the appropriate page (/sheets, /matthew-intro,
  /search, etc.) in all of them or change the last non-LIT pane in all of
  them, or open a dialogue giving the user a choice in all of them.” Today
  each does its own thing (`desk-page.js`, `desk-layout.mjs`):
  - **A Sheets pane** (the Search pane's “Make a sheet of these verses,”
    `/desk/?sheet=` from /sheets' “Open it in the Study Desk”) takes over
    the last pane that isn't a LIT pane, never the Search pane it came from
    (`showSheet`, BA60), without a word.
  - **A Book Intro pane** (an intro result, `/desk/?intro=` from an intro's
    pill) opens nothing and says “There's no room for a Book Intro pane.
    Close a pane, or open the introduction on its page.”
    (`showIntroIn`, `introMoveMessage`).
  - **A LIT pane** for a passage result, when none is open, opens nothing,
    moves the panes that follow, and says “There's no room for a LIT pane to
    show …” (`openLitBeside`, `passageMoveMessage`).
  - **A Greek pane** for a Greek result opens nothing and says “Open a Greek
    pane to see the word.” to a screen reader only; the LIT pane still moves
    (`openGreekHit`).
  - **A Search pane** from `/` says “Close a pane to open search.” to a
    screen reader only.
  - **New sheet…** and **Add pane** are commands, not openings: disabled
    with “Four is the most” beside them.
  **Decided** (BVJ, 2026-11-12, taking Claude's recommendation, the second
  of the three, “with one more piece”): every one of them follows the
  sheet's rule.
  - **A pane of that kind already open is used**, as today.
  - **Otherwise the new pane takes the place of the last pane that isn't a
    LIT pane**, never the pane the request came from (the Search pane) and
    never one set to “Stay here.”
  - **The undo bar says what it replaced, with Undo** (“Book Intro shown in
    place of Greek.”), which puts the layout back.
  - **Where no pane can give its place** (the rest are LIT panes, set to
    “Stay here,” or the one asking), the message says why and offers both
    ways on: close a pane and try again, or open it on its page, with the
    link. BVJ: “it should explain why and say the user can close a pane and
    try again OR simply navigate to the page. Not just navigate to the
    page.” Said where everyone sees it, not to a screen reader alone.
  A link back to the page alone was set aside because a link into the desk
  (`?intro=`, `?sheet=`) would send the reader back where they came from;
  a dialog, because it stops the reader at the moment they asked to see
  something. New sheet… and Add pane stay commands, disabled as today. The
  help page gets the rule's sentence (E125). Status: fixed (#574), after
  wave 1, which touches `desk-search-pane.mjs`, and before E117's strip
  (#575), whose “New sheet of N verses” opens a Sheets pane.
- **E128, rough: notice bands on /sheets stop partway across their row.**
  BVJ (2026-11-12, in chat): “The notice bands on /sheets (and elsewhere I
  think) that only span part of the row look like a mistake. Have the
  shading extend fully.” Four of the page's tinted bands with the green
  rule are capped at 60 characters (`max-width: calc(60 * var(--ch))` in
  `pages/sheets-page.css`), while the toolbar and the paper they sit
  between run wider: “Checked before printing” (`.sheets-page__check`), the
  “what prints” notice and the answer key's note (`.sheets-page__leaks`,
  `.sheets-page__key-note`), and “Shared with you” (`.sheets-page__shared`).
  The template description in the editor (`.desk-sheet__about`, E86)
  already fills its row. **BVJ's direction**: the tint fills the row.
  Claude's proposal, for the build: the words inside may keep a
  60-character line, set on the text rather than the band. Look for the
  same shape on /desk, /notebook and /search while there (a tinted notice
  narrower than the row it sits in). **BVJ** (2026-11-13): “Yes, I
  approve your proposal”: the tint fills the row, and the words keep their
  60-character line. Status: fixed (#579).
- **E129, design: a sheet card's instructions look like the sheet's own
  text.** BVJ (2026-11-12, in chat): “The instructions in the sheets editor
  cards should be visually distinguished from the other text. Right now it
  looks the same, without even a line separating them or difference in
  font.” A template's parts carry prompts, never text (SH5-2, SH5-4;
  `sheets/CLAUDE.md`, rule 21), drawn three ways, all in ink at 0.7:
  - an empty part's prompt as its placeholder
    (`.desk-rich[data-empty]::before`), in the field's own face and size;
  - a part holding only its heading, the prompt under the heading
    (`.desk-rich[data-hint]::after`), the same in italic;
  - a question's answer prompt, an input's placeholder (`desk.css`'s
    placeholder rule).
  The 0.7 is the lightest ink that keeps 4.5:1 (XA8-13), so paler is not
  the way. Something else has to set them apart: another face (Inter beside
  the sheet's text), a smaller size, a rule or tint around them, or a small
  label or glyph. A face change alone does nothing for a reader in
  Atkinson or OpenDyslexic, whose face overrides every other
  (`src/styles/CLAUDE.md`, the reader font's rule 2). Mock two or three in
  a real Sheets pane and on /sheets, light and dark, with an accessibility
  font among them. Only the editor shows prompts (nothing prints, copies or
  presents them), and the Sheets tour's example sheet shows the same.
  **BVJ** (2026-11-13): “I think most are already ok actually. I saw one
  somewhere that didn't have a distinction, but it seems like an anomaly,
  not the norm.” So no mocks yet: first a survey of every template and
  every kind of part, in a Sheets pane and on /sheets, with an empty
  notebook and with notes, highlights and bookmarks stored, to find the
  prompt that reads as the sheet's own text. **The survey** (Sonnet,
  2026-11-13, from the code, not rendered; Claude checked the stylesheets):
  every template prompt is one of the three ways above, and the forms' and
  the key terms card's short lines are smaller and dimmer, as is the
  template description (E86). The one exception is the paragraph under an
  editable passage's words, “Click a word, double-click it, or drag across
  words to choose them. With the keyboard: …” (`p.desk-sheet__hint`,
  `sheet-lit.js`): no rule styles it (the stylesheets' `.desk-sheet__hint`
  rules are for a `select`), so it is full size, upright and full ink,
  directly under the passage, in any template and with or without a
  notebook. Smaller: an empty part's placeholder is upright while a lone
  heading's prompt is italic. **BVJ** (2026-11-13, shown it on a sheet):
  “Yes, I think that was it.” It now has a class of its own,
  `desk-sheet__how`, in the rule the sheet's other notes share (smaller,
  ink at 0.75). Status: fixed (#581).
  **Reopened** (BVJ, 2026-11-13, during the Sheets tour, with a screenshot
  of a Sheets pane: “I see the instruction in the sheet that had the same
  formatting as the scripture text still looking that way. Is it just in the
  tour, or is it still not actually taken care of? Either way, something
  needs to be done.”). Not the tour's: the tour's sheet is the editor's. In
  a Sheets pane the passage's words keep the sheet's own size (15px at
  12 pt, `.desk-pane .desk-sheet__words`), while the notes follow the
  Display tray (`--sheet-ui`, E109), so #581's “smaller” was 14px against
  15 at the default size and larger than the passage at a larger one, in the
  same face, set apart by ink alone. BVJ's first words named the cure: “a
  line separating them or difference in font.” So the instruction now opens
  the tools under the passage with a line, the Footnotes section's
  (`border-top`, ink at 0.15), and is italic, as a lone heading's prompt is.
  The line holds in every reader font and at every size; neither size was
  changed, since the tray's size is the reader's and the passage's is the
  sheet's (E101, E109). Status: fixed (#584).
- **E130, wording: “Chapter View” becomes “Scripture page” with the
  preview on.** BVJ (2026-11-12, in chat, after “Continue reading · Chapter
  View” showed in My Notes on /desk): “it still says ‘Chapter View’. That
  should be replaced everywhere with Scripture page(s).” The form is the one
  /read's Study Desk card already uses, capitalized, singular or plural as
  the sentence needs (“Scripture pages,” “View Scripture page”); “(s)” was
  shorthand, never a label. **Then, while it was being built: “This change
  is only for the preview gate.”** So with the preview off every reader
  still sees “Chapter View,” and the public wording changes at launch
  (`src/scripts/desk/CLAUDE.md`, Launching, item 13):
  - **Desk-only strings changed outright**: Continue reading's line
    (`VIEW_NAMES`, `desk-bookmarks.mjs`: “Continue reading · Scripture
    page”), This chapter's link (“Read Romans 8 on its Scripture page”),
    the LIT pane heading's title (“Open the Scripture page”), and six
    sentences of the help page (“On a Scripture page, …”).
  - **Shared strings follow the preview**, the old wording without it: the
    search tray's first hint (“Scripture page, with notes”; a book's
    “book introduction”) and keys line (“Enter: Scripture page”), /search's
    first link (“Scripture page, with notes,” “Book introduction”), the
    chapter picker's footer in Read View (“Open Romans on Scripture
    pages →”), and Read View's switch (“Scripture page,” two spans swapped
    by `read-mode.css`, and its name “Switch to the Scripture page for
    Romans chapter 8,” set by `read-mode.js`). /read's card already
    swapped its wording this way (E33) and is unchanged.
  - **Comments, tests' names and the CLAUDE docs keep “Chapter View”**
    until launch, since it is still the public name; the root's naming rule
    gains one sentence. Code and storage names stay (`view: "study"`,
    `scriptureControls` “study”), and the records keep the old name.
  An introduction is the book's, not a Scripture page, so its link says
  “book introduction.” Read View keeps its name until it retires at launch.
  Status: fixed (#573, preview only).
- **E131, bug: a layout's undo bar promises Ctrl+Z, which undoes something
  else.** Found by Claude while checking E127 in the browser (2026-11-12);
  BVJ: “Yes, log it.” Every undo bar tells a screen reader “Press Ctrl+Z to
  undo.” (`showUndo`'s announcement in `undo-bar.js`, from Audit 2's NB-5),
  but on /desk Ctrl+Z steps through the notebook's history only
  (`history.js`; `src/scripts/desk/CLAUDE.md`, rule 11), and a change of
  layout writes no record. So after a layout's bar (an arrangement from the
  Layout window, “Left Reading: turned on …”, E114's Reading arrival,
  E127's “Book Intro shown in place of Greek.”), Ctrl+Z undoes the reader's
  last note, bookmark, highlight or sheet edit instead, if there is one.
  And once the bar closes after its ten seconds, the layout change has no
  undo at all: rule 11 allows that timer “only because the same undo stays
  on Ctrl+Z.” The visible words don't mention the key; only the spoken
  ones do. Two ways to fix it:
  - **The layout's bars stop naming the key** (an option on `showUndo`) and
    stay until the reader closes them or makes another change. Small.
  - **Ctrl+Z on /desk undoes layout changes too**: a layout history beside
    the notebook's, the two taken in the order they happened. It keeps what
    the bar says, and is larger.
  **BVJ** (2026-11-13): the first way. Status: fixed (#578).
- **E132, preference: the rest of the site in the desk's look.** BVJ
  (2026-11-13) asked for “a style consistency pass over the whole website,”
  still behind the preview gate. Claude audited every page (decisions D1 to
  D7, and B1 to B11, accessibility and dark-mode faults found on the way),
  mocked each look over the dev server, and BVJ chose:
  - **D1**: a second stamp, `data-restyle`, set by Layout.astro's pre-paint
    script from `lit-desk-preview` on **every device**, phones included,
    unlike `data-desk`, so the whole site changes together for a reader with
    the preview. The rules are one file, `src/styles/restyle.css`, each keyed
    to the stamp; `src/styles/CLAUDE.md` has the rules for writing there.
  - **D2**: an ordinary button is E126's Raised button at an 8px corner;
    pills are only for toggles and filters.
  - **D3**: on the Scripture pages (Chapter View, introductions, Read View)
    every green button stays solid Deep Green, in the 8px shape: the arrows
    by the heading, both chapter buttons, Back to top and Read View's
    floating button. Other pages have one green primary; the Collective's
    page and /support keep one per section. /about's contents list becomes
    plain links.
    **Changed 2026-11-17** (Site 2.0; BVJ: "Go ahead with the quiet
    buttons," then "There's no primary button at all in this version.
    Shouldn't the Luke 4 button at the bottom be green?"): Next at the
    foot is the page's one green primary; the arrows by the heading and
    Previous are ordinary buttons (D2's); Back to top is a quiet link
    drawn by `src/styles/v2/scripture.css`. Read View's floating button
    stays green until Read View retires. `SITE-2.0.md` has the rest.
  - **D4**: the Display tray's segments, the glossary's sort switch and
    /search's sort take `.desk-seg`'s look. The glossary's switch stays the
    control for the keyboard and screen readers, hidden from sight, and a
    click on either word picks that word.
  - **D5**: every card is the desk's card (a thin edge, a 10px corner, no
    shadow), and a release-notes entry gains one. **A card that is a link
    takes a light shadow** (BVJ, 2026-11-13): a button's rest shadow, and its
    lift on hover with no movement (`--restyle-link-card-shadow` is
    `--desk-btn-rest`, and its hover is `--desk-btn-lift`, so the dark values
    follow). Cards that aren't links stay flat (`--restyle-card-shadow`).
  - **D6**: small headings in tools follow E75.
  - **D7**: a link that opens a new tab carries the open-page mark (E71),
    prose included, but not a picture or icon link, nor anything in /apps'
    page body.
  - **/apps** (BVJ, 2026-11-13): only its four store buttons change. The
    dark one keeps its color, the one that matched the page turns white, and
    both take the Raised shape. The page is mirrored with the LSC site, so
    `apps.css` is untouched and the rules are in `restyle.css`. The mark was
    left off them: it made the hero's two too wide to share a row.
  B1 to B11 went to every reader in #585. Launch is item 14 of "Launching"
  in `src/scripts/desk/CLAUDE.md`. Status: built (#586, preview only).

- **E133, bug: the Greek tab said “Loading the Greek…” for about 20
  seconds** (BVJ, 2026-11-16, Mark 1 on the live site). Not reproduced: the
  same tab loaded in under half a second, and the chapter file is about
  15 KB compressed, so the wait was a request stalling, not the file. The
  tab set no time limit, so a stalled request left the message up until the
  browser gave up. **Fixed**: after 8 seconds (`SLOW_LOAD_MS`,
  `tab-greek.js`) the status reads “Still loading the Greek. The connection
  may be slow.” with Try again, which starts a fresh request beside the
  stalled one (`fetchGreekChapter`'s `fresh`); whichever brings the chapter
  first draws it.
- **E134, bug: This verse's Previous and Next moved sideways** (BVJ,
  2026-11-16) each time the reader stepped between a verse long enough to
  scroll and one that isn't: the scrollbar came and went and took the
  column's width with it. **Fixed**: This verse's scroller, in the Notebook
  and as a /desk pane, keeps the scrollbar's room (`scrollbar-gutter:
  stable`, `desk.css`).
- **E135, bug: the LIT pane's “Open on its page” showed its icon twice**
  (BVJ, 2026-11-16). E132's restyle adds the new-tab mark after every link
  that opens a new tab, skipping a link holding the desk's own mark
  (`.desk-newtab`) but not one whose whole face is the open-page icon. The
  Book Intro pane's bar and the Search pane's link beside each result had
  it too. A third showed after each chapter heading in the pane, and BVJ
  said “It only needs one.” **Fixed**: `OPEN_PAGE_ICON` carries
  `desk-open-icon`, and the restyle's rule skips a link holding it and the
  LIT pane's chapter headings (`.desk-lit__heading a`), so the bar's button
  is the one mark; the headings still open their page in a new tab
  (`restyle.css`).
- **E136, bug: new-tab marks that promised a tab, or doubled an arrow**
  (found by Claude, 2026-11-16, checking the site for other marks the
  restyle misplaced, as BVJ asked after E135). E71's mark goes on every link
  with `target="_blank"`, so it showed wherever a link carried that target
  but opened no tab, and beside an arrow that already said “go there.”
  **Fixed**: a scripture reference in the Book Intro pane, which a plain
  click turns into a move of the LIT pane, keeps no target, as one in a
  footnote already didn't (`intro-text.js`); the Notebook's Print menu
  takes the target off the choices that print this page's chapter in place
  and puts it back for another chapter (`print-menu.js`); and on /desk the
  reference preview's “Open John 3 →” and a key term card's “Flesh in the
  glossary →” drop their arrows for the mark. The term card's link also had
  no target at all on /desk, so a plain click left the desk; it now opens a
  new tab, as E34's rule says (`term-lens.js`). A modified or middle click
  still opens a tab everywhere. Left as they are: the podcast page's
  “Follow the show on Facebook” (its platform buttons carry the mark too),
  and Go deeper's three podcast links, one mark each.
- **E137, rough: with the Notebook open in a narrower window, each chapter
  drew centered and then moved left.** BVJ, 2026-11-17, clicking from
  chapter to chapter with the Notebook open in a window about 1120px wide:
  “The current load time for the Notebook panel makes clicking through
  chapter pages shift back and forth as it loads without the notebook and
  then a second later adds the notebook.” (The Site 2.0 branch logged the
  same report as its own E138, folded into this entry when it took `main`;
  there the sheet and the toolbar row move with
  the column, so it shows more.) Where the margin is too narrow for the
  Notebook the column moves left by a `translate` (`placeInMargin`), and
  that move came only once the shell had loaded. Measured frame by frame on
  the built site in headless Chrome: the first paint had the column
  centered, and about 0.15 s later (about a second in the Browser pane) it
  moved 104px in a 1024px window, 66px at 1100px, 56px at 1120px, and
  nothing from about 1232px, where the margin holds the Notebook.
  **Fixed** (PR #593): `firstPaint` (`desk-margin.mjs`) works the move out
  as well, from the numbers it already takes, as `shift` and the column's
  `center`. Layout.astro's pre-paint script repeats it and stamps
  `--desk-move` (a whole `translate`) and `--desk-bar-center` on `<html>`,
  on a Chapter View chapter only; a rule in `global.css` draws the move on
  the chapter's `move` list; margin.js makes it its own inline `translate`
  as the rail is made (`takeOverMove`), so its first placement changes
  nothing and sends no `desk:column-moved`; and `standDown()` removes the
  stamp if the desk never loads. With dragged widths nothing moved (CSS
  places that column), but its center is stamped too, for the toolbar row
  that follows it in 2.0. Measured again: the column's left edge on the
  first painted frame is its left edge two seconds on at 1024, 1100, and
  1120px, in Inter and OpenDyslexic at Medium and Extra large and in
  Atkinson at Large. A 1280px window, a minimized or floating Notebook, an
  introduction, Read View, and a page with the desk off are as they were.
  Left as it is: Read View has the same kind of move once the desk loads
  (140px at 1100px, 50px at 1280px), since its column is not the one the
  pre-paint script knows. **In the Site 2.0 look**, measured the same way
  once that branch took `main` (2026-11-17): the column, the sheet, and the
  toolbar row are in their final places on the first painted frame at 1024,
  1105, and 1120px, and only the Notebook arrives later. A trap for anyone
  measuring: headless Chrome with `--hide-scrollbars` still reserves the
  page's 15px scrollbar room while a throwaway element's scrollbar measures
  0, so the script's width is 15px out there and the column settles 7px
  after it paints. No reader's browser does that; measure with scrollbars
  showing.
- **E138, rough: the header showed its long title for a moment before “LIT
  Bible” replaced it.** BVJ, 2026-11-17, after E137: “It was flashing the
  full ‘Liberation and Inclusion Translation’ before replacing it with ‘LIT
  Bible’ on pages narrow enough to use that title.” Not the desk's alone:
  every reader had it. The header shows the long title where it fits and the
  short one where it doesn't, which takes a measurement, and the script that
  made it waited for idle time (up to two seconds) to keep its forced layout
  off the load, so the page painted the long title first. Measured on the
  built site in headless Chrome, by which title's text reached the screen:
  every load flashed at a phone's width (up to about 715px), in a computer's
  window from 1101 to about 1440px (760 to about 1160px with the preview
  on), and at every width in OpenDyslexic. **Fixed** (PR #594): the script
  is inline in `SiteHeader.astro`, right after the header's row, and the
  title is chosen before the first paint, in the row's own fonts. It does
  not measure as the page parses. The row is in its fallback fonts then,
  which are wider (the long title by 56px, the nav by up to 31px), and the
  layout a measurement forces makes Chrome paint sooner. A first version
  did measure at once, and again as each font settled: in a new tab, in
  the 90px of widths above a threshold (where the long title fits its own
  font and not the fallback), about one load in eleven painted “LIT Bible”
  for some 50 ms before the long title. The script as built asks for the
  row's fonts and measures when all of them have settled, with the first
  animation frame as the latest it waits. Measured again on the built
  site: 29 pages and widths; 144 widths across the three thresholds on a
  chapter (89 in new tabs, 55 going from page to page in one tab); and 73
  on Read View's whole book, the heaviest page. One title painted, the
  right one, every time, and the first paint is no later (a median of 108
  ms with the script, 128 without it). What is left: on a first visit,
  while the fonts are still on the network, the title is chosen for the
  fallback fonts on screen, so in those 90px of widths “LIT Bible” can
  show until the fonts arrive and the long title replaces it, as the
  letters themselves change (on a throttled first visit, at two of four
  such widths, for about 0.6 s; the seven widths outside them painted one
  title). The rule is in `src/components/CLAUDE.md`, and
  `test/header-title.test.js` holds the script's place and runs it.
- **E139, rough: the left adjuster is hard to find.** (E137 on the Site 2.0
  branch until `main` used that number, and so called in BVJ's words
  below.) BVJ, 2026-11-17,
  looking over Site 2.0's Scripture page with the Notebook open: “the left
  margin adjuster's location along the text edge inside the sheet is not
  intuitive to find. Everything else about it makes sense, with a margin in
  the sheet itself and the notes staying close to the text. So, it may be
  the least bad option.” The line is `TEXT_HANDLE` (`desk-margin.mjs`): 12px
  wide, inside the column's left padding, against the text, with nothing
  drawn at rest (BVJ's own rule for both lines). In 2.0 that puts it 50px
  inside the sheet's left edge, where today it sat at the column's bare edge.
  Claude's thought: keep the line where it is (it is the edge it moves, and
  the sheet's own edge belongs to the notes whenever a chapter has them) and
  let the small grip show while the pointer is anywhere in the sheet's left
  margin, so the margin itself points to it; the press and the resize cursor
  stay on the 12px line, so a footnote's Pin and a note keep their clicks
  (E83). BVJ, the same day: “Do your proposed E137 fix. Just note that it
  shouldn't show when interacting with a margin note or note glyph.”
  **Built** (`desk/widths.js`, `.desk-gutter--near` in `desk.css`): the
  text line's grip shows, at the pointer's height, while the pointer is on
  the bare page anywhere between the sheet's left edge and the text, down
  the reading area. “The bare page” is the rule that keeps it off a note:
  the pointer must be on the column itself or the page behind it, so a
  margin note, a note's circle or its popover, a bookmark's mark, a Pin, and
  any panel lying over the margin all turn it off; it also stays off while
  a circle's popover is open, while a mouse button is held (a selection
  being dragged across), and for a finger. It waits 120 ms before showing,
  so a pointer crossing the margin on its way to a note draws nothing, and
  goes at once. The sheet's edge is read from the column's `::before`
  (Site 2.0 paints the sheet there); with no sheet the margin is the 49px
  one would take. With notes in the margin the sheet reaches under them, so
  the gaps between notes show the grip too. Checked with a real mouse in
  headless Chrome at 1440px and 1105px, and by `test/desk-widths-hint.test.js`.
  Status: fixed (PR #595).
- **E140, rough: the Notebook's adjuster draws inside the sheet.** BVJ,
  2026-11-17, after E139 (it was E139 itself on the Site 2.0 branch): “The right margin width adjuster has a similar
  problem, but not as bad. I think the field of where the mouse is located
  when it becomes active is good, but the location of the adjuster itself
  should be in that narrow space between the sheet and the notebook panel.”
  The line between the text and the Notebook answers the pointer from 6px
  inside the column to the Notebook's edge, and drew its grip and its
  dragging hairline at the middle of that reach, which in the 2.0 look is
  on the sheet's own edge (the sheet runs 12px past the column there, half
  the 24px gap). **Built** (`placeHandles` in `desk/widths.js`; `--grip-x`
  in `desk.css`): the reach is unchanged, and the grip and hairline are
  drawn at the middle of the space between the sheet's right edge and the
  Notebook (6px wide in a 12px space). With no sheet drawn they keep the
  middle of the reach, as before. Status: fixed (PR #595).
- **E141, rough: three buttons were still round.** BVJ, 2026-11-17, looking
  over the merged Site 2.0: “I found buttons that don't match. The
  next/previous and pin buttons in the notebook are still circles/ovals
  instead of rounded rectangles. Same with the pin buttons beside the
  footnotes on the scripture page.” E126 had left glyph buttons their own
  looks and made Pin a pill, so This verse's Previous and Next were quiet
  circles and every Pin an oval, beside a chapter title whose own arrows
  are ordinary buttons. **Fixed** (`desk.css`): This verse's Previous and
  Next are ordinary buttons (8px corners; the E126 list gives them their
  fill, edge, shadow, and spent look, in place of a fade to 35%), in the
  Notebook and as a /desk pane. **Pin is a rounded rectangle everywhere**
  (6px): in This verse and the Footnotes pane (still flat at rest, sunk and
  green while pinned), beside each footnote on a chapter and in a
  footnote's popover (still quiet there), and This verse's “Note” button,
  which shares its class. This changes E126's “Toggle … or a pill (Pin,
  label chips, Show sources)”: Pin is no longer a pill. That left five
  round controls BVJ had not named, and BVJ asked about them the same day:
  “My first instinct is to leave some of the round controls round, but I
  could be convinced otherwise. What do you think? Should some or all of
  them be changed for consistency of the visuals on the site?” Claude's
  answer was a rule, that shape says what a control is (a rounded rectangle
  is a button that does something; a pill is one chip in a set, or a tag; a
  circle is a mark on the page), and so to change two and keep three. BVJ:
  “go with your recommendations.” **Changed**: /desk's “Stay here” lock is
  the ordinary button's rounded rectangle (8px; it was the one round button
  with the raised look, in a bar of rounded rectangles), and the Greek's
  “Show sources” takes Pin's (6px; a lone switch, not a chip in a set).
  **Kept round**: the label chips in My Notes and a sheet's blank chips
  (sets of chips, like the filter pills E132 gave /search, the Glossary,
  and the podcast's seasons), and a margin note's circle (a mark beside
  the text). `test/desk-buttons-css.test.js` holds all seven shapes.
- **E142, rough: Pin hangs off the sheet's edge.** BVJ, 2026-11-17, with a
  screenshot of Mark 16: “The pin buttons beside footnotes on scripture pages
  hang off the edge of the sheet a little. Narrow the button enough that it no
  longer does so.” The Footnotes list's Pin sits in the margin left of the
  note, and Site 2.0's sheet reaches 63px past the note (64px of padding less
  its 1px edge), which leaves 49px for the 14px gap and the pill; with its
  word, the pill was 53px, so it started about 3px outside the sheet at the
  default size, in Inter. **Fixed** (`desk.css`, beside the row and glyph rules): in
  `row` mode the pill takes 4px of side padding and a 3px gap, which is 44px
  (about 6px clear), and under OpenDyslexic, whose “Pin” is about 8px wider
  and whose type is not made smaller, 2px and 2px, which is 47px (about 3px
  clear). Atkinson is 44px. **The glyph alone is unchanged**: `.desk-pin--glyph`
  stays at 8px of padding, which `GLYPH_WIDTH` and the margin the desk keeps
  (`PIN_MARGIN`) restate. **Known**: where the window is narrow enough for the
  tack alone (measured at 660px, Notebook minimized) it is flush with the
  sheet's inner edge, 0.4px clear, not over it. Row mode measured 5.9px clear
  at 1024px and at 760px. Status: fixed.
- **E143, wish: the footer on /desk, and the newsletter in it.** BVJ, 2026-11-17: “let's add the
  footer to /desk,” having noticed that /sheets has the footer without the
  newsletter while /desk had none. Phase 3c hid it (2026-10-19, “The page
  fills the window and hides the footer”), and two days later the page
  began to scroll, its panes growing as the header leaves and the
  source-text notice after them, so nothing kept the footer away but the
  rule. **Built** (`desk.css`): the rule that hid `.site-footer` under
  `html[data-desk-workspace]` is gone, so the footer follows the notice.
  **The newsletter is on all three of the desk's pages too.** /desk,
  My Notebook, and My sheets each passed `hideFooterNewsletter`, from
  My Notebook's first build (1d), with no reason written down; BVJ:
  “There's no reason to leave it off those three pages.” Unsubscribe is
  now the only page without it, since its own Brevo form uses the same
  fixed ids. Status: fixed.
- **E144, bug: no Undo bar after a highlight.** BVJ, 2026-11-17, in Chrome
  on a laptop: “no Undo bar appears after a highlight, even after earlier
  marks,” and then: “it DOES show the undo bar ONLY IF the highlight
  overlaps a previous highlight.” Not a Chrome fault but a rule:
  `desk/actions.js` showed the bar after a highlight only when it removed
  one or when a new color cut into another (`plan.summary.otherColors`); a
  plain new highlight, or one that widened a highlight of its own color, was
  only spoken (BA18). That was one of phase 1b's defaults “for BVJ to judge
  on the preview” (STUDY-DESK.md: “never after a plain new highlight”), and
  this report is that judgment. Reproduced in the Browser pane on a fresh
  notebook: the first highlight showed only E74's “kept in this browser”
  offer, a second plain one no bar at all, and a color over another the bar
  with Undo. **Fixed** (`desk/actions.js`): every highlight that changes the
  notebook shows the bar (“John 3:16 highlighted yellow.” with Undo), whose
  announcement speaks the same words with the Ctrl+Z hint, so BA18 still
  holds; a press that changes nothing (the words are already that color)
  shows none. E74's offer still never replaces an Undo, so a visit's first
  highlight shows Undo and leaves the offer to the dot on the Notebook's
  tab. `test/desk-highlight-undo-bar.test.js` drives it over the real store.
  Status: fixed.
- **E145, wish: a note's words tinted at rest.** BVJ, 2026-11-17: “a saved
  note's words get no tint, before or after a reload. The margin marker does
  show, so the note saves; only the tint is missing.” Not a fault: the words
  a note hangs on are lit only while the note is hovered, focused, kept open,
  or open from its circle (STUDY-DESK.md, the margin notes' rule 4, settled
  2026-10-07), so the text carries no mark that could be taken for a
  highlight. Asked whether to tint them always, BVJ chose “Hover only, as
  now.” Status: won't fix; the 2026-10-07 rule stands.
- **E146, bug: Cancel in the unsaved-note question closed the note.** BVJ,
  2026-11-17: “the two options are “Cancel” and “Save”. I would expect cancel
  to *cancel closing the note dialogue*; however, it closes the note dialogue
  unsaved. “Close without saving” should be a third option, or something like
  that.” NB-2 (Audit 2, decided 2026-11-03) asked once before discarding, but
  the editor's own Cancel was its way to discard, so the question's Cancel
  did what the reader had just been warned about. **Fixed**
  (`desk/note-editor.js`, `desk.css`): while the editor asks, it says “Your
  changes aren’t saved yet. Save them, discard them, or choose Cancel to keep
  writing.” and shows a third button, **Discard changes**, on the left where
  Delete was (Delete hides while it asks); **Cancel** keeps the
  editor open with the words and puts focus back in them; typing ends the
  question. NB-2's second × with nothing typed between still discards, and a
  failed save's message is not cleared by the question. Cancel and Save stay
  together on the right, so neither wraps alone (OpenDyslexic).
  `test/desk-note-editor-ask.test.js`. This settles NB-2's Cancel. The
  button was first “Close without saving,” BVJ's working name; BVJ then
  suggested “Discard,” and on Claude's point that a bare “Discard” on a saved
  note could read as deleting the note, chose “Discard changes” for every
  note, since an empty new note closes without asking at all. Status: fixed.
- **E147, rough spot: “N more notes” is hard to press and easy to miss.**
  BVJ, 2026-11-17, on GF8b-6's stack of five: “it's actually a bit tough to
  click on the “N more notes,” which doesn't really look like a button,
  because the note above it expands when the mouse hovers over it. And when
  it's clicked, it's easy to miss that the This verse tab opens in the
  notebook.” **Fixed**: `.desk-note__more` is one of E126's ordinary buttons
  (edge, fill, and shadow). A note hovered, open, or holding focus comes
  over it, since the reader is reading that note (BVJ, the same day, of a
  first build that kept a hovered note under the button: “it shouldn't sit
  above a note that expands on hover. That covers the note's content even if
  that's what the user is trying to see”). So that the pointer could still
  reach the button, the note just above it first opened only after the
  pointer rested on it for 250 ms; E151 replaced that the same day, and the
  button is now reached through the hovered note. Pressing the button opens This verse **at
  the verse's notes** (`showVerse(verse, { notes: true })`, through
  `shell.js` and `panel.js`'s `lazyTab`): the “My Notes” subhead takes
  focus, the section scrolls into view in the tab, and it is tinted green
  for 1.6 seconds (`desk-notes-flash`; no motion under reduced motion, only
  the tint). `scroller()` moved into `desk/dom.js` for it, from
  `tab-mine.js` and `footnotes-view.js`. Checked in the Browser pane on John
  3:16 with six notes, the fifth long enough to be cut, under a real mouse.
  Status: fixed.
- **E148, rough spot: This verse's rows had less than My Notes'.** BVJ,
  2026-11-17: a bookmark's label “shows on the My Notes tab of the notebook
  but not on the This verse tab,” and “It should have all the options to
  interact with it on both tabs,” then of a highlight, “All this should show
  for a highlight on the This verse tab” (My Notes' row: the reference,
  “Green highlight,” the words, Remove). **Fixed** (`desk/tab-verse.js`,
  `desk.css`): every row leads with its reference, a link to its place, and
  has its buttons on the right as My Notes does. A bookmark shows its name,
  its line (“Bookmark · Stays put,” in the follow colors), the follow link
  and Move it here while it moves, Edit, Remove, its labels, and Labels…; a
  highlight names its color in words over its words, with Remove; a note
  keeps its words, Edit, and Delete. Removing any of them says what went
  (“Green highlight on John 3:16 removed.”) with Undo. Edit and Remove share
  one width, as in My Notes. `test/desk-verse-tab-rows.test.js` drives the
  tab over the real store. Status: fixed.
- **E149, decision: labels are for bookmarks.** BVJ, 2026-11-17: “I notice
  labels on highlights. That shouldn't exist. Labels are for bookmarks.”
  Asked whether notes keep them, BVJ answered “Bookmarks only.” **Built**
  (`desk-labels.mjs`'s `takesLabels`, `shownLabels`, and `LABELED_KINDS`):
  Labels… and a row's label chips appear only on bookmarks, in My Notes,
  This verse, and My Notebook, and the label filter, the search, and the
  counts read only bookmarks. A label already stored on a note, highlight,
  or sheet stays in the record (the format and the apps carry it, and the
  backup keeps it); it is simply not shown or searched. My Notebook's and the
  help page's sentences about labels now name bookmarks. This settles M8's
  scope (STUDY-DESK.md). Status: done.
- **E150, rough spot: the text line's grip showed under the notes.** BVJ,
  2026-11-17: hovering anywhere on the sheet left of the text shows the
  width adjuster (E139), which “makes sense when there are no notes in the
  margin and it's narrower,” but where notes widen the sheet, “The area
  that shows the width adjuster should not expand with it. It should stay
  the same area where the sheet USED to be.” **Fixed** (`marginLeft` in
  `desk/widths.js`): the grip's area starts where the sheet's edge is
  without notes, at most 49px out from the column (nearer where the window
  is narrow), whatever the sheet reaches under the notes. Checked in the
  Browser pane at 1600px on John 3 with notes in the margin, and in
  `test/desk-widths-hint.test.js`. Status: fixed.
- **E151, rough spot: a hovered margin note blocks the notes below it.**
  BVJ, 2026-11-17, after E147: “It's not just an issue with the "N more"
  button. Moving the mouse down over the notes makes it so that the ones
  below it are blocked. I'm not sure what a fix would be since the
  expanding is a desired behavior.” Of four ways offered, BVJ chose the
  first, the pointer passing through the part of an open note below its own
  place: “Option 1 is best, but there's an issue with that. The edit button
  is in that area that will become display only.” Then: “what about a note
  that's long enough to need to scroll?” **Built** (`notes-margin.js`,
  `desk.css`): while a cut-off note is only hovered, its card lets the
  pointer through below its place in the margin (`--desk-note-slot`, the
  box at rest), so moving down a stack opens each note in turn and “N more
  notes” is reached through it (E147's 250 ms rest is gone). Its place
  keeps the hover, as do Edit, a link in its words, and its flag. **Edit
  moved to the end of the note's first line** on every note, flagged ones
  included, over a space the words always leave for it (the text's
  `::before`, Edit's own word unseen, in the reader's font), so showing it
  covers no words and moves none. A click or focus gives the reader the
  whole card, as an open note always had: its links, its scrollbar, and the
  wheel anywhere on it. Until then a note too long for the hover's card
  (`min(60vh, 28rem)`, `desk-note--long`) fades at its foot instead of
  showing a scrollbar the pointer could not reach. Checked in the Browser
  pane at 1600px with a real mouse on John 3:16: down a stack from a long
  note to the one below and on to “1 more note,” the slot's bottom edge
  (no flicker), Edit pressed while only hovered, and a click then the wheel
  over the card's lower part scrolling the note, not the page;
  `test/desk-audit8-dom-list-paging.test.js` checks the place and the
  long class. Status: fixed (BVJ closed it 2026-11-30).
- **E152, bug: the undo bar stayed until closed.** BVJ, 2026-11-17: “Check
  the undo bar's auto dismiss timer. It seems like it's just staying there
  forever until I dismiss,” then “check all the undo bars, not just
  highlight.” The bar is one module (`desk/undo-bar.js`) for every notice,
  and it is held open while the pointer is on it or focus is in it, so a
  bar in use never closes under the reader. A mouse click on Undo or Redo
  focuses that button, and the history puts up the next notice (“Undone:
  …” with Redo) with focus moved to its button, so that bar held itself
  open for good once the mouse moved away: reproduced in the Browser pane,
  still up after 15 seconds. **Fixed**: only keyboard focus holds the bar
  (`inUse`, `:focus-visible`), so a keyboard reader's bar still waits for
  them; and closing the bar clears the hold, since a bar the × takes away
  from under the pointer gets no `pointerleave` and would have left the next
  notice with no clock. Two bars stay by design and are unchanged: a
  layout's bar on /desk, whose undo is not on Ctrl+Z (E131), and the backup
  reminder's choices (E113). Checked in the pane: after a mouse-clicked
  Undo, the Redo bar closed ten seconds after the mouse left, focus still on
  its button. `test/desk-audit8-dom-undo-bar.test.js` holds both cases, and
  both fail on the old code. Status: fixed.
- **E153, bug: a second LIT pane moved a following bookmark.** BVJ,
  2026-11-18, from the testing list: “scrolling a second LIT pane moves the
  bookmark to follow it with no dialog. Planned fix: pause and ask,” so that
  “Other LIT panes never move it on their own: scrolling a different LIT
  pane brings up the same dialog as going to a distant chapter, so you
  choose whether the bookmark follows or stays paused.” The cause was E28's
  own rule: the wheel in a pane makes it the leading one (`touch` in
  `desk-page.js`), which paused the follow, but the pane's next report near
  the bookmark counted as reading on from it and resumed the follow there,
  so a pane showing the same stretch took the bookmark over. **Fixed**: the
  flag names the pane the follow reads from (`pane`, set to the leading LIT
  pane when the follow starts or /desk opens), each report names its pane,
  and a report from any other pane can only pause it (once, with the bar and
  its “Move it here”) or leave it paused (`followStep`'s `otherPane`, which
  replaces `newLead`). Reading on in its own pane still resumes it; “Move it
  here” makes the leading pane its own; a pane that has closed (or a new
  arrangement) gives way to the pane leading; a chapter page drops `pane`,
  so /desk takes its leading pane again on the way back. Checked in the
  pane with two LIT panes at John 3:14: the left pane moved the bookmark to
  3:18; scrolling the right one paused it with the bar, and on to 3:27 left
  it at 3:18; the row's “Move it here” moved it to 3:27 and it then followed
  the right pane, and scrolling the left one paused it with the bar. Tests in
  `desk-bookmarks.test.js`, `bookmark-follow.test.js` and
  `desk-audit8-dom-desk-lead.test.js`, which fail on the old code. The help
  page's bookmark paragraph says so. Status: fixed.
- **E154, wish: "Add to sheet ▸" reaches only five sheets.** BVJ,
  2026-11-18, while deciding D13 (Collections), whose "Add to collection ▸"
  lists the five collections used most recently: “There should also be a
  way to open the full list in case it's not one of the five most recent.
  Not sure how that would work. Maybe a scrolling effect in the flyout or
  navigating to the collections page. That's a gap that needs to be filled
  for sheets too, actually.” Today the verse menu's and the selection
  panel's flyout (`sheets/sheet-add.js`, `addMenuSheets` in
  `src/lib/desk-sheet-add.mjs`) offers the five sheets changed last and
  "New sheet," so adding a passage to an older sheet means opening that
  sheet in a Sheets pane first. **Decided** (BVJ, 2026-11-18, agreeing
  with Claude's recommendation): an "All sheets…" line at the flyout's foot
  that opens a small window with a filter box and every sheet, the same
  window D13's "All collections…" will use. A flyout that scrolls was
  weighed: a hover flyout closes on a page scroll (NB3-12) and a long one
  is slow by arrow key. Going to `/sheets/` was weighed too: it leaves the
  reading page, and the passage would have to travel in the address. BVJ
  asked for it to be built first, in a session of its own.
  **Built** (2026-11-18): "All sheets…" is the flyout's last line once the
  reader has more sheets than the five it lists (`needsAllSheets` in
  `desk-sheet-add.mjs`), a finger's flat chips included. It reads the
  passage at once (the selection goes with the menu), closes the menu, and
  opens the pick window (`desk/pick-window.js`, its filter and count line in
  `src/lib/desk-pick.mjs`) where the menu was: every sheet `addableSheets`
  gives (the flyout's exclusions: no templates, newer formats or full
  sheets), newest change first, each with "Changed <date>", under a "Filter
  by title" box that keeps the titles holding every word typed, ignoring case
  and accents, and a count line ("3 of 12 sheets"). A pick is the flyout's
  own write (`planAddToSheet` in one `store.change`, then the undo bar with
  Undo and "Open the sheet"). Focus starts in the box; Down, Up, Home and End
  move through the rows (Up from the first goes back to the box), a letter
  on a row goes back to the box, Enter in the box picks the one row left
  (else moves to the first), Escape in a box holding words only clears it,
  and the ×, Escape or a pick gives focus back to the verse number the
  keyboard opened the menu from, else the passage's first. A sheet changed
  while it is open redraws it. The window takes named items, a noun for its
  count line and a pick callback, and knows nothing of sheets, so D13's "All
  collections…" (decision 10) can open the same one. Checked in the Browser
  pane on a build of the branch with eight sheets made through the flyout's
  own "New sheet": the flyout showed five, "New sheet" and "All sheets…";
  the window listed all eight; "3:2" in the box left one, and Enter added
  John 3:16 to it, with the undo bar and focus on verse 16; from a mouse
  selection in verse 17 the window opened where the panel was, the arrows
  and End moved through the rows, and Escape closed it with focus on verse
  17 and the Notebook unchanged; the dark theme too. Tests in
  `desk-pick-window.test.js` (happy-dom: the window's keys, focus and
  filter, and the flyout on a rendered John 3 adding to the oldest of seven
  sheets) and `desk-sheet-add.test.js`. The help page's "Adding passages and
  parts" says so. Asked afterward whether seven lines were too many and the
  three newest sheets would do, BVJ kept five and the order (the five, "New
  sheet," then "All sheets…"), and D13's flyout takes the same order
  (2026-11-18). Status: fixed.
- **E155, rough spot: a margin note's glyph sat in the middle of a tall
  note.** BVJ, 2026-11-18: “For notes in the margin, have the glyph in the
  first row of the note instead of centered vertically.” The glyph is the
  inside of the note's button (`.desk-note__hit`), which is a grid item in
  `.desk-note__toggle` and so stretched to the whole note, and a button
  centers what it holds: on a four-line note the glyph came to rest 41px
  below the first line, and on a cut-off note (three lines, faded) it fell
  almost into the fade. **Fixed** (`desk.css`): the button takes
  `align-self: start`, so it is only as tall as the glyph and its drop
  (`margin-top: 0.22em`), which keeps the glyph level with the first line as
  it always was on a one-line note. The note is still clicked anywhere,
  since that area is the button's `::after`, placed against the toggle and
  not the button. Only the margin note's grid is touched: the notes in My
  Notes and This verse use `.desk-item__go` and `.desk-verse__go`, and a
  circle's popover has no button around its glyph. Checked in the Browser
  pane at 1600px on John 3:16 with a four-line note: before, the button was
  92.8px tall and the glyph 41px below the first line; after, the button is
  19.5px and the glyph 4.3px below the line's top (the line is 24px and the
  glyph 16px, so level), hovering showed the whole card with the glyph on
  its first row beside Edit, and a click under the glyph and one over the
  words both landed on the button and opened the note. The test note was
  deleted afterward. `test/desk-note-glyph-row.test.js` holds the rule (it
  fails on the old stylesheet). Status: fixed.
- **E156, rough spot: a margin note kept open stayed open.** BVJ, 2026-11-18:
  “Would it be possible to have a note in the margin close if another one is
  opened? and close on any click outside it?” A click on a note adds it to
  `open`, a set with no limit, and nothing listened for a click elsewhere, so
  every note the reader clicked stayed open until clicked again (or Escape on
  it), and a page of them became a stack of tall cards. **Fixed**
  (`notes-margin.js`): one note is kept open at a time, so opening a note
  folds the last (`foldAll`, then the note opens), and a click anywhere
  outside the open note folds it. That click is heard in the capture phase on
  `document`, so a control that stops its own click still counts as outside.
  Two places do not count as outside: the open note itself (its Edit button
  and its words), and a floating panel (`.lit-panel`), which is where Edit's
  editor and a flag's review card open, so choosing Edit keeps the note open
  under its editor. A click on the verse number, the scripture, or the page
  folds it; Escape still folds it from the keyboard. A circle's popover
  already did all of this through the shared panel, so only full notes
  changed. What a note looks like open is the class `desk-note--open` and
  `aria-expanded`, so folding is those two and no redraw. Checked in the
  Browser pane at 1600px on John 3 with two notes: opening the second
  folded the first, a click on the scripture, on the page, and on a verse
  number each folded the open one, Edit kept the note open with its editor
  up, a click inside the editor and Cancel kept it open, and a folded note
  showed no leftover lift (no hover, focus ring or shadow). The test notes
  were deleted afterward. `test/desk-note-open-one.test.js` (happy-dom, the
  real `notes-margin.js`: one open at a time for the drawing and
  `aria-expanded`, a second press folds, an outside click, a control that
  stops its click, Edit, a click inside a floating panel, and a click with
  nothing open). The help page's “Notes, highlights, and bookmarks” says how
  a note opens and folds. Status: fixed.
- **E157, bug and rough spot: a verse the LIT leaves out showed nothing in
  This verse, and the Greek pane moved without saying so.** BVJ, 2026-11-18:
  navigating a This verse pane to Matthew 17:21 “just doesn't respond at
  all,” where the Greek pane goes to 17:20; “I wonder about adding a screen
  on those verses that notifies the user that the verse is not included.”
  This verse took only a verse number the page prints (`setVerse`), so a
  gap was refused: a pane already on Matthew 17 kept its old verse under a
  bar that said 17:21, and one opened fresh fell back to the chapter's first
  verse, 17:1. The Greek pane went to the verse before (BA120) with nothing
  saying why. Claude drew three ways for This verse to show a gap (one line
  naming both texts with no Greek section; the Greek section repeating it;
  each section naming its own text) and two for the Greek pane (a line under
  the bar; a mark in the Greek where the verse would be), recommending the
  third and the first. BVJ: “Yes, 3 and A.” **Fixed**: This verse shows a
  gap (`isVerseGap`) as its own view (`tab-verse.js`): its reference, “The
  LIT has no Matthew 17:21.” where the words would be, the Greek section's
  “The SBLGNT has no Matthew 17:21.” (shown whenever the Greek loads and has
  no words for a verse, so each text speaks for itself; hidden only when the
  Greek can't be had), and the LIT's own note on the gap with its Pin. No My
  Notes and no Add a note: a mark needs words, as a bookmark's refusal of a
  gap already says. Previous and Next still step over the gap. The note is
  found on the page, not listed by letter, since a revision re-letters a
  chapter's notes (Luke 17's was “cc” in the chapters' CLAUDE.md and is
  “dd” now): of the last note on the verse before and the first on the verse
  after, the one that names the missing verse as “verse 21” or “17:21”
  (`gapNote` in `desk-verse.mjs`). The Greek pane (`desk-panes.js`) puts
  “No verse 21 in the SBLGNT. Showing 17:20.” under its bar, a polite
  status, until the pane next moves (another verse, the whole chapter, or
  the reader scrolling the Greek); the Greek tab's `goToVerse` now resolves
  to the verse it went to. All eleven published gaps are missing from the
  SBLGNT too. Checked in the Browser pane at 1100px on /desk with the LIT,
  This verse and Greek panes at Matthew 17:21: This verse opened at the gap
  with note p, the Greek pane showed its line, and moving the LIT pane to
  17:22 cleared the line and brought back the verse's words, Greek and My
  Notes. `test/desk-verse-gap.test.js` opens every published gap in a real
  This verse tab (one note, naming the verse; both lines; My Notes hidden;
  Previous and Next), checks each gap against the SBLGNT, a printed verse
  after a gap, a number that is neither, and the Greek pane's line through
  a move, a return, another chapter and a whole chapter. Status: fixed.
- **E158, bug: the Greek tab's “rendered here as” quoted words the verse
  doesn't have.** BVJ, 2026-11-18, on Matthew 17:15: the LIT reads “have
  compassion,” and the Greek tab, on ἐλέησόν, said “In the LIT: rendered
  here as “act compassionately.”” “If it's not possible to have it match
  reliably across the corpus, then we can just remove the line.” The line
  printed each mark's `form`, the label /glossary groups a rendering's
  variants under, not the words in the verse: “have compassion” is one of
  18 records filed under “act compassionately,” and none of those verses
  has those words. A sweep of the 211 published chapters found 3,953 verse
  and term lines, 962 of them quoting a label the verse doesn't hold
  (“Called Community” for “community,” “deviation” for “deviations”).
  **Fixed** (`renderingsIn`, `desk-greek.mjs`): the line quotes each mark's
  own `text`, the words the build found in that verse, with a split
  rendering's pieces joined (“speaks about … contemptuously”), as the term
  lens's card heads it. A record whose words aren't in the verse gets no
  mark at build, so the line can't quote it; the same sweep finds all 4,033
  phrases in their verses. So the line stays. One limit, until alignment
  phase 2 links words: in the 73 verses holding two Greek words of one
  term's family (πίστις and πιστεύω), the line lists the term's renderings
  in the verse, which may include the other word's. Whether a label like
  “act compassionately” is the right heading on /glossary is a separate,
  editorial question. `test/desk-greek.test.js` holds the rule. Status:
  fixed.
- **E159, design: a button takes its background's color.** BVJ, 2026-11-18,
  on D13's first mocks: “I notice in the mock there are buttons with the
  same color as the background. That should never be the case.” Measured
  on D13's second draft, which uses only the site's own classes (each
  button's fill against what lies behind it, both composited, as WCAG
  contrast). In light, an ordinary button's white (`--desk-control`) on a
  raised surface (#FAFAF8: a sheet, a panel, a window, the pane bars) is
  1.045:1. So a window's Cancel, `.desk-item__delete` and
  `.desk-item__edit` on a Site 2.0 sheet, and My sheets' quiet row
  buttons are held apart from it only by their edge and shadow. On the
  cream page (#E1DFD9) the same white is 1.33:1. In dark, the ordinary
  fill (`rgba(ink, 0.07)`) is 1.16:1 on the page and 1.20:1 on a raised
  surface. An edged button with no fill is 1:1 anywhere: Labels' “Add”
  (`desk-labels__add`) and `desk-offer__later`. Outside the desk, the
  footer's Subscribe is white on the footer's #FAFAF8. Glyph buttons, menu
  items, and quiet links have no fill by design (E126) and aren't part of
  this. The same day BVJ asked of the second draft's order switch: “Do
  other toggle pills take the background color, or should the unselected
  options have a white background?” The other pills fill them with
  `--desk-control` inside a `--field-border` edge (the Display tray's
  `font-tray__seg`, the glossary's `category-toggle`, /search's
  `sort-toggle`; restyle.css). Only `.desk-seg` has no fill, so its
  unchosen options are the background: My Notes' scope choice, the Greek
  tab's Lexicon switch, the margin-note settings, and D13's order switch.
  It takes the other pills' fill and edge with this fix, since on a raised
  surface that fill is the 1.045:1 white above. **Not fixed in D13**: the
  fix belongs in the classes (restyle.css's
  ordinary-button list and its dark twin, desk.css's tokens), so every
  page takes it at once, D13's included. Options to mock for BVJ in both
  themes: a fill a step darker than the surface it sits on, the cream as
  the fill on raised surfaces, or `--desk-control` set per surface. Status:
  fixed (#610). Light keeps white, dark keeps ink at 7%, and a disabled
  ordinary button keeps its fill; every edged button with no fill joined a
  kind, and `.desk-seg` took the pills' fill and edge.
- **E160, preference: one look for a toggle that is on.** BVJ, 2026-11-18,
  on the first mocks' order switch, drawn in sky: “Do toggle buttons ever
  use sky? I don't mind it, but it should be consistent sitewide.” Sky
  never marks a toggle. It appears only in the home chat's reader bubbles
  (`--v2-sky`, `--v2-tint`; Site 2.0), and the mock's sky was Claude's own
  invention, redrawn as `.desk-seg` in the second draft (D13, decision 25).
  The site has two on-looks, by shape. A segmented choice fills its chosen
  segment with the text green and sets its words in the light surface
  color: `.desk-seg` in the desk, the Display tray's `font-tray__seg`, and
  the glossary's `category-toggle`. A lone toggle button that is on is
  sunk, with a text-green edge and words (E126). Whether the two shapes
  should share one look is BVJ's call. Status: answered for Featherboa
  (BVJ, 2026-11-26; `SITE-FEATHERBOA.md`, "The kit"): one look, a fill or a
  green underline with a heavier weight, and the green-filled segments
  become tabs or a plain row of choices. Not built; today's two looks stand
  until it is.
- **E161, rough spot: a row's reference link runs to its buttons.** BVJ,
  2026-11-18, on D13's second draft: “the whole row after the verse or
  title link is a button/activates the link. Should it be that way, or
  should it be limited to where the text is?” Two patterns are behind it.
  A sheet's row (`desk-sheet__open`, My sheets and the Sheets pane) is one
  button across its card on purpose (E64, E89), and the second draft's
  list of collections copies it. A record row's reference
  (`a.desk-item__ref`, My Notebook's rows from `record-rows.js`, which
  the collection page reuses) is a grid item, so it stretches across its
  column to the buttons: on the mock, 578px of link around about 100px of
  words. No rule chose that, so the pointer, the hover, and the click
  reach blank space, and the focus ring spans it. A note's words are a
  third pattern: in My Notes and This verse the note itself is one link to
  its verse on purpose, stretched over its words so a link typed in them
  stays its own (`desk-stretch`, N4). This verse's references already kept
  to their words (`.desk-verse__main` sets `align-items: flex-start`). BVJ
  took Claude's recommendation: “Go with your row link recommendations.”
  **Fixed** (`desk.css`, `.desk-item__ref` sits at its column's start): a
  row's reference is only as wide as its words wherever a `.desk-item` row
  is drawn (My Notebook, My Notes, a pinned footnote's row, Continue
  reading, and the collection page from D13's step 2). Sheet cards and a
  note's stretched words keep one control across them. Status: fixed.
- **E162, bug: the builder's word box refused commands.** BVJ, 2026-11-18:
  “It should be possible to type the search commands into the word builder
  field in the search commands window. Right now, it doesn't accept
  non-letter characters.” The box stripped spaces and symbols (GK3-15),
  so “πίστις.gen” became “πίστιςgen.” **Fixed** (`readCardBox`,
  `greek-builder.mjs`): the box reads as the field does. A card's word and
  its filters are typed together, as dots or as words (“πίστις.gen,”
  “pistis genitive”), and a filter typed turns its menu choice on; the box
  shows the card as the field writes it, so a menu choice rewrites the box
  to match. A comma, “>”, or “and” or “then” with a space after it starts
  the next card, and the typing moves to that card's box (“and” waits for
  its space so “Andreas” is never cut). How close (“~0,” “anywhere”) and
  the order, typed in a box, set the whole search's. What doesn't read yet
  (“πίστις.ge,” “pistis g”) waits quietly while the box is being typed in,
  the card holding what reads before it; on leaving the box it tidies to
  the notation, or keeps what didn't read with the reason under it (“Two
  words need a comma or “>” between them…”). A “=” is left out with a
  note, since the builder can't show one form only. A command clicked in
  the window's list while a box has focus goes into that box
  (`insertHere`), where it went to the field before. `cleanWord` and
  `splitWords`, which only the old box used, are gone.
  `test/greek-builder.test.js`, `test/greek-commands.test.js` and
  `test/greek-builder-box.test.js` (a real DOM: the click, the move to the
  next box, the tidy on leaving) hold it. Status: fixed.
- **E163, rough spot: /search's chapters by topic could only go on a sheet
  all together.** BVJ, 2026-11-18: “the keyword results allow adding all or
  selecting some of the results to add to a sheet. That’s as it should be.
  For topic results, it only allows adding all of them, not selecting
  specific ones. It should match the keyword results behavior. Same for any
  other results sections that can be added.” Until then the chapters' head
  row had no box and its button took every chapter (“All 12 chapters go,
  each whole.”). **Fixed** (`sheets/search-sheet.js`): each chapter row has
  a box, and the head row is the verses' own: the box that checks all of
  them (every chapter the topic found, not only the 50 shown), the count
  line and Clear checks, and a button that adds nothing until a chapter is
  checked (“Add checked chapters to a sheet…”, then “Add 2 chapters to a
  sheet…”). Each checked chapter still goes whole. The two groups keep their
  own checks, and a sheet of a topic is named for the topic every checked
  chapter carries. The words are E116's, which now take the noun
  (`desk-sheet-gather.mjs`). These are the only two groups /search can add
  to a sheet; its Greek results have no add of their own.
  `test/desk-search-sheet-head.test.js` drives it. In checking it, the
  green rule E116 gave a checked result was found missing under Site 2.0
  (verses too): the restyle's card shadow outweighed `desk-search.css`'s
  rule. BVJ saw the two side by side: “add it back.” `v2/search.css`
  restates it over the restyle's shadows, at rest and on hover. Status:
  fixed.
- **E164, wish: the Greek search finds words in any order unless asked
  not to.** BVJ, 2026-11-18: “When typing pistis,agape,elpis into the
  search bar with Greek results selected, I would expect it to show me
  verses with all three of those words in any order… The default should be
  any order, and there should be a command element that specifies exact
  order.” Until then “,” and “and” kept the order typed, and “&” or “any
  order” lifted it. BVJ chose “>” for the order (“confirmed”), with “then”
  as its word. **Done** (`parseGreekQuery`, `greek-query.mjs`): a comma or
  “and” is any order, and one “>” or “then” puts the whole search in the
  order typed, since a search has one order setting. “&” and “any order”
  are still read and still mean any order, winning over a “>”, so an old
  search with them runs as it did; an old search with only commas now
  finds more (the same verses, and those with the words the other way
  round). The commands window lists “>” beside “,” and drops “&”, its
  first example is written with “>”, and a new one searches “pistis,
  elpis, agape” (1 Corinthians 13:13). The builder writes “>” when “In this
  order” is on (it was “Either order”), and its cards say “and” or “then”
  between them; its add button is “+ Another word.” A “>” clicked in the
  window with no word before it adds nothing, since a field starting with
  “>” is a Notebook command. `test/greek-query.test.js` searches faith,
  hope, and love both ways against the committed data. It was logged as
  E161 on its branch (#616) and renumbered on merging, since main's E161
  is D13's. Status: done.
- **E165, wish: /search's Greek results can't go on a sheet.** BVJ,
  2026-11-18, the end of E163: “Same for any other results sections that
  can be added,” then asked for this. The keyword verses (E116) and the
  chapters by topic (E163) had boxes and a head row; the Greek group, the
  only one a Greek search shows, had neither. **Fixed**
  (`sheets/search-sheet.js`, a third entry in `KINDS`): each Greek row has
  a box, and the group has the verses' head row (the box that checks every
  verse found, not only the ten on screen; the count line and Clear checks;
  a button that adds nothing until a verse is checked, “Add 3 verses to a
  sheet…”). Each checked verse goes on the sheet as its verse, in Bible
  order with neighbors joined, as a keyword search's do. Three calls of
  Claude's, open to BVJ: (1) **the noun is “verse,”** since a verse is what
  goes: a lemma search lists a row per word matched, so a verse holding the
  word twice (Galatians 5:13 has ἐλευθερία twice) has two rows and one
  check, and the head row counts verses (“Check all 227 verses” under “243
  Greek occurrences of πίστις”); (2) **the sheet is named Greek: “πίστις”**, for the Greek
  word shown (so “faith” under the Greek type names the word it found, not
  the English typed), the form under Exact form only, or a command as typed
  (Greek: “πίστις.gen”), where a keyword search's is Search: “…”;
  (3) **the head row sits under the group's title**, as in the other two
  groups (under Site 2.0 its button joins the title's row), so it comes
  above the Greek word's line and Exact form only, not just above the rows.
  Picking another of a query's Greek words keeps the checks only on verses
  the new word is also in, as the book filter does (BA132). search.js now
  sends the Greek hits with `lit:search-results` (`greek`, every hit, and
  `greekWord`), and announces no results when it clears the page, so no head
  row outlives its search. `test/desk-search-sheet-greek.test.js` drives it.
  /desk's Search pane was left for BVJ to decide, and is E166. Status: fixed.
- **E166, wish: /desk's Search pane can't put topic chapters or Greek
  verses on a sheet.** BVJ, 2026-11-19, answering E165's open question:
  “Yes, add them, and also for topic matches. It should have full parity
  with the search page.” The pane's verses had E117's boxes, strip and +;
  its chapters by topic and its Greek verses had none. **Fixed**
  (`search-pane.js`, a `PICKS` table like /search's `KINDS`): each group
  keeps its own checks and has its own strip under its title, with E117's
  words (“chapter” for the topics), the + on every row, nothing checked
  adding nothing, and a new sheet named as /search names it (the topic's
  label, or Greek: “…” for the word shown, the form under Exact form only,
  or a command as typed). A chapter goes whole, its last verse read from
  the committed verse counts (`verseCount`; /search fetches the verse
  files, which give the same number). A Greek verse matched twice has two
  rows and one check, its strip sits above the word's line, and another
  Greek word or Exact form only keeps only the checks it still finds. An
  introduction among the topic's results has no box, as on /search.
  Emptying the box now forgets the checks, as /search does (it had kept
  them for the same query typed again). `commonLabel` moved into
  `desk-sheet-gather.mjs` so both places name a topic's sheet by one rule.
  Parity also needed the pane to find the same chapters: it had matched a
  topic exactly and stopped at 50 chapters, where /search has no cap and
  lets one word find every topic that holds it (“debt” finds “debt
  release”), naming those topics on each row. That matching is now one
  function, `topicMatches` in `search-core.js`, which both call, and the
  pane merges its chapters as /search does, so a chapter under two such
  topics comes once. `test/desk-search-pane-groups.test.js` drives it over
  the real Greek data. Status: fixed.
- **E167, wish: the rest of /search's parity in the Search pane.** After
  E166 Claude listed where the pane still differed from /search; BVJ
  (2026-11-19) chose two: “1 and 3. For 1, the excerpt might better be
  shorter than what is on /search, so that it doesn't take up as much space
  in the smaller display area. Maybe enough to fill one line, or just a few
  words on either side of it.” **1, a Greek row's verse**: /search's card
  shows the whole Greek verse with the word marked, its parsing, and the LIT
  verse; the pane's row showed the reference and the form. **Fixed**: the
  parsing follows the form (“ἐλευθερίαν · noun, accusative feminine
  singular”), then a line of the verse's Greek, three words either side of
  the word and “…” where it was cut (`verseGreek`'s `around`, in
  `greek-commands-ui.mjs`), cut to one line with “…” in a narrow pane. A
  command match keeps its forms and shows no parsing, since it names
  several words. A line of the LIT verse came first too, but BVJ found it
  didn't help (2026-11-19): “Having the greek and the LIT is a nice idea,
  but it doesn't actually show the part of the LIT rendering with the Greek
  word in it.” Only the alignment can find those words: today, the glossary
  terms' renderings (`src/data/alignment/`), which alignment phase 1b widens
  term by term, while phase 2's word by word is unpublished. So, for now:
  “having the reference be a link
  that can open, like it is in footnotes, articles, etc. might be the best
  alternative. The more precise, in line display will be more possible once
  alignment 1b work is done.” **Fixed that way**: the LIT line is gone, and
  a Greek row's reference is drawn as a scripture link (the text green,
  underlined; `.desk-search__row--greek`). The row already previewed its
  LIT verse on hover with “Open …” (`ref-preview.js` takes every
  `.desk-search__link`), and a click opens the word in a Greek pane and
  moves the LIT pane to the verse, as before. **3, any sheet**: /search's button
  opens a chooser of every sheet; the pane added only to the sheet a Sheets
  pane shows, or to a new one (E117's option A). **Fixed**: E117's buttons
  stay, and a third, “Choose a sheet…”, opens the pick window “All
  sheets…” opens (E154), with New sheet at its top and every sheet that
  can take a passage, newest first. A pick adds what is checked then, and
  the sheet is shown as a new one is (E127's rule), in one bar with Undo.
  Status: fixed.
- **E168, wish: an easy way back after a search result moves the panes.**
  BVJ, 2026-11-19: “It does feel like if I click a search result in the
  search pane, so it moves all the other panes, there should be an easy way
  back to where I was before I clicked that result. But I'm not sure about
  the approach to take.” Claude (Fable) recommended a “← [place]” button on
  each LIT pane's bar, appearing after any jump and returning to where the
  reader last scrolled themselves, and BVJ said: “Go with Fable's
  recommendation.” During the build BVJ added: “Scrolling shouldn't
  automatically clear the history of jumps. What if I search, jump to a
  result, scroll to see the context, and then want to go back?” **Fixed**
  (`desk/lit-back.js`, its rules in `src/lib/desk-way-back.mjs`):
  - **Jumps**: a Search pane result (a verse, a topic's chapter, a Greek
    result, Enter on a typed reference, an introduction that moves the LIT
    to its book's chapter 1), a record's reference in My Notes, a scripture
    reference in a Book Intro pane or a footnote, a sheet passage's “Show in
    the LIT” (the same route, `showPassage`), a place typed in any pane's
    passage bar, a book picked from the Book Intro pane's list, and a result
    of the Greek pane's own search. desk-page.js commits them with
    `commitJump`, and `follow` tells the pane. **Not jumps**: the chapter
    arrows and the ← → and [ ] keys (the other arrow is the way back), This
    verse's Previous and Next, the Greek's scrolling, a layout put back.
  - **Where the reader was** is the pane's place when the jump came: where
    they last scrolled, or what last moved it otherwise. A run of jumps with
    no reading between keeps only the place before the first.
  - **Scrolling never takes it away** (BVJ's addition). Reading on at a
    result and jumping again puts the place read on to above the earlier
    one, so the button is a short history (up to 20 places): pressed, it
    names the place before, and goes when none is left. Reaching the newest
    place by any route takes it off. **Claude's calls, open to BVJ**: a
    history rather than one place (so a second jump doesn't lose the first
    place), no Forward, and the button going away once the history is empty.
  - **The button** is a quiet one (E126's fourth kind), first on the LIT
    pane's bar: an arrow and the place underlined in the text green, “←
    John 3:16,” named “Back to John 3:16,” with the shared tooltip. Where
    the bar is under 32em (38em in OpenDyslexic) it is the arrow alone, and
    a long name never takes more than half the bar. Measured on the built
    page with “1 Thessalonians 5:23”: the name shows from a 480px bar at the
    default size (a LIT pane beside one other at 1024px), and the bar keeps
    one row at 280px in OpenDyslexic at Extra large, where the arrow costs
    the field 38px (that field was already too narrow for “John 3:16”
    there, with or without it). When it goes, its
    keyboard focus goes to the text. It moves only its own pane, and the
    panes that follow it come along. A jump that also opened a pane or took
    another's place keeps E127's undo bar for the whole layout.
  - **Each LIT pane keeps its own, in memory for the visit**: nothing is
    stored, so no new key and no change to /privacy. Ctrl+Z still undoes
    notebook changes only (rule 11; E131). A tour makes none, and starts
    and ends with none on any pane.
  - **The Search pane's note line names it once a visit**: “The LIT pane
    moved to Romans 8:1. To go back to John 3:16, press ← on its bar.”
  - **The arrow alone is an ordinary button** (BVJ, 2026-11-19, after
    trying it on the live site: “When there's not enough room for the verse
    reference and it only shows the arrow, it's subtle and easy to miss. Can
    we turn that into a button? Putting a rounded square with the shadow
    behavior other buttons have? The style of the longer version with the
    verse reference can stay as it currently is.”). It takes E126's ordinary
    look in a 30px square with the 8px corner, like the Show eye beside it:
    the control's fill and edge, the shadow at rest, the lift on hover, sunk
    when pressed, and ink for the arrow, since an ordinary button's green
    words mean on or open. Only the bar's width says which kind it is, so
    the look is restated under the same container queries at the end of
    `desk.css`, not added to the ordinary list.
  `test/desk-way-back.test.js` holds the rules and
  `test/desk-way-back-dom.test.js` drives the pane, the bars and the routes;
  `test/desk-buttons-css.test.js` holds the arrow's ordinary look.
  Status: fixed.
- **E169, bug: buttons E159 missed, the color of what lies behind them.**
  BVJ, 2026-11-19, on D13's review: /collections/' “New collection…”, then
  every action on a collection's page (Add passage…, Make a sheet, Add to
  sheet…, Rename…, Print, Delete), showed the cream through a faint edge:
  “Fix this one to the SITE 2.0 standards, and do a sweep for any others
  we've missed.” E159's sweep (#610) measured the pages as an empty
  notebook draws them, before /collections/ existed, so a button drawn only
  beside records, or only in a menu that wasn't opened, was never measured.
  Two causes:
  - **`.desk-sheet__btn` was ordinary only inside a sheet.** E126 scoped it
    to `:where(.desk-sheet, .sheets-page)` so the phone's shared sheet would
    keep `desk-sheet-view.css`'s look, but that viewer never loads
    `desk.css`, so the scope only took the fill from every such button
    drawn elsewhere: the collections page, and any window or bar that uses
    the class. The scope is gone, at the same weight.
  - **A highlight color's swatch** (`.desk-swatch` as a button: the verse
    menu's and selection panel's Highlight row, and the color filters in
    My Notes and My Notebook) drew `--surface-raised` inside an edge of ink
    at 18%, so in a menu or a panel it was the color of the surface. It is
    a flat toggle now (`.desk-swatch:where(button)`, a class's weight), its
    chosen filter the toggles' on look; a swatch that labels a highlight in
    a row is a span and keeps no edge.
  **The sweep**: on this branch's build, with the preview on and a notebook
  holding one of each kind, a sheet, and two collections, every button with
  an edge or a shadow was measured on 33 pages in both themes (its own fill
  composited over what lies behind it), then again with each menu, window,
  popover, and Notebook tab opened in turn. **Left alone, on purpose**:
  /apps' church-year chips (mirrored with the LSC site, as #610 left them),
  and /search's ⓘ tip, a glyph button (E126). With it BVJ asked for one
  primary button on each collections view (E126's “at most one per pane or
  view”): “New collection…” on the list, as “New sheet…” is on My sheets,
  and “Add passage…” on one collection. Status: fixed.
- **E170, bug: /desk's LIT pane had no "Add to sheet" in its verse menu.**
  BVJ, 2026-11-19, reviewing D13: “There is no "add collection" or "add to
  sheet" menu item in the verse menu in the LIT pane. That seems like an
  oversight,” then, after finding an old Cloudflare preview had been open:
  “The add to collections option is there on the live site, as you said. It
  should have add to sheet too.” From 3f the LIT pane's menus had only a
  “Sheets” row, “Add to “…”,” shown while a Sheets pane held a sheet, though
  S12's decision 3 gave Chapter View its flyout “as /desk's LIT pane has
  it.” **Fixed**: the LIT pane's verse menu and selection panel have
  Chapter View's “Add to sheet ▸” row (`sheets/sheet-add.js`, for `d.view`
  “desk” too), in the same place, before Add to collection. While a Sheets
  pane shows a sheet the row is split, as “Copy text” is: its own button,
  “Add to “Lent”,” adds there in one press through that pane's editor
  (`paneSheet`, sheet-pane.js, which desk-page.js hands `initActions`), so
  the passage shows in the pane at once, as the old row did; its chevron,
  “Add to another sheet,” opens the flyout, where a pick of the pane's sheet
  also goes through the pane. The old “Sheets” row is gone, and the Sheets
  tour marks the new button. **Checked against Chapter View's menus**, the
  LIT pane's now lack only two rows, both by earlier calls: “Print ▸” (E40:
  a print from /desk would need the Print menu's new-tab route) and “Show in
  Notebook” (My Notes follows the LIT pane instead). Test:
  `test/desk-lit-pane-add-to-sheet.test.js`. Status: fixed. **The split row
  and its one press were taken out the same day** (E172).
- **E171, bug: a collection's passage lost its verse numbers, italics, and
  line breaks.** BVJ, 2026-11-19, reviewing D13: “I added Matthew 5 to my
  first collection. It added it with no verse numbers or text formatting
  (like italics on quadrans). It should be formatted like it is on
  scripture pages, but without footnote markers, etc. Only the text,
  paragraph formatting/line breaks, text formatting like italics, and
  chapter and verse numbers.” Then: “And it should have a collapse/expand
  feature for passages that span more than three lines. But printing should
  always print expanded.” The page read the passage through `passageWords`,
  then dropped every superscript and kept only its text, so verse numbers
  went with the footnote letters, and poetry lines ran together
  (“Life-breathbecause”). **Fixed** (`collection-page.js`,
  `collection-view.js`):
  - **The words are the chapter's own blocks**, as `passageWords` hands them
    to a sheet: paragraphs, poetry lines, italics, and verse numbers, with
    footnote letters dropped, in a sheet passage's look (`.desk-sheet__words`).
    A bookmark's verse on the page is drawn the same way. Scripture pages
    show the chapter's number only in their title, and the row's reference
    names it here.
  - **Past three lines the words are cut**, the last line faded, with the
    caret a pinned footnote has in My Notes (E118): “Show all of Matthew
    5:1–12,” then “Show less of….” It shows only when the words are cut or
    open, stays open for the visit, and is measured again when the words'
    box changes size. A line clamp can't reach into paragraphs, so the cut is
    a height of three lines (`3lh`, `v2/collections.css`).
  - **Print shows every passage whole**, with no caret.
  - /collections/ carries `#hbq-description`, which a poetry block's
    `aria-describedby` names, as /sheets does.
  Test: `test/desk-collections-passage-words.test.js`. Status: fixed.
- **E172, preference: no one-press “Add to sheet,” and “New sheet…” asks for
  a title, as collections do.** BVJ, 2026-11-19, after E170: “I see a
  one-click add to new sheet in the flyout in the desk pane, but I didn't
  think we were doing those. We decided against it for collections due to
  the risk of accidentally adding to the wrong collection. The same applies
  for sheets.” Then: “There should be a Add to new sheet option in the
  flyout,” and “It should match what we did with collections.” Asked two
  things, BVJ chose both recommendations: “New sheet…” opens the window
  “New collection…” opens, and the flyout lists the five sheets changed
  last, with no place of its own for the sheet a Sheets pane shows. This
  extends D13's decision 17 (“No remembered pick”) to sheets. **Fixed**
  (`sheets/sheet-add.js`, `desk-sheet-add.mjs`):
  - **E170's split row is gone**, and with it the one-press “Add to “…””
    the LIT pane's row had from 3f: the row is Chapter View's “Add to sheet
    ▸” whatever a Sheets pane shows. A pick of the pane's sheet in the
    flyout still goes through the pane, so the passage shows there at once.
  - **The flyout is Add to collection's**: the five sheets changed last,
    “New sheet…”, and past five “All sheets…”.
  - **“New sheet…” opens collections' name window**
    (`collections/name-window.js`): “Add to sheet” over “New sheet,” the lead
    “John 3:16 will be its first passage.”, and a Title box that starts as
    the passage's reference, selected. Create makes the blank sheet holding
    the passage under that title; Cancel makes nothing; an empty title is
    asked for. The undo bar says “John 3:16 added to “Lent study.”” for a new
    sheet as for any other (it said “is on a new sheet”), with Open the sheet.
  - **The Sheets tour** marks the row, since the button it marked is gone
    (`useAsTarget` went with it), and its “Add a passage” card and the help
    page say what the flyout holds.
  **One gap, accepted with the choice**: a sheet just started from a
  template in a Sheets pane isn't written until its first edit (SH6-7), so
  it isn't in the flyout until then. Tests:
  `test/desk-lit-pane-add-to-sheet.test.js`, `test/desk-pick-window.test.js`,
  `test/desk-sheet-add.test.js`. Status: fixed.
- **E173, preference: no Book Intro pane.** BVJ, 2026-11-19, deciding the
  Collections pane (STUDY-DESK.md, D13, decisions 26 to 36): “let's do away
  with the Book Intros pane, which will give us more room for the
  Collections pane in the dropdown menus.” It reverses E53's pane, so the
  menus' kinds stay at eight with Collections in. What becomes of each way
  in (the website's choices, for BVJ to change):
  - **A Search pane's introduction result** opens the introduction's page in
    a new tab, as an article's result does, which is what it did before
    E53. “Matthew intro” typed there (E123) does the same.
  - **An introduction page's Study Desk pill** opens /desk at the book's
    chapter 1 (`?place=romans-1`, with no `&intro=`). An old `?intro=` link
    is stripped and otherwise ignored.
  - **A layout saved with a Book Intro pane** reads back with This verse in
    its place (`RETIRED_KINDS`, as `kept` became My Notes), so the reader's
    layout isn't thrown out for the original.
  - **What goes**: the `intro` kind in `KINDS`, `intro-pane.js` and
    `intro-text.js`, `showIntroIn`, `parseIntroParam`, `stepBook`, the
    pane's styles in `desk.css`, its entries in E127's rule and in E168's
    list of jumps, and its tests (`desk-intro-pane-images`,
    `desk-intro-text`, and its cases in the layout, search pane, way back,
    and text size tests). `introPath` stays, as the guard for the new-tab
    link (SEC-1).
  - **Words**: the Study Desk tour's card on the panes that follow drops
    Book Intro (its id kept, so it isn't offered again as new), and so do
    the help page's “The kinds of pane” and “Panes that follow.”
  **Fixed** (step 3 of the pane's order of work), as above, with three
  details the list didn't settle:
  - **Enter on “Matthew intro”** opens the page in a new tab and the pane's
    note says “The Matthew introduction opened in a new tab.” Its “Go to
    Matthew introduction” row is a plain new-tab link, with no second link
    beside it.
  - **The pill on an introduction page** has the accessible name “Open in
    Study Desk at Romans 1” (it was “Open the Romans introduction in Study
    Desk”); its visible words are unchanged.
  - **`makeInert`'s `siteImages` option went too** (`desk-inert.mjs`):
    the Book Intro pane was its only caller (E120), so every image a
    fetched page holds is removed again, with no exception left to guard.
  The help page's example for E127's undo bar is now “Sheets shown in place
  of Greek.” Tests: `test/desk-layout.test.js` (a saved Book Intro pane,
  pinned or not, reads back as This verse with its place and pin),
  `test/desk-audit8-dom-search-pane.test.js` (the typed introduction's row
  and Enter), `test/desk-search-pane.test.js`, `test/desk-inert.test.js`;
  `desk-intro-pane-images` and `desk-intro-text` went with the pane.
  Status: fixed.
- **E174, bug: the New collection window asked for a name only.** BVJ,
  2026-11-20, with a screenshot of the window opened from a verse menu's
  “Add to collection ▸ / New collection…”: “I thought we fixed this, adding
  a description to the New collection window.” No change on record had
  added it: Rename… on a collection's page asks for its name and
  description, but `openNewCollection` (`collections/new-collection.js`)
  gave its window a Name field alone. **Fixed**: the window has a
  Description field under Name, the same one Rename… has (several lines, up
  to 1,000 characters), and optional, since only the first field is
  required; a description given is kept with the new collection
  (`createCollection` took one already). Every way in uses that window, so
  each gets it: the collections page's “New collection…,” the one in My
  Notebook's Collections section, Add to collection ▸'s, and the pick
  windows' “New collection…” action row (This verse's
  Add to collection…, “Add these N to a collection…,” and a label's “Add all
  bookmarks labeled…”). The Collections popover's own inline name box on a
  row is unchanged. The help page's “How collections work” says the window
  asks for a description too. Tests: `test/desk-collections-page.test.js`
  (left empty, none is kept) and `test/desk-collections-add-menu.test.js`
  (given from a verse, it is kept). Status: fixed.

- **E175, preference: no collection filter in My Notes or My Notebook.**
  BVJ, 2026-11-19, looking at the Notebook's My Notes with two collections
  kept, where a row of “All collections,” “First collection,” and “Second
  collection” sat under the label filter: “It feels like if people want to
  find out what's in a collection they can go to the collections page or the
  study desk pane. It mostly just clutters the notebook.” And: “That would be
  true of My notes tab in the notebook and My notes panel in the desk.” Asked
  whether My Notebook's “Any collection” select went too: “All three.” It
  reverses the filter D13's step 6 built (STUDY-DESK.md, D13, “In the
  Notebook”). The Collections pane (decisions 26 to 36) shows what a
  collection holds, passages and headings included, which the filter never
  could.
  **Fixed.** What went:
  - **My Notes** (`tab-mine.js`: the Notebook panel's tab and /desk's My
    Notes pane): the row of collection toggles, the “Its 4 passages are on
    its page.” line, and “Nothing here is in that collection.”
  - **My Notebook** (`kept-list.js`, /notebook): the “Collection” select and
    its passages line.
  - **The two subscriptions** to `{ kinds: ["collection"] }` that kept the
    filter current (`panel.js`, `desk-panes.js`), and the model's
    `collectionFilter` and `filterRecords`' `recordIds`, which only the
    filter used.
  What stays: each row's “Collections…” button, My Notebook's Collections
  section, the notebook search's “Collections” group (by name), and “Add
  these N to a collection…”, which answers the search and the label filter.
  The help page's “Finding things” now sends a reader to a collection's
  page, and its “From a label” paragraph says “its list” for My Notebook's,
  since “Add these 12” is there and not in My Notes. Test:
  `test/desk-collections-filters.test.js` holds that neither list has the
  filter and that the name search still works.
  Status: fixed.
- **E176, preference: My Notes has “Add these 12 to a collection…” and a
  link to My Notebook.** BVJ, 2026-11-19, working through D13's review
  list, with a screenshot of the Notebook panel's My Notes searched for
  “Torah” beside item 3c (“In My Notebook, with a search or the label filter
  on, ‘Add these N to a collection…’ adds exactly what the list shows”): “I
  don't see this.” The button was built on My Notebook's list alone
  (`kept-list.js`, drawn only on /notebook), where decision 5 put it, and
  the panel's My Notes is another list (`tab-mine.js`). Asked whether My
  Notes should have it too, BVJ chose “Yes, add it,” and added: “And add a
  way to the My Notebook page from the My notes.” This widens decision 5
  from My Notebook to both lists. **Fixed** in `tab-mine.js`, so the
  Notebook panel's tab and /desk's My Notes pane alike:
  - **One quiet line under the count**: “My Notebook,” a link to
    /notebook/, whenever the browser keeps a notebook, and, while the search
    or a label narrows the list, “Add these 12 to a collection…” before it,
    a dot between. The button counts what the list shows that a collection
    can hold (`ITEM_KINDS`), says “Add this one to a collection…” for one,
    and opens My Notebook's pick window (`openAddRecords`), so a pick, “New
    collection…” and the undo bar (“3 added to Advent series.”) are the
    same. Only the search and the label filter offer it, as on My Notebook.
  - **On /desk the link opens in a new tab** (`notebookInNewTab`, which
    `desk-panes.js` sets), as the title menu's “My Notebook” does, with the
    new-tab mark and “(opens in a new tab)” for a screen reader. In the
    panel beside a chapter it opens in the same tab, as the Settings tab's
    link does.
  - **No new look** (decision 25): the button is the quiet
    `desk-item__stop`, and the line takes the count's type.
  The help page says My Notes has the link, and that “Add these 12” is in
  both lists (E175's “its list” in “From a label” became “My Notes or My
  Notebook”). Test: `test/desk-mine-add-these.test.js`. Status: fixed.
- **E177, preference: a collection's page adds more than passages.** BVJ,
  2026-11-19, with a screenshot of a collection's page: “On the
  /collections page, you can add passages from there, but nothing else.
  That should change. The button that is currently ‘add passages’ should
  include all the other options of things to add that make sense, like
  sheets and labels. Notes, footnotes, bookmarks, and highlights, maybe can
  be done with an Add from notebook button. Not sure whether it should open
  a window that displays notebook contents (basically another place to host
  My notes) or if it should just navigate to the Notebook.” Asked, BVJ
  chose: “On /collections it should Go to My Notebook. On /desk, it should
  open the My Notes pane.” It widens decision 11, which gave the page
  “Add passage…” alone. What the website proposed to build (its choices,
  for BVJ to change):
  - **“Add passage…” becomes “Add ▾”**, the page's one primary button, a
    menu of four: **Passage…** (today's field), **Sheet…** (E154's pick
    window over the reader's sheets), **A label's bookmarks…** (the same
    window over the labels in use, with decision 23's two choices above
    the list), and **From My Notebook**.
  - **From My Notebook** is a link to /notebook/ on the page, where a
    row's “Collections…” and “Add these 12 to a collection…” (E176) add
    to it. In /desk's Collections pane it opens a My Notes pane by E127's
    rule instead.
  Built once the Collections pane had merged (#634, #637 and #638; BVJ:
  “Wait for the pane”), as proposed, in both homes of the view
  (`collection-view.js`; the difference is two host fields). **Fixed**:
  - **One menu for both “Add” buttons**: `desk/button-menu.js` is the
    sheet gap pill's Add menu made general (`sheets/insert-menu.js` now
    wraps it, its behavior unchanged), drawn as the pane menus are
    (`desk-pane__menu`, decision 25). “Add ▾” is the view's one primary
    button (E126), its caret drawn as /sheets' “Save as ▾”; a second press
    closes the menu. A line that can't be used stays, with its reason
    beside it and in the menu's description (DK3-7): “no sheets yet,” “no
    labeled bookmarks yet.”
    It never runs past the window (E179, which landed just before #642
    merged, so this came after it): where it fits neither under its
    button nor over it, it takes the roomier side, stops 8px from the
    edge and scrolls inside itself, and the sheet gap pill's menu with it
    (`buttonMenuPlace`).
  - **Passage…** shows today's field, now headed “Add a passage” with a ×,
    and Escape puts it away too, focus back on “Add.”
  - **Sheet…** lists the reader's sheets (not their templates), the last
    changed first; one the collection holds says “In Readings already.” A
    pick adds it as My Notebook's “Collections…” would, with the same bar
    (“1 added to Readings.”).
  - **A label's bookmarks…** lists the labels on at least one bookmark,
    each with its count, and “new ones added already” for one the
    collection has a rule for. Above the list, “Which bookmarks”: “Only the
    ones with that label now” or “Those, and any you give that label from
    now on,” the second checked to start, as on My Notebook's label button
    (decision 23). A pick goes through `addLabelToCollection`, so the bar
    is the same (“2 labeled Advent added to Readings, and new ones will
    be.”).
  - **From My Notebook** (the page's `notebookHref`) is a link in the same
    tab. **From My Notes** (the pane's `openNotes`) shows a My Notes pane
    by E127's rule, through `showMine` in `desk-page.js`, never in place
    of the asking pane: one already open is used, else one opens with room,
    else it takes the last non-LIT pane's place (the bar says so, with
    Undo), else `showNotice` says why, with My Notebook's link. Focus goes
    to that pane's search field, or else its name.
  - The windows read the notebook when they open, so what was just added
    shows as held.
  The help page's “How collections work” lists the four lines. Test:
  `test/desk-collections-add-button.test.js`. Status: fixed.

- **E178, bug: a long gap above a poem on paper.** BVJ, 2026-11-19, with a
  printout of a collection holding Matthew 5: “It shouldn't have the long
  gap before the poetry block in Matthew 5 on the printout of the
  collection.” Then: “OK, if that effects printing text from scripture pages
  or /desk or how sheets print, etc. fix it everywhere it would affect it.”
  **The cause was print.css**, which held every block quote whole
  (`break-inside: avoid`), so a poem that didn't fit what was left of a page
  went whole to the next and left the rest blank; Matthew 5:3–10 is sixteen
  lines. That rule reached every print of the text: Chapter View, Read View,
  /desk's prints (they print chapter pages), the collection page, and a
  sheet on paper, whose screen pages already broke a poem between lines, so
  the preview and the paper disagreed.
  **Fixed.** A poem may break between its lines now; an article's quotation
  is still held whole (`blockquote:not(.hbq)`). `break-after: avoid` on a
  poem's first line, on a line holding a verse number, and on its
  next-to-last line keeps a verse's first line with the next and never
  leaves one line of a poem alone at either end (each line is its own
  paragraph, so orphans and widows can't). `sheets-page.css` repeats the
  three outside `@media print`, since the sheets' paginator reads only
  `break-after`. A second defect showed at the new breaks: a poem's verse
  number sits in the gutter on a box of its own (`global.css`), and with the
  line height print.css and the sheet copy give every superscript (0), its
  digit drew above the box, so a break before its line printed half the
  number at the foot of the page before. Those numbers take a line height of
  1.2 there. Checked on PDFs from headless Chrome, before and after, with the
  page pushed down so the poem crossed a page: Matthew 5 in Chapter View,
  Matthew in Read View, a collection holding Matthew 5, and a shared sheet of
  Matthew 5:1–12, whose screen pages and paper now break in the same place.
  Status: fixed.

- **E179, bug: the pane menu's Add pane flyout ran off the foot of the
  window.** BVJ, 2026-11-19, with a screenshot of a LIT pane's menu, its Add
  pane flyout at “‹ Below” and the kinds running past the window's foot:
  “This flyout falling below the screen with no way to see the content needs
  to be fixed. And check for any others that do the same.” The flyout
  (`kind-menu.js`) was placed once, as it opened on its four sides, and kept
  inside the window then; choosing a side put the eight kinds and a way back
  in their place, about two and a half times as tall, with no cap on its
  height. Any scroll outside the menu closes it, so the kinds below the foot
  could not be reached. **Fixed**: each step places the flyout again
  (`placeFly`), level with its line where it fits and moved up as far as it
  needs where it doesn't, and never taller than the window less 8px at each
  edge, past which it scrolls inside itself.
  **The other menus, checked** in 640px and 420px windows:
  - **The command row's Add pane ▾** had the same shape: at its kinds it
    hung to 652px in a 640px window. The page scrolls there, so it could be
    reached, but only by scrolling the page. It now stops 8px above the
    window's foot and scrolls inside itself (`fitBelow`, `command-row.js`),
    as do the Layout and Print windows that hang from the row (`hang`), which
    overflowed only in short windows or at large text sizes, and /sheets'
    Save as ▾ (`sheet-save.js`), for the same reason.
  - **Fine as they were**: the pane menu itself and the LIT pane's Show
    menu (each opens above or below its button, cut to the room, and
    scrolls), the verse menu's and selection panel's flyouts
    (`panel-flyout.js`: kept inside the window as they open, and nothing in
    them grows while open), the resize lines' menu, a sheet card's Add menu,
    the sheet editor's toolbar menus (capped, opening upward where there is
    no room below), the title menu, and the pick and Notebook actions
    windows.
  The rule for every menu is in `src/scripts/CLAUDE.md`. Test:
  `test/desk-menu-fit-dom.test.js`. Status: fixed.

- **E180, preference: the panes open their pages, not the title menu.**
  BVJ, 2026-11-19, with a screenshot of /desk's “Study Desk ▾” menu, which
  D13's step 6 had given “My collections” beside “My Notebook”: “The page
  menu shouldn't have the My collections link. Or if it does, sheets should
  too. I think what would make sense is to have an Open sheets page and Open
  collections page button on the header of their respective panes.” It
  narrows STUDY-DESK.md's D13 rule that “My collections” goes wherever “My
  sheets” is listed: /desk's title menu never had “My sheets,” so on /desk
  both pages are reached from their panes instead.
  **Fixed.**
  - **The title menu** (`title-menu.js`) is Display options, Full screen,
    then My Notebook, Take the tour and the feedback link, as before D13.
  - **A Sheets pane's and a Collections pane's header** end with a link
    before the ×, to `/sheets/` and `/collections/` in a new tab: the
    new-tab glyph (`OPEN_PAGE_ICON`), with “Sheets page” or “Collections
    page” beside it where the header is 26rem or wider, as “Stay here” has
    beside its lock (E72). Its name is “Open the Sheets page (opens in a new
    tab)” and its tooltip “Open the Sheets page in a new tab” (`setTip`). It
    is an ordinary button to look at (E126's list) and a link underneath, so
    a modified click and the browser's own menu work. Which kinds have one
    is data, `page` on the kind in `KINDS` (`desk-layout.mjs`), read by
    `kindPage`; `desk-page.js` draws it in every header and shows it where
    the kind has a page. A press on it never starts dragging the pane:
    `pane-move.js` passes over links as it does buttons.
  - **The Study Desk tour's title card** no longer names My collections,
    and its list of the command row gains “New collection,” which it had
    missed since the row gained it.
  - **The help page** says where each pane's link is (“Sheets” under
    “Going back to editing,” “On the Study Desk” and “Finding things” under
    collections).
  Tests: `test/desk-pane-page-link.test.js` (which kinds have a page, a
  press on the link never drags, the header still does),
  `test/desk-collections-filters.test.js` (neither list page is in the
  title menu), `test/desk-first-use.test.js` (the card) and
  `test/desk-buttons-css.test.js` (an ordinary button).
  Status: fixed.

- **E181, wording: “From a collection” said too little.** BVJ, 2026-11-19,
  with a screenshot of a Sheets pane's “+ From my notes…” chooser, its notes
  checked one by one above and the collections listed under “From a
  collection,” with Add and Cancel below: “"From a collection" is a little
  misleading since it adds the whole collection.” It read as picking things
  from one, and with Add under the list, as if a collection were checked and
  then added like the notes. A collection's row adds everything in it at a
  press (D13, step 7).
  **Fixed** (`add-forms.js`): the heading is “Or add a whole collection,”
  a line under it says “Choosing one adds everything in it at once, in the
  order its page shows.”, each row counts its items as the Collections page
  and My Notebook do (“3 items,” not “Collection · 3”), and each button is
  described to a screen reader as “Adds the whole collection to the sheet at
  once.” The help page's “+ From my notes…” paragraph and “Onto a sheet”
  say the same. Test: `test/desk-collections-sheet-wiring.test.js`.
  Status: fixed.

- **E182, bug: a new color over part of a collected highlight dropped
  those words from the collection.** BVJ, 2026-11-19, with a screenshot of
  D13's review checklist, item 8b (“Highlighting over part of a collected
  highlight in the same color, or erasing its middle, keeps it (both pieces)
  in the collection.”): “This didn't work correctly. It just removed the
  portion of the verse highlighted in the new color, which also made it the
  only way to have a fraction of a verse in a collection.” A different color
  trims what it lies over (or cuts it in two), and the carry (D13) followed
  only a highlight that changed id: one covered whole went to the new mark,
  and a cut's second piece joined the first, but the new mark itself joined
  nothing unless it covered the whole highlight. So recoloring the middle of
  a collected verse left its two ends in the collection with a gap between.
  **Fixed** (`planHighlight` in `desk-highlights.mjs`, `carryHighlights` in
  `desk-collections.mjs`): a highlight a new color takes part of keeps its
  place, and the new mark goes in beside it in every collection holding it,
  in text order: after what is left, before it when only its right part is
  left, and between a cut's two pieces. A mark that runs on past the
  highlight joins whole, as one covering all of it already did. In the same
  write, so one undo puts both back. An erase still takes words out (that is
  what it is for), so a collection keeps a trimmed highlight as it is. The
  record format's “When a highlight changes id” says so for BDR; the apps
  edit no collection. Tests: `test/desk-highlights.test.js`,
  `test/desk-collections.test.js`. Status: fixed.

- **E183, wording: “Delete all sheets” didn't say collections stay.** BVJ,
  2026-11-19, with a screenshot of My Notebook's Delete in bulk: “The Delete
  all sheets message should name collections as left alone along with notes
  and marks.” “Delete all notes and marks” already named them (“Your sheets,
  templates, and collections stay.”), but “Delete all sheets” still said
  only “Your notes and marks stay,” from before collections (D13).
  **Fixed** (`notebook-page.js`): its line and its “Are you sure?” both end
  “Your notes, marks, and collections stay.” The help page's “Deleting
  everything” list was missing “Delete all collections” as well; it now
  lists all four, and “The first three each leave the others alone.”
  Test: `test/desk-audit8-dom-search-notebook.test.js`.
  Status: fixed.

- **E184, bug: a sheet's Delete wrapped under its name, as wide as the
  name.** BVJ, 2026-11-19: “at some screen widths, the buttons on the list
  of sheets wraps so that it fits into the column the sheet title is in,
  showing as a very wide delete button. The buttons should stay in the same
  column as each other and not change size to fill a column.” The list of
  sheets (the Sheets pane's and /sheets') is one grid whose rows share its
  columns, so the buttons line up down the list: the name, then a column for
  each button. It had three button columns, for Duplicate, Save as template
  and Delete, and D13's step 4 (#617) put Collections… before Delete without
  a fourth, so Delete started a second line in the name's column and
  stretched to its width. It showed wherever the list was wide enough for
  the grid (over 24rem); narrower, the rows stack and were fine. **Fixed**
  (`desk.css`): four button columns; Delete always takes the last, so a row
  without Collections… (a sheet of a newer format) leaves a gap rather than
  moving it; the columns have no gap of their own, each button keeping 6px
  before it, so a column no row uses takes no room. Four buttons need more
  room beside the name than three, so a sheet's row now stacks (the name,
  then the buttons under it, each its own width) below 37rem, and 45rem in
  OpenDyslexic, measured across the four text sizes in the three fonts with
  no row running past the list from 280 to 900px. My templates and the
  collections list (name and Delete) keep 24rem. So a Sheets pane in a
  1280px window split evenly (a list of 580px) now stacks its rows, where it
  drew the grid before. Status: fixed.

- **E185, bug: the Collections pane's cards were lighter than the Sheets
  pane's.** BVJ, 2026-11-19, with a screenshot of the two panes side by
  side: “Have the styling (color) match. The sheet pane is correct, and the
  collections pane should match it.” Both lists draw their cards from the
  same classes (`desk-sheet__sheet`), but only the Sheets pane set E89's
  pane card color (`--desk-pane-card`, a step darker than the pane), so the
  Collections pane's cards kept the page's card color, `#FAFAF8`, on a pane
  of the same color. **Fixed** (`desk.css`): the rule that gives the Sheets
  pane its card color names the Collections pane too, so its cards, and any
  form or card inside it, are `#ECEBE8` (`#262628` in dark themes) as the
  Sheets pane's are. The /collections page keeps `#FAFAF8` on its cream,
  as /sheets does. Test: `test/desk-audit8-f-css.test.js`. Status: fixed.

- **E186, preference: the Collections pane's “New collection…” wasn't the
  Sheets pane's “New sheet.”** BVJ, 2026-11-19, after E185: “the ‘New
  Collection...’ button is placed differently and includes the ellipsis. It
  should be patterned after the sheets pane.” The list, which the page and
  the pane share, put the button on a row of its own under “My
  collections,” named “New collection…,” as /sheets puts “New sheet…”; a
  Sheets pane puts “New sheet” beside “My sheets,” with no ellipsis.
  **Fixed** (`collection-list.js`, `collection-pane.js`): a host field,
  `listHead`, which the pane gives, puts the title and “New collection” in
  one row (`desk-sheet__list-head`, the Sheets pane's), with the intro or
  the cards under it, and drops the ellipsis. The /collections page keeps
  its button under its title, named “New collection…,” as /sheets keeps
  “New sheet….” The command row's “New collection…” is unchanged, as its
  “New sheet…” is. Test: `test/desk-collections-pane.test.js`.
  Status: fixed.

- **E187, preference: the collections page had no description.** BVJ,
  2026-11-19: “The collections page should have a description like the
  sheets page does, giving an idea what the feature is and how it works.
  Relatively short. Enough to point users in the right direction.” Until
  then the page said what a collection is only while it had none.
  **Fixed** (`collection-list.js`, `collection-page.js`): a host field,
  `listIntro`, which the page gives, puts one paragraph under “My
  collections,” always: what a collection gathers and for what, the two
  ways in (“Add to collection” in a verse's menu, “Collections…” on a row
  in My Notebook), that one can be printed or put on a sheet, and that a
  Collections pane in the Study Desk (linked) shows one beside the LIT,
  then “How collections work,” where /sheets has its tour. With no
  collections the page adds “You haven’t made a collection yet.” under
  “New collection…,” as /sheets says of sheets. The pane has no
  description, as a Sheets pane has none, and keeps its empty list's two
  sentences and help link. Test: `test/desk-collections-page.test.js`.
  Status: fixed.

- **E188, bug: the collections page's words were smaller than /sheets'.**
  BVJ, 2026-11-19, told that E187's description came out a step smaller
  than /sheets' intro: “it should match.” The page never followed the
  Display tray's text size: /sheets sets its page's size and `--sheet-ui`
  from `--reading-scale` (E101), and /collections set neither, while its
  root's `.desk-np` (for My Notebook's rows) fixed everything that inherits
  at 16px with a 1.55 line. **Fixed** (`pages/collections.css`):
  `.collections-page` takes /sheets' rule, with `--desk-ui` beside
  `--sheet-ui` for the notebook's rows, and the root's `.desk-np` size and
  line height inherit. Measured against /sheets at all four text sizes, the
  title, the description, “New collection…” and the empty line match in
  size and line height (18px on a 28.8px line at Medium). A collection's
  rows now grow with the tray too, as My Notebook's do.
  Test: `test/desk-text-size.test.js`. Status: fixed.

- **E189, preference: every draggable line works the same way.** BVJ,
  2026-11-19: “I think the draggable lines/seams between columns all can be
  used without dragging, but they use different approaches. Probably best
  to consolidate them, eh?” There are five such lines: the two margin lines
  on a chapter (text, notes, Notebook), the floating Notebook's edge, the
  line between the Greek and a word's entry, and /desk's lines between
  panes. XA8-1 gave the first four a menu on a click or Enter, each wired by
  hand, with different keys: the margin lines and the Notebook's edge had no
  Home or End, and the Greek line's step menu was its own copy. The pane
  lines had none of it: no click menu (their click route was the pane menu's
  Size, DK-8), a double-click that evened the panes, `aria-valuemin` and
  `aria-valuemax` of 0 and 100 whatever the minimum widths allowed, and a
  press that saved the layout even when nothing moved. **Fixed**
  (`line-menu.js`'s `wireLine`, which all five now use): a drag moves the
  line; a press released without moving, or Enter or Space, opens its menu
  of steps; the arrow keys across it step it, Shift for more; Home and End
  take it to its ends, left or top first; the grip follows the pointer and
  centers on focus. Each line keeps its own units (4ch a margin step, 48px
  the Notebook's, a tenth of the room a pane line's). A step in any line's
  menu now says where the line came to, as the pane menu's Size did. A pane
  line's menu names what grows (“Make the LIT wider,” “Make My Notes and
  Greek wider”; “the left side” and “the right side” where both hold the
  same kinds) and ends with “Make the columns the same width” (or “the rows
  the same height”), shown only when they aren't; that line replaces the
  double-click, which a click opening the menu would have fought, as XA8-1
  did for the Greek line's. The pane lines' limits are now true
  (`lineBounds` in `desk-layout.mjs`, the same stops `resize` uses), and a
  press saves only after a move. The pane menu's Size flyout stays, for a
  reader at the pane rather than the line. Help: the Widths paragraph, /desk's
  “With the mouse” and a new “From the keyboard,” and the Greek's keys
  (which said Enter put the line back; it has opened the menu since XA8-1).
  Test: `test/desk-e189-lines.test.js`. Status: fixed.

- **E190, preference: “New collection” opened a window where “New sheet”
  opens in place.** BVJ, 2026-11-19: “I wonder about opening the new
  collection dialogue on the pane surface instead of a window, like the
  sheets pane does,” then “Yes, pane and page.” The list's button, and the
  command row's “New collection…,” opened the name window over the LIT,
  in the pick window's place; a Sheets pane's “New sheet” and /sheets'
  “New sheet…” open their templates under the button. **This changes D13's
  decisions 14 and 28 for the list** (STUDY-DESK.md says so under each).
  **Fixed** (`new-collection.js`, `name-window.js`, `collection-list.js`,
  `collection-pane.js`, `command-row.js`, `desk.css`): the list's button
  opens a card under its row (`newCollectionForm`), the chooser's card
  (`desk-sheet__passage-form`) at the chooser's place: under the pane's
  title row, and 0.5rem under the page's button at the page's chooser
  width. It holds the name window's form (`nameForm`, taken out of
  `openNameWindow` so the two can't drift apart): Name, required, an
  optional Description, the “Type a name first.” line, Cancel and Create.
  The opener says “Cancel” in the ordinary look while it is open, as New
  sheet's does (E121), so Create is the view's one primary (E126). Cancel,
  the opener or Escape puts it away and forgets the words, focus going back
  to the opener; Create puts it away, shows the new collection, and says
  “Advent series made.” with Undo, as the window did. The list is drawn
  again at every change to the notebook, so the form's words live in the
  host's `listState`, and a form drawn again stays open with them, focus
  kept in its field. The command row's “New collection…” now shows its
  pane's list with the form open and focus in Name, leaving a collection
  the pane showed, as its “New sheet…” leaves a sheet; sent again, it only
  takes focus back to Name. Both fields take the size of the words around
  them, as the other fields in a pane and on the page do, on the field's
  fill (on the page, the root's `.desk-np` rule gave Name alone the card's
  raised fill). **The name window stays** for the ways in with no list to
  open on: the verse menu's and This verse's “Add to collection ▸ New
  collection…,” the pick window's, My Notebook's, and Rename…. Tests:
  `test/desk-collections-page.test.js`, `test/desk-collections-pane.test.js`,
  `test/desk-audit8-dom-search-menus.test.js`. Status: fixed.

- **E191, bug: a collection page's fields weren't white.** BVJ, 2026-11-19,
  told after E190 that a collection's “Add a passage” field took the card
  color: “have the field be white.” The page's root is `.desk-np` as well as
  the sheets page's (for My Notebook's rows), and the notebook page's field
  rule, which outweighs `.desk-sheet__ref input`, gave the page's fields
  (Add a passage, Add a heading, a heading being renamed) its raised fill,
  `#FAFAF8`. In a pane and on /sheets they were already white. **Fixed**
  (`desk.css`): `.desk-np .desk-sheet__ref input` takes the field's fill
  (`--desk-field`, white; `--surface` in dark themes), later in the file
  than the notebook page's rule. Checked in the Browser pane: both fields on
  a collection's page are white with the field edge. Test:
  `test/desk-audit8-f-css.test.js`. Status: fixed.

E192 to E206 come from one walkthrough: BVJ, 2026-11-20, using /collections
and /desk's Collections pane as a new reader would. Under D13's decision 25
(every look is one the site already has), BVJ approved three new ones here:
one sheet per record (E192), the sheet glyph (E197), and the membership
wording (E202).

- **E192, preference: a collection's members lay on one sheet.** BVJ,
  2026-11-20: each record is a sheet of its own, in the look of a part in the
  sheet editor; members of one kind in a row touch, and a change of kind
  leaves the 10px gap a sheet's parts have, on the page and in the pane, in
  all three orders. **Fixed** (`collection-view.js`, `collection-pane.js`,
  `desk.css`, `v2/collections.css`): the members are a column
  (`.collection-page__members`) of runs, one `ul.collection-page__run` per
  stretch of one kind, each row a `.collection-page__member` in the module
  rule's own look (`.desk-sheet__module, .collection-page__member`: the card
  edge, a 10px radius, the card fill). Rows in a run overlap their edges by
  1px so they touch; the column's 10px gap falls between runs, group labels
  and headings. A pane's cards take its card color by E185's rule.
  `plainMembers` is gone, since nothing lies on a `.v2-sheet` now. Tests:
  `test/desk-collections-sheets.test.js`, `test/desk-collections-pane.test.js`,
  `test/desk-audit8-f-css.test.js`. Status: fixed.

- **E193, preference: in Bible order a record inside a collected passage
  stood apart from it.** BVJ, 2026-11-20: a record wholly inside a collected
  passage lies on that passage's sheet; a nested bookmark drops its words
  (the passage shows them), a highlight keeps its tinted words, a note its
  text; one that only partly overlaps stands alone; and the rule for a record
  two passages hold is written down. **Fixed**
  (`src/lib/desk-collection-nest.mjs`, new; `collection-view.js`,
  `desk.css`): `nestRows`, in Bible order only. The hosts are the passages
  not wholly inside another (wider, or the same verses and earlier). A row
  goes under the first host holding all its verses, in the same book and
  chapter, one level deep, so a smaller passage nests with its own records
  beside it rather than under it. **Two passages that partly overlap are both
  hosts, and a record inside both goes under the first in Bible order.**
  Sheets and rows on no verse never nest. A nested row is the ordinary row,
  indented under the passage's words with a hairline above it; a nested
  passage or bookmark draws no words. By type and My order never nest.
  Tests: `test/desk-collection-nest.test.js`,
  `test/desk-collections-sheets.test.js`. Status: fixed.

- **E194, preference: a passage added inside one already collected said
  nothing of it.** BVJ, 2026-11-20: the message adds “It’s also inside Luke
  1:46–55.” **Fixed** (`add-passage.js`, `collection-view.js`):
  `alsoInside(collection, fields)` names the smallest passage the collection
  held before the add that wholly holds the new verses (a tie goes to the
  first in Bible order), on the undo bar of every way a passage goes in: the
  verse menu's and This verse's (`addPassageToCollection`) and the collection
  page's passage form. An exact duplicate is refused as before, with no extra
  sentence. Tests: `test/desk-collections-add-passage.test.js`,
  `test/desk-collections-sheets.test.js`. Status: fixed.

- **E195, preference: a collection's group labels were small capitals.** BVJ,
  2026-11-20: use My Notebook's group heading (`.desk-np__h3`). **Fixed**
  (`collection-view.js`, `desk.css`): “Sheets,” “By verse,” and By type's
  groups are `h2.desk-np__h3` on the page and `h4` in a pane (a level under
  the view's title) in place of `.v2-label`, lying on the page between the
  sheets. Test: `test/desk-collections-sheets.test.js`. Status: fixed.

- **E196, preference: in My order a heading could be added only at the
  end.** BVJ, 2026-11-20: the sheet editor's gap pill, “+ Heading,” shown on
  hover or focus. **Fixed** (`collection-view.js`, `desk.css`): `gapPills`
  puts a `.desk-sheet__after` line above the first row and under each, whose
  pill opens a heading's field right there (“Add a heading after Luke
  1:46–55,” in the sheet editor's insert card); Add writes the heading before
  the next row (`addHeading`'s `before`). As in the sheet editor (DK6-1), the
  pills are one Tab stop (the last one used), the up and down arrows, Home and
  End move among them, and Escape or × closes the field and puts focus back on
  its pill. “Add a heading” under the order switch stays. Print hides the
  pills. Test: `test/desk-collections-sheets.test.js`. Status: fixed.

- **E197, preference: a pinned footnote's and a sheet's kind lines had no
  mark.** BVJ, 2026-11-20: a thumbtack before “Pinned footnote,” and a sheet
  glyph before “Sheet” (**the sheet glyph is one of decision 25's three
  approved looks**). **Fixed** (`glyphs.js`, `record-rows.js`, `desk.css`):
  `addKindGlyph` draws the Pin's thumbtack (`THUMBTACK_INNER`, shared with
  the Pin button) or a page with a folded corner (`SHEET_INNER`) in the
  text's color, `aria-hidden`, since the words still say the kind, wherever
  a record row is drawn. Test: `test/desk-collections-kind-lines.test.js`.
  Status: fixed.

- **E198, preference: a highlight's words lost their poetry lines.** BVJ,
  2026-11-20: show a highlight's words broken where the chapter breaks them.
  **Fixed** (`src/lib/desk-quote-lines.mjs`, new; `record-words.js`,
  `record-rows.js`): once a highlight's row nears the view, `keepLines` reads
  its chapter's lines (`readChapterLines`: a poetry line, a paragraph, or a
  run between `<br>`s, without verse numbers or footnote letters) and
  `splitQuoteIntoLines` breaks the tinted words at them, in place, with the
  same swatch and tint. The flat words stay when the chapter can't be read,
  the words aren't found, or they fall on one line. Wherever a highlight's
  row is drawn. Test: `test/desk-collections-kind-lines.test.js`. Status:
  fixed.

- **E199, preference: a pinned footnote in a collection ran its full
  length.** BVJ, 2026-11-20: cut it at three lines with the caret, as a
  passage's words are. **Fixed** (`collection-view.js`): `cutRow`, now shared
  by a passage's words and the pin, puts the footnote's text in
  `.desk-item__pin-row` beside the `.desk-item__more` caret (“Show all of the
  pinned footnote on Luke 1:48”), open for the visit by row key; print shows
  it whole. Test: `test/desk-collections-sheets.test.js`. Status: fixed.

- **E200, preference: a moved row could leave the view, and the arrows didn't
  name their keys.** BVJ, 2026-11-20: a moved row scrolls into view, and the
  tooltips name Alt+↑ and Alt+↓. **Fixed** (`collection-view.js`,
  `collection-page.js`, `collection-pane.js`): ↑, ↓, Alt with an arrow, and a
  drop redraw with `reveal`, which scrolls the focused row into view (`block:
  "nearest"`) on the page and in a pane; a plain redraw leaves the scroll
  alone. The tips read “Move up (Alt+↑)” and “Move down (Alt+↓).” Tests:
  `test/desk-collections-scroll.test.js`,
  `test/desk-collections-sheets.test.js`. Status: fixed.

- **E201, preference: Bring back put a bookmark at the end.** BVJ,
  2026-11-20: it keeps the item's place. **Fixed** (`desk-collections.mjs`,
  `desk-collection-format.mjs`, `collection-view.js`): `leftOutPlace` reads
  where the item sat (its member id and its neighbors) before “Leave it out
  of this collection”; `bringBack` puts an item back before the member that
  followed it, else after the one before, else at the end, reusing its
  member id when that is free. The place was first kept in memory, for the
  visit only, with the record format unchanged; asked whether to keep it
  across reloads, which needs a field in the record, BVJ said “yes.” So a
  bookmark rule has an optional **`exceptAt`**, beside `except`: the place
  of each left-out bookmark that was held as an item, under its id
  (`{ memberId, after, before }`). `leaveOut` writes it (a newer place
  replaces an older one), `bringBack` reads it (`keptPlace`) and takes it
  away, and the field is left out when it holds none. A place is advice: a
  neighbor that has gone is passed over, and a bookmark only the rule
  brought in has none and comes back at the end, as before. No format
  version bump: an older client keeps the field as one it doesn't know, and
  the apps write no collection. STUDY-DESK-FORMAT.md, “Collections (kind
  12),” has the field. Tests: `test/desk-collections-bring-back.test.js`,
  `test/desk-collection-format.test.js`,
  `test/desk-collections-sheets.test.js` (a reload between leaving out and
  bringing back). Status: fixed.

- **E202, preference: “Collections…” didn't say where an item was.** BVJ,
  2026-11-20: the button reads “In Advent small group,” “In 2 collections,”
  or “Collections…,” kept up to date (**the membership wording is one of
  decision 25's three approved looks**). **Fixed** (`collections-popover.js`,
  `kept-list.js`, `tab-mine.js`, `sheets/my-sheets.js`):
  `keepCollectionsWords` sets the words, and an accessible name that starts
  with them (“In Advent small group, collections for note on John 3:16”).
  Every such button shares one store listener per store and one read per
  change that touches a collection, and a button that has left the page is
  dropped at the next change, so a long list or a redrawn My Notes costs one
  read. My Notes, My Notebook's list, This verse's rows, the Sheets pane and
  /sheets show it. Test: `test/desk-collections-words.test.js`. Status:
  fixed.

- **E203, preference: a Collections pane's header didn't name its
  collection.** BVJ, 2026-11-20. **Fixed** (`collection-pane.js`,
  `desk-page.js`): the pane tells the desk the name it shows each time it
  draws (`desk:collection-named`), and the header shows it beside the kind,
  where My Notes shows its chapter (E69's place): “Collections ▾ Advent small
  group,” and nothing on the list. Test:
  `test/desk-collections-scroll.test.js`. Status: fixed.

- **E204, preference: opening a collection kept the list's scroll.** BVJ,
  2026-11-20: opening a collection or going back to the list starts at the
  top. **Fixed** (`collection-page.js`, `collection-pane.js`): the page
  scrolls to the top on every move between its views, Back and Forward
  included; the pane scrolls its body to the top when it shows another
  collection or the list, and a redraw of the same view keeps its place.
  Test: `test/desk-collections-scroll.test.js`. Status: fixed.

- **E205, preference: the undo bar offered “Open the collection” with the
  collection open, and counted a single item.** BVJ, 2026-11-20. **Fixed**
  (`add-passage.js`, `add-records.js`, `collection-view.js`):
  `collectionLink` gives no link while that collection's view is on screen
  (its title carries `data-collection-shown`), and a single record added is
  named (“Note on John 3:16 added to Advent series.”; a sheet by its name)
  where two or more are counted. Test: `test/desk-collections-messages.test.js`.
  Status: fixed.

- **E206, bug: Labels… with no labels left focus on the popover.** BVJ,
  2026-11-20: focus goes to the “New label” field. **Fixed** (`labels-ui.js`):
  with no labels yet, the popover puts focus in New label, so the first
  keystroke starts one. Test: `test/desk-audit8-dom-labels-ui.test.js`.
  Status: fixed.

- **E207, preference: a collection's column was My sheets' width, not the
  sheet editor's.** BVJ, 2026-11-20: “Make the column width in a collection
  match the column width while editing a sheet on the /sheets page.”
  **Fixed** (`v2/collections.css`, `pages/collections.css`): one collection's
  page (`:has([data-collection-shown])`) takes the editor's frame, 90 `--ch`
  with the page's padding plus the sheet's own 16px, so its members line up
  with a sheet's parts on /sheets (913px wide at a 1024px window, as there).
  The list keeps My sheets' width. Checked in the Browser pane. Test:
  `test/desk-collections-sheets.test.js` (the marker). Status: fixed.

- **E208, preference: “Save as template” belongs to the sheet, not the
  list, and /sheets' rows want an Edit.** BVJ, 2026-11-20: “Would it make
  more sense to have the Save as Template button in the sheets editor or
  sheet viewer rather than in the list of sheets?”, then “If it moved, that
  would give more space to add an edit button in its place,” and “Yes,
  build it, except that I'm not certain about placing it at the bottom.
  That's a great place for it to be overlooked.” Each row of the list
  (a Sheets pane's and /sheets') had Duplicate, Save as template,
  Collections… and Delete; on /sheets a row's name opens the sheet's
  versions, so editing took two presses. Claude's answer: the editor, not
  the versions view, since a template is the sheet's structure, which is
  what the editor shows, and the versions view is about this week's copy
  (the template drops the passages the versions are made of). **Built**
  (`sheet-editor.js`, `my-sheets.js`, `sheet-page-list.js`, `desk.css`):
  “Save as template” sits in the editor's header row, with the other
  actions on the whole sheet, in both hosts: after “Open on its own page”
  in a pane, after “‹ All sheets” on /sheets, and none on a template. It is
  `aria-disabled`, with the reason as its title and description, for a
  sheet of a newer format, the tour's example sheet (which writes nothing,
  E63), and a sheet of passages alone (DK6-8), and drawn again at every
  change, so adding a part makes it usable. A press saves waiting typing,
  makes the template from the sheet as stored, keeps the sheet open, and
  says so in the undo bar, with Undo (Saved “Lent study” as a template. New
  sheet now offers it.). The list's rows lose it; /sheets' gain “Edit”
  first after the name (a button calling the page's `openSheet`, a history
  entry like Duplicate's), `aria-disabled` with its reason on a newer
  format. A pane's rows have no Edit: their names open the editor. With
  Edit in Save as template's column the rows need less room, so they stack
  below 34rem, and 41rem in OpenDyslexic (E184's 37rem and 45rem), measured
  again across the four text sizes in the three fonts. In a pane narrower
  than about 650px the header row's items wrap whole onto one more line
  than before. The Sheets tour's “My sheets” and “Start from a template”
  steps and the help page's “Finding your sheets” and “Your own templates”
  say where each is now. Tests: `test/desk-e208-template.test.js`,
  `test/desk-audit8-dom-sheets-list.test.js`. Status: fixed. (Opened as
  E192 in PR #654; renumbered the same day, since PR #655 had taken E192
  to E207.)

- **E209, wording: the /sheets editor's “Close” didn't say where it goes.**
  BVJ, 2026-11-20: “Close is correct, but maybe View sheet? or Close and
  view? or Done? But maybe the user isn't actually done, just wanting to
  see how it looks.” (A “Save and close” was weighed first and declined:
  the sheet saves as it is typed, and one exit saying it saves would
  suggest the others, “‹ All sheets,” Back, closing the tab, and the Sheets
  pane, don't.) The button on /sheets' editor goes to the sheet's versions,
  laid out as it prints, where Print, Copy, Save as, Present, and Share
  are, and whose primary button, Edit, comes back: a round trip. “Close”
  named only what is left; “Done” (its name until #534) sounds finished;
  “View sheet” says nothing new while the sheet is already on screen;
  “Close and view” is two verbs. Claude proposed **“Preview”**, the
  familiar partner of Edit, true of a view drawn as pages, and BVJ chose
  it (“Yes, Preview”). **Built** (`sheet-editor.js`): the label, its title
  (“See this sheet as it prints, to print, copy, present, or share it”)
  and its description; still the green primary at the right edge, beside
  the saved line, saving waiting typing before it goes. The Sheets tour's
  page card for “Print or share” and the help page's “Going back to
  editing” say “Preview.” Test: `test/desk-e208-template.test.js` (the
  header's labels and the button's description). Status: fixed.

- **E210, preference: a collection page's way to the desk didn't match
  /sheets'.** BVJ, 2026-11-20, of the collection page's actions: “The Open
  in the Study Desk button doesn't match /sheets. Which one should it be?
  They should match either way. The wording should be Open in Study Desk
  with either style.” The page ended its buttons with a quiet button
  (`.desk-sheet__btn--quiet`, which the restyle draws as an ordinary
  bordered button) reading “Open in the Study Desk”; a sheet's page on
  /sheets ends its buttons with “Edit in Study Desk,” a green link set
  20px apart from them (BVJ, 2026-11-11). Claude chose /sheets' look: the
  link leaves the page rather than acting on the collection, and the
  /sheets look already says so. BVJ, of the wider gap: “that's how it
  should be.” **Built** (`collection-view.js`, `desk.css`): the page's link
  reads “Open in Study Desk,” as the Scripture pages' button does, and is
  `.collection-page__desk-link`, measured against /sheets' in the Browser
  pane: green text at the bar's 0.95rem (15.2px), no border or fill,
  1.25rem from Delete where the buttons are 8px apart, centered on their
  line. The pane's “Open on its own page” keeps the quiet button, as a
  Sheets pane's does. The help page says “Open in Study Desk.” Test:
  `test/desk-collections-page.test.js`. Status: fixed.

- **E211, preference: a member's grip had a line to itself.** BVJ,
  2026-11-20, asked what the alternative to the grip's own line at the top
  of each member's sheet would be. Claude offered the sheet editor's part
  head, “⠿ Passage” with ↑, ↓ and Remove at its right on one line, then the
  reference and the words, which saves a line and finishes E192's match
  with a sheet's parts (the other choice, the grip just before the
  reference, looks like nothing else on the site). BVJ: “go with your
  recommendation, matching it to sheets.” **Built** (`collection-view.js`,
  `desk.css`): each member's sheet, nested rows included, opens with
  `.desk-sheet__module-head`: the grip, the kind as the part's name
  (`.desk-sheet__module-name`, “· from Advent” and E197's glyphs kept), and
  the buttons as the part's tools (`.desk-sheet__module-tools`). The
  reference and the words lie under it in one column, and the whole head
  drags, as a part's does (BVJ, 2026-11-08). In a narrow pane the buttons
  wrap whole to the head's second line, right-aligned, as a part's do
  (LV3-6), so decision 35's member rules are gone (a heading keeps its own).
  The grip doesn't print. Checked in the Browser pane on the page and in a
  261px Collections pane. A collections glyph, asked about in the same
  message, is not to be made (BVJ: “skip it”). Test:
  `test/desk-collections-pane.test.js`. Status: fixed.

- **E212, preference: a row moved only in My order.** BVJ, 2026-11-20: “I
  wonder about the segments being able to be reordered from any sorting
  setting, but moving it from one of the others automatically changes the
  sort to ‘my order’ from there. The only conflict would be if they already
  had a ‘my order’ set. How would we reconcile that?” Claude's answer: until
  the reader has arranged My order, it starts from the order on screen with
  the move made; once arranged, the move goes into the reader's order beside
  the row it passed, the rest staying. Telling the two apart needs a field,
  since `members` keeps the order things were added in, which looks just
  like an arrangement. BVJ: “Yes, build the reordering from any order with
  the ‘arranged’ flag.” **Built** (`desk-collections.mjs`,
  `desk-collection-format.mjs`, `collection-view.js`): the collection has an
  optional `arranged`, set by the first move or heading; `isArranged` also
  counts a heading made before the field. `moveShown` moves a row in the
  order on screen, counting places in `shownRows` (the rows as drawn, Bible
  order's nested rows right after their passage): in My order it is
  `moveRow`; elsewhere, not arranged, My order becomes the screen's order
  with the move made; arranged, the row goes just above the row it was moved
  above, or just below the row it was moved below, in My order. Either way
  the collection switches to My order and is `arranged`. Every order has the
  head's ↑ and ↓ (E211), the drag, and Alt+↑ and Alt+↓; a move from another
  order says what happened in the undo bar, with Undo (“Luke 1:46–55 moved.
  My order now starts from Bible order.” or “Luke 1:55–56 moved in My
  order.”), and focus follows a rule's bookmark to the item it becomes.
  STUDY-DESK-FORMAT.md, “Collections (kind 12),” has the field and the rule
  (no version bump; the apps edit no collection). The help page's “How
  collections work” says it. Tests:
  `test/desk-collections-move-any-order.test.js`,
  `test/desk-collections-sheets.test.js`. Status: fixed.

- **E213, bug: a move from Bible order jumped and scrolled back.** BVJ,
  2026-11-20: “The reload to the top of the page and scroll back to the
  location the user was just viewing when moving an item from Bible order is
  disorienting.” A move from another order switches the collection to My
  order (E212), so the whole list is drawn again in another order, and
  E200's reveal then scrolled the row back into view smoothly (the site's
  `scroll-behavior: smooth`). Measured in headless Chrome on a copy of BVJ's
  notebook: once My order was arranged, the moved row was drawn 280px above
  the window and slid back over about a quarter second. **Fixed**
  (`collection-view.js`, `collection-page.js`, `collection-pane.js`): from
  another order the moved row keeps its place on screen and the list changes
  around it. `moveTo` notes the row's top before the write (a drop, the
  marker's), the host's `refresh` takes `drawn`, run the moment the new rows
  are in, and `keepAt` scrolls the page or the pane's body at once
  (`behavior: "instant"`) so the row's top is where it was, holding it there
  while the passages' words arrive and the store's own redraw lands
  (`ResizeObserver`, 1.5 seconds or until the reader scrolls, presses or
  types). A row the page can't scroll to is brought just into view. Moves
  within My order keep E200's reveal. Checked in headless Chrome, page and
  /desk pane, ↑ and a drop, arranged and not: the row stays within a pixel
  of where it was. Test: `test/desk-collections-sheets.test.js`. Status:
  fixed.

- **E214, bug: a heading's name sat above its line, and only its grip
  dragged.** BVJ, 2026-11-20, with a screenshot of a My order heading
  (“Matthew”): “The vertical alignment in headers is off,” “The word Matthew
  sits higher than everything else,” and “And more of it should be
  draggable.” The heading's `h3` kept the site's 16px bottom margin, and the
  row (`align-items: center`) centers each box with its margins, so the name
  sat 8px above the grip and the buttons; the ↑ and ↓ were top-aligned in
  their group (`.desk-np-row__buttons`), 3px above Rename and Remove.
  **Fixed** (`desk.css`, `collection-view.js`): the name keeps no margin and
  the buttons are centered, so the grip, the name, the arrows and the
  buttons share one center line (measured in the Browser pane on the
  collection page, and in headless Chrome in a /desk Collections pane at
  322px and 235px, where the buttons wrap under the name as decision 35
  has them). The whole line drags, its buttons and a rename's field aside,
  as a member's head does (E211), with the grab cursor. Test:
  `test/desk-collections-sheets.test.js`. Status: fixed.

- **E215, bug: a sheet's footnotes printed a gap before the semicolon after
  a reference to another site.** BVJ, 2026-11-21, with a print-preview
  screenshot: “Reference to Isaiah 56:1–8 ; 58:6–14,” the same after
  Deuteronomy, none after “Matthew 3:12,”. The linker sends Hebrew Bible
  references to Sefaria, so they are outside links, and `restyle.css` draws
  its new-tab mark after each (E71): an inline-block box 0.9em wide with a
  0.3em margin, filled with the text color through a mask. `print.css` clears
  every `::after`'s background, so on paper the mark drew nothing and still
  held 1.2em of the line. **Fixed** (`sheets-page.css`): `.sheet-copy
  a[target="_blank"]::after` is `display: none !important`, outside `@media
  print`, so the preview shows what prints, with the same line and page
  breaks (BVJ: “what is shown on the preview is what prints”). Copy and the
  saved files were never affected: `readCopy` walks the elements, and a
  pseudo-element isn't one, so a link carries its words and its address and
  neither the mark nor a gap. Present mode's footnotes (`.present-screen__notes`)
  keep the mark; a room's screen is dark and never printed. Checked in
  headless Chrome over the real stylesheets in screen and print media (the gap
  was 1.2em, now 0, and an in-site link had none), and by printing both
  versions to PDF. Test: `test/desk-sheet-paper-newtab.test.js`. Status:
  fixed.

- **E216, bug: after Print, the Version and Paper choices lost their
  dots.** BVJ, 2026-11-21, with a screenshot of a sheet's versions view:
  “After pressing print, whether I go ahead with the print or cancel, the
  selection of ‘leader copy’ or ‘participant copy’ disappears. It was on
  leader copy, and that's still what's displayed below, but the indicator is
  gone.” All four toolbar radios (Leader and Participant, US Letter and A4)
  were off; the paper still read “Leader copy” and “Show QR codes” stayed
  checked. **The page did nothing wrong, and it is Edge's**: about 100 ms after
  the print dialog closes, Edge clears the `checked` state of every native
  radio on the page. At `beforeprint`, `afterprint` and the next frame they
  are right, then all off, with no event behind it, no `checked` set from
  script (a setter wrapper saw none), and the same elements (the toolbar is
  never rebuilt by a print). Checkboxes are untouched, and Chrome doesn't do
  it. Found by driving the real /sheets page in headed Edge and Chrome over
  the DevTools protocol with a real mouse press and Escape on the print
  dialog; headless printing, a media flip and dispatched print events never
  showed it. Setting `defaultChecked` doesn't help (it isn't a form reset),
  and the same page showed the Display tray's face, theme, size and spacing
  radios off too, so any page was affected after printing, not only /sheets.
  **Fixed** (`src/scripts/print-radios.js`, imported by `SiteHeader.astro`, so
  every page has it): the radios checked at `beforeprint` are held, and set
  back as `afterprint` comes and every 100 ms for three seconds. A radio goes
  back only while nothing in its group (name and form) is checked, so a choice
  the reader makes in that time is never overwritten, and one whose view was
  redrawn is let go. A programmatic `checked` fires no `change`, so nothing is
  written or redrawn. A fix in the toolbar alone (`choices()` setting its dots
  again) was weighed and left, since it would have left the Display tray and
  every other radio group with the fault. Checked in headed Edge on the real
  page: all 16 radios right after Escape on the dialog, toolbar screenshots
  identical before and after. Test: `test/print-radios.test.js`. Status:
  fixed.

- **E217, wish: Greek passages can't be added to a sheet.** BVJ,
  2026-11-21, who asked for it as a Phase 5 task (not version 2), for sheets
  and collections. **The collections half moved to version 2 the same day**
  (BVJ), and is with the Greek notes idea under “Version 2: deferred and
  shelved,” in STUDY-DESK.md. A sheet's passage part holds the LIT's text,
  as whole verses. The Greek reaches a sheet only two ways: pasted from the
  Greek tab, as plain text (E54), and as the verses a Greek search found,
  which go on as LIT verses (E165, E166). Neither puts the SBLGNT's text of
  a passage on a sheet. Status: **moved to version 2** (BVJ, 2026-11-30:
  “I think the Greek on sheets can wait until V2”), joining its collections half in STUDY-DESK.md's
  “Version 2: deferred and shelved.” The questions below go with it.
  **Questions to
  settle when it is picked up**, as prompts and not findings:
  - **What a Greek passage is.** A choice on the passage part (the LIT, the
    Greek, or both) or a part of its own. Either changes the sheet format
    (STUDY-DESK-FORMAT.md), so BDR's Claude reviews it first and the apps
    keep what they don't know (principle 6). It also moves the sanitizer's
    canonical forms (`npm run build:sheet-golden`; bump `SHEET_FORMAT` if
    one moves).
  - **Whole verses, like every passage.** A Greek passage needs no word
    anchor, which is what keeps it apart from the version 2 idea of notes,
    bookmarks and highlights on the Greek text.
  - **Held as a reference or copied as text.** A reference draws the Greek
    from `public/greek/` when the sheet is shown, so it follows the data;
    text pasted in (E54's way) is only a copy. Print already sets Greek and
    Hebrew in Cardo (`desk-sheet-doc.mjs`), so the paper copy has a face for
    it.
  - **What travels with the text.** The SBLGNT's credit line on a paper
    copy and a shared link; the source label for John 7:53–8:11 and Romans
    16:25–27 (STUDY-DESK.md, “Ready for the Greek text,” and 1g); and
    whether the text-critical signs (⸀–⸅) show or drop, as the Greek tab's
    own setting does.
  - **Where the reader adds it from.** The Greek tab's selection and verse
    menu, the “Passage…” choice in a sheet's insert menu, and /search's and
    /desk's Greek rows (E165, E166), which add the LIT's verses today.

- **E218, bug: opening New sheet showed two Cancel buttons.** BVJ,
  2026-11-21, from a screenshot of the template chooser: the button that
  opens it reads “Cancel” while it is open (E121), and the list ended in a
  Cancel of its own. BVJ's lean was the top one, “but I could be persuaded
  either way.” **Kept: the top one**, since it is where the reader's eye is
  after pressing New sheet, it is the same control that opened the list (so
  it keeps focus and its place on every page that draws the chooser), and the
  foot's copy sat below up to seven rows of templates, out of sight on a
  short pane. The chooser's inner Cancel (`my-sheets.js`, `templateChooser`)
  is gone; Escape still closes the list and gives focus back to the button.
  The same chooser serves the Sheets pane and /sheets, so both are fixed
  together. Test: `test/desk-new-sheet-button.test.js`. Status: fixed.
- **E219, preference: the Greek tab's search results lead with the way
  back.** BVJ, 2026-11-21, from a screenshot of Acts 2's results: “Back to
  the text” sat inside the results under a heading that still said “Acts 2
  in Greek.” Asked for: the button reads “← Acts 2” (the chapter's name, so
  it says where it goes), and it and “See results on the search page” move
  up into the head row where the heading was, which doesn't scroll; the
  link opens /search in a new tab and shows the new-tab mark (E71); the
  heading moves down to the top of the results and names the search,
  “ἄνομος in the New Testament”; and the count under it reads “Appears 9 times.”
  `greek-find.js` builds the row into the tab's head and hides the
  heading while `is-finding` is set; Escape still closes the results from
  either place. BVJ, same day: the heading shows what is actually being
  searched, so it is the form as written with Exact form only on
  (“Ἄνδρες”), “Strong’s G435” for a Strong’s number, and otherwise the
  dictionary form (“ἀνήρ”). Status: fixed.
- **E220, preference: “Search commands” becomes “Greek Search Builder,” and
  its button is prominent and always visible.** BVJ, 2026-11-21. Asked for:
  (1) rename the window (`greek-commands.js`, title “Search commands”) and
  every button that opens it to “Greek Search Builder”: the one beside the
  search box (`search.js`), the one in the search bar's group foot
  (`searchbar.js`), and the “See search commands” and “See all search
  commands” buttons in the empty-state copy (`search.js`, `search-greek.js`);
  the privacy page's wording for the `lit-greek-commands` and
  `lit-greek-commands-pos` keys follows (the keys themselves stay). (2)
  Restyle the button so it is more prominent than the link it is today, a
  real button rather than text that reads as a link. (3) Show it whether or
  not “Greek” is chosen from the dropdown; today it appears only with Greek
  selected, so a reader on another scope never learns the builder exists.
  Open questions for the work: what the button does from a non-Greek scope
  (open the window as is, or also switch the scope to Greek), and whether the
  window's own copy and the Help page's names (`desk/help.astro`) change with
  it. Status: **moved to Featherboa**, and closed (BVJ, 2026-11-30).
  Featherboa's "Searching the Greek" (`SITE-FEATHERBOA.md`, decided
  2026-11-27) names the window **"Build a search"** and opens it from one
  quiet link, "Build a search…," in the field's row while the Greek tab is
  chosen. That replaces this entry's name, its prominent button, and its
  showing on every scope.
- **E221, wish: add a note from the lexical panel, with the selected Greek
  filled in.** BVJ, 2026-11-21. The lexical panel (what opens on clicking a
  Greek word) has no way to write a note about that word. Asked for: a menu
  and button in the panel that adds a note to the word's passage or verse,
  using the same note dialog as the scripture pages. The note body starts
  with the Greek the reader selected, and stays one field so the reader can
  add their own thoughts after it. Open questions for the work: whether the
  note anchors to the verse or to the word's span (the anchor-text format in
  `STUDY-DESK-FORMAT.md` decides what is possible), how the Greek is quoted
  in the body (the word as written, with or without its lemma and gloss),
  and whether the control is a button, a menu entry, or both. Status:
  **fixed** by Phase 4's step 4k (PR #693, merged 2026-11-24), which
  settled all three: a whole-verse note, the Greek in curly quotes, and a
  button beside the word's × plus a menu beside a selection. Featherboa
  keeps it as the word card's "Add note" (`SITE-FEATHERBOA.md`, "A word's
  card"). Closed in the log 2026-11-30.
- **E222, preference: a passage's reference on a sheet's paper copy is an
  h3.** BVJ, 2026-11-22, from a photo of a printed leader copy (Matthew
  25:31–46, “Springwater Community”): under the sheet's own “Reading”
  heading, the passage's reference looked the same as the section headings
  above it (“Before you lead,” “Opening,” “Reading”), which made the page
  hard to follow. The outline is the sheet's title as the h1, the sheet's own
  headings as h2, and **the reference as an h3**. `passageSection`
  (`sheet-copy.js`) now draws an `h3.sheet-copy__ref`, 13pt at weight 600
  in the paper's own Crimson Text (14pt Fraunces at the heading's bold
  before), picked from renders against the 16.2pt Crimson h2: bold at the
  same size still read as a section, italic borrowed the subtitle's look,
  and capitals read as a label. **It names no display face** (BVJ, same day:
  “Site 2.0 removed Fraunces from the site styles”). A first pass used
  Fraunces at weight 500; it was dropped for that reason, and the paper's
  print block, which forces Fraunces on the title and the key's titles with
  `!important`, no longer lists the reference. **BVJ, same day: “It
  shouldn't use Fraunces at all.”** So no title on the paper names it now:
  the sheet's title (24pt, up from 22pt in Fraunces, since Crimson sets
  smaller), Key terms, “Answer key” and its references are the paper's
  Crimson Text at bold (600 for a reference), and the print block's Fraunces
  rule keeps only the leader's own Display text style (`data-font="display"`,
  a stored value of the format, so it stays). Still naming Fraunces and left
  for BVJ to decide: the Display text style's look, present mode's titles
  and references, the editor's sheet title (`desk.css`), and the slides'
  heading font (`SLIDE_FONTS`, named in the .pptx and .odp).
  **Copy and the saved files follow**
  (“a new part of the paper copy is read once”): `readCopy` gives the
  passage's `section` block `level: 3`, which the `.docx`, `.odt` and `.rtf`
  writers and Copy's HTML take as Heading 3 and `<h3>`, so a Word file no
  longer has the same collision (its h2 and the reference were both 15pt).
  “Key terms” and “Answer key” stay level 2, and the answer key's own
  references were already h3. Plain text is unchanged (a blank line still
  precedes the reference). `test/fixtures/sheet-copy-golden.json` moved with
  it (three intended changes now, noted in its `about`). **Known and
  accepted:** a sheet with a passage and no heading of its own goes from h1 to
  h3. Present mode and the slides keep their own screens. Test:
  `test/desk-e222-passage-heading.test.js`. Status: fixed.
- **E223, wish: a leader can choose the fonts for a sheet's headings and
  its system-generated text, as they can for the text they type.** BVJ,
  2026-11-22, raised while E222 moved every title on the paper off Fraunces.
  Today the Style menu's Font group (Sans, Serif, Display, Handwriting,
  Atkinson Hyperlegible; `data-font` on a span in a part's own words) reaches
  only what the leader types. Everything the Sheets draw themselves is a
  fixed face the leader can't change: the sheet's title, the passage's
  reference, “Key terms,” “Answer key,” the “Leader only” tag, a blank's hint,
  the verse numbers and footnotes, and the credit line. Asked for: a choice
  of font for the headings and one for the system-generated text, from the
  same list as the Style menu. **Not for now; noted for later.** Open
  questions for when it is taken up: where the choice is kept (a field on the
  sheet record, which is the shared format in `STUDY-DESK-FORMAT.md`, so the
  apps and `SHEET_FORMAT` are in it, and a stored sheet is valid only while
  its canonical form never changes), or whether it is the reader's setting
  for every sheet or each sheet's own; whether it reaches Copy and the saved
  files (they name fonts and never embed them, `DOC_FONTS`), present mode and
  the slides; what the “Display” choice means once no title on the paper
  names Fraunces (E222); and how a font a printer lacks falls back.
  **To settle with it: what still names Fraunces** after E222, which BVJ
  said shouldn't use it at all (“it shouldn't use Fraunces at all”) and
  which was left because that answer was about the paper copy. (1) The
  leader's own **Display** text style: `data-font="display"` is a stored
  value of the sheet's format (`desk-sheet-format.mjs`, the Style menu's
  “Display”), so it can't be removed without breaking sheets already saved;
  its look is `desk-sheet-view.css`, and the paper's print block repeats it
  with `!important` (`sheets-page.css`). The choice is to give it another
  face (as it stands it would match “Serif,” Crimson Text, so the menu would
  list two alike), or to keep it out of the menu and read an old one as
  Serif. (2) **Present mode's** titles and references
  (`.present-screen__title`, `__ref`, `__rich` headings and its Key terms
  title, `sheets-page.css`). (3) **The editor's sheet title**
  (`.desk-sheet__title`, `desk.css`). (4) **The slides' heading font**,
  `SLIDE_FONTS` in `desk-slides.mjs`, which the .pptx (its theme's major
  font) and .odp name and the slide print and `sheet-slides.js` draw with,
  so all of them change together (no test or fixture names the font, so
  nothing pins it today). A deck names its font and never embeds it, so a
  machine without Fraunces already shows a stand-in. **With Featherboa
  (BVJ, 2026-11-30): still wanted.** Featherboa sets a sheet's own headings
  in Fraunces and its text in Source Sans 3, with no choice, and Style's
  fonts (Source Sans 3, Literata, Fraunces, and Atkinson Next) reach only
  what the leader types (`SITE-FEATHERBOA.md`, "Sheets"), so this is not
  covered. Featherboa's build (PR #736) takes it after Study's opening
  commit. Its paper now follows the screen, which knowingly reverses E222
  ("Type"), so the questions above about what still names Fraunces are
  settled by that; the rest stand, with Featherboa's list as the choices.
  **Closed by option C** (BVJ, 2026-11-30, that evening; Featherboa's queue
  Q391, in `SITE-FEATHERBOA-BUILD.md`): weighing it, BVJ asked whether to
  cut the Font group instead (“It doesn't make sense to have the fonts
  mismatched. Font styling should stay, but with only one font option.”),
  or keep “two options, for headings and body text typed into the fields,”
  and chose “Option C, naming them as Heading and Paragraph, Body, or Body
  Text (recommendation?)”. Style's Font group is now the sheet's own two
  faces, “Body text” (the default, Source Sans 3) and “Heading”
  (`display`, Fraunces), so every face on a sheet is one the Sheets
  already draw their own words and headings in, and a choice of faces for
  the sheet would have nothing left to choose. `serif` and `atkinson`
  left the format's set, and Literata the site (47b4b695); “Body text” was
  Claude's pick of BVJ's three names (queue Q394). A serif could come back
  as a choice for the whole sheet, since the set may grow. Status: closed
  by option C.
- **E225, wish: the site offers to install itself as an app from the address
  bar, on a computer only.** BVJ, 2026-11-22. Chrome's menu item “Install page
  as app” already works on any page, but it installs the page the reader was
  on: from /desk it made a window scoped to `/desk/`, so every other page
  opened under Chrome's out-of-scope bar (the origin and the page title), and
  its start page was whatever URL was open at the time. Asked for: Chrome's
  own install icon in the address bar, **no added button on the page**, and
  **never offered on a phone or tablet**, where the real apps are. The
  installed app is the whole site, starting at the home page (BVJ was unsure
  between /desk and home, then said people may want other parts of the site
  too). **The constraint:** `public/site.webmanifest` says
  `"display": "browser"` on purpose (owner, 2026-09-28; `src/styles/CLAUDE.md`,
  “The site emblem ships as two SVG variants”): it said `standalone` until the
  mobile apps launched, which is what made the site installable on a phone,
  and the note says not to set it back. So it stays as it is. **Plan:** a
  second manifest, `public/app.webmanifest`, with `display: "standalone"`,
  `start_url: "/"`, `scope: "/"`, the same icons and colors, and a name such
  as “LIT Bible”; a small script on every page adds its
  `<link rel="manifest">` only where the screen is a computer's (a mouse,
  `(pointer: fine)`, and a width of 768px or more, the desk's own floor), so
  Chrome on Android never sees an installable manifest. An installed app on
  desktop Chrome shares the browser profile's storage, so a reader who turned
  the desk preview on keeps it in the app and the start URL needs no
  `?desk=on`. Open questions for the work: that Chrome offers the install
  when the manifest link is added after load (check in desktop Chrome, and
  that a narrowed window or a tablet-sized one does not get it; the Browser
  pane can't show the install UI); whether the manifest also lists a
  `shortcuts` entry so the installed icon's right-click menu offers the Study
  Desk (not decided); that the script stays out of the pre-paint block in
  `Layout.astro`; and that `src/styles/CLAUDE.md`'s manifest note is updated
  in the same change to say there are two and why, and `public/CLAUDE.md` if
  anything there changes. **Still wanted with Featherboa** (BVJ,
  2026-11-30); Featherboa's build (PR #736) takes it after Study's opening
  commit. **Built** (615d47e9): `public/app.webmanifest` (standalone, the
  whole site, opening at Home, with Featherboa's paper behind the window)
  and `src/scripts/install-offer.js`, which after load points a
  computer's manifest link at it. It tells a computer by Study's own test
  (`isAppPlatform`), not the pointer and width named above (queue Q392),
  so an iPhone, an iPad, and an Android tablet in desktop mode keep the
  site's manifest, which Chrome won't install. Headless Chrome finds a
  computer's Home and John 3 installable with no errors; the address bar's
  icon itself is for BVJ to see in desktop Chrome at Checkpoint B. No
  `shortcuts` yet (queue Q393). The manifest note in
  `src/styles/CLAUDE.md` now says there are two and why, and
  `src/scripts/CLAUDE.md`'s module map names the script; nothing in
  `public/CLAUDE.md` changed. Status: done.
- **E226, bug: the site's menu button disappears on /desk between 760px and
  1100px.** BVJ, 2026-11-22, found while looking at the installed window
  (about 900px wide): the button that opens the side tray menu is there at
  full width and gone at narrower ones, leaving no way to the site's pages
  except the logo. Likely cause, not yet checked in the pane: the desk-only
  rule at `global.css` (`@media (min-width: 760px) and (max-width: 1100px)`,
  with `html[data-desk]:not([data-font="dyslexic"]) .site-header__menu-toggle`
  set to `display: none`) hides the button on the assumption that the row's
  three menus show in its place. The desk's own header (`.site-header--desk`,
  `SiteHeader.astro`) has no nav row at any width, and its rule at
  `global.css` shows the button at every width, so inside that band the page
  loses the button and gets no nav in return. Below 760px the button returns,
  and above 1100px it shows by the desk header's own rule. Expected: on /desk,
  one way to the site's menu at every width. The fix is likely to leave the
  desk's header out of the band rule (`:not(.site-header--desk)`), but check
  that the three menus really are missing there before choosing between that
  and showing them. Measure at 759, 760, 900, 1100, and 1101px, in the
  default font and OpenDyslexic (which has its own fold at 1400px and is
  exempt from the band), with the desk preview on and off. Status: **closed,
  covered by Featherboa** (BVJ, 2026-11-30), not fixed in the preview.
  Featherboa gives every page one header, Study's included, so the desk's
  own header goes, and a page without the bar keeps the header's menu
  button (`SITE-FEATHERBOA.md`, "Four places: the header" and "The menu").
  The widths above are still the ones to try on Featherboa's header.
  Checked at Featherboa's Checkpoint B (headless Chrome, 2026-11-30): on
  /study at 759, 760, 900, 1100, and 1101px, in the default face and
  OpenDyslexic, where Study runs and where it couldn't start, the header
  always has one way to the site's pages, never none: its menus (Study's
  from 1100px), or the menu button under OpenDyslexic's fold at 900px.
  Nothing overflows.
- **E227, wish: the Search pane shows five topic results before "Show N more."**
  BVJ, 2026-11-22: topic results ("chapters by topic") drew a long list before
  the button. The topic group now shows 5, then pages by 20 as before; keyword,
  glossary, introduction, article and notebook groups are unchanged
  (`paged`'s `firstPage` in `desk/search-pane.js`). Status: done.
- **E228, bug: in the Search pane the new-tab mark fell below a result's name,
  and the sticky "add to sheet" card covered "Show N more."** BVJ, 2026-11-22.
  The restyle's mark is an `::after` of the link, and a block-level title pushed
  it to its own line (introductions, articles, glossary: `desk.css` now makes
  the title inline in a new-tab link). The strip stuck to the bottom of its whole
  group, button included; `paged` now puts the strip, what follows it and the
  list in one `.desk-search__body`, so it stops above the button. Status: done.
- **E229, bug: selecting the Greek left seams in the highlight between
  words.** BVJ, 2026-11-23 (copying and pasting were fine). Each word and
  text-critical sign was a `<button>`, which a browser always lays out as a
  box of its own, so the highlight broke at every word; taking the buttons'
  padding off only narrowed the seams. They are now inline spans with
  `role="button"` (`tab-greek.js`), Enter and Space handled by the
  scroller, and the copy handler turns them into plain spans as before. The
  verse number's margins left one more seam on each side, so it has none: the
  space before it and a narrow no-break space after it are text, which the
  highlight covers. Measured over John 3's first 61 words (three verse
  numbers) in the branch build: no gap between any two of the selection's
  boxes. Fixed with step 4k (PR #693).
  Status: done.
- **E230, bug: `?account=preview` did nothing anywhere but the account
  pages.** BVJ, 2026-11-25, on `litbible.net`'s home page with the Study
  Desk on: the parameter stayed in the address, and the header's “Sign in”
  never showed. The switch was read only by `account-gate.js`, which only
  `/account/`, `/account/connect/`, and `/delete-account/` load, while
  `?desk=on` is read on every page, so the natural place to type it opened
  nothing. `Layout.astro`'s pre-paint script now reads `?account=` on every
  page, as it reads `?desk=`: `preview` or `local` is stored, `off` clears
  it, the parameter leaves the address (once, where both are there), and
  `data-account="open"` is stamped before paint, so the header's way in is
  drawn on that same visit. The rule is `src/scripts/desk/account/CLAUDE.md`,
  rule 11. Status: fixed (the pull request that adds this entry).
- **E231, bug: a gap beside the header's account button.** BVJ,
  2026-11-25, signed in on `litbible.net` with a real passkey made on a
  Windows laptop: “The ‘Sign In’ Button became the account button, which
  is great, except it's smaller, so it left a gap. Make it so that the
  rest of the header scoots over to stay next to it.” The button (38px)
  kept the words' width (72.7px) on purpose: which of the two a browser
  gets is read from its notebook after the page has painted, and holding
  the wider room kept the tools beside it from moving when it was drawn.
  The entry is now as wide as what it shows, and the room is right from
  the first paint instead. `header-entry.js` keeps a note of what it
  showed (`localStorage['lit-desk-account-last']`, "in" or absent, named
  on `/privacy`), `Layout.astro`'s pre-paint script stamps it as
  `data-account-last="in"`, and `global.css` holds the button's room
  where it says so, the words' otherwise. The note is a hint and nothing
  more: what shows always comes from the notebook, and where the two
  differ (linked, or signed out, in another tab) the tools move once,
  the note is put right, and a `lit:header-tools` event has the header's
  title fitted again, since its script measures only when the row's
  width or the font changes. **The note is Claude's choice of means**
  (BVJ asked for the gap closed; a new storage key wasn't put to BVJ
  first): without it the nav, “Read,” and “Aa” would jump 35px on every
  page a signed-in reader opens. Seen in headless Chrome, the built site
  against `wrangler dev` on this machine (64 checks): signed out, “Sign
  in” sits 8px from “Aa,” the row's own gap; on linking, the button took
  the words' place and the row closed up to it; on `/`, `/about/`, a
  chapter, `/glossary/`, `/read/`, and `/notebook/` the button is 8px
  from “Aa,” the entry held 38px from the first frame, drawn or not,
  “Aa” stayed where it was painted, and nothing overflows; the same at
  twelve widths from 2200 to 760px, and in OpenDyslexic at six; signing
  out put “Sign in” back and took the note away, and the next pages held
  the words' room from the first frame; a wrong note (set by hand, at
  three widths) was put right with one move of 35px and the title fitted
  again; no error in the console. The title's short form, with the
  entry: up to 1215px with “Sign in” and 1180px with the button on `/`
  and a chapter (1260 and 1225px on `/about/`), sampled 5px apart down
  to 1105px. Not seen: Safari, Firefox, and BVJ's own browser after the
  fix. The rule is `src/scripts/desk/account/CLAUDE.md`, rule 17.
  Status: fixed (the pull request that adds this entry).
- **E232, rough: a draft chapter's Greek offered no note and didn't say
  why.** BVJ, 2026-11-27, on `litbible.net/desk` with a Greek pane at Acts
  2:33 and a word chosen: no note button beside the word's ×, and selecting
  Greek opened no menu, with “no explanation why it's missing. If it
  behaves that way for others, they will be just as confused.” By design, not
  broken: a note from the Greek (4k) is kept on the LIT's verses, and a draft
  (`"indexed": false`; Acts 2–28 and Revelation 1–22, 49 chapters) has none
  (`STUDY-DESK-FORMAT.md`, "Not covered: draft chapters"), so both callers
  left `onAddNote` out and the tab drew nothing. BVJ accepted that a draft
  can't take notes (“There's nothing to anchor a note to”) but wanted the
  page to say so. **Decided**: drafts still take no notes, and the format and
  the apps are unchanged; where the browser keeps a notebook, the way in
  shows as on a published chapter, unavailable, with its reason. The button
  (the icon alone, as BVJ chose on 2026-11-23) shows once a word is chosen or
  Greek selected, `aria-disabled` rather than `disabled` so it keeps its tab
  stop, in ink at 0.7 with its edge (no `opacity`), its name still the
  action and its reason in its tooltip and its description. The selection's
  menu opens as before, its one line unavailable with the reason under its
  words, and the menu is described by it (`describeUnavailable`, which now
  takes a `role="group"` menu too: this one never takes focus, so it has no
  arrow keys to pass over the line). Pressing either does nothing. The
  reason is `DRAFT_NOTE_REASON` (`desk-note-from-greek.mjs`): “This chapter
  is still being translated, so it can’t take notes yet.” (BVJ kept these
  words on seeing the screenshots, 2026-11-27.) /desk's Greek pane
  (`desk-panes.js`) and the Notebook's Greek tab on a draft's page
  (`panel.js`) both pass `noteUnavailable: "draft"`; without a notebook
  nothing shows, as before. The help page's “A note from the Greek” says
  so. The next design records the same rule (`SITE-FEATHERBOA.md`, "The
  Greek", on PR #732's branch); this entry is today's preview only.
  Seen in a build of the branch (the Browser pane, 1200×900): on /desk with
  a Greek pane at Acts 2:33, and in the Notebook's Greek tab on `/acts-2/`,
  choosing τῇ showed the button, unavailable, with its tooltip on hover and
  on keyboard focus (Shift+Tab from the ×); neither a click nor Enter opened
  anything. Selecting τῇ δεξιᾷ οὖν opened the menu with its line
  unavailable and the reason under it, and a click on the line did nothing.
  The unavailable words measure 5.82:1 in light and 7.83:1 in dark. Matthew
  1, in the Notebook and on /desk, is unchanged: the button in full ink, its
  tip without a reason, the editor opening with the word, the menu's line
  usable. Not seen: Safari, Firefox, a screen reader, and a real mouse drag
  (the pane's drag made no selection, so it was set by script).
  Status: fixed (the pull request that adds this entry).
- **E233, rough: a phone presenting a sheet could lock mid-talk.** BVJ,
  2026-11-27, asked whether a shared sheet's phone viewer can project a
  presentation. It can, by mirroring the phone's screen (AirPlay, casting,
  or an HDMI adapter), but present mode never asked the screen to stay on,
  so a phone set to lock after 30 seconds could go dark during one long
  screen, and a laptop's display could sleep the same way. Present mode now
  holds a Screen Wake Lock (`keepScreenOn` in `sheet-present.js`) in the
  room's window, on a computer and in the phone and tablet viewer alike, and
  in the presenter view's window. The browser lets the lock go whenever the
  page is hidden, so it is asked for again when the page shows; the room's
  window lets it go when present mode closes, and the presenter view holds it
  until its window closes. Where the API is missing or refuses (battery
  saver, a permissions policy), nothing is said and present mode runs as
  before. The API is inside the site's floors (Chrome 84, Firefox 126, and
  Safari 16.4, the phone viewer's), `public/_headers`' Permissions-Policy
  leaves `screen-wake-lock` at its default, and nothing is stored, so
  `/privacy` is unchanged. The help page's Present list says the screen
  stays on. Seen only in tests (`test/desk-present-wake-lock.test.js`,
  happy-dom with a stubbed `navigator.wakeLock`): a lock on open, again
  after the page is hidden and shown, let go on close (and a lock that
  arrives after a close let go too), and no throw when the API is missing,
  rejects, or throws. Not seen: a real phone or laptop staying awake, which
  the Browser pane can't show; the true check is a phone set to lock after
  30 seconds, presenting a shared sheet past that.
  Status: fixed (the pull request that adds this entry).

**BDR's pass of 2026-12-01** (E234 to E240; from BDR's use of Featherboa's
preview, PR #736, carried here by BDR's Claude). BDR's notes, word for word
but for two typing slips:

> * Footnote modal's header should be closer to how the apps do it: superscript letter(s) in colorized block with their anchoring word or phrase in the header along with the book-chapter-verse.
>
> * Footnote pin should be in right side of modal header, not the very bottom. Aren't actionable tools like that generally best at the top?
>
> * See screenshot from Study: having "1 in the Notebook" "1 pinned footnote" "Pinned footnotes" and "[pin] Pinned footnote" and then "Unpin" all in that close proximity is HILARIOUSLY redundant and cluttered. Review what makes for good visual hierarchy and clarity. It's a fine line between saying too little and saying too much, and this is definitely saying too much. Consider how symbols, lines, blocks, and familiar layouts can help consolidate. For example, if a pinned footnote in the Notebook right column looked like an abridged version of the footnote in the Reader (with my suggestions above included), then we could have a simple pin button with mouseover option to unpin.
>
> * Bookmarks names vs labels is confusing. I wanted to just add a label (meta-tag?) to a bookmark when I created it, with no need to name. If BVJ wants both name and labels, then users should be able to add the labels/tags in the initial bookmark making modal.
>
> * Notes pane needs sort and filter options like the apps have. Show just highlights, just one bookmark label, just notes, etc. And sort options like by-book-order or by-date-added etc.
>
> * I'd like a deeper consideration of how bookmark labels and Collections can work together. Should we offer to make a rule for users "Always add [label] bookmarks to [Collection]"... not sure that we need rules for offering that for note types or highlight colors, but maybe?
>
> * I, BDR, strongly advocate for a rule to always capitalize Notebook. It's a distinct thing that we offer compared to other sites and capitalization enunciates that somewhat. Also helps with glanceability in text blocks kinda.
>
> * The color blocks look much better. Format menu is better, too.

The last is on Q395 and Q398 to Q400 (`SITE-FEATHERBOA-BUILD.md` on that
branch). **BDR's notes on Home are still to come**: BDR took Home (the
“title page”) for a separate step, and held them.

"As built" below is what BDR's Claude read in the branch at `c3ae5bf5`, not
run. What the apps do was read in both apps' code (E236 and E238, in iOS's).
Where something BDR asked for turns out to be built, BDR still asks to talk
about its design: “For the stuff I brought up that is already there, like the
label stuff, it's still worth a discussion about improving the design.”

- **E234, rough: the footnote card's header doesn't say what the note is
  on.** BDR, 2026-12-01. As built, the header is "Footnote a" and the close
  button (`footnotePanel`, `panel-pieces.js`, called from
  `margin-footnote.js`). In both apps it is the letter in an accent-colored
  box, then the word or phrase the note hangs on, and under that the book,
  chapter, and verse; where the word isn't known, the reference stands
  alone. The page already finds the word, to mark it while a phone's sheet
  is open (`lit-fn-word`). **Going ahead** (BVJ, 2026-12-01). #736 builds
  it as Claude's try (5c3653c3; Q410 in its queue), for BVJ to judge in
  the preview. Status: open, fixed when #736 merges.
- **E235, rough: a footnote's Pin is at the foot of its card.** BDR,
  2026-12-01: “in right side of modal header.” As built, Pin sits in a row
  at the foot beside "In the footnotes ↓" (`desk-pin-row`, `pins.js`). In
  both apps Pin is at the right of the header's row. **Going ahead** (BVJ,
  2026-12-01). #736 builds it as Claude's try (5c3653c3; Q411 in its
  queue), for BVJ to judge in the preview. Status: open, fixed when #736
  merges.
- **E236, rough: one pinned footnote is named five times.** BDR,
  2026-12-01, with a screenshot of Study's Notes on John 1 with one footnote
  pinned. Top to bottom it reads "This chapter · John 1," "1 in the
  Notebook," "1 pinned footnote.," "Pinned footnotes," "John 1:5," a pin
  and "Pinned footnote," "Unpin," the note, and "Add to collection…"
  (`tab-mine.js`). "1 in the Notebook" counts the whole Notebook, but with
  one thing kept it reads as a second count of the same thing. BDR's way: a
  short form of the footnote's own card (E234, E235) with a pin button whose
  tooltip says Unpin. The thumbtack already shows its state by being filled
  (E67), so it can stand for "Pinned footnote" and "Unpin" both. iOS's row
  is the letter in its box, the reference, the note's opening words, and one
  unpin button with an undo; the letter is read from the live text, never
  stored, and a pin stands in its place when the note has changed.
  **Going ahead** (BVJ, 2026-12-01). #736 builds it as Claude's try
  (5c3653c3; Q412 in its queue), for BVJ to judge in the preview. Status:
  open, fixed when #736 merges.
- **E237, rough: a bookmark's name and its labels are confusing, and a
  label can't be added as the bookmark is made.** BDR, 2026-12-01. As built,
  pressing Bookmark makes it and opens "Edit bookmark": Verse, Name
  (optional), and "Move as I read" (`bookmark-form.js`). A label comes
  later, from a row's "Label…" or in the Notebook. BDR's ask: if BVJ wants
  both, add labels to that first window; BDR needed no name. **Bookmark
  names go** (BVJ, 2026-12-01: remove them; Q413's (b) in #736's queue): a
  bookmark is its verse, its labels, and "Move as I read." The apps have
  done nothing with a bookmark's name (BVJ, 2026-12-01), so the name
  leaves the format too: a bookmark's optional `label`
  (`STUDY-DESK-FORMAT.md`, `bookmark`). **Labels in the bookmark's
  window** (BVJ, 2026-12-01): the window a bookmark opens, made or edited,
  holds its labels, and from there a label's bookmarks can be kept in a
  collection (E239). **Built on #736** (2b735f4a, 80a4e5df; Q413 there).
  The format's change is **for BDR to confirm**, in
  `STUDY-DESK-FOR-THE-APPS.md` on #736's branch (its 2026-12-01 section,
  "a bookmark has no name, and a collection's rule can match a color or a
  marker"): a bookmark's `label` that arrives is kept and shown nowhere,
  and the merge vectors are unchanged. Status: open, fixed when #736
  merges.
- **E238, wish: sort and filter in Notes.** BDR, 2026-12-01. As built, the
  chapter's Notes tab narrows nothing (Q402, following Checkpoint A), and
  the Notebook place filters by words, Kind, Color, and Label. Neither
  sorts: Bible order is the only order (`SITE-FEATHERBOA.md`, "The list").
  In iOS, My Notes shows All, Notes, Highlights, or Pinned Footnotes, and
  sorts by Newest, Book, Highlight Color, or Note Type. So what is new here
  is sorting anywhere, and filters where BDR looked for them, beside the
  chapter, with the Notebook place's own filters part of the discussion.
  **Going ahead** (BVJ, 2026-12-01), as BDR asks: a sort, and filters in
  the chapter's Notes as well as the Notebook's place. In #736's queue
  that is Q414's (c): it brings back to the chapter's tab the filters Q402
  took away, and Bible order stops being the only order
  (`SITE-FEATHERBOA.md`, "The list"). **Built on #736** (1b671696; Q414
  there). Status: open, fixed when #736 merges.
- **E239, wish: labels and collections working together.** BDR, 2026-12-01.
  **The rule BDR describes is built** (D13, step 5): a collection can hold
  "Every bookmark labeled Advent," now and later, added from Manage labels…
  or from the collection's own Add, "Bookmarks by label…". BDR's note doesn't
  mention it, and it isn't offered where a label is put on a bookmark, so
  one question is whether to offer it there (with E237's window). The other is
  BDR's “maybe”: a rule for a note type or a highlight color, which the
  format leaves room for (`STUDY-DESK-FORMAT.md`, a `rule`'s `match`:
  “Version 1 matches by label only”). That it is built doesn't close this:
  BDR missed it, and asks how labels and collections could work together
  better. **Going ahead with both** (BVJ, 2026-12-01; Q415's (a) and (b)
  in #736's queue). The bookmark's window (E237) offers the rule for its
  labels, as Manage labels… and a collection's Add already do. And a rule
  can match a highlight's color or a note's type (its `marker`) as well
  as a label, which BVJ is fine with, though it hadn't been discussed.
  That second part changes the format (a `rule`'s `match`), so it goes to
  BDR too. **Built on #736** (4b23c299, 80a4e5df; Q415 there): a highlight's
  `color` and a note's `marker` join the label as kinds of `match`, and
  `collectionFormat` stays 1, so an app that doesn't know a kind keeps the
  member and matches nothing by it. **For BDR to confirm**, in the same
  section of `STUDY-DESK-FOR-THE-APPS.md` on #736's branch as E237's.
  Status: open, fixed when #736 merges.
- **E240, wording: "Notebook" always capitalized.** BDR, 2026-12-01, asked
  before on 2026-11-29 (“Our style guide should always capitalize it as a
  distinct feature”; `STUDY-DESK-FOR-THE-APPS.md`). Today's rule (BA138,
  BA139; the desk's `CLAUDE.md`, "Its names") capitalizes the panel and
  keeps lowercase for what the reader has kept ("Back up my notebook") and
  for the feature as a whole. BDR asks for one rule, a capital everywhere.
  **Going ahead** (BVJ, 2026-12-01; Q416 in #736's queue): "Notebook"
  takes a capital wherever it names what the reader keeps ("Back up my
  Notebook"), replacing BA138 and BA139's two rules. The desk's
  `CLAUDE.md`, "Its names," changes with the build; /privacy's and the
  Terms' words are BVJ's, so they change with BVJ at step SK5
  (`SITE-FEATHERBOA.md`). **Built on #736** (14f1bb1b; Q416 there), with
  a note for the apps in `STUDY-DESK-FOR-THE-APPS.md` on #736's branch
  (its 2026-12-01 section on the capital): an app writes "Notebook" with
  its capital wherever a reader sees it, and nothing an app stores
  changes. The passkey's name, which the notebook service sets, keeps its
  lowercase for now, left to a session on the service. Status: open, fixed
  when #736 merges.

**BDR's notes on Home, 2026-12-01** (E241 to E252, BVJ's E253 and E256
for BDR, and BDR's E254 and E255 on Study; from BDR's use of Featherboa's
preview, PR #736, carried here by BDR's Claude; the notes on Home that the
pass above said were still to come). BDR's notes, word for word:

> * I loved the thicker weight version of the font that you put in mockups. It should be what's used for "Introducing the Liberation & Inclusion Translation of the Christian Scriptures" or at least the title portion of it.
> * That announcement is the real ta-da moment, but it's currently relegated to a left-side not-much-bigger-than-body-text.... blurb. It should be full width and confident.
> * The opening two sentences ("The Bible..." "So why..." is good, but god-freakin-damn it's way too big, and to a degree that it makes that actual ta-da of the introduction of the LIT seem just absurd. I cannot overstate how janked that feels.
> * A Bible that's *for* everyone should have "for" in italics, not all-caps.
> * The footnote links in that sample John 1:1-5 should change the sample footnote on the right, not take you to the Read section. Though an argument could be made against that.
> * The sample footnote card should end in an ellipse, not so abruptly.
> * The "I don’t want it to hurt them like it hurt me. / That’s why I’ve been translating it for them since 2020. / All from a trauma-informed, cringe-mindful, liberationist lens. / One Greek word at a time." should not be a sans-serif. Where the hell did it come from? So far almost everything else has been serif and of a related visual family, to my eye. It should at least have family resemblance to the "Hi there. I’m Brandon. / No, I don’t want my kids near most Bibles, either."
> * the "traditionally" comparison to "in the LIT" should have line breaks between the two. Salvation and Righteousness examples look that way, but not Faith. Let's make the individual pairs atop each other, not alongside, if that makes sense.
> * The "I've got more questions" and the actual questions have a really pleasant text weight, size, and scale. I like that and hope it can show up elsewhere.
> * The three colored cards: I don't like that it's two questions and a single word. Whether they're all one or the other or something else, they should feel grammatically kindred.
> * "Study" should go ahead of podcast, in my opinion.
> * "More about Commitments" should be "Read our Commitments"

(The letter's lines, which BDR's note quotes on separate lines, are joined
here with " / ".) The ninth note is praise, and a wish: the questions'
weight, size, and scale used elsewhere (`.home-questions__title`, Fraunces
at the Title size and 400; `.home-question-item__q`, Fraunces at the Heading
size and 500).

"As built" below is what BDR's Claude read in the branch at `36a168fe`
(`src/pages/index.astro`, `src/styles/pages/home.css`), not run. E241 to
E243 are one problem seen three ways: the name is the page's news, and it
is set far smaller than the two lines above it.

**A change BDR proposes to what BVJ approved a section at a time is
tentatively approved** (BVJ, 2026-12-01). BDR can propose a change
anywhere. In #736's queue (`SITE-FEATHERBOA-BUILD.md`, "The queue"), one
to an entry BVJ approved with its whole section, section C (“Built as
recommended”) or D (“Settled by the build”), at Checkpoint A or
Checkpoint B, has BVJ's tentative approval. BVJ still looks it over: put
it to BVJ, and say that it is in this category. It isn't built until BVJ
has looked. Every other change, an entry BVJ answered one by one (section
A or B) among them, waits for BVJ to decide with no approval yet.

This replaces the same day's standing permission, under which those
changes were approved automatically (no entry here was settled by it
alone). BVJ: “I want to rethink my standing permission for BDR. I think
it can be a tentative approval, but still ask me to look it over, but
just let me know that it falls into that category of tentative approval.”
Of the entries below, Q164 (E245) is Checkpoint A's section C; Q162
(E243) and Q163 (E246) are its section B.

- **E241, rough: the name wants Fraunces's heavier weight.** BDR,
  2026-12-01. As built, "Introducing the Liberation & Inclusion
  Translation of the Christian Scriptures" (`.home-name`, the page's h1)
  is Fraunces at 500, the Heading size (28px). BDR liked the heavier
  weight in BDR's mockups, for the whole line or at least the name in it.
  **Back to BDR** (BVJ, 2026-12-01): BDR's Claude, please add which
  mockups these are and the weight of Fraunces they set the name in (a
  number, such as 600 or 700). The entry can't be built until it says.
  **BDR's answer** (2026-12-01, through
  BDR's Claude): direction A, “The letter,” in BDR's “LIT Front Page
  Directions” of 2026-11-25, drawn 1,040px wide. Its name is three
  pieces: “Introducing the” in Fraunces at **400**, 30px; then
  “Liberation / & Inclusion / Translation” on three lines in Fraunces at
  **800**, 136px, line height 0.9, letter spacing −0.03em, `"SOFT" 100,
  "WONK" 1`; then “of the Christian Scriptures.” at 400, 30px, and the
  buttons under it. Above it, the claim is Fraunces at 300, 66px (`"SOFT"
  50, "WONK" 1`, with “oppressed & marginalized” in italics at 400), and
  the question in italics at 300, 34px, in deep green, both far smaller
  than built (E243). BDR: “that ordering and sizing and weight all feel
  MUCH better.” One caution from BDR: A sets the name on a full-width
  green band, which “seems to break our guidance of "color is for ink, not
  wallpaper."” BDR adds: “fwiw I'm not an ideologue on the ink-wallpaper
  thing, but I do see that it helped a TON.” (BVJ left A's band out when
  Home was decided: `SITE-FEATHERBOA.md`, "The front page," "Left out.")
  So the ask is A's order, sizes, and weights; the band is BVJ's call.
  This bears on E242 and E243 too. **Going ahead, in part** (BVJ,
  2026-12-01, for Q162): the name is in three parts of different sizes, as
  in A, but not in A's size or letters, and without A's band. The whole
  answer is at E243. For #736 to build. Status: open.
- **E242, rough: the name should be full width and confident.** BDR,
  2026-12-01. As built, from 820px the name, "A Bible that's FOR
  everyone," and the buttons share a left column (5 of 12 parts, 4 of 12
  from 1360px) beside John 1:1–5, and the name's 28px is about the size of
  the passage's text beside it (the Scripture size, about 21px). **Going
  ahead** (BVJ, 2026-12-01, for Q162): the name takes the full width; the
  answer is at E243. For #736 to build. Status: open.
- **E243, rough: the claim and question are far too big.** BDR,
  2026-12-01. As built, the claim is the Headline size (56 to 104px with
  the window) and the question the Title size (48 to 62px), both Fraunces
  at 300 (Q162). At Checkpoint A BVJ kept the sizes and asked for the
  question to be set apart, with more room after it; so this changes what
  BVJ approved. **Going ahead** (BVJ, 2026-12-01, for Q162, E241, and
  E242, after four rounds of mockups: “I like number 1,” then “Yes, record
  it” to number 1 with three fixes for narrower windows). BVJ's first
  answer to the mockups: “something in between your pick and BDR's
  proposal. The question and answer is good in your pick. The name should
  be different sizes like in BDR's version, but his is too big,” and “about
  as big as it can be while fitting on one line at full screen width.” As
  drawn at the default text size, in the default faces:
  - The claim is `clamp(34px, 18px + 3.4vw, 66px)` and the question
    `clamp(22px, 15px + 1.35vw, 34px)`, both Fraunces 300 as built, the
    question indented as built and not in italics.
  - The name takes the full width, as one h1 in three parts. “Introducing
    the” and “of the Christian Scriptures” are Fraunces 300, `clamp(22px,
    3cqi, 40px)`. “Liberation & Inclusion Translation” is Fraunces 700,
    letter spacing −0.015em, `"opsz" 40, "SOFT" 0, "WONK" 0`, so its
    letters are like the header's LIT Bible, only heavier. (BDR asked for
    800 with `"SOFT" 100, "WONK" 1`; tried in round 2, “it still feels
    off.”)
  - The big part fills one line from 900px of window (6.05cqi: 81px at
    1440, 53px at 960). From 480 to 899px it takes two lines, “Liberation &
    Inclusion” and “Translation” (9.2cqi, at most 64px), since on one line
    it would be smaller than the claim. Under 480px it takes three lines,
    with “& Inclusion” on the second (13.4cqi: 46px at 390).
  - “A Bible that's *for* everyone” (E244) is under the name. From 900px
    the buttons and the Latest change line stand at the right, level with
    the name's last part and that line, with at least 20px between the big
    part and what is under it. Below 900px they follow on the left.
  - John 1:1–5 and its card are under that at the full width, side by side
    wherever the passage holds both (E245's caveat), and the card takes the
    passage's whole width where it goes under the text.
  Not tried in the mockups, so for #736 to work out and show BVJ: a
  reader's larger or smaller text, Atkinson and OpenDyslexic (no word is
  broken, and the big part may take more lines), and the dark theme.
  The sizes above are a target for those. For #736 to build. Status: open.
- **E244, wording: "for" in italics, not capitals.** BDR, 2026-12-01:
  “A Bible that's *for* everyone.” As built, “A Bible that's FOR
  everyone,” in BVJ's capitals, as BVJ added it (the record's "The front
  page"; B's mockup had "for" in italics). The record also allows
  Fraunces's italic one large line on a front-door page, which is the
  letter's first line today ("The faces"; "The dares," viii). **Going
  ahead** (BVJ, 2026-12-01): “A Bible that's *for* everyone,” “but not
  changing the font from what's around it other than italics. Not all
  caps.” So "for" is set in italics in the line's own face, size, and
  weight, and the capitals go. For #736 to build. Status: open.
- **E245, wish: the sample's footnote letters change the sample's note.**
  BDR, 2026-12-01, granting that “an argument could be made against
  that.” As built, Home's John 1:1–5 is a picture of reading with none of
  the Read page's tools, and a footnote letter goes to its note on
  /john-1/ (Q164, approved at Checkpoint A). The note beside it is always
  footnote a, “Conversation.” **Going ahead** (BVJ, 2026-12-01, for Q164
  only, after a walk through the choices): where the card sits beside the
  text, a footnote letter shows its own note in the card. Everywhere else
  a letter still goes to /john-1/. BVJ's caveat: “I already noticed that
  narrowing the window to about two-thirds width on my computer makes the
  footnote move below, and it looks awkward. I think the first step if the
  screen needs to reflow to adjust to a narrower screen is to move the
  passage and the footnote together, so they're still side by side.” So as
  the window narrows, the passage and its card move as a pair first, and
  the card goes under the text only after that. For #736 to build.
  Status: open.
- **E246, rough: the sample note stops abruptly.** BDR, 2026-12-01: it
  should end in an ellipsis. As built, the note is whole and scrolls
  inside its card, cut off at the card's foot (`.home-fn__body`, at most
  twelve lines; Q163, approved at Checkpoint A), with "In the footnotes ↓"
  under it. BDR, told that the note is whole and scrolls: “Oh I didn't
  know the sample note was full and scrollable. Cool, but not
  discoverable.” So the ellipsis BDR asks for is a sign that there is
  more, not only a softer end (E252). **Going ahead** (BVJ, 2026-12-01,
  for Q163): the note stays whole and scrolls, and its last line fades
  while there is more to read, only on a note too long to fit, and not
  once it is scrolled to its end. BVJ: “Your pick for 163; that's the
  site's convention for things that scroll because they're cut off.
  Ensure that it's how things behave sitewide.” So #736 checks every area
  that scrolls because its text is cut off, and gives it the same sign.
  The sign is the **fade alone**, with no “…” (BVJ, 2026-12-01: “Fade
  alone”), as the site has it already (a cut-off margin note,
  `STUDY-DESK.md` decision 14; a collection's pinned rows; the podcast
  page's season buttons). For #736 to build. Status: open.
- **E247, rough: the letter's middle is in a sans face.** BDR, 2026-12-01.
  As built, the letter's heading ("Hi there. I'm Brandon.") and its first
  line (in italics) are Fraunces, and every line after them is the
  reading face, Source Sans 3, at the Scripture size: the face the LIT's
  own text is set in ("The faces": Fraunces for headings, Source Sans 3
  for reading). BDR asks for those lines to be at least of a family with
  the two above them. (Q166, Checkpoint A's section C, so BDR's change was
  tentatively approved; BVJ looked.) **Going ahead** (BVJ, 2026-12-01:
  “This is the flourish rule again. We can adjust to be less "jarring" but
  we keep the ability to have one flamboyant textual gesture per
  non-scripture, non-legalese page. Use your pick.”): the first line stays
  as it is, and the last four are Fraunces 300 at 26px, line height 1.3, as
  drawn at the default size (the record's “Fraunces for headings” bends for
  these four lines).
  **The flourish rule, as BVJ says it** (2026-12-01, asked whether the
  letter's first line stays in italics once "for" is italic too, E244):
  “it's one textual flourish, which is more than just italics. The flourish
  can be larger than the text around it and italics, or even Dark Green as
  part of that. Just italics is just regular typeface indicating emphasis.
  So, yes, keep it.” So "for" is emphasis and doesn't count, and the
  letter's first line is Home's one flourish. This restates
  `SITE-FEATHERBOA.md`, "The dares," viii, and "The faces" (one large
  italic line on Home, About, and the 404 page), which #736 updates. For
  #736 to build. Status: open.
- **E248, rough: a word pair should always stack.** BDR, 2026-12-01. As
  built, a pair's two sides (`GlossaryPair.astro`, `glossary-pair.css`)
  sit side by side and wrap only when they don't fit, so faith's short
  words sit on one line while salvation's and righteousness's stack. BDR
  asks for "Traditionally" above "In the LIT" in every pair. **Going
  ahead** (BVJ, 2026-12-01: “yes”), on Home; the glossary's entries stay as
  they are. For #736 to build. Status: open.
- **E249, wording: the three panels' titles should be kindred.** BDR,
  2026-12-01. As built: “What if I'd rather read on my phone?” “What if
  I'm more of an auditory learner?” and “Study.” The two questions are
  the old page's; “Study” is new (Q165). BDR: all questions, all single
  words, or something else, as long as they match. **Going ahead** (BVJ,
  2026-12-01: “yes”): all three are questions. BVJ, of Study's: “It's
  not really about going "deeper" so much as a user engaging with it more
  directly, using it for study or thinking carefully or preparing for
  sermons or other ways they are going to share with others. It's the user
  taking ownership alongside me.” Of the three titles BVJ tried, BVJ chose
  **“What if I'm *also* a Bible nerd?”** (“yes,” 2026-12-01), with “also” in
  italics, which is emphasis and not a flourish (E247). For #736 to build.
  Status: open.
- **E250, rough: Study before the podcast.** BDR, 2026-12-01. As built,
  the panels run apps, podcast, Study (Study only where it runs). **Going
  ahead** (BVJ, 2026-12-01: “I think yes,” then “sure, make it so”): apps,
  Study, podcast. For #736 to build. Status: open.
- **E251, wording: “Read our Commitments.”** BDR, 2026-12-01. As built,
  the first question's link says “More about Commitments,” the old page's
  words. **Going ahead** (BVJ, 2026-12-01: “your pick”): “Read the
  Commitments,” since Home says “I,” not “we,” and it matches “Read the
  articles.” For #736 to build. Status: open.
- **E252, wish: a pass for discoverability.** BDR, 2026-12-01, after E246:
  “I think that's a common issue with his Claude's design discretion: it
  drafts functionality with insufficient consideration for
  discoverability affordances.” BDR's Claude found the same in other
  places this week, each chosen for a reason (often to keep the reading
  page quiet), and each with nothing on the screen to say it is there,
  as read in #736 at `36a168fe`:
  - Home's sample note scrolls inside its card, with no sign of more
    (E246).
  - A footnote's card, and the verse menu and selection panel, drag aside
    by their headers.
  - The width grip between the reading page's columns shows only under
    the pointer (BVJ: a line there distracts; `desk/widths.js`).
  - In the Notebook, a row is chosen by a click, more by Ctrl- or
    Shift-click, and the commands appear only once something is chosen
    ("Select, then act").
  - A pinned footnote's Unpin is the Pin's tooltip alone (Q412).
  - A collection's rule for a label's bookmarks (E239): BDR asked for it
    without knowing it was there, in Manage labels… and a collection's Add.
    It is offered from the bookmark's window now (80a4e5df).
  The ask: before a feature counts as done, a check of how a reader would
  find it, and a pass over what #736 builds with that question, these as
  its first list. **Going ahead** (BVJ, 2026-12-01: “E252 sounds good”):
  both, the check and the pass. For #736 to do. Status: open.
- **E253, wording, for BDR: /apps says “No account.”** BVJ, 2026-12-01:
  the copy in /apps's “Humane by design” section needs updating for
  Featherboa, since it's going to have accounts. As built
  (`src/content/apps-sections/humane.json`, the same on main and #736):
  “No ads. No account. No one watching.” Its first paragraph begins
  “Open the app to start reading: no sign-up, no email, nothing to
  create,” and says a reader's notes sync “using your Apple or Google
  account.” /apps is BDR's area, so the new words are BDR's. Status: open,
  for BDR.
- **E254, rough: a row's collections read as a sentence.** BDR,
  2026-12-01, with a screenshot of two pinned footnotes in Study's
  Notebook tab on John 1, one in a collection: “Collection-placement in
  Notebook items should not be "In [collection name]" – consider instead
  Collection alignments for Notebook items to be presented similar to
  tags: maybe a Collection glyph and its name in separate little
  button-ish things. May visually look too close to labels, but that
  speaks to a wider pattern of Study tools kinda spilling over into each
  other out of a desire to accomodate the various ways users will want to
  study the LIT.” As built, a row's button reads “In Dinosaurs are great,”
  “In 2 collections,” or “Add to collection…” (E202, BVJ, 2026-11-20, one
  of D13 decision 25's three approved looks; `collectionsTag`). So this
  asks to change what BVJ chose. What it could draw on: collections have
  their own glyph (Lucide's “library,” `collection` in `icons.mjs`), and a
  bookmark's labels are already chips; one chip per collection, glyph and
  name, would sit beside them. **Going ahead** (BVJ, 2026-12-01, shown a
  mockup of a note, a bookmark, and two pinned footnotes on John 1: “LOL,
  yes”): one chip for each collection, its glyph and its name, in place of
  “In Advent small group” and “In 2 collections.” This replaces E202's
  words wherever they show (E202 lists the places). Drawn with E255, below.
  For #736 to build. Status: open.
- **E255, wish: one look for what is attached to a row, apart from what
  acts on it.** BDR, 2026-12-01, the wider pattern in E254's note: Study's
  tools “spilling over into each other.” A row in the Notebook tab can
  hold a bookmark's label chips, “Label…,” its collections or “Add to
  collection…,” Edit, and Delete or a Pin, in one line under the row's
  words, so what describes the row (its labels, its collections) and what
  acts on it (the commands) look much alike. The ask: one consistent look
  for what is attached, chips with a glyph each, and another for commands,
  across Notes, This verse, the Notebook's place, and a collection's rows.
  E252 is the same review from the other side: there tools hide, here they
  crowd. **Going ahead** (BVJ, 2026-12-01, shown three versions, Claude
  recommending the third and the same look in the other places: “yes, but
  is it possible to have two labels on the same bookmark? If so, that's
  great.” It is: the sample bookmark has two, and the format sets no
  limit). The third version, as drawn:
  - **Chips are what the record has**, all in one wrapping line under its
    words, labels first and then collections: a tag glyph (Lucide's “tag,”
    which the icon set doesn't have yet) and the label's name, or the
    “library” glyph and the collection's name. Glyph 14px, small-label
    text, the label chip's border and radius now.
  - **Words are what the reader can do**, on one line under the chips, all
    in Edit's look with no underline: “Edit,” “Label…” (bookmarks only),
    and “Add to collection…” (always those words, opening the same list as
    now, where an item also comes off a collection), then “Delete” or
    “Remove” in its red at the line's far end. The row's words take the
    full width. A pinned footnote keeps its thumbtack and caret where they
    are.
  - The same look in This verse, the Notebook's own page, and a
    collection's rows, and for sheets where E202's words show.
  - Not drawn: dark mode, other widths and text sizes, and those other
    places. #736 checks them, the commands' line wrapping where it must.
  - **Pressing a chip opens a small menu** (BVJ, 2026-12-01: “yes, small
    menu”). Claude first proposed that a collection's chip open the
    collection, and BVJ said: “the idea is good, but it will also
    unexpectedly navigate away from the Read page.” So a chip never goes
    anywhere by itself. A collection's menu: “Open Advent small group”
    (its name; the one choice that leaves the page) and “Take out of this
    collection.” A label's menu: “Show only Advent” (its name), which
    filters the list where it stands and stays on the page, and “Remove
    this label.” Where a list has no label filter, as in This verse,
    “Show only Advent” opens the Notebook tab (BVJ, 2026-12-02: “I suppose
    it should open Notebook tab to fulfill the request”), narrowed to that
    label by the tab's own Label ▾.
  For #736 to build. Status: open.
- **E256, question for BDR: should Home's three cards use color?** BVJ,
  2026-12-01: “For the home page cards, it feels strange to me to have it
  be the only place on the site that uses color as decoration without
  meaning in itself. That was a rule that came from your Fable's artifact
  and built into the site design that color is always used to mean
  something and never purely for decoration. What would it be like to have
  those cards match the cards elsewhere on the site?” What the record
  says: the rule is "every color has one job, and color comes off
  everything that has none" (`SITE-FEATHERBOA.md`, "Color"). Its table
  lets /apps' colors onto the front page's panels. The teal, clay, and
  plum there now are Claude's try from BDR's note (Q395), which BVJ hasn't
  judged. BDR has said “The color blocks look much better.” This is a
  question, so nothing is to be built from it yet.
  **BDR's answer** (2026-12-01, through BDR's Claude): three ways to go,
  word for word:
  - “Option 1: The website is 99% green and this 1% use case of the three
    colors of blocks. Currently built.”
  - “Option 2: We drop the three accents and go with only green as
    accent/brand color. Possibly a milder secondary version of green is
    allowed but still all green.”
  - “Option 3: We do a thoughtful audit on how to add a second, third, or
    even fourth accent color. It should follow best guidance for
    accessibility and usability, using color to enhance orientation,
    facilitate user intention, and provide assurance to users. For
    example, Study could have its own accent color, like a different book
    on the shelf.”
  BDR: “I am not married to any of these. I may lean a very gentle version
  of option 3 to explore. Probably don't need 4 colors in the color brand
  suite.” So BDR leans toward exploring one or two more accents, each with
  a job (telling a reader where they are, such as in Study, or helping
  them do what they came to do), not color as decoration. It echoes
  Design Directions' “Three rooms, one house” (`SITE-FEATHERBOA.md`,
  "Where it starts"), where Study is a room of its own. It would change
  the record's color table (`SITE-FEATHERBOA.md`, "Color"), so it waits
  for BVJ. **Going ahead, for the cards** (BVJ, 2026-12-01: “no color. They
  match the site's other cards.”): the teal, clay, and plum (Q395) come
  off, and Home's three cards look like the site's other cards. #736 is
  building it, and updates the color table's row.
  **BDR's third way, for Study alone: Sunshine, on a branch of its own,
  since scrapped** (the last lines here; BVJ, 2026-12-01, shown Study in Sunshine, plum, and blue, and every
  section in a color of its own: “Yes, study only. Study in Sunshine. I
  like the places where sunshine in your mockup replaces green in Study,
  but not where it replaces gray or black.” Then: “Let's do it in a branch
  off of featherboa but not merge it with 736 yet.”). Sunshine was BVJ's
  idea (“What about the yellow used for user notes?”): it already means
  the reader's own. So in Study, what says where the reader is takes
  Sunshine where it was green: the line under “Study” in the menu, the bar
  at the chosen place, the line under the chosen tab and under the number
  of panes, and the dot at the chapter in the Notebook's list. What can be
  pressed stays deep green, and the chosen place's gray fill stays. Dark
  mode uses its own Sunshine (`--color-own`). Learn and About stay green.
  **Then the tabs: yellow for what is yours, green for scripture** (BVJ,
  2026-12-01, on the black line under a tab in a pane away: “To go with the
  new approach, the black line under the scripture tab in the LIT pane
  should be green now, don't you think?” and “yellow on a note in the
  Notebook on the Read page, and green on scripture on the Study page.”). As
  Claude read that and built it (BVJ to judge),
  a tab's line says what the tab shows: Sunshine for the Notebook, a sheet,
  or a collection, and LIT Green for the LIT, Greek, Footnotes, This verse,
  and Search, in Study and in the Notebook beside a chapter. The line's
  thickness says which pane is being worked in, in place of green or black:
  4px there, 2px in the others. Sunshine is faint on the page by day
  (1.4:1), so the name stays bold and the color is never the only sign.
  **The number of panes is Sunshine** (BVJ asked whether its line is black
  in #736, then: “No, I see it. The Green was just hard to see for me. Go
  ahead with sunshine there.”). It was built on a branch of its own
  (2026-12-01), and never in #736. **Scrapped** (BVJ, 2026-12-02: “We're
  going to scrap the sunshine branch.”): the branch is deleted (its one
  commit was `d79961c6`), and Study keeps its lines as #736 draws them.
  Status: settled, for the cards by Q395 and for Study by this.

**BDR's note on Study's title row, 2026-12-02** (E257; from BDR's use of
Featherboa's preview, PR #736, carried here by BDR's Claude).

- **E257, rough: “Fold sidebar” crowds the line, and its icon reads as a
  book.** BDR, 2026-12-02, with a screenshot of the Claude desktop app's
  own sidebar button: “I suggest removing the glyph-plus-"Fold sidebar"
  from the navigation breadcrumb row. It's busy, dilutes purpose of
  content on that row, and the glyph looks more like a folding phone or
  book than a left-side-sidebar. Instead I suggest using something like
  what this Claude app uses (and has similar equivalents all over the
  place) of a horizontal rectangle with some line or sub-section that
  marks off a smaller portion of the left side of the rectangle, to show
  "collapse this sidebar." It could go up there (they're best up high)
  but I'm not sure about it sharing a line with the navigation
  breadcrumbs. Maybe down at the bottom of the sidebar? I dunno... it's
  gotta be visible when sidebar collapsed (or have a corresponding symbol
  for "return sidebar") whichever path we take.” As built (SD-05, HD-17;
  `title-row.js`): the title row starts with “Fold sidebar,” icon and
  word, its icon standing over the sidebar's icons (`desk-frame.css`),
  then “Study / Scripture,” then the pane count and Full screen. The row
  stays at the window's top, and the button stays pressed while the
  sidebar is folded to its strip of icons, its words unchanged (Q257,
  approved at Checkpoint B). The icon is the set's “layout,” drawn from
  Lucide's `columns-2`, a square split down the middle, which is why it
  reads as a book. What it touches:
  - **The icon.** Lucide's `panel-left` is the shape BDR describes: a
    frame with a narrow strip marked off at its left. `panel-left-close`
    and `panel-left-open` add an arrow for each way, if the two states
    should look different. All three are in the lucide-static version the
    set is built from. Lucide draws them square, not wide like the Claude
    app's; a wide one would be the set's only drawing not from Lucide.
    Adding one is a line in `scripts/build-icons.mjs` and
    `npm run build:icons`, as circle-help was (Q273).
  - **Dropping the words asks to change a rule.** An icon stands alone
    only if it is one of five everyone knows (search, close, back,
    forward, and more; `SITE-FEATHERBOA.md`, "Icons"), and every other
    icon keeps its word. The sidebar's icon alone would be a sixth, with
    “Fold sidebar” as its name for screen readers and as its tooltip.
  - **Where it goes**, visible both ways, as BDR asks. (a) Where it is,
    the icon alone: it stands over the sidebar's column, so it reads as
    the sidebar's corner more than as part of the line, and it stays high
    and in view. (b) The sidebar's own top, above its places; folded, the
    strip's first icon. Off the line, but a row taller. (c) The sidebar's
    foot, beside New… and Help, as BDR wonders; folded, the strip's last
    icon. Off the line, but low, where BDR says controls are less at
    home.
  BDR's Claude would pick (a) with `panel-left`: it answers both of BDR's
  points (the words go, and the icon says “sidebar”) and moves nothing
  else. Whether an icon alone may share the line is BDR's open question.
  Q448 is about the same button: answered by BVJ on 2026-12-02 and built
  (`0766974b`), so the sidebar starts folded where the panes would be
  narrow. **BVJ's answer** (2026-12-02, shown pictures of the choices drawn
  on #736's preview: (a); the new icon with its words, in the line and at
  the sidebar's top and foot; and the top with the icon alone, at its left
  (“C1”) and its right (“C2”)): “C2, but black when sidebar is open, green
  when it's folded. Yes, include the text on hover and screenreader.” So:
  - **The button leaves the title row** for a row of its own at the
    sidebar's top, above the places, an icon alone. Open, it is at the
    sidebar's right edge; folded, it is the strip's first icon, centered
    over the others as C2 drew it.
  - **Its icon says what a press does**: `panel-left-close`, its arrow
    pointing left, while the sidebar is open, and `panel-left-open`, its
    arrow pointing right, while it is folded (BVJ, later the same day:
    “What about using Lucide panel-left-open and panel-left-close,
    respectively?”; then, shown pictures with and without the arrows and
    this order in words: “Yes, use arrows”). C2 was drawn with the plain
    `panel-left`.
  - **Black while the sidebar is open**, the color of the places' icons,
    **and green while it is folded**, the plain command's green.
  - **Its words show on hover and are its name for screen readers**: “Fold
    sidebar” while open and “Open sidebar” while folded, as the question
    BVJ answered put it. This changes Q257's words, which stayed the same.
    (Claude's note: a name that changes takes the place of `aria-pressed`,
    since the two together say it twice.)
  - **The sidebar's icon is the sixth that may stand alone**
    (`SITE-FEATHERBOA.md`, "Icons"; `STANDALONE` and its tests), as the
    question put it, in both its drawings.
  - It also changes what says where the button is: SD-05 and HD-17, the
    tour's step (`desk-first-use.mjs`), the help page
    (`study/help.astro`), and where focus goes from what folding hides
    (`desk-page.js`).
  Status: decided; to be built in #736.

**BDR's notes on Home and /apps, 2026-12-03** (E258 to E262; from BDR's use
of Featherboa's preview, PR #736, carried here by BDR's Claude). BDR's notes
on Home, word for word:

> * I suggest moving the "Read John 1" set of buttons and info from being right-aligned across from the "of the Christian Scriptures" and instead have it sit centered beneath that "A Bible that's for everyone" row, but above the John 1 sample. That Read button really should be larger. It's our singular CTA.
> * I suggest moving the "Hi I'm Brandon" bit to beneath the faith-salvation-righteousness trio. The order of all these parts feels disjointed and I'm hoping that will help. The change into first person with that section pairs well with the following first-person-user-questions after that.
> * Honestly I'd suggest the title be broken with carriage returns and have the font be closer to full width. "Introducing the [break] Liberation [break] & Inclusion [Break] Translation"... maybe the "Liberation & Inclusion Translation" lines should be 2/3 or 3/4 width desktop & tablet, and full width on phones.

And BDR's answers to four of #736's questions about /apps (2026-12-03, on
BDR's questions page), for the queue to record: **Q275**, the title at
Title: as built. **Q277**, the store buttons: as built, with a note (E261).
**Q280**, the devices without shadows: as built. **Q281**, the comparison's
two columns: not answered yet. BDR's note on Q277 holds a second note, on
the callouts' titles (E262).

"As built" below is what BDR's Claude read in the branch at `b83cac2c`
(`src/pages/index.astro`, `src/styles/pages/home.css`, `src/styles/kit.css`,
`src/pages/apps.astro`, `src/components/apps/ReaderCallouts.astro`) and
measured on the preview at 1440px, not run. **None of the five is in the
category BVJ tentatively approves** (a change to a section C or D entry;
the rule is under "BDR's notes on Home, 2026-12-01," above): E258 and E260
change BVJ's own answers (Q162 and Q451), E262 changes Q276, which BVJ
answered at Checkpoint B, and E259 and E261 change the record ("The front
page" and the kit). Each waits for BVJ. **BVJ, 2026-12-03**: the /apps two
built (E261, E262), and the three on Home (E258 to E260) wait for BVJ and
BDR to talk them over together.

- **E258, rough: the way in stands at the right, and “Read John 1” is
  small.** BDR, 2026-12-03, the first note above. As built (Q162, BVJ's
  pick of 2026-12-01; `.home-first__way`'s grid): from 900px, “Read John
  1,” “Choose a passage ▾,” and a returning reader's Continue stand at the
  right, level with “of the Christian Scriptures,” and the “Latest change”
  line under them is level with “A Bible that's *for* everyone”; narrower,
  they follow the name at the left. “Read John 1” is the page's one filled
  button, at the kit's one size: 36px tall, its words at the label size,
  14.5px (`kit.css`, `--target`). BDR asks for the buttons and the “Latest
  change” line to sit centered under “A Bible that's *for* everyone,” above
  John 1, and for “Read John 1” to be larger, as the page's one call to
  action. What it touches:
  - **The kit has one size of button.** A larger “Read John 1” would be its
    first second size, or Home's own. E261 asks the same of /apps' store
    buttons, so the two may want one answer.
  - **Everything else on the first screen starts at the left edge**: the
    claim, the name, and John 1. The group would be its one centered part.
  - BDR names only “Read John 1” as larger; whether “Choose a passage” and
    Continue grow with it is open.
  - E260 makes the name taller, which moves this group lower (below).
  For BVJ. Status: open.
- **E259, rough: the letter after the three pairs.** BDR, 2026-12-03, the
  second note. As built ("The front page," "Top to bottom," decided
  2026-11-27): the first screen, then the letter (“Hi there. I'm
  Brandon.”), the three pairs, the three cards, and the questions (“I've
  got more questions…”). BDR asks for the pairs before the letter (the first screen,
  the pairs, the letter, the cards, and the questions), so that the
  letter's first person leads into the cards' and the questions' own. What
  it touches:
  - **The letter's last line leads into the pairs now.** It ends “One Greek
    word at a time,” which the record has introduce them. After them, the
    line closes the letter on what the reader has just seen.
  - **The pairs would follow John 1 and its note on “Conversation,”** a
    word the LIT translates anew, so the page goes from one such word to
    three before the letter.
  For BVJ. Status: open.
- **E260, rough: the name on four lines, nearer the full width.** BDR,
  2026-12-03, the third note. As built (Q451, BVJ's of 2026-12-02: “Keep
  it”): “Introducing the,” then, in a window wider than 600px, “Liberation
  & Inclusion” at the column's full width (125px at 1440) with
  “Translation” under it, and at 600 and narrower three lines,
  “Liberation,” “& Inclusion,” and “Translation” (53px at 390, 74 at
  most); then “of the Christian Scriptures.” BDR asks for the phone's break
  at every width (“Introducing the / Liberation / & Inclusion /
  Translation”), the three large lines two-thirds to three-quarters of the
  width on a computer and a tablet, and the full width on a phone. What it
  touches:
  - **Sizes.** The longest of the three, “& Inclusion,” is about 5.6 of its
    em (measured on the preview: 698px at 125). At 1440, two-thirds to
    three-quarters of the 1,358px column is roughly 160 to 180px, from 125;
    on a phone at 390, the full width is about 60px, from 53.
  - **The first screen.** Three lines that size are roughly 250 to 320px
    taller than today's two. At 1440 by 900 the first screen now ends at
    the “Latest change” line (Q451); with the buttons under “A Bible that's
    *for* everyone” (E258), it would end inside the name, and “Read John 1”
    would fall below it. Smaller gaps over and under the name (96px each,
    Q451) or a smaller claim would win some of that back. E258 and E260
    pull against each other here, so they may want to be drawn together.
  - **The name's own rules**: it doesn't grow with the reader's text size,
    so that its first line keeps its words, and OpenDyslexic, whose letters
    are wider, has rules of its own. Both would be redone at the new sizes.
  For BVJ. Status: open.
- **E261, rough: /apps' store buttons are too small.** BDR, 2026-12-03,
  answering Q277: “One tinted, one filled is fine, but the buttons are too
  small.” As built: the hero's and the closing section's store buttons are
  the kit's (`apps.astro` hands `kit-btn kit-btn--filled` and `kit-btn
  kit-btn--tinted` to the mirror's hooks), 36px tall with their words at
  the label size, as every button on the site is. It touches the kit's one
  size, as E258's “Read John 1” does. **BVJ, 2026-12-03: “Go ahead with
  the /apps changes.”** Built: the kit's large button,
  `.kit-btn--large` (`kit.css`; `--target-large`, 48px at any pointer,
  in `tokens.css`), its words at the Text size (18px) in the label's
  face, 24px at each side, its looks its level's; `apps.astro` passes it
  with both store buttons, in the hero and the closing section. In
  OpenDyslexic at 320 the words wrap as before, nothing wider than the
  page. The Studio's board draws its stand-ins at the same size. Home's
  “Read John 1” (E258) can take the same class if BVJ chooses it there.
  Status: done.
- **E262, rough: /apps' callout titles should be larger.** BDR,
  2026-12-03, in the same note: “Also note on that page that the feature
  titles ("Read with the church all year" etc) uses that great font but
  should be larger.” As built (Q276, AP-10; BVJ at Checkpoint B: “yes”):
  the callouts' three titles (“Read with the church all year” among them)
  and the carousel's (“Mark sacred time”) are cards' titles, Fraunces at
  the Subhead size, 21px, down from the old page's 30
  (`--apps-type-card`, `ReaderCallouts.astro`). It reopens Q276, whose
  other choice was Heading (28px), the sections' size; BDR names no size.
  The comparison's reference shares the size too, so it moves with them
  unless they are split. **BVJ, 2026-12-03: “Go ahead with the /apps
  changes.”** Built, split: litbible's answer to `--apps-type-card` is
  Heading (28px), so the callouts' three titles and the carousel's, the
  page's h2s, stand at the sections' size; the comparison's reference
  (“John 1:1–5”), the page's one h3, under its section's 28px title,
  keeps Subhead (21px) by a second answer on `.apps .examples` in
  `apps-site.css`. No hook changed, so the LSC site's bridge needs
  nothing. Status: done.

**BDR's note on Home's cards and questions, 2026-12-04** (E263; from
BDR's look at Featherboa's preview, PR #736, carried here by BDR's
Claude). BDR asked why Home's cards are boxes with buttons while its
questions are set apart by a line and end in links:

> I'm curious for the rationale behind the top three questions being in boxes but the rest being formatted differently. Top questions are in boxes and the answer/action is a button. Below they're gently separated and the answer/action is a raw link. The top looks better IMHO
>
> Earlier we have "Read John 1" in full tint button, but here it's the softer tint. Why do these buttons get softer tints? And what if they were the same size as the one above? I'm not sure they should be strong or soft tint but I'm looking for the underlying pattern, assuming this isn't an accumulated design lapse.

BDR's Claude answered from the record. The buttons follow "Emphasis: four
levels" (one filled button for the main action, tinted for the usual next
step), and the larger size is a page's way in ("Targets and figures"), so
the cards' tinted buttons at the kit's size are by rule. The record gives
no reason for cards beside a list beyond where each came from: "the
questions as a list" was common to all three of "Three front doors"'
directions, and the cards were colored panels until Q395 (BVJ,
2026-12-01) drew them as the site's other cards, after which a box and a
rule are all that tell the two apart. BDR, having read that, asked for
this note, and:

> I'm open to being less dogmatic about the buttons-vs-arrows, and prefer buttons in these. After all, the distinction between "do" and "go" is pretty thin here. They all go, and in a sense, therefore, "do." Not to get to meta about it.

**It is not in the category BVJ tentatively approves** (a change to a
section C or D entry; the rule is under "BDR's notes on Home,
2026-12-01," above): it changes "The front page" ("The questions as a
list") and the rule BVJ took on Q396, so it waits for BVJ.

- **E263, rough: Home's four questions as cards, with buttons.** BDR,
  2026-12-04. As built (“The front page”; `index.astro`, `home.css`):
  the cards (the apps, Study where it runs, and the podcast) are a
  hairline box on the page's color, each with a tinted kit button (“Get
  the app,” “Study John 1,” “Listen now”; Study's “Take the tour” is
  plain), three across from 820px. Under “I've got more questions…” the
  four questions are a list, each under a full-width rule, two across
  from 820px, each ending in a plain kit link with an arrow (“Read the
  Commitments →”; Q396). BDR asks for the questions to be drawn as the
  cards are, and for their links to be buttons, in preference to the
  arrow rule here: from Home every one of the seven goes to another page,
  so the line between a button's “do” and an arrow's “go” is thin. What
  it touches:
  - **Q396's rule** (“A link that stands alone,” BVJ, 2026-12-01: a link
    that stands alone ends in an arrow). BDR is open to it bending where
    a link is a card's way onward. It could still hold elsewhere, as for
    “Read the glossary →” under the pairs, which BDR doesn't name.
  - **The ladder.** As tinted buttons the four join the cards' at the
    second level, and “Read John 1” stays the page's one filled button.
    They would be the kit's size, not the larger one, which is the first
    screen's.
  - **The page's run of boxes**: two cards, or three where Study runs,
    then four more, two across as the questions are now. The full-width
    rules the questions stand under are the page's firmer break below the
    pairs (Q473 says so), and the section reads lighter than the cards
    today; drawn as cards, the two read as one system instead.
  - **The record's line on the larger button** (“Targets and figures”:
    “It is /apps' store buttons' alone so far”) is out of date since Q460
    gave it to Home's way in. A fix to the record, whatever is decided
    here.
  For BVJ. Status: open.
  **BVJ, 2026-12-04, decided:** “Let's go with cards,” then, after a mock
  of the questions as cards with arrow links and with buttons: “the latter
  four questions are actions for all but one. Maybe we just redo that
  card.” So the four questions are drawn as Home's cards are, each ending
  in a tinted kit button (not the larger one), and Q396's arrow rule holds
  everywhere else. The one that wasn't an action, “Who are you, to
  translate the Bible?!” with “I'm just a person,” is rewritten in BVJ's
  words:
  - Question: “Who created the LIT and why?” (BVJ kept “and why”: the
    answer opens the why, so without it the answer doesn't answer.)
  - Answer: “Like most adventures, mine started with things going wrong.”
  - Button: “Read my story” (to `/about`, as before).
  In the mock, the questions' titles were set at the cards' title size,
  so all of them match. The larger button: “The larger button belongs to
  /apps or home” (BVJ), fixed in “Targets and figures.” Status: decided,
  to build.
  **Built** (c05d80c1): each question is an `<li class="home-card">` with
  the cards' title (`home-card__title`, Subhead) and a `kit-btn
  kit-btn--tinted` at its foot, the list's gap the cards' (`--space-5`), two
  across from 820px; the list's rules and its full-width lines are gone.
  The second question carries BVJ's words, still to `/about`. “Read the
  glossary →” keeps Q396's arrow. `test/home-front.test.js` holds the
  cards, the buttons, and the words. Status: done.

**BVJ, 2026-12-07** (E264 to E267; asked in a Claude session, for
Featherboa)

- **E264, wish: a + after a pane's last tab, and a New tab in place of an
  empty pane.** BVJ, 2026-12-07: “Let's add a + next to the last tab in a
  pane that opens a new tab,” then “instead of an empty pane, adding a pane
  or tab should open a "New tab" that has the options for what content to
  give it.” Built on `claude/pane-plus-and-bookmarks`: a New tab is a tab
  of its own kind (`NEW_KIND`, `desk-study.mjs`) whose body is the place's
  list, grouped as “Open in this pane ▸” is, under “Choose what this tab
  shows.” (`mountNew`, `drawOffer`); a choice there takes its place
  (`giveWay`), as does whatever opens or moves into a pane whose open tab
  is one. No pane is empty: a pane left with no tabs, a new one from
  “Panes” or “New pane at the right” included, holds one (`fillEmpty`),
  and one alone in its pane has no ×, Delete, or Close (`canClose`). The +
  (`desk-tabrow__new`, Lucide's plus, named “New tab”) sits after the last
  tab or “N more,” and hides while a New tab is open; a pane holds one at
  most, so the + brings one behind another tab forward (`openNewTab`).
  Panes drawn as one leave theirs out where there are other tabs (`joinNew`,
  `rowOf`, `openIn`). The + is the one more icon that may stand alone
  (SITE-FEATHERBOA.md, “Icons”); “This pane is empty.” is gone (ST-08), and
  the help page says it. Status: done, for BVJ to look at.
- **E265, rough: the verse menu's Bookmark choices with more than one
  bookmark.** BVJ, 2026-12-07: “The verse menu when there are more than one
  bookmark needs work.” As it was: a line for each bookmark, every button
  naming the kind in full (“Remove bookmark that stays put,” “Edit bookmark
  that moves…”), four long lines with nothing tying one to its mark in the
  margin; and on a verse with one, “Add bookmark” said nothing of which kind
  it adds. Built (Claude's design, BVJ's two rules kept: Edit right beside
  Remove, 2026-11-04; “Add bookmark” for the kind a verse lacks, CT-08 and
  Q150): one line a kind, what stays put first, then what moves, each led
  by the kind's mark in its color and the word its Notebook row says
  (“Stays put,” “Moves,” and for the one this tab follows “Following” or
  “Paused”); the buttons' words short (Remove, Edit…, Start following;
  Add bookmark; Leave it here, Edit…), their names full for a screen
  reader (“Remove bookmark that moves,” “Add bookmark that stays put”); a
  kind the verse lacks in the third ink with an outlined mark, so it never
  reads as one that is there; and the resting one's sentence, “It’s resting
  here while it follows you.” (or “waits for you”), no longer names a label,
  which left the format on 2026-12-01. `test/desk-verse-actions-dom.test.js`
  holds the lines. Which kind comes first and the words at the head of each
  line are Claude's calls. Status: done, for BVJ to look at.
- **E266, bug: the + did nothing, or brought the Notebook forward.** BVJ,
  2026-12-07, after E264 merged: “It's treating a notebook tab for an empty
  notebook as if it were a New tab,” then “When the notebook tab was at the
  front, nothing happened when I clicked the +. When a different tab was at
  the front, it brought the notebook tab to the front.” The + made its New
  tab and opened it, but the drawing dropped it: `drawnPanes` ran its last
  pane through `joinNew` (E264's rule for panes joined into one), which
  leaves out a New tab beside other tabs, even where the last pane is drawn
  alone, and then opened that row's first tab, the Notebook. The notebook
  being empty had nothing to do with it. Fixed: a row drawn for several
  panes leaves out only a pane that only waits, its New tab all it holds
  (`waits`, `rowOf`, `openIn`), never a New tab the + put beside other
  tabs; `joinNew` is now for panes really joined (a lower count, a saved
  place with too many). The + takes the drawn row's panes and puts its New
  tab at the row's end, in the last pane that shows anything, or brings the
  row's one forward (`openNewTab`). `test/desk-study-drawing.test.js` holds
  it. Status: fixed.
- **E267, rough: a moving bookmark could catch up sooner.** BVJ,
  2026-12-07: “Maybe the bookmark following delay could be a little
  shorter.” E45's two waits still stacked behind the page's own half
  second (a scroll reports where the reader is 500 ms after it stops):
  the follower wrote at most every 2 seconds (`MOVE_EVERY_MS`) and the
  mark redrew 2.5 seconds after the last write (`MOVE_SETTLE_MS`), so it
  jumped about 3 seconds after the reader stopped, and 5 at most. Now 1
  and 1.5: about 2 seconds, and 3 at most. The settle stays longer than
  the gap, so steady scrolling still never steps the mark along, and
  `test/desk-bookmarks.test.js` now holds that. **For BDR:** a follow
  can write a move every second instead of every 2; the sync pass still
  waits for 2 seconds of quiet (10 at most), so passes don't double;
  STUDY-DESK-FORMAT.md states the new rate. Status: fixed.
- **E268, rough: This verse's Collections line was smaller than its
  button.** BVJ, 2026-12-07, of “In Testing.” over “Add to collection…”:
  “The proportions seem wrong. Either they should be the same size, or if
  they stay different, the add link would be the smaller one.” The line
  had borrowed the small lead line of “Notes that cite this verse”
  (Small label, 12.5px) under a button at the Label size (14.5px). Now it
  is drawn as the Notebook section's “Nothing kept on this verse.” is
  (Margin, 16px, the third ink, the same space around it), so each
  section says what it holds at one size, over a smaller button (Note,
  Add to collection…), as BVJ's rule has it. The collection's name stays
  the green link. Status: fixed.
- **E269, rough: the Read page's This verse and Footnotes didn't follow the
  reading, and Study's lock had gone into More.** BVJ, 2026-12-07: “If the
  footnotes and this verse tabs don't follow automatically on Read (is that
  on purpose? I can't remember), then there should be a button to have it
  jump to the verse at the current location. Another alternative, or
  something to combine, would be to add the lock/unlock button that was on
  the panes in Study Desk on main.” As it was: This verse moved only when
  the chapter in view changed (to that chapter's verse at the line), not
  verse by verse as Q148's words have it; Footnotes followed the chapter
  in view but marked nothing; Study's lock had become More's “Follow
  reading” switch (Q197). BVJ's answer, the same day: “This verse should
  follow by default but be able to be controlled by the user. Footnotes
  should not. They should be independent and move when a footnote marker
  is selected if that tab is open or open and move when the ‘In the
  footnotes’ link is pressed. Also, change that link to ‘See in
  footnotes’. The location you proposed for the lock button sounds good.
  … If we're bringing that back, then it can be on the footnotes tab in
  Read, but off by default. … have it do that [jump to the reading] but
  only when the user scrolls after unlocking it. not immediately,” and
  “Use Lucide ‘lock’ and ‘lock-open’.” Built:
  - **One lock, `follow-lock.js`**: Lucide's `lock-open` while the tab
    follows and `lock` while it stays (`follow` and `follow-off` in
    `icons.mjs`), the kit's toggle in a field as “Lead” is (green on, gray
    off, no fill), named “Follow reading,” its tooltip what a press does.
    It keeps its word, “Follow” (CT-19: a lock isn't among the icons that
    stand alone), and gives it up where its line is narrow.
  - **The Read page**: the lock ends This verse's top line and the Footnotes
    heading's line. This verse's is open to begin with and follows the verse
    at the reading line in whichever chapter holds it (`lit:last-read`, half
    a second after a scroll settles); a pick still closes it (N10: the verse
    menu, Show in Notebook, “N more notes,” its arrows, This chapter).
    Footnotes' is closed to begin with: the tab opens at the chapter in view
    and then stays, even as other chapters come into view. A footnote letter
    pressed while Footnotes is the tab showing moves it to that note, marked,
    with focus left on the footnote (`lit:footnote-open`, sent by
    `margin-footnote.js`; this reverses BS-16's “the list doesn't scroll or
    change”); “See in footnotes” opens the tab at the note with focus there,
    as before. Opening either lock moves nothing until the reader next
    scrolls. Neither lock is remembered: each page opens with This verse's
    open and Footnotes' closed.
  - **Study**: the lock is inside the end of each following tab's passage
    field (This verse, Footnotes, Greek), where “Lead” sits on a LIT tab, and
    More's “Follow reading” stays as the same state. Opened, a tab waits
    (`waking`, `desk-page.js`) and follows from the next time the passage it
    would follow moves, unless it already shows it; a reload while it waits
    finds it closed, since nothing is kept until it moves. While no LIT tab
    leads, the lock is unavailable (“Turn on Lead first”). The Notebook tab
    has no passage field, so More's switch stays its only way. Study's
    Footnotes tab still follows to begin with.
  - **The link** under a footnote is “See in footnotes” (with the kit's
    arrow), on the Read page and in Study's LIT tab.
  - **The notebook tour** opens a verse menu, which closes This verse's
    lock, so its ending puts both locks back as it found them (`panel.js`'s
    snapshot and restore).
  The help page and the Study tour's “Reading in sync” say it.
  `test/desk-verse-read-on.test.js` (the Read page's two tabs),
  `test/desk-study-page-dom.test.js` (Study's lock and its wait), and
  `test/margin-footnote.test.js` (`lit:footnote-open`) hold it. Claude's
  calls, for BVJ to look at: a pick still closes This verse's lock; the
  word beside the lock; Footnotes held keeps its chapter too; the locks
  not remembered; Study's lock waiting where the Read page's does.
  Status: done, for BVJ to look at.
- **E270, bug: no Print… in a chapter the page had read on into.** BVJ,
  2026-12-07, from the tester checklist's Share item: “I don't see the
  print option that is listed here.” Share's Print… (E40, Q149) was offered
  only in the chapter the page opened on: scroll on into the next and
  Share held Share image… alone, though the address, the title and the
  place line all follow the reader there, so nothing said why. Featherboa's
  Phase 5 had kept it to the page's own chapter when reading on came (the
  print code found only that chapter), a limit written into the desk
  CLAUDE.md, never BVJ's. Fixed: Print… is in every chapter the page holds
  that has text, in the verse menu and the selection panel. The print finds
  that chapter (`surface(where)`, `readOnTextBox`), names it on `<html>`
  (`data-desk-print-chapter`, “john-4”), and read-on.js prints that chapter
  alone with its own running head and address, as a plain print of the
  chapter in view already did (WB-37). “With my notes” prints the reader's
  notes on those verses beside them, as on the page's own chapter.
  `test/desk-print-part-read-on.test.js` and
  `test/featherboa-continuous.test.js` hold it. Printed to PDF in headless
  Chrome from the branch's build: John 4:3 plainly and John 4:3–5 with room
  to write, read on into from John 3, each with John 4's running head and
  address and only its cited footnote, and John 3:16 as before; “with my
  notes” only in the tests. Status: fixed, for BVJ to look at.
- **E271, bug: on the Read page, a click almost anywhere in the Notebook
  pressed E269's lock.** BVJ, 2026-12-07, after E269 merged: “Clicking on
  most places on the Notebook pane on Read just activates/deactivates the
  lock, instead of interacting with whatever else is there. It should only
  respond directly on the lock/follow button.” The kit's toggle in a field
  reaches the target's size through an absolute `::after`, measured from
  the toggle, but the kit never made the toggle a containing block: Lead
  and Study's lock are placed `absolute` in their fields, which did it for
  them, and the Read page's lock, laid in a line, wasn't. Its reach
  stretched over the nearest positioned box, the whole tab, and took every
  click there (540 of 540 points sampled over the Footnotes tab). E269's
  check in the Browser pane pressed things by script, which skips hit
  testing, so it never showed. Now `kit.css` makes every toggle in a field
  `position: relative` without weight (`:where`), so one placed `absolute`
  stays so: the Read page's lock takes only its own box and reach (8 points
  of 540 on This verse, 4 on Footnotes), and Study's lock sits in its field
  as before. `test/featherboa-kit.test.js` holds the rule. Status: fixed.
- **E272, rough: the Read page's Notebook pane jumped as the header came
  back.** BVJ, 2026-12-07: “I noticed how much the notebook pane on Read
  jumps around when the header returns. I still want the returning header,
  so maybe that's just the cost of it?” The whole pane rode with the place
  line, so its list moved down by the header's height each time the header
  came back, and its foot went below the window (at 1440 by 900 on John 3's
  Footnotes, a note's top went from 391 to 471). Three ways were drawn side
  by side (as built; the title row and tabs riding with the line over a list
  that holds still; the pane held below the header's place, which left an
  empty band above it while reading), and BVJ chose: “Build Option 1.”
  Built:
  - **The pane holds its place**: pinned where the line sits while the
    header is away, the header and the line covering its top while the
    header shows, its foot always the window's (`desk.css`; it starts the
    header's height above its rail, so it is pinned from the page's top).
    At the footer it goes up with the page, as before.
  - **The title row, “Start here,” the tabs, and the title's menu are one
    block** (`.desk-panel__top`, `panel.js`), which comes down with the line
    by the header's height, at its speeds, over the top of the list.
  - **The list holds still** (`pane-still.js`): each list has the header's
    height of room at its top, and the showing list scrolls by as much as
    that room grows or shrinks, in the same frame (the same note stays at
    391); one shown again from another tab catches up. A list scrolled less
    far than the room shrinks goes up with the row, its first line staying
    under it, and one with nothing to scroll comes down with the row.
  - **A row scrolled to a list's top stops below the block** (`listTop`,
    `dom.js`): Footnotes following the verse, the Notebook following a row,
    a row brought into view, and a keyboard's focus (the list's scroll
    padding).
  - **`pane-rise.js` is gone** (SD-70, BVJ's yes of 2026-12-01): with the
    foot always in the window, nothing needs raising.
  Checked in headless Chrome at 1440 by 900 on John 3 and John 21 (the
  page's top, mid-page, a list at its top, the tabs, the title's menu,
  focus, the footer, and floating at 1000);
  `test/desk-pane-still.test.js` and `test/desk-margin.test.js` hold it.
  Claude's calls, for BVJ to look at: a list at its very top when the
  header comes back keeps its words where they were, so its first lines go
  under the title row until it is scrolled up (as the drawing showed); the
  top of the list's scroll bar goes under the row too. Status: done, for
  BVJ to look at.
- **E273, bug: on the Read page, the Footnotes tab's lock never showed its
  word.** BVJ, 2026-12-07, of the lock alone beside “Footnotes on John 1”:
  “The logic holds, but the implementation doesn't. Look how much room
  there is even with the four word heading; plenty.” E269's lock keeps
  its word, “Follow” (CT-19), and gives it up where its line can't hold it,
  which `fit` (`follow-lock.js`) judged by whether the line was taller with
  the word. But hiding the word also takes away the lock's padding, which
  the word brings back, and beside the Footnotes heading, small and shorter
  than the lock, that padding alone set the line's height: the line was
  always taller with the word (at 1440 by 900 on John 1, 21.9px against
  19.7), so the word always went. This verse's line holds its 32px arrows,
  so its height never changed and its word stayed. Now `fit` measures what
  else the line holds, with the word and without: the word goes only where
  it wraps one of them onto a second row or pushes the line past its end.
  Checked in the Browser pane on the branch's build: “Follow” beside
  “Footnotes on John 1” on the 329px line, gone with the line at 190px (the
  heading kept to one row) and back when it widens, and This verse's as
  before. `test/desk-follow-lock-fit.test.js` holds it. Status: fixed.
- **E274, decision: the Notebook's rows keep the arrow pointer.** BVJ,
  2026-12-07, asking whether the pointer should stay an arrow over the
  Notebook's list items or turn to a hand as over a button. The rows are
  the kit's list row, which shows a hand, but the Notebook place's rows
  were built with `cursor: default` (`.desk-nb__row`, `desk-panes.css`)
  and nothing recorded why. A press there chooses the row rather than
  going anywhere, as in a list of files or messages, where the pointer
  stays an arrow; a link or a button inside a row keeps its hand. BVJ:
  “Keep the arrow.” Nothing changed but the comment on the rule and a
  line in `SITE-FEATHERBOA.md`, “Select, then act.” Status: decided, as
  built.
- **E275, the Delete key deletes what is chosen, and Delete… asks just above
  the row.** BVJ, 2026-12-07, asking whether the keyboard's Delete key should
  delete a selected item, since “right now it seems to bring focus to it”:
  nothing heard the key, and what showed was the focus ring appearing on a
  row that already had focus. Claude proposed the key do just what Delete…
  does (ask first, Cancel first, then one undoable change), Backspace too,
  since a Mac keyboard calls it “delete,” and in the lists of sheets and
  collections as well. BVJ: “Yes, add it,” and reported a bug: the question
  “appears at the top of the notebook pane, but it doesn't move focus onto
  it, so if the notebook is scrolled down, it appears off screen. It could
  be made to scroll back into view, or it could just appear directly above
  the item being deleted. I lean toward the latter.” (Focus did go to
  Cancel, but the browser scrolled only far enough to show that button,
  never the question over it.) Built:
  - **The question stands just above the first row chosen**, in the
    Notebook and in both lists (`placeAsk`, `ask-in-place.js`; `askDelete`'s
    `list` and `home` in `choose-rows.js`), and back in its old place only
    where no chosen row is drawn. `openAskInPlace` brings the whole question
    into view, then focuses Cancel without a second scroll. The Notebook
    keeps it over its row, focus with it, when the list is drawn again
    while it asks.
  - **The Delete key and Backspace ask Delete…** of what is chosen
    (`isDeleteKey`, `desk-choose.mjs`: alone or with ⌘, never with Ctrl,
    Alt, or Shift, nor while composing). With nothing chosen, the row with
    focus is chosen first, without moving the LIT tab beside or opening the
    row; a command that can't act says its reason, as a press does
    (`choiceBar`'s `run`). Cancel and Escape give focus back to the row the
    key was pressed on. The tabs beside a sheet, which only offer parts,
    take no Delete key.
  The question is a group inside the listbox, between two options: ARIA
  allows a group there, and the rows' keys ignore it. Tests:
  `test/desk-notebook-list-dom.test.js`, `test/desk-lists-choose-dom.test.js`,
  `test/desk-choose.test.js`. Status: fixed.
- **E276, bug: the slash in the line under the header stood farther from a
  menu than from a word.** BVJ, 2026-12-07: “The spacing in the title row is
  not consistent. I haven't checked it across the whole site, but on Study,
  Sheets and Collections have more space before that word than Scripture
  and Notebook.” The trail's gap was the only space around a slash, so a
  part drawn as a button (Study's “Sheets ▾” and “Collections ▾”, a page's
  “Learn ▾” or “About ▾” list, the glossary's “Glossary ▾”, About's “The
  LIT ▾”) added its own padding and edge to it. Measured from ink to slash
  at 1400px: Study's words 8 and its menus 17; elsewhere 4 beside a word and
  13 beside a list. Now the slash carries the space
  (`.place-line__sep`, `header.css`): a step at each side, and none at the
  side of a button, whose padding and edge are that step, so every slash on
  the site stands 8px from a word and 9 from a button's word (its 1px edge).
  The rule looks past a list's own script and the comma a screen reader
  hears, which stand between a place's list and its slash.
  The trails' gaps went (`header.css`'s place list and reading line,
  `contents-line.css`), keeping a wrapped trail's row gap. A side effect: a
  word beside a slash on the site's lines is 8px away, where it was 4.
  Measured again on the branch's build at every line's page. Status: fixed.
- **E277, wording: Study's empty state says “Your Notebook is empty.”** BVJ,
  2026-12-07: “‘Your notebook is empty, and it is yours’ is weird. Remove
  the ‘and it is yours.’” The words were the AC-01 drawing's
  (`SITE-FEATHERBOA.md`, “The three screens”); `desk-first-use.mjs`'s title,
  its two tests, and the record follow. Status: fixed.
- **E278, wording: a tab's More says “Left pane,” “Middle pane,” and “Right
  pane.”** BVJ, 2026-12-07: “In the pane menu, where it says Move this tab
  to ‘Left’ ‘Right’, etc. it's ambiguous. I assumed it meant tabs, but it
  means panes. Have it say ‘Left pane’ ‘Right pane’, etc.” The lines are
  built in `desk-page.js` (`moves`); `study-tabs.js` names each for a
  screen reader from its words, so “Move this tab to the right pane” is
  unchanged. “New pane at the right” already said so. Checked in the
  Browser pane on the branch's build. Tests: `desk-study-tabs-dom`,
  `desk-menu-fit-dom`. Status: fixed.
- **E279, preference: Study's notices are drawn in ink and rise into
  place.** BVJ, 2026-12-07: “In general the notification bars (undo, etc.)
  are not super eye-catching. I know they're supposed to be unobtrusive, but
  maybe they're too unobtrusive.” Claude mocked today's bar beside two on a
  chapter in both themes (A, an ink bar that rises; B, the same at the
  reading size with an icon before the words); BVJ: “Build A.” The undo bar
  (`.desk-undo__bar`, `desk.css`), which carries every notice Study gives
  through it (Undo, a bookmark paused, the sync's),
  was the float's paper with a hairline, which by night was nearly the page.
  Now the page's colors turn over, as the tooltip's do (`.lit-tip`): ink with
  the paper's words by day, and by night the night's words as ground with the
  night page's color as words. Its pressed words take the other theme's
  press green, the one that reads on that ground (#4DD383 on ink, deep green
  on the night's light bar), and its focus ring the same. The kit's colors
  resolve on `:root`, so the bar restates them from its own, as present mode
  does (`src/styles/CLAUDE.md`, “The kit”), with the night's strengths of
  light words by day and the day's by night. It rises 8px into place at the
  Settled speed and goes in two thirds of it (`@starting-style` and
  `allow-discrete`); a notice that takes another's place moves nothing. In
  forced colors its edge is `CanvasText`. Checked on the branch's build by
  day and by night (the ground, the words, Undo, ×, and the ring), with the
  style tests. Status: fixed.
- **E280, bug and preference: a LIT tab's View switches come first in More,
  and two of them no longer close it.** BVJ, 2026-12-08: “In the LIT pane on
  Study, these options in the menu are too buried. Also, the footnotes
  toggle and the verse/chapter numbers toggle automatically close the menu,
  which is annoying.” More drew the pane's lines first (Open in this pane,
  Move this tab to, Place in row, Column widths…) and the tab's own (View,
  Open on its page, Print…) under them. Now the tab's own lines come first,
  then a rule and the pane's (`openMore`, `study-tabs.js`), and focus opens
  on the first switch. The close: those two switches rewrap the text, and
  the tab puts the reading line back (`setMarks`'s `held.back()`, a
  `scrollTop` change), whose `scroll` More heard as the reader's and closed
  on; Key terms and Highlights rewrap nothing. More now closes on a scroll
  only where the box scrolling holds its button (the page, Study), and on
  the reader's wheel outside it, so a box beside it scrolling by itself
  leaves it open. Tests: `desk-study-tabs-dom` (two new), `desk-lit-show`,
  `desk-study-page-dom`. Status: fixed.
- **E281, bug: a LIT tab sent to a verse the LIT leaves out lands on the
  verse before the gap.** BVJ, 2026-12-08: “When selecting a verse that
  isn't in the text, like Matthew 17:21, the Greek pane correctly navigates
  to the verse preceding, but the LIT pane navigates to the beginning of the
  chapter (Matthew 17:1 in this example). They should both navigate to the
  verse preceding the gap.” The tab looked for the verse's own number
  (`targetIn`, `lit-pane.js`), and a gap (`verse-gaps.js`) has none, so it
  fell back to the chapter's top. It now takes the nearest number before
  it; the field still names the verse asked for. Test:
  `desk-lit-read-on-dom`. Status: fixed.
- **E282, preference: the “Build a search” window's first opening, and its
  link, ring for a moment.** BVJ, 2026-12-08, of the window opening by
  itself at a first Greek search (2026-10-14's decision): “I didn't even
  realize it at first.” Then: “Can we make it flash an outline just to grab
  attention but still not block?”, “Maybe the build a search link should
  flash with it,” and “like, a border around the link, not the link
  itself.” `openGreekCommandsOnce` (`greek-commands.js`) now puts
  `.greek-hello` (`global.css`) on the window and on the page's “Build a
  search…” (`link`, which /search and Study's Search tab pass): a 3px ring
  in the mark's green, 2px outside, pulsing three times (six of Large,
  alternate, ending lit) and held until 2.4 seconds have passed or the
  reader presses in the window. Focus stays where it was, as before.
  Reduced motion keeps a steady ring for the same time. BVJ asked whether
  focus should land on the link; Claude advised against it (the reader's
  next keys belong to the field, and 2026-10-14 said “without taking
  focus”). BVJ then asked whether a page can tell that a screen reader is
  running, to skip the opening for one; it can't, reliably, so a screen
  reader hears it instead, once, through a live region outside the window:
  “The ‘Build a search’ window opened beside the search field. ‘Build a
  search…’ takes you to it.” (“Yes, add it.”) Test: `greek-commands-hello`.
  Status: fixed.
- **E283, bug and preference: a Greek search lists the reader's notes with
  the Greek chosen first, and the checkbox is “Notebook results,” beside
  English | Greek.** BVJ, 2026-12-08, testing E11's checklist item (“write a
  note that mentions πίστις, then search it with ‘Greek’ chosen”): no note
  showed. Notes were listed only under all types (BA40), so a Greek-letter
  query typed under “All” found the note, but choosing Greek first hid both
  the notes and the checkbox. BVJ: “It should work when the user selects
  Greek search from the beginning.” Then, mid-fix: “Have the checkbox label
  say ‘Notebook results’ instead of ‘Notes’ and move it next to the
  English/Greek toggle.” Now one rule, `greekListsNotes` (`search-core.js`),
  lists them under all types or the Greek, in the tray, /search and Study's
  Search tab (a chosen English kind still keeps to that kind, as an English
  search does), and the checkbox sits at the end of the English | Greek
  row in all three. Test: `desk-search-pane-greek-notes`. Status: fixed.
- **E284, preference: Select sits over the results, the book menu follows
  English | Greek, and English clears a Greek query.** BVJ, 2026-12-08,
  after E283: “The select button would make sense closer to the results,”
  then “it might make more sense to have the book selector next to the
  English Greek toggle, then the notebook results checkbox,” then “instead
  of disabling the English toggle when a Greek word is in the search box,
  clicking English should clear the search box.” On /search and in Study's
  Search tab, Select ends the status line, the line just over the results
  (`#search-status-row`, `.desk-stab__status-row`), in English and the
  Greek alike; it was at the end of the tabs' row, which the Greek has
  none of. The English | Greek line is now English | Greek, the book menu,
  and “Notebook results,” the sort still at its right end; the tray's
  controls take the same order. Q77's unavailable English is gone:
  `languageSwitch` (`search-language.mjs`) keeps English a choice, and
  pressing it over a query that can only be Greek tells the page to clear
  the field (`onPick`'s `clear`), which empties it, goes back to English
  and puts focus in the field. An arrow key only moves onto English there,
  so a keyboard reader never clears the field by passing over it, and a
  screen reader hears what it does (“Choosing English clears the
  search…”, English's description); the line that said why it was
  unavailable is no longer shown. Tests: `search-language`,
  `search-page-language`, `desk-search-tab-dom`,
  `desk-search-pane-greek-notes`, `desk-search-sheet-head`. Status: fixed.
- **E285, preference: a sheet has a way back to All sheets.** BVJ,
  2026-12-08, with a screenshot of a sheet open in Study: “There's no
  obvious way back to the sheets landing screen after opening a sheet.
  There are ways, like clicking on the Sheets place in the sidebar or
  opening the menu in the bar above the sheet, but I think it needs a back
  button to the left of the title.” The sheet's row now opens with ‹, the
  kit's back icon alone, named and tipped “All sheets” (`sheet-row.js`'s
  `back`). A press saves typing still waiting for its delay and goes to the
  list's place as a new history entry, as “‹ All collections” does
  (`toList`'s `asked`, handed through `setSheet` to `onRecord`), so Back
  returns to the sheet, and focus lands on the sheet's row in the list. A
  new sheet never changed stays unwritten, as leaving it any other way
  leaves it. A sheet someone shared has none, since it isn't on that list.
  Test: `desk-study-sheet-back-dom` (and `desk-study-sheet-file-dom` for the
  shared sheet). Status: fixed.
- **E286, preference: a press on a row of All sheets or All collections
  chooses it, and Open opens it.** BVJ, 2026-12-08: “It needs to be easier
  to select a sheet from the list. There's nothing to direct a user to hold
  control before pressing. Make a press select instead of open
  automatically. Then a button to open it is needed.” BVJ left open where
  the button goes and what it does with more than one row chosen. Claude's
  call, for BVJ to confirm: **Open** is the first command of the choice
  bar at the head of the list, beside Duplicate and Delete…, since the row
  holds no buttons and every other command of the list is there; with two
  or more chosen it stays and is unavailable, “Open works on one at a
  time.,” as Duplicate is, because a browser opens one new tab for one
  press and blocks the rest, so opening the others in tabs would fail
  unseen. Enter and a double-click on a row open it too
  (`choose-rows.js`'s `open`, in place of `plain`). With one row chosen,
  the bar's “· Ctrl or Shift adds more” (Q437) now shows after the first
  press, which is the hint BVJ found missing. The collections' list does
  the same (SITE-FEATHERBOA.md, “Select, then act”: the two lists work the
  same way). BVJ then asked that Open be the primary and the bar's other
  commands secondary: Open is the kit's filled button, the one in view
  while rows are chosen (New sheet… and New collection… are put away), and
  Duplicate, Add to collection…, Choose all, and Clear are tinted. Delete…
  keeps the kit's red words, since every Delete is drawn that way
  (`levelOf`, `choose-rows.js`). Tests: `desk-lists-choose-dom`,
  `desk-list-choice`. Status: fixed.
- **E287, preference: a sheet's More groups the files.** BVJ, 2026-12-08:
  “The import file and save as template options should be grouped with
  save as and copy in the sheet menu.” More now opens with Copy, Save as ▸,
  Save as template, and Import sheet file, then the QR codes and answer
  key, then the paper and Text size (`moreLines`, `sheet-row.js`). Test:
  `desk-sheet-row-dom`. Status: fixed.
- **E288, bug: a passage part's controls ran off its bar.** BVJ,
  2026-12-08, with a screenshot: with words blanked, “Select blanked
  words…” pushed “Footnotes” and the × past the bar's right end. The
  passage's tools now wrap inside the controls line (`desk.css`): Blank,
  Unblank, Blanks, and Footnotes keep one row, and the message takes a row
  of its own under them. In the same request BVJ asked that “Show in the
  LIT” say “Show in the LIT pane,” then “Show in LIT pane,” asking “or
  should it be ‘Show in LIT tab’?” It says **“Show in LIT tab”**
  (`part-cards.js`), Claude's pick for BVJ to confirm: the help page and
  the tours call it a LIT tab, and the press moves the LIT tab that leads,
  not a pane. Checked in the browser on every kind of part. Status: fixed.
- **E289, preference: a press outside the passage form closes it.** BVJ,
  2026-12-08: “A click outside the passage picker for the Add passage part
  should close the panel that opens to show passage options.” The form a
  gap's “Passage…” opens, and the reading part's that opens by itself,
  close on a press anywhere outside them (a capturing `pointerdown`,
  `sheet-editor.js`), leaving focus where the press put it; a press on the
  tour's card doesn't count. The reading part's then stays closed until the
  sheet is opened again, as after its ×. Test:
  `desk-audit8-dom-sheets-editor`. Status: fixed.
- **E290, bug: a part's ↑, ↓, and × parted across lines.** BVJ,
  2026-12-08, with two screenshots: beside a part's other controls, ↓ and
  × dropped under ↑ in some places on the sheet. The three now wrap as one
  (`.desk-sheet__card-moves`, `sheet-cards.js`), so they stay side by side
  wherever the line breaks. Checked in the browser on all nine kinds of
  part. Status: fixed.
- **E291, preference: every part moves to the sheet's top or bottom.** BVJ,
  2026-12-08, first asking whether the key terms box's “Move before the
  reading” and “Move after the reading” should be Lucide's
  arrow-up-to-line and arrow-down-to-line, then: “I think all the parts
  having a move to top and move to bottom option makes sense. We can have
  it replace the before and after passage options.” Every part's controls
  line now ends ⤒ ↑ ↓ ⤓ × (`sheet-cards.js`): Move to top and Move to
  bottom are those two icons alone with their tooltips, as ↑ and ↓ are,
  each one move of as many places as it takes, unavailable at their end. A
  press that reaches an end puts focus on the nearest of the part's moves
  still usable. The key terms box's two buttons are gone (`part-cards.js`);
  the help page says to move the box above or below the reading. Then:
  “Let's have the move and close buttons in the same row with the bar
  heading, above the other controls.” The moves and × now end the heading's
  row, and the part's own controls are a row under it, at every width
  (`desk.css`). Test: `desk-audit8-dom-sheet-cards`. Status: fixed.
- **E292, bug: a part's bar showed on the page before its words.** BVJ,
  2026-12-08, with a screenshot of a passage whose heading and words began
  page 2 while its controls line and green bar began at page 1's foot: “A
  part's bar should always display on the same page. … there is nothing
  visible to the user on the upper page, and there's no reason to expect
  the bar to appear there.” The paginator put the page's spacer inside the
  part, before its first block, so the part's own space above stayed on
  page 1. A spacer that would go before a box's first block now goes before
  the box (`startNextPage`, `sheet-pages.js`), unless the box already
  begins its page. Measured in the browser: the passage part began 245px
  above its heading before, and begins at it now. Test:
  `desk-sheet-pages`. Status: fixed.
- **E293, preference: a passage's words are blanked where they are, with
  an invitation first.** BVJ, 2026-12-08, of the passage's controls line
  (Blank, Unblank, Blanks, Footnotes, and a message about selecting
  blanked words): asked for mocks, BVJ found the first two (A, the
  controls rearranged; B, a toolbar) “not ideal,” asked Claude to “think
  outside the current constraints,” and chose C with E: a small menu at
  the words themselves, with the key terms outlined in the passage. Of
  that: “It still feels like it assumes the user knows how it works
  without inviting them into it first.” So an invitation and a preview
  were added, and BVJ: “That's good. Let's build it and we can tweak
  details if we need to. The one thing I noticed is that the Leader only
  option and minutes field seem to move around a lot. Let's pin it to the
  bottom right of the bar when it's present.” What was built:
  - **A click, a drag, or the keyboard opens a menu at the words**
    (`blank-menu.js`, `createBlankMenu`; `sheet-lit.js`), above them, or
    under them where there is no room, at true size on a scaled page. It
    shows what the Participant's copy will print there (“On the
    Participant’s copy:”, the gap and its hint between up to four words
    either side) and “Blank.” On a key term it names the term and its
    uses, with “Blank both” or “Blank all N” and “Blank this one”; on a
    blank, its hint (the preview following it), “Remove blank,” and for a
    term “Remove both” or “Remove all N” and “Remove this one.” Words
    reaching a blank join it, as Blank did. Blank, Unblank, and the
    message left the controls line.
  - **Key terms are outlined in the chosen passage** (a dashed green
    outline, `.desk-sheet__term-use`), ready to blank in one click.
    “Outline key terms,” a switch at the foot of All blanks, turns them
    off in every passage for the visit (kept in memory, never stored).
  - **The invitation**: with no blanks, the controls line opens with “No
    blanks yet. Click any words to leave a blank for the group to fill
    in.” and “Try a key term,” which opens the first term's menu. Once
    there are blanks, “All blanks (N)” takes its place (it was “Blanks”),
    whose rows' words open that blank's menu at the passage.
  - **Leader only and the minutes end the controls line's last row**, at
    its right, on every kind of part (`.desk-sheet__part-own`,
    `part-cards.js`).
  The blank chips in the old list went with it, so `.desk-sheet__chip`
  left the kit's tinted list. The Sheets tour's blanks step opens the
  menu from “Try a key term,” and the help page says how. Tests:
  `desk-e85-dom-sheet-hints`, `desk-audit8-dom-sheets-editor`,
  `desk-e129-sheet-how`. Checked in the browser, at true size and
  scaled. Status: fixed, details open to BVJ's tweaks.
- **E294, preference: a blank's traditional hint quotes its word.** BVJ,
  2026-12-08: “in the hints, put single quotes around the traditional
  terms.” A traditional hint now prints “traditionally ‘believe’”
  wherever it shows: under the blank on the sheet and on paper, in the
  blank's menu and its preview, in the hint's choices, and in what a
  screen reader hears. One function makes its words (`traditionalHint`,
  `term-words.mjs`), so all of them follow it. A word picked where the
  verse leaves a choice is stored as the blank's own hint in the same
  words, so a pick stored before this change, unquoted, still reads as
  picked (`pickedChoice`). The help page's example follows.
  **The key terms box too** (BVJ, the same day, asked whether it should:
  “do it in the key terms box too”): each of a term's traditional words is
  quoted, and the comma before the Greek goes inside the last quote, the
  American way: “trusted / trusts, traditionally ‘believe’ / ‘faith,’
  pisteuo / pistis.” One function makes those words (`traditionalWords`,
  `desk-sheet-lit.mjs`) for `keyTermLine` (its words counted for the
  sheet's length), the box on the sheet and on paper (`keyTermList`), and
  the box's list of terms to leave out; a Copy, a document and slides take
  the box from the paper. The sentence a screen reader hears when a hint
  is chosen now ends with its period inside the quote too (“Beneath
  “trusted”: traditionally ‘believe.’”). Tests: `desk-sheet-lit`,
  `term-words`, `desk-e85-dom-sheet-hints`, `desk-sheet-page-print-dom`.
  Status: fixed.
- **E295, bug and preference: a passage's floats and blank menu closed when
  pressed, and a press on the words to close the menu opened another.**
  BVJ, 2026-12-08: “The click to close is weird. Sometimes clicking in
  footnotes window closes it, and sometimes it doesn't, and sometimes
  clicking outside it closes it and sometimes it doesn't. I think it's
  dependent on where the window is on the screen relative to the sheet.”
  Then: “I had trouble closing the blanking menu too when trying to click
  outside it.” What was found and done:
  - **A press inside closed them, depending on where focus had been, not
    where the window was.** A float (All blanks, Footnotes, Terms) and the
    blank menu each close when focus leaves the part or the words, and a
    press on their words, not a control, gave focus to the nearest box
    around them that takes it: the pane, outside the part. So once focus
    had been on one of their controls, a press on their words or their
    padding closed them. Each now takes focus itself (`tabIndex = -1`,
    `floatTool` in `part-cards.js`, `createBlankMenu`), with no ring, since
    a mouse's focus isn't `:focus-visible`. Presses outside them closed
    them every time in the browser (the part above, the controls line, the
    sidebar, the scrollbar); in the dev server only, Astro's toolbar at
    the window's foot takes presses near its middle.
  - **A press on the words while the menu is open only closes it.** The
    words count as inside the menu, and a press on them, or on the empty
    end of a line in their box, moved the menu to the nearest word. BVJ:
    “I wonder about making a click on one of the text words while the
    blanking menu is already open just close the menu and not select the
    new word. It feels like stumbling around a mine field when trying to
    click outside it to close. Would that be a bad idea?” Claude thought
    not, at the cost of a second click to go from one word's menu to
    another's, and BVJ set its bounds: “Other buttons and links on the page
    should still work while the window is open. Just the other words for
    blanking should be exempt.” So a plain click on the words with the menu
    open closes it and chooses nothing (`closing`, in `armWordCursor`'s
    mousedown); Shift and a click, a drag, and a double-click still choose,
    and a press anywhere else closes it and goes on to what it pressed.
  - **A click far from every word opens nothing** (Claude's, which BVJ
    kept, 2026-12-08: “Keep it”): `wordAtPoint` takes a `reach`, half a
    word's height
    (`reachOf`), so a click between words or lines still finds one and a
    click in the empty end of a short line, or under the last, doesn't.
  Tests: `desk-sheet-press-close-dom` (fails on the old code), and
  `desk-sheet-lit` for the reach. Checked in the browser with real clicks.
  Status: fixed.
- **E296, bug: a Leader only part's tag stayed on the page before its
  words.** BVJ, 2026-12-08, with a screenshot of “Leader only” alone at the
  top of a page and the passage under it beginning the next: “I tried
  moving the sheet to 18 pt font, and it brought back the page break in
  the middle of a part problem.” E292 starts a part on the next page when
  its words all go there, but the tag is a line of its own before the
  words, so the words left and the tag stayed. On the page the tag
  (`.desk-sheet__only`) now keeps with what follows it (`break-after:
  avoid`, which `startNextPage` reads, `desk-sheet-page.css`), and the part
  moves whole. **The paper broke there too**, for a text part or a space,
  whose tag is a box on a line of its own before the words or lines (a
  passage's is in its head, which kept already): Chrome's print left the
  tag at the page's foot in 17 of 29 positions tried, and none with the
  block after a tag taking `break-before: avoid` (`sheet-copy.css`), since
  a rule on the tag, an inline box, can't keep it. Measured in the browser
  at 18 pt, the part pushed down a page a step at a time: a Leader only
  passage's tag left its reference in 9 of 25 positions, and a text part's
  its words in 56 of 61; in none of 61 each now. Tests:
  `desk-sheet-pages` (the page's rule through the paginator, and the
  paper's rule). Status: fixed.
- **E297, bug: ticking Leader only showed no tag until the sheet was
  opened again.** Found by Claude while checking E296. A part's own Leader
  only box saved, but the page drew neither its “Leader only” tag nor its
  dashed rule in the margin, in every kind of part: the editor marks the
  part drawn after its own change, since its controls show it
  (`settled`, SH8-4), and since Phase 11a the tag and the rule are drawn
  by `setHead`, which that skipped. `settled` now calls it when the head
  changed. Test: `desk-audit8-dom-sheets-editor` (fails on the old code).
  Checked in the browser. Status: fixed.
- **E298, bug and preference: a passage added from Study's Search tab
  opened a stray window, and the sheet didn't show where it went.** BVJ,
  2026-12-08: “I added a passage from search results to a sheet, and it
  took me to the sheet, opened the passage in a window next to the sheet
  and displayed a bar telling me 1 passage was added to the sheet... but
  the passage was not on the sheet.” Then: “I tried it again. It did add to
  the sheet this time, but it still opened a window next to the sheet
  (over the sidebar).” What was found and done:
  - **The window was a reference's hover preview, stranded.** Picking the
    sheet in the pick window left the pointer resting on a result's
    reference once the window closed, and the Search tab went as the
    sheet's place opened. `ref-preview.js`'s wait (350 ms) then opened a
    preview for a link no longer on the page, which, with no place of its
    own, stood at the window's top left over the sidebar, and stayed: no
    pointerout comes from a link taken out under the pointer. Now a link
    gone previews nothing (`openPreview`), and a hover's preview whose link
    goes closes at the pointer's next move off it (`dropStranded`); one
    opened on purpose keeps its ×. Not seen live, since the pane's pointer
    can't be aimed through the pick window; the tests play it.
  - **“Not on the sheet” was a passage out of view.** It wasn't
    reproduced: every add wrote the passage, after the sheet's last
    passage (`passageInsertIndex`), which on a long sheet is below the
    window, and the sheet opened at its top. BVJ: “it would make more sense
    not to have the window and instead to bring the place on the sheet
    where it was added into view on the screen.” So the Search tab asks,
    after its write, for the parts it put on (`askReveal`,
    `sheets/sheet-reveal.js`), and the editor showing that sheet, opened
    for it or beside the search already, takes the ask once they are drawn
    (`revealAsked`): it chooses the last (Claude's choice, so its green bar
    marks it and the next add lands after it) and brings the first into
    view in the sheet's own scroller, never the page. An ask is good for
    five seconds and taken once. A new sheet asks nothing: it opens at its
    top, which is them.
  - **It is held there while the sheet settles.** Checked in the pane, the
    part was brought into view and then pushed below the window as the
    passages above it drew their words and the page was laid out again; it
    is now held at its place for three seconds, or until the reader
    scrolls, presses, or types (`holdInView`).
  - **Its place is high on the screen.** BVJ, watching: “When it brings
    the added passage into view, it should be higher on the screen, not
    right at the bottom.” Its top goes a quarter of the way down what
    shows of the sheet, unless it is above that line already, even where
    it was wholly in view at the foot.
  - **/search's “Open sheet” opens the sheet there too.** Claude asked
    whether it should, and BVJ said yes (2026-12-08). After an add to a
    sheet that was kept, its link carries the first and the last part
    added (`&part=`, `sheetHref`), and Study, arriving, makes the same
    ask (`parseAddress`'s `parts`); the address keeps the place alone. A
    new sheet's link names none.
  Tests: `ref-preview-stranded`, `desk-sheet-reveal-dom`, the Search
  tab's ask in `desk-search-pane-pick`, `desk-study-part-arrival-dom`,
  and the link's in `desk-search-sheet-head`, each failing on the old
  code. Checked in the pane: the part chosen and held 262px down a 674px
  window, from 0.8 to 4 seconds, from the Search tab and from /search's
  “Open sheet.” Status: fixed.
- **E299, preference: after an add, /search's foot bar still offered the
  add and Cancel.** BVJ, 2026-12-08: “When I add from /search, this is what
  the bar looks like after I add one. It should change what the primary
  button is so that add to sheet isn't still the focus. And cancel doesn't
  make sense after the action was already performed. Maybe switch to
  "Close" as primary and "Add to another sheet" as a secondary?” Then:
  “same positions, but the styling flipped.” So once an add lands, while
  the checks stand as they were, the bar reads “1 chosen · Add to another
  sheet… · Close,” the first plain and Close filled, each in its place
  (`addedSig` in `search-sheet.js`); Close ends Select, as Cancel did. A
  check changed, another tab, Undo, a new query, or Select ended puts them
  back. Study's Search tab needs nothing: its add ends Select. Test:
  `desk-search-sheet-head`. Checked in the pane. Status: fixed.
- **E300, preference: the sidebar's sheets and collections looked like
  places.** BVJ, 2026-12-08, of Study's sidebar: “There needs to be more
  differentiation between the Places and their listed contents.” Each
  item under Sheets and Collections was the places' own row (the kit's
  600 weight in the full ink), set apart by its indent alone. Claude
  mocked three ways: A, lighter items; B, lighter items and a guide line;
  C, B with space above each place. BVJ chose B. The items are the kit's
  lighter sidebar row (`.kit-row--sub`, `kit.css`): 400 in the second ink,
  and “All sheets” and “All collections” in the third, which counts take
  (`.kit-row--sub-all`); the one open keeps the full ink, the 700, the
  tint, and the green bar. A hairline runs down from the middle of the
  place's icon beside its items (`.desk-side__items::before`,
  `desk-frame.css`), and their words keep their indent, so no row moves
  and the sidebar is no taller. Checked in the pane by day and night, in
  OpenDyslexic (the line under the icon's middle), with a sheet open, and
  folded (the items hide, as before). Status: fixed.
- **E301, wish: the Share dialog sends the link by email.** BVJ,
  2026-12-09: “Is it possible to have it open an email dialogue where the
  user to add a to name and address, from name and address, message, and
  have the url auto populate?” Claude set out two ways. **The site sending
  the email** can't send from the reader's address (mail providers refuse
  or file as spam mail from a domain the sender doesn't control), needs a
  sending service beyond the contact form's Email Routing (which delivers
  only to the account's verified addresses), lets anyone mail anyone from
  litbible.net, and would carry the sheet, a leader's answers included,
  through the site, against the dialog's “litbible.net never sees or
  stores it.” **The reader's own email program** costs none of that but
  sets no sender, and can't take a long link. BVJ: “let's skip sending in
  the background,” then, of the email program taking the recipient and
  message itself, “Let's build it and see how it goes.” So:
  - **Email…, after Copy link** (`EMAIL_LABEL`, `sheet-share-dialog.js`),
    opens a new email (`shareEmail`, `desk-sheet-share.mjs`), its subject
    “A study sheet: “Good news to the poor”” and its message “Here’s a
    study sheet from the LIT Bible, “Good news to the poor.” Open this
    link to see it:” and the link, following the dialog's choice (a copy,
    and the answer key), with no one in To.
  - **A link too long for an email address leaves it unavailable**, past
    `MAILTO_LIMIT` (2,000 characters): Chrome and Edge on Windows hand
    nothing longer than 2,048 to an email program and say nothing. The
    button keeps its place and focus, and a note under the buttons says
    why. Links measured with an article's prose for a sheet's words, two
    passages: a light sheet (a 40-word opening, four questions) about
    1,030 characters either copy; a typical one (120 words, six questions
    with short answers) 1,430 for the participant's copy and 1,890 for the
    leader's; a full one (300 words, ten questions with answers) 1,850 and
    2,970. Short links (M14) would end the limit.
  - **It opens from a new tab.** In the same tab Chromium counted the
    press as leaving the page, so a note editor holding words would have
    asked “Leave site?”; aimed at a new tab it doesn't, and Chromium
    closed the tab itself (both checked 2026-12-09, headless). A webmail
    site set to answer email links opens beside Study, not in its place.
  - **No attachment.** BVJ, the same day: “Can it add the .md file as an
    attachment?” An email link can't carry one, in any browser (an
    attachment parameter was refused as a way to mail out a reader's
    files). Claude offered “Email the file…” where the link is too long
    (save the file, then open an email saying to attach it by hand); BVJ:
    “no, I think that might confuse people.” The computer's share menu with
    the file was weighed and not offered: no Firefox, nothing for webmail,
    and Chrome and Edge likely refusing `.md`.
  - The help page's Share… says it. Rule: `sheets/CLAUDE.md`, rule 21,
    sharing, (7). Tests: `desk-sheet-share` (the email's words and limit),
    `desk-e301-dom-sheet-share-email` (the dialog). Checked in the browser
    by day and night. **To see on real computers**: whether Safari and
    Firefox leave the new tab open, and what a computer with no email
    program set up does (Windows may ask which app to use).
  Status: fixed.
- **E302, wish: drag notes, bookmarks, highlights, and passages onto a
  sheet or into a collection.** BVJ, 2026-12-08: “Could there be a way to
  drag notes, bookmarks, highlights, selected passages from Notebook pane,
  LIT pane, search pane to a collection or sheet and have it added that
  way?” Claude proposed three steps: (1) the Search tab's and the Notebook
  tab's rows drag onto a sheet or into a collection open beside them; (2)
  the sidebar's sheets and collections take a drop; (3) a LIT tab's
  selection drags. BVJ: “Yes, start step 1.” Step 1, built with the
  Collection tab's drag (ST-46) as its model:
  - **What drags**: in the Search tab a verse, a chapter by topic (whole),
    a Greek verse, or a Notebook match; a row whose box is checked brings
    every checked row of its kind, as Select would add them, and any other
    goes alone. In the Notebook tab every row with a link, pinned
    footnotes too. Each stays a link, so a modified click and a drop
    elsewhere work as before, and each keeps a way with no drag (XA8-1,
    D13's decision 30): Select's “Add to sheet…” and “Add to
    collection….”
  - **One offer for both** (`desk/drag-offers.js`, `dragOffer`): a sheet
    takes parts made as a collection's are (`collectionSheetParts` over a
    collection of what was dragged), so a note goes on headed “From my
    notes · John 3:17,” a highlight as its passage and “Highlighted
    yellow,” a bookmark as its passage and its line, through the editor's
    `putParts` at the green line. A collection takes `members`.
  - **Into a collection** (`collection-drop.js`; `newFromDrop`,
    `addDropped`, `dropLanding`, `planDrop` in `desk-collections.mjs`): in
    Your order before the row the green line shows; in Bible order and By
    type, which place a member by its verses, at the end of Your order with
    the order kept, the line showing where the order puts it. What it shows
    already (an item, a rule's record, a passage on verses it holds) is
    skipped, and the bar says so (“John 3:17 is in Advent already.”). One
    `store.change`, one undo; focus stays in the tab and the first new row
    is brought into view.
  - The Collection tab beside a sheet or the Notebook (E304) takes no drop
    (it is for using a collection). Step 1 meets the same day's other
    collection work (E303 to E306) only at the two lines in
    `collection-view.js` that wire the drop in, agreed with that session.
  - **For BVJ to look at**: (a) a drop in Bible order or By type keeps the
    order, where a move switches it to Your order (E212); Claude chose
    keeping it, since a drop adds and doesn't arrange. (b) “From my
    notes…” puts a highlight on a sheet as its passage alone, while a drag
    (and the Collection tab) puts “Highlighted yellow” under it.
  BVJ, the same day: “Do step 2.” Step 2, the sidebar's names as targets
  (`desk/sidebar-drop.js`, wired by `sidebar.js` beside its store
  listener):
  - **The three most recent sheets and collections take a drop** of the
    same rows, which go in without the place opening: on a sheet where Add
    to sheet puts a passage (after its last passage, else under its reading
    part), in a collection at the end of Your order with the order kept,
    as a drop on its place does in Bible order. The bar names where it
    went (John 3:17 added to “Lent study.”; Note on John 3:17 added to
    Advent.) with Undo and Open sheet or Open collection, and says when it
    was there already. One `store.change` each, one undo; focus
    stays in the tab.
  - **The row under the drag takes the kit's chosen tint**
    (`kit-row--on`; decision 25, no new look). “All sheets,” “All
    collections,” and the places' own rows take nothing, and neither does
    a folded sidebar, which draws no names.
  - **Only the Search and Notebook tabs' offer**: a Collection or Sheet
    tab's offer beside a sheet is for the page's own sheet and passes by.
  - The collection's write and bar are one function now
    (`dropIntoCollection` in `collection-drop.js`), which the place's list
    and the sidebar both call. No change to `desk-page.js`, agreed with
    the session building E303 to E306.
  BVJ, the same day: “Do step 3.” Step 3, a LIT tab's selection
  (`lit-pane.js`; `selectionOffer` in `drag-offers.js`):
  - **Words selected in a LIT tab drag** onto a sheet's page, into a
    collection's list, or onto either's name in the sidebar. A sheet takes
    the words themselves, with their quote, as Add to sheet… puts them
    (`passageFromOffsets`); a collection takes the whole verses they touch,
    with no quote, as Add to collection… does (D13, decision 20). What
    drags is what the selection panel acts on (`selection()` from
    `attachVerseTools`: one chapter's part, snapped to whole words). A
    drag that starts outside the selection is the browser's own and holds
    nothing, and the browser's text still goes with a selection's, so a
    drop in a field elsewhere is the words.
  - **The selection panel steps aside while the drag lasts**
    (`html[data-desk-dragging]`, `desk-panes.css`): beside a sheet it may
    lie over the page, and in the Browser pane a drop under it went
    nowhere. A real drag in a build put words on a sheet's page, on a
    sheet's name, and on a collection's name.
  - **Words already on the sheet go on again, as Add to sheet… puts
    them** (BVJ, the same day: “Go ahead and match the “add to sheet...”
    button behavior,” over Claude's first build, where the drop added
    nothing as the rows' drags skip what is there). The bar says so in Add
    to sheet's words (“John 3:16 added to “Lent” again; it was already
    there.”), and a drop on the sheet's page shows its sentence as well as
    saying it. The Search and Notebook rows' drags still skip what the
    sheet holds.
  BVJ, the same day, on the pull request's three points: step 1's (a),
  “yes,” so a drop keeps a collection's Bible order or By type. Of (b),
  first “yes,” then “Number 2 should match either way it's done, but I'm
  not sure which. I suppose not having ‘Highlighted yellow’ on either.” So
  a highlight dragged onto a sheet now goes on as “From my notes…” puts
  it: the words it marks, with no line (`collectionSheetParts`'
  `highlights: "words"`, which `dragOffer` passes). A whole collection
  onto a sheet keeps D13's decision 8 (whole verses and the color's line)
  until BVJ says otherwise. On the rows' drags skipping what
  the sheet holds: “not so sure. People might want repetition for
  liturgical or didactic effect. I don't think there's a way to copy parts
  in a sheet yet...,” then “Maybe there should also be a way to
  copy/duplicate sheets' parts.” (There is none: Duplicate copies a whole
  sheet, and “From my notes…,” the Collection tab, and the Sheet tab
  refuse a part the sheet holds, E62. Search's Select → Add to sheet…
  puts a passage on again without saying so.) And of collections:
  “collections are a reference, not a presentation, so there should be no
  need for duplication there. If someone wants to note a repetition, they
  can do so in the Text member currently being added in the other
  session” (E303 to E306), so a drop into a collection keeps skipping what
  it holds. Duplicating a sheet's parts went to a session of its own.
  Then BVJ, the same day, on the rows' drags: “all the ways of adding
  should allow the add but always note it if it's a duplicate.” It covers
  every way of adding to a *sheet*, and collections keep skipping (above);
  asked, BVJ confirmed it the same day: “sheets only.”
  - **Nothing is refused for being on the sheet**: the rows' drags, a drop
    on a sheet's name, a whole collection onto a sheet (Add to sheet…, New
    sheet aside), the Collection tab and the Sheet tab beside a sheet,
    Search's Select (the Search tab's and /search's), and “From my
    notes…,” whose item on the sheet is now marked “on the sheet
    already” and can be checked (E62's refusal undone). Within one add a
    passage still goes on once with its lines under it, and a sheet still
    keeps one key terms box.
  - **Every one counts its repeats (`again`) and says so, seen as well
    as heard**: one thing alone in Add to sheet's words (“Note on John
    3:17 added to “Lent” again; it was already there.”), else a
    sentence after (`againNote`, `desk-sheet-add.mjs`: “One of them was
    on the sheet already.”, “Both were…,” “All 3 were…,” and
    after a collection's name “All of it” or “Part of it”).
  - A whole collection, and the Collection tab, still put a highlight on
    with its color's line (D13's decision 8); only a drag and “From my
    notes…” go without it.
  Rules: `collections/CLAUDE.md`, “Dropping into a collection (E302),”
  and `sheets/CLAUDE.md`, “Parts a tab beside offers” and rule 23; the
  help page's “Search results on a sheet,” “From my notes…,” “From
  another sheet,” “Onto a sheet,” and the collection's orders say it.
  Tests: `desk-collections-drop`, `desk-e302-drag-dom`,
  `desk-collections-sheet-wiring`, `desk-collection-sheet`,
  `desk-sheet-from-sheet`, `desk-sheet-add`, `desk-sheet-gather`.
  Status: built (all three steps, and repeats on a sheet said).
- **E303, bug: a collection's rows parted their kind from their buttons.**
  BVJ, 2026-12-08, with a screenshot of a collection's place: “There's
  something about this that doesn't seem great. It needs UI massaging.”
  Each member's head showed its grip and kind on one line, then ↑, ↓, and
  “Remove” on a second, over the reference and the words. E291 made a
  sheet part's tools (`.desk-sheet__module-tools`) a row of their own under
  its heading, and a member's head borrows that class (E211). The member's
  buttons now take back what the part's had (`.collection-page__head >
  .desk-sheet__module-tools`, `desk.css`): they end the kind's line, at its
  right, and in a narrow pane wrap whole under it (LV3-6). Checked in the
  browser at the pane's width and at 600, 380, and 280px in OpenDyslexic at
  Extra large. Status: fixed.
- **E304, wish: the whole Notebook and a collection at once.** BVJ,
  2026-12-08, in the same request: “there's gotta be a way to see the full
  notebook and a collection at the same time, from the collection side,”
  then: “Even if it's that clicking the open full notebook link in the
  Notebook tab that's open next to the collection in the Collection place
  goes to the Notebook place and opens a collection tab next it with the
  collection the user was working in.” So it does: “All 5 in the Notebook”
  in a collection's place opens the Notebook's place with that collection's
  tab beside it, open (`openPlace`'s `bring`, `desk-study.mjs`;
  `showNotebook`, `desk-page.js`), the Notebook's other tabs kept, and Back
  returns to the collection. The pane beside the Notebook offers
  “Collection…” too, whose window says “Choose the collection to open
  beside the Notebook.” There the Collection tab is for looking
  (`collection-beside.js`): no sheet is in the place to take its rows, so
  it has no first line about one, its rows are a plain list (no choosing,
  foot bar, or drag), and “Open Advent series” goes back to the place,
  where the collection is tended. The Notebook keeps its own choosing
  (Q414). “From Notebook” in a collection's Add ▾ still opens a Notebook
  tab beside the collection (E177); whether it should go to the Notebook's
  place too is BVJ's to say. Tests: `desk-study`,
  `desk-collection-beside-dom`. Checked in the browser. Status: fixed.
  Fable's review (2026-12-08) added two keyboard fixes there: with no Tab
  stop in its rows, the tab's scroller is a named region that takes focus,
  as the LIT tab's text is, so the keyboard can scroll it, and a note's
  scripture links take Tab, being the rows' only links.
- **E305, wish: a collection's rows move to the top and the bottom.** BVJ,
  2026-12-08: “The items could probably use the same move to top/bottom
  buttons used in sheets' parts.” A member's head now holds a sheet part's
  four moves as one group (`.desk-sheet__card-moves`, E290): Move to top,
  Move up, Move down, and Move to bottom, before Remove or Leave it out,
  each a Lucide arrow with its tooltip, named for the row (“Move John 3:16
  to the top”). Each is unavailable at its end (`moveTarget`'s `top` and
  `bottom`), and after a move focus goes to the same move on the row, else
  the nearest that can still be used, as E291's do. From Bible order or By
  type a move makes Your order as E212's do, and the undo bar says so.
  Headings move the same way. Tests: `desk-collections-moves-dom`,
  `desk-collections-pane`, `desk-collections-sheets`. Status: fixed.
- **E306, wish: Your order's seams add what a sheet's do.** BVJ,
  2026-12-08: “what about the same add line in the seam between members
  like sheets have between parts?” The gap pill that said “Heading” (E196)
  now says “Add,” as a sheet's between its parts, and opens a menu there:
  Heading, Passage…, and Sheet… (unavailable, “no sheets yet,” with none to
  add). Heading opens the heading's field at the seam, as before;
  Passage… opens the passage field there, each passage going after the
  last it added, the field moving under it; Sheet… opens the pick window,
  and the sheet picked goes at the seam. Each lands before the row that
  followed the seam (`placeAdded` in `desk-collections.mjs`, through
  `planAddItems`'s and `planAddPassage`'s `before`), and one undo takes it
  back. The rest of Add ▾ (by label, by color, by marker, From Notebook)
  places by rule or from the Notebook, so the seam leaves it out. The seams
  are still Your order's alone. Tests: `desk-collections`,
  `desk-collections-sheets`. Status: fixed.
- **E307, question for BDR: may a note hold bold, italics, and
  underlining?** BVJ, 2026-12-08, while asking for a collection's Text
  member (E308), where Ctrl+B, I, and U format the words with no buttons
  and nothing saying so: “It should be possible in notes also...”, then
  “Don't worry about formatting in notes right now. We can add it to Study
  Desk Phase 5 as a question, and add a note for BDR to weigh in on it. It
  may prove to be an issue for a later version.” What the record says: a
  note's `body` is “plain text, always displayed as text”
  (`STUDY-DESK-FORMAT.md`, “The kinds,” 2), and both apps draw it so; the
  website's note editor is a plain text box, and its words are linked for
  references only after they are escaped (`noteBodyHtml`). A sheet's text
  parts already take Ctrl+B, I, and U (`sheet-text.js`). What it would
  take: the keys in the note editor, a field that can hold the formatting,
  and a body every app can still read. One way, for BDR to weigh: an
  optional formatted copy beside `body`, in the sheets' formatted text
  kept to bold, italics, and underlining, with `body` still the plain
  words, so an app that doesn't know the copy shows the note as now. Asked
  of BDR in `STUDY-DESK-FOR-THE-APPS.md`, “Waiting to hear from the apps,”
  29. Nothing is to be built from it yet, and it may wait for a later
  version. **BDR, 2026-12-09** (on BDR's questions page): later, not
  version 1: “I don't think it'll be a ton of trouble. But sure we can aim
  for later.” Status: open, for a later version; the stored shape,
  `bodyHtml`, is in the format since 2026-12-12 (E322).
- **E308, wish: a place to write in a collection.** BVJ, 2026-12-08:
  “What if one of the things that can be added is a space type thoughts,
  whether how to use items or organize things mentally or whatever a user
  might want to jot down. Similar to the blank part in sheets, but
  simpler. Ctrl b/i/u could bold/italicize/underline respectively, but
  maybe not even having clickable buttons for those things,” “and no
  explanation that it's possible,” then “the space to write in be a member
  of the collection, not a new kind of record, and "Text" is fine for the
  new collection member.” Built as a `text` member of kind 12
  (`STUDY-DESK-FORMAT.md`, “Collections (kind 12),” `text`; **for BDR to
  confirm**, `STUDY-DESK-FOR-THE-APPS.md`'s entry of this day): its words
  in `html`, the sheet's formatted text narrowed to paragraphs, line
  breaks, bold, italics, and underlining (`collectionTextHtml`), at most
  10,000 characters, shown in Your order only, as a heading is. In a
  collection's place it is a row with a part's head (“Text,” its moves and
  ×, named by its first words) over a field in the sheet editor's look
  with no toolbar, saved as the reader types and as focus leaves; Ctrl+B,
  Ctrl+I, and Ctrl+U (⌘ on a Mac) format it, with no button and nothing
  saying so; a paste keeps only what a text keeps; past the limit one
  notice says so and nothing more is saved until it is shorter. “Add text”
  beside “Add heading” puts one at the end, and a seam's Add menu has
  Text (E306) between Heading and Passage…, each with focus in it and the
  undo bar's “Text added.” The pane draws nothing over a text while the
  reader writes in it (a change heard then waits until focus leaves and
  the save lands), so the caret and the browser's own undo hold (SH-39).
  Beside a sheet or the Notebook a text is a row, its words one plain
  line; a collection onto a sheet makes it a text part (one the sheet
  holds already goes on again and is said, as E302 made every repeat on a
  sheet); on paper it prints its words, and an empty
  one prints nothing; the Markdown copy carries it as paragraphs. Sheets'
  text parts already took the three keys (`sheet-text.js`), so nothing
  changed there; notes are E307. Tests: `desk-collection-text`,
  `desk-collections-text-dom`, `desk-collection-format`,
  `desk-collection-beside-dom`, `desk-collections-sheets`. Status: fixed.
- **E309, Fable's review of E303 and E304: what BVJ chose.** BVJ asked for
  it (“Before it's all done, consult with Fable about whether there's more
  to change to improve user experience of the UI”) and answered its eight
  (2026-12-08): “1, yes 2, if it fits 3, yes 4, yes 5, yes 6, yes 7, I
  think so; I'm not totally sure what you mean 8, yes.” Built:
  1. **A member's Remove is a part's ×** (“Remove from this collection,”
     “Leave it out of this collection” on a rule's row, by tooltip and
     name), ending the moves' group as on a sheet part's head, so no red
     words stand in the list.
  2. **The reference leads the head's line**, “Luke 4:16–21 · Passage,” as
     the Notebook's rows say it, a line saved per member; where the line
     can't hold it with the buttons, the buttons wrap whole.
  3. **Beside the Notebook, a press on a row the Notebook lists shows it
     there** (`showRecord`): a filter hiding it let go of, its page drawn,
     brought into view and ringed, choosing nothing; passages, headings,
     and texts stay plain. The rows are one Tab stop, the arrows among them.
  4. **“From Notebook” stays as it is**, and a chapter with nothing kept
     points on to the whole Notebook (“All 5 in the Notebook”).
  5. **Rename…, Print…, and Delete wait in More** (the kit's icon, as a
     sheet's row's More), leaving Add ▾ and Add to sheet… in the row.
  6. **The order switch stays** (no change).
  7. **Hairlines part the rows beside the Notebook**, as the Notebook's own
     rows are parted, where they ran together with space alone.
  8. **Arriving by E304 is said once** to a screen reader (where it went
     and what came with it), with no bar.
  With them, Fable's two keyboard fixes in E304's entry. Tests:
  `desk-collection-beside-dom`, `desk-collections-pane`,
  `desk-collections-page`, `desk-collections-moves-dom`,
  `desk-collections-rule-page`, `desk-mine-scope`,
  `desk-notebook-list-dom`. Status: fixed.
- **E310, wish: duplicate one part of a sheet.** BVJ, 2026-12-08, on PR
  #834 (E302): “People might want repetition for liturgical or didactic
  effect. I don't think there's a way to copy parts in a sheet yet,” and
  “Maybe there should also be a way to copy/duplicate sheets' parts.” Not
  collections: “collections are a reference, not a presentation, so there
  should be no need for duplication there.” Claude set out three places
  (an icon in the part's row of moves, a ⋯ menu there, or the gap's Add
  menu) and two answers on a shortcut (none, or Ctrl+D, the browser's
  bookmark key); BVJ: “Yes, build it,” the row's icon with no shortcut.
  - **Duplicate is a sixth icon in the part's moves, before ×**: Lucide's
    `copy-plus` (`duplicate` in `icons.mjs`), so it isn't Copy's
    clipboard, alone with its tooltip as the arrows are (E291's
    exception), named for the part (“Duplicate Opening,” a text part by
    its heading as the gap's pill calls it).
  - **The copy is the part whole**, its words, a passage's blanks, hints,
    footnote choices and `verseCopy`, Leader only, the minutes, and the
    lines, under a new id, right after it (`duplicateModule`,
    `desk-sheets.mjs`), in one change through `change` and
    `planSheetChange`, so one Ctrl+Z or the undo bar's Undo takes it back
    (“A copy of Opening added after it.”; “the question” for a part with
    no heading). A blank's id is unique only within its passage, so the
    copy's keep theirs. The copy is chosen and brought into view, and
    focus goes to its own Duplicate, as a move keeps focus on the button
    pressed, so a second press makes a third. Ctrl+Z from there gives
    focus back to the original's Duplicate: a part a redraw takes away
    with focus in it now hands focus to the same control of the part
    before it (`keepFocusNear`, `sheet-cards.js`), where until now it
    fell to the page, an undo's or another tab's removal alike.
  - **Never on the key terms box** (a sheet holds one) nor a part a newer
    version made (principle 6), nor on a sheet read only. **On a full
    sheet** (300 parts) it is `aria-disabled`, keeping its focus, its
    reason described and in its tooltip (“Duplicate is unavailable: a
    sheet holds at most 300 parts.”), and a press writes nothing and
    shows and says it beside Saved.
  - The help page says it (“Repeating a part”). Rule: `sheets/CLAUDE.md`,
    rule 18, beside Duplicate for a whole sheet. Tests:
    `desk-e310-dom-sheet-part-duplicate` (the rule, the button, and the
    command over a real store), `desk-audit8-dom-sheet-cards` (focus).
  Status: fixed.
- **E311, bug: a reload moved Study's page.** BVJ, 2026-12-09: “On the
  live preview, pressing ctrl r also makes the page scroll when it
  reloads.” (Earlier the same day, of the dev server's reloads: “Why does
  the browser window keep scrolling to the bottom?” Claude put that down to
  the reloads themselves; it was this.) A reload is meant to keep the
  browser's own place (`toSpot` runs only on an arrival by a link). Measured
  in Chrome, /study/?notebook at 1214×674, reloaded with the title row at
  the window's top (80px):
  - **Scroll anchoring moved it down.** The browser put the page back while
    “Loading Study…” showed (at 127), and the panes, drawn above the footer,
    took it to 462, the footer held where it was: desk.css turns anchoring
    off, but arrives with the panes, and only on the root, which Chrome
    doesn't read alone (the Read page found the same, reading-page.css).
  - **Smooth scrolling made it glide.** With anchoring off, the site's
    `scroll-behavior: smooth` (global.css) gave the restored place a glide
    in from the top on Scripture, cut short at the top on the Notebook and a
    collection once the panes drew.
  Fixed in /study's own stylesheet, which loads with the page
  (`pages/desk-page.css`): anchoring off on the root and the body, and
  smooth scrolling off on the root. All three places now stay at 80 (and
  at 200) from the first frame, and a link's arrival still lands at the
  title row in one instant step. Rule: `desk/CLAUDE.md`, rule 18, “The
  panes, then the site's whole footer.” Test: `desk-study-spot-dom` (the
  rules; happy-dom lays nothing out). Status: fixed.
- **E312, preference: a heading added from the top shows where it went.**
  BVJ, 2026-12-09, of a collection's “Add heading”: “I think the add
  heading field should close after the heading is created,” and “either
  the screen should move to where the new heading appears at the end of
  the collection, or the new heading should appear at the top. One or the
  other, not sure which is better. But adding to the bottom while the
  screen stays at the top is bad.” The field stayed open with focus in it,
  ready for another, and the heading went to the end of Your order out of
  view. Claude's pick, of BVJ's two: **the end, and the view goes there**.
  Add ▾, “Add text,” and a drop all add at the end, so the order builds
  from the top down (Week 1, its passages, Week 2); a heading put at the
  top would land Week 2 above Week 1, and a seam's Heading already puts one
  at the top or anywhere else. Now the field closes and the new heading is
  brought into view with focus on its Rename, as a seam's Heading always
  did; both go through one `writeHeading` (`collection-view.js`). The help
  page says it. Rule: `collections/CLAUDE.md`, “Rules this step settled.”
  Test: `desk-collections-page`. Status: fixed.

- **E313, preference: a collection's rows keep their controls on top and
  at the right; a heading is renamed in its words; colors and markers have
  no filter.** BVJ, 2026-12-09, in four messages on E312's branch. (1) With
  a screenshot of a narrow Collections pane, where a heading's Rename went
  to a line of its own and a passage's moves wrapped under “Romans 1:18 ·
  Passage”: “if the window is narrow enough that the heading and the
  movement controls can't fit, the controls go under the heading. My
  instinct is that the controls should always be the top-most thing on a
  member.” Claude agreed and proposed it only where the line can't hold
  both, so a wide pane keeps one line, and by drawing order alone, so a
  keyboard and a screen reader still meet the name first; BVJ: “Yes, build
  it here.” (2) With a screenshot of a wide pane: “Some items have the
  controls immediately following the text, and some of them right
  aligned. They should all be right aligned.” A heading's Rename and moves
  followed its words; a member's moves ended its line. (3) “Also, let's
  remove the Rename button on headings.” (4) Of “Highlights by color…” and
  “Notes by marker…”: “There doesn't need to be a filter by name for
  highlights; there are only four options maximum,” and “Same for note
  markers. There are at most 6 options.”
  **Built**: a row's grip and words are one box (`.collection-page__name`)
  and its buttons another, and the line is `flex-wrap: wrap-reverse`, so
  where the two don't fit the buttons go whole to a line above the words
  (`desk.css`; the member head's rule takes both its classes, since the
  sheet's head rule comes later in the file). The heading's buttons end
  its line at the right (`margin-left: auto`), and the heading takes a
  member's inset, so every row's grip and buttons line up; decision 35's
  container rule for headings went. With Rename gone, **a heading's words
  are its field** (`contenteditable="plaintext-only"`): Claude's answer to
  how a heading is renamed without the button, drawn as a heading until
  the pointer is over it (a field's edge) or it has the caret (the focus
  ring). Enter or leaving saves, with “Heading changed.” and Undo; Escape
  puts back the words saved; emptied, it keeps them. So the words no longer
  drag (E214's “more of it should be draggable”): the grip and the rest of
  the line still do. E312's new heading takes focus in its words. The pick
  window takes `filter: false` (`pick-window.js`), which colors and
  markers use; labels, the reader's own and maybe many, keep the box.
  **Words left in a heading when the page closes are kept**: checking the
  rename in the pane, a reload lost the last letters typed. A save reads
  the notebook before it writes, and a closing page never gets that read
  back, so a heading's words were lost unless Enter or leaving saved them
  first, and a text's last 400 ms of typing likewise (since E308). At
  `pagehide` what is unsaved, or still being saved, is now made over the
  newest copy of the collection this tab knows and written at once
  (`store.writeNow`), as a sheet's is (BA72, DI8-4); the pane reads that
  copy afresh when a change lands while it holds its draw, so a passage
  added meanwhile isn't written away. Checked in the Browser pane: words
  typed into a heading, then a reload with no Enter, were there after it.
  Sheets are unchanged (from their code, not checked on screen): on a
  sheet's page a part's head is a bar floating over the part, and its own
  tools are a row under its heading (LV3-6), which `wrap-reverse` would
  put on top instead. Checked in the Browser pane at a 323px pane: two passages' and
  a long heading's buttons above their names, the others on one line, every
  row's buttons ending at one edge; a heading renamed by typing and Enter.
  Help page: renaming a heading. Rule: `collections/CLAUDE.md` (a member's
  head, the narrow rows, a heading's line, Add ▾'s windows). Tests:
  `desk-collections-sheets`, `desk-collections-pane`,
  `desk-collections-page`, `desk-collections-add-button`,
  `desk-collections-text-dom`. Status: fixed.
- **E314, bug and preference: a collection's moves line up; a text and a
  heading open to write in when pressed; what is added at the end
  scrolls the pane alone.** BVJ, 2026-12-09, in three messages on E313's
  merged work. (1) With a screenshot of a collection: “The spacing isn't
  consistent for the move controls, so they don't line up with each
  other across members. Also, it looks a little goofy having all those
  arrows all over the place. I wonder if the controls should be invisible
  until hovering over that card.” (2) Of a text member: “This member
  feels unfinished to me. Can it respond like the heading? "close" when
  pressing enter (unless shift + enter) and open again to edit on press?”
  (3) “Add some empty space in the collection pane after the last entry,
  so when a heading or text member is added at the end, only the pane has
  to scroll to bring it into view, not the whole screen.”
  **Built**: (1) A heading's buttons were drawn at its line's own size,
  so each was 2px wider than a member's and its first arrow sat 8px left
  of theirs; they are now a member's size (`desk.css`). Asked about
  showing them only on hover, Claude recommended it, as a footnote's Pin
  does (E82), the grip staying; BVJ: “Yes, build it here.” A row's moves
  and × now show only while it is pointed at or holds focus, hidden by
  opacity (nothing moves; Tab and a screen reader still find them), at
  once, and always where nothing hovers; a row nested in a passage's
  (Bible order) and the “Add” gap under a row show their own alone.
  Checked in headless Chrome: at rest none show; pointing at the heading,
  at a passage, at a nested row, and at the row it is in shows that row's
  alone; the gap under a row shows none of the row's; focus on a move
  shows its row's until it leaves. (2)
  `editInPlace` (`collection-view.js`) makes a text's and a heading's
  words their own field: closed, they read as words (a text loses its
  edge and fill), one Tab stop with Enter as its key; a press (the caret
  where pressed), Enter, or F2 opens them, and Enter (not Shift+Enter, a
  new paragraph in a text), Escape, or leaving closes them, saving, as a
  heading already did. Closed by a key, focus stays on the words when a
  key opened them and leaves when the pointer did, so a click-and-type
  leaves no ring behind. A new text opens with the caret inside its last
  line (placed after it, the first letter typed scrolled the page 12px).
  The pane holds its redraw only while words are open. **Found in
  passing**: E313's whitespace pattern lost its backslash in the writing
  (`/s+/g`), so a renamed heading's every “s” became a space; fixed. (3)
  The page scrolled because at its top a pane's foot lies 80px (the
  header) under the window's, and Chrome counts that strip as shown: a
  reveal, the caret as the reader typed, and focus stopped at the hidden
  foot and then scrolled the page, as they did to clear the undo bar,
  whose 84px the page keeps as its scroll padding. `reveal-row.js` sets
  the pane's own `scroll-padding-bottom` to reach the window's usable foot
  before each reveal and as the reader types, and the list keeps 192px
  under its last member. Checked in headless Chrome over the DevTools
  protocol (the Browser pane was hidden and drew no frames): with the page
  at its top, Add text, five lines typed with Shift+Enter, Enter, then Add
  heading, a name, and a rename by Enter: the page stayed at 0 throughout
  and the pane scrolled; with the room alone and no padding for the
  undo bar, it went 68px down at Add text and 155px by the fifth line.
  Help page: writing in a text, renaming a heading, the arrows showing on
  pointing. Rule: `collections/CLAUDE.md` (the Collections pane, a text,
  moving a row, a heading's line and its renaming). Tests:
  `desk-collections-text-dom`, `desk-collections-sheets` (the hover rule
  too), `desk-collections-reveal`, `featherboa-spacing` (the room's
  exemption). Status: fixed.

- **E315, bug: a collection could name a highlight that's gone after two
  copies met.** Reported by BDR, 2026-12-09, answering ask 28
  (`STUDY-DESK-FOR-THE-APPS.md`, that day's entry, 1), with a case run on
  the website's `mergeSets`. When a highlight changed id (two of one color
  merged, or one covered by a new color), the carry re-pointed the member
  naming it: same member id, the survivor's record id. Members merge by
  id and the leading copy's wins, so a re-point made on the copy that
  didn't lead was lost: a collection holding Luke 1:26–38 and H2, John
  3:16 added at the end on one copy and H2 merged into H1 on the other,
  neither moving `editedAt`, merged with the first copy leading to a
  collection still naming H2. Confirmed on the branch before the fix: with
  the adding copy local the result named H2, with the other it named H1.
  BDR's change: replace the member instead, the old id on `removed` and a
  new item in its place, without moving `editedAt`. **BVJ, 2026-12-10:
  yes** (with 2 to 4 of that entry: the apps rename and delete
  collections too; 5, a clock for the name alone, is with BVJ).
  **Built**: `carryHighlights` (`desk-collections.mjs`) writes a new item
  with a new id where the old one stood and hands `editRecord` a
  `replaced` map, which `collectionStamps` and `collectionEdited`
  (`desk-collection-format.mjs`) read so the new member counts as the one
  it replaced for the arrangement, while `removed` still gains the old id;
  a split's piece put in mid-collection in the same change still moves
  `editedAt`. Merge vectors: BDR's case from both sides
  (`a-collection-a-highlight-s-member-replaced-and-an-add-both-hold` and
  its `-other-way` twin), one-sided as tie cases are, the `version`
  staying 10 since the merge didn't change. Format: “Collections (kind
  12)”: who edits what (renaming and deleting on the apps; the rename's
  clock is E316), `removed`, the stamps table, and “When a
  highlight changes id,” with the reason. Tests: `desk-collections`,
  `desk-collection-merge` (BDR's case on the live code, both ways),
  `desk-highlights`, `desk-merge`. Status: fixed.
- **E316, wish: a collection's name gets a clock of its own.** BDR's
  ask of 2026-12-09, 5 (`STUDY-DESK-FOR-THE-APPS.md`, that day's
  entry), with the apps renaming collections from their 2.3 (4 of the
  same entry). A rename moved `editedAt`, so a phone's rename made the
  phone's copy lead the next merge, and a computer's arrangement made
  before it met the phone was lost. **BVJ, 2026-12-10: A** of three
  (BDR's clock, with the website writing it too; no clock, accepting
  the rare lost arrangement; a rename moving no clock, which loses the
  rename instead), built before the apps' freeze of December 24.
  **Built**: `namedAt`, moved by making and renaming and nothing else
  (`collectionStamps`; `createCollection`), the name dropped from
  `collectionEdited`; `mergeCollection` takes the name and `namedAt`
  from the copy whose `namedAt` (`namedTime`, else `editedTime`) is
  later; the clamp caps it; the history's `revived` moves it only when
  the name it puts back differs, and `content` ignores it; the record
  check reads it as a time. The website's two conditions, for BDR to
  confirm: every client writes it on making and renaming, and a client
  changing a collection without it writes the time it read as, or a
  computer's arrangement would read as a newer name. Merge vectors
  version 11, four cases. Format: “Collections (kind 12)”: who edits
  what, the field table, `namedAt`, merge step 8, the clocks, the stamps
  table, why no format 3, and what's still open. Tests:
  `desk-collection-merge` (stamps, a collection from before the field,
  the rename and the arrangement both ways, undo, the clamp),
  `desk-merge`. Status: built, for BDR to confirm.

**BDR's note on Home, 2026-12-10** (E317; from BDR's use of Featherboa's
preview, PR #736, with a screenshot of the name's last line and the line
under it, carried here by BDR's Claude). "As built" is what BDR's Claude
read in the branch at `9c98e275` (`src/pages/index.astro`,
`src/styles/pages/home.css`), not measured on the preview. BDR's note,
word for word:

> The visual effect of what I have in the screenshot – "of the Christian Scripture" and "A Bible that's for everyone" being same size and font, near by one another, no period on "Scripture"... it adds up to not make the second line be as vividly distinct. We can't put it in a box, or else it'll look like a button. And a period on Scripture would be wrong. And I don't want to change the font for either. And we can't do an underline on the first line. What are our options?

- **E317, rough: “A Bible that's *for* everyone” stands apart from the
  name.** BDR, 2026-12-10, the note above. BDR's Claude sketched six
  treatments in Fraunces within those limits (more room above the line;
  more room and the line one size up; the name's small words in the
  second ink; a heavier line; a small ornament between the two), and BDR
  chose the second. As built (Q460, BVJ's version of 2026-12-03): the
  line is the size of “Introducing the” and “of the Christian Scriptures”
  (`clamp(1.375rem, 3cqi, 2.5rem)`), Regular with the wonk, in the name's
  ink, 24px (`--space-5`) under the name, and about as wide as the line
  above it, so it reads as a fourth line of the name. BDR asks for two
  changes together:
  - **More room above it**: about twice today's gap, near 48px
    (`--space-7`) in place of 24, so the name reads as one block and the
    line as a statement of its own.
  - **One size up**: about a third larger than the name's small words
    (near 29px where they are 22, and 53px where they are 40). It then
    comes out wider than “of the Christian Scriptures,” which ends the
    look of a matched pair, and the drawn underline, sized to its words,
    grows with it.
  Kept as they are: the face, Regular with the wonk, the name's ink,
  “for” in italics in the line's own face and weight with no capitals
  (E244), the hand-drawn green underline, no period after “Scriptures,”
  and nothing boxed. What it touches:
  - **Q460**, which set the line at the size of “Introducing the.” That
    is BVJ's own answer, so this waits for BVJ (the rule under “BDR's
    notes on Home, 2026-12-01,” above).
  - **The first screen** grows by the wider gap and the larger line,
    roughly 40px at 1440, and the buttons and the “Latest change” line
    move down by as much.
  - **One line only.** The underline is drawn under the whole line, so
    the line must not wrap. At 29px it is about as wide as a phone's
    column at 390, so on a phone, and with a reader's larger text or
    OpenDyslexic, it grows only as far as one line allows, as the claim's
    size is capped by its longest word.
  **BVJ, 2026-12-10, after a mock of today's line beside BDR's ask at
  1440, 1024, and 390: “build the mock.”** Built (`home.css`, `.home-for`):
  48px (`--space-7`) under the name, and a third larger than “Introducing
  the” (`--home-size` the name's, times 4 / 3), so 53px where the name's
  small words are 40 and 29 where they are 22. It grows only as far as one
  line holds: the words are at most 12.1em wide in Fraunces (11.5 in
  Atkinson), so the size stops at 8cqi, and in OpenDyslexic, 19.4em, at
  4.9cqi. **One change from the ask: never smaller than “Introducing
  the.”** Where the cap would take it under the name's small words (a
  phone under about 320px; in OpenDyslexic, under about 480px), it keeps
  that size and wraps as it did before, rather than shrinking to stay on
  one line (`src/styles/CLAUDE.md`, the font's rule 3: buy back space
  before shrinking type). Measured on Featherboa's preview, 280 to 1920 in
  the three faces at three text sizes: 48px everywhere, never under the
  name's small words, and on one line wherever the column holds it at that
  size (27px on a 390 phone, 53 at 1440). In OpenDyslexic at 280 the page
  scrolls 13px sideways, as it did before this change, from something
  further down (the line stays inside its column). Status: done.
- **E318, wish: the apps edit collections as computers do.** BDR's ask
  of 2026-12-10 (`STUDY-DESK-FOR-THE-APPS.md`, “BDR's answers to asks
  29 and 30, and an ask,” #843): a reader arranges a collection as they
  see fit on any device, so the apps would do everything a computer does
  with one (arranging, with `arranged`, headings, texts, rules, its
  order, and its description, beside making, adding, removing, renaming,
  and deleting), each app building these when it's ready. **BVJ,
  2026-12-10: “Yes, I agree.”** **Built** in the format and the
  vectors; the code needed nothing, since `collectionStamps`,
  `collectionEdited`, and `mergeCollection` don't ask which client wrote
  a change. Format: “Collections (kind 12)”: its status line, who edits
  what, `arranged`, `editedAt` (every client moves it whenever it
  changes the collection itself, where a phone moved it only on making
  one), merge step 2, and the two lists of what the apps may do. Merge
  vectors version 12, the merge unchanged and what a phone writes
  changed, with five cases: a phone's arrangement survives a computer's
  later add, from either side; a phone's later arrangement, a heading
  added and members moved, leads a computer's earlier one whole, the
  computer's member the phone lacked at the end; and a text reworded on
  a phone leads a computer's earlier arrangement, from either side,
  though the computer's copy is the newer
  (`a-collection-a-phone-s-reworded-text-leads-a-computer-s-earlier-arrangement`),
  one of BDR's ask 30 lines, which BVJ accepted on 2026-12-10: adding,
  taking out, or rewording a text moves `editedAt`, as a heading does
  (`collectionEdited` already counted texts). The ask's other line, that
  a text's 10,000 characters count code points, goes in its own docs
  pull request. Tests: `desk-merge`, `desk-collection-format`. Status:
  built.

- **E319, wish: two copies of a sheet merge part by part, so the apps can
  edit sheets.** BDR's plan for sheets, 2026-12-10 (#846, points 1 to 3:
  the apps edit sheets in a release around February), and BVJ's yes the
  same day (#851: “I'm fine with editing in the apps if BDR wants it. I
  have a hard time imagining it working well on screen that size”). Today
  a sheet merges whole by rule a, so a question added on a phone and a text
  reworded on a computer the same week lose one of the two. The format
  freezes for the apps on December 24. **The website's proposal, for BVJ
  to decide and BDR to confirm**, was written into `STUDY-DESK-FORMAT.md`
  as “Sheets (kind 9),” “When two copies meet,” after collections' merge
  (E315, E316, E318): `removed` (the last 300), a time on each part
  (`editedAt`), a time for the order
  (`arrangedAt`), a time for the title, subtitle, Text size and the
  commercial box (the sheet's `editedAt`), `sheetFormat` 2, and the table
  of what each change writes. The pointer for the apps is
  `STUDY-DESK-FOR-THE-APPS.md`, that day's entry, with ask 31 for BDR.
  **BVJ's answers, 2026-12-10**: yes to questions 1 to 4 and 6 to 8, as
  recommended. To 5 (one clock for the sheet's own fields, the commercial
  box included), BVJ was unsure; the website then recommended a clock of
  its own for the box, so a tick is never lost to a title changed on
  another device, and BVJ chose it: “Its own clock.” So `commercialAt`,
  read as the sheet's `editedAt` when absent. For BDR to confirm (ask 31,
  its field names now four, and the change to step 6 below).
  **Built the same day** (`sheetFormat` 2; merge vectors version 14, since
  E320's pull request, #854, took 13):
  - `desk-sheet-format.mjs`: `SHEET_FORMAT` 2, `SHEET_REMOVED_LIMIT` 300,
    `sheetStamps` (the format's table, worked out by comparing the sheet
    before and after, so no caller passes anything), the times read as
    (`partTime`, `arrangedTime`, `sheetEditedTime`, `commercialTime`), and
    `validateSheet`'s checks of the fields. The editor's unasked first
    `verseCopy` is known by what it changes (a passage's `verseCopy` and
    `verseCopyAsOf` written where it had none, and nothing else), so the
    planned `quiet` option, and any change to the Sheets pane, wasn't
    needed.
  - `desk-records.mjs`: `editRecord` spreads `sheetStamps` for every sheet;
    `createRecord` stamps every new sheet as made and drops `removed`, so
    Copy, templates, shares, and a sheet from a collection need nothing of
    their own.
  - `desk-merge.mjs`: `mergeSheet` and `mergeSheets`, in `pickWithin`,
    `pickAcross`, `collapseTrash` and rule b, and the clamp for every
    stamp, each part's included. A sheet of format 1 merges part by part
    too, each missing time its `modified`, as the proposal said, and the
    stamps are written only when a copy carries one, so
    `a-sheet-newer-wins-whole` and `b-sheet-deleted-after-edit` pass
    unchanged.
  - `desk-history.mjs`: `content` leaves a sheet's stamps, `removed`, and
    its parts' ids out, and an undo or a redo of a sheet is stamped through
    `sheetStamps` against the copy it goes over (`revivedSheet`), a part it
    brings back whose id is on `removed` given a new one.
  - `desk-sheet-share.mjs`: a part's `editedAt` doesn't travel.
    `desk-sheet-from-sheet.mjs`: a part's time doesn't count when “From
    another sheet” looks for a repeat (E302), or every part would differ.
  - **One change to the proposal, in step 6.** The proposal joined two
    copies' `removed` lists with the leading copy's first. Building the
    vectors showed the flaw: a list cut to 300 that met again the copy
    whose oldest ids were cut put them back as the newest and cut newer
    ones instead, so the merge never settled
    (`a-sheet-removed-keeps-the-last-300-other-way` failed “merging again
    writes nothing”), and under sync two devices could trade the change
    back and forth. The lists are now joined as the parts are: an id only
    the other copy lists goes after the id it followed there, before the
    first id both list when none came before it, and at the end when they
    share none, so a dropped id goes back among the oldest and is dropped
    again. For BDR to confirm with the rest. **Collections' `removed` has
    the same flaw** (a list of 1,000 meeting again the copy whose oldest
    ids were cut); not changed here, since BDR confirmed version 12's
    cases. A follow-up, with a vector: E321.
  - Tests: `test/desk-sheet-merge.test.js`, new: what each change writes,
    the checks, a merge past 512 KB keeping the sheet whole, the part
    limit, merging again with either copy, shares, and undo and redo. Merge
    vectors version 14: 29 cases (14 with their twins, and the clamp case),
    `keep-sheet-newer-format` moved to `sheetFormat` 3. Tests that took
    `sheetFormat` 2 for a newer format take 3; tests that compare parts
    leave the time out; the sanitizer's golden file names format 2 (its
    cases unchanged). The 512 KB rule has no shared case, for its size.
  - Docs: the format's section from proposed to the rule, with BVJ's
    answers; “The kinds,” 9, and the section's top, in the words the
    proposal gave; the own fields' table, the modules' list, “Sharing a
    sheet,” and “Clocks”; the apps' entry and ask 31;
    `src/scripts/desk/sheets/CLAUDE.md`; `STUDY-DESK.md`'s “Should a sheet
    merge part by part?” closed.
  Status: built (2026-12-10), for BDR to confirm.

- **E320, wish: Recently added, headings and texts within reach in every
  order, and a text kept with a passage.** BDR's ask of 2026-12-10
  (`STUDY-DESK-FOR-THE-APPS.md`, “an ask from BDR: a collection is one
  list, sorted by an action, in sections,” #844): one list always in the
  reader's order, sorting an action, sections under headings, and a time on
  each member. BVJ was unsure of it and asked for the website's
  recommendation, then: “Do your recommendation for 844. I like having the
  headings and text fields more readily available. I wonder if there's a
  way to link text boxes to another member so they always move together in
  different sorting arrangements (and always stay visible).” “I don't know
  that it would make sense to show headings when sorted by newest or bible
  order... text can still be linked though.” “There should be a way to
  indicate the headings exist though, without cluttering things.” “Build
  it.” **What was built:**
  1. **The orders stay views over one list**, and a fourth, **Recently added**,
     sorts by each member's new `added` (a rule's record by the later of
     its rule's `added` and its `created`), newest first, members without
     one last. The switch reads Your order, Bible order, By type, Recently
     added, and **a new collection starts in Your order**.
  2. **Headings and texts not kept with anything show only in Your
     order.** Elsewhere one quiet line, the rule line's look, says what is
     there (“3 headings and a text show in Your order.”), its “Your order”
     a press that shows it; no line when there is nothing to say.
  3. **“Add heading” and “Add text” are in every order.** From another
     order they put it at the end of Your order and switch there, in one
     write and one undo; where Your order wasn't arranged yet it first
     becomes the order on screen, as a move makes it, and the bar says so.
  4. **A text can be kept with the passage or item above it**: “Keep with
     Luke 4:16–21,” a plain button that is on or off, as Pin is. Kept, it
     lies under that row in every order and goes where it goes, several to
     a row; let go, it stays where it is; if the row leaves, the text stays.
     On a sheet it goes with its row's part.
  Not taken from the ask: one list with no switch, Sort as an action,
  sections, a sorted place for a new member, nesting by position, and
  texts gathering at a section's top. The format gains two optional
  member fields, `added` and a text's `with`, with no new
  `collectionFormat` (“Collections (kind 12)”: `order`, the four orders,
  “Members,” merge step 9, the table of what each change writes); merge
  vectors version 13, three cases; the apps' entry, ask 32, for BDR to
  confirm before the freeze. Code: `desk-collection-format.mjs`
  (`keepTogether`, `stampAdded`, the checks), `desk-collections.mjs`
  (`keepText`, `keepCandidate`, `hiddenWords`, `flatKept`, `newestFirst`,
  `addOwn` from another order, the carry re-pointing a kept text),
  `desk-collection-sheet.mjs`, `collection-view.js`,
  `collection-drop.js`, `collection-beside.js`. Tests:
  `desk-collection-orders`, `desk-collections-orders-dom`, and the
  existing ones moved to the new default order. Two fixes the browser
  check found (`desk.css`): the order's names go one under another below
  25em, 34em in OpenDyslexic (measured: the four need 24.3em and 33.5em;
  three had stacked at 20em and 25em, so Newest ran past a narrow pane's
  edge), and a closed text with words is as tall as its words, not the
  sheet editor's 7em, which left a gap under a kept text (an empty one
  keeps three lines for its placeholder). **The fourth order was built
  as “Newest” and renamed “Recently added,” BDR's name** (BVJ,
  2026-12-10, “Yes, rename it”): it sorts by when a thing came into the
  collection, which “Newest” didn't say, and the Notebook's “Newest
  first” sorts by when a record was made. The record keeps `"newest"`.
  The breakpoints above were measured again with the longer name.
  Status: built.

- **E321, bug: two copies of a collection whose `removed` is full never
  settle.** Found building E319: a collection's merge joined the two
  `removed` lists with the leading copy's first and the other's ids after
  them, then kept the last 1,000. A list cut to 1,000 that met again the
  copy still listing the ids the cut dropped put them back as the newest
  and cut newer ones, so merging the same copies again changed the
  collection each time, and under sync two devices could trade the change
  back and forth. The sheets' join (`joinRemoved`, E319, step 6) now
  serves both: an id only the other copy lists goes after the id it
  followed there, before the first id both list when none came before it,
  and at the end when they share none, so a dropped id goes back among the
  oldest and is dropped again. Built at BVJ's go-ahead the same day, **for
  BDR to confirm** (ask 33), since BDR confirmed version 12's cases. No earlier case's expect changes. Merge vectors
  version 15: `a-collection-removed-keeps-the-last-1000-other-way` (the
  twin of version 10's case, which fails “merging again writes nothing”
  under the old join) and
  `a-collection-an-id-only-one-copy-removed-goes-after-the-id-it-followed`
  with its twin (which the old join fails in one merge, R1, R3, R2 for
  R1, R2, R3). Code: `mergeCollection` in `desk-merge.mjs`, with
  `joinRemoved` moved above it. Docs: “Collections (kind 12),” merge step
  6, and “Clocks”; the apps' entry and ask 33. Status: built
  (2026-12-10), for BDR to confirm.
- **E322, wish: a note's formatted copy goes in the format before the
  freeze, and “Sort My Order by…” may be offered in the apps.** Two answers to
  BDR's #859 (`STUDY-DESK-FOR-THE-APPS.md`, the entry of 2026-12-12).
  **Ask 29** (E307): BVJ left the formatted copy's name and limit to BDR
  (“Defer Ask 29 to BDR,” 2026-12-10), and BDR named them in #859:
  `bodyHtml`, optional, on a note, in a collection Text's form, at most
  131,072 UTF-16 code units, counted as `body` is (twice
  `MAX_NOTE_BODY`). `body` stays the plain words and wins, a copy that
  would pass the limit isn't written, and no client writes one in
  version 1. Written into `STUDY-DESK-FORMAT.md`, “The kinds,” 2, and
  “How a length is counted,” which says outright that `bodyHtml` counts
  UTF-16 units, not code points as a text's `html` does. **The validator
  carries it untouched** (the website's choice): `validateRecord` checks
  nothing in `bodyHtml`, as with a note's old `footnote` and `n`, since
  no client writes or draws it, `body` holds the words either way, and a
  check would refuse the whole note, and on the website the reader's own
  edit to it (`planWrite` checks every save). A client that writes or
  draws the copy checks it then, as a text's `html` is, and shows `body`
  for a copy that fails (for BDR to confirm). Code: a comment in
  `validateRecord`'s note block. Test: `desk-records`, “ask 29” (a copy
  past the limit, out of the form, or not text passes; the 1 MB ceiling
  still holds; an edit to `body` keeps the copy, whose words then lose to
  `body`). **Ask 32's note**: BDR proposed that the apps may offer a
  one-time “Sort My Order by…” that writes `members` in the order shown,
  sets `arranged`, and moves `editedAt`, with no new field. **BVJ,
  2026-12-12: “859, ask 32 is fine.”** Where it puts headings and loose
  texts is still to be settled with the website before either builds it
  (BDR's words). Status: written (2026-12-12); the copy's check on
  drawing, for BDR to confirm.

- **E323, wording: a collection's orders named as the apps' Notebook names
  its sorts.** BDR's ask of 2026-12-11 (#861; `STUDY-DESK-FOR-THE-APPS.md`,
  “an ask from BDR: a collection's orders named as the apps' Notebook names
  its sorts”), after trying E320's orders in the iOS app. BVJ, 2026-12-12:
  “approve PR 861, and approve the four names,” then, with the reversal of
  E320's rename flagged, “Yes, build it.” **What was built:**
  1. **The switch is “Sort by”** (its group's name) and its choices are
     **Custom** (My order), **Book** (Bible order), **Entry type** (By
     type), and **Newest** (Recently added). Their order is the iOS
     app's, Custom, Newest, Book, Entry type (BVJ, 2026-12-12: “Match
     iOS”; E320's put Newest last).
  2. **The line under it** reads “3 headings and a text show when sorted by
     Custom.”, its “Custom” a press named “Sort by Custom.”
  3. **The undo bar**, after a move or an add from another order: “… moved.
     Now sorted by Custom, starting from Book.” (Custom not yet arranged),
     “… moved. Now sorted by Custom.” (arranged; it was “… moved in your
     order.”), and “It shows when sorted by Custom.”
  4. **The help page's** paragraphs on the orders, a kept text, and a drop
     use the new names.
  **“Newest” reverses E320's rename** (BVJ, 2026-12-10: “Recently added,”
  so that it isn't the Notebook's “Newest first,” which sorts by when a
  record was made; CT-04), approved with that flagged; the help page says
  it puts the last things added first. The stored values (`mine`, `bible`,
  `type`, `newest`) and the format are unchanged, and the format and the
  docs keep the names My order, Bible order, By type, and Recently added.
  **The Notebook takes the same words** (BVJ, 2026-12-12, once the
  above was built: “We should have the wording match on the site”): its
  order menu, in the Notebook's place and a chapter's Notebook tab, is
  “Sort by: Book ▾” or “Sort by: Newest ▾” (E238's “Bible order ▾” and
  “Newest first ▾”), and its count “128 kept, sorted by Book” (“in Bible
  order,” “newest first”). The button says “Sort by:” before the choice,
  since “Book ▾” beside Kind ▾ and Label ▾ would read as a filter by book;
  the menu's choices are the bare names, as the apps' are. Code: `SORTS`
  in `desk-notebook.mjs`, `drawSortButton` in `list-menus.js`; the help
  page's three sentences follow. **Its menu is Newest, then Book**, the iOS
  app's order (“Match iOS,” as for the switch), though a list still starts
  sorted by Book (`sortOf`, which an order it doesn't know falls back to).
  The collection's names now need 21.8em on one line (29.0em in
  OpenDyslexic; measured in the browser, the method checked against E320's
  27.7em and 39.1em), so they go one under another below 22.25em and 29.5em
  (`desk.css`; 28em and 39.5em before). Code: `ORDER_NAMES`, `nowCustom`,
  `intoMine`, and `hiddenLine` in `collection-view.js`; `hiddenWords` in
  `desk-collections.mjs`. Docs: `src/scripts/desk/collections/CLAUDE.md`
  (“Orders and kept texts,” “Rules this step settled”), the format's “The
  four orders,” `SITE-FEATHERBOA-BUILD.md`'s Q368 (overtaken), the ledger's
  CT-04, and the apps' entry. Status: built (2026-12-12).
- **E324, wish: a bookmark that stays put becomes a saved passage, a kind of
  its own.** BDR's #864 (`STUDY-DESK-FOR-THE-APPS.md`, “Saved and
  Bookmarks”), reviewed with BVJ on 2026-12-12. BDR and BVJ had agreed that
  day to split the two bookmarks: the one that moves keeps the name
  Bookmark, and the one that stays put becomes a saved one. #864 kept both
  in kind 4, told apart by `follow`. In review, Claude found that a shared
  kind still ties them (labels and a collection's rule match both, By type
  groups them, both merge by `placedAt` and `editedAt`, and the
  “Move as I read” switch turns one into the other). **BVJ, 2026-12-12:**
  “In this change, they would be two completely unrelated things”; “I
  don't think they should share bookmark as a kind. I think it needs a new
  kind”; the stay-put ones “would be saved verses”; “The saved verses
  should get the labels. Bookmarks (which move) should not. They can have
  a ‘name’ instead, which would be unique to each one”; and, after Claude
  set out that the limit protects only the menus, “No limit” (in place of
  six; BVJ had first said 20, then 10); and on whether two saved passages
  may share verses, “Yes, allow overlap.” **This settles a decision**: it
  replaces #864's “Nothing stored is renamed,” the 2026-12-01 decision
  that a bookmark has no name (E237), and the website's limit of six
  (E9). Written into `STUDY-DESK-FORMAT.md`, “Saved passages (kind 13) and
  bookmarks that move” (a new kind 13, `savedPassage` as a working name,
  with how old records read), with pointers from kind 4 and “Still open”;
  ask 34 and the entry of 2026-12-12 in the apps' file. **Claude's three
  rules for a bookmark's name, with BVJ's yes** (2026-12-12: “Confirm
  your three rules”), for BDR to confirm: names compared without regard
  to case or outer spaces, two bookmarks with one name after a merge both
  kept and never renamed by a client, and a nameless bookmark shown as
  “Bookmark” and a number. **Claude's Unsave rule, with BVJ's yes**
  (2026-12-12: “Confirm the Unsave rule too”), for BDR to confirm: a
  second saved passage with exactly the same verses is refused, and the
  selection menu offers Unsave there. **#864's ask 2, yes** (BVJ,
  2026-12-12: “Yes, use Save”): a pinned footnote's words become “Save,”
  “Unsave,” and “Saved footnotes” on all three, with `footnotePin`
  stored as before (the format's kind 11). **Adding a passage to a
  collection becomes part of Save** (BDR's ask, by text to BVJ the same
  day: that “add passage to collection” be “absorbed into the save
  verses/passage function”). BVJ: a saved passage goes in the Notebook
  and from there into one or more collections, and “It should also be
  possible to save a passage directly into both the notebook and a
  collection or just to a collection,” and from a collection's screen.
  **Planning the website's build the same day, BVJ took back “just to a
  collection”:** “Maybe it should always add to notebook, so it becomes
  not a question of ‘and/or’ but just notebook or both”; “90% of the
  time, the user probably won't want to add it to a collection. It
  shouldn't require picking a collection to use this”; and “Adding to a
  collection should not require interacting with the undo bar. It should
  be part of the menu itself. Also, there needs to be a label field
  option. Maybe Save passage should open a dialogue with these options
  laid out.” So a saved passage is always a kind 13 record in the
  Notebook, held in a collection by an `item`, and no client writes a
  new `passage` member; older ones are still read. With that the two are
  one thing, so the name went back to
  #864's: **BVJ, “Yes, saved passages”** (they were “saved verses” until
  then, chosen because a collection already holds a “Passage”). Kind 13
  gains an optional `verseCopy` and `verseCopyAsOf`, as a collection's
  passage has. **Claude's defaults, folded in with that yes, for BDR to
  confirm**: a collection's passage saved to the Notebook later becomes
  an `item` in its place; saving the same verses again reuses the saved
  passage; a collection holds a passage once, whichever shape; and
  Unsave deletes the record, so it leaves its collections as a deleted
  highlight does. Written into the format's “Saving a passage: always to
  the Notebook, and to collections if chosen.” The kind's name was
  BDR's to give; BDR kept `savedPassage` (2026-12-13, below).
  **Built on the website, 2026-12-12** (BVJ: “Let's start building,”
  ahead of BDR's yes; on `claude/featherboa-build`, so out of sight until
  Featherboa launches). The two kinds, the read of old records, the merge
  at vectors version 16, the menu's Save and Bookmark in the form BVJ chose
  from a mock (“Way B,” with its own Save button: “the Save button being
  included there and not just assuming a user knows it was already done
  … Clicking save should also close the menu”), the saved passage's Edit
  window with its labels and rules, named bookmarks, and the saved
  footnotes' words. Claude put six of its calls in the build to BVJ;
  **BVJ's answers, 2026-12-12**:
  1. **The menu's Save offers Q415's rule boxes too**: “The “Add every
     saved passage labeled X automatically” should be included from the
     beginning.” Under each ticked label, each collection's box; what is
     ticked is written with the saved passage, one Undo, and the bar says
     what the rule did. One planner (`desk-label-rules.mjs`) and one set
     of boxes (`label-rules.js`) serve the menu and the Edit window.
  2. **Yes**: a bookmark restored from the trash whose name another has
     taken comes back anyway, both kept, as a merge keeps them.
  3. **Yes**: a saved passage's pin is in the saved footnotes' green, not
     the mock's gold. And “make sure the glyph used for what is being used
     as bookmarks (the red ribbon) is the one from Lucide”: it was drawn by
     hand, and is now Lucide's `bookmark`, the menu's Bookmark button's
     own, red and filled, an outline while it rests.
  4. **Yes**: a saved passage's link no longer stops a follow.
  5. **No to saved passages sharing the bookmarks' switch**: “There should
     be no link whatsoever between saved passages and bookmarks.” They have
     a setting of their own (`lit-desk-saved`), which “Your marks” and H
     hide and show with the rest, and a passage saved while it is off says
     so with “Show saved passages.”
  6. **Yes**: building ahead of BDR's confirmation is fine.
  Claude's other calls stand unasked: a passage saved from the menu
  writes no `verseCopy` yet, and the verse number's name says “saved.”
  **Collections in Save, built 2026-12-12** (BVJ: “Yes, start PR B”):
  under the labels in the menu's Save and the Save window, a box for each
  collection that shows the passage and for the five changed last, “All
  12 collections,” and a “New collection” field; none starts ticked, and
  the Save writes the saved passage and each collection's `item` in one
  change, one Undo. The menu's “Add to collection…” row is gone; This
  verse's button is “Save…”, and a collection's Passage… (Add ▾, or a
  seam) opens the Save window with that collection ticked. A drop into a
  collection saves too. A collection holds a passage once, whichever
  shape. An older `passage` member's row has “Save to Notebook,” which
  saves it (carrying its words' copy as `verseCopy`) and puts the item in
  its place, one Undo; no client is asked to rewrite older members.
  **Saved footnotes take labels and collections, built 2026-12-13** (part
  C; BVJ, 2026-12-12: “Since saving passages and saving footnotes
  functions the same way, footnotes should be able to be added to
  collections and have labels, just like passages”). BVJ chose a footnote's
  pin opening the Save window (Collections; on a saved one its labels,
  their rule boxes, and Unsave) over a one-press save, and a rule per kind
  (“Add every saved footnote labeled Advent automatically,” `{ kind:
  "footnotePin", label }`) over one rule gathering both. A collection's
  Add ▾ has “Saved footnotes by label…”, and Manage labels… “Add all saved
  footnotes labeled Advent…” for a label on one. A saved footnote's row in
  the Notebook has Label… and its label chips; its own pin there still
  unsaves in one press. **Labels only once saved** (BVJ, 2026-12-13, as
  this was built: “labels should only display on footnotes that have been
  saved,” then “same with passages”): a first Save, of a passage or a
  footnote, shows Collections alone; “Saved,” Edit…, and a saved pin's
  window show the labels and their rules too. The format's “Saved footnotes
  take labels and collections” (kind 13's section) has the record side;
  the merge vectors are unchanged (a saved footnote merges whole, as
  before).
  **BDR's answers, 2026-12-13** (ask 34; `STUDY-DESK-FOR-THE-APPS.md`,
  that day's entry “BDR's answers to ask 34,” #874): yes to all five. The
  two kinds as written; the name `savedPassage`; Claude's three rules for
  a bookmark's `name`; overlapping saved passages and the Unsave rule; and
  saving always to the Notebook, to collections only if chosen, with
  Claude's four defaults (the apps stop writing new `passage` members).
  Yes too to part C, saved footnotes' labels and collections. How the iOS
  app's Save reaches collections and its “Where You Left Off” are the
  apps' own, recorded in that entry. The format's marks “for BDR to
  confirm” on all of it are taken off (#876). **Folded into the format's
  “The kinds” the same day**: kinds 4 and 13 hold the two shapes, kind
  4's old lines (the struck `label`, `follow`'s “absent otherwise,” the
  limit of six) are gone, kind 8 says which kinds take labels, kind 11
  its new words, and kind 12, “How a length is counted,” and the export
  files say what the website does (By type's groups, a rule's four kinds,
  an `item`'s kinds, no new `passage`, a bookmark's `name` at 40 code
  points, “Every saved passage labeled”). The kind's own section keeps
  why the two parted, saving a passage, saved footnotes' labels and
  collections, and how old records read. The Markdown file's “a
  bookmark's label too” comes back as an edit was wrong since 2026-12-01
  (only a note's words are read back) and is corrected.
  Status: built on the website; confirmed by BDR 2026-12-13.

- **E325, bug: Save's New label field takes no typing until Add is
  pressed.** BDR, 2026-12-13, in Study on the website, saving a passage:
  the label name field can't be typed into until Add is pressed. BDR:
  “the convention for those kinds of fields on the web and in apps is to
  type into them and then ‘Add’ adds them, rather than this problematic
  behavior of ‘add’ meaning ‘you may now add, and then hit this same
  button again for a different action.’” **Expected:** a click or tap in
  the field puts the cursor there; type a name, then Add (or Enter) adds
  it. Add is never pressed first.
  **Likely cause, for BVJ's Claude to confirm** (found by reading the
  code, not run): the selection menu `preventDefault`s every `mousedown`
  on its panel (`chapter-tools.js`, “Pressing a button would otherwise
  clear the selection”; the rule is in `src/scripts/CLAUDE.md`), and that
  also stops a press from focusing a text field inside it.
  `label-boxes.js`'s Add handler then calls `input.focus()`, which is why
  the field takes typing only after Add. If so, the same press misses
  Save's “New collection” field (`save-collections.js`) and a bookmark's
  Name (`actions.js`: it starts selected, but a click can't move the
  cursor in it), and any other field in that menu. One way: skip the
  `preventDefault` when the press lands on an `input`, `textarea`, or
  `select`, and keep it for buttons, so a button press still keeps the
  selection.
  **Confirmed** (BVJ's Claude, 2026-12-13): as BDR read it, and only in
  the panel a selection opens; the menu a verse number opens never held a
  press back, so its fields always took the cursor. **Fixed** that way
  (`takesTyping` in `chapter-tools.js`): a press on a text field, a
  textarea, or a select reaches it, and one on a button or a box is
  still held back. The fields show only after a button press, which
  keeps the panel open (`acting`) when the field takes the selection
  away. Save's New label and New collection and a bookmark's Name all
  take a click now (`test/desk-verse-actions-dom.test.js`).
  **Also** (BVJ asked, 2026-12-13): Save and Bookmark from a selection
  left the words selected once they closed the menu, unlike Highlight
  and Add to sheet. The panel opens again only when the selection
  changes, so those words selected again with no press (a script, as
  the check found) opened nothing; a new drag always did. Their choices
  now let go of the selection as they close the menu (`finish` in
  `actions.js`).
  Status: fixed on the website; for BDR to confirm.

- **E326, wish: a buttons audit; the bar of choices; a question in its
  button's place.** BDR, passed on by BVJ, 2026-12-19, with two
  screenshots (the account page's news “OK,” green words, and Study's
  bar with a filled “Review” and a plain “OK”): “May want to do a
  buttons audit. That green OK should be a button,” and “the Review-OK
  buttons should be centered, and the OK button some kind of alt-color
  button. And the banner should be both narrower+taller and slightly
  larger font. Maybe 2/3 as tall” (read as two thirds as wide). **BVJ's
  rule, the same day:** plain buttons are for tertiary buttons only,
  used only where filled or tinted isn't right, checked throughout
  Featherboa (`SITE-FEATHERBOA.md`, "Emphasis: four levels"). Later the
  same day: “The notice should replace the sign out button, not just be
  added under it. My instinct was to press that button to confirm, but
  it doesn't do anything now that the confirmation notice is up,” and of
  `/delete-account/`'s box, its buttons' formatting and “the words below
  the box are too close.”
  **Built:** the bar's second answer and its one-button Undo are tinted
  (`kit.css`); in every bar its words are a size up (the Margin size),
  and a bar of choices is narrower and taller (31rem at most, two thirds
  of its 46), its buttons centered under its words (`desk.css`). Study's
  other notification surfaces were surveyed: the undo bar is the only
  one, so its four bars of choices take all of it and its one-line
  bars the larger words and the tinted button. Two audits (Sonnet) listed
  every plain button by surface; those that were a box's one answer, a
  screen's second beside a filled one, or a question's Cancel beside its
  yes became tinted, across the site, the Sheets, Study, and the account
  pages. On the account pages a question takes its button's place
  (`askInPlace`, `ui.js`) and Cancel brings it back, with focus; a link
  there is a link with the kit's arrow on its own line, never in a row of
  buttons; “Delete account…” lines its words up with the heading; and the
  box on `/delete-account/` has room above and below. A scan of the
  site's pages found no other box with text crowded against it.
  **BVJ, later the same day, on what “tertiary” means** (the audit had
  read it as a row's third button): “If there's a main action, that's primary. There might be multiple
  other actions that are equally likely or relevant and they would all be
  secondary buttons if they are weighted equally. The tertiary buttons come
  into play when there is a third level of likelihood of use,” and “They
  would be laid out to visually show that hierarchy, so they might look like
  a row of primary, secondary, and tertiary, but that's not what decides it”. So a level is how likely a
  button is to be used. On PR #947, `confirmBox` takes Cancel's level from
  the question instead of counting its answers: signing out with the key on
  this browser alone keeps it plain, and signing out with changes unsent
  makes it tinted, waiting for them being as likely as backing up. The
  comments that gave a button's place as its reason give its likelihood.
  The other buttons the audit made plain by their place (the join
  screen's recovery code, Manage labels' Cancel, the link editor's and the
  Share dialog's) were judged again by likelihood and stay as built.
  Status: built on the website, for BVJ to see on the branch's preview.

- **E327, wish: room under buttons; a filled button where a view has a
  likeliest action.** BVJ, 2026-12-19, with a screenshot of the account's
  setup screen: “I found another place where there's not enough space,
  similar to how it was under some of the boxes. This time it's under the
  buttons. Check for that same issue featherboa-wide.” Then, with a
  screenshot of the home's “Sign out or delete” (a tinted Sign out, red
  words for Delete account…): “There's no primary button anywhere on the
  account page, so Sign out would be primary and delete would be
  secondary. Audit for this issue featherboa-wide.”
  **Built, the room:** words under a row of buttons stand at least
  `--space-3` from it, and `--space-4` where they start something new
  (`src/styles/CLAUDE.md`, "The kit"). The account's hints under a button
  row (`.account__create ~ .account__hint`, `.account__actions +
  .account__hint`), setup's two choices each a group (`.account__option`,
  `--space-5` apart), the Collective's line under its buttons
  (`.lsc-actions__hint`), the lists' empty lines under their head row,
  the Save choices' lead in a panel, and the Back up window's formats
  (`--space-3` apart). A scan of Featherboa's pages and Study's windows
  at 1024px found no other line under a button closer than 12px.
  **Built, the levels:** a new kit level, `kit-btn--danger-tinted`, red
  words on a red tint (8% at rest, 14% pointed at, 18% pressed, each
  holding 4.5:1 by day and by night; forced colors give it a
  `ButtonBorder` edge), for a delete as likely as the answers beside it,
  never filled (`SITE-FEATHERBOA.md`, "Emphasis: four levels"). The
  account's home and the basics: Sign out filled, Delete account… on the
  red tint (`KIT_KIND`'s `danger`, so the sign-out question's red button
  too); `/delete-account/`'s box keeps Sign out tinted, being for
  deleting. The Trash: Restore all filled, Empty trash… on the red tint.
  Manage labels: Add filled. The Back up window: “Download full backup”
  filled, stepping down to plain while a merge asks (`leadMerge`), so
  the merge's yes is the one filled button. Study's delete questions
  (`ask-in-place.js`): the yes on the red tint. The lists' Delete… while
  rows are chosen: on the red tint.
  **Left as they are, each judged by likelihood:** the sign-in screens
  (/account/ and /delete-account/'s box: AC-06 and AC-07, no filled
  button, the ways in equally likely), the podcast page's three
  platforms, the commercial check's two answers, the Notebook place (a
  tool surface of commands, its choice bar's Open already filled), and
  the note editor's and the change notice's Delete and a row's Rename or
  Delete in Manage labels (a level less likely, so plain red words or
  plain).
  Status: fixed (PR #954); the home's sections split in E328.
- **E328, wish: Sign out and deleting, two sections of the account's
  home.** BVJ, 2026-12-19, with a screenshot of E327's “Sign out or
  delete” (a filled Sign out, Delete account… on the red tint, and “What
  is deleted, and what stays”): “Let's separate Sign out from delete,
  making them two different sections.”
  **Built:** the home's last two sections are “Sign out” and “Delete your
  account” (`WORDS.signOutTitle`, and `WORDS.deleteTitle`, the name
  `/delete-account/`'s box already has), signing out's first, each a
  section as “Ways to sign in” is (`notebook.js`, `showHome`). Deleting's
  is hidden while a request to delete waits, since that request is said
  above with the account's other waiting request and the section would
  hold only its heading. The basics on a phone have no sections and were
  left as they were.
  Status: built on the website, for BVJ to see on the branch's preview.
- **E329, wording: the Greek tab's line names both moves.** BVJ,
  2026-12-19, with a screenshot of the line at the foot of the Greek tab
  before a word is chosen: change “Up and Down between verses” to “Up and
  Down move between verses,” then, the same day, the comma before “Up” to a
  semicolon. **Built:** the line reads “Select a word to see its dictionary
  entry. Left and Right move between words; Up and Down move between
  verses.” (`NO_WORD`, `tab-greek.js`).
  Status: built on the website, for BVJ to see on the branch's preview.
- **E330, wording: what a sign-in in its first seven days is told.** BVJ,
  2026-12-19, from the private beta's first try on `beta2027.litbible.net`,
  with a screenshot of the account's “Ways to sign in” after signing in
  again: change “You signed in here recently. To protect your Notebook, you
  can do this here after December 26, 2026, or now on a device you signed
  in on earlier.” to “You signed in on this device for the first time
  within the past seven days. To protect your Notebook, you can add more
  ways to sign in after December 26, 2026, or you can add more ways now on
  a device you used to sign in more than seven days ago.” (the date is
  worked out), then “Do it in all places.” **Built:** `newSessionWords`
  takes the step (`NEW_SESSION_STEPS`, `desk-account-words.mjs`), so each
  place says its own: the ways to sign in in BVJ's words, and on the same
  pattern “turn on end-to-end encryption … or you can do it now,” “approve
  a new device … or you can approve it now,” and “make a new recovery code
  … or you can make one now” (Claude's). A refusal from the service names
  no step (“do this … or you can do it now”); with no date the sentence
  says “once those seven days have passed” (Claude's). Deleting's
  `deleteWaitsNew` opens the same way, and the help page's “A new sign-in's
  first seven days” ends “A device you used to sign in more than seven
  days ago can.” The sentence was iOS's, taken by the website everywhere
  (`STUDY-DESK-FOR-THE-APPS.md`, 101's words), so the apps hear of the
  change. “This device” stands, though rule 22 of the account file keeps
  “this browser” for where the notebook is kept: the sentence is about
  signing in, and the words are BVJ's. **BVJ kept Claude's words for the
  other places** (2026-12-19: “Yes, keep them”).
  **Then “add or remove”** (BVJ, 2026-12-20, answering the apps' ask 59 in
  `STUDY-DESK-FOR-THE-APPS.md`): a new sign-in can't remove a way to sign
  in either, and “Ways to sign in” already hides Remove then, so the ways'
  step reads “add or remove ways to sign in after [date], or you can add or
  remove them now”; the heading stays “Ways to sign in.” BVJ: “Maybe the
  heading can stay the same, and have it say ‘add or remove’ instead of
  ‘add more,’” then, of the second half, “add or remove them now” in place
  of “add or remove ways now.” The help page already said “change your
  ways to sign in.”
  Status: done (PR #957, and the pull request answering ask 59).
- **E331, wording: the help page and the tours, brought up to date, with
  one verb each.** BVJ, 2026-12-21, on the review board of both: “Fix
  anything that's out of date,” “Collections should be its own part,” and
  “Press and click should be consolidated to press. If choose and select
  are just being used to mean ‘press’, then they should be consolidated
  too. ‘Select’ should be used if it means dragging to highlight and select
  a section of text, not if it means to press a button or link. ‘Choose’
  should only be used when it's about making a choice between options, not
  when it's just being used as a synonym for ‘press.’” **Built:**
  1. *The verbs*, on the help page (`/help` now, Q494; `/study/help` then)
     and in the three tours' cards
     (`desk-first-use.mjs`): a control, a key, a row, a word, a letter, or
     a verse number is pressed; words dragged over are selected, as Shift
     extends them; choosing is between options (a template, a color, the
     rows to act on). “Click” and “pick” are gone from both
     (`test/desk-help-page.test.js`). Quoted labels stay as the product
     has them (“Select,” “Choose all”).
  2. *Collections is a part of its own* (nine parts), after Sheets, in
     seven topics. `#collections` is its heading now, with “How collections
     work” right under it, so the links that say so still land there.
  3. *What was out of date*, each checked in the code: among them, the
     verse menu's “Add to collection…” (gone with E324), a press on a list's
     row choosing it (E286), a footnote's letter, the page's own footnote
     list (hidden where Study runs), what a print of selected words holds,
     where “Continue” shows, which passage moves pause a bookmark, a
     collection's things on sheets of their own, the Greek card's “Every
     place it appears,” where “Select” stands (E284), and the merge in the
     Back up window. The lines that say accounts are being tested wait for
     the launch (`account/CLAUDE.md`, rule 11).
  4. *Study's own messages* (BVJ, the same day, asked whether they should
     follow the rule: “Yes, fix them too”): 39 sentences, among them the
     verse menu's “Press another verse number to select a range” (a finger's
     still says “Tap”), the Greek tab's empty line (E329's, now “Press a word
     to see its dictionary entry”), the empty Notebook's “Press a verse number
     or select any words, then choose Note, Highlight, or Bookmark” (NX-13's),
     a passage's blanks, the Share dialog's, a backup's, and the account
     pages' (“press “Review””), then `/delete-account`'s steps (BVJ: “Yes,
     change it”). “Choose” stays where there is a choice: the
     pick windows, rows, a file, “Save as PDF” in the browser's print window,
     and where the key lives. The label checker holds it
     (`test/helpers/featherboa-labels.mjs`: `click`, `choose-button`). What's
     New's Greek line no longer promises “every place it appears” from the
     word's card, which “Find this word” searches for. Entries above quote
     the words as they were.
  5. *BVJ's words from the board* (2026-12-29, “Apply my choices from the
     board”), six paragraphs of the help page: the top of the page, the list
     of the study tools, two on labels, the sidebar, and the title row. BVJ's
     list of the tools opened “Study has five parts,” written before Q494; it
     opens “There are five” instead, and its line on the Greek is reworded.
     The two BVJ held to talk over (all your collections, and dragging search
     results) are in Claude's shorter versions (“Use both”), and those not
     reviewed yet are as they were.
  Status: built on the website, for BVJ to review on the board and the
  branch's preview.
- **E332, look: the Notebook's list beside the app's.** BVJ, 2026-12-28,
  with a picture of the app's Notebook and a recording of the website's on
  `beta2027.litbible.net`, one synced notebook in both: “Recommendations for
  improving the look of the site?”, then, of two bugs and seven changes
  shown with a picture, “Build it all.” (E331 is the help page's, in pull
  request #977.)
  **The two bugs.** (1) A long highlight ran on whole (Matthew 13:2–24, about
  36 lines) where every row's words stop at three: `highlightedWords`' swatch
  is an inline flex box, which a line clamp takes as one line however tall it
  is. The rule that made it inline named the Notebook tab's rows and This
  verse's, not this list's, nor a collection's rows beside a sheet, which had
  the same bug. (2) Rows showed over “43 kept, sorted by Book” as the list
  scrolled: a sticky row stops at its scroller's padding, 12px down, so it
  now carries that padding itself, as a panel's header does.
  **The seven changes** are in `SITE-FEATHERBOA.md`, “The rows, looked at
  again,” and what the build settled is in the queue (Q495).
  **Built:** `notebook-list.js` (`markFor`, `topFor`, `aboutFor`, `readNear`),
  `verse-words.js` (new: a saved passage's words from
  `public/search/chapters/`), `groupRecords`' `pinsInPlace`, a `command` line
  for `openListMenu`, and `drawBookmarkMark`, so a ribbon in the marks'
  column follows a follow as the line does. The chapter's Notebook tab, This
  verse, and the lists of sheets and collections look as they did.
  Found on the way: a printed Notebook held each row whole, so a long
  highlight, which prints in full, left half a page blank before it; a row
  now breaks across pages, its first line kept with its words.
  Status: built on the website, for BVJ to see on the branch's preview.
- **E333, look: the note markers are the app's.** BVJ, 2026-12-28, of E332's
  rows: “did all the icons come from Lucide?” All but the six note markers,
  which were drawn by hand for the website. Then: “I think the app's icons
  were taken from Lucide originally,” and, given access to the code, “Could
  they be from Google?” They are, on Android: `NoteType.kt` names Material
  Symbols (Rounded, drawn filled): `edit_note`, `error`, `help`,
  `favorite`, `lightbulb`, `local_fire_department`, each with a light and a
  dark shade. iOS's `NoteMarker.swift` names Apple's SF Symbols, whose
  license keeps them to Apple's platforms, in the same light shades but the
  heart's (`#B0184A` there, `#C2185B` on Android) and dark ones of its own.
  The website's were brighter than either, and one shade for both themes.
  Shown side by side, BVJ chose what was recommended: “Yes, change them.”
  **Built:** the five colored markers are Google's drawings in Android's
  shades, light and dark; paper always gets the light (`glyphs.js`,
  `.desk-marker--…` in `desk.css`). The plain note is Lucide's `text-pen`,
  the same picture as Android's in the outline the row's pin and pen have,
  and the Note button takes it in place of `sticky-note`
  (`build-icons.mjs`), so the button and its marker match everywhere: the
  verse menu, the selection panel, This verse, and the Greek tab. The
  colophon credits Google. The record format keeps a marker's name alone, so
  nothing in a notebook changes.
  Status: built on the website, for BVJ to see on the branch's preview.
- **E334, wish: an entry in the Notebook shows where it is in the text.**
  BVJ, 2026-12-28: “right now, on the Read pages, when the mouse is over a
  note icon, the text the note is anchored to gets shaded. That should happen
  when the mouse hovers over the notebook entry for that note, as well. Also,
  highlights, though it wouldn't be gray; it would be another way to emphasize
  it, like brightening or darkening the color or something.”
  **Built:** `row-point.js` hears the Notebook panel beside a chapter, the
  Notebook tab's rows and This verse's, and tells the margin and the
  highlights which record is pointed at. A note's words take the shade its
  icon gives them; a highlight is drawn with its own tint once more over
  itself, so it is the same color, stronger, by day and by night. Two others
  were drawn beside it: a deeper color turned the yellow brown by day, and a
  brighter one put white words on bright yellow by night. Both lights show
  while “Your marks” is off too, since they are then all that says where a
  mark is, and the keyboard's focus on a row does what the mouse does.
  **In Study too** (BVJ, 2026-12-28: “Yes, Study too”): the Notebook tab's
  rows, This verse's, and the Notebook's own list light their words in every
  LIT tab that shows the chapter. Those tabs have no margin of notes, so
  `highlights.js` shades a note's words there.
  Status: built on the website, for BVJ to see on the branch's preview.
- **E335, wish: a chosen row can be let go, and every row gets a tick box.**
  BVJ, 2026-12-28, of Study's Notebook: “Right now, I can select an item in
  the notebook by clicking on its card, but there's no way to unselect it. It
  should unselect on a subsequent click. Also, there should be a clearer way
  to select multiple. Right now a user has to find "select all" in the menu or
  use ctrl or shift to add additional items. Once one is selected, they should
  all get tick boxes. Once none are selected, the tick boxes should go away
  again.”
  **Built:** a click on a chosen row lets go of it and leaves the LIT tab
  where it is. While anything is chosen, every row has a tick box, which adds
  the row or takes it away; the last one gone, so are the boxes. Ctrl, Shift,
  the keys, “Choose all,” and “Clear choice” work as before.
  **Claude's choices, for BVJ to see:**
  - *Where the box is.* In the column the row's mark had, the mark moving
    beside the reference. A column of its own wrapped every row's words anew
    at the first click, a box under the mark stacked two pictures, and a box
    in the mark's place hid the markers. As built the words don't move; where
    a pane is narrow enough that a first line wraps, the row pressed stays
    under the pointer.
  - *A click beside the box.* With one row chosen, a click on another chooses
    that one in its place and takes the LIT tab to it, as before, since that
    is how the list is read. With several chosen, a click anywhere on a row
    adds it or takes it away, so one that misses a box loses none.
  - *Left alone:* “· Ctrl or Shift adds more” (Q437), and the lists of sheets
    and collections (E286), where a second click lets go of nothing and there
    are no boxes, but “Choose all” and “Clear” stand in view.
  Status: built on the website, for BVJ to see on the branch's preview.
- **E336, wish: “Add to sheet…” for the entries chosen in the Notebook.**
  BVJ, 2026-12-28, of why the Notebook's rows can be chosen together:
  “Multiple notebook items need it so that they can be added to sheets and
  collections en masse.” The Notebook had “Add to collection…” and no way to
  a sheet: entries went on one by one, dragged, or from a sheet's “From my
  notes….” Claude proposed the command, to add the entries to a sheet picked
  or to a new one; BVJ: “Yes, add it.”
  **Built:** “Add to sheet…” stands after “Add to collection…,” acts on
  every kind the Notebook lists, and opens a window of the reader's sheets,
  with “New sheet…” at its top. What is chosen goes on in one step, one undo
  for all of it, and the bar at the foot offers “Open sheet.” An entry
  becomes what it does when dragged onto a sheet (E302): a saved passage its
  verses, a highlight the words it marks, a note a Text part. What the sheet
  held already goes on again and the bar says so.
  **Claude's choices, for BVJ to see:**
  - *Order.* The entries go on in the list's order, not the order they were
    pressed in, after the sheet's last passage, where every way of adding
    from outside a sheet puts them.
  - *A new sheet's title is asked for*, as a new collection's name is, since
    a mix of entries has none of its own. One entry alone starts it as its
    reference.
  - *Where the row is narrow* “Add to sheet…” is the first command to move
    into More, being the newest; at a 1440 window all five show and “3
    chosen” gives way, as ST-76 has it. The count used to be squeezed to
    “3…” first; it now leaves whole.
  - *The entries stay chosen* after it, so the same ones can go into a
    collection next.
  Tick boxes in the lists that stand beside an open sheet, offered with this
  as a later step, are E337.
  Status: built on the website, for BVJ to see on the branch's preview.
- **E337, wish: tick boxes in a collection or another sheet open beside a
  sheet.** Claude had offered this after E336: “When you have a collection or
  another sheet open beside the sheet you're working on, you can select
  several items there to add, but only with Ctrl or Shift.” BVJ, 2026-12-28,
  quoting it: “Don't forget about this.”
  **Built:** the Notebook's way (E335), in both tabs. A click chooses an item
  and a second lets go of it. While any is chosen, every item that can go on
  the sheet has a tick box, and once several are chosen a click anywhere on
  one adds it or takes it away. Ctrl, Shift, the keys, a drag of what is
  chosen, “Clear,” and “Add to sheet” work as before; once they are added the
  choice, and so the boxes, are gone.
  **Claude's choices, for BVJ to see:**
  - *Where the box is.* Before the small line under the words (“John 3:16 ·
    Passage”), so it is beside the reference, as the Notebook's is. These rows
    keep no column at their left; a box there wrapped the words anew and
    made short rows a line taller at the first click. As built nothing moves.
  - *The open sheet's own row* in its collection has no box, since it can't go
    on itself.
  - *Left alone:* a collection beside the Notebook, where there is nothing to
    choose (E304), and the lists of all sheets and all collections (E286).
  **Also:** the tests that open Study waited a fixed 80 milliseconds for it to
  draw, and on a busy computer one read an empty page and failed (once, while
  E336 was checked). They wait until Study has drawn (`studyDrawn`,
  `test/helpers/browser-env.mjs`).
  Status: built on the website, for BVJ to see on the branch's preview.
- **E338, wish: labels are easier to find.** BDR's ask 63 passed on BVJ's
  wish, from testing Android 1.6, for a place that lists every label. BVJ,
  2026-12-29, told that “Manage labels…” is one: “yeah, that exists; it's
  just not quite the same as it is handled in the app, where it is
  prominent. It's possible on the site, just more buried.” Claude showed
  pictures of four ways; BVJ sent two of the Android app's screens (its
  Notebook opening with Collections and Labels as rows with counts, and its
  page of labels), then: “build the Labels row in the sidebar.”
  **Built:** “Labels” in Study's sidebar, after Collections, with its count,
  and in the header's Study menu. It opens a page of labels (`/study/?labels`)
  drawn as the list of collections is, each with how many saved passages and
  saved footnotes carry it. A label opens the Notebook with only those. “New
  label…,” Rename…, Add all to collection…, and Delete… are there, and the
  Manage labels window is gone; Label ▾'s last line and an old `#labels` link
  go to the page. The filter and the labels beside each reference are as they
  were, and nothing is added over the Notebook's list.
  **Claude's choices, for BVJ to see,** are in Q496
  (`SITE-FEATHERBOA-BUILD.md`): Delete… asks every time now, and takes several
  labels at once. The decision is in `SITE-FEATHERBOA.md`, "Labels in the
  sidebar."
  **Also:** a label asked for as the Notebook opens was dropped before the
  list had read it (`showLabel`); it waits now.
  Status: built on the website, for BVJ to see on the branch's preview.
- **E339, bug: a menu stays where it was when the window is resized.** Found
  by Claude while building E338; BVJ, 2026-12-29: “Fix it.” The Notebook's
  Kind ▾, Label ▾, and “Sort by” are placed once, under their button, so a
  scroll or a resize is meant to put them away (DK6-2). A resize threw
  instead: its target is the window, and the check for a scroll inside the
  menu took only a Node. In Chrome the menu stayed in six resizes of ten, up
  to about 400 pixels from its button; in the other four something else
  closed it. Every menu of `button-menu.js` had it: the chips'
  beside a passage, a sheet's Insert, a collection's Add, and the page of
  labels' too.
  **Fixed:** a resize closes it, whatever its target.
  `test/desk-button-menu-dom.test.js` holds it, with a `contains` as strict as
  a browser's, since happy-dom's isn't.
  Status: fixed on the website.

**Work sessions** (proposed by Claude, 2026-11-02; a grouping of the open
items above, not a decision. E4 is folded into E9, E10 is done on the
website, E3 is fixed.) `desk-page.js` is touched by E14, E15, E16, E17, E21
and E22, so those sessions run one after another; the Greek search work and
the two small bug fixes touch other files and can run alongside. Phase 3
finished on 2026-11-01, so what a release needs first is E8 and E20 (the
launch work), E9 (it changes what syncs), and the bugs E13, E22 and E23;
the rest is polish.

1. **Two independent bug fixes**: E13 (`SiteHeader.astro`) and E23
   (`scripture-refs.mjs`, reaches every reader). Small.
2. **Glyph and wording pass**: E18, E19, E21. Small. E19's My Notes button
   may be reworked by session 4.
3. **Bookmarks become one feature**: E9 (closing E4 and E10). **Done
   2026-11-02**, in one change: the record and its conversion (format doc,
   merge vectors version 3, a note to BDR's Claude), then the UI and copy.
   BVJ confirmed that a bookmark stays put unless "Move as I read" is on.
   Places is gone from My Notes, so session 4 starts from a My Notes with
   Continue reading above its list and no Places group. Awaiting BVJ's look
   on the judgment calls (2026-11-02 entry).
4. **One notes pane**: E17 with E22. **Done 2026-11-02**: one pane, "My
   Notes" (BVJ's name), with What I've kept's search, kind choice, count,
   chapter headings and labels folded in; the follow fix; saved layouts
   naming `kept` migrate to `mine`. BVJ approved the design on PR #435.
5. **The shared Print menu with a chapter picker**: E16. One piece of code
   for /desk and the Notebook; goes before 6, which opens it. **Done
   2026-11-02**: `desk/print-menu.js`, with the Notebook's two buttons
   folded into one "Print…" that opens it; BVJ approved the design.
6. **The page-title menu and the quick add-pane control**: E15 with E14.
   **Done 2026-11-02**: the title is the menu (Add pane, Layout, Print,
   Display options, the tour, Help), Aa moved into it, and Layout and Print left
   the bar; BVJ picked the design from a mock.
7. **Greek search**: 7a, decide E7 and build E11's small switch (**done
   2026-11-02**: E7 decided and built, #428; E11 built, #427); 7b, the
   E5 builder (mock first), **which also carries what is left open of E7
   and E11** (below) (**done 2026-11-02**: BVJ picked from a mock and took
   every recommendation; the builder, E11's two placements and E7's three
   calls are in one PR, awaiting BVJ's merge); 7c, E6, **moved to version
   2** (BVJ, 2026-11-03), so it is not a Phase 5 session. Independent of
   the panes; can run in parallel.
   **Carried into 7b** (both are in the search bar's commands window and
   its Greek surfaces, where the builder goes):
   - *E7 (looked at 2026-11-04; changes built, #463):* BVJ's look at the Greek tab on the preview (the focus move to
     "Back to the text", the header while results show, the reworded tour
     step); whether the parsing link stays in a word's details; where the
     word links' results show (kept in the tab for now; /search is the
     alternative); and E5's builder now living in the commands window
     alone, since the tab no longer opens it.
   - *E11 (looked at 2026-11-04; changes built, #463):* BVJ's look at the "My notes" checkbox on the preview (its look
     on /search's narrow row, the tray re-searching on a change); the tray
     shows it only when a Greek group renders, so a Greek search with no
     Greek hits has no switch there (placement to settle with the builder's
     layout); and (settled 2026-11-04) the LSC site's `/privacy` needs no
     sentence for `lit-desk-greek-notes`, since it stores no desk keys.
8. **Launch work**: 8a, E8's Reading arrangement and a way in that carries
   the passage (buildable now; **done 2026-11-02**, merged: Reading, `?place=` (moves the LIT pane only), the header link carrying the chapter; the
   whole-book option let go, BVJ); 8b (**done 2026-11-02**, looked at and
   merged 2026-11-04, #464), after 8a, the parts of E8 and E20 that
   stay behind the desk preview (BVJ, 2026-11-02): with the preview on,
   Study View's "Read View" button and the /read card become ways into /desk,
   while everyone else keeps Read View; and the dormant prep for launch (the
   `/read/<book>` redirect rules and the `#ch-N` and verse-anchor mapping, the
   saved-places change so a Read View "Continue reading" record reads as a
   Study View place, and tests for both), built but not switched on; 8c, at
   launch, the cutover itself: the redirects go live, Read View's code, copy
   and docs go, the last Read View commit is tagged (E20's rename to Chapter
   View was done in 8b's PR, BVJ 2026-11-02; 8c is blocked on the launch date). The Read View removal can't sit
   behind the preview, since `/read/<book>` is what every reader has today.
   E12 (the trash restore) is its own small session after 4: see work
   session 11.
9. **Two tours**: E24. **Done 2026-11-02.** Touched `tour.js` (the shared card
   moved to `tour-runner.js`), `first-use.js` and `desk-page.js`'s title menu,
   and added `desk-tour.js`.
10. **Pane drag behavior**: E25. **Built 2026-11-02** after BVJ chose from
    a list: swap on a drop in a pane's middle, steadier edge bands, a named
    drop box, and Move left, right, up, and down in a pane's menu. Touched
    `desk-page.js`, `desk-layout.mjs` and `desk.css`. BVJ kept all of it.
11. **The trash restore**: E12. **Built 2026-11-02.** A Trash section on the
    notebook page with Restore and Restore all, undoable like any change;
    the help page says so again. Touched `desk-notebook.mjs`,
    `desk-history.mjs`, `notebook-page.js`, `record-rows.js`, `desk.css`,
    the help page, and added `trash-list.js`. No record-format change.
12. **Verse numbers off** (BVJ, 2026-11-05): E29. Chapter headings go with the
    numbers where chapters run together (the LIT pane, as Read View does), not on
    Chapter View's own pages, and the LIT pane's location field follows the verse at the
    reading line though the markers are hidden. **Built 2026-11-06** (see 13). Shared
    `lit-pane.js` with E28, so run it before or after that session, not beside it.
13. **BVJ's pass of 2026-11-05** (E30 to E50; Claude's grouping, not a decision).
    Sessions that touch the same files run one after another. **Built
    2026-11-06, one branch (`claude/desk-phase5-e29-e48`), awaiting BVJ's
    look**: session 12 (E29), a (E30, E32, E42), b's E44 to E48, c (E34, E35),
    d's E36 and e (E31). E28 with E41 is built on its own branch
    (`claude/desk-phase5-e28`, 2026-11-06), awaiting BVJ's look, and so is
    E37's phase A (Save as a document, on the same branch), and f (E39, E40,
    after BVJ's look at a mock), and g's E43 and E49 (decided from a mock).
    E50 is built too (decided from a mock), and so is E37's phase B (slides,
    decided by BVJ the same day), and so is E53 (the Book Intro pane, decided
    by BVJ the same day). BVJ settled E33 (at
    8c), E36's banner wording, E38 (asked BDR) and E9's two leftovers on
    2026-11-06.
    a. *Small wording and glyph fixes*: E30 (`desk.css`), E32 (the notebook
       group's heading), E42 (`glyphs.js`). E36 joins session d.
    b. *Bookmark dialog and following*: E44, E45, E46, E47, then E48 (the copy,
       once E44 and E47 are settled). `bookmark-form.js`, `bookmark-stop.js`,
       `desk-bookmarks.mjs`, `move-redraw.js`. Then **E28** (with E41), which
       shares `lit-pane.js` with E29 and E35.
    c. *LIT pane and Search pane links*: E34, E35. `lit-pane.js` and
       `search-pane.js`; run with or after E29 and E28, not beside them.
    d. *Sheet copy and files*: E36, E37 (design first). `sheet-page.js`,
       `sheet-word.js`, `desk-sheet-copy.mjs`, `desk-present.mjs`.
    e. *Finding the commands*: E31. The search bar's tray, /search and the
       Settings tab; touches `searchbar.js`/`search.js` only to dispatch an
       event, per the rule that desk code stays out of them.
    f. *The verse menu and selection panel*: E39 and E40 together (shared code
       and a shared flyout), after a mock. `panel-pieces.js`,
       `chapter-tools.js`, `desk/actions.js`.
    g. *Layout and chrome*: E49 and E50, mock first, at the real widths; E43
       (a title-menu line in `desk-page.js`, so after anything else in that
       file).
14. **BVJ's pass of 2026-11-12** (E111 to E131; Claude's grouping,
    2026-11-12, not a decision). Nothing waits on BVJ (E113's last
    answers, 2026-11-13). Wave 1
    (a to d) is #563 to #567; wave 2 (e to i, all but E113 and E131) is
    #569 to #571 and #573 to #575; wave 3 (j) is #577; wave 4 is k (#578, #579, #581, and #582) and l (#583).
    Shared files set the order; each group is its own branch.
    a. *Small and separate*: E123 (`search-core.js`, every reader), then
       E115 (`search-pane.js`); E121 (`my-sheets.js`), then E112
       (`desk/actions.js`).
    b. *Share image*: E111 (`chapter-tools.js`, every reader's menus), beside
       a; check the whole verse menu once both land.
    c. *My Notes*: E118, then E119 (`tab-mine.js`, `desk.css`).
    d. *Pages without the panel*: E124 (`desk-frame.js`, `Layout.astro`'s
       pre-paint script, `global.css`, the first stage).
    e. *Sharing a sheet*: E122, what a participant link holds first (with the
       answer key; the format doc), then the dialog's words.
    f. *Buttons, and search to a sheet*: E126 with E116 and E117, mocks
       first (a button hierarchy for every pane kind; /search's checks and
       button; the pane's checks and where its sheet buttons sit). Built
       after a's E115 and
       E121 and after c and g, since it restyles buttons across `desk.css`
       (with `search-sheet.js`, `desk-search.css`, `search-pane.js`).
    g. *The intro pane's chart*: E120 (`desk-inert.mjs`), after c, since
       both touch `desk.css`.
    h. *Reading links and the reminder*: E114 after a's E123
       (`desk-layout.mjs`, `desk-page.js`, `search-core.js`, `searchbar.js`,
       `search.js`, `ReadMenu.astro`); E113 after its talk and two mocks (an
       undo-bar line; the Settings tab), then the build (`first-use.js`, the
       tab's dot in `desk-tab.css`, /desk's title menu).
    i. *A full desk*: E127 (`desk-layout.mjs`, `desk-page.js`,
       `desk-search-pane.mjs`, the undo bar), after wave 1 and before f's
       E117, whose “New sheet of N verses” opens a Sheets pane; after h's
       E114 too, which shares `desk-layout.mjs` and `desk-page.js`.
       E131 (the layout's undo bars and Ctrl+Z; `undo-bar.js`,
       `desk-page.js`, maybe `history.js`) after i, once BVJ picks a way.
    j. *Last*: E125, the help page, once the rest is built.
    k. *Wave 4* (BVJ's answers of 2026-11-13): E131's first way
       (`undo-bar.js`, `desk-page.js`), then E113 once its timing and words
       are settled, since both change the undo bar (`first-use.js`,
       `desk-first-use.mjs`, the panel's tabs and their dots, /desk's title
       menu, `export-import.js`, `notebook-page.js`, the privacy page's
       list); E128 beside them (`pages/sheets-page.css`, and any band like
       it on /desk, /notebook or /search); E129's survey, which reads and
       changes nothing, beside them too.
    l. *After k* (BVJ, 2026-11-13): Fable checks the help page and the
       tours against everything this pass changed (#563 to #577, and wave
       4), and updates them if needed. Done in #583: five corrections to the
       help page; the tours needed none, and all four ways in ran clean in
       Chrome at 1280 by 800. Found there, older than the pass: on /sheets
       the Sheets tour's editor steps put the card over the sheet's right
       edge, hiding the minutes box and × (step 3) and the form's Add button
       (step 4), since the page leaves no room beside its column.
       **Decided** (BVJ, 2026-11-13, taking all five of Claude's
       recommendations), built in #583 too: a tour starting closes a bar that
       stays (the layout's Undo, the reminder) without answering it; the
       templates step keeps “New sheet” though the button reads “Cancel”
       while they are open; “chapter page” reads “Scripture page” in the
       reminder's “turned off” line and the Sheets tour's passage step; the
       help page's E131 sentence stays; and on /sheets the parts and passage
       steps' cards go above what they point at (`tight`).

Parked: E1 and E2 wait on the N8 hold (`claude/desk-1d-hidden`).
Suggested order: 1, 2 and 7a together; then 3, 4, 5, 6; then 8a and 8b, and
8c at launch.

**Fixed**

- **E224, bug: the panes never quite fill the window on /desk.** BVJ,
  2026-11-22: since the command row went above the panes (E68), no scroll
  position showed the panes with a gutter above and below and neither the
  row's foot nor the license band. `fitHeight` grew the panes as the page
  scrolled, but they scrolled away with it, so they matched the window for one
  pixel of scroll. Now `.desk-ws__panes` is `position: sticky` at the gutter
  (16px) and `.desk-ws::after` is 40px of room after it (a sticky box moves
  only as far as its parent has room after it; padding and a bottom margin
  don't count, which a first try found out), so they hold there for about
  36px of scroll with the row gone, then move up to the notice as before.
  Checked on the live page by injecting the same rules. Status: fixed.
- **E3, bug: My Notes and Places overwrote each other's list** in the
  Notebook. Fixed in 2dbab04 (2026-10-15).

**Build notes without an E entry (moved from the desk's CLAUDE.md, 2026-11-07)**

Narrative that sat in the desk's CLAUDE.md beside a rule and belongs to no
single E number. The rule stays there; the story is here.

- *The build dates of phases 1d, 1f, 1h, 2a, 2b, 2c, 3c to 3g, 3i, 3j, 3k and
  3m* (2026-10-12 to 2026-11-01) are in STUDY-DESK.md, "Order of work". The
  Records table once listed them in its first row.
- *Rule 3, the Notebook's place in the margin:* the first build (BVJ,
  2026-10-06) pushed the whole page left, which is why the panel now fills the
  margin and moves the column only as far as needed.
- *The LIT pane parks far chapters* (DK-15). Measured on /desk with all 211
  chapters: re-layout 520 ms down to 15 ms, scrolling 42 ms a frame down to 7.
  The rule in CLAUDE.md keeps the reason `content-visibility` was not enough.
- *A pane's scroller must be positioned.* The Greek's was fixed in #354, the
  Sheet's on 2026-11-04, and `.desk-pane__body` carries it as a guard.
- *Bookmarks, `followStep`'s "last place this page heard":* the bug was found on
  2026-11-04 testing "Move it here" (a page landing on a far verse reports
  twice before the first judgment).
- *Sharing a sheet (S8):* checked against the real analytics beacon on
  2026-10-20, its `location` came without the fragment. The navigation timing
  entry's `name` still held the original address and the beacon did not send
  it; recheck if the beacon starts sending timing names.
- *E22, My Notes' follow:* before the `followTarget` change the pane stayed
  where it was in a chapter with nothing kept, which read as not following
  (the entry above has the full account).

## Bookmarks: the long account (moved from the desk CLAUDE.md, 2026-11-08, LG6-1)

The rules are condensed in `src/scripts/desk/CLAUDE.md` (rule 13, "Bookmarks, and Continue reading"); this is the text it had before the trim, kept for the stories and the exact wording of the reasons.

     - **Bookmarks, and Continue reading** (`desk-bookmarks.mjs`,
       `desk-bookmark-change.mjs`, `desk/bookmark-follow.js`,
       `desk/bookmark-form.js`, `desk/continue-reading.js`; STUDY-DESK-FIXES.md E9).
       **There is one feature, Bookmarks, and no Places** (BVJ, 2026-10-22; the
       word "ribbon" is for the note marker alone, E10). A `bookmark` record is
       a verse, an optional `label` (its name, up to 40 characters, not
       unique) and an optional `follow: true` ("Move as I read"), **with two
       stamps beside `modified`, `placedAt` for its place and `editedAt` for
       everything else** (`BOOKMARK_PLACE_FIELDS`; `createRecord` and
       `editRecord` keep them, and the merge takes each group from the copy
       whose stamp is newer, DI3-3), so a write of a bookmark goes through
       `editRecord`, never a spread, and the follower writes the place
       group alone. **A bookmark
       stays on its verse unless that switch is on** (BVJ, 2026-11-02). The old
       ribbon, a `place` with `ribbon: true`, is read as a bookmark that
       follows by `migrateRecord` (same id, `name` to `label`), so nothing else
       knows the old shape; the website never writes a `place`. A bookmark is a
       row in the ordinary My Notes list and the notebook page's: its reference,
       its name right under it, then a line "Bookmark · Stays put" / "Moves" /
       "Following" (`bookmarkState`, bookmark-follow.js: following is this tab's
       flag; one short word each so the line never wraps in the narrow list,
       with the fuller sentence as hover text; the words are an Opus agent's,
       who advised against "Smart" and "Static", BVJ 2026-11-04), and **Edit** (`bookmark-form.js`:
       the verse, the name and the switch). **The form moves a bookmark to
       another verse** (E46, 2026-11-05): a Verse field read as the Go to
       passage field reads one (`parseReference`, then `bookmarkPlace`: a range
       keeps its first verse, a chapter alone is verse 1, a verse past the
       chapter's last is refused), sent only when the reader changed it, so a
       move the follower made meanwhile is kept. It is the same one
       `store.change` (`planBookmarkEdit`), an ordinary undoable edit, refused
       with "John 3:5 already has a bookmark that stays put" when the verse
       holds one of its kind (`roomAt`, `kindTakenAt`; the switch locks for the
       typed verse as for its own), and it writes `verse`, `endVerse` and
       `contentVersion` as a new bookmark gets them; other fields (`from`
       included) are kept. Moving the bookmark this tab follows moves where it
       rests (`restedAt`), and the next report is judged from there. **"Start
       following now?"** (E47) shows under the switch while it is checked, and
       only when this tab could start it (not while it follows this one, not
       where the page doesn't follow the reader, not with six others moving);
       otherwise a line says which. Checked at Save, the bookmark is saved and
       then followed (`followBookmark`), even when nothing else changed, so a
       new bookmark from the verse menu starts following with its first Save.
       The verse menu lists "Edit bookmark…" right after
       "Remove bookmark" once the verse has one, and **pressing "Bookmark" opens
       that form at once** (BVJ, 2026-11-04; closing it leaves a plain bookmark).
       **A moving bookmark's margin mark jumps rather than glides**: its writes
       are quiet (QUIET_KINDS), and the margin and Read View's marks (and on
       /desk the My Notes and This verse rows and the verse numbers' names,
       E28) redraw once
       2.5 seconds after the last move (`redrawAfterMove`, move-redraw.js), so it
       catches up when the reading pauses; the follower writes at most every 2
       seconds (`MOVE_EVERY_MS`), and the settle must stay longer than that gap
       or steady scrolling redraws between writes. A move is a record write that syncs
       (E45), so tell BDR if the write gap changes. "Add bookmark" in the verse menu and the
       selection panel stays one press. **At most six bookmarks move at once** (plain ones are not
       counted); the limit and the write are one `store.change`
       (`planBookmarkEdit`, BA102), so a bookmark deleted meanwhile is reported,
       not brought back. **"Continue reading" is the one place that isn't a
       bookmark**: `lit_last_read` (last-read.js), never a record, shown with no
       bookmark mark by `continue-reading.js` above My Notes' list and first on
       the notebook page, and left out of My Notes while it names what is on
       screen (`continueIsHere`; Audit 4, FU4-2). Read View's per-book places and other clients' places
       aren't listed. `last-read.js` dispatches `lit:last-read` on every save
       (nothing hears it unless the desk is on). **The C25 rule**: following a
       moving bookmark's link (from either list) sets
       `sessionStorage['lit-desk-follow']`, and while the reader stays in that
       book in that tab the bookmark follows them (written without an undo
       entry, as `bookmarkMove`); a page outside the book clears it, the shell's
       `initBookmarkFollow` in a book and `desk-gate.js` on every page without
       the shell but /desk (BA101, E28). **A bookmark moves only to where this page says the
       reader is**: `pageLastRead()` and the `lit:last-read` event, never
       `lit_last_read` in storage, which every tab shares and an earlier page
       left (BA99, BA100). Following a link forgets where the reader was, and a
       link to another page stops the page it leaves from moving the bookmark.
       **Following a bookmark that stays put stops the moving one** (BVJ,
       2026-11-04: it kept following and would have moved to the new place):
       a plain click on any bookmark's link in either list either takes over
       (`followBookmark`) or clears the flag (`stopFollowing`), and every row's
       line redraws (`syncBookmarkLines`).
       **A follow pauses rather than ends** (BVJ, 2026-11-04, after an Opus
       design pass). The flag is `{ id, bookKey, tab, paused?, since?, told? }`.
       Each report of where the reader is goes through `followStep`
       (desk-bookmarks.mjs): within a chapter of where the bookmark sits (or of
       the last place this page heard, for Read View's long scroll) it moves; a
       far chapter, or another book (Matthew 28 to Mark 1 included), pauses it
       where it was, and the reader is told once, in the undo bar, with "Move it
       here" (`showPausedBar`; the move is an ordinary undoable edit and may cross
       books); reading on from the bookmark resumes it. **The "last place this page heard"
       that `followStep` allows for Read View's long scroll is the last report
       the follower accepted**, set when a report is judged and never as it
       arrives: a page that lands on a far verse (a link to `/luke-1/#v1`)
       reports twice before the first judgment, and the second would count the
       first as reading and move the bookmark instead of pausing it. Pages outside the book
       (/search, /notebook) pause it too (`desk-gate.js`), and a pause
       ends after 12 hours (`PAUSE_EXPIRES_MS`; a restored tab keeps its session
       storage). Rows say Following, Paused, Moves or Stays put.
       **A following or paused bookmark rests at its verse and does not belong
       to it** (`restingId`): the verse menu leaves it out of Remove and offers
       "Leave it here" and Edit, and a verse holds **one bookmark that stays put
       and one that moves** (`followChoices`, `planBookmark`; Edit and the form
       lock "Move as I read" at the kind the verse lacks). Its mark is the red
       outline; a bookmark that moves and isn't followed is solid red, and one
       that stays put is gold (`bookmark-mark.js`). **The rows carry the same
       colors** (E28; BVJ, 2026-11-06): `drawBookmarkLine` starts each
       bookmark's state line with the glyph in its look (`bookmarkLook`, which
       `markLook` reads too), in My Notes, This verse and the notebook page.
       A follow that ends on a verse
       already holding a bookmark of its kind is tolerated.
       **On /desk the leading LIT pane is the reader** (E28; BVJ, 2026-11-06):
       `desk-lead.js` runs the follower with `page: DESK_PAGE`, `place` and
       `panes`, and after every `commit` reports the leading pane's place and
       its id (`hear`). **The follow keeps to its own pane** (E153; BVJ,
       2026-11-18): the flag's `pane` is the leading LIT pane when the follow
       starts or /desk opens, and a report from any other LIT pane pauses it,
       with the bar, and never moves or resumes it (`followStep`'s
       `otherPane`). Reading on in its own pane resumes it; a pane that has
       closed gives way to the one leading; any other page drops `pane`. The
       opening place, a restore and the tour report nothing, and
       `lit:last-read` isn't heard there. "Move it here" takes the leading
       pane's place at the press, and that pane becomes the follow's own.
       The pause bar is the ordinary undo bar, outside the panes.
       **The verse menu and the selection panel group a verse's bookmarks in a
       "Bookmark ▸" flyout** once it holds any (BVJ, 2026-11-04): Remove and Edit
       (`Remove bookmark “Advent”`, the name cut at 14 characters, the full name the
       accessible name), Add a bookmark that moves or stays put, and for the resting
       one "Leave it here". A verse with none keeps the one-press "Bookmark", and a
       finger's chips stay flat. **The flyout is shared code since E39** (BVJ,
       2026-11-06): `flyoutRow` in `src/scripts/panel-flyout.js`, styled by
       `.lit-flyout*` in `global.css`, also builds every reader's "Copy text ▸" and
       "Share ▸" rows and this file's "Print ▸" (rule 19). Desk code imports it;
       shared code never imports desk code. Its behavior is
       described in `src/scripts/CLAUDE.md`, "One set of actions, two ways in".
       **"Stop following" and "Start following" are one
       quiet link** (BVJ, 2026-11-04 and E44, 2026-11-05; `bookmark-stop.js`,
       `drawFollowLink`) under the state line of every bookmark with "Move as I
       read" on, its label swapping with this tab's flag; not an On/Off switch,
       since a follow is the tab's and the switch is the record's. In the verse
       menu a moving bookmark has "Start following" beside "Edit bookmark…",
       and the resting one's "Leave it here" is the stop. Stopping clears the
       flag only: the bookmark stays where it last was with "Move as I read"
       still on. Starting is `followBookmark` with no link, as opening it from
       the list is apart from the navigation: the next report of where the
       reader is decides (reading on from it moves it, anywhere else pauses it
       with "Move it here"). It is offered only where the page follows the
       reader (`followsHere`), so /notebook shows the stop alone.
       **Every way the flag drops redraws the rows**
       (`dropFlag`: another tab took it, it was deleted or turned off, a
       back-forward restore), turning the switch off in the form stops it at
       once, a Back or reload doesn't write verse 1 over the bookmark before
       the scroll is restored, and a restored page reports its own last place
       (`pageshow`). A row opened in place on a page that doesn't follow the
       reader never starts a follow (`followsHere`); on /desk a moving
       bookmark's row moves the leading LIT pane to it and then starts the
       follow with no link (`tab-mine.js`), so the jump isn't taken as leaving
       the page. **The Show menu splits bookmarks** into "Bookmarks that move" and "Bookmarks
       that stay put" once a list holds both (BVJ, 2026-11-04;
       `BOOKMARK_MOVES`/`BOOKMARK_STAYS`, `kindsPresent` and `filterRecords`, in
       both lists), and **a search's count names the kind when every notebook
       hit is one** ("1 bookmark match"; `matchNouns`, else "notebook match"); the
       group is always headed "My notebook", whatever it holds (E32;
       `NOTEBOOK_GROUP_TITLE`; the tray, /search and the Search pane).
       **A bookmark found in a notebook search opens like its row**
       (`openAsBookmark`, notebook-search.js: follow, or stop what was moving).
       **Known and accepted** (BVJ, 2026-11-04, from an Opus audit):
       /notebook and /search clear the flag, so Back into the book doesn't
       resume it (the row's label shows the state); a move overtakes Undo of an
       earlier edit once the reader has read on (`desk-history.mjs`'s overtaken
       rule), and Delete then Undo resumes following only if they haven't
       scrolled since; and the last move before the tab closes can be lost,
       since Chrome drops a read-then-write made as a page closes (BA72).
       **One tab follows a bookmark at a time** (BVJ's Duplicate tab check,
       2026-10-29): Duplicate tab copies session storage, so the flag carries
       the tab's token, and a page that loads with it asks on
       `FOLLOW_TAB_CHANNEL` whether a live page holds that token; an answer makes
       this tab the copy, which drops the flag. Following a link announces it,
       and any other tab following that bookmark stops (`loseFollow`). The
       follower's move is quiet on purpose: the margin mark isn't redrawn as it
       moves, and takes its new place at the next redraw.

## Details trimmed from the desk CLAUDE.md, 2026-11-18

Kept here so the desk doc could regain headroom for Collections (D13). Rules, decisions and reasons stayed in the doc; these are the build stories and code-level detail.

- **Launching, two-stage load (LG6-4).** Measured on `dist/john-3/` (gzipped, beyond the scripts a reading page already loads) on 2026-11-08: 14.6 KB with nothing kept and the Notebook minimized, the Display tray opened included; the shell’s closure about 138 KB once it opens.
- **Search pane (3m, E34, E53).** Class and function names the doc dropped: `.desk-search__link` (the rows the preview reads), `.desk-search__away` (the small link beside a passage row), `introMoveMessage`; “The book I’m reading” fixes the book when picked; a modified click on a row opens a tab. The pane also keeps nothing about a search, so a reload empties it.
- **Title menu and Add pane (E43, E68).** F11 full screen is invisible to the page, so "Exit full screen" shows only for one the menu entered; with a menu open in full screen the first Escape leaves full screen (accepted). A column is a full-height pane at the right edge, a row a full-width pane along the bottom. Both Add pane menus are `role="menu"` (arrows, Home and End pass over a disabled line, `menu-reasons.js`); in Add pane’s, Left or Escape steps back.
- **E109 (text size and spacing).** Until E109 only the LIT and Book Intro text and the Greek words followed the tray’s size or spacing. BVJ (2026-11-12): the size “affects some panes but not all,” then “Fix the line spacing and notebook panel.” In OpenDyslexic the panel header’s Study Desk link and minimize button left a 280px panel even before E109; at the largest size a 286px panes bar shortens the passage field and the My Notes chapter, as built.
- **Undo and writes (rule 11).** The close-time `writeNow` rule was tested 2026-10-27: Chrome keeps no other kind of write made while a page closes, and a read-then-write save, or one queued behind it, is lost. Entries are compared without `modified`, `client` and `deletedAt`, or nothing could be undone twice in a row.
- **Bookmarks (rule 13).** Longer account: the "Bookmarks: the long account" section above. Dropped wording: a move writes `verse`, `endVerse` and `contentVersion` as a new bookmark gets them; turning the switch off in the form stops a follow at once; Delete then Undo resumes following only if the reader has not scrolled since; the follower writes at most every 2 seconds and the settle must stay longer than that gap or steady scrolling redraws between writes.
- **Interleaf (N7).** Set aside by BVJ 2026-10-13; revert commit aacdc92.
- **N8.** Built and held on branches `claude/desk-1d-hidden` and `claude/desk-1d-search`; Phase 6 deletes them with the few lines that name the kind.
- **First use and tours.** The desk tour’s mid-tour reload was tested (BA33). The Sheets tour’s offer sits level with its pane’s foot. The menu’s own “Take the tour” item is always there.
- **Greek (rules 14 to 17).** `longEnoughForGreek` and the form-button `prefer` rule are unchanged. The first-paint rule: a stamp at first paint when the notebook floats and folds would have reflowed every chapter from 48 to 52. The Greek builder’s “Examples and all commands” opens when an error points at a command. Data format 3 detail: a lemmas shard entry is `[forms, flat, parses, others?]` with six numbers a word, `others` the words tagged with another Strong’s number by place, and a `text/` word carries the number as a tenth field (read by the tab’s Strong’s button). Glosses: STEPBible’s brief one (πίστις is “to believe in” in UBS’s commonest sense, “faith” there).
- **Pins (E49, E81).** Until E79 "Add a note" sat beside Pin and a `more` mode folded the two behind a "⋯"; until E81 a tight margin put Pin on the note’s line (`inline`).
- **Records table.** The audit rows once also gave commit hashes (Audit 1 `82af6a6`, 2 `a57e155d`, 3 `60af379e`, 4 `4a5b7c3c`, 5 `19e263e5`, 6 `5c9a31a6`, 7 `81937298`, 8 `15986b6e`), counts and appendix lists (each audit file has its own).
