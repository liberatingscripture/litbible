// src/scripts/desk/glyphs.js
//
// The six note markers (E333; STUDY-DESK-FORMAT.md,
// `note.marker`; the seventh, `ribbon`, left the format on 2026-11-23, and a
// note that still carries it, or the older `bookmark`, reads as the plain
// note). Each leads its note like a bullet in the margin and the
// Notebook panel, and stands alone in a circle where the margin has no room.
// Always decorative: the marker's name is said in words wherever it matters
// (the editor's choices), so every glyph is aria-hidden.
//
// The colored markers have a shade for each theme, as in the apps; the
// plain "note" marker is drawn in the text's color so it reads on either.
//
// Below them is one control's icon, not a marker: "open on its page", a box
// with an arrow leaving it, for a link that opens a passage's own page in a
// new tab (the LIT pane's bar, the Search pane's rows; E34, E35).

import { icon, iconNode, ICONS } from "../../lib/icons.mjs";

// The five in color are Google's Material Symbols (Rounded, filled, weight 400;
// @material-symbols/svg-400 0.51.0, Apache License 2.0; the colophon credits
// them), the Android app's own, in that app's light shade. Its dark one is
// desk.css's (.desk-marker--…), on a screen alone, so paper keeps the light.
// The box is Google's 960 units, drawn up from the baseline, set in ours of
// 24. What a drawing cuts out (the !, the ?) shows what is behind it.
const colored = (marker, color, d) =>
  `<path class="desk-marker--${marker}" fill="${color}" transform="scale(.025) translate(0 960)" d="${d}"/>`;

// The plain note is Lucide's text-pen, the Note button's icon, in the text's
// color and the icon set's stroke.
const PATHS = {
  note: `<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ICONS.note}</g>`,
  // error
  emphasis: colored("emphasis", "#C5281C", "M503.5-289.48q9.5-9.48 9.5-23.5t-9.48-23.52q-9.48-9.5-23.5-9.5t-23.52 9.48q-9.5 9.48-9.5 23.5t9.48 23.52q9.48 9.5 23.5 9.5t23.52-9.48Zm1-152.15q8.5-8.62 8.5-21.37v-193q0-12.75-8.68-21.38-8.67-8.62-21.5-8.62-12.82 0-21.32 8.62-8.5 8.63-8.5 21.38v193q0 12.75 8.68 21.37 8.67 8.63 21.5 8.63 12.82 0 21.32-8.63ZM480.27-80q-82.74 0-155.5-31.5Q252-143 197.5-197.5t-86-127.34Q80-397.68 80-480.5t31.5-155.66Q143-709 197.5-763t127.34-85.5Q397.68-880 480.5-880t155.66 31.5Q709-817 763-763t85.5 127Q880-563 880-480.27q0 82.74-31.5 155.5Q817-252 763-197.68q-54 54.31-127 86Q563-80 480.27-80Z"),
  // help
  question: colored("question", "#1A4FA0", "M511-258.03q11-11.03 11-27T510.97-312q-11.03-11-27-11T457-311.97q-11 11.03-11 27T457.03-258q11.03 11 27 11T511-258.03ZM480.27-80q-82.74 0-155.5-31.5Q252-143 197.5-197.5t-86-127.34Q80-397.68 80-480.5t31.5-155.66Q143-709 197.5-763t127.34-85.5Q397.68-880 480.5-880t155.66 31.5Q709-817 763-763t85.5 127Q880-563 880-480.27q0 82.74-31.5 155.5Q817-252 763-197.68q-54 54.31-127 86Q563-80 480.27-80Zm2.5-580Q513-660 536-641.5q23 18.5 23 47.2 0 26.3-15.65 45.73Q527.7-529.14 508-512q-23 19-40 42.38-17 23.39-17 52.62 0 11 8.4 17.5T479-393q12 0 19.88-8 7.87-8 10.12-20 3-21 16-38t30.23-30.78Q580-510 596-537q16-27 16-58.61 0-50.39-37.5-83.89T485.55-713Q450-713 417-698t-54 44q-7 10-6.5 21.5t9.47 18.5q11.41 8 23.65 5 12.23-3 20.38-14 12.75-17.9 31.88-27.45Q461-660 482.77-660Z"),
  // favorite
  heart: colored("heart", "#C2185B", "M458-144q-11-4-19-12l-53-49Q262-320 171-424.5T80-643q0-90 60.5-150.5T290-854q51 0 101 24.5t89 80.5q44-56 91-80.5t99-24.5q89 0 149.5 60.5T880-643q0 114-91 218.5T574-205l-53 49q-8 8-19 12t-22 4q-11 0-22-4Z"),
  // lightbulb
  lightbulb: colored("lightbulb", "#6A3DB5", "M422.5-103.5Q399-127 399-161h162q0 34-23.5 57.5T480-80q-34 0-57.5-23.5ZM348-223q-13 0-21.5-8.5T318-253q0-13 8.5-21.5T348-283h264q13 0 21.5 8.5T642-253q0 13-8.5 21.5T612-223H348Zm-25-121q-66-43-104.5-107.5T180-597q0-122 89-211t211-89q122 0 211 89t89 211q0 81-38 145.5T637-344H323Z"),
  // local_fire_department
  flame: colored("flame", "#C2410C", "M160-400q0-116 71.5-225T428-811q17-11 34.5-.5T480-780v72q0 34 23.5 57t57.5 23q18 0 33.5-7.5T622-658q8-9 18-12.5t19 2.5q66 45 103.5 116T800-400q0 95-49 171.5T622-113q23-26 35.5-58t12.5-67q0-38-14-71.5T615-370L480-502 346-370q-28 27-42 60.5T290-238q0 35 12.5 67t35.5 58q-80-39-129-115.5T160-400Zm320-18 92 90q18 18 28 41t10 49q0 53-38 90.5T480-110q-54 0-92-37.5T350-238q0-26 9.5-49t28.5-41l92-90Z"),
};
/**
 * A marker's glyph as SVG markup; an unknown marker gets the plain note's.
 * "bookmark" is a bookmark's mark, not a marker: Lucide's `bookmark`, the
 * menu's Bookmark icon (BVJ, 2026-12-12: “the glyph used for … bookmarks
 * (the red ribbon) is the one from Lucide”), drawn red by desk.css
 * (.desk-bookmark-mark__glyph, .desk-bookmark-glyph--…). The note marker
 * that once had a ribbon's shape (named `bookmark`, then `ribbon`) left the
 * format on 2026-11-23, and migrateRecord reads either name as `note` before
 * a note is drawn.
 */
export function glyph(marker, cls = "desk-glyph") {
  if (marker === "bookmark") return icon("bookmark", { size: 14, className: cls });
  // An own, string-named entry only: a record from a newer schema may carry any
  // value here, and `PATHS["constructor"]` is a function, not a drawing (SEC Q2).
  const inner = typeof marker === "string" && Object.hasOwn(PATHS, marker) ? PATHS[marker] : PATHS.note;
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${inner}</svg>`;
}

/** A sheet of paper: a page with a folded corner, two full lines of text and a shorter one. */
export const SHEET_INNER = `<path d="M6 2.5h8l4.5 4.5v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-17.5a1 1 0 0 1 1-1z" /><path d="M13.5 2.5V7h5" /><path d="M8.5 11.5h7M8.5 15h7M8.5 18.5h4" />`;

const KIND_GLYPHS = { sheet: SHEET_INNER };

/**
 * A kind line's mark for a record kind with one (a pinned footnote's thumbtack,
 * a sheet's page), as a decorative, aria-hidden svg element in the text's
 * color. The line's words say the kind, so this is never its only cue. The
 * thumbtack is Lucide's pin, the Pin button's own (BVJ, 2026-12-04, Q474).
 *
 * @param {"thumbtack" | "sheet"} name
 * @returns {SVGElement}
 */
export function kindGlyph(name) {
  if (name === "thumbtack") {
    return iconNode("pin", { size: 14, className: "desk-glyph desk-kind-glyph desk-kind-glyph--thumbtack" });
  }
  const wrap = document.createElement("span");
  wrap.innerHTML = `<svg class="desk-glyph desk-kind-glyph desk-kind-glyph--${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${KIND_GLYPHS[name]}</svg>`;
  return wrap.firstElementChild;
}

/** Put a kind's glyph before the words already in a kind line, when the kind has one. */
export function addKindGlyph(el, kind) {
  const name = kind === "footnotePin" || kind === "savedPassage" ? "thumbtack" : kind === "sheet" ? "sheet" : null;
  if (name) el.prepend(kindGlyph(name));
}

/**
 * A link's "open on its page in a new tab" icon (E35), drawn in the text colour. Decorative: the link names itself.
 * Its class tells the site-wide new-tab mark (kit.css; BVJ, Checkpoint A, Q6) that the link
 * already shows one (E135).
 */
export const OPEN_PAGE_ICON = `<svg class="desk-open-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
  stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
  <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>`;

/**
 * The same icon after a worded link's label, saying to the eye that it opens
 * a new tab (E71), as its words "(opens in a new tab)" say to a screen reader.
 * Decorative: the caller keeps those words in the link.
 */
export function newTabMark() {
  const mark = document.createElement("span");
  mark.className = "desk-newtab";
  mark.setAttribute("aria-hidden", "true");
  mark.innerHTML = OPEN_PAGE_ICON;
  return mark;
}

/**
 * The previous and next chevrons on the passage steps (the passage bar and
 * This verse), at `size` pixels. Decorative: the button
 * names its step.
 */
export function chevronIcons(size = 16) {
  return { prev: icon("back", { size }), next: icon("forward", { size }) };
}
