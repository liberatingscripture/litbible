# LIT Bible

The website for the **Liberation and Inclusion Translation (LIT)** of the New
Testament — a trauma-informed, justice-oriented translation from the original
languages, produced by the [Liberating Scripture Collective](https://liberatingscripture.org).

Live site: **[litbible.net](https://litbible.net)**

## What this is

A static website with a **content-as-data** design. The scripture text lives in
the repository itself — 260 JSON files, one per New Testament chapter — alongside
Markdown for book introductions, a glossary, and articles. There's no database
and no CMS: the build reads these files and compiles a fast static site, plus
JSON APIs that the companion iOS and Android apps consume.

Built with [Astro](https://astro.build) and TypeScript. Scripture search runs
against a build-generated verse index (verse-exact results and deep links);
[Pagefind](https://pagefind.app) covers the glossary, articles, and book
introductions. No front-end
framework — interactivity is plain JavaScript layered on as progressive
enhancement, so the site works fully with JavaScript disabled.

On a computer the site also carries **Study** (called the Study Desk in the
code and its records): a reader's workspace beside the text, with notes,
highlights, bookmarks, pinned footnotes, the Greek behind each verse, sheets
for leading a group (on screen, on paper, or as slides), and collections,
all kept in the reader's own browser. Phones and tablets get the free apps
instead. Its rules start in `src/scripts/desk/CLAUDE.md`.

## Getting started

You'll need [Node.js](https://nodejs.org) at or above the floor in
`package.json`'s `engines` field: the higher of Astro's own minimum and what
the test suite needs (it relies on Node's built-in TypeScript type stripping).
`.node-version` pins the Node that Cloudflare Pages builds with; CI uses the
same major.

```sh
npm install        # install dependencies (also wires up the git pre-commit hook)
npm run dev        # start the dev server at http://localhost:4321
```

## Common commands

| Command | What it does |
| :------ | :----------- |
| `npm run dev` | Start the local dev server at `localhost:4321` |
| `npm run build` | Full production build into `dist/` (see pipeline below) |
| `npm run preview` | Build, then preview the production site locally |
| `npm run check` | Type-check `.astro`/`.ts` files |
| `npm run validate:chapters` | Check all chapter JSON files for errors |
| `npm run fix:chapters` | Auto-fix chapter JSON formatting |
| `npm run import:chapter` | Build chapter JSON from a Word master (see below) |
| `npm test` | Run the unit test suite |
| `npm run test:desk` | Run only Study's tests, for a faster loop while working on it |
| `npm run check:links` | Verify every internal link in a production build resolves |
| `npm run build:favicons` | Regenerate the favicon and app-icon set from the emblem SVGs (only needed when the logo changes) |
| `npm run build:apps-qr` | Regenerate the QR code the app announcement shows on a computer (only needed if its address changes) |
| `npm run build:greek` | Regenerate the data for Study's Greek tab in `public/greek/` from Greek source clones kept outside the repo (see `public/greek/CLAUDE.md`) |
| `npm run build:alignment` | Rescan the text for glossary-term renderings (only needed when the text or the glossary changes) |
| `npm run review:alignment` | Open the local review tool for that dataset (see below) |
| `npm run audit:alignment` | Check that reviewed alignment records still match the text (run after editing chapters) |

The production build runs in stages: refresh the podcast feed → generate topic
indexes → generate the verse search index → generate the glossary feed →
generate the mobile-app manifest → generate the JSON API (version 1, then
version 2) → generate chapter share images → compile the site with Astro →
build the Pagefind search index.

The mobile apps sync their content from the JSON API, so a few build outputs are
contracts rather than conveniences. Version 2 of that API (`API-2-FORMAT.md`)
serves each chapter as plain text with positions laid over it, beside version 1,
which stays exactly as it was; that spec opens with the one rule that keeps
installed app builds safe. The glossary feed is the fussiest of them —
its shape has several ways to fail silently on one platform only, all documented
in `scripts/lib/glossary-feed-core.mjs`. Read that header before changing how
glossary entries are written or generated.

A glossary entry that isn't ready yet takes `draft: true` in its frontmatter,
which hides it from the site, the search index, and the apps. Mark it rather
than deleting it — the alignment dataset is built by scanning these files, so a
deleted entry takes its reviewed records with it.

## Project layout

```
src/
  data/chapters/   # 260 chapter JSON files — the scripture text
  data/alignment/  # Where each Greek term's LIT rendering appears (see below)
  data/intros/     # Book introductions (Markdown)
  content/         # Glossary, articles, and the /apps page's sections (content collections)
  pages/           # Routes (scripture, glossary, articles, …)
  components/       # Reusable Astro UI components
  layouts/         # Page templates
  scripts/         # Client-side JavaScript (progressive enhancement)
  styles/          # CSS
scripts/           # Build & validation scripts (Node.js)
public/            # Static assets + generated output (API, search index)
workers/           # Cloudflare Workers, each deployed separately: the contact + app-support
                   #   forms, Study's notebook sync service (not open to readers yet), and
                   #   the counter for the content security policy's reports
```

## Editing the scripture text

Chapter content lives in `src/data/chapters/<book>-<chapter>.json`
(e.g. `john-3.json`). After editing any chapter file, run:

```sh
npm run validate:chapters
```

A git pre-commit hook also validates staged chapter files automatically, so a
malformed chapter can't be committed.

## Changing the /apps page

Every word, picture, button and background on [litbible.net/apps](https://litbible.net/apps)
lives in content files, and the page is edited in the **Apps Page Studio**, a
board on claude.ai that shows the real page: click anything to change it, then
send the batch. In a Claude Code session, type `/apps-studio` and Claude
applies it, opens a review with a preview link, and reports back on the board.
How it works is in `src/components/apps/CLAUDE.md`.

## Importing a chapter from Word

The translation is written in Word, one document per book, and those documents
are the masters. `npm run import:chapter` turns one into chapter JSON:

```sh
npm run import:chapter -- --docx="<path to a copy>" --book=philemon --chapter=1 --report
```

`--report` inspects and writes nothing, which is the normal first run. Copy the
master out of OneDrive and point at the copy — the masters are read-only from
this repo.

The importer's promise is fidelity, not tidying: **no visible character of the
master reaches the JSON altered**, apart from straight quotes becoming curly
and numeric ranges taking an en dash. Anything else it notices — a typo, a
quotation that never closes — it reports and refuses, so the fix happens in
Word and the two sides stay in step. `scripts/CLAUDE.md` explains why that refusal is
the feature.

## The alignment dataset

`src/data/alignment/` records where each Greek term's LIT rendering actually
appears in the text — the corpus-wide view a footnote can't give you, since a
footnote only ever speaks about its own verse. The glossary renders it as the
"Where it appears" list under each entry.

Unlike the rest of the generated output, these files are **committed**: they
carry review state, so re-running the generator merges with what a human has
already checked rather than overwriting it.

Every glossary term has now been reviewed verse by verse against the Greek, so
all of them publish a rendering list. Editing the scripture text can reopen
that — a new or reworded verse arrives unreviewed, and one unreviewed match on
an ordinary English word withholds its whole term until someone looks at it.

```sh
npm run build:alignment
```

Run it after editing the scripture text or the glossary. It isn't part of
`npm run build` — a build shouldn't rewrite files you've reviewed.

That protection cuts both ways: because a reviewed record is never overwritten,
rewording a verse leaves its record pointing at words the verse no longer has,
and nothing reports it. So after editing chapters, also run:

```sh
npm run audit:alignment
```

It re-checks every reviewed record against the current text and lists the ones
that no longer match. Delete a stale record rather than rejecting it — a
rejected record still counts as decided, so it would never come back around for
review.

### Reviewing it

The scan can only find renderings the glossary already lists, which is a real
ceiling: the glossary's headline for a term is rarely the only way the text
renders it. The review tool closes that gap by working from the Greek instead.
It lists every verse where a term's Greek word occurs, proposes a rendering
where it can, and records what you decide.

Because a rendering gets typed one verse at a time, it tends to fragment across
its own inflections ("cleanse", "cleansed", "cleansing" recorded as three
different things). The tool watches for that: it suggests a rendering you've
already established when you pick a new span, and its **Consolidate** control
proposes groups to combine. It only ever proposes. Whether two wordings are one
rendering is a judgment about the translation, so you pick the label.

```sh
npm run review:alignment
```

It opens on `localhost:4500` and saves each decision as you make it. It needs a
local copy of the [MorphGNT](https://github.com/morphgnt/sblgnt) analysis of the
Greek text — the tool tells you how to fetch one if it's missing. That copy is a
reference for the tool only; nothing from it is published, and it stays out of
the repository.

Clone it once somewhere permanent outside the repo and set `MORPHGNT_DIR` to
that path. Both this tool and `build:alignment` read the variable, so a single
copy serves every checkout instead of one per working directory.

## If something breaks badly

`DISASTER-RECOVERY.md` at the repo root lists every dashboard and secret
(by name, never value) behind the deployed site — Cloudflare, the domain,
email, the works — plus the from-zero redeploy path. Keep it updated when
an integration or secret changes.

## A note for contributors using Claude Code

This repo includes `CLAUDE.md` files with detailed operational guidance for the
[Claude Code](https://claude.com/claude-code) AI assistant — data formats, build
internals, and conventions. The root `CLAUDE.md` holds what applies everywhere
and indexes the rest, which sit beside the code they describe
(`src/data/chapters/CLAUDE.md`, `src/scripts/desk/CLAUDE.md`, and so on). They're
a useful deep reference for humans too.
