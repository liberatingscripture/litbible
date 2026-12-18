// src/scripts/desk-gate.js
//
// The Study Desk's gate (STUDY-DESK.md, phase 1b). Layout.astro's pre-paint
// script sets <html data-desk="on"> only on a computer and only where the
// preview is switched on (?desk=on). The desk loads only there, and only on a
// page with the Notebook panel (desk-frame.js: Chapter View and Read View) or
// on one of the desk's own pages; the glossary takes its headings' fit alone.
// Everywhere else this is the whole of the desk a reader downloads: the desk
// is a dynamic import, which Vite splits into chunks of its own.

import { readingSurface, standDown } from "./desk-frame.js";

const shellHere = document.documentElement.dataset.desk === "on" && readingSurface();
// /desk (the desk as a page) follows the reader itself, through its leading LIT
// pane (STUDY-DESK-FIXES.md E28; BVJ, 2026-11-06).
const deskPageHere = document.documentElement.dataset.desk === "on" && document.querySelector("[data-desk-page]") != null;

// A bookmark that moves as the reader reads follows only while the reader reads
// on in its book (STUDY-DESK.md C25). The shell loads only on a reading
// surface, so every other page (home, search, /notebook, and since E124 book
// introductions, articles and the glossary) pauses the tab's
// flag here (BA101; it ended the follow until 2026-11-04). /desk is the
// exception: its leading LIT pane is reading, and desk-page.js runs the same
// follower the shell does (E28). The key
// is FOLLOW_FLAG_KEY in src/lib/desk-bookmarks.mjs, which this file doesn't
// import, to stay small. (Telling a duplicated tab from its original is the
// shell's, bookmark-follow.js: a page here never moves a bookmark.)
if (!shellHere && !deskPageHere) {
  try {
    const raw = window.sessionStorage.getItem("lit-desk-follow");
    const flag = raw ? JSON.parse(raw) : null;
    if (flag && flag.paused !== true) {
      // Paused rather than ended (BVJ, 2026-11-04): the next chapter the reader
      // reads decides whether it moves, and a bar offers to bring it along.
      window.sessionStorage.setItem("lit-desk-follow", JSON.stringify({ ...flag, paused: true, since: Date.now(), told: false }));
    }
  } catch {
    /* no session storage: no bookmark was following */
  }
}

/**
 * Load the desk's first stage and start it (`start()` on the module). If it
 * doesn't load (offline, or an old page after a deploy) or throws as it
 * starts, `stand` puts the page back to what it is without the desk, rather
 * than keeping the narrowed column and Notebook buttons that do nothing
 * (BA29). The first stage and the shell do the same for stage two.
 * @param {() => Promise<{ start: () => unknown }>} importer
 * @returns {Promise<void>}
 */
export function loadShell(importer, stand = standDown) {
  return Promise.resolve()
    .then(importer)
    .then((m) => m.start())
    .then(
      () => {},
      (err) => {
        console.error("Study Desk: the desk didn't load", err);
        stand();
      },
    );
}

// A page whose own sync paints the dot on the account button: a reading page's first stage, and the
// desk's pages, which open the store, each start it where the browser is linked. Everywhere else the
// header's entry reads the dot from what those pages kept (BVJ, 2026-12-17).
const syncsHere = shellHere || (document.documentElement.dataset.desk === "on" && document.querySelector("[data-desk-page], [data-notebook-page], [data-sheet-page], [data-collections-page]") != null);

// The header's way into an account (the plan's step 4h): “Sign in,” or the
// account button once this browser's notebook is linked. Only where accounts
// are open in this browser (data-account, stamped before paint from
// lit-desk-account; closed for everyone until launch). The entry stays hidden,
// keeping the room of what it showed last (header-entry.js, LAST_KEY), until
// this has read which of the two to show.
if (document.documentElement.dataset.desk === "on" && document.documentElement.dataset.account === "open" && document.querySelector("[data-account-entry]")) {
  import("./desk/account/header-entry.js")
    .then((m) => m.start({ dots: !syncsHere }))
    .catch((err) => {
      console.error("Study Desk: the header’s account entry didn’t load", err);
      // The plain link still works without the script. It may be wider than the room kept: the title is fitted again.
      for (const entry of document.querySelectorAll("[data-account-entry]")) entry.setAttribute("data-account-state", "out");
      document.dispatchEvent(new CustomEvent("lit:header-tools"));
    });
}

if (shellHere) {
  // On a reading page the desk comes in two stages (Audit 3, LG3-2): the
  // Notebook's tab and a look at the notebook first, and the shell
  // (desk/shell.js) when there is something to draw or the reader asks.
  loadShell(() => import("./desk/first-stage.js"));
} else if (document.documentElement.dataset.desk === "on" && document.querySelector("[data-notebook-page]")) {
  // The notebook page (/notebook/) is not a reading surface: it has no panel
  // and its own module opens the notebook.
  import("./desk/notebook-page.js").catch((err) => {
    console.error("Study Desk: the notebook page didn't load", err);
    standDown(); // its "Loading" line gives way to the note again (BA153)
  });
} else if (document.documentElement.dataset.desk === "on" && document.querySelector("[data-desk-page]")) {
  // The desk as a page of its own (/desk/, D9): panes rather than a panel.
  import("./desk/desk-page.js").catch((err) => {
    console.error("Study Desk: the desk page didn't load", err);
    standDown(); // its "Loading" line gives way to the note again (BA153)
  });
} else if (document.documentElement.dataset.desk === "on" && document.querySelector("[data-sheet-page]")) {
  // A sheet's own address (/sheets/, 3i): shown, printed and copied, never edited.
  // The desk's styles are a download of their own there (LG8-10), asked for
  // here too so it runs beside the page's; sheet-page.js handles a failure.
  import("./desk/boot.js").catch(() => {});
  import("./desk/sheets/sheet-page.js").catch((err) => {
    console.error("Study Desk: the sheet page didn't load", err);
    standDown(); // its "Loading" line gives way to the note again (BA153)
  });
} else if (document.documentElement.dataset.desk === "on" && document.querySelector("[data-collections-page]")) {
  // The collections page (/collections/, D13): the list, and one collection.
  import("./desk/collections/collection-page.js").catch((err) => {
    console.error("Study Desk: the collections page didn't load", err);
    standDown(); // its "Loading" line gives way to the note again (BA153)
  });
} else if (document.documentElement.dataset.desk === "on" && document.querySelector(".glossary-entries")) {
  // The glossary keeps its reading column with the desk on (pages/glossary.css)
  // but has no Notebook panel while N11 is off (E124), so of the desk it takes
  // only the headings' fit, which the first stage brings where it runs.
  // Unfitted headings still read, so a failure is only logged.
  import("./desk/glossary-titles.js")
    .then((m) => m.fitGlossaryTitles())
    .catch((err) => console.error("Study Desk: the glossary's headings didn't fit", err));
}
