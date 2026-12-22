# Pages

> Part of this repo's Claude docs; the index is in the root `CLAUDE.md`.
> Claude Code loads this file by itself the first time a session reads a file
> in this directory.

## A Markdown file saved here is published

Astro makes a public page of every `.md` file in this folder and the ones
under it (it skips only a name that starts with `_` or `.`), so don't save a
note or a README here. A `CLAUDE.md` is the exception: Claude Code loads it
only by that name, so it can't be renamed out of Astro's way, and the build
takes its page out of `dist/` and the sitemap instead (`scripts/CLAUDE.md`,
"Build Pipeline," step 10). The dev server still shows it.

## The privacy page and the Terms of Use (`privacy.astro`, `terms.astro`)

They are the LIT Bible's policy for the website, both apps, and the
optional account, and every word is BVJ's once approved; the app sections
of `/privacy` are BDR's to correct. Step 4j of the Study Desk's plan wrote
the account parts (`STUDY-DESK.md`, step 4j, with BVJ's decisions of
2026-11-25). **BVJ chose a spare key by default on 2026-11-26**
(`STUDY-DESK.md`, "Decisions"), and **step SK5 rewrote the account parts
for it** (2026-12-14, with BVJ's answers under "Decisions," that date):
both pages describe the default first, then "End-to-end encryption."
**The service's notice changed them again** (its fourth step, 2026-12-16;
rule 9). Ten things to keep:

1. **A change to `/privacy` files an issue on the LSC site's repository**
   (`.github/workflows/apps-mirror-notify.yml`): LSC reviews its own
   policy by hand. It is not a mirror, so nothing copies the words. Say so
   in the pull request.
2. **Every fact about the account is one the notebook service does**:
   what it keeps, how long, and deleting come from
   `STUDY-DESK-ENCRYPTION.md` ("What the service holds," "Deleting the
   account," "Waiting seven days," "Session lifetime") and the service's
   README ("What is logged"). Change them together, as `/delete-account/`
   does. **What a person does** when a legal demand comes, or someone
   gets into the service, is `DISASTER-RECOVERY.md`, "When a legal demand
   arrives, or someone gets into the notebook service": `/privacy`'s
   "Legal demands" and "If someone gets in" are kept by following it, so
   change the page and that section together.
3. **Both pages say accounts are not open yet** until they are; the launch
   edits are listed in `src/scripts/desk/account/CLAUDE.md`, rule 11.
4. **A material change moves the effective date** (one constant in each
   page's frontmatter, `EFFECTIVE`, which the date shown, `dateModified`
   in the JSON-LD, and "What changed" all read), is said at the top of the
   page for 30 days, and is noted
   in the apps' What's New (BVJ, 2026-11-25, for BDR to confirm). **Once
   accounts are open** (BVJ, 2026-11-30, C; both pages have said so since
   step SK5), a change that matters is posted 30 days before it takes
   effect and every signed-in reader sees it once, on the account page
   and in each app. That one-time notice rides the service's notice (a
   `policy` notice, which the website shows since 2026-12-16 and each
   app's sheet will; `STUDY-DESK.md`, "Before accounts open"), and BVJ
   writes it the day the change is posted (the service's `RUNBOOK.md`,
   12). For
   `/terms/`, only a change that affects the apps goes to What's New (BVJ,
   2026-12-03); `/privacy`'s own wording still promises it for every
   change. **Don't promise what will never be for sale**: `/terms/` says
   what is free, not that nothing will be sold, so a printed edition or a
   course hosted elsewhere needs no change to it (BVJ, 2026-12-03). The
   release notes never carry it: they are drafted from chapters, intros,
   the glossary, and articles alone.
5. **`/privacy` names every storage key the site writes**
   (`test/desk-storage-keys.test.js`). **A retired key is named only while
   code still touches it** (BVJ, 2026-12-15): one the site removes from a
   reader's browser gets one line saying so, which goes with the code
   that removes it (`lit-desk-panel` and its two, `lit-desk-show`); one
   that nothing reads, writes, or removes isn't named
   (`lit-desk-read-highlights`, `lit-desk-preview`). So a key that can
   simply go leaves the code and the page together. Its security reports paragraph
   carries the counts' retention (`test/csp-reporting.test.js`). `/terms/`
   uses `/privacy`'s stylesheets as they are, as `/delete-account/` does.
6. **No lawyer for now** (BVJ, 2026-11-26). A question that would go to a
   lawyer (the wording of a promise, a law that may apply, what the stores
   ask) gets a thorough research pass by Fable instead, and Fable's
   recommendation is followed, BVJ "acknowledging we understand that it
   can't give lawyer-level advice." The questions are one list, in
   `STUDY-DESK.md`, "Order of work," 4, "The lawyer questions, for Fable";
   a new one gets a line there. **The research is
   `STUDY-DESK-LEGAL-RESEARCH.md`**, by the list's numbers: read a
   question's section before writing the words it governs, and its
   "Waiting on BVJ" first: three picks that change earlier decisions,
   which BVJ took on 2026-11-30. A pull request that rests on one says it is Fable's research,
   not legal advice.
7. **A sentence about who can open a synced notebook names its setting,
   or is true at both** (Fable's research, question 16; step SK5). By
   default the service keeps a spare key and its software can open the
   notebook, so "only you," "we can't read it," "not even LIT Bible," and
   "a key we never have" belong only in a sentence that says "end-to-end
   encryption," and "locked" comes with who holds a key. A summary (the
   meta description, "In short") describes the default first. That no
   person opens a notebook is said as conduct, with its limits, once, on
   `/privacy`. **Three names** (root `CLAUDE.md`, "Key Conventions"): the
   people are "the Liberating Scripture Collective," written in full
   (BVJ, 2026-12-14); what keeps a spare key is "LIT Bible"; "LIT" alone
   is the translation. `test/desk-spare-key-words.test.js` holds both
   pages, `/delete-account/`, the help page, Study's empty state, the
   Notebook's foot line and Back up window, the tour, and the account
   screens to all of it.
8. **Both pages use the site's names** (BVJ, 2026-12-15;
   `SITE-FEATHERBOA-BUILD.md`, queue Q382): “Notebook” with its capital
   wherever a reader sees it, the descriptions in each page's head
   included, and “Study,” never “the Study Desk,” with no retired page's
   name (“Read View”). Step SK5 was written on `main` under the older
   names, so **words that come from `main` take these names in the
   merge**, as `/delete-account/`'s do:
   `test/desk-spare-key-words.test.js` fails on all three pages until
   they do, and `test/featherboa-labels.test.js` no longer exempts the
   two. A change of names alone is not material, so the effective date
   stays. **/privacy's date moves on the launch day**, with one “What
   changed” line for what the launch changes (`STUDY-DESK.md`, Phase 6,
   "At launch").
9. **The pages promise the service's notice, and name what it keeps**
   (the notice's fourth step, 2026-12-16; `STUDY-DESK-ENCRYPTION.md`, "A
   notice from the service," "What the pages will say," which quotes each
   sentence; Fable's research, questions 9, 15, and 18). A notice is the
   one way LIT Bible tells one reader something, so `/privacy` promises
   word of a legal demand by one "unless a court or the law forbids it,"
   a notice after a break-in once the service is safe to run, and says
   what a notice never does (asks nothing, opens no page off this site);
   `/terms/` says a suspended account's devices say so and that an
   account is closed only after 30 days suspended. What the service keeps
   of a notice, a mark, and a suspension, and what a syncing browser keeps
   in `lit-desk-sync` (`notices`), are named with the rest. The sentences
   are the spec's and BVJ's: a change to what a notice is, who is listed
   one, or how long it is kept is a change to them, to `DISASTER-RECOVERY.md`
   (the demand's step 8 and the break-in's step 4), and to
   `test/desk-notice-words.test.js`, which holds all three pages and the
   runbook to the words. In an app the promise is kept by its notice
   sheet (`STUDY-DESK-FOR-THE-APPS.md`, ask 41).
10. **`/privacy` says what Cloudflare's record of requests shows LIT
   Bible** (Fable's research, question 20; BVJ opened a row of it on
   2026-12-17, decided the page says so now, and approved the website's
   sentences as written that day: `STUDY-DESK.md`, "Decisions,"
   2026-12-17, 7). Cloudflare keeps its own record of every request to
   litbible.net, the notebook service's hosts and the two Workers' routes
   included, and the domain's Security Analytics shows about 30 days of
   it, on the Free plan: the IP address, its country and network, the
   user agent, the host and path, and the time. So **a sentence that says
   an address isn't kept or logged is about our own code and says so**
   ("our service itself," "what we keep from a report"), and one
   paragraph, "The record of requests" (`#privacy-requests`, under "What
   we collect"), says what LIT Bible can see. The rest point to it: "In
   short," the security reports, "What can still be seen," "How long each
   thing is kept," "What a demand could reach" (with
   `DISASTER-RECOVERY.md`'s step 5), "Why we keep each thing," and
   `/delete-account/`'s "What is not deleted." Three things follow:
   - **Anything that lets LIT Bible see more of a request is a change to
     the page first**: a paid plan's longer history or its host and path
     filters, Logpush, Workers Logs (the notebook service's README, "What
     is logged"), a log a Worker keeps itself.
   - **The page promises a use**, "only to keep the site working and
     safe, and never to follow what a reader reads," which a person
     keeps.
   - **"What can still be seen" names the service's routes that carry an
     id in the path**, in a reader's words. The ids stay there (BVJ,
     2026-12-17, decision 8; BDR can say otherwise under ask 42.4). If
     they ever move into the request's body, that sentence comes out.

   The apps' two sentences ("Without an account, the app does not
   collect ..." and "Content updates (app)") are BDR's and unchanged:
   they change with the beta's change, after BDR answers ask 42.4
   (decision 7). `test/privacy-request-record.test.js` holds the words.

## The apps' return address (`app/sign-in/apple.astro`)

`/app/sign-in/apple/` is where Apple's web sign-in sends the Android app's
reader back, with Apple's code and token after the `#` (BVJ, 2026-11-30;
`STUDY-DESK.md`, "Decisions," "four yeses," 4). Chrome's Auth Tab or an App
Link hands the address to the app, so the page shows only when that fails.
`/app/` is the apps' alone: nothing on the site links there. Five rules:

1. **No layout, no component, no script.** `Layout.astro`'s pre-paint
   script reads the whole address and writes it back, and its header,
   footer, banner, and popover bring scripts of their own, so the page is
   its own `<html>` and imports stylesheets only (`tokens.css` first,
   as `Layout.astro` does, for the site's colors and sizes; `global.css`
   for its faces and base rules; `pages/app-return.css`). With no pre-paint
   script, a theme forced in the Display tray doesn't apply there; the
   device's setting does.
2. **It sends nothing.** The `/app/*` rule in `public/_headers` detaches
   the site's two policies and its referrer policy and sets its own: a
   policy that allows the page's stylesheet, fonts, and image and nothing
   else, `no-referrer`, and `Cache-Control: no-transform`. That last is
   what keeps Cloudflare's Web Analytics beacon off it: the beacon is
   injected at the edge into every HTML page, this path's 404 included,
   and `no-transform` is the documented way to stop it. The policy names
   no report address (`public/CLAUDE.md`). None of it applies in `dev` or
   `astro preview`, so check a change on the deployed site, with a
   browser's user agent: Cloudflare injects no beacon for a plain `curl`,
   which would pass whatever the headers say.
3. **It is noindex, out of the sitemap (an `app/` rule in
   `astro.config.mjs`), and out of Pagefind** (no `data-pagefind-body`).
4. **Its words are BVJ's once approved** (the first set: Claude's, 2026-11-30).
5. **`assetlinks.json` is not touched for it** until Android's first device
   run says it must be (`public/CLAUDE.md`, the apps' link files are BDR's).

`test/app-return-page.test.js` holds 1 to 3.

## The front page (`index.astro`)

Featherboa's Phase 7 (`SITE-FEATHERBOA.md`, "The front page"; FR-01 to
FR-20; `test/home-front.test.js`), its first screen as BVJ drew it from
BDR's E258 to E260 and the mockups after them (2026-12-03, Q460), all of it
centered. Top to bottom: BVJ's claim (four fifths of the Headline) and
question (22 to 34px; on a phone 24 and 19), both Fraunces 500 with the
wonk, on a gray band the window's width (the text at the strong tint,
painted by a border image so the page doesn't widen); the name, the largest
thing on the page (rule 4), its small parts Fraunces 400 with the wonk; “A
Bible that's *for* everyone,” 48px under the name and a third larger than
“Introducing the” as far as one line holds, never smaller (E317), in the
name's ink, underlined by hand in LIT Green (two pen strokes, an SVG mask
over the mark's color, so night follows; “for” in italics and nothing else
about it changed, E244); the buttons at the kit's larger size ("Read John
1," the page's one filled button; "Choose a passage ▾," which opens the
picker; "Continue: Romans 8" for a returning reader, with nothing to
forget), stacked at one width on a phone; the quiet "Latest change" line;
a thin line in the text's ink, as wide as the letter; the letter; twelve
pairs, each under a short hairline that starts where its words do (half a
card's width across, a third stacked; Q473), or where the reader swipes
on a card of its own (Q488), in one row that scrolls sideways (rule 5); two cards (three where Study runs); and four questions,
drawn as the cards are, each ending in a tinted button, not an arrow (E263). **No
scripture is on Home since Q460**: John 1:1 to 5 and its "Conversation"
note, under the name from Checkpoint A (Q162, E245), left with
`home-notes.js`, so an announcement may open on Home from a visit's second
page, never where a visit lands (BVJ, 2026-12-03; `src/components/CLAUDE.md`,
"The announcement popover"). No
green band but a launch's: `LAUNCH_BAND` in the page's frontmatter takes
its words and last day from `src/lib/launch.mjs` (none yet;
`STUDY-DESK.md`, Phase 6, "The announcement"), a build after its last day
leaves it out, and an inline script removes it in a browser whose day has
passed it (NX-31). **The words are BVJ's**: the claim, the letter, and the
questions are as the old page had them. Rules:

1. **Home is not a Read page.** It imports no reader script (no
   `chapter-tools`, `term-lens`, or `read-on`) and no script of its own but
   the launch band's and the terms' (`home-terms.js`, rule 5), so opening it
   records no Continue reading.
2. **The pairs are the glossary's component** (`GlossaryPair.astro`,
   `GlossaryGreek.astro`, `glossary-pair.css`), each opening its entry
   (`/glossary/#faith-trust`). The pair's styles live once, there, but that
   Home's always stack, "Traditionally" over "In the LIT" (E248), and that
   each pair's words, and "Read the glossary," start where a card's words
   do (24px inside a 1px edge, the pair's unseen, and the cards' 24px
   between columns; Q460). Without the script, in OpenDyslexic, stacked,
   “Righteousness” (9.3em) is wider than that leaves on a phone, so the
   pair's unseen right side is its words' room and, under a 350px window,
   its title follows the pair's width (`cqi`); the words still start where
   a card's do. Under a 340px window every face does the same (Q487),
   since a pair there is 88% of the row. **On the reader's row each pair
   is a card with its edge drawn** (rule 5, Q488), so its padding is whole
   at both sides, and its title follows the card's width (14.5cqi, 10.7 in
   OpenDyslexic) wherever the card is narrower than the longest word and
   its room. A part of a LIT word wraps at its spaces in a card
   (“reorienting the mind”), which the glossary's column keeps whole. **The letter's first line is Home's one
   flourish** (`SITE-FEATHERBOA.md`, "The dares," viii: one textual gesture
   on a page that is neither scripture nor legal), and its last four are
   Fraunces 300 at 26px (E247); an italic word such as “for” is emphasis,
   an `<em>` with no rule of its own.
3. **The cards are the apps, Study, and the podcast, in that order** (E250),
   each title a question (E249), **drawn as the site's other cards are**, a
   hairline on the page's own color (BVJ, Q395: “Forget all the colors. The
   site convention is that color means something and is not purely for
   decoration”; /apps' colors stand for the liturgical seasons). That rule
   is why the claim's band is gray: green there would say "press," and
   Sunshine "the reader's own" (Q460). "Ways to read" left at Checkpoint A
   (BVJ, Q162). The Study card is `display: none` unless
   `html[data-desk="on"]`; its "Take the tour" appears from
   `src/scripts/tour-offer.js`, which loads the Notebook panel's rule
   (`startHereShown`) by a dynamic import, only where Study runs. The
   header loads it on every page, and it shows the header's Study menu's
   "Take the tour" by the same rule (NX-22, Q26).
4. **The name is one sentence in three parts** (`.home-name__first`,
   `__lit`, and `__last`, their spaces kept, so it is read and copied
   whole), Regular above and below and heavy between. **The large part is
   three lines in the markup**, “Liberation,” “& Inclusion,” and
   “Translation” (`.home-name__line`, each kept whole, the spaces between
   them kept), **and follows the column's width** (`cqi`; `.home-first` is
   the container): on a phone “& Inclusion” fills the column (17.2cqi), and
   from 480px two thirds of it (11.75cqi), where a larger text size
   doesn't grow it (Q460; until then two lines wider than 600px, Q451).
   The sizes are BVJ's, so they are held in `--home-size` on their own
   rules, and `featherboa-sizes` names them (`HOME_RULE`), the claim's and
   the line under the name's too. On a phone titles don't grow
   (`--heading-scale`). In OpenDyslexic the large part is 12.2cqi on a
   phone and 8.35cqi from 480px, and no word is broken. The line under the
   name grows from the size of “Introducing the” to a third larger, as far
   as 8cqi (4.9cqi in OpenDyslexic), and where that cap is smaller than
   “Introducing the” it keeps that size and wraps (E317). Check a change at
   every width from 280 to 1920 in every face and size, by day and night,
   with a Continue reading record and without.
5. **The twelve pairs are one row that scrolls sideways, and
   `src/scripts/home-terms.js` says how it moves** (BVJ, 2026-12-05,
   Q487; `test/home-terms.test.js`). It sets `data-mode` on the section,
   `"sets"` or `"row"`, and in sets `data-across`, by how many of the
   pairs' columns fit (a hidden probe, one `--pair-min` and the sets' gap
   before it, held against the section, so the Display tray's size and
   face count and the way the row is drawn now doesn't): **three from
   820px in a window wider than it is tall** (a computer's, or a tablet
   held sideways), **two from 700px** (a tablet held upright, where they
   line up with the cards under them from 820px, or a larger text size;
   BVJ, 2026-12-05: “Desktop seems good as is” and “Maybe tablets should
   show two at a time in portrait or three in landscape,” Q489), and the
   row anywhere else. Without JavaScript the same widths decide, with
   nothing measured. In sets the row moves on a set every ten seconds
   (`SET_MS`) and starts over after the last, BVJ's one exception to
   MO-07's "nothing loops"; Pause and a dot for each set show under it
   (the page draws six, for sets of two; sets of three hide two, and the
   script names each for its words, “Words 1 and 2”). **The current dot's fill is the clock**: a Web
   Animation on its `<i>`, whose end moves the row on, so pausing it
   pauses the row, and global.css's reduced-motion rule (which ends CSS
   animations at once) doesn't touch it. It runs only on screen, in a
   shown tab, with no pointer moving over the row and no keyboard in it.
   **The reader's own hand stops it** (Pause, a dot, a sideways wheel, a
   press, an arrow key on the row); a wheel down the page and Tab don't,
   or a reader scrolling past would stop it before it starts (BVJ: “It
   should start on its own once it comes into view”). With reduced motion
   it starts stopped. **In the row each pair is on a card** (Q488; BVJ,
   2026-12-05: “Instead of the fade on mobile, let's put each on a
   discreet card”), a hairline at `--radius-float`, the one in view in
   the middle and the ones beside it peeking in, smaller: the script sets
   each card's `--peek` (0 in the middle, 1 a card away) and the edge it
   keeps still, the one nearest the middle, at most once a frame as the
   row scrolls, and home.css scales a card to 90% at a peek, so it grows
   into place and shrinks back into a peek as it goes. **The card in view
   is lifted** (BVJ: “The card in view should be shadowed, so that the
   shrinking and growing looks like lifting”): its `::after` is the
   float's surface, edge, and shadow under its words, as opaque as the
   card is near the middle, the one card on the site that floats without
   going away (`src/styles/CLAUDE.md`, the one shadow); the list's
   padding above and below, taken back by its margins, keeps the shadow
   whole, and "Read the glossary" stands 32px under it. The row reaches
   24px past the column at each side, the screen's edges on a phone, so a
   card is the column's width, lined up with the cards under it, and a
   peek is 16px of a card's blank edge; the list's `::before` and
   `::after` are that room, so the first has a peek on its right alone
   and the last on its left. With reduced motion the cards keep their
   size (home.css's media query; `--peek` is still set, so the card in
   view still lifts). Nothing moves by itself, there are no dots, and it ends at the
   twelfth. The row is one of `scroll-fade.js`'s `ROWS`, but once the
   script runs it fades nowhere: a set is never cut, and a card peeks. On
   paper the twelve print in three columns. The order in `PAIR_IDS` is
   the sets' order; a change to it keeps a multiple of six, for sets of
   two and of three.

## The license page (`license.astro`)

The license notice, in the owner's words, moved off the foot of /read
(Featherboa, "The ways in, and /read"). Its ids (`license`, `license-terms`,
`sblgnt-disclaimer`) are addresses the apps, Study, and the band under
every page's footer link, so they stay.
**`/read` forwards the three old fragments** with `location.replace` from an
`is:inline` script in its head (so /read doesn't flash first). Inline is safe
there: the enforced policy has no `script-src`, and the report-only one allows
inline (`public/CLAUDE.md`). Installed apps keep the old link until a later
release, so **don't remove the forwarding**. The page's script opens a
disclosure when the address names it. Its words change only with the owner.

## The colophon (`colophon.astro`)

"How this site is made" at `/colophon`, linked from the footer (Featherboa,
"The dares," ix): the faces and why, what each color means, and the promises
about contrast, motion, and reading without JavaScript, so it is also the
site's accessibility statement. **Every fact on it follows the site's code and
the record** (`SITE-FEATHERBOA.md`: "Type," "Color," "Night," "Motion,"
"Sizes, space, and the measure," "The kit"), so when one of those changes,
change the page: `test/colophon.test.js` holds the faces to `faces.css` and
`tokens.css`, the colors, speeds, and target sizes to the tokens, and the
licenses to the font packages and `icons.mjs`. Say only what the code does;
a promise the site doesn't keep yet stays off the page. **It says nothing
about who makes the site**: BVJ dropped the drafted sentences on AI and on
who translates, with their section (`SITE-FEATHERBOA-BUILD.md`, Q2), so
words of that kind are BVJ's to add.

## The help page (`help.astro`)

The site's, at `/help` under About (BVJ, 2026-12-22; Q494). Its first part,
"Reading the LIT," and "Searching the site" are for every reader, on any
device and with Study off; the rest is the study tools'
(`src/scripts/desk/CLAUDE.md`, "Routes"). **A change to a reader's control
(the picker, Display, a footnote or key term, the verse menu's Copy and
Share, search, a shortcut, a phone's bars) changes its sentence there**:
`test/desk-help-page.test.js` holds Display's faces, Copy's and Share's
choices, and the shortcuts to their modules, and nothing holds the rest. It
says how the site works, never why a word is translated as it is (the
glossary and About's questions) or what the license allows (`/license`).

## Courses (`courses.astro`)

**Hidden until a course opens** (BVJ, 2026-11-29: "courses should be kept
out of the footer, search, and sitemap," and "no index until courses are
developed"): in no menu (`places.mjs`) and not in the footer, out of
Pagefind (Layout's default), out of the sitemap (`astro.config.mjs`), and
noindex; nothing links to it (`test/courses-hidden.test.js`). Its words are
BVJ's. When a course opens it joins Learn (`SITE-FEATHERBOA.md`, "Names"),
and all of this is undone together.

## The What's New page (`whats-new.astro`)

`/whats-new` is news that is not a change to the text: site and app updates,
feature releases, launches. **Its entries are written by hand in
`src/lib/whats-new.mjs`**, and **nothing writes them automatically**: no feed
carries the page and the apps don't read it. It is **not Release Notes**,
which hold changes to the text and are drafted from pushes to `main`. The
page has no row in any header menu (the footer links it, and a menu carrying
a "New" mark ends with "See what's new →"), so `places.mjs` names it as a page
in no place. Five rules (`SITE-FEATHERBOA-BUILD.md`, queue Q493;
`test/whats-new.test.js`):

1. **An entry is data, and the page draws it whole**: its kind (`KINDS`:
   the site, Study, the apps) and its day over its title, the day a link to
   the entry, as a Release Notes entry's is; a summary a step larger, so the
   summaries alone tell a skimming reader the news; then any of pictures,
   its parts (a name over a sentence or two), its sections, closing
   paragraphs, and its ways in, each a `.kit-go` link to a page here.
   **An entry that tells several things tells each in a section** under
   an `h3` (its paragraphs, pictures, and parts), as the launch's does:
   **the new look, Study, and accounts are one announcement** (BVJ,
   2026-12-19), since one merge opens all three (Q373, Q375; accounts by
   `src/scripts/desk/account/CLAUDE.md`, rule 11). The new look opens
   with how the site looks and how its pages are grouped (the four places,
   their menus, the line under the header, the footer), not with the faces
   or the Display tray (BVJ, the same day). `checkEntry` names what is wrong with
   one; a new field is added there, in the page, and in the test together.
   Space and a hairline part the entries. No rail (BVJ's Q305 answer names
   Release Notes, its sibling, as without) and no script.
2. **A picture is a WebP file in `public/` at the size the entry says**,
   the test reading each with `sharp`. One taller than wide stands beside
   the next (the apps' two phones, /apps' own screenshots from its hero);
   one wider takes the column in a hairline at a card's corners. **A
   picture of the site has a night copy** (`night`, the same size), and
   the page draws both, CSS showing the one for the reader's theme by the
   site's two ways, so a page lit by day never lights up a dark one; the
   hidden copy is lazy and isn't fetched. **The launch's are made by
   `npm run build:whats-new-shots`** (`scripts/CLAUDE.md`), the Read page
   and Study (its sidebar folded; BVJ, 2026-12-19) as a computer shows a
   reader who has met the tour; retake them when the look they show
   changes, and from the launch's build. A new
   picture follows `public/CLAUDE.md`'s images rules and, if it is by
   others, `IMAGE-CREDITS.md`.
3. **"See what's new →" opens the page at the entry the news is about**: a
   header mark (`src/lib/news.mjs`) or the launch (`src/lib/launch.mjs`)
   whose id is an entry's id links `/whats-new#<id>` (`whatsNewHrefFor` in
   the header and the menu sheet, `whatsNewHref` in the launch's window),
   and the page's top otherwise. So the launch's entry is `study-opening`,
   the launch's id, which `/privacy`'s cookie fixes. Only `.astro` files import
   `whats-new.mjs`, so its words never ride in a browser's script.
4. **Words**: no design code name, "Study" never "Study Desk," curly quotes,
   no em dashes. Each entry's words and date are drafts until BVJ confirms
   them in Study Desk Phase 6 (`STUDY-DESK.md`).
5. **The page's share card is the newest entry's, so a new entry needs a
   new card** (BVJ, 2026-12-19: “have the repo remember that the share
   card needs to be updated whenever there's a new entry”). The entry's
   `card` holds it: a title of a few words, drawn large (three lines at
   most), and optionally the `src` of one of its pictures. `build:og`
   draws it as `/og/whats-new-<id>.png` (`cardHref`;
   `scripts/CLAUDE.md`, "Build Pipeline," step 9), and the page names that
   as its `og:image`, a name that changes with each entry so a link
   preview never keeps an old card. **`test/whats-new.test.js` fails while
   the newest entry has no `card`**, and the build throws on a title that
   won't fit. So writing an entry means writing its card, then running
   `npm run build:og` and looking at the file before the pull request.
   An older entry may keep its `card`; only the newest is drawn.

## The podcast page (`found-in-translation-podcast.astro`)

`/podcast` redirects here. The "All Episodes" list is RSS-driven off the
`fetch:podcast` snapshot plus `podcastOverrides.json`. From 1100px its
seasons are a rail beside the cards, and narrower a row of chips
(`src/components/CLAUDE.md`, "The rail of what is on the page"). Above it sit three
embeds, **deliberately three different shapes, measured off the rendered
players, and they must not be given one shared height again** (that is what
cropped the video):

- **YouTube ("Latest Episodes") is hand-pinned**, and nothing in the build
  refreshes it. It is **show-level, not episode-level** so it doesn't go stale
  on its own: it frames the channel's curated *"Found in Translation"*
  playlist (`videoseries?list=PLZJ2_…`), which the show owner keeps current.
  **Don't re-pin it to a single video or a per-book playlist**: that is what
  silently went stale before (it sat on the app-launch episode, then on the
  1 Corinthians playlist). The auto-uploads playlist (`UU` + the channel id
  minus `UC`) is the other self-maintaining option, rejected because it also
  carries the channel's Shorts. A `youtu.be` or `/playlist?list=…` URL can't
  be framed (`X-Frame-Options`); only `/embed/…` can. The frame is 16:9.
- **Spotify is derived at build time** (`latestSpotifyEmbedUrl`, BVJ
  2026-11-23): its show card lagged the feed, so the page frames the newest
  episode with a Spotify link, falling back to the show embed. It is 152px:
  its scrubber, skip controls, and running time only appear below ~250px, so
  the taller layout shows *less*, not more.
- **Apple is derived at build time** (`latestAppleEmbedUrl`) from the newest
  episode carrying an Apple link. Apple retired the episode-list layout its
  show embed used to have, leaving a single card whose only play button is the
  show's *Trailer*, so a show-level Apple embed now advertises a 2021 teaser
  under a heading that says "Latest Episodes." No height or parameter brings
  the list back. Deriving the URL rather than pinning an episode keeps the
  anti-staleness property the other two get from being show-level. It falls
  back to the show embed (a taller card, hence two heights) when no episode
  has an Apple link yet. Apple's episode row is a flat 160px at any width;
  its show card is 16:9.

**The Apple and Spotify embeds are capped at 660px**, Apple's own figure:
neither card grows past it, so a wider frame shows a dead band down the right
(what the previous 900px cap did).

**"Read the passage" URLs are canonicalized to https + apex + trailing slash**
(`canonicalizeReadUrl`), because the RSS description carries our own domain in
four spellings (http/https x apex/www), exactly as it was typed into RedCircle,
and the site builds to directory format so a slashless path is 308'd. Only
litbible.net is rewritten; a third-party read link keeps its own scheme.

## The 404 page (`404.astro`)

Its script reads the address with `resolveMistypedPath` (in `search-core.js`,
the same parser as the search box), so a guessable scripture address lands on
its page: `/John-3`, `/jn-3`, `/john-3-16`, `/john/3`, `/1-corinthians-13`,
`/read/1-corinthians`. Read View's old address lands where a real one now
forwards (`src/lib/read-view-retirement.mjs`): the chapter's page, and a
book alone at its chapter 1 rather than its introduction. A known book
with a chapter it doesn't have (`/john-30`) gets "Did you mean John?"
instead of a redirect; anything else, and no JS, leaves the page as it
was. **`/desk` and `/desk/help`, Study's addresses until Featherboa's Phase
9c, land here on purpose** (ST-12; only the preview's few readers knew
them), and so does `/study/help`, the help page's until it moved to `/help`
(Q494): nothing forwards them, and the guesser finds no scripture in them
(`test/featherboa-old-addresses.test.js`).

## Measuring the Read page

**Don't measure reading with Cloudflare's Visits view.** A visit is a page
view whose referrer isn't the site, and most chapters are reached from
inside it, so they barely appear there; use page views. **A chapter's page
reads on through its book, and its address follows by `replaceState`**
(`src/scripts/read-on.js`). The site's own `lit_pv` counts page loads
only, but Cloudflare's beacon, in a browser with the Navigation API, hears
the `navigate` event `replaceState` fires and reports each chapter the
address moves to as a page view; in one without it, only the chapter
opened counts. So a chapter's page views mix the two. Read View's old
addresses forward (`read/[book].astro`) and may log a view of their own
first. (From the beacon's code, read 2026-11-27; not yet seen in the
dashboard.) Before Phase 4 one Read View page view could hold a whole book.
