// src/lib/desk-list-choice.mjs
//
// Study's lists of sheets and of collections, chosen then acted on
// (Featherboa's Phase 11e; SITE-FEATHERBOA.md, "Select, then act": "The
// sheets' and collections' lists work the same way"; NB-11). A press on a row
// chooses it, Ctrl (⌘), Shift, and Space choose more (desk-choose.mjs), and
// while any are chosen the list's head row holds what can be done with them,
// each command unavailable with its reason where it can't act, as the
// Notebook's are (desk-notebook-place.mjs, `commandsFor`). Open comes first,
// on one row at a time (E286; BVJ, 2026-12-08): a browser opens no more than
// one new tab for one press, so a second row would fail unseen, and Enter or
// a double-click on a row opens it too.
//
// - **The list of sheets**: Open (one), Duplicate (one sheet), Add to
//   collection… (sheets, not the reader's templates, which no window offers a
//   collection either: add-records.js's "Sheet…" lists sheets alone), and
//   Delete….
// - **The list of collections**: Open (one) and Delete….
//
// The page of labels has its own (desk-label-list.mjs; E338), by the same
// rules (`statesOf`).
//
// Delete… asks in place and deletes everything chosen in one change, which
// one Ctrl+Z, or the bar's Undo, brings back; every kind waits in the Trash.
//
// Pure: records in, words out.

import { collectionName } from "./desk-collections.mjs";
import { TRASH_DAYS, canEdit } from "./desk-records.mjs";
import { sheetName } from "./desk-sheet-passages.mjs";
import { isOwnTemplate } from "./desk-sheets.mjs";

/** The commands at the end of the list of sheets' head row while rows are chosen, in order. */
export const SHEET_COMMANDS = Object.freeze([
  { key: "open", label: "Open" },
  { key: "duplicate", label: "Duplicate" },
  { key: "collect", label: "Add to collection…", popup: "dialog" },
  { key: "delete", label: "Delete…" },
]);

/** The list of collections' commands. */
export const COLLECTION_COMMANDS = Object.freeze([
  { key: "open", label: "Open" },
  { key: "delete", label: "Delete…" },
]);

/** Open's reason with more than one row chosen. */
export const OPEN_ONE = "Open works on one at a time.";

/** What Delete…'s question says when its write fails, as the Notebook's does. */
export const DELETE_FAILED = "That couldn’t be saved in this browser, so nothing was deleted. Try again.";

/**
 * Each command's state for the chosen records: `{ key, label, popup, ok,
 * reason }`. With nothing chosen nothing is ok, and nothing gives a reason.
 */
export function statesOf(commands, list, reasons) {
  return commands.map((c) => ({ ...c, ok: list.length > 0 && !reasons[c.key], reason: list.length ? reasons[c.key] ?? null : null }));
}

/** What the sheets' commands can do with the chosen sheets and templates. */
export function sheetCommandsFor(chosen) {
  const list = chosen ?? [];
  const one = list.length === 1 ? list[0] : null;
  const templates = list.filter(isOwnTemplate).length;
  return statesOf(SHEET_COMMANDS, list, {
    open: one ? null : OPEN_ONE,
    duplicate: !one
      ? "Duplicate works on one at a time."
      : isOwnTemplate(one)
        ? "Duplicate works on sheets. “New sheet…” starts one from a template."
        : !canEdit(one)
          ? "Made with a newer version of Study, so it can’t be duplicated here."
          : null,
    collect: !templates
      ? null
      : templates === list.length
        ? "A template can’t go in a collection."
        : "A template can’t go in a collection. Choose only sheets.",
    delete: null,
  });
}

/** What the collections' command can do with the chosen collections. */
export function collectionCommandsFor(chosen) {
  const list = chosen ?? [];
  return statesOf(COLLECTION_COMMANDS, list, { open: list.length === 1 ? null : OPEN_ONE, delete: null });
}

/** What one record is in these lists' words: "sheet," "template," or "collection." */
const kindOf = (r) => (r?.kind === "collection" ? "collection" : isOwnTemplate(r) ? "template" : "sheet");

/** Its name, as its row shows it. */
const nameOf = (r) => (r?.kind === "collection" ? collectionName(r) : sheetName(r));

const counted = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/**
 * Delete…'s words: the question it asks in place, its button, and what the
 * undo bar says after. One record is named ("the sheet “Advent 2
 * handout”"), as the row's Delete named it, and its bar says what that
 * Delete's did ("Advent 2 handout deleted.", "Template Lectio deleted.");
 * more are counted by kind ("the 2 sheets and 1 template").
 */
export function listDeleteWords(chosen) {
  const list = chosen ?? [];
  if (list.length === 1) {
    const [r] = list;
    const kind = kindOf(r);
    const name = nameOf(r);
    return {
      question: `Delete the ${kind} “${name}”? It waits in the Trash for ${TRASH_DAYS} days.`,
      confirm: "Delete",
      done: `${kind === "template" ? "Template " : ""}${name} deleted.`,
    };
  }
  const n = (k) => list.filter((r) => kindOf(r) === k).length;
  const subject = [
    [n("sheet"), "sheet", "sheets"],
    [n("template"), "template", "templates"],
    [n("collection"), "collection", "collections"],
  ]
    .filter(([count]) => count > 0)
    .map(([count, one, many]) => counted(count, one, many))
    .join(" and ");
  return {
    question: `Delete the ${subject}? They wait in the Trash for ${TRASH_DAYS} days.`,
    confirm: "Delete",
    done: `${subject} deleted.`,
  };
}
