# Build-time helpers (`src/lib/`)

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory. This directory is flat and serves several areas: `desk-*.mjs`, `anchor-core.mjs`, `greek-*.mjs` and `qr-svg.mjs` are the Study Desk's (read `src/scripts/desk/CLAUDE.md`), `alignment-gate.mjs` and `term-lens*.mjs` the alignment dataset's (read `src/data/alignment/CLAUDE.md`), and `chapter-html.ts` is the chapter render pipeline (read `src/data/chapters/CLAUDE.md`).

## Module map

```
  lib/               # Server-side build helpers: chapter-html.ts (the shared
                     #   scripture-HTML transform pipeline — prepareStudyParagraph
                     #   / prepareReadParagraph; both views wrap each verse in
                     #   a data-verse span), draft-chapters.mjs (single source
                     #   for indexed:false draft data, and for draft intros —
                     #   used by astro.config.mjs, the passage picker,
                     #   and the /about FAQ), claude-docs-guard.mjs
                     #   (keeps every CLAUDE.md out of the built site, for
                     #   astro.config.mjs and check:links: scripts/CLAUDE.md,
                     #   "Build Pipeline"),
                     #   csp-hashes.mjs (each built page's own script
                     #   policy, its inline scripts' hashes, written when
                     #   the build ends and checked by check:links:
                     #   public/CLAUDE.md, "Security headers / CSP"),
                     #   chapter-nav.mjs + chapter-nav-data.mjs (the one
                     #   Previous/Next rule, which steps over drafts and,
                     #   from a chapter, intros, and its build shell),
                     #   read-on.mjs (reading on, through a book for a
                     #   chapter's page and the New Testament for the LIT
                     #   tab: units with a run of drafts as one, prefixed ids,
                     #   the verse at the reading line, the progress line's
                     #   share; src/scripts/CLAUDE.md, "Reading on through a
                     #   book"), passage-picker.mjs (the passage
                     #   picker's books and what its field offers:
                     #   readTyping, pickerBooks, draftNote;
                     #   src/components/CLAUDE.md, "The passage picker"),
                     #   read-hold.mjs, line-search.mjs, and
                     #   picker-first.mjs (scripts written into a page,
                     #   which run before it is first drawn: the wait for
                     #   the part the crossfade arrives at, Search's place
                     #   on the line, and /read's Continue row and book)
                     #   with read-ahead.mjs (the list of the files a
                     #   chapter needs, for astro.config.mjs and
                     #   check:links), all in `src/layouts/CLAUDE.md`,
                     #   fetchPodcastEpisodes.ts +
                     #   podcast-feed-core.ts (shell/core split: the shell holds
                     #   the two imports Node can't resolve — the JSON overrides
                     #   and podcast-feed.xml?raw — so the core stays import-free
                     #   and `node --test` can reach it via type stripping. Keep
                     #   the core's TypeScript erasable or the tests go dark),
                     #   lsc-mark.mjs (see `src/styles/CLAUDE.md`,
                     #   "Brand colors, the emblem, and the LSC mark"),
                     #   scripture-refs.mjs + scripture-refs-data.mjs (the
                     #   render-time reference linker and its fs shell),
                     #   ref-text-verses.mjs (the verses a hand-written link
                     #   names in its words, for the reference preview),
                     #   sefaria-refs.mjs (the Hebrew Bible it links out to
                     #   Sefaria, and the English→Hebrew verse map),
                     #   ebible-refs.mjs (the apocrypha it links to eBible.org),
                     #   glossary-crossrefs.mjs, glossary-sort.mjs (the
                     #   glossary's A to Z, which skips a leading "The", "A"
                     #   or "An"; /glossary's sort and jump menu share
                     #   it), release-note-links.mjs +
                     #   release-note-linker.ts (see "Scripture references link
                     #   at render" in Conventions below), release-notes-view.mjs (how
                     #   /release-notes and its RSS feed present the JSON),
                     #   alignment-gate.mjs (the one display gate for the
                     #   alignment dataset), term-lens.mjs + term-lens-data.mjs
                     #   (the term lens and its fs shell), term-words.mjs
                     #   (which traditional word and Greek word stand behind
                     #   one key-term mark; the lens's card and the Study
                     #   Desk's sheets share it), go-deeper.mjs +
                     #   go-deeper-data.ts ("Go deeper" and its build shell),
                     #   verse-image.mjs (the design and typesetting behind
                     #   "Share image"), anchor-core.mjs + desk-*.mjs (the
                     #   Study Desk's pure modules: records, incl. the trash
                     #   record and footnote pins; the anchor text read off
                     #   the page; the wording comparison and the change
                     #   notice built on it (desk-change); the notebook's
                     #   write plans in desk-store-core; the sheet record,
                     #   its checks and its formatted-text sanitizer
                     #   (desk-sheet-format), the changes a sheet takes
                     #   (desk-sheets) and its passages (desk-sheet-passages),
                     #   the templates it starts from (desk-sheet-templates),
                     #   a search's or topic's passages (desk-sheet-gather),
                     #   what it takes from the notebook (desk-sheet-from-notes),
                     #   parts of another sheet put on it (desk-sheet-from-sheet),
                     #   sharing it by link or file (desk-sheet-share),
                     #   two tabs editing it (desk-sheet-tabs),
                     #   a chapter page's "Add to sheet" (desk-sheet-add,
                     #   and desk-pick, the filter of its "All sheets…"
                     #   window, which knows nothing of sheets),
                     #   how its page lies on the editor's desk (true size,
                     #   scaled, or reflowed: desk-sheet-page),
                     #   and its copies on paper (desk-sheet-copy, with
                     #   qr-svg.mjs, the one QR drawing), as a document
                     #   (desk-sheet-doc, the model Copy and the files
                     #   share; desk-doc-docx, desk-doc-odt, desk-doc-rtf,
                     #   over desk-zip), as slides (desk-slides, with
                     #   desk-slides-pptx and desk-slides-odp), and on a
                     #   screen for a room (desk-present);
                     #   the collection record and its checks
                     #   (desk-collection-format) and its model: the
                     #   changes it takes, its four orders, its ways in
                     #   and the highlight carry (desk-collections; see
                     #   src/scripts/desk/collections/CLAUDE.md);
                     #   merging two copies
                     #   of a notebook (desk-merge); the synced
                     #   notebook's encryption (desk-crypto: the
                     #   reference for STUDY-DESK-ENCRYPTION.md and the
                     #   code its test vectors are made from; WebCrypto
                     #   alone, no imports, every random input an
                     #   argument) and its sync with the notebook
                     #   service (desk-sync, the rules; desk-sync-engine,
                     #   the loop; desk-sync-link, what says a browser
                     #   is linked, which imports nothing;
                     #   desk-sync-status, the status line's words;
                     #   desk-notice, a notice from the service as a
                     #   client reads one, and the website's words
                     #   around it, which imports nothing; and
                     #   desk-sync-offline, telling a dead network from a
                     #   refusal; see
                     #   src/scripts/desk/sync/CLAUDE.md) and its account
                     #   (desk-passkey, a passkey's two ceremonies, which
                     #   imports nothing; desk-account-session, what needs
                     #   no key; desk-account, what touches the notebook's
                     #   key; desk-account-words, every word the account
                     #   pages say and the switch's key; and
                     #   desk-account-providers, the website's half of
                     #   Sign in with Apple and with Google; see
                     #   src/scripts/desk/account/CLAUDE.md);
                     #   the scrub a fetched
                     #   page's parts get before a pane imports them
                     #   (desk-inert); finding a pinned
                     #   footnote again (desk-footnotes); the notebook's
                     #   lists and files (desk-notebook, desk-export,
                     #   desk-labels), the Notebook's place (desk-notebook-place,
                     #   and desk-list-filters, the filters a chapter's
                     #   Notebook tab shares with it, and what an empty
                     #   list says)
                     #   and choosing rows, then acting (desk-choose,
                     #   and desk-list-choice, the commands of Study's
                     #   lists of sheets and collections, and
                     #   desk-label-list, its page of labels),
                     #   bookmarks (desk-bookmarks,
                     #   desk-bookmark-change), the
                     #   notebook search and commands
                     #   (desk-search, desk-commands) and first use
                     #   (desk-first-use); "Your marks," the one switch
                     #   over the notes', bookmarks', saved passages',
                     #   and highlights' settings (desk-marks); a
                     #   label's collection rules, written with a saved
                     #   passage (desk-label-rules); the Greek tab's helpers
                     #   (desk-greek) and a note started from its words
                     #   (desk-note-from-greek); Study's places, panes,
                     #   and tabs (desk-study: the model, the saved state
                     #   under the old layout's key, and the migration of
                     #   the old tree of split panes), the passages they show
                     #   (desk-passage), the search pane's rules
                     #   (desk-search-pane), and what each LIT pane's text
                     #   shows (desk-lit-marks; its corpus and text are
                     #   read-on.mjs)), greek-parse.mjs (MorphGNT's parsing
                     #   codes in words, shared with the phase 2 tool),
                     #   read-view-retirement.mjs (where Read View's old
                     #   addresses and saved places land on a chapter's
                     #   page; read/[book].astro's script runs it),
                     #   greek-detect.mjs (what runs before the Greek search
                     #   loads: telling a query is Greek, and the code
                     #   matching the Greek tab needs),
                     #   greek-search.mjs (searching the Greek: folding,
                     #   transliteration keys, matching; shared by both
                     #   search UIs, the Greek tab and build:greek),
                     #   search-language.mjs ("English | Greek," the
                     #   row that says which a search is in; its words and
                     #   keys, for the search box and Study's Search tab),
                     #   greek-translit.mjs (a Greek word in the
                     #   glossary's Latin letters, "logos," for the Greek
                     #   tab's card; search keeps its own keys),
                     #   greek-query.mjs (Greek search commands: parsing
                     #   and constructions, the readback, the commands
                     #   list) + greek-commands-ui.mjs (its pure UI helpers;
                     #   its import of desk-greek.mjs is the one deliberate
                     #   edge from shared code into a desk module, guarded by
                     #   test/desk-gate-imports.test.js)
                     #   + greek-builder.mjs (the commands window's menu
                     #   builder: the field read and written, what each
                     #   word's menus offer),
                     #   levenshtein.mjs, selection-end.mjs (where a
                     #   mouse selection of scripture ends when the drag
                     #   finishes off the text; chapter-tools.js),
                     #   footnote-head.mjs (what heads a footnote, E234:
                     #   the word its letter hangs on and its verse, read
                     #   from a chapter's HTML by the rule the Read page's
                     #   card uses in the browser; Home's note),
                     #   verse-actions.mjs (the one list the verse menu
                     #   and the selection panel build from, with
                     #   Copy's three choices (COPY_CHOICES), and how a
                     #   panel moves as its choices grow it;
                     #   `src/scripts/CLAUDE.md`, "One set of actions,
                     #   two ways in"),
                     #   osis.mjs (the OSIS book codes,
                     #   shared by chapter-html.ts and the export),
                     #   app-platform.mjs
                     #   (the one "is this a phone or tablet" test, read by
                     #   the desk's gate and "Share image"; and what
                     #   Study says there, its sentence and the two stores'
                     #   links, which /study and the account page use),
                     #   content-version.mjs (the build's content version,
                     #   stamped on <html> for desk records, and its build
                     #   time, for a sheet's "Text as of" day),
                     #   places.mjs (the header's four places, their menus'
                     #   rows, and which place and name a page has, and
                     #   whether its line lists the place's pages: the
                     #   header, the line under it, the footer and the menu
                     #   sheet draw from it), about-contents.mjs (what is
                     #   on /about, for its rail and its line;
                     #   `src/components/CLAUDE.md`, "The rail of what is
                     #   on the page") + news.mjs (the header's news
                     #   marks, empty until there is news) + launch.mjs
                     #   (a launch's words and set time, BVJ's, none yet:
                     #   the header's "Study · New," Home's band, and the
                     #   announcement window read it; all three in
                     #   `src/components/CLAUDE.md`), whats-new.mjs (the
                     #   What's New page's entries, written by hand;
                     #   `src/pages/CLAUDE.md`), phone-bars.mjs (the rule
                     #   by which a phone's two reading bars hide together
                     #   on a scroll down and come back on any scroll up;
                     #   `src/layouts/CLAUDE.md`), header-return.mjs (the
                     #   same rule for the header and the line under it on
                     #   every other page; `src/components/CLAUDE.md`),
                     #   display-tray.mjs (the
                     #   Display tray's markup and its settings' keys, pure;
                     #   `src/styles/CLAUDE.md`, "The Display tray"),
                     #   print-head.mjs (the printed page's running head
                     #   and footer as @page rules, with lit-credit.mjs's
                     #   LIT_CREDIT_LINE; `src/scripts/CLAUDE.md`,
                     #   "Printing and handouts"),
                     #   icons.mjs (Featherboa's one icon set, GENERATED by
                     #   `npm run build:icons` from lucide-static: icon(),
                     #   iconNode() for scripts, Icon.astro for pages, and
                     #   STANDALONE, the few that may stand alone;
                     #   `src/styles/CLAUDE.md`, "The kit"),
                     #   same-site-links.mjs (a link to litbible.net written
                     #   from the root, which SameSiteLinks.astro does to
                     #   the /apps mirror, so its links to the site's own
                     #   pages keep to a preview; `src/components/apps/CLAUDE.md`)
```

## Conventions

- **Scripture references link at render, never in the data.** Footnotes
  (Chapter View), book intros, article bodies, glossary bodies, and release-note
  descriptions are passed through `linkScriptureRefs` (`src/lib/scripture-refs.mjs`,
  pure and unit-tested; `scripture-refs-data.mjs` is its fs shell) as the page is
  built, so "Romans 2:24" becomes `<a class="sref" href="/romans-2/#v24">`, and
  "Deuteronomy 30:15" a `<a class="sefaria-ref">` to that verse on Sefaria. The
  chapter JSON, the intro files, `release-notes.json` and the glossary feed all
  keep their plain text, because the apps and the changelog read those. Five
  rules, each a decision rather than a limitation:
  1. **Explicit references only**: a book name or SBL abbreviation plus a
     chapter, verse or range, and list continuations after one ("John 3:35;
     5:20", "10:23, 33", "1 Corinthians 11 and 14"). Relative forms ("vv. 9–11",
     "verse 10", a bare "(1:20–25)") stay plain: one footnote is stored
     byte-identically in 1 Corinthians 12 and 14 and means chapter 14 in both, so
     the host chapter is not a safe assumption. A bare number after a semicolon
     is left alone too, since it could be a chapter or a verse. A book title
     set in italics links with its numbers (`<em>Sirach</em> 24`), the italics
     kept inside the link: the linker reads one run of text at a time, so it
     swaps a known title's tags for two private-use markers first and swaps
     them back after. The notes don't italicize book titles (owner,
     2026-09-28); this is for the next one that does.
  2. **Other scripture links out** (audit X14, owner 2026-09-28): the Hebrew
     Bible to Sefaria, the apocrypha to the World English Bible on eBible.org.
     - **Sefaria, in Hebrew numbering.** `src/lib/sefaria-refs.mjs` holds the
       books and the map, which is the whole job: the notes cite verses the
       English way (the owner cites psalms by English numbering only), Sefaria
       numbers them the Hebrew way, and the two part in 63 psalms (the heading
       is verse 1, so "Psalm 22:1" is Hebrew 22:2) and 63 other chapters ("Joel
       2:28" is Hebrew 3:1; the Decalogue's short commandments are one Hebrew
       verse). The map was derived by comparing verse counts across all 39
       books, then checked verse by verse against Sefaria's JPS 1917 text,
       which found Psalm 13: the same length in both, numbered differently. So
       **counts alone prove nothing, and the map changes only with the same
       text check**, never from memory. A range keeps its end, since Sefaria
       shows the passage, and a whole chapter the numbering moves links its
       exact Hebrew range ("Malachi 4" is Malachi 3:19–24).
       **Every link names its English: the 2023 JPS Tanakh: Gender-Sensitive
       Edition** (`ENGLISH_VERSION`, owner 2026-09-29), so a change to
       Sefaria's default can't change what readers meet. It was already the
       default and was kept, over the 1985 JPS, the 1917 JPS and the Koren
       Jerusalem Bible, as the closest to the LIT's inclusive commitments,
       knowing it parts from the LIT in places (Isaiah 53:12 has "sinners").
       bible.com's CEB was weighed the same day (English numbering, so no
       map) and declined: the owner would rather readers meet, and the site
       support, Sefaria. Every Sefaria version shares the Hebrew numbering,
       so swapping the version never touches the map.
     - **eBible.org for every apocryphal book** (`src/lib/ebible-refs.mjs`):
       public domain, a nonprofit site with no ads, numbered as English Bibles
       number these books, so no map. Sefaria was the first choice and was
       dropped for these: its English covers only parts of them (Wisdom stops
       at 2:3), translated from the Hebrew fragments and numbered differently
       in places. The verse counts were read from eBible's own pages, including
       the verses it leaves out as modern English Bibles do (Sirach 26:20–27).
       A range opens at its first verse, since eBible can't highlight a span.
       Sirach 30–36 is where English Bibles disagree with each other, so check
       a citation there against the page. 1 Enoch isn't in the WEB and stays
       plain.
  3. **A reference tagged with another translation stays plain** ("Mark 7:21–22
     ESV", "(John 12:16 NIV)"): it cites *that* wording, and linking it to the LIT
     text would misattribute the quotation (owner, 2026-09-27). The tag covers the
     whole list before it. "LIT" is ours and links normally. A Hebrew Bible
     reference that links out also stays plain when it names a text the other
     site doesn't show, after it ("Psalm 40:6 LXX", "Alter's Translation") or
     before it ("LXX Ps 51:4"), since that text's numbering or wording is the
     one being cited. A footnote that ties the verse to the Septuagint in a
     phrase counts the same (E23): "the Septuagint version of Psalm 40:6",
     "the Septuagint’s rendering of", "the Greek version (Septuagint) of",
     "in the Septuagint (Isaiah 24:20", "Psalm 51:4 (in the Septuagint".
     A phrase that names the Hebrew too still links ("the Hebrew and
     Septuagint versions of", "Hebrew and Septuagint (Greek translation) of"),
     so `QUALIFIER_BEHIND` wants a singular "version" (or "rendering", "text"…)
     and never a bare "of". Run the linker over every footnote naming the
     Septuagint before widening it.
  4. **A verse the page has no anchor for links the chapter** (a gap like Matthew
     17:21, or a draft), which is what keeps `check:links` green. That checker
     now resolves a range `#v16-18` when both ends exist, so it validates every
     link this writes. Links to draft chapters carry `data-draft`.
  5. **Existing links, `<code>`, and attributes are never touched**, so a
     hand-written article link keeps its own target.
  **A reader's own note is linked in a mode of its own**
  (`linkScriptureRefs(html, { mode: "note", hasVerse })`, called by
  `desk-chains.mjs`; BVJ, 2026-10-26, BA89 and BA94), since footnotes are typed
  carefully and notes aren't. Three things differ, and everything else above
  holds. **Lists are stricter**: a continuation links only when it is itself a
  chapter:verse, so "Romans 8:28, 3 reasons" and "8:28, 30" link 8:28 alone
  while "8:28, 9:1" and "8:28; 9:1" link both; and a verse `hasVerse` refuses
  links nothing, with the counts from `src/data/verse-counts.js` (the last
  verse number of every chapter, checked by `test/verse-counts.test.js`
  against the SBLGNT and the LIT), so "Luke 2:100" stays plain while a gap
  inside a chapter (Matthew 17:21) still lands on its chapter (rule 4).
  **Names are looser**: a New Testament book matches in any case and in the
  common short forms in `BOOK_SHORT_NAMES` (`src/data/books.js`, the one
  list the search bar's jump shares; "john 3:16", "Jn 3:16", "1Cor 13:4",
  "Revelations", "Ac 2:38"), a period may separate chapter and verse ("Gal 3.28"),
  and a name not written as the site writes it links only with a verse, so
  "mark 3 places" stays plain. Hebrew Bible and apocrypha names stay
  exact-case, since a lowercase "is 3:15" is a time, not Isaiah. The short-name
  set is confirmed (BVJ, 2026-10-29): one list for notes, sheets and the
  search bar's jump, so a short form one accepts the other does too. **A range into a later chapter keeps its end** on the
  link as `data-end` ("John 3:16–4:2" gets `4:2`, "Hebrews 6–9" gets `9`), which
  `citedRefs` reads to list the span chapter by chapter. Footnotes, intros,
  articles, the glossary and release notes keep the five rules exactly; the
  Study Desk's sheets (`sheetHtmlForShow`) read a sheet's own words in note
  mode, as a note's (BVJ, 2026-10-29), so a note copied onto a sheet links
  the same in both. The lookbehind that
  keeps "1 John" from matching as "John" bounds its whitespace run
  (`SP_BEHIND`, at most four), since an unbounded one stalled a note of 40,000
  spaces for 3.5 seconds (BA95); this holds in every mode. `QUALIFIER_BEHIND`
  is tested on at most `QUALIFIER_REACH` characters for the same reason
  (SEC-2): a longer phrase needs that number raised. **Never list `\u00a0`
  beside `\s` in a pattern**: `\s` holds it, and a repeated group offering it
  twice doubles the time with every nonbreaking space in a run.
  On `/glossary`, `linkGlossaryCrossRefs` also turns `the entry for “X”` into a
  jump to that entry, resolving X through the feed's own `normalizeLabel` so the
  page and iOS agree; the phrase itself ships verbatim (`src/content/CLAUDE.md`, "The glossary feed").
  Release-note rows that name an intro, a glossary entry or an article link by
  their fixed wording (`release-note-links.mjs`).
  **Previews** (`src/scripts/ref-preview.js`): hovering a reference with a mouse,
  or tapping one on a touch screen, shows its verses (up to six) in the shared
  floating panel with an "Open John 3 →" link. A mouse click and the keyboard
  still just follow the link. **While a panel the reader opened is up (a
  footnote, a note's popover, a verse menu), a reference hovered in its
  words or anywhere else previews over it, and it stays** (`showOver` in
  `lit-panel.js`; BVJ, 2026-12-05, who missed them: where Study runs, a
  computer reads a footnote in the margin, and the list at the chapter's
  foot, where its references previewed, is out of the flow; and a note's
  popover left open stopped the Notebook tab's references). Leaving the
  link closes the preview alone, Escape closes it first and the panel
  next, and a press in it is inside the panel. A finger's tap still opens
  the preview in the open panel's place. They read the per-chapter files `build:verses`
  writes, and apply to `a.sref`, the glossary's "Where it appears" lists, and
  hand-written scripture links in article bodies, never to navigation. A
  Sefaria or eBible link has no preview; it is an ordinary link to another site.
  **Where the verses come from**: the href's `#v6-10` when it has one. About
  fifty hand-written article links are `<a href="/romans-13">Romans 13:6-10
  LIT</a>` instead, a chapter target on purpose (rule 5 above). For those the
  preview reads the verses from the link's own words (`versesFromLinkText`,
  `src/lib/ref-text-verses.mjs`): a range, a list ("11, 14–17", shown with a
  "…" at the jump), a part letter, a range running into the next chapter. It
  never guesses: words naming another chapter than the href
  (`<a href="/mark-14">Mark 7:21-22 LIT</a>`, a typo in
  `jesus-says-everybody-poops`, still to be fixed by the owner) or no verse at
  all fall back to the first three. **This changes the preview only**: the
  link and the preview's "Open" link still go to the chapter's top, since a
  hand-written link keeps its own target. Anchoring those links (`#v6-10`) so
  the page lands on the verses too is a content call for the owner.
  `src/scripts/lit-panel.js` is the one panel all reader tools share (verse
  menu, footnote popover, selection panel, preview): one open at a time, closed
  by an outside click or Escape, save the one preview shown over it. A click inside the Study Desk's Notebook
  panel doesn't count as outside, and a panel is placed clear of it
  (`src/scripts/desk/CLAUDE.md`, "The Notebook panel sits in the right
  margin").
- **Every link that leaves the site opens in a new tab** (owner, 2026-10-01).
  For rendered bodies that is `openExternalLinks` in `src/lib/external-links.mjs`
  (pure, unit-tested), called from `linkRefs`, the one function footnotes,
  intros, articles, glossary bodies and release notes already pass through, so
  the Sefaria and eBible links get it too. It adds `target="_blank"` and
  `rel="noopener noreferrer"` to an absolute http(s) anchor on another host,
  extends an existing `rel` rather than replacing it, and leaves a link to
  litbible.net in full alone. The chapter JSON, intro files and articles keep
  their plain `<a href>`, since the apps read them and a `target` is a website
  decision. Anchors written by hand in `.astro` files can't pass through a
  string transform, so they carry the same two attributes in the markup; a
  new one needs them too. Check with a scan of built `dist/` HTML for an
  external anchor missing either. **The mark that says so is kit.css's**
  (`src/styles/CLAUDE.md`, "The kit"), and the punctuation after such a
  link comes before it: `holdNewTabTails`, run after `openExternalLinks` in
  `linkRefs` and in the Greek credit (`creditHtml`), wraps the link and the
  punctuation that follows it in `.newtab-tail` (BVJ, Checkpoint A, Q6). A
  hand-written anchor followed by punctuation takes the span itself.
  Notes and a sheet's copy call `openExternalLinks` alone.
- **"Go deeper" closes every published chapter** (audit X3, owner
  2026-09-28): `GoDeeper.astro`, right after Previous/Next and above the
  notes, with one row per kind that has something (Listen, Read, Key terms,
  Book), so a chapter never shows an empty row. A chapter's heading carries
  a "Go deeper" button that scrolls to it, and every chapter the page reads on
  into brings its own (WB-23). Where the Notebook panel runs (a computer from
  1100px), it and the footnote list leave the flow
  (WB-18, `reading-page.css`): the button opens This verse at "This
  chapter" instead, and the footnotes are the Notebook's Footnotes tab
  (WB-20, WB-28); both stay in the markup for printing, for readers without
  JavaScript, and for the desk, which reads them there. Under 1100px
  where Study isn't both leave the flow too and open as one sheet on a
  phone and a panel on a tablet, with a tab each (WB-21, WB-22;
  `go-deeper-sheet.js`, `src/scripts/CLAUDE.md`, "The phone's sheets and
  the tablet's panel"). Everything is worked out at
  build (`go-deeper-data.ts`, with the pure rules in `go-deeper.mjs`):
  - **Listen** takes the episodes whose **title** names the chapter
    (`episodeChapters` in `podcast-feed-core.ts`: "Matthew 14 & 15",
    "Matthew 16-18", "Hebrews 6b-9"; a dash after a verse is a verse range).
    Only a title naming no chapter falls back to the "Read the passage" link,
    since those links come from RedCircle as typed and three pointed at the
    wrong chapter until overrides fixed them. `inferReadLink` keeps its
    first-chapter contract for the podcast page. Episodes link out to Apple
    Podcasts, Spotify and YouTube, because the podcast page has no
    per-episode anchors.
  - **Read** takes the articles whose rendered body links the chapter,
    counting the render-time reference links (`a.sref`) as well as
    hand-written ones, newest first.
  - **Key terms** are the gated glossary terms, in the order the term lens
    first marks them, linking to `/glossary/#id`; **Book** is the intro,
    unless it is a draft.
  - **Two episodes and three articles show**; the rest wait behind an
    "N more" `<details>` (owner: a collapsing space, not a hard limit). It
    needs no JS and shifts nothing on load.
  The section is `data-pagefind-ignore`d and hidden in print.
- **The release notes page and its RSS feed only present that JSON** (the
  drafter that writes it is in `scripts/CLAUDE.md`, "Release notes are
  automated").
  `src/lib/release-notes-view.mjs` (pure, unit-tested) turns each change's
  `detail` into old text struck through beside the new, groups entries by
  month, and gives each entry an id; `src/scripts/release-notes.js` runs the
  page's filters. Three things to keep in step:
  1. **`parseDetail` restates the drafter's `detail` grammar** (`v. 21:` /
     `fn. bb (v. 37):` prefixes, `"old" → "new"`, `added "…"`,
     `removed "…"`, joined with `; `). A new shape in
     `release-notes-core.mjs` needs a matching rule there. It degrades rather
     than breaks: a detail that doesn't parse shows as written. Quoted text can
     contain straight quotes, so a quotation ends where the grammar allows,
     never at the first `"`.
  2. **Entry ids are permalinks** (`/release-notes/#2026-09-26`, used by the
     feed, Home's "Latest change," and Study's What's new). A second
     publish on one day gets `-2`,
     counted from the oldest entry so prepending never renumbers one.
  3. **The filters read a row's book from `location`, else from the
     description's leading label**, since older rows and intro and
     new-chapter rows carry no `location`. A description that stopped
     leading with the book label would drop out of the book filter.
  The feed carries the 20 most recent publishes. It is a website asset, never
  under `/api/`. The Study Desk's change notice reads the same JSON
  (`releaseNoteFor` in `src/lib/desk-change.mjs`) to date a change under a
  reader's mark, taking a `text_updated` row's verses from its description
  ("Luke 11:2, 20, 43–44, 47 — text updated"), so that wording is load-bearing
  there too.
