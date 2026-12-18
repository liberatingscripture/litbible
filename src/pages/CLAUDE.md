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
rule 8). Nine things to keep:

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
   pages, `/delete-account/`, the help page, the first-time card, the
   tour, and the account screens to all of it.
8. **The pages promise the service's notice, and name what it keeps**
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
9. **`/privacy` says what Cloudflare's record of requests shows LIT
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
   its own `<html>` and imports stylesheets only (`global.css` for the
   site's faces and colors, `pages/app-return.css`). With no pre-paint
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

## The podcast page (`found-in-translation-podcast.astro`)

`/podcast` redirects here. The "All Episodes" list is RSS-driven off the
`fetch:podcast` snapshot plus `podcastOverrides.json`. Above it sit three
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
`/read/1-corinthians`. A known book with a chapter it doesn't have
(`/john-30`) gets "Did you mean John?" instead of a redirect; anything else,
and no JS, leaves the page as it was.

## Measuring Read View

**Don't measure Read View with Cloudflare's Visits view.** A visit is a page
view whose referrer isn't the site, and Read View is reached almost only from
inside it (Chapter View's toolbar, the /read card, the search links), so it
barely appears there. Use page views, and remember one Read View page view
can hold a whole book where Chapter View logs one per chapter.
