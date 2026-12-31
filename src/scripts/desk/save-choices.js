// src/scripts/desk/save-choices.js
//
// Save, in the verse menu and the selection panel (E324; BVJ, 2026-12-12).
// Save is on the top line between Note and Bookmark, the pin its icon, and
// saves the menu's verses (a selection's whole verses) to the Notebook as a
// saved passage. Its press shows its choices under the line, as every top
// action's do (BS-02), in the form BVJ chose from the mock ("Way B"):
//
//   - "Save Romans 8:38–39 to your Notebook.", then Labels: a box for each
//     label and "New label" with Add (label-boxes.js), under each label
//     ticked "Add every saved passage labeled Advent automatically" with a
//     box for each collection (label-rules.js; BVJ, 2026-12-12: “should be
//     included from the beginning”), then Collections: a box for each, the
//     five changed last and "All 12 collections," and "New collection" with
//     Add (save-collections.js; BVJ: “It should be part of the menu
//     itself”), then the Save button. A collection is never asked for:
//     what goes in one is saved to the Notebook too (BVJ: “just notebook or
//     both”).
//     Nothing is saved until Save is pressed: BVJ, "the Save button being
//     included there and not just assuming a user knows it was already done."
//   - Save has focus, so Enter saves with nothing picked, and "Clicking save
//     should also close the menu." The undo bar says "Romans 8:38–39 saved."
//   - Labels show only once the verses are saved (BVJ, 2026-12-13: “labels
//     should only display on footnotes that have been saved,” then “same
//     with passages”), so Save on verses not saved yet is the line,
//     Collections, and Save.
//   - On verses saved exactly, the top line reads "Saved" (its pin filled),
//     and its press shows the same choices as they are, the labels with
//     them, with Unsave beside Save; either closes the menu. Saved passages may overlap, so only the
//     same verses count (`savedOn`).
//   - A saved passage made while saved passages are hidden says so, with
//     "Show saved passages" (their own setting, never the bookmarks').
//
// The write is one `store.change` (planSaveAll, desk-saved-passages.mjs), so
// the labels made, the saved passage, the collections' rules, and the
// collections are one step back for Ctrl+Z and the bar's Undo.

import { savedOn, recordReference } from "../../lib/desk-store-core.mjs";
import { canEdit } from "../../lib/desk-records.mjs";
import { planSaveAll, planUnsave, saveWords } from "../../lib/desk-saved-passages.mjs";
import { closePanel } from "../lit-panel.js";
import { kitButton } from "../panel-pieces.js";
import { collectionLink } from "./collections/add-passage.js";
import { busy, isBusy } from "./focus-keep.js";
import { undoEntry } from "./history.js";
import { labelBoxes } from "./label-boxes.js";
import { labelRules } from "./label-rules.js";
import { hiddenNotice } from "./note-settings.js";
import { collectionBoxes } from "./save-collections.js";
import { showNotice, showUndo } from "./undo-bar.js";

/** The saved passage on exactly these verses that this page may change, else null. */
export function savedHere(records, place) {
  const on = savedOn(records, place);
  return on.find(canEdit) ?? on[0] ?? null;
}

/**
 * A top action's word, changed in place ("Save" to "Saved"): its icon stays,
 * and the word is what a screen reader hears as its name.
 */
export function setActWord(button, word) {
  const text = [...button.childNodes].find((n) => n.nodeType === 3);
  if (text) text.textContent = word;
  else button.append(word);
}

/**
 * Draw Save as the verses stand: "Saved," its pin filled, on verses saved
 * exactly, else "Save." Read when the menu opens; a menu that saves closes.
 */
export async function drawSaveState(button, store, place) {
  const records = await store.byChapter(place.bookKey, place.chapter);
  const saved = Boolean(savedHere(records, place));
  setActWord(button, saved ? "Saved" : "Save");
  button.classList.toggle("desk-act--saved", saved);
}

/**
 * Save's choices for `place` (`{ bookKey, chapter, verse, endVerse }`): the
 * nodes to show under the top line, and the button to focus. `close` shuts
 * the menu once Save or Unsave has written (the verse menu's also lets go of
 * a selection).
 *
 * @param {{ store: object, ctx: () => object, place: object, chips?: boolean, acting?: () => void, close?: () => void }} o
 * @returns {Promise<{ nodes: HTMLElement[], focus: HTMLElement }>}
 */
export async function saveChoices({ store, ctx, place, chips = false, acting = () => {}, close = closePanel }) {
  const records = await store.all();
  const current = savedHere(records, place);
  const ref = recordReference({ kind: "savedPassage", ...place });

  const box = document.createElement("div");
  box.className = "desk-save-choices";
  if (!current) {
    const lead = document.createElement("p");
    lead.className = "desk-save-choices__lead";
    lead.textContent = `Save ${ref} to your Notebook.`;
    box.append(lead);
  }
  // Labels, and the rules under them, only on what is saved (BVJ, 2026-12-13).
  const rules = current ? labelRules() : null;
  const labels = current ? labelBoxes({ onChange: () => rules.draw(labels.list()) }) : null;
  const collections = collectionBoxes();
  if (labels) {
    rules.open(records);
    labels.open(records, current);
    box.append(labels.el, rules.el);
  }
  collections.open(records, { record: current, place });
  box.append(collections.el);

  const error = document.createElement("p");
  error.className = "desk-editor__error";
  error.setAttribute("role", "alert");
  error.hidden = true;

  const foot = document.createElement("div");
  foot.className = "desk-save-choices__foot";
  const save = kitButton("Save", { level: "filled" });
  save.setAttribute("aria-label", current ? `Save changes to ${ref}` : `Save ${ref} to your Notebook`);
  let unsave = null;
  if (current) {
    unsave = kitButton("Unsave", { level: chips ? "tinted" : "plain" });
    unsave.setAttribute("aria-label", `Unsave ${ref}`);
    foot.append(unsave);
  }
  foot.append(save);
  box.append(error, foot);

  const fail = (err, button, release) => {
    console.error("Study: the passage wasn't saved", err);
    error.hidden = false;
    error.textContent = "That couldn’t be saved in this browser, so nothing changed. Try again.";
    release();
    button.focus({ preventScroll: true });
  };

  save.addEventListener("click", async () => {
    if (isBusy(save) || (unsave && isBusy(unsave))) return;
    acting();
    const release = busy(save);
    error.hidden = true;
    const { client, contentVersion } = ctx();
    const stamp = { now: new Date().toISOString(), client, contentVersion };
    const ask = { id: current?.id ?? null, place: current ? null : place, labels: labels?.boxes() ?? [] };
    const also = { rules: rules?.changes() ?? [], picks: collections.picks(), fresh: collections.fresh() };
    let outcome = null;
    try {
      await store.change(async (reads) => {
        outcome = await planSaveAll(reads, ask, stamp, also);
        return outcome.problem ? null : outcome.plan;
      });
    } catch (err) {
      fail(err, save, release);
      return;
    }
    if (outcome?.problem) {
      error.hidden = false;
      error.textContent = outcome.problem;
      release();
      return;
    }
    close();
    if (!outcome?.plan) return;
    const entry = store.lastEntry();
    const own = outcome.plan.put.some((r) => r.id === outcome.record.id);
    const { words, link } = saveWords({ ref, made: outcome.made, updated: own, collections: outcome.collections, rules: outcome.rules });
    const hidden = outcome.made ? hiddenNotice("saved", words) : null;
    if (hidden) showUndo(hidden.message, hidden.show, { label: hidden.label });
    else showUndo(words, () => undoEntry(entry), { link: link ? collectionLink(link) : null });
  });

  unsave?.addEventListener("click", async () => {
    if (isBusy(save) || isBusy(unsave)) return;
    acting();
    const release = busy(unsave);
    let plan = null;
    try {
      plan = await store.change(({ all }) => all().then((rs) => planUnsave(rs, current.id, ctx())));
    } catch (err) {
      fail(err, unsave, release);
      return;
    }
    close();
    const entry = plan ? store.lastEntry() : null;
    if (entry) showUndo(`${ref} unsaved.`, () => undoEntry(entry));
    else showNotice(`${ref} isn’t saved any more.`);
  });

  return { nodes: [box], focus: save };
}
