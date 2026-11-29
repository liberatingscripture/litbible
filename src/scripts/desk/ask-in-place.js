// src/scripts/desk/ask-in-place.js
//
// The question a destructive button asks in its own place (NB-10, NB8-8,
// GF8a-2): a role="group" named by the question, a danger confirm and Cancel,
// Cancel focused first (the safe answer is under the reader's hand), Escape
// (not while composing) cancels, the confirm `aria-disabled` while its write
// runs (so focus stays on it), and on a failure the question stays with a
// `role="alert"` line and the confirm refocused. All settings' Delete in bulk
// (settings-page.js) and the Trash pane's "Empty trash…" (trash-pane.js) both
// use it, so they ask alike. Its look is `.desk-ask` in desk-panes.css, which
// both pages load (boot.js).

import { el } from "./dom.js";

let seq = 0;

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
  const yes = el("button", "kit-btn kit-btn--danger", confirm);
  yes.type = "button";
  const no = el("button", "kit-btn kit-btn--plain", "Cancel");
  no.type = "button";
  const buttons = el("div", "desk-ask__buttons");
  buttons.append(yes, no);
  group.append(text, failure, buttons);
  slot.replaceChildren(group);
  no.focus();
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
