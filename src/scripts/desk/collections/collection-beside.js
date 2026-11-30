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
// - **Rows are chosen as the Notebook's are** (NB-08, desk-choose.mjs): a
//   click chooses a row, Ctrl (⌘) adds, Shift reaches; the arrows, Home,
//   End, Space, Shift+Space, Enter, Ctrl+A, and Escape from the keyboard.
//   Choosing moves no other tab (the LIT tab may share this pane).
// - **What is chosen goes onto the sheet two ways** (ST-45, ST-46): the foot
//   bar's "Add to sheet," which lands after the part chosen on the page, else
//   at the end; or a drag onto the page, which lands where its green line
//   shows. A row dragged that isn't chosen goes alone. Either way the parts are
//   `collectionSheetParts`' (the collection's "Add to sheet…" and "+ From my
//   notes…" make theirs with it), made in the editor's one change over the
//   sheet as saved (`putParts`, sheets/sheet-editor.js), so one Ctrl+Z takes
//   them back and nothing the sheet holds already goes on twice. A note goes
//   on headed "From my notes · Luke 3:8" (ST-47, desk-sheet-from-notes.mjs);
//   another sheet as the Leader only line naming it (queue Q364).
// - **A drag carries a token, not the parts** (sheets/sheet-offers.js): a page
//   reads a drag's data only at the drop, and the parts are made there, for
//   the sheet as it is then.
// - **It never takes a node out of the page while the reader types** (SH-39,
//   sheets/CLAUDE.md): the page's own sheet saves every few hundred
//   milliseconds while they type, so a change to it alone sets this sheet's
//   row's name in place (`syncSelf`), and nothing else. Any other change
//   draws the tab again, and a draw that finds the same rows changes only the
//   rows whose words changed.

import { collectionSheetParts } from "../../../lib/desk-collection-sheet.mjs";
import { collectionName, collectionRows, holdsItem } from "../../../lib/desk-collections.mjs";
import { NOTHING, chooseAll, chooseRow, chosenWords, keepChosen } from "../../../lib/desk-choose.mjs";
import { kindWords } from "../../../lib/desk-notebook-place.mjs";
import { canEdit } from "../../../lib/desk-records.mjs";
import { passageReference, sheetName } from "../../../lib/desk-sheet-passages.mjs";
import { QUIET_KINDS, recordReference } from "../../../lib/desk-store-core.mjs";
import { make, setWords } from "../dom.js";
import { glyph } from "../glyphs.js";
import { fillNoteWords } from "../note-words.js";
import { colorOf, highlightedWords } from "../record-words.js";
import { OFFER_TYPE, holdOffer, releaseOffer } from "../sheets/sheet-offers.js";
import { showNotice } from "../undo-bar.js";
import { setTip } from "../../tip.js";
import { collectionHref } from "./add-passage.js";
import { extras, readChapters } from "./collection-sheet.js";
import { follow, viewHost } from "./collection-view.js";

/** The words of a passage whose chapter couldn't be read. */
const UNREAD = "These verses couldn’t be read just now.";
/** How long a change to the notebook waits before the tab is drawn again, so a burst draws once. */
const REDRAW_MS = 60;

/** A collection's lede (ST-43; queue Q363). */
export const LEDE_IN = "The collection this sheet is in";
export const LEDE_OUT = "A collection this sheet isn’t in";

/**
 * A passage's words as one plain line, for a row cut to three lines: no verse
 * numbers or footnote letters, its paragraphs and poetry lines run together.
 * `words` is an element (`viewHost`'s `passageText`) or plain text (a test's).
 */
export function plainWords(words) {
  if (!(words instanceof Element)) return String(words ?? "").replace(/\s+/g, " ").trim();
  const copy = words.cloneNode(true);
  for (const n of copy.querySelectorAll("sup, .sr-only, [aria-hidden='true']")) n.remove();
  for (const block of copy.querySelectorAll("p, blockquote, li, div, br")) block.after(" ");
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
}

/** "1 part" or "3 parts". */
const partsWords = (n) => (n === 1 ? "1 part" : `${n} parts`);

/** What the reader is told when nothing chosen can go on the sheet. */
export function nothingWords(result) {
  if (result.alreadyOn > 0 && result.leftOut === 0) return "Everything chosen is on the sheet already, so nothing was added.";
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
 *   chapterText?: Function, passageText?: Function }} options
 *   `sheetHere` is desk-page.js's: the place's sheet and its editor (null
 *   until it is drawn); `showCollection` opens the collection's place.
 *   `chapterText` and `passageText` are `viewHost`'s readers, which a test
 *   replaces.
 * @returns {{ el: HTMLElement, focus: () => void, destroy: () => void }}
 */
export function createCollectionBeside({ store, ctx, paneId = "c", getCollection, sheetHere = () => null, showCollection = null, chapterText, passageText }) {
  const el = make("div", "desk-cbeside");
  if (!store) {
    el.append(
      make(
        "p",
        "desk-pane__later",
        "This browser isn’t letting the site keep a notebook, so collections can’t be saved here. Private windows sometimes don’t. Open the site in a regular window to keep collections.",
      ),
    );
    return { el, focus() {}, destroy() {} };
  }
  const host = viewHost({ store, ctx, base: "", chapterText, passageText });
  const here = () => sheetHere?.() ?? null;

  /* ── The tab ── */
  const scroller = make("div", "desk-cbeside__body");
  const head = make("div", "desk-cbeside__head");
  const lede = make("p", "desk-cbeside__lede");
  const open = make("a", "desk-cbeside__open");
  open.addEventListener("click", (e) => {
    if (c && showCollection) follow(e, () => showCollection(c.id));
  });
  head.append(lede, open);
  const list = make("div", "desk-nb__list desk-cbeside__list");
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-multiselectable", "true");
  list.id = `deskCbList-${paneId}`;
  const empty = make("p", "desk-nb__empty");
  empty.hidden = true;
  scroller.append(head, list, empty);

  // The foot bar (ST-45): "2 chosen · Clear · Add to sheet." At the pane's
  // foot, not in the tab row, where at 320px it cut off the open tab's name.
  const bar = make("div", "search-pickbar desk-stab__pickbar desk-cbeside__bar");
  bar.hidden = true;
  const barRow = make("div", "search-pickbar__row");
  const count = make("span", "search-pickbar__count");
  const clear = make("button", "kit-btn kit-btn--plain", "Clear");
  clear.type = "button";
  const add = make("button", "kit-btn kit-btn--filled", "Add to sheet");
  add.type = "button";
  const why = make("span", "sr-only");
  why.id = `deskCbWhy-${paneId}`;
  barRow.append(count, clear, add, why);
  bar.append(barRow);
  el.append(scroller, bar);

  /* ── State ── */
  let records = []; // the notebook as last read
  let c = null; // the collection shown, or null where it is gone
  let rows = []; // collectionRows' rows
  let rules = [];
  let order = []; // the keys that can be chosen, in the list's order
  let choice = NOTHING;
  let focusAt = null; // the row the keyboard is on
  let shape = ""; // the rows drawn, by key and kind, at the last draw
  let readSeq = 0;
  let headingSeq = 0;
  let timer = 0;
  let destroyed = false;
  let dragToken = null;

  const rowEls = () => [...list.querySelectorAll('[role="option"]')];
  const rowEl = (key) => (key ? list.querySelector(`[role="option"][data-key="${CSS.escape(key)}"]`) : null);
  const selfId = () => here()?.id ?? null;
  const isSelf = (row, self) => row.type === "record" && row.record.kind === "sheet" && Boolean(self) && row.record.id === self;
  const ruleName = (row) => {
    if (row.type !== "record" || !row.rule) return null;
    const info = rules.find((r) => r.member === row.rule);
    return info ? info.label?.name ?? "a label" : null;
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
    const words = row.querySelector(".desk-cbeside__sheet");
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
      setWords(empty, "This collection isn’t in your notebook anymore.");
      order = [];
      choice = NOTHING;
      drawChoice();
      return;
    }
    const name = collectionName(c);
    head.hidden = false;
    setWords(lede, self && holdsItem(c, self) ? LEDE_IN : LEDE_OUT);
    setWords(open, `Open ${name}`);
    const href = collectionHref(c.id);
    if (open.getAttribute("href") !== href) open.href = href;
    if (list.getAttribute("aria-label") !== name) list.setAttribute("aria-label", name);

    const shown = collectionRows(c, records);
    rows = shown.rows;
    rules = shown.rules;
    order = rows.filter((row) => row.type !== "group" && !isSelf(row, self)).map((row) => row.key);
    choice = keepChosen(choice, order);

    const next = JSON.stringify([c.id, rows.map((row) => [row.type, row.key, isSelf(row, self)])]);
    if (next === shape) update(self);
    else drawRows(self);
    shape = next;
    const any = rows.some((row) => row.type !== "group");
    list.hidden = !any;
    empty.hidden = any;
    if (!any) setWords(empty, "Nothing is in this collection yet.");
    drawChoice();
  }

  /** Every row drawn anew: the rows changed (or the collection did). */
  function drawRows(self) {
    const hadFocus = list.contains(document.activeElement);
    const out = [];
    let group = null; // the group a row goes in, or null for the list itself
    let sheetsOnly = false; // Bible order's Sheets group holds its sheets alone
    for (const row of rows) {
      if (row.type === "group") {
        const section = make("div", "desk-nb__section");
        section.setAttribute("role", "presentation");
        const title = make("div", "desk-nb__heading", row.title);
        title.setAttribute("role", "presentation");
        title.id = `deskCbH-${paneId}-${++headingSeq}`;
        group = make("div", "desk-nb__group");
        group.setAttribute("role", "group");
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
    if (hadFocus) (rowEl(focusAt) ?? rowEls()[0])?.focus({ preventScroll: true });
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
        fresh.tabIndex = node.tabIndex;
        node.replaceWith(fresh);
      } else if (isSelf(row, self)) {
        const words = node.querySelector(".desk-cbeside__sheet");
        if (words) setWords(words, sheetName(row.record));
      }
    }
    if (hadFocus && !list.contains(document.activeElement)) (rowEl(focusAt) ?? rowEls()[0])?.focus({ preventScroll: true });
  }

  /** What a row shows, so a draw can tell whether its words changed. This sheet's name is set in place instead. */
  function sigOf(row, self) {
    if (row.type === "heading") return JSON.stringify(["h", row.text]);
    if (row.type === "passage") {
      const m = row.member;
      return JSON.stringify(["p", m.bookKey, m.chapter, m.verse, m.endVerse ?? null, m.verseCopy ?? null]);
    }
    const r = row.record;
    return JSON.stringify([
      "r", r.id, r.kind, self, self ? null : r.title ?? null, r.body ?? null, r.marker ?? null, r.label ?? null,
      r.color ?? null, r.quote?.exact ?? null, r.footnote ?? null, r.bookKey ?? null, r.chapter ?? null,
      r.verse ?? null, r.endVerse ?? null, ruleName(row),
    ]);
  }

  /** One row: its words, then its small line (the reference and the kind), as the Notebook's rows are. */
  function rowFor(row, self) {
    const own = isSelf(row, self);
    const node = make("div", "kit-row desk-nb__row desk-cbeside__row");
    node.setAttribute("role", "option");
    node.dataset.key = row.key;
    node.dataset.sig = sigOf(row, own);
    node.tabIndex = -1;
    node.setAttribute("aria-selected", "false");
    if (own) {
      node.dataset.self = "";
      node.setAttribute("aria-disabled", "true");
    } else {
      node.setAttribute("draggable", "true");
    }
    const words = wordsFor(row);
    if (words) node.append(words);
    node.append(lineFor(row, own));
    return node;
  }

  function wordsFor(row) {
    if (row.type === "heading") return make("p", "desk-nb__words desk-cbeside__heading", row.text);
    if (row.type === "passage") return versesOf(row.member, row.member.verseCopy ?? null);
    const r = row.record;
    if (r.kind === "sheet") return make("p", "desk-nb__words desk-cbeside__sheet", sheetName(r));
    if (r.kind === "note") {
      const p = make("p", "desk-nb__words desk-nb__words--note");
      p.innerHTML = glyph(r.marker, "desk-glyph desk-item__glyph");
      const text = make("span", "desk-nb__text");
      fillNoteWords(text, r.body, "(the marker only)");
      for (const a of text.querySelectorAll("a")) a.tabIndex = -1;
      p.append(text);
      return p;
    }
    if (r.kind === "highlight") {
      if (!r.quote?.exact) return Number.isInteger(r.verse) ? versesOf(r, null) : null;
      const p = make("p", "desk-nb__words desk-nb__words--highlight");
      p.append(highlightedWords(colorOf(r), r.quote.exact));
      return p;
    }
    if (r.kind === "footnotePin") return make("p", "desk-nb__words desk-nb__words--pin", r.footnote ?? "");
    if (r.kind === "bookmark") return Number.isInteger(r.verse) ? versesOf(r, r.quote?.exact ?? null) : null;
    return null;
  }

  /**
   * The words of `where` (a passage, a bookmark's or a highlight's verses),
   * read from its chapter once (`host.passageText`), shown first as the copy
   * kept with it where there is one. Set in place when they arrive.
   */
  function versesOf(where, fallback) {
    const p = make("p", "desk-nb__words desk-cbeside__verses");
    if (fallback) p.textContent = plainWords(fallback);
    const unread = () => {
      if (!fallback) setWords(p, UNREAD);
    };
    host
      .passageText({ bookKey: where.bookKey, chapter: where.chapter, verse: where.verse, endVerse: where.endVerse ?? where.verse })
      .then((words) => {
        const text = words ? plainWords(words) : "";
        if (text) setWords(p, text);
        else unread();
      }, unread);
    return p;
  }

  function lineFor(row, own) {
    const line = make("div", "desk-nb__line");
    let ref = "";
    let kind;
    if (row.type === "heading") kind = "Heading";
    else if (row.type === "passage") {
      ref = passageReference(row.member);
      kind = "Passage";
    } else {
      const r = row.record;
      if (r.kind === "sheet") kind = own ? "This sheet" : "Sheet";
      else {
        ref = recordReference(r);
        kind = kindWords(r);
        if (r.kind === "bookmark" && typeof r.label === "string" && r.label.trim()) kind = `${kind} “${r.label.trim()}”`;
      }
      const from = ruleName(row);
      if (from) kind = `${kind} · from ${from}`;
    }
    const parts = [];
    if (ref) parts.push(make("span", "desk-nb__ref", ref));
    parts.push(make("span", "desk-nb__kind", kind));
    parts.forEach((part, i) => line.append(...(i ? [" · ", part] : [part])));
    return line;
  }

  /** What is chosen, shown: the rows' state, the foot bar, the Tab stop. Attributes and words only. */
  function drawChoice() {
    const on = new Set(choice.chosen);
    const drawn = rowEls();
    for (const node of drawn) {
      const sel = String(on.has(node.dataset.key));
      if (node.getAttribute("aria-selected") !== sel) node.setAttribute("aria-selected", sel);
    }
    const n = choice.chosen.length;
    if (bar.hidden !== (n === 0)) bar.hidden = n === 0;
    setWords(count, n ? chosenWords(n) : "");
    drawAdd();
    // One row takes Tab: the one the keyboard was on, else the first chosen, else the first.
    const stop = rowEl(focusAt) ?? rowEl(choice.chosen[0]) ?? drawn[0] ?? null;
    for (const node of drawn) {
      const t = node === stop ? 0 : -1;
      if (node.tabIndex !== t) node.tabIndex = t;
    }
  }

  /** Why Add to sheet can't act now, or "". */
  function addReason() {
    const s = here();
    const sheet = s?.editor?.sheet?.() ?? null;
    if (!s) return "Open a sheet to add to it.";
    if (!sheet) return "The sheet is still opening. Try again in a moment.";
    if (!canEdit(sheet)) return "This sheet was made with a newer version of Study, so it can’t be changed here.";
    return "";
  }

  function drawAdd() {
    const reason = bar.hidden ? "" : addReason();
    setWords(why, reason);
    if (reason) {
      add.setAttribute("aria-disabled", "true");
      add.setAttribute("aria-describedby", why.id);
    } else {
      add.removeAttribute("aria-disabled");
      add.removeAttribute("aria-describedby");
    }
    setTip(add, reason);
  }

  /* ── Choosing (NB-08) ── */
  function press(key, { add: adding = false, reach = false } = {}) {
    if (!key || !order.includes(key)) return;
    choice = chooseRow(choice, key, { order, add: adding, reach });
    focusAt = key;
    drawChoice();
  }

  function focusRow(key) {
    const node = rowEl(key);
    if (!node) return;
    focusAt = key;
    for (const r of rowEls()) {
      const t = r === node ? 0 : -1;
      if (r.tabIndex !== t) r.tabIndex = t;
    }
    node.focus();
  }

  // A press on a row chooses it; a link in it is the link's.
  list.addEventListener("click", (e) => {
    const node = e.target instanceof Element ? e.target.closest('[role="option"]') : null;
    if (!node || e.target.closest("a")) return;
    if (node.getAttribute("aria-disabled") !== "true") press(node.dataset.key, { add: e.ctrlKey || e.metaKey, reach: e.shiftKey });
    focusAt = node.dataset.key;
    node.focus({ preventScroll: true });
  });
  // Shift-click reaches rather than selecting the words between.
  list.addEventListener("mousedown", (e) => {
    if (e.shiftKey && e.target instanceof Element && e.target.closest('[role="option"]')) e.preventDefault();
  });
  list.addEventListener("focusin", (e) => {
    const node = e.target instanceof Element ? e.target.closest('[role="option"]') : null;
    if (node) focusAt = node.dataset.key;
  });
  list.addEventListener("keydown", (e) => {
    const node = e.target instanceof Element ? e.target.closest('[role="option"]') : null;
    if (!node) return;
    const drawn = rowEls();
    const i = drawn.indexOf(node);
    const adding = e.ctrlKey || e.metaKey;
    const step = (to) => {
      const target = drawn[Math.max(0, Math.min(drawn.length - 1, to))];
      if (!target) return;
      e.preventDefault();
      if (e.shiftKey) press(target.dataset.key, { reach: true, add: adding });
      focusRow(target.dataset.key);
    };
    if (e.key === "ArrowDown") step(i + 1);
    else if (e.key === "ArrowUp") step(i - 1);
    else if (e.key === "Home") step(0);
    else if (e.key === "End") step(drawn.length - 1);
    else if (e.key === " ") {
      e.preventDefault();
      press(node.dataset.key, e.shiftKey ? { reach: true, add: adding } : { add: true });
    } else if (e.key === "Enter") {
      e.preventDefault();
      press(node.dataset.key);
    } else if ((e.key === "a" || e.key === "A") && adding) {
      e.preventDefault();
      choice = chooseAll(choice, order);
      drawChoice();
    } else if (e.key === "Escape" && choice.chosen.length) {
      e.preventDefault();
      e.stopPropagation();
      choice = NOTHING;
      drawChoice();
    }
  });

  clear.addEventListener("click", () => {
    choice = NOTHING;
    drawChoice();
    (rowEl(focusAt) ?? rowEls()[0] ?? open).focus();
  });

  /* ── Onto the sheet (ST-45, ST-46) ── */

  /**
   * The rows `keys` as an offer to the sheet (sheets/sheet-offers.js): their
   * chapters read now, their parts made by the editor over the sheet as
   * saved. `chosen` says the keys are the choice, which a landing clears.
   */
  function offerOf(keys, { chosen = false } = {}) {
    if (!c || !keys.length) return null;
    const col = c;
    const recs = records;
    const only = [...keys];
    const name = collectionName(col);
    return {
      ready: readChapters(col, recs, host.chapterText, { only }).catch(() => new Map()),
      parts: (sheet, chapters) => collectionSheetParts(col, recs, sheet, { chapters, contentVersion: ctx().contentVersion, only }),
      said: (r) => `${partsWords(r.parts.length)} added from ${name}.${extras(r, { full: true })}`,
      none: (r) => `${nothingWords(r)}${extras(r)}`,
      done: (r) => {
        if (destroyed) return;
        // What didn't fit, or a sheet named in place of being added, is seen as well as heard.
        if (r && (r.leftOut > 0 || r.skippedSheets?.length)) showNotice(`${partsWords(r.parts.length)} added from ${name}.${extras(r, { full: true })}`);
        if (!chosen) return;
        const inBar = bar.contains(document.activeElement);
        choice = NOTHING;
        drawChoice();
        if (inBar) (rowEl(focusAt) ?? rowEls()[0] ?? open).focus({ preventScroll: true });
      },
    };
  }

  add.addEventListener("click", () => {
    const reason = addReason();
    if (reason) {
      showNotice(reason);
      return;
    }
    const offer = offerOf(choice.chosen, { chosen: true });
    if (offer) here()?.editor?.putParts?.(offer);
  });

  // A row dragged onto the page (ST-46): the chosen rows when it is one of
  // them, else that row alone. The page shows where they land and makes
  // them at the drop (sheet-cards.js's `wireOffers`).
  list.addEventListener("dragstart", (e) => {
    const node = e.target instanceof Element ? e.target.closest('[role="option"]') : null;
    if (!node || node.getAttribute("aria-disabled") === "true" || !e.dataTransfer) return;
    const key = node.dataset.key;
    const fromChoice = choice.chosen.includes(key);
    const offer = offerOf(fromChoice ? choice.chosen : [key], { chosen: fromChoice });
    if (!offer) {
      e.preventDefault();
      return;
    }
    if (dragToken) releaseOffer(dragToken);
    dragToken = holdOffer(offer);
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData(OFFER_TYPE, dragToken);
  });
  list.addEventListener("dragend", () => {
    if (dragToken) releaseOffer(dragToken);
    dragToken = null;
  });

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
      if (dragToken) releaseOffer(dragToken);
      dragToken = null;
    },
  };
}
