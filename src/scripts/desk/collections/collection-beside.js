// src/scripts/desk/collections/collection-beside.js
//
// A collection beside a sheet (Featherboa's Phase 11e; SITE-FEATHERBOA.md,
// "What each place shows beside it"; ST-42 to ST-48): the Collection tab in a
// sheet's place. **The tab is for using the collection, and its place for
// tending it** (ST-42, ST-48): the tab takes rows onto the sheet and changes
// nothing in the collection; ordering, removing, and renaming are the
// collection's own place, which its first line links to.
//
// - **Its first line says how the two meet** (ST-43; queue Q363): "The
//   collection this sheet is in," or "A collection this sheet isn’t in," and
//   "Open Wilderness" goes to the collection's place (a plain click in this
//   tab, `showCollection`; a modified one opens a new one).
// - **Its rows are the collection's** (ST-44): `collectionRows`, in the
//   collection's own order, Bible order's "Sheets" and By type's groups as
//   the Notebook's headings, each row cut to three lines as the Notebook's
//   are. This sheet's own row shows but can't be chosen or dragged.
// - **Choosing, the foot bar, and a drag are the Sheet tab's too**
//   (sheets/offer-rows.js): what is chosen goes on after the part chosen on
//   the page, or where a drop's green line shows. The parts are
//   `collectionSheetParts`' (the collection's "Add to sheet…" and "From my
//   notes…" make theirs with it), made in the editor's one change over the
//   sheet as saved (`putParts`, sheets/sheet-editor.js), so one Ctrl+Z takes
//   them back; what the sheet holds already goes on again, counted (E302). A note goes
//   on headed "From my notes · Luke 3:8" (ST-47, desk-sheet-from-notes.mjs);
//   another sheet as the Leader only line naming it (queue Q364).
// - **It never takes a node out of the page while the reader types** (SH-39,
//   sheets/CLAUDE.md): the page's own sheet saves every few hundred
//   milliseconds while they type, so a change to it alone sets this sheet's
//   row's name in place (`syncSelf`), and nothing else. Any other change
//   draws the tab again, and a draw that finds the same rows changes only the
//   rows whose words changed.
// - **Beside the Notebook it is the collection to look at** (E304): the
//   Notebook's place opened from a collection's ("All 128 in the Notebook")
//   brings it, so the whole Notebook and the collection show together. With
//   no sheet in the place (`sheetHere` null when the tab is made) there is
//   nothing to put rows on, so it has no lede, its rows are a plain list
//   (no choosing, no foot bar, no drag), and "Open Wilderness" goes back to
//   the collection's place, where it is tended. **A press on a row the
//   Notebook lists shows it there** (E309; BVJ, 2026-12-08, from Fable's
//   review): `showInNotebook` brings the Notebook's row into view and rings
//   it, focus going with it. The row's own control is a button stretched
//   over it (`.desk-beside__show`, as `.desk-stretch` does), one Tab stop
//   for them all, the arrows moving among them; a passage and a heading
//   have no row there and stay plain. Hairlines part the rows, which have
//   no fill to part them.

import { collectionTextWords } from "../../../lib/desk-collection-format.mjs";
import { collectionSheetParts } from "../../../lib/desk-collection-sheet.mjs";
import { collectionName, collectionRows, flatKept, holdsItem, ruleWords } from "../../../lib/desk-collections.mjs";
import { kindWords } from "../../../lib/desk-notebook-place.mjs";
import { passageReference, sheetName } from "../../../lib/desk-sheet-passages.mjs";
import { QUIET_KINDS, recordReference } from "../../../lib/desk-store-core.mjs";
import { follow, make, setWords } from "../dom.js";
import { glyph } from "../glyphs.js";
import { fillNoteWords } from "../note-words.js";
import { colorOf, highlightedWords } from "../record-words.js";
import { offerRows, partsWords, rowShell, smallLine, versesOf } from "../sheets/offer-rows.js";
import { showNotice } from "../undo-bar.js";
import { collectionHref } from "./add-passage.js";
import { extras, readChapters } from "./collection-sheet.js";
import { viewHost } from "./collection-view.js";

/** How long a change to the notebook waits before the tab is drawn again, so a burst draws once. */
const REDRAW_MS = 60;

/** A collection's lede (ST-43; queue Q363). */
export const LEDE_IN = "The collection this sheet is in";
export const LEDE_OUT = "A collection this sheet isn’t in";

/** What the reader is told when nothing chosen can go on the sheet. */
export function nothingWords(result) {
  if (result.leftOut > 0) return "The sheet has no room for what’s chosen, so nothing was added.";
  return "Nothing chosen can go on a sheet.";
}

/**
 * The Collection tab beside a sheet.
 *
 * @param {{ store: object | null, ctx: () => { client: string, contentVersion: string },
 *   paneId?: string, getCollection: () => string | null,
 *   sheetHere?: () => ({ id: string, editor: object | null } | null),
 *   showCollection?: ((id: string) => unknown) | null,
 *   showInNotebook?: ((id: string) => Promise<boolean>) | null,
 *   chapterText?: Function, passageText?: Function }} options
 *   `paneId` is the tab's id; `sheetHere` is desk-page.js's: the place's
 *   sheet and its editor (null until it is drawn); `showCollection` opens
 *   the collection's place; `showInNotebook` shows a record's row in the
 *   Notebook's place beside (none: the rows are only shown). `chapterText`
 *   and `passageText` are `viewHost`'s readers, which a test replaces.
 * @returns {{ el: HTMLElement, focus: () => void, destroy: () => void }}
 */
export function createCollectionBeside({ store, ctx, paneId = "c", getCollection, sheetHere = () => null, showCollection = null, showInNotebook = null, chapterText, passageText }) {
  const el = make("div", "desk-beside");
  if (!store) {
    el.append(
      make(
        "p",
        "desk-pane__later",
        "This browser isn’t letting the site keep a Notebook, so collections can’t be saved here. Private windows sometimes don’t. Open the site in a regular window to keep collections.",
      ),
    );
    return { el, focus() {}, destroy() {} };
  }
  const host = viewHost({ store, ctx, base: "", chapterText, passageText });
  const here = () => sheetHere?.() ?? null;
  // Beside a sheet its rows go onto the sheet; anywhere else (the Notebook) they are only shown.
  const using = Boolean(here());

  /* ── The tab ── */
  const scroller = make("div", "desk-beside__body");
  // Only shown, its rows take no Tab stop, so the keyboard scrolls the tab
  // itself, as the LIT tab's text (E304; Fable's review).
  if (!using) {
    scroller.tabIndex = 0;
    scroller.setAttribute("role", "region");
  }
  const head = make("div", "desk-beside__head");
  const lede = make("p", "desk-beside__lede");
  lede.hidden = !using;
  const open = make("a", "kit-go desk-beside__open");
  open.addEventListener("click", (e) => {
    if (c && showCollection) follow(e, () => showCollection(c.id));
  });
  head.append(lede, open);
  const list = make("div", `desk-nb__list desk-beside__list${using ? "" : " desk-beside__list--shown"}`);
  if (using) {
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-multiselectable", "true");
  } else list.setAttribute("role", "list");
  list.id = `deskBesideList-${paneId}`;
  const empty = make("p", "desk-nb__empty");
  empty.hidden = true;
  scroller.append(head, list, empty);

  // Choosing, the foot bar ("2 chosen · Clear · Add to sheet"), and a row's drag (ST-45, ST-46).
  const pick = using ? offerRows({ list, id: `deskBesideWhy-${paneId}`, here, offerOf, home: () => open }) : null;
  el.append(scroller, ...(pick ? [pick.bar] : []));

  // Beside the Notebook, a press on a row shows it there (E309). The rows'
  // buttons are one Tab stop, the arrows, Home, and End moving among them.
  let showAt = null; // the row key whose button is the Tab stop
  const shows = () => [...list.querySelectorAll(".desk-beside__show")];
  function keepShowStop() {
    const all = shows();
    const stop = all.find((b) => b.closest("[data-key]")?.dataset.key === showAt) ?? all[0];
    for (const b of all) b.tabIndex = b === stop ? 0 : -1;
  }
  if (!using && showInNotebook) {
    list.addEventListener("click", (e) => {
      const b = e.target instanceof Element ? e.target.closest(".desk-beside__show") : null;
      if (!b) return;
      showAt = b.closest("[data-key]")?.dataset.key ?? null;
      keepShowStop();
      showInNotebook(b.dataset.id);
    });
    list.addEventListener("keydown", (e) => {
      const b = e.target instanceof Element ? e.target.closest(".desk-beside__show") : null;
      if (!b) return;
      const all = shows();
      const i = all.indexOf(b);
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const next = all[Math.max(0, Math.min(all.length - 1, to))];
      showAt = next.closest("[data-key]")?.dataset.key ?? null;
      keepShowStop();
      next.focus();
    });
  }

  /* ── State ── */
  let records = []; // the notebook as last read
  let c = null; // the collection shown, or null where it is gone
  let rows = []; // collectionRows' rows
  let rules = [];
  let shape = ""; // the rows drawn, by key and kind, at the last draw
  let readSeq = 0;
  let headingSeq = 0;
  let timer = 0;
  let destroyed = false;

  const rowEls = () => [...list.querySelectorAll('[role="option"]')];
  const rowEl = (key) => (key ? list.querySelector(`[data-key="${CSS.escape(key)}"]`) : null);
  const selfId = () => here()?.id ?? null;
  const isSelf = (row, self) => row.type === "record" && row.record.kind === "sheet" && Boolean(self) && row.record.id === self;
  // What a row a rule brought in adds to its kind line: "from Advent," "by its color" (Q415).
  const ruleName = (row) => {
    if (row.type !== "record" || !row.rule) return null;
    const info = rules.find((r) => r.member === row.rule);
    return info ? ruleWords(info)?.from ?? "from a rule" : null;
  };

  /* ── Reading ── */
  async function refresh() {
    const mine = ++readSeq;
    let all;
    try {
      all = await store.all();
    } catch (err) {
      console.error("Study: a collection beside the sheet couldn’t be read", err);
      return;
    }
    if (destroyed || mine !== readSeq) return;
    records = all;
    draw();
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(refresh, REDRAW_MS);
  }

  /** This sheet's own row, its name set in place (SH-39): what a change to the page's sheet alone draws. */
  async function syncSelf() {
    const self = selfId();
    const row = self ? list.querySelector("[data-self]") : null;
    if (!row) return;
    let r = null;
    try {
      r = await store.get(self);
    } catch (_) {
      return;
    }
    const words = row.querySelector(".desk-beside__sheet");
    if (!destroyed && r && words) setWords(words, sheetName(r));
  }

  // A change to the page's own sheet alone (its autosave as the reader types,
  // a part added from here) sets this sheet's row's name and nothing else.
  const unsubscribe = store.subscribe(
    (ids) => {
      const self = selfId();
      if (self && Array.isArray(ids) && ids.length && ids.every((id) => id === self)) syncSelf();
      else schedule();
    },
    { except: QUIET_KINDS },
  );

  /* ── Drawing ── */
  function draw() {
    const id = getCollection?.() ?? null;
    c = id ? records.find((r) => r?.id === id && r.kind === "collection") ?? null : null;
    const self = selfId();
    if (!c) {
      head.hidden = true;
      list.hidden = true;
      list.replaceChildren();
      shape = "";
      empty.hidden = false;
      setWords(empty, "This collection isn’t in your Notebook anymore.");
      pick?.setOrder([]);
      pick?.draw();
      return;
    }
    const name = collectionName(c);
    head.hidden = false;
    setWords(lede, self && holdsItem(c, self) ? LEDE_IN : LEDE_OUT);
    setWords(open, `Open ${name}`);
    const href = collectionHref(c.id);
    if (open.getAttribute("href") !== href) open.href = href;
    if (list.getAttribute("aria-label") !== name) list.setAttribute("aria-label", name);
    if (!using && scroller.getAttribute("aria-label") !== name) scroller.setAttribute("aria-label", name);

    const shown = collectionRows(c, records);
    rows = flatKept(shown.rows); // a text kept with a row (E320) right under it
    rules = shown.rules;
    pick?.setOrder(rows.filter((row) => row.type !== "group" && !isSelf(row, self)).map((row) => row.key));

    const next = JSON.stringify([c.id, rows.map((row) => [row.type, row.key, isSelf(row, self)])]);
    if (next === shape) update(self);
    else drawRows(self);
    shape = next;
    const any = rows.some((row) => row.type !== "group");
    list.hidden = !any;
    empty.hidden = any;
    if (!any) setWords(empty, "Nothing is in this collection yet.");
    pick?.draw();
  }

  /** Every row drawn anew: the rows changed (or the collection did). */
  function drawRows(self) {
    const hadFocus = list.contains(document.activeElement);
    const out = [];
    let group = null; // the group a row goes in, or null for the list itself
    let sheetsOnly = false; // Bible order's Sheets group holds its sheets alone
    for (const row of rows) {
      if (row.type === "group") {
        // A listbox's group of options, or in a plain list an item holding its heading and a list of its own.
        const section = make("div", "desk-nb__section");
        section.setAttribute("role", using ? "presentation" : "listitem");
        const title = make("div", "desk-nb__heading", row.title);
        if (using) title.setAttribute("role", "presentation");
        title.id = `deskBesideH-${paneId}-${++headingSeq}`;
        group = make("div", "desk-nb__group");
        group.setAttribute("role", using ? "group" : "list");
        group.setAttribute("aria-labelledby", title.id);
        section.append(title, group);
        out.push(section);
        sheetsOnly = row.title === "Sheets";
        continue;
      }
      if (sheetsOnly && !(row.type === "record" && row.record.kind === "sheet")) {
        group = null;
        sheetsOnly = false;
      }
      const rowNode = rowFor(row, self);
      if (group) group.append(rowNode);
      else out.push(rowNode);
    }
    list.replaceChildren(...out);
    keepShowStop();
    if (hadFocus && pick) pick.refocus();
    else if (hadFocus) shows().find((b) => b.tabIndex === 0)?.focus({ preventScroll: true });
  }

  /** The same rows: only those whose words changed are drawn again, and this sheet's name is set in place. */
  function update(self) {
    const hadFocus = list.contains(document.activeElement);
    for (const row of rows) {
      if (row.type === "group") continue;
      const node = rowEl(row.key);
      if (!node) continue;
      const sig = sigOf(row, isSelf(row, self));
      if (node.dataset.sig !== sig) {
        const fresh = rowFor(row, self);
        if (using) fresh.tabIndex = node.tabIndex;
        node.replaceWith(fresh);
      } else if (isSelf(row, self)) {
        const words = node.querySelector(".desk-beside__sheet");
        if (words) setWords(words, sheetName(row.record));
      }
    }
    keepShowStop();
    if (hadFocus && !list.contains(document.activeElement)) {
      if (pick) pick.refocus();
      else shows().find((b) => b.tabIndex === 0)?.focus({ preventScroll: true });
    }
  }

  /** What a row shows, so a draw can tell whether its words changed. This sheet's name is set in place instead. */
  function sigOf(row, self) {
    if (row.type === "heading") return JSON.stringify(["h", row.text]);
    if (row.type === "text") return JSON.stringify(["t", row.html]);
    if (row.type === "passage") {
      const m = row.member;
      return JSON.stringify(["p", m.bookKey, m.chapter, m.verse, m.endVerse ?? null, m.verseCopy ?? null]);
    }
    const r = row.record;
    return JSON.stringify([
      "r", r.id, r.kind, self, self ? null : r.title ?? null, r.body ?? null, r.marker ?? null,
      r.color ?? null, r.quote?.exact ?? null, r.footnote ?? null, r.bookKey ?? null, r.chapter ?? null,
      r.verse ?? null, r.endVerse ?? null, ruleName(row),
    ]);
  }

  /** A row shown only, beside the Notebook: a list item drawn as the Notebook's rows are, with no kit row to press. */
  function shownRow(key, sig) {
    const node = make("div", "desk-nb__row desk-beside__row");
    node.setAttribute("role", "listitem");
    node.dataset.key = key;
    node.dataset.sig = sig;
    return node;
  }

  /** One row: its words, then its small line (the reference and the kind), as the Notebook's rows are. */
  function rowFor(row, self) {
    const own = isSelf(row, self);
    const node = using ? rowShell(row.key, sigOf(row, own), { offered: !own }) : shownRow(row.key, sigOf(row, own));
    if (own) node.dataset.self = "";
    const words = wordsFor(row);
    if (words) node.append(words);
    node.append(lineFor(row, own));
    if (!using && showInNotebook && listedInNotebook(row)) pressable(node, row);
    return node;
  }

  /** What the Notebook's place lists: a record, but a sheet, which is a place of its own. */
  const listedInNotebook = (row) => row.type === "record" && row.record.kind !== "sheet";

  /**
   * A row beside the Notebook made a press that shows it there (E309): a
   * button laid over the whole row, as a note's stretched marker is in the
   * Notebook tab (`.desk-stretch`, `.desk-item__go`), so the row is pointed
   * at, pressed, and ringed whole. A link in a note's words sits above it
   * and stays the link's.
   */
  function pressable(node, row) {
    node.classList.add("desk-stretch");
    const r = row.record;
    const ref = recordReference(r);
    const b = make("button", "desk-item__go desk-beside__show");
    b.type = "button";
    b.tabIndex = -1;
    b.dataset.id = r.id;
    b.setAttribute("aria-label", `Show ${ref ? `${ref} ` : ""}${kindWords(r).toLowerCase()} in the Notebook`);
    node.append(b);
  }

  function wordsFor(row) {
    if (row.type === "heading") return make("p", "desk-nb__words desk-beside__heading", row.text);
    // A text's words as one plain line, as a note's are (E308); an empty one is its small line alone.
    if (row.type === "text") {
      const words = collectionTextWords(row.html ?? "").replace(/\s+/g, " ").trim();
      return words ? make("p", "desk-nb__words desk-beside__text", words) : null;
    }
    if (row.type === "passage") return versesOf(host, row.member, row.member.verseCopy ?? null);
    const r = row.record;
    if (r.kind === "sheet") return make("p", "desk-nb__words desk-beside__sheet", sheetName(r));
    if (r.kind === "note") {
      const p = make("p", "desk-nb__words desk-nb__words--note");
      const text = make("span", "desk-nb__text");
      fillNoteWords(text, r.body, "(the marker only)");
      // A row being chosen keeps its links out of Tab, as the Notebook's; a row only shown has no other stop.
      if (using) for (const a of text.querySelectorAll("a")) a.tabIndex = -1;
      // Inside the words' own box, so it leads their first line: a line clamp's box stacks its children.
      text.insertAdjacentHTML("afterbegin", glyph(r.marker, "desk-glyph desk-item__glyph"));
      p.append(text);
      return p;
    }
    if (r.kind === "highlight") {
      if (!r.quote?.exact) return Number.isInteger(r.verse) ? versesOf(host, r, null) : null;
      const p = make("p", "desk-nb__words desk-nb__words--highlight");
      p.append(highlightedWords(colorOf(r), r.quote.exact));
      return p;
    }
    if (r.kind === "footnotePin") return make("p", "desk-nb__words desk-nb__words--pin", r.footnote ?? "");
    if (r.kind === "bookmark" || r.kind === "savedPassage") return Number.isInteger(r.verse) ? versesOf(host, r, r.quote?.exact ?? null) : null;
    return null;
  }

  function lineFor(row, own) {
    if (row.type === "heading") return smallLine("", "Heading");
    if (row.type === "text") return smallLine("", "Text");
    if (row.type === "passage") return smallLine(passageReference(row.member), "Passage");
    const r = row.record;
    let ref = "";
    let kind;
    if (r.kind === "sheet") kind = own ? "This sheet" : "Sheet";
    else {
      ref = recordReference(r);
      kind = kindWords(r);
    }
    const from = ruleName(row);
    if (from) kind = `${kind} · ${from}`;
    return smallLine(ref, kind);
  }

  /* ── Onto the sheet (ST-45, ST-46) ── */

  /**
   * The rows `keys` as an offer to the sheet (sheets/sheet-offers.js): their
   * chapters read now, their parts made by the editor over the sheet as
   * saved. offer-rows.js clears the choice once they land.
   */
  function offerOf(keys) {
    if (!c) return null;
    const col = c;
    const recs = records;
    const only = [...keys];
    const name = collectionName(col);
    return {
      ready: readChapters(col, recs, host.chapterText, { only }).catch(() => new Map()),
      parts: (sheet, chapters) => collectionSheetParts(col, recs, sheet, { chapters, contentVersion: ctx().contentVersion, only }),
      said: (r) => `${partsWords(r.parts.length)} added from ${name}.${extras(r, { full: true })}`,
      none: (r) => `${nothingWords(r)}${extras(r)}`,
      // What didn't fit, or a sheet named in place of being added, is seen as well as heard.
      done: (r) => {
        if (r && (r.leftOut > 0 || r.skippedSheets?.length || r.again > 0)) showNotice(`${partsWords(r.parts.length)} added from ${name}.${extras(r, { full: true })}`);
      },
    };
  }

  refresh();

  return {
    el,
    focus() {
      (rowEls().find((r) => r.tabIndex === 0) ?? rowEls()[0] ?? (head.hidden ? el : open)).focus?.();
    },
    destroy() {
      destroyed = true;
      clearTimeout(timer);
      unsubscribe?.();
      pick?.destroy();
    },
  };
}
