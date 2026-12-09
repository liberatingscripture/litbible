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
// Where it goes is where Add to sheet… and Add to collection… put it: on a
// sheet after its last passage, else under its reading part
// (`passageInsertIndex`), and in a collection at the end of My order, its
// order kept (`dropIntoCollection`). Each drop is one `store.change` over
// the record as that transaction reads it, so one Ctrl+Z takes it back, and
// the undo bar says what went in and where, with Open sheet or Open
// collection. Focus stays in the tab the drag came from.

import { canEdit } from "../../lib/desk-records.mjs";
import { passageInsertIndex, sheetName } from "../../lib/desk-sheet-passages.mjs";
import { addModule, planSheetChange, sheetTooBig } from "../../lib/desk-sheets.mjs";
import { dropIntoCollection } from "./collections/collection-drop.js";
import { readChapterText } from "./drag-offers.js";
import { undoEntry } from "./history.js";
import { heldOffer, takeOffer } from "./sheets/sheet-offers.js";
import { askReveal } from "./sheets/sheet-reveal.js";
import { sheetHref, sheetLink } from "./sheets/sheet-link.js";
import { showNotice, showUndo } from "./undo-bar.js";

const ON = "kit-row--on";
const FAILED = "That couldn’t be added. Nothing was changed. Try again in a moment.";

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
      await dropOnSheet({ store, ctx, offer, sheetId: id, name });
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

/**
 * Put a tab's offer on the sheet `sheetId` where a passage added from
 * outside goes, in one change over the sheet as saved, and say so. `name`
 * is the sheet's as the sidebar shows it, for a sheet gone meanwhile.
 * Resolves to "added", "nothing" or "failed".
 */
export async function dropOnSheet({ store, ctx, offer, sheetId, name = "That sheet" }) {
  let got = null;
  try {
    got = await offer.ready;
  } catch (_) {
    got = null;
  }
  let result = null;
  let why = null;
  let added = [];
  let to = name;
  try {
    await store.change(async ({ get }) => {
      const current = await get(sheetId);
      if (current?.kind !== "sheet" || !canEdit(current)) {
        why = "gone";
        return null;
      }
      to = sheetName(current);
      const opCtx = { now: new Date().toISOString(), ...ctx() };
      const plan = planSheetChange(current, (s) => {
        result = offer.parts(s, got);
        if (!result.parts.length) return s;
        let at = passageInsertIndex(s);
        return result.parts.reduce((acc, m) => addModule(acc, m, at++, opCtx), s);
      });
      if (plan.gone) {
        why = "gone";
        return null;
      }
      if (plan.refused) {
        why = sheetTooBig(plan.refused) ? "full" : "failed";
        return null;
      }
      if (!plan.changed || !result?.parts.length) return null;
      const had = new Set((current.modules ?? []).map((m) => m?.id));
      added = (plan.sheet.modules ?? []).filter((m) => !had.has(m?.id)).map((m) => m.id);
      return plan;
    });
  } catch (err) {
    console.error("Study: the sheet couldn’t be written", err);
    why = "failed";
  }
  if (why) {
    showNotice(
      why === "gone"
        ? `“${to}” couldn’t be changed. It may have been deleted or made by a newer version of the LIT. Nothing was added.`
        : why === "full"
          ? `“${to}” is full, so nothing was added.`
          : FAILED,
    );
    return "failed";
  }
  if (!added.length) {
    showNotice(result ? offer.none(result, to) : FAILED, { link: sheetLink(sheetId) });
    return result ? "nothing" : "failed";
  }
  // Opened within a few seconds, the sheet brings what went on into view (E298).
  askReveal(sheetId, added);
  const entry = store.lastEntry();
  showUndo(offer.said(result, to), () => undoEntry(entry), { link: { ...sheetLink(sheetId), href: sheetHref(sheetId, { parts: added }) } });
  return "added";
}
