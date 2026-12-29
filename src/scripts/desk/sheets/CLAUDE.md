# The Sheets

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory. It governs the Sheets wherever they live: the client code here, the /sheets page (`src/pages/sheets.astro`, `src/styles/pages/sheets-page.css`), the paper's and present mode's stylesheets (`src/styles/sheet-copy.css`, `sheet-present.css`), the sheet rules in `src/lib/desk-sheet*.mjs`, `desk-present.mjs`, and the document and slide writers (`desk-doc-*.mjs`, `desk-slides*.mjs`).
> The Sheets are part of the Study Desk, so **`src/scripts/desk/CLAUDE.md` applies here too**
> (the stamp, the store, the records, the panes); read it unless it is already loaded.
> The headings keep the desk file's rule numbers, which STUDY-DESK.md and the
> audits cite; a bare "rule N" here means this file's heading, and "desk rule
> N" the desk file's.

The code moved here from `src/scripts/desk/` on 2026-11-08 (STUDY-DESK.md,
S12, step 0), so older records name the files without `sheets/`.

**Featherboa remade the Sheets** (`SITE-FEATHERBOA.md`, "Sheets"): the
editor is the page itself at the paper's proportions, a small bar with
"More formatting" replaces each part's toolbar (SH5-6), Edit and Preview
(E209) went with /sheets' own editor (Phase 13, SH-40), and the screen says
"Leader's copy" and "Participant's copy" (SH-21). **A sheet opens as a place
of its own on the Study page** (the desk's new name; `SITE-FEATHERBOA.md`,
"Study and its places"), not a tab in a desk pane: alone, its page at true
size; beside a pane of The LIT, Search, Notebook, a collection, or another
sheet, it scales down to 80% and then reflows.

**A sheet's faces are the site's** (Phase 11; SH-16 to SH-20, TY-11, OS-21,
SH-32; Q391). A sheet's fonts are its own two: the default (no
attribute), Source Sans 3, and `display`, Fraunces (BVJ, 2026-11-30: “It
doesn't make sense to have the fonts mismatched”), so every face on a sheet
is one the Sheets already set their own words and headings in. **The editor
offers no font** (BVJ, 2026-12-03, Q467: the Paragraph menu's Heading and
Subheading do that job); a stored `display` still draws, and Clear
formatting takes it off. The format keeps it, since its set only grows.
Inside a heading, no attribute is the heading's Fraunces. **`sans`, `handwriting`,
`serif`, and `atkinson` left the format's set** (`SPAN_STYLES`;
STUDY-DESK-FORMAT.md, "Formatted text"; the first two 2026-11-26, the others
2026-11-30, before any app had built sheets): the sanitizer drops each, so a
stored one (only the invited readers' sheets could hold one) shows in the
default face and the sheet's next edit writes it without (DI3-6). Nothing
migrates it, and `SHEET_FORMAT` didn't move for it. Literata, the serif Style offered
until then, left the site. On the screen a named font gives way to the
Display tray's face; on paper it prints as named.
**Paper takes the screen's faces, as a chapter's print does**
(`print.css`): Source Sans 3 for the words and everything small, Fraunces
for the title and every heading (h1 to h3). **Copy, the files, and the
slides name the same faces**: `DOC_FONTS` (`desk-sheet-doc.mjs`) and
`SLIDE_FONTS` (`desk-slides.mjs`), Greek in Source Sans 3 and Hebrew in
Noto Sans Hebrew among the words, both in Cardo in a heading or a title
(`scriptFont`), as `greek-hebrew-fonts.css` draws them; a leader's named
fonts never reach Copy or a file. Present mode sets its words in Source
Sans 3 and its titles in Fraunces (`.present-stage`, which the presenter's
previews share), and the slides' print view takes the same two tokens.

**Built so far: a sheet is drawn as its page** (Phase 11a; `sheet-editor.js`,
`desk-sheet-page.css`). Under the sheet's row, **the copies bar**: kit tabs,
"Leader’s copy" and "Participant’s copy" (which copy the page shows is the
editor's alone, never stored), with the template's name and the saved line at
its right. Then **the desk**, a tinted surface holding the editor's own
lines over the page, the app's notes and never the page's (in this order:
"Shared with you" on a shared sheet, the "what prints" notice, the answer
key's note while the key is on, and the template's description), **the
page**, the add row, and the License card. The page is white paper at the
reader's paper's
width, height, and margins (`PAPERS`, `lit-sheet-paper`, set on the desk as
`--sheet-paper-*`), its head (title, subtitle, the leader's line) and parts
set as they print, in print's points. The title's field takes the lines the
paper sets it on and holds one line of words (`title-field.js`). **The part
last focused or pressed is chosen** (`choose` in `sheet-cards.js`,
`data-chosen`): its green bar and
its controls line show, the line laid over the part above, never in the
flow, so choosing moves no words. **The controls line holds the part's own
settings**: a passage's All blanks and Footnotes floats (`floatTool` in
`part-cards.js`; `createPassageBody`'s `place` puts the boxes there; each
opens within what shows of the sheet, over its button where there is more
room, and closes on Escape, a press outside it, or focus leaving the part),
or, while the passage has no blanks, the line inviting one in All
blanks' place (E293; "A passage's blanks are made at its words," under
rule 18), a question's or a space's "Lines to write on," and Leader only
and the minutes, in a row of their own (`.desk-sheet__module-tools`).
**Leader only and the minutes are one group pinned to that row's last line
at its right end** (`.desk-sheet__part-own`, E293; BVJ, 2026-12-08: “pin
it to the bottom right of the bar”), whatever else the row holds. The row
is under the heading's row, which is the grip, the part's name, and at its end
its moves and Remove as one group (`.desk-sheet__card-moves`, E290; BVJ,
2026-12-08): Move to top, Move up, Move down, Move to bottom, Duplicate,
and ×, every part alike (E291, in place of the key terms box's “Move before
the reading” and “Move after the reading”), each a Lucide icon alone with
its tooltip; Duplicate (E310) is on every part but the key terms box and a
newer version's (rule 18).
A Leader only part carries a
"Leader only" tag where the leader's paper prints it, drawn with its dashed
rule in the margin as soon as the box is ticked (`setHead`, which a part's
own change calls through `settled`; E297), and **the
participant's copy leaves out Leader only parts, answers, and the leader's
line, and draws a blank as the line it prints as**. **What the paper prints
under and after the words, the page draws as the paper does** (Q345): a
passage's printing notes under its words (`noteItem`, `sheet-lit.js`), only
their letters left in the words, the boxes that choose them staying in its
Footnotes float; the key terms box as the paper's (`keyTermList`), its
boxes in a Terms float on its controls line; and the paper's foot
(`sheetFoot`). The paper, present mode, and the page draw each with the
same function. What one copy alone shows carries `data-for-copy`, and the
page's stylesheet hides the other copy's. **The page's text takes the
paper's own rules**: a part's text `desk-sheet-view.css`'s `.desk-rich`
(its line height and its paragraphs' and headings' spacing, never set again
in `desk-sheet-page.css`), a passage's words the paper's 1.45, a poem set in
1.5em, and the leader's words on the subtitle's line, as the paper prints
them. Measured against the paper's own layout on Letter, every heading,
paragraph, and item lies where the paper's does, to the pixel, and the breaks
match the PDFs on Letter and A4 (Q345), save near a place to type, which the
paper doesn't print: an empty answer (its label and box, about 62px), an
empty part's prompt, an empty subtitle on the participant's copy, and a
blank, drawn as a highlight. **A text part breaks between its lines where
the paper's does**, three at least on either side: on the page its editor
is in block flow, as the paper's text is, though desk.css draws it as a
flex column elsewhere, and a part showing its prompt or a heading's hint
moves whole (rule 19, "On a computer a sheet shows as pages"). **The page lies on its
desk by the record's rule** (Phase 11a, part 2; `sheet-page-layout.js`, the
rule in `src/lib/desk-sheet-page.mjs`): alone, true size wherever the desk
holds it, else reflowed; beside a pane, scaled down to 80% at most (CSS
zoom on the page, the controls line zoomed back), then reflowed. At true
size and scaled it is drawn as pages by `sheet-pages.js` (rule 19, "On a
computer a sheet shows as pages"), and **the part being typed in is held** (`data-held`:
its breaks taken out at the first editing key, laid out where it falls
until focus leaves), so no spacer moves under the caret. **An undo or a
redo takes every part's breaks out first** (`unpageForUndo`), since the
browser's undo reaches back into any part it typed in and finds its words
by the text nodes it typed into; the page is laid out again before the
next frame. **A part whose words all start the next page starts there
itself** (E292; BVJ, 2026-12-08): a spacer that would go before a box's
first block goes before the box, so no part leaves its space above, its
bar, or its controls line on the page before (`startNextPage`). **A spacer
that split a text node says so** (`data-split`), so
taking the spacers out joins only those words (`removeSpacers`, by
`normalize`, which keeps the caret and the editor's saved selection), and
a caret at a page's top goes back there when its line is split again
(`paginate`). **Nothing drawn while the reader types takes a node out of
the page** (SH-39): Chrome ends the undo step being typed whenever a page
removes a node, anywhere in it, even to put back the same words (changing a
text node's words in place, adding a node, or setting an attribute leaves it
open), so a redraw at each letter or each save made every letter an undo of
its own. Words drawn again while the reader may be typing (a toolbar's
label, the saved line, a hint) are set with `setWords` (`desk/dom.js`: words
that stand are left, a lone text node changed in place); the editor's draw
after each save sets only what changed (the Text size, which alone tells the
layout, the template's description, the leader's line); and typing lays the
pages out only when the held part's height changed (`heldUnmoved`), an
attribute set to the value it had laying out nothing. A new thing drawn
during typing keeps to this; `test/desk-sheet-typing-undo-dom.test.js`
holds the editor to it. One break is left, as found: typing slowly (keys
about half a second apart), Chrome starts a second undo step once, early,
after the first save, with no change of the page's found behind it, and a
plain editable box on the same page shows it too.

**The formatting bar** (Phase 11b; SH-10 to SH-15, ST-60; `sheet-text.js`,
`desk-sheet-page.css`) floats over the part whose words have the cursor, at
its left edge and `--space-1` above its controls line, out of the flow, so
showing it moves no words and it covers none of the part's own (it lies over
the part above's last lines; queue Q346). `roomForBar` (`sheet-cards.js`)
measures the controls line into the part's `--sheet-head-room`, on focus and
as the line's size changes, and on a scaled page the bar takes the page's
zoom back, as the line does. It is Bold, Italic, Link, Paragraph ▾, List ▾,
and More formatting ▾ (four columns and a foot), BVJ's whole set (SH-12), at
the kit's 36px, as the controls line's controls now are (Q343). Its status
line is its top row, so a message moves none of its buttons, and the link
form takes its place while open. Its menus hang inside it, sharing its zoom,
placed in its own pixels (`placeMenu`). **A menu going back to its button
gives the button focus before the menu leaves the page**: the bar shows
only while its editor holds focus or has a menu or the form open
(`desk.css`), so a menu removed first left Chrome's focus on the page, the
bar hidden, and the button unable to take focus. Every command first sends
`desk:rich-command`, which holds the part (`sheet-page-layout.js`), since
`execCommand` sends no `beforeinput`; what the bar changes in itself lays
nothing out, nor does a fade (`onBar`; `src/styles/CLAUDE.md`, "What is cut
off fades"). The sheet's row (Phase 11c) has a section of its
own, "The sheet's row"; where the rules below disagree with the page, the
page holds.

## The sheet's row

**In Study a sheet's commands are its row, `sheet-row.js`** (Phase 11c;
HD-21, SH-24, SH-25, ST-58; `SITE-FEATHERBOA.md`, "Study and its places"
and "Sheets"): ‹ ("All sheets," the way back to the list, as a new history
entry with focus on the sheet's row, E285; none on a sheet someone shared),
the sheet's name, then Print…, Share…, a filled Present, and More (⋯), each
acting in place. Print… prints the copy shown on the
reader's paper; Share… opens the Share dialog (`sheet-share-dialog.js`,
rule 21); Present opens present mode over Study (rule
20); and Share… and Present give focus back to their button when they
close. **More's lines are grouped**, not in the record's order: the files,
Copy, Save as ▸ (`SAVE_GROUPS`), Save as template (none on a template),
and Import sheet file (E287; BVJ, 2026-12-08); Show QR codes, and Add
answer key on the participant's copy; the Paper heading with US Letter and
A4, and Text size ▸ ("12 pt (standard)" to "18 pt (large print)"). They are `floatMenu`'s (`study-tabs.js`):
a switch or a choice keeps More open, an action closes it, and Escape, a
second press, or an action gives focus back to More. Seven things to know:

- **The editor's chunk stays light.** The copy, the files, present mode,
  the Share dialog, the two stylesheets, and the menu come by `import()`
  when first used, started when the pointer or focus reaches a command
  (`warm`, which also starts the commercial count);
  `test/desk-sheet-copy-style.test.js` holds them out of the editor's
  static graph.
- **A command goes out in three steps**: the commercial check first
  (`cleared(opener, verb)`, the `ask` of `createCommercialGate` in
  `commercial-confirm.js`; rule 19), then `ready` (a new sheet is written
  first; the tour's example mode writes nothing), then what it says,
  through `showNotice`.
  Print… draws `renderCopy` into `.sheet-copy-print` on `<body>`,
  `aria-hidden`, with the paper's `@page` rule last in the head, through
  `printLook("sheet")` (`src/scripts/desk/CLAUDE.md`, rule 19), and waits
  up to 2.5 seconds for its faces (`desk/print-fonts.js`, which a
  collection's Print… shares). Copy and Save as read a detached copy,
  since `readCopy` needs no layout.
- **The paper is the reader's** (`lit-sheet-paper`, `PAPER_KEY` in
  `desk-sheet-copy.mjs`, rule 19; the editor's `setPaper` lays the page out
  on it at once), and a sheet's More is its one control (All settings set
  it too from Q491 until that page retired, Q492). Print…'s description
  names the copy and the paper. **The Text size is the sheet's** (E101): a
  size picked shows chosen at once and holds once its save lands; a sheet
  made with a newer version of Study shows the line unavailable, "Made with
  a newer version of Study."
- **Show QR codes and Add answer key change the page as they change the
  paper** (Phase 11d; this file's "What the paper prints around the
  parts").
  The codes start on; the key starts off and is never remembered (E102),
  and while it is on its note (`keyNote`) stands on the desk above the
  page.
- **Save as template shows its reason beside it** (`keepShortWhy` in the
  editor, read as More opens) and is unavailable while its save is busy
  ("Save as template" under rule 18).
- **More closes when what it hangs from moves** (E179): a scroll of the
  page or of anything holding the row, never a scroll inside the sheet's
  desk.
- **A shared sheet's row** (`shared`; Phase 11d, SH-37, rule 21) has
  "Import into my Notebook," filled, where Share… and Present stand, busy
  (`aria-disabled`) while its save runs; Print… stays, More leaves out Add
  answer key and Text size, and nothing asks the commercial question,
  whose check is the sharer's.

Study's row is the editor's only one: /sheets' own editor, with its header
("‹ All sheets," Save as template, and Preview) and its size row, went in
Featherboa's Phase 13 (SH-40). The row has no "All sheets" and no "Open on
its own page": the sidebar's Sheets and the title row's "Sheets ▾" list the
others, and the row's commands act in place.

**"Import sheet file" opens a sheet someone sent as a file** (SH-25,
Phase 11d; `sheet-file.js`): the file's data line is the fragment a link
carries (`fragmentInFile`), so it opens as the link would, in the shared
place (rule 21), its sheet in a history entry of its own that Study pushes
(`setSharedOpener` in `desk-page.js`), so Back returns to where the
reader was; picked while a shared sheet shows, the place is made again for
it, as Back between two is. Its homes are All sheets' head, beside New
sheet (`my-sheets.js`, its problems under the head by `listProblem`),
More's first group, after Save as template (never on a shared sheet's
More, whose Import is the row's own), and a shared place with nothing to
show, which says a file's problem in a status line under it. Without an
opener, which only Study's page hands in, none of them is offered
(`canImportFile`).
The command must be pressed for the picker to open: a browser opens one
only from a press.

## What the paper prints around the parts

**Study's page draws a sheet's codes, its answer key, and the "what
prints" notice as /sheets drew them over its paper** (Phase 11d; SH-35;
`sheet-page-paper.js`, which the editor makes with Study's row). Each
comes from the paper's own function, so page and paper can't disagree,
loaded with `sheet-copy.js` by `import()` when first wanted, which keeps
the editor's chunk light (`test/desk-sheet-copy-style.test.js` reads the
borrowed functions' classes as the page's: `BORROWED`). The editor calls
its `draw` after each save and on either switch (`onShowing`), and
`copyChanged` when the copy shown changes.
- **A code** (`codeFigure`) stands under each chapter's first passage's
  reference, floated right in the card as the paper floats it under its
  heading, the card clearing it. Each copy has its own first passage
  (`chapterCodes` over each copy's parts), so a code only one copy prints
  carries `data-for-copy`.
- **The answer key** (`answerKeySection`) follows the page's foot, a child
  of the page, with `data-for-copy="participant"`, while Add answer key is
  on and a passage the participant's copy prints has a blank; its
  `break-before: page` starts it on a page of its own, and in reflow a
  dashed rule stands for the break.
- **The notice** is on the desk above the page (above the key's note and
  the template's description), the participant's copy's alone and never a
  shared sheet's (SH6-2): where a blank's words print again on that copy
  (`copyLeaks`, `leakSentence`), worked out half a second after the sheet
  holds still. It moves the page, so it changes through the layout's
  `keep` (`sheet-page-layout.js`), which holds the reader's place.
The page's layout also draws the paper's running head and foot in its
margins with its numbers (OS-21; rule 19's "Page numbers" bullet says how).
**Nothing it draws is taken out of the page while what it draws is
unchanged** (SH-39): a code or the key is remade only when its passages or
a switch change, the key's sheet name follows the title in place, and the
notice changes its words in place and hides the lines it no longer needs.
`test/desk-sheet-page-paper-dom.test.js` holds each to the paper's own.

## Parts a tab beside offers

**A tab beside the sheet puts parts on through the editor's
`putParts(offer, { before })`** (Phase 11e; ST-45, ST-46; the Collection
tab, `src/scripts/desk/collections/CLAUDE.md`, "The Collection tab beside
a sheet," and the Sheet tab, this file's "The Sheet tab beside a sheet";
and by a drag alone the Search tab's rows and the Notebook tab's, E302;
the Notebook's "Add to sheet…" makes the same offer, below).
An offer is `{ ready, parts(sheet, ready), said, none, done }`
(`sheet-offers.js`); one may also carry `members`, `{ recordIds, passages
}`, which a collection's list takes (`src/scripts/desk/collections/CLAUDE.md`,
"Dropping into a collection (E302)"), and the page takes only an offer
with `parts`. **The Search tab's and the Notebook tab's offer is
`desk/drag-offers.js`'s `dragOffer`**, one for both targets: its parts are
`collectionSheetParts` over a collection made up of what was dragged, so a
note or a bookmark goes on as the Collection tab puts it, and a highlight
as "From my notes…" puts it, the words it marks with no line naming its
color (`highlights: "words"`; BVJ, 2026-12-08: the two "should match");
`ready` reads the records and chapters only when a sheet asks. A Search
tab's checked row brings every checked row of its kind, as Select would
add them (`passagesFromVerses`, `passagesFromChapters`); any other goes
alone. Its parts are made inside the editor's one
`change`, over the sheet as saved, so its repeats are counted against what
the sheet holds then, and one Ctrl+Z takes them all back.
**Every way of adding to a sheet puts on what it holds already, and says
so** (BVJ, 2026-12-08, E302: “all the ways of adding should allow the add
but always note it if it's a duplicate,” and of collections, “sheets
only”; a collection still skips repeats, `src/scripts/desk/collections/CLAUDE.md`, “Dropping into a
collection (E302)”): a result's `again` counts the parts that repeat one
on the sheet (`collectionSheetParts`, `sheetParts`, `planAddPassages`
over `repeatsOn`, `selectionOffer`, “From my notes…”), and the bar's
words take `againNote` (`desk-sheet-add.mjs`: “One of them was on the
sheet already.”, “All of it…” after a collection's name), one passage
alone keeping Add to sheet's own (“… added again; it was already
there.”, `addedMessage`). A repeat is shown as well as heard: every `done`
shows the bar when `again > 0`. Within one add the converter still puts a
passage once and a line once under it, and a sheet keeps one key terms
box. A new way of adding counts and says its repeats the same way. With no `before` (a button) they
land after the part chosen on the page (`sheetCards.chosen()`), else at the
end; a drop gives `before`, the part they go before, or null for the end.
The last part added is chosen, so the next lands after it, and focus stays
in the tab; when none can go on, `offer.none` says why on the undo bar.
**A drag carries a token, never the parts** (`OFFER_TYPE`, `holdOffer`,
`takeOffer`), since a page reads a drag's data only at its drop, and it
sets no `text/plain`, so a drop anywhere else puts nothing down.
**`sheetCards.wireOffers(page)` hears it in the capture phase**,
registered before the page's layout (`sheet-page-layout.js`) and any
part's editor: it shows the green line a card's drag shows
(`.desk-sheet__drop`) and stops the drop there
(`stopImmediatePropagation`), so the layout never holds a part for it and
no part's words take it. A drag of anything else, or onto a page that
can't be changed, passes by. A new tab that offers parts uses the same
offer and token, never a drag of its own.
**A sheet's name in Study's sidebar takes the Search tab's and the
Notebook tab's offer too** (E302, step 2; `desk/sidebar-drop.js`), among
the three most recent, without the sheet opening: `offerToSheet`
(`offer-to-sheet.js`) makes the offer's parts in one `store.change` over the sheet as saved and puts them
where Add to sheet puts a passage (`passageInsertIndex`), and the bar names
the sheet (`said(result, name)`, `none(result, name)`) with Open sheet,
asking the sheet to bring them into view (`askReveal`). It takes only an
offer holding `members` as well, so a Collection or Sheet tab's offer,
which is for the page's own sheet, passes by.
**"Add to sheet…" on the rows chosen in the Notebook is that offer with
no drag** (E336; BVJ, 2026-12-28; `openAddRecordsToSheet`,
`offer-to-sheet.js`): a `dragOffer` of the entries in the list's order,
whatever order they were chosen in, written by `offerToSheet` on the sheet
picked in the pick window, so an entry goes on as a drag of it does and
says the same. "New sheet…" at that window's top asks for a title
(`openNameWindow`; `offerToNewSheet`), since entries chosen together have
no name of their own, as a collection or a search has; one alone starts it
as its reference. The rows stay chosen.
**Words selected in a LIT tab drag as `selectionOffer`** (E302, step 3;
`lit-pane.js`, the tab's text's `dragstart`), to the same three places.
What drags is what the selection panel acts on (`selection()` from
`attachVerseTools`); its part is the passage Add to sheet… makes of a
selection (`passageFromOffsets`, its `quote` the words), and its
`members` the whole verses they touch, as Add to collection… takes them.
**Words the sheet holds already (`samePassage`) go on again, as Add to
sheet… puts them** (BVJ, 2026-12-08): the result carries `again`, as
`planAddToSheet`'s does, and the bar says it in Add to sheet's words
(`addedMessage`'s), shown on the page's drop too (`done`), as every add says its repeats
(above).
The browser's own text still goes with the drag, and the selection panel
hides while it lasts (`html[data-desk-dragging]`, `desk-panes.css`), so a
panel lying over the page doesn't take the drop.

**Both tabs' rows are `offer-rows.js`'s.** A tab draws its rows in a
listbox, each a `rowShell` (`[role="option"]`, its key and `data-sig`, one
that can't be chosen `aria-disabled`) holding its words and `smallLine`,
as the Notebook's rows are, and `offerRows` wires the rest once for both:
choosing (`../choose-rows.js`, the Notebook's rules in `desk-choose.mjs`,
which Study's lists of sheets and collections choose by too, moving no other tab), the
foot bar "2 chosen · Clear · Add to sheet" (the Search tab's
`.desk-stab__pickbar`, at the pane's foot because in the tab row, at
320px, it cut off the open tab's name), and a row's drag (the chosen rows
when it is one of them, else itself alone). **Add is one write at a
time**: a press while its write runs does nothing, and meanwhile the
button is `aria-disabled` with no reason (NB8-8), else unavailable with
its reason (no sheet open, the sheet still opening, a newer format's, or
the tab's own `cannot`). **While any row is chosen, every row that can be
has a tick box** (BVJ, 2026-12-28, E337; `chooseRows`' `ticks`), as the
Notebook's do (E335): it adds the row or takes it away, a second click lets
go of a chosen row, and once several are chosen a click anywhere on a row
adds or takes away. The box is in every row from the first draw
(`rowTick`) and `data-choosing` on the list shows it, so choosing still
takes no node out of the page (SH-39). It stands at the start of the small
line, before the reference, since these rows keep no column for marks: a
box beside the words wrapped them anew and made rows taller at the first
click. A passage's words are read once
(`passageReader` over `readPassageWords`, which loads `sheet-lit.js` the
first time) and shown as one plain line (`plainWords`: no verse numbers
or footnote letters), the copy kept with it first. A new tab that offers
rows uses `offerRows`, never choosing of its own.

## The Sheet tab beside a sheet

`sheet-beside.js` (`createSheetBeside`) is another sheet in a sheet's
place (Phase 11e; ST-39, ST-67; `SITE-FEATHERBOA.md`, "What each place
shows beside it": "Another sheet is there to copy from"), mounted by
`mountSheet` in `desk-panes.js` with desk-page.js's `sheetHere` (the
place's sheet and its editor) and `openSheet` (a sheet's place). **It
copies and changes nothing**: the other sheet is edited in its own place,
which its first line links to, so no sheet is edited in two panes at once.

- **"Sheet…" opens it** (queue Q312), in a New tab beside a sheet
  and in More's "Open in this pane," as "Collection…" opens a collection
  (`chooseHere` in desk-page.js): the pick window (E154) lists the
  reader's sheets, newest change first, never the place's own or a
  template (`besideChoices`, `sidebar.js`), and the one picked opens in
  that pane, or comes forward where it is open already, its tab focused.
  The window opens under the control pressed and gives focus back to it;
  a pick made once the reader has gone to another place opens nothing.
- **Its first line** (queue Q366): "A sheet to copy from" (`LEDE`) over
  "Open “Echo study”," the other sheet's place, a plain click opening it
  in this tab and a modified one a new tab (`follow`, `desk/dom.js`).
- **Its rows are the other sheet's parts, in its order**, each cut to
  three lines: a passage's words as its card reads them (the part of the
  verse a quote names), a text part's heading run in before its words
  (`.desk-beside__lead`), a question's words, else an empty part's prompt
  or "No words yet." (`.desk-beside__none`). The small line names the part
  as the page does (`partKind`: the passage's reference, the kind, its
  blanks or lines, Leader only). A space to write, a key terms box, and a
  page break are their small line alone; a part of a type this version
  doesn't know shows, unavailable.
- **What is chosen goes on whole** (`sheetParts`,
  `src/lib/desk-sheet-from-sheet.mjs`): under new ids, in the other
  sheet's order, cleaned to the canonical form first (DI3-6), the other
  sheet read again at the press. A part the sheet holds already word for
  word goes on again and is counted (`partKey`, one for one; E302), one
  with no words of its own (a space, a page break, an empty part) never
  counted; a second key terms box never goes on; the sheet's limits are
  fitted as a collection's are. The undo bar says "2 parts added from
  “Echo study.”" and, seen as well as heard, what repeated and what
  didn't go on (`fromSheetSaid`, `fromSheetNone`).
- **In place of rows it says why**: the sheet gone from the notebook
  (`GONE`), the place's own sheet (`SELF`), a newer format's (`NEWER`),
  or no parts yet (`EMPTY`).
- **It never takes a node out of the page while the reader types**
  (SH-39): it hears only changes that name its own sheet (the place's
  sheet saves as the reader types), and a draw finding the same parts
  replaces only the rows whose part changed (`data-sig`).

Tests: `test/desk-sheet-beside-dom.test.js`,
`test/desk-sheet-from-sheet.test.js`.

## The sheet editor runs on `document.execCommand`

**The sheet editor runs on `document.execCommand`** (12 calls through
`sheet-text.js`'s `exec`; obsolete in the standards but shipped by every
engine). Decision for version 1: accept it. Output is re-sanitized to a
canonical form (`sheetHtmlForShow`) so engine differences don't reach the
record. **A stored sheet is valid only while its canonical form never
changes**, so `test/fixtures/sheet-text-golden.json` (`npm run
build:sheet-golden`) holds the sanitizer's output byte for byte, and
`planSheetChange` edits over `cleanSheetText(current)`, so a drift becomes a
one-time rewrite rather than a refusal (DI3-6). An import and an opened share
likewise sanitize a sheet before checking it (DI6-1). A replacement behind the `createSheetText` interface is a version 2
item; add a cross-browser golden-file test of the ten commands it calls before it.
**The browser keeps its own input; the page only holds the part first.** A
key holds the part at `keydown`, a composition at `compositionstart`, but an
input method's commit with no key (dictation, the emoji panel) only at its
`beforeinput`, after Chrome has counted where its caret goes: the characters
drawn before it, which taking the breaks out changes (a space that ended a
line before a break is drawn again). So the layout notes where such a
commit's words go in, as a live range, and on its `input` puts the caret
after them, only where they are there and it isn't (`noteCommit`,
`placeCommit` in `sheet-page-layout.js`). It moves the caret alone, so the
commit's words and the browser's undo of them stay the browser's; holding
after the commit instead would join away the text nodes that undo finds
them by. Taking the input in hand (`preventDefault`, then `execCommand`)
was the other way, and isn't needed for this. The slip shows only where a
break falls inside a part's words, as the page draws them (rule 19, "On a
computer a sheet shows as pages"); it was checked in installed Chrome over
CDP (`Input.insertText`, `Input.imeSetComposition`, Ctrl+Z and Ctrl+Y),
where it comes back with the rule stopped, and
`test/desk-sheet-page-layout-dom.test.js` plays the browser's part.
A menu's `close()` takes the menu out of `openMenu` before removing it:
removing the focused item fires blur, the editor's `focusout` closes menus
too, and in the other order a second `remove()` throws before `pick()` runs,
so the pick applies nothing (Audit 5, SH5-1); going back to its button, it
focuses the button before removing the menu (the formatting bar, above).
**A part's formatting bar shows only while its editor has focus**, or while
one of its menus or its link form is open, or while a mouse press that moved
focus away is still down (`desk-rich-editor--tools`; SH5-6, SH-13). On a
sheet's page it floats above the part, so clicking into a part moves no
words; a menu opens under its button, or above it where there is more room,
as tall as that room allows.

## How the Sheets look: the layers and the kit's buttons (E89, Featherboa)

**The list of sheets, the template chooser, and the editor are built from
layers, each a step apart from what it sits on** (BVJ, 2026-11-11: nothing
may be "the same color as the page background"). /desk's command row and
the panes' passage field and lock take the same looks. The tokens and the
reasoning are in "The desk's layers" in `desk.css`:
- **Card** (`--desk-card`, `--desk-card-edge`): the chooser, a form
  (`.desk-sheet__passage-form`, one inside a part included), and the
  two-tab question ("Continue here?"); a part on a sheet's page is set as
  it prints, with no card ("Built so far"). **In the Sheets pane, whose
  body keeps a pane's own color like every other pane's, the cards take
  `--desk-pane-card`**, a step darker (BVJ chose it from three mocks), as
  the Collections pane's do (E185); on a sheet's white page they are
  `#FAFAF8` (`desk-sheet-page.css`).
- **Field**: the kit's (`kit.css`), anything typed in or chosen from: the
  page's paper with a 3:1 edge (`--field-border`), in place of
  `--desk-field`'s white (E191), which stood 1.04:1 from the paper by day,
  so the edge is what makes a field, as before. The rich editor's text box
  keeps `--desk-field` in `desk.css`, but on a sheet's page, where every
  editor now is, a part's words have no box (Phase 11a) and its formatting
  bar floats above the part (Phase 11b).
The template's description and the License card are notices, not cards:
the “what prints” notice's tint and green rule (BVJ: keep them so). A new
part or form in these areas takes these tokens rather than
`--surface-raised`, `--surface-input` or a faint ink edge, and a note that
belongs to a control wraps with it in one group (the add row's
`.desk-sheet__add-pair`). `test/desk-audit8-f-css.test.js` holds the layers.

**Every button in the desk is the kit's** (Featherboa Phase 2, in place of
E126's four kinds), in every pane, on /sheets, and in the
rows the desk adds to /search: each takes one level by name in `kit.css`,
added with `node scripts/kit-names.mjs add <level> "<selector>"`, and a
component rule says only its size and place. **A new button takes a level,
never a look of its own.** `test/desk-buttons-css.test.js` holds the
inventory and that no desk rule paints a control.
1. **Filled**: the one main action, **at most one per pane or view**: the
   Sheets pane's New sheet, Add and Continue, /search's chooser's New sheet,
   the note editor's Save, the change notice's Keep, a tour's Next, "Start
   here" (the Notebook's and Study's sidebar's, NX-19), Study's empty
   state's "Take the tour" (AC-01), the lists' Open while rows are
   chosen (E286), when New sheet… and New collection… are put away, and
   (E327: **a view with a likeliest action fills it**) the Trash's Restore
   all, Manage labels' Add, and the Back up window's "Download full
   backup," which steps down to plain while a merge asks
   (`leadMerge`, `export-import.js`), so the merge's yes is the window's
   one filled button.
2. **Tinted**: the usual next step: the Search tab's “Add to sheet…” beside
   a sheet it names, every Pin (the reading pages' too), the Greek's Show sources, label
   and blank chips, the empty state's "Show me how," Study's empty state's
   two other ways (AC-01), the swatches' "All,"
   the LIT pane's way back (E168: queue Q19), whose arrow stays an
   arrow, since the bar's chevrons step a chapter, and the lists' other
   commands while rows are chosen (Duplicate, Add to collection…, Choose
   all, Clear; E286), and **every answer as likely as the one beside it**
   (BVJ, 2026-12-19: plain is for a tertiary button only, and likelihood
   sets the level, never the place in a row; `SITE-FEATHERBOA.md`,
   "Emphasis: four levels"): a Cancel beside its Save, Add, or yes,
   a window's or a bar's one answer, Try again, "Open a sheet file…," the
   commercial check's two, the Share dialog's Email… and "Save file."
3. **Plain**: an answer a level less likely than the others, and the
   commands of a tool surface, words or an icon with no box until pointed
   at (CT-23): the command row, a margin note's Edit, a Cancel less likely
   than the ways beside it (the Share dialog's, the link editor's beside
   Remove), the Layout window's
   actions, the steppers, and every close. E159 holds for tinted and
   filled only (CT-26).
4. **Danger**: every Delete, in red words, never filled; on the red tint
   (`kit-btn--danger-tinted`) where it is as likely as the answers beside
   it: a delete question's yes (`ask-in-place.js`), the lists' Delete…,
   and the Trash's Empty trash… (E327). Plain red words where it is a level
   less likely (the note editor's Delete, a row's Delete in Manage labels).
Rows (a menu's, a list's, the Print menu's choices), tabs (the panel's),
rows of choices (the Greek's Dictionary, a collection's order), fields,
and the color dots are the kit's too. A disabled button keeps its fill and edge and says so in its words, never by fading.
**Shape**: everything pressed has 6-pixel corners, chips included, and
only switches, color dots and the emblem are round (Featherboa, "Shapes,"
which changes E141): a Pin, the lock, and a margin note's circle are
rounded rectangles.
**`.desk-sheet__btn` takes the kit wherever it is**, inside a sheet or not
(a collection's place, a window, the search's add bar), with its size
from `desk-sheet-view.css`; a phone showing a shared
sheet draws the kit's classes themselves (Phase 11f; rule 21), and so does
present mode (Phase 11g; rule 20): every control on its strip and in the
presenter view is the kit's plain button, `present-btn` only naming them,
the touch strip's arrows and close the kit's icon alone. Don't give
it a look in either file: `desk-sheet-view.css` loads after `kit.css`, so
a rule there outranks the kit's names (E169 found the same when a scope
left buttons the color of the page).

## Rule 18: the Sheets pane

Part of desk rule 18 (phases 3c to 3g, /study); the rest of it, the panes
and the layout, is in `src/scripts/desk/CLAUDE.md`.

- **The sheet editor is `sheet-editor.js`, and the Sheets pane is
  `sheet-pane.js`, the editor in a pane** (3f; the pane is "Sheets", BVJ
  2026-11-08; split so another page can hold the editor, S12 part 1). **The editor knows nothing of panes**: its host
  hands in which sheet it shows (`getSheet`, `setSheet`; the pane's are the
  layout's `setPaneSheet`), an `idSuffix` for its element ids (the pane's id),
  `showPassage`, and `onSheetChange`, and it returns `sheet`, `persist`,
  `addPassage`, `newSheet` and `show` for the host to call. **It reads
  `getSheet()` once, for its first view**, so a host that puts a sheet in an
  editor already open calls `show(id)`; changing the layout alone left the
  pane on its list. **On /study a sheet is a place** (Phase 9d;
  `src/scripts/desk/CLAUDE.md`, rule 18): its own pane is this pane
  (`place-pane.js`), and another sheet beside it a tab (`mountSheet`,
  `desk-panes.js`); a sheet opened from its list opens that sheet's place.
  The editor's late answers check `destroyed`, since a place left closes it
  mid-load. **What only a pane has
  stays in `sheet-pane.js`**: the list of open panes behind `addTarget`,
  `onAddTarget` and `paneSheet` (the Search tab's Select, and the pane a
  pick of its sheet in the LIT tab's "Add to sheet" flyout goes through,
  never a one-press add, E172). Study's New sheet… calls the list's own
  pane's editor `newSheet` itself (`place-pane.js`'s `startNew`; Phase 11d).
  **Study's Search tab puts results on a sheet as /search's Select does**
  (Phase 9b2; SE-27, SE-28, Q79; `search-pane.js`): Select at the status
  line's right end, just over the results (E284), draws a box on each Scripture, Chapters, and Greek row,
  and a foot bar reads “3 chosen · Add to sheet… · Cancel.” While a Sheets
  pane shows a sheet (in a sheet's place), the bar names it first, “Add to
  ‘Faith’” (`addToNamedLabel`, the primary, from `addTarget`), with “Add
  to sheet…” tinted beside it. “Add to sheet…” opens the pick window
  (`openPickWindow`, E154; E167) with New sheet and every sheet
  `addableSheets` lists, as /search's chooser does. **The passages it put
  on a sheet already kept are brought into view where that sheet shows**
  (E298; BVJ, 2026-12-08): after its write the tab asks (`askReveal`,
  `sheet-reveal.js`, which imports nothing, so neither side imports the
  other), and the editor showing the sheet, opened for it or beside the
  search already, takes the ask once the parts are drawn (`revealAsked`,
  good for five seconds and taken once): the last is chosen, and the
  first's top goes a quarter of the way down what shows of the sheet
  unless it is above that already, in the sheet's own scroller, held
  there while the passages' words arrive (`holdInView`, three seconds or
  the reader's hand). A new sheet asks nothing. Another pane that puts
  parts on a sheet it doesn't show asks the same way. A press reads the
  target as “Add to sheet” does and writes in one `store.change`, and a
  new sheet opens as its own place (`showSheet`, Phase 9d), Back returning
  to the search. **Only checked results go** (E117; BVJ, 2026-11-12): with
  none checked a press adds nothing and says “Choose a result first,” and
  checks clear on a new query, on Cancel, and for a result the results no
  longer hold. The tab draws its own Select from the same rules
  (`desk-sheet-gather.mjs`), since /search's (`search-sheet.js`) serves
  one page on fixed ids (Q229). **The chapters by topic and the Greek's
  verses go the same way** (E166; BVJ, 2026-11-19: “full parity with the
  search page”): each kind keeps its own checks (`PICKS` in
  `search-pane.js`, /search's `KINDS`), a chapter going whole to its last
  verse (`verseCount`, so no fetch), and each new sheet named as /search
  names it (`commonLabel` for a topic, Greek: “…” for the word). A Greek
  verse matched twice has two rows and one check. A Greek row shows
  /search's card in short (E167): the parsing after the form, then three
  words of the Greek either side of the word on one line (`verseGreek`'s
  `around`). It shows no line of the LIT, whose start isn't the words
  rendering the Greek one (BVJ, 2026-11-19): its reference is drawn as a
  scripture link instead, and the row previews the verse on hover
  (`ref-preview.js`). A line showing the LIT words that render the Greek
  one waits for more of the alignment (alignment phase 1b, BVJ). An
  introduction among the topic's results has no box. Both find the
  chapters by topic with one function, `topicMatches` in `search-core.js`
  (a one-word query finds every topic holding it, and a row names those
  topics), so the two lists can't drift apart. A new group that can go on a
  sheet joins `PICKS` in the tab and `KINDS` on /search together. A new feature of the editor goes in
  `sheet-editor.js`, never in a host. **Its hosts are Study's**: the
  Sheets pane, and the shared place (`shared-sheet.js`, which shows a sheet
  through `showShared`; rule 21). /sheets' own list and editor
  (`sheet-page-list.js`, a card a sheet, E64; `sheet-page-edit.js`, with
  its "‹ All sheets" and Preview, E209) went in Featherboa's Phase 13
  (SH-40). **"New sheet…" opens the template
  chooser** (`templateChooser`, which `mySheetsList` draws under the
  list's head). While the chooser is open
  that button reads "Cancel," tinted, not the primary green (E121; tinted,
  not plain, since 2026-12-19; `showState` is its one state change). **The chooser holds no Cancel
  of its own** (E218; BVJ, 2026-11-21: "Pick one"; the top one stayed): that
  button is the only Cancel, and Escape closes the list too. **The editor's own list
  view is `my-sheets.js`** (Audit 6, LG6-2): `mySheetsList` and
  `templateChooser`, handed the editor's pieces as `listHost`; the editor
  keeps only clearing its sheet view first. **Study's list chooses rows,
  then acts** (Phase 11e; NB-11, Q370; `../choose-rows.js`, its commands,
  reasons and words `desk-list-choice.mjs`): one listbox of kit rows, the
  sheets newest first, then "Your templates" as a group of it. **A press
  chooses a row** (E286; BVJ, 2026-12-08: a press that opened gave no sign
  that Ctrl chose), and Enter or a double-click opens it; Ctrl (⌘), Shift,
  Space, and Ctrl+A choose more. While any are chosen, the head row's
  "Import sheet file" and "New sheet…" give their place to `choiceBar`'s "N
  chosen" (with "· Ctrl or Shift adds more" while one is, for the eye, where
  it adds no line to the row, which is as tall with the one as with the
  other; Q437), **Open** (one at a time: a browser opens one new tab a
  press, so more would fail unseen), Duplicate (one sheet), Add to collection… (sheets alone: `openAddRecords`), Delete…,
  Choose all (gone once every row is chosen), and Clear, an unavailable one
  `aria-disabled` with its reason described and said when pressed. **Open
  is filled and the rest tinted, Delete… in red words on the red tint**
  (BVJ, 2026-12-08, and 2026-12-19, E327; `levelOf`, `choose-rows.js`):
  with New sheet… put away, Open is the
  view's one filled button. Delete…,
  or the Delete key (Backspace too; the row with focus chosen first if none
  is, E275), asks just above the first row chosen (`askDelete`'s `list`,
  `placeAsk`, over `openAskInPlace`), Cancel first, and deletes them all in one
  `store.change`, focus then going to the row `focusAfter` names, else
  "New sheet…"; a failed write keeps the question. The choice lives in the
  list's closure, since the editor's list is drawn again only by
  `showList`. Choosing rows puts an open chooser away, and "New sheet…"
  asked for while rows are chosen clears them first (a wrapper on
  `chooser.toggle`, which the editor's `newSheet` and
  `showList({ chooser: true })` go through). Test:
  `test/desk-lists-choose-dom.test.js`. `my-sheets.js` imports nothing of
  the editor's (its `button` comes from `dom.js`, as every module's does),
  and no module imports `sheet-editor.js` for a helper, which keeps the
  editor out of an import cycle (LG8-6). **The passage form and "From my notes…" are
  `add-forms.js`** (LG6-2): they draw their choices and call back through
  `addHost`, so where a part goes and the change that adds it stay the
  editor's. **The add bar is `add-bar.js` and a card's body
  `part-cards.js`** (LG6-2; with the header's minutes and Leader only, given
  `cardHost`). **The card around the body is `sheet-cards.js`** (Audit 8,
  LG8-8): its Move and Remove, the gap's pill and its keys, dragging, and
  `draw`'s part that keeps the cards in line with the sheet without
  rebuilding one being typed in; what a move, a removal or the gap's menu
  does, and the sheet's header, title and add bar, stay in the editor.
  `TYPE_NAMES` and `headingOf` live there, so nothing imports the editor.
  **The two-tab question and the "Changed in another tab" line are
  `sheet-conflict.js`** (Audit 8, LG8-8; `askContinue`, `showConflict`,
  `clearConflict`), handed the editor's `content`, `idSuffix`, `change`,
  `opCtx` and `say`; when to ask and when to draw the line stay the
  editor's. **A sheet is changed over the record as read** in one
  `store.change` (`planSheetChange` in `desk-sheets.mjs`; the store's rules
  are `src/scripts/desk/CLAUDE.md`, rule 11), never over a copy a pane or /search holds, which
  another tab may have saved past (BA129, BA130); the Sheets pane's `sheet`
  moves only once a save lands, so a failed one leaves it on the saved copy
  (BA128), though each save's transaction opens when the change is asked
  for, so saves land in order. **A closing page keeps its last typing**
  (BA72): a tab going hidden only starts the ordinary saves, and on
  `pagehide` the pane
  writes what hasn't landed, applied to the newest copy it has heard of
  (its own, or one another tab saved: a change message carries a saved
  sheet whole, and `refresh` reads it too; Audit 8, DI8-4), through
  `store.writeNow` (`src/scripts/desk/CLAUDE.md`, rule 11), since a read-then-write save made while
  a page closes is lost. One race remains and is accepted (BVJ,
  2026-11-10): a part another tab saved in the instant before this one
  closes, whose message hasn't arrived, can be written over at close.
  **Every change stamps what it changed, for the merge** (E319;
  `sheetStamps` in `desk-sheet-format.mjs`, which `createRecord` and
  `editRecord` call, so no caller passes a time): a part's `editedAt`, the
  sheet's `arrangedAt` for the order, its `editedAt` for its own fields,
  `commercialAt` for the commercial box, and `removed` for the parts taken
  out. A passage's first `verseCopy` moves nothing. So **a sheet is written
  through `editRecord`, never a spread**, or a merge with another device's
  copy takes that copy's part. Two copies merge part by part (`mergeSheet`
  in `desk-merge.mjs`; `STUDY-DESK-FORMAT.md`, "When two copies meet"). An
  undo that brings a removed part back gives it a new id (`revivedSheet`,
  `desk-history.mjs`), and a share carries no stamp: the sheet saved from
  one is stamped as new.
  **Two tabs on one sheet**
  (S12, part 4; BVJ, 2026-11-08; rules in `src/lib/desk-sheet-tabs.mjs`,
  page side `sheet-tabs.js`): every change is planned over the record as
  read (BA129), so edits to different parts in two tabs both keep, and each
  tab redraws what the other saved. **A part the reader is typing in is
  never redrawn**, field by field (`movedUnderReader`, Audit 8 SH8-2): a
  field whose saved text moved and that the reader isn't in loads the other
  tab's text at once; only the field being typed in keeps the reader's words,
  and then `showConflict` puts a line under the part: "Changed
  in another tab." ("…another Sheets pane." when the store's notice came
  from this tab), with "Show that version" (loads it and writes it again,
  since this tab's typing may already have saved over it) and "Keep mine"
  (writes only the fields that differ from the other version, `keptFields`,
  so a field the reader never touched isn't reverted). Only cards
  whose instance carries `fields` (text and question) get it. **Opening a
  sheet asks first when another tab is editing it** (`openSheet`): it sends
  `who` on one BroadcastChannel and waits `ASK_WAIT_MS` for a `here` from a
  tab whose editor shows that sheet (`addEditor`); with one, it shows "This
  sheet is already open in another tab. Continue here?" in place of the
  editor. Cancel goes to the editor's list, focus on the sheet's row
  (`toList`), which in Study's place makes the place the list's, as a
  sheet gone does (Q352). There is no heartbeat: nothing is
  remembered between questions, so a crashed or frozen tab only fails to
  answer, and a tab printing or presenting holds no editor and never answers.
  A new sheet (a draft, a duplicate) has nobody to ask. Two tabs opening one
  sheet at the same moment ask each other (a tab still asking answers `here`
  marked `asking`), and of two that heard each other only the larger id asks
  (DI8-8). The editor's formatted text is in `desk/sheets/sheet-text.js`
  (a paste or a drop is read by `pastedSheetHtml`, which keeps what
  Google Docs, Word and web pages mean; BA68, BA71, BA73; how a client
  reads a paste isn't in the format)
  and what it knows about the LIT (3h: blanks, the footnote picker,
  the key terms box and the license card) in `desk/sheets/sheet-lit.js`,
  whose rules are `src/lib/desk-sheet-lit.mjs`. A passage's Blanks list
  has one row for each glossary term's blanks that share a traditional word
  (one hint select, one ×) and one row per other blank, in order of first
  occurrence; a blank that no longer prints or whose words changed keeps
  its own row with its notice (`groupBlanks`, SH5-9). **A “traditionally …”
  hint is the word for the Greek word the blank renders, not its entry's
  for every blank** (E85; BVJ, 2026-11-11): “trusted” is hinted
  “traditionally ‘believe,’” though its entry is Faith, so a term blanked on
  two words of its family has a row for each. The words are `LEMMA_WORDS`
  and the rule is `src/lib/term-words.mjs`, both shared with the term
  lens's card (`src/data/alignment/CLAUDE.md`, the term lens's rule 7), so
  a sheet and the page can't name different words. Where a verse holds two
  family words whose traditional words differ, `hint: "traditional"` prints
  nothing, a new blank there starts with no hint, and its menu offers each
  word; the one picked is stored as a custom hint, since the format has
  nowhere else to say which. Such a blank keeps a row of its own, because
  two in one verse can render different words (“just” and “justness” in
  Romans 4:5). “My own hint…” starts from the traditional word, selected,
  because that word is a dictionary form and no claim about the verse. The
  Key terms box lists every word of the family its passages' verses hold
  (`collectKeyTerms`), each quoted as a hint's word is, the comma before
  the Greek inside the last quote (“traditionally ‘faith’ / ‘believe,’
  pistis / pisteuo”; E294): `traditionalWords` makes those words for
  `keyTermLine`, the box (`keyTermList`) and its list of terms to leave
  out, so a new place that names a term's traditional words uses it too.
  The give-away checks read any of a blank's
  possible words (`blankWords`' `telltale`, alternatives joined by “ / ”,
  which `findLeaks` reads one by one). The entry's own word still tells (`blankWords`' `also`,
  "faith" beside "believe"), a phrase tells by its own word and never by
  the verb that carries it (`tellingForms`, `tellingText`: "mercy" for
  "have mercy"), and a footnote's flag names the word the note uses
  (`flaggedWord`). A stored traditional hint on a verse with a choice shows
  a line in its row saying why nothing prints; the word picked is read back
  by `pickedChoice` (the menu shows it chosen, present mode's `blankCover`
  covers the blank with it). A new blank whose traditional word is the
  blanked word itself ("faithful," "demon") starts with no hint, which
  would be the answer (`startingHint`, `hintIsAnswer`); its menu still
  offers the word, and the participant's Key terms box leaves that word
  out beside its blank (`keyTermsForCopy`). **A word on the checks' common
  list tells only where it is cited** (E85; `commonTells` in
  `desk-sheet-lit.mjs`): “just” and “very being” are renderings, so a
  footnote gives such a blank away where it sets the word in quotation
  marks (“Or ‘is just’”) and not where it says it in passing (255 notes say
  “not just” or “just as”), and the participant's Key terms box leaves such
  a rendering blank beside a blank that is it or a form of it
  (`blanksToldByRendering`). A common word that only carries a blank's
  telling word (“with” in “cooperate with”) tells nothing. A flagged note
  is left out until the leader decides, so widen this only after running
  it over every footnote. **A blank comes off two ways** (E65, E293): the
  × on its row in All blanks, and its menu's "Remove blank" (or, for a key
  term's, "Remove both," "Remove all N," and "Remove this one").
  **The free-text part
  is "Text"** everywhere (E66). When a redraw
  removes the control that had focus, focus goes to one that is always
  drawn (the menu's first control while it is open, the list's heading
  after a row goes, else the passage's words), never to the page
  (`restoreFocus`, SH5-10). A footnote
  gives a blank away by using its words or by naming a traditional
  word the blank's hint doesn't show (`blankWords`' `telltale`; SH5-16,
  BVJ 2026-11-08), and the flag's sentence names that word. A page
  break's card has no Leader only box (SH5-17): a break is on both
  versions, though the format still allows the field. **Choosing the words to blank**
  (BVJ, 2026-11-09): the keyboard's word cursor (`armWordCursor`, DK-1) moves
  by word with Left and Right and by line with Up and Down (`wordOnLine`,
  `desk-sheet-lit.mjs`: the word on the next line nearest the column the run of
  presses began at, read from the words' drawn boxes, so it needs a layout
  engine and is tested with plain boxes). A click puts the cursor on the word
  under the pointer (`wordAtPoint`; Shift extends), or the nearest within
  half a word's height (`reachOf`; E295), so a click in the empty end of a
  short line, or under the last, chooses nothing; a double-click or a drag
  leaves the browser's own selection, snapped out to whole words on mouse-up
  (`wordsTouching`). **Either way the keyboard carries on from there**: its
  first arrow, Enter or Escape turns the selection into the cursor
  (`selectedWords`) and drops the selection.
  **A passage's blanks are made at its words** (E293; BVJ, 2026-12-08,
  in place of the controls line's Blank and Unblank): a click on a word,
  a drag or double-click across words, or Enter or Space on the cursor
  opens the blank menu there (`blank-menu.js`, `createBlankMenu`: a
  dialog in the passage, above the words' first line or under their last,
  kept to `roomAround`, closing on Escape, a press outside it and the
  words, or focus leaving both; zoomed back on a scaled page as the
  controls line is). **While it is open a plain click on the words only
  closes it** (E295; BVJ, 2026-12-08: “Just the other words for blanking
  should be exempt”): it chooses nothing, Shift and a click, a drag, or a
  double-click still choose, and a press anywhere else closes the menu and
  goes on to the button or link it pressed. **A float or menu that closes
  when focus leaves takes focus itself** (`tabIndex = -1`; E295): a press
  on its words, not a control, focuses the nearest box around that takes
  focus, the pane, outside the part, which closed it once focus had been
  on one of its controls; a new one does the same. `choose` picks its
  kind: a blank's menu where the words touch a blank (its title, the hint
  controls, and Remove), a key term's where they are exactly an unblanked
  use of one (`chooseWord`
  picks the term under a click only while the outlines show), else the
  words' own ("Blank," with a note where they reach a blank, which they
  then join, `blankRun`). Every menu shows a preview, "On the
  Participant’s copy:", the gap as `blankElement` prints it for that copy
  with its hint, between up to four words either side, so the leader sees
  what the group will see before choosing; a hint changed in the menu
  redraws it (`setHint`). A key term's menu offers "Blank both" or "Blank
  all N" with "Blank this one," and a new blank of a term starts from the
  hint its other blanks share (`startFields`). A mouse opens a menu
  without moving focus into it, so a press on the words goes on choosing;
  a key moves focus to its first control. **Key terms are outlined** in
  the chosen passage (`markTerms`, wrapping each unblanked use in
  `.desk-sheet__term-use` with `data-term`; a dashed green outline drawn
  under `[data-chosen]` in `desk-sheet-page.css`), and "Outline key
  terms," a switch at the foot of All blanks, turns them off in every
  passage for the visit (`setOutlineTerms`, in memory only; a passage
  being typed in redraws after). **While a passage has no blanks its
  controls line invites one** (E293: BVJ, “it assumes the user knows how
  it works without inviting them into it first”): one sentence and "Try
  a key term," which opens the first unblanked term's menu (focus into it
  from a key, not from a click), in All blanks' place; "All blanks (N)"
  shows once there is one, and a row's words there
  (`.desk-sheet__blank-go`) open that blank's menu at the passage.
  **A part is added
  between parts from the gap between them** (BVJ, 2026-11-08): pointing
  at the space under a card (or the keyboard: the pills are one Tab stop,
  up and down arrows, Home and End move between them; DK6-1) shows a line across it with
  an "Add" pill, lying over the cards so it takes no room
  (`.desk-sheet__after`, hung from the card above; shown on hover, while
  its menu is open, or on `:focus-visible`, never plain `:focus-within`,
  since the form's × and the menu's Escape hand focus back to the pill
  and a mouse user saw it stay until the next click), and the pill's menu
  adds the chosen part right after that card (`addPart(type, after)`), so
  a long sheet needn't be scrolled to its end. The pill's menu is
  `desk/sheets/insert-menu.js` (Audit 6, LG6-2; `openInsertMenu`, with
  `insertItems` and `insertMenuPlace` pure and tested; since E177 it wraps
  `desk/button-menu.js`, which a collection's "Add ▾" shares), which takes the
  pill, the card's name, whether the sheet has a key terms box, and
  `onPick`/`onClose`; what a pick does stays in `sheet-editor.js`. (A "+" in
  the card's header read as acting on that card, not the gap.) "Passage…" opens the passage form under the card
  (`openInlinePassage`), never the bar's at the sheet's end, which looked
  like a glitch; each passage it adds goes after the card and then after
  the one just added (`addPassage`'s `target`), and the form is put back
  on its card after a redraw (`insertForm`). The bar's own buttons add
  after the part last worked in, else at the end. **Duplicate copies one
  sheet** (BVJ, 2026-11-04; `duplicateSheet` in `desk-sheets.mjs`): a
  command of Study's list on the one sheet chosen (NB-11). The same parts
  under fresh ids, "<title> (copy)" (cut to the title limit), everything
  else kept (a passage's `verseCopy` carries, so the copy is still checked
  against the wording it was made on), and the copy opens with focus in its
  title. It reads the sheet from the store at the press. A template or a
  sheet of a newer format isn't copied: Duplicate is unavailable with its
  reason (`sheetCommandsFor`, `desk-list-choice.mjs`). **Duplicate on a
  part copies that part** (E310; BVJ, 2026-12-08: repetition “for
  liturgical or didactic effect”; `duplicateModule` in `desk-sheets.mjs`):
  Lucide's `copy-plus` (`duplicate` in `icons.mjs`, never Copy's
  clipboard) in the part's moves, before ×, alone with its tooltip as the
  arrows are (BVJ's exception to the icons that may stand alone, E291).
  The copy is every field of the part (its words, a passage's blanks,
  hints, footnote choices and `verseCopy`, Leader only, the minutes, the
  lines) under a new id, right after it, in one `change` over the sheet as
  read, so one Ctrl+Z or the undo bar's Undo takes it back (“A copy of
  Opening added after it.”), focus going back to the original's Duplicate:
  **focus in a part a redraw takes away goes to the same control of the
  part before it** (after it, for the first; else the empty sheet's line;
  `keepFocusNear`, `sheet-cards.js`), never to the page, whatever took it
  (an undo, another tab). A blank's id is unique only within its
  passage, so the copy's keep theirs. The copy is chosen and brought into
  view, and focus goes to its own Duplicate, as a move keeps focus on the
  button pressed, so a second press makes a third. **Never on the key
  terms box** (a sheet holds one) **nor a part of a type this version
  doesn't know** (principle 6; `copiesPart`), and none on a sheet read
  only. On a full sheet (`SHEET_LIMITS.modules`) it is `aria-disabled`
  with its reason described and in its tooltip (`duplicateWhy`), and a
  press writes nothing and shows and says it beside Saved. No keyboard
  shortcut (BVJ, 2026-12-08): Ctrl+D is the browser's bookmark, and the
  button is in the part's Tab order. Collections have none: a collection
  is a reference, not a presentation (BVJ). Test:
  `test/desk-e310-dom-sheet-part-duplicate.test.js`. **"Save as
  template" is the sheet's own, with its other commands** (Audit 5, D
  #1; `templateFromSheet`; E208, BVJ 2026-11-20, moved from the list's
  rows): More's last line, after a rule ("The sheet's row"), and none on a
  template or a shared sheet. **Never at the sheet's foot**, which BVJ
  declined as too easily missed. It is unavailable with its reason (a
  newer format, the tour's example sheet, passages alone): More reads
  `keepShortWhy` as it opens, so adding a part makes it usable;
  a press saves waiting typing first, makes the template from the sheet as
  stored, keeps the sheet open, and says so in the undo bar. It writes a
  sheet record with `isTemplate: true` and no passages: listed apart as
  "Your templates", offered in New sheet, and kept off every other list of
  sheets (`isOwnTemplate`); a new list of sheets must filter it too.
- **A sheet's passages come from the live text** (format rule 1):
  `src/lib/desk-sheet-passages.mjs` makes one from a verse menu, a
  selection or a notebook record, and finds its words in today's
  chapter; the pane draws them from the chapter's fetched page. A
  passage's blanks, footnote choices and key terms are worked out the
  same way, in that chapter's anchor text, with the term lens's marks
  turned into offsets (`termMarkOffsets`), so nothing about the text
  is stored but the words a blank covers. "Add to
  sheet" reaches the LIT pane's menus through `lit:panel-actions`, as
  Study's other actions do (`desk/actions.js`), reading `book`, `chapter`
  and `textFor` from the detail. Which sheet a Sheets pane shows is `sheet`
  on its pane in the layout (`setPaneSheet`).

## The ways in (S12, part 2)

Where a reader is when they want a sheet (BVJ, 2026-11-08, decisions 3 and 4).
The header's Study group is part 3's, built with header C.

- **"Add to sheet ▸" on a chapter page and in /desk's LIT pane**
  (`sheet-add.js`, rules in `src/lib/desk-sheet-add.mjs`): after Add bookmark
  in the verse menu and the selection panel, in Chapter View and the LIT pane
  (`d.view` "study" or "desk"; the LIT pane since E170, BVJ 2026-11-19).
  **It is Add to collection's twin, and no add is one press** (E172; BVJ,
  2026-11-19: "It should match what we did with collections"): the row never
  names a sheet or splits, whatever a Sheets pane shows, since one press can
  put a passage on the wrong sheet unseen (D13's decision 17). Don't bring
  back "Add to “…”" or a remembered pick. In the LIT pane a pick of the sheet
  a Sheets pane shows goes through that pane's editor (`paneSheet`, which
  desk-page.js hands `initActions`), so the passage appears in the pane. It
  lists the five sheets changed last (`addMenuSheets`: no templates, newer
  formats or full sheets; the pane's sheet is not lifted) and "New sheet…",
  which opens collections' name window (`name-window.js`), the title starting
  as the passage's reference; Create makes a blank sheet holding the passage
  (`newSheetWithPassage`), Cancel nothing. The
  list is read once and again after a sheet changes (`store.byKind`), so the
  row draws at once; a finger's chips get it flat. A pick is one
  `store.change` over the sheet as read there (`planAddToSheet`; the passage
  goes where `passageInsertIndex` says, since nobody is working in the
  sheet), and the undo bar says "John 3:16 added to “Lent.”" (a new sheet
  too) with Undo and an "Open sheet" link (`sheetLink` in `sheet-link.js`:
  the sheet's place in Study, opened in this tab on /study and in a new
  tab elsewhere; "Open the sheet" until Phase 11d, CT-05). A collection's
  Add to sheet… and /search's Select say it from there too.
  **Past five, the flyout ends in "All sheets…"** (E154; BVJ, 2026-11-18),
  shown only when there are more sheets than it lists (`needsAllSheets`). It
  reads the passage at once (the selection goes with the menu), closes the
  menu and opens **the pick window** (`desk/pick-window.js`, rules in
  `src/lib/desk-pick.mjs`) where the menu was: every sheet `addableSheets`
  gives (the flyout's exclusions, newest change first), each with "Changed
  <date>", under a filter box that keeps the titles holding every word typed
  (no case, no accents). A pick writes as a flyout pick does (`write`: one
  `store.change` over `planAddToSheet`, then the undo bar). Focus starts in
  the box; Down, Up, Home and End move through the rows (Up from the first
  goes back to the box), Enter in the box picks the one row left, Escape in a
  box holding words only clears it, and closing gives focus back to the verse
  number the keyboard opened the menu from, else the passage's first. A
  sheet changed while it is open redraws it (`update`). **The window knows
  nothing of sheets** (named items, a noun for its count line, a pick
  callback), so D13's "All collections…" opens the same one; a scrolling
  flyout (a hover flyout closes on a scroll, NB3-12) and a trip to /sheets
  were weighed and declined.
- **/search's sheet opens in Study**: the line after its head row's
  "Add 4 verses to a sheet…" ends in "Open sheet," the sheet's place, in
  that tab (rule 21). It offered /sheets and Study both until /sheets
  forwarded (Phase 11d). **After an add to a sheet that was kept it opens
  at what was added** (E298; BVJ, 2026-12-08): `sheetHref(id, { parts })`
  puts the first and the last part added in the address as `&part=`, and
  Study, arriving, asks the sheet's editor to bring them into view as the
  Search tab's add does (rule 18). A new sheet's link names none: it opens
  at its top, which is them.
- **"New sheet…" is Study's list with its templates open** (Phase 11d):
  the sidebar's New… and the title row's "Sheets ▾" open "All sheets"
  (`/study/?sheets`) and its chooser (`newRecord` in `desk-page.js`), and
  `/study/?sheets&new` does the same by address, and `/sheets/?new`
  forwards there.
- **/sheets forwards to Study** (Phase 11d; the head script in
  `sheets.astro`, run at each address by
  `test/featherboa-old-addresses.test.js`): `?id=` to the sheet's place
  (`&view=present` presenting it there, `&present`, without full screen,
  which a browser grants only on a click; `&view=edit` the same place,
  since Study's sheet is its editor), `?new` to the list with its
  templates open, anything else to the list, as is an id Study can't name,
  keeping the other parameters and the fragment and dropping `from` (the
  Sheets pane's "Open on its own page," gone in 11c, which skipped the
  two-tab question). **A shared sheet (`#share1.`, or its history entry
  on a reload) goes to Study's shared place where Study runs** (SH-42;
  rule 21): the script moves the fragment into the
  history entry, gives the entry `/study/?shared` (keeping the other
  parameters), and reloads it, so the sheet never enters Study's address.
  **/sheets stays for what only it hosts**: the presenter view's window
  (`&view=presenter`, rule 20) and a shared sheet where Study isn't (a
  phone, a tablet, a computer whose storage refused the stamp; rule 21). The Sheets
  tour has run in Study since Phase 13 (SH-40): `/sheets/?sheet-tour`
  forwards to the list with the parameter kept, and the tour starts there
  ("The Sheets tour (E63)"). Any other address that reaches
  `sheet-page.js` (one the head script couldn't read, or a presenter's
  window naming no sheet) says the sheets are in Study, under All sheets
  (`whereSheetsAre`). While it forwards,
  `<html data-forwarding>` keeps `sheet-page.js` from drawing anything or
  writing history, which could stop the forwarding (SITE-FEATHERBOA-BUILD.md,
  the queue, Q353). The header's Study menu and the help page link the
  lists' places (`src/lib/places.mjs`). **The list is a place of
  Study since Phase 11d**: "All sheets" (`/study/?sheets`, the
  `sheet-list` place), from the sidebar's Sheets row and its "All sheets"
  and the title row's "Sheets ▾", is the Sheets pane on its list, alone,
  as the Trash is; a sheet opened there opens its own place in the same
  pane (`place-pane.js`). **A sheet's place whose editor goes to its list
  becomes this place, keeping the pane, in the same history entry** (Q352;
  `onRecord` in `desk-page.js`): the sheet deleted here or in another tab,
  an old link's, or the two-tab question's Cancel, so a reload and Back
  show the list too; one never shown says so on the undo bar
  (`GONE_SHEET`, `openSheet`). The panes' header links to their pages (E180)
  went with the panes' headers in Phase 9b.

## The Sheets tour (E63)

The third tour (BVJ, 2026-11-09; the shared tour rules are
`src/scripts/desk/CLAUDE.md`, rule 13, "Three tours"). **It runs in Study,
in the place of the list of sheets** (Featherboa's Phase 13; SH-40;
`sheet-tour.js`). It ran on /sheets from Phase 9b (Q204), and in /desk's
Sheets pane before that; /sheets' own list, editor, and versions view,
which only the tour still showed, went when it moved. The eight steps are
`SHEET_TOUR_STEPS` in `desk-first-use.mjs`, in two parts ("Making a sheet,"
"Using a sheet"): `list`, `templates`, `parts`, `passage`, `blanks`, `words`,
then `print` and `present`. Their ids are E63's, so a list seen on the
Sheets page counts in Study, and each step has one wording, Study's (the
`page` wordings went with /sheets' views). Every step is `notebook: true`,
since a sheet is a notebook record, so with no store the tour never starts.

- **Study's page is its host**: `desk-page.js` makes it with
  `createSheetTour(api)`, as it makes the Study tour, handing it `canKeep`,
  `getState` and `setState` (the page's `commit`), `freeze` (the saving the
  Study tour freezes too), `renew` (the next draw makes the place's own
  pane again), `own` (that pane, `place-pane.js`), `closeMenus`,
  `helpButton`, and `passage`, the passage the tour adds: the one Study
  follows, else the reader's Continue reading place, else Matthew 1. The
  header of `sheet-tour.js` says what each is. The tour acts through these
  and the editor's own pieces, the code a reader's presses run, and the
  runner (`desk/tour-runner.js`).
- **Ways in**: the quiet "Take the Sheets tour" at the foot of the list
  (`mySheetsList`, where the host passes `onTour`: the Sheets pane sends
  `desk:sheet-tour`, which Study's page answers), and `?sheet-tour` on
  /study (`SHEET_TOUR_LINK`), read on arrival and taken off the address
  with the page's other parameters (`PAGE_PARAMS`), the tour starting 600
  ms after the panes unless `?desk-tour` asks for Study's. /sheets forwards
  its own `?sheet-tour` there ("The ways in"), and the help page and the
  Study tour's Sheets card link it, the card in a new tab, since a tour
  runs alone. **Nothing offers it unasked** (NX-18), and a start while any
  tour runs (`html[data-desk-tour]`) does nothing (TR7-6).
- **It leaves nothing behind and writes nothing**, the Study tour's way
  (BVJ, 2026-11-02): it notes the reader's state, freezes the page's saving
  (`frozen`, so a reload mid-tour finds `lit-desk-layout` as it was), and
  shows the list in a pane made for the tour (`renew`, even where the list
  was open already); at the end (`finish`) it commits the reader's state
  back, in a pane made again, and saving comes back on. **The tour's sheet
  is the editor's example mode** (`setExample`): a change to the new sheet
  not yet written is made in memory (`changeInMemory`) and `persistDraft`
  returns at once, so neither its first change nor the sheet's row
  (Print…, Share…, Present, More's lines) writes it, and Save as template
  is unavailable ("The tour’s example sheet"). The tour never turns example
  mode off: its sheet goes with the tour's pane, whose editor the end
  destroys. A sheet the reader opens from the list meanwhile is theirs and
  saves as usual. **A new step that changes the sheet does it through the
  editor in example mode, never by a write**, and a step's `later` undoes
  only what the step opened (the templates, a part chosen, a passage's
  Blanks). All the tour stores is its seen list (`saveSheetTourList`,
  through `first-use.js`), every step marked seen as the tour starts, so
  ending early is the same as ending. `test/desk-sheet-tour.test.js` holds this
  and runs the tour in Study.
- **Every step stands on its own**, so Back, "Skip this part," and a run
  of some steps alone each find what they need: `editor()` brings the
  list's place back wherever the reader has gone (a sheet opened from the
  list, a place in the sidebar), `ensureSheet` starts the tour's sheet from
  the Bible study template where the editor shows anything else (a
  template the reader picks meanwhile, unwritten, becomes the tour's
  sheet), and `ensurePassage` adds up to two verses of `passage` where the
  sheet has none, read from the chapter's page as any passage is (offline
  it goes in unread, and its card says so). Steps act through the editor's
  `showList`, `startFrom`, `choosePart`, `unwritten`, and `addPassage`, and
  through the real controls (the list's "New sheet…", a passage's "Try a
  key term" or All blanks).
- **Where the cards stand**: the list's head buttons, its rows marked; the
  open template chooser; the sheet's first part, chosen, its controls line
  marked; the passage form under Reading, else the reading part; the tour's
  passage, chosen, with the blank menu open on a key term from its "Try a
  key term" (pressed as a mouse would, so focus stays on the card) and
  that button, the menu, and "Footnotes" marked, or, where it has blanks
  already or no key term, its All blanks open;
  the add row under the page; the sheet's row, with the copy tabs, Print…,
  Share…, and More marked; and Present. **A sheet's page leaves no room
  beside it** at most widths, so `parts`, `passage`, `blanks`, and `words`
  pass `tight` (the runner's header): their card goes above the part or
  form, right edges level, rather than over the controls line and the
  form's Add button (BVJ, 2026-11-13).
- **Focus at the end** returns to what had it when the tour started, if
  that still shows; else to the list's "Take the Sheets tour," drawn again
  where the reader was in the list (`finish` waits up to a second for it,
  so focus lands on the view that stays, never on one about to be replaced;
  TR7-9); else to Study's Help (`helpButton`). A start by the list's own
  button takes the second, since that button went with the reader's pane.
- **One accepted edge**: present mode's presenter view reads the sheet from
  the notebook, so it cannot find the tour's unsaved sheet; a reader who
  opens it has gone off the tour's script.
- **The key** is `lit-desk-sheet-tour` (`SHEET_TOUR_KEY`, declared in
  `desk-first-use.mjs` with the other two tours' keys, which `first-use.js`
  re-exports), the desk tour's shape; /privacy names it.

## Rule 19: a sheet on paper

**Phase 3i is a sheet on paper** (STUDY-DESK.md, S4,
S5, S9, C27 and "Order of work", 3i): a sheet's copies printed, copied,
and saved as files, from its row in Study ("The sheet's row"). /sheets
(`src/pages/sheets.astro`) keeps only the presenter view's window and a
phone's or tablet's shared sheet, both drawn by
`src/scripts/desk/sheets/sheet-page.js` on `[data-sheet-page]`
(`desk-gate.js` loads it where Study runs, `sheet-share-gate.js`
wherever it doesn't, for a shared link), and neither writes a record ("The
ways in"). Twelve things to know:
- **`src/lib/desk-sheet-copy.mjs` is the rules** (pure, tested): which
  modules each copy prints (`modulesForCopy`: the participant's leaves
  out Leader only), one code per chapter (`chapterCodes`, the address
  form of STUDY-DESK-FORMAT.md, "Addresses"), the key terms box where
  its words are blanked, the paper (`pageRule`, `defaultPaper`), and
  `sheetHtmlForShow`, which sanitizes a sheet's formatted words again
  and links their references. **A new place that shows a sheet's
  formatted words uses it**, never `innerHTML` of the stored html.
  **The paper names its copy by `PAPER_NAMES`** (E95, BVJ 2026-11-11;
  SH-22): “Leader's copy” in the subtitle, and nothing for the
  participant's, the default. Every other place that names a copy (the
  copy tabs, the page's title, Copy's status, a saved file's properties,
  and the Share dialog's choice) takes `COPY_NAMES`, “Leader's copy” and
  “Participant's copy” (SH-21, which undid E95's “Leader version”).
- **`desk/sheets/sheet-copy.js` draws a copy from the Sheets pane's own reading**:
  `readPassage`, `passageWords` and `locateBlanks` are exported from
  `sheet-lit.js` for it, so the editor and the paper can't disagree
  about which words a passage, a blank or a footnote covers.
  `passageWords`' `keepNotes` keeps the printing footnotes' letters as
  plain superscripts, and **a letter on the passage's last word is the
  word's**, as a selection's end takes it (`extendOverNotes`,
  `chapter-tools.js`): cut off with the words after the passage, a last
  verse's closing note went unprinted while the Footnotes list said it
  printed (Q345). A note, a blank, the key terms' list and the foot are
  drawn by `noteItem`, `blankElement`, `keyTermList` and `sheetFoot`
  (`sheet-lit.js`), which the editor's page shares.
- **The paper's headings are an outline** (E222; BVJ, 2026-11-22): the
  sheet's title is the h1, its own headings (“Opening,” “Reading”) are h2,
  and **a passage's reference is an h3** (`.sheet-copy__ref`, 13pt at weight
  600, a step down from the h2's 16.2pt and 700; the answer key's references
  are h3 too). Each is in Fraunces, as every heading on paper is (OS-21; "A
  sheet's faces are the site's," at the top of this file): the sheet's title
  (24pt), its own headings, Key terms, the answer key's title and
  references, and the passage's reference. Bold is set on each, whatever
  weight the screen gives a heading. Copy and the three saved files take the same
  levels from `readCopy`, where the passage's `section` block carries
  `level: 3` (a `section` with no level is an h2: “Key terms,” “Answer
  key”), so a new title the copy draws gets its level there once. Don't
  give the reference the section headings' look again: at the same
  weight it read as one more section.
- **The answer key is the group's, on the participant's copy** (E102;
  BVJ, 2026-11-11, Fable's option B): “Add answer key” shows only on the
  participant's copy of the reader's own sheet (never a shared one), is
  off by default and **never remembered**, so a key can't ride along on the
  next handout. Checked, `renderCopy` appends `section.sheet-copy__key`
  after the foot: “Answer key,” the sheet's name, then per passage a
  heading and a list, one line per verse (“v. 35: hungry, stranger” in the
  files; `answerKeyGroups` and `answerKeyLine` in `desk-sheet-leaks.mjs`),
  answers in reading order, no blank numbers or hints, and the credit line
  last. A sheet with no printing blanks gets no key. While the key is on,
  a note on the desk above the page (`keyNote`) says it prints as the last
  page, and the page draws it after its foot ("What the paper prints
  around the parts"). **It never leaves the
  paper, save one way**: present mode and the slides don't carry it, and a
  share link shows it only when the sharer checks the Share dialog's own
  “Include the answer key” (E122, rule 21), which never reads this box. The
  “what prints” check (`copyLeaks`) reads only the sheet's own parts.
  In Copy and the files the sheet's credit stays where it is and the key's
  page carries the `credit: true` line the writers put last (`readCopy`'s
  `keyAfter`).
- **A passage made from a selection says it is part of its verse**
  (Audit 5, SH5-14): the card names it with `passageLabel` ("Romans 8:6
  (part)", `desk-sheet-passages.mjs`), and the paper copy and present
  screens put a "…" before the words when they open inside their verse
  and after them when they close inside one (`partialEnds` reads that
  from the located range against the verse's own span, never from the
  words; `markOpenEnds` in `sheet-copy.js` draws them as `aria-hidden`
  spans after the blanks, so they stay out of the anchor text blanks
  locate by, and Copy, the saved files and the slides carry them);
  `passageReference` stays plain for announcements, screen titles and
  the copy's heading.
- **The printed codes are `src/lib/qr-svg.mjs`**, shared with
  `build-apps-qr.mjs`; `qrcode-generator` is a runtime dependency for
  that reason, loaded only with what draws a code (`sheet-copy.js`,
  `sheet-share-dialog.js`, `sheet-slides.js`, and the account pages'
  `desk/account/notebook.js`), never in the editor's chunk ("The sheet's
  row").
- **Copy** (`desk/sheets/sheet-word.js`; "Copy for Word" until E36),
  More's first line, reads the copy shown (drawn apart for it by
  `renderCopy`) and writes HTML with inline styles plus plain text, so what
  is pasted is what would print, codes aside. The plain text numbers an
  ordered list and indents a nested one, and each block of a footnote
  takes its own line (GF8c-3, GF8c-7). The clipboard write starts in the
  press, its words to come (`ClipboardItem`; Safari refuses a write begun
  once the copy is made), and a browser that won't take words to come gets
  them once made (`copyNow`, `sheet-row.js`); the undo bar then says
  "Leader’s copy copied. Paste it into your document."
- **Save as ▸** (E37; BVJ, 2026-11-06), More's line after Copy, opens
  "Save leader’s copy as" (or the participant's) and saves the copy shown
  as a document: .docx, .odt, .rtf, or "PDF…", which runs Print and says
  to choose "Save as PDF." **Copy and the files read
  one model**: `readCopy` (`sheet-word.js`) walks the copy into
  blocks and inline pieces (`src/lib/desk-sheet-doc.mjs` documents them),
  and Copy is that model's HTML and text writer (`docHtml`, `docText`),
  held to its old output by `test/fixtures/sheet-copy-golden.json`. A new
  part of the paper copy is read there once, and every writer then
  follows. The key terms box is a `box` block (E57), which each writer
  draws as a one-cell table ruled all round; a new writer must too, or
  the box comes out bare. The writers (`desk-doc-docx.mjs`, `desk-doc-odt.mjs`,
  `desk-doc-rtf.mjs`, over the hand-written `desk-zip.mjs`) are pure and
  reached only by `sheet-save.js`'s dynamic imports, never statically
  (`test/desk-sheet-doc.test.js` holds it). The menu's groups are
  `SAVE_GROUPS`. Every file ends
  with `LIT_CREDIT_LINE` and carries it in its properties; fonts are named,
  not embedded.
  **The "Slides" group (phase B) is present mode's screens, not the paper
  copy**: `desk/sheets/sheet-slides.js` (a dynamic import from
  `sheet-row.js`, made only when a Slides item is chosen)
  runs `prepareDeck` and reads each screen off the stage, a passage covered
  and then revealed, so a slide can't disagree with what the room sees; a
  change to a screen's markup must keep `readSlides` reading it. The rules
  (the deck, cutting by length, the layout, a text box's paragraphs) are
  `src/lib/desk-slides.mjs`, shared by `desk-slides-pptx.mjs`,
  `desk-slides-odp.mjs` and the print view, so all three lay a slide out
  alike. A paragraph too long for a slide is cut after a sentence
  (DK3-1), since PowerPoint doesn't shrink a box's words on opening; a
  passage with blanks is cut only at verse numbers, its two forms' words
  differing. **Saved from the participant's copy the slides have no
  speaker notes** (SEC3-3; BVJ, 2026-11-07): no answers, no Leader only
  parts, no list of blanks. The credit line is on the first and last slides and in the
  properties. "PDF…" there is `printSlides`: a print-only copy of the
  slides, the page's `@page` rule swapped for the slide's size, every
  inline style `!important` (print.css otherwise turns every color black
  and every face the text face), all put back on `afterprint`. **In an .odp, never give
  `presentation:notes` (or the master's notes) a `draw:style-name`**:
  Impress paints the slides with it, which turned the dark ground white.
- **A sheet has a text size of its own, apart from the Display tray**
  (E101; BVJ, 2026-11-11: “The page display settings would affect the page
  text, not the sheet fields”). The sheet's `textSize` (11, 12, 14, 16 or
  18 points; absent at the standard 12; `SHEET_TEXT_SIZES`, `sheetTextSize`
  in `desk-sheet-format.mjs`) is set from More's “Text size ▸” ("The
  sheet's row")
  and becomes **`--sheet-text-scale`** (size / 12): on the editor's sheet
  view it scales the title, subtitle, `.desk-rich` text and a passage's
  words; on `.sheet-copy` (`renderCopy`) it scales every paper size but the
  page numbers, and `readCopy` hands it to the writers as `doc.size`, so
  Copy and the .docx, .odt and .rtf files print at it (page numbers
  unscaled there too). Present mode and the slides keep their own sizes.
  **The Display tray's size is `--sheet-ui`** (BVJ, 2026-11-11, when
  /sheets' old toolbar grew its buttons with the tray and not its row of
  choices). In Study it is set with `--desk-ui` on
  `html[data-desk-workspace]` (E109; `desk.css`), so the Sheets pane's own
  words follow the tray like every other pane's: the editor's labels,
  buttons, menus and notes, the notices and dialogs (the sheet button rule
  in `desk-sheet-view.css`), its line spacing too (`--desk-leading`). On
  /sheets it is set on `.sheets-page` from `--reading-scale`, which also
  sets the page's own size from it, for what the page still draws: a
  phone's shared sheet (its bar and notes) and the presenter view. Never a
  sheet field, the paper or the room's screen (the stage and the
  presenter's previews). A control drawn with the kit's own classes
  (present mode's, the phone viewer's) keeps the kit's size, as the kit's
  controls do everywhere. A size set in rem on the
  page multiplies by `--sheet-ui` (`test/desk-sheet-text-size.test.js`
  holds `sheets-page.css`, `sheet-copy.css`, and `sheet-present.css` to
  it), and a new sheet field or paper part
  multiplies by `--sheet-text-scale`.
- **The paper is `localStorage['lit-sheet-paper']`** (Letter or A4,
  guessed from the reader's languages until chosen), named in /privacy's
  paragraph. Its `@page` rule is added as the page's last style, after
  print.css. On screen the copy is white paper of that width in either
  theme. A sheet's named colors and backgrounds print (`sheet-copy.css`),
  and its named fonts (`desk-sheet-view.css`), which print.css otherwise
  turns black and sets in the text face.
  **On a computer a sheet shows as pages, a print layout** (BVJ,
  2026-11-10; `sheet-pages.js`, never on a phone): Study's page, at true
  size or scaled ("Built so far"), lies as sheets of the paper's height
  (`PAPERS`' `height`) one under another, drawn as its background
  (`.desk-sheet__page[data-paged]`, `desk-sheet-page.css`). It stays one
  element: empty `aria-hidden` spacers
  (`.sheet-page-gap`) push what would cross a page's foot to the next
  page's top, before a block or before the first word of the crossing line,
  following print's rules (a page break, `break-inside: avoid` parts moving
  whole, headings kept with what follows, a poem broken only where
  print.css lets it, E178). **It enters block flow alone** (`enterable`):
  a flex or grid box crossing a foot moves whole, and one taller than a
  page runs on over the foot, so a box the page must break inside is in
  block flow there, as a part's editor is (`desk-sheet-page.css`, over
  desk.css's flex column; until it was, a text part never broke inside
  on the page and paper broke it elsewhere). What `::after` draws has no
  line to read, so a part showing one (an empty part's prompt, a
  heading's hint) keeps `break-inside: avoid`;
  `test/desk-sheet-pages.test.js` reads these rules from the stylesheets
  themselves. **The break rules sit outside
  `@media print`** (E99), in `desk-sheet-page.css` for the page as in
  `sheet-copy.css` for the paper, since `paginate` reads them
  from computed styles and a screen never sees a print-only rule; break-*
  does nothing on a continuous screen, so they cost nothing there.
  **`paginate` reads `break-after` and never `break-before: avoid`**, so a
  rule that keeps two blocks together goes on the first. **A Leader only
  part's tag keeps with what follows it** (E296): on the page by its own
  `break-after`, and on paper, where it is an inline box before a text
  part's words or a space's lines, by `break-before: avoid` on the block
  after it, which Chrome's print reads and the paginator needn't, since
  it never lays out the paper. **It keeps a
  paragraph's `orphans` and `widows`** as Chrome's print does (print.css's
  3 on every p and li, which `sheet-copy.css` and `desk-sheet-page.css`
  repeat on screen; `lineCrossing`): a break leaves at least that many lines
  on either side, moving sooner or taking the paragraph whole to the next
  page, unless it began on an earlier page or begins this one; in a
  browser that keeps neither it breaks anywhere, as that browser's print
  does. A heading
  never ends a page: a text part ending in one keeps with the next
  (`.sheet-copy__text--heads` from `renderCopy` on paper, a `:has()` rule
  on the page), and `startNextPage` finds a heading past the edge of the
  box the moving text opens. The answer key is `break-before: page` and
  follows the foot (E100). Laid out again when fonts load,
  the paper changes or the column's width does. **Anything that reads a
  paged element goes through `unpaged`** (as `readCopy` does), or a file
  carries the gaps; a part's words save without them, since a spacer holds
  no text and is `contenteditable="false"`, which the sheet's sanitizer
  drops; print hides the spacers and lets the printer paginate.
  **Page numbers** (BVJ, 2026-11-10): page 1's centered in the bottom
  margin, every later page's at the top right. On paper they are `pageRule`'s
  page-margin boxes (`@bottom-center` on `:first`, `@top-right` after;
  a browser without margin boxes prints none), and the slides' print empties
  that rule, so slides carry none. On screen `paginate` draws the same
  (`.sheet-page-number`, `aria-hidden`, removed by `unpaged`).
  **A sheet's paper carries a chapter's running head and footer** (OS-21;
  `print-head.mjs`, `src/scripts/CLAUDE.md`, "Printing and handouts"):
  `pageRule(paper, { head })` puts the sheet's name at the top left of
  every page and the credit line (`PAPER_FOOT`, `LIT_CREDIT_LINE`) across
  the foot, page 1's number over it, in the look print.css gives a
  chapter's boxes. The head is `paperHead`: the name alone, as an
  article's title is (Q160), its spaces evened out, and cut at a word's end
  to `HEAD_MAX` (72) characters with "…", so the page's number keeps its
  corner. There is no translation's name and no address, since a sheet has
  no address a reader of its paper could open. Study's Print… and a
  phone's shared sheet (`setPaper` in `sheet-page.js`) print them; Study's
  page draws them where they print (`paginate`'s
  `head` and `foot`: `.sheet-page-head` and `.sheet-page-foot`, page 1's
  number the foot's first line, laid over the page and taken out by
  `unpaged`), and a rename changes the head's words in place (`retitle` in
  `sheet-page-layout.js`; SH-39). Copy,
  the saved files, and the slides carry neither: the files keep their page
  numbers alone and end with the credit, as the sheet's foot does.
  **The saved files number pages the same way**, from `DOC_PAGE_NUMBER` and
  `pageNumberAt` (`desk-sheet-doc.mjs`), each in its own form: the .docx a
  first-page footer and a default header (`w:titlePg`, with an empty first
  header so page 1 doesn't fall back to the default's), the .odt two master
  pages (Standard is page 1's, since a document opens on it, and hands on to
  "Later pages"), the .rtf `\titlepg` with `\headerr`, `\headerf` and
  `\footerf`. Each keeps the copy's text area, its number centered in the
  margin. Checked in Word and LibreOffice (2026-11-10); a change here wants
  the same check, since a test only reads the XML.
- **A commercial sheet asks before it leaves the page, and never blocks**
  (E94; BVJ, 2026-11-11; `commercial-confirm.js`). S7's check lives in the
  editor's License card, so the sheet's row asks again at Print…, Copy,
  Save as, Share…, and Present (and `&present`), only for a sheet marked
  commercial whose check finds something beyond the terms. The dialog lists
  `commercialFindings` (`desk-sheet-lit.mjs`), the card's own sentences, so
  a change of wording is made there once. A block was weighed and declined:
  the box is the reader's own word, the 50% is of the whole work, and
  written permission allows more. Going ahead holds for the page view until
  the counts change; a failed count goes ahead. A new way for a sheet to
  leave the page goes through the row's `cleared(opener, verb)`
  (`createCommercialGate`'s `ask`; "The sheet's row"); a shared sheet asks
  nothing, its check being the sharer's.
- **Printing without a sheet** (M6 with my notes, Print… in the verse menu,
  the one Print menu, N9 with room to write) stays in `src/scripts/desk/CLAUDE.md`,
  rule 19, since its code is `desk/print-*.js`.

## Rule 20: present mode

**Phase 3j is present mode** (STUDY-DESK.md, S6, M2,
M3 and "Order of work", 3j):
`src/scripts/desk/sheets/sheet-present.js`, opened by a sheet's row over
Study ("The sheet's row"; at once, without full screen, for `&present` on
arrival, which `/sheets/?id=<id>&view=present` forwards to), by a phone's
shared sheet's Present (taps, and no presenter view; rule 21), and for
`/sheets/?id=<id>&view=presenter`, the presenter view's window
(`showPresenter` in `sheet-page.js`). It
**never writes a record, and stores nothing**:
where the room is lives in the open windows. An empty text or question
part (no words and no rule) has no screen, and an empty Leader only part
gives no note; a part with only a heading or a rule still shows
(`presentScreens`, SH5-8). Seven things to know:
- **`src/lib/desk-present.mjs` is the rules** (pure, tested): the
  screens (`presentScreens`: a start screen, then each passage, text,
  question and key terms box the room sees; a Leader only part goes to
  the presenter view with the screen before it), the room's codes on the
  start screen (`roomCodes`: S5's code for the first chapter only, the rest named by `roomAddresses`; E90), a blank's cover
  (`blankCover`), the state and its steps (`checkState`, `stepState`),
  the footnotes the reveal lets out (`screenFootnotes`), the keys
  (`presentKey`), `fitSize`, and the messages between windows.
- **Blank (B or ".") and planned minutes** (Audit 5 D #12 and #2): `blank`
  is part of the shared state (so both windows agree; true or absent),
  and a step key while blank only un-blanks, it does not step.
  A part's optional `minutes` (integer 1 to 240, read by
  `moduleMinutes`) drives the presenter view's countdown per screen
  (`screenMinutes`, counted from first arrival) and "Planned N min · M:SS in";
  never the room's screen.
- **The reveal is the sheet's own blanks**, never a field of its own:
  a passage screen is drawn once by `presentPassage` in
  `desk/sheets/sheet-copy.js`, from the same reading as the paper copies, with
  each blank holding its words and their cover in one inline grid cell
  (`.sheet-blank--present`), so a reveal flips `data-revealed` and
  moves nothing. A change to how a copy reads a passage must keep both
  working.
- **The room's screen is dark in either theme**: its colors and its
  focus ring are pinned on `.present-stage` in `sheet-present.css`, which
  the presenter view's previews share (`.present-preview__surface`), and
  the kit's colors with them, rebuilt from the stage's own, since its
  controls are the kit's (Phase 11g; `src/styles/CLAUDE.md`, "The kit").
  A control a screen doesn't need (Reveal with no blank, Footnotes with
  none) is `hidden`, which `.present-btn[hidden]` keeps against the kit's
  display. The strip is as wide as its controls (`width: max-content`),
  since from the stage's middle it would wrap at half the stage. Each
  screen is set at the largest type that fits (`fitScreen`); footnotes
  come up in a box of their own over the screen and are fitted
  separately, so they never shrink the verses.
- **The two windows stay in step through a BroadcastChannel**
  (`channelName`, one per sheet), with a `hello` from a window that
  opens and a `bye` from one that closes; every message is checked
  (`presentMessage`, `checkState`) before it is used. Every message
  carries the sender's `role`, and **a `hello` counts as hearing that
  window**, since the state then flows the other way and the newcomer
  sends none (BA84). The presenter view
  places the presentation on a second screen through the Window
  Management API where it can (`openPresenterWindow`); without it, the
  leader drags the window. Asking for the screens can use up the click
  a window needs, so where the permission had to be asked and the
  window is blocked, it says to choose Presenter view again (BA85).
- **While it is open, everything behind it is `inert`**, and the stage
  is a `role="dialog"`, which is what keeps the site's single-key
  shortcuts (keyboard-shortcuts.js) out of its way. Its keys are heard
  on the document in the capture phase, and a strip button about to be
  disabled or hidden hands focus to the stage first, so focus never
  falls out of the keys' reach (BA79).
- **The screen stays on** (E233): the room's window and the presenter view
  each hold a screen wake lock (`keepScreenOn`), asked for again whenever the
  page shows (the browser lets it go while hidden) and let go when the room's
  window closes; a missing or refusing API changes nothing and says nothing.
  A phone projecting a shared sheet needs it most, and only a real phone shows
  it working (`test/desk-present-wake-lock.test.js` drives a stub).

## Rule 21: getting started and sharing

**Phase 3k is getting started and sharing** (STUDY-DESK.md,
M5, M9, S8 and "Order of work", 3k). Six things to know:
- **Templates** (M9) are `src/lib/desk-sheet-templates.mjs` (pure,
  tested; every template's formatted text must already be in the
  sanitizer's canonical form). New sheet in the Sheets pane lists them,
  each as its name and one line on what it is for (no second line listing
  its parts, BVJ 2026-11-08). **The editor shows a longer description
  above a sheet's parts** (E84; BVJ, 2026-11-10: the chooser's line is gone
  by the time the parts are on screen): each built-in template's `about`
  (who it is for, how a session moves, what lands on the page; none for
  Blank canvas), on the desk above the page since Featherboa's Phase 11a
  (between the subtitle and the first part before), with a × that
  hides it on that sheet. **It is drawn as a notice from the app, never as
  the sheet's own words** (E86): the tint, green left rule and rounded right
  corners it shares with the “what prints” notice beside it
  (`.desk-sheet__about`), so keep it that way. `templateAbout(sheet)` decides, and **only
  while the sheet still has the template's parts**, in order, by type and
  heading, passages left out: a sheet keeps nothing of its template but
  the id, which a sheet from one of the reader's own templates carries
  too, so a reshaped sheet must not be told it has “three questions.”
  Nothing about it is stored on the sheet: hidden sheets are the store's
  meta value `sheetAboutHidden` (ids, newest last), and the tour's example
  mode writes not even that. **A change to a template's parts changes its
  `about` with it**; `test/desk-sheet-templates.test.js` holds what each
  one counts. Study's New sheet…
  opens "All sheets" with this list open (Phase 11d). **A template's parts hold no text, only structure and a
  prompt** (Audit 5, SH5-2; BVJ's brief): a text part is its heading
  alone, a question is empty, and each carries `prompt` (a question's
  answer `answerPrompt`), plain text the format keeps in its own field
  (STUDY-DESK-FORMAT.md, "Modules"), which nothing prints, copies,
  presents or counts. **On paper an empty text or question part, an
  empty key terms box and a lone Leader only tag print nothing**, while a
  heading alone prints, a template's own included, as a cue
  (`printsOnPaper`; BVJ, 2026-11-08, SH6-3). **A new sheet is written
  with its first change**, not when its template is picked (SH6-7;
  `draft`, `persistDraft` in `sheet-editor.js`); the sheet's row's commands
  (`ready`, "The sheet's row") and an add from another pane or /search
  (`addTarget().ready`) write it first.
  The editor shows an empty part's prompt as its
  placeholder, and a part holding only its heading shows it under the
  heading (a `data-hint` `::after`, with `aria-description`) until the
  leader types there or a passage follows it; it never depends on whether
  the sheet has a passage (SH5-4). **Template text never mentions the
  editor's tools** (BA70; the test checks), so "Type the reference in
  the form below…" is the reading part's prompt, never its text. **The
  reading part's passage form is open from the start** (BVJ, 2026-11-08:
  the part "should already act as if the user has clicked the add
  passage on it"): `draw()` opens `openInlinePassage` under
  `readingPart(sheet)` while the sheet has no passage and no other form
  is open, without focus or scrolling; ×, Escape, or a press anywhere
  outside it closes it until the sheet is opened again
  (`readingDismissed`). **Every passage form under a part closes on a
  press outside it** (E289; the tour's card excepted), where focus is. A new part
  goes after the part last worked in (`insertIndex` in `sheet-editor.js`),
  but **a passage goes where the sheet says, not where the leader last
  clicked** (SH5-3): after the part last worked in only when that part
  is itself a passage, else after the sheet's last passage, else after
  the template's reading part (`passageInsertIndex`), else at the end
  (BA69). **A sheet never marks
  which part is the reading**: it is found by its heading ("Reading",
  "Read", "The text"; `readingPart`); a renamed one isn't, which only
  sends a passage to the end.
- **Featherboa's /search puts all of this behind Select** (Phase 6): the
  head rows below are still built but hidden, the row boxes exist only while
  Select (at the tab row's right end) is on, and a foot bar, "3 chosen · Add
  to sheet… · Cancel," drives the head row of the tab showing, so the counts,
  the chooser and the write are as described. The chooser and its "Open
  sheet" line show in the foot bar (`#search-pickbar`). **Once an add lands
  its buttons read "Add to another sheet…" (tinted) and "Close" (filled)**,
  each in its place, while the checks stand as they were (E299; BVJ,
  2026-12-08: “same positions, but the styling flipped”; `addedSig`); a
  check changed, another tab, Undo, a new query, or Select ended puts
  them back.
- **A sheet from a search or a topic** (M5) keeps desk code out of
  search.js: /search announces every hit (not just the page on screen)
  with a `lit:search-results` event on `document` and calls
  `loadDeskSheets()` in `search-core.js`, which imports
  `desk/sheets/search-sheet.js` only with `data-desk="on"`. The passages
  (Bible order, neighbors joined, capped at the sheet's limit) are
  `src/lib/desk-sheet-gather.mjs`. **Only checked verses go** (E116; BVJ,
  2026-11-12, reversing "with none checked, all of them"): a sticky head row
  holds the box that checks every verse (indeterminate when some are), and a
  card with a line ("4 of 119 checked.", Clear checks) and one primary
  button carrying the count ("Add 4 verses to a sheet…"), which opens the
  chooser. **With none checked the button adds nothing**: it is
  `aria-disabled`, stays focusable, is described by the line, and a press
  says how to check; its label reads "checked verses" there, never "0
  verses", and invisible copies of its longest labels hold its width (the
  words are in `desk-sheet-gather.mjs`). The card and the checked rows share a green
  rule (E163). **The chapters by topic are checked the same way** (E163; BVJ,
  2026-11-18: “It should match the keyword results behavior”): a box on
  each chapter and the same head row, words and disabled button, with
  “chapter” for “verse” (each word helper takes the noun); each checked
  chapter goes whole. **So are the Greek results** (E165; BVJ, 2026-11-18,
  “Same for any other results sections that can be added”), behind the
  Greek search's gate: a box on each row and the same head row, with
  “verse,” each checked verse going on the sheet as its verse. A verse holding
  two matches has two rows and one check (the boxes share the verse's key, and
  the count is of verses), and the sheet is named for the word the verses
  were found for (Greek: “πίστις”, for the Greek word shown, the form under
  Exact form only, or a command as typed), which search.js sends as
  `greekWord` beside `greek`, every hit. Picking another of a query's Greek
  words keeps only the checks on verses it still finds, as a book filter
  does. The groups keep their own checks (`KINDS` and
  `ticked` in `search-sheet.js`), and a new group that can go on a sheet
  joins `KINDS` rather than getting a row of its own: its rows, its link,
  its key, its noun, and its sheet's `title`, and `whole` if each result
  goes as a chapter; it joins the Search tab's `PICKS` too (rule 18,
  E166). search.js announces no results when it clears the page,
  so no head row outlives its search. What it made opens where the search
  was: the line's "Open sheet" is the sheet's place in Study,
  `/study/?sheet=<id>` (`sheetHref`, `sheet-link.js`), in that tab, at the
  passages added where the sheet was kept (`&part=`; "The ways in").
- **Sharing** (S8) is `src/lib/desk-sheet-share.mjs` (pure, tested;
  format in STUDY-DESK-FORMAT.md, "Sharing a sheet"): the sheet, less
  its ids and comparison copies (and, for a participant share, its
  Leader only parts, answers, planned minutes, prompts, and parts of
  unknown types), as
  deflate-raw JSON in base64url after `#share1.`, or the same data on
  the last line of a `.lit-sheet.md` file (`fragmentInFile`). The dialog's note says
  the link is long because the sheet is in it (E58; the "Link copied"
  status no longer repeats it, E122). A short link would need a hosted store, M14, deferred to
  signed-in readers. **The participant's copy is the default** (BVJ,
  2026-11-10, Audit 8 decision 5): the Share dialog opens on it, with
  "Leader's copy" second (`SHARE_SCOPE_NAMES`, the copies' own names), and on a phone "Share…" on a
  leader link forwards the participant's copy (made by `shareLink`, never
  by hand, and without the key) unless the reader picks the leader's copy, which forwards the link as it
  came; a participant link is forwarded as it came, key or no key, with no choice.
  **The dialog says what a link shows and promises nothing it can't keep**
  (E122; BVJ, 2026-11-12): a blank is its words, so every share carries them,
  and nothing can hold the LIT's own words back. So: (1) under the
  participant's copy sits **"Include the answer key"**, which **always
  starts unchecked and never inherits the page's "Add answer key"**, and
  there is no opening question; it and its note show only when the
  participant's copy has a blank. (2) Checked, the share carries
  `answerKey: true` (`sharedSheet`, a participant share only), **a display
  instruction and never data**: `openShare` hands it back beside `scope`,
  and Study's shared place (the row's `showing()`, "What the paper prints
  around the parts") and a phone's viewer (`drawShared`'s `sharedKey`)
  draw the key as the last page, which prints with it. No sheet record holds
  it, so "Import into my Notebook" drops it. (3) **No lock after
  importing**: the imported sheet is the reader's own and its "Add answer
  key" works; the no-key state says so once. Don't add a "key withheld"
  field. (4) A tinted **"Sends: …"** line (`shareSends`, a polite live
  region) restates the choice; the link, its QR code and the status line are
  made again whenever the choice changes. (5) The commercial check (rule 19)
  still comes first, in its own dialog. `share1.` did not change: the field
  is optional and an older reader shows no key. (6) **Copy link stays the
  primary button, then Email…, the link's other way out, then the file**
  (BVJ, 2026-11-12; Email… since E301): the default
  recipient often reads on a phone, where a link opens and a file can't,
  and the dialog's QR code is the link. A link over 4,000 characters adds
  a note that a file is safer; the primary never swaps by length.
  (7) **Email… opens a new email in the reader's own email program**
  (E301; BVJ, 2026-12-09, who chose it over the site sending the email,
  which would carry the sheet through litbible.net and let anyone mail
  anyone from it): a `mailto:` address from `shareEmail`
  (`desk-sheet-share.mjs`) with the subject “A study sheet: “<name>”” and
  one line before the link, **no recipient and no sender**: the reader picks
  one from their own address book, and it goes from their own account.
  **Past `MAILTO_LIMIT` (2,000 characters) it is unavailable, never
  hidden**: Chrome and Edge on Windows open nothing for a longer address
  and say nothing, so the limit holds on every computer, and the button
  keeps its place and focus (`aria-disabled`), described by a note under
  the buttons (`EMAIL_TOO_LONG`) that a press says again. A participant's
  copy of a typical sheet fits; a full leader's copy may not (E301 has the
  measures). **Its press is an anchor aimed at a new tab**
  (`target="_blank"`): in the same tab it counts as leaving the page, so a
  note editor holding words asked “Leave site?” (Chromium), and a webmail
  site set to answer email links would open in Study's place. The page
  can't tell whether a program opened, so the status line says what should
  have, and to use Copy link if nothing did. **It attaches no file**: an
  email link can't, and BVJ declined “Email the file…” (save it, then
  attach it by hand) as confusing (2026-12-09).
  `test/desk-e301-dom-sheet-share-email.test.js` drives it. The Share
  dialog's button for the file is "Export sheet file (.md)" (`EXPORT_LABEL`, `sheet-share-dialog.js`)
  and Study's command that opens one "Import sheet file" (`IMPORT_LABEL`,
  `sheet-file.js`; "The sheet's row"; BVJ, 2026-11-06; "a Study Desk file"
  until Audit 8 decision 9, 2026-11-10), so "Save as" names only a document;
  the file's own words send its reader to `/study/?sheets` for it;
  the reader-facing name of a `.lit-sheet.md` file is "a sheet file
  (.md)" wherever it is mentioned. The notebook's own copy in that format
  stays "Markdown" beside its two JSON formats: the two files share an
  extension and nothing else, so each is named for what it holds. Opening one decompresses with a
  ceiling, rebuilds the record with fresh ids, drops the comparison
  copies again and refuses it unless `validateRecord` passes. **The
  fragment must never reach a server or the analytics beacon**: an
  inline script in `sheets.astro`'s body moves it into
  `history.state.litSharedSheet` while the page parses, and again on
  `popstate` and `hashchange` (then reloads), since a link opened in a
  tab already on /sheets/ changes only the fragment, and a fragment
  navigation fires `popstate` first (BA78). The navigation timing
  entry's `name` still holds the original address, and the beacon didn't
  send it when checked (2026-10-20); recheck if the beacon starts sending
  timing names. Where Study runs the head script forwards
  first ("The ways in"): it moves the fragment into the same entry, gives
  the entry `/study/?shared`, and reloads it, so Study reads the sheet from
  `history.state` and its address never holds it. Keep `SHARE_PREFIX`, the
  inline script, and the head script's `#share1.` test in step.
- **Where Study runs a shared sheet is a place of Study's**
  (`/study/?shared`; Phase 11d, SH-42, SH-37; `shared-sheet.js`, which
  `place-pane.js` makes): the sheet read from the history entry
  (`openShare`) and shown in the editor's shared mode (`showShared`), its
  page as it prints, read only and never written. It prompts nobody to type
  (Checkpoint B): no placeholder, and an empty key terms box says only that
  it doesn't print (`NO_TERMS_READ`, `sheet-lit.js`), as a newer format's
  sheet does. A participant share shows that copy alone; "Shared with you." stands above the page where a
  template's description would (the app's words, E86); there is no License
  card, since the commercial check is the sharer's. The row's one filled
  button is "Import into my Notebook," where Share… and Present stand (no
  Present, SH6-11), and More has no Add answer key (the key is the sharer's
  choice, E122) and no Text size (the sheet's). Import saves a copy
  (`copyOfShared`) and opens the copy's own place **in the same history
  entry** (`onImported` in `desk-page.js`, by `replaceState`), so Back never
  offers the import again; a failed save says so and gives the button back,
  and with no notebook the button is unavailable and says why. The place
  keeps nothing: a saved layout never opens on it (`checkState`), and
  `/study/?shared` with no sheet in its entry says to open the link again.
  The line reads "Study / Shared sheet / Echo study."
  `test/desk-study-shared-dom.test.js` boots it and
  `test/desk-shared-sheet-dom.test.js` drives the place alone.
- **Where the desk doesn't run**, `src/scripts/sheet-share-gate.js`
  (loaded by /sheets/ for everyone, small) handles a shared link. **On a
  phone or tablet it shows the sheet** (NB6-8): a dynamic import of
  `sheet-page.js`'s `showSharedOnPhone`, the one way desk code reaches a
  phone, with no notebook opened and nothing that saves (Present with
  taps and no presenter view, Print…, Share…); a test holds the gate.
  **It is drawn as Study draws a sheet in a narrow pane** (Featherboa's
  Phase 11f; SH-43 to SH-45; `SITE-FEATHERBOA.md`, "Shared sheets"):
  "Shared with you." in the look of Study's notice, then the bar, which
  on a leader link holds "What to share," the kit's outlined row of choices
  (`scopeChoices`, the participant's copy first, as above), and Present,
  Print…, and Share… in one row, plain, plain, and filled (Share…, BVJ's
  layout A; queue Q371). Under it the copy tabs, the kit's, as Study's
  copies bar (`copyTabs`; one tab on a participant link), whose panel is
  the paper (queue Q372), and the paper on a tinted desk that runs to the
  screen's edges, at the margins and edge of Study's reflowed page, the
  answer key's line quiet above it. Where the viewer can't load, the
  gate's "Copy link" is the kit's filled button.
  **A reader's own sheet, opened by an app, comes marked** (BVJ,
  2026-12-02; `STUDY-DESK-FOR-THE-APPS.md`, 2026-12-01):
  `/sheets/?own#share1.<data>`. The gate alone reads the mark and hands the
  viewer `own`, whose line is then only "To change this sheet, open Study
  on a computer." The mark is the address's, never the share's: no link
  the gate or the viewer makes keeps it, and a computer's forward drops it.
  `test/desk-sheet-phone-viewer-dom.test.js` drives it. **Its own rules
  are the page's**, in `pages/sheets-page.css` under `.sheets-page--phone`
  (every visitor to /sheets loads it), and **what it borrows from Study is
  `desk-sheet-view.css`'s**, the one of Study's stylesheets it loads, never
  `desk.css` or `boot.js` (Audit 8, LG8-10; the other stages' stylesheets
  are `src/scripts/desk/CLAUDE.md`, "Loading in two stages, and the
  tests"): the highlight tints, a
  sheet's formatted text (`.desk-rich`, its colors, and its named font),
  added by `showSharedOnPhone` through `sheet-view-style.js` and by
  `boot.js` ahead of `desk.css`. So `sheet-page.js` never imports
  `boot.js` statically: it reads the desk's context from `desk-ctx.js`,
  and the presenter view's window loads `boot.js` by `import()` in
  `start()`, for the styles its previews of the room's screens are drawn
  with. `test/desk-sheet-view-styles.test.js` draws the viewer and
  fails a class it draws that only Study's stylesheets style (SH-46).
  **Its browser floor is Safari 16.4 (iOS 16.4)** (BVJ, 2026-11-10, Audit
  8 LG8-9; `src/scripts/desk/CLAUDE.md`, "The opening," its browser
  floor): the first
  with a regular expression lookbehind (the reference linker's) and
  `CompressionStream`. `sheet-share-gate.js` asks `viewerSupported()`
  before it imports the viewer, and below the floor says the browser is
  too old, never to check the connection. **Nothing it draws with may be
  newer where Safari 16.4 would drop it**, in its stylesheets (the site's,
  the page's, and `desk-sheet-view.css`) or its code: what only fails to
  animate there is allowed, and Vite builds the code's syntax for 16.4,
  save a regular expression's v flag
  (`test/desk-audit8-j-viewer-floor.test.js`; SH-47). A computer whose
  storage refused the stamp gets the viewer too: the preview's link that
  turned Study on (`?desk=on#share1.…`) went when Study opened
  (Featherboa's Phase 14). No storage key is added.

## Rule 22: a sheet checked before printing

**Phase 2b is a sheet checked before printing** (STUDY-DESK.md,
S2, N9 and "Order of work", 2b). N9, printing with room to write, is
`src/scripts/desk/CLAUDE.md`, rule 19. S2, in three things:
- **`src/lib/desk-sheet-check.mjs` is the rules** (pure, tested):
  `passageCheck` compares a passage's `verseCopy` with today's verses
  through N3's `wordingChanged` (typography folded), judging a quoted
  passage on its own words only; `freshCopy` is what "Keep the new
  wording" writes; `textAsOfLine` is the copy's "Text as of" line from a
  content version and its build time (`textDay`: the reader's day,
  not the build's UTC day). `readPassage` (`desk/sheets/sheet-lit.js`) carries the
  check as `check`, and the source's `contentVersion` (read off the
  fetched page's `<html>` by `chapter-page.js`).
- **The Sheets pane writes one thing the reader didn't ask for**: a
  passage with no `verseCopy` (gathered on /search) takes one the first
  time the pane reads it, through `change(…, { quiet: true })`, which
  commits with `record: false` so Ctrl+Z never undoes it into a loop.
  Keep is an ordinary, undoable change.
- **The passage's card says so, and Keep is there** (`wordingNotice` in
  `sheet-lit.js`): what moved, drawn by `desk/diff-view.js`'s
  `diffParagraph`, shared with the change notice (change one and both
  move); the release note that says why, when there is one
  (`releaseNoteFor`); and "Keep the new wording" (`freshCopy`), absent
  where the sheet is read only. /sheets' report above its paper
  (`drawCheck`) went with its versions view in Featherboa's Phase 13.

## Rule 23: a sheet takes notes from the notebook

Part of desk rule 23 (phase 2c); the rest of it, pinned footnotes' Pin (notes
on a footnote were removed, E79), is in `src/scripts/desk/CLAUDE.md`.

- **A sheet takes notes, highlights and pinned footnotes from the
  notebook as ordinary parts**: `src/lib/desk-sheet-from-notes.mjs`
  (pure, tested) lists the records on a sheet's passages (everything,
  newest first, on a sheet with none) and turns the chosen ones into
  parts (a question note a `question`, any other note or a pinned
  footnote a `text`, a highlight a `passage`); nothing links a part
  back to its record. **A note's text opens “From my notes · Luke 3:8”**
  in bold (Phase 11e, ST-47; `noteHtml`), a question's and a pinned
  footnote's with the reference alone; a note put on before ST-47, headed
  by its reference alone, is still found on the sheet (`noteForms`,
  `textOnSheet`), so it is still known as on the sheet. The Sheets pane's "From my notes…" is the
  chooser (`openFromNotes`), adding the checked ones in one change
  (E62; BVJ, 2026-11-08). **An item on the sheet already is marked “on the
  sheet already” and can be checked** (E302, BVJ 2026-12-08, reversing
  E62's refusal): it goes on again, and the Add handler counts the repeats
  over the saved sheet (`notAlreadyOn`, PC8B-1, now what it reads to
  count), the bar saying how many (`againNote`), shown as well as heard. It replaced N6's
  "+ For discussion," which gathered only question notes (BVJ: "The
  options for sheets need to be more flexible than that, more useful to
  more people."). The chooser also has an "Or add a whole collection" section
  (D13, step 7; "From a collection" until E181, BVJ 2026-11-19, since it adds
  the whole collection, at a press, and not by Add): one of the reader's collections added as one block of parts through
  `collectionSheetParts` (`src/lib/desk-collection-sheet.mjs`), over the sheet
  as saved, at the same `insertIndex`; with no collections it is one line and a
  link to `/collections/`.

