// src/lib/desk-sheet-from-sheet.mjs
//
// Parts of another sheet put on this one (Featherboa's Phase 11e; ST-39,
// ST-67; SITE-FEATHERBOA.md, "What each place shows beside it": "Another
// sheet is there to copy from"). The Sheet tab beside a sheet
// (src/scripts/desk/sheets/sheet-beside.js) offers the parts it shows, and
// the editor puts them on through `putParts`, which calls `sheetParts` over
// the sheet as saved, inside the one change that adds them, so one Ctrl+Z
// takes them all back. Pure; test/desk-sheet-from-sheet.test.js.
//
// The rules:
// - **A part goes on whole, under a new id**, as Duplicate copies a sheet's
//   (`duplicateSheet`, desk-sheets.mjs): its words, a passage's blanks,
//   footnotes, and comparison copy, Leader only, the minutes, and its
//   prompts. Nothing links it back to the sheet it came from. The other
//   sheet is cleaned first, as an edit cleans a sheet (`cleanSheetText`;
//   DI3-6), so a part goes on in the canonical form.
// - **In the other sheet's order**, whatever order the rows were chosen in.
// - **A part the sheet holds already, word for word, isn't put on again**
//   (`alreadyOn`): every field but the id the same, so choosing every row
//   again after taking some brings only the rest. They are counted against
//   the sheet as it was before this add, one for one, so a sheet with one
//   "Pray." takes the second of two. A part with no words of its own (a
//   space to write, a page break, an empty text or question part) always
//   goes on, since two alike is how a sheet is laid out.
// - **A second key terms box is refused** (`keyTermsHeld`), as `addModule`
//   refuses one: a sheet holds one, which lists every passage's terms.
// - **A part of a type this version doesn't know stays behind** (`unknown`;
//   format principle 6): the tab offers none, and this skips any it is given.
//   So does every part of a sheet in a newer format (`canEdit`), whose known
//   parts may hold what this version can't check.
// - **The sheet's limits are fitted** (300 parts, 512 KB) as
//   `collectionSheetParts` fits them: in order, stopping at the first part
//   that doesn't fit (`limit`, "parts" or "size"), the rest `leftOut`.

import { MODULE_TYPES, SHEET_LIMITS, cleanSheetText } from "./desk-sheet-format.mjs";
import { canEdit, newId as newIdDefault } from "./desk-records.mjs";
import { SIZE_MARGIN, jsonBytes } from "./desk-collection-sheet.mjs";

/** The kinds of part that hold no words of their own. */
const LAYOUT = new Set(["space", "pageBreak"]);

/** Whether a part goes on even when the sheet has one just like it: it holds no words. */
const isLayout = (m) => LAYOUT.has(m.type) || ((m.type === "text" || m.type === "question") && !m.html && !m.answer);

/** A JSON value written with its keys in order, so two parts compare by what they hold. */
function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const keys = Object.keys(value)
      .filter((k) => value[k] !== undefined)
      .sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

/** What a part holds, without its id: equal for two parts that say the same. */
export function partKey(m) {
  const { id: _id, ...rest } = m ?? {};
  return canonical(rest);
}

/**
 * The parts of `from` named by `only` (their ids), as they go on `sheet`.
 *
 * @param {object} from the other sheet (a record of kind "sheet")
 * @param {{ modules: object[] } | null} sheet the sheet as saved now
 * @param {{ only?: Iterable<string>, newId?: () => string }} [opts]
 * @returns {{ parts: object[], added: number, alreadyOn: number, keyTermsHeld: number,
 *   unknown: number, leftOut: number, limit: null | "parts" | "size" }}
 */
export function sheetParts(from, sheet, { only = [], newId = newIdDefault } = {}) {
  const want = new Set(only);
  const source = cleanSheetText(from);
  const chosen = (Array.isArray(source?.modules) ? source.modules : []).filter((m) => m && want.has(m.id));
  const none = { parts: [], added: 0, alreadyOn: 0, keyTermsHeld: 0, unknown: 0, leftOut: 0, limit: null };
  if (!canEdit(source)) return { ...none, unknown: chosen.length };
  const target = cleanSheetText(sheet);
  const modules = Array.isArray(target?.modules) ? target.modules : [];
  // How many of each part the sheet held before this add, by what it holds.
  const held = new Map();
  for (const m of modules) {
    if (!m || isLayout(m)) continue;
    const key = partKey(m);
    held.set(key, (held.get(key) ?? 0) + 1);
  }
  let hasKeyTerms = modules.some((m) => m?.type === "keyTerms");
  let room = Math.max(0, SHEET_LIMITS.modules - modules.length);
  let bytes = (sheet ? jsonBytes(sheet) : 0) + SIZE_MARGIN;
  let limit = null;
  const parts = [];
  let alreadyOn = 0;
  let keyTermsHeld = 0;
  let unknown = 0;
  let leftOut = 0;
  for (const m of chosen) {
    if (!MODULE_TYPES.includes(m.type)) {
      unknown += 1;
      continue;
    }
    // A sheet holds one key terms box, whatever it leaves out, so that rule speaks first.
    if (m.type === "keyTerms" && hasKeyTerms) {
      keyTermsHeld += 1;
      continue;
    }
    const key = isLayout(m) ? null : partKey(m);
    if (key && (held.get(key) ?? 0) > 0) {
      held.set(key, held.get(key) - 1);
      alreadyOn += 1;
      continue;
    }
    if (limit) {
      leftOut += 1;
      continue;
    }
    const part = { ...m, id: newId() };
    const size = jsonBytes(part) + 1;
    if (room < 1) limit = "parts";
    else if (bytes + size > SHEET_LIMITS.bytes) limit = "size";
    if (limit) {
      leftOut += 1;
      continue;
    }
    room -= 1;
    bytes += size;
    if (m.type === "keyTerms") hasKeyTerms = true;
    parts.push(part);
  }
  return { parts, added: parts.length, alreadyOn, keyTermsHeld, unknown, leftOut, limit };
}

/** "1 part" or "3 parts". */
const partsWords = (n) => (n === 1 ? "1 part" : `${n} parts`);

/**
 * What else the reader is told when parts go on, or none do: each sentence
 * starts with a space, so it follows the first. `full` says the sheet was
 * full (the parts went on), else that they didn't fit, as a collection's
 * words do (`extras`, collections/collection-sheet.js).
 */
export function fromSheetExtras(r, { full = false } = {}) {
  const out = [];
  if (r.alreadyOn > 0) out.push(`${partsWords(r.alreadyOn)} ${r.alreadyOn === 1 ? "was" : "were"} on this sheet already.`);
  if (r.keyTermsHeld > 0) out.push("This sheet already has a Key terms box, so that one wasn’t added.");
  if (r.leftOut > 0) out.push(`${partsWords(r.leftOut)} ${r.leftOut === 1 ? "wasn’t" : "weren’t"} added; ${full ? "the sheet was full" : "they didn’t fit the sheet"}.`);
  if (r.unknown > 0) out.push(`${partsWords(r.unknown)} made by a newer version of Study ${r.unknown === 1 ? "wasn’t" : "weren’t"} added.`);
  return out.map((t) => ` ${t}`).join("");
}

/** What the undo bar says when parts went on: "2 parts added from “Echo study.”" and what else happened. */
export function fromSheetSaid(r, name) {
  return `${partsWords(r.parts.length)} added from “${name}.”${fromSheetExtras(r, { full: true })}`;
}

/** What the reader is told when nothing chosen goes on. */
export function fromSheetNone(r) {
  const missed = r.alreadyOn + r.keyTermsHeld + r.leftOut + r.unknown;
  const only = (n) => n > 0 && n === missed;
  if (only(r.alreadyOn)) return "Everything chosen is on this sheet already, so nothing was added.";
  if (only(r.keyTermsHeld)) return "This sheet already has a Key terms box, so nothing was added.";
  if (only(r.leftOut)) return "The sheet has no room for what’s chosen, so nothing was added.";
  if (missed > 0) return `Nothing was added.${fromSheetExtras(r)}`;
  return "Nothing chosen can go on this sheet.";
}
