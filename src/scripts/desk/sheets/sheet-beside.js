// src/scripts/desk/sheets/sheet-beside.js
//
// Another sheet beside a sheet (Featherboa's Phase 11e; SITE-FEATHERBOA.md,
// "What each place shows beside it": "Another sheet is there to copy from";
// ST-39, ST-67): the Sheet tab in a sheet's place. **It copies and changes
// nothing**: the other sheet is edited in its own place, which its first line
// links to, so a sheet is never edited in two panes at once.
//
// - **Its first line** (queue Q366): "A sheet to copy from" over
//   "Open “Echo study”," the other sheet's place (a plain click opens it in
//   this tab, `openSheet`; a modified one, a new tab).
// - **Its rows are the other sheet's parts, in its order**, drawn as the
//   Notebook's rows, each cut to three lines: a passage's words as its card
//   reads them (the part of the verse a quote names), a text part's heading
//   run in before its words, a question's words, and an empty part's prompt
//   (or "No words yet."). Under each, the small line names it as the page
//   does (the passage's reference, the part's kind, Leader only). A space to
//   write, a key terms box, and a page break are their small line alone. A
//   part of a type this version doesn't know shows but can't be chosen.
// - **Choosing, the foot bar, and a drag are the Collection tab's**
//   (offer-rows.js): what is chosen goes on after the part chosen on the
//   page, or where a drop's green line shows, made by the editor over the
//   sheet as saved (`putParts`, sheet-editor.js), so one Ctrl+Z takes it
//   back. The parts are `sheetParts`' (desk-sheet-from-sheet.mjs): whole,
//   under new ids, in the other sheet's order; one already on the sheet word
//   for word goes on again and the bar says so (E302), and a second key
//   terms box never goes on.
// - **It never takes a node out of the page while the reader types** (SH-39,
//   sheets/CLAUDE.md): it hears only changes to sheets, and only those that
//   name its own (the place's sheet saves as the reader types), and a draw
//   that finds the same parts changes only the rows whose part changed.

import { cleanSheetText, MODULE_TYPES } from "../../../lib/desk-sheet-format.mjs";
import { fromSheetNone, fromSheetSaid, sheetParts } from "../../../lib/desk-sheet-from-sheet.mjs";
import { htmlToText } from "../../../lib/desk-sheet-lit.mjs";
import { passageLabel, sheetName } from "../../../lib/desk-sheet-passages.mjs";
import { canEdit } from "../../../lib/desk-records.mjs";
import { follow, make, setWords } from "../dom.js";
import { showNotice } from "../undo-bar.js";
import { offerRows, passageReader, rowShell, smallLine, versesOf } from "./offer-rows.js";
import { promptOf } from "./part-cards.js";
import { TYPE_NAMES, headingOf } from "./sheet-cards.js";
import { sheetHref } from "./sheet-link.js";

/** How long a change to the other sheet waits before the tab is drawn again, so a burst draws once. */
const REDRAW_MS = 60;

/** The tab's first line (queue Q366). */
export const LEDE = "A sheet to copy from";

/** What a part with no words of its own shows where it has no prompt. */
export const NO_WORDS = "No words yet.";

/** What the tab says in place of rows. */
export const GONE = "This sheet isn’t in your Notebook anymore.";
export const SELF = "This is the sheet you’re editing.";
export const NEWER = "This sheet was made with a newer version of Study, so its parts can’t be copied here.";
export const EMPTY = "This sheet has no parts yet.";

/** "1 blank" or "3 blanks". */
const blanksWords = (n) => (n === 1 ? "1 blank" : `${n} blanks`);

/** What a part's small line says after its reference: its kind, then what the page's controls line shows of it. */
export function partKind(m) {
  const bits = [TYPE_NAMES[m.type] ?? "Part"];
  if (m.type === "passage" && Array.isArray(m.blanks) && m.blanks.length) bits.push(blanksWords(m.blanks.length));
  if (m.type === "space" && Number.isInteger(m.lines)) bits.push(m.lines === 1 ? "1 line" : `${m.lines} lines`);
  if (m.leaderOnly === true && m.type !== "pageBreak") bits.push("Leader only");
  return bits.join(" · ");
}

/**
 * The Sheet tab beside a sheet.
 *
 * @param {{ store: object | null, paneId?: string, getSheet: () => string | null,
 *   sheetHere?: () => ({ id: string, editor: object | null } | null),
 *   openSheet?: ((id: string) => unknown) | null, passageText?: Function }} options
 *   `paneId` is the tab's id; `getSheet` the id of the sheet it shows;
 *   `sheetHere` desk-page.js's: the place's sheet and its editor (null until
 *   it is drawn); `openSheet` opens a sheet's place. `passageText` reads a
 *   passage's words (offer-rows.js's `readPassageWords`), which a test
 *   replaces.
 * @returns {{ el: HTMLElement, focus: () => void, destroy: () => void }}
 */
export function createSheetBeside({ store, paneId = "s", getSheet, sheetHere = () => null, openSheet = null, passageText }) {
  const el = make("div", "desk-beside");
  if (!store) {
    el.append(
      make(
        "p",
        "desk-pane__later",
        "This browser isn’t letting the site keep a Notebook, so sheets can’t be saved here. Private windows sometimes don’t. Open the site in a regular window to keep sheets.",
      ),
    );
    return { el, focus() {}, destroy() {} };
  }
  const host = { passageText: passageReader(passageText) };
  const here = () => sheetHere?.() ?? null;

  /* ── The tab ── */
  const scroller = make("div", "desk-beside__body");
  const head = make("div", "desk-beside__head");
  const lede = make("p", "desk-beside__lede", LEDE);
  const open = make("a", "kit-go desk-beside__open");
  open.addEventListener("click", (e) => {
    if (src && openSheet) follow(e, () => openSheet(src.id));
  });
  head.append(lede, open);
  const list = make("div", "desk-nb__list desk-beside__list");
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-multiselectable", "true");
  list.id = `deskBesideList-${paneId}`;
  const empty = make("p", "desk-nb__empty");
  empty.hidden = true;
  scroller.append(head, list, empty);

  // Choosing, the foot bar ("2 chosen · Clear · Add to sheet"), and a row's drag (ST-45, ST-46).
  const pick = offerRows({ list, id: `deskBesideWhy-${paneId}`, here, offerOf, home: () => open });
  el.append(scroller, pick.bar);

  /* ── State ── */
  let src = null; // the other sheet as last read, cleaned, or null where it is gone
  let shape = ""; // the parts drawn, by id and whether each is offered, at the last draw
  let readSeq = 0;
  let timer = 0;
  let destroyed = false;

  const rowEl = (key) => (key ? list.querySelector(`[role="option"][data-key="${CSS.escape(key)}"]`) : null);
  const known = (m) => MODULE_TYPES.includes(m?.type);

  /* ── Reading ── */
  async function refresh() {
    const mine = ++readSeq;
    const id = getSheet?.() ?? null;
    let r = null;
    try {
      r = id ? await store.get(id) : null;
    } catch (err) {
      console.error("Study: the sheet beside couldn’t be read", err);
      return;
    }
    if (destroyed || mine !== readSeq) return;
    src = r?.kind === "sheet" && Array.isArray(r.modules) ? cleanSheetText(r) : null;
    draw();
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(refresh, REDRAW_MS);
  }

  // Only a change to the sheet shown draws the tab again: the place's own
  // sheet saves as the reader types, and that changes nothing here (SH-39).
  // A notice naming no ids (an older tab's) is heard by all.
  const unsubscribe = store.subscribe(
    (ids) => {
      const id = getSheet?.() ?? null;
      if (!Array.isArray(ids) || !id || ids.includes(id)) schedule();
    },
    { kinds: ["sheet"] },
  );

  /* ── Drawing ── */
  function say(words) {
    list.hidden = true;
    empty.hidden = false;
    setWords(empty, words);
  }

  function draw() {
    const self = here()?.id ?? null;
    if (!src || src.id === self) {
      head.hidden = true;
      if (list.firstChild) list.replaceChildren();
      shape = "";
      say(src ? SELF : GONE);
      pick.setOrder([]);
      pick.draw();
      return;
    }
    const name = sheetName(src);
    head.hidden = false;
    setWords(open, `Open “${name}”`);
    const href = sheetHref(src.id);
    if (open.getAttribute("href") !== href) open.href = href;
    if (list.getAttribute("aria-label") !== name) list.setAttribute("aria-label", name);

    if (!canEdit(src)) {
      if (list.firstChild) list.replaceChildren();
      shape = "";
      say(NEWER);
      pick.setOrder([]);
      pick.draw();
      return;
    }
    const parts = src.modules.filter((m) => m && typeof m.id === "string" && m.id);
    pick.setOrder(parts.filter(known).map((m) => m.id));
    const next = JSON.stringify([src.id, parts.map((m) => [m.id, known(m)])]);
    if (next === shape) update(parts);
    else drawRows(parts);
    shape = next;
    if (parts.length) {
      list.hidden = false;
      empty.hidden = true;
    } else say(EMPTY);
    pick.draw();
  }

  /** Every row drawn anew: the parts changed (or the sheet did). */
  function drawRows(parts) {
    const hadFocus = list.contains(document.activeElement);
    list.replaceChildren(...parts.map((m, i) => rowFor(m, parts[i + 1])));
    if (hadFocus) pick.refocus();
  }

  /** The same parts: only the rows whose part changed are drawn again. */
  function update(parts) {
    const hadFocus = list.contains(document.activeElement);
    parts.forEach((m, i) => {
      const node = rowEl(m.id);
      if (!node || node.dataset.sig === sigOf(m)) return;
      const fresh = rowFor(m, parts[i + 1]);
      fresh.tabIndex = node.tabIndex;
      node.replaceWith(fresh);
    });
    if (hadFocus && !list.contains(document.activeElement)) pick.refocus();
  }

  /** What a row shows: the part itself, so a draw can tell whether it changed. */
  const sigOf = (m) => JSON.stringify(m);

  /** One row: the part's words, where it has any, then its small line. */
  function rowFor(m, next) {
    const node = rowShell(m.id, sigOf(m), { offered: known(m) });
    const words = wordsFor(m, next);
    if (words) node.append(words);
    node.append(known(m) ? smallLine(m.type === "passage" ? passageLabel(m) : "", partKind(m)) : smallLine("", "Part"));
    return node;
  }

  /** A quiet line: an empty part's prompt, else that it has no words yet. */
  const quiet = (words) => make("p", "desk-nb__words desk-beside__none", words);

  function wordsFor(m, next) {
    if (!known(m)) return quiet("Made by a newer version of Study.");
    if (m.type === "passage") return versesOf(host, m, m.quote?.exact ?? m.verseCopy ?? null);
    if (m.type === "text") {
      const lead = headingOf(m);
      const rest = htmlToText(lead ? String(m.html).replace(/^<h[1-6]>[^<]*<\/h[1-6]>/, "") : m.html)
        .replace(/\s+/g, " ")
        .trim();
      if (!lead && !rest) return quiet(promptOf(m, "prompt") || NO_WORDS);
      const p = make("p", "desk-nb__words");
      if (lead) p.append(make("span", "desk-beside__lead", lead));
      if (lead && rest) p.append(" ");
      if (rest) p.append(rest);
      // A heading alone, with no passage after it to fill it, shows its prompt as the page does.
      else if (next?.type !== "passage" && promptOf(m, "prompt")) p.append(" ", make("span", "desk-beside__none", promptOf(m, "prompt")));
      return p;
    }
    if (m.type === "question") {
      const words = htmlToText(m.html).replace(/\s+/g, " ").trim();
      return words ? make("p", "desk-nb__words", words) : quiet(promptOf(m, "prompt") || NO_WORDS);
    }
    return null; // a space to write, a key terms box, a page break: the small line says it
  }

  /* ── Onto the sheet (ST-45, ST-46) ── */

  /**
   * The parts `keys` as an offer to the sheet (sheet-offers.js): the other
   * sheet read again now, its parts made by the editor over the sheet as
   * saved. offer-rows.js clears the choice once they land.
   */
  function offerOf(keys) {
    if (!src) return null;
    const shown = src;
    const name = sheetName(shown);
    const only = [...keys];
    return {
      ready: store
        .get(shown.id)
        .then((r) => (r?.kind === "sheet" ? r : null))
        .catch(() => null),
      parts: (sheet, fresh) => sheetParts(fresh ?? shown, sheet, { only }),
      said: (r) => fromSheetSaid(r, name),
      none: (r) => fromSheetNone(r),
      // What didn't go on, and what went on again, is seen as well as heard.
      done: (r) => {
        if (r && (r.again > 0 || r.keyTermsHeld > 0 || r.leftOut > 0 || r.unknown > 0)) showNotice(fromSheetSaid(r, name));
      },
    };
  }

  refresh();

  return {
    el,
    focus() {
      (list.querySelector('[role="option"][tabindex="0"]') ?? list.querySelector('[role="option"]') ?? (head.hidden ? el : open)).focus?.();
    },
    destroy() {
      destroyed = true;
      clearTimeout(timer);
      unsubscribe?.();
      pick.destroy();
    },
  };
}
