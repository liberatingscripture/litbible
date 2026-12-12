// src/lib/line-search.mjs
//
// Where Search stands on the place line: over the text column's right edge
// (BVJ, 2026-11-29). src/scripts/place-line.js keeps it there, and a script
// in the page puts it there before the page is first drawn, so it doesn't
// start at the line's right and jump (BVJ, 2026-12-02; Q291). Both use
// `placeSearchAt`, whose source is written into the page, so it stands
// alone: it may use nothing but its arguments and the browser's own names.

/**
 * Puts Search's word over `end`, or leaves it with the line's commands where
 * it would meet the passage and ‹ › or those commands.
 * @param {HTMLElement} line the place line
 * @param {HTMLElement} search its Search
 * @param {number} end the text's right edge, in px from the window's left
 * @param {Window} win
 */
export function placeSearchAt(line, search, end, win) {
  const px = (value) => parseFloat(value) || 0;
  const gap = 12;
  line.setAttribute("data-search-at", "");
  const box = line.getBoundingClientRect();
  const own = win.getComputedStyle(search);
  const width = search.offsetWidth;
  const left = Math.round(end - box.left + px(own.paddingRight) + px(own.borderRightWidth) - width);
  line.style.setProperty("--line-search-x", `${left}px`);
  const lead = line.querySelector(".place-line__lead");
  const after = lead ? lead.getBoundingClientRect().right - box.left + gap : 0;
  const rest = [...search.parentElement.children].filter((el) => el !== search && el.getClientRects().length > 0);
  const before = rest.length ? Math.min(...rest.map((el) => el.getBoundingClientRect().left)) - box.left - gap : box.width;
  if (!width || left < after || left + width > before) line.removeAttribute("data-search-at");
}

/**
 * The text's right edge in a column, in px from the window's left; null where
 * the column isn't drawn. Stands alone, as `placeSearchAt` does.
 * @param {HTMLElement} column
 * @param {Window} win
 */
export function columnEnd(column, win) {
  const px = (value) => parseFloat(value) || 0;
  const box = column.getBoundingClientRect();
  const style = win.getComputedStyle(column);
  return box.width ? box.right - px(style.paddingRight) - px(style.borderRightWidth) : null;
}

/**
 * The first placing, as the page runs it; widths the reader dragged wait for
 * Study's rules (place-line.js). Stands alone too, with no comment inside,
 * since the function is written into the page as it is.
 */
export function placeFirst(doc, win, column, place, end) {
  const line = doc.querySelector("[data-place-line]");
  const search = line?.querySelector("[data-line-search]");
  const col = doc.querySelector(column);
  if (!search || !col || doc.documentElement.hasAttribute("data-desk-widths")) return;
  const at = end(col, win);
  if (at != null) place(line, search, at, win);
}

/**
 * The script that places Search as the page is read, to be written into the
 * page after the line and the column's opening tag.
 * @param {string} column the column's selector
 */
export function placeFirstScript(column) {
  return `try{(${placeFirst})(document,window,${JSON.stringify(column)},${placeSearchAt},${columnEnd})}catch(_){}`;
}
