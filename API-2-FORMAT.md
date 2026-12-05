# The content API, version 2 (draft 2)

**Status: draft 2, 2026-10-27. Merged in pull request #359 and served at `/api/data/v2/` (seen live
2026-12-03); the iOS app has stored it since 2.1 and bundles it since 2.2. What the apps found they
still need is under "Open", below.** Both apps' store releases (iOS 2.0.1, Android 1.2) were run
against a build of this branch on 2026-10-22: no request reached `/api/data/v2/`, and each app's stored
content was identical to a sync from `main` (`LIT Handoff/API-2-APP-CHECK-iOS-2026-10-22.md` and
`…-ANDROID-…`). Draft 1 was written on 2026-10-22 by the iOS app's Claude instance. Draft 2 folds in the review BDR accepted (`LIT Handoff/API-2-REVIEW-2026-10-22.md`, ten
tunings) and what building it showed. It sits beside `STUDY-DESK-FORMAT.md` on purpose: the two agree
on one text, and that agreement is the whole point.

**Decided by BDR, 2026-10-22:** one file per chapter, not per book; version 1 is kept indefinitely;
the review's tunings are adopted. **And 2026-10-23**, both apps recommending it: no content version
inside a chapter file; `content.json` hashed beside `v2.files`, as `v2.content`; no change list for now
(below). **And 2026-10-27, BVJ:** `anchorSpec` stays out of the chapter files and `books.json`, apps
check `api` alone, and the vectors refuse a change to the words under the same `api` (below). The
order across the three platforms: the website first (this branch), iOS ingests in its
November update, and Android runs the vectors in December and reads version 2's files after its first
synced release.

The reference is `scripts/lib/api2-core.mjs` (the rules, pure) and `scripts/build-api-v2.mjs` (the
files). The vectors the apps run are `test/fixtures/api2-vectors.json`.

## ⚠️ The one rule that protects the installed apps

**Nothing about version 2 goes into the version 1 manifest's `files` map, and nothing under
`chapters/` there is ever anything but a version 1 chapter.** An installed Android build recognizes a
chapter by matching `chapters/<book>-<n>.json` *anywhere* in a path and decodes it with every field
defaulted, so a version 2 file listed in `files` would replace the reader's chapter with an empty
one. Version 2's hashes go under a sibling key, `v2`, which both apps' decoders skip (iOS `Codable`,
Android `ignoreUnknownKeys`). `test/api2.test.js` holds the build to this, and the build itself
refuses a `files` map holding any path the shipping apps don't already know.

## Why

Today the apps receive each chapter as a list of HTML paragraphs (`/api/data/chapters/<book>-<n>.json`)
and each app parses that HTML itself to find the words, the verse numbers, the footnote letters, the
block ids and the bracket markers. Three things follow, and version 2 removes all three:

1. **Paragraph positions move.** When a block is merged or split (Matthew 20 on 2026-08-18, Romans 3
   on 2026-09-06), every mark kept in paragraph coordinates points at the wrong words until a
   re-anchor pass guesses. The Study Desk format already fixed the *address* of a mark (verse plus
   quoted words); the apps still have to derive it from HTML they parse themselves.
2. **Three parsers, one rule.** Each app must turn the HTML into the anchor text exactly as the
   website does (`STUDY-DESK-FORMAT.md`, "Anchor text"). Version 2 ships the rule's *output*, so
   there is one parser: the website's, checked against its own reference on every build.
3. **The reader's text box is shaped by the input.** One text box per chapter (iOS DA-B9d) needs the
   chapter's words and every position in one piece. Version 2 is that piece.

What it does **not** change: the website's pages (they keep rendering from the chapter JSON),
version 1 (built beside version 2 from the same source in the same run, unchanged byte for byte),
how BVJ writes, and the Study Desk record format.

## The one rule

**A chapter's `text` is exactly its anchor text** as `STUDY-DESK-FORMAT.md` defines it and
`chapterAnchorText` in `scripts/lib/anchor-text.mjs` computes it (`ANCHOR_SPEC_VERSION` 2): the
verses in number order, joined by one space, each verse's words with its number and footnote letters
dropped, block boundaries as one space, entities decoded, NFC, zero-width characters and soft hyphens
removed, the bracket markers stripped, whitespace collapsed, quotes and dashes as written.

**The build checks it.** For every chapter, `text` and every verse span must equal
`chapterAnchorText`'s, or `npm run build` fails before anything is published. On 2026-10-26: all 260
chapters identical (211 published, 49 placeholders), 6,561 verses, 2,257 blocks, 348 lines, 5,767
footnote letters placed.

**Offsets** are UTF-16 code units, `[start, end)`, as JavaScript, Kotlin and Swift's `utf16` view all
count. The text has nothing outside the Basic Multilingual Plane today, so they also equal code-point
offsets. Every offset is in the final, normalized text.

**The spec bump rule.** An app reads a file only when its `api` is one it implements, and **`api` is
the only number it checks.** A change to the rules that make the words (`text`, the verse spans, a
footnote's `text`) is a new `api` number and a new folder (`/api/data/v3/`), never a change to the
files under `/api/data/v2/`. So within one folder those rules never change, the `api` number stands
for them, and a client can never place a mark against words built by a rule it doesn't know (BVJ,
2026-10-27).

**The Study Desk's own rule number is not in a chapter file.** `ANCHOR_SPEC_VERSION`
(`STUDY-DESK-FORMAT.md`) also moves when only the way a mark is found again changes, which alters no
word in these files: spec 2 (2026-10-26, audit FA1-f) added rule e's two guards to `resolveAnchor`
and left every chapter's `text` as it was. Carried in each chapter file, such a change would alter all
260 files for nothing, and cut off any app checking the number. So `anchorSpec` appears only in
`v2/version.json`, the manifest's `v2` key and `content.json`'s header, as information (which Study
Desk rules the site follows; 2 today). Apps keep their own mark-finding code in step through app
updates and `anchor-vectors.json`, never through content.

**What catches a change to the words under the same `api`.** The vectors record a fingerprint of every
chapter's words (`words`: its text, verse spans and footnote texts), and `npm run build:api2-vectors`
refuses to write, and `test/api2.test.js` fails, when the words come out differently for a chapter
whose version 1 file hasn't changed, or for any of the vectors' copied inputs. That covers every
chapter **not edited since the vectors were last written**, and every edge case the vectors carry
(poetry lines, ⟦ ⟧ passages, italics, footnote letters, verse-number gaps, drafts). It can't tell a
rule change from an edit in a chapter edited in the same stretch; the copied edge cases are what still
catch a rule change there. The build's own check doesn't cover this, by design: it holds the served
text to `chapterAnchorText`, and moves with it.

## The files

All static, under `/api/data/v2/`, which both apps already resolve manifest paths against
(`/api/data/`), and which `public/_headers` already serves `no-store` like the rest of `/api/data/`:

| File | What |
|---|---|
| `v2/version.json` | the gate a version 2 app polls: `{ api, anchorSpec, version, contentHash, chapterCount }` |
| `v2/books.json` | `{ api, books }`: the 27 books in canonical order, each `{ bookKey, name, chapters, indexed: [bool per chapter] }` |
| `v2/chapters/<book>-<n>.json` | one per chapter, below |
| `v2/content.json` | every chapter in one file, `{ api, anchorSpec, version, contentHash, chapters: [...] }`, for the many-changes path and a first sync |

`version` is the build's content version, the same string `/api/version.json` carries. `contentHash`
is version 2's own (eight hex digits over every version 2 file's hash, as version 1 computes its own):
it moves when any version 2 file moves, which catches the one case `version` can't, a change to the
exporter alone with no new wording. **A version 2 app syncs when either differs from what it stored.**

## The manifest

`/api/manifest.json` keeps every byte it has today and gains one key after `files`:

```jsonc
"v2": {
  "api": 2,
  "anchorSpec": 2,
  "version": "v20261022.f40155c1",       // the same string as the top-level version
  "contentHash": "c427cb08",             // as v2/version.json
  "files": {                              // paths relative to /api/data/v2/
    "books.json": "<sha256 of the file>",
    "chapters/john-3.json": "<sha256 of the file>"
    // … all 260 chapters
  },
  "content": "<sha256 of v2/content.json>"
}
```

A new app diffs `v2.files` with the same hash-and-download code it uses for `files`. It keeps the hashes
it stores for `v2.files` apart from those for `files`: the names repeat (`chapters/john-3.json` is in
both), so one shared store would read each version's hash as the other's file changing and download every
chapter again at every sync. **`content.json`
is not in `v2.files`**, for the same reason version 1's `/api/content.json` is not in `files`: it is an
alternative way to get the same chapters, and a generic diff that saw it change would download it on
top of the chapters it holds. Its hash is `v2.content`, which also lets an app check the bulk file,
which neither app can do for version 1's today (BDR, 2026-10-23).

The `v2` key is added by `build-api-v2.mjs`, which runs after `build:manifest`, rewrites the manifest
with the same serialization, and leaves `build-api-manifest.mjs` itself untouched.

## A chapter

```jsonc
{
  "api": 2,
  "bookKey": "john",
  "chapter": 3,
  "indexed": true,                     // false = a draft (see below)
  "title": "John 3",
  "description": "John 3 in the Liberation and Inclusion Translation (LIT).",
  "topics": ["Nicodemus", "…"],
  "hash": "…",                         // SHA-256 of text as UTF-8, lowercase hex
  "text": "There was a Pharisee …",

  "verses":    [ { "v": 1, "start": 0, "end": 78 }, … ],
  "blocks":    [ { "id": "john-3-p1", "kind": "p", "start": 0, "end": 812 },
                 { "id": "luke-1-p17", "kind": "hbq", "start": 813, "end": 1104,
                   "lines": [ { "start": 813, "end": 869 }, … ] } ],
  "runs":      [ { "kind": "em", "start": 2191, "end": 2195 } ],
  "footnotes": [ { "id": "fn-a", "refId": "fnref-a", "label": "a", "at": 97,
                   "html": "…as in version 1…", "text": "…the footnote's anchor text…" },
                 { "id": "fn-ff", "refId": "fnref-ff", "label": "ff", "at": 5681,
                   "beforeVerse": 53, "html": "…", "text": "…" } ],   // optional key
  "marks":     [ { "kind": "disputed", "start": 1045, "end": 2584, "opens": true, "closes": true } ],
  "figures":   [ { "after": null, "html": "<figure>…</figure>" } ]
}
```

Field by field:

- **`hash`**: the SHA-256 of `text` encoded as UTF-8, written as 64 lowercase hex digits. It changes
  only when the words change: a block split, a footnote added or a topic retagged leaves it alone. A
  placeholder draft's is the hash of `""` (`e3b0c442…b855`). The apps use it to know whether any mark in the
  chapter's verses needs re-placing at all. **It covers the verse text only**: a pinned footnote or a
  note on a footnote is matched by that footnote's `text`, so an app re-checks those whenever a
  footnote's `text` differs from the copy it held, which it sees when the chapter's file changes.
- **`verses`**: `assembleChapter`'s spans, in number order. A verse running across a block boundary
  is one span. A verse-number gap (Matthew 17:21) is simply absent.
- **`blocks`**: one per `<p id>` or `<blockquote id>` in `paragraphs`, in order, with **BVJ's block
  id** (`john-3-p1`): the id the Study Desk calls permanent, retired when a block is merged away,
  never reused. `kind` is **`p`** or **`hbq`** (the site's own name for `<blockquote class="hbq">`, a
  quotation set as lines; not `poetry`, since the site's rule is that `hbq` means quotation, not
  poetry as such). A block's span runs from its first non-space character to its last; the one space
  between two blocks belongs to neither. **`lines`**, when present: an `hbq` block's
  `<p class="hbq-line">` children, or a `p` set as lines with `<br>` (2 Corinthians 6:2 is the one
  published case), each line's span in the same sense. The apps break the line where one ends; the
  text holds one space there, as the anchor rule says.
- **`runs`**: inline emphasis, one per `<em>` or `<strong>` element (`kind` `em` or `strong`), from its
  first non-space character to its last. An element crossing a verse boundary is one run and covers
  the space between the verses. On 2026-10-26 the text has 112 `em`, all in published chapters, and
  no `strong` (all 147 `<strong>` are in the placeholders' "still in progress" heading, which is not
  in `text`). Nothing else inline
  is in use: the whole corpus has `p`, `span.vglue`, `sup.vn`, `sup.fn-ref`, `a` (only inside
  `sup.fn-ref`), `blockquote.hbq`, `p.hbq-line`, `em`, `strong`, `br`, and the drafts' `figure`,
  `img`, `figcaption`, `h2`. Verse-number glue (`span.vglue`) is display logic the apps already own;
  they draw each verse number at its verse's `start`.
- **`footnotes`**: version 1's objects (`id`, `refId`, `label`, `html`) plus **`at`**, where the letter
  stood: it sat before `text[at]`, so a letter after a word is at the end of that word. Plus
  **`text`**, the footnote read by the format's own rule (block boundaries a space, other tags gone,
  entities decoded, then the normalization: `footnoteText` in `src/lib/desk-footnotes.mjs`, the
  string a `footnotePin` stores). Letters and ids are positional and shift when a note is added
  earlier in the chapter; the stable identity is the verse plus `text`, as the format has it. A
  letter ahead of the chapter's first verse marker (Colossians 4) is at `0`, the first verse's start,
  as the format files it.

  **`beforeVerse`** (optional, added 2026-12-04; BVJ, PR #790): the number of the verse whose number
  the letter is drawn just before, as in `ᵃ ¹` rather than `¹ ᵃ`. A letter normally follows a word and
  is drawn after it; this key is present only on a letter that follows no word (it opens its
  paragraph, or follows a space or an opening `⟦`) and is followed in the same paragraph by verse N's
  number, with nothing drawn between them. **An app that knows the key draws the letter just before
  verse N's number**, wherever it puts that number (after a `⟦` drawn at the verse's start, the letter
  goes between the bracket and the number, as the website shows John 7:53). **`at` is unchanged**,
  and is still where the letter is filed: the verse a pinned footnote belongs to doesn't move, and
  nothing but spaces lies between `at` and verse N's `start` (in John 7, `at` is verse 52's end and
  the paragraph break follows it). The key is absent, not `null` or `false`, on every other letter,
  and an app that doesn't know it draws the letter at `at`, as before. On 2026-12-04 it is on
  Colossians 4:1's `a` (`"beforeVerse": 1`, the note on the chapter break), John 7:53's `ff`
  (`"beforeVerse": 53`, the note on 7:53 to 8:11), and Matthew 15:5's `c`, which is awaiting a look
  (under "Open," item 2 (b)). The build sets it by rule (`lettersBeforeVerses` in
  `scripts/lib/api2-core.mjs`) and warns loudly about any case not yet reviewed.
- **`marks`**: the `⟦ ⟧` spans, which the anchor rule strips from `text`. A mark starts at the first
  word after its `⟦` and ends after the last word before its `⟧`, so a `⟦` standing ahead of a verse
  number starts at that verse. `opens` and `closes` say whether the chapter holds the `⟦` and the
  `⟧`: John 7:53–8:11 opens in John 7 (`closes` false, running to the end of the text) and closes in
  John 8 (`opens` false, starting at 0). The apps draw the brackets from these and keep them out of
  everything that leaves the app.
- **`figures`**: a placeholder draft's art, as HTML, placed `after` a block id (`null` at the top).
  **A `<figure>` appears only in a draft with no verse text**, which the chapter validator enforces
  (`no_figure_in_published_chapter`) and the exporter refuses to break, so no caption word can reach
  `text`. A placeholder's other paragraph (the "still in progress" heading the website stopped
  printing) is not served.
- **`indexed`**: `false` is a draft, and a draft comes in two forms. A **placeholder** has no verse
  text: `text` is `""`, there are no ranges, and its art is in `figures` (all 49 drafts on
  2026-10-26). A draft can also hold **the translation so far** while still `indexed: false`, as a book
  is imported ahead of its publication (no chapter does today): then it is served like any chapter,
  text and ranges, because version 2's text is the anchor text for every chapter, with no exceptions. **An app decides what a draft means from `indexed`, never from
  whether `text` is empty**: a Notebook record is never made on a chapter with `indexed: false`
  (`STUDY-DESK-FORMAT.md`, "Anchor text": drafts aren't covered), whatever it shows of the text.

**Not in a chapter file: the content version** (BDR, 2026-10-23). Draft 1 put `contentVersion` in
every chapter. With one file per chapter, that would change all 260 files' hashes on every publish, and
every app would re-download the whole New Testament for a one-verse change. The version is in
`v2/version.json`, the manifest's `v2` key and `content.json`; an app records it when it syncs, and a
record's `contentVersion` comes from there.

## The edges, which the vectors carry

Each is a whole chapter in `test/fixtures/api2-vectors.json`, or a hand-written case where the corpus
has none today:

| Edge | What version 2 does | Vector |
|---|---|---|
| A footnote letter at a verse's first word | `at` = the verse's `start` | `john-5` (fn-c, 5:5, which also explains the 5:4 gap) |
| A letter ahead of the first verse marker | `at` 0, `beforeVerse` 1 | `colossians-4` (fn-a) |
| A letter after a `⟦`, before a verse number that opens a paragraph | `at` the previous verse's end, `beforeVerse` the verse | `john-7` (fn-ff, 7:53) |
| A `⟦` ahead of a verse number | the mark's `start` = the verse's `start` | `mark-16` (16:9), `john-7` (7:53) |
| A mid-verse `⟧` | the spaces either side collapse to one; the mark ends before it | `john-9` (9:39) |
| A `⟦` running straight into the verse | as above | `john-11` (john-11-p16) |
| A `⟦` mid-paragraph | as above | `luke-22` (22:43) |
| Two marks in a chapter | two entries | `romans-16` |
| A mark that only closes, or only opens | `opens` / `closes` false, running to the edge | `john-8`, `john-7` |
| A quote inside a `vglue` span | nothing special: the quote is text | `john-11` (11:8) |
| A bare `<br>` in a plain paragraph | a space in `text`; a `p` block with two `lines` | `2corinthians-6` (6:2) |
| A verse crossing a block boundary | one verse span; the space between the blocks belongs to neither | `hebrews-2` (2:8–9), and synthetic |
| `hbq` blocks with lines, verse numbers mid-line | `lines` per `hbq-line` | `luke-1` (1:46–55, 1:68–79) |
| An `<em>` run crossing a verse boundary | one run over both verses and the space between | synthetic (none in the corpus) |
| A letter between two spaces | the spaces collapse to one, the letter sits before it | synthetic |
| A verse-number gap | the verse is absent from `verses` | `matthew-17` |
| A placeholder draft | `text` "", no ranges, its `figures` | `acts-2` |
| A draft holding the translation so far | text and ranges as any chapter, `indexed` false | synthetic (none in the corpus) |

## The vectors, and how the apps use them

`npm run build:api2-vectors` writes `test/fixtures/api2-vectors.json` (committed, on demand, like the
anchor vectors):

- **`hashes`**: for every chapter, `hash`, `words` (the fingerprint of its words, above) and `source`,
  the SHA-256 of the version 1 chapter file it was built from (the same hash the version 1 manifest
  lists for `chapters/<slug>.json`). An app
  derives the anchor text from its own copy of version 1 through its own implementation, hashes it,
  and compares, for each chapter whose version 1 hash equals `source`. The site's test does the same
  against `api2-core`, skipping chapters edited since the vectors were written.
- **`chapters`**: whole version 2 files for the edges above, each with its version 1 input copied in,
  so they stay valid as the corpus moves on.
- **`synthetic`**: hand-written inputs for edges the corpus doesn't have today.
- The header's `anchorSpec` is information only, like `v2/version.json`'s.

`test/fixtures/anchor-vectors.json` keeps proving the rule itself; this file proves the served output.

## The change list (none for now)

**Decided by BDR, 2026-10-23, on Android's recommendation: no change list for now.** An app knows
which chapters changed from their `hash`, and re-places the marks in those chapters' verses only (and
re-checks a footnote's pins and notes when that footnote's `text` changed; see `hash` above); it holds
the old and new text at sync time, so it can work out which verses changed itself if it ever wants to.
Revisit only if an app shows a need for verse-level detail. The reasoning, kept for that day:

Draft 1 proposed `v2.changes`: per chapter changed since the app's previous version, the verses whose
words differ, whether blocks changed, and which footnotes. The review proposed deriving it from the
release-notes pipeline (`scripts/lib/release-notes-core.mjs`) rather than a second diff. That proved
awkward, because the release notes don't line up with API versions as they are:

- `release-notes.json` is written per *publish* (a git range on `main`), by a workflow that commits
  after the content lands, and it is itself a synced file, so its own commit moves the content
  `version`. The content publish and its release note therefore arrive in two different versions,
  and nothing records which version an entry belongs to.
- So "changed since `previousVersion`" needs a link the files don't hold today. Three ways to make
  one (the first two touch BVJ's pipeline):
  1. **The release-notes workflow records the content version** each entry describes, and the
     exporter folds the entries newer than an app's version into `changes`. No new data, but it
     changes a workflow that is already subtle.
  2. **The build fetches the live `v2/content.json`** (as `fetch:podcast` fetches the feed, never
     failing the build) and diffs verse by verse. Exact, and no committed snapshot, but the build
     depends on the network for this one field.
  3. **No change list.** An app compares each changed chapter's `hash` and re-places only the marks
     in chapters whose hash moved, using `resolveAnchor`'s five answers. **This is the one chosen.**

## Serving both

Version 1 is unchanged: `build-api-json.mjs` and `build-api-manifest.mjs` produce `/api/` exactly as
before, and the `v2` key is the only addition to `manifest.json`. Version 2 is `build-api-v2.mjs`,
run by `npm run build` after `build:manifest` and `build:api`, reading the same chapter files. **Version
1 is kept indefinitely** (BDR, 2026-10-22): it is built from the same source in the same run and costs
nothing to serve, and the apps' oldest builds keep their text updates. Revisit only if a change to
version 1's shape is ever wanted, which its freeze forbids anyway.

Both apps bundle a copy of the content in their binaries; their refresh tools gain the version 2
paths when they ingest it.

## What each app then does

**iOS** (DA-B9b, c, d in `LITBible/ROADMAP.md`): ingest version 2 into the same tables, so the reader
doesn't notice at first; the HTML parser becomes a check against `text`; one prepared text per
chapter from `text` plus the ranges; then, measured first on the 13 mini, one text box per chapter.
The records the app already writes (verse, `exact`, `prefix`, `suffix`) place directly against `text`.

**Android**: its Notebook needs nothing from version 2. Android builds the same anchor text from
version 1 itself (`AnchorText`); on 2026-10-22 it matched version 2's `text` for all 210 published
chapters (the words, the SHA-256 and every verse span). A record's verse-and-words address is built
from that text when the record is written, with nothing new stored. In December Android runs
`api2-vectors.json` as a test, so the agreement holds. After its first synced release (Ash Wednesday
2027) it reads version 2's files, keeping their hashes apart from version 1's, and draws the reader from
`text` with `verses`, `blocks` with `lines`, `runs`, `footnotes` with `at` (and `beforeVerse`), and `marks` (not `figures`).
Version 1 stays needed until then.

**The website**: nothing. Its pages keep rendering from the chapter JSON; `/desk` already works in
anchor-text coordinates.

## BVJ's part

**Nothing changes in how the text is written.** Version 2 depends only on rules BVJ already follows:
never renumber a verse; retire a merged block's id rather than reuse it; keep the placeholder figure
to drafts that have no verse text yet (now checked by the validator). The text is still written in Word, imported to the chapter JSON, and
validated as today.

## Adding more later

Version 2 is meant to grow: more kinds of data will be synced to the apps beside the chapters (the
first likely one is the Greek-to-English word alignment, alignment phase 2, once BVJ publishes it). The
rules that let it grow without a version 3, or a broken app:

1. **Adding is not a new version.** A new kind of file under `/api/data/v2/`, a new field in an existing
   file, or a new `kind` value in `blocks`, `runs` or `marks` stays in version 2. **Changing what an
   existing field or file means, or removing one, is a new `api` number and folder**, as a new anchor
   spec is.
2. **Apps ignore what they don't recognize.** An unknown key in any file, an unknown path in
   `v2.files`, and an unknown `kind` in `runs` or `marks` are skipped; an unknown block `kind` is drawn
   as a plain paragraph (its words are in `text` either way).
3. **Apps pick files by their folder, from the start of the path** (`chapters/`, then the book and
   chapter), **never by matching a name anywhere in it.** Matching anywhere is what made a version 2
   chapter path dangerous to installed Android builds; version 2's own readers must not repeat it.
4. **A new kind of data gets its own folder**, one file per chapter where it is chapter-shaped
   (`words/john-3.json`, say), listed in `v2.files` like any other file. **Never inside a chapter
   file**: then a change to the new data doesn't move the chapter's file or its `hash`, and an app
   re-places a reader's marks only when the words change.
5. **Data laid over a chapter's text names the text it was made against**: its offsets are in that
   chapter's `text`, and the file carries the chapter's `hash`. An app that holds a different `hash`
   for the chapter knows the two are out of step and waits for the matching files rather than drawing
   at the wrong place.

For the word alignment in particular, two questions are BVJ's rather than technical: when it is
published (CLAUDE.md: not until it covers the whole New Testament), and its license, since it would
join the LIT's text to MorphGNT's word numbering, which is CC BY-SA.

## Open

1. **For BVJ, in review:** the shape as a whole, and whether he is content with the rules he already
   follows being load-bearing (see "BVJ's part" above).
2. **What version 2 needs for exact parity, from the iOS app (2026-12-03; updated 2026-12-04).**
   None of it is urgent: the apps keep drawing from version 1 until after the synced notebook
   launches.

   **How it was found.** The iOS app rebuilds every chapter's paragraphs from version 2 and compares
   them with what its reader builds from version 1 (`Scripts/v2-paragraph-census.sh` in the iOS repo,
   one of its release checks since 2026-12-03). On content version `v20261204.75192b4b`, after #781,
   209 of 260 chapters match exactly, and **the words match in all 2,306 paragraphs**, so every
   reader's highlight and note would land where it lands today. The seven chapters version 1 used to
   misread (Matthew 26 and 28, Luke 6, John 1 and 11, 1 Corinthians 16, 2 Corinthians 6) all match.

   **Done in #781 (2026-12-04):** the trailing spaces in Ephesians 1:1 and 1:2, and Matthew 12:21's
   stray comma. Thank you.

   **Two questions left, each a choice for BVJ.** Either answer works for the apps.

   - **(a) The "still in progress" notice on the 49 unfinished chapters** (Acts 2–28 and all of
     Revelation). Version 1 serves the art and then the notice, newly worded in #781; version 2 serves
     only the art (see `figures`, above). Since #781 says only the apps show the notice now, there are
     two ways to go:
     - **Serve it in version 2:** an optional `notice` on a placeholder chapter, holding the
       heading's HTML as version 1 has it. It is additive (rule 1 under "Adding more later"), and an
       app that doesn't know it skips it.
     - **Or the apps work out their own line,** as `DraftPage.astro` does on the website ("1 of the
       28 chapters of Acts is published so far"), from the chapters' `indexed` flags, which version
       2 already serves. Then version 2 needs nothing, and the hand-written notice can retire with
       version 1.

     Which would you rather?

     **BVJ (2026-12-04, PR #790): the apps work out their own line** from `indexed`. Version 2 needs
     nothing, and version 1 keeps its notice for apps that haven't updated. Why: a computed line
     can't go stale as more of Acts is published, as the hand-written one had until #781.

   - **(b) Where a footnote letter is drawn, when it stands just before a verse number.** Two letters,
     both drawn before the verse number in version 1:
     - **Colossians 4:1:** `a` is at `0`, and verse 1 starts at `0`. Nothing says the letter comes
       first, so an app draws `¹ᵃ`, where version 1 shows `ᵃ¹`.
     - **John 7:53:** `ff` stands after the opening `⟦`, before verse 53's number, at the start of a
       paragraph. Its `at` is `5681`, the end of verse 52, which is right for filing it: it belongs to
       verse 52, the verse in progress, which is where the iOS app files a pinned footnote today. But verse
       52's paragraph ends there too, so an app draws the letter at the end of the paragraph before.

     **Proposed: an optional `beforeVerse` on the footnote,** the number of the verse whose number
     the letter is drawn just before: `"beforeVerse": 1` on Colossians 4's `a`, and `"beforeVerse":
     53` on John 7's `ff`. `at` doesn't change, so no letter changes the verse it's filed under and no
     pin moves. It's additive, and an app that doesn't know the key draws what it draws today. The
     build would set it wherever a letter sits right before a verse marker in `paragraphs`. Today
     that is these two letters.

     **Or move the two letters in the source,** after the verse number. That settles it without a
     key, but it changes what the website shows. That one is a translation call, and yours.

     **BVJ (2026-12-04, PR #790): add `beforeVerse`,** as proposed, set by the build wherever a
     letter sits right before a verse marker. The letters stay where they are: both are notes on
     the section that begins there (Colossians 4:1's on the chapter break, John 7:53's on the
     passage 7:53 to 8:11), so standing before the verse number is part of what they say. The
     website's side builds it and adds it to the vectors; until then, version 2 doesn't carry the key.

     **Done (2026-12-04):** version 2 serves `beforeVerse` (see `footnotes`, above), and
     `api2-vectors.json` carries both letters in its `colossians-4` and `john-7` chapters, so the apps
     can build to it.

     **One more letter, found by the rule: for BVJ.** Matthew 15:4 ends `…they should certainly
     die.’ᵇ ᶜ ⁵`: the `c` (the citation of Exodus 21:17 and Leviticus 20:9) stands alone between two
     spaces, so by the rule it is drawn before 15:5's number, and version 2 now says so
     (`"beforeVerse": 5`), which is also how the website draws it. The note is about verse 4's quote,
     so the space before it looks like a stray one in the source. If it is, removing it (a typo fix in
     `matthew-15.json`) makes the `c` follow `b` and the key goes away by itself; if the `c` belongs
     where it is, `matthew-15:5` joins `BEFORE_VERSE_REVIEWED` in `scripts/lib/api2-core.mjs`. Until
     one or the other, the build warns about it.

   **When convenient, so that version 1 could one day be switched off.** BDR decided on 2026-10-22
   to keep version 1 indefinitely, so there's no hurry on these:
   - the 27 book introductions (`intros/*.md`)
   - the glossary (`glossary.json`)
   - the Translation Commitments (`translation-commitments.json`)
   - the release notes behind Translation Updates (`release-notes.json`); version 2 took "no change
     list for now" on 2026-10-23
   - the one image the text uses, `images/matthew-chiasm.png`

   **Topics need nothing:** the chapters' own `topics` rebuild `topics.json` exactly. All 4,847
   topic-and-chapter pairs match, names included.

## Where this came from

The iOS "seams" study of 2026-10-20/21 (`LITBible/ROADMAP.md`, DA-B9): the long-book stutter and the
selection limit were in the reader's text boxes, not the data; what version 2 does is make the
reader change cheap, retire three HTML parsers to one, and give every mark one address on every
platform. Draft 1 by the iOS instance; the review and BDR's decisions in `LIT Handoff/`, 2026-10-22;
draft 2 and the exporter on the website's branch `api-v2`.
