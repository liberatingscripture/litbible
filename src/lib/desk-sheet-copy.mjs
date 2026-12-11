// src/lib/desk-sheet-copy.mjs
//
// A sheet on paper (STUDY-DESK.md, "Order of work", 3i): what the leader's and
// the participant's copies hold (S4), the code printed for each chapter (S5),
// how the key terms box reads where its words are blanked, the paper (Letter or
// A4, C27), and how a sheet's own words are shown. The rules only;
// src/scripts/desk/sheets/sheet-copy.js draws them. Pure, so the copies can be
// tested without a page.
//
// Nothing here is stored. A copy is worked out from the sheet record and
// today's text every time it is shown, printed or copied, as the format asks
// (STUDY-DESK-FORMAT.md, "Sheets (kind 9)", rule 1).

import { bookKeyToLabel } from "../data/books.js";
import { isChapterAddress } from "./desk-passage.mjs";
import { LIT_CREDIT_LINE, printableUrl } from "./lit-credit.mjs";
import { cssString } from "./print-head.mjs";
import { MODULE_TYPES, sanitizeSheetHtml } from "./desk-sheet-format.mjs";
import { blanksToldByRendering, hintIsAnswer, htmlToText } from "./desk-sheet-lit.mjs";
import { linkScriptureRefs } from "./scripture-refs.mjs";
import { openExternalLinks } from "./external-links.mjs";
import { NOTE_LINKING } from "./desk-chains.mjs";

/** The two copies of a sheet (S4). */
export const COPIES = Object.freeze(["leader", "participant"]);

/**
 * What each copy is called on screen: the copy tabs, the page's title, Copy's
 * status, a saved file's properties, and the Share dialog's choice
 * (SITE-FEATHERBOA.md, "Sheets," "Names"; SH-21). Featherboa undid half of
 * E95, which called them "versions" on screen.
 */
export const COPY_NAMES = Object.freeze({ leader: "Leader’s copy", participant: "Participant’s copy" });

/**
 * What the paper itself calls each copy, in its subtitle (BVJ, 2026-11-11,
 * kept by SH-22): the leader's names itself, and the participant's is the
 * default, so it carries no label. Copy and the saved files read the subtitle
 * off the copy on screen, so they say what the paper says.
 */
export const PAPER_NAMES = Object.freeze({ leader: "Leader’s copy", participant: "" });

/** The site's address for codes and the foot of a copy: the apex host (STUDY-DESK-FORMAT.md, "Addresses"). */
export const SITE = "https://litbible.net";

/**
 * The modules a copy prints, in order. The participant's copy leaves out every
 * module marked Leader only; the leader's has them all. A module of a type
 * this version doesn't know prints on neither, since nothing here knows how
 * to draw it (the editor keeps it and says so).
 *
 * @param {{ modules?: object[] }} sheet
 * @param {"leader" | "participant"} copy
 */
export function modulesForCopy(sheet, copy) {
  return (sheet?.modules ?? []).filter(
    (m) => m && MODULE_TYPES.includes(m.type) && (copy === "leader" || m.leaderOnly !== true),
  );
}

/**
 * Whether a module has anything to put on paper (Audit 6, SH6-3; BVJ,
 * 2026-11-08). A text part with no words and no rule prints nothing, so a
 * Leader only tag never prints alone; a question with no words prints neither
 * its tag nor its lines (Space is the part for lines), unless the leader's
 * version has an answer to show under it. A part holding only a heading still
 * prints, a template's untouched heading included (BVJ chose headings as cues).
 * Present drops the same parts (`presentScreens`). An empty key terms box is
 * the copy's to judge, since it depends on the passages (`keyTermsSection`).
 *
 * @param {object} m a module from modulesForCopy
 * @param {"leader" | "participant"} copy
 */
export function printsOnPaper(m, copy) {
  if (m?.type !== "text" && m?.type !== "question") return true;
  if (hasWords(m.html)) return true;
  return m.type === "question" && copy === "leader" && hasWords(m.answer);
}

function hasWords(html) {
  const s = typeof html === "string" ? html : "";
  // A zero-width space or joiner pasted in from a web page or Word is not a word (GF8b-11).
  return htmlToText(s).replace(/[\u200B-\u200D\u2060\uFEFF]/g, "").trim() !== "" || /<hr/i.test(s);
}

/** A chapter's address with a verse or range: "https://litbible.net/romans-8/#v1-4". */
export function verseUrl(bookKey, chapter, verse, endVerse = verse) {
  const end = endVerse ?? verse;
  const frag = verse ? `#v${verse}${end > verse ? `-${end}` : ""}` : "";
  return `${SITE}/${bookKey}-${chapter}/${frag}`;
}

/**
 * One code per chapter the copy quotes (S5), in the order the copy first
 * quotes each: { key, bookKey, chapter, label, url, printable, moduleId }.
 * The code opens the chapter at the first passage the copy takes from it
 * ("https://litbible.net/romans-8/#v1-4"); `printable` is the chapter's
 * address as the foot of the page prints it ("litbible.net/romans-8"), and
 * `moduleId` the passage the code is printed beside. Both apps claim these
 * addresses, so a phone opens the app where it is installed.
 *
 * @param {object[]} modules the copy's modules (modulesForCopy)
 */
export function chapterCodes(modules) {
  const out = [];
  const seen = new Set();
  for (const m of modules ?? []) {
    // A printed code opens a chapter, so a passage naming none gets no code
    // (a stored book key isn't always checked: isChapterAddress).
    if (m?.type !== "passage" || !isChapterAddress(m.bookKey, m.chapter)) continue;
    const key = `${m.bookKey}-${m.chapter}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      key,
      bookKey: m.bookKey,
      chapter: m.chapter,
      label: `${bookKeyToLabel(m.bookKey)} ${m.chapter}`,
      url: verseUrl(m.bookKey, m.chapter, m.verse, m.endVerse ?? m.verse),
      printable: printableUrl(`${SITE}/${key}/`),
      moduleId: m.id,
    });
  }
  return out;
}

/**
 * The key terms box as a copy prints it. On the participant's copy a rendering
 * that would give a blank away prints as a blank too, by the rule the footnote
 * picker uses (a shared word stem, desk-sheet-lit's blanksGivenAway) and one
 * more for the renderings that rule can't see, the ones made of common words
 * ("just," "very being"; blanksToldByRendering), and the box says how many
 * terms are left blank. A traditional word that is itself
 * one of the renderings left blank goes with it (the LIT keeps "faithful" and
 * "demon", and "traditionally ‘faithful’" beside the blank would print its
 * answer; E85, desk-sheet-lit's hintIsAnswer): only the word itself, since
 * any other traditional word is the clue the box is for. The leader's copy
 * prints every rendering and word. Omitted terms are left out of both.
 *
 * @param {{ id: string, renderings: string[], traditional: string, greek: string, omitted?: boolean }[]} terms
 *   collectKeyTerms': `traditional` is the term's words, " / " between
 * @param {{ exact: string }[]} blanks the blanks that print on this copy
 * @param {"leader" | "participant"} copy
 * @returns {{ terms: { id: string, renderings: { text: string, blank: boolean }[], traditional: string, greek: string }[], blanked: number }}
 */
export function keyTermsForCopy(terms, blanks, copy) {
  let blanked = 0;
  const out = [];
  for (const t of terms ?? []) {
    if (t.omitted) continue;
    const renderings = t.renderings.map((text) => ({
      text,
      blank: copy === "participant" && blanksToldByRendering(text, blanks ?? []).length > 0,
    }));
    const hidden = renderings.filter((r) => r.blank);
    if (hidden.length) blanked += 1;
    const traditional = hidden.length
      ? String(t.traditional ?? "")
          .split(" / ")
          .filter((word) => !hidden.some((r) => hintIsAnswer(word, r.text)))
          .join(" / ")
      : t.traditional;
    out.push({ id: t.id, renderings, traditional, greek: t.greek });
  }
  return { terms: out, blanked };
}

/** The line under the participant's key terms box when some are blank. */
export function blankedTermsNote(n) {
  if (!n) return "";
  return n === 1
    ? "One term is left blank here. Its answer is on the leader’s copy."
    : `${n} terms are left blank here. Their answers are on the leader’s copy.`;
}

/**
 * A sheet's own formatted words as they are shown and printed: sanitized again
 * (the format sanitizes on the way out as well as in), with scripture
 * references linked and links leaving the site opening in a new tab, as a
 * note's are (noteBodyHtml). Neither of the last two is ever stored. The
 * references are read in the linker's note mode, as a note's are (BVJ,
 * 2026-10-29), so a note copied onto a sheet links there as it did in the note.
 */
export function sheetHtmlForShow(html) {
  return openExternalLinks(linkScriptureRefs(sanitizeSheetHtml(html ?? ""), NOTE_LINKING));
}

/* ── Paper ──────────────────────────────────────────────────────────── */

/** The key the reader's paper is kept under, once chosen; named in /privacy. */
export const PAPER_KEY = "lit-sheet-paper";

/** The two papers a sheet prints on (C27), with their margins; `height` lays out the screen's pages. */
export const PAPERS = Object.freeze({
  letter: Object.freeze({ name: "US Letter", size: "letter", margin: "0.75in", width: "8.5in", height: "11in" }),
  a4: Object.freeze({ name: "A4", size: "A4", margin: "18mm", width: "210mm", height: "297mm" }),
});

// Where Letter is the usual paper: the United States and Canada, and the parts
// of Latin America and Asia that follow them. Everywhere else uses A4.
const LETTER_REGIONS = new Set(["US", "CA", "MX", "PH", "CL", "CO", "VE", "CR", "GT", "PA", "DO", "PR", "SV", "NI"]);

/**
 * The paper a reader most likely has, from their languages: the first that
 * names (or implies) a region decides. "en" alone is taken as the United
 * States, the way the browser's own region guess would.
 *
 * @param {readonly string[]} locales e.g. navigator.languages
 * @returns {"letter" | "a4"}
 */
export function defaultPaper(locales) {
  for (const tag of locales ?? []) {
    let region = null;
    try {
      region = new Intl.Locale(tag).maximize().region ?? null;
    } catch (_) {
      continue;
    }
    if (region) return LETTER_REGIONS.has(region) ? "letter" : "a4";
  }
  return "letter";
}

/** A remembered paper name, or null when it isn't one. */
export const paperName = (value) => (Object.hasOwn(PAPERS, value) ? value : null);

/**
 * The @page rules for a paper: its size and margins, and its page numbers
 * (BVJ, 2026-11-10): page 1's centered in the bottom margin, every later
 * page's at the top right, as the screen's pages show them (sheet-pages.js).
 * Given a sheet's `head` (paperHead), a chapter's running head and footer
 * too (OS-21; print-head.mjs): the head at the top left of every page, and
 * the license's credit line across the foot, under page 1's number, both in
 * the look print.css gives a chapter's. A browser without page-margin boxes
 * prints none of them; the sheet's own foot still carries the credit once,
 * at its end.
 *
 * @param {string} paper
 * @param {{ head?: string | null }} [options]
 */
export function pageRule(paper, { head = null } = {}) {
  const p = PAPERS[paperName(paper) ?? "letter"];
  const size = `size: ${p.size}; margin: ${p.margin};`;
  if (head == null) {
    return `@page { ${size} @top-right { ${PAGE_NUMBER} } } ` +
      `@page :first { @top-right { content: none; } @bottom-center { ${PAGE_NUMBER} } }`;
  }
  const foot = cssString(PAPER_FOOT);
  return `@page { ${size} @top-left { content: ${cssString(head)}; } @top-right { ${PAGE_NUMBER} } @bottom-center { content: ${foot}; } } ` +
    `@page :first { @top-right { content: none; } @bottom-center { content: counter(page) "\\A " ${foot}; } }`;
}

// In the paper's text face, as print.css's own margin boxes are.
const PAGE_NUMBER = "content: counter(page); font-family: var(--font-text); font-size: 9pt; color: #595e57;";

/** The most of a sheet's name its running head carries (a name may run to 200 characters). */
export const HEAD_MAX = 72;

/**
 * A sheet's running head (OS-21): its name as its paper prints it
 * (sheetName), alone, as an article's title is (Q160), cut at a word's end
 * to HEAD_MAX characters with "…", so the page's number keeps its corner.
 *
 * @param {string} name
 */
export function paperHead(name) {
  const text = String(name ?? "").replace(/\s+/g, " ").trim();
  const chars = [...text];
  if (chars.length <= HEAD_MAX) return text;
  const cut = chars.slice(0, HEAD_MAX - 1).join("");
  const space = cut.lastIndexOf(" ");
  return `${(space >= HEAD_MAX / 2 ? cut.slice(0, space) : cut).replace(/[\s,.;:–-]+$/u, "")}…`;
}

/** A sheet's running foot (OS-21): the license's credit line, which a chapter's foot carries. */
export const PAPER_FOOT = LIT_CREDIT_LINE;

/* ── Plain text (the Word copy's second flavor) ─────────────────────── */

/** A blank in plain text: a line, and its hint after it in brackets. */
export function plainBlank(hint) {
  return hint ? `________ (${hint})` : "________";
}
