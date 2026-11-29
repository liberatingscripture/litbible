// src/scripts/desk/command-row.js
//
// /desk's row of worded commands under the header (E68; STUDY-DESK-FIXES.md,
// 2026-11-10), where a first look at the page finds them: "Panes 1 2 3"
// (pane-count.js, which desk-page.js hands in; Featherboa's Phase 9c moves it
// to the title row), New sheet…, New collection…, Print… and Help. NN/g
// found hidden commands used far less, and more slowly, than visible ones.
// The title menu keeps the rest (Display options, Full screen, the notebook
// page, the tour, feedback).
//
// Add pane and Layout… went in Featherboa's Phase 9b: the pane count replaces
// both (SITE-FEATHERBOA.md, "What goes from today's desk"). Sheets and
// collections are places of their own now, not panes (ST-65), so until
// Phase 9d draws them inside Study, New sheet… opens the Sheets page at its
// template chooser (`/sheets/?new`) and New collection… the Collections
// page, each in a new tab, as every way off the desk opens (E176).
//
// - `row` the element the commands go in (desk-page.js puts it above the
//   panes); the Print window hangs from it too.
// - `count` the pane count's element, put first, or null.
// - `printWindow`: `{ open(), close({ focus }) }`.
//
// Returns `{ el, printButton, hang(win, button) }`.

import { HELP_HREF } from "../../lib/desk-first-use.mjs";
import { el } from "./dom.js";
import { newTabMark } from "./glyphs.js";

// The least height a window under the row is cut to (fitBelow).
const MIN_ROOM = 160;

export function createCommandRow({ row, count = null, printWindow }) {
  row.classList.add("desk-cmdrow");
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "Study commands");

  const command = (label, tag = "button") => {
    const b = el(tag, "desk-cmdrow__btn");
    if (tag === "button") b.type = "button";
    b.append(el("span", "desk-cmdrow__label", label));
    return b;
  };
  // A command that leaves the desk opens beside it (E176).
  const away = (label, href) => {
    const a = command(label, "a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.append(newTabMark(), el("span", "sr-only", " (opens in a new tab)"));
    return a;
  };

  const newSheet = away("New sheet…", "/sheets/?new");
  const newCollection = away("New collection…", "/collections/");
  const printButton = command("Print…");
  printButton.setAttribute("aria-haspopup", "dialog");
  const help = away("Help", HELP_HREF);

  row.append(...(count ? [count] : []), newSheet, newCollection, printButton, help);

  /** A window opened from a command hangs under it, inside the window's width and height. */
  function hang(win, button) {
    const rowBox = row.getBoundingClientRect();
    const at = button.getBoundingClientRect().left - rowBox.left;
    const room = Math.max(0, document.documentElement.clientWidth - 16 - rowBox.left - win.offsetWidth);
    win.style.left = `${Math.max(0, Math.min(at, room))}px`;
    fitBelow(win);
  }

  /**
   * A window hanging from the row stops 8px above the window's foot and
   * scrolls inside itself past that (`overflow-y: auto` in desk.css), so it
   * never runs off the screen in a short window or at a large text size.
   * Kept at least `MIN_ROOM` tall, for a page scrolled so far that the row is
   * near the foot.
   */
  function fitBelow(win) {
    win.style.maxHeight = "";
    const room = Math.floor(window.innerHeight - win.getBoundingClientRect().top - 8);
    if (win.offsetHeight > room) win.style.maxHeight = `${Math.max(MIN_ROOM, room)}px`;
  }

  printButton.addEventListener("click", () => printWindow.open());

  return { el: row, printButton, hang };
}
