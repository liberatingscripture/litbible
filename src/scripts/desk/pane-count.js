// src/scripts/desk/pane-count.js
//
// "Panes 1 2 3" (Featherboa, Phase 9b; SITE-FEATHERBOA.md, "Panes of tabs";
// SD-15 to SD-17): how many panes Scripture shows, in words and always in
// view, at the title row's right (title-row.js, Phase 9c), named for the
// tours (`data-tour`). Each number has its icon before it (Lucide's
// rectangle-horizontal, columns-2, and columns-3; BVJ, 2026-12-03, Q455).
// The count drawn is pressed. A count the window can't hold (the room the
// panes share, beside the sidebar) is the kit's unavailable choice: dimmed,
// `aria-disabled`, and its reason, "Needs a wider window," is its
// description, so a keyboard reader hears it on Tab and a pointer sees it in
// the tooltip; pressing it does nothing but say so. A saved count wider than
// the window isn't lost: the page draws the largest count that fits, which is
// the one pressed here, and keeps the saved one.
// The Notebook, a sheet, and a collection show "Panes 1 2" (Phase 9d; its
// own pane, and the one beside it), and the Trash none (`counts`).

import { iconNode } from "../../lib/icons.mjs";
import { make } from "./dom.js";
import { setTip } from "../tip.js";

const WHY = { wider: "Needs a wider window" };

/**
 * @param {{ onChoose: (count: number) => void, announce?: (text: string) => void }} options
 * @returns {{ el: HTMLElement, buttons: HTMLButtonElement[],
 *   update: (state: { fits: { count: number, fits: boolean, reason: string | null }[], shown: number, counts?: number[] }) => void }}
 *   `counts` are the place's (desk-study.mjs's `countsFor`): a choice it
 *   lacks isn't drawn, and with none the control isn't.
 */
export function createPaneCount({ onChoose, announce = () => {} }) {
  const el = make("div", "desk-count");
  el.setAttribute("role", "group");
  el.dataset.tour = "pane-count";
  const label = make("span", "desk-count__label", "Panes");
  label.id = "deskCountLabel";
  el.setAttribute("aria-labelledby", label.id);
  const choices = make("span", "kit-choices desk-count__choices");
  const buttons = [1, 2, 3].map((n) => {
    const b = make("button", "kit-tab desk-count__choice");
    b.append(iconNode(`panes-${n}`), make("span", null, String(n)));
    b.type = "button";
    b.dataset.count = String(n);
    b.setAttribute("aria-label", n === 1 ? "1 pane" : `${n} panes`);
    b.setAttribute("aria-pressed", "false");
    const why = make("span", "sr-only desk-count__why");
    why.id = `deskCountWhy-${n}`;
    b.addEventListener("click", () => {
      if (b.getAttribute("aria-disabled") === "true") {
        announce(`${b.getAttribute("aria-label")}: ${why.textContent.toLowerCase()}.`);
        return;
      }
      onChoose(n);
    });
    choices.append(b, why);
    return b;
  });
  el.append(label, choices);

  function update({ fits, shown, counts = [1, 2, 3] }) {
    el.hidden = !counts.length;
    for (const b of buttons) {
      const n = Number(b.dataset.count);
      b.hidden = !counts.includes(n);
      const f = fits.find((c) => c.count === n);
      const why = f && !f.fits ? (WHY[f.reason] ?? WHY.wider) : "";
      const note = b.nextElementSibling;
      note.hidden = b.hidden;
      note.textContent = why;
      if (why) {
        b.setAttribute("aria-disabled", "true");
        b.setAttribute("aria-describedby", note.id);
      } else {
        b.removeAttribute("aria-disabled");
        b.removeAttribute("aria-describedby");
      }
      setTip(b, why);
      b.setAttribute("aria-pressed", String(n === shown));
    }
  }

  return { el, buttons, update };
}
