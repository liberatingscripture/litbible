// src/scripts/desk/sheets/sheet-link.js
//
// A sheet's address and the undo bar's "Open sheet" (Featherboa's Phase 11d).
// A sheet is a place of Study, `/study/?sheet=<id>` (desk-study.mjs's
// `placeAddress`), which /sheets/?id= forwards to, so every link to one is
// that address. On /study the page sets an opener (desk-page.js), and a plain
// click opens the sheet's place in this tab; anywhere else (a chapter's verse
// menu, /search) the bar's link opens Study at the sheet in a new tab, as the
// undo bar's links do (undo-bar.js, `linkEl`). Add to sheet… (sheet-add.js),
// a collection's Add to sheet… (../collections/collection-sheet.js), and
// /search's Select (search-sheet.js) all say it from here, so they say the
// same words. A collection's "Open the collection" is its twin
// (../collections/add-passage.js).

const BASE = String(import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");

/** A sheet's place in Study. */
export const sheetHref = (id) => `${BASE}study/?sheet=${encodeURIComponent(id)}`;

let opener = null;

/** Make the bar's "Open sheet" act here, or (null) go back to the link. */
export function setSheetOpener(fn) {
  opener = typeof fn === "function" ? fn : null;
}

/**
 * The undo bar's "Open sheet" for sheet `id`: the link to its place, and
 * with an opener set, what a plain click does here instead.
 *
 * @param {string} id
 * @returns {{ label: string, href: string, open?: () => void }}
 */
export function sheetLink(id) {
  const link = { label: "Open sheet", href: sheetHref(id) };
  if (opener) {
    const open = opener;
    link.open = () => open(id);
  }
  return link;
}
