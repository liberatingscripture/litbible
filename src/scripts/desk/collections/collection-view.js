// src/scripts/desk/collections/collection-view.js
//
// One collection (STUDY-DESK.md, D13, mock part b), drawn in Study's
// Collections pane (collection-pane.js) and on paper (collection-print.js):
// "‹ All collections", its name and description, its actions (Add ▾,
// Add to sheet…, Rename…, Print…, Delete), the order switch, and its members,
// each a row with a hairline under it and no fill (BVJ, 2026-12-02), as the
// desk's own rows (record-rows.js, as the Notebook draws them). In Bible order
// a record inside a collected passage lies in that passage's row (E193).
// There is no "Make a sheet" (D13, decision 36; BVJ, 2026-11-19): Add to
// sheet…'s "New sheet" row makes that sheet.
// Nothing here has a look of its own (decision 25): every class is one the
// site already has, and desk.css's "Collections (D13)" section only places
// them. The view's own classes keep the name of its first home, the
// /collections page (`collection-page__*`), which went in Featherboa's
// Phase 11e.
//
// What is shown comes from `collectionRows` (desk-collections.mjs) in the
// collection's own order: Bible order, By type, or My order. Only My order
// shows headings and texts (E308: a field the reader writes in, `textField`,
// added by "Add text" or a seam's Text). Each member's row opens with a sheet part's head (E211):
// the grip, the kind as the part's name, and its buttons, ↑, ↓ and Remove, at
// the right; the whole head drags. Every order moves a row (E212), by the
// head, ↑ and ↓, or Alt+Up and Alt+Down on a row; each move is `moveShown`,
// which switches the collection to My order (starting it from the order on
// screen until the reader has arranged it) and, for a bookmark that a rule
// brings in, makes it an item. A move from another order offers the undo bar,
// since the view changes under it. Every write is one `store.change` over the
// notebook as that transaction reads it (`planCollectionChange`), so it is
// one step of the history, and a removal or deletion offers the undo bar.
//
// Rules (a label's bookmarks now and any labeled later, D13 step 5): each has a plain
// line above the members, "Every bookmark labeled Advent · 12", with quiet
// links (`desk-item__stop`) "Stop adding new ones" (the rule becomes the
// bookmarks it holds now) and "Remove" (the rule goes; bookmarks added by hand
// stay). A bookmark a rule brings in says "from Advent", and its button is
// "Leave it out of this collection" (its id goes into the rule's `except`);
// the line then counts "1 left out" and brings each back.
//
// The host. Study's Collections pane and the copy drawn for paper each hand
// the view and the list (collection-list.js) one object, the shared part of
// it made by `viewHost`:
// - `store`, `ctx` and `base`;
// - `root`, the host's own element. Everything a view looks for (focus keys,
//   the button a window gives focus back to) is found inside it, never with
//   `document.querySelector`, so two Collections panes never answer for each
//   other;
// - `idSuffix`, which ids, the order switch's radio name and focus keys carry
//   (`focusKey`): the pane's id, or the paper's "print"; with none, the
//   keys are the plain words;
// - `open(id)` and `toList(how)`, which show one collection or the list: the
//   pane keeps them in its layout field; "‹ All collections" passes
//   `{ asked: true }`, which Study's place turns into a new history entry,
//   where a list it falls back to (a deletion) takes the entry it had (Q352);
// - `refresh(focusKeys, { reveal, drawn })`, which draws the view again and
//   puts focus on the first of those keys that is there; `reveal` scrolls that
//   row into view (E200), and `drawn` runs as soon as the view is in, before
//   anything is awaited (E213's hold);
// - optional: `headingTag` and `headingClass` for the title;
// - optional: `print(id)`, which Print… runs (Study's place: collection-print.js,
//   Phase 11e, Q354), Print… drawn only where it is given, so the copy drawn
//   for paper, which sets `print: false`, has none; and `goHere`, `{ can(member),
//   go(member) }`, which a plain click on a reference (a passage's or a
//   record's, a sheet's name included) runs in place of following its link,
//   as Notes' `goHere` does (BA124). A modified click still opens the page;
// - optional, the last line of "Add ▾" (E177): `openNotes()`, the pane's
//   "From Notebook," which opens a Notebook tab beside it; and
//   `showLabel(record, labelId)`, a label's "Show only Advent" (E255), which
//   opens one at the record's chapter, narrowed to the label;
// - from `viewHost`: `viewState(id)` (what a view keeps while it is drawn
//   again: an open form, a heading being renamed), `listState` (the list's
//   New collection form, E190: open or not, and its words; and the rows
//   chosen, NB-11), `openWords` (the passages
//   shown whole, by row key, for the visit), `chapterText` (a chapter's anchor
//   text, for checking a typed reference), `passageText` (a passage's words,
//   read once a place), and `parse` (the reference reader). A test replaces
//   the last three.

import { iconNode, icon } from "../../../lib/icons.mjs";
import { labelMap } from "../../../lib/desk-labels.mjs";
import { nestRows } from "../../../lib/desk-collection-nest.mjs";
import { COLLECTION_LIMITS, COLLECTION_ORDERS, collectionOrder, collectionTextHtml, collectionTextWords, collectionTooBig } from "../../../lib/desk-collection-format.mjs";
import { pastedSheetHtml } from "../../../lib/desk-sheet-format.mjs";
import {
  addHeading,
  addText,
  collectionName,
  collectionRows,
  bringBack,
  editHeading,
  editText,
  hiddenWords,
  isArranged,
  keepCandidate,
  keepText,
  leaveOut,
  moveShown,
  moveTarget,
  planAddPassage,
  planCollectionChange,
  removeItem,
  removeMember,
  removeRule,
  ruleStoppedWords,
  ruleToItems,
  ruleWords,
  setCollectionFields,
  setOrder,
  shownRows,
  textTooLong,
} from "../../../lib/desk-collections.mjs";
import { passageForReference, passageReference } from "../../../lib/desk-sheet-passages.mjs";
import { describeRefusal } from "../../../lib/desk-sheet-ref-refusal.mjs";
import { bookKeyToLabel } from "../../../data/books.js";
import { kindName, recordHref, recordReference } from "../../../lib/desk-store-core.mjs";
import { undoEntry } from "../history.js";
import { recordRow } from "../record-rows.js";
import { showNotice, showUndo } from "../undo-bar.js";
import { buttons, chosenMark, follow, make } from "../dom.js";
import { setTip } from "../../tip.js";
import { parseReference } from "../../search-core.js";
import { openButtonMenu } from "../button-menu.js";
import {
  colorsToAdd,
  labelsToAdd,
  markersToAdd,
  openAddColors,
  openAddLabels,
  openAddMarkers,
  openAddSheet,
  sheetsToAdd,
} from "./add-records.js";
import { alsoInside } from "./add-passage.js";
import { openAddToSheet } from "./collection-sheet.js";
import { wireDrops } from "./collection-drop.js";
import { openNameWindow } from "./name-window.js";
// A passage's words as a scripture page sets them, or null when they can't be
// read (E171; BVJ, 2026-11-19): its paragraphs and poetry lines, italics, and
// verse numbers, with no footnote letters. A test may hand back plain text.
import { readPassageWords } from "../sheets/offer-rows.js";

const button = buttons("desk-sheet__btn");

// The apps' Notebook's names for its sorts (BDR's #861; BVJ, 2026-12-12),
// under the switch's name "Sort by." The record keeps "mine," "bible,"
// "type," and "newest."
const ORDER_NAMES = { bible: "Book", type: "Entry type", mine: "Custom", newest: "Newest" };
// The switch's order is the iOS app's (BVJ, 2026-12-12, E323): Custom, where a
// new collection starts, then Newest, Book, and Entry type.
const ORDER_SHOWN = ["mine", "newest", "bible", "type"].filter((o) => COLLECTION_ORDERS.includes(o));

/** "Now sorted by Custom, starting from Book.": a move's or an add's words once it takes the view to Custom (E212, E320). */
const nowCustom = (from) => ` Now sorted by ${ORDER_NAMES.mine}${from ? `, starting from ${ORDER_NAMES[from] ?? ORDER_NAMES.bible}` : ""}.`;

/**
 * What an add from another order says after its own words (E320): the view
 * moves to Custom, and where Custom wasn't arranged it now starts from the
 * order that was on screen, as a move's bar says (E212).
 */
const intoMine = (from, started) => (!from ? "" : started ? nowCustom(from) : ` It shows when sorted by ${ORDER_NAMES.mine}.`);

/** The order on screen when an add leaves it for Custom, and whether Custom starts from it: what `intoMine` reads. */
const leaving = (col) => {
  const from = collectionOrder(col);
  return from === "mine" ? { from: null, started: false } : { from, started: !isArranged(col) };
};
const FAILED = "That couldn’t be saved in this browser, so nothing changed. Try again.";
const FULL = "This collection is full, so nothing was added.";
const UNREAD = "These verses couldn’t be read just now.";
const TOO_LONG = `This text is longer than Study keeps (${COLLECTION_LIMITS.text.toLocaleString("en-US")} characters), so your last changes aren’t saved. Shorten it and it saves again.`;

// The caret a note and a pinned footnote open with in My Notes (E118).
const ICON_CARET = icon("down", { size: 16 });

// "Add ▾"'s caret (E177), a size under ICON_CARET's.
const ICON_ADD_CARET = icon("down", { size: 14 });

/* ── The host's shared part, and what every view looks for in it ──── */

/** A chapter's anchor text, or null when it can't be read. */
async function readChapterText(bookKey, chapter) {
  try {
    const { loadChapterPage } = await import("../chapter-page.js");
    const source = await loadChapterPage(bookKey, chapter);
    return source.textBox ? source.anchorText() : null;
  } catch (_) {
    return null;
  }
}

/**
 * The part of a host the page and the pane share (see "The host", above):
 * the readers, each passage's words read once and kept, each collection's
 * view state, and the passages shown whole. The defaults load the chapter
 * pages (chapter-page.js) and read the words as a sheet's passage does
 * (sheets/sheet-lit.js), each only when first asked for, so the list alone
 * loads neither.
 *
 * @param {{ store: object, ctx: () => object, base: string,
 *   chapterText?: Function, passageText?: Function, parse?: Function }} options
 */
export function viewHost({ store, ctx, base, chapterText = readChapterText, passageText = readPassageWords, parse = parseReference }) {
  const words = new Map();
  const states = new Map();
  return {
    store,
    ctx,
    base,
    chapterText,
    parse,
    openWords: new Set(),
    passageText(where) {
      const key = `${where.bookKey} ${where.chapter}:${where.verse}-${where.endVerse ?? where.verse}`;
      if (!words.has(key)) words.set(key, passageText(where));
      return words.get(key);
    },
    viewState(id) {
      if (!states.has(id)) states.set(id, { adding: false, typed: "", heading: false, headingText: "", gapAt: null, gapKind: null, gapText: "" });
      return states.get(id);
    },
    // The list's New collection form (E190): open or not, and what is typed
    // in it; and the collections chosen (NB-11), a desk-choose.mjs choice.
    listState: { open: false, name: "", description: "", choice: null },
  };
}

/** A focus key as `host` writes it: the word, with the host's id where it has one. */
export const focusKey = (host, name) => (host.idSuffix ? `${name}--${host.idSuffix}` : name);

/** The control with focus key `name` inside the host's own element, or null. */
export const keyed = (host, name) =>
  host.root?.querySelector(`[data-focus-key="${CSS.escape(focusKey(host, name))}"]`) ?? null;

/** The view's title: an h1 unless the host asks for another heading. */
export const heading = (host, text) => make(host.headingTag ?? "h1", host.headingClass ?? "sheets-page__title", text);

/**
 * The way back to the list, "‹ All collections": a button in the pane's top
 * row (`desk-sheet__top`).
 */
function backTo(host) {
  const back = button("All collections", "desk-sheet__btn desk-sheet__btn--quiet");
  back.prepend(iconNode("back"));
  back.addEventListener("click", () => host.toList({ asked: true }));
  back.dataset.focusKey = focusKey(host, "back");
  const top = make("div", "desk-sheet__top");
  top.append(back);
  return top;
}

// Each row's words measured again when their box changes size (the window, the
// Display tray's text size, a font arriving), for whether they are cut.
const measures = new WeakMap();
const resized =
  typeof ResizeObserver === "function"
    ? new ResizeObserver((entries) => {
      for (const { target } of entries) {
        if (target.isConnected) measures.get(target)?.();
        else resized.unobserve(target);
      }
    })
    : null;

/** What a write over a collection says when it didn't go through, or null. */
function trouble(plan) {
  if (plan.gone) return "This collection can’t be changed here. It may have been deleted.";
  if (plan.failed) return FAILED;
  if (plan.refused) {
    if (collectionTooBig(plan.refused)) return FULL;
    if (textTooLong(plan.refused)) return TOO_LONG;
    return String(plan.refused.message ?? FAILED);
  }
  return null;
}

/**
 * Write what `plan(records)` makes of the notebook as one transaction reads
 * it: a collection plan (planCollectionChange, planAddPassage). Resolves to
 * that plan, or `{ failed: true }`, or `{ refused }` for a size limit.
 */
export async function writePlan(host, plan) {
  let made = null;
  try {
    await host.store.change(async ({ all }) => {
      made = plan(await all());
      return made.changed ? made : null;
    });
  } catch (err) {
    if (collectionTooBig(err) || textTooLong(err)) return { refused: err };
    console.error("Study: the collection couldn’t be changed", err);
    return { failed: true };
  }
  if (made?.changed) knowCollection(made.collection);
  return made ?? { failed: true };
}

/**
 * Write one change to the collection `id`. `op(collection, records)` returns
 * the changed collection (the same object when it changes nothing).
 */
export const writeCollection = (host, id, op) =>
  writePlan(host, (records) => planCollectionChange(records, id, (c) => op(c, records)));

const opCtx = (host) => ({ now: new Date().toISOString(), ...host.ctx() });

/** The text a row's Remove and move buttons name it by. */
const nameOfRow = (row) =>
  row.type === "heading"
    ? row.text
    : row.type === "text"
      ? textName(row.html)
      : row.type === "passage"
        ? passageReference(row.member)
        : row.record.kind === "sheet"
          ? row.record.title?.trim() || "Untitled sheet"
          : recordReference(row.record) || row.record.kind;

/** A text member as its buttons name it (E308): "Text “Ask the group what…”", or "Empty text." */
function textName(html) {
  const words = collectionTextWords(html ?? "").replace(/\s+/g, " ").trim();
  if (!words) return "Empty text";
  if (words.length <= 40) return `Text “${words}”`;
  const cut = words.slice(0, 40);
  const end = cut.lastIndexOf(" ");
  return `Text “${(end > 20 ? cut.slice(0, end) : cut).replace(/[\s,.;:]+$/, "")}…”`;
}

/**
 * The view of collection `id`: { nodes, focus }. A collection that isn't
 * there (deleted, or another browser's) is a note with the way back, marked
 * `gone`, which Study's pane never draws: it goes to its list (Q352).
 */
export async function collectionView(host, id) {
  const records = await host.store.all();
  const c = records.find((r) => r?.id === id && r.kind === "collection");
  knowCollection(c);
  const back = backTo(host);
  const key = (name) => focusKey(host, name);
  if (!c) {
    const title = heading(host, "Collection not found");
    const note = make("p", "desk-np__intro", "This collection isn’t in this browser’s Notebook. It may have been deleted.");
    return { nodes: [back, title, note], focus: title, gone: true };
  }
  const name = collectionName(c);
  const shown = collectionRows(c, records);
  const state = host.viewState(id);
  const title = heading(host, name);
  title.dataset.focusKey = key("title");
  // The undo bar leaves out "Open collection" while it is on screen (E205; add-passage.js).
  title.dataset.collectionShown = id;
  const nodes = [back, title];
  if (c.description) nodes.push(make("p", "desk-np__intro collection-page__description", c.description));

  /* ── Actions ──────────────────────────────────────────────────── */
  const actions = make("div", "collection-page__actions");
  // The page's one primary button (E126): adding is what the page is for (BVJ,
  // 2026-11-19). "Add ▾" (E177) opens a menu of what can go in, its caret
  // drawn small after the word.
  const add = button("Add", "desk-sheet__btn desk-sheet__btn--primary collection-page__add");
  const caret = make("span", "collection-page__add-more");
  caret.setAttribute("aria-hidden", "true");
  caret.innerHTML = ICON_ADD_CARET;
  add.append(caret);
  add.dataset.focusKey = key("add");
  add.setAttribute("aria-haspopup", "menu");
  add.setAttribute("aria-expanded", "false");
  // "Add to sheet…" makes a new sheet too, from its window's "New sheet" row,
  // so there is no "Make a sheet" beside it (D13, decision 36).
  const toSheet = button("Add to sheet…");
  toSheet.dataset.focusKey = key("add-to-sheet");
  toSheet.setAttribute("aria-haspopup", "dialog");
  // Rename…, Print…, and Delete wait in More (E309; BVJ, 2026-12-08, from
  // Fable's review), the kit's icon alone, as a sheet's row's More is, so the
  // row holds what the place is for. Study's place prints the collection alone
  // (`print(id)`, collection-print.js; Phase 11e, Q354), where a plain print
  // would print Study's page, so Print… is a line only where the host can
  // print it, and the copy drawn for paper (`print: false`) has none.
  const more = make("button", "kit-icon collection-page__more", iconNode("more"));
  more.type = "button";
  more.dataset.focusKey = key("more");
  more.setAttribute("aria-label", `More for ${name}`);
  more.setAttribute("aria-haspopup", "menu");
  more.setAttribute("aria-expanded", "false");
  setTip(more, "More");
  actions.append(add, toSheet, more);
  nodes.push(actions);

  const form = passageForm(host, c, state, () => {
    state.adding = false;
    form.hidden = true;
    keyed(host, "add")?.focus();
  });
  form.hidden = !state.adding;
  nodes.push(form);
  // Add toggles its menu (a mouse's second press is the menu's own to answer).
  let menu = null;
  add.addEventListener("click", () => {
    if (menu) return menu.close(true);
    menu = openButtonMenu({
      button: add,
      id: `collectionAddMenu${host.idSuffix ? `-${host.idSuffix}` : ""}`,
      label: `Add to ${name}`,
      items: addLines(host, records),
      onPick: (type) => {
        if (type === "passage") {
          state.adding = true;
          form.hidden = false;
          form.querySelector("input")?.focus();
          return;
        }
        const at = add.getBoundingClientRect();
        const near = { left: at.left, top: at.bottom + 8 };
        const back = () => keyed(host, "add");
        const opens = { sheet: openAddSheet, label: openAddLabels, color: openAddColors, marker: openAddMarkers }[type];
        if (opens) opens({ store: host.store, ctx: host.ctx, collection: c, near, back });
        else if (type === "notes") host.openNotes?.();
      },
      onClose: (closing) => {
        if (menu?.close === closing) menu = null;
      },
    });
  });

  toSheet.addEventListener("click", () => {
    const at = toSheet.getBoundingClientRect();
    openAddToSheet({
      store: host.store,
      ctx: host.ctx,
      collection: c,
      chapterText: host.chapterText,
      near: { left: at.left, top: at.bottom + 8 },
      back: () => keyed(host, "add-to-sheet"),
    });
  });

  // More toggles its menu, as Add does; each line closes it, and the windows
  // it opens give focus back to More.
  let moreMenu = null;
  more.addEventListener("click", () => {
    if (moreMenu) return moreMenu.close(true);
    moreMenu = openButtonMenu({
      button: more,
      id: `collectionMoreMenu${host.idSuffix ? `-${host.idSuffix}` : ""}`,
      label: `More for ${name}`,
      items: [
        { label: "Rename…", type: "rename" },
        ...(typeof host.print === "function" ? [{ label: "Print…", type: "print" }] : []),
        { label: "Delete", type: "delete" },
      ],
      onPick: (type) => {
        if (type === "rename") renameIt();
        else if (type === "print") host.print(id);
        else if (type === "delete") deleteIt();
      },
      onClose: (closing) => {
        if (moreMenu?.close === closing) moreMenu = null;
      },
    });
  });

  function renameIt() {
    const at = more.getBoundingClientRect();
    openNameWindow({
      heading: "Collection",
      title: "Rename collection",
      submit: "Save",
      fields: [
        { key: "name", label: "Name", value: c.name ?? "", maxLength: 200 },
        { key: "description", label: "Description", value: c.description ?? "", multiline: true, maxLength: 1000 },
      ],
      near: { left: at.left, top: at.bottom + 8 },
      back: () => keyed(host, "more"),
      onSubmit: async ({ name: n, description }) => {
        const plan = await writeCollection(host, id, (col) => setCollectionFields(col, { name: n, description }, opCtx(host)));
        const said = trouble(plan);
        if (said) return said;
        const entry = plan.changed ? host.store.lastEntry() : null;
        // Say what changed: the window holds the description too.
        const renamed = (n ?? "").trim() !== (c.name ?? "").trim();
        if (entry) showUndo(renamed ? "Collection renamed." : "Description saved.", () => undoEntry(entry));
        host.refresh([key("more")]);
        return null;
      },
    });
  }

  // Delete goes at once, with Undo on the bar, as before More held it.
  async function deleteIt() {
    let trash = null;
    try {
      trash = await host.store.remove(id);
    } catch (err) {
      console.error("Study: couldn’t delete a collection", err);
      showNotice("The collection couldn’t be deleted in this browser. Try again in a moment.");
      return;
    }
    const entry = trash ? host.store.lastEntry() : null;
    if (entry) showUndo(`${name} deleted.`, () => undoEntry(entry));
    host.toList();
  }

  /* ── The order ────────────────────────────────────────────────── */
  const bar = make("div", "collection-page__bar");
  // The kit's outlined row of choices, as the Display tray's are (Q398).
  const seg = make("div", "kit-choices kit-segments collection-page__order");
  seg.setAttribute("role", "radiogroup");
  seg.setAttribute("aria-label", "Sort by");
  for (const order of ORDER_SHOWN) {
    const label = make("label", "kit-tab");
    const input = make("input", "desk-seg__input");
    input.type = "radio";
    // Each host's own group: two panes showing collections must not share one,
    // or choosing My order in one takes it from the other (the mock, 2026-11-19).
    input.name = host.idSuffix ? `collection-order-${host.idSuffix}` : "collection-order";
    input.value = order;
    input.checked = order === shown.order;
    if (input.checked) input.dataset.focusKey = key("order");
    input.addEventListener("change", async () => {
      if (!input.checked) return;
      const plan = await writeCollection(host, id, (col) => setOrder(col, order, opCtx(host)));
      const said = trouble(plan);
      if (said) showNotice(said);
      host.refresh([key("order")]);
    });
    label.append(input, chosenMark(), make("span", null, ORDER_NAMES[order]));
    seg.append(label);
  }
  bar.append(seg);
  const mine = shown.order === "mine";
  nodes.push(bar);
  // In every order (E320; BVJ, 2026-12-10: "I like having the headings and
  // text fields more readily available"). Headings and texts show in Your
  // order, so one added from another order goes at its end and the view
  // goes there with it, in the one write.
  const addHeading = button("Add heading");
  addHeading.dataset.focusKey = key("heading");
  addHeading.setAttribute("aria-expanded", String(state.heading));
  // "Add text" (E308) puts an empty text at the end of the order, focus in it.
  const addTextBtn = button("Add text");
  addTextBtn.dataset.focusKey = key("text");
  addTextBtn.addEventListener("click", () => addTextAt(host, c, null));
  bar.append(addHeading, addTextBtn);
  // What Custom holds that this order doesn't show (E320; BVJ,
  // 2026-12-10: "a way to indicate the headings exist … without cluttering
  // things"): one quiet line under the order, the rule line's look.
  const hidden = mine ? null : hiddenWords(shown.hidden);
  if (hidden) nodes.push(hiddenLine(host, c, hidden));
  const hform = headingForm(host, c, state);
  hform.hidden = !state.heading;
  addHeading.addEventListener("click", () => {
    state.heading = !state.heading;
    hform.hidden = !state.heading;
    addHeading.setAttribute("aria-expanded", String(state.heading));
    if (state.heading) hform.querySelector("input")?.focus();
  });
  nodes.push(hform);

  /* ── The rules' lines ─────────────────────────────────────────── */
  for (const info of shown.rules) nodes.push(ruleLine(host, c, info));

  /* ── The members ──────────────────────────────────────────────── */
  // Each member is a row, parted from the next by a hairline (BVJ,
  // 2026-12-02), and the rows of one kind in a row are one list
  // (`ul.collection-page__run`). A group's label and a heading stand between
  // them. In Bible order a record wholly inside a passage lies in that
  // passage's row, under its words (E193; the rule is nestRows').
  const members = make("div", `collection-page__members${mine ? " collection-page__members--mine" : ""}`);
  if (!shown.rows.length && !hidden) {
    members.append(make("p", "desk-sheet__empty", "Nothing in this collection yet. Add a passage with the button above."));
  }
  const labels = labelMap(records);
  // What a move counts places in: the rows as they are drawn (E212).
  const rowCtx = { labels, records, order: shown.order, rows: shownRows(c, records, shown.order), rules: shown.rules };
  const rows = shown.order === "bible" ? nestRows(shown.rows) : shown.rows;
  // The notebook page's serif group heading (E195, `.desk-np__h3`), a level under the view's title.
  const groupTag = host.headingTag === "h3" ? "h4" : "h2";
  let run = null;
  let runKind = null;
  const endRun = () => {
    run = null;
    runKind = null;
  };
  const group = (text) => {
    endRun();
    members.append(make(groupTag, "desk-np__h3 collection-page__group", text));
  };
  // My order's seams (E196, E306): one above the first row, one under each row.
  const gaps = mine ? gapPills(host, c, state, shown.rows, records) : null;
  if (gaps) {
    members.append(gaps.zone(null));
    if (state.gapAt === TOP) members.append(gaps.form(null));
  }
  // A text kept with a row (E320) lies in that row, under its words, in every order.
  const keptUnder = (li, row) => {
    if (!row.kept?.length) return;
    const list = make("ul", "desk-list collection-page__nested");
    for (const text of row.kept) list.append(memberRow(host, c, text, { ...rowCtx, keptWith: row }));
    li.append(list);
  };
  // In Bible order the kept sheets come first, and a label names where the verses begin.
  let byVerse = shown.order === "bible" && rows[0]?.type === "group";
  for (const row of rows) {
    if (row.type === "group") {
      group(row.title);
      continue;
    }
    if (byVerse && !(row.type === "record" && row.record.kind === "sheet")) {
      byVerse = false;
      group("By verse");
    }
    let el;
    if (row.type === "heading") {
      endRun();
      el = headingRow(host, c, row, shown.rows);
      members.append(el);
    } else {
      const kind = row.type === "record" ? row.record.kind : row.type;
      if (!run || kind !== runKind) {
        run = make("ul", "desk-list collection-page__run");
        runKind = kind;
        members.append(run);
      }
      el = memberRow(host, c, row, rowCtx);
      el.classList.add("collection-page__member");
      keptUnder(el, row);
      if (row.children) {
        const inner = make("ul", "desk-list collection-page__nested");
        for (const child of row.children) {
          const li = memberRow(host, c, child, { ...rowCtx, nested: true });
          keptUnder(li, child);
          inner.append(li);
        }
        el.append(inner);
      }
      run.append(el);
    }
    if (gaps) {
      el.append(gaps.zone(row));
      if (state.gapAt === row.key) {
        endRun();
        members.append(gaps.form(row));
      }
    }
  }
  if (gaps) {
    gaps.sync();
    members.append(gaps.keys);
  }
  wireMoves(host, c, members, shown.order);
  // A tab's results and records dragged in from beside (E302).
  wireDrops(host, c, members, { order: shown.order, records, write: (plan) => writePlan(host, plan) });
  nodes.push(members);
  return { nodes, focus: title };
}

/**
 * The line under the order when Custom holds headings or texts the order
 * on screen doesn't show (E320): "3 headings and a text show when sorted by
 * Custom.", "Custom" a press that sorts by it, as its choice in the switch
 * does. The rule line's look (`.collection-page__rule`, `.desk-item__stop`).
 */
function hiddenLine(host, c, { before, link, after }) {
  const line = make("p", "desk-np__intro collection-page__rule collection-page__hidden");
  const b = make("button", "desk-item__stop", link);
  b.type = "button";
  b.dataset.focusKey = focusKey(host, "hidden-mine");
  b.setAttribute("aria-label", `Sort by ${link}`);
  b.addEventListener("click", async () => {
    const plan = await writeCollection(host, c.id, (col) => setOrder(col, "mine", opCtx(host)));
    const said = trouble(plan);
    if (said) showNotice(said);
    host.refresh([focusKey(host, "order")]);
  });
  line.append(before, b, after);
  return line;
}

/* ── My order's gap pills (E196) ────────────────────────────────── */

const TOP = "\u0000top";

/**
 * The sheet editor's gap pill (BVJ, 2026-11-20, E196; E306): a line with
 * "Add" across the space under each row of My order, and above the first,
 * shown under the pointer or on keyboard focus (`.desk-sheet__after`). The
 * line stops either side of the word (BVJ, 2026-12-02). It opens a menu, as a
 * sheet's does between its parts (BVJ, 2026-12-08: "the same add line in the
 * seam between members like sheets have between parts"): Heading and
 * Passage… open their field right there, and Sheet… the pick window, so what
 * is added lands where it is wanted (`before`, the row after the seam). As in
 * the sheet editor, the pills are one Tab stop (the one last used, kept in
 * the view's state), and the up and down arrows, Home and End move between
 * them (DK6-1).
 */
function gapPills(host, c, state, rows, records) {
  const suffix = host.idSuffix ? `-${host.idSuffix}` : "";
  const keysId = `collectionGapKeys${suffix}`;
  const keys = make("span", "sr-only", "Up and down arrows move to the other places between rows.");
  keys.id = keysId;
  const pills = [];
  const at = (row) => (row ? row.key : TOP);
  /** The row a seam's add goes before: the one after `row` (null: the top), else none, the end. */
  const beforeOf = (row) => {
    const i = row ? rows.findIndex((r) => r.key === row.key) : -1;
    return rows[i + 1]?.key ?? null;
  };
  const sync = () => {
    if (!pills.some((p) => p.dataset.gap === state.gapStop)) state.gapStop = pills[0]?.dataset.gap ?? null;
    for (const p of pills) p.tabIndex = p.dataset.gap === state.gapStop ? 0 : -1;
  };
  const open = (row, kind) => {
    state.gapAt = at(row);
    state.gapKind = kind;
    host.refresh([focusKey(host, "gap-input")]);
  };
  const zone = (row) => {
    const z = make("div", "desk-sheet__after collection-page__gap");
    const pill = button("Add", "desk-sheet__after-btn");
    pill.prepend(iconNode("new"));
    const where = row ? `after ${nameOfRow(row)}` : "at the top";
    pill.setAttribute("aria-label", `Add ${where}`);
    pill.setAttribute("aria-describedby", keysId);
    pill.setAttribute("aria-haspopup", "menu");
    pill.setAttribute("aria-expanded", "false");
    pill.dataset.gap = at(row);
    pill.dataset.focusKey = focusKey(host, `gap-${at(row)}`);
    setTip(pill, "Add here");
    pill.addEventListener("focus", () => {
      state.gapStop = at(row);
      sync();
    });
    // The pill toggles its menu, as "Add ▾" does.
    let menu = null;
    pill.addEventListener("click", () => {
      if (menu) return menu.close(true);
      menu = openButtonMenu({
        button: pill,
        id: `collectionGapMenu${suffix}`,
        label: `Add ${where}`,
        items: gapLines(records),
        onPick: (type) => {
          if (type === "heading" || type === "passage") return open(row, type);
          if (type === "text") return addTextAt(host, c, beforeOf(row));
          if (type !== "sheet") return;
          const box = pill.getBoundingClientRect();
          openAddSheet({
            store: host.store,
            ctx: host.ctx,
            collection: c,
            near: { left: box.left, top: box.bottom + 8 },
            back: () => keyed(host, `gap-${at(row)}`),
            before: beforeOf(row),
          });
        },
        onClose: (closing) => {
          if (menu?.close === closing) menu = null;
        },
      });
    });
    pill.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const i = pills.indexOf(pill);
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: pills.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      e.stopPropagation();
      pills[Math.max(0, Math.min(pills.length - 1, to))]?.focus();
    });
    pills.push(pill);
    z.append(pill);
    return z;
  };
  /** Close the seam's field, focus back on its pill. */
  const closer = (row) => () => {
    state.gapAt = null;
    host.refresh([focusKey(host, `gap-${at(row)}`)]);
  };
  /** The passage field a seam's Passage… opens, as the sheet's under a part: each passage after the last it added. */
  const passageAt = (row) => {
    const wrap = passageForm(host, c, state, closer(row), {
      field: "gapText",
      key: "gap-input",
      titleText: row ? `Add passage after ${nameOfRow(row)}` : "Add passage at the top",
      titleId: `collectionGapTitle${suffix}`,
      before: () => beforeOf(row),
      // The field moves under the passage just added, so the next goes after it.
      added: (memberId) => {
        if (memberId) state.gapAt = memberId;
        host.refresh([focusKey(host, "gap-input")], { reveal: true });
      },
    });
    wrap.classList.add("collection-page__gap-form");
    return wrap;
  };
  /** The heading field a seam's Heading opens. */
  const headingAt = (row) => {
    const close = closer(row);
    const wrap = make("div", "collection-page__form collection-page__gap-form");
    const head = make("div", "desk-sheet__insert-head");
    const title = make("p", "desk-sheet__insert-title", row ? `Add heading after ${nameOfRow(row)}` : "Add heading at the top");
    title.id = `collectionGapTitle${suffix}`;
    const shut = button(iconNode("close"), "desk-sheet__icon");
    shut.setAttribute("aria-label", "Close");
    shut.addEventListener("click", () => close());
    head.append(title, shut);
    const f = make("form", "desk-sheet__ref");
    f.setAttribute("aria-labelledby", title.id);
    const input = make("input");
    input.type = "text";
    input.placeholder = "A heading, such as Week 1: Hope";
    input.setAttribute("aria-label", "Heading to add");
    input.maxLength = 200;
    input.dataset.focusKey = focusKey(host, "gap-input");
    input.value = state.headingText;
    input.addEventListener("input", () => (state.headingText = input.value));
    const go = button("Add");
    go.type = "submit";
    f.append(input, go);
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) {
        input.focus();
        return;
      }
      const made = await writeHeading(host, c, text, beforeOf(row));
      if (made === false) return;
      state.headingText = "";
      state.gapAt = null;
      host.refresh(made ? [focusKey(host, `heading-${made}`)] : [], { reveal: true });
    });
    wrap.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      close();
    });
    wrap.append(head, f);
    return wrap;
  };
  /** The field the seam under `row` (null: the top one) has open, if any. */
  const form = (row) => (state.gapKind === "passage" ? passageAt(row) : headingAt(row));
  return { zone, form, sync, keys };
}

/**
 * What a seam's Add offers (E306): a heading, a text (E308) and a passage,
 * which land at the seam, and a sheet, unavailable with its reason when there
 * is none to add.
 * The rest of "Add ▾" (a label's bookmarks, a color's highlights, a marker's
 * notes, the Notebook) is placed by rule or by the Notebook, not at a seam.
 */
export function gapLines(records) {
  const sheets = sheetsToAdd(records).length;
  return [
    { label: "Heading", type: "heading" },
    { label: "Text", type: "text" },
    { label: "Passage…", type: "passage" },
    sheets ? { label: "Sheet…", type: "sheet" } : { label: "Sheet…", type: "sheet", disabled: true, why: "no sheets yet" },
  ];
}

/* ── A rule's line ──────────────────────────────────────────────── */

/**
 * "Every bookmark labeled Advent · 12 · 1 left out (John 1:5). Bring it back ·
 * Stop adding new ones · Remove": a plain line with quiet links, one per rule
 * (decision 25), in its words ("Every yellow highlight · 40," Q415,
 * `ruleWords`). A rule whose label is gone says so, and can only be removed.
 */
function ruleLine(host, c, info) {
  const line = make("p", "desk-np__intro collection-page__rule");
  const id = info.member.id;
  const where = collectionName(c);
  const link = (text, key, label, run) => {
    const b = make("button", "desk-item__stop", text);
    b.type = "button";
    b.dataset.focusKey = focusKey(host, key);
    b.setAttribute("aria-label", label);
    b.addEventListener("click", run);
    return b;
  };
  const write = async (op, said, focus = ["add"]) => {
    const plan = await writeCollection(host, c.id, op);
    const problem = trouble(plan);
    if (problem) {
      showNotice(problem);
      return;
    }
    const entry = plan.changed ? host.store.lastEntry() : null;
    if (entry) showUndo(said, () => undoEntry(entry));
    host.refresh(focus.map((k) => focusKey(host, k)));
  };
  // "Remove rule “Every yellow highlight” from Advent series," or, for a rule
  // whose label is gone, "Remove this rule from Advent series."
  const remove = (words) =>
    link("Remove", `rule-remove-${id}`, words ? `Remove rule “${words.rule}” from ${where}` : `Remove this rule from ${where}`, () =>
      write(
        (col) => removeRule(col, id, opCtx(host)),
        `${words ? `The rule “${words.rule}”` : "The rule"} was removed from ${where}. ${words?.kinds ?? "Bookmarks"} added by hand stay.`,
      ),
    );
  if (!info.known) {
    line.textContent = "This collection has a rule from a newer version of Study, which this version can’t show.";
    return line;
  }
  if (info.gone) {
    line.append("The label for this rule is gone, so it adds no more bookmarks. ", remove(null));
    return line;
  }
  const words = ruleWords(info);
  line.append(`${words.rule} · ${info.records.length}`);
  if (info.leftOut.length) {
    line.append(` · ${info.leftOut.length} left out`);
    for (const b of info.leftOut) {
      const ref = recordReference(b) || kindName(b.kind).toLowerCase();
      line.append(
        " · ",
        link(`Bring back ${ref}`, `rule-back-${b.id}`, `Bring ${ref} back into ${where}`, () =>
          write(
            // To the place it had, which the rule keeps (E201).
            (col) => bringBack(col, b.id, opCtx(host)),
            `${ref} brought back into ${where}.`,
            [`rule-stop-${id}`, "add"],
          ),
        ),
      );
    }
  }
  line.append(
    " · ",
    link("Stop adding new ones", `rule-stop-${id}`, `Stop adding new ${words.many} to ${where}`, () =>
      write((col, records) => ruleToItems(col, id, records, opCtx(host)), ruleStoppedWords(info.records.length, words, where)),
    ),
    " · ",
    remove(words),
  );
  return line;
}

/* ── Add ▾ ──────────────────────────────────────────────────────── */

/**
 * The lines of a collection's "Add ▾" (E177), from the notebook as the view
 * was drawn (it is drawn again on every change): Passage…, Sheet…, Bookmarks
 * by label…, Highlights by color…, and Notes by marker… (Q415; each disabled,
 * with its reason, where there is nothing to choose), then "From Notebook"
 * where the host can open a Notebook tab beside it (`openNotes`).
 */
export function addLines(host, records) {
  const line = (label, type, any, why) => (any ? { label, type } : { label, type, disabled: true, why });
  const lines = [
    { label: "Passage…", type: "passage" },
    line("Sheet…", "sheet", sheetsToAdd(records).length, "no sheets yet"),
    line("Saved passages by label…", "label", labelsToAdd(records).length, "no labeled saved passages yet"),
    line("Highlights by color…", "color", colorsToAdd(records).length, "no highlights yet"),
    line("Notes by marker…", "marker", markersToAdd(records).length, "no notes with a marker yet"),
  ];
  if (host.openNotes) lines.push({ label: "From Notebook", type: "notes" });
  return lines;
}

/* ── Passage… ──────────────────────────────────────────────────── */

/**
 * The passage field "Add ▾ › Passage…" opens, with a × and Escape that close
 * it (`close`, which hands focus back to Add), as the sheet's passage form
 * under a card does. A seam's Add opens it too (E306), with `options`: the
 * view state's field its words are kept in (`field`), its input's focus key
 * (`key`), its title and the title's id, `before` (the row of My order it
 * puts a passage before, asked at each Add), and `added(memberId)`, what
 * follows an add in place of drawing the view again with focus in the field.
 */
function passageForm(host, c, state, close, options = {}) {
  const suffix = host.idSuffix ? `-${host.idSuffix}` : "";
  const {
    field = "typed",
    key = "add-input",
    titleText = "Add passage",
    titleId = `collectionAddTitle${suffix}`,
    before = () => null,
    added = null,
  } = options;
  const form = make("form", "desk-sheet__ref");
  const input = make("input");
  input.type = "text";
  input.placeholder = "A reference, such as John 3:16–18";
  input.setAttribute("aria-label", "Passage to add");
  input.dataset.focusKey = focusKey(host, key);
  input.value = state[field] ?? "";
  input.addEventListener("input", () => (state[field] = input.value));
  const go = button("Add");
  go.type = "submit";
  const problem = make("p", "desk-sheet__problem");
  problem.setAttribute("role", "alert");
  const note = make("p", "desk-sheet__empty");
  note.setAttribute("role", "status");
  note.hidden = true;
  form.append(input, go);
  const wrap = make("div", "collection-page__form");
  const head = make("div", "desk-sheet__insert-head");
  const title = make("p", "desk-sheet__insert-title", titleText);
  title.id = titleId;
  const shut = button(iconNode("close"), "desk-sheet__icon");
  shut.setAttribute("aria-label", "Close");
  shut.addEventListener("click", close);
  head.append(title, shut);
  form.setAttribute("aria-labelledby", title.id);
  wrap.append(head, form, problem, note);
  wrap.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    close();
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    note.hidden = true;
    const typed = input.value.replace(/[–—]/g, "-");
    const ref = host.parse(typed);
    if (!ref) {
      problem.textContent =
        describeRefusal(typed, { parse: host.parse, label: bookKeyToLabel }) ??
        "That isn’t a reference the LIT can read. Try a book, a chapter, and verses, such as Romans 5:6–10.";
      return;
    }
    problem.textContent = "";
    const chapter = await host.chapterText(ref.bookKey, ref.chapter);
    const found = passageForReference(chapter, ref, host.ctx().contentVersion);
    if (found.problem) {
      problem.textContent = found.problem;
      return;
    }
    const where = passageReference(found.fields);
    const plan = await writePlan(host, (records) =>
      planAddPassage(records, c.id, found.fields, opCtx(host), { before: before() }),
    );
    const said = trouble(plan);
    if (said) {
      problem.textContent = said;
      return;
    }
    // The same verses already in it: nothing is added, and the reader is told (D13 decision 12).
    if (plan.again) {
      note.textContent = `${where} is already in ${collectionName(c)}.`;
      note.hidden = false;
      return;
    }
    const entry = host.store.lastEntry();
    state[field] = "";
    input.value = "";
    // A passage inside one the collection holds says so (E194).
    showUndo(`${where} added to ${collectionName(c)}.${alsoInside(c, found.fields)}`, () => undoEntry(entry));
    if (added) added(plan.memberId);
    else host.refresh([focusKey(host, key)]);
  });
  return wrap;
}

/* ── Headings (My order) ────────────────────────────────────────── */

/** The member `next` holds of `type` that `col` didn't: what an add just made. */
const addedId = (col, next, type) => next.members.find((m) => m?.type === type && !col.members.some((o) => o?.id === m.id))?.id ?? null;

/**
 * Add a heading before the row `before` (null: at the end of My order), with
 * the undo bar. Its member id (null if it can't be told), or false when the
 * collection refused it, which a notice says.
 */
async function writeHeading(host, c, text, before) {
  let made = null;
  let from = { from: null, started: false };
  const plan = await writeCollection(host, c.id, (col, records) => {
    from = leaving(col);
    const next = addHeading(col, text, before, records, opCtx(host));
    made = addedId(col, next, "heading");
    return next;
  });
  const said = trouble(plan);
  if (said) {
    showNotice(said);
    return false;
  }
  const entry = host.store.lastEntry();
  showUndo(`Heading “${text}” added.${intoMine(from.from, from.started)}`, () => undoEntry(entry));
  return made;
}

/**
 * "Add heading" beside the order: a heading at the end of My order, as Add ▾
 * and Add text put things, so the order builds from the top down. Once it is
 * added the field closes and the new heading is brought into view with focus
 * in its words, as a seam's Heading does (E312; its words since E313).
 */
function headingForm(host, c, state) {
  // Wrapped as Add passage’s field is: .desk-sheet__ref is a flex row, which `hidden` alone can’t close.
  const wrap = make("div", "collection-page__form");
  const form = make("form", "desk-sheet__ref");
  const input = make("input");
  input.type = "text";
  input.placeholder = "A heading, such as Week 1: Hope";
  input.setAttribute("aria-label", "Heading to add");
  input.maxLength = 200;
  input.dataset.focusKey = focusKey(host, "heading-input");
  input.value = state.headingText;
  input.addEventListener("input", () => (state.headingText = input.value));
  const go = button("Add");
  go.type = "submit";
  form.append(input, go);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) {
      input.focus();
      return;
    }
    const made = await writeHeading(host, c, text, null);
    if (made === false) return;
    state.headingText = "";
    state.heading = false;
    host.refresh(made ? [focusKey(host, `heading-${made}`)] : [focusKey(host, "heading")], { reveal: true });
  });
  wrap.append(form);
  return wrap;
}

const grip = () => {
  const g = make("span", "desk-sheet__grip", iconNode("grip"));
  g.setAttribute("aria-hidden", "true");
  g.title = "Drag to move";
  return g;
};

/**
 * A heading in My order: its grip and its words, then its moves and × at the
 * line's right end, as a member's are. Its words are its own field (E313;
 * BVJ, 2026-12-09, in place of Rename): a press or Tab puts the caret in
 * them, Enter or leaving saves them, and Escape puts back the words saved.
 * The grip and the words are one box, so where the line can't hold them with
 * the buttons, the buttons go whole to a line above them (desk.css).
 */
/* ── Words edited in place ─────────────────────────────────────── */

/**
 * Focus keys of words to open for writing as they are next given focus: a
 * text just added, which is empty (E314).
 */
const opening = new Set();

/** Whether the reader's last press was the pointer's, not a key's (E314). */
let pointing = false;
if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", () => (pointing = true), true);
  document.addEventListener("keydown", () => (pointing = false), true);
}

/**
 * Words that read as words until the reader reaches for them (E314; BVJ,
 * 2026-12-09, of a text: “"close" when pressing enter (unless shift + enter)
 * and open again to edit on press”), a heading's and a text's. `el` is one
 * Tab stop either way. A press on it, or Enter or F2 while it has focus,
 * opens it (`contenteditable` set to `editable`), the caret where the
 * pointer pressed or at the end. Enter (Shift+Enter is the field's own),
 * Escape, or focus leaving closes it; `close(how)` runs first ("enter",
 * "escape", or "leave"), and the words send `desk:words-closed`, which lets
 * the Collections pane draw what it held. Closed by a key, focus stays on
 * it when a key opened it, so the keyboard goes on from where it was, and
 * leaves it when the pointer did, so nothing is left drawn around the
 * words. `keys(e)` has the open
 * field's other keys. Focus leaving the window (another app) leaves it
 * open. No other key opens it: a closed field with focus leaves the page's
 * own keys (`/`, `g`) alone.
 */
function editInPlace(el, editable, { close, keys }) {
  el.tabIndex = 0;
  const textbox = el.getAttribute("role") === "textbox";
  const isOpen = () => el.hasAttribute("contenteditable");
  let byPointer = false;
  const mark = (open) => {
    if (textbox) el.setAttribute("aria-readonly", String(!open));
    if (open) el.removeAttribute("aria-keyshortcuts");
    else el.setAttribute("aria-keyshortcuts", "Enter");
  };
  mark(false);
  const open = (atEnd) => {
    if (isOpen()) return;
    byPointer = pointing;
    el.setAttribute("contenteditable", editable);
    mark(true);
    if (!atEnd) return;
    el.focus({ preventScroll: true });
    // The caret goes inside the last line, never after it: an empty text is
    // `<p><br></p>`, and a caret after the paragraph had the browser scroll
    // the page as the first letter went into it.
    let last = el;
    while (last.lastChild) last = last.lastChild;
    const range = document.createRange();
    if (last.nodeType === Node.TEXT_NODE) range.setStart(last, last.length);
    else if (last.nodeName === "BR") range.setStartBefore(last);
    else range.selectNodeContents(last); // an element with nothing in it
    const sel = document.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };
  const shut = (how) => {
    if (!isOpen()) return;
    close(how);
    el.removeAttribute("contenteditable");
    mark(false);
    const sel = document.getSelection();
    if (sel?.anchorNode && el.contains(sel.anchorNode)) sel.removeAllRanges();
    el.dispatchEvent(new CustomEvent("desk:words-closed", { bubbles: true }));
    if (how !== "leave" && byPointer) el.blur();
  };
  // Opened before the press's own default, which then puts the caret where
  // the pointer pressed.
  el.addEventListener("pointerdown", (e) => {
    if (e.button === 0) open(false);
  });
  el.addEventListener("focus", () => {
    if (opening.delete(el.dataset.focusKey)) open(true);
  });
  el.addEventListener("blur", () => {
    if (document.activeElement === el) return;
    shut("leave");
  });
  el.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    const plain = !e.altKey && !e.ctrlKey && !e.metaKey;
    if (!isOpen()) {
      if (plain && !e.shiftKey && (e.key === "Enter" || e.key === "F2")) {
        e.preventDefault();
        open(true);
      }
      return;
    }
    if (e.key === "Enter" && plain && !e.shiftKey) {
      e.preventDefault();
      shut("enter");
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      shut("escape");
    } else keys?.(e);
  });
}

function headingRow(host, c, row, rows) {
  const box = make("div", "collection-page__heading");
  box.dataset.rowKey = row.key;
  const words = make("h3", "collection-page__heading-words", row.text);
  words.spellcheck = true;
  words.dataset.focusKey = focusKey(host, `heading-${row.key}`);
  let saved = row.text;
  const typed = () => Array.from(words.textContent.replace(/\s+/g, " ").trim()).slice(0, COLLECTION_LIMITS.heading).join("");
  const save = () => {
    const text = typed();
    // A heading keeps words: emptied, it has its last ones back.
    if (!text) {
      words.textContent = saved;
      return;
    }
    if (text === saved) return;
    saved = text;
    const done = saveField(host, c.id, (col) => editHeading(col, row.member.id, text, opCtx(host))).then((plan) => {
      const said = trouble(plan);
      if (said) {
        showNotice(said);
        return;
      }
      if (!plan.changed) return;
      const entry = host.store.lastEntry();
      showUndo("Heading changed.", () => undoEntry(entry));
    });
    saving.add(done);
    done.finally(() => saving.delete(done));
  };
  // Its words not yet saved, for a page that closes first.
  const unsaved = () => {
    const text = typed();
    if (!text || text === saved || !words.isConnected) return null;
    return { id: c.id, op: (col) => editHeading(col, row.member.id, text, opCtx(host)), store: host.store };
  };
  const flush = { save, unsaved };
  words.addEventListener("focus", () => flushes.add(flush));
  words.addEventListener("blur", () => {
    flushes.delete(flush);
    save();
  });
  // Plain text only, once open: a paste or a drop brings no markup, and
  // Shift+Enter no line break. Escape puts back the words saved.
  editInPlace(words, "plaintext-only", {
    close: (how) => {
      if (how === "escape") words.textContent = saved;
      else save();
    },
    keys: (e) => {
      if (e.key === "Enter") e.preventDefault();
    },
  });
  words.addEventListener("paste", (e) => {
    const text = e.clipboardData?.getData("text/plain");
    if (text == null) return;
    e.preventDefault();
    document.execCommand("insertText", false, text.replace(/\s+/g, " "));
  });
  const tools = make("div", "desk-np-row__buttons");
  const [moves] = moveButtons(host, c, row, rows, "mine");
  moves.append(removeButton(host, c, row));
  tools.append(moves);
  const named = make("div", "collection-page__name");
  named.append(grip(), words);
  box.append(named, tools);
  return box;
}

/* ── A member's row ─────────────────────────────────────────────── */

/**
 * A row's ×, a sheet part's (E309; BVJ, 2026-12-08, from Fable's review: in
 * place of the red "Remove"): the close icon alone, its tip saying what a
 * press does and its name what it takes out of where. It ends the moves'
 * group, as a part's × does.
 */
function crossButton(host, row, tip, name) {
  const b = make("button", "desk-sheet__icon", iconNode("close"));
  b.type = "button";
  setTip(b, tip);
  b.setAttribute("aria-label", name);
  b.dataset.focusKey = focusKey(host, `remove-${row.key}`);
  return b;
}

function removeButton(host, c, row) {
  const name = nameOfRow(row);
  const b = crossButton(host, row, "Remove from this collection", `Remove ${name} from ${collectionName(c)}`);
  b.addEventListener("click", async () => {
    const keys = neighbors(host, b);
    const plan = await writeCollection(host, c.id, (col) =>
      row.type === "record" ? removeItem(col, row.record.id, opCtx(host)) : removeMember(col, row.member.id, opCtx(host)),
    );
    const said = trouble(plan);
    if (said) {
      showNotice(said);
      return;
    }
    const entry = plan.changed ? host.store.lastEntry() : null;
    if (entry) showUndo(`${name} removed from ${collectionName(c)}.`, () => undoEntry(entry));
    host.refresh(keys);
  });
  return b;
}

/**
 * "Keep with Luke 4:16–21" (E320; BVJ, 2026-12-10: "a way to link text boxes
 * to another member so they always move together in different sorting
 * arrangements (and always stay visible)"): a plain button that is on or
 * off (`aria-pressed`), its words the same either way, as Pin's are. On, the
 * text lies under that row in every order and moves with it in Custom;
 * off, it stays where it stands in Custom. `to` is the row, `kept`
 * whether it is on.
 */
function keepButton(host, c, row, to, kept, order) {
  const name = nameOfRow(to);
  const b = button(`Keep with ${name}`, "desk-sheet__btn collection-page__keep");
  b.prepend(iconNode("link"));
  b.setAttribute("aria-pressed", String(kept));
  b.dataset.focusKey = focusKey(host, `keep-${row.key}`);
  b.addEventListener("click", async () => {
    // Let go outside Custom, the text leaves the screen: focus goes on as a removed row's does.
    const keys = kept && order !== "mine" ? neighbors(host, b) : [focusKey(host, `keep-${row.key}`)];
    const plan = await writeCollection(host, c.id, (col) => keepText(col, row.member.id, kept ? null : to.member.id, opCtx(host)));
    const said = trouble(plan);
    if (said) {
      showNotice(said);
      return;
    }
    const entry = plan.changed ? host.store.lastEntry() : null;
    const words = kept
      ? `${textName(row.html)} no longer kept with ${name}.${order === "mine" ? "" : ` It shows when sorted by ${ORDER_NAMES.mine}.`}`
      : `${textName(row.html)} kept with ${name}.`;
    if (entry) showUndo(words, () => undoEntry(entry));
    host.refresh(keys);
  });
  return b;
}

/** "Leave it out of this collection": the record's id goes into the `except` of each rule that reaches it, and any item for it goes. */
function leaveOutButton(host, c, row) {
  const name = nameOfRow(row);
  const b = crossButton(host, row, "Leave it out of this collection", `Leave ${name} out of ${collectionName(c)}`);
  b.addEventListener("click", async () => {
    const keys = neighbors(host, b);
    // The rule keeps where the item stood, for Bring back (E201).
    const plan = await writeCollection(host, c.id, (col, records) => leaveOut(col, row.record.id, records, opCtx(host)));
    const said = trouble(plan);
    if (said) {
      showNotice(said);
      return;
    }
    const entry = plan.changed ? host.store.lastEntry() : null;
    if (entry) showUndo(`${name} left out of ${collectionName(c)}.`, () => undoEntry(entry));
    host.refresh(keys);
  });
  return b;
}

/** Where focus goes when a row is gone: the next row's Remove, else the previous one's. */
function neighbors(host, b) {
  const li = b.closest("[data-row-key]");
  const rows = [...(li?.closest(".collection-page__members")?.querySelectorAll("[data-row-key]") ?? [])];
  const at = rows.indexOf(li);
  return [rows[at + 1], rows[at - 1]]
    .filter(Boolean)
    .map((r) => focusKey(host, `remove-${r.dataset.rowKey}`))
    .concat(focusKey(host, "add"));
}

/**
 * A row's moves, as a sheet part's are (E291, E305; BVJ, 2026-12-08): Move to
 * top, Move up, Move down, and Move to bottom, in that order. The tips of up
 * and down name the keys that do the same from anywhere in the row (E200).
 */
const MOVES = [
  ["top", "to-top", "Move to top", "to the top"],
  ["up", "arrow-up", "Move up (Alt+↑)", "up"],
  ["down", "arrow-down", "Move down (Alt+↓)", "down"],
  ["bottom", "to-bottom", "Move to bottom", "to the bottom"],
];

/**
 * A row's moves, in any order (E212, E305): the sheet editor's own icon
 * buttons (Lucide's arrows) with its tips, together in one group that never
 * parts across lines (`.desk-sheet__card-moves`), and, as there, top and up
 * off on the first row and down and bottom off on the last of `rows`, the
 * rows `order` draws. To the top and to the bottom are one move each, of as
 * many places as it takes.
 */
function moveButtons(host, c, row, rows, order) {
  const name = nameOfRow(row);
  const group = make("span", "desk-sheet__card-moves");
  for (const [where, drawing, tip, words] of MOVES) {
    const b = make("button", "desk-sheet__icon", iconNode(drawing));
    b.type = "button";
    setTip(b, tip);
    b.disabled = !moveTarget(rows, row.key, where);
    b.setAttribute("aria-label", `Move ${name} ${words}`);
    b.dataset.focusKey = focusKey(host, `${where}-${row.key}`);
    b.addEventListener("click", () => move(host, c, order, row.key, where));
    group.append(b);
  }
  return [group];
}

/**
 * The moves a press of `where` hands focus to when its own button is off
 * after the move, nearest first, the ones before it first, as on a sheet
 * (E291's `nearestUsable`): from ⤓, ↓ then ↑.
 */
const nearestMoves = (where) => {
  const all = MOVES.map(([w]) => w);
  const at = all.indexOf(where);
  return [...all.slice(0, at).reverse(), ...all.slice(at + 1)];
};

/** Move a row in the order on screen (moveTarget, then moveShown), keeping focus on the control used, else on the nearest move still usable. */
function move(host, c, order, key, where, focus = null) {
  const keys = (now) => [
    focus ? focus.replace(key, now) : focusKey(host, `${where}-${now}`),
    ...nearestMoves(where).map((w) => focusKey(host, `${w}-${now}`)),
  ];
  return moveTo(host, c, order, key, (rows) => moveTarget(rows, key, where)?.before, keys);
}

/**
 * Move the row `key` in the order on screen to before the row `pick(rows)`
 * names (null: last; undefined: nowhere). In My order that is all, and the
 * row is brought into view where it lands (E200). From another order the
 * collection switches to My order, so the whole list is drawn again in
 * another order: the moved row stays where it was on screen (`at`, its top
 * now unless the caller says where it was dropped), with the list changed
 * around it and no scroll to watch (E213; BVJ, 2026-11-20: the jump and the
 * scroll back were "disorienting"), and the undo bar says what became of it
 * (E212). Focus goes to `keys(key)`, with the row's key as it is after the
 * move: a bookmark only its rule brought in is an item now.
 */
async function moveTo(host, c, order, key, pick, keys, at = screenTop(host, key)) {
  let row = null;
  let arranged = true;
  let next = null;
  const plan = await writeCollection(host, c.id, (col, records) => {
    const rows = shownRows(col, records, order);
    const before = pick(rows);
    row = rows.find((r) => r.key === key) ?? null;
    if (before === undefined || !row) return col;
    arranged = isArranged(col);
    next = moveShown(col, order, key, before, records, opCtx(host));
    return next;
  });
  const said = trouble(plan);
  if (said) showNotice(said);
  else if (plan.changed && order !== "mine" && row) {
    const entry = host.store.lastEntry();
    const name = nameOfRow(row);
    const words = `${name} moved.${nowCustom(arranged ? null : order)}`;
    if (entry) showUndo(words, () => undoEntry(entry));
  }
  const held = row?.type === "record" && !row.member ? next?.members.find((m) => m?.type === "item" && m.recordId === row.record.id) : null;
  const now = held?.id ?? key;
  if (order === "mine" || !plan.changed) {
    await host.refresh(keys(now), { reveal: true });
    return;
  }
  // Held as soon as the rows are in, before a frame is painted; if a newer
  // redraw took this one's place, the hold catches that one as it lands.
  let holding = false;
  const hold = () => {
    holding = true;
    keepAt(host, now, at);
  };
  await host.refresh(keys(now), { drawn: hold });
  if (!holding) hold();
}

/** The row `key`'s element in the view, or null. */
const rowEl = (host, key) => host.root.querySelector(`[data-row-key="${CSS.escape(key)}"]`);

/** Where the top of the row `key` is on screen now, or null when it isn't drawn. */
const screenTop = (host, key) => rowEl(host, key)?.getBoundingClientRect().top ?? null;

/** What scrolls the view: the pane's body, or the page. */
function scrollerOf(el) {
  for (let n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const y = getComputedStyle(n).overflowY;
    if ((y === "auto" || y === "scroll") && n.scrollHeight > n.clientHeight) return n;
  }
  return document.scrollingElement ?? document.documentElement;
}

/** How long a moved row is held in place while the words around it settle (E213). */
const HOLD_MS = 1500;
/** The reader's own hand, which ends the hold at once. */
const HANDS = ["wheel", "touchstart", "pointerdown", "keydown"];

/**
 * Scroll at once, never smoothly, so the row `key` is at `top` on screen
 * again (E213); where the page can't scroll that far, as near as it goes, and
 * a row that would still be out of sight is brought just into view. The
 * passages' words arrive a moment after the redraw (and the store's own
 * redraw follows the write), so the row is held there while the view's size
 * changes, for HOLD_MS or until the reader scrolls, presses or types.
 */
function keepAt(host, key, top) {
  const place = () => {
    const el = rowEl(host, key);
    if (!el) return;
    const scroller = scrollerOf(el);
    if (Number.isFinite(top)) scroller.scrollBy?.({ top: el.getBoundingClientRect().top - top, behavior: "instant" });
    const page = scroller === (document.scrollingElement ?? document.documentElement);
    const box = page ? { top: 0, bottom: innerHeight } : scroller.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top < box.top || r.top > box.bottom - 40) el.scrollIntoView?.({ block: "nearest", behavior: "instant" });
  };
  place();
  if (!Number.isFinite(top) || typeof ResizeObserver !== "function") return;
  const watch = new ResizeObserver(place);
  watch.observe(host.root);
  const stop = () => {
    watch.disconnect();
    clearTimeout(timer);
    for (const type of HANDS) removeEventListener(type, stop, true);
  };
  const timer = setTimeout(stop, HOLD_MS);
  for (const type of HANDS) addEventListener(type, stop, { capture: true, passive: true });
}

/**
 * A row's chips (row-chips.js): its labels, and the other collections it is
 * in. Each is named where it is taken out of, since "this collection" here is
 * the page's own.
 */
function chipsIn(host, c, row, records, li) {
  const key = (i) => focusKey(host, `chip-${i}-${row.key}`);
  return {
    store: host.store,
    ctx: host.ctx,
    records,
    except: c.id,
    named: true,
    pressable: host.print !== false,
    openOnly: host.showLabel ? (labelId) => host.showLabel(row.record, labelId) : null,
    focusKey: key,
    // The same chip or one before it, else the row's Remove, else (a label
    // gone whose rule brought the row in) where a removed row's focus goes.
    after: (at) => host.refresh([...Array.from({ length: at + 1 }, (_, n) => key(at - n)), focusKey(host, `remove-${row.key}`), ...neighbors(host, li())]),
  };
}

/**
 * A passage or record's row. A passage's words are read from its chapter once
 * the row is drawn. A row `nested` in a passage's row (E193) leaves out the
 * verse's words a passage or a bookmark would show, since that row shows
 * them; a highlight keeps its tinted words and a note its own.
 */
function memberRow(host, c, row, { labels, records, order, rows, rules, nested = false, keptWith = null }) {
  let li;
  if (row.type === "passage") {
    li = make("li", "desk-item desk-np-row");
    const href = recordHref(row.member);
    const ref = passageReference(row.member);
    const head = make(href ? "a" : "span", "desk-item__ref", ref);
    if (href) head.href = href;
    // In a pane a plain click moves the LIT pane there (decision 29).
    if (href && host.goHere?.can(row.member)) head.addEventListener("click", (e) => follow(e, () => host.goHere.go(row.member)));
    li.append(head, make("span", "desk-item__kind", "Passage"));
    if (!nested) li.append(wordsOf(host, row.member, row.key, ref, row.member.verseCopy));
    li.append(make("div", "desk-np-row__buttons"));
  } else if (row.type === "text") {
    // One kept with a row (E320) lies under it, says so, and has no grip or moves: it goes with its row.
    li = make("li", `desk-item desk-np-row collection-page__text-row${keptWith ? " collection-page__kept" : ""}`);
    const kind = keptWith ? `Text · kept with ${nameOfRow(keptWith)}` : "Text";
    li.append(make("span", "desk-item__kind", kind), textField(host, c, row), make("div", "desk-np-row__buttons"));
  } else {
    // A collection's rows have their moves and Remove alone: the record itself is changed in the Notebook.
    li = recordRow(row.record, { labels, chips: chipsIn(host, c, row, records, () => li), goHere: host.goHere ?? null });
    if ((row.record.kind === "bookmark" || row.record.kind === "savedPassage") && Number.isInteger(row.record.verse) && !nested) {
      const words = wordsOf(host, row.record, row.key, recordReference(row.record), row.record.quote?.exact);
      // What a bookmark or a saved passage has stands under its verses' words, as under any row's.
      const chips = li.querySelector(":scope > .desk-chips");
      if (chips) chips.before(words);
      else li.append(words);
    }
    // A pinned footnote is cut at three lines with Notes' caret (E199).
    const pin = row.record.kind === "footnotePin" ? li.querySelector(".desk-np-row__pin") : null;
    if (pin) {
      const ref = recordReference(row.record);
      pin.classList.remove("desk-np-row__pin");
      cutRow(host, pin, `pin:${row.key}`, `the saved footnote${ref ? ` on ${ref}` : ""}`).measure();
    }
  }
  li.dataset.rowKey = row.key;
  // A sheet part's head (E211; BVJ, 2026-11-20, "matching it to sheets"): the
  // grip, the kind as the part's name, and the buttons at the right, on one
  // line above the words, in every order (E212).
  const tools = li.querySelector(".desk-np-row__buttons");
  tools.classList.add("desk-sheet__module-tools");
  const kind = li.querySelector(".desk-item__kind");
  kind?.classList.add("desk-sheet__module-name");
  // The reference leads the head's line, "Luke 4:16–21 · Passage," as the
  // Notebook's rows say it (E309; BVJ, 2026-12-08, from Fable's review: "if
  // it fits"). The grip and the name are one box, so where the line can't
  // hold them with the buttons, the buttons go whole to a line above them
  // (`.collection-page__name`, E313), and the name stays on the words it
  // names. A keyboard still takes the reference first, then the buttons.
  const ref = li.querySelector(":scope > .desk-item__ref");
  const head = make("div", "desk-sheet__module-head collection-page__head");
  const named = make("div", "collection-page__name");
  named.append(...(keptWith ? [] : [grip()]), ...(ref ? [ref] : []), ...(ref && kind ? [" · "] : []), ...(kind ? [kind] : []));
  head.append(named, tools);
  li.prepend(head);
  const [moves] = keptWith ? [make("span", "desk-sheet__card-moves")] : moveButtons(host, c, row, rows, order);
  tools.append(moves);
  // A text kept with the row above it, or one Custom could keep so (E320).
  if (row.type === "text") {
    const to = keptWith ?? (order === "mine" ? keepCandidate(rows, row.key) : null);
    if (to) tools.prepend(keepButton(host, c, row, to, Boolean(keptWith), order));
  }
  // A record a rule brings in says so ("from Advent," "by its color"), and is
  // left out rather than removed (D13, step 5; Q415).
  const ruled = row.type === "record" ? rules.find((info) => info.member === row.rule) : null;
  if (ruled) {
    li.querySelector(".desk-item__kind")?.append(` · ${ruleWords(ruled)?.from ?? "from a rule"}`);
    moves.append(leaveOutButton(host, c, row));
  } else if (row.type !== "record" || row.member) moves.append(removeButton(host, c, row));
  return li;
}

/* ── A text (E308) ──────────────────────────────────────────────── */

// The texts whose words are being saved, so the pane draws again only once
// they are (collection-pane.js, `textsSaved`).
const saving = new Set();

/** Settles once every text's save under way has landed. */
export const textsSaved = () => Promise.allSettled([...saving]);

/*
 * A page that closes with a text's or a heading's last words unsaved (E313).
 * A save reads the notebook before it writes (`writePlan`), and a closing
 * page never gets that read back, so it would die with the page, as would
 * words still waiting for their save. So at `pagehide` what hasn't landed is
 * made over the newest copy of the collection this tab knows and written at
 * once, without a read (`store.writeNow`), as a sheet's is (BA72, DI8-4).
 * Not for a page going into the back-forward cache (`persisted`), which
 * keeps running its saves when it comes back: there each field just saves.
 *
 * - `newest`: each collection as last drawn, written, or read while the
 *   pane held its draw (`knowCollection`). A change another tab made in the
 *   instant before this one closes, whose message hasn't been read, can
 *   still be written over: only a read would find it.
 * - `flushes`: each field with the caret, `{ save, unsaved }`, `unsaved()`
 *   giving its words not yet saved as `{ id, op, store }`, or null.
 * - `asked`: each save under way, until it lands.
 */
const newest = new Map();
const flushes = new Set();
const asked = new Set();

/** Keep `c` as the newest copy of its collection, unless one newer is kept. */
export function knowCollection(c) {
  if (c?.kind !== "collection" || typeof c.id !== "string") return;
  const had = newest.get(c.id);
  if (!had || String(c.modified ?? "") >= String(had.modified ?? "")) newest.set(c.id, c);
}

/** Write `ops` over the newest copies, at once and without a read. */
function writeAsClosing(ops) {
  const plans = new Map();
  for (const { id, op, store } of ops) {
    const was = plans.get(id);
    const base = was?.collection ?? newest.get(id);
    if (!base) continue;
    let plan;
    try {
      plan = planCollectionChange([base], id, op);
    } catch (err) {
      // A record the check refuses; the rest are still written.
      console.error("Study: the collection couldn’t be saved as the page closed", err);
      continue;
    }
    if (plan.changed) plans.set(id, { ...plan, store });
  }
  for (const plan of plans.values()) {
    try {
      plan.store.writeNow(plan);
    } catch (err) {
      console.error("Study: the collection couldn’t be saved as the page closed", err);
    }
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", (e) => {
    if (e.persisted) {
      for (const flush of flushes) flush.save();
      return;
    }
    const ops = [...asked];
    for (const flush of flushes) {
      const op = flush.unsaved();
      if (op) ops.push(op);
    }
    writeAsClosing(ops);
  });
}

/**
 * Write `op` to collection `id` as a field's save, kept in `asked` until it
 * lands, so a page closing first still writes it (`writeAsClosing`).
 */
function saveField(host, id, op) {
  const ask = { id, op, store: host.store };
  asked.add(ask);
  const done = writeCollection(host, id, op);
  done.finally(() => asked.delete(ask));
  return done;
}

const EMPTY_BLOCK = "<p><br></p>";

function exec(command, value) {
  try {
    return document.execCommand(command, false, value);
  } catch {
    return false;
  }
}

/** Plain words as paragraphs (blank lines) and line breaks (single newlines). */
function plainHtml(text) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.replace(/^\n+|\n+$/g, ""))
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/**
 * A text member's words (E308; BVJ, 2026-12-08: "the space to write in be a
 * member of the collection, not a new kind of record, and "Text" is fine"):
 * words that open to write in when pressed (`editInPlace`, E314), saved as
 * they are typed (400 ms after the last key, and at once as they close or
 * focus leaves), as a sheet's text part is, in the sheet editor's look
 * (`.desk-rich-editor`, `.desk-rich`) while open, with no toolbar.
 * Bold, italics and underline come by Ctrl+B, Ctrl+I and Ctrl+U (⌘ on a
 * Mac) alone: no buttons, and nothing on the page says the keys are there
 * (BVJ). What the field keeps is paragraphs, line breaks and those three
 * (`collectionTextHtml`), so a paste is narrowed to them as it lands. The
 * Collections pane draws nothing over it while it is open
 * (collection-pane.js).
 */
function textField(host, c, row) {
  const box = make("div", "desk-rich-editor collection-page__text");
  const field = make("div", "desk-rich");
  field.setAttribute("role", "textbox");
  field.setAttribute("aria-multiline", "true");
  field.setAttribute("aria-label", `Text in ${collectionName(c)}`);
  field.dataset.placeholder = "Write here: how to use what follows, what to ask, anything to come back to.";
  field.dataset.focusKey = focusKey(host, `text-${row.key}`);
  field.innerHTML = collectionTextHtml(row.html ?? "") || EMPTY_BLOCK;
  box.append(field);

  let saved = collectionTextHtml(row.html ?? "");
  let timer = null;
  let told = false;
  const empty = () => {
    if (collectionTextWords(field.innerHTML).trim()) delete field.dataset.empty;
    else field.dataset.empty = "";
  };
  empty();

  const save = () => {
    clearTimeout(timer);
    timer = null;
    const html = collectionTextHtml(field.innerHTML);
    if (html === saved) return;
    if (Array.from(html).length > COLLECTION_LIMITS.text) {
      if (!told) showNotice(TOO_LONG);
      told = true;
      return;
    }
    told = false;
    saved = html;
    const done = saveField(host, c.id, (col) => editText(col, row.member.id, html, opCtx(host))).then((plan) => {
      const said = trouble(plan);
      if (said) {
        saved = null;
        showNotice(said);
      }
    });
    saving.add(done);
    done.finally(() => saving.delete(done));
  };
  const soon = () => {
    clearTimeout(timer);
    timer = setTimeout(save, 400);
  };
  const prepare = () => {
    exec("styleWithCSS", false);
    exec("defaultParagraphSeparator", "p");
  };

  // Its words not yet saved, for a page that closes first (E313).
  const unsaved = () => {
    const html = collectionTextHtml(field.innerHTML);
    if (html === saved || !field.isConnected) return null;
    return { id: c.id, op: (col) => editText(col, row.member.id, html, opCtx(host)), store: host.store };
  };
  const flush = { save, unsaved };
  field.addEventListener("focus", () => flushes.add(flush));
  field.addEventListener("blur", () => {
    flushes.delete(flush);
    save();
  });
  // Its words until pressed (E314): Enter, Escape, or leaving saves and
  // closes it. Shift+Enter is a new paragraph, what Enter made before.
  // Alt+Up and Alt+Down stay the open field's, since moving the row would
  // draw it again with words not yet saved; closed, they move the row.
  editInPlace(field, "true", {
    close: () => save(),
    keys: (e) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.stopPropagation();
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        prepare();
        exec("insertParagraph");
        return;
      }
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      const command = { b: "bold", i: "italic", u: "underline" }[e.key.toLowerCase()];
      if (!command) return;
      e.preventDefault();
      prepare();
      exec(command);
      empty();
      soon();
    },
  });
  field.addEventListener("input", () => {
    // Emptied entirely: give typing a paragraph to land in.
    const only = field.childNodes.length === 1 ? field.firstChild : null;
    if (!field.firstChild || only?.nodeName === "BR") {
      field.innerHTML = EMPTY_BLOCK;
      const range = document.createRange();
      range.setStart(field.firstChild, 0);
      const sel = document.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    empty();
    soon();
  });
  // A paste lands narrowed to what the text keeps, joining the line it lands
  // in when it is one paragraph, as a sheet's text part reads one (BA68).
  field.addEventListener("paste", (e) => {
    const data = e.clipboardData;
    if (!data) return;
    e.preventDefault();
    const clean = collectionTextHtml(pastedSheetHtml(data.getData("text/html"))) || collectionTextHtml(plainHtml(data.getData("text/plain")));
    if (!clean) return;
    prepare();
    const one = /^<p>((?:(?!<\/?p>)[\s\S])*)<\/p>$/.exec(clean);
    if (!exec("insertHTML", one ? one[1] : clean)) exec("insertText", data.getData("text/plain"));
  });
  // Files dropped on it would open or embed; a text holds words alone.
  field.addEventListener("dragover", (e) => {
    if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
  });
  field.addEventListener("drop", (e) => {
    if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
  });
  return box;
}

/** Add an empty text before the row `before` (null: at the end of My order), with focus in it (E308). */
async function addTextAt(host, c, before) {
  let made = null;
  let from = { from: null, started: false };
  const plan = await writeCollection(host, c.id, (col, records) => {
    from = leaving(col);
    const next = addText(col, "", before, records, opCtx(host));
    made = addedId(col, next, "text");
    return next;
  });
  const said = trouble(plan);
  if (said) {
    showNotice(said);
    return false;
  }
  const entry = host.store.lastEntry();
  showUndo(`Text added.${intoMine(from.from, from.started)}`, () => undoEntry(entry));
  // Empty, it opens for writing as it takes focus (E314).
  const key = made ? focusKey(host, `text-${made}`) : null;
  if (key) opening.add(key);
  host.refresh(key ? [key] : [], { reveal: true });
  return true;
}

/**
 * The words of `where` (a passage, or a bookmark's verse) as a scripture page
 * sets them (E171; BVJ, 2026-11-19): paragraphs and poetry lines, italics and
 * verse numbers, with no footnote letters, in a sheet passage's look
 * (`.desk-sheet__words`). Until its chapter is read, and if it can't be, the
 * copy kept with it shows as one plain paragraph. Past three lines the words
 * are cut, with the caret a pinned footnote has (`.desk-item__pin-row`,
 * `.desk-item__more`); shown only when they are cut or open, and kept open
 * for the visit. On paper they are always whole (desk.css).
 */
function wordsOf(host, where, key, ref, fallback = null) {
  const box = make("div", "desk-sheet__words chapter-paragraphs");
  const { row, measure } = cutRow(host, box, key, ref);

  const show = (words) => {
    if (words instanceof Element) box.replaceChildren(...words.cloneNode(true).childNodes);
    else box.replaceChildren(make("p", null, String(words).replace(/\s+/g, " ").trim()));
    measure();
  };
  if (fallback) show(fallback);
  const unread = () => {
    if (!fallback) show(UNREAD);
  };
  host.passageText(where).then((words) => (words ? show(words) : unread()), unread);
  return row;
}

/**
 * Words cut at three lines with the caret a pinned footnote has in My Notes
 * (`.desk-item__pin-row`, `.desk-item__more`; E118): `box` goes in the row,
 * taking its place if it already has one, and the caret shows only while the
 * words are cut or open, opening them for the visit (`host.openWords`, by
 * `key`). `label` names what the caret opens. Resolves to `{ row, measure }`;
 * `measure` checks the cut again, and runs whenever the words' box resizes.
 */
function cutRow(host, box, key, label) {
  const row = make("div", "desk-item__pin-row");
  const more = make("button", "desk-item__more");
  more.type = "button";
  more.hidden = true;
  more.innerHTML = ICON_CARET;
  box.replaceWith?.(row);
  row.append(box, more);

  const measure = () =>
    requestAnimationFrame(() => {
      const open = host.openWords.has(key);
      const cut = !open && box.scrollHeight > box.clientHeight + 1;
      row.classList.toggle("desk-item__pin-row--cut", cut);
      more.hidden = !(open || cut);
    });
  const sync = () => {
    const open = host.openWords.has(key);
    row.classList.toggle("desk-item__pin-row--open", open);
    more.setAttribute("aria-expanded", String(open));
    more.setAttribute("aria-label", `${open ? "Show less of" : "Show all of"} ${label}`);
  };
  more.addEventListener("click", () => {
    if (host.openWords.has(key)) host.openWords.delete(key);
    else host.openWords.add(key);
    sync();
    measure();
  });
  sync();
  measures.set(box, measure);
  resized?.observe(box);
  return { row, measure };
}

/* ── Moving a row: drag, and Alt+Up and Alt+Down ────────────────── */

/** Drag by a row's head (a heading's grip), and Alt+Up and Alt+Down, in the order on screen (E212). */
function wireMoves(host, c, sheet, order) {
  let dragging = null;
  const marker = make("div", "desk-sheet__drop");
  marker.setAttribute("aria-hidden", "true");
  // A text kept with a row (E320) is no place of its own: it goes with its row.
  const rows = () => [...sheet.querySelectorAll("[data-row-key]:not(.collection-page__kept)")].filter((r) => r.dataset.rowKey !== dragging);
  /** The row the pointer is above, or null for the end. */
  const before = (y) =>
    rows().find((r) => {
      const box = r.getBoundingClientRect();
      return y < box.top + box.height / 2;
    }) ?? null;
  // Only a press on a row's head or a heading's line (their buttons, and a
  // rename's field, aside) makes the row draggable, as a sheet part's head does
  // (BVJ, 2026-11-08; a heading's whole line since E214), so text in a row
  // selects as usual.
  sheet.addEventListener("pointerdown", (e) => {
    if (e.target.closest?.("button, input, label, a, select, form, [contenteditable], .collection-page__heading-words")) return;
    const row = e.target.closest?.(".desk-sheet__grip, .collection-page__head, .collection-page__heading")?.closest("[data-row-key]");
    if (!row || row.classList.contains("collection-page__kept")) return;
    row.draggable = true;
    document.addEventListener("pointerup", () => (row.draggable = false), { once: true });
  });
  sheet.addEventListener("dragstart", (e) => {
    const row = e.target.closest?.("[data-row-key]");
    if (!row || !row.draggable) return;
    dragging = row.dataset.rowKey;
    row.classList.add("is-dragging");
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", row.dataset.rowKey);
    }
  });
  sheet.addEventListener("dragover", (e) => {
    if (!dragging) return;
    e.preventDefault();
    const at = before(e.clientY);
    if (at) at.parentNode.insertBefore(marker, at);
    else sheet.append(marker);
  });
  const end = () => {
    marker.remove();
    sheet.querySelector(".is-dragging")?.classList.remove("is-dragging");
    dragging = null;
  };
  sheet.addEventListener("dragend", end);
  sheet.addEventListener("drop", async (e) => {
    if (!dragging) return;
    e.preventDefault();
    const key = dragging;
    const at = before(e.clientY)?.dataset.rowKey ?? null;
    // From another order the row stays where it was dropped (E213).
    const dropped = marker.isConnected ? marker.getBoundingClientRect().top : undefined;
    end();
    await moveTo(host, c, order, key, () => at, (now) => [focusKey(host, `up-${now}`), focusKey(host, `down-${now}`)], dropped);
  });
  // The keyboard's way, beside the buttons: Alt+Up and Alt+Down on a row's control.
  sheet.addEventListener("keydown", (e) => {
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
    // A gap's pill belongs to the space under a row, not to the row.
    if (e.target.closest?.(".desk-sheet__after")) return;
    // On a kept text (E320), its row moves, and it with it.
    const row = e.target.closest?.("[data-row-key]:not(.collection-page__kept)");
    if (!row) return;
    e.preventDefault();
    const focus = e.target.closest?.("[data-focus-key]")?.dataset.focusKey ?? null;
    move(host, c, order, row.dataset.rowKey, e.key === "ArrowUp" ? "up" : "down", focus);
  });
}
