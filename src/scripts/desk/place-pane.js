// src/scripts/desk/place-pane.js
//
// The own pane of Study's Notebook, a sheet, a collection, and the Trash
// (Featherboa's Phase 9d; SITE-FEATHERBOA.md, "The places" and "What each
// place shows beside it"): the place's own work, left of the pane of tabs
// beside it, which the Trash doesn't have. It is not a row of tabs: one
// region (`section.desk-pane.desk-pane--own`, named for its place) holding
// one scroller (`.desk-pane__body`) and the module the place's page draws,
// never a copy:
// - **the Notebook**: Notes over the whole notebook (tab-mine.js through
//   desk-panes.js's `mountPane`, `everything`), its rows of the chapter the
//   LIT tab beside shows marked as that moves, and a row's reference moving
//   that tab. Phase 10 draws the rest of the record's Notebook.
// - **a sheet**: the Sheets pane (sheets/sheet-pane.js), the editor at the
//   sheet. Its list shows in place; a sheet opened from it, or a new one's
//   first save, opens that sheet's place (`onRecord`), which keeps this pane
//   (`shows`), so the editor isn't drawn twice.
// - **a collection**: the Collections pane (collections/collection-pane.js),
//   the same way; a sheet in it opens that sheet's place, and "From My
//   Notes" shows Notes beside it (desk-page.js's `showSheet`, `showMine`).
// - **the Trash**: trash-pane.js, its rows with Restore, and "Empty trash…"
//   at its head's end, which asks first.
// desk-page.js makes one for the place it draws and destroys it when another
// place opens, unless the new place is the record the pane shows already.

import { mountPane } from "./desk-panes.js";
import { createSheetPane } from "./sheets/sheet-pane.js";
import { createCollectionPane } from "./collections/collection-pane.js";
import { createTrashPane } from "./trash-pane.js";
import { make } from "./dom.js";

/** Each own pane's region name. */
const LABELS = { notebook: "Notebook", sheet: "Sheet", collection: "Collection", trash: "Trash" };

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex="0"]';

/**
 * @param {{ kind: string, id?: string }} ref  the place
 * @param {{ env: object, announce: (text: string) => void,
 *   passage: () => object, onRecord?: (kind: string, id: string | null) => void }} deps
 *   `env` is desk-page.js's (desk-panes.js's); `passage` the place's
 *   followed passage, which the Notebook's rows mark; `onRecord` hears the
 *   sheet or collection the pane has gone to (null: its list).
 * @returns {{ el: HTMLElement, kind: string, shows: () => string | null,
 *   rekey: (ref: { id?: string }) => void, follow: (passage: object) => void,
 *   shown: () => void, focus: () => void, destroy: () => void }}
 *   `shows` is the record the pane shows (a sheet's or a collection's id,
 *   null for its list and for the Notebook and the Trash); `rekey` makes it
 *   the pane of that record's place.
 */
export function createOwnPane(ref, { env, announce, passage, onRecord = () => {} }) {
  const kind = ref.kind;
  const el = make("section", `desk-pane desk-pane--own desk-pane--${kind}`);
  el.setAttribute("aria-label", LABELS[kind] ?? "Pane");
  el.tabIndex = -1;
  const body = make("div", "desk-pane__body");
  el.append(body);

  let current = ref.id ?? null;
  let gone = false; // destroyed: a late report from the module (an answer it waited for) is ignored
  let inst = { destroy() {} };
  if (kind === "notebook") {
    inst = mountPane("mine", body, env, { id: "own", get: passage, everything: true });
  } else if (kind === "sheet") {
    body.classList.add("desk-pane__body--fill");
    const sheet = createSheetPane({
      store: env.store,
      ctx: env.ctx,
      paneId: "own",
      getSheet: () => current,
      setSheet: (id) => {
        if (gone) return;
        current = id ?? null;
        onRecord("sheet", current);
      },
      showPassage: env.showPassage,
    });
    body.append(sheet.el);
    inst = { destroy: () => sheet.destroy(), editor: sheet.editor };
  } else if (kind === "collection") {
    const view = createCollectionPane({
      store: env.store,
      ctx: env.ctx,
      paneId: "own",
      getCollection: () => current,
      setCollection: (id) => {
        if (gone) return;
        current = id ?? null;
        onRecord("collection", current);
      },
      showPassage: env.showPassage,
      showSheet: env.showSheet,
      showMine: env.showMine,
    });
    body.append(view.el);
    inst = { show: (id, options) => view.show(id, options), destroy: () => view.destroy() };
  } else if (kind === "trash") {
    const trash = createTrashPane({ store: env.store, storeError: env.storeError, ctx: env.ctx, announce });
    body.append(trash.el);
    inst = { focus: () => trash.focus(), destroy: () => trash.destroy() };
  }

  return {
    el,
    kind,
    editor: inst.editor ?? null,
    shows: () => current,
    rekey(next) {
      current = next?.id ?? null;
    },
    follow: (p) => inst.setPassage?.(p),
    shown: () => inst.shown?.(),
    focus() {
      if (inst.focus) inst.focus();
      else (body.querySelector(FOCUSABLE) ?? el).focus();
    },
    destroy() {
      gone = true;
      inst.destroy();
      el.remove();
    },
  };
}
