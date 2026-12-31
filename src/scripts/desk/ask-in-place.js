// src/scripts/desk/ask-in-place.js
//
// The question a destructive button asks in its own place (NB-10, NB8-8,
// GF8a-2): a role="group" named by the question, a danger confirm and Cancel,
// Cancel focused first (the safe answer is under the reader's hand), Escape
// (not while composing) cancels, the confirm `aria-disabled` while its write
// runs (so focus stays on it), and on a failure the question stays with a
// `role="alert"` line and the confirm refocused. The Trash pane's "Empty
// trash…" (trash-pane.js) and the Delete… of the Notebook's list and Study's
// lists of sheets and collections use it, so they ask alike; those lists put
// it just above the first row chosen (`placeAsk`, E275), and so does the
// page of labels, whose question may have two answers over Cancel (`answers`;
// E338). All settings' Delete
// in bulk used it until it left with Q491 (BVJ, 2026-12-10). Its look is
// `.desk-ask` in desk-panes.css (boot.js loads it).

import { el } from "./dom.js";

let seq = 0;

/**
 * Put a list's Delete… question just above the first row chosen (E275), so it
 * asks where the reader is looking however far the list has scrolled; where no
 * chosen row is drawn (filtered out, or past "Show more"), `home` puts it back
 * in its own place. Rows are `[role="option"]` with `aria-selected`.
 *
 * @param {HTMLElement} slot the question's slot
 * @param {HTMLElement} list the listbox
 * @param {(slot: HTMLElement) => void} home puts the slot in its own place
 * @returns {HTMLElement | null} the row it sits above, or null
 */
export function placeAsk(slot, list, home) {
  const row = list.querySelector('[role="option"][aria-selected="true"]');
  if (row) row.before(slot);
  else home(slot);
  return row;
}

/**
 * Draw the question into `slot`, replacing what is there, and focus Cancel.
 *
 * @param {{ slot: HTMLElement, question: string, confirm: string, failed: string,
 *   onCancel: () => void, onConfirm: () => Promise<boolean | string | undefined> | boolean | string | undefined,
 *   onDone?: () => void,
 *   answers?: { label: string, run: () => Promise<boolean | string | undefined> | boolean | string | undefined }[] | null }} options
 *   `onConfirm` does the write and returns false when nothing was written (the
 *   question then stays, with `failed`), or the words that say why; `onDone`
 *   runs after any other answer. `answers` stand in place of the one confirm
 *   where the question is which, each with a write of its own.
 *   `onCancel` runs after Cancel or Escape and puts the slot back.
 * @returns {{ group: HTMLElement, setQuestion: (text: string) => void }}
 */
export function openAskInPlace({ slot, question, confirm, failed, onCancel, onConfirm, onDone = () => {}, answers = null }) {
  const group = el("div", "desk-ask");
  group.setAttribute("role", "group");
  const text = el("p", "desk-ask__text", question);
  // The group is named by the question, so it is read when focus lands on Cancel.
  text.id = `deskAsk-${++seq}`;
  group.setAttribute("aria-labelledby", text.id);
  const failure = el("p", "desk-ask__error");
  failure.setAttribute("role", "alert");
  failure.hidden = true;
  // The question's yes is a delete, as likely as Cancel: red words a level up, never filled (BVJ, 2026-12-19; E327).
  // Two answers are as likely as each other, so both are tinted, and Cancel, less likely than either, is plain.
  const ways = (answers ?? [{ label: confirm, run: onConfirm }]).map(({ label, run }) => {
    const b = el("button", `kit-btn ${answers ? "kit-btn--tinted" : "kit-btn--danger-tinted"}`, label);
    b.type = "button";
    return { b, run };
  });
  const no = el("button", `kit-btn ${answers ? "kit-btn--plain" : "kit-btn--tinted"}`, "Cancel");
  no.type = "button";
  const buttons = el("div", "desk-ask__buttons");
  buttons.append(...ways.map(({ b }) => b), no);
  group.append(text, failure, buttons);
  slot.replaceChildren(group);
  // Into view first, whole where it fits, then focus without a second scroll.
  group.scrollIntoView?.({ block: "nearest" });
  no.focus({ preventScroll: true });
  no.addEventListener("click", () => onCancel());
  group.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.isComposing) {
      e.stopPropagation();
      no.click();
    }
  });
  const busy = (on) => ways.forEach(({ b }) => (on ? b.setAttribute("aria-disabled", "true") : b.removeAttribute("aria-disabled")));
  for (const { b, run } of ways) {
    b.addEventListener("click", async () => {
      // Busy, not disabled, so focus stays on it while the write runs (NB8-8).
      if (b.getAttribute("aria-disabled") === "true") return;
      busy(true);
      const done = await run();
      if (done === false || typeof done === "string") {
        // Nothing was written: the question stays, with the reason, ready to ask again.
        failure.textContent = done || failed;
        failure.hidden = false;
        busy(false);
        b.focus();
        return;
      }
      onDone();
    });
  }
  return { group, setQuestion: (t) => (text.textContent = t) };
}
