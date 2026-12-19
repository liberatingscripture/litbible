// src/scripts/desk/saved-passage-form.js
//
// The Save window (E324), in the shared floating panel, as the bookmark's
// window is. Two ways:
//
//   - "Edit saved passage," a saved passage's Edit… from a Notebook row: its
//     Verses, which move it (read as the search box reads a reference), and
//     Unsave beside Save, which puts it in the trash, as the menu's does.
//   - "Save passage," a passage not saved yet: This verse's Save… with its
//     verse in the field, and a collection's Passage… (Add ▾ and a seam's
//     Add, E306) with the field empty and that collection ticked, its seam
//     kept (BVJ, 2026-12-12: a passage put in a collection is always saved
//     to the Notebook too). Verses saved already are that saved passage.
//
// Both hold what Save in the verse menu holds: Collections
// (save-collections.js), and on a saved passage its Labels (label-boxes.js),
// under each label ticked the collections that add every saved passage with
// it (label-rules.js; Q415). Labels show only once it is saved (BVJ,
// 2026-12-13: “labels should only display on footnotes that have been
// saved,” then “same with passages”). Nothing is
// written until Save, which writes the labels made, the saved passage, the
// rules, and the collections in one change (planSaveAll): one step back for
// Ctrl+Z and the undo bar.

import { icon } from "../../lib/icons.mjs";
import { passagePlace, planSaveAll, planUnsave, saveWords } from "../../lib/desk-saved-passages.mjs";
import { recordReference } from "../../lib/desk-store-core.mjs";
import { parseReference } from "../search-core.js";
import { closePanel, showPanel } from "../lit-panel.js";
import { collectionLink } from "./collections/add-passage.js";
import { busy as holdButton, isBusy } from "./focus-keep.js";
import { undoEntry } from "./history.js";
import { labelBoxes } from "./label-boxes.js";
import { labelRules } from "./label-rules.js";
import { collectionBoxes } from "./save-collections.js";
import { showNotice, showUndo } from "./undo-bar.js";

let seq = 0;

/** A place's reference, as a saved passage on it would be named. */
const placeReference = (place) => (place ? recordReference({ kind: "savedPassage", ...place }) : "");

/**
 * @param {object} options
 * @param {Element | { getBoundingClientRect(): DOMRect }} options.trigger what the panel opens beside
 * @param {object} options.store
 * @param {() => object} options.ctx
 * @param {object | null} [options.record] the saved passage being edited; none for a new one
 * @param {{ bookKey: string, chapter: number, verse: number, endVerse?: number } | null} [options.place]
 *   a new one's verses, filled in to start
 * @param {{ collectionId: string, name?: string, before?: string | null } | null} [options.tick]
 *   a collection ticked to start, and the row of its My order a passage goes before
 * @param {(saved: { record: object, put: object[] }) => void} [options.onSaved] after a write
 * @param {Element} [options.restoreFocus]
 */
export function openSavedPassageForm({ trigger, store, ctx, record = null, place = null, tick = null, onSaved = null, restoreFocus = null }) {
  const n = ++seq;
  const editing = Boolean(record);
  const ref = editing ? recordReference(record) : placeReference(place);

  const panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", `deskSavedTitle${n}`);
  panel.tabIndex = -1;
  panel.classList.add("lit-panel--menu", "desk-editor", "desk-bookmark-form", "desk-saved-form");
  panel.setAttribute("data-desk-editor", "");

  panel.innerHTML = `
    <div class="lit-panel__header">
      <p class="lit-panel__heading" id="deskSavedTitle${n}">${editing ? "Edit saved passage" : "Save passage"}</p>
      <button type="button" class="lit-panel__close" aria-label="Close">${icon("close")}</button>
    </div>
    <div class="desk-bookmark-form__field">
      <label for="deskSavedVerses${n}">Verses</label>
      <input type="text" class="desk-bookmark-form__verse" id="deskSavedVerses${n}" autocomplete="off"
        spellcheck="false" placeholder="John 3:16–18" />
    </div>
    ${editing ? "" : `<p class="desk-save-choices__lead">It’s saved to your Notebook too.</p>`}
    <p class="desk-editor__error" role="alert" hidden></p>
    <div class="desk-editor__actions">
      ${editing ? `<button type="button" class="desk-editor__delete">Unsave</button>` : ""}
      <button type="button" class="desk-editor__cancel">Cancel</button>
      <button type="button" class="desk-editor__save">Save</button>
    </div>`;

  // The verses as the field shows them; only different ones are read again.
  const versesInput = panel.querySelector(".desk-bookmark-form__verse");
  versesInput.value = ref;

  // Under the labels, the collections that add every saved passage with a
  // label ticked, then the collections themselves, as the menu's Save draws them.
  // Labels and their rules only on a saved passage (BVJ, 2026-12-13).
  const rules = editing ? labelRules() : null;
  const labels = editing ? labelBoxes({ onChange: () => rules.draw(labels.list()) }) : null;
  const collections = collectionBoxes();
  const lead = panel.querySelector(".desk-save-choices__lead");
  (lead ?? panel.querySelector(".desk-bookmark-form__field")).after(...(labels ? [labels.el, rules.el] : []), collections.el);
  if (labels) labels.el.hidden = true;
  collections.el.hidden = true;

  // Save waits for this read, so a box ticked to start (a collection's
  // Passage…) is never lost to a quick Enter.
  const ready = (store?.all?.() ?? Promise.resolve(null))
    .then((records) => {
      if (!records) return;
      const own = editing ? (records.find((r) => r?.id === record.id && r.kind === "savedPassage") ?? record) : null;
      if (labels) {
        rules.open(records);
        labels.open(records, own);
        labels.el.hidden = false;
      }
      collections.open(records, { record: own, place, tick });
      collections.el.hidden = false;
    })
    .catch(() => {});

  const error = panel.querySelector(".desk-editor__error");
  const saveButton = panel.querySelector(".desk-editor__save");
  const unsaveButton = panel.querySelector(".desk-editor__delete");
  unsaveButton?.setAttribute("aria-label", `Unsave ${ref}`);
  const busyNow = () => isBusy(saveButton) || Boolean(unsaveButton && isBusy(unsaveButton));

  const say = (problem) => {
    error.hidden = !problem;
    error.textContent = problem ?? "";
  };

  function fail(err, release) {
    console.error("Study: the saved passage wasn't saved", err);
    say("That couldn’t be saved in this browser, so nothing changed. Try again.");
    release();
  }

  /** A new one's verses: the place it opened with, or what the field reads. */
  function newPlace() {
    const typed = versesInput.value.trim();
    if (place && typed === ref) return { place, problem: null };
    if (!typed) return { place: null, problem: "Type the verses first, such as John 3:16–18." };
    return passagePlace(parseReference(typed.replace(/[–—]/g, "-")) ?? {});
  }

  async function save() {
    // One save at a time; aria-disabled, so focus stays on the button (NB8-8).
    if (busyNow()) return;
    let where = null;
    if (!editing) {
      const read = newPlace();
      if (read.problem) {
        say(read.problem);
        versesInput.focus({ preventScroll: true });
        return;
      }
      where = read.place;
    } else if (versesInput.value.trim() !== ref) where = parseReference(versesInput.value) ?? {};
    const release = holdButton(saveButton);
    say(null);
    await ready;
    const { client, contentVersion } = ctx();
    const stamp = { now: new Date().toISOString(), client, contentVersion };
    const ask = { id: editing ? record.id : null, place: where, labels: labels?.boxes() ?? [] };
    const also = { rules: rules?.changes() ?? [], picks: collections.picks(), fresh: collections.fresh() };
    let outcome = null;
    try {
      await store.change(async (reads) => {
        outcome = await planSaveAll(reads, ask, stamp, also);
        return outcome.problem ? null : outcome.plan;
      });
    } catch (err) {
      fail(err, release);
      return;
    }
    if (outcome?.problem) {
      say(outcome.problem);
      release();
      return;
    }
    closePanel();
    const saved = outcome.record ?? record;
    const now = recordReference(saved);
    // The collection ticked to start (a collection's Passage…), still ticked,
    // holding these verses already: nothing went in, which is said.
    const kept = tick && (also.picks.some((p) => p.on && p.collectionId === tick.collectionId) || collections.held(tick.collectionId));
    const stood = kept && !outcome.collections.some((c) => c.id === tick.collectionId) ? `${now} is already in ${tick.name || "that collection"}.` : "";
    if (!outcome.plan) {
      if (stood) showNotice(stood, { link: collectionLink(tick.collectionId) });
      return;
    }
    const entry = store.lastEntry();
    const said = saveWords({
      ref: now,
      made: outcome.made,
      updated: outcome.plan.put.some((r) => r.id === saved.id),
      moved: editing && now !== ref,
      collections: outcome.collections,
      rules: outcome.rules,
    });
    const words = [said.words, stood].filter(Boolean).join(" ");
    showUndo(words, () => undoEntry(entry), { link: said.link ? collectionLink(said.link) : null });
    onSaved?.({ record: saved, put: outcome.plan.put });
  }

  async function unsave() {
    if (busyNow()) return;
    const release = holdButton(unsaveButton);
    let plan = null;
    try {
      plan = await store.change(({ all }) => all().then((rs) => planUnsave(rs, record.id, ctx())));
    } catch (err) {
      fail(err, release);
      return;
    }
    closePanel();
    const entry = plan ? store.lastEntry() : null;
    if (entry) showUndo(`${ref} unsaved.`, () => undoEntry(entry));
    else showNotice(`${ref} isn’t saved any more.`);
  }

  saveButton.addEventListener("click", save);
  unsaveButton?.addEventListener("click", unsave);
  panel.querySelector(".desk-editor__cancel").addEventListener("click", closePanel);
  panel.querySelector(".lit-panel__close").addEventListener("click", closePanel);
  versesInput.addEventListener("keydown", (e) => {
    // Not while an input method is composing: Enter there confirms the word (NB8-14).
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      save();
    }
  });

  showPanel(trigger, panel, {
    restoreFocus,
    sheet: false,
    extra: { kind: "bookmark-form", stay: true },
  });
  versesInput.focus({ preventScroll: true });
  return panel;
}
