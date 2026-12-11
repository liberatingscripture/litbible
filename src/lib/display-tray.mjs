// src/lib/display-tray.mjs
//
// The Display tray ("Aa"; SITE-FEATHERBOA.md, "Display"): its settings and
// its markup, pure, so SiteHeader.astro draws it and the tests render the
// same thing in happy-dom. src/scripts/display-tray.js runs it.
//
// It keeps what changes how the page reads, in this order: Font, Size, Line
// spacing, Justify, Theme, and on a chapter's page View, then at its foot
// Keyboard: the keyboard shortcuts' switch and, folded, the keys it covers,
// which display-tray.js takes off on a phone (`offersShortcuts`). The tray
// is every setting the site has but a sheet's paper, which is the sheet's
// More: All settings, the page that held the rest, retired with nothing
// left on it (BVJ, 2026-12-10; queue Q492). Every control is the kit's: a
// face is a list row, the sizes, spacings, and themes a row of choices
// (each a role="radio" button in a role="radiogroup"), and Justify, View's
// settings, and the shortcuts switches.

import { icon } from "./icons.mjs";

/**
 * Whether the tray offers the keyboard shortcuts (Keyboard, at its foot): not
 * on a phone (Q491, Q492), which has no keyboard to speak of. A phone is a
 * device the apps serve (`isAppPlatform`) whose screen's shorter side is
 * under 700px (the phone's width, PHONE_QUERY), so it is told by the device
 * in either orientation, never by the window: a computer zoomed in to a
 * phone's width keeps the switch, since its keyboard is the one the
 * shortcuts answer (WCAG 2.1.4), and so does a tablet, which may have one.
 */
export function offersShortcuts({ appPlatform = false, screen = null } = {}) {
  if (!appPlatform || !screen) return true;
  return Math.min(screen.width, screen.height) >= 700;
}

/**
 * The single-key shortcuts (keyboard-shortcuts.js), as Keyboard's folded list
 * names them. `desk` is listed only where Study runs (global.css), since H
 * does nothing elsewhere.
 */
export const TRAY_KEYS = Object.freeze([
  { keys: [["/"]], words: "Search" },
  { keys: [["g"]], words: "Choose passage" },
  { keys: [["←", "→"], ["[", "]"]], words: "Previous or next chapter" },
  { keys: [["h"]], words: "Hide or show your marks", desk: true },
]);

/**
 * Each setting the tray sets: an attribute on <html>, absent for the
 * default, and one localStorage key, absent for the default too.
 * Layout.astro's head script stamps each before first paint; `legacy` names
 * older keys that script still reads as fallbacks, so a change removes them
 * or they could bring an older choice back (src/styles/CLAUDE.md, "The
 * Display tray").
 */
export const TRAY_SETTINGS = Object.freeze({
  font: { attr: "data-font", key: "lit-font", legacy: ["dyslexic-font"], fallback: "default" },
  size: { attr: "data-size", key: "lit-size", legacy: ["lit_rm_fontSize"], fallback: "md" },
  leading: { attr: "data-leading", key: "lit-leading", legacy: ["lit_rm_lineHeight"], fallback: "normal" },
  justify: { attr: "data-justify", key: "lit-justify", legacy: [], fallback: "off" },
  theme: { attr: "data-theme", key: "lit-theme", legacy: [], fallback: "system" },
  vn: { attr: "data-vn", key: "lit-verse-numbers", legacy: [], fallback: "on" },
  fn: { attr: "data-fn", key: "lit-fn-letters", legacy: [], fallback: "on" },
  terms: { attr: "data-terms", key: "lit-terms", legacy: [], fallback: "on" },
});

/** The three reading faces, each named in its own face (RP-25, DI-02). */
export const TRAY_FACES = Object.freeze([
  { value: "default", label: "Default" },
  { value: "atkinson", label: "Atkinson" },
  { value: "dyslexic", label: "OpenDyslexic" },
]);

/** Four sizes, drawn as dots between a small A and a large A, named for a screen reader (DI-03, DI-04). */
export const TRAY_SIZES = Object.freeze([
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
  { value: "xl", label: "Extra large" },
]);

export const TRAY_SPACINGS = Object.freeze([
  { value: "normal", label: "Normal" },
  { value: "roomy", label: "Roomy" },
]);

/** "Auto" follows the device, as "System" did (DI-07). */
export const TRAY_THEMES = Object.freeze([
  { value: "system", label: "Auto" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
]);

/**
 * View's switches on a chapter's page (DI-08, DI-09, DI-14). Where Study
 * runs, the desk adds "Your marks" after them (note-settings.js).
 */
export const TRAY_VIEW = Object.freeze([
  { name: "vn", label: "Verse and chapter numbers" },
  { name: "fn", label: "Footnote letters" },
  { name: "terms", label: "Key terms" },
]);

// A row of choices: one stop for Tab, the arrows inside (display-tray.js).
function choices(name, labelId, items, { group = "kit-choices", item = "kit-tab", inner = (it) => it.label, named = false } = {}) {
  const buttons = items
    .map(
      (it) =>
        `<button type="button" class="${item}" role="radio" aria-checked="false" tabindex="-1" data-tray-choice="${it.value}"${named ? ` aria-label="${it.label}"` : ""}>${inner(it)}</button>`,
    )
    .join("");
  return `<div class="${group}" role="radiogroup" aria-labelledby="${labelId}" data-tray-choices="${name}">${buttons}</div>`;
}

// The mark on a chosen choice: a check, decorative, drawn only on the one
// with aria-checked="true" (kit.css), so a choice is never only a color.
const checkMark = `<span class="kit-chosen" aria-hidden="true">${icon("check", { size: 16 })}</span>`;

// A row of choices drawn as one outlined row, the chosen one filled,
// heavier, and checked (Q398).
const OUTLINED = {
  group: "kit-choices kit-segments font-tray__segments",
  item: "kit-tab font-tray__segment",
  inner: (it) => `${checkMark}<span>${it.label}</span>`,
};

/** The words that say why Justify can't apply, or null where it can. */
export const JUSTIFY_REASONS = Object.freeze({
  atkinson: "Atkinson is always left aligned.",
  dyslexic: "OpenDyslexic is always left aligned.",
  narrow: "Left aligned at this width.",
});

/** The width, in em of the text's own size, a column needs to be justified. */
export const JUSTIFY_MIN_EM = 22;

/**
 * Why the text can't be justified now: the chosen face, or a column too
 * narrow (`widths` are each text column's width in em of its own size; none
 * given, as on a page with no such column, blocks nothing). Null when it can.
 *
 * @param {{ face?: string, widths?: number[] }} [state]
 * @returns {string | null}
 */
export function justifyBlocked({ face = "default", widths = [] } = {}) {
  if (face === "atkinson") return JUSTIFY_REASONS.atkinson;
  if (face === "dyslexic") return JUSTIFY_REASONS.dyslexic;
  if (widths.length && !widths.some((w) => w >= JUSTIFY_MIN_EM)) return JUSTIFY_REASONS.narrow;
  return null;
}

const switchButton = (name, label) =>
  `<button type="button" class="kit-switch" role="switch" aria-checked="false" data-tray-switch="${name}">${label}</button>`;

const row = (labelId, label, body, extra = "") =>
  `<div class="font-tray__row"${extra}><p class="font-tray__legend" id="${labelId}">${label}</p>${body}</div>`;

/**
 * The tray's markup, closed. `view` draws View (a chapter's page); `justify`
 * draws Justify where the LIT's text is (a chapter's page, Study), since it
 * sets nothing else.
 *
 * @param {{ view?: boolean, justify?: boolean }} [options]
 */
export function trayHtml({ view = false, justify = false } = {}) {
  const faces = choices("font", "fontTrayText", TRAY_FACES, {
    group: "font-tray__faces",
    item: "kit-row font-tray__face",
    inner: (it) => `<span class="font-tray__face-name font-tray__face-name--${it.value}">${it.label}</span>${checkMark}`,
  });
  const sizes = `<div class="font-tray__size"><span class="font-tray__size-a font-tray__size-a--small" aria-hidden="true">A</span>${choices(
    "size",
    "fontTraySize",
    TRAY_SIZES,
    { group: "kit-choices font-tray__dots", item: "kit-tab font-tray__dot", inner: () => `<span class="font-tray__dot-mark" aria-hidden="true"></span>`, named: true },
  )}<span class="font-tray__size-a font-tray__size-a--large" aria-hidden="true">A</span></div>`;
  // Keyboard (DI-20; Q492): the switch is required, not a nicety, since
  // single-key shortcuts fire when a speech-recognition user dictates a word
  // (WCAG 2.1.4). Its keys are folded under it, closed on every page (BVJ,
  // 2026-12-10), so no line stands under the switch (Q398); the switch is
  // described by the list, which a screen reader reads closed or open.
  const keyList = TRAY_KEYS.map(
    (k) =>
      `<li${k.desk ? ` class="font-tray__desk-key"` : ""}>${k.keys
        .map((set) => set.map((key) => `<kbd>${key}</kbd>`).join(" "))
        .join(" or ")} ${k.words}</li>`,
  ).join("");
  const keyboard =
    `<div class="font-tray__row font-tray__row--keys" role="group" aria-labelledby="fontTrayKeys" data-tray-keyboard>` +
    `<p class="font-tray__legend" id="fontTrayKeys">Keyboard</p>` +
    `<div class="font-tray__switches"><button type="button" class="kit-switch" role="switch" aria-checked="true" aria-describedby="fontTrayKeyList" data-tray-shortcuts>Keyboard shortcuts</button></div>` +
    `<details class="font-tray__keys"><summary class="kit-btn kit-btn--plain font-tray__keys-summary">The keys${icon("down", { size: 16 })}</summary>` +
    `<ul class="font-tray__key-list" id="fontTrayKeyList">${keyList}</ul></details></div>`;
  const parts = [
    `<div class="font-tray__header"><p class="font-tray__heading" id="fontTrayHeading">Display</p><button type="button" class="kit-icon font-tray__close" aria-label="Close Display">${icon("close")}</button></div>`,
    row("fontTrayText", "Font", faces),
    row("fontTraySize", "Size", sizes),
    row("fontTrayLeading", "Line spacing", choices("leading", "fontTrayLeading", TRAY_SPACINGS, OUTLINED)),
    // Directly under Line spacing, since it is about how the lines sit (RP-36).
    justify ? `<div class="font-tray__row font-tray__row--switch">${switchButton("justify", "Justify")}<p class="font-tray__reason" id="fontTrayJustifyReason" hidden></p></div>` : "",
    row("fontTrayTheme", "Theme", choices("theme", "fontTrayTheme", TRAY_THEMES, OUTLINED)),
    view
      ? row(
          "fontTrayView",
          "View",
          `<div class="font-tray__switches" data-tray-view>${TRAY_VIEW.map((s) => switchButton(s.name, s.label)).join("")}</div>`,
          ` role="group" aria-labelledby="fontTrayView"`,
        )
      : "",
    keyboard,
  ];
  return `<div class="font-tray" id="fontTray" hidden role="dialog" aria-labelledby="fontTrayHeading">${parts.join("")}</div>`;
}
