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
//     included from the beginning”), then the Save button.
//     Nothing is saved until Save is pressed: BVJ, "the Save button being
//     included there and not just assuming a user knows it was already done."
//   - Save has focus, so Enter saves with nothing picked, and "Clicking save
//     should also close the menu." The undo bar says "Romans 8:38–39 saved."
//   - On verses saved exactly, the top line reads "Saved" (its pin filled),
//     and its press shows the same choices as they are, with Unsave beside
//     Save; either closes the menu. Saved passages may overlap, so only the
//     same verses count (`savedOn`).
//   - A saved passage made while saved passages are hidden says so, with
//     "Show saved passages" (their own setting, never the bookmarks').
//
// Collections join the choices with Collections' own build (PR B). The
// write is one `store.change` (planSaveChoices, desk-saved-passages.mjs, and
// planLabelRules, desk-label-rules.mjs), so the labels made, the saved
// passage, and the collections' rules are one step back for Ctrl+Z and the
// bar's Undo.

import { planWrite, savedOn, recordReference } from "../../lib/desk-store-core.mjs";
import { canEdit } from "../../lib/desk-records.mjs";
import { planLabelRules, rulesSaid } from "../../lib/desk-label-rules.mjs";
import { planSaveChoices, planUnsave } from "../../lib/desk-saved-passages.mjs";
import { savedMessage } from "../../lib/desk-announce.mjs";
import { closePanel } from "../lit-panel.js";
import { kitButton } from "../panel-pieces.js";
import { collectionLink } from "./collections/add-passage.js";
import { busy, isBusy } from "./focus-keep.js";
import { undoEntry } from "./history.js";
import { labelBoxes } from "./label-boxes.js";
import { labelRules } from "./label-rules.js";
import { hiddenNotice } from "./note-settings.js";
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
 * nodes to show under the top line, and the button to focus.
 *
 * @param {{ store: object, ctx: () => object, place: object, chips?: boolean, acting?: () => void }} o
 * @returns {Promise<{ nodes: HTMLElement[], focus: HTMLElement }>}
 */
export async function saveChoices({ store, ctx, place, chips = false, acting = () => {} }) {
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
  const rules = labelRules();
  const labels = labelBoxes({ onChange: () => rules.draw(labels.list()) });
  rules.open(records);
  labels.open(records, current);
  box.append(labels.el, rules.el);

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
    const boxes = labels.boxes();
    const asks = rules.changes();
    let outcome = null;
    let refusedBy = null;
    let changed = [];
    try {
      await store.change(async ({ get, all }) => {
        refusedBy = null;
        changed = [];
        let read = null;
        const reads = { get, all: async () => (read ??= await all()) };
        outcome = await planSaveChoices(reads, { id: current?.id ?? null, place: current ? null : place, labels: boxes }, stamp);
        if (outcome.problem) return null;
        if (!asks.length) return outcome.plan;
        // The collections read with the saved passage and the labels as this write leaves them.
        const after = [...(await reads.all()).filter((r) => r?.id !== outcome.record.id), outcome.record, ...outcome.labelsMade];
        const ruled = planLabelRules(after, asks, outcome.labelIds, stamp);
        if (ruled.refused) {
          refusedBy = ruled.refused;
          return null;
        }
        changed = ruled.changed;
        const put = [...(outcome.plan?.put ?? []), ...ruled.put];
        return put.length ? planWrite({ put, remove: [] }) : null;
      });
    } catch (err) {
      fail(err, save, release);
      return;
    }
    const problem = outcome?.problem ?? refusedBy;
    if (problem) {
      error.hidden = false;
      error.textContent = problem;
      release();
      return;
    }
    closePanel();
    if (!outcome?.plan && !changed.length) return;
    const entry = store.lastEntry();
    const parts = [];
    if (outcome.plan) parts.push(outcome.made ? savedMessage(ref) : `Saved passage on ${ref} updated.`);
    const ruled = rulesSaid(changed);
    if (ruled.words) parts.push(ruled.words);
    const said = parts.join(" ");
    const hidden = outcome.made ? hiddenNotice("saved", said) : null;
    if (hidden) showUndo(hidden.message, hidden.show, { label: hidden.label });
    else showUndo(said, () => undoEntry(entry), { link: ruled.link ? collectionLink(ruled.link) : null });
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
    closePanel();
    const entry = plan ? store.lastEntry() : null;
    if (entry) showUndo(`${ref} unsaved.`, () => undoEntry(entry));
    else showNotice(`${ref} isn’t saved any more.`);
  });

  return { nodes: [box], focus: save };
}
