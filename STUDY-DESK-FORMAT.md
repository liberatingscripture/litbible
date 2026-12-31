# The Study Desk record format (`schema` 1, frozen on 2026-12-22)

**Status: frozen on 2026-12-22, at `schema` 1, with the merge vectors at
version 17 and the anchor vectors at spec version 4** (BVJ's yes of
2026-12-18 to BDR's proposal for how the freeze is declared; `STUDY-DESK.md`,
“Decisions,” 2026-12-22). `STUDY-DESK-ENCRYPTION.md`, with the service's
interface, froze with it. **From then on the website makes only additions
the apps can ignore** (principle 6), and the anchor and merge vectors are
the apps' contract: a change an app couldn't ignore would be a new
`schema`, never a quiet edit. Every point this file marked for BDR to
confirm, review, or answer was answered by 2026-12-18 (“Still open in this
file”). **`main`'s copy of this file stays behind the one on
`claude/featherboa-build` until Featherboa launches** (#736), and that one
is the frozen text.

It began as a draft for the website and both apps to agree, written
2026-10-05 (draft 1, with draft 2's additions). **The website's Study Desk
preview writes and reads it** (behind `?desk=on`, not yet released): its
notebook, its export files and opening them, which merges through
`src/lib/desk-merge.mjs`. **iOS's 2.3 writes saved passages, bookmarks,
collections, labels, and the trash in it, and Android builds its record
merge to it after the freeze** (each app's entry of 2026-12-18 in
`STUDY-DESK-FOR-THE-APPS.md`).
Audit FA1-f (2026-10-26) brought this file into line with the website's code;
what that changed for the apps is listed in `STUDY-DESK.md`, "One notebook,
three homes" (its 2026-10-26 note for BDR's Claude). It answers the iOS reply's W1 (the text rule and its
test vectors) and W6 (every kind of record the website will ever store), and
the Android reply's A-F1 to A-F13. `STUDY-DESK.md` holds the plan and the
decisions; this file holds only the format.

**It doesn't depend on where notes are kept.** Whether they live in the
reader's iCloud and Google Drive (plan A) or in a LIT service (plan C since
2026-10-07, end-to-end encrypted; formerly plan B) was open when this was
written; **plan C was chosen on 2026-11-23** (`STUDY-DESK.md`, "Decisions",
2026-11-23). This file describes the records themselves: what a note *is* and
which fields it has. A short section at the end maps them into each store,
and `STUDY-DESK-ENCRYPTION.md` is the spec for the service's.

Three files go together:
- this one, the spec;
- `scripts/lib/anchor-text.mjs`, the reference implementation of the text
  rule and of finding a mark again. Its pure half lives in
  `src/lib/anchor-core.mjs` (since 2026-10-05), because the website's pages
  use it too, and `anchor-text.mjs` re-exports all of it, so this is still
  the one file to read;
- `test/fixtures/anchor-vectors.json`, the test vectors, made by
  `npm run build:anchor-vectors`. Every input is copied into the file, so it
  stays valid as the translation changes. Each app runs it in its own tests.
  This repo's `test/anchor-text.test.js` checks it against the
  implementation.

Questions on the format were marked **Open**, and none is left in
`schema` 1. Decisions only BVJ and BDR can make are listed in
`STUDY-DESK.md` ("To be decided").

## Principles

1. **One logical record per mark.** A highlight and a note are separate
   records (both apps already work this way). A note on highlighted words is
   two records sharing a target.
2. **Stores are homes, not formats.** iCloud, Google Drive, a LIT service and
   the export file each hold the same logical records. All merging happens in
   the clients.
3. **Offsets are never shared.** Each client keeps its own offsets on the
   device. A shared record carries verses and quoted words only.
4. **`modified` changes only when the reader changes something.** Re-placing
   a mark after a content update is not an edit, on any client.
5. **Find for display, never write back.** A client that re-finds a mark
   after the text changes shows the result. It writes only when the reader
   acts on it: Keep, Mark the new words, an edit, or Delete.
6. **Keep what you don't understand.** Every client preserves record kinds
   and fields it doesn't know and writes them back untouched.
7. **A client on older text never corrects a record made on newer text**, and
   the reverse. `contentVersion` says which text a record was made against.

## Fields every record carries

| Field | Meaning |
|---|---|
| `id` | A UUID. Both apps' existing UUIDs carry over unchanged |
| `kind` | One of the kinds below |
| `schema` | The format version this record was written in (1) |
| `created` | When the reader made it: ISO 8601 in UTC, ending in `Z` (below) |
| `modified` | When the reader last changed it (principle 4), in the same form |
| `client` | What wrote it last, e.g. `web/2026.10`, `ios/2.1`, `android/1.4` (A-F11) |
| `contentVersion` | The `version` from `/api/version.json` the client had when the record was made, e.g. `v20261004.5d2c847d` |
| `labels` | IDs of the reader's labels (M8); may be empty |

Each is **required** of a live record (a trash record is judged as its kind
section says): `labels` may be `[]` but not absent, and `client` and
`contentVersion` are strings. The website skips a record without them when it
opens a copy.

**Times** (`created`, `modified`, a trash record's `deletedAt`) are written
in UTC **with `Z`**, never an offset: `2026-10-26T14:03:09.512Z`. Fractions of
a second are optional and may have any number of digits; the website writes
three (JavaScript's `toISOString()`). When it opens a copy, the website skips,
and reports, any record but a trash record whose `created` or `modified`
isn't in this form, so such a record written with `+00:00` would never reach
it. **A trash record's times are in this form too** (since 2026-12-18:
both apps answered ask 8 that they have never written one in another form,
so the format asks it of every record, as the ask proposed). The website
still opens a trash record whose times merely parse, as before, but the
notebook service refuses a row whose `modified` or `deletedAt` isn't in
this form (the encryption spec's “Records”), so such a record, which only a
file made by hand could hold, stays on its device. Clients compare times as instants, not as strings, so
`…09.5Z` and `…09.500Z` are the same time.

**A record is at most 1 MB as JSON, whatever its kind or schema** (audit 3
SEC3-1; BVJ's decision 7, 2026-11-07; **confirmed by BDR, 2026-12-18**). The limits a
kind carries (a note's 64 KB body, a sheet's 512 KB) apply only to records a
client can edit, so a note from a newer schema with a 40 MB body was kept,
drawn, backed up, and would have synced. The website's `validateRecord`
refuses any record whose serialized size passes 1 MB, with a reason in the
import's report, and the same ceiling should stand at the apps' import and
at sync. It is far above every real limit, so a newer client's records are
never touched by it, and a kept record is still never rewritten (SEC Q2,
option B).

**How a length is counted** (2026-11-26; what the website does,
**confirmed by BDR, 2026-12-14**, ask 22). This file counts in four units. Every client counts each one
the same way, or a record one client accepts another refuses:

- **A field's limit in characters counts code points** (Unicode scalar
  values). These fields are a label's `name`
  (200), a bookmark's `name` (40), a sheet's `title`, `subtitle`, and prompts (200 each), a blank's
  `hintText` (100), and a collection's `name` (200), `description` (1,000),
  a heading's `text` (200), and a text's `html` (10,000, its tags
  included; BDR's line, BVJ's yes of 2026-12-10). Count with JavaScript's
  `Array.from(text).length`, Swift's `text.unicodeScalars.count`, or
  Kotlin's `text.codePointCount(0, text.length)`. Never use Swift's
  `count`, which counts graphemes. So “🙂” is one, and a family emoji built
  from several joined code points is several. The website's checks count
  this way (`chars` in `desk-records.mjs`, `desk-sheet-format.mjs`, and
  `desk-collection-format.mjs`). Its forms may stop sooner, since HTML's
  `maxlength` counts UTF-16 units; that only keeps a name inside the limit.
  Its bookmark form cuts between graphemes, so no emoji is split
  (`cleanBookmarkName`).
- **A note's `body` and `bodyHtml` count UTF-16 code units**: at most
  65,536 for `body` (`MAX_NOTE_BODY` in `desk-records.mjs`), and 131,072,
  twice that, for `bodyHtml` (kind 2; BDR, 2026-12-11). The “64 KB” above
  is `body`'s count, not a number of bytes. **`bodyHtml` counts UTF-16
  units, not code points as a text's `html` does**, though both hold HTML
  in one form: it is a copy of `body`, so it counts as `body` does.
- **Anchor text counts UTF-16 code units**: its offsets, the 32 of
  `prefix` and `suffix`, and the counts in “Finding a mark again” (“Anchor
  text”).
- **A size in KB or MB is bytes of the record's JSON in UTF-8**: a record's
  1 MB (1,048,576 bytes), and a sheet's and a collection's 512 KB (524,288).

The notebook service's own limits are counted in UTF-16 code units
(`STUDY-DESK-ENCRYPTION.md`, “How values are spelled”). Those limits are on
the service's requests, never on a record's fields, which the service can't
read.

**Canonical JSON** (Android's request, 2026-12-18): where this file settles
a tie by the copy whose canonical JSON sorts first, or by “the smaller
JSON,” it means the text `canonical` in `src/lib/desk-merge.mjs` writes,
with no white space: each object's members sorted by key at every depth,
each array in its own order, and every key and value as JavaScript's
`JSON.stringify` writes it (a string escapes only `"`, `\`, and characters
below U+0020, those as `\b`, `\t`, `\n`, `\f`, `\r`, or `\u00` with two
lowercase hex digits; the format's numbers are whole, in plain decimal).
Keys sort, and two such texts compare, by UTF-16 code units, as JavaScript
compares strings.

A record about the text also carries **where**:

| Field | Meaning |
|---|---|
| `bookKey` | The site's slug (`romans`, `1corinthians`): the same keys both apps and the release notes feed's `location` use |
| `chapter` | Chapter number |
| `verse`, `endVerse` | The first and last verse it touches |

`chapter`, `verse`, `endVerse` and a footnote's `n` are JSON integers, never
strings (`3`, not `"3"`), with `verse` 1 or more and `endVerse`, when present,
no less than `verse`. The website refuses a record that breaks this as out of
range (audit 8 DI8-6).
**Neither `verse` nor `endVerse` may pass 200** (Audit 8 GF8c-1; BVJ's
direction 2026-11-10, going with Claude's recommendation; **kept by BDR,
2026-11-29**), in a record or in a sheet's passage (`MAX_VERSE` in
`src/lib/desk-sheet-format.mjs`). No chapter in either testament reaches it
(the New Testament's longest has 80 verses, Psalm 119 has 176), so the
ceiling never depends on the text's verse counts and an app can apply it
without them. Without it a crafted or mistaken "John 3:16–20000000" (a
backup, an edited Markdown copy, an app bug) was valid, and every reader that
walks a range verse by verse froze the page for seconds or ran out of room. A
record past it is refused as out of range at import, and should be at sync.
The website also clamps a range to its chapter's last verse wherever it walks
one, and **each app trims a range to its chapter's last verse too** (BDR,
2026-11-29, ask 1: keep 200 in the format, and the apps trim as well;
`STUDY-DESK-FOR-THE-APPS.md`, “BDR's answers to the calls left for BDR”).

OSIS (`Rom.8.3`) is derived from these for the W3C export, using a table
generated from `src/data/books.js` (A-F9). It's never stored.

## The kinds

1. **`highlight`**
   - `color`: `yellow`, `green`, `blue` or `pink`;
   - `quote`: the anchor;
   - `verseCopy` and `verseCopyAsOf`: the verses' anchor text when it was
     made (A-F8). A record that existed before this format can't recover its
     original wording, so it says when its copy was taken.
2. **`note`**
   - `body`: plain text, always displayed as text;
   - `bodyHtml`, optional: **a formatted copy of `body`** (ask 29: the
     shape BDR's of 2026-12-10, the name and the limit BDR's of
     2026-12-11, #859, which BVJ left to BDR: “Defer Ask 29 to BDR”), in
     a collection Text's form (`<p>`, `<br>`, `<strong>`, `<em>` and
     `<u>`, with no attributes; “Collections (kind 12),” `text`), so kept
     to bold, italics, and underlining. **`body` stays the plain words, and
     wins**: no markup ever goes in `body`, and a client shows the copy
     only while its plain words (`collectionTextWords`) are the same as
     `body`, and shows `body` otherwise. So an app that doesn't know
     `bodyHtml` shows the note as now, and an edit to `body` by a client
     that doesn't write the copy just drops that note's formatting.
     **At most 131,072 UTF-16 code units, counted as `body` is** (twice
     `MAX_NOTE_BODY`; “How a length is counted”): a note whose copy would
     pass it is written without the copy, so its words are never cut. No
     new `schema`: a client that doesn't know the field keeps it
     (principle 6), so an older app can still edit the note. **No client
     writes it in version 1** (BDR, 2026-12-09: later); the shape is
     here before the freeze so every client built before then is ready
     for it. **Until a client writes or draws it, none need check it, and
     the website's `validateRecord` doesn't** (2026-12-12): `body` holds
     the words either way, so refusing a note for its copy would lose
     words a client can show, and on the website, where every save passes
     the check, it would refuse the reader's own edit to that note. A
     client that writes or draws it checks it then, as a text's `html` is
     checked (`collectionTextHtml(copy) === copy`) and within its limit,
     and shows `body` for a copy that fails (the website's reading of
     “`body` wins,” **confirmed by BDR, 2026-12-12**);
   - `marker`: `note`, `emphasis`, `question`, `heart`, `lightbulb` or
     `flame`. N6's question is the `question` marker.
     **The `ribbon` marker left the format on 2026-11-23** (the call's
     decision that the bookmark picture leaves the apps' note markers, and
     BVJ the same day: “Yes, the awareness ribbon marker goes too”; written
     here in step 4d, 2026-11-24). It was `bookmark` until 2026-10-23 (E10).
     **Every client reads `ribbon` and the older `bookmark` as `note`**, as
     iOS already reads an old `star` as `emphasis`, and writes neither name.
     Nothing stored is rewritten: a note keeps the name it has on disk until
     the reader next changes it, when it is written with the name it reads
     as. A note a trash record holds is read the same way. **Every client
     reads every old name** (audit 3 DI3-5, 2026-11-07): an iOS note from
     before a rename still carries the old name on disk and reaches the
     website in a backup or a sync, where a name it doesn't know is refused.
     The website's `RENAMED_MARKERS` holds `ribbon → note`, `bookmark →
     note`, and `star → emphasis` (merge vectors
     `migrate-a-ribbon-marker-reads-as-note`,
     `migrate-an-old-bookmark-marker-reads-as-note`,
     `migrate-a-ribbon-marker-held-in-the-trash-reads-as-note`,
     `migrate-a-ribbon-marker-and-the-note-it-reads-as-are-one-record`, and
     `migrate-an-old-star-marker-reads-as-emphasis`; version 9, **confirmed
     by BDR, 2026-12-14**). **Every marker name either app has written is
     a current marker or one of these three** (ask 4: iOS answered on
     2026-11-24 and Android on 2026-11-29), as long as `bookmark` stays
     among the renamed markers.
     Whether a reader is told that a note's marker
     changed is each client's own (the call's decision lets the apps show
     a quiet notice; the website shows none). **`marker` is required**
     (audit 8 DI8-6): a note
     without one is refused, so a client that shows a note with no icon
     writes `note`;
   - `quote`, optional: a note on a whole verse has none;
   - `verseCopy`, `verseCopyAsOf`.

   Instead of verses, a note's target may be:
   - a **footnote**, given by its verse and the footnote's quoted words, never
     its letter (M11). **The website's proposal, built on its preview
     2026-10-20, confirmed by BDR 2026-10-23**: the footnote is named
     exactly as a `footnotePin` names it (kind 11), by the verse whose text
     holds its letter, `footnote` (its full text in the same normalized
     form) and `n` when that verse has two or more identical footnotes. Such
     a note has no `quote` and no `verseCopy`: its words are the footnote's,
     so it is found again, and carries the change notice, by kind 11's rule
     (found, moved, changed or lost), never by its verse's wording. Keep
     rewrites `footnote`, the verse and `n`, as for a pin. The apps carry it
     untouched until they show it (principle 6); one that reads it as a note
     on the verse loses nothing, since the fields stay. **Withdrawn**
     (BVJ, 2026-11-10; STUDY-DESK-FIXES.md, E79): the website no longer
     makes or shows a note on a footnote, and the apps need not build one.
     `footnote` and `n` on a note stay reserved and are carried untouched
     (principle 6): the website reads such a note as a note on its verse,
     as the paragraph above already lets an app do, and its validator no
     longer checks them. **Neither app ever wrote one** (BDR, 2026-12-18,
     on the pull request that froze this file): on iOS a note has no
     footnote field, and a pinned footnote carries no text and is written
     as `footnotePin`; on Android a pin is written with no note text;
   - a **glossary term**, given by `glossaryId` with no verse (N2);
   - **provisionally** (N11; the website's proposal for draft 2, built on its
     preview 2026-10-08): a **glossary entry's own text**, given by
     `glossaryEntry` (the entry's id), or an **article's**, given by
     `article` (its slug, which `src/data/article-slugs.json` keeps from
     changing silently). Either may carry a `quote` of the entry's or
     article's words (see "Anchor text for prose" below) and `targetTitle`,
     a copy of its title for lists. Website only unless BDR changes the
     apps, which carry such a note untouched (principle 6).
3. ~~**`hidden`**~~ (N8): **dropped 2026-11-23** (BVJ and BDR on the call:
   the hidden passage is dropped from the website and both apps; taken out
   of this file and the website's code in step 4d, 2026-11-24). The number
   is kept so the kinds after it don't move. It was a verse range the reader
   had hidden until they chose to show it, with an optional note to self in
   `body`. It was never switched on, on the website or in either app, so no
   record of this kind should exist. **A client that still meets one treats
   it as any kind it doesn't know** (principle 6; this sentence is Claude's,
   step 4d, **confirmed by BDR, 2026-12-14**): it keeps the record, carries it through
   a merge, a backup, and a sync as it arrived, never edits it, and **hides
   nothing because of it**. On the website it is a plain "Item" row on the
   notebook page, where the reader can delete it; it is never a search
   result and never drawn on the text; a backup carries it whole (in the
   Web Annotation file under `lit.records`, never as an annotation), and
   the Markdown file leaves it out. Merge vector
   `keep-a-hidden-record-arrives-as-it-is` (version 9).
4. **`bookmark`** (B2; E9; E324): **a bookmark that moves** as the reader
   reads. **Since 2026-12-12 it is that alone** (BVJ, answering BDR's #864;
   confirmed by BDR 2026-12-13; built on the website): the bookmark that
   stayed put is kind 13, a saved passage, and the two are unrelated kinds
   (“Saved passages (kind 13) and bookmarks that move,” below, says why and
   how old records read).
   - **One verse, always**: `endVerse` equals `verse`.
   - **`follow: true`, always** ("Move as I read"). No client writes a
     bookmark without it, so a client that still reads the old rule (a
     bookmark without it stays put) moves it too; one that arrives without
     it is a saved passage (“Reading the old shape,” below). When the reader
     opens a bookmark and reads on, the client moves it to the verse they
     are reading, only while they stay in that book and only in the tab
     they opened it in (the website writes a move at most every second, 4
     seconds until 2026-11-05 (E45) and 2 until 2026-12-07 (E267), and
     `modified` moves with it). It is the reader's reading, so it makes no
     undo step. Other clients may choose their own rule for when to move it;
   - **`name`, required and unique** (BVJ, 2026-12-12: bookmarks “can have a
     ‘name’ instead, which would be unique to each one”): up to 40
     characters, counted in code points (“How a length is counted”). Two
     names are the same when they match without regard to case or to spaces
     at either end, so “Sermon prep” and “sermon prep ” are one name. A
     client refuses a new bookmark, or an edit, whose name another live
     bookmark already has. **A merge can still bring two bookmarks with one
     name**, when two devices each made a “Sermon prep” while apart: both
     are kept, and no client renames either on its own, since an automatic
     rename is an edit and two devices could trade renames back and forth;
     a client shows each with where it rests until the reader renames one.
     One with no `name` reads an old `label` as its name, and with neither
     a client shows it as “Bookmark” and the next free number until the
     reader names it (“Reading the old shape”). These three rules are
     Claude's, with BVJ's yes of 2026-12-12 (“Confirm your three rules”),
     confirmed by BDR 2026-12-13. `name` replaces the optional `label` that
     left on 2026-12-01 (BVJ, on BDR's E237: “The apps haven't done
     anything yet with bookmark names. Just remove it”);
   - **`labels` is `[]`** (BVJ, 2026-12-12: the saved passages “should get
     the labels. Bookmarks (which move) should not”): every record carries
     the field (“Fields every record carries”), and no client offers labels
     on a bookmark. Labels a bookmark already holds (only the website's
     preview wrote them) are kept untouched and shown nowhere (principle 6);
   - an optional `from`: how the reader got there (a search, an episode, an
     intro);
   - **`placedAt` and `editedAt`** (audit 3 DI3-3; **BVJ's decision 2,
     2026-11-07, on Claude's recommendation; merge vectors version 5; kept
     by BDR, 2026-11-29**): two more stamps beside `modified`, in the
     same form. `placedAt` is when the bookmark's **place** last changed
     (`bookKey`, `chapter`, `verse`, `endVerse` and `contentVersion`, the
     text it was read on); `editedAt` when anything else did (`name`,
     `labels`, `follow`, `from`, and any field a client adds). A write
     moves the stamp of each group it touches to the new `modified`; a
     move as the reader reads writes the place and `placedAt` only. Under
     "Clocks": two copies that both carry the stamps merge **by group**, the
     place from the copy whose `placedAt` is later and the rest from the
     copy whose `editedAt` is later, with `modified` and `client` from the
     copy whose `modified` is later; a copy without both stamps merges
     whole by rule a as before, so an app that hasn't adopted them still
     syncs, and gains them on its next write by a client that has. The
     only field-level rule in the format, and confined to this kind. Why: a
     bookmark that moves as the reader reads is written every second or two,
     so by the whole record a rename, a label, or "Move as I read" turned
     off on another device always lost to the reading device's next move,
     which also turned the switch back on. (Stopping the follower when the
     record changed under it was weighed and would not help: a reading
     device's every write arrives newer than the edit from elsewhere.)

   **No limit on how many** (BVJ, 2026-12-12: “No limit”), in place of the
   website's six. Nothing in the data depends on the number, since only the
   bookmark being read with is written as the reader reads; each client's
   own lists deal with a long one.

   **A ribbon is a bookmark** (E9, BVJ 2026-10-22; **accepted by BDR,
   2026-10-23; built on the website 2026-11-02**). The feature the website's
   preview first called a ribbon, a `place` with `ribbon: true` and a `name`,
   has been folded into this kind. Any client that meets one reads it as a
   bookmark: the same `id`, its `name` kept as the bookmark's `name`,
   `follow: true` added, `ribbon` dropped, every other field as it was,
   `modified` unchanged (reading isn't an edit). A trash record that holds
   one is read the same way, and its `deletedKind` becomes `bookmark`.
   Writing a bookmark writes the new shape. Only the website's preview ever
   wrote a ribbon, so an app holds none; the merge vectors' `migrate` cases
   (version 3) cover it for a client that wants to. No client builds a
   separate ribbon kind.

   ~~**Open:** whether the apps' `bookmark` marker on a note becomes this.~~
   **Settled 2026-10-23:** a bookmark is its own kind, and the note marker,
   now named `ribbon` (kind 2), stays a note's glyph. **E10, decided by BDR
   2026-10-23:** the note marker is renamed `ribbon` (kind 2's `marker` list
   above says so). Its picture and color stay the same; the red bookmark
   glyph is never called a ribbon. Every client reads an old `bookmark` as
   `ribbon` and writes `ribbon`, as iOS reads an old `star` as `emphasis`.
   (The other option, retiring it, was not taken.)
   **Retired after all, 2026-11-23** (kind 2's `marker` says how): the note
   marker `ribbon` left the format, and `ribbon` and `bookmark` on a note
   both read as `note`. The word "ribbon" now names nothing in the format
   but the old `place` this section folds into a bookmark.
5. **`place`** (B1): `name` (empty for a book's own "Continue reading"
   place), and a verse. Places are stored as verses, never scroll positions
   (A-F13). **Reading places don't sync in version 1** (BVJ, 2026-10-29;
   maybe in version 2): each device keeps its own. **On the website,
   "Continue reading" and Read View's per-book places are not `place`
   records**: they stay in their own browser storage, and nothing but
   "Continue reading" is listed. **`ribbon: true` retired on 2026-11-02**
   (E9; see kind 4): the website no longer writes a `place` at all, and reads
   an old ribbon as a bookmark. A `place` another client wrote is carried as
   it arrives and isn't listed. If reading places sync in version 2,
   "Continue reading" would be the only `place`, one per book, and no named
   place exists.
6. ~~**`legend`**~~ (H1): **dropped 2026-10-07** (BVJ with BDR; colours carry
   no named meanings). The number is kept so the kinds after it don't move.
   Draft 1 had: the reader's meaning for each of the four colours, one per
   reader.
7. **`markRule`** (H2): a glossary term, a book and a colour, worked out
   from the published alignment on each load.
8. **`label`** (M8): a name, up to 200 characters (the website's
   `LABEL_NAME_MAX`, audit 3 SEC3-4; its form stops at 60). Records list
   the labels on them. **Saved passages (kind 13) and saved footnotes
   (kind 11) take labels** (E324; BVJ, 2026-12-12; confirmed by BDR
   2026-12-13), and bookmarks did before them (E149). A client offers
   labels on no other kind, and keeps any other kind's `labels` untouched
   (principle 6). The website
   calls them **"Labels"** (confirmed by BVJ, 2026-11-24), and keeps names
   unique ignoring case and accents: a new label matching an old one reuses
   it. **Two label records with one name are one label** (BVJ, 2026-11-10,
   Audit 8 decision 3, for BDR): two devices that each made "Sermon prep"
   before they met keep both records, and a merge changes neither, nor the
   ids on any record. A client joins them where it reads them: it shows one
   label, under the id of the record with the earliest `created` (ties by
   id) and with the `name` of the one with the latest `modified` (ties by
   id), so every device shows the same label from the same records.
   Renaming it renames every record of it; deleting it deletes every record
   of it and takes all their ids off the records carrying them; taking it
   off one record takes every one of its ids off. An app that shows labels
   separately is not wrong about the data, only shows the name twice.
9. **`sheet`** (S1–S10, M9, D9): one document the reader builds, for a
   study group, a sermon, a class or anything else. **The website's
   proposal of 2026-10-18 (phase 3b), approved by BVJ the same day.** The
   website edits it, and the apps may from their release around February
   (BDR's plan and BVJ's yes of 2026-12-10); a client that doesn't edit
   sheets carries it untouched (principle 6, C8). Its shape is under
   "Sheets (kind 9)" below.
10. **`trash`** (M7): the whole deleted record for 30 days. After that the
    deleted record (`record`) is dropped and the rest is kept indefinitely,
    as a **tombstone**, so a stale backup can't bring a deleted note back
    (A-F10). A tombstone keeps the fields every record carries, `deletedId`,
    `deletedKind` and `deletedAt`; only `record` goes, and dropping it
    leaves `modified` as it was, since the reader changed nothing.
    Deleting means removing the live record and writing this one, never
    flipping a flag on the live record (iOS found flag flips unreliable).
    **For draft 2** (BDR, 2026-10-09, rule c): the 30-day trash and the
    marker kept forever stand, and the record also carries the deleted
    record's **kind**; restoring re-creates the record under the same id.
    The website names the field `deletedKind`, beside `deletedId` and
    `deletedAt` (built 2026-10-12; a trash record written before then takes
    the kind of the record it holds).

    **What a trash record must carry to be read** (audit 8 DI8-6): only
    `id`, `kind`, `modified`, `deletedId` and `deletedAt`. The other common
    fields (`labels`, `client`, `contentVersion`, `created`) are written as
    for any record but not required of a trash record, and `deletedKind` may
    be absent (the kind of the record it holds is taken, as above). Its
    `record`, when present, is checked as a live record of its kind, as the
    next paragraph says.

    **A deletion whose held copy can't be read is kept as its tombstone**
    (audit 3 DI3-4; BVJ's decision 8, 2026-11-07; **confirmed by BDR, 2026-12-18**).
    When a trash record arrives well formed (`deletedId`, `deletedAt`) but
    the copy it holds fails the receiving client's checks (a marker it
    doesn't know, a body over its limit, a verse out of range), the client
    writes the trash record without `record`, keeping `deletedId`,
    `deletedKind` and `deletedAt`, and tells the reader its words couldn't
    be read, so it can't be restored. Skipping the whole trash record, as the
    website did until then, lost the deletion itself: an older backup, or a
    device that hadn't seen it, brought the record back.

    **Two trash records for one deletion** (two devices each deleted the
    record before they met) **collapse to one. The website's proposal,
    2026-10-12, confirmed by BDR 2026-10-23:**
    - **The later deletion is kept**: the survivor is the trash record with
      the later `deletedAt` (on a tie, the lower `id`), so every client
      keeps the same id. That is rule b's "the later action wins": an edit
      made between the two deletions doesn't bring the record back.
    - **The newer content is kept**: the survivor's `record` and
      `deletedKind` come from whichever trash record holds the more
      recently modified copy (rule a), or the only one still holding
      content. Each device saved the copy it had when it deleted, so the
      later deletion can hold the older words.
    - Its `modified` is the later of the two, and its 30 days run from the
      kept `deletedAt`.

    **Undo and redo on the website** (audit FA1-d, BA7, 2026-10-26; for BDR,
    since a sync would carry what they write). Undoing is the reader acting,
    so every record an undo or redo puts back gets a fresh `modified`, and a
    trash record put back also gets a fresh `deletedAt`: it is the deletion
    made again, and a copy of the notebook saved in between holds the record
    the undo brought back, which an old `deletedAt` would lose to (rule b).
    **A record of a kind or schema the client can't edit is restamped too**
    (Audit 8 DI8-2, BVJ 2026-11-10; **the apps need the same**), on an undo
    or redo and on a restore from the trash: only `modified` and `client`,
    the fields every client reads, and every other field as it was
    (principle 6 is about the fields a client doesn't understand). Left
    unstamped, it was older than its own deletion, so rule b took it away
    again wherever the two copies met.
    **Undoing an add deletes through the trash** rather than removing the
    record outright, so a copy saved before the undo can't bring it back as
    new; a redo removes that trash record again. The apps need only the
    principle: whatever their undo writes must outrank, by rules a and b, the
    change it takes back.

    The website's first proposal (2026-10-05) kept the **earliest**
    deletion instead. Rule b, answered since, makes that wrong: an edit made
    after the first deletion and before the second would bring back a
    record the reader deleted after editing it.
11. **`footnotePin`** (draft 2; BDR, 2026-10-09; numbered 11 because
    `legend` keeps its number, as `hidden` now does). A footnote the reader
    saved to come back to. Its words are “Save,” “Unsave,” and “Saved
    footnotes” on all three (BVJ, 2026-12-12, yes to BDR's ask 2 in #864:
    “Yes, use Save”; built on the website), as a saved passage's are; they
    were “Pin,” “Unpin,” and “Pinned footnotes” until then. The kind and
    its fields keep their names. **It takes labels and collections, as a
    saved passage does** (“Saved footnotes take labels and collections,”
    below).
    - a verse: the verse whose text holds the footnote's letter (a letter
      ahead of a chapter's first verse marker, as in Colossians 4, counts
      as the first verse);
    - `footnote`: the footnote's full text, read like anchor text (steps 3
      to 7: block boundaries become a space, other tags vanish, entities
      decode, then the normalization). **Never its letter**, since letters
      shift whenever a footnote is added earlier in the chapter;
    - `n`, optional: its place among that verse's footnotes whose text is
      identical, written only when there are two or more.

    Found again by verse, then by its words (the website's rule, built
    2026-10-12 in `src/lib/desk-footnotes.mjs`; the apps' own rules may
    differ until they agree one): `found` in its verse, comparing text with
    quotes, dashes and spacing evened out; `moved` to the nearest verse
    holding the same text, with no notice; `changed` when no note reads the
    same but one in its verse keeps at least half of the pinned words, with
    the change notice (Keep rewrites `footnote`, the verse and `n`); and
    otherwise `lost`.
12. **`collection`** (STUDY-DESK.md, D13; **the website's proposal,
    approved by BVJ 2026-11-18, confirmed by BDR 2026-12-18**; built on the
    website, page included). A
    named grouping the reader makes for a purpose ("Advent series"),
    holding their own records by id, and passages. Computers do everything,
    and from 2.3 the apps may too, each as it's ready (BVJ, 2026-12-04 and
    2026-12-10), and two copies merge member by member.
    An app that edits none carries it untouched (principle 6). Its shape is
    under "Collections (kind 12)" below.
13. **`savedPassage`** (E324; decided by BVJ 2026-12-12, confirmed by BDR
    2026-12-13, built on the website): **a verse or verses the reader saved
    to come back to**, which stay where they were saved. Once the bookmark
    that stayed put, it is unrelated to bookmarks now (“Saved passages
    (kind 13) and bookmarks that move,” below). The name was BDR's to give,
    and BDR kept BVJ's working name: it matches what a reader calls one, it
    has `footnotePin`'s two-word shape, and `saved` alone would be unclear,
    since the apps' Saved list holds saved footnotes too.
    - **The verses**: `bookKey`, `chapter`, `verse`, and `endVerse`, within
      one chapter, `endVerse` no less than `verse`, and neither past 200
      (“A record about the text also carries where”). Saving a selection
      keeps its whole verses (BDR's #864, decision 4).
    - **Optional `verseCopy` and `verseCopyAsOf`**: the verses' text when
      it was saved, as a collection's `passage` may carry (kind 12,
      “Members”), so nothing is lost when one becomes the other (“Saving a
      passage,” below).
    - **`labels`**: the reader's labels (kind 8).
    - **No limit on how many**, as for bookmarks.
    - **It merges whole, by rule a** (“Clocks”), as most kinds do. It never
      moves as the reader reads, so it carries no `placedAt` or `editedAt`.
    - **Two saved passages may share verses** (BVJ, 2026-12-12: “Yes, allow
      overlap”): Romans 8:38–39, then all of 8:31–39. A client refuses only
      a second one with exactly the same verses, where its selection menu
      offers Unsave instead (Claude's, with BVJ's yes of 2026-12-12:
      “Confirm the Unsave rule too”; confirmed by BDR 2026-12-13: Unsave
      shows only when the selection is exactly a saved passage's verses,
      which works with the apps' Save and Unsave).

    Saving one always saves it to the Notebook, and to collections only if
    the reader chooses (“Saving a passage,” below).

**Reserved:** `encryptedBody`, an envelope for an end-to-end encrypted body,
unused for now (A-F12). Under plan C, BDR's proposal (2026-10-07) makes the
envelope the standard wrapper for draft 2: id, revision, edit time and
deletion time in the clear, everything else encrypted (`STUDY-DESK.md`, "One
notebook, three homes"). **That envelope is the service's row, not a field
of a record** (2026-11-23): no record carries `encryptedBody`, and the row's
fields are under "How each store holds the records" below.

## Saved passages (kind 13) and bookmarks that move

**Decided by BVJ 2026-12-12, built on the website, and confirmed by BDR
2026-12-13** (yes to all five parts of ask 34 and to saved footnotes'
labels and collections: `STUDY-DESK-FOR-THE-APPS.md`, the entry “BDR's
answers to ask 34”). **The two kinds' shapes are in “The kinds,” kinds 4
and 13** (folded in on 2026-12-13); this section keeps why they parted,
saving a passage, saved footnotes' labels and collections, and how old
records read. The website's Study (behind Featherboa until its launch)
writes both kinds and reads the old shapes as “Reading the old shape”
says; the merge vectors have both kinds since version 16. Saving into a collection from
Save is built too (2026-12-12): the website writes no new `passage`
member, and an older one's row offers “Save to Notebook.” It answers
BDR's #864 (`STUDY-DESK-FOR-THE-APPS.md`, the entry “Saved and
Bookmarks”), whose split of the two bookmarks BVJ and BDR agreed on
2026-12-12, and BDR's ask by text the same day that adding a passage to a
collection become part of Save. It replaces #864's “Nothing stored is
renamed,” the decision of 2026-12-01 that a bookmark has no name (E237),
and the website's limit of six bookmarks (E9). The log is
`STUDY-DESK-FIXES.md`, E324.

The bookmark that moves and the bookmark that stays put become **two
unrelated kinds** (BVJ, 2026-12-12: “In this change, they would be two
completely unrelated things,” and “I don't think they should share
bookmark as a kind. I think it needs a new kind”). On screen the one that
moves is a **Bookmark**, and the one that stays put is a **saved passage**
(BVJ first called them saved verses, then took #864's word once a
collection's passages joined Save: “Yes, saved passages”).

### Saving a passage: always to the Notebook, and to collections if chosen

**BDR's ask, by text to BVJ on 2026-12-12**, as BVJ relayed it: that
“add passage to collection” be “absorbed into the save verses/passage
function.” BVJ, the same day, first: saving a passage puts it in the
Notebook, and from there it can be added to one or more collections; “It
should also be possible to save a passage directly into both the notebook
and a collection or just to a collection,” and to save one from a
collection's screen. **Then, planning the website's build, BVJ took back
“just to a collection”:** “Maybe it should always add to notebook, so it
becomes not a question of ‘and/or’ but just notebook or both.” **BDR,
2026-12-13: that is what BDR meant**, and the apps stop writing new
`passage` members.

- **One action, Save passage, which always saves to the Notebook.** A
  saved passage is a `savedPassage` record. Put in a collection, then or
  later, it is an `item` member whose `recordId` is the record's `id`
  (kind 12, “Members”), as any record is.
- **Saving never asks for a collection** (BVJ: “90% of the time, the user
  probably won't want to add it to a collection. It shouldn't require
  picking a collection to use this”). On the website, Save shows the
  verses and the collections (and, on verses saved already, their labels:
  “Labels show only on what is saved already,” below), and saves at once
  with nothing picked (BVJ: “Maybe Save passage should open a dialogue
  with these options laid out”). On a collection's screen it
  takes the place of “Add passage,” with that collection already chosen.
- **No client writes a new `passage` member.** One already in a
  collection (the website wrote them until 2026-12-12, and an app may
  until it follows) is still read and shown as kind 12 says, and a client
  may offer to save it to the Notebook (below).

**Claude's defaults, folded in with BVJ's yes** (2026-12-12: “Yes, saved
passages”), **confirmed by BDR, 2026-12-13**:

- **A collection's passage saved to the Notebook later** becomes an
  `item` member for the new record, in the passage's place, keeping its
  `added` and any text kept with it. The record takes the passage's
  verses and any `verseCopy` and `verseCopyAsOf`.
- **Verses already saved are reused**: saving exactly the verses a saved
  passage already holds adds that record to the collections chosen,
  rather than making a second.
- **A collection holds a passage once**: never a `passage` member and an
  `item` for a saved passage on exactly the same verses, as it never
  holds two passages on the same verses today.
- **Unsave in the Notebook deletes the record**, so it leaves every
  collection that holds it, as a deleted highlight does, and comes back
  with it from the trash (kind 12's `item`: a client shows nothing for an
  id it can't find, and keeps the member).

### Saved footnotes take labels and collections, as saved passages do

**BVJ, 2026-12-12** (E324's part C): “Since saving passages and saving
footnotes functions the same way, footnotes should be able to be added to
collections and have labels, just like passages.” **Built on the website,
and confirmed by BDR 2026-12-13** (one rule per kind, and no merge
change). Kind 11 keeps its name and its fields; nothing old
needs reading anew.

- **Kind 11's `labels`**: a saved footnote's `labels` (every record's
  field, “Fields every record carries”) holds label ids, as a saved
  passage's does, joined as kind 8 joins them. Until then only saved
  passages (and bookmarks before them) took labels, and a client kept any
  other kind's untouched; one that hasn't followed still keeps them.
- **A rule of its own** (BVJ: “One rule per kind”): kind 12's `rule` may
  match `{ "kind": "footnotePin", "label": "<label id>" }`, every live
  saved footnote whose `labels` holds any id of that label, as
  `{ "kind": "savedPassage", "label": … }` matches saved passages. Neither
  gathers the other's kind. A client that doesn't know it keeps the member
  and matches nothing by it, as kind 12 says of any `match`, so
  `collectionFormat` stays where it is. The Markdown export says “Every
  saved footnote labeled Advent.”
- **Putting one in a collection** is an `item` member for it, as it always
  could be (kind 12's `recordId` names a `footnotePin`).
- **On the website**, a footnote's Save (its pin) opens the Save window a
  passage's does: Collections, and on a footnote saved already its labels,
  each with its rule's boxes, and Unsave. **Labels show only on what is
  saved already**, a saved passage's too (BVJ, 2026-12-13: “labels should
  only display on footnotes that have been saved,” then “same with
  passages”). The apps may lay it out as they like: the iOS app may keep
  its one-tap pin and reach a saved footnote's labels and collections
  from the Saved list (BDR, 2026-12-13).

### Reading the old shape

Read old, write new, as ribbons were read as bookmarks (kind 4, “A ribbon
is a bookmark”):

- **A `bookmark` without `follow: true` reads as a `savedPassage`**: the
  same `id`, with its verses, `labels`, `created`, `modified`, `client`,
  `contentVersion`, and every field the client doesn't know as they were,
  and `follow`, `from`, `placedAt`, `editedAt`, and an old `label`
  dropped. Reading isn't an edit, so `modified` doesn't move, and the
  record is written as a saved passage the next time anything writes it. A
  trash record holding one reads the same way, and its `deletedKind`
  becomes `savedPassage`.
- **A collection's `rule` matching `{ "kind": "bookmark", "label" }` reads
  as `{ "kind": "savedPassage", "label" }`**, since bookmarks carry no
  labels: “Every bookmark labeled Advent” becomes “Every saved passage
  labeled Advent.” Its `except` and `exceptAt` carry over, since the ids
  are the same.
- **A bookmark that moves and has no `name`** (the website's preview
  wrote them without one from 2026-12-01) reads an old `label` it kept as
  its `name`. With neither, a client shows it as “Bookmark” and the next
  free number until the reader names it.
- **The merge vectors' `migrate` cases** (version 16): a bookmark that
  stays put arriving as a saved passage, the two copies of one record
  being one record, one held in the trash, and a rule's kind.
  Only the website's preview ever wrote a bookmark of either sort
  (neither app has built reader bookmarks; iOS plans them for 2.4, its
  NB5), so an app holds none and may skip these cases, as it may the
  ribbon's.

## Sheets (kind 9)

**Status: approved by BVJ, 2026-10-18** (phase 3b; the website's
proposal, with the rich-text set BVJ chose). The reference is
`src/lib/desk-sheet-format.mjs` (the checks and `sanitizeSheetHtml`), with
`src/lib/desk-sheets.mjs` for the changes a sheet takes. A sheet is **one
record**. Edited on the website (in Study's Sheets pane) and, from their
release around February, in the apps; an app that only shows sheets keeps
it as it keeps any record it doesn't edit (principle 6). It is deleted,
trashed, restored and undone as a whole, but two copies that meet merge
part by part ("When two copies meet," at the end of this section; BVJ's
yes of 2026-12-10, confirmed by BDR 2026-12-18, `sheetFormat` 2), so a question
added on a phone and a text reworded on a computer the same week both hold.

Two rules shape everything here:

1. **Passages come from the live text, and the record never holds
   scripture to show.** A passage is a reference, plus at most a quote
   saying which words of a verse it starts and ends on. Its words are read
   from today's chapter whenever the sheet is shown, printed or presented.
   The one copy it keeps (`verseCopy`) is for comparison only (S2: "this
   passage changed since you added it"), never shown or printed.
2. **The reader's words and the LIT's never mix.** A passage is its own
   module, drawn set apart, and the reader's text is in modules of its own.
   A quotation typed into the reader's text is the reader's words, styled as
   theirs.

### The sheet's own fields

Besides the fields every record carries (it has no `bookKey`, `chapter` or
verses of its own):

| Field | Meaning |
|---|---|
| `sheetFormat` | The version of this section the sheet was written in: 2 since 2026-12-10 (the merge's stamps, below), 1 before. A client that knows a lower number shows the sheet but won't edit it, so an older tab can't strip what it doesn't understand |
| `title` | Plain text, up to 200 characters ("Freedom and the Life-breath") |
| `subtitle` | Plain text, up to 200 characters, may be empty ("Thursday group · October 2, 2026") |
| `template` | The template it was started from (`bible-study`, `sermon`, `class`, `lectio-divina`, `swedish`, `contextual`, `blank`, `search` (a sheet of passages made from a search), …). A record of where it came from, read by nothing that changes how it works: once made, every sheet is the same thing |
| `commercial` | `true` when the reader has ticked "This is for a commercial project" (S7), which turns on the commercial-quotation check. Absent or `false` otherwise |
| `isTemplate` | `true` when the record is one of the reader's own templates, not a sheet (added 2026-11-08, Audit 5, section D, #1): "Save as template" made it from a sheet, without the sheet's passages. Absent or `false` otherwise. A client that lists sheets leaves a template out of that list, or lists it apart as a template; a sheet made from it is an ordinary sheet whose `template` is the template's own `template`. A share never carries it |
| `textSize` | The size the sheet's text prints at, in points: 11, 14, 16 or 18 (added 2026-11-11, E101). Absent means 12, the standard, and a sheet set back to 12 drops the field. Everything the paper prints scales by `textSize / 12`, and so do the files made from it; a client showing the sheet on a screen for a room or on a phone may ignore it. Any other value fails the check |
| `modules` | The sheet's contents, in order |
| `arrangedAt`, `editedAt`, `commercialAt`, `removed` | What the part-by-part merge reads (`sheetFormat` 2): when the reader last moved a part, changed the sheet's own fields, and ticked or unticked the commercial box, and the ids of the parts taken out. Under "When two copies meet" |

A sheet is at most **512 KB** as JSON (CloudKit's records stop at 1 MB, and
a sheet should fit any home with room to spare) and **300 modules**. Nothing
else in it has a limit of its own.

### Modules

Every module is an object with:
- `id`: unique within the sheet (a UUID), so a module can be moved, undone
  and merged on its own;
- `editedAt`: when the part last changed (`sheetFormat` 2; "When two
  copies meet"), on every part, of a type the client knows or not;
- `type`: one of the types below;
- `leaderOnly`, optional: `true` prints and presents it on the leader's copy
  only (S4). Any module may carry it, a passage included (background
  reading for the leader).
- `minutes`, optional: the leader's planned minutes for the part, a whole
  number from 1 to 240 (added 2026-11-08, Audit 5, section D, #2). The
  leader's alone: the website's presenter view counts it down and the
  leader's version shows the sheet's total; it never prints on the
  participant's copy, never reaches the room's screen, and a participant
  share leaves it out. A client that only shows sheets may ignore it.

A module of a type the client doesn't know is **kept where it is and
written back untouched**, and shown as "Made by a newer version of the
LIT" in the editor. Fields a client doesn't know are kept the same way.

**`passage`**: verses of one chapter.

| Field | Meaning |
|---|---|
| `bookKey`, `chapter`, `verse`, `endVerse` | The verses. One chapter per passage; a reading that crosses a chapter is two passages. Neither verse passes 200, as for a record (GF8c-1, under "Fields every record carries") |
| `quote`, optional | When the passage starts or ends inside a verse (added from a selection): the anchor of the words it covers, as for a highlight. Absent for whole verses |
| `verseCopy`, `verseCopyAsOf` | The verses' anchor text when added (comparison only, rule 1), and the content version it was read from (the website writes the version, where a note's `verseCopyAsOf` is a time; a reader takes the day from either). Absent when the passage was added without its chapter to hand (gathered from a search); the website's editor then takes a copy the first time it reads the passage |
| `blanks` | Words left blank on the participant's copy (S10). May be empty |
| `footnotes` | The leader's choices of which footnotes print (C15). May be empty |

The reference printed is always plain verse numbers ("Romans 5:6–10",
never "6a"), as when sharing a selection.

A **blank** is `{ id, verse, exact, prefix, suffix, hint, hintText }`: the
words blanked, found like any quote (`verse` is the verse they start in), and
the hint printed beneath:
- `hint: "none"`: just the blank;
- `hint: "traditional"`: the traditional word for the Greek word the
  blanked words render ("traditionally ‘believe’" under a blank on "trusted"),
  looked up from today's term lens data when printed, so it never goes
  stale. It is that Greek word's own, not its glossary entry's for every
  blank (since 2026-11-11, STUDY-DESK-FIXES.md E85: an entry governs a family
  of Greek words and names one, which was the wrong word for a third of the
  marked words). Offered only where a term is marked and its verse leaves no
  doubt which word of the family the blank renders. Where the verse holds
  more than one, with different traditional words, a `"traditional"` hint
  prints nothing; the website's editor offers each word there and stores the
  one picked as a `"custom"` hint ("traditionally ‘believe’"), so the record
  takes no new field. The word prints as the website's list spells it,
  lowercase but for a name ("traditionally ‘Satan’"), in curly single quotes,
  since the hint names the word rather than using it (since 2026-12-08,
  STUDY-DESK-FIXES.md E294). A pick stored before then has no quotes
  ("traditionally believe") and still reads as that word picked. Where it is the blanked
  word itself (the LIT keeps "faithful" and "demon"), the website's editor
  starts a new blank with `"none"`, since the hint would be the answer; a
  `"traditional"` hint a leader sets there still prints.
  **Where the words are**: on the website only, in each chapter page's term
  data (`#term-lens-data`: a mark's `w` names the words of its term's family
  that its verse holds, and the term's `words` gives each one's traditional
  word), built from `LEMMA_WORDS` in `scripts/lib/glossary-lemmas.mjs` and
  the Greek text. **Nothing under `/api/` carries them.** The glossary feed
  has each entry's one `traditional`, which is the word this hint stopped
  using, so an app that prints a sheet's hints needs this data served first
  (open, for BDR; STUDY-DESK-FIXES.md, E85);
- `hint: "custom"`: the leader's own `hintText`, plain text up to 100
  characters.

The answer is the blanked words themselves, so it is never stored twice.
Blanks are omissions, never substitutions. A blank whose words can no longer
be found (`verse` or `lost`, under "Finding a mark again") isn't printed,
and the editor tells the leader.

The **footnote choices** are `{ verse, footnote, n, print }` per footnote
the leader has decided on: the footnote named as `footnotePin` names it (its
verse, its full text, `n` among identical ones), never its letter, and
`print` true or false. A footnote with no choice follows the default, which
is worked out live: it prints, **unless it gives a blank away**, in which
case it is flagged and left out until the leader decides. A footnote gives a
blank away when it uses the blank's words, or (since 2026-11-08, audit 5's
SH5-16) when it names the traditional word of the Greek word the blank's
words render (any of them, where the verse leaves the word in doubt) and
the blank's hint does not already show that word: a `hint` of `"none"`, a
`"traditional"` hint that prints nothing, or a `"custom"` hint without the
word. The glossary entry's own traditional word counts beside it ("faith"
for a blank that is traditionally "believe"), as the word most notes use for
the whole family; and of a traditional word that is a phrase, only its
telling word counts ("mercy" for "have mercy," never "have"). A word too
common to tell anything said in passing ("just," "very," "being," "their";
the website's list is `COMMON` in `src/lib/desk-sheet-lit.mjs`) counts only
where the footnote sets it in quotation marks, as a note cites a rendering,
and only against a blank whose answer is that word or a form of it: "Or ‘is
just’" gives away a blank on "just" or "justness," and "it’s not just
about" gives nothing away (since 2026-11-11, E85). Select all and
Unselect all write a choice for every footnote in the passage. So a
footnote added to the chapter later prints by default, and is still flagged
if it gives a blank away. A choice whose footnote has gone is ignored.

**`text`**: the reader's own words, formatted.

| Field | Meaning |
|---|---|
| `html` | Formatted text, in the sanitized form below |
| `prompt`, optional | Plain text, up to 200 characters, no `<` (added 2026-11-07, SH5-2): what the editor shows dimmed in the part while `html` is empty, or under the part's lone heading while it holds nothing else, until the leader types there |

**A prompt is never part of the sheet's text** (`prompt` here, `prompt` and
`answerPrompt` on a question; added 2026-11-07, Audit 5, SH5-2). It is
plain text, never HTML, and the editor's alone: it is never printed,
copied, saved into a document, presented, or counted (a part holding only
a prompt is empty). A template's parts carry them, so no template holds
text that would print: a template's text part is its heading alone, or
nothing, and its question is empty, each with a prompt saying what goes
there. Since a prompt never prints, it may name the editor's tools ("Add
the passage with + Passage"), which a part's own text never does. A
client that doesn't show prompts keeps the fields whole, as it keeps any
field it doesn't know (principle 6); it needn't write one. A leader share
carries them; a participant share leaves them out (SEC6-3).

A blank-canvas sheet is a sheet whose template is `blank` and starts with
one empty `text` module; everything else about it is the same as any sheet.

**`question`**: a question for discussion.

| Field | Meaning |
|---|---|
| `html` | The question, formatted |
| `answer` | Formatted, may be empty. Always the leader's only, whatever `leaderOnly` says |
| `lines` | Ruled lines to write on beneath it, 0 to 20 |
| `prompt`, `answerPrompt`, optional | Plain text, up to 200 characters each, no `<` (added 2026-11-07): what the editor shows dimmed in the empty question and the empty answer, as a text part's `prompt` |

**`space`**: ruled space to write, `lines` 1 to 40, for a reflection or
lectio divina's rest.

**`keyTerms`**: the key terms box (S3). Its terms are worked out live from
the sheet's passages. `omit` lists the glossary ids the leader took out, may
be empty. At most one per sheet. Each term prints its renderings in those
passages, then the traditional word and the Greek of the Greek words their
verses hold ("trusted, traditionally ‘believe,’ pisteuo"; since 2026-11-11,
E85), from the same website-only term data as a blank's `"traditional"` hint.
Each traditional word is in curly single quotes, as a hint's is, and the
comma before the Greek goes inside the last ("traditionally ‘faith’ /
‘believe,’ pistis / pisteuo"; since 2026-12-08, STUDY-DESK-FIXES.md E294).
Nothing of this is stored: the box is drawn from the passages each time.

**`pageBreak`**: a new page when printed. Nothing else.

### Formatted text

`html` in `text` and `question` modules (and a question's `answer`) is HTML
in **one canonical form**, so every client writes the same text for the
same formatting and a merge never sees a change that isn't one. Every
client sanitizes it **when it is saved and again when it is shown**,
**whatever the sheet's `sheetFormat`**: a sheet in a newer format is shown
read only, but its text is still drawn through the sanitizer, and the
website sanitizes these fields on every sheet it imports (FA1, BA66).
**It sanitizes before it checks** (2026-11-08, DI6-1), on a backup it
opens (a trash record's held sheet too) and on a shared sheet, so text
saved in an older canonical form is rewritten, as editing rewrites it, never
refused; the check that follows still refuses what sanitizing can't mend. The
sanitizer keeps exactly the set below and nothing else; anything else is dropped,
its text kept, and `<script>`, `<style>` and the like are dropped with
their contents. The form:
- Only the tags of the set, in lowercase, with these attributes and no
  others: a link's `href` (http, https, mailto, or a path on litbible.net
  starting `/`); `data-align` on a `p`, `h2` or `h3` (`center`, `right`
  or `justify`; left, the default, is no attribute); and on a `span`,
  `data-font`, `data-size`, `data-color` and `data-mark`, written in that
  order, each with one of the named values below. No `style`, no `class`,
  no event handlers, no ids.
- **Styles are names, never values.** A sheet stores `data-color="red"`,
  never a color, so each theme, print and the Word copy decide what red
  looks like (each named color has a light and a dark value checked for
  contrast), and a reader's own Atkinson or OpenDyslexic choice still
  wins on screen, as it does everywhere. A `span` with no valid style is
  unwrapped; a style with a value not in the list is dropped; spans nested
  with nothing between them become one, the inner one's styles winning.
- Nesting: the top level holds `p`, `h2`, `h3`, `blockquote`, `ul`, `ol`
  and `hr`; a `blockquote` holds `p`, `ul` and `ol`; a list holds `li`;
  an `li` holds inline content and then at most one nested `ul` or `ol`,
  three lists deep at most (a deeper list joins the third). Inline
  content is text, `br` and the inline tags, which nest in any order, and
  `a` never holds another `a`.
- Top level holds blocks only; loose text is wrapped in `<p>`. `<div>` is
  read as `<p>`, `<b>` as `<strong>`, `<i>` as `<em>`, `<h1>` as `<h2>`
  (the sheet's title is the page's one `<h1>`), `<h4>` to `<h6>` as
  `<h3>`.
- Characters are written as themselves; only `&amp;`, `&lt;`, `&gt;` and,
  inside `href`, `&quot;` are escaped.
- Empty inline elements are dropped, and two adjacent same-tag inline runs
  are joined (the chapter files' "no seam" rule).
- Scripture references typed in it link and preview **when shown**, as a
  note's do (`noteBodyHtml`), and a link leaving the site opens in a new
  tab when shown; neither is stored.

**The set** (BVJ, 2026-10-18: the proposed set plus text alignment, then
the named styles the same day). The
mock's sheet showed bold, italic, headings, bulleted lists, quotations and
links; the blank canvas wanted more. The same set holds in every text
module (the record can't tell a canvas from a template), and it can grow
later (in a later `sheetFormat`) but never shrink. **It shrank twice, before any app
read a sheet**: Featherboa took `sans` and `handwriting` out of the fonts
(BVJ, 2026-11-26: “The apps haven't built anything with sheets yet, so no
need to keep anything for the apps' sake”), then `serif` and `atkinson`,
so that every face on a sheet is one of the two it uses for its own words
and headings (BVJ, 2026-11-30: “It doesn't make sense to have the fonts
mismatched”; `SITE-FEATHERBOA.md`, "Sheets"). A span stored with any of the
four loses it like any value outside the list (the rule above), so its words
show in the default face and the sheet's next edit writes them without it;
`sheetFormat` stayed 1. From here the set only grows.

| Group | Tags |
|---|---|
| Blocks | paragraph `p`, headings `h2` and `h3`, quotation `blockquote`, line `hr` |
| Lists | bulleted `ul`, numbered `ol`, items `li`, nested up to three deep |
| Inline | bold `strong`, italic `em`, underline `u`, strikethrough `s`, superscript `sup`, subscript `sub`, link `a`, line break `br` |
| Alignment | left (the default), center, right and justified, on paragraphs and headings (`data-align`) |
| Font (`data-font`) | the default (Source Sans 3, the text's face; “Body text” on the website) and `display` (Fraunces, the headings'; “Heading”) |
| Size (`data-size`) | `small`, normal (the default), `large` and `larger`, scaled from the reader's own text size |
| Text color (`data-color`) | the default, `red`, `blue`, `green`, `purple` and `gray` |
| Background (`data-mark`) | none (the default), `yellow`, `green`, `blue` and `pink`, the notebook's highlight colors |

Left out: any font, size or color by value (themes, print and contrast),
images (no record can hold a file), and tables.

### Sharing a sheet

**Status: built on the website's preview, 2026-10-20** (S8, phase 3k; the
reference is `src/lib/desk-sheet-share.mjs`, with
`test/desk-sheet-share.test.js`). A sheet is shared with no server: the
whole sheet travels in a link's fragment, which a browser never sends, or in
a file. Nothing is stored anywhere else.

**The link** is `https://litbible.net/sheets/#share1.<data>`. `share1.` names
this section's version. `<data>` is the **shared sheet** as UTF-8 JSON,
compressed with raw DEFLATE (RFC 1951, no zlib or gzip wrapper) and written
in base64url without padding. The path is the sheets page's, so an app can
claim `/sheets/` with a fragment beginning `share1.` later without claiming
anything else.

**The shared sheet** is an object:

| Field | Meaning |
|---|---|
| `lit` | `"sheet"` |
| `sheetFormat`, `title`, `subtitle`, `template`, `commercial`, `textSize` | As on the sheet (`commercial` only when true, `textSize` only when not 12). A `textSize` the client doesn't offer is dropped, and the sheet opens at the standard size |
| `scope` | `"leader"` (everything) or `"participant"` (no module marked `leaderOnly`, no module of a type the sender doesn't know, every question's `answer` empty, and no module's `minutes`, `prompt` or `answerPrompt`) |
| `contentVersion` | The sheet's own, so the receiver knows which text it was made on |
| `answerKey` | Optional, `true` only (added 2026-11-12, E122), and only with `scope: "participant"`: the sharer chose to include the answer key, so the receiver shows the key after the participant's version (on the website, as its last page, on screen and on paper). **A display instruction, not data**: the key is built from the passages' blanks as always. Absent means no key is shown. A receiver ignores it on a leader share, never stores it on the sheet record, and never writes it into a record's export |
| `modules` | The sheet's modules, each **without its `id` or `editedAt`**, and passages without `verseCopy` and `verseCopyAsOf` |

A participant share leaves out a module of a type the sender doesn't know
(2026-10-27, BA81), as the participant's paper copy does, since the sender
can't tell which of its fields are for the leader. A leader share keeps it
whole, as the editor does. Nothing else of the record travels (its id,
client, times, the merge's stamps and `removed`, labels). A
receiver gives every module a fresh id, **drops `verseCopy` and
`verseCopyAsOf` from every module whatever the share holds** (a shared sheet
is never flagged as changed; BA82), and makes the sheet a record of its
own, sanitizes its formatted text, and refuses the share unless that record
then passes the sheet's check (`validateSheet`; DI6-1).
Decompressed data over twice the sheet's 512 KB limit is refused before it
is read whole.

**A participant share has always carried each blank's words**, and that is
by design (E122): a blank *is* its words (`verse`, `exact`, `prefix`,
`suffix`), the receiver needs them to find the blank in the text, and they
are the LIT's own words, so no share could keep them back. What a
participant share really leaves out is listed under `scope`. So `answerKey`
decides only whether the key is *shown* by the link; once a reader imports
the sheet it is an ordinary sheet of theirs, and their own “Add answer key”
works on it. There is no lock, and a client must not present one.

**`answerKey` did not change the version** (`share1.`): it is optional, a
reader that doesn't know it ignores an unknown top-level field and shows the
sheet without the key, which is the safe direction, and a share without the
field is byte for byte what it was. No record format or sync change comes
with it. An app that opens a share may show the key only when the field is
`true`.

**The file** is Markdown for people: the title, the subtitle, a line saying
how to open it, each part in words (a passage by its reference, never its
text), and on its last line the data, as an HTML comment so a Markdown
viewer shows nothing of it: `<!-- lit-sheet share1.<data> -->`, the same
fragment a link carries. Its name ends `.lit-sheet.md`. A reader takes the
**last** such comment in the file and removes any whitespace inside the data,
since an email client may fold the long line; a comment begun
(`<!-- lit-sheet`) but unreadable is reported as damaged, not as a file with
no sheet. The readable part writes any `<!--` in a sheet's own text as
`&lt;!--`, so a sheet's text can't plant a data line (2026-10-27, BA80,
BA87).

**Opening one** on the website keeps the fragment out of every server's
sight: an inline script at the top of the sheets page's body moves it into
the tab's history entry (`history.state.litSharedSheet`) while the page is
still being parsed, before Cloudflare's analytics beacon (a deferred script)
runs, and the page shows the sheet from there. A link opened in a tab
already on the sheets page is moved the same way on `popstate` and
`hashchange`, by listeners added before the beacon's. A reload finds it again. It is shown read only until the
reader chooses "Import into my notebook", which saves it as a new sheet of theirs
(new id, new times, their client; never `answerKey`). A shared link opened on a phone or
tablet shows the sheet to read, present, print or forward, and saves
nothing (2026-11-08, NB6-8). Forwarded from there, a participant link goes
as it came, `answerKey` included, and a leader link goes as a participant
share without `answerKey` unless the reader chooses the leader's version.

### When two copies meet

**Status: BVJ's yes of 2026-12-10 to the website's proposal of that day,
confirmed by BDR on 2026-12-18 (`STUDY-DESK-FOR-THE-APPS.md`, ask 31), and built on
the website the same day: `sheetFormat` 2, merge vectors version 14.**
BDR's plan of 2026-12-10 has the apps edit sheets in a release around
February (`STUDY-DESK-FOR-THE-APPS.md`, that day's entry, points 1 to 3;
PR #846), and BVJ said yes if BDR wants it (“I'm fine with editing in the
apps if BDR wants it”; PR #851). The format freezes for the apps on
2026-12-22. The shape follows collections' ("Collections (kind 12),"
"When two copies meet") wherever it fits, and says where it doesn't and
why. The log is `STUDY-DESK-FIXES.md`, E319; BVJ's answers close this
section.

**Why the whole-sheet rule had to go.** A question added on a phone and a
text reworded on a computer the same week: whichever copy was saved later
won the whole sheet, and the other change was lost. Ids alone couldn't fix
it, though this section once said merging module by module "can be added
later without changing the format." A merge that knows only ids can't tell
a part one copy removed from a part the other added, or which copy changed
a part last. It needs a list of what was removed and a time on each part.

**The fields**, all optional in the check (a sheet written before them has
none; every change this code makes writes them all):

| Field | On | Meaning |
|---|---|---|
| `editedAt` | each part | ISO 8601 UTC time, ending `Z`: when this part last changed (its words, its settings, a passage's verses, blanks and footnote choices). Absent reads as the sheet's `modified`. On every part, of a type the client knows or not, since it is the sheet's field |
| `arrangedAt` | the sheet | ISO 8601 UTC time, ending `Z`: when the reader last moved a part. Absent reads as the sheet's `modified` |
| `editedAt` | the sheet | ISO 8601 UTC time, ending `Z`: when the sheet's own fields last changed (`title`, `subtitle`, `textSize`, and what goes with them, step 7). Absent reads as the sheet's `modified` |
| `commercialAt` | the sheet | ISO 8601 UTC time, ending `Z`: when the reader last ticked or unticked the commercial box (`commercial`). Absent reads as the sheet's `editedAt` |
| `removed` | the sheet | The `id`s of the parts taken out of the sheet, oldest first, each once, at most **300** (the oldest dropped first). Absent means none. An id on it is never written as a part again |

`editedAt` means the same at both levels, when this thing's own content
last changed, as a bookmark's and a collection's do. A collection's
`editedAt` also covers its order; a sheet's order has a clock of its own,
since moving parts is much of what a leader does to a sheet, and a title
changed on another device shouldn't undo an arrangement (the case
`namedAt` was made for). **The commercial box has a clock of its own too**
(BVJ, 2026-12-10, question 5): under the own fields' clock, a tick made on
one device lost to a later change of the title on another that hadn't seen
it, and the commercial check went off without the reader knowing. The
names are the website's, confirmed by BDR on 2026-12-18.

**The merge** (`mergeSheet` in `src/lib/desk-merge.mjs`):

1. **The copy whose `arrangedAt` is later leads the order.** Its parts come
   first, in its order, less any id on either copy's `removed`.
2. **Each part both copies hold comes whole from the copy whose part
   `editedAt` is later**: its words, its settings (Leader only, minutes,
   lines, prompts) and, for a passage, its verses, `quote`, blanks,
   footnote choices and `verseCopy`, together (question 2). A part taken
   from a copy without times carries the time it was read as.
3. **A part only the other copy holds goes right after the part it
   followed there**: the nearest part before it in the other copy that
   the merged sheet holds, or at the start when there is none, a run of
   new parts keeping its order (question 4). So a question added under a
   passage stays under that passage wherever the leading copy moved it.
   Here a sheet parts from a collection, whose other copy's new members go
   at the end: a sheet's order is the handout itself.
4. **A second key terms box is left out**, since a sheet holds one: where
   both copies added one, the leading copy's is kept. Nothing else counts
   as a repeat. Two parts with the same words, or a passage on the same
   verses, are both kept (a leader may repeat a part on purpose, E310).
5. **The limits hold.** The other copy's new parts stop at the first that
   would take the sheet past 300 parts or 512 KB (counted as UTF-8 JSON, as
   the record is), and the rest are left out. If the sheet before them
   (the leading copy's parts, each at its later version) would already pass
   512 KB, the sheet merges whole by rule a, so a merge never makes a sheet
   no client may save. If joining the two `removed` lists alone would pass
   512 KB, the oldest ids go until it fits.
6. **`removed` is both lists, joined as the parts are**, each id once: the
   leading copy's list, with an id only the other copy lists placed right
   after the id it followed there, before the first id both list when none
   came before it, and at the end when the two lists share none; the last
   300 kept. Placed so, an id the cap dropped goes back among the oldest
   when the merged copy meets a copy that still lists it, and is dropped
   again: merging the same copies again writes nothing.
7. **The sheet's own fields come from the copy whose sheet `editedAt` is
   later** (`title`, `subtitle`, `textSize`, and with them `template`,
   `isTemplate`, `contentVersion`, `labels`, and fields the client doesn't
   know), with that `editedAt`. **The commercial box comes from the copy
   whose `commercialAt` is later**, with that time. `modified` and `client`
   come from the copy whose `modified` is later, and `sheetFormat` is the
   higher of the two. The stamps are written, each with the time it was
   read as, when either copy carries one; two copies written before them
   merge into one without them.

BDR's case, then: a phone adds a question under the second passage on
Tuesday, and a computer that hasn't met it rewords the opening text on
Wednesday. The text comes from the computer (its part's time is later),
the question from the phone (only the phone holds it), under the second
passage, and neither change is lost, whichever copy's `modified` is later
and whichever copy arranged last.

**A part removed on one copy and changed on the other stays removed**
(question 3). An id on `removed` is never written again, as for a
collection's members, so the list stays a plain list of ids. The change
made on the other copy is lost; the copy that removed the part can undo the
removal, which brings it back, as it was there, under a new id.

**Each decision "Clocks" asks for**, settled as collections settled them:

- **A tie** in a part's `editedAt`, in `arrangedAt`, in the sheet's
  `editedAt`, in `commercialAt`, or in `modified` for step 7 goes as rule
  a's tie does: to the local copy, or to the store's tiebreak (under sync,
  the row the service holds). Two copies of one id inside one input (a
  file), or held by two trash records, settle a tie by the copy whose
  canonical JSON sorts first, so the result never depends on the order the
  copies came in.
- **A missing time** reads as the copy's `modified`, and a missing
  `commercialAt` as the sheet's `editedAt` (so its `modified` too, on a
  sheet without stamps). So two sheets written before the fields merge as
  rule a merges them wherever both hold the same parts (each part, the
  order, and the own fields from the later save), and
  `a-sheet-newer-wins-whole` and `b-sheet-deleted-after-edit` pass
  unchanged. What differs: a part only the older copy holds is kept, where
  rule a dropped it, which is why a client that knows only `sheetFormat` 1
  mustn't edit a sheet of 2 (below): its removals list nothing.
- **A client changing a sheet without the fields first writes the time it
  read as.** Every part without an `editedAt` takes the sheet's `modified`
  from before the change, and so do `arrangedAt`, the sheet's `editedAt`,
  and `commercialAt` (read as above), unless the change itself moves them.
  Without it, a part the change didn't touch would read as changed at the
  new `modified` and beat an edit made to it elsewhere. It is the second
  of `namedAt`'s two conditions, for every clock here.
- **Every stamp is clamped** as `modified` is: each part's `editedAt`,
  `arrangedAt`, the sheet's `editedAt`, and `commercialAt`.
- **A deletion (rule b) reads `modified`, not the stamps.** A change of any
  kind made after a deletion on another device brings the sheet back, as for
  a collection. When the deletion stands, its trash record holds a copy
  merged from both part by part, so a restore brings back what either copy
  held, and two trash records of one deletion that hold a sheet merge their
  held copies the same way (the collapse rule, kind 10).
- **A sheet in a format the client doesn't know** (`sheetFormat` 3 or
  later) merges whole by rule a.

**What each change writes** (`sheetStamps` in
`src/lib/desk-sheet-format.mjs`, which `editRecord` calls for every change
to a sheet, as it calls `collectionStamps`, and `createRecord` for every
new one; it compares the sheet before and after, so no caller passes
anything; an app writes the same for the changes it makes). "Moves" is to
the change's own `modified`:

| Change | A part's `editedAt` | `arrangedAt` | The sheet's `editedAt` | `commercialAt` | `removed` |
|---|---|---|---|---|---|
| Making a sheet (New, a template, Copy, Save as template, a share or file imported, a collection made into a sheet, a search's passages) | every part's is its `modified` | its `modified` | its `modified` | its `modified` | absent |
| Adding a part anywhere (a + button, the gap's Add menu, Add to sheet, parts of another sheet, Duplicate) | the new part's moves | stays | stays | stays | stays |
| Removing a part | (gone) | stays | stays | stays | gains its id |
| Moving a part (the moves, a drag) | stays | moves | stays | stays | stays |
| Changing a part: its words, a prompt, its lines, Leader only, its minutes, the key terms box's omissions; a passage's verses, its blanks and their hints, its footnote choices (one, Select all, Unselect all), Keep the new wording | that part's moves | stays | stays | stays | stays |
| A passage's first `verseCopy` (with its `verseCopyAsOf`), which the editor takes unasked, and nothing else | stays | stays | stays | stays | stays |
| The title, the subtitle, Text size | stays | stays | moves | stays | stays |
| The commercial box | stays | stays | stays | moves | stays |
| An undo or a redo (the website's) | moves on each part it puts back that differs from the one it goes over | moves only when the order of the parts both hold differs | moves only when the own fields it puts back differ | moves only when the box it puts back differs | gains what it takes out; a part it brings back whose id is listed gets a new id |

**Adding a part never moves `arrangedAt`**, wherever it goes, since step 3
puts it after its neighbor anyway. So a phone's add can't make the phone's
copy lead the order and undo a computer's arrangement. Only a move of
parts the sheet already held does. **The first `verseCopy` moves nothing**
because the editor writes it the first time it reads a passage, unasked:
were it the reader's change, a computer that only opened a sheet would win
a part changed on a phone the same day. **A share carries none of the
fields**, as it carries no ids or times ("Sharing a sheet"): the receiver
makes a new record and stamps it as made, and `share1.` stays.

**Why `sheetFormat` 2** (question 6). A client that knows only 1 (the
website before this change) would take parts out without listing them,
move parts without moving `arrangedAt`, and change parts without stamping
them, so the next merge could undo any of the three. At 2 such a client
shows the sheet and doesn't edit it (`canEdit`). A client that knows 2
edits a sheet of 1 and writes it back as 2, filling in the times as above.
No app edits a sheet yet, so the number costs the apps nothing, and only a
website tab left open across the deploy could still write 1. Unlike
`namedAt`, which came without a new number, these fields change what every
edit writes. `keep-sheet-newer-format`, whose newer copy was `sheetFormat`
2, moved to 3, as `keep-collection-newer-format` did.

**Why 300 on `removed`** (question 7). It is the part limit, as a
collection's 1,000 is its member limit, so the list holds a whole sheet's
worth of removals: only a copy that missed more than that since it last
met another could bring an old part back. **The stamps count toward the
512 KB**: about 37 bytes on each part and 39 for each id on `removed`, so
at most about 23 KB on a sheet of 300 parts with a full list.

**Known and accepted** (the website's, for BDR):

- Two devices changing one part before they meet keep the later change to
  that part, whole. Words are never merged inside a part.
- A passage's blanks changed on one device and its footnote choices on the
  other keep the later of the two, whole (question 2).
- Two devices arranging before they meet keep the later arrangement. Every
  part either holds is still there, and the other's new ones sit after the
  parts they followed.
- A part removed on one device and changed on the other stays removed
  (question 3).

**The merge vectors**, version 14, each with an `-other-way` twin (the
same case with the two sides swapped):

- `a-sheet-a-phone-s-new-question-and-a-computer-s-reworded-text-both-hold`
  (BDR's case);
- `a-sheet-the-later-change-to-a-part-wins-that-part`, though the other
  copy's `modified` is later;
- `a-sheet-a-passage-s-blanks-and-footnote-choices-come-whole-from-the-later-change`;
- `a-sheet-a-part-removed-on-one-copy-stays-removed-though-the-other-changed-it`;
- `a-sheet-a-copy-from-before-a-removal-doesn-t-bring-the-part-back`;
- `a-sheet-a-part-both-copies-removed-is-listed-once`;
- `a-sheet-a-new-part-goes-after-the-part-it-followed`, the leading copy
  having moved that part;
- `a-sheet-the-later-arrangement-leads-the-order`, each part's content
  still from its own later change;
- `a-sheet-a-new-title-and-a-later-arrangement-both-hold`;
- `a-sheet-a-ticked-commercial-box-and-a-later-title-both-hold`;
- `a-sheet-a-second-key-terms-box-is-left-out`;
- `a-sheet-removed-keeps-the-last-300`;
- `a-sheet-without-stamps-reads-its-modified`, a sheet of 1 meeting one of
  2;
- `b-sheet-a-deletion-holds-both-copies-parts`;
- `clamp-a-sheet-s-stamps-from-the-future-are-written-at-the-cap`, every
  kind of stamp, without a twin, as every clamp case;
- and `keep-sheet-newer-format` moved to `sheetFormat` 3.

The rule that a sheet past 512 KB merges whole has no shared case, since
two copies near the limit would more than double the file; the website's
`test/desk-sheet-merge.test.js` holds it, beside what each change writes,
shares, and undo and redo.

**BVJ's answers** (2026-12-10), to the website's eight questions:

1. **The shape** (`removed`, a time on each part, a time for the order,
   and a time for the sheet's own fields): yes.
2. **A passage's blanks and footnote choices merge with their part**, not
   each on its own: yes. They are judged together (a footnote that gives a
   blank away is left out until the leader decides), so merged apart they
   could print a pairing no one chose.
3. **A part removed on one copy and changed on the other stays removed**:
   yes, as for collections.
4. **A part the other copy added goes after the part it followed** (BDR's
   suggestion), not at the end: yes.
5. **One clock for the title, the subtitle, Text size and the commercial
   box?** BVJ was unsure; the website then recommended a clock of its own
   for the box, and BVJ chose it: “Its own clock.” So `commercialAt`.
6. **`sheetFormat` 2**: yes.
7. **`removed` keeps the last 300**, the part limit: yes.
8. **When to build**: as soon as BVJ answered, so the vectors are there
   for BDR before December 24. Built the same day.

## Collections (kind 12)

**Status: the website's proposal (STUDY-DESK.md, "D13. Collections"),
approved by BVJ, 2026-11-18; confirmed by BDR, 2026-12-18.** The website has built
it (`src/lib/desk-collection-format.mjs` checks the record,
`src/lib/desk-collections.mjs` makes, changes and shows it, and Study has
its page), and BDR's review can change it before anything syncs.
**Member-by-member merging, with `removed`, `editedAt` and
`collectionFormat` 2, is BVJ's answer to BDR's ask of 2026-12-04**
(`STUDY-DESK-FOR-THE-APPS.md`, that day's entry), written here by the
website the same day. **BDR confirmed it on 2026-12-09** (ask 28: yes
to the rule and to the website's three points, with one change: a
highlight's member is replaced, not re-pointed, "When a highlight
changes id"), and BVJ took the change on 2026-12-10. **The apps edit
collections as computers do, from their 2.3**: BVJ's yes of 2026-12-10
to BDR's ask of that day (merge vectors version 12). **A fourth order,
Recently added; when each member was added (`added`); and a text kept with a
passage or an item (`with`)** are BVJ's answer of 2026-12-10 to BDR's
other ask of that day (#844; `STUDY-DESK-FIXES.md`, E320; merge vectors
version 13), **confirmed by BDR, 2026-12-18**.

**Who edits what** (BVJ, 2026-12-04 and 2026-12-10): **computers do
everything, and so may the apps, from their 2.3**: make a collection,
add members, remove them (removing a record a rule brought in being
"Leave it out of this collection," below), rename it, delete it,
arrange it (moving members, and `arranged`), add, reword, and take out
headings and texts, write rules, and set its order and its description.
Each app builds these when it's ready. Making, adding, and removing came
on 2026-12-04; renaming and deleting on 2026-12-10, at BDR's ask of
2026-12-09 (`STUDY-DESK-FOR-THE-APPS.md`, that day's entry, 4), since a
reader without an account keeps collections in iCloud on the app, with
no website to rename or delete one; and the rest the same day, at BDR's
ask of 2026-12-10 (that day's entry), so a reader arranges a collection
as they see fit on any device. **Every client moves `editedAt` whenever
it changes the collection itself** ("What each change writes," under
"When two copies meet"), so the copy arranged last leads wherever it
was arranged. **A rename moves `namedAt`, the name's own clock, and
never `editedAt`**, on a phone as on a computer (BVJ, 2026-12-10, at
BDR's ask 5 of 2026-12-09), so a rename on one device and an
arrangement on another both hold ("When two copies meet"). A deletion
settles by rule b, as every kind's does. An app that edits no
collection needs no code for it beyond principle 6: it keeps the record,
and fields and member types it doesn't know, and writes them back
untouched. The merge vectors hold the cases: three from version 8 under
the rules every kind follows (`a-collection-newer-wins-whole`,
`b-collection-deleted-after-edit` and `keep-collection-newer-format`, the
first named before member-by-member merging and still passing under it),
version 10's for the merge below, version 11's for the name's clock,
version 12's for an arrangement made on a phone and a text reworded on one,
and version 13's for `added` and a kept text's `with`.

A collection is **one record**, so it is deleted, trashed, restored and
undone as a whole, by the rules every kind follows. **When two copies of
it meet, they merge member by member** ("When two copies meet," below),
which is what lets a phone add a verse in the same week a computer
arranges the collection without either change being lost.

**Why a kind of its own, not the `labels` field.** Adding a record to a
collection, or taking it out, writes only the collection. The record
itself is never rewritten, so its `modified` doesn't move, an edit of the
same note on another device never collides with it, and an app that reads
`labels` never shows a collection as a label. Labels are for saved
passages and saved footnotes alone (kind 8; STUDY-DESK-FIXES.md, E324;
bookmarks' from E149 until then).

### The collection's own fields

Besides the fields every record carries (it has no `bookKey`, `chapter` or
verses of its own, and its `labels` is `[]`):

| Field | Meaning |
|---|---|
| `collectionFormat` | The version of this section the collection was written in: **2** since 2026-12-04 (1 before). A client that knows a lower number shows the collection but won't edit it, so an older tab can't strip what it doesn't understand. A client that knows 2 edits a collection of 1 and writes it back as 2 (why 2, under "When two copies meet") |
| `removed`, optional | The `id`s of the members taken out of the collection, oldest first, each once, at most **1,000** (the oldest dropped first). Absent means none yet. An id on it is never written as a member again (below) |
| `editedAt`, optional | ISO 8601 UTC time, ending `Z`: when the collection itself last changed (its description, order, arrangement, headings, or texts), as against what it holds. Absent reads as the record's `modified` |
| `namedAt`, optional | ISO 8601 UTC time, ending `Z`: when the collection's `name` was last set, by making the collection or renaming it (since 2026-12-10). Absent reads as the collection's `editedAt` (its `modified`, when that is absent too). Every client writes it ("When two copies meet") |
| `name` | Plain text, 1 to 200 characters ("Advent series"). Two collections may share a name, so restoring one from the trash never refuses |
| `description`, optional | Plain text, up to 1,000 characters. Absent or empty means none |
| `order` | `"bible"` (absent means it), `"type"`, `"mine"` or `"newest"`: how the reader has chosen to see it (below). The website writes `"mine"` on a collection it makes (since 2026-12-10, E320; `"bible"` before). Only `"mine"` shows `members` as they stand; the other three are worked out for display and never rewrite them. An order the client doesn't know is kept, and shown as Bible order |
| `arranged`, optional | `true` once the reader has arranged My order (moved anything, or added a heading); absent or `false` means not yet. The website reads it when a row is moved in Bible order or by type (below). A collection with a heading and no `arranged` was arranged before the field existed, and counts as arranged (STUDY-DESK-FIXES.md, E212) |
| `members` | The collection's contents, in the reader's own order (what `"mine"` shows) |

At most **1,000 members** and **512 KB** as JSON, far inside the 1 MB every
record is held to. (The proposal said 256 KB; a passage carries its
verses' words in `verseCopy`, so a thousand one-verse passages need about
400 KB, and 512 KB is a sheet's limit too.) The website refuses a change
that would pass either, and writes nothing. **`removed` counts toward the
512 KB**, as every field of the record does: at its 1,000 ids it is about
39 KB, so a full list leaves about 470 KB for the members. A removal never
makes a collection larger, since every member is longer than its id on
the list.

**The four orders**, as the website shows them (its switch, "Sort by,"
lists My order first, as "Custom," then Recently added as "Newest," Bible
order as "Book," and By type as "Entry type": the names the apps' Notebook
gives its sorts, in the iOS app's order, which BVJ approved on 2026-12-12;
this document keeps the names below, and the stored values are unchanged):

- **Bible order**: the collection's sheets first, under "Sheets," in their
  order in `members`; then everything on a verse, in Bible order (book,
  chapter, first verse; on one verse a passage before a record, then the
  last verse, when it was made and its id); then what has no verse (a note
  on a glossary entry or an article), by when it was made.
- **By type** (`"type"`): Sheets, Passages, Notes, Highlights, Bookmarks,
  Saved passages, and Saved footnotes, each in Bible order (sheets as
  above), a group left out when it is empty.
- **My order** (`"mine"`): `members` as they stand, headings and texts
  included. Moving anything, or adding a heading or a text, switches the
  collection to it, and a new collection starts in it.
- **Recently added** (`"newest"`; E320): newest first, by each member's `added`
  ("Members," below), and a rule's record by the later of its rule's
  `added` and its own `created`. Two at the same time, the one later in
  `members` first; then everything with no time, the last in `members`
  first.

A row can be moved in any of the four, and the move switches the
collection to My order and sets `arranged`. While `arranged` is absent (and
there is no heading), `members` is still in the order things were added, so
the website makes My order the order on screen, with the move made. Once it
is arranged, the move is made in `members` beside the row it passed (just
above the row it was moved above, or just below the row it was moved
below), and the rest of the reader's order stays. The field came after
`collectionFormat` 1, with no new version: a client that doesn't know it
keeps it. A client that arranges (the apps may, from their 2.3) moves a
row as above and sets `arranged` the same way. A move moves `editedAt`.

**Headings and texts show in My order only**, but for a text kept with a
passage or an item (`with`, under "Members"), which shows right under it
in every order. In the other three, where My order holds headings or
texts that don't show, the website says so in one line under the switch
("3 headings and a text show when sorted by Custom."), whose "Custom"
switches to it. **Adding a heading or a text from another order** puts it at the
end of My order and switches the collection there, in the one write; while
`arranged` is absent, My order first becomes the order on screen, as a
move makes it. A client that adds them only in My order needs none of
this.

### Members

Every member is an object with an `id` (a UUID, unique within the
collection) and a `type`, one of the five below. A member of a type the
client doesn't know is **kept where it is and written back untouched**,
as a sheet's unknown module is.

**Any member may carry `added`** (optional; E320, BVJ, 2026-12-10;
confirmed by BDR, 2026-12-18): an ISO 8601 UTC time, ending `Z`, when the member came
into the collection, which Recently added reads. The website writes it once, on
every member it adds by any way in (making a collection with members, an
add, a drop, a heading or a text, a record brought back), and never
changes it. A member made in another's place keeps that one's time: a
rule's record made an `item` keeps the time Recently added showed it at (its
rule's `added` or its own `created`, the later), a highlight's
replacement takes the old member's, and a highlight's new piece its
other piece's. A member put back by an undo keeps its own. One without it
(written before it, or by a client that doesn't write it) is kept as it
is and shows last in Recently added. It came after `collectionFormat` 2 and needs
no new version: a client that doesn't know it carries it in the member,
untouched.

**`item`**: one of the reader's records.

| Field | Meaning |
|---|---|
| `recordId` | The `id` of a note, highlight, bookmark, saved passage (`savedPassage`), saved footnote (`footnotePin`), or sheet |

A client shows nothing for an id it can't find among the live records (in
the trash, deleted for good, or not yet synced here) and keeps the member,
so a record restored from the trash is back in its collections at once,
and a moving bookmark always shows where it is now. The website drops a
member whose id is held only as a tombstone (kind 10, its `record` gone)
the next time it writes the collection. A live record of any other kind
is kept and not shown.

**`passage`**: whole verses of one chapter, read from today's text
whenever the collection is shown. The fields and rules of a sheet's
`passage` module for its verses (`bookKey`, `chapter`, `verse`, optional
`endVerse`, optional `verseCopy` and `verseCopyAsOf`; one chapter per
passage; neither verse past 200), with **no `quote`** and without a
sheet's `blanks` and `footnotes` (BVJ, 2026-11-18). A passage that arrives
with a `quote` keeps it untouched, as a field the client doesn't read, and
is shown as whole verses. **No client writes a new one** (E324; BVJ,
2026-12-12; confirmed by BDR 2026-12-13): a passage saved into a
collection is a saved passage (kind 13) held by an `item` (“Saving a
passage: always to the Notebook, and to collections if chosen”). One
already in a collection is read and shown as above, and a client may
offer to save it to the Notebook, where it becomes an `item` in its
place. A collection holds a passage once, whichever shape: never two
passages, or a passage and a saved passage's `item`, on the same verses
(the same `bookKey`, `chapter`, `verse` and `endVerse`, an absent
`endVerse` being the first verse); the website says it is there already.

**`rule`**: every record of one kind that its `match` names, now and
later: every saved passage or every saved footnote carrying a label,
every highlight of one color, or every note with one marker. Highlights
and notes joined bookmarks on 2026-12-01 (BVJ, queue Q415; **confirmed by
BDR, 2026-12-10**), and nothing else about the member changed. Saved passages
took bookmarks' place on 2026-12-12, and saved footnotes joined them
(E324; confirmed by BDR 2026-12-13); a rule for labeled bookmarks reads
as one for saved passages (“Reading the old shape”).

| Field | Meaning |
|---|---|
| `match` | One of four. `{ "kind": "savedPassage", "label": "<label id>" }`: every live saved passage whose `labels` holds any id of that label, joined as kind 8 joins them, so renaming the label changes nothing here; any id of the label will do. `{ "kind": "footnotePin", "label": "<label id>" }`: every live saved footnote whose `labels` holds any id of that label, the same way; neither gathers the other's kind. `{ "kind": "highlight", "color": "<color>" }`: every live highlight of that `color`, one of kind 1's four. `{ "kind": "note", "marker": "<marker>" }`: every live note with that `marker`, named as kind 2 names it now and compared with each note's marker as read, so an old `ribbon` counts as `note` and an old `star` as `emphasis`; the website offers a rule for every marker but the plain `note` |
| `except` | Ids of the records the reader left out of this collection ("Leave it out of this collection"); may be empty |
| `exceptAt`, optional | Where a record in `except` stood as an `item` member before it was left out, so bringing it back returns it there: an object keyed by the record's id, each value `{ "memberId": "<the item's id>", "after": "<id of the member before it>", "before": "<id of the member after it>" }`, each id absent or null at an end. Absent or empty means no places (STUDY-DESK-FIXES.md, E201) |

For a kind it knows, the field the kind names (`label`, `color` or
`marker`) is never empty, and `except` is a list. A `match` naming a
kind, a field, a color or a marker the client doesn't know is kept and
matches nothing there. A label deleted for good matches nothing; the
website asks before deleting a label a rule uses, and offers to turn the
rule's records into `item` members first. A record reached both by an
`item` and by a `rule` is shown once, where the item puts it; removing the
rule leaves the item. A highlight that changes id is followed as "When a
highlight changes id" says. The kinds `highlight` and `note` came after
`collectionFormat` 1 was written and need no new version: a client that
doesn't know them keeps the member and matches nothing by it, and so do
`savedPassage` and `footnotePin` (2026-12-12). The same
member can later match other things ("every question note in Romans")
with new `match` fields.

Where a rule's records show: in Bible order among everything else; by
type, under their kind (Saved passages, Saved footnotes, Highlights, or
Notes); in My order
**after every member**, in Bible order among themselves, until the reader
moves one. Moving one makes it an `item` member at that spot (still shown
once, still marked as reached by the rule), and so does moving a row below
it, since only a member keeps a place. "Leave it out of this collection"
adds the record's id to `except` on every rule that reaches it, and takes
out any `item` naming it; the website keeps that item's place in
`exceptAt` on the same rules. Bringing the record back takes its id off
every `except` and its place off every `exceptAt`, and puts an `item`
back where the place says: before the member named `before` if it is
still there, else after `after`, else at the end, with the item's old
`id` when that is free, which it isn't once that id is on `removed`
(taking the item out put it there), so in collectionFormat 2 the item
comes back under a new id. A place is advice, and **a record with none
(one only the rule brought in) comes back as an `item` at the end of
`members`**, with a new id (collectionFormat 2; before, it came back by
the rule alone). An item is what outlasts another copy that still leaves
the record out, since the merge takes a record an item names off every
rule's `except`; a rule alone would be left out again. So the item stays
if the rule is later removed. The field came
after `collectionFormat` 1 was written, and needs no new version: a client
that doesn't know it keeps it untouched, and an older one that brings a
record back leaves a place that a newer one reads only while the record is
in `except`.

**`heading`**: plain text, up to 200 characters, in `text`. It divides
the reader's own order into sections ("Week 1"), and is shown only in that
order.

**`text`**: the reader's own words in the collection, in `html` (BVJ,
2026-12-08: a member of the collection, not a new kind of record, called
"Text"; the website's proposal for the rest, **confirmed by BDR, 2026-12-10**). It
is for whatever the reader wants to write beside what the collection holds:
how to use the next few things, what to ask the group, a thought to come
back to. Like a heading it belongs to the collection alone, is shown only
in My order, and counts toward no list's count.

| Field | Meaning |
|---|---|
| `html` | Formatted text, at most **10,000 characters** of HTML: the sheet's formatted-text form (kind 11's `sanitizeSheetHtml`) with only `<p>`, `<br>`, `<strong>`, `<em>` and `<u>`, and no attributes. Empty (`""`) is a text not yet written |
| `with`, optional | The `id` of the `passage` or `item` member of this collection the text is kept with (E320; BVJ, 2026-12-10; confirmed by BDR, 2026-12-18). Absent means none. One naming no passage or item here (its member gone, or the text itself) reads as none, and is kept |

A client checks the form as the website does (`collectionTextHtml(html)
=== html`, in `src/lib/desk-collection-format.mjs`, the sheet's sanitizer
narrowed: a heading, a list item or a quotation becomes a paragraph, a
link, a style, a strikeout or a raised letter keeps only its words, and
blank lines at the start and end go). The website writes it with Ctrl+B,
Ctrl+I and Ctrl+U and offers no buttons for them (BVJ). An app that
doesn't edit texts shows the words with their bold, italics and
underline, or as plain text, and keeps the member untouched. The type
came after `collectionFormat` 2 was written and needs no new version: a
client that doesn't know it keeps it where it is (principle 6).

**A text kept with a passage or an item** (`with`; BVJ, 2026-12-10: "a
way to link text boxes to another member so they always move together in
different sorting arrangements (and always stay visible)") shows right
under that member in every order, the four included, and moves with it:
in Bible order, By type, and Recently added it lies under its member's row; in My
order it goes wherever its member goes. Several texts may be kept with
one member, in their order in `members`. **A writer puts each kept text
right after its member in `members`**, after any text kept with it
already (the website's `keepTogether`, which `collectionStamps` runs on
every write), so a client that doesn't know `with` still shows it under
its member in My order. Keeping a text with a member, or letting it go,
moves `editedAt`. Let go, the text stays where it stands. If its member
leaves the collection, the text stays, kept with nothing; and when a
highlight's member is replaced ("When a highlight changes id"), a text
kept with it is kept with the member that took its place. The website
offers it on a text right under a passage or an item in My order ("Keep
with Luke 4:16–21"), never on a heading. It came after `collectionFormat`
2 and needs no new version: a client that doesn't know it carries the
field, and the text shows under its member as long as it stands after it.

### When two copies meet

**Two copies of one collection merge member by member** (collectionFormat
2; BVJ, 2026-12-04, answering BDR's ask of that day; merge vectors version
10; **BDR confirmed it on 2026-12-09**). Before, the later save won the whole
collection (rule a), which was safe while only computers edited one. Once
a phone adds too, a verse added on a phone and an arrangement made on a
computer the same week would lose one of the two. Members carry no times,
so each copy keeps two things for the merge:

- **`removed`**: the id of every member a change takes out goes on the
  list: a member removed, an item taken out by "Leave it out of this
  collection," an item whose record was deleted for good (dropped when the
  collection is next written), a member naming a highlight that changed
  id (replaced by a new one, or taken out where another already names
  the highlight that took over; "When a highlight changes id"), a
  heading taken out, and what an undo takes out.
  **An id on `removed` is never written as a member again.** Whatever is
  put back (bringing a record back, an undo of a removal) goes in under a
  new id, or the other copy's list would take it out again when they meet.
- **`editedAt`**: moved by a change to the collection itself, never by a
  change to what it holds or by a rename (the table below). **Every
  client moves it whenever it changes the collection itself**, as "What
  each change writes" says (the website's `collectionStamps`), a phone
  as a computer (BVJ, 2026-12-10, at BDR's ask of that day: the apps
  arrange too; until then a phone set it only when it made a
  collection). On a
  collection without it, a change that doesn't move it writes the
  collection's `modified` from before the change, so the field is there
  from then on and an add can't count as an arrangement.
- **`namedAt`**: the name's own clock (BVJ, 2026-12-10, at BDR's ask 5
  of 2026-12-09; merge vectors version 11), moved when a collection is
  made or renamed and by nothing else. **Two conditions keep "absent
  reads as `editedAt`" from undoing a rename** (the website's;
  confirmed by BDR, 2026-12-18): **every client writes it** when it makes a collection and
  when it renames one, the website included; and **a client changing a
  collection without it writes the time it read as before the change**
  (the collection's `editedAt`, or its `modified`), as `editedAt` is
  filled in. Without them, a computer's arrangement, moving `editedAt` on
  a collection without `namedAt`, would read as a newer name and beat a
  phone's earlier rename: the very case the clock is for. The website's
  undo and redo move it only when the name they put back differs from
  the one they go over.

**The merge** (`mergeCollection` in `src/lib/desk-merge.mjs`):

1. **The copy whose `editedAt` is later leads.** Its members come first,
   in its order, less any id on either copy's `removed`.
2. **The other copy's members that the leading one lacks go at the end**,
   in the order the other copy holds them, less any id on either list.
   BVJ's case: a computer's arrangement and a phone's later add both
   survive, since an add at the end doesn't move `editedAt`. So do a
   phone's arrangement and a computer's later add, and where both arrange
   before they meet, the later arrangement leads whole, wherever it was
   made (merge vectors version 12).
3. **A new member that repeats one kept is left out**: an item naming the
   same record, a passage on the same verses (the same `bookKey`,
   `chapter`, `verse` and `endVerse`, an absent `endVerse` being the
   first verse), a rule with the same `match`. A heading, a text, or a
   member of a type the client doesn't know, repeats nothing.
4. **The limits hold.** The other copy's new members stop at the first
   that would take the collection past 1,000 members or 512 KB (counted as
   UTF-8 JSON, as the record is), and the rest are left out, so a merge
   never makes a collection no client may save. If joining the two
   `removed` lists alone would pass 512 KB, the oldest ids go until it
   fits.
5. **A rule both copies hold** (the same member `id`) keeps both copies'
   `except`, and both copies' `exceptAt`, the leading copy's place where
   both keep one. Then **a record an `item` names is taken off every rule's
   `except`**, and its place off `exceptAt`, since an item says the record
   is in. So "Leave it out" on one copy holds against a copy made before it,
   and bringing a record back (which makes an item, under `rule`) holds
   against a copy that still leaves it out.
6. **`removed` is both lists, joined as a sheet's are** (merge vectors
   version 15; E321, 2026-12-10; confirmed by BDR, 2026-12-18), each id once: the
   leading copy's list, with an id only the other copy lists placed right
   after the id it followed there, before the first id both list when none
   came before it, and at the end when the two lists share none; the last
   1,000 kept. Placed so, an id the cap dropped goes back among the oldest
   when the merged copy meets a copy that still lists it, and is dropped
   again: merging the same copies again writes nothing. Until version 15
   the other copy's ids all went after the leading copy's, so a dropped id
   came back as the newest and the merge never settled
   (`a-collection-removed-keeps-the-last-1000-other-way`).
   `a-collection-an-id-only-one-copy-removed-goes-after-the-id-it-followed`
   and its twin show the order in one merge.
7. **Everything else comes from the leading copy** (`description`,
   `order`, `arranged`, and fields the client doesn't know), but the name
   (step 8), **`modified` and `client`**, which come from the copy whose
   `modified` is later, and **`collectionFormat`**, the higher of the two.
   **`editedAt`** is the leading copy's (its `modified` if it had none),
   written when either copy carries one.
8. **The name comes from the copy whose `namedAt` is later** (an absent
   one read as that copy's `editedAt`, then its `modified`), with that
   copy's `namedAt`, written when either copy carries one. BDR's case: a
   phone renames a collection, and a computer that hasn't synced
   arranges it later. The computer's copy leads, so its arrangement
   holds, and the phone's name holds by its own clock. The merge vectors
   `a-collection-a-phone-s-rename-and-a-computer-s-later-arrangement-both-hold`,
   its `-other-way` twin, and
   `a-collection-without-namedAt-reads-its-editedAt` are the cases.
9. **`added` and `with` travel in their member** (merge vectors version
   13; E320), as every field of a member does: a member both copies hold
   is the leading copy's, with its `added` and `with`, and a new member
   keeps its own. The merge doesn't put a kept text back after its member:
   where the leading copy holds them apart (a client that doesn't know
   `with` moved one), the text stays where that copy left it, still
   kept, and shows under its member wherever `with` is known; the next
   write by such a client puts it back after its member. The cases are
   `a-collection-a-kept-text-keeps-with-and-added-and-a-phone-s-later-add-goes-at-the-end`,
   its `-other-way` twin, and
   `a-collection-a-phone-s-later-move-leaves-a-kept-text-where-it-stands-its-with-kept`.

**Each decision "Clocks" asks for** (the website's, 2026-12-04; BDR
confirmed them on 2026-12-09; what they say of `namedAt` is of
2026-12-10, confirmed by BDR the same day):

- **A tie** in `editedAt`, in `namedAt` for step 8, or in `modified` for
  step 7, goes as rule a's
  tie does: to the local copy, or to the store's tiebreak (under sync, the
  row the service holds). Two copies of one id inside one input (a file),
  or held by two trash records, settle a tie by the copy whose canonical
  JSON sorts first, as a bookmark's groups do, so the result never depends
  on the order the copies came in.
- **A missing `editedAt`** (a collection written before collectionFormat
  2) reads as the copy's `modified`, and a missing `namedAt` as its
  `editedAt`.
- **`editedAt` and `namedAt` are clamped** as `modified` is, so an
  arrangement or a name stamped by a clock running ahead can't lead every
  later merge (`clamp-a-collection-s-namedAt-from-the-future-is-written-at-the-cap`).
- **A deletion (rule b) reads `modified`, not `editedAt`.** An add or a
  removal made after a deletion on another device brings the collection
  back, as an edit of any other kind does: unlike a bookmark's move as the
  reader reads, it is the reader acting on the collection. When the deletion
  stands, its trash record holds a copy merged from both as above, so a
  restore brings back what either copy held. Two trash records of one
  deletion that hold a collection merge their held copies the same way (the
  collapse rule, kind 10).
- **A collection in a format the client doesn't know** (collectionFormat 3
  or later) merges whole by rule a, as before, since its own merge may
  differ.

**What each change writes** (the website's `collectionStamps`, in
`src/lib/desk-collection-format.mjs`; an app writes the same for the
changes it makes):

| Change | `editedAt` | `removed` |
|---|---|---|
| Making a collection | its `modified`, and `namedAt` the same | absent |
| Adding a member at the end (an item, a passage, a rule), with its `added` | stays | stays |
| Removing a member; "Leave it out" of a record an item held; an item whose record is gone for good | stays | gains the member's id |
| "Leave it out" of a record only a rule reached (`except` alone) | stays | stays |
| Bringing a record back with no place (an item at the end) | stays | stays |
| A member replaced, in its place, because the highlight it named changed id ("When a highlight changes id") | stays | gains the old member's id |
| Renaming | stays; `namedAt` moves | stays |
| The description; the order | moves | stays |
| Moving a member; `arranged`; a heading or a text added, reworded, or taken out; a text kept with a member, or let go; a member put anywhere but at the end (a record brought back to its place, a highlight's new piece beside its old one) | moves | gains a heading's or a text's id when one is taken out |
| An undo or a redo (the website's) | moves, since it puts the whole collection back; `namedAt` moves only when the name it puts back differs | gains what it takes out; what it puts back whose id is listed gets a new id |

`namedAt` moves only in the three rows that say so. Every other change
keeps it, and on a collection without it writes the time it read as
(the collection's `editedAt`, or its `modified`).

**Why `collectionFormat` 2.** A client that knows only 1 (the website
before this change) would take members out without listing them and
arrange without moving `editedAt`, so the next merge could undo either.
At 2 such a client shows the collection and doesn't edit it. The apps
edit no collection today, so the number changes nothing for them until
they do; an app that edits one writes 2.

**Why `namedAt` came without a `collectionFormat` 3.** A client that
doesn't know the field would rename without moving it, carrying the
old `namedAt` untouched (principle 6), and its rename would lose to
an earlier one. On 2026-12-10 no such client had renamed a collection
outside the website's preview, and the apps write collections from
their 2.3, which knows it. A field like it, once the apps ship, takes
a new number.

**Why 1,000 on `removed`.** It is the member limit, so the list holds a
whole collection's worth of removals: only a copy that missed more than
that many since it last met another can bring an old member back. A
bigger list would cost room the members need (about 39 bytes an id, inside
the 512 KB).

**Known and accepted** (the website's, for BDR): undoing "Leave it out"
of a record only a rule reached, after that change has reached another
copy, is lost when the copies next meet, since the undo only takes the id
off `except` and the other copy's `except` puts it back. Leaving it out
and bringing it back makes an item, which holds.

### When a highlight changes id

Two highlights of one colour that meet become one, and a new colour over a
highlight trims it, deletes it or cuts it in two ("Highlights that meet").
**The website carries the collections with it**, and so do the apps (BDR,
2026-11-29, ask 1: “Have the apps update collections too”), in the same
write as the highlights, so one undo reverts both: an `item` naming a highlight
absorbed by a merge, or deleted because a new colour covered it, is
**replaced, not re-pointed**: a new `item` naming the highlight that took
its place goes where it stood, and the old member's `id` goes on
`removed` (if the collection names that highlight already, the old
member just goes); when a
highlight is cut in two, the piece that keeps the id keeps its members,
and the new piece goes in as a new `item` right after each one; a rule
that left the highlight out leaves out the new piece too (its id joins
`except`; Q415), and a merge changes no `except`, so the highlight that
survives one is in or out as it was. When a new
colour takes only part of a highlight (trimming it or cutting it in two),
the new mark goes in as a new `item` beside each member naming it: after it,
before it when only its right part is left, and between the two pieces of a
cut (E182), so the recoloured words stay in the collection, as they do when
the new colour covers the whole highlight. A highlight erased outright is a
plain deletion, and its members stay, so a restore brings it back into its
collections; an erase that trims one leaves its members as they are. The collection's `modified`
moves. In collectionFormat 2 every member this takes out goes on
`removed`. A replacement takes the old member's place, so it **doesn't
move `editedAt`**; a new piece put in beside its old one does, as any
member put anywhere but at the end does ("When two copies meet").

**Why replaced, not re-pointed** (BDR, 2026-12-09, answering ask 28;
BVJ, 2026-12-10). Members merge by `id`, and where both copies hold one
the leading copy's wins. A re-point keeps the `id`, so one made on the
copy that doesn't lead is lost, and the collection names a highlight
that's gone. BDR's case: a collection holds Luke 1:26–38 and a
highlight, H2; a computer adds John 3:16 at the end while a phone merges
H2 into H1. Neither change moves `editedAt`, so the tie decides which
copy leads, and where the computer's does, a re-pointed member names H2.
Replaced, the old `id` is on the phone's `removed` and the new member
names H1, so both changes survive whichever copy leads: the new member
stands in the old one's place where the phone's copy leads, and at the
end where the other does. The merge vectors
`a-collection-a-highlight-s-member-replaced-and-an-add-both-hold` and
its `-other-way` twin are the case. **An app that carries a highlight's
change into its collections replaces the member the same way**; one
that doesn't leaves the collection naming the id it deleted, which
shows nothing until the reader adds the new one.

### Deleting in bulk

"Delete all notes and marks" takes neither collections nor sheets, and
"Delete all sheets" takes no collection. Collections get their own, "Delete
all collections" (the model has it; the notebook page's box comes with
D13's page). Each is one write, undone as one.

### In the export files

The full backup carries collections like any record. The Web Annotation
file carries them in its AnnotationCollection's own `lit.records`, as it
carries sheets, since they aren't marks on the text (the W3C "collection"
there is the file itself, not one of the reader's). The Markdown copy
lists them for people, after Places and Labels, and **never reads them
back**, as it never reads places or labels back:

```markdown
## Collections

### Advent series <!-- lit:id=… -->

Four weeks with the Thursday group

- Luke 1:26–38
- Romans 8:3–4 · Note
- Sheet “Week one”

#### Week two

- Romans 4:7 · Highlight (yellow)
- Every saved passage labeled Advent
```

One `###` per collection, by name, with its id; its description, escaped
as a note's words are; then its members in My order: a passage or a record
as its reference (a record with its kind, as an entry's second line names
it), a sheet by its title, a heading as a `####` line, a text as its
paragraphs (bold as `**`, italics as `*`, underline as its words alone,
escaped as a note's words are), and a rule as
"Every saved passage labeled" or "Every saved footnote labeled" and its
label's name, or "(label deleted)"; "Every yellow highlight"; or "Every
note with the Question marker". A
member that shows nothing is left out.

## The quote (an anchor)

```json
"quote": {
  "exact": "rendered a verdict against deviation in self-preservation",
  "prefix": "under deviation and ",
  "suffix": " so that the Torah"
}
```

`exact` is the quoted words. `prefix` and `suffix` are **up to 32
characters** of the text either side (A-F6). All three are taken from the
anchor text below. Context may run across a verse boundary but never past
the chapter. A quote may cross verse and paragraph boundaries.

### Anchor text

A chapter's anchor text is built from its `paragraphs` as served at
`/api/data/chapters/`:

1. Split the chapter into verses at each verse marker
   (`<sup id="vN" class="vn">`). A verse runs to the next marker, across
   paragraph breaks; a continuation paragraph belongs to the verse it
   continues.
2. Drop each verse number and each footnote letter
   (`<sup class="fn-ref">…</sup>`) with its contents.
3. Every block boundary (`<p>`, `<blockquote>`, `<br>`, poetry lines)
   becomes a space. Every other tag is removed with nothing in its place.
4. Decode entities (the corpus uses only `&nbsp;` and `&mdash;`).
5. Normalize to NFC; remove zero-width characters (U+200B–U+200D, U+2060,
   U+FEFF) and soft hyphens (U+00AD).
6. **Remove the bracket markers `⟦ ⟧` and the retired `[| |]`**, *before*
   step 7 (BVJ, 2026-10-05; T7). Both apps already have this queued.
7. Collapse every run of whitespace, the no-break space included, to one
   space, then trim.
8. Keep quotes and dashes exactly as written. (N3's "did the wording change?"
   comparison evens them out; anchors don't.)

The chapter's anchor text is its verses in order, joined by one space.
Offsets used in tests count **UTF-16 code units**, as JavaScript, Kotlin and
Swift's `utf16` view all do. Today's text has nothing outside the Basic
Multilingual Plane, so these equal code-point offsets.

Every client also normalizes a **stored** quote with steps 5–7 before
matching. That lets existing app quotes containing ⟦ or a line break still
match.

**Why one space and not a newline at a poetry line.** A quote's line breaks
belong to how it was displayed, which differs by client and by Display
setting. One space everywhere makes the three implementations easy to keep
identical, and the text is still the reader's words. Poetry keeps its lines
on screen and in Copy text; only anchoring flattens them.

Not covered: draft chapters (`indexed: false`). Their placeholder text
isn't scripture, so a mark is never anchored there.

### Anchor text, served

The content API, version 2 (`API-2-FORMAT.md`, under `/api/data/v2/`)
serves each chapter's anchor text ready-made, as `text`, with the verse
spans above and the positions of its blocks, lines, emphasis, footnote
letters and ⟦ ⟧ spans laid over it. Its build checks every chapter's `text`
and verse spans against `chapterAnchorText` and fails on any difference, so
an app that reads version 2 places marks against exactly the characters this
section defines, without parsing the HTML itself. A change to how this
section makes the words means a new API version and folder, never a change
under `/api/data/v2/`. A change only to finding a mark again (as spec 2 was)
touches nothing it serves: its chapter files don't carry this section's
version number, which is information in its `version.json` alone.

### Anchor text for prose (provisional)

A glossary entry or an article has no verses (N11). The website's proposal,
for BVJ to confirm: **the body is read as one verse** by steps 3 to 7 above,
from the rendered entry or article body, so a quote, its context and the
search below work unchanged. Text that isn't the body's own is dropped the
way verse numbers are: screen-reader-only text, footnote references, and
controls a page adds. Finding it again: `found` anywhere in the body (there
is no `moved`), then `changed` by the same context rule, and otherwise the
note goes on the whole entry or article, flagged. The reference is
`src/lib/desk-prose-anchor.mjs`.

### Finding a mark again

Run these steps in order. The first that succeeds gives the status:

| Status | When | What the reader sees |
|---|---|---|
| `found` | `exact` occurs in the record's verses. If it occurs more than once, take the occurrence whose surroundings agree longest with `prefix` (read backwards) plus `suffix` (read forwards); on a tie, the first. **Only if at least 8 characters agree** (the context floor, below) | The mark, as made |
| `moved` | `exact` occurs elsewhere in the chapter (chosen the same way, with the same floor). **Spec version 4**: the result also says whether the verse the words now begin in lies outside the record's verses while those verses still exist (`outsideVerses`) | The mark, at its new place; **with the change notice when it left the record's verses** (spec version 4, below), silent when it begins inside them or when those verses are gone |
| `changed` | The words are gone, but enough of the context survives inside the record's verses. Take the longest tail of `prefix` and head of `suffix` that still occur in order, at least 8 characters between them, and use the text between. **Only if that text is at most twice `exact`'s length plus 16 characters** (the size limit, below) | The mark on the new words, flagged, with the old words kept: the apps' existing behaviour |
| `verse` | Nothing usable | The mark on its whole verse range, flagged |
| `lost` | The record's verses no longer exist | Listed, never drawn |

Nothing found this way is written back (principle 5). A `changed`, `verse`
or `lost` mark shows a notice. The two apps' wording for it is worth keeping:
- iOS's actions: Re-read in Context, Keep, Delete;
- Android's two registers: "carried along" and "couldn't find your words".

**Keep** writes the found position as the new quote, with a fresh
`verseCopy`.

**The website's notice, proposed for draft 2** (built on its preview
2026-10-10 and approved by BVJ the same day; `src/lib/desk-change.mjs`).
**Agreed**: BDR's yes of 2026-12-18 to every point this file still left to
BDR covers it (BVJ, 2026-12-21). Three refinements of the rule above:
- **A change of typography alone carries no notice.** Where the words a
  `changed` mark is carried to differ from its `exact` only in quotes,
  dashes and spacing (STUDY-DESK.md, N3 and C3; the August 2026 passes
  curled 439 quotes and changed no wording), the mark is shown on the words
  found, with no notice. The marked words decide, not the rest of the
  verse, so records with no `verseCopy` are judged the same way. `verse` and
  `lost` always carry one.
- **A note on whole verses carries one when their wording changes.** It
  has no quote, so it is always `found`; the website compares its
  `verseCopy` with today's verses and shows the notice when the wording
  differs. A quoted mark whose words are still found carries none, and
  neither does one whose words moved within its verses (a `moved` that
  left them does, since spec version 4).
- **Keep from `verse`**: a note loses its quote and becomes a note on its
  whole verses; a highlight takes the whole verses as its quote. Keep moves
  `modified` and `contentVersion`, since the reader acted. A record whose
  `contentVersion` can't be ordered against the client's (two publishes on
  one day) is rewritten only once the client knows it has the newest text
  (the website asks `/api/version.json`).

`changed` is the one step BVJ left to the three Claudes (no preference).
Draft 1 adopts the apps' approach over the plan's whole-verse fallback,
because both apps already ship it and tell the reader.

**Rule e's two guards** (BDR, 2026-10-09: "both guards"; built in the
reference 2026-10-26, audit FA1-f, BA8; spec version 2 of the vectors). A
step whose guard fails doesn't succeed, and the next step is tried, so in
the end such a mark falls to `verse`, with the notice:
- **The context floor**: where `exact` occurs more than once in the text
  searched ("Amen."), an occurrence is taken only when at least **8**
  characters of context agree, `prefix` and `suffix` together
  (`MIN_CONTEXT`, the same 8 as `changed`'s floor). A word that occurs once
  needs no context, so an old quote with none is still `found`.
- **The size limit**: a `changed` region may be at most **2 × the length of
  `exact` + 16** characters (`CHANGED_GROWTH`), counted in normalized
  UTF-16 code units. Without it a 12-character quote, “God so loved,”
  resolved to a 68-character region in the audit's reproduction (BA8); the
  vectors' case is 65. Android's own limit is "about twice plus a
  little"; these are the website's numbers, which BDR took as written on
  2026-12-18.

The vectors carry both numbers (`minContext`, `changedGrowth`) and five cases
for them.

**Spec version 3** (audit 2, FA2-f and FA2-g, DI-1 and DI-2; proposed by
Claude 2026-11-03; **BVJ's decision 4, the same day, and BDR's yes of
2026-12-18** to every point this file still left to BDR). Three
changes to finding a mark again, all in `anchor-core.mjs`:
- **The floor holds for one occurrence too.** A single occurrence of `exact`
  is taken only when `min(8, prefix + suffix length)` characters of context
  agree, so a quote stored with 8 or more characters of context is never
  taken blind (an old quote with less is exempt, as before). Where `exact`
  occurs more than once the floor is still 8.
- **`moved` needs both sides.** Each of `prefix` and `suffix` stored with 4
  or more characters must still agree on at least 4 (`MIN_CONTEXT / 2`),
  on top of the floor. Otherwise a repeated formula elsewhere in the chapter
  satisfied the floor on one side alone. `moved` still carries no notice;
  a move that fails the test falls on to `changed` or `verse`, which do.
- **Typography is folded for matching.** Before comparing, curly and low
  quotes become straight and every hyphen, dash and minus (U+2010 to U+2015,
  U+2212) becomes "-", in the chapter text, `exact`, `prefix` and `suffix`.
  Each is one UTF-16 unit for one, so offsets are unchanged and the range
  returned is in the real text. Nothing stored or drawn is folded.
  A mark made on straight quotes now finds its words in today's curly text
  (22% of marks touching one fell to `verse` before).
Measured by the audit's reword fuzz (one word inside the mark changed): the
share drawn on other words with no notice was 38% for a one-word mark, 15%
for two. `test/anchor-text.test.js` holds a small version of that fuzz.

**Spec version 4** (audit 3, DI3-2; **BVJ's decision 1, 2026-11-07, on
Claude's recommendation; confirmed by BDR, 2026-12-18**, together with spec
3). One change, which answers audit 2's open question "should a mark moved
to another verse say so?" with yes:
- **A `moved` that leaves the record's verses carries the change notice.**
  The resolver's `moved` result says whether the verse the words now begin
  in lies outside the record's `verse`..`endVerse` while those verses still
  exist in the chapter (`outsideVerses`, in the vectors' `expected` for
  every `moved` case). When it does, the mark is drawn at the new place and
  the reader is told ("The words you marked are now in verse 15. You marked
  them in verse 27, which still stands with other words"); Keep moves the
  record to the verses its words are in now, with a fresh quote and
  `verseCopy` there. A move that begins inside the record's verses (a verse
  boundary moved across the words), or one whose verses are gone, stays
  silent, as every `moved` did under spec 3.
- Why: run over all 173 chapter revisions in the website's history, `moved`
  landed outside the reader's verses while they still existed 15 times in
  18, each one a repeated formula elsewhere in the chapter capturing a mark
  whose own verse was reworded (Matthew 23 at `ff34f594`: "watch out,
  fakers," reworded in every verse but 15, so marks on it in verses 13, 16,
  23, 25, 27 and 29 were all drawn on verse 15 with no notice). Words that
  legitimately move (a paragraph joined or split) stay in their verse and
  come back as `found`. The stricter alternative (the full stored context
  on both sides for a move out of the verses) would not have caught
  Matthew 23, where verse 15 kept the old formula with its context.
- The vectors' two Matthew 23 cases are resolved against that chapter as
  revision `ff34f594` left it (chapter `matthew-23@ff34f594`), since later
  revisions reworded verse 15 too; the third, with the record's verses
  gone, shows the silent case.

### Highlights that meet

**Settled** (A-M5): Android's rule, which BDR ruled for iOS (2026-10-05)
and the website matches (BVJ, 2026-10-07). Restated on anchor text:
- **Same colour:** two highlights whose ranges overlap, or are separated
  only by whitespace, merge into one.
- **Different colour:** a new highlight trims the old one where they
  overlap.
- **Three details** (approved by BDR, 2026-10-09): highlights in different
  paragraphs never merge; a trimmed remainder loses stray spaces at its
  edges; and a highlight carrying an unread change notice is never touched
  by a new one, since its old words are what the notice quotes.

Each client applies the rule when the reader makes a highlight. None applies
it to records arriving from elsewhere, so two devices can't rewrite each
other's marks.

**Which records carry the result** (the website's practice since
2026-10-09, `src/lib/desk-highlights.mjs`; proposed for draft 2): a merge
keeps the **oldest** of the merged records, by `created`, and deletes the
others through the trash, so a highlight's id lasts as long as it does. A
trim edits the old record; where a new colour lands in the middle of an old
one, the old record keeps the first piece and the second becomes a new
record of the old colour, carrying its labels and every field the client
doesn't know (principle 6; audit 2 DI-7). The record that survives a merge
takes the labels of every one it absorbed, so joining highlights never loses
a label. A record that is rewritten
gets a new quote and `verseCopy` taken from today's text, and today's
`contentVersion`. A record written by a newer schema, or on newer text than
the client has (principle 7), counts as one carrying an unread notice: it is
never touched. Removing a highlight from some words is the same trim with
no new colour. The website also carries the reader's collections along
when a highlight changes id this way, in the same write ("Collections
(kind 12)", "When a highlight changes id"), and the apps do the same
(BDR, 2026-11-29).

A highlight across paragraphs is **one** logical record (A-F1). A store
that needs slices (iCloud's existing app records) slices it in its own
mapping.

### Clocks

`modified` comes from the device clock. Where a store has its own revision
(a CloudKit change tag, a Drive file's version, a service's row version),
that decides which write is newer, and `modified` only breaks a tie (A-F7).

**Draft 2 reverses this** (BDR, 2026-10-09, rule a): the newer `modified`
wins on every store and for every kind, notes included, so a write never
wins just because its device synced last. A store's revision is only the
"what changed since last time" cursor and the tiebreaker for an exact tie,
and a `modified` in the future is clamped on **every** arrival, not once,
and never beats what the receiving side holds (under "A clock running ahead"
below).
An edit later than a trash record's `deletedAt` brings the record back
(rule b; for a bookmark carrying `placedAt` and `editedAt`, its `editedAt`, so
a move as the reader reads isn't an edit: version 7, below). The older of
two versions of a note is discarded, like any other kind's (BVJ, going with BDR, 2026-10-09), so a conflicting note leaves no
second copy.

**Three details the website settled while building the merge** (2026-10-12,
`src/lib/desk-merge.mjs` and the shared cases in
`test/fixtures/merge-vectors.json`; confirmed by BDR, 2026-10-23):
- An edit and a deletion at exactly the same time leave the record
  **deleted**, since a deletion is made of the copy the device had.
- An exact tie between two edits, with no store revision to break it, keeps
  the copy already on the device. Under sync the row the service holds
  wins it (“Two devices whose clocks differ,” below).
- **A deletion that wins over an edit keeps the edited words in the trash.**
  Edited on one device and deleted later on another that hadn't seen the
  edit, the record stays deleted (rule b), but its trash record takes the
  newer copy, so undoing or restoring brings back what the reader last
  wrote. The same principle as the collapse rule under kind 10.

**A clock running ahead never beats what a device holds** (audit FA1-c,
2026-10-26; version 2 of the merge vectors; confirmed by BDR, 2026-12-18). Clamping a
future time to "now" on arrival isn't enough on its own, because "now" moves:
the same export file opened again a day later would beat the edit or the
deletion made in between, every time (BA4). So:
- **The cap** is the receiving side's "now", or, for an export file, the
  file's own `exported` time when that is earlier, since nothing in a file can
  be newer than the file. **Under sync the receiving side is the device, and
  the service caps nothing**: a record's seal covers its times, so the
  service can't change one, and refusing a record from a clock running
  ahead would strand it on its device. Each device caps what it receives
  against its own clock, as it does for a file
  (`STUDY-DESK-ENCRYPTION.md`, "A record on the service"). This sentence
  read "A sync service's cap is its own clock" until step 4d (2026-11-24);
  BVJ said yes to the change on 2026-11-23, with the test under "Two devices
  whose clocks differ" below; **confirmed by BDR, 2026-12-14**. The cap is
  written as UTC with a `Z`, whatever form the file's time had (DI-12).
- **Room for skew** (audit 2 DI-8; merge vectors version 4; confirmed by
  BDR, 2026-12-18): against "now", a time up to **five minutes** ahead still counts as
  now, so an edit from a phone whose clock is seconds fast isn't dropped as
  "from the future". A file's own `exported` time stays exact. A sync that
  drops a record as ahead must not advance its cursor past it. (**Proposed
  by the website, step 4g, 2026-11-24; Claude's, BVJ said yes the same
  day, and BDR on 2026-11-29**: what the sentence protects is that the
  record is
  judged again once the clock reaches it, so a client may instead keep the
  row it set aside and move its cursor on. The website's connector does
  that, since a cursor held back holds back every later row with it; the
  encryption spec's "Still open," 74.) And an edit
  stamps `max(now, the version it replaces + 1 ms)`, so it always outranks
  that version, even on a clock running behind.
  **Every stamp steps past what it replaces, not edits alone** (audit 3
  DI3-1, 2026-11-07; the website's stamps do this now, and **the apps' need
  the same step**, since rules a to c and the vectors don't change): a
  deletion stamps `deletedAt` (and its `modified`) past the record it
  deletes; a restore from the trash stamps `modified` past the deletion it
  undoes as well as past the record's own; and an undo or a redo stamps the
  record it puts back past everything it goes back over (the other version,
  a deletion's `deletedAt`, the copy a deletion holds). Within the five
  minutes of skew this bullet allows, a deletion or a restore made on the
  slower of two clocks was otherwise reversed when the copies met: the
  phone's edit, three minutes ahead, outranked the desktop's later deletion
  under rule b, and the phone's deletion outranked the desktop's later
  restore. Merge vectors
  `b-a-deletion-stamped-past-the-record-it-deletes-stands` and
  `b-a-restore-stamped-past-the-deletion-it-undoes-stands` (each with an
  `-other-way` twin) show the stamps that result.
  **A stamp never steps more than five minutes past the client's own clock**
  (Audit 8 DI8-1, BVJ 2026-11-10; **the apps need the same bound**): when the
  version a stamp would step past is further ahead of the clock than the
  five minutes above, the stamp is plain `now`. Such a version was made by a
  clock that ran ahead (a dead battery, a virtual machine, a misset travel
  clock), and every other copy holds it clamped to when it arrived, so
  stepping past it kept the record "ahead" for ever: its edits, deletion and
  undo were dropped in both directions, and the other side's deletion lost
  to it under rule b. Stamped `now`, the next change outranks the clamped
  copies and the record heals. Rules a to c and the vectors don't change.
- **One trash id, two copies** (DI-3): merged field-wise, as the collapse
  rule does across ids: the later `deletedAt`, the later `modified`, and the
  held record with the later `modified`. A trash record whose held record has
  another id than `deletedId` is skipped and reported. **A tie in any of
  the three goes to the local copy, or under sync to the service's row, as
  rule a's tie does** (step 4g, 2026-11-24; Claude's; BVJ the same day:
  "Ask BDR"; **BDR, 2026-11-29: the service's copy wins, “inside one trash
  record too”**, the encryption spec's “Still open,” 81):
  under sync two devices can hold one trash record with different held
  copies of equal `modified`, and with every tie local, each kept its own
  for good. With no service the result is as before, so no earlier vector
  moves. **Merge vectors version 17** (2026-12-18) show both:
  `collapse-sync-one-trash-id-held-copies-that-tie-keep-the-service-s-row-s`,
  and the same two copies with no service,
  `collapse-one-trash-id-held-copies-that-tie-keep-the-local-copy-s`.
- **What is clamped**: `modified`, a trash record's `deletedAt`, the
  `modified` of the copy a trash record holds (BA12; a held copy from the
  future would outrank every later one, and an undo would bring back its
  words), a bookmark's `placedAt` and `editedAt` (version 5), a
  collection's `editedAt` (version 10), and a sheet's `arrangedAt`,
  `editedAt`, `commercialAt`, and each part's `editedAt` (version 14).
- **A collection merges member by member** (merge vectors version 10,
  2026-12-04; BVJ's answer to BDR, **confirmed by BDR, 2026-12-09**): a copy's
  members, `removed` and `editedAt` as "Collections (kind 12)," "When two
  copies meet" says, with each tie settled as rule a settles one (under
  sync, toward the service's row: version 17, under "Two devices whose
  clocks differ"). Rule b
  reads a collection's `modified`, as before. The `a-collection-`,
  `b-collection-` and `clamp-a-collection-` cases show it. Since version
  15 (E321; confirmed by BDR, 2026-12-18) the two `removed` lists are joined as a
  sheet's are, so merging again writes nothing.
- **A sheet merges part by part** (merge vectors version 14, 2026-12-10;
  BVJ's yes to the website's proposal, **confirmed by BDR, 2026-12-18**): a copy's
  parts, `removed`, `arrangedAt`, `editedAt` and `commercialAt` as
  "Sheets (kind 9)," "When two copies meet" says, with each tie settled as
  rule a settles one (under sync, toward the service's row: version 17,
  under "Two devices whose clocks differ"). Rule b reads a sheet's
  `modified`, as before. The
  `a-sheet-`, `b-sheet-` and `clamp-a-sheet-` cases show it.
- **A bookmark merges by group** (audit 3 DI3-3; merge vectors version 5,
  2026-11-07; kept by BDR, 2026-11-29): where both copies carry `placedAt` and
  `editedAt` (kind 4), the place comes from the later `placedAt`, the rest
  from the later `editedAt`, and `modified` and `client` from the later
  `modified`, each tie settled as rule a settles one (the local copy, or
  under sync the service's row: version 17, under "Two devices whose
  clocks differ"). Rule c reads the bookmark's `modified` as before;
  rule b reads its `editedAt` (version 7, below). The five `a-bookmark-` and `clamp-a-bookmark-` cases show it,
  including an app's copy without the stamps merging whole.
  **A bookmark held by a deletion merges by group too** (Audit 8 DI8-3;
  merge vectors version 6, 2026-11-10; BVJ's decision, kept by BDR,
  2026-11-29):
  two trash records for one deletion that both hold stamped copies, and a
  live stamped copy meeting a deletion that holds one (rule b, when the
  deletion stands), give the held copy each group's later version, as above.
  Before, the trash kept one whole copy by `modified` alone, so a rename on
  one device and a move on another left the two trashes holding different
  bookmarks, and a restore brought back a different one on each. A tie in
  a group's stamp goes to the copy whose fields in that group sort first as
  canonical JSON (the place: `placedAt` and the place fields; the edit:
  every other field but `modified` and `client`; the whole: `modified` and
  `client`), never to whichever copy arrived, so the trash settles alike in
  any order. Cases `collapse-two-held-copies-of-a-bookmark-merge-by-group`
  and `b-a-deletion-keeps-the-live-bookmark-s-newer-group`.
  **A move as the reader reads doesn't undo a deletion** (Audit 8 PC8B-2,
  which is Audit 6's DI6-5; merge vectors version 7, 2026-11-10; BVJ's
  direction to go with the website's recommendation, **kept by BDR,
  2026-12-18**): under rule b, a bookmark carrying both stamps counts as edited
  at its `editedAt`, not its `modified`. A followed bookmark writes its place
  every few seconds, so a deletion made on the phone was undone as soon as it
  met a laptop still reading, and the bookmark came back at the laptop's
  place. Now the deletion stands, and the trash holds the moved place (by
  group, as above), so a restore brings it back where the reader had got
  to. A rename, a label, the "Move as I read" switch, a restore or an undo
  made after the deletion still brings it back, since each stamps
  `editedAt`. A bookmark without both stamps keeps the old rule. Cases
  `b-a-followed-bookmark-s-move-leaves-its-deletion-standing` (with its
  `-other-way` twin) and `b-a-bookmark-renamed-after-its-deletion-comes-back`.
  **BDR, 2026-12-18: (a) keep the rule.** **Both apps, the same day: (b)
  neither writes a move as an ordinary edit**: a move as the reader reads
  stamps `placedAt` and `modified`, never `editedAt`, on iOS since 2.3 and
  on Android when it builds bookmarks, and iOS passes the three cases
  (each app's entry of that date in `STUDY-DESK-FOR-THE-APPS.md`).
- **A record that had to be clamped never beats anything the receiving side
  holds**: it is dropped when that side has a record with its id or a
  deletion of it, or, for a trash record, the record it deletes or another
  deletion of it. Only when the receiving side has nothing for it is it
  written, at the cap. Opening the same file again then writes nothing.
- **One id is one record** (BA11): an arriving record whose `kind` differs
  from another copy of its id, on the receiving side or in the same input,
  is skipped and reported, so a trash record can never replace the note it
  shares an id with. So is a trash record whose `deletedId` is its own `id`.
- **Two devices whose clocks differ** (step 4d, 2026-11-24; merge vectors
  version 9, and version 17 for the tie; the test BVJ's yes to the cap
  above came with; **confirmed by BDR, 2026-12-14**). No rule here is new but the
  tie's: the rest are rule a and the clamp, with each
  device judging by its own clock. What they add up to:
  - **Within the five minutes of skew, both devices agree at once.** Each
    keeps the edit with the later `modified`, whichever made it. The later
    stamp can be the earlier edit: one made at noon on a phone three minutes
    fast is stamped 12:03, and wins over one made at 12:02 on a clock that
    is right. Cases
    `a-clocks-three-minutes-apart-the-slower-device-takes-the-later-stamp`
    and `a-clocks-three-minutes-apart-the-faster-device-keeps-the-later-stamp`
    are one pair of edits, merged on each device at its own `now`.
  - **Further apart, they agree once the slower clock reaches the stamp.**
    Until then the slower device drops the faster one's edit as ahead and
    keeps its own, the faster device keeps its own as the later, and the two
    hold different words. A sync that drops a record as ahead doesn't
    advance its cursor past it, or keeps the row to judge again (above),
    so the slower device judges the record again, and takes it once its
    clock is within five minutes of the stamp. From then on both hold the
    faster clock's edit, **even over an
    edit the slower device made to that record in between**. The same rule
    works on deletions and restores: a device whose clock is fast can bring
    back a record that was deleted on another device, or delete again one
    restored there (the 2026-11-26 audit's fuzzed histories with clocks an
    hour or a day apart did one or the other in about a quarter of them).
    That is the
    cost of leaving the cap to devices, and the reason the service sends its
    own time with every answer: a client can tell a reader whose clock is
    far off (whether it does is each client's own). Cases
    `clamp-clocks-two-hours-apart-the-slower-device-waits`,
    `a-clocks-two-hours-apart-the-faster-device-keeps-its-own`, and
    `a-clocks-two-hours-apart-the-slower-device-takes-it-once-its-clock-arrives`.
  - **An exact tie stops being rare, and only the store's revision settles
    it.** An edit stamps 1 ms past the version it replaces, so two devices
    that are both behind a third device's stamp, and each edit the version
    it stamped, write the same `modified`. With no store revision each
    keeps its own copy (the second detail above), and they never agree; the
    website's test of three devices with differing clocks fails without a
    tiebreak they share and passes with one
    (`test/desk-merge.test.js`, "4d"). So under sync every client must
    settle an exact tie by the service's revision, the same way. **The row
    the service holds wins an exact tie against a device's own copy**
    (proposed by the website, Claude, step 4d; BDR chose it on 2026-11-29,
    and BVJ on 2026-11-30, “yes”), whether it arrives in a pull or in the
    answer to a push that met a conflict. The service takes one push for a row's `rev`
    and answers the next with a conflict (the spec's "Records"), so the copy
    it took first stands, and every device ends with it.
  - **Merge vectors version 17 carry the tie rule** (2026-12-18). A case
    says which side holds the service's rows: `service: "incoming"`, the
    only value, since a service merges nothing and its rows are always the
    arriving side. In such a case every exact tie that would go to the
    local copy goes to the incoming one. No revision number appears, so a
    client needs only to know which copy is the service's. A case without
    `service` is a merge with no service, and none of those changed.
    What the thirteen cases show:
    - **Two copies' `modified`.**
      `a-sync-an-exact-tie-goes-to-the-service-s-row`; its `-other-way`
      twin, the same two edits with the other one pushed first, so a rule
      that reads the copies themselves can't pass both; and
      `a-sync-the-device-the-service-s-row-came-from-keeps-it`, the other
      device of the pair, which ends with the same record.
    - **Three devices whose clocks differ end alike.** A phone three
      minutes fast writes a note; a desktop whose clock is right and a
      tablet two minutes slow each edit that version, both stamping 1 ms
      past it; the desktop's push reaches the service first. The three
      `a-sync-three-clocks-` cases are that one row merged on each device
      at its own `now`: the tablet takes it on the tie, the phone as the
      later stamp, and the desktop keeps it.
    - **Inside one trash record** (the bullet “One trash id, two copies,”
      above).
    - **The times that merge by group follow the rule, whether or not the
      two copies' `modified` tie**: a bookmark's `placedAt` and
      `editedAt`, a collection's `editedAt` and `namedAt`, and a sheet's
      `arrangedAt`, `editedAt`, `commercialAt`, and each part's
      `editedAt`. The decision's words are about a record's `modified`;
      these follow because each one's own rule already settles its ties
      “as rule a settles one,” toward the store's tiebreak (“A bookmark
      merges by group,” above; “Each decision ‘Clocks’ asks for” under
      collections and under sheets, whose merges BDR said yes to on
      2026-12-09 and 2026-12-11). Version 17 is the first to show it in
      cases.
      It matters most for a collection and a sheet, whose `editedAt` and
      `arrangedAt` tie whenever neither device changed the collection
      itself or the sheet's order: with every such tie local, two devices
      that each added a member would each lead with its own order for
      good. Cases
      `a-sync-a-bookmark-a-tie-in-placedAt-takes-the-service-s-row-s-place`,
      `a-sync-a-collection-two-adds-whose-editedAt-ties-the-service-s-row-leads`,
      and `a-sync-a-sheet-a-tie-in-arrangedAt-takes-the-service-s-row-s-order`.
    - **Where the rule stops** (the website's reading of the decision;
      **BVJ, 2026-12-18: yes**, “That pick sounds fine to me”; BDR's yes
      of the same day is in pull request #916, ask 44.2): it is about two
      copies of one record, and changes no other rule that settles equal
      times. An edit and a
      deletion at the same instant still leave the record deleted, though
      the edit is the service's row
      (`b-sync-equal-times-the-deletion-stands-though-the-edit-is-the-service-s-row`).
      Of two trash records for one deletion with one `deletedAt`, the
      lower id still survives, though the other is the service's row
      (`collapse-sync-equal-deletion-times-the-lower-id-survives-though-the-other-is-the-service-s-row`).
      And, with no case: the copies trash records hold of a stamped
      bookmark, a collection, or a sheet still settle a tie by canonical
      JSON, and several copies of one id in one input by the smaller
      JSON. Each of these is the same on every device whichever copy the
      service holds, so none needs the service to settle it.

## Addresses

A record's address form is `https://litbible.net/<bookKey>-<chapter>/#v<verse>`,
or `#v3-5` for a range: the apex host with the trailing slash. Printed QR
codes use the same form. No new website path may start with `<bookKey>-`
unless it is a chapter or an intro, since both apps claim those (W7). Sheets
and accounts would live under `/sheets/`, `/notebook/`, `/account/`.

## How each store holds the records (sketch)

- **iCloud (plan A).**
  - The kinds the iOS app shows (highlight, note, bookmark, place, trash)
    map onto the app's own Core Data records (`CD_` types in the
    app's zone). Fields are added once, by BDR, and are permanent.
  - Highlights are sliced per paragraph with a shared `groupId`, the app's
    current shape.
  - A note the website writes carries the quote, the verses and an empty
    `offsetSpace`. The app places it on arrival (W4).
  - The app's existing offset fields stay its own private fields. The website
    ignores them (principle 3).
  - Kinds only the website uses (mark rules, labels, sheets, collections) go in a
    **separate zone the app never opens**, under one generic record type
    (`kind`, a JSON payload, `modified`). That type is deployed once and
    never needs another field.
- **Google Drive app folder (plan A).** One JSON file per record, named by
  `id` (A-F2), holding the logical record as written here.
- **A LIT service (plan C, chosen 2026-11-23).** One row per record, kept by
  account, with the record's JSON sealed on the device, so the service can
  read nothing of a record but the plain fields its row carries. A row's
  fields (written here in step 4d, 2026-11-24):

  | Field | Meaning |
  |---|---|
  | `v` | The row's own version, 1. A client that meets a `v` it doesn't know keeps the row aside, and deletes or overwrites nothing because of it |
  | `id` | The record's `id`, exactly as the record writes it |
  | `rev` | The service's revision: the cursor for "what changed since," and what settles an exact tie ("Clocks"). The service sets it, and it is the one field the seal doesn't cover |
  | `modified` | The record's `modified`, copied byte for byte |
  | `deletedAt` | On a trash record's row only: its `deletedAt`, copied byte for byte. Any other record's row has none, and a client reads a missing one and a `null` alike |
  | `kid` | Which of the notebook's keys sealed the row: a whole number, 1 or more |
  | `nonce` | 12 bytes, base64url |
  | `ct` | The sealed record with its tag, base64url |

  `id`, `rev`, `modified`, and a trash record's `deletedAt` are the plain
  fields BDR proposed on 2026-10-07 (the envelope under "Reserved," above);
  `v`, `kid`, and `nonce` are the encryption spec's additions (its
  "Departures," 3; **confirmed by BDR, 2026-12-18**, with the rest of the
  row's fields).
  **`STUDY-DESK-ENCRYPTION.md`, "A record on the service," is the
  spec for all of it** (how a record is sealed and opened, the padding, what
  a client does with a row it can't open, and the requests that carry rows),
  with `src/lib/desk-crypto.mjs` as its reference and
  `test/fixtures/notebook-crypto-vectors.json` as its vectors; none of that
  is repeated here. The service merges nothing and caps no time ("Clocks"):
  merging happens on devices, as principle 2 says. **A trash record's times
  are in the `Z` form too since 2026-12-18** (“Fields every record
  carries”), since neither app has ever written one in another form
  (ask 8), so the spec's “Still open,” 31, is closed.
- **The export file.** For marks on the text: JSON in the W3C Web Annotation
  shape, where `TextQuoteSelector` is `quote`, `FragmentSelector` is
  `v3-4` (the fragment without its `#`, as W3C's selector has it, with
  `conformsTo` RFC 3986), `motivation` comes from `kind`, and the LIT fields
  go under `lit`. Sheets and places use this format's own JSON. Markdown is kept for
  people (the mocked D1 file). **Built on the website 2026-10-12**
  (`src/lib/desk-export.mjs`; the defaults are the website's, for BVJ to
  confirm) as three files, each for a different reader:
  - **Full backup** (`.json`): `{ "format": "lit-notebook", "version": 1,
    "exported", "contentVersion", "records": [...] }`, every record
    unchanged, kinds this code doesn't know included. The only file that
    carries **trash**, and so the only one that carries a deletion; a
    deleted note's words never reach the other two. It restores a notebook
    completely.
  - **Web Annotation** (`.annotations.json`): an `AnnotationCollection`. Each
    mark on the text is an annotation whose `motivation` is highlighting for
    a highlight, commenting for a note (questioning for the `question`
    marker), and bookmarking for a bookmark (its name a describing body), a
    saved passage, or a saved footnote (whose target is a
    `TextQuoteSelector` of its text). **Every annotation carries
    the whole record as `lit.record`**, so the file re-imports losslessly. The
    AnnotationCollection's own `lit.records` holds what isn't a mark on the
    text: places, labels, sheets, the reader's collections (kind 12), mark
    rules and kinds the website doesn't know (a `hidden` record among them
    since step 4d; until then it was an annotation, "commenting"). Files
    other tools made are reported and skipped on import.
  - **Markdown** (`.md`): for people, each entry headed by its reference and
    carrying `<!-- lit:id=… modified=… -->` (its record's `modified`), the
    header `<!-- lit-notebook 1 · saved YYYY-MM-DD HH:MM · <ISO time> -->`,
    ending with the license notice and the link to the terms. An entry's
    second line names its kind (“Highlight (yellow),” “Note (question),”
    “Bookmark (Sermon prep),” with the bookmark's name, “Saved passage,”
    “Saved footnote”). A note edited in the file comes back as an edit,
    and a new entry with a verse reference becomes a new note; nothing
    else is read back from an entry (a bookmark's name edited there changes
    nothing), highlights, bookmarks, saved passages, and saved footnotes
    can't be made from Markdown, and places, labels and collections aren't
    read back. **Words that differ count as an edit only when the record here is
    no newer than the file's copy of it** (the entry's `modified`, else the
    header's time; a file saved before 2026-10-26 has only the header's
    minute, read as UTC and rounded down, and a file with no time at all is
    taken as the older). Otherwise the words changed here after the copy was
    saved, and they stay, counted as kept here (audit BA1). **An entry whose
    id the notebook holds as trash, or as a tombstone, is left out** and
    reported, never made into a new note, so a stale copy can't bring back a
    note deleted since (BA2, A-F10). On save, a body line starting `#`, `>`
    or `\` takes a backslash, and every `<` becomes `\<` so a Markdown viewer
    shows typed HTML as text (BA41); reading back undoes both.
  Opening a copy merges through `desk-merge.mjs`, in one commit, and never
  deletes a record for being absent from the file (audit C17). The two JSON
  files' `exported` time is the merge's cap (under "Clocks"); a Markdown
  entry whose time is later than now counts as having no time, so the file
  is taken as the older. The website plans the merge again when the reader
  confirms, against the notebook as it is then, and shows the new outcome
  instead of writing if it differs (BA3).

## Still open in this file

**Nothing here is open for `schema` 1 since 2026-12-18.** BDR answered
every point this file still marked for BDR to confirm, review, or answer
(BDR's entry of that date in `STUDY-DESK-FOR-THE-APPS.md`, “for BVJ: BDR
asks to freeze the record format”: yes as written, with the answers
already given), and each answer is written where it applies. The items
stay, struck through, with their answers.

- ~~Saved passages (kind 13) and bookmarks that move, for BDR to confirm~~:
  **confirmed by BDR 2026-12-13**, the name `savedPassage` and saved
  footnotes' labels and collections included (BVJ, 2026-12-12, answering
  BDR's #864; `STUDY-DESK-FOR-THE-APPS.md`, ask 34; the section of that
  name above). Built on the website, and folded into “The kinds” (kinds 4
  and 13) on 2026-12-13.
- ~~**The name's clock, `namedAt`, for BDR to confirm**~~: **confirmed by
  BDR, 2026-12-10** (BVJ's yes of
  2026-12-10 to BDR's ask 5 of 2026-12-09; `STUDY-DESK-FOR-THE-APPS.md`,
  that day's entry): the field's name, and the website's two
  conditions (every client writes it when making and renaming a
  collection; a client changing a collection without it writes the time
  it read as). The member-by-member merge itself was confirmed by BDR
  on 2026-12-09.
- ~~**A change of 2026-12-01, for BDR to confirm**~~: **confirmed by BDR,
  2026-12-10** (BVJ, on BDR's E239;
  `STUDY-DESK-FOR-THE-APPS.md`, its entry of that day): kind 12's `rule`
  matches a highlight's `color` and a note's `marker` as well as a label,
  a split's second piece joining `except`. The other change of that day,
  on BDR's E237, a bookmark's `label` leaving kind 4, is overtaken: a
  bookmark's name came back as a unique `name` (BVJ, 2026-12-12; confirmed
  by BDR with ask 34, 2026-12-13; kind 4 above).
- ~~Bookmarks vs the `bookmark` marker (kind 4)~~: **settled 2026-10-23** —
  the marker is renamed `ribbon` (E10, BDR); bookmarks stay their own kind,
  with ribbons folded in (E9, accepted by BDR). **E9 is built on the website
  (2026-11-02)**: kind 4 gained `label` and `follow`, kind 5 lost
  `ribbon: true`, and the merge vectors are version 3. **The marker itself
  left on 2026-11-23** (kind 2): `ribbon` and `bookmark` read as `note`.
- ~~**From the freeze work (step 4d, 2026-11-24), for BDR to confirm**~~:
  **confirmed by BDR, 2026-12-14** (ask 11, part 1, its four points), each
  written where it applies and listed in `STUDY-DESK-FOR-THE-APPS.md`:
  what a client does with a kind 3 record it still meets (kind 3); `ribbon`
  and `bookmark` reading as `note` (kind 2); the cap being each device's
  own under sync, and what two devices whose clocks differ then agree on
  ("Clocks"); and the merge vectors' version 9. **The service row's
  fields** ("How each store holds the records"), the fifth, were not
  among the four: **confirmed by BDR, 2026-12-18**.
- **How a length is counted** ("Fields every record carries," 2026-11-26):
  code points for a field's limit in characters, UTF-16 code units for a
  note's body and for anchor text, and bytes of UTF-8 for sizes. That is
  what the website does; ~~**for BDR to confirm**~~ **confirmed by BDR,
  2026-12-14** (ask 22), and iOS can count all three that way.
- **Which device wins when two clocks are far apart** ("Clocks," "Two
  devices whose clocks differ"): the faster clock's edit, once the slower
  clock reaches its stamp, even over an edit made on the slower device in
  between. ~~**Put to BDR at BVJ's request** (2026-11-24; ask 11)~~:
  **BDR, 2026-11-29: tell the reader and keep syncing** (the encryption
  spec's “Still open,” 84), so the rule stands and each client says
  quietly that its clock is far from the service's.
- **An exact tie under sync** (the same place): the row the service holds
  wins. **Decided**: BDR chose it on 2026-11-29 (the same ask, part 3),
  and BVJ on 2026-11-30 (“yes”). **Merge vectors version 17 carry it**
  (2026-12-18). Where the website reads the rule as stopping (an edit
  and a deletion at one instant, and two trash records for one deletion,
  settle as before): **BVJ said yes on 2026-12-18**, and BDR the same day
  (pull request #916, ask 44.2). **iOS ran version 17 on 2026-12-18**,
  and every case it runs passes (its entry of that date in
  `STUDY-DESK-FOR-THE-APPS.md` says which it leaves out). Android runs
  it when it builds its record merge, after the freeze, which doesn't wait
  on it (BDR, 2026-12-18; ask 44.1).
  **Step 4g built the website's connector on it** (2026-11-24; one constant,
  `SERVICE_WINS_TIE` in `src/lib/desk-sync.mjs`), and carried it to two
  copies of one trash record ("Clocks," "One trash id, two copies").
- ~~**From the connector (step 4g, 2026-11-24), for BDR to confirm**~~:
  **both answered**, both
  Claude's: that a client may keep a row that is ahead and move its
  cursor on, where "Clocks" says the cursor must not pass it (**BVJ,
  2026-11-24: "yes"**); and the trash record's tie above (**BVJ: "Ask
  BDR"; BDR, 2026-11-29: the service's copy wins there too**), and BDR
  said yes to the first the same day. The rest
  of what the connector had to choose is in the
  encryption spec's "Still open," 74 to 84, and
  `STUDY-DESK-FOR-THE-APPS.md`, "Waiting to hear from the apps," 16.
- ~~**Every note marker name either app has ever written** (kind 2;
  ask 4)~~: **answered by iOS on 2026-11-24 and by Android on 2026-11-29**:
  every name either has written is a current marker or `ribbon`,
  `bookmark`, or `star`, as long as `bookmark` stays among the renamed
  markers. A name outside the list is still refused.
- ~~**The three points BDR changed** (the verse limit, collections after a
  highlight merge, printed sheet hints; ask 1)~~: **answered by BDR,
  2026-11-29**, and none changes the format: 200 stays, and each app trims
  a range to its chapter's last verse too; the apps update collections when
  they merge or cut a highlight (“Highlights that meet”); and a sheet's
  printed hints stay as they are.
- ~~**A trash record's times** (the encryption spec's "Still open," 31;
  ask 8)~~: **both apps answered that they never wrote one in another form**
  (iOS, 2026-11-24; Android, 2026-11-29), so since 2026-12-18 the format
  asks the `Z` form of a trash record's times too (“Fields every record
  carries”), and the spec's 31 is closed.
- ~~The overlap rule's three details~~: **approved by BDR, 2026-10-09**
  (under "Highlights that meet").
- **How records merge, and the `trash` record's fields: answered by BDR,
  2026-10-09** (`STUDY-DESK.md`, rules a to e). The newer `modified` wins
  (under "Clocks"); an edit after a deletion brings the record back; the
  trash keeps 30 days and then a marker forever, and adds the deleted
  record's kind. The website writes the kind as `deletedKind` (2026-10-12).
  The older of two versions of a note is discarded (BVJ, 2026-10-09), so
  the website's proposed `conflictOf` copy is dropped. **The rule for
  collapsing two trash records of one deletion**, which draft 4d of BDR's
  proposal doesn't mention, is now the website's proposal under kind 10
  (2026-10-12): the later deletion with the newer content. Built that way;
  **confirmed by BDR, 2026-10-23**, with the three details under "Clocks".
- **Notes on glossary entries and articles** (STUDY-DESK.md, N11; BVJ,
  2026-10-06). **Not in version 1** (BVJ, 2026-10-29; maybe in version
  2). Built provisionally on the website's preview (2026-10-08): the two
  targets under kind 2, the rule against renaming an article silently
  (`src/data/article-slugs.json`), and "Anchor text for prose". They stay
  described here for version 2, and draft 2 doesn't need them. **Website only** unless BDR changes the apps. Until then the apps
  carry these records untouched (principle 6), as they would any target
  they don't know.
- ~~**Notes on a footnote** (M11; kind 2)~~: the fields (`footnote` and `n`,
  as kind 11 has them; built on the preview 2026-10-20) **confirmed by BDR,
  2026-10-23**. Withdrawn on 2026-11-10 (E79): the website neither makes
  nor shows one, and the fields are only carried.
- ~~Whether reading places sync (kind 5)~~: **not in version 1** (BVJ,
  2026-10-29; maybe in version 2). See kind 5.
- ~~The sheet's inner shape~~: **approved by BVJ, 2026-10-18**, under
  "Sheets (kind 9)".
- ~~Each store's exact mapping, once plan A or C is chosen.~~ **Plan C was
  chosen on 2026-11-23**, and the service's row is under "How each store
  holds the records," with `STUDY-DESK-ENCRYPTION.md` as its spec. The
  iCloud and Google Drive sketches there are plan A's and are kept only as
  a record.
- ~~**Collections, kind 12** (BVJ, 2026-11-18): **for BDR to review**~~:
  **confirmed by BDR, 2026-12-18**, under "Collections (kind 12)". The website goes ahead meanwhile (the
  record, its model and its page are built; the merge vectors are version
  12); an app that edits no collection need only keep the records
  (principle 6), and from 2.3 the apps may do everything computers do,
  arranging included (BVJ, 2026-12-04 and 2026-12-10). Two points to read
  closely: the website rewrites collections when a highlight changes id,
  replacing the member (BDR's change, 2026-12-09), and the limits are
  1,000 members and 512 KB, not the 256 KB first proposed.
- **Draft 2's list** (BDR's proposal, 2026-10-07): rules a to e for
  collisions, a placement value meaning "place me from my verses and quoted
  words" for records the website writes, and the envelope above. See
  `STUDY-DESK.md`, "To freeze before Christmas". **Added 2026-10-09**:
  rules a to e as BDR answered them, and **pinned footnotes**, a tenth kind
  (BDR): the book, chapter and verse and the footnote's full text in the
  normalized form, never its letter, plus its order among identical
  footnotes in that verse; found again by verse, then by its words, with the
  change notice when the footnote is rewritten. Both apps store pins today
  as a third value of an existing record type and map them to this kind
  under sync. **Written up as kind 11, `footnotePin`** (2026-10-12), with
  the field names the website proposes (`footnote`, `n`).

**Vectors not yet included:**
- **Adjacent footnote letters:** the corpus has none today.
- **A real word-joiner or decomposed accent:** these are synthetic only,
  since the corpus has none.
