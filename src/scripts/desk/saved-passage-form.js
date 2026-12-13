// src/scripts/desk/saved-passage-form.js
//
// "Edit saved passage" (E324): the small form a saved passage's Edit… opens
// from a Notebook row, in the shared floating panel, as the bookmark's does.
// It holds what a saved passage has: its Verses, which move it (read as the
// search box reads a reference), and its Labels (label-boxes.js, as the
// verse menu's Save draws them). Under the labels, for each label it has,
// the collections that add every saved passage with that label (Q415, which
// BVJ asked of the bookmark window, 2026-12-01: "as well as the ability to
// have it auto add to collections from that dialogue"; labels moved to saved
// passages with E324, so the rules did too). Nothing is written until Save,
// which writes the labels made, the saved passage, and the collections'
// rules in one change: one step back for Ctrl+Z and the undo bar. Unsave
// beside it puts the saved passage in the trash, as the menu's does.

import { icon } from "../../lib/icons.mjs";
import { planLabelRules, rulesSaid } from "../../lib/desk-label-rules.mjs";
import { planSaveChoices, planUnsave } from "../../lib/desk-saved-passages.mjs";
import { planWrite, recordReference } from "../../lib/desk-store-core.mjs";
import { parseReference } from "../search-core.js";
import { closePanel, showPanel } from "../lit-panel.js";
import { collectionLink } from "./collections/add-passage.js";
import { busy as holdButton, isBusy } from "./focus-keep.js";
import { undoEntry } from "./history.js";
import { labelBoxes } from "./label-boxes.js";
import { labelRules } from "./label-rules.js";
import { showNotice, showUndo } from "./undo-bar.js";

let seq = 0;

/**
 * @param {object} options
 * @param {Element | { getBoundingClientRect(): DOMRect }} options.trigger what the panel opens beside
 * @param {object} options.store
 * @param {() => object} options.ctx
 * @param {object} options.record the saved passage being edited
 * @param {Element} [options.restoreFocus]
 */
export function openSavedPassageForm({ trigger, store, ctx, record, restoreFocus = null }) {
  const n = ++seq;
  const ref = recordReference(record);

  const panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", `deskSavedTitle${n}`);
  panel.tabIndex = -1;
  panel.classList.add("lit-panel--menu", "desk-editor", "desk-bookmark-form", "desk-saved-form");
  panel.setAttribute("data-desk-editor", "");

  panel.innerHTML = `
    <div class="lit-panel__header">
      <p class="lit-panel__heading" id="deskSavedTitle${n}">Edit saved passage</p>
      <button type="button" class="lit-panel__close" aria-label="Close">${icon("close")}</button>
    </div>
    <div class="desk-bookmark-form__field">
      <label for="deskSavedVerses${n}">Verses</label>
      <input type="text" class="desk-bookmark-form__verse" id="deskSavedVerses${n}" autocomplete="off"
        spellcheck="false" placeholder="John 3:16–18" />
    </div>
    <p class="desk-editor__error" role="alert" hidden></p>
    <div class="desk-editor__actions">
      <button type="button" class="desk-editor__delete">Unsave</button>
      <button type="button" class="desk-editor__cancel">Cancel</button>
      <button type="button" class="desk-editor__save">Save</button>
    </div>`;

  // The verses as the field shows them; only different ones move it.
  const shownVerses = ref;
  const versesInput = panel.querySelector(".desk-bookmark-form__verse");
  versesInput.value = shownVerses;

  // Under the labels, the collections that add every saved passage with a
  // label ticked (label-rules.js, as the menu's Save draws them).
  const rules = labelRules();
  const labels = labelBoxes({ onChange: () => rules.draw(labels.list()) });
  panel.querySelector(".desk-bookmark-form__field").after(labels.el, rules.el);
  labels.el.hidden = true;

  store
    ?.all?.()
    .then((records) => {
      rules.open(records);
      const own = records.find((r) => r?.id === record.id && r.kind === "savedPassage") ?? record;
      labels.open(records, own);
      labels.el.hidden = false;
    })
    .catch(() => {});

  const error = panel.querySelector(".desk-editor__error");
  const saveButton = panel.querySelector(".desk-editor__save");
  const unsaveButton = panel.querySelector(".desk-editor__delete");
  unsaveButton.setAttribute("aria-label", `Unsave ${ref}`);
  const busyNow = () => isBusy(saveButton) || isBusy(unsaveButton);

  function fail(err, release) {
    console.error("Study: the saved passage wasn't saved", err);
    error.hidden = false;
    error.textContent = "That couldn’t be saved in this browser, so nothing changed. Try again.";
    release();
  }

  async function save() {
    // One save at a time; aria-disabled, so focus stays on the button (NB8-8).
    if (busyNow()) return;
    const release = holdButton(saveButton);
    error.hidden = true;
    let outcome = null;
    let refusedBy = null;
    let changed = [];
    const place = versesInput.value.trim() !== shownVerses ? parseReference(versesInput.value) ?? {} : null;
    const { client, contentVersion } = ctx();
    const stamp = { now: new Date().toISOString(), client, contentVersion };
    const boxes = labels.boxes();
    const asks = rules.changes();
    try {
      await store.change(async ({ get, all }) => {
        refusedBy = null;
        changed = [];
        let records = null;
        const reads = { get, all: async () => (records ??= await all()) };
        outcome = await planSaveChoices(reads, { id: record.id, place, labels: boxes }, stamp);
        if (outcome.problem) return null;
        const put = [...(outcome.plan?.put ?? [])];
        if (asks.length) {
          // The collections read with the saved passage and the labels as this write leaves them.
          const after = [...(await reads.all()).filter((r) => r?.id !== outcome.record.id), outcome.record, ...outcome.labelsMade];
          const ruled = planLabelRules(after, asks, outcome.labelIds, stamp);
          if (ruled.refused) {
            refusedBy = ruled.refused;
            return null;
          }
          put.push(...ruled.put);
          changed = ruled.changed;
        }
        if (!put.length) return null;
        return planWrite({ put, remove: [] });
      });
    } catch (err) {
      fail(err, release);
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
    const saved = outcome.record ?? record;
    const moved = recordReference(saved) !== ref;
    const said = [];
    if (outcome.plan) said.push(moved ? `Saved passage moved to ${recordReference(saved)}.` : `Saved passage on ${ref} updated.`);
    const collections = rulesSaid(changed);
    if (collections.words) said.push(collections.words);
    showUndo(said.join(" "), () => undoEntry(entry), { link: collections.link ? collectionLink(collections.link) : null });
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
  unsaveButton.addEventListener("click", unsave);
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
