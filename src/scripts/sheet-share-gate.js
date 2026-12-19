// src/scripts/sheet-share-gate.js
//
// A shared sheet's link opened where the Study Desk doesn't run (STUDY-DESK.md,
// S8; decision 4, computers only for now). The inline script on /sheets/ has
// already moved the link's fragment into this tab's history entry
// (history.state.litSharedSheet). Where the desk is on, every computer since
// Study's public beta (Featherboa's Phase 14), sheets.astro's head script has
// sent the sheet to Study's shared place (shared-sheet.js), and this does
// nothing. Anywhere else (a phone or tablet, or a computer where the stamp
// couldn't go on, its storage blocked) it shows the sheet to read, present,
// print and share, and nothing that saves (BVJ, 2026-11-08, Audit 6 NB6-8): a
// dynamic import of sheet-page.js's `showSharedOnPhone`, made only here, for
// a shared link, so no other page a phone opens downloads any of the desk. If
// that import fails (offline, an old page after a deploy), it says so and
// offers the link to copy (a button, since the address bar no longer shows
// it), rebuilt from the history entry, so the fragment still never reaches a
// server. The preview's computer branch, a link that switched the preview on,
// went with the switch.
//
// The apps show a reader's own sheet in this viewer too, marked by `?own`
// before the fragment (STUDY-DESK-FOR-THE-APPS.md, 2026-12-01; BVJ,
// 2026-12-02), which this alone reads: the viewer's line is then its own.
// The mark is the address's and never the share's, and no link made here or
// in the viewer keeps it.

import { viewerSupported } from "../lib/sheet-viewer-floor.mjs";

const OFFLINE = "The sheet couldn’t load. Check your connection and reload the page, or copy the link to open it later.";
const TOO_OLD = "This browser is too old to open a shared sheet. Update it, or copy the link and open it on a computer.";

const shared = history.state?.litSharedSheet;
const box = document.querySelector("[data-sheet-page]");

if (typeof shared === "string" && shared && box && document.documentElement.dataset.desk !== "on") {
  const link = `${location.origin}${location.pathname}#${shared}`;
  const own = new URLSearchParams(location.search).has("own");
  const off = box.querySelector(".sheets-page__off");
  const p = document.createElement("p");
  p.className = "sheets-page__off";
  const title = box.querySelector(".sheets-page__title");
  if (title) title.textContent = own ? "Your sheet" : "A shared sheet";

  p.textContent = "Loading the sheet…";
  off?.replaceWith(p);
  if (!viewerSupported()) {
    couldNotLoad(TOO_OLD);
  } else {
    import("./desk/sheets/sheet-page.js")
      .then((page) => page.showSharedOnPhone(box, shared, { own }))
      .catch((err) => {
        console.error("The shared sheet couldn't load", err);
        couldNotLoad(viewerSupported() ? OFFLINE : TOO_OLD);
      });
  }

  /** The phone's way out when the sheet's code didn't load: reload or update, or take the link elsewhere. */
  function couldNotLoad(why) {
    p.textContent = why;
    // The kit's filled button (Featherboa's Phase 11f; SH-45): the one
    // thing left to do here. kit.css comes with the site, so it needs none
    // of the desk's styles.
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "kit-btn kit-btn--filled sheets-page__copy-link";
    copy.textContent = "Copy link";
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(link);
        status.textContent = " Copied.";
      } catch (_) {
        status.textContent = " Your browser didn’t allow the copy. Open the message that held this link again instead.";
      }
    });
    const row = document.createElement("p");
    row.append(copy, status);
    p.after(row);
  }
}
