// src/scripts/desk/collections/add-passage.js
//
// Where a collection is, for every place that links one (D13): the list's and
// a collection's places in Study, and the undo bar's "Open collection"
// (decision 12, as Add to sheet's "Open sheet"; CT-05), which on /study opens
// the place here and elsewhere is the link. A passage goes into a collection
// through Save since E324 (BVJ, 2026-12-12: saved to the Notebook too), so
// what was this file's add, the verse menu's and This verse's, is the Save
// window's (saved-passage-form.js, save-collections.js).

const BASE = String(import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");

/** The list of collections, a place of Study (Phase 11d; /collections/ forwards there). */
export const collectionsHref = `${BASE}study/?collections`;

/** A collection's place in Study (/collections/?id= forwards there). */
export const collectionHref = (id) => `${BASE}study/?collection=${encodeURIComponent(id)}`;

// What "Open collection" does on a plain click where the page has said
// (D13, decision 27): on /study it opens the collection's place
// (desk-page.js sets it); everywhere else it is the link to that place, in
// a new tab.
let opener = null;

/** Make the bar's "Open collection" act here, or (null) go back to the link. */
export function setCollectionOpener(fn) {
  opener = typeof fn === "function" ? fn : null;
}

/**
 * The undo bar's "Open collection" for collection `id`, every place that
 * says it, or null where that collection's view is on screen already (the
 * view carries `data-collection-shown`): then the notice has no link.
 */
export function collectionLink(id) {
  if (document.querySelector(`[data-collection-shown="${CSS.escape(id)}"]`)) return null;
  const link = { label: "Open collection", href: collectionHref(id) };
  if (opener) {
    const open = opener;
    link.open = () => open(id);
  }
  return link;
}

/**
 * A plain click on a link to collection `id`, on /study: its place opens
 * here, as "Open collection" does, and true says so; elsewhere false,
 * and the link goes on.
 */
export function openCollectionHere(id) {
  if (!opener) return false;
  opener(id);
  return true;
}
