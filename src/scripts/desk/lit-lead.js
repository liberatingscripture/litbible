// src/scripts/desk/lit-lead.js
//
// "Lead" at the end of a LIT tab's bar (Q198; BVJ, 2026-12-02, the word and
// the footprints theirs): while a place holds two LIT tabs or more, one of
// them leads, and the tabs that follow the LIT follow that one whichever LIT
// tab the reader moves in. It is the one that was there first until another's
// is pressed; pressed on the one that leads, it turns following off, so every
// tab stays where it is until one is pressed again, and meanwhile even a LIT
// tab alone shows it. Its icon keeps its word (CT-19) but in a bar too narrow
// for it, as the way back does, and is filled while the tab leads, as the
// tab's own mark in its row is (study-tabs.js); not the thumbtack, which pins
// a footnote. The rules are src/lib/desk-study.mjs's (`setLead`, `isLead`);
// this draws the button and hears it.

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
  const button = make("button", "kit-btn kit-btn--tinted desk-lit__lead");
  button.type = "button";
  button.setAttribute("aria-label", "Lead LIT tab");
  button.append(iconNode("lead", { size: 16 }), make("span", "desk-lit__lead-word", "Lead"));
  function set(on) {
    if (on === null && document.activeElement === button) button.parentElement?.querySelector(".desk-passage__field")?.focus();
    button.hidden = on === null;
    button.setAttribute("aria-pressed", String(on === true));
    setTip(button, on ? TIPS.on : TIPS.off);
  }
  set(null);
  button.addEventListener("click", () => onToggle(button.getAttribute("aria-pressed") !== "true"));
  return { el: button, set };
}
