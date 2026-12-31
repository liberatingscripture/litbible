// src/scripts/desk/save-collections.js
//
// Save's Collections (E324; BVJ, 2026-12-12: “Adding to a collection should
// not require interacting with the undo bar. It should be part of the menu
// itself.”): under a saved passage's labels, a box for each collection,
// ticked where the collection shows the passage (as its saved passage, by a
// label's rule, or as an older passage on its verses: `passageHeld`), and a
// "New collection" field whose Add ticks a collection made at Save. Saving
// never asks for a collection (BVJ: “90% of the time, the user probably
// won't want to add it to a collection”), so the boxes start as they are.
//
// It lists the collections showing the passage and the five changed last,
// and "All 12 collections" brings in the rest, by name, as the verse menu's
// Add to collection did (D13, decisions 9 and 10). The verse menu's Save and
// the Save window (saved-passage-form.js) both draw it, and a footnote's
// Save (saved-footnote-form.js) for a saved footnote, judged by its item and
// its labels' rules alone (`holding`; E324's part C). Nothing is written
// here: the caller hands `picks()` and `fresh()` to desk-saved-passages.mjs's
// `planSaveAll` inside the save's own transaction.

import { ADD_MENU_COLLECTIONS, addableCollections, collectionName, holding, passageHeld } from "../../lib/desk-collections.mjs";
import { canEdit } from "../../lib/desk-records.mjs";
import { boxRow } from "./collections/collections-popover.js";

let seq = 0;

/**
 * @returns {{ el: HTMLElement, input: HTMLInputElement,
 *   open: (records: object[], o: { record?: object | null, place?: object | null,
 *     tick?: { collectionId: string, before?: string | null } | null }) => void,
 *   picks: () => { collectionId: string, on: boolean, before?: string | null }[],
 *   fresh: () => { name: string }[], changed: () => boolean, held: (id: string) => boolean }}
 *   `open` draws the boxes for the saved passage `record` (null for verses
 *   not saved yet, `place`), with `tick`'s collection ticked to start (the
 *   collection screen's Passage…, whose seam is `before`). `held(id)` says
 *   whether collection `id` showed the passage when the boxes opened.
 */
export function collectionBoxes() {
  const n = ++seq;
  const group = document.createElement("div");
  group.className = "desk-labels-boxes desk-save-collections";
  group.setAttribute("role", "group");
  group.setAttribute("aria-labelledby", `deskSaveCollections${n}`);
  group.innerHTML = `
    <p class="desk-labels-boxes__head" id="deskSaveCollections${n}">Collections</p>
    <ul class="desk-labels__list" hidden></ul>
    <p class="desk-save-collections__more" hidden><button type="button" class="desk-item__stop" aria-expanded="false"></button></p>
    <form class="desk-labels__new">
      <label class="sr-only" for="deskSaveCollectionsNew${n}">New collection</label>
      <input class="desk-labels__input" id="deskSaveCollectionsNew${n}" type="text" maxlength="200" placeholder="New collection" autocomplete="off" />
      <button type="submit" class="desk-labels__add">Add</button>
    </form>
    <p class="desk-labels__error" role="alert" hidden></p>`;
  const list = group.querySelector(".desk-labels__list");
  const moreLine = group.querySelector(".desk-save-collections__more");
  const more = moreLine.querySelector("button");
  const input = group.querySelector(".desk-labels__input");
  const error = group.querySelector(".desk-labels__error");

  /** @type {{ key: string, id: string | null, name: string, was: boolean, on: boolean, before?: string | null, first: boolean }[]} */
  const boxes = [];
  let expanded = false;
  let typed = 0;

  function draw(focusKey = null) {
    const shown = boxes.filter((b) => expanded || b.first);
    list.hidden = shown.length === 0;
    list.replaceChildren(
      ...shown.map((b) =>
        boxRow(b.name, b.on, `collection:${b.key}`, (box) => {
          b.on = box.checked;
        }),
      ),
    );
    const rest = boxes.length - boxes.filter((b) => b.first).length;
    moreLine.hidden = expanded || rest === 0;
    more.textContent = `All ${boxes.filter((b) => b.id).length} collections`;
    if (focusKey) list.querySelector(`[data-focus-key="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
  }

  more.addEventListener("click", () => {
    const next = boxes.find((b) => !b.first);
    expanded = true;
    draw(next ? `collection:${next.key}` : null);
  });

  /** Tick the name typed in the field as a new collection; false when it is empty. */
  function take() {
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return false;
    const same = boxes.find((b) => !b.id && b.name.toLowerCase() === name.toLowerCase());
    if (same) same.on = true;
    else boxes.unshift({ key: `new:${++typed}`, id: null, name, was: false, on: true, first: true });
    input.value = "";
    draw();
    return true;
  }

  group.querySelector(".desk-labels__new").addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = take();
    error.hidden = ok;
    error.textContent = ok ? "" : "Type a name first.";
    input.focus({ preventScroll: true });
  });

  return {
    el: group,
    input,
    open(records, { record = null, place = null, tick = null } = {}) {
      boxes.length = 0;
      expanded = false;
      const all = records ?? [];
      const where = record ?? place;
      const cache = {};
      // A saved footnote has no verses of its own to hold: its item, or a label's rule.
      const footnote = record?.kind === "footnotePin";
      const isHeld = (c) => (footnote ? holding(c, record, all, cache).held : Boolean(where) && passageHeld(c, where, record, all, cache).held);
      const addable = addableCollections(all).map((a) => a.id);
      const recent = new Set(addable.slice(0, ADD_MENU_COLLECTIONS));
      const order = new Map(addable.map((id, i) => [id, i]));
      const collections = all.filter((r) => r?.kind === "collection" && canEdit(r) && Array.isArray(r.members));
      for (const c of collections) {
        const held = isHeld(c);
        const ticked = tick?.collectionId === c.id;
        // A full collection shows only where it holds the passage already, or
        // is ticked to start, so Save can say it is full.
        if (!order.has(c.id) && !held && !ticked) continue;
        boxes.push({
          key: c.id,
          id: c.id,
          name: collectionName(c),
          was: held,
          on: held || ticked,
          before: ticked ? (tick.before ?? null) : null,
          first: held || ticked || recent.has(c.id),
        });
      }
      // The first ones as the five changed last are (a full one held, after);
      // the rest by name, since there may be many.
      const rank = (b) => order.get(b.id) ?? addable.length;
      const byName = (a, b) => a.name.localeCompare(b.name);
      boxes.sort((a, b) => {
        if (a.first !== b.first) return a.first ? -1 : 1;
        return a.first ? rank(a) - rank(b) || byName(a, b) : byName(a, b);
      });
      draw();
    },
    picks() {
      return boxes.filter((b) => b.id && b.on !== b.was).map((b) => ({ collectionId: b.id, on: b.on, before: b.before ?? null }));
    },
    fresh() {
      if (input.value.trim()) take();
      return boxes.filter((b) => !b.id && b.on).map((b) => ({ name: b.name }));
    },
    changed: () => Boolean(input.value.trim()) || boxes.some((b) => (b.id ? b.on !== b.was : b.on)),
    held: (id) => Boolean(boxes.find((b) => b.id === id)?.was),
  };
}
