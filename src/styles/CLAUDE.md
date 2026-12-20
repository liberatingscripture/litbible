# Styling, theming and the Display tray

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory. These rules also govern `<style>` blocks in components and layouts.

## Fonts and theming

- **Three faces, one job each** (Featherboa, `SITE-FEATHERBOA.md`, "Type"),
  named by tokens in `tokens.css`: `--font-display` (Fraunces Variable, with
  all four axes: titles, headings, panel and pane titles, at 400 for a page's
  title and 500 for the rest), `--font-text` (Source Sans 3 Variable:
  everything read, its polytonic Greek included), and `--font-control`
  (Atkinson Hyperlegible Next Variable: controls and small labels). **A
  stylesheet names a token, never a family**; `test/featherboa-fonts.test.js`
  allows only the three, `inherit`, a monospace stack, and the Display
  tray's two `!important` stacks. Each stack ends in a fallback face fitted to its
  webfont (`faces.css`), so the swap moves nothing. Fraunces's softness and
  wonk (`--fraunces-heading`, the wonk off) are set once on `body`; the other
  faces ignore the axes. Only a page's title (every `h1` but a chapter's,
  `ScriptureHeader.astro`) and Home's claim, question, and name take
  `--fraunces-title`, which keeps the wonk, and the drop numeral its own
  `--fraunces-numeral` (BVJ, Checkpoint A, Q168, and Q241 for the name;
  print.css follows); the large part of Home's name has `--fraunces-name`
  (the wonk too, and the 40px drawing at every size; Q162). The tray's
  OpenDyslexic and Atkinson still replace all three.
  Margin notes follow the Display face (DI-17). A sheet's Style menu offers
  two of them, the text's and the headings'
  (`src/scripts/desk/sheets/CLAUDE.md`, "A sheet's faces are the site's").
  Every face is served Latin only, save Source Sans 3's Greek, from rules
  written out with their ranges rather than the packages' CSS (see "Greek
  and Hebrew letters").
  /apps names no face: its mirrored files read hooks that
  `pages/apps-site.css` answers with the three tokens
  (`src/components/apps/CLAUDE.md`, "The mirror with the LSC site").
  **Inter, Crimson Text, and the static Fraunces are gone**, with their
  `@fontsource` packages: the fonts test fails a stylesheet that names
  one, a script that names Inter or Crimson Text (a saved file's
  "Fraunces" names the font in the document, not a face of the site's), or
  a package for any of them.
- **Featherboa's tokens are in `tokens.css`**, imported before `global.css`:
  the colors by role (`--color-page`, `--color-text`, `--color-mark`,
  `--color-press`, `--color-own` and `--color-own-tint`, what the reader's
  notes lie on (RP-19), `--color-danger`, the hairline, two tints, the
  float, and `--color-scrim`, the one dim behind every sheet), the ten
  sizes, the spacing steps, the columns, two radii, one
  shadow, and the speeds. **Every text size is one of the ten**, times a
  scale where a page follows the Display tray (`test/featherboa-sizes.test.js`;
  its `NOT_TEXT` names the few sizes that aren't text's, an icon's or a
  field's, its `HOME_RULE` Home's claim, question, name, and the line under it,
  and its letter's last four lines, whose sizes BVJ chose from the
  mockups (Q162, E247, Q460, E317), and its
  `LATER` the one stylesheet that waits,
  the sync's, for the session on the sync (Q135); print keeps its points, as a sheet's
  paper and the screens present mode shows a room keep theirs, `onPaper`
  and `onSlide` in `test/helpers/featherboa-css.mjs`, a sheet's rich
  text and a passage's words among them, in em of the sheet's points).
  Study's own came onto the ten with the rest in the pass at the end of
  Featherboa's Phase 13 (queue Q374). A panel's name is Label, a caption
  Small label, fine print Margin, and a panel's or a card's title Subhead.
  **Every gap,
  padding, and margin is one of the nine steps** (`test/featherboa-spacing.test.js`,
  every stylesheet and component style, Study's own included, but the
  sync's, print, and the tokens themselves): a value nearest its step, a tie to the smaller; a
  margin worked out from a column's or the window's width places a box and
  is no gap, and its `EXEMPT` names the few that are optical (a glyph
  lined up with its text), hide a box, or are a poem's line's own geometry
  (its verse number's gutter and its wrapped lines' hang). The poetry and
  chiasm indents are on the scale since BVJ chose them at Checkpoint A
  (queue Q193). `global.css`'s older names (`--text`, `--page-bg`,
  `--green-text`, `--ink-rgb`, `--surface-raised` and the rest) point at
  them; new code uses the tokens. `test/featherboa-tokens.test.js` holds the
  values to the record, and `test/featherboa-contrast.test.js` works out the
  record's contrast table from them, by day and by night.
  - **A gray is the text at a strength**, never a gray of its own: the
    second ink `rgba(var(--ink-rgb), var(--text-2-alpha))` (secondary
    words), the third `var(--text-3-alpha)` (counts, dates, notes, disabled
    words, placeholders), or full ink. Night sets its own strengths. Tokens
    built on others resolve on `:root`, so **a surface that pins `--ink-rgb`
    for a fixed theme pins the two alphas too** (`.sheet-copy` at the day's
    in `sheet-copy.css`, `.desk-sheet__page` the same in
    `desk-sheet-page.css`, `.present-stage` at the night's in
    `sheet-present.css`).
  - **Space sets things apart first, a hairline second
    (`--color-hairline`), a tint third** (`--color-tint`); no ornament.
    **One shadow, `--shadow-float`, and only on what floats and goes away**
    (menus, popovers, the Display tray, dialogs), with `--color-float` and
    the `--color-float-edge` hairline; night drops it for a lighter float.
    BVJ's one exception is the card in view in Home's row of terms on a
    phone, lifted as it grows into place (Q488; `src/pages/CLAUDE.md`, "The
    front page," rule 5).
    A card or a docked panel takes a hairline, and no button casts a
    shadow.
  - **Motion is four speeds on one curve** (`--ease`): Quick
    (`--dur-quick`) for menus, popovers, and tooltips; Settled for notes,
    panels, and bars; Large for sheets, dialogs, and present mode; leaving
    takes two thirds as long (`--dur-*-out`). A panel opened beside what
    called it, and the tooltip, also rise 4px toward it on a first opening,
    never when one takes another's place (`global.css`, `.lit-panel--rise`;
    MO-02, Q194). **Pointing, pressing,
    selecting, toggles, and chevrons are Instant: no transition at all.**
    Nothing loops, and reduced motion zeroes every duration in
    `global.css`, where **only what declares a transition takes one**:
    `transition-property` starts as `all`, so the short duration alone made
    every change of size or space land a frame late, after the scripts that
    hold the reader's place had measured it. A transition therefore always
    names its properties, never `all`. A script that animates uses the
    same numbers and says which token in a comment (`verse-image.js`).
    `test/featherboa-motion.test.js` holds stylesheets and scripts to this.
  - **LIT Green marks and is never behind words; deep green is only for
    what can be pressed; the cream (`#E1DFD9`) is gone** and the page is
    the paper everywhere. Home has no green band (a launch's, off); its claim
    and question are on a gray one, the strong tint (Q460).
- **Theming (light/dark) is a dual mechanism.** Dark-mode tokens are declared
  twice — `@media (prefers-color-scheme: dark){ :root:not([data-theme="light"]) … }`
  (follow the OS) and `:root[data-theme="dark"] … }` (explicit override) — in
  `tokens.css` and `global.css` and mirrored in a few page stylesheets and
  components; `test/featherboa-css-rules.test.js` fails on a rule written
  only once, on one whose two halves differ, and on a bare media query. The header "Aa" tray (`SiteHeader.astro`, heading
  **"Display"**, the one panel for how the page reads; see "The Display
  tray," below) holds Theme: a 3-state control
  (**Auto / Light / Dark**, Auto being the old System) persisted in `localStorage['lit-theme']`
  (`light`/`dark`; **key absent = Auto**). `Layout.astro` stamps `data-theme`
  on `<html>` in a pre-paint `is:inline` script (beside the font one) and
  mirrors `documentElement.style.colorScheme`, so there's no flash; its inline
  `criticalCSS` carries the same guarded pair so a forced theme wins the first
  paint. No JS → no attribute → OS pref governs. When adding a dark-mode style
  anywhere, use BOTH selectors or the toggle's "force light/dark" states will
  leak. In an Astro-scoped `<style>`, write the root half as
  `:global(:root:not([data-theme="light"])) .x`, so the scoper leaves
  `:root` alone. The bare
  media query is the common slip: three components shipped with it, which gave a
  reader who forces light on a dark OS the dark values under light-mode colors.

## The Display tray

- **The reader font is a Display tray setting too, and works the same way.**
  The tray's Font group, three list rows (**Default / Atkinson /
  OpenDyslexic**, each a `role="radio"` and named in the font it selects so
  the list previews itself), writes
  `data-font` on `<html>` (`dyslexic` | `atkinson`; **attribute absent =
  default fonts**) and persists to `localStorage['lit-font']`, with a pre-paint
  `is:inline` script in `Layout.astro` to avoid a flash. Two audiences, not one:
  OpenDyslexic anchors letter shapes for dyslexic readers, Atkinson
  Hyperlegible disambiguates confusable characters for low-vision readers.
  Three rules:
  1. The pre-paint script **also reads the retired boolean
     `localStorage['dyslexic-font']`** as a fallback, so readers who enabled
     OpenDyslexic before the three-way control shipped aren't reset. The tray
     deletes that key on any font change. Don't drop the fallback.
  2. Each `html[data-font=…]` rule overrides `font-family` on `*` with
     `!important`, so **the tray's own preview labels carry `!important` too**,
     and a `.font-tray__faces` prefix, since the override's (0,1,1) beats a
     lone class even then; otherwise the list renders entirely in the active
     font and previews nothing.
  3. The width compensations are scoped to `[data-font="dyslexic"]` **only**.
     OpenDyslexic is far wider than Source Sans 3; Atkinson is not, and must not
     inherit them. They live in `home.css` (the claim, the question, the
     name, and "I've got more questions…" follow their column's width
     sooner, the pairs take wider columns and, stacked without the script,
     their unseen right side for their words, their titles following the
     pair's width under a 350px window (on the reader's row of cards, the
     card's width, sooner), and a button's words may wrap; in
     every face the claim and the question follow it on a phone, where
     their longest words don't fit), `global.css` (the reader panels'
     chip buttons' side padding, and the Display tray, 360px rather than
     300px), `header.css` (the full header from 900px
     rather than 700px, the phone title's scale, the magnifier moving into
     the menu sheet under 380px and "Menu"'s icon leaving under 430px, and
     the phone bar's edges and gaps given up under 375px, its Previous,
     Search, and Next showing their icons alone under 360px),
     `picker.css` (the passage picker's book cells, and its panel at 60rem
     rather than 50rem), `reading-page.css` (under 360px at Extra large, a
     chapter's column gives up 12px of each side, so a verse number and
     its first word, which share a line, fit: "10 Straightaway,ᵐ," Mark
     1:10), `pages/glossary.css` (an entry's title follows
     the window's width, since "acknowledgement" outgrew a 320px phone's
     column), `pages/article.css` (an article's title follows it too,
     at 10vw, since “Faithfulness” outgrew a 390px phone's), and the same
     for a few pages' own: `pages/translation-commitments.css` (its title,
     9vw, and 13vw in every face, for a 320px phone), `pages/unsubscribe.css`
     (its title), `pages/liberating-scripture-collective.css` (the mark over
     its name under 900px, a button's words wrapping),
     `pages/release-notes.css` (a month's count under it),
     `pages/about.css` and `pages/license.css` (a question's padding and the
     gap before its caret under 360px, Q478), `pages/account.css` (a
     button's words wrapping inside it, as “Sign in with a passkey” must
     at 320px), and
     `pages/apps-site.css` (the hero's title, a button's words). Prefer
     **buying back space over shrinking type** — an accessibility font is the
     last thing that should be made smaller. The header keeps the menu button
     until 900px rather than compressing the places; the hero scroll's
     interior is widened before its type is eased; only the phone-width
     header title, where there is genuinely no space left, scales down. (The
     footer's email field gives up its own width in every font, so it needs
     no rule of OpenDyslexic's.)
     The one shared mechanism is the **callout CTA**: the clamp that keeps it
     inside the viewport applies to every font, and only its `--cta-overhang`
     value is per-font. Don't re-scope it to dyslexic — it overflows in all
     three.
  4. **A word wider than its column can't be centred** — the line box pins to
     the content edge and the word spills right, and text overflow adds to
     `scrollWidth` without widening any element's box. This has bitten three
     places on the home page alone (`.title-large`, the hero quote, the
     retired menu overlay's "Commitments"), always as "the text looks
     pushed right" plus unexplained horizontal scroll. When hunting it, **bisect by hiding
     sections** — an element-by-element scan for overflowing boxes finds
     nothing, and `position: fixed` overlays report as false positives.
     Fix by giving the word room, not by breaking it: `overflow-wrap` and
     hyphenation split words, which is the opposite of what dyslexic readers
     need. **The one exception is a run that is not a word**: a raw web
     address in a footnote has no break point and no room to give, and it
     scrolled Chapter View sideways on a phone (Matthew 5, 1 Corinthians 14,
     John 11, Romans 1). `.footnotes .fn-body` (`[slug].astro`) and
     `.lit-panel__body` (`global.css`) carry `overflow-wrap: anywhere`, which
     breaks a run only after every hyphen and space has been used and only
     when it cannot fit a line by itself. Never `word-break: break-all` or
     hyphenation, and don't carry the rule to a page's body text.
- **The menu is one sheet rising from the window's foot** (Featherboa,
  "The phone" and "The menu"; `header.css`, "The menu sheet"), whatever
  the width or the input, so it looks the same everywhere: a modal
  `<dialog>` no wider than the text column (`--col-text`), a float (its own
  surface, edge, top corners, and the one shadow) over the page dimmed by
  `--color-scrim` (40% black), rising at the Large speed and leaving at two
  thirds of it (`@starting-style` and `allow-discrete`, so a browser
  without them simply shows and hides it). **The phone's other sheets are
  its family** (`src/scripts/CLAUDE.md`, "The phone's sheets and the
  tablet's panel"): the passage picker's, a verse's, a footnote's, and Go
  deeper's rise the same way over the same dim (a modal one's
  `::backdrop`, or `.sheet-scrim` under one that isn't, which takes no
  taps), and each of them, as the menu sheet does, carries `.sheet-handle`
  (`global.css`), which a finger drags down to close it (Q175).
  Its groups are the places (`src/lib/places.mjs`),
  in two columns, a third for Study only with `html[data-desk]` from 1100px.
  It replaced the menu overlay (a side tray on a computer from BVJ's call
  of 2026-11-04, full screen on a touch screen).
- **Nothing that opens covers the header** (BVJ, 2026-12-02; the rule and
  its one module are in `src/scripts/CLAUDE.md`, “Windows keep to the
  screen”). So the layers, from the page up, are: what Study draws in the
  margin (790 to 900), a plain line 920, the undo bar 950, a float window
  955, Study's menus and Print box 958, the tour's card 960, a panel 1100
  (its flyout 1110), **the line that stays and Study's title row 1120, the
  header 1130** (its menus, its search, and the Display tray are inside
  it), the search's two windows 1150, a phone's sheet 1190 over its dim
  (1189), the tooltip 1200, the skip link 9999, present mode 10000. A modal
  dialog is in the top layer, over them all, and keeps to its room. A new
  `z-index` takes its place in that order (`header.css` lists the upper
  half). **A panel that scrolls inside itself keeps its name and × at its
  top** (`.lit-panel__header`, sticky; `global.css`): the header carries the
  panel's own padding above and beside it, since Chrome's sticky counts the
  scroller's padding (a negative margin sits 12px low), and nothing then
  shows beside it, a field's focus ring included, as the rest goes under.
- **Text size, line spacing, Justify, the theme, verse numbers, footnote
  letters and key terms are the rest of the Display tray**, and follow the
  font's pattern exactly: an attribute on `<html>` stamped before first paint
  by `Layout.astro`, absent for the default, mirrored to one `localStorage`
  key each (`data-size` sm | lg | xl in `lit-size`; `data-leading` roomy in
  `lit-leading`; `data-justify` on in `lit-justify`; `data-vn` off in
  `lit-verse-numbers` (rule 6); `data-fn`
  off in `lit-fn-letters`; `data-terms` off in `lit-terms`, the term lens's
  switch). `TRAY_SETTINGS` in `src/lib/display-tray.mjs`, which draws the
  tray (`src/scripts/display-tray.js` runs it), lists each with the older
  keys a change removes. **What it holds** (Featherboa's Phase 4;
  `SITE-FEATHERBOA.md`, "Display"): Font, Size (four steps, dots between a
  small and a large A), Line spacing, Justify, Theme ("Auto," "Light,"
  "Dark"), and on a chapter's page View ("Verse and chapter numbers,"
  "Footnote letters," "Key terms," and where Study runs "Your
  marks," which `desk/note-settings.js` adds), then Keyboard at its foot:
  the keyboard shortcuts' switch and "The keys," a `<details>` closed on
  every page whose ▾ turns while open, as the header's menus' do (BVJ,
  2026-12-10; Q492), which a phone's tray leaves out (`offersShortcuts`, by
  the device, never the window's width; Q491). **The tray is every setting
  the site has but a sheet's paper** (More's Paper): All settings, the page
  its foot opened, retired with nothing left on it (Q492), so a new setting
  goes in the tray or beside what it sets, never on a page of its own.
  Every control is
  the kit's: a face a `kit-row`, a row of choices a `kit-choices` of
  `kit-tab`s (`role="radio"` in a `role="radiogroup"`, one Tab stop, the
  arrows, Home and End inside), a switch a `kit-switch`. "Show the
  Notebook" and "Reset widths" are gone; each draggable line's menu keeps
  its own reset (`src/scripts/desk/CLAUDE.md`, rule 4). **Justify shows
  where the LIT text is** (a chapter, /study) and justifies and hyphenates
  the prose (`reading-page.css`, and Study's LIT tabs in `desk.css`),
  leaving poetry alone, the two accessibility faces left aligned, and a line
  under about 45 characters (22em) left aligned. There is **one panel**: every
  "Aa" (a `data-font-toggle`, the header's two) opens this same tray, which
  opens upward when there is no room below. **How it draws a group and a
  choice** (BVJ, 2026-12-01, Q398 to Q401, from BDR's notes; `global.css`):
  - **Each group is set off from the one before by a hairline with
    `--space-3` above and below it**; Justify stays inside Line spacing's
    group, with no line between. The legends keep the menu sheet's look;
    "Font," over a stack of rows its own size, has `--space-3` under it, so
    it isn't one more of its options (Q400: "a little more space under it
    before the options"). **No line of words explains a switch** (Q398:
    "remove the two descriptions that are added under the toggles"); the
    help page does, and Keyboard's keys are folded under its switch.
  - **A chosen choice is a fill, a heavier weight, and a check, never an
    underline** (an underline reads as a line setting groups apart). Line
    spacing and Theme are the kit's outlined row ("The kit," below), as
    wide as the tray. A face's chosen row keeps the kit row's fill and gets
    the check at its end. Size's chosen dot is filled and bordered in deep
    green (`--color-press`; Q399).
  - **Justify is drawn unavailable where it can't apply** (the two
    accessibility faces; a text column under 22em, measured in em of
    its own size as the container query counts it; no such column on
    the page blocks nothing): `aria-disabled="true"`, its stored state
    kept, presses ignored, and a line under it (`.font-tray__reason`,
    `aria-describedby` only while unavailable) saying "Atkinson is always
    left aligned.", "OpenDyslexic is always left aligned.", or "Left
    aligned at this width." The words and the rule are `justifyBlocked`
    in `display-tray.mjs`; the script recomputes when the tray opens, a
    face is chosen, and the window resizes. Six rules:
  1. **They reach every page of running text, and what a thing is decides
     how far** (BVJ, 2026-11-12, for preference and for accessibility; before
     then only the scripture pages and article bodies followed). Three scales, each a custom property on
     `<html>` in `global.css`. Every rule multiplies its own default by one
     of them, or adds the line-spacing extra, so Medium and Normal change
     nothing anywhere:
     - **`--reading-scale`** (16 / 18 / 20 / 23px at the 18px body size) and
       **`--reading-leading-extra`** (what "Roomy" adds) are for words a
       reader reads: the chapters (every one a page reads on into), book intros, article pages,
       the glossary, /search's results, the release notes, About, Privacy,
       Translation Commitments, the Collective's page, /license, the
       colophon, What's New, the account pages,
       and the three panels of text (a footnote's popover, a key term's
       card, a reference preview). The extra goes on every block
       that can wrap; a title, a one-line label and a button keep their line.
     - **`--heading-scale`** is the same scale for a page's title, except on
       a phone (640px and under), where a title never grows past its own
       size. It is the largest type on its page and can't break a word, so
       "Thessalonians" or "Commitments" a step larger is wider than the
       screen. A heading of short fixed words ("Footnotes", "Chapter 3")
       takes `--reading-scale`.
     - **`--control-scale`** is the gentler one for controls whose words sit
       on one line in a fixed width: the verse menu and the selection
       panel. It
       never shrinks a control (Small leaves it alone) and stops at the Large
       step, since the full Extra large step pushes a label out of its tile.
       **On a phone (640px and under) it stays 1**: the sheets' two-button
       rows and the picker's grid are fitted to the screen there, and the
       larger label cost each a row when measured. What holds such a label
       grows by the same factor (the picker's panel and tile floors, the
       toolbar's width floors, a panel's width).

     **Left to browser zoom, on purpose**: the header and its menus, the
     footer, the Display tray, tooltips, buttons and form fields, the place
     line, and the passage picker, whose controls are the kit's at the
     kit's sizes (`src/components/CLAUDE.md`), and so /read, which is those
     two alone since BVJ's Q169. So are the designed pages of short display type:
     home, /courses, /support, the contact forms, the podcast page,
     the articles index, and /apps, which is mirrored with the LSC site.

     **A floating panel takes the size from `--panel-scale`**, not by
     inheritance, because it hangs off `<body>` outside every column:
     `.lit-panel` sets it to 1, `.lit-panel--menu` to `--control-scale`, and
     `.lit-panel--footnote` (the three panels of text) to `--reading-scale`.
     Every size in a panel multiplies by it, and `lit-panel.js` reads the
     panel's width back from its `max-width` (`panelMaxWidth`) instead of
     keeping its own 380.

     **Making a page follow**: give its outermost content element
     `font-size: calc(1em * var(--reading-scale, 1))`, wrap each rem, px or
     `clamp()` size (`calc(1.3rem * var(--reading-scale, 1))`), and leave
     each em size alone, since it now inherits the scale. **Once, never
     twice**: the glossary's entries once sat in a `.wrap` inside another
     `.wrap`, both scaled, and took the size twice (29px for 23). A button inside a scaled element undoes it
     (`calc(1em / var(--reading-scale, 1))`), and a mark keeps its size (the
     Collective's lockup). **Then check OpenDyslexic at Extra large at 320
     and 375px**, the case that breaks: a long word leaves the screen, and
     no element's box shows it (rule 4 of the font's list, above), so scan
     the text itself (a `Range` over each text node, its rects against the
     window's width).

     **The Study Desk follows the size whole**, its own words and controls
     included, through a variable set from `--reading-scale` only where it
     applies: what the /sheets page still draws, a phone's shared sheet
     and the presenter view (`--sheet-ui`, E101), and Study's panes, the
     Notebook panel beside a chapter, and the rows the
     desk adds to /search's results (`--desk-ui`, E109 and E110, with
     `--desk-leading` for line spacing, which /sheets does not follow). The
     rules are in `src/scripts/desk/sheets/CLAUDE.md` and
     `src/scripts/desk/CLAUDE.md`; a size added to `desk.css` or
     `desk-greek.css` in rem, or as a size token, multiplies by one of
     them, and a block of text there adds
     `--desk-leading` to its line height. The public glossary and an article take the reading
     size on one column (`pages/glossary.css`, `pages/article.css`), as the
     Read page does.
  2. **Size goes on the same element as the column's width**, so the width
     (in `--ch`, an em fraction) grows with the text and a line keeps its
     length in characters. Putting the size on the paragraphs instead would
     shorten the line at every step up. An article's
     column (`.article__card`, `pages/article.css`) has the width and
     the body inside it the size, so the column's `--reading-width` is the
     text face's own at that size.
  3. **Read View used to keep its own three settings** (`lit_rm_fontSize`,
     `lit_rm_lineHeight`, `lit_rm_markers`). The pre-paint script still reads
     the first two as fallbacks and the tray deletes each on change, the same
     arrangement as `dyslexic-font`. Don't drop those two. Its numbers
     (`lit_rm_markers`, and `lit-read-numbers` after it) no longer carry
     over (rule 6). Focus mode retired with Read View, and `lit_rm_focus`
     with it (WB-42).
  4. **A hidden verse number or footnote letter on a chapter's page is still a
     control and a scroll target** (the verse menu's button, `#v16`, a
     footnote's backlink), so it is clipped rather than removed, stays in the
     tab order, and reappears while it has keyboard focus. The no-break space
     after a number is wrapped in `.vn-gap` at render (`markVerseGap` in
     `chapter-html.ts`) so it can hide too; left alone it doubles the gap
     before every verse. Turning numbers off hides the chapters' headings
     the same way (rule 6).
  5. **Scripture pages pass `scriptureControls`** down through the layouts:
     `"study"` from a chapter page with text. Other
     pages don't show the "View" group at all, /study included: each LIT
     tab there has its own four switches, View in its More
     (`desk/lit-show.js`, E108), which mark up that tab alone. **These three attributes on
     `<html>` are the chapter page's and never reach a LIT pane**: the rules
     keyed on them in `global.css` leave out a text that carries
     `data-own-marks`, as each chapter in a LIT pane does, and `desk.css`
     hides the same things by the pane's own attributes
     (`.desk-lit[data-vn="off"]`). A new rule keyed on the page's switch
     needs the same `:not([data-own-marks])`.
  6. **Verse numbers were one setting per view** (owner, 2026-09-30) until
     Read View retired into the chapter's page (Featherboa's Phase 4). Now
     the page reads `lit-verse-numbers` alone (stored only when off). Read
     View's own (`lit-read-numbers`, and `lit_rm_markers` before it)
     carried over until BVJ dropped them at Checkpoint A
     (`SITE-FEATHERBOA-BUILD.md`, Q89): a reader who hid numbers to read a
     whole book had them hidden on every chapter's page, where (rule 4) a
     hidden number is a 1px box a finger can't tap, so the verse menu
     vanished from touch screens with nothing saying why. Such a reader now
     sees numbers and turns them off once; the old values a browser holds
     are left, and nothing reads them.
     **Chapter headings follow the numbers wherever chapters run together**
     (BVJ, 2026-11-05; STUDY-DESK-FIXES.md E29; WB-24 to WB-26): the
     reading page and Study's LIT tab, where numbers off means one unbroken
     text. Both hide a heading the way rule 4 hides a number
     (`reading-page.css`, `desk.css`): out of the flow, adding no height,
     still a heading and a focus stop (the page's Go deeper; in a tab, the
     heading itself, which the way on focuses), shown over its chapter's
     first line while focused. Go deeper hides with its heading.
  Changing any of these reflows the page, so the tray pins the block at the
  reading line and scrolls it back (`keepReadingPlace`, in
  `src/scripts/keep-reading-place.js`, which the Study Desk's panel uses
  too), and lets that one scroll through without closing itself
  (`isHoldingPlace`), nor the one that holds the line when a chapter comes
  in above (`read-on.js`, announced first by `lit:read-on`): a smaller size
  near a chapter's top brings one, since the hold's scroll up reads as the
  reader nearing the top. A change of face reflows twice, with the attribute and
  again as the face's files arrive, so its hold puts the line back each time
  until the fonts have loaded (the `fonts` option), unless the reader
  scrolls or presses a key meanwhile.

## Text columns and `--ch`

- **Text columns are sized with `--ch`, never the `ch` unit.** `ch` is the "0"
  advance of *whichever font is currently painting*, so every column here was one
  width under the metric-matched fallback face and another once the webfont
  arrived: the box resized and, being `margin: 0 auto`, re-centred, sliding the
  whole text block sideways mid-load (**0.256 CLS on scripture pages**, the
  site's worst Core Web Vital). `--ch` in `tokens.css` is an em fraction of the
  text face's "0" (Source Sans 3's is 0.497em), re-declared under
  `html[data-font="dyslexic"]` and `[data-font="atkinson"]`;
  because `Layout.astro` stamps `data-font` **before first paint**, the width is
  settled from the first frame and no font swap can move it. Write
  `calc(72 * var(--ch))` (still reads as "72 characters"). Beside it,
  **`--char`** is the face's average character, spaces included (measured
  over John 1), the unit a line's length in characters is counted in.
  `CH` and `CHAR` in `src/lib/desk-margin.mjs` restate the three faces' `--ch`
  and `--char` values (`FIRST_PAINT.ch` and `.char`; `.col` restates the
  `--col-*` widths), and `test/desk-margin.test.js` holds them together.
  Two shared widths:
  **`--reading-width`** for long-form reading (a chapter, intros, article
  bodies, the glossary, Home's letter), the text column itself, so a
  surface with side padding adds it on top. Featherboa's column ("Sizes,
  space, and the measure") is 660px (`--col-text`) held between 45 and 75
  `--char` a line, so a larger size or a wider face shortens the count and
  the bounds hold it. **Where Study runs, every page keeps that
  column**: a chapter's, the Notebook open or closed (Phase 5; the
  pre-paint placement restates it as `openingColumn`, `desk-margin.mjs`),
  where only widths the reader dragged count in `--ch` (`--desk-measure` ×
  `--ch`, `global.css`), and a column wider than 660 that gives way for
  the Notebook, drawn the same way (`giveWay`; Q146), and the pages Study
  draws nothing beside (intros,
  articles, the glossary with its margin, Home), which had the desk's 52
  from E124 until Checkpoint A; /desk's LIT tabs kept it until Phase 9b2
  gave them the Read page's column (`.desk-lit__text`, `desk.css`), and
  `--reading-measure` went with it. The drag
  is held to 45 to 75 of the face's characters (`measureRange`; SZ-17):
  37.8 to 62.8 `--ch` in Source Sans 3, 30.8 to 51.3 in Atkinson, and 66.3
  to 110.4 in OpenDyslexic, whose 45 characters are wider than 660px, so it
  opens at its narrowest. The article card is sized from `--reading-width` as
  well (`--article-width` on the article page), so the card's edges follow
  the text. The other width is **`--content-width`** (72 × `--ch`) for the
  pages around it (/search, About, courses, commitments; /read is the
  passage picker's 60rem). Both are
  declared on `:root` and resolve their em against the element that uses
  them, so size a column where its text size is set (see the Display tray
  rules above). Two things to know before touching `--ch`:
  1. The values are **text-face figures**. A column set in Fraunces needs
     its own number, not this token.
  2. `--ch` is per-font rather than one constant because the accessibility fonts
     have **no metric-matched fallback** (both stacks end at plain `sans-serif`),
     which gave them the site's largest swings — ~10% for OpenDyslexic, ~16% for
     Atkinson. Pinning per font also preserves each reader's existing measure,
     notably OpenDyslexic's markedly shorter line: switching those readers to one
     shared width would have lengthened their line by ~26%, the opposite of the
     "buy back space" rule above.
- **A chapter's column keeps its 320 margin from an 1100px window** (SZ-13,
  SZ-20; `ScriptureLayout.astro`). From a 1200px page the 220 quiet side,
  the text and the 320 margin are centered together; narrower, the quiet
  side gives way: the text's left edge is the smaller of the centered
  three's and the page less the margin and the text, the column's box never
  nearer the page's left edge than 38px (`FIRST_PAINT.keepLeft`, room for
  a footnote's Pin), so OpenDyslexic at Large and Extra large,
  whose 45 characters are wider than 660, gives up some of the margin near
  1100 instead. **With Study's three panes** (`src/scripts/desk/CLAUDE.md`,
  rule 3) the quiet side is the left pane, the text's own margin, holding
  the reader's note circles and bookmark lanes (`paneIcons`,
  `desk-notes.mjs`); the desk's placements keep it 70px (`KEEP_LEFT`, its
  icons), and a window that leaves less floats the Notebook. The breakpoint is the window's width as the
  media query reads it, scrollbar included, and it is a jump: under 1100 the
  column centers, as on a tablet, whose notes and footnotes are a panel over
  the right edge (the record's table). An introduction keeps Phase 4's
  placement (the margin gives way first, then the column centers), as
  articles do from 1100px, since nothing is drawn in their margin yet.
  **The glossary takes the chapter's rule** (`pages/glossary.css`), because
  "Where it appears" is drawn in its margin; from 1200px its rail of entries
  stands in the quiet side, and the text where the rule puts it
  (`src/components/CLAUDE.md`, "The rail of what is on the page").
  `openingColumn` and
  `FIRST_PAINT.computer` (`desk-margin.mjs`) restate the chapter's rule for the pre-paint script, which asks
  `matchMedia` the same query; `test/desk-margin.test.js` holds them to it.
- **A phone's text has 24px at each side** (SZ-18; `SITE-FEATHERBOA.md`,
  the table under "Three columns"), from 360px to 699px: a chapter's and an
  introduction's `.scripture-main` (`ScriptureLayout.astro`), the
  glossary's `.gloss-col`, and an article's column. Under 360px those
  three keep their narrower sides (16 on the Read page, 4 there in
  OpenDyslexic at Extra large; 12 on the glossary and an article), so a
  verse's first word, which shares an unbreakable line with its number,
  keeps its room (queue Q179). Every page on `--gutter` (global.css: Home,
  the articles index) and the pages Phase 7 drew at 24 (About and the
  pages like it) have 24 at every phone width. In OpenDyslexic at Extra large a few words are
  wider than 312px (“hardship/evil/harm,” 334): from 360 they run into the
  right side's 24 and stay on the screen.
- **What the margin holds is one width** (Featherboa's Phase 5):
  `calc(var(--col-margin) - var(--space-5))`, 296px, `--space-5` right of
  the text. A margin note (`NOTE_WIDTH`, `desk-notes.mjs`), a note's circle
  popover, the margin footnote (`margin-footnote.js`), the glossary's "Where
  it appears," and an article's footnotes all take it, narrower only where
  the window holds less: on a chapter, from an 1100px window at the default
  face, a footnote gets at least 280 with the Notebook closed (the window's
  16px edge taken) and 256 beside the floating Notebook's tab (the column
  moved 16px for it), so it opens in the margin and the notes draw whole.
  **On Study's three panes a footnote opens over the left pane** instead,
  its right edge 24px left of the text (`leftSpot`, `margin-footnote.js`),
  where that holds 240 (from about a 1320px page in the default face; its
  icons lie under it), and else right of the text, over the Notebook; a
  note's circle popover does the same (`panePopover`). A new thing in the
  margin takes the one width too. The glossary's note narrows
  exactly: its entries' section is a size container, and the note's width
  is the smaller of 296 and the room left of the window's 16px edge, worked
  out from the column's own formula in `cqw` (the text's width is passed in
  as a registered `<length>`, `--gloss-rw`, since the note's em is smaller
  than the column's), so 280 near 1100 and narrower in OpenDyslexic at Large
  and Extra large.

## Greek and Hebrew letters

- **Greek and Hebrew letters come from faces registered by character
  range** (`src/styles/greek-hebrew-fonts.css`, Study Desk C27; the owner
  picked the faces 2026-10-05). Every site font loads Latin only, save Source
  Sans 3's own polytonic Greek (`faces.css`), so each rule there puts a Greek
  or Hebrew file under an existing family name, the way the ⟦ ⟧ patch does,
  and no font stack anywhere changes. In the text face Greek is Source Sans
  3's own (Atkinson and OpenDyslexic, which have none, take it too), and
  Hebrew is Noto Sans Hebrew. In Fraunces both come from Cardo. A file
  loads only on a page with its
  letters; `test/featherboa-fonts.test.js` checks that every face that sets
  text reaches both scripts at weights its Latin has. The file's header
  carries four rules, each learned by breaking it; the two that bite:
  1. **Copy the descriptors of a face the family already has.** A browser
     joins faces of one family by range only when weight and style match
     exactly, so a rule at a weight the family doesn't declare is never
     reached, or worse, catches text at that weight and drops its Latin. (A
     Hebrew rule at `100 900` under Inter, whose faces are 400 to 700, was
     never used, and Crimson's 600 skipped Cardo's 700.)
  2. **Write the ranges out; never import Fontsource's per-subset CSS** for
     this. Those files carry no `unicode-range`, so they claim every
     character and load on every page. Their Hebrew range also claims a
     hyphen and some combining marks Latin text shares, which are left out.
  Check a change with `CSS.getPlatformFontsForNode` over the DevTools
  protocol, on a built `dist/`: it names the file that drew each character.
  Printing needs `Emulation.setEmulatedMedia` set to print and the fonts left
  to load before `Page.printToPDF`. Otherwise headless Chrome prints the
  weights and styles the screen hadn't loaded in their stand-ins, which
  looks like a failure.

## Brand colors, the emblem, and the LSC mark

- **The greens, by role.** `--green` (#209D50, LIT Green, `--color-mark`)
  is a mark: the emblem, the chapter numeral, "you are here," a launch's band
  on the front page, and non-button icon accents. It is never behind words
  (`SITE-FEATHERBOA.md`, "Color"); no band of it is left but a launch's,
  which is off (`index.astro`'s `LAUNCH_BAND`). `--green-deep`
  (#0F6B33, Deep Green) is no button's fill since the kit: the filled
  button is `--color-press` under `--color-on-press` words, deep green
  under white by day (6.6:1) and the night's press green under dark words.
  What still takes `--green-deep`, fixed in both themes, is a mark that
  isn't a control: a sheet's meter. (/sheets' last button of its own, the
  phone's "Copy link," became the kit's in Phase 11f.)
  `--green-text` and `--link` are `--color-press`: deep green by day and
  #4DD383 by night, for text and links, never a fill under white words,
  which fail on it at night.
  **Keyboard focus rings are `--focus-ring`**, never a green written
  directly: `--color-press`, 2px (`--focus-width`), 2px off the control
  (`--focus-offset`). A focus indicator needs 3:1 against its surface: the
  ring is 6.3:1 on the page by day and 9.7:1 at night, where LIT Green
  manages 3.35:1 and translucent rings 1.4 to 2.0:1, so none is written by
  hand. **One rule draws it** (KT-07): global.css's `:focus-visible`, from
  the three tokens. A control never draws its own ring; the one exception
  is a row that fills a scrolling list or menu edge to edge, whose ring is
  drawn 2px inside it (`outline-offset: -2px`) because an outside one is
  clipped, a margin note's row (`.desk-note__hit`, which its card clips)
  among them. `test/featherboa-kit.test.js` ("focus is the one ring") holds
  every `:focus` rule to this, and its `OWN_RINGS` names any ring drawn in
  another color on purpose: none since the Display tray's controls became
  the kit's (Featherboa's Phase 4). Don't kill a ring
  with `outline: none` on `:focus-visible` either: `/support`,
  `/liberating-scripture-collective`, the about TOC, and the launch
  popover's close button all did, which left keyboard users a 1px lift or
  nothing at all.
- **The site emblem ships as two SVG variants**, `public/images/lit-logo-2026.svg`
  (plain) and `lit-logo-2026-ring.svg` (with a `--green` band). Same glyph, same
  `#FAFAF8` disc — the disc is deliberately the `--surface-raised` token, so on
  the `bg="white"` pages (`/apps`, `/glossary`) the plain variant's disc
  disappears into the page and the mark loses its containment. **That's why every
  on-page use takes the ringed variant**, including the OG cards (which no longer
  draw a ring of their own — `build-og-images.mjs` composites the ringed asset at
  its full outer diameter). The band runs *outside* the disc rather than being
  stroked into it, so both variants keep an identical glyph-to-disc ratio
  (0.84422); if you resize one, preserve that. The plain variant is for contexts
  that supply their own frame or need every pixel at tiny sizes — the band
  degrades to a hairline below ~24px, which is why the **tab favicons use plain
  and the touch/manifest icons use ringed**. `lit-logo-2026-ring.png` (1000×1000)
  is the raster fallback for the default `ogImage` only. Every icon is generated
  from these two SVGs by `npm run build:favicons` — never hand-edit
  `public/favicon.*`, `apple-touch-icon.png`, or `web-app-manifest-*.png`, or the
  set drifts from the source. The retired emblem and its icon
  set are archived in `_source-images/retired-emblem-2024/`.
  The manifests are hand-maintained (the script writes the icons, not the
  files), and there are two. **`public/site.webmanifest` says `"display":
  "browser"` on purpose** (owner, 2026-09-28): a home-screen icon opens the
  site in the browser, and no browser offers to install the website as an app
  beside the real iOS and Android apps (`standalone` is what made it
  installable). Don't set it back. **On a computer the page's link becomes
  `public/app.webmanifest`** (E225; BVJ, 2026-11-22), whose `standalone`
  lets Chrome and Edge offer the whole site as an app from the address bar,
  opening at Home, with nothing added to the page:
  `src/scripts/install-offer.js` swaps the link after load by Study's own
  test (`isAppPlatform`), so a phone or tablet never sees it. Its one
  shortcut, “Study” (`/study/`), puts Study in the installed app's icon
  menu (Q393), so it goes if Study's opening is ever reverted. The two share
  their icons and theme color; `test/install-offer.test.js` holds both
  files, the swap, the shortcut, and “browser.”
- **The LSC brand mark is a different mark, mirrored from
  liberatingscripture.org.** Don't confuse it with the site emblem above: that
  one is LIT's, this one is the *organization's*. The Liberating Scripture
  Collective's dove appears on two pages here —
  `/liberating-scripture-collective` (hero lockup) and `/support` (donate
  band) — via `src/components/LscMark.astro`
  + `src/lib/lsc-mark.mjs`, both copied verbatim from the LSC repo, which owns
  the mark. **When it changes there, re-copy both files.** Nothing is generated
  on this side; LSC's repo carries the build script for its favicon/OG forms,
  and `build:favicons` here has nothing to do with it.
  Both marks sit on a disc, but they solve the light/dark problem in opposite
  ways, so don't cross the wires: the LIT emblem's disc is a *fixed* `#FAFAF8`
  (hence the ringed variant, so it stays contained on near-white pages), while
  the LSC dove's is an *inverted coin* — the disc opposes the surface and the
  dove opposes the disc, driven by `--lsc-mark-disc` / `--lsc-mark-bird` in
  `global.css` (declared in all three blocks, per the dual-mechanism rule
  above). A surface that is a fixed darkness in **both** themes must pin its own
  pair locally or the mark disappears into its own background in one theme —
  a fixed band does exactly that.
  Inline SVG is load-bearing here: an `<img src>` to an external SVG can't read
  these custom properties at all.

## Focus rings and field borders

- **The focus ring pins on fixed surfaces the same way the dove does.** An
  outline is drawn *outside* its element, on the parent's surface, so what
  decides its contrast is whatever the control sits on, never the control's own
  fill. `--focus-ring` follows the theme, which is right on every themed
  surface; a surface that is a **fixed colour in both themes** has to pin its
  own value, in the same rule that sets its background where it can. The rule
  is **pin where focusable controls sit directly on the fixed surface**, and
  nowhere broader: a pin inherits, so pinning `body.bg-green` would push ink
  into the home page's themed sections and footer, where it fails in dark mode.
  That's why the green header pins on `.site-header__inner` (the font tray
  shares its `<header>` with a surface of its own, the header's menus,
  floats of their own, take the theme's ring back in `header.css`, and the
  menu sheet is drawn after the header, outside the pin). Measured with the
  WCAG 2 formula:

  | Surface | Pinned where | Ring | Contrast |
  |---|---|---|---|
  | LIT Green header bar (`body.bg-green`, no page uses it since Phase 7) | `global.css`, on `.site-header__inner` | `--ink` | 4.58:1 |
  | Skip link, which paints over that header from `<body>` | `global.css` | `--ink` | 4.58:1 |
  | `.sheet-copy`, the white paper a phone's shared sheet shows (BA83) | `sheet-copy.css` | `#0f6b33` (Deep Green) | 6.6:1 |
  | `.desk-sheet__page`, a sheet's white page in Study (Phase 11a) | `desk-sheet-page.css` | `#0f6b33` (Deep Green) | 6.6:1 |

  The default ring fails on LIT Green, which is why ink is the pin there. No
  ink or Deep Green surface holds a control today: every such fill in `src/`
  is a button or CTA itself, whose ring lands on its parent. If one is
  added, use LSC's measured values: on ink, `--green` (4.58:1); on
  `--green-deep`, the paper (6.3:1; plain green there is 1.89:1).
  **Phase 1 moved the other
  green bands to the page or a tint** (the articles header and hero,
  `/courses`' updates, `/read`'s license band, the podcast page's section)
  and took their pins away with them: a pin left on a themed surface fails
  at night. LSC defines the same token (its PR #79). The mirrored `/apps`
  files draw no ring; they take each site's global `:focus-visible`, and
  set `--focus-ring` to white only on the season bands (the callouts and
  the carousel), where both sites' rings would be lost.
- **A text field's border is `--field-border`** (BA144, BVJ 2026-10-26):
  `rgba(var(--ink-rgb), 0.58)`, chosen as the lowest alpha that cleared
  WCAG's 3:1 for a control's boundary on the old cream; it is 4.0:1 on the
  page by day and 5.9:1 by night. A field whose fill matches its surface has
  no other edge, so softer borders failed site-wide. Buttons, cards and
  dividers keep their own. **It resolves on `:root`**, so a local
  `--ink-rgb` pin (the green header's `__inner`, a sheet's paper and
  page, present mode's stage) does not reach it: a field on a pinned surface writes
  `rgba(var(--ink-rgb), 0.58)` itself. The `/contact` and `/app-support`
  fields (`contact.css`, `.field`) take it too (BVJ, 2026-10-29). Every
  field's placeholder is the third ink (the kit field's `::placeholder`;
  5.1:1 by day, 5.7:1 or more by night; Audit 8 XA8-13 and XA8-3), as is
  the desk's small secondary text, since the browser's default gray fails
  4.5:1.

## The kit

- **Every control is drawn once, in `kit.css`** (Featherboa, "Controls"
  and "The kit"), loaded after `global.css` on every page: filled (the one
  main action; a view uses it once), tinted (the usual next step, and a
  chip in a set), plain (**tertiary only**: an answer a level less
  likely than the others, by how likely it is to be used and never by its
  place in a row, and commands on a tool surface; never a box's one answer
  or the second beside a filled one, and a question's Cancel only where
  backing out is less likely than its other ways; BVJ, 2026-12-19; `SITE-FEATHERBOA.md`, "Emphasis: four levels"; and an
  icon alone), red words
  (deleting, never filled; `kit-btn--danger-tinted` puts them on a red
  tint where the delete is as likely as the answers beside it, a
  question's yes or the Trash's Empty trash, E327), the list row, tabs and a row of choices, a
  field, a checkbox (`:root`'s accent-color), a switch, and two the record
  doesn't list: a press inside a line of text ("inline") and a color dot
  (queue Q16). Five states: at rest, pointed at (one step stronger, never
  a movement or a shadow, and no underline on a link drawn as a control: the
  kit takes `global.css`'s `a:hover` off it, and a link that is a whole card
  or row underlines its title alone), pressed or on (a fill, or a green underline,
  and 700), focus (`global.css`'s ring), and unavailable (legible, never
  `opacity`). Anything pressed, a field included, is at least 36px tall
  with a mouse and 44 on touch (`--target`, `--target-touch`; the kit's
  `pointer: coarse` rule). Corners are 6px on what is pressed and 10px on what floats;
  only a switch, a color dot, and the emblem are round. **A screen that
  needs something the kit lacks is a design conversation before it is a
  line of code**: a queue entry, not a new rule.
- **The kit has one other button size, `.kit-btn--large`** (BVJ,
  2026-12-03, E261): 48px tall at any pointer (`--target-large`), its
  words at the Text size, beside a level's class (`kit-btn kit-btn--filled
  kit-btn--large`). /apps' store buttons take it (`apps.astro`), and
  Home's buttons (BVJ, for E258; Q460); a new use is BVJ's to choose.
- **Sign in with Apple and with Google are the kit's one level in other
  companies' colors, `.kit-btn--provider`** (BVJ, 2026-12-18, Option 1;
  AC-07): white by day and by night, Google's gray edge, Google's
  near-black words and Apple's black (`--color-provider*` and
  `--color-on-apple` in `tokens.css`), since Apple allows no black button
  on a dark page and neither company allows its button in the site's
  colors. The marks are the companies' own (`IMAGE-CREDITS.md`): Apple's
  logo inline in the words' color beside the page's words, and Google's
  picture of its G and its words in Google's lettering, the words heard
  from a hidden span (`providerButton` in `desk/account/ui.js`). **A face
  chosen in the Display tray reaches Google's words too** (BVJ,
  2026-12-18: “unless Google prohibits it”; its guidelines name Google
  Sans Medium and forbid no other): the picture is cut to its G and gap
  (`object-fit`), and the hidden words are drawn in that face. **Both
  buttons have the same room before the mark and the same gap to the
  words** (Apple's file's room, Google's gap, in em of the words' size).
  **They are the site's button size** (BVJ, 2026-12-18, layout B): their
  words at the label's size, about Google's own standard button, 40px
  tall. On the sign-in screen they and “Sign in with a passkey” are one
  column, one width and one height (`.account__ways-in`, `account.css`),
  and step their size down with its width (`7.4cqi`), so nothing leaves
  them at 320px; in OpenDyslexic the words wrap inside the button rather
  than shrink. Forced colors leave their colors alone,
  Google's words being a picture. A new place for them is BVJ's to
  choose.
- **Words under a row of buttons stand clear of it** (BVJ, 2026-12-19;
  E327): at least `--space-3` under a button's box, and `--space-4` (or a
  group's `--space-5`) where the line starts something new, a hint or the
  next option, rather than finishing the button's own thought. A margin
  under a button row of the browser's 0 left the account's hints and the
  Collective's line touching their buttons.
- **Words on a button are deep green; a tab's and a row's are the ink**,
  green only when on (queue Q14).
- **A row of choices in settings is one outlined row, `.kit-segments`**
  beside `.kit-choices` (BVJ, 2026-12-01, Q398): 1px dividers between the
  choices (`--segments-edge`, the ink at 55%: 3.6:1 on the paper by day,
  5.3:1 on the night's float), the chosen one filled, heavier, and checked,
  with no underline. The check is `.kit-chosen` (`chosenMark()` in
  `desk/dom.js`; `display-tray.mjs` draws its own), decorative and drawn on
  the chosen one alone; the others keep its room, so choosing moves
  nothing. The tray's Line spacing and Theme, a collection's order, the
  Greek's Dictionary, a phone's "What to share," a search's "English |
  Greek" (`src/lib/search-language.mjs`), and the glossary's "Order by"
  (`GlossaryOrder.astro`) are drawn so. A host
  says only where its row sits, and where a line can't hold the names, a
  container query of the host's lays them one under another
  (`flex-direction: column; --segments-down: 1`), OpenDyslexic's sooner.
  **Tabs keep the underline**, as does "Panes 1 2 3" (an outline as tall as
  the title row meets its line; queue Q422).
- **A link that stands alone ends in an arrow, `.kit-go`** (BVJ, 2026-12-01,
  Q396: "go with the best practice"): a link outside a sentence that goes
  somewhere, on a line of its own or after a label. The kit draws the arrow
  after the last word, on screen only and unheard. None on a link in a
  sentence, a row, a card, a menu, or a list, on a button but a plain one
  that goes to another page or place, on a link with an icon or with an
  arrow that says which way, or on one that opens a new tab (its mark says
  so); older links with a typed arrow keep it, and /apps' mirrored files
  are theirs. `test/featherboa-standalone-links.test.js` names the links.
- **A chip is something a thing has, by name, and opens a small menu**
  (`.kit-chip`; BVJ, 2026-12-01, E254 and E255; queue Q426): an outline and
  no fill, in the second ink, a 14px icon and a name that may wrap, drawn
  24px tall with `--target`'s reach (its `::after`); pointed at and open, the
  kit's two tints. A `span` where nothing is pressed (paper, the Trash).
  `desk/row-chips.js` draws every one, and the menu it opens is Study's
  (`.desk-pane__menu`): the label type times the text size, 38px lines, and a
  second press on the button that opened it closes it.
- **A toggle inside a field's end is `.kit-btn--in-field`** on a plain
  button ("Lead" in a LIT tab's passage field; BVJ, 2026-12-02, Q198: "C,
  circle-check"; and a following tab's lock, `lock-open` and `lock` beside
  the word "Follow," E269, which on the Read page ends a line instead):
  gray while it is off and green while it is on, its icon
  changing with it, with no fill at rest and the first tint pointed at. It
  is as tall as the field holds, with `--target`'s reach (its `::after`),
  and always its reach's containing block (`:where(...)`, `relative`, which
  a field's `absolute` outranks): unpositioned in a line, its reach covered
  the whole Notebook and took every click (E271).
  Field and toggle stand in one positioned box (`passage-bar.js`), so the
  field keeps its own edge and ring, and its words keep clear of the toggle
  while it shows (`--lead-room`, `desk.css`, the toggle's own width). Where
  its line is too narrow for its word, the toggle gives it up, its name and
  tooltip still saying it: in a bar by a container query measured per face,
  and the lock on a Read page line by measuring the line (`fit`,
  `follow-lock.js`), since a long reference beside it varies.
- **The kit's other names** (queue Q15): until a surface's phase redraws
  its markup with the kit's classes (`kit-btn kit-btn--plain`,
  `kit-row`, …), its controls take the kit's looks by name. Each level is
  one list, `:is(<kit class>, :where(<names>))`, so a name has the kit
  class's weight and no more, and the same list opens every rule of the
  level. **Add or remove a name only with `node scripts/kit-names.mjs`**,
  which keeps the lists alike. Outside `kit.css`, a control's rule says
  only where it sits and how big it is: never its fill, edge, corners,
  words' color, face, weight, capitals, shadow, or opacity. A control
  keeps its size until its surface is redrawn; an element inside a
  control that holds reading text (a note's excerpt in a row) sets its own
  face on itself.
- **A kit class sets `display`, which outranks the browser's own
  `[hidden]` rule**, so a component that hides one of its kit controls with
  `hidden` adds its own `[hidden] { display: none; }` (global.css's
  `.lit-panel--menu :is(.kit-btn, .kit-row, .kit-dot)[hidden]`,
  `sheet-present.css`'s `.present-btn[hidden]`). Without it the control
  stays on the page, as present mode's Reveal did with no blank to reveal.
- **A surface fixed dark in both themes restates the kit's colors**: they
  are built on `:root` (`--color-press`, `--color-text-rgb`, the tints,
  the hairline), so a kit control on such a surface draws in the page's
  colors unless the surface sets them again from its own, as
  `.present-stage` does in `sheet-present.css`, beside the strengths of
  the ink it pins ("Fonts and theming," the bullet on Featherboa's tokens).
  So does a surface that turns the theme over: Study's undo bar
  (`.desk-undo__bar`, `desk.css`; E279) is ink by day and the night's
  words by night, as the tooltip is, and restates them per theme, its
  pressed words in the other theme's press green.
- **Icons** are Lucide's (`src/lib/icons.mjs`, generated by
  `npm run build:icons`; `<Icon name="…" />` in `.astro` files, `icon()` or
  `iconNode()` in scripts). An icon stands alone only if it is search,
  close, back, forward, or more, folds Study's sidebar (E257), or is the +
  after a pane's tabs that opens a New tab (BVJ, 2026-12-07), with a
  name for screen readers; every other icon keeps its word. Typed glyphs (× ‹ › ▾ ▸, and ↑ ↓ ⠿ alone)
  never stand in for one.
- **A link that opens a new tab carries the set's new-tab mark** after its
  last word, from one rule in `kit.css` (BVJ, Checkpoint A, Q6), on screen
  only: `print.css` clears every `::after`'s background, so a mark on paper
  would hold its room and draw nothing (E215). Punctuation that follows
  such a link comes before the mark (`.newtab-tail`; `src/lib/CLAUDE.md`,
  "Every link that leaves the site opens in a new tab"). It keeps off a
  link that is a picture or an icon, a store button, /apps' body, and a
  link that draws Study's own mark (`newTabMark`, E71).
  `test/featherboa-newtab.test.js` holds the rule to the set's drawing and
  fails on a hand-written link that leaves its punctuation outside.
- **The tests**: `test/featherboa-kit.test.js` (each control and state,
  the lists alike, no look outside `kit.css`, no `accent-color` outside it
  either (it colors only a form's controls, whatever the selector is
  called), nothing moving or casting a shadow when pointed at or pressed,
  nothing faded when unavailable, the contrast of every state by day and
  by night), `featherboa-shapes` (the
  two radii and the one shadow), `featherboa-icons`, and
  `featherboa-spacing` (the spacing scale, the new stylesheets whole and
  every other one rule by rule). The static test can't see a control styled by class alone until
  its name is in a list, so **check a surface in the browser**
  (`scripts/kit-audit.js`): every visible control should take exactly one
  level, with every menu, tray,
  and popover opened, and no link or label drawn as a button (a fill or an
  edge at rest) outside the kit.

## What is cut off fades

- **Where words are cut off at the foot of a box that scrolls, the last line
  fades while there is more below, and is whole at the end** (BVJ,
  2026-12-01, for BDR's E246: “that's the site's convention for things that
  scroll because they're cut off. Ensure that it's how things behave
  sitewide”; “Fade alone,” with no “…”). `scroll-fade.js` (every page, from
  `Layout.astro`) names the boxes and says where there is more
  (`data-more`) and how much (`--more`), since no selector can say that a
  box overflows or how far it has scrolled; one section of `global.css`
  ("What is cut off and scrolls") draws it, a line deep (`1lh`) and
  thinning over the last line's way to go. It adds no height, takes no
  press, moves nothing, and is on no paper; the keyboard's next stop lands
  clear of it (`scroll-padding`).
- **A rule that makes a box scroll names the box in one of its three
  lists**, or `test/scroll-fade.test.js` fails: `BOXES`, with no edge of
  their own, which fade themselves (a mask that leaves the scrollbar and
  the box's focus ring whole); `CARDS`, which scroll whole and keep their
  edge and shadow, under a sticky cover in the card's own background (a
  flex or grid card's gap and the padding at its foot are measured, so the
  cover adds nothing and reaches the edge); and `ROWS`, which scroll
  sideways and fade at an end that is cut off. A row beside
  others of its kind (every `.kit-tabs`) is named where it scrolls, not
  by its kind.
- **Some things have none**, each named in the test with why: a whole column
  or pane, a wide thing that scrolls sideways, and the podcast's row of
  seasons, which draws its own. A text field's scrolling is the browser's.
  Whether any of those should is BVJ's (queue Q419 to Q421).
- **A pane with nothing to scroll passes the wheel to the page** (BVJ,
  2026-12-02, Q423). Study's panes and the Notebook beside a chapter keep
  their scrolling to themselves (`overscroll-behavior: contain`), and Chrome
  holds even a box with nothing to scroll to that, so a wheel over an empty
  pane went nowhere. `scroll-fade.js` marks such a one `data-still` (`PANES`,
  its list of them), and `desk.css` lifts the rule there; a pane with more to
  show keeps the wheel at its ends. A new pane joins `PANES` and that rule.
- **A page that lays itself out again when it changes passes over the
  fade's properties** (`onBar`, `sheet-page-layout.js`): they are written as
  a reader scrolls.

## Study's buttons

- **Study's buttons are the kit's** (Featherboa Phase 2, in place of
  E126's four kinds): each desk control takes one level by name in
  `kit.css`, desk CSS says only its place and size, and
  `test/desk-buttons-css.test.js` holds it (the inventory by level is in
  `src/scripts/desk/sheets/CLAUDE.md`, "How the Sheets look").
  **No tinted or filled button is the color of what lies behind it**
  (E159; BVJ, 2026-11-18), in either theme; Featherboa relaxes that for
  plain commands only (CT-26). **Measure it with a notebook that holds
  records, and with every menu, window, and tab opened**
  (`scripts/kit-audit.js`): E159's sweep of empty pages missed the
  collections page's buttons and the Highlight swatches (E169).
- **Scripture's panes of tabs have their own stylesheet, `desk-panes.css`**
  (Featherboa's Phase 9b): the panes, each pane's row of tabs and its
  "N more," the tabs' menus, the lines between the panes, and "Panes 1 2
  3." `boot.js` adds it beside `desk.css` as `style[data-desk-panes]` (not
  `html[data-desk-panes]`, the Read page's three panes), for
  the same reason (`src/scripts/desk/CLAUDE.md`, rule 2). A new rule for
  how Study's panes are laid out goes there, never back in `desk.css`;
  what a tab shows (the LIT's text and its measure, the Notebook tab) stays in
  `desk.css`, but the Greek's (below). `featherboa-sizes` and `featherboa-spacing` hold
  it whole: tokens only. The open tab of a pane that isn't the working
  one is underlined in ink, not green: `.kit-tabs--away` in `kit.css`.
- **The Greek tab has its own too, `desk-greek.css`** (Phase 12;
  `public/greek/CLAUDE.md`, rule 14): its text, the line under it, a
  word's card, the Dictionary, the apparatus and sources, and the
  selection's menu. `boot.js` adds it as `style[data-desk-greek]`. Its
  controls carry the kit's classes in their markup, so none is in
  `kit.css`'s lists. The two token tests hold it whole, and every rule
  for the Greek elsewhere too (`.greek-`, `[lang="grc"]`). **Its
  sizes follow the Display tray**, as `desk.css`'s do: a token times
  `--desk-ui`, or `--reading-scale` for the text and what stands in it
  (`test/desk-text-size.test.js`, which counts a bare rem token as
  fixed). A word's card is a size container (`deskGreekCard`), so its
  rows stack in a narrow pane, not a narrow window.
- **Study's frame has its own too, `desk-frame.css`** (Phase 9c): the
  title row (on the place line's classes, its hairline drawn inside it so
  the header and the row are no taller than the header and the command
  row were, SD-68; sticky at the window's top), the body that holds the
  sidebar beside the panes, and the sidebar (its `kit-row--side` rows, 32px
  with a mouse, SZ-23; its foot; folded to its icons). **Nothing in Study is
  a box** (BVJ, 2026-11-29): the sidebar's edge and the lines between the
  panes (`desk-panes.css`) part them, from the title row's line to the
  footer's. `boot.js` adds it as `style[data-desk-frame]`.
  It keeps the kit's sizes, as the header does, so it doesn't follow the
  Display tray's size (`--desk-ui`); the two tests hold it whole.
- **A sheet's page has its own too, `desk-sheet-page.css`** (Phase 11a;
  `src/scripts/desk/sheets/CLAUDE.md`): the copies bar, the desk, the page,
  a part as it prints, the chosen part's bar and controls line, and the
  floats. `boot.js` adds it last, as `style[data-desk-sheet-page]`, so its
  rules win a tie with the cards' in `desk.css`. **A rule whose every
  selector starts at `.desk-sheet__page` stands for the paper and keeps
  print's points** (`onPaper` in `test/helpers/featherboa-css.mjs`, which
  `featherboa-sizes` and `featherboa-spacing` read); everything else in it
  is held to the tokens.
- **The paper and present mode have theirs, `sheet-copy.css` and
  `sheet-present.css`** (Phase 11c, split from `pages/sheets-page.css`,
  which keeps /sheets' page alone): the paper on screen and on paper, the
  Share dialog, the commercial check's window, and the container Study
  prints a copy from; the room's screen and the presenter view. /sheets
  bundles the two before its own stylesheet. Study adds them when a
  sheet's row is first used, as `style[data-sheet-copy]` and
  `style[data-sheet-present]` (`sheet-copy-style.js`), ahead of every
  stylesheet it added as it ran, so a tie goes the same way on both pages.
  **Study's page draws some of the paper's parts with the paper's
  classes** (a passage's notes, the key terms, the foot, and the blanks;
  the codes and the answer key; the page numbers and gaps, and the
  running head and foot, OS-21), styled there
  by `desk-sheet-page.css`, so a
  rule of `sheet-copy.css` that could reach one carries
  `:where(:not(.desk-sheet__page *))`, which keeps it off that page and
  adds no specificity. `test/desk-sheet-copy-style.test.js` finds those
  classes in the Sheets' modules, and in the paper's functions the page
  borrows (`BORROWED`), and fails a rule without the guard. The token
  tests read a rule without its guard (`unguarded`), so the guard's
  `.desk-` never passes a rule off as Study's.
  **Phase 11g held both to the tokens, but for what keeps its own
  measure**: the paper keeps print's points (`onPaper`: a rule whose every
  selector starts at `.sheet-copy` or one of its parts, a page number, the
  running head or foot, or a blank), and the room's
  screen its proportions in em from `--present-size`, its preview's
  stand-in screen, and its printed slides (`onSlide`); the Share dialog,
  the commercial check's window, the strip, and the presenter view are on
  the tokens, and every control in present mode is the kit's plain button
  (`sheet-present.js`). `pages/sheets-page.css`, which since Phase 13
  holds only a phone's shared sheet and the presenter view's window
  (SH-40), is held to the tokens whole.

## Site 2.0 is gone

- **Site 2.0 and the restyle (E132) were removed** in Featherboa's Phase 0
  (`SITE-FEATHERBOA-BUILD.md`): `restyle.css`, `src/styles/v2/`, the
  `data-restyle` stamp, and the `data-v1`/`data-v2` markup. `SITE-2.0.md`
  stays as the record; none of its decisions carries over unless
  `SITE-FEATHERBOA.md` says so. Don't bring back a `:root[data-restyle]`
  rule or a `v2-` class.

## Forced colors

- **In forced colors (Windows contrast themes) a background draws nothing.**
  An icon made of backgrounds (the old header's Menu bars were one) vanishes, and a
  button with no border vanishes with it (BA149). Under
  `@media (forced-colors: active)`, give such a mark
  `forced-color-adjust: none` and a system color (`ButtonText`), and the
  button a `ButtonBorder` edge. A label that sets the
  `Highlight`/`HighlightText` pair itself needs `forced-color-adjust: none`
  too, or Chrome paints its Canvas backplate behind the text (BA148).
  Check with Chrome's forced-colors emulation in both themes.

## `[hidden]` and a later `display`

- **A rule that sets `display` outweighs `[hidden]` when it weighs as much
  and comes later**, and the element stays drawn while hidden. The Study
  Desk's bar of choices did (the try-out, 2026-12-17): its `:has()` grid
  rule came after `.desk-undo__bar[hidden]`, so a bar its own code had
  hidden stayed on screen, its pressed button greyed, and nothing closed
  it. A rule that gives a hidden-able element a `display` names
  `:not([hidden])` (`.desk-undo__bar:not([hidden]):has(…)`).
  `test/desk-undo-bar-hidden-css.test.js` holds the bar's rules in the
  desk's four stylesheets to it; happy-dom draws no cascade, so a driven
  test can't see it. The finger's chip layout,
  `.lit-panel--chips .lit-panel__row` (`display: flex`, after
  `.lit-panel__row[hidden]`), is the same shape, and harmless while the
  row it hides (the desk's empty second row, `actions.js`) holds nothing.
