// src/scripts/desk/place-pane.js
//
// The own pane of Study's Notebook, a sheet, a collection, the Trash, and
// the lists of sheets, of collections, and of labels (Featherboa's Phases 9d
// and 11d, E338; SITE-FEATHERBOA.md, "The places" and "What each
// place shows beside it"): the place's own work, left of the pane of tabs
// beside it, which the Trash doesn't have. It is not a row of tabs: one
// region (`section.desk-pane.desk-pane--own`, named for its place) holding
// one scroller (`.desk-pane__body`) and the module the place's page draws,
// never a copy:
// - **the Notebook**: its list (notebook-list.js; Featherboa's Phase 10):
//   everything kept in Bible order, filtered and chosen, with the commands
//   for what is chosen; a row chosen alone moves the LIT tab beside, and
//   the chapter that tab shows is marked as it moves. The address's
//   anchor (`#backup`, `#whats-new`, `#labels`, `#q=`; an old /notebook
//   address forwards with it) opens what it named there and is taken off
//   (`open`), on arrival and on a hashchange while the place is open;
//   `#labels` goes to the page of labels, which desk-page.js does on arrival.
// - **a sheet**: the Sheets pane (sheets/sheet-pane.js), the editor at the
//   sheet. Its list shows in place; a sheet opened from it, or a new one's
//   first save, opens that sheet's place (`onRecord`), which keeps this pane
//   (`shows`), so the editor isn't drawn twice.
// - **a collection**: the Collections pane (collections/collection-pane.js),
//   the same way; a sheet in it opens that sheet's place, and "From
//   Notes" shows Notes beside it (desk-page.js's `showSheet`, `showMine`).
// - **"All sheets" and "All collections"** (Phase 11d): the same two panes
//   on their lists. The pane's `kind` is the kind it lists, so a sheet or
//   collection opened from the list opens its own place in this pane, as a
//   sheet's own pane does, and `startNew` opens the list's templates or its
//   New collection form (New sheet… and New collection…). A sheet's pane
//   `present`s it once drawn (`&present` in the address).
// - **Labels** (E338): labels-pane.js, the reader's labels, made, renamed,
//   and deleted there. A label opened shows the Notebook's place with only
//   what carries it (desk-page.js's `openLabel`).
// - **the Trash**: trash-pane.js, its rows with Restore, and "Empty trash…"
//   at its head's end, which asks first.
// - **a sheet someone shared** (Phase 11d, `?shared`): sheets/shared-sheet.js,
//   the sheet the tab's history entry holds, read only until "Import into my
//   notebook," which hands the copy's id to `onImported`; `onName` hears its
//   name for the line.
// desk-page.js makes one for the place it draws and destroys it when another
// place opens, unless the new place is the record the pane shows already, or
// the list it shows: a sheet's or a collection's place whose pane goes to its
// list becomes the list's place (Q352), keeping the pane.

import { createNotebookList } from "./notebook-list.js";
import { createSheetPane } from "./sheets/sheet-pane.js";
import { createSharedSheet } from "./sheets/shared-sheet.js";
import { createCollectionPane } from "./collections/collection-pane.js";
import { createLabelsPane } from "./labels-pane.js";
import { createTrashPane } from "./trash-pane.js";
import { make } from "./dom.js";
import { LISTS } from "../../lib/desk-study.mjs";

/** Each own pane's region name. */
const LABELS = { notebook: "Notebook", sheet: "Sheet", collection: "Collection", trash: "Trash", "sheet-list": "Sheets", "collection-list": "Collections", "label-list": "Labels", shared: "Shared sheet" };

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex="0"]';

/**
 * @param {{ kind: string, id?: string }} ref  the place
 * @param {{ env: object, announce: (text: string) => void,
 *   passage: () => object,
 *   onRecord?: (kind: string, id: string | null, how?: { asked?: boolean }) => void,
 *   onImported?: (id: string) => void, onName?: () => void }} deps
 *   `env` is desk-page.js's (desk-panes.js's); `passage` the place's
 *   followed passage, which the Notebook's rows mark; `onRecord` hears the
 *   sheet or collection the pane has gone to (null: its list, `asked` when
 *   the reader pressed "‹ All collections" rather than the record being
 *   unable to show: gone, deleted, or the two-tab question's Cancel); `onImported`
 *   the id of a shared sheet's copy once imported, and `onName` that the
 *   shared sheet's name is known (`title`).
 * @returns {{ el: HTMLElement, kind: string, shows: () => string | null,
 *   rekey: (ref: { kind: string, id?: string }) => void, follow: (passage: object) => void,
 *   startNew: () => void, present: () => void, shown: () => void, focus: () => void,
 *   showLabel: (labelId: string) => void, showRecord: (id: string) => Promise<boolean>,
 *   title: () => string | null, destroy: () => void }}
 *   `kind` is the place's, or for a list the kind it lists ("sheet");
 *   `shows` is the record the pane shows (a sheet's or a collection's id,
 *   null for its list and for the Notebook, Labels, the Trash, and a shared sheet);
 *   `rekey` makes it the pane of that record's place; `showLabel` narrows the
 *   Notebook's list to a label, and `showRecord` brings a record's row into
 *   view there and rings it (E309); `title` is a shared sheet's name, or null.
 */
export function createOwnPane(ref, { env, announce, passage, onRecord = () => {}, onImported = () => {}, onName = () => {} }) {
  const kind = LISTS[ref.kind] ?? ref.kind;
  const el = make("section", `desk-pane desk-pane--own desk-pane--${ref.kind}`);
  el.setAttribute("aria-label", LABELS[ref.kind] ?? "Pane");
  el.tabIndex = -1;
  const body = make("div", "desk-pane__body");
  el.append(body);

  let current = ref.id ?? null;
  let gone = false; // destroyed: a late report from the module (an answer it waited for) is ignored
  let inst = { destroy() {} };
  if (kind === "notebook") {
    const list = createNotebookList({ env, announce });
    body.append(list.el);
    list.setPassage(passage());
    // The anchor the address carries (`#backup`, `#q=…`; an old /notebook
    // address forwards with it), read and taken off the address: on arrival,
    // and when a link to the place is followed while it is open, which only
    // changes the fragment (SEC8-3's later hashchange).
    const takeAnchor = () => {
      const { hash } = location;
      if (!hash) return;
      // Taken off first: `#labels` leaves this place, and Back must not find it here.
      history.replaceState(history.state, "", `${location.pathname}${location.search}`);
      list.open(hash);
    };
    takeAnchor();
    window.addEventListener("hashchange", takeAnchor);
    inst = {
      setPassage: (p) => list.setPassage(p),
      showLabel: (labelId) => list.showLabel(labelId),
      showRecord: (id) => list.showRecord(id),
      focus: () => list.focus(),
      destroy: () => {
        window.removeEventListener("hashchange", takeAnchor);
        list.destroy();
      },
    };
  } else if (kind === "sheet") {
    body.classList.add("desk-pane__body--fill");
    const sheet = createSheetPane({
      store: env.store,
      ctx: env.ctx,
      paneId: "own",
      getSheet: () => current,
      setSheet: (id, how) => {
        if (gone) return;
        current = id ?? null;
        // `how` is { asked: true } for the sheet's ‹ ("All sheets").
        onRecord("sheet", current, how);
      },
      showPassage: env.showPassage,
    });
    body.append(sheet.el);
    inst = {
      destroy: () => sheet.destroy(),
      editor: sheet.editor,
      startNew: () => sheet.editor.newSheet(),
      present: () => sheet.editor.present(),
    };
  } else if (kind === "collection") {
    const view = createCollectionPane({
      store: env.store,
      ctx: env.ctx,
      paneId: "own",
      getCollection: () => current,
      setCollection: (id, how) => {
        if (gone) return;
        current = id ?? null;
        onRecord("collection", current, how);
      },
      showPassage: env.showPassage,
      showSheet: env.showSheet,
      showMine: env.showMine,
      showLabel: env.showLabel,
    });
    body.append(view.el);
    inst = {
      show: (id, options) => view.show(id, options),
      // The pane's own "New collection" form, as the old command row's event opened it.
      startNew: () => document.dispatchEvent(new CustomEvent("desk:collection-new", { detail: { paneId: "own" } })),
      destroy: () => view.destroy(),
    };
  } else if (kind === "label-list") {
    const labels = createLabelsPane({ store: env.store, ctx: env.ctx, announce, openLabel: env.openLabel });
    body.append(labels.el);
    inst = { destroy: () => labels.destroy() };
  } else if (kind === "trash") {
    const trash = createTrashPane({ store: env.store, storeError: env.storeError, ctx: env.ctx, announce });
    body.append(trash.el);
    inst = { focus: () => trash.focus(), destroy: () => trash.destroy() };
  } else if (kind === "shared") {
    body.classList.add("desk-pane__body--fill");
    const view = createSharedSheet({
      store: env.store,
      ctx: env.ctx,
      onImported: (id) => {
        if (!gone) onImported(id);
      },
      onName: () => {
        if (!gone) onName();
      },
    });
    body.append(view.el);
    inst = { title: () => view.name(), destroy: () => view.destroy() };
  }

  return {
    el,
    kind,
    editor: inst.editor ?? null,
    shows: () => current,
    rekey(next) {
      current = next?.id ?? null;
      // A list's pane kept for the record it opened is named for that place now.
      if (next?.kind && next.kind !== ref.kind) {
        el.classList.remove(`desk-pane--${ref.kind}`);
        el.classList.add(`desk-pane--${next.kind}`);
        el.setAttribute("aria-label", LABELS[next.kind] ?? "Pane");
        ref = next;
      }
    },
    startNew: () => inst.startNew?.(),
    present: () => inst.present?.(),
    follow: (p) => inst.setPassage?.(p),
    showLabel: (labelId) => inst.showLabel?.(labelId),
    showRecord: async (id) => (await inst.showRecord?.(id)) ?? false,
    shown: () => inst.shown?.(),
    title: () => inst.title?.() ?? null,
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
