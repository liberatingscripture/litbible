// Server-side (build-time) HTML transforms for scripture chapter paragraphs.
//
// The raw chapter JSON `paragraphs` are the mobile-app contract and are never
// modified; these transforms run only when rendering the website. Two views
// consume them with different needs:
//
// - Chapter View (/[slug].astro): one page per chapter. Keeps `#vN` verse ids,
//   adds OSIS ids and Pagefind indexing helpers.
// - Read View (/read/[book].astro): all chapters of a book on one page.
//   Strips footnote refs, namespaces verse ids to `<book>-<ch>-vN`, and moves
//   each verse id onto a standalone anchor span so highlighting/anchoring
//   works in the continuous layout.
//
// Use `prepareStudyParagraph` / `prepareReadParagraph`; the individual passes
// are private so the two views can't drift apart again.

import { OSIS_BOOKS } from "./osis.mjs";

/* ── Shared passes ───────────────────────────────────────────────────── */

/**
 * When a verse spans a paragraph break, the verse number is intentionally
 * repeated at the start of the continuation paragraph (e.g. Mark 14:62).
 * Keep the visible number but drop the duplicate id so HTML stays valid and
 * anchors target only the first occurrence. Both views run this on raw
 * `v<N>` ids (Read View dedupes BEFORE namespacing them).
 */
function dropDuplicateVerseIds(html: string, seen: Set<string>): string {
  return html.replace(
    /<sup\b([^>]*?)\s*id="(v\d+)"([^>]*)>/g,
    (match, before: string, vid: string, after: string) => {
      if (seen.has(vid)) return `<sup${before}${after}>`;
      seen.add(vid);
      return match;
    },
  );
}

/**
 * Re-glue Hebrew-poetry (`hbq-line`) verse openings: the verse number sticks
 * to only the FIRST word (wrapped in `.hbq-first`) so long poetry lines can
 * wrap, instead of gluing the number to the entire line.
 */
function normalizeHbqVerseGlue(html: string): string {
  const source = String(html ?? "");
  if (!source.includes("hbq-line") || !source.includes('class="vglue"')) {
    return source;
  }

  return source.replace(
    /<p\b[^>]*class=(['"])[^'"]*\bhbq-line\b[^'"]*\1[^>]*>[\s\S]*?<\/p>/gi,
    (lineHtml: string) => {
      if (lineHtml.includes("hbq-first") || lineHtml.includes("hbq-rest")) {
        return lineHtml;
      }

      return lineHtml.replace(
        /^(<p\b[^>]*class=(['"])[^'"]*\bhbq-line\b[^'"]*\2[^>]*>\s*(?:<span class="rm-verse-anchor"[^>]*>\s*<\/span>\s*)*)<span class="vglue">\s*(<sup\b[^>]*\bclass=(['"])[^'"]*\bvn\b[^'"]*\4[^>]*>[\s\S]*?<\/sup>)\s*(?:&nbsp;|\s)\s*([\s\S]*?)<\/span>([\s\S]*?)(<\/p>)$/i,
        (
          _match: string,
          lineOpen: string,
          _lineQuote: string,
          sup: string,
          _supQuote: string,
          firstChunk: string,
          tailChunk: string,
          lineClose: string,
        ) => {
          const combined = `${String(firstChunk ?? "")}${String(tailChunk ?? "")}`;
          const combinedTrimmed = combined.replace(/^\s+/, "");
          const firstMatch = combinedTrimmed.match(
            /^((?:<[^>]+>\s*)*)(\S+)([\s\S]*)$/,
          );

          if (!firstMatch) {
            return lineHtml;
          }

          const leadingTags = firstMatch[1] ?? "";
          const firstWord = `${leadingTags}${firstMatch[2] ?? ""}`;
          const rest = firstMatch[3] ?? "";
          const restHtml = rest ? `<span class="hbq-rest">${rest}</span>` : "";

          return `${lineOpen}<span class="vglue">${sup}&#8288;<span class="hbq-first">${firstWord}</span></span>${restHtml}${lineClose}`;
        },
      );
    },
  );
}

/* ── Chapter View passes ───────────────────────────────────────────────── */

/**
 * Normalize `.vglue` whitespace so the verse number stays glued to the verse's
 * first word.
 *
 * The separator between `</sup>` and the first word may be an `&nbsp;` entity
 * (the corpus convention — all vglue spans use it today) or any literal
 * whitespace; `\s` covers a real U+00A0 as well. Whatever it is, it is rewritten
 * to `&nbsp;`. Accepting a plain space matters because nothing validates the
 * `&nbsp;` convention: a hand-edited chapter using a plain space would otherwise
 * fail this pattern entirely and pass through unglued.
 */
function normalizeStudyVerseGlue(html: string): string {
  return String(html ?? "").replace(
    /<span class="vglue">\s*(<sup\b[^>]*\bclass=(['"])[^'"]*\bvn\b[^'"]*\2[^>]*>[\s\S]*?<\/sup>)\s*(?:&nbsp;|\s)\s*([\s\S]*?)<\/span>/gi,
    (_match, sup: string, _quote: string, text: string) => {
      const [glued, spill] = splitGlueAtFirstDash(text);
      return `<span class="vglue">${sup}&nbsp;${glued}</span>${spill}`;
    },
  );
}

/**
 * A verse's first word may be a run joined by dashes ("Then—unexpectedly—
 * there," Matthew 8:24). The whole run in one no-break line would run off a
 * narrow phone, so the number is glued only to the run's first piece, up to
 * and including its first dash; the rest follows outside the span and wraps
 * after any dash as the text always did. The letters drawn are unchanged.
 * Left whole when no letter comes before the dash, a tag straddles it (the split would unbalance the
 * markup) or when nothing follows the dash.
 */
function splitGlueAtFirstDash(text: string): [string, string] {
  const dash = text.search(/[—–]/);
  if (dash < 0) return [text, ""];
  const head = text.slice(0, dash + 1);
  const rest = text.slice(dash + 1);
  if (!rest.replace(/<[^>]*>/g, "").trim()) return [text, ""];
  const opens = (head.match(/<[a-z][^>]*>/gi) ?? []).length;
  const closes = (head.match(/<\/[a-z][^>]*>/gi) ?? []).length;
  if (opens !== closes) return [text, ""];
  // A dash leading the word (“—To) has no piece before it to glue to.
  if (!/\p{L}/u.test(head.replace(/<[^>]*>/g, ""))) return [text, ""];
  return [head, rest];
}

/**
 * Wrap the no-break space after each verse number in `<span class="vn-gap">`,
 * so that turning verse numbers off (Display tray, global.css) can hide the
 * space along with the number. Left in place, it doubles the gap before every
 * verse, which reads as a stray space mid-sentence ("and  he said"). Line
 * breaking is unchanged: the space is still a no-break space inside `.vglue`.
 * Runs after the poetry pass, whose lines join number and word with a
 * zero-width word joiner instead and so have no gap to hide.
 */
function markVerseGap(html: string): string {
  return String(html ?? "").replace(
    /(<sup\b[^>]*\bclass=(['"])[^'"]*\bvn\b[^'"]*\2[^>]*>[^<]*<\/sup>)&nbsp;/gi,
    '$1<span class="vn-gap">&nbsp;</span>',
  );
}

/**
 * Two footnote letters on one word are set apart by a space so they read as
 * two notes, not one label (Matthew 15:4's `’ᵇ ᶜ`; BVJ, 2026-12-04). A plain
 * space lets a line break fall between them, which would leave the second
 * letter opening the next line, reading as a note on what follows (in
 * Matthew 15 the next thing is verse 5's number). A no-break space keeps the
 * pair on one line. Chapter View only: Read View drops the letters.
 */
const FN_REF_SUP = `<sup\\b[^>]*class=(['"])[^'"]*\\bfn-ref\\b[^'"]*\\1[^>]*>[\\s\\S]*?<\\/sup>`;
const FN_REF_PAIR = new RegExp(
  `(${FN_REF_SUP})(?:\\s|&nbsp;|&#160;)+(?=<sup\\b[^>]*class=['"][^'"]*\\bfn-ref\\b)`,
  "gi",
);

function keepFootnotePairsTogether(html: string): string {
  return String(html ?? "").replace(FN_REF_PAIR, "$1&nbsp;");
}

/**
 * Wrap each verse's inline content in `<span data-verse="N">` so verse
 * boundaries are DOM containers (CSS-targetable highlighting, trivial text
 * extraction in chapter-tools.js) instead of runtime TreeWalker
 * reconstructions. A verse that spans block boundaries (paragraph breaks,
 * poetry lines) gets one span per block, all sharing the same data-verse.
 *
 * Splitting each `<p>`'s inner HTML at `<span class="vglue">` openings is
 * nesting-safe by corpus convention: every vglue sits at tag-depth 0 within
 * its block and every block is balanced, so each segment is complete markup.
 * (This is a convention the authored JSON follows, not something the chapter
 * validator currently enforces — it checks only `indexed` and verse-id
 * uniqueness.) Text before a chapter's first verse marker is left unwrapped.
 *
 * `state.currentVerse` threads the active verse across paragraphs — pass
 * one state object per chapter.
 *
 * Both views run it. In Read View a verse's empty `.rm-verse-anchor`
 * sits just before its vglue (normalizeReadVerseGlue), so a segment starts
 * at that anchor when there is one, keeping the anchor inside its own verse.
 */
export type StudyVerseState = { currentVerse: number | null };

function wrapVerseSegments(html: string, state: StudyVerseState): string {
  const wrapSeg = (seg: string, verse: number) =>
    `<span data-verse="${verse}">${seg}</span>`;

  return String(html ?? "").replace(
    /(<p\b[^>]*>)([\s\S]*?)(<\/p>)/gi,
    (_match, open: string, inner: string, close: string) => {
      const starts = [
        ...inner.matchAll(
          /(?:<span class="rm-verse-anchor"[^>]*><\/span>)?<span class="vglue">/g,
        ),
      ].map((m) => m.index as number);

      // No verse marker in this block: the whole line continues the
      // current verse (e.g. an unnumbered poetry line).
      if (!starts.length) {
        return state.currentVerse && inner.trim()
          ? open + wrapSeg(inner, state.currentVerse) + close
          : _match;
      }

      let out = open;

      const pre = inner.slice(0, starts[0]);
      out +=
        state.currentVerse && pre.trim()
          ? wrapSeg(pre, state.currentVerse)
          : pre;

      for (let i = 0; i < starts.length; i++) {
        const seg = inner.slice(starts[i], starts[i + 1] ?? inner.length);
        const vm = seg.match(
          /<sup\b[^>]*\bclass=(['"])[^'"]*\bvn\b[^'"]*\1[^>]*>(\d+)/i,
        );
        const verse = vm ? Number(vm[2]) : state.currentVerse;

        if (verse) {
          out += wrapSeg(seg, verse);
          state.currentVerse = verse;
        } else {
          out += seg;
        }
      }

      return out + close;
    },
  );
}

/**
 * Inject ARIA semantics onto Hebrew-poetry blockquote blocks.
 * Adds role="group" and aria-label="Poetry" so screen readers
 * identify these as grouped poetic content.
 */
function addHbqAria(html: string): string {
  // Attribute ORDER must not decide whether a poetry block is announced. The
  // predecessor matched /<blockquote\s+class="hbq"/, so it reached only the
  // blockquotes written class-first — 10 of the corpus's 54, leaving 98 of the
  // 108 rendered poetry blocks (Study + Read View) with no role and no
  // label, and the page's own #hbq-description referenced by a twelfth of them.
  // Both orders are authored and both are correct HTML, so match on the class
  // wherever it sits and insert ahead of the existing attributes. The negative
  // lookahead for an existing role= keeps it idempotent.
  return String(html ?? "").replace(
    /<blockquote(?![^>]*\brole=)((?=[^>]*\bclass="hbq")[^>]*)>/g,
    '<blockquote role="group" aria-label="Poetry" aria-describedby="hbq-description"$1>',
  );
}

/**
 * Inject data-osis="Book.Chapter.Verse" onto verse number <sup> elements.
 * Only targets <sup id="vN" class="vn"> — footnote refs use a different structure.
 */
function addOsisIds(html: string, osisBook: string, chapter: number): string {
  if (!osisBook || !chapter) return String(html ?? "");
  return String(html ?? "").replace(
    /<sup\b([^>]*)id="v(\d+)"([^>]*)>/g,
    (match, before, verse, after) => {
      if (match.includes("data-osis=")) return match;
      return `<sup${before}id="v${verse}"${after} data-osis="${osisBook}.${chapter}.${verse}">`;
    },
  );
}

/* ── Read View passes ─────────────────────────────────────────────── */

function removeFootnoteRefs(html: string): string {
  return String(html || "").replace(
    /<sup\b[^>]*class=(['"])[^'"]*\bfn-ref\b[^'"]*\1[^>]*>[\s\S]*?<\/sup>/gi,
    "",
  );
}

/** Namespace `#vN` ids/links to `<book>-<ch>-vN` so a whole book can share one page. */
function rewriteVerseIdsAndAnchors(
  html: string,
  bookKey: string,
  chapter: number,
): string {
  return String(html || "")
    .replace(
      /\bid=(['"])v(\d+)\1/gi,
      (_match, quote: string, verse: string) =>
        `id=${quote}${bookKey}-${chapter}-v${verse}${quote}`,
    )
    .replace(
      /\bhref=(['"])#v(\d+)\1/gi,
      (_match, quote: string, verse: string) =>
        `href=${quote}#${bookKey}-${chapter}-v${verse}${quote}`,
    );
}

/**
 * Read View's verse glue: like the Study version, but the verse id moves
 * off the <sup> onto an empty `.rm-verse-anchor` span placed before the
 * glued pair, so anchor targeting doesn't depend on the sup staying visible
 * (verse numbers can be toggled off in Read View).
 */
function normalizeReadVerseGlue(html: string): string {
  return String(html || "").replace(
    /<span class="vglue">\s*(<sup\b[^>]*\bclass=(['"])[^'"]*\bvn\b[^'"]*\2[^>]*>[\s\S]*?<\/sup>)\s*(?:&nbsp;|\s)\s*([\s\S]*?)<\/span>/gi,
    (_match, sup: string, _quote: string, text: string) => {
      const idMatch = sup.match(/\bid=(['"])([^'"]+)\1/i);
      const verseId = idMatch?.[2] ? String(idMatch[2]) : "";
      const safeVerseId = verseId.replace(/[^A-Za-z0-9:_-]/g, "");
      const supWithoutId = safeVerseId
        ? sup.replace(/\s*\bid=(['"])[^'"]*\1/i, "")
        : sup;
      const verseAnchor = safeVerseId
        ? `<span class="rm-verse-anchor" id="${safeVerseId}" aria-hidden="true"></span>`
        : "";

      return `${verseAnchor}<span class="vglue">${supWithoutId}&nbsp;</span>${text}`;
    },
  );
}

/* ── Entry points ────────────────────────────────────────────────────── */

/**
 * Full Chapter View pipeline for one paragraph. `seenVerseIds` and
 * `verseState` must be fresh per chapter (duplicate verse ids are only
 * dropped — and the current verse only carries — within a chapter).
 */
export function prepareStudyParagraph(
  html: string,
  bookKey: string,
  chapter: number,
  seenVerseIds: Set<string>,
  verseState: StudyVerseState,
): string {
  const osisBook = (OSIS_BOOKS as Record<string, string>)[bookKey] ?? "";
  return wrapVerseSegments(
    addOsisIds(
      addHbqAria(
        markVerseGap(
          normalizeHbqVerseGlue(
            normalizeStudyVerseGlue(
              keepFootnotePairsTogether(dropDuplicateVerseIds(html, seenVerseIds)),
            ),
          ),
        ),
      ),
      osisBook,
      chapter,
    ),
    verseState,
  );
}

/**
 * Full Read View pipeline for one paragraph. `seenVerseIds` and
 * `verseState` must be fresh per chapter, as in Chapter View.
 */
export function prepareReadParagraph(
  html: string,
  bookKey: string,
  chapter: number,
  seenVerseIds: Set<string>,
  verseState: StudyVerseState = { currentVerse: null },
): string {
  // Dedupe before namespacing: vN → <book>-<ch>-vN is one-to-one within a
  // chapter, so dropping duplicate vN ids first is equivalent and lets both
  // views share the same v\d+ matcher.
  const noFootnotes = removeFootnoteRefs(html);
  const deduped = dropDuplicateVerseIds(noFootnotes, seenVerseIds);
  // addHbqAria here too: Read View renders the same poetry blocks and had
  // never announced any of them. Its page carries the same #hbq-description
  // target, so the describedby reference resolves on both views.
  // The verse spans come last, as in Chapter View: the verse menu and the
  // selection bar (chapter-tools.js) read a verse's text from them.
  return wrapVerseSegments(
    addHbqAria(
      normalizeHbqVerseGlue(
        normalizeReadVerseGlue(
          rewriteVerseIdsAndAnchors(deduped, bookKey, chapter),
        ),
      ),
    ),
    verseState,
  );
}

/* ── Footnotes ───────────────────────────────────────────────────────── */

/**
 * Draw a `<wbr>` after each slash that stands between two letters in a
 * footnote's HTML ("affliction/oppression/suffering/distress," 1 Corinthians
 * 7). A browser takes no break at such a slash, so on a narrow sheet or
 * popover the rule kept for raw web addresses (`overflow-wrap: anywhere`)
 * broke the run inside a word. `<wbr>` adds no character, so copying and
 * `textContent` give the same text.
 *
 * Left alone: a web address (a word with "://", "www.", or a dotted domain
 * before a slash), anything inside an `<a>` (a link's text and its `href`),
 * and a slash with a digit, a colon, or another slash beside it. Footnotes
 * only: scripture's own text and the owner's prose elsewhere are not passed
 * through here.
 */
export function breakSlashRuns(html: string): string {
  const source = String(html ?? "");
  if (!source.includes("/")) return source;
  let inLink = 0;
  return source
    .split(/(<[^>]*>)/)
    .map((piece) => {
      if (piece.startsWith("<")) {
        if (/^<a[\s>]/i.test(piece)) inLink += 1;
        else if (/^<\/a\s*>/i.test(piece)) inLink = Math.max(0, inLink - 1);
        return piece;
      }
      if (inLink || !piece.includes("/")) return piece;
      return piece.replace(/\S+/g, (word) => {
        if (/:\/\/|www\.|\.[a-z]{2,}\//i.test(word)) return word;
        return word.replace(/(?<=\p{L})\/(?=\p{L})/gu, "/<wbr>");
      });
    })
    .join("");
}
