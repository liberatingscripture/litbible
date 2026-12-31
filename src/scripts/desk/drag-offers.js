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
//            "From my notes · Luke 3:8" and a bookmark as its passage and
//            its line, as the Collection tab puts them on; a highlight goes
//            on as "From my notes…" puts it, the words it marks with no
//            line (`highlights: "words"`; BVJ, 2026-12-08).
//
// Nothing is read until a sheet asks (`ready` starts on its first read), so
// a drag that ends anywhere else fetches nothing.
//
// A selection dragged out of a LIT tab offers the same two (`selectionOffer`,
// step 3), made where it starts from the tab's own text: a sheet takes the
// selected words, as Add to sheet takes a selection, and a collection the
// whole verses they touch, saved to the Notebook as Save saves a selection
// (D13, decision 20; E324).

import { collectionChapters, collectionSheetParts } from "../../lib/desk-collection-sheet.mjs";
import { itemMember, passageMember } from "../../lib/desk-collections.mjs";
import { againNote } from "../../lib/desk-sheet-add.mjs";
import { roomOnSheet } from "../../lib/desk-sheet-gather.mjs";
import { samePassage } from "../../lib/desk-sheet-passages.mjs";
import { makeModule } from "../../lib/desk-sheets.mjs";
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
  if (result.leftOut > 0) return `${to ? `“${to}”` : "The sheet"} has no room for that, so nothing was added.`;
  return count === 1 ? "That can’t go on a sheet." : "None of those can go on a sheet.";
}

/**
 * What an offer says on the bar once a sheet takes it (`said`), when it
 * takes none (`none`), and what it shows when some didn't fit (`done`).
 * `to` is the sheet's name, where the drop was on its name in the sidebar,
 * so the bar says where it went ("John 3:16 added to “Lent.”", as Add to
 * sheet says). Every repeat goes on and is said (`again`, how many parts
 * the sheet held already; BVJ, 2026-12-08, E302): one thing named that was
 * all there says it as Add to sheet does ("John 3:16 added to “Lent” again;
 * it was already there."), one partly there "Part of it was on the sheet
 * already.", and several `againNote`'s count.
 */
function offerWords(count, name) {
  const said = (r, to = null) => {
    const n = r.parts.length;
    const one = count === 1 && name;
    const whole = one && r.again > 0 && r.again >= n;
    const where = to ? ` to “${to}${whole ? "”" : ".”"}` : "";
    const end = whole ? " again; it was already there." : to ? "" : ".";
    const note = whole ? "" : againNote(r.again, n, { it: !!one });
    return `${one ? name : partsWords(n)} added${where}${end}${note}${extras(r, { full: true, again: false })}`;
  };
  return {
    said,
    none: (r, to = null) => `${noneWords(r, count, to)}${extras(r)}`,
    // What didn't fit, and words put on again, are seen as well as heard.
    done: (r) => {
      if (r?.leftOut > 0 || r?.again > 0) showNotice(said(r));
    },
  };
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
      collectionSheetParts(made, got?.records ?? [], sheet, {
        chapters: got?.chapters ?? null,
        contentVersion: ctx?.().contentVersion ?? null,
        highlights: "words",
      }),
    ...offerWords(count, name),
  };
}

/**
 * A LIT tab's selection, dragged (E302, step 3). `words` is the passage of
 * the words selected (`passageFromOffsets`, with its `quote`), which a sheet
 * takes as one passage part, as Add to sheet makes it from a selection; and
 * `verses` the whole verses they touch (`passageFromVerses`, with its
 * comparison copy), which a collection takes. Both were read off the tab's
 * text as the drag began, so nothing waits. A sheet holding those words
 * already takes them again and says so, as Add to sheet does (`again`,
 * `planAddToSheet`; BVJ, 2026-12-08); a full one takes none. `name` is what
 * the bar calls it ("John 3:16").
 */
export function selectionOffer({ words, verses, name = null }) {
  const parts = (sheet) => {
    const modules = Array.isArray(sheet?.modules) ? sheet.modules : [];
    const none = { parts: [], added: 0, again: 0, leftOut: 0, skippedSheets: [], limit: null };
    if (roomOnSheet(modules.length) < 1) return { ...none, leftOut: 1, limit: "parts" };
    const again = modules.some((m) => m?.type === "passage" && samePassage(m, words)) ? 1 : 0;
    return { ...none, parts: [makeModule("passage", { ...words })], added: 1, again };
  };
  return {
    members: { recordIds: [], passages: [{ ...verses }] },
    ready: Promise.resolve(null),
    parts,
    ...offerWords(1, name),
  };
}
