// src/scripts/greek-commands.js
//
// The Greek search commands window (STUDY-DESK.md, "Order of work", 2a, and E5).
// One small window builds a search from menus (greek-builder.js: a card for each
// word, each offering only what that word takes), lists every command a Greek
// search understands, and offers example searches; clicking a command puts it
// into the search field it was opened from, at the cursor. The commands, their
// words and the examples are greek-query.mjs's COMMANDS and EXAMPLES, so what
// the window teaches and what a query accepts are one list. The builder and the
// field are one search: the field is the record, and the builder reads it.
//
// It is a float-window.js window, so it stays open while the reader types or
// clicks elsewhere. It closes on its ×, on Escape inside it (focus goes back
// to the field), and when the page is left.
//
// Where it sits: beside the field if there is room to its right, else against
// the window's right edge (clear of Study's dock). A reader who drags it keeps it there for the visit
// (sessionStorage), and the first time the reader picks "Greek" as the search
// type on /search it opens by itself, once (localStorage, no focus taken).
//
// Nothing here is loaded for a reader without the Study Desk: the
// three search surfaces only call it when the Greek is being searched.

import { createFloatWindow } from "./float-window.js";
import { COMMANDS, EXAMPLES } from "../lib/greek-query.mjs";
import { editSpan, insertAtCursor } from "../lib/greek-commands-ui.mjs";
import { hasGreek } from "../lib/greek-search.mjs";
import { dockWidth } from "./desk-frame.js";
import { isGreekQuery, setPickedMode } from "./search-core.js";
import { exampleList } from "./search-greek.js";
import { createGreekBuilder } from "./greek-builder.js";

const POS_KEY = "lit-greek-commands-pos";
const SEEN_KEY = "lit-greek-commands";

const GAP = 16;
const EDGE = 8;
// The window's height: no taller than the stylesheet's cap, and no shorter
// than enough to show the builder and a few commands.
const MAX_HEIGHT = 620;
const MIN_HEIGHT = 280;

/** The open window: { win, field, typeSelect, status, builder, more }, or null. */
let current = null;

/* ── What is kept ──────────────────────────────────────────────────── */

function readPos() {
  try {
    const v = JSON.parse(sessionStorage.getItem(POS_KEY) ?? "null");
    return v && Number.isFinite(v.left) && Number.isFinite(v.top) ? v : null;
  } catch (_) {
    return null;
  }
}

function savePos(at) {
  try { sessionStorage.setItem(POS_KEY, JSON.stringify({ left: Math.round(at.left), top: Math.round(at.top) })); } catch (_) {}
}

function hasBeenSeen() {
  try { return localStorage.getItem(SEEN_KEY) === "seen"; } catch (_) { return false; }
}

function markSeen() {
  try { localStorage.setItem(SEEN_KEY, "seen"); } catch (_) {}
}

/* ── Small builders ────────────────────────────────────────────────── */

function make(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

/* ── Putting a command in the field ───────────────────────────────── */

function announce(text) {
  if (!current) return;
  current.status.textContent = "";
  // A moment later, so a screen reader hears it again for the same words.
  window.setTimeout(() => { if (current) current.status.textContent = text; }, 30);
}

/** One full stop at the end of a spoken phrase, never two. */
function sentence(s) {
  return /\.$/.test(s) ? s : `${s}.`;
}

/**
 * Make the field's text `value` as typing would (BA147): select what changed
 * and insert over it with execCommand, which keeps the field's undo (setting
 * `value` empties it) and fires `input` itself. Only in a field that has
 * focus, since that is where execCommand types; false where it can't, and
 * the caller sets the value as before.
 */
function typeInto(field, value) {
  if (document.activeElement !== field || typeof document.execCommand !== "function") return false;
  const { start, end, text } = editSpan(field.value, value);
  let typed = false;
  try {
    field.setSelectionRange(start, end);
    typed = document.execCommand("insertText", false, text);
  } catch (_) {
    typed = false;
  }
  return typed && field.value === value;
}

/**
 * Add `text` at the field's cursor; a mouse press keeps focus in the field.
 * `name` is what a screen reader hears it as (a command's meaning); without
 * one it hears the text itself, as the builder's query.
 */
function insert(text, { byMouse = false, name = null } = {}) {
  if (!current) return;
  const { field } = current;
  // Its field is gone (a /desk pane closed or redrawn): so is the window (BA114).
  if (!field.isConnected) {
    closeGreekCommands("field");
    return;
  }
  // Clicked while typing in one of the builder's word boxes, it goes there (E162).
  if (current.builder.insertHere(text)) {
    announce(`Added: ${sentence(name ?? text.trim())}`);
    return;
  }
  const start = field.selectionStart ?? field.value.length;
  const end = field.selectionEnd ?? start;
  const { value, caret } = insertAtCursor(field.value, start, end, text);
  if (byMouse) field.focus({ preventScroll: true });
  // Pressed by keyboard inside the window, the field hasn't focus, and moving
  // it there and back would be heard twice: the value is set as before.
  const typed = typeInto(field, value);
  if (!typed) field.value = value;
  try { field.setSelectionRange(caret, caret); } catch (_) {}
  if (!typed) field.dispatchEvent(new Event("input", { bubbles: true }));
  announce(`Added: ${sentence(name ?? text.trim())}`);
}

/**
 * Make the field's whole text `text` as the builder's choices do: typed when the
 * field has focus (Ctrl+Z still works), set otherwise. A search that is not
 * plainly Greek turns the page's search to the Greek, where it can, as an
 * example is: a builder search is one. False when the field is gone (the
 * window closes with it).
 */
function putSearch(text, { byMouse = false } = {}) {
  if (!current) return false;
  const { field, typeSelect } = current;
  if (!field.isConnected) {
    closeGreekCommands("field");
    return false;
  }
  if (text && typeSelect && typeSelect.value !== "greek" && !isGreekQuery(text)) {
    setPickedMode(typeSelect, "greek");
    typeSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }
  if (byMouse) field.focus({ preventScroll: true });
  const typed = typeInto(field, text);
  if (!typed) field.value = text;
  try { field.setSelectionRange(text.length, text.length); } catch (_) {}
  if (!typed) field.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}

/** Put an example in the field and run it (in the Greek, where the page's search says which it is in). */
function runExample(query) {
  if (!current) return;
  const { field, typeSelect } = current;
  if (typeSelect && typeSelect.value !== "greek") {
    setPickedMode(typeSelect, "greek");
    typeSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }
  field.focus({ preventScroll: true });
  const typed = typeInto(field, query);
  if (!typed) field.value = query;
  try { field.setSelectionRange(query.length, query.length); } catch (_) {}
  if (!typed) field.dispatchEvent(new Event("input", { bubbles: true }));
}

/* ── The window's contents ────────────────────────────────────────── */

function buildCommand(item) {
  const code = make("span", "greek-cmd__code");
  code.append(item.code);
  if (item.greek) code.lang = "grc";
  if (item.word) code.append(make("span", "greek-cmd__word", `“${item.word}”`));
  const means = make("span", "greek-cmd__means", item.means);
  if (item.note) means.append(make("span", "greek-cmd__note", item.note));

  // An item with nothing to insert is shown, not a button.
  if (!item.insert) {
    const row = make("div", "greek-cmd");
    row.append(code, means);
    return row;
  }
  const b = make("button", "greek-cmd");
  b.type = "button";
  b.dataset.insert = item.insert;
  if (item.filter) b.dataset.filter = item.filter;
  b.dataset.name = item.means;
  b.append(code, means);
  b.addEventListener("mousedown", (e) => e.preventDefault());
  b.addEventListener("click", (e) => insert(item.insert, { byMouse: e.detail > 0, name: item.means }));
  return b;
}

function fillBody(body, builder) {
  body.append(builder.el);
  // The list the builder is made from, for typing the notation by hand: kept
  // under one heading so the window opens short.
  const more = make("details", "greek-cmds__more");
  more.append(make("summary", "greek-cmds__summary", "Examples and all commands"));
  more.append(make("p", "greek-cmds__lead", "Select a command to add it where your cursor is. Each has a word you can type instead. This stays open while you type."));
  more.append(make("h3", "greek-cmds__heading", "Try one"), exampleList(EXAMPLES, runExample));
  for (const group of COMMANDS) {
    more.append(make("h3", "greek-cmds__heading", group.title));
    const ul = make("ul", "greek-cmds__list");
    for (const item of group.items) {
      const li = make("li");
      li.append(buildCommand(item));
      ul.append(li);
    }
    more.append(ul);
  }
  body.append(more);
  return more;
}

/** Scroll the button for a filter (by its word or its name) into view and mark it. */
function showTarget(filter, { focus = true } = {}) {
  if (!current || !filter) return;
  const root = current.win.el;
  const btn = Array.from(root.querySelectorAll("button.greek-cmd")).find(
    (b) => b.dataset.filter === filter || b.dataset.name === filter,
  );
  if (!btn) return;
  if (current.more) current.more.open = true;
  root.querySelector(".greek-cmd.is-target")?.classList.remove("is-target");
  btn.classList.add("is-target");
  btn.scrollIntoView({ block: "center" });
  if (focus) btn.focus({ preventScroll: true });
}

/* ── Where it sits ─────────────────────────────────────────────────── */

function place(el, room) {
  if (!current) return;
  const saved = readPos();
  if (saved) {
    el.style.left = `${saved.left}px`;
    el.style.top = `${saved.top}px`;
    return;
  }
  const w = el.offsetWidth || 340;
  const box = (current.field.closest("form") ?? current.field).getBoundingClientRect();
  // The room Study's dock keeps for itself, when it is open, is not ours.
  const dock = dockWidth();
  const right = dock ? innerWidth - dock : innerWidth;
  let left = box.right + GAP;
  let top = box.top;
  // No room beside the field: against the right edge. At the header's foot when
  // that clears the field itself (BVJ, 2026-11-04), so the field and the
  // builder show together without scrolling; below the field when it doesn't.
  if (left + w > right - EDGE || left < EDGE) {
    left = right - w - GAP;
    const clear = left >= current.field.getBoundingClientRect().right + GAP;
    top = clear ? room.top + EDGE : box.bottom + 10;
  }
  top = Math.max(room.top + EDGE, top);
  el.style.left = `${left}px`;
  el.style.top = `${top}px`;
  // Shorter rather than higher: a window pushed up to fit would cover the
  // field it serves. It scrolls inside itself instead, down to a floor.
  const rest = room.bottom - top - EDGE;
  if (rest >= MIN_HEIGHT) el.style.setProperty("--window-most", `${Math.min(rest, MAX_HEIGHT)}px`);
  else el.style.removeProperty("--window-most");
}

/* ── Opening and closing ───────────────────────────────────────────── */

const onPageHide = () => closeGreekCommands("page");

/**
 * Open the window for a search field.
 * @param {{ field: HTMLInputElement,
 *   focus?: boolean, filter?: string | null, typeSelect?: HTMLSelectElement | null,
 *   remember?: boolean }} options
 *   `focus: false` leaves focus where it is (the
 *   window opened by itself). `filter` is a parsing word (or name) to scroll
 *   to and mark, which an error points to. `typeSelect` is the page's search
 *   type menu, which an example sets to "greek". `remember: false` opens it
 *   without marking it seen (the tour's showing of it leaves no trace).
 */
export function openGreekCommands({ field, focus = true, filter = null, typeSelect = null, remember = true }) {
  if (!field) return;
  if (remember) markSeen();
  if (current) {
    // Already up: it follows the field that asked, and points at the filter.
    const moved = current.field !== field;
    current.field = field;
    current.typeSelect = typeSelect;
    current.builder.follow(field);
    if (moved) current.win.reposition();
    if (filter) showTarget(filter, { focus });
    else if (focus) current.win.title.focus({ preventScroll: true });
    return;
  }

  const win = createFloatWindow({
    heading: "Greek search",
    title: "Build a search",
    className: "greek-cmds",
    // A click in it never closes the Notebook when that floats, nor the tray.
    attrs: { "data-desk-dock": "", "data-greek-commands": "" },
    place,
    onMoved: savePos,
    onClose: (reason) => {
      const was = current;
      current = null;
      was?.builder.destroy();
      window.removeEventListener("pagehide", onPageHide);
      if (reason === "close" && was?.field.isConnected) was.field.focus({ preventScroll: true });
    },
  });

  const lead = make("p", "greek-cmds__lead", "Choose here and your search field shows the command it makes. Type in the field and this follows. They are always the same search.");
  const status = make("p", "sr-only");
  status.setAttribute("role", "status");
  win.body.before(lead);
  const builder = createGreekBuilder({ put: putSearch, announce });
  const more = fillBody(win.body, builder);
  win.body.append(status);

  current = { win, field, typeSelect, status, builder, more };
  builder.follow(field);
  window.addEventListener("pagehide", onPageHide);
  win.show({ focus: focus && !filter });
  if (filter) showTarget(filter, { focus });
}

/** How long the first opening's ring shows: its three pulses (6 × --dur-large), then a moment held. */
export const HELLO_MS = 2400;

/**
 * Open the window the first time only (the reader chose "Greek" under the field
 * on /search), without taking focus. Later calls do nothing.
 *
 * Opened by itself, it is easy to miss while the eyes are on the field, so the
 * window and `link` (the page's "Build a search…", the way back to it) pulse a
 * green ring together for a moment (BVJ, 2026-12-08, E282). Nothing else
 * changes: focus stays put and nothing is blocked. A press in the window, or
 * focus moving into it, ends the ring early. A screen reader hears it once
 * (OPENED_SAID), since no page can tell who uses one; with a link, the
 * sentence says the link goes there (a press on it while the window is open
 * focuses the window's title).
 *
 * @param {Parameters<typeof openGreekCommands>[0] & { link?: HTMLElement | null }} options
 */
export function openGreekCommandsOnce({ link = null, ...options }) {
  if (hasBeenSeen() || current) return;
  openGreekCommands({ ...options, focus: false });
  if (!current) return;
  hello(current.win.el, link);
  say(link ? `${OPENED_SAID} ${LINK_SAID}` : OPENED_SAID);
}

let live = null;

/**
 * Say a sentence outside the window, through a live region put in the page
 * before its words come (panel-pieces.js's `say` does the same; it isn't
 * imported, since it brings lit-panel.js and its page listeners with it).
 */
function say(text) {
  if (!live || !live.isConnected) {
    live = make("div", "sr-only");
    live.setAttribute("role", "status");
    document.body.append(live);
  }
  live.textContent = "";
  window.setTimeout(() => { if (live) live.textContent = text; }, 50);
}

/** What a screen reader hears as the window opens by itself, and how to reach it. */
export const OPENED_SAID = "The “Build a search” window opened beside the search field.";
export const LINK_SAID = "“Build a search…” takes you to it.";

/** The ring on the window and its link, until HELLO_MS passes or the reader turns to it. */
function hello(win, link) {
  const marked = [win, link].filter(Boolean);
  for (const el of marked) el.classList.add("greek-hello");
  let timer = 0;
  const end = () => {
    clearTimeout(timer);
    for (const el of marked) el.classList.remove("greek-hello");
    win.removeEventListener("pointerdown", end);
    win.removeEventListener("focusin", end);
  };
  timer = setTimeout(end, HELLO_MS);
  win.addEventListener("pointerdown", end);
  win.addEventListener("focusin", end);
}

/** Close the window (for the reason given: "close", "page", "field"). */
export function closeGreekCommands(reason = "page") {
  current?.win.close(reason);
}

/** Whether the window is open for this field. */
export function greekCommandsOpenFor(field) {
  return Boolean(current && current.field === field);
}
