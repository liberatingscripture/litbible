// src/scripts/desk/dom.js
//
// The small DOM helpers the desk's modules share (Audit 2, LG-13). Each was
// copied into a dozen files, so a fix had to be made in every one. Only the
// copies that were identical are here; `announce` and `say` look alike but
// differ in what they do, so they stay where they are.

import { iconNode } from "../../lib/icons.mjs";

/**
 * An element with a class and text. `text` is set with textContent, so it is
 * never read as markup; null or undefined sets none. A Node (an icon) is
 * appended instead.
 */
export function make(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text && typeof text === "object") e.append(text);
  else if (text != null) e.textContent = text;
  return e;
}

/** `make` under the name some modules use. */
export const el = make;

/**
 * The check before a choice's words in a row of choices drawn as one outlined
 * row (kit.css, `.kit-segments`; Q398), drawn on the chosen one alone. The
 * Display tray draws the same (src/lib/display-tray.mjs).
 */
export function chosenMark() {
  const mark = make("span", "kit-chosen", iconNode("check", { size: 16 }));
  mark.setAttribute("aria-hidden", "true");
  return mark;
}

/**
 * A row's tick box, shown while anything in its list is chosen (E335, E337;
 * `data-choosing` on the list). It is a picture of the row's `aria-selected`:
 * inert, so the press is the row's and an option holds no control of its own.
 * The span is the box's whole place, so a press near the box is one on it.
 */
export function rowTick() {
  const tick = make("span", "desk-nb__tick");
  tick.setAttribute("aria-hidden", "true");
  const box = make("input", "kit-check");
  box.type = "checkbox";
  box.tabIndex = -1;
  box.inert = true;
  tick.append(box);
  return tick;
}

/**
 * Give an element these words, changing nothing where they are its words
 * already, and changing its one text node in place where it has one. Chrome
 * ends the undo step being typed whenever a page removes a node, anywhere in
 * it, so a redraw that replaced a label's words while the reader typed in a
 * sheet made each letter an undo of its own (SH-39). Words redrawn while the
 * reader may be typing are set this way.
 */
export function setWords(element, words) {
  const text = words == null ? "" : String(words);
  if (element.textContent === text) return;
  const only = element.childNodes.length === 1 ? element.firstChild : null;
  if (only?.nodeType === 3) only.data = text;
  else element.textContent = text;
}

/**
 * Text made safe to put in element text or in a double-quoted attribute. It
 * leaves `'` alone, so never use it inside a single-quoted attribute.
 */
export function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

/**
 * A `button` maker with its module's usual class (Audit 8, LG8-7): each module
 * says once which class its buttons wear, and gets `button(label, cls?)`.
 * `type` is "button", so none of them ever submits a form by accident.
 */
export function buttons(defaultClass) {
  return (label, cls = defaultClass) => {
    const b = make("button", cls, label);
    b.type = "button";
    return b;
  };
}

/** The nearest ancestor that scrolls vertically, or null. */
export function scroller(node) {
  for (let p = node.parentElement; p; p = p.parentElement) {
    const y = getComputedStyle(p).overflowY;
    if (y === "auto" || y === "scroll") return p;
  }
  return null;
}

/**
 * How far below a list's top edge a row scrolled to its top stops: `gap`, or
 * the list's own scroll padding where that is more. It is more where
 * something lies over the list's top: the Read page's right pane, whose
 * title row covers the header's height while the header shows (desk.css).
 */
export function listTop(box, gap = 8) {
  return Math.max(gap, Number.parseFloat(getComputedStyle(box).scrollPaddingTop) || 0);
}

/**
 * Bring `node` into view in its own list, as little as that takes, and move
 * nothing else. `scrollIntoView` would move the page too, where the list's
 * foot is below the window.
 */
export function bringIntoList(node, gap = 8) {
  const box = scroller(node);
  if (!box) {
    node.scrollIntoView?.({ block: "nearest" });
    return;
  }
  const b = box.getBoundingClientRect();
  const r = node.getBoundingClientRect();
  const top = listTop(box, gap);
  const foot = Math.min(b.bottom, window.innerHeight);
  if (r.top < b.top + top) box.scrollTop += r.top - b.top - top;
  else if (r.bottom > foot - gap) box.scrollTop += Math.min(r.bottom - foot + gap, r.top - b.top - top);
}

let hintCount = 0;

/**
 * A sentence a control's `title` carries, given to a screen reader as well
 * (CP-9): a hidden span the control is described by, which the caller puts
 * in the page. The title stays, for a mouse. One counter for every module, so
 * two editors on one page never share an id.
 */
export function describe(control, text) {
  const hint = make("span", "sr-only", text);
  hint.id = `deskHint${++hintCount}`;
  control.setAttribute("aria-describedby", hint.id);
  return hint;
}

/**
 * A plain click on a link runs `run` in place; a modified one (or a middle
 * click) is left to the browser, which opens a new tab. The collection views'
 * links and the tabs beside a sheet share it.
 */
export function follow(e, run) {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  run();
}
