// src/scripts/desk/saved-footnote-form.js
//
// A footnote's Save window (E324's part C; BVJ, 2026-12-12: “Since saving
// passages and saving footnotes functions the same way, footnotes should be
// able to be added to collections and have labels, just like passages”; of
// the ways offered, BVJ chose “Opens the Save window”). Pressing Save on a
// footnote, in its popover, the margin, or a list of footnotes (pins.js),
// opens it in the shared floating panel, as a saved passage's window
// (saved-passage-form.js) opens: “Save footnote a on John 3:16,” its
// Collections (save-collections.js), then Save and Cancel. On a saved
// footnote it is “Edit saved footnote a on John 3:16,” filled in, with its
// Labels (label-boxes.js) first, under each label ticked the collections
// that add every saved footnote with it (label-rules.js, saved footnotes'
// own rule: “One rule per kind”), and Unsave beside Save. Labels show only
// once it is saved (BVJ, 2026-12-13: “labels should only display on
// footnotes that have been saved”).
//
// Nothing is written until Save, which writes the labels made, the saved
// footnote, the rules, and the collections in one change
// (desk-saved-footnotes.mjs's planFootnoteSave): one step back for Ctrl+Z and
// the undo bar. Save with nothing picked saves the footnote, so the common
// case is a press and Enter.

import { icon } from "../../lib/icons.mjs";
import { footnoteName, planFootnoteSave } from "../../lib/desk-saved-footnotes.mjs";
import { saveWords } from "../../lib/desk-saved-passages.mjs";
import { recordReference } from "../../lib/desk-store-core.mjs";
import { closePanel, showPanel } from "../lit-panel.js";
import { collectionLink } from "./collections/add-passage.js";
import { busy as holdButton, isBusy } from "./focus-keep.js";
import { undoEntry } from "./history.js";
import { labelBoxes } from "./label-boxes.js";
import { labelRules } from "./label-rules.js";
import { collectionBoxes } from "./save-collections.js";
import { showUndo } from "./undo-bar.js";

let seq = 0;

/**
 * @param {object} options
 * @param {Element | { getBoundingClientRect(): DOMRect }} options.trigger what the panel opens beside
 * @param {object} options.store
 * @param {() => object} options.ctx
 * @param {object | null} [options.record] the saved footnote; none for one not saved yet
 * @param {{ bookKey: string, chapter: number, verse: number, footnote: string, n?: number }} options.fields
 *   the footnote (pinFields, with its chapter), for a new one
 * @param {string} [options.letter] its letter on the page, which names it and is never stored
 * @param {(record: object) => Promise<boolean>} [options.unsave] Unsave's write and bar (pins.js's unpinRecord)
 * @param {Element | null} [options.restoreFocus]
 */
export function openSavedFootnoteForm({ trigger, store, ctx, record = null, fields, letter = "", unsave = null, restoreFocus = null }) {
  const n = ++seq;
  const editing = Boolean(record);
  const ref = recordReference(record ?? { kind: "footnotePin", ...fields });
  const name = footnoteName(letter, ref);
  const lower = `${name[0].toLowerCase()}${name.slice(1)}`;

  const panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", `deskSavedFnTitle${n}`);
  panel.tabIndex = -1;
  panel.classList.add("lit-panel--menu", "desk-editor", "desk-bookmark-form", "desk-saved-form");
  panel.setAttribute("data-desk-editor", "");

  panel.innerHTML = `
    <div class="lit-panel__header">
      <p class="lit-panel__heading" id="deskSavedFnTitle${n}"></p>
      <button type="button" class="lit-panel__close" aria-label="Close">${icon("close")}</button>
    </div>
    <p class="desk-save-choices__lead">${editing ? "It’s saved in your Notebook." : "It goes in your Notebook."}</p>
    <p class="desk-editor__error" role="alert" hidden></p>
    <div class="desk-editor__actions">
      ${editing && unsave ? `<button type="button" class="desk-editor__delete">Unsave</button>` : ""}
      <button type="button" class="desk-editor__cancel">Cancel</button>
      <button type="button" class="desk-editor__save">Save</button>
    </div>`;
  panel.querySelector(".lit-panel__heading").textContent = editing ? `Edit saved ${lower}` : `Save ${lower}`;

  // On a saved footnote its labels, under them the collections that add
  // every saved footnote with a label ticked; then the collections themselves.
  const rules = editing ? labelRules({ kind: "footnotePin" }) : null;
  const labels = editing ? labelBoxes({ onChange: () => rules.draw(labels.list()) }) : null;
  const collections = collectionBoxes();
  panel.querySelector(".desk-save-choices__lead").after(...(labels ? [labels.el, rules.el] : []), collections.el);
  if (labels) labels.el.hidden = true;
  collections.el.hidden = true;

  // Save waits for this read, so nothing ticked is lost to a quick Enter.
  const ready = (store?.all?.() ?? Promise.resolve(null))
    .then((records) => {
      if (!records) return;
      const own = editing ? (records.find((r) => r?.id === record.id && r.kind === "footnotePin") ?? record) : null;
      if (labels) {
        rules.open(records);
        labels.open(records, own);
        labels.el.hidden = false;
      }
      collections.open(records, { record: own });
      collections.el.hidden = false;
    })
    .catch(() => {});

  const error = panel.querySelector(".desk-editor__error");
  const saveButton = panel.querySelector(".desk-editor__save");
  const unsaveButton = panel.querySelector(".desk-editor__delete");
  saveButton.setAttribute("aria-label", `Save ${lower}`);
  unsaveButton?.setAttribute("aria-label", `Unsave ${lower}`);
  const busyNow = () => isBusy(saveButton) || Boolean(unsaveButton && isBusy(unsaveButton));

  const say = (problem) => {
    error.hidden = !problem;
    error.textContent = problem ?? "";
  };

  function fail(err, release) {
    console.error("Study: the footnote wasn't saved", err);
    say("That couldn’t be saved in this browser, so nothing changed. Try again.");
    release();
  }

  async function save() {
    // One save at a time; aria-disabled, so focus stays on the button (NB8-8).
    if (busyNow()) return;
    const release = holdButton(saveButton);
    say(null);
    await ready;
    const { client, contentVersion } = ctx();
    const stamp = { now: new Date().toISOString(), client, contentVersion };
    const ask = { id: editing ? record.id : null, fields, labels: labels?.boxes() ?? [] };
    const also = { rules: rules?.changes() ?? [], picks: collections.picks(), fresh: collections.fresh() };
    let outcome = null;
    try {
      await store.change(async (reads) => {
        outcome = await planFootnoteSave(reads, ask, stamp, also);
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
    if (!outcome.plan) return;
    const entry = store.lastEntry();
    const said = saveWords({
      ref: name,
      made: outcome.made,
      updated: outcome.plan.put.some((r) => r.id === outcome.record.id),
      collections: outcome.collections,
      rules: outcome.rules,
      updatedAs: `Saved ${lower} updated.`,
    });
    showUndo(said.words, () => undoEntry(entry), { link: said.link ? collectionLink(said.link) : null });
  }

  async function unsaveIt() {
    if (busyNow()) return;
    const release = holdButton(unsaveButton);
    try {
      await unsave(record);
    } catch (err) {
      fail(err, release);
      return;
    }
    closePanel();
  }

  saveButton.addEventListener("click", save);
  unsaveButton?.addEventListener("click", unsaveIt);
  panel.querySelector(".desk-editor__cancel").addEventListener("click", closePanel);
  panel.querySelector(".lit-panel__close").addEventListener("click", closePanel);

  showPanel(trigger, panel, {
    restoreFocus,
    sheet: false,
    extra: { kind: "bookmark-form", stay: true },
  });
  // Save is the default, with focus: a press and Enter saves (BVJ: the Save
  // button “included there”).
  saveButton.focus({ preventScroll: true });
  return panel;
}
