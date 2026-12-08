// src/scripts/desk/follow-lock.js
//
// The lock on a tab that can follow the reading (E269; BVJ, 2026-12-07: "add
// the lock/unlock button that was on the panes in Study Desk on main," "Use
// Lucide 'lock' and 'lock-open'"). Open while the tab follows, closed while
// it stays where it is. It is "Follow reading" (CT-12, Q197), the same state
// as the switch in a Study tab's More, made a control the reader can see:
// - in Study, inside the end of a following tab's passage field, where
//   "Lead" sits on a LIT tab (lit-lead.js);
// - on the Read page, at the end of This verse's top line and of the
//   Footnotes tab's heading (tab-verse.js, tab-footnotes.js).
// Both are the kit's toggle in a field, as Lead is: gray while off, green
// while on, with no fill at rest (`kit-btn--in-field`), so the two read alike.
// Its icon keeps its word, "Follow" (CT-19), but where its line is too narrow
// for it, as Lead's does: in a field by the bar's width (desk.css), and on a
// line by measuring (`fit`), since what else the line holds varies ("John
// 3:1" or "1 Thessalonians 5:23"): the word goes only where it would wrap
// what is beside it onto a second row or push the line past its end.
//
// **Opening it moves nothing.** The tab follows from the reader's next move
// through the text, not at once (BVJ, 2026-12-07: "only when the user
// scrolls after unlocking it. not immediately"): its owner decides when to
// move, and this only draws the state and hears a press.

import { iconNode } from "../../lib/icons.mjs";
import { setTip } from "../tip.js";
import { make } from "./dom.js";

/** What a press does, for the eye. The name and the pressed state say whether it follows. */
const TIPS = {
  on: "Keep this tab where it is",
  off: "Follow your reading as you read on",
  unavailable: "Turn on Lead first",
};

/**
 * @param {{ onToggle: (follows: boolean) => void, inField?: boolean }} options
 *   `inField`: inside the end of a passage field (Study), else a button at a
 *   line's end (the Read page).
 * @returns {{ el: HTMLButtonElement, set: (follows: boolean, o?: { unavailable?: boolean }) => void, fit: () => void }}
 *   `set` is told whether the tab follows, and `unavailable` where nothing
 *   can follow (Study with following off: no LIT tab leads, Q198). `fit`,
 *   on a line, shows the word or not by the room the line has: its owner
 *   calls it once the line's words change, and the line's own size changes
 *   call it by themselves.
 */
export function createFollowLock({ onToggle, inField = false }) {
  const button = make(
    "button",
    `kit-btn kit-btn--plain kit-btn--in-field desk-follow${inField ? " desk-follow--in-field" : ""}`,
  );
  button.type = "button";
  button.setAttribute("aria-label", "Follow reading");
  const word = make("span", "desk-follow__word", "Follow");
  let shown = null; // the icon drawn, changed only when it must: a press may be under way

  function set(follows, { unavailable = false } = {}) {
    const on = Boolean(follows);
    if (shown !== on) {
      shown = on;
      button.replaceChildren(iconNode(on ? "follow" : "follow-off", { size: 16 }), word);
    }
    button.setAttribute("aria-pressed", String(on));
    if (unavailable) button.setAttribute("aria-disabled", "true");
    else button.removeAttribute("aria-disabled");
    setTip(button, unavailable ? TIPS.unavailable : on ? TIPS.on : TIPS.off);
  }

  button.addEventListener("click", () => {
    if (button.getAttribute("aria-disabled") === "true") return;
    onToggle(button.getAttribute("aria-pressed") !== "true");
  });
  set(false);

  // On a line: the word if the line holds it (above). A line drawn as a flex
  // row only (a draft's sentence wraps as words do, and keeps the word); a
  // hidden tab measures nothing, and is fitted when it shows.
  let fitted = ""; // the line's size after the last fit, so the change a fit makes calls none
  let watched = null;
  const sizeOf = (line) => `${line.clientWidth}x${line.clientHeight}`;
  // A wider or narrower panel, a larger text size, or another face.
  const watcher = typeof ResizeObserver === "function"
    ? new ResizeObserver(() => {
      if (watched && sizeOf(watched) !== fitted) fit();
    })
    : null;
  function fit() {
    if (inField) return;
    const line = button.parentElement;
    if (line !== watched) {
      if (watched) watcher?.unobserve(watched);
      watched = line;
      if (line) watcher?.observe(line);
    }
    if (!line || !line.clientWidth || !getComputedStyle(line).display.includes("flex")) {
      button.classList.remove("desk-follow--bare");
      return;
    }
    // What else the line holds, measured with the word and without it: the
    // word goes only where it wraps one of them onto another row or pushes the
    // line past its end. Never the line's own height, which the lock's padding
    // alone may set, padding the word brings back (E273: beside the Footnotes
    // tab's small heading the line was always taller with it, so it always went).
    const others = [...line.children].filter((child) => child !== button);
    button.classList.add("desk-follow--bare");
    const bare = others.map((child) => child.getBoundingClientRect().height);
    button.classList.remove("desk-follow--bare");
    const tall = others.some((child, i) => child.getBoundingClientRect().height > bare[i] + 1);
    const past = line.scrollWidth > line.clientWidth + 1;
    button.classList.toggle("desk-follow--bare", tall || past);
    fitted = sizeOf(line);
  }
  if (!inField) document.fonts?.ready?.then(() => fit());
  return { el: button, set, fit };
}
