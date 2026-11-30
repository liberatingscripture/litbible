// src/scripts/desk/sheets/sheet-file.js
//
// "Import a sheet file" in Study (Featherboa's Phase 11d; SH-25): a sheet
// someone saved with the Share dialog's "Export a sheet file (.md)", read
// from this device and opened as a shared link opens, in Study's shared
// place (shared-sheet.js), read only until "Import into my notebook." The
// file's last data line is the fragment a link carries (`fragmentInFile`,
// desk-sheet-share.mjs; STUDY-DESK-FORMAT.md, "Sharing a sheet"), so the
// place needs nothing else, and the sheet, as a link's, never reaches a
// server. Its ways in are All sheets' head (my-sheets.js), a sheet's More
// (sheet-row.js), and a shared place with nothing to show. /sheets' list did
// the same on its own page until 11d (sheet-page.js, `openFileRow`, which
// the Sheets tour's list still draws).
//
// Light, so the list and the row can import it: the share module comes by
// import() once a file is picked, and where the file opens is Study's page's
// to say (`setSharedOpener`), as `setSheetOpener` (sheet-link.js) is.

/** The command (BVJ, 2026-11-06, pairing with the Share dialog's Export; Audit 8 decision 9). */
export const IMPORT_LABEL = "Import a sheet file";

/** What it does, for its description. */
export const IMPORT_HINT = "Opens a sheet someone sent you as a sheet file (.md), to read, print, or import.";

/** What it says when the share's code couldn't be loaded. */
const NOT_LOADED = "The file couldn’t be opened. Check your connection, then try again.";

let opener = null;

/**
 * Where a picked file's sheet opens: Study's page hands in its own (the shared
 * place, by `history.state.litSharedSheet`), or null to stop. Without one the
 * command isn't offered (`canImportFile`).
 */
export function setSharedOpener(fn) {
  opener = typeof fn === "function" ? fn : null;
}

/** Whether this page can open a sheet file: Study's can. */
export function canImportFile() {
  return opener !== null;
}

let input = null;

/**
 * Ask for a sheet file and open it where the page opens one. Call it from the
 * press itself, since a browser opens its file picker only from one. `problem`
 * hears what was wrong with a file that is too large, holds no sheet, or is
 * damaged; a picker closed without a file says nothing.
 *
 * @param {{ problem: (text: string) => void }} options
 */
export function importSheetFile({ problem }) {
  if (!opener) return;
  // One hidden input, kept in the page: Safari fires `change` only for one
  // that is in the document.
  if (!input || !input.isConnected) {
    input = document.createElement("input");
    input.type = "file";
    input.accept = ".md,.markdown,.txt,text/markdown,text/plain";
    input.hidden = true;
    input.setAttribute("aria-hidden", "true");
    input.tabIndex = -1;
    document.body.append(input);
  }
  input.onchange = () => {
    const file = input.files?.[0];
    input.value = "";
    if (file) read(file, problem);
  };
  input.click();
}

async function read(file, problem) {
  let share;
  try {
    share = await import("../../../lib/desk-sheet-share.mjs");
  } catch (err) {
    console.error("Study: the share's code didn't load", err);
    problem(NOT_LOADED);
    return;
  }
  // A file far past any share's size isn't read into memory at all (SEC3-4).
  if (file.size > share.MAX_SHARE_FILE_BYTES) {
    problem(share.SHARE_ERRORS["too-large"]);
    return;
  }
  let fragment = null;
  try {
    fragment = share.fragmentInFile(await file.text());
  } catch (err) {
    // A data line begun but unreadable is damaged, not missing (BA87).
    if (err instanceof share.ShareError) {
      problem(err.message);
      return;
    }
  }
  if (!fragment) {
    problem(share.SHARE_ERRORS["no-data"]);
    return;
  }
  opener?.(fragment);
}
