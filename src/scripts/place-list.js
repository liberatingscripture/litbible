// src/scripts/place-list.js
//
// The place's list in the line under the header (PlaceList.astro;
// SITE-FEATHERBOA.md, "Four places: the header"; HD-38 to HD-41): on a page
// in Read, Learn, or About, the place's name opens a list of the place's
// pages, the header menu's rows. It is a native <details>, so it opens and
// its links work without JavaScript. This adds what the header's menus have
// (header-menus.js), so the two behave alike:
//
// - aria-expanded on its summary, kept true to whether it is open;
// - closed by a press elsewhere, by Escape (focus back to the summary), by
//   focus leaving it, and by a choice;
// - Arrow Down or Up on the summary opens it at its first or last row, and
//   the arrows, Home, and End move among the rows;
// - one list open in the line at a time. On /about and /glossary the
//   page's own list (the contents line's [data-line-list]) shares the line,
//   and the two share a `name`, which newer browsers honor themselves; this
//   closes the other for a browser that doesn't.
//
// Shared reader code: it imports nothing, and nothing of Study's. It wires
// every [data-place-list] as the page loads; test/place-list.test.js calls
// placeList() with its own page.

/**
 * Wires one place's list.
 *
 * @param {{ list: HTMLDetailsElement, doc?: Document }} o
 * @returns {() => void} takes its listeners away (a test's next page)
 */
export function placeList({ list, doc = list.ownerDocument }) {
  const summary = list.querySelector(":scope > summary");
  const line = list.closest(".place-line") ?? list.parentElement;
  const others = [...line.querySelectorAll("details.line-list")].filter((other) => other !== list);
  const rows = () => [...list.querySelectorAll(".line-list__rows a")];
  const wiring = new AbortController();
  const { signal } = wiring;

  const sync = () => summary.setAttribute("aria-expanded", String(list.open));
  // The toggle event comes a task later, so what shuts or opens the list
  // here says so at once, as the header's menus do.
  const close = ({ focus = false } = {}) => {
    if (list.open) {
      list.open = false;
      sync();
    }
    if (focus) summary.focus();
  };
  const closeOthers = () => {
    for (const other of others) if (other.open) other.open = false;
  };
  const openAt = (which) => {
    closeOthers();
    list.open = true;
    sync();
    const all = rows();
    (which === "last" ? all[all.length - 1] : all[0])?.focus();
  };

  list.addEventListener(
    "toggle",
    () => {
      sync();
      if (list.open) closeOthers();
    },
    { signal },
  );
  // The page's own list opening closes this one, and the reverse above.
  for (const other of others) {
    other.addEventListener("toggle", () => other.open && close(), { signal });
  }

  summary.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openAt(event.key === "ArrowUp" ? "last" : "first");
      } else if (event.key === "Escape" && list.open) {
        event.preventDefault();
        close({ focus: true });
      }
    },
    { signal },
  );

  list.querySelector(".line-list__panel")?.addEventListener(
    "keydown",
    (event) => {
      const all = rows();
      const at = all.indexOf(doc.activeElement);
      let next = null;
      if (event.key === "ArrowDown") next = all[(at + 1) % all.length];
      else if (event.key === "ArrowUp") next = all[(at - 1 + all.length) % all.length];
      else if (event.key === "Home") next = all[0];
      else if (event.key === "End") next = all[all.length - 1];
      else if (event.key === "Escape") {
        event.preventDefault();
        close({ focus: true });
        return;
      }
      if (next) {
        event.preventDefault();
        next.focus();
      }
    },
    { signal },
  );

  // Tab out of the list, or anywhere else focus goes, closes it.
  list.addEventListener(
    "focusout",
    (event) => {
      if (list.open && event.relatedTarget && !list.contains(event.relatedTarget)) close();
    },
    { signal },
  );

  // A press elsewhere closes it, as the contents line's own list closes.
  doc.addEventListener(
    "pointerdown",
    (event) => {
      if (list.open && !list.contains(event.target)) close();
    },
    { signal },
  );

  // A page chosen closes it; the link itself goes there.
  list.addEventListener(
    "click",
    (event) => {
      if (event.target.closest?.(".line-list__rows a")) close();
    },
    { signal },
  );

  sync();
  return () => wiring.abort();
}

if (typeof document !== "undefined") {
  for (const list of document.querySelectorAll("[data-place-list]")) placeList({ list });
}
