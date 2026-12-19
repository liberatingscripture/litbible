// Keeping a collection's pane, not the page, the thing that scrolls (E314;
// BVJ, 2026-12-09: "when a heading or text member is added at the end, only
// the pane has to scroll to bring it into view, not the whole screen").
//
// A pane is the window's height less the title row, so until the page is
// scrolled the pane's foot lies under the window's by the header's height.
// The browser counts that hidden strip as part of the pane, so its reveals
// (`scrollIntoView`, the caret as the reader types, focus) stopped at the
// pane's hidden foot and then scrolled the page to show it, as they did to
// clear the undo bar ("Text added."), whose room the page keeps as its own
// scroll padding. The pane is told where the window's usable foot is, as its
// scroll padding (`keepToWindow`), so a reveal stops above it and scrolls
// the pane alone; the room under the last member (`desk.css`, "the room
// under the last member") lets it go that far.

/** Kept between what is revealed and the window's foot. */
const GAP = 16;

/** The box `el` scrolls in, short of the page; null where the page scrolls it. */
function paneScroller(el) {
  for (let n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    if (/^(?:auto|scroll)$/.test(getComputedStyle(n).overflowY)) return n;
  }
  return null;
}

/**
 * Give the pane `el` is in a scroll padding at its foot that reaches up to
 * the window's foot, less what the page keeps clear there (the undo bar's
 * room while it is up, `desk.css`; else `GAP`), never less than its own
 * stylesheet's: run before anything the browser reveals in it. Without it
 * the page's own padding had the browser scroll the page to clear the bar.
 *
 * @param {Element | null | undefined} el
 */
export function keepToWindow(el) {
  const pane = el ? paneScroller(el) : null;
  if (!pane) return;
  pane.style.removeProperty("scroll-padding-bottom");
  const clear = Math.max(GAP, parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0);
  const need = pane.getBoundingClientRect().bottom - (window.innerHeight - clear);
  const own = parseFloat(getComputedStyle(pane).scrollPaddingBottom) || 0;
  if (need > own) pane.style.scrollPaddingBottom = `${need}px`;
}

/**
 * Bring `el` (a row, or a field in one) into view, scrolling its pane and
 * not the page.
 *
 * @param {Element | null | undefined} el
 */
export function revealRow(el) {
  if (!el) return;
  keepToWindow(el);
  el.scrollIntoView?.({ block: "nearest" });
}
