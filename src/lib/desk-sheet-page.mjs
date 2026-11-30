// src/lib/desk-sheet-page.mjs
//
// How big a sheet's page is drawn in Study and on /sheets (Featherboa's
// Phase 11; SITE-FEATHERBOA.md, "A sheet's page"). Pure, so the rule is
// tested without a layout engine; sheet-page-layout.js measures the desk and
// applies it.
//
// - **Alone, the page shows at true size** wherever the desk holds the
//   paper and a margin at each side (a Letter page needs about 880px).
// - **With a pane beside it, the page scales down to 80% at most**, then
// - **reflows**: as wide as the desk, its words at their true size, with no
//   page breaks drawn. Alone, a desk too narrow for true size reflows too.
//
// At true size and scaled, the page is drawn as pages, broken where print
// breaks it (sheet-pages.js).

/** The desk shown at each side of the page, in CSS pixels. */
export const PAGE_SIDE = 32;

/** Beside a pane, the smallest the page is drawn before it reflows. */
export const LEAST_SCALE = 0.8;

/**
 * How a sheet's page fits `room` pixels of desk.
 *
 * @param {number} room the desk's width, in CSS pixels
 * @param {number} paperWidth the paper's width, in CSS pixels
 * @param {{ beside?: boolean }} [options] whether a pane is beside the sheet
 * @returns {{ mode: "true" | "scaled" | "reflow", scale: number }} `scale` is
 *   1 but when scaled, and then never below LEAST_SCALE
 */
export function pageFit(room, paperWidth, { beside = false } = {}) {
  if (!(room > 0) || !(paperWidth > 0)) return { mode: "reflow", scale: 1 };
  const fits = room / (paperWidth + 2 * PAGE_SIDE);
  if (fits >= 1) return { mode: "true", scale: 1 };
  // Floored to a thousandth, so a page drawn at the scale never outgrows the room.
  const scale = Math.floor(fits * 1000) / 1000;
  if (beside && scale >= LEAST_SCALE) return { mode: "scaled", scale };
  return { mode: "reflow", scale: 1 };
}

/**
 * The narrowest desk that holds the paper at `scale` (1 for true size): the
 * window a sheet needs is this plus the sidebar and what is beside it.
 */
export function roomFor(paperWidth, scale = 1) {
  return Math.ceil((paperWidth + 2 * PAGE_SIDE) * scale);
}
