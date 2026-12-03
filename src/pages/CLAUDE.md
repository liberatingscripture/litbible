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
(`STUDY-DESK.md`, "Decisions"), so the account parts change with the
plan's step SK5; until then they describe end-to-end encryption for every
reader. Six things to keep:

1. **A change to `/privacy` files an issue on the LSC site's repository**
   (`.github/workflows/apps-mirror-notify.yml`): LSC reviews its own
   policy by hand. It is not a mirror, so nothing copies the words. Say so
   in the pull request.
2. **Every fact about the account is one the notebook service does**:
   what it keeps, how long, and deleting come from
   `STUDY-DESK-ENCRYPTION.md` ("What the service holds," "Deleting the
   account," "Waiting seven days," "Session lifetime") and the service's
   README ("What is logged"). Change them together, as `/delete-account/`
   does.
3. **Both pages say accounts are not open yet** until they are; the launch
   edits are listed in `src/scripts/desk/account/CLAUDE.md`, rule 11.
4. **A material change moves the effective date** (and `dateModified` in
   the JSON-LD), is said at the top of the page for 30 days, and is noted
   in the apps' What's New (BVJ, 2026-11-25, for BDR to confirm). The
   release notes never carry it: they are drafted from chapters, intros,
   the glossary, and articles alone.
5. **`/privacy` names every storage key the site writes**
   (`test/desk-storage-keys.test.js`), and its security reports paragraph
   carries the counts' retention (`test/csp-reporting.test.js`). `/terms/`
   uses `/privacy`'s stylesheets as they are, as `/delete-account/` does,
   and the app announcement stays off both (`announcement-gate.js`).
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
FR-19; `test/home-front.test.js`), its opening as BVJ chose it from the
mockups (Q162; BDR's E241 to E243). Top to bottom: BVJ's claim (the
Headline size, which is its alone) and question (22 to 34px, with room
above it and, from 820px, indented), both Fraunces 300 with the wonk; the
name, the largest thing on the page (rule 5), with the wonk too (Q241);
“A Bible that's *for* everyone” (“for” in italics and nothing else about it
changed, E244); the buttons ("Read John 1," the page's one filled button; "Choose a passage ▾,"
which opens the picker; "Continue: Romans 8" for a returning reader, with
nothing to forget); the quiet "Latest change" line; John 1:1 to 5 with the
"Conversation" note, as much room over it as over the name (64px, and 96
from a 900px window; Q451); the
letter; three pairs; two cards (three where Study runs); and four
questions. No green band
but a launch's: `LAUNCH_BAND` in the page's frontmatter takes its words
and last day from `src/lib/launch.mjs` (none yet; `STUDY-DESK.md`, Phase
6, "The announcement"), a build after its last day leaves it out, and an
inline script removes it in a browser whose day has passed it (NX-31). **The words are BVJ's**: the claim, the letter, and the questions are as
the old page had them. Rules:

1. **John 1:1 to 5 is the Read page's own text, but Home is not a Read
   page.** `ChapterText.astro` draws it (`fixed`, which adds
   `data-static-text`), in `.home-passage`, which is never
   `#read-on-data`, `article.chapter`, or `data-last-read-book`. Home
   imports no reader script (no `chapter-tools`, `term-lens`, or
   `read-on`), so opening it records no Continue reading, the verse
   numbers open no menu, and a footnote letter is a link to the note on
   `/john-1/` (beside the text it shows the note in the card instead: rule
   2). Study takes Home for no chapter's page (its tools key on
   `article.chapter`); the one thing that looked for any
   `.chapter-paragraphs`, the Display tray's "Your marks" switch
   (`desk/note-settings.js`), skips `[data-static-text]`. It is still
   scripture for the announcement gate: `data-home-passage` keeps the apps
   launch window off Home (`announcement-gate.js`, "never over scripture").
2. **Every note the passage's letters name is drawn open as the Read page
   opens a footnote in its margin**, John 1:1's footnote a
   (“Conversation”) showing and the rest `hidden`, but by Home's own markup
   (`.home-fn` in `.home-notes`), not `margin-footnote.js`: the float's
   surface, edge, corners, and shadow, 296 wide, the card's header (the
   letter in its box, “Conversation,” and “John 1:1,” the word and verse
   read from the passage at build by `src/lib/footnote-head.mjs`, the rule
   the card's `wordBefore` uses; E234), the whole note with its
   references linked (`linkRefs`, as the Read page links a note's), and
   "In the footnotes →" to its note (`/john-1/#fn-a`). It has no × or grip,
   since it never closes. **Where the card stands beside the text, a letter
   shows its own note in it** (E245; BVJ, 2026-12-01;
   `src/scripts/home-notes.js`, the page's only script for the text, which
   goes by where the two are drawn): focus goes to the note, Escape there
   back to the letter. Under the text, without the script, or on a click
   that asks for a new tab, the letter is its link. A note's words scroll
   inside it (a focusable region), fading where they are cut off
   (`src/styles/CLAUDE.md`, "What is cut off fades"): beside the text a note is as tall as its
   words and never taller than the text (`contain: size` on `.home-notes`),
   staying in sight while it is shorter, and under it about 12 lines, as
   wide as the text. **The passage and its note are under the name at the
   page's full width, side by side** (Q162; BVJ's caveat on E245: the pair
   moves together) wherever that width holds 45 characters, the gap, and
   the note, and the note goes under the text only where it holds less. So
   no window width decides it; the reader's face and size do too. The
   passage is a size container at the text's size, so three `@container`
   rules, one per face, ask its width in the text's em: 45 times the face's
   `--char` plus 320px (test/home-front.test.js holds them to
   `tokens.css`). At Medium the note is beside the text from a window of
   about 780px. The words are the translation's, never Home's.
3. **The pairs are the glossary's component** (`GlossaryPair.astro`,
   `GlossaryGreek.astro`, `glossary-pair.css`), each opening its entry
   (`/glossary/#faith-trust`). The pair's styles live once, there, but that
   Home's always stack, "Traditionally" over "In the LIT" (E248). **The
   letter's first line is Home's one flourish** (`SITE-FEATHERBOA.md`, "The
   dares," viii: one textual gesture on a page that is neither scripture nor
   legal), and its last four are Fraunces 300 at 26px (E247); an italic word
   such as “for” is emphasis, an `<em>` with no rule of its own.
4. **The cards are the apps, Study, and the podcast, in that order** (E250),
   each title a question (E249), **drawn as the site's other cards are**, a
   hairline on the page's own color (BVJ, Q395: “Forget all the colors. The
   site convention is that color means something and is not purely for
   decoration”; /apps' colors stand for the liturgical seasons). "Ways to
   read" left at Checkpoint A (BVJ, Q162). The Study card is `display: none`
   unless `html[data-desk="on"]`; its "Take the tour" appears from
   `src/scripts/tour-offer.js`, which loads the Notebook panel's rule
   (`startHereShown`) by a dynamic import, only where Study runs. The
   header loads it on every page, and it shows the header's Study menu's
   "Take the tour" by the same rule (NX-22, Q26).
5. **The name is one sentence in three parts** (`.home-name__first`,
   `__lit`, and `__last`, their spaces kept, so it is read and copied
   whole), light above and below and heavy between. **The large part
   follows the column's width** (`cqi`; `.home-first` is the container):
   in a window wider than 600px two lines, “Liberation & Inclusion” taking
   the full line and “Translation” wrapping under it, and three at 600 and
   narrower (BVJ, 2026-12-02, Q451; one line from 900px until then), each
   breaking where its words wrap (“&” is joined to “Inclusion”), so
   nothing may balance it. The sizes are BVJ's, so they
   are held in `--home-size` on their own rules, and
   `featherboa-sizes` names them (`HOME_RULE`). A larger text size doesn't
   grow the two lines, or the first would no longer fit; the name stays
   larger than the claim. On a phone titles don't grow (`--heading-scale`).
   **From 900px the buttons and
   the Latest change line stand at the right**, level with the name's last
   part and the line under it: the `h1` is a subgrid of
   `.home-first__way`'s rows, so the two share a row and can't run into
   each other in any face or size, and where the buttons don't fit one
   row they wrap inside it (Continue reading's, near 900px). They follow
   the name in the page, which is the order they are read in and, under
   900px, the order they stand in. In OpenDyslexic they stay under the
   name until the column is 65em wide, the large part takes three lines
   under 900px and at the larger text sizes, never growing past what holds
   “& Inclusion” whole (12.2cqi), and no word is broken.
   Check a change at every width from 280 to 1920 in every face and
   size, with a Continue reading record and without.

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
`src/lib/whats-new.mjs`** (newest first, each `{ id, date, title, body }`),
and **nothing writes them automatically**: no feed carries the page and the
apps don't read it. It is **not Release Notes**, which hold changes to the
text and are drafted from pushes to `main`. The page has no row in any header
menu (the footer links it, and a menu carrying a "New" mark ends with "See
what's new"), so `places.mjs` names it as a page in no place. **`src/lib/news.mjs`
says where a header mark goes, by an entry's `id`; `whats-new.mjs` says what
the news is**, in the same id style, so a mark can name the entry it points
at. Words: no design code name, "Study" never "Study Desk"
(`test/whats-new.test.js`). Each entry's date is a draft until BVJ confirms it.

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
them): nothing forwards them, and the guesser finds no scripture in them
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
