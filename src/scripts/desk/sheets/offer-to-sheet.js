// src/scripts/desk/sheets/offer-to-sheet.js
//
// Things from the notebook put on a sheet that isn't open: a row dropped on a
// sheet's name in Study's sidebar (../sidebar-drop.js, E302), and "Add to
// sheet…" on the rows chosen in the Notebook (../notebook-list.js, E336; BVJ,
// 2026-12-28: entries chosen together "can be added to sheets and collections
// en masse"). Both hand over an offer (sheet-offers.js), so what an entry
// becomes on a sheet, and what the undo bar says, is the same whichever way
// it goes on (../drag-offers.js).
//
// "Add to sheet…" opens E154's pick window over every sheet that can take
// parts, as a collection's does, with "New sheet…" at its top. A choice of
// entries has no name of its own, as a collection or a search has, so that
// row asks for one in the name window, as "Add to collection…" does for a new
// collection; one entry alone starts it as its reference, as the verse
// menu's "New sheet…" starts it.
//
// Each write is one `store.change` over the sheet as that transaction reads
// it, so one Ctrl+Z takes it back.

import { canEdit } from "../../../lib/desk-records.mjs";
import { addableSheets } from "../../../lib/desk-sheet-add.mjs";
import { SHEET_LIMITS } from "../../../lib/desk-sheet-format.mjs";
import { passageInsertIndex, sheetName } from "../../../lib/desk-sheet-passages.mjs";
import { addModule, createSheet, planSheetChange, sheetTooBig } from "../../../lib/desk-sheets.mjs";
import { recordReference } from "../../../lib/desk-store-core.mjs";
import { addedName } from "../collections/add-records.js";
import { pickItems } from "../collections/collection-sheet.js";
import { openNameWindow } from "../collections/name-window.js";
import { dragOffer, readChapterText } from "../drag-offers.js";
import { undoEntry } from "../history.js";
import { openPickWindow } from "../pick-window.js";
import { showNotice, showUndo } from "../undo-bar.js";
import { sheetHref, sheetLink } from "./sheet-link.js";
import { askReveal } from "./sheet-reveal.js";

const FAILED = "That couldn’t be added. Nothing was changed. Try again in a moment.";

/**
 * Put an offer on the sheet `sheetId` where a passage added from outside
 * goes, in one change over the sheet as saved, and say so. `name` is the
 * sheet's as the reader saw it, for a sheet gone meanwhile. Resolves to
 * "added", "nothing" or "failed".
 */
export async function offerToSheet({ store, ctx, offer, sheetId, name = "That sheet" }) {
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

/**
 * A new sheet titled `title`, holding what the offer puts on a sheet with
 * nothing on it yet, and the undo bar saying so. Resolves to null, or the
 * sentence saying why none was made, for the name window to show.
 */
export async function offerToNewSheet({ store, ctx, offer, title }) {
  let result = null;
  let made = null;
  try {
    const got = await offer.ready;
    await store.change(async () => {
      result = offer.parts(null, got);
      if (!result.parts.length) return null;
      const named = [...title.trim()].slice(0, SHEET_LIMITS.title).join("");
      made = createSheet({ title: named, template: "blank", modules: result.parts }, { now: new Date().toISOString(), ...ctx() });
      return { put: [made], remove: [] };
    });
  } catch (err) {
    if (sheetTooBig(err)) return "That is too much for one sheet, so nothing was made. Choose fewer.";
    console.error("Study: the sheet couldn’t be made", err);
    return "The sheet couldn’t be made. Nothing was changed. Try again in a moment.";
  }
  if (!made) return offer.none(result);
  const entry = store.lastEntry();
  showUndo(offer.said(result, sheetName(made)), () => undoEntry(entry), { link: sheetLink(made.id) });
  return null;
}

/**
 * "Add to sheet…" on the Notebook's rows chosen: the pick window over the
 * sheets, for `records`, in the order given (the list's). What goes on is
 * read when a sheet is picked, so an entry changed while the window was open
 * goes on as it is then.
 *
 * @param {{ store: object, ctx: () => object, records: object[],
 *   near?: { left: number, top: number } | null, back?: HTMLElement | (() => HTMLElement | null) | null,
 *   chapterText?: Function }} options `chapterText` reads a chapter's text (a test hands its own)
 */
export async function openAddRecordsToSheet({ store, ctx, records, near = null, back = null, chapterText = readChapterText }) {
  const one = records.length === 1 ? records[0] : null;
  const these = one ? "this one" : `these ${records.length}`;
  const offer = () => dragOffer({ store, ctx, recordIds: records.map((r) => r.id), name: one && addedName(one), chapterText });
  let sheets = [];
  try {
    sheets = addableSheets(await store.byKind("sheet"));
  } catch (err) {
    console.error("Study: couldn’t read the sheets", err);
  }
  return openPickWindow({
    heading: "Add to sheet",
    title: "Choose sheet",
    lead: `Choose the sheet for ${these}.`,
    noun: ["sheet", "sheets"],
    items: pickItems(sheets),
    near,
    back,
    onPick: (pick) => offerToSheet({ store, ctx, offer: offer(), sheetId: pick.id, name: pick.name }),
    action: {
      label: "New sheet…",
      onPress: () =>
        openNameWindow({
          heading: "Add to sheet",
          title: "New sheet",
          lead: `It will start with ${these}.`,
          submit: "Create",
          fields: [{ key: "title", label: "Title", value: one ? recordReference(one) : "", maxLength: SHEET_LIMITS.title }],
          near,
          back,
          onSubmit: ({ title }) => offerToNewSheet({ store, ctx, offer: offer(), title }),
        }),
    },
  });
}
