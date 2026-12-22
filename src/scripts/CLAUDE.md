# Client-side reader tools (`src/scripts/`)

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory. The Study Desk's own rules are in `desk/CLAUDE.md`,
> and the Sheets' in `desk/sheets/CLAUDE.md`.

## Module map

From the root's project tree.

```
  scripts/           # CLIENT-side vanilla JS (chapter-tools; read-on, a
                     #   chapter's page reading on through its book (its
                     #   `readOn`, with Study's LIT tab, which reads on
                     #   through the New Testament, as a second host),
                     #   and read-view-redirect, Read View's old addresses;
                     #   read-crossfade, which keeps the crossfade between
                     #   /read and a chapter to those two, and
                     #   read-ahead, by which /read fetches a chapter's
                     #   files while it is idle (Q291;
                     #   `src/layouts/CLAUDE.md`);
                     #   search-core + searchbar + search — see "Search" below;
                     #   lit-panel, the one floating panel every reader tool
                     #   shares (and a reference's preview over it,
                     #   `showOver`); margin-footnote, the footnote a letter
                     #   opens, in the margin beside its line (left of
                     #   the text on Study's three panes, `leftSpot`, and
                     #   else right of it) or as the popover where there is
                     #   no margin, or a phone's
                     #   sheet (its Pin is Study's; "See in footnotes →" sends
                     #   lit:footnote-home, and opening one sends
                     #   lit:footnote-open; `edge` is the right edge its
                     #   margin is measured to, the window's unless given:
                     #   Study's LIT tab gives its own);
                     #   bottom-sheet, what the phone's sheets share (the
                     #   handle and a finger's drag, the dim, holding the
                     #   bars); go-deeper-sheet, a chapter's Go deeper and
                     #   footnotes as a sheet on a phone and a panel on a
                     #   tablet; footnote-item, one footnote drawn as a list
                     #   item, for that sheet's tab and Study's (see "The
                     #   phone's sheets and the tablet's panel");
                     #   panel-drag, a panel dragged aside by its header;
                     #   window-room, the room everything that opens keeps
                     #   to, below the header and on the screen (“Windows
                     #   keep to the screen”);
                     #   ref-preview, scripture reference previews;
                     #   last-read + continue-reading, "Continue reading";
                     #   term-lens, the reading page's term underline and card;
                     #   header-search, the header's magnifier (its
                     #   search strip, the page's own box, or on /study
                     #   a Search tab);
                     #   header-menus, the header's Read, Study, Learn, and
                     #   About menus, the menu sheet every "Menu" opens,
                     #   and their news marks; launch-window, a launch's
                     #   announcement window (`src/components/CLAUDE.md`,
                     #   "The announcement popover"); tour-offer, the Study
                     #   menu's and Home's "Take the tour" for a
                     #   first-time visitor; home-terms, Home's twelve
                     #   terms, a row that moves on by itself by sets
                     #   of three or two on a computer or a tablet and,
                     #   on a phone, cards that grow into place and lift
                     #   as the reader swipes (`src/pages/CLAUDE.md`,
                     #   "The front page," rule 5); place-list, the place's
                     #   list in the line on a page in Read, Learn, or
                     #   About ("About ▾"), with the menus' keys, imports
                     #   nothing (`src/components/CLAUDE.md`); phone-bars, a phone's two
                     #   reading bars (Search in the top row, hiding
                     #   together on a scroll down); header-return, the
                     #   header that comes back on any scroll up, with the
                     #   line under it, on every other page but Study's
                     #   own (`src/components/CLAUDE.md`); link-button, a link
                     #   that answers as a button once a script takes it
                     #   over (the bar's Search and Menu, the place line's
                     #   Search, the picker's ways in); passage-picker,
                     #   the passage picker (the panel, the phone's sheet,
                     #   and /read; `src/components/CLAUDE.md`);
                     #   place-line, the place line's Search, which opens
                     #   the page's one box in place of the line;
                     #   keyboard-shortcuts; print-radios, which sets every
                     #   radio button back after the print dialog (Edge
                     #   clears them all; see "Printing and handouts");
                     #   display-tray, the Display tray ("Aa"; its markup is
                     #   src/lib/display-tray.mjs, the keyboard
                     #   shortcuts' switch at its foot, its keys folded
                     #   under it; Q492);
                     #   install-offer, the site's offer to install itself
                     #   as an app, on a computer only (E225; the manifest
                     #   note in `src/styles/CLAUDE.md`);
                     #   verse-image, which draws and
                     #   hands on "Share image…"; panel-flyout, the one
                     #   flyout row the panels share; glossary-entry-links, the
                     #   copy-link buttons on /glossary; contents-line, the
                     #   line under the header on a page read in parts (the
                     #   part in view, ‹ ›, the list, Back to top), whose
                     #   hosts are glossary-line (the glossary's, with its
                     #   order switch) and about-line (About's sections),
                     #   and contents-rail, which marks the part in view in
                     #   the rail beside some pages
                     #   (`src/components/CLAUDE.md`); glossary-selection,
                     #   its selection panel; panel-pieces, what every
                     #   panel is built from; keep-reading-place,
                     #   which holds the reader's line through a reflow;
                     #   tip, the one tooltip for icon-only controls
                     #   (setTip; hover and keyboard focus, never `title`);
                     #   scroll-fade, what says where a box that scrolls is
                     #   cut off, on every page (`src/styles/CLAUDE.md`,
                     #   "What is cut off fades");
                     #   float-window, a window that stays open until
                     #   answered or closed (Study's windows, Back up and
                     #   the commands among them, and
                     #   greek-commands, the Greek search commands window,
                     #   whose top is greek-builder, the menu-based search
                     #   builder);
                     #   desk-gate + desk/, Study, the Study Desk (its
                     #   Sheets in desk/sheets/), and
                     #   desk-frame, what every page knows about its panel;
                     #   see `desk/CLAUDE.md`, "The rules";
                     #   account-gate, the account pages' only static
                     #   script, which reads their switch and imports
                     #   desk/account/page.js dynamically; see
                     #   `desk/account/CLAUDE.md`)
```

## Copying, sharing and printing scripture

### Sharing part of a verse

Some verses are worth sharing in pieces: a verse that introduces a quotation
and then sets it as poetry (19 published block quotes continue a verse this
way — 1 Peter 2:6, 1 Timothy 3:16, 1 Corinthians 6:18), or a mid-verse speaker
change that opens a new paragraph.

**The anchor is the block's own id, which every authored paragraph and
blockquote already has** (`john-8-p9`, `1peter-2-p2`). Nothing extra is
authored for this. Those ids are already book-namespaced, so the same anchor
resolves on a chapter the page has read on into: `prepareLitBlocks`
(`src/lib/read-on.mjs`) prefixes only `id="vN"` and leaves them alone.

`verseParts()` in `chapter-tools.js` groups a verse's `data-verse` spans by
their **outermost** block, so a poetry quotation is one part rather than one
per line, and narrows each part to that verse's spans, so a blockquote holding
two verses doesn't hand back both. When a verse has more than one part, Copy's
choices in the verse menu end with an "Or copy one part" group, one button per part, copying the
part's text plus the reference plus `#<block-id>`. Text set as lines — a
blockquote, or a paragraph broken with `<br>` — keeps its line breaks (for
poetry the line structure is part of what is being quoted); prose parts join
with a space. `partHighlight()` makes those anchors highlight on arrival
the way `#v16` does, rather than merely scrolling.

Parts are offered for a single verse only — a range already spans blocks by
nature, and a button per block would bury the whole-range actions.

### Sharing a selection

The general form of the above: select any run of scripture text and a panel
offers the verse menu's actions under the same names (see "One set of
actions, two ways in," below), for a half-sentence, a phrase crossing two
verses, or part of a poetry quotation. It runs on every chapter the page
holds, each a view of its own (`attachChapter`), and in Study's LIT tabs,
where a selection dragged onto a sheet or into a collection reads the
same share (`selection()`, from `attachVerseTools`; `desk/sheets/CLAUDE.md`,
"Parts a tab beside offers"). A selection crossing two chapters shares one chapter's part of it, since one
reference names one chapter, and every link it produces, Copy link's
included, is that chapter's verse link (`/john-3#v16`).
Four owner decisions (2026-09) shape it:

1. **It sits beside the selection, and the side follows the input**, not the
   screen width (`lastPointerType` decides). A mouse selection gets the panel
   just above the text, never a bottom sheet, even in a narrow window. A touch selection shares that space with the phone's
   own Copy / Share bubble, which a page can't add to or move, so
   `placeBesideTouchSelection` takes the side the bubble isn't on. That is
   normally just below the selection, clearing the drag handle. When a
   selection near the top pushes the bubble down, it goes below the bubble.
   With no room below, it goes above the bubble. The two clearances are
   estimates, because no API reports where the OS draws its menu. **A bar
   pinned to the bottom edge was rejected on a real phone**: it was easy to
   miss, and it covered any selection made near the bottom of the screen.
2. **The reference uses plain verse numbers** ("John 3:16", never "16a"),
   covering every verse the selection touches. The quoted words already show
   it's partial.
3. **The link is the ordinary verse link** (`#v16`, `#v16-17`), not a
   `#:~:text=` fragment, which would be long and silently fall back whenever
   the words cross a footnote letter.
4. **Ordinary copying (Ctrl+C) is left alone.** The reference is only ever
   added on request. Appending it to Ctrl+C was rejected as clipboard hijacking.

**`joinPieces` is the one join rule** behind both panels' Copy, the
per-part copy, and a verse image, so selecting whole verses
copies exactly what the verse menu does (checked against every verse and
adjacent pair on 15 chapters). Don't give the selection its own joiner. The
image passes `numbers: false`, which drops the verse numbers a range carries
inline and changes no other boundary. Three details are easy to
break:

- A selection boundary inside a verse number or footnote letter is moved out
  past it (`excludeMarkers`). A range lying wholly inside one clones as bare
  digits, with no `<sup>` left for `blockText` to strip.
- Mid-word boundaries snap out to the whole word, within one text node. An
  apostrophe or hyphen counts only between letters, so a closing quote is
  never pulled in.
- The panel's `mousedown` is `preventDefault`ed, or pressing a button clears
  the selection first, **except on a field that takes typing** (a text
  input, a textarea, a select; `takesTyping`), which the press must focus
  or the cursor never goes there (E325: Save's New label, a bookmark's
  Name). Those fields show only after a button press, so `acting` keeps
  the panel open as the field takes the selection away. On a phone the tap clears it anyway, so the buttons
  act on the share computed when the panel opened, never on the live
  selection, and `acting` keeps a pressed panel open until it finishes.

**A mouse drag that ends off the text ends where the pointer last was over
it** (BA23; `endOffText` in `chapter-tools.js`, rule in
`src/lib/selection-end.mjs`). A browser puts a selection's end at the
element under the pointer in document order, so a drag ending over
something drawn over the page but written at the end of `<body>` (a Study
Desk window, a margin note) or over another Study pane put the end after
the rest of the chapter, and a note saved on it covered every verse to the
end. The pointer's last caret over a view's text is kept during the drag,
and the page's own selection is moved there, so what is highlighted is
what the panel offers. A drag that goes past the text's end (below it going
down, above it going up) still runs to the end, as before.

A footnote letter, verse number or key term clicked inside a live selection
opens its own panel, and the selection survives the click, so the next
`selectionchange` settle would reopen the selection panel over it. `openedKey`
(the selection the panel last opened for, which a pointerdown doesn't clear)
lets that panel keep the screen while the selection is unchanged.

**It is placed clear of the selection and can be dragged aside** (owner,
2026-10-14), by its header, as the verse menu is. A mouse selection tries
above, below, then to the right and left of the selected words
(`placeClearOfSelection`, `panel-pieces.js`); where none fits whole, which the
Study Desk's extra rows make likely on a short window, the panel is squeezed
into the roomier strip above or below and scrolls there; only a selection
filling the window leaves it covering some of it. A finger keeps
`placeBesideTouchSelection`. It has no ×, since it closes with the selection, on
a tap elsewhere or on Escape. Dragging marks it `acting`, as a button press
does, because a finger on it clears a phone's selection.

The panel never takes focus, so the verse-number menu stays the keyboard and
screen-reader route to the same copy.

### One set of actions, two ways in

The verse menu and the selection panel offer **the same actions under the
same names, in the same order** (owner, 2026-09-29; Featherboa's BS-09),
**built from one list, `src/lib/verse-actions.mjs`** (`SITE-FEATHERBOA.md`,
"Beside scripture"): **Highlight, Note, Save, and Bookmark on the first
line, Copy and Share on the second** (BVJ, Checkpoint A, Q149; Save since
E324), an icon and a
word each, then a hairline and the rows **Add to sheet… and Show in
Notebook** (Add to collection… went with E324, Save's Collections
taking its place). The list is pure (keys, words, icons,
lines, and which are Study's), so shared code imports it, and
`test/desk-verse-menu-order.test.js` holds both panels to it. An action's
name, order or icon changes there and nowhere else; `labelOf(key)` names one
anywhere. Only the verse menu's extras are its own: the range hint and "Or
copy one part" (under Copy's choices), both about whole verses. **The two
panels are 420px wide** (times `--panel-scale`; a footnote's is 380)
whatever their choices hold, so opening them never moves an edge;
OpenDyslexic's lines wrap whole, and a phone's sheet keeps its full width
(`global.css`).

**`verseActions` (`panel-pieces.js`) builds the frame**: the two lines with
every action hidden (a line with none showing is hidden too), and an empty
place for each row. `chapter-tools.js` takes Copy and Share itself
(`panelActions`) and offers the panel through
`lit:panel-actions` with two functions, by which Study takes the rest by key
(`desk/actions.js`, `desk/save-choices.js`, `desk/sheets/sheet-add.js`):
`action(key, onPress, { choices,
reset })` shows a top action and runs `onPress({ button, show, hide })` on
each press, and `place(key, node)` fills a row (`"print"` joins Share's
choices). A place is fixed, so the order holds whenever Study answers
(`desk/first-stage.js` replays the event into a panel already open).
`append` stays for a listener that only adds at the foot (the glossary's,
below). **Without Study the panel is Copy and Share on one line**, with no
rows; this file never imports desk code.

**Each top action acts in one press, then shows its choices beneath it**
(BS-02), one action's at a time, **except Copy, Share, Save, and Bookmark,
which only open theirs** (BVJ, Q170, 2026-11-28: Copy never copies by
itself; Share the same since Q149; Save and Bookmark since E324, BVJ: “the
Save button being included there”). Pressing **Copy** always opens its choices (a
disclosure: `aria-expanded` and `aria-controls`, no `aria-haspopup`, since they are no menu), focus
going to the first: **Copy text** (the words, the
reference and the verse link, in both clipboard flavors; "Copy verse"
couldn't name half a verse), **Copy link**, **Copy with footnotes** (the
handout; see "Printing and handouts"), then a single verse's parts
(`COPY_CHOICES`, `verse-actions.mjs`). Escape in them puts them away and
returns focus to Copy (`escapeBack`, `verseActions`), the menu staying
open. The choice that copied turns to "Copied" with a check, or says
"Couldn’t copy. Try selecting the text." on itself (`copyButton`), and the
panel closes a beat after a copy: that panel only (`closeAfterCopy`), so the
next verse's menu, opened within the beat, stays open. **Highlight, Note, Save, and
Bookmark are Study's** (`desk/actions.js`, `desk/save-choices.js`; saved
passages and bookmarks are `desk/CLAUDE.md`, rule 13): Highlight marks in
the last color used and offers the four colors and Remove highlight; Save
and Bookmark write nothing until their choices' own button (Save, under
Collections, and on verses saved exactly "Saved" with the labels too and Unsave; Add bookmark with a Name, or a
bookmark's Remove, Edit…, and Start following), which closes the menu and
lets go of a selection, as Highlight and Add to sheet do (`finish` in
`desk/actions.js`; words left selected under no panel would reopen it only
once the selection changed); Note opens the editor in the menu's place, so
it has no choices (`aria-haspopup="dialog"`). **Focus stays on the pressed
button** (`aria-expanded`, `aria-controls`), and the box of choices
(`.lit-panel__choices`) moves to just after it, so Tab reaches them next
while the stylesheet draws them under the whole row. Pressing another action
puts the first's choices away. What a press did
is said (`say`, a polite live region), since a button's new word isn't
announced. **A panel whose choices change its height is placed again**
(`panelShift`): one above its verse keeps its foot, so the verse stays
clear, and goes below the verse once it no longer fits above; one below its
verse, or one the reader has dragged, stays put, moved up only as far as the
window's foot needs (E179).

**Share's choices open beneath its line, as Copy's do** (Q149, c7d4aa90):
**Share text…** (the share sheet, with the words and the link, E39; only
where the browser has one), **Share image…** (its ellipsis because it opens
questions, E111), and Study's **Print…** (any chapter the Read page holds,
E270; `desk/CLAUDE.md`, rule 19). Share image…'s questions (Ink or Paper, then
Square or Story) take its place on a line of their own, and Print…'s three
choices take Print…'s the same way; starting one step puts the other back,
putting Share's choices away puts both back (its `reset`), and Escape in
them returns focus to Share. With no share sheet and no Print, Share holds
Share image… alone. **Add to sheet… is a flyout** (Study's; SE-30). **Show in Notebook**, the last row, opens the Notebook's
This verse at the menu's first verse, on every chapter the page holds (BS-08, BS-20,
WB-14). Study's LIT tab has neither it nor Print (its More has Print…).

**`flyoutRow` (`panel-flyout.js`) is the one flyout**, the panels' and
Study's rows' (desk code imports it): a kit button with its icon, its words
and a chevron, carrying `aria-haspopup="menu"` and `aria-expanded`, opens a
`role="menu"` fixed to the window (`.lit-flyout*` in `global.css`); hover
opens it, a click, Enter or → move focus in, Escape or ← step back. It stays
open while the pointer rests on it or focus is in it, re-checked when its
close timer fires, so a step swapping its buttons doesn't shut it. **In
every menu, here and on the Study Desk, the arrow keys, Home and End pass
over a disabled item** (`disabled` or `aria-disabled="true"`; BVJ,
2026-11-07, DK3-7), and opening a menu focuses its first item that isn't; a
disabled line that can't be used shows its reason beside it for the eye.
**That reason is also the menu's description**, since a reader who arrows
never lands on the line: the menu carries `aria-describedby` to a visually
hidden note that says "Widen left pane is unavailable: it goes no further." for
each such line (`describeUnavailable` in `desk/menu-reasons.js`; call
`refresh()` whenever a line's state or reason changes while the menu is
open). A line disabled with no reason (a busy button) adds nothing. **No
menu or flyout runs past the window's foot or over the header** (E179; BVJ,
2026-11-19 and 2026-12-02; “Windows keep to the screen,” below): one
whose lines change while it is open is placed again at each step, and one
taller than its room stops 8px from its end and scrolls inside itself. A
menu fixed to the window closes on any scroll outside it, so a foot off the
screen could never be read. The selection panel passes `pointerFocus: false`,
so a mouse click never moves focus into it (the panel never takes focus; a
keyboard press does). **A click on a flyout that hover opened takes it
rather than shutting it** (Audit 3, NB3-1): the pointer opens it on the way
to the row, so that click is the one the reader came to make; only a click
on one a click or a key opened closes it. Being fixed to the window, it
can't follow its row, so a scroll or a press anywhere else (the panel's
grip included) closes it (NB3-12), and it never hides with focus inside:
focus goes back to the row first. A row of buttons in it is `role="none"`
and a line of words describes the menu (`aria-describedby`) rather than
sitting in it (NB3-11). **A failed image gives Share text… back** (NB3-2):
when the image step ends in "Too long" or "Couldn't make the image", the
reason takes the step's place among Share's choices, with Share text…
still there and a keyboard reader's focus on the reason; in the chip
layout the step drops `lit-image--open`, which gives the Share text… chip back beside it. No
explanatory hint text is added to either panel. The verse-number menu stays
the keyboard and screen-reader route to all of it.

**The glossary has a selection panel too** (owner, 2026-10-09), for every
reader: selecting words in an entry's definition offers **Copy entry text**
(the words, "— Glossary: Flesh (LIT)" and the entry's link) and **Copy entry
link** (`src/scripts/glossary-selection.js`). It is the Read page's
selection panel in miniature, built from `panel-pieces.js` (`menuButton`,
`panelRow`) with the same settling, placement, word snapping and
never-take-focus rules, clamped to one entry's definition. It sends
`lit:panel-actions` (`view: "glossary"`, with `append` alone) for Study's
note on an entry (`desk/prose-actions.js`, off in version 1). The entry's
copy-link button says what it does in words, "Copy link," beside the copy
icon (Featherboa's GL-10: copy is not one of the icons that may stand
alone, `Icon.astro`), so it has no tooltip; it was a copy icon with a chain
on its front sheet and hover text (owner, 2026-10-09), since a bare chain
reads as a link that goes somewhere.

**Opened by a finger where Study is off, both use the chip layout with
Study's actions absent** (BS-10, PH-16 to PH-20, Q170): **Copy** alone
across the top (the kit's tinted button with its icon, opening its three
choices beneath it), then **Share text…** and **Share image…** in one row
of exact halves. No Share and no Print: a phone's own
share sheet prints. That is the phone's verse sheet, a tablet's card, and a
finger's selection panel; with no share sheet, Share image… is the row's
alone, and a single verse in parts keeps "Or copy one part" under Copy's
choices.

**Opened by a finger with Study on, both use the chip layout**
(`.lit-panel--chips`): the
same actions as the kit's tinted buttons, flat, with no flyouts (E39). The
top actions keep their two lines, each wrapping whole, and a pressed one's
choices show beneath its line as they do for a mouse. Share's choices are
Share text… and Share image… in one row (`panelRow`); once pressed,
Share image…'s questions take the row over from Share text…, so the panel keeps its
height, and a missing Share text… (no share sheet) leaves Share image… the
whole row. Study's Print puts its three there flat, under a small heading,
"Print," as Add to sheet… puts its lines under its own. The owner's rule is that **every row with two buttons is split the
same way**, in either panel: exact halves. Three share their row evenly
without going narrower than a label. A label never breaks: a button too
wide for its share wraps to a line of its own, which is a one-button line,
not a two-button row split differently. Measured in 2026-11 from the fonts'
advance widths (the 15.2px panel type, the labels plus the chips' own 8px
of side padding, before they became the kit's; not measured since): at
360px "Share text…" and "Share image…" fit one row in the phone sheet
(halves of 166px) in all three fonts, and in the selection panel (154px) in
Inter and Atkinson. "Share image…" needs 119px (Inter), 111px (Atkinson)
and 162px (OpenDyslexic), so in OpenDyslexic's selection panel it takes a
line of its own, as the rule allows (E111; the ellipsis cost 13px). Since
Featherboa's Phase 1 the panels' controls are in Atkinson, the controls'
face, which fits.

**The verse menu follows the input, as the selection panel does** (owner,
2026-09-29), not the screen width, and **the text it covers must always stay
within reach** (owner). So:

| Opened by | Layout | Where |
|---|---|---|
| a finger, under 700px | the five (chips with Study) | a short bottom sheet over the bars, the page dimmed; the text scrolls out from under it |
| a finger, wider (tablet) | the five (chips with Study) | beside the verse number, pinned to the screen so the text scrolls under it, and draggable |
| a mouse or the keyboard | rows | beside the verse number, scrolling with the text until dragged, then pinned where dropped |

Every verse menu closes on its ×, Escape, tapping its lone verse number
again, or a tap or click anywhere else, like every other panel, and none
closes on a scroll. Tapping another verse number extends the range instead.
A finger's menu does not ignore taps elsewhere so the text under it could
be tapped: the owner found that annoying (2026-09-29), and the sheet's
scrolling and the card's drag keep that text within reach anyway.
Every verse menu has a ×, and every one beside its number drags by its
header (the grip), because a menu moved off the text needs its own way to
close. Extending a range reopens the menu where it was put. A mouse never
gets a sheet, even in a narrow window, and neither does a mouse selection.

The phone sheet was picked from four mocked placements (2026-09-29); the
old sheet of full-width rows covered about 40% of the screen and the tapped
verse itself whenever that verse sat low. The selection
panel keeps its own placement (decision 1 above) and closes when the
selection clears.

### Windows keep to the screen

**Nothing that opens puts itself off the screen or over the header** (BVJ,
2026-12-02, of a bookmark's window that grew past the window's foot as a
label was added: “It shouldn't be able to move or expand itself off the
screen. I had to scroll the whole screen down to see it. … That should be
true of all dialogue boxes or windows that open sitewide. … They also
shouldn't be able to cover the header.”). **`window-room.js` is the one
place that knows the room**, and every window, menu, panel, and dialog that
places itself asks it; a new one does too (`test/window-room.test.js`).

- **The room** (`windowRoom`) runs from the header's foot to the window's.
  The header is the header, the line that stays under it
  (`.place-line--sticky`), and Study's title row. One that has gone leaves
  its room, and one coming back is counted at its place at once.
  `roomAround(el)` cuts the room to the box an element scrolls in (a
  sheet's floats, a text part's menus).
- **What opens is placed in it, grows in it, and is dragged in it**
  (`keepInRoom`, `lit-panel.js`; `float-window.js`): one that grows, by the
  reader's own press too, moves up by what runs past the foot, never above
  the room's top, and one as tall as the room (`--window-room`) scrolls
  inside itself, its name and × staying at its top (`src/styles/CLAUDE.md`,
  “Nothing that opens covers the header”).
- **As the header comes back** (`watchRoom`), what is fixed to the window
  moves down below it: a dragged or pinned panel, a float window, the tour's
  card. What scrolls with the page is the reader's to scroll: it goes under
  the header, and past the window's foot, with the words around it.
- **A modal dialog and a phone's sheet are told the room's top**
  (`roomFor`, `--window-top`), which their stylesheets stay below: the
  passage picker, the menu sheet, Go deeper, a launch's announcement, a
  sheet's Share. The dim behind one covers the header, and present mode is
  the whole screen.
- **The header's own menus, its search, and the Display tray** hang from the
  header's foot and may lie over the line.
- **A page's own search box** (/articles) keeps its results to the screen
  and off the line too (`holdTray` in `searchbar.js`; `trayRoom`): under the
  field, or over it where there is more room. A phone's, in the top row, is
  as wide as the row and ends above the bar at the thumb.

### The phone's sheets and the tablet's panel

Featherboa's Phase 5 (`SITE-FEATHERBOA.md`, "The phone," "Beside the
text," and "A whole book"; PH-16 to PH-25, WB-21, WB-22, SZ-18, SZ-19).
Under 700px (`PHONE_QUERY`) a verse menu a finger opens and every panel of
text (a footnote, a key term's card, a reference preview) is a sheet rising
from the window's foot (`lit-panel.js`), and so is Go deeper's
(`go-deeper-sheet.js`); the menu sheet and the passage picker's are the same
family (`src/styles/CLAUDE.md`), with the same handle and drag since Q175.
What they share is `bottom-sheet.js`:

- **A handle and a finger's drag** (`sheetHandle`, `dragSheet`): down past
  a quarter of its height, or flicked, a sheet goes, finishing its travel;
  less, and it comes back. A panel of text opens as tall as its words up to
  about half the window (55dvh) and drags up to the window less 48px (or
  less the bar at its top, where that is taller), its handle and header
  staying put while its words scroll; down from there it returns to its own
  height. A keyboard has the × and Escape.
- **The page dimmed behind it at Large** (`--color-scrim`). The verse and
  text sheets aren't modal, so their dim (`.sheet-scrim`, `dimPage`) takes
  no taps: a tap on another verse number still extends the range and one
  elsewhere closes it. Go deeper's is a modal `<dialog>`, as the menu
  sheet is. Reduced motion moves nothing.
- **The bars held** (`holdBars`: `html[data-sheet-open]` and `lit:sheet`,
  which `phone-bars.js` reads): a sheet rises over the bottom bar, and both
  bars are there when it closes.
- **Focus in and back**: it moves into the sheet, and goes back to what
  opened it (the verse number, the letter, the Go deeper link) without
  scrolling the page, whichever way the sheet closed.

A footnote's sheet marks the word its letter hangs on (`lit-fn-word`, the
selection's green tint), scrolling it above the sheet when the sheet would
cover it; the margin and the popover mark nothing.

**Go deeper and the footnotes under 1100px** (`go-deeper-sheet.js`, WB-21,
WB-22): where Study isn't and with the verse numbers on, a chapter's
Go deeper section and its list of footnotes leave the reading flow
(`html[data-deeper-sheet]`, `reading-page.css`) and open as one sheet on a
phone, the window's height less 48px (or less the bar at its top), or on a
tablet as a panel over the window's right edge, from the foot of the header
and the line down, as wide as the margin column at the reading size. Two kit
tabs: "Go deeper" (the section's rows, cloned) and "Footnotes" (every note
whole, with its letter and "Verse 16," which closes it and goes to the
verse). Three ways in: the heading's Go deeper, heard in the capture phase
so `read-on.js`'s scroll stands aside (on a phone the page's own chapter
draws no heading row until one loads above, so a stand-in "Go deeper" waits
where the section was); "See in footnotes →," whose `lit:footnote-home` it
answers and cancels, opening Footnotes with the note marked and focused; and
an address naming a note or the section. A tablet's footnote keeps its
popover. A link in it goes where it says, with no reference preview, which
would open under the dialog. Where Study runs (a computer), at any
width, nothing here acts, and paper and readers without JavaScript keep both sections in
the flow. **One note is drawn by `footnote-item.js`** for this tab and
Study's Footnotes tab (`desk/footnotes-view.js` imports it, never the other
way round), so the two draw a note the same way.

### Verse images

**"Share image…"** (E39, E111) closes the verse menu and the selection panel, so it
works from both (audit X8, owner 2026-09-28). It draws the passage in the
share-card design, in the reader's browser, and hands it on: the phone's
share sheet on a phone or tablet, a download on a computer, told apart by the
OS (`isAppPlatform`, the app announcement's test), never the screen width. A
tablet whose browser passes for a computer's (iPadOS reports a Mac, an
Android tablet in desktop site mode reports Linux) is told by its touch
screen.
Nothing is stored, and nothing leaves the device until the reader shares it.
The pieces are `src/lib/verse-image.mjs` (the design and the typesetting,
pure and unit-tested with a fake measure) and `src/scripts/verse-image.js`
(drawing, and the button). The owner's decisions, made from an exploration
page drawn by the same code:

1. **One button that becomes the next question** each time it's answered:
   "Share image…", then Ink or Paper, then Square or Story, then the share
   sheet or the download. Each question is one row the height of a button,
   so the panel never moves while it changes.
2. **Two looks**: Ink and Paper, Featherboa's two colors (`#1D231C` and
   `#FAFAF8`), each the other's ground (queue Q22). **Both sizes**: 1080
   square and 1080×1920 story, whose content stays inside the area
   Instagram's own controls leave clear.
3. **The verse in Source Sans 3** (the screen's 400), **the reference in
   Fraunces** (500, as a heading), and **one small line under the verse**
   (Featherboa, `SITE-FEATHERBOA.md`, "Off the screen"): the emblem and the
   reference at the left, "Liberation & Inclusion Translation" over the
   address (Source Sans 3, 500, in the quiet ink) right-aligned at the right.
   There is no green bar and no lockup at the top; the emblem is the only
   green, and Inter is gone from the image. The text is Copy's
   (`joinPieces`, footnote letters and bracket markers gone, poetry kept as
   lines) without the inline verse numbers, since the reference names the
   verses. The sizes are proportions of the 1080px width, one rule for both
   (`FOOT` in `verse-image.mjs`): margin 96, emblem 72, reference 40, small
   line 28, so Story is the same layout, taller (its box sits inside the
   apps' clear area). The reference steps down a pixel at a time, to 28, when
   it would run into the name (`fitRef`). **The canvas names the faces as CSS
   does** (`"Source Sans 3 Variable"`, `"Fraunces Variable"`), and the script
   loads them with `document.fonts.load(font, sample)` **for the text it is
   about to draw**, since `faces.css` splits the files by character range and
   a canvas fetches none itself. A canvas can't set Fraunces's softness and
   wonk, so its reference is drawn with the font's defaults. Each look's text
   colors hold 4.5:1 on its background (`test/verse-image.test.js`).
4. **The chapter's own address** on the image ("litbible.net/john-3"), always
   the site's name whatever host drew it. The owner counts it as the link back
   the license's social-media exception asks for. The share sheet also gets
   the same text Share text… sends, link included.
5. **Length is measured, not counted.** The text is set at the largest size
   that fits, lines balanced, down to a floor that stays readable where the
   image is seen (40px on a square, about 13px in a phone's feed; 44px on a
   story), and a size whose floor can't hold it isn't offered. The box is
   the whole space above the foot line, so more fits than the 100 and 135
   words of prose measured in the first design; poetry fits less. When
   neither fits, the button says so instead of offering colors.

**Safari only opens the share sheet from a fresh tap**, the same rule that
shaped `copyLater`. So both images for the chosen look are drawn while the
size question is showing, and the last tap shares one already made. If a slow
phone isn't done in time, the button asks for one more tap ("Share image")
rather than failing. The fonts are the site's own `@fontsource` faces, loaded
into the canvas with `document.fonts.load` before anything is measured, since
a canvas can't wait for a web font by itself.

### Printing and handouts

The license lets a study guide or bulletin quote the text **and its notes**,
provided the notes stay with the verses they explain and the work carries a
fixed attribution notice (/license, "Noncommercial use" and "Quoting the
LIT in a commercial work"). Two features serve
that, and both print the notice from **one constant, `LIT_CREDIT_LINE` in
`src/lib/lit-credit.mjs`**, which /license also renders. Change the
notice there or nowhere.

- **`src/styles/print.css`** (imported by `Layout.astro`, all `@media print`)
  prints a chapter or an intro as text and notes only: black on white in
  any theme, in the screen's faces (Source Sans 3, Fraunces headings; a
  reader's accessibility font prints as chosen), 12.8pt times the Display
  tray's text size (12pt refit to Source Sans 3's letter height), with the
  header, tools bar, Previous/Next, and panels gone. A chapter opens with a
  **drop numeral** in Fraunces, from the `data-print-number` `[slug].astro`
  writes on `.chapter-paragraphs`, in place of its heading row and verse
  1's number. The footnotes follow the chapter in two columns, never cut,
  and the SBLGNT's one sentence ends the credit after them, the addresses
  it links written out. **The running head and
  footer are page-margin boxes**: the passage, the translation's name, and
  from page 2 the page number across the head; page 1's number centered at
  the foot (the Sheets' rule) over the address and `LIT_CREDIT_LINE`.
  print.css sets their look; their words are `@page` rules per chapter,
  written by `src/lib/print-head.mjs` and emitted by `PrintCredit.astro` as
  `<style id="print-page">`. The glossary and an article, which have no
  passage, put their title alone across the head over the same foot
  (Layout's `printHead`, `printLearnCss`).
  **A page that has read on into other chapters prints one chapter with its
  notes, the chapter in view** (WB-37): read-on.js marks it at
  `beforeprint` (`html[data-read-on-print]`, its parts
  `[data-read-on-printing]`), `reading-page.css` hides the rest, and
  read-on.js rewrites `#print-page` and the credit's address for it. A
  Study print is of the chapter it names (`data-desk-print-chapter`, the
  verse menu's Print…, E270), else of the page's own, which also prints when
  the chapter in view is a draft's entry. `PrintCredit.astro` also adds the
  notice and the page's address ("litbible.net/john-3") at the end, for a
  browser that can't draw page-margin boxes (in Chrome it repeats the
  foot); it is a
  `hidden` element the stylesheet reveals, so no screen or screen reader ever
  meets it. Most rules are `!important` because page and component styles
  bundle after it. Check a change by printing real PDFs (headless Chrome's
  `--print-to-pdf` against a built `dist/`): the Browser pane cannot emulate
  print media, and four of the fixes here (Read View's phone-width
  gutter, superscripts opening up their lines, a long note held whole leaving
  a third of a sheet blank, and a poem held whole doing the same, E178)
  showed only on paper. **Nothing long is held whole**: a poem breaks
  between lines, a verse's first line kept with the next and neither end
  left with one line, and only a figure, an image or an article's quotation
  keeps `break-inside: avoid`. To see a break, push the text down with a
  spacer until the passage crosses a page, and print before and after. Two
  traps in that check:
  1. **Set print media and wait for the fonts before printing** (over the
     DevTools protocol, `Emulation.setEmulatedMedia` `{media: "print"}`, then
     `document.fonts.ready`, then `Page.printToPDF`). A page laid out for
     the screen may not have loaded the italic, bold, or Fraunces letters a
     print draws (Study's prints wait for them: `printFonts()` in
     `desk/print-notes.js`), and the PDF comes out in a stand-in.
  2. **`pdftotext` can't see glyph changes.** Chrome's PDF maps a ligature
     glyph back to its letters, so a label drawn as "ﬀ" + "f" still
     extracts as "fff". Read the drawn glyphs from the content stream
     instead. That is how the footnote letters were checked when they got
     `font-variant-ligatures: none` (`global.css`, screen and print alike):
     Source Sans 3 and OpenDyslexic both join f+f, so "fff" would read as
     a different label (Phase 8 checked it both ways: as built, no glyph in
     a PDF of John 1's letters maps to "ff"; with the rule overridden, one
     does).
- **Edge clears every native radio after the print dialog closes** (E216),
  about 100 ms after `afterprint`, with no event and no script behind it, so
  a Print or Ctrl+P left the Sheets toolbar's Version and Paper choices
  (gone with /sheets' own views in Featherboa's Phase 13) and the Display
  tray's settings (native radios until Phase 4) with no dot showing. `print-radios.js`
  (imported by `SiteHeader.astro`, so on every page) holds the radios checked
  at `beforeprint` and sets them back for three seconds after `afterprint`,
  only where nothing in their group is checked. **A new radio group needs
  nothing**, but a view must not depend on a radio's `checked` surviving a
  print: draw from its own variable, as `choices()` does. A check of print
  code that touches the page has to run in headed Edge (headless printing
  and dispatched print events never showed it).
- **"Copy with footnotes"** in the verse menu (`getHandoutText` in
  `chapter-tools.js`) copies the verses with each footnote letter kept as
  "[a]", the reference, each cited note in order, then the notice and the
  verse link. The verses join per `joinPieces`, so they match Copy's
  exactly apart from the letters; `blockText` keeps the letters only when
  handed a `notes` array. **The clipboard gets two flavors** (plain text and
  HTML), so italics and bold (the transliterated Greek in the notes, an
  emphasized word in a verse) survive a paste into Word, Docs or Mail. Copy, a part's
  copy, the selection panel's Copy and the glossary's Copy entry text do
  the same. Each verse piece
  carries `text` (plain) and `marked` (each `<em>`/`<i>` and `<strong>`/`<b>` run
  bracketed with private-use markers by `markEmphasis` in `handout-rich.mjs`), and `joinPieces(…, { rich: true })`
  joins the marked form. `src/lib/handout-rich.mjs` reads marked text as plain
  (markers removed, byte-identical to the old text) or as HTML (`<em>`,
  `<strong>`, `<sup>`). **Verse numbers and footnote letters are superscript in the
  HTML flavor** (BVJ, 2026-10-15): `joinPieces(…, { rich: true })` wraps each
  inline verse number in `VN_ON`/`VN_OFF`, and `blockText` and `assembleHandout`
  wrap a handout's footnote letters (in the text and before each note) in
  `FN_ON`/`FN_OFF`. Plain text reads as it always did ("17 God…", "[a]"), so the
  handout's letters are now marked, not literal brackets. Copy carries no
  footnote letters, and a range's first verse number is left out of it, as in
  plain. Links and other markup stay plain on purpose; Copy link, Share text… and a verse image stay plain. A note's own blocks each take a line, which is what
  keeps the 1 Corinthians 11 chiasm outline legible. Notes skip the
  bracket-marker strip (`tidyLines`, not `cleanForShare`), since a note is
  quoted as it stands. Both layouts go through `assembleHandout`.
- **The selection bar copies a handout too** (`selectionHandout`), wherever
  it opens, so a handout can start mid-verse. In a LIT tab on /study the
  handout reads the notes from the chapter's page, fetched when the bar
  opens (the view's `scope`, `chapter-tools.js`). Three things make that
  work:
  1. **A selection's ends are recorded as counts, not DOM positions**: how
     many characters of the verse come before each end, with verse numbers,
     footnote letters and all whitespace left out (`countable`). Both views
     render the same source, so those characters match on both pages even
     where their whitespace differs. A verse whose text doesn't match is taken
     whole rather than guessed at.
  2. **The end moves past a footnote letter on its last word**, with any
     punctuation between (`extendOverNotes`), so selecting a word brings the
     note that hangs off it. Any letter, digit or space stops that.
  3. **The clipboard write starts during the tap**, with the text as a
     promise (`copyLater`), because Safari refuses a write that begins after
     the fetch. Where a browser won't take that form, it waits for the text and
     writes it then.

## Search

- **Search is two engines behind three client modules** in `src/scripts/`:
  - *Scripture keyword search* scans `public/search/verses.json` (built by
    `build-verse-index.mjs`) in the client — verse-exact results ("John 3:16"
    → `/john-3#v16`), whole-word/phrase matching (hyphens/apostrophes are
    word boundaries, diacritics folded: "lema" matches "lemá"). Default
    ordering is relevance (`rankVerseHits`: exact-form matches above
    related forms, more occurrences above fewer), with Bible order as the
    /search sort toggle. The file also ships the corpus `vocab`, from which
    the client derives two niceties for single unquoted tokens of 5+ chars:
    related-form matching ("liberation" finds "liberate" — the vocabulary
    is stem-grouped at load with `src/lib/word-stem.mjs`) and typo
    correction on zero hits ("jeribulem" → results for "jerusalem", with a
    "showing results for…" note; deliberately conservative — see
    `nearestVocabWord`). Quoted queries, phrases, and short tokens stay
    exact. The file (~275 KB gzipped) is fetched lazily, only when a
    keyword search actually runs. Scripture chapter pages are deliberately
    NOT in the Pagefind index.
  - *Pagefind* covers glossary + articles + book intros; *topics* come from
    `public/topics-index.json`. Intro hits render in a dedicated "Book
    introductions" group (a fifth bucket from `bucketSearchResults`, Bible
    order, titled "Mark — Introduction") so they can't be confused with
    scripture results — an owner decision (2026-07-09). A book filter still
    skips Pagefind entirely (glossary/articles carry no book value; intros
    do, but book-filtered searches stay scripture-only by design).
  - Module split: `search-core.js` holds all logic that must agree between
    the SearchBar tray and the full `/search` page (book aliases, reference
    parsing, the verse-index scanner, Pagefind query building, bucketing,
    topics-index loading); `searchbar.js` is the tray UI (loaded by
    `SearchBar.astro`); `search.js` is the `/search` page UI. Never duplicate
    parsing/bucketing logic into the UI modules — add it to `search-core.js`
    so both surfaces stay in sync. A `type="search"` box must listen to
    `search` as well as `input`, since Escape and the clear button fire only
    `search` (the /search page and the Notebook's box do). The 404 page's
    `resolveMistypedPath` lives there for the same reason. The Greek's engine and loaders (`searchGreek`)
    are `search-greek.js`, loaded through `loadGreekSearch()` so no page carries
    them until a Greek search starts, desk on or off; never import that file
    statically from anything a page loads at the start (the rules are in
    `src/lib/greek-search.mjs`, which Study's Greek pane shares). Study's
    Search tab (`desk/search-pane.js`) is a third UI over the same modules,
    and draws /search's tabs and rows (below).
  - *A jump is one parse* (`parseReferenceJump`): a reference, a book, or a
    book's introduction ("Matthew intro", "Introduction to Matthew"; E123,
    BVJ 2026-11-12) as `{ kind: "book", bookKey, intro: true }`. The tray,
    /search, and Study's Search tab then offer only the introduction, “Go
    to Matthew introduction” as the place line's arrows name it (Q56,
    Q236; no second link), and Study's opens its page in a new tab (E173).
    Otherwise /search's answer is "Go to John 3:16," and where Study runs
    a second row, "Study John 3:16," opens /study at the passage
    (`/study/?place=john-3:16`, a book at chapter 1, no `&layout=reading`); the
    tray's Enter goes and Shift+Enter studies (`studyHrefFor` in
    `search-rows.mjs`).
    The passage picker's field reads the same parse first (`readTyping`,
    `src/lib/passage-picker.mjs`), then the 404 page's guesser, and offers
    no Read View.
  - *Reference parsing* accepts a period as the chapter:verse separator
    ("John 3.16", the OSIS "John.3.16", "Rom. 8.3"): `cleanReferenceInput` turns
    a period **between two digits** into a colon before it strips the
    abbreviation periods. A comma between digits does the same ("John 3,16")
    only while no colon is present, because after one a comma lists verses
    ("Rom 8:28, 30").
  - *Index-only text is `aria-hidden`, never just `sr-only`.* The
    `pf-meta` spans in `ScriptureLayout`/`SearchLayout` and the glossary's
    `srOnly` keyword span and index block exist only to feed Pagefind.
    `sr-only` means the opposite (shown to screen readers alone), which is
    how readers heard "Glossary glossary Translation glossary…" and each
    heading's keywords read aloud. Pagefind reads the HTML, not the
    accessibility tree, so hiding them costs the index nothing.
  - *Pagefind searches metadata, not just body text.* A word in any
    `data-pagefind-meta` value makes that page a hit even though the span is
    `data-pagefind-ignore`, so **only put a meta on a page when something
    reads it, and never boilerplate shared by a whole page type.** That is how
    every intro matched "inclusion", "translation" and "lit" (a description
    meta naming the translation, now dropped). Three rules follow from it:
    1. **`image` is blanked site-wide** by `data-pagefind-meta="image:"` on
       the footer emblem (`SiteFooter.astro`). Pagefind takes the first
       `<img>` after the h1 anywhere on the page, which for intros was that
       emblem ("lit", "logo", "ring" on all of them) and for articles is a
       file name. No result shows an image. Only the static empty form
       overrides the capture; `data-pagefind-ignore` on the image and an
       empty meta element were both tried and don't.
    2. **Pagefind keeps one value per meta key**, so a list is one
       comma-separated span (`parseMetaList` splits it). One span per topic
       kept only the last.
    3. Text that belongs on the page but repeats across a page type gets
       `data-pagefind-ignore` at render: the "Takeaways on Liberation and
       Inclusion" heading ending most intros is stamped in `[book]-intro.astro`,
       and the intro files keep it plain.
  - */search is a field, one row of tabs, and the rows* (Featherboa, Phase 6;
    `SITE-FEATHERBOA.md`, "Search"). The field is the page (an sr-only "Search"
    heading), its count at its right end, and where Study runs Notebook
    actions beside it (a narrow row keeps the field and its magnifier
    together and wraps the rest under them, so the magnifier comes right
    after the field); the field and everything under it share one column
    (`SearchLayout.astro`), whose size `.scripture-main` alone scales. Under
    it one row of kit tabs with
    counts (Scripture, Chapters, Glossary, Articles, Introductions;
    where Study runs Notebook), a tab with none dimmed but still
    opening, the page opening on Scripture or the first tab with results; at
    the row's right end the book menu and the sort (Relevance, Bible order;
    book headings only in Bible order), on a line of their own, starting at
    the left (BVJ, 2026-12-02), when what is beside them leaves no room
    (queue Q76). **Where the Greek is
    searched, “English | Greek” is a line over the tabs**
    (`src/lib/search-language.mjs`; BVJ, 2026-12-01; queue Q425), followed
    by the book menu and, for a Greek search, “Notebook results,” with the
    sort at its right end (E284, BVJ 2026-12-08; the tray's controls keep
    the same order): the Greek is the other thing a search can be in,
    never a kind of result, so it has no tab and no tabs. The row is
    SearchBar's (first in the tray's controls, where the type menu steps
    aside for the Greek; search.js moves it on /search), it is told what is
    searched (`set`), and `onPick` sets the same `#searchbar-mode` value as
    ever, which holds "greek" unlisted (`addGreekMode`); going back to
    English goes back to the tab or type it was on. **A query that can only
    be Greek** (`isGreekQuery`: Greek letters, a Strong's number, or a search
    command, searched in the Greek alone) **turns the row to Greek, and
    pressing "English" clears the field** (E284, BVJ 2026-12-08, in place of
    queue Q77's unavailable English): `onPick` is told `clear`, the page
    empties the field, goes back to English and puts focus there. An arrow
    key only moves onto English then, so passing over it never clears, and
    its `aria-describedby` (a hidden line) says what a press does. An
    English query with the Greek chosen isn't one, so the reader just goes
    back. On a phone the
    tabs scroll sideways and the menus take the row under them. **The URL's
    `mode` is the tab, or the Greek**; the hidden `#searchbar-mode`
    select stays the state holder, so `search-core.js` is unchanged, and
    every kind is searched so every tab has a count. The Notebook tab is
    client-only state, not an address. **The rows are one module,
    `src/lib/search-rows.mjs`**, shared with the tray (tested once in
    `test/search-rows.test.js`): reading rows with the matched word bold and
    underlined in green, the reference answer first ("Go to John 3:16," then
    where Study runs "Study John 3:16" at `/study/?place=john-3:16`), then
    over the verses the glossary line and the chapters line. **The glossary
    line is only for an entry whose own word was typed** (its traditional
    word, a LIT word, or its transliteration: “Trust is in the glossary →”),
    and it is found in the term map SearchBar embeds in every page
    (`glossaryLineEntries`), never in Pagefind's results: Pagefind indexes
    /glossary as one page at `/glossary/` and names its entries only as
    sub-results, so a result's own address never says which entry it is
    (`test/search-page-lines.test.js`). **The Glossary tab counts every
    entry the line names**: each entry's index-only words in its heading
    (`glossary.astro`) end with its transliteration, since the Greek line
    under the pair is out of the index (Q476), so “pistis” opens on the
    Glossary tab with Faith, not on “No results.” A new word the line
    matches goes in that span too. When nothing else matched it
    follows “No results for …”. The tray shows the same
    rows and "See all results →" opens /search on the same tab, and **Study's
    Search tab is /search's** (Phase 9b2; `desk/CLAUDE.md`, rule 18): the
    same tabs, menus and rows, from the same modules. A new search
    surface takes its rows from that module. **"Build a search…"** is one
    quiet link in the field's row in the Greek only; it opens the
    `greek-commands.js` window, "Build a search," builder on top and
    "Examples and all commands" under it. Select (Study's), at the status
    line's right end just over the results (`#search-status-row`; E284), puts
    boxes on Scripture's, Chapters', and the Greek's rows only while on, and a foot bar
    reads "3 chosen · Add to sheet… · Cancel" (`desk/sheets/search-sheet.js`),
    "Add to another sheet…" (tinted) and "Close" (filled) in their places once
    an add lands, until a check changes (E299). A reference's hover preview
    never stays for a link the page has dropped (E298): `openPreview` skips a
    link gone while it waited, and the next pointer move off a hover's preview
    whose link went closes it (`dropStranded`, `ref-preview.js`).
    A topic card names the topics that matched it when they differ from the
    query (`topicMatches`, which the tray and Study's Search tab call too,
    E166 and Q444, so the three find the same chapters). One word that is
    only part of a topic finds it (`loose`, and the chapters line quotes the
    word: "4 chapters about “forgive”"), but not a little word ("the"), which
    is no subject by itself.
  - *Every page has exactly one way in* (audit U6, owner 2026-09-28).
    `SearchBar` renders once per page (its ids, `site-search-input` among
    them, are fixed), so a page that carries its own box passes `pageSearch`
    to `Layout`: chapters, intros and drafts (through `ScriptureLayout`),
    `/search`, and the articles pages. The header's magnifier
    beside "Aa" is on every page but the Read page (HD-13); on /study it
    opens a Search tab (`lit:desk-search`). **A chapter's or an introduction's way in is "Search"
    on the place line** (FP-27 to FP-31), which opens the box in place of
    the line (`place-line.js`), and `/` presses it. On a phone the line isn't drawn, and the bar's Search moves
    that same box into the top row while it is open (`phone-bars.js`), so
    the page still has one.
    Without JS the magnifier is a link to `/search`. With JS
    (`header-search.js`), on a page with its own box it takes the reader to
    that box; on any other it opens a strip under the header holding the
    ordinary `SearchBar`, so its results tray is the one chapter pages use,
    and Escape closes the tray and then the strip. Under 360px there is no
    room for a third header button (the short title ran 20–36px into them at
    320px, in every font), nor under 380px in OpenDyslexic beside its wider
    "Menu" (measured), so the icon moves into the menu sheet as its Search
    row, or leaves the page's own box as the way in. **A new page with its own `SearchBar` must pass
    `pageSearch`**, or it renders two. The passage picker's field is not a
    `SearchBar`: it goes to passages and offers a search of /search.
## Continue reading, reading on through a book, and keyboard shortcuts

- **"Continue reading" is one record, `localStorage['lit_last_read']`**
  (`{ v: 1, book, chapter, verse | null, view: "study" | "read", t }`), kept by
  `src/scripts/last-read.js`. A chapter's page writes it on arrival (at a `#vN`
  verse) and as the reader scrolls, taking the last verse number above the
  reading line, 10% of the way down the window (BVJ, 2026-10-29; it was 30%)
  but never above where a link to a verse puts its number (`readingLine`),
  which counts the scroll padding of the bars at the window's top (a
  phone's top row, or the header and the line that come back).
  On a page that has read on, the verse is the one at that line in
  whichever chapter holds it (read-on.js's `placeNow`). Read View wrote
  `view: "read"` records until it retired; they still lead to the
  chapter's page (`continueHref`). Draft chapters are
  never recorded. **The passage picker offers it
  back as its first row** ("Continue: Romans 8"; FP-07, NX-12), with nothing
  to dismiss, unless it names the page being read; the menu sheet doesn't
  (PH-14). `ContinueReading.astro` is Home's first row too (FR-07), the kit's
  tinted link with nothing to forget. It is hidden until a record exists,
  so no JS or no storage means nothing renders. Home records nothing
  (`src/pages/CLAUDE.md`, "The front page"); its row is the kit's larger
  button there (`large`, Q460). The record is unchanged. Study's LIT tab on /study writes it too
  (`desk/desk-last-read.js`, through `saveLastRead`: the LIT tab last moved in,
  `view: "study"`, after 500 ms, never a draft; BVJ, 2026-11-10). Each save also dispatches a `lit:last-read` window
  event, which only Study (its places, where it runs) hears. The privacy page's storage paragraph names it: keep
  it there if the record ever changes shape or purpose.
- **A chapter's page reads on through its book** (`src/scripts/read-on.js`,
  its rules in `src/lib/read-on.mjs`; `SITE-FEATHERBOA.md`, "A whole book";
  WB-01 to WB-12, WB-29). With JavaScript the next chapter loads below once
  the last one's end is within 2.5 windows, and the one before loads above
  only on a scroll up near the page's top (a wheel or a drag up, ↑, Page Up,
  Home, Shift+Space; not a key a control has used, as the Display tray's
  choices use Home and the arrows, nor anything over the Notebook, whose
  list it is for: `inDock`), so a link to a verse never sets the page
  moving. Each
  chapter is fetched from its own built page and parsed, never run: its
  text, Go deeper and footnotes, every id prefixed (`john-4-v16`), in an
  `article.read-on__chapter`. **`article.chapter` is the page's own
  chapter alone**, so `article.chapter > .chapter-paragraphs` is always the
  page's text (`pageTextBox` in `desk/page.js`); a bare
  `.chapter-paragraphs` may be a chapter loaded above. A run of drafts is
  one entry, and a chapter that fails to load is one with "Try again."
  **The reader's line holds** when a chapter comes in above: the page
  scrolls by what was added (scroll anchoring is off, `reading-page.css`,
  **on body as well as the root**: off on the root alone, Chrome kept a
  reader at the page's very end at the new end as each chapter arrived,
  so every one called for the next).
  **The address follows the chapter at the reading line by
  `replaceState`**, only when the chapter changes (Safari limits how often
  it may be called), so Back leaves the book; from then on
  `history.scrollRestoration` is manual and `pagehide` keeps the verse in
  `history.state.readOn`, which a reload or Back lands on. The line, the
  phone's row, the title, the picker, and the progress line follow it
  (`src/layouts/CLAUDE.md`), and Continue reading asks `placeNow`. **The
  arrows are answered in the page**: they load the chapter if need be and
  land on its heading, instantly, with focus on it; into another book they
  are links as ever. A loaded chapter gets the page's tools
  (`attachChapter`, `attachTermLens`), and `lit:read-on` (`{ type:
  "loaded", book, chapter, box }`, then `"place"` as the reader moves)
  tells the Study Desk, which takes the reading column as one of its texts
  (`desk/page.js`), so marks and margin notes draw on every chapter;
  nothing here imports the desk. Go deeper in a chapter's heading scrolls to
  its section, or where the Notebook panel runs (the section is out of the
  flow there, `reading-page.css`) sends `lit:desk-command`
  `show-this-chapter` with its book and chapter, which opens This verse at
  "This chapter" of that chapter, a chapter read on into included. Without
  JavaScript a page is one chapter with the way on at its foot; with it,
  the book's end has Next alone, since the chapters before it are on the
  page (BVJ, 2026-12-04, Q480; `ChapterCtas.astro`).
  **The reading on itself is `readOn`, given a host** (SD-39): what is read
  through (`units`), where the entries go (`before`, `after`), what scrolls
  and where its reading line is (`view`, `listen`), how an entry is dressed
  and given its tools (`dress`, `attach`), a draft's line, a failed
  chapter's link, and the way on at the end. `startReadingOn` is the page's
  host, for one book (`bookUnits`), and Study's LIT tab is another
  (`desk/lit-pane.js`), **for the whole New Testament** (`corpusUnits`;
  Q214), in its own scroller and with the tab's id in every id. A chapter is
  named by its book and number everywhere in `readOn`, never by number
  alone. Past 40 chapters the tab stops drawing the ones three tab heights
  away (`balance`, run by `prepare` before each look; `hold` keeps the line
  through it). So a rule of reading on (when a chapter loads, the line held,
  a run of drafts, Try again) changes in `readOn` once; what is the page's
  alone (the address, the title, the print, `lit:read-on`) stays in its
  host.
  `test/featherboa-continuous.test.js` runs the page and
  `test/desk-lit-read-on-dom.test.js` the tab.
- **Keyboard shortcuts** (`src/scripts/keyboard-shortcuts.js`, audit U4, owner
  2026-09-28): `/` search (the place line's Search on a chapter or an
  introduction, the bar's on a phone, and on /study a Search tab, brought
  forward or opened in the working pane), `g` the
  passage picker (a `lit:picker-open` event that `passage-picker.js`
  answers), and
  ← → or `[` `]` for the
  previous and next chapter (the place line's ‹ ›, found by
  `.place-line a[rel="prev"]` / `[rel="next"]`, or on
  /study a `lit:desk-chapter` event that `desk-page.js` answers by pressing the
  ‹ › of the pane holding focus, in its row or else its open tab's passage
  bar; failing that, the row's of the LIT tab the others follow, then a
  following tab's bar).
  On a chapter's page they go to the start of the neighboring chapter,
  loading it first (read-on.js answers the line's arrows).
  `h` is Study's "Your marks" (it hides or shows them) and does nothing unless
  `html[data-desk]` is set; it only sends `lit:desk-hide`, so the desk's code
  stays out of this file.
  They are on by default, with a "Keyboard shortcuts" switch under
  Keyboard at the Display tray's foot (`display-tray.js`, its keys folded
  under it in "The keys," closed; BVJ, 2026-12-10, Q492), on a computer or
  a tablet, since a phone's tray leaves it out (`offersShortcuts`; Q491; it
  was on All settings from Featherboa's Phase 4 until that page retired),
  which writes `localStorage['lit-shortcuts'] = 'off'` (no
  attribute on `<html>`, since nothing renders differently) and tells the
  page (`lit:shortcuts-changed`). **The switch is required, not a nicety**:
  single-key shortcuts fire when a speech-recognition user dictates a word
  (WCAG 2.1.4). They stand down while the reader is typing or working a control
  that owns those keys (a radio group, a menu, a grid, a dialog, the passage
  picker), whenever Ctrl, Alt or Cmd is held, and the arrows also stand down
  whenever the page scrolls sideways, which is how someone zoomed in reads
  along a line.
