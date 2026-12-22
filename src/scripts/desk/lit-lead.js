// src/scripts/desk/lit-lead.js
//
// "Lead" inside the end of a LIT tab's passage field (Q198; BVJ, 2026-12-02,
// the word, the look, and the icon theirs: "C, circle-check"): while a place
// holds two LIT tabs or more, one of them leads, and the tabs that follow the
// LIT follow that one whichever LIT tab the reader moves in. It is the one
// that was there first until another's is pressed; pressed on the one that
// leads, it turns following off, so every tab stays where it is until one is
// pressed again, and meanwhile even a LIT tab alone shows it. Green, with a
// check in its circle, on the tab that leads; gray, its circle empty, on one
// that doesn't; and no box of its own (`.kit-btn--in-field`), since a button
// beside the field felt "busy or crowded" (BVJ). Its icon keeps its word
// (CT-19) but in a bar too narrow for it, as the way back does. A tab that
// leads from behind another has the same circle after its name
// (study-tabs.js). Not the thumbtack, which pins a footnote. The rules are
// src/lib/desk-study.mjs's (`setLead`, `isLead`); this draws the toggle and
// hears it.

import { iconNode } from "../../lib/icons.mjs";
import { setTip } from "../tip.js";
import { make } from "./dom.js";

/** What a press does, for the eye: the name and the pressed state say which tab is the lead. */
const TIPS = {
  on: "Stop other tabs from following",
  off: "Make other tabs follow this one",
};

/**
 * @param {{ onToggle: (on: boolean) => void }} options
 * @returns {{ el: HTMLButtonElement, set: (on: boolean | null) => void }}
 *   `set` is told whether the tab leads, or null where there is nothing to
 *   choose and the button isn't shown: its focus goes to the passage beside it.
 */
export function createLeadButton({ onToggle }) {
  const button = make("button", "kit-btn kit-btn--plain kit-btn--in-field desk-lit__lead");
  button.type = "button";
  button.setAttribute("aria-label", "Lead LIT tab");
  const word = make("span", "desk-lit__lead-word", "Lead");
  let leads = null; // what the circle says, drawn again only when that changes: a press on it may be under way
  function set(on) {
    if (on === null && document.activeElement === button) button.parentElement?.querySelector(".desk-passage__field")?.focus();
    button.hidden = on === null;
    if (leads !== (on === true)) {
      leads = on === true;
      button.setAttribute("aria-pressed", String(leads));
      button.replaceChildren(iconNode(leads ? "lead" : "lead-off", { size: 16 }), word);
    }
    setTip(button, on ? TIPS.on : TIPS.off);
  }
  set(null);
  button.addEventListener("click", () => onToggle(button.getAttribute("aria-pressed") !== "true"));
  return { el: button, set };
}
