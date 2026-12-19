// src/scripts/desk/print-fonts.js
//
// The faces a print from Study sets its words in, loaded for those words
// before the print dialog opens. The screen may not have drawn the italic,
// the bold, or Fraunces's heading yet, and a print started before they
// arrive comes out in a stand-in (src/scripts/CLAUDE.md, "Printing and
// handouts"). A sheet's copy (sheets/sheet-row.js) and a collection's
// (collections/collection-print.js) wait here; what their own layout asks
// for besides (a sheet's named fonts, Greek and Hebrew) is what
// `document.fonts.ready` waits for.

/** How long a print waits for its faces before printing in what it has. */
const PATIENCE_MS = 2500;

/**
 * Load the paper's faces for `text`, waiting at most PATIENCE_MS, so a slow
 * network never holds the print dialog back for long.
 *
 * @param {string} text the words the paper holds (the first 30,000 are sampled)
 */
export async function paperFonts(text) {
  if (!document.fonts?.load) return;
  const sample = String(text ?? "").slice(0, 30000);
  const loads = [
    '12pt "Source Sans 3 Variable"',
    'italic 12pt "Source Sans 3 Variable"',
    'bold 12pt "Source Sans 3 Variable"',
    'bold 12pt "Fraunces Variable"',
  ].map((font) => document.fonts.load(font, sample).catch(() => []));
  const patience = new Promise((resolve) => setTimeout(resolve, PATIENCE_MS));
  await Promise.race([Promise.all(loads).then(() => document.fonts.ready), patience]);
}
