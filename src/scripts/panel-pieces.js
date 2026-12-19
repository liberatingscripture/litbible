// src/scripts/panel-pieces.js
//
// The pieces the reader tools' panels are built from, shared so every panel
// behaves alike: the pointer that last pressed the page (a finger gets the
// chip layout, a mouse the rows of a computer's menu), copying, the buttons
// and their rows, the verse menu's and the selection panel's actions
// (`verseActions`, from the one list in src/lib/verse-actions.mjs), the
// attribution line, snapping a selection to whole words, and placing a panel
// beside a touch selection clear of the phone's own selection UI. The Read
// page's verse menu and selection panel (chapter-tools.js) and the glossary's
// selection panel (glossary-selection.js) use them. Moved here from
// chapter-tools.js when the glossary got a selection panel (2026-10-09).
// The footnote's frame is here too, since /desk's LIT pane opens the same
// popover (desk/lit-pane.js, phase 3e).

import { closePanel, currentPanel, panelMaxWidth } from "./lit-panel.js";
import { panelRoom } from "./desk-frame.js";
import { iconNode } from "../lib/icons.mjs";
import { TOP_ACTIONS, ROW_ACTIONS } from "../lib/verse-actions.mjs";
import { windowRoom } from "./window-room.js";

// The kind of pointer that last pressed the page: "mouse", "touch" or "pen".
// Both panels take their layout from it, not from the screen width: a finger
// gets the chip layout, a mouse the rows of a computer's menu.
let lastPointerType = "mouse";
document.addEventListener(
  "pointerdown",
  (e) => {
    lastPointerType = e.pointerType || "mouse";
  },
  true
);

/** The kind of pointer that last pressed the page ("mouse", "touch" or "pen"). */
export function pointerType() {
  return lastPointerType;
}

export async function copyToClipboard(text, html = null) {
  // With `html`, the clipboard carries both flavors: a rich target (Word, Docs,
  // Mail) pastes the HTML, a plain one still gets `text`.
  if (html && window.ClipboardItem && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": new Blob([text], { type: "text/plain" }),
          "text/html": new Blob([html], { type: "text/html" }),
        }),
      ]);
      return true;
    } catch {
      /* fall through to a plain write */
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** What a copy that failed says, on its button or under Copy. */
export const COPY_FAILED = "Couldn’t copy. Try selecting the text.";

/**
 * Close the panel `btn` copied from a beat after the copy, the beat that
 * shows "Copied": only that panel, still open and still holding `btn`. A
 * reader may open the next verse's menu within the beat, and a bare
 * `setTimeout(closePanel)` closed that one instead.
 */
function closeAfterCopy(btn) {
  const open = currentPanel();
  setTimeout(() => {
    if (open && currentPanel() === open && open.el.contains(btn)) closePanel();
  }, 700);
}

/**
 * A button that copies (its `onClick` returns false when the clipboard
 * refused), says so in its own words, and closes the panel: the glossary's
 * selection panel's. The verse menu's are `copyButton`.
 */
export function menuButton(label, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "lit-panel__btn";
  btn.textContent = label;
  btn.addEventListener("click", async () => {
    const done = await onClick();
    if (done === false) {
      // Clipboard can fail (permissions policy, embedded webviews): never
      // fail silently.
      btn.textContent = COPY_FAILED;
      btn.classList.add("lit-panel__btn--error");
      return;
    }
    btn.textContent = "Copied ✓";
    btn.classList.add("lit-panel__btn--done");
    closeAfterCopy(btn);
  });
  return btn;
}

/**
 * A control on the kit's classes (src/styles/CLAUDE.md, "The kit"): `level`
 * is the kit's (plain, tinted, danger), or "row" for a menu's item, with an
 * icon before its words where `icon` names one.
 */
export function kitButton(label, { level = "plain", icon = null } = {}) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = level === "row" ? "kit-row" : `kit-btn kit-btn--${level}`;
  b.textContent = label;
  if (icon) b.prepend(iconNode(icon));
  return b;
}

let live = null;

/**
 * Say what a press did, through a live region that was in the page before
 * the words are, since a status made and filled in one moment is often not
 * read (verse-image.js does the same, NB6-6). A timeout rather than a frame:
 * a frame never comes in a tab that isn't showing.
 */
export function say(text) {
  if (!live || !live.isConnected) {
    live = document.createElement("div");
    live.className = "sr-only";
    live.setAttribute("role", "status");
    document.body.appendChild(live);
  }
  live.textContent = "";
  setTimeout(() => {
    if (live) live.textContent = text;
  }, 50);
}

/**
 * One of Copy's choices (Copy link, Copy with footnotes, a part), or one of a
 * finger's flat actions where Study is off (`icon` before its words): the
 * kit's button, which copies, says so in its own words (the check icon and
 * "Copied", or why not), and closes the panel after a beat.
 */
export function copyButton(label, run, { level = "plain", icon = null } = {}) {
  const btn = kitButton(label, { level, icon });
  btn.addEventListener("click", async () => {
    const done = await run();
    if (done === false) {
      btn.textContent = COPY_FAILED;
      say(COPY_FAILED);
      return;
    }
    btn.replaceChildren(iconNode("check"), "Copied");
    say("Copied.");
    closeAfterCopy(btn);
  });
  return btn;
}

/**
 * Shared text with its attribution line. No added quotation marks — verses
 * containing dialogue would otherwise produce nested double quotes; the
 * attribution carries it.
 */
export function withReference(text, ref) {
  return text + "\n— " + ref + " (LIT)";
}

/**
 * Buttons that share one row. The row is invisible except in the chip layout
 * (either panel opened by a finger), where they sit side by side, a
 * pair in exact halves. A missing button (null: Share text… where there is no
 * share sheet) leaves the rest the row.
 */
export function panelRow(...items) {
  const row = document.createElement("div");
  row.className = "lit-panel__row";
  const kept = items.filter(Boolean);
  if (kept.length === 2) row.classList.add("lit-panel__row--halves");
  row.append(...kept);
  return row;
}

let choiceIds = 0;

/**
 * The verse menu's and the selection panel's actions, built from the one list
 * (src/lib/verse-actions.mjs; SITE-FEATHERBOA.md, "Beside scripture").
 *
 * `top` holds the actions on their lines (BVJ, Checkpoint A, Q149: Highlight,
 * Note, and Bookmark, then Copy and Share), an icon and a word for each. Each
 * acts in one press and then shows its choices beneath its line, one action's
 * at a time: the box of choices moves to just after the pressed button, so
 * the choices follow it in the tab order, and the stylesheet draws them under
 * that whole line (`.lit-panel__choices`). Every action stays hidden until its
 * owner takes it (`action`), and a line with none showing is hidden too: the
 * panel takes Copy and Share, and Study takes Highlight, Note, and Bookmark,
 * so without Study there is one line, Copy and Share.
 *
 * `rows` are the places under them, in the list's order (Add to sheet…, Add
 * to collection…, Show in Notebook), each empty until `place` fills it; the
 * first filled draws a line between the actions and the rows.
 *
 * - `action(key, onPress, { choices, reset })`: shows the action's button and
 *   runs `onPress({ button, show, hide })` on each press; `show(nodes)` puts
 *   its choices beneath, `hide()` takes them away. `choices: false` (Note,
 *   which opens the editor) gives it no disclosure state; `reset` runs when
 *   its choices give way to another's. `escapeBack` (Copy and Share, whose
 *   presses move focus into their choices) makes Escape in them put them away
 *   and return focus to the action.
 * - `place(key, node)`: puts `node` in the row of that key.
 *
 * `onResize(before)` runs after the choices change the panel's height, with
 * the panel's rectangle from before, so the caller can place it again.
 *
 * @param {{ chips?: boolean, onResize?: (before: DOMRect | null) => void }} [o]
 */
export function verseActions({ chips = false, onResize = () => {} } = {}) {
  const top = document.createElement("div");
  top.className = "lit-panel__acts";
  const box = document.createElement("div");
  box.className = "lit-panel__choices";
  box.id = `lit-panel-choices-${++choiceIds}`;
  box.hidden = true;

  const buttons = new Map();
  const resets = new Map();
  const escapeBacks = new Set();
  const lines = new Map();
  let showing = null;

  for (const a of TOP_ACTIONS) {
    let line = lines.get(a.line);
    if (!line) {
      line = document.createElement("div");
      line.className = "lit-panel__actline";
      line.hidden = true;
      lines.set(a.line, line);
      top.append(line);
    }
    const b = kitButton(a.label, { level: chips ? "tinted" : "plain", icon: a.icon });
    b.classList.add("lit-panel__act");
    b.dataset.action = a.key;
    b.hidden = true;
    line.append(b);
    buttons.set(a.key, b);
  }
  top.append(box);
  // An action that moved focus into its choices (Copy) takes Escape there: its
  // choices go away and focus returns to it, and the panel stays open.
  box.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !showing || !escapeBacks.has(showing)) return;
    e.stopPropagation();
    const back = buttons.get(showing);
    hide();
    back.focus();
  });

  const rows = ROW_ACTIONS.map((a) => {
    const slot = document.createElement("div");
    slot.className = "lit-panel__slot";
    slot.dataset.slot = a.key;
    return slot;
  });

  const panelRect = () => top.closest(".lit-panel")?.getBoundingClientRect() ?? null;

  const putAway = () => {
    if (!showing) return;
    buttons.get(showing)?.setAttribute("aria-expanded", "false");
    resets.get(showing)?.();
    showing = null;
  };

  function show(key, nodes) {
    const before = panelRect();
    if (showing !== key) putAway();
    const button = buttons.get(key);
    box.replaceChildren(...nodes);
    box.hidden = false;
    button.after(box);
    button.setAttribute("aria-expanded", "true");
    showing = key;
    onResize(before);
  }

  function hide() {
    if (!showing && box.hidden) return;
    const before = panelRect();
    putAway();
    box.hidden = true;
    box.replaceChildren();
    top.append(box);
    onResize(before);
  }

  function action(key, onPress, { choices = true, reset = null, escapeBack = false } = {}) {
    const button = buttons.get(key);
    if (!button) throw new Error(`no top action "${key}"`);
    button.hidden = false;
    button.parentElement.hidden = false;
    if (choices) {
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", box.id);
    }
    if (reset) resets.set(key, reset);
    if (escapeBack) escapeBacks.add(key);
    button.addEventListener("click", (event) => onPress({ button, show: (nodes) => show(key, nodes), hide, event }));
    return button;
  }

  function place(key, node) {
    const slot = rows.find((r) => r.dataset.slot === key);
    if (!slot) throw new Error(`no row "${key}"`);
    slot.append(node);
    // A line between the actions and the rows, once there are rows (Q149).
    top.classList.add("lit-panel__acts--rows");
  }

  return { top, rows, action, place, hide, showing: () => showing };
}

// Word characters for snapping. An apostrophe or hyphen counts only between
// two of them ("don’t", "One-of-a-kind"), so a closing quote is never pulled
// into the selection.
const WORD_CHAR = /[\p{L}\p{M}\p{N}]/u;
const WORD_JOINER = /['’-]/;

function isWordCharAt(text, i) {
  const ch = text[i];
  if (!ch) return false;
  if (WORD_CHAR.test(ch)) return true;
  return (
    WORD_JOINER.test(ch) &&
    WORD_CHAR.test(text[i - 1] || "") &&
    WORD_CHAR.test(text[i + 1] || "")
  );
}

/**
 * Widen a range that starts or ends mid-word to take in the whole word. Phones
 * already select whole words; a mouse drag often doesn't. Within one text node
 * only — a word split across nodes is rare enough to leave as selected.
 */
export function snapToWords(range) {
  const { startContainer: s, endContainer: e } = range;
  if (s.nodeType === Node.TEXT_NODE) {
    let i = range.startOffset;
    if (isWordCharAt(s.data, i - 1) && isWordCharAt(s.data, i)) {
      while (i > 0 && isWordCharAt(s.data, i - 1)) i--;
      range.setStart(s, i);
    }
  }
  if (e.nodeType === Node.TEXT_NODE) {
    let j = range.endOffset;
    if (isWordCharAt(e.data, j - 1) && isWordCharAt(e.data, j)) {
      while (j < e.data.length && isWordCharAt(e.data, j)) j++;
      range.setEnd(e, j);
    }
  }
}

// Room the phone's own selection UI needs, which a page can't measure: the
// drag handle hanging below the last line, and the Copy / Share bubble, which
// the OS puts above the selection when there's room and below it otherwise.
const HANDLE_CLEARANCE = 28;
const OS_BUBBLE_CLEARANCE = 64;
export const PANEL_EDGE = 12;
// The least a panel is squeezed to, to keep clear of a selection, before it
// would rather cover some of it.
const MIN_SCROLLING_HEIGHT = 220;

/**
 * Placement for a touch selection: beside it, where the reader is looking,
 * on whichever side the OS bubble isn't. Normally just below the selection;
 * below the bubble when a selection near the top pushes the bubble down; and
 * above the bubble when there's no room below. A selection filling the screen
 * leaves no clear side, so it falls back to the bottom edge.
 */
export function placeBesideTouchSelection(rect) {
  return (el) => {
    // Clear of the Notebook, on a touchscreen computer with the desk on (BA28).
    const across = panelRoom();
    const room = windowRoom();
    el.style.maxWidth = across - 2 * PANEL_EDGE + "px";
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    const bubbleAbove = rect.top >= OS_BUBBLE_CLEARANCE;

    const below = rect.bottom + HANDLE_CLEARANCE + (bubbleAbove ? 0 : OS_BUBBLE_CLEARANCE);
    const above = rect.top - height - PANEL_EDGE - (bubbleAbove ? OS_BUBBLE_CLEARANCE : 0);
    let top;
    if (below + height <= room.bottom - PANEL_EDGE) top = below;
    else if (above >= room.top + PANEL_EDGE) top = above;
    else top = room.bottom - height - PANEL_EDGE;

    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(PANEL_EDGE, Math.min(left, across - width - PANEL_EDGE));
    return { left: window.scrollX + left, top: window.scrollY + top };
  };
}

/**
 * Placement for a mouse selection: beside the selected words, never over
 * them. It tries above, then below, then to the right and the left, taking
 * the first spot that fits on the screen without touching the selection. Where
 * none does, a tall panel is squeezed into the roomier strip above or below
 * (and scrolls there); a selection filling the window gets the spot that
 * covers the least of it. The panel can be dragged from any of these.
 */
export function placeClearOfSelection(rect) {
  return (el) => {
    const across = panelRoom();
    const room = windowRoom();
    el.style.maxWidth = Math.min(panelMaxWidth(el), across - 2 * PANEL_EDGE) + "px";
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    const gap = 8;
    const maxLeft = across - width - PANEL_EDGE;
    const minTop = room.top + PANEL_EDGE;
    const maxTop = room.bottom - height - PANEL_EDGE;
    const midLeft = rect.left + rect.width / 2 - width / 2;
    const midTop = rect.top + rect.height / 2 - height / 2;
    const candidates = [
      { left: midLeft, top: rect.top - height - gap },
      { left: midLeft, top: rect.bottom + gap },
      { left: rect.right + gap, top: midTop },
      { left: rect.left - width - gap, top: midTop },
    ];
    const clamp = (c) => ({
      left: Math.max(PANEL_EDGE, Math.min(c.left, maxLeft)),
      top: Math.max(minTop, Math.min(c.top, maxTop)),
    });
    const overlap = (c) =>
      Math.max(0, Math.min(c.left + width, rect.right) - Math.max(c.left, rect.left)) *
      Math.max(0, Math.min(c.top + height, rect.bottom) - Math.max(c.top, rect.top));

    let best = null;
    for (const c of candidates) {
      const at = clamp(c);
      const cost = overlap(at);
      const fits = at.left === c.left && at.top === c.top;
      if (fits && cost === 0) return { left: window.scrollX + at.left, top: window.scrollY + at.top };
      if (!best || cost < best.cost) best = { at, cost };
    }

    // Nowhere fits whole (the Study Desk's rows make the panel tall): take the
    // roomier strip above or below the selection and let the panel scroll in it.
    const above = rect.top - gap - minTop;
    const below = room.bottom - rect.bottom - gap - PANEL_EDGE;
    const strip = Math.max(above, below);
    if (strip >= MIN_SCROLLING_HEIGHT) {
      el.style.maxHeight = strip + "px";
      el.style.overflowY = "auto";
      return {
        left: window.scrollX + Math.max(PANEL_EDGE, Math.min(midLeft, maxLeft)),
        top: window.scrollY + (above >= below ? rect.top - gap - strip : rect.bottom + gap),
      };
    }
    return { left: window.scrollX + best.at.left, top: window.scrollY + best.at.top };
  };
}

/**
 * A footnote's frame: a dialog headed as both apps head a footnote (BDR,
 * 2026-12-01, E234): its letter in a tinted box, then the word the letter
 * hangs on and, under that, its book, chapter, and verse (the reference
 * alone where no word is found), with a × that closes it (the kit's icon
 * alone). It holds a copy of the note's body (its backlink removed). The
 * Read page's footnote (margin-footnote.js) adds its grip and "In the
 * footnotes →", and Study its Pin before the × (desk/pins.js). The caller
 * shows it with showPanel.
 *
 * @param {{ letter: string, word?: string | null, ref?: string, label?: string, body: Element | null }} options
 *   `ref` is "John 3:16"; `label` names the dialog for a screen reader,
 *   "Footnote a, John 3:16" by default, since the box is hidden from one.
 */
export function footnotePanel({ letter, word = null, ref = "", label = `Footnote ${letter}${ref ? `, ${ref}` : ""}`, body }) {
  const panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", label);
  panel.tabIndex = -1;
  panel.classList.add("lit-panel--footnote");

  const header = document.createElement("div");
  header.className = "lit-panel__header lit-fn-head";

  header.appendChild(footnoteLetter(letter));

  const names = document.createElement("div");
  names.className = "lit-fn-head__names";
  const heading = document.createElement("p");
  heading.className = "lit-panel__heading";
  heading.textContent = word ? `“${word}”` : ref || `Footnote ${letter}`;
  names.appendChild(heading);
  if (word && ref) {
    const where = document.createElement("p");
    where.className = "lit-fn-head__ref";
    where.textContent = ref;
    names.appendChild(where);
  }
  header.appendChild(names);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "kit-icon lit-panel__close";
  closeBtn.setAttribute("aria-label", "Close footnote");
  closeBtn.append(iconNode("close"));
  closeBtn.addEventListener("click", closePanel);
  header.appendChild(closeBtn);

  panel.appendChild(header);

  const content = document.createElement("div");
  content.className = "lit-panel__body";
  const copy = body?.cloneNode(true);
  if (copy) {
    copy.querySelector(".footnote-backlink")?.remove();
    content.appendChild(copy);
  }
  panel.appendChild(content);
  return panel;
}

/**
 * A footnote's letter in its box (E234): upright and green, as in the text,
 * on the tint the page marks a footnote's word with. Hidden from a screen
 * reader, since what it sits in names the footnote already (a dialog's
 * name, a pin's button). Study's pinned footnotes lead with it too (E236).
 *
 * @param {string} letter
 * @returns {HTMLSpanElement}
 */
export function footnoteLetter(letter) {
  const box = document.createElement("span");
  box.className = "lit-fn-letter";
  box.setAttribute("aria-hidden", "true");
  box.textContent = letter;
  return box;
}
