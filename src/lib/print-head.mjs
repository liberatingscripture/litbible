// src/lib/print-head.mjs
//
// The printed page's running head and footer (Featherboa's Phase 8;
// SITE-FEATHERBOA.md, "Off the screen"), drawn with page-margin boxes: the
// passage ("John 1") and the translation's name across the head, the page's
// number at the top right from page 2 (page 1's is centered at the foot, the
// Sheets' rule, desk-sheet-copy.mjs), and the foot carrying the address and
// the license's credit line (LIT_CREDIT_LINE, lit-credit.mjs, unchanged).
//
// A margin box's words belong to the page, not to an element, so they are
// written as an @page rule per chapter: PrintCredit.astro emits the page's
// own, and read-on.js writes the chapter in view's at beforeprint
// (a page reads on, but a print is one chapter). A browser that can't draw
// page-margin boxes ignores the rule and prints the end notice alone. Pure
// and unit-tested (test/print-head.test.js); the layout of the boxes is
// print.css's.

import { bookKeyToLabel } from "../data/books.js";
import { LIT_CREDIT_LINE, printableUrl } from "./lit-credit.mjs";

/** The name the head carries beside the passage. */
export const PRINT_TRANSLATION_NAME = "Liberation and Inclusion Translation";

/**
 * The passage as the head reads it: "John 1" for a chapter, "John
 * Introduction" for a book's introduction.
 *
 * @param {string} bookKey
 * @param {number | "intro" | null | undefined} chapter
 */
export function printPassage(bookKey, chapter) {
  const name = bookKeyToLabel(bookKey);
  if (!chapter || chapter === "intro") return `${name} Introduction`;
  return `${name} ${chapter}`;
}

/** A CSS string literal: quoted, with its quotes and backslashes escaped. */
export function cssString(text) {
  return `"${String(text ?? "").replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\A ")}"`;
}

/**
 * The @page rules that put a passage's words in the margins.
 *
 * @param {{ passage: string, address: string, name?: string }} page
 *   the passage ("John 1") and the page's absolute URL, or its printed form
 *   ("litbible.net/john-1"), which the foot carries; `name`, the head's
 *   center, is the translation's unless a page gives "" for none
 */
export function printPageCss({ passage, address, name = PRINT_TRANSLATION_NAME }) {
  const where = printableUrl(address);
  const foot = [where, LIT_CREDIT_LINE].filter(Boolean).map(cssString);
  const footer = foot.join(' "\\A " ');
  const firstFooter = `counter(page) "\\A " ${footer}`;
  return (
    `@page { @top-left { content: ${cssString(passage)}; } ` +
    (name ? `@top-center { content: ${cssString(name)}; } ` : "") +
    `@top-right { content: counter(page); } ` +
    `@bottom-center { content: ${footer}; } } ` +
    `@page :first { @top-right { content: none; } @bottom-center { content: ${firstFooter}; } }`
  );
}

/**
 * A Learn page's head and foot (the glossary, an article), which have no
 * passage: the page's title alone across the head, which a long article
 * title needs the whole width for, and the same foot and page numbers as a
 * chapter. Layout.astro writes it from its `printHead`.
 *
 * @param {{ title: string, address: string }} page
 */
export function printLearnCss({ title, address }) {
  return printPageCss({ passage: title, address, name: "" });
}

/**
 * The same rules for another chapter of the book, from the page's own
 * (read-on.js writes it at `beforeprint`).
 *
 * @param {string} bookKey
 * @param {number} chapter
 */
export function printPageCssFor(bookKey, chapter) {
  return printPageCss({ passage: printPassage(bookKey, chapter), address: `litbible.net/${bookKey}-${chapter}` });
}
