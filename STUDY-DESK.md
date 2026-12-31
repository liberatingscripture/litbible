# The LIT Study Desk

The complete record of the Study Desk as planned so far: what it is, every idea
with its status, every decision BVJ has made and why, the audit and how each
finding was settled, the account and sync work planned with BDR, and the
related projects that came out of it. **Nothing is released to readers**;
phases 1a to 1d, 1f, 1h, 2a to 2c, 3b to 3k and 3m are built behind a preview switch ("Where things stand").
This file exists so a future session can pick the work up without the
conversations that produced it.

**Read this before proposing, designing or building any part of the desk.**
Many ideas here were weighed and decided, some were declined, and the reasons
are recorded so they aren't re-argued.

## Where things stand (as of 2026-10-20)

- **Full Audit 1 (10/20/2026)** audited everything built, at commit
  `82af6a6`, and found 87 problems (BA1 to BA87): 4 high, 24 medium and 59
  low. BA32 is declined by BVJ, and the other 86 are planned in 20 phases,
  FA1-a to FA1-t, each sized for one session on a Pro account. Two more
  phases are the next audit: FA1-u (the code this one didn't reach) and
  FA1-v (real devices). The plan,
  and every finding with its fix, is `STUDY-DESK-AUDIT-1.md`. In short, see
  "Full Audit 1 (10/20/2026)" below. FA1-a to FA1-f are done (#370,
  #371, #372, #373, #374, #375); FA1-c changed the merge's clamp
  rule and the merge vectors (version 2), and FA1-d how undo and redo write
  trash records (BA7). FA1-e made "My default" a layout without a passage
  (BVJ, BA53; "Decisions", 2026-10-26). FA1-f built rule e's two guards
  (anchor vectors version 2) and brought the format into line with the
  code; what the apps should pick up is in the 2026-10-26 note for BDR's
  Claude under "One notebook, three homes". FA1-u, the follow-up audit,
  is done (2026-10-26): 58 findings, BA88 to BA145 (14 medium, 44 low).
  Areas 1 to 3 are in FA1-w to FA1-z and in FA1-k, FA1-r and FA1-t; areas
  4 to 6 in FA1-aa to FA1-ad and FA1-i. FA1-ab, which BVJ moved ahead of
  FA1-g, is done (#378): a sheet's change is now planned over the record
  read in the same transaction as the write, so two tabs on one sheet keep
  each other's edits (BA129), and a save that fails puts the part back and
  says why (BA128). FA1-g is done (#379): a shared link opened in a tab
  already on /sheets/ is moved out of the address on `popstate` too
  (BA78), a shared file opens its last data line, folded or not, and
  says when one is damaged (BA80, BA87), a participant share leaves out
  parts of unknown types (BA81), and opening a share drops its
  comparison copies (BA82). What the apps should pick up is in the
  format's "Sharing a sheet." FA1-h is done (#380): Bookmark saves one per
  verse and Remove bookmark takes every one there (BA16), "Hide my notes"
  hides notes in a footnote's popover (BA17), going to a note with the
  notes hidden marks its words (BA19), a note on a footnote is named as
  one and listed when it cites its own verse (BA20), and a drag ending
  over a desk window no longer selects the rest of the chapter (BA23; two
  calls for BVJ in "Decisions", 2026-10-27). FA1-i is done (#381): a template's
  first passage lands under its reading heading and the instruction to
  add one is ghost text that never prints (BA69, BA70; BVJ's calls in
  "Decisions", 2026-10-27), adding a passage again says so where it was
  added (BA75), a footnote that uses a short blanked word such as "God" is
  flagged (BA76), the Class session template reads "the leader's copy"
  (BA77), and "+ Passage" checks its verses (BA127). FA1-j is done (#382): a paste
  or a drop from Google Docs, Word or a web page keeps its headings, lists,
  bold and italic, and Word's lists come back as lists (BA68, BA71, BA73),
  typing just before a tab closes is kept (BA72), and Ctrl+Z on the
  formatting toolbar undoes the typing rather than the saved text (BA74).
  FA1-k is done (#383): a broad construction search no longer freezes the
  tab, and a search joins at most four words (BA44); an English gloss
  holding a command word ("present time", "in order to") finds its word
  (BA45; BVJ's calls in "Decisions", 2026-10-27); ".gen" alone is any
  genitive (BA48); the readback gives each word's distance and says "then"
  only when the order is fixed (BA50); and the commands window closed
  mid-drag keeps its place (BA116). BA49 is accepted as it is.
  FA1-l is done (#387): the LIT pane keeps the verse at its reading line when the
  window or a split line changes its size (BA54), a chapter above that
  fails to load says so with Try again (BA56), the end of the New Testament
  reaches the reading line in a tall pane (BA57), a stored layout whose
  sizes overflow falls back to even sizes (BA58), `/desk/?sheet=` opens the
  sheet in a pane that isn't a LIT pane when there is no room for another
  column (BA60; with only LIT panes open, the last one gives way, as with
  four panes, which BVJ confirmed, 2026-10-27), and a narrow window squeezes the panes only while it is
  narrow, the reader's sizes kept and saved (BA61).
  FA1-m is done (#388): a tour cut short by a reload or a link leaves the
  Notebook as the reader had it, since the tour opens it without saving
  that (BA33); where the browser keeps no notebook, the panel no longer says
  where it is kept or asks where it should live, the tour leaves out the
  steps that need one, and "Print with my notes" isn't offered (BA34); a
  desk print whose dialog never opens is cleaned up at the reader's next
  move, and the two prints run one at a time (BA35); a tour restarted
  within a second keeps its guard (BA36); and the tour won't start over a
  note being written (BA37).
  FA1-n is done (#390): present mode's keys keep working when the button that had
  focus is disabled or hidden, the stage taking focus first (BA79); a link
  on the white paper preview gets a ring that shows in dark theme (BA83);
  the presenter view stops saying no presentation is open once one opens,
  first or again (BA84); where the browser had to ask about the screens and
  then blocked the presenter view's window, it says to choose Presenter
  view again rather than blaming pop-ups (BA85; FA1-v checks it on two
  screens); and poetry on a sheet keeps its description (BA86).
  FA1-o is done (#391): making a note, a bookmark or a highlight is announced
  (“Note saved on Romans 8:3.”, “Bookmarked Romans 8:28.”, “Highlighted
  yellow: Romans 8:4–5.”), through the undo bar's live region (BA18); focus no
  longer drops to the page after a note is deleted from the margin, after a
  redraw replaces an open circle's popover trigger, or after saving a note made
  from a selection (BA21); and a bookmarked verse's number is named “Verse 28,
  bookmarked” (BA22; BVJ chose that wording over placing it last or “has a
  bookmark”, 2026-10-27).
  FA1-p is done (#392): Escape in the Notebook works while the tour offer
  or the Greek commands window is open (BA24); beside a floating Notebook
  dragged wide, a panel that would get under 300px lies over the Notebook
  instead (BA27); and a touch selection's panel keeps clear of the Notebook,
  as does a panel already open when the Notebook expands, which moves aside
  rather than closing (BA28).
  FA1-q is done (#396): an Android tablet in desktop site mode no longer
  gets the desk (BA26); a chapter opening with the notebook expanded in a
  window too narrow for it no longer reflows from 48 to 52 (BA25), and widths
  dragged in a wider window open given way to what fits rather than off
  center (BA30), since the pre-paint script now works out what the first
  placement will decide; and where the desk fails to load or start, the page
  goes back to the reader's, with one failing Notebook tab no longer taking
  the others down (BA29).
  FA1-r is done (#398): two My Notes panes keep their own color and label
  filters, and a closed pane, or one moved to another chapter, takes its
  listeners with it (BA31, BA115); "Leading" names My Notes among the panes
  that follow (BA62); the Layout menu closes when focus leaves it (BA63);
  scrolling past the Acts stub tells the other panes a chapter only once the
  reader stops on it (BA64); a fetched chapter keeps only its text, footnotes
  and Go deeper (BA65); and the Greek commands window on /desk sits beside
  its pane and closes with it (BA114).
  FA1-s is done (#399): each group of Greek search results credits its
  sources in a line under it, with the Greek tab's names and links (BA46);
  the Greek's license note says the search index carries STEPBible's brief
  glosses for most lemmas (BA47); and a Greek search lists the reader's
  matching notes, where a final σ now matches ς (BA40, BVJ's call).
  FA1-t is done (#400): the change notice's quotes and apostrophes are
  curly (BA15); the help page says to type “>tour” on a page of scripture
  (BA38) and that Undo brings a deleted item back only until the page is
  left (BA39, BVJ's call); /privacy names `lit-desk-ribbon` (BA42); the
  desk's pages and /privacy take the site's title suffix (BA43, BVJ's call);
  “Touches …” groups the reader's marks by place (BA91); the empty Places
  line quotes “Continue reading” and the ribbon form gives the real count
  (BA109); and “Rendered here as …” has the Oxford comma (BA118).
  FA1-w is done (#401): the release notes are fetched again after a
  failure, and the notebook page's message has Try again (BA88); a pinned
  footnote or a note on a footnote hears only footnote changes and is named
  as one (BA90); “last looked” keeps the count of the day's changes, so a
  second publish folded into that day is New, and a mark's day is read in
  Pacific time as the feed's is (BA92); the Notebook's line moves on in
  other tabs once the notebook page has been looked at (BA96); What's new
  keeps its list, and the reader's focus, through an unchanged redraw and
  says so when the notebook can't be read (BA97); and a `text_updated` row
  naming no verse reads as the whole chapter (BA98).
  FA1-x is done (#402): a reader's note is linked in a note mode of the
  linker, in which a list continues only with a chapter:verse (“Romans
  8:28, 3 reasons” and “8:28, 30” link 8:28 alone) and a verse past a
  chapter's end links nothing, from a committed table of verse counts
  (BA89); New Testament names match in any case and in common short forms
  (“john 3:16,” “Jn 3:16,” “1Cor 13:4”), a period may separate chapter and
  verse, and a range into a later chapter chains every verse in the span
  (BA94, whose short names BVJ confirmed on 2026-10-29 as one list shared with the search bar's jump); “Mentioned
  in your note on…” lists the notes in Bible order (BA93); and a note of
  40,000 spaces draws in about 2 ms, not 3.5 s (BA95).
  FA1-y is done (#405): a ribbon that follows the reader moves only to
  where the page it is on says the reader is, so opening a ribbon no longer
  writes the reader's old place to it (BA99) and arriving in Read View no
  longer takes another tab's place in the book (BA100); every page without
  the Notebook drops the tab's flag, so a ribbon stops following once the
  reader leaves its book by any page (BA101); renaming, moving, making and
  following a ribbon read and write it in one transaction, so a ribbon
  deleted elsewhere is reported and not brought back (BA102); a following
  ribbon no longer redraws views that show no places (BA107); and the
  smaller fixes: book names checked as the store's own (BA103), an address's
  verse taken only when the page has it (BA104), one rename form at a time
  (BA105), names cut by character (BA106), and a failed delete that says so
  (BA108). E9 then rebuilt this code as Bookmarks (2026-11-02).
  FA1-z is done (#406): the Greek tab searches a one-letter Greek word,
  as BVJ chose (BA110), and a search for the article alone answers with a
  line pointing to a search beside a word (recommended, for BVJ to
  confirm); a sign closing a span of verses reaches its note (BA111); the
  split handle always has a current value (BA112) and moves where storage
  is blocked (BA113); what the tab and the commands window announce is in
  words (BA117); the empty choices box takes no room (BA119); and a
  passage naming a verse the Greek lacks opens at the nearest one before it
  (BA120).
  FA1-aa is done (#407): My Notes and This verse panes flag a changed
  wording as soon as a LIT pane shows the chapter (BA121); the “Show in
  this pane” menu opens upward where a bottom-row pane has no room below
  (BA122); a closed LIT pane's text is let go (BA123); a reference in a
  “What I’ve kept” pane moves the LIT pane instead of leaving /desk
  (BA124); a panel opened from a pane stays where it opened while the pane
  scrolls, as BVJ chose (BA125); and a pane's footnote letters are
  announced as opening a dialog, with a middle-click on one cancelled
  (BA126).
  FA1-ac is done (#408): the desk's copy takes the Oxford comma (BA134)
  and curly apostrophes (BA135); a note's opening puts the comma inside
  the quote (BA136); the Greek commands window marks its quoted words
  (BA137); and, as BVJ chose, the panel is “the Notebook” where a control
  names it (BA138) and the margin's switch is “Notes in the margin”
  (BA139). BA139's margin command doesn't exist: the look-alike “Show my
  notes” is M1's hide-everything switch, and renaming it is BVJ's call.
  FA1-ad is done (#409): a segmented control's focus ring shows on the
  chosen option (BA140); in Windows contrast themes the chosen state of
  seven kinds of control shows in a system color (BA141) and the
  highlight swatches keep their tint (BA142); three dimmed texts reach
  4.5:1 (BA143); text fields' borders reach 3:1 site-wide, as BVJ chose,
  with one token, `--field-border` (BA144); and the Notebook rail and the
  undo bar don't print (BA145). The /contact and /app-support fields,
  which have no border at all, are left for BVJ.

- **Phase 2c is built on the preview** (2026-10-20): notes on a footnote
  and questions for discussion. **A note can be on a footnote** (M11):
  "Add a note" beside Pin in a footnote's popover, in Study View's
  Footnotes list, in the Notebook's "This verse" tab and in /desk's
  Footnotes pane (removed 2026-11-10, STUDY-DESK-FIXES.md, E79). The note names its footnote as a pin does (its verse and
  its words, never its letter), sits in the margin beside the footnote at
  the foot of the page, is listed under the footnote wherever the footnote
  is shown, and carries the change notice when the footnote is rewritten.
  **A sheet gathers your questions** (N6): "+ For discussion" in the Sheet
  pane adds a "For discussion" heading and one question per note marked
  with the question marker on the sheet's passages, in passage order, as
  ordinary parts to edit, move or delete. **Replaced on 2026-11-08 by
  "+ From my notes…"** (STUDY-DESK-FIXES.md, E62), a chooser over every
  note, highlight and pinned footnote on the sheet's passages; BVJ: too few
  readers mark questions for a button of its own. Smaller calls for BVJ to judge
  are in the decision log, "Phase 2c". Phase 2 is done. 3l, popping the
  notebook out, has since moved to version 2 (BVJ, 2026-10-21), so phase 3
  is done too.

- **Phase 2b is built on the preview** (2026-10-20): a sheet's text checked
  before printing, and printing with room to write. **A passage whose
  wording changed since it was added says so** (S2): in the Sheet pane, with
  the words that moved struck through and underlined, the release note when
  one names the verses, and **Keep the new wording**; and above the paper on
  the sheet's own page, before it is printed (screen only, since the copy
  prints today's wording either way). **Each copy's foot names the day its
  text is from** ("Text as of October 20, 2026"). **Print with room to
  write** (N9) is a second button under "Print with my notes", and a
  command: the chapter or the book in a narrower column beside a ruled
  margin, like a journaling Bible, needing no notebook. Smaller calls for
  BVJ to judge are in the decision log, "Phase 2b". Next: 3l, popping the
  notebook out, then 2c.

- **Phase 3k is built on the preview** (2026-10-20): getting started and
  sharing. **New sheet offers templates** (M9): Bible study, Sermon
  preparation, Class session, Lectio divina (read, reflect, pray, rest) and
  the Blank canvas, which has had the full formatting set since 3f; a new
  part now goes after the part last worked in, so a passage lands where the
  reader is. **A sheet from a search or a topic** (M5): on /search, "Make a
  sheet of these verses" (every result, or the ones ticked) and "Make a
  sheet of these chapters" for a topic, as a new sheet or added to one, in
  Bible order with neighboring verses joined; "Open it on the Study Desk"
  goes to `/desk/?sheet=<id>`. **Sharing** (S8): **Share…** on a sheet's
  page makes a link, `/sheets/#share1.<data>`, holding the whole sheet (or
  only what the participant copy prints), with a code to scan when the link
  is short, or saves a `.lit-sheet.md` file; "Open a shared file" on
  /sheets/ opens one. The page moves the `#` part out of the address before
  Cloudflare's analytics beacon runs, which the network log confirms. A
  shared sheet shows read only with **Copy into my desk**; a phone or tablet
  is told to open the link on a computer. Smaller calls for BVJ to judge are
  in the decision log, "Phase 3k". Next: 3l, popping the notebook out.

- **Phase 3j is built on the preview** (2026-10-20): present mode. A sheet's
  page has **Present**, and the Sheet pane has "Present…". The room sees the
  sheet full screen, dark in either theme, one part at a time: a first
  screen with the sheet's name and **a code per chapter to follow along**
  (M3), then each passage, question, text and the key terms box, the type
  as large as the screen allows. **The reveal** (S6) uses the sheet's
  blanks: a key term blanked with its traditional word shows that word
  until R reveals the LIT's rendering, and F puts the passage's footnotes
  up, a footnote that gives a blank away waiting until it is revealed.
  **The presenter view** (M2) is a second window with what the room sees,
  what comes next, the answers and the parts marked Leader only, and a
  clock; in Chrome and Edge with a second screen attached, the presentation
  moves to that screen by itself. Smaller calls for BVJ to judge are in the
  decision log, "Phase 3j". Next: 3k, getting started and sharing.

- **Phase 3i is built on the preview** (2026-10-20): a sheet on paper. A
  sheet's own address, `/sheets/?id=…` (opened from the Sheet pane's "Print
  or copy…", with `/sheets/` listing them all), shows it as a **leader copy**
  (every part, the blanks' answers and the questions' answers) or a
  **participant copy** (no Leader only parts, a line with its hint for each
  blank, lines to write on), on **US Letter or A4**, with **a code per
  chapter** that opens the passage in the app or on the site, and the LIT's
  notice and the chapters' addresses at the foot. **Print** prints it, and
  **Copy for Word** copies it with its formatting. **Printing a chapter or a
  whole book with your notes and highlights** (M6) is a button in the
  Notebook panel. Smaller calls for BVJ to judge are in the decision log,
  "Phase 3i". Next: 3j, present mode.

- **Phase 3h is built on the preview** (2026-10-19): a sheet now knows
  about the LIT. Each passage on a sheet has its blanks (select words and
  "Blank the selected words", or one click on a key term, with "traditionally
  sin" as the hint) and a footnote picker ("Footnotes: 3 of 4 print", Select
  all and Unselect all) that flags any footnote giving a blank away and
  leaves it out until the leader decides. The key terms box fills itself in
  from the sheet's passages, and every sheet ends with its license card, whose
  "This is for a commercial project" box turns on the commercial check.
  Smaller calls for BVJ to judge are in the decision log, "Phase 3h". Next:
  3i, paper and copies.

- **Phase 3g is built on the preview** (2026-10-19): in the LIT pane on
  `/desk/` the reader can highlight from the verse menu and a selection, and
  their highlights are drawn there (in every pane showing the chapter), with
  each verse number named for them as on Study View; footnotes can be pinned
  from the LIT pane's popover, This verse and the Footnotes pane. **Notes
  don't sit beside the pane's text** (BVJ, from the "LIT Pane Notes" mock):
  the My Notes pane keeps its list and follows the LIT pane, scrolling so the
  records on the passage being read are in view. Smaller calls for BVJ to
  judge are in the decision log, "Phase 3g". Next: 3h, what a sheet knows
  about the LIT.

- **Phase 3f is built on the preview** (2026-10-19): the LIT pane on
  `/desk/` has Study View's verse menu and selection panel, with their copy
  actions and the "My Notebook" row, and the Sheet pane is the sheet
  editor: a list of sheets, a title and subtitle, passages added from the
  verse menu, a selection, a typed reference or the notebook, your own
  formatted text, questions, space to write and page breaks between them,
  dragged into order, saved as you go. Smaller calls for BVJ to judge are
  in the decision log, "Phase 3f". Next: 3g, the reader's marks on /desk.

- **Phase 3e is built on the preview** (2026-10-19): the LIT pane scrolls
  the whole New Testament on `/desk/`, a chapter at a time, with drafts as
  one stub per run, footnote letters that open their own chapter's note,
  and key terms underlined; a Footnotes pane lists the chapter's notes with
  the reader's verse marked. This verse, Greek and Footnotes now follow the
  LIT pane last worked in. Smaller calls for BVJ to judge are in the
  decision log, "Phase 3e". Next: 3f, the sheet editor, which starts with
  the verse menu and selection panel in the LIT pane; the reader's marks
  and pinned footnotes on /desk are a new part, 3g (BVJ, 2026-10-19).

- **Phase 3d is built on the preview** (2026-10-19): This verse (with
  "This chapter", the chapter's Go deeper, at its foot), Greek, and What
  I've kept are panes on `/desk/`, mounted from the Notebook's own modules.
  Until the LIT pane comes (3e), the panes that aren't pinned share one
  passage, chosen with a picker at their top (BVJ, option A). Smaller calls
  for BVJ to judge are in the decision log, "Phase 3d". Next: 3e, then 3f.

- **Phase 3c is built on the preview** (2026-10-19): `/desk/` with the
  Layout menu, dragging to split, movable lines, several panes of a kind,
  Stay here, and a remembered layout with a default and a reset. My Notes
  is the one pane that draws; the rest come with 3d to 3f. Smaller calls
  for BVJ to judge are in the decision log, "Phase 3c". Next, as
  suggested: 3f and 3d.

- **Phase 3a is decided** (BVJ, 2026-10-18, from the mockups): /desk's
  layouts come from a Layout menu, with dragging a pane to split another
  included too; every arrangement mocked except four rows. Shared links,
  present mode and printing keep `/sheets/`. Go deeper is a "This chapter"
  section at the foot of This verse. A formatted document is part of
  sheets: templates built from modules, plus a blank-canvas template with
  full rich-text formatting. The LIT pane scrolls the whole corpus, with no
  setting. Several panes of one kind may be open, and This verse, Greek
  and Footnotes follow the LIT pane last worked in, unless pinned. Only
  the exact rich-text set was left for 3b, the sheet format, **approved
  2026-10-18** with the rich-text set plus text alignment and named styles (decision log,
  "Phase 3b").

- **Phase 5 is fixes and experience** (BVJ, 2026-10-16): a running log of
  bugs and of what using the desk is like, BVJ's own use first, under
  `STUDY-DESK-FIXES.md` (IDs E1 onward). It never waits for phases 3 and 4.
  Open from BVJ's use so far: Places (E4, folded into E9 and built
  2026-11-02), and the Greek search commands,
  where putting a search together isn't intuitive (E5; BVJ wants to try a
  menu-based builder) and a word family can't be searched (E6, version 2),
  whether the Notebook's Greek tab should search at all (E7), and a switch
  for whether a Greek search lists the reader's notes (E11, 2026-10-28),
  and the header's home link, a quick add-pane control, a page-title menu
  the Print menu's own chapter choice (E13 to E16), and consolidating
  My Notes and Things I've Kept, glyph buttons, "+ Note", the Study View
  rename and the lock glyph (E17 to E21, 2026-10-30); and BVJ's pass of
  2026-11-05 (E30 to E50: search commands, the notebook heading, the name
  Chapter View, bookmark following and its dialog, sheet files, the verse
  menu, the footnote controls and the Study Desk button). **Decided
  2026-10-21** (E8): there is no way into /desk, and **Read View is
  removed at the desk's launch**, its button on a computer becoming the
  way into the desk. **Decided 2026-10-22** (E9, which takes up E4):
  **bookmarks and ribbons become one feature, Bookmarks**, and the Places
  section goes. It changes the record format, so **BDR's Claude should
  read E9 and "2026-10-22 (Bookmarks and ribbons become one)" before
  syncing places or bookmarks**.

- **Phase 3 is now sheets and the desk together** (BVJ, 2026-10-15): D9,
  the desk as a page of its own (`/desk/`), with the LIT text as one pane
  among up to four. Sheets are edited only there; a sheet's own address
  serves shared links, present mode and printing. **Phases 2b and 2c
  follow phase 3**, and phase 3's scope isn't cut to make a date. BVJ's
  answers are under D9 ("Across the desk"); the details are for when the
  work starts, with mockups then. **Split into parts 3a to 3l**
  (proposed 2026-10-18, "Order of work", 3), to be worked one at a time.
  3l (D4) moved to version 2 on 2026-10-21. **3m, a search pane, was
  added the same day** (BVJ), since /desk's own header has no search box. **It was built on 2026-11-01**, which finishes phase 3 (decision log, 2026-11-01).

- **The tour is offered in a window beside the Notebook** (BVJ,
  2026-10-14), the first time it is expanded, with "Take the tour now,"
  "Remind me later," and "Don't show this again" (decision log, 2026-10-14,
  "The tour offer"). Built on the preview the same day.

- **Phase 2a is built on the preview, and M10 is shelved** (2026-10-15).
  What's new for you (B3) and your own chains (N4) are in the tree; your
  notebook where you already look (M10) was built the same day and then
  shelved by BVJ, its code kept on `claude/desk-2a-m10`. **Construction
  search and searching by parsing**, 2a's larger part, are built on
  `claude/desk-2a-construction`: Greek search commands on /search, the
  tray and the Greek tab, with a "Search commands" window that lists them
  (syntax settled by BVJ on a mockup, 2026-10-14; decision log, "Greek
  search commands"). Defaults for BVJ to judge are under "Still open"
  ("Phase 2a's defaults"); "Order of work", 2a, has what was built.

- **Phase 2 is 2a, 2b and 2c** (split BVJ, 2026-10-14;
  N2, H2 with C23, M4 and M10 shelved for version 2, BVJ, 2026-10-15).
  2a is B3, N4, construction search and searching by parsing, the
  read-only pieces; 2b is S2, which needs sheets, and N9; 2c is M11, notes on a
  footnote, and N6 ("Order of work", 2; "Decisions").

- **Sync now has three plans, and BDR's proposal is the newest record of
  it** ("One notebook, three homes" below; first read 2026-10-07 at draft 2,
  read again 2026-10-09 at draft 4d). Plan B splits into B
  (full accounts with passwords) and **C (a thin LIT service, end-to-end
  encrypted, signed into with Apple, Google or a passkey)**. The proposal
  recommends C; BDR is torn between A and C and would lean A if it can be
  shown to work. **The spikes that would test plan A are paused** (BDR,
  2026-10-09), so the Zoom between BVJ and BDR now decides whether A is
  tested at all; the October 31 date holds only if they resume. The Zoom's
  list has grown to seventeen items. **BVJ clearly prefers launching C** (2026-10-07, firmer after
  the sizing; a preference, not an insistence or a decision), with "don't
  sign in" as the keep-it-in-your-own-cloud option (iCloud on Apple devices,
  as today) and full A added later only if readers ask; the website's side
  of each plan is sized in that section. **Decided at the Zoom, 2026-11-23:
  plan C, with sync held for February 10 on the website and in both apps**
  ("Decisions", 2026-11-23). The encryption spec is
  `STUDY-DESK-ENCRYPTION.md`: draft 1 was BDR's Claude's (PR #680), and
  **draft 2 is the website's, written 2026-11-23** (step 4a), since BVJ's
  side now builds the encryption work and the service. **The plan for the
  phase is "Order of work", 4** (steps 4a to 4l).

- **Status: phases 1a to 1d and 1f built, behind a preview switch; nothing
  reader-facing yet.** Readers see and download none of it.
  `litbible.net/?desk=on` turns the desk on in one browser on a computer, and
  `?desk=off` turns it off. The only desk pages are `/notebook/` and
  `/notebook/help/` (noindex, and empty for anyone without the preview);
  no service exists. 1c's parts that
  wait on nobody are built (notes, bookmarks, the margin, the panel's tabs and
  "This verse", M1, the draggable widths, and N11 provisionally), and so
  are highlights (2026-10-09), as soon as BDR's answers to rules a to e
  settled the overlap rule, the change notice (2026-10-10), and pinned
  footnotes and the merge engine (2026-10-12), which finished 1c and 1a.
  **1d was built on 2026-10-12** (the notebook page, labels, save and open a
  copy, places and ribbons, search and commands, the
  first-time choice, the tour and the help page), except **N8, the hidden
  passage, which BVJ held until after the Zoom** (2026-10-12; "Decisions"),
  and **N7, the interleaf, which BVJ set aside** (2026-10-13; "Decisions").
  **1f, the Greek tab, was built on 2026-10-13** ("Order of work", 1f).
  Phase 1's built steps are done apart from N8's hold. **1h belongs
  to phase 1** (BVJ, 2026-10-13). 1g (an interleaf for the Greek) was
  explored the same day and is **shelved for the future**, so it is
  version 2; and **1h (searching the Greek) was built on 2026-10-13**, behind the preview
  ("Order of work", 1h, "Built"). **The desk is not released until phase 1 is
  completely done, and perhaps not until phases 1 to 3 are** (BVJ,
  2026-10-13). Other versions (API.bible and the Versions tab) are out of
  version 1 (BVJ, 2026-10-11). What exists:
  - draft 1 of the record format (`STUDY-DESK-FORMAT.md`), with its
    reference implementation (`scripts/lib/anchor-text.mjs`) and test vectors
    (PR #268);
  - phase 1a's foundations: the record kinds
    (`src/lib/desk-records.mjs`), the browser half of the anchor text
    (`src/lib/desk-anchor-dom.mjs`), the wording comparison
    (`src/lib/desk-wording.mjs`), the highlight overlap rule
    (`src/lib/desk-highlights.mjs`) and the merge engine
    (`src/lib/desk-merge.mjs`, with shared cases for the apps in
    `test/fixtures/merge-vectors.json`). See "Order of work", 1a;
  - phase 1b's shell: the gate, the notebook in IndexedDB kept in step across
    tabs, deletion with an undo bar (the trash record as BDR answered it,
    with `deletedKind` since 2026-10-12), and the Notebook panel in the right margin, floating where a
    window is too narrow for it. See "Order of
    work", 1b;
  - phase 1c: see "Order of work", 1c;
  - phase 1d: the notebook page and its help page, export and import,
    labels, places and ribbons, notebook search and commands,
    the first-time choice and the tour (all under "Order of work", 1d). The
    defaults chosen there are recommendations for BVJ to judge on the
    preview ("Still open").

  **The development phases were planned on 2026-10-05** ("Order of work"
  below). The format is frozen before anything syncs (BVJ, 2026-10-05).
  Until then phase 0 read "agree the record format before any code".
- **BDR answered the merge rules on 2026-10-09** (rules a to e, talk-through
  item 20). BVJ had held phase 1a's merge engine and the highlight overlap
  rule for BDR (2026-10-05), since both are format decisions all three
  clients must share. Four answers are as the website proposed (b2, c3, d1
  with its three details, e2 for both). **Rule a differs**: the newer writing
  wins for notes too, judged by the reader's own edit time on every store,
  where the website had kept both versions of a conflicting note. **BVJ
  went with BDR the same day**: the older version is discarded. So the merge
  rules are settled, and highlights, the change notice and the merge engine
  can all be built. See "BDR's answers and requests (2026-10-09)" and the
  website's answers above it, under "One notebook, three homes".
- **BDR asked the website for two new things** (2026-10-09): **pinned
  footnotes**, a tenth kind of record, which BVJ accepted for **phase 1c, by
  November**; and, under plan C, a **"Connect your phone"** code in the
  Notebook panel after sign-in, which belongs to the sync work.
- **BDR's scope in this repo is widened** (BVJ, 2026-10-09): his Claude
  drafts the encryption spec and its vectors here, and works on /apps,
  /privacy, encryption and app syncing freely, asking "are you sure?"
  anywhere else (`BDR-ONBOARDING.md`).
- **Both apps replied to the brief on 2026-10-04** (see "The apps' replies"
  below). BDR proposes that each reader's notebook stay in their own iCloud
  or Google account, with the website reaching it from the browser and **no
  LIT accounts or sync service**. That would replace most of "Accounts and
  sync". It's the first thing to decide (talk-through item 1), and three
  proofs come before it. BDR's goal is sync in both apps by **Ash Wednesday,
  February 10, 2027**.
- **BVJ answered on 2026-10-05** ("BVJ's answers" below):
  - Both plans stay open. A reader who wants neither Apple nor Google must
    keep a way in, and nobody may face silent sign-outs or lose work.
  - The apps' License screen wording is approved.
  - The website builds in its own order.
- **Sent back (2026-10-05):** one reply to both apps
  (`STUDY-DESK-REPLY-TO-APPS.md`) and draft 1 of the record format
  (`STUDY-DESK-FORMAT.md`). The format comes with a reference implementation
  (`scripts/lib/anchor-text.mjs`) and test vectors
  (`test/fixtures/anchor-vectors.json`).
- **Phase 0's two picks are made** (BVJ, 2026-10-05): the reading column
  narrows to **52**, and **Cardo** is the serif for Greek and Hebrew. See
  "Decisions", 2026-10-05 (phase 0 picks). **On Study View chapters it
  narrows further, to 48, while the notebook is open** (BVJ, 2026-10-08),
  to leave the panel room for the Greek tab ("Decisions", 2026-10-08).
- **The Notebook panel gets tabs** (2026-10-08): "My Notes", "This verse",
  and the SBLGNT beside the LIT (with parsing, two lexicons and its
  apparatus, ahead of the word-by-word alignment). The tabs are My Notes,
  This verse and Greek, and readers can drag the widths of their notes, the
  LIT and the notebook. Folded into phase 1: the tabs and "This verse" in
  1c, the Greek as 1f. **Other versions (the KJV, OEB, WEB, CSB, NASB 2020
  and NIV, with a Versions tab) were planned for the first release and are
  deferred indefinitely** (BVJ, 2026-10-11). See "Decisions", 2026-10-08 (the
  Greek tab) and 2026-10-11 (other versions deferred), and "Order of work".
- **Three companion pages on claude.ai**, made while planning:
  - **The plan**, https://claude.ai/artifact/8Eyhmzd1xGTUPrjkwwSUqp (version 12,
    2026-10-02; shared with anyone who has the link). It has mockups this file
    can only describe. This file carries all of its content and decisions.
  - **The audit**, https://claude.ai/artifact/81jSLsvnsfq9gptpp7wJmX (version
    2, 2026-10-01; private to BVJ). Its findings and BVJ's answers are all in
    "The audit" below.
  - **Phase 0's comparison**, https://claude.ai/artifact/1PrmCppcMCdnF6wnvD1UvM
    (version 1, 2026-10-05; private to BVJ). Real screenshots of Romans 8 at
    each candidate measure, and the Greek and Hebrew faces side by side. The
    measurements it rests on are under "Decisions", 2026-10-05 (phase 0
    picks).
  If either page and this file disagree, **this file is the newer record**,
  unless a page's version is later than the date above. Keep this file current
  rather than the pages (see "Keeping this file current" at the end).
- **A brief for BDR's Claude** is `STUDY-DESK-BRIEF-FOR-BDR.md`, written
  2026-10-01 (revised 2026-10-02) for BVJ to send to BDR. It is summarized
  under "The brief for BDR" below, including the draft record format it
  proposes.
- **Repo work already done because of the planning:**
  - The license on /read was loosened (PR #248, 2026-10-01); see "License".
  - /read now opens its license disclosure when a link names it (PR #250).
  - Nine footnote quote-mark typos found while planning were fixed
    (`bf27a4a`).
  - Three related projects went into FIXLIST (PR #253): LIT previews on other
    websites, reading plans, and footnotes sorted by kind.
  - BVJ had asked (2026-10-01) that no pull request open until they confirmed
    the new license wording. That hold ended when BVJ deployed it (#248).

## Names and IDs

- The feature is the **LIT Study Desk**. Inside it, readers see three names
  (BVJ, 2026-09-30): **Notebook** (everything a reader keeps), **Places**
  (where they are reading) and **Sheets** (passages gathered for other
  people).
- On computers, where readers now have notes of their own, the verse menu's
  and selection panel's **"Copy with notes" becomes "Copy with footnotes"**,
  in both panels (decision 3, audit C26). **Shipped 2026-10-14 for every
  reader, phones included** (BVJ): the label is the same everywhere, and
  CLAUDE.md's "One set of actions, two ways in" and "Printing and handouts"
  say so.
- **Idea IDs**: N notes, B places and bookmarks, H highlights, S sheets, D the
  desk as a whole. Ideas the audit added keep their **M** numbers. Audit
  findings are **C1 to C27**. Entries in the fixes-and-experience log are
  **E1** onward. Full Audit 1's findings are **BA1 to BA87**, worked in
  phases **FA1-a to FA1-v** (`STUDY-DESK-AUDIT-1.md`); its follow-up audit
  (FA1-u, FA1-v) numbers what it finds BA88 onward. BVJ cites these IDs,
  so keep them stable; never renumber.
- **People**: BVJ is the owner (Brandon). BDR is the developer of the iOS and
  Android apps and collaborates on accounts and sync. BDR's own documents
  call BDR "Brandon"; this file always says BDR or BVJ.

## Origin

On 2026-09-30 BVJ asked whether an idea first pitched for the apps could work
on the website: "Source sheets without accounts. Sefaria's best idea, adapted:
let a user assemble passages plus their own notes into a sheet and export it as
PDF or Markdown, entirely on device. Bible study leaders, the spiritual
directors in your LSC directory, and seminary instructors would use this
weekly, and it gives you a community feature without you having to run a
social network or hold anyone's data."

That grew into reader notes, then a whole desk: notes, bookmarks, highlights
and sheets, explored creatively against how other sites do it, including
whether the existing menus are enough, whether a new menu is needed, or
something else entirely.

## Ground rules (owner decisions)

1. **Desktop only** (BVJ, 2026-09-30). Phones and tablets use the free apps.
   "The apps are free btw, so there's no such thing as 'giving it away for
   free' by having it on the website." Overlap with the apps is therefore not
   a cost; the only question is what's useful at a desk.
   - The gate is `isAppPlatform()` in `src/scripts/announcement-gate.js`, the
     OS test behind "Make an image" and the app QR code. It treats an iPad
     reporting itself as a Mac as an app platform. The notebook's code loads
     through a dynamic import on computers only, so phones and tablets
     download none of it.
   - **Exception (audit C1): account pages work on every device.** Sign-in,
     verification, password reset, account settings and deletion must work
     on phones (Google Play requires a web deletion page, and people open
     reset emails on phones). Gate the notebook, not the account.
2. **No account is the default, forever.** Everything works without one. An
   optional account adds sync (see "Accounts and sync").
3. **Your words never look like the translation.** On screen, on paper and in
   every export, the reader's text is set apart from LIT text. The reader's
   words use an indigo color (the plan's `--mine`), never the site's green.
   This also keeps sheets inside the license, which asks that the text be
   quoted as written.
4. **Blanks, never substitutions.** A handout may leave the LIT's words blank
   for participants to fill in, as long as the answer is the LIT's own word.
   It never prints other words in their place.
5. **The apps' contract doesn't change** through phase 3: no change to chapter
   JSON, `/api/`, the glossary feed or anything else the apps read. Accounts
   add a separate service outside `/api/`.
6. **Study View vs Read View** (CLAUDE.md's rule): Read View gets what serves
   reading a book straight through; tools about a verse or a word go in Study
   View. The desk follows it: notes are a Study View tool, and Read View gets
   a smaller set (decision 2, audit C2).
7. **Quiet controls** and the site's other existing rules apply: keyboard
   shortcuts never use Ctrl, Alt or Cmd; every page keeps exactly one way in
   to search; announcements never appear over scripture.

## What desktop-only changes

Several limits that came from phones fall away at a desk:
- **The phone row rule stops applying.** A mouse or the keyboard opens the
  verse menu as rows, never chips, so new actions don't have to share a row
  on a phone screen.
- **Hover is available.** The term lens already opens on hover; the margin
  can offer a quiet "+" the same way.
- **The margins are empty.** The reading column is about 681px at the default
  text size, so a 1,280px window leaves about 300px a side. X11 would have put
  footnotes in the right margin and was declined, so both margins are free
  today, and narrowing the column at launch leaves more.
- **Files, printers and projectors are here.** Chrome and Edge can save
  straight into a file the reader picks.
- **The gate already exists** (`isAppPlatform()`).
- **The apps are free, so overlap costs nothing.**

## Where to start (the plan's recommendation)

The plan's first ordering, kept as written. "Order of work" below is the
detailed version (2026-10-05).

1. The notebook itself, in the menus, the margin, the panel and the search
   box: all four placements with N1. Everything else builds on it.
2. Keep it safe in the reader's own file: D1. Browser storage alone can
   vanish.
3. Notes that notice the translation moved, and "What's new for you": N3 and
   B3. The LIT changes weekly, and the data is already in the release notes.
4. What only the LIT can offer: N2 and H2, from the reviewed alignment
   (both shelved for version 2, BVJ, 2026-10-15).
5. Sheets built on the translation's own data: S1, S3, S4 and S10.
6. One quick win needing no storage: N9.

## The shape: one notebook, four verbs

Each verb happens on the reading page, and everything a reader makes lands in
one notebook, leaving it only by the reader's choice.

- **Keep a place** (Places). Where you are reading. One exists already
  ("Continue reading", `lit_last_read`), and Read View keeps another for every
  book (`lit_rm_resume_<book>`).
- **Mark words** (Highlights). Words you mark, in colors whose meaning you
  name.
- **Write a note** (Notes). Your words, attached to a verse or a range and
  sometimes a phrase, always dated.
- **Gather passages** (Sheets). Passages in an order you choose, with your own
  text between them, made for other people.
- Bookmarks: verses to come back to, each with an optional label.

The notebook is kept in this browser, in the reader's own file if they choose
one (D1), and in their account if they sign in. It is searchable from the
site's search (D2).

**Out, only when asked**: print a leader or participant copy, present on a
projector, Markdown or a copy for Word, a link or a file, and a printed code
that opens the app on a phone. Nothing leaves the computer unless the reader
prints, exports, shares or signs in to sync.

## Where it lives: four placements, all decided in

BVJ asked whether the current menus suffice, whether a new menu is needed, or
something else. The plan mocked four placements on Romans 8 at 1,200px.
**Decided 2026-10-01: all four.** The menus are for doing, the margin for
seeing, the panel for finding, and commands in search for people who prepare
every week.

1. **The current menus.** "Add a note", four highlight colors, "Bookmark" and
   "Add to a sheet…" join the verse menu under a "Yours" heading (named "My
   Notebook" when built: BVJ, 2026-10-09) (shortcuts N
   and B were mocked), and the selection panel gets the same four in Study
   View. A verse with a note gets a small dot on its number, and the menu
   shows the note at the top. **In Read View the selection panel offers only
   "Bookmark" and "Add to a sheet", plus "Highlight" only when Read View's
   highlights are switched on** (audit C2; Add a note is left out). Gains:
   nothing new to find, and the keyboard and screen-reader route already
   exists. Costs: notes stay hidden until a menu opens, and the menu grows
   from four actions to eight.
2. **Your margin.** What you've written appears in the left margin beside its
   verse, like pencil in a printed Bible. Hovering a line shows a "+" to start
   a note (no tab stop, like the term lens). The right margin stays empty.
   It needs about **230px of free space** beside the column, decided by the
   space left, not the window width; otherwise it falls back to dots and the
   panel (audit C9). The apps already mark notes in the left margin.
   - **The reader chooses whether the margin shows notes** (BVJ,
     2026-10-07): a switch, **shown or hidden**, shown by default. Dots are
     not a setting: they are what "shown" becomes where there isn't room.
     The margin and the Notebook panel do different jobs and can both show
     at once: the margin puts each note beside its words, and the panel
     lists them. **A note in the panel takes the reader to its place on the
     page.** This replaced the 2026-10-06 recommendation to empty the margin
     while the panel is open. How the margin looks and behaves is under
     "Decisions", 2026-10-07 (the margin switch).
   - **About X11**: the feature audit's X11 (footnotes in the margin on wide
     screens) was declined on 2026-09-28. BVJ confirmed (2026-10-01) that the
     reason for declining it doesn't rule out the reader's own notes in the
     margin. The reason itself was never recorded, and BVJ doesn't recall it,
     so don't cite it.
3. **A notebook panel.** A Notebook button beside "Aa" opens a panel on the
   right that stays open while you read: this chapter's notes, places,
   sheets, everything, search, and (N10) "This verse". **It fills the right
   margin beside the text, and the text stays put** (BVJ, 2026-10-06; the
   plan first had the text move left to make room, and the first build moved
   the whole page). It is part of the page frame, not one of the shared floating
   panels: floating panels (verse menu, footnote popovers, term lens,
   selection panel) keep clear of it, and clicks inside it don't close them
   (audit C12). Mock: tabs "Romans 8 / Places / Sheets / Everything / Search",
   with "Kept in this browser · Keep it in a file…" at its foot.
4. **Commands in search.** The search box "/" already opens also takes
   commands: "note 8:28", "mark pistis", "add to Thursday", listed above the
   results in "Do" and "Go to" groups. It reuses the existing reference
   parser, so "jn 3.16" works. **No Ctrl K** (audit C11): the site never
   overrides a browser shortcut (Ctrl K is Chrome's and Firefox's web
   search), and every page keeps one way in to search.

**Three answers that aren't a menu**, all in the plan too:
- **A page of its own**: a notebook page with filters by book, kind and
  label, search, and export. The panel's "Everything" tab opens it.
- **A file the reader owns** (D1): the notebook as a Markdown file they can
  open in Word, Obsidian or any text editor.
- **Paper** (N9): print any chapter with a ruled margin.

## The ideas (55)

"New" means no Bible site or tool was found doing it; "Borrowed" names the
source. Sizes run extra small to large. Status is BVJ's decision where one was
made; "proposed" means it's in the plan without a separate decision (the
plan as a whole was accepted; nothing was declined except where stated).

### Notes

- **N1. Notes in your margin.** Placement 2 above. Each note sits level with
  the first word it was made on, led by its marker glyph; without ~230px of
  free space (C9) it falls back to the glyph alone in a small circle, which
  opens the note like a footnote. Notes sit outside the scripture's reading
  order, linked from the verse (C24). Borrowed (Edwards's Blank Bible, the
  LIT apps). Medium. **Decided: the margin is in**, and it shows while the
  Notebook panel is open (2026-10-07; see "Decisions", 2026-10-07 (the
  margin switch)).
- **N2. Notes that follow a word.** Write a note on a glossary term once and
  it appears in the term lens card wherever that term is marked, about 4,300
  places across published chapters. A note on *sarx* shows under
  "self-preservation" in Romans 8 and under "family" in Mark 10:8. No Bible
  site attaches a reader's note to a translation's concept across all its
  renderings, because none has the reviewed alignment. New. Small to medium.
  **Shelved (BVJ, 2026-10-15): version 2.** Mock: the term lens card for "self-preservation" ("Traditionally
  flesh · Greek sarx", also rendered body 65, family 10, self-serving impulses
  8, flesh 7) with "Your note on sarx" and a "Mark sarx through Romans · 28"
  button.
- **N3. Notes that notice the translation moved.** Each note and highlight
  keeps a **copy of its verse as it read when made**. When a later publish
  changes the wording, the note says so and shows exactly what changed,
  compared against that copy with quotes, dashes and spaces evened out, so
  punctuation passes don't count (audit C3). The release notes supply the date
  and reason when they have an entry. A highlight whose words are gone falls
  back to the whole verse and offers to mark the new words. New. Medium.
  Proposed. Mock: a note on Romans 4:7 from Aug 14 ("'Gratified,' not
  'blessed'") flagged "Changed Sep 3, after you wrote this", with "Mark the
  new words" and "Release note".
  - Why the copy (C3): publishes logged in `release-notes-skip.md` produce no
    entry, entries truncate long passages with "…", and the August passes
    (439 straight quotes curled, 413 en dashes) changed no wording but would
    trip a plain fingerprint.
  - **Built on the preview 2026-10-10** as phase 1c's change notice, for
    notes and highlights in Study View ("Order of work", 1c), and its
    defaults approved by BVJ the same day. "Mark the new
    words" isn't built yet: a mark that fell back to its whole verse offers
    Keep there, or Delete.
- **N4. Your own chains.** A reference typed in a note becomes a link with a
  preview through the same linker the footnotes use (`linkScriptureRefs` is
  pure and can run in the browser), and the cited verse shows "Mentioned in
  your note on Romans 8:3–4." Borrowed (Thompson Chain-Reference, Obsidian).
  Medium. Proposed. **Built on the preview 2026-10-15** (phase 2a; "Order of
  work", 2a).
- **N5. A history with a passage.** Dated notes shown in order on a passage
  you keep returning to: "You first wrote here in March 2025." Suits spiritual
  direction. New. Small. Proposed.
- **N6. Questions as their own kind.** Mark a note as a question; a sheet
  gathers them into a "For discussion" section in passage order. Borrowed
  (Logos Sermon Builder). Extra small. Proposed. **Built on the preview
  2026-10-20** ("Order of work", 2c). **Replaced 2026-11-08** by
  "+ From my notes…" (E62), which offers every note, highlight and pinned
  footnote on the sheet's passages; the question marker still tells a
  Question part from Your text there.
- **N7. The interleaf.** A Display tray switch that opens a ruled band after
  each paragraph holding your notes for it, like Edwards's blank leaves.
  Works in windows too narrow for the margin. **Bands open only when the
  reader asks**, so the page never jumps on load (audit C13; layout shift
  was the site's worst Core Web Vital until the `--ch` fix). New. Small.
  Proposed. **Built 2026-10-12, then set aside by BVJ (2026-10-13)**: "I
  think I'm not sold on the interleaf feature. It seems redundant to the
  notes in the notebook and in the left margin and breaks up the scripture
  text." Not in this release; see "Order of work", 1d, for where the code
  is and how to revive it. One observation, not a recommendation: the one
  argument for it that the margin doesn't cover was windows too narrow for
  the margin, where the notebook floats.
- **N8. A note to yourself before a hard passage.** A private note before a
  passage, with the passage **blurred** under it and one click (or Enter) to
  show it. **Decided 2026-10-01: blur, one click to show** (BVJ's idea,
  replacing "folded behind it": blurring keeps the passage's place and length
  visible, and nothing moves when shown). Two details proposed with it: screen
  readers get the same protection (the blurred verses are hidden from them
  too, announced as "Passage hidden by your note" with a Show button), and it
  works in both views, since Read View is where a reader meets a passage
  without warning. Different from the feature audit's X10 (declined), which
  would have been the translation speaking to everyone; here only the reader
  speaks, to themselves. New. Medium. Sensitive. The mock deliberately names
  no passage. **Built, then held by BVJ (2026-10-12) until after the Zoom
  (item 17); kept off this release on two branches**,
  `claude/desk-1d-hidden` and `claude/desk-1d-search`, with what's known
  for later under "Order of work", 1d. **Reviving it means rebasing
  `claude/desk-1d-hidden` (0c95d7d) onto main without the interleaf commit
  1f27b2e**, because 0c95d7d sits on top of that commit and edits
  `interleaf.js`; or reviving N7 too.
- **N9. Print with room to write.** A print option setting the text in a
  narrower column beside a wide ruled margin, like a journaling Bible. Stores
  nothing; a variant of `print.css`. Borrowed (journaling Bibles). Extra
  small. Can ship any time, independent of everything else.
  **Built on the preview 2026-10-20**: "Print with room to write," a button
  after "Print with my notes" in the My Notes foot and a command of the same
  name, on Study View chapters and in Read View; `desk/print-room.js`, the
  look at the end of `desk.css`. It needs no notebook, so it shows even where
  the browser keeps none.
- **N10. One verse, everything about it.** Borrowed from netbible.org, whose
  side panel follows the passage with the translation's notes and the
  reader's. **Decided 2026-10-02: one verse at a time.** A "This verse" tab in
  the Notebook panel shows the verse you picked (by its number or from the
  verse menu) with its footnotes and your notes on it, and stays put while you
  read on. It is also where other translations of that verse appear (D7). The
  footnote letters, popovers and end list stay as they are. Small. Phase 1.
  **BVJ, 2026-10-08: kept, and it gains the verse's Greek.** Since it now
  draws on every other tab, it would sit beside them as a tab of its own
  (recommended, not decided). See "Decisions", 2026-10-08 (the Greek tab).
  **Built on the preview 2026-10-08** as a tab of its own, with Previous and
  Next (BVJ) and without the versions for now ("Order of work", 1c).
- **N11. Notes on glossary entries and articles.** **BVJ, 2026-10-06:**
  readers should be able to attach notes to glossary entries and articles
  as well as to the scripture text. That covers both a note on an entry or
  article as a whole and a note on a passage within it, quoted the way a
  scripture note quotes its words. This is different from N2: N2's note
  belongs to a term and follows it through the translation, while this one
  belongs to the entry's or article's own text.
  - **Website only, at least for now.** The apps have no articles, and
    their glossary screens have nowhere to show a note, so neither app can
    show these unless BDR changes the apps to match. Until then the apps
    carry such records untouched (the format's principle 6), so a note
    written on the website survives a trip through either app's store.
  - **What it needs in the format:** two new targets for a `note`, beside
    its verses, a footnote (M11) and a glossary term (N2). A glossary entry
    is named by its id, which is already a stable key (CLAUDE.md, the
    `glossary` collection). An article is named by its slug, which is its
    file name, so renaming an article file would orphan its notes; that
    needs a rule (keep slugs fixed, or carry a redirect) before this
    ships. Quoting needs an anchor-text rule for text that has no verses.
    See `STUDY-DESK-FORMAT.md`, "Still open".
  - **The groundwork is in place.** Since 2026-10-06 the glossary has a
    reading column with the desk on, and both pages show the Notebook panel
    in the margin. Not yet placed in a phase: it needs 1c's marks first.
    New. Medium. **Decided: yes.** **Built provisionally on the preview
    2026-10-08** (BVJ: now rather than with format draft 2); see "Order of
    work", 1c. **Out of version 1** (BVJ, 2026-10-29; maybe version 2):
    see "Version 2: deferred and shelved". **Taken off the preview
    2026-10-29** by a switch, not by deleting it: `PROSE_NOTES` in
    `src/scripts/desk/note-sources.js` is off, so the glossary and articles
    offer no "Add a note", show no notes in the margin and get no tray
    group, and the tour leaves those steps out there. Their Notebook panel
    lists everything, as on any page that isn't a chapter. A reader's
    existing notes on them are kept: export, import, the merge and
    /notebook carry and list them unchanged, and the format still
    describes them. Version 2 turns the switch back on. Built, it worked so
    (moved from `src/scripts/desk/CLAUDE.md`, 2026-11-10): the same margin as
    Chapter View, `note-sources.js` saying what a page's notes sit beside
    and how each is found (a chapter's verses, or an entry's or article's
    own text through `src/lib/desk-prose-anchor.mjs`), and
    `prose-actions.js` offering "Add a note" on a selection there (on the
    glossary, as the "My Notebook" row of every reader's selection panel,
    with "Note on this entry" for the whole entry).
- **M6. Print my annotated chapter or book.** A chapter, or a whole book from
  Read View, printed with your notes in the margin and highlights shown. N9
  is the blank version. New. Small. **Decided: yes.** **Built on the preview 2026-10-20** ("Order of work", 3i).
- **M11. Notes on a footnote.** A note attaches to a footnote by quoting its
  words, not its letter, so it survives relabeling; N3's notice applies when
  the footnote is rewritten. New. Medium. **Decided: yes.** **Built on the
  preview 2026-10-20** ("Order of work", 2c). **Removed 2026-11-10** (BVJ:
  “Let's actually remove the ability to add notes on footnotes,” then
  “Any notes on footnotes can be deleted”; STUDY-DESK-FIXES.md, E79): no
  "Add a note" beside Pin, and nothing that shows one. The footnote target
  is withdrawn from the format (kind 2); a note left from before reads as a
  note on its verse.

### Places and bookmarks

- **B1. Places, plural.** "Continue reading" and Read View's per-book places
  shown together, plus a few named ribbons ("Thursday group", "Morning
  reading"). **A ribbon moves while you read from it**: open a book through
  "Thursday group" and that ribbon follows you until you leave the book;
  otherwise only "Continue reading" moves (audit C25). Partly new. Small.
  Proposed. **Built on the preview 2026-10-12**: ribbons are `place`
  records with `ribbon: true`; "Continue reading" and Read View's places are
  shown beside them but stay in their own storage, not notebook records;
  the C25 rule is built ("Order of work", 1d).
- **B2. Bookmarks that remember why.** An optional label and how you got there
  (the search for "debt", the podcast episode, the Romans intro), so the list
  reads like a trail. New. Small. Proposed.
- **B3. What's new for you.** The release notes filtered to verses in your
  notebook ("Three changes since your last visit touch your verses"), using
  N3's comparison. New. Small. Proposed. The mock used three real changes:
  Romans 4:6–9 (Sep 3, "Gratified" → "How greatly fortunate"), Galatians 3:27
  (Aug 21, "submersed" → "immersed"), Romans 8:28 (Aug 3, "intention." →
  "intention, for what's beneficial."). **Built on the preview 2026-10-15**
  (phase 2a; "Order of work", 2a); run against the real feed, it finds those
  same three changes.
- **B4. Your marks beside the scrollbar.** In Read View, small ticks beside
  the scrollbar show your places, and your highlights when Read View's
  highlights are on. **No ticks for notes**, since Read View doesn't show them
  (audit C14, decided). Borrowed (code editors, Chrome's find bar). Small.

### Highlights and marks

- **H1. Your own legend.** **The legend is dropped (BVJ, 2026-10-07, with
  BDR): highlights are four colours with no names.** What stays from H1: the
  colours, kept away from the site's green; Read View's switch; the words
  for screen readers (the colour's name, "highlighted yellow"); and colours
  stored by the apps' names. (The second cue went too, 2026-10-09: a tint
  only.) As first planned: four
  colors, the same number as the apps, each with
  a meaning the reader names (promise, question, harm, liberation, anything).
  Lists and exports group by meaning. Colors stay well away from the site's
  selected-verse green. **Read View: highlights hidden by default**, with a
  new Display tray switch stored per view the way verse numbers are
  (decision 2); only then does Read View's selection panel offer Highlight
  (C2). Every highlight is announced in words ("Verse 3, highlighted as
  promise"), each color gets a second cue such as its own underline (C4,
  WCAG 1.4.1), and **colors are stored by the apps' own color names** so they
  match on every device (C8). Borrowed (inductive marking, Logos palettes).
  Small. **Decided: off in Read View by default.**
- **H2. Mark a concept through a book.** From the term lens card, mark every
  place a term appears in a book across all its renderings. *Pistis* in
  Galatians: 26 places (faithfulness 23, trust 2, allegiance 1); *sarx* in
  Romans: 28 (self-preservation 18, body 6, lineage 3, family 1). Reads only
  the records /glossary publishes (the alignment gate). **Saved as a rule**
  ("mark pistis in Galatians"), worked out from the gated data on each load,
  so marks follow newly reviewed records and new chapters (audit C23). New.
  Medium. **Shelved (BVJ, 2026-10-15): version 2.** Becomes exact once
  phase 2 of the alignment publishes.

### Sheets

- **S1. Sheets get their own page.** Add passages from the verse menu, a
  selection or the notebook; drag into order; write your own text between
  them. Saves on this computer as you type, like Sefaria's, with no account.
  Passages always come from the live text. Borrowed (Sefaria). Large.
  Proposed. Mock (`litbible.net/sheets/`): "Freedom and the Life-breath",
  Thursday group, toolbar "Present / Print ▾ / Copy for Word / Save as
  Markdown / Share…", per-passage controls "Blanks: deviation ▾" and
  "Footnotes: 5 of 5 ▾", "+ Passage / + Your text / + Question", and side
  cards for Key terms, License and Copies.
- **S2. Text as of a date, checked before printing.** A sheet shows the
  current text and the day it was checked, and flags a passage that changed
  after you added it, using N3's comparison. New. Small. Proposed.
  **Built on the preview 2026-10-20** ("Order of work", 2b).
- **S3. A key terms box, filled in for you.** Every glossary term in the
  sheet's passages with its traditional word and the Greek ("self-
  preservation, traditionally flesh, sarx"), printed as a box at the end.
  Only the LIT has the data. New. Small. Proposed.
- **S4. Leader and participant copies.** The leader's copy has every note,
  including private ones, and the answers to blanks. The participant's copy
  has the passages with their blanks, text marked to share, the questions,
  ruled space to write, the key terms box and a code per chapter. Printed
  sheets fit **US Letter or A4** (audit C27). The mocked participant copy
  ("Thursday group · October 2, 2026 · Participant copy") prints the leader's
  shared note, a QR code per chapter ("Scan to read Romans 8 in the LIT app";
  the mock's codes were real, for `litbible.net/romans-8/#v1-4` and
  `/galatians-5/#v13`), the key terms box with a line noting one term is left
  blank and its answer is on the leader's copy, a "For discussion" list, and
  at the foot `LIT_CREDIT_LINE` word for word plus each chapter's address
  ("litbible.net/romans-8 · litbible.net/galatians-5"). Borrowed (classroom
  handouts, Logos Sermon Builder). Medium. **Decided: blanks are in.** **Built on the preview 2026-10-20** ("Order of work", 3i).
- **S5. Printed codes that open the app.** Each chapter on a printed sheet
  carries a QR code: the app if installed, the website otherwise. The site's
  `apple-app-site-association` already claims every book's chapter addresses
  (`/<book>-*`) and `/glossary`; `assetlinks.json` uses `handle_all_urls`, and
  the Android app keeps its own path list, which is worth checking. The
  `qrcode-generator` library would move from a build-only devDependency to
  something the page loads (C21). New. Small. Proposed. **Built on the preview 2026-10-20** ("Order of work", 3i).
- **S6. Present mode, with a reveal.** Full screen, one passage at a time,
  large type, arrow keys, for a projector or a video call; a projector screen
  stays dark in either theme. An optional reveal (R) shows a key term's
  traditional word first, then the LIT's rendering and its footnote (F).
  The license lets a class, study group or sermon display any amount. New.
  Medium. **Decided: the reveal is in** (decision 6). **Built on the preview 2026-10-20** ("Order of work", 3j).
- **S7. A license check for commercial work.** An ordinary sheet shows no
  limits at all: it adds the credit line, keeps footnotes beside their verses
  and **links to the license terms**, and that's all. A checkbox, "This is for
  a commercial project", turns on the commercial-quotation check: how much of
  the work is LIT text against the 50% the terms allow, and whether the
  quotations amount to a complete book. BVJ's original instruction: "The
  meter should be absent or subtle and maybe only toggled on when someone
  checks a box for 'working on a project for commercial use?' or something
  like that." New. Small. **Decided: hidden unless commercial.** **Changed
  2026-11-11 (STUDY-DESK-FIXES.md, E94)**: still never a block, but a sheet
  marked commercial that goes beyond the terms now asks before Print, Copy,
  Save as, Share, or Present on its page, listing what goes beyond.
- **S8. Share without a server.** A file (the Markdown export carries the
  sheet's data) or a link (the whole sheet after the #, which browsers never
  send to a server). Test first: a developer traced Cloudflare's analytics
  beacon reading the full address at start
  (https://github.com/jwh3times/magic-agenda/issues/295), so the sheet page
  clears the # part before the beacon runs; confirm in the network log. A
  references-only sheet fits a QR code. A shared link opened on a phone or
  tablet says to open it on a computer, and the address is chosen so the apps
  could claim it later. Signed-in readers get short links (M14). Borrowed
  technique. Medium. **Decided: computers only for now** (decision 4). **Built on the preview 2026-10-20** ("Order of work", 3k).
- **S9. Copy for Word and Google Docs.** A rich copy keeping headings,
  italics and the credit line, since most bulletins are built in Word.
  Sefaria's export needs a Google account; this needs nothing. Borrowed
  (Sefaria). Small. Proposed. **Built on the preview 2026-10-20** ("Order of work", 3i).
- **S10. Blanks where the key terms go.** A participant copy can leave any
  words blank, with answers on the leader's copy. The LIT-only kind: blank the
  translation's key terms and print the traditional word beneath as the hint
  ("traditionally sin" under a blank, then the LIT's "deviation"), the paper
  version of S6's reveal. Blanks are omissions, never substitutions; the
  license allows them for teaching. **The leader chooses which footnotes
  print**, passage by passage, with Select all and Unselect all, and the sheet
  **flags any footnote that would give a blank away**, leaving it unticked for
  the leader to decide (audit C15). The mock used Romans 5:6–10 with
  "deviating" blanked: footnote c ("Or 'people characterized by deviation' or
  'deviant ones.' Traditionally, 'sinners,'…") is flagged "Gives away the
  blank". New. Small. **Decided: blanks are in.**
- **S11. Footnotes sorted by kind.** Borrowed from NET Bible, which labels
  each note tn (translator's), sn (study) or tc (text-critical). LIT
  footnotes could carry a kind (wording, background, source text, quotation;
  categories BVJ's to choose) so the footnote picker prints one kind in a
  click, Study View filters, and the apps could too. Editorial work across
  5,000+ notes, and an optional field in chapter JSON the apps read. **Decided
  2026-10-02: maybe a later project, not part of the first launch; in FIXLIST
  to consider.** The desk doesn't depend on it. Large. Content, not code.
- **S12. Editing on the Sheets page.** A sheet worked on at `/sheets` as well
  as in `/desk`'s Sheets pane, as search is both a page and a pane, with the
  ways in from the rest of the site and what two tabs on one sheet do (BVJ,
  2026-11-08). Planned, not started: see "S12. Editing on the Sheets page, and
  the ways in" before "Decisions".
- **M2. A presenter view on two screens.** The passage on the projector, and a
  second window on the laptop with the leader's notes, questions and what
  comes next. Chrome and Edge can place a window on a second screen (Window
  Management API); elsewhere the leader drags it. The two windows stay in
  step like two tabs (BroadcastChannel). Borrowed (presentation software).
  Medium. **Decided: yes.** **Built on the preview 2026-10-20** ("Order of work", 3j).
- **M3. A code on the screen so the room can follow along.** Present mode's
  first screen shows S5's QR code. New. Extra small. **Decided: yes.** **Built on the preview 2026-10-20** ("Order of work", 3j).
- **M4. A word study in one click.** From the term lens or a /glossary entry,
  "Make a word study of sarx in Romans" builds a sheet of every gated place,
  grouped by rendering, with the key terms box and starter questions. Could
  take a Strong's number too once the Greek alignment publishes. New. Small to
  medium. **Decided yes, then shelved (BVJ, 2026-10-15): version 2.**
- **M5. A sheet from a search or a topic.** On /search, "Add these verses to a
  sheet" gathers the results (or ticked ones); a topic does the same with its
  chapters. Small. **Decided: yes.** **Built on the preview 2026-10-20** ("Order of work", 3k).
- **M9. Templates, including a contemplative one.** Bible study, sermon
  preparation, a class session, or lectio divina's four movements (read,
  reflect, pray, rest). Speaks to the spiritual directors named in the origin.
  Small. **Decided: yes.** **Built on the preview 2026-10-20** ("Order of work", 3k).
- **M14. Share links for signed-in readers.** A short read-only link that can
  be switched off and needs no account to open; replaces S8's long links for
  signed-in readers. Under end-to-end encryption the key travels after the #
  (C19). Medium. Phase 4. **Decided: yes.**

### Across the desk

- **D1. Bring your own sync.** In Chrome and Edge (File System Access API;
  Chrome 122+ offers "Allow on every visit"), the reader picks a file once,
  perhaps in OneDrive, Dropbox or iCloud Drive, and the notebook saves into it
  on every change; their cloud carries it to other computers with no account
  and no LIT server. Firefox and Safari can't write to a chosen file, so they
  get "Save a copy" and "Open a copy". The file is plain Markdown, and edits
  made elsewhere come back in as long as the headings stay as written. Rules:
  one source of truth at a time (C5, below); **a note missing from the file is
  unreadable, never deleted**, deleting happens in the notebook or through an
  explicit marker, and anything unparseable goes to a review list (C17). New.
  Medium. Proposed. **Built 2026-10-12: "Save a copy" and "Open a copy"
  only** (Markdown, Web Annotation and a full backup; "Order of work", 1d);
  saving live into a chosen file still waits on T3. The mocked file format:

  ```markdown
  # My LIT notebook
  <!-- lit-notebook 1 · saved 2026-09-30 12:04 -->

  ## Romans 8:3–4
  https://litbible.net/romans-8/#v3-4
  Note · 2026-09-12

  > rendered a verdict against deviation in
  > self-preservation

  Self-preservation as the drive to protect
  my standing. Compare Galatians 5:13.

  ## Romans 4:7
  https://litbible.net/romans-4/#v7
  Note · 2026-08-14 · verse changed 2026-09-03

  "Gratified," not "blessed": the relief of
  being let off, with nothing earned.

  ## Places
  - Thursday group: Luke 15:11
  - Morning reading: Mark 4
  ```

- **D2. Search your notebook from the site's search.** The search tray and
  /search add a "Your notebook" group, searched in the browser; nothing about
  the query leaves the computer. Borrowed (ESV.org, Logos). Small. Proposed.
  **Built on the preview 2026-10-12**, in the tray and on /search, reaching
  the desk only through `loadDeskSearch()`.
- **D3. Commands in the search box.** Placement 4. Borrowed (desktop
  software). Medium. **Decided: in the search box, no Ctrl K.** **Built on
  the preview 2026-10-12**: nine commands, `>` lists them.
- **D4. Pop the notebook out.** Document Picture-in-Picture (Chrome, Edge, and
  Firefox since 151) opens a small always-on-top window holding the notebook,
  beside the text or a video call. Safari can't, so it's an extra, never the
  only way. New, experimental. Small. Proposed. **Deferred to version 2**
  (BVJ, 2026-10-21; it was phase 3l), to be revisited then.
- **D5. Lock the notebook on a shared computer.** An optional passphrase
  encrypts the notebook in the browser, for church offices and family
  computers; a forgotten passphrase loses the notes for good, so it's opt-in
  and says so. The same kind of reader-held key is how synced notes could
  stay unreadable to the LIT, so **D5 is designed with the account's
  encryption and built in phase 4**; a locked notebook writes an encrypted
  file or pauses the file with a notice (audit C6). Borrowed technique.
  Medium. **Decided: an option** (BVJ: "D5 is good for an option").
- **D6. A first-time choice, and a page that explains it.** From BVJ's answer
  to C5. The first time someone uses the notebook it asks "Where should your
  notebook live?": keep it on this computer (no account; optionally also save
  to a file) or create an account, each saying plainly what it means,
  including what's lost if the browser is cleared. A page, **"Ways to keep
  your notebook"**, linked from the choice and from sign-up, explains every
  option and every way to sign in, and how to opt out or leave an account
  later while keeping everything on the computer. Before accounts exist, the
  choice offers the computer and the file and says accounts are coming.
  Safari readers hear that Safari can clear a notebook after a week without a
  visit (C18). In Firefox and Safari the file line becomes "Remind me to save
  a copy". Small. **Decided.** **Built on the preview 2026-10-12**, worded
  without accounts (the choice is "Keep it in this browser", with or
  without a reminder to save a copy), with the "Ways to keep your notebook"
  page at `/notebook/help/#ways-to-keep`.
- **D7. Compare a verse with other translations.** **DEFERRED
  INDEFINITELY (BVJ, 2026-10-11): API.bible and the whole idea of a tab
  showing other versions are out of version 1, including "This verse".** The
  notes below are kept as the record, not the plan. Borrowed from NET's
  "Parallel". Other translations appear side by side in N10's "This verse"
  tab. **BVJ, 2026-10-08: they also get a Versions tab of their own,
  and both are in the desk's first release, with the KJV, OEB, WEB, CSB,
  NASB 2020 and NIV**: a whole chapter, one version at a time, in its own
  paragraphs and scrolling on its own (BVJ, later the same day: it needn't
  line up with the LIT); "This verse" keeps them for one verse. Status, 2026-10-02:
  - **Decided: the KJV, stored on the site.** Public-domain text taken from
    eBible.org or library.bible and kept on litbible.net like the LIT's own,
    so it needs no key, no request and no tracking, and works even if API.bible
    is ruled out. It gives readers the traditional wording they know. (In the
    UK the KJV is still nominally under a Crown patent, which in practice
    doesn't stop websites showing it.) Maybe others later: the American
    Standard Version, the World English Bible or the Berean Standard Bible,
    all public domain.
  - **To consider: API.bible** (the American Bible Society's Scripture API)
    for licensed translations. **BVJ's picks: NASB 2020, CSB, NIV.** BVJ's
    API.bible dashboard offers the NIV 2011 (Biblica) and the CSB (Lifeway)
    at $0 a month, and lists the NASB 2020 (pick 2020, not 1995). Its terms as
    read 2026-10-02:
    - The free Starter plan: public-domain and Creative Commons Bibles plus up
      to three licensed ones, noncommercial only, 5,000 requests a month, and
      "no ads, fees, freemium models or upsells"; worth confirming the site's
      donation page doesn't count. More than three licensed translations
      would mean a paid plan (Pro from $29 a month; commercial licenses from
      $10 a month per translation; API.bible bars NIV commercial use).
      Whether a paid plan allows more licensed translations for
      noncommercial use is unconfirmed; ask.
    - **A tracking script (FUMS, its Fair Use Management System)** must load
      on pages showing licensed text: it reports views with a random device ID
      and session ID, plus a hashed user ID when signed in, and sets no cookies
      by its own account. The site deliberately doesn't measure who reads what
      (M12), so it would load only when a reader opens the comparison, and the
      privacy page would name it. Ask whether openly licensed Bibles need it.
      **Read on 2026-10-08** (`pkg.api.bible/fumsV3.min.js`): it keeps the
      device ID in localStorage (`fums.dId`, no expiry) and the session ID in
      sessionStorage (`fums.sId`, gone when the tab closes), sets no cookies,
      loads nothing else, and reports to `fums.api.bible/f3` with the
      passages' tokens and those two IDs (the browser adds its usual headers,
      address included). A user ID is sent only if the site supplies one,
      and this one has no accounts. Each token says which version and
      passage was shown, and may be reused for text served from a cache.
      Defaulting the tab to the KJV means it loads only when a reader picks a
      licensed version. BVJ, 2026-10-08: "probably" acceptable.
    - **API.bible's own terms, read 2026-10-08** (the Terms and Conditions
      and the Strictly Non-commercial Use Agreement, from BVJ's account).
      The non-commercial agreement fits the site: the Collective is a
      registered 501(c)(3), and donations are links in the nav and footer
      plus the /support page, which its "minor, non-intrusive links"
      exemption covers (revocable at API.bible's discretion). Kept that way,
      the site must never show a donation popover, banner or interstitial,
      and paid courses on litbible.net would end the free plan. The Terms
      raise more:
      - **§5.4**: no "potentially controversial use" of the content, naming
        "critical race theory" and "critical queer theory" as examples. A
        liberation and inclusion translation shown beside the licensed text
        may be read as exactly that, and §3.5 lets API.bible revoke access
        at any time for any reason. This is a values question for BVJ before
        it is a technical one.
      - **§12**: licensed text must not be "freely copied", with DRM that
        limits printing to 100 verses. So no copy or print of licensed text,
        unlike everything else on the site.
      - **§4.1**: no changes to "the structure or content". No longer a
        concern: BVJ dropped lining the versions up with the LIT the same
        day, so each keeps its own paragraphs.
      - **§9.5(e)**: no mirroring the API for others. Our Worker would have
        to answer only litbible.net's pages.
      - **§7**: a copyright page linked from every page that shows licensed
        text, citing and linking API.bible and each publisher.
      - **§26**: disputes go to Christian conciliation and binding
        arbitration in Philadelphia, not to court.
      - §9.2 bars AI training on the text, §11 requires refreshing stored
        text within 30 days, and §10 requires removal within 72 hours on
        request; the plan already meets these.
      **On the talk-through list as item 21**, to discuss with BDR.
      **Three ways forward** (2026-10-08, not decided): accept the terms
      after asking API.bible about §5.4 and §4.1 in writing; ask the
      publishers (Biblica, Holman, Lockman) for licenses directly; or ship the
      first release with the SBLGNT, KJV, OEB and WEB in the panel and the
      CSB, NASB and NIV as links out to each verse elsewhere (D7's fallback),
      settling the licensed three for a later version.
    - Keep the API key out of the page: a small Worker fetches and caches the
      text; cached text must be refreshed at least every 30 days. That is the
      desk's first server code before accounts, so it may wait for phase 4 or
      get a Worker of its own. Add its origin to the CSP report-only list.
    - Display rules: each version's copyright notice, no alteration, at most
      500 consecutive verses at once, no text-to-speech or AI use of licensed
      text, no AI training.
  - **NRSVue and CEB are not on API.bible** (BVJ checked). Both cap free
    quotation at 500 verses (and under 25% of a work, not a whole book), and
    the NRSVue's terms count "all verses that can be accessed from the
    website", so a tab that can show any verse needs a license for each. The
    original 1989 NRSV is no longer licensed (except the Catholic edition), so
    ask for the NRSVue. NRSVue: Petradi Rights Management for the National
    Council of Churches (NCCrights@petradirights.com). CEB: Abingdon Press's
    permission request form (about 15 business days). Either may charge a fee;
    the site would host the text itself, like the KJV, with each publisher's
    notice. Required notices: NRSVue "Scripture quotations are taken from the
    New Revised Standard Version Updated Edition. Copyright © 2021 National
    Council of Churches of Christ in the United States of America. Used by
    permission."; CEB "Scripture quotations from the COMMON ENGLISH BIBLE. ©
    Copyright 2011 COMMON ENGLISH BIBLE. All rights reserved. Used by
    permission. (www.CommonEnglishBible.com)." I offered to draft both
    requests; BVJ hasn't asked yet.
  - **Verse numbering differs in places.** The LIT's 2 Corinthians 13 has 13
    verses and its 3 John 15, where the KJV has 14 in each, so every
    translation in the tab needs a small map, checked against its text the
    way the Sefaria map was (counts alone prove nothing). The API.bible ones
    need the same check.
  - **In the LIT's verse gaps** (Matthew 17:21 and the rest), the KJV has the
    traditional verse, so the tab can show it beside the LIT's note on why it
    isn't there.
  - **Fallback**, with no key, server or tracking: a plain link out to the
    verse on STEP Bible (free, nonprofit, no ads) or Bible Gateway, the way
    Hebrew Bible references link out to Sefaria. Bible Gateway also covers
    the NRSVue and CEB until any license comes through.
  - Still open: whether API.bible's tracking is acceptable, which other
    free-to-share translations join the KJV, and whether to request the
    NRSVue and CEB licenses. Borrowed (NET Bible). Medium with API.bible.
- **D8. A tutorial on first use, which can be replayed.** BVJ, 2026-10-05:
  "I hope to include a tutorial sequence for the Study Desk that runs on a
  user's first encounter and can be replayed later if the user wishes." A
  short guided sequence through the desk on the page in front of the reader:
  the "My Notebook" actions in the verse menu, the margin, the Notebook panel,
  commands in search, and where the notebook is kept. It can be replayed from
  the help page (M12) and the Notebook panel. Borrowed (onboarding tours in
  desktop and phone apps). Small to medium. Phase 1d. **BVJ's hope; the
  details are open.** Proposed, for when it's designed:
  - **What counts as the first encounter.** The first time the reader opens
    the Notebook panel or uses one of the desk's actions, so the reader has
    already chosen the desk, with a quiet one-time offer ("Take a short tour
    of the Study Desk?") rather than a tour that starts by itself. Starting it
    on a first visit to a chapter would put it over scripture on arrival,
    which the announcement rules forbid (CLAUDE.md, "One announcement popover
    at a time": never on a session's first pageview, never over scripture).
  - **How it meets D6.** The first-time choice also runs on first use, so
    the two need one order: the choice as a step of the tour, or the tour
    after the choice.
  - **Skippable at every step**, closed by Escape, never offered twice
    unasked. Keyboard and screen readers can follow it: focus moves to each
    step and returns to where the reader was. It respects reduced motion.
  - **The tour makes nothing real.** A step that shows a note or a highlight
    uses a sample that disappears when the tour ends, never a record in the
    reader's notebook.
  - **"Seen" is kept in this browser**, as a per-viewer convenience like the
    Display settings, and doesn't sync (display settings don't: R7). A
    cleared browser shows the offer again, which is harmless. The privacy
    paragraph names the key.
  - **It grows with the phases.** Each phase that adds something worth
    showing adds a step. A reader who has already seen the tour gets a short
    offer of just the new steps, not the whole tour again.
  - Desktop only, like the rest of the notebook (ground rule 1).
  - **Built on the preview 2026-10-12**, on these recommendations: offered
    once, right after the D6 choice (the tour follows the choice); five
    steps, only those whose target is on the page; marked seen when it
    starts; replayed from the panel's foot, the `tour` command and the help
    page; no records written. "Order of work", 1d.
- **D9. The desk as a page of its own.** BVJ, 2026-10-15: "After phases 1
  to 3 are built, creating a whole page (or subdomain?) dedicated to study
  desk, with the LIT text still available but as one thing that CAN be
  displayed rather than the primary thing." Everything built so far sits
  *around* the text: the chapter is the page, and the desk lives in its
  margin. D9 turns that over for the reader who comes to prepare rather than
  to read: a workspace whose panes are the reader's notebook, a sheet being
  written, the Greek, search, and the LIT text as one pane among them,
  shown, hidden or moved like the rest. Study View and the margin desk stay
  as they are; this is a second way in, not a replacement. Borrowed (Logos
  and Accordance workspaces; Sefaria's sheet editor with the library in a
  side panel, the survey's "sheets as a workspace of their own"). Large.
  **BVJ's idea; decided 2026-10-15 to be part of phase 3, with sheets**
  ("Decisions", 2026-10-15). The details below are BVJ's answers and
  proposals for when it's designed:
  - **A page, not a subdomain** (`litbible.net/desk/`, clear of book slugs
    per W7). Browser storage belongs to one origin, so `desk.litbible.net`
    would open with an empty notebook: the reader's notes, highlights,
    places and Display settings all live in litbible.net's IndexedDB and
    `localStorage`, and a chosen file (D1) is granted to one origin too.
    Until sync exists (phase 4), a subdomain would need its own way to move
    a notebook across, and every fetch of `/greek/`, `/search/` and the
    chapter data would cross origins. The sync service's own subdomain is a
    different thing: it holds no browser state. A page gets the separate
    feel from its name and layout.
  - **The LIT pane is the Study View text, not a third rendering.** The
    page's text has to match Study View's character for character, or
    marks can't be placed (`test/desk-anchor-dom.test.js` holds the two
    views to that). The handout already fetches a chapter's Study View page
    to read its notes from Read View, so the pane can do the same: fetch
    the built page and take its paragraphs, footnotes and term-lens data.
    If a third render path is ever added, it joins that test's sweep.
  - **BVJ's answers (2026-10-15).** Not decisions to build from yet: D9
    is fed into the plan now, and mockups wait until the work starts.
    1. **Panes: one to four at a time, rearranged freely.** All columns
       with adjustable widths, all rows with adjustable heights, or a
       combination, 1×2, 2×1 or 2×2, with adjustable sizes (BVJ's terms;
       how each is drawn is for the mockups).
    2. **The page remembers the layout.** The reader chooses between
       "remember the last layout" and "start with my default", can set
       their own default, and can go back to the original one.
    3. **The panes**: the LIT text; the equivalents of the Notebook's three
       tabs (My Notes, This verse, Greek); Go deeper, either in My Notes or
       This verse or as a pane of its own (open); sheets; and possibly a
       document pane with rich text, for handouts, manuscripts and the like
       (open whether that is part of the sheet pane or a pane of its own).
    4. **The LIT pane may hold a chapter or a whole book**, perhaps the
       reader's choice (open). "A whole book" means **the reader keeps
       scrolling from chapter to chapter without navigating**, not that
       the book is loaded at once: chapters can load as the reader nears
       them. In a whole book, footnotes are reached through their popovers,
       the This verse pane and the footnotes pane, with no list at the end
       of each chapter. **Since a chapter loads at a time anyway, the pane
       might scroll through the whole corpus**, Matthew to Revelation
       (BVJ, 2026-10-15, a thought). Drafts would need Read View's answer:
       a run of drafts shown as one stub, keeping each chapter's anchor.
    5. **Whether /desk replaces `/sheets/` or comes in addition to it is
       open.** Mockups when the work starts.
    6. **The Notebook on the reading pages stays as full as it is now.**
       /desk is a second way in.
    7. **/desk may be the place for some deferred or shelved ideas**,
       though some were set aside for reasons it doesn't change (below,
       with BVJ's answers).
    8. **Phase 2's later pieces might live better here** (BVJ wondered,
       2026-10-15), such as tracing notes across a word wherever it
       occurs. Weighed below ("Phase 2c and D9"); the word pane is now version 2
       material, shelved with N2, H2 and M4.
    9. **Phase 3 is sheets and the desk together** (BVJ, 2026-10-15),
       and **phases 2b and 2c follow it**: 2b needs sheets, and 2c's one
       piece left, M11, is the only part of it still in play.
    10. **Sheets are edited in /desk only**, as the sheet pane: one
       editor. A sheet's own address exists only for what isn't editing
       (opening a shared link, present mode, printing), which S8 and S6
       need anyway, since a shared sheet opens for people who never built
       it (BVJ accepted the proposal, 2026-10-15).
    11. **Phase 3 is not cut down to make a date** (BVJ, 2026-10-15: "no
       need to compress the scope to make it go faster. We'll be fine").
       The proposal to open /desk with two panes for Lent and add the
       free layouts later was declined; the whole of it is phase 3.
  - **Phase 3a's answers** (BVJ, 2026-10-18, from the mockups; decision
    log, "Phase 3a"). These settle answers 1 and 3 to 5 above:
    1. **Layouts: a menu, and dragging to split.** A Layout menu offers
       every arrangement, and dragging a pane to an edge of another to
       split it is included as well. The arrangements are one pane; two
       columns or two rows; three columns, three rows, one beside two
       stacked (either side), and one above or below two side by side; and
       four columns or 2×2. **Four rows is left out** (BVJ: the others
       "work well", four rows "doesn't need to be included").
    2. **`/sheets/` stays, beside `/desk/`.** It is the sheet's own address:
       a plain page for opening a shared link, presenting and printing,
       with Present, Print and "Copy into my desk". Editing is in /desk
       only, as answer 10 says.
    3. **Go deeper is a "This chapter" section at the foot of This verse**
       in /desk. That pane already follows the reader's place, the section
       changes only with the chapter, and it doesn't take one of four panes.
       Whether the margin Notebook's This verse tab gets it too wasn't asked.
    4. **A formatted document is part of sheets.** A sheet is built from
       modules the reader can add, remove, rearrange and customize, and
       comes from **several templates** (M9's among them), **plus one
       template that is a blank canvas with the full rich-text formatting
       options**, for a wholly original document. No Document pane and no
       new kind of record. Ground rule 3 holds on the canvas too: a passage
       placed there comes from the live text and stays set apart from the
       reader's words, and formatted text is sanitized on the way in and
       out.
    5. **The LIT pane scrolls the whole corpus**, Matthew to Revelation,
       loading each chapter as the reader nears it, **with no setting** for
       a chapter or a book. A run of drafts shows as one stub (Acts and
       Revelation today). Measured for the mockups: a chapter's built page
       is about 31 KB compressed (median, 45 KB at most), about 7 KB of it
       the text, footnotes and key-term data the pane uses.
    6. **Several panes of a kind may be open, and the panes that follow
       follow the LIT pane you last worked in** (option B of three; "Still
       open", "Phase 3a's smaller calls", has the other two). The LIT text
       leads; This verse, Greek and Footnotes follow; the Greek also leads
       back (the 1g answer); My Notes, sheets and the notebook's lists
       follow nothing. The **active** LIT pane is the one last scrolled,
       clicked or typed in, and its header marks it. Each following pane
       has a **Stay here** pin that stops it following and gives it its
       own passage picker. The saved layout remembers pins. Also settled:
       panes need at least 280px by 160px, the original layout is the LIT
       text beside My Notes (60/40), and the layout is kept in this
       browser.
  - **What the answers mean for the build** (notes for then, not
    decisions):
    - **Most panes exist already as modules**: the Greek tab, This verse,
      My Notes and the notebook page's lists. The sheet editor doesn't yet,
      so **phase 3 should build S1's editor to work inside another page**,
      whichever way the `/sheets/` question goes, or D9 means building
      sheets twice. That is the one thing D9 asks of the phases before it.
    - **Go deeper is worked out at build** (`go-deeper-data.ts`) and lives
      in the chapter's Study View page, so its pane can come from the same
      fetched page as the text.
    - **A whole book with footnote popovers is not Read View's text**:
      Read View prints no footnote letters. It would be each chapter's
      Study View text in turn, fetched as the reader scrolls toward it,
      and since footnote labels restart every chapter, a popover has to
      know its chapter (as Read View's verse ids already do,
      `data-chapter`). A chapter added above the reader must not move the
      text they are reading (`keepReadingPlace` holds a line through a
      reflow today).
    - **The layout is a per-browser setting** like the Display tray's (a
      `localStorage` key, named in /privacy's paragraph), unless BVJ wants
      it to sync once sync exists. The draggable widths on Study View are
      kept only for the visit (`sessionStorage`); /desk keeps its layout
      for good.
    - **A document pane with rich text raises the format question**: is a
      document a kind of sheet (a sheet whose text blocks take formatting)
      or a new kind of record? A new kind is one the apps must carry
      without showing (C8) and can't be taken back once readers hold it,
      so it is settled in STUDY-DESK-FORMAT.md before anything is stored.
      Ground rule 3 holds inside it: the LIT's words quoted in a document
      stay set apart from the reader's, and come from the live text as a
      sheet's passages do. Formatted text is stored HTML, so it is
      sanitized on the way in and out; a note's body today is plain text,
      escaped (`noteBodyHtml`).
  - **Deferred and shelved ideas, against D9** (BVJ's answers,
    2026-10-15):
    - **The Greek interleaf (1g)**: **yes, as the Greek pane**, which is
      already planned: the Greek beside the LIT pane, kept in step as
      either scrolls.
    - **Footnotes in the margin (X11)**: **yes, as a footnotes pane**
      following the LIT pane.
    - **Other versions (D7)**: **not for now.**
    - **The interleaf (N7)**: **no**; the My Notes pane already does its
      job.
    - **M10**: stays shelved; its parts live on other pages, so /desk
      changes little.
    - **Pop the notebook out (D4)**: placed in phase 3, last; panes cover most of it. Moved to version 2 on 2026-10-21.
    - **Unchanged by D9**: everything under "Considered and set aside"
      (right-click, a public gallery, AI summaries, live co-editing, Ctrl
      K, commentaries, the email when verses change, anchoring to footnote
      letters). Their reasons don't depend on where the desk lives.
  - **Phase 2c and D9** (proposed 2026-10-15, for BVJ to weigh; **shelved
    with N2, H2 and M4 on 2026-10-15**, so the word pane below is version 2
    material, and only the footnotes pane for M11 is still in play). 2c holds
    N2 (a note on a term that follows it everywhere), H2 with C23 (marking
    a concept through a book, saved as a rule), M4 (a word study) and M11
    (notes on a footnote). Each has two halves: **where it is made and
    studied**, and **where the reader meets it**.
    - **The making and studying fit /desk well, as a word pane**: choose a
      glossary term or a Greek lemma and see every gated place it occurs,
      grouped by rendering with counts, the Greek, the reader's own notes
      on those verses, and their note on the term itself. From there,
      write the term note (N2), set the concept mark (H2), or turn the
      list into a sheet (M4). M11 belongs in the footnotes pane the same
      way.
    - **The meeting stays wherever the text is**: N2's note in the term
      lens card and H2's marks on the words, on Study View and in the LIT
      pane alike. That is the point of both: the reader comes across them
      while reading.
    - **A read-only word pane needs no new kind of record**, like the
      Greek search: tracing a term and showing the notes already on those
      verses. It could come with /desk itself, and would also show how
      readers use such tracing before N2 and H2 add kinds of record to
      their notebooks, the very trial 2c was waiting for ("Order of
      work", 2c). N2, H2 and M11 still add kinds of record wherever they
      are made, so that caution doesn't change.
- **D10. The Septuagint behind a footnote.** Footnotes in 65 chapters name
  the Septuagint (113 mentions, counted 2026-10-30), as in "the Septuagint
  version of Psalm 40:6", usually where it differs from the Hebrew. Today
  a reader can't see it: "LXX Ps 51:4" stays plain, and a reference
  written out in words opens Sefaria's translation of the Hebrew, the very
  wording the footnote contrasts (E23). From the 2026-10-30 review of a
  Gemini design document (see "Decisions", 2026-10-30). **Two parts
  (BVJ, 2026-10-30):**
  - **Version 1: a link to the Septuagint in English.** Small. Not yet
    placed in a phase. A reference the footnote ties to the Septuagint
    opens Brenton's English translation (1844, public domain), the way
    apocrypha open the WEB on eBible.org (`src/lib/ebible-refs.mjs`).
    Whether eBible.org carries Brenton, and which numbering its addresses
    use, is still to check; failing that, another site with the LXX in
    English addressed by verse. The fix in E23 comes first and can ship
    on its own.
  - **Version 2: the Greek and the Hebrew in the desk.** Medium. The desk
    shows the cited verse's own text in the footnote's popover, the
    Footnotes pane and This verse: the LXX's Greek for a Septuagint
    reference, and the Hebrew for a Hebrew Bible one, so both kinds of
    reference are treated alike (BVJ's question, 2026-10-30: why show the
    one and not the other?). Borrowed (STEPBible shows the LXX beside the
    Hebrew). Hebrew Bible references keep their Sefaria link either way.
  - **The texts and their licenses** (version 2). For the LXX, Swete's
    edition (1887 to 1894) is public domain and the safe base; each
    digitized copy's own terms still need checking, and editions of
    Rahlfs (1935) built from the CCAT files come with a user agreement
    that may not allow this. For the Hebrew, the Westminster Leningrad
    Codex is public domain ("Ready for the Greek text"). Parsing is a
    separate question: the first version can show the text without it.
  - **Numbering** (both versions). The footnotes cite English numbering,
    and Psalm 40:6 is the LXX's Psalm 39:7. A link or a display needs an
    English-to-LXX verse map for the Psalms, Jeremiah and the other books
    where the two differ, the way `src/lib/sefaria-refs.mjs` maps English
    to Hebrew numbering for Sefaria.
  - **Which citations count as the Septuagint's** (both versions). A
    reference the footnote ties to it: "LXX Ps 51:4", "the Septuagint
    version of Proverbs 11:31", "the Septuagint (Isaiah 24:20)". The test
    is E23's.
  - **Starting points.** lit-xref's copy of Kalvesmaki's chart
    (`data/kalvesmaki/NTChart.htm`; see D11) pairs each Old Testament
    quotation in the New Testament with its LXX and MT verses, a check on
    the verse map. Cardo and the Greek tab's layout already serve Greek
    and Hebrew text.
  - **Ground rule 5** (version 2). The texts are files of their own beside
    the Greek tab's (`public/greek/`), with nothing added to chapter JSON
    or `/api/`.
- **D11. Cross-references of the LIT's own.** Related passages for each
  verse, built and reviewed for the LIT, **never another database taken
  over whole** (BVJ, 2026-10-30). The LIT's own footnotes are the first
  source; other lists (the Treasury of Scripture Knowledge, OpenBible.info,
  the NA and UBS indexes) are read only to find what the LIT's list missed,
  row by row. The reader meets it in This verse and in a pane on /desk.
  Borrowed (every study Bible); built from the translation's own evidence.
  Large. **Version 2 (BVJ, 2026-10-30).**
  - **Gospel parallels**, a kind of cross-reference within D11: the same
    story or saying in Matthew, Mark, Luke and John, opened side by side
    in /desk's panes. The Eusebian canons (fourth century, public domain)
    are the base list. Modern synopses (Aland's) are copyrighted, so they
    can check the list, never supply it.
  - **The starting point is the lit-xref repository**, a separate folder
    beside this one (`lit-xref`), built 2026-06-02 to 2026-06-16 and
    surveyed 2026-10-30. Its `CLAUDE.md` sets the method: outside lists
    feed candidate pools, and only `scripts/promote.py` writes the accepted
    list, each entry stamped with who identified it (BCVJ for the
    translator, footnotes included). What it holds:
    - **Accepted** (`xref/included.json`): 123 entries, all drawn from LIT
      footnotes. This is the file the site would read.
    - **Candidates**: 1,266 footnote references that the outside lists
      lack (the translator's own finds); 748 quotation candidates
      (Kalvesmaki's chart for the Old Testament, Heiser's compilation of
      the NA27 and UBS4 indexes for the deuterocanon, pseudepigrapha and
      classical writers, and a short curated list); 7,823 word-overlap
      candidates from MorphGNT; and OpenBible.info's 54,278 links with 5
      or more votes, kept as corroboration only.
    - **A review workbook** (`xref/review.xlsx`): a Decision column on
      every row, kept when the workbook is regenerated. **No decisions are
      entered yet.**
  - **To do before continuing** (found 2026-10-30):
    - Put lit-xref under git. It has no history or backup today.
    - Re-run it against today's chapters. It read them on 2026-06-14, and
      124 commits have changed chapter files since; Luke is complete now
      (its spec still says pending), and Acts and Revelation are drafts.
    - Fix the footnote audit's verse matching, which is verse-exact and
      reports false gaps: Matthew 4:15 to Isaiah 9:1 (the footnote is on
      4:16), Mark 9:44 and 15:28 (verses the LIT doesn't print), and
      probably ranges such as "Isaiah 61:1–2a".
    - Give Synoptic parallels a type of their own. 1,680 of the 7,823
      word-overlap candidates link only Matthew, Mark and Luke: they are
      Gospel parallels, not allusions, and would swamp the review.
    - Its README runs `python3`, which fails on BVJ's computer (`py` or
      `python` work).
    - Check its license (CC BY-NC-ND 4.0) against the LIT's license
      (changed 2026-10) before anything publishes.
  - **Sources still to survey**, each for gaps only: public-domain
    quotation lists (Westcott and Hort's index of Old Testament
    quotations, Dittmar's *Vetus Testamentum in Novo*, Toy's *Quotations
    in the New Testament*; coverage and digitized copies to confirm), the
    Eusebian canons, and the NA and UBS margins as a check only, since
    they are copyrighted.
  - **How it reaches the site**: a file of its own, outside chapter JSON
    and `/api/` (ground rule 5). The apps would read it only if BDR
    agrees.
- **D12. See this verse in a manuscript.** From the Greek tab's apparatus
  and from This verse, a link opens the verse in a manuscript project's
  own viewer, such as the Codex Sinaiticus Project or CSNTM's images.
  **Links only**, in a new tab: showing the images in the desk (IIIF)
  would need changes to the CSP in `public/_headers` and each holder's
  image license. The starting point is the apparatus already in the Greek
  tab (1f), which names where the editions differ. To settle: which
  projects have addresses by book, chapter and verse stable enough to
  link. Borrowed (the projects' own viewers). Small. **Version 2 (BVJ,
  2026-10-30).**
- **D13. Collections.** Named groupings the reader makes for a purpose
  ("Advent series," "Romans 8 class"), holding their own notes,
  highlights, bookmarks, pinned footnotes, sheets and passages, each with a
  page of its own at `/collections/`. Computer only, with nothing like it in
  the apps. It takes up M8's "named notebooks," which labels no longer
  cover now that they are for bookmarks alone (E149). Borrowed (Sefaria's
  collections; Blue Letter Bible's named notebooks). Medium. **Version 1, tentatively** (BVJ, 2026-11-18: "we'll
  see if we run into hiccups"). Planned and built, steps 0 to 8 merged on
  2026-11-18 and 19, and a Collections pane on /desk decided and built on
  2026-11-19 (#634, #637, and #638): see "D13. Collections" before
  "Decisions".
- **M1. Hide my notes, in one keystroke.** A switch with a shortcut that hides
  every note, highlight and mark at once, for sharing a screen or teaching
  from Study View. N8 makes it matter. Present mode already leaves notes out.
  Small. Privacy. **Decided: yes.** **Built on the preview 2026-10-08**, key
  H ("Order of work", 1c).
- **M7. A trash with undo.** Deleted notes and sheets wait 30 days; matters
  more with sync, since a deletion reaches every device. Small. **Decided:
  yes.**
- **M8. Your own tags across everything.** One set of personal tags across
  notes, highlights, bookmarks and sheets, filtered in the panel and on the
  notebook page; covers named notebooks (Blue Letter Bible's takeaway).
  **Decided: yes, name open**: if the site's topics are renamed tags (see
  "Topics and tags"), the reader's own could be called labels. Small.
  **Built on the preview 2026-10-12 under the name "Labels"
  (confirmed by BVJ, 2026-11-24)**, applied from the notebook page.
  **Bookmarks only** (BVJ, 2026-11-17; STUDY-DESK-FIXES.md, E149): “Labels
  are for bookmarks.” Notes, highlights and sheets take none, and a label
  already stored on one is kept but not shown.
- **M10. Your notebook where you already look.** A "Verses in my notebook"
  filter on /release-notes; your note on a term on its /glossary entry; a
  "Your notes here" row in Go deeper. New. Extra small. **Decided: yes.**
  **Built 2026-10-15, then shelved by BVJ the same day** ("Decisions",
  2026-10-15). All three parts are on branch `claude/desk-2a-m10` (commit
  324f936), not in the tree; "Order of work", 2a, says how they worked.
- **M12. A help page, a quiet launch, and a way to say what's missing.** The
  help page is D6's "Ways to keep your notebook", plus how to back up, how to
  delete everything, and **a link to the license terms** for anything a
  reader shares. A line in the release notes and the newsletter at launch
  (the announcement slot never appears over scripture). A "Tell us what's
  missing" link in the panel opening the contact form, because the site
  deliberately doesn't measure who uses what. Small. **Decided: yes.**
  **Built on the preview 2026-10-12** as `/notebook/help/`, with the license
  terms link, a "Tell us what's missing" link to /contact/ in the panel's
  foot, and one paragraph in /privacy (effective date moved to 2026-10-13, BVJ).

## How it would be built

Through phase 3 everything runs in the reader's browser; accounts add a
server. Most hard parts exist in the repo already.

- **The gate**: `isAppPlatform()`, dynamic import on computers only; account
  pages excepted (C1), if plan C gives the site any.
- **Storage**: IndexedDB, one database, with BroadcastChannel keeping two open
  tabs in step. Ask for persistent storage (`navigator.storage.persist()`):
  Chrome grants by engagement, Firefox asks, Safari grants mainly to Home
  Screen web apps. Safari's tracking prevention clears script-written storage
  after seven days of Safari use without a visit, so the file (D1), an account
  or an export is the real backup, and the notebook says when it was last
  backed up. **Sync-ready from the first record**: a permanent ID, the time it
  last changed, a deletion marker (tombstone), a copy of the verse as it read
  (C3), and a version number on the format (C22). Format draft 1 (2026-10-05)
  makes a deletion its own `trash` record rather than a flag on the live
  record, since iOS found flag flips unreliable in sync.
- **Anchors**: verse numbers carry `data-osis` ("Rom.8.3"), which keys a note
  to its verse. A phrase note also quotes its words with a little text before
  and after (the W3C Web Annotation TextQuoteSelector, the method Hypothesis
  uses), found again each visit, falling back to the verse with N3's notice
  when gone. **Footnote letters are never anchors**: the 2026-09-03 change to
  Romans 4 relabeled notes m–v as o–x. **Phrase anchors read the text the way
  Copy does**, through `countable` and `stripBracketMarkers` in
  `chapter-tools.js`, so a quote taken in one view finds its words in the
  other (C16). The notebook becomes another consumer that must strip ⟦ ⟧ (see
  CLAUDE.md, "Bracketed passages"). Leave room for anchors on a Greek word
  (book, chapter, verse, SBLGNT word position) for the later Greek project.
  **Format draft 1 (2026-10-05) supersedes two parts of this.** A record
  names its verses by `bookKey`, `chapter`, `verse` and `endVerse`, the site's
  slugs, with OSIS derived only for the W3C export. Quotes are taken from the
  format's anchor text (`scripts/lib/anchor-text.mjs`), not from `countable`
  or Copy's text, which differ from each other (review finding 3). Phase 1a
  builds the browser half: turning a selection on the page into anchor-text
  positions and back, checked against the same vectors.
- **Drawing**: highlights use the CSS Custom Highlight API (Chrome 105, Safari
  17.2, Firefox 140), which the site already uses for a selected verse; it
  paints without changing the DOM, so Copy text, handouts, the term lens and
  search read exactly what they read today. It is invisible to screen
  readers, hence C4. Margin notes are placed from the existing `data-verse`
  spans and re-placed when the Display tray reflows the text.
- **Accessibility**: a verse number with a note or highlight says so in words
  ("Verse 3, has a note, highlighted as promise") and the panel lists
  everything (C4). Notes sit outside the scripture's reading order, linked
  with `aria-details` (C24). The verse menu stays the keyboard and screen-
  reader route. Notes stay reachable from the margin and panel with verse
  numbers or key terms switched off; say so in those settings' help text
  (C10). The margin "+" adds no tab stop. Single-key shortcuts (N, B) obey the
  existing Keyboard switch (WCAG 2.1.4).
- **Formats**: Markdown for people, every heading linking to its verse. JSON
  in the W3C Web Annotation shape for everything attached to the text (its
  motivations cover bookmarking, commenting, highlighting, questioning,
  tagging and linking), and a small versioned LIT format for sheets and
  places, which Web Annotation can't express (C22). Printing through the
  existing `print.css`, plus a rich copy for Word. Draft 1 (2026-10-05)
  refined this: the logical records in `STUDY-DESK-FORMAT.md` are the shared
  form, each store maps them in its own way, and the W3C shape is the export
  file for marks on the text.
- **Reuse**: `joinPieces` and `assembleHandout` for copying; `print.css`,
  `PrintCredit` and `LIT_CREDIT_LINE` for paper; the shared panel
  (`lit-panel.js`); `linkScriptureRefs`; the term lens data and the alignment
  gate; `parseDetail` from the release notes page for N3's before and after.
- **The contract**: no change to chapter JSON, `/api/`, the glossary feed or
  anything the apps read. The privacy page gains one paragraph.
- **Plumbing (C21)**: notebook, sheet and account pages are noindex and stay
  out of the sitemap and Pagefind. Sign-in forms update the enforced CSP
  `form-action` list. The account Worker gets its own CI job and Dependabot
  stream (as `workers/contact-form/` has) and its secrets and DNS in
  DISASTER-RECOVERY.md. The QR library ships to the page. `read-mode.js` can't
  import modules (it's loaded via `?url`), so Read View talks to the notebook
  through events, the way it reports reading positions (`rm:position`).
- **Greek and Hebrew fonts (C27)**: self-hosted, loaded only on pages
  containing those letters via `unicode-range`, the way
  `public/fonts/bracket-markers.otf` loads. Check printed sheets and present
  mode with both, and make sheets fit Letter and A4.
- **The reading column**: currently `--reading-measure` 60 × `--ch` (about
  681px at the default size, about 870px at the largest). **BVJ wants it
  narrower when the desk launches** (C9), picked side by side like the
  2026-09-27 choice of 60. Change `--reading-measure`, never `--ch`. **Picked
  2026-10-05: 52** (590px at the default size, 755px at the largest, in
  Inter). **48 on Study View chapters while the notebook is open, from
  2026-10-08** (545px and 696px).

## Accounts and sync

**For BDR's Claude (BVJ, 2026-11-06): labels, if the apps want them.** An
offer, not a request: whether the apps use labels is entirely BDR's call, and
no, or not now, needs no reply. Today a record's `labels` (label ids) travel
through the apps untouched, while the `label` records themselves (kind 8, an id
and a name) sit in the website-only zone the apps never open
(STUDY-DESK-FORMAT.md, "Kinds only the website uses"), so a phone can't show
the names. To use them, an app reads kind 8 and shows a record's labels by
name; to make or apply labels, it keeps names unique ignoring case and accents,
as the website does (a new label matching an old one reuses it). Moving kind 8
out of that zone would be a format change to agree here first. Nothing on the
website changes either way. (STUDY-DESK-FIXES.md, E38.)

Added 2026-10-01 after BVJ talked with BDR. This reverses the feature audit's
"set aside: accounts and cloud sync on the web".

**Correction (BVJ, 2026-10-05).** The list below says "Decided by BVJ", but
BVJ remembers the first plan BVJ took to BDR as having no LIT account. On
2026-10-01 it was BDR's pushback, that a universal account across all devices
was better, that moved the plan toward one. Asking BDR what has shifted
since is in the 2026-10-05 reply.

**Contested since 2026-10-04.** BDR's replies propose no LIT accounts at all:
each reader's notebook stays in their own iCloud or Google account, and the
website reaches it from the browser (plan A in "The apps' replies" below).
Until BVJ and BDR decide (talk-through item 1), read this section as plan B,
the fallback. Supabase and Firebase are out under both plans.

**Superseded in part (2026-10-07).** BDR's proposal splits this plan in two:
plan B, accounts with passwords as below, and plan C, a thin service with no
passwords and end-to-end encryption. BDR's privacy wording rule rules out
plan B. See "One notebook, three homes".

**Decided by BVJ:**
- **No-login stays.** Everything works without an account.
- **An account adds full sync** of the notebook between the desktop website
  and the iOS and Android apps.
- **Sign-in methods**: email and password with two-step verification,
  passkeys, Google, and Apple (BVJ said "iCloud account").
- **First use asks** (D6), and a page explains every option including opting
  out (BVJ's addition to C5: "maybe on the register page").
- **BVJ leans toward end-to-end encryption** (C19), to settle with BDR.
- **Account pages work on every device** (C1).
- BDR is considering a **Mac app** (C18).

**"Log in with iCloud" means Sign in with Apple** as an identity method. The
notes then live in the LIT's sync service, not the reader's iCloud. Today's
iPhone app syncs through the reader's own iCloud and never touches a LIT
server. CloudKit JS could reach a signed-in person's private iCloud data from
the website, but Android readers can't use it, so cross-platform sync needs a
LIT service. Recommendation: Sign in with Apple as a way to log in, one LIT
sync service for everyone with an account, today's iCloud and Android backup
left as is for readers who never sign in, and their notes copied into the
account when they do. How the apps handle that move is BDR's call.

**What an account system takes:**
- **A server**: a Worker at its own address (for example account.litbible.net)
  with D1, in the existing Cloudflare account, outside `/api/`.
- **Store rules**: Google sign-in in an iOS app requires an equivalent private
  option, which Sign in with Apple satisfies (Apple guideline 4.8). Both
  stores require in-app account deletion (Apple 5.1.1(v)); Google Play also
  wants a web page for deletion requests. Deleting an account that used Sign
  in with Apple must revoke Apple's tokens (`appleid.apple.com/auth/revoke`).
  Both stores' privacy forms change.
- **Email to any address** for verification and resets, which the contact
  Worker's Email Routing can't send: Cloudflare Email Service (public beta
  since April 2026, needs the paid Workers plan) or Brevo's transactional email
  (Brevo already runs the newsletter). Mail to Apple's Hide My Email arrives
  only once the sending domain is registered with Apple.
- **One passkey everywhere**: add `webcredentials` to
  `public/.well-known/apple-app-site-association` and `get_login_creds` to
  `assetlinks.json`, plus the apps' own setup.
- **Linking sign-in methods**: Google on Android and Apple on iPhone make two
  accounts unless linked, and Hide My Email addresses won't match. "Add
  another way to sign in" from the first version.
- **2FA** for password accounts: an authenticator app plus recovery codes. No
  SMS (cost, and numbers can be hijacked).
- **Enforce the full CSP**: CLAUDE.md says to revisit enforcing it if the site
  gains logins; this is that moment. Sign-up needs rate limits and bot
  protection (Turnstile already guards the forms).
- **New promises**: the privacy page says personal information is collected
  only when someone chooses to send it, and that the LIT team can't see the
  apps' backups; both need rewriting (the privacy page is shared work with
  BDR). The site needs terms of service with a minimum age.
- **Account basics (C20)**: signed-in devices with "sign out everywhere", a
  full export from any device, changing an email address, and recovery codes
  kept off the device if notes are end-to-end encrypted.
- **Cost**: the paid Workers plan (about $5 a month) plus whatever sign-in
  costs. Check prices when choosing.

**Who handles sign-in** (BDR's view should decide; my lean is Supabase or
Better Auth, not Firebase):

| Option | Sign-in | For the apps | Where notes live | Trade-off |
|---|---|---|---|---|
| Better Auth on Cloudflare | All requested, via plugins | No official Swift/Kotlin SDK; apps call its HTTP endpoints | BVJ's Cloudflare (D1) | No new vendor, open source; the LIT runs it |
| Supabase | All requested; passkeys in beta (mid-2026) | Official Swift and Kotlin SDKs for auth and data | Supabase's database | Least app work; a second vendor, open source |
| Clerk, Auth0 and similar | All requested | Varies | With them | Specialists own security; price and lock-in vary |
| Firebase | No built-in passkeys (mid-2026) | Mature | Google's servers | Leave it out |

**How accounts change the plan:**
- The local notebook stays the foundation; sync sits on top.
- **One source of truth at a time (C5)**: signed out, the browser holds the
  notebook and the file (D1) is its sync partner; signed in, the account is
  the truth and the file becomes a one-way backup the site writes but no
  longer reads; locked (D5), everything at rest is encrypted with the
  reader's key, the file included (C6).
- **Conflicts keep both versions** of a note edited on two devices before
  syncing, and the reader chooses. Highlights, bookmarks and places take the
  latest change. Deletions wait in the trash 30 days on every device (M7).
  **Superseded 2026-10-09**: the newer writing wins for notes too and the
  older version is discarded (BDR's rule a, which BVJ went with; see rules a
  to e).
- Sheets stay a computer feature for now (decision 4); synced sheets would
  let the apps show them later.

### BDR's list (11 items)

Answered 2026-10-04. The answers, and what's still open, are under "The
apps' replies" below. The list is kept as it was asked.

1. **Who handles sign-in** (the table above).
2. **Whether the LIT can read synced notes.** Standard encryption vs end-to-
   end, where only the reader's devices can read them (suits a trauma-informed
   translation, N8 especially). The cost is a recovery key the reader must
   keep. Much easier to decide before launch. BVJ leans end-to-end, which also
   settles how share links work (C19).
3. **What happens to today's iCloud and Android backup** when someone signs
   in (and signs out, or deletes the account).
4. **What syncs.** Notes, highlights, bookmarks and places certainly; sheets,
   Display settings and reading positions?
5. **Who looks after the service**: security updates and incident response.
6. **One key for the lock, the file and the account (C6).** BVJ: probably yes.
7. **The blur in the apps (C7).** Until the apps honor N8, its "hide this
   passage" setting stays on the computer, and the notebook says so when a
   signed-in reader sets it.
8. **The apps keep what they can't show (C8).** Every client preserves record
   kinds and fields it doesn't understand, and highlight colors are stored by
   the apps' own color names.
9. **Website accounts first? (M13)** Accounts could launch for computers
   before the apps join, provided the record format is agreed first. BVJ:
   probably.
10. **A Mac app.** BDR is considering one: a home outside Safari's storage
    limits (C18) that syncs like the other apps. Sheets, print and present
    mode stay on the website unless it takes them on.
11. **Link the license terms from both apps**, for example from About or
    Settings, to `https://litbible.net/read#license-terms`, opening in a
    browser. Waits on nothing; can go in the apps' next update.

### The brief for BDR

`STUDY-DESK-BRIEF-FOR-BDR.md`, written for BDR's Claude (2026-10-01, revised
2026-10-02 to say /read now opens the terms on arrival). It explains the
project, what the website will build, the decided account points, the store
obligations, and asks BDR's Claude to read the app code before answering,
correct our assumptions, and say what we missed. BVJ sent it, and both apps
replied on 2026-10-04 (recorded under "The apps' replies" below). **Revise
the brief if it is sent again.**
It deliberately leaves out the 2026-10-02 netbible.org round (N10 and D7 are
website-only; S11 and reading plans come later). Its requests, in order: (1) link the license
terms from both apps; (2) agree the record format before any code; (3) choose
the sign-in provider; (4) end-to-end encryption or not, and its cost to the
apps (Keychain/Keystore, recovery, new devices); (5) today's iCloud and
Android backups on sign-in, sign-out and deletion; (6) what syncs; (7) who
maintains the service; (8) one key (C6); (9) the blur in the apps (C7);
(10) keep unknown records and give the four color names (C8); (11) website
accounts first (M13); (12) the Mac app.

Assumptions it asked BDR's Claude to correct: notes and highlights are
anchored to verse text somehow; the apps have exactly four highlight colors
with internal names; iOS syncs notes through iCloud and Android relies on
Auto Backup with no LIT server; iOS claims `/<book>-*` and `/glossary`, and
Android's claimed paths live in its manifest; the apps extract text from raw
chapter HTML without stripping ⟦ ⟧ (CLAUDE.md notes this gap); neither app
has accounts or a server today.

Prompts it raised: anchoring across a moving text (is TextQuoteSelector plus
a verse copy workable on mobile; one shared normalization spec with test
vectors from the corpus, since website and apps must strip verse numbers,
footnote letters and ⟦ ⟧ and collapse whitespace identically, or a quote made
on one platform won't be found on the other); migrating existing app notes
(no IDs, verse copies or tombstones) without duplicates when two devices
carry the same backed-up notes; mobile background sync limits, offline
edits, clock skew under last-write-wins; whether records should carry the
content `version` they were made against and whether the apps should show
N3's notice too (the release notes feed already carries `location`); device
key storage, biometric unlock, lost phones, new devices, and passkeys vs an
E2EE key; store-review risks; deep links for printed codes and later sheet
addresses, and nothing capturing /read or account pages by mistake;
accessibility parity (highlights announced in words, a second cue besides
color); anything the apps do that the website should copy; effort and order.

The reply format it asked for: corrections; answers to requests 1 to 12 with
a recommendation, reason and app-side cost (S, M, L); a review of the record
format with the four color names; what we missed, most important first;
questions only BVJ can decide.

**The draft record format it proposed** (to react to, not adopt; phase 0 is
agreeing the real one):

```json
{
  "@context": "http://www.w3.org/ns/anno.jsonld",
  "id": "urn:uuid:7f3c1e0a-...",
  "type": "Annotation",
  "motivation": ["highlighting", "commenting"],
  "created": "2026-09-12T16:04:00Z",
  "modified": "2026-09-12T16:10:00Z",
  "body": { "type": "TextualBody", "format": "text/plain",
            "value": "Self-preservation as the drive to protect my standing." },
  "target": {
    "source": "https://litbible.net/romans-8/",
    "selector": [
      { "type": "FragmentSelector", "value": "v3-4" },
      { "type": "TextQuoteSelector",
        "exact": "rendered a verdict against deviation in self-preservation",
        "prefix": "under deviation and ", "suffix": " so that the Torah" }
    ]
  },
  "lit": {
    "schema": 1,
    "osis": ["Rom.8.3", "Rom.8.4"],
    "verseCopy": { "Rom.8.3": "…verse text as it read on 2026-09-12…" },
    "contentVersion": "v20260912.ab12cd34",
    "color": "<the apps' own color name>",
    "deleted": false
  }
}
```

Two rules for every client (C8): keep what you don't understand, untouched,
and write it back; store highlight colors by the apps' own names.

## The apps' replies (2026-10-04)

Both replies came back on 2026-10-04. BDR's Claude wrote each one from that
app's code, adding BDR's answers where the call was BDR's: "the iOS app's
reply" (iOS repo at `3b9e136`, branch `next`, 2.0 in TestFlight) and "the
Android reply". BVJ holds both documents. They aren't committed here because
they quote the apps' private code. This section records what they say and
what the review of them found (2026-10-05). Their IDs are kept so answers can
be sent back against them:
- **iOS reply**: **R1–R11** (BDR's rulings), **T1–T10** (for BVJ and BDR to
  talk through), **P1–P3** (proofs), **W1–W7** (questions for this repo).
- **Android reply**: **A-R1–A-R12** (answers to the brief's requests),
  **A-F1–A-F13** (format changes), **A-M1–A-M13** (what we missed),
  **A-Q1–A-Q14** (questions).

Android asks that each question sent back be marked "for BDR" or "for the
Android instance". Its Claude won't answer for BDR.

### BDR's proposal: each platform's own cloud, and no LIT accounts

Both replies lead with this proposal, which reverses most of "Accounts and
sync" above, the section the brief described as decided. BDR, quoted in the
Android reply: "Leaning hard toward a solution that's built entirely on each
platform's own invisible data sync at a device-level login, extended with a
'Sign in with Apple' and 'Sign in with Google' option for the website. It
doesn't solve for cross-platform users (rare!) or users who don't want to use
either login type (also rare) but maybe we can brainstorm options."

- **Plan A (BDR's).** An iPhone reader's notebook stays in their own iCloud:
  the app's CloudKit private database, container `iCloud.com.litbible.app`.
  An Android reader's notebook moves into the hidden app-data folder of their
  own Google Drive (scope `drive.appdata`). The website reaches either one
  from the browser. **LIT holds nobody's notes**, so there are no LIT
  accounts, passwords, two-step codes, reset emails, account pages, account
  deletion or email service. "Sign in" means "connect the cloud your phone
  already uses". On Apple's side that is CloudKit's web sign-in with the
  reader's Apple Account, which opens this app's iCloud data to the page and
  gives the website no email address. It is **not** the "Sign in with Apple"
  identity product the Android reply quotes BDR naming; the iOS reply has
  this right. BVJ's own words on 2026-10-01, "iCloud account", were closer to
  plan A than this file's reading of them as Sign in with Apple.
- **Plan B (the fallback).** If a proof fails, a LIT service on Cloudflare:
  Workers and D1, Better Auth, called over plain HTTPS.
- **Supabase and Firebase are out** under every plan (R1, A-R3). The iOS
  repo has had this as a standing rule since a Supabase sync prototype was
  built and deleted in spring 2026.
- **Under plan A, BDR would also drop the notebook file (D1) as a way to
  sync** (T3). It works only in Chromium browsers, and connecting iCloud or
  Google does the same job from any browser, including for a reader with no
  phone.
- **Plan A leaves two readers uncovered.** One is a reader with both an
  Apple and an Android device, whose two notebooks would never meet (T4).
  BDR: "probably a known gap, but maybe the website bridges". The other is a
  reader who wants neither sign-in. BDR: keep it open. The Android reply
  lists four options for the first reader: the website merges both stores
  while open; export and import; one app also speaks the other store; a
  small LIT relay later.

Before anyone commits to plan A, three things need proving:
- **P1. The iOS app accepts a note the website writes into iCloud.** The test
  has to pass on the current release and on 1.27. It covers edits, deletes,
  long notes, an app edit keeping a field the app doesn't model, and listing
  changes without new search indexes. Apple documents the record layout
  for reading ("Reading CloudKit Records for Core Data": `CD_` record types
  and fields, record names `CD_<Entity>_<UUID>`, the
  `com.apple.coredata.cloudkit.zone` zone) and says CloudKit JS can reach
  those records. Nothing documented says Core Data will import a record
  another client wrote. BDR creates the CloudKit web token in BDR's developer
  account.
- **P2. Android's notes can be reached from the website. The Android reply
  answered no.** Today they sit in Android Auto Backup: one file,
  `backup/annotations.json`, uploaded about once a day and restored only
  on a new install, which nothing else can read. Plan A means Android
  builds Drive app-folder sync from nothing (M to L), and adds back a Google
  library the app removed before 1.0. Still to prove: that the Android app
  and the website, as two clients of one Google Cloud project, see the same
  app-data folder, and what happens when a reader's Google storage is full.
- **P3. Three unverified points.** Whether a reader with Advanced Data
  Protection can use the website's iCloud sign-in. What each store's privacy
  answers become under plan A. The shared Drive folder from P2.

### BDR's rulings on the app side

| Topic | iOS | Android |
|---|---|---|
| License link | In 2.0's public archive if the details are ready in time; otherwise 2.0.1 or November's 2.1 (R9) | In 1.3, this October. Needs two sentences of approved wording by mid-October (A-R1, A-Q10) |
| Today's sync | iCloud stays for Apple readers whatever else is built (R2) | Turning sync off leaves the notes on the phone (A-R5); Auto Backup keeps running underneath |
| Encryption | End-to-end only if recovery is safe; under plan A LIT never holds the notes, which BDR counts as meeting that (R3) | "Probably ordinary encryption to start, and E2E later" (A-R4) |
| Bookmarks | Full bookmarks **and named ribbons** in the first synced release (R4) | Bookmarks sync. Android has none today, only the `bookmark` note marker, and doesn't mention ribbons |
| Reading place | Open (T5) | Syncs (A-R6) |
| Sheets | Kept in the reader's cloud, not shown in the app (R7) | Synced and carried untouched (A-R6) |
| Display settings | Don't sync (R7) | Don't sync (A-R6) |
| 30-day trash | The app matches it (R5) | Needs its own trash: Drive app-folder files can't be put in Drive's trash |
| The blur (N8) | Honoured in the first synced release, VoiceOver included, on every route into a passage (R6) | Honoured in the launch build; a solid veil before Android 12 (A-R9) |
| Colour names | `yellow` `green` `blue` `pink` (R8) | The same (A-R10) |
| Note markers | Asks the website to carry all seven by name (R8) | Proposes `lit.noteType` (A-F3) |
| How sync is offered | Under plan A the app has no sign-in screen at all | A Settings row and one dismissible mention in My Notes, never a prompt at launch (A-R3) |
| Date | Ready by Ash Wednesday, **February 10, 2027**; app work may start after the November build (R10) | Full sync in the app on February 10; nothing public before December; building from about Christmas (A-R11) |
| Mac app | Planned and may move to spring. Shares the phones' iCloud with no extra sync work; printing is among its first features; some notebook features may reach it before the phones (R11) | — |
| Who looks after it | Nobody needed under plan A; open for plan B (T8) | Shared between BVJ and BDR, names to come (A-R7) |

### What the apps already do

The brief's assumptions underrated both apps. Built separately, they already
do much of what N3 plans:

| | iOS | Android | The website's plan |
|---|---|---|---|
| IDs | A UUID since the first release, the same on every Apple device | A UUID from creation, kept through backups | A permanent ID |
| Highlight and note | Two records (`type`) | Two records (`type`) | One record, two motivations (the draft) |
| Anchor | `paragraphId` (the paragraph's position in the chapter, from 0: `romans-ch8-p2`), UTF-16 offsets in the words-only text, `selectedText`, 20 characters of context each side (words only), `verse` and `endVerse` | Offsets in the text as displayed (verse numbers and footnote letters included, so never synced), the selected words, 20 characters each side **from the displayed text**, first verse only | Verse (`data-osis`) plus a TextQuoteSelector, reading the text the way Copy does (C16) |
| When the words change | Same offset, then a unique match, then context to choose, then context alone (marked `shifted`, old words kept), then `orphaned`. A notice offers Re-read in Context, Keep, Delete (since 1.1) | Same place, unique match, context to choose, **adopt the words now between the context**, give up. A notice in two registers ("carried along", "couldn't find your words"); the reader's first wording is kept until they've seen it | Compare against the verse copy, then fall back to the whole verse with N3's notice |
| Verse copy | None (`previousSelectedText` after a guess) | None | Yes (C3) |
| Content version on a record | No; `changedInUpdate` names the update that moved it | No, though the app knows it | Yes |
| Deletes | Removed outright. `isDeleted` exists but is unused, because flag flips on synced records propagated unreliably in testing | `isDeleted` plus a bumped `updatedAt`, never purged | A tombstone |
| ⟦ ⟧ | Kept, and counted in offsets; removing them has waited in its roadmap since September | Kept; the strip isn't built yet | Stripped |
| A highlight across paragraphs | One record per paragraph, sharing a `groupId` | Slices sharing a group ID, "internal; should not leak" | — |
| Overlapping highlights | A same-colour highlight that overlaps or touches merges | Same colour touching merges (a space counts as touching, a line break doesn't); a new colour trims an old one | — |
| Re-anchoring changes `modified` | Yes | Yes | — |
| Reading place | One per book, in iCloud (book, chapter, paragraph, date) | One for the whole app, a scroll position in pixels, not backed up | `lit_last_read` (book, chapter, verse) plus Read View's place in each book |
| Claimed links | 27 `/<book>-*` patterns and `/glossary`, from this repo's `apple-app-site-association` | `/{book}-{chapter}` per book in the manifest, `#v3` and `#v3-5` honoured; `/glossary` not claimed | — |
| Accessibility | A highlight is colour only and VoiceOver doesn't announce it; notes have a marker glyph and a dotted underline. An accessibility push is planned around Christmas | A highlight is colour only and TalkBack doesn't announce it; My Notes shows an unlabelled colour dot; notes have a labelled margin mark | C4 |
| Worth copying | Notes kept out of the phone's system search (BDR, September: a note is often grief, doubt or confession); whole-word selections that take closing punctuation | Deleting never asks and is always undoable from one bar | — |

Both apps have **seven note markers**: `note`, `emphasis`, `question`,
`heart`, `bookmark`, `lightbulb`, `flame` (iOS reads an old `star` as
`emphasis`). The iOS app's book keys are the site's slugs, as the Android
app's are, and neither app has an OSIS table.

### Where the two replies disagree

Same BDR, two apps. Each of these is a format decision, not a detail:
1. **Reading place**: settled as syncing on Android (A-R6), open on iOS
   (T5).
2. **Deletes and the trash.** iOS wants the trash as a record kind of its
   own (delete the live record, create a trash record), because flipping a
   flag on synced records was unreliable. Android wants a tombstone kept
   after the 30 days, with the content dropped, so that a phone restored
   from an old backup can't bring a deleted note back (A-M3, A-F10). The
   two fit together: a trash record holds the whole item for 30 days, then
   only its ID and deletion time, indefinitely.
3. **A highlight across paragraphs.** iOS asks the website to write one
   record per paragraph with a group ID (W5). Android says the slicing is
   internal and mustn't reach the shared format (A-F1).
4. **Overlapping highlights**: two different merge rules. Unless they become
   one, the clients will rewrite each other's marks back and forth (A-M5).
5. **Context length**: both apps store 20 characters but measure them
   differently. Android proposes 32 in normalized characters (A-F6).
6. **When the words are gone.** Both apps place the mark on whatever now
   sits between the old context, and flag it. The website's plan falls back
   to the whole verse. Android raises this as BDR's call (A-F5, A-Q6). iOS
   doesn't raise it.
7. **Bookmarks.** iOS will build bookmarks and ribbons; Android promises
   neither ribbons nor a way to show bookmarks yet. Both apps' `bookmark`
   note marker is a different thing from the website's bookmarks (B2)
   (A-Q13).
8. **Encryption**: the two are worded differently but agree in effect.
   Nothing is end-to-end at launch under either app's answer.
9. **Start of app work**: after the November build (iOS), or about
   Christmas (Android).
10. **Links**: `/glossary` opens the iOS app but stays in the browser on
    Android.

### What the review found (checked against this repo, 2026-10-05)

1. **The iOS paragraph ID isn't permanent.** `paragraphId` is a position in
   `paragraphs[]`, and positions move. This repo keeps a block's own ID
   permanent by retiring the IDs of merged blocks rather than renumbering,
   and the position of everything after a merge still shifts. Twice so far
   on published chapters:
   - Matthew 20, 2026-08-18: 21 blocks became 15 when 20:1–16 was set as
     one paragraph, moving the 14 blocks that hold 20:17–34.
   - Romans 3, 2026-09-06: 12 blocks became 11 when the 3:10–18 catena was
     set as poetry, moving the 4 that hold 3:18–31.

   **Question for the iOS instance:** does re-anchoring look beyond the
   stored paragraph? If not, notes made in those passages before those
   dates were misplaced or orphaned. For the shared format: anchor on verse
   and quote. If a paragraph is ever needed, use the block's own ID
   (`romans-3-p9`), which never moves.
2. **Ten bracketed paragraphs, not nine.** The iOS reply's list leaves out
   `luke-22-p18` (Luke 22:43–44, published 2026-09-17).
3. **The website has two text models today, and neither is the spec.**
   `countable` places a selection and finds it again on the other view's
   page. It drops verse numbers, footnote letters and all whitespace, but
   **keeps ⟦ ⟧**. Copy text (`cleanForShare`) strips ⟦ ⟧, collapses
   whitespace and keeps line breaks. So "read the text the way Copy does"
   (C16) still has to be made precise.
4. **Corpus facts for the spec** (all 210 published chapters):
   - No word joiners, zero-width characters, soft hyphens, decomposed
     accents or characters outside the Basic Multilingual Plane.
   - `&nbsp;` appears only as an entity (6,540 times), never as a literal
     character.
   - The only published `<br>` is 2 Corinthians 6:2.
   - Inline images appear only in draft placeholders (Acts and Revelation).

   So the rules for Unicode composition, word joiners and images (iOS
   §3.5, A-F4) are defensive, and their test vectors have to be made up.
   UTF-16 offsets equal code-point offsets in today's text, and JavaScript,
   Swift's `utf16` view and Kotlin all count UTF-16 natively.
5. **The bracket strip is the apps catching up.** Both apps already have it
   queued, and this repo strips ⟦ ⟧ in every extractor. Deciding T7 settles
   the order, not the direction.
6. **Under plan A the website is the only client that speaks both stores**,
   and the only place a bridge could ever live. Neither reply sizes the
   website's side; Android only asks (A-Q7). Two adapters, the iCloud schema
   review and the spec are website work the plan's phase 4 never had.
7. **iOS writes re-anchored offsets into the synced record.** Each Apple
   device re-places its notes after a content update and saves the ones
   that moved. The rule both replies want the website to keep (W2: resolve
   for display, never write back) doesn't hold while the apps do this. Both
   apps already plan to stop re-anchoring from changing `modified` (iOS
   §3.9, A-M4). Under plan A the offsets also live in the iCloud record, so
   each content update still sends a write from every Apple device. Ask
   whether iOS can keep its offsets on the device instead.
8. **Browser sessions without a server are short.** Google's browser-only
   flow issues hour-long access tokens with no refresh token, and renewing
   one opens a popup the reader has to start. CloudKit JS keeps its session
   in browser storage, which Safari clears after seven days without a visit.
   "Connect once" may become "connect most visits", so P1 and P2 should
   both test a reader returning a week later. A small Worker that only
   exchanges Google tokens would fix Google's half while holding no notes,
   but it would hold a credential to readers' Drive folders.
9. **Advanced Data Protection.** Apple's security guide says ADP end-to-end
   encrypts CloudKit fields a developer marks as encrypted, **and all
   CloudKit assets**. Core Data moves a value that won't fit in a 1MB
   record into an asset field. So for an ADP reader, the website could
   probably read ordinary fields but not an oversized note. That is an
   inference, to check in P3.
10. **The iCloud schema is permanent** (iOS §4.3). Website-only kinds
    (sheets, labels, concept-mark rules, the colour legend) don't need
    columns of their own. Put them in a zone the app never opens, under one
    generic record type (kind, a JSON payload, a modified time), deployed
    once. A later kind then needs no deploy, and the app can't damage what
    it doesn't read. On Drive, one JSON file per record (A-F2) is already
    generic.
11. **Under either plan, the page will hold credentials to readers' notes.**
    Under plan A that is a live token for their iCloud or Drive data, so a
    script injected into litbible.net would become a notes leak. CLAUDE.md
    says to revisit enforcing the full CSP "if the site ever gains
    logins/accounts/sessions". This is that moment, and the CloudKit and
    Google origins join the allowlist.
12. **Ash Wednesday is Lent's first day**, when study leaders would want
    sheets (phase 3). The current order puts sheets before sync. Under plan
    A the apps' sync doesn't depend on the website: iOS syncs today, and
    Android's Drive sync stands alone. The website can join after February
    10 without holding the apps back. Under plan B everything waits on the
    service. That is a schedule argument for plan A.

### Proposed answers to W1–W7 (for BVJ to confirm)

- **W1. The spec and its test vectors: yes, written here.** This repo has
  the corpus, `stripBracketMarkers` and the extractors. Proposed rule:
  - NFC.
  - Drop verse numbers and footnote letters.
  - Strip both bracket forms **before** collapsing whitespace (pending T7).
  - `&nbsp;` becomes a space; zero-width characters are removed.
  - A poetry line break or `<br>` becomes `\n`; other whitespace runs
    collapse to one space. **Draft 1 changed this** (2026-10-05): every block
    boundary, a poetry line or `<br>` included, becomes one space, so the
    three implementations can't drift over line breaks. Poetry keeps its
    lines on screen and in Copy text; only anchoring flattens them
    (`STUDY-DESK-FORMAT.md`, "Why one space and not a newline").
  - Quotes and dashes stay as written in anchors. They're evened out only
    for N3's change comparison.
  - Context is 32 characters each side, in this normalized text.
  - Offsets, if any are ever shared, count UTF-16 code units.
  - The spec also states the matching rule (A-F5), not only the
    normalization.

  Vectors:
  - All ten bracketed paragraphs, including John 9:39's mid-verse `⟧`,
    which is the double-space trap.
  - A poetry block, plus Luke 1:70–75's verse numbers in mid-line.
  - 2 Corinthians 6:2's `<br>`.
  - A continuation paragraph (`hebrews-2-p4`).
  - Adjacent footnote letters.
  - Matthew 20 and Romans 3 before and after their merges.
- **W2. Resolve for display, never write back: yes.** Only the reader's own
  actions write: an edit, Keep, Mark the new words. It needs the apps to do
  the same (finding 7).
- **W3. The seven markers: yes, carried by name.** N6's question flag *is*
  the `question` marker.
- **W4. The website writes the quote, the verse and an empty `offsetSpace`,
  and the app places the note on arrival** (the iOS reply's own
  preference). This uses the path that already upgrades pre-1.1 records. P1
  has to show that 1.27 and 2.0 draw nothing wrong in the meantime.
  Computing the app's paragraph position would couple the website to a
  number that moves (finding 1).
- **W5. Yes, in the iCloud adapter only.** The website writes one record
  per paragraph with a shared `groupId`, because that's iOS's physical
  shape. The logical record and the export keep one highlight (Android's
  A-F1). The spec says how a quote is cut at a paragraph boundary.
- **W6. The complete list (draft).** Every record carries `id` (existing app
  UUIDs carry over), `kind`, `schema`, `created`, `modified` (reader edits
  only), `client` (A-F11) and `contentVersion`. Anything on the text also
  carries `bookKey`, `chapter`, `verse` and `endVerse`, in the site's slugs
  as the release notes feed's `location` already uses them; OSIS is derived
  for the W3C export (A-F9). The kinds:
  1. **highlight**: colour, quote, verse copy with its date (A-F8).
  2. **note**: plain-text body, marker, an optional quote, verse copy.
     Instead of verses, its target may be a footnote's quoted words (M11)
     or a glossary term's ID (N2).
  3. **hidden passage** (N8): a verse range and an optional note to self.
  4. **bookmark** (B2): a verse, a label, and how the reader got there.
  5. **place** (B1): the place in each book, and named ribbons.
  6. **colour legend** (H1): the reader's meaning for each of the four
     colours. **Dropped 2026-10-07**; the number is kept so the others
     don't move.
  7. **concept-mark rule** (H2): a term, a book, a colour.
  8. **label** (M8): a name; records list their labels.
  9. **sheet** (S1 to S10): one structured document.
  10. **trash entry** (M7): the whole item for 30 days, then only its ID and
      deletion time.

  Plus, optionally, a reserved envelope for an encrypted body (A-F12).
  Under plan A, kinds 6 to 9 go in the generic zone (finding 10).
- **W7. Keep new addresses clear of book slugs: yes.** `/sheets/`,
  `/notebook/` and any account page are all clear. The rule: no path on the
  site may start with `<bookKey>-` unless it is a chapter or intro. The
  iOS app's claims live in this repo (`apple-app-site-association`), so
  claiming sheet links later is a change here plus an app release.

### The talk-through list

In order. The first item blocks the rest. "Lean" is the review's
recommendation, not a decision.

| # | Question | IDs | Who decides | Where it stands |
|---|---|---|---|---|
| 1 | Plan A or plan B (now **A or C**; see "One notebook, three homes") | T1, A-Q1 | BVJ with BDR | **2026-10-09:** BDR paused the spikes; the Zoom decides whether plan A is tested at all, and October 31 holds only if they resume. **2026-10-07:** BDR is torn between A and C; **BVJ clearly prefers C** (firmer after the website's sizing; not an insistence, not decided); the proposal recommends C and tests A with spikes, deciding by October 31. Before that: BDR leaned hard to A, and this review's 2026-10-05 lean, now superseded, was **A, if P1–P3 pass by the end of October.** It keeps the privacy page's promise that the site collects personal information only when someone chooses to send it, needs nobody on call, and lets the apps launch without the website. It moves work to the website (finding 6) |
| 2 | Does "LIT never holds the notes" answer the end-to-end lean (C19)? | T2, A-Q2 | BVJ | Under plan A, Apple or Google could read the notes, as they can anything else in the account. LIT never could, and there is no recovery key to lose |
| 3 | Brackets in anchors | T7 | BVJ; the apps follow | **Lean: strip** (finding 5) |
| 4 | Reading positions: shared, or separate with ribbons crossing over | T5 (A-R6 says shared) | BVJ | **Lean: share one place per book**, stored as a verse (A-F13), so stopping on the phone moves the desk's Continue reading |
| 5 | The notebook file | T3 | BVJ | **Lean, under A: keep the Markdown export and import** (item 6 needs it) and drop live save-in-place from phase 1 |
| 6 | The reader with both Apple and Android devices; the reader who wants neither sign-in | T4 | BVJ, BDR | **Lean: a known gap at launch**, with export and import; the website bridge later. The reader who wants neither keeps the notebook in the browser |
| 7 | When a mark's words are gone | A-Q6, A-F5 | BVJ, BDR | **Lean: one rule on all three.** Use the apps' rule, with the notice: place the mark on the words between the old context, keep the old words, and write nothing until the reader chooses Keep |
| 8 | What must be live on February 10, and the fallback if one platform isn't ready | A-Q3 | BVJ, BDR | Under plan A, the website can join later |
| 9 | Can the website build two storage adapters by February 10, alongside the desk? | A-Q7 | BVJ | **Sized 2026-10-07:** 16–18 sessions at launch, more to keep up ("Sizing the website's side") |
| 10 | Who owns the Google Cloud project, the CloudKit container and the spec | A-Q4, T8 | BVJ, BDR | The container is in BDR's developer account. **Lean: the spec and its vectors live in this repo** |
| 11 | The stores' privacy answers ("No data collected" on Play) | A-Q5, P3 | BVJ, BDR | Unverified under plan A |
| 12 | The apps' License screen wording | T9, A-Q10 | BVJ | **Needed by mid-October.** Draft: "The LIT Bible is licensed under CC BY-NC-ND 4.0, with added permissions: you may print, display and share any amount for noncommercial uses such as Bible studies, classes, sermons and bulletins, and you may quote it in commercial works within set limits. The full terms, including the credit line to use, are at litbible.net/read#license-terms." Android's existing "You may not distribute modified versions" stays accurate |
| 13 | Do shared sheet links need something hosted? | T10, A-M8 | BVJ | S8's links carry the sheet after the #, so they need nothing hosted. Only M14's short links need a small store, holding sheets only |
| 14 | The N8 record, and whether hiding reaches daily readings and widgets | A-Q9 | BVJ | Shape proposed in W6; both apps list every route a hidden passage must stay hidden on. **2026-10-09:** BDR wants a longer conversation with BVJ before anything beyond the reach is settled (the Zoom's item 17) |
| 15 | Colour meanings in the apps | T6 | BVJ, BDR | **Settled 2026-10-07: dropped everywhere** (BVJ agreed with BDR's lean) |
| 16 | The alignment data in the apps: N2 and H2 shown, or only carried | A-Q8 | BVJ | **Lean: carried only, at launch** |
| 17 | The QR address | A-Q11 | BVJ | Both apps agree on `https://litbible.net/romans-8/#v3-4` |
| 18 | Bookmarks vs the `bookmark` marker; whether a quote may cross a verse or paragraph boundary | A-Q13 | the three Claudes propose | **Lean: bookmarks are their own kind**, and the marker stays a note's glyph |
| 19 | Tombstones after the trash empties | A-Q14 | the Claudes | **Yes**: BDR chose rule c's option 3 (2026-10-09), a 30-day trash and then a marker kept forever |
| 20 | **The merge and overlap rules** | A-M5, A-F7, A-F10, A-Q14 | BDR, then the Claudes | **Settled 2026-10-09**: answered by BDR, and BVJ went with BDR on a note's older version (discarded; the Zoom's item 15). See "Questions for the apps" below and rules a to e. BVJ had held the website's merge engine and overlap rule for BDR's input (2026-10-05) |
| 21 | **API.bible's terms**: can the LIT accept them for the CSB, NASB and NIV? | D7, 1e | BVJ with BDR | **Closed 2026-10-11: BVJ deferred API.bible and other versions indefinitely, so nothing to accept for version 1.** Added 2026-10-08. §5.4 bars any "potentially controversial use" of the text, naming critical race theory and critical queer theory, and §3.5 lets API.bible revoke access at any time; §12 requires that licensed text not be freely copied, with a 100-verse print limit; §4.1 bars changes to the text's structure (no longer a concern, since the versions keep their own paragraphs); §26 sends disputes to Christian conciliation and binding arbitration. For BDR: whether either app uses API.bible or plans to, since the Collective would be agreeing to these terms for the apps too, and what BDR makes of §5.4. The three ways forward (accept after asking API.bible, license directly, or link out for the first release) are under D7, "API.bible's own terms". **Still unanswered**: BDR's proposal at draft 4d (2026-10-09) doesn't mention it |

Questions for the apps, to send back:
- **For the iOS instance:** finding 1 (re-anchoring and paragraph positions);
  finding 7 (offsets kept on the device); whether a different colour trims
  an existing highlight; whether restoring an old device backup can bring a
  deleted record back; whether a blockquote counts as one paragraph.
- **For the Android instance:** whether the app's text model can drop
  verse digits and footnote letters from its context strings without a
  migration.
- **For BDR:** items 1, 4, 6, 7, 8, 10, 11, 15 and 21.
- **For BDR, to know (added 2026-10-06):** BVJ wants readers able to attach
  notes to glossary entries and articles on the website (N11). Neither app
  shows those today. The ask is only that both apps carry such records
  untouched (the format's principle 6), and to say whether either app might
  show them later, especially glossary notes, since the apps already have
  the glossary.
- **For BDR (item 20): the merge and overlap rules. Answered by BDR,
  2026-10-09** (rules a to e in BDR's proposal; see "When notes collide"
  below). The website needed these before phase 1c, so it wouldn't build
  rules the apps would then undo. Each question with BDR's answer:
  1. **Which write wins.** With no store revision to go by (importing a
     file, say), the newer `modified` wins, accepting that a device whose
     clock is wrong can make an older edit win. Where a store has a revision
     (a CloudKit change tag, a Drive file version), the revision decides, as
     the format already says (A-F7).
     **BDR: the newer `modified` wins everywhere**, store revision or not
     (rule a's option 1a, "never by which device synced last"). A service's
     revision is only the "what changed since last time" cursor and the
     tiebreaker for an exact tie, and an edit time in the future is clamped
     to the service's clock on arrival. That replaces A-F7's "the revision
     decides" in draft 2.
  2. **Edits and deletions.** A record whose `modified` is later than a
     trash record's `deletedAt` comes back, and the trash record is dropped.
     That makes undo work across devices and lets an edit made offline
     survive a deletion made elsewhere. It also relies on the clock, so a
     slow clock could bring back a note someone deleted. Is that the
     behaviour both apps want?
     **BDR: yes** (rule b, option 2), "later" meaning the reader's own action
     time; the service clamps claims of the future.
  3. **A note changed on two devices.** Both versions are kept: the newer
     keeps the ID, the other becomes a second note marked `conflictOf: <id>`.
     The second note's ID is worked out from the original's ID, `modified`
     and body, so importing the same file twice doesn't add it twice. That
     would be a UUID version 8. Would either app reject a version-8 UUID?
     **BDR: no, the newer writing wins** for notes as for everything else.
     The older version (the Zoom's item 15) could have been overwritten
     (BDR's lean), kept in the trash for 30 days as "an earlier version of
     this note" (the proposal's middle way), or kept visible beside it (this
     proposal). **BVJ went with BDR (2026-10-09): it is discarded.** So
     there is no `conflictOf` copy, and the version-8 question falls away.
  4. **The trash record's fields**: `deletedId`, `deletedAt`, and `record`
     for the whole deleted record (dropped after 30 days, leaving the
     tombstone). When two devices delete the same record, the two trash
     records collapse to one: the one still holding its content, then the
     earliest, then the lowest ID.
     **BDR: a 30-day trash, then a marker kept forever** (rule c, option 3).
     The proposal's contract adds a field, the deleted record's **kind**, and
     says restoring re-creates the record under the same id. The collapse
     rule for two trash records isn't mentioned yet.
     **The website's revised proposal, built 2026-10-12 for BDR to confirm
     or change: the later deletion, with the newer content.** The survivor
     is the trash record with the later `deletedAt` (ties: the lower id), and
     it keeps whichever held copy was modified most recently. The first
     proposal above kept the earliest deletion, which rule b, answered
     since, makes wrong: an edit between the two deletions would bring back
     a record the reader deleted after editing it. Details in
     `STUDY-DESK-FORMAT.md`, kind 10.
  5. **Overlapping highlights** (A-M5). Is it Android's rule (same colour
     merges, a different colour trims the old one) or iOS's? And are marks
     that were re-found as `changed`, `verse` or `lost` left alone, so making
     a highlight never silently rewrites a mark the reader hasn't looked at?
     **BDR: Android's rule with its three details** (rule d, option 1),
     including that a highlight carrying an unread change notice is never
     touched by a new one. Settled for all three.

### Dates (superseded 2026-10-05)

The review proposed a schedule working back from February 10, 2027. **BVJ
replaced it:** the website orders its work by what makes sense for the
website, and finishes when it finishes. February 10 is BDR's goal for the
apps.
- Under plan A the apps don't wait on the website.
- Under plan B the apps' sync needs the service first, which would put it
  ahead of the website's own phases.

The format still comes first, before Christmas as Android asked.

### BVJ's answers (2026-10-05)

- **Plan A or plan B (talk-through item 1): both stay open.**
  - BVJ wants to know more about the website work each one means before
    deciding. It is laid out in `STUDY-DESK-REPLY-TO-APPS.md`, section 4.
  - BVJ asks BDR what shifted (see the correction under "Accounts and sync").
- **Two requirements under either plan:**
  - **A reader who wants neither Apple nor Google must still have a way to
    keep their notebook.**
  - **No repeated sign-in that isn't obvious, and no lost work.** BVJ named
    two reliability worries: Google Drive sync, and Safari clearing a
    CloudKit session.
- **Timing:** see "Dates" above.
- **License wording (item 12): approved as drafted.**
- **Brackets in anchors (T7): strip them.**
- **Reading positions (item 4): undecided, leaning slightly against
  sharing them.** Open to more conversation.
- **When a mark's words are gone (item 7): no preference.** Left to the
  three Claudes. Draft 1 of the format adopts the apps' approach.
- **The notebook file (item 5, T3): undecided.** BVJ wants both app Claudes'
  pros and cons first.
- **The reply goes as one document to both apps**, with platform-specific
  parts marked. That is `STUDY-DESK-REPLY-TO-APPS.md`.
- **The paragraph-position question goes to the apps now**, ahead of the
  reply. It is section 1 of that document.
- **The format drafts (W1, W6):**
  - `STUDY-DESK-FORMAT.md` holds draft 1 of the record format.
  - `scripts/lib/anchor-text.mjs` is the reference implementation.
  - `test/fixtures/anchor-vectors.json` holds the test vectors, made by
    `npm run build:anchor-vectors`.

### To be decided

BVJ asked (2026-10-05) for the less urgent questions to be listed here as
needing a decision. None blocks the format.

- **Plan A or plan C** (T1, A-Q1), with the two requirements above. Plan B
  is out under BDR's privacy wording rule (2026-10-07). The Zoom items in
  "One notebook, three homes" add: the recovery model for end-to-end
  encryption, passkeys at launch, who builds and owns the service, February
  10's scope and fallback, where shared sheet links live, and who rewrites
  the privacy page and terms.
- **Reading positions:** shared between phone and desk, or not (T5, A-R6).
- **The notebook file (D1):** a sync method, or export and import only (T3).
- **The reader with both an Apple and an Android device** (T4).
- **End-to-end encryption under the chosen plan** (T2, A-Q2).
- ~~How the reader's colour meanings appear in the apps~~ (T6): **settled
  2026-10-07, colour meanings are dropped everywhere.**
- **Ownership** of the Google Cloud project, the CloudKit container setup
  and the format spec (A-Q4, T8). Lean: the spec stays in this repo.
- **The stores' privacy answers**, including Play's "No data collected"
  (A-Q5, P3).
- **How far a hidden passage reaches** (A-Q9): daily readings, widgets,
  search, share cards.
- **Whether shared sheet links need anything hosted** (T10, A-M8).
- **Whether the apps show N2 and H2, or only carry them** (A-Q8).
- **Who looks after a service**, if plan C (T8, A-R7; Zoom item 4).
- **In the format:** bookmarks vs the `bookmark` marker
  (`STUDY-DESK-FORMAT.md`, "Still open"). The overlap rule is settled
  (rule d).
- ~~The merge rules, the trash record's fields and the overlap rule~~
  (talk-through item 20): **settled 2026-10-09**, by BDR's answers and BVJ
  going with BDR on a note's older version (the Zoom's item 15).
- **Four questions the proposal added on 2026-10-09** (the Zoom's items 14
  to 17). Three were answered by BVJ the same day: BDR's Claude drafts the
  encryption spec here (14), a note's older version is discarded (15), and
  the names stay as they are (16). **The hidden passage, at length (17),
  is still open**, for the Zoom. See the website's answers under "One
  notebook, three homes" below.

## One notebook, three homes (BDR's proposal, 2026-10-07)

**The newest record of the sync question.** Where it and the sections above
differ, this one wins. BDR's Claude wrote it with all three repos open:
"One Notebook, Three Homes", draft 2, 2026-10-07,
https://claude.ai/artifact/G4jgizQ8MTcggi4rJqez8r (anyone with the link). Its
Markdown twin, `PROPOSAL-ONE-NOTEBOOK-THREE-HOMES-2026-10-06.md`, with an
update log and checkboxes, is in BDR's LIT Handoff folder, outside every
repo. **It calls BDR "Brandon"**; this file keeps BDR and BVJ. BVJ brought it
in on 2026-10-07. It changes no code anywhere, and it replaces the
three-instance back-and-forth: on BDR's side the proposal is now the record.
**This file last read it on 2026-10-09, at draft 4d** (its header; the
footer still says 4b). Drafts 3 to 4d are summarized under "BDR's answers
and requests (2026-10-09)" below, and the sections after it are updated to
match.

**Anchoring spec version 3 (BVJ approved the choices 2026-11-03, audit 2 FA2-f
and FA2-g; BDR, please confirm them or say what to change):** a single occurrence of the quoted
words needs the context floor too, `moved` needs both sides to agree, and
matching folds quotes and dashes. `ANCHOR_SPEC_VERSION` is 3 and
`test/fixtures/anchor-vectors.json` is regenerated; the apps' resolvers and
vectors must change together. Rules in `STUDY-DESK-FORMAT.md`, "Spec version 3".
**For BDR to confirm, each in both apps' resolvers:** (1) a single occurrence
needs `min(8, stored context)` characters to agree; (2) a `moved` needs at
least 4 characters agreeing on each side stored with 4 or more, and still
carries no notice (a failed move falls to `changed` or `verse`, which do);
(3) matching folds quotes (curly and low to straight) and dashes (U+2010 to
U+2015, U+2212 to "-"), one UTF-16 unit for one, so offsets are unchanged.
The new cases are the last six of `resolve` in `anchor-vectors.json`.
**Spec version 4 rides with it (built 2026-11-07, audit 3 session 5; BVJ's
decision 1 below):** (2)'s "still carries no notice" now holds only for a
move that begins inside the record's verses or whose verses are gone; a
`moved` result carries `outsideVerses`, and such a move carries the change
notice. `ANCHOR_SPEC_VERSION` is 4, and the last three `resolve` cases are
its (two real Matthew 23 marks, one silent case). Rules in
`STUDY-DESK-FORMAT.md`, "Spec version 4".

**Audit 3's shared-format decisions (BVJ, 2026-11-07, on Claude's
recommendations; BDR, please review them and amend what doesn't work for the
apps).** Rationale and evidence are in `STUDY-DESK-AUDIT-3.md` (DI3-1 to
DI3-5 and SEC3-1, Appendices A, B and J). **All six are built on the website
(session 5, 2026-11-07)**, each written up in `STUDY-DESK-FORMAT.md` as a
proposal BDR can amend: anchor spec version 4 ("Spec version 4"), merge
vectors version 5 (kind 4 and "Clocks"), the stamp rule ("Room for skew"),
`star` (kind 2), the 1 MB ceiling ("Fields every record carries") and the
tombstone (kind 10). A change from BDR costs the website a regeneration of
the vectors and the matching code, nothing stored.
1. **A mark that moves to another verse says so** (DI3-2; audit 2's open
   question 1). Run over every chapter revision in git history, 15 of 18
   `moved` results landed on the wrong words (Matthew 23 moved marks from five
   verses onto verse 15, word for word the old formula). So a `moved` whose
   range lies outside the anchor's verses, while those verses still exist,
   carries the change notice; a move inside them stays silent. Spec version 4
   and new vectors, riding with spec 3's confirmation.
2. **A bookmark's place and its other fields merge separately** (DI3-3). A
   bookmark that moves as the reader reads is written every 2 seconds, so
   under rule a a rename, a label or "Move as I read" turned off on another
   device always loses to the reading device's next move. A bookmark carries
   `placedAt` (stamping `bookKey`, `chapter`, `verse`, `endVerse`,
   `contentVersion`) and `editedAt` (everything else); the merge takes each
   group from the copy whose stamp is newer, and `modified` is the later of
   the two. A copy without the stamps merges by rule a, so an app that hasn't
   adopted them still syncs. The follower writes only the place and
   `placedAt`. Merge vectors version 5. The only field-level rule in the
   format, so it is confined to bookmarks.
3. **Every stamp is past what it replaces** (DI3-1; the website's code, with
   this note for the apps). Within the five minutes of skew the format
   allows, a deletion, a restore, or an undo made on the slower clock was
   reversed by the merge, because only edits stamped past the version they
   replace (DI-8). Now: an edit past the version, a deletion past the record,
   a restore past the deletion, an undo past what it undoes, each by at least
   1 ms. Rules a to c and the merge vectors don't change; the apps' own stamps
   need the same step.
4. **`star` reads as `emphasis`** (DI3-5): an iOS note still carrying the old
   marker name is refused by the website today. It joins `RENAMED_MARKERS`.
   BDR, please list every marker name either app has ever written, so the
   website reads them all.
5. **A record over 1 MB is refused, whatever its schema** (SEC3-1). The size
   limits (64 KB for a note's body, 512 KB for a sheet) apply only to records
   the website can edit, so a note from a newer schema with a 40 MB body was
   kept and slowed every draw for good. `validateRecord` now refuses any
   record whose serialized size passes 1 MB, with a reason, on import and
   (when it comes) on sync. The ceiling is far above every real limit, so a
   newer client's records are untouched. The apps' import and sync need the
   same door.
6. **A deletion whose stored copy can't be read is kept as a tombstone**
   (DI3-4). Before, the whole trash record was skipped, so an older backup or
   a device that hadn't seen the deletion could bring the record back. Now the
   website keeps `deletedId`, `deletedKind` and `deletedAt`, drops the copy,
   and reports that it can't be restored. The apps should read such a record
   the same way.

No date is set for BDR to settle these with spec 3 and merge vectors 4 (BVJ,
2026-11-07): each decision that touches the apps is noted here for review
later, and the website builds its side meanwhile.

**How the website answers (BVJ, 2026-10-07): through this file.** BDR's
Claude reads this repo directly, so nothing is sent by hand and no new reply
document is written; `STUDY-DESK-REPLY-TO-APPS.md` was the last. What the
website has to say goes here, on `main`, with its date.

**The website's answers to the proposal, so far (2026-10-07):**
- **BVJ clearly prefers plan C**, launched with "don't sign in" as the
  keep-it-in-your-own-cloud option and full plan A added later only if
  readers ask. A preference, not an insistence or a decision. See "BVJ's
  clear preference" below.
- **The website's side is sized**, as the proposal asked: plan C 12–15
  sessions if BDR's side builds the service, plan A 16–18 at launch plus the
  upkeep, both as a reader's choice 26–31. See "Sizing the website's side".
- **M14's short share links stay for signed-in readers** (a
  recommendation, not decided); unsigned readers keep S8's long links and
  printed codes. See "BVJ's clear preference".
- **The encryption spec and its test vectors would be written here**, in
  November, if plan C goes ahead (the sizing's first row).
- **Capacity differs**: BVJ is on Claude Pro, BDR on the lower Max plan. So
  it favours BDR's side building the plan C service (Zoom item 4's
  recommendation), and the website's own pieces on the apps' path staying few
  and small. See "Capacity" under the
  sizing.
- **Colour meanings are dropped everywhere** (Zoom item 6; BVJ, 2026-10-07,
  agreeing with BDR's lean). The format loses the `legend` kind.
- **The website's margin is the reader's choice** (notes shown or hidden;
  dots where there isn't room), beside the Notebook panel's list. Website
  only; nothing changes for the apps.
- **2026-10-09: drafts 3 to 4d read**, and BVJ answered what they raised
  (BDR's answers and requests are in the next section):
  - **A note's older version (Zoom item 15): as BDR leans.** The newer
    writing wins and the older version is discarded, so rule a is settled
    for every kind. The website drops its "keep both" plan, its `conflictOf`
    copy and the version-8 UUID question.
  - **Pinned footnotes: agreed, by November, as part of phase 1c.**
  - **The encryption spec (Zoom item 14): agreed.** BDR's Claude drafts the
    spec and its test vectors as a pull request here. **BDR's scope in this
    repo is widened** beyond /apps and /privacy (BVJ: nothing BDR does can
    merge without review and approval). His Claude works freely on /apps,
    /privacy, encryption and app syncing, and anywhere else asks BDR "are
    you sure?" before going ahead, rather than refusing.
    `BDR-ONBOARDING.md` says so.
  - **Whether plan A is tested at all (the paused spikes): on the Zoom's
    agenda.**
  - **The apps' launch sheet: agreed.** Sync is announced once in What's
    New and kept out of the onboarding tour.
  - **Naming (Zoom item 16): the names stay, and they differ on purpose.**
    The **Notebook** is the website's panel and holds more than the reader's
    notes. Its **My Notes** tab is the apps' My Notes; its other tabs (This
    verse, Greek) are things the apps don't do. **"Study Desk"**
    is the project's name, never shown to readers, and covers more than the
    Notebook: the margin notes, the menus' actions, sync and encryption.
    One consequence, noted here rather than ruled: the proposal's draft
    What's New sheet says "the LIT Study Desk on your computer", a name
    readers never see, so that line needs other words.
- **2026-10-22: for BDR's Claude to notice. Bookmarks and ribbons are
  becoming one feature, "Bookmarks"** (BVJ; E9 under "Fixes and
  experience"). Bookmarks (B2) and named ribbons (B1) were two ideas to
  readers, and the website is merging them, with the ribbon's behavior and
  the existing red bookmark glyph as the one mark; the notebook's Places section goes,
  leaving "Continue reading" and the reader's own bookmarks. **It matters
  for syncing:** the format's `bookmark` and `place` kinds change (a
  bookmark gains a name and an optional following flag; a `place` with
  `ribbon: true` retires), so **the apps need not build ribbons as a
  separate kind** (R4 asked for "bookmarks and named ribbons"), and
  reading places don't sync in version 1 (kind 5; BVJ, 2026-10-29). Nothing is built or
  changed in the format yet; the website will say so here when it is, with
  new merge vectors. **Also**: BVJ strongly recommends that the
  `bookmark` note marker be renamed `ribbon` (E10; retiring it is the other
  option); either touches both apps' seven markers. **BDR, 2026-10-23: E9
  accepted, and the marker is renamed `ribbon`** (the format says so; the
  apps file the read-old-write-new change as NB12 on each roadmap).
- **2026-10-26: for BDR's Claude. The record format now matches the
  website's code, and rule e's guards are built** (Full Audit 1, phases
  FA1-c, FA1-d and FA1-f; `STUDY-DESK-AUDIT-1.md`). What the apps should
  pick up from `STUDY-DESK-FORMAT.md` before the format freezes:
  - **Rule e's two guards** ("Finding a mark again"; BA8). Where the quoted
    words occur more than once, an occurrence counts only when 8 characters
    of context agree; a `changed` region is at most twice the quote plus 16
    characters. Past either, that step fails and the mark ends on its
    verses with the notice. The numbers are the website's, for BDR to match
    or change (Android's own limit is "about twice plus a little").
    **`test/fixtures/anchor-vectors.json` is spec version 2**, with five new
    cases and the two numbers in its header, and the chapter vectors for
    Luke 1 and Luke 22 refreshed from today's text.
  - **The merge vectors are version 2** ("Clocks", "A clock running ahead";
    BA4, BA11, BA12): a future time is clamped on every arrival, against a
    cap that is an export file's own `exported` time when that is earlier,
    and a record that had to be clamped never beats anything the receiving
    side holds. One id is one record: a different `kind` under a known id is
    skipped.
  - **Undo and redo** (kind 10; BA7): what an undo or redo puts back is
    stamped fresh, a trash record's `deletedAt` included, and undoing an
    add deletes through the trash.
  - **Corrections, no change of rule** (BA14): times end in `Z` (an offset
    is refused); a tombstone keeps every field but `record`; the Web
    Annotation `FragmentSelector` is `v3-4`, without `#`; a `hidden`
    record's note to self is proposed as `body`.
- **2026-11-04: a question for BDR and BDR's Claude. Do the tombstones need a
  limit?** (Audit 2, DI Q4, owner decision 8; BVJ asked that it be put to
  BDR.) A tombstone is what a trash record becomes after its 30 days: the
  record's words are dropped and the rest (`deletedId`, `deletedKind`,
  `deletedAt`) is kept so a stale backup can't bring the record back
  (rule c, `STUDY-DESK-FORMAT.md` kind 10). BDR agreed on 2026-10-09 that
  the marker is **kept forever**, and the website's code does that
  (`desk-merge.mjs`, "Rule c"). What was never asked is what that means
  over years, and under sync:
  - **Where they come from.** Every deleted note, label, bookmark, sheet
    or highlight, and also every highlight join, trim and undone add, which
    the reader never sees as a deletion. A tombstone is a few hundred bytes,
    so a heavy user might hold a few thousand after years (about a megabyte)
    and an ordinary one a few dozen. Nothing prunes them, so a backup file
    and, later, a synced notebook only grow.
  - **The website's recommendation: keep them forever and revisit when sync
    is built.** Dropping old ones is the only way to bound the size, and it
    reopens the bug they exist to stop: a backup older than the cutoff would
    bring a deleted record back. A cutoff would have to be one number all
    three clients share, and applied by all three.
  - **For BDR to answer:** (1) Does either app have a limit (a CloudKit
    record or zone quota, Drive's file size, a sync payload cap, a database
    row count) that tombstones would reach in practice? If neither does,
    "forever" stands. (2) If a limit exists, is a **compaction** acceptable:
    drop a tombstone only when it is older than a stated time (a year is the
    website's suggestion) **and** the reader has synced since, so no known
    backup is older than it? (3) Do the apps already prune on their own,
    and if so by what rule, since the website's merge would then bring a
    pruned record's tombstone back from a website export? Please answer in
    this file with a date, as for the other items. No code waits on it.
- **2026-11-08: two questions for BDR and BDR's Claude, both about how a
  merge decides** (Audit 6, DI6-5; and S12's Part 4 below). Nothing is
  built for either; each answer changes `STUDY-DESK-FORMAT.md` and the merge
  vectors, so the website waits.
  **Update, 2026-11-10: both are settled on the website's side, for BDR to
  review** (BVJ: "pick your recommendation, go with it, and mark it in the
  docs for BDR to review"; Audit 8 PC8B-2). Question 1 is built as
  recommended below, in merge vectors version 7; question 2 stands as the
  whole-sheet rule, with nothing built. Both are marked **for BDR to
  review** in `STUDY-DESK-FORMAT.md`; an answer from BDR that changes either
  changes the website to match.
  1. **Should a deletion beat a bookmark's move as the reader reads?**
     Rule b says an edit later than a trash record's `deletedAt` brings the
     record back, and it compares the live copy's `modified`. A bookmark that
     follows the reader writes its place, `placedAt` and `modified` every few
     seconds (kind 4, "`placedAt` and `editedAt`"). So: the phone deletes a
     followed bookmark at 9:05; the laptop, still reading, moves it at 9:06;
     when the two meet the bookmark is back on both, at the laptop's place
     (`edge-probes.mjs`, Audit 6: `delete(t5) vs follower move(t6) →
     ["bookmark"]`). DI3-3 settled renames and switches against moves, not
     deletions.
     **The website's recommendation, for BDR to confirm or change** (not
     decided): for a bookmark carrying both stamps, rule b compares
     `deletedAt` with `editedAt`, not `modified`, since a move is reading,
     not an edit. A rename, a label or the "Move as I read" switch made after
     the deletion still brings it back; a move alone doesn't. A bookmark
     without the stamps keeps today's rule. It would be one more case in
     `merge-vectors.json` and one sentence in rule b. **For BDR to answer:**
     (a) does a delete win over a later move in the apps' resolvers, or is
     today's rule b wanted; (b) if the apps already write a move as an
     ordinary edit, would the change cost them anything?
     **Built 2026-11-10 as recommended** (merge vectors version 7;
     `STUDY-DESK-FORMAT.md`, "Clocks", "A move as the reader reads doesn't
     undo a deletion"). (a) and (b) still stand for BDR to answer.
  2. **Should a sheet merge part by part?** Today the newer copy of a whole
     sheet wins (`desk-merge.mjs`, rule a), so a leader who edits one part on
     one device and another part on a second device before they sync loses
     one of the two edits. Two tabs on one browser no longer meet this (S12, step 3:
     every change is planned over the record as read), but two devices
     would. Merging by part would take each module from the copy that
     changed it last, which needs a stamp per module and a rule for parts
     added, removed and moved on both. **For BDR to answer:** do the apps
     edit sheets at all in version 1? If they only show them, the
     whole-sheet rule stands and nothing is built; if they edit them, is a
     part-by-part merge wanted before sync ships, or after?
     **Gone with, 2026-11-10: the whole-sheet rule stands for version 1**
     (the website's recommendation). A part-by-part merge needs a stamp per
     part and rules for parts added, removed and moved on two devices, which
     is a format change worth making only if the apps edit sheets; two tabs
     of one browser are already safe (S12). If BDR says the apps edit sheets
     in version 1, it is designed then, before sync ships.
     **BVJ, 2026-12-10: the apps may edit sheets around February, if BDR
     wants it** (BDR's plan of that day, #846). So the part-by-part merge
     is designed now, to settle before the December 24 freeze
     (`STUDY-DESK-FOR-THE-APPS.md`, the entry of that date, “BVJ's
     answers”).
     **Designed and built the same day** (E319): the website proposed the
     merge (#853), and BVJ said yes to it, with a clock of its own for the
     commercial box. Sheets merge part by part at `sheetFormat` 2
     (`STUDY-DESK-FORMAT.md`, "Sheets (kind 9)," "When two copies meet"),
     for BDR to confirm (`STUDY-DESK-FOR-THE-APPS.md`, ask 31).
  Please answer in this file with a date, as for the other items.
- Everything else in the proposal (the remaining Zoom items, the sequence)
  waits on the Zoom.

### BDR's answers and requests (2026-10-09)

The proposal's drafts 3 to 4d, newest last. Each item says whose it is to
settle.

- **Draft 3 (2026-10-08):** BDR's Claude read this file (PRs #282 to #288)
  and now takes the website's answers from it. Its newest log entry (dated
  2026-10-10) reads the 1c commits of October 8 and 9 as build progress,
  not answers.
- **Draft 4: rules a to e answered** (talk-through item 20): "a1 by writing
  time (for notes too), b2, c3, d1 with the three details, e2 and e2." Four
  are as the website proposed. Rule a is not: the newer writing wins for
  notes too, by the reader's own edit time, where the website had kept both
  versions. Details under "When notes collide" below.
- **Draft 4: two definitions BDR asked for**, "the notebook" (all the kinds,
  wherever stored) and **"Two roads, one notebook"**, how the apps sync under
  plan C without syncing twice. iCloud keeps carrying records between a
  reader's Apple devices as today; signing in adds the service as a second
  road on that device; a record arriving by either road goes through the
  same merge rule; a device sends only what is newer than the service last
  confirmed, so nothing loops; the first sign-in uploads the whole notebook
  once, encrypted; signing out removes the road and deletes nothing. The
  alternative, moving the notebook off iCloud at sign-in, isn't recommended.
  On Android, signing in adds the only road (Auto Backup is a safety net,
  not a road). iOS's Claude picks the implementation. A recommendation for
  the apps; nothing changes for the website.
- **Draft 4b: the plan A spikes are paused** at BDR's word. The kit stays
  ready; the credentials and the Android probe wait on BDR's word. The Zoom
  decides whether A is tested at all, and October 31 holds only if the
  spikes resume.
- **Draft 4c: offering sync in the apps, both ways approved by BDR:**
  1. **A What's New sheet** on the first launch after the release that
     brings sync. BDR's lean, which **BVJ agreed to (2026-10-09)**: announce
     sync once there, and keep it out of the onboarding tour every new
     reader sees.
  2. **"Connect your phone" on the website**, under plan C, in the same
     release if the schedule allows, otherwise the next. After a reader signs
     in, the Notebook panel shows a link and a QR code; the service mints a
     single-use code that lives about ten minutes; the app opens with it,
     asks "Connect this iPhone to your notebook?", and on yes is signed in.
     It needs a small endpoint on the service, the panel here, and each app
     claiming one new address under `/account/`. BDR drafted the panel's
     words: "Sync with the app. Scan this code with your phone's camera, or
     open this link on it, to turn on sync in the LIT Bible app. The code
     works for ten minutes." Say "sync" and "connect", never "pair". The
     final wording had waited on item 16, which BVJ answered the same day
     (the names stay as they are).
- **Draft 4c: four new Zoom items**, so the list is now seventeen (under "The
  Zoom" below):
  - **14. BDR's Claude drafting the encryption spec.** BDR: yes, the spec
    and its test cases, as a pull request to this repo that BVJ reviews,
    once BVJ agrees. It widens BDR's scope here beyond /apps and /privacy.
    **BVJ agreed (2026-10-09)** and widened that scope (the website's
    answers, above; `BDR-ONBOARDING.md`).
  - **15. A note's older version under rule a**: overwritten (BDR's lean),
    kept in the trash for 30 days as "an earlier version of this note" (the
    proposal's middle way; BDR finds it "a bit much"), or kept visible
    beside the newer one (this file's plan). **BVJ went with BDR
    (2026-10-09): overwritten.**
  - **16. What readers call the synced marks, and whether "Study Desk"
    stays.** BDR: the "Notebook" framing came from the Markdown-file idea,
    now down to export and import; underneath, it is "feature parity and user
    content sync between the site and the apps". Options: (A) plain words,
    "My Notes" everywhere and "sync" for the feature; (B) "Notebook"
    everywhere, the apps renaming My Notes; (C) a new metaphor (Margins,
    Commonplace book, Journal). BDR leans A, possibly B, and wants a frank
    conversation about dropping "Study Desk". The proposal notes the website
    already says "My Notes" for the panel's tab and "My Notebook" for the
    menus' row, and that readers meet Notebook, Places and Sheets, not
    "Study Desk". **BVJ's answer (2026-10-09): the names stay, and differ on
    purpose.** The Notebook is the website's panel, holding more than the
    reader's notes; its My Notes tab is the apps' My Notes; "Study Desk" is
    the project's name, never shown to readers (the website's answers,
    above).
  - **17. The hidden passage, at length.** BDR wants a longer conversation
    before anything beyond its reach is settled: whether a reader can hide a
    passage from the apps themselves or only from the desk; the reach
    (agreed in principle: everywhere scripture appears, including daily
    readings, search, share cards and Siri); where the controls live in the
    apps; what the veil looks like and says; what a screen reader hears;
    whether the reader's private note shows on the veil or only on a tap;
    and whether hiding should ever expire.
- **Draft 4d: pinned footnotes, a tenth kind** (BDR). A translator's note
  the reader wants to come back to, kept by a Pin button on the footnote.
  Android ships them in 1.3 (October) and iOS in November. **The website is
  asked to match by November**: a Pin button wherever a footnote is read (the
  popover and the end list), a "Pinned footnotes" list in the panel, and the
  change notice when a pinned footnote is rewritten. The record carries the
  book, chapter and verse and the footnote's full text in the shared
  normalized form, **never its letter** (letters shift whenever a footnote is
  added earlier in the chapter), plus its order among that verse's footnotes
  where several read the same. It is found again by verse, then by its
  words. Readers see "Pin", "Unpin" and "Pinned footnotes" on all three.
  **BVJ agreed (2026-10-09): by November, as part of phase 1c.** The kind
  joins format draft 2.
- **Not answered in draft 4d**: API.bible's terms (talk-through item 21);
  the rule for collapsing two trash records of one deletion (item 20,
  question 4; the website went ahead with its own proposal on 2026-10-12,
  the later deletion with the newer content, for BDR to confirm or change);
  Android running the shared test cases ("Approved as a unit
  test; not yet run"); the license link, still planned for Android 1.3 and
  iOS 2.0, 2.0.1 or 2.1.

### Three plans, not two

The old plan B splits in two:
- **Plan A, each reader's own cloud.** As in "BDR's proposal" above: the
  app's iCloud private database or a Drive app-data folder, with the website
  reaching in. The privacy page could say "LIT never holds your notes".
- **Plan B, full LIT accounts**: passwords, two-step codes and reset emails,
  plus Apple and Google. This is "Accounts and sync" as first written. At
  best the privacy page could say "LIT holds your notes encrypted and
  doesn't read them".
- **Plan C, a thin LIT sync service, end-to-end encrypted.** A Worker with D1
  at its own subdomain, outside `/api/`. Sign in with Apple, Sign in with
  Google, or a passkey; no passwords, two-step codes or reset emails. Each
  row holds the reader, the record's id, a revision, the edit time and the
  deletion time in the clear, and everything else as ciphertext only the
  reader's devices can open. Thirty days after a deletion it drops the blob
  and keeps the row as the marker. iCloud keeps syncing a reader's Apple
  devices as today, and no-login stays the default. The privacy page could
  say "LIT holds your notes encrypted and can't read them". About $5 a
  month.

Older text in this file that says "plan B" means a LIT service in general,
which is now B or C.

**BDR's positions (2026-10-07):**
- **Conflicted between A and C.** BDR would lean A if it can be shown to
  work, because "no login needed in the apps" is the most it-just-works flow
  the apps can offer. BDR's first reaction had leaned C.
- **A wording rule for the privacy page:** if it changes, it must be able to
  say LIT *can't* read the notes, not merely doesn't. That rules out plan B,
  and plan C without end-to-end encryption. So under C, end-to-end ships
  with the first synced release, and sync without it is not a fallback.
- **Passkeys over passwords** with two-step codes for any LIT-run sign-in.
  Under A there is no LIT sign-in to design.
- **Leans against colour meanings** (H1) on any platform.
- BDR confirmed that "Sign in with Apple" meant the familiar sign-in
  buttons, which is plan C, not CloudKit's web sign-in.

**BVJ's clear preference (2026-10-07), not an insistence and not a decision:
launch plan C, with "don't sign
in" as the keep-it-in-your-own-cloud option, and add full plan A later only
if readers ask for it.** C already contains a version of A: an iPhone reader
who never signs in keeps today's iCloud sync, and LIT holds nothing. What
full A would add later is the website reaching into iCloud and Drive, and
Android syncing through Drive. The format keeps the records the same in any
store, so a second home stays an addition, not a redesign; the format freeze
should keep it that way.

What "don't sign in" means on each surface at launch:
- **iPhone, iPad and the Mac app:** iCloud sync between the reader's Apple
  devices, as today.
- **Android:** the notes stay on the device, with Auto Backup restoring them
  on a reinstall. No sync between Android devices without signing in.
- **The website:** the notebook in the browser, with export and import.

It began as a lean and became a clear preference once the sizing below
showed C's website side as the smaller one at launch and far the smaller to
keep up.

Every feature that doesn't truly need cross-device sync works without
signing in at all. The desk is already built that way (phases 1 to 3 run in the browser, and
no-login stays, 2026-10-01), so this costs nothing extra. What then needs a
sign-in: the notebook syncing between devices, and what rides on it ("What's
new for you" and Continue reading following the reader, the devices page).
One decided feature needs a sign-in without being sync: **M14's short share
links**. Recommendation (not decided): keep them for signed-in readers. A
service that hosts encrypted content it can't read, for anyone without an
account, is a home for abuse nobody can moderate. Everyone still has S8's
long links and printed codes, which need nothing hosted.

**BDR's decisions for the apps** (BDR's to make):
- **Android shows bookmarks** in its first synced release, as a Bookmarks
  list in My Notes; ribbons if the schedule allows (2026-10-07).
- **A hidden passage (N8) stays hidden everywhere scripture appears** in the
  apps, with a solid veil on Android before Android 12.
- **2026-10-05:** brackets are stripped from the apps' anchoring text (T7),
  and **Android's highlight-overlap rule is adopted on iOS**, which answers
  the apps' half of item 20's question 5.

**The proposal recommends plan C** (a recommendation; nothing is decided).
Its reasons:
- It is the only plan that meets both of BVJ's requirements: a reader who
  wants neither Apple nor Google has a way in (a passkey), and nobody is
  signed out without noticing.
- Plan A isn't serverless in practice. Silent Google reconnection from a
  browser needs a server holding refresh tokens, a credential to readers'
  Drive folders. A server holding records LIT can't read is the smaller
  trust surface.
- Plan A moves the hardest work to the website, which hasn't sized it
  (finding 6).
- Plan B's cost is mostly the passwords.
- The service is the shape of the contact-form Worker this repo already runs.

What would flip it to A: the spikes below pass, BVJ sizes the website's side
and accepts it, and both accept the two readers A leaves out at launch. Then
"LIT never holds your notes", with no recovery code for anyone to keep, is the
stronger promise.

Where each plan "just works":

| | Plan A | Plan C |
|---|---|---|
| iPhone and iPad | Zero taps; sync is already on | One tap per device, only if the reader turns sync on |
| Android | One Google consent; a sync engine built from nothing | One Google tap; a sync engine built from nothing |
| The website | iCloud web sign-in (Apple ID, password, two-step code); Google's popup hourly unless a token server is added; Safari forgets a reader who stays away a week | One tap, and the reader stays signed in |
| Recovery | Nothing new; the reader's Apple or Google recovery covers it | A recovery code to keep |
| Left out at launch | A reader with an iPhone and an Android device; a reader who wants neither account | Nobody |
| On call | Nobody, unless the token server is built | Someone, for a small service |

Under A the iPhone app still needs a release, for the new kinds and the
one-time permanent iCloud schema. "Works today" is true only of the website
reading existing iPhone notes.

### Proving plan A: the spikes

**Paused (BDR, 2026-10-09).** The kit stays ready and nothing below is
withdrawn. If the Zoom wants plan A tested, the spikes resume on BDR's word
and the decision date moves with them; otherwise the Zoom decides on the
evidence already here.

P1 and P2, turned into tests with pass marks agreed before anyone runs them,
so the result settles the question. They are throwaway pages outside all
three repos. The kit is written (BDR's LIT Handoff `spikes/` folder: both probe
pages, a README, a results sheet with the pass marks, a config template);
the Android probe app for spike 2 isn't.

- **BDR creates the credentials** (about an hour): a CloudKit web token for
  the development environment, a throwaway Google Cloud project (Drive API,
  an Android and a web client, the consent screen in testing), and two test
  Apple IDs, one with Advanced Data Protection.
- **Spike 1, iCloud from a web page** (two to three days, plus an eight-day
  wait). The sign-in steps in Chrome and Safari; reading every field; **a
  note the web writes in the app's own shape, appearing correctly in 1.27
  and 2.0 (the make-or-break test)**; editing an app note from the web; an
  app edit keeping a field only the website wrote; deleting; a note several
  thousand characters long, and where Apple moves text into an attachment;
  coming back after eight days away in Safari; the Advanced Data Protection
  account; fetching only what changed.
- **Spike 2, the Drive app folder from a phone and a web page** (about two
  days). Both see the same folder; what a web reader sees when the hour-long
  token runs out (this decides the token server); the phone a day later;
  several Google accounts on one phone; disconnecting LIT in Google's
  settings; changes since a saved cursor; a full quota (from the docs, not
  simulated).
- **Desk research:** the stores' privacy answers under A, and **BVJ's sizing
  of the website's two adapters, the bridge for mixed readers, and a token
  server** if spike 2 needs one.

**A wins** if the write, edit, extra-field and delete tests pass on both app
versions; the eight-day and Advanced Data Protection results are known and BVJ
accepts their cost to readers; Google's hourly behaviour is acceptable or a
token server is accepted; BVJ accepts the sizing; and both accept the two
uncovered readers at launch, with export and import as their way. **C wins**
if the write test fails on the version readers have, or the web's costs to
readers are judged too high. Proposed: **decide by October 31**, which now
holds only if the spikes resume (paused 2026-10-09). The format
work, and the app work marked "whatever the plan", don't change either way.

### When notes collide: rules a to e

Item 20's five questions, restated with their alternatives for BDR to
approve. The recommendation was "a2 for notes and a1 for the rest; b2; c3;
d1 with the three details; e2 and e2". **Answered by BDR, 2026-10-09: "a1
by writing time (for notes too), b2, c3, d1 with the three details, e2 and
e2."** BVJ went with BDR on the one point left to them, a note's older
version (the Zoom's item 15, 2026-10-09), so all five are settled.

- **a. A note edited on two devices before they sync:** recommended: keep
  both, and the reader picks. Highlights, bookmarks and places: the later
  write wins. (Question 3.)
  **BDR's answer: the newer writing wins, for notes as for everything else**,
  judged by the reader's own edit time, "never by which device synced last".
  The service's revision is only the "what changed since last time" cursor
  and the tiebreaker for an exact tie, and a device whose clock claims the
  future is clamped. That corrects the format's draft 1, which let a store's
  revision decide (A-F7). **The older version is discarded** (BVJ, going
  with BDR, 2026-10-09; the Zoom's item 15).
- **b. Deleted on one device, edited on another:** the later action wins; the
  service's revision decides where there is one, so clocks matter only
  without it. (Question 2.)
  **BDR's answer: yes**, with "later" meaning the reader's own action time,
  as in rule a. The trade-off is a device with a badly wrong clock, which is
  rare; the service clamps claims of the future.
- **c. The trash:** 30 days, then a marker of a few bytes kept forever, so a
  stale backup can't revive the note. (Question 4.)
  **BDR's answer: yes.** (It would also have held rule a's earlier
  versions, had item 15 gone that way; it didn't.)
- **d. Overlapping highlights:** Android's rule, which BDR ruled for iOS.
  **The rule itself is settled for all three**: the website matches BDR's
  decision (BVJ, 2026-10-07, who would have preferred letting highlights
  overlap but defers to the apps' reconciled rule). Its three details,
  **approved by BDR on 2026-10-09**: highlights in different paragraphs never merge; a
  trimmed remainder loses stray spaces at its edges; and a highlight carrying
  an unread change notice is never touched by a new one, since its old words
  are what the notice quotes. (Question 5.)
- **e. Finding a mark after the wording changes**, two guards on draft 1's
  `changed` step. A **size limit**: never guess a region much longer than
  the original (Android's is about twice plus a little). A **context
  floor**: with repeated words ("Amen."), trust a choice only when enough
  context matches. Past either, the mark goes on the whole verse, with the
  notice.
  **BDR's answer: both guards** (option 2 for each). In every uncertain case
  the reader sees the notice the apps already show, with its actions (Keep,
  Re-read in context, Delete).

### To freeze before Christmas (format draft 2)

Rules a to e as BDR answered them (2026-10-09), each with a test case, and:
- **Which write wins**: the newer `modified` on every store and for every
  kind (rule a); a store's revision is the change cursor and the tiebreaker
  only, and a future `modified` is clamped on arrival. The older of two
  versions of a note is discarded (BVJ, going with BDR, 2026-10-09).
- **The trash record** carries the deleted id, the deletion time, the
  deleted record (dropped after 30 days) **and its kind**; restoring
  re-creates the record under the same id (the proposal's contract,
  2026-10-09). The website's provisional record has no kind yet.
- **Pinned footnotes, a tenth kind** (BDR, 2026-10-09; see "BDR's answers
  and requests"): the verse, the footnote's full normalized text, never its
  letter, and its order among identical footnotes in one verse.
- **Records the website writes carry a value telling the apps "place me
  from my verses and quoted words".** This corrects W4: on shipped iOS a
  blank placement field means "legacy", so a note written with an empty
  `offsetSpace` would never reach the page. iOS proposed the new value.
- Context is 32 characters each side of a quote, in the normalized text
  (both apps agree).
- Bookmarks are their own kind; the `bookmark` marker stays a note's glyph
  (agreed). **Two changes proposed 2026-10-22 (BVJ), to settle before this
  freezes**: named ribbons fold into bookmarks (E9), and the marker is
  renamed `ribbon` (E10). **Both settled by BDR, 2026-10-23: E9 accepted,
  E10 taken as the rename.** The first retires kind 5's `ribbon: true`; the
  second touches both apps' seven markers (each reads `bookmark` as
  `ribbon` and writes `ribbon`).
- A reading place is a verse, one per book, whether or not places sync.
  (With E9, "Continue reading" is the only place the reader doesn't make.)
- Notes on glossary entries and articles (N11) name the entry by its id and
  the article by its slug, with a rule against renaming article files.
- **Under plan C the encrypted envelope is the standard wrapper**, not a
  reserved field: id, revision, edit time and deletion time in the clear,
  the rest encrypted. All merging happens on the reader's devices, which the
  format already assumed.

### Who builds what

**Changed 2026-11-23** ("Decisions", 2026-11-23): plan C is chosen; the
hidden passage is dropped from all three; and the encryption spec's next
drafts, its reference and vectors, and the service move to BVJ's side. The
lists below are as they stood on 2026-10-09.

Under plan C with end-to-end encryption:
- **Website (BVJ):** phases 1c, 1d, 2 and 3 in the website's own order.
  Asked of it on 2026-10-09: pinned footnotes, in phase 1c by November
  (BVJ agreed), and under C, "Connect your phone" with the sync work.
  Phase 4: one connector to the service, connection status and "Reconnect",
  edits queued offline, the conflict screen (with rule a settled as "the
  newer writing wins", two versions of a note no longer reach it), export
  and import. The
  encryption layer in the browser (the notebook key, the recovery-code
  screen, approving a new device). Sign-in pages that work on every device.
  Enforcing the full CSP. The privacy page and terms (shared with BDR) and a
  "Ways to keep your notebook" page. Sheet links on the service, with the
  sheet's key in the part of the link browsers never send.
  **Under A instead:** two adapters, the bridge, the token server, and
  following the iCloud schema as it grows.
- **iOS (BDR), whatever the plan:** the license link; the bracket strip;
  placing marks by each paragraph's permanent id and searching the whole
  chapter when needed (finding 1: marks made before 08-18 in Matthew
  20:17–34 and before 09-06 in Romans 3:18–31 may sit on the wrong sentence
  today); keeping offsets on the device, so a content update writes nothing
  to iCloud (finding 7); a Recently Deleted trash; bookmarks and ribbons; the
  hidden passage everywhere; the new record fields; different-colour
  trimming; two small parser fixes; export and import with a registered file
  type; VoiceOver announcing highlights. **Under C:** Sign in with Apple or a
  passkey (never required), a sync client, in-app account deletion, the
  privacy label, the notebook key in the Keychain with the recovery code,
  and two sync engines side by side (iCloud between a reader's Apple
  devices, the service as the hub), unless iOS's Claude picks a separate
  store while signed in. **Under A:** deploy the permanent iCloud schema,
  and prove the app takes records the website wrote.
- **Android (BDR), whatever the plan:** the license link (1.3); searching the
  whole chapter when a paragraph is retired; the bracket strip and shared
  normalization; one migration for the new fields and a raw copy of each
  record, since Android's backup reader drops fields it doesn't know today;
  a per-book reading place as a verse; the Bookmarks list; the hidden
  passage; TalkBack announcing highlights; export and import through the
  system picker; the shared test cases as a unit test. **Under C:** Google or
  a passkey through Credential Manager, a sync client, account deletion, the
  key in the Keystore with the recovery code, the Data safety form. **Under
  A:** Drive app-data sync from nothing, and a named owner for the Google
  Cloud project (deleting or re-issuing it strands every reader's synced
  notes).

The shared test cases: iOS matched 556 of 558 verses (the two misses are
small parser bugs, filed); Android has approved them as a unit test, not yet
run.

**Hidden-passage controls in the apps** (BDR asked: the Format menu or
Settings?). The proposal recommends no Format-menu entry: the veil carries
each passage's controls, My Notes lists hidden passages, and a quiet
"Hidden passages" Settings page holds the "show all for now" override and
the explanation. It also asks whether the apps should let a reader hide a
passage from the selection menu. BDR's to decide, and part of the longer
conversation BDR asked for (the Zoom's item 17, 2026-10-09).

### The Zoom: BVJ with BDR

Seventeen items since draft 4c (2026-10-09; thirteen in draft 2), each with
its options in the proposal. **Held on 2026-11-23**, from a newer worksheet
with its own item numbers: what it decided, and what it left for a
follow-up conversation, is under "Decisions", 2026-11-23. The list below is
kept as it stood before the call. **The proposal's recommendations, as they
stood then:**
1. **Where notes live:** C on the evidence so far. With the spikes paused
   (2026-10-09), the call decides whether plan A is tested at all (on the
   agenda, BVJ, 2026-10-09); if it is, the spikes take about three weeks and
   the decision date moves with them.
2. **End-to-end encryption and recovery:** K1 at launch. The first device
   makes a key kept in its secure storage; a new device gets it by approval
   from one that has it (a short code) or by the recovery code shown once at
   setup. Lose every device and the code, and the notes are gone. K2 (the
   passkey carries the key) to investigate later; K3 (encryption at rest
   only) is ruled out by BDR's wording. Agree now the sentence the setup
   screen says about a lost code. End-to-end rules out searching notes on the
   server, computing "What's new for you" there, and staff ever recovering a
   note, all of which the plan already does on the device.
3. **Passkeys** at launch if the schedule holds once end-to-end is sized,
   otherwise first after launch; the reader who wants neither account keeps
   the browser notebook with export and import meanwhile.
4. **Who builds and owns the service:** a separate small repo, built by BDR's
   side, deployed to BVJ's Cloudflare, following this repo's conventions with
   BVJ reviewing. Shared ownership with a one-page runbook. Name who owns the
   Cloudflare account, the Apple developer account and the Google Cloud
   project. **Capacity supports this** (see "Capacity" under the sizing): BVJ
   is on Claude Pro and BDR on Max, so the service would cost the website's
   side the most if it were built here.
5. **Continue reading across devices:** one place per book if BVJ can live
   with it, separate places if not (BVJ leaned slightly against,
   2026-10-05).
6. **Colour meanings (H1): decided 2026-10-07, dropped everywhere.** BVJ
   agreed with BDR's lean, so it comes off the Zoom's list. Each colour kept
   a second visual cue (C4) until BVJ dropped it on 2026-10-09 (a tint only).
7. **The notebook file (D1):** export and import only.
8. **The stores' declarations:** accept that "No data collected" ends (for
   certain under C, probably on Android under A). The privacy policy changes
   before the apps do.
9. **Shared sheet links** live on the service, encrypted, with the key in
   the link's fragment. (Item 13's lean had needed nothing hosted.)
10. **February 10:** aim for full sync with end-to-end in both apps, and
    declare the fallback now: the apps ship bookmarks and ribbons, the trash,
    the hidden passage, the paragraph fix and export and import, and sync
    follows in the next release, with iOS on iCloud throughout.
11. **Glossary and article notes (N11):** carried unseen in the apps at
    launch; whether the apps show glossary notes later.
12. **The privacy page and terms:** the website's Claude drafts once the plan
    is chosen, BDR reviews the app parts, and terms with a minimum age are
    new.
13. **A reader with an iPhone and an Android tablet:** C covers them; under A,
    agree whether it's an accepted gap.
14. **BDR's Claude drafting the encryption spec and its test cases** as a
    pull request here: **decided 2026-10-09**, BVJ agreeing with BDR, and
    BDR's scope here widened. Off the Zoom's list.
15. **A note's older version under rule a:** **decided 2026-10-09**,
    overwritten (BVJ went with BDR). Off the Zoom's list.
16. **What readers call the synced marks, and whether "Study Desk" stays:**
    **decided 2026-10-09** by BVJ: the names stay, and differ on purpose.
    Off the Zoom's list.
17. **The hidden passage**, at length (BDR, 2026-10-09). Still for the Zoom,
    but only if BDR really wants it: BVJ decided on 2026-11-10 not to
    include it ("Decisions", 2026-11-10).
Items 14 to 17 are described under "BDR's answers and requests (2026-10-09)",
and BVJ's answers under "The website's answers to the proposal".

### Proposed sequence to Ash Wednesday

- **By mid-October:** BDR approves rules a to e (they unblock phase 1c,
  so as soon as possible, mid-October at the latest; BVJ, 2026-10-07). **Done 2026-10-09**,
  item 15 included. The spike credentials wait, since the spikes are paused.
  The Zoom decides whether plan A is tested and, for C, settles
  end-to-end, passkeys and ownership; Android runs the shared test cases.
- **October:** the spikes (about three weeks, mostly the eight-day wait),
  only if the Zoom wants them.
  Android 1.3 with the license link; iOS 2.0 (about October 15), with the
  link or in 2.0.1 or 2.1. **A or C at the Zoom, or by October 31 if the
  spikes resume.**
- **November:** format draft 2 becomes the freeze candidate. Under C, the
  envelope, the service scaffolded in development, and the key flow agreed
  across all three; under A, the permanent iCloud schema designed whole and
  Android's Drive sync designed. iOS 2.1 ships, and app sync work starts.
- **By December 24:** the format frozen; the service on a staging address;
  website phases 1c and 1d done or close.
- **January:** both apps build sync with encryption; account deletion; store
  forms; the privacy page and terms live before anything public.
- **February 10, 2027:** both apps live with sync. The website's connector
  lands whenever BVJ reaches it; sheets may come first for Lent.

**The website still builds in its own order** (BVJ, 2026-10-05). The
schedule's biggest risk, by the proposal's own account, is end-to-end
encryption: a medium-sized piece on each of the three sides.

### Sizing the website's side (2026-10-07)

The proposal asked BVJ to size the website's work (finding 6, A-Q7). These
are estimates, good to about half again either way. The unit is a
**session**: one focused build ending in one reviewed PR, the size of phase
1b (#277, about 1,900 lines). Each also costs BVJ a review, and the sync work
costs BVJ hand testing on real accounts and devices besides. Work every plan
needs (the merge engine, the local notebook, export and import, the format
freeze) isn't counted.

**Plan C, with the service built by BDR's side (Zoom item 4's
recommendation):**

| Piece | Sessions |
|---|---|
| The encryption spec and its test vectors, shared with both apps: the envelope, wrapping the notebook key with the recovery code, approving a new device. Written here, like the anchor text. **Due in November; the only website piece the apps' February 10 waits on** | 2 |
| The encryption layer in the browser: the notebook key, the recovery-code screens, approving a new device. It also builds most of D5's lock, since the two share one key (C6) | 3 |
| The connector: the sync loop, edits queued offline, status and "Reconnect", the conflict screen, merging the browser's notebook into the account at first sign-in (C5) | 3–4 |
| Sign-in and account pages on every device (C1): Apple, Google, passkey; adding a way in; devices and "sign out everywhere"; deleting the account | 2 |
| Passkey link files (`webcredentials`, `get_login_creds`) and enforcing the full CSP, after a week of the report-only data | 1–2 |
| The privacy page, terms with a minimum age, "Ways to keep your notebook", D6's wording | 1–2, plus BVJ's own writing |
| **Total** | **12–15**, plus reviewing three to five service PRs from BDR's side |

If the website builds the service too, add 7–8: sign-in (Apple, Google,
passkeys, linking, sessions) 3; the records API with its revision check,
change cursor and the 30-day sweep 2; deletion, Apple token revocation, the
web deletion page and rate limits 1–2; tests, runbook and
`DISASTER-RECOVERY.md` 1. That is 19–23 in all.

**Plan A, launch scope:**

| Piece | Sessions |
|---|---|
| The iCloud adapter: CloudKit JS sign-in; the app's own records, sliced per paragraph, with the new placement value; the separate zone for website-only kinds; change tokens and change-tag conflicts; long notes as attachments; what an Advanced Data Protection reader sees. Needs BDR for the web token and every production schema deploy | 5–6 |
| The Drive adapter: Google's browser sign-in, one file per record, the change cursor, version conflicts, a full quota, the reconnect | 3 |
| The token server, if spike 2 shows hourly popups (likely to fail BVJ's "no sign-in that isn't obvious"). It holds a credential to every connected reader's Drive folder, and someone is on call for it | 2–3 |
| The connector over two stores, and choosing which cloud | 4 |
| CSP, the privacy page (simpler: "never holds"), D6's wording | 2 |
| **Total** | **16–18**; 19–23 with the bridge for mixed readers (3–5), which can come later |

Plan A also costs more after launch: **every change to the iOS app's iCloud
model is a website change**, tested against real Apple accounts, for as long
as both exist. Under C the website and the apps change only the shared
format, together. Google's review of the Drive permission is unchecked.

**Both, a choice per reader:** about **26–31**. C's 12–15, plus A's two
adapters and token server (10–12), plus a choice screen, a pointer that tells
a new device where the notebook lives, and moving a notebook between homes
(3). Roughly double either plan, with both plans' risks on the schedule.

**Where that leaves it.** C's website side is about the size of phase 3
(sheets), and only its first two sessions sit on the apps' path to February
10. A's is somewhat larger at launch, much larger to keep up, and none of it
is on the apps' path; website readers wait for it instead. The two biggest
unknowns are the device-approval step under C, the newest of these pieces
to all three teams, and whether Core Data accepts website-written records
under A (spike 1).

**Superseded 2026-11-23**: BVJ has moved to a Max plan, and BVJ's side now
builds the encryption work and the service ("Decisions", 2026-11-23). The
paragraph below is kept as the reasoning of its day, and the session counts
above were sized for it.

**Capacity: the two sides don't have the same amount of Claude** (BVJ,
2026-10-07). BVJ works on the **Claude Pro** plan; BDR has the **lower of the
two Max plans**, about five times Pro's usage. Every session above runs in
BVJ's Claude, so Pro's usage limits set the website's pace, and a
website session takes more calendar time than the same work on BDR's side.
What follows:
- **Work that could live on either side goes better on BDR's.** Above all the
  plan C service (Zoom item 4): building it here would add 7–8 sessions to
  the side with the least room.
- **It counts against plan A**, which puts its largest pieces, both
  connectors and the token server, on the website.
- **The website's pieces on the apps' path should stay few and small**: the
  encryption spec and its vectors (November), reviewing the service's PRs,
  and the privacy page and terms.
- **BDR's Claude could draft website-side pieces** where that saves BVJ's
  usage, as pull requests BVJ reviews. The encryption spec is the obvious
  candidate, with its test vectors kept in this repo. **Decided 2026-10-09:**
  BDR's Claude drafts the spec and its vectors, and BDR's scope here is
  widened to /apps, /privacy, encryption and app syncing, with an "are you
  sure?" anywhere else rather than a bar (`BDR-ONBOARDING.md`). That takes
  the spec's two sessions off the website's side.
- Phases 1c to 3 keep their own order and pace (BVJ, 2026-10-05).

### Corrections it makes

- **W4** (above): a blank placement field is "legacy" on shipped iOS; a new
  value replaces it.
- **Finding 1 is confirmed**: iOS keys a mark to a paragraph's position and
  never looks outside it. Android keys by permanent id but orphans a retired
  paragraph. Both fixes are the same: search the chapter.
- **Android has Auto Backup only**; the iOS repo's doc saying it syncs
  through a Drive folder was wrong. Plan A costs Android a sync engine built
  from nothing.
- **"Keep what you don't understand" isn't true on Android yet** (its backup
  reader drops unknown fields); one migration fixes it.
- **Reading places are open on both apps**; Android's "syncs" (A-R6) no
  longer stands.

## Ready for the Greek text

A later project than the desk (BVJ, 2026-10-01): align every word of the
Greek New Testament to the LIT, and eventually the Hebrew Bible; show the
Greek beside the LIT; clicking a word in either lights its partner in the
other and opens a bubble with morphology, Strong's number, root and perhaps
lexical information. The desk shouldn't need rebuilding for it.

**The Greek text itself comes sooner** (2026-10-08): a Greek tab in the
Notebook panel, with parsing, lexicons and the apparatus, needs none of the
alignment, since that data already exists for every SBLGNT word. Only the
word-to-word link waits for phase 2. See "Decisions", 2026-10-08 (the Greek
tab).

- **Fonts now** (C27): self-hosted Greek and Hebrew fonts via `unicode-range`,
  serving Greek and Hebrew typed into notes from the start. Candidates (all
  SIL Open Font License), to compare beside Crimson Text: Gentium Plus or
  Cardo for polytonic Greek; Ezra SIL, Cardo or Noto Serif Hebrew for pointed
  Hebrew. **Picked 2026-10-05: Cardo** for both, in serif text and print, with
  Inter's own Greek and Noto Sans Hebrew inside the site's sans-serif text
  (see "Decisions", 2026-10-05, phase 0 picks). A Greek text panel will
  also need the SBLGNT's text-critical signs (Romans 8:2 carries ⸀), so check
  Cardo's coverage of them when that project starts. (Checked with 1f: full
  Cardo has them and is patched in for them.)
- **Anchors that can point at a Greek word** (book, chapter, verse, SBLGNT
  word position) beside the English quotes. Nothing uses it until the
  alignment publishes.
  **The word position is MorphGNT's** (`t`, 1-based within the verse),
  because that is what alignment phase 2 stores
  (`scripts/alignment-words/core.mjs`; CLAUDE.md, "Phase 2 tooling"). The
  Greek tab must number words the same way or the word bubble can't follow a
  link. The passages it takes from other sources (John 7:53–8:11, Romans
  16:25–27) have no MorphGNT words and will need a source label.
- **One bubble**: the shared floating panel the term lens uses, so the term
  lens grows into the word bubble and N2's notes carry over.
- **The data is shaped for it**: the alignment dataset's phase 2 records Greek
  word positions and stays unpublished until it covers the whole New
  Testament (owner decision). H2 becomes exact then.
- **netbible.org already does this** (checked 2026-10-02): clicking a Greek
  word lights its English partner, and English phrases are linked as units
  (clicking "plainly evident" in John 3:21 selects both words). Its box shows
  parsing code, Strong's number, transliteration, root and a short definition
  (BVJ's list), at the foot of the Greek panel rather than over the text. Its
  search takes Strong's numbers ("strong:25"), which M4 could too. A 2016
  review faulted its Hebrew for lacking vowel points and its Greek and Hebrew
  for not scaling with text size: here both follow the Display tray, and the
  Hebrew is pointed.
- **Licenses to settle before publishing**: SBLGNT text CC BY 4.0 (credited
  already). MorphGNT's parsing and lemmas are CC BY-SA 3.0, so a published
  layer built on them must be share-alike, which lets others reuse that layer
  commercially: BVJ's decision. Hebrew: the Westminster Leningrad Codex is
  public domain; the Open Scriptures Hebrew Bible morphology is CC BY 4.0.
  Public-domain lexicons: Strong's (1890), Abbott-Smith (1922), Thayer, Dodson,
  Brown-Driver-Briggs. BDAG and HALOT are copyrighted.

## License

**Changed 2026-10-01 and live** (PR #248). The wording is in
`src/pages/read.astro`, in `<details id="license-terms">`; the canonical link
is `https://litbible.net/read#license-terms`, which /read now opens on arrival
(PR #250). The base license stays CC BY-NC-ND 4.0; only the added permissions
changed. BVJ's intent:

- **Noncommercial use has no amount limits**, whole books included, for
  classes, studies, sermons, bulletins, study guides, retreats and personal
  use, **including paid programs** (courses, tuition, retreat fees) as long as
  the LIT text isn't what's sold. Quote as written, keep footnotes with their
  verses, include `LIT_CREDIT_LINE`.
- **Blanks yes, substitutions no**: fill-in-the-blank handouts are fine when
  the answers are the LIT's own words; replacing the LIT's words with other
  wording is not.
- **Footnotes follow the same rules** as the text.
- **Commercial quotation is allowed without asking** within limits: quoted as
  written with footnotes kept, not a complete book, LIT material at most 50%
  of the new work, and the credit line. Selling the LIT itself, in print or
  digitally, needs BVJ's written permission.
- **Online sharing**: any amount on noncommercial accounts, with a direct link
  to litbible.net; "please link to a chapter or book rather than reposting
  whole books" is a request, not a rule.
- The grant is to "anyone who reads this notice or uses the LIT Bible website
  or apps", covering LIT text and notes as written by the Collective, not
  third-party material the footnotes quote, nor the SBLGNT's own terms.

**What it means for the desk**: S7's commercial check is hidden unless a
sheet is marked commercial; S10's blanks are allowed; S6 can display any
amount. **Link the terms from the desk** (BVJ, 2026-10-01): from the help page
(M12) from the start, and from every sheet's license card (S7) once sheets
arrive. **The apps link to them too** (BDR's list, item 11). Everything the
desk produces carries `LIT_CREDIT_LINE` from `src/lib/lit-credit.mjs`.

**Borrowing ideas from other products** (BVJ asked whether, for example,
borrowing Logos's handout idea risks liability): ideas, methods and features
aren't protected by copyright (17 U.S.C. §102(b)); copying code, text,
artwork, distinctive design or names is what to avoid, plus trademarks
(don't use another product's names for features) and, rarely, patents. Every
idea here is borrowed as an idea; nothing copies another product's code,
text, design or name. Sefaria's code is GPL-3.0, so don't copy it either.

## Privacy

- Notes are plain text, always displayed as text, so nothing pasted into one
  can run on the page.
- Nothing leaves the computer unless the reader prints, exports, shares or
  signs in to sync. A shared link carries its data after the #, cleared from
  the address before analytics runs (S8).
- Shared computers: a "Clear my notebook" control, a line saying the
  notebook lives in this browser, and the optional lock (D5).
- The privacy page gets one paragraph (what's stored, where, how to delete
  it, and that it never reaches the LIT team unless the reader signs in);
  accounts need a fuller rewrite. (API.bible's FUMS script would have needed
  naming; deferred 2026-10-11.)

## Considered and set aside

So they don't come back as fresh suggestions:

- **Taking over right-click**: it hides the browser's own menu (spelling,
  translate, look up).
- **A public gallery of sheets**: needs moderation and makes the LIT answer
  for what strangers publish, even with accounts.
- **AI summaries of a reader's notes**: same reason the feature audit set
  aside "Ask an AI about this verse".
- **Editing a sheet together, live**: heavy to build, harder under end-to-end
  encryption; a shared file or link covers most of it.
- **An email when your verses change (M15)**: declined 2026-10-01.
- **Ctrl K for commands**: declined (C11); commands live in the search box.
- **netbible.org's commentaries**: the LIT's footnotes already do that work,
  in the translation's own voice. **Reopened and set aside again
  2026-10-08**: BVJ looked for a scholarly, noncommercially licensed
  commentary on the whole NT from a liberationist perspective, and none
  exists under an open license. See "Decisions", 2026-10-08 (the Greek tab).
- **Anchoring notes to footnote letters**: letters shift whenever a note is
  added or removed.

## Order of work

Planned in detail on 2026-10-05, after both apps replied, and approved by BVJ
the same day. Each phase is usable on its own, and **phases 1 to 3 need
nothing from the apps**. The website builds in the order that suits it
(BVJ's answers, 2026-10-05); February 10, 2027 is BDR's goal for the apps.

**The format rule: freeze it before anything syncs** (BVJ, 2026-10-05). This
replaced phase 0's "agree the record format before any code". Draft 1
(`STUDY-DESK-FORMAT.md`) is written to be safe under plans A, B and C, and
the local notebook is needed under both. Until sync arrives in phase 4,
nothing leaves the browser except exports that the website reads back
itself, and every record carries `schema`, so a change from the apps' review
becomes a migration inside one module. Android asked for the freeze before
Christmas, which is likely to come before phase 1 is ready to release anyway.

0. **The choices that come first.** None holds up phase 1a or 1b.
   - Pick the narrower reading column side by side (C9), to ship with the
     desk. The margin in 1c waits on it. **Picked: 52** (2026-10-05).
   - Pick the Greek and Hebrew faces (C27). The Greek face is worth shipping
     as soon as it's picked: four articles and two chapters already contain
     Greek letters (138 and 21 characters, counted 2026-10-05), which show in
     fallback fonts today. **Picked: Cardo** (2026-10-05), and shipped ahead
     of the desk in PR #270.
   - The apps' review of draft 1, then the freeze.
1. **The notebook**, in steps 1a to 1d, 1f and 1h. Medium to large.
   **1h is part of this phase** (BVJ, 2026-10-13): phases 2 and 3 don't
   begin until it is built, and it was built on 2026-10-13. 1e and 1g are
   not version 1: 1e is deferred indefinitely and 1g is shelved (see
   "Version 2" under "Order of work").
   - **1a. Foundations.** Pure, unit-tested modules, with no page yet.
     Three are built and two are held for BDR (BVJ, 2026-10-05):
     - **Built: draft 1's record kinds** (`src/lib/desk-records.mjs`), with
       `schema`, a migration hook, and keeping any field or kind the website
       doesn't know (the format's principle 6). `modified` moves only through
       `editRecord` (principle 4). `mayRewriteAnchor` keeps a client on older
       text from rewriting a record made on newer text (principle 7). Trash
       records were held back here, since their fields are among BDR's
       questions; phase 1b added them provisionally (below).
     - **Built: the browser half of the anchor text**
       (`src/lib/desk-anchor-dom.mjs`). It reads a chapter's anchor text off
       the rendered page, with a map from each character back to the DOM, and
       turns a selection into anchor-text positions and back. The page's own
       text models (Copy's and `countable`'s) are not the anchor text (review
       finding 3), so it doesn't borrow either.
       - `test/desk-anchor-dom.test.js` sweeps every published chapter
         through both views' real render pipelines on each `npm test`. In
         2026-10 all 210 matched `scripts/lib/anchor-text.mjs` verse by verse,
         and every word mapped to the page and back.
       - The same sweep was run once in a real browser against the built
         site. All 210 chapters matched in both views, as did the live Romans
         8 page with the term lens's 58 spans in place.
       - Its header names the contract: no client script may add visible
         text inside a verse span.
       - The pure half of the reference (`normalizeAnchorText`, `makeAnchor`,
         `resolveAnchor`) moved to `src/lib/anchor-core.mjs`, re-exported from
         the old path, so the vectors and the apps' pointer are unchanged.
     - **Built: the "did the wording change?" comparison** (N3, C3,
       `src/lib/desk-wording.mjs`). It evens out quotes, dashes and spacing
       (so August's passes don't count) but not case. A word-by-word diff
       gives N3's "exactly what changed".
     - **Built 2026-10-12: one merge engine** (`src/lib/desk-merge.mjs`), by
       `id`, `modified` and tombstones. It will import a file in 1d and
       become the sync engine in phase 4, since stores are homes, not
       formats (the format's principle 2); nothing calls it yet. Its rules
       are BDR's answers of 2026-10-09 (rules a to c): the newer `modified`
       wins on every store and for every kind, **the older version of a
       note is discarded** (BVJ, going with BDR), an edit later than a
       deletion brings the record back, and a tombstone blocks a stale
       backup forever. A future `modified` arriving from elsewhere is
       clamped to the merging device's clock. Two trash records of one
       deletion collapse by **the website's proposal, for BDR to confirm**:
       the later deletion, with the newer content (`STUDY-DESK-FORMAT.md`,
       kind 10; "Still open" below). It never re-runs the highlight overlap
       rule, and it carries kinds and fields it doesn't know untouched.
       - `test/fixtures/merge-vectors.json` holds 39 shared cases (rules a,
         b and c, clamping, the collapse, unknown kinds, malformed records),
         each a whole notebook before and after, for the apps to run as
         they run the anchor vectors. The unit tests also check that the
         result doesn't depend on input order, that merging twice writes
         nothing the second time, and that A into B equals B into A.
       - Three details it settled, also for BDR to confirm: an edit and a
         deletion at the same instant leave the record deleted; an exact
         tie between edits keeps the device's own copy; and a deletion that
         wins over a newer edit keeps the edited words in the trash, so an
         undo brings back what the reader last wrote.
       - The trash record gained `deletedKind` the same day (BDR's
         contract), and `migrateRecord` fills it in on older ones.
     - **Built 2026-10-09: the highlight overlap rule** (A-M5, item 20;
       `src/lib/desk-highlights.mjs`, under 1c). **Settled 2026-10-07**:
       Android's rule, as BDR ruled for iOS; its three details (rule d)
       approved by BDR on 2026-10-09.
   - **1b. The shell, behind a preview switch.** The gate and dynamic import,
     so readers download nothing until the desk is switched on for them; a
     preview switch, so BVJ can try it on the live site first; IndexedDB with
     BroadcastChannel and persistent storage; deletion as a `trash` record,
     undone from a bar rather than confirmed in a dialog (Android's practice,
     A-M12); the docked panel frame (C12); the plumbing (C21).
     **Built** (BVJ's choices under "Decisions", 2026-10-05, phase 1b):
     - **The switch and the gate.** `?desk=on` and `?desk=off` set or clear
       `lit-desk-preview` in that browser; Layout.astro's pre-paint script
       turns the desk on (`<html data-desk="on">`) only there and only on a
       computer (`isAppPlatform`, moved to `src/lib/app-platform.mjs`;
       `test/desk-prepaint.test.js` runs the inline script itself so the two
       copies can't drift). `src/scripts/desk-gate.js` then imports the shell.
       Readers download only the gate and a 300-byte helper. The shell adds
       its stylesheet itself, because a CSS import would be gathered into
       every page's stylesheet.
     - **The notebook in IndexedDB** (`src/scripts/desk/store.js`, database
       `lit-desk`), over a pure core (`src/lib/desk-store-core.mjs`) that
       turns each change into a write plan. Tabs tell each other which
       records moved over a BroadcastChannel. Persistent storage is asked for
       on the first write, never on load. Trash past 30 days keeps only its
       tombstone, emptied on open.
     - **Deleting, provisionally.** `trashRecord`, `restoreFromTrash` and
       `emptyTrashRecord` in `desk-records.mjs` use the website's proposed
       fields (`deletedId`, `deletedAt`, `record`; item 20, question 4).
       Undoing moves `modified`, which question 2 relies on. If BDR answers
       differently, the change goes in `migrateRecord`. **BDR's answer
       (2026-10-09)** keeps these and adds the deleted record's kind, so the
       migration is one field.
     - **The undo bar** (`src/scripts/desk/undo-bar.js`) had no timeout:
       until the trash list (M7) exists it was the only way back, and a timed
       one would fail WCAG 2.2.1. **Since 2026-10-09 it closes by itself after
       ten seconds** (BVJ), never while hovered or focused, because Ctrl+Z
       now keeps the same undo for the rest of the visit (1c).
     - **The panel** (`src/scripts/desk/panel.js`): a Notebook button
       (glyph and word) beside "Aa" in the header, and the glyph alone in
       Read View's toolbar, both hidden by CSS unless the desk is on. It
       opens the panel: "This chapter" (Study View chapters) and
       "Everything" tabs, each record with Delete, "Kept in this browser"
       and whether the browser may clear it. A preview-only "Add a sample
       note" button lets delete, undo and the tabs' keeping in step be tried
       before 1c; **1c removes it.** Whether the panel is open is
       remembered for the next page.
     - **The panel sits in the margin (C12; BVJ, 2026-10-06).** As first
       built it docked on the right and the whole page, header included,
       moved left to make room; BVJ asked for it to fill the margin instead.
       It is a card in the right margin beside the reading column
       (`src/lib/desk-margin.mjs` holds the rule, `src/scripts/desk/margin.js`
       places it): level with the text, below the header and Study View's
       tool row, pinned to the top of the window while reading (CSS
       `sticky`), and gone before the footer. **Where the margin is wide
       enough, nothing on the page moves.** The panel is at least 280px
       wide. A 220px minimum was tried, which kept the text still in more
       windows but made the panel noticeably narrow; BVJ chose the 280px
       panel with the text moving where it must (2026-10-06). Measured on
       Romans 8 and the glossary, which now have identical columns:
       - at the default text size nothing moves in any window from about
         1205px (a 1280px window has 321px of margin);
       - below that, or at larger text sizes, the text moves left only as
         far as the panel needs (58px in a 1162px window; at 1280px, 31px at
         Large and 80px at Extra large);
       - only the column moves (a translate on its own elements). The
         header, the tool row and full-width bands such as the license band
         stay put at full width. (An earlier version padded the page instead,
         which cut the license band short and showed cream beside it.);
       - in a window too narrow for even that (under about 960px at the
         default text size), the notebook **floats** (BVJ, 2026-10-07; built
         2026-10-07): a window the reader can expand and collapse. Expanded,
         it is the same 280px card at the window's edge, with a firmer
         shadow, lying over the ends of the lines. Collapsed, it is a 40px
         tab at the window's edge, the notebook glyph with "Notebook" running
         down it, level with the page's heading and pinned 16px from the top
         as the reader scrolls. The tab never covers the text: the column
         moves left only as far as the tab needs (nothing at the default
         size; 7px at Extra large in a 900px window), and moves the same
         whether the notebook is expanded or collapsed, so the text never
         jumps when it is toggled. The panel's head gains a collapse button
         (») beside its ×. It **collapses by itself** whenever it starts
         floating without the reader asking: a page opening with the
         notebook remembered open, or a window narrowed under it. Pressing
         Notebook opens it expanded; pressing Notebook again or the tab
         expands a collapsed one; Escape collapses it rather than closing
         it; × still closes it. The choices behind those details are
         recommendations for BVJ to confirm (see "Still open").
         `placeFloating` and `nextCollapsed` in `src/lib/desk-margin.mjs`
         hold the rules.
       Read View, article pages and the glossary work the same way. Pages
       with no reading column (the home page, the articles list, /search)
       get no panel and no Notebook button at all (`READING_SURFACES` in
       `src/scripts/desk-frame.js`, matched by a `:has()` rule in
       global.css). The panel's "Notebook" heading lines up with the page's
       heading by the tops of their capitals, and the panel reaches down to
       16px above the bottom of the window. At the end of a page it stops
       16px above the seam with the footer's colour, the license band
       counting as footer (on an article, at the bottom of the card). Floating panels keep 12px clear
       of it and a click inside it closes none of them; the single-key
       shortcuts stand down inside it.
     - **The 52 measure is on while the preview is on** (48 on Study
       View chapters while the notebook is open, from 2026-10-08), and
       Read View's
       toolbar takes a floor of 725px (895px in OpenDyslexic) so it doesn't
       change width as its labels change, as OpenDyslexic's already did.
     - **Plumbing (C21)**: nothing new in 1b. There's no new page (so no
       noindex, sitemap or Pagefind work), the shell is same-origin script
       the report-only CSP already allows, and IndexedDB needs no CSP entry.
       **The privacy paragraph waits for 1d**, as planned: only someone
       holding the preview link stores anything.
   - **1c. Marks in Study View.** The "My Notebook" actions in the verse menu and
     selection panel; notes with the apps' seven markers; highlights in the
     four colours, with no named meanings (H1's legend was dropped 2026-10-07;
     1c also takes `legend` out of `KINDS` in `src/lib/desk-records.mjs`), with no second cue
     besides colour (C4's cue was dropped 2026-10-09; built as a tint only); bookmarks; the margin, each note level with its first word
     and led by its marker glyph, in Playpen Sans or Inter by the reader's
     choice, falling back to the glyph in a circle (C9),
     with the reader's switch for notes shown or hidden in both the Display
     tray and the Notebook panel, and the panel's notes taking the reader to
     their place (BVJ, 2026-10-07; "Decisions", 2026-10-07 (the margin
     switch)); the change notice, driven by the format's found, moved, changed,
     verse and lost, in the apps' words (iOS: Re-read in Context, Keep,
     Delete; Android: "carried along" and "couldn't find your words"); the
     "This verse" tab (N10); Read View's smaller set, through events (C2);
     hide my notes (M1); accessibility (C4, C10, C24).
     **Built first (2026-10-07), the parts rules a to e don't touch**, behind
     the preview switch:
     - **"My Notebook" in the menus** (headed "Yours" until BVJ renamed it,
       2026-10-09). The verse menu and the selection panel gain
       Add a note and Bookmark (Remove bookmark when the verse has one);
       Read View's selection panel gains Bookmark only. chapter-tools.js
       offers each panel through a `lit:panel-actions` event before placing
       it, and `src/scripts/desk/actions.js` adds the row, so with the desk
       off nothing changes.
     - **The note editor** opens in the shared floating panel in place of
       the menu: the words and reference, the seven markers, the reader's
       words, Save and Cancel (Ctrl+Enter saves); editing adds Delete with
       the undo bar. It ignores outside clicks (lit-panel's `stay`), so a
       stray click can't lose what was typed. A note from the verse menu
       covers its verses with no quote; one from a selection quotes it.
     - **The margin** (`src/lib/desk-notes.mjs`, the rules, unit-tested;
       `src/scripts/desk/notes-margin.js`, the drawing) does what
       "Decisions", 2026-10-07 lists. It adds nothing to the scripture: the
       notes live in one `<aside>` at the end of `<body>`, and the lit words
       use the CSS Custom Highlight API. One detail of the fade was settled
       while building: a cut note that shows a single line fades toward the
       line's end rather than downward, since a downward fade over one line
       left nothing legible.
     - **The settings** ("My notes", Handwriting / Plain, and the list's
       "Show notes in full") live in `src/scripts/desk/note-settings.js`:
       one attribute on `<html>` and one localStorage key each, with the
       controls in the Display tray's Show group and the panel's foot kept
       in step.
     - **The panel's list** leads notes with their glyphs at two lines, has
       Edit, and both a note's reference and the note itself take the reader
       to it (BVJ, 2026-10-07: clicking the note had opened it, with nothing
       to say so). In Read View they go to the verse in Read View, scrolled
       to in place within the book being read, never to Study View (BVJ,
       2026-10-08). A caret beside a note whose words run past two lines
       opens it for the visit. The preview's "Add a sample note" is gone, and
       `legend` is out of `KINDS`.
     - **Trials for BVJ to judge on the preview** (2026-10-07, not decided):
       - **A bookmark shows on the page** as the bookmark glyph in red, not
         in a circle, level with its verse and right-aligned in the notes'
         column, the side nearest the text (BVJ's suggestion). Notes in full
         take all the margin they can and never move; only a note a mark is in
         the way of contracts at its text-side edge to clear it (BVJ,
         2026-10-08: they shouldn't shift for bookmarks; before that,
         narrowing every note had squished them). They grow no wider than
         three quarters of the text column (BVJ, 2026-10-08), so the cap
         follows the reading width and text size. Where notes are circles
         a mark takes a place in their rows. **Bookmarks have their own switch,
         "My bookmarks"** (BVJ, 2026-10-08), beside "My notes" in the Display
         tray and the panel. **Bookmarks are the one piece of marginalia Read
         View shows** (BVJ, 2026-10-08): the same mark beside its verse, with
         "My bookmarks" in Read View's tray and panel; still no notes there.
       - **Playpen Sans at weight 500** rather than its regular 400 (BVJ
         asked for thicker: 500 or 550). Inter on "Plain", and a reader's
         own font, keep their normal weight.
     - **A default chosen where nothing was decided**: the editor's form.
     **Built second (2026-10-08), the rest that waits on nobody**, behind the
     preview switch:
     - **The panel's tabs**: **My Notes · This verse** on Study View chapters,
       My Notes alone (with no tab row) everywhere else. Greek
       joins the same table later (Versions is deferred). My Notes keeps the list as it was, with a
       small "Romans 8 / Everything" choice at its top, and the panel's foot
       (the switches, "Kept in this browser") shows with My Notes only. Each
       tab is its own module (`src/scripts/desk/tab-mine.js`,
       `tab-verse.js`) and keeps its place while another shows.
     - **"This verse" (N10)**, without the versions for now (below): the
       verse's reference and text, its footnotes copied from the page's own
       list (links included), the reader's notes and bookmark on it, with
       Edit, and Add a note. **Previous and Next** (‹ ›, BVJ, 2026-10-08)
       step to the neighbouring verse within the chapter, over the LIT's gaps
       (Matthew 17 runs 20, 22), and leave the page where it is. Opening a
       verse's menu while the notebook is open moves the tab to that verse,
       and **"Show in notebook"** in the verse menu and the selection panel
       opens the notebook on it; the selection panel keeps that route when
       verse numbers are hidden (C10). The pure rules are in
       `src/lib/desk-verse.mjs`.
     - **The verse number names its notes**, as recommended under "Still
       open": "Verse 18, 1 note of mine" (`src/scripts/desk/verse-labels.js`),
       back to "Verse 18" while the reader's notes are hidden. Only the
       attribute changes; nothing is added to the scripture.
     - **M1, "Hide my notes"**, in the Display tray's Show group and the
       panel's foot, and the key **H** (listed in the tray's keys). It
       remembers "My notes" and "My bookmarks", turns both off, closes the
       panel, and puts them back when turned off. It is no setting of its
       own, so decision 8's "most recent action wins" falls out: turning "My
       notes" back on brings the notes only, and H then hides them again. Its
       box is checked exactly when everything is hidden.
     - **C10**: a line under the tray's Show group on Study View chapters,
       "With verse numbers off, select any words for the same actions."
     - **Widths the reader can drag** (decision item 13), built on the
       recommended details: on a Study View chapter with the notebook open in
       the margin, a handle in each gap (notes' margin and LIT; LIT and
       notebook), invisible at rest, with the resize cursor and a small grip
       beside the pointer in the gap and a hairline while dragging; a
       focusable separator the arrow keys move a character at a time (ten
       with Shift). Kept as the LIT's measure (36 to 72) and the notebook's
       width (at least 280px) in `sessionStorage` for the visit; the
       notebook then sits at the window's edge and the notes' margin takes
       what's left. The first drag in a very wide window, where the panel
       stops at 440px beside the text, widens the panel to the window's edge
       rather than moving the text. Stamped before first paint (Layout.astro;
       global.css sets the column from it), so a page never jumps; a window
       too narrow for the kept widths gives way as recommended (notes'
       margin, then the notebook to 280, then the LIT to 36, then the
       floating notebook) without forgetting them. "Reset widths" in the
       panel's foot and the Display tray. The rules are in
       `src/lib/desk-margin.mjs` (`placeWithWidths` and the two drags),
       the handles in `src/scripts/desk/widths.js`.
     - **The floating notebook's width** (BVJ, 2026-10-14): where the
       window is too narrow for the margin and the expanded panel lies over
       the text, on any reading surface, the reader drags its left edge to
       change its width (the right edge stays 16px from the window's). It
       is 280px until dragged, up to the window less 16px a side, kept for
       the visit (`lit-desk-float-width`) and forgotten by "Reset widths".
       Nothing shows at rest; arrow keys move the handle too. Rules:
       `floatWidth` and `dragFloatEdge` in `src/lib/desk-margin.mjs`;
       handle: `src/scripts/desk/float-resize.js`.
     - **Defaults chosen where nothing was decided**, for BVJ to judge on the
       preview: the "Show in notebook" label and its own row in the menu;
       This verse opening at the address's verse, else the verse being read;
       Previous and Next staying inside the chapter; H as M1's key, and M1
       closing the panel (unless done from the panel itself); the foot on My
       Notes only; the tab last chosen remembered across pages
       (`lit-desk-tab`); the C10 wording; the arrow keys' step on the width
       handles (a character, ten with Shift).
     - **Notes on glossary entries and articles (N11), provisionally**
       (BVJ chose to build it now, 2026-10-08, rather than wait for format
       draft 2):
       - **The record**: a `note` whose target is `glossaryEntry` (the
         entry's id) or `article` (its slug) instead of verses, with an
         optional `quote` and `targetTitle`, a copy of the title for lists.
         Kept apart from N2's `glossaryId`, which follows a term through the
         translation. Marked provisional in `STUDY-DESK-FORMAT.md` and
         `src/lib/desk-records.mjs`, like the trash record's fields.
       - **Quoting text with no verses** (`src/lib/desk-prose-anchor.mjs`):
         the whole body is read as one verse, by the format's steps 3 to 7,
         so the quote, its 32 characters of context and the search when the
         wording moves are the scripture's own. A quote is `found` anywhere
         in the body or `changed` by the context rule; with nothing usable
         left, the note goes on the whole entry or article. Text that isn't
         the body's own is skipped (screen-reader-only text, footnote
         references, buttons).
       - **The slug rule**: `src/data/article-slugs.json` lists every
         article's slug, and `test/article-slugs.test.js` fails if one
         disappears without a `renamed` entry pointing at its new slug;
         notes follow the map.
       - **On the page**: the same margin and switch as Study View
         (decision 9; `src/scripts/desk/note-sources.js` says what notes sit
         beside on each page). Selecting words in an article's text offers
         "Add a note"; on the glossary, the selection panel every reader
         now gets (Copy entry text, Copy entry link; BVJ, 2026-10-09) gains
         a "My Notebook" row with "Add a note" and "Note on this entry". An article
         has "Add a note on this article" in My Notes. A whole-entry or
         whole-article note sits level with its heading. My Notes starts on
         "The glossary" or "This article", and the tray gets a Show group of
         its own on those pages. (A note icon beside each entry's link was
         tried first and taken out the same day: it took room from the
         heading and split more headings across lines.)
       - ~~**For BVJ to confirm**~~: **all four confirmed as built** (BVJ,
         2026-10-13): the slug rule, the rule for quoting prose, the field
         names and the ways in. CLAUDE.md tells every session to add the
         `renamed` entry whenever an article file is renamed.
     - **Minimize** (BVJ, 2026-10-09): » minimizes the notebook in the
       margin too, to the same tab at the window's edge the floating
       notebook uses; minimized is remembered for the next page; Notebook or
       the tab restores it. **Only the expanded notebook makes room** (BVJ,
       2026-10-14, reversing the first version's "the text stays exactly
       where it was"): minimized, floating-and-folded or closed, the column
       keeps its 52 measure, the kept widths wait and the column moves only as
       far as the tab needs to stay clear of the text (never over it);
       expanding or minimizing reflows the text, and the reader's line is
       held. `<html data-desk-expanded>` is the switch (margin.js owns it).
     - **The glossary's headings with several options** (BVJ, 2026-10-09:
       they were splitting across lines). With the desk on, every such
       heading had taken the phone layout, each option on a line of its own.
       Now each takes only the break it needs, measured on the page: its
       options on the heading's line, or together on a line of their own, or
       (only the longest, mercy's, at the default size) each on its own line.
     **Built third (2026-10-09), highlights**, behind the preview switch, as
     soon as BDR's answer to rule d settled the overlap rule:
     - **The record and the rule.** A highlight is one record however many
       paragraphs it crosses, with its quote and `verseCopy`.
       `src/lib/desk-highlights.mjs` (pure, unit-tested) applies "Highlights
       that meet" (STUDY-DESK-FORMAT.md) whenever the reader makes one: the
       same colour merges where it overlaps or is separated only by spaces,
       never across a paragraph or a line of poetry; a new colour trims an
       old one, splitting it in two where it lands in the middle; a trimmed
       piece loses stray spaces at its edges; and a highlight whose words
       have moved on (anything but `found` or `moved`) is never touched,
       nor is one written by a newer schema or on newer text. A merge keeps
       the oldest record and deletes the rest through the trash; a split's
       second piece is a new record carrying the first's labels. Every
       rewritten record gets a fresh quote, `verseCopy` and
       `contentVersion`. The store commits each change in one transaction.
     - **On the page**: a tint and nothing else, drawn with the CSS Custom
       Highlight API (`src/scripts/desk/highlights.js`), one highlight per
       colour, so nothing is added to the scripture. The four colours keep
       away from the selected-verse green ("green" is a lime) and sit under
       the selected verse and a note's lit words. **No second cue** (BVJ,
       2026-10-09; "Decisions", 2026-10-09 (highlights)). Highlights don't
       print.
     - **In the menus**: a Highlight row in "My Notebook", four colour
       buttons (each a small sample of text in its tint, named in words for
       screen readers), and "Remove highlight" when the verses or selection
       hold one, which takes the highlight off just those words. Study View
       offers it in the verse menu and the selection panel; Read View in the
       selection panel only while its highlights are shown (C2).
     - **The switches**: "My highlights" in the Display tray and the panel's
       foot, on by default in Study View and **off by default in Read View**,
       stored separately (H1, decision 2). "Hide my notes" (M1, H) hides
       them with everything else.
     - **In words**: a verse number names its colours ("Verse 3,
       highlighted yellow and pink, 1 note of mine") while highlights are
       shown. My Notes names each ("Yellow highlight") with its words in the
       tint, and groups by colour through a filter above the list (All, then
       each colour present). This verse lists the verse's highlights with
       Remove.
     - **Defaults chosen where nothing was decided**, for BVJ to judge on the
       preview: the row's place (after Add a note and Bookmark) and its
       samples; Remove highlight erasing within the words rather than whole
       records; highlighting while "My highlights" is off in Study View
       turning it back on; the panel closing at once (the highlight is the
       feedback); the undo bar only after a removal or when a new colour cut
       into another ("Romans 8:3 highlighted green."), never after a plain new
       highlight (changed by E144, 2026-11-17: BVJ expected the bar after
       every highlight, and now it shows); the colour filter in My Notes; a highlight across verses
       tinting the verse numbers and footnote letters inside it; and, in Study
       View, a highlight in My Notes going to its verse by the ordinary `#v3`
       link rather than the in-place visit a note gets.
     **Built fourth (2026-10-09), undo on the keyboard** (BVJ asked whether
     Ctrl+Z undid adding, editing or removing notes, bookmarks and
     highlights; it didn't):
     - **Ctrl+Z (⌘Z) undoes this tab's last change to the notebook**, and
       Ctrl+Shift+Z (⌘⇧Z) or Ctrl+Y redoes it: adding, editing or deleting a
       note, a bookmark or a highlight, a merge or colour change included.
       One history per page visit, 50 deep; a change made in another tab is
       never in it. In a text field, or with the note editor open, the keys
       are the browser's own undo. **Ctrl+Y is the redo the tour, the Display
       tray's list of keys and the help page name** (BVJ, 2026-11-04, #468;
       ⇧⌘Z on a Mac); Ctrl+Shift+Z still works.
     - **The bar says what happened** ("Undone: note on Romans 8:3 added."
       with Redo), and its Undo button is the same history, so the button
       and the key never disagree. A change overtaken since (edited in
       another tab, say) is not undone; the bar says so.
     - **An undo is the reader acting**: it restamps `modified`, so under
       the newer-writing-wins rule (rule a) it outranks what it undid on the
       reader's other devices.
     - **The bar closes by itself after ten seconds** (BVJ, 2026-10-09),
       never while hovered or under keyboard focus (a mouse click's focus
       held it for good until E152); the same undo stays on the key.
     - The rules are `src/lib/desk-history.mjs` (pure, unit-tested); the
       stacks and keys are `src/scripts/desk/history.js`, and the store
       records each change it writes. The Display tray lists the key.
     - **Defaults chosen where nothing was decided**: 50 steps; the history
       starting fresh on each page; ten seconds; Ctrl+Y redoing on Windows
       only, since ⌘Y is the browser's History on a Mac.
     **Built fifth (2026-10-10), the change notice** (N3, C3; rule e's
     "the notice the apps already show, with its actions"), behind the
     preview switch:
     - **When a mark carries one.** A note or highlight is found again on
       every load (`placeRecord`), and the format's statuses decide:
       `changed` (the words are gone; the mark is carried along to the words
       now between its context), `verse` (it couldn't be placed, and sits on
       its whole verse or passage) and `lost` (its verses are gone) each
       carry a notice; `found` and `moved` don't. Two refinements of the
       format, both proposed for draft 2:
       - **A change of typography alone is no change** (N3, C3: "punctuation
         passes don't count"). When the words a `changed` mark is carried to
         differ from the words it quoted only in quotes, dashes and spacing
         (`wordingKey`), it is shown there quietly, with no notice; the
         marked words decide, so a change elsewhere in the verse doesn't
         count either. That needs no `verseCopy`, so the apps' records are
         judged the same way. Such a highlight can be merged and trimmed
         again (rule d's exception is for a highlight carrying an unread
         notice, and this one carries none).
       - **A note on whole verses notices too** (N3's mock: a note on
         Romans 4:7 flagged when "Gratified" became "How greatly
         fortunate"). It has no quote, so it is always `found`; it carries a
         notice (`reworded`) when its `verseCopy` and today's verses differ
         in wording. A quoted note whose words are still found doesn't,
         whatever changed around them, nor does a highlight.
       A record made on newer text than the page has (principle 7) carries
       none: the page is behind, not the record. Notes on glossary entries
       and articles (N11) carry one when their quote is carried along to
       different words or falls back to the whole entry or article.
     - **What it says**, in the apps' two registers: "Your note has been
       carried along to the words that now stand in place of the ones you
       marked", or "We couldn't find the words you marked, so your note is
       on the whole verse for now." Then the date, "Changed October 4,
       2026 · Release note", from the newest release note that changed one
       of the mark's verses since the record's text was taken (fetched only
       when a notice opens); otherwise "Changed after you made this". Then
       exactly what changed: the verses as they read when the mark was made
       against today's, old words struck through and new ones underlined,
       with long unchanged stretches shortened, and the words the reader
       marked.
     - **Keep, Delete, Show in the text** (iOS's Keep, Delete and Re-read in
       Context). Keep is the only thing that writes (principle 5): the mark
       takes the words it was carried to, or, from the whole-verse
       fallback, a note becomes a note on its whole verses and a highlight
       covers them; either way with a fresh `verseCopy` and today's
       `contentVersion`, and `modified` moves. A record whose text can't be
       ordered against the page's (two publishes on one day) is kept only
       once `/api/version.json` confirms the page has the newest text.
       Keep and Delete are undone from the bar or with Ctrl+Z. A `lost`
       mark offers Delete alone.
     - **Where it shows**: a note in the margin carries a "Wording changed"
       flag under its words, beside Edit; a note shown as a circle carries
       a dot, its name says so, and its note gains "Wording changed ·
       Review"; and a highlight gets a small flag of its own in the margin
       level with its first line (where bookmarks' marks sit, one lane
       further out when one is there), while highlights are shown and the
       margin has room. Each opens the notice in the shared floating panel.
       My Notes and This verse flag each row ("Wording changed · Review", or
       "Not in the text · Review"), My Notes under a one-line count ("The
       wording has changed under 2 of these."); and a verse number names it
       ("Verse 3, highlighted yellow, 1 changed since I marked it"). Notices are
       judged only where the chapter's text is on the page, so the
       Everything list flags none from other chapters; each is judged when
       its chapter is read. Read View flags its book's rows in My Notes and
       puts nothing in its margin.
     - The rules are `src/lib/desk-change.mjs` (pure, unit-tested); the
       panel and the flags are `src/scripts/desk/change-notice.js` with the
       margin, the two tabs and the verse labels.
     - **Defaults chosen where nothing was decided, approved by BVJ
       (2026-10-10)**: the wording above; showing typography-only changes
       quietly; the `reworded` notice for whole-verse notes; the margin flag for
       highlights, and its glyph (two curved arrows, which may read as
       "reload"); Keep leading the card on a line of its own, with Show in
       the text and Delete under it; Show in the text taking a highlight to
       its verse by the ordinary `#v3` address; Keep from the whole-verse
       fallback dropping a note's quote rather than asking for new words
       (N3's "Mark the new words" is left for later: today the reader can
       delete and mark again); Keep not merging a kept highlight with its
       neighbours (the overlap rule applies when a highlight is made);
       notices only for chapters on the page.
     **1c is finished** with pinned footnotes (2026-10-12). The versions
     that were planned for it are deferred (below).
     **Added to 1c on 2026-10-09: pinned footnotes, by November** (BVJ,
     agreeing to BDR's request; see "BDR's answers and requests"). A Pin
     button wherever a footnote is read (the popover and the end list), a
     "Pinned footnotes" list in the panel, and the change notice when a
     pinned footnote is rewritten, which reuses the change notice above. The
     record is format draft 2's tenth kind: the verse and the footnote's full
     normalized text, never its letter.
     **Built 2026-10-12**, behind the preview switch, Study View chapters
     only (Read View prints no footnotes):
     - **The record**: `footnotePin` in `desk-records.mjs`, with `bookKey`,
       `chapter`, `verse` (the verse holding the footnote's letter),
       `footnote` (the note's full text, read by the anchor text's steps 3
       to 7) and `n`, its place among that verse's notes that read
       identically, written only when there are two or more.
       `src/lib/desk-footnotes.mjs` reads the text from the chapter JSON
       and from the page, and its tests hold the two equal for every
       footnote in the published corpus, through the reference linker the
       page applies, so a pin made here matches one an app made.
     - **Finding it again** (`findPin`): **found** where the pin's verse
       holds a note reading the same (quotes, dashes and spacing ignored, as
       for marks); **moved** where another verse does, which it follows
       without a notice; **changed** where a note in its verse keeps at
       least half the pinned words, which raises the change notice; and
       otherwise **lost**. A note past 500 words is compared by the words
       it keeps, since the word diff gives up on long texts.
     - **The buttons**: "Pin" and "Unpin" (named "Pin footnote a" for screen
       readers) in the popover, on the line it already has for "See in
       footnotes", so the popover is no taller; on each note in the end
       list; and on each note in "This verse". The popover tells the desk
       through a `lit:footnote-actions` event, like `lit:panel-actions`, so
       `chapter-tools.js` still doesn't know the desk exists
       (`src/scripts/desk/pins.js` listens).
     - **"Pinned footnotes"** in My Notes, following its "This chapter" and
       "Everything" switch: the reference, the note's text cut to three
       lines, Unpin, and on its own chapter a jump to the note. Unpinning
       goes through the trash, with the undo bar and Ctrl+Z.
     - **The change notice** for a rewritten note: the "Wording changed"
       flag on the note in the end list and on its row, opening the
       notice with the words that changed, **Keep on the new wording**
       (which rewrites the pin's text, verse and `contentVersion`, under
       principle 7 as for marks) and **Unpin**. Nothing is rewritten until
       the reader acts.
     **Added to 1c on 2026-10-08**, from the Greek tab's planning ("Decisions",
     2026-10-08). None of it waits on BDR, so it can fill the time while
     highlights and the change notice do:
     - **The narrower column with the notebook open. Built 2026-10-08**: 48
       on Study View chapters while the notebook is open, 52 otherwise and
       always on Read View, intros, articles and the glossary; stamped
       before first paint, and opening or closing keeps the reader's line.
     - **The panel's tabs. Built 2026-10-08** (above). **"My Notes"** (BVJ,
       2026-10-08; it holds bookmarks and highlights too) holds today's
       chapter and "Everything" lists; beside it "This verse" and "Greek"
       (arriving with 1f). A "Versions" tab was planned (BVJ, 2026-10-08) and
       is deferred indefinitely (2026-10-11). The panel starts
       with the margin it gets. Small.
     - **Widths the reader can drag** (BVJ, 2026-10-08): their notes, the
       LIT and the notebook, with nothing showing between the columns until
       the pointer is in the gap. Details under "Decisions", 2026-10-08 (the
       Greek tab), items 12 and 13. Small to medium. **Built 2026-10-08**
       (above).
     - **"This verse" (N10)** with the verse's footnotes and the reader's notes
       on it; the Greek joins in 1f. Small. **Built 2026-10-08.** It shows
       **no other versions**, and won't in version 1 (BVJ, 2026-10-11).
     - **Deferred indefinitely (BVJ, 2026-10-11; held since 2026-10-08):
       the next two items, and the versions in "This verse".** Kept as the
       record; nothing is built.
     - **The KJV, the Open English Bible and the World English Bible, stored
       on the site** (public domain, from eBible.org; the OEB and WEB were
       picked by BVJ on 2026-10-08): a build step writing one file per
       chapter and version, a website asset like the search's chapter files
       and never under `/api/`. Each version's verse-numbering map (the KJV's
       2 Corinthians 13 and 3 John each have one more verse) is checked verse
       by verse against its text, the way the Sefaria map was. In the LIT's
       verse gaps (Matthew 17:21 and the rest) the KJV and WEB print the
       traditional verse (the WEB follows the Majority Text), which shows
       beside the LIT's note on why it isn't there. Small to medium.
     - **The Versions tab with the public-domain versions**, each in its own
       paragraphs and scrolling on its own; nothing lines it up with the LIT
       (BVJ, 2026-10-08). Recommended: it opens at the verse being read when
       the tab or the version changes, and a "Go to verse 18" button brings
       it back to wherever the reader has got to. The Greek tab was to reuse
       the same view; with the Versions tab deferred, 1f builds that view
       itself. Study View only. Small to medium.
   - **1d. The notebook around them.** The notebook page; your notebook in
     search, and commands in the search box (D2, D3); export and import in
     Markdown and the W3C shape, which every plan needs; the first-time
     choice (D6), worded without accounts until plan A or C is chosen; the
     Safari warning (C18); places and ribbons, kept in this browser (B1,
     C25); labels (M8, name open); ~~the interleaf (N7, C13)~~ (built, then set
     aside, BVJ 2026-10-13); the hidden passage (N8); the tutorial (D8); the help page (M12); the privacy
     paragraph (which 1e adds to); the link to the license terms. Saving live
     into a chosen file (D1) waits on its decision (T3); export and import
     don't.
     **Built 2026-10-12**, behind the preview switch, except N8 (**held by
     BVJ until after the Zoom**, below). Nothing waited on BDR. Every
     default below was chosen where nothing was decided, and is a
     recommendation for BVJ to judge on the preview, not a decision:
     - **The notebook page, labels, and save and open a copy** (M8, the
       D1 export). `/notebook/` (`src/pages/notebook.astro`) is noindex,
       out of the sitemap and out of Pagefind, and says the preview isn't
       on when the desk is off; `desk-gate.js` loads
       `desk/notebook-page.js` when the page is there, so it has no panel
       (it isn't a reading surface), and the panel's foot links to it. It
       has filters (words, kind, colour, label) with counts in words,
       records by book and chapter, then glossary notes, article notes,
       pinned footnotes and "Other items"; a Places section; Labels; "Save
       a copy"; "Delete everything" (one undo step, with an inline
       confirm); and "Empty the trash now" (not undoable; it drops the
       trash's contents and keeps the tombstones). The pure parts are
       `desk-labels.mjs`, `desk-notebook.mjs` and `desk-export.mjs`; the
       store gained `getMeta`/`setMeta`, and the META key `lastExport` is
       written after each download.
       - **Three files**: Markdown for people (each entry carries
         `<!-- lit:id=… -->`; it ends with the license notice and the link
         to the terms), the W3C Web Annotation shape for other tools, and a
         full backup (`{ format: "lit-notebook", version: 1, … }`) that
         restores everything. "Open a copy…" shows a summary and the
         problems first, then commits once (one undo step) through the
         merge engine. Details in `STUDY-DESK-FORMAT.md`, "The export
         file".
       - **Defaults**: the reader-facing name **"Labels"** (M8's open name),
         unique ignoring case and accents, a new label matching an old one
         reusing it, and deleting a label stripping it from every record in
         one undoable step; labels applied from the notebook page only (the
         panel has a label filter but no chips); the W3C motivations
         (highlight is highlighting, a note is commenting or, for the
         `question` marker, questioning, a bookmark or pinned footnote is
         bookmarking); trash only in the full backup, so a deleted note's
         words never reach other tools; Markdown reads back as edits to a
         note's body or a bookmark's label, and a new entry with a verse
         reference (or a glossary or article link) becomes a new note, while
         highlights, bookmarks and pins can't be made from Markdown (the
         import says so) and places and labels aren't read back; nothing is
         deleted for being absent from a file (C17); a line starting `#`,
         `>` or `<!--` in a note is escaped with a backslash on save and
         unescaped on import; Web Annotation files LIT didn't make are
         reported and skipped, and malformed records skipped and listed.
       - **Rough**: Ctrl+Z after "Empty the trash now" is guarded only by
         the history's overtaken check; the real file picker and real
         downloads weren't exercised (a synthetic file and an intercepted
         download stood in).
     - **Places and ribbons** (B1, C25). `desk-places.mjs` (pure),
       `desk/places.js` (a Places section in My Notes and on the notebook
       page), `ribbon-follow.js` and `ribbon-form.js` ("Ribbon here…" in the
       My Notebook row of the verse menu and the selection panel, both
       views). `last-read.js` now also dispatches a `lit:last-read` event
       on each save, which nothing hears unless the desk is on. **"Continue
       reading" and Read View's per-book places are not notebook records**;
       they are read from their own storage (whether places sync is open,
       and BVJ leans against). Ribbons are `place` records with
       `ribbon: true`.
       - **The C25 rule**: following a ribbon's link sets
         `sessionStorage['lit-desk-ribbon']`; while the reader stays in that
         book in that tab the ribbon moves (written without an undo entry),
         and any page outside the book clears the flag.
       - **Defaults**: at most 6 ribbons; names up to 40 characters, unique
         ignoring case; a move at most every 4 seconds and only when the
         verse changed; a chapter opened at its top moves the ribbon to
         verse 1; the book's intro keeps the flag without moving it; a
         ribbon links to the view the reader is in; Read View's place is a
         chapter only ("Romans 5 · Read View"); the list runs this book's
         places, Continue reading, ribbons by name, other clients' places,
         then Read View's; creating a ribbon doesn't start it following
         (only following its link does, not with Ctrl, Cmd or Shift);
         moving one by hand and renaming are undoable, automatic following
         isn't. Not done: a margin mark for ribbons (B4's scrollbar ticks
         aren't in 1d).
     - **The interleaf (N7, C13): built 2026-10-12, then set aside by BVJ
       (2026-10-13).** BVJ: "I think I'm not sold on the interleaf
       feature. It seems redundant to the notes in the notebook and in the
       left margin and breaks up the scripture text." It was a band
       (`data-desk-band`) after each paragraph that has notes, closed on
       every load, opened from the panel's foot or the menus. The code is
       on `claude/desk-1d-hidden`, commit 1f27b2e; commit aacdc92 takes it
       out of this branch. **To revive it, revert aacdc92 rather than
       merging that branch again**, since git counts 1f27b2e as merged
       already. The help page's section on it went with it.
     - **Search and commands** (D2, D3). `desk-search.mjs` and
       `desk-commands.mjs` (pure), `desk/notebook-search.js` (reads
       IndexedDB read-only and never creates it) and `desk/commands.js`
       (the one `lit:desk-command` listener). `loadDeskSearch()` in
       `search-core.js` is the only way either search surface reaches the
       desk. It matches note bodies, highlight quotes, bookmark labels,
       place and ribbon names, pinned-footnote text, label names and
       glossary and article note titles, by word beginnings, case and
       accents ignored. Nine commands: Open or Close the notebook, Show My
       Notes, Show This verse, Hide or Show my notes, Open the notebook
       page, Save a copy, Ways to keep your notebook, Take the tour; `>`
       lists them. **Defaults**: the tray shows 4 notebook matches then "N
       more in your notebook" (`/notebook/#q=…` since Audit 8 SEC8-3, so the words stay out of the request; `?q=` is still read), /search shows 10 then
       "Show N more"; in the tray the commands come first, then the
       notebook, then the rest; on /search the notebook group is at the top
       with its jump link after "verses"; both show only under "All
       results"; M1 empties the group; event commands only on reading
       surfaces and This verse only on Study View chapters; Enter on a `>`
       query runs the first command while a plain query keeps Enter as
       search; no new shortcut. Not done: /search's own tray has no
       commands or notebook group (hidden there by CSS), and the header's
       search strip wasn't tested separately.
     - **First use, the tour and the help page** (D6, C18, D8, M12, the
       privacy paragraph). `desk-first-use.mjs` (pure), `desk/first-use.js`,
       `desk/tour.js`, `src/pages/notebook/help.astro`, and one paragraph in
       `src/pages/privacy.astro`. The card in My Notes asks "Where should
       your notebook live?" and offers "Keep it in this browser" or the same
       "and remind me to save a copy", each saying what is lost if the
       site's data is cleared, with no account mentioned
       (`lit-desk-home`). The panel's foot has the reminder checkbox, a line
       like "Kept in this browser. Last saved a copy 3 days ago.", the
       reminder with "Save a copy", **desktop Safari's line** (Safari clears
       a site's data after seven days of use without a visit), and Take the
       tour, Help and "Tell us what's missing" (/contact/). **The tour**
       (`lit-desk-tour`) is offered in a window beside the Notebook the
       first time the reader expands it with the choice made, and
       replays from the foot, the `tour` command and the help page; it
       writes no records. **The offer became that window on 2026-10-14**
       (BVJ; it was a card in My Notes, offered once): "Take the tour
       now," "Remind me later" (also the ×, Escape, closing or minimizing
       the Notebook, and leaving the page; it comes back on a later day),
       and "Don't show this again" (which also ends the offers of new
       steps). `src/scripts/float-window.js` is the window: it stays open
       through clicks elsewhere and doesn't take the shared panels' slot,
       the layer 2a's search commands window is meant to reuse.
       **Rebuilt 2026-10-13 as a walk-through whose steps
       act** (BVJ: "more thorough in walking through how to use the
       features"; steps that act, and "the changes it makes should not
       persist after the tour is done"). Fifteen steps in three parts, each
       with "Skip this part": *marking the text* (open the menu, write a
       note, the margin, highlight, bookmark, a ribbon, pin a footnote), *the
       Notebook* (the panel, "This verse", "Greek", the widths) and *finding
       and keeping* (undo and "Hide my notes", search and commands, the
       notebook page, where it's kept). Read View gets eight of them and an
       article or the glossary seven or eight (`views` on each step in
       `desk-first-use.mjs`). What each does: opens the verse menu (or, in
       Read View and on prose, selects a few words to open the selection
       panel); opens the real note editor in an example mode that can't
       save (`setEditorPreview` in `note-editor.js`); draws an example note
       in the margin when the reader has none in view; previews a highlight
       with a Custom Highlight of the tour's own (`desk-tour-hl`); opens a
       footnote's popover at its Pin; opens the panel's tabs (the Greek at
       the verse's first word); types "notebook" into the search box. When
       it ends, by Done, Skip or Escape, all of it is undone: menus closed,
       the selection cleared, the example and preview removed, the search
       box's words restored and its tray closed, the Notebook put back as
       it was with `lit-desk-panel`, `lit-desk-min` and `lit-desk-tab`
       rewritten as they were (`snapshot` and `restore` in `panel.js`), and
       the page scrolled back. While it runs, `data-desk-tour` on `<html>`
       stops `saveLastRead` (`last-read.js`), so neither "Continue reading"
       nor a following ribbon records the places it scrolls through.
       Checked in the browser on Romans 8 (panel open, minimized and
       closed), Read View, an article and the glossary: every `lit*` key,
       the record count and the scroll position came back unchanged. What
       the reader does during the tour (a highlight they choose) is theirs
       and stays. The help
       page covers ways to keep the notebook, saving and opening a copy,
       deleting everything, places and ribbons, labels,
       search and commands, the tour, sharing what you write (with the
       license-terms link) and the contact link. **Defaults**: the reminder
       is due at 7 days or more, or when no copy exists and the notebook has
       records; ticking the foot's checkbox counts as answering the card;
       the reader's first write with no answer yet opens the panel once per
       visit; the tour is marked seen when it starts; the margin step needs
       the notes' margin and the search step a visible search box; the
       replay goes to John 3. The privacy paragraph names the notebook's
       IndexedDB storage, that nothing reaches the LIT team, that copies
       are the reader's own files, how to delete, and the storage keys.
       Its effective date and `dateModified` moved to 2026-10-13 (BVJ), and
       a /privacy change notifies the LSC repo for review by the existing
       workflow.
     - **N8, the hidden passage: built, then held** (BVJ, 2026-10-12;
       "Decisions"), **then not included** (BVJ, 2026-11-10; open to
       discussion with BDR, and the code below is deleted before launch,
       Phase 6). It is on two branches and not in this change:
       `claude/desk-1d-hidden` (commit 0c95d7d, on top of the interleaf
       commit 1f27b2e, so **reviving it means rebasing it onto main without
       1f27b2e**, or reviving the interleaf too, since it edits
       `interleaf.js`: blur 0.4em, the passage inert and `aria-hidden`, a veil layer
       outside the scripture's DOM, a screen-reader control, previews
       honouring it through `window.litPreviewGate`, the verse menu
       replaced by "This passage is hidden by your note…", margin notes
       hidden) and `claude/desk-1d-search` (commit a933c55: search results
       cover a hidden verse). Known for later: a hidden passage can flash
       for a moment on load (it needs a pre-paint addition to Layout.astro),
       and a hidden verse's own menu is unreachable while hidden. The help
       page and the privacy paragraph don't mention it, and a `hidden`
       record arriving from an import shows as a plain "Other items" row on
       the notebook page.
     - **Plumbing**: new localStorage keys `lit-desk-home` and
       `lit-desk-tour`, sessionStorage `lit-desk-ribbon`, META `lastExport`;
       new events `lit:last-read` and `lit:desk-command`; `OSIS_BOOKS`
       moved to `src/lib/osis.mjs` (`chapter-html.ts` imports it);
       `panel.js`'s `showTab(id, { focus, remember })` serves both the
       commands and the tour. Saving live into a chosen file (D1) still
       waits on T3.
   - **1e. The licensed translations. DEFERRED INDEFINITELY (BVJ,
     2026-10-11); not in version 1, and not built.** What follows is the
     record of the plan. (D7; BVJ, 2026-10-08: the other
     translations are in the first release, four or more). The CSB, NASB 2020
     and NIV join the public-domain versions in the Versions tab and in
     "This verse":
     - **A small Worker of its own** (beside `workers/contact-form/`, deployed
       the same way) holds the API.bible key as a secret, answers only
       litbible.net, and caches each chapter for at most the 30 days API.bible
       allows. Cached that way, refreshing all 260 chapters of three
       translations is under 800 requests a month, inside the Starter plan's
       5,000. Its address stays out of crawlers (robots.txt), since API.bible
       bars any AI use of licensed text. DISASTER-RECOVERY.md gets the Worker
       and its secret.
     - **API.bible's tracking script (FUMS)** loads only when licensed text is
       on screen, never on page load, and the privacy page names it (a
       /privacy change notifies LSC for review, by the existing workflow).
       Its origins join the report-only CSP list.
     - **Each version's copyright notice** under the tab, the text unaltered,
       and **Study View only**: API.bible allows at most 500 consecutive
       verses on screen, and a whole book in Read View runs past that (Luke
       has 1,151).
     - **A verse-numbering map for each**, checked against its text like the
       KJV's, since counts alone prove nothing.
     - **"Or more"**: public-domain translations (the Open English Bible,
       the World English Bible, the Berean Standard Bible, the American
       Standard Version) are stored on the site like the KJV, need nothing
       from API.bible, and could even join in 1c; which ones is open. A
       fourth licensed one would need a paid API.bible plan (whether it allows
       that for noncommercial use is unconfirmed). **The NRSVue and CEB are
       shelved for a possible second version** (BVJ, 2026-10-08); they need
       permission from their publishers, and D7 has the contacts.
     - **Waits on BVJ**: first, whether to accept API.bible's terms at all
       (D7, "API.bible's own terms": §5.4 on "controversial use", §12's
       copy and print limits), or to license the three directly, or to link
       out to them in the first release; then the tracking script and
       API.bible's answers on the NASB 2020 and open Bibles (see "Still
       open"). If they link out, 1e shrinks to the links and a copyright
       line. Medium.
   - **1f. The Greek tab** ("Decisions", 2026-10-08 (the Greek tab); in the
     first release, BVJ, 2026-10-08). It reuses 1c's tabs, and builds the
     own-scroll chapter view itself, since the Versions tab that was to
     provide it is deferred (2026-10-11):
     - **The data, built at build time** into one file per chapter, a
       website asset never under `/api/`: SBL's own files
       (`github.com/LogosBible/SBLGNT`, CC BY 4.0) as the text of record,
       MorphGNT's lemmas and parsing checked word for word against it, and
       the two borrowed passages (John 7:53–8:11's parsing from MACULA Greek;
       Romans 16:25–27's Greek from the SBLGNT apparatus with parsing from
       MACULA's Nestle 1904). Files built from share-alike sources go out
       under CC BY-SA 4.0 and stay apart from everything else; nothing from
       the LIT goes into them. The parsing codes are spelled out in words by
       a small pure module.
     - **The tab**: the Greek in the SBLGNT's own paragraphs (SBL's data
       marks them), scrolling on its own, each word a
       control; the word's details docked at the tab's foot, with the
       UBS / STEPBible switch (UBS opening on the sense it assigns at that
       word; STEPBible's brief entry with "Full LSJ entry" always showing;
       since 2026-10-13 a heading with the entry under it, BVJ);
       the verse's footnote letters beside them, since the LIT's notes give
       the reasoning where a lexicon and the LIT differ. For the 31 glossary
       terms, the term lens's card: "rendered here as…", at the level of the
       verse, since the word-to-word link waits for phase 2.
     - **The apparatus** at the end of the tab, below the text, and each
       text-critical sign opening its note. Check that
       Cardo has every sign the SBLGNT uses (⸀ ⸂ ⸃ and the rest) first
       (checked 2026-10-13: full Cardo has all six, Fontsource's subsets
       none; see "Built").
     - **"This verse"** gains the verse's Greek.
     - **"Sources and licenses"** at the tab's foot: SBL, MorphGNT, MACULA,
       UBS and STEPBible, each with its license, the way the SBLGNT notice
       credits the text.
     - **Before it ships**: ~~BVJ's wording for the John 7:53–8:11 footnotes
       (john-7 fn-ff, john-8 fn-k), which said the SBLGNT lacks the passage
       that the tab will show as SBLGNT text~~ (done 2026-10-11, see
       "Decisions"); ~~and CLAUDE.md's MorphGNT paragraph loses the old
       SBLGNT EULA line~~ (done 2026-10-13). Large.
     - **Built 2026-10-13**, behind the preview, all of the above:
       - **The data is committed, not built with the site**, unlike the
         plan's wording: CI has no copy of the sources, so `npm run
         build:greek` reads clones kept outside the repo
         (`GREEK_SOURCES_DIR`, `MORPHGNT_DIR`) and writes `public/greek/`,
         like `build:alignment`. `text/` holds 260 files (9.5 MB), with the
         lexicons sharded so a word fetches one small file: `ubs/` (64,
         3.3 MB), `step/` (64, 3.3 MB) and `lsj/` (128, 17.3 MB), plus
         `LICENSE.txt`. Pure rules in `scripts/lib/greek-core.mjs`, tested.
       - **Checks it made**: SBL's text and MorphGNT agree word for word in
         every verse they share (elision mark and capitals aside), which
         confirms the 2026-10-12 comparison. John 7:53–8:11 has 186 words
         parsed from MACULA; one, Μωσῆς (8:5, MACULA spells it Μωϋσῆς), has
         none. Romans 16:25–27 has 53 words parsed from MACULA's Nestle
         1904. Strong's numbers come from MACULA per lemma, then UBS; three
         lemmas have none. 76 lemmas, mostly names MorphGNT capitalizes
         (Διάβολος, Πόλις), have no UBS entry: matching ignoring case would
         link "Καλοὶ Λιμένες" to καλός, so it isn't done. UBS gives the
         sense at 90% of words (matched by lemma and occurrence, since UBS
         numbers words in its own text); where its citations in a verse
         don't fit the words, none is claimed. Romans 16:24 has none: UBS
         cites nothing there.
       - **The tab** (`desk/tab-greek.js`, `greek-data.js`,
         `src/lib/desk-greek.mjs`): the Greek in Cardo at the Display
         tray's size; one tab stop for the words, the arrow keys moving
         through them (Up and Down by verse), the page never scrolled;
         "Go to verse N" names the verse at the reading line; a sign in the
         text takes the reader to its apparatus note, which has "Back to
         the text". The details show the word, its parsing in words
         (`src/lib/greek-parse.mjs`, moved out of the phase 2 tool), lemma,
         gloss and Strong's number, the lexicon (UBS's sense at this word
         first; STEPBible's brief entry, then the full LSJ entry under its
         own heading, always shown, BVJ 2026-10-13), "LIT notes on verse N"
         (opening This verse), and "In the LIT: rendered here as…" with the
         glossary link for the 47 glossary terms, read from the page's
         term-lens data, whose terms now carry their Greek lemmas.
         **This verse** shows the verse's Greek; a word opens the Greek tab
         on it.
       - **The signs**: Fontsource's Cardo has none of ⸀ ⸁ ⸂ ⸃ ⸄ ⸅, so
         `npm run build:text-critical-font` takes them from full Cardo into
         `public/fonts/text-critical-signs.otf` (2 KB, with its OFL text),
         patched in under Crimson Text and Inter as the ⟦ ⟧ brackets are.
       - **What 1d needed**: a "Show the Greek" command; the tour's panel
         step names the Greek tab; a section on the help page;
         `lit-desk-lexicon` in the privacy paragraph's keys. Nothing else
         in 1d changes: the tab writes no records, so export, import, search
         and undo are untouched.
       - **Defaults for BVJ to judge** are under "Still open" ("Phase 1f's
         defaults"). Not done: a minimum width for the tab (it works at
         280px, cramped), and checking a failed fetch on a real network.
   - **1f doesn't depend on 1d**, and can go before it, after it or
     between its parts; it needs only 1c's tabs. **Then decide
     whether to release the desk to readers**, with 1f, since the
     first release includes the Greek (BVJ, 2026-10-08) but no other
     versions (BVJ, 2026-10-11).
   - **1g. An interleaf for the Greek: explored, then shelved for the
     future** (BVJ, 2026-10-13; version 2 now). BVJ's idea: use the interleaf (N7, set
     aside as redundant the same day) for something like an **interlinear
     Greek** under the LIT, and let readers **write their own notes on the
     Greek**. Nothing is decided. What the exploring found, kept for
     whenever it is picked up:
     - **Two kinds of interlinear, and only one is possible before alignment
       phase 2.** In *Greek order*, the Greek runs as written, with a gloss
       and parsing stacked under each word, in a band under the LIT; all of
       it is 1f's data (half the glosses are 4 characters or fewer). In
       *English order* (a "reverse interlinear"), the Greek sits under each
       LIT word; that needs phase 2, which is unpublished until it covers the
       whole NT.
     - **The gloss is the real design question.** Lexicon glosses are
       traditional (σάρξ "flesh", μετάνοια "repentance"), and right under the
       LIT they read as a correction of it. Options: (a) the lexicon's gloss,
       labelled as the lexicon's; (b) the same, plus the LIT's own rendering
       in that verse for the 47 glossary terms, from the term-lens data
       (reviewed and gated, and carrying each term's lemmas), with the lexicon
       gloss where a lemma occurs twice in a verse, since phase 1 records a
       rendering per verse, not per word; (c) no gloss, parsing only. The
       recommendation was (b).
     - **Where it sits**: (i) a band after each paragraph (N7's code), (ii) a
       band after each verse, or (iii) an "interlinear" layout inside the
       Greek tab, which leaves the page alone. The recommendation was to mock
       (i) beside (iii): Study View only, off by default behind one switch,
       `keepReadingPlace` holding the line as the bands open, and the Greek
       tab's keyboard model (one roving tab stop; a screen reader hears each
       word with its gloss).
     - **Notes on the Greek** would anchor to {book, chapter, verse, word
       number, form}, phase 2's own shape, and allow a span (πίστις
       Χριστοῦ). The SBLGNT doesn't change, so these anchors never drift and
       never need a change notice. It is a change to STUDY-DESK-FORMAT.md, so
       BDR reviews it first; the apps keep kinds they don't know (principle
       6). John 7:53–8:11 and Romans 16:25–27 need the source label "Ready
       for the Greek text" mentions. A note on every use of a lemma belongs
       to N2 (phase 2).
     - The interleaf's code is on `claude/desk-1d-hidden` (commit 1f27b2e;
       revert aacdc92 to bring it back).
   - **1h. Searching the Greek: explored and planned, to build** (BVJ,
     2026-10-13). Kept apart from 1f rather than added to it.
     **Decided** (BVJ, 2026-10-13):
     - **What a reader can type**: Greek script, with or without accents,
       finding any form of the word; a Strong's number (G4102); a
       transliteration, where **agreuō and agreuo return the same
       results**; and an English lexicon gloss, as a bridge from the
       traditional word to the Greek ("faith" → πίστις), the way topics
       bridge traditional vocabulary.
     - **The main search bar searches the Greek, for every reader**: the
       header's tray and /search. **Clicking a result opens the notebook to
       the Greek tab, at that word.**
     - **None of it shows before the public launch** (BVJ, 2026-10-13):
       until the Notebook is released, a reader without the preview sees no
       Greek group, no Greek count and no Greek jump link, and downloads none
       of the index. "Every reader" starts at launch.
     - **A second search field in the Greek tab** is fine if there is room
       for it visually.
     - Results show the Greek with the LIT verse under it. Word families and
       construction search come later (below).

     **The plan.** What 1f already gives makes the matching cheap: every
     word's lemma (so "any form" is a lemma lookup), MorphGNT's word number
     (`t`), and per lemma a Strong's number (5,462 of 5,465 lemmas have one)
     and a short gloss; STEPBible's brief lexicon adds a transliteration per
     lemma (`agreuō`).
     1. **The index**, written by `npm run build:greek` beside 1f's files and
        committed with them, under `public/greek/search/` (CC BY-SA, since it
        is MorphGNT's lemmas; a line in `public/greek/LICENSE.txt`; never
        under `public/api/`). Two parts, because one file holding every
        occurrence measured 600 KB gzipped (137,793 words), more than twice
        `verses.json`:
        - **`lemmas.json`, loaded on the first query that could be Greek**:
          each lemma with its Strong's number, gloss, transliteration key and
          count, and every accent-folded form pointing at its lemma (18,620
          forms). Measured at about 230 KB gzipped as a first cut, before
          folding forms together; aim lower.
        - **Occurrences, sharded by lemma** (as `step/` and `lsj/` are by
          Strong's number) and fetched only once a lemma is chosen: for each
          occurrence the verse, `t` and the form, so "exact form only" is a
          filter, not another fetch.
        The pure rules go in `scripts/lib/greek-core.mjs` with its tests.
     2. **One pure matching module**, `src/lib/greek-search.mjs`,
        unit-tested, shared by the search bar, /search and the Greek tab, the
        way `search-core.js` keeps the two search UIs agreeing. It sorts a
        query into its kind: anything with a Greek letter is Greek; `G` plus
        digits (also `g4102`, `strong:4102`, `G04102`) is a Strong's number;
        other Latin text is tried as a transliteration *and* as a gloss.
        - **Greek** folds as verse search folds (accents, breathings, iota
          subscript, final sigma, case), finds the form's lemma, and returns
          every form of it. A lemma typed directly works the same way.
        - **Transliteration** compares one key built from the Greek at build
          and from the query as typed: lowercase, every mark stripped (so ō =
          o, ē = e, and agreuō = agreuo), then the spellings that mean one
          letter collapsed: kh/ch (χ), ph/f (φ), y/u (υ), x/ks (ξ), ng/gg
          (γγ), and a breathing's h dropped from the front of both.
          Test cases to write first: agreuō = agreuo, pistis, Christos =
          Khristos = xristos, hamartia = amartia, ēgapēsen = egapesen,
          psychē = psuche. Near misses rank after exact keys, using the
          `levenshtein` already in `search-core.js`, and only at 5+ letters,
          as verse search's typo correction does.
        - **Gloss** matches whole words in the lemma's gloss ("faith" finds
          πίστις, not "faithful" unless asked), ranked by how often the lemma
          occurs.
     3. **The main search bar** (`search-core.js`, then `searchbar.js` and
        `search.js`; ordinary site search, since every reader will see it, so
        none of it waits for the Notebook's code to load). **Until launch it
        runs only with the preview on**: one test in `search-core.js`, the
        same `data-desk="on"` check `loadDeskSearch()` makes, decides whether
        the Greek is searched at all, so launch is a one-line change and a
        reader without the preview gets exactly today's search:
        - **The tray** gets a "Greek" group. For a query that names one lemma
          (Greek script, a Strong's number, an exact transliteration), up to
          six verse rows ("John 3:16 · πιστεύων") and "All 243 on the search
          page". For a query that reaches several lemmas, one row per lemma
          ("πίστις · pistis · G4102 · faith · 243 times"), which narrows the
          search to it. **Decided** (BVJ, 2026-10-13): so that
          every English search doesn't grow a Greek group ("love" reaches
          ἀγάπη, ἀγαπάω, φιλέω…), a Latin query shows the group in the tray
          only on an exact transliteration key or a gloss that *is* the query
          word, at most three lemmas, below the scripture groups; /search
          shows it always.
        - **/search** gets a Greek group with its own jump link, a choice of
          lemma when several match, "exact form only", and verse rows
          showing the reference, the verse's Greek with the matched word
          marked, the parsing in words (`src/lib/greek-parse.mjs`), and the
          LIT verse beneath (from `verses.json`, which the page loads
          anyway). The Greek for each row comes from 1f's chapter file
          (about 10 KB gzipped each), fetched for the rows on screen only:
          ten at a time, with "Show more" fetching the next ten.
        - A book filter narrows the Greek like everything else. Without JS,
          nothing changes: /search already needs it.
     4. **Clicking a result opens the notebook to the Greek tab.** The link
        is the ordinary verse link with one parameter, `/john-3/?greek=16.7#v16`
        (verse, then `t`). On load, the Notebook's code reads it, opens the
        Notebook panel (restoring it if minimized, and **opening it even if
        the reader closed it**, BVJ 2026-10-13, since they asked for the
        Greek; the panel's state is remembered as usual afterwards), shows the Greek tab, and calls
        `selectWord(16, 7)`, the call This verse's Greek words already use
        (`openGreekWord` in `desk/panel.js`); then it removes the parameter
        with `history.replaceState`, so the address the reader keeps or
        shares is the plain verse link. Where the website has no Notebook (a
        phone or a tablet, whose readers have the apps), the parameter is
        ignored and the reader lands on the verse, as any verse
        link does. A parameter rather than a sessionStorage flag (C25's
        way), because it survives a result opened in a new tab. A result
        for the chapter already on screen skips the reload and calls the
        panel directly.
     5. **The Greek tab's own field**, only if it fits: a search button in
        the tab's header row, which opens the field in place, so the tab
        loses no height until it's used. Results replace the text in the
        tab's scroller, with "Back to the text" (as the apparatus note has),
        and a result moves the tab to that word, loading the chapter first
        when it's another one. Mock it at the 280px minimum before building.
     6. **Keeping the docs true**: CLAUDE.md's `build:greek` row and its
        Search bullet (a third engine), the README's command list if it
        changes, and this file. Nothing is stored about a search, so the
        privacy paragraph is unchanged unless a remembered "exact form"
        choice is added.

     **Not in 1h**:
     - **Word families** (πιστεύω, πίστις, πιστός). No source 1f uses groups
       lemmas into families. The Abbott-Smith entries in STEPBible's data
       carry etymologies in parentheses ("ἀγρεύω (ἄγρα)"), and Strong's has
       "from G…", either of which could seed families mechanically, with
       editorial review after.
     - **Construction search** (πίστις with Ἰησοῦ Χριστοῦ in the genitive),
       which matters for the LIT's *pistis* renderings, and **filters by
       parsing** (every aorist imperative of a verb). Both need a query
       language of their own.

     **Its open details were settled** (BVJ, 2026-10-13): a result opens
     the Notebook even when the reader closed it; the tray rule for Latin
     queries above stands; and 1h is built before phases 2 and 3 begin.

     - **Built 2026-10-13**, behind the preview, steps 1 to 6:
       - **The index** is `public/greek/search/`: `lemmas.json` (5,465
         lemmas, 222 KB gzipped) and `occ/00.json` to `63.json` (137,793
         words, 671 KB gzipped in all; ὁ makes the largest, 74 KB). Written by
         `build:greek` from the chapter files it builds, so its words, lemmas
         and Strong's numbers are 1f's exactly. CC BY-SA, a section in
         `LICENSE.txt`.
       - **Two departures from the plan, found while building.** The
         transliteration shown is worked out from the Greek in the SBL
         Handbook's style (psychē, huios, houtos), not taken from STEPBible,
         whose data writes a breathing inside a diphthong ("ohutos",
         "uhios"); both spellings still match, since the key ignores the h.
         And the gloss a lemma is found by is not only its 1f gloss: that is
         UBS's most-used sense, which for πίστις is "to believe in", so
         "faith" found nothing. The index also carries STEPBible's brief gloss
         ("faith", which the lemma's line now shows) and every other UBS
         sense gloss, matched only as a whole gloss, so "faith" doesn't reach
         πατήρ through "father of the faith".
       - **A lemma's other Strong's numbers count too.** MACULA numbers
         words of one lemma differently (extended Strong's), and 1f keeps
         the commonest, so εἰμί is G2076 there; G1510 and 15 others now find
         it as well. 71 lemmas have more than one.
       - **Matching** (`src/lib/greek-search.mjs`, tested, with the plan's
         test cases and more): one Greek word at a time (a phrase is
         construction search, below); a typed lemma finds that lemma alone,
         any other form finds every lemma it can be (ἦν is εἰμί or ὅς);
         order is exact keys, a gloss that is the query, near misses (5+
         letters, /search only), other glosses, then sense glosses, more
         frequent first within each. A nasal γ is "n" (angelos, enchriō) and
         κσ is "x", so egchriō and ekstasis match too.
       - **Revised the same day** (decision log, "English and Greek
         apart"): a query gets English or Greek results, never both, and
         "Greek" is a type in the menu. As revised, **the tray** shows only
         a Greek group for a Greek query: six verses ("1 Corinthians 8:7 ·
         γνῶσις") and "All 29 on the search page", or a row per lemma that
         narrows to it. **/search** shows only the Greek: it names the lemma
         found ("γνῶσις · gnōsis · G1108 · knowledge · 29 times"), offers a
         choice when several match and "Exact form only" for a form, and
         pages the verses ten at a time with the English pager: the Greek
         with the word marked, its parsing in words, and the LIT verse. A
         reference query ("John 3:16") skips the Greek. The glossary bridge
         was added then too.
       - **The landing** (`desk/greek-link.js`) and **the tab's own search**
         (`desk/greek-find.js`) are as planned. **In a word's details, the
         form, the lemma and the Strong's number each start a search** in
         the tab (BVJ, 2026-10-13, after trying the tab): the form with
         "Exact form only", the lemma for all its forms, the number by
         number. Plain clicks, no right-click menu, which keyboard and
         screen-reader users can't reach.
       - **Checked in the browser**: Greek, transliterated, Strong's and
         English queries in the tray and on /search; a result opening the
         closed Notebook at the word and leaving a plain verse link; the
         tab's search and its starters, at about 254px; with the preview
         off, no Greek group and no request under `/greek/`.
       - **Defaults for BVJ to judge** are under "Still open" ("Phase 1h's
         defaults").
2. **What only the LIT can do**, split three ways (BVJ, 2026-10-14;
   "Decisions"). **The order is 2a, then phase 3**; S2 needs a sheet, so 2b
   can't come before phase 3 either. The core of
   N3, finding a mark again and saying when its words changed, moved into
   phase 1, since every mark is re-found on every load.
   - **2a, the read-only pieces**: what's new for you (B3), on 1a's
     comparison; your own chains (N4), through the linker the footnotes
     already use; and
     **construction search** (BVJ, 2026-10-13: *pistis* with *Iēsou
     Christou* in the genitive, the case that motivates it; a small query
     language over 1f's parsing, no new data, and a page for its results;
     "Order of work", 1h, under what it leaves out), with **searching by
     parsing** (BVJ, 2026-10-13: every aorist imperative, every genitive of
     *pistis*; the query language's simplest use), both moved here from 2c
     (BVJ, 2026-10-14). Each only reads what the notebook and the site
     already hold and writes no new kind of record, so it can be taken out
     again cleanly. B3 and N4 are small; the query language and its
     page are the larger part.
     - **Footnotes that cite this verse** (proposed 2026-10-16, decided by
       BVJ in the same conversation). The This verse tab lists every footnote
       that cites the verse, the way N4 lists notes that cite it. It is read
       only: a build step writes a reverse index from cited verse to citing
       footnote, using the site's own render-time linker, and the desk reads
       it when the tab opens. Decided: each citing footnote is its own entry,
       with its chapter, label, text and a link to where it sits, so three
       footnotes that point at one verse are three entries, even with the same
       wording, and a footnote stored in two chapters is listed under each;
       same-chapter citations are included, with no special label; a relative
       reference such as "vv. 9–11" is written out in full in the text rather
       than resolved in code (the 1 Corinthians 12 and 14 note, §34 of
       `FOLLOW-UP-RECONCILIATION.md`); Sefaria and eBible links, and
       translation-tagged references, are left out. Not yet counted: bare
       parenthetical forms such as "(1:20–25)". Counted 2026-10-16 with the
       site's linker: 485 of 5,738 footnotes cite a verse, in 702 links to 439
       distinct verses. Read-only, so it adds no record kind and no format
       question.
     - **Built on the preview 2026-10-15: B3 and N4. M10 was built and
       shelved** (BVJ, 2026-10-15); it is version 2 now, see below.
       Construction search and searching by parsing came after (below).
       Neither piece writes a record; the only thing stored is a notebook meta value,
       `whatsNewSeen`, and a session cache of the feed.
       - **B3, what's new for you.** `src/lib/desk-whats-new.mjs` (pure)
         narrows release-notes.json to the reader's marked verses, using
         the change notice's own verse parsing (`changeVerses`), so the two
         can't disagree. Marks counted: notes on verses, highlights,
         bookmarks, pinned footnotes and ribbons. Changes counted: wording
         (`text_updated`) and footnotes (`footnote_added`,
         `footnote_updated`). A change counts for a mark only when it was
         published on or after the day the mark's text was taken. Shown as
         a "What's new for you" section on `/notebook/#whats-new`
         (`desk/whats-new.js`; ten publishes, then "Show more"; "New" on
         publishes after the day last looked) and as one line in My Notes
         ("Two changes since your last visit touch your verses") linking
         there. "Last looked" is the newest feed date seen
         (`whatsNewSeen` in the notebook's meta), not the clock. The feed is
         fetched once per tab (`desk/release-feed.js`,
         `sessionStorage['lit-desk-release-feed']`, keyed by content
         version), and the change notice now shares it.
       - **N4, your own chains.** `src/lib/desk-chains.mjs` (pure): a note's
         body is escaped, then passed through `linkScriptureRefs`, so a
         typed reference links and previews exactly as a footnote's does
         (Hebrew Bible to Sefaria, apocrypha to eBible.org, neither counted
         as a chain). Every place the desk draws a note's body uses it
         (`desk/note-words.js`). Since a link can't sit inside a button, a
         note's own control is now its marker's button or link, stretched
         over the row, with the words' links lifted above it. The This verse
         tab gains "Notes that cite this verse": "Mentioned in your note on
         Romans 8:3–4." `boot.js` imports `ref-preview.js`, so previews work
         on /notebook/ and Read View too.
     - **Construction search and searching by parsing: built on the
       preview** (2026-10-15, branch `claude/desk-2a-construction`), as
       Greek search commands. The syntax and the window were settled by BVJ
       on a switchable mockup (decision log, 2026-10-14, "Greek search
       commands"). Read only, like the rest of 2a: nothing is stored but
       two small browser keys about the window.
       - **The data** (`npm run build:greek`, format 2 of
         `public/greek/search/`): each word in a lemma's shard carries its
         parsing (MorphGNT's part of speech and code, from a per-lemma
         table), so "genitives of πίστις" reads the shard it already
         fetches; and `search/parse/<group>.json`, every word by its
         parsing (verbs by tense and mood, words with case by part of
         speech and case, the rest by part of speech; 57 groups, 601 KB
         gzipped, named by `parseGroup`), answers a search with no word in
         it. `occ/` grew 16.7%.
       - **The query language** is `src/lib/greek-query.mjs` (pure,
         tested): words joined by "," or "and"; "/" or "or" for either
         word; "*" or "any" for any word; "=" or "exact" for one form;
         filters joined to a word with dots (πίστις.gen, *.aor.impv) or
         typed after it as words (pistis genitive); two filters of one kind
         joined by "/" or "or" for either (πίστις.gen/dat, "pistis genitive
         or dative": genitives or datives, 152 matches; BVJ, 2026-10-15),
         while "gen.dat" is an error that says to use the slash; and how close, once for
         the whole query: ~3 or "within 3" (the default), ~0 or "next to",
         ~v or "anywhere", & or "any order". One bare word is always a
         word ("any", "perfect" and "genitive" alone search as glosses),
         quotes always mean the word itself, and a command at the end waits
         for what follows. A match is one occurrence of the first word
         with a word of each later term within reach.
       - **What the reader sees.** On /search, a "Search commands" button
         beside the box while the Greek is searched, the placeholder "Try
         πίστις.gen or *.aor.impv", the search said back above the verses
         ("Genitives of πίστις, followed within 3 words by a genitive of
         Ἰησοῦς or Χριστός · 6 matches in 5 verses"), every matched word
         marked and its parsing named, examples where the results would be
         when there are none, and errors that suggest the word meant
         ("“genetive” isn’t a command. Did you mean genitive?"). The tray
         and the Greek tab draw the same; in a word's details in the Greek
         tab, its parsing line starts a search for that parsing.
       - **The commands window** (`src/scripts/greek-commands.js`, on
         `float-window.js`) is the one place for instructions and examples
         (BVJ, 2026-10-14: in place of buttons, hints and examples on the
         pages): a builder, the examples, and every command with its word,
         from `COMMANDS` and `EXAMPLES`. A click puts a command at the
         cursor without taking focus from the field. It stays open through
         clicks elsewhere and can be dragged; it closes on its × or Escape,
         on leaving the page and, opened from the Greek tab, when the
         Notebook is closed or minimized or the tab changes. It opens by
         itself once, the first time "Greek" is picked on /search.
       - **Checked in the browser**: the examples and typed queries on
         /search, in the tray (where `*` and `.gen` count as Greek, there
         being no type menu) and in the Greek tab; inserting at the cursor;
         the window's closing rules; the parsing starter; and, with the
         preview off, no button, no Greek type and nothing under `/greek/`
         fetched. Counts against the data: πίστις in the genitive followed
         by Ἰησοῦς or Χριστός in the genitive, 6 matches in 5 verses (Romans
         3:22, 3:26; Galatians 2:16 twice, 3:22; Philippians 3:9); 762
         aorist imperatives; 94 genitives of πίστις.
   - **2b, text checked before printing** (S2), on the same comparison.
     Small. N9, print with room to write, is in 2b too: a print option that
     sets the text in a narrower column beside a wide ruled margin. It stores
     nothing and is a variant of `print.css`. Extra small.
     **Built on the preview 2026-10-20**, after phase 3k (decision log,
     "Phase 2b"). S2's rules are `src/lib/desk-sheet-check.mjs` (pure,
     tested): the comparison is N3's `wordingChanged`, a quoted passage is
     judged on its own words only, and `freshCopy` is what Keep writes. The
     Sheet pane's notice is `wordingNotice` in `desk/sheets/sheet-lit.js`; the
     sheet page's is `drawCheck` in `desk/sheets/sheet-page.js`, with the checks
     from `copyChecks` in `desk/sheets/sheet-copy.js`, which also prints the "Text
     as of" line. The word diff both notices draw moved out of
     `change-notice.js` into `desk/diff-view.js`. N9 is
     `desk/print-room.js`, with its look beside M6's in `desk.css`. No key
     is added.
   - **2c, notes on a footnote** (M11, decided yes): a note attaches to a
     footnote by quoting its words, so it survives relabeling. It adds a
     kind of record to readers' notebooks, which can't be taken back once
     readers hold it, so it is weighed against what a trial with readers
     shows. Medium. N2, H2 with C23 and M4, which were 2c's other pieces,
     are **shelved for version 2** (BVJ, 2026-10-15).
     **Built on the preview 2026-10-20** (decision log, "Phase 2c"). It is
     a new target for a note rather than a new kind, named by kind 11's
     fields (`footnote`, `n`; STUDY-DESK-FORMAT.md, kind 2), so the rules
     are the pin's: `onFootnote` in `src/lib/desk-records.mjs`, `findPin`
     and `pinFields` in `desk-footnotes.mjs`, and `pinNotice` and
     `planKeep` in `desk-change.mjs`, which now take either. The page's
     pieces are `desk/footnote-notes.js` (the buttons and the lists under a
     footnote), with the margin placing such a note beside its footnote
     (`note-sources.js`). Still only on the preview, so the caution above
     stands until a trial with readers.
   - **N6, questions as their own kind** (BVJ, 2026-10-15): mark a note as a
     question, which the apps' `question` marker already carries. Its
     "For discussion" section, gathered by a sheet in passage order, needs
     sheets, so that part follows phase 3. Extra small.
     **Built on the preview 2026-10-20** (decision log, "Phase 2c"): the
     marker was already there; the gather is
     `src/lib/desk-sheet-discussion.mjs` (pure, tested) and the Sheet
     pane's "+ For discussion". It adds ordinary `text` and `question`
     parts, so the sheet format is unchanged.
3. **Sheets.** None of it waits on the apps: a sheet's inner shape is the
   website's own, and under plan A sheets go in the iCloud zone the app never
   opens. **Phase 3 comes after 2a** (BVJ, 2026-10-14), ahead of 2b;
   sheets for Lent were the case for moving it up (review finding 12; Ash
   Wednesday is February 10, 2027). The sheet page (S1) with
   key terms (S3), leader and participant copies (S4), blanks with the
   footnote picker (S10, C15), both paper sizes (C27), the license card with
   its link and the commercial check (S7), and the Word copy (S9); then
   printed codes (S5), present mode with the presenter view and room code (S6,
   M2, M3), sheets from searches and templates (M5, M9), annotated printing
   (M6) and shared links (S8). Large.
   **D4, pop the notebook out**, is the last and smallest piece (BVJ,
   2026-10-15). D9 says the panes cover most of it, so it is decided once
   /desk exists. **Deferred to version 2** (BVJ, 2026-10-21). **Build S1's editor so it can sit
   inside another page** (proposed 2026-10-15), so D9, the desk as a page
   of its own, doesn't mean building sheets twice. **Phase 3 is now sheets
   and the desk together** (BVJ, 2026-10-15; D9, answers 9 to 11): sheets
   are edited only in /desk's sheet pane, a sheet's own address serves
   shared links, present mode and printing, and 2b and 2c follow phase 3.
   Its scope isn't cut to make a date.
   **Phase 3's parts** (proposed 2026-10-18, for BVJ to confirm; one at a
   time, each a PR or two, and the lettering is a working label like 1a to
   1h):
   - **3a. Mockups and open decisions.** **Done 2026-10-18**: mocked as a
     private claude.ai page ("Study Desk Mockups", five questions, built
     by Sonnet from a spec, checked by Haiku) and answered by BVJ the same
     day (D9, "Phase 3a's answers"). No code.
   - **3b. The sheet format and store.** Specify the sheet's inner shape
     in STUDY-DESK-FORMAT.md (kind 9: modules, per-passage blanks and
     printed footnotes, leader-only notes, the commercial flag), then the
     record kind, store writes, trash, merge and undo, with tests and
     vectors. No UI. First among the code, because a stored kind can't be
     taken back. **Since 3a**, the reader's own text is formatted
     (sanitized HTML with the full rich-text set, so the blank-canvas
     template can hold a whole document), and the module list is the
     format's to define, since templates are arrangements of modules.
     **Format approved 2026-10-18** (STUDY-DESK-FORMAT.md, "Sheets (kind
     9)"). **The store built the same day**: `src/lib/desk-sheet-format.mjs`
     (the checks and the sanitizer, built from the allowlist and
     idempotent) and `src/lib/desk-sheets.mjs` (making a sheet and its
     modules, adding, moving, removing and changing them); saving,
     trash, merge and undo are the notebook's own, unchanged, with three
     sheet cases in `test/fixtures/merge-vectors.json`.
   - **3c. The /desk shell and layout.** The route and gate, a pane
     registry, one to four panes in the arrangements 3a settled (every one
     mocked but four rows), chosen from a Layout menu or by dragging a
     pane to an edge of another, with adjustable sizes; several panes of a
     kind, the active LIT pane and the Stay here pin (D9, "Phase 3a's
     answers", 6); the remembered
     layout with "my default" and a reset (a `localStorage` key, named in
     /privacy). Proves itself by mounting one existing pane.
     **Built on the preview 2026-10-19** (decision log, "Phase 3c"):
     `/desk/`, with the rules in `src/lib/desk-layout.mjs` (pure, 87
     tests), the page in `src/scripts/desk/desk-page.js` and the panes in
     `desk/desk-panes.js`. My Notes is the pane it mounts, from the
     Notebook's own `tab-mine.js`; the other kinds say they're still to
     come. The key is `lit-desk-layout`.
   - **3d. The existing panes on /desk.** My Notes, This verse, Greek and
     the notebook's lists, ported from their modules; the Greek pane kept
     in step with the LIT pane as either scrolls (the 1g answer); This
     verse gains a "This chapter" section at its foot holding Go deeper,
     taken from the same fetched page as the text.
     **Built on the preview 2026-10-19** (decision log, "Phase 3d"): the
     panes mount `tab-verse.js`, `tab-greek.js` and the notebook page's
     list (now `desk/kept-list.js`, a new kind, "What I've kept"); both
     tabs read the chapter's fetched Study View page
     (`desk/chapter-page.js`). The passage rules are
     `src/lib/desk-passage.mjs`, the picker `desk/passage-bar.js`. The
     Greek reports the verse at its top as the reader scrolls it and can be
     moved to a verse, which is all 3e needs to keep it in step with the
     LIT pane.
   - **3e. The LIT pane and the footnotes pane (X11).** Study View's text
     fetched a chapter at a time, so anchors stay character-identical
     (`test/desk-anchor-dom.test.js` sweeps it); scrolling through the
     whole corpus with no setting (3a); popovers that know their chapter;
     `keepReadingPlace` when a chapter loads above; drafts as a stub.
     The riskiest part.
     **Built on the preview 2026-10-19** (decision log, "Phase 3e"): the
     pane is `desk/lit-pane.js`, with the corpus in
     `src/lib/desk-corpus.mjs` and the chapter text's ids made its own in
     `src/lib/desk-lit-text.mjs` (swept with Study View and Read View);
     Footnotes is `desk/footnotes-view.js`. Each LIT pane keeps its reader's
     place in the layout, and the active one's is the passage the
     following panes show.
   - **3f. The sheet editor (S1).** First, **the verse menu and the
     selection panel in the LIT pane** (BVJ, 2026-10-19), Study View's own
     from `chapter-tools.js`, with their copy actions and the Notebook's "My
     Notebook" row, since 3e left the pane's verse numbers plain text. Then
     the editor: add passages from the verse menu, a
     selection or the notebook; drag into order; your own text between,
     with formatting; autosave; passages from live text. Built to run
     inside another page, and shown as /desk's sheet pane.
     **Built on the preview 2026-10-19** (decision log, "Phase 3f"): the
     verse tools take the pane as one more view (`attachVerseTools` in
     `chapter-tools.js`); the editor is `desk/sheets/sheet-pane.js`, its formatted
     text `desk/sheets/sheet-text.js`, and the passage rules
     `src/lib/desk-sheet-passages.mjs`. Which sheet a Sheet pane shows is
     kept in the layout (`sheet`, in `lit-desk-layout`).
   - **3g. The reader's marks on /desk** (BVJ, 2026-10-19). Highlights,
     notes and bookmarks in the LIT pane, as on Study View, with the
     change notice when the words under a mark have moved; and **pinning
     footnotes** there, from the popover, This verse and the Footnotes
     pane. Where a note sits beside a pane's text (the margin is the
     page's, not a pane's) is mocked first.
     **Built on the preview 2026-10-19** (decision log, "Phase 3g"):
     highlights and the verse numbers' names in the LIT pane, and pins in all
     three places. Notes stay out of the pane's text (BVJ): My Notes follows
     the LIT pane by scrolling its list (`tab-mine.js`'s `follow`).
   - **3h. What a sheet knows about the LIT.** The key terms box (S3),
     blanks (S10) with the footnote picker and spoiler flags (C15), and
     the license card with the commercial check (S7).
     **Built on the preview 2026-10-19** (decision log, "Phase 3h"): the
     rules are `src/lib/desk-sheet-lit.mjs` (pure, tested), and the cards
     `desk/sheets/sheet-lit.js`, which the Sheet pane mounts for each passage, the
     key terms box and the license card. Nothing new is stored beyond what
     the format already had (`blanks`, `footnotes`, `omit`, `commercial`).
   - **3i. Paper and copies.** The sheet's own address, `/sheets/` (3a); leader and
     participant copies (S4); Letter and A4 with Greek and Hebrew fonts
     (C27); printed codes (S5), which moves `qrcode-generator` from a
     build-only dependency to something the page loads (C21) and checks
     the app link files; the Word copy (S9); annotated printing (M6),
     which needs no sheet and can move earlier or later.
     **Built on the preview 2026-10-20** (decision log, "Phase 3i"):
     `/sheets/` is `src/pages/sheets.astro` and `desk/sheets/sheet-page.js`; the
     copies are drawn by `desk/sheets/sheet-copy.js` from the rules in
     `src/lib/desk-sheet-copy.mjs`, the codes by `src/lib/qr-svg.mjs`
     (shared with the app announcement's code), and the Word copy by
     `desk/sheets/sheet-word.js`. The paper is kept in `lit-sheet-paper`, named in
     /privacy. M6 is `desk/print-notes.js` with its rules in
     `src/lib/desk-print-notes.mjs`.
   - **3j. Present mode.** S6 with the reveal, M3's code on its first
     screen, then M2's presenter view on two screens.
     **Built on the preview 2026-10-20** (decision log, "Phase 3j"): the
     rules are `src/lib/desk-present.mjs` (pure, tested), the screens and
     the presenter view `desk/sheets/sheet-present.js`, drawn from the copies' own
     reading of each chapter (`presentPassage` in `desk/sheets/sheet-copy.js`).
     Nothing is stored and no key is added.
   - **3k. Getting started and sharing.** Sheets from a search or topic
     (M5), templates including the contemplative one (M9) and the blank
     canvas with full rich-text formatting (3a), and sharing by
     file and by `#` link (S8: the address cleared before the analytics
     beacon runs, confirmed in the network log; a phone or tablet is told
     to open it on a computer).
     **Built on the preview 2026-10-20** (decision log, "Phase 3k"): the
     templates are `src/lib/desk-sheet-templates.mjs`; a search's or
     topic's passages `src/lib/desk-sheet-gather.mjs` with
     `desk/sheets/search-sheet.js`, reached from /search only through the
     `lit:search-results` event and `loadDeskSheets()`; sharing
     `src/lib/desk-sheet-share.mjs` (format in STUDY-DESK-FORMAT.md,
     "Sharing a sheet"), with the shared view and the Share dialog in
     `desk/sheets/sheet-page.js` and the phone's message in
     `src/scripts/sheet-share-gate.js`. No key is added.
   - **3l. Pop the notebook out (D4).** Last, decided once /desk exists.
     **Deferred to version 2** (BVJ, 2026-10-21; the version 2 list below).
     Phase 3 is done without it.
   - **3m. A search pane** (BVJ, 2026-10-21). /desk's own header has no
     search box (decision log, "/desk's own header"), so search becomes a
     pane kind like the rest: the site's search (verses, topics, the
     glossary, articles and intros, the Greek behind its gate, and the
     notebook through `loadDeskSearch()`) in a pane, with results that
     move the active LIT pane instead of leaving the page, a Greek result
     opening its word in a Greek pane, and the usual hover previews. Its UI
     is a third module beside `searchbar.js` and `search.js`, reading
     `search-core.js` and never copying its parsing or bucketing.
     Mocked 2026-11-01 (“Desk Search Pane”, a private claude.ai page,
     https://claude.ai/artifact/H26w7ZmhGL7yJ8zENuFnLo) and answered by BVJ
     the same day (decision log, 2026-11-01). **Built on the preview
     2026-11-01**: the pane is `desk/search-pane.js`, its pure rules
     `src/lib/desk-search-pane.mjs` and the layout's `openKind`,
     `openLitBeside` and `showSheet`'s `keep` in `src/lib/desk-layout.mjs`.
     Nothing about a search is stored, and no key is added.

   Suggested order: 3a, 3b, 3c, then 3f and 3d (both need only 3b and
   3c), then 3e, 3g, 3h, 3i, 3j, 3k, and 3l. (3g was added on 2026-10-19,
   after 3e was built, so earlier entries' 3g to 3k are now 3h to 3l.) The
   path to printable leader and participant sheets for Lent is 3b to 3i,
   with 3g; present mode and sharing can
   follow. **Not in phase 3**: S2 and N9 (2b), M11 and N6's "For
   discussion" section (after phase 3), S11, and short share links (M14,
   phase 4).
4. **Sync, with the apps: plan C** (the plan as of 2026-11-23, written
   after the call with BDR and BVJ's answers of the same day; "Decisions",
   2026-11-23). A signed-in reader's notebook is kept by a small LIT
   service on Cloudflare, sealed so that only the reader's own devices can
   open it, and the website and both apps sync through it. **It is aimed
   at February 10, 2027**, with the apps and with the desk's opening.
   About 20 to 29 sessions. Large.

   **What a reader gets** (the spec, `STUDY-DESK-ENCRYPTION.md`, says how;
   its draft 2, written 2026-11-23, is step 4a):
   - **Signing in is never required.** A reader who doesn't sign in keeps
     the notebook in the browser, with export and import, as today.
   - **Sign in with Apple, with Google, or with a passkey.** No passwords
     and no codes by email. Setup suggests a second way in to a reader who
     has only a passkey.
   - **The reader chooses where the key lives**, at setup and later: it
     **follows their Apple or Google account** (a passkey carries it, so a
     new device on that account opens the notebook with no approval step),
     or it **stays only on each device** (a new device is approved from
     one that has the key, or takes the recovery code). "Follows my
     account" is shown first and recommended.
   - **A recovery code** is made at every setup (BVJ, 2026-11-24; until
     then it was offered to a reader whose passkey carries the key and
     required where none can). It is shown once, with the sentence
     BVJ approved, and the reader types two of its six groups back.
   - **A list of devices**, with removing one, which gives the notebook a
     new key. Under "follows my account" a removed device that still holds
     the synced passkey is not locked out, and the page says so.
   - **Deleting the account** from any device. From a device that can't
     open the notebook it waits seven days, and any device that can open
     it may cancel.
   - **Each device makes a signing key now** and nothing checks it yet, so
     signatures can be enforced in a later version without readers
     enrolling their devices again.

   **Who builds what** (BVJ, 2026-11-23):
   - **BVJ's side, in this repo**: the spec from draft 2 on, its reference
     and test vectors, the service (`workers/`), the website's connector
     and pages, the full content security policy, and the privacy page and
     terms.
   - **BDR's side**: both apps' sync clients, sign-in, and encryption,
     built against the vectors (iOS IOS-106 and IOS-108, Android NB13 and
     NB15); the store forms; reviewing the spec, the service's pull
     requests, and the app parts of the privacy page.
   - **The accounts**: BVJ owns the Cloudflare account, and BDR the Apple
     developer account and the Google Cloud project (the last by BVJ's
     assignment, 2026-11-23, to change if BDR would rather not). When
     the service breaks, BVJ answers first and BDR second (BVJ,
     2026-11-23; BDR's part is for BDR to accept).

   **The dates**, from the call:
   - **About December 15**, the gate for sync on February 10: the plan
     chosen (done), the spec written, and a preview service running. Steps
     4a to 4c.
   - **2026-12-22**: the format freezes, and the spec with it. Step 4d.
     December 24, tentatively, until BVJ moved it on 2026-12-18 at BDR's
     request, since it fell in BVJ's week away.
   - **January**: both apps build sync against the preview service and the
     vectors, and the website builds steps 4e to 4k.
   - **About February 4**: the apps submit. The privacy page and terms are
     live before either app ships sync, and the full policy is enforced
     before sign-in is.
   - **Before February 10**: a private beta on both apps and the website
     (step 4l; the website's at an address of its own, BVJ, 2026-12-18).
   - **February 10**: one announcement, and the desk opens.

   **The steps**, each sized in sessions as "Sizing the website's side"
   defines one:
   - **4a. The spec's draft 2** (1–2). Passkeys carry the key, with the
     recovery code as the fallback; the reader's choice of where the key
     lives; the optional recovery code; the signing key reserved in each
     device's card; what removing a device means under each choice; and
     **the service's interface**, which draft 1 left to "the service's own
     spec": every request, and what the service checks before it accepts
     one. Before writing: check against Apple's, Google's, and the
     browsers' own documentation where a passkey can carry a key (a first
     look on 2026-11-23 found it on iOS 18 and later, on Android with
     Google Password Manager, and on Windows since February 2026, with
     Firefox, third-party password managers, and signing in by scanning a
     code from another device unverified or uneven). BDR's Claude reviews
     the draft.
     **Written 2026-11-23** (docs only; `STUDY-DESK-ENCRYPTION.md` is now
     draft 2, and it replaces draft 1 whole). What to know from it:
     - **The documentation check corrected the first look.** Apple's own
       pages confirm it (iOS 18, iPadOS 18, and macOS 15, in apps and in
       Safari 18, and for password managers' extensions). **Google's pages
       don't say that Google Password Manager returns the secret**, on
       Android or in Chrome; the one mention found is a 2024 line in the
       Jetpack library's release notes. **Microsoft's pages don't say
       Windows Hello does**; the February 2026 claim rests on a third
       party's bug report. Firefox has it on computers from 139 and on
       Android from 149. Signing in by scanning a code works on Android
       and has been unreliable on Apple's side. The spec's section "Where
       a passkey can carry a key" has each source and link.
     - **So no client assumes.** It asks the passkey each time and treats
       it as holding the key only on what comes back; where nothing does,
       the recovery code is required and a new device joins by approval.
     - **The service's interface is a section of the spec**, not a file
       beside it: what the service checks is half of each step, and the
       two freeze together.
     - **Choices Claude made in writing it** (the spec's "Still open," 7
       to 16, has each; **BVJ said yes to every one on 2026-11-23**,
       "Decisions," 2026-11-23, and each still waits on BDR): a **key
       proof**, so the
       service lets a session read or change the notebook only after it
       shows it holds the key (draft 1 would have taken a change of key
       from any signed-in session, a stolen one included); **only a synced
       passkey holds the key**, so a Windows Hello or security-key passkey
       signs in and no more; the passkey's secret is asked for with a
       **fixed input**, so signing in and opening take one prompt; the
       choice of where the key lives is **whether a passkey holds it**,
       not a setting the service stores; **a notebook always has a way
       back** (a passkey or a code), which the service enforces; the
       screen that removes a device under "follows my account" offers
       **"Replace my passkey"** and **"Switch to this device only"**;
       adding or removing a way to sign in needs a device that has the
       key; and the service leaves the format's clock cap to the devices.
       It also proposed two pieces of wording, which BVJ took, one with
       a change.
     - **Not yet tried on any real device.** The first thing to try,
       before the freeze: one passkey must give the same secret on the
       website and in each app. Asked of BDR's side in
       `STUDY-DESK-FOR-THE-APPS.md`.
   - **4b. The reference and the vectors** (2). The reference is the code
     the website ships, so it is `src/lib/desk-crypto.mjs`, pure and on
     WebCrypto, not under `scripts/lib/` as draft 1 has it;
     `npm run build:notebook-crypto-vectors` writes
     `test/fixtures/notebook-crypto-vectors.json`, committed and built on
     demand like the anchor vectors; `test/desk-crypto.test.js` checks one
     against the other in `npm test`. The hand-written HPKE is checked
     against the published RFC 9180 vectors before LIT's own. Both apps
     run the file.
     **Built 2026-11-23**, every group of the spec's table, none left
     out. Nothing imports `desk-crypto.mjs` yet but the builder and the
     test; the website's connector (4g) is its first user. What to know
     from it:
     - **The vectors are not only the reference agreeing with itself.**
       Before LIT's own, the reference passes published cases, committed
       with their sources in `test/fixtures/published-crypto-vectors.json`:
       RFC 5869 (HKDF), RFC 4231 (HMAC), Project Wycheproof (AES-256-GCM),
       and HPKE. **RFC 9180's printed appendix has no case for the
       notebook's suite** (its P-256 case uses AES-128-GCM); the CFRG's
       full vector file does, and the reference passes that case and the
       RFC's printed one through the same code. The builder and the test
       also check LIT's own values against `node:crypto`.
     - **The spec changed where code needed more than it said**, in the
       same pull request: its "Changed in step 4b" lists 21 places, and no
       decision of draft 2 moved. Nine of them were choices, each the
       smallest reading, and are in its "Still open," 22 to 30, **for BVJ
       and BDR to confirm**. The one a reader could meet: a typed code is
       read to the letter, so a pasted code that brings a line break or an
       en dash with it is refused (22 to 30 has the alternative). **BVJ,
       2026-11-23: "Keep the recovery code pasting strict,"** so 23 stood
       as built, until **BVJ loosened it later the same day** ("Let's go
       ahead and loosen it"): white space, invisible characters, and
       dashes are removed by one list every client shares, and the
       vectors are version 2. **BVJ then said yes to the other eight** (22, and 24 to
       30) after a walk through each, so all nine wait on BDR alone.
     - **One question it turned up** (the spec's "Still open," 31): the
       format lets a trash record carry times that merely parse, and the
       service's check on a row asks for the format's form. For 4c or 4d.
       BVJ had it put to the apps (2026-11-23): has either ever written
       such a time? If neither has, the format asks the `Z` form of trash
       records too; if one has, the service relaxes its check.
     - **What the vectors can't reach**: a real passkey's secret, where
       each client keeps its keys, the service's own checks, and each
       client's randomness.
     - **After a deliberate change to the rule**: change the spec and the
       reference together, run `npm run build:notebook-crypto-vectors`,
       bump `CRYPTO_VECTORS_VERSION`, and tell the apps.
   - **4c. The service, on a preview address** (2–3).
     `workers/notebook-service/`, with its own package, tests, and CI job,
     as the contact-form Worker has. A Worker with D1: sealed records
     pushed and pulled by revision, the device list and cards, sealed
     keyrings, the passkey and recovery holders, and approvals. It has a
     way in for the apps' sessions to build against that exists on the
     preview only. This is the "preview service running" of the gate.
     The step also gives BDR a way to roll the service back (a member
     role on the Cloudflare account, or deploys that run from a merged
     pull request) and writes the steps into `DISASTER-RECOVERY.md`,
     since BDR answers second when the service breaks (BVJ, 2026-11-23).
     **Built and deployed as a preview on 2026-11-23**, at
     `https://notebook-preview.litbible.net`. What exists:
     - **The Worker and its schema**, every request of the spec's “The
       service's interface” but sign-in (4e) and the seven-day requests
       (4f), with a test for each check in the interface's tables, the
       vectors' walkthrough run end to end through it with the website's
       reference as the client, and races forced at an exact point. It
       has its own CI job and Dependabot stream.
     - **The spec's interface section holds the final shapes**: every
       request and answer, every size, and the word of every refusal.
       What moved is the spec's “Changed in step 4c”; the nine places
       that were a choice are its “Still open,” 32 to 40, for BDR to
       confirm and BVJ to check. Item 31 (a trash record's times) is
       built as the spec states it and is still open.
     - **The preview's way in** (`POST /preview/session`), off unless
       the environment's own configuration turns it on, names itself
       the preview, and holds a secret. Production is given none of the
       three.
     - **A deploy workflow, ready and off**, for the second way to roll
       back, and the preview's entry in `DISASTER-RECOVERY.md`.
     - **The preview itself** (BVJ, 2026-11-23: "Yes, deploy it"). The
       step's session created the D1 database, applied the schema, and
       deployed to the address above; BVJ typed the preview's secret at
       Wrangler's own prompt, so its value is in BVJ's password manager
       and nowhere else. The vectors' walkthrough, run against the
       deployed service over HTTPS, passed 8 of 8 steps. **The gate's
       “preview service running” is met.**
     - **How BDR rolls back is chosen** (BVJ, 2026-11-23: "Let's go
       with the GitHub workflow"): the deploy workflow, and not a member
       role on the Cloudflare account. **It has been on since 2026-11-23**:
       BVJ made its Cloudflare token and its GitHub environment, and a
       deploy, a rollback, and a second deploy were each run from it
       and passed (`workers/notebook-service/README.md`, “Who can
       deploy and roll back”). A merge to `main` that touches the
       service now deploys the preview.
     **Nothing of step 4c is left for BVJ.** BVJ gave BDR the preview's
     secret the same day.
   - **4d. The freeze work** (1–2). In `STUDY-DESK-FORMAT.md` and the
     website's code together: kind 3 (`hidden`) leaves; the `ribbon`
     marker leaves kind 2, and `ribbon` and the older `bookmark` read as
     `note`; the envelope's fields (`v`, `kid`, `nonce`) go into "How each
     store holds the records"; and the three points BDR changed (the verse
     limit, collections after a highlight merge, printed sheet hints),
     once his Claude has written them into `STUDY-DESK-FOR-THE-APPS.md`.
     The merge vectors take a new version, with a case BVJ's yes to the
     clock cap came with (2026-11-23): two devices whose clocks differ
     still agree on which edit wins. The format's sentence "A sync
     service's cap is its own clock" changes with it, if BDR agrees,
     since under encryption each device caps a future time and the
     service can't. Bookmark labels need no change:
     the format already has labels (kind 8) and `labels` on a bookmark.
     **Built on 2026-11-24, as far as it goes without BDR.** The format is
     not declared frozen by this step. What exists:
     - **Kind 3 is out of the format and the website's code.** The format
       keeps the number, struck through (as `legend` keeps 6), and says
       what a client does with a `hidden` record it still meets: it is a
       kind the client doesn't know, so it is kept and carried as it
       arrived, never edited, and nothing is hidden because of it
       (principle 6). That sentence is Claude's, **for BDR to confirm**.
       On the website `hidden` left `KINDS`, so one can't be made or
       edited; it is a plain "Item" row on the notebook page, never a
       search result, whole in a backup, and absent from the Markdown
       file. That was the code half of Phase 6's item on the hidden
       passage, which now reads "Delete the hidden passage's branches":
       the two branches are still on origin.
     - **The `ribbon` marker is out of kind 2**, which has six names.
       `ribbon` and the older `bookmark` read as `note`, and `star` still
       as `emphasis` (`RENAMED_MARKERS`); nothing stored is rewritten, and
       a note is written with the name it reads as when the reader next
       changes it. The note editor offers six markers. The website tells
       the reader nothing about a marker that changed (Claude's choice
       not to build a notice: the preview's one reader is BVJ, who made
       the call). **The apps
       haven't listed the names they ever wrote** (ask 4 in
       `STUDY-DESK-FOR-THE-APPS.md`), so the rule covers the three names
       known, and any other is still refused.
     - **The service row's fields are in the format**: a table under "How
       each store holds the records" (`v`, `id`, `rev`, `modified`,
       `deletedAt` on a trash record only, `kid`, `nonce`, `ct`), agreeing
       with the spec's "A record on the service" and `sealRecord` in
       `src/lib/desk-crypto.mjs`, and pointing to the spec for the rest.
     - **The format's clock sentence is changed**, for BDR to confirm:
       under sync the receiving side is the device, and the service caps
       nothing.
     - **The merge vectors are version 9**, 91 cases, ten of them new:
       five for two devices whose clocks differ, four for the marker
       names, one for a `hidden` record. **The file has no builder.** It
       is written by hand, so it was edited by hand in its own layout, and
       `test/desk-merge.test.js` runs every case; nothing regenerates it.
     - **What the test BVJ's yes came with found. For BVJ to read**, since
       the yes was to devices that "still agree on which edit wins":
       1. **Clocks within five minutes of each other agree at once.** Both
          keep the edit with the later stamp, which can be the edit made
          first: noon on a phone three minutes fast is stamped 12:03 and
          wins over 12:02 on a clock that is right.
       2. **Clocks further apart agree later, and the fast clock wins.**
          Until the slower clock is within five minutes of the stamp, the
          slower device keeps its own edit and the faster one its own.
          After that both hold the faster clock's edit, even over an edit
          made on the slower device in between, which is lost. **BVJ had
          this put to BDR** (2026-11-24; ask 11 in
          `STUDY-DESK-FOR-THE-APPS.md`): is that what the apps want?
       3. **An exact tie is no longer rare, and needs the service to settle
          it.** An edit stamps 1 ms past the version it replaces, so two
          devices that are both behind a third's stamp, and each edit that
          version, stamp the same time. With nothing to break the tie each
          keeps its own for good: three devices with differing clocks do
          not all end alike in the test without a tiebreak they share (the
          first random history already differs), and do with one (thousands
          of random histories, with clocks minutes apart and hours apart).
          The format already names the store's revision as
          the tiebreaker; it never said how. **Claude proposes that the row
          the service holds wins an exact tie**, written into the format's
          "Clocks" as a proposal. **Decided: BDR chose it on 2026-11-29,
          and BVJ on 2026-11-30** (under “Decisions”). **The vectors
          carry it from version 17** (2026-12-18): a case names the side
          that holds the service's rows (`service: "incoming"`), with no
          revision number, and thirteen cases show the tie on two
          devices, on three whose clocks differ, inside one trash record
          (the spec's 81), in the times that merge by group (a
          bookmark's, a collection's, a sheet's, as the format already
          said of each), and where the rule stops: an edit and a
          deletion at one instant, and two trash records for one
          deletion, settle as they did. That last was the website's
          reading of the decision; **BVJ said yes on 2026-12-18** (under
          “Decisions”), and BDR's yes of the same day is in pull request
          #916 (the format's “Clocks,” “Two devices whose clocks differ”;
          ask 44 in `STUDY-DESK-FOR-THE-APPS.md`).
     - **For step 4g, the connector** (Claude's notes; the first comes
       from the tests, the rest are worked out and untested, since the
       tests model devices trading copies and not a service):
       pass the service's row as the winner of an exact tie (`tiebreak`);
       keep the cursor behind a row that was dropped as ahead, or written
       clamped, and judge it again later; while the service's row for a
       record is ahead of the device's clock, don't push the device's copy
       of it, and never push a copy that was only clamped; after a pull,
       push a device's copy that outranks the service's row; and the
       service's `time` in every answer is there to tell a reader whose
       clock is far off.
     - **Left alone, because the apps hadn't answered** (`main`'s
       `STUDY-DESK-FOR-THE-APPS.md`, read on 2026-11-24): the three points
       BDR changed (ask 1), every marker name (ask 4), and a trash
       record's times (ask 8, the spec's "Still open," 31, which stays
       open; the service is unchanged).
     - **Answered since, and written in for the freeze** (2026-12-18):
       all three (BDR's and the apps' answers of 2026-11-24 and
       2026-11-29), with every point this step left for BDR to confirm
       (BDR, 2026-12-14, for four of them, and 2026-12-18 for the service
       row's fields). The spec's 31 is closed, and the service is
       still unchanged. **The format was declared frozen on 2026-12-22**
       (under “Decisions”).
   - **4e. Sign-in on the service** (3). Sign in with Apple and with
     Google, passkeys with `litbible.net` as the relying party, sessions,
     and several ways in to one account. The link files change with it
     (`webcredentials` in `apple-app-site-association`, `get_login_creds`
     in `assetlinks.json`). It needs credentials from the Apple developer
     account and the Google Cloud project, so it waits on BDR for those.
     **Built on 2026-11-24, as far as it goes without those credentials.**
     What exists:
     - **A passkey signs in**, with `litbible.net` as the relying party:
       an account is made with one, signed in to with one, and given
       another, each ceremony checked by the service against a challenge
       it made. It is on in the preview's configuration, so it is live
       there once this step's pull request merges. The service's own
       suite makes and uses a passkey end to end with a software
       authenticator, and holds the checking code to the examples the
       WebAuthn standard publishes. The PRF's output never reaches the
       service: a response that still carries it is refused.
     - **Sign in with Apple and with Google are built and off.** No
       client id, bundle id, or team id is written anywhere, and none was
       guessed. Each turns on when its ids are configured. **Neither has
       met its provider**: the token check ran against keys made inside
       the tests, and the two calls to Apple against a stand-in.
     - **Several ways in to one account**: adding a passkey, Apple, or
       Google, and removing one, under the spec's rule that an account
       with a notebook needs a session that has proved the key. The last
       way in stays, and so does a passkey that holds the key.
     - **Sessions** begin with 30 days, as before. An open one is now
       kept alive by use for up to a year, and one that is signed in and
       no more never is. That was a choice of this step's, and BVJ
       said yes to it on 2026-11-24 (the spec's “Still open,” 52).
       `DELETE /session` is new.
     - **The preview's way in is unchanged** and stays beside real
       sign-in, so the apps' sessions keep working as they are.
     - **The link files have their passkey sections**, with only the
       app each already named, and a test holds both files' shape.
     - **The spec's interface holds the final shapes** (“Signing in,”
       “Ways to sign in”). What moved is its “Changed in step 4e”; the
       eighteen places that were a choice are its “Still open,” 41 to 58,
       for BDR to confirm and BVJ to check. **BVJ said yes to thirteen
       on 2026-11-24**: 42, 43, 44, 46, 47, 49, 50 (every passkey is
       named “LIT Bible notebook”), 52 (how long a session lasts), 54,
       55 (accounts are not joined in version 1), 56, 57, and 58. **BVJ
       left four to BDR to answer**: 41, 45, 48, and 53. **One is not
       decided**: 51 (a passkey whose count doesn't go forward is
       refused), where BVJ leans toward letting it through (“I think
       no”) and asks what BDR thinks. The service refuses until it is
       decided.
     **What waits on BDR**: Apple's client ids, team id, key id, and
     key, and Google's client ids (`STUDY-DESK-FOR-THE-APPS.md`,
     “Waiting to hear from the apps”); then a first sign-in with each
     against the preview, which is the test this step could not run.
     **What waits on real devices**: every passkey behavior under the
     spec's “Still open,” 18 to 21, and that an iOS app's passkey
     answers from the website's origin.
   - **4f. The service's account work** (1–2). Deleting an account, with
     Apple's token revoked; the seven-day wait and its cancel; "Start a
     new notebook"; limits on requests and bot protection at sign-up; the
     web page for deletion requests that Google Play asks for; a one-page
     runbook; `DISASTER-RECOVERY.md`; and the production deploy.
     **Built 2026-11-24, with production prepared and not deployed.**
     What exists: `DELETE /account`, `POST /notebook/replace`, and
     `DELETE /waiting`, with Apple's tokens revoked before an account
     goes; an hourly run that carries out what has waited seven days and
     sweeps what ran out; limits by address (60 a minute to begin a
     sign-in, 1,200 for the rest); the page at `/delete-account/`, out of
     search until accounts open; `RUNBOOK.md` in the service's directory;
     production's entry in `DISASTER-RECOVERY.md`; and production's
     configuration and workflow jobs, off. The spec's “Waiting seven
     days” is final, with what moved under “Changed in step 4f.”
     **BVJ on the fifteen choices this step made** (the spec's “Still
     open,” 59 to 73; 2026-11-24): yes to 59, 60, 63, 64, 66, 69
     (production's address, `notebook.litbible.net`), and 71; yes to
     Turnstile on the website's sign-in page (68), which step 4h
     builds; “ask BDR” on 61, 65, 67, 70, 73, and the rest of 68; no
     answer yet on 62 (**yes on 2026-11-30**, under “Decisions”).
     **Still BVJ's**: whether and when production is deployed (the service's README, “Production”). **What was not
     built**: bot protection at sign-up, which needs the sign-in page of
     4h (“Still open,” 68); and handling Apple's server-to-server
     notifications (73). **What waited on the preview as it merged**:
     the hourly run started by Cloudflare's own clock, the real limiter,
     and a large notebook's deletion on the real database.
     **Merged and deployed to the preview on 2026-11-24** (pull request
     696), and checked afterward by Claude the same day. **Seen**: the
     deploy's walkthrough deleted an account on the real database; the
     real limiter refused the 62nd of 65 sign-in starts; and Cloudflare's
     and Google Play's pages, which the step could not reach, were read.
     What the step wrote from memory of Cloudflare's holds. **Still
     waiting on the preview**: the hourly run started by Cloudflare's own
     clock, and a large notebook's deletion. **Found by the check, none
     of it decided** (the spec's “Still open,” 68 and 70):
     - **The sign-in limit is 30 sign-ins a minute from one address**,
       which a room of people signing in together passes, and Cloudflare
       advises against counting by address. Claude recommends 300 once
       production is on Workers Paid. BVJ left the numbers to BDR.
     - **Production needs Workers Paid for a reason the step didn't
       name**: on Free a database refuses every query for the rest of
       the day once 100,000 rows are written, which one address
       beginning sign-ins at the limit would reach within about seven
       hours.
     - **Google Play requires that a reader can ask for deletion on the
       web page itself**, without the app. `/delete-account/` describes
       the steps and takes no request, which is true while no account
       exists. So step 4h's sign-in and “Delete account” on that page
       must be live before an Android build that makes accounts goes to
       review.
   - **4g. The website's connector** (3–4). The sync loop on 1a's merge
     engine: sealing and opening rows, edits queued while offline,
     connection status and "Reconnect," the first sign-in merging the
     browser's notebook into the account with one source of truth at a
     time (C5), taking a new key when the service refuses a push, and
     resealing after a key change.
     **Built 2026-11-24, and switched on for nobody.** A browser syncs
     only once it is linked to an account, and nothing links one until
     step 4h's pages exist. Nothing under `workers/notebook-service/`
     changed, so the merge redeploys nothing. **Every choice below was
     Claude's** unless it names BVJ, the format, or the spec; the ones
     that change what the apps build are the spec's "Still open," 74 to
     84, for BDR to confirm.
     **BVJ on this step's choices** (walked through on 2026-11-24): yes
     to the status sentences as written, to how a stop is announced, to
     when a pass runs, and to one notebook at a time; yes to 74 to 80
     and 82 of the spec's "Still open"; and "Ask BDR" on 81 (two copies
     of one trash record), 83 (a removed device hearing it in two
     steps), and 84 (a wrong clock said, not enforced). On where the
     status line sits: "good so far. I think the place on /desk should
     be tied to the page menu." What exists:
     - **The rules and the loop** (`src/lib/desk-sync.mjs`,
       `desk-sync-engine.mjs`; pure, with storage, the network, and the
       clock handed in). One pass opens the session (the keyring fetched
       and checked, the key proved), pulls rows by revision and merges
       them with the format's own engine against this device's clock,
       pushes what this device owes inside the service's 500 rows and
       4 MiB a request, and reseals after a change of key. It handles
       every answer the service gives for a row: stored, refused,
       changed, gone, and removed. **Step 4d's notes for this step were
       followed, with one difference**: the cursor is not held behind a
       row whose times are ahead of this clock. The row itself is kept
       and judged again, so one device's wrong clock doesn't hold back
       every later row (the spec's "Still open," 74).
     - **The queue is a difference, not a list.** For each record the
       device keeps one small entry: the service's revision it last saw,
       and a digest of the copy for which nothing is owed. What has to
       go up is whatever in the notebook no longer matches. So an edit
       made offline is queued by being saved, it survives a reload
       because the notebook does, and a push that half succeeded leaves
       exactly the other half owed.
     - **Keys.** Rows are sealed and opened with the reference
       (`src/lib/desk-crypto.mjs`). The device's private keys are
       `CryptoKey`s that page script can't read out, kept in IndexedDB,
       and `linkNotebook` refuses one that can be read out. At rest the
       browser keeps only the sealed keyring.
     - **A new key.** When the service answers `old_key` or `not_open`,
       the loop fetches the keyring, checks it against the one it holds
       (the same notebook, never backward, no held key changed), proves
       the new key, and starts the pass again. After any change of key
       it seals again every row still under an older one
       (`GET /rows?old=1`).
     - **Status, and "Reconnect."** One sentence for each state
       (`src/lib/desk-sync-status.mjs`): getting ready, syncing, in
       sync, offline, signed out, slowed by the limiter, this computer
       removed, the account's notebook replaced, and can't open the
       notebook, each saying where the notebook is and what happens to
       the changes that wait. The line sits in the Notebook's Settings
       tab and on /notebook, with "Reconnect" wherever trying again can
       help.
     - **Never a silent stop, never lost work** (BVJ's standing
       requirements). No pass deletes a key, a session, or a record
       because of any state. A stop only the reader can settle puts a
       dot on the Notebook's tab and buttons and, once for each stop and
       again a day later, a notice with "Reconnect" on whatever page the
       reader is on (not over a tour, a print, or a sheet's page). A
       record is removed for everyone only on evidence (the trash record
       that deleted it, already on the service); one that is merely
       missing here is fetched again.
     - **The first sign-in, and one notebook at a time (C5).**
       `linkNotebook` keeps the session and keys, writes the link, and
       starts the loop; the first pass merges this browser's notebook
       into the account's and the account's into it, by the format's
       merge. A browser already linked to another notebook is refused
       unless the caller passes the reader's own yes (`replace: true`).
     - **One tab syncs for the browser** (a Web Lock); the others show
       its status and pass it requests. A pass runs when that tab
       starts, 2 seconds after the notebook last changed (10 at most),
       once a minute while a tab is visible, when the browser comes back
       online or a tab is looked at again, and on "Reconnect." After a
       pass that couldn't reach the service it tries again by itself,
       from 5 seconds up to 5 minutes. A stop that needs the reader is
       never retried on a timer.
     - **Storage.** The link is one value in the notebook's own meta
       store (`sync`), so a notebook that is deleted or made anew is not
       linked. The sync's state is a second database, `lit-desk-sync`:
       the keys, the session, the sealed keyring, and the entries. It
       holds no record in the clear: a row from another device that
       can't be read or shown yet waits there sealed, as the service
       sent it. /privacy names it and says so; the account section is
       still step 4j's to write (written 2026-11-25).
     - **Nothing reaches a reader.** The store and the first stage read
       the link, and only with one do they import the connector
       (`src/scripts/desk/sync/start.js`). `test/desk-sync-gate.test.js`
       holds that in the source, and in the built site no page reaches
       the sync's one chunk statically (about 49 KB before compression).
     - **The content security policy** names the service's two origins
       in `connect-src`. It was report-only then; 4i enforces it.
     **What 4h must supply.** The connector takes its session and keys
     from whoever calls it, and `start.js` is the whole surface:
     - `linkNotebook({ store, service, token, notebook, device, keyring,
       replace })`, after sign-in and after this device has set the
       notebook up or joined it. It throws `LinkRefused` with `why`:
       `service`, `session`, `device`, `keyring`, or `otherNotebook`.
     - `currentSync()`, the running connector: `status()`,
       `subscribe(fn)`, `syncNow()`, `setSession(token)` after signing
       in again, `call(method, path, body)` for the account pages' own
       requests, `device()`, `keyring()`, and `adopt(keyring)` after a
       change of key made in this browser.
     - `unlink({ store })` when the reader signs this browser out, after
       the pages have removed the device on the service.
     - **What is not there, and is 4h's**: sign-in itself, with
       Turnstile; making the device's keys; setup and joining; and the
       step behind the button when the sync is signed out, removed, on
       another notebook, or can't open it. As 4g left it, "Reconnect"
       only asked again, which settles none of those by itself, /desk
       had no place for the status line (the dot and the notice only),
       and /sheets showed nothing of a stop. **All of it is built in 4h
       (below)**: "Reconnect" opens the account page for such a stop,
       the reader's yes for `replace: true` is "Join the new notebook,"
       and the status has a place on every page of a computer, the
       header's account menu.
     - **Sentences that become false in a linked browser**, for 4h and
       4j: "Your notebook is kept in this browser" on the first-use
       card and in the nudge after a first record (`first-use.js`,
       `panel.js`); the tour's "nothing is sent anywhere"
       (`desk-first-use.mjs`); "Kept in this browser. Not backed up
       yet." in the Settings tab, which today sits right above "Your
       notebook is in sync."; /notebook's "It never leaves this
       computer unless you back it up"; the help page's account of
       where the notebook is kept; and /privacy's notebook paragraph.
     **What was verified.** The root suite holds every state and every
     answer of the service against a stand-in service in memory
     (`test/desk-sync*.test.js`), with seeded property tests where order
     matters: several devices writing, deleting, and restoring at
     random, going offline, reloading, losing an answer, and changing
     the key partway must all end with one notebook, which the service's
     rows open to, and with no record vanished.
     **End to end, 2026-11-24**: the Study Desk in a real browser
     against `wrangler dev` of the service, with a second device in
     Node. Seen: the first sign-in merge, both ways; an edit pushed
     about 2 seconds after Save; a reload starting the sync from the
     stored link; the service stopped, three changes waiting through a
     reload and going up in the order written when it came back; another
     device's change of key, taken in the next pass, with no row left
     under an older key; deletions each way; two tabs under real Web
     Locks, the second taking over when the first closed; a session
     ended behind the browser's back (the dot, the notice, every record
     kept, and a new session resuming); a removed device, joined again
     by approval; the private key not extractable after a reload; and
     the production build, served from `dist/`, starting the sync from
     the link and pushing a note the other device received. The run
     found two faults, both fixed with tests: a device fetched back the
     rows it had just sent, and a notice still up kept the first stop's
     words when one stop became another.
     **What was not verified.** In unit tests only: the limiter's
     state, a push that half succeeds, `old_key` met in the middle of a
     push, another notebook, keys that don't open, rows held as ahead,
     unreadable, or refused, and a service restored from an older copy.
     **The deployed preview was not exercised at all in that run**;
     step 4h's run of 2026-11-25, below, synced through it. Mac Safari
     and Firefox were not tried, nor a browser without Web Locks.
     **What BVJ said of each, 2026-11-24**:
     - **Yes** to the status sentences and "Reconnect" as written; to
       the dot with a notice once for each stop and again a day later;
       to the timings above; and to refusing a second notebook without
       the reader's yes.
     - **Yes** to telling the reader when an entry couldn't be sent
       (the spec's 80), and to the rules of 74 to 79 and 82: a row that
       is ahead kept and judged again; nothing pushed for a record whose
       row is held; no copy pushed twice over another device's; rows
       removed only on evidence; a record that outlives a deletion
       pushed again; an unreadable row left alone; and a restored
       service given back what devices hold. Each still waits on BDR.
     - **The status line's places are "good so far," and on /desk it
       "should be tied to the page menu."** Claude read that as the
       title menu ("Study Desk ▾", `title-menu.js`). **Settled in step
       4h, the same day**: the status lives in the header's account
       menu and "Study Desk ▾" stays as it is (4h, below, the first of
       BVJ's yeses).
     - **"Ask BDR"** on three. **A removed device hears it in two
       steps** (83): removing a device ends its sessions, so it is first
       told it was signed out, and learns it was removed only after
       signing in again; one step is a change to the service. **This
       computer's clock is said, not enforced** (84): the status line
       says when it is 5 minutes or more from the service's, and sync
       goes on. **Two copies of one trash record tie toward the
       service's row** (81). The website stays as built on all three
       until BDR answers.
     **What is left**: the account pages (4h); enforcing the policy
     (4i); the privacy page's account section and the sentences above
     (4j); and real devices and browsers (4l). Known limits, none of
     them a loss of work: the first sync reads the whole notebook once
     for each page of rows; after resealing, a device pulls back the
     rows it resealed; a notice's count of waiting changes is not
     refreshed while it is up; and an `unlink` in one tab while the tab
     that syncs is mid-pass can leave that pass's last entries in the
     sync's database, which the next link clears before anything reads
     them. The reading stage of a linked browser starts the notebook's store
     and the connector on every reading page, so re-measure the two
     stages at launch.
   - **4h. The account pages** (3–4). Sign-in; setup, with the choice of
     where the key lives, the passkey, and the recovery code; adding a
     device by approval (a typed code or a QR code) or by recovery code;
     the device list, renaming, and removing; a new recovery code; another
     way in; signing out; deleting the account, on `/delete-account/`
     too (Google Play's rule makes that part due before an Android build
     that makes accounts goes to review: 4f, above); and the notices (a
     device was added, a request is waiting). **Account pages work on every
     device** (audit C1), so what a phone gets, without the desk, is
     settled here. Every new storage key is named on /privacy.
     **Built 2026-11-24 and 25, and closed.** No reader sees an account:
     accounts open in one browser with `?account=preview`, as the desk
     does with `?desk=on` (below, BVJ's fourth yes).
     **The spare key changed its setup, sign-in page, and home**
     (2026-11-26; built in step SK4, 2026-12-14, after “Before accounts
     open”).
     **The pages**: `/account/` (every screen, signed out to the
     account's home), `/account/connect/` (where a link that carries an
     approval code lands), and a box on `/delete-account/`. What a
     reader can do there, each with tests that drive the real page
     against the service's own code:
     - **Sign in with a passkey, or make an account with one.** Two
       buttons, and under them, plainly, “You don't need an account.”
     - **Set the notebook up**: where the key lives (“Follows my
       account,” offered only where the passkey syncs and gives a PRF
       output, or “This device only”), then the recovery code, shown
       with Copy and Print, and two of its groups typed back.
     - **Open the notebook on another computer**: with the passkey as
       it signs in; by approval (the joining computer shows 16
       characters and a QR code, the one with the notebook types them
       and says yes to a named device; “Enter a code from the other
       device instead” is the other direction); or with the recovery
       code. For a reader with none of those left, “I can't do any of
       these” asks to start a new notebook, which waits seven days.
     - **The account's home**: the sync's status; where the key lives,
       switched either way; the devices, with renaming and removing
       (which changes the key); adding a device; a new recovery code;
       the ways to sign in (add a passkey, remove one); signing out;
       deleting the account.
     - **The notices**: a device or a way to open the notebook added
       since this browser last said so, told once; a request that is
       waiting, with Cancel for a sign-in that may cancel it.
     - **The step behind “Reconnect”**: “Sign in again,” “Join again,”
       or “Join the new notebook” (the reader's yes for `replace:
       true`), each beside “Stop syncing on this computer.”
     - **On a phone or tablet, the basics only**: sign in, see or cancel
       a request, delete the account, sign out. It never holds a key,
       and no notebook is made there.
     - **`/delete-account/` takes a request on the page itself**,
       without the app, which is Google Play's rule (4f, above): at
       once from a computer that holds the key, and after seven days
       from any other sign-in.
     Elsewhere: “Sign in” in the header, which becomes an account
     button with the sync's status in its menu; “Reconnect” opens the
     account page; and in a browser that syncs the one line reads “Kept
     in this browser and in your account.”
     **Tested against the service's own code**: the root suite runs
     `workers/notebook-service/src/` in Node on a real SQLite database
     with the real migrations, with the service's software passkey
     behind a browser's `navigator.credentials`
     (`src/scripts/desk/account/CLAUDE.md`, "Testing"), so neither
     side's checks are written out a second time.
     **What BVJ decided, 2026-11-24.** A mock of every screen and twelve
     choices, each with Claude's pick, went to BVJ that day. **Every
     setup makes a recovery code**, with no box to tick (under
     “Decisions,” 2026-11-23, where the earlier call is, and the spec's
     “Still open,” 85). **No account at all must be plainly an option.**
     And of the other picks, “Yes, your picks”:
     1. On /desk the sync's status lives in the header's account menu,
        and “Study Desk ▾” stays as it is. (This settles step 4g's
        “tied to the page menu.”)
     2. In a browser that syncs, the one line becomes “Kept in this
        browser and in your account.” The tour, the help page, and the
        privacy page are step 4j's.
     3. The sign-in page has two buttons: “Sign in with a passkey,”
        green, and “Create an account,” quiet.
     4. Accounts are closed for everyone until opened in one browser
        with `?account=preview`: one stored value, named on the privacy
        page, retired at launch.
     5. (The recovery code at every setup, above.)
     6. The recovery code's screen offers Copy and Print, and no file to
        download.
     7. The device that is joining shows the code (a QR code and 16
        characters), and the one with the notebook types it. “Enter a
        code from the other device instead” is offered too.
     8. A device's first name is its browser and system (“Chrome on
        Windows”), and the reader can change it.
     9. Signing out keeps the notebook in the browser and says so, with
        no “erase it here too.” **Changed by BVJ on 2026-12-18**: signing
        out takes it off the browser once all of it is in the account
        (“Decisions,” 2026-12-18, “two people, one browser”).
     10. “Reconnect” keeps its word and opens the account page, which
         names the real step.
     11. A phone gets the account's basics only, and never holds a key.
     12. “Sign in” in the header is the main way in (BVJ's own idea of
         that day), only with the Study Desk on and on a computer.
         Signed in, it is a small account button whose menu holds the
         sync's status, “Account and devices,” and “Sign out.” The
         Settings tab's status line stays.
     **Choices Claude made while building, each of which BVJ kept
     (2026-11-25: “yes” to all seven here, and to the three-second
     wait under “The home now fills from the top down,” below)**:
     the header's two buttons are tiles like Search and Aa, since green
     words beside the green “Read” read as a second primary; “Sign out”
     in the header's menu goes to the account page, which asks first, so
     one place signs out; under 760px the way in is “Account” in the
     phone menu's Study group; a screen whose heading repeats the page's
     own (“Your account”) doesn't draw it twice; the app announcement
     stays off the account pages; a notice of an approval given here
     says “approved from this computer,” since two computers often
     share a first name; and “I can't do any of these” asks to start a
     new notebook with one press and no second question, because the
     request waits seven days and can be canceled. **The words of the
     first-time choice are proposed, not final** (step 4j, which settled
     them on 2026-11-25).
     **Sign in with Apple and with Google: the website's half is built,
     and off.** Each turns on when the service lists it and the website
     has its client id (`src/lib/desk-account-providers.mjs`). Neither
     id exists, none was guessed, and **neither provider could be
     tried**: the flow was tested against stand-ins for both, and its
     two addresses and the shape of each answer are from the providers'
     documentation. The flow is a navigation to the provider's own page
     and back with the token after the `#`, so it needs no script of
     theirs and no new origin in the content security policy, and it
     asks for no name and no email address. What BDR has to register is
     the spec's “Still open,” 90.
     **Seen in a real browser, 2026-11-25**: headless Chrome with a
     virtual authenticator (a real WebAuthn ceremony, a real PRF
     output, real IndexedDB and WebCrypto), each device in its own
     browser context, against `wrangler dev` of the service and the
     production build served from `dist/`. 45 checks, all passing at the
     end: an account made with a passkey; setup on this device only;
     the recovery code shown and two groups typed back; a note saved
     from the verse menu and pushed; the header's “Sign in” on the
     visit that opens accounts, its account button the moment the
     browser is linked, and its menu's status following the sync; a
     second computer joined by approval, with the first computer's note
     in its notebook, and the first told once; a rename; the second
     removed (it was told “signed out,” signed in again, was told
     “removed,” and joined again with the recovery code); a new
     recovery code, and the old one refused; the passkey made to carry
     the key; a third computer whose passkey couldn't open the notebook
     saying so and joining with the code; a request to start a new
     notebook made, shown on the computer that has the key, and
     canceled; signing out from the header's link, with the notebook
     still in the browser, and signing in again; a phone's basics, with
     no notebook database made and no sideways scroll at 412px; the box
     on `/delete-account/`; and the account deleted at once, after
     which the other computer said it was signed out. The header was
     also swept at 12 window widths, and 6 more in OpenDyslexic, on
     five pages, signed out and signed in: no overflow, no overlap, no
     clipped title.
     **That run found seven faults, each fixed, and all but one
     stylesheet rule with a test**: the
     header's “Sign out” did nothing when pressed on the account page
     itself; on the visit that opens accounts the header kept an empty
     space where “Sign in” belongs, and didn't follow a link made or
     ended on the page; a notice named the approving computer by a name
     both computers had; a browser the list didn't know was called
     Safari; “Your account” and “Sync” were each drawn twice; and the
     app announcement came up over the device list.
     **Against the deployed preview, the same day, on BVJ's go-ahead**
     (“Yes, try it”): the same run, with the pages served from
     `http://localhost:4321` and opened with `?account=preview`, so the
     passkey's relying party is `localhost` and every request goes to
     `notebook-preview.litbible.net`. 48 checks, all passing: each step
     of the local run, and three more (the account was made on the
     preview, nothing went to a local service, and the deleted account's
     passkey then signed in to nothing). So the pages and the sync have
     now met the service as deployed, with its own limits, its CORS
     answers, and a network between them. **The run's account was
     deleted at the end**, at once, from the computer that held the key.
     A first try stopped part way on the rig's own timing, and the
     account it had made was deleted the same minute (the rig deletes
     what it made when it stops). **What a network showed that
     `wrangler dev` didn't**: on the account's home, the three sections
     that wait on their own requests (where the key lives, the devices,
     the recovery code) are drawn a moment after the status line says
     “in sync.” It is how the rig was caught, and a reader saw those
     sections arrive after the rest, pushing “Ways to sign in” and “Sign
     out or delete” down the page.
     **The home now fills from the top down** (BVJ, 2026-11-25, asked
     whether to keep the home from shifting: “Yes, fix it”). What lies
     under the three sections is drawn at once and held back, then shown
     in the same step as they are, so neither it nor they ever move. The
     header's “Sign out” question waits for that step too. The wait has
     an end, three seconds (Claude's number, which BVJ kept that day:
     “yes”), since
     signing out and deleting are down there; a stop, or a sync with no
     pass running, ends it at once. Three tests drive it with the
     lists' answer held. **Seen in headless Chrome the same day**,
     against `wrangler dev` with that answer held back 1.2 seconds (16
     checks): the status was on the page 1.3 seconds before the lists,
     and “Sign out,” “Ways to sign in,” and the devices were each drawn
     in one place and never moved; the header's question opened with
     them, in the window. Held back 5 seconds, “Sign out” showed at 3.0
     seconds and moved once when the lists came, by 879px at a 1366px
     window, which is the shift every visit over a network had before.
     Not tried against the deployed preview again: that go-ahead was for
     one run.
     **From `litbible.net` itself, the same evening, on BVJ's go-ahead**
     (“Yes, try it,” once all three pull requests were merged): the
     same run with the pages served by the live site and opened with
     `?account=preview`, so the passkey's relying party is
     `litbible.net` (still headless Chrome's virtual authenticator, not
     an operating system's prompt) and the site's own headers came with
     every page. 53 checks, all passing: each step of the preview run,
     and five more (the page was `litbible.net`'s own; it came with
     both policies; the report-only one allows the preview service; and
     over the real network the home's lists came 250 ms after its
     status, with “Sign out” drawn in one place and never moved).
     **Neither policy recorded a violation** on any page the run opened
     (the account page, `/delete-account/`, a chapter, and About), by
     the browser's own `securitypolicyviolation` events and its log.
     That is with no Turnstile widget drawn and Apple and Google off.
     **The run's account was deleted at the end**, at once, from the
     computer that held the key, and its passkey then signed in to
     nothing. The run kept itself out of the site's numbers: it blocked
     the analytics script and any policy report (none was sent), so the
     week of reports under 4i counts readers only.
     **A request that waits and a device that joined are now said on
     the page being read** (BVJ, 2026-11-25). Claude mocked where the
     two notices would show outside the account's home, three ways for
     the first and two for the second, and BVJ answered: “Go with all
     your recommendations and choices for the mockup.” So: **a request
     to delete the account or replace its notebook is told as a stopped
     sync is told**, the dot in every place a stop's goes and the
     notice bar with the sentence and one button, “Review,” once and
     again each day while it waits; **a device that joined, or a new
     way to open the notebook, puts a dot on the header's account button
     alone and the bar once**, with “Review” and “OK,” where “OK” marks
     it seen as the account page's does. With them, from the mock: the
     button's word, “Review,” which opens the account page; a request or
     a join made from this computer isn't announced on it; never over a
     tour, a print, a sheet's page, or the account pages; and phones
     unchanged. The rules are `src/scripts/desk/sync/CLAUDE.md`, rule
     11. **What it costs**: nothing for the request, which every pass
     already hears; for a new device, one request (`GET /devices`) at
     most every fifteen minutes for a browser, where before only the
     account page asked. **Claude's, which BVJ approved** (2026-11-25:
     “I approve your choices that were still unconfirmed.”): what a
     screen reader hears on a dotted button (“A request is waiting on
     your account,” “New on your account”), the fifteen minutes, and
     that “Cancel the request” now asks for a pass, so no page goes on
     saying a request that is gone (the status line did, for up to
     fifteen minutes). **Not built**: a line in the account's menu
     saying what the dot on its button stands for (the mock's other way
     for a new device), so once the bar is closed the dot's words are a
     screen reader's alone until the account page is opened. **Seen in
     headless Chrome the same day**, the built site against
     `wrangler dev` (42 checks): another computer joined with the
     recovery code, and the first's next chapter showed the bar
     (“‘Safari on Mac’ joined your notebook on November 25, with your
     recovery code.”) and the dot on the account button, with one
     request; closed without an answer, the next chapter showed the dot
     alone and asked nothing; the account page's “OK” ended it; a third
     computer's join was answered with the bar's own “OK,” after which
     the account's home had nothing new to say; a sign-in without the
     key asked to replace the notebook, and the first computer's next
     chapter showed that bar (“It takes effect on December 2.”) and the
     dot on the account button and the Notebook's tab; “Review” opened
     the account page; the next chapter, Read View, /desk, and /sheets
     carried the dot with no second bar; and “Cancel the request” took
     the dot off that page at once and off the next chapter. (The rig
     moved the browser's note of its last read sixteen minutes back to
     see the second join, since it can't wait fifteen.) **Only in
     tests**: the bar's second showing a day later, the request this
     sign-in made, a device this computer approved, a stop outranking
     both, and waiting behind a tour or another notice.
     **A real passkey, 2026-11-25**: BVJ made one on a Windows laptop, on
     `litbible.net`, and the header's “Sign in” became the account
     button, which shows only once the browser is linked. It is the first
     passkey made outside the rig's virtual authenticator. What made it
     (Windows Hello, a password manager, a phone) isn't recorded, nor
     which browser. **It showed a gap beside the button**, which had kept
     the words' width, and BVJ asked that “the rest of the header scoots
     over to stay next to it”: E231 in `STUDY-DESK-FIXES.md`, which has
     what was seen. The entry is now as wide as what it shows, with the
     room right from first paint by a note of what the header showed last
     (`lit-desk-account-last`, a new key named on `/privacy`; the note is
     Claude's choice of means). The rule is
     `src/scripts/desk/account/CLAUDE.md`, rule 17.
     **Not seen, and not to be assumed**: an operating system's own
     passkey prompt (Windows Hello, Touch ID) or a password manager's,
     beyond BVJ's one passkey above, whose prompt isn't recorded; a
     passkey that syncs between two real devices and carries the key to
     the second (DevTools can't copy a passkey's PRF secret, so in the
     rig a copied passkey opens nothing, which is the “can't open”
     path); Safari, Firefox, and a real phone; scanning the QR code;
     the Turnstile widget and the real siteverify (configured on
     2026-11-25, below; BVJ saw the widget work on litbible.net's
     sign-in page on 2026-12-18, under the enforced policy: “turnstile
     works”); and Apple and Google. Only in
     tests, not in the browser: a
     notebook replaced after its seven days and “Join the new
     notebook”; “Stop syncing on this computer”; adding and removing a
     passkey; “Show a code for the new device instead”; a setup whose
     answer was lost.
     **Turnstile, configured 2026-11-25**: BVJ made the notebook
     service's own widget in the Cloudflare dashboard (Managed, for
     `litbible.net`; the dashboard didn't take `localhost`, so a new
     account can't be begun from the dev server against the preview) and
     typed its secret at Wrangler's own prompt (`TURNSTILE_SECRET`, on the
     preview). The site key went into `env.preview` with the secret
     required there, so the merge that added it turned the check on.
     Cloudflare's setup prompt for an existing widget was read: it has the
     agent fetch the secret with Wrangler and pipe it in, which this
     project's rule replaces (BVJ types it), and its page-side steps were
     already built in 4h.
     **What is left of 4h**: a look at the Turnstile widget on the
     sign-in page, in the preview (done 2026-12-18, under the enforced
     policy: BVJ, “turnstile works”); and real browsers and devices (4l), of
     which BVJ's passkey of 2026-11-25 is the first use. **Known
     limits**: a browser that was syncing one account's notebook and
     signs in to a different account is told its notebook “was
     replaced,” which is the right step and the wrong reason; a reader
     signed in on a second computer who hasn't opened the notebook yet
     still sees “Sign in” in the header, since the header reads only
     whether the browser is linked; and with the header's entry there
     the long title gives way to “LIT Bible” over more of the window's
     widths: up to 1215px with “Sign in” and 1180px with the account
     button on the home page and a chapter (measured 5px apart,
     2026-11-25), where 1180px showed the long title without the entry.
   - **4i. Enforcing the full content security policy** (1–2). It is
     report-only today. Review a week of its reports, then enforce it
     before sign-in ships, since the page will hold a credential to a
     reader's notes (review finding 11).
     **Somewhere for it to report to: built 2026-11-24, and live
     2026-11-25, when its Worker was deployed and the header change
     merged. The week of reports is 2026-11-25 through 2026-12-01.**
     Until then the policy named no address and nothing received a
     report, so there was no week to review. Enforcing is still to do,
     after the week and 4h's pages.
     **Enforced: built 2026-12-17, on `main`** (BVJ chose where and how
     that day, under “Decisions”), and **live since 2026-12-18**, when
     BVJ merged it (PR #913, `c21c56f2`). The week's
     reading, what was built, and what was and wasn't seen are the last
     four items below, from “The week, read.”
     - **Without `'unsafe-inline'` in `script-src`** (BVJ, 2026-11-26;
       Study Desk Audit 9, SEC9-4). With it, an injected inline script
       would run and could use the session and device keys the policy is
       there to protect. Each inline script (16 files carry them, four in
       `Layout.astro` before paint) is allowed by its hash instead, at
       least on `/account/`, `/account/connect/`, `/delete-account/`, and
       the Study Desk's pages. Check the pinned Astro's support for
       emitting hashes before writing them by hand.
     - **BVJ chose, 2026-11-24: "A: new Worker, counts."** Reports go to
       LIT's own Cloudflare, to a small Worker of their own
       (`workers/csp-reports/`, at `https://litbible.net/csp-report`) that
       keeps counts and nothing about the reader. The two not chosen: a
       third route on the contact-form Worker (one package fewer, but
       report code beside the mail binding, and a redeploy of the forms'
       backend for every change), and a third-party collector (every
       reader's address, browser, and page sent to another company).
     - **What is kept**: one row for each day, rule, blocked origin, page
       path, asking file, and browser family, with a count. No address,
       no user agent, no query string, no extension's id. /privacy has a
       new paragraph, "Security reports."
     - **Claude's choices, which BVJ kept (2026-11-25: "Go with your
       choices as they are")**: counts are deleted after 30 days; both
       policies report, the enforced one too, since a block there is a
       real break (each row says which); the Worker stores no log at all,
       because Cloudflare's documentation doesn't say what a stored log
       line carries; D1 over Analytics Engine, which would need a new API
       token to read and keeps data three months with no earlier delete;
       64 KB a post, 120 posts a minute from one address, 5,000 reports a
       day; and /privacy's effective date is left as it was (BVJ, the
       same day: the page "is going to be updated soon anyway").
     - **What the browsers' documentation says** (MDN's compatibility
       data, read 2026-11-24): `report-uri` works everywhere and is
       deprecated; `report-to` with `Reporting-Endpoints` is Chrome and
       Edge 96, Safari 16.4, and Firefox 149 (March 2026), and a browser
       that knows it ignores `report-uri`. So each policy carries both,
       and the Worker reads both shapes. The rules are in
       `public/CLAUDE.md`.
     - **The week is 2026-11-25 through 2026-12-01**, in UTC days, as the
       Worker counts them. Both halves went live on 2026-11-25. BVJ said
       "Yes, deploy it," and the database, its tables, and the Worker
       were made by the steps in its README, "One-time setup." Then BVJ
       said to merge the header change ("merge with admin bypass when
       green"), since `_headers` does nothing off the deployed site. The
       first day is a part of one: the headers went live in its
       afternoon. Read the week on or after 2026-12-02, with
       `npm run summary -- --from 2026-11-25 --to 2026-12-01` in
       `workers/csp-reports/`.
     - **A week is a thin sample here.** The site had about 27 page views
       a day in a browser (BVJ's Cloudflare numbers, 2026-11-24; the rest
       of its 17,000 requests are bots, the apps, and files). Reports
       come only from pages someone opened, so each kind of page also
       needs walking in a real browser once the headers are live: the
       donation box through to its payment step above all, which has
       never been exercised with the policy watching.
     - **Verified, 2026-11-24**: the Worker's suite (80 tests in workerd,
       on a real local D1 and the configured limiter), with each of 19
       safeguards weakened in turn and a test failing each time; the
       Worker over real HTTP on this machine, both report shapes, and the
       summary read back from its local database; and, on the pull
       request's Pages preview, the three headers as written, and a real
       browser (the app's Chromium) flagging a test request under the
       report-only policy. **And on 2026-11-25, the deployed Worker at
       its real address**: 405 to a GET, 415 to a wrong type, 400 to what
       isn't JSON, 204 to an empty object and to a report about another
       site's page with nothing written, and one marked report (about a
       page that doesn't exist, `/csp-report-check/`) counted and read
       back by the summary, its query string gone. That one row is the
       check's and not a reader's. **Not verified**: the daily run that
       deletes old counts (its first is 04:41 UTC on 2026-11-26),
       Cloudflare's own limiter under load, and a browser's own report
       arriving and being counted, which the first reading of the summary
       after the merge will show.
     - **First gaps, seen in that browser on the preview before any report
       was counted**: `/support/` loads stylesheets from
       `https://secure.givelively.org` and `https://fonts.googleapis.com`
       (the list's `style-src` has neither) and fonts from
       `https://fonts.gstatic.com` (`font-src` is `'self'` alone), all
       brought in by the donation box. Enforced today, the box would lose
       its styles and its font. By the browser's own record of what each
       page fetched, a chapter, the podcast page, /contact, and the home
       page loaded nothing from outside the list. That was one browser, on
       the preview's host, with nothing clicked: the list is not changed
       here, and these go on the week's list.
     - **The week, read 2026-12-17** (BVJ: “Yes, read them”). Claude ran
       `npm run summary` for the week and on through 2026-12-17, two
       reads of the database that change nothing, and saved the rows
       (counts only) in the session group's notes folder, since counts
       are deleted after 30 days. **51 reports in the week, on six of its
       seven days (none on 2026-11-27), and 105 through 2026-12-17.**
       Every one was under the report-only list: the enforced rules
       blocked nothing, and no row came from an extension. By what was
       blocked:
       1. **The donation box on `/support/`**: fonts from
          `fonts.gstatic.com` (30), stylesheets from
          `secure.givelively.org` (14) and `fonts.googleapis.com` (12), in
          Safari and Chromium browsers. The first gaps above, now from
          readers. **Allowed.**
       2. **`fonts.gstatic.com` on `/luke-1/`**, ten in one Chromium
          browser on 2026-11-28 and 29. The page loads no such font, so
          most likely an extension or the browser's translation; (1)
          covers it anyway.
       3. **WebAssembly on eight pages and in Pagefind's worker** (19), in
          Chromium browsers and Firefox: search, from the header's box
          and /search. **Allowed with `'wasm-unsafe-eval'`**, which lets a
          page compile WebAssembly and allows no eval of script text. The
          worker gets only the header's policy, so the header carries it.
       4. **`connect.facebook.net` on `/`, `/read/`, `/apps/`, and the
          podcast pages** (15), Safari alone. The site loads nothing from
          Meta; the likeliest source is Facebook's or Instagram's in-app
          browser putting its script into the pages it opens. **Left
          out**: enforced, that script doesn't run, and the page is the
          same.
       5. **`platform.twitter.com` on `/articles/many-and-all/`** (4),
          Safari. The article embeds a post with X's `widgets.js`. **Left
          out (BVJ, 2026-12-18: “Keep it blocked, and host the picture
          locally,” then “I'd really like the picture of Josiah's
          post”)**. Allowed, X's script would run with the reach of every
          page of the origin, the account's IndexedDB included, and
          `/privacy` would name a third company that loads on a page.
          Blocked, the post showed only as the quotation its markup held,
          without its picture. So the article now shows a picture of the
          whole post as X's embed draws it
          (`/images/articles/many-and-all-post.webp`, captured 2026-12-18
          in headless Chrome at 2×), linked to the post, in place of the
          embed: the quotation and the `<script>` line are gone, so the
          page asks X for nothing. The post's own picture is Josiah
          Hawthorne's screenshot of Romans 5:13–19 in the NIV, so the
          caption gives Biblica's notice: Biblica allows up to 500 verses
          without written permission, with that notice
          (`IMAGE-CREDITS.md`). The page's hidden description of the post
          (`sr-only`) was already there and stays.
       6. **`example.com` on `/csp-report-check/`** (1): the deploy
          check's own row.
       **Not in the reports, because no reader used it**: the Sheets'
       present mode shows its slides from `blob:` addresses, so `img-src`
       takes `blob:` (found in the code, then seen in a browser).
     - **What was built** (BVJ, 2026-12-17: A, on `main`, and “meta,”
       each page's own script policy). `public/_headers` has one policy,
       enforced, and no report-only copy. Beside the old list it adds
       `'wasm-unsafe-eval'`, givelively's and Google Fonts' stylesheets,
       Google Fonts' fonts, and `blob:` pictures, and takes in the four
       structural rules that were enforced already. When the build ends,
       `cspHashes()` (`src/lib/csp-hashes.mjs`, registered in
       `astro.config.mjs`) writes each page's script policy, a
       `<meta http-equiv>` first in its `<head>`: the header's
       `script-src` without `'unsafe-inline'`, and the hashes of that
       page's inline scripts (360 pages on 2026-12-17). `check:links`
       fails a built page without its policy, with a script ahead of it,
       or missing a hash, so CI fails instead of the page.
       `test/csp-hashes.test.js` and `test/csp-reporting.test.js` hold
       the pieces, and `public/CLAUDE.md` has the rules. `/privacy` is
       unchanged: what a report sends and what is kept are the same.
     - **Verified, 2026-12-17, on the built site served by
       `wrangler pages dev dist`**, which applies `_headers` (in the
       app's Chromium, and in headless Chrome 159). The header's policy
       came with every page and no report-only one did, and the page's
       own policy stood first in `<head>`. A control, an inline script
       added at run time and a picture from another site, was blocked
       and logged. **No page blocked anything**: the home page, a
       chapter, Read View, /read, /search with Pagefind's results,
       /glossary, /support (the donation box's script, three stylesheets,
       and its font), the podcast page's three players, /contact and
       /app-support with Turnstile's script, /apps, /release-notes, a
       book intro, the 404 page, /privacy, /delete-account, the
       Collective's page, /articles, and with `?desk=on` a chapter,
       /desk, /notebook, /sheets, /collections, and /desk/help, where a
       `blob:` picture loaded as present mode loads one.
       `/articles/many-and-all/` blocked X's script alone, with the
       quotation in place. **The account pages** ran against a local
       notebook service with Cloudflare's test Turnstile keys, its
       address added to `connect-src` in the built copy of `_headers`
       for the run alone. In the app's browser, “Create an account”
       loaded Turnstile's script and its challenge frame, and the
       service accepted the token. SK4's two-device walk in headless
       Chrome (setup, a second device joining, the delete box, a
       chapter's notice, end-to-end encryption on and off, a device
       removed and added back, and signing out) ran to its end with no
       error in the page and no block, by the browser's log and its
       `securitypolicyviolation` events; the same capture, tried first
       on an injected script, caught the block.
     - **Verified by BVJ, 2026-12-18, on the pull request's Pages
       preview** (the enforced headers, in BVJ's own browser): the
       donation box on `/support/` through to the point of paying, without
       paying; and “Many and All” with the post's picture. In the app's
       browser the box had refused every amount (“Please enter an amount
       between $1-$100,000.”), with or without the policy, so that
       browser was the cause.
     - **Verified live, 2026-12-18, after the merge**: Cloudflare served
       the enforced policy about 20 seconds after it, and the report-only
       header was gone. Each page read (the home page, “Many and All,”
       /account, /john-3, /support, /read/john) carried its own script
       policy right after `<meta charset>`, with 8 to 14 hashes and no
       `'unsafe-inline'`; `/app/sign-in/apple/` kept its own policy; and
       the post's picture was served. **BVJ saw Turnstile with the real
       site key on litbible.net's sign-in page**: “turnstile works.”
     - **Not verified**: a blocked inline script is never reported (the
       cost of “meta”), so a break there shows only when someone walks
       the page.
   - **4j. The privacy page, the terms, and "Ways to keep your notebook"**
     (1–2, plus BVJ's own writing). The terms are new and carry a minimum
     age. The privacy page's account section comes from the spec's "What
     the service holds." BDR reviews the app parts. With it, the wording
     of the first-time choice (D6).
     **Built 2026-11-25.** Claude drafted every page and sentence and put
     them to BVJ as a private artifact, with nine decisions and a pick for
     each. **BVJ answered the same day**: “1, yes 2, yes 3, yes 4, yes
     5, yes 6, "What's New" is correct, not "Translation Updates", BDR
     should confirm. 7, yes 8, the LSC's home state is Oregon, do extra
     research about applicable state laws. 9, yes,” and thanked Claude for
     the “Delete everything” fix and the three extra sentences. So:
     1. **Accounts are for 13 and older, or older where a country's law
        sets a higher age** for using an online service without a
        parent's permission (up to 16 in parts of the EU). Nothing checks
        an age, and the service keeps none. Reading, the apps, and a
        notebook kept on a device have no age. **Changed for the apps,
        2026-11-30** (“Decisions,” that date, B): where a law requires it,
        an app asks the store for the age category and doesn't offer an
        account on a device marked under 13; it keeps nothing of it. The
        website checks nothing, and the service keeps no age.
     2. **Everything is live before accounts open, written to be true
        today**: the privacy page and the terms say accounts are being
        tested and not open yet. At launch that sentence comes out and the
        dates move (the account file's rule 11).
     3. **The Terms of Use are at `/terms/`**, in both footers right after
        Privacy, linked from the privacy page, `/delete-account/`, and the
        sign-in page's note under “Create an account,” which gains “Creating
        an account means you agree to the Terms of Use and are old enough
        to have one.” Indexed and in the sitemap, as `/privacy` is; no
        announcement popover.
     4. **The Liberating Scripture Collective is the party.**
     5. **At least 90 days' notice** on the website and in the apps before
        the account service ends, unless security or a law forces sooner.
     6. **A policy change is noted in the apps' What's New**, for BDR to
        confirm (`STUDY-DESK-FOR-THE-APPS.md`, ask 21), with a new date and
        a line at the top of the page for 30 days. **Changed 2026-11-30**
        (“Decisions,” that date, C), once accounts are open: posted 30
        days before it takes effect and shown once inside the product.
     7. **The privacy page opens with “In short.”**
     8. **Oregon law governs**, LSC's home state. Claude's research the
        same day (a Sonnet subagent, its full report with sources in the
        session's shared notes as `step-4j-state-law-research.md`; read
        through a summarizing fetch tool, so a statute is quoted "via
        summary"; not legal advice) found: the Oregon Consumer Privacy Act
        reaches nonprofits since 2025-07-01, but only at 100,000 Oregon
        residents' data (or 25,000 with a quarter of revenue from selling
        data), which the LIT is far below; the other states whose laws
        reach nonprofits (Colorado, New Jersey, Delaware, Maryland,
        Minnesota) have thresholds as far off; California's CCPA leaves
        nonprofits out, and CalOPPA reaches "commercial" sites, so its
        Do Not Track disclosure is carried anyway; Oregon enforces a
        chosen law unless it offends a fundamental policy; the Ninth
        Circuit binds a reader to terms named in plain words beside the
        button that creates the account (Berman, 2022), which is how the
        sign-in page names them; and the state app-store age laws (Texas
        in effect, California from 2027-01-01, Utah and Louisiana in 2027)
        put duties on the apps, which ask 21 hands to BDR.
     9. **No changelog entry**: the release notes are drafted only from
        chapters, intros, the glossary, and articles, so these files write
        none and `release-notes-skip.md` is untouched.

     **What was built**: `/privacy` (“In short,” the account bullet and
     Turnstile at “Create an account,” the Study Desk paragraph true with
     an account and naming “Delete in bulk” for the old “Delete
     everything,” a new “Accounts and sync,” the app line and reading data
     with an account, a new “Your choices,” “Children” by the minimum age,
     and “Changes” by decision 6); `/terms/`; the help page's “Where your
     notebook is kept,” with two new topics, “An account” and “Stopping, or
     deleting an account”; and every sentence step 4g listed, plus three
     more, now true linked or not and tested both ways
     (`test/desk-first-use-linked.test.js`): the first-time card (closed
     accounts: its last line becomes “An account that keeps it in step
     across your devices is coming. You won’t need one.”; open accounts:
     “Where should your notebook be kept?” with “Keep it in this browser”
     and a link, “Set up an account…”; a browser that syncs sees neither
     and isn't nudged), the nudge, the tour's “kept” step, the Settings
     tab's line (“Not backed up to a file yet.” when linked), My
     Notebook's first line and its backup section's lead, and the setup
     screen's two choices (each body says what the passkey can do; the
     titles stay).

     **Added after BVJ's answers, then approved**: “Your choices” and “The
     law that applies” came from the research, after the drafts BVJ
     answered: the right to ask what we hold and to correct or delete it,
     wherever one lives; nothing sold, used for ads, or profiled; a Do Not
     Track sentence; and Oregon law, with the courts “in Oregon” (no
     county: LSC's isn't in the repo). Shown on the drafts page under
     “Since you answered,” **BVJ approved them as drafted the same day**:
     “I approve the "Since you answered" parts.”

     **Claude's choices, then approved**: the open card is a button and a
     link, with the account the lesser of the two, and the footer says
     “Terms of Use.” BVJ approved both on 2026-11-25: “yes those, "your
     choices" items are approved.” **Merged 2026-11-25** as PR #713, by
     BVJ's go-ahead, so the effective date of 2026-11-25 stood on both
     pages; the merge filed liberatingscripture.github.io#126 for LSC's
     own policy.

     **No lawyer for now** (BVJ, 2026-11-26): Fable researches each
     question below, and its recommendation is followed. The one list,
     with the spare key's three, is “The lawyer questions, for Fable,”
     after “Before accounts open.” And **the spare key changed these
     pages** (step SK5, written 2026-12-14).
     **For a lawyer, if BVJ wants one**: the minimum age's wording; the
     paragraph limiting liability; governing law and the courts; whether
     the sign-in page's sentence is enough assent; whether a passkey's
     credential id is "personal data" under Oregon's act; and the state
     app-store laws (the apps'). **Study Desk Audit 9 added ten** (its
     Appendix H, "what a lawyer should look at"; BVJ, 2026-11-26: keep them
     here in one list): who licenses and who contracts (the license on
     `/read` is in BVJ's name, the Terms' party is the Collective); whether
     the liability limit reaches BDR and contractors, with no carve-out,
     indemnity, severability, or assignment clause; assent by use, and the
     apps' sign-in, which shows no Terms line; notice of a change by a line
     on the page and in the apps alone; suspending or closing an account
     with no notice or appeal, and the 90 days' carve-out for "a law";
     whether sealed notes the service can't read are sensitive data
     (religious belief) under Oregon, Colorado, and similar acts; the
     embedded players and Do Not Track; the worldwide "ask what we hold,"
     with no response time, no way to identify an account from a message,
     and no lawful basis, transfer note (US hosting), or complaint route
     for the EU (LP9-9); a parent's right to delete a child's account that
     can't be found; and Apple's standard license agreement and Play's
     Families rules.

     **Not verified, then checked** (2026-11-26): the account is on Workers
     Free, so Workers Logs kept 3 days, and one stored event BVJ read held
     the request's full URL beside the service's own line, so stored logs
     were turned off (Audit 9's decision 4, under "Decisions"). The pages
     were checked in a build, not by BVJ in a browser.
   - **4k. Notes from the Greek** (1). A note started from the Greek tab
     or pane is an ordinary note on its verse, with the selected Greek in
     its body. No change to the format. After 4d.
     **Built 2026-11-23, ahead of 4d** (which it doesn't touch). Both ways
     in, as BVJ asked that day: **a chosen word**, and **a run of the
     Greek selected** with the mouse or Shift and the arrows (a selection
     wins over a chosen word while it lasts). **The button is the note
     glyph alone in a square like the details' ×, just left of it** (BVJ,
     the same day), in the ×'s place when only a selection is open; its
     name and tooltip say “Add a note on verse 16 with this word” or
     “…on verses 16–17 with the selected Greek.” **A selection also gets a
     small menu beside it with that one choice**, “Add a note on verses
     16–17” (BVJ, the same day: a second way in, the button staying). It
     shows once the mouse button comes up, above the selection (below it
     where the top has no room), scrolls with the words, never takes focus
     or a tab stop (the button is the keyboard's way, as the verse menu is
     beside the scripture's selection panel), and closes with the
     selection or on Escape. Either opens the
     ordinary note editor on the LIT's whole verses (no `quote`, a
     `verseCopy` as any whole-verse note has), its body opening with the
     Greek in curly quotes and the cursor on the next line. Claude's
     choices, for BVJ to change: **the quote holds only the punctuation
     the selection holds** (BVJ, the same day): a mark between selected
     words stays, and one touching the first or last word comes in only if
     the selection reaches over it, so a chosen word alone is the bare
     word; a run that crosses into another verse carries that verse's
     number (“λόγος. 2 οὗτος”);
     the SBLGNT's text-critical signs are left out, since they need the
     tab's font and its apparatus to mean anything; a word counts only if
     a letter of it is selected; closing with nothing added asks nothing,
     and a note saved with only the Greek drops the blank line after it.
     It is offered only where the chapter has LIT text and the browser
     keeps a notebook, so a draft chapter's Greek has no button. The rules
     are `src/lib/desk-note-from-greek.mjs`; the record is kind 2 with no
     new field, so nothing in `STUDY-DESK-FORMAT.md` changed. **After 4d**
     nothing here needs a touch: the note is saved with the editor's own
     marker (`note` by default) and never names `ribbon` or `bookmark`.
   - **4l. The private beta, and testing on real devices** (1–2). **One
     beta, of the apps and the website together** (BVJ, 2026-12-18, under
     “Decisions,” replacing 2026-12-17's beta of the apps alone), on real
     Apple and Google accounts, with the apps' testers and the website's.
     The website's testers use Featherboa at an address of its own,
     `beta2027.litbible.net`, signed in to the production service, and
     accounts open on litbible.net with Featherboa's merge.

   **Held until after February 10**, none of which changes the format:
   the passphrase lock for a shared computer (D5; under sync it also has
   to wrap the device's own key), "Connect your phone," short share links
   (M14, undecided), and enforcing device signatures. Sheets and
   collections in the apps are BDR's and BVJ's later conversation.

   **If the December 15 gate is missed**, the apps ship everything but
   sync on February 10 and sync follows in their next release (the call's
   fallback). The desk can still open that day without sync, as "Launch"
   below already allows.

   **What it waits on**:
   - **From BDR**: his word on the calls marked "for BDR to confirm,"
     above all passkeys at launch; the three format points; the Apple and
     Google sign-in credentials.
   - **From BVJ's own hands**: creating the database on Cloudflare, the
     deploys, and the secrets.
   - **Risks**: where a passkey can carry a key is uneven, which is why
     the recovery code stays; a website serves its own code, which is why
     4i comes before sign-in; three clients must agree byte for byte,
     which is what the vectors are for; and the desk's opening shares the
     date.

   **Before accounts open** (BVJ, 2026-11-26, Audit 9's DOC9-3, “as
   recommended”). Everything that must be true before anyone but BVJ and
   BDR can make an account, in one place: what, whose, where it is
   tracked, and where it stands. Rule 11 in
   `src/scripts/desk/account/CLAUDE.md` (the change that opens them) and
   the service's README, “Production,” point here. Mark a line done here,
   with its date, when it is; a new gate gets a line.
   **Which lines come before the private beta** (BVJ, 2026-12-17, under
   “Decisions”): before its outside testers sign in, in the apps or on
   the website's beta address (one beta since 2026-12-18), come
   production with its service key, Turnstile in production, the
   emergency stop tried, each app's notice sheet and its stop on
   `suspended`, Sign in with Apple on production, and Google's consent
   screen in Production (the beta offers both buttons on the website,
   BVJ, 2026-12-18). **Google's consent screen is done**: BDR found it
   already in Production, its branding verified (2026-12-18, ask 47.4).
   **So are production, Turnstile in production, and the emergency stop**
   (2026-12-18, their lines below). **Sign in with Apple on production
   works from the website** (BVJ, 2026-12-19, on the beta address: “Apple
   and Google,” step 5, below); an app's own Apple sign-in on production
   is still its own to see. The rest come
   before the public opening, which for the website is Featherboa's merge
   (BVJ, 2026-12-18); the apps' attestation is the one BVJ moved there by
   name. The enforced policy, which comes before the website joins, is
   done (2026-12-18).
   - **The full content security policy, enforced** (BVJ's side; 4i).
     Each inline script allowed by its hash, never `'unsafe-inline'`, at
     least on the account and Study Desk pages (SEC9-4), and the Turnstile
     widget seen working on the sign-in page under it. **Built
     2026-12-17 on `main`, every page's inline scripts by their hashes**,
     after the week was read (step 4i). Turnstile passed under it with
     Cloudflare's test keys on a local build. **Done 2026-12-18**: BVJ
     merged it (PR #913) and it went live that day, and BVJ saw the real
     widget on litbible.net's sign-in page under it: “turnstile works.”
   - **The notebook service in production** (BVJ; the service's README,
     “Production”). Its database, with the id committed; the Workers plan,
     Free (decided: Audit 9's decisions 1 and 2); and two GitHub
     environments, `notebook-production` with BVJ as its reviewer and
     `notebook-production-rollback` with none (SV9-2). Prepared, not
     deployed. **BVJ set the day on 2026-12-17**: the weekend before
     2026-12-22, with the database under the `us` jurisdiction and deploys
     from the workflow (under “Decisions”). **Answering by 2026-12-21**
     (BVJ, 2026-12-18, ask 49.1: “Unless something unexpected happens,
     yes”), which iOS's testers' build needs for invites by 2026-12-31.
     **Done 2026-12-18**: live at `https://notebook.litbible.net`, with
     its database (id committed, `us` jurisdiction), its own service key
     (its offline copy sealed), Free, and both environments; deployed by
     hand, then from the workflow with BVJ approving, and all four of the
     production check's checks passed (the service's README,
     “Production”).
   - **Turnstile in production** (BVJ; the same section). The site key in
     `wrangler.jsonc` and its secret, as the preview has had since
     2026-11-25 (LP9b-5). **Done 2026-12-18**: the secret set, and the
     site key written since 2026-12-17.
   - **The emergency stop, tried once on the preview** (BVJ, telling BDR
     first; the runbook's “Switch the service off,” decision 8). **Done
     2026-12-18** (04:06 to 04:08 UTC on 2026-12-19), by BVJ, telling BDR
     first, with Claude checking from outside: preview deploys switched
     off (`NOTEBOOK_PREVIEW_DEPLOYS`); the Custom Domain removed in the
     dashboard, after which the address resolved to nothing while
     production answered; the domain added back (“Enable for”:
     Production); and the address answering again over HTTPS about two
     minutes after it went, `GET /` saying `"preview": true`; then deploys
     switched back on. Nothing in the service, its data, or its code
     changed. **For the runbook's 10, with the service's next change**
     (a change under `workers/notebook-service/` redeploys the preview):
     Remove takes the address's DNS record too, so the name stops
     resolving; Add asks “Enable for,” where **Production** is right
     (Cloudflare's word for a Worker's live version, the preview Worker's
     included; “Preview” would point the address at test versions, which
     are off); `GET /` says `"preview": true` on the preview and `false`
     on production, which checks that the right Worker came back; and its
     closing “Try it once on the preview” becomes a record that it was.
   - **The apps prove they are the apps** (BDR; the spec's “Still open,”
     86): App Attest on iOS and Play Integrity on Android, which BVJ
     requires before accounts open in the apps (decision 2). **The
     service's half is built (2026-12-30) and required nowhere yet; the
     apps' halves are not.**
     **Before the apps' public release with accounts, not before the
     private beta** (BVJ, 2026-12-17, under “Decisions”). **The service's
     half is BVJ's side's, and comes first**: what each app sends and when
     the service checks it (both apps, ask 49.3), then the service's
     checks; each app builds its half once its interface is written. BVJ
     expects the interfaces this weekend (2026-12-18, under “Decisions”).
     **Both are designed** (2026-12-18; the spec's “The apps prove they
     are the apps”), and **BVJ took all twelve picks the same day**
     (“Still open,” 161 to 172; under “Decisions”). BDR confirmed them
     (asks 50 and 51), and BVJ kept 162 after ask 51 (under
     “Decisions”). **Built in the service on 2026-12-30**: a proof that is
     sent is checked, and an app that sends none is answered as before.
     The preview takes it when its pull request merges, and production at
     BVJ's next deploy. **Owed, in order**:
     1. BDR's three test samples, made over the test challenge
        (2026-12-22, ask 61). Until they come, three of the service's
        tests are marked “todo,” and the checks are held to Apple's
        published example and to proofs the tests make.
     2. Play Integrity's two keys, from BDR as files, set by BVJ on the
        preview and then on production (the service's README, “The apps'
        attestation”). Until then no Android proof is checked anywhere.
     3. Each app's half, tried against the preview (ask 65).
     4. `ATTESTATION_REQUIRED` on in production, in the change that opens
        accounts. **Not decided, for BVJ**: the spec has that switch need
        both apps' checks, so it waits for Android's keys even if iOS 2.3
        opens with no passkey sign-up (ask 64). An app that offers only
        Apple and Google is untouched by it. It is what stops a program
        that sends no `Origin`, whatever the apps offer.
   - **Both stores' privacy forms** (BDR; decision 9, and
     `STUDY-DESK-FOR-THE-APPS.md`, ask 25.3): the plain fields and the
     notebook declared as collected, answered for the default, where LIT
     Bible keeps a spare key; no end-to-end exemption is used (it was “the
     notebook as end-to-end encrypted” until the spare key, 2026-11-30).
     Not filed.
   - **The apps' What's New note on the new policy** (BDR; ask 21, and
     decision 11). Not yet.
   - **A line for each of iOS's 22 points and three key-storage points**
     (BVJ's side, BDR on key storage; decision 10, DOC9-1), before the
     format freezes on 2026-12-22. **Done with the freeze** (2026-12-18):
     each of the 22 points has had its line since #725 (2026-11-26), and
     the three key-storage points are answered. `sign_in`'s two meanings
     by BDR on 2026-11-29 (neither app needs a mark for a deleted account,
     and a device says “You've been signed out”; the spec's “Still open,”
     71 and 89), and iOS's reinstall guard
     and a session kept with the service that issued it by iOS the same
     day, written into the spec's “Where each client keeps its keys” in
     the change that declares the freeze.
   - **Apple and Google** (BDR's identifiers, then the settings; the
     spec's “Still open,” 90). **Needed at launch since 2026-11-26**: with
     the spare key they are the sign-in page's first two buttons, so
     opening with passkeys alone is no longer an option. On the service in
     the preview for the iOS app, Apple since 2026-11-27 and Google since
     2026-11-28; Apple's claims, code, and keys passed from an iPhone on
     2026-11-28, and its revoke ran from the iOS app on 2026-11-29
     (`STUDY-DESK-FOR-THE-APPS.md`, ask 12). **The website's Google button,
     still to do** (planned 2026-11-28; whose each step is):
     1. **Be a test user** (BDR): add BVJ to the consent screen's test
        users, since it is in Testing. If it is to be tried on the dev
        server, add `http://localhost:4321` and its two return addresses
        to the web client too. **Not needed** (BDR, 2026-12-18): the
        consent screen is in Production. **The dev server's address:
        BVJ said yes on 2026-12-18** (“Go ahead with adding the localhost
        to test”), so BDR adds it (`STUDY-DESK-FOR-THE-APPS.md`, ask 48).
        **Added** (BDR, 2026-12-18, on #924): the origin and both return
        addresses. Claude's suggestion, not decided: they come out with
        the beta address after the launch.
     2. **The website's client id** (Claude, a PR):
        `PROVIDER_CLIENTS.google` in `src/lib/desk-account-providers.mjs`
        is the web client, `1077802480171-od1i…7jm3`, already in the
        service's `GOOGLE_CLIENT_IDS`. **Done for both** (2026-12-18, on
        Featherboa's branch, in the sign-in buttons' PR, branch
        `claude/web-sign-in-buttons-aeab18`), Apple's `com.litbible.web`
        beside it; `main` keeps both `null`.
     3. **Google's rules for its button** (Claude proposes, BVJ decides):
        its mark, wording, and colors, where today's is a plain button.
        **Done for both** (BVJ, 2026-12-18, Option 1 of three mocks, and
        “use Google's font”): white by day and by night with Google's gray
        edge, “Sign in with Apple” and “Sign in with Google,” each
        company's own mark (Apple's logo beside the page's words, Google's
        G and words in Google's lettering, or in the reader's face once
        one is chosen in the Display tray), the same room before each mark
        and the same gap to the words, one above the other at one width,
        and nothing leaving them at 320px (`src/styles/CLAUDE.md`, “The
        kit”). How Safari draws Google's G, a gradient, is still to see.
     4. **`/privacy`'s sentence** (Claude proposes, BVJ decides): it says
        Google sign-in “is not yet.” **Done** (BVJ, 2026-12-18):
        “(not offered yet)” is gone from /privacy's “Signing in,” the
        help page's “An account” names both buttons, and the storage
        paragraph says what the note left on the way to Apple or Google
        holds and when it is removed.
     5. **A try in a real browser** (BVJ, with Claude): a first sign-in,
        a canceled one, adding Google as a way in to an account that has
        one, and both return addresses, `/account/` and
        `/delete-account/` (`src/scripts/desk/account/CLAUDE.md`, rule 19).
        Google can be tried from the dev server, at
        `localhost:4321/account/?account=preview`; Apple only from the beta
        address, once the sign-in buttons' PR is on Featherboa's branch.
        **Done for both** (BVJ, 2026-12-19, in Chrome on
        `beta2027.litbible.net`, which signs in to production): Apple,
        Google, and a passkey each signed in, a sign-in canceled on the
        provider's page came back, and both return addresses worked (BVJ:
        “Everything you wanted me to check seems to work”). Adding a way
        was seen on an account made earlier: BVJ “did add Google to one
        that started with a passkey.” In this try, adding a way was
        refused, as designed. The script signed out and in again before
        that step, which made the session new to the notebook, so adding a
        way waited seven days (the spec's “A session new to the
        notebook”). So each way made an account of its own. What the page
        said there became E330, BVJ's own words for it, on Featherboa's
        branch (#957).
     6. **Before launch** (BDR, with BVJ for the domain): verify
        `litbible.net` in Google Search Console (a DNS record on BVJ's
        Cloudflare), add the consent screen's logo, pass Google's brand
        verification (2 to 3 business days), and move it to Production;
        the Android app's client id joins `GOOGLE_CLIENT_IDS`. **Done**
        (BDR, 2026-12-18, ask 47.4): `litbible.net` was already
        verified in Search Console through the domain name provider, by an
        account that holds Owner or Editor on the Cloud project; the
        branding is verified; and the consent screen is in Production,
        user type External. No DNS record of BVJ's was needed. **Android's
        client id isn't needed** (BDR, 2026-12-18, on #924): Android's
        Google sign-in gives Credential Manager the website's web client
        as its server client id, so its tokens carry that client as
        `aud`, which `GOOGLE_CLIENT_IDS` already lists. The project's
        three Android clients only name the app's signing certificates
        and are never sent.
     Apple's web button follows the same steps once BDR makes a Services ID
     with the same two return addresses. **The Services ID is ready**
     (BDR, 2026-12-18, ask 45.2): `com.litbible.web`, already in the
     service's `APPLE_CLIENT_IDS`, now has `litbible.net` and
     `beta2027.litbible.net` as its domains (`litbible.net` had never been
     added) and both pages' return addresses on each. **Both buttons come
     before the private beta's invites** (BVJ, 2026-12-18, under
     “Decisions”), step 6 included, with the beta address's two return
     addresses beside litbible.net's (`https://beta2027.litbible.net/account/`
     and `/delete-account/`), taken out after the launch. **Those are on
     both providers** (BDR, 2026-12-18, ask 45.2). **Nothing is left for
     the buttons**: steps 2 to 4 are done for both on Featherboa's branch,
     and step 5, the try, for each provider (2026-12-19). **BDR's new
     Apple key** came before production, and did: BDR's second key
     replaced the first on 2026-11-30 and was set in production on
     2026-12-18 (the service's README, `APPLE_PRIVATE_KEY`).
     **Android's Apple sign-in** (BVJ, 2026-11-30, under “Decisions”):
     a third return address on the Services ID,
     `https://litbible.net/app/sign-in/apple/` (BDR), and a small page at
     that path on the website (Claude, a PR). **The page is done**
     (2026-11-30, PR #753; `src/pages/CLAUDE.md`, “The apps' return
     address”): no script, noindex, and headers that keep Cloudflare's
     analytics off it and allow no request beyond its own stylesheet,
     fonts, and emblem. **The Services ID's third address is done** (BDR,
     2026-12-18, ask 45.2). Whether `assetlinks.json` needs a line still
     waits on Android's first device run.
   - **The spare key, built** (a Fable session; SK1 to SK5, below), with
     its secret typed by BVJ for each environment and two-step sign-in
     required of every member of the Cloudflare account (BVJ). **SK1 is
     written** (2026-11-29, the spec's draft 3), **SK2 is built**
     (2026-12-13, the reference and vectors version 5), **SK3 is
     built** (2026-12-13, the service, with the preview's secret set by
     BVJ), **SK4 is built** (2026-12-14, the website, behind the
     account pages' switch), **and SK5 is written** (2026-12-14, the
     pages' words at each setting); accounts are closed, so no reader can
     meet any of it.
     **Production's service key is made** (2026-12-18), with its one
     offline copy in the sealed instructions, as BVJ asked (2026-12-13;
     Phase 6, “Before launch”; `DISASTER-RECOVERY.md`, “Secrets”), so the
     secret is set in both environments. **Two-step sign-in is required
     of every member of the Cloudflare account** (2026-12-18): BVJ, the
     only member, signs in with a passkey on Windows and an authenticator
     app on a phone, its backup codes kept with the other two-step
     recovery codes (`DISASTER-RECOVERY.md`, “If the owner can't act”),
     and the account's enforcement is on, so anyone added later sets it
     up before joining. **Done 2026-12-18**, every part of this line.
   - **Someone can act if BVJ can't** (BVJ, 2026-11-30, under “Decisions”;
     `DISASTER-RECOVERY.md`, “If the owner can't act”). Three things:
     sealed instructions in the hands of the person BVJ named to act for
     them; a successor named on the GitHub account; and one dry run, in
     which that person and BDR follow the instructions without BVJ's help,
     up to the sign-in. The offline copy of production's service key goes
     in the instructions and nowhere else (BVJ, 2026-12-13, step SK3: no
     copy of the preview's, and one for the live version; Phase 6, “Before
     launch”). **The successor is named** (2026-12-18): BDR, on the
     `liberatingscripture` account, accepted the same day
     (`STUDY-DESK-FOR-THE-APPS.md`, ask 52). **The offline copy is in the
     instructions** (2026-12-18). The instructions as a whole and the dry
     run are not recorded as done.
   - **Fable's research on the lawyer questions**, its recommendations in
     the pages (BVJ, 2026-11-26; “The lawyer questions, for Fable,” below).
     **Researched** (2026-11-30, `STUDY-DESK-LEGAL-RESEARCH.md`): every
     question has its sources and one recommendation. Three of them change
     a recorded decision, and BVJ took the pick on each (2026-11-30).
     **The pages are written** (step SK5, 2026-12-14, below, with BVJ's
     answers under “Decisions”). What the research asks to be built, which
     words can't make true, is the next three lines and the apps' age
     category (`STUDY-DESK-FOR-THE-APPS.md`, ask 25.1). Apart from those,
     question 7's signed note is BVJ's own to do: BVJ chose “Version C”
     (2026-11-30, under “Decisions”), and it is drafted and not signed.
   - **A notice the service can put on a reader's devices** (BVJ,
     2026-12-14, step SK5's decision 4: build it before accounts open, as
     its own step; Fable's research, questions 9, 15, and 18). An account
     has no email address, so this is the only way to tell one reader
     something: that a court has demanded their account, that their
     account is suspended (with a refusal that says so by name), or that
     someone got into the service. Until 2026-12-16 the pages said what
     was true without it: `/privacy` made no promise to tell a reader of a
     demand and promised word of a break-in at the top of that page, and
     `/terms/` said only that we will look again if asked. **The fourth
     step strengthened those three sentences** (below). **Its
     design is written** (2026-12-14, a session of its own; now
     `STUDY-DESK-ENCRYPTION.md`, “The service's interface,” “A notice from
     the service”), starting from the apps' shape, a list of notices in
     `GET /account` and a request that says “shown”
     (`STUDY-DESK-FOR-THE-APPS.md`, the entry of 2026-11-30, “BDR confirms
     the legal research's points,” point 7). **BVJ took its nine picks
     as written that day** (the spec's “Still open,” 139 to 147; under
     “Decisions”), each for BDR to confirm. **What is left**, each a
     session and a pull request of its own, in order:
     1. BDR's word on the picks (`STUDY-DESK-FOR-THE-APPS.md`, ask 38).
        The interface freezes with the record format on 2026-12-22
        (tentatively 2026-12-24 until BVJ's answer of 2026-12-18), so the
        words are wanted settled by then. **BDR said
        yes to all nine as written, and to the words around a notice**
        (2026-12-15, ask 38.1). What each app does with a notice, and
        the freeze (38.2 and 38.3): iOS answered on 2026-12-16, with yes
        to the freeze, and Android on 2026-12-18, yes to it as built.
     2. The service: a migration, `notices` and `suspended` in
        `GET /account`, `POST /notices/shown`, the refusal `suspended`,
        the hourly run's sweep, and the script BVJ writes a notice with.
        **Built, 2026-12-15** (a session of its own; the spec's “Changed
        for the service's notice”), to the nine picks as BVJ took them,
        since BDR had answered none. **Merged 2026-12-16** (#896), on
        BDR's approval and BVJ's word: the preview has it, and migration
        `0006` is applied there (`STUDY-DESK-FOR-THE-APPS.md`, ask 39).
        **Eight readings it had to make** are the spec's “Still open,”
        148 to 155, each with a pick. **BVJ took all eight as written
        on 2026-12-15, and then approved a third reason for a demand's
        “afterward” sentence and a fourth name for a demand (154)**
        (under “Decisions”). **BDR said yes to all eight as written**
        (2026-12-16). **Then “Notebook” took its capital in a notice's
        words** (BVJ, 2026-12-16, at BDR's request; under “Decisions”).
        **Owed after it**: the script's first real use, on the preview,
        which is BVJ's (the service's `RUNBOOK.md`, 12, “The first
        time”), to the test account BDR names privately.
     3. The website: the connector reads the notices, the account page
        shows them, and syncing stops on `suspended` with the notice's
        words. **Built, 2026-12-16** (a session of its own; the spec's
        “A notice from the service,” the sentences marked “the website,
        as built,” and “Changed for the service's notice,” its last
        paragraph): the connector carries `notices` and `suspended` on
        its status and ends a pass in the stop `suspended` with the
        notice; the status line, the Notebook's notice bar, and the
        account page say a suspension in the notice's own words, with
        its reference and “Write to us,” and “Review” opens the account
        page; a suspended browser asks the account again every fifteen
        minutes and syncs on by itself once the suspension is lifted;
        the account page puts each notice not yet shown in front of the
        reader (the home, and the basics on a phone) with its link and
        “OK,” which sends the mark, keeps the id where the session may
        not yet, and lists the notices put away under “Notices from LIT
        Bible”; and a reading page says one line with “Review” and a
        dot on the header's account button. **Four readings it had to
        make** are the spec's “Still open,” 156 to 159, each with a
        pick; **BVJ took all four, and the website's own sentences, as
        written on 2026-12-16** (under “Decisions,” that day, the
        website's step), and each waits on BDR where it bears on an app
        (ask 40).
        Checked: `npm test`, `npm run check`, `npm run build`, and
        `npm run check:links`, and the flows against the service's own
        code (`test/desk-account-notices.test.js`,
        `test/desk-sync-suspended.test.js`); **not seen**: a notice on
        the deployed preview, which waits on the script's first real
        use (step 2's “Owed after it”) and BVJ's go-ahead for a run
        there. **Featherboa's copies take the same**, without editing
        `claude/featherboa-build` here: its `src/lib/desk-sync-engine.mjs`,
        `desk-sync-status.mjs`, and `desk-account-words.mjs`, its
        `src/scripts/desk/sync/` (the connector, the status line, the
        stopped and account notices, `notice-parts.js`, `sync-db.js`),
        its `src/scripts/desk/account/` (`page.js`, `notebook.js`, and
        the new `notices.js`), `src/styles/desk-sync.css` and
        `pages/account.css`, with `src/lib/desk-notice.mjs` and the five
        test files new here, drawn in Study's own look where the account
        page differs there (`SITE-FEATHERBOA.md`, “First visit, signing
        in, and sync”).
     4. The words: the three sentences strengthened, what is newly kept
        on `/privacy` and `/delete-account/`, and the two runbook steps
        in `DISASTER-RECOVERY.md` (the spec's “What the pages will say”
        quotes each as it was and as it is). **Written and merged,
        2026-12-16** (a session of its own; #902, by squash, on BVJ's
        word): `/privacy`
        promises word of a legal demand by a notice “unless a court or
        the law forbids it,” before handing anything over where it can
        and afterward where it can't, and a notice after a break-in once
        the service is safe to run; a new paragraph, “A notice from us,”
        says what a notice is, where it shows, and what it never asks;
        `/terms/` says a suspended account's devices say so, with the
        reason and how to write to us, and that an account is closed only
        after 30 days suspended, unless a court or the law requires it
        sooner; `/privacy` names what the service keeps (a notice, its
        words and when; the suspension and since when; the marks of
        notices shown) with how long, and what a syncing browser keeps in
        `lit-desk-sync` (the ids of notices shown and not yet marked, and
        which a page last said were waiting); `/delete-account/` lists
        the notices and the marks; `DISASTER-RECOVERY.md`'s demand gets
        the five points on when a notice is written, and the break-in a
        step for the notice once the service is safe to run. Both
        effective dates moved to 2026-12-17 (the day it merged, in UTC),
        each with “What changed” for 30 days. **BVJ took every sentence
        as written by merging it** (“merge with admin bypass,” 2026-12-16;
        under “Decisions,” that day, the words' step), the spec's “Still
        open,” 160, as picked, and `test/desk-notice-words.test.js` holds
        all three pages and the runbook to the words. Checked: `npm test`,
        `npm run check`, `npm run build`, `npm run check:links`, and the
        three pages seen from the branch's own build. **Featherboa's
        copies take the same**, without editing `claude/featherboa-build`
        here: its `src/pages/privacy.astro`, `terms.astro`, and
        `delete-account.astro` (its own, since #898, which write
        “Notebook” and “Study”), with `test/desk-notice-words.test.js`
        new here; `DISASTER-RECOVERY.md`, `src/pages/CLAUDE.md`,
        `src/scripts/desk/sync/CLAUDE.md`, the spec, and this file reach
        it with the next merge of `main`. The apps are told under ask 41
        (`STUDY-DESK-FOR-THE-APPS.md`): What's New, and that an app's
        sheet and its stop on `suspended` are what keep two of the
        sentences in an app.
     5. Each app's sheet (BDR).
     Built in the service and on the website, and promised on the pages:
     no app reads a notice yet.
     **Tried on the deployed preview, 2026-12-17** (BVJ, from
     `litbible.net` on a Windows computer, in Chrome and Edge, with real
     passkeys; Claude read the preview's database alone and ran
     `notice.mjs` only with `--dry-run`): an account made in Chrome;
     Edge joined by signing in, with no approval; “End-to-end encryption”
     turned on and off from Chrome, each told in Edge, which adopted the
     new key; then a `breach` notice, a suspension, its lift, “OK” on the
     account page (`POST /notices/shown`), and the notice removed, each
     written by BVJ with the script after telling BDR. The test account
     was deleted afterward (`DELETE /account`; its row gone). **BVJ's
     answers** (under “Decisions,” 2026-12-17): the breach notice's dot
     and line showed on the reading page, yes; the suspension's words,
     reference, and “Write to us” showed, yes; whether syncing resumed by
     itself after the lift, not seen (BVJ reloaded first; the service
     took rows again after the lift, from the reload or not). **The
     script's first real use was on BVJ's own test account**, not one BDR
     named (`RUNBOOK.md`, 12, “The first time”), so one on BDR's waits
     until an app shows notices; the service's README (“What is owed”)
     and its runbook still call the first use owed, and still write each
     use in “LSC's private papers,” which is now the “LIT Bible — Notices
     log” (under “Decisions,” 2026-12-17). Both are put right with the
     service's next change, since a change under
     `workers/notebook-service/` redeploys the preview. **Three faults,
     fixed in the change that recorded this** (`main`, for syncing):
     - **Edge was listed as “Chrome on Windows”** (the device's first
       name). Not found: Edge's own `navigator.userAgent` named Edge, with
       no override and no extension, and every path in the code names
       that line Edge. A device is now named by the browser's brand first
       (`navigator.userAgentData.brands`), its user agent line second
       (`deviceName`).
     - **“OK” on Edge's bar greyed and the bar stayed**, unanswerable
       (the bar for “End-to-end encryption” turned on). A rule in
       `desk.css` that drew the bar of choices as a grid outweighed
       `[hidden]`, so the bar its code had hidden stayed on screen. Fixed
       with `:not([hidden])`, a press now leaves its button usable,
       and a test holds every later rule for the bar to it.
     - **A page that left with a look at the notebook still open stalled
       the next page's notebook for about ten seconds in Edge** (found by
       the rig while chasing the second; Fable traced it): a versionless
       open aborted in its upgrade, the “open if it exists” the looks
       used. Each look now asks `indexedDB.databases()` first and opens
       nothing where the database isn't there (`holdsDatabase`).
     **And the dot shows on every page but the account's** (BVJ, the same
     day, from the try-out: under “Decisions”): a page that runs no sync
     shows the account button's dot from what the pages that sync kept,
     and the bar is unchanged.
     **And on production, late on 2026-12-18** (ask 49.2): BVJ wrote a
     `breach` notice marked as a test, and a suspension, to the test
     account BDR named, for iOS's sheet and its stop on `suspended`: the
     script's first use on production, and its first on an account BDR
     named. **iOS's sheet showed both on 2026-12-19**, marked both shown,
     and put the suspension in place of the syncing rows, and BVJ lifted
     the suspension and removed both notices the same day
     (`STUDY-DESK-FOR-THE-APPS.md`, “ask 49.2 done”). The ids go in the
     Notices log, never here. The service's README and runbook now record
     both uses and name the log, and the runbook carries the commands for
     such a test, with a last sentence that reads better than the test's
     (BDR's note; BVJ asked for better words, 2026-12-19).
   - **A changed policy, shown once to every signed-in reader** (BVJ,
     2026-11-30, C; both pages have promised it “once accounts are open”
     since step SK5). On the website's account page: **built,
     2026-12-16**, as a `policy` notice of the service's, shown as any
     notice is (the line above, step 3); its words name the day, so the
     page shows nothing of `effective` beside them. In the apps: ask
     25.5. **It rides the service's notice** (BVJ, 2026-12-14, the
     spec's “Still open,” 146; BDR confirmed, 2026-12-15), where step
     SK5 wrote it as each client's own. So what is left for it is each
     app's sheet, and BVJ writing the notice when a policy changes
     (the service's `RUNBOOK.md`, 12).
   - **Production's database is made in North America** (step SK5's
     decision 5). `/privacy` says the account's data is kept “on servers
     in North America,” which the command that makes the database has to
     make true. **The service's README, “Production,” step 2, carries the
     instruction since 2026-12-14**: a location hint for western or
     eastern North America, which names a region and which Cloudflare
     doesn't guarantee, or the `us` jurisdiction, which it does. **BVJ
     chose the `us` jurisdiction** (under “Decisions,” 2026-12-17, “iOS
     2.3's questions,” answer 1), and **it is done 2026-12-18**:
     production's database was made under it (the line on production,
     above, and the service's README, “Production,” step 2), so
     `/privacy`'s “servers in North America” is true.
   - **Audit 9's gates** (`STUDY-DESK-AUDIT-9.md`, “Findings by area,” the
     rows marked “gate”), each fixed or with its line above: SEC9-4 is the
     policy's, and LP9b-5 is Turnstile's.
   - **The private beta, on real devices, with nothing left from it that
     stops the opening** (all three; 4l). Not started.
   - **The opening change itself, last** (Claude, on BVJ's word; rule 11):
     the switch and its key, the words 4j wrote for “not open yet” and
     both pages' effective dates, `/delete-account/`'s box, the header,
     whether `/account/` stays noindex and whether `/delete-account/`
     rejoins the sitemap (DOC9-6), and the production service's origin in
     `SERVICES`.

   **The spare key (BDR's level 2), to be built by a Fable session** (BVJ,
   2026-11-26: “We're doing all the prep and will hand it to a Fable
   session to build.”). BVJ chose a spare key kept by the service by
   default, with “End-to-end encryption” as each reader's option, and took
   Claude's picks for the rest (under “Decisions,” 2026-11-26). It changes
   what steps 4a to 4h and 4j built, not the record format. **Nothing is
   built yet** (“Don't build yet”): this is the plan the building session
   starts from, written by the session that put the questions to BVJ. Each
   step is a pull request, in this order, and none merges without BVJ's
   go-ahead in that session:
   - **SK1. The spec's draft 3** (`STUDY-DESK-ENCRYPTION.md`). A third kind
     of holder, the service's, whose record the service can open with a
     secret of its own. Each choice gets a number under “Still open,” from
     94, with a pick, for BVJ and then BDR:
     - **How the service's holder is sealed.** Claude's lean: HPKE to a
       service public key whose private half is the Worker secret, named by
       a key id so the secret can be replaced; a device then seals the
       holder's record as it seals any, and never hands the service a key
       in the clear. The other way is a device sending the holder's private
       key for the service to wrap.
     - **The request that hands a signed-in session the key**, and what the
       service checks first (the account has the holder; how often).
     - **Setup under the default** (the service's holder, no recovery code,
       one quiet line about the option); **turning the option on** (the
       service's holder removed and the key changed, as removing any holder
       does, a recovery code made in the same step, and the reader's choice
       of “Follows my account” or “This device only”); **turning it off** (a
       device with the key adds the service's holder; the key doesn't
       change). “A notebook always has a holder” (11) counts the service's.
     - **What a stolen Apple or Google sign-in may do under the default.**
       Today it gets a session that can't open the notebook; with a spare
       key it can. Put it to BVJ with a pick before the draft is final: a
       wait before a device new to the account gets the spare key while
       the account's other devices are active (Apple's Stolen Device
       Protection uses an hour), a yes from one of those devices, or only
       the notice every device already gives (kept on 2026-11-26; the wait
       and the yes were not put to BVJ).
     - **The key proof, the seven-day wait, and removing a device**,
       rewritten for a session that can get the key by signing in.
     - **What this protects, and what the service holds, at each setting**;
       the decided list at the top; a section “Changed for the spare key.”
     It should land early enough for about three weeks of BDR's review
     before the freeze (December 24).
     **Written 2026-11-29**: draft 3, words only. Its choices are the
     spec's “Still open,” 94 to 110, each with a pick, and its “Changed for
     the spare key” lists what moved. The lean above is what it took (94).
     It found four things the plan didn't name, each with a number there:
     the service checks its own holder whenever one is written or kept at a
     change of key, since a default reader has no recovery code to fall
     back on (96); a session is handed the key only within ten minutes of
     signing in (97); the service keeps a record of each hand-over that the
     newcomer can't erase, since a session could otherwise join, read, and
     sign itself out unseen (98); and, with the key, a stolen sign-in could
     turn the option on and lock the reader out, so the pick is that a
     session new to the notebook can't make the changes that signing in
     again can't undo, for seven days, and can't get around that by
     removing the reader's devices or taking over their entries (101).
     **100 and 101 were put to BVJ that day, and BVJ took the pick for
     each** (under “Decisions,” 2026-11-29). The apps' entry is dated
     2026-11-29, with ask 24. **BVJ took the other picks as written on
     2026-11-30** (under “Decisions,” that day), all but 95's question of
     an offline copy, which is SK3's.
   - **SK2. The reference and the vectors, version 5**
     (`src/lib/desk-crypto.mjs`, `test/fixtures/notebook-crypto-vectors.json`):
     the service's holder sealed and opened, with its checks. With SK1 if
     small. **Not with SK1** (2026-11-29): it changes the reference, the
     builder, the vectors, and their tests together, so it is a pull
     request of its own. The spec's “The test vectors” says what version 5
     adds, and none of it waits on 100 or 101.
     **Built 2026-12-13**, with the sentences and the six vectors both
     apps asked for on draft 3 (`STUDY-DESK-FOR-THE-APPS.md`, ask 24).
     None of the six turned out to be SK3's. What to know from it:
     - **What was built.** The reference knows the third kind of holder:
       a client's one new seal (`sealServiceHolderRecord`), the service's
       four checks (`openServiceHolder`), the service key replaced
       (`moveServiceHolderRecord`), a device's checks of the keyring it is
       handed (`acceptHandOver`), and the setting read from the holder
       cards (`readHolderList`). Vectors version 5 has three new groups
       (`serviceHolder`, `handOver`, `holderList`), additions to
       `holderCard` and `openRefused`, and a second walkthrough, of a
       notebook under the default. **No case of version 4 changed**: four
       values that describe the file moved and everything else was added,
       checked value by value against the version 4 file.
     - **Nothing calls the new functions yet** but the builder and the
       test. SK3 builds the service's side to the same vectors, and SK4 is
       the website's first user.
     - **What was verified.** `npm test` and `npm run check` pass, and the
       notebook service's own suite passes unchanged, since it replays
       only the first walkthrough. The builder checks each new value
       against `node:crypto` as it makes it, and the test opens the
       service's holder's seal with `node:crypto`, from HPKE's key and
       nonce. With generated keys, what the reference seals to a service
       key it opens, and a private key that can't be read out works as
       the service's.
     - **What wasn't.** No published vector covers the new groups: they
       are the HPKE that version 1 already tested, under one new label.
       Nothing was run against the service, a page in a browser, or
       either app. The service's own rules (the ten minutes, `one_device`,
       `new_session`, `own_entry`, `was`) are words in the spec until SK3
       tests them.
     - **The spec changed where the code or the apps needed more than it
       said**: its “Changed in step SK2” lists 14 places, and each reading
       draft 3 didn't make is a pick under its “Still open,” 111 to 122.
       **BVJ took all twelve as written on 2026-12-13** (under “Decisions,”
       that day), and they wait on BDR. Four are in the vectors
       (111, 112, 113, and 122), so changing one is a new version of the
       file. The rest are sentences the apps asked for, which SK3 and SK4
       build to, so they are best settled before SK3 starts. The ones a
       reader could meet: a device that loses its key while signed in
       signs out, signs in, and is new to the notebook for a week (115);
       a session that is new can't make a recovery code inside a change
       of key either (119); and an app that meets a kind of holder it
       doesn't know asks for an update before it turns the option on
       (121).
     - **Left alone on purpose**: the merge vectors' tie rule (step 4d's
       note), which isn't SK2's. (**Done since**, 2026-12-18: merge
       vectors version 17.)
   - **SK3. The service** (`workers/notebook-service/`): the holder kind, a
     migration if a table needs one, the request, its limits, and tests.
     **The secret comes first**: BVJ types it at Wrangler's prompt for the
     preview, under the name SK1 chooses, before the pull request that
     lists it in `secrets.required` merges (a deploy fails without it, as
     with Turnstile). `DISASTER-RECOVERY.md` names it and says what losing
     it costs (readers who keep the default keep their devices' notebooks
     and lose the spare key; ask BVJ whether an offline copy is kept, and
     never see it). The service's README and `workers/CLAUDE.md` say who
     may use it (no person) and that no request or tool returns a reader's
     key except to that account's own session. **Its merge redeploys the
     preview BDR's apps build against, and a migration can't be rolled
     back**: say so in the pull request, and tell BDR first.
     **Built 2026-12-13.** What to know from it:
     - **What was built.** The third kind of holder, with the service's
       own writing of the four checks (`src/spare.js`), made wherever a
       request brings a service's holder or a change of key keeps one,
       before anything is stored. `POST /keyring/service`
       (`src/handover.js`): the keyring handed to a session that signed in
       within ten minutes, isn't open, and has asked for no other device,
       sealed to the key that device sent. The record of hand-overs (the
       20 newest, 90 days, in `GET /devices`). The session that is new to
       the notebook: seven days, the five things it can't do, `own_entry`,
       `was`, and a device that keeps its standing when a newcomer removes
       it. The hourly run moves spare keys to a new service key, three a
       run. `GET /sign-in` answers Apple and Google first. One migration,
       `0005`. A script that makes a service key and hands its private
       half to Wrangler unseen (`scripts/make-service-key.mjs`).
     - **The preview's secret is set, and no one saw it.** BVJ ran the
       script on 2026-12-13: `SERVICE_KEY_1`, checked by name. Its public
       half is in `wrangler.jsonc`, and the secret is in the preview's
       `secrets.required`. **BVJ, the same day, on 95's question of an
       offline copy: “No copy, but make sure it's noted in Phase 6 to
       create one for the live version.”** So the preview's key has no
       copy, and production's gets one when it is made (Phase 6, “Before
       launch”; under “Decisions,” that day).
     - **What was verified.** The service's own suite passes in workerd on
       a local D1 (2,687 tests, 225 of them in six new files): each check of each
       request in its order, the vectors' `serviceHolder` and `move`
       cases word for word, and the vectors' second walkthrough with its
       exact bytes. Each new guard was weakened in turn and a test failed
       each time. Both walkthroughs pass over HTTP against a local
       `wrangler dev` (15 of 15 steps), with the service's holder sealed
       by the website's reference. The root `npm test` and `npm run check`
       pass; the root suite runs this service's code in Node with the new
       migration.
     - **What wasn't** (as of the step; it has since run on Cloudflare,
       the last bullet here). Nothing has run on Cloudflare: the deploy that
       follows the merge is the first, and its walkthrough is the first
       proof that the secret BVJ set and the public half in the repository
       are a pair (they came from one run of the script, and the public
       half was copied from its output). How much CPU a hand-over costs
       there is not measured: its cryptography took 2.5 to 6 ms across
       runs in workerd on a laptop, against the 10 ms Workers Free allows
       a request, so the first hand-over on the preview is worth watching. No client has met any of it: the
       website's is SK4, and the apps' is BDR's. The ten minutes and the
       seven days were tested by moving dates in the database, never by
       waiting. Replacing a service key has never been done for real.
     - **The spec changed where the code needed more than it said**: its
       “Changed in step SK3,” and each reading is a pick under its “Still
       open,” 123 to 130. **BVJ took all eight on 2026-12-13, 129 with a
       change** (under “Decisions,” that day), and they wait on BDR. The
       ones a reader could meet: a broken service key answers “the
       service is having trouble,” never a fault of the reader's (123); a
       replaced notebook keeps its record of who was handed its key (129,
       where the step first deleted it and BVJ said to keep it); and a
       service key that is replaced moves three notebooks an hour on the
       free plan, so the old secret lingers about two weeks for each
       thousand default notebooks (130).
     - **What the merge does to the preview**: migration `0005` is applied
       for good; `GET /account`, `GET /devices`, and `GET /sign-in` answer
       with the new members and order; every session open that day is one
       that is never new; and nothing changes for a notebook with no spare
       key, which is every notebook there until a client makes one.
     - **BDR was told first, through the repository.** The apps' entry
       and its ask went to `main` ahead of the step, in a docs-only pull
       request of their own (#879; BVJ, 2026-12-13: “Yes, entry first”),
       since an entry inside the step's own pull request would have
       reached `main` only with the merge that changes the preview. The
       ask is 35 (it went out as 28 and was renumbered on 2026-12-14,
       since 28 to 34 are on Featherboa's branch). **The step's pull
       request (#878) waits on BDR's review and approval before it
       merges** (BVJ, 2026-12-13; `STUDY-DESK-FOR-THE-APPS.md`, the head
       of “Waiting to hear from the apps”).
     - **BDR approved #878 and said yes to 111 to 130 as written on
       2026-12-14** (129 with BVJ's change; #887, reviewed and merged
       that day at BVJ's word). Neither app needs the preview held.
     - **One correction came out of that review** (2026-12-14, at BVJ's
       word). The spec and the apps' entry said every hand-over from
       before a replacement is for a device on no list. One can be for a
       device that is on the list, since a device keeps its id while it
       keeps its keys. The service was right as built; the spec's
       sentence is corrected, a test holds the case, and both apps are
       asked to pick their words by whether the device is on the list
       (ask 35, added to).
     - **Merged and deployed on 2026-12-14** (#878, squash, at BVJ's word
       after BDR's approval). The workflow applied migration `0005`,
       deployed the preview, and ran the walkthrough against it: **15 of
       15 steps**, the six spare-key steps among them. So the secret BVJ
       set and the public half in the repository are a pair, and a
       hand-over fits within Workers Free's limit there, at least in
       those runs. **Still not measured**: how much CPU a hand-over uses
       there. **Still not done**: a client's first default notebook
       (SK4 and the apps), and replacing a service key for real.
     - **Left alone on purpose**: the website's pages and connector (SK4),
       every word a reader sees (SK5), and production, which has no
       service key.
   - **SK4. The website** (`src/scripts/desk/account/`, `sync/`): the
     connector takes the key from the service's holder after sign-in;
     setup makes the default, with one quiet line about the option; the
     account's home gets “End-to-end encryption,” on and off, with “Follows
     my account” and “This device only” inside it; the sign-in page puts
     Apple and Google first and keeps “Sign in with a passkey” as a quieter
     third (Apple and Google off until BDR's ids arrive, the spec's “Still
     open,” 90); the notices and the sign-out sentence follow; notebooks
     already set up on the preview count as having the option on.
     **Built 2026-12-14**, in a pull request (#885) that was stacked on
     SK3's (#878). That one merged first, the same day, and `main` was then
     merged into this one. What to know from it:
     - **What was built.** Setup that asks nothing: one button, the
       service's holder alone, no recovery code, and one quiet line that
       leads to setting up with the option on. A browser that signs in
       reads the holder list, asks for the keyring
       (`POST /keyring/service`), checks it with the reference's
       `acceptHandOver`, and joins; its reader sees “Opening your
       notebook…” and then their account. The setting is read from the
       holder cards (`readHolderList`), and the account's home has
       “End-to-end encryption,” on and off, with where the key lives
       inside it; “Add a device” says to sign in, with approval folded
       beneath; “Sign-ins that opened your notebook” lists the record
       under the devices. A session that is new to the notebook is told
       the day in place of each of the five things it can't do. The
       browser keeps the session that last opened the notebook (`was`),
       so one whose sign-in ran out comes back as the device it was. The
       notices, on the home and on the page being read: a sign-in that
       opened the notebook (with where to act on it), and the option
       turned on or off. Removing a device uses the spec's sentence (107)
       with the offer to turn the option on; signing out and deleting say
       what is true under the default. The sign-in screen puts Apple and
       Google first once their ids are set, with the passkey and “Create
       an account” as plain links, and carries one sentence above the
       buttons that links the Terms and the Privacy Policy (Fable's
       research, question 4), on `/delete-account/`'s box too. A dead
       spare key is replaced wherever the lists are read. `/privacy`'s
       storage paragraph names what a syncing browser newly keeps.
     - **What was verified.** `npm test` (5,240, 33 of them new in three
       files that run the model, the pages, and a reading page against
       the service's own code with the vectors' service key), `npm run
       check`, the build, and `npm run check:links`. **In a browser**:
       headless Chrome over the DevTools protocol, two devices with
       virtual passkeys (the second holding a copy of the first's, as a
       synced one is), the production build served from the branch's own
       `dist/`, and a local `wrangler dev` of the branch's service with
       the vectors' key. Seen there, with no error in either page: the
       sign-in screen; a new account and the default setup; the option's
       screen and back; the home; a second device signing in and joining
       with nothing asked (`GET /holders`, `POST /keyring/service`,
       `POST /devices`), and its home with the three notes and the
       delete box's; the first device's chapter page saying who opened
       the notebook, and its home with the notice and the record; the
       question that removes a device; the option turned on (the
       question, the code, two groups typed back) and off, each told on
       the other device; the second device removed, signed out, signed
       in again, and handed the key again; and, in a second walk, the
       option turned on with “Follows my account” (one more passkey
       prompt, a passkey holder), turned off, and the passkey left
       carrying the key stopped with no recovery code made. The local
       service's process tree was ended afterward and its port checked.
     - **What wasn't.** **Nothing has run against the deployed preview**:
       it had no spare key while this was built and checked (#878 merged
       later the same day), and it takes the website's calls from
       `litbible.net` and a dev server alone, so these pages meet it once
       they are on `main`, or from a dev server of this branch. Apple's
       and Google's buttons
       have never been drawn against the real providers (the website's
       ids are still unset): their order is tested with stand-ins. No
       real passkey, password manager, Safari, or Firefox. Tests alone,
       never a browser: a proof refused `own_entry`, an answer lost
       mid-join, the ten minutes and the seven days (dates were moved in
       the database, never waited for), and a dead spare key replaced.
       The local run doesn't send the site's headers, so the Content
       Security Policy never met these screens (the step adds no origin
       and no inline style). A phone's page was not looked at.
     - **Since seen on the deployed preview** (2026-12-17, BVJ, from
       `litbible.net` with real passkeys in Chrome and Edge on Windows;
       the notice's line under “Before accounts open”): setup asking
       nothing, a second browser joining by signing in, and the option
       turned on and off, each told in the other browser. Two faults came
       of it (a device's first name, and a bar that wouldn't close),
       fixed with the record.
     - **The spec changed where the code needed more than it said**: its
       “Changed in step SK4,” and each reading is a pick under its “Still
       open,” 131 to 138. **BVJ took all eight as written** (2026-12-14;
       “Decisions,” that day), and they now wait on BDR. The ones a reader could
       meet: a browser the service no longer knows as the device it was
       joins again as a new device, and its old entry stays on the list
       until the reader removes it (131); a dropped connection while
       joining costs no second sign-in (132); a spare key LIT lost is
       replaced the next time any of the reader's devices looks, with
       nothing said (133); a replacement is never announced as “turned
       off” (134); stopping a passkey that still carries the key makes no
       recovery code under the default (135); “Start a new notebook”
       isn't offered while signing in still opens the notebook (136);
       approving a device stays within reach under the default, one
       fold down (137); and a sign-in that takes the id of a device the
       reader removed is still told of (138).
     - **A second reader of the code found four faults before the push**
       (an Opus review of the diff against the service's code), each
       shown by a failing test first and then fixed: a hand-over to a
       device id that left the list and came back went untold on a device
       that remembered the id (138); a join whose answer was lost, taken
       up under another sign-in, asked the same thing forever (132); the
       keyring fetched to finish such a join skipped the check against
       one the browser already holds; and a browser that signed in again
       while still new drew the buttons the service would refuse. A fifth
       is a limit, written into 134: two changes of the setting between
       two reads are told by where they ended.
     - **Every new sentence is Claude's, and BVJ took them as written**
       (2026-12-14), each listed in the pull request with a pick where
       there was a choice. They follow the three
       rules in `desk-account-words.mjs`'s header: the option's name and
       its one description; nothing under the default that says “only
       you” or “we can't read it”; and the spec's own sentences as
       written. SK5 owns the final words.
     - **Two picks on `/privacy`**, taken with the sentences
       (`src/pages/CLAUDE.md`, rules 1, 4, and 5): the storage paragraph gained three clauses (the sign-in a
       browser last opened the notebook with; the sign-ins it has told
       its reader of; how the encryption was set when it last looked),
       and **the effective date was not moved**, since accounts are
       closed and SK5 rewrites the account parts and moves it then. The
       change files an issue on the LSC site's repository when it
       reaches `main`.
     - **For Featherboa** (#736, whose account pages are restyled): the
       new screens are built from the same parts as the old (`ui.js`), so
       what it carries over is its own changes to them: its button
       classes on the new buttons (one new kind, “plain,” a link-like
       button: `.account__button--plain`), three new classes
       (`.account__agree`, `.account__offer`, `.account__handed`), its
       capital “Notebook” in the new sentences, and its help page's
       address. `SITE-FEATHERBOA.md` already expects the “End-to-end
       encryption” section.
     - **Left alone on purpose**: every page SK5 owns (`/terms/`, the
       help page, the first-time card, the tour, the Settings tab, and
       `/privacy` beyond its storage paragraph), the service, and the
       Featherboa branch.
   - **SK5. The words**: `/privacy`, `/terms/`, the help page's “Ways to
     keep your notebook,” the first-time card, the tour, and the Settings
     tab, each true at each setting, with the sentence on legal demands.
     **After Fable's research on the lawyer questions** (below), whose
     recommendations are followed. A material change: the effective date
     moves and “What changed” is back for 30 days (`src/pages/CLAUDE.md`,
     rules 1 and 4).
     **Written 2026-12-14** (a Fable session; BVJ's answers are under
     “Decisions,” that date, step SK5). What it holds:
     - **The rule** (the research's question 16): a sentence about who
       can open a synced notebook names its setting or is true at both,
       and a summary describes the default first.
       `test/desk-spare-key-words.test.js` holds `/privacy`, `/terms/`,
       `/delete-account/`, the help page, the card, the tour, My
       Notebook's first line, and the account screens to it, and to the
       three names (the Liberating Scripture Collective, LIT Bible, LIT).
     - **`/privacy`**: the default and “End-to-end encryption” each
       described, with the default's limits said once (the software opens
       a spare key at three moments; who could in principle; a court;
       anyone who can sign in as the reader; a copy of the database opens
       nothing); what a notebook may reveal, and that the default rests on
       the reader's choice at setup; the fields draft 3 added to what the
       service keeps, and how long; a new section, “Legal demands”; a
       request answered within 30 days, why each thing is kept, where, and
       the regulator; word of a break-in; the apps' age range, in the
       future tense; C's promise for once accounts are open; a successor.
     - **`/terms/`**: who licenses the LIT and who publishes it; what we
       can read and recover, by setting; a second look at a closed
       account; who the limit on liability covers and what it doesn't
       reach; Oregon's courts and no others; a part that can't be
       enforced; a successor; C's promise.
     - **`/delete-account/`**, which the step didn't list and which said
       “a key we never have” (decision 8): four passages.
     - **The help page** (“Where your notebook is kept,” “An account,”
       “Stopping, or deleting an account”), **the first-time card's
       account line, the tour's “kept” step, and My Notebook's first
       line.** The last three can't know which setting a syncing browser
       has, so they name none and point to the account page. The Settings
       tab's own lines were true at both and are unchanged.
     - **The account screens**: setup's sentence says the service can open
       the notebook and that no person does (decision 2), and every SK4
       sentence that named the site says “LIT Bible.”
     - **A runbook**, `DISASTER-RECOVERY.md`, “When a legal demand
       arrives, or someone gets into the notebook service” (decision 7).
       `/privacy`'s promises are kept by a person following it, the count
       each January among them.
     - **Both effective dates moved**, each one constant (`EFFECTIVE`),
       with “What changed” for 30 days; `/privacy`'s lines of November 25
       and 26 stay beside it until 2026-12-26.
     - **Seen in a browser**, from the branch's own build: `/privacy`,
       `/terms/`, `/delete-account/`, and the help page. **Not seen
       drawn**: the setup screen's sentence, the card, and the tour, whose
       words the tests hold.
     - **Not built, and words can't make it true**: the service's notice
       and the one-time notice of a changed policy (both are lines of
       “Before accounts open,” above); the apps' age category (ask 25.1);
       the podcast players loading only on a press (the research's
       question 11); production's database and its location; and BVJ's
       signed note (question 7).
     - **For Featherboa** (#736): its own copies of the three pages, its
       help page (`src/pages/help.astro`), and its
       `desk-first-use.mjs`, `desk-reminder.mjs`, and
       `desk-account-words.mjs` need the same sentences and the three
       names; its first visit, its status lines, and Study's empty state
       take the rule above, with a syncing browser's line naming no
       setting; and the test comes with them. **Done** in Featherboa's
       merge (ab5b0301); what the merge left is its queue's Q382
       (2026-12-15). **Two later corrections from iOS go with them**
       (2026-12-15, `STUDY-DESK-FOR-THE-APPS.md`, ask 37): `/privacy`'s
       “Your reading position is not synced” ends “except where a
       bookmark you’ve set to follow your reading carries it,” and
       `/delete-account/`'s iPhone and iPad step reads “Delete Account.”
       Featherboa's pages take both in its merge of `main` at 967a0fe0.
   - **In every one**: a dated entry in `STUDY-DESK-FOR-THE-APPS.md` for
     what changes for the apps (the stores' forms change for readers who
     keep the default: Audit 9's decision 9, ask 21), and `npm test`, `npm
     run check`, `npm run check:links`, and the notebook service's own
     suite, as each applies.

   **The lawyer questions, for Fable** (BVJ, 2026-11-26, under
   “Decisions”). No lawyer is consulted for now. Fable researches each
   question thoroughly and its recommendation is followed, BVJ
   “acknowledging we understand that it can't give lawyer-level advice.” A
   recommendation that changes a page is built in SK5, and one for the apps
   goes to BDR in `STUDY-DESK-FOR-THE-APPS.md`. **The research is in
   `STUDY-DESK-LEGAL-RESEARCH.md`** (2026-11-30; research, not legal
   advice), by these numbers: for each, what the pages say now, what the
   sources say, one recommendation, and what it asks of SK5 or the apps.
   Its “Waiting on BVJ” holds the three that change a recorded decision
   (in 6 and 13, 8, and 15), each with its options; BVJ took the pick on
   all three on 2026-11-30 (“Decisions,” that date); its “What this asks to be built” lists
   what words alone can't make true. A question added later is researched
   there under its number. This is the one list, from step 4j's, Study
   Desk Audit 9's Appendix H, and the spare key; a new question gets a
   line here:
   1. **The minimum age's wording** (13, or older where a country's law
      says).
   2. **The paragraph limiting liability**: whether it reaches BDR and
      contractors, and the missing carve-out, indemnity, severability, and
      assignment clauses.
   3. **Governing law and the courts** (Oregon).
   4. **Assent**: whether the sign-in page's sentence is enough; the apps'
      sign-in, which shows no Terms line; and “using the account after a
      change means you accept.”
   5. **Whether a passkey's credential id is “personal data”** under
      Oregon's act.
   6. **The state app-store laws** (Texas, California, Utah, Louisiana;
      the apps', with BDR: ask 21.3).
   7. **Who licenses and who contracts**: the license on `/read` is in
      BVJ's name, and the Terms' party is the Collective.
   8. **Notice of a change** by a line on the page and in the apps alone,
      with two different periods.
   9. **Suspending or closing an account** with no notice or appeal, and
      the 90 days' carve-out for “a law.”
   10. **Sensitive data**, now that the service can open a default
       reader's notebook: whether notes that may reveal religious belief,
       sexuality, or abuse are sensitive data under Oregon's, Colorado's,
       and similar acts (and special-category data for readers in the EU),
       and what consent or notice that asks for.
   11. **The embedded players and Do Not Track.**
   12. **The worldwide “ask what we hold”**: no response time, no way to
       identify an account from a message, and for the EU no lawful basis,
       controller, transfer note, or complaint route.
   13. **Children**: “we don't knowingly collect” beside a parent's right
       to delete an account that can't be found.
   14. **Apple's standard license agreement** (which the Terms assume) and
       **Play's Families and target-audience rules** (with BDR).
   15. **Legal demands** (new with the spare key): what `/privacy` says
       about a demand for account data and for a notebook the service can
       open; whether LIT tells the reader when the law allows; and what
       “challenges demands that go too far” commits a volunteer project to.
   16. **What the pages may promise at each setting** (new): how to say
       that the service can open a default reader's notebook while no
       person does, so that no sentence promises more than is true.
   17. **The stores' forms at each setting** (new; BDR's, Audit 9's
       decision 9): how the notebook is declared for a reader who keeps the
       default, and for one with the option on. **Added 2026-12-17**
       (BDR's, for iOS 2.3's forms): what counts as “collected,” item by
       item, against everything `/privacy` says the service keeps, and
       whether User ID, Device ID, and Other User Content are enough.
   18. **A breach** (new, found in the research, 2026-11-29): what LIT
       owes readers if the service's secret or a default notebook is ever
       exposed, where Oregon's breach law would often ask nothing.
   19. **United States export rules for the encryption** (new,
       2026-12-17; BDR's): whether LSC owes a yearly self-classification
       report or any other filing for apps and a website that encrypt
       with standard algorithms, how App Store Connect's export questions
       and `ITSAppUsesNonExemptEncryption` are answered, and whether
       Google Play asks anything like them.
   20. **What Cloudflare keeps of each request** (new, found in the
       research, 2026-12-17): whether LIT Bible's own Cloudflare account
       can read the address and path of requests to the service and the
       site, for how long, and what `/privacy`'s “that count is all”
       should then say. BVJ looked the same day: it can, for a sample of
       requests, for 30 days, on the live site as well. The website's
       sentences were written into `/privacy` and approved by BVJ on
       2026-12-17, effective 2026-12-18 (`src/pages/CLAUDE.md`, rule 10);
       the apps' two are BDR's (ask 42.4).
   21. **Where the SBLGNT's credit goes** (new, 2026-11-29; answered).
       Fable's research: CC BY 4.0 asks for the credit wherever the
       adaptation is shared, in a way reasonable for the medium (§3(a)(1)
       and (2)), and a bare “License” link credits weakly; the reading
       page now reads on, so the notice at its end can be far from the
       text read, and Home quotes John 1:1 to 5 with no credit. BVJ:
       “Yes, send it.” Built (f50ab0f9): the notice's one sentence is in
       the band under every page's footer, beside BVJ's CC BY-NC-ND
       line, with “Source text and license” to the whole credit on
       /license; the notice at the end of the Read page and Study, and
       /license's whole credit, stay (`SITE-FEATHERBOA.md`, “Decided with
       the build plan”). Sources: CC BY 4.0 §3(a)(1) and (2); Creative
       Commons' FAQ on attribution and where it goes; its wiki's
       “Recommended practices for attribution”; sblgnt.com/license
       (archived 2026-10-27). Untested, and left as it is: whether a
       translation of a critical edition counts as Adapted Material; the
       site keeps its cautious reading that it does. Fable's research,
       not legal advice.

   **As it stood before 2026-11-23**: Starts once plan A or C is chosen and, if the Zoom
   wants plan A tested, the proofs (P1 to P3, now the spikes, paused
   2026-10-09) are in. Under both plans: a sync loop on 1a's merge engine, one source
   of truth at a time (C5), connection status and "Reconnect", edits queued
   while disconnected, the conflict screen, and enforcing the full content
   security policy, since the page will hold a credential to readers' notes
   (review finding 11). Plan A adds two connectors, iCloud (CloudKit JS) and
   Google Drive, each with its own sign-in, limits and testing against real
   accounts, and perhaps a token-only Worker for Google. Plan C (or B) adds the
   service on Cloudflare, account pages on every device (C1) and account
   basics (C20). Either way: one key and then the lock (C6, D5), the
   encryption choice (C19), and short share links (M14). Sized on 2026-10-07
   ("Sizing the website's side"): 12–15 sessions under C if BDR's side
   builds the service, 16–18 under A. Large.
5. **Fixes and experience** (BVJ, 2026-10-16). The desk's bugs, and what
   using it teaches: BVJ's own experience on the preview first, later the
   trusted readers given `?desk=on` and then released readers. Its home is
   `STUDY-DESK-FIXES.md` (IDs **E1** onward). It is numbered last
   because it is the phase that never finishes, not because it waits: a bug
   is fixed when it is found, in whichever phase's code it lives, and
   feedback that is really a feature goes to the phase it belongs to (or to
   version 2) and leaves the log with a pointer. What the phase itself
   holds is the pass over what has piled up: group the entries, find the
   patterns, and decide what a release needs fixed first. Size varies.
   **Taken into it on 2026-10-22: E9, bookmarks and ribbons become one
   feature** (BVJ). Built, it replaces B1's ribbons and B2's plain
   bookmarks with one thing, Bookmarks, and removes the Places section; it
   changes the `bookmark` and `place` record kinds, so it **touches the
   apps' sync** and BDR's Claude is told (see E9 and the 2026-10-22
   decision). Medium.
6. **Launch** (BVJ, 2026-11-08): what comes right before the launch, the
   launch itself, and what follows it. Gathered 2026-11-08 from this file,
   `STUDY-DESK-FIXES.md`, the audits and the desk's `CLAUDE.md`; anything
   found later that belongs at or near launch goes here too.

   **Three stages: invite-only preview, public beta, full launch** (BVJ,
   2026-11-09). The launch is not one step.
   1. **Invite-only preview, before launch.** The trusted readers below
      (`?desk=on`) test it. The Notebook carries the label **“preview”**
      while it lasts. **The testers use Featherboa's Cloudflare preview**
      (BVJ, 2026-12-02, "Before launch"), where Study is on for every
      computer with no `?desk=on`, and its badge already reads “Beta,” as
      the merge will publish it.
   2. **Public beta, the launch.** The stamp stops requiring the preview
      (the "At launch" list below) and every computer gets the desk, and
      the label changes from “preview” to **“beta”**. **The public beta
      does not wait for app syncing**: Phase 4 need not be ready.
   3. **Full launch, later.** The label goes and the desk is announced as
      finished only **when the apps are fully ready to sync**, so Phase 4
      gates this stage and no earlier one.

   **The new site and the desk launch together when Featherboa merges, by
   default** (BVJ, 2026-11-30, two messages that evening, amending that
   morning's “together, on the day sync launches”): “OK, since we're going
   to merge the PR when we're ready to launch, we can finish all the way
   through Phase 14 without deferring anything to Study Desk Phase 6. We
   will decide later whether to merge it and have featherboa go live
   shortly before launching the desk/Study and accounts or at the same time
   or in three stages, with each launching separately. Have that be what is
   recorded in Phase 6.” Then: “If we're going to wait to merge it instead
   of putting it behind a preview switch, can we have Phase 14 include
   turning on Study for all users as the public beta once the PR merges?
   that would make the site and Study launch together by default, without
   any extra step on my part.” So:
   - **Featherboa's pull request (#736) waits to merge until the launch**,
     and its merge is the launch: of the new site and, by default, the
     desk's public beta (stage 2), which Featherboa's Phase 14 builds into
     it, so the merge needs no other step of BVJ's. The desk opens whenever
     BVJ times the merge, not on the sync's day.
   - **Accounts open with the merge** (BVJ, the private beta's decision 3, 2026-12-18, which replaced
     "by their own change, with the merge or after it"; rule 11 of
     `src/scripts/desk/account/CLAUDE.md`), after "Before accounts open"
     above: Featherboa's branch has no account switch, so the merge opens
     them on litbible.net, the beta address having tested them live.
   - **Another staging stays BVJ's to choose later**: the new site shortly
     before the desk and accounts, all three at the same time, or three
     stages, each launching separately. Holding the desk back is the revert
     of Phase 14's commit that opens it, before the merge
     (`SITE-FEATHERBOA-BUILD.md`, Q375).

   ("Decisions," 2026-11-30, "The new site and the desk launch together
   when Featherboa merges.")

   **A way to give feedback in both labelled stages**: an invitation
   somewhere visible (where is open; the Notebook's Settings tab, the
   desk's title menu and the help page are the candidates) that opens the
   contact form, so a tester or a beta reader can report a problem or a
   wish. It builds on M12, "Tell us what's missing," and reports join
   `STUDY-DESK-FIXES.md` as before. To build before the preview opens:
   the label itself (one constant, so the change to “beta” is one edit),
   where it shows (the Notebook's tab and heading, the /desk title,
   /notebook and /sheets), and the invitation.
   **Built 2026-11-09 for the preview stage**: one constant, `DESK_STAGE`
   in `desk-first-use.mjs` ("preview"; the Notebook's badge, the invitation's
   words and the help page read it, so the change to "beta" is one edit, and
   the badge needs hiding when it goes), and one link, `FEEDBACK_HREF`
   (`/contact/?about=study-desk`, which starts the message "About the Study
   Desk: " so the inbox shows what it is about; the Worker is unchanged). It
   is in all three places BVJ chose: the title menu's last line, the foot of
   the Notebook's Settings tab (replacing "Tell us what's missing"), and the
   help page's "Send feedback" section. It opens in a new tab.

   **Before launch** (compared with Featherboa's launch list at BVJ's
   direction, 2026-12-02, and what it was missing added: “Update Study Desk
   phase 6 with anything it still needs from the Launch List. The one
   difference is that the full tester checklist and the friend tester
   checklist can come early because I'll have the testers use the cloudflare
   previews.”)
   - **The testers' two checklists, first.** The launch list had them right
     before the merge, because a tester saw the live site until then. The
     long one (“Study Desk Preview: Tester Checklist”) and the short one for
     friends (“Study Desk Preview: What to Try”) are Claude docs outside the
     repo, and both describe the screens before Featherboa, so a session
     rewrites them for the new ones once BVJ's answers to Checkpoint B are on
     the preview. What each has to say that it didn't:
     - **The address** is the branch's own,
       `https://claude-featherboa-build.litbible.pages.dev`, which each push
       updates, and never one commit's: a browser keeps a Notebook for each
       address. Study is on there for every computer, with nothing to switch
       on; a phone or a tablet has the site without it.
     - **What a tester keeps there stays there**, and litbible.net doesn't
       see it. To bring it along after the merge, back it up on the preview
       and restore it at litbible.net.
     - **Reports** come through Study's “Send feedback on the beta” (the
       sidebar's Help, the Notebook's menu, and the help page), which opens
       litbible.net's own contact form from any address
       (`FEEDBACK_HREF`, since 2026-12-02): a preview's copy of the form
       can't send, because the form's Worker answers only at litbible.net.
   - **What's new names new site features** (BVJ, 2026-11-08). **Review
     the drafts; don't build it from scratch** (BVJ, 2026-11-28, at
     Featherboa's Checkpoint A, `SITE-FEATHERBOA-BUILD.md`, Q3): Featherboa
     built `/whats-new`, its entries written by hand in
     `src/lib/whats-new.mjs` with no feed (`src/pages/CLAUDE.md`, "The What's
     New page"), and /release-notes keeps the text's changes. Its draft
     entries stay for now: the apps' (dated July 20, 2026, the day the site
     announced them; the stores' own date is BVJ's or BDR's) and the new
     site's (dated the launch, so February 10, 2027 until BVJ names the
     merge's day), with the Study entry Featherboa's Phase 13 drafts. This
     item is now to read them, reword or drop each, and confirm the dates.
     What follows is the brief from before it was built. Today
     `/release-notes` and its feed record only changes to the text
     (`text_updated`, `footnote_added`, `glossary_updated` and the rest,
     drawn from the content diff), so the Study Desk, the Sheets or a new
     header would never appear there, though header C's About menu
     describes the page as "Changes to the text and the site." To build
     before launch, so the desk's arrival is its first entry: a way to
     write a feature entry by hand (the automation can't see one in a
     diff), how it shows beside the text changes and in the page's kind
     filter, and whether it goes in the feed. **The apps read that feed**
     (`scripts/CLAUDE.md`, release-notes automation), so ask BDR before
     adding a kind to it; a site-only list beside it is the fallback.
     **Widened** (BVJ, 2026-11-12, in chat): “update the release notes /
     updates page to be responsive to the display settings font sizes and
     spacing AND design a section dedicated to website and LIT updates
     (other than textual changes, such as new apps or LSC events, etc.).”
     Two pieces, both before launch:
     - **The page follows the Display tray.** E110 (#562, the same day)
       gave its words `--reading-scale` and `--reading-leading-extra`.
       Left: the column is a fixed 720px (`.rn-page`), so a line holds
       fewer words at each step up, where the site's rule puts the width
       in `--ch` on the element that takes the size
       (`src/styles/CLAUDE.md`, the Display tray's rule 2); and the lede's
       `max-width: 56ch` uses the `ch` unit the site doesn't. Look at it
       at Extra large and Roomy, in all three faces, before building.
     - **A section of its own for news that isn't a change to the text**:
       the site's features (this bullet's first ask, the Study Desk
       first), the apps (a new app or a major version), and the
       Collective's events. Designed as a section, not entries mixed into
       the text's list; mock it for BVJ. The questions above still apply
       (entries written by hand, and the feed), with two more: the RSS
       feed is `/translation-updates.xml`, named for the text, so news
       needs its own feed or none; and the Collective has its own site,
       liberatingscripture.org, so decide whether its events are written
       here or drawn from there.
   - **Trusted readers first.** Phase 5 planned a round of trusted readers
     given `?desk=on` before release. Choose who and for how long; their
     reports go to `STUDY-DESK-FIXES.md` like BVJ's, through "Tell us
     what's missing" (M12) or directly. **They read on the Cloudflare
     preview** (BVJ, 2026-12-02, above), with the checklists.
   - **The rest of the real-device audit** (FA1-v): the Windows half is
     done (BA146 to BA153); a Mac with Safari, VoiceOver, two screens and a
     touchscreen computer remain. It needs BVJ's own machines. Featherboa
     adds what its build couldn't check (`SITE-FEATHERBOA-BUILD.md`, "What
     the build can't check"): an iPhone in Safari and an Android phone in
     Chrome, a printed chapter and a printed sheet, a shared sheet projected
     from a phone, and the five-reader test of the specimen. The preview
     serves for all of them.
   - **The install offer, in Chrome on BVJ's computer** (E225; headless
     Chrome can't show it): on Home and on a chapter, the address bar shows
     an install icon; installed, the window opens at Home and keeps every
     page of the site inside it, with no bar saying a page is out of its
     scope; neither a phone nor a tablet is offered it.
   - **BDR's review of what the website settled for the record format**
     (2026-11-10, at BVJ's direction): DI6-5 (a move no longer undoes a
     deletion, merge vectors version 7), the whole-sheet merge kept for
     version 1 (S12, Part 4), and GF8c-1's ceiling of 200 on a verse
     number. They bear on Phase 4's sync more than on the launch, but
     settle them before the format is frozen for syncing (2026-12-22;
     December 24, tentatively, until BVJ's answer of 2026-12-18). Two
     changes BVJ made since wait on BDR with them (2026-12-01,
     `STUDY-DESK-FOR-THE-APPS.md`): a bookmark has no name, and a
     collection's rule can match a highlight's color or a note's marker.
     **Done, 2026-12-18**: BDR kept DI6-5 and the ceiling of 200 (with
     each app also trimming a range to its chapter's last verse), the
     whole-sheet merge gave way to the part-by-part merge BDR confirmed
     (`sheetFormat` 2), a bookmark's name came back (BVJ, 2026-12-12;
     BDR, 2026-12-13), and BDR confirmed the collection's rule on
     2026-12-10 (`STUDY-DESK-FORMAT.md`, “Still open in this file”).
   - **Delete the hidden passage's branches** (N8; BVJ decided 2026-11-10
     not to include it, and the 2026-11-23 call dropped it from the website
     and both apps). **The code half of this item is done** (Phase 4's
     step 4d, 2026-11-24): `hidden` is out of `KINDS` and of `kindName`
     (`desk-store-core.mjs`), "Hidden passage" is out of `KIND_WORD`
     (`desk-export.mjs`), the tests treat a `hidden` record as a kind the
     website doesn't know, the desk's `CLAUDE.md` says so, and kind 3 is
     struck through in `STUDY-DESK-FORMAT.md`, which says what a client
     does with one it still meets. **What is left**: delete the branches
     `claude/desk-1d-hidden` and `claude/desk-1d-search`, local and on
     `origin` (both were still there on 2026-11-24). No `hidden` record
     was ever written (the feature was never switched on), so there is
     nothing to migrate or keep.
   - **An offline copy of the live service key** (BVJ, 2026-12-13, step
     SK3: “No copy, but make sure it's noted in Phase 6 to create one for
     the live version”). The spare key's secret on the preview has no copy
     outside Cloudflare. Production's is a new key of its own, **made with
     one offline copy, as it is made** (a Worker secret can't be read back
     afterward): `workers/notebook-service/README.md`, “Production,” step
     2a, has the command. The copy goes in the sealed instructions and
     nowhere else (`DISASTER-RECOVERY.md`, “If the owner can't act”), and
     no assistant is shown it. It comes before any reader's account, so it
     is also a line of Phase 4's “Before accounts open” (“The spare key,
     built”). **Done 2026-12-18**: made with `--offline-copy` as
     production's key was made, the copy in the sealed instructions
     (`DISASTER-RECOVERY.md`, “Secrets”).
   - **The announcement.** M12 decided on a line in the release notes and
     the newsletter at launch (the newsletter is written in Brevo; the
     release notes hold the text's changes alone, so the line is What's
     New's Study entry, above). Decide
     whether the site's one announcement popover, now the apps' launch,
     changes to the Study Desk for a while; it never shows over scripture
     (`src/components/CLAUDE.md`), and a desk announcement would have to
     skip phones and tablets, which never get the desk. **Decided** (BVJ,
     2026-12-04, Featherboa's Q479): the apps' window has left the page,
     and Study's takes the slot at launch. **The launch's words
     and times are decided here** (BVJ, 2026-11-28, at Featherboa's
     Checkpoint A, `SITE-FEATHERBOA-BUILD.md`, Q4 and Q5): the
     announcement window's words, the green band's and the header's news
     mark's set times, and Study's stage at launch ("beta," unless the
     opening and the sync land on the same day). By default the opening is
     Featherboa's merge (BVJ, 2026-11-30, that evening, above), so “beta”
     stands unless BVJ times the merge for the sync's day. What shows the
     words is built by Featherboa's Phase 14 (“without deferring anything
     to Study Desk Phase 6”), with no words or set times of its own, so
     these are needed before the merge; the band's place is built, and off
     (`LAUNCH_BAND`, `src/pages/index.astro`).
   - **/privacy names `lit-news-seen` with the first news entry** (BVJ,
     2026-11-28, at Featherboa's Checkpoint A, Q32). Opening a header menu
     that holds news keeps what was seen under that key, on the reader's
     device, once `src/lib/news.mjs` holds an entry; it holds none, so
     nothing is kept yet, and `test/news.test.js` fails if an entry goes in
     before /privacy names the key. BVJ words that line in this phase.
     **Worded** (BVJ, 2026-12-04, Featherboa's Q479), with the window's
     cookie, `lit_launch_study-opening`.
   - **The rest of /privacy's words, before the merge** (BVJ's; Featherboa's
     Q382, Q385, and Q294, answered “yes” on 2026-12-01: step SK5 takes
     them, and the policy's date moves once, with those words. If BVJ times
     the merge before SK5, these are written without it):
     - The Notebook's paragraph for a Study every computer has, a draft on
       the branch (the preview's key is gone from it); the line on how
       Study's panes are kept is BVJ's approved wording already (Q213, Q227).
     - A line naming the launch window's cookie, `lit_launch_` and the
       launch's name, which remembers that a reader closed the window; a test
       fails if the launch's words go in before /privacy names it.
     - The three keys of the Notebook's start (`lit-desk-panel`,
       `lit-desk-min`, and `lit-desk-start`), said once to be removed, and
       their lines dropped when `forgetStart`, which removes them, goes.
     - Whether all of this is a material change, which moves the date and
       says so at the top of the page for 30 days.
   - **Tell BDR that litbible.net/license is ready** for both apps to link
     (BDR, 2026-11-29: “We can point both apps to the new
     litbible.net/license as soon as we need it”). It is live with the
     merge; /read's old addresses for the terms forward to it, for installs
     not yet updated.
   - **Optional housekeeping**: move this file's settled phases into an
     archive file (Audit 3's note; it is read only by grep), and give the
     README a short "The Study Desk" section (launch item 10 names the
     README).

   **Right before the merge** (a session does these when BVJ says the day
   is here)
   - Merge `main` into the branch one last time, and run every check
     (`SITE-FEATHERBOA-BUILD.md`, "Checks," "Every phase").
   - The branch's last commit touches the release-notes skip file
     (`src/data/release-notes-skip.md`), saying why: the merge changes a doc
     in the chapters' folder, which starts the release-notes workflow, and a
     design is not a change to the text.
   - BVJ tags `main`'s last commit that has Read View ("At launch").

   **At launch** (Featherboa's merge, which by default opens the new site
   and the desk's public beta together, BVJ, 2026-11-30, that evening,
   above; accounts with it, the private beta's decision 3, 2026-12-18. **Featherboa's
   Phase 14 builds every step below into the merge**, the desk's list
   brought back from here that evening, and built (Featherboa's b181c26c
   and 9a2057bc; `src/scripts/desk/CLAUDE.md`, "The opening," says what
   the opening changed). What is left to do here is BVJ's: the words, and
   the day. Accounts' change is
   rule 11 in `src/scripts/desk/account/CLAUDE.md`, once "Before accounts
   open" above is done.)
   - **The new site and the desk go public**: Featherboa's merge, which
     BVJ times, with a merge commit, so each phase stays a unit for a later
     bisect. Both are live once Cloudflare Pages has built `main`.
   - **Expect a notice on the Collective's site's repository**
     (`apps-mirror-notify.yml`): the merge changes mirrored /apps files,
     which the Collective copies, and /privacy, which it reviews against its
     own by hand.
   - **/privacy's effective date moves to the launch day** (BVJ,
     2026-12-15; Featherboa's Q382), with one “What changed” line for what
     the launch changes in a reader's browser: Study on every computer,
     and the announcement's cookie (`lit_launch_study-opening`). Step SK5
     moved the date on `main` by itself (to 2026-12-15), ahead of
     Featherboa's own changes to the page, so the one move Featherboa's
     Q385 planned became two. `EFFECTIVE` in `privacy.astro`. **Not built.**
   - **The newsletter's line** (M12; BVJ writes it in Brevo).
   - **Accounts open** (rule 11, above), with the merge or after it.
   - **The desk's stage**: `DESK_STAGE` reads “beta” (the badge at the
     foot of Study's sidebar), or is emptied if no beta stage is left ("The
     announcement" above); with no stage the feedback line must read “Send
     feedback” (`FEEDBACK_LABEL`; Featherboa's Q261). **Built**
     (9a2057bc): “beta,” and an empty stage now reads “Send feedback” in
     Help, the Notebook's menu, and the help page (`feedbackLabel`, Q261).
   - The pre-paint stamp stops requiring the preview on a computer (phones
     and tablets stay without Study); `?desk=on`, `?desk=off` and
     `lit-desk-preview` retire, and `/privacy` drops the key. There is no
     opt-out of the desk; the place line's Notebook button, which replaced
     the Display tray's "Show the Notebook" in Featherboa's Phase 4, is the
     compromise. **Built** (9a2057bc); /privacy's paragraph is BVJ's since
     2026-12-15 (Featherboa's Q382 and Q385).
   - Every reader of the stamp works for every computer: `search-core.js`'s
     gates (Greek search, `greekSearchEnabled()`), `desk-gate.js`,
     `desk-frame.js`, the keyboard's `h`, the shared sheet's gate, and the
     layouts. The header's Study place, the place line's Notebook and
     "Study John 3," and Home's Study panel follow the stamp by themselves.
     The pages' preview copy goes. **Built** (9a2057bc); the Greek's
     search stays with Study, since a phone has no Greek tab (Featherboa's
     Q384).
   - Indexing for `/study` and its help (`/notebook`, `/sheets` and
     `/collections` stay noindex, since they forward to Study), the release
     notes, `llms.txt`, the README, and every "preview" in the docs.
     **Built** (9a2057bc): /study stays noindex and its help page is
     indexed (Featherboa's Q386); `llms.txt` and the README needed
     nothing.
   - **The launch's words and times** ("The announcement" above) **and
     what shows them**, which Featherboa's Phase 14 builds, the words and
     times BVJ's: the
     announcement window, Study's opening and the What's New page in one,
     under `src/components/CLAUDE.md`'s rules (one at a time, never on a
     session's first page or over scripture, once per reader); “Study ·
     New” spelled out on the header's Study menu for its set time; the
     front page's band for its set time (`LAUNCH_BAND`, built and off);
     and the What's New page's Study entry. The first news entry brings
     `/privacy`'s line on `lit-news-seen` ("Before launch"). **What
     shows them is built** (b181c26c), empty until BVJ's words.
   - A Notebook start stored as “Closed” becomes “As I left it,” once, and
     the code that still honors it goes (Featherboa's Q99). **Superseded**:
     the start retired with the Read page's three panes (BVJ, 2026-11-29).
   - "Before launch" checked: what is done, and what is still BVJ's or
     BDR's.
   - Re-measure the first stage's weight on `dist/john-3/` (14.6 KB
     gzipped on 2026-11-08), and the second's (Featherboa's Q303), at
     Featherboa's Checkpoint B. **Done** (2026-12-01): the first stage
     21.3 KB, the shell 164.3 KB with its styles (about 138 KB on
     2026-11-08), both loaded at once wherever the Read page's panes hold;
     measured again at the launch (`SITE-FEATHERBOA-BUILD.md`, “Progress”).
   - Tag `main`'s last commit that has Read View (8c) before the change
     that retires it for everyone: BVJ's, at the merge (Featherboa's run
     pushes no tags), `main`'s tip just before it. The retirement itself
     (the redirects, the `/read/[book].astro` rewrite, Continue reading's
     records, its code and docs) is built in Featherboa's Phase 4, which
     also replaced the 52 and 48 reading measures (C9) and header C, so all
     three go public with the new site.

   **After launch**
   - **The header on tablets**: tablets never get the stamp, so they keep
     Read, Learn, and About unless that changes (`src/scripts/desk/CLAUDE.md`,
     "The opening").
   - **Old links**: check Cloudflare for 404s and for `/read/<book>`
     traffic landing through the redirects in the first weeks.
   - **Phase 5 opens to everyone**: released readers' reports join the log,
     and the pass over what has piled up decides what is fixed first.
   - **Phase 4, sync with the apps**, follows on its own schedule; the apps
     announce sync once in their What's New (the Zoom's item 5).
     **Changed 2026-11-23**: the website's sync is aimed at February 10
     with the apps', and the three announce together ("Decisions",
     2026-11-23). How that sits with the stages above is open, for BVJ.
     **Phase 4 is also what ends the beta** (stage 3 above): the label
     comes off when the apps can sync. **BVJ, 2026-11-30**: the new site
     and the desk open on the sync's day too (above); **that evening**,
     by default with Featherboa's merge instead, whenever BVJ times it.

**Any time, independent of all of it**: both apps link to the license terms
(BDR's item 11: Android in 1.3, iOS in 2.0, 2.0.1 or 2.1). (/read opening
the terms when a link names them was on this list and shipped in PR #250.)
D7 is deferred indefinitely
(2026-10-11), so its public-domain part is no longer placed in phase 1c.

**Version 2: deferred and shelved** (BVJ, 2026-10-15). Nothing here is in
a phase of version 1's development. Each keeps its entry above, so it can
be revisited for version 2.

- **N2, notes that follow a word**: shelved 2026-10-15. The word pane
  proposed for 2c under D9 goes with it. Its record kind, `glossaryId`,
  is still in the format draft (see the open questions below).
- **H2 with C23, concept marks saved as a rule**: shelved 2026-10-15. Its
  record kind, `markRule`, is in the format draft too.
- **M4, a word study in one click**: shelved 2026-10-15.
- **N5, a history with a passage**: placed in version 2 (BVJ, 2026-10-15).
- **B2, bookmarks that remember why**: shelved 2026-10-15 (BVJ: "sounds like
  a note"; "maybe shelve it"). Plain bookmarks, with their optional label,
  stay as built in 1c. The `bookmark` kind's `from` field is in the format
  draft, to be decided with the other reserved kinds.
- **M10, where you already look.** Shelved 2026-10-15 (BVJ) and not in the tree. As
  built on `claude/desk-2a-m10`:
    - `/release-notes`: a "Verses in my notebook" checkbox, only with
      the preview on and only for a reader with a mark on a verse
      (`desk/release-notes-filter.js`, loaded by `desk-gate.js` on
      `[data-release-notes]`). `release-notes.js` knows nothing of the
      notebook: any `input[data-rn-flag="x"]` in its form filters on a
      row's `data-rn-x`. The notebook is read read-only
      (`desk/readonly-notebook.js`, shared with the notebook search),
      so the page never creates the database.
    - `/glossary`: "My notes on this term" under an entry, for notes on
      verses whose quoted words contain the rendering printed in a
      verse the entry lists (`src/lib/desk-term-notes.mjs`,
      `desk/term-notes.js`). Whole-verse notes don't count. The words
      come from the page's own "Where it appears" links, which carry
      `data-words` where the printed words differ from the rendering's
      label (about 1,450 attributes, for every reader).
    - Go deeper: a "Your notes here" row (`src/lib/desk-go-deeper.mjs`,
      `desk/go-deeper-notes.js`) with the reader's notes on the
      glossary entries and articles the section lists, and notes
      elsewhere citing this chapter (N4). Its look restates
      GoDeeper.astro's scoped styles in desk.css.
    - Both follow "My notes" and "Hide my notes". The reader's words
      there use a new indigo token, `--desk-mine` (desk.css), the
      first use of principle 3's colour.
    - To bring it back: cherry-pick b1c461a from the branch and
      restore the filter's
      hunks of 75795bd (`release-notes-filter.js`, `desk-gate.js`,
      `release-notes.js`, `release-notes.astro`, and
      `notebookChangeKeys` in `desk-whats-new-view.mjs`).
- **1g, an interleaf for the Greek**: shelved 2026-10-13. Its Greek pane is
  version 1 instead, in /desk's phase 3 (D9, BVJ 2026-10-15). An
  interlinear-style interleaf, with the Greek under the LIT and readers'
  own notes on it, is version 2.
- **1e, the licensed translations, D7, and the Versions tab**: deferred
  indefinitely 2026-10-11.
- **Word families, and E6 (search a word family)**: deferred indefinitely
  2026-10-13; E6 added to this list by BVJ, 2026-11-03. E6 keeps its entry
  above, with the two things to settle (where the families come from, how
  a reader asks for it), so it can be revisited for version 2.
- **N7, the interleaf**: set aside 2026-10-13.
- **D4, pop the notebook out** (was phase 3l): deferred 2026-10-21 (BVJ),
  to be revisited for version 2. /desk's panes already cover most of its
  job.
- **The desk on large tablets and foldables**: for version 2 (BVJ,
  2026-10-28, while FA1-q fixed BA26). Version 1 stays on computers only
  (ground rule 1), with tablets kept out even in desktop site mode. BVJ
  “wouldn't be sad” if a tablet or an unfolded foldable could opt in, since
  the problem is a phone's small screen, not a portable device. The likely
  shape: gate the desk on the screen's size and the reader's choice, apart
  from `isAppPlatform`, which should keep treating tablets as tablets for
  the app QR code and the share sheet. It would need touch work and
  real-device checks, since the desk was built for a mouse. **Dropped**
  (BVJ, 2026-11-27, of the next design's proposal 26: “just use the
  apps!”): tablets and foldables use the apps, as phones do, and no tablet
  version is planned (`SITE-FEATHERBOA.md`, "Small screens").
- **N11, notes on glossary entries and articles**: out of version 1 (BVJ,
  2026-10-29; "maybe v2"). Built provisionally on the preview 2026-10-08,
  and switched off on the preview's glossary and article pages
  2026-10-29 (`PROSE_NOTES` in `src/scripts/desk/note-sources.js`), with
  the code kept for version 2 and readers' existing notes kept and
  listed. The format keeps its description for version 2.
- **Reading places that sync** (the format's kind 5): not in version 1
  (BVJ, 2026-10-29; "maybe in v2"). Each device keeps its own "Continue
  reading".
- **D11, cross-references of the LIT's own, with Gospel parallels**: version
  2 (BVJ, 2026-10-30). It continues from the lit-xref repository; D11
  lists what is there and what to fix first.
- **D12, a link to the verse in a manuscript**: version 2 (BVJ,
  2026-10-30).
- **D10's second part, the Greek and the Hebrew shown in the desk**:
  version 2 (BVJ, 2026-10-30). Its first part, a link, is version 1.
- **A series of sheets** (Audit 5, section D, #10): several sheets shared
  or saved as one link or file. Version 2 (BVJ, 2026-11-08).
- **Start a sheet from a passage, with a finished example per template**
  (Audit 5, section D, #11). Version 2 (BVJ, 2026-11-08).
- **A video or podcast session template** (Audit 5, section D, #3): a sheet
  built around a video lesson, or around a Found in Translation episode.
  Version 2 (BVJ, 2026-11-08).
- **Labels on questions (Open, Consider, Apply) and a starter set of
  questions per template** (Audit 5, section D, #5). Version 2 (BVJ,
  2026-11-08).
- **Merging sheets**: one sheet's parts brought into another, or several
  sheets combined into one. Version 2 (BVJ, 2026-11-18). It came up with
  D13, Collections: making a sheet from a collection skips the sheets in it
  rather than copying their parts, since a copy brings leader-only parts,
  minutes and blanks along, can repeat a passage, can pass the 300-part
  limit, and doesn't follow later edits to the original.
- **Notes, bookmarks, and highlights on the Greek text, and Greek passages
  in collections and on sheets**: version 2 (BVJ, 2026-11-21; sheets
  2026-11-30). Today a reader's notes, bookmarks and highlights are made on
  the LIT's text; the Greek tab and pane show the SBLGNT but take none of
  them. Claude's reading, for BVJ to change:
    - It continues 1g's "Notes on the Greek": the Greek pane itself is
      version 1 (D9), and the reader's own marks on it were left for
      version 2 there. Those anchors were sketched as {book, chapter, verse,
      word number, form}, with a span allowed (πίστις Χριστοῦ). The SBLGNT
      doesn't change, so they never drift and never need a change notice.
    - Notes are the sketched case; bookmarks and highlights need the same
      anchor, and the questions are how a highlight is drawn on a word that
      is a button (the Greek tab's words are), and how the marks show in the
      LIT pane's margin and in My Notes, since a Greek note has no LIT words
      to hang on.
    - It is a change to STUDY-DESK-FORMAT.md, so **BDR's Claude reviews it
      first**; the apps keep kinds and anchors they don't know (principle
      6). John 7:53–8:11 and Romans 16:25–27 need the source label that 1g
      records.
    - **Greek passages in collections** moved here from E217 (BVJ,
      2026-11-21: sheets stay in Phase 5, collections are version 2;
      sheets followed on 2026-11-30, below). A
      collection's “Passage…” member is the LIT's whole verses, so the
      Greek needs a member type or a flag on it: a change to the collection
      record (kind 12) in STUDY-DESK-FORMAT.md, which BDR's Claude reviews
      first. Questions: the rule that two passages on the same verses are
      never added needs an answer for the LIT and the Greek of one verse;
      “Make a sheet” from a collection should carry a Greek passage along,
      which leans on E217's sheet part, so E217 comes first; and where it is
      added from (the Greek tab's selection and verse menu, and Add ▾'s
      “Passage…”).
    - **Greek passages on sheets** (E217) followed on 2026-11-30 (BVJ:
      “I think the Greek on sheets can wait until V2”), so both halves are here. It holds whole verses
      and probably needs none of the word anchors above; its questions are
      in E217 (`STUDY-DESK-FIXES.md`).
    - **A smaller form of the notes part may come into version 1** (BVJ,
      2026-11-23; not yet decided): a note started from the Greek tab or
      pane is an ordinary note on its verse, with the selected Greek put
      into its body. It needs no anchor to a Greek word and no change to
      the format ("Decisions", 2026-11-23). Notes anchored to Greek words,
      and bookmarks and highlights on the Greek, stay here.

**Still open, for BVJ:**
- **Which phase takes D10's version 1 part, a link to the Septuagint in
  English** (BVJ, 2026-10-30): not yet placed. E23, the fix it builds on,
  is in phase 5's log.
- ~~**N8, the hidden passage**: undecided until the Zoom (BVJ, 2026-10-15).~~
  **Decided 2026-11-10: not included** (BVJ), open to discussion if BDR
  really wants it; its code is deleted before launch (Phase 6). See
  "Decisions", 2026-11-10.
- **Whether `glossaryId` (N2) and `markRule` (H2) stay in the format as
  reserved kinds**: can be decided later, when version 2 is planned. The
  format keeps kinds it doesn't know either way, so the freeze doesn't
  depend on it.

**What changed from the first order of work** (2026-10-01, PR #262):
- Phase 0's "before any code" became "freeze the format before anything
  syncs".
- Phase 1 was split into 1a to 1d, and the Greek and Hebrew fonts moved to
  phase 0's choices.
- N8 (the hidden passage) wasn't placed in any phase; it is now in 1d. D8,
  the tutorial, was added there too.
- The notebook file (D1) was split: export and import in 1d, live saving
  after T3 is decided.
- The core of N3 moved from phase 2 into phase 1.
- Phase 4 was rewritten for plans A and B. Its "keep the blur off the apps
  until they honor it" (C7) is probably moot, since both apps committed to
  honor N8 in their first synced release (R6, A-R9).

## S12. Editing on the Sheets page, and the ways in (planned 2026-11-08)

**Steps 0 to 5 built** (2026-11-08; planned
the same day, BVJ: "Plan it but don't start building yet"). BVJ asked three things the same day:

- Could a sheet be worked on at `/sheets` itself, outside the desk, "much like
  search is its own page, but also works in the desk"?
- How would people get to the Sheets page from elsewhere on the site? That
  may change how the site's navigation is organized, and "the current setup
  is getting crowded."
- With two tabs open on one sheet, either update each tab at once with the
  other's edits, or ask ("this sheet is being edited in another tab: overwrite
  it or duplicate it?").

BVJ's decisions on it are at the end. The work comes after the move of the Sheets
code into `src/scripts/desk/sheets/` with its own CLAUDE.md (BVJ, 2026-11-08,
option 1), which goes first (done 2026-11-08: `src/scripts/desk/sheets/`).

### Where things stand

- **`/sheets` never edits** (CLAUDE.md, desk rule 19). It lists the reader's
  sheets and shows, prints, copies, saves, presents and shares one. Editing is
  the Sheets pane on `/desk`, reached by "Edit on the Study Desk".
- **The ways into `/sheets` today**: the notebook page's list (under "Other
  items"), the Sheets pane's "Print or share…" and "Present…", and a shared
  link. `/search`'s "Make a sheet of these verses" opens the new sheet on
  `/desk`, not `/sheets`. Nothing in the header, the Notebook panel or the
  verse menu leads there. "Add to sheet" is only in `/desk`'s LIT pane.
- **The header**, at 1101px and wider: About, Commitments, Glossary, Podcast,
  Articles, then Read Now with search, Aa and (on the home page only, with
  the desk on) Study Desk under it. The phone menu has the same links plus
  Support. The footer has 13. The desk adds four pages (`/desk`, `/notebook`,
  `/sheets`, `/desk/help`), and only `/desk` is linked from a page's chrome:
  the home page's header link, the scripture toolbar's pill and `/read`'s pill.

### Part 1: the editor on `/sheets`

**Search is the pattern.** Its rules live in shared modules
(`search-core.js`), and `/search` and the Search pane are two surfaces over
them. The Sheets pane's editor would become one module that either fills a
pane on `/desk` or fills the `/sheets` page.

1. **Separate the editor from the pane.** What only a pane has becomes
   something the host passes in, as the Notebook's tabs take a `source` and an
   `idSuffix` to work as panes: which sheet the pane holds (`setPaneSheet`),
   being the target of "Add to sheet" from other panes (`addTarget`,
   `onAddTarget`), `showSheet`'s `keep`, and `desk:sheet-new` naming a pane.
   Nothing a reader sees changes in this step.
2. **`/sheets/?id=<id>` opens as now** (BVJ, 2026-11-08, decision 1): the
   leader's or participant's version, to print, copy, save, present or share.
   An **"Edit"** button beside them turns the page into the editor, and "Edit
   on the Study Desk" stays beside it for the fuller workspace. `/sheets/`
   gains "New sheet…" with the templates. A shared link stays read only until
   "Import into my notebook", as now. The editor's code loads only when Edit
   is pressed (a dynamic import), so the page stays light for printing and
   presenting.
3. **What the page lacks next to `/desk`**: no LIT pane to drag from, no
   Search pane, no My Notes beside the sheet. Passages come in through the
   reading part's reference form and "From my notes…", which both exist, and
   from "Add to sheet" on chapter pages (Part 2). "Open on the Study Desk"
   stays for the fuller workspace.
4. **What has to hold**: every change through `store.change` over the record
   as read (`planSheetChange`), the `pagehide` save (BA72), Ctrl+Z and the
   undo bar (`history.js` on the page), the inline script keeping a shared
   fragment off the server, and the desktop-only rule.
5. **What changes in the docs**: rule 19's "never writes a record", the Routes
   row ("Never edits."), the help page's sentence, and the "Launching" list if
   the header changes.

### Part 2: the ways in

By where a reader is when they want a sheet:

1. **The header**: the header's own "Study Desk" link (beside Aa, on the home
   page alone, opening plain `/desk/`) becomes a small menu, shown on every
   page with the desk on: Study Desk, My sheets, My notebook, Help. Phones
   never get it, as now. On a chapter or an introduction its "Study Desk"
   item carries the page's `?place=` (and `&intro=`), as the toolbar's pill
   does, so the two never disagree. **The other ways into the desk are
   untouched**: the scripture toolbar's "Open in Study Desk" pill, `/read`'s
   pill and the Notebook panel's lamp link. With C chosen (Part 3), this menu
   is the header's Study group.
2. **The Notebook panel's Settings tab** gains "My sheets" beside "Open the
   notebook page." My Notes keeps listing no sheets (BVJ, 2026-11-07).
3. **The verse menu and the selection panel on chapter pages** gain "Add to
   sheet ▸" in the "My Notebook" row, as `/desk`'s LIT pane has it: the recent
   sheets and "New sheet…". It adds without leaving the page, and the undo bar
   offers "Open the sheet" (BVJ, 2026-11-08, decision 3: yes).
4. **A sheet made from a search opens where the search was** (BVJ,
   2026-11-08, decision 4): from the `/search` page, on `/sheets`; from the
   Search pane on `/desk`, in a Sheets pane there, as now.
5. **`/notebook`** lists sheets in a section of their own, with "New sheet…",
   instead of under "Other items".
6. **Each home offers the other**: the Sheets pane on `/desk` gains "Open on
   its own page", and `/sheets` keeps "Edit on the Study Desk" (BVJ,
   2026-11-08).

### Part 3: the site's navigation

The header holds five links, Read Now and three icons, and the desk brings
four pages more. Three ways to go, smallest first:

- **A. Change only the Study Desk link**: it becomes Part 2's menu and shows
  on every page. The other links stay as they are. It fits the room under
  Read Now that the link already uses.
- **B. Move what readers rarely open out of the header**, Commitments say, to
  About and the footer, as Support already is. Check Cloudflare's **page
  views** for each page first, not its visits (CLAUDE.md, "Don't measure Read
  View with Cloudflare's Visits view"; most of these pages are reached from
  inside the site too).
- **C. Group the header into a few menus**: Read (Read Now, Continue
  reading), Learn (Glossary, Articles, Podcast), Study (Study Desk, My sheets,
  My notebook) and About (About, Commitments, the collective, Support,
  Contact). Clearest once the desk is released, but every link sits one press
  deeper, and the header menus need the keyboard and screen-reader work the
  desk's menus already have. The phone menu, the no-JS fallback row and the
  footer would all change with it.

**Mock-ups of all three come before a decision** (BVJ, 2026-11-08). BVJ
leans to C, which raises how the phone menu works with grouped menus (or
whether it can), and what a computer gets in a narrowed browser window, where
the header already folds into the phone menu below 1101px. The mock-ups
(https://claude.ai/artifact/M8f7SdWTmdUBUj7PVxBKLN, private to BVJ) draw each
version with the site's own header styles at 1280px, 960px (half a large
monitor), 683px (half a laptop) and a phone, live, with their menus open. What
they show for C: three short menus need about 735px, so the whole header
holds down to 760px instead of folding at 1101px, and below that the phone
menu shows the same groups under headings, so no menu nests inside another.

**C is the direction** (BVJ, 2026-11-08, after the mock-ups: "Not gonna lie,
I like C"). Details to settle when it is built, each shown in the mock-ups as
a first guess:

- What each group holds. The mock-ups put What's new (now only in the footer)
  in About, and keep Commitments there rather than dropping it.
- Group names: Learn, Study and About.
- Whether a group's items carry a one-line description, as the mock-ups' Learn
  and Study menus do.
- Read Now stays a button of its own, outside the groups. "Continue reading"
  stays where it is (the phone menu, the home page, /read).
- The no-JS fallback row under 1101px (a plain list of every link, since a
  menu needs JS) and the footer's list.
- The header menus get the keyboard and screen-reader behavior every desk menu
  has (`src/scripts/CLAUDE.md`, "One set of actions, two ways in": the arrow
  keys, Home and End, Escape, `aria-expanded`), and a hover rule decided then.
- **It ships behind the desk's own preview gate** (BVJ, 2026-11-08: "the same
  gate"): with `html[data-desk="on"]` a computer gets C's header, Study group
  included, and without it today's header, both in the markup and chosen by
  CSS from the pre-paint stamp, so nothing flashes. It launches with the desk
  (add it to "Launching" in `src/scripts/desk/CLAUDE.md`). **The phone menu's
  groups go live for everyone early** (BVJ: "Having just the part change on
  mobile early is ok"), since phones never get the gate: the menu button's
  menu shows Learn and About under headings, with no Study group, on phones and
  in any window narrow enough to use it, while a computer's full header stays
  as it is until launch.

### Part 4: two tabs on one sheet

**Most of BVJ's first option already exists.** Every change applies to the
sheet as read in its own write (`planSheetChange`, BA129), tabs tell each
other through the store's BroadcastChannel, and the Sheets pane redraws every
part changed elsewhere except the one being typed in. So edits to different
parts in two tabs both keep, and a part added, moved or deleted in one tab
shows in the other within a moment.

**The gap is one part typed in from both tabs.** Each save writes that whole
part's text, so the later one replaces the other's words, and since the tab
being typed in never redraws that part, nothing says so.

- **Option 1, live both ways**, finished by a line on that part when its saved
  text moves under the reader: "Changed in another tab. Show that version /
  Keep mine." Merging two people's typing into one part letter by letter
  would take a text-merging engine, which one reader with two tabs doesn't
  need.
- **Option 2, a question on opening**: "This sheet is open in another tab."
  It needs each tab to announce itself (as present mode's windows do with
  `hello` and `bye`) and a heartbeat, since a tab that crashes never says
  goodbye. "Overwrite" wouldn't be needed as such, since saves are per part,
  so the choices would be "Edit here too", "Make a copy" and "Cancel".

**Decided: option 1 with that line, and a question when a second tab starts
editing** (BVJ, 2026-11-08). When a sheet's editor opens (a Sheets pane on
`/desk`, or Edit on `/sheets`) while another tab is editing the same sheet,
it asks before it shows the editor: "This sheet is already open in another
tab. Continue here?", with Continue and Cancel. Cancel leaves the page as it
was (the list in a pane, the versions on `/sheets`). Continuing gives two
live tabs, kept in step as above. Only editing counts: a tab printing or
presenting the sheet doesn't ask or get asked. That needs each editing tab to
announce itself on a channel per sheet (present mode's `hello` and `bye`) and
a heartbeat, since a tab that crashes never says `bye`, and a tab that has
been in the background a long time may answer late, so the question waits
briefly for answers and asks nothing when none comes. Phase 4's sync meets the same problem across devices: the merge keeps
the newer copy of a whole sheet (`desk-merge.mjs`), so ask BDR whether the
apps want a sheet merged part by part before this is built.

### Decisions (BVJ, 2026-11-08)

1. `/sheets/?id=` opens as now, with an Edit button.
2. The header: C, the links grouped into Learn, Study and About, chosen after
   mock-ups of A, B and C (Part 3).
3. "Add to sheet ▸" on chapter pages: yes.
4. A sheet made from a search opens where the search was; each home offers
   the other.
5. Two tabs: live both ways, the line on a part changed elsewhere, and the
   question when a second tab starts editing.

### Order of work

0. Move the Sheets code and give it its own CLAUDE.md (agreed).
1. Separate the editor from the pane (no visible change; done 2026-11-08:
   `sheets/sheet-editor.js`, which `sheet-pane.js` wraps).
2. The editor on `/sheets` (done 2026-11-08: Edit and New sheet… load
   `sheets/sheet-page-edit.js`, the editor's second host; Done and "‹ All
   sheets" return to the page's own views).
3. Two tabs: the line, and the question on opening (done 2026-11-08:
   `src/lib/desk-sheet-tabs.mjs` and `sheets/sheet-tabs.js`). The question
   needs no heartbeat after all: the opening tab asks and waits 400 ms for an
   editing tab to answer, so nothing is remembered that a crashed tab could
   leave behind. BDR's answer on merging a sheet part by part (Part 4) is
   still open; it bears on Phase 4's sync, not on two tabs.
4. The ways in (Part 2; done 2026-11-08: `sheets/sheet-add.js` and
   `src/lib/desk-sheet-add.mjs`, the rest in `sheets/CLAUDE.md`, "The ways
   in"). Ways 2 to 6 are built; way 1, the header's menu, is header C's Study
   group and comes with step 5. Choices made in building it, for BVJ to
   change if wanted: the flyout lists the five sheets changed last; "New
   sheet" (no ellipsis, since it asks nothing) makes a blank sheet holding the
   passage, named after it, rather than offering the templates; the flyout
   is on Chapter View only, not Read View; "Open on its own page" in a Sheets
   pane opens the editor on /sheets without the two-tab question, since the
   reader sent it there; /notebook's "New sheet…" opens /sheets' templates.
5. The header as C (Part 3; built 2026-11-08: `SiteHeader.astro`'s
   `NAV_GROUPS`, `src/scripts/header-menus.js`, the "Header C" rules in
   `global.css`). Way 1 of Part 2 is its Study group. The details were taken
   from the mock-ups as they stood, for BVJ to change if wanted:
   - **The groups**: Learn (Glossary, Articles, Podcast), Study (Study Desk,
     My sheets, My notebook, then Help for the Study Desk) and About (About the
     LIT, Translation commitments, Liberating Scripture Collective, What’s
     new, then Support and Contact). Read Now stays its own button.
   - **Descriptions**: one line under Learn's and Study's links and under
     What’s new, as drawn, with BVJ's wording for Articles ("Digging deeper
     into scripture") and Study Desk ("…sheets, and more"). What’s new
     names site features only once Phase 6's item is built.
   - **Keys and hover**: each group is a disclosure (a button with
     `aria-expanded` over plain links), with the desk menus' keys: Arrow Down
     or Up opens it at the first or last link, the arrows, Home and End move,
     Escape closes it to its button. It opens on a press, never on hover,
     since a pointer crossing the header to Read Now would open menus on its
     way.
   - **Widths**: with the groups the header holds down to 760px, as the
     mock-ups measured; OpenDyslexic keeps its fold at 1400px. Study Desk
     carries `?place=` (and `&intro=`) on a chapter or an introduction, as
     the toolbar's pill does, and the home page's Study Desk button gives way
     to the Study group wherever the groups show.
   - **The phone menu** shows Learn and About under headings for every
     reader now, and Study with the desk on (a narrow computer window). It
     lists fewer: Learn's three, then About the LIT, Commitments, Support and
     Contact (Contact is new to it; the collective and What’s new are left
     to the footer). A 375×667 phone holds it all; a 320×568 one scrolls a
     little when Continue reading shows, as the old list did.
   - **Left as they were**: the no-JS row under 1101px (the groups need JS,
     and so does the desk stamp that shows them) and the footer.

Each is its own PR.

## D13. Collections (brainstormed 2026-11-18)

**Planned 2026-11-18, and being built** ("Order of work," below; BVJ
approved the plan the same day, adding decisions 18 to 22, and its mocks,
adding 23 and 24). Steps 0 to 4 were merged on 2026-11-18 (#605, #608, #614,
#615, and #617): the record, the `/collections/` page, "Add to collection ▸"
in the verse menu and the selection panel, "Collections…" on rows, and This
verse's Collections line. Steps 5 to 8 were merged on 2026-11-19 (#620,
#622, #621, and #623): labels and the live rule, filters, search, and the
header, a collection onto a sheet, and the tours naming collections. D13 is
marked built once BVJ has gone through it; decision 22's second ask, a tour
of its own, was answered on 2026-11-19 with two cards in the Study Desk
tour. **A Collections pane on /desk** was decided on
2026-11-19 (decisions 26 to 36, "A Collections pane on /desk," below) and
is built (all five steps of its order of work). The preview once put labels on notes, highlights,
bookmarks, pinned footnotes and sheets; BVJ wanted them on bookmarks alone (E149) but saw what that was reaching for, a way "to let
users group different kinds of saved items," and proposed collections
(BVJ, 2026-11-18): computer only, an "add to collection" for each of those
kinds, "add all bookmarks with X label," a page of its own for each
collection, a list of them in the notebook, and sheets that can go into a
collection as well as take a collection's contents. "Let's brainstorm
before planning systematically or building." Fable was consulted on the
verse menu's row. This section holds BVJ's decisions, the website's
proposals for the rest, and what is still open. **BVJ agreed to the
proposals the same day** ("I agree with the rest of your proposals"), so a
section marked as one is agreed unless "Still open" says otherwise.

### Decisions (BVJ, 2026-11-18)

1. **Version 1, tentatively**: "we'll see if we run into hiccups."
2. **Computer only**, with nothing like it in the apps.
3. **What a collection holds**: the reader's own kept items (notes,
   highlights, bookmarks, pinned footnotes, sheets) and passages. Not the
   site's own pages (a glossary entry, an article, an introduction).
4. **Its page is `/collections/`**, and My Notebook lists the collections.
5. **"All bookmarks with label X"**: the ones labeled now to start with, and
   the live rule specified too, so the reader can choose either. A bookmark
   left out of a live rule is kept out as an exception.
6. **Bible order by default, and the reader can arrange it**, with
   headings ("worth having").
7. **Sheets go into a collection, and a collection goes onto a sheet.** The
   sheets in a collection are skipped when it becomes a sheet, and the
   reader is told; merging sheets is version 2 ("Version 2: deferred and
   shelved"). **Each skipped sheet is named in a text part where it sat**,
   leader-only by default, which the leader can untick when it points to a
   handout the participants are given.
8. **A bookmark or highlight becomes a passage with a text part beside
   it**: for a bookmark, naming its name and its labels, whichever it has
   ("both if both exist"); for a highlight, naming its color. The reader
   can edit them like any text part.
9. **The verse menu and the selection panel get a row, "Add to collection
   ▸", after "Add to sheet ▸"** (option A). Not option B (one "Add to ▸"
   with a Sheets group and a Collections group, which renamed E112's row
   and made a long flyout), and not Fable's "gathering" mode with a
   shortcut key of its own. The row doesn't remember the last pick
   (decision 17).
10. **The flyout works like Add to sheet's, in its order**: the five
    collections used most recently, "New collection…," and "All
    collections…" at its foot, opening a small window with a filter box and
    the whole list. The same window serves Add to sheet's "All sheets…"
    (STUDY-DESK-FIXES.md E154, built first, on its own:
    `desk/pick-window.js`, which takes named items, a noun for its count
    line and a pick callback). This was first written with "New
    collection…" at the top; once E154 was built, BVJ kept Add to sheet's
    five and its order and had collections match it (2026-11-18).
11. **Two more ways in**: a Collections line in the Notebook's This verse
    tab (Fable's option D; not the only way in), and "Add passage…" on the
    collection's page, since E177 (BVJ, 2026-11-19) "Add ▾": Passage…,
    Sheet…, A label's bookmarks…, and From My Notebook (From My Notes in a
    Collections pane).
12. **A passage already in the collection isn't added twice**, and the
    reader is told so; the undo bar offers "Open the collection," as Add to
    sheet's offers "Open the sheet."
13. **The name is "Collections."**
14. **"New collection…" asks for a name** in a small window, with the
    passage filled in, since a collection's name is its purpose. *Changed
    for the list by E190* (BVJ, 2026-11-19): the list's button, in the pane
    and on /collections, opens the same fields in place under it, as "New
    sheet" opens its templates; the window stays where there is no list.
15. **A record kind of its own** ("How it is stored," below); BDR's review
    is still to come.
16. **Header C's Study group gains "My collections"** beside "My sheets"
    and "My notebook."
17. **No remembered pick.** The website first proposed that once the
    reader picked a collection in a visit, the row would become a split
    row, "Add to “Advent series”," adding there in one press. BVJ: "that
    could be a convenient idea, or it could be a good way to accidentally
    add something to the wrong collection and maybe not realize it." Left
    out, on the website's recommendation: the flyout lists the collections
    used most recently first, so the last pick is already at its top, and a
    repeat add is two presses, always on a named choice; the undo bar names
    where it went ("John 3:16 added to Advent series," with Undo and Open
    the collection), which catches a slip either way. "Add to sheet ▸" stays
    as it is. **The same holds for sheets** (BVJ, 2026-11-19,
    STUDY-DESK-FIXES.md E172): the one-press "Add to “…”" that E170 gave the
    LIT pane, and that pane's row had from 3f, is gone, and "New sheet…" asks
    for a title in this decision's name window, so Add to sheet matches Add to
    collection.

From BVJ's review of the plan (2026-11-18):

18. **A third order, by type.** "Maybe there should be a third sort order
    option: by type of record." The choice at the top of a collection's page
    is "Bible order · By type · My order." By type groups it under Sheets,
    Passages, Notes, Highlights, Bookmarks, and Pinned footnotes, each in
    Bible order; a rule's bookmarks fall under Bookmarks, and headings still
    show in My order only.
19. **The page in Site 2.0's look**: "ensure it uses the styling from
    litbible.net 2.0, probably based on the /sheets/ page, but also look at
    other pages for reference and use what makes sense." Its body renders
    only with the desk on, which always carries `data-restyle`, so its
    styles are `src/styles/v2/collections.css`: the title under the
    sunshine bar, the site's wrap and left edge, and Raised buttons (My
    sheets, My Notebook), one collection's members as rows on one sheet
    (Release Notes, the podcast page), at the reading width of a sheet that
    holds scripture (the article page).
20. **Whole verses only.** "The Add to collection function from the
    selection panel should add in increments of whole verses, not partial
    even if only part of a verse is selected." A selection adds every verse
    it touches, whole, so every passage in a collection is whole verses: the
    start and end words D13 planned to trim are gone everywhere, "Add
    passage…" included, and kind 12's passage has no `quote` (one that
    arrives with one keeps it and shows whole verses). On a sheet made from
    a collection every passage is whole verses too, so a bookmark's text
    part and a highlight's on the same verses sit under one passage.
21. **"Delete all collections."** Asked whether the bulk deletes would gain
    one, BVJ approved the plan's answer: My Notebook's "Delete in bulk" gets
    a fourth box ("Every collection. What's in them stays in your
    notebook."), "Delete all notes and marks" stops taking collections, and
    "Delete all sheets" never did.
22. **The tours: an Opus subagent does the tour work**, and BVJ decides
    whether collections get a tour of their own (the website's
    recommendation is under "Still open"). **BVJ's answer (2026-11-19):
    "don't build a separate tour for now. Check again before closing
    D13."** So step 8 names collections in the existing tours (three
    sentences, written by the Opus session building D13 rather than a
    subagent), and BVJ is asked again before this section is marked
    built. The website's reasons then: a collection had three ideas (name
    it, add to it, arrange it), its main way in sat beside "Add to sheet,"
    where the notebook tour already points, every tour is upkeep, and help
    stays in one place.
    **BVJ's second answer (2026-11-19, once the Collections pane was
    built): "Add to the desk tour. Is one card really all it needs?" and
    "Also update any cards in other tours that might be relevant."** The
    website's answer to the question was two cards, not one, and not a
    tour of its own; BVJ sees them in the PR. What had changed since the
    first answer: collections live on /desk (a pane, "New collection…,"
    references that move the LIT pane), E175 took My Notes' collection
    filter out, so a collection is the only place to see what it holds,
    and the Study Desk tour named them only in its command card. One card
    can say what a collection is and show the pane, as the Sheets card
    does; the second shows how something gets in, which the desk tour
    showed nowhere (it never opens the LIT pane's verse menu), and an
    empty collection does nothing. The two, at the end of "What's on the
    desk," right after Sheets:
    - **"Collections"** shows a Collections pane for the step (a column,
      or the My Notes pane turned to Collections), with the reader's own
      list or the empty page's words, and says what one gathers, that
      nothing is copied, that a reference moves the LIT pane, and that
      "Add to sheet…" puts it all on a sheet. Its link opens the help
      page's "How collections work" in a new tab, as Sheets' opens the
      Sheets tour.
    - **"Adding to a collection"** opens the LIT pane's verse menu as a
      reader would, its "Add to collection" row marked and not pressed,
      and names the other ways in: a row's "Collections…" in My Notes and
      a collection's own "Add." Undoing the step closes the menu.
    Not given a card: "New collection…" (the command card names it, and
    its window only asks for a name), and the orders, headings, and a
    label's live rule, which would need a collection to show and so the
    in-memory example the Sheets tour needed; the help page has them.
    Both are new ids, so a reader who has taken the tour is offered the
    two as "something new in the tour," and the tour is eleven cards. In
    the other tours, two cards now name collections, under their own ids
    so neither is offered again: the notebook tour's "This verse" ("the
    collections it's in," which its tab lists) and the Sheets tour's "Your
    own words, and more" ("From my notes…" adds "a whole collection at
    once," E181). The notebook tour's "Open the menu" and "My Notebook,
    and where it's kept" named them already.

From the mocks (BVJ, 2026-11-18: "Yes, with A and Collections…"; the mocks
were approved for steps 2 to 4 as drawn):

23. **The live rule's two choices say what happens**: "Only the 12 labeled
    Advent now" and "These 12, and any you label Advent from now on" (the
    number and the label's name are the real ones). BVJ had found "now and
    later" ambiguous and suggested "now and ongoing"; this wording was the
    website's alternative, and BVJ chose it.
24. **A row's button is "Collections…"**, a twin of "Labels…": it opens
    checkboxes, so it takes a record out of a collection as well as putting
    it in. The verse menu, the selection panel and This verse keep "Add to
    collection," where it only adds.
25. **Every look reuses one the site already has** (BVJ, 2026-11-18, on the
    first mocks: "I notice in the mock there are buttons with the same color
    as the background. That should never be the case." and "Make sure all
    other design decisions remain consistent with the site's conventions.
    That includes placement of the flyouts, and the colors of the undo
    bars, and the shapes and style of the buttons…"). No new color, toggle,
    menu, bar, window, or button style: each piece takes an existing class,
    as restyle.css's button lists expect (E126). The first mocks invented
    several (a sky order switch, a "More" menu, a four-move menu, a boxed
    rule line, their own undo bar and window buttons). The second draft
    draws each from the real one:
    - the order switch is `.desk-seg`;
    - My order's moves are the sheet editor's grip and its ↑ and ↓
      (`desk-sheet__icon`), not a menu;
    - group names are `.v2-label`, a heading starts with `.v2-rule`, and
      the members lie on a `.v2-sheet`;
    - the rule's line is a plain line with `.desk-item__stop` links;
    - the undo bar is `.desk-undo__bar` and its parts;
    - the flyout opens where `panel-flyout.js` puts it, 6px right of its
      trigger and level with the trigger's top;
    - New collection, All collections, and the label's shortcut are E154's
      pick window (`desk-pick`), with the note editor's Cancel and primary
      button (`desk-editor__actions`). The shortcut puts decision 23's two
      choices above the list, and choosing a collection adds;
    - a row's popover is Labels' (`desk-labels`), placed where `showPanel`
      puts it.

    A button in the second draft that matches its background is one of the
    site's own classes doing so everywhere (E159). That is fixed in the
    classes for the whole site, not in D13 (#610). BVJ looked at the second
    draft and started steps 2 to 4 ("Yes, start them").

### A collection and a label

- **A label describes a bookmark** ("Comfort," "Memorize"). It belongs to
  the bookmark, and its job is sorting and filtering.
- **A collection is gathered for a purpose** ("Advent series," "Romans 8
  class"). It has a name, an optional line of description, its own page,
  and members of any kind. One item can be in several collections, and
  deleting a collection never deletes what is in it.
- A bookmark's row will carry both "Labels…" and "Collections…" (decision
  24), so the wording has to keep the two apart.

### How it is stored (the website's proposal; BVJ agreed, BDR to review)

**A new record kind, `collection`** (the format's kind 12), rather than the
`labels` field every record already carries. Its fields, besides those of
every record: `name` (plain text, up to 200 characters), an optional
`description`, `order` (`"bible"` or `"mine"`), and `members`, in the
reader's order. Each member has its own `id`, as a sheet's modules do, and
is one of:

- **an item**: the `id` of a note, highlight, bookmark, `footnotePin` or
  sheet;
- **a passage**: a sheet passage's fields (`bookKey`, `chapter`, `verse`,
  `endVerse`, `verseCopy`, `verseCopyAsOf`), whole verses only (decision
  20), its words read from today's text, as a sheet's are;
- **a rule**: every bookmark carrying a label, named by the label's id, with
  `except`, the ids left out (below);
- **a heading**: plain text.

Why a kind of its own:
- **Adding or removing touches only the collection.** No item's `modified`
  moves, so adding a sheet doesn't reorder "changed last," and nothing
  collides with an edit of the same note on a phone. The `labels` field
  would have done the opposite, and the apps, which read it, might have
  shown collections as labels.
- **Deleting an item drops it out of its collections, and restoring it
  brings it back**, since the id is the same. A moving bookmark shows where
  it is now. An id whose record is gone for good (a tombstone) is dropped
  the next time the collection is written.
- **The apps keep it untouched** (principle 6), as they keep sheets. **For
  BDR**: one more kind to carry and none to show. Like a sheet it is one
  record, so when two computers change one collection before they meet,
  the later save wins whole (rule a).
- Trash, undo, backup and the merge treat it as any kind. Limits (members
  per collection) and its shape in the Markdown backup are for planning.

### Getting things in

- **On the rows**: "Collections…" (decision 24) on notes, highlights,
  bookmarks and pinned footnotes in My Notes, This verse and My Notebook,
  and on sheets in `/sheets/`' list, the Sheets pane's menu and My
  Notebook's Sheets section. It opens the collections with checkboxes (an
  item may be in several) and "New collection…".
- **From a label** (decision 5): on My Notebook, and in My Notes since
  E176, "Add these 12 to a collection…" adds whatever the list's search and
  label filter show, and a
  label's own menu offers "Add all bookmarks labeled Advent" as a shortcut,
  asking which: "Only the 12 labeled Advent now" or "These 12, and any you
  label Advent from now on" (decision 23).
- **From the verse menu and the selection panel** (decisions 9 and 10):
  "Add to collection ▸" after "Add to sheet ▸", a flyout of the five
  collections used most recently, "New collection…," and "All
  collections…", in Add to sheet's order, with no remembered pick
  (decision 17). A selection adds the whole verses it touches (decision
  20), where Add to sheet keeps its start and end words. /desk's LIT pane gets the row too. Read View gets none:
  it retires at launch, and Add to sheet is Chapter View only.
- **This verse** (decision 11): a Collections line naming the collections
  that hold this verse (as a passage, or through an item on it), with "Add
  to collection…". It is also the one place on a reading page that shows a
  collected passage, since a passage makes no mark.
- **The collection's page** (decision 11): "Add ▾" (E177; BVJ,
  2026-11-19), a menu of four. "Passage…" is a typed reference read as a
  sheet's passage form reads one (`parseReference`,
  `passageForReference`), whole verses (decision 20). "Sheet…" and "A
  label's bookmarks…" open the pick window (the label's asks whether new
  bookmarks with it come too, decision 23's rule). The last line goes to the
  notebook for the rest: "From My Notebook" on the page, "From My Notes" in
  a Collections pane on /desk, which shows a My Notes pane.

### The live rule (the website's proposal, agreed; decision 5 settles the exception)

- One rule member names the label by id, so renaming the label doesn't
  break it, and two label records with one name count as one
  (`labelGroups`), as they do everywhere.
- On the page the rule has a line, "Every bookmark labeled Advent · 12,"
  with "Stop adding new ones" and "Remove"; each bookmark it brings in shows
  "from Advent."
- **Removing one** is "Leave it out of this collection": its id goes in
  `except`, the rule's line says "1 left out," and the bookmark can be
  brought back from there.
- A bookmark added by hand and by the rule shows once, and removing the
  rule keeps the one added by hand.
- "Stop adding new ones" turns the rule into items, the bookmarks it holds
  now.
- Deleting a label a rule uses asks first: "Advent is used by Advent
  series. Keep its 12 bookmarks there?" Yes makes them items; otherwise the
  rule's line says the label is gone.
- Version 1 matches labels only. The same member could later match other
  things ("every question note in Romans," "every green highlight").

### The collection's page (proposal, agreed)

- `/collections/` lists the collections, and `/collections/?id=…` shows
  one, treated like `/notebook/` and `/sheets/`: noindex, out of the
  sitemap and Pagefind, a short note without the desk. It needs a row in
  the desk's Routes table and its sentences on the help page.
- Each member is the row it is elsewhere (`record-rows.js`), and
  highlights, bookmarks and passages show the verse's words, so the page
  reads as a study page rather than a list of references. A sheet is a card
  that opens on `/sheets/`.
- **Order** (decisions 6 and 18): Bible order, with sheets first under "Sheets."
  Moving anything, or adding a heading, switches to "My order," and a
  choice at the top switches among Bible order, By type, and My order; the
  other two keep My order to return to. Headings show in My order only. Moving is a drag with a click
  route (Move up, Move down, To top, To bottom), as every drag on the desk
  has. New arrivals (from the verse menu, or a rule's new bookmark) go at
  the end of My order.
- **Its actions**: rename and describe it, remove a member (an item stays
  in the notebook), add a heading, Add passage…, Make a sheet, Add to sheet
  ▸, print the list, and delete the collection (to the trash, with undo;
  its items stay).

### In the Notebook (proposal, agreed, beyond decisions 4 and 16)

- **My Notebook**: a Collections section like Sheets, each collection's
  name and count, "New collection…" and "All my collections."
- **The Notebook panel**: a collection filter in My Notes rather than a new
  tab. /desk's My Notes pane gets the same filter, so a collection sits
  beside the text without a new kind of pane. (The filter can't show
  passages or headings, which aren't records, so on 2026-11-19 BVJ chose a
  Collections pane as well: decisions 26 to 36, below. Later that day BVJ
  took the filter out of My Notes and My Notebook as clutter, E175.)
- **The notebook search** finds collections by name.

### Collections and sheets

- **A sheet in a collection** is one member.
- **A collection onto a sheet**: "Make a sheet" and "Add to sheet ▸" on the
  collection's page, and a Collection choice in the Sheets pane's "+ From
  my notes…" (`desk-sheet-from-notes.mjs`, which already turns records into
  parts). Members go in the collection's order:
  - a passage becomes a passage;
  - a bookmark becomes a passage, and a text part after it names its name
    and its labels, whichever it has ("Bookmark “Hope,” labeled Advent")
    (decision 8);
  - a highlight becomes a passage, and a text part after it names its
    color ("Highlighted yellow") (decision 8);
  - a question note becomes a question, and any other note or pinned
    footnote a text part, as "+ From my notes…" does now;
  - a heading becomes a text part holding it as a heading;
  - a sheet is skipped, and the reader is told ("2 sheets weren't added;
    each is a sheet of its own") (decision 7).
- A verse already on the sheet goes on again, and the bar says how much
  was there already (BVJ, 2026-12-08, STUDY-DESK-FIXES.md E302: “all the
  ways of adding should allow the add but always note it if it's a
  duplicate”; until then it wasn't added twice); a bookmark's text and a
  highlight's on the same verse both go under the one passage. The added texts are ordinary text parts, edited or deleted like
  any other.
- **The skipped sheets** (decision 7): each named in a text part where it
  sat ("Also in this collection: the sheet “Advent week 1.”"), leader-only
  by default so it never reaches a participant's copy, and the leader can
  untick that when it points to a handout the participants are given.

### Order of work

Planned 2026-11-18 and approved by BVJ the same day. Each step is its own
PR. Model choices follow BVJ's limits for this work (up to two Opus, four
Sonnet, four Haiku, and one Fable at a time): Opus where a wrong call is
hard to see in review, Sonnet for well-scoped work, Haiku for mechanical
work.

**Choices made in planning**, approved with the plan, for BVJ to change if
wanted:
- **Collections have their own `CLAUDE.md`** (`src/scripts/desk/collections/`),
  since the desk's file was at its size cap.
- **A highlight's id can change** (a same-color highlight absorbed, or one
  split in two; `planHighlight`). The same write moves the collection's
  member to the highlight that survives, as labels already move (DI-7),
  and a split's new piece is added right after it. A new color over part
  of a collected highlight goes in beside it (E182). The apps don't do this.
- **Limits**: 1,000 members and 512 KB (a sheet's), not the 256 KB first
  proposed, since each passage carries its verses' words.
- **Names needn't be unique**, as with sheets, so a restore never refuses.
- **"Used most recently" is "changed last"** (`modified`), so the flyout
  needs no storage key.
- **A live rule's bookmarks**: the rule's line sits at the top of the page.
  In Bible order its bookmarks fall among the rest, and in By type under
  Bookmarks. In My order they come at the end until the reader moves one,
  which makes it an item there, still shown once.
- **Bible order**: sheets first, then everything on a verse in Bible order
  (a passage before an item on the same verse), then anything with no
  verse.
- **Markdown**: a "Collections" section is written, not read back, as
  Places and Labels are.
- **Collections are never rows in My Notes or My Notebook's list**; they
  have their own section and filter.
- **"My collections" goes wherever "My sheets" is listed**: header C's Study
  group and the Notebook's Settings tab. On /desk neither is in the title
  menu: a Sheets pane's and a Collections pane's header each open their page
  in a new tab (BVJ, 2026-11-19, STUDY-DESK-FIXES.md E180).

The steps:

0. The order of work (this section), and room in the desk's `CLAUDE.md`,
   its build stories moved to their E entries. I write the order; a Sonnet
   subagent does the trim.
1. **The record kind and its model**, with no UI: validation, the store's
   kinds and listener filters, undo's sentence, the bulk delete, Markdown,
   the highlight carry, the pure model (every write, the three orders, the
   live rule, the flyout's five), three merge vectors (version 8), and the
   format doc. An Opus subagent, in its own worktree beside step 0.
2. **The `/collections/` page**, usable on its own: the route (noindex, the
   sitemap filter, out of Pagefind), Site 2.0's look (decision 19), "New
   collection…" (a small window that asks for a name), each member as its
   row, the three orders (in My order, the sheet editor's grip to drag and
   its ↑ and ↓; decision 25), headings,
   rename and describe, remove, Add passage…, print, delete, the empty
   page's two sentences, and "Delete all collections." Sonnet, from
   approved mocks.
3. **"Add to collection ▸"** in the verse menu and the selection panel,
   mirroring Add to sheet's row: the five changed last, "New collection…",
   "All collections…" (E154's pick window), whole verses (decision 20), a
   finger's chips, /desk's LIT pane, and the undo bar's "Open the
   collection." Sonnet.
4. **"Collections…" on rows** (My Notes, This verse, My Notebook, and
   the sheet lists), a checkbox popover with "New collection…", and **This
   verse's Collections line**. Sonnet, beside step 3 (no shared files).
5. **Labels and the live rule**: My Notebook's Collections section, "Add
   these N to a collection…", a label's "Add all bookmarks labeled X…" and
   its two choices, the rule's line on the page with "Leave it out" and
   bringing one back, and the question before deleting a label a rule uses
   (one undo for both). Sonnet.
6. **Filters, search, and the header**: the collection filter in My Notes
   (the panel and /desk) and My Notebook's list, the notebook search
   finding collections by name, and "My collections." Sonnet, then Haiku
   for the links. (The filter was built, then taken out: E175.)
7. **A collection onto a sheet**: "Make a sheet" and "Add to sheet ▸" on
   the page and a Collection choice in "+ From my notes…". The parts follow
   the page's order; a passage and its text parts never split at the
   300-part limit; a heading is never read as a template's "Reading" part;
   repeats are checked against the sheet's own passages; and skipped
   sheets are named in leader-only text parts. Opus writes the converter;
   Sonnet wires it.
8. **The tours, and closing this section** (decision 22): an Opus subagent
   does the tour work; this section is marked built, and anything left
   goes to "Version 2: deferred and shelved." Decision 22's second answer
   (2026-11-19) added the Study Desk tour's two collection cards.

Before steps 2 to 4 are built, BVJ sees mocks of the page (as a list and as
one collection, in all three orders, with a heading and a rule's line), the
flyout row, the name window, This verse's line, the row's button and its
popover, and the label shortcut's two choices. BVJ approved them the same
day (decisions 23 and 24), then asked for every piece to be redrawn from
the site's own (decision 25). The second draft is for BVJ's look before
step 2.

### Still open

- **BDR's review of the new kind.** It is written into
  `STUDY-DESK-FORMAT.md` as kind 12, "Collections (kind 12)," marked for
  BDR to review. The website goes ahead with it meanwhile (BVJ,
  2026-11-18: "We're plowing ahead"); the apps need only keep it, as they
  keep sheets.

Reaching a sheet beyond the five the flyout lists (E154, the "All sheets…"
window that "All collections…" will reuse) was built first, on its own
(2026-11-18; `desk/pick-window.js`).

### A Collections pane on /desk (BVJ, 2026-11-19)

**Decided and built** (all five steps of its order of work, below).
Reviewing D13, BVJ wanted to talk through a
Collections pane on /desk. The plan had chosen against one ("In the
Notebook": a filter in My Notes, "so a collection sits beside the text
without a new kind of pane"), but that filter can't show a collection's
passages or headings, which aren't records: a collection holding passages
only says "Its 4 passages are on its page." The website put seven
questions, each with its recommendation, and BVJ took all seven and added
two things (2026-11-19: "Yes, all seven, plus it gets a New Collection
button in the bar above the panes like Sheets does. Also, let's do away
with the Book Intros pane, which will give us more room for the Collections
pane in the dropdown menus."). So BVJ chose:

26. **What it shows: the Sheets pane's shape.** The pane opens on the list
    of collections, "New collection…" its one primary button and a row for
    each collection with Delete, as the page's list has; a row opens that
    collection, with "‹ All collections" to go back. Which collection a
    pane shows is kept on the pane in the layout (`lit-desk-layout`), as a
    Sheets pane's sheet is, so a reload keeps it. The members lie on the
    pane as My Notes' rows do, not on a `.v2-sheet` inside the pane (a card
    inside a card), and a passage keeps E171's look and its cut at three
    lines. Not a pane of one collection picked from a select in its bar,
    which would be a control the desk doesn't have, with no New collection.
27. **How it opens.** In Add pane ▾ and the pane menu's kinds, as
    "Collections," with a one-line description as every kind has (`about`).
    It stands alone, as Sheets and Search do, and doesn't follow the LIT
    pane: By type and My order have no verse order to follow. Each home
    offers the other, as a sheet's do: the pane has "Open on its own page"
    (a quiet link, in a new tab), and a collection's page a quiet "Open in
    the Study Desk" (`/desk/?collection=<id>`, which shows it in a
    Collections pane as `?sheet=` shows a sheet). On /desk, the undo bar's
    "Open the collection" (after an add from the LIT pane's menus) shows it
    in a Collections pane by E127's rule (one already open, else a new one
    where there is room, else in place of the last pane that isn't a LIT
    pane, with Undo), rather than opening the page in a new tab; on a
    chapter page it stays the link to the page.
28. **"New collection…" in the command row** (BVJ's addition), right after
    "New sheet…", and acting as it does (SH5-5): it uses a Collections
    pane, or adds one as a column (else a row), and opens the name window
    there; Create shows the new collection in that pane. Like New sheet…, it
    is disabled, not hidden, with its reason, when no pane can be added.
    *Changed by E190* (BVJ, 2026-11-19): it opens the pane's list with its
    New collection form open, focus in Name, rather than the name window.
29. **A member's reference moves the LIT pane.** A plain click on a
    passage's or a record's reference moves the leading LIT pane there, as
    My Notes' rows do (BA124), and it is a jump, so the LIT pane's bar then
    offers "← John 3:16" (E168). A modified click opens the chapter in a new
    tab, since rows stay links. A sheet in the collection opens in a Sheets
    pane by E127's rule, where the page sends it to /sheets/.
30. **No dragging into a Sheets pane, for now.** Nothing on /desk drags
    from one pane to another, and every drag needs a click route too
    (Audit 8, XA8-1), which would put a button on every row. A whole
    collection already reaches a sheet three ways (Make a sheet, which
    decision 36 leaves to Add to sheet…'s "New sheet," Add to sheet…, and
    the Sheets pane's "+ From my notes…" under "Or add a whole collection,"
    "From a collection" until E181), and
    one passage takes two presses once its reference has
    moved the LIT pane (the verse menu's Add to sheet). If it is wanted
    later, it is an E entry with its click route. *Since then a
    Collection tab's rows drag onto a sheet (Featherboa's ST-46), and the
    Search tab's and the Notebook tab's onto a sheet or into a collection,
    or onto its name in Study's sidebar, and so do words selected in a LIT
    tab (STUDY-DESK-FIXES.md E302), each beside its button.*
31. **No one-press add** (decision 17 and E172 already say so). While a
    Collections pane shows a collection, the LIT pane's "Add to collection
    ▸" neither splits nor lifts that collection. The pane redraws on every
    change to the notebook, so a passage added to the collection it shows
    appears there at once.
32. **A narrow pane (280px at the least) does everything the page does but
    print.** The order switch (`.desk-seg`) already stacks its choices, and
    the rule's line wraps; how a member's row and a heading fit is decision
    35, from the mock. The actions wrap
    as the Sheets pane's top row does, and Print is "Open on its own page,"
    since a print from /desk prints the desk (the Sheets pane's "Print or
    share" does the same). Printing is the one thing left to the page,
    which keeps E166's "full parity." No "More" menu: decision 25 turned
    one down.
33. **Print, the empty pane, help, and tours.** Print is on the
    collection's page (decision 32). An empty pane shows the page's two
    sentences and "New collection…," its help link opening in a new tab; a
    browser keeping no notebook shows one line, as the Sheets pane does.
    The help page gets a line in "The kinds of pane" and a paragraph in "How
    collections work." No tour is added: decision 22 stands, and Add pane's
    description is the kind's own line. (Decision 22's second answer later
    gave the Study Desk tour two collection cards.)
34. **The Book Intro pane goes** (BVJ's addition), which keeps the menus'
    kinds at eight with Collections in. It reverses E53's pane;
    STUDY-DESK-FIXES.md E173 has what becomes of each way in.

**From the mock** (order of work, step 1; BVJ, 2026-11-19). The website drew
the pane on /desk with the real collection view (`collectionView` over a
made-up "Advent series" in My order: two headings, two passages, a note, a
highlight, a sheet, and a label's rule) at 280px and at half width, beside
the list and the empty pane. Half width read well as the page draws it. At
280px it fit but crowded: the actions took four rows and "Open on its own
page" one of its own, so the members began below the middle; each row's ↑,
↓, and Remove took about 120px, which put a reference like "Romans 8:18–25"
on two lines; the grip took a line of its own above it (as it does on the
page at any width); and a heading's Rename and Remove stacked. The website
drew an alternative for the rows and recommended it for a narrow pane only.
BVJ: "Use the alternative, with one change. It doesn't need both an Add to
sheet and a New sheet button in the pane. Add to sheet can include 'New
sheet' within it." So BVJ chose:

35. **In a narrow pane a member's row is three lines.** The grip sits
    beside the reference, so the reference keeps one line; the kind
    ("Passage," "Note," "Yellow highlight") has ↑, ↓, and Remove beside it on
    the line below; and the words run the full width under both. A heading
    keeps its name on one line, with its buttons under it. It shows about
    one more member a screen at 280px. It applies only where the pane is
    narrow (a container query on the pane, as the sheet list's buttons drop
    under its names below 24rem, `@container deskSheets`); at half width,
    and on the /collections page, the rows stay as they are. Where the kind
    and the buttons can't share a line (the mock's "Passage" ran into ↑ at
    Extra large), the buttons take a line of their own, as the sheet list's
    do. Check it at Extra large in OpenDyslexic at 280px (desk rule 18).
36. **No "Make a sheet" button, in the pane or on the page.** "Add to
    sheet…" already opens E154's pick window with "New sheet" in its action
    row, which makes the same sheet "Make a sheet" does
    (`collection-sheet.js`), so the button comes out of the collection's
    view and nothing new is needed in its place. BVJ first said it of the
    pane, then of the page as well (2026-11-19: "Come to think of it, the
    /collections page can just use add to sheet also."). The pane's actions
    are Add passage…, Add to sheet…, Rename…, Delete, and Open on its own
    page; the page's, the same with Print for the last. With the button go
    its tests and the help page's sentence on it ("Onto a sheet," in "How
    collections work"), which then starts from Add to sheet….

Two things the mock showed for the build, not decisions: the collection's
title sits tight under "‹ All collections" and wants the Sheets pane's
spacing; and two collections open at once shared the order switch, choosing
My order in one taking it from the other. That is the shared
`collection-order` radio name, which "Where the page and the pane share
code," below, already gives each pane its own copy of.

**Where the page and the pane share code** (the website's plan, for the
build):
- `collection-view.js`, one collection, already takes its host as an object
  (`page`: `store`, `ctx`, `refresh`, `go`, `follow`, `viewState`,
  `chapterText`, `passageText`, `parse`), so the pane is a second host. Its
  `go(href)` becomes an `open(id)` and a `toList()`, which the page turns
  into its address and history and the pane into its layout field.
- The list moves out of `collection-page.js` into a module both draw, as
  `my-sheets.js` serves the Sheets pane and /sheets (E64). The page keeps
  its address, `document.title`, and history. The pane
  (`collections/collection-pane.js`, beside `sheets/sheet-pane.js`) keeps
  the layout field (`setPaneCollection`, as `setPaneSheet`), the links into
  the LIT and Sheets panes, and "Open on its own page."
- Ids, radio names (`collection-order` today) and the focus keys the view
  looks for carry the pane's id and are found inside the pane, never with
  `document.querySelector`, so two Collections panes never share one.
- The member rows' rules in `v2/collections.css` (the cut at three lines,
  its fade, the caret, whole on paper) move where /desk reads them too, in
  `desk.css` with `--desk-ui` and `--desk-leading` (desk rule 18); the
  page's frame stays in `v2/collections.css`.

**Order of work** (the website's proposal; each step its own PR):
1. **A mock of the pane** at 280px and at half width, the list and one
   collection in My order, from the site's own classes, for BVJ's look
   before anything is built (as D13's steps 2 to 4 had). **Done
   2026-11-19**: decisions 35 and 36. Drawn in the browser only, so
   nothing of it is in the repo.
2. **The shared code**: the list's own module, the host's `open` and
   `toList`, ids and focus found in the host's own element, and "Make a
   sheet" out of the view with its tests and the help page's "Onto a sheet"
   sentence (decision 36). The page changes only by losing that button;
   its other tests pass as they are. Sonnet. **Built 2026-11-19**:
   `collection-list.js`, `viewHost` in `collection-view.js`, and focus keys
   and the order switch's radio name carrying the host's id
   (collections `CLAUDE.md`, "The views' host"); Make a sheet's tests now
   press Add to sheet…'s "New sheet" row.
3. **Book Intro out** (E173), with its own words: the help page, the Study
   Desk tour's card on the panes that follow (its id kept), and the desk
   `CLAUDE.md`. Sonnet. **Built 2026-11-19**; STUDY-DESK-FIXES.md E173 has
   what changed.
4. **The pane**: the `collection` kind, `collection-pane.js`, the layout
   field and `checkLayout`, the mount in `desk-panes.js`, references as
   jumps, a sheet into a Sheets pane, "Open on its own page," the page's
   "Open in the Study Desk" and `?collection=`, "Open the collection" on
   /desk, "New collection…" in the command row, the narrow rows (decision
   35, in `desk.css` with the row rules that move there). Opus, since a wrong
   call in desk-page.js's routes is hard to see in review; after step 3,
   which touches the same files. **Built 2026-11-19**:
   `collections/collection-pane.js`, `setPaneCollection`, `showCollection`
   and `collectionPaneFor` in `desk-layout.mjs`, `setCollectionOpener` (the
   undo bar's link acts in place only on /desk), and the narrow rows as a
   container query on the pane (26em of its own type). Collections `CLAUDE.md`,
   "The Collections pane," has the rest.
5. **Words and docs for the pane**: the help page (decision 33), and the
   collections and desk `CLAUDE.md`s. Sonnet. **Built 2026-11-19**: the
   help page names the pane in "The kinds of pane," the commands ("New
   collection…"), "When the desk is full," and "Going back," and "How
   collections work" gains "On the Study Desk"; the `CLAUDE.md`s came
   with step 4.

## Decisions

### The seven (asked 2026-09-30, answered 2026-10-01)

1. **Where it lives: all four options** (menus, margin, panel, commands in
   search). X11's reason doesn't rule out reader notes in the margin.
2. **Read View: highlights hidden by default**, with a Display tray switch
   stored per view like verse numbers. Study View always shows them. Places
   and scrollbar marks fit Read View; highlight ticks follow the switch.
3. **Names: Notebook, Places, Sheets.** "Specifying footnotes instead of just
   notes seems important when there are more than one kind." "Copy with
   footnotes" on computers; phones keep "Copy with notes".
4. **Phones: computers only, for now.** BVJ: "There's not a way to do this in
   the apps right now. Computer for now. App integration might come later and
   it would be good to leave it possible." Sheet addresses and the export
   format are chosen so the apps can take them on later.
5. **N8: blurred, one click to reveal**, instead of folded (BVJ: "What if
   instead of 'folded behind it' it's blurred out with an easy (single click)
   way to reveal it?").
6. **Present mode keeps the reveal; handouts can have blanks; the commercial
   check is hidden unless a sheet is marked commercial.**
7. **Plan for the apps.** "We should plan for app integration later." Since
   2026-10-01 that's the optional account (above). The W3C Web Annotation
   shape is what the website, apps and server share for marks on the text.

Also: D5 (the lock) is in as an option; accounts with no-login default.

### The audit (2026-10-01)

An audit re-read the plan end to end against itself, CLAUDE.md, BVJ's
decisions and browser behavior. It found 27 conflicts and gaps (C) and 15
missed ideas (M), and fixed 9 stale sentences in the plan. What it confirmed
works: one notebook with sync on top; "your words never look like the
translation" holds everywhere and keeps blanks inside the license; the reuse
is real; the LIT-only ideas (N2, H2, S3, S6, S10) feed each other; the
phases stand alone; existing rules are followed except where a finding says.
BVJ answered every item on 2026-10-01.

**Settle before building**
- **C1. Account pages have to work on phones.** Fix: gate the notebook, not
  the account. **Yes.**
- **C2. Read View's selection panel vs the Read View decisions.** Highlights
  would vanish as made; notes are a Study View tool. **Decided: leave out
  Highlight and Add a note by default; offer Highlight only when Read View's
  highlights are visible.** (Bookmark and Add to a sheet stay.)
- **C3. Notes can't rely on the release notes.** Fix: keep a verse copy and
  compare with quotes, dashes and spaces evened out; the release notes give
  only date and reason. **Yes.**
- **C4. Highlights are invisible to screen readers, meaning by color alone.**
  Fix: announce them, name the meaning on hover and in lists and exports, a
  second cue per color. **Yes.** (The second cue was dropped 2026-10-09:
  highlights are a tint only, named in words; "Decisions", 2026-10-09
  (highlights).)
- **C5. Two ways to sync can fight.** Fix: one source of truth at a time.
  **Yes, plus a section explaining the login options including opting out,
  and a first-time prompt to choose** (became D6).
- **C6. The lock, the file and the account need one key.** Fix: design D5's
  key once as the account's E2EE key; locked notebooks write an encrypted
  file or pause it; build D5 after the encryption decision. **Probably yes,
  pending BDR.**
- **C7. The blur doesn't exist in the apps.** Fix: keep N8's setting on the
  computer until the apps honor it. **On BDR's list.**
- **C8. The apps have to carry what they can't show.** Fix: keep unknown
  fields and kinds; colors by the apps' names. **Yes, and on BDR's list.**

**Settle along the way**
- **C9. The margin runs out of room more often.** At the largest text the
  column is ~870px, leaving ~200px a side at 1,280px; with the panel open,
  no room. Fix: decide by free space (~230px), fall back to dots and panel;
  low-vision readers lose only the placement. **Yes; and narrow the reading
  column further at launch** (BVJ: "We also recently narrowed the reading
  column but not as much as we could have.").
- **C10. Two Display settings switch off the ways in** (verse numbers hidden
  hides note dots; key terms off hides N2 and H2). Fix: routes independent of
  both, said in the settings' help text. **Yes.**
- **C11. Ctrl K bends two rules.** Fix: fold commands into the "/" search
  box. **Yes, no Ctrl K.**
- **C12. The docked panel and floating panels share the screen.** Fix: the
  dock is part of the frame. **Yes.**
- **C13. The interleaf can make the page jump.** Fix: open bands on request
  (or reserve space pre-paint); check Cloudflare's numbers after release.
  **Yes.** Built 2026-10-12 (bands open only on request, every page loads
  them closed), then the interleaf was set aside (BVJ, 2026-10-13), so the
  question is moot unless it returns.
- **C14. Read View's scrollbar marks point at notes it doesn't show.**
  **Decided: ticks for places, and highlights when switched on; none for
  notes.**
- **C15. A footnote can give away a blank.** **Decided: flag it for the
  leader, and give the leader checkboxes for which footnotes print, with
  Select all and Unselect all, still flagging spoilers.**
- **C16. Anchors must read the text the way Copy does.** **Yes.**
- **C17. Editing the file elsewhere must never erase notes.** **Yes.**
- **C18. Safari readers without an account are the most exposed.** Fix: say
  so plainly, remind them to save a copy, offer an account once it exists.
  **Yes; BDR is also considering a Mac app.** Built on the preview
  2026-10-12 as a plain line in the panel's foot for desktop Safari, with
  the reminder to save a copy; the offer of an account waits for accounts.
- **C19. End-to-end encryption rules out some server features** (M15's
  personal emails, M14 without a key). Both can still work: the key after
  the # for share links. **TBD with BDR, leaning end-to-end.**
- **C20. Account basics the plan didn't list.** **Yes.**
- **C21. New pages and services need the usual plumbing.** **Yes.**
- **C22. Web Annotation fits marks on the text, not sheets or places.** Fix:
  Web Annotation for marks, a small versioned LIT format for sheets and
  places. **Yes.**
- **C23. Concept marks should be saved as a rule.** **Yes.**
- **C24. Notes must stay out of the scripture's reading order.** **Yes.**

**Small**
- **C25. Ribbons need a rule for when they move.** **Yes** (see B1). Built
  2026-10-12 (a flag set by following the ribbon's link; "Order of work",
  1d).
- **C26. Rename the footnote copy in both panels.** **Yes**; update CLAUDE.md
  when it ships.
- **C27. Greek, Hebrew and A4 paper.** **Yes, plus download Greek and Hebrew
  fonts to the site** (and get the site ready for the Greek-text project).

**Missed ideas**: M1 to M12 and M14 accepted (all listed under "The ideas"
with their M numbers). **M13 (website accounts first)**: "Probably. TBD with
BDR." **M15 (an email when your verses change)**: declined. Note on M4 and
M8: BVJ is considering renaming the site's "topics" to "tags" (see below),
which affects M8's name.

### 2026-10-02 (netbible.org round)

BVJ pointed out netbible.org was missing from the survey. Decisions:
- **N10**: good for a single verse at a time.
- **S11**: maybe a later project, not part of the initial launch; in FIXLIST.
- **D7**: consider API.bible for side by side inside the desk; picks NASB
  2020, CSB, NIV; the KJV yes, maybe others; NRSVue and CEB aren't on
  API.bible (licensing them directly is open).
- **LIT previews on other websites** (netbible.org's "Bible Drawer", which
  needs a different name): a separate project, in FIXLIST.
- **Reading plans**: anticipated, on both the website and the apps (the apps
  are more natural for it); a separate project, in FIXLIST.
- Commentaries: set aside.

### 2026-10-05 (development phases)

BVJ asked whether work could start before the apps' second round, and for the
development phases to be planned. Approved the same day:
- **Freeze the format before anything syncs**, in place of "agree the record
  format before any code". Building starts now.
- **The phases in "Order of work"**, with phase 1 in four steps (1a to 1d)
  and N8 placed in 1d.
- **D8, a tutorial on first use that can be replayed**, added as BVJ's hope.
  Its details are open (see D8).

### 2026-10-05 (phase 0 picks)

BVJ picked both from the phase 0 comparison page (see "Where things stand").

**The reading column: `--reading-measure` 52**, down from 60, set when the
desk launches (C9). Measured on the real Romans 8 page in headless Chrome,
counting the middle full line, with verse numbers and footnote letters left
out:

| Measure | Inter | Atkinson | OpenDyslexic | Column at Medium (Inter) |
|---|---|---|---|---|
| 60 (before) | 78 | 86 | 39 | 681px |
| 56 | 72 | 79 | 36 | 636px |
| 54 | 69 | 78 | 35 | 613px |
| **52** | **67** | **74** | **34** | **590px** |
| 50 | 64 | 71 | 32 | 568px |
| 48 | 61 | 68 | 31 | 545px |

- 52 puts Inter and Atkinson inside the 45–75 characters a line that
  typographers aim for; 60 ran past it in both.
- **The margin fits better than C9 assumed.** With the Notebook panel
  closed, a note's 230px fits beside the text at 52 in every window from
  1280px up, Extra large text included (255px free at 1280 and Extra large,
  where 60 left 197px).
- **The open panel is the tight case.** Assuming a 340px panel (its width
  isn't designed), at 52 the margin works from windows of about 1400px at
  Medium; 48 would be needed to keep it in 1366px laptops. Otherwise notes
  fall back to dots and the panel's list, as C9 already planned.
- **OpenDyslexic narrows too**, from 39 characters to 34. It was offered to
  stay at 60 through one CSS rule; BVJ picked 52 without that exception.

**Greek and Hebrew: Cardo**, for serif text and print and the later Greek
text. The rest of the plan from the same page goes with it:
- **Inside the site's sans-serif text, Greek comes from Inter itself.**
  `@fontsource/inter`, already installed, ships Greek and polytonic Greek
  subsets; the site loaded only its Latin. Atkinson and OpenDyslexic, which
  have no Greek, take Inter's.
- **Hebrew inside sans-serif text comes from Noto Sans Hebrew**, since no
  site font has Hebrew.
- **Crimson Text and Fraunces take Cardo's Greek and Hebrew.** Crimson Text
  is the print face and has neither.
- Each loads only on a page containing those letters: registered under the
  existing family names with `unicode-range`, the way the ⟦ ⟧ patch is.
  Shipped ahead of the desk in PR #270 (`src/styles/greek-hebrew-fonts.css`),
  which also fixed the ⟦ ⟧ patch for Atkinson readers.
- Gentium Plus with a Hebrew face was the alternative. Ezra SIL wasn't
  compared, as Google Fonts doesn't carry it.

### 2026-10-05 (phase 1a scope)

BVJ asked to start phase 1a, then asked what the risks were. The largest was
building format decisions ahead of the apps' review of draft 1: the merge
rules, the trash record's fields, how a conflicting note is kept, and the
overlap rule (still open as A-M5, and iOS's rule differs). **BVJ's call: build
the record kinds, the browser half of the anchor text, and the wording
comparison now; hold the merge engine and the overlap rule for BDR to weigh
in on soon.** The questions are talk-through item 20.

### 2026-10-05 (phase 1b)

BVJ asked for phase 1b and made three choices before it was built:
- **Deleting: build it now, on the website's proposed trash fields, marked
  provisional**, rather than wait for BDR. Nothing leaves the browser yet and
  only the preview writes records, so a different answer from BDR costs one
  migration.
- **The preview switch is a link** (`?desk=on`, `?desk=off`), stored in that
  browser. Readers see nothing.
- **The 52 measure applies only while the preview is on.** Readers keep 60
  until the desk is released.

And one while it was being checked:
- **The header button carries its name, "Notebook", beside the glyph**, to
  make the new tool easier to find. "Study Desk" was weighed and left as the
  project's name: the button opens the Notebook panel, and Notebook is the
  name decided on 2026-10-01 (decision 3). Read View's toolbar keeps the
  glyph alone, like its Display button, since that bar is already at its
  widest.

### 2026-10-06 (the panel's place)

BVJ, after trying the merged preview: "The notebook should fill the margin,
not just push everything aside." The panel had docked on the right with the
whole page, header included, moving left to make room. It now sits in the
right margin beside the text, and nothing moves where the margin is wide
enough. Where it isn't, the text moves only as far as it must and the header
never moves; a page with no reading column makes room for it (see "Order of
work", 1b, for the measurements). That also retired the 1360px docking floor
and the pre-paint reservation the first build needed.

The rest of the same day's review:
- **The panel appears only on pages with a reading column**: Study View
  chapters and intros, Read View, articles, and the glossary. Elsewhere
  (the home page, the articles list, /search) there is no Notebook button
  either.
- **The panel reaches down to 16px above the bottom of the window**, the
  same gap it keeps from the right edge, and pins 16px from the top.
- **At the end of the page it stops 16px above the seam where the page's
  background meets the footer's colour.** A license band right above the
  footer counts as footer, so on Study View, intros and Read View the seam
  is the top of the source-text notice. On the glossary it is the end of the
  cream band. On an article it stops exactly at the bottom of the card.
  (The first version stopped at the footer element, below the license band.)
- **Its "Notebook" heading lines up with the page's own heading**, by the
  tops of their capitals: the chapter title ("Romans 8"), Read View's book
  title, and on the glossary the first entry's heading.
- **On an article, the panel's top edge lines up with the card's top
  edge** instead. Matched to the title, which sits below the article's
  picture, the panel started below the fold, so opening it moved the card
  with no panel in sight. Top to top, the two cards sit side by side. Where
  the margin is too narrow, only the card moves; the search bar above it
  stays put.
- **The glossary gets a reading column with the desk on**, at the reading
  width and with the scripture pages' type sizes: the title as Study View's
  chapter title, each entry's heading as Read View's chapter headings, the
  text at 18px with a 1.75 line height, all moving with the Display tray's
  text size. Like the 52 measure, readers keep the old layout until the desk
  is released.
- **Notes on glossary entries and articles**, website only unless BDR
  changes the apps: idea N11.
- **Where the margin is too narrow for the 280px panel, the text column
  moves; the panel doesn't shrink** (a 220px minimum was tried and BVJ
  chose the 280px panel). Only the column moves: never the header, the tool
  row, the license band or the glossary's cream band. **On the glossary only
  the entries move; the hero stays centred**, since the panel starts level
  with the first entry. The glossary's column box matches Study View's
  exactly (the 52 measure plus 16px a side), so the two pages behave alike.
- **Raised, not decided: margin notes while the Notebook panel is open.**
  Decided 2026-10-07 (below).

### 2026-10-07 (the margin, and colour meanings)

- **A narrow window gets a floating notebook** (a change to 1b, built the
  same day). Where the panel would start covering the text, it becomes a
  floating window the reader can expand and collapse, instead of lying over
  the ends of the lines. See "Order of work", 1b, for how it was built, and
  "Still open" for the details that are recommendations.
- **The margin is the reader's choice.** A switch with three settings:
  notes shown, notes as dots, notes hidden (the wording can change). The
  left margin shows a note beside its verse; the Notebook panel on the right
  lists them; both can show at once. **Each note in the panel takes the
  reader to its place on the page.** Placement 2 and phase 1c follow this.
  The same day BVJ cut the switch to two settings and settled its details
  (next section).
- **Colour meanings (H1's legend) are dropped**, everywhere. BVJ agreed with
  BDR's lean (Zoom item 6), so this is settled for all three. Highlights
  keep their four colours, stored by the apps' names (C8), each with a
  second visual cue (C4; dropped 2026-10-09, a tint only). Screen readers announce the colour ("highlighted
  yellow"). Lists and exports group by colour. Read View's highlights stay
  off by default. The format drops the `legend` kind.

### 2026-10-07 (the margin switch)

BVJ went through the five recommendations for the switch and settled them,
changing three, then settled the details that followed (1, 6, 8, 11 to
15):
1. **Two settings, not three: notes shown or hidden**, as a box labelled
   **"My notes"** in the "Show" group. The label has to tell the reader's
   notes apart from the translation's footnotes, which sit beside it as
   "Footnote letters"; it matches M1's "Hide my notes". Dots stop being a
   setting and become what "shown" turns into where there isn't room.
2. **The switch is in two places, both full toggles**: the Display tray's
   "Show" group (beside verse numbers, footnote letters and key terms), and
   the Notebook panel itself, not a link from one to the other. They are
   one setting, so changing either moves both. It shows wherever notes can
   (Study View, articles, the glossary), and not in Read View (10).
3. **Shown by default.** Where there isn't the ~230px a note needs (C9),
   whatever the setting, each note becomes its marker glyph in a small
   circle (below).
4. **A note sits level with the first word it was made on**, not the start
   of its verse. A note in the apps can hang off a single word chosen by
   selection, so a verse can carry several, each in its own place.
5. **The marker glyph leads every note.** The apps' seven markers (note,
   emphasis, question, heart, bookmark, lightbulb, flame; W3), chosen by the
   reader for each note as in the apps, stand like a bullet point in front
   of a note shown in full, and alone in a circle where there isn't room.
   Notes are many per verse and each keeps its own marker, as in the apps,
   which syncing with them needs anyway.
6. **A circle lifts slightly on hover**, the usual small raise, and **a
   click opens the note the way a footnote opens** (the shared panel). A
   reader whose system asks for reduced motion gets a colour change instead
   of the movement.
7. **Going to a note from the panel: as recommended.** The page scrolls the
   note's place into view and briefly marks it in the margin; a circle
   opens its note; with notes hidden the words are marked instead; focus
   lands on the note. BVJ notes it matters less than it sounds, since a
   reader who picked the note in the panel can already read it there.
8. **M1 stays separate, and the most recent action wins.** M1 hides every
   note, highlight and mark at once; turning notes on while M1 is on brings
   the notes back, and only the notes (highlights and marks stay hidden);
   turning M1 on after that hides them again.
9. **Notes on articles and glossary entries (N11) use the same margin and
   the same switch.**
10. **Read View shows no notes.** It is for reading straight through, so
    the switch doesn't appear there and nothing a reader has written shows
    in its margin.
11. **Notes that would collide sit in a row, or stack.** Each circle sits
    level with its note's first word. Only where two circles would overlap
    does the later one go beside the earlier, while the margin has room,
    and past that it stacks below (revised the same day; it first grouped
    circles on neighbouring lines whether or not they overlapped).
    A note shown in full may run longer than the text it is attached to,
    and nothing changes for that alone. Only when it would run into the
    note below is it collapsed, by default, cut off where the next note
    begins; hovering or clicking expands it over the note below.
    **Revised 2026-10-13 (BVJ): a note in full shows three lines at most**
    until it is hovered, focused or clicked, even with nothing below it,
    and is cut sooner where the next note begins (`NOTE_LINES` in
    `src/lib/desk-notes.mjs`).
12. **The Notebook panel's list leads each note with its glyph too**, so a
    note looks the same in both places, and **each note is collapsed to two
    lines by default**, expanding on hover or click as in the margin. A
    toggle in the notebook lets the reader change that default to notes
    shown in full.
13. **Expanding or collapsing a note lasts for the visit to that page**,
    note by note, so several can be open at once (or several closed, for a
    reader whose default is notes in full). It applies in the margin and in
    the panel, and isn't remembered once the reader leaves the page.
14. **A cut-off note fades out** at its last line, so it never reads as a
    complete note.
15. **The keyboard matches the mouse.** Focus on a collapsed note expands
    it while it has focus, as hover does; Enter or Space toggles it and it
    stays that way, as a click does.

### 2026-10-07 (the margin notes' look)

Picked from a comparison page (Margin Note Fonts,
https://claude.ai/artifact/67HABptGCssM8NcMDBuws9, private), which also
tried out the behaviour above:
1. **Margin notes are set in Playpen Sans by default**, a handwriting face
   designed for legibility (TypeTogether, SIL OFL), and **the reader can
   switch them to Inter.** Shantell Sans was the runner-up; Patrick Hand and
   Kalam were set aside. Playpen Sans has Greek letters of its own, which
   word-study notes need; Hebrew falls through to the site's existing rule
   (Noto Sans Hebrew under Inter), so its stack ends in Inter.
2. **It applies only in the margin and only under the Default font.** A
   reader who chose Atkinson Hyperlegible or OpenDyslexic sees notes in
   that font. **The Notebook panel keeps its own font**, the same as
   everything else in it (BVJ: a note in the panel matches the panel, not
   the margin).
3. **Every note lifts on hover, focus or click**, onto the raised surface
   with a shadow, whether or not it was cut off.
4. **The words a note hangs on are lit while the note is hovered, focused,
   kept open, or open from its circle**, in a neutral tint that can't be
   mistaken for one of the four highlight colours. Several open notes light
   several passages.
5. **A note opened from its circle opens above or below** according to its
   place on the screen, and never over the words it hangs on.
6. **The font file loads only when it is used**: the desk on, the page
   holding notes, and the reader on the handwriting setting.
7. **The Playpen Sans / Inter choice sits beside the "My notes" switch**,
   in both the Display tray and the Notebook panel, worded "Handwriting /
   Plain" (BVJ, 2026-10-07, taking the recommendation).
8. **No dotted underline under noted words on the website** (BVJ,
   2026-10-07). The apps underline them because their glyphs are subtle and
   notes open only on a tap; here the note sits beside its line and lights
   its words, and a second dotted underline would collide with the term
   lens's. The noted words still need a route a screen reader hears (C24),
   which 9 provides.
9. **A note begins with the words it hangs on, for screen readers only**
   (BVJ, 2026-10-07): "My note on ‘nothing is now a verdict’, Romans 8:1",
   then the note, with the quoted words hidden from view. A long selection
   is shortened to its first ten words or so and "…". The words come from
   the record's own quote, so nothing new is stored. Nothing hidden goes
   inside the scripture itself: Copy text, the handout and the desk's
   anchor reader all read the verse's text off the page.

### 2026-10-08 (the Greek tab)

BVJ asked whether the desk could show the SBLGNT beside the LIT, with
parsing and lexical information from openly licensed sources. None of it
needs the alignment's phase 2 (see "Ready for the Greek text"): parsing and
lemmas already exist for every SBLGNT word. Only the word-to-word link waits.

**Decided (BVJ):**
1. **Tabs in the Notebook panel**: "My Notes" (BVJ, later the same day;
   it holds bookmarks and highlights too), "This verse" (N10), then Greek
   and Versions (item 12). No Commentary tab
   (item 10). BVJ's idea, preferred over a Greek column of its own
   beside the LIT, which would have put three columns side by side.
2. **The Greek tab lines up with the LIT paragraph by paragraph and follows
   the page as it scrolls, and the reader can also scroll it on its own.**
   **Revised later the same day (BVJ):** the versions, the Greek included,
   needn't line up with the LIT. Each is shown in its own paragraphs and
   scrolls on its own, without following the LIT.
3. **Computer only**, like the rest of the desk. Tablets and foldables were
   considered and left out.
4. **MorphGNT supplies the lemmas and parsing** (CC BY-SA 3.0) wherever it
   has the text. What the LIT prints and MorphGNT lacks is borrowed and
   credited separately. In published chapters that is two passages
   (checked 2026-10-08; check again when Acts and Revelation publish):
   - **John 7:53–8:11.** SBL added it to the SBLGNT text in its version 1.2
     data (2023-07-10), in double brackets, so the Greek is the SBLGNT's own;
     MorphGNT is older. The parsing comes from MACULA Greek (CC BY 4.0),
     whose SBLGNT edition is built on that release.
   - **Romans 16:25–27.** Still not in the SBLGNT text, but its apparatus
     note at 16:24 prints the Greek, as the reading of Westcott–Hort,
     Tregelles and NA28. The parsing comes from MACULA's Nestle 1904
     edition, matched word by word; a word that doesn't match gets none.
5. **Two lexicons, one shown at a time, the reader's choice**: the UBS
   Dictionary of the Greek New Testament (a revised Louw–Nida; CC BY-SA 4.0)
   and STEPBible's brief lexicon (TBESG, mostly a corrected Abbott-Smith;
   CC BY 4.0). Under STEPBible, the full Liddell–Scott–Jones entry (TFLSJ,
   CC BY 4.0) is a button that is always visible, so it is plain that LSJ is
   there. (**Since 2026-10-13 a heading with the entry always shown**, BVJ;
   see that date.)
6. **Differences between a lexicon and the LIT are expected**, and the
   LIT's footnotes give the reasoning.
7. **The SBLGNT's apparatus is shown, or its text-critical signs are
   hidden.** Shown: at the end of the Greek tab, below the text, and each
   sign in the text opens its note. (It was to arrive beside the LIT's
   footnotes while the tab followed the page, which item 2's revision
   dropped.) SBL publishes it with the text, under the
   same CC BY 4.0, comparing Westcott–Hort, Tregelles, NA28 and
   Robinson–Pierpont.
8. **N10 "This verse" stays**, and gains the verse's Greek beside its
   footnotes, the reader's notes and other translations of it.
9. **The other versions are in the desk's first release** (**reversed 2026-10-11: deferred indefinitely**; BVJ, later the
   same day), one at a time: the KJV, the Open English Bible and the World
   English Bible stored on the site, and the CSB, NASB 2020 and NIV through
   API.bible as D7 describes. The NRSVue and CEB are shelved for a possible
   second version.
10. **Commentaries**: the public-domain ones aren't worth including, and the
    Tyndale Open Study Notes (CC BY-SA 4.0) were looked at and skipped: they
    are keyed to the NLT's wording, and on Romans 1:26–27 and 1 Timothy 2
    they argue against the LIT's own notes. The one kind wanted, a
    scholarly, noncommercially licensed commentary on the whole New
    Testament from a liberationist perspective, doesn't exist under an open
    license (the search is below), so **there is no Commentary tab**.
11. **The reading column is 48 on Study View chapters while the notebook is
    open, and 52 when it is closed.** The glossary and articles stay at 52
    always, and so do intros and Read View (BVJ confirmed both the same day:
    neither gets the Greek or the versions). Measured on
    Romans 8 at the default size, with nothing moving: the open panel gets
    384px in a 1440px window, 347px at 1366 and 304px at 1280. Moving the
    column left stays acceptable where it's needed, but is to be avoided
    where reasonably possible. Opening or closing the notebook reflows the
    text there, so both keep the line being read in place; a page that
    opens with the notebook open is set at 48 before it first paints.

12. **The tabs are My Notes · This verse · Greek · Versions** (**Versions deferred indefinitely, BVJ, 2026-10-11**; BVJ, later
    the same day), the second of three arrangements tried on the comparison
    page "Notebook tab widths"
    (https://claude.ai/artifact/Rf3qCLH6Rr25NAtgadxKs4, private). The
    Versions picker lists the English versions; the Greek has its own tab.
    **No Parallel tab or setting**: "This verse" already shows the verse in
    every version.
13. **The panel starts with the margin it gets, and the reader can drag the
    widths of the three columns**: their notes, the LIT and the notebook
    (BVJ, later the same day). The fixed 380px minimum (A), which moved the
    column in windows under about 1440px, was set aside. **Nothing shows
    between the columns at rest** (BVJ: a line there distracts): the pointer
    in the gap gets the resize cursor and a small grip beside it, and a faint
    hairline appears only while dragging. **The widths last for the visit**
    (BVJ, the same day): kept in `sessionStorage`, so every page and reload
    in that tab keeps them, and closing the tab returns the next visit to
    the defaults. A link opened in a new tab starts with the defaults; a
    browser restoring its tabs after a restart usually restores them too.
    The site already counts a visit this way (`lit_pv`).

**Recommended, not decided:**
- **The draggable widths' details** (item 13), as built on the comparison
  page, and **built that way on the preview 2026-10-08** ("Order of work",
  1c) for BVJ to judge:
  - **Two handles**, each trading width between its two neighbours: one
    between the notes margin and the LIT, one between the LIT and the
    notebook. Each is a focusable separator the arrow keys move too (the
    ARIA window-splitter pattern), so it isn't mouse-only.
  - **Kept as the LIT's measure and the notebook's width**, for the visit
    (item 13), with the notes margin taking what's left. The measure stays in
    the site's character unit, so a text-size or font change keeps the
    line's length. The LIT stays between 36 and 72 (about 46 to 92 letters a
    line in Inter), and the notebook at least 280px.
  - **A narrower window keeps them as far as it can**: the notes margin gives
    way first (notes become circles under about 230px), then the notebook
    down to 280px, then the LIT down to 36, then the floating notebook.
  - **Stamped before first paint**, like the 48 today (the pre-paint script
    reads `sessionStorage` as readily as `localStorage`), so a page never
    jumps on load; dragging keeps the line being read in place.
  - **"Reset widths"** in the panel's settings and the Display tray, and the
    first-use tutorial (D8) shows where the handles are, since nothing shows
    them at rest.
  - **Study View only, with the notebook open.** Closed, the page goes back
    to the centred 52. Read View, intros, articles and the glossary keep
    their fixed widths.
- **SBL's own files are the text of record.** MorphGNT and MACULA supply
  only parsing, and the build checks that their words match SBL's.
- **Pairing and following** (each LIT paragraph paired with the Greek
  verses that start in it, the tab moving with the page): **superseded the
  same day** by item 2's revision. Instead: each version in its own
  paragraphs, opening at the verse being read, with a "Go to verse 18"
  button to catch up.
- **Word details dock at the foot of the tab**, with the lexicon switch,
  instead of opening in the floating panel the term lens uses (which "Ready
  for the Greek text" had assumed). UBS's references give word positions, so
  its entry can open on the sense UBS assigns at that word; the build matches
  them by lemma and occurrence, since UBS numbers words in its own text.
- **The Greek tab wants about 380px.** One minimum for every tab means
  switching tabs never moves the text, like the floating notebook's rule
  (2026-10-07); a minimum per tab moves the text less often overall. Leaning
  to one.
- **"This verse" as a tab of its own**, since it draws on all the others.
- **Licenses**: files built from MorphGNT or UBS go out under CC BY-SA 4.0
  (MorphGNT's 3.0 allows a later version); STEPBible's stay CC BY. Nothing
  from the LIT goes into a share-alike file: the glossary link and "rendered
  here as…" stay in the page's own data, as the term lens's does.

**Found along the way:**
- **SBLGNT 1.2 prints John 7:53–8:11**, so the LIT's footnotes there
  (john-7 fn-ff and john-8 fn-k: "does not include this section") and
  CLAUDE.md's SBLGNT table described the 2010 edition. SBL's apparatus at 7:52
  still lists the passage as a Robinson–Pierpont addition. The Greek tab
  would have shown it as SBLGNT text beside a note saying the SBLGNT lacks
  it. **The footnotes were reworded 2026-10-11** (see "Decisions"). CLAUDE.md's
  SBLGNT table had already been updated to name both editions (checked
  2026-10-13).
- **MorphGNT's README still says the SBLGNT text is under its old EULA**, and
  CLAUDE.md's MorphGNT paragraph repeated it (corrected 2026-10-13, with 1f). SBL's own release has been
  CC BY 4.0 since version 1.1 (2022-12-19).
- **MACULA's SBLGNT edition is carried over from its Nestle 1904 edition**,
  with some glosses and semantic domains still missing, and its domain fields
  are "used with permission" only. That is why it supplies only the two
  borrowed passages.
- **The commentary search** (2026-10-08) found no whole-NT liberationist
  commentary under any open license. Nearest: single studies under
  CC BY-NC-ND (Brill's open-access default; Globethics theses such as
  Sintado's ecojustice readings of Mark, Romans and Revelation). RIBLA is
  free to read in places but not licensed for reuse; SBL Press's
  International Voices in Biblical Studies is open access with its license
  unstated; freentcommentaries.org is Reformed evangelical and AI-drafted.
  *HTS Teologiese Studies* publishes contextual readings under CC BY 4.0, one
  article at a time. Other routes: links per chapter (no license needed),
  asking a publisher or author for permission, or the Collective's own
  writing.

### 2026-10-09 (BDR's proposal, drafts 3 to 4d)

BVJ read what BDR's proposal had added since draft 2 (summarized under "BDR's
answers and requests (2026-10-09)") and answered six questions:
1. **A note edited on two devices: go with BDR.** The newer writing wins and
   the older version is discarded (the Zoom's item 15). With BDR's answers
   to rules a to e the same day, the merge rules are settled; the website's
   "keep both" plan and its `conflictOf` copy are dropped.
2. **Pinned footnotes: agreed, by November, as part of phase 1c.**
3. **The encryption spec: agreed.** BDR's Claude drafts it and its test
   vectors as a pull request here (the Zoom's item 14). **BDR's scope in the
   repo is widened.** In BVJ's words, there is no danger in anything BDR does
   in the repo, since nothing can merge without review and approval. So his
   Claude works freely on /apps, /privacy, encryption and app syncing, and
   elsewhere asks BDR "are you sure?" before going ahead, without barring
   him. `BDR-ONBOARDING.md` carries the rule.
4. **Whether plan A is tested at all** (the paused spikes): **on the Zoom's
   agenda.**
5. **The apps' launch sheet: agreed.** Sync is announced once in What's New
   and kept out of the onboarding tour.
6. **Naming: the names differ on purpose and stay** (the Zoom's item 16).
   The Notebook holds more than the reader's notes: its **My Notes** tab is
   the apps' My Notes, and its other tabs (This verse, Greek) are
   things the apps don't do. **"Study Desk" is the project's name**, never
   shown to readers, and is larger than the Notebook: it also covers the
   margin notes, the menus' actions, sync and encryption.

### 2026-10-09 (highlights)

- **Highlights are a tint and nothing else** (BVJ, after seeing three
  mocks on Romans 8: "I appreciate trying to be sensitive to color
  blindness. I think it's just too much."). This drops C4's second visual
  cue, which until then had been "yes". The first build gave each colour its
  own underline (solid, double, dashed, wavy); BVJ pointed out that any
  underline meets the term lens's dotted one under a key term. The two other
  ways tried were an overline, which crowded the line above, and a patterned
  bar in the margin beside the highlighted lines. What stays from C4: every
  highlight is named in words wherever a reader can ask (the verse number,
  This verse, My Notes), and the colour buttons are named for screen
  readers. The apps' highlights are colour only too.

### 2026-10-10 (the change notice)

- **The change notice's defaults are approved** (BVJ, the day it was built
  on the preview; "Order of work", 1c, "Built fifth"): its wording in the
  apps' two registers; a change of typography alone raising no notice, with
  the marked words deciding rather than the rest of the verse; a note on
  whole verses noticing when their wording changes; a flag in the margin for
  a highlight, with its two-arrow glyph; the card's layout, Keep leading;
  Show in the text taking a highlight to its `#v3` address; Keep from the
  whole-verse fallback dropping a note's quote, with "Mark the new words"
  left for later; Keep not merging a kept highlight with its neighbours;
  and notices judged only for chapters on the page.
- The format's side of it (no notice for typography alone, the notice on
  whole-verse notes, what Keep writes) stays a **proposal for draft 2**:
  the apps still have to agree it (`STUDY-DESK-FORMAT.md`, "Finding a mark
  again").

### 2026-10-11 (other versions deferred)

- **API.bible, and the whole idea of a tab showing other versions, are put
  off indefinitely** (BVJ). **None of it is in version 1 of the Study Desk.**
  This replaces 2026-10-08's decisions that the other translations are in the
  first release (items 9 and 12 of "the Greek tab", and D7).
- **What goes out of version 1:** the Versions tab; the versions in "This
  verse"; 1e (the Worker, the key, the tracking script, the copyright
  notices); and the stored KJV, OEB and WEB with their numbering maps, which
  only fed that tab (recorded as out with it, since the decision was about
  the tab and the idea behind it; BVJ to say if the stored public-domain
  versions should come back on their own).
- **The tabs are My Notes · This verse · Greek.** Greek (1f) stays in the
  first release. The 48-wide column with the notebook open stays as decided,
  since the Greek tab still needs the room.
- **What stays on file, unbuilt:** D7's survey and API.bible's terms as read
  on 2026-10-02 and 2026-10-08, so the work isn't repeated if the idea
  returns. Nothing was built for it, so no code is removed.
- **Closed by this:** talk-through item 21 (API.bible's terms) and the
  "Still open" D7 items. The privacy page needs no FUMS paragraph, and
  DISASTER-RECOVERY.md gets no new Worker. The question of linking out to a
  verse elsewhere (D7's fallback) is also left aside for version 1.

### 2026-10-11 (the John 7:53–8:11 footnotes)

- **The footnotes now say the SBLGNT added the passage** (BVJ's wording;
  john-7 fn-ff and john-8 fn-k, kept byte-identical). The sentence that said
  the SBL Greek New Testament "does not include this section" now reads: "The
  SBL Greek New Testament, the source text for this translation, originally
  did not include this section, but it was later included in the 2023
  edition." Nothing else in either note changed. This clears the "before it
  ships" item for the Greek tab (1d, 1f): the tab can show the passage as
  SBLGNT text beside a note that no longer says it lacks it.
- **Still to do outside this change:** the same edit in the Word master,
  where the wording is authored (the repo is not the origin of the
  translation; `FOLLOW-UP-RECONCILIATION.md`'s back-port list), or the next
  restore from the master will bring the old sentence back. (CLAUDE.md's
  SBLGNT table, listed here too, already named both editions; checked
  2026-10-13.)
- The footnotes are in the text of published chapters, so this reaches the
  apps' "Translation Updates" feed and moves the API content version like
  any wording change. A reader's mark on those notes' words, if the desk
  ever pins footnotes, would see it as a change.

### 2026-10-12 (phases 1a and 1c finished)

BVJ asked for 1a and 1c to be finished, with a recommendation on the one
question BDR's answers left open, gone ahead with and noted here in case BDR
wants it changed.
- **Two trash records of one deletion: the later deletion, with the newer
  content.** The website's first proposal (2026-10-05) kept the earliest
  deletion; rule b, answered since, made that wrong, since an edit between
  the two deletions would bring back a record the reader deleted after
  editing it. Built in `src/lib/desk-merge.mjs`; **for BDR to confirm or
  change** ("Still open").
- **The merge engine** (1a) and **pinned footnotes** (1c) are built; see
  "Order of work". That leaves 1d and 1f in phase 1.

### 2026-10-12 (phase 1d)

Phase 1d was built the same day ("Order of work", 1d). One decision from BVJ:
- **N8, the hidden passage, is held until after the Zoom** (item 17 on the
  Zoom's list). BVJ: "I'm not 100% sure about the hidden passage feature",
  then "Hold it, revisit after the Zoom." It was built and kept out of the
  1d change, on `claude/desk-1d-hidden` (commit 0c95d7d) and
  `claude/desk-1d-search` (commit a933c55). Nothing about it ships, and the
  help page and privacy paragraph don't mention it. The 2026-10-01 decision
  (blur, one click to show) stands as the design if it goes ahead.
  **Settled 2026-11-10: it doesn't** (see that day's decision).
- Saving live into a chosen file (D1) still waits on T3, as planned.
- Everything else 1d chose where nothing was decided is a recommendation,
  listed under "Order of work", 1d, and "Still open".

### 2026-10-13 (the interleaf set aside)

BVJ, after trying the preview: "I think I'm not sold on the interleaf
feature. It seems redundant to the notes in the notebook and in the left
margin and breaks up the scripture text."
- **N7, the interleaf, is out of this release.** It was built the day
  before (C13's "open on request" rule included). Commit aacdc92 reverts the
  merge of its code and drops the help page's section on it; the code stays
  on `claude/desk-1d-hidden` (commit 1f27b2e). To bring it back, revert
  aacdc92; merging the branch again would do nothing.
- Its one argument the margin doesn't cover was windows too narrow for the
  margin, where the notebook floats. That is an observation, not a
  recommendation.
- **N8's branch is affected.** `claude/desk-1d-hidden` (0c95d7d) sits on top
  of the interleaf commit and edits `interleaf.js`, so reviving N8 means
  rebasing it onto main without 1f27b2e, or reviving N7 too.

### 2026-10-13 (the Greek tab built; 1g and 1h)

- **1f was built** ("Order of work", 1f, "Built"), so phase 1 is done
  apart from N8's hold, and the release question is open.
- **The full LSJ entry is a heading that always shows, not a button**
  (BVJ, after trying the preview): under STEPBible, the brief entry, then
  "Full LSJ entry" as a heading with the entry under it. This refines item
  5 of 2026-10-08, which had it as an always-visible button.
- **1g, an interleaf for the Greek**, and **1h, searching the Greek**, were
  added as ideas to explore (BVJ). BVJ asked that 1g not be brainstormed
  yet. 1h was kept apart from 1f rather than added to it, because it needs
  a corpus-wide index and a place in search of its own.

### 2026-10-13 (1h: English and Greek apart; the glossary bridge)

- **One query never gets both English and Greek results** (BVJ, after
  trying /search, where the Greek sat under the English pager and vanished
  on page 2). Greek letters or a Strong's number give the Greek alone; any
  other query gives exactly the search as it was before 1h; and the type
  menu gains "Greek" (option b of three), so a transliteration or an
  English gloss is searched in the Greek when the reader asks. The Greek
  takes the same numbered pager as the English verses. This replaces the
  tray rule for Latin queries (2026-10-13, "1h's open details"): the tray
  no longer shows Greek for an English query unless "Greek" is picked.
  Greek queries also lost the three-letter minimum, for ὁ and ἐν.
- **The glossary bridge** (BVJ: build it, and widen it once alignment
  phase 2 covers the NT): under "Greek", the LIT's own renderings of the 47
  glossary terms reach their Greek first ("justness" → δικαιοσύνη,
  "self-preservation" → σάρξ), showing only the verses the LIT renders that
  way. Gated as /glossary is, kept out of `public/greek/` (it is LIT
  content), built with the site (`build:greek-bridge`). Verse-level for
  now: a verse counts if the LIT renders the term there.

### 2026-10-13 (1h built)

- **1h was built** ("Order of work", 1h, "Built").
- **A word's form, lemma and Strong's number start a search** (BVJ, while
  1h was being built: "on right-click or by clicking"). Built as plain
  clicks, since a right-click menu is out of reach for keyboard and
  screen-reader users.

### 2026-10-13 (1g shelved; 1h planned)

After exploring both (the findings are under "Order of work", 1g and 1h):

- **1g, the interleaf for the Greek, is shelved for the future.** What the
  exploring found is kept with it.
- **1h follows the recommendations**: search by Greek script with or
  without accents (any form of the word), by Strong's number, by
  transliteration, and by an English lexicon gloss. **agreuō and agreuo
  return the same results**: macrons and other marks are ignored.
- **The main search bar searches the Greek, and the Greek results show for
  every reader.** **Clicking one opens the Notebook to the Greek tab** at
  that word.
- **None of it is visible before the public launch**: until the Notebook is
  released, readers without the preview see no sign of the Greek search.
- **A second search field in the Greek tab is fine** if there is room for
  it visually.
- Nothing was built: the plan is written for when it's time.
- **Its three open details, settled the same day** (BVJ): a Greek result
  opens the Notebook even when the reader closed it; a Latin query (a
  transliteration or an English word) shows a Greek group in the search
  tray only on an exact transliteration key or a gloss that is the query
  word, at most three words, below the scripture groups, while /search
  always shows it; and **1h is built before phases 2 and 3 begin**.

### 2026-10-13 (BVJ's answers on the preview)

The first five confirm what the preview already does.

- **Playpen Sans at weight 500** for margin notes. Its size is still to
  tune (tuned later the same day: 16px; see below).
- **Bookmarks show on the page**, as the red mark.
- **The verse number names a verse's notes** for screen readers ("Verse 1,
  1 note of mine").
- **The tour is offered once and replays on demand** (D8).
- **Read View's notebook holds the reader's own things.**
- **The floating notebook's five behaviours are confirmed**, with one
  change: **the notebook starts open and minimized** on every page, rather
  than closed. Closing it and restoring it are remembered, so the next page
  opens as the reader left it, and **the reader can change the default**,
  on the notebook page: "When a page opens, the Notebook panel is" As I
  left it (the default), Minimized, Open or Closed (`lit-desk-start`; the
  rule is `src/lib/desk-start.mjs`). A chosen start wins over what the
  reader did last, and a floating notebook still collapses by itself. Built
  the same day; (Superseded 2026-10-14: only an expanded notebook narrows
  the column to 48, so a Study View chapter opens at 52 by default, minimized.)
- **"Show notes in full in this list" was awkward** as a checkbox at the
  panel's foot. It became **"Open all" / "Close all"** at the right above
  My Notes' list, with each note's caret kept (BVJ chose both). It is the
  same remembered setting (`lit-desk-list`), so it opens pinned footnotes
  too; "Close all" also closes notes opened by their carets. It shows only
  when a note is cut off or a footnote is pinned.
- **No message to STEPBible** about the project.
- **1d's and 1f's other defaults are accepted**, including hosting the
  full LSJ on the site.
- **1g and 1h are part of phase 1**: phases 2 and 3 wait until both have
  been explored.
- **No release before phase 1 is completely done**, and perhaps not until
  phases 1 to 3 are.
- **STEPBible's data is pointed to its source**: `public/greek/LICENSE.txt`
  no longer calls the `step/` and `lsj/` directories licensed for reuse, and
  sends anyone wanting the lexicons to github.com/STEPBible.

### 2026-10-13 (BVJ's answers on the defaults)

- **N11's four provisional choices are confirmed as built**: the slug
  rule, the rule for quoting prose, the field names, and the ways in.
- **1h's defaults are accepted**, all of them.
- **1c's other defaults are confirmed**: the second slice's ("This
  verse", M1 on H, the remembered tab, the width handles' steps), the
  highlights' (Remove highlight erasing only within the words, among
  them) and undo's.
- **Margin notes are slightly larger**: 16px at the default text size,
  up from 15. Built the same day.
- **A note in the margin shows three lines at most** until it is
  hovered, focused or clicked, even when nothing is below it; one that
  would run into the next note is cut sooner, as before. Built the same
  day.
- **The tour puts the names of things in quotation marks** ("My Notes",
  "This verse", "Greek", the "My Notebook" row and its buttons), as the
  help page does. Built the same day. BVJ also found the tour too thin:
  it now walks through how to use the features, with **steps that act and
  leave nothing behind** (built the same day; "Order of work", 1d).
- **Construction search and searching by parsing go in phase 2**, **word
  families are deferred indefinitely** (probably not a version 1
  feature), and **the transliteration pass goes on FIXLIST.md** (all
  2026-10-13).
- **Leaning toward releasing after phase 3**, not decided (under "Still
  open").
- **The tour tells a bookmark from a ribbon** (BVJ asked, 2026-10-13):
  the bookmark step says a bookmark stays on its verse, and a step of its
  own, "A ribbon for a reading", says a ribbon is a named place that moves
  with the reader once opened from "Places". Built the same day.

### 2026-10-13 (the Greek on draft chapters)

- **BVJ decided the Greek tab is offered on draft chapters too.** The Greek
  data already covers all 260 chapters, so a draft (Acts, Revelation) can show
  the SBLGNT beside the dictionary even with no LIT text yet.
- **How:** a draft page names its chapter in `data-draft-book` and
  `data-draft-chapter`, which `greekChapter()` (`desk/page.js`) reads; the
  panel's Greek tab and the “Show the Greek” command use it.
- **A draft has no “This verse” tab, no “Go to verse” button and no footnote
  letters**, since it has no LIT verses, notes or text to go with the Greek.
- **Drafts still never set the last-read attributes**, so they do not count
  for “Continue reading”.
- **It closes a gap:** a Greek search result in a draft chapter used to land
  on the draft page with nothing to show; it now opens the Greek at the word
  (`greek-link.js` already works wherever the panel offers Greek).

### 2026-10-14 (Greek search commands)

Settled by BVJ on a switchable mockup of /search, the tray and the Greek
tab, while planning the rest of 2a ("Order of work", 2a):

- **One "Search commands" window holds the instructions** (BVJ: a list of
  commands, opened from a link, dragged like the verse menu, and staying
  open through clicks elsewhere so it can sit beside the box while the
  reader types). It takes the place of most of the buttons, instructions
  and examples the features would otherwise add to the pages; BVJ judged
  the first trim too bare, so these stay on the page because they use space
  that is empty anyway or say back what was typed: the search said back
  above the results, examples where an empty search's results would be,
  the placeholder, words for every symbol, and a fuller link label
  ("Search commands"). A step in the tour introduces it.
- **It closes** on its × or Escape, on going to another page, and, opened
  from the Greek tab, when the Notebook is closed or minimized. BVJ agreed
  to three further recommendations: opened from /search or the tray, the
  Notebook doesn't affect it; switching away from the Greek tab closes it;
  and the Notebook collapsing by itself closes it.
- **The syntax**: dots join filters to a word (πίστις.gen; BVJ chose
  dots over brackets); **a comma joins the words of a construction** (BVJ:
  separating with spaces isn't obviously additive); **a slash means
  "or"**; and **every command has a full word too** ("and", "or", "any",
  "exact", "within 3", "next to", "anywhere", "any order").
- **A command word can be meant as a word** (BVJ: "any" could be an
  intended search, and "exact"). So quotes always mean the word itself, and
  a command word alone is searched as a word. Built as: one bare word is
  always a word, parsing words included ("perfect", "genitive").
- **The window opens by itself once** (the first time "Greek" is picked),
  **and has a builder** (a word and pickers that write the command); both
  were tried as switches on the mockup and kept.
- **Either of two filters** (BVJ, 2026-10-15, asking for genitive or
  dative): built with the slash and "or" that already joined two words,
  so πίστις.gen/dat and "pistis genitive or dative" find either case.
- Not settled, built as recommended: two words with only a space between
  them (a phrase pasted from a verse) are read as a construction too, while
  the window and the examples teach the comma.

### 2026-10-16 (footnotes that cite this verse, in 2a)

- **The This verse tab lists footnotes that cite the verse**, as a read-only
  2a piece beside N4's "Notes that cite this verse" (BVJ, 2026-10-16). Each
  citing footnote is its own entry, shared footnotes are not deduped, and
  same-chapter citations are included with no special label. Relative
  references are written out in the text, not resolved in code. Sefaria,
  eBible and translation-tagged references are left out. Recorded in 2a
  above; built on this branch only after BVJ's go-ahead.

### 2026-10-15 (placing N9, N6, N5, B2 and D4)

- **N9 is in 2b, N6 is in 2c** (BVJ, 2026-10-15). N6's "For discussion"
  section needs sheets, so that part follows phase 3.
- **N5 is version 2** (BVJ, 2026-10-15).
- **B2 is shelved** (BVJ: "sounds like a note"; "maybe shelve it"). Its
  label already exists on plain bookmarks, so only the "how you got there"
  trail is shelved. Read "maybe" as shelved; it is easy to reverse.
- **D4 is in phase 3, last** (BVJ, 2026-10-15). The panes on /desk cover
  most of its job, so it is decided once /desk exists.
- **The "Any time" items** are now just the apps' license-terms link.

### 2026-10-15 (N2, H2 and M4 shelved: version 2)

- **N2, H2 with C23 and M4 are shelved** (BVJ, 2026-10-15), and so is the
  word pane proposed for 2c under D9. They are version 2 material and
  leave phase 2c.
- **The rule (BVJ, 2026-10-15): anything deferred or shelved is not in a
  phase of version 1's development.** It keeps its entry, for version 2,
  under "Version 2" in "Order of work". What is in a phase is version 1.
- **Applied the same day**: M10 is out of phase 2a; 1g is out of phase 1
  and 1e is out of phase 1's list; word families are out of phase 2's
  text; D7's public-domain part is out of phase 1c; N7 is listed under
  version 2.
- **Stays in version 1** (BVJ, 2026-10-15): M11, the one piece left in
  2c; and the Greek pane in /desk (D9). An interlinear-style interleaf is
  version 2. **N8, the hidden passage**, is held until after the Zoom and
  stays in 1d until then.
- **Knock-on**: the record kinds `glossaryId` (N2) and `markRule` (H2) stay
  in `STUDY-DESK-FORMAT.md` for now. Whether they stay as reserved kinds
  can be decided later (under "Version 2").

### 2026-10-15 (M10 shelved)

- **M10, "your notebook where you already look", is shelved** (BVJ,
  2026-10-15), after it was built on the preview the same day: the
  "Verses in my notebook" filter on /release-notes, "My notes on this
  term" under a /glossary entry, and "Your notes here" in Go deeper. The
  code is kept on branch `claude/desk-2a-m10` and taken out of the tree,
  so /glossary no longer carries the `data-words` attributes it needed.
  B3 and N4 stay. No reason was recorded.

### 2026-10-14 (the tour offer)

- **The tour is offered in a window, not a card** (BVJ, after a mock on
  Romans 8). It opens the first time the reader expands the Notebook, once
  "Where should your notebook live?" is answered, **beside the Notebook**
  (over it only where there is no room), with its top level with the
  Notebook's. It drags by its header. Three answers:
  - **Take the tour now**;
  - **Remind me later**: offered again on a later visit, never again on
    this one. The ×, Escape, closing or minimizing the Notebook, and leaving
    the page all count as this, since an offer shown is written as "later"
    until it's answered;
  - **Don't show this again**: no offers of the tour at all, including
    "There's something new in the tour." The tour stays in the panel's
    foot, the help page, and the `tour` command.
  After the home question rather than before it (BVJ). **A later visit is
  built as a later day** (a recommendation, for BVJ to judge on the
  preview): a day is the same in every tab, where a visit can't be told
  apart from a second tab opened a minute later. Stored as markers in `lit-desk-tour`
  (`later:<date>`, `never`); /privacy's paragraph now says that key keeps
  the reader's answer too.
- **The window is a reusable layer**, `src/scripts/float-window.js`: a
  click outside doesn't close it, and it doesn't take the shared panels'
  one slot. 2a's search commands window is planned on it.

### 2026-10-15 (D9: the desk as a page of its own)

- **D9 joins phase 3: phase 3 is sheets and the desk** (BVJ). The desk
  gets a page of its own, `/desk/`, with one to four panes (the LIT text,
  My Notes, This verse, Greek, footnotes, sheets, and Go deeper's place
  open), in columns, rows, 1×2, 2×1 or 2×2, resizable, and a layout the
  page remembers.
- **Sheets are edited only in /desk.** A sheet's own address is for
  shared links, present mode and printing.
- **Phases 2b and 2c come after phase 3.**
- **The scope isn't cut to make a date**: "no need to compress the scope
  to make it go faster. We'll be fine."
- **Not for now**: other versions (D7). **No**: the interleaf (N7), which
  My Notes covers. **Yes**: the Greek interleaf (1g) and footnotes in the
  margin (X11), as the Greek and footnotes panes.
- Still open, under D9: chapter, book or whole-corpus scrolling in the
  text pane; where Go deeper goes; whether a rich-text document is part of
  sheets or its own pane (and its record format); the word pane for 2c.

### 2026-10-18 (Phase 3a: the /desk mockups)

Five questions mocked as one private claude.ai page, "Study Desk Mockups"
(John 3, John 4 and Romans 8, with made-up notes and a made-up sheet).
BVJ's answers, the same day (details under D9, "Phase 3a's answers"):

- **Layouts**: the Layout menu, **with dragging a pane to split another
  included too** ("A but B is included"). Every arrangement mocked works
  except **four rows, which is left out**.
- **The sheet's own address is `/sheets/`**, beside `/desk/`, as
  recommended.
- **Go deeper is a "This chapter" section at the foot of This verse**, as
  recommended.
- **A formatted document is part of sheets**, as recommended, and more:
  **several templates and customizable modules, plus a "template" that is
  a blank canvas with the full rich-text formatting options**, for a fully
  original document.
- **The LIT pane scrolls the whole corpus, with no additional options**, as
  recommended.

The mockup's four smaller calls, the same day: **agreed** that a pane needs
at least 280px by 160px, that the original layout is the LIT text beside
My Notes, and that the layout is kept in this browser. **One of each
pane, recommended, was not taken**: BVJ could see reasons for two LIT,
Greek or sheet panes, asked for more detail on how following would work,
and chose **option B**: several of a kind, the following panes following
the LIT pane last worked in, with a Stay here pin (D9, "Phase 3a's
answers", 6; the three options under "Still open"). The 3a to 3k
split itself is still a proposal BVJ worked within but hasn't confirmed.

### 2026-10-18 (Phase 3b: the sheet format)

- **The sheet's inner shape is approved** (BVJ), as the website proposed
  it in STUDY-DESK-FORMAT.md, "Sheets (kind 9)": one record per sheet, so
  two computers editing one sheet before they meet keep the later save
  (every module has its own id, so module-by-module merging can come
  later); six modules (passage, text, question, space, key terms box, page
  break), any of them leader-only; passages as references read from the
  live text, with a copy of their wording kept for S2's comparison only;
  blanks with no hint, the traditional word or the leader's own; footnote
  choices named by their text, with the spoiler default worked out live.
- **The rich-text set** (BVJ): paragraphs, two heading levels, quotations,
  a horizontal line, bulleted and numbered lists nested three deep, bold,
  italic, underline, strikethrough, superscript, subscript, links and line
  breaks, **plus text alignment** (center, right, justified). **Then, the
  same day, named styles** (BVJ): fonts (Sans, Serif, Display,
  Handwriting and Atkinson Hyperlegible), sizes (Small, Large, Larger),
  five text colors (red, blue, green, purple, gray) and the four highlight
  colors as backgrounds, each beside the default. Stored as names, never
  values, so themes, print and contrast decide how they look, and a
  reader's accessibility font still wins on screen. Left out: images and
  tables. The set can grow later but never shrink.

### 2026-12-29 (asks 62 and 63: one line on iOS's sign-in sheet, passkeys may wait past iOS 2.3, and a note that arrives by itself)

BDR asked BVJ two things on 2026-12-23 (`STUDY-DESK-FOR-THE-APPS.md`, ask
62) and two on 2026-12-29 (ask 63). On ask 62 the website's Claude gave a
recommendation for each, and BVJ said to put them to BDR “as my asks.”
**Both are for BDR to confirm** (ask 64), and nothing is built or changed
until then.

1. **Signing in on iPhone or iPad may make the Notebook at once, as BDR
   ruled, with one line about the spare key on the sign-in sheet.** BDR had
   ruled the line out, as part of the Terms and the privacy policy. BVJ
   asks for it because `/privacy` twice gives the reader's choice at setup
   as the reason our service may keep a Notebook it can open, and the legal
   research's section 10 asks for a line the reader sees before the button.
   So `/privacy`, the spec's step 4, and the research stay as they are.
2. **Passkeys may wait past iOS 2.3, if iOS 2.3 still lets every signed-in
   reader turn end-to-end encryption on**, as “This device only” with a
   recovery code, which needs no passkey. This loosens “passkeys at launch”
   (2026-11-23) for iOS 2.3 alone. The cost: no way in there for a reader
   who wants neither Apple nor Google. The spec's “Passkeys, at launch”
   gets the exception once BDR says yes.
3. **A new note shows on an open page by itself.** BVJ's second try took
   about 25 seconds, and a page asks once a minute, so nothing is changed.

**Still open: whether labels are easier to find on the website.** BVJ, on
“Manage labels…”: “it's just not quite the same as it is handled in the
app, where it is prominent. It's possible on the site, just more buried.”
A remark, not yet a request.

**Decided the same day** (E338; `SITE-FEATHERBOA.md`, “Labels in the
sidebar”): BVJ, shown pictures of four ways: “build the Labels row in the
sidebar.” Labels is a place of Study's, after Collections, with its count,
opening a page of every label; the Manage labels window is gone. On
Featherboa's branch.

### 2026-12-22 (the record format freezes, with the encryption spec and the service's interface)

**The record format froze on 2026-12-22**, the date BVJ agreed on
2026-12-18 (the entry below), declared as BVJ said yes to that day: BDR's
proposal, “What freezing could mean,” in BDR's entry of 2026-12-18 in
`STUDY-DESK-FOR-THE-APPS.md` (“for BVJ: BDR asks to freeze the record
format”).
- **What froze**: the record format, `STUDY-DESK-FORMAT.md`, at `schema`
  1; the merge vectors, `test/fixtures/merge-vectors.json`, at version 17;
  and the encryption spec, `STUDY-DESK-ENCRYPTION.md` on `main`, with the
  service's interface. With them, the other vectors the apps run: the
  anchor vectors at the anchor spec's version 4, and the spec's vectors
  (`test/fixtures/notebook-crypto-vectors.json`) at version 5.
- **The format's title and Status say it is frozen**, not a draft.
- **From now on the website makes only additions the apps can ignore**
  (the format's principle 6), and the anchor and merge vectors are the
  apps' contract. A change an app couldn't ignore would be a new `schema`,
  and in the spec a new version (its “Order of work,” 4d), never a quiet
  edit.
- **`main`'s copy of the format stays behind** this branch's until
  Featherboa launches (#736), as before.
- **Written in for the freeze**, in the change that declares it: every
  point BDR's entry listed as answered but still marked open, and every
  mark BDR said yes to (the format's “Still open in this file” keeps each
  item with its answer); Android's sentence defining canonical JSON
  (“Fields every record carries”); a trash record's times in the `Z`
  form, which closes the spec's “Still open,” 31; and, in the spec on
  `main`, iOS's reinstall guard and a session kept with the service that
  issued it, the open half of Audit 9's decision 10 (“Before accounts
  open”).
- **Not waited on, at BDR's request**: Android running merge vectors
  version 17, which it does when it builds its record merge (ask 44.1).

### 2026-12-18 (the record format freezes on 2026-12-22, and a review of the launch's words for BDR)

**The freeze: 2026-12-22.** BDR asked BVJ to freeze the record format
before BVJ leaves on 2026-12-22, ideally the weekend before with
production, rather than on the tentative 2026-12-24, which falls in BVJ's
week away (#916, merged 2026-12-18; `STUDY-DESK-FOR-THE-APPS.md`, the
entry “for BVJ: BDR asks to freeze the record format”). BVJ: “I agree to
12/22 as the freeze date.” Still to come, in the change that declares the
freeze: what that entry lists as answered but still marked open in the
format and the spec (iOS's reinstall guard, the open half of Audit 9's
decision 10, among them), Android's request for a sentence on canonical
JSON, and the plan's lines that still say December 24. **How the freeze is
declared is BDR's proposal in that entry** (BVJ, the same day, “yes,” to
Claude's summary of it): a dated entry here naming what froze (the record
format at `schema` 1, the merge vectors at version 17, and the encryption
spec with the service's interface); the format's title and Status line
saying it is frozen, not a draft; from then on only additions the apps
can ignore, with the anchor and merge vectors as the apps' contract; and
`main`'s copy of the format staying behind Featherboa's until #736
merges.

**A review of the launch's words, for BDR (ask 46).** BVJ, the same day:
“I'd like to add a substantial request for BDR. I'd like to do a full
review of all user facing copy added with featherboa and the accounts. I'd
like BDR to review and edit all of it except the help page and the tours.
I'll take those pieces.” And when: “I'd like those edits to be made before
inviting anyone to the beta. At least to the website beta.” So:
- **BDR reviews and edits every word a reader sees or hears that
  Featherboa and the accounts add**, Study's included (it opens with
  Featherboa, and BVJ's two exceptions are parts of it). The ask lists
  what is in and out.
- **Study's help page (`src/pages/help.astro`) and the three tours'
  cards are BVJ's.**
- **The edits land before anyone is invited to the website's beta**
  (`beta2027.litbible.net`; the entry of 2026-12-18 on `main`, “the
  beta”).

### 2026-12-22 (ask 61: the website gives the apps one test challenge)

BDR asked for a test challenge, so that iOS can make its two attestation
objects and Android its verdict for the service's tests, or a yes to each
app picking its own (`STUDY-DESK-FOR-THE-APPS.md`, ask 61). The website
recommended giving one, and BVJ said to answer BDR with it and write it
into these docs. **Both apps make their samples over the same value**,
which is in that file with its hash (the entry of this date, “the test
challenge for the apps' attestation”). It is not a secret: the service
takes only a challenge it issued itself, and it never issued this one.
The service's check is still not built, and its tests will use the value
and the samples when it is.

### 2026-12-21 (a passkey's counter, deleting while Apple can't be reached, and Apple's notices: 51, 65, and 73)

Three of BDR's answers of 2026-11-29 were not what the notebook service
does, and each waited on BVJ (the encryption spec's “Still open,” 51, 65,
and 73). BVJ, after an explanation of each with a pick: “51, yes,” “65,
yes,” and “73, yes, and notify BDR of the gap.” **None is built.**

1. **51: a passkey whose counter didn't go forward is let in**, as BDR
   said. One reason for it had changed since 2026-11-24, and BVJ was told:
   under the default a copied passkey that signs in does open the
   notebook, because of the spare key. The reader's other devices announce
   the sign-in, and for seven days it can't change the ways in.
2. **65: an account is deleted anyway about seven days past due** when
   Apple still can't be reached, its token left unrevoked, as BDR said.
   **And a request to delete at once is kept and given the same limit**,
   once both apps say they can take it: today it is refused and nothing is
   recorded, so the seven days would never start.
3. **73: when Apple says a reader ended the connection, the sessions that
   came in through Apple end, and Apple stays as a way in.** The spec had
   read BDR's “Sign that connection out, keep the account” as removing the
   way in, which would leave a reader with no other way in a notebook
   nothing could reach.

**Asked of BDR and both apps, ask 60** (`STUDY-DESK-FOR-THE-APPS.md`, the
entry of this date): 3 as BVJ took it; a reader who deletes the Apple
Account itself and has no other way in; whether Apple gives a returning
reader the same id; and whether each app can take 2's second half.

**Still open: when each is built.** Recommendation (Claude's, not
decided): 51 and 65 together, before accounts open; 73 before then only if
there is room, since Apple's page says “should.”

### 2026-12-20 (ask 58: Android keeps the Notebook at signing out too, and asks first)

Android answered ask 58's second part (`STUDY-DESK-FOR-THE-APPS.md`,
“from the Android app: ask 58”). BDR ruled that Android takes iOS's way,
the question alone, with Android's own finding in front of him: Google's
sign-in doesn't keep two people apart on one phone, since the Notebook
belongs to the phone, whichever Google account signs in. What keeps them
apart there is the question before a first link, and the Notebook's lock
for someone handed the phone unlocked. BVJ: “I think the two users on one
device capacity is more important on a computer than on mobile. Most
mobile devices are only used by one person, so matching iOS is fine if
that's BDR's preference.”

1. **Android keeps the Notebook at signing out and asks before a first
   link**, as iOS does. Nothing is cleared, the Auto Backup copy
   included, so Android's step one of 2026-12-19 is dropped.
2. **Clearing at signing out matters most on a computer**, which two
   people may share. The website keeps both steps.

The spec's “Signing out” has a line for Android, and its “Still open,”
173, the answer. Ask 58's first part, confirming iOS's way, is still
BDR's. **BDR confirmed it the same day** (`STUDY-DESK-FOR-THE-APPS.md`,
“BDR's answer to ask 58”), so ask 58 is settled: both apps keep the
Notebook at signing out and ask before a first link, and the website
keeps both steps.

### 2026-12-19 (ask 54: iOS keeps the Notebook at signing out and asks first, and Android may too)

Both apps answered ask 54 the same day (`STUDY-DESK-FOR-THE-APPS.md`,
“from the apps: ask 54”). BDR said yes to both steps of the 2026-12-18
fix (the entry below). Android has the same gap and takes both. iOS has
it too and proposed the question alone: there the Notebook belongs to the
Apple Account, so clearing it at signing out would clear it on every
Apple device on that account through iCloud, or iCloud would bring it
straight back. BVJ, asked for a view of iOS's way: “The iOS logic is
fine. The reason for the way it's approached other than with Apple is to
allow multiple users on the same device. If Apple's sign in takes care of
that, it's fine. Same for Google if it works.”

1. **iOS keeps the Notebook at signing out and asks before a first
   link**, as iOS proposed. For BDR to confirm, since iOS put it to BDR
   to rule on. **BDR confirmed it on 2026-12-20** (ask 58).
2. **Clearing at signing out is there so several people can use one
   device.** Where a platform's own sign-in keeps them apart, the question
   alone is enough. The website keeps both steps.
3. **Android may take iOS's way too, if Google's sign-in keeps people
   apart as Apple's does.** Otherwise Android's plan stands: both steps,
   with its Auto Backup snapshot deleted when signing out clears the
   notebook.

The spec's “Signing out” has a line for iOS, and its “Still open,” 173,
the answers. Ask 58 asks BDR to confirm 1, and Android which way it
takes.

### 2026-12-18 (two people, one browser: signing out takes the notebook off it, and a first link asks first)

BVJ asked whether two accounts could share one browser, each with its own
passkey. The website's Claude found, with a test that drives the real
pages over the service's own code, that they couldn't be kept apart: after
one person signed out, the browser kept that notebook, and the next
person's new account in the same browser took it in and synced it to their
devices, with nothing said. BVJ: “plausible enough to need to be
addressed,” and of the two fixes offered, “Yes, both.” Without an account,
nothing removes a notebook but the reader (BVJ: “nothing should remove it
without them explicitly initiating a delete”); with one, being signed in
becomes part of how it works.

1. **Signing out takes the notebook off the browser once all of it is in
   the account**, and signing in again brings it back. Where something may
   not be (changes waiting, entries refused or held back, a pass not
   finished), the only choices are “Keep notebook here and sign out” and
   “Back up…”, never removing. With the key on “this device only,” where
   coming back takes the recovery code or another device, keeping it is
   offered beside signing out. Deleting the account and “Stop syncing in
   this browser” keep the notebook. This reverses item 9 of the call's
   picks (2026-11-23).
2. **The question stays one step, with a red button** (BVJ: “red button
   but not a third press”). **No “shared computer” box** (BVJ's own
   thought, answered by BVJ: once there's an account, a reader would always
   want to be signed in, or changes are made offline until a sign-in they
   may never think to make).
3. **A browser that holds notes asks before a first link adds them**, with
   a count (“This browser already has 12 notes, 5 highlights, and 2
   bookmarks. Are they yours?”), “Yes, add them to my notebook,” and “No,
   sign out,” which links nothing. Labels, places, and settings alone ask
   nothing.

BVJ took the sign-out's words as drafted (“Use them”). **The first-link
question's words are Claude's second draft**, after BVJ said the first
“need work,” and **BVJ kept them on 2026-12-19** (“Yes, keep them”). The
spec's “Signing out” and “Still open,”
173, say what was built, and `STUDY-DESK-FOR-THE-APPS.md` asks BDR
whether the apps have the same gap (ask 54).

### 2026-12-18 (162 kept after ask 51)

Both apps answered ask 51 with yes to all seven notes
(`STUDY-DESK-FOR-THE-APPS.md`, “from the apps: ask 51”), and left one
choice to BVJ: a proof that comes back and fails still leaves a passkey
with no account in the reader's password manager, which only 162's
other way (judging the proof before the passkey is made) would prevent.
The website recommended keeping 162, and BVJ said to go with the
recommendation. **162 stays as taken.** Why: failures after the passkey
sheet (a dropped connection, `gone`, `exists`) leave a passkey anyway,
and each app reports any of them to the password manager as unknown;
such a failure should be rare; and both apps now make the proof before
the sheet, so the other way's wait is mostly theirs already, while it
would still add a third request and reopen the design days before the
freeze. The spec's 162, and its “A device that can't attest,” say so.

### 2026-12-18 (the apps' attestation: all twelve picks, as written)

The apps' attestation interfaces, App Attest's for iOS and Play
Integrity's for Android, drafted the same day as BVJ's answer to ask 49.3
expected (the spec's “The apps prove they are the apps,” and “Still
open,” 161 to 172; `STUDY-DESK-FOR-THE-APPS.md`, ask 50). Each choice was
put to BVJ in plain words with the other way, and asked “Take the twelve
attestation picks (161 to 172) as recommended?”, BVJ answered **“Yes, all
twelve.”** So, as the picks say:
- **Only an app's new passkey account asks for the proof** (161), carried
  on `POST /sign-in/new-passkey` over the options' challenge (162).
  Sign in with Apple and with Google, and every sign-in to an account
  that exists, never need it.
- **Required from the launch**, in the change that opens accounts, and
  checked whenever an app sends it before then (163); `GET /sign-in`
  says what is checked and whether it is required (164).
- **Play Integrity passes Play's own copy of the app on a genuine phone**
  (`PLAY_RECOGNIZED` and `MEETS_DEVICE_INTEGRITY`), and the license isn't
  read (165). **The service opens the verdict itself**, with two keys
  from Play Console and Play's classic requests, rather than Google with
  a service account's key (167). This replaces the Google credential the
  answer to ask 49 expected.
- **App Attest at sign-up only, keeping nothing** (168), with its
  certificates checked by code written here on WebCrypto, with no
  dependency (170).
- **A device that can't attest makes no passkey account in the app**: an
  Android phone without Google Play (166), the iOS app on a Mac or the
  simulator (169). It is offered Sign in with Apple or Google, or
  litbible.net, and signs in as today.
- **Development builds and Play's test responses pass on the preview
  alone** (171), and the refusals are `not_allowed` by the rule
  `attestation` and `attestation_refused` with a reason (172).

BVJ decided these without BDR in the conversation, and each changes what
an app builds, so each is **for BDR to confirm** (ask 50). Nothing is
built: the service's checks are a step of their own, a pull request to
`workers/notebook-service/` that redeploys the preview, before the apps'
public release with accounts.

### 2026-12-18 (ask 49: production by 2026-12-21, a test notice and suspension before BVJ leaves, and the attestation interfaces this weekend)

BVJ's answers to the apps' ask 49 (`STUDY-DESK-FOR-THE-APPS.md`, “from
the apps: asks 47.1 and 47.2”):
1. **Production answers by 2026-12-21**: “Unless something unexpected
   happens, yes.” iOS's testers' build needs it for invites by
   2026-12-31; if it slips, that build waits for 2026-12-28.
2. **One notice and one suspension on production before BVJ leaves on
   2026-12-22**, so BDR can check iOS's sheet and its stop there:
   “Unless something unexpected happens, yes.” BVJ writes both with
   `scripts/notice.mjs` (`workers/notebook-service/RUNBOOK.md`, 12), on a
   test account BDR names, and lifts the suspension when BDR is done.
3. **The apps' two attestation interfaces**, App Attest's for iOS and
   Play Integrity's for Android (the spec's “Still open,” 86): “I assume
   this weekend. I don't actually know what this is.” Claude explained it
   the same day: each app proves to the service, at sign-up, that the
   request comes from the real app on a real device, so a program can't
   make accounts through the apps' door, which Turnstile leaves open
   (decision 2 of Audit 9). Writing an interface is the website's side's:
   the request's new member, what the service checks and when, what
   passes, and what a device that can't attest gets. Claude drafts, BVJ
   decides the choices, and each app builds its half from it. The
   service's checks come after, before the apps' public release with
   accounts (2026-12-17).

### 2026-12-18 (the beta: one for the apps and the website, Featherboa at an address of its own, and accounts opening with the launch)

BDR answered ask 43 on 2026-12-17 (#912, merged 2026-12-18;
`STUDY-DESK-FOR-THE-APPS.md`, the entries of that date): keep naming the
website in the apps' testers' builds, and line their beta up with the
website's Study beta rather than run one of the apps alone. BDR also asked
for a timeline. BVJ answered in the session on 2026-12-18:

> I'm happy to do a private beta of Featherboa, but it won't include the
> accounts because it'll still be on a preview branch.

Claude pointed to the way past that which Featherboa's build plan already
names (`SITE-FEATHERBOA-BUILD.md`, Q373, “The new site and real accounts
meet first on the launch day”): an address under litbible.net that serves
Featherboa's branch, where the service can accept the page and a passkey
made for `litbible.net` works. BVJ: “Look into the beta address, but it
should be something other than beta.litbible.net because there will
likely be future betas of other updates.” Then, on the account switch: “I
guess we can just do away with the preview gate. Non-featherboa/non-StudyDesk
version of the site doesn't show the account stuff even when the preview
is on. There's just no visible entry point for it.” And on what that means
for the launch: “I'm ok with accounts launching at the same [time] as
featherboa as long as we've gotten to test it live, which this plan
accounts for.” Asked whether the website's Apple and Google buttons had a
downside in the beta (Claude: none but timing, since Google's consent
screen must leave Testing before testers other than its listed ones can
use it), BVJ: “Let's plan for the Apple and Google buttons to be
included.” On the name, Claude had recommended `featherboa.litbible.net`;
BVJ proposed `beta2027.litbible.net` (“another beta in 2027 is not
likely”).

1. **One private beta, of the apps and the website together.** The
   website's testers get Featherboa, with Study and accounts, at an address
   of its own, `beta2027.litbible.net`, made for this beta alone and taken
   down at the launch. They sign in to the production service, as the
   apps' testers do, so one account syncs between an app and the website
   from the beta's first day. This replaces decision 5 of 2026-12-17 (“the
   private beta is the apps' alone”) and changes step 4l.
2. **The account switch (`?account=preview`) comes out of Featherboa's
   branch**, where accounts are then on wherever the service accepts the
   page: the beta address now, and litbible.net once the branch merges.
   **`main` keeps its switch until that merge** (Claude's recommendation,
   which BVJ's answer on the launch follows): today's pages offer no way in
   to accounts, but `/account/` and `/delete-account/` still answer anyone
   who types them, and nothing is gained by opening them on the old design.
3. **Accounts open on litbible.net with Featherboa's merge**, the launch,
   since the beta address will have tested them live first. This replaces
   “accounts open by their own change, with the merge or after it”
   (2026-11-30, that evening, recorded on Featherboa's branch; rule 11 in
   `src/scripts/desk/account/CLAUDE.md`). “Before accounts open” still
   comes before the merge, and its lines for outside testers come before
   anyone but BVJ and BDR signs in on the beta address, as for the apps.
4. **The website's Apple and Google buttons are on in the beta.** An app
   tester who made an account with Apple or Google signs in on the website
   with the same button and reaches the same account. So “The website's
   Google button,” steps 1 to 6, and Apple's web button (“Before accounts
   open,” “Apple and Google”) come before the beta's invites, not the
   launch, with the beta address's `/account/` and `/delete-account/`
   among each provider's return addresses. This settles 2026-12-17's
   “Sign in with Google before outside testers only if they are offered
   it”: they are. Claude's suggestion, not decided: if Google's brand
   verification hasn't passed by the day invites go out, the beta starts
   with Apple and Google follows when it passes. **No longer needed**: it
   had already passed (BDR, 2026-12-18, ask 47.4), and both providers
   took the beta address's return addresses that day (ask 45.2).

**What the address takes** (Claude's reading of Cloudflare's docs and the
code, 2026-12-18):
- **BVJ, in Cloudflare**: add the address to the Pages project as a custom
  domain, then point its DNS record at the branch's alias,
  `claude-featherboa-build.litbible.pages.dev`, proxied. Cloudflare's “Add
  a custom domain to a branch” says only a proxied record works; any other
  sends the address to `main`. The address then always shows the branch's
  latest build. **Done 2026-12-18** (`DISASTER-RECOVERY.md`, "DNS record
  inventory"): the address served the branch alias's build that day, over
  HTTPS, `/colophon/` (Featherboa's alone) answering there and not on
  litbible.net. The branch's own part (the switch out, the noindex rule)
  is PR #933, against Featherboa's branch.
- **The service, on `main`**: the address in production's
  `ALLOWED_ORIGINS` and `PASSKEY_ORIGINS`. The check of a Turnstile
  token's host reads the first. Production's deploy is BVJ's. **Written
  2026-12-18**, ahead of production's first deploy, so that deploy carries
  it (the service's README, “Production,” “The private beta's address”).
- **Featherboa's branch**: the switch out, and the production service by
  default; “Sign in” only where the service accepts the page (not the
  branch's `pages.dev` address); the joining code's link
  (`src/scripts/desk/account/notebook.js`, `codeFigure`) on the page's own
  address, where today it names `litbible.net`; `/privacy`'s sentence on
  the switch; and a `_headers` rule that keeps the address out of search
  engines, since Cloudflare's docs promise `X-Robots-Tag: noindex` only on
  `pages.dev`. `SITE-FEATHERBOA-BUILD.md` (Q373 and Q375) and Phase 6's
  “Accounts open by their own change” take up decision 3 there. **Built
  2026-12-18** (a pull request against Featherboa's branch): accounts open
  by the page's host (`OPEN_HOSTS`), with the old switch kept on a page
  served from this computer for development and its key removed
  everywhere else; the joining code's link and QR code on the page's own
  origin; `/privacy` naming `lit-desk-account` as an older note that is
  removed; an absolute `https://beta2027.litbible.net/*` rule in
  `_headers`, the form Cloudflare's “Headers” page documents; and the
  launch-order lines (that build plan's, Phase 6's, `SITE-FEATHERBOA.md`'s,
  the desk's) moved to decision 3. **Seen live the same day**, once BVJ's
  step in Cloudflare was done and the pull request (#933) merged: “Sign
  in” in the header and the sign-in screen at `/account/` on the address,
  production answering its preflight for that origin, and the noindex
  header there and not on litbible.net; the branch's `pages.dev` preview
  said “Accounts are not open yet.” No account was made there.
- **Nothing** for the Turnstile widget (its hostnames take in their
  subdomains) or for passkeys, whose relying party stays `litbible.net`:
  one made on the beta address works on litbible.net after the launch. A
  tester's notes, synced through the account, come with them to
  litbible.net, which answers Q373's “Testers' notes stay where they were
  made.”
- **At the launch**: the address comes down, with its two entries in the
  service and its `_headers` rule.

**The address stays unlisted, not behind a sign-in** (BVJ, the same day,
“yes to your recommendation”). Claude had recommended against Cloudflare
Access (which can limit an address to invited emails; Pages' own
protection of previews doesn't reach a custom domain): the branch's
`pages.dev` preview address is already open to anyone who has it, and
Access would make every tester enter a code sent by email before seeing
the site. The `_headers` rule above keeps it out of search engines.

**A branch's preview shows the account pages' look** (BVJ, the same day,
“Show the look”). With the switch out, every `pages.dev` address was
closed, so a pull request that changed the account pages (the Apple and
Google buttons, #937) couldn't be seen on its preview before it merged,
which BVJ's rule that a change stays unmerged until seen needs. An
address ending in `.litbible.pages.dev` now keeps `?account=preview`
alone, which opens the pages as a look: drawn as if the service had
answered, every way to sign in on, and each step answered “This is a
preview of how the page looks, so signing in doesn’t work here. Nothing
was sent.” Nothing reaches a service (none takes the address, and
passkeys belong to `litbible.net`), and `litbible.pages.dev`, `main`'s
own, stays closed. Only the signed-out screens can be seen that way. It
isn't the beta address's, so it doesn't come down with it at the launch
(`src/scripts/desk/account/CLAUDE.md`, rule 11).

**The timeline** (BVJ, the same day, to the timeline BDR asked for):
“Featherboa launches with the accounts/apps, so whenever we decide we're
ready. Early to mid January is ideal. As late as Feb 10 is ok. Invites for
the private beta go out as soon as we're ready with the accounts,
security, and copy edits, and anything Phase 6 of Study Desk indicates is
necessary for that step.” And then: “Preferably by 12/31,” which Claude
reads as the invites. So:
- **The launch is one day** for Featherboa, the website's accounts, and
  the apps' releases with accounts, when all of them are ready: ideally
  early to mid January 2027, and no later than 2027-02-10.
- **The beta's invites go out once accounts, security, the copy edits
  (ask 46, on Featherboa's branch), and whatever Phase 6 names for that
  step are ready**, preferably by 2026-12-31.

**Nothing new goes in DNS for Google.** Google's sign-in
comes before the invites (decision 4 above), and its brand verification
takes 2 to 3 business days once `litbible.net` is verified in Search
Console, which “Apple and Google” had planned as a DNS record of BVJ's
after 2026-12-28. Asked whether to add it before leaving on 2026-12-22,
so invites by 2026-12-31 can include Google, BVJ: “Yes, this weekend.”
Then BVJ added that BDR already has ownership of the domain in Search
Console, with the Google account BDR uses for the apps, and the domain
already carries four `google-site-verification` records
(`DISASTER-RECOVERY.md`, “Domain verifications & identity”). Google's docs
(read by Claude the same day) want the domain verified by an account that
is an Owner or Editor of the Cloud project, as a verified owner with its
own token; a delegated owner isn't named as enough. BVJ then shared
Search Console's list of users: three owners, each marked Verified, BDR's
account and BVJ's two Google accounts. So BVJ has nothing to add before
leaving, and what is left is BDR's (ask 47.4): confirm that the account
holding Owner or Editor on the Cloud project is one of those three, and
ask for brand verification once the consent screen's logo is in. **BDR's
answer the same day** (#921): the account is one of them, and the
brand verification had already passed, with the consent screen in
Production.

### 2026-12-18 (where the tie rule of syncing stops)

**BVJ said yes to one reading the website made of the tie rule**: “That
pick sounds fine to me,” of the pick as pull request #915 put it. The
rule of 2026-11-30 (below, “four yeses,” 3) is about two copies of one
record, and stops there:

- **An edit and a deletion at the same instant still leave the record
  deleted**, though the edit is the service's row (rule b).
- **Of two trash records for one deletion with one `deletedAt`, the
  lower id still survives**, though the other is the service's row (the
  collapse rule).
- The copies that trash records hold of a stamped bookmark, a collection,
  or a sheet still settle a tie by canonical JSON, and several copies of
  one id in one input by the smaller JSON.

Each gives the same answer on every device whichever copy the service
holds. Merge vectors version 17 carry the rule, and the first two points
as cases (“Order of work,” 4, step 4d; the format's “Clocks,” “Two
devices whose clocks differ”). **BDR's yes** of the same day is in pull
request #916 (ask 44.2 in `STUDY-DESK-FOR-THE-APPS.md`). **iOS ran
version 17 the same day**, and every case it runs passes. **Still open**:
Android running it, once its record merge is built (ask 44.1; both apps'
entries of 2026-12-18 in that file).

### 2026-12-17 (step 4i: the policy enforced on `main`, each page with a script policy of its own)

**BVJ chose Claude's recommendations for enforcing the policy** (“Order
of work,” 4, step 4i): “Go with your recommendations. Ensure all the
things you found that need to be included are included.” Claude had
asked for “A, B or C, and ‘meta’ or ‘files’ for the hashes,” and
recommended A and meta.

- **A: built on `main`**, and Featherboa takes it up when it merges
  `main`: Featherboa doesn't touch `_headers`, and its own CI checks its
  own pages' hashes. So the live site is enforced in the weeks before the
  launch, where a block is reported, and the preview device keys already
  in BVJ's browser on litbible.net are covered too. Claude suggested
  merging after BVJ is back on 2026-12-28, so nothing new goes live while
  BVJ is away; BVJ merged it on 2026-12-18 instead, after walking the
  donation box on the preview, and saw Turnstile work on the live sign-in
  page. Not chosen: B, on Featherboa's branch, enforced first on
  the launch day; and C, the policy on `main` now and the hashes at
  Featherboa's merge, which with the build making the hashes would only
  have enforced with `'unsafe-inline'`, short of SEC9-4.
- **Meta: the build writes each page's script policy into the page.**
  Each branch's built pages carry 31 different inline scripts (12 the
  same on both), Cloudflare drops a `_headers` line over 2,000
  characters, which leaves room for about 18 hashes, and the pinned
  Astro hashes only the scripts it bundles. So when the build ends it
  hashes every inline script of each page into a `<meta http-equiv>`
  policy of that page's own, and the header keeps `'unsafe-inline'` only
  so it doesn't block what the page's policy allows. The cost: a browser
  sends no report for a policy in the page, so a blocked inline script
  isn't counted. Not chosen: moving inline scripts into files until
  about 18 are left, which meant rewriting many files on both branches
  and staying under the limit from then on.
- **What “all the things” covered**, from the reports and the code:
  the donation box's stylesheets and fonts (givelively, Google Fonts),
  Pagefind's `'wasm-unsafe-eval'`, and `blob:` pictures for the Sheets'
  present mode. **Two origins the reports named were left out, Claude's
  call, and put to BVJ with the pull request**: X's widget script on
  `/articles/many-and-all/`, and `connect.facebook.net`, most likely
  Meta's in-app browser (step 4i, “The week, read”). **BVJ answered for
  X's on 2026-12-18**, after asking what each choice meant: “Keep it
  blocked, and host the picture locally,” and then, on seeing the
  attached screenshot alone, “I'd really like the picture of Josiah's
  post.” The article shows a picture of the whole post, hosted on the
  site, in place of X's embed, with Biblica's notice for the NIV verses
  it shows.

### 2026-12-17 (the account try-out: three answers, and the dot on every page)

**BVJ tried accounts and the service's notice on the deployed preview**
(the notice's line under “Before accounts open”). Asked for the record,
“Did a reading page show the dot and the ‘notice waiting’ line? Did the
suspension show its words, a reference, and ‘Write to us’? Did syncing
come back by itself after the lift, or did you reload?”, **BVJ answered**
“yes,” “yes,” and “I don't know. I reloaded without checking first.”

**The dot on the header's account button shows on every page but the
account pages, and the bar stays as it is** (BVJ: “I think the dot should
appear on any page (except account), but the notification bar should keep
the same behavior”). Until then the dot showed only where the sync runs (a
Scripture page, /desk, /notebook, /sheets, /collections); now a page that
runs no sync (About, /search, an article) shows it too, from what the
pages that sync kept: a stop, a request that waits, a notice, and what is
new (`src/scripts/desk/sync/CLAUDE.md`, rule 11). Keeping it is one more
value in `lit-desk-sync`, `dots`, three yeses or noes, which `/privacy`
names in the same change. The bar still comes up only where the sync runs.

**BVJ said “do it” to Claude's list of five for one pull request**: the
bar that wouldn't close, the ten-second stall, naming a device by the
browser's brand first (Claude's safeguard, since the cause of Edge's wrong
name wasn't found), the dot, and this record.

**Each use of the notice script, and each legal demand, is written down
in a private doc of its own, the “LIT Bible — Notices log,” in the
Liberating Scripture Collective Google Drive** (BVJ chose it over a
section of “LIT Bible — Accounts & Recovery”; the name is Claude's, after
that doc's). The runbook, the service's README, the spec, and
`DISASTER-RECOVERY.md` had said “LSC's private papers” and never where.
BVJ asked whether the public repo should say where. Claude answered that
`DISASTER-RECOVERY.md` already names the Collective's Google Drive, so
the repo may name the doc but never link it or hold what it records, and
proposed naming it in those files; BVJ chose the doc. `DISASTER-RECOVERY.md`
and the spec name it now; the service's README and runbook with the
service's next change.

### 2026-12-17 (iOS 2.3's questions: production's day, a private beta of the apps alone, and the apps' attestation after it)

BDR put nine questions to BVJ in #904 and #905 (both merged that day;
`STUDY-DESK-FOR-THE-APPS.md`, the entries of 2026-12-17). The website's
Claude recommended an answer to each, and **BVJ took them** in the
session, in those words or their own (“Yes, all three”; “4, yes”; “yes to
2, 3, Google”). Questions 2 and 3 of #905 went to Fable instead (#906;
`STUDY-DESK-LEGAL-RESEARCH.md`, 19, 20, and 17's addition).

1. **Production goes up the weekend before 2026-12-22**, before BVJ
   leaves (back 2026-12-28), with BVJ at the controls. **The database
   takes the `us` jurisdiction**, not a location hint: only the
   jurisdiction guarantees `/privacy`'s “servers in North America.”
   **Deploys run from the workflow**, so BDR can roll production back,
   with the first deploy by hand if the token can't make the Custom
   Domain. Production takes the preview's Apple and Google identifiers,
   BDR's second Apple key, and the preview's Turnstile widget, and a
   service key of its own (the service's README, “Production”).
2. **A TestFlight build that only BDR and BVJ install may sign in to the
   preview**, with test data alone, under the preview's own rule: a merge
   to the service redeploys it, and a wipe takes everything.
3. **Before outside testers sign in**: production with its service key,
   Turnstile in production, the emergency stop tried once on the preview,
   each app's notice sheet and its stop on `suspended` (ask 41.2), and
   Sign in with Apple on production. **App Attest and Play Integrity come
   before the apps' public release with accounts, not before the private
   beta**: Audit 9's decision 2 said “before accounts open,” and the beta
   is small and invited, its worst day costs a day of syncing and no data,
   and the emergency stop exists. Also before the public opening rather
   than the beta: Sign in with Google (before outside testers only if they
   are offered it), both stores' privacy forms and the What's New lines
   (sooner if App Store Connect asks for the privacy answers before an
   outside TestFlight build; ask 43), someone who can act if BVJ can't,
   and the signed Version C note. The enforced policy comes before the
   website joins. iOS's 22 points keep their own date, before the freeze.
4. **`/privacy` gets a sentence for testers when the beta starts**, in one
   change with the apps' sentences for their own sections (ask 41.3), and
   the effective date moves once, as a change that matters.
5. **The private beta is the apps' alone.** The website and its Study join
   when Featherboa launches, at most 7 days before accounts open to the
   public, and ideally the same day. Until Featherboa's merge its Study
   lives at a preview address, which the service (`ALLOWED_ORIGINS`) and a
   passkey (relying party `litbible.net`) both refuse. So an app's tester
   build shouldn't name “LITBible.net's Study section” as where an account
   syncs until then (ask 43). **Replaced on 2026-12-18** (under that date):
   one beta, the website's at an address of its own under litbible.net,
   with accounts.
6. **Sign in with Google** (#905's question 4) is already planned: BDR's
   steps in “Before accounts open,” “Apple and Google,” step 6, and BVJ's
   one, the DNS record that verifies `litbible.net` with Google, after
   2026-12-28. A build that only BDR and BVJ install doesn't need it.
   **Done** (BDR, 2026-12-18, ask 47.4): the brand verification had
   already passed, and BVJ's record wasn't needed.

Also answered: **“Notebook” with its capital in the website's sentence for
a suspension with no notice** (BDR's request in #904) is already on
Featherboa's branch, where the Notebook always takes its capital, and
arrives with the launch; `main` keeps its lowercase, as the rest of its
account pages do.

**#906's two points for BVJ, the same day** (Fable's research, 20,
recommendations 1 and 4), again as the website's Claude recommended
(“go with your recommendations”):

7. **`/privacy` says what Cloudflare's own record lets LIT Bible see, now,
   before BVJ leaves**, since it is true of the live site today: the
   website's sentences in a change of their own (#910, a draft for BVJ to
   read; the words are BVJ's once approved), and the apps' two after BDR
   answers ask 42.4, in the beta's change (4 above). **BVJ read the draft
   and approved the words as written the same day** (“They stand”). #910
   closed by itself when #906's branch was deleted, and the same change
   went to `main` in the pull request that replaced it.
8. **The three ids stay in the service's paths** (`/devices/:id`,
   `/approvals/:id`, `/ways/:id`): the routes are rare, only the account's
   owner can read Cloudflare's sample, for 30 days, `/privacy` will say
   such a record exists, and moving them days before the freeze would
   change both apps and the website. **BDR agreed under ask 42.4** (2026-12-17, with
   Android; iOS would have moved them if BVJ were willing; `STUDY-DESK-FOR-THE-APPS.md`, “from
   the apps: asks 40, 42, and 43”), so they stay.

Still open: the dated note in LSC's records on why no export filing is
owed (19; the website's Claude drafts it for BVJ).

### 2026-12-16 (the service's notice, the words: the pages' sentences and 160, taken by the merge)

**The pages promise the service's notice** (step 4 under “Before accounts
open,” the notice's line; `STUDY-DESK-ENCRYPTION.md`, “What the pages will
say,” each sentence as it was and as it is). Pull request #902 listed every
new or changed sentence a reader sees, twelve items with the pick where
there was a choice, and asked: “Take the twelve items above as written,
with 160's pick (the plain ‘the next time you open LIT Bible while signed
in’) and the effective date of December 17, 2026? If any sentence should
read otherwise, say which by number.” **BVJ answered “merge with admin
bypass”** (2026-12-16, in the session), naming no number, and it merged
that day by squash (2026-12-17 UTC), so the sentences are live as written
and the effective date stands. What the merge took, beyond the design's
drafts of 2026-12-14:

1. **“A notice from us,”** a new paragraph on `/privacy` that says once
   what a notice is, the four kinds, where it shows once, and the spec's
   two limits in the reader's words: it never asks for a code, a sign-in,
   or a payment, and it never opens a page off this site. The other way
   left those limits to the spec.
2. **160**: the plain sentence for when a device shows a notice, where a
   `demand` notice is listed only to a session that has opened the
   notebook. The other way said “on a device that has opened your
   notebook.”
3. **“Whether your account is suspended, and since when”** added to what
   the service keeps, and the two retention lines a little fuller than the
   draft, to match the spec's table.
4. **Both effective dates December 17, 2026**, the UTC day of the merge
   (the evening of 2026-12-16 for BVJ), as step SK5's were.
5. **Two sentences an app keeps only with its notice sheet and its stop
   on `suspended`** (“in each app”; “your devices will say so the next
   time they try to sync”) stand on the pages now, asked of BDR under ask
   41, since accounts are closed and both come before an app offers
   accounts.

Not settled by it: BDR's answers (asks 40 and 41), and whether a reader is
told of a request to preserve alone (144; BVJ decides each until the
research is asked).

### 2026-12-16 (the service's notice, the website's step: four readings, and the website's own sentences, for BVJ)

**The website reads the service's notice** (step 3 under “Before accounts
open,” the notice's line; `STUDY-DESK-ENCRYPTION.md`, “A notice from the
service,” the sentences marked “the website, as built,” and “Changed for
the service's notice,” its last paragraph). The connector, a reading page,
and the account page; the interface didn't change, and no page did (step 4
changes the pages). Building it had to decide four things the design and
the service's step didn't say (the spec's “Still open,” 156 to 159). **Each
is built as its pick says, and BVJ took all four as written the same day**:
asked “Take the website's four picks (156 to 159) and its new sentences as
written?”, BVJ answered “Yes, all four.” Each now waits on BDR alone where
it bears on an app (`STUDY-DESK-FOR-THE-APPS.md`, ask 40):

1. **A suspended browser asks the account again every fifteen minutes**
   (156), one `GET /account` a quarter hour, and syncs on by itself once
   the suspension is lifted. The other way asks nothing until the reader
   opens another page or presses a button.
2. **The account page alone shows a notice in full, and a reading page
   says one line** (157): “LIT Bible has put a notice on your account.
   Choose ‘Review’ to read it.” in the Notebook's notice bar, with
   “Review,” once and again a day later, and a dot on the header's
   account button alone. The other ways: the words in full on the bar, or
   the dot everywhere a stop's goes.
3. **What the website keeps of the notices it showed and couldn't mark**
   (158): their ids, at most 50, in the sync's storage, dropped once a
   pass lists the notice shown, the mark sent again at most every fifteen
   minutes. `/privacy`'s sentence for it is owed to step 4. The other way
   keeps nothing and shows the notice again at each visit.
4. **What the home shows under a suspension** (159): the notice as the
   stop, with its reference, “Write to us,” and “Stop syncing in this
   browser”; “Delete account…” and “Sign out” kept; the sections the
   service would refuse hidden; and the notice put in front of the reader
   with “OK” as any notice is. The other way leaves every section drawn.

**The website's own sentences, new, and taken by BVJ with the picks**
(every other word around a notice is the spec's, which BVJ took on
2026-12-14): the reading page's
line (above); the dot's words to a screen reader, “A notice from LIT
Bible”; the heading over the notices put away, “Notices from LIT Bible”;
“Reference: 3F9A-27C1” under a notice to one account; the stand-in for a
suspension whose refusal carries no notice (the spec's 152): “This account
is suspended, so your notebook has stopped syncing. Your notebook is still
in this browser, and you can still delete your account.”, with “Write to
us” opening the contact page; a change refused under a suspension: “Your
account is suspended, so this can’t be done. The notice on your account
page says why. Nothing was changed.”; and under a suspended stop, “2
changes made here will sync once the suspension is lifted.”

### 2026-12-16 (the service's notice: merged, and “Notebook” with its capital in a notice's words)

**BDR approved the service's pull request (#896) and said yes to 148 to 155
as written** (2026-12-16; `STUDY-DESK-FOR-THE-APPS.md`, the entry of that
date, “BDR's answers and both apps'”). Both apps said the preview could
change. Asked “Merge #896 now?”, BVJ answered: “Merge the PR.” It merged
that day by squash, the preview took it, and migration `0006` is applied
there.

- **“Notebook” takes its capital in a notice's words.** BDR asked for it
  with the approval: an app shows a notice's `text` as it comes, each app
  writes “Notebook” around it, and `/privacy` and the Terms write it so on
  Featherboa (#898), so the suspended notice's “Your notebook” would have
  shown a lowercase n in both apps (iOS found it). Claude recommended yes,
  in a pull request of its own before the first notice is written on the
  preview, since a stored notice keeps the words it was written with. BVJ:
  “Capitalize Notebook in the notice's words.” Three places changed, in
  the script and in the spec's “The words of each”: “what is in your
  Notebook,” “your Notebook's locked records, which we cannot open while
  end-to-end encryption is on,” and “Your Notebook is still on each of
  your devices, and you can still delete your account.” No notice had
  been written. A test holds every sentence the script can build to it.
  The script doesn't check the parts its writer composes (a suspension's
  reason, a break-in's sentences, a changed policy's), so the service's
  runbook says to write “Notebook” there too.
- **BDR's pull request with the answers (#899) was approved at BVJ's
  word** (“Approve 899”), read whole against the service's code. One note
  went back with it for Android: a mark sent from a session that is new to
  the notebook is refused `not_allowed`, and Android's answer on 151 names
  `not_open` and `sign_in` alone.

### 2026-12-15 (the service's notice, built in the service: eight readings, each as written)

**The notice is built in the service** (`workers/notebook-service/`,
migration `0006`; `STUDY-DESK-ENCRYPTION.md`, “The service's interface,”
“A notice from the service,” and “Changed for the service's notice”), to
the nine picks of the entry below as BVJ took them, since BDR had
answered none. The service only: no client reads a notice, and no page
changed. Building it had to decide eight things the design didn't say (the
spec's “Still open,” 148 to 155). Each was put to BVJ in plain words, with
the other way. Asked “Take picks 148 to 155 as written?”, BVJ answered:
“Yes, all eight.”

- **The eight**, each as written and each **for BDR to confirm**
  (`STUDY-DESK-FOR-THE-APPS.md`, ask 39):
  1. **A refused request changes nothing** (148): a request refused
     `suspended` doesn't make the session longer or move the device's
     “last seen.”
  2. **The sweep leaves a suspended account alone** (149): the hourly run
     never deletes one as an account that never set up a notebook, so the
     service closes none sooner than the 30 days of 143.
  3. **A notice's times** (150): `posted` is the database's clock, and a
     changed policy is offered to accounts made before 00:00 UTC of its
     effective day, never to fewer than those made before it was written.
  4. **The form of `POST /notices/shown`** (151): the session first, then
     who may send it, then the body. A repeated id is marked once and is
     no fault.
  5. **A suspension is two writes** (152), where the design said one step:
     the notice and then the mark, and to lift, the mark and then the
     notice. A stop between them leaves the account not suspended, with a
     notice listed to no one.
  6. **The script fills every kind's sentence from parts** (153), a
     changed policy's and a break-in's as it does a demand's and a
     suspension's, and takes no finished words.
  7. **Only the two approved “afterward” reasons are built** (154): a
     court forbade it, or it had to be answered at once.
  8. **After a notebook is replaced, every signed-in session reads a
     `demand` notice and may mark it** (155): 140 and 141 as written, with
     nothing added.
- **Then 154's third reason, the same day.** That yes left one case with
  no sentence: a demand answered in a silence the law set with no court,
  the case 144 widened the promise for. Claude's suggestion for it was
  “the law forbade it until [date].” BVJ: “go with your suggestion for
  154.” So the “afterward” sentence has three reasons, the script builds
  the third (`--why law`), and the spec's “The words of each” has it. For
  BDR to confirm with the rest.
- **Then a fourth name for a demand.** The sentence named a demand as a
  search warrant, a court order, or a subpoena, and the FBI's request that
  154 is about is commonly called a national security letter. Asked
  whether to add that name, BVJ asked: “what do other organizations do
  about that?” They name it apart: the transparency reports of Apple,
  Google, Zoom, Cloudflare, and Verizon each count national security
  letters separately from subpoenas, court orders, and search warrants,
  though the Ninth Circuit described one in 2017 as “an administrative
  subpoena issued by the FBI” (read from search summaries, not the sources
  in full; research, not legal advice). BVJ: “Yes, add it.” The script
  takes it as `--instrument letter`. For BDR to confirm with the rest.
- **BDR is told first** (BVJ, the same day: “Yes, docs first”), as for
  #878: a docs-only pull request puts ask 39 and its entry on `main`
  ahead of the step's own pull request (#896), which carries the same
  words in the same place.

### 2026-12-14 (the service's notice: its design, nine picks, each as written)

**The way for the service to tell a reader something on their devices is
designed**, as a draft section of the spec that isn't built
(`STUDY-DESK-ENCRYPTION.md`, “A notice from the service (a draft, not
built)”). It is the step BVJ set before accounts open earlier the same day
(step SK5's decision 4, in the entry below), and it rests on Fable's
research on the lawyer questions (`STUDY-DESK-LEGAL-RESEARCH.md`,
questions 8, 9, 15, and 18; research, not legal advice). Its nine picks
(the spec's “Still open,” 139 to 147) were put to BVJ in plain words, each
with the other ways, beside the sentence a reader would see for each kind
of notice. Asked “Take picks 139 to 147, and the draft sentences, as
written?”, BVJ answered: “Yes, all nine.”

- **The nine picks**, each as written and each **for BDR to confirm**:
  1. **What a notice is** (139): a few plain fields in the service's
     database, with finished words of up to 1,000 characters and one link
     that can only be a page on `litbible.net`; written to one account or
     to every account; nothing personal in it. One to a single account is
     kept until 90 days after it is shown, one to every account until BVJ
     removes it, and the mark that an account was shown one until the
     account is deleted.
  2. **Who is answered the list** (140): every signed-in session, in
     `GET /account`; a notice of a legal demand, only a session that has
     opened the notebook.
  3. **What “shown” means** (141): a person pressing the notice's button.
     The mark is the account's, so a notice is put in front of a reader
     once across their devices, and only a session that is open and isn't
     new to the notebook may send it.
  4. **Who writes one** (142): no request does. BVJ runs a script at their
     own terminal, which reads and writes notices, an account's id and
     suspension, and the ways to sign in, and never a key or a note. An
     account is named by an id the service keeps; a reader names a notice
     back by the reference shown under it.
  5. **A suspended account** (143): a mark and a notice; every request
     refused `suspended` but five (reading the account, saying a notice
     was shown, signing out, deleting the account, canceling a request
     that waits); signing in still works; nothing is deleted. **An account
     is closed only after it has been suspended for 30 days**, sooner only
     where a court or the law requires it. That is a new promise for
     `/terms/`, written when the notice is built.
  6. **A legal demand's notice** (144): written before anything is handed
     over where the demand leaves time, and afterward where it doesn't;
     never while a court or the law forbids it; none, by rule, for a
     request to preserve alone. **“A court or the law” widens the
     research's sentence 15.4**, which says “a court” (18 U.S.C. 2709(c)
     forbids telling on the FBI's certification, with no court).
  7. **A break-in's notice** (145): the page first, within days, and the
     notice when the service is safe to run. **This promises less for the
     notice than the research's sentence did**, since the runbook's first
     step switches the service off.
  8. **A changed policy rides the same notice** (146). **This changes
     what step SK5 wrote**, that each client shows it by itself; both apps
     asked on 2026-11-30 for the service to carry it.
  9. **The pages change when it is built, and not before** (147): three
     sentences strengthened, what is newly kept on `/privacy` and
     `/delete-account/`, and two runbook steps.
- **The sentences**, as written in the spec's “The words of each”: a legal
  demand's, before and afterward; a suspended account's; a break-in's; a
  changed policy's; and the words around a notice (“A notice from LIT
  Bible,” “OK,” and the link's label for each kind).
- **Not settled by that yes**: the pages' own sentences, which are quoted
  as drafts in the spec's “What the pages say once it is built” and are
  approved in the step that changes the pages; and whether a reader is
  told of a request to preserve records alone, which the research didn't
  ask (until it does, BVJ decides each one).
- **What is left** is listed in “Order of work,” 4, “Before accounts
  open”: BDR's word (`STUDY-DESK-FOR-THE-APPS.md`, ask 38, with the
  interface's freeze, tentatively 2026-12-24, in view), then the service,
  the website, the words, and each app's sheet.

### 2026-12-14 (the spare key, step SK5: the words at each setting, nine picks, and three names)

**Step SK5 wrote what every page says about who can open a synced
notebook**, at each setting (the default, where the service keeps a spare
key, and “End-to-end encryption” on), from Fable's research on the lawyer
questions (`STUDY-DESK-LEGAL-RESEARCH.md`; research, not legal advice).
The words were put to BVJ as a private page: every changed passage beside
what it replaces, and nine decisions, each with Claude's pick. What BVJ
said, in order:

- **Three names** (BVJ asked “What does ‘no one at LIT does’ mean?”, then:
  “Yes, spell it out. That wording is better, but the organization is LSC
  and the product is LIT”; then: “Where it still says LIT, it should
  really be LIT Bible. That's the site. LIT is the translation itself”;
  and, asked whether to write “LSC”: “Keep it spelled out”). So the
  promise reads “No person at the Liberating Scripture Collective opens
  or reads it”; what keeps a spare key is “LIT Bible”; and **the option's
  description is now “Only you can open your notes, not even LIT Bible”**
  (it was “not even LIT,” 2026-11-26). The same change reaches every SK4
  sentence that named the site and the spec's two sentences shown with a
  recovery code (2026-11-23), which the apps show too: **for BDR to
  confirm**. The rule is in the root `CLAUDE.md`, “Key Conventions.”
- **“yes to all 9,”** each as Claude picked it:
  1. **How the default is said**, on every page, the default first: our
     service keeps a spare key; that means its software can open the
     notebook; no person at the Collective opens or reads it; with
     end-to-end encryption, only you can. `/privacy` alone carries the
     limits, once.
  2. **The setup screen says so before the button** (the research's
     question 10: pressing it is the reader's agreement). This changes a
     sentence BVJ took as written with step SK4 the same day.
  3. **A subpoena is named, for account details only.** “We give what is
     in a notebook only to a search warrant or a court order that binds
     us. We give details about an account only to one of those, or to a
     subpoena the law makes us answer.” **This changes the wording of A**
     (2026-11-30), which said a warrant or court order for everything:
     the research's own reading of the law is that a subpoena reaches a
     short list of account records, so a promise that left it out could
     be one a valid subpoena breaks.
  4. **The service's notice is to be built before accounts open**, as its
     own step (“Order of work,” 4, “Before accounts open”). Until then
     the pages use the research's fallbacks, which are true without it.
  5. **“On servers in North America,”** where the research's sentence was
     “in the United States”: the database's location hint names a region,
     and production's isn't made.
  6. **“We have never received a demand for information about a
     reader,”** and a count each January. Claude's pick was “keep both, if
     the first is true,” and reads BVJ's yes as saying it is.
  7. **The runbook** for a legal demand and a break-in, in
     `DISASTER-RECOVERY.md`.
  8. **`/delete-account/` changes too**, though the step didn't list it.
  9. **The change merges on BVJ's word**, without waiting for BDR, since
     no app offers an account and accounts are closed; a new ask (37)
     tells BDR the day and asks for Google Play's entry and the apps'
     sentences (`STUDY-DESK-FOR-THE-APPS.md`). Claude's confidence in that
     was medium: Texas's law says “before making” a significant change to
     a privacy policy.
- **Written from decisions already made**: C in full, beginning “Once
  accounts are open” (2026-11-30); A's refusal to go further than a
  demand requires; B, in the future tense, since no app offers an account;
  and the Terms' sentence on who licenses the LIT, which says what the
  footer and `/read` already do and nothing from the “Version C” drafts.

### 2026-12-14 (the spare key, step SK4: eight picks and the new sentences, each as written)

**Step SK4 made eight picks that neither BVJ nor BDR had seen**
(`STUDY-DESK-ENCRYPTION.md`, “Still open,” 131 to 138), and wrote every
sentence a reader meets about the spare key. Its report gave BVJ a line on
each pick, and its pull request (#885) each sentence, with Claude's
choice where there was one. Asked “Take the picks on readings 131 to 138
and the new sentences as written?”, BVJ answered: “Take as written.”

- **The eight picks** (131 to 138): a browser the service no longer knows
  as the device it was joins again as a new device, and its old entry
  stays for the reader to remove (131); a browser keeps the device it
  asks for before it asks, so a dropped connection costs no second
  sign-in (132); a spare key LIT lost is replaced the next time a device
  looks, with nothing said (133); how a browser knows the setting
  changed, with the limit that two changes between two looks are told by
  where they ended (134); stopping a leftover passkey makes no recovery
  code under the default (135); “Start a new notebook” isn't offered
  while signing in still opens the notebook (136); approving a device
  stays within reach under the default (137); and a sign-in that takes
  the id of a removed device is still told of (138).
- **The sentences**, among them the four the report named as real
  choices: the sign-in page's opening sentence, changed because the old
  one (“a key we never have”) is false under the default; the agreement
  sentence above the sign-in buttons, as Fable's research drafted it;
  “That means our service can open your notebook,” kept in the question
  that turns the option off; and the sign-out box's sentence about the
  first seven days. **`/privacy`'s effective date stays where it is**
  until step SK5 moves it. The pages' final words are still SK5's.
- **Two design choices that were not part of that question, asked next
  and kept** (BVJ: “Keep both”): the Recovery code section is hidden
  under the default unless a code is left from when the option was on,
  and the sign-in screen draws its buttons only once the service has
  said which ways it offers.
- **For BDR**: all eight now wait on BDR alone
  (`STUDY-DESK-FOR-THE-APPS.md`, ask 36).

### 2026-12-13 (the spare key, step SK3: eight picks, one changed)

**Step SK3 made eight picks that BVJ hadn't seen**
(`STUDY-DESK-ENCRYPTION.md`, “Still open,” 123 to 130): readings the code
forced where the spec was silent. BVJ was walked through each before the
step's pull request (#878) merged, and answered: “yes for all. for 129,
keep.”

- **As written** (123 to 128, and 130): the service key's settings, and
  that a broken key answers “the service is having trouble” and never
  blames the reader (123); a spare key's form, and that a dead one still
  counts as a holder (124); the hand-over's details (125); where a new
  session's refusal falls in a change of key (126); who is marked as
  never new, a lost secret ending the seven days among it (127); `was`
  and `own_entry` (128); and that a replaced service key moves three
  notebooks an hour on the free plan (130).
- **Changed: 129, a replaced notebook keeps its record of hand-overs.**
  The step had built it the other way, deleting the record with the
  notebook. The walk-through put both sides, and the lean it gave was to
  keep: a reader who keeps the default never needs to replace a notebook,
  so a replacement there is likely someone else's doing, and that is when
  the line “a device was given your notes” matters most. The service and
  its tests were changed the same day, before the merge. The rest of 129
  stands as built: signing a device out forgets its saved standing, and a
  replacement forgets every session's standing.
- **For BDR**: all eight now wait on BDR alone
  (`STUDY-DESK-FOR-THE-APPS.md`, ask 35, which went out as 28).

### 2026-12-13 (the spare key, step SK3: no offline copy of the preview's key)

**Step SK3 asked 95's last question**, whether a copy of the service's
secret is kept offline (`STUDY-DESK-ENCRYPTION.md`, “Still open,” 95).
BVJ: “No copy, but make sure it's noted in Phase 6 to create one for the
live version.”

- **The preview's service key has no copy anywhere but Cloudflare.** BVJ
  made it that day with a script that handed its private half to Wrangler
  unseen (`SERVICE_KEY_1`). If it is ever lost, a new one is made; the
  preview holds test data.
- **Production's gets one offline copy, made as the key is made.** It is
  in Phase 6's “Before launch” list, in “Before accounts open,” and in the
  service's README (“Production,” step 2a). Where it goes was decided on
  2026-11-30: the sealed instructions and nowhere else.
- **The step's own readings** (the spec's “Still open,” 123 to 130) were
  put to BVJ later that day: the entry above.

### 2026-12-13 (the spare key, step SK2: twelve picks, each as written)

**Step SK2 made twelve picks that neither BVJ nor BDR had seen**
(`STUDY-DESK-ENCRYPTION.md`, “Still open,” 111 to 122): three readings the
code forced, and the sentences both apps asked for on draft 3. BVJ was
walked through each on the day SK2 merged (PR #873), and took all twelve
as written: “yes” to 111 to 114 and 116 to 122, and “As written” to 115
after a longer walk through it.

- **In the vectors** (111, 112, 113, and 122): two new refusal words
  (`currentKid` and `proof`) and the order of the checks; a record moved
  to a new service key has only the digits of its `sk` changed; a card is
  opened only when its entry names the current `kid`, and then under the
  current key; and a time's digits are `0` to `9`.
- **What the service builds in SK3** (114, 116, 119, and 120): a change of
  key keeps a dead holder, stored unchecked; only an answered request
  counts as a session's one device; a session that is new can't add a
  holder inside a change of key either, so no client offers it “Make a new
  recovery code”; and `was` names the last session that had opened the
  notebook.
- **What a reader could meet** (115, 117, 118, and 121): the device in 115,
  below; one notice for a hand-over and the device that joined from it; a
  device that has just joined announces only later hand-overs and lists
  the earlier ones; and an app that meets a kind of holder it doesn't know
  asks for an update before it turns “End-to-end encryption” on or
  switches to “This device only.”

**115, as it was put to BVJ.** A device that loses its key while its
session is still open signs itself out, signs in again, and joins as a new
device. It is then new to the notebook for seven days, as any device is
that signs out and in (101): from that device, for that week, the reader
can't turn the option on, add a holder, add or remove a way to sign in,
approve a device, or delete the account at once. Reading, writing, and
syncing go on. Two other ways were put:

- **The open session may ask for the key for its own device.** It saves
  the sign-in and the week, and makes a stolen session token enough to
  read the notes for as long as the session lasts. Claude recommended
  against it.
- **The device keeps its standing**, by signing in again and showing its
  still-open session. By Claude's own reading, which no one has reviewed,
  it is no weaker than the pick. It needs new work in the service and in
  both apps.

BVJ took the pick. Claude's note, not a decision: the second way could be
added later without breaking a client, if the week turns out to hurt
readers in the beta.

Nothing is built by these beyond what SK2 built. All twelve now wait on
BDR alone, who is told in `STUDY-DESK-FOR-THE-APPS.md` (the entry of this
date, “BVJ's yeses”). 114 to 120 are best confirmed before SK3 starts.

### 2026-11-30 (the new site and the desk launch together when Featherboa merges)

**The merge is the launch, and by default it opens the desk's public beta
with the new site.** That evening BVJ answered the build's Q373 (how the
merge stays unseen) in two messages: “OK, since we're going to merge the
PR when we're ready to launch, we can finish all the way through Phase 14
without deferring anything to Study Desk Phase 6. We will decide later
whether to merge it and have featherboa go live shortly before launching
the desk/Study and accounts or at the same time or in three stages, with
each launching separately. Have that be what is recorded in Phase 6.”
Then: “If we're going to wait to merge it instead of putting it behind a
preview switch, can we have Phase 14 include turning on Study for all
users as the public beta once the PR merges? that would make the site and
Study launch together by default, without any extra step on my part.”
This amends the morning's entry below. So:

- Featherboa's pull request (#736) waits to merge until the launch, which
  BVJ times, and its Phase 14 builds the desk's opening (Phase 6's stage
  2) into it again, its list brought back from "At launch": the merge
  opens the new site and the desk's public beta together, with no other
  step.
- Accounts open by their own change (rule 11 of
  `src/scripts/desk/account/CLAUDE.md`), with the merge or after it.
- Another staging stays BVJ's to choose later: the new site shortly
  before the desk and accounts, all three at once, or three stages, each
  launching separately. Phase 14 opens the desk in one commit, its last,
  so holding the desk back is that commit's revert before the merge
  (`SITE-FEATHERBOA-BUILD.md`, Q375).

### 2026-11-30 (Featherboa, the desk, and accounts wait for the sync launch)

**Nothing of Featherboa goes public before sync does.** Asked about
Featherboa's Phase 14, the switch that was to open the desk to every
computer in the same merge as the new design, BVJ answered: “It shouldn’t
be public when it’s merged. The steps that actually make it public should
be logged in Study-Desk.md under phase 6.” Then, to Claude's reading of
that as the desk alone: “All of featherboa is waiting until the sync
launch, not just the desk.” And: “When PR 736 merges, there should be no
changes for most site visitors. Only with previews turned on in the
browser. With previews on, account, desk, and featherboa should become
active; but it’s all gated behind the preview switch.” This amends the
build plan's answer of 2026-11-27, under which BVJ's merge launched the
new site and the desk's public beta at once
(`SITE-FEATHERBOA-BUILD.md`, "Questions answered before the run," 1).
They still launch together, now with accounts, on the sync's day. So:

- The desk's public opening (Phase 6, stage 2) waits for the sync after
  all.
- Featherboa's Phase 14 isn't built into the merge: its steps are Phase
  6's "At launch," with the rest of what makes the three public.
- **How the merge stays unseen is open.** Merging to `main` publishes (the
  Pages project builds `main` for litbible.net), and Featherboa replaced
  today's site rather than sitting beside it behind a switch, as Site 2.0
  did. So either the merge waits for the launch day, or today's site stays
  in the code beside Featherboa until then, the preview switch choosing
  per browser. Then BVJ: “I suppose we could just wait to merge it,”
  asking what about six weeks of waiting would risk. The two ways, their
  costs, and the risks are the build plan's Q373; Claude recommends
  waiting, and the run goes on meanwhile as if the merge waits.

**Amended that evening** (the entry above): the merge waits for the launch
and is the launch, and by default it opens the desk with the new site.

### 2026-11-30 (if BVJ can't act: sealed instructions, and a gate)

**What keeps the site and the notebook service running, and stoppable, if
BVJ suddenly can't act.** It came out of “Version C” (the entry below).
Claude put three options to BVJ with a pick: sealed instructions; a second
standing administrator now; or the first now and the second later. **BVJ
took the pick, and made it a gate** (“yes to all four,” of the choices put
that day).

- **Sealed instructions, not a second administrator.** With the spare key,
  anyone who can deploy to the Cloudflare account could open a reader's
  default notebook (`STUDY-DESK-ENCRYPTION.md`, “What this protects, and
  what it doesn’t”), so a second member there is a second person the
  privacy page would have to name. The instructions add no one until they
  are needed, cost nothing, and put the access in the same hands as the
  legal authority.
- **Who.** The person BVJ named to act for them holds the instructions.
  BDR does the technical work at that person's request, and BDR said yes
  the same day (`STUDY-DESK-FOR-THE-APPS.md`, ask 26, 1). The Collective's
  secretary holds a note saying only that they exist. No name goes in this
  repository.
- **A gate.** “Before accounts open” has the line: the instructions in
  their holder's hands, a successor named on the GitHub account, and one
  dry run without BVJ's help. The reason is that `/privacy` promises
  things only a person can do (answering a reader's request, telling
  readers of a breach, switching the service off).
- **The offline copy of the service's secret** (the spec's “Still open,”
  95). Whether one is kept is still step SK3's to ask. Where it would go
  is decided: in the sealed instructions and nowhere else.
- **Today** (BVJ): “No one has access beyond what's named in
  disaster-recovery.md.”
- **BDR's side is asked the same** (BVJ, later that day: “yes ask BDR
  about the apps and who can act and to ensure it's all documented
  thoroughly”). The account's Apple and Google sign-in run on BDR's
  accounts, as the apps do, and nothing records who acts if BDR can't.
  It is `STUDY-DESK-FOR-THE-APPS.md`, ask 27, not answered yet. (Ask 26,
  1, the technical part above, has BDR's yes.) Ask 27 is not on “Before
  accounts open”; whether it joins the gate is BVJ's to say once BDR
  answers.

`DISASTER-RECOVERY.md`, “If the owner can't act,” has the roles and what
each provider asks. Nothing is written or set up yet.

### 2026-11-30 (who owns the published text: “Version C”)

**The legal research's item 7, the signed note**
(`STUDY-DESK-LEGAL-RESEARCH.md`, section 7, recommendation 2; research, not
legal advice). BVJ plans to leave the LIT to the Collective and had thought
about giving it now, so Claude set out three versions: A, keep the
copyright and leave it to the Collective by will; B, assign it to the
Collective now; and C, A's pieces, all done now. **BVJ chose “Version C.”**
It has four parts:

1. **BVJ keeps the copyright.** The license on `/read` stays BVJ's to
   give, and section 7's sentence for `/terms/` holds as written.
2. **The Collective gets a lasting written permission to publish, now**:
   the signed note, kept with LSC's papers. It is a nonexclusive license
   and transfers nothing. The Collective may publish the LIT on the website
   and in the apps, may pass the permission on to whoever publishes each
   app (who that is stays BDR's to say: `STUDY-DESK-FOR-THE-APPS.md`, ask
   25, 8) and to readers on `/read`'s terms, and BVJ can't revoke it.
   Three terms were Claude's picks, and BVJ said yes to each: it ends only
   if the Collective dissolves without passing it to a successor, or
   breaks one of its promises (the LIT free to read online, BVJ's credit
   shown, the wording left as written) and doesn't mend it within 90 days;
   the Collective may charge for printed or other editions if the money
   goes to its mission; and while BVJ can't act, only plain errors in the
   text are corrected.
3. **BVJ leaves the copyright to the Collective by will**, together with
   what publishes the LIT: the names and the emblem, the site's code, the
   domain, and the accounts. If the Collective no longer exists, it goes to
   the nonprofit that took over its work, or to one that will keep the LIT
   free to read on the same terms.
4. **BVJ signs a durable power of attorney**, so that someone can act for
   the LIT if BVJ can't.

**Who wrote what** (BVJ, the same day; the fact section 7 left to BVJ):
BVJ wrote all of the published content, which is the translation, the
footnotes, the book introductions, the glossary, and the articles. So no
one else signs the note. Site copy is mixed (BVJ's, BDR's, and Claude's at
BVJ's direction) and is outside the license's list. Two things follow:
- **`/read` is to say “as published by”** the Collective where it says the
  introductions, glossary, and articles are “as written by” it (BVJ:
  “Update the site language from ‘written’ to ‘published’”; its own pull
  request).
- **The note says, over both signatures, that BVJ's work on the LIT is
  BVJ's own** and not a work made for hire for the Collective (17 U.S.C.
  201(b)), whatever BVJ's role there is or becomes.

**Why the will matters most.** 17 U.S.C. 203 lets an author, or after the
author's death the spouse and children, end a grant made during life 35 to
40 years after it, whatever was agreed, but not a gift made by will. And a
written, signed nonexclusive license holds against a later transfer of the
copyright (17 U.S.C. 205(e)), which is why the permission is a signed note.

**Where it stands.** A Fable session drafted the note, the will's clauses
for the LIT, and the power of attorney on 2026-11-30, with what the law of
BVJ's state asks of each. **Nothing is signed.** The Collective's board
approves the note without BVJ's vote, and its secretary signs for it. The
drafts, and every personal detail in them, are BVJ's private papers and
never go in this repository. No page changes by this: SK5 writes section
7's sentence as planned.

### 2026-11-30 (four yeses: draft 3's other picks, a waiting request, an exact tie, and Android's address for Apple)

**Four calls left open for BVJ, each with a pick or a proposal, and each
already answered by BDR's side.** BVJ, to the list as Claude put it:
“1, yes / 2, yes / 3, yes / 4, yes.”

1. **The encryption spec's draft 3, the rest of its picks**
   (`STUDY-DESK-ENCRYPTION.md`, “Still open,” 94 to 99 and 102 to 110):
   **as written**, with the numbers in them. So the service's secret is
   replaced only for a reason (95), a session is handed the key only
   within ten minutes of signing in (97), the record of hand-overs keeps
   the newest 20 for 90 days (98), no client offers a recovery code under
   the default (106), and the removal screen's words for the default are
   the spec's (107). **Still BVJ's**: whether a copy of the service's
   secret is kept offline (95), which step SK3 asks. BDR said “OK as
   written” to 94 to 109 on 2026-11-29.
2. **What a waiting request says** (the spec's “Still open,” 62): the six
   facts, `what`, `asked`, `due`, `platform`, `through`, and `mine`,
   answered to every session of the account. BDR said on 2026-11-29 that
   the six are enough.
3. **An exact tie under sync**: the row the service holds wins against a
   device's own copy (the format's “Clocks”; step 4d's proposal, which
   step 4g built as `SERVICE_WINS_TIE`). BDR chose the same on
   2026-11-29. No vector carries it yet. (**Merge vectors version 17
   carry it**, 2026-12-18; step 4d's note has what they show.)
4. **Android's return address for Sign in with Apple**:
   `https://litbible.net/app/sign-in/apple/`, a third return address on
   the website's Services ID, beside `/account/` and `/delete-account/`.
   It needs a small page at that path on the website for a browser that
   lands there by mistake (Android's note: no script, reads nothing after
   the `#`, `noindex`, out of the sitemap and every menu). **The page is
   not built**; it is on “Before accounts open,” with Apple. (**Built the
   same day**, PR #753.)

Nothing is built by these. 2 and 3 change no words of the spec's
interface, and 1 and 4 are for steps SK2 to SK5 and the Apple bullet of
“Before accounts open.” BDR's side is told in `STUDY-DESK-FOR-THE-APPS.md`
(the entry of this date, “BVJ's four yeses”).

### 2026-11-30 (the lawyer questions: three picks that change earlier decisions)

**Fable's research on the lawyer questions** (`STUDY-DESK-LEGAL-RESEARCH.md`;
research, not legal advice) put three of its recommendations to BVJ, because
each changes a decision already recorded. **BVJ took the pick on all
three** (“Yes, all three”):

- **A. A legal demand** (question 15). This replaces “challenges demands
  that go too far” in pick 2 of 2026-11-26: LIT gives only what a valid
  court order or warrant requires, refuses or narrows a demand that isn't
  valid or asks for too much, and when that takes a court, looks for legal
  help to make the fight.
- **B. The apps and a reader's age range** (questions 6 and 13). This
  changes “Nothing checks an age” in step 4j's decision 1, for the apps
  alone: each app asks the store or the system for the age category only
  where a law requires it, uses it for one thing (a device marked under 13
  isn't offered an account; reading and the notebook on the device are
  unchanged), keeps it nowhere, and never sends it to the service. The
  website still checks nothing, and the service still keeps no age.
- **C. Notice of a change** (questions 4 and 8). This changes step 4j's
  decision 6 and Audit 9's decision 11 once accounts are open: a change
  that matters is posted 30 days before it takes effect; each signed-in
  reader is shown it once inside the product (the website's account pages
  and each app); and a change that would let LIT do more with what a
  reader already synced never applies to that data without the reader's
  own action. It needs a small notice built on the website and in each
  app.

**B and C are for BDR to confirm** (`STUDY-DESK-FOR-THE-APPS.md`, ask 25).
The words are step SK5's, and nothing is built.

### 2026-11-29 (the spare key: what a stolen sign-in may read and change)

**Step SK1 put two questions to BVJ**, as the plan asked, after writing the
encryption spec's draft 3 to a pick for each (`STUDY-DESK-ENCRYPTION.md`,
“Still open,” 100 and 101; PR #743). Under the default the service hands
the key to any device that signs in to the account, so someone who gets
into a reader's Apple or Google account can open the notebook. **BVJ took
both picks** (“Yes, both picks”):

- **What it may read (100): everything, at once.** A device that signs in
  is handed the key with no wait and no approval, and every device of the
  reader's says that a new device opened the notebook, from a record the
  service keeps and the newcomer can't erase. The other ways put to BVJ: a
  wait (an hour, say) whenever another device has been active lately, and
  a yes from a device that already has the key.
- **What it may change (101): a seven-day rule.** For seven days after a
  device first opens the notebook, it can't turn “End-to-end encryption”
  on, add a recovery code or a passkey that opens the notebook, add or
  remove a way to sign in, or approve another device, and its request to
  delete the account waits the seven days. The other ways put to BVJ: no
  rule, the same for a shorter time, and blocking only the two that can
  never be mended (turning the option on, and deleting the account). Its
  cost, as put to BVJ: a reader on a brand-new device waits a week for
  those five things, or does them from an older device.

**Both are for BDR to confirm** (`STUDY-DESK-FOR-THE-APPS.md`, ask 24).
How the service keeps the rule is the draft's, not BVJ's decision: a new
session attaches only to its own device entry, and a device that a
newcomer removes keeps its standing, shown by the token of its last
session. So are the draft's other picks (94 to 99, and 102 to 110), which
BVJ has not gone through; five of them were named to BVJ as ones to look
at (95, 97, 98, 106, and 107). Nothing is built.

### 2026-11-26 (synced notes: a spare key by default)

**BDR proposed changing how private the synced notebook is** (2026-11-25,
“Synced notes: three privacy levels,” a page in BDR's account that BVJ was
invited to: https://claude.ai/artifact/11ani67cn4HeQjki4fKsnC). It set out
three levels (1, ordinary cloud storage, LIT holding the keys; 2, a spare
key kept by the service by default, with full end-to-end encryption as each
reader's option; 3, end-to-end only, the plan since 2026-11-23), supported
level 2, and asked BVJ five questions. BDR also leaned toward Sign in with
Apple and with Google as the only sign-in buttons at launch. Claude checked
the page's facts and put the questions to BVJ the next day, with a pick for
each. **Claude's pick for the first was to keep end-to-end encryption as the
default; BVJ chose level 2.** Nothing was written in BDR's page: this record
and `STUDY-DESK-FOR-THE-APPS.md` are the answer.

**BVJ decided** (2026-11-26):
- **Level 2**: “Yes, BDR's level 2,” to “By default, should LIT be able to
  open a reader's synced notes?” The service keeps a spare key to each
  notebook and hands it to the reader's devices after they sign in, so the
  notes appear on a new device with no code or approval, and each reader
  can turn on full end-to-end encryption. It changes:
  - the call's “Plan C, with end-to-end encryption at launch” and BDR's
    wording rule of 2026-10-07 (“Three plans, not two”), which BDR's page
    relaxes;
  - BVJ's calls that the reader chooses where the key lives (2026-11-23)
    and that every setup makes a recovery code (2026-11-24): both now hold
    inside the option (below);
  - step 4h's setup and sign-in page, step 4j's `/privacy` and `/terms/`,
    which say LIT can't read a notebook, and the spec's draft 2.
- **Claude's picks for the rest**: “Go with your picks. Don't build yet.”
  1. **Sign-in at launch** (BDR's question 4): Apple and Google first, and
     “Sign in with a passkey” kept as a quieter third way, so a reader who
     wants neither still has one (BVJ's requirement of 2026-10-05). So Apple
     and Google can't stay off at launch, and BDR starts their setup now.
  2. **Who may use a spare key** (BDR's question 2): no person. Only the
     service's own code, to hand the key to a device signed in to that
     account; no request or tool lets BVJ, BDR, or anyone else open a
     reader's key. LIT answers a legal demand only as the law requires,
     says so on `/privacy`, and challenges demands that go too far.
     **Changed 2026-11-30** (above, A): in place of “challenges,” LIT
     refuses or narrows a demand that isn't valid or asks for too much,
     and looks for legal help when that takes a court.
  3. **The service's secret**: a Cloudflare Worker secret, typed by BVJ at
     Wrangler's prompt and named in `DISASTER-RECOVERY.md`, with two-step
     sign-in required of every member of the Cloudflare account.
     (Cloudflare's Secrets Store has the same exposure and is in beta; a
     key service outside Cloudflare would add an outside log of each use
     but not stop someone who can deploy code.)
  4. **The option's name** (BDR's question 3): “End-to-end encryption,”
     described as “Only you can open your notes, not even LIT.” BDR's “only
     my devices” wouldn't be true where a synced passkey opens the notebook.
     Every reader sees one quiet line about it at setup.
  5. **How the option behaves**: a reader may turn it off again from a
     device that has the key; within it the reader still chooses “Follows
     my account” or “This device only”; a reader who keeps the default gets
     no recovery code at setup (the spare key is their way back), and the
     option requires one.
  6. **The freeze** (BDR's question 5): the record format doesn't change.
     The service's holder goes into the spec, the reference, and the
     vectors first, aiming at about three weeks of BDR's review before
     December 24.
  And two of Claude's, shown with the picks: notebooks already set up on
  the preview (BVJ's and the test runs') count as having the option on, and
  every device still announces a device newly added, now a reader's main
  warning that someone else has signed in.
- **No lawyer for now**: “We're not planning to consult a lawyer at this
  time. Make a note of that in the docs and to have fable do thorough
  research and go with the recommendation it gives on the lawyer
  questions, with us acknowledging we understand that it can't give
  lawyer-level advice.” Every question this record had left for a lawyer,
  with the spare key's new ones, is in one list under “Order of work,” 4,
  “The lawyer questions, for Fable,” and `src/pages/CLAUDE.md` keeps the
  rule. Not started: “Fable is out of tokens for the moment” (BVJ, the same
  day).
- **A Fable session builds it**: “We're doing all the prep and will hand it
  to a Fable session to build.” The plan it starts from is under “Order of
  work,” 4, “The spare key.” The change that recorded this is the prep: the
  record, the plan, and pointers in the spec, the apps' list, and the area
  files. No code, page, spec section, or vector changed.
- **BDR agreed** (2026-11-27, “agreed,” sent through the iOS app's note
  `IOS-GOOGLE-IDS-AND-ASK-23-2026-11-27.md`) to the four picks put to BDR
  as ask 23 in `STUDY-DESK-FOR-THE-APPS.md`: picks 1, 4, and 5 above
  (ask 23 split pick 5 in two). They are settled.

**What Claude found, for the record** (checked in each platform's
documentation on 2026-11-26; the notes with sources are in that session's
shared notes, outside the repo):
- **A spare key the service can open lets a stolen Apple or Google sign-in
  open a default reader's notebook**, where today it gets a session that
  can't, and the key proof, the seven-day wait, and removing a device
  protect those readers less. Step SK1 puts the ways to soften that to BVJ.
  **Answered 2026-11-29** (the entry above).
- **BDR's facts**: Android 8 has no passkeys (right). Password managers
  vary: in a vendor's tests (Corbado, by its own account “a direction, not
  a benchmark”) 1Password, Proton Pass, Enpass, and Keeper return the
  passkey's secret, Dashlane and NordPass don't, and Bitwarden is
  unreliable; Google Password Manager does in those tests, and no Google
  page says so (the spec's “Still open,” 19). Windows Hello may on recent
  Windows 11 (third parties only), and a Windows Hello passkey never
  carries the key here anyway (“Still open,” 8). “Lose every device, lose
  the notes” was overstated under “Follows my account,” where the passkey
  comes back with the Apple or Google account.
- **iCloud**: under standard protection Apple still keeps Keychain, Health,
  Messages, and Journal end-to-end encrypted; Notes, Photos, Drive, and
  Backup are Apple-held, and Apple's guidelines for law enforcement say
  that content can be produced under a search warrant.
- **App Store guideline 4.8**: Google sign-in needs an equivalent private
  option, and Sign in with Apple is one; passkeys alone are very likely
  LIT's own account system, which the rule exempts (Claude's inference:
  the text doesn't name passkeys).
- **Cloudflare**: a Worker secret can't be read back in the dashboard, but
  any code deployed to the Worker can use it, and nothing there separates
  “may deploy” from “may use the key.”

### 2026-11-26 (Study Desk Audit 9: BVJ's decisions)

Study Desk Audit 9 (`STUDY-DESK-AUDIT-9.md`, PR #715) ended with 15
numbered decisions for BVJ and BDR, Tier 2 rows naming BVJ, and owner
questions in its appendices. BVJ answered them in one session, a few at a
time, from Claude's plain-text recommendations. Each line here is BVJ's
answer; the audit's "Findings by area" carries each finding's state.

- **Decision 1, the Workers plan: Free** (“We're on the free plan.”).
  Recorded in `DISASTER-RECOVERY.md` with what Free means: the D1 writes,
  queries, Time Travel (7 days), and Workers Logs (3 days) are the
  account's, so a flood of the preview can also stop the policy report
  Worker's counts for a day.
- **Decision 2, SV9-1 (with SEC9-3): what one account may store** (“15.1,
  yes / 15.2, yes / 15.3 yes / 15.4 no”). An account holds at most 100,000
  rows and 100 MB of sealed rows, and a push that would pass either is
  refused whole, as a named error the apps must handle; uploads
  (`POST /rows`) get a limit of their own, 120 a minute from one address,
  beside the 1,200 every request shares; and the hourly run deletes an
  account that never set up a notebook, has no live session, and was made
  more than 30 days ago, which `/privacy` says. An account emptied by a
  replacement and not set up again is swept the same way, its 30 days
  counted from the replacement (“Agree to the recommendations”: it holds
  only its ways in, as a never-used one does). BVJ approved the words: the
  `/privacy` line (“an account with no notebook in it, because one was
  never set up or was replaced and not set up again: deleted by itself
  once 30 days have passed since it was made or replaced and no one is
  signed in to it”), and the status line's for a full account (“Your
  account is full, so changes made here aren’t syncing. They are saved in
  this browser.”, with the limits, what waits, and “about an hour”). For
  BDR to confirm (the spec's “Still open,” 92). **Workers Paid before production is declined
  for now**: “We won't need paid for quite some time. We have about 500
  total app users and 25 daily site visitors. Insist BDR build the apps
  side requiring the apps to prove they're real.” So the service stays on
  Free, where a sender with many addresses can still use up a day's
  writes, and the protection BVJ chose for that is the apps proving they
  are the apps (App Attest on iOS, Play Integrity on Android), which BVJ
  requires of BDR before accounts open (the spec's “Still open,” 86).
- **Decision 3, LP9b-1, the tracking sentence: the words now, the players
  later** (“go with your recommendations”). `/privacy` says “we don’t track
  you across sites” and names, under External links, the podcast page's
  YouTube, Spotify, and Apple Podcasts players and the Support page's Give
  Lively form, which may set cookies under their own policies; Do Not Track
  points to them. Whether YouTube moves to its no-cookie address, or each
  player loads on a press, is left for later.
- **Decision 4, LP9b-4, the service's stored logs: off** (“All as
  recommended”). BVJ read one stored Workers Logs event from the preview on
  2026-11-26: beside the service's own line it held the Worker's name and
  version, Cloudflare's request, ray, trace, and span ids, and the request's
  method, full URL, and path, with no IP address and no header. Four routes
  put an id in the URL, so `observability.enabled` is now false, as the CSP
  Worker has it; live tailing still works. `/privacy` says the lines aren't
  stored, and drops “up to seven days.” Only BVJ and BDR can read the
  dashboard (BVJ), which made it a question of the words, not a leak.
- **LP9b-2, -3, -5, -8, and LP9b-10: four account sentences made exact**
  (“go with your recommendations”): Apple's token is readable to the
  service and opens nothing in the notebook; a device waiting to be
  approved shows its kind and model, plain, for up to ten minutes (on the
  website its browser and system), and a passkey's syncs flag and use count
  are listed; Turnstile guards “Create an account” on the website; the next
  device to open the notebook replaces a 30-day trash copy with its
  tombstone; and the backup history holds a deleted account whose notebook
  stays locked.
- **Decision 5, SEC9-1: an approval link on a browser that holds the
  notebook** (“All as recommended”). Such a browser never acts on a link's
  code: it takes the code out of the address as before, drops it, and opens
  “Add a device” empty, asking for the code the new device shows. The
  question says when the request was made and how its session signed in
  (“Asked 2 minutes ago, signed in with a passkey.”, from two new members
  of `GET /approvals/<id>`, `created` and `through`), and says to approve
  only a device in hand, in one wording where the new device shows the code
  and another where it typed this browser's. For BDR to confirm for the
  apps (the spec's “Still open,” 91).
- **Decision 6, COH9-1: signing out after removal or replacement** (the
  same). The client chooses: a session attached to no device sends
  `DELETE /session`, and a refusal of `DELETE /devices/<id>` as
  `own_device` falls back to it. The service is unchanged. For BDR to
  confirm.
- **Decision 7, SEC9-2: the deploy job and its token** (“Agree to the
  recommendations”). Each deploy workflow tests in a job with no secrets,
  and deploys from a fresh machine that installs without running any
  package's install script (`npm ci --ignore-scripts`) and runs only
  `wrangler`; the actions are pinned by commit, which Dependabot keeps
  moving. **No separate Cloudflare account for the preview**: a Worker's
  custom domain has to be on a domain in its own account, and the
  preview's address is on litbible.net, so a second account would mean a
  new address and a change in the apps. The preview's token still reaches
  production's database once there is one; that is the cost accepted.
- **Decision 8, SV9-4 and SV9-5: the emergency stop** (“17, yes”). The
  service is stopped by removing its custom domain in the dashboard, and
  started again by adding it back: no code, about a minute, and every
  notebook stays on its devices, which show “offline.” The runbook says
  how, with the query that finds the largest accounts and how to delete
  one in pieces. BVJ tries the stop once on the preview, telling BDR first
  in case the apps are testing against it. The ceiling (decision 2) keeps
  any account's delete inside D1's 30 seconds; the runbook's manual route
  stays as the backup.
- **Decision 9, LP9-6 and LP9b-3: the stores' privacy forms are BDR's**
  (“27 to 32 as recommended”). Both stores' forms declare the service's
  plain fields as collected (the account and its ways in, device ids,
  times, and a waiting device's model and platform), linked to the
  account and never used for tracking, and the notebook as end-to-end
  encrypted, answered from `/privacy`'s “What the service keeps, and can
  read,” before accounts open in either app. Asked of BDR in
  `STUDY-DESK-FOR-THE-APPS.md`.
- **Decision 10, DOC9-1: a line for each of iOS's points** (the same).
  One pass before the format freezes on December 24 gives each of the 22
  points and three key-storage points iOS sent (#701) a line: taken, and
  where; not taken, and why; or BDR's. Done in #725, under each point in
  `STUDY-DESK-FOR-THE-APPS.md`: 5 taken, 10 not taken, 7 not taken yet
  (the website's: spec sentences and vectors for points 1 to 4 and 17
  before the freeze, and two engine fixes, 18 and 19), and the three
  key-storage points BDR's.
- **Decision 11, LP9b-7: a “What changed” line** (“go with your
  recommendations”), under the effective date, naming the 2026-11-25
  rewrite and this correction. The correction is treated as material: the
  effective date moves to the day it lands, and the line comes off 30 days
  after (`src/pages/CLAUDE.md`, rule 4). `/terms/` now promises the same
  30 days. The apps' What's New note is BDR's (`STUDY-DESK-FOR-THE-APPS.md`).
  **Changed 2026-11-30** (above, C), once accounts are open: a change that
  matters is posted 30 days before it takes effect and shown once inside
  the product. Until step SK5 writes that, the pages and rule 4 stand.
- **LP9b-6: the spec's two “not even that there was one” sentences** take
  the 30 days of backup history (“as recommended”).
- **Decision 12, LP9-9 and LP9b-9: the lawyer's list, and the license's
  reach** (“All as recommended”). The audit's ten points join step 4j's
  “For a lawyer” list. The license on `/read` now names the book
  introductions, glossary, and articles beside the text and footnotes, so
  the Terms' “under the same license” is true; whose license it is stays on
  the lawyer's list.
- **Decision 13, the desk's words** (“All as recommended”): the sign-out
  sentence says a notebook whose key is “This device only” needs the
  recovery code or another device to sync again (AC9-3); the backup
  reminder stays on for a synced reader and says “to a file” (UX9b-2); the
  Notebook panel's Settings tab gets one quiet line to `/account/` while
  accounts are open and the browser isn't synced (UX9b-4); “this browser”
  is where the notebook is kept, “this computer” only a saved file or the
  hardware, and “device” only “This device only” and the account's devices
  (CP9-1); and “Set up an account” loses its ellipsis (UX9b-7).
- **Decision 14, SY9b-3: clocks far apart** (“27 to 32 as recommended”).
  The merge rule stays. `STUDY-DESK-FORMAT.md`'s warning names a deletion
  undone and a restore buried beside the lost edit, and the sync status's
  clock sentence says the same: ahead, “Until it is set right, what you
  change or delete here can override newer changes from your other
  devices.”; behind, “…what you change or restore here can be overridden
  by older changes from your other devices.” For BDR to confirm, since
  the apps keep the same rule.
- **Decision 15, TQ9-1 and TQ9-2: the tests that come first** (the same).
  TQ9-1's nonce tests landed in #716. For TQ9-2, each of the two guards
  against a hostile service (the signing-key check in `acceptGrant`, and
  `checkKeyring`'s “every key we hold”) gets a test seen to fail with the
  guard taken out, and the vectors gain “a card naming another signing
  key,” which holds both apps to the spec's step 6; BDR is told when it
  lands, since it changes the vectors file.
- **Added from the appendices**: Rename says its result like every other
  account action, and the screen's heading keeps focus (AC9-2, “All as
  recommended”); and pages stop shipping developer comments, now rather
  than at launch (CP9-4, the same).
- **“Stop syncing” ends the service's session** (COH9's question 2 and
  SY9b-2, “All as recommended”): it sends `DELETE /session` first,
  ignoring a failure, and the sync's pass running at that moment is stopped
  and waited for before its state is cleared. For BDR to confirm.
- **A “This device only” reader keeps “Sign in with a passkey” after
  signing out** (LV9's question 1, the same): signing in is the account,
  and the notebook then asks for the recovery code or another device, as
  the sign-out sentence now says (decision 13).
- **Turnstile checks the site** (SEC9's question 2, “16, yes”): the
  service refuses a token whose `hostname`, in Cloudflare's answer, isn't
  one of the hosts it already accepts as an `Origin`; `action` isn't
  checked, since there is one use. The apps are unaffected.
- **The policy report counter's cap is spread over the day** (SV9-12,
  “18, yes”): 24 hourly allowances in place of one daily 5,000, so a
  flood blanks an hour, not a day. BVJ deploys it by hand
  (`npm run deploy` in `workers/csp-reports`).
- **No copy of the service's data outside Cloudflare** (SV9's question 4,
  “19, yes”): every notebook also lives on its reader's devices, so losing
  the account loses no notes, and another copy would be another place
  holding everyone's sealed data. Recorded in `DISASTER-RECOVERY.md`.
- **The workflows' GitHub token reads only** (SEC9-6, the same): `ci.yml`
  and the apps' mirror workflow ask for `contents: read`, and a checkout
  that never pushes keeps no token on disk; BVJ set the repository's
  default to read the same day (Settings, Actions, General, Workflow
  permissions; “Item 22 done”). The release notes workflow asks for write
  itself and pushes with its own token.
- **Production rolls back without a reviewer** (SV9-2 and SV9-3, the
  same): production's rollback has an environment of its own,
  `notebook-production-rollback`, limited to `main` with no required
  reviewer, so BDR can roll back alone; a rollback only puts back an
  earlier version of the code. Rollbacks run in their own queue, so a
  merge can't cancel one, and the runbook says to switch deploys off
  after rolling back. When BVJ sets production up, that is two
  environments to make.
- **The enforced policy drops `'unsafe-inline'`** (SEC9-4, the same):
  in step 4i each inline script is allowed by its hash instead, at least
  on the account and Study Desk pages, as a gate before accounts open.
- **One “Before accounts open” list** (DOC9-3, “27 to 32 as
  recommended”), in the Phase 4 plan (“Order of work,” 4, after “What it
  waits on”): each gate with its owner, where it is tracked, and its
  state. The account file's rule 11 and the service's README point to it.
- **A refusal sync doesn't know asks the reader after five failed passes**
  (SY9b-4, the same). Sync goes on retrying behind it, and the notice
  says: “Sync keeps running into a problem, so changes made here aren’t
  syncing. They are saved in this browser.”, then “It will keep trying.”
  and a request to tell us on the Contact page, naming the service's word
  for the refusal (“too_large,” for one).

### 2026-11-23 (the call with BDR: plan C, and sync on February 10)

**The Zoom was held** (BVJ with BDR, 2026-11-23). It worked from a call
worksheet that BDR's Claude prepared on 2026-11-21 in place of the October
23 agenda, which the call never got to. The worksheet is a Claude page
(https://claude.ai/code/artifact/d99d8798-b005-40ff-9ae6-82dca94707ad; it
opens for BVJ, and Claude reads it in the Browser pane). BDR typed its
answers during the call. What follows is that page as it stood that evening,
with 29 of its 37 items answered, and then what BVJ told Claude the same
day, quoted. **The worksheet's item numbers are its own**: its D5 and D6 are
not this file's D5 (the lock) and D6 (the first-time choice), so they are
written “item D5” here.

**Changed on 2026-11-26** (under that date): the service keeps a spare key
to each notebook by default, with end-to-end encryption as each reader's
option (BDR's level 2). “Encrypted so the LIT can't read it” below, the
reader's choice of where the key lives, and the recovery code at every
setup now hold for readers who turn that option on.

**Decided on the call:**
- **Plan C** (item D1: “BDR and BVJ agree: Plan C”). A small LIT service on
  Cloudflare holds each signed-in reader's notebook, encrypted so the LIT
  can't read it, with sign-in by Apple, Google, or a passkey; iCloud keeps
  syncing a reader's Apple devices as it does today. This settles the
  Zoom's item 1 and “To be decided” under “The apps' replies.” Plan A is
  not tested, and the paused spikes are not resumed.
- **February 10 is held for sync** (item D2: “BDR and BVJ agree”), over the
  worksheet's recommendation to make the fallback the plan. The gate is
  about **December 15**: the plan chosen, a preview service running, and
  the encryption spec written. If the gate is missed, the fallback ships:
  the apps bring everything but sync on February 10, and sync follows in
  the next release.
- **Bookmarks in the apps: simple** (item D3; “BDR and BVJ agree”). In the
  first stage a bookmark is reached from the text selection menu and is
  anchored to the first verse in the selection. Bookmarks sync. They take
  labels the reader adds, which work as tags do in other software, and the
  labels sync too. No colors for now: the apps use the website's
  yellow-gold. **The bookmark picture leaves the apps' note markers**:
  every note that used it goes back to the neutral gray note, and a quiet
  notice may tell the reader, in the Study tab or the next time the note is
  opened. “Save your place” and “continue where you left off” stay a
  separate feature, developed later and probably not by Ash Wednesday.
- **The hidden passage is dropped from all three** (item D4; BDR marked it
  on 2026-11-22). The apps close their rows for it (iOS IOS-79, Android
  NB6), and kind 3 leaves the format. This settles the Zoom's item 17 and
  the “open to discussion with BDR” that the 2026-11-10 decision left.
- **Passkeys at launch, if the schedule holds** (item D6).
- **The service: as proposed** (item D7; BDR marked it on 2026-11-22): built
  by BDR's side, deployed to BVJ's Cloudflare, with BVJ reviewing and a
  one-page runbook. The four names the item asks for are blank: who owns
  the Cloudflare account, the Apple developer account, and the Google Cloud
  project, and who answers if the service breaks. **BVJ changed who builds
  it the same day**, below.
- **One announcement on Ash Wednesday** (item D8): the website and both
  apps together, each with whatever it has ready. Before it, “We will do
  private beta release on all three, including Play testers and Test Flight
  folk.” The item's field for the website's launch date is blank.
- **The format freezes on December 24, tentatively** (item D9): “We
  tentatively say December 24. We will let you know. There's one or two
  more tricks up BVJ's sleeve. BVJ will check with his Claude about
  something.” The something is notes from the Greek, below.
- **The encryption spec starts right after the call** (item A8). BDR's
  Claude opened it the same day as PR #680, which BVJ had Claude merge:
  `STUDY-DESK-ENCRYPTION.md`, draft 1. Merging put the draft on `main`; its
  nine open items are not agreed.

**Where each website tool goes in the apps** (the worksheet's “Feature by
feature”). Whatever an app doesn't show, it still carries untouched (item
A3):
- **Apps, by February 10**: saving and opening a notebook file (D1), and
  labels on bookmarks (M8, E149).
- **Apps, later**: printing a chapter with notes, or with room to write
  (M6, N9); BDR may add it to the Mac app first.
- **Website only**: notes written out in the margin (N1), commands in the
  search box and keyboard shortcuts (D3; BDR will build similar ones for
  the Mac app), the guided tour (D8), and the passphrase lock (D5).
- **No notes on a footnote, in the apps or on the website** (M11). The
  website removed them on 2026-11-10 (E79).
- **Left for later conversation**: sheets (“We will discuss this one
  later”), collections (“We will discuss this but probably apps by Feb
  10”), and short share links (M14: “Undecided let's brainstorm”).
- **The Greek tab and Greek search**: no call. BDR's note: the apps and the
  website will need to come close to each other in how they use the Greek,
  and “we don't expect the greek stuff to be needed in the sync at launch.”

**Agreed quickly** (the worksheet's A items):
- **Reading places don't sync in version 1** (A1), with the note that the
  apps and the website develop their place marks separately, on groundwork
  that would allow merging them in time.
- **No notes on glossary entries or articles in version 1** (A2); the apps
  carry any they meet.
- **The apps carry what they don't show** (A3): sheets, collections, and
  anything newer pass through untouched (the format's principle 6).
- **The notebook file is for export and import, not for syncing** (A5).
- **The privacy page, the terms, and the store answers change before the
  apps do** (A6). Under plan C “No data collected” ends on both stores. The
  website drafts the privacy page and the terms, with a minimum age; BDR
  reviews the app parts; and the policy is live before either app ships
  sync.
- **A reader with an iPhone and an Android tablet is covered** (A7).
- **The apps announce the notebook once, in What's New** (A9), as “the LIT
  website on your computer.” **The apps rename “My Notes” to
  “Notebook.”**
- **Short sheet links for signed-in readers only** (A4) was marked
  “Discuss”: BDR asked what sheet links are, and the item waits with M14.

**Tracking** (the worksheet's T items, all on the apps' side but one). T2,
T3, T5, and T6 are adopted: one rollout project across both apps with the
real gates as milestones (December 15, December 24, January 15, about
February 4 to submit, February 10); decisions as issues of their own, with
a “Waiting on BDR” label; a Monday sweep by a scheduled Claude task; and
the old agenda and proposal pages retired in favor of the worksheet. **T1
and T4 were not reached.** T1 moves Android's open work into Linear and
asks whether BVJ joins that workspace. T4 is the one that needs BVJ's yes,
since it is about this repo: a short dated “for the apps” list of each
website decision that changes what the apps build or carry, added in the
same pull request as the decision. The website's 2026-11-10 and 2026-11-18
decisions never reached either app's list, which is what it would fix.

**Not settled on the call** (BVJ, 2026-11-23: “There were a few items we
didn't get to, and we'll have a follow up conversation about them”):
- **Item D5, what happens when a reader loses every device.** The note asks
  for more on the options, and BDR's Claude answered on the page afterward.
  The spec's draft 1 takes K1 (a recovery code shown once) as its default,
  marked for BDR and BVJ to confirm.
- **Item D10, the format points that wait on BDR.** BDR answered most of
  them on a second page (“Format Points Review,”
  https://claude.ai/artifact/YMEvpjS26GcTfg5R7JghT8). As that page stood
  late on 2026-11-22, of 22 points BDR kept BVJ's call on 13, **changed 3,
  which come back to BVJ** (the verse limit, collections after a highlight
  merge, and printed sheet hints), and left 6 unmarked (three on bookmarks,
  which waited on item D3, and those on labels, the trash, and undo).
- Sheets and collections in the apps, the Greek, short links, and T1 and
  T4, as above.

**BVJ to Claude, the same day** (2026-11-23):
- **The website's sync lands with the apps'**: “Yes, the website sync will
  align with the apps.” Until now Phase 4 followed the launch “on its own
  schedule.”
- **The ribbon marker leaves the website's notes too**: “Yes, the awareness
  ribbon marker goes too.” Kind 2's `ribbon` (once `bookmark`) comes out of
  the marker list, and a note that carries either name reads as `note`.
  That is a change to the format, so it is part of the freeze.
- **BVJ's side does the encryption work**: “We actually decided I'll do the
  encryption stuff since I upgraded to a Max plan. I can do as much as I
  can from the web site as is possible without having access to the apps'
  repos.” So the spec's next drafts, the reference implementation, and the
  test vectors are built here by BVJ's Claude, not drafted by BDR's, and
  the 2026-10-07 “Capacity” reasoning no longer holds as written.
- **BVJ's side builds the service as well**: “I'm the one with Cloudflare
  access, so I should do the service side, assuming that's where we would
  do it.” This changes item D7's “BDR's side builds.” Where its code lives
  is not settled.
- **Notes from the Greek** are the “something” in item D9. BVJ's plan: a
  note started from the Greek tab or pane is an ordinary note on its verse,
  not on particular words, and the Greek the reader had selected is put
  into the note's body. “The only thing the apps would have to do is render
  Greek script.” It needs no new kind and no new field, so it doesn't bear
  on the freeze. BVJ is “open to it being in v1 if it's not too big of a
  swing”; **not yet decided**. Highlights and bookmarks on the Greek stay
  in version 2 (2026-11-21).

**BVJ's calls on the open items** (2026-11-23, later the same day; the
numbers are those at the end of `STUDY-DESK-ENCRYPTION.md`, where each is
also marked). The ones that change what the apps build are **for BDR to
confirm**, since BDR was not part of this exchange:
- **Passkeys carry the key at launch, and the recovery code is the
  fallback** (the worksheet's item D5; the spec's 1): “Let's include
  passkeys now, and the non-passkey version can be fallback if it's not
  supported.” This reverses draft 1, which took the recovery code (K1) for
  launch and left the passkey (K2) for later, and it makes passkeys part
  of the launch, where item D6 had them “if the schedule holds.” Draft 2
  has to say what a reader without a passkey that can carry a key gets
  (the recovery code), and what removing a device means when the passkey
  that reaches it is synced by Apple or Google.
- **The setup sentence, as proposed** (2): “Save this code somewhere safe,
  like a password manager or a note kept at home. If you lose it and every
  device you use with LIT, no one can open your synced notes, not even
  LIT.” It is shown wherever a recovery code is.
- **The reader types two of the code's six groups back at setup** (3), not
  a box to tick.
- **Seven days** before a signed-in device that can't open the notebook may
  delete or replace it (5).
- **A reader who signs in only with a passkey**: setup suggests a second
  way in (6).
- **`deletedAt` stays among the plain fields** (8).
- **The reader chooses where the key lives** (4): “I would want users to
  be able to choose whether it follows their Apple or Google account or
  stays only on their device.” BVJ had first asked whether readers could
  be given the choice, and answered “yes to allowing the use of passkey or
  cloud login”; Claude read that as the choice being made by how a reader
  signs in, and BVJ corrected it: the choice is the reader's own, and
  explicit. **At setup, “follows my account” is shown first and
  recommended** (BVJ: “Yes, recommend it”). **How, as Claude put it to
  BVJ before that answer, for draft 2 and for BDR to confirm**: a
  setting asked at setup and changeable later, separate from the way the
  reader signs in. “Follows my account” is carried by a passkey, which
  Apple or Google syncs and which works on the website and in both apps;
  a reader who signs in with Apple or Google adds a passkey for it. “This
  device only” keeps no such copy, and a new device is approved from one
  that has the key or takes the recovery code. Draft 2 must say plainly
  that under “follows my account” removing a device doesn't lock out one
  that still holds the synced passkey.
- **A recovery code is offered to a reader with a passkey, not required**
  (“Yes to offering an optional recovery code”). It is required only where
  no passkey can carry the key. **Changed by BVJ on 2026-11-24**, on
  seeing step 4h's setup screen drawn with a box to tick: “Let's go ahead
  and give Google/Apple users a recovery key. They can just choose not to
  use it if they want. No need to offer the choice as a checkbox.” So
  every setup makes one, with no question (the spec's “Still open,” 85,
  for BDR to confirm). And the two groups are typed back under both
  choices: “No, they shouldn't skip adding the two number groups” (BVJ,
  the same day).
- **Device signatures: reserve now, enforce later** (7; BVJ's words). Each
  device makes its signing key at launch and keeps the public half in its
  card; nothing checks it until a later version, so turning signatures on
  won't make readers enroll their devices again.
- **The service's code lives in this repo**, under `workers/` beside the
  contact-form Worker, not in a repository of its own.
- **Who owns what**: BVJ the Cloudflare account, BDR the Apple developer
  account, and “I think BDR for Google, but we need to confirm.” **Later
  the same day: BDR, by BVJ's assignment**: “Let's actually just assign
  BDR the Google Cloud project. If he balks, we can change it.” Who
  answers when the service breaks is not yet said. (Said later the same
  day: BVJ first and BDR second, under “BVJ on draft 2's choices” below.)
- **The website opens the desk on February 10**, with the announcement.
  The “beta” label may stay: “We'll see how polished it is at that point.”
- **Notes from the Greek are in version 1**, as described above: an
  ordinary note on its verse with the selected Greek in its body. Built
  after the freeze work.
- **The website keeps a “for the apps” list** (the worksheet's T4):
  `STUDY-DESK-FOR-THE-APPS.md`, started with this change. BVJ will try
  joining BDR's Linear workspace “whenever BDR is ready to coordinate it”
  (T1).
- **The three format points BDR changed** are asked of BDR's Claude in
  that file, since the page that holds them isn't shared with BVJ.

**What this changes in this file**, each marked where it stands:
- “The Zoom: BVJ with BDR” and “Still open”: the call is held, plan C is
  chosen, and the hidden passage is settled.
- “Order of work,” 4, and “Launching”: sync is aimed at February 10 with
  the apps, not after the launch on its own schedule. **Open, for BVJ**:
  whether the “beta” stage still exists once the public opening and sync
  land on the same day, and the date the website opens.
- “Who builds what” and “Sizing the website's side”: the encryption spec,
  its reference and vectors, and the service move to the website's side.

**The plan for Phase 4 is written** ("Order of work", 4; 2026-11-23):
twelve steps, 4a to 4l, from the spec's draft 2 to the private beta. It
waits on BDR's word on the calls above and on his three changed format
points; the first step, the spec's draft 2, can start without them.

**Draft 2 of the spec is written** (2026-11-23, by BVJ's Claude; step
4a). It writes in every call above, adds the service's interface, and
records what each platform's own documentation says about a passkey
carrying a key. **It also makes design choices that neither BVJ nor BDR
has seen**; they are Claude's, not decisions, until BVJ says so. Step 4a
lists them, and the spec's last section, "Still open," numbers them with
the calls that wait on BDR.

**BVJ on draft 2's choices** (2026-11-23, later the same day). Claude
walked BVJ through the spec's "Still open," 7 to 17, with a
recommendation for each, and **BVJ said yes to all eleven**, in two
messages. Items 7 to 15 change what the apps build, so each is still for
BDR to confirm:
- **7**, the key proof: the service gives records, and takes changes,
  only from a session that has shown it holds the key.
- **8**: only a synced passkey with a working PRF holds the key. A Windows
  Hello or security-key passkey signs in and holds nothing, and the
  recovery code is required there.
- **9**: the passkey's secret is asked for with a fixed input, so signing
  in and opening the notebook take one prompt.
- **10**: the choice of where the key lives is whether a passkey holder
  exists, not a setting the service stores.
- **11**: a notebook always has a holder, a passkey or a recovery code,
  and the service refuses a change that would leave none.
- **12**: under "follows my account," the screen that removes a device
  offers "Replace my passkey" and "Switch to this device only."
- **13**: a device makes its own id, an approval ends with the new device
  accepting it, and a removed device keeps its keys until signed out.
- **14**: the service's requests and their checks, and the clock cap left
  to the devices: "yes, with your merge text added." Claude reads that as
  the merge test it had proposed, so step 4d adds one showing that two
  devices whose clocks differ still agree on which edit wins.
- **15**: once an account has a notebook, adding or removing a way to
  sign in needs a device that has the key.

And the two that were BVJ's alone:
- **16, the wording**: "Yes, with your recommended change." The sentence
  for a reader who takes no recovery code stands as draft 2 proposed it.
  The removal screen's sentence gains the reader's password manager: "If
  it's lost or stolen, remove it from your Apple or Google account too, or
  from the password manager that keeps your passkey."
- **17, who answers when the service breaks**: BVJ first, and BDR second
  (BDR's part is for BDR to accept). Only BVJ can deploy or roll back
  today, so step 4c gives BDR a way to (a member role on the Cloudflare
  account, or deploys that run from a merged pull request; not yet
  chosen when this was written, and chosen later the same day: the
  second, see step 4c) and writes the steps into `DISASTER-RECOVERY.md`. A break
  pauses sync and loses nothing, since each device keeps its own
  notebook.

### 2026-11-10 (N8, the hidden passage, not included)

- **The hidden passage (N8) is not in the Study Desk** (BVJ, 2026-11-10:
  "I think I've decided not to include the hidden passage feature"). This
  settles what the 2026-10-12 decision held, and it was never released, so
  no reader loses anything.
- **Open to discussion with BDR**, if BDR really wants it in the apps or on
  the website. That conversation is the Zoom's item 17, which stays on the
  list for that reason only; without it the decision stands. **Closed
  2026-11-23**: BDR dropped it from both apps too ("Decisions",
  2026-11-23).
- **The code stays for now** and is deleted before launch (Phase 6,
  "Before launch"): the two held branches, `claude/desk-1d-hidden` and
  `claude/desk-1d-search`, and the few lines on `main` that name the kind.
- **No `hidden` record exists anywhere**: the feature was never switched on,
  so nothing was ever written. The kind leaves `STUDY-DESK-FORMAT.md` with
  the code, unless BDR's discussion brings it back.

### 2026-11-02 (E9 built: Bookmarks are one feature)

**BVJ confirmed first** (2026-11-02): **a bookmark stays on its verse unless
"Move as I read" is on for it.** Built the same day, in one change (work
session 3), on the preview.

**For BDR's Claude: the record.** BDR accepted E9 on 2026-10-23; this is what
the website now writes and reads. The format is in `STUDY-DESK-FORMAT.md`,
kinds 4 and 5.

- **One kind, `bookmark`.** A verse, as before, plus an optional **`label`**,
  the bookmark's name (up to 40 characters; names need not differ, and a
  bookmark needs none), and an optional **`follow: true`**, "Move as I
  read." A bookmark without `follow` is the record it always was. Nothing
  new is required of an app that doesn't build the switch: it carries
  `follow` untouched (principle 6), and the apps' R4 ("full bookmarks and
  named ribbons") is now just this kind.
- **`place` with `ribbon: true` retires.** The website never writes one
  again. A `place` that is not a ribbon (another client's reading place,
  kind 5) is carried as it arrives; reading places still don't sync in
  version 1.
- **Read old, write new**, as for E10. A ribbon arriving from anywhere (the
  notebook's own storage, a backup file, the merge, the trash) **reads as a
  bookmark**: the same `id`, its `name` becoming `label`, `follow: true`
  added, `ribbon` and `name` gone, everything else (the verse, `created`,
  `modified`, unknown fields) as it was (`migrateRecord`,
  `src/lib/desk-records.mjs`). A ribbon held by a trash record converts the
  same way, and the trash record's `deletedKind` becomes `bookmark`. Reading
  isn't an edit, so `modified` doesn't move, and the bookmark is written as a
  bookmark the next time anything writes it. Only the website's preview ever
  wrote a ribbon, so no app holds one.
- **At most six bookmarks move at once.** Only the ones with `follow: true`
  count; plain bookmarks are unlimited. The limit is checked in the write's
  own transaction (`planBookmarkEdit`). It is the website's rule; an app that
  builds the switch should pick its own limit and say so here.
- **The merge vectors are version 3.** `test/fixtures/merge-vectors.json`
  gains six cases: four `migrate` ones (a ribbon arriving as a bookmark, a
  ribbon and the bookmark it became being one record, a later ribbon edit
  beating its bookmark copy, and a ribbon in the trash), a `keep` one (a
  reading place that is no ribbon arriving untouched), and an `a` case for a
  bookmark's name and switch. An app that never met a ribbon may skip the
  `migrate` cases; it should pass the `keep` one. There is no generator for
  this file: the cases are written by hand.
- **Nothing else in the format changes.** The Web Annotation and Markdown
  files carry a bookmark's `label` as before and don't carry `follow`; a
  full backup carries both.

**What a reader sees.** One feature, called Bookmarks; the word "ribbon" is
gone from everything but the note marker (E10), which is a different thing.

- **The Places section is gone**, from My Notes and the notebook page. Above
  My Notes' list, and first on the notebook page, there is one row,
  **Continue reading**, with no bookmark mark. It is the only place listed
  that isn't a bookmark. The book's other places, other clients' places and
  Read View's per-book places aren't listed (E8's open question: let go).
- **A bookmark is a row in the ordinary list**, as it already was, now with
  its name under its reference, a "Moves as I read" note when the switch is
  on, and an **Edit** button. Edit opens a small form (a name, and a
  "Move as I read" checkbox, with its hint). Opening a bookmark that moves
  from the list starts it following the reader through its book, as a ribbon
  did (C25); a bookmark that doesn't move is just a link.
- **The verse menu and the selection panel have "Bookmark"** (as before,
  one press, undoable) **and no "Ribbon here…"**. Once the verse holds a
  bookmark, "Edit bookmark…" appears beside "Show in Notebook". So a bookmark
  can be named at once, or later.
- **The tour's "A ribbon for a reading" step is gone**; the Bookmark step says
  what Edit does. The help page's "Places and ribbons" is now "Bookmarks."
  /privacy names the session key, now **`lit-desk-follow`** (it was
  `lit-desk-ribbon`), and no longer lists "places" among what the notebook
  keeps. **The LSC site needs neither** (it has no Study Desk and stores no `lit-desk-*` key; reviewed 2026-11-04, LSC issue #120).

**Judgment calls, for BVJ to look at on the preview** (each easy to change):

- **Bookmarks stay in the ordinary list, with notes and highlights**, rather
  than a group of their own under Continue reading. A separate "Bookmarks"
  group (Continue reading first, then every bookmark, this book's first)
  would match the decision's wording more closely, but would list each
  bookmark twice or take it out of the list that carries labels and the
  chapter scope.
- **Bookmarks are named after being made**, from Edit, rather than by a form
  in front of the Bookmark press, so a plain mark is still one press.
- **A moving bookmark's mark in the margin isn't redrawn as it moves**: it
  writes every few seconds and says so with a pseudo-kind (`bookmarkMove`),
  so no view redraws under the reader (BA107). The mark takes its new place
  at the next redraw.
- **Name rule: not unique.** Ribbon names were unique ignoring case; bookmark
  labels weren't, and one rule was needed (E9). Duplicates are allowed, and
  the six-limit counts only the bookmarks that move.

### 2026-11-01 (Phase 3m: the search pane)

BVJ's answers on the mockup (each as recommended):

- **It stands alone.** No following and no pin; the book menu offers
  “The book I’m reading (John),” which sets the filter to that book and
  keeps it when the LIT pane moves. A result moves the LIT pane, so a list
  tied to that pane would change under the reader.
- **A glossary result opens in the pane**, with “Back to results” and “Open
  in the glossary.” **An article or intro result opens in a new tab**, since
  those are sit-down reads and their styles aren’t on /desk. A verse or
  topic result moves the LIT pane.
- **`/` goes to an open search pane, or opens one beside the active pane.**
  With four panes open or no room it says “Close a pane to open search.”
  `keyboard-shortcuts.js` sends a cancelable `lit:desk-search` event;
  desk-page.js answers it.
- **Results can go on an open sheet**: “Make a sheet of these verses” stays,
  and while a Sheet pane shows a sheet, “Add these verses to …” and a + on
  each verse, shown on hover or focus.

Built without asking, as the mockup listed: a typed reference moves the LIT
pane; with no LIT pane open, a result opens one beside the search where
there is room; a Greek result opens its word in an unpinned Greek pane,
opening one where there is room, and moves the LIT pane; several search
panes may be open; a book filter leaves out the glossary, topics, articles,
and intros, as on /search. Making a sheet never takes the search pane’s
place, so its results stay.

### 2026-10-30 (the Septuagint, cross-references and manuscripts)

BVJ asked whether a Gemini design document for "the ultimate free Bible
software" held anything the desk lacked. Most of it was already here, or set
aside: the interlinear (the alignment project, and 1g for version 2), the
variants (the Greek tab's apparatus), the lexicons, every place a lemma
occurs (1h), commentaries, the AI features, other versions, and working
offline (the apps). Three ideas were new. **Decided (BVJ):**

- **D10, the Septuagint behind a footnote, is split** (BVJ, later the same
  day). First planned as version 1 whole, showing the LXX's Greek in the
  desk; BVJ then asked why the Greek of LXX references would show and not
  the Hebrew of Hebrew Bible references. The answer was that Hebrew
  references already open Sefaria, while LXX references get nothing, and
  checking that found worse: a Septuagint reference written out in words
  opens Sefaria's translation of the Hebrew (E23). So **version 1 fixes
  that and links LXX references to an English translation of the
  Septuagint**, and **version 2 shows the Greek and the Hebrew in the desk,
  for both kinds of reference alike**.
- **D11, cross-references of the LIT's own, is version 2**, with Gospel
  parallels as a kind within it. It continues from the lit-xref
  repository rather than starting over, and other lists are read for what
  it missed, **never taken over whole**.
- **D12, a link to the verse in a manuscript, is version 2.**
- **Nothing starts now**: these are planning entries for later work.

Set aside from the same document, so they don't come back: a 3D graph of
themes (against quiet controls, and its links would mostly be noise), a
side-by-side of denominational commentaries (the commentary question
again, larger), a drawer of ancient Near Eastern parallels (its examples
are Genesis; no open dataset links the New Testament to Philo, Josephus or
1 Enoch), and a browser database of the whole library (the site's static
files already do this, and a download of about 15 MB would undo the desk's
lazy loading).

### 2026-10-29 (BVJ's answers to the open questions)

BVJ answered a round of the open questions in this file and the audit:

- **The desk is released to readers after phase 3** ("Still open").
- **A sheet's own words link references in note mode**, as a note's do
  (FA1-x's question): `sheetHtmlForShow` passes the notes' options, so a
  note copied onto a sheet by “+ For discussion” links the same in both.
- **Reading places don't sync in version 1**, maybe in version 2
  (`STUDY-DESK-FORMAT.md`, kind 5). On the website nothing changes, since
  "Continue reading" was never a synced record.
- **No notes on glossary entries or articles in version 1** (N11), maybe in
  version 2. Moved to "Version 2: deferred and shelved", and switched off
  on the preview the same day (N11's entry says how).
- **FA1-z's line for the article alone is confirmed.**
- **M1 becomes “Hide my marks” / “Show my marks”** (FA1-ac's question; BVJ
  asked for "something broader than 'my notes'"): the Display tray's box,
  the command (which still answers to "notes", "highlights" and
  "bookmarks"), the H key's help line, and the tour, which now names the
  three. “Show My Notes,” the command that opens the Notebook's tab, is
  unchanged, and the two no longer differ only by case.
- **The `/contact` and `/app-support` fields get the site's field border**
  (FA1-ad's question), `--field-border` beside their shadow.
- **The merge rules' last pieces** were confirmed by BDR on 2026-10-23; the
  "Still open" entry now says so.
- **BA94's short names: one list, shared with the search bar's jump**
  (BVJ, after seeing how they compared). `BOOK_SHORT_NAMES` in
  `src/data/books.js` feeds both, so notes gained Ac, Act, Jud and Re, and
  the jump gained Mat, Philem, 1 and 2 Pt, Rv and "Revelations". The
  differences of form stay: a note needs a verse after a short name, and a
  comma in a note lists verses rather than separating chapter and verse.

### 2026-10-29 (printing: a highlight on paper, and /desk)

From BVJ's own print test (FA1-v, item 6):

- **A highlight prints as one band through its footnote letters**: a
  superscript inside the highlight is marked whole, from outside, where
  marking inside it tinted only the raised letter and left a notch.
- **/desk can print a chapter** (BVJ: "there's currently no way to prompt
  'print this chapter'… from /desk"). A **Print** menu beside Layout names
  the leading LIT pane's chapter and offers it plainly, with my notes, or
  with room to write. Each opens the chapter's Study View page in a new
  tab, which prints itself, as a sheet's "Print or share…" opens its own
  page; the Study View page is what print.css and both prints are built
  for. A draft chapter offers nothing to print.

### 2026-10-29 (FA1-ae: what FA1-v found on Windows; BVJ's two calls)

FA1-ae fixed BA146 to BA153 (`STUDY-DESK-AUDIT-1.md`). Two calls were BVJ's:

- **/notebook/ prints the list, as read** (BVJ, 2026-10-29; BA152, the
  first of three options). On paper the page is What I've kept and Places:
  the notes, highlights, bookmarks, pinned footnotes, other items and
  places under their headings, with no controls. What's new, Labels, the
  panel setting, Save a copy and Delete everything are left off. Weighed
  and not chosen: the notes alone, and a page saying to print a chapter
  with “Print with my notes” instead.
- **“Print with my notes” changes layout, not look** (BA151): the notes
  float beside their block instead of sharing a grid row with it, so the
  text breaks across pages as plain printing does (Firefox moved a whole
  row to the next page). The highlights print as `<mark>`s (BA146).
- **Bookmarks stay off “Print with my notes”** (BVJ, 2026-10-29; FA1-v's
  question). The print carries notes and highlights only. A bookmark is a
  place to come back to, which a printed page doesn't need, and E9 will
  make bookmarks named and able to move. The /notebook/ print lists them
  (BA152).

### 2026-10-28 (FA1-z: the Greek tab; one recommendation for BVJ)

FA1-z fixed BA110 to BA113, BA117, BA119 and BA120 (`STUDY-DESK-AUDIT-1.md`).
BA110's floor is BVJ's decision of 2026-10-26. One item is a
**recommendation the phase acted on, not a decision**:

- **The article alone answers with a line** (a recommendation, for BVJ to
  confirm or change). **Confirmed** (BVJ, 2026-10-29). A Greek tab search that settles on ὁ, with “Exact
  form only” off, shows no list but “ὁ is in 6,966 of 7,942 verses. To
  study it, search it beside a word: ὁ, θεός.” The last two words are a
  button that runs that search, and “See these on the search page” stays,
  so the whole list is a click away. A form searched exactly (τῷ, from a
  word in the text) still lists. The tray and /search are unchanged.
- **New sentences a reader can hear**: a chosen word is announced with its
  parsing in words, without MorphGNT's code; a command added from the
  commands window is announced by its meaning (“Added: Within 3 words.”),
  and the builder's by its query (“Added: πίστις.gen.”).

### 2026-10-28 (FA1-y: ribbons and Continue reading; one question for BVJ)

FA1-y fixed BA99 to BA108 (`STUDY-DESK-AUDIT-1.md`), against today's code;
E9 (2026-10-22) will still rebuild it as Bookmarks. No decision was needed.
One thing the browser check showed, for BVJ:

- **Opening a ribbon moves it a verse or two on** (an open question; the
  recommendation is to leave it to E9). A ribbon at Romans 8:30, opened,
  puts 8:30 at the top of the window, and the page then reports the reader
  at the last verse above its reading line, 30% of the way down (8:32 in a
  short window). The ribbon follows that, as Continue reading does. This
  was true before FA1-y, about four seconds later; BA99's fix only stops
  the reader's *old* place being written. Should a ribbon opened and not
  read stay where it was, E9's bookmarks that follow the reader are the
  place to decide it. **Answered 2026-10-29** (BVJ, testing a following
  ribbon: "1/3 down the screen isn't right. It should be at the top of the
  screen, or about 10% down"): the reading line (`last-read.js`) is now 10%
  of the way down, and never above where a link puts a verse's number, so
  an opened ribbon stays at its verse. It is the one line for Continue
  reading, Read View's record, a following ribbon, and the Greek and Verse
  tabs. The /desk LIT pane keeps its own line, a quarter of the way down.
- **New sentences a reader can see**: “That ribbon has been deleted.”
  (renaming or moving a ribbon removed meanwhile); “You already have six
  ribbons. Move one of them here instead.” (the limit reached while a new
  ribbon was being named); “The ribbon couldn’t be deleted in this
  browser.” and “That item couldn’t be deleted in this browser.” (BA108).

### 2026-10-28 (FA1-x: a note's references; two calls for BVJ)

FA1-x fixed BA89, BA93, BA94 and BA95 (`STUDY-DESK-AUDIT-1.md`). BA89 is
BVJ's decision of 2026-10-26 (the stricter mode for notes). The two items
below are **recommendations the phase acted on, not decisions**: BVJ is
asked to confirm or change them.

- **BA94, the short names and the verse rule** (a recommendation, for BVJ to
  confirm or change). **Confirmed 2026-10-29**, as one list shared with the
  search bar's jump (decision log, that day). In a note, a New Testament book matches in any case,
  and in these short forms (`NOTE_SHORT_NAMES` in `scripture-refs.mjs`),
  with the space after a book's number optional (“1Cor”): Mt and Mat;
  Mk and Mrk; Lk and Luk; Jn and Jhn; Ro; 1 Co and 2 Co; Php; 1 Th, 1 Thes,
  2 Th, and 2 Thes; 1 Ti and 2 Ti; Tit; Phm; Jm; 1 Pt, 1 Pe, 2 Pt, and
  2 Pe; 1 Jn, 1 Jhn, 2 Jn, 2 Jhn, 3 Jn, and 3 Jhn; Rv; and “Revelations.” A
  period may stand between chapter and verse (“Gal 3.28”). A name not
  written as the site writes it links only with a verse, so “mark 3
  places” and “john 3” stay plain while “john 3:16” links. Left out on
  purpose: Roman numerals (“I Cor”), ordinal words (“First Corinthians”),
  and lowercase Hebrew Bible and apocrypha names, which stay exact-case
  (a lowercase “is 3:15” is a time, not Isaiah).
- **Sheets and note mode** (an open question for BVJ, with no recommendation
  yet). **Answered 2026-10-29: note mode** (decision log, that day).
  `sheetHtmlForShow` in `desk-sheet-copy.mjs` still uses the site's rule,
  so a note copied onto a sheet by “+ For discussion” now links differently
  there than it does in the note (“Romans 8:28, 30” links 8:30 on the sheet
  and not in the note). The question for BVJ: should a sheet's own words use
  note mode too, or keep the site's rule? Footnotes, intros, articles, the
  glossary, and the release notes keep today's rule either way.

### 2026-10-28 (FA1-t: copy and docs; BVJ's two calls)

FA1-t fixed BA15, BA38, BA39, BA42, BA43, BA91, BA109 and BA118
(`STUDY-DESK-AUDIT-1.md`). BVJ decided the two calls the audit left open:

- **BA39, what the help page promises about the trash** (BVJ chose the
  audit's wording over only dropping “for 30 days”): “Deleting a note,
  bookmark, or highlight moves it to the trash. Undo (or Ctrl+Z, ⌘Z on a
  Mac) brings it back until you leave the page; after that, only a saved
  copy does.” **BVJ also asked for Phase 5 to make the old claim true**:
  a trash the reader can restore from, as the apps' next version has. It is
  E12 in `STUDY-DESK-FIXES.md`.
- **BA43, the desk's page titles** (BVJ chose the site's own suffix, and
  for /privacy too): “Notebook,” “Notebook help,” “Study Desk,” “My
  sheets” and a sheet's own titles end in “| Liberation and Inclusion
  Translation,” as /privacy now does.

### 2026-10-28 (FA1-s: Greek credits and the notebook search; BVJ's call)

FA1-s fixed BA40, BA46 and BA47 (`STUDY-DESK-AUDIT-1.md`). BVJ decided the
call the audit left open:

- **BA40, a Greek search lists the reader's matching notes** (BVJ chose
  this over keeping the Greek alone). The 2026-10-13 rule that one query
  never gets both English and Greek results was about the English verses,
  not the reader's own words, so it stands: a query with Greek letters or a
  Strong's number still gets no English group. Under all types, the
  notebook's matches are listed too, ahead of the Greek as on every other
  search (in the tray, and on /search's first page). The notebook's
  matching also reads a final ς as σ, so "πιστισ" finds a note on πίστις.

Also: **every Greek group credits its sources** in one line under it
("Greek: SBLGNT; parsing: MorphGNT and MACULA Greek; glosses: UBS and STEP
Bible (licenses)."), with the Greek tab's names and links, from
`src/lib/greek-credits.mjs` (BA46; MACULA added to the audit's wording,
since it gives the index its Strong's numbers and two passages' parsing).
And `public/greek/LICENSE.txt` says the search index carries STEPBible's
brief glosses for most lemmas, pointing to github.com/STEPBible as the
`step/` and `lsj/` sections do, with everything else in `search/` still
CC BY-SA 4.0 (BA47).

### 2026-10-27 (E10 built: the website reads and writes `ribbon`)

**For BDR's Claude.** The website now follows E10 (BDR, 2026-10-23) on its
preview, ahead of E9 and independent of it:

- **The note markers are `note`, `emphasis`, `question`, `heart`, `ribbon`,
  `lightbulb` and `flame`**, `ribbon` where `bookmark` stood. The note
  editor offers "Ribbon" with the same green picture; nothing else a
  reader sees changes. The `bookmark` kind (kind 4) is untouched.
- **Read old, write new.** A note marked `bookmark` arriving from anywhere
  (the notebook's own storage, a backup or Web Annotation file, a Markdown
  copy's "Note (bookmark)", the merge, a note held in the trash) reads as
  `ribbon` (`RENAMED_MARKERS` and `migrateRecord` in
  `src/lib/desk-records.mjs`). Nothing stored is rewritten for being read,
  and renaming isn't an edit, so `modified` doesn't move; the note is
  written as `ribbon` the next time anything writes it. A record still
  holding `bookmark` stays valid, since every client reads it as `ribbon`.
  A note from a newer schema is carried as it arrived (principle 6).
- **The merge and anchor vectors are unchanged.** Their notes are all
  marked `note`, and how a client reads an old marker name (on arrival, as
  the website does, or when it draws the note) is each client's own, so no
  case was added.
- Until this, the website refused a note marked `ribbon`: an app writing the
  new name would have had those notes skipped on import here.

### 2026-10-27 (FA1-k: Greek search commands; BVJ's two calls)

FA1-k fixed BA44, BA45, BA48, BA50 and BA116 (`STUDY-DESK-AUDIT-1.md`).
BVJ decided the two calls the audit left open:

- **BA45, plain English words holding a command word: a whole gloss wins,
  then the command, then the gloss again** (BVJ chose this over falling
  back to the gloss only when the command fails, which left "present time"
  returning 40 unrelated verses). Two or three plain words with no symbols
  or quotes that are, whole, a word's gloss, one of its senses or the LIT's
  rendering of it ("present time", "in order to", "forever and ever") search
  as that gloss. Anything else is read as a command, and if the command
  can't be read or finds nothing, the gloss search's answer is shown
  instead. A reader who means the command writes it with a dot or a comma
  (`*.pres, time`). This settles the case the 2026-10-14 entry left open
  for command words; two plain words with only a space between them are
  still a construction when they aren't a gloss.
- **BA49, `*.sg` loading nearly the whole parse index: accepted** (BVJ
  chose this over requiring a part of speech or case with number, gender or
  person). It loads 54 of the 57 files, about 600 KB compressed, once a
  visit; a note in `groupsForFilters` says so.

Also: **a search joins at most four words** (BA44's cap, an error sentence,
and a line in the commands window), which is what lets the matcher stay
fast; and **a filter with no word before it is any word** (".gen" is
"*.gen", BA48).

### 2026-10-27 (FA1-i: sheet templates and passages; BVJ's two calls)

FA1-i fixed BA69, BA70, BA75, BA76, BA77 and BA127
(`STUDY-DESK-AUDIT-1.md`). BVJ decided the two calls the audit left open:

- **BA69, where a passage lands in a template: by the reading heading,
  for as long as the sheet has no passage** (BVJ chose this over setting
  the reading part as "last worked in" only when the sheet is made, which
  a reopened sheet would lose). A passage added before any part is worked
  in goes after the part headed "Reading," "Read" or "The text." Once there
  is a passage, the next goes after the last one, so passages added one
  after another stay in order (Claude's addition, since otherwise the second
  landed after "Closing"). A part the reader has clicked or typed in still
  wins. A sheet doesn't record which part is the reading, so a renamed
  heading isn't found and the passage goes at the end.
- **BA70, the instructions that printed: ghost text** (BVJ asked for it
  over removing the sentence when the first passage is added, if it could
  be done). The templates no longer hold "Add the passage with + Passage,
  or from the LIT pane's verse numbers." The editor shows it, dimmed and in
  italics, inside the reading part's box until the sheet has a passage.
  The sheet never holds it, so it can't print or go up on a room's screen.
  Sheets made before this change still hold the old sentence, to delete
  by hand.

### 2026-10-27 (FA1-h: marks on the page; two calls for BVJ to judge)

FA1-h (#380) fixed BA16, BA17, BA19, BA20 and BA23 (`STUDY-DESK-AUDIT-1.md`). Two
of them needed a call the audit left to the session. Both are
recommendations, for BVJ to confirm or change:

- **BA23, a drag that ends over a desk window: the selection ends where
  the pointer last was over the text.** The audit offered three fixes:
  end it there, offer no panel, or ask before a note on more than a few
  verses. The first was taken, since it keeps the gesture working and asks
  nothing. The page's own selection is moved to match, so what is
  highlighted is what the panel offers. A drag that really goes past the
  last verse (below the text going down, above it going up) still runs to
  the end, as before. It is shared reader code (`chapter-tools.js`, rule in
  `src/lib/selection-end.mjs`), so it serves every reader, though only the
  desk's windows and /desk's panes set it off today.
- **BA19, going to a note while the notes are hidden: focus goes to where
  its words are.** The 2026-10-07 decision (the margin switch, item 7)
  says focus lands on the note, but with the notes hidden the margin holds
  none. Focus goes to the verse number its marked words start in, or for a
  note on a footnote to that footnote's first link, so a keyboard reader
  arrives where the marking is.

### 2026-10-26 (FA1-u, areas 4 to 6: 25 findings; FA1-u done)

- **FA1-u's second session** audited /desk's use of the shared modules
  (area 4), sheets beyond one tab (area 5), and a copy pass and the
  stylesheet (area 6). **25 findings, BA121 to BA145: 7 medium and 18
  low**, by area 6, 7 and 12. They are written up in
  `STUDY-DESK-AUDIT-1.md` under FA1-u and planned in four new phases
  (FA1-aa /desk's panes and the shared modules, FA1-ab Sheets in two tabs
  and large sheets, FA1-ac The copy pass, FA1-ad The stylesheet), with
  BA127 in FA1-i. That ends FA1-u: 58 findings over its two sessions.
- **Two are data loss, in sheets** (BA128, BA129): a failed save leaves
  every later edit unsaved, and a tab that hasn't heard another tab's save
  writes its older copy over the whole sheet. **BVJ moved FA1-ab up to
  follow FA1-u** (2026-10-26), by the plan's own rule, data loss first, so
  it is the next phase.
- **BVJ took Claude's recommendation on all four calls** (2026-10-26):
  - **BA125**: a verse menu or selection panel opened with the mouse in a
    /desk pane is pinned to the screen, as a dragged one is, rather than
    closed when the pane scrolls.
  - **BA138**: “Notebook” is capitalized where it names the panel (“Close
    the Notebook”); “my notebook” stays lowercase where it means what the
    reader has kept (“Save a copy of my notebook”).
  - **BA139**: “My Notes” names the tab and the pane only; the margin is
    “Notes in the margin,” in its switch, its region's name and its
    command.
  - **BA144**: text fields' borders rise to about 3:1 site-wide, not only
    on the desk, as its own commit in FA1-ad.

### 2026-10-26 (FA1-u, areas 1 to 3: 33 findings; a stricter linker for notes)

- **FA1-u's first session** audited What's new for you and your own chains
  (area 1), places and ribbons (area 2), and the Greek tab's reading view
  and the commands window (area 3). **33 findings, BA88 to BA120: 7 medium
  and 26 low**, by area 11, 11 and 11. They are written up in
  `STUDY-DESK-AUDIT-1.md` under FA1-u and planned in four new phases
  (FA1-w What's new for you, FA1-x A note's references, FA1-y Ribbons and
  Continue reading, FA1-z The Greek tab), with BA116 in FA1-k, BA114 and
  BA115 in FA1-r, and BA91, BA109 and BA118 in FA1-t. Areas 4 to 6 are
  next.
- **A note's references get a stricter linker** (BVJ, 2026-10-26; BA89).
  In a reader's note, a bare number after a comma or “and” no longer
  continues a list of verses, so “Romans 8:28, 3 reasons” stays plain and
  doesn't chain a note to Romans 8:3. A continuation links only when it is
  itself a reference with a colon (“8:28, 9:1”), so “8:28, 30” in a note
  links 8:28 alone. Footnotes, intros and articles keep today's rule.
  Recommended with it, not a separate decision: a table of verse counts so
  a verse past a chapter's end never links.
- **The Greek tab searches a one-letter Greek word** (BVJ, 2026-10-26;
  BA110): its two-character floor is lifted for Greek and Strong's
  numbers, as the tray and /search already do, so ὦ (“O”) and ἤ are
  searchable by their forms. The floor never kept results small (καί
  passes it). A bare search for the article is no use, since ὁ is in
  6,966 of 7,942 verses; recommended, not decided: answer it with a line
  pointing to a search beside a word (“ὁ, θεός”) instead of the list.
- **FA1-y meets E9.** The ribbon findings describe today's code, which E9
  (2026-10-22) will rebuild as Bookmarks; each says what E9 would make
  moot, and if E9 is built first, FA1-y folds into it.

### 2026-10-26 (FA1-e: "My default" is a layout, not a passage)

- **"My default" saves an arrangement, not a place** (BVJ, 2026-10-26;
  BA53, option 1 of three). Opening the desk with My default gives its
  panes, kinds, sizes, "Stay here" pins and each Sheet pane's sheet, at the
  place the reader was last on /desk, or Continue reading's when the desk
  has none. Until then it reopened at the passage where the default was
  made, ignoring both, which D9's answer 2 (the default as a *layout*)
  didn't mean. A pinned pane in the default keeps its Stay here but starts
  at the reader's place. Weighed and not chosen: keeping the default as a
  saved desk, passage and all (a bookmark by another name, and a reset of
  the reader's place on every visit with nothing on the page saying why),
  and a "Remember the passage too" box beside "Make this my default" (one
  more control in the Layout menu). The default still stores its places, so
  a later choice can use them; the page ignores them on the way in.

### 2026-10-23 (BDR's answers: E9 accepted, the marker renamed `ribbon`, two confirmations)

- **E9, bookmarks and ribbons one feature: accepted by BDR** (2026-10-23).
  The apps build one kind, Bookmarks, with a name and an optional "move as
  I read"; no separate ribbon kind.
- **E10: the `bookmark` note marker is renamed `ribbon`** (BDR, 2026-10-23;
  BVJ's first suggestion). The format's marker list says so
  (`STUDY-DESK-FORMAT.md`, kind 2): every client reads `bookmark` as
  `ribbon` and writes `ribbon`; the picture and color stay.
- **Confirmed by BDR the same day:** a note on a footnote named as a pin is
  (kind 2, the 2026-10-20 proposal), and the collapse of two trash records
  of one deletion with its three merge details (2026-10-12). Both come off
  the format's "Still open" list.
- Recorded by BDR's Claude on the proposal ("One Notebook, Three Homes",
  its 2026-10-23 entries) and brought here as a docs pull request, under
  the scope BVJ widened on 2026-10-09.

### 2026-10-22 (Bookmarks and ribbons become one)

- **Bookmarks and ribbons are one feature, Bookmarks** (BVJ, 2026-10-22):
  "the difference between Bookmarks and Ribbons is confusing and
  redundant." The red bookmark glyph is the cue, the name is Bookmarks, and
  the functionality is the ribbons' (named, can follow the reader). Logged
  as E9 in phase 5, which takes up E4; **the details are in E9**.
- **The Places section goes, and nothing is listed by default** (BVJ): the
  list holds "Continue reading", with no bookmark icon, then only the
  bookmarks the reader adds. Read View's per-book places aren't carried
  over (E8's open question, answered).
- **Claude's recommendation, confirmed by BVJ on 2026-11-02: a bookmark stays put unless the
  reader turns on "Move as I read."** See E9.
- **BDR's Claude is to be told** (BVJ): the consolidation changes the
  record kinds the apps sync. It is recorded where BDR's Claude reads: E9's
  "For BDR's Claude" paragraph, a 2026-10-22 bullet in "The website's
  answers to the proposal" in "One notebook, three homes," and the open notes under
  kinds 4 and 5 in `STUDY-DESK-FORMAT.md`. Nothing is built yet, so no
  record changes until the website says so here.
- **A strong recommendation, not a change** (BVJ): rename the `bookmark`
  note marker to `ribbon`, or retire it, so it no longer clashes with the
  feature. Left as it is for now (E10); the picture stays the same.
  **Decided by BDR, 2026-10-23: renamed `ribbon`** (see the 2026-10-23 entry).

### 2026-10-21 (/desk's own header; a search pane, 3m)

- **/desk gets a header of its own, at every width** (BVJ, 2026-10-21), so
  the panes cover more of the window: the emblem and "LIT Bible" as the
  home link, as on a phone; "Study Desk" centered as the page's title; then
  Layout, the Display tray and the menu button, never the full nav. No
  search box. The SBLGNT notice goes below the panes, so the page scrolls:
  the panes grow as the header scrolls away until they fill the window,
  then move up to show the notice. The LIT's display switches stay in the
  Display tray, which /desk now shows with Study View's "Show" group
  (Claude's recommendation; the tray already reached the LIT pane's text,
  and per-pane switches wait until two differently set LIT panes are
  wanted). The page scrolls from the header, the gutters, the keyboard and
  the scrollbar, since every pane keeps its own scrolling
  (`overscroll-behavior: contain`); a control to scroll the header away was
  considered and dropped. **Built on the preview 2026-10-21.**
- **A search pane is phase 3m** ("Order of work", 3), to build later.
  Claude recommended phase 3 over 5: phase 5 is the log of fixes to what
  exists, and a new pane kind is /desk's own work, beside the other panes.
- **"My highlights" is in the Display tray on Study View too** (BVJ,
  2026-10-21), one setting with the Notebook panel's box. Study View's tray
  already had it; /desk's tray gets it as well (Study View's setting, the
  only desk switch there, since /desk draws no margin notes or bookmarks).

### 2026-10-21 (Read View retires at launch; D4 to version 2)

- **Read View is removed when the desk launches** (BVJ, 2026-10-21), and
  on a computer Study View's "Read View" button becomes the way into
  /desk. Logged as E8 (`STUDY-DESK-FIXES.md`), with what to build before
  launch and what changes at it. Claude first recommended keeping Read
  View as the page for phones, readers without JS and old links; BVJ's
  answers: phone readers use the apps, old links redirect to Study View,
  and there is no need for a trial period after launch. Two questions stay
  open in E8: the whole-book browser tools, and the button's label.
- **D4, pop the notebook out (phase 3l), is deferred to version 2** (BVJ,
  2026-10-21), so phase 3 is done.

### 2026-10-20 (Full Audit 1)

- **An audit of everything built** (commit `82af6a6`): 87 findings, BA1 to
  BA87. Four are high: a sheet in a newer format runs its own script when
  viewed (BA66); an older Markdown copy undoes note edits made since (BA1)
  and brings back notes deleted since (BA2); and closing a pane on /desk
  loses the reader's place (BA51). The audit page is
  https://claude.ai/artifact/VtA4S94L9MCjV7GqMrFMgL (private to BVJ).
- **BA32 declined** (BVJ): the tour offer opening over the scripture's line
  ends is fine. Won't fix.
- **The plan is its own file** (BVJ): `STUDY-DESK-AUDIT-1.md`, with the 86
  remaining findings in 20 phases, FA1-a to FA1-t, ordered security and
  data loss first, each sized for one session on a Pro account. Findings
  marked "BVJ's call" there have recommendations, and are asked at the
  start of their phase.
- **Subagents in these sessions only on Sonnet or Haiku** (BVJ), never
  Opus: eight Opus agents used up two usage windows during the audit.
- **The next audit is part of the plan** (BVJ): FA1-u reviews the code
  this audit didn't reach, after FA1-f, so what it finds can join the
  phases for those areas; FA1-v checks the desk on real devices (Safari,
  Firefox, a screen reader, two screens, a touchscreen, paper) as the last
  phase. Their findings continue as BA88 onward.

### 2026-10-20 (Phase 2c: notes on a footnote, and questions for discussion)

- **Built** as 2c set out: M11 (a note on a footnote) and the rest of N6
  (a sheet gathering the reader's questions), after 2b and ahead of 3l at
  BVJ's request. No storage key is added, so /privacy is unchanged.
- **Smaller calls made in building it, for BVJ to judge on the preview**
  (recommendations, not decisions):
  - **A note on a footnote is a note, not a new kind.** It names its
    footnote with a pin's fields (the verse holding the letter, the
    footnote's full text, and `n` among identical footnotes in that verse),
    so it is found again by the pin's rule, and an app that doesn't know
    the target still reads it as a note on the verse, losing nothing. It
    quotes the whole footnote, never part of it. The format change is the
    website's proposal, for BDR to confirm (STUDY-DESK-FORMAT.md, kind 2).
  - **Where it is made**: "Add a note" beside Pin, in the four places Pin
    already is: the footnote's popover, Study View's Footnotes list, This
    verse and /desk's Footnotes pane.
  - **Where it shows.** On Study View, in the margin **beside the footnote
    at the foot of the page**, not beside the verse; hovering or opening
    it marks the footnote. Under the footnote wherever the footnote is
    shown: in full in This verse and the Footnotes pane, and the first two,
    shortened, in the popover ("and 2 more in My Notes"). In My Notes and on
    the notebook page, as a note with "On a footnote:" and the footnote's
    opening words. /desk's LIT pane shows no notes beside its text, as
    for other notes (3g).
  - **It is about the footnote, not the verse**, so it isn't counted in the
    verse number's name ("Verse 3, 1 note of mine") or listed under This
    verse's "My notes" for the verse.
  - **The change notice is the pin's**: "The footnote your note is on has
    been rewritten," with **Keep on the new wording**, or "not in the text
    any more" when no footnote in its verse is close enough. A change to
    the verse's own wording raises nothing.
  - **Print with my notes** prints it beside its footnote in the endnotes.
  - **Markdown** names it "Note on a footnote" and quotes the footnote. A
    new one can't be made from a Markdown file, as a pin can't: a heading
    names the verse, not which of its footnotes. The full backup carries it
    whole.
  - **"+ For discussion"** sits after "+ Question" in the Sheet pane. It
    adds a "For discussion" heading and one question for each note marked
    with the question marker whose verses fall in one of the sheet's
    passages (a note on a footnote counts by its verse), in the sheet's
    passage order, then verse order. Each question reads "**Romans 8:3**"
    and then the note's words, with three lines to write on and no answer.
    They go after the part last worked in, as a new part does (3k), and one
    Ctrl+Z takes them all back.
  - **It is a one-time gather**, not a live section: the parts are
    ordinary ones, and nothing ties them to the notes, so editing either
    never changes the other. Pressing it again adds only questions that
    aren't on the sheet yet, under the heading already there; a question
    reworded on the sheet no longer matches its note, so it comes back.
  - **When nothing is found** it says so, and how: "None of your notes
    marked as questions are on this sheet’s passages. Mark a note as a
    question with the question marker."
- **Fixed along the way**: the Sheet pane's "From my notebook" list showed
  no words for a note (it read the wrong field), and now names a question
  as a question.
- **Known limits**: checked in Chrome on Romans 8 (making one, the margin,
  the popover and This verse, My Notes, the notice, the gather and its
  undo). Not yet checked on paper, or in /desk's Footnotes pane in a
  browser.

### 2026-10-20 (Phase 2b: text checked before printing, and room to write)

- **Built** as 2b set out: S2 (a sheet's passages checked against today's
  text, and the day the text is from) and N9 (print with room to write),
  after phase 3k, since S2 needed sheets. Neither stores anything new, so
  /privacy is unchanged.
- **Smaller calls made in building it, for BVJ to judge on the preview**
  (recommendations, not decisions):
  - **Where a change shows.** In the Sheet pane, under the passage's words:
    "The wording of these verses has changed since you added this passage",
    the diff, the release note's date and link when one names the verses,
    "The sheet prints today’s wording. Check your blanks, questions, and
    notes against it," and **Keep the new wording**. On the sheet's page,
    above the paper: one line naming the passages ("The wording of Romans
    8:1–2 has changed since you added it."), each diff, and a link to the
    sheet on the Study Desk. **Print stays one press**; the notice is the
    check, not a dialog in the way. The page never writes, so Keep is on
    /desk only.
  - **Keep is one undoable change**, like any edit to the sheet. It takes a
    fresh copy of the verses (and, for a passage that starts or ends inside
    a verse, its words taken again from where they stand now).
  - **A passage that starts or ends inside a verse** is judged on its own
    words, not the whole verse's, the way a quoted note is: a change
    elsewhere in the verse doesn't print, so it raises nothing.
  - **Typography alone raises nothing**, as for notes (quotes, dashes,
    spacing).
  - **A passage with no comparison copy** (one gathered from a search, M5,
    whose chapters aren't fetched there) takes one quietly the first time
    the Sheet pane reads it, with no undo step, so a change from then on is
    caught. "Open it on the Study Desk" is the usual next step, so in
    practice that is the day it was made. Taking copies on /search instead
    would mean fetching every chapter's page there.
  - **"Text as of"** is the date in the content version the passages were
    read from (the newest, if the chapters' pages differ), at the foot of
    both copies, after the chapters' addresses, and so in Copy for Word too.
    A dev build has no date and prints none. Present mode doesn't show it.
  - **A shared sheet is never flagged**: sharing leaves the comparison
    copies out (3k), so the reader who opens one has nothing to compare.
  - **N9's margin** is the right 35% of the page, ruled every 20pt (more
    when the Display tray's text size is larger), with the text in the left
    62%; footnotes and the notices print full width after the text, as in
    plain printing. Offered wherever "Print with my notes" is (Study View
    chapters and Read View), and also where the browser keeps no notebook,
    since it reads none.
  - **Known limits**: checked in Chrome only (N9 by printing PDFs).

### 2026-10-20 (Phase 3k: getting started and sharing)

- **Built** as 3k set out: templates including the contemplative one (M9)
  beside the blank canvas, a sheet from a search or a topic (M5), and
  sharing by `#` link and by file (S8). Sharing stores nothing (the link or
  the file is the sheet), so /privacy is unchanged.
- **The analytics check** (S8): tested against Cloudflare's real beacon
  script added to a built copy of the page, as Cloudflare adds it. The
  beacon's report named the page without the `#` part. The browser's own
  record of the page load still holds the full address, and the beacon
  didn't send it; that is worth checking again if the beacon changes.
- **Smaller calls made in building it, for BVJ to judge on the preview**
  (recommendations, not decisions):
  - **Templates** (M9): New sheet lists **Bible study** (an opening, the
    reading, three questions, the key terms box, a closing), **Sermon
    preparation** (the text, first reading, the key terms, context, the good
    news here, an outline, a word for the congregation), **Class session**
    (goals, the reading, background marked Leader only, two questions with
    answers, the key terms, next time), **Lectio divina** (read, reflect,
    pray and rest, each with its short instruction and space to write) and
    the **Blank canvas**. The wording of each is a first draft, and every
    one is the reader's to change. A template's sheet keeps its template's
    name in `template`, as the format says, and nothing reads it.
  - **New parts go after the part last worked in**, not at the end, for
    every way of adding one (the "+" buttons, "+ Passage", and "Add to
    sheet" from the LIT pane); with none, at the end, as before.
  - **A sheet from a search** (M5): on /search only (not the header's
    tray), "Make a sheet of these verses" above the verse results, with a
    box to tick on each verse; with none ticked, every result goes, not just
    the page showing. A topic's chapters have their own button and no ticks.
    The passages are in **Bible order**, not the search's order, with
    neighboring verses joined into one passage. They go into a **new sheet**
    titled with the search ("Search: “liberation”", or the topic's name) or
    into one of the reader's sheets, and the message offers Undo and "Open it
    on the Study Desk".
  - **The link** is `/sheets/#share1.<data>`, holding the sheet itself, not
    a copy on any server (format in STUDY-DESK-FORMAT.md, "Sharing a
    sheet"). A sheet of a few passages and questions makes a link of about
    400 characters, and a link of up to 1,000 gets a code to scan beside it.
  - **Share… asks what to share**: "Everything, for another leader" or "The
    participant copy, without answers or Leader only parts". A participant
    share leaves the Leader only parts and the answers out of the link
    itself, not only out of the view. Blanks stay, since the participant
    copy prints them (their answer is the LIT's own wording either way).
  - **The file** is Markdown a person can read (the title, each part, the
    passages named but not quoted) with the sheet's data on its last line,
    named `<title>.lit-sheet.md`. It is opened with "Open a shared file" on
    /sheets/, not with the notebook page's "Open a copy".
  - **Share… is on the sheet's page**, and the Sheet pane's "Print or
    copy…" is renamed **"Print or share…"** to lead there.
  - **A shared sheet is shown read only**, with "Shared with you" above it
    and **Copy into my desk**, which saves it as a new sheet of the reader's
    and turns the page into that sheet. Present waits for the copy, since
    the presenter view's window finds the sheet in the notebook. A
    participant share offers only the participant copy.
  - **Without the desk**: on a phone or tablet the page says to open the
    link on a computer, with **Copy the link** (the address bar no longer
    shows it). On a computer without the preview it offers a link that
    switches the preview on and opens the sheet.
  - **Known limits**: tested in Chrome only. A link longer than about 4,000
    characters gets a line suggesting a file, since some email programs cut
    long links; where that happens, the page says the link is damaged.

### 2026-10-20 (Phase 3j: present mode)

- **Built** as 3j set out: present mode with the reveal (S6), a code on its
  first screen (M3), and the presenter view on two screens (M2). Nothing is
  stored, so /privacy is unchanged; the browser's own permission to place
  windows on screens is asked for only when the leader opens the presenter
  view with a second screen attached.
- **Smaller calls made in building it, for BVJ to judge on the preview**
  (recommendations, not decisions):
  - **Where it starts**: "Present" in the toolbar of a sheet's page, which
    goes full screen at once, and "Present…" in the Sheet pane on /desk,
    beside "Print or copy…", which opens the presentation in a new tab
    (`/sheets/?id=<id>&view=present`). A browser allows full screen only
    from a click in that tab, so there the leader chooses Full screen (or
    double-clicks the screen).
  - **The screens**: a first screen, then one screen per part the room sees,
    in the sheet's order: each passage, text, question (without its lines or
    answer), and the key terms box. Spaces to write and page breaks are
    paper's, so they have none. **A part marked Leader only never reaches
    the room**: it goes to the presenter view, with the screen before it.
  - **The look**: a near-black ground with cream words in either theme, the
    passage in the site's sans-serif (a reader's Atkinson or OpenDyslexic
    choice still wins), the reference in green above it, and verse numbers
    kept small. Each screen is set at the largest type that fits, about 3.4%
    to 6.8% of the screen's height; a passage too long even at the smallest
    scrolls, with the Up and Down keys.
  - **The reveal uses the sheet's blanks**, with no separate setting: the
    leader marks what to reveal the way they mark a blank for paper (one
    click on a key term). A blank whose hint is the traditional word shows
    that word, dashed beneath, until R reveals the LIT's rendering in its
    place; any other blank is a line with the leader's hint. R reveals the
    next in reading order and Shift+R covers it again; going back to a
    screen finds it as it was left. A sheet with no blanks presents its text
    whole.
  - **Nothing moves when a word is revealed**: the word and what covered it
    share one space. The cost is that the space is as wide as the longer of
    the two, which leaves a gap around a short answer ("a just person" with
    room around "just") and could hint at a long one's length.
  - **Footnotes come up with F**, on passage screens: the ones the leader
    prints, and any held back only because it gives a blank away, once that
    blank is revealed (S6's "then the LIT's rendering and its footnote").
    They lie in a box over the lower part of the screen at a size of their
    own, so the verses don't shrink, and go down again with F. Footnote
    letters show in the verses only while the footnotes are up.
  - **The key terms screen** keeps a rendering blank until its blank has
    been revealed on any screen, and says so: "One term is left blank until
    it is revealed." (Paper's line sends the room to the leader copy.)
  - **The room's code** (M3): the first screen shows the sheet's name and
    subtitle, "Scan to follow along," and S5's code for **one** chapter, the
    first the sheet reads (BVJ, 2026-11-11, E90: a phone scans the first
    code it sees, so several side by side don't work), large enough to scan
    across a room and captioned with the chapter's name, with every
    chapter's address beneath ("Every chapter:" when there are several).
    The title slide of a saved deck and the slides' PDF do the same. A
    printed copy keeps a code beside each chapter's passage. It isn't
    repeated on later screens.
  - **The controls on the room's screen** are a strip along the bottom that
    shows when the pointer moves or a control has focus, and hides with the
    pointer after two and a half seconds: Previous, Next, Reveal (with "1 of
    2"), Footnotes, the screen's number, Presenter view, Full screen, and
    Close. Escape leaves present mode (in full screen the first Escape is
    the browser's, leaving full screen).
  - **The keys**, in either window: →, Page Down or Space for the next
    screen; ←, Page Up or Shift+Space for the one before (what a
    presentation clicker sends); Home and End; R, Shift+R, and F. They
    aren't tied to the Display tray's Keyboard switch, since they work only
    inside present mode.
  - **The presenter view** (M2) is the sheet's page in its own window
    (`&view=presenter`), in the reader's own theme: what the room sees now,
    what comes next with its name, "For the leader" (the blanks with their
    answers and what covers them, whether the footnotes are up and how many
    wait on the reveal, a question's answer, and the parts marked Leader
    only), a clock with Restart, and the keys. It holds the sheet's own
    leader parts only, not the reader's notebook notes.
  - **Two screens**: where the browser can place windows (Chrome and Edge)
    and a second screen is attached, "Presenter view" asks the browser's
    permission once, sends the presentation full screen to the other screen,
    and opens the presenter view filling this one. Elsewhere, or when the
    permission is refused, the presenter view opens as a window and the
    leader drags the presentation to the projector. Either window moves
    both, and a presenter view opened after the presentation picks up its
    place.
  - **Known limits**: tested in Chrome at one window size, with the two
    windows as two tabs. Moving the presentation to a second screen, and
    real full screen, need a second display and a person's click, so they
    are still to try; so are Firefox and Safari.

### 2026-10-20 (Phase 3i: paper and copies)

- **Built** as 3i set out: the sheet's own address with leader and
  participant copies (S4), US Letter or A4 with the Greek and Hebrew faces
  already registered by range (C27), a printed code per chapter (S5), Copy
  for Word (S9), and printing a chapter or book with the reader's notes
  (M6). Present (3j) and "Copy into my desk" for a shared sheet (3k) are
  still to come, so the page has neither yet.
- **The app link files, checked** (S5): the iOS file claims `/<book>-*` for
  all 27 books, so a code's address (`litbible.net/romans-8/#v1-4`) opens
  the iOS app where it is installed; Android's `assetlinks.json` delegates
  every address (`handle_all_urls`), and which paths the Android app itself
  accepts is in its own manifest, for BDR to confirm.
- **Smaller calls made in building it, for BVJ to judge on the preview**
  (recommendations, not decisions):
  - **The address**: `/sheets/?id=<id>` for one sheet, `/sheets/` for the
    list. The id is random and means nothing outside the reader's own
    notebook. Shared sheets (3k) will use the part after the `#`, so the two
    never clash. The Sheet pane opens it with "Print or copy…" in a new tab.
  - **The copies are called "Leader copy" and "Participant copy"**, as the
    mock's header had it, and the copy's name ends the subtitle line
    ("Thursday group · October 2, 2026 · Participant copy").
  - **A blank on the participant copy is a line of one width**, whatever
    the answer's length (a longer line for a longer word would give it
    away), with its hint in small italics beneath. The leader copy shows
    the answer in bold on the line, with the same hint. A verse number or
    footnote letter inside blanked words is kept, after the line. A paragraph holding a blank with a hint opens to double spacing, so the hint has room, which makes it read looser than the passages around it.
  - **The key terms box on the participant copy** prints a rendering as a
    blank when it shares a word stem with a blank on that copy (the
    footnote picker's rule), and says beneath: "One term is left blank here.
    Its answer is on the leader copy."
  - **Footnotes print after their passage**, with the chapter's own letters
    kept in the words, so each stays with the verse it explains.
  - **A code per chapter, beside the first passage from it**, opening that
    passage's verses ("Scan to read Romans 8"). On both copies, on by
    default, with a "Codes to scan" box that isn't remembered. The foot
    lists every chapter's address in words.
  - **Parts marked Leader only carry a small "Leader only" tag** on the
    leader copy. Questions aren't numbered; an answer prints in a box under
    its question on the leader copy only.
  - **The paper is guessed from the reader's languages** (Letter in the
    United States, Canada, Mexico, the Philippines and the Latin American
    countries that use it; A4 elsewhere) and remembered once chosen. The
    page draws the copy as a white sheet at that paper's width, in either
    theme.
  - **The reader's own named styles print**: their fonts, colors and
    backgrounds, which the site's print stylesheet otherwise turns to black
    serif. The passages print as Study View's do.
  - **Copy for Word copies the copy on screen**: headings, italics, the
    reader's colors, blanks as an underlined space with the hint after it
    in brackets (a word processor can't stack it beneath), footnotes after
    each passage, and the notice with the addresses. The codes are left out.
  - **A sheet's own page counts as scripture for the announcement slot**,
    as /desk does, so the app announcement never opens over a sheet.
  - **Printing with my notes (M6) is a button**, "Print with my notes," in
    the Notebook panel's My Notes foot, with a command of the same name, on
    Study View chapters and in Read View (the whole book). Ordinary printing
    (Ctrl+P) is unchanged: text and footnotes only.
  - **It prints what was asked for, whatever the screen shows**: notes and
    highlights print even when "My notes" is off or hidden (M1), and in Read
    View even though its own highlights are off by default. Bookmarks are
    left out.
  - **On paper, a note sits beside the paragraph or poetry block holding its
    first word**, in a column to the right of the text, headed by its
    reference and the first eight words it hangs on, in the reader's note
    font. A note whose words changed prints beside its verse, saying "The
    wording has changed since I wrote this." A note with no verse on the
    page (a draft in Read View, say) goes in a closing list, "Notes that are
    not on these pages." Highlights print as their tints.
  - **Known limits**: a block with notes much taller than itself leaves a
    gap below it; only Chrome was tested, so whether Firefox and Safari
    print the highlight tints, and whether Safari allows printing after the
    notes are gathered, is still to check.

### 2026-10-19 (Phase 3h: what a sheet knows about the LIT)

- **Built** as 3h set out, with nothing added to the format: blanks (S10),
  the footnote picker with its spoiler flags (C15), the key terms box (S3)
  and the license card with the commercial check (S7), all worked out live
  from each chapter's Study View page. The mock's own case behaves as mocked:
  Romans 5:6–10 with "deviating" blanked flags note c ("Or ‘people
  characterized by deviation’…") as giving the blank away.
- **Smaller calls made in building it, for BVJ to judge on the preview**
  (recommendations, not decisions):
  - **Making a blank**: select words in the passage on the sheet and choose
    "Blank the selected words" (a part-word selection grows to the whole
    word), or press a key term's button under the passage, which blanks every
    use of that term in the passage with "traditionally sin" beneath; pressed
    again, it fills them in. A blank over a key term starts with the
    traditional hint, any other with none. Two blanks can't overlap.
  - **Each blank is listed under its passage**, in reading order, with its
    verse, a hint menu (No hint, "traditionally sin" where a term is marked,
    My own hint…) and ×. Blanked words are tinted and underlined in the
    sheet's copy of the passage, the leader's view, so the answer stays
    visible while editing.
  - **A footnote gives a blank away** when it shares a word with the blank,
    compared by stem (so "deviation" gives away "deviating"), ignoring words
    under four letters and common ones. It errs toward flagging, since a flag
    only asks the leader to decide, and it checks every blank on the sheet,
    not only its own passage's.
  - **Which footnotes belong to a passage**: those whose letter falls inside
    the passage's words, so a passage starting mid-verse leaves out a note
    on the words before it. The picker is a collapsed line under each
    passage, "Footnotes: 3 of 4 print · 1 would give a blank away", with
    each note's letter, verse and full text.
  - **The key terms box lists every passage's terms**, in the order the sheet
    first uses them, each as "deviating, traditionally sin, *hamartia*" with
    a Glossary link; unticking leaves a term out (`omit`). The glossary's own
    disambiguator is dropped ("Good [2]" prints as "good"). A blanked term
    stays listed; how the participant's copy shows it is 3i's.
  - **The license card sits at the foot of every sheet**, not beside it (a
    pane has no room for side cards): the credit line, "Read the license
    terms", and the commercial box. Its links open in a new tab, so the desk
    stays put.
  - **The commercial check counts the copy everyone gets**: the LIT's words
    (passages less their blanks, the footnotes that print, the key terms box)
    against the reader's own (title, subtitle, text and questions), leaving
    out Leader only parts and answers, with a thin bar marking 50%. It also
    says when the passages quote a whole book, when footnotes are set not to
    print, and when the sheet has blanks, quoting the terms' own wording for
    each ("quoted as written, with footnotes kept with the verses they
    reference"). It warns; it never stops the leader.
  - **A passage on a sheet now keeps its first verse number** when it starts
    on a verse; 3f's copy of the text dropped it.

### 2026-10-19 (Phase 3g: the reader's marks on /desk)

- **Built**: the parts of 3g that don't depend on where a note sits. The
  LIT pane's "My Notebook" row now offers Highlight, as Study View's does;
  the reader's highlights are drawn on the pane (in every LIT pane showing
  the chapter, so two panes on John 3 both show them) and each verse number's
  name says what it carries ("Verse 16, highlighted yellow, 1 note of
  mine"). Pin and Unpin are on the LIT pane's footnote popover, in This
  verse, and under each note in the Footnotes pane, where a pinned note that
  was rewritten gets the same flag as in Study View's Footnotes list.
- **Mocked for BVJ**: where a note sits beside a pane's text, as "LIT Pane
  Notes" (https://claude.ai/artifact/R4RKSvzQi2vaHPMKPjvGEs, private), John
  3 with made-up notes, a bookmark, two highlights and a changed-wording
  flag, and a slider for the pane's width:
  - **A. A margin inside the pane**: Study View's margin and its rules,
    applied to the pane's width (notes in full, then circles, then none);
  - **B. Circles in a slim gutter**: the text keeps nearly the whole width,
    and each note opens in a popover;
  - **C. The notes pane is the margin**: no notes in the LIT pane; a My
    Notes pane beside it lines its cards up with their words as the text
    scrolls.
  The website recommended A. **BVJ chose none of the three as mocked**: "Desk
  doesn't need to replicate the margin notes. C is the closest, but there's
  no reason to have them spaced to be perfectly beside the text. It should
  just be how the My Notes pane already worked, just making sure that it
  follows in the sense that my notes that are on the section I'm looking at
  in the text are visible, but it doesn't have to align perfectly with the
  verse."
- **Built from that**: My Notes is now a pane that follows the LIT pane (with
  Stay here, like the other following panes). Its list is unchanged; as the
  reader moves through the text it scrolls, only when needed, so the first
  record on the passage being read (or the chapter's last, when none come
  after) is in view. A record's reference or words move the LIT pane being
  read to it, rather than leaving /desk for Study View.
- **Smaller calls made in building it, for BVJ to judge on the preview**
  (recommendations, not decisions):
  - **Highlights on /desk follow Study View's "My highlights" setting**,
    since the pane is Study View's text; Read View keeps its own.
  - **A highlight made in one LIT pane is drawn in every pane showing that
    chapter**, and a selection is read from the pane it was made in.
  - **"Show in notebook" stays off the LIT pane's menus**: This verse is the
    pane that shows a verse.
  - **Nothing of the reader's sits beside the LIT pane's text**, bookmarks'
    red marks and a changed highlight's flag included, since BVJ's answer
    puts notes in My Notes and those marks are margin marks on Study View.
    A bookmark is in My Notes' list; a changed highlight carries its flag
    there, and the verse number's name counts it ("1 changed since I marked
    it").
  - **My Notes follows by the verse at the LIT pane's reading line**, the
    passage the other following panes use, and leaves the list alone while
    the reader is in a chapter with nothing kept.

### 2026-10-19 (Phase 3f: the verse menu in the LIT pane, and the sheet editor)

- **Built** as 3f set out: Study View's verse menu and selection panel in
  the LIT pane, then the sheet editor as the Sheet pane, with passages from
  the live text (format rule 1), the reader's own text between, dragging
  into order, and saving as the reader goes.
- **Smaller calls made in building it, for BVJ to judge on the preview**
  (recommendations, not decisions):
  - **The LIT pane's verse numbers look and work as Study View's do**, and
    each menu names its own chapter ("Matthew 1:1–3"); a verse number in
    another chapter starts a new menu rather than extending the range. Copy
    link and the copies' links go to the verse in Study View, as Read View's
    do, and "Copy with footnotes" reads the notes from the chapter's page.
  - **The "My Notebook" row in the pane offers Add a note, Bookmark and
    Ribbon here…, but not Highlight or Show in notebook**: a highlight made
    there couldn't be seen until 3g draws the marks, and This verse is the
    pane that shows a verse. A note or bookmark made there shows in My
    Notes and This verse.
  - **"Add to sheet" is its own row, "Sheet", in the LIT pane's menus**,
    shown only while a Sheet pane has a sheet open, and naming that sheet
    ("Add to “Freedom and the Life-breath”"). With two Sheet panes open it
    adds to the one last worked in. A selection that covers whole verses is
    added as those verses, with no quote; one that starts or ends inside a
    verse keeps the quote, as the format says.
  - **A Sheet pane opens on a list, "My sheets"**, with New sheet, each
    sheet's subtitle, its number of passages and when it last changed, and
    Delete (undoable). The pane remembers which sheet it shows. A new sheet
    is the blank template, one empty text block, and its title field takes
    the cursor; templates are 3k's.
  - **Each part of a sheet is a card** headed with what it is (a passage's
    reference), a grip to drag it, Leader only, Move up, Move down and
    Remove (undoable). New parts go at the end: "+ Passage", "+ Your text",
    "+ Question", "+ Space" and "+ Page break". The key terms box is not
    offered yet (3h), and a sheet holding one shows a line saying so.
  - **"+ Passage" opens a small form**: a reference typed as the search box
    reads one (a whole chapter when no verse is given), and "From my
    notebook", the latest 40 notes, highlights and bookmarks, each added as
    its passage. Adding a passage already on the sheet adds it again and
    says so, rather than refusing.
  - **A passage shows its words from today's text**, set apart by a green
    rule with plain verse numbers and no footnote letters (which footnotes
    print is 3h's), and "Show in the LIT" moves the LIT pane being read
    there. When the words a quote started or ended on have changed, it shows
    the closest match and says so; when the verses are gone, it says that.
  - **The formatting toolbar** has a block menu (Paragraph, Heading,
    Subheading, Quotation), bold, italic, underline, strikethrough,
    superscript, subscript, link, bulleted and numbered lists with indent and
    outdent, alignment, a Style menu for the named fonts, sizes, colors and
    backgrounds (each previewed in its own style), a line, and Clear
    formatting. A style needs words selected. Pasted text is sanitized to the
    sheet's set.
  - **Saving**: every change is saved at once, typing and the title a
    moment after they pause, with "Saving…" and "Saved" at the top. Ctrl+Z
    inside a text is the browser's own; outside, it undoes the sheet's last
    saved change, as for every record. The colors, alignment and line are
    made outside the browser's editing commands, so its Ctrl+Z steps over
    them.

### 2026-10-19 (Phase 3e: the LIT and Footnotes panes on /desk)

- **Built** as 3a settled it: the LIT pane scrolls Matthew 1 to
  Revelation 22 with no setting, each chapter Study View's own text,
  fetched as the reader nears it; a run of drafts in one book is one stub
  (Acts and Revelation today); a chapter loading above doesn't move the
  line being read. Footnote letters open their own chapter's note, key
  terms are underlined as in Study View, and a reference in a note
  previews. The Footnotes pane follows the LIT pane. With a LIT pane open,
  This verse, Greek and Footnotes follow the one last worked in (D9,
  "Phase 3a's answers", 6), and each LIT pane keeps its own place in the
  layout, so two show two passages.
- **Smaller calls made in building it, for BVJ to judge on the preview**
  (recommendations, not decisions):
  - **The LIT pane has the passage picker at its top**, the same as the
    following panes', which also shows where the reader is as they scroll.
    Each chapter's heading links to it in Study View.
  - **Where the reader is** is the last verse number above a line a
    quarter of the way down the pane. A passage the reader asks for is put
    just above that line, and a chapter at the top.
  - **The following panes keep their picker while they follow, and it
    leads back**: changing it, This verse's Previous and Next, a footnote's
    "Verse 16" button, or scrolling the Greek move the leading LIT pane,
    which moves every pane following it. Pinned, the picker moves only its
    pane, as in 3d. D9 says Stay here "gives it its own passage picker",
    which could mean following panes have none; keeping it seemed the
    smaller change, and the Greek already leads back.
  - **The footnote popover is headed "John 3:16, footnote a"**, since
    letters start again every chapter and several chapters share the pane.
    It has no "See in footnotes" link; the Footnotes pane is that list.
  - **The Footnotes pane lists the whole chapter's notes**, each with its
    letter and a "Verse 16" button, and marks the notes on the reader's
    verse and brings them to the top of the pane (or the next notes after
    it, when that verse has none).
  - **A draft stub says the Greek is ready in a Greek pane**, as This
    verse does for a draft.
  - **Not in the LIT pane yet**: the verse menu, the selection panel, and
    the reader's highlights, notes and bookmarks, so its verse numbers are
    plain text rather than buttons. 3f's "add passages from the verse menu
    or a selection" needs the first two there. **No Pin on footnotes on
    /desk yet** either, in This verse or Footnotes. **Placed by BVJ the
    same day**: the verse menu and selection panel open 3f, and the marks
    and pinned footnotes are a new part, 3g, before what a sheet knows
    about the LIT (so 3g to 3k became 3h to 3l).
  - **Chapters stay loaded for the visit** once scrolled to; going to a
    passage outside the loaded run starts the pane again there.

### 2026-10-19 (Phase 3d: the existing panes on /desk)

- **How a following pane picks its passage until 3e** (BVJ chose option
  A): the panes that aren't pinned share one passage, kept in the layout as
  `place` (in `lit-desk-layout`, so no new key; /privacy's paragraph now
  says the key holds it). It is changed from any of them: the picker at
  their top (a typed reference, read as the search box reads one, or the
  previous or next chapter across the books), This verse's Previous and
  Next, or scrolling the Greek. "Stay here" keeps the passage the pane
  shows as its own (`pin.at`), which only it then moves; letting go
  rejoins the shared one. It starts at the reader's Continue reading
  place, or Matthew 1. Option B was every pane on its own until 3e. BVJ
  plans 3e very soon.
- **Built**: This verse, Greek, and What I've kept as panes, mounted from the
  Notebook's own modules; "This chapter" at the foot of This verse.
- **Smaller calls made in building it, for BVJ to judge on the preview**
  (recommendations, not decisions):
  - **"The notebook's lists" is one pane, "What I've kept"**: the notebook
    page's filtered list of everything kept, moved into a module both
    share. Places, labels, What's new, and the rest stay on `/notebook/`.
    It is a new kind at the end of the Show menu's list.
  - **"This chapter" holds the Go deeper rows and a link to the chapter in
    Study View.** Its links are Study View's, so a link to another page of
    the site leaves /desk in the same tab (the layout is kept, so coming
    back restores it). A chapter with no Go deeper shows only the link.
  - **No Pin buttons on This verse's footnotes on /desk yet.** Pinning
    reads the page's own footnote list; the footnotes pane (3e) is the
    natural home.
  - **Only the reader's own scrolling of the Greek moves the passage.**
    Opening at a verse, being moved to one, or a verse near the chapter's
    end that can't reach the top don't, so the panes never chase each
    other and picking John 3:36 stays John 3:36.
  - **A draft chapter's This verse says it is still being translated**,
    and points to the Greek, which works on drafts as in the Notebook.
  - **A word in This verse's Greek opens in a Greek pane on that chapter**;
    with none open, it says so rather than opening one.
  - **A Greek search result in another chapter moves the Greek pane
    there**, selecting the word, instead of leaving /desk for Study View.

### 2026-10-19 (Phase 3c: /desk's frame)

- **Built on the preview** as 3a settled it: the Layout menu with every
  arrangement but four rows, each grayed out with its reason ("Needs a
  wider window") when a pane couldn't have 280 by 160; dragging a pane by
  its header to an edge of another; lines between panes that move by
  pointer or arrow keys (double-click shares the room evenly); several
  panes of a kind; the active LIT pane; Stay here; "My last layout" or "My
  default", "Make this my default" and "Reset to the original layout",
  kept in `localStorage['lit-desk-layout']`. My Notes is the one pane
  that draws.
- **Smaller calls made in building it, for BVJ to judge on the preview**
  (recommendations, not decisions):
  - **Dragging can make a shape the menu doesn't list**, four rows among
    them, as long as every pane keeps its minimum. The menu leaves four
    rows out; refusing it on a drop as well seemed stricter than BVJ meant.
  - **Two by two fills down each column**: the LIT and My Notes on the
    left, This verse and Greek on the right.
  - **A new slot gets the first kind not yet open**, in the order the LIT,
    My Notes, This verse, Greek, Footnotes, and Sheet; each pane's name is a
    menu for showing another kind, which is also the keyboard's way to
    put anything anywhere.
  - **"Leading" shows on the active LIT pane only while two or more are
    open**, since with one there is nothing to tell apart.
  - **Stay here has no passage picker yet.** Following has nothing to
    carry until This verse, Greek, and the LIT pane are real (3d, 3e); the
    pin is kept in the layout already.
  - **The page fills the window and hides the footer**, so each pane
    scrolls on its own (the page scrolls since 2026-10-21, and the footer,
    newsletter and all, came back in E143, 2026-11-17), and **the app
    announcement never opens on it**,
    since its panes hold the text.

### 2026-10-18 (Phase 3 split into parts)

- **Phase 3 is split into 3a to 3k** ("Order of work", 3), to be worked one
  at a time: mockups and open decisions, the sheet format, the /desk shell,
  the existing panes, the LIT and footnotes panes, the sheet editor, what a
  sheet knows about the LIT, paper and copies, present mode, getting
  started and sharing, and D4. **A proposal, not a decision**: the split
  and the order are for BVJ to confirm. It changes no scope; every item in
  phase 3 is still in phase 3.
- **Recommended first part: 3a**, since its four open questions decide 3c
  to 3e.

### 2026-10-16 (Phase 5: fixes and experience)

BVJ asked for a section for bug fixes and user-experience input, including
their own use of the desk, then suggested making it Phase 5. **Done:** it is
phase 5 in "Order of work", with its log in `STUDY-DESK-FIXES.md` (IDs
E1 onward). Phase 4 is sync, so 5 is the next free number. The number is
about the log's place in the plan, not its timing: fixes are made when
found, so nothing waits for phases 3 and 4. Recommended reading, for BVJ to
confirm: if the intent was that fixes should wait until after sync, say so
and this changes.

### 2026-10-14 (phase 2 split into 2a, 2b and 2c)

- **Phase 2 is split three ways** ("Order of work", 2). **2a** is the
  read-only pieces: B3 (what's new for you), N4 (your own chains), M10
  (your notebook where you already look), construction search and
  searching by parsing. **2b** is S2 (text checked before printing).
  **2c** is the rest: N2, H2 with C23, M4 and M11. Construction search
  and searching by parsing were first put in 2c, then moved to 2a the same
  day (BVJ).
- **Phase 3 (sheets) comes right after 2a.** S2 needs a sheet, so 2b
  follows phase 3. Where 2c goes is not decided.
- **Why the split:** 2a reads only what the notebook and site already hold
  and writes no new kind of record, so a piece readers ignore costs little
  to keep or remove. 2c's N2, H2 and M11 add kinds of record to readers'
  notebooks (H2's `markRule` is already in the format), and a kind readers
  hold can't be withdrawn without migrating their data. 2c also has the
  pieces whose worth depends most on how readers use the desk, which a small
  group of trusted readers given `?desk=on` could show ("Still open",
  "When to release the desk to readers").

## Full Audit 1 (10/20/2026)

The first full audit of the built preview, and its plan, are in
**`STUDY-DESK-AUDIT-1.md`**: every finding (BA1 to BA87) with its fix, how
to work a phase on a Pro account, what held up and what wasn't covered.
That file keeps each finding's status; this one keeps the decisions
("Decisions", 2026-10-20, "Full Audit 1"). **BA32 is declined** (BVJ:
the tour offer may open over scripture). FA1-u and FA1-v are the next
audit, finding rather than fixing; what they find continues as BA88 onward.
The phases, in working order:

| Phase | Area | Findings |
|---|---|---|
| FA1-a | Security: the stored script and the sanitizer | BA66, BA67, BA59 |
| FA1-b | Markdown copies | BA1, BA2, BA41, BA9, BA10 |
| FA1-c | Merging and opening a copy | BA3, BA4, BA11, BA12 |
| FA1-d | The store, the note editor, and undo | BA5, BA13, BA6, BA7 |
| FA1-e | /desk keeps the reader's place | BA51, BA52, BA53, BA55 |
| FA1-f | The record format, for BDR | BA8, BA14 |
| FA1-u | The follow-up audit: code this audit didn't reach | done: BA88 to BA145 |
| FA1-ab | Sheets in two tabs, and large sheets | BA128 to BA133 |
| FA1-g | Sharing a sheet | done, #379: BA78, BA80, BA81, BA82, BA87 |
| FA1-h | Marks on the page | done, #380: BA16, BA17, BA19, BA20, BA23 |
| FA1-i | Sheet templates and passages | done, #381: BA69, BA70, BA75, BA76, BA77, BA127 |
| FA1-j | The sheet editor: pasting and saving | done, #382: BA68, BA71, BA72, BA73, BA74 |
| FA1-k | Greek search commands | done, #383: BA44, BA45, BA48, BA49, BA50, BA116 |
| FA1-l | /desk's LIT pane and layout | done, #387: BA54, BA56, BA57, BA58, BA60, BA61 |
| FA1-m | The tour, first use, and printing | done, #388: BA33, BA34, BA35, BA36, BA37 |
| FA1-n | Present mode and the sheet page | done, #390: BA79, BA83, BA84, BA85, BA86 |
| FA1-o | Announcements and focus for marks | done, #391: BA18, BA21, BA22 |
| FA1-p | Panels beside the Notebook | done, #392: BA24, BA27, BA28 |
| FA1-q | The gate and first paint | done, #396: BA25, BA26, BA29, BA30 |
| FA1-r | /desk's smaller fixes | done, #398: BA31, BA62, BA63, BA64, BA65, BA114, BA115 |
| FA1-s | Greek credits and the notebook search | done, #399: BA40, BA46, BA47 |
| FA1-t | Copy and docs | done, #400: BA15, BA38, BA39, BA42, BA43, BA91, BA109, BA118 |
| FA1-w | What's new for you | done, #401: BA88, BA90, BA92, BA96, BA97, BA98 |
| FA1-x | A note's references | done, #402: BA89, BA93, BA94, BA95 |
| FA1-y | Ribbons and Continue reading | done, #405: BA99 to BA108 |
| FA1-z | The Greek tab | done, #406: BA110, BA111, BA112, BA113, BA117, BA119, BA120 |
| FA1-aa | /desk's panes and the shared modules | done, #407: BA121 to BA126 |
| FA1-ac | The copy pass | done, #408: BA134 to BA139 |
| FA1-ad | The stylesheet: focus, forced colors, contrast, and print | done, #409: BA140 to BA145 |
| FA1-v | The follow-up audit: real devices | Windows half done, 2026-10-28: BA146 to BA153; the Mac, VoiceOver, two screens and a touchscreen remain |
| FA1-ae | What FA1-v found on Windows | done, #411: BA146 to BA153 |

FA1-f should land before the record format is frozen for the apps, and
FA1-s before Greek search launches. FA1-v needs BVJ's own computers (or a
session working on one), since a cloud session has only Chromium.

## Fixes and experience

**This section moved to [`STUDY-DESK-FIXES.md`](STUDY-DESK-FIXES.md)** (BVJ,
2026-11-05), whole and with its IDs unchanged: the Phase 5 log of bugs and of
what using the desk is like (**E1** onward), the rules for adding an entry,
and the work-session grouping. It keeps growing as BVJ finds more, so it has a
file of its own. Every "E9", "E28" and the like in this file means an entry
there; grep that file for the ID. Decisions stay recorded where they were made:
an entry that holds one (E8, E9, E24 and others) says so itself, and this file's
own sections cite it by ID.

## Still open

- ~~**Phase 3a's smaller calls**~~: **all four decided** (BVJ, 2026-10-18;
  recommended in the mockups the same day; they shape 3c). **Three are
  agreed as recommended**: a pane needs at
  least 280px across and 160px high, so an arrangement that can't fit the
  window is grayed out in the Layout menu ("Needs a wider window",
  "taller" or "larger"); the original layout is the LIT text beside My
  Notes, 60/40, which "Reset to the original layout" returns to; and the
  layout is kept in this browser (a `localStorage` key, named in
  /privacy), as the Display settings are, rather than synced.
  **The fourth is decided too: B** (BVJ, 2026-10-18, after asking for
  more detail; D9, "Phase 3a's answers", 6). The mockup's recommendation
  was one of each. BVJ wasn't sure: there's reason to want
  more than one LIT text, Greek or sheet pane, but it gets tricky when
  panes respond to each other (This verse following the LIT text, the
  Greek and the LIT tracking each other). The options weighed:
  - **A. One of each.** Simplest; nothing is ever ambiguous about what
    follows what.
  - **B. Several of a kind, and the following panes follow the LIT pane
    you last worked in** (scrolled, clicked or typed in), marked in its
    header, with a "Stay here" pin on each following pane (This verse,
    Greek, Footnotes) that stops it following. Two sheets follow nothing,
    so they need no rule.
  - **C. Link groups**, as Logos and Accordance do: each pane carries a
    link color, panes of one color follow each other, and an unlinked pane
    stays put. The most flexible, and the most to learn.
  **Chosen: B.** It allows comparing two passages or keeping two sheets
  open, with one rule a reader can see, and C could still be added later
  if B proves too blunt (B is C with the group picked for the reader).
- ~~**What "the full rich-text formatting options" include**~~: **decided**
  (BVJ, 2026-10-18; decision log, "Phase 3b"): the proposed set plus text
  alignment and named fonts, sizes and colors. Was (3b and 3f): the
  mockup's sheet offered bold, italic, headings, lists, quotations and
  links. A blank canvas for a wholly original document probably wants
  more (underline, numbered lists, indentation, perhaps tables); the set
  is settled with the format in 3b, since the sanitizer allows exactly
  what is stored.

- ~~**Phase 1d's defaults**~~: **accepted** (BVJ, 2026-10-13). (Built
  2026-10-12 on recommendations; listed per piece under "Order of work", 1d): the
  name "Labels" and applying labels from the notebook page only; the export
  file's motivations, what Markdown can and can't read back, and trash
  only in the full backup; the ribbons' limits (6, 40 characters, a move at
  most every 4 seconds) and the C25 rule's details; the search tray's counts (4 and 10), the nine
  commands and Enter's behaviour; the D6 card's wording and the reminder
  at 7 days; the tour's five steps and its being offered once.
- **N8, the hidden passage, is held** (BVJ, 2026-10-12) until after the
  Zoom. The built branches wait on that, and on two known issues: a
  possible flash on load (a pre-paint addition to Layout.astro) and a hidden
  verse's own menu being unreachable.

- ~~**The floating notebook's details**~~: **all five confirmed** (BVJ,
  2026-10-13), the third with a change to the default: the notebook now
  starts open and minimized ("Decisions", 2026-10-13, BVJ's answers). The
  five as built (decided in outline 2026-10-07; see "Order of work", 1b):
  1. **Collapsed, it is a tab at the window's right edge**: 40px wide, the
     notebook glyph with the word "Notebook" running down it, level with the
     page's heading and pinned near the top while reading. A dot or count of
     this chapter's notes could join it in 1c. Since 2026-10-09 the same
     tab is what minimizing gives in the margin (BVJ; "Order of work", 1c).
  2. **It can't be moved.** Collapsing is the way to get it off the text,
     and dragging would mean remembering a place per window size. The verse
     menu's drag (a grip in its head) could be reused if BVJ wants it.
  3. **It collapses by itself when it starts floating** (a page opening with
     it remembered open, or the window narrowed under it), so it never lands
     on the text unasked. Opened by the reader, it opens expanded.
  4. **Escape collapses it** while it floats, rather than closing it; × closes
     it.
  5. **The text moves only for the tab**, the same expanded or collapsed, so
     toggling never moves what's under it. The cost: expanded, it covers more
     of the line ends than the old card did (that moved the column as far
     left as it could).
- **The margin's remaining details** (see "Decisions", 2026-10-07 (the
  margin switch) and (the margin notes' look)). To settle in 1c:
  - ~~**The notebook's two-line toggle**~~: **"Open all" / "Close all"
    above the list, beside each note's own caret** (BVJ, 2026-10-13),
    replacing the checkbox at the panel's foot. Built.
  - ~~**Where the reader sets the notebook's default**~~: **on the notebook
    page** (BVJ, 2026-10-13). Built.
  - ~~**Playpen Sans's weight**~~: **500** (BVJ, 2026-10-13), as built.
    **Its size: 16px** at the default text size, up from 15 (BVJ,
    2026-10-13: "slightly larger").
  - ~~**Whether a bookmark shows on the page**~~: **yes**, as the red mark
    now on the preview (BVJ, 2026-10-13).
  - ~~**How a screen reader learns a verse has notes**~~: **as built**
    (BVJ, 2026-10-13). The verse number, already a button and the
    keyboard's way into each verse, names the count ("Verse 1, 1 note of
    mine"), and the verse menu reaches the notes through "Show in
    notebook".
  - ~~**The second slice's defaults** (2026-10-08)~~: **confirmed**
    (BVJ, 2026-10-13), with N11's provisional choices, the highlights'
    defaults and undo's (all listed under "Order of work", 1c).
- ~~**The merge rules**~~ (talk-through item 20; rules a to e): **settled
  2026-10-09**, by BDR's answers and BVJ going with BDR on a note's older
  version (discarded). The trash record's kind was built 2026-10-12 as
  `deletedKind`. **The last pieces were confirmed by BDR on 2026-10-23**:
  two trash records of one deletion collapse to the later deletion, with
  the newer content (`STUDY-DESK-FORMAT.md`, kind 10), and the three
  details under "Clocks" (an edit and a deletion at the same instant leave
  it deleted; an exact tie between edits keeps the device's own copy; a
  deletion that wins over an edit keeps the edited words in the trash),
  with the shared cases in `test/fixtures/merge-vectors.json`. Nothing
  here is open.
- ~~**The hidden passage, at length** (the Zoom's item 17; BDR, 2026-10-09).~~
  **Settled 2026-11-23: dropped from the website and both apps**
  ("Decisions", 2026-11-23). BDR's other questions of that day are answered
  (the website's answers under "One notebook, three homes").
- ~~**"To be decided"** under "The apps' replies", starting with plan A or
  plan C ("One notebook, three homes"; at the Zoom, or by October 31 if the
  paused spikes resume).~~ **Plan C, decided 2026-11-23** ("Decisions",
  2026-11-23). The record format is drafted (`STUDY-DESK-FORMAT.md`); BDR
  has answered most of its points for the apps, and three come back to BVJ.
- **From the 2026-11-23 call, for BVJ and BDR's follow-up conversation**:
  what happens when a reader loses every device (the worksheet's item D5),
  and with it the nine open items at the end of
  `STUDY-DESK-ENCRYPTION.md` (**BVJ answered them the same day, and draft
  2 of the spec writes the answers in; what is open now is its "Still
  open" list**, for BDR to confirm and BVJ to check); sheets and
  collections in the apps; the
  Greek in the apps; short share links (M14); and whether the website keeps
  a short "for the apps" list of its decisions (the worksheet's T4).
- **From the same day, for BVJ**: the three format points BDR changed (the
  verse limit, collections after a highlight merge, and printed sheet
  hints), **which wait on BDR's Claude writing them here**
  (`STUDY-DESK-FOR-THE-APPS.md`); ~~who answers when the service
  breaks~~ (answered the same day: BVJ first, and BDR second).
  (The Google Cloud project is BDR's, by BVJ's assignment the same day,
  unless BDR would rather not.) The spec's items 4 (the key on an
  iPhone) and 7 (device signatures) were answered the same day. ~~Whether notes from the Greek are in
  version 1; where the service's code lives; the date the website opens,
  and whether the "beta" stage still exists once the opening and sync land
  together.~~ **Answered 2026-11-23** ("Decisions", 2026-11-23): yes; this
  repo, under `workers/`; February 10, with the label perhaps staying.
- **D7, deferred indefinitely (BVJ, 2026-10-11)**; the questions below are kept in case the idea returns: whether API.bible's tracking script is acceptable (BVJ,
  2026-10-08: "probably"; what it does is under D7); which other
  free-to-share translations join the KJV; whether the donation page fits
  API.bible's free plan. Since BVJ put the translations in the first release
  (2026-10-08), these gate 1e, and **BVJ held the public-domain versions with
  them** (2026-10-08): the stored KJV, OEB and WEB, the Versions tab and the
  versions in "This verse" wait until these are decided. Also to ask API.bible: whether the NASB 2020
  can be switched on in the dashboard, and whether openly licensed Bibles
  need the tracking script. The NRSVue and CEB are shelved for a possible
  second version (BVJ, 2026-10-08).
- **The tabs and the Greek** (2026-10-08; "Decisions", 2026-10-08 (the Greek
  tab)):
  - ~~**The John 7:53–8:11 footnotes' wording** (john-7 fn-ff, john-8 fn-k),
    before 1f ships: SBLGNT 1.2 prints the passage.~~ Done 2026-10-11, in the
    repo; the Word master still has to be changed to match ("Decisions").
  - ~~**The Notebook in Read View: none at all, or only the reader's own
    things**~~: **the reader's own things** (BVJ, 2026-10-13), as built.
    The rest of this item is the reasoning it was recommended on.
    (BVJ, 2026-10-08, one of the two; the version tabs are Study
    View only either way). Recommended: the reader's own things, which is
    what Read View's panel holds today, since Read View now shows bookmarks
    and the panel's list takes the reader to them within the book.
  - Decided the same day: the Greek is in the first release (1f); intros
    and Read View stay at 52 with the notebook open; the OEB and WEB join
    the KJV (the BSB and ASV were set aside as duplicating the CSB and NIV,
    and the KJV and NASB); the NRSVue and CEB are shelved for a possible
    second version; the reader's tab is "My Notes"; the tabs are My Notes,
    This verse, Greek and Versions (Versions deferred 2026-10-11), with no Parallel; the panel starts with
    the margin it gets and readers can drag the columns' widths, with
    nothing showing between them at rest (decision items 12 and 13).
- **Topics and tags.** BVJ is considering renaming today's topics to "tags"
  and curating a smaller set of thematic study topics. If so: the chapter
  JSON's `topics` field and `/api/data/topics.json` keep their names, because
  the apps read them (rename on screen only, unless BDR changes the apps);
  M8's personal tags need another name, such as labels; and a curated topic
  could be published as a LIT-made sheet readers copy into their notebooks,
  reviving the feature audit's X6 (browsable topic pages, deferred
  2026-09-28) on the sheet machinery. Today's topics follow TOPICS.md and are
  functionally tags for search reach.
- **D8, the tutorial**: ~~what counts as the first encounter, and how it meets
  D6's first-time choice.~~ Answered by the built recommendation (2026-10-12):
  offered once, right after the D6 choice, never by itself over scripture.
  **Confirmed** (BVJ, 2026-10-13): offered once, and replayable on demand,
  which the preview already does from the panel's foot, the `tour`
  command and the help page. **Revised** (BVJ, 2026-10-14): the offer is a
  window beside the Notebook on its first expansion, with "Take the tour
  now," "Remind me later," and "Don't show this again" (decision log,
  2026-10-14, "The tour offer").
- ~~**When to release the desk to readers**~~: **after phase 3** (BVJ,
  2026-10-29), as BVJ had leaned since 2026-10-13. A small group of
  trusted readers given `?desk=on` would not be a release, and is a
  separate question.
- ~~**A fuller tour**~~: **built** (BVJ, 2026-10-13: steps that act, and
  nothing they do persists). Fifteen steps in three parts; see "Order of
  work", 1d, "First use, the tour and the help page".
- ~~**Construction search**~~: **in phase 2** (BVJ, 2026-10-13), now
  2a (BVJ, 2026-10-14).
- ~~**Searching by parsing**~~: **in phase 2** (2a since 2026-10-14), with construction search
  (BVJ, 2026-10-13).
- **Word families: deferred indefinitely** (BVJ, 2026-10-13; probably not
  a version 1 feature). Kept for if it returns: none of 1f's sources groups
  lemmas into families; STEPBible's Abbott-Smith etymologies ("ἀγρεύω
  (ἄγρα)") and Strong's "from G…" could seed a list, and the editorial
  review across 5,465 lemmas is the real cost.
- **One transliteration style across the corpus** (raised 2026-10-13;
  **on FIXLIST.md since 2026-10-13**, BVJ, under the Fable list, "Added
  2026-10-13", where the decisions below wait).
  Search shows the SBL Handbook's academic style (psychē, kyrios); the
  corpus mostly doesn't. A survey that day of italic Latin words that
  spell an SBLGNT form found about 3,600, 1,950 already in that style and
  about 1,600 not (in some 240 files, mostly footnotes): about 1,250 a
  missing macron (eulogeo, poneros), about 480 *u* for upsilon (kurios
  199 times, psuche, hupotasso). Open: whether to do it at all, macrons
  only or the *y* too (the Handbook also has a general-purpose style
  without macrons), and the Word masters, which a repo-only pass would
  part from as the en dash did. The first release includes the Greek and no other
  translations; 1e is deferred.
- ~~**1g and 1h, to explore before phases 2 and 3**~~: **explored**
  (BVJ, 2026-10-13). 1g is shelved for the future; 1h is planned, to
  build. See "Order of work", 1g and 1h.
- **Phase 2a's defaults** (built 2026-10-15 on recommendations; "Order of
  work", 2a). For BVJ to judge on the preview:
  1. **B3**: before the reader first opens `/notebook/`, nothing is marked
     New and the panel's line leaves out "since your last visit". "Last
     looked" is the newest release note's date seen, not the clock.
  2. **N4's links are in the text green, underlined**; the margin's note
     text stays `--text`. Principle 3's indigo has no token in the tree
     (the shelved M10 had added `--desk-mine`).
  3. **N4's section title** is "Notes that cite this verse", and the change
     notice's card links references too.
  4. **Construction search's reach** is one setting for the whole query
     (~3 by default), not one per pair of words, and a match is counted
     once per occurrence of the first word (Galatians 2:16 counts twice).
  5. **Two words with a space and no comma** are a construction too
     (`πίστεως Ἰησοῦ`, "pistis Christos"), while plain English words stay
     a gloss search ("son of man") unless they find nothing.
  6. **The tray treats `*` and a dot followed by a parsing word as Greek**
     (it has no type menu); a wildcard inside a word ("lov*") is not one.
     Plain parsing words ("aorist imperative") still need the "Greek"
     type, as decided on 2026-10-13.
  7. **The window's place**: beside the box if it fits, else below it
     against the right edge, shorter (scrolling inside) rather than over
     the box; left of the Notebook from the Greek tab. A dragged place is
     kept for the visit.
  8. **The parsing starter** in the Greek tab searches the word's whole
     parsing (`*.aor.act.ind.3rd.pl`), which the reader can trim.
  9. **Either of two filters takes the slash**, the same "or" as between
     words (`.gen/dat`, `.aor/pres`), and only within one kind: `.gen/pl`
     is an error, and so is `.gen.dat`, whose message points to the slash.
  (M10's own defaults went with it to `claude/desk-2a-m10`.)
- ~~**Phase 1h's defaults**~~: **accepted** (BVJ, 2026-10-13). (Built 2026-10-13 on recommendations; "Order of
  work", 1h, "Built"): the lemma line's gloss taken from STEPBible's brief
  lexicon; English matching whole glosses of other UBS senses; the
  transliteration shown in the SBL Handbook's style; one Greek word per
  search; ten verses at a time on /search and in the tab; the tray's six
  verses; a reference query skipping the Greek; the bridge's LIT renderings
  ranked before the lexicons' English; the tab's
  search replacing its text, and its height in a short window (the results
  and the details share it).
- ~~**1h's open details**~~: **settled** (BVJ, 2026-10-13): a Greek
  result opens the Notebook even when the reader closed it; a Latin query
  shows a Greek group in the search tray only on an exact transliteration
  or gloss match, at most three words; and **1h is built before phases 2
  and 3 begin**. See "Order of work", 1h.
- ~~**Phase 1f's defaults**~~: **accepted** (BVJ, 2026-10-13), including
  hosting the full LSJ on the site. (Built 2026-10-13 on recommendations;
  listed under "Order of work", 1f, "Built"): the
  details docked at the tab's foot, up to 45% of its height; UBS as the
  lexicon until the reader picks; each lemma's short gloss taken from UBS's
  most-used sense for it; the full LSJ hosted on the site rather than linked
  out, given STEPBible's request (below); the apparatus key's wording; the
  tab having no minimum width of its own (the 380px question, 2026-10-08).
- **STEPBible's request not to redistribute** (checked against the files'
  header, 2026-10-13). The license is CC BY 4.0, and the header lists what
  it allows, the first two being "Include any part of this data in software
  or publications without requesting permission" and "Download the data and
  reformat it for your application". The request comes later, under
  pointing others to the data: "Refer others to github.com/STEPBible as the
  source of the data. Please do not redistribute it yourself", because
  corrections are easier from one source. Changes must be noted for those
  who use the result. So the request is about passing the dataset on as a
  dataset, not about an application showing its entries; it isn't a
  license term (CC BY 4.0 allows none), and 1f is within both the license
  and the request. One thing goes against the request's spirit:
  `public/greek/LICENSE.txt` says the `step/` and `lsj/` directories are
  "licensed CC BY 4.0", which reads as an invitation to take the data from
  here. Proposed, for BVJ: say instead that the files are formatted for the
  tab and that anyone wanting the data should get it from
  github.com/STEPBible, keeping the note of changes. **Done** (BVJ,
  2026-10-13). Hosting the full LSJ was settled with 1f's defaults (kept on
  the site). ~~Writing to STEPBible about the project~~: **BVJ won't reach
  out** (2026-10-13), having read the background below.
  The header says "We'd love to hear about your project when you make it
  available" (to STEPBibleATGmail.com, which is STEPBible@gmail.com), and
  asks that proposed corrections go to the same address; the README says
  telling them is welcome but not required. "When you make it available"
  points to writing at the desk's release. BVJ asked first what STEPBible's
  theology is (2026-10-13): STEP is a project of Tyndale House, Cambridge,
  whose doctrinal basis (UCCF's) holds Scripture "inspired and infallible"
  and whose ethos statement names "a male and a female" as the context for
  all sexual activity; staff must support that ethos. Its directors are
  Peter J. Williams (Tyndale's warden, on the ESV's translation committee),
  David Instone-Brewer (who began STEP; known for Jewish-background
  scholarship and readings of divorce and Jesus' treatment of women that
  drew conservative criticism) and Dale Brueggemann. Their CC BY 4.0
  grant can't be withdrawn; the license forbids implying their
  endorsement, and lets them ask that their name be removed from the
  credit. The Greek tab credits them as the README asks ("STEP Bible",
  linked to www.STEPBible.org, since 2026-10-13).
- **The Digital Bible Library** (library.bible, the American Bible Society's
  library that API.bible draws from, and where YouVersion and Global.Bible get
  texts): I raised **submitting the LIT to it** as a way to reach the Bible
  App and API.bible developers. Requirements found: an organization account,
  proof of ownership, a recommendation from UBS, Biblica or Wycliffe or
  following the Forum of Bible Agencies International translation standards,
  approval by a committee that admits "reputable organizations" that "follow
  the historic tenets of Christianity", a license agreement with the United
  Bible Societies, and text in USX (needs a converter from chapter JSON).
  Frictions: weekly revisions to re-upload; a New Testament with drafts. BVJ
  hasn't answered; it would be a distribution decision, separate from the
  desk.

## Related projects (in FIXLIST, separate from the desk)

All three are in FIXLIST's "Added 2026-10-02 from the Study Desk planning"
subsection (Fable list), with their considerations:
- **LIT previews on other websites** (name to be chosen; "LIT Previews" is a
  working name). Either a reader-side bookmarklet or extension that opens the
  LIT (and later the notebook) beside any page, or a site-owner script tag
  that turns references into LIT previews using `ref-preview.js` and
  `scripture-refs.mjs`. Serving `public/search/chapters/` to other sites makes
  them a public interface and needs CORS.
- **Reading plans**, on the website and in the apps: which plans given the
  drafts, where progress lives with and without an account, a shared plan
  format agreed with BDR, which view a day opens.
- **Footnotes sorted by kind** (S11).

And outside FIXLIST: the **Greek-text alignment display** ("Ready for the
Greek text" above), after the desk.

## The survey (twelve sites and tools)

| Site or tool | Account | Notes, highlights, bookmarks | Sheets and output | What to take |
|---|---|---|---|---|
| Sefaria | For notes and sheets | Private notes, saved texts, reading history | A sheet editor (now "Voices on Sefaria"); "Add to Sheet" in the library's side panel; saves as you type; private or public; collections; export to Google Docs or print | Sheets as a workspace of their own, fed from the reader |
| YouVersion (bible.com) | Yes | On the web, highlights only; notes, labels, bookmarks, verse images and custom colors are app-only | Plans and verse images, in the app | The biggest platform keeps study tools in its app |
| Bible Gateway | Free account | Highlights, notes, emoji reactions, synced | None | Light-touch reactions a desk doesn't need |
| ESV.org | Free account | Select text for a note or highlight; formatted notes; a profile page lists and searches everything | None | One searchable list of everything |
| Blue Letter Bible | Optional | Notebooks, unlimited colors, bookmarks, tags, cloud backup | None | Tags and named notebooks |
| Logos | Paid | Notes in notebooks; highlight palettes; Visual Filters mark every use of a Greek lemma | Sermon Builder: manuscript, slides, handouts and questions together, handout blanks shown or hidden | Leader and participant copies; marking by Greek word |
| NET Bible (netbible.org) | Free, for your own notes | Text plus a side panel following the passage: the translation's ~58,500 notes typed tn/sn/tc, commentaries, your notes, other Bibles, the Greek or Hebrew, a library; clicking a Greek word lights its English with parsing, Strong's, transliteration, root, definition; clicking English offers Highlight, Add Note, Parallel, search, share, bookmark; syncs with its iPhone app | None | The nearest thing to the LIT: notes beside the text, sorted by kind, and the planned Greek link |
| STEP Bible | None | Bookmarks in cookies; settings in the address, which STEP tells you to save | None | No account, honest that browser storage is fragile |
| Kindle and Readwise | Amazon | A notebook page to copy or print; Readwise sends to Notion, Obsidian and others | Exports | Send notes to tools people already keep |
| Hypothesis | Yes | Anchors by quoting words with text before and after (W3C TextQuoteSelector) | None | How to anchor a note to a phrase |
| Obsidian Bible plugins | None (local files) | Verse links inside Markdown notes; one surfaces everything written about a verse | The files | Plain files people own; links back from a verse |
| The LIT apps | None | Four highlight colors, an inline note tool that quotes the words, a note mark in the left margin; iCloud or Android backup | None | Match their look and wording |

**Four older ideas**: Jonathan Edwards's "Blank Bible" (a King James Bible
interleaved with blank leaves, a red rule splitting each into two columns,
5,000+ entries over three decades; Yale's Beinecke Library); the Thompson
Chain-Reference Bible (first edition 1908; today 8,000+ topics, 100,000
links); inductive marking (Precept: a color or symbol per key word, used the
same way throughout); journaling Bibles (a wide ruled margin).

**What the survey shows**: everyone with notes asks for an account, and the
one site that doesn't (STEP) keeps bookmarks in cookies, so nobody has made
account-free notes safe (D1 is the answer). There are two shapes: YouVersion
keeps study tools in the app; Sefaria built its sheet editor for the desktop
web, and the LIT can take Sefaria's shape. Preparation tools are paid or tied
to an account, so a free, account-free set built on the translation's own
data has no direct competitor. Every other text holds still; the LIT's
release notes logged 491 changes from 2026-03-29 to 2026-09-30, 211 to
wording, 342 naming the verse, which is the main risk and the source of N3,
B3 and S2.

## Facts to re-check before building

Counts here were checked on 2026-09-30 to 2026-10-02 and drift:
- Reading column 681px at the default size, ~870px at the largest;
  `--reading-measure` 60. At the chosen 52: 590px and 755px. At 48 (Study
  View chapters with the notebook open, from 2026-10-08): 545px and 696px.
- About 4,300 term-lens marks; pistis in Galatians 26, sarx in Romans 28.
- Release-note counts (491 / 211 / 342 as of 2026-09-30).
- Browser support: Custom Highlight API (Chrome 105, Safari 17.2, Firefox
  140); Document Picture-in-Picture (Chrome, Edge, Firefox 151); File System
  Access (Chrome and Edge only).
- API.bible plans and terms, NRSVue and CEB permission terms, Cloudflare
  Email Service status, Supabase passkey status, Firebase passkeys.

## Sources

Sefaria: [export, print or share a sheet](https://help.sefaria.org/hc/en-us/articles/20532656851228-How-to-Export-Print-or-Share-a-Sheet),
[Voices on Sefaria](https://voices.sefaria.org/sheets/674324),
[accessing notes](https://help.sefaria.org/hc/en-us/articles/18612854451484-How-to-Access-Your-Notes).
[YouVersion: Bible.com Bible tab](https://help.youversion.com/l/en/article/qi1gf7u75f-bible-com-bible).
[Bible Gateway app](https://apps.apple.com/us/app/bible-gateway/id506512797).
Crossway: [ESV.org notes](https://www.crossway.org/articles/esvorghow-to-create-notes/),
[12 things about ESV.org](https://www.crossway.org/articles/12-things-you-might-not-know-about-esv-org/).
[Blue Letter Bible review](https://learnofchrist.com/resources/blue-letter-bible).
Logos: [Sermon Builder](https://support.logos.com/hc/en-us/articles/360016747391-Sermon-Builder),
[notes](https://support.logos.com/hc/en-us/articles/360017978372-Record-Your-Insights-Using-Notes),
[Visual Filters](https://community.logos.com/wiki/logos-user-wiki/to-sort/table-of-contents/visual-filter/).
[STEP Bible personal setup](https://stepbibleguide.blogspot.com/p/personal.html).
[Readwise Bookcision](https://readwise.io/bookcision).
[W3C Web Annotation Data Model](https://www.w3.org/TR/annotation-model/).
[Obsidian Scripture Thread](https://github.com/gitwesleyt/obsidian-scripture-thread).
Edwards: [Sweeney (PDF)](https://henrycenter.tiu.edu/wp-content/uploads/2013/12/2013-Sept_Doug_Sweeney_Chapter-1.pdf),
[Beinecke](https://beinecke.library.yale.edu/jonathanedwardshighlights2019).
[DHQ on Thompson](https://digitalhumanities.org/dhq/vol/6/2/000137/000137.html).
[Precept method](https://www.precept.org/study/precept-bible-study-method/).
Browsers: [File System Access](https://developer.chrome.com/docs/capabilities/web-apis/file-system-access),
[persistent file permissions](https://developer.chrome.com/blog/persistent-permissions-for-the-file-system-access-api),
[WebKit tracking prevention](https://webkit.org/tracking-prevention/),
[WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/),
[Custom Highlight API](https://frontendmasters.com/blog/using-the-custom-highlight-api/),
[its accessibility (MDN issue)](https://github.com/mdn/content/issues/43408),
[highlight annotations](https://jpcasabianca.com/journal/custom-highlight-api-annotations/),
[Document Picture-in-Picture](https://developer.chrome.com/docs/web-platform/document-picture-in-picture),
[the Cloudflare beacon and the address](https://github.com/jwh3times/magic-agenda/issues/295).
Accounts: [Apple 4.8](https://9to5mac.com/2024/01/27/sign-in-with-apple-rules-app-store/),
[Apple account deletion](https://developer.apple.com/news/?id=12m75xbj),
[Google Play deletion](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en),
[passkey relying party ID](https://web.dev/articles/webauthn-rp-id),
[passkeys across apps](https://www.corbado.com/blog/webauthn-relying-party-id-rpid-passkeys),
[Apple private relay](https://docs.customer.io/messaging/channels/email/deliverability/authenticating-for-apple-private-email-relay/),
[Cloudflare Email Service](https://blog.cloudflare.com/email-for-agents/),
[CloudKit JS](https://cdn.apple-cloudkit.com/cloudkit-catalog/),
[Better Auth](https://better-auth.com/),
[Supabase passkeys](https://supabase.com/docs/guides/auth/passkeys),
[Firebase passkeys](https://www.corbado.com/passkeys/firebase).
NET Bible: [John 3](https://netbible.org/bible/John+3),
[note abbreviations](https://bible.org/list-abbreviations-net-bible-footnotes),
[Lumina review](https://bitesizedexegesis.com/2016/09/28/review-lumina/),
[App Store](https://apps.apple.com/us/app/net-bible-formerly-lumina/id687558432).
API.bible: [plans](https://api.bible/), [docs](https://docs.api.bible/),
[Fair Use (FUMS)](https://docs.api.bible/guides/fair-use/),
[terms](https://api.bible/terms-and-conditions),
[licensing](https://care.api.bible/article/369-understanding-api-bible-licensing).
Licensing: [NRSVue (Friendship Press)](https://www.friendshippress.org/pages/nrsvue-quick-faq),
[CEB permissions](https://www.commonenglishbible.com/permissions).
Digital Bible Library: [library.bible](https://library.bible/),
[FAQ](https://care.library.bible/article/252-frequently-asked-questions),
[review process](https://care.library.bible/article/138-our-review-process).
Greek sources: [MorphGNT SBLGNT](https://github.com/morphgnt/sblgnt),
[Open Scriptures Hebrew Bible](https://github.com/openscriptures/morphhb),
[Abbott-Smith](https://github.com/translatable-exegetical-tools/Abbott-Smith),
[Dodson](https://www.crosswire.org/sword/modules/ModInfo.jsp?modName=Dodson).

## Keeping this file current

- **This file is the repo's record of the desk.** When BVJ decides something,
  BDR answers an item on the list, or a phase ships, update it in the same
  change: move items from "Still open" to the decision log with the date, and
  mark ideas built. Don't delete declined or superseded items; record the
  outcome, the way FIXLIST does.
- Keep idea and audit IDs stable.
- Once the desk ships, CLAUDE.md gets the deep reference for how the built
  feature works (as it has for the term lens and the selection panel); this
  file stays the planning and decision history.
- The claude.ai plan page may lag this file. Only update it if BVJ asks.
