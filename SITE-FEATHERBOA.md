# Site Design: Featherboa

Featherboa is the site's next design, and it replaces Site 2.0 (BVJ,
2026-11-26). This file is its record: each decision as BVJ makes it, with the
date, the words, and the reason, so the repo stands without the conversations
behind it. Decisions are added as they are made. **Nothing here is built yet.**

## Where it starts

- **Two proposals**, both dated 2026-11-25 and addressed to BDR and BVJ:
  "LIT Design Directions," version 2 ("Three rooms, one house": 26 proposals
  and nine dares; https://claude.ai/artifact/R519kYTzHob1KJ8X3EUoFf), and
  "LIT Front Page Directions" ("Three front doors";
  https://claude.ai/artifact/7GHEQ21QgeS8vxuthn1x2e). They belong to another
  claude.ai organization, so a session in BVJ's account reads them in the
  Browser pane by screenshot; the artifact tools answer "not found." BVJ is
  taking them one question at a time, and each answer gets a section here.
  **The front page comes last** (BVJ, 2026-11-26).
  Design Directions' 26 proposals, by part: **Foundations** (1 Three
  typefaces, 2 Green is ink, 3 One field, 4 Sizes and space, 5 One grammar,
  6 The kit, 7 Motion, 8 Night, 9 Nothing interrupts); **the reading room**
  (10 The reading page, 11 The margin, 12 Finding a passage, 13 Display,
  14 A whole book, 15 The phone, 16 Search, 17 Glossary and articles,
  18 Print and images); **the front door** (19 Four places, 20 The front
  page); **the workroom** (21 One workspace, 22 The Notebook, 23 Sheets,
  24 Greek, 25 Signing in and sync, 26 Small screens). Around them: What I
  saw, House rules, Nine dares, and Landing it.
- **Site 2.0** (`SITE-2.0.md`) was built and merged behind `data-restyle` on
  2026-11-17 and has not launched. Featherboa replaces it. Where the two
  disagree, this file wins.
- **Site 2.0's decisions don't carry over by themselves: each is decided
  again** (BVJ, 2026-11-26, “Decide each again,” asked whether they carry
  over unless changed). A 2.0 decision holds for Featherboa only once a
  section here says so; until then, 2.0's choice for a page is one option
  beside the proposals'. Its code stays on `main` behind `data-restyle` until
  Featherboa decides what becomes of it.
- **BVJ makes every call** (2026-11-27: “I make all the calls”). Design
  Directions' "Landing it" splits the calls between BVJ and BDR as
  creative director; that split isn't taken. How Featherboa is built, in
  what order, how it is checked, and how its questions reach BVJ is
  `SITE-FEATHERBOA-BUILD.md`.

## Type (decided 2026-11-26)

Design Directions' proposal 1, "Three typefaces, one job each," with its
reading face changed.

### The rule

> “A reading face on a site should be sans-serif. Serif fonts are for
> headings and titles, heros, etc. only.” (BVJ, 2026-11-26)

The decisions below apply it to everything read at length: scripture,
footnotes, introductions, articles, the glossary, the reader's notes, and the
Greek, on screen and on paper.

**The reason is readers with dyslexia.** The evidence is thin and mixed.
Reviews find no difference in reading speed between serif and sans for
readers in general. The one eye-tracking study of dyslexic adults (Rello and
Baeza-Yates, 2013, 48 readers) reportedly found sans, monospaced, and upright
faces read better and italics worse (the paper itself was not reached). The
British Dyslexia Association's style guide recommends sans. BVJ offered to
drop the rule if the research showed no difference for dyslexic readers. It
doesn't show that, so the rule stands, and Literata, the proposal's reading
face, is out: it is a serif (BVJ had taken it for a sans).

### The faces

| Use | Featherboa | Today |
|-----|------------|-------|
| Headings, titles, heroes, the chapter numeral | **Fraunces**, the variable font, with its softness (`SOFT`) and wonk (`WONK`) axes | Crimson Text; Fraunces (static 400 and 500) in /apps, the verse image's reference, present mode, the slides, and a sheet's title in the editor |
| Reading text | **Source Sans 3** | Inter |
| Controls (buttons, labels, menus, a panel's own words) | **Atkinson Hyperlegible Next** | Inter; Atkinson Next is a reader's choice in the Display tray |
| Greek in sans text, and the Greek tab's SBLGNT | **Source Sans 3's own polytonic Greek** | Inter's Greek in sans text; the Greek tab in Crimson Text with Cardo's Greek |
| Hebrew in sans text | Noto Sans Hebrew | the same |
| Greek and Hebrew in Fraunces | Cardo | the same |
| Paper (printing a chapter, an introduction, or a Read View book; handouts; a sheet's paper copy; its slides) and the verse image | **The same as the screen**: Fraunces headings, Source Sans 3 text | Crimson Text (the verse image: the verse in Crimson Text, the reference in Fraunces, the address in Inter) |
| A sheet's serif, a leader's choice for a handout's words ("Sheets") | **Literata**, until it left with the serif (2026-11-30): a sheet's own two faces are Source Sans 3 and Fraunces | Crimson Text |

What each choice carries with it:

- **Source Sans 3 is set larger than Inter.** At the same size its small
  letters are 89% as tall as Inter's, so it matches Inter at 18px when set
  at about 20.2px (measured in the specimen, below). Swapping the family name
  alone would make every page look smaller. `--ch` is per face
  (`src/styles/CLAUDE.md`), so Source Sans 3 needs its own, and the reading
  measure is checked again in it.
- **Fraunces needs its variable font.** The site loads only the static 400
  and 500 (`global.css`), which have neither axis; check which axes the
  `@fontsource-variable` package ships. The settings wait for the first
  heading drawn in it. The specimen used softness 50 with wonk on for
  headings, and softness 100 for the chapter numeral.
- **Fraunces's italic is for a page's one flourish**, large, on a page that
  is neither scripture nor legal ("The dares," viii), and for an italic word
  in a Fraunces line, which is emphasis and doesn't count.
- **Controls stay Atkinson Hyperlegible Next**, as the proposal had them.
  Claude suggested Source Sans 3 there too, for one sans family; BVJ chose
  “Keep Atkinson,” so the two families stand side by side.
- **The Greek moves to Source Sans 3's own**, in both places. This replaces
  the part of the C27 plan (`STUDY-DESK.md`, 2026-10-05) that took the Greek
  in sans text from Inter. Atkinson and OpenDyslexic, which have no Greek,
  borrow Source Sans 3's as they borrow Inter's today. Cardo, BVJ's pick that
  day, stays for Greek and Hebrew in Fraunces, and for the SBLGNT's
  text-critical signs (⸀ and its kin), which come from a Cardo patch, unless
  Source Sans 3 turns out to have them.
- **Paper follows the screen.** This knowingly reverses E222 (BVJ,
  2026-11-22: the Sheets' paper “shouldn't use Fraunces at all”), which held
  the paper to Crimson Text and Inter to match Site 2.0. The reason given:
  the rule's dyslexia basis holds on paper too (the BDA's style guide is
  written mostly for print), and the text keeps one look wherever it goes.

### How it was decided (2026-11-26)

1. BVJ took the proposal's whole set (Fraunces for headings, Literata for
   reading, Atkinson Next for controls) and stated the rule above.
2. Literata is a serif, so the reading face was reopened; the research
   didn't support dropping the rule (above).
3. **Source Sans 3**, from a specimen of four sans faces: Atkinson
   Hyperlegible Next, Source Sans 3, Alegreya Sans, and Inter, each setting
   John 1:1–9, two footnotes, and John 1:1 in Greek under Fraunces headings,
   by day and by night, sized to Inter's x-height
   (https://claude.ai/artifact/Afi2c1maveGQb79obvTUUr, private to BVJ).
4. “Keep Atkinson” for controls.
5. “Same as the screen” for paper and the verse image.
6. “Source Sans 3's Greek” for the Greek.

## Color (decided 2026-11-26)

Design Directions' proposal 2, "Green is ink, not paint": every color has
one job, and color comes off everything that has none. Its reason: when
green means "press here," a reader learns it in one page; when it is also
the background, the arrows, the verse numbers, and the footnote letters, it
means nothing. BVJ took it ("take it for everything else"), with verse
numbers and footnote letters kept green, bookmarks kept red, and the cream
left for proposal 3.

| Color | Its one job |
|-------|-------------|
| Paper `#FAFAF8` | The page |
| Ink `#1D231C` | All text. Grays are ink at 78% and 66%, never a separate gray |
| LIT Green `#209D50` | The mark: the emblem, the chapter numeral, "you are here," one band on the front page. Never behind small text |
| Deep green `#0F6B33` | What can be pressed: links, and the one filled button on a view |
| Sunshine `#FFD23F` | The reader's own. No longer a bar over titles. The proposal names highlights, notes, and bookmarks, but bookmarks stay red and the note icons keep their own colors (below) |
| Red `#B3261E` | Deleting and errors, and bookmarks (below) |
| /apps' cobalt, red, and forest | /apps alone, where each stands for a liturgical season (BVJ, 2026-12-01, Q395: “they mean something”). The front page's feature panels had them until then |

- **Links stay green, in deep green** (BVJ: “Links should stay green,” “the
  dark green of the proposal”).
- **No longer green**: the full green sections on Home, the round arrow
  buttons, and the accents sky and ocean (Site 2.0's), which leave with the
  home page's chat bubbles.
- **Unchanged**: the four highlighter colors and the six note markers (the
  reader's own labels; the markers took the apps' drawings and shades on
  2026-12-28, E333, below). Dark mode's page moves slightly, under "Night"
  below.
- **The cream goes**, with proposal 3 ("Surfaces," below). Proposal 2
  retires it as a page color ("Paper: the page, everywhere"); it was left
  for proposal 3's question about the sheet and the cream.
- **Bookmarks stay red, and the note icons keep their own colors** (BVJ:
  “Bookmarks can stay red. The note icons have their own color scheme.”).
  The proposal makes red only for deleting and errors and gives the reader's
  own things to sunshine; BVJ kept both as they are today. **That scheme is
  now the apps'** (BVJ, 2026-12-28; E333): the five colored markers are the
  Android app's icons in its light and dark shades, and the plain note is
  Lucide's `text-pen`, on the rows and on the Note button.
- **Verse numbers and footnote letters are deep green, with no underline**
  (BVJ, “Deep green, no underline”), since both can be pressed (the verse
  menu, the footnote). This departs from the proposal, which draws verse
  numbers as “small gray figures” that “still open the verse menu; they
  stop looking like links” (proposal 10) and takes green off footnote
  letters (proposal 2). Kept green, the rule has no exception: what can be
  pressed is deep green, and nothing else is. Dropping the underline keeps
  most of the quiet the proposal wanted.

## Surfaces (decided 2026-11-26)

Design Directions' proposal 3, "One field, and a shadow only on what
floats." Its reason: the sheet-on-cream look puts every page in a box and
then puts boxes in the box, so it takes the boxes away. BVJ took it
(“Otherwise, take it”), with the stage badge kept (below).

- **The page is the paper** (`#FAFAF8`, from "Color" above). The cream
  (`#E1DFD9`) and the sheet laid on it go. This reverses Site 2.0's cream
  everywhere, scripture "on a sheet," and the page frame with the Marks
  (`SITE-2.0.md`).
- **Things are set apart by space first, a hairline second, and a tint
  third.**
- **Two corner radii**: 6px on what is pressed, 10px on what floats. The
  proposal counts 14 different values today.
- **One shadow, and it means one thing**: this floats over the page and will
  go away. Menus, popovers, and dialogs have it; nothing else does, but
  the card in view in Home's row of terms on a phone, lifted as it grows
  into place (BVJ, 2026-12-05: “The card in view should be shadowed, so
  that the shrinking and growing looks like lifting”; Q488).
- **No ornament**: the sunshine bar over titles (gone already under
  "Color"), the Marks, and the emblem watermark (Site 2.0's 404 and forms).
- **One exception: a sheet's page in its editor sits on a tinted desk**,
  since it stands for a real sheet of paper ("Sheets").
- **What is cut off and scrolls fades where it is cut** (BDR's E246, on
  Home's note, which scrolled with no sign of more; BVJ, 2026-12-01: “that's
  the site's convention for things that scroll because they're cut off.
  Ensure that it's how things behave sitewide,” and “Fade alone”). The last
  line that shows fades while there is more below, with no “…”, only where
  the words are too long to fit, and is whole at the end: in notes, menus,
  cards, sheets, and windows, in all of Study too. A row of tabs that
  scrolls sideways on a phone fades at an end that is cut off. Text fields,
  whole columns and panes, and wide things that scroll sideways have none
  (Q419 to Q421; BVJ, 2026-12-02: “yes,” as recommended).
- **What opens stays on the screen and off the header** (BVJ, 2026-12-02,
  of the bookmark's window, which grew past the window's foot as a label was
  added: “It shouldn't be able to move or expand itself off the screen. I
  had to scroll the whole screen down to see it. … That should be true of
  all dialogue boxes or windows that open sitewide. … They also shouldn't be
  able to cover the header.”). Every window, menu, panel, and dialog opens,
  grows, and is dragged between the header's foot and the window's, and
  scrolls inside itself past that, its name and × staying at its top.
  “The header” was read as the header, the line that stays under it, and
  Study's title row. A window fixed to the screen moves down as the header
  comes back; one that scrolls with the page goes under the header with the
  words around it. The header's own menus and the Display tray hang from
  its foot and may lie over the line; the dim behind a dialog covers the
  header, and present mode is the whole screen. This replaced the rule the
  day before (0c471141) that what the reader's own press adds grows in
  place; a tablet's Go deeper panel now starts under the header rather than
  at the window's top ("Sizes, space, and the measure"); and the articles
  page's results keep to the screen, over the box where there is more room.
- **The stage badge stays while the Study Desk is in a stage** (BVJ: “The
  preview badge shouldn't go while it's still a preview. It's not a
  decoration. It's information.”). The proposal counts it as ornament and
  drops it, then keeps it once at the foot of the Study sidebar
  (proposal 9). Today it is the "Preview" badge on the Notebook's heading,
  its word read from `DESK_STAGE` in `src/lib/desk-first-use.mjs`.
  - **Where it goes**: BVJ asked, since the format is changing. Decided
    with proposal 9: once, at the foot of the Study sidebar ("Nothing
    interrupts the reader," below).
  - **Its word**: BVJ, “maybe, since it's moving into beta rather than mere
    preview, it should evolve to a beta label.” That is already the plan in
    `STUDY-DESK.md` ("Launching": an invite-only preview, a public beta, then
    the full launch, the label turning from “preview” to “beta” at the
    public opening). Still open there (2026-11-23): whether a beta stage is
    left if the opening and sync land on the same day.

## Sizes, space, and the measure (decided 2026-11-26)

Design Directions' proposal 4: a short list of sizes, one spacing scale, and
fixed column widths. Its reason: today sizes and gaps are chosen page by
page, and with a scale, two people (or two Claude sessions) building two
pages arrive at the same rhythm without talking. BVJ took it with the
reading sizes refit for Source Sans 3 (“Take it, refit”).

### Ten sizes, each with a job

| Size | Face, weight, size / line height | Its job |
|------|----------------------------------|---------|
| Headline | Fraunces 300, 34 to 66 / 1.06 (the proposal: 300 to 800, 56 to 104 / 0.95) | Home's claim alone (BVJ, 2026-12-01, Q162: "The front page") |
| Title | Fraunces 400, 48 to 62 / 1.0 | The name of a book or a page |
| Heading | Fraunces 500, 28 / 1.15 | Sections of an article, a sheet's title |
| Subhead | Fraunces 500, 21 / 1.2 | Panel and pane titles |
| Scripture | Source Sans 3 400, refit (the proposal: 20 / 1.62) | Scripture at the reader's size M; S, L, and XL still scale it |
| Text | Source Sans 3 400, refit (the proposal: 17 / 1.6) | Articles, introductions, footnotes at full length, the reader's notes |
| Margin | Source Sans 3 400, refit (the proposal: 15 / 1.5) | Notes beside a line, list rows in the Study Desk |
| Label | Atkinson Hyperlegible Next 600, 14.5 / 1.4 | Every button, tab, and menu row |
| Small label | Atkinson Hyperlegible Next 600, 12.5 / 1.4 | Counts, dates, captions. Nothing is smaller |
| Verse number | Atkinson Hyperlegible Next 600, 0.56 of the text | Grows and shrinks with the text size |

- **The three reading sizes are refit for Source Sans 3.** The proposal chose
  them for Literata. Source Sans 3's small letters are shorter, so the same
  numbers would look smaller: Text at 17 would look like Inter at about 15,
  smaller than articles are today. Each is set so its small letters stand
  as tall as the proposal drew them, measured when it is built, as "Type"
  found 20.2px; the line heights are checked with them.
- **Verse numbers are Atkinson** at 0.56 of the text, in deep green with no
  underline ("Color").

### One spacing scale

Every gap, padding, and margin is one of nine steps: **4, 8, 12, 16, 24, 32,
48, 64, 96**. Nothing is 10, 14, or 18 pixels “because it looked right that
afternoon.”

### Three columns, always the same widths

On a computer the reading page is a **220** quiet side, a **660** text
column, and a **320** margin. The text column never gets wider; on a bigger
screen only the outer space grows. The proposal's 660 gives about 68
characters in Literata at the default size, inside the 45 to 75 that
typographers and Bible publishers agree on; in Source Sans 3 it is measured
again, through `--ch` ("Type"). Larger text sizes shorten the count, which
is what a reader who chose them wants.

**These widths are where every page starts, not a limit** (BVJ, “Keep
dragging,” with proposal 13). With the Study Desk on, the reader still drags
the lines between the text, their notes' margin, and the Notebook (BVJ,
2026-10-14; E189), and the text column drags only within 45 to 75
characters a line, the range above. Taking this proposal had quietly fixed
them, which neither the proposal nor Claude said at the time ("Display,"
below).

| Screen | Text | Notes and footnotes | Navigation |
|--------|------|---------------------|------------|
| Phone, under 700 | Full width, 24 at each side | A sheet from the bottom | One row on top, a bar at the thumb |
| Tablet, 700 to 1099 | 660, centered | A panel that slides over the right edge, under the header | The full header |
| Computer, 1100 and up | 660 | The 320 margin, beside the line | The full header and the place line |
| Study, 1100 and up | Two panes share what is left | The companion pane | A 236 sidebar that never moves |

Proposals 11 (the margin), 15 (the phone), and 21 (one workspace) draw these
rows in full. Study's row changed with 21: one to three panes of tabs, and
a sidebar that folds ("The Study Desk").

### Targets and figures

- **Anything pressed is 36px tall with a mouse, 44 on touch**, and 32 only
  inside the Study sidebar. The smallest today is 24 (the proposal's count).
- **The kit has one larger button, 48px at any pointer**, its words at the
  Text size in the label's face (`.kit-btn--large`; BVJ, 2026-12-03, on
  BDR's E261: “Go ahead with the /apps changes”). It belongs to /apps'
  store buttons and Home's way in (Q460) alone: the way in on a page that
  is itself a door (BVJ, 2026-12-04, E263: “The larger button belongs to
  /apps or home”).
- **Old-style figures in running text, lining figures in the interface**
  (counts and dates, which align in columns). The proposal named Literata's;
  whether Source Sans 3's served file carries both is open.

## Controls (decided 2026-11-26)

Design Directions' proposal 5, "One grammar for every control": how a label
is written, how an icon is drawn and when it may stand alone, and how loud a
button may be, each decided once. BVJ took it (“Take it”), with the
workspace's name left for proposal 21.

### Labels

- **Verb, then thing**: “Add note,” “Copy verse,” “Print sheet.”
- **Sentence case.** Capitals only for the names of places (the Notebook,
  Sheets, Collections).
- **An ellipsis only when the command needs more from the reader** before it
  acts: “Add to sheet…,” “Share….”
- **One name per thing, and no “My.”** Inside the Study Desk everything is
  the reader's.
- **No articles**: “Add note,” not “Add a note.”

The renames the proposal draws:

| Today | Featherboa |
|-------|------------|
| Notebook, My Notebook, the Notebook, My Notes | **Notebook** (the place, and since Q418 the tab listing a chapter's and This verse's section of what is kept), **Notes** (what is in it) |
| Sheets, My sheets, Sheets page | **Sheets** |
| Add a note, Add bookmark, Add a bookmark that moves | **Add note**, **Add bookmark** |
| Open in Study Desk, Edit in Study Desk, Open the Study Desk | One label, **Study Romans 8**, the verb with its passage ("Study and its places"; the proposal's "Open in Desk" is not taken) |
| “Show” (four different controls) | **View** for what a page displays, **Filter** for lists |
| Display settings, Display, Display options | **Display** |
| Stay here, Stop following | One switch: **Follow reading** (and since E269 its lock, beside the word “Follow”) |
| Layout…, Make this pane wider | A layout switch in view, and dragging the divider |

- **This reverses “My Notes” and “My Notebook.”** BVJ chose “My Notes” for
  every label and heading about the reader's notes (2026-10-26, BA138 and
  BA139, with Audit 8) and “My Notebook” for the /notebook page (E70,
  2026-11-10); `src/scripts/desk/CLAUDE.md` holds both until Featherboa is
  built. **“Notes” is the reader's, and “footnotes” the translation's**, so
  the two words are never used for each other.
- **The workspace is "Study"** ("Study and its places"), which reversed
  proposal 21's “Study Desk” ("The Study Desk"). The proposal's “Desk”
  (“Open in Desk,” and Desk among the places) is not taken.
- **“Notebook” always takes its capital** (BDR's E240; BVJ, 2026-12-01,
  Q416: “Add notes to go ahead with E234, E235, E236, E238, E240”): the
  place, the panel, and what the reader keeps alike (“Back up my
  Notebook,” “Import into my Notebook,” “Whole Notebook”), which ends the
  lowercase kept since 2026-10-26 for what the reader has kept. The apps
  take the same rule. /privacy and the Terms took it on 2026-12-15 (BVJ;
  `SITE-FEATHERBOA-BUILD.md`, queue Q382), with “Study” for “the Study
  Desk.”

### Icons

**One set**, in place of the sixteen scattered today: drawn on a 24-pixel
grid with a 1.5-pixel stroke and round ends, sized to sit beside its label.
**Typed glyphs (× ‹ › ▾) stop standing in for icons.** An icon may stand
alone only if it is one of five everyone knows: **search, close, back,
forward, and more**. Every other icon keeps its word. The set the proposal
draws: Read, Notebook, Sheet, Collection, Highlight, Note, Bookmark, Copy,
Share, Print, Layout, New, Search, Close, Back, More. **Amended** (BVJ,
2026-12-02; E257): the icon that folds Study's sidebar is the sixth that may
stand alone, in both its drawings ("The sidebar"), and Layout's leaves the
set. **Amended** (BVJ, 2026-12-07: “add a + next to the last tab in a pane
that opens a new tab”): New's + stands alone there, named “New tab” ("Panes
of tabs"). Study's Full screen has Lucide's maximize beside its word, and “Exit full
screen” its minimize (BVJ, the same day: “Use Lucide maximize with the
fullscreen button and minimize with Exit fullscreen”). Study's pane counts have
one each, beside their numbers (BVJ, 2026-12-03: “add glyphs with the numbers of
panes. 1 rectangle-horizontal, 2 columns-2, 3 columns-3”; Q455). The thumbtack
is Lucide's pin, on a footnote's Pin and a pinned footnote's line (BVJ,
2026-12-04: “sitewide, replace the pin glyphs with Lucide ‘pin’”; Q474).
A tab's lock is Lucide's lock-open while it follows the reading and lock
while it stays, beside its word, “Follow” (BVJ, 2026-12-07: “Use Lucide
‘lock’ and ‘lock-open’”; E269).

### Emphasis: four levels

| Level | For |
|-------|-----|
| **Filled** (deep green) | The one main action. A view may use it once |
| **Tinted** | The usual next step, and every answer as likely as it |
| **Plain**: words and an icon, no box until pointed at | Tertiary only: an answer a level less likely than the others, and most commands on a tool surface, where filled or tinted would be wrong |
| **Red words** | Deleting. Never filled. Red words on a red tint (`kit-btn--danger-tinted`) where the delete is as likely as the answers beside it (a question's yes, the Trash's Empty trash, a list's Delete…, the account's Delete account…); plain red words where it is a level less likely |

- **Plain is for a tertiary button only** (BVJ, 2026-12-19, from BDR's note
  that the account page's news “OK” “should be a button”). **A button's
  level is how likely it is to be used, never its place in a row** (BVJ,
  the same day: “If there's a main action, that's primary. There might be multiple
  other actions that are equally likely or relevant and they would all be
  secondary buttons if they are weighted equally. The tertiary buttons come
  into play when there is a third level of likelihood of use,” and “They
  would be laid out to visually show that hierarchy, so they might look like
  a row of primary, secondary, and tertiary, but that's not what decides it”). So the main action is filled, the answers as
  likely as one another are all tinted however many there are, and plain
  is for a third level of likelihood; the row is laid out in that order,
  which shows the levels and doesn't set them. A box's or a bar's one
  answer, a screen's second answer beside a filled one, and a question's
  Cancel beside its yes are tinted; Cancel is plain only where backing out
  is less likely than the other ways the question offers. A link is drawn as a link (its words,
  and on a line of its own the kit's arrow), never set in a row of
  buttons as one of them.
- **A view with a likeliest action has a filled button** (BVJ,
  2026-12-19: “There's no primary button anywhere on the account page, so
  Sign out would be primary and delete would be secondary”; E327). Where
  one action is plainly the one a reader came for, it is filled, and a
  delete beside it takes the red tint, a level up from plain red words.
  A view of equally likely choices (the sign-in screens' passkey and
  email, a podcast's platforms) has none.
- **A question asked in place takes the place of the button that asked
  it** (BVJ, 2026-12-19: “The notice should replace the sign out button,
  not just be added under it”): the button left above it looked like the
  way to confirm and did nothing. Cancel brings the button back, with focus.

Its reason: when every button is equally raised, the eye has to read all of
them to find the one; a ladder lets a reader find the main thing without
reading.

- **This replaces the Study Desk's four kinds of button** (E126, BVJ
  2026-11-12: primary, ordinary, toggle, and quiet or glyph), whose ordinary
  button is raised with a shadow at rest; "Surfaces" already took the
  shadow off.
- **It relaxes E159 for plain commands, on purpose** (BVJ, 2026-11-18: no
  button the color of what lies behind it). E159 was about a box that can't
  be seen against its background; a plain command has no box to lose, as
  menu items and quiet links (left alone by E159) have none. Their words,
  icon, and hover fill carry them, and the keyboard's focus ring is
  unchanged. A tinted or filled button still never matches its background.

## The kit (decided 2026-11-26)

Design Directions' proposal 6, "The kit: every control, in every state":
the whole set, drawn once, in each state a reader can meet. **If a screen
needs something that is not in the kit, that is a design conversation
before it is a line of code.** Its reason: today the same job (a small plain
command) is drawn at least four ways across the Study Desk, the header, and
the reading page. BVJ took it with unavailable controls kept legible (“Take
it, legible”).

**Ten controls, five states.** The controls: filled, tinted, plain,
destructive, icon alone, field, checkbox, switch, tabs, and list row. (The
eleventh is the chip, 2026-12-01: "What a record has, and what the reader can
do," in "Select, then act.") The
states: at rest, pointed at, pressed or on, keyboard focus, and unavailable.
They live in one small stylesheet of control classes shared by the header,
the reading page, and the Study Desk, in place of rules repeated in
`global.css`, `restyle.css`, and `desk.css`.

### What the states say

- **Pointed at** is one step stronger, with no movement and no shadow (no
  lift on hover, as the Study Desk's ordinary button has today).
- **On** is a fill or a green underline plus a heavier weight, so it never
  depends on color alone. A row of choices in settings takes the fill, the
  weight, and a check, and no underline (Q398; "Choosing between
  look-alikes").
- **Focus** is the same 2-pixel green ring everywhere, set 2 pixels off the
  control (`--focus-ring`, as today).
- **Unavailable stays legible** (BVJ, “Take it, legible”), where the
  proposal draws it faded and saying why when pointed at. It keeps today's
  rule (`src/styles/CLAUDE.md`, "The Study Desk's buttons"): its fill stays,
  its words stand at 4.5:1 or more on every surface (a mock's faded 62%
  failed), and it is never faded with `opacity`. Its reason is given where
  a keyboard or a finger reaches it too, as menus give theirs today (beside
  the line, and to screen readers), since nothing points at a control that
  can't be focused.

### Choosing between look-alikes

- **Tabs** change what a pane shows. **A switch** turns one thing on at
  once. **A checkbox** is for a list of things to tick, then act on.
- **Today's green-filled pills** (“John 1 / Everything,” Theme, Text size)
  become tabs or a plain row of choices.
- **This settles E160** (BVJ, 2026-11-18, open until now: whether a chosen
  segment and a lone toggle that is on share one look). They do: on is a
  fill or a green underline with a heavier weight.
- **Tabs keep the underline, and a row of choices in settings is one
  outlined row** (BDR's note that a selection's wide underline “is easily
  confusable with a section-separating partial line”; Q398, BVJ, 2026-12-01:
  “yes, but also remove the two descriptions that are added under the
  toggles”). Lines part its choices, and the chosen one is filled, heavier,
  and checked: the Display tray's Line spacing and Theme, a collection's
  order, the Greek's Dictionary, and a phone's "What to share." "Panes 1 2
  3" keeps the underline, since an outline as tall as the title row would
  meet its line (Q422, approved 2026-12-02). The glossary's "Order by" is the outlined row
  since it stands in the page's rail too (Q305; "The rails").
- **A toggle at the end of a field** stands inside it, with no fill and no edge
  of its own: gray while it is off, green and heavier while it is on, its icon
  changing with it. “Lead,” in a LIT tab's passage field, is the one (BVJ,
  2026-12-02: “C, circle-check”; Q198).

### A link that stands alone

**It ends in an arrow: “Read the glossary →”** (BVJ, 2026-12-01, Q396: “Yes,
go with the best practice.”; BDR asked what best practice says of links
outside a block of text). A link needs a sign beyond its color that it can be
pressed, and an arrow says it goes somewhere, where a button says to do
something and an underline marks the tab that is on. The arrow isn't read
aloud and isn't printed. A link in a sentence is underlined when pointed at,
as before, and a row, a card, a menu's line, a link with an icon or with an
arrow that says which way, and one that opens a new tab take none.

### Shapes

**Everything pressed has 6-pixel corners. The only round things are
switches, color dots, and the emblem.** This changes E141 (BVJ, 2026-11-17:
a rounded rectangle is a button, a pill is a chip in a set, a circle is a
mark on the page): chips take the 6-pixel corner too, and a real switch
(“Follow reading,” in place of the Stay here toggle) is the one round
control.

## Motion (decided 2026-11-26)

Design Directions' proposal 7, "Motion: four speeds, one curve." Movement
should explain where something came from and then get out of the way. Its
reason: the stylesheets use about twenty durations today, from 120 to 900
milliseconds, mostly with the browser's default "ease"; none is wrong alone,
but together they give the site no physical character. BVJ took it as drawn
(“Take it”).

| Speed | For | How it moves |
|-------|-----|--------------|
| **Instant**, 0 | Pointing, pressing, selecting, switching tabs, turning a setting on, highlighting a verse | It doesn't. Things done all day never make a reader wait |
| **Quick**, 120 ms | Menus, popovers, tooltips | Fades in and rises 4 pixels toward where it was called from |
| **Settled**, 180 ms | A margin note opening, the Notebook panel, the phone bar hiding as the reader reads | Slides 8 pixels from its edge and fades |
| **Large**, 260 ms | Bottom sheets, dialogs, present mode | Travels its full height; the page dims behind it |

- **One curve**: everything arrives fast and settles gently (a sharp
  ease-out). Leaving takes two thirds as long as arriving. Nothing bounces,
  and nothing loops, but Home's terms on a computer, which start over
  after their fourth set by BVJ's choice (Q487; "The front page").
- **Scripture never moves.** It does not animate, shift, or reflow when a
  note or panel opens: the margin is already reserved, so the text stays
  where the eye left it. Today some panels do reflow it, which is what
  `keep-reading-place.js` holds the reader's line through; proposals 10
  and 11 reserve the margin.
- **Reduced motion is unchanged**: a reader whose device asks for less gets
  no movement.
- **Built as** four duration tokens and one easing token, then one pass
  through the stylesheets to point each transition at one of them.

## Night (decided 2026-11-26)

Design Directions' proposal 8, "Night: the same page, with the lamp off."
People read scripture in bed; dark mode becomes a first-class page of its
own, not an inverted copy: the same typesetting, and color used even more
sparingly than by day. BVJ took it (“Take it”).

- **The page is `#111411`**, a black with a little green in it, and **text
  is `#ECEEE8`**, a soft white (15.9:1). Pure white on pure black glares and
  makes letters seem to swell. Today's dark page is `#0E0E0F`, with
  surfaces at `#161617` and text at `#F0F0F0` (`global.css`); one field
  ("Surfaces") leaves one page color.
- **Green lifts, sunshine dims.** LIT Green brightens to `#2DB463` at night,
  so the chapter numeral and the "you are here" mark keep their strength. A
  highlight becomes a low amber wash, with the words on it at 8:1. **Each of
  the four highlighter colors gets such a night wash**, its words at 8:1 or
  more; the proposal draws only the amber.
- **Depth without shadows.** Shadows barely show on a dark page, so what
  floats gets a slightly lighter surface and a hairline edge in place of
  "Surfaces"' one shadow.
- **Built as** the dark values in the token file, under the existing rule
  that every dark style is written for both the device setting and the
  reader's own switch.

### Contrast, measured

The proposal ran every text pairing through the WCAG formula, by day and by
night. All need 4.5:1 save LIT Green, held to 3:1 because it marks and sets
large type and never words.

| Pairing | Used for | Day | Night |
|---------|----------|-----|-------|
| Ink on paper | Scripture, all body text | 15.4 | 15.9 |
| Second ink on paper | Captions, secondary labels | 7.6 | 9.0 |
| Third ink on paper | Counts, dates (and verse numbers in the proposal, which are deep green here: "Color") | 5.1 | 5.9 |
| Third ink on the darkest tint | Counts in a selected sidebar row | 4.8 | 5.4 |
| Deep green on paper | Links, plain green commands | 6.3 | 9.6 |
| Label on the filled button | The one main action | 6.6 | 9.7 |
| Ink on a highlight | Highlighted scripture | 13.3 | 8.1 |
| Red on paper | Deleting, errors | 6.3 | 7.5 |
| LIT Green on paper | The chapter numeral, the "you are here" line | 3.4 | 6.9 |

The third ink was 3.3:1 by day in the proposal's first version and was
darkened to 5.1. LIT Green by day is enough for a large numeral or a marker
line and not for words, which is why green words are always the deep green.

## Nothing interrupts the reader (decided 2026-11-26)

Design Directions' proposal 9. In one sitting behind the preview gate its
author was offered an app banner, a storage notice with a checkbox and "Got
it," a tour card with three choices, the "Preview" badge, and a "Continue
reading" chip to dismiss: each kind, and each the site speaking first. In
the reading room and the workroom, the reader starts the conversation. BVJ
took it with Claude's adjustments (“Mostly take it, adjusted”), then worked
through two points BVJ raised, both of which come down to “people don't go
looking for things they don't know are there”: the tour offer, and
significant announcements.

### The rule

**Nothing appears over scripture unless the reader asked for it. Nothing
asks to be dismissed. If a message matters, it has a permanent place; if it
does not, it is not shown.**

**Pull, and push** (BVJ: “it's the same principle as a company workflow:
Pulls for information vs. pushes for information. Pulls are great when
someone knows the information is there waiting for them. Not so much when
either they don't know when it will be ready or don't even know it's
coming; that's where pushes come in.”). The rule above makes the site a
pull: a message waits in its permanent place. That serves a reader who
knows to look. **What a reader doesn't know exists, or doesn't know is
ready, is pushed**, once and never over scripture: the tour offer and a
launch's announcement below. The test for any new message is which of the
two it is.

**The exceptions**: anything that would lose a reader's writing (a failed
save, a notebook this computer can no longer open) may interrupt, once, in
plain words, with the fix as its button (the proposal's one exception).
BVJ's decisions below add two more, never over scripture: a launch's
announcement window, and the app banner on phones.

| Kind of message | Today | Its home |
|-----------------|-------|----------|
| Status | A notice card atop the Notebook panel; a reminder checkbox; a dot on a tab | One line at the foot of the thing it is about. It changes its words, never its place |
| Teaching | Tour cards over the page, with Take the tour now, Remind me later, and Don't show this again | The empty state: one sentence and one button, shown exactly when there is nothing else to show; Help holds the rest. **The tour offer keeps its prominence by its place** (below) |
| News | An announcement popover in the header; "What's new for you" on the Notebook page | **Where its subject lives** (below; the proposal had a dot beside About), and a "Changed since you marked it" filter in the Notebook. Nothing opens by itself, save a launch's window |
| Asks | The app banner above the header on phones; the newsletter form | The front page and the footer, never above scripture; the phone menu carries one "Get the app" row. **The app banner stays** (below) |
| Your place | "Continue reading" chips to dismiss | "Continue: Romans 8" is the first row of the book picker and of Home |

The proposal's empty state, for a chapter with none of the reader's notes:
"No notes on John 1 yet. Select a verse number or any words, then choose
Note, Highlight, or Bookmark," with "Show me how" (since E331, "Press a
verse number or select any words, then choose…"). The foot line under it
reads "Kept on this computer only" with "Back up…", and in its other states
"In sync," "Offline. Your changes are saved here.," and "Signed out. Your
notebook is still here." with "Sign in" (four of the sync states the site
already defines). **Amended** (BVJ, 2026-12-01; Q418): the sentence begins
“Nothing kept in John 1 yet.” (“Yes, change it”), since the tab holds
highlights and bookmarks too.

### The adjustments

1. **The backup reminder becomes the foot line's words**, not a bar: when
   it is due (E113: 7 days after the last backup), the line says so
   ("Last backed up 9 days ago") beside "Back up…". Until sync, a browser
   can clear its storage without warning, so this reminder is the reader's
   only protection, and the foot line is the proposal's own place for
   status.
2. **The tour stays, behind "Show me how"** in the empty state, and Help
   lists it. It is the acting tour BVJ decided (2026-10-13 and 14), not
   rewritten as text.
3. **The tour offer stays prominent, by its place rather than a floating
   window** (BVJ: “I had the tour offer itself prominently on purpose.
   Your adjustments help, but it's still not obvious it exists until
   you're already looking for it. People don't go looking for what they
   don't know exists.” Then, of Claude's three ways in: “Yes, to all
   three”). A reader can't ask for what they don't know exists, so the
   offer finds them, each time at a moment they started:
   - **"Start here" heads the Study Desk until the tour is taken.** The
     first time the Notebook or the workspace opens, its first line is
     "Start here: Take the tour," the view's one filled button. It keeps
     its place across visits, so nothing needs "Remind me later," and it
     never asks to be dismissed: taking the tour, or "I know my way
     around," moves it into Help.
   - **A reply at the first use.** The first highlight, note, or bookmark
     a reader makes adds "New here? Take the tour" to the line their
     action already brings ("Highlighted · Undo"), as E74 offers "Open the
     Notebook" in that line today.
   - **The front door**: Study's way in on Home (its panel, "The front
     page") and the header's Study menu offer "Take the tour" to a
     first-time visitor.
4. **The app banner stays on phones**, dismissed for 90 days as today. The
   proposal left it to BVJ ("it is how many phone readers find the apps"),
   and the website sends phone readers to the apps for its study tools.
5. **The stage badge is shown once, at the foot of the Study sidebar**
   (proposal 21's), not on every panel ("Surfaces": BVJ keeps it as
   information while there is a stage).

6. **News shows where its subject lives, and a launch adds the window**
   (BVJ: “Yes, both”). The proposal put news behind a dot beside About;
   BVJ: “That's not where I would think to find them as a user. About pages
   are usually pretty static. As a user, I might look at it the first time
   I'm encountering a site or organization, and then never, ever again.”
   And of the popover: “Right now the popover is the only place to see
   them. … people won't even know there's a What's New page, because the
   page itself will be new.”
   - **Ordinary news is marked on the place it is about**: a dot on the
     header menu that holds what changed, and “New” beside the item inside
     it, the dot clearing once the reader opens that menu. A new article or
     episode marks Learn; a Study Desk feature marks Study; text changes
     stay where reading starts, as Release Notes already is (/read's
     "Latest text changes," Home's "Latest change," and the footer).
     Readers come back to the menus they use, so news reaches the readers
     it is for. **Never only under About**: the desk preview's About menu
     drops its "What's new" link, and where Release Notes and the What's
     New page sit in the header is in "Four places: the header."
   - **A launch** (the apps, the Study Desk's opening, the What's New page
     itself; BVJ names each) adds three things for a set time: the mark
     spelled out on its menu (“Study · New”), the front page's band, and
     **the announcement window**, kept for launches only under today's
     rules (one at a time, never on a session's first page or over
     scripture, once per reader; `src/components/CLAUDE.md`, "The
     announcement popover"). The window announcing the What's New page is
     how readers learn it exists; after that the marks point to it.

Home's "Continue" sits on the front page's first screen ("The front page").

## The reading page (decided 2026-11-26)

Design Directions' proposal 10, "The reading page: a printed page that is
not pretending." The chapter page is the site, and should feel like opening
a well-made reader's Bible: a book face, a true measure, quiet numbers, and
margins that do work. No paper texture, no page curl, no card; the craft is
in the typesetting. BVJ took it fitted to what was already decided (“Yes,
take it, fitted”), worked three points through, and added a Justify switch;
the points left over were then put one by one (“Take 1-6,” “Yes”), and the
Study Desk's Reading layout retires with them (“Retire it”). It is built
mostly as styles on today's markup, and every Display setting keeps
working; the margin footnote is the new behavior.

### The page

- **Scripture in Source Sans 3** at its refit size ("Sizes, space, and the
  measure"), about 70 characters a line in the 660 column. The proposal
  drew a book face at 20 pixels.
- **The chapter number is a drop numeral in LIT Green**, as in the apps.
  Proposal 14 retired it on the screen: where chapters read on, each has a
  heading that names it ("A whole book"). Paper keeps it ("Off the
  screen").
- **Verse numbers and footnote letters are deep green, with no underline**
  ("Color"), where the proposal drew small gray figures and small italics.
  **Footnote letters stand upright**: italics read worse for dyslexic
  readers ("Type"), and the green already sets them apart.
- **No sheet**: the text sits on the page ("Surfaces").
- **The way on at the foot is large type in deep green** (“John 2 →,”
  with "Luke 24" back), since it can be pressed; the proposal drew it in
  ink. Site 2.0 had made Next the one green filled button (BVJ); here it is
  green as type. Since proposal 14 chapters read on into each other, so it
  shows at the book's end, and at each chapter's foot without JavaScript
  ("A whole book"). At the book's end it is Next alone (BVJ, 2026-12-04,
  Q480: Previous there took the reader “back to the previous chapter when
  it's all on the same page”); without JavaScript both stay.

### The margin

BVJ replaced this with the Read page’s three panes at Checkpoint A; see
"Decided at Checkpoint A."

Footnotes and the reader's notes share the 320 margin, one place for
everything about a line.

- **A footnote opens in the margin when its letter is pressed, one at a
  time**, as today's popover does over the text (BVJ, asking, and
  confirmed by the proposal: "A footnote opens beside its line instead of
  in a popover over the text"). Another letter swaps it; ×, Escape, or a
  press elsewhere closes it.
- **The opened footnote floats over the reader's notes beside its line**
  (BVJ: “Sitting on top of them? I think so. There needs to be a very
  clear distinction.” Then “Record it,” over pushing the notes down,
  which would move every note below and jump them back on closing). It
  has "Surfaces"' one shadow and 10-pixel corner, which mean exactly this:
  it floats over the page and will go away.
- **It shows the whole note, right there** (BVJ: “Long footnotes should be
  able to be viewed in full right there, not navigating to the bottom of
  the page. Bottom of the page navigation should be an option, but not
  the only way to view it.”). Taller than the window, it stops at the
  window's edge and scrolls inside itself, as menus do (E179). At its foot,
  "In the notes ↓" goes to its entry in the list at the chapter's end, the
  other way to read it. The proposal's "Read the whole note →" is not
  used. Since proposal 14 the list is off the screen where chapters read
  on, and "In the notes ↓" opens the Notebook's Footnotes tab at the note
  ("A whole book").
- **The reader's notes lie flat on the page, on a pale sunshine tint with a
  sunshine bar down the left edge**, headed "Your note · verse 5," with
  their marker's dot when they have a label. In the proposal a note was
  “marked in sunshine” by only a yellow hairline above it, against the
  footnote's green one, in the same face, size, and ink (BVJ: “What does
  ‘marked in sunshine’ actually look like?”). So the two differ by
  floating against flat, printed against tinted, and a letter against
  “Your note,” never by color alone (BVJ took this look with the points
  below: “Take 1-6”). They stack beside their lines as today (five on a
  line, then "N more notes").
- **Playpen Sans goes** (BVJ: “I think we can do away with the Playpen
  Sans”), and the notes' "Plain" setting with it. **The reader's notes
  follow the reader's Display face** at the Margin size, like everything
  else (Source Sans 3 by default, or Atkinson or OpenDyslexic), so a reader
  who picks OpenDyslexic has it in their notes too. The site keeps three
  faces.
- **Without a margin**, the popover is the fallback and shows the whole
  note, with the same "In the notes ↓". On a phone, a footnote opens as a
  sheet from the bottom, whole ("The phone"); the reader's notes are the
  Study Desk's, which a phone doesn't have.

### The page's controls

One line under the header says where the reader is, and it is the picker.
**One button names the book and the chapter, “John / Chapter 3 ▾,” with one
caret** (BVJ, 2026-12-02: “It doesn't make sense to have a caret on both the
book and chapter number on the reading page since they both open the same
menu”; Q453). It replaces a picker in each part, "John" listing the books and
"Chapter 1" the chapters. Previous and next are plain arrows there, and large
type at the foot.

**The line's right end loses "Switch to Read View" and keeps "Open in
Study Desk"** (BVJ, “Yes,” and “Read View pages are being retired”). Read
View retires at launch (BVJ, 2026-10-21; `STUDY-DESK-FIXES.md`, E8), so its
pill goes with it; the Study Desk's way in stays in the line, under the
name proposal 21 kept ("The Study Desk"). The proposal's line drew neither, only the arrows
and "Notebook" (proposal 11).

**The phone's bar was left to proposal 15** (“Take 1-6”), which draws the
phone whole ("The phone"): one row at the top (the emblem, the chapter's
name as its picker, and Aa) and a bar at the thumb (Previous, Search, Menu,
and Next), both hiding while the reader scrolls down. It replaces today's
one row at the top (audit F3, owner 2026-09-28), which stands until it is
built.

### A Justify switch

BVJ's addition: “a justified margins toggle, like we did for the Reading
layout in /desk.” Taken with “Take 1-6”:

- **One switch, "Justify," in the Display tray**, directly under Line
  spacing ("Display," below).
- **It brings hyphenation with it**, as /desk's rule does (E106): justified
  text without hyphenation opens wide gaps between words at a 70-character
  line.
- **E106's exceptions stay**: poetry, OpenDyslexic and Atkinson, and a
  column under 22em are never justified.
- **It is off by default.** The British Dyslexia Association's style guide,
  which "Type" leans on, recommends left-aligned text, since justifying
  spreads the gaps between words unevenly. A reader who wants the look of a
  printed Bible turns it on.
- **It reaches the Study Desk's LIT panes too**, like the face and the
  size, since it replaces E106 there (below): it is typography, not one of
  the marks each pane keeps.

### The Reading layout retires

/desk's Reading layout (E8) goes (BVJ, “Retire it”). Claude had first
recommended that Reading follow the Justify switch like every Display
setting; BVJ: “By its very nature, it has its own default settings. If we
don't want that, then there's no point in having it at all,” and asked
whether to give it its own remembered settings or retire it, since one
pane does the same. Claude recommended retiring it:

- **What Reading did, the desk already does.** Its LIT pane scrolls the
  whole New Testament, the reason Read View retires (BVJ, 2026-10-21), so
  one pane reads a whole book. And every LIT pane keeps its own marks
  (E108: "Show ▾" on its bar, saved with the pane in the layout, out of
  Chapter View's reach), so a pane whose marks are set once stays that
  way. Reading's only difference was its starting point, marks off and the
  prose justified, and the Justify switch now gives every reader the
  second.
- **It cost a layer of rules of its own**: the mark that tells it from One
  pane (E107), turning the marks off and restoring only those on leaving
  (BVJ, 2026-11-04; DK3-2, LV3-2), the undo bar naming them, and the
  `&layout=reading` arrival (E114). Remembering its own settings would
  have added a third set, beside the page's and each pane's, and a reader
  would have to know which a switch changes.
- **Featherboa's plain page is quieter than the one Reading was built
  for**: small deep-green numbers and footnotes only on a press (above),
  and proposal 13's one "Your marks" switch, still on the H key.

So the Layout window loses its "Reading" row; E106's justification of
Reading alone becomes the Justify switch everywhere; and the links that
stood for Read View (the search's second jump and the picker's footer,
E114) open the desk at the passage like every other link into it, keeping
the reader's own layout (BVJ, 2026-11-02: a link never forces an
arrangement). Their words are settled with proposals 12 and 16: the
search's second row reads "Open in Study Desk" ("Search"), and the new
picker has no such row ("Finding a passage," no "Read the whole book"
row).

Proposal 14 ("A whole book: a switch, not a second site") argued against
Read View's retirement, with a Chapter / Whole book switch on the reading
page. BVJ decided it another way: every chapter reads on into the next ("A
whole book"), which leaves Reading as redundant as before.

## Beside scripture: the verse menu and the Notebook (decided 2026-11-26)

Design Directions' proposal 11, "Beside scripture: a margin, not a
dashboard." The verse menu and the Notebook panel are where study begins,
and both ask a lot before giving anything: the menu is ten rows of equal
weight, and the panel opens on four tabs, a storage notice with a checkbox,
a pill, and a badge. The proposal leads with the four things people do to a
verse and lets the panel be only about the page the reader is on. BVJ took
it point by point (“1, yes,” then 5, 6, and 7, then 2, 3, and 4 once they
were worked through). Already settled elsewhere: "Notes" without "My" and
icon with word ("Controls"), the four highlighter colors ("Color"), the
storage notice as the panel's foot line and the stage badge leaving the
panel for the foot of the Study sidebar ("Nothing interrupts the reader").

### The verse menu

- **Four actions across the top, icon and word: Highlight, Note, Bookmark,
  Copy.**
- **Each does its usual thing in one press, then shows its choices beneath
  it** (“5, yes”):
  - **Highlight** highlights in the last color used, then shows the four
    colors and Remove, so highlighting stays one press, as today.
  - **Bookmark** adds one to a verse that has none; on a verse that has one,
    it shows the choices of today's "Bookmark ▸" flyout (BVJ, 2026-11-04):
    Remove, Edit, Add another that moves or stays put, and Leave it here.
  - **Copy** copies the text, then offers Copy link and Copy with footnotes,
    so E39's three copies stay together. (Changed at Checkpoint A: Copy
    copies nothing itself and opens its three choices; "Decided at
    Checkpoint A.")
  - **Note** opens the editor.
- **Rows below**: Add to sheet…, Add to collection…, Share… (Share text…,
  Share image…, and Print), and **Show in Notebook last**, the one-press
  way to This verse, which stays (below). The proposal dropped Show in
  Notebook along with This verse.
- **The selection panel matches** (“6, yes”), as BVJ's rule has it
  (2026-09-29): the same actions under the same names in both.
- **Where the Study Desk is off (phones)**, Highlight, Note, and Bookmark
  have nothing to work with, so the top row would be Copy alone. Proposal
  15 draws it as a sheet at the thumb with Copy text, Copy link, Share
  text…, Share image…, and Copy with footnotes, and **revisits Share**
  (“7, yes, with revisiting share at 15”): on a phone its two actions stand
  alone, with no Print ("The phone"). (Changed at Checkpoint A: Copy
  across the top, opening its three choices, then Share text… and Share
  image…; "Decided at Checkpoint A.")

This replaces E39's "Copy text" split row and the Share flyout as the
menu's layout, and E112's order of the Notebook's rows.

### The Notebook panel

BVJ replaced this with the Read page’s three panes at Checkpoint A; see
"Decided at Checkpoint A."

- **Four tabs, in BVJ's order: Notes, Footnotes, This verse, Greek** (“yes
  but in this order”). Notes, Footnotes, and Greek each list the chapter one
  kind at a time; This verse gathers every kind for one verse. **Greek has
  since left the panel**, so it is Notes, Footnotes, and This verse ("Study
  and its places").
- **The panel takes the margin's column** (“1, yes”): while it is open, the
  reader's notes are its Notes list rather than beside their lines, and
  closing it brings the margin back.
- **A footnote letter opens its footnote floating beside its line whatever
  the panel shows** (“2, yes”), as in "The reading page," now over the
  panel. The Footnotes list doesn't scroll or change, so a reader can read
  one footnote in the list and another floating (BVJ: “a user might want to
  see two footnotes at once”). **Amended** (BVJ, 2026-12-07, E269):
  Footnotes moves to a letter's note when that letter is pressed while
  Footnotes is the tab showing (“move when a footnote marker is selected if
  that tab is open”), its note marked, focus staying on the floating
  footnote; otherwise it stays where it is as the reader reads (“Footnotes
  should not [follow]. They should be independent”), and its lock, closed
  to begin with (“off by default”), makes it follow from the reader's next
  scroll. The floating footnote **drags aside by its
  header**, as the verse menu and the selection panel do (BVJ, 2026-10-14),
  and keeps its Pin button; pinned footnotes are listed in Notes.
- **This verse stays.** The proposal dropped it; BVJ was “most resistant”
  (“there are reasons to have it”), and it is the one place that gathers a
  verse: its words, footnotes (with Pin), and Greek; the reader's notes,
  highlights, and bookmark on it with every action they have elsewhere
  (E148); the reader's notes elsewhere that cite it (N4); the collections
  that hold it; stepping verse by verse without moving the page; and the
  gap view (E157). The last three exist nowhere else, and it passes the
  proposal's own test, being about the page the reader is on. "N more
  notes" opens it, and opening a verse's menu moves it to that verse, as
  today. **It follows the verse being read** (BVJ, 2026-12-07, E269: “This
  verse should follow by default but be able to be controlled by the
  user”), once each scroll settles, in whichever chapter holds that verse;
  its lock at the end of its top line, open to begin with, is the reader's
  control, and a verse the reader picks closes it (N10).
- **The Settings tab goes, and nothing in it is lost** (BVJ: “Before
  agreeing, we need a way to replace what is lost,” then yes once the title
  menu was shown):

  | In Settings today | Where it goes |
  |---|---|
  | Show (the switches) | Display, where proposal 13 merges them into "Your marks," still on the H key |
  | Where the notebook is kept | The panel's foot line, "Kept in this browser only. Back up…" |
  | My sheets, My collections | The header's Study menu and the footer's Study group, as today |
  | Print… (with notes, or with room to write) | The panel's title menu |
  | The notebook page | The title menu, and the header's Study menu |
  | Notebook actions | The title menu, and the search tray and /search, as today |
  | Take the tour | The title menu, beside "Start here" |
  | Help, Feedback | The title menu |

  **The panel's title is a menu, "Notebook ▾,"** as /desk's "Study Desk ▾"
  is today (E15; "The Study Desk" retires that one): Print…, Whole Notebook, Notebook actions, Take the tour,
  Help, and Feedback. It opens over the reader's notes rather than replacing
  them, as the tab did.

## Finding a passage (decided 2026-11-26)

Design Directions' proposal 12, "Finding a passage: the place line is the
picker." Most visits start with "take me to a passage," and today that is
three tools: the "Go to passage" button (a grid with nowhere to type), the
search box in the reading row (which also jumps to a typed reference), and
/read. The proposal puts all of it in the line that already says where the
reader is. BVJ took points 1 to 3 (“1-3 yes, but without grouping the
books”), then worked through the header's "Read," search, and /read (“Yes
to all of what you just said”).

### The picker

Pressing the passage in the place line, or G as now, opens one panel:

- **A field at the top** ("book, chapter, or verse"): typing wins over
  picking, so "rom 8" offers "Go to Romans 8" at once and Enter takes the
  reader there. It is forgiving ("jn 3 16," "1 cor 13," "romans") with the
  guesser the 404 page already uses, and "Matthew intro" offers the
  introduction (E123).
- **When what is typed isn't a passage**, the last row is "Search for
  ‘forgiveness’," and Enter runs it, so typing never dead-ends.
- **Continue reading is its first row** ("Nothing interrupts the reader").
- **All 27 books in canonical order, with no groups** (BVJ: “There's no
  reason for that,” of the proposal's "Gospels and Acts," "Letters," and
  "Revelation"), fitting the panel with no scrolling.
- **The chosen book's chapters as a grid**, with its introduction under it.
- **Drafts as today**: a book or chapter still being translated is dimmed
  and still opens (its page shows how far along it is), now with the words
  "in progress" beside it.
- **No "Read the whole book" row**: since proposal 14 every chapter reads
  on into the next ("A whole book").
- **Release Notes at its foot**, where reading starts ("Four places: the
  header").

Keys stay: G opens the picker, / opens Search, and the arrows turn the
chapter. On a phone the picker opens from the chapter's name in the top
row, as a sheet rising nearly to the top ("The phone").

### The ways in, and /read

- **"Read" in the header opens the picker panel** on a computer with
  JavaScript. BVJ called the idea “good overall” and asked how people would
  then reach /read (“We could potentially rename the /read page if that
  would help differentiate”); the answer was to split the page, so the
  panel is all /read is for. Superseded at Checkpoint A: Read leads to
  /read, the Read page with the books (“Decided at Checkpoint A”); and
  since 2026-12-02 it opens a menu whose first row leads there ("Four
  places: the header").
- **/read becomes the picker at full size**, which is also where "Read"
  leads without JavaScript. Home has the picker too, as "Choose a passage
  ▾" on its first screen ("The front page"). At Checkpoint A it took a
  chapter's frame, the picker where the chapter would be (“Decided at
  Checkpoint A”).
- **The license gets its own page, "License,"** under About and in the
  footer, with the owner's words unchanged. Today it sits folded at the foot
  of /read, which "Read" doesn't name. The old addresses (`/read#license`,
  `#license-terms`, `#sblgnt-disclaimer`) forward to it, because the apps
  and the Study Desk link them; BDR points the apps' link at the new page in
  a later release, and the forwarding covers installed apps meanwhile. The
  repo's own links (`LICENSE`, `CONTRIBUTING.md`, `public/llms.txt`, the
  Terms and About pages) move when it is built.
- **The rest of /read goes where its subject lives** ("Nothing interrupts
  the reader"): Continue reading is the picker's first row, "Latest text
  changes" stays on Home and with Release Notes, "Ways to read" goes to the
  front page, and Read View's card goes with Read View. This replaces BVJ's
  first answer to the proposal's point 2, that the rest of /read stays below
  the picker.

### Search on a reading page

- **The reading row's search box goes**, and **"Search" (magnifier and
  word) joins the place line**, ordered Search · ‹ › · Notebook, with "Open
  in Study Desk" (the name proposal 21 kept). BVJ: “In the same line with the arrows
  and Notebook would only be about a 1/2 inch lower, so people looking at
  the top right would still see it, and it would be clearly tied to the
  text.” Claude had recommended the header, on every page, and agreed.
  (Amended 2026-11-29: the line is now the picker with ‹ › right after it,
  then Search over the text's right edge as the page opens it, then the
  Notebook and "Study John 3"; "Decided at Checkpoint A," "Decided later,
  outside a checkpoint.")
- **Pressing it, or /, opens the field in place of the line**, as the phone's
  row does today (audit F3), reading "Search the LIT, or go to a passage,"
  with results dropping below, verses first.
- **One way in per page holds** (audit U6): a reading page's is the place
  line's Search, and every other page keeps the header's magnifier.
- BVJ's reason it can't live only in the picker: “having it buried in the
  passage picker feels... well, buried.” What search finds and how its
  results look is proposal 16's ("Search"): the same rows as /search.

## Display (decided 2026-11-26)

Design Directions' proposal 13, "Display: the settings a reader changes, and
a door to the rest." The "Aa" tray is one of the best things on the site,
but with the Study Desk on it has become the place everything goes: 24
controls, "Reset widths" and a lettering choice for notes among them. The
proposal keeps the tray for what changes how the page reads and moves the
rest to a settings page. BVJ took it (“1, yes ... 4, yes”), then settled the
widths (“Keep dragging”).

### The tray

- **Font: Default, Atkinson, OpenDyslexic**, each set in its own face as
  today. The default keeps the name "Default" (“1, yes”): the proposal's
  "Book" named a book face, and the reading face is Source Sans 3. The
  group was "Text," then "Typeface" (BDR's note); BVJ, 2026-12-01, Q400:
  “use Font. And right now it looks like just another option in that stack
  of options. It should be visually distinct. I think just a little more
  space under it before the options would do it.”
- **Size: four steps, drawn as a small A, four dots, and a large A** in
  place of S, M, L, and XL, which are letters to decode. To a screen reader
  they are four labeled choices (Small, Medium, Large, Extra large).
- **Line spacing: Normal or Roomy**, then **Justify** directly under it,
  since it is about how the lines sit (“3, yes”; the switch is "The reading
  page"'s, off by default).
- **Theme: Auto, Light, Dark** ("Night").
- **View: Verse numbers, Footnote letters, Key terms, and Your marks.** The
  heading is "View," not "Show," by "Controls"' renames. **"Your marks"**
  merges today's My bookmarks, My highlights, Notes in the margin, and Hide
  my marks into one switch, and H still flips it ("Hide your marks (H)").
  It is "Your," not the proposal's "My" (“2, yes”): it sits beside the
  translation's own marks, so it needs a word for whose, and "Your" is what
  the margin's notes say ("Your note · verse 5"). The finer choices (only
  highlights, say) were in All settings until BVJ took them off (2026-12-03:
  “I don't think the marks toggles need to be on the settings page”; Q464),
  so the switch shows all of a reader's marks or none, and a kind a reader
  had turned off alone there comes back on. **"Verse numbers" became "Verse and
  chapter numbers"** with proposal 14, the desk's own name for its pane's
  switch, since it hides the chapters' headings too ("A whole book").
- **Keyboard at the tray's foot** (BVJ, 2026-12-10, Q492): the keyboard
  shortcuts' switch, then "The keys," folded and closed on every page
  (“Maybe it can be an expandable section to show what the commands are but
  is collapsed by default?”), so no line of words stands under the switch
  (Q398). Not on a phone, which has no keyboard to speak of (Q491). The
  switch is required, for speech-recognition users (WCAG 2.1.4). **The tray
  is every setting the site has but a sheet's paper**, which is the sheet's
  More ("All settings," retired).
- **How it draws them** (Q398 to Q401; BVJ, 2026-12-01: “yes, but also remove
  the two descriptions that are added under the toggles,” “yes,” and “yes”):
  a hairline between the groups; Line spacing and Theme each one outlined
  row, the chosen choice filled, heavier, and checked; a check on the chosen
  face's row; Size's chosen dot in deep green; Justify drawn unavailable,
  with its reason, where it can't apply; and no line of words under a switch
  but that reason.
- **"Show the Notebook" is the Notebook button itself**, on the place line,
  and **the notes' lettering is gone** with Playpen Sans ("The reading
  page").

No reader loses a setting.

### All settings, retired

**There is no settings page** (BVJ, 2026-12-10, Q492: “Honestly, I don't
think the two Greek settings need to be there,” then “If we move the paper
size setting to sheets, and the keyboard shortcuts to display settings, we
could just eliminate the need for the whole page”). Each setting is where
it is used: the keyboard shortcuts' switch is the tray's Keyboard
("Display"), the paper is a sheet's More, and the Greek tab's lexicon and
Notebook results in Greek searches are the Greek tab's and the search's.
The account pages are the header's (its "Sign in," or the account's
menu), as they were beside the page's link. `/settings` never went live,
so nothing forwards. **A new setting goes in the tray or beside what it
sets**, never on a page of its own.

How it got there: proposal 13 made it one page every reader reached from
the tray (“4, yes”), from Phase 4, with the keyboard switch, Study's
settings, backup, and Delete in bulk (proposal 22, "The Notebook"). The
finer mark choices left it (2026-12-03, Q464), then the Notebook panel's
start setting with the Read page's three panes (2026-11-29); then backup
and Delete in bulk, each already done in its place, while the Greek tab's
lexicon, Notebook results, and the paper came (Q491: “I notice the settings
page has almost no settings…”, “Yes, build it”); then the rest (Q492).

### Widths: dragging stays, and "Reset widths" goes

BVJ: “'reset widths' needs to be available on the page that's being reset.
In this artifact, is it undoing the ability to change column widths by
dragging, etc.? If so, we should talk more.” It was: "Sizes, space, and the
measure" fixed the three columns, while this proposal still moved "Reset
widths" to All settings. Decided (“Keep dragging”):

- **The reader still drags the reading page's lines** (the text column,
  their notes' margin, the Notebook's edge), each with its menu of steps and
  its own reset (BVJ, 2026-10-14; E189). The 220, 660, and 320 are where
  every page starts.
- **The text column drags only within 45 to 75 characters a line**, the
  range proposal 4 cites, so lines can be shorter or a little longer but
  never too long to read well. **Amended** (BVJ, 2026-12-01; Q146: “I’m ok
  keeping it as long as we have a fix that doesn’t involve characters
  floating out of bounds.”): Extra large stays in OpenDyslexic, whose 45
  characters are wider than 660 (901 pixels at Extra large). Where the
  Notebook can't sit beside them, the column gives way toward 660 rather
  than the Notebook floating over the ends of the lines, so a line there
  holds fewer than 45 (about 42 at Extra large in a 1280-pixel window), and
  OpenDyslexic keeps the Notebook beside the text wherever the default face
  does.
- **"Reset widths" leaves the tray and goes nowhere.** Each line's own menu
  is the local reset BVJ asked for, and the widths are kept only for the
  visit anyway.

## A whole book: continuous chapters (decided 2026-11-26)

Design Directions' proposal 14, "A whole book: a switch, not a second site."
Read View, a whole book on one page, lives at its own address with its own
toolbar; the proposal makes it one switch on the reading page, "Chapter |
Whole book | Focus," with a title page, the chapter numbers as green
numerals in the text, and a thin progress line under the place line. Read
View retires at launch (BVJ, 2026-10-21; `STUDY-DESK-FIXES.md`, E8), which
BVJ reaffirmed at proposal 10, so Claude recommended holding to that and
sending "Read the whole book" to the Study Desk's text pane. BVJ took
another angle: “retire chapter view. The main reason to keep it was to have
all the footnotes in one place. The footnotes tab now does that. The more
recent addition is the ‘Go deeper’ section. The this verse tab handles
that.” Of the two ways to build that, BVJ chose “Continuous chapters,” then
settled the rest point by point.

### Chapters that read on

- **Every chapter keeps its address and opens as itself** (`/luke-3`,
  `/luke-3#v16`). With JavaScript the page doesn't stop at the chapter's
  end: the next chapter loads below as the reader nears it, and the previous
  one above when they scroll up, as the desk's text pane does today
  (`src/lib/desk-corpus.mjs`, `desk/lit-pane.js`). The place line and the
  address follow the chapter in view, and Continue reading keeps following
  the verse at the reading line, which is the proposal's "returning reopens
  where the reader stopped."
- **It needs no Study Desk**, so phones and tablets read straight through
  too. Without JavaScript a page is one chapter, with the way on at its
  foot.
- **The address changes without adding to the browser's history** (“b,
  yes”): Back leaves the book for wherever the reader came from, rather
  than stepping back a chapter at a time.
- **The place line's arrows still step through chapters** (“a, yes,” asked
  as “with the arrow buttons in the places bar still able to skip through
  chapters?”): ‹ › go to the start of the previous or next chapter, loading
  it first if it isn't on the page, and so do ← → and [ ].
- **Previous and Next in large type** ("The reading page") appear at the
  book's end ("John 1 →" after Luke 24, Next alone since Q480) and,
  without JavaScript, at each chapter's foot.
- **Why not one page per book**, the other build. The chapter addresses
  are on every verse link already out there (shares, release notes,
  emails, the Collective's site, and each verse image, which prints
  "litbible.net/john-3"), and the apps' link files open `/<book>-*` in an
  installed app (`public/CLAUDE.md`); a book page would need a forwarding
  script for them and an app release from BDR. Luke with its notes would be
  about 1.1 MB, against about 150 KB for a chapter (the 2026-11-16 build;
  Read View's Luke, with no notes, is 450 KB). Link previews and search
  entries stay one per chapter. The book page's only gain was the
  whole-book browser tools (Ctrl+F, Read Aloud, page translation, printing
  a book), which BVJ let go on 2026-11-02 (E8).
- **What either build costs**: every tool on the page works across
  chapters (the verse menu, footnotes, key terms, and the Study Desk's marks
  and margin notes), as they already do in the desk's text pane.

### Between chapters

- **Only the next chapter's heading** (“1, yes”), **set close, as the desk's
  text pane sets it** (BVJ: “I'd rather not have such a big gap between
  chapters. I was imagining it laid out closer to how the LIT Pane does
  it.”). In the mock it was "James 2" in Fraunces at about 23 pixels, 32
  pixels below the last line and with no rule under it: 88 pixels from one
  chapter's last line to the next one's first, against 141 for the first
  drawing, which had a rule and more space. **The drop numeral goes** (“Yes,
  all three”): the heading names every chapter, so the numeral said the
  same thing twice ("The reading page"). Paper keeps it, since a print is
  one chapter ("Off the screen"). The footnote list and Go
  deeper leave the reading flow on the screen. The list stays in the page
  for printing, and both stay for readers without JavaScript and for the
  desk, which reads them from the chapter's page (`desk/chapter-page.js`).
  Where the Notebook panel runs (a computer with the Study Desk), they are
  its Footnotes tab and This verse's "This chapter," which already shows
  the chapter's Go deeper rows; a margin footnote's "In the notes ↓" opens
  the Footnotes tab at its note. The panel is the desk's; on a phone or
  tablet the heading's Go deeper opens a sheet (a panel on a tablet) with
  "Go deeper" and "Footnotes" tabs ("The phone").
- **"Go deeper" sits at the right end of each chapter's heading**, and
  opens the Notebook on This verse, scrolled to "This chapter" for that
  chapter. BVJ asked for “a ‘go deeper’ control somewhere more visible that
  takes the user to it on the tab,” then wanted to see it first; a mock of
  James 1 running into James 2 drew three places for it: the heading, the
  place line (one button for the chapter in view), and the margin beside
  the chapter's start (with what is there: "1 episode · 16 key terms ·
  Introduction"). BVJ: “the heading definitely looks the best,” and took
  it with the close break (“Yes, all three”). It names its chapter by where
  it sits, adds no height, and works the same at every width, where the
  margin's needs a margin and the place line's was crowding the line.
- **The Verse and chapter numbers switch hides the headings too** (BVJ:
  “Maybe the option to toggle the verse/chapter numbers (which would
  include headings) is enough of a solution there,” then “Yes, all
  three”), as the desk's text pane's switch already does (E108). With it
  off, the chapters run on with an ordinary paragraph's gap, as one long
  passage; the headings stay for screen readers and come back into view
  when a keyboard reaches them, as on the desk. Go deeper hides with its
  heading and stays in This verse, and the place line and the progress
  line still say where the reader is. The switch takes the desk's name
  ("Display," below).
- **Footnote letters start again each chapter**, as today, and the
  Footnotes tab lists the chapter in view (“d, yes”). **Amended** (BVJ,
  2026-12-07, E269): it opens at the chapter in view and then stays, unless
  its lock is open ("The Notebook panel").
- **A chapter still being translated loads as the desk's text pane loads
  it** (“c”): a run of drafts in one book is one entry, headed "Luke 23–24"
  (or "Acts" when the whole book is in draft), saying the chapters are still
  being translated. Its line about the Greek stays, pointing to the
  Notebook's Greek tab where the panel runs (BVJ: “the Greek tab is still
  relevant here”), since the desk shows the Greek of draft chapters (BVJ,
  2026-10-13). A draft asked for by name, from the picker or its address,
  still opens its own page ("Finding a passage"). **The line now links to
  the chapter's Greek in Study**, since the Read page's panel has no Greek
  tab ("Study and its places").

### The progress line

**Kept** (BVJ: “Keep the progress line if possible”): a thin green line
along the place line's bottom edge, in place of its border, so it adds no
height. It fills as the reader moves through the book, measured in verses,
so a long chapter counts for more. The place line names the chapter, so
screen readers skip the line. On a phone it runs along the top row's
bottom edge and hides with it ("The phone").

### The rest of the proposal

- **Printing stays one chapter with its notes**, the chapter in view (“3,
  yes”).
- **"Read the whole book," the switch, and the title page aren't needed**
  (“4, yes”): any chapter reads on.
- **The introduction keeps its own page** (`/mark-intro`; BVJ: “go with
  your recommendation”), with "Introduction to Mark →" at the top of
  chapter 1 and the picker's row under the chapter grid ("Finding a
  passage"); the introduction ends with "Mark 1 →" into the text. On the
  screen above chapter 1 it would be several screens to scroll past (Mark's
  is about 550 words, Romans' about 1,200); folded open in place it would
  sit between the reader and chapter 1, and on two pages, so the site's
  search and search engines would find it twice. Its own page keeps its
  address, which search's "Book introductions," Go deeper's "Book" row, and
  the apps open.
- **Focus retires** (BVJ: “I'm thinking we can probably retire ‘focus’”;
  Claude agreed): neither Read View's (every paragraph but the one being
  read dimmed) nor the proposal's (the header and place line fading).
  /privacy's line about it goes too.
- **Read View still retires** as E8 planned, its addresses forwarding to
  the chapters (`/read/<book>` to chapter 1, `#ch-N` to chapter N).
- **One reading page replaces the owner's 2026-09-30 rule** that Chapter
  View and Read View decide where a new tool goes (root `CLAUDE.md`, "Key
  Conventions"): a tool about a verse or a word goes on the reading page,
  which now reads straight through. Chapter View's name was already going
  (E33).

## The phone (decided 2026-11-26)

Design Directions' proposal 15, "The phone: one row above, one bar at the
thumb." On a phone today four rows come before the first verse (the app
banner, the header, the picker and search row, and the title with its
arrows), and John's first word sits about 300 pixels down an 812-pixel
screen: “A phone is where most people will meet this translation. Give them
the text.” The proposal draws one row above, a bar of four below, the menu
as a sheet from the bar, and the verse menu and a footnote as sheets at the
thumb. Claude recommended it with ten adjustments, and BVJ took them all
(“Yes, 1–10”). It settles what proposals 10 to 14 left to the phone.

### The two bars

- **One row at the top: the emblem (home), the chapter's name as the picker
  ("John 1 ▾"), and Aa.** The proposal starts verse 1 82 pixels down. The
  name "LIT Bible" leaves the reading page's top row; the emblem is the way
  home.
- **A bar at the bottom: Previous · Search · Menu · Next**, four targets of
  44 pixels with a word under each. **"Previous," not the proposal's
  "Back"**: the button goes to the previous chapter, and "Back" reads as the
  browser's Back, which leaves the book ("A whole book").
- **Both hide together on a scroll down and return on any scroll up**, one
  rule, as Safari does with its own two bars; the proposal hid only the
  bottom one. The timing is "Motion"'s.
- **This replaces** today's one-row toolbar on a phone (audit F3, owner
  2026-09-28), the round ‹ › beside the title “at every width” (owner,
  2026-10-14) there, and the title row itself.
- **The app banner stays above the row** ("Nothing interrupts the reader").
  The proposal's 82 pixels are drawn without it; on Android it adds about
  60 until dismissed for 90 days, and on an iPhone Safari draws its own
  banner above the page.
- **The progress line runs along the top row's bottom edge**, as on a
  computer, and hides with it ("A whole book").
- **Search opens the field in place of the top row**, results below and
  verses first, as the place line's does on a computer ("Finding a
  passage") and the phone's row does today.
- **"John 1 ▾" opens the picker as a sheet rising nearly to the top**: the
  typing field first, then Continue reading, the 27 books, the chapter grid,
  and the introduction ("Finding a passage").

### The menu

- **A sheet rising from the bar**, not today's panel from the top corner.
- **Its rows are Read, Learn, and About, each with its own**, the current
  place marked ("Four places: the header"; Study stays off a phone), then
  "Get the app" ("Nothing interrupts the reader").
- **Each group's name reads as a heading, not a row** (BVJ, 2026-12-19,
  from a phone: “it's too hard to differentiate between headings and links
  here”). Built as the headings' face ("Type") at the Text size, over rows
  in the controls' face, for BVJ to see on the preview.
- **The account is there too wherever accounts are open, and says whether
  the device is signed in** (BVJ, 2026-12-19: “Phones don't have Study, but
  they should have account stuff in the browser,” and then “they should be
  able to tell if the device is signed in or not and give access to the
  account settings”): under 700px, "Sign in," or "Account settings" and
  "Sign out"; from the full header's width the header's "Sign in" or
  "Account ▾" with the same two, so a phone and a tablet are alike. A
  computer's row reads "Account and devices." Built for BVJ to see on the
  preview.
- **Today's "Continue" button leaves it**: Continue reading is the picker's
  first row ("Finding a passage").
- **A page without the bar keeps the header's menu button**, which opens the
  same sheet from the bottom, so the menu looks the same everywhere.

### Beside the text

- **The verse sheet holds the five actions**, since a phone has no Study
  Desk (so the proposal's "where Study is on" never happens there): **Copy
  text, Copy link, Share text…, and Share image…** across, with icons, then
  **Copy with footnotes**. The names are the computer's, by BVJ's rule that
  an action has one name everywhere (2026-09-29; E39, E111); the proposal's
  were Copy, Link, Share, and Image. In OpenDyslexic a label may take two
  lines. The selection panel matches, as today. (Changed at Checkpoint A: Copy
  across the top, opening Copy text, Copy link, and Copy with footnotes,
  then Share text… and Share image…; "Decided at Checkpoint A.")
- **Share, revisited** (as BVJ asked with proposal 11): on a phone, Share
  text… and Share image… stand on their own, with no "Share…" group and no
  Print, since the phone's own share sheet offers printing. The computer
  keeps Share… with Share text…, Share image…, and Print ("Beside
  scripture").
- **A footnote opens as a sheet**, the phone's margin, as tall as its note
  needs up to about half the screen; it drags up to full height and scrolls
  inside, and the word it belongs to stays marked. **No "Read the whole
  note →"**: BVJ required the whole note right there, never a trip to the
  page's foot ("The reading page").
- **All of a chapter's footnotes, and its Go deeper**, which "A whole book"
  left to this proposal: the chapter heading's "Go deeper" opens a sheet for
  that chapter with two tabs, **"Go deeper"** (Listen, Read, Key terms, and
  Book) and **"Footnotes"** (the chapter's whole list, each note whole), and
  a footnote's sheet links to that list. Tablets, which have no Notebook
  either, get the same, drawn as the panel over the right edge that "Sizes,
  space, and the measure" gives them.

### Without JavaScript

The bar is plain links and doesn't hide (the site's rule that every page
works without JavaScript): Previous and Next go to the chapters, Search to
/search, and Menu to the footer's links, and "John 1 ▾" goes to /read, the
full-size picker ("Finding a passage").

## Search (decided 2026-11-26)

Design Directions' proposal 16, "Search: one field, answers first."
Search works well and looks like a form: on /search today (Site 2.0's two
panes, with the preview on) a sort control, two filters with help buttons,
a list of result groups, a passage picker, a title, an instruction, and
checkboxes for sheets all come before the first matching verse. The
proposal makes the field the page, puts results directly under it, and lets
tabs do the filtering. Claude recommended it with ten adjustments, and BVJ
took them all (“Yes, 1–10”). Site 2.0's /search (“Yes to two panes,” in
its quieter redraw) was the other option and is not taken.

### The page

- **The field is the page**, with the count at its right end ("75
  results"). The visible title and the instruction go; **a "Search"
  heading stays for screen readers**.
- **One row of tabs under it does the filtering**: **Scripture**,
  **Chapters**, **Glossary**, **Articles**, **Introductions**, and,
  with the Study Desk on, **My Notebook**. They
  replace the type filter, its help button, and the list of result groups.
  **Every tab shows its count**; a tab with none reads 0 and is dimmed. The
  page opens on Scripture, or on the first tab with results when Scripture
  has none. (The Greek was the row's last tab until 2026-12-02; it is a
  choice of its own, "English or the Greek," below.)
- **"All books ▾" and the sort sit at the row's right end** (where the
  Greek is searched, at the right end of the line over the tabs, beside
  "English | Greek"). **Relevance
  stays the default**, as today (exact forms above related ones, so
  "liberation" lists its own verses before "liberate"'s); the menu's other
  choice is **"Bible order,"** today's "Book order." **Book headings appear
  only in Bible order**; under Relevance each verse stands with its
  reference.
- **Results are reading**: each match is the verse in the book face with
  its reference, the matched word bold with a green underline. **No
  sunshine on a match**: yellow means "yours" ("Green is ink").
- **"Chapters"** is today's "Topic matches" (BVJ, 2026-11-29, in place
  of the proposal's "Chapters about it": “I don't like ‘Chapters about
  it’ as a replacement for ‘Topics,’” and, after Fable's list of other
  names, “I guess Chapters.”). It names the kind of result, as
  "Scripture" does, and avoids the word "topic," which BVJ is considering
  keeping for a curated set later (“like ‘dating’ or ‘politics’ or
  ‘discrimination’”), a thought and not a decision. The line over the
  verses (below) and each row's matched label keep their words.
- **On a phone** the tabs scroll sideways in one row, with the book and
  sort menus on a row under them.

### Answers first

- **A reference goes there**: typing "john 3:16" makes the first row "Go
  to John 3:16," and Enter takes the reader there, as the picker's field
  does ("Finding a passage"), so /search carries no passage picker of its
  own. With the Study Desk on, **the second row stays "Open in Study
  Desk"** at the passage, under the name proposal 21 kept ("The Study
  Desk").
- **Over the verses, one line for the chapters**: "John 1 is one of 6
  chapters about light," with "See all 6 →" opening that tab.
- **The glossary still answers first.** Today its matches sit at the top,
  and a tab would hide an entry behind a click, so when a glossary term
  matches what was typed ("trust," "logos"), one line sits above the
  verses as the chapters line does: "Trust is in the glossary →".

### Kept from today

- **Book introductions keep a group of their own**, now the
  "Introductions" tab, so an introduction is never mistaken for scripture
  (owner, 2026-07-09). The drawing had left them out.
- **With the Study Desk on, the notebook stays in search**: the "My
  Notebook" tab (matches in the reader's own notes), the "Notebook
  actions" link in the field's row, and ">" in the field offering commands.
  The drawing had left out all three.
- **The Greek is offered only where the Greek search runs**, with the Study
  Desk on, as today; a Greek word or a Strong's number typed there turns
  the search to it.
- **Underneath, nothing changes**: the verse index, Pagefind, and the Greek
  search. The page links stay, and so do the "Showing results for
  ‘jerusalem’" note, related forms, and the topics a chapter matched.

### Sheets

**"Select" sits at the right end of the status line, just over the
results, with the Study Desk on only** (E284, BVJ 2026-12-08: “The select
button would make sense closer to the results”; it was at the tab row's
right end, beside the sort). The proposal said "the page's menu," which /search doesn't have.
It puts a box on each row of Scripture and Chapters, and a bar at
the foot reads "3 chosen · Add to a sheet… · Cancel." A reader who is only
looking sees no boxes. One verse still goes to a sheet from its own verse
menu.

### English or the Greek (2026-12-02)

BVJ, 2026-12-01: “There's no way for a user to doesn't already know to
learn that clicking the Greek tab in search opens up new options unless
they just happen to click. That seems less likely because none of the other
tabs change the behavior of the pane. We need to do something to make it
obvious that there's another search mode available for Greek.”

**The Greek leaves the row of tabs and becomes a choice of its own under
the field: "English | Greek,"** the kit's outlined row ("Controls"), on a
line over the tabs. It was the seventh tab, beside kinds of result, and it
isn't one: choosing it changes what is searched, what the field takes, its
placeholder, and what stands beside it, and "one query never gets both
English and Greek results" (BVJ, 2026-10-13). Built as Claude recommended,
and approved (Q425; BVJ, 2026-12-02: “yes”). It amends "One row of tabs" above, Q76 and
Q77 (the tab drawn last, and the other tabs drawn unavailable on a Greek
query), and "Searching the Greek" (the tab a word's card opened on).

- **Wherever the Greek is searched**: /search, the tray under a reading
  page's Search and the header's magnifier (first in its controls, in place
  of "Greek" among the types), and Study's Search tab. Nowhere else.
- **In English everything is as it was**, less that tab: the tabs with
  their counts, opening on Scripture. The menus move up to the new line,
  so the line adds no height, and nothing but the tabs changes when the
  Greek is chosen: the book menu just after "English | Greek," then
  "Notebook results" for a Greek search, and the sort at the line's right
  end (E284, BVJ 2026-12-08: “it might make more sense to have the book
  selector next to the English Greek toggle, then the notebook results
  checkbox”). Where the line has no room for
  them, in a narrow pane or window, they are a line of their own, which
  starts at the left (BVJ, 2026-12-02: “The "All Books" filter row needs to
  be left-aligned”).
- **In the Greek there are no tabs** (its results are of one kind), and in
  the tray no type menu. "Build a search…" comes to the field's row, the
  placeholder gives its example, and the first time, the builder opens by
  itself, all as before. Going back to English goes back to the tab or the
  type it was on.
- **A query that can only be Greek** (Greek letters, a Strong's number, a
  search command) turns it to Greek; an English query gives it back.
  Pressing "English" then clears the field and goes back to English (E284,
  BVJ 2026-12-08: “instead of disabling the English toggle when a Greek
  word is in the search box, clicking English should clear the search
  box”), which replaces Q77's unavailable "English" and its reason.
- **The other answers Claude weighed**: a standing link, "Search the
  Greek," in the field's row of every tab (smaller, the tab kept, but two
  ways to one thing, and in a tray with little room); a line under the
  English results offering the Greek (seen only after a search, and at the
  foot); and the tab set apart by a divider, with words (it still reads as
  a kind of result).

### The same rows everywhere

**The results under a reading page's Search and the header's magnifier use
the same rows** as /search: the verse in the book face, the word bold and
underlined, with book headings in Bible order. Their "See all results →"
opens /search on the same tab.

## The glossary and articles (decided 2026-11-26)

Design Directions' proposal 17, "The glossary and articles: show the
choice being made." The glossary is the heart of the project's argument:
for each of its words, what tradition says, what the Greek says, and what
the LIT says instead. Every entry already has that shape in its data
(`traditional`, `greek`, `lit`), and the page should have it too. Articles
and book introductions take the reading page's column, margin, and faces.
Claude recommended it with ten adjustments, and BVJ took them all (“Yes,
1–10”). Site 2.0's choices (the glossary's list of entries in a left
column, an article's picture edge to edge, an introduction's headings
beside the text) were the other option and are not taken. **Amended** (BVJ,
2026-12-01; Q305): the first of them is taken after all, on a computer, the
switch that orders the entries included (“like on Site 2.0”; "The rails,"
under "Four places: the header").

### The glossary page

- **One page, read on, with the chapters' line.** /glossary stays one page,
  each entry at its anchor. The line at the top reads "Learn / Glossary ▾
  / trust," naming the entry in view; "Glossary ▾" lists the entries (in
  place of today's jump list), and ‹ › step from entry to entry. The
  drawing could be read as a page per entry; one page keeps every
  `/glossary#faith-trust` link working (the term lens, Go deeper, the
  Notebook's Greek tab, the release notes, the home page), and a reader can
  still read straight through, as the page's opening invites.
- **BVJ's opening words stay at the top.** Their third paragraph describes
  today's styling ("in bold… In italics… Underlined…"), so Claude drafts a
  replacement for BVJ to approve or rewrite (Open, below).
- **Both orders stay**, by the LIT word or by the traditional word, as a
  switch at the top of the "Glossary ▾" list; the page follows it. Since
  2026-12-01 (Q305) the switch is at the top of the page's rail too.
- **The copy-link button stays** beside each entry's pair, as today.

### An entry

- **The pair is the headline**: "Traditionally" and the traditional word,
  lighter and gray, beside "In the LIT" and the LIT's word in full weight.
  **No arrow, no strike-through** (today's ink scribble through the
  traditional word goes): two words side by side make the argument
  without editorializing. The gray still meets 4.5:1, like every word on
  the site.
- **The LIT side is as the entry has it**: "trust / faithfulness" keeps
  its slash (the drawing had a comma), each word on its own line on a
  phone as today, and a note such as "(prepared for sacred purposes)" sits
  under the word. Where the LIT keeps the traditional word (Demon / demon),
  the pair still shows: keeping it is a choice too.
- **The Greek spelling beside its transliteration** ("πίστις pistis")
  comes from the alignment's lemma map (`scripts/lib/glossary-lemmas.mjs`),
  which already has every entry's Greek, checked against the text. No entry
  gains a field, and the apps' glossary feed doesn't change.
- **"Where it appears" moves to the margin**, where footnotes sit on a
  chapter page, so a reader learns once that the right-hand column is
  "more about this line." It carries today's numbers, the total ("N
  occurrences") and each rendering with its count, rather than the
  drawing's first three verses; "Every place →" opens the full list under
  the entry, as today's folded list does, without JavaScript too. With no
  margin (a phone, a narrow window), the list sits under the entry as
  today.

### Articles and book introductions

- **The reading page's type and column**: a Fraunces title, Source Sans 3
  at the reading size (proposals 1 and 4, not the drawing's Literata at
  17px), and the reading measure. Footnotes go in the margin where a piece
  has them; none does today.
- **The author and date share one small line under the title.**
- **Every article keeps its picture**, under the title and byline at the
  column's width, not edge to edge. All 13 have one, each credited in
  `IMAGE-CREDITS.md`, and it is the picture a shared link shows. The
  proposal had dropped them unless the article was about one.
- **Tags move to the article's foot.**

## Off the screen: print and the verse image (decided 2026-11-26)

Design Directions' proposal 18, "Off the screen: the printed page and the
shared verse." The translation leaves the site constantly (printed for a
study group, pasted into a bulletin, posted as an image), and those are the
copies most people will ever see, so they should be recognizably the same
hand. Claude recommended it with nine adjustments; BVJ took eight and
changed the second (“The drop letters can be kept for print. The reasons
to drop it on screen don't apply.”).

### The printed page

- **The faces are the screen's** ("Type," “Same as the screen”): Source
  Sans 3 for the text and Fraunces for headings, not the drawing's
  Literata. The size stays 12pt times the reader's text size, refit to
  Source Sans 3's letter height as on the screen, and a reader's
  accessibility face prints as chosen, as today.
- **Paper keeps the drop numeral**: the chapter's number as a drop capital
  in Fraunces, beside its first lines. The screen retired it because the
  heading of each chapter that reads on already names it ("A whole book");
  a print is one chapter with nothing reading on, so that reason doesn't
  hold there.
- **A running head and a footer**, drawn with page-margin boxes, as the
  Sheets' page numbers already are. The head reads the passage ("John 1")
  and "Liberation and Inclusion Translation." The footer carries the
  address ("litbible.net/john-1") and the license's credit line
  (`LIT_CREDIT_LINE`, unchanged). A browser that can't draw page margins
  prints neither, so the credit line and address still print once at the
  end, as today, since the license asks for the notice; the SBLGNT notice
  still prints after the text. **Amended** (2026-12-01, with the notice gone
  from the page, Q285): the SBLGNT's one sentence prints with that credit, the
  addresses it links written out, and the rest of the notice doesn't.
- **Page numbers follow the Sheets' rule** (BVJ, 2026-11-10): page 1's
  centered at the foot, then at the top right. The drawing put it at the
  bottom right; this way a chapter and a handout look alike, the proposal's
  own aim.
- **Footnotes print after the chapter, whole, in two columns.** The
  proposal set them at the foot of the page they belong to, as in a study
  Bible, but no browser can: CSS's footnote placement works only in print
  engines like Prince, not in Chrome, Edge, Firefox, or Safari. A script
  that rebuilds the page into sheets before every print (Paged.js) would
  be a new dependency, slow on a long chapter, and a change to how every
  print works, so it isn't taken.
- **No note is cut.** No "Continues at…": BVJ requires the whole note
  ("The reading page"), and paper has no link to follow. With the notes
  after the text, a long note can't push scripture off a page anyway.

### The verse image

- **The verse in Source Sans 3**, as "Same as the screen" decided for the
  verse image; the drawing's Fraunces Light would have reversed it. The
  reference stays in Fraunces, as a heading.
- **One small line under the verse**, with **the address kept**: the
  emblem and "John 1:5" (Fraunces) on the left, and "Liberation &
  Inclusion Translation" over "litbible.net/john-1" (Source Sans 3) on the
  right. The drawing's line dropped the address, which BVJ counts as the
  link back the license's social-media exception asks for. **The green bar
  goes; the emblem is the green.** Inter leaves the image.
- **The rest stays**: Ink and Paper, Square and Story (Story the same
  layout, taller), the one button that asks each question in turn, the
  text set as large as fits down to a readable floor, and nothing stored.

### Handouts

A sheet printed from Study uses this same page: the same head,
faces, and footer. Leader and participant copies differ in content, never
in look. The rest of a sheet's paper copy is in "Sheets."

## Four places: the header (decided 2026-11-27)

Design Directions' proposal 19, "Four places, and a header that says which
one you are in." Today the header changes its title between pages (the
full name where it fits, "LIT Bible" where it doesn't), "Read" is a black
button rather than a place, nothing marks where the reader is, and Study
(the preview's /desk today) has a header of its own. With the preview on, a computer shows
Learn ▾, Study ▾, and About ▾ (header C, BVJ 2026-11-08); without it, five
plain links (About, Commitments, Glossary, Podcast, and Articles). Apps and
Courses aren't in the header. The proposal makes four places, marks the
current one on every page, and puts one line under the header that names
the page and lets the reader move sideways. Claude recommended it with ten
adjustments. BVJ took seven (“1, yes … 6, yes, 7, yes, 8, yes, 9, yes, 10,
yes”), asked about the other three (Study's title, /about, and the What's
New page), and took the answers (“2, yes / 3, yes … / 5, yes”).

### The header

- **Read, Study, Learn, and About, the current one underlined in green**
  (the mark's green, "Color"). The black "Read" button goes: Read is a
  place like the others. It opens the passage picker, as decided ("Finding
  a passage"; amended below). The proposal's "Read View becomes a whole-book
  switch" falls away, since every chapter reads on into the next ("A whole
  book").
- **Read opens a menu too** (BVJ, 2026-12-02: “I'm thinking the Read in the
  header nav should have a menu that opens as well. It would have
  "Scripture"/"LIT"/"LIT Bible" then Apps, then Release notes. The first one
  would take it to /read, like it does now.”). **This reverses** Checkpoint
  A's Q169, by which Read was a link straight to /read (and FP-15 before it,
  by which it opened the passage picker): reading is two presses from the
  header, and the apps' page, under Read since 2026-12-01, has a row in the
  header on a computer, which it hadn't had since it left About. Of BVJ's
  three names the first row is **“Scripture,”** as Study's first row is:
  “LIT” would read as About's “The LIT,” and “LIT Bible” is the name beside
  it, which goes Home. The name takes the place of “Books” wherever the page
  had that (the menu sheet, the footer, /read's line, a phone's row on it;
  Q290), and on a chapter or an introduction the menu marks Scripture, as an
  article marks Articles.
- **Learn, Study, and About open menus, and keep their ▾.** No address
  changes, so no page gathers Learn's or About's pages for the word to lead
  to. (Amended 2026-11-29: still no such page, but on a page in Learn or
  About the place's name in the line under the header lists the place's
  pages; "The line under the header," "The places' lists and the rails.")
  **Study's rows are the Study sidebar's places**: Scripture, Notebook,
  Sheets, Collections, and Labels ("Study and its places"; Labels since
  2026-12-29, E338). So the decisions that
  assumed a Study menu hold: "New" beside a Study feature and "Take the
  tour" for a first-time visitor ("Nothing interrupts the reader"), and
  sheets within reach from any page. "Help for study tools" leaves the
  menu for the foot of Study's sidebar ("Study and its places").
- **The name in the header is always "LIT Bible."** This reverses E138
  (BVJ, 2026-11-17: the full name where it fits), and the script that
  chooses between the two retires (`src/components/CLAUDE.md`, "The
  header's title swap"). The four places and the tools need the room; the
  full name stays in every page's tab title.
- **The right end always holds Aa and the account** ("Sign in" until a
  reader signs in, "First visit, signing in, and sync"). **The magnifier
  is there on every page but the Read page**, whose Search is on its place
  line (one way in per page, "Finding a passage").

### The line under the header

- **Every page but Home has one line under the header that names the
  page**, with the page's one or two main commands at its right: "Learn /
  Glossary ▾ / trust" ("The glossary and articles"), "About / Contact." The
  Read page's place line is this line ("The reading page"). A part with ▾
  is a menu of what sits beside the page: "Glossary ▾" lists the entries.
- **On Study, the title row is the line** (BVJ: “this is actually a case
  for bringing the page title back that I told you to remove on the Study
  page. If that's the site convention, it should be consistent. And if it
  functions as a menu, that's helpful,” then “2, yes”). "Fold sidebar"
  stays at its left (until E257 made it the sidebar's own; "The sidebar"), then
  "Study / Sheets ▾ / Advent 2 handout," then the pane count and Full screen at
  its right. "Sheets ▾" lists the reader's
  sheets and "Collections ▾" their collections, so a reader switches
  without the sidebar, which matters most when it is folded to icons.
  Scripture, Notebook, and Trash list nothing, so their line reads plainly
  ("Study / Notebook"). It adds no height, since the row is there already.
  **This reverses "The title row has no heading"** ("Study and its
  places"). A sheet's own row (its name, "saved," Print…, Share…, and
  Present) stays, since it belongs to the sheet's pane and moves with it
  beside another; alone, the sheet's name shows in both, as a chapter's
  line says "John 1" over its heading.
- **A page in no menu marks no place**: Privacy, the Terms of Use, the
  account pages, and the 404 page.

#### The places' lists and the rails (decided 2026-11-29; the rails' contents 2026-12-01)

BVJ asked whether Study's side panel and places would suit the rest of the
site: “What if we did the same thing with ‘Learn’ as a single frame with a
side panel, and the podcast page, articles, and glossary were Places
there? And the same with About, and having the pages currently in the
dropdown menu under About as Places there?” Fable's read, asked for as an
independent opinion: the wish behind it is sound (a reader sees where they
are and what else is there), but Study's frame is the wrong vehicle. Its
sidebar is there because Study is a workspace a reader moves around in
all sitting, on a computer; Learn's and About's pages are read once, often
by someone arriving from a search or a shared link, and often on a phone,
where a sidebar can only fold into the menu the header already has. It
recommended the smaller thing below, and trying the rail after launch.
BVJ: “I'm not worried about it pushing back launch. I'd rather only build
it once.” “Go with Fable's recommendation,” “other than the part about
waiting until after launch.” The opinion's two other alternatives (rows
of a place's pages at each page's foot, and pages with no side navigation
at all) were not taken.

- **Learn and About get no frame.** The sidebar, its places, and their
  panes stay Study's alone, so the sidebar keeps meaning "your workspace."
  No page gathers Learn's or About's pages, as before.
- **On a page in Learn or About, the place's name in the line under the
  header is a menu of the place's pages**: "About ▾ / License," "Learn ▾ /
  Glossary." It lists what the header's menu lists, by the same names in
  the same order, from the one list (`src/lib/places.mjs`), with the
  page's own row marked; under an article, Articles' row is the marked
  one ("Learn ▾ / Articles," Articles still the link up). This **amends
  the first rule above**, where the place was plain words, and it is the
  same grammar as Study's "Sheets ▾": a part with ▾ lists what sits beside
  the page. Where the page's own name is already a menu of its parts, the
  line has both ("About ▾ / The LIT ▾ / About this site," "Learn ▾ /
  Glossary ▾ / trust"), one open at a time.
- **It is the same on a phone**, where the line already shows on these
  pages: the list hangs from the line's own edges, as the glossary's does
  on a narrow phone. The header's menu sheet is unchanged. **Amended**
  (BVJ, 2026-12-01; Q306: “yes”): where the part in view would show fewer
  than about six of its letters, it goes, with its slash, and the line
  reads “Learn ▾ / Glossary ▾ ‹ ›”: under 372px in the default face and
  Atkinson Hyperlegible Next (which sets the line in both), and on every
  phone in OpenDyslexic (under 458px).
- **Read's and Study's lines don't change.** Read has no menu (its line's
  parts open the passage picker, and /read's says "Read / Books"), Study's
  sidebar lists its places, and a page in no place still names itself
  alone. **Amended** (2026-12-02, by this rule, now that Read has a menu):
  /read's line says “Read ▾ / Scripture,” /apps' “Read ▾ / Apps,” and Release
  Notes' “Read ▾ / Release Notes,” listing Read's three; a chapter's and an
  introduction's keep their picker.
- **The rails: a page's contents** (BVJ, 2026-12-01, Q305: “I think the
  rail should show the page's contents, not the other pages under About. I
  know that's changing a decision. Commitments probably doesn't need one.
  Podcast page should get one for seasons nave that starts where the episode
  cards start. It would replace the line of seasons links that's there right
  now. LIT needs one. License doesn't. The Collective doesn't. Release notes,
  support, and contact don't. Glossary needs one, and it should include the
  toggle for arranging by traditional or LIT term, like on Site 2.0.”). **This
  reverses the rail decided here on 2026-11-29**: About's pages, beside The
  LIT, Commitments, License, and The Collective (HD-42 to HD-45; Phase 9f).
  The line's "About ▾" lists them, on all of About's pages and at every
  width. As built:
  - **The LIT** lists its four sections and, a step in, the parts of each, in
    their headings' own words, from 1100px. The line still lists the four.
  - **The podcast page** lists its seasons beside the episode cards, from
    1100px, the first level with the first season's heading. The row of
    seasons and each season's “↑ All seasons” are the way in a narrower
    window alone, and “All Episodes” stands over the cards.
  - **The glossary** lists its entries under the switch that orders them,
    which stays as the list scrolls under it, from 1200px (1320 in
    OpenDyslexic at Extra large, whose column is wider): it stands in the
    quiet side, and the text and "Where it appears" where they stood. The
    switch is the kit's outlined row ("Choosing between look-alikes"), here
    and in the line's list, the two always alike, and changing the order
    leaves the entry being read where it is in the window.
  - **They look as the rail did**: plain links in the controls' face, in the
    reading page's 220 at the page's left, staying in view under the header
    and the line; the part in view is marked as a menu marks its page (never
    with the sidebar's tint and green bar), and is the one the line names.
    Where the window is shorter than the rail its rows scroll, fading where
    they are cut off, and a wheel past their ends scrolls the page. A rail
    never folds, holds nothing of the reader's, and remembers nothing, and no
    page's words or layout changed for it.

### Names

- **A menu's names match the pages they open.** Study: Notebook, Sheets,
  and Collections, without "My." About: The LIT, Commitments, License, The
  Collective, Support, Contact, and Help (Apps and Release Notes are Read's,
  below).
- **The help page is the site's, not Study's** (BVJ, 2026-12-22: “Maybe it
  should be framed as just the site's help page instead of specific to
  Study. I think of Study as the specific page. Users won't know that the
  notebook pane on the read pages are part of it.” Then: “it wouldn't be
  located after /study in the url and it should be organized somewhere else
  in the nav,” and the H1 “shouldn't say ‘Study Help.’”). It is **"Help," at
  /help**, About's last row, so the footer and a phone's menu have it, which
  Study's menu, a computer's alone, could not give it. The page opens with
  reading, on any device, and Study is one of the five study tools after it.
  /study/help doesn't forward. The address and the
  place under About are Claude's proposals (Q494). This amends "The
  header"'s "Help for study tools," which keeps its place at the foot of
  Study's sidebar.
- **The apps' page is Read's** (BVJ, 2026-12-01: “The apps page should be
  under Read in the nav menus”), the apps being another way to read the
  LIT. On /apps the header's Read is marked, and About's menu and its line's
  list have the rest. Built (bf09f2de).
- **So is Release Notes** (BVJ, 2026-12-02, in Read's menu, above). It was
  in both Read's groups (the menu sheet's and the footer's) and About's
  until 2026-12-01 (BVJ: “Release notes is under both Read and About in the
  footer nav. It should only be under one.”), and About's alone for a day.
  Read's rows everywhere are Scripture, Apps, and Release Notes.
- **/about stays as it is, at its address, and its row is "The LIT"**, in
  place of today's "About the LIT" and the proposal's "The translation."
  BVJ asked whether /about was changing (Claude had written that no page
  gathers About's pages). Claude suggested "The LIT and its translator,"
  since the page opens “So… who am I?”; BVJ: “it can stay ‘The LIT’
  instead of translator. The opening of that page is a reference to the
  current home page link, which is likely changing.”
- **A page's own heading stays as written** ("So… who am I?", "Contact
  me"); the line under the header carries the matching name.
- **Courses joins Learn when a course opens** (BVJ: “courses page should
  not be easily (or at all) findable for a user right now”). Until then
  /courses is in no menu, and (BVJ, 2026-11-29: “courses should be kept
  out of the footer, search, and sitemap,” and “no index until courses are
  developed”) not in the footer, search, or the sitemap, and noindex.

### News in the header

- **Release Notes is every text change, and the What's New page everything
  else** (BVJ: “The What's New page is going to be about site/app updates,
  feature releases, launches, etc. Everything that's not a text update
  (that's release notes)”). This settles where "Nothing interrupts the
  reader" left them.
- **Release Notes sits at the foot of Read's picker as well as under
  About**, since text changes belong where reading starts, as /read's
  "Latest text changes" does today; BVJ had said About is visited once.
  **In the menus and the footer it is under Read alone** (BVJ, 2026-12-02,
  above; under About alone for the day before).
- **The What's New page has no row of its own.** A menu carrying a "New"
  mark ends with "See what's new →," and the footer links it. An app update
  marks Read's Apps row (About's until the apps' page moved under Read, and
  no row's until Read had a menu; "Names"). The launch window
  introduces the page when it opens ("Nothing interrupts the reader").

### The phone and the footer

- **On a phone the menu sheet lists Read, Learn, and About, each with its
  rows, the current place marked, then "Get the app"** ("The phone"). Study
  stays off the phone's menu, as today, since Study is for computers
  ("Small screens").
- **The footer takes the same four groups and names**, plus Privacy, the
  Terms of Use, and the newsletter ("Nothing interrupts the reader"). The
  brand marks, the social ones and the apps', go under “Stay informed,” and
  the line with Search, the Terms, and the rest runs along the bottom (BVJ,
  2026-12-02, choosing the third of three mockups: “c”; Q397), 32px under
  what is over it (BVJ, 2026-12-03: “the row of links that starts with
  ‘search’ can move up”; Q469).

## The front page (decided 2026-11-27)

Design Directions' proposal 20 hands the home page to its own artifact,
"LIT Front Page Directions" ("Three front doors"). Its three directions
share one page color, green as ink, Fraunces for the voice, reading from
the first screen, a real passage, the questions as a list, and the
four-place header:

- **A, the letter**: today's page, calmer. The claim in large light type,
  one green band holding the name and the way in, the letter, the
  conversation set as dialogue in type, Luke 3:4–6, and the six questions.
- **B, open the book**: a first screen of /apps' headline ("A New
  Testament that's for everyone") beside John 1 open with its note, then
  three word pairs, the letter, panels for the apps and the podcast, and
  four questions. The claim moves to About, and the conversation is
  distilled into the pairs.
- **C, the library**: the name, "Continue," a field, all 27 books, "This
  Sunday's" readings, and the claim lower down.

Its author picks B (the artifact's "you" is BDR, so its "the page you
already like best (/apps)" is BDR's). BVJ asked which Claude would pick
without knowing that, and whether one of the three or a fourth built from
today's decisions. Claude chose a fourth: all three were drawn before
those decisions; the header's "Read" (the picker, "Continue" its first
row) and /read already serve returning readers, which is C's job; and the
best parts are spread across A and B. BVJ took it, adding a line to the
first screen, naming the pairs, and dropping the conversation (“1, yes,
but add … 3, yes, faith, liberation, righteousness 4, we can ditch it”;
the rest “yes,” and “Left Out: yes”).

### Top to bottom

- **The first screen.** BVJ's claim and question ("The Bible is a library
  of sacred literature from oppressed & marginalized communities. So why
  do we translate it to justify more trauma, authoritarianism, and
  exclusion?") in light Fraunces. Under it, as wide as the page, the full
  name ("Introducing the Liberation & Inclusion Translation of the Christian
  Scriptures"), since the header always says "LIT Bible" ("Four places:
  the header"), and after that **“A Bible that's *for* everyone”** (BVJ's
  addition; in BVJ's capitals, “FOR,” until BDR's E244 and BVJ's answer,
  2026-12-01: “but not changing the font from what's around it other than
  italics. Not all caps.” B's headline set "for" in italics too). Then
  "Read John 1," the page's one filled button; "Choose a passage ▾," the
  picker ("Finding a passage"); and "Continue: Romans 8" for a returning
  reader ("Nothing interrupts the reader"). A quiet "Latest change" line
  sits under the buttons, as today. Under all of it, John 1:1–5 drawn by
  the Read page itself, with the "Conversation" note in the margin ("The
  reading page"), so a stranger sees what reading here looks like. The
  words are A's, and the layout was B's (the passage beside the name)
  until Checkpoint A, when BVJ asked for a rethinking of it (Q162).
  **The opening is BVJ's pick from four rounds of mockups** (2026-12-01:
  “I like number 1,” “Yes, record it”; BDR's E241 to E243): the claim 34
  to 66px and the question 22 to 34, indented, both Fraunces 300 and
  neither in italics; the name in three parts, “Introducing the” and “of
  the Christian Scriptures” in Fraunces 300 at 22 to 40px and “Liberation &
  Inclusion Translation” between them in Fraunces 700, the largest thing on
  the page: wider than 600px two lines, “Liberation & Inclusion” as wide as
  the column and “Translation” under it, and at 600 and narrower three
  (“Liberation,” “& Inclusion,” “Translation”; Q451), all three parts with
  the wonk, as the claim has it (Q241); from
  900px the buttons and the "Latest change" line at
  the right, level with the name's last part and the line under it, and
  narrower under the name at the left; then the passage and its note at the
  full width. What the mockups hadn't tried (the reader's text sizes,
  Atkinson, OpenDyslexic, night, and Continue reading's button) is worked
  out in the build and shown to BVJ. **The name's lines are BVJ's of
  2026-12-02** (“Try keeping the same basic layout of the Name band, but
  increasing font size so that Liberation & Inclusion take up the full line
  and Translation wraps to the next one”; “At 600, it should break to 3
  lines”; “Keep it”; Q451), in place of the pick's one line on a computer and
  two from 480 to 899px. **John 1 has as much room over it as the name has**
  (BVJ, the same day: “Also add some space before the John 1 passage. That'll
  help the name stand out a bit more,” and then “More space both above and
  below the name band”): 96px each, and 64 on a phone (“Yes, 64 on phones”; “I
  was actually thinking the spacing break should be narrower than 600, not
  wider”; “Yes, 480”: under 480px). **On a phone the name is a little larger**
  (“Can you bump the font size a bit on mobile?”). **A footnote letter shows its own note
  in the card where the card stands beside the text**, and everywhere else
  goes to its note on John 1's page (BDR's E245; BVJ, 2026-12-01, for
  Q164). **As the window narrows, the passage and its note move together,
  still side by side**, and the note goes under the text only where the
  two no longer fit (BVJ: “I think the first step if the screen needs to
  reflow to adjust to a narrower screen is to move the passage and the
  footnote together, so they're still side by side”), the text keeping its
  45 characters.
  **Since 2026-12-03 the first screen is BVJ's version** (Q460; from BDR's
  E258 to E260 and a day of mockups, BVJ: “build it”), and what it replaces
  above is the record of how it was. All of it is centered. The claim and
  the question are Fraunces 500, the claim four fifths of the Headline
  (“The Bible is a library…” 53px at most) and both smaller on a phone (24
  and 19px), on a gray band the window's width from the header down, 48px of
  it above and below the words: the text at the strong tint, since a color
  there would mean something (Q395): green, what can be pressed; Sunshine,
  the reader's own (BVJ: “Make BVJ's version gray band at the top, no band
  and keep thin line for Letter”). Then 64px (48 on a phone) to the name,
  whose large part is three lines, “Liberation,” “& Inclusion,” and
  “Translation,” as wide as the column on a phone and two thirds of it from
  480px, and whose small parts are Fraunces 400 with the wonk (“Have the
  Fraunces Light change to Regular, and give them both wonk”). “A Bible
  that's *for* everyone” is a third larger than “Introducing the,” as far
  as one line holds and never smaller, Regular with the wonk, in the name's
  ink, 48px under it (BDR's E317; BVJ, 2026-12-10: “build the mock”;
  until then the size of “Introducing the,” 24px under it), and underlined
  in LIT Green by a line drawn as if by hand (“Underline … with green,”
  then “Try replacing
  the plain underline with one that looks hand drawn”). The buttons are the
  kit's larger size (“Make the CTA Buttons bigger”), 64px under it (48 on a
  phone), stacked at one width on a phone. **John 1:1 to 5 and its note are
  gone** (“Take the passage and footnote out of BVJ's version”), so no
  scripture is on Home; the letter follows the buttons, with a thin line in
  the text's ink, as wide as the letter, halfway between (“Add a thin dark
  line between the buttons and the Letter”). The pairs' words start where
  the cards' words do (“Have the left edges of each term … align with the
  left edge of the text in the cards below them”).
- **The letter, whole** ("Hi there. I'm Brandon."), as today. It ends
  "One Greek word at a time," which leads into the pairs. Its first line is
  the page's flourish ("The dares," viii), and **its last four are Fraunces
  300 at 26px, line height 1.3** (BDR's E247, that they be of a family with
  the two above them; BVJ, 2026-12-01: “Use your pick”), so "Type"'s
  “Fraunces for headings” bends for these four lines.
- **"One Greek word at a time": twelve pairs, in four sets of three**
  (Q487; BVJ, 2026-12-05: “12 total. Agathos and kakos should be
  included. I'll let you recommend the rest”): faith, salvation, and
  righteousness (BVJ's first three: “faith, liberation, righteousness”);
  good, bad, and sin; repentance, forgiveness, and grace; church,
  atonement, and spirit (in place of submit and hell: “replace submit and
  Hell”). Each is
  drawn as the glossary draws an entry's head ("The glossary and
  articles": the pair is the headline), worded as its entry
  (`faith-trust`, `salvation-liberation`, `righteousness-justness`), and
  opens it. B's first pair, Word → Conversation, has no entry, and John 1
  showed it on the first screen until Q460. **On Home "Traditionally" always stands
  over "In the LIT"** (BDR's E248; BVJ, 2026-12-01: “yes”); an entry keeps
  the two side by side where they fit. **A short hairline stands over each
  pair** (Q473; BVJ, 2026-12-04: “I'm trying to help visually break things
  up so that it's not all one long trail of text, but I am hoping to keep
  some connection between the Letter and the terms”): the cards' hairline
  color, starting where the pair's words start, half a card's width where
  the pairs stand across and a third where they stack, 24px over
  "Traditionally"; on a phone's cards the card's edge says it (Q488).
  “Read the glossary” has none.
  **They are one row that scrolls sideways, and moves differently by
  input** (Q487). On a phone, one pair at a time with the next peeking in
  (“so that it is clear it's swipeable”), **each on a card of its own**
  (Q488; BVJ, 2026-12-05: “Instead of the fade on mobile, let's put each
  on a discreet card”): the peeking ones smaller, a card grows into place
  and lifts in the middle (“The card in view should be shadowed, so that
  the shrinking and growing looks like lifting”) and shrinks back into a
  peek as the reader swipes on, and the first has a peek on its right
  alone and the last on its left. It never moves by itself, has no dots,
  and ends at the twelfth. On a tablet held upright, two at a time
  (Q489; BVJ: “Maybe tablets should show two at a time in portrait or
  three in landscape”), as a computer's three move. On a computer, or a
  tablet held sideways, where three fit across, three at a time, moving
  on by itself to the next set every ten seconds (“maybe 10 seconds
  instead of 12”), starting once it comes into view and starting over
  after the last; Pause, a dot, or the reader's own sideways move stops it
  (“as soon as a reader controls it manually, that should also pause the
  auto-movement”), and a pointer moved over it or the keyboard in it holds
  it. Under it, Pause (with its word) and a dot for each set (four, or six
  in twos), the current one drawn wide and filling as its time runs (“add a
  feature of the wide dot filling in gradually to show how much time before
  it moves”). With reduced motion it starts stopped.
- **Three cards, drawn as the site's other cards are**: the apps, Study on
  a computer (its way in from Home, offering "Take the tour" to a first-time
  visitor, "Nothing interrupts the reader"), and the podcast, in that order
  (BDR's E250; BVJ, 2026-12-01: “sure, make it so”), each title a question
  (E249: “What if I'd rather read on my phone?” “What if I'm *also* a Bible
  nerd?” with “also” in italics, and “What if I'm more of an auditory
  learner?”). **They have no colors of their own** (BVJ, 2026-12-01, Q395:
  “Forget all the colors. The site convention is that color means something
  and is not purely for decoration. The reason the cards on /apps can do it
  is because they represent liturgical seasons; they mean something. For the
  home page, have the cards match the cards elsewhere on the site (except
  /apps)”). They were /apps' cobalt, red, and forest here, and then Claude's
  try from BDR's note, teal, clay, and plum. A fourth, the "Ways to read"
  /read handed to the front page ("Finding a passage"), left at Checkpoint A
  (BVJ, Q162).
- **The questions as a list, their pictures gone**: four of today's six
  (the values, who is translating, who keeps it going, and the work
  shown), since the apps and the podcast have panels. The first one's link
  says “Read the Commitments” (BDR's E251, “More about Commitments” until
  then; BVJ, 2026-12-01: “your pick”). **Changed 2026-12-04 (E263, BVJ):**
  the questions are drawn as cards, as the panels are, each with a tinted
  kit button in place of its arrow link, and the second is now “Who
  created the LIT and why?” (STUDY-DESK-FIXES.md, E263, has the words).
  Built (c05d80c1): the cards' box, title size, and gap, two across from
  820px, each button the kit's size; “Read the glossary” keeps its arrow.
- **No green band, save a launch's**, under the first screen for its set
  time ("Color," "Nothing interrupts the reader").

### Left out

- **The conversation, and the Luke 3:4–6 after it** (BVJ: “we can ditch
  it”; and of the passage, 2026-11-29: “Luke 3 doesn't need to be on the
  front page”). Claude had proposed keeping it, set as two voices in type, with
  liberation left out of the pairs to keep its reveal; liberation is a
  pair instead. Its bubbles' accents, sky and ocean, were already gone
  ("Color").
- **C's book list**: "Choose a passage" opens the same picker, and /read is
  the picker at full size ("Finding a passage").
- **"This Sunday,"** until the site has the lectionary data the apps
  already have.
- **B's /apps headline, and A's green band holding the name.**

## The Study Desk (decided 2026-11-26)

Design Directions' proposal 21, "Study: one workspace in place of four
pages." Today the Notebook, Sheets, Collections, and the Study Desk are four
pages with four layouts, joined by links that each use a different name. The
proposal makes them one workspace: the site's header, a sidebar of the
reader's things, and scripture beside the work. Its drawing has two panes,
scripture always on the left and everything else in tabs on the right.

Claude recommended it with ten adjustments. BVJ liked much of it and asked
what was lost (“It feels like there are real costs though”). Fixed sides
lose real function: “I want to be able to see search, Greek, and LIT at
once. Or maybe Notes, Sheet, and Search.” BVJ asked for a sidebar that
folds, one, two, or three panes, Search as a real pane, panes that
switch, and widths that still drag. Then BVJ found the way to put it
together, tabs in every pane: “That way it's not really replacing
something, it's just switching tabs.” Claude drew that as a working mock
(Luke 3 with its Greek and footnotes, and a real search for "wilderness"),
and BVJ took it as drawn (“Record it”).

**"Study and its places" changes this section**: the page is "Study," the
Notebook, sheets, collections, and the Trash open as places of their own,
and what follows holds for the panes, which are now the Scripture place.

### The name and the frame

- **The workspace keeps the name "Study Desk,"** settling what "Controls"
  left open. "Desk" alone reads as furniture. Its ways in keep "Open in
  Study Desk." The header's word for the place is proposal 19's.
- **The site's ordinary header replaces the desk's own.** This reverses
  BVJ's 2026-10-21 decision that the desk has its own header at every
  width. It costs no height (today is a header plus the command row; this
  is a header plus the title row), and one header everywhere can mark where
  the reader is.
- **The title row**: "Fold sidebar" (icon and word), the page's heading
  "Study Desk," and at the right "Panes 1 2 3" and "Full screen" (the
  browser's own, E43). "Fold sidebar" is the sidebar's own since E257 ("The
  sidebar").
- **The command row and the title menu go** (E68's row, and "Study Desk ▾").
  Each command has a home: Add pane and Layout… become the pane count;
  New sheet… and New collection… go to "New…" in the sidebar; Print… goes
  on what it prints (a sheet's Share…, the Notes tab's More menu); Display
  options is the header's Aa, as on every page; My Notebook is the
  sidebar's Notebook; Help, the tour, and feedback go to the sidebar's
  foot.

### Panes of tabs

- **One, two, or three panes**, chosen with "Panes 1 2 3" on the title
  row: always in view and in words, E68's reason for worded buttons, each
  number after its icon (BVJ, 2026-12-03; "Icons"). A pane is at least 280px
  wide. A count the window can't hold is dimmed,
  its reason ("Needs a wider window") reachable without a pointer ("The
  kit").
- **Every pane is one row of tabs**, and a tab is one thing: the LIT at a
  place (labeled with the place, "Luke 3"), Greek, Footnotes, This verse,
  Notes, a sheet or a collection (by its name), or Search. **Any kind can be
  in any pane, any number of times**: two LIT tabs compare passages, two
  sheets let a reader copy from one to the other, and two searches keep two
  questions open.
- **The row is the pane's only bar.** It holds the tabs and, at its right
  end, the open tab's one or two key actions (the LIT's ‹ ›; a sheet's
  Share… and a filled Present; in a list, the commands for what is chosen,
  "The Notebook"), then More (⋯).
- **Tabs are plain words.** The open tab in each pane is underlined in
  ink. In the pane the reader is working in, the underline is green,
  proposal 2's "you are here," and it also shows where something new will
  open. The one mark a name carries is “Lead”'s circle, while a LIT tab leads
  from behind another (below; Q198).
- **× shows on hover or focus only.** Everything else a tab can do is in
  More: first what the tab itself offers (a LIT tab's View switches,
  “Open on its page,” Print…; BVJ, 2026-12-08, E280: they were “too
  buried” under the pane's lines), then "Open in this pane ▸," "Move this tab to" Left pane, Middle
  pane, or Right pane (BVJ, 2026-12-07, E278: “Left” alone read as a
  tab), and "Place in row," with a step left and a step right (the ways to move
  it without dragging; Q457), "Pin to this passage" on a tab that
  follows, and Close. More is one of the icons that may stand alone
  ("Controls").
- **A + right after the last tab opens a New tab** (BVJ, 2026-12-07: “add a
  + next to the last tab in a pane that opens a new tab”), after “2 more”
  where tabs fold. **A New tab's body is the pane's list** of what it can
  show (below), and a choice there takes the New tab's place (BVJ, the same
  day: “instead of an empty pane, adding a pane or tab should open a "New
  tab" that has the options for what content to give it”). **No pane is
  empty**: one left with no tabs, a new pane included, holds a New tab, and
  a New tab alone in its pane has no × or Close. Whatever opens or moves
  into a pane whose open tab is a New tab takes its place; a pane with one
  already brings it forward rather than adding a second.
- **Tabs that don't fit fold into "2 more ▾,"** and the open tab always
  shows.
- **What a pane can show is one grouped list**: Scripture (The LIT,
  Greek, Footnotes, This verse), Yours (Notes, Sheets, Collections), and
  Search on its own line. More's "Open in this pane ▸" holds it, and a New
  tab shows it whole under “Choose what this tab shows.” (BVJ, 2026-12-07,
  which replaced an empty pane's list with no row over it, Q456).

### Opening, moving, and following

- **Nothing is ever replaced, so nothing needs an undo.** Opening something
  brings its tab forward if it is open in any pane; otherwise it adds a
  tab to the pane marked green. To choose the pane, drag the item from
  the sidebar onto it.
- **Tabs move between panes** by dragging, or with "Move this tab to."
  That is how panes switch places.
- **A tab drags along its row** to another place in it (BVJ, 2026-12-03:
  “Dragging to reorder the tabs could be nice”), or between another pane's
  tabs; on the rest of a pane it goes to the end, as before (“I didn't
  realize they were draggable. Leave that as it is”). While it is held, a
  line stands where it would land, and the tab itself lifts out of its row and
  goes with the pointer (BVJ, the same day, shown that and a folder in the
  pointer's fist: “The tab itself”; Q459). Along its own row **only the order
  changes**: the open tab, the working pane, the LIT tab that leads, and
  what follows it are as they were. More's "Place in row" moves it a place
  at a time without dragging. Tabs folded into “2 more” come after the ones
  that show. (Q457)
- **Over the rest of another pane, nothing covers it** (BVJ, 2026-12-03:
  “I'm not sure about the pane outline for a pane that's already there. It
  can allow the tab to be dropped, but maybe not mark the whole pane?”;
  shown four ways, BVJ chose “B: line at row end”). The line stands at the
  end of that pane's row, where the tab will land, and “Move to right pane”
  is by the tab in hand. The new pane at the edge is the only box drawn.
  (Q466)
- **At the panes' right edge a new pane peeks in** (BVJ, 2026-12-03: “if I
  drag it to the far right side of the screen while there are 1 or 2 panes,
  it would have another pane peek onto the screen to receive it, and if I
  release it there, it adds that pane”; “Yes, build it”). Let go there, the
  tab is in a pane of its own at the right and the count is one more, as
  More's “New pane at the right” puts it. Not at three panes, nor where the
  window has no room for another. (Q461)
- **Changing the count keeps everything.** Going down a pane moves its
  tabs into the last pane still open, leaving a New tab out where there are
  others; a new pane opens with a New tab, showing the list.
- **Following stays**: Notes (on "This chapter"), This verse, Footnotes, and
  Greek follow the LIT, unless pinned. **With two LIT tabs or more, one
  leads**, and the others follow that one whichever LIT tab the reader uses
  (BVJ, 2026-12-02, Q198: “It needs a way for the user to designate a primary
  one,” then “What if the primary button says ‘Lead’ instead and uses the
  footprints? Let's try that”). **The one that was there first leads to begin
  with; “Lead” on another switches to it; “Lead” on the one that leads turns
  following off** (BVJ, later that day: “one is on by default when a second LIT
  pane is added (the one that was already there), and if a user presses it on
  the other, it switches, but if the user presses it on the one that's already
  on, it turns following off completely until they turn one on again”). So
  they no longer follow the LIT tab last used. **A note, a search result, or an
  address moves the tab that leads** (BVJ, 2026-12-02: “tab that leads”), even
  where the reader last read in another. **“Lead” is a circle and its word
  inside the end of the LIT tab's passage field: green with a check on the tab
  that leads, gray and empty on another. A tab's name carries the circle only
  while that tab leads from behind another in its pane** (BVJ, 2026-12-02: “C,
  circle-check,” of three looks and two icons left to choose from, tried in the
  real page). It took the place of the button and its footprints (“It just
  feels busy or crowded visually”; Q198).
- **A following tab's lock is back, inside the end of its passage field**
  (BVJ, 2026-12-07, E269: “add the lock/unlock button that was on the panes
  in Study Desk on main,” “The location you proposed for the lock button
  sounds good,” and “Use Lucide ‘lock’ and ‘lock-open’”): This verse,
  Footnotes, and Greek have it where “Lead” sits on a LIT tab, the same
  state as More's “Follow reading,” open and green while the tab follows,
  closed and gray while it stays, beside its word “Follow.” **Opened, a tab
  follows from the next time the passage moves, not at once** (BVJ: “only
  when the user scrolls after unlocking it. not immediately”). The Notebook
  tab has no passage field, so More's switch is its way.
- **Widths still drag** (BVJ: “keep the adjustable column widths”). Each
  line between panes has its menu of steps and its own reset, as on the
  reading page (E189), and each pane count remembers its own widths, so
  going from three panes to two and back returns the three-pane sizes.
- **A new reader starts with two panes**: the LIT, and beside it Notes,
  Footnotes, This verse, and Greek, the reading page's own panel ("Beside
  scripture"), so the desk reads as the page they know with more room.
  After that, the page reopens as the reader left it.
- **The LIT tab is the reading page's text**: chapters read on ("A whole
  book"), footnotes float in the margin ("The reading page"), and Display
  reaches it. **It reads on through the whole New Testament**, Matthew to
  Revelation, where the Read page stays in its book (BVJ's decision of
  2026-10-18, `STUDY-DESK.md`, "Phase 3a's answers," 5). Phase 9 had built
  it for one book at a time, on a recommendation (Q214) that didn't say it
  reversed that decision; BVJ asked “What happened to LIT pane being
  continuous scroll of the whole NT?” and answered “yes” to having it back
  (2026-12-01).
- **Search is a tab.** On the Study Desk the header's magnifier, or "/",
  brings the Search tab forward or opens one in the pane marked green. The
  sidebar has no field of its own, so the page keeps one way in (audit U6).
  The tab shows /search's tabs and rows ("Search").
- **A Sheets or Collections tab opens the last one the reader had there**,
  or the list when there is none yet. **Its name is a menu**: another sheet,
  a new one, or all of them.

### The sidebar

- **Top to bottom**: Notebook (its count, and a dot while there is news),
  Sheets (its count, the three most recent, and All sheets), Collections
  (the same), and Trash. At the foot: "New…," Help with "Start here" (the
  tour) and Feedback, the stage badge ("Nothing interrupts the reader,"
  item 5), and the line "Kept in this browser only. Back up…."
- **It folds to a strip of icons, each with its word** ("Controls"), and
  the page remembers whether it is folded. Three panes want a wide window
  or a folded sidebar: in the mock, at 1,163px, each pane was about 300px
  wide with the sidebar open and 360 with it folded.
- **What folds it is an icon of its own, at its top** (E257, from BDR's note
  that “Fold sidebar” crowds the line and its icon reads as a book; BVJ,
  2026-12-02, from pictures of the choices: “C2, but black when sidebar is
  open, green when it's folded. Yes, include the text on hover and
  screenreader.” Then, of Lucide's panel-left-close and panel-left-open: “Yes,
  use arrows”). Open, it is black, at the sidebar's right edge, above the
  places; folded, it is green, and the strip's first icon. Its words, “Fold
  sidebar” and “Open sidebar,” show on hover and are its name. It is the sixth
  icon that may stand alone ("Icons"). It changes the title row's “Fold
  sidebar” (icon and word), and Q257's words, which stayed the same. Built
  (5a348761).
- **A wheel over it scrolls the page** (BVJ, 2026-12-01: “trying to scroll
  the page while the mouse is over the sidebar on Study does nothing. Users
  should be able to scroll the page there”). In a window too short for its
  places, their list scrolls first, and the page after it. The panes keep
  their scrolling to themselves, as before.

### The Notebook page's tools

Each of /notebook's tools goes where its subject lives, not to the account
page: most readers won't have an account at first, and backing up matters
most for them, since their notebook lives only in their browser. With these
homes, one kind, "Notes," with "This chapter / Everything" at its top,
serves both the passage and the whole list (BVJ said yes, as long as the
tools have a home).

| Today on /notebook | In the Study Desk |
|--------------------|-------------------|
| The list and its filters (words, kind, color, label) | Notes on "Everything"; the sidebar's Notebook opens it there |
| Labels: make, rename, delete | "Manage labels…" beside the filters; the last line of Label ▾ since 2026-12-28 ("The Notebook," "The rows, looked at again"); a page of their own in the sidebar since 2026-12-29 ("Study and its places," "Labels in the sidebar") |
| Delete all notes, all sheets, all collections, and Empty the trash now | Choosing rows, then Delete…, for what is chosen; the four bulk deletes, which reach labels and templates too, were All settings' last section ("The Notebook," which corrects this row) until Q491 made each its place's: Choose all, then Delete…, and the Trash's "Empty trash…" |
| Back up, its "Other formats" (Markdown, and Web Annotation for other tools), and Merge a backup | The sidebar foot's "Back up…," one window holding all three (the other formats were in no line here until the docs audit of 2026-11-29 named them; they keep their home with the backup, as BVJ's “as long as the tools have a home” asks) |
| Trash (30 days) | Trash in the sidebar, opening as a tab (not drawn yet) |
| What's new for you | The top of Notes' Everything, with the dot on Notebook (news where its subject lives, "Nothing interrupts the reader"); renamed "Changed since you marked it" ("The Notebook") |
| The Notebook panel's start setting | All settings ("The Notebook"; missing from this table at first), until it retired with the Read page's three panes (2026-11-29) |
| Print… | The Notes tab's More menu |

### What goes from today's desk

BVJ accepted less to customize (“Maybe not as customizable as what we
already built”):

- **8 of the 11 arrangements**: the seven with rows, and four panes. The
  fourth pane goes with them, which reverses BVJ's 2026-10-18 set of
  arrangements and the four-pane limit (`MAX_PANES`).
- **The Layout window, and Add pane with its four directions.** The pane
  count replaces both.
- **Dragging a pane onto another's edge to split it.** Dropping a tab on a
  pane moves it there. (One edge came back: a tab let go at the panes' right
  edge adds a pane there, Q461.)
- **"My default."** The page reopens as the reader left it.

No saved data needs moving, since the preview has one user (BVJ). A saved
layout with rows reopens as panes.

### Kept

- **Every address and link**: /notebook, /sheets, /collections, /desk, a
  sheet's `?id=`, present mode, and shared sheets' links, each opening the
  workspace on what it names.
- **Tablets and phones are proposal 26's.** The website's study tools are
  for computers.
- **When it is built is decided with the beta's launch date**, so beta
  readers learn the desk only once.

## The Notebook (decided 2026-11-26)

Design Directions' proposal 22, "The Notebook: a list beside its passage."
Today's /notebook is one long page of eight sections reached by eight jump
links, and the reader's notes are the third of them. The proposal makes the
Notebook only the reader's notes, in Bible order, each opening its passage
beside it. It was drawn before proposal 21 was reworked, so its frame (a
sidebar of its own, a search field there, and a passage pane inside the
list) differed from the Study Desk BVJ had just decided. Claude recommended
its ideas fitted into that desk, with nine adjustments, and BVJ took them
all (“Yes, 1–9”).

**"Study and its places" changes this section**: the Notebook is a place
of its own on the Study page, its passage in the pane beside it, rather
than the Notes tab on "Everything."

### The list

- **The Notebook is the Notes tab on "Everything"** ("The Study Desk").
  Kinds, colors, and labels stay a filter row in the tab (Kind ▾, Color ▾,
  Label ▾), each choice with its count ("Notes 41"). They are not sidebar
  rows, as drawn: the desk allows two Notes tabs, and a sidebar row couldn't
  say which one it filters. There is no "Search your notebook" field: the
  tab filters by words, and the header's magnifier opens Search.
- **"128 kept, in Bible order"** heads it, and Bible order stays the only
  order, as today.
- **A row carries only the reader's words**, with a small line under them:
  the kind and the date. (A bookmark's label chips were on that line until
  E255, below.) **Changed 2026-12-28**: "The rows, looked at again," below.

**Q414 adds an order and gives a chapter's Notes the menus** (BDR's E238;
BVJ, 2026-12-01: “Add notes to go ahead with E234, E235, E236, E238,
E240”): "Newest first" is the list's other order ("128 kept, newest
first," one run of rows with no chapter names over them), and the Notes
tab, which lists a chapter ("Study and its places"), has Kind ▾, Color ▾,
Label ▾ (the labels on its bookmarks), and the order over the chapter's
marks and pinned footnotes, kept for the visit, with no words field.
**Since 2026-12-12 the order takes a collection's words and the apps'**
(BVJ: “We should have the wording match on the site”; `STUDY-DESK-FIXES.md`,
E323): “Sort by: Book ▾” or “Sort by: Newest ▾,” the menu Newest, then
Book, as the iOS app's is (BVJ: “Match iOS”), and “128 kept, sorted by
Book.”

**What a record has, and what the reader can do** (BDR's E254 and E255).
BVJ, 2026-12-01, shown a mockup of one chip for each collection in place of
“In Advent small group” and “In 2 collections”: “LOL, yes”; shown three
versions of the whole row: “yes, but is it possible to have two labels on the
same bookmark? If so, that's great” (it always was); and of what a press
does, since a link would “unexpectedly navigate away from the Read page”:
“yes, small menu.”

- **Chips are what a record has**, all in one line that wraps, under its
  words: its labels first (a tag and the label's name), then the collections
  it is in (the collections' glyph and the name). A chip is the kit's eleventh
  control: an outline with the 6-pixel corner and no fill, its name in the
  second ink, drawn 24px tall with the target's whole reach.
- **Words are what the reader can do**, on one line under the chips, all in
  Edit's look: “Edit,” “Label…” for a bookmark, “Add to collection…” (always
  those words), and at the line's far end “Delete” or “Remove” in its red.
  The row's words take the full width, and a pinned footnote keeps its
  thumbtack and caret.
- **A chip opens a small menu and goes nowhere by itself.** A collection's:
  “Open Advent small group,” the one choice that leaves the page, and “Take
  out of this collection.” A label's: “Show only Advent,” which narrows the
  list where it has a label filter, and “Remove this label.” In This verse
  and a collection's rows, which have none, “Show only Advent” opens the
  Notebook tab at the bookmark's chapter, narrowed to that label by the tab's
  own Label ▾ (BVJ, 2026-12-02: “I suppose it should open Notebook tab to
  fulfill the request”). Taking out and removing are one undoable change each.
- **The same look** in the Notebook tab, This verse, the Notebook's place,
  and a collection's rows; plain chips on paper and in the Trash. What the
  build settled for itself is in the queue (Q426 to Q428, approved 2026-12-02).

**The rows, looked at again** (E332). BVJ, 2026-12-28, with a picture of the
app's Notebook and a recording of the website's, one synced notebook in both:
“Recommendations for improving the look of the site?” Claude answered with
two bugs, seven changes, and a picture of the list before and after; BVJ:
“Build it all.” The seven, which overtake "A row carries only the reader's
words" and, for the Notebook's own list, the chips' line under the words:

- **A saved passage shows its words**, two lines of them in the second ink,
  cut with "…". The rule against it was from before saved passages, whose
  rows were a reference and nothing else.
- **A row starts with its mark and its reference**, its kind and day at the
  right end of that line.
- **A note shows what it is about**: the words it was made on, quoted under
  it in the second ink. The reader's own words come first.
- **Labels and collections stand beside the reference**, on that first line.
- **A chapter's name is a heading**: Fraunces at the Subhead size over a
  hairline, on the line the rows' words start on, with the "you are here"
  dot in the column of the marks.
- **"Manage labels…" is the last line of Label ▾**, so the filters keep to
  one line. (Since 2026-12-29 it is "Manage labels" and goes to the page of
  labels: "Study and its places," "Labels in the sidebar.")
- **A saved footnote is in its chapter**, at its verse, as in the app, not
  in a "Saved footnotes" section at the end.

Not taken from the app, as Claude advised: its gray cards (nothing in Study
is a box), its red references (color is for what can be pressed), and its
colored dots (a highlight's tint is its color). What the build settled for
itself is in the queue (Q495).

### Select, then act

- Today every row carries Edit, Labels…, Collections…, and Delete. **Now
  clicking a row chooses it; Ctrl- or Shift-click adds more, and Space does
  the same from the keyboard.** While anything is chosen, five commands sit
  at the end of the pane's row: **Edit, Label…, Add to collection…, Add to
  sheet… (BVJ, 2026-12-28, E336), and Delete…**. Edit acts on one row, and Label… only on bookmarks (below); a
  command that can't act is dimmed with its reason ("The kit").
- **In the Notebook a second click lets go of a chosen row, and while any is
  chosen every row has a tick box** (BVJ, 2026-12-28, E335: “Once one is
  selected, they should all get tick boxes. Once none are selected, the tick
  boxes should go away again.”).
- **The pointer stays an arrow over a row** (BVJ, 2026-12-07, E274: “Keep
  the arrow”), since a press chooses it rather than going somewhere; a
  link or button inside the row keeps its hand.
- **The Delete key, or Backspace, is Delete…** (BVJ, 2026-12-07, E275: “Yes,
  add it”): it asks of what is chosen, or of the row with focus when nothing
  is. **Delete… asks just above the first row chosen** (E275: “it could just
  appear directly above the item being deleted. I lean toward the latter”),
  so a list scrolled down never asks off the screen.
- **The sheets' and collections' lists work the same way.** This replaces
  the "Select" button drawn for "The Study Desk."

### The passage beside it

- **Choosing a note takes the LIT tab the reader last read in to its verse**:
  one click from “what did I write?” to “what does it say?” (the proposal's
  words). With two LIT tabs or more it takes the one that leads (BVJ,
  2026-12-02, Q198: “tab that leads”). It is not a pane inside the list. The
  record added “with the note in the margin,” which BVJ dropped (2026-12-01,
  Q217: “keep as is”): a LIT tab draws nothing beside its text, and the note
  is in the list the reader chose it from.
- **If that LIT tab shares the list's pane, the passage opens in the
  pane beside instead.** With one pane, the LIT tab comes forward and
  the list is one tab away. The drawing's toggle button isn't needed.
- **A row in Scripture's Notes tab does the same as a Search row**
  (queue Q223, approved at Checkpoint B, 2026-12-01): its passage shows
  beside the list, and with one pane a second opens where two fit, as the
  Notebook place's does ("Study and its places"). This verse and a
  footnote's references still move the LIT tab where it is.

### Changed since you marked it

- **What's new for you is renamed "Changed since you marked it,"** the
  drawing's name. It is the filter the notice at the top of Everything
  opens ("The Study Desk"), and the dot stays on Notebook in the sidebar.
- **A changed row says "Text changed Nov 1," as a link to that release
  note**, so its green is a link's ("Green is ink"). The proposal's reason:
  a translation still being revised should tell readers when their verse
  moved, and that is one of the site's best ideas.

### Names

- **"Notebook" is the place; "Notes," "Highlights," and "Bookmarks" are
  what it holds**, and "kept" counts them together ("128 kept"). "My Notes"
  already went ("Controls").
- **"Marks" stops naming the things kept**: "Delete all notes and marks"
  becomes "Delete all notes, highlights, and bookmarks."
- **Two names stay.** The tab is still "Notes" (BVJ's choice in "Beside
  scripture" and "The Study Desk"), holding all three kinds as it does on
  the reading page. The Display tray's "Your marks" ("Display") stays too,
  since it names what is drawn on the text, not the things kept.
  **Amended** (BVJ, 2026-12-01; Q418): “I think the Notes tab and Notes
  pane should be Notebook instead of notes. It holds the notebook
  contents, not just notes.” The tab is “Notebook,” in the panel under its
  “Notebook ▾” title and in Study, and a collection's last Add line is
  “From Notebook.” This verse's section of what is kept is “Notebook” too,
  and empty it says “Nothing kept on this verse.” (BVJ, the same day: “Yes,
  This verse's items should change.”), and the tab's own empty line begins
  “Nothing kept in John 3 yet.” (“Yes, change it”).

### Labels stay on bookmarks

The drawing puts "Advent" and "Sermon ideas" on notes. That would reverse
**E149** (BVJ, 2026-11-17: “Labels are for bookmarks”), so it isn't taken:
Label… acts on bookmarks, the Label filter's counts count bookmarks, and
renaming and deleting stay in "Manage labels…" ("The Study Desk"; in
Label ▾ since E332, and on a page of their own since E338). The
format and the apps' sync are untouched, as the proposal says.

### All settings holds the rest

The drawing's Settings is proposal 13's All settings ("Display"), not a new
sidebar row. Two things on /notebook had no home in "The Study Desk"'s
table; Claude had missed both:

- **The Notebook panel's start setting** ("When a page opens, the Notebook
  panel is" Open, Minimized, or As I left it).
- **The bulk deletes that choosing rows can't reach**: labels, the reader's
  own templates, and "Empty the trash now."

They go to All settings, which "Display" already gave backup and (until
Q464) the finer choices about marks. **Delete in bulk is its last section, in red words**,
with today's four choices and what each takes: all notes, highlights, and
bookmarks (with pinned footnotes and labels); all sheets (with the reader's
templates); all collections; and Empty the trash now. Choosing rows still
deletes whatever is chosen. All settings is reached from the Aa tray, as on
every page.

**Revised by Q491** (BVJ, 2026-12-10; "All settings, retired"): All settings holds
settings alone, so Delete in bulk and backup left it, since each is done in
its place. In the Notebook, All sheets (the reader's templates with them),
and All collections, Choose all (Ctrl+A, or More's "Choose all" in the
Notebook), then Delete…: one undoable step, whose records wait in the trash.
The Trash's "Empty trash…" empties it at once. Labels go one at a time in
"Manage labels…" (all at once too, from their page, since E338). Backup is the sidebar foot's "Back up…." The help page's
"Deleting everything" gives the steps for a shared computer, then clearing
the site's data.

**Retired by Q492** (BVJ, 2026-12-10): with backup and the bulk deletes
gone, the page held only settings each made elsewhere too, so it went
("All settings, retired").

### Links into it

**Every /notebook link keeps working, its anchors too**: `#backup` opens the
Back up window, `#whats-new` opens "Changed since you marked it," `#q=`
(search's link into the notebook) opens Everything filtered by its words,
`#labels` opens the page of labels (Manage labels… until E338), and any other anchor opens Everything. The
help page, the first-use line, the Notes tab, and search link to them
today.

### Kept

- **Printing the list**, from the Notes tab's More menu ("The Study Desk").
- **Continue reading**, already the picker's first row and Home's
  ("Nothing interrupts the reader," "Finding a passage").
- **The Trash's 30 days**, in the sidebar.
- **The foot line says "browser,"** not the drawing's "computer," since a
  notebook is kept in one browser.

## Sheets (decided 2026-11-26)

Design Directions' proposal 23, "Sheets: the page you are making is the
page you see." A sheet is a handout, printed in a leader's copy and a
participant's copy, and the proposal calls it the most original tool in the
Study Desk. Today its editor carries a word processor's toolbar under each
part and a page toolbar of ten commands. The proposal shows the page at its
real proportions, in the site's own faces, with three commands in view.
Claude recommended it with ten adjustments. BVJ took nine, the second with a
serif kept (below), and answered the sixth, where a sheet sits in the Study
Desk, with an idea of their own, which is open ("Where a sheet sits," below).

### The page

- **The editor is the page.** A sheet is edited on the page as it prints, at
  the paper's proportions (Letter or A4), with its parts set as they print
  rather than as cards.
- **The page sits on a tinted desk, the one exception to "Surfaces."** The
  proposal's reason: here the page stands for a real sheet of paper with
  real edges. The page stays white paper in either theme, as today.
- **Where the pane holds the paper's width, the page shows as pages**,
  broken where print will break it (today's print layout, BVJ 2026-11-10).
  In a narrower pane the page fits the pane with its words at their true
  size and no page breaks drawn, rather than shrinking the type.
- **Edit and Preview (E209) retire**: the page being edited is the preview.
  The drawing's two view icons aren't taken, since an icon stands alone only
  for search, close, back, forward, and more ("Controls"), and the copy tabs
  already choose what is shown.
- **A chosen part has a green bar at its left** and shows its own controls
  in a small line at its top, as the drawn "Leader only · 10 minutes" does:
  Leader only, minutes, Move, Remove, and a passage's blanks and footnotes.
  None of it prints.
- **A leader-only part has a dashed rule and a plain label**, and is gone
  from the participant's copy.

### Formatting

- **A small bar holds Bold, Italic, Link, Paragraph ▾, and List ▾**:
  Paragraph, Heading, Subheading, and Quotation; bulleted and numbered lists,
  with indent and outdent. **"More formatting ▾" holds the rest**:
  Underline, Strikethrough, Superscript, Subscript, Alignment, Style (font,
  size, text color, and background), Horizontal line, and Clear formatting.
  BVJ's set (2026-10-18) stays whole; only the first look is quieter. The
  proposal would have made font, size, color, and alignment the site's to
  set, with "More formatting" as its fallback if BVJ kept them.
- **The bar shows whenever a part has the cursor**, not only over a
  selection, since Paragraph and List act where the cursor is. Tab from the
  text reaches it, and it never covers the words being chosen. It replaces
  today's toolbar under the part (SH5-6).
- **Style's fonts are Source Sans 3 (the default), Literata, Fraunces, and
  Atkinson Next.** BVJ kept a serif for a sheet's words: “keep either
  Crimson Text or Literata as a serif option for readers. (Fraunces isn't
  good for body text).” Claude picked Literata of the two: it was made for
  reading at length on screens, its small letters stand nearer Source Sans
  3's, it has the Greek with its accents (Crimson Text has none, so a Greek
  word falls back to another face), and one variable file serves every
  size. A leader chooses it for their own handout; the site's own reading
  face stays sans ("Type"). Superseded on 2026-11-30: Style's fonts are the
  sheet's own two (below).
- **"Sans" (Inter) and "Handwriting" (Playpen Sans) leave the format's
  set**, since those faces leave the site and nothing outside it reads them
  (BVJ: “The apps haven't built anything with sheets yet, so no need to keep
  anything for the apps' sake”). A stored one, which only the preview's
  sheets can hold, shows in the default face. "Serif" is drawn in Literata
  (until it left too, below). This changes the set in
  `STUDY-DESK-FORMAT.md` ("can grow later … but never shrink") when it is
  built.
- **Style's fonts are the sheet's own two, “Body text” and “Heading”**
  (BVJ, 2026-11-30, that evening; `STUDY-DESK-FIXES.md`, E223; the plan's
  queue Q391, option C). E223 asked for a leader's choice of faces for a
  sheet's headings and for the words the Sheets draw themselves. BVJ
  weighed cutting it with the Font group: “It doesn't make sense to have
  the fonts mismatched. Font styling should stay, but with only one font
  option,” then “Or, I suppose it could be two options, for headings and
  body text typed into the fields,” and chose “Option C, naming them as
  Heading and Paragraph, Body, or Body Text (recommendation?)”. So the Font
  group is the default (no attribute, Source Sans 3, “Body text”) and
  `display` (Fraunces, “Heading”), each drawn in its face, and every face
  on a sheet is one the Sheets already set their own words and headings
  in, which leaves E223 nothing to choose. “Body text” is Claude's pick of
  the three: “Paragraph” is already the Paragraph style menu's name and
  its first line, and “Body” alone reads as printers' jargon. `serif` and
  `atkinson` leave the format's set as "Sans" and "Handwriting" did, a
  second shrink before any app read a sheet (`STUDY-DESK-FORMAT.md`,
  “Formatted text”), with one note for BDR to confirm (BDR confirmed it,
  2026-12-01), and Literata leaves the site. A serif could return as a
  choice for the whole sheet, since the set may grow.
- **The sheet editor offers no font** (BVJ, 2026-12-03: “The font options
  in the sheet editor can be removed. It's redundant with the
  heading/quotation/etc. setting”; Q467), which takes back the Font group
  above: the Paragraph menu's Heading and Subheading set the headings'
  face. The format keeps `display`, since its set only grows, so a sheet
  that holds one still draws it and prints it, and Clear formatting takes
  it off.

### Names

- **"Leader's copy" and "Participant's copy," everywhere on screen**: the
  copy tabs over the page, the page's title, Copy's status, a saved file's
  properties, and the Share dialog's choice. This undoes half of E95, where
  the screen says "Leader version" and the paper "Leader copy." The paper
  keeps the other half: the leader's says "Leader's copy," and the
  participant's says nothing.
- **"Key terms box" becomes "Key terms"** in the Add row.

### Commands

- **Three stay in view: Print…, Share…, and a filled Present**, at the
  right end of the sheet's row ("Study and its places").
- **More (⋯) holds the rest**: Copy, Save as ▸ (the documents and the
  slides), Show QR codes, Import, Save as template, and the paper (Letter or
  A4), as drawn, and also the sheet's text size (E101) and Add answer key
  (on the participant's copy only, and never remembered, E102), which the
  drawing left out.
- **The Add row at the page's end**: Passage…, Text, Question, From my
  notes…, Space to write, Page break, and Key terms. The drawing drops Page
  break; it stays. Adding between parts stays too.

### Starting one

**New sheet… lists the seven templates, each with one line on who it is
for**, as today's chooser does. The template's longer description stays a
notice in the editor (E84).

### Present

- **The room's screen stays dark in either theme**, with today's strip:
  ‹ ›, Reveal, Footnotes, Blank, the screen count, Presenter view, and
  Close. The presenter view and its minutes are kept.
- **Its words are Source Sans 3 and its titles Fraunces**, as on paper. The
  drawing set the verses in Literata.
- **A blank stays covered until it is revealed.** The drawing shows the
  words not yet revealed in gray, which would let the room read a blank's
  answer before Reveal.

### Kept

- The License card and the commercial check (E94), the "what prints"
  notice, sharing and its dialog (with "Include the answer key"), "Import
  into my notebook" as a shared sheet's one filled button, the warning when
  another tab has the sheet open, and undo.
- **The Sheets tour (E63) is rewritten** for the new page.

### Shared sheets (decided 2026-11-27)

**A shared sheet takes every Featherboa decision the rest of the site
does** (BVJ: “Make sure the shared sheets interface get the same
Featherboa updates as the rest of the site”). That holds for both of the
ways a shared link opens: on a computer, a place on the Study page ("Study
and its places"), read only until "Import into my Notebook"; on a phone or
tablet, the viewer that reads, presents with taps, prints, and shares,
with nothing saved ("Small screens"). Each shows the sheet as this section
draws it (on a phone, fitted to the screen's width with its words at true
size, as in a narrow pane), with "Leader's copy" or "Participant's copy,"
the stored fonts as Style's new set shows them, and present mode's dark
screen in Source Sans 3 and Fraunces. Its own buttons, its messages (a link
that can't be read, a browser too old for the viewer), and its page around
the sheet follow "Type," "Color," "Controls," "The kit," and "Night." Two
things make the phone's viewer easy to miss when it is built:

- **It loads only `desk-sheet-view.css`, never `desk.css`**
  (`src/scripts/desk/sheets/CLAUDE.md`, rule 21), so every Featherboa rule
  it needs goes there too, with the faces it uses (Literata among them,
  until it left with a sheet's serif), and its test holds them.
- **It must work at its floor, Safari 16.4** (the same rule), so a newer
  CSS feature in Featherboa's look needs a fallback there.

**A reader's own sheet, opened by an app, has a line of its own** (BVJ,
2026-12-02: “yes” to Claude's recommendation;
`STUDY-DESK-FOR-THE-APPS.md`, 2026-12-01). The apps mark its address,
`/sheets/?own#share1.<data>`, and the viewer then says only “To change this
sheet, open Study on a computer.” The mark is in the address and not in the
share, and it never travels: Share… and Copy link write the plain link.

**A phone presents to a room by mirroring its screen** (BVJ asked: “Would
the shared sheet view on a phone allow projecting the presentation?”;
Claude's answer, which BVJ heard with no reply, for information): AirPlay
or an HDMI adapter on an iPhone, Cast or USB-C video out on Android.
Present refits when the phone is turned sideways, and the phone stays
awake (PR #735). There is no presenter view on a phone ("Present" gives it
to a computer only), so a leader sees only what the room sees. It is
untested on a real device; the build's end list carries the check.

### Where a sheet sits

Claude's sixth adjustment fitted the drawing's frame into "The Study Desk":
the sheet a tab in any pane, Print…, Share…, and Present at its row's
right end (where that section allows one or two actions and puts Print in
Share…), and the template's name and "saved" beside the copy tabs. BVJ
answered “Maybe”: a full page at real proportions won't fit in three
panes. BVJ's idea: “clicking sheets in the sidebar should give the page
its own layout, with one tab that's flexible, and the size of one column in
the three column layout, and one tab that's the sheet editor, and the size
of two columns in the three column layout.” **It grew into places: a sheet
opens as a place of its own on the Study page** ("Study and its places").

## Study and its places (decided 2026-11-26)

This settles where a sheet sits ("Sheets"), and with it how the Notebook,
collections, and the Trash open. BVJ's idea was a layout of a sheet's own,
since a page at the paper's proportions won't fit beside two more panes.
Then, from the proposal's drawing, where the sheet is the only pane, BVJ
asked whether a sheet should always be shown that way, whether the Notebook
should too (“I know we decided to have that button just bring up the Notes
column, but we can revisit it”), and where collections fit (“Let's
explore”). Claude drew the "places" model as a working mock. BVJ liked it
“as drawn for the most part,” renamed the page, gave a sheet its
collections, and said “Take everything else.”

A *place* here is one of the things the sidebar opens. The word is the
record's, not a label a reader sees, and proposal 19's "Four places" are
the header's.

### The names

- **The page is "Study."** BVJ: “I don't think the page needs to be called
  Study Desk or even Desk anymore. It can just be the study page.” The
  header's "Study" (proposal 19's word) leads to it. **This reverses "The
  workspace keeps the name 'Study Desk'"** ("Controls," "The Study
  Desk"). Only what a reader sees
  changes: the help page (about fifty mentions), the tours, the account
  pages, Privacy (four), and the Terms of Use (one). Code and records keep
  the old name (`desk-*`, `data-desk`, `STUDY-DESK.md`).
- **The title row has no heading** (BVJ: “I don't think it needs the word
  ‘study’ at the top as a title. It's already visually tied to the word
  ‘study’ by the underlined ‘Study’ in the header nav.”). The row holds
  "Fold sidebar" at its left and the pane count and "Full screen" at its
  right. A place's name is its pane's title ("Advent 2 handout ▾"), and
  the sidebar marks the place. The page keeps "Study" as a heading for
  screen readers, out of sight, since every page has one. **"Four places:
  the header" reverses this** (BVJ, 2026-11-27): the title row carries the
  line every page has, "Study / Sheets ▾ / Advent 2 handout," between
  "Fold sidebar" and the pane count; and since E257 (BVJ, 2026-12-02) "Fold
  sidebar" is the sidebar's own ("The sidebar").
- **The word is "pane," not "column"** (BVJ: “Panes”). BVJ asked: “Is
  ‘Columns’ the right word to use? ‘Panes’ or ‘Sections’ could also work.
  A column could be two columns of the same text, like on a document.”
  Claude agreed and recommended "Panes": a pane divides the window, not
  the text (a mail program's reading pane), so "Panes 1 2" over a sheet
  can't read as setting the page in two columns, and the preview and its
  help page already say "pane." "Sections" suggests parts of a document,
  and "panel" is the Read page's Notebook panel. So the title row reads
  "Panes 1 2 3" ("Panes 1 2" in a place), More says "Open in this pane ▸,"
  and an empty one said "This pane is empty." until a New tab took its
  place (BVJ, 2026-12-07). The reading page keeps
  "column" for its text column, a layout. Study's sections here say "pane"
  since; BVJ's quoted words keep theirs.
- **The reading page is "the Read page."** BVJ: “The first tab in the
  header nav, with the scripture pages, can be referred to as the Read
  page.” **This replaces E130's "Scripture page(s),"** the name planned for
  launch (BVJ, 2026-11-12). Each label is worded case by case (BVJ), and a
  verb often serves better than the name: "Read Romans 8," not "Read Romans
  8 on its Read page."
- **The address is /study, and /desk does not forward to it** (BVJ: “it's
  not public yet. I and two others, including BDR are the only ones who
  have had a chance to see any of this, and we can all three adapt to using
  the right address”). The help page moves with it. /notebook, /sheets
  (with a sheet's `?id=`, present mode, and shared links), and /collections
  open their places on the Study page.
- **The link that opens a passage in Study is the verb and the passage:
  "Study Romans 8"** (BVJ: “1, yes”), as the Read page's is "Read Romans
  8." BVJ had asked about “Open study”; Claude's reasons against it: it
  can read as a kind of gathering (an open Bible study), more so as "Open
  Study" with the place's capital ("Controls"), and it doesn't say what
  opens. With places, a sheet and a collection open at their own
  addresses, so this link only ever opens a passage. Where no passage is
  named, the header's "Study" is the way in.

### The places

- **The sidebar, top to bottom**: Scripture, Notebook, Sheets (the three
  most recent, and All sheets), Collections (the same), Labels (since
  2026-12-29; "Labels in the sidebar," below), and Trash, with the
  foot "The Study Desk" drew. Each row opens its place in the page's
  panes. The sidebar marks the place that is open with a tint and a green
  bar; folded, it marks the group's icon.
- **A place opens with the title row at the window's top** (BVJ,
  2026-12-01: “Navigating to Scripture, Sheets, or Collections from the
  header nav should place the page at the same spot that clicking on one
  of those in the sidebar does”): the header scrolled away, so the sidebar
  and the panes show whole. The sidebar's rows, the line's menus, and a
  link from elsewhere (the header's Study menu, "Study Romans 8") all land
  there at once; a reload and Back keep where the reader was, and the
  header is a scroll up away.
- **Scripture is "The Study Desk"'s panes of tabs**: Panes 1 2 3, any of
  its kinds in any pane, following, and the widths, all as decided there.
  BVJ weighed "Desk" and "Workspace" for its name too, “since it's more
  than scripture happening there, but you're right that it's the primary
  focus.” It is also the word the place's own lists use: the first group of
  what a pane can show, and Search's first tab. **The row shows the
  passage it holds at its right**, where the Notebook shows its count
  ("Scripture … Luke 3"; BVJ: “Yes”).
- **The Notebook, a sheet, and a collection are places of their own**: the
  place's own pane, and beside it a pane of tabs. Their title row shows
  "Panes 1 2," never 3. **A sheet starts with one pane, or two when it
  is in a collection** (below); **the Notebook and a collection start with
  two**, the list and the passage beside it.
  Each place keeps its own count and what is beside it, and Scripture keeps
  its panes while the reader is elsewhere.
- **Beside a sheet, the pane keeps its own width** (320px at first) and
  the page takes the rest; the Notebook and a collection start half and
  half. Every line drags, with its menu and its reset (E189). The pane
  beside is on the right, as drawn. **A sheet always keeps at least two
  thirds of the space** (BVJ, 2026-11-29, after the docs audit: “I think
  we're saying the same thing about sheets width,” then, of capping the
  drag, “Yes, cap it”): the pane beside a sheet drags no wider than a third
  of the panes' width, so BVJ's first picture, a sheet in two or three of
  three slots and never one, holds. The Notebook and a collection
  keep the 280px floor every pane has.
- **The Trash is one pane**, with no Panes control: each row with
  Restore, and "Empty trash…" at the row's end, which asks first.
- **The header's magnifier and "/" open Search beside the place's own
  pane**, making the second pane if there was one pane. In the Trash
  they open Search in Scripture; in Scripture they work as "The Study Desk"
  says.

### Labels in the sidebar (decided 2026-12-29, E338)

BVJ, of “Manage labels…,” the last line of the Notebook's Label ▾: “it's
just not quite the same as it is handled in the app, where it is prominent.
It's possible on the site, just more buried.” The Android app opens its
Notebook with two rows, Collections and Labels, each with its count. Claude
showed BVJ pictures of four ways. Two were in the Notebook itself (a row of
labels over the list, and a strip beside it), one put the three most used
labels under a sidebar row, and one was that row alone. BVJ chose the last:
“build the Labels row in the sidebar.”

- **Labels is a row of the sidebar**, after Collections and before Trash,
  with its count and the tag icon, seen from every place in Study, folded
  or not. It shows with no label yet, as Collections does. No label is
  named under it.
- **It opens a page drawn as the Collections page is**: "Labels," "New
  label…," and every label by name with what carries it ("4 saved passages,
  1 saved footnote").
- **A label opens the Notebook with only what carries it.** Label ▾ there
  says which, and lets it go; Back is the page.
- **The Manage labels window is gone.** The page adds, renames, and deletes,
  and adds everything with a label to a collection.
- **The header's Study menu gains the row**, since its rows are the
  sidebar's places.
- **Kept**: the Label ▾ filter and the labels beside each reference. Nothing
  is added over the Notebook's list.

What the build settled for itself is in the queue (Q496).

### What each place shows beside it

Each place does one job, so the pane beside it offers what that job
needs:

| Place | Its job | Tabs beside it | Opens with |
|-------|---------|----------------|------------|
| Scripture | Study a passage | The LIT, Greek, Footnotes, This verse, Notes, Search | As "The Study Desk" says |
| Notebook | Reread and tend what is kept | The LIT, This verse, Greek, Search, a collection | The LIT, This verse |
| A collection | Gather around a theme | The LIT, Search, Notes | The LIT, Search |
| A sheet | Build a handout | The LIT, Search, Notes, a collection, another sheet | Its collection, the LIT, Search, Notes |
| Labels | Make, rename, and open a label | Nothing | |
| Trash | Restore or empty | Nothing | |

- **A collection beside a sheet is BVJ's addition**: “I think it's
  important to have an easy way to access collections while making a
  sheet. That's where all the information related to a specific topic,
  series, or event would be kept together.” Its passages and notes go onto
  the page as Search's and Notes' do. Another sheet is there to copy from.
- **A sheet in a collection opens with that collection beside it** (BVJ:
  “What you described sounds good,” after a mock): from the collection's
  place, always; from the sidebar or All sheets, at first, and after that
  as the reader left it. A sheet in more than one collection opens with
  the one the reader came from, else the one it was added to last. A sheet
  in none starts with one pane.
- **The tab beside is for using the collection; its place is for tending
  it.** The tab's first line names it ("The collection this sheet is in")
  and links to its place ("Open Wilderness"). Under it are the
  collection's groups and items, each cut to three lines, with this sheet
  shown but not offered. Choosing rows (Ctrl or Shift adds) brings a bar
  to the pane's foot, "2 chosen · Clear · Add to sheet," which adds them
  after the part chosen on the page; or a row drags onto the page, where a
  green line shows where it lands. **While any row is chosen every row has
  a tick box, and a second click lets go of one** (BVJ, 2026-12-28, E337),
  as in the Notebook ("Select, then act"); another sheet beside does the
  same. A note goes on as a text part headed
  "From my notes · Luke 3:8." Ordering, removing, and renaming stay in the
  place. The bar is at the foot because in the tab row, at 320px, it cut
  off the open tab's name.
- **A collection beside the Notebook** (BVJ, 2026-12-08, E304: “there's
  gotta be a way to see the full notebook and a collection at the same
  time, from the collection side”): "All 128 in the Notebook" in a
  collection's place opens the Notebook with that collection's tab beside
  it. There the tab is only for looking, since no sheet is there to take
  its rows: no first line about a sheet, no choosing, no foot bar, no drag.
- **Why two places and not one**: a collection holds more than sheets
  (passages, notes, headings), and a sheet can be in several collections
  or in none, so a sheet kept inside its collection would be tied to one.
- **A collection's items are rows, with no fill and no box** (BVJ,
  2026-12-02: “Why are the items in the collection shaded? They shouldn't
  be.”). They were cards, shaded and edged (E192), to match the cards a
  sheet's parts were before this design set them on a white page. Each row
  has a hairline under it, since a row here holds its controls, a reference,
  and words, and a heading or a group's name stands over its own rows, 24px
  under the row before it.
- **A line that shows where something can be added never runs through the
  words that add it** (BVJ, 2026-12-02: “The line going straight through
  "Heading" makes it difficult to read”): it stops either side of them,
  between a collection's rows and between a sheet's parts alike, and a row's
  hairline steps aside while it shows.
- **No Notes beside the Notebook**, which is the notes. **No Footnotes
  outside Scripture**: the LIT floats a verse's footnotes in its margin,
  This verse lists them, and a sheet's passage chooses its own with
  "Footnotes…."
- **Search is in every set**, so the magnifier never takes the reader away
  from their work.
- **A New tab and "Open in this pane ▸" list only the place's
  set**, and the LIT tab's More offers **"Open in Scripture"** at the same
  passage, for anything a place doesn't hold.
- **No Greek beside a sheet.** Claude was least sure of this one (a leader
  writing a word study), and BVJ didn't add it.

### A sheet's page

- **Alone, the page shows at true size** wherever the pane holds the
  paper and its margin (a Letter page needs about 880px).
- **With a pane beside it, the page scales down to 80% at most, then
  reflows** at true type size with no page breaks drawn, as "Sheets" said
  of a narrow pane. With the pane beside at 320px, true size needs a
  window about 1,450px wide with the sidebar open, or 1,275px with it
  folded; 80% needs about 1,280px or 1,110px. In the mock's 1,163px window
  the page reflowed with the sidebar open and showed at 86% with it folded.
- **The sheet's commands are at the right end of its row**: Print…,
  Share…, a filled Present, and More. Under the row, a bar holds the copy
  tabs, with the template's name and "saved" at its right ("Bible study ·
  saved").
- **The formatting bar sits over the part holding the cursor**, at the
  part's left edge and above its own controls, so it never covers the
  words being written.

### The Greek is Study's

- **The Read page's Notebook panel loses its Greek tab**, BVJ's idea: “I
  think we can remove the Greek tab from the (newly labeled) read page. The
  this verse tab will still have it verse by verse, but for in depth study,
  they should come to the Study page.” The panel is Notes, Footnotes, and
  This verse. This reverses the Greek tab in BVJ's four of "Beside
  scripture."
- **This verse's Greek words open Study** at that verse, with the Greek tab
  at the word, where today they open the panel's Greek tab (BVJ: “Fine
  with both of those”).
- **A draft chapter's line links to that chapter's Greek in Study** ("A
  whole book"), since a chapter still being translated has no English yet.
- **Study keeps the Greek**: Scripture's panes start with it beside the
  LIT, and it is beside the Notebook ("What each place shows beside it").

### What changes in the sections before

**"The Study Desk"** holds for Scripture's panes, with these changes:

- **Sheets and collections leave the panes**, since they open as places.
  What a pane can show is Scripture (The LIT, Greek, Footnotes, This
  verse), Yours (Notes), and Search. "A Sheets or Collections tab opens the
  last one" becomes the place's title, whose name is still a menu (another,
  a new one, or all). Two sheets side by side are now a sheet with another
  beside it, and dragging an item from the sidebar onto a pane goes.
- **The Notes tab lists the chapter** ("This chapter"), with a link to the
  Notebook ("All 128 in the Notebook"). "Everything" is the Notebook place,
  so in the table of /notebook's tools the list and its filters, Manage
  labels…, Print…, and "Changed since you marked it" go there, and the
  Trash is the place above rather than a tab. (Since Q414 the tab has the
  list's menus over its chapter: "The list.")
- **Every address keeps working but /desk**, now /study (above).
- **The title row has no heading** ("The names").

**"The Notebook"** holds for the Notebook place, with these changes:

- **The Notebook is a place, not the Notes tab on "Everything."** Choosing
  a note takes the LIT tab beside it to the note's verse, and with one
  pane it opens the second. The rule for a LIT tab sharing the list's
  pane goes.
- **When the commands for what is chosen don't fit the pane**, the count
  goes first, then "Add to sheet…" (E336), "Add to collection…," and
  "Label…" move into More.

## The Greek (decided 2026-11-26)

Design Directions' proposal 24, "Greek beside the English": the tool that
proves the translation. The Greek tab should make one thing effortless:
point at a word in either language and see its partner, what it is, and
what the LIT did with it. Its drawing has the LIT and the Greek side by
side, a chosen word lit in both, and under the Greek a card of labeled
rows. Most of it is today's tab rearranged: the Greek set as text, the
parsing in words, both dictionaries, "A lexicon and the LIT can differ," a
"rendered here as" line for the glossary's words, the verse's footnote
letters, and a note from the Greek (step 4k). Claude recommended it with
eight adjustments, and BVJ took them, with a change to the first two and a
question about the fifth.

The drawing's frame (a "John 1 with the Greek" heading and layout icons)
is the one "Study and its places" replaced.

### What waits

- **A word's partner in the other language doesn't light up yet, not even
  for the glossary's terms** (BVJ: “not even for glossary terms yet. The
  tagging wasn't quite that precise. This will come some day.”). Claude
  had suggested the glossary's terms now and every word once the word
  links are published (the alignment file, "Phase 2"). Neither lights
  until those links are ready, and this is where they will show.

### The text

- **The Greek is Source Sans 3's own polytonic Greek** ("Type"), set as
  today's tab sets it: paragraphs with their verse numbers, not a table of
  words. The proposal named Literata's Greek.
- **Its verse numbers are ink at 66%, not deep green** (BVJ: “the verse
  numbers don't need to be Green because they aren't links here”).
  Nothing happens when one is pressed, and "Color" keeps deep green for
  what can be pressed.
- **A word's other forms are marked as today, in two tints** (BVJ: “Gray
  for hover, green for something that has been selected”): pointing at a
  word tints its forms in the chapter gray, and choosing one tints it
  green with a rule under it and its other forms a lighter green (the
  text green at 22% and 12%), so both sets can show at once. **The
  proposal's faint underline is not taken** (BVJ: “I think the faint
  underline is a mistake,” and, told the chosen word's forms are a lighter
  green, “Yes, agree”). It reads the Greek's own dictionary forms,
  not the tagging the partner lighting waits for.

### A word's card

Choosing a word opens its card under the text, in the house's plain rows.
**Its meaning comes before the rest** (BVJ, 2026-12-07, on a mock of the
card today beside the order below: “Yes, build it”; Q490): BVJ found the
card “better in the previous version overall, with the definitions being
more accessible to the user,” and at two panes in a 1366×768 window the
first definition had fallen below the card's first screen (σάρξ's 398px
down, where the card shows 284px). In this order it is in the first
screen at two panes for every word measured (σάρξ's at 249px), and at
three panes for all but a glossary word, whose "In the LIT here" comes
first (σάρξ's at 336px, from 492px):

- **A strip that stays at the card's top while it scrolls**: the word,
  "Find this word ▾," "Add note," and Close, on one line, a hairline under
  it once the card has scrolled. Where the four don't fit (three panes, a
  large text size), the two buttons fold into More (⋯), the kit's one icon
  for it, which holds the same searches and then Add note.
- **The word, its dictionary form, and that form's transliteration**
  ("λόγος logos"), as the glossary shows "πίστις pistis" ("The glossary
  and articles"). One rule makes them when the site is built, matching the
  glossary's. The Strong's number follows on the form's line ("· Strong's
  G3056"), then **how often it comes in the chapter** ("· 4 in this
  chapter"), which was Elsewhere's row. **The word, its dictionary form, and
  the number are links** to the searches for this form, every form, and
  that number (BVJ, 2026-12-03: “I'd really like the word, lemma, and
  Strong number to be clickable. Keep the search selection menu that's
  already there, but add the terms as links as well”; Q458).
- **The parsing in words**, with MorphGNT's code beside it, as today, a
  plain line under the form's with no "Form" label (Q490).
- **In the LIT here**: "rendered here as “Conversation”" with its glossary
  link, for the glossary's words. **It doesn't list the verse's footnotes**
  (BVJ, 2026-12-02: “The Greek term card on Featherboa doesn't need to list
  the footnotes of the verse”; Q454); today's second line, "LIT notes on
  verse 1: a," each letter opening This verse, goes. It never names one footnote
  as a word's explanation, since the site doesn't know which note is about
  which word (the alignment file: nobody guesses), so the proposal's
  "footnote a explains the choice" goes. Outside the glossary's words the
  row stays hidden.
- **Dictionary**, next: "UBS dictionary" and "STEPBible" as a row of
  choices beside its name ("The kit"; outlined since Q398), not a menu that
  hides the second. STEPBible
  keeps the full LSJ entry under its brief one (BVJ, 2026-10-13), and UBS
  its "At this word" and "Other senses." **Each UBS sense leads with its
  glosses**, in full ink, then its definition, then its domain in small
  type (Q490). The line "A lexicon and the LIT can differ" moves into this
  row, where the difference would show, **after the first meaning** (UBS's
  "At this word," STEPBible's brief entry), so it doesn't stand between the
  reader and that meaning (Q490).
- **Elsewhere's row goes** (Q490). Its count, the chapter's as today, joins
  the dictionary form's line, and its link, "Every place it appears →,"
  was the same search as the dictionary form's own link. The proposal
  counted the verse, which is 1 for most words.
- **"Find this word ▾"**: one press, then today's four searches as its
  choices: this form, every form of λόγος, Strong's G3056, and words parsed
  the same. BVJ asked for each (2026-10-13 and 14), and the proposal's one
  button would keep one.
- **Its results open in a Search tab in the Greek's own pane**, BVJ's
  suggestion (“would it make sense for it to show in the Search tab of
  that pane, with it easy to click back to the Greek tab?”), then “Yes to
  all three”: right after the Greek tab, a later search reusing it, so the
  Greek keeps its place and its chosen word one click away. Choosing a
  result moves the LIT tab to its verse, and the Greek follows to the
  word. **This reverses E219's results in place of the text** (with "←
  John 1" and "See results on the search page"), by "The Study Desk"'s
  rule that nothing is replaced and a new tab opens in the pane being
  worked in.
- **A note from the Greek stays** (step 4k, PR #693): from a chosen word,
  or from a selection of the Greek ("Add a note on verse 1"). **The card's
  button says "Add note,"** beside "Find this word ▾," as drawn (BVJ: “Yes
  to all three”), in place of the note icon alone (BVJ, 2026-11-23). BVJ
  asked for notes from the Greek in the plan after not finding them on
  /desk, on Acts 2. They work on a published chapter, but a chapter still
  being translated takes none: a note is kept on the LIT's words, and the
  record format never anchors a mark on a draft (`STUDY-DESK-FORMAT.md`,
  "Not covered: draft chapters"), which leaves Acts 2–28 and Revelation
  without them. Both buttons sit in the strip (Q490).
- **Where a chapter can't take a note, the Greek says why** (BVJ: “no
  explanation why it's missing. If it behaves that way for others, they
  will be just as confused”). Today's tab leaves the button and the
  selection's menu out on a draft, without a word. BVJ: “the button and
  selection menu should still be visible but disabled with a message.”
  "Add note" stays on the card there, unavailable and legible, with its
  reason ("This chapter
  is still being translated, so it can't take notes yet."), as "The kit"
  asks of every unavailable control, and a selection of the Greek opens
  its menu with that line unavailable and the same reason beside it. Where
  the strip's buttons fold, More's "Add note" line is the same (Q490).

### Kept from today

What the drawing leaves out stays (BVJ: “yes”): the text-critical signs,
"Show the note," and the Apparatus view; Sources and licenses, which the
licenses require; the draggable line between the text and the card (BVJ,
2026-10-17); following the LIT tab, with "Go to verse N"; the arrow keys
through the words; the line saying where John 7:53–8:11 and Romans
16:25–27 take their Greek; and a copy that pastes as plain Greek. The
Greek search commands and their builder stay (`public/greek/CLAUDE.md`,
rule 17), in a window of their own ("Searching the Greek," below).

### Searching the Greek (decided 2026-11-27)

The proposal tucks the Greek search commands and their builder behind a
"Build a search" in Search, and they weren't put to BVJ with the rest of
it (BVJ: “I don't remember addressing Greek search in detail”). Today a
"Search commands" button opens their window from three places: beside
/search's field while its type is Greek, at the foot of the tray's Greek
group, and in the Search pane. The window's top is the builder (E5, BVJ
2026-11-02), a card for each word, up to four, with "Examples and all
commands" under it. Claude recommended five points, and BVJ took them
(“Yes to 1-5 about the Greek”), then asked about the name and chose it
(the last point).

- **The window stays a window opened on request**, dragged aside and
  keeping its place, in Featherboa's look. What it holds stays: the
  builder on top, "Examples and all commands" under it, and nothing about
  the notebook, since it is kept apart from Notebook actions (BVJ's
  choice).
- **Its one way in is a quiet link in the field's row, shown only while
  the Greek is chosen** (a tab until 2026-12-02, and then "English | Greek"
  under the field: "Search," "English or the Greek"), wherever that row is:
  /search, the tray, and
  Study's Search tab ("Search," "The same rows everywhere"). It replaces
  today's three buttons. The Greek with nothing searched yet shows a few
  examples where results would be, as today.
- **It meets "Find this word ▾" through the field.** Each of the word
  card's four searches puts the search it ran into the Search tab's field,
  and the builder reads the field, so opening it there starts with that
  word as its first card, ready for a second ("within 3 words of"). The
  menu takes no fifth item.
- **Typed commands keep working in every field that searches the Greek**,
  and the field's placeholder keeps its example ("Try πίστις.gen or
  *.aor.impv").
- **It is called "Build a search,"** the proposal's name, in place of
  "Search commands": the link reads "Build a search…," and the window
  carries the name as its title, with the commands under a heading of
  their own inside it. Claude proposed it since the builder now comes
  first. BVJ asked “I wonder about using the term Advanced Search at
  all?”, and Claude advised against "Advanced search": on most sites it
  means more options for the ordinary search (an exact phrase, a range of
  books), which this window doesn't offer, since it searches only the
  Greek; "advanced" tells a newcomer the window isn't for them, when the
  builder was made so anyone can search from its menus; and "Build a
  search" says what is done there. BVJ chose “Build a search.”

## First visit, signing in, and sync (decided 2026-11-27)

Design Directions' proposal 25 draws three screens, each with one job and
one main button, and gives every sync state one short line. Its drawing is
older than the account pages (built in step 4h, behind `?account=preview`)
and than BVJ's choice of a spare key by default (BDR's level 2,
2026-11-26: `STUDY-DESK.md`, "Decisions," recorded in PR #731; BDR's
page "Synced notes: three privacy levels"), so some of what it says is no
longer true. Claude proposed eight adjustments, and BVJ took them all
(“Yes to all 8”), asking whether they take level 2 and PR #731 into
account. Three of them come from level 2, and its plan adds the
refinements at the end of this section.

### The three screens

- **The first visit is Study's empty state**: "Your Notebook is empty"
  (BVJ, 2026-12-07, E277, of the drawing's “…, and it is yours”: “weird”),
  with three ways to begin, "Open a chapter and mark a
  verse," "Start a sheet from a template," and **"Take the tour"** in
  place of the drawing's "See how Study works," as the screen's one filled
  button. That is the acting tour, with "Start here" at Study's head
  ("Nothing interrupts the reader"); the help page stays under Help. It
  says "this browser," never "this computer" (the account pages' rule 22,
  and "The Notebook"'s foot line). **Its foot offers both setting up an
  account and signing in**, where the drawing had only "Already have a
  notebook? Sign in," so keeping the notebook in this browser stays a
  plain choice, as step 4j's card has it. It shows only while the
  notebook is empty, and replaces today's first-use card.
- **Signing in puts Apple and Google first, and "Sign in with a passkey" as
  a quieter third** (BVJ, 2026-11-26), not three equal buttons. Apple's and
  Google's buttons follow each provider's own rules for them, so neither is
  one of the house's filled buttons and the screen still has no filled
  button among the three. **Their look** (BVJ, 2026-12-18, Option 1 of
  three, and “use Google's font”): white by day and by night with Google's
  gray edge, each company's own mark, Google's words in its own lettering
  (in the reader's face once one is chosen in the Display tray), the same
  room and gap in both; the kit's provider level
  (`src/styles/CLAUDE.md`, “The kit”). **Their layout** (BVJ,
  2026-12-18, B of two mocks): Apple, Google, and the passkey one column
  at one width and the site's button size, the passkey still the quieter
  third by its tint and its place; “Create account” under them beside its
  note.
- **The drawing's sentence about locking is not true by default** ("Your
  notebook is locked before it leaves this computer; the service stores it
  without being able to read it"): the service keeps a spare key and hands
  it to the reader's signed-in devices. The screen says what is true at
  the default, with the one quiet line about the option that every setup
  shows, in the option's name and description as BVJ chose them. Claude's
  draft, from BDR's wording for level 2: “No passwords, and no codes by
  email. Your notes are encrypted on our service, and we never read, sell,
  or share them. Turn on End-to-end encryption and only you can open your
  notes, not even LIT.” "As planned, the LIT Bible apps" loses "as
  planned." The final words are step SK5's (below). **The draft was never
  used** (recorded 2026-12-15): the screen says step SK4's sentence, which
  BVJ took as written on 2026-12-14, with step SK5's “LIT Bible”: “An
  account keeps your Notebook in step across your devices. It is locked on
  your devices before it is sent, and LIT Bible keeps a spare key so that
  your notes are there when you sign in on a new device. Turn on
  end-to-end encryption, and only you can open your notes, not even LIT
  Bible.” The draft's “encrypted on our service” and “we never read” are
  what step SK5's rule rules out (`src/pages/CLAUDE.md`, "The privacy
  page and the Terms of Use," rule 7).
- **"Save your recovery code" shows only to a reader who turns on
  End-to-end encryption**: the default makes no recovery code, and the
  option requires one (BVJ, 2026-11-26). **The two groups are still typed
  back**, in place of the drawing's "I have saved it" box (BVJ, 2026-11-24:
  “they shouldn't skip adding the two number groups,” which now holds
  inside the option), and Done waits until both match. Print and Copy
  stay.

### Status

- **The drawing's lines, in the house's words**: "Kept in this browser
  only" with "Back up…" (and the backup reminder's "Last backed up 9 days
  ago"), "Syncing…," "In sync," "Offline. Your changes are saved here.,"
  "Signed out. Your notebook is still here." with "Sign in," and, for a
  stop only the reader can settle, "This browser can't open your notebook."
  with **"Reconnect"** in place of the drawing's "Fix…" (BVJ kept the word,
  2026-11-24; it opens the account page, which names the real step).
  The states the drawing leaves out get a line in the same short form,
  and the full account's words stay BVJ's (2026-11-26).
- **One set of words, shown at the foot of what it is about**: the Study
  sidebar's foot, the Read page's Notebook panel ("Nothing interrupts the
  reader"), and the header's account menu, where the line lives today on
  every page without a panel (BVJ, 2026-11-24). The drawing gave it one
  home, the sidebar, which a reader on About or the glossary never sees.
- **A stop moves to the foot line and a dot, with no bar**: nothing is lost
  while a browser is signed out or removed, since the notebook stays in it.
  This reverses part of BVJ's 2026-11-24 call, a notice with "Reconnect"
  on whatever page the reader is on.
- **Two notices keep their bar on the page being read** (BVJ,
  2026-11-25): a request that waits (to delete the account, or to replace
  its notebook), since the seven days protect a reader only if their
  devices say so, and a device that joined, since it can read the whole
  notebook at once and hearing of it soon is the only defense. These are
  the one exception to "nothing floats over the page."

### The account page

- **It stays a page of its own** (`/account`), as built: setup, devices,
  the recovery code, signing out, and deleting, now with step SK4's
  "End-to-end encryption," on and off, holding "Follows my account" and
  "This device only." The proposal's three screens are its first steps,
  drawn in Featherboa's look. The header's "Sign in" stays, its way in
  (All settings linked to it too until that page retired, Q492).

### What level 2 and PR #731 add

- **The words wait for step SK5**, which rewrites `/privacy`, `/terms/`,
  the help page, the first-time card, the tour, and the Settings tab after
  Fable's research on the lawyer questions, whose recommendations are
  followed (BVJ, 2026-11-26). So the drafts here ("we never read, sell, or
  share them" among them) are Claude's, to be checked there. **Step SK5 is
  written** (2026-12-14, on `main`, and merged here), and what it left to
  Featherboa was put to BVJ on 2026-12-15 (`SITE-FEATHERBOA-BUILD.md`,
  queue Q382).
- **The joined device's notice carries more weight under the default.** A
  stolen Apple or Google sign-in can now get the spare key, and the
  notice every device gives is the only protection kept on 2026-11-26;
  step SK1 is to put a wait or a yes from another device to BVJ. So the
  bar stays, whatever "Nothing interrupts the reader" asks elsewhere.
- **Nothing here changes the sync, the encryption, or the record format**,
  as the proposal says; the spare key's own changes are steps SK1 to SK5.

## Small screens (decided 2026-11-27)

Design Directions' proposal 26 is a question rather than a design: Study
is off on phones and tablets, and the proposal sketches a measured version
for each (on a tablet, the sidebar as a rail of icons with Scripture
sliding over; on a phone, notes to read and write and a sheet to present,
with no editor and no panes) for BVJ "to accept, shrink, or decline." Its
reason: once sync arrives, a reader will open the site on a phone and find
Study missing with no explanation. Claude recommended declining both, by
BVJ's standing rule, and taking the proposal's "smallest honest version."
BVJ: “1, yes. 2, yes. 3, just use the apps! 4, yes.”

- **Study stays on computers** (BVJ, 2026-09-30, kept 2026-10-08 and
  2026-10-28): phones and tablets use the free apps. Neither of the
  proposal's versions is built.
- **On a phone or tablet, Study says so, in one sentence with the two
  store links**, in place of today's "The Study Desk is a preview that
  isn't switched on in this browser." It is the same rule as the Greek's
  on a draft ("The Greek"): what isn't there says why. Claude's draft:
  “Study is made for a computer. On a phone or tablet, the free LIT Bible
  app keeps your notes, highlights, and bookmarks.” Once the apps sync, it
  adds “and, once you sign in, the notebook you keep here.” The words are
  BVJ's to approve. **Amended** (BVJ, 2026-12-01; Q388: “yes. We’re
  keeping the staging.”): a computer where Study couldn't start, because
  its code failed to load or the browser refuses the site's storage, says
  so in place of the sentence and the stores: “Study couldn’t start in
  this browser. Reload the page, or check that this site may keep data.”
- **Tablets use the apps too, with no tablet version planned** (BVJ:
  “just use the apps!”). This drops the version 2 idea of 2026-10-28, a
  tablet or an unfolded foldable choosing to use the desk
  (`STUDY-DESK.md`, "Version 2: deferred and shelved"), which Claude had
  proposed keeping.
- **The two exceptions stay as built**: a shared sheet's link opens its
  viewer on a phone or tablet (read, present, print, and share, with
  nothing saved; `src/scripts/desk/sheets/CLAUDE.md`, rule 21), and the
  account page gives a phone the basics (signing in, a request that waits,
  deleting, and signing out; `src/scripts/desk/account/CLAUDE.md`, rule
  12). Where that page says where the notebook can be opened, it uses the
  sentence above.

## The dares (decided 2026-11-27)

Design Directions' part five, nine "Dares": “Everything above is what I
would recommend with a straight face. These nine go past that. Each is a
way the site could be more itself than a careful design would let it be.”
Claude checked each against the decisions above and recommended taking two
and declining seven, five of those already settled; BVJ took them all
(“Yes, as recommended”).

### Taken

- **viii, one line of Fraunces's italic on a front-door page**: one line
  each on Home, About, and the 404 page, large, never two on a page and
  never in reading or Study, each line BVJ's to choose. It is a heading's
  use, which "Type"'s rule allows, and it gives back the voice the
  Squarespace page had. **It stays one large line, never a sentence of
  reading text**, since the research behind "Type" found italics read
  worse for dyslexic readers. On Home it is the letter's first, “No, I
  don't want my kids near most Bibles, either.” (BVJ, 2026-12-01, asked
  whether it stays so now that “for” is in italics too, E244: “So, yes,
  keep it”).
  **The rule, as BVJ says it** (2026-12-01): “it's one textual flourish,
  which is more than just italics. The flourish can be larger than the text
  around it and italics, or even Dark Green as part of that. Just italics
  is just regular typeface indicating emphasis,” and “we keep the ability
  to have one flamboyant textual gesture per non-scripture, non-legalese
  page.” So a page that is neither scripture nor legal may have one
  flourish, and an italic word or phrase at its line's own size (Home's
  “for” and “also”) is emphasis and doesn't count.
- **ix, a colophon**: a page at /colophon, "How this site is made," linked
  from the footer. In plain words it gives the faces and why, what each
  color means, and the site's promises about contrast, motion, and reading
  without JavaScript, so it is also the accessibility statement the site
  doesn't have. The dare's sentence that people direct the site and an AI
  writes much of its code is BVJ's to word or leave out; if it is in, the
  page says as plainly who translates the text, so no reader mistakes one
  for the other.

### Declined

- **i, the front page is John 1** (no landing page; the site opens on the
  text). "The front page" took its best part, John 1 open on the first
  screen, and keeps the claim, the letter, and the ways in it would push
  off the page.
- **ii, a reader's edition by default** (no verse numbers or footnote
  letters until switched on). Numbers are how a reader finds, cites, and
  shares a verse and opens its menu, and the footnotes are half the
  translation's argument (the dare's own risk). Display's "Verse and
  chapter numbers" and "Footnote letters" put that edition one switch
  away ("Display"), and its middle path, plain in a whole book, has no
  place now that chapters read on into each other ("A whole book").
- **iii, show the argument** (a "Compare" switch setting the traditional
  word, struck through, beside each key term). **Not now, and revisited
  with the word links**: it needs the traditional word for each term in
  each verse, the glossary has one per term, and the tagging isn't precise
  yet ("The Greek," "What waits"). "Key terms" and its card already show
  "Traditionally…" for a term a reader points at, and the front page's
  pairs make the case. Once the alignment's word links are published it
  could be a View switch, with its tone (the LIT framed as a correction on
  every page) BVJ's to weigh then.
- **iv, one word for the whole suite** ("Study," holding Notes, Sheets,
  and Collections). Most of it is done: the page is "Study," "Study Desk"
  and "Desk" retire, and the link is "Study Romans 8" ("Study and its
  places"). What is left, "Notebook" becoming "Notes," goes against "The
  Notebook"'s names ("Notebook" the place, "Notes," "Highlights," and
  "Bookmarks" what it holds); "Notes" is also its tab, and the apps and the
  format documents say "Notebook."
- **v, one highlighter** (sunshine only). "Color" kept the four highlighter
  colors and the six note markers.
- **vi, pages, not a scroll.** "A whole book" reads chapters on into each
  other in one scroll, and pages would make find-on-page, text resizing,
  screen readers, and "open where I stopped" harder, at the most cost of
  anything proposed.
- **vii, retire the header while you read.** On a computer, "Four places:
  the header" makes the header the map on every page, and a reading page
  is where most readers land from a search engine (the dare's own risk).
  On a phone, "The phone" already gives a reading page one row (the
  emblem, the picker, and Aa) in the header's place, and Focus, with its
  fading header and place line, retired ("A whole book").

## Decided with the build plan (2026-11-27)

BVJ answered eighteen questions Claude put with the plan for building
Featherboa (`SITE-FEATHERBOA-BUILD.md`, "Questions answered before the
run"). These are the ones that decide the design; where one differs from a
section above, this one holds.

- **Featherboa and Study launch together** (BVJ: “they launch together”),
  in one merge that is also Study's public beta, so no computer ever has
  the new site without Study. **Amended 2026-11-30** (BVJ): they still
  launch together, with accounts, on the day sync launches, and the merge
  is not the launch: “When PR 736 merges, there should be no changes for
  most site visitors. Only with previews turned on in the browser.” The
  steps that make them public are `STUDY-DESK.md`'s, Phase 6, "At launch";
  when the merge comes is `SITE-FEATHERBOA-BUILD.md`'s Q373. **Amended
  again that evening** (BVJ): the pull request waits to merge until the
  launch, and the merge is the launch after all, of the new site and
  Study's public beta together by default (“without any extra step on my
  part”), the build's Phase 14 building Study's opening into it; another
  staging stays BVJ's to choose later (`STUDY-DESK.md`, Phase 6; the
  build's Q373 and Q375). Accounts were to open by their own change, and
  since the private beta's decision 3, 2026-12-18, open with the merge too, the beta address having tested
  them live.
- **Site 2.0's code is removed**, and `SITE-2.0.md` stays as the record.
- **Search's tab for the reader's notes is "Notebook,"** not "My Notebook"
  ("Search"), by "Controls"' rule of no "My."
- **About's rows include License**: The LIT, Commitments, License, The
  Collective, Release Notes, Support, Contact ("Four places: the
  header"'s list had left it out; "Finding a passage" put it under About),
  and Apps until it moved under Read ("Names").
- **The What's New page is built with the rest** (BVJ: “There isn't a
  feed. It's not automatic like the release notes. You can build it with an
  announcement about the apps, dated to when the apps were released, and an
  announcement about the new site (Featherboa, but that's not a public
  facing name), and the Study page and its features as a mock-up near the
  end.”). Its entries are written by hand, with no feed, at `/whats-new`.
- **The pages no section draws** (About, Commitments, the Collective,
  Contact, App support, Support, Courses, Podcast, Privacy, Terms,
  Unsubscribe, the 404 page, Release Notes, the delete-account page, and the
  account pages) take the foundations, the header and its line, and the
  footer, with their words and order as today. /read is the picker at full
  size under its lede, and /license the owner's words in the reading
  column. BVJ reviews them built, and any redrawn becomes its own decision.
  At Checkpoint A BVJ redrew /read as the Read page with the books, its
  lede, heading, and emblem retired (“Decided at Checkpoint A”).
- **The Collective's page has no moving row of cards** (BVJ, 2026-12-03:
  “remove the carousel from that page”; Q468): its commitments and goals
  are the details under their heading. Its top is as tall as what it holds,
  where it was a window tall (BVJ: “a lot of extra space above ‘Who we
  are’”).
- **/contact has no emblem** (BVJ, 2026-12-03: “Remove the logo from the
  /contact page”; Q470), nor its thanks page, nor App support's two pages
  (BVJ: “Scrap the logo from the app support form page too”).
- **/support has no photo** (BVJ, 2026-12-03: “Remove support's stock
  photo”; Q472): its top is its words alone, in the body's column. The
  photo, never traced to a source, left the site.
- **/apps keeps its own look and faces** inside the new header and footer,
  since its stylesheet is the LSC site's too. Superseded at Checkpoint A:
  /apps gets the same overhaul (“Decided at Checkpoint A”).
- **/apps' links to the site's own pages keep to the site in view** (Q471,
  after BVJ found that App support's link “took me to the live site
  instead of that page in the preview I was looking at,” 2026-12-03). The
  mirror writes them in full for the LSC site's copy; litbible.net writes
  them from the root.
- **The icons are Lucide's** (ISC license) at a 1.5-pixel stroke, credited
  in the colophon ("Controls"). The five colored note markers are Google's
  Material Symbols (Apache License 2.0), credited there too (E333).
- **Fraunces starts at the specimen's settings**: softness 50 and wonk on
  for headings, softness 100 for the paper's numeral, for BVJ to adjust on
  the preview.
- **The italic lines are each page's own words**: on Home the letter's
  first line, set as its opening; on About “So… who am I?”; on the 404 page
  “Page not found.” (Each is its page's one flourish: "The dares," viii.)
- **Study on a phone or tablet** says “Study is made for a computer. On a
  phone or tablet, the free LIT Bible app keeps your notes, highlights,
  and bookmarks.” ("Small screens," approved).
- **The front page on a phone** keeps the computer's order, the buttons
  right under the claim and the name, John 1 after them.
- **New addresses**: `/license`, `/colophon`, `/settings` for All
  settings (retired before the launch, Q492), `/study/help` for the help
  page (`/help` since 2026-12-22, Q494), and `/whats-new`.

Decided later, outside a checkpoint:

- **/search's tab for chapters is "Chapters"** (BVJ, 2026-11-29: “I
  guess Chapters.”), not "Chapters about it" ("Search," "The page").
  Keeping "Topics" for a curated set later is BVJ's thought, not a
  decision; `TOPICS.md` and the `topics` field the apps read are
  unchanged.
- **The SBLGNT's credit is in the band under every page's footer** (BVJ,
  2026-11-29, following Fable's licensing research: “Yes, send it”):
  the source-text notice's one sentence beside BVJ's CC BY-NC-ND line,
  with "Source text and license" to the whole credit on /license, in
  the words they had. The notice at the end of the Read page and Study,
  the whole credit on /license, and the notice at the end of a print
  stay as they were. **Amended** (BVJ, 2026-12-01, Q285: “let's go ahead and
  only have the short version that's in the footer. The full version can
  live on /license.” Q286: “see Q285”): the notice is gone from the ends of
  chapters, introductions, /read, and Study, the footer's sentence is the
  credit there, and the footer's own top line is the one the panes' lines
  run down to. A print has no footer, so it keeps the sentence ("Off the
  screen").
- **Learn and About get no Study-style frame; the place's name in the
  line under the header becomes a menu of its pages, and four of About's
  pages get a rail, all built before launch** (BVJ, 2026-11-29: “Go with
  Fable's recommendation,” “other than the part about waiting until after
  launch”; “I'd rather only build it once”). The decision, its reasons,
  and what it amends are in "Four places: the header," "The places' lists
  and the rails," with what BVJ changed on 2026-12-01 (Q305): a rail lists
  what is on its page.
- **The Read page's line: ‹ › after the picker, and Search over the text**
  (BVJ, 2026-11-29: “I think the previous/next chevrons should be on the
  left, sitting to the right of The book and chapter dropdown picker,”
  offering two places, “directly follow the picker, which will mean it
  shifts location as the book titles change lengths, or have it
  right-aligned with the default seam between the left pane (margin notes)
  and the center pane (text)”; and “the magnifying glass on Read pages
  should be above the text column, right-aligned to the column width,”
  “over the right edge of where the text pane is located AT ITS DEFAULT
  SETTING; it should not move if the user resizes the panes”). The line is
  “John / Chapter 3 ▾ ‹ ›,” then Search, the end of its word on the
  text's right edge as the page opens it (the window, the reader's size
  and face, and Study's move for the Notebook move it, and a dragged line
  never does), then the Notebook and "Study John 3" at the line's right.
  Where Search would meet the passage or the commands it stays with the
  commands. The arrows follow the picker, the first of BVJ's two places
  (Q330; BVJ, 2026-12-01: “yes”). This replaces "Search on a reading
  page"'s order (Search · ‹ › · Notebook) and FP-28's.
- **Panes are parted by lines, not boxes, on the Read page and in Study**
  (BVJ, 2026-11-29: “the panes with lines like the notebook panel and the
  ones on Study shouldn't be boxes with rounded corners. They should be
  just the background separated by lines that intersect at right angles,
  so the right pane (notebook) should not be enclosed by its own box. It
  should be separated from the text by the thin line, and that line should
  intersect with the horizontal line that serves as a progress bar at the
  top, and another horizontal line that separates the license bar from the
  text. That should be the same for the Study screen also.”). The
  Notebook beside the text has the page's background and a hairline down
  its left, from the place line's progress line to the license band's
  line, beside every chapter the page holds (BVJ's bug of the same day: “if
  I use the passage picker to navigate to John 3, then the notebook pane
  only shows the notebook at chapter 3 and later, but not in chapters 1 or
  2,” fixed). In Study the sidebar and the panes have no box, parted by
  lines that meet the title row's line and the notice's. A pane floating
  over the text, in a window too narrow for three, keeps its card. (The
  license bar, whose line these met, went on 2026-12-01, Q285; they meet the
  footer's top line, which parts the footer from the text.)
- **The Notebook beside the text is always its full height, and not
  resizable** (BVJ, 2026-11-29: “For the notebook, it should always be what
  its current maximum height would be, and if scrolling above or below
  where it can show that much, the rest should be hidden above or below
  the screen,” and “it shouldn't be height adjustable anymore”): the
  window's height less the place line, pinned where the line sits while the
  header is away, its foot always the window's; at the page's foot its head
  goes up under the line. **It holds still as the header comes and goes**
  (BVJ, 2026-12-07, of three ways drawn side by side: “Build Option 1”):
  while the header shows, the header and the line cover the pane's top, and
  its title row, “Start here,” and tabs ride down with the line over the top
  of its list, which doesn't move, as the text beside it doesn't; scrolling
  the list up brings its first lines out from under them. Until then the
  whole pane moved with the line, so its list jumped by the header's height
  each time the header came back (BVJ, 2026-12-07: “how much the notebook
  pane on Read jumps around when the header returns. I still want the
  returning header”), and its foot went below the window, which a list at
  its end raised the pane to show (BVJ, 2026-12-01: “It would require
  allowing the top of that pane to scroll under the places line and header.
  I approve that.”); with the foot always in the window, nothing rises. **Study takes the
  same rule** on its panes' height, the build's
  reading of “the same for the Study screen”: the sidebar and the panes
  are the window's height less the title row, which sticks at the window's
  top, so the footer is reached by scrolling the page and the panes' tops go
  up under the row (Q331; BVJ, 2026-12-01: “yes”).
- **A sheet keeps at least two thirds of Study's space; Luke 3:4–6 is off
  the front page; /courses is hidden until a course opens** (BVJ,
  2026-11-29, answering the docs audit by the session that wrote this
  record): "The places," "Left out," and "Names" carry each in BVJ's words.

## Decided at Checkpoint A (2026-11-28)

BVJ answered the build's first checkpoint (`SITE-FEATHERBOA-BUILD.md`,
"The queue"): the questions that needed words or a go-ahead one by one,
and what the run built as recommended or the build settled approved
whole. These are the ones that decide the design; where one differs from
a section above, this one holds.

- **Copy opens its three choices, always** (BVJ: “Don’t have it auto copy
  on that first click. It should always open the three options.”). Copy
  copies nothing itself: a press opens Copy text, Copy link, and Copy with
  footnotes beneath it, in the verse menu and the selection panel, with a
  mouse or a finger, with Study on or off. A phone's verse sheet ("Beside
  the text") is Copy across the top, then Share text… and Share image…
  side by side, three buttons where it held five; "The verse menu"'s
  “Copy copies the text, then offers Copy link and Copy with footnotes”
  no longer holds.
- **A footnote's way to the chapter's list is “See in footnotes →,”**
  since the record keeps "notes" for the reader's own (BVJ, 2026-12-07,
  E269: “change that link to ‘See in footnotes’”; it was “In the footnotes
  →”). Its arrow pointed down until BVJ, 2026-12-01: “which made sense when
  each page was a chapter and the footnotes were below, but now they're
  beside in another pane. Have the arrow point to the right like other
  links that open another place on the site.”
- **The front page is "Home" wherever a link names it**: “Go to Home” on
  the 404 page and the two thank-you pages. Home's Study button says
  “Study John 1” and opens Study there, the verb with its passage like
  every other way in, and "Ways to read" is one row, “Read a book,” since
  BVJ called “Read a chapter” outdated.
- **The app's button is “Get the app,”** Home's apps panel included. The
  phone's banner keeps “Get app” for now: BVJ's yes held “as long as the
  banner still fits a 320 phone on one line,” and the longer words wrap
  its title there ("Open," below).
- **An article page draws no search box of its own**: the header's
  magnifier takes the reader to search, and /articles keeps the filter on
  its list.
- **The Display tray's close button is “Close Display.”**
- **Read View's hidden verse numbers no longer reach a chapter's page**: a
  reader who hid them there sees them again and turns them off once, since
  a hidden number is too small for a finger to open the verse menu.
- **A verse's number keeps to its first word's first piece**: where the
  first word is a run joined by dashes (“Then—unexpectedly—there,” Matthew
  8:24), the number is held to the run up to its first dash, so the rest
  can wrap on a 320 phone.
- **A footnote's run joined by slashes**
  (“affliction/oppression/suffering/distress”) breaks after a slash
  between letters, never inside a word.
- **Poetry and the chiasm are on the spacing scale**: a poem 8 in and 16
  to its rule; 1 Corinthians 11's chiasm 16, 32, 48, and 64 in.
- **The small panels rise on a first opening**: the verse menu, a key
  term's card, a reference's preview, and a tooltip take Quick's fade and
  4-pixel rise when they open, and none when one replaces another. The
  menu's and the picker's sheets take the grip and drag the others have.
  Both come in the build's pass over small screens (Phase 13).
- **The colophon says nothing about who makes the site** (“Drop it”), and
  the glossary's third paragraph is Claude's draft (“yes”).
- **The launch's words and times, and Study's stage at launch, are decided
  in Study Desk Phase 6** (`STUDY-DESK.md`, "Before launch"), as is
  /privacy's line for the news marks; the build supplies none of them.
  The What's New drafts stay for that phase to review (“keep for now”).
- **Old-style figures and a smaller Fraunces file** are cut with fonttools
  once Fraunces's settings are settled.
- **The Read page's three panes** (BVJ, 2026-11-29: “To clarify, instead of
  a notebook panel, the reading page should be divided into three panes,
  with only user notes and bookmarks icons in the left pane, the text in
  the center pane, and what was the notebook panel in the right pane with
  no option to ‘close’ or ‘minimize’ it. The lines between panes should be
  draggable. When a user clicks on a footnote marker, it was supposed to
  open the footnote hovering over the left pane. If the window narrows
  enough, the left pane is supposed to be collapsed, only wide enough to
  show the bookmark icon and note icon, and footnotes open hovering over
  the righthand pane instead.”). With Study, the page is three panes: the
  reader’s note and bookmark icons on the left, the text in the middle, and
  what was the Notebook panel on the right, with no close or minimize. The
  lines between them drag. A footnote opens over the left pane, or over the
  right pane where the window has folded the left pane to its icons. This
  replaces the Notebook panel and the notes in the right margin (“The
  margin,” “The Notebook panel”). Built (f74d6e3b); what the build chose is
  the queue's Q294 to Q303.
- **The verse menu's lines** (BVJ, Q149: “let’s have the menu be organized
  with Highlight, Note, and bookmark at the top, as they are shown in the
  preview. Then the next line is Copy and Share, both with their
  sub-options opening in line. Then the dividing line, and the other three
  items.”). Share acts like Copy: pressing it shares nothing, and its
  choices, Share text…, Share image…, and Study’s Print…, open beneath it.
  Add to sheet…, Add to collection…, and Show in Notebook follow the
  dividing line. A finger with Study off keeps its list (Copy, then Share
  text… and Share image…). Built.
- **A printed chapter's text is 12pt** (BVJ, Q158: “I think it’s just a tad
  bigger than it needs to be as the default. 12pt would probably be
  right.”), times the Display tray’s size, in place of the 12.8pt refit to
  Source Sans 3's letter height (“Off the screen”). Built.
- **The passage picker's books run down in columns, Mark under Matthew**
  (BVJ: “Make it columns, with Mark below Matthew.”), and **a phone takes
  the books and the chapters one step at a time** (Q187: “It should not
  display the chapter numbers at first; they should replace the book names
  when a book is selected. Introduction should do the same. Release notes
  can be at the bottom at both stages.”). **Go deeper's sheet and panel put
  Footnotes first** (Q174: “they should swap, with Footnotes tab left, then
  Go deeper to the right.”). Built.
- **Fraunces's wonk is on for page titles and Home's claim, question, and
  name only** (BVJ, Q168, from a mock of variations: “Home claim and
  question: Today / Chapter title and drop numeral: Today, except wonk off.
  / Drop numeral alone: Today, except wonk off. / Glossary pair: Today,
  except wonk off / Page title: today / Section heading: today, except wonk
  off.”; the name's by BVJ's pick of 2026-12-02, Q241, “I like the wonk for
  Q241,” from boards of the page with and without it, so its “&” curls as
  the claim's does). Built.
- **“Ways to read the LIT” leaves Home** (BVJ, Q162: “the Ways to read the
  LIT card has become irrelevant. The Study card takes care of one of the
  options, and chapter view is becoming ‘read’ and read view is
  retiring.”). Home's question is set apart from its claim and given more
  room after it (“there should be a little something else to set it apart.
  Italics or indented or spaced further down, or something. You decide what
  to try and I’ll see if it works at the next checkpoint”). Built further
  down and, from 820px, indented as a reply, which BVJ kept with the
  opening picked from the mockups (2026-12-01, Q162).
- **An introduction's title, and a draft's, sit at the left**, as an
  article's does (Q97, “yes”). **Search and the colophon go in the footer,
  and /app-support has no way in from the site** (BVJ, Q27: “/app-support
  doesn’t need a way in from the site. It’s actually intended for app
  users, and it’s linked in the apps. I suppose we could add a link near
  the bottom of the page on /apps… /search and /colophon can go in the
  footer.”); the link near the foot of /apps is built (f7fe42b9), a line
  of litbible.net's own under the mirror's sections until BVJ had it
  mirrored (2026-12-01; Q284: “yes, and it can be mirrored on the LSC site
  also”): it ends the closing section, its address in full, so the LSC
  site's copy carries it too. A page in no place is in none of the header's menus, so the
  line under the header names it alone (BVJ: “I think you mean that they
  aren’t in the header; that’s correct”).
- **A link that opens a new tab ends in the icon set's new-tab mark** (Q6,
  “yes”), on screen only, as Site 2.0 drew one; punctuation after such a
  link comes before the mark. Built.
- **The header returns on a scroll up, and the Read page's place line stays
  at the top.** BVJ on the header: “There should be a way to have the
  header show quickly, whether it opens down like a tray when the scrolling
  up, or there's a ‘back to top’ button like in the glossary, or something
  else.” On the place line (Q85): “The place line should move with it;
  scripture picker, < and > buttons, magnifying glass, Study [book chapter]
  all need to be accessible as a user scrolls.” Built: on every page but
  Study's own the header comes back, with the line the reader works under
  it (the Read page's place line, the glossary's, and About's); a phone's
  reading page keeps its two bars. A press in that line keeps the header
  as it is, shown or away, so ‹ › step with the line where it was.
- **/read is the Read page with the books** (BVJ, Q169: “The /read page
  should be what opens when someone clicks ‘read’ in the header. But it
  should look like the scripture page, including the places line and
  everything above it in every way, except that where the chapter would be
  displayed … it’s the current books grid. The effect should be that
  picking a book and chapter should appear to just open it in the same
  location, even though the site is actually navigating. My paragraph
  explaining the project and its heading, and the logo can be retired.”).
  Built (516d168a): the header's Read is a link to /read (since 2026-12-02 a
  menu whose first row it is, the page named “Scripture” for “Books”; "Four
  places: the header"), which has a chapter's
  header and place line (“Read / Books,” then ‹ ›, drawn unavailable, and
  Search over the picker's right edge, in the order of 2026-11-29 below;
  **amended** (BVJ, 2026-12-01; Q289, “yes”): Search stands where a chapter's
  does, so it holds still as one is picked, and the arrows still follow the
  passage's words)
  and on a phone its two bars, with the passage picker at
  full size where the chapter and its margins would be. A chapter picked
  is fetched as the reader points at it, so it opens under the same header
  and line where the grid was. The emblem, the heading, and the lede are
  gone. **Amended** (BVJ, 2026-12-01; Q291: “let’s try it”): a chapter
  picked, and /read from a chapter, cross over where the browser draws
  transitions between pages (Chrome, Edge, and Safari; Firefox loads as
  before): the books and the chapter fade at the Settled speed while the
  header, the line, and a phone's bottom bar hold still. Only /read and a
  chapter take part, one chapter to another loads as before, and a reader
  whose device asks for less motion gets none. **The first click fades too**
  (BVJ, 2026-12-02: “On the first click, it didn't look like it faded because
  it just looked like it loaded various pieces. When I went back and then to
  the passage again, then I could see the fade.”): a browser draws a page as
  soon as its styles are in, which on a first visit was before its words, so
  the books faded into an empty page. Now a page opened this way is first drawn
  once its words are read, and /read, while it is idle, fetches what a chapter's
  page needs (nothing for a reader saving data or on a slow line). Built
  (80443731), and **kept as it is** (BVJ, 2026-12-02: “I think the fade is
  better,” then “Yes, keep it”; Q291).
- **/about's sticky line is the glossary's**, back to top included (BVJ:
  “The sticky TOC on the /about page wasn't updated. It should match the
  design of the sticky line on /glossary, including the back to top button
  like on /glossary.”). Built: "About / The LIT ▾ / About this site," the
  glossary's own line over About's four sections, and Back to top floating
  as the glossary's does, in place of the links at the sections' ends.
- **Justify is drawn unavailable where it can't apply, and the words say
  “left aligned”** (BVJ, Q106: “It should be disabled visibly. It’s left
  aligned, not ‘ragged.’”). **The Display tray's group headings are set
  apart from its controls** (Q105: “It’s a bit hard to tell what is a
  heading and what is a control.”). Both built at Checkpoint B (0bccfadc),
  with BDR's notes on the tray (the queue, Q398 and Q401).
- **/apps gets the same overhaul, and the mirror principle with the
  Liberating Scripture Collective changes.** BVJ: “You know what, /apps
  should get the same overhaul. I think most of what it will affect is
  fonts, spacing, and buttons, but there might be more. Analyze it based on
  site-featherboa.md principles and update it to the same fidelity
  standards based on site-featherboa-build.md.” And: “We'll want to update
  the mirror principle with LSC so that it mirrors content and
  page-specific design, but site design elements stay with LSC convention,
  including fonts, buttons, colors, etc.” So the two sites' /apps pages
  share their content and the page's own design, with litbible's copy the
  one LSC takes, while each site keeps its own design elements (fonts,
  buttons, colors). Built (af7be978): the mirrored files read hooks,
  custom properties listed at the head of `apps.css`, which each site
  answers in a stylesheet of its own (litbible's `pages/apps-site.css`,
  with Featherboa's tokens), and each site's page passes the class names
  of its own buttons and tabs (`src/components/apps/CLAUDE.md`, the
  ledger's AP rows). The LSC site answers the hooks before its next copy
  (queue Q274).
- **Everything else the run built as recommended, and everything the
  build settled** (the checkpoint's sections C and D), is approved
  (“Sections C and D from checkpoint A are approved.”).

## Open

- **Fraunces's cut**: BVJ has picked its settings (above). The cut of
  its file, and of a Source Sans 3 file with old-style figures, follows.
- **What else names Inter**, beyond the two settled: the verse image's
  name and address take Source Sans 3 ("Off the screen"), and the margin
  notes' Plain face goes with Playpen Sans ("The reading page"). A search
  of the code when it is built answers it; /apps no longer names it
  (af7be978).
- **Whether Source Sans 3 has the SBLGNT's text-critical signs** ("Sizes,
  space, and the measure"). Its served file has no old-style figures, so
  one that has them is cut (above).
- **What BVJ has still to say** (the queue, whose entries say each): Q441 alone,
  present mode's keys, where BVJ asked “?” and was told the entry was wrong, so
  it stays as built unless BVJ says otherwise. Checkpoint B and BVJ's answers of
  2026-12-02 closed the rest, the crossfade (Q291), “Lead”'s look and icon
  (Q198), the phone banner's button (Q181), Extra large in OpenDyslexic (Q146),
  the account button's tooltip (Q28), and Home's opening (Q162) among them. The
  launch's own are the next entry.
- **The What's New page's words and the launch's**: the entries drafted in
  the build, the launch's announcement and its set times, and Study's
  stage, all decided in Study Desk Phase 6 (above).

When a part is built, its rules go into the area file for its code
(`src/styles/CLAUDE.md` for fonts), and this file keeps the decisions and
their reasons.
