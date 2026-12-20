// src/scripts/desk/sheets/shared-sheet.js
//
// A sheet someone shared, as a place of Study's (Featherboa's Phase 11d;
// SITE-FEATHERBOA.md, "Study and its places"; SH-42, SH-37): `/study/?shared`,
// the own pane place-pane.js makes for it. A shared link
// (`/sheets/#share1.<data>`) comes here wherever Study runs (every
// computer): sheets.astro's head script moves the fragment into this tab's history
// entry (`history.state.litSharedSheet`), as /sheets' inline script does,
// gives the entry this address, and reloads it, so a reload or Back keeps
// the sheet, Study's address never holds it, and no request carries it.
//
// The sheet is read from that entry (openShare, desk-sheet-share.mjs, loaded
// only when one opens) and shown in the sheet editor's shared mode
// (sheet-editor.js's `showShared`): its page as it prints, read only, never
// written, with "Import into my notebook" its row's one filled button. The
// editor is not a Sheets pane (sheet-pane.js), so "Add to sheet" never adds
// to it. Import saves a copy with fresh ids (`copyOfShared`) and hands its id
// to the host (`onImported`), which opens that sheet's own place in this
// tab's history entry, so Back never offers the import again. A link that
// can't be read says why, as /sheets does on a phone; an entry holding no
// sheet (the address opened in another tab) says to open the link again.
// Either way
// "Import sheet file" (sheet-file.js; SH-25) is there, for a sheet sent as
// a file, or a link that came damaged and was sent again as one.

import { sheetName } from "../../../lib/desk-sheet-passages.mjs";
import { buttons, describe, make, setWords } from "../dom.js";
import { createSheetEditor } from "./sheet-editor.js";
import { canImportFile, IMPORT_HINT, IMPORT_LABEL, importSheetFile } from "./sheet-file.js";

const button = buttons("desk-sheet__btn");

/** Why a shared sheet can't be imported where the browser keeps no notebook. */
const NO_NOTEBOOK = "This browser isn’t letting the site keep a Notebook, so the sheet can be printed but not imported.";

/** What the place says when this tab's history entry holds no shared sheet. */
const NO_SHEET = "There is no shared sheet in this tab. Open the link you were sent again to see it.";

/** What it says when the share's code couldn't be loaded. */
const NOT_LOADED = "The shared sheet couldn’t be opened. Reload the page to try again.";

/**
 * A stand-in for the notebook where the browser keeps none, so the editor can
 * still show the sheet to print: it reads nothing and holds nothing, and the
 * shared mode never writes (the row's Import is unavailable there).
 */
const NO_STORE = Object.freeze({
  subscribe: () => () => {},
  getMeta: async () => undefined,
  setMeta: async () => {},
  get: async () => null,
  all: async () => [],
  lastEntry: () => null,
  change: () => Promise.reject(new Error("no notebook")),
  save: () => Promise.reject(new Error("no notebook")),
});

/**
 * @param {{ store: object | null, ctx: () => object, onImported: (id: string) => void,
 *   onName?: () => void, fragment?: string | null }} options
 *   `onImported` hears the id of the reader's own copy once it is saved;
 *   `onName` hears that the sheet's name is known (the host's line and
 *   title); `fragment` is the share (`share1.…`), by default this tab's
 *   history entry's.
 * @returns {{ el: HTMLElement, name: () => string | null, destroy: () => void }}
 */
export function createSharedSheet({ store, ctx, onImported, onName = () => {}, fragment = history.state?.litSharedSheet ?? null }) {
  const el = make("div", "desk-shared");
  let editor = null;
  let name = null;
  let gone = false;

  /**
   * The place's words where there is no sheet to show: its heading, why, and
   * a sheet file to open instead, whose own problem shows under it.
   */
  function problem(text) {
    const box = make("div", "desk-pane__empty desk-shared__problem");
    const heading = make("h2", "desk-shared__title", "A shared sheet");
    box.append(heading, make("p", "desk-pane__later", text));
    if (canImportFile()) {
      const file = button(IMPORT_LABEL, "desk-sheet__btn desk-sheet__btn--tinted");
      // There before anything is said in it, so what it says is heard.
      const status = make("p", "desk-sheet__status desk-shared__status");
      status.setAttribute("role", "status");
      file.addEventListener("click", () => importSheetFile({ problem: (why) => setWords(status, why) }));
      box.append(make("p", "desk-shared__file", file), describe(file, IMPORT_HINT), status);
    }
    el.replaceChildren(box);
  }

  async function start() {
    if (typeof fragment !== "string" || !fragment) {
      problem(NO_SHEET);
      return;
    }
    let share;
    try {
      share = await import("../../../lib/desk-sheet-share.mjs");
    } catch (err) {
      console.error("Study: the shared sheet's code didn't load", err);
      if (!gone) problem(NOT_LOADED);
      return;
    }
    let opened;
    try {
      opened = await share.openShare(fragment, ctx());
    } catch (err) {
      if (gone) return;
      if (!(err instanceof share.ShareError)) console.error("Study: the shared sheet couldn't be read", err);
      else if (err.detail) console.warn("Study: the shared sheet was refused:", err.detail);
      problem(err instanceof share.ShareError ? err.message : share.SHARE_ERRORS.invalid);
      return;
    }
    if (gone) return;
    editor = createSheetEditor({
      store: store ?? NO_STORE,
      ctx,
      idSuffix: "shared",
      // The host keeps no shared sheet: the history entry is where it is.
      getSheet: () => null,
      setSheet: () => {},
      onSheetChange: () => {
        const s = editor?.sheet();
        const next = s ? sheetName(s) : null;
        if (next === name) return;
        name = next;
        onName();
      },
    });
    el.replaceChildren(editor.el);
    editor.showShared(opened.sheet, {
      scope: opened.scope,
      answerKey: opened.answerKey,
      why: store ? null : NO_NOTEBOOK,
      take: async () => {
        const mine = share.copyOfShared(opened.sheet, ctx());
        await store.save(mine);
        if (!gone) onImported(mine.id);
      },
    });
  }
  start();

  return {
    el,
    name: () => name,
    destroy() {
      gone = true;
      editor?.destroy();
      editor = null;
    },
  };
}
