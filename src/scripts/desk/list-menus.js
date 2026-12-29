// src/scripts/desk/list-menus.js
//
// The menus over a list of what is kept: Kind ▾, Color ▾, and Label ▾, each a
// menu of its choices with their counts (NB-03), and the order, "Sort by:
// Book ▾" or "Sort by: Newest ▾" (BDR's E238, BVJ 2026-12-01: "sort and filter
// options like the apps have"; Q414; a collection's words since E323). The Notebook place's filter row
// (notebook-list.js) and a chapter's Notes (tab-mine.js) both draw them here,
// so the two say the same words and name their buttons alike. What each menu
// offers and counts is desk-list-filters.mjs's; what a pick does is the
// caller's (`onPick`), after the menu has closed. The menus are button-menu.js's.

import { icon } from "../../lib/icons.mjs";
import { menuWords } from "../../lib/desk-list-filters.mjs";
import { SORTS, sortOf } from "../../lib/desk-notebook.mjs";
import { openButtonMenu } from "./button-menu.js";
import { make } from "./dom.js";

/**
 * A menu's button: `key` names what it sets (a filter's key, "kind", "color"
 * or "labelId", or "sort"), `name` its word ("Kind"). `onPress(button)` opens
 * its menu.
 */
export function listMenuButton(key, name, onPress) {
  const b = make("button", "kit-btn kit-btn--plain desk-nb__menu");
  b.type = "button";
  if (key === "sort") b.dataset.sort = "";
  else b.dataset.filter = key;
  b.dataset.name = name;
  b.setAttribute("aria-haspopup", "menu");
  b.setAttribute("aria-expanded", "false");
  b.addEventListener("click", () => onPress(b));
  return b;
}

function wordsOn(b, words) {
  b.replaceChildren(make("span", null, words));
  b.insertAdjacentHTML("beforeend", icon("down", { size: 16 }));
}

/**
 * A filter's button says its name while it chooses nothing, else the choice
 * in force ("Notes"), and is named "Kind: Notes" while one is.
 */
export function drawFilterButton(b, choices, value) {
  const words = menuWords(b.dataset.name, choices, value);
  wordsOn(b, words);
  if (value) b.setAttribute("aria-label", `${b.dataset.name}: ${words}`);
  else b.removeAttribute("aria-label");
}

/**
 * The order's button says its name and the order in force, "Sort by: Book"
 * (E323), never the order alone: "Book ▾" beside Kind ▾ would read as a
 * filter by book. It is named the same.
 */
export function drawSortButton(b, sort) {
  const words = `${b.dataset.name}: ${sortOf(sort).label}`;
  wordsOn(b, words);
  b.setAttribute("aria-label", words);
}

/** The order's choices, as a filter's are given (`{ value, label }`). */
export const sortChoices = () => SORTS.map((s) => ({ value: s.value, label: s.label }));

/**
 * Open a button's menu of choices (`{ value, label, count? }`, a null value
 * for All), the one in force checked, which focus starts on. `onPick(value)`
 * hears the choice (null for All); `onClose(close)` is button-menu.js's.
 * `command` (`{ label, popup?, run }`) is one line more, under a hairline
 * after the choices: something to do rather than a choice, as the Notebook
 * place's Label ▾ ends in "Manage labels…". With no choices it stands alone.
 * Returns the menu's handle (`{ close(refocus) }`).
 */
export function openListMenu({ button, id, choices, value, command = null, onPick, onClose }) {
  const items = choices.map((c) => ({ label: c.label, type: c.value ?? "", checked: (c.value ?? null) === (value ?? null), count: c.count }));
  // The command is its own type, so no choice's value can be taken for it.
  if (command) items.push({ label: command.label, type: command, apart: choices.length > 0, popup: command.popup });
  return openButtonMenu({
    button,
    id,
    label: button.dataset.name,
    items,
    onPick: (type) => (command && type === command ? command.run() : onPick(type || null)),
    onClose,
  });
}
