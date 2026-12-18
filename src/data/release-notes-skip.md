# Release-notes skip marker

`.github/workflows/release-notes.yml` computes its base ref as **the last commit
that touched either `release-notes.json` or this file**. Everything before that
commit is treated as already reported.

So **touching this file in the same commit as a content change keeps that change
out of the changelog** — the drafter's range comes back empty, it exits without
writing, and the workflow's "commit if changed" step finds nothing to push.

Use it sparingly. `release-notes.json` is also the mobile apps' "Translation
Updates" feed, so anything skipped here is invisible to app users as well as to
the website. It is for mechanical passes whose per-verse detail would be noise —
never for a change to the translation's wording, which is exactly what readers
open that feed to see.

To skip a round: add an entry below, in the same commit as the content change.

---

## 2026-11-21 — a link under a Mark 7 quotation pointed at the wrong chapter

Skipped the article row for `jesus-says-everybody-poops`. The link after the LIT
quotation of Mark 7:21–22 went to `/mark-14`; it now goes to `/mark-7`. Only the
link's target changed. The article's words are identical, and nothing in the
translation moved. The drafter can't tell, and would have listed "Article
updated". This was Claude's call while merging, not an owner ruling: if the
owner wants a row for it, add it to `release-notes.json` by hand.

## 2026-10-16 — a relative reference written out in 1 Corinthians 12 and 14

Skipped the footnote rows for the shared note on the Corinthian languages
(1 Corinthians 12 `fn-hh`, 14 `fn-c`). The text "(vv. 9–11, 19, 27–28)" becomes
"(1 Corinthians 14:9–11, 19, 27–28)", so the reference links as the rest of the
notes do. The visible words change only by the book and chapter, which the
owner counts as a formatting change, not a change to the translation. Owner
ruling: skip. The Word back-port is in `FOLLOW-UP-RECONCILIATION.md` §34.

## 2026-10-06 — a doubled object in Romans 12:14

Skipped the verse row for Romans 12:14, which loses one word: "wish them well
those who pursue you" now reads "wish well those who pursue you". "Them" and
the noun phrase after it named the same people. The second clause's "wish them
well" is unchanged. Owner ruling: a typo-class slip, kept out of the changelog
like the fixes below. The Word back-port is in `FOLLOW-UP-RECONCILIATION.md` §33.

## 2026-10-01 — a stray parenthesis in two Mark notes

Skipped the footnote rows for Mark 1 fn-a and Mark 10 fn-w, which lose the
words "(or ‘Old English’)" after "Anglo-Saxon". The 2026-02 import put them
there. No Word master has them, nor do the other 26 copies of the same
*euangelion* note, so the two Mark copies now match everything else. Owner
ruling: it doesn't belong. See `FOLLOW-UP-RECONCILIATION.md` §31.

## 2026-10-01 — quote-mark typos in nine footnotes

Skipped the footnote rows for nine one-mark fixes: a stray space inside an
opening quote (Romans 8 fn-d), a stray closing mark (Romans 8 fn-e, Matthew 24
fn-gg), and a mark facing the wrong way (1 John 1 fn-e and fn-k, 1 John 4
fn-b, John 11 fn-t, Philippians 2 fn-h, Ephesians 1 fn-q). No word of any
note changed.

Owner decision (2026-09-28, below): typo fixes don't belong in the changelog.
The list is in `FOLLOW-UP-RECONCILIATION.md` §30, for the Word back-port.

## 2026-09-28 — curly quotes in the intros and articles

Skipped the rows for a quote-mark pass over the book intros and the articles:
straight `'` and `"` became ’ ‘ “ ” in the prose, and nothing else moved
(audit V7, which the owner approved as a one-time pass). Every intro and
article it touched would otherwise have written an "updated" row with a
detail full of quote marks that differ only in shape.

## 2026-09-28 — five citation fixes found by linking the Hebrew Bible

Skipped the footnote rows for five one-word citation fixes: Romans 3 fn-n
(Psalm 13:1–3 → 14:1–3, the psalm Romans 3:10–12 quotes), and four misspelled
book names ("2 Samual", "Levitcus", "Provers", "1: Corinthians"). Linking
Hebrew Bible references to Sefaria (audit X14) is what surfaced them. The same
commit drops the italics on four book titles in three notes (John 1 fn-n,
Luke 11 fn-ii and fn-q), which is formatting and would write no row anyway.

Owner decision: typo fixes like these don't belong in the changelog. The list
is in `FOLLOW-UP-RECONCILIATION.md` §29, for the Word back-port.

## 2026-08-21 — the eight new glossary entries

Skipped 48 auto-drafted rows and hand-wrote a replacement entry in
`release-notes.json` covering the eight glossary additions only.

One of the 48 was the reason: *"Metadata updated (68 chapters)"*. That is the
footnote-format normalization, which re-serialized 68 files without changing a
rendered character. The drafter handled it correctly — it compared rendered text,
found nothing, and collapsed 68 rows into one — but the row still announces a
change no reader can see, and the skip marker suppresses a whole range rather
than a single row, so there is no way to drop just that one automatically.

The other 47 were the eight glossary additions plus 39 wording rows, and every
one of the 39 is a verse-by-verse application of a renaming one of those eight
entries exists to explain: 32 rows carry ekklesia to "Called Community /
community", 6 carry ethnos to "people groups", and 4 carry hupokrites to
"pretender / pretense". (The counts sum past 39 because three rows carry two of
them at once — Romans 16:4 reads "communities of the other people groups".)
Nothing in the 39 falls outside those three.

Owner decision: the eight entries ARE that story, and each explains its renaming
better than 39 rows of `"assembly" -> "community"` can. The verse-level detail
stays in git and on the pages themselves.

**To surface the wording rows later,** `npm run draft:release-notes -- --since
4119e17` reproduces all 48 exactly; drop the metadata row and merge the rest
into the 2026-08-21 entry.

## 2026-08-20 — reconciliation round: footnote punctuation and quotation repair

Skipped 56 auto-drafted rows (41 footnote updates, 15 text updates) covering the
shared-note normalization, the unbalanced-quotation repairs, the two Romans
quotations, and the corpus-wide en-dash conversion.

Owner decision: the per-verse detail is too convoluted to help a reader. The
substance is recorded in `FOLLOW-UP-RECONCILIATION.md` §23–§25 instead.

**Note for the record:** 15 of the 56 were genuine wording restores rather than
punctuation — Matthew 8:9, 1 Corinthians 3:5, 2 Peter 1:1 and 1:9, Luke 7:22,
Mark 6:50, Romans 3:13, Hebrews 10:5, Ephesians 1:1, James 2:1 and 2:13, John
8:39–40, Galatians 4:27, Matthew 17:25, and three "Triumphant Message"
decapitalizations. They were skipped along with the rest at the owner's
direction; if they should surface later, they can be hand-written into
`release-notes.json` as a single short entry.

## 2026-08-20 — the footnote-sequence audit

Skipped 2 auto-drafted rows. Both would have been actively misleading rather
than merely noisy:

- *"2 Corinthians 5 — footnotes relabeled / footnotes formerly f relabeled g"* —
  nothing was relabeled in any sense a reader would recognize. Two notes swapped
  places so their letters run in document order, and each note still explains the
  same word it always did.
- *"Matthew 12:3–8 — text updated"*, with no detail — reads as though six verses
  of the translation changed. Two spaces were restored.

Neither changes a word of the translation.

## 2026-08-21 — the TDNT title italics

Skipped 1 auto-drafted row: *"Metadata updated (3 chapters)"*, for Philippians
3, 1 John 4, and Ephesians 4. Nothing about those chapters' metadata changed —
the drafter reports it that way because it strips markup before comparing, and
markup is all that moved. Three footnotes printed *Theological Dictionary of
the New Testament* as plain text while the other nine citing it already set the
title in italics. No wording changed in any of them.

## 2026-09-05 — the disputed-passage bracket notation

Skipped 6 auto-drafted rows, one per bracketed passage (Mark 16:9, Mark 16:20,
John 7:53, John 8:11, John 9:38, John 9:39, John 11:28, John 11:32, Romans
16:24, Romans 16:25–27). Each would have read *"… — text updated"* with no
detail at all, because there is no wording to show: the markers that wrap a
contested passage changed from the two-character `[|` / `|]` to the real
double brackets `⟦` / `⟧` (U+27E6/U+27E7), the notation critical editions use
for text of doubtful authenticity.

The drafter produces those rows deliberately — its paragraph-level fallback
comparison does NOT strip bracket markers, precisely so a bracket-only edit
still surfaces rather than vanishing. That is the right default; here it is
noise. A bare "text updated" on Mark 16:9 and John 7:53 tells a reader that
two of the most contested passages in the New Testament changed, when what
changed is the shape of the punctuation around them.

Not a word of the translation moved: the six passages are byte-identical apart
from those twelve characters.

## 2026-09-06 — trailing punctuation lifted out of styled runs

Skipped 2 auto-drafted rows for 19 punctuation moves across 16 chapters
(13 commas, 6 periods), each shifting a mark from inside a closing `</em>` to
outside it. The plain text of all 260 chapters is byte-identical before and
after, so there is nothing a reader could be shown.

One of the two would have been actively **wrong**, and it is the same artifact
the 2026-08-20 footnote-sequence audit above ran into:

- *"Luke 2 — footnotes relabeled / footnotes formerly ff relabeled q"* — no
  footnote was relabeled. The drafter matches notes by content, so a note whose
  bytes shift can look like a different letter's note.
- *"Metadata updated (15 chapters)"* — the usual markup-only row.

The substance is the retroactive half of the importer change in #171, which now
performs this normalization on its own so imported chapters arrive with the mark
already outside the tag.

**Deliberately not lifted, and worth knowing before anyone "finishes" this pass:**
`i.e.` ×8, where the period belongs to the abbreviation and lifting it would
produce a broken `<em>i.e</em>.`; and `Marana tha!`, `Hoshea na!` ×2, `Shabbat?`,
where the italicized expression owns its own mark.

## 2026-09-06 — Romans 3 and Romans 9 OT quotations set as hbq poetry blocks

Markup only. The Romans 3:10–18 catena and the Romans 9:25–26 Hosea quotations
moved from `<p>` + `<br>` into `hbq` blockquotes, and Romans 3's p7/p8 were
merged so each block holds exactly one quotation. **No word of the translation
changed.** `scripts/lib/verse-text.mjs` extracts byte-identical verse text
before and after, and `npm run audit:alignment` reports 0 stale / 0 drift.

Both rows the drafter proposed were wrong, and for the same reason:

- *"Romans 3:11–31 — text updated"* — nothing in those verses changed.
- *"Romans 9:25–26 — text updated"*, detailed as `"people and"` → `"peopleand"`
  — two words welded together, which is not what the page renders.

The cause is a **live defect in the drafter, not in this change**:
`stripHtml` in `scripts/lib/release-notes-core.mjs` removes tags with
`.replace(/<[^>]+>/g, "")`, substituting nothing, so text welds across every
block boundary. `verse-text.mjs` maps `p|blockquote|br` to a space and does not.
The two extractors are separate on purpose (see that function's header) and have
silently disagreed on this point for as long as `hbq` has existed: 1 Peter 2:6,
untouched on `main`, already extracts as `ZionA valuable, choice`. Logged in
FIXLIST, and fixed the same day.

**Both halves are fixed now, and this entry is kept as the belt to that
braces.** The extractor fix removed the garbled `detail`; a second change made
the paragraph-level fallback compare *extracted text* instead of markup, so a
formatting-only edit emits nothing at all — this publish included. The skip
still matters for one reason: it protects the window in which the content
change merges **before** the drafter fix does, when the old behaviour would
still write the two wrong rows.

## 2026-09-17 — bracketed passages move to one note per reading surface

Every bracketed passage used to print its explanatory footnote at **both**
ends. That rule came from John 7:53–8:11, which spans two chapter pages and
genuinely needs a note on each; it was then applied to the four spans that open
and close inside one chapter, where the second copy explains nothing the reader
cannot already see and has to be kept byte-identical forever.

This publish removes the opening note from those four spans — `mark-16` fn-e,
`john-9` fn-q, `john-11` fn-w, and `romans-16` fn-m and fn-o — and leaves the
note at each span's close. John 7/8 keeps both copies, as the one span that
occupies two surfaces.

**Skipped because the changelog would report the label cascade, not the
change.** Removing a footnote mid-chapter renumbers every note after it, so the
drafter sees 31 relabelled footnotes across four chapters and reports them as
footnote add/remove rows at each cascade start. None of that is a wording
change and none of it is what a reader would want told. The substance — that a
contested passage is now explained once, at its end — is worth a hand-written
note if it is worth one at all, and is not per-verse detail.

No scripture text changed in this publish. The notes themselves are untouched;
only which end of a span carries one.

**What the drafter actually produced, checked before skipping** — four rows,
every one of them naming the wrong end:

- *"John 11:32 — footnote z removed"* — 11:32 still has its note. The one
  removed was fn-w, at 11:28.
- *"John 9:39 — footnote r removed"*, *"Mark 16:20 — footnote m removed"*,
  *"Romans 16:24, 27 — footnotes n, r removed"* — same inversion.

The cause is inherent rather than a defect: the two copies were byte-identical,
so when one of a pair disappears there is nothing in the text to say which. The
drafter reports the later label and anchors `location` to its verse, which is
precisely the verse that kept its note. Worth knowing that this failure mode is
now close to extinct by construction — after this change the corpus holds one
byte-identical pair in total (john-7 fn-ff / john-8 fn-k), so it can only arise
again if that span is edited.

## 2026-10-04 — doubled “in” removed from the *hamartia* note (removed after the fact)

Eleven copies of the shared *hamartia* note read “ending up in at an
unintended location”; all now read “ending up at” (Luke 1, 5, 6, 7, 11;
Matthew 3, 9; 1 Corinthians 8, 15; 2 Corinthians 5, 11). The owner ruled it
an obvious typo, not news for readers. The drafter had already written eleven
`removed "in"` rows into the 2026-10-04 entry when PR #257 merged, so they
were deleted from `release-notes.json` by hand rather than kept out with this
file in the same commit. The entry's other rows (the eight *epistrepho* notes
and Luke 24) stand.

## 2026-11-11 — Luke 20's “Scripture scholars” topic lowercased

One `topics` label, no scripture text: `Scripture scholars` → `scripture
scholars` on Luke 20, matching its own verses and the corpus's other people-group
topics (“lead priests,” “tax collectors,” “elders”). It is the last piece of an
unmerged 2026-09-10 branch (`claude/lowercase-scripture-scholars`) whose verse
changes reached `main` through PR #261, when Luke was brought into line with the
revised Word master. A casing fix to a tag is not news for readers.

## 2026-11-16 — Toolbar pill height matched to the passage picker

The Read View and Study Desk pills in Chapter View's toolbar stood about 2px
shorter than the passage picker beside them (`line-height: 1` against the
button's `normal`). A 2px alignment fix is not news for readers.

## 2026-11-17 — Long web addresses in footnotes wrap on a phone

A layout fix, with no wording change. A footnote that holds a raw web address
(Matthew 5, 1 Corinthians 14, John 11, Romans 1, and others) scrolled the whole
chapter page sideways on a phone, and the footnote's popover sheet sideways
inside itself, because the address is one run of characters with no break
point. `.footnotes .fn-body` (`[slug].astro`) and `.lit-panel__body`
(`global.css`) now have `overflow-wrap: anywhere`, so such a run breaks only
when it cannot fit a line. No scripture, footnote, or introduction text
changed, so there is nothing for the changelog to say.

## 2026-12-03 — A stray comma, three trailing spaces, and the drafts' notice

No wording change in the translation. Matthew 12:21 had a comma between its two
footnote letters (“him.,”), Ephesians 1:1 and 1:2 had three paragraphs ending
in a space, and the placeholder notice in the 49 draft chapters and the three
draft introductions still said part of Luke wasn't available, and all of Acts.
None of it is news for readers.

## 2026-12-04 — a space between two footnote letters in John 18 and Matthew 9

No wording change. Two letters on one word are set apart by a space so they
read as two notes, not one label (BVJ, 2026-12-04, on PR #802). John 18:14
(`i` `j`) and Matthew 9:13 (`k` `l`) had
none, so each pair could read as “ij” or “kl.” The space is added; nothing
else moved, and the anchor text of both chapters is identical.

## 2026-12-18 — the X post in “Many and All” is a picture from the site

Skipped the article row for `many-and-all`. The content security policy is
enforced from this change (Study Desk step 4i), and it keeps X's widget script
off every page. BVJ chose to keep it blocked and show a picture of
Josiah Hawthorne's post instead (2026-12-18), so the article's embed (the
quotation and X's script line) is now a picture of the post as X drew it,
hosted on the site and linked to the post, with a caption giving Biblica's
notice for the NIV verses in it. The article's own words are unchanged, and
nothing in the translation moved; the drafter would have listed “Article
updated.” Skipping it was Claude's call, not an owner ruling: if the owner
wants a row, add it to `release-notes.json` by hand.
