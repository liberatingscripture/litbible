// src/scripts/desk/drag-offers.js
//
// What a row of the Search tab or the Notebook tab offers when it is dragged
// (E302): its passages and records, for a sheet's page beside it or a
// collection's list beside it (sheets/sheet-offers.js says what an offer
// is). One offer serves both, so the drag needn't know where it will land:
//
//   members  `{ recordIds, passages }`, which a collection's list puts in
//            as items and passages (collections/collection-drop.js);
//   parts    the parts a sheet takes, made as a collection's are
//            (`collectionSheetParts`, over a collection made up here of
//            what was dragged, in that order), so a note goes on headed
//            "From my notes · Luke 3:8," a highlight as its passage and
//            "Highlighted yellow," a bookmark as its passage and its line,
//            exactly as the Collection tab puts them on.
//
// Nothing is read until a sheet asks (`ready` starts on its first read), so
// a drag that ends anywhere else fetches nothing.

import { collectionChapters, collectionSheetParts } from "../../lib/desk-collection-sheet.mjs";
import { itemMember, passageMember } from "../../lib/desk-collections.mjs";
import { extras } from "./collections/collection-sheet.js";
import { partsWords } from "./sheets/offer-rows.js";
import { showNotice } from "./undo-bar.js";

/** A chapter's anchor text, or null when it can't be read (as a collection's view reads one). */
export async function readChapterText(bookKey, chapter) {
  try {
    const { loadChapterPage } = await import("./chapter-page.js");
    const source = await loadChapterPage(bookKey, chapter);
    return source.textBox ? source.anchorText() : null;
  } catch (_) {
    return null;
  }
}

/**
 * What a sheet is told when nothing dragged can go on it: "the sheet" beside
 * it, or the sheet `to` names, dropped on by its name in the sidebar.
 */
export function noneWords(result, count, to = null) {
  const that = count === 1 ? "That is" : "Those are";
  const on = to ? `on “${to}”` : "on the sheet";
  if (result.alreadyOn > 0 && result.leftOut === 0) return `${that} ${on} already, so nothing was added.`;
  if (result.leftOut > 0) return `${to ? `“${to}”` : "The sheet"} has no room for that, so nothing was added.`;
  return count === 1 ? "That can’t go on a sheet." : "None of those can go on a sheet.";
}

/**
 * An offer of `recordIds` (the notebook's records, by id) and `passages`
 * (whole verses: `{ bookKey, chapter, verse, endVerse }`), in the order
 * dragged. `name` is what the bar calls one thing dragged alone ("John
 * 3:16," "Note on John 3:16"), else null; `store` reads the records and
 * `chapterText` a chapter's anchor text (a test hands its own).
 */
export function dragOffer({ store, ctx, recordIds = [], passages = [], name = null, chapterText = readChapterText }) {
  const count = recordIds.length + passages.length;
  const made = {
    kind: "collection",
    id: "",
    name: "",
    order: "mine",
    members: [...recordIds.map((id) => itemMember(id)), ...passages.map((p) => passageMember(p))],
  };
  // `to`: the sheet's name, where the drop was on its name in the sidebar, so
  // the bar says where it went ("John 3:16 added to “Lent.”", as Add to sheet says).
  const said = (r, to = null) =>
    `${count === 1 && name ? name : partsWords(r.parts.length)} added${to ? ` to “${to}.”` : "."}${extras(r, { full: true })}`;
  let reading = null;
  const read = async () => {
    const records = recordIds.length && store ? await store.all() : [];
    const chapters = new Map();
    for (const { bookKey, chapter } of collectionChapters(made, records)) {
      chapters.set(`${bookKey} ${chapter}`, await Promise.resolve(chapterText(bookKey, chapter)).catch(() => null));
    }
    return { records, chapters };
  };
  return {
    members: { recordIds: [...recordIds], passages: passages.map((p) => ({ ...p })) },
    get ready() {
      reading ??= read().catch(() => ({ records: [], chapters: new Map() }));
      return reading;
    },
    parts: (sheet, got) =>
      collectionSheetParts(made, got?.records ?? [], sheet, { chapters: got?.chapters ?? null, contentVersion: ctx?.().contentVersion ?? null }),
    said,
    none: (r, to = null) => `${noneWords(r, count, to)}${extras(r)}`,
    // What didn't fit is seen as well as heard.
    done: (r) => {
      if (r?.leftOut > 0) showNotice(said(r));
    },
  };
}
