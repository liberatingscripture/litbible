// src/scripts/desk/print-menu.js
//
// The Print menu (STUDY-DESK-FIXES.md, E16), one piece of code for Study (a LIT
// tab's More, since Phase 9c) and the Notebook's title menu: a chapter to print, picked in the same
// passage field the panes use, then the three prints (the chapter plainly,
// with my notes, with room to write). The picker starts at `start()` each
// time the menu opens and changes only what is printed; it never moves a pane
// or the page. What each choice does for the chapter picked is
// `printMenuState` (src/lib/desk-print-notes.mjs, pure and tested):
//   - a chapter other than this page's opens its Chapter View address in a new
//     tab with `?print=<kind>`, which prints itself (print-link.js) for the
//     one-time mark a press leaves;
//   - this page's own chapter (`here`, the Notebook beside a chapter) prints in
//     place with `inPlace`, as the Notebook's buttons always did. `here` may
//     be a function, asked each time the menu draws: beside a chapter that has
//     read on, the page prints in place only while its own chapter is the one
//     in view, since a plain print is of the chapter in view (read-on.js);
//   - in Read View (`book`) there is no picker: the menu prints the book on
//     the page, in place.
// The host owns the button that opens it and the closing (Escape, focus); the
// menu is `el`, `open()` fills it for a fresh look, `focusTarget()` says where
// focus belongs once it is shown.

import { PRINT_ASK_KEY, printAsk, printMenuState } from "../../lib/desk-print-notes.mjs";
import { createPassageBar } from "./passage-bar.js";

/**
 * @param {{ id: string,
 *   start?: (() => { bookKey: string, chapter: number } | null) | null,
 *   drafts?: Record<string, number[]>,
 *   notebook?: boolean,
 *   here?: { bookKey: string, chapter: number } | null
 *     | (() => ({ bookKey: string, chapter: number } | null)),
 *   book?: string | null,
 *   inPlace?: { plain?: () => unknown, notes?: () => unknown, room?: () => unknown } | null,
 *   onChoose?: (() => void) | null }} options
 *   `id` keeps the picker's ids apart from other menus'. `onChoose` runs when
 *   a print is chosen, so the host can close the menu.
 * @returns {{ el: HTMLElement, open: () => void, focusTarget: () => HTMLElement }}
 */
export function createPrintMenu({
  id,
  start = null,
  drafts = {},
  notebook = true,
  here = null,
  book = null,
  inPlace = null,
  onChoose = null,
}) {
  const el = document.createElement("div");
  el.className = "desk-print-menu";
  const hereNow = () => (typeof here === "function" ? here() : here);

  let chosen = null;
  const bar = book
    ? null
    : createPassageBar({
        id: `print-${id}`,
        set: (p) => {
          chosen = p;
          bar.update(p);
          render();
        },
      });
  if (bar) {
    // The bar is a search landmark among the panes; here it is a choice of chapter.
    bar.el.removeAttribute("role");
    bar.el.setAttribute("role", "group");
    bar.el.setAttribute("aria-label", "Chapter to print");
    bar.el.classList.add("desk-print-menu__picker");
    bar.el.querySelector(".desk-passage__field").placeholder = "John 3";
    el.append(bar.el);
  }

  const message = document.createElement("p");
  message.className = "desk-print-menu__message";
  message.setAttribute("role", "status");
  const choices = document.createElement("div");
  choices.className = "desk-print-menu__choices";
  const note = document.createElement("p");
  note.className = "desk-print-menu__note";
  el.append(message, choices, note);

  // `a` where a choice is an address, `button` where it prints in place only.
  // An address opens a new tab unless this page prints it in place (`render`).
  const items = ["plain", "notes", "room"].map((kind) => {
    const item = document.createElement(book ? "button" : "a");
    if (book) item.type = "button";
    else item.rel = "noopener";
    item.dataset.print = kind;
    item.addEventListener("click", (e) => {
      const c = state.choices.find((x) => x.kind === kind);
      if (!c || c.state !== "on") {
        e.preventDefault();
        return;
      }
      const run = c.inPlace ? inPlace?.[kind] : null;
      if (c.inPlace && !run) {
        // Nothing to print in place (the page can't): keep the reader here.
        e.preventDefault();
        return;
      }
      if (run) {
        e.preventDefault();
        onChoose?.();
        Promise.resolve()
          .then(run)
          .catch((err) => console.error("Study Desk: the chapter didn't print", err));
      } else {
        markAsk(item);
        onChoose?.();
      }
    });
    // A middle press opens the new tab with no click.
    item.addEventListener("auxclick", (e) => {
      if (e.button === 1 && item.getAttribute("aria-disabled") !== "true") markAsk(item);
    });
    choices.append(item);
    return item;
  });

  let state = { message: null, choices: [] };

  function markAsk(item) {
    const href = item.getAttribute("href");
    if (!href) return;
    try {
      localStorage.setItem(PRINT_ASK_KEY, printAsk(href, Date.now()));
    } catch (_) {}
  }

  function render() {
    const at = hereNow();
    state = printMenuState({ passage: chosen, drafts, notebook, here: at, book });
    note.textContent = book
      ? "Prints this book from this page."
      : at
        ? "This page’s chapter prints here. Another opens in a new tab, ready to print."
        : "Each opens the chapter in a new tab, ready to print.";
    message.hidden = !state.message;
    message.textContent = state.message ?? "";
    for (const item of items) {
      const c = state.choices.find((x) => x.kind === item.dataset.print);
      item.textContent = c.label;
      item.hidden = c.state === "hidden";
      item.setAttribute("aria-disabled", String(c.state === "off"));
      if (c.href) item.setAttribute("href", c.href);
      else if (!book) item.removeAttribute("href");
      // This page's chapter prints here, so its choices name no new tab and
      // carry no target a new-tab mark would read (E136); a middle click
      // still opens the tab, ready to print.
      if (!book) {
        if (c.inPlace) item.removeAttribute("target");
        else item.target = "_blank";
      }
    }
  }

  function open() {
    chosen = book ? null : start?.() ?? null;
    bar?.update(chosen);
    render();
  }

  function focusTarget() {
    const first = items.find((i) => !i.hidden && i.getAttribute("aria-disabled") !== "true");
    return first ?? bar?.el.querySelector(".desk-passage__field") ?? el;
  }

  render();
  return { el, open, focusTarget };
}
