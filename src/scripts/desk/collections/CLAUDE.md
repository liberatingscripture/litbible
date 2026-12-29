# Collections

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory. It governs Collections (STUDY-DESK.md, D13) wherever they
> live: the record's check in `src/lib/desk-collection-format.mjs`, the model
> in `src/lib/desk-collections.mjs`, and the client code here.
> Collections are part of the Study Desk, so **`src/scripts/desk/CLAUDE.md`
> applies here too** (the stamp, the store, the records, the panes);
> read it unless it is already loaded. The record format is
> `STUDY-DESK-FORMAT.md`, "Collections (kind 12)", shared with the apps: change
> it and the code together.

## What a collection is

A named grouping the reader makes for a purpose ("Advent series"): their own
notes, highlights, saved passages, bookmarks, saved footnotes and sheets by
id (`item` members), whole verses (`passage`), every saved passage or
saved footnote with a label (each kind its own rule, saved footnotes' since
E324's part C; every bookmark with one until E324), highlight in a color, or note
with a marker (`rule`; the last two since Q415, BVJ 2026-12-01), headings that divide their own order (`heading`), and the
reader's own words (`text`; this file's "A text"). It is **one record of kind
`collection`**, so it is deleted, trashed, restored and undone whole,
and adding or removing something writes only the collection, never the record
it holds. **Two copies merge member by member** ("Two copies meet," below).
Computers do everything, and from their 2.3 the apps may too, arranging
included, each as it's ready (BVJ, 2026-12-04 and 2026-12-10, the last at
BDR's ask; BDR confirmed the merge on 2026-12-09), and an app that edits
none carries it untouched. So nothing the website writes may assume a
phone's copy was never arranged: the copy arranged last leads, wherever.

**Featherboa opens a collection as a place of its own in Study** (the
desk's new name; `SITE-FEATHERBOA.md`, "Study and its places";
`src/scripts/desk/CLAUDE.md`, rule 18): its Collections pane, with a pane
of tabs beside it (the LIT, Search, Notebook), and as a tab beside a sheet
or the Notebook (this file's "The Collection tab beside a sheet"). The /collections page,
its first home, forwards there since Phase 11d, and its code went in 11e.

## Where the code is

- **Step 1, the record and its model (no UI):**
  `src/lib/desk-collection-format.mjs` (limits, member types, orders,
  `validateCollection`, reached through `validateRecord`) and
  `src/lib/desk-collections.mjs` (making one, every change, the planner, the
  four orders, kept texts, rules, moving in My order, the ways in, the highlight
  carry, the Markdown outline). Elsewhere: `desk-records.mjs` (the kind,
  `canEdit`'s format gate), `desk-store-core.mjs` (`NO_CHAPTER_KINDS`, its
  name), `desk-history.mjs` (its sentence), `desk-notebook.mjs` (never a row;
  `planDeleteCollections`), `desk-export.mjs` (the Markdown section),
  `desk-highlights.mjs` with `actions.js` (the carry). Tests:
  `test/desk-collection-format.test.js`, `test/desk-collections.test.js`, and
  the carry in `test/desk-highlights.test.js`.
- **Step 2, the views, first drawn for a page (`/collections/`):** the page
  forwards to Study since Featherboa's Phase 11d (as `/notebook` does:
  `?id=` to the collection's place, else the list; no Layout, noindex, out
  of the sitemap; `test/featherboa-old-addresses.test.js`), and its own
  code went in 11e (`collection-page.js`, `desk-gate.js`'s branch, and
  `styles/pages/collections.css`). What it built is Study's now:
  `collection-list.js` (the list and the empty list), `collection-view.js`
  (one collection: actions, order switch, the members as sheets, Add ▾,
  headings, moving), `name-window.js` (the one
  name/description window, and `nameForm`, its form without the window),
  `new-collection.js` (`newCollectionForm`, the list's form in place, E190,
  and `openNewCollection`, the window, which step 3's "New collection…"
  reuses with `firstMember` and `lead`; one write serves both),
  `add-passage.js` (where a collection is: `collectionLink` and
  `openCollectionHere`; its add went with E324, a passage going in through
  Save, this file's "Saving into a collection"). Styles: `desk.css`'s "Collections (D13)" section (the
  actions row, the order bar, headings, a passage's cut at three lines).
  **The views' classes keep the page's name** (`collection-page__*`):
  renaming them would touch the views, `desk.css`, and a dozen tests for no
  reader's gain. All collections' Choose all, then Delete…, deletes every
  collection at once (All settings' "Delete all collections" until Q491;
  BVJ, 2026-12-10). Tests:
  `test/desk-collections-page.test.js`, the page's tests, which drive the
  pane since 11e.
- **Step 3 was Add to collection ▸ in the verse menu and the selection
  panel** (`collection-add.js`), which went with E324: Save's Collections
  do what it did (this file's "Saving into a collection"). A selection
  still saves its whole verses, with no `quote` (decision 20).
- **Step 4, Add to collection… on rows, and This verse's line:**
  `collections-popover.js` (`openCollectionsPopover`, Label…'s twin: a
  checkbox per collection, by name so a ticked box never moves, and an
  inline New collection; each tick is one `store.change` through
  `planAddItems` or `removeItem`, writing the collection only), and
  `collectionsTag`, the quiet button the Notebook tab and This verse use,
  always “Add to collection…” A record a rule holds is
  ticked there (`holding`); unticking it leaves it out of the
  rule (`leaveOut`), and ticking it brings it back (`bringBack`).
  **What an item is in shows on its row as chips** (`desk/row-chips.js`;
  BVJ, 2026-12-01, for BDR's E254 and E255, in place of E202's “In Advent
  small group” and “In 2 collections”): its labels, then its collections,
  each opening a small menu, with the row's commands on a line under them
  (`commandLine`). `keepCollections` keeps a row's collections current, and
  **every row's chips share one listener and one read per store**, dropped
  once off the page, so a list of hundreds costs one read per change to a
  collection; keep it so. A chip's “Take out of this collection” is
  `takeOut`, which does what unticking its box does. A list that redraws
  holds focus on a row's chip or command through `holdRowFocus`, since the
  first write of a visit draws the panel's tab once more. Test:
  `test/desk-row-chips.test.js`. **Under
  the boxes, a group for each rule the record could come in by** (`rulesFor`;
  Q415, BVJ 2026-12-01: “there should be a way from highlights/notes as well
  as from collections to turn on/off the auto adding to collections”): “Add
  every yellow highlight automatically,” a note's marker's (none for the
  plain note), and one per label for a saved passage or a saved footnote
  (that kind's own rule, `{ kind: "footnotePin", label }` for a footnote;
  BVJ, 2026-12-12: “One rule per kind”), each a box per collection.
  A tick adds the rule (`addRule`), an untick keeps what it holds as items
  (`ruleToItems`), each with the rule line's bar and one undo. Test:
  `test/desk-collections-rule-boxes.test.js`. **A saved passage's window and
  the verse menu's Save have the same groups** (`saved-passage-form.js`, the
  bookmark window's until labels moved with E324; BVJ, 2026-12-01: “the
  label field should be there when creating or editing any bookmark, as well
  as the ability to have it auto add to collections from that dialogue”;
  the menu's since BVJ, 2026-12-12: “should be included from the
  beginning”): its labels as boxes with a New label field
  (`label-boxes.js`), and under each label ticked, its rule's boxes
  (`label-rules.js`, over `ruleListed` and `boxRow`). **A saved footnote's
  Save window has them too** (`../saved-footnote-form.js`; E324's part C,
  BVJ: “footnotes should be able to be added to collections and have
  labels, just like passages”), with `labelRules({ kind: "footnotePin" })`
  and `planFootnoteSave` (`desk-saved-footnotes.mjs`) in place of
  `planSaveChoices`. **The labels and their groups show only on what is
  saved already** (BVJ, 2026-12-13: “labels should only display on
  footnotes that have been saved,” then “same with passages”): "Saved" in
  the verse menu and an Edit… or a saved pin's window, never a first
  Save. **Nothing is written
  until Save**, which makes the labels typed, saves or edits the saved
  passage (`planSaveChoices`), and changes each collection
  (`planLabelRules` in `desk-label-rules.mjs`: `planCollectionChange`
  over the records as the write leaves them) in one `store.change`, so one
  undo takes it all back. Only what the reader changed is written; a label
  unticked forgets its group's ticks; a collection that refuses (full)
  refuses the save. The bar is the saved passage's sentence, then the
  rule's own (with Open collection) or "Rules changed in …" (`rulesSaid`).
  Tests: `test/desk-saved-passage-form.test.js`, `desk-label-rules.test.js`,
  and `desk-verse-actions-dom.test.js`.
  `record-rows.js` draws no Add to collection… since NB-11 (a row of a
  collection or the Trash keeps only the buttons its list gives it). A
  collection's rows have chips (`chipsIn`, `collection-view.js`): the
  record's labels and the *other* collections it is in (`except`), with
  “Take out of Advent small group” naming the collection, since “this
  collection” would be the page's own; the Trash's and paper's are plain.
  Study's list of sheets adds the sheets chosen with Add to collection…
  (`openAddRecords`, step 5). This verse's Collections section
  (`tab-verse.js`) names the collections holding the verse
  (`collectionsHolding`) as links, with "Save…", which opens the Save
  window at the verse (E324). A collection's write
  wakes no view of marks, so This verse subscribes to
  `{ kinds: ["collection"] }` itself. Tests:
  `test/desk-collections-rows.test.js`, `test/desk-collections-verse.test.js`.
- **Step 5, Labels and the live rule:** `add-records.js` is the one way
  records and a label's saved passages go in from a list:
  `openAddRecords` (the Notebook's "Add to collection…" on the rows chosen,
  `notebook-list.js`; the Notebook tab's "Add these N to a collection…,"
  E176's, went with its search and label filter at Featherboa's Checkpoint B, since the
  Notebook's Ctrl+A and Add to collection… do the same) and `openAddLabel` ("Add all
  to collection…" on Study's page of labels, `labels-pane.js`, for a label in
  use; one on saved passages and saved footnotes both asks which in a small
  menu, "Add all saved footnotes labeled Advent…" the same window with `kind`
  "footnotePin"). Both are E154's pick window with its optional `action` ("New
  collection…", through `openNewCollection`'s `members`); the label's adds
  decision 23's two choices through the pick window's optional `choices` (a
  radio group in `desk-setting` classes; the choice is `onPick`'s second
  argument and `action.onPress`'s argument), "These N, and any you label
  Advent from now on" chosen to start, as the mock drew it. A pick is one
  `store.change` through `addRuleToCollection` (Q415; it replaced
  `addLabelToCollection`): `planAddItems`, or `addRule` through
  `planCollectionChange`, the records read in that transaction. The bar
  says "12 added to Advent series." with Open collection, or for a rule
  "12 saved passages labeled Advent added to Advent series, and new ones will
  be." **A collection's "Add ▾" adds five more windows**: `openAddSheet`
  (Sheet…: the reader's sheets but templates, the last changed first, one
  held saying "In Readings already"; E177), `openAddLabels` (Saved passages by
  label…: the labels in use, with the same two choices; E177),
  `openAddFootnoteLabels` (Saved footnotes by label…, the same over saved
  footnotes' labels; E324's part C), and since
  Q415 `openAddColors` (Highlights by color…) and `openAddMarkers` (Notes
  by marker…), the colors and markers in use but the plain note's: one
  window, `openAddBy`, over an entry of `BY` each, whose rows count what
  they would add ("2 highlights") or say "new ones added already." **Colors
  and markers have no filter box** (`filter: false`, E313; BVJ,
  2026-12-09: “there are only four options maximum”), since there are four
  colors and six markers at most; focus starts on the two choices. Labels,
  which the reader makes and may be many, keep theirs. Each reads
  `store.all()` as it opens, since the view
  hands them the collection as last drawn. The Notebook lists no
  collections: each is a place, in Study's sidebar (the notebook page's
  Collections section went in Phase 10). The page's
  rule line (`ruleLine` in `collection-view.js`, one per rule) reads "Every
  saved passage labeled Advent · 12" ("Every yellow highlight," "Every note with
  the Question marker"; `ruleWords`) with `desk-item__stop` links Stop
  adding new ones (`ruleToItems`), Remove (`removeRule`), and one "Bring
  back …" per record left out (`bringBack`, which puts it back where it
  was: E201, `leaveOut` keeps the item's place in the rule's `exceptAt`
  and `bringBack` reads it and forgets it, so it outlives a reload; a
  record only the rule brought in has no place and comes back as an item at
  the end, under a new id, as one whose old id is on `removed` does);
  a rule whose label is gone says so and can only be removed. A record a
  rule brings in says how in its kind line (`ruleWords`' `from`: "· from
  Advent," "· by its color," "· by its Question marker") and has "Leave it
  out of this collection" (`leaveOut`) in place of Remove. Deleting a label a rule uses asks first, on the page of
  labels (`labels-pane.js`: Yes, keep them; No, just delete the label;
  Cancel); Yes adds `planLabelRulesToItems` to the deletion's own write
  (`planDeleteLabels`), so one undo restores both. Tests: `test/desk-collections-rule-page.test.js`,
  `test/desk-label-list.test.js`, `test/desk-labels-pane-dom.test.js`.
- **Step 6, search and the header:** the notebook page's search found
  collections by name (`collectionsNamed`) until the page went in Phase 10;
  the Notebook's words field filters its records alone. `/collections/` is "Collections" in header C's
  Study group (the Notebook's Settings tab, which also linked it, went in
  Featherboa's Phase 5; BS-24); since Phase 11d the row is the list's
  place, `/study/?collections` (`src/lib/places.mjs`). **Not /desk's title
  menu** (BVJ, 2026-11-19, E180: "Or if it does, sheets should too"): a
  Collections pane's header opened `/collections/` in a new tab, as a
  Sheets pane's opened `/sheets/`, until the panes' headers went in Phase
  9b; the sidebar and the title row's "Collections ▾" are the ways in now.
  **There is no collection filter** (BVJ, 2026-11-19, E175): step 6 built one
  in My Notes (the panel and /desk's pane) and My Notebook's list, and BVJ
  took it out as clutter, since a collection's page and the Collections pane
  show what it holds, passages and headings included, which a filter of
  records couldn't. Don't add one back to either list. Test:
  `test/desk-collections-filters.test.js`, which holds that it is gone.
- **Step 7, a collection onto a sheet:** the converter is
  `src/lib/desk-collection-sheet.mjs` (pure; read its header):
  `collectionChapters` lists the chapters to read first, and
  `collectionSheetParts(collection, records, sheet, { chapters })` returns
  `{ parts, added, again, leftOut, skippedSheets, limit }` in the page's
  order, run again inside the writing change over the sheet as saved.
  `collection-sheet.js` is the wiring: the view's "Add to sheet…" (after "Add
  ▾"), E154's pick window over `addableSheets`. A pick appends the block at `passageInsertIndex`; its
  action row "New sheet" (`makeSheetFromCollection`) hands the parts to
  `createSheet` as its `modules`. Each is one `store.change` reading the
  notebook there, with the undo bar's "Open the sheet" and
  `skippedSheetsNote`. **There is no "Make a sheet" button** (decision 36;
  BVJ, 2026-11-19: "the /collections page can just use add to sheet also"):
  it made what "New sheet" makes, and the help page's "Onto a sheet" starts
  from Add to sheet…. A collection with nothing that makes a part
  says so and writes nothing. `add-forms.js`' "From my notes…" has a
  section, "Or add a whole collection" (E181; `src/scripts/desk/sheets/CLAUDE.md`,
  rule 23; a line under it says choosing one adds everything at once), a
  button per collection, or one line and a link to Study's Collections (`/study/?collections`), adding the block through the editor's own change at its
  `insertIndex`. The converter puts a word joiner (U+2060) after a collection
  heading whose words are a template's reading-part words, so `readingPart`
  never takes it for the reading part; leave it, it is the owner's to decide.
  Tests: `test/desk-collection-sheet.test.js`,
  `test/desk-collections-sheet-wiring.test.js`.
- **A Collections pane on /desk** (BVJ, 2026-11-19): STUDY-DESK.md, D13,
  "A Collections pane on /desk" (decisions 26 to 36, and its order of
  work). The Book Intro pane went to make room (STUDY-DESK-FIXES.md E173).
  Built (all five steps); see "The views' host" and "The Collections
  pane" below. The help page names it in "The kinds of pane," the
  commands, "When the desk is full," "Going back," and "How collections
  work" (its "On the Study Desk" paragraph, and "Finding things"); a
  change to what the pane
  does changes those words too.

## Saving into a collection (E324)

**A passage put into a collection is always saved to the Notebook too**
(BVJ, 2026-12-12: “Maybe it should always add to notebook, so it becomes
not a question of 'and/or' but just notebook or both.”), and goes in as an
`item` for its saved passage; the website writes no new `passage` member.
What to keep:

- **Save's Collections** (`../save-collections.js`, `collectionBoxes`),
  in the verse menu's Save, the Save window
  (`../saved-passage-form.js`), and a footnote's (`holding` there): a box
  for each collection showing the passage (`passageHeld`: as an item, by a
  label's rule, or as an older passage), and for the five changed last (`ADD_MENU_COLLECTIONS`), "All 12
  collections" for the rest, and a "New collection" field whose Add ticks
  one made at Save. None starts ticked (BVJ: “90% of the time, the user
  probably won't want to add it to a collection”), and nothing is written
  until Save: `planSaveTo` inside `planSaveAll`'s one `store.change`, so one
  undo. Unticking takes the passage out (an item removed, a rule's record
  left out, an older passage on its verses removed). The bar says where it
  went, and "It’s also inside Luke 1:46–55." (`passageInside`, E194).
- **What was Add to collection opens the Save window**: This verse's
  "Save…" (`tab-verse.js`), and in a collection's place Add ▾'s Passage…
  and a seam's, with an empty Verses field and that collection ticked
  (`tick`, with the seam's `before`, so it lands there).
- **A drop saves too**: `planDrop`'s `dropAsItems` saves the verses
  dropped, reusing a saved passage on exactly those verses.
- **One passage per collection**: `holdsPassage` counts an older `passage`
  member and a saved passage on the same verses that it shows, and
  `collectionRows` hides an older passage member where an item for a saved
  passage on its verses is present, since a merge can bring both.
- **An older `passage` member stays readable** (and the apps' copies, until
  they follow), and its row has "Save to Notebook" on the line under its
  words, always shown, not among the moves that wait for the pointer
  (`saveToNotebookButton`, `planPassageToSaved`): one write saves it (its words' copy kept, or reuses
  a saved passage on its verses) and puts an item in its place under a new
  id (the old on `removed`), its `added` kept and a kept text's `with`
  moved to it; focus goes to the new row's Remove.

Tests: `test/desk-collections-save-to.test.js`,
`test/desk-save-collections-dom.test.js`, and the swap in
`test/desk-collections-page.test.js`.

## The views' host (the pane's step 2)

`collection-view.js` (one collection) and `collection-list.js` (the list)
know nothing of addresses or panes. Study's Collections pane and the copy
drawn for paper (this file's "A collection on paper") each hand them one
**host**, whose shared part `viewHost` makes (the readers, each passage's
words read once, each collection's `viewState`, and `openWords`, the
passages shown whole for the visit); the header of `collection-view.js`
lists every field. What to keep:

- **`open(id)` and `toList()`, never an address.** The pane turns them
  into its place (`setCollection`); the list's rows (options a press or
  Enter opens: this file's "The list chooses, then acts") and "‹ All
  collections," a button, call them.
- **Everything a view looks for is inside `host.root`** (`keyed`): the button
  a window gives focus back to, and the focus keys `refresh` hands focus to.
  Never `document.querySelector`, or a second Collections pane answers for
  the first.
- **A host's `idSuffix` goes on its ids, its order switch's radio name
  (`collection-order-<id>`) and its focus keys (`focusKey`: `add--<id>`)**,
  so two hosts never share a radio group (the mock showed My order chosen in
  one pane taken from the other): the pane's id, or the paper's "print". A
  host with none keeps the plain words. Test:
  `test/desk-collections-host.test.js` (two hosts at once).
- **The hosts differ only by host fields** (decisions 26, 27, 29, 32 and
  36): the pane gives `print(id)` (Print… in More, which prints the collection alone
  where a plain print would print Study's page; Phase 11e, Q354, this
  file's "A collection on paper"), Print… drawn only where it is given, so
  the copy drawn for paper (`print: false`) has none; `goHere` (a plain
  click on a reference runs it); `openNotes`, the last line of "Add ▾,"
  "From Notebook" (E177); and `showLabel`, a label's “Show only Advent”
  (E255; `env.showLabel`): a Notebook tab at the row's chapter, narrowed by
  its Label ▾, since a collection has no label filter. A new difference is a new host field, never a test
  of which host is drawing. **The page's own fields went with it in Phase
  11e**: `listHref` and `href` (its links), `deskHref` ("Open in Study,"
  E210), `listIntro` (its description, E187), `notebookHref` ("From the
  Notebook"), and `backLabel`, `listHead`, and `newTabLinks`, whose pane
  look ("‹ All collections," the list's title and "New collection…" in one
  row, E186, and a help link in a new tab) is every host's now.
- **A member's row opens with a sheet part's head** (E211; BVJ,
  2026-11-20, "matching it to sheets"): `.desk-sheet__module-head` holds the
  grip, the reference, and the kind (`.desk-item__kind`, as
  `.desk-sheet__module-name`), one box (`.collection-page__name`, E313),
  "Luke 4:16–21 · Passage" as the Notebook's
  rows say it (E309, Fable's pick 2: "if it fits"), and the buttons
  (`.desk-np-row__buttons`, as `.desk-sheet__module-tools`: the four moves
  and the part's ×, "Remove from this collection" or, on a rule's row,
  "Leave it out of this collection," by name and tooltip; E309, pick 1: no
  red words in the list), with the words under it. The whole head drags,
  as a part's does. **The buttons are a row's topmost line** (E313; BVJ,
  2026-12-09: “the controls should always be the top-most thing on a
  member”): where the line can't hold the name and the buttons, the
  buttons go whole to a line above the name (`flex-wrap: wrap-reverse`),
  so the name stays on the words it names. Drawing order only: the page
  keeps the name first, so a keyboard and a screen reader meet it first.
  A wide pane keeps one line.
  **The buttons end the kind's line** (E303): since E291 a
  part's tools are a row of their own under its heading, so the member's
  head takes back their old place (`.collection-page__head >
  .desk-sheet__module-tools`, `desk.css`). A change to the part's tools
  reaches the members through that class; check a collection after one.

## The Collections pane (the pane's step 4)

`collection-pane.js` is the pane: `createCollectionPane`. On /study since
Phase 9d it is a collection's own pane (`place-pane.js`;
`src/scripts/desk/CLAUDE.md`, rule 18) and the lists' place; beside a
sheet the collection is a tab of its own since Phase 11e (this file's "The
Collection tab beside a sheet"). It is the views' host with
the pane's id as `idSuffix`, and keeps what only a pane has:

- **References are jumps** (decision 29): a passage or a record goes to
  `env.showPassage(…, { beside })`, so the LIT pane's bar offers the way
  back (E168). A sheet goes to `env.showSheet(id, paneId)`: its own place,
  this collection beside it. Neither says anything: the old panes' notices,
  for a pane's place taken or none free, went at Checkpoint B (Q319).
- **"Open collection" acts in place only on /study**: `collectionLink(id)`
  in `add-passage.js` is the one way the undo bar's link is made, and
  `desk-page.js` hands it `setCollectionOpener`, which opens the
  collection's place. Elsewhere there is no opener and the link opens the
  collection's place in a new tab (`/study/?collection=<id>`; its page's
  address until Phase 11d). A new place that offers "Open collection" uses `collectionLink`.
- **"From Notebook"** (E177; BVJ: "On /desk, it should open the My Notes
  pane," the tab named Notebook since Q418) is `env.showMine(paneId)`,
  `showMine` in `desk-page.js`: since Phase 9d a Notebook tab beside the
  collection, in its pane of tabs (shown if hidden), the collection keeping
  its place.
- **`/study/?collection=<id>`** is the collection's place (Phase 9d), an
  address it keeps while it shows. **When the pane goes to its list, the
  place becomes All collections, keeping the pane** (Q352; `onRecord` in
  `desk-page.js`): in the same history entry when the collection can't be
  shown (deleted here or in another tab, or an old link's), so a reload and
  Back show the list too, and as a new entry when the reader pressed
  "‹ All collections" (`toList({ asked: true })`). The pane never draws
  "Collection not found" (`collectionView`'s `gone`): one it never showed
  says so on the undo bar, and a deletion leaves the bar its Undo. A sheet's
  place does the same (`src/scripts/desk/sheets/CLAUDE.md`, "The ways in").
- **"All collections" is a place of Study** (Phase 11d): `/study/?collections`,
  the `collection-list` place, the Collections pane on its list, alone, as
  the Trash is; a collection opened there opens its own place in the same
  pane. The sidebar's New… and the title row's "Collections ▾" open it
  with its New collection form (`newRecord` in `desk-page.js`, sending
  `desk:collection-new` to the pane, `paneId: "own"`).
- **"New collection…" in the command row** (decision 28; the row went in
  Phase 9c) was `newCollection`: `collectionPaneFor` (an open one, else a column, else
  a row), then `desk:collection-new` with `{ paneId }`, which the pane
  answers by showing its list with the New collection form open and focus
  in Name (E190);
  Create shows the new one there. The pane registers its listener as it is
  built (DK6-10).
- **The list's "New collection…" opens its form in place** (E190; BVJ,
  2026-11-19, "like the sheets pane does"): a card under the button's row (the chooser's `desk-sheet__passage-form`), holding the name
  window's form (`nameForm`). The opener reads "Cancel," tinted, while
  it is open (E121; tinted since 2026-12-19), so Create is the one primary. The list is
  drawn again at every change, so the form's words live in the host's
  `listState` (`viewHost`) and a redraw keeps it open with them; Cancel,
  Escape or the opener forget them. Choosing rows puts it away
  (`box.shut`), keeping the words, and "New collection…" asked for while
  rows are chosen (the opener, or `desk:collection-new`) clears them
  first. **The name window stays** where there is
  no list: the pick window's "New collection…" and Rename….
- **Every change to the notebook draws it again** but a reading place's
  (`QUIET_KINDS`), so a passage added from the LIT pane appears at once,
  **save while a text or a heading is open to write in or a press is down
  in the pane** (E308, E314; `fromStore`, `drawHeld`): a draw takes every
  node out, so under a text it would drop the caret and end the browser's
  undo step (SH-39), and under a press take the button away before its
  click. The change waits, and is drawn once the words close or focus
  leaves them and their last save has landed (`textsSaved`), or the press
  ends. Closed words hold nothing (`writing()` asks for `contenteditable`).
  A new field that saves as the reader types in this pane joins
  `writing()`.
- **What it brings into view, the pane scrolls to, never the page**
  (E314; BVJ, 2026-12-09: “when a heading or text member is added at the
  end, only the pane has to scroll to bring it into view, not the whole
  screen”). At the page's top a pane's foot lies the header's height
  under the window's, and the browser counts that hidden strip as shown,
  so its reveals (`scrollIntoView`, the caret as the reader types, focus)
  stopped at the hidden foot and scrolled the page for the rest, as they
  did to clear the undo bar's room (the page's own
  `scroll-padding-bottom`, `desk.css`). `reveal-row.js` tells the pane
  where the window's usable foot is, as the pane's `scroll-padding-bottom`
  (`keepToWindow`, run on the pane's `focusin`, `keydown`, and
  `beforeinput`, and by `revealRow` before it reveals a row), and the
  list keeps room under its last member (`.desk-pane
  .collection-page__members`) so the pane can scroll that far. A new
  reveal in the pane goes through `revealRow` (the refresh's `reveal` and
  a drop's do). Test: `test/desk-collections-reveal.test.js`; what the
  browser then does is checked in headless Chrome only.
- **Its forms take the Sheets pane's card color** (E185; BVJ, 2026-11-19):
  `--desk-pane-card`, set by the one rule that sets it for the Sheets pane
  (`.desk-pane :is(.desk-sheet, .desk-collections, .desk-label-list)`), so what is drawn from
  the same classes looks the same in both panes: the New collection form. **A collection's items have no fill** (BVJ,
  2026-12-02; this file's "Every look is one the site already has"), and the list's rows are the kit's, as
  the Notebook's are, since NB-11.
- **The list chooses, then acts** (Phase 11e; NB-11, Q370;
  `SITE-FEATHERBOA.md`, "Select, then act"): its rows are options of one
  listbox (`div.desk-lists__rows`, named by the list's heading), chosen by
  `../choose-rows.js` over the Notebook's rules (`desk-choose.mjs`). A
  press chooses a collection (E286; BVJ, 2026-12-08), and Enter or a
  double-click opens it; Ctrl (⌘), Shift, Space, and Ctrl+A choose more,
  and Escape clears. While any are chosen, the head row's "New
  collection…" gives its place to `choiceBar`'s "N chosen," Open (one at a
  time), Delete…,
  Choose all, and Clear (`desk-list-choice.mjs`; Q437): Open filled, the
  rest tinted, Delete… in red words on the red tint (E327), as the
  sheets' list draws them.
  Delete…, or the
  Delete key (Backspace too; the row with focus chosen first if none is,
  E275), asks just above the first row chosen (`askDelete`'s `list`,
  `placeAsk`), Cancel first, then deletes them all in one `store.change`
  with the undo bar, focus going to the row `focusAfter` names, else "New
  collection…". **The choice lives in `listState.choice`**, since the pane
  is drawn again at every change; `show()` sets it back to none whenever
  the view changes, so a collection opened and left starts the list with
  none. Another tab's write while Delete… asks draws the list again and
  drops the question (accepted); the choice stays. A collection's own
  things keep their moves and Remove. Test:
  `test/desk-lists-choose-dom.test.js`.
- **The narrow rows** (decision 35) are a container query on
  `.desk-collections` (`deskCollection`, 26em of the pane's own type, so a
  larger text size turns them narrow sooner). Since E313 it holds no
  row's rule: a heading's and a member's buttons go above the name wherever
  the line can't hold both (`wrap-reverse`), at any width. Check a change
  at 280px in OpenDyslexic at Extra large.

Test: `test/desk-collections-pane.test.js`; a collection's place is in
`test/desk-study.test.js`.

## Dropping into a collection (E302)

**In a collection's place its list takes a drag from the Search tab or the
Notebook tab beside it** (BVJ, 2026-12-08, step 1 of E302;
`collection-drop.js`, `wireDrops`, wired by `collection-view.js` after
`wireMoves` on `.collection-page__members`). The drag holds an offer with
`members`, `{ recordIds, passages }` (`desk/drag-offers.js`;
`src/scripts/desk/sheets/CLAUDE.md`, "Parts a tab beside offers"), and the
list takes only such an offer, letting a sheet's parts alone pass by. What
to keep:

- **Where it lands is the order's.** In My order, before the row the green
  line shows (`.desk-sheet__drop`, following the pointer by the rows'
  midpoints, as a row's move does), so the collection becomes arranged
  there. In Bible order and By type, which place a member by its verses,
  the line shows where it will sit (`dropLanding`) and it is added at the
  end of My order, **the order kept**: a drop adds and doesn't arrange,
  where a move switches to My order (E212). With nothing new in a drag
  the line doesn't show.
- **Only what the collection doesn't show goes in** (`newFromDrop`): a
  record it holds as an item or a rule brings in, and a passage on verses
  it holds, are skipped, and the bar says “John 3:17 is in Advent
  already.” or how many were there already beside what went in.
- **One write**: `planDrop` (`desk-collections.mjs`, over `addDropped`)
  inside the view's `writePlan`, so the collection is read in the write's
  own transaction and one Ctrl+Z takes it back; the bar names one thing
  dragged alone (`addedName`, `passageReference`) with Undo and Open
  collection. A passage dropped without its comparison copy gets one there
  from `host.chapterText` (`withCopies`).
- **Focus stays where it was**, as a drop on a sheet leaves it in the tab,
  and the first row added is brought into view (`newIds`).
- **The Collection tab beside a sheet or the Notebook takes no drop**: it
  is for using a collection (this file's "The Collection tab beside a
  sheet").
- **A collection's name in Study's sidebar takes the same drop** (step 2;
  `../sidebar-drop.js`), among the three most recent, without the
  collection opening: `dropIntoCollection`, the write and the bar a place's
  drop goes through too, with no view and no `before`, so it goes in at the
  end of My order, the order kept.
- **Words selected in a LIT tab drag in too** (step 3; `lit-pane.js`,
  `selectionOffer` in `../drag-offers.js`), as the whole verses they touch,
  with no quote, saved to the Notebook as Save saves a selection (D13,
  decision 20; E324).

Tests: `test/desk-collections-drop.test.js` (the model),
`test/desk-e302-drag-dom.test.js` (the drags, the sidebar's too).

## The Collection tab beside a sheet (Phase 11e)

`collection-beside.js` (`createCollectionBeside`) is the collection in a
sheet's place (ST-38, ST-42 to ST-48; `SITE-FEATHERBOA.md`, "What each
place shows beside it"), mounted by `mountCollection` in `desk-panes.js`
with the tab's record as `getCollection`, and desk-page.js's `sheetHere`
(the place's sheet and its editor, null until drawn) and `showCollection`
(the collection's place). **The tab is for using the collection, and its
place for tending it** (ST-42, ST-48): it orders, removes, and renames
nothing, and a new command that changes the collection goes in the place.
It comes with the sheet's place (a sheet's collection), or by
"Collection…" in the pane beside, which asks which in the pick window
(queue Q312; `src/scripts/desk/sheets/CLAUDE.md`, "The Sheet tab beside a
sheet," says how "Sheet…" and it choose).

- **Its first line says how the two meet** (ST-43; queue Q363), “The
  collection this sheet is in” or “A collection this sheet isn’t in”
  (`LEDE_IN`, `LEDE_OUT`), over “Open Wilderness,” the place's link, a
  plain click opening it in this tab (`follow`).
- **Its rows are the collection's** (ST-44): `collectionRows`, in its own
  order, drawn as the Notebook's rows (the `.desk-nb__` rules in
  `desk-panes.css`), Bible order's “Sheets” and By type's groups as the
  Notebook's group headings, My order's headings as rows. A passage's words,
  and a saved passage's or a quoteless highlight's verses, are one plain line
  (`plainWords`, no verse numbers or footnote letters), cut at three lines.
  This sheet's row shows, unavailable: the arrows reach it, and nothing
  chooses or drags it.
- **Choosing is the Notebook's** (`desk-choose.mjs`; ST-45), its tick boxes
  and second click among it (E337), and moves no other tab. The foot bar is the Search tab's (`.desk-stab__pickbar`),
  “2 chosen · Clear · Add to sheet,” Add to sheet unavailable with its
  reason while the page's editor isn't there or the sheet is a newer
  format's. Choosing, the bar, a row's drag, and reading a passage's words
  are `src/scripts/desk/sheets/offer-rows.js`'s, which the Sheet tab
  shares (`src/scripts/desk/sheets/CLAUDE.md`, “Parts a tab beside
  offers”); the tab draws its rows and makes its offer.
- **What is chosen goes on through the page's editor** (ST-45, ST-46;
  `src/scripts/desk/sheets/CLAUDE.md`, “Parts a tab beside offers”): the
  tab hands it an offer whose parts `collectionSheetParts` makes, with
  `only` set to the rows taken, over the sheet as saved, in the editor's one
  change, so what the sheet holds goes on again, counted and said (`again`,
  E302; `src/scripts/desk/sheets/CLAUDE.md`, “Parts a tab beside
  offers”), and one undo takes them back. A note goes on headed “From my notes · Luke 3:8” (ST-47); another
  sheet as the Leader only line naming it (queue Q364), which the undo bar
  says, as it says what didn't fit. A row dragged takes the chosen rows when
  it is one of them, else itself alone.
- **It never takes a node out of the page while the reader types** (SH-39):
  the page's sheet saves as they type, so a change to it alone sets this
  sheet's row's name in place (`syncSelf`). Any other change draws the tab
  again 60 ms later, and a draw finding the same rows replaces only those
  whose words changed (`data-sig`).
- **Beside the Notebook it is the collection to look at** (E304; BVJ,
  2026-12-08): "All 128 in the Notebook" in a collection's place opens the
  Notebook's place with that collection's tab beside it, open
  (`env.showNotebook` in `desk-page.js` passes `bring`, which `openPlace`
  in `desk-study.mjs` reads), and "Collection…" is among what the
  Notebook's pane beside offers; a screen reader hears where it went and
  what came with it, with no bar (E309, Fable's pick 8). With no sheet in
  the place (`sheetHere` null when the tab is made) it has no first line,
  and `offerRows` is never made: no choosing, foot bar, or drag. "Open
  Wilderness" stays, the way back to tending it. The Notebook place keeps
  its own choosing (Q414), so the tab adds none. **A press on a row the
  Notebook lists shows it there** (E309, pick 3; `env.showInNotebook`,
  `showRecord` in `notebook-list.js`): a filter hiding it let go of, its
  page drawn, brought into view and ringed, focus going with it, choosing
  nothing. The row's control is a button over it (`.desk-beside__show`),
  one Tab stop for them all, the arrows moving among them; a passage, a
  heading, and a text have no row there and stay plain. Hairlines part
  the rows (pick 7), which have no fill to part them. "From Notebook" in
  Add ▾ is unchanged (a Notebook tab beside the collection, E177; pick 4),
  and the Notebook tab's chapter with nothing kept points on to "All N in
  the Notebook."

Test: `test/desk-collection-beside-dom.test.js`.

## A text (E308)

**A collection holds the reader's own words as a member, `text`** (BVJ,
2026-12-08: "the space to write in be a member of the collection, not a
new kind of record, and "Text" is fine for the new collection member";
the format's kind 12, `text`, for BDR to confirm): how to use what
follows, what to ask, anything to come back to. Its `html` is the sheets'
formatted text narrowed to `<p>`, `<br>`, `<strong>`, `<em>`, and `<u>`
(`collectionTextHtml`, `desk-collection-format.mjs`), at most 10,000
characters; `textMember`, `addText`, and `editText` all clean it, and
past the limit throw what `textTooLong` knows. Like a heading it shows in
My order only, unless it is kept with a passage or an item (this file's
"Orders and kept texts"). Five things to keep:

- **Its field is `textField`** (`collection-view.js`): the sheet editor's
  look (`.desk-rich-editor`, `.desk-rich`) with no toolbar, under the
  row's head (“Text,” its moves and ×, named by its first words,
  `textName`), saved 400 ms after the last key and at once as it closes
  or the page closes, each save one `editText` through `writeCollection`,
  so one undo step. **It is its words until pressed** (E314; BVJ,
  2026-12-09: the open box “feels unfinished … Can it respond like the
  heading?”): closed, it has no edge or fill, a field's edge under the
  pointer, and is one Tab stop (`tabIndex` 0, `aria-readonly`,
  `aria-keyshortcuts="Enter"`); a press, Enter, or F2 opens it
  (`contenteditable`, the caret where pressed), and Enter closes it,
  saving, while Shift+Enter makes a new paragraph; Escape and leaving
  close it too. **`editInPlace` does this for a text and a heading
  alike**, and sends `desk:words-closed` as they close: closed by a key,
  focus stays on the words when a key opened them, and leaves them when
  the pointer did.
- **A page that closes writes the words not yet saved** (E313), a text's
  and a heading's: a save reads the notebook first, which a closing page
  never gets back, so at `pagehide` each field's unsaved words
  (`flushes`, `{ save, unsaved }`) and each save still under way
  (`asked`, `saveField`) are made over the newest copy of the collection
  this tab knows (`knowCollection`: drawn, written, or read while the pane
  holds its draw) and written with `store.writeNow`, as a sheet's are
  (BA72, DI8-4). A page going into the back-forward cache just saves. A
  new field that saves as the reader types registers the same way.
- **Ctrl+B, Ctrl+I, and Ctrl+U (⌘ on a Mac) are the only formatting, and
  nothing says so** (BVJ: “maybe not even having clickable buttons for
  those things,” “and no explanation that it's possible”): no button, no
  hint, no tooltip, and the help page names the Text but not the keys.
  They are the browser's own commands, with `styleWithCSS` off so they
  write tags; a sheet's text part already had them (`sheet-text.js`).
- **A paste lands narrowed** (`pastedSheetHtml`, then
  `collectionTextHtml`, plain words as paragraphs and line breaks
  otherwise), joining the line when it is one paragraph. Open, Alt+Up and
  Alt+Down stay the field's, since moving the row would draw it again;
  closed, they move the row, as on any member.
- **The pane holds its draw while a text is open** (this file's "The
  Collections pane"): the field must never be replaced under the caret.
- **It is added at a seam** (the Add menu's Text) **or at the end** (“Add
  text” beside “Add heading”), empty and open, the caret in it
  (`opening`), with the undo bar's
  “Text added.” Not in Add ▾, as a heading isn't, since adding one makes
  My order. Beside a sheet or the Notebook it is a row, its words one
  plain line; onto a sheet it becomes a text part (the converter), on
  paper its words alone, and an empty one prints nothing.

Tests: `test/desk-collection-text.test.js` (the record, the model, the
merge, Markdown, the converter) and
`test/desk-collections-text-dom.test.js` (the field, the keys, paste, the
seam, the held draw).

## Orders and kept texts (E320)

BVJ's answer to BDR's #844 (2026-12-10; the format's kind 12, for BDR to
confirm): the orders stay views over one list, Recently added joins them, headings
and texts are in reach from every order, and a text can be kept with the
passage or item above it (BVJ: “so they always move together in different
sorting arrangements (and always stay visible)”). What to keep:

- **Four orders, My order first** (`ORDER_SHOWN` in
  `collection-view.js`; `COLLECTION_ORDERS` keeps the record's order of
  names). `createCollection` writes `order: "mine"`. **Recently added**
  (`newestFirst`, `whenAdded`) sorts by each member's `added`, a rule's
  record by the later of its rule's `added` and its own `created`, so a
  rule's record made an item (`ruleItem`, in `arrange` and
  `ruleToItems`) keeps the time it showed at and never jumps.
- **On screen the switch is “Sort by,” and the orders are Custom, Newest,
  Book, and Entry type, in that order** (`ORDER_NAMES`, `ORDER_SHOWN`; BVJ,
  2026-12-12, approving BDR's #861: “approve the four names,” then “Match
  iOS” for the order, which the Notebook's menu keeps too: Newest, then Book), as the apps' Notebook names its
  sorts, so a reader going between an app and Study meets one set of
  words. They replaced Your order, Bible order, By type, and Recently
  added. **“Newest” reverses BVJ's call of 2026-12-10** for BDR's earlier
  “Recently added” over “Newest” (CT-04, one name per thing: it sorts by
  when a thing came into the collection, and the Notebook's “Newest
  first” by when it was made); BVJ approved the apps' name with that
  flagged, and the help page says what it sorts by (“puts the last things
  you added first”). The record and the code keep `mine`, `bible`,
  `type`, and `newest`, and these docs and the format keep the names My
  order, Bible order, By type, and Recently added. The undo bar and the
  line under the switch say “sorted by Custom” (`nowCustom`, `intoMine`,
  `hiddenWords`). **The Notebook's menus take the same words** (BVJ, 2026-12-12: “We
  should have the wording match on the site”): “Sort by: Book ▾” or
  “Sort by: Newest ▾,” and the count “128 kept, sorted by Book”
  (`SORTS` in `desk-notebook.mjs`, `drawSortButton` in `list-menus.js`).
- **`added` is stamped by `collectionStamps`** (`stampAdded`): every new
  member of a type this code knows that has none gets the write's time, so
  no way in needs to remember it; one put back by an undo keeps its own
  (its id was there before). `itemMember` takes an `added` for a member
  made in another's place (the carry's replacement and a split's piece).
- **What another order doesn't show, a line says**: `collectionRows`
  returns `hidden`, the headings and loose texts My order holds (zeros in
  My order; a kept text shows, so it isn't counted), `hiddenWords` makes
  the sentence (“3 headings and a text show when sorted by Custom.”), and
  `hiddenLine` draws it under the order bar in the rule line's look, its
  “Custom” a `desk-item__stop` that sets the order.
- **“Add heading” and “Add text” are in every order** (`addOwn`): from
  another, at the end of My order, the order switched to it in the same
  write; while not arranged, My order first becomes the order on screen
  (`arrange`, as a move's), and the undo bar adds `intoMine`'s words
  (“Now sorted by Custom, starting from Book.” or “It shows when sorted
  by Custom.”). One undo takes back both.
- **A kept text is no row of its own**: `collectionRows` puts it in its
  host row's `kept` (each with `host`, the host's key), so `arrange`,
  `moveRow` and `moveShown` carry it with no code of their own, and
  `flatKept` lays a list of rows out flat, each kept text right after its
  host, for what lists rows plainly (the Collection tab beside, the
  converter). The view draws them inside the host's `li` in a nested list
  (`keptUnder`; `.collection-page__kept`), “Text · kept with John 3:16”
  in the kind line, with no grip and no moves. Alt+arrows on one move its
  host; neither a drag (`wireMoves`) nor a drop (`collection-drop.js`)
  treats it as a place.
- **The toggle is `keepButton`**: the kit's plain button with the link
  icon and its words, “Keep with Luke 4:16–21” (the link icon may not
  stand alone, `STANDALONE`), its state in `aria-pressed`, as Pin's
  (`src/scripts/desk/CLAUDE.md`, rule 23). It is on every kept text, and
  in My order on a loose text whose row above is a passage or an item
  (`keepCandidate`; a rule's record not held as an item has no member to
  keep with). Let go outside My order, the text leaves the screen, so
  focus goes on as a removed row's does (`neighbors`) and the bar says
  where it is.
- **Every write keeps a kept text right after its host** (`keepTogether`
  in `collectionStamps`), and `collectionEdited` reads a text's `with`,
  so keeping and letting go move `editedAt`. The highlight carry re-points
  a kept text to the member that took its host's place (`pointTo`).
- **On a sheet a kept text goes in its host's part group** (`landed` in
  `desk-collection-sheet.mjs`), so the two never part; a kept text chosen
  without its row (the Collection tab beside) is a part of its own.

Tests: `test/desk-collection-orders.test.js` (the model, the stamps, the
converter, the beside tab's rows) and
`test/desk-collections-orders-dom.test.js` (the switch, the line, the adds
from another order, the toggle, a kept text's moves).

## A collection on paper (Phase 11e)

**Print… in a collection's More in its place prints the collection
alone** (queue Q354; `collection-print.js`, which the pane loads by
`import()` when pressed, its host's `print(id)`), as a sheet's Print…
prints its copy (`src/scripts/desk/sheets/CLAUDE.md`, "The sheet's row"),
since a plain print from Study prints Study's page. Five things to keep:

- **The paper is the view drawn again**, `collectionView` with a host of
  its own: the pane's readers (so the words the place has read are the
  ones printed), a fresh view state (a form left open or a heading being
  renamed prints as it reads), `idSuffix` "print", the title an `h1`
  (`.collection-print__title`), `print: false`, and no ways to act. Its
  title's `data-collection-shown` is taken off, or the undo bar would think
  the collection is on the screen (E205). A new piece of the view needs
  nothing more, but a control in it must be hidden on paper.
- **It is a container on `<body>`, `.collection-print`, `aria-hidden`**,
  through `printLook("collection")` (`src/scripts/desk/CLAUDE.md`, rule 19):
  one desk print at a time, always taken away again. While the look is on,
  desk.css ("A collection on paper") lays it out off screen, so its rows
  are measured and its faces start loading, and on paper it is the only
  thing on the page. **On paper it leaves out every control, the order
  switch, the grips, the rules' lines, and the empty line**; each member is
  a block, its kind small and its reference kept with its words, and every
  passage and pinned footnote whole.
- **The page's head and foot are a Learn page's** (`printLearnCss`,
  `src/lib/print-head.mjs`): the collection's name at the top left, cut as
  a sheet's is (`paperHead`), and the credit line across the foot with no
  address, since a collection has none a reader of its paper could open.
  The credit line also ends the paper, for a browser that draws no
  page-margin boxes, as a chapter's print does.
- **It waits, but not for long**: for passages' words still being read (5
  seconds at most), then for the paper's faces (`desk/print-fonts.js`'s
  `paperFonts`, 2.5 seconds at most, which a sheet's Print… shares).
- **It says what went wrong**: a collection gone from the notebook ("This
  collection can't be printed here…") or a print that failed to start
  ("…Try again in a moment.") is a notice, never only the console.

Test: `test/desk-collections-pane.test.js`.

## Rules this step settled, and why

- **Every change goes through `planCollectionChange`** over the notebook read
  in the write's own transaction (as a sheet's do, BA129). An op returns the
  very same object when it changes nothing, so nothing is written and
  `modified` stays put. Every write drops `item` members whose record is gone
  for good (a tombstone alone); one in the trash or not synced yet is kept, so
  a restore puts it back. Pruning alone is never a write.
- **Limits: 1,000 members, 512 KB** (a sheet's), refused with words
  `collectionTooBig` knows. The proposal's 256 KB was too small for a thousand
  passages carrying their verses' words.
- **A passage is whole verses**: no `quote` is written; one that arrives with
  one keeps it and is shown as whole verses. Two passages on the same verses
  are never added (`planAddPassage` reports `again`).
- **Four orders**: My order (first in the switch, and where a new
  collection starts since E320), Bible order (sheets first under "Sheets,"
  then verses, a passage before a record on one verse, then what has no
  verse), By type, and Recently added (this file's "Orders and kept texts"). Moving,
  or adding a heading or a text, switches to My order; the other three
  never rewrite `members`. An unknown order is kept and shown as Bible order.
  **On screen it is “Custom”** (BVJ, 2026-12-12; this file's “Orders and
  kept texts”), and was “Your order” from Featherboa's Phase 11e (no “My,”
  CT-04; queue Q368); the record (D13, `order: "mine"`), the code, and
  these docs keep the name My order.
- **A row moves in every order** (E212; BVJ, 2026-11-20), by `moveShown`,
  which counts places in `shownRows` (the rows as drawn: Bible order's nested
  rows right after their passage, no group labels). Until the reader has
  arranged My order (`isArranged`: the record's `arranged`, which the first
  move or heading sets, or a heading), My order becomes the order on screen
  with the move made. Once arranged, the move is made in My order: up, just
  above the row it now sits above; down, just below the row it passed; the
  rest, headings included, stays. The flag is needed because `members` keeps
  the order things were added in, which looks just like an arrangement. A
  move from another order says so in the undo bar ("… moved. Now sorted by
  Custom, starting from Book." or "… moved. Now sorted by Custom."), since
  the view changes under it.
- **A move from another order keeps the row where it was on screen** (E213;
  BVJ, 2026-11-20: the jump to the top and the scroll back were
  "disorienting"). The whole list is drawn again in My order, so `moveTo`
  notes the row's top before the write (a drop: the marker's), and the
  host's `refresh` runs `drawn` the moment the new rows are in, before
  anything is awaited (the pane reads the store after drawing, and a frame
  would paint between). `keepAt` then scrolls the view's scroller (the pane's
  body, or the page) at once, never smoothly, so the row's top is where it
  was, and holds it there while the passages' words arrive and the store's
  own redraw lands (a `ResizeObserver` on `host.root`, for 1.5 s or until a
  wheel, touch, press or key). Only a row the page can't scroll to is brought
  just into view. A move within My order keeps E200's reveal.
- **What is added shows where the reader is looking** (E312; BVJ,
  2026-12-09: “adding to the bottom while the screen stays at the top is
  bad”). “Add heading” beside the order puts the heading at the end of My
  order, as Add ▾ and “Add text” put things, so the order builds from the
  top down (a heading at the top would put Week 2 above Week 1; a seam's
  Heading puts one anywhere). Its field then closes, and the new heading
  is brought into view with focus in its words, as a seam's Heading does
  (`writeHeading`, shared by both). A new way to add to a collection
  brings what it added into view.
- **A rule's records** show among everything in Bible order, under their
  kind by type, and at the end of My order until moved. Moving one (or moving a row
  past it) makes it an `item` there, since only a member keeps a place; it is
  still shown once and still tagged with its rule. Deleting a label a rule
  uses is to ask first (with the page); `rulesUsing` finds the rules, and
  `planLabelRulesToItems`, planned while the label still matches, turns them
  into items for the deletion's own write.
- **Rules by color and by marker** (Q415; BVJ, 2026-12-01; the format's
  kind 12, for BDR to confirm): `RULE_MATCHES` names each kind's field,
  `ruleMember` keeps that one, and `isKnownRule` knows the values
  (`COLORS`, `MARKERS`); any other rule is kept and matches nothing
  (principle 6). A note's marker is read as `currentMarker` reads it, and
  the plain note's is never offered (`markersToAdd`, `rulesFor`), since it
  would gather nearly every note. A rule that left out a highlight cut in
  two leaves out the new piece too (`carryHighlights`); a merge changes no
  `except`, so the survivor is in or out as it was. Every bar and line
  takes its words from `ruleWords`, `ruleAddedWords`, and
  `ruleStoppedWords`.
- **Two copies meet member by member** (collectionFormat 2; BVJ,
  2026-12-04, for the apps' 2.3; the format's kind 12, "When two copies
  meet," for BDR to confirm; `mergeCollection` in `desk-merge.mjs`, merge
  vectors version 10, the name's clock version 11, a phone's arrangement
  version 12,
  `test/desk-collection-merge.test.js`). Every change
  goes through `editRecord`, whose `collectionStamps`
  (`desk-collection-format.mjs`) puts the ids of the members it took out on
  `removed` and moves `editedAt` only for a change to the collection
  itself (`collectionEdited`: description, order, `arranged`,
  headings, the order of what it held, a member put anywhere but at the
  end). A rename moves `namedAt`, the name's own clock, instead (E316;
  BVJ, 2026-12-10), and every change writes it, so one from before the
  field gains it as it read (`namedTime`). So a new change to a
  collection needs nothing more, **but three rules are easy to break**:
  1. **An id on `removed` is never written as a member again**: anything
     put back gets a new id (`bringBack`, the history's `revived`), or
     another copy's list takes it out again.
  2. **A record brought back is an item**, never a rule's `except` alone,
     since the merge joins both copies' `except` and only an item takes a
     record off it.
  3. **Undo and redo hand the plan the live records** (`ctx.current`,
     `desk/history.js`), so `revived` lists the ids an earlier undo minted.
  `pruneMembers` lists what it drops. Known and accepted: an undone "Leave
  it out" of a record only a rule reached is lost to a copy that still
  leaves it out.
- **Names needn't differ**, so restoring from the trash never refuses.
- **"The five used most recently"** are the five changed last, by `modified`,
  as Add to sheet's are: adding writes the collection, so no key is kept.
- **The highlight carry**: when a highlight is absorbed, covered or split,
  `planHighlight` (given the notebook) rewrites the collections holding it in
  the same plan, so one undo reverts both. **A new color over part of a
  collected highlight joins it there** (E182; BVJ, 2026-11-19): the new mark
  goes in beside what is left (`joined`), after it, before it when only its
  right part is left, and between a split's two pieces, so no recolored word
  drops out. Erasing one outright is a plain deletion and leaves its
  collections alone, and an erase that trims one keeps what is left. **A
  member naming a highlight that changed id is replaced, not re-pointed**
  (BDR, 2026-12-09; BVJ, 2026-12-10): a new item in its place, the old id on
  `removed`, `editedAt` unmoved (`replaced`, which `editRecord` hands to
  `collectionStamps`), since a re-point made on the copy that doesn't lead
  is lost when two copies meet (`STUDY-DESK-FORMAT.md`, "When a highlight
  changes id"). An app that carries a highlight's change does the same.
- **Bulk deletes stay apart**: "Delete all notes, highlights, and bookmarks"
  and "Delete all sheets" take no collection; `planDeleteCollections` does.
- **Never a row** of the Notebook tab or place, nor counted there; a
  collection's change wakes no view of marks (`NO_CHAPTER_KINDS`).
- **Markdown lists collections for people and never reads them back**, like
  Places and Labels.
- **No tour of its own; two cards in the Study tour** (decision 22;
  BVJ, 2026-11-19: "don't build a separate tour for now," then, with the
  pane built, "Add to the desk tour"). "Collections" shows a Collections
  pane for the step (`showKind` in `desk-tour.js`, the Sheets card's way)
  and links the help page's "How collections work"; "Adding to a
  collection" opens the LIT pane's verse menu with its Save marked (E324),
  never pressed. Elsewhere the tours name collections where they meet them: the
  Notebook tour's "The verse menu," "This verse," and "The whole Notebook,
  and where it’s kept," the Study tour's command card ("New
  collection"), and the Sheets tour's "Your own words, and more" (a whole
  collection from "From my notes…"). Text in `desk-first-use.mjs`; a
  changed card keeps its id, so it is not offered again as new, while a
  new card is. Orders, headings, and the live rule are the help page's.
  Test: `test/desk-tour-collections.test.js`.

## Every look is one the site already has (decision 25)

BVJ, 2026-11-18, on the first mocks: no new color, toggle, menu, bar,
window, or button style. Each piece of the UI takes an existing class, and
a new button takes one of the kit's levels by name (`kit.css`, through
`scripts/kit-names.mjs`; `src/scripts/desk/sheets/CLAUDE.md`, "How the
Sheets look") rather than getting a rule of its own. Before writing a style for collections, find the
pattern it copies; if none fits, ask BVJ rather than drawing one. What the
second draft of the mocks takes from where:

- **The list**: the Sheets list's title row, its "New…" button and rows
  (`desk-sheet__*`); "‹ All collections" is the Sheets pane's top row's
  (`desk-sheet__top`). **Each view has one filled button** (E126's
  primary, now the kit's filled; BVJ, 2026-11-19, E169): "New collection…"
  on the list, as "New sheet…" is on the Sheets list, and "Add ▾" on one
  collection,
  whose heading forms' Add is tinted (BVJ, 2026-12-19: plain is for a
  tertiary button only), as is "Add to sheet…" beside it. Its menu is the desk's button
  menu (`desk/button-menu.js`, the sheet gap pill's, `desk-pane__menu`),
  its caret drawn small after the word (E177). The members are the
  desk's own rows (`record-rows.js`), each on a sheet (below), and group
  names are the notebook page's `.desk-np__h3` (E195).
- **A passage's words, and a saved passage's or a bookmark's verses** (E171; BVJ, 2026-11-19) are
  set as a scripture page sets them: `passageWords` (`sheets/sheet-lit.js`)
  hands over the chapter's own blocks, so paragraphs, poetry lines, italics
  and verse numbers stay and footnote letters go, drawn in a sheet passage's
  look (`.desk-sheet__words`). Study's page carries `#hbq-description` for
  the poetry, as /sheets does. A test's `passageText` may return plain text,
  drawn as one paragraph. Past three lines they are cut, with a pinned
  footnote's row and caret (`.desk-item__pin-row`, `.desk-item__more`, E118;
  open for the visit, by row key); a line clamp can't reach into
  paragraphs, so the cut is a height of `3lh` in `desk.css`, the last line
  faded while cut (`--cut`). A pinned footnote is cut the same way (`cutRow`,
  E199). Print always shows them whole. Test:
  `test/desk-collections-passage-words.test.js`.
- **Three new looks BVJ approved** (2026-11-20, from a new reader's
  walkthrough; STUDY-DESK-FIXES.md E192 to E207). Nothing else is new.
  1. **One row per record** (E192): each member is a
     `.collection-page__member`, a `.desk-item` with its hairline under it,
     and members of one kind in a row are one `ul.collection-page__run`.
     **It was a card, shaded and edged, until 2026-12-02**, to match the
     cards a sheet's parts were; those went to the sheet's white page in
     Featherboa's Phase 11a, and BVJ asked why the items were still shaded
     ("They shouldn't be"). The edge went with the fill, since it ran through
     the gap pill's word. A label and a heading stand 24px under the row
     before them and close over their own, in every order.
  2. **The sheet glyph** (E197): a page with a folded corner before
     "Sheet" in a kind line, as the Pin's thumbtack goes before "Pinned
     footnote" (`addKindGlyph` in `glyphs.js`), `aria-hidden`.
  3. **The membership wording** (E202) is chips since E254 and E255 ("Step
     4," above; "In Advent small group" and "In 2 collections" before), and
     the button is always "Add to collection…" (`ADD_WORDS`; "Collections…"
     until Featherboa's Checkpoint B, which named it for what it does).
- **Bible order nests** (E193; `nestRows`, `src/lib/desk-collection-nest.mjs`,
  whose header states the rule): a record wholly inside a collected passage
  lies in that passage's row, under its words; a smaller passage nests with
  its records beside it, one level deep; a partial overlap stands alone; of
  two passages that partly overlap, a record inside both goes under the first
  in Bible order. A nested bookmark, saved passage, or passage draws no words. By type and
  My order never nest.
- **My order's "Add"** is the sheet editor's gap pill
  (`.desk-sheet__after`, E196): above the first row and under each, one Tab
  stop, the arrows moving among them, as DK6-1 made the editor's. **Nothing
  runs through its word** (BVJ, 2026-12-02): the line is two, one either
  side of the pill, and a row's own hairline steps aside while it shows.
  **It opens a menu, as a sheet's does between parts** (E306; BVJ,
  2026-12-08), `gapLines`: Heading, Text (E308), Passage…, and Sheet…, each
  landing before the row after the seam (`before`, which `planAddItems`,
  `planAddPassage`, and `addText` take and `placeAdded` applies after the add, so the
  add's own rules, a passage there already or a full collection, come
  first). Passage… opens the Save window with this collection ticked and
  the seam's `before` (E324; this file's "Saving into a collection");
  Sheet… is `openAddSheet` with `before`. What Add ▾ adds by a
  rule or from the Notebook has no place to land and stays off the menu.
- **The title's `data-collection-shown`** tells `collectionLink` to leave
  "Open collection" off the undo bar while the collection is on screen
  (E205). It once keyed the page's column too (E207), which went with the
  page.
- **The order switch** is the kit's outlined row of choices
  (`.kit-segments`; Q398), over hidden radio buttons, its names one under
  another in a narrow pane. Sky never marks a toggle (E160).
- **Moving a row**, in any order (E212), is the sheet editor's head to drag
  (`desk-sheet__module-head`, its grip `desk-sheet__grip`) and a part's four
  moves (E305; `.desk-sheet__card-moves`, E290: Move to top, up, down, and
  to bottom, by `moveTarget`), not a menu. Focus after a move goes to the
  same move, else the nearest still usable (E291's rule; `nearestMoves`).
  A heading of My order drags by its
  line, its buttons and its words aside (E214, E313). **A row's moves and
  × show only while it is pointed at or holds focus** (E314; BVJ,
  2026-12-09: “it looks a little goofy having all those arrows all over
  the place”), as a footnote's Pin does (E82): hidden by opacity alone,
  so nothing moves and Tab and a screen reader still find them, at once
  (no fade), and kept shown where nothing hovers. A row's own: not for a
  row nested in it, nor while the pointer or focus is in its “Add” gap.
  The grip stays. In a narrow pane, where the buttons have a line above
  the name, that line stands blank until the row is pointed at (accepted:
  better than the row jumping).
- **A heading's line is one center line** (E214): its name (an `h3`) keeps
  none of a heading's margin, since the row centers each box with its
  margins, and its buttons are centered as a part's tools are. A heading
  that sat 8px above its grip and buttons is what that margin did. **Its
  buttons end the line at its right**, lined up with the members' (E313;
  the row takes a member's inset), and go above the name as a member's do.
  **They are a member's size** (E314; BVJ, 2026-12-09: the moves “don't
  line up with each other across members”): at the heading's own size
  their em-sized buttons were wider apart, so the heading's line sets
  them at the label size times `--sheet-ui`, as a member's head is.
- **A heading is renamed in its words** (E313; BVJ, 2026-12-09: “let's
  remove the Rename button on headings”): its `h3`
  (`.collection-page__heading-words`) is drawn as a heading, a field's
  3:1 edge under the pointer and the focus ring with focus, and opens as
  a text does (`editInPlace`, E314: a press, Enter, or F2; then
  `contenteditable="plaintext-only"` on a field's fill). Enter or leaving
  it saves and closes it (`editHeading`, with the undo bar's "Heading
  changed."); Escape puts back the words saved; emptied, it keeps its last
  words; a paste comes in as one line, each run of spaces one (`/\s+/g`);
  a page that closes first writes them (this file's "A text"). A pane
  holds its redraw while a heading is open, as it does for a text
  (`writing`, `collection-pane.js`), so a change elsewhere never drops
  what is being typed.
- **The rule's line** is a plain line with `.desk-item__stop` links; the
  two choices (a label's, a color's, a marker's) are `desk-setting` radios
  in the pick window.
- **The undo bar** is `showUndo`'s, with its `link`.
- **New collection, All collections, and the label's shortcut** are E154's
  pick window (`openPickWindow`, `desk-pick`), with `desk-editor__actions`
  (Cancel tinted, the save button filled). The list's New collection
  form (E190) is the Sheets chooser's card with the name window's fields
  inside, which take the size of the words around them on the field's fill.
  **Every field on the page is the kit's field**, the paper with a 3:1
  edge (E191 made them white, `--desk-field`, before the kit).
- **A row's "Add to collection…"** is the Label… popover's twin (`desk-labels`,
  `showPanel`); each rule group heads its boxes with that popover's
  `desk-labels__for` line (Q415). The saved passage's window's labels and
  groups are the same classes (`.desk-labels-boxes`, hidden until the
  notebook is read).

The name window (`name-window.js`) is a sibling of the pick window, not a
use of it (the pick window is a list picker): it shares `placePick` and
`claimPickSlot` from `pick-window.js` so only one of the two is ever open.
Every write in a collection's views goes through `store.change` with `planCollectionChange`
or `createCollection`, never straight to a record.

A button that matches its background is a sitewide problem (E159), fixed in
the classes, never with a collections-only rule.
