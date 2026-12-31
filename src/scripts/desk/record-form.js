// src/scripts/desk/record-form.js
//
// Edit… for any record a row or a margin note offers it on, by its kind: a
// bookmark's small form (Name, Verse; bookmark-form.js), a saved passage's
// (Verses, Labels; saved-passage-form.js, E324), and otherwise the note
// editor. The shell, Study's page, and the Notebook's place all open it here,
// so a kind's form is chosen in one place.

import { recordReference } from "../../lib/desk-store-core.mjs";
import { openBookmarkForm } from "./bookmark-form.js";
import { openNoteEditor } from "./note-editor.js";
import { openSavedPassageForm } from "./saved-passage-form.js";

/**
 * @param {{ trigger: object, store: object, ctx: () => object, record: object, restoreFocus?: Element | null, ref?: string }} o
 */
export function openRecordForm({ trigger, store, ctx, record, restoreFocus = trigger, ref = recordReference(record) }) {
  if (record.kind === "bookmark") return openBookmarkForm({ trigger, store, ctx, record, restoreFocus });
  if (record.kind === "savedPassage") return openSavedPassageForm({ trigger, store, ctx, record, restoreFocus });
  return openNoteEditor({ trigger, store, ctx, ref, record, restoreFocus });
}
