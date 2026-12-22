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
// it just above the first row chosen (`placeAsk`, E275). All settings' Delete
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
 *   onCancel: () => void, onConfirm: () => Promise<boolean | undefined> | boolean | undefined,
 *   onDone?: () => void }} options
 *   `onConfirm` does the write and returns false when nothing was written (the
 *   question then stays, with `failed`); `onDone` runs after any other answer.
 *   `onCancel` runs after Cancel or Escape and puts the slot back.
 * @returns {{ group: HTMLElement, setQuestion: (text: string) => void }}
 */
export function openAskInPlace({ slot, question, confirm, failed, onCancel, onConfirm, onDone = () => {} }) {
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
  const yes = el("button", "kit-btn kit-btn--danger-tinted", confirm);
  yes.type = "button";
  const no = el("button", "kit-btn kit-btn--tinted", "Cancel");
  no.type = "button";
  const buttons = el("div", "desk-ask__buttons");
  buttons.append(yes, no);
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
  yes.addEventListener("click", async () => {
    // Busy, not disabled, so focus stays on it while the write runs (NB8-8).
    if (yes.getAttribute("aria-disabled") === "true") return;
    yes.setAttribute("aria-disabled", "true");
    const done = await onConfirm();
    if (done === false) {
      // Nothing was written: the question stays, with the reason, ready to ask again.
      failure.textContent = failed;
      failure.hidden = false;
      yes.removeAttribute("aria-disabled");
      yes.focus();
      return;
    }
    onDone();
  });
  return { group, setQuestion: (t) => (text.textContent = t) };
}
