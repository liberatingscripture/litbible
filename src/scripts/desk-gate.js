// src/scripts/desk-gate.js
//
// The Study Desk's gate (STUDY-DESK.md, phase 1b). Layout.astro's pre-paint
// script sets <html data-desk="on"> only on a computer, every computer since
// Study's public beta (Featherboa's Phase 14). The desk loads only there, and
// only on a page with the Notebook panel (desk-frame.js: a chapter's page) or
// on one of the desk's own pages; the glossary takes its headings' fit alone.
// Everywhere else this is the whole of the desk a reader downloads: the desk
// is a dynamic import, which Vite splits into chunks of its own.

import { cantStart, readingSurface, standDown } from "./desk-frame.js";

const shellHere = document.documentElement.dataset.desk === "on" && readingSurface();
// /desk (the desk as a page) follows the reader itself, through the LIT tab last
// moved in (STUDY-DESK-FIXES.md E28; BVJ, 2026-11-06).
const deskPageHere = document.documentElement.dataset.desk === "on" && document.querySelector("[data-desk-page]") != null;

// A bookmark that moves as the reader reads follows only while the reader reads
// on in its book (STUDY-DESK.md C25). The shell loads only on a reading
// surface, so every other page (home, search, /notebook, and since E124 book
// introductions, articles and the glossary) pauses the tab's
// flag here (BA101; it ended the follow until 2026-11-04). /desk is the
// exception: its LIT tab is reading, and desk-page.js runs the same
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
        console.error("Study: the desk didn't load", err);
        stand();
      },
    );
}

// A page whose own sync paints the dot on the account button: a reading page's first stage, and the
// desk's pages, which open the store, each start it where the browser is linked. Everywhere else the
// header's entry reads the dot from what those pages kept (BVJ, 2026-12-17). Study and /sheets are the
// desk's pages here: /notebook and /collections forward to Study and run nothing.
const syncsHere = shellHere || (document.documentElement.dataset.desk === "on" && document.querySelector("[data-desk-page], [data-sheet-page]") != null);

// The header's way into an account (the plan's step 4h): “Sign in,” or the
// account button once this browser's notebook is linked. Wherever accounts
// are open on this page's address (data-account, stamped before paint;
// src/scripts/desk/account/CLAUDE.md, rule 11), Study or not: a phone or a
// tablet signs in too, to the account page's basics (BVJ, 2026-12-19). The
// entry stays hidden, keeping the room of what it showed last
// (header-entry.js, LAST_KEY), until this has said which to show.
/**
 * Shows each entry's plain link, the header's way in where nothing more is read: “Sign in” where
 * Study runs, and “Account” where it doesn't, as header.css picks by data-desk.
 */
const linkShown = () => {
  for (const entry of document.querySelectorAll("[data-account-entry]")) entry.setAttribute("data-account-state", "out");
};
if (document.documentElement.dataset.account === "open" && document.querySelector("[data-account-entry]")) {
  if (document.documentElement.dataset.desk === "on") {
    import("./desk/account/header-entry.js")
      .then((m) => m.start({ dots: !syncsHere }))
      .catch((err) => {
        console.error("Study: the header’s account entry didn’t load", err);
        // The plain link still works without the script, so it shows.
        linkShown();
      });
  } else {
    // Where Study isn't, no notebook is ever linked (only Study links one), so the
    // entry is the plain “Account,” as a phone's menu sheet has it (BVJ, 2026-12-19:
    // phones and tablets alike), without reading anything or downloading the desk.
    linkShown();
  }
}

if (shellHere) {
  // On a reading page the desk comes in two stages (Audit 3, LG3-2): the
  // Notebook's tab and a look at the notebook first, and the shell
  // (desk/shell.js) when there is something to draw or the reader asks.
  loadShell(() => import("./desk/first-stage.js"));
} else if (document.documentElement.dataset.desk === "on" && document.querySelector("[data-desk-page]")) {
  // The desk as a page of its own (/desk/, D9): panes rather than a panel.
  import("./desk/desk-page.js").catch((err) => {
    console.error("Study: the desk page didn't load", err);
    standDown(); // its "Loading" line gives way to the note again (BA153)
  });
} else if (document.documentElement.dataset.desk === "on" && document.querySelector("[data-sheet-page]")) {
  // /sheets/, for what only it hosts where Study runs: the presenter
  // view's window (sheets.astro forwards the rest to Study before this runs).
  // The desk's styles, which the presenter view's previews are drawn with, are
  // a download of their own (LG8-10), asked for here too so it runs beside
  // the page's; sheet-page.js handles a failure.
  import("./desk/boot.js").catch(() => {});
  import("./desk/sheets/sheet-page.js").catch((err) => {
    console.error("Study: the sheet page didn't load", err);
    standDown(); // its "Loading" line gives way to the note again (BA153)
  });
} else if (document.documentElement.dataset.desk === "on" && document.querySelector(".glossary-entries")) {
  // The glossary keeps its reading column with the desk on (pages/glossary.css)
  // but has no Notebook panel while N11 is off (E124), so of the desk it takes
  // only the headings' fit, which the first stage brings where it runs.
  // Unfitted headings still read, so a failure is only logged.
  import("./desk/glossary-titles.js")
    .then((m) => m.fitGlossaryTitles())
    .catch((err) => console.error("Study: the glossary's headings didn't fit", err));
} else if (document.documentElement.dataset.desk !== "on" && (document.querySelector("[data-desk-page]") || document.querySelector("[data-sheet-page]"))) {
  // Study's own pages where the pre-paint script couldn't stamp Study on: on a
  // computer, the browser refuses the site's storage, so the page says Study
  // couldn't start rather than the phone's sentence (Q388).
  cantStart();
}
