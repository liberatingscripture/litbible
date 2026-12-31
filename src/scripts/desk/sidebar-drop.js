// src/scripts/desk/sidebar-drop.js
//
// The sidebar's sheets and collections as drop targets (E302, step 2): a row
// of the Search tab or the Notebook tab dragged onto a sheet's or a
// collection's name in Study's sidebar goes in there, as it would dropped
// on that place open beside the tab, without opening it.
//
// The drag carries a token alone and the tab's offer waits in
// sheets/sheet-offers.js. A row takes only the offers the two tabs make
// (desk/drag-offers.js), which hold both `members` and `parts`: a
// collection's name takes `members`, a sheet's `parts`. A Collection tab's
// or a Sheet tab's offer beside a sheet is for the page's own sheet and
// passes by. The row under the drag takes the kit's chosen tint
// (`kit-row--on`; decision 25: no new look), and nothing else moves.
//
// Where it goes is where Add to sheet… and Save's Collections put it: on a
// sheet after its last passage, else under its reading part
// (`offerToSheet`, sheets/offer-to-sheet.js), and in a collection at the end of My order, its
// order kept (`dropIntoCollection`). Each drop is one `store.change` over
// the record as that transaction reads it, so one Ctrl+Z takes it back, and
// the undo bar says what went in and where, with Open sheet or Open
// collection. Focus stays in the tab the drag came from.

import { dropIntoCollection } from "./collections/collection-drop.js";
import { readChapterText } from "./drag-offers.js";
import { offerToSheet } from "./sheets/offer-to-sheet.js";
import { heldOffer, takeOffer } from "./sheets/sheet-offers.js";

const ON = "kit-row--on";

/** Whether `offer` can go into a place of `kind`, "sheet" or "collection". */
export function takesOffer(kind, offer) {
  if (!offer?.members || typeof offer.members !== "object" || typeof offer.parts !== "function") return false;
  return kind === "sheet" || kind === "collection";
}

/**
 * Hear drops on the recent sheets and collections inside `el` (the
 * sidebar's own list). `store` writes and `ctx` stamps; `chapterText` reads
 * a chapter for a passage's comparison copy (a test hands its own).
 * Returns what takes the listeners off.
 *
 * @param {Element} el
 * @param {{ store: object, ctx: () => object, chapterText?: Function }} options
 */
export function wireSidebarDrops(el, { store, ctx, chapterText = readChapterText }) {
  if (!store) return () => {};
  let marked = null;
  const mark = (a) => {
    if (marked === a) return;
    marked?.classList.remove(ON);
    marked = a;
    a?.classList.add(ON);
  };

  /** The recent sheet's or collection's row the event is over, and the offer it can take. */
  const target = (e) => {
    const a = e.target instanceof Element ? e.target.closest("a.desk-side__item[data-place-kind][data-place-id]") : null;
    if (!a || !el.contains(a)) return null;
    const offer = heldOffer(e.dataTransfer);
    return takesOffer(a.dataset.placeKind, offer) ? a : null;
  };

  const over = (e) => {
    const a = target(e);
    mark(a);
    if (!a) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
  };
  const leave = (e) => {
    if (marked && !marked.contains(e.relatedTarget)) mark(null);
  };
  const drop = async (e) => {
    const a = target(e);
    mark(null);
    if (!a) return;
    const offer = takeOffer(e.dataTransfer);
    if (!offer) return;
    e.preventDefault();
    const id = a.dataset.placeId;
    const name = a.textContent.trim();
    if (a.dataset.placeKind === "collection") {
      await dropIntoCollection({ store, ctx, chapterText, collectionId: id, name, members: offer.members });
    } else {
      await offerToSheet({ store, ctx, offer, sheetId: id, name });
    }
  };
  // A drag that ends anywhere else leaves no row marked.
  const ended = () => mark(null);

  el.addEventListener("dragenter", over);
  el.addEventListener("dragover", over);
  el.addEventListener("dragleave", leave);
  el.addEventListener("drop", drop);
  document.addEventListener("dragend", ended);
  return () => {
    mark(null);
    el.removeEventListener("dragenter", over);
    el.removeEventListener("dragover", over);
    el.removeEventListener("dragleave", leave);
    el.removeEventListener("drop", drop);
    document.removeEventListener("dragend", ended);
  };
}
