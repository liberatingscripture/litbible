// src/scripts/display-tray.js
//
// The Display tray ("Aa"; SITE-FEATHERBOA.md, "Display"). Its markup and its
// settings are src/lib/display-tray.mjs; this opens it beside the button
// that asked, and applies each choice to <html> and to localStorage, as
// Layout.astro's head script applies them before first paint.
//
// - Each row of choices is one stop for Tab (the one chosen), and the arrows,
//   Home and End move through it and choose as they go, as a group of radio
//   buttons does. A switch is pressed.
// - Keyboard, at the foot, is the keyboard shortcuts' switch (DI-20; WCAG
//   2.1.4), with the keys folded under it, closed (Q492). It writes what
//   keyboard-shortcuts.js reads, localStorage["lit-shortcuts"] = "off" while
//   they're off and nothing while they're on, then tells the page
//   (`lit:shortcuts-changed`), so "Your marks" can say whether H works. A
//   phone's tray leaves Keyboard out (`offersShortcuts`).
// - Every choice keeps the reader's place (keep-reading-place.js), the face
//   through both of its reflows: the attribute's, and its files' arriving.
// - With Study the desk adds "Your marks" to View
//   (desk/note-settings.js); nothing here imports the desk.

import { TRAY_SETTINGS, justifyBlocked, offersShortcuts } from "../lib/display-tray.mjs";
import { isAppPlatform } from "../lib/app-platform.mjs";
import { isHoldingPlace, keepReadingPlace } from "./keep-reading-place.js";
import { windowRoom } from "./window-room.js";

// The files each face's reading text asks for (faces.css, global.css), which
// the hold waits on.
const FACE_FONTS = {
  default: ['1em "Source Sans 3 Variable"', 'italic 1em "Source Sans 3 Variable"', '1em "Fraunces Variable"'],
  atkinson: ['1em "Atkinson Hyperlegible Next Variable"', 'italic 1em "Atkinson Hyperlegible Next Variable"'],
  dyslexic: ['1em "OpenDyslexic"', 'bold 1em "OpenDyslexic"', 'italic 1em "OpenDyslexic"'],
};

/** The value a setting has on this page now. */
export function traySetting(name) {
  const { attr, fallback } = TRAY_SETTINGS[name];
  return document.documentElement.getAttribute(attr) || fallback;
}

/**
 * Put a setting on the page and keep it. Every one but the theme reflows the
 * text, so it is made inside keepReadingPlace, which measures right after it;
 * `overlay` is the tray, taken out of hit-testing while the line is found.
 */
export function setTraySetting(name, value, { overlay = null } = {}) {
  const { attr, key, legacy, fallback } = TRAY_SETTINGS[name];
  const root = document.documentElement;
  const put = () => {
    if (value === fallback) root.removeAttribute(attr);
    else root.setAttribute(attr, value);
    if (name === "theme") root.style.colorScheme = value === fallback ? "" : value;
    // What was measured in the old face (the margin's notes, a floating
    // window) is measured again.
    if (name === "font") window.dispatchEvent(new Event("resize"));
  };
  if (name === "theme") put();
  else keepReadingPlace(put, { overlay, fonts: name === "font" ? FACE_FONTS[value] : null });
  try {
    if (value === fallback) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    for (const old of legacy) localStorage.removeItem(old);
  } catch (_) {}
}

/**
 * A row of choices: `choose` is called with the value picked, and the
 * returned `sync` redraws the row from the page.
 */
function wireChoices(group, choose) {
  const items = () => Array.from(group.querySelectorAll('[role="radio"]'));
  const sync = () => {
    const now = traySetting(group.dataset.trayChoices);
    const list = items();
    for (const b of list) {
      const on = b.dataset.trayChoice === now;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
    }
    if (list.length && !list.some((b) => b.tabIndex === 0)) list[0].tabIndex = 0;
  };
  const pick = (b) => {
    if (b.getAttribute("aria-checked") !== "true") choose(b.dataset.trayChoice);
    sync();
  };
  group.addEventListener("click", (e) => {
    const b = e.target instanceof Element ? e.target.closest('[role="radio"]') : null;
    if (b && group.contains(b)) pick(b);
  });
  group.addEventListener("keydown", (e) => {
    const list = items();
    const at = list.indexOf(document.activeElement);
    if (at < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    let to = null;
    if (step) to = (at + step + list.length) % list.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = list.length - 1;
    else return;
    e.preventDefault();
    list[to].focus();
    pick(list[to]);
  });
  return sync;
}

// The elements the reading CSS measures as `readText` and `deskLitText`
// containers (reading-page.css, desk.css), which justify only from 22em.
const TEXT_COLUMNS = ".scripture-layout--scripture .chapter-paragraphs, .desk-lit__text";

/** Each drawn text column's width in em of its own size, as a container query counts it. */
export function textColumnWidths(root = document) {
  const widths = [];
  for (const el of root.querySelectorAll(TEXT_COLUMNS)) {
    const cs = getComputedStyle(el);
    const px = (v) => parseFloat(v) || 0;
    const inner = el.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight);
    const size = px(cs.fontSize);
    if (inner > 0 && size > 0) widths.push(inner / size);
  }
  return widths;
}

/** A switch for one on/off setting; returns its `sync`. */
function wireSwitch(button, overlay) {
  const name = button.dataset.traySwitch;
  const on = () => traySetting(name) === "on";
  const sync = () => button.setAttribute("aria-checked", String(on()));
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-disabled") === "true") return;
    setTraySetting(name, on() ? "off" : "on", { overlay });
    sync();
  });
  return sync;
}

/**
 * Justify drawn unavailable where the text can't be justified (the two
 * accessibility faces, a column under 22em): aria-disabled, its stored
 * state kept, and the reason in a line the switch points at only while it
 * is unavailable. Returns its `sync`, called whenever the tray opens, a
 * face is chosen, or the window resizes.
 */
function wireJustifyReason(button) {
  const reason = button.parentElement?.querySelector(".font-tray__reason");
  if (!reason) return () => {};
  return () => {
    const why = justifyBlocked({ face: traySetting("font"), widths: textColumnWidths() });
    if (why) {
      button.setAttribute("aria-disabled", "true");
      button.setAttribute("aria-describedby", reason.id);
      reason.textContent = why;
      reason.hidden = false;
    } else {
      button.removeAttribute("aria-disabled");
      button.removeAttribute("aria-describedby");
      reason.textContent = "";
      reason.hidden = true;
    }
  };
}

export const SHORTCUTS_KEY = "lit-shortcuts";
export const SHORTCUTS_EVENT = "lit:shortcuts-changed";

/** Whether the single-key shortcuts are on (absent, or anything but "off"). */
export function shortcutsOn() {
  try {
    return localStorage.getItem(SHORTCUTS_KEY) !== "off";
  } catch {
    return true;
  }
}

/** Turn the shortcuts on or off, and tell the page. */
export function setShortcuts(on) {
  try {
    if (on) localStorage.removeItem(SHORTCUTS_KEY);
    else localStorage.setItem(SHORTCUTS_KEY, "off");
  } catch {
    /* storage refused: the keys stay on, and the switch reads that back */
  }
  document.dispatchEvent(new CustomEvent(SHORTCUTS_EVENT));
}

/**
 * Keyboard's switch, read back after each press (where the browser refuses
 * storage, the keys stay on, and so does the switch), and its keys: opening
 * them scrolls the tray, never the page, as far as they need. Returns the
 * switch's `sync`.
 */
function wireKeyboard(row, tray) {
  const button = row.querySelector("[data-tray-shortcuts]");
  const keys = row.querySelector(".font-tray__keys");
  const sync = () => button?.setAttribute("aria-checked", String(shortcutsOn()));
  button?.addEventListener("click", () => {
    setShortcuts(button.getAttribute("aria-checked") !== "true");
    sync();
  });
  keys?.addEventListener("toggle", () => {
    if (!keys.open) return;
    const over = keys.getBoundingClientRect().bottom - tray.getBoundingClientRect().bottom + parseFloat(getComputedStyle(tray).paddingBottom || "0");
    if (over > 0) tray.scrollTop += over;
  });
  // Another tab's switch.
  window.addEventListener("storage", (e) => {
    if (e.key === SHORTCUTS_KEY || e.key === null) sync();
  });
  return sync;
}

let started = false;

export function initDisplayTray() {
  if (started) return;
  const tray = document.getElementById("fontTray");
  const closeBtn = tray?.querySelector(".font-tray__close");
  const toggleBtns = Array.from(document.querySelectorAll("[data-font-toggle]"));
  if (!tray || !closeBtn || !toggleBtns.length) return;
  started = true;

  // Out of the header's stacking context (.site-header has a z-index), so
  // its own z-index competes at the top level. It is fixed and placed by
  // this script, so it needs no positioned ancestor.
  document.body.appendChild(tray);

  // No Keyboard on a phone (Q491, Q492), which has no keyboard to speak of.
  const keyboard = tray.querySelector("[data-tray-keyboard]");
  if (keyboard && !offersShortcuts({ appPlatform: isAppPlatform(), screen: window.screen })) keyboard.remove();

  const justifyButton = tray.querySelector('[data-tray-switch="justify"]');
  const syncJustify = justifyButton ? wireJustifyReason(justifyButton) : () => {};
  const syncs = [
    ...Array.from(tray.querySelectorAll("[data-tray-choices]"), (group) =>
      wireChoices(group, (value) => {
        setTraySetting(group.dataset.trayChoices, value, { overlay: tray });
        if (group.dataset.trayChoices === "font") syncJustify();
      }),
    ),
    // Only the tray's own switches: the desk wires the ones it adds.
    ...Array.from(tray.querySelectorAll("[data-tray-switch]"))
      .filter((b) => b.dataset.traySwitch in TRAY_SETTINGS)
      .map((b) => wireSwitch(b, tray)),
    ...(keyboard?.isConnected ? [wireKeyboard(keyboard, tray)] : []),
  ];
  const syncAll = () => {
    for (const sync of syncs) sync();
    syncJustify();
  };

  let activeBtn = null;

  // Below the button, or above it when there isn't room below; aligned to
  // the button's right edge, or its left where that would run off the
  // screen. 4px under the header its button is in, as the header's own menus
  // hang, so it covers none of it, and over the line under that. A toggle
  // can name another element to hang the tray from
  // (data-tray-anchor="<selector>"), for an Aa moved into a menu that closes
  // as the tray opens, so the tray hangs from the menu's button and focus
  // returns to it. Study's title menu did that until Phase 9c, when Study
  // kept the header's own Aa; nothing sets it now.
  const anchorOf = (btn) => (btn.dataset.trayAnchor && document.querySelector(btn.dataset.trayAnchor)) || btn;

  const positionTray = (btn) => {
    const rect = anchorOf(btn).getBoundingClientRect();
    const margin = 8;
    tray.style.maxHeight = "none";
    const width = tray.offsetWidth;
    const height = tray.offsetHeight;
    const header = btn.closest(".site-header")?.getBoundingClientRect().bottom ?? 0;
    const under = Math.max(rect.bottom + margin, header + 4);
    const below = window.innerHeight - under - margin;
    const above = header ? 0 : rect.top - margin * 2 - windowRoom().top;
    const openAbove = height > below && above > below;
    const room = Math.max(0, openAbove ? above : below);
    tray.style.maxHeight = `${room}px`;
    tray.style.top = `${openAbove ? rect.top - margin - Math.min(height, room) : under}px`;
    let left = rect.right - width;
    if (left < margin) left = Math.min(rect.left, window.innerWidth - width - margin);
    tray.style.left = `${Math.max(margin, left)}px`;
    tray.style.right = "auto";
  };

  const closeTray = (returnFocus = true) => {
    tray.hidden = true;
    for (const btn of toggleBtns) btn.setAttribute("aria-expanded", "false");
    if (returnFocus && activeBtn) anchorOf(activeBtn).focus({ preventScroll: true });
    activeBtn = null;
  };

  const openTray = (btn) => {
    activeBtn = btn;
    syncAll();
    // Shown before it is placed, so it can be measured; both in this task,
    // before any paint.
    tray.hidden = false;
    // Measured now that the tray is drawn, though the page's columns are
    // there either way.
    syncJustify();
    positionTray(btn);
    btn.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => closeBtn.focus({ preventScroll: true }));
  };

  for (const btn of toggleBtns) {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      !tray.hidden && activeBtn === btn ? closeTray() : openTray(btn);
    });
  }
  closeBtn.addEventListener("click", () => closeTray());
  tray.addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", () => {
    if (!tray.hidden) closeTray(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !tray.hidden) closeTray();
  });
  window.addEventListener("resize", () => {
    if (tray.hidden || !activeBtn) return;
    syncJustify();
    positionTray(activeBtn);
  });
  // The header isn't sticky: close on a scroll so the fixed tray can't
  // drift from its button, but not for a scroll the reader didn't make: the
  // hold's own corrective scroll, or the one that holds the line when a
  // chapter is put in above it (read-on.js, which says so first with
  // READ_ON_EVENT, "lit:read-on", named here so this file, on every page,
  // doesn't import it). A smaller size near a chapter's top brings one: the
  // hold scrolls up, and the page reads that as the reader nearing the top.
  let pageMoved = false;
  document.addEventListener("lit:read-on", (e) => {
    if (e.detail?.type !== "loaded") return;
    pageMoved = true;
    requestAnimationFrame(() => requestAnimationFrame(() => (pageMoved = false)));
  });
  window.addEventListener(
    "scroll",
    () => {
      if (!tray.hidden && !isHoldingPlace() && !pageMoved) closeTray(false);
    },
    { passive: true },
  );

  syncAll();
}
