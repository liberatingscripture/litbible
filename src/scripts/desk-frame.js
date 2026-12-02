// src/scripts/desk-frame.js
//
// What the rest of the page needs to know about the Study Desk's Notebook
// panel, without loading the desk (STUDY-DESK.md, audit C12: the panel is
// part of the page frame, and floating panels keep clear of it). Tiny on
// purpose: lit-panel.js and the desk's gate import it on every page.

import { isAppPlatform } from "../lib/app-platform.mjs";

/** Matches the panel and anything inside it. */
export const DOCK_SELECTOR = "[data-desk-dock]";

/**
 * Whether the desk works on book introductions, articles and the glossary:
 * off in version 1. Notes on glossary entries and articles (N11) are out of
 * version 1 (BVJ, 2026-10-29; maybe version 2), and with them the Notebook
 * panel on all three pages (E124, BVJ 2026-11-12: the panel did nothing for
 * them, so it isn't shown). desk/page-kind.js re-exports it for the notes.
 * Turning it on brings back their entries below, so the first stage
 * (desk-gate.js) and the pre-paint stamps (Layout.astro, through hasPanel)
 * return with them; global.css's :has() list then names their columns again,
 * which test/desk-frame.test.js asks for.
 */
export const PROSE_NOTES = false;

/**
 * The pages the Notebook appears on, which are the ones with a reading
 * column and a margin beside it for the panel (BVJ, 2026-10-06: not on pages
 * without one; and the glossary gains a reading column for it, the same
 * day), less the `prose` ones while PROSE_NOTES is off. Each names its
 * `kind`, which the page hands Layout.astro as `deskSurface`, its column,
 * whose first selector also identifies
 * the page, and the page's heading, which the panel's "Notebook" heading
 * lines up with (BVJ, 2026-10-06), or instead `start`, an element whose top
 * edge the panel's top edge lines up with, where its reading area ends (`end`,
 * below), and `move`: the elements that make up the column, which are what
 * move left when the margin is too narrow for the panel. Only those move, so
 * full-width bands (the license band, the glossary's cream band) and the tool
 * row above the text stay put at their full width.
 *
 * global.css hides the Notebook button on every other page with a :has()
 * rule naming the same first selectors; test/desk-frame.test.js holds the
 * two to each other. /search uses Chapter View's column class too, so Study
 * View is told apart by its layout's type.
 */

// Where each page's reading area ends: the seam where the page's own
// background meets the footer's colour, and the panel's travel stops `gap`
// above it (BVJ, 2026-10-06: the same 16px it keeps on the right). On the
// scripture pages the license band right above the footer (the source-text
// notice, SblgntNotice) counts as part of the footer, so the seam is its
// top. On the glossary it is the end of the cream band, and on an article
// the panel stops exactly at the bottom of the card. Without an `end`, or
// if its element is missing, the panel stops 16px above the end of <main>.
// A chapter's rail meets the band with no gap (BVJ, 2026-11-29): beside the
// text the Notebook is the right pane, and its line runs down to the band's
// own; floating, the card keeps its 16px inside the rail (desk.css).
const LICENSE_BAND = { selector: ".scripture-disclaimer", at: "top", gap: 16 };

// Every page that has had the panel, Chapter View first (margin.js tells it
// by its place).
export const ALL_SURFACES = [
  {
    kind: "chapter",
    column: [".scripture-layout--scripture .scripture-main"],
    // From the top of <main>, right under the place line (BVJ, 2026-11-29):
    // the right pane's line meets the line's progress line, and the rail
    // runs beside every chapter the page reads on into, those above its own
    // included. A chapter's heading (#chapter-title) was its start before.
    start: "main",
    end: { ...LICENSE_BAND, gap: 0 },
    move: [".scripture-layout--scripture .scripture-main"],
  },
  {
    kind: "intro",
    prose: true,
    column: [".scripture-layout--intro .scripture-main"],
    title: "#chapter-title",
    end: LICENSE_BAND,
    move: [".scripture-layout--intro .scripture-main"],
  },
  {
    kind: "article",
    prose: true,
    column: [".article__card"],
    // The panel's top edge lines up with the card's (BVJ, 2026-10-06): the
    // card is its own object, picture first, and its title sits far enough
    // down that a panel matched to it started below the fold, so opening it
    // moved the card for no visible reason. Top to top, the two cards sit
    // side by side and travel together down to the card's bottom.
    start: ".article__card",
    end: { selector: ".article__card", at: "bottom", gap: 0 },
    // Only the card moves. The search bar above it stays put (BVJ,
    // 2026-10-06): the panel starts level with the card, below it.
    move: [".article__card"],
  },
  // Its reading column exists only with the desk on (pages/glossary.css),
  // which is the only time this list is read. The panel lines up with the
  // first entry's heading, not the page's title (BVJ, 2026-10-06).
  {
    kind: "glossary",
    prose: true,
    column: [".glossary-entries .entries-wrap"],
    title: ".glossary-entries .entry-title",
    end: { selector: ".glossary-entries .entries-panel", at: "bottom", gap: 16 },
    // Only the entries move. The hero above them stays centred (BVJ,
    // 2026-10-06): the panel starts level with the first entry, so the hero
    // never shares its height. The cream band, which the hero's wrap also
    // holds, stays put at full width.
    move: [".glossary-entries .entries-wrap"],
  },
];

/** The pages that have the Notebook panel now: a chapter's page, in version 1 (Read View retired in Featherboa's Phase 4). */
export const READING_SURFACES = ALL_SURFACES.filter((s) => PROSE_NOTES || !s.prose);

/**
 * Whether a page of this kind (Layout.astro's `deskSurface`, read at build)
 * has the Notebook panel, which is where its pre-paint script stamps the
 * panel's state (E124).
 */
export function hasPanel(kind) {
  return READING_SURFACES.some((s) => s.kind === kind);
}

/** This page's reading surface, or null when the Notebook has no place here. */
export function readingSurface(doc = document) {
  return READING_SURFACES.find((s) => doc.querySelector(s.column[0])) ?? null;
}

// What Layout.astro's pre-paint script, src/scripts/desk/margin.js and
// src/scripts/desk/panel.js (data-desk-shown, the panel expanded) put on
// <html> for the Notebook; data-desk-panes is the Read page's three panes,
// the Notebook beside the text as the right pane.
const DESK_ATTRS = ["data-desk", "data-desk-panel", "data-desk-panes", "data-desk-expanded", "data-desk-shown", "data-desk-widths", "data-desk-no-notebook"];
// --desk-move is MOVE_PROP in src/lib/desk-margin.mjs, written out because
// this file imports no desk module; test/desk-frame.test.js holds the two.
const DESK_PROPS = ["--desk-measure", "--desk-width", "--desk-dock-width", "--desk-bar-center", "--desk-move"];

/**
 * Put the page back as it is without the desk, when the desk's code didn't
 * load (offline, or an old page after a deploy) or the Notebook failed to
 * start (BA29). The pre-paint stamps had already narrowed the column and
 * shown the Notebook buttons, which then did nothing; with them gone the
 * page is the ordinary reader's page, its buttons hidden (global.css). Also
 * takes away the rail and the width handles, and the column's move left
 * (stamped before paint, E137, or the Notebook's own if it got that far),
 * and the tray rows stage one added. Where Study had been stamped on, Study's
 * own pages then say it couldn't start (DOWN_ATTR, Q388).
 */
export function standDown(doc = document) {
  const root = doc.documentElement;
  if (root.getAttribute("data-desk") === "on") root.setAttribute(DOWN_ATTR, "");
  for (const a of DESK_ATTRS) root.removeAttribute(a);
  for (const p of DESK_PROPS) root.style.removeProperty(p);
  for (const el of doc.querySelectorAll(".desk-rail, .desk-gutters")) el.remove();
  // The Display tray's Notebook rows and key lines (note-settings.js, added in
  // stage one) would be switches that do nothing (NB6-2).
  for (const el of doc.querySelectorAll("#fontTray [data-desk]")) el.remove();
  doc.querySelector("#fontTray [aria-describedby='deskVerseNumbersHint']")?.removeAttribute("aria-describedby");
  const surface = readingSurface(doc);
  for (const sel of surface?.move ?? []) for (const el of doc.querySelectorAll(sel)) el.style.translate = "";
}

/**
 * What <html> carries on a computer where Study couldn't start (Q388): its
 * code failed to load or start (standDown), or the browser refuses the site's
 * storage, so the pre-paint script never stamped Study on (cantStart). /study
 * and /sheets then say “Study couldn’t start in this browser…”
 * (CANT_START_LINE) in place of the phone's sentence and the stores
 * (desk-page.css, sheets-page.css).
 */
export const DOWN_ATTR = "data-desk-down";

/**
 * The gate's call on Study's own pages where Study wasn't stamped on: on a
 * computer that can only be a browser refusing the site's storage, since every
 * computer is stamped since Study's opening, so the page says Study couldn't
 * start. A phone or tablet keeps its sentence and the stores.
 */
export function cantStart(doc = document, nav = navigator) {
  if (!isAppPlatform(nav)) doc.documentElement.setAttribute(DOWN_ATTR, "");
}

/**
 * How much of the window's width, from its right edge, the open panel keeps
 * clear for itself, in px: from the panel's left edge to the window's edge,
 * set by src/scripts/desk/margin.js. 0 when it's closed.
 */
export function dockWidth() {
  if (!document.documentElement.hasAttribute("data-desk-panel")) return 0;
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--desk-dock-width"));
  return Number.isFinite(v) ? v : 0;
}

// The least room a floating panel is squeezed into beside the Notebook (BA27).
// The Notebook floating expanded can be dragged to nearly the window's width,
// which left a verse menu 60px wide; below this, a panel lies over the
// Notebook instead (it sits above the rail: global.css, desk.css).
export const MIN_PANEL_ROOM = 300;

/**
 * The width, from the window's left edge, a floating panel may use: the
 * window less the room the open Notebook keeps for itself, or the whole
 * window where that would leave less than MIN_PANEL_ROOM.
 */
export function panelRoom(viewport = window.innerWidth, dock = dockWidth()) {
  const room = viewport - dock;
  return room < MIN_PANEL_ROOM ? viewport : room;
}

/**
 * How far left a panel spanning `left` to `right` (window px) moves to end
 * `edge` short of `room`, never past `edge` from the window's left (BA28: the
 * Notebook grew under a panel already open). 0 when it is already clear.
 */
export function shiftClearOfDock({ left, right }, room, edge = 12) {
  const over = right - (room - edge);
  if (over <= 0) return 0;
  return Math.max(0, Math.min(over, left - edge));
}

/** Whether an event target sits inside the panel. */
export function inDock(target) {
  return target instanceof Element && Boolean(target.closest(DOCK_SELECTOR));
}
