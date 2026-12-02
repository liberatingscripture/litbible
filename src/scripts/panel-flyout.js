// src/scripts/panel-flyout.js
//
// The one flyout the reader tools' panels share (STUDY-DESK-FIXES.md, E39):
// Study's Add to sheet… and Add to collection… in the verse menu and the
// selection panel (desk/sheets/sheet-add.js, desk/collections/collection-add.js).
// It was the desk's own until the Share… row needed it for every reader, so it
// lives here and desk code imports it; shared code never imports desk code.
// Share left it at Checkpoint A, its choices opening beneath it as Copy's do
// (Q149).
//
// A row that opens `items` in a flyout beside it: on hover without taking
// focus, on a click, Enter or the right arrow with focus moved in; Escape or
// the left arrow closes it and gives focus back. The flyout is a sibling of the
// panel's rows and fixed to the window, so the panel's own scrolling never
// clips it. Styles are the .lit-flyout rules in global.css.
//
// A click on a flyout that hover opened is the click the reader came to make,
// so it moves focus in rather than shutting it (Audit 3, NB3-1); only a click
// on one a click or a key opened toggles it shut. Being fixed, the flyout can't
// follow its row, so a scroll or a press anywhere else (the panel's grip
// included) closes it (NB3-12). It never hides with focus inside it: focus goes
// back to the row first.
//
// The row's button is the kit's plain button: its icon, its words, and a
// chevron. Its words may differ from the menu's name ("Add to collection…"
// opens the menu "Add to collection"). A finger's chip layout never gets a
// flyout (callers build flat chips).

import { iconNode } from "../lib/icons.mjs";
import { windowRoom } from "./window-room.js";

/**
 * @param {string} name names the flyout's menu, and the row unless `label` does
 * @param {HTMLElement[]} items what the flyout holds (buttons, or rows of them)
 * @param {{ label?: string, icon?: string | null, pointerFocus?: boolean,
 *   onClose?: (() => void) | null }} [options] `label` is the row's words
 *   (the name with its ellipsis), `icon` the icon beside them.
 *   `pointerFocus: false` keeps a mouse click from moving focus into the
 *   flyout (the selection panel never takes focus); the keyboard always does.
 *   `onClose` runs each time the flyout shuts (the Share row puts its steps
 *   back, E111).
 * @returns {HTMLElement} the row. `row.closeFlyout()` shuts the flyout;
 *   `row.addItem(node)` adds an item at its end (Study's Print, which comes
 *   once Study answers the panel).
 */
export function flyoutRow(name, items, { label = name, icon = null, pointerFocus = true, onClose = null } = {}) {
  const wrap = document.createElement("div");
  wrap.className = "lit-panel__row lit-flyout";

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "kit-btn kit-btn--plain lit-flyout__trigger";
  trigger.textContent = label;
  if (icon) trigger.prepend(iconNode(icon));
  trigger.setAttribute("aria-haspopup", "menu");
  trigger.setAttribute("aria-expanded", "false");
  wrap.append(trigger);

  const fly = document.createElement("div");
  fly.className = "lit-flyout__menu";
  fly.setAttribute("role", "menu");
  fly.setAttribute("aria-label", name);
  fly.hidden = true;
  // A menu holds menu items only (NB3-11): a row of buttons steps aside, and a
  // line of words describes the menu instead of sitting in it.
  const described = [];
  const take = (item) => {
    fly.append(item);
    if (item.matches("button")) return item.setAttribute("role", "menuitem");
    for (const b of item.querySelectorAll("button")) b.setAttribute("role", "menuitem");
    item.setAttribute("role", "none");
    if (item.querySelector("button")) return;
    item.id ||= `lit-flyout-note-${++noteIds}`;
    item.setAttribute("aria-hidden", "true");
    described.push(item.id);
    fly.setAttribute("aria-describedby", described.join(" "));
  };
  for (const item of items) take(item);
  wrap.append(fly);

  let closing = 0;
  let openedBy = null; // "hover", "click" or "key"
  let watching = null; // the scroll and press listeners while it is open
  let hovered = false; // the pointer is over the row or its flyout
  // The arrow keys, and opening it, pass over a disabled item (DK3-7; BVJ,
  // 2026-11-07: the rule for every menu, src/scripts/CLAUDE.md). A busy row
  // that keeps focus (aria-disabled while it works) is passed over too.
  const live = () => [...fly.querySelectorAll("button:not([hidden]):not(:disabled)")].filter((b) => b.getAttribute("aria-disabled") !== "true");
  const focusFirst = () => live()[0]?.focus({ preventScroll: true });
  const open = (focusIn, by) => {
    window.clearTimeout(closing);
    if (!fly.hidden) return focusIn && focusFirst();
    openedBy = by;
    fly.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    const box = trigger.getBoundingClientRect();
    const room = windowRoom();
    fly.style.maxHeight = `${Math.max(0, room.height - 16)}px`;
    const own = fly.getBoundingClientRect();
    const right = box.right + 6;
    const left = right + own.width <= window.innerWidth - 8 ? right : Math.max(8, box.left - own.width - 6);
    fly.style.left = `${left}px`;
    fly.style.top = `${Math.max(room.top + 8, Math.min(box.top, room.bottom - own.height - 8))}px`;
    watching = new AbortController();
    const away = (e) => {
      if (!wrap.contains(e.target)) close(false);
    };
    document.addEventListener("scroll", away, { capture: true, passive: true, signal: watching.signal });
    document.addEventListener("pointerdown", away, { capture: true, signal: watching.signal });
    if (focusIn) focusFirst();
  };
  const close = (refocus) => {
    window.clearTimeout(closing);
    if (fly.hidden) return;
    watching?.abort();
    watching = null;
    // Focus leaves before the menu hides, or it would fall to the page.
    if (refocus || fly.contains(document.activeElement)) trigger.focus({ preventScroll: true });
    fly.hidden = true;
    openedBy = null;
    trigger.setAttribute("aria-expanded", "false");
    onClose?.();
  };
  const later = () => {
    window.clearTimeout(closing);
    // A flyout holding focus stays until focus leaves it, not the pointer.
    if (fly.contains(document.activeElement)) return;
    closing = window.setTimeout(() => {
      // Focus can come back (a step inside it swapped its buttons), and a
      // pointer still over it hasn't left (E111).
      if (hovered || fly.contains(document.activeElement)) return;
      close(false);
    }, 220);
  };
  const hover = (e) => {
    if (e.pointerType !== "touch") open(false, "hover");
  };

  // A click on the row opens it; one that came from the keyboard (detail 0)
  // always moves focus in. On a flyout hover opened, the click takes it
  // instead of shutting it.
  trigger.addEventListener("click", (e) => {
    const focusIn = pointerFocus || e.detail === 0;
    if (fly.hidden) return open(focusIn, "click");
    if (openedBy === "hover") {
      openedBy = "click";
      return open(focusIn, "click");
    }
    // A mouse that may not move focus in (`pointerFocus: false`) doesn't pull
    // it to the trigger on the way out either.
    close(focusIn);
  });
  fly.addEventListener("focusout", (e) => {
    if (!wrap.contains(/** @type {Node | null} */ (e.relatedTarget))) later();
  });
  trigger.addEventListener("pointerenter", hover);
  wrap.addEventListener("pointerleave", () => {
    hovered = false;
    later();
  });
  wrap.addEventListener("pointerenter", () => {
    hovered = true;
    window.clearTimeout(closing);
  });
  trigger.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      open(true, "key");
    }
  });
  fly.addEventListener("keydown", (e) => {
    const buttons = live();
    const at = buttons.indexOf(document.activeElement);
    if (e.key === "Escape" || e.key === "ArrowLeft") {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const down = e.key === "ArrowDown";
      // Nothing in the list has focus (a note it holds does): down is the first, up the last.
      const to = at < 0 ? (down ? 0 : buttons.length - 1) : (at + (down ? 1 : buttons.length - 1)) % buttons.length;
      buttons[to]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      buttons[e.key === "Home" ? 0 : buttons.length - 1]?.focus();
    } else if (e.key === "Tab") {
      // Tabbing on leaves the flyout rather than trapping the panel's cycle.
      close(false);
    }
  });

  wrap.closeFlyout = () => close(false);
  wrap.addItem = (node) => take(node);
  return wrap;
}

let noteIds = 0;
