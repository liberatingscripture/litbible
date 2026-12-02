// src/scripts/desk/lit-lead.js
//
// "Lead" at the end of a LIT tab's bar (Q198; BVJ, 2026-12-02, the word and
// the footprints theirs): while a place holds two LIT tabs or more, the reader
// can make one of them the lead, and the tabs that follow the LIT follow that
// one whichever LIT tab the reader moves in. Until one is, they follow the one
// last moved in. Its icon keeps its word (CT-19) but in a bar too narrow for
// it, as the way back does, and is filled while the tab is the lead, as the
// tab's own mark in its row is (study-tabs.js); not the thumbtack, which pins
// a footnote. The rules are src/lib/desk-study.mjs's (`setLead`, `isLead`);
// this draws the button and hears it.

import { iconNode } from "../../lib/icons.mjs";
import { setTip } from "../tip.js";
import { make } from "./dom.js";

/** What a press does, for the eye: the name and the pressed state say which tab is the lead. */
const TIPS = {
  on: "Make other tabs follow last-used LIT tab",
  off: "Make other tabs follow this one",
};

/**
 * @param {{ onToggle: (on: boolean) => void }} options
 * @returns {{ el: HTMLButtonElement, set: (on: boolean | null) => void }}
 *   `set` is told whether the tab is the lead, or null where it is the only
 *   LIT tab and the button isn't shown.
 */
export function createLeadButton({ onToggle }) {
  const button = make("button", "kit-btn kit-btn--tinted desk-lit__lead");
  button.type = "button";
  button.setAttribute("aria-label", "Lead LIT tab");
  button.append(iconNode("lead", { size: 16 }), make("span", "desk-lit__lead-word", "Lead"));
  function set(on) {
    button.hidden = on === null;
    button.setAttribute("aria-pressed", String(on === true));
    setTip(button, on ? TIPS.on : TIPS.off);
  }
  set(null);
  button.addEventListener("click", () => onToggle(button.getAttribute("aria-pressed") !== "true"));
  return { el: button, set };
}
