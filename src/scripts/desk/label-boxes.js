// src/scripts/desk/label-boxes.js
//
// A saved passage's labels as boxes (E324): a box for each of the reader's
// labels, ticked where the saved passage has it, and a "New label" field
// whose Add ticks a label made at Save (or, when the name is a label's
// already, that label). The verse menu's Save and a saved passage's Edit…
// (saved-passage-form.js) both draw it, as the bookmark window did before
// labels moved to saved passages (Q415). Nothing is written here: the
// caller hands `boxes()` to desk-saved-passages.mjs's `labelChoice` inside
// the write's own transaction, so only what the reader changed is written,
// over the labels the record holds then.

import { labelIds, labelKey, liveLabels, normalizeLabelName, readsAsNothing } from "../../lib/desk-labels.mjs";
import { boxRow } from "./collections/collections-popover.js";

let seq = 0;

/**
 * @returns {{ el: HTMLElement, open: (records: object[], record?: object | null) => void,
 *   boxes: () => { key: string, id: string | null, name: string, was: boolean, on: boolean }[],
 *   list: () => object[], changed: () => boolean, input: HTMLInputElement }}
 *   `open` draws the boxes from the notebook (`records`), ticked as
 *   `record` has them (none for a passage not saved yet). `boxes` first
 *   takes a name typed in the field and not yet added, so a name left
 *   there is not lost at Save. `onChange` hears every box ticked or name
 *   added, after the boxes are drawn (a window drawing more under them).
 */
export function labelBoxes({ onChange = () => {} } = {}) {
  const n = ++seq;
  const group = document.createElement("div");
  group.className = "desk-labels-boxes";
  group.setAttribute("role", "group");
  group.setAttribute("aria-labelledby", `deskLabelBoxes${n}`);
  group.innerHTML = `
    <p class="desk-labels-boxes__head" id="deskLabelBoxes${n}">Labels</p>
    <ul class="desk-labels__list" hidden></ul>
    <form class="desk-labels__new">
      <label class="sr-only" for="deskLabelBoxesNew${n}">New label</label>
      <input class="desk-labels__input" id="deskLabelBoxesNew${n}" type="text" maxlength="60" placeholder="New label" autocomplete="off" />
      <button type="submit" class="desk-labels__add">Add</button>
    </form>
    <p class="desk-labels__error" role="alert" hidden></p>`;
  const list = group.querySelector(".desk-labels__list");
  const input = group.querySelector(".desk-labels__input");
  const error = group.querySelector(".desk-labels__error");

  /** @type {{ key: string, id: string | null, name: string, was: boolean, on: boolean }[]} */
  const labels = [];
  let typed = 0;

  function draw() {
    list.hidden = labels.length === 0;
    list.replaceChildren(
      ...labels.map((l) =>
        boxRow(l.name, l.on, `label:${l.key}`, (box) => {
          l.on = box.checked;
          onChange();
        }),
      ),
    );
  }

  /** Tick the name typed in the field; false when it reads as nothing. */
  function take() {
    const name = normalizeLabelName(input.value);
    if (readsAsNothing(name)) return false;
    // A name the boxes have already ticks that label rather than making a second.
    const same = labels.find((l) => labelKey(l.name) === labelKey(name));
    if (same) same.on = true;
    else labels.push({ key: `new:${++typed}`, id: null, name, was: false, on: true });
    input.value = "";
    draw();
    onChange();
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
    open(records, record = null) {
      labels.length = 0;
      const have = new Set(record?.labels ?? []);
      for (const l of liveLabels(records ?? [])) {
        const was = labelIds(records, l.id).some((id) => have.has(id));
        labels.push({ key: l.id, id: l.id, name: l.name, was, on: was });
      }
      draw();
      onChange();
    },
    list: () => labels,
    boxes() {
      if (input.value.trim()) take();
      return labels;
    },
    changed: () => Boolean(input.value.trim()) || labels.some((l) => l.on !== l.was),
  };
}
