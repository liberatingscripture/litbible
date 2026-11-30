// src/scripts/desk/sheets/sheet-offers.js
//
// Parts offered to a sheet by a drag from a tab beside it (Featherboa's
// Phase 11e; ST-46): a collection's rows (collections/collection-beside.js),
// dragged onto the sheet's page. A page can read a drag's data only at the
// drop, and the parts are made for the sheet as saved, in the write that
// adds them, so the drag carries a token alone (OFFER_TYPE) and the offer
// waits here under it until the drag ends. One drag at a time, so one offer.
//
// An offer is the tab's: `{ ready, parts(sheet, ready), said(result),
// none(result), done(result) }`, which the editor's `putParts` uses
// (sheet-editor.js). This module knows nothing of collections or sheets, so
// the editor imports it without loading either.

/** The drag's type: a token naming the offer held here, never the parts themselves. */
export const OFFER_TYPE = "application/x-lit-sheet-offer";

let held = null; // { token, offer }
let seq = 0;

/** Hold `offer` for a drag about to start; returns the token the drag carries. */
export function holdOffer(offer) {
  held = { token: `offer-${++seq}`, offer };
  return held.token;
}

/** Forget the offer `token` names, once its drag has ended. */
export function releaseOffer(token) {
  if (held?.token === token) held = null;
}

/**
 * Whether a drag over the page carries an offer held here. During a drag a
 * page reads only its types, so this is what dragover asks; a drag of the
 * same type from another window finds nothing held.
 */
export function offerHeld(dataTransfer) {
  if (!held) return false;
  return [...(dataTransfer?.types ?? [])].includes(OFFER_TYPE);
}

/** The offer a drop carries, read at the drop by its token, or null. */
export function takeOffer(dataTransfer) {
  if (!held || !offerHeld(dataTransfer)) return null;
  let token = "";
  try {
    token = dataTransfer.getData(OFFER_TYPE);
  } catch (_) {
    return null;
  }
  return token === held.token ? held.offer : null;
}
