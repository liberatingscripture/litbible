// src/scripts/desk/row-chips.js
//
// What a record has, and what the reader can do with it: the two lines under
// a row's words (BVJ, 2026-12-01, for BDR's E254 and E255). **Chips are what
// the record has**, in one line that wraps: its labels first, each a tag and
// the label's name, then the collections it is in, each the collections' glyph
// and the collection's name, in place of E202's "In Advent small group" and
// "In 2 collections." **Words are what the reader can do** (`commandLine`):
// Edit, Label…, Add to collection…, and, at the line's far end, Delete or
// Remove.
//
// A chip opens a small menu and goes nowhere by itself (BVJ: "yes, small
// menu," since a chip that was a link would "unexpectedly navigate away from
// the Read page"). A collection's has "Open Advent small group," the one
// choice that leaves the page (in Study its place opens here), and "Take out
// of this collection," as the collections' window takes a record out. A
// label's has "Show only Advent" and "Remove this label." The first narrows
// the list where it has a label filter; This verse and a collection have none,
// so there it opens the Notebook tab at the bookmark's chapter, narrowed (BVJ,
// 2026-12-02: "I suppose it should open Notebook tab to fulfill the request").
// Taking out and removing are one change each, with the undo bar, and focus
// goes to the row's next chip, else its first command.
//
// The same chips stand in the Notebook tab, This verse, the Notebook's place,
// and a collection's rows. The collections keep themselves current
// (`keepCollections`: one listener and one read for every row of a store).

import { icon } from "../../lib/icons.mjs";
import { ITEM_KINDS, collectionName } from "../../lib/desk-collections.mjs";
import { collectionTooBig } from "../../lib/desk-collection-format.mjs";
import { planSetLabelOnAll, shownLabels } from "../../lib/desk-labels.mjs";
import { canEdit } from "../../lib/desk-records.mjs";
import { planWrite, recordReference } from "../../lib/desk-store-core.mjs";
import { openButtonMenu } from "./button-menu.js";
import { collectionHref, openCollectionHere } from "./collections/add-passage.js";
import { keepCollections, takeOut } from "./collections/collections-popover.js";
import { make } from "./dom.js";
import { undoEntry } from "./history.js";
import { nameOf } from "./record-words.js";
import { showNotice, showUndo } from "./undo-bar.js";

const GLYPHS = { label: "tag", collection: "collection" };
const KINDS = { label: "Label", collection: "Collection" };
const UNSAVED = "That couldn’t be saved in this browser, so nothing changed. Try again.";

/** The chip menu that is open: `{ button, close }`. */
let open = null;

/** A chip: a button with its menu, or plain words where there is nothing to press (the Trash, paper). */
function chipItem({ kind, name }, { press = null, tabbable = true }) {
  const li = make("li", "desk-chips__item");
  const chip = make(press ? "button" : "span", "kit-chip");
  chip.innerHTML = icon(GLYPHS[kind], { size: 14 });
  if (press) {
    chip.type = "button";
    // The name holds the words on it (WCAG 2.5.3) and says which of the two it is.
    chip.setAttribute("aria-label", `${KINDS[kind]}: ${name}`);
    chip.setAttribute("aria-haspopup", "menu");
    chip.setAttribute("aria-expanded", "false");
    if (!tabbable) chip.tabIndex = -1;
    chip.addEventListener("click", () => {
      if (open?.button !== chip) return press(chip);
      open.close(false);
      chip.focus({ preventScroll: true });
    });
  } else {
    chip.append(make("span", "sr-only", `${KINDS[kind]}: `));
  }
  chip.append(make("span", "kit-chip__name", name));
  li.append(chip);
  return li;
}

function openMenu(chip, label, items, onPick) {
  open?.close(false);
  const handle = openButtonMenu({
    button: chip,
    id: "deskChipMenu",
    label,
    items,
    className: "desk-chips__menu",
    onPick: (type, e) => {
      // A choice that stays leaves focus on the chip while it is written.
      if (type !== "open") chip.focus({ preventScroll: true });
      onPick(type, e);
    },
    onClose: (close) => {
      if (open?.close === close) open = null;
    },
  });
  open = { button: chip, close: handle.close };
}

/** "Bookmark on John 1:14", as the undo bar says it. */
const nameOfRecord = (record, reference) => `${nameOf(record)}${reference ? ` on ${reference}` : ""}`;

/**
 * A record's chips, or null for a record that can have none. Hidden while it
 * has none, since a collection may take it while the row stands.
 *
 * @param {object} record
 * @param {object} options
 * @param {Map<string, object>} options.labelsById `labelMap`'s
 * @param {object | null} [options.store] with none, only its labels, plain
 * @param {(() => object) | null} [options.ctx]
 * @param {object[] | null} [options.records] the notebook as the caller has just read it
 * @param {string} [options.reference]
 * @param {boolean} [options.pressable] false where a chip is plain words (paper, the Trash)
 * @param {boolean} [options.tabbable] false in a list of options, where a chip
 *   is the pointer's way only (the keyboard has the row's commands)
 * @param {string | null} [options.except] a collection left out: the one whose rows these are
 * @param {boolean} [options.named] "Take out of Advent small group": the
 *   collection by name, where "this collection" would be the page's own
 * @param {{ chosen(): string | null, choose(labelId: string | null): unknown } | null} [options.showOnly]
 *   the list's label filter
 * @param {((labelId: string) => unknown) | null} [options.openOnly] with no
 *   label filter here: opens the Notebook narrowed to the label, focus with it
 * @param {(() => unknown) | null} [options.redraw] draws the list again after a label is removed
 * @param {(() => Element | null) | null} [options.root] what holds the rows, kept through a redraw
 * @param {(() => Element | null) | null} [options.fallback] where focus goes once no row is left
 * @param {((index: number) => unknown) | null} [options.after] draws again and places focus itself
 * @param {((index: number) => string) | null} [options.focusKey] a chip's `data-focus-key`
 * @returns {HTMLUListElement | null}
 */
export function rowChips(record, options) {
  const { labelsById, store = null, ctx = null, records = null, pressable = true, tabbable = true, except = null, named = false } = options;
  const { showOnly = null, openOnly = null, redraw = null, root = null, fallback = null, after = null, focusKey = null } = options;
  const reference = options.reference ?? recordReference(record) ?? "";
  const labels = shownLabels(record, labelsById);
  const collects = Boolean(store) && ITEM_KINDS.includes(record.kind);
  if (!labels.length && !collects) return null;
  const can = pressable && Boolean(store && ctx);
  const editable = canEdit(record);

  const ul = make("ul", "desk-chips");
  let held = [];
  let drawn = null;
  let kept = null;

  function draw() {
    const collections = held.filter((c) => c.id !== except);
    const chips = [
      ...labels.map((l) => ({ kind: "label", id: l.id, name: l.name })),
      ...collections.map((c) => ({ kind: "collection", id: c.id, name: collectionName(c) })),
    ];
    const says = JSON.stringify(chips);
    if (says === drawn) return;
    drawn = says;
    // Focus on a chip stays on it, else on the one that took its place.
    const had = [...ul.querySelectorAll(".kit-chip")].indexOf(document.activeElement);
    if (open && ul.contains(open.button)) open.close(false);
    ul.replaceChildren(...chips.map((c) => chipItem(c, { tabbable, press: can ? (chip) => menuFor(c, chip) : null })));
    if (focusKey) [...ul.querySelectorAll("button.kit-chip")].forEach((b, i) => (b.dataset.focusKey = focusKey(i)));
    ul.hidden = chips.length === 0;
    ul.setAttribute("aria-label", labels.length && collections.length ? "Labels and collections" : labels.length ? "Labels" : "Collections");
    if (had >= 0) focusIn(ul.closest("[data-id]"), had);
  }

  function menuFor(c, chip) {
    if (c.kind === "collection") return collectionMenu(c, chip);
    const only = showOnly?.chosen() === c.id;
    const items = [
      ...(showOnly || openOnly ? [{ type: "only", label: only ? "Show all again" : `Show only ${c.name}` }] : []),
      ...(editable ? [{ type: "remove", label: "Remove this label" }] : []),
    ];
    openMenu(chip, `Label: ${c.name}`, items, (type) => {
      if (type !== "only") return removeLabel(c, chip);
      if (showOnly) return redrawn(placeOf(chip), () => showOnly.choose(only ? null : c.id));
      openOnly(c.id);
    });
  }

  function collectionMenu(c, chip) {
    const items = [
      { type: "open", label: `Open ${c.name}`, href: collectionHref(c.id) },
      ...(editable ? [{ type: "out", label: named ? `Take out of ${c.name}` : "Take out of this collection" }] : []),
    ];
    openMenu(chip, `Collection: ${c.name}`, items, (type, e) => {
      if (type === "out") return leave(c, chip);
      // A plain press opens its place here in Study; elsewhere the link goes.
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
      if (openCollectionHere(c.id)) e.preventDefault();
    });
  }

  async function removeLabel(c, chip) {
    const at = placeOf(chip);
    let done = null;
    try {
      // Read and written together, so another tab's edit isn't overwritten.
      await store.change(async ({ all }) => {
        done = planSetLabelOnAll(await all(), [record.id], c.id, false, ctx());
        return done.ok ? planWrite(done.plan) : null;
      });
    } catch (err) {
      console.error("Study: the label wasn’t removed", err);
      showNotice(UNSAVED);
      return;
    }
    if (!done?.ok) {
      showNotice(done?.reason === "readonly" ? "This item was saved by a newer version, so its labels can’t change here." : "That item isn’t in the Notebook any more.");
      return;
    }
    if (done.plan.put.length) {
      const entry = store.lastEntry();
      showUndo(`Label “${c.name}” removed from the ${nameOf(record).toLowerCase()}${reference ? ` on ${reference}` : ""}.`, () => undoEntry(entry));
    }
    await redrawn(at);
  }

  async function leave(c, chip) {
    const at = placeOf(chip);
    let result = null;
    try {
      result = await takeOut({ store, ctx, collectionId: c.id, recordId: record.id });
    } catch (err) {
      console.error("Study: the collection wasn’t changed", err);
      showNotice(UNSAVED);
      return;
    }
    const { plan, ruled } = result;
    if (plan?.missing || plan?.gone || plan?.refused) {
      showNotice(
        plan.missing
          ? "That item isn’t in the Notebook any more."
          : plan.gone
            ? "That collection isn’t there any more."
            : collectionTooBig(plan.refused)
              ? "That collection is full, so nothing changed."
              : UNSAVED,
      );
      return;
    }
    if (plan?.changed) {
      const entry = store.lastEntry();
      showUndo(`${nameOfRecord(record, reference)} ${ruled ? "left out of" : "removed from"} ${c.name}.`, () => undoEntry(entry));
    }
    await redrawn(at, null); // its chips keep themselves; nothing else on the row has changed
  }

  /** Where a chip is, kept before a write: its row among the rows, and its own place in the row. */
  function placeOf(chip) {
    const rows = rowsIn();
    return {
      row: rows.findIndex((r) => r.contains(chip)),
      chip: [...ul.querySelectorAll(".kit-chip")].indexOf(chip),
    };
  }

  const rootNow = () => root?.() ?? ul.closest("[data-id]")?.parentElement ?? null;
  const rowsIn = () => [...(rootNow()?.querySelectorAll("[data-id]") ?? [])];

  /** The list drawn again after a change made from a chip, and focus where the reader was. */
  async function redrawn(at, draws = redraw) {
    if (after) return after(at.chip);
    const keep = rootNow(); // before the drawing takes this row away
    await draws?.();
    await kept?.refresh();
    const rows = [...(keep?.querySelectorAll("[data-id]") ?? [])];
    const row = rows.find((r) => r.dataset.id === record.id) ?? null;
    if (row) return focusIn(row, at.chip);
    const next = rows[Math.min(Math.max(at.row, 0), rows.length - 1)];
    if (next) focusIn(next, -1);
    else fallback?.()?.focus({ preventScroll: true });
  }

  if (collects) {
    kept = keepCollections(ul, {
      store,
      recordId: record.id,
      records,
      show: (collections) => {
        held = collections;
        draw();
      },
    });
  }
  draw();
  return ul;
}

const CHIPS = ".desk-chips button.kit-chip";
const COMMANDS = ".desk-item__commands button";

/** Focus in a row: its chip at `index` or the last one, else its first command, else the first thing in it that takes focus. */
function focusIn(row, index) {
  if (!row) return;
  if (row.getAttribute("role") === "option") return row.focus({ preventScroll: true });
  const chips = index < 0 ? [] : [...row.querySelectorAll(CHIPS)];
  const target = chips[Math.min(index, chips.length - 1)] ?? row.querySelector(COMMANDS) ?? row.querySelector("a[href], button");
  target?.focus({ preventScroll: true });
}

/**
 * Focus on a row's chip or command, kept through a drawing of its list: call
 * it before the rows go, and what it returns once the new ones stand. A list
 * is drawn at every change to the notebook, another tab's too, and more than
 * once for the first write of a visit.
 *
 * @param {Element} list what holds the rows
 * @returns {() => void}
 */
export function holdRowFocus(list) {
  const at = document.activeElement;
  const row = at && list.contains(at) ? at.closest("[data-id]") : null;
  const chip = row ? [...row.querySelectorAll(CHIPS)].indexOf(at) : -1;
  const command = row ? [...row.querySelectorAll(COMMANDS)].indexOf(at) : -1;
  if (chip < 0 && command < 0) return () => {};
  const id = row.dataset.id;
  return () => {
    // Only where the drawing dropped it: anything that took focus keeps it.
    if (document.activeElement && document.activeElement !== document.body) return;
    const again = [...list.querySelectorAll("[data-id]")].find((r) => r.dataset.id === id);
    if (!again) return;
    if (chip >= 0) focusIn(again, chip);
    else again.querySelectorAll(COMMANDS)[command]?.focus({ preventScroll: true });
  };
}

/**
 * The line of what the reader can do with a row, in words, under its chips:
 * the buttons given, in order. Null with none. Delete or Remove stands at the
 * line's far end (desk.css), so it is last.
 */
export function commandLine(...buttons) {
  const shown = buttons.filter(Boolean);
  if (!shown.length) return null;
  const line = make("div", "desk-item__commands");
  line.append(...shown);
  return line;
}
