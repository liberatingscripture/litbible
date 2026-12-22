// src/scripts/desk/sheets/sheet-offers.js
//
// What a drag from a tab beside a place offers it (Featherboa's Phase 11e;
// ST-46; E302): a collection's or another sheet's rows dragged onto a
// sheet's page, and the Search tab's and the Notebook tab's rows dragged
// onto a sheet's page or into a collection's list. A page can read a drag's
// data only at the drop, and what goes on is made over the record as saved,
// in the write that adds it, so the drag carries a token alone (OFFER_TYPE)
// and the offer waits here under it until the drag ends. One drag at a time,
// so one offer.
//
// An offer is the tab's, and says what it can go into by what it holds:
//   for a sheet       `{ ready, parts(sheet, ready), said(result),
//                     none(result), done(result) }`, which the editor's
//                     `putParts` uses (sheet-editor.js);
//   for a collection  `members`, `{ recordIds, passages }` (records by id,
//                     whole verses), which a collection's list puts in
//                     where the drop lands and names on the undo bar
//                     itself (collections/collection-drop.js).
// One offer may hold both (desk/drag-offers.js, the Search tab's and the
// Notebook tab's), so a drag needn't know where it will land.
// A drop target asks `heldOffer` for the offer while the drag is over it, so
// it takes only a drag holding what it can use. This module knows nothing of
// collections or sheets, so the editor imports it without loading either.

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

/**
 * The offer a drag over a target holds, or null: what dragover asks to know
 * whether it can go there (`parts` for a sheet, `members` for a collection),
 * before the drop can read the token.
 */
export function heldOffer(dataTransfer) {
  return offerHeld(dataTransfer) ? held.offer : null;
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
