// src/lib/desk-sheet-paper.mjs
//
// The paper a reader's sheets are laid out and printed on (C27): Letter or
// A4, the reader's own, kept in localStorage['lit-sheet-paper'] once chosen
// and guessed from their languages until then (sheets/CLAUDE.md, rule 19).
// It is its own module, importing nothing, so All settings can read and set
// the paper without loading a sheet's copies (desk-sheet-copy.mjs, which
// re-exports it for the sheet's code). Pure: storage is the caller's.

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
