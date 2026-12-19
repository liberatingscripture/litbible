// src/scripts/desk/label-rules.js
//
// Under a saved passage's label boxes (label-boxes.js), a group for each
// label ticked while there is a collection to have its rule: "Add every
// saved passage labeled Lent automatically," a box for each collection, as
// "Add to collection…" has it (Q415). The verse menu's Save and a saved
// passage's Edit… (saved-passage-form.js) both draw it (BVJ, 2026-12-12:
// “should be included from the beginning”), and a footnote's Save
// (saved-footnote-form.js) for saved footnotes' own rule, “every saved
// footnote labeled Lent” (E324's part C). A label unticked hides its group,
// and Save forgets what was changed there. Nothing is written here: the
// caller hands `changes()` to desk-label-rules.mjs's `planLabelRules` inside
// the save's own transaction.

import { collectionName, ruleFor, ruleWords } from "../../lib/desk-collections.mjs";
import { boxRow, ruleListed } from "./collections/collections-popover.js";

let seq = 0;

/**
 * @param {{ kind?: string }} [options] the kind the rules gather:
 *   "savedPassage" (the default) or "footnotePin"
 * @returns {{ el: HTMLElement, open: (records: object[]) => void,
 *   draw: (labels: { key: string, name: string, on: boolean }[]) => void,
 *   changes: () => { label: object, collectionId: string, was: boolean, on: boolean }[] }}
 *   `open` takes the notebook the boxes are judged against (call it before
 *   the label boxes open, whose `onChange` calls `draw` with their list).
 */
export function labelRules({ kind = "savedPassage" } = {}) {
  const n = ++seq;
  const el = document.createElement("div");
  el.className = "desk-labels__rules";
  /** Each box drawn, by `${label key}|${collection id}`: whether the collection had the rule, and whether it is ticked. */
  const rules = new Map();
  let opened = [];
  let heads = 0;
  let shownLabels = [];

  function draw(labels = shownLabels) {
    shownLabels = labels;
    const groups = [];
    for (const l of labels) {
      if (!l.on) continue;
      const match = { kind, label: l.key };
      const shown = ruleListed(opened, match);
      if (!shown.length) continue;
      const words = ruleWords({ kind, label: { name: l.name } });
      const group = document.createElement("div");
      group.setAttribute("role", "group");
      const head = document.createElement("p");
      head.className = "desk-labels__for";
      head.id = `deskLabelRule${n}-${++heads}`;
      head.textContent = `Add ${words.every} automatically`;
      group.setAttribute("aria-labelledby", head.id);
      const ul = document.createElement("ul");
      ul.className = "desk-labels__list";
      ul.append(
        ...shown.map((c) => {
          const key = `${l.key}|${c.id}`;
          if (!rules.has(key)) {
            const was = Boolean(ruleFor(c, match, opened));
            rules.set(key, { label: l, collectionId: c.id, kind, was, on: was });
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
    el.replaceChildren(...groups);
  }

  return {
    el,
    open(records) {
      opened = records ?? [];
      rules.clear();
    },
    draw,
    changes: () => [...rules.values()].filter((r) => r.label.on && r.on !== r.was),
  };
}
