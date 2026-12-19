// src/scripts/desk/pane-lines.js
//
// The line between two of Scripture's panes on Study (Featherboa, Phase 9b;
// SITE-FEATHERBOA.md, "Opening, moving, and following": “keep the adjustable
// column widths”). Each answers as every draggable line on the desk does
// (`wireLine`, line-menu.js; E189): dragged; stepped with the left and right
// arrows (Shift for a bigger step); sent to its ends with Home and End; or
// clicked, or Enter, for its menu: a step each way and its own reset, which
// shares its two panes' room evenly again. Its ARIA values are its left
// pane's width in pixels, within the model's limits (`lineBounds`,
// desk-study.mjs), so a screen reader and the menu's steps stop where the
// line does. Each count of panes keeps its own widths (the model's), so the
// page hands every change to the panes as drawn. The same menu opens under a
// pane's More, from its "Column widths…" (`openFrom`; Q436).

import { paneNames } from "../../lib/desk-study.mjs";
import { make } from "./dom.js";
import { openWidthsMenu, wireLine } from "./line-menu.js";

const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

/**
 * A line's words, for the line after pane `index` of `count`: its name, its
 * menu's label, its two steps (`more` widens the pane on its left, raising
 * `aria-valuenow`), and its reset.
 */
export function lineWords(count, index) {
  const names = paneNames(count);
  const a = names[index] ?? "left";
  const b = names[index + 1] ?? "right";
  return {
    name: `Resize ${a} and ${b} panes`,
    label: "Pane widths",
    more: `Widen ${a} pane`,
    less: `Widen ${b} pane`,
    reset: "Reset widths",
    a,
    b,
  };
}

/**
 * @param {{ index: number, count: () => number,
 *   bounds: () => ({ min: number, max: number, value: number, next: number, room: number } | null),
 *   begin: () => any, drag: (start: any, dx: number) => void, end: (start: any, moved: boolean) => void,
 *   step: (px: number) => void, reset: () => void, isDefault: () => boolean }} o
 *   `bounds` is the line's limits and its two panes' widths in pixels, and
 *   `room` all the panes' together; `begin` notes what a drag starts from and
 *   `drag` moves the line `dx` pixels from there; `step` moves it from where
 *   it is and keeps it.
 * @returns {{ el: HTMLElement, update: () => void, openFrom: (opener: HTMLElement) => void }}
 */
export function createPaneLine(o) {
  const line = make("div", "desk-panes__line");
  line.setAttribute("role", "separator");
  line.setAttribute("aria-orientation", "vertical");
  line.tabIndex = 0;
  const room = () => o.bounds()?.room ?? 0;
  const html = document.documentElement;
  const menu = () => {
    const w = lineWords(o.count(), o.index);
    return {
      label: w.label,
      more: w.more,
      less: w.less,
      step: (dir) => step(dir * room() * 0.1),
      reset: { label: w.reset, run: () => { o.reset(); update(); }, shown: () => !o.isDefault() },
    };
  };
  wireLine(line, {
    along: "vertical",
    grip: false,
    draggingClass: "desk-panes__line--dragging",
    begin: (e) => ({ x: e.clientX, start: o.begin() }),
    drag: (s, ev) => {
      html.classList.add("desk-ws--resizing");
      o.drag(s.start, ev.clientX - s.x);
      update();
    },
    end: (s, moved) => {
      html.classList.remove("desk-ws--resizing");
      o.end(s.start, moved);
    },
    nudge: (dir, big) => step(dir * room() * (big ? 0.1 : 0.02)),
    toEnd: (dir) => step(dir * room()),
    menu,
  });

  function step(px) {
    o.step(px);
    update();
  }

  /** The line's name and values, as the panes are drawn now. */
  function update() {
    const w = lineWords(o.count(), o.index);
    line.setAttribute("aria-label", w.name);
    const b = o.bounds();
    if (!b) {
      for (const name of ["aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"]) line.removeAttribute(name);
      return;
    }
    line.setAttribute("aria-valuemin", String(b.min));
    line.setAttribute("aria-valuemax", String(b.max));
    line.setAttribute("aria-valuenow", String(b.value));
    const pct = (px) => Math.round((px / (b.room || 1)) * 100);
    line.setAttribute("aria-valuetext", `${cap(w.a)} pane ${pct(b.value)} percent, ${w.b} pane ${pct(b.next)} percent`);
  }

  return {
    el: line,
    update,
    openFrom: (opener) => openWidthsMenu(opener, { label: "Column widths", lines: [{ line, ...menu() }], reset: menu().reset }),
  };
}
