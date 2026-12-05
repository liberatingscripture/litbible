// src/lib/header-return.mjs
//
// The header that comes back (BVJ, Featherboa's Checkpoint A: "There should
// be a way to have the header show quickly, whether it opens down like a
// tray when the scrolling up, or there's a 'back to top' button like in the
// glossary, or something else."). On every page but Study's own, the header
// stays at the window's top, leaves on a scroll down past its own place in
// the page, and comes back on any scroll up: the phone's two bars' rule
// (src/lib/phone-bars.mjs), which a phone's reading page keeps for its own
// bars, with two moves told apart from the reader's own scrolling
// (`stepped`). Pure: src/scripts/header-return.js reads the page and writes
// the state on <html> as data-top, which header.css turns into the header's
// movement and the place of a line that stays at the window's top (the
// Read page's place line, the glossary's, About's); test/header-return.test.js
// holds the rule.

import { NUDGE, PHONE_QUERY, scrolled } from "./phone-bars.mjs";

export { NUDGE, PHONE_QUERY, scrolled };

/**
 * Whether the header comes back on this page now. Study's own header never
 * moves, since its panes scroll and the page doesn't; a phone's reading page
 * has its two bars, which phone-bars.js moves together.
 *
 * @param {{ desk: boolean, reading: boolean, phone: boolean }} page
 */
export function returnsHere({ desk, reading, phone }) {
  if (desk) return false;
  return !(reading && phone);
}

/**
 * One frame's answer: the phone bars' rule (`scrolled`), but for two moves
 * that aren't the reader's own scrolling, after which the next scroll is
 * measured from where the page landed.
 *
 * - `hold`: a scroll the page made to keep the reader's line where it was
 *   (keepReadingPlace, as the Display tray changes the size; a chapter read
 *   on into above), or any scroll while something holds the header and the
 *   line as they are (header-return.js: a press in either, the line's list
 *   or search open, a dialog or a sheet open, a keyboard's focus in the
 *   line). It neither hides the header nor brings it back: the reader
 *   didn't move, or the line must not move from under the pointer that
 *   pressed it.
 * - A jump, more than a window's height between two frames (`last` to `y`;
 *   a chapter the place line's ‹ › land on, a link's scroll where the
 *   reader turned smooth scrolling off). Up, it brings the header back, as
 *   any scroll up does; down, it leaves the header as it was. Either way
 *   the link lands below where the header comes back to, since the scroll
 *   padding always counts it (header.css).
 *
 * `held` brings the header back and keeps it there: the time before the
 * reader first scrolls or presses, a menu or the Display tray open in it,
 * a keyboard's focus in it.
 *
 * @param {{ y: number, last: number, height: number, mark: number, home: number, away: boolean, held: boolean, hold?: boolean, nudge?: number }} s
 * @returns {{ afloat: boolean, away: boolean, mark: number }}
 */
export function stepped({ y, last, height, mark, home, away, held, hold = false, nudge = NUDGE }) {
  const afloat = y > home;
  const kept = afloat && !held && away;
  if (hold) return { afloat, away: kept, mark: y };
  if (Math.abs(y - last) > height) return { afloat, away: kept && y > last, mark: y };
  return scrolled({ y, mark, home, away, held, nudge });
}

/**
 * The attribute's value, its words in this order: "away" while the header is
 * hidden, "afloat" once the page has scrolled past the header's own place (so
 * it may leave), and "lifted" once the page has scrolled at all, while the
 * header lies over the page rather than at its top (it draws its hairline
 * then, where no line stays under it). "" at the page's top.
 *
 * @param {{ lifted: boolean, afloat: boolean, away: boolean }} s
 */
export function topValue({ lifted, afloat, away }) {
  return [away && afloat ? "away" : "", afloat ? "afloat" : "", lifted || afloat ? "lifted" : ""]
    .filter(Boolean)
    .join(" ");
}

/**
 * A measured height as the custom property's value: whole pixels, rounded
 * down, so a fraction of a pixel from a zoomed window tucks the line a hair
 * under the header rather than leaving a seam of the page between them, and
 * nothing for a box that isn't drawn.
 *
 * @param {number} height
 */
export function heightValue(height) {
  return Number.isFinite(height) && height > 0 ? `${Math.floor(height)}px` : "0px";
}
