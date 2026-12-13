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
import { collectionTooBig } from "../../lib/desk-collection-format.mjs";
import {
  addRule,
  collectionName,
  collectionRows,
  planCollectionChange,
  ruleAddedWords,
  ruleFor,
  ruleRecords,
  ruleStoppedWords,
  ruleToItems,
  ruleWords,
} from "../../lib/desk-collections.mjs";
import { planSaveChoices, planUnsave } from "../../lib/desk-saved-passages.mjs";
import { numberWord } from "../../lib/desk-wording.mjs";
import { planWrite, recordReference } from "../../lib/desk-store-core.mjs";
import { parseReference } from "../search-core.js";
import { closePanel, showPanel } from "../lit-panel.js";
import { collectionLink } from "./collections/add-passage.js";
import { boxRow, ruleListed } from "./collections/collections-popover.js";
import { busy as holdButton, isBusy } from "./focus-keep.js";
import { undoEntry } from "./history.js";
import { labelBoxes } from "./label-boxes.js";
import { showNotice, showUndo } from "./undo-bar.js";

let seq = 0;

/**
 * What the undo bar adds for the collections a save changed (`rules`, each
 * `{ id, where, on, count, words }`): the rule's own sentence when there is
 * one, with the collection's link; else how many collections changed.
 *
 * @returns {{ words: string, link: string | null }}
 */
function collectionsSaid(rules) {
  if (!rules.length) return { words: "", link: null };
  if (rules.length === 1) {
    const [r] = rules;
    return { words: r.on ? ruleAddedWords(r.count, r.words, r.where) : ruleStoppedWords(r.count, r.words, r.where), link: r.id };
  }
  const ids = [...new Set(rules.map((r) => r.id))];
  if (ids.length === 1) return { words: `Rules changed in ${rules[0].where}.`, link: ids[0] };
  return { words: `Rules changed in ${numberWord(ids.length)} collections.`, link: null };
}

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
    <div class="desk-labels__rules"></div>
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
  const rulesBox = panel.querySelector(".desk-labels__rules");

  /** Each rule box drawn, by `${label key}|${collection id}`: whether the collection had the rule, and whether it is ticked. */
  const rules = new Map();
  let opened = [];
  let heads = 0;
  const labels = labelBoxes({ onChange: drawRules });
  panel.querySelector(".desk-bookmark-form__field").after(labels.el);
  labels.el.hidden = true;

  // Under the labels, a group for each label ticked, while there is a
  // collection to have its rule: "Add every saved passage labeled Lent
  // automatically," a box for each collection, as "Add to collection…" has it.
  // A label unticked hides its group, and Save forgets what was changed there.
  function drawRules() {
    const groups = [];
    for (const l of labels.list()) {
      if (!l.on) continue;
      const match = { kind: "savedPassage", label: l.key };
      const shown = ruleListed(opened, match);
      if (!shown.length) continue;
      const words = ruleWords({ kind: "savedPassage", label: { name: l.name } });
      const group = document.createElement("div");
      group.setAttribute("role", "group");
      const head = document.createElement("p");
      head.className = "desk-labels__for";
      head.id = `deskSavedRule${n}-${++heads}`;
      head.textContent = `Add ${words.every} automatically`;
      group.setAttribute("aria-labelledby", head.id);
      const ul = document.createElement("ul");
      ul.className = "desk-labels__list";
      ul.append(
        ...shown.map((c) => {
          const key = `${l.key}|${c.id}`;
          if (!rules.has(key)) {
            const was = Boolean(ruleFor(c, match, opened));
            rules.set(key, { label: l, collectionId: c.id, was, on: was });
          }
          const rule = rules.get(key);
          return boxRow(collectionName(c), rule.on, `rule:${key}`, (box) => {
            rule.on = box.checked;
          });
        }),
      );
      group.append(head, ul);
      groups.push(group);
    }
    rulesBox.replaceChildren(...groups);
  }

  store
    ?.all?.()
    .then((records) => {
      opened = records;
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
    const toRules = [...rules.values()].filter((r) => r.label.on && r.on !== r.was);
    try {
      await store.change(async ({ get, all }) => {
        refusedBy = null;
        changed = [];
        let records = null;
        const reads = { get, all: async () => (records ??= await all()) };
        outcome = await planSaveChoices(reads, { id: record.id, place, labels: boxes }, stamp);
        if (outcome.problem) return null;
        const put = [...(outcome.plan?.put ?? [])];
        if (toRules.length) {
          // The collections read with the saved passage and the labels as this write leaves them.
          const after = [...(await reads.all()).filter((r) => r?.id !== record.id), outcome.record, ...outcome.labelsMade];
          const byCollection = new Map();
          for (const r of toRules) {
            const label = outcome.labelIds.get(r.label.key);
            if (!label) continue;
            if (!byCollection.has(r.collectionId)) byCollection.set(r.collectionId, []);
            const words = ruleWords({ kind: "savedPassage", label: { name: r.label.name } });
            byCollection.get(r.collectionId).push({ match: { kind: "savedPassage", label }, on: r.on, words });
          }
          for (const [id, asks] of byCollection) {
            const said = [];
            const plan = planCollectionChange(after, id, (c) => {
              let next = c;
              for (const ask of asks) {
                if (ask.on) {
                  const before = next;
                  next = addRule(next, ask.match, after, stamp);
                  if (next !== before) said.push({ ...ask, count: ruleRecords(after, ask.match).length });
                  continue;
                }
                const rule = ruleFor(next, ask.match, after);
                if (!rule) continue;
                const count = collectionRows(next, after).rules.find((info) => info.member.id === rule.id)?.records.length ?? 0;
                next = ruleToItems(next, rule.id, after, stamp);
                said.push({ ...ask, count });
              }
              return next;
            });
            // A collection deleted meanwhile has nothing to change; one that refuses refuses the save.
            if (plan.refused) {
              const name = collectionName(after.find((r) => r?.id === id));
              refusedBy = collectionTooBig(plan.refused)
                ? `${name} is full, so nothing was saved.`
                : `${name} couldn’t be changed, so nothing was saved.`;
              return null;
            }
            if (!plan.changed) continue;
            put.push(...plan.put);
            for (const s of said) changed.push({ ...s, id, where: collectionName(plan.collection) });
          }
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
    const collections = collectionsSaid(changed);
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
