// src/scripts/desk/bookmark-form.js
//
// "Edit bookmark" (STUDY-DESK-FIXES.md E9, E324): the small form a bookmark's
// Edit… opens, in the shared floating panel (as the note editor does). Every
// bookmark moves as the reader reads (E324; BVJ, 2026-12-12), so the form
// holds what a bookmark has: its Name, unique among the reader's bookmarks
// (desk-bookmark-names.mjs), its Verse, which moves it (E46), and "Start
// following now?" (E47) where this tab could start it. Labels went to saved
// passages with the stay-put bookmarks (saved-passage-form.js), and with
// them the switch "Move as I read" and the six that might move.
//
// The verse is read as the search box and the passage picker read one
// (search-core.js's parseReference). The rules (a name unique, one bookmark
// on a verse) are desk-bookmark-change.mjs's, applied in the one transaction
// that writes.

import { icon } from "../../lib/icons.mjs";
import { BOOKMARK_NAME_MAX, ownName, shownName } from "../../lib/desk-bookmark-names.mjs";
import { placeLabel, planBookmarkEdit } from "../../lib/desk-bookmark-change.mjs";
import { recordReference } from "../../lib/desk-store-core.mjs";
import { parseReference } from "../search-core.js";
import { closePanel, showPanel } from "../lit-panel.js";
import { followBookmark, followsHere, isFollowedHere, isPausedHere, restedAt } from "./bookmark-follow.js";
import { busy as holdButton, isBusy } from "./focus-keep.js";
import { undoEntry } from "./history.js";
import { announce, showUndo } from "./undo-bar.js";

let seq = 0;

/**
 * @param {object} options
 * @param {Element | { getBoundingClientRect(): DOMRect }} options.trigger what the panel opens beside
 * @param {object} options.store
 * @param {() => object} options.ctx
 * @param {object} options.record the bookmark being edited
 * @param {Element} [options.restoreFocus]
 */
export function openBookmarkForm({ trigger, store, ctx, record, restoreFocus = null }) {
  const n = ++seq;
  const ref = recordReference(record);

  const panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", `deskBookmarkTitle${n}`);
  panel.tabIndex = -1;
  panel.classList.add("lit-panel--menu", "desk-editor", "desk-bookmark-form");
  panel.setAttribute("data-desk-editor", "");

  panel.innerHTML = `
    <div class="lit-panel__header">
      <p class="lit-panel__heading" id="deskBookmarkTitle${n}">Edit bookmark</p>
      <button type="button" class="lit-panel__close" aria-label="Close">${icon("close")}</button>
    </div>
    <div class="desk-bookmark-form__field">
      <label for="deskBookmarkName${n}">Name</label>
      <input type="text" class="desk-bookmark-form__name" id="deskBookmarkName${n}" autocomplete="off"
        spellcheck="false" maxlength="${BOOKMARK_NAME_MAX * 2}" />
    </div>
    <div class="desk-bookmark-form__field">
      <label for="deskBookmarkVerse${n}">Verse</label>
      <input type="text" class="desk-bookmark-form__verse" id="deskBookmarkVerse${n}" autocomplete="off"
        spellcheck="false" placeholder="John 3:16" />
    </div>
    <label class="desk-bookmark-form__follow desk-bookmark-form__start" hidden>
      <input type="checkbox" class="desk-bookmark-form__start-box" />
      <span>Start following now?</span>
    </label>
    <p class="desk-bookmark-form__start-note" role="status" hidden></p>
    <p class="desk-editor__error" role="alert" hidden></p>
    <div class="desk-editor__actions">
      <button type="button" class="desk-editor__cancel">Cancel</button>
      <button type="button" class="desk-editor__save">Save</button>
    </div>`;

  // The name as the form shows it: its own, or for an old one with none the
  // name the lists show ("Bookmark 2"), read once the notebook is. Only a
  // different one is written.
  const nameInput = panel.querySelector(".desk-bookmark-form__name");
  let shownAs = ownName(record);
  nameInput.value = shownAs;
  if (!shownAs) {
    store
      ?.all?.()
      .then((records) => {
        if (nameInput.value) return;
        shownAs = shownName(record, records);
        nameInput.value = shownAs;
      })
      .catch(() => {});
  }
  // The verse it is on, as the field shows it; only a different one moves it,
  // so a move the follower makes while the form is open isn't undone (E46).
  const shownVerse = placeLabel(record);
  const verseInput = panel.querySelector(".desk-bookmark-form__verse");
  verseInput.value = shownVerse;

  // "Start following now?" (E47, BVJ 2026-11-05): the form's way to do what a
  // row's "Start following" does (E44), offered only when this tab could
  // start it: not while it already follows this one, and not on a page that
  // doesn't follow the reader. Otherwise a line says which.
  const startWrap = panel.querySelector(".desk-bookmark-form__start");
  const startBox = panel.querySelector(".desk-bookmark-form__start-box");
  const startNote = panel.querySelector(".desk-bookmark-form__start-note");
  const why = isFollowedHere(record.id)
    ? isPausedHere(record.id)
      ? "It’s already following you in this tab, paused where you left off."
      : "It’s already following you in this tab."
    : !followsHere()
      ? "It can start following from the Read page."
      : null;
  startWrap.hidden = Boolean(why);
  startNote.hidden = !why;
  startNote.textContent = why ?? "";

  const error = panel.querySelector(".desk-editor__error");
  const saveButton = panel.querySelector(".desk-editor__save");

  async function save() {
    // One save at a time: a second press while the first is writing would be
    // a second change over the same bookmark. aria-disabled, not disabled, so
    // the key that pressed it keeps focus when the save fails (NB8-8).
    if (isBusy(saveButton)) return;
    const release = holdButton(saveButton);
    error.hidden = true;
    const change = {};
    if (nameInput.value.trim() !== shownAs.trim()) change.name = nameInput.value;
    // A verse typed over the one shown (null when it doesn't read as one,
    // which the plan refuses with a line saying so).
    if (verseInput.value.trim() !== shownVerse) change.place = parseReference(verseInput.value);
    const { client, contentVersion } = ctx();
    const stamp = { now: new Date().toISOString(), client, contentVersion };
    let outcome = null;
    try {
      // Read and written in one transaction: the form's copy is from when it
      // opened, and another tab or pane may have changed it since.
      await store.change(async (reads) => {
        outcome = await planBookmarkEdit(reads, record.id, change, stamp);
        return outcome.problem ? null : outcome.plan;
      });
    } catch (err) {
      console.error("Study: the bookmark wasn't saved", err);
      error.hidden = false;
      error.textContent = "The bookmark couldn’t be saved in this browser. Try again.";
      release();
      return;
    }
    if (outcome?.problem) {
      error.hidden = false;
      error.textContent = outcome.problem;
      release();
      (outcome.problem.includes("named") || !nameInput.value.trim() ? nameInput : verseInput).focus({ preventScroll: true });
      return;
    }
    const startNow = !startWrap.hidden && startBox.checked;
    const saved = outcome?.record ?? record;
    // Nothing changed: nothing was written.
    if (!outcome?.plan) {
      closePanel();
      if (startNow) {
        followBookmark(saved);
        announce(`The bookmark on ${recordReference(saved)} is following you now.`);
      }
      return;
    }
    const entry = store.lastEntry();
    // Moved while this tab follows it: where it rests moves too (E46).
    if (outcome.moved && isFollowedHere(record.id)) restedAt(record.id, saved.bookKey);
    if (startNow) followBookmark(saved);
    closePanel();
    const said = [outcome.moved ? `Bookmark moved to ${recordReference(saved)}.` : `Bookmark on ${ref} updated.`];
    if (startNow) said.push("It’s following you now.");
    showUndo(said.join(" "), () => undoEntry(entry));
  }

  saveButton.addEventListener("click", save);
  panel.querySelector(".desk-editor__cancel").addEventListener("click", closePanel);
  panel.querySelector(".lit-panel__close").addEventListener("click", closePanel);
  for (const input of [nameInput, verseInput]) {
    input.addEventListener("keydown", (e) => {
      // Not while an input method is composing: Enter there confirms the word (NB8-14).
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        save();
      }
    });
  }

  showPanel(trigger, panel, {
    restoreFocus,
    sheet: false,
    extra: { kind: "bookmark-form", stay: true },
  });
  nameInput.focus({ preventScroll: true });
  nameInput.select();
  return panel;
}
