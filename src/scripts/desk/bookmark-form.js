// src/scripts/desk/bookmark-form.js
//
// "Edit bookmark" (STUDY-DESK-FIXES.md E9): the small form a bookmark row's Edit
// button opens, in the shared floating panel (as the note editor does). The
// reader moves the bookmark to another verse (E46) and turns "Move as I read"
// on or off (a bookmark has no name, BVJ, 2026-12-01). A bookmark stays on its verse
// unless that switch is on, and a few may move at once (MAX_FOLLOWING).
//
// Under them, its labels, and for each label it has, the collections that add
// every bookmark with that label (Q415; BVJ, 2026-12-01: "the label field
// should be there when creating or editing any bookmark, as well as the
// ability to have it auto add to collections from that dialogue"). They look
// as Label… and "Add to collection…" do (decision 25), but nothing is written
// until Save, which writes the labels made, the bookmark, and the collections'
// rules in one change: one step back for Ctrl+Z and the undo bar.
//
// The verse is read as the search box and the passage picker read one
// (search-core.js's parseReference). The rules (how many may move, one
// bookmark of each kind on a verse) are src/lib/desk-bookmarks.mjs and desk-bookmark-change.mjs, applied
// in the one transaction that writes.

import { icon } from "../../lib/icons.mjs";
import { canFollowMore, MAX_FOLLOWING } from "../../lib/desk-bookmarks.mjs";
import { bookmarkPlace, placeLabel, planBookmarkEdit, roomAt } from "../../lib/desk-bookmark-change.mjs";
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
import {
  findLabel,
  labelIds,
  labelKey,
  labelMap,
  liveLabels,
  normalizeLabelName,
  planCreateLabel,
  readsAsNothing,
} from "../../lib/desk-labels.mjs";
import { numberWord } from "../../lib/desk-wording.mjs";
import { planWrite, recordReference } from "../../lib/desk-store-core.mjs";
import { parseReference } from "../search-core.js";
import { closePanel, keepFootInWindow, showPanel } from "../lit-panel.js";
import {
  followBookmark,
  followsHere,
  isFollowedHere,
  isPausedHere,
  restedAt,
  restingId,
  stopFollowing,
} from "./bookmark-follow.js";
import { collectionLink } from "./collections/add-passage.js";
import { boxRow, ruleListed } from "./collections/collections-popover.js";
import { busy as holdButton, isBusy } from "./focus-keep.js";
import { undoEntry } from "./history.js";
import { announce, showUndo } from "./undo-bar.js";

let seq = 0;

/**
 * What the undo bar adds for the collections a save changed (`rules`, each
 * `{ id, where, on, count, words }`): the rule's own sentence when there is
 * one, as "Add to collection…" says it, with the collection's link; else how
 * many collections changed.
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
 * @param {object} options.record the bookmark being edited
 * @param {Element} [options.restoreFocus]
 * @param {boolean | null} [options.lock] fix "Move as I read" at this value, the
 *   kind the verse doesn't already hold (BVJ, 2026-11-04); null works it out
 */
export function openBookmarkForm({ trigger, store, ctx, record, restoreFocus = null, lock = null }) {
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
      <label for="deskBookmarkVerse${n}">Verse</label>
      <input type="text" class="desk-bookmark-form__verse" id="deskBookmarkVerse${n}" autocomplete="off"
        spellcheck="false" placeholder="John 3:16" />
    </div>
    <label class="desk-bookmark-form__follow">
      <input type="checkbox" class="desk-bookmark-form__follow-box" aria-describedby="deskBookmarkHint${n}" />
      <span>Move as I read</span>
    </label>
    <p class="desk-bookmark-form__lock" role="status" hidden></p>
    <p class="desk-bookmark-form__hint" id="deskBookmarkHint${n}">
      Moves along with you as you read its book, once it’s following you.
      Without this, it stays on its verse. Up to ${numberWord(MAX_FOLLOWING)} of your bookmarks can move.
    </p>
    <label class="desk-bookmark-form__follow desk-bookmark-form__start" hidden>
      <input type="checkbox" class="desk-bookmark-form__start-box" />
      <span>Start following now?</span>
    </label>
    <p class="desk-bookmark-form__start-note" role="status" hidden></p>
    <div class="desk-bookmark-form__field desk-bookmark-form__labels" role="group" aria-labelledby="deskBookmarkLabels${n}" hidden>
      <span id="deskBookmarkLabels${n}">Labels</span>
      <ul class="desk-labels__list" hidden></ul>
      <form class="desk-labels__new">
        <label class="sr-only" for="deskBookmarkNewLabel${n}">New label</label>
        <input class="desk-labels__input" id="deskBookmarkNewLabel${n}" type="text" maxlength="60" placeholder="New label" autocomplete="off" />
        <button type="submit" class="desk-labels__add">Add</button>
      </form>
      <p class="desk-labels__error" role="alert" hidden></p>
    </div>
    <div class="desk-labels__rules"></div>
    <p class="desk-editor__error" role="alert" hidden></p>
    <div class="desk-editor__actions">
      <button type="button" class="desk-editor__cancel">Cancel</button>
      <button type="button" class="desk-editor__save">Save</button>
    </div>`;

  // The verse it is on, as the field shows it; only a different one moves it,
  // so a move the follower makes while the form is open isn't undone (E46).
  const shownVerse = placeLabel(record);
  const verseInput = panel.querySelector(".desk-bookmark-form__verse");
  verseInput.value = shownVerse;
  const follow = panel.querySelector(".desk-bookmark-form__follow-box");
  follow.checked = record.follow === true;
  // The verse holds one bookmark of each kind: when the other is taken, the
  // switch is fixed at the one that isn't, and says why. A verse typed in the
  // field is looked at the same way once the reader leaves it.
  const lockLine = panel.querySelector(".desk-bookmark-form__lock");
  function fixSwitch(value, where = null) {
    follow.checked = value;
    follow.disabled = true;
    lockLine.hidden = false;
    const verse = where ? placeLabel(where) : "This verse";
    lockLine.textContent = value
      ? `${verse} already has a bookmark that stays put, so this one moves as you read.`
      : `${verse} already has a bookmark that moves as you read, so this one stays put.`;
    drawStart();
  }
  function freeSwitch() {
    follow.disabled = false;
    lockLine.hidden = true;
    lockLine.textContent = "";
  }
  /** The verse the field names, or null when it doesn't read as one. */
  function typedPlace() {
    return bookmarkPlace(parseReference(verseInput.value)).place;
  }
  let looking = 0;
  /** Fix or free the switch for the verse `place` (the bookmark's own, or one typed). */
  function lookAt(place) {
    if (!store?.byChapter) return;
    const n = ++looking;
    const own = place.bookKey === record.bookKey && place.chapter === record.chapter && place.verse === record.verse;
    store
      .byChapter(place.bookKey, place.chapter)
      .then((records) => {
        if (n !== looking) return;
        const room = roomAt(records, record, place, { except: restingId() });
        if (room.moves && room.stays) return freeSwitch();
        // A verse holding both kinds takes neither: Save says so.
        if (!room.moves && !room.stays) return own ? fixSwitch(record.follow === true) : freeSwitch();
        fixSwitch(room.moves, own ? null : place);
      })
      .catch(() => {});
  }
  // "Start following now?" (E47, BVJ 2026-11-05): the dialog's way to do what a
  // row's "Start following" does (E44), offered while "Move as I read" is
  // checked, and only when this tab could start it: not while it already
  // follows this one, not on a page that doesn't follow the reader, and not
  // with six others already moving. Otherwise a line says which.
  const startWrap = panel.querySelector(".desk-bookmark-form__start");
  const startBox = panel.querySelector(".desk-bookmark-form__start-box");
  const startNote = panel.querySelector(".desk-bookmark-form__start-note");
  let atLimit = false;
  function drawStart() {
    const why = !follow.checked
      ? null
      : isFollowedHere(record.id)
        ? isPausedHere(record.id)
          ? "It’s already following you in this tab, paused where you left off."
          : "It’s already following you in this tab."
        : !followsHere()
          ? "It can start following from the Read page."
          : atLimit
            ? `${numberWord(MAX_FOLLOWING, { capital: true })} of your bookmarks already move as you read, so this one can’t follow until you turn that off on one of them.`
            : null;
    startWrap.hidden = !follow.checked || Boolean(why);
    if (startWrap.hidden) startBox.checked = false;
    startNote.hidden = !why;
    startNote.textContent = why ?? "";
  }
  follow.addEventListener("change", drawStart);
  drawStart();

  // Its labels (Q415): a box for each of the reader's labels, ticked where the
  // bookmark has it, and a field that adds a new one, made at Save (or, when
  // the name is a label's already, that label ticked). `was` is whether the
  // bookmark had it when the form opened, so Save writes only what the reader
  // changed, over the labels the bookmark has then.
  const labelsField = panel.querySelector(".desk-bookmark-form__labels");
  const labelList = labelsField.querySelector(".desk-labels__list");
  const newLabel = labelsField.querySelector(".desk-labels__input");
  const labelError = labelsField.querySelector(".desk-labels__error");
  const rulesBox = panel.querySelector(".desk-labels__rules");
  /** @type {{ key: string, id: string | null, name: string, was: boolean, on: boolean }[]} */
  const labels = [];
  /** Each rule box drawn, by `${label key}|${collection id}`: whether the collection had the rule, and whether it is ticked. */
  const rules = new Map();
  let opened = [];
  let typed = 0;
  let heads = 0;

  function drawLabels() {
    labelList.hidden = labels.length === 0;
    labelList.replaceChildren(
      ...labels.map((l) =>
        boxRow(l.name, l.on, `label:${l.key}`, (box) => {
          l.on = box.checked;
          drawRules();
        }),
      ),
    );
    drawRules();
  }

  // Under the labels, a group for each label ticked, while there is a
  // collection to have its rule: "Add every bookmark labeled Lent
  // automatically," a box for each collection, as "Add to collection…" has it.
  // A label unticked hides its group, and Save forgets what was changed there.
  function drawRules() {
    const groups = [];
    for (const l of labels) {
      if (!l.on) continue;
      const match = { kind: "bookmark", label: l.key };
      const shown = ruleListed(opened, match);
      if (!shown.length) continue;
      const words = ruleWords({ kind: "bookmark", label: { name: l.name } });
      const group = document.createElement("div");
      group.setAttribute("role", "group");
      const head = document.createElement("p");
      head.className = "desk-labels__for";
      head.id = `deskBookmarkRule${n}-${++heads}`;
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

  function openLabels(records) {
    opened = records;
    const own = records.find((r) => r?.id === record.id && r.kind === "bookmark") ?? record;
    const have = new Set(own.labels ?? []);
    for (const l of liveLabels(records)) {
      const was = labelIds(records, l.id).some((id) => have.has(id));
      labels.push({ key: l.id, id: l.id, name: l.name, was, on: was });
    }
    labelsField.hidden = false;
    drawLabels();
    keepFootInWindow(panel);
  }

  labelsField.querySelector(".desk-labels__new").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = normalizeLabelName(newLabel.value);
    labelError.hidden = !readsAsNothing(name);
    labelError.textContent = labelError.hidden ? "" : "Type a name first.";
    if (!labelError.hidden) return;
    // A name the list has already ticks that label rather than making a second.
    const same = labels.find((l) => labelKey(l.name) === labelKey(name));
    if (same) same.on = true;
    else labels.push({ key: `new:${++typed}`, id: null, name, was: false, on: true });
    newLabel.value = "";
    drawLabels();
    newLabel.focus({ preventScroll: true });
  });

  // The limit, as the notebook holds it now (the write checks it again), and
  // the labels and collections, drawn once read.
  store
    ?.all?.()
    .then((records) => {
      atLimit = !canFollowMore(records, record.id);
      drawStart();
      openLabels(records);
    })
    .catch(() => {});

  if (lock !== null) fixSwitch(lock);
  else lookAt(record);
  verseInput.addEventListener("change", () => {
    const place = typedPlace();
    if (place) lookAt(place);
  });
  const error = panel.querySelector(".desk-editor__error");
  const saveButton = panel.querySelector(".desk-editor__save");

  /**
   * The labels and rules part of the save, inside its transaction: the labels
   * typed here made (or taken, when another tab made one of that name
   * meanwhile), what to tick and untick on the bookmark, and, once the
   * bookmark's plan is known, the collections' rule changes. A label deleted
   * meanwhile isn't put back on.
   */
  function labelChoice(records, stamp) {
    const made = [];
    const idOf = new Map();
    const on = [];
    const off = [];
    const live = labelMap(records);
    for (const l of labels) {
      if (l.id) idOf.set(l.key, l.id);
      else if (l.on) {
        const there = findLabel(records, l.name);
        const fresh = there ? null : planCreateLabel(records, l.name, stamp);
        if (fresh?.ok) made.push(fresh.label);
        const id = there?.id ?? (fresh?.ok ? fresh.label.id : null);
        if (id) idOf.set(l.key, id);
      }
      if (l.on === l.was) continue;
      const id = idOf.get(l.key);
      if (!id) continue;
      if (!l.on) off.push(id);
      else if (!l.id || live.has(id)) on.push(id);
    }
    return { made, idOf, labels: on.length || off.length ? { on, off } : null };
  }

  async function save() {
    // One save at a time: a second press while the first is writing would be
    // a second change over the same bookmark.
    // aria-disabled, not disabled, so the key that pressed it keeps focus when the
    // save fails and the form stays (NB8-8).
    if (isBusy(saveButton)) return;
    const release = holdButton(saveButton);
    error.hidden = true;
    // The bookmark is read, the limit checked, and the write made in one
    // transaction (BA102): the form's copy is from when it opened, and another
    // tab or pane may have changed it since.
    let outcome = null;
    let refusedBy = null;
    let wrote = false;
    let changed = [];
    const change = { follow: follow.checked };
    // A verse typed over the one shown (null when it doesn't read as one,
    // which the plan refuses with a line saying so).
    if (verseInput.value.trim() !== shownVerse) change.place = parseReference(verseInput.value);
    const { client, contentVersion } = ctx();
    const stamp = { now: new Date().toISOString(), client, contentVersion };
    const toRules = [...rules.values()].filter((r) => r.label.on && r.on !== r.was);
    const toLabels = labels.some((l) => l.on !== l.was);
    try {
      await store.change(async ({ get, all }) => {
        refusedBy = null;
        changed = [];
        let records = null;
        const reads = { get, all: async () => (records ??= await all()) };
        const choice = toLabels || toRules.length ? labelChoice(await reads.all(), stamp) : null;
        outcome = await planBookmarkEdit(
          reads,
          record.id,
          choice?.labels ? { ...change, labels: choice.labels } : change,
          stamp,
          { except: restingId() },
        );
        if (outcome.problem) return null;
        const put = [...(choice?.made ?? []), ...(outcome.plan?.put ?? [])];
        if (toRules.length) {
          // The collections read with the bookmark and the labels as this write leaves them.
          const after = [...(await reads.all()).filter((r) => r?.id !== record.id), outcome.record, ...choice.made];
          const byCollection = new Map();
          for (const r of toRules) {
            const label = choice.idOf.get(r.label.key);
            if (!label) continue;
            if (!byCollection.has(r.collectionId)) byCollection.set(r.collectionId, []);
            byCollection.get(r.collectionId).push({ match: { kind: "bookmark", label }, on: r.on, words: ruleWords({ kind: "bookmark", label: { name: r.label.name } }) });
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
        wrote = true;
        return planWrite({ put, remove: [] });
      });
    } catch (err) {
      console.error("Study: the bookmark wasn't saved", err);
      error.hidden = false;
      error.textContent = "The bookmark couldn’t be saved in this browser. Try again.";
      release();
      return;
    }
    const problem = outcome?.problem ?? refusedBy;
    if (problem) {
      error.hidden = false;
      error.textContent = problem;
      release();
      return;
    }
    // Checked and still offered: the follow starts once the bookmark is saved
    // (E47), the way a row's "Start following" starts it.
    const startNow = !startWrap.hidden && startBox.checked && follow.checked;
    const saved = outcome?.record ?? record;
    // Nothing changed: nothing was written.
    if (!wrote) {
      closePanel();
      if (startNow && saved.follow === true) {
        followBookmark(saved);
        announce(`The bookmark on ${recordReference(saved)} is following you now.`);
      }
      return;
    }
    const entry = store.lastEntry();
    // Turned off while this tab is moving it: it stops now, not at the next scroll.
    if (!follow.checked && isFollowedHere(record.id)) stopFollowing();
    // Moved while this tab follows it: where it rests moves too (E46).
    if (outcome.moved && isFollowedHere(record.id)) restedAt(record.id, saved.bookKey);
    const started = startNow && saved.follow === true;
    if (started) followBookmark(saved);
    closePanel();
    const said = [];
    if (outcome.plan) said.push(outcome.moved ? `Bookmark moved to ${recordReference(saved)}.` : `Bookmark on ${ref} updated.`);
    if (started) said.push(outcome.plan ? "It’s following you now." : `The bookmark on ${ref} is following you now.`);
    const collections = collectionsSaid(changed);
    if (collections.words) said.push(collections.words);
    showUndo(said.join(" "), () => undoEntry(entry), { link: collections.link ? collectionLink(collections.link) : null });
  }

  saveButton.addEventListener("click", save);
  panel.querySelector(".desk-editor__cancel").addEventListener("click", closePanel);
  panel.querySelector(".lit-panel__close").addEventListener("click", closePanel);
  for (const input of [verseInput]) {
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
  verseInput.focus({ preventScroll: true });
  return panel;
}
