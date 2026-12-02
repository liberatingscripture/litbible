// src/scripts/desk/collections/collections-popover.js
//
// The "Add to collection…" popover on a row (D13, decision 24; STUDY-DESK.md;
// "Collections…" until Featherboa's Checkpoint B): Label…'s twin
// (labels-ui.js), with the same classes and the same floating
// panel (lit-panel.js), so Escape and an outside click close it and focus
// goes back to the button that opened it. It has a checkbox for each
// collection, checked where the collection holds the record, as an item or by
// a rule: checking puts the record in (or brings it back, where a rule leaves
// it out), unchecking takes it out (or leaves it out of the rule that brings
// it in), and a field at the foot makes a new collection with this record as
// its first member.
//
// Under the list, a group for each rule the record may come in by (Q415; BVJ,
// 2026-12-01: "a way from highlights/notes as well as from collections to turn
// on/off the auto adding to collections"): its color for a highlight, its
// marker for a note with one, each of its labels for a bookmark. "Add every
// yellow highlight automatically," with a checkbox for each collection,
// checked where the collection has that rule. Checking adds the rule;
// unchecking turns it into the items it holds now, so nothing leaves the
// collection ("Stop adding new ones" on the rule's line). Both say so on the
// undo bar, since one box moves many records.
//
// Every change is one store.change over the notebook read in the write's own
// transaction (planCollectionChange), so it is one step in the history, as a
// label toggle is, and it writes the collection only, never the record (its
// `modified` stays put). A box for the record alone has no undo bar: ticking
// it is too small to announce twice. The list is drawn again whenever the
// notebook changes (another tab, an undo).

import { icon } from "../../../lib/icons.mjs";
import { canEdit } from "../../../lib/desk-records.mjs";
import {
  ITEM_KINDS,
  addItems,
  addRule,
  addableCollections,
  bringBack,
  collectionName,
  collectionRows,
  createCollection,
  holding,
  itemMember,
  leaveOut,
  planCollectionChange,
  removeItem,
  ruleAddedWords,
  ruleFor,
  ruleRecords,
  ruleStoppedWords,
  ruleToItems,
  rulesFor,
} from "../../../lib/desk-collections.mjs";
import { collectionTooBig } from "../../../lib/desk-collection-format.mjs";
import { kindName, planSave } from "../../../lib/desk-store-core.mjs";
import { sheetName } from "../../../lib/desk-sheet-passages.mjs";
import { closePanel, currentPanel, showPanel } from "../../lit-panel.js";
import { undoEntry } from "../history.js";
import { showUndo } from "../undo-bar.js";
import { collectionLink } from "./add-passage.js";

let seq = 0;

const MESSAGES = {
  empty: "Type a name first.",
  gone: "That collection isn’t there any more. Close this and try again.",
  full: "That collection is full, so nothing was added.",
  missing: "That item isn’t in the Notebook any more.",
};

/**
 * What the popover calls a record: "note on Romans 8:3", or “sheet "Name"”.
 * `reference` is the record's reference (recordReference), unused for a sheet.
 */
export function collectionsSubject(record, reference) {
  if (record?.kind === "sheet") return `sheet “${sheetName(record)}”`;
  return `${kindName(record.kind).toLowerCase()}${reference ? ` on ${reference}` : ""}`;
}

/** The words of a row's button, whatever collections the record is in (BDR's E255). */
export const ADD_WORDS = "Add to collection…";

// One answer for a whole list: the collections a reader can change, by name,
// the notebook by id, and `holding`'s cache, worked out once for each reading
// of the notebook (`store.all()` hands over a new array every time).
const indexes = new WeakMap();

function collectionIndex(records) {
  let at = indexes.get(records);
  if (!at) {
    at = {
      byId: new Map(records.filter((r) => r && r.kind !== "trash").map((r) => [r.id, r])),
      collections: records.filter((r) => r?.kind === "collection" && canEdit(r)).sort(byName),
      cache: {},
    };
    indexes.set(records, at);
  }
  return at;
}

/**
 * The collections a record is in, by name: those whose box the popover would
 * tick (`holding`: as an item or by a rule), so the two never disagree.
 */
export function heldCollections(records, recordId) {
  const { byId, collections, cache } = collectionIndex(records);
  const record = byId.get(recordId);
  return record ? collections.filter((c) => holding(c, record, records, cache).held) : [];
}

/**
 * Tells `show` the collections a record is in: from `records` at once, when
 * the caller has just read the notebook, else as soon as it has been read, and
 * again at every change to a collection, since that wakes no view of marks. It
 * stops once `el` has left the document, so a list drawn again leaves no
 * listener behind.
 *
 * @param {HTMLElement} el what the collections are drawn in
 * @param {{ store: object, recordId: string, records?: object[] | null, show: (collections: object[]) => void }} options
 * @returns {{ refresh(): Promise<void> }} `refresh` reads the notebook now and shows what it says
 */
export function keepCollections(el, { store, recordId, records = null, show }) {
  const entry = { el, born: Date.now(), seen: false, show: (all) => show(heldCollections(all, recordId)) };
  // A caller that has just read the notebook hands it over, so the first drawing costs no second read.
  if (records) entry.show(records);
  watcher(store).entries.add(entry);
  if (!records) readOnce(store).then((all) => entry.show(all), () => {});
  return { refresh: async () => entry.show(await store.all()) };
}

// Every row a store's lists draw shares one listener and one read of the
// notebook per change, since a list of 200 rows is drawn again at every change
// to the notebook. A row gone from the document is dropped at the next change
// of any kind, so a list drawn again leaves nothing behind for long.
const watchers = new WeakMap();
const reads = new WeakMap();

/** The notebook as one read gives it to every row asking in the same moment. */
function readOnce(store) {
  let p = reads.get(store);
  if (!p) {
    p = Promise.resolve(store.all()).finally(() => reads.delete(store));
    reads.set(store, p);
  }
  return p;
}

function watcher(store) {
  let w = watchers.get(store);
  if (w) return w;
  w = { entries: new Set() };
  watchers.set(store, w);
  store.subscribe((_ids, _origin, kinds) => {
    const now = Date.now();
    const live = [];
    for (const e of w.entries) {
      if (e.el.isConnected) {
        e.seen = true;
        live.push(e);
      } else if (e.seen || now - e.born > 10_000) w.entries.delete(e);
    }
    // Only a collection's change, or one that names no kinds (an older tab), changes what a row shows.
    if (!live.length || (Array.isArray(kinds) && !kinds.includes("collection"))) return;
    readOnce(store).then((all) => {
      for (const e of live) if (e.el.isConnected) e.show(all);
    }, () => {});
  });
  return w;
}

/**
 * The quiet "Add to collection…" of Notes' and This verse's rows, which opens
 * the popover, where an item also comes off a collection. Its words never
 * change: what the record is in shows on the chips (row-chips.js; BDR's E254
 * and E255, in place of E202's "In Advent small group"). `track(id)` is told
 * which record's popover is open, and `track(null)` when it closes, so a list
 * drawn again can hand the open popover the new button. Null when the record
 * can't go in a collection or can't be changed here.
 *
 * @param {{ store: object | null, ctx: (() => object) | null, record: object, reference?: string,
 *   track?: (id: string | null) => void }} options
 */
export function collectionsTag({ store, ctx, record, reference = "", track = () => {} }) {
  if (!store || !ctx || !ITEM_KINDS.includes(record.kind) || !canEdit(record)) return null;
  const subject = collectionsSubject(record, reference);
  const tag = document.createElement("button");
  tag.type = "button";
  tag.className = "desk-item__tag desk-item__collections";
  tag.textContent = ADD_WORDS;
  // The name begins with the words on it (WCAG 2.5.3).
  tag.setAttribute("aria-label", `Add to collection: ${subject}`);
  tag.addEventListener("click", () => {
    track(record.id);
    openCollectionsPopover({ trigger: tag, store, ctx, recordId: record.id, name: subject }).then(() => {
      const open = currentPanel();
      if (!open) return;
      const done = open.onClose;
      open.onClose = () => {
        done?.();
        track(null);
      };
    });
  });
  return tag;
}

/**
 * Take a record out of a collection as the popover's box does: where a rule
 * brings it in, the rule leaves it out. One `store.change`, read and written
 * together; `{ plan, ruled }`, `ruled` true when a rule left it out.
 */
export async function takeOut({ store, ctx, collectionId, recordId }) {
  let plan = null;
  let ruled = false;
  const opCtx = { now: new Date().toISOString(), ...ctx() };
  await store.change(async ({ all }) => {
    const records = await all();
    const record = records.find((r) => r.id === recordId && r.kind !== "trash");
    if (!record) {
      plan = { missing: true };
      return null;
    }
    plan = planCollectionChange(records, collectionId, (c) => {
      ruled = Boolean(holding(c, record, records).rule);
      return ruled ? leaveOut(c, recordId, records, opCtx) : removeItem(c, recordId, opCtx);
    });
    return plan.changed ? plan : null;
  });
  return { plan, ruled };
}

/** By name, then id: a tick writes the collection, which changed-last would carry to the top, out from under the pointer. */
const byName = (a, b) => collectionName(a).localeCompare(collectionName(b)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/**
 * The collections the popover lists: those that can take it, plus any that
 * hold it and can't take more (full), by name, as Label… lists labels.
 * `cache` is `holding`'s.
 */
function listed(records, record, cache = {}) {
  const ids = new Set(addableCollections(records).map((c) => c.id));
  return records
    .filter((r) => r?.kind === "collection" && canEdit(r) && (ids.has(r.id) || holding(r, record, records, cache).held))
    .sort(byName);
}

/**
 * The collections a rule's group lists: those that can take it, plus any that
 * have the rule, by name. The bookmark window's groups list the same (Q415).
 */
export function ruleListed(records, match) {
  const ids = new Set(addableCollections(records).map((c) => c.id));
  return records.filter((r) => r?.kind === "collection" && canEdit(r) && (ids.has(r.id) || ruleFor(r, match, records))).sort(byName);
}

/**
 * A checkbox row of the popover's lists, Label…'s, named by the collection;
 * `key` finds it again after a redraw. The bookmark window's rows too.
 */
export function boxRow(name, checked, key, onChange) {
  const li = document.createElement("li");
  const row = document.createElement("label");
  row.className = "desk-setting desk-labels__row";
  const box = document.createElement("input");
  box.type = "checkbox";
  box.className = "desk-setting__input";
  box.checked = checked;
  box.dataset.focusKey = key;
  const text = document.createElement("span");
  text.className = "desk-setting__label";
  text.textContent = name;
  row.append(box, text);
  li.append(row);
  box.addEventListener("change", () => onChange(box));
  return li;
}

/** What a rule's boxes are keyed by: "highlight:yellow", "note:question", "bookmark:<label id>". */
const matchKey = (match) => Object.values(match).join(":");

/**
 * @param {object} options
 * @param {Element} options.trigger the button the popover opens beside
 * @param {object} options.store
 * @param {() => object} options.ctx
 * @param {string} options.recordId the record the collections are for
 * @param {string} [options.name] what to call it in the popover ("note on Romans 8:3")
 * @returns {Promise<HTMLElement>} the panel
 */
export async function openCollectionsPopover({ trigger, store, ctx, recordId, name = "" }) {
  const n = ++seq;
  const panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", `deskCollectionsTitle${n}`);
  panel.tabIndex = -1;
  panel.classList.add("lit-panel--menu", "desk-labels");
  panel.innerHTML = `
    <div class="lit-panel__header">
      <p class="lit-panel__heading" id="deskCollectionsTitle${n}">Collections</p>
      <button type="button" class="lit-panel__close" aria-label="Close">${icon("close")}</button>
    </div>
    ${name ? `<p class="desk-labels__for"></p>` : ""}
    <ul class="desk-labels__list"></ul>
    <p class="desk-labels__none" hidden>No collections yet. Make one below.</p>
    <div class="desk-labels__rules"></div>
    <form class="desk-labels__new">
      <label class="sr-only" for="deskCollectionsNew${n}">New collection</label>
      <input class="desk-labels__input" id="deskCollectionsNew${n}" type="text" maxlength="200" placeholder="New collection" autocomplete="off" />
      <button type="submit" class="desk-labels__add">Add</button>
    </form>
    <p class="desk-labels__error" role="alert" hidden></p>`;
  if (name) panel.querySelector(".desk-labels__for").textContent = name;

  const list = panel.querySelector(".desk-labels__list");
  const none = panel.querySelector(".desk-labels__none");
  const rules = panel.querySelector(".desk-labels__rules");
  const input = panel.querySelector(".desk-labels__input");
  const error = panel.querySelector(".desk-labels__error");
  const say = (message) => {
    error.hidden = !message;
    error.textContent = message ?? "";
  };
  const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });

  async function draw() {
    const records = await store.all();
    const record = records.find((r) => r.id === recordId && r.kind !== "trash");
    if (!record) return closePanel();
    const cache = {};
    const collections = listed(records, record, cache);
    const active = document.activeElement;
    const focused = panel.contains(active) && active.dataset.focusKey ? active.dataset.focusKey : null;
    none.hidden = collections.length > 0;
    list.hidden = collections.length === 0;
    list.replaceChildren(
      ...collections.map((c) => boxRow(collectionName(c), holding(c, record, records, cache).held, `in:${c.id}`, (box) => toggle(c.id, box))),
    );
    // A group for each rule the record may come in by, while there is a collection to have it.
    const groups = [];
    for (const [i, { match, words }] of rulesFor(record, records).entries()) {
      const shown = ruleListed(records, match);
      if (!shown.length) continue;
      const group = document.createElement("div");
      group.setAttribute("role", "group");
      const head = document.createElement("p");
      head.className = "desk-labels__for";
      head.id = `deskCollectionsRule${n}-${i}`;
      head.textContent = `Add ${words.every} automatically`;
      group.setAttribute("aria-labelledby", head.id);
      const ul = document.createElement("ul");
      ul.className = "desk-labels__list";
      const key = matchKey(match);
      ul.append(
        ...shown.map((c) =>
          boxRow(collectionName(c), Boolean(ruleFor(c, match, records)), `rule:${key}:${c.id}`, (box) => toggleRule(c.id, match, words, box)),
        ),
      );
      group.append(head, ul);
      groups.push(group);
    }
    rules.replaceChildren(...groups);
    if (focused) panel.querySelector(`[data-focus-key="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
  }

  /** Say why a change wasn't written and put the box back; true when it wasn't. */
  function refused(plan, box, was) {
    if (plan?.changed || (plan && !plan.gone && !plan.refused && !plan.missing)) return false; // written, or already as asked
    box.checked = was;
    if (plan?.missing) say(MESSAGES.missing);
    else if (plan?.gone) say(MESSAGES.gone);
    else if (plan?.refused && collectionTooBig(plan.refused)) say(MESSAGES.full);
    else say("That couldn’t be saved in this browser, so nothing changed. Try again.");
    return true;
  }

  /**
   * Write `op(collection, records, record)` to the collection as one change,
   * read and written together, so another tab's edit isn't overwritten.
   */
  async function change(collectionId, op) {
    let plan = null;
    try {
      await store.change(async ({ all }) => {
        const records = await all();
        const record = records.find((r) => r.id === recordId && r.kind !== "trash");
        if (!record) {
          plan = { missing: true };
          return null;
        }
        plan = planCollectionChange(records, collectionId, (c) => op(c, records, record));
        return plan.changed ? plan : null;
      });
    } catch (err) {
      if (!collectionTooBig(err)) console.error("Study: the collection wasn’t changed", err);
      plan = { refused: err };
    }
    return plan;
  }

  async function toggle(collectionId, box) {
    say(null);
    const putIn = box.checked;
    const plan = await change(collectionId, (c, records, record) => {
      const now = holding(c, record, records);
      // A record a rule leaves out comes back where it was; one a rule brings in is left out of it.
      if (putIn) return now.out ? bringBack(c, recordId, opCtx()) : addItems(c, [recordId], opCtx());
      return now.rule ? leaveOut(c, recordId, records, opCtx()) : removeItem(c, recordId, opCtx());
    });
    refused(plan, box, !putIn);
  }

  async function toggleRule(collectionId, match, words, box) {
    say(null);
    const on = box.checked;
    let count = 0;
    const plan = await change(collectionId, (c, records) => {
      if (on) {
        count = ruleRecords(records, match).length;
        return addRule(c, match, records, opCtx());
      }
      const rule = ruleFor(c, match, records);
      if (!rule) return c;
      count = collectionRows(c, records).rules.find((info) => info.member.id === rule.id)?.records.length ?? 0;
      return ruleToItems(c, rule.id, records, opCtx());
    });
    if (refused(plan, box, !on) || !plan.changed) return;
    const entry = store.lastEntry();
    const where = collectionName(plan.collection);
    showUndo(on ? ruleAddedWords(count, words, where) : ruleStoppedWords(count, words, where), () => undoEntry(entry), {
      link: collectionLink(collectionId),
    });
  }

  panel.querySelector(".desk-labels__new").addEventListener("submit", async (e) => {
    e.preventDefault();
    say(null);
    if (!input.value.trim()) return say(MESSAGES.empty);
    let missing = false;
    try {
      await store.change(async ({ all }) => {
        const records = await all();
        const record = records.find((r) => r.id === recordId && r.kind !== "trash");
        if (!record || !ITEM_KINDS.includes(record.kind)) {
          missing = true;
          return null;
        }
        return planSave(createCollection({ name: input.value, members: [itemMember(recordId)] }, opCtx()));
      });
      if (missing) return say(MESSAGES.missing);
      input.value = "";
      input.focus({ preventScroll: true });
    } catch (err) {
      console.error("Study: the collection wasn’t made", err);
      say("The collection couldn’t be saved in this browser. Its name is still in the field: try again.");
    }
  });
  panel.querySelector(".lit-panel__close").addEventListener("click", closePanel);

  const off = store.subscribe(() => draw());
  // Drawn before it is placed, so the popover is its full height when it finds room.
  await draw();
  showPanel(trigger, panel, {
    restoreFocus: trigger,
    sheet: false,
    onClose: off,
    extra: { kind: "collections", collectionsFor: recordId },
  });
  panel.focus({ preventScroll: true });
  return panel;
}
