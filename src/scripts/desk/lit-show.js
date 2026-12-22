// src/scripts/desk/lit-show.js
//
// What a LIT tab's text shows (E108; BVJ, 2026-11-12): the four switches
// that mark up the LIT text (src/lib/desk-lit-marks.mjs: verse and chapter
// numbers, footnote letters, key terms, my highlights), on the tab they
// change. **They are a group in the tab's More** (Q216, Featherboa's Phase
// 9c), headed "View" as the Display tray's group is ("Controls"), where
// until then a worded "Show" at the end of the tab's bar opened them. The
// tray keeps what reaches every pane (font, theme, text size, line spacing,
// keyboard).
//
// A press keeps More open, so several can be set in one visit, and the text
// behind it changes at once (study-tabs.js reads each switch again).
// **The switches are the tab's own** (BVJ, 2026-11-12): the tab says what it
// shows (`isOn`) and takes each change (`set`), so two LIT tabs side by side
// can differ, and this file keeps nothing.
//
// "My highlights" is checked when the tab draws them: its own switch, and
// not while "Hide my marks" (the key H) has everything of the reader's
// hidden. Checking it then shows highlights again, as turning any one switch
// back on does while everything is hidden (note-settings.js: the most recent
// action wins). A browser that can't draw highlights (LG-5) has the switch
// unavailable, with its reason beside it.

import { LIT_MARKS } from "../../lib/desk-lit-marks.mjs";
import { allHidden, highlightSetting, highlightsSupported, setSetting } from "./note-settings.js";

/** The group's heading in More. */
export const VIEW_HEADING = "View";

/** Why "My highlights" can't be turned on, where the browser can't draw them. */
export const NO_HIGHLIGHTS = "This browser can’t draw them";

/**
 * The tab's View group, as study-tabs.js's floatMenu takes a headed group:
 * one switch per mark, each read again whenever the menu asks (`checked`).
 *
 * @param {{ isOn: (id: string) => boolean, set: (id: string, on: boolean) => void }} tab
 *   The tab's own switches, by mark id: whether it shows a mark, and the
 *   change to make.
 * @returns {{ heading: string, lines: object[] }}
 */
export function viewGroup({ isOn, set }) {
  // Highlights are drawn only while "Hide my marks" isn't hiding them.
  const shows = (mark) => isOn(mark.id) && !(mark.id === "highlights" && allHidden());

  function press(mark) {
    if (shows(mark)) {
      set(mark.id, false);
      return;
    }
    if (!isOn(mark.id)) set(mark.id, true);
    // Hidden with everything else of the reader's: asking for highlights here
    // brings highlights back, as any one switch does (note-settings.js).
    if (mark.id === "highlights" && allHidden()) setSetting(highlightSetting(), "on");
  }

  return {
    heading: VIEW_HEADING,
    lines: LIT_MARKS.map((mark) => {
      const off = mark.id === "highlights" && !highlightsSupported();
      return {
        label: mark.label,
        key: `view-${mark.id}`,
        toggle: true,
        checked: () => shows(mark),
        disabled: off,
        hint: off ? NO_HIGHLIGHTS : null,
        run: () => press(mark),
      };
    }),
  };
}
