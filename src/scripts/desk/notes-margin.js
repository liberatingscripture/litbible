// src/scripts/desk/notes-margin.js
//
// The reader's notes beside the text on the reading page, "like pencil in a
// printed Bible" (STUDY-DESK.md, placement 2; the details BVJ settled
// 2026-10-07 are under "Decisions": the margin switch, and the margin notes'
// look). Since Featherboa's Phase 5 they sit right of the text, in the 320
// margin footnotes share (SITE-FEATHERBOA.md, "The margin"), and lie flat on
// a pale sunshine tint with a sunshine bar, each headed "Your note · verse 5"
// (RP-19, RP-20). The rules are in src/lib/desk-notes.mjs; this file measures
// the page and draws.
//
// What it must never do is add text to the scripture, or move it: Copy text,
// the handout and the anchor reader all read the verses off the page, and the
// margin is reserved, so drawing, opening or hiding a note moves no verse
// (MO-08). The notes live in one <aside> at the end of <body> (outside the
// scripture's reading order, audit C24), positioned beside the text, and the
// words a note hangs on are lit with the CSS Custom Highlight API, which marks
// text without touching it.
//
// For a screen reader, each note opens with the words it hangs on, hidden
// from view ("Your note on ‘nothing is now a verdict,’ Romans 8:1: ").
//
// On the Read page's three panes (BVJ, 2026-11-29; html[data-desk-panes],
// margin.js), the Notebook is the right pane and the reader's marks are the
// left pane's, "only user notes and bookmarks icons in the left pane": each
// note its glyph alone, a circle beside its line nearest the text, and
// outward from them the bookmarks' marks and the highlights' flags in their
// lanes (paneIcons, desk-notes.mjs). That pane is the text's own margin and
// scrolls with it. A circle's note opens over the left pane, or over the
// Notebook's where the pane holds too little (panePopover). Nothing is drawn
// right of the text there.
//
// Where the Notebook floats instead, the old margin holds: while it is
// expanded over the text (html[data-desk-shown], panel.js) the notes are its
// Notes list rather than beside their lines (Featherboa's Phase 5, BS-15),
// so the margin draws none, as with "Notes in the margin" off; folding the
// panel brings them back, clear of its tab. Bookmarks and the flags of
// highlights stay, on the text's left (Q120).
//
// The same margin serves a glossary entry's or an article's own text (N11,
// provisional; decision 9 under "the margin switch"): the page's `source`
// (note-sources.js) says what the notes sit beside and how each is found.
// N11 is out of version 1, so for now no prose page has a source.
//
// The change notice (change-notice.js) is shown here too. A note in full
// whose wording has changed carries a small flag under its words; a note in a
// circle gets a badge and the same words in its name and its popover; and a
// highlight whose wording has changed gets a flag of its own beside the text,
// like a bookmark's red mark, level with the first line where it is drawn
// today (only while highlights are shown: the Notebook's lists name it
// anyway). Each opens the card. Nothing is written until the reader chooses
// Keep or Delete there.

import { recordReference, MOVE_KIND, NO_CHAPTER_KINDS } from "../../lib/desk-store-core.mjs";
import { FOLLOW_CHANGED } from "./bookmark-follow.js";
import { markLook } from "./bookmark-mark.js";
import { ownName } from "../../lib/desk-bookmark-names.mjs";
import { icon } from "../../lib/icons.mjs";
import { redrawAfterMove } from "./move-redraw.js";
import {
  CIRCLE,
  CIRCLE_GAP,
  EDGE,
  NOTE_GAP,
  NOTE_LINES,
  MARK_GAP,
  BOOKMARK_MARK,
  BOOKMARK_LANE,
  STACK_GAP,
  circlesPerRow,
  freeBeside,
  headingMarker,
  layoutCircles,
  layoutCapped,
  layoutFull,
  moreNotesName,
  moreNotesText,
  marginMode,
  noteHeading,
  noteOpening,
  noteWidth,
  paneIcons,
  panePopover,
  popoverPlace,
} from "../../lib/desk-notes.mjs";
import { closePanel, currentPanel, showPanel } from "../lit-panel.js";
import { windowRoom } from "../window-room.js";
import { changedGlyph, drawnNotices, flagText, markName, noticeFor, noticesFor, openNotice } from "./change-notice.js";
import { glyph } from "./glyphs.js";
import { fillNoteWords, onLink } from "./note-words.js";
import { SETTINGS_EVENT, getSetting, highlightSetting } from "./note-settings.js";
import { escapeHtml } from "./dom.js";
import { setTip } from "../tip.js";
import { labelOf } from "../../lib/verse-actions.mjs";

const LIT = "desk-note-words";
const supportsHighlight = typeof CSS !== "undefined" && "highlights" in CSS && typeof Highlight !== "undefined";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
// The Read page's three panes: the Notebook beside the text as the right
// pane, the reader's marks in the left (margin.js stamps it).
const panes = () => root.hasAttribute("data-desk-panes");
// Whether the notes are drawn beside their lines: their switch is on, and
// either they are the left pane's or the floating Notebook isn't showing
// them as its list.
const notesInMargin = () => getSetting("notes") === "on" && (panes() || !root.hasAttribute("data-desk-shown"));
// Whether the folded Notebook's tab waits at the window's right edge: the
// panel is open but not shown, which only a floating one is (margin.js
// places the tab TAB_EDGE from the edge).
const tabShown = () => !panes() && root.hasAttribute("data-desk-panel") && !root.hasAttribute("data-desk-shown");
// A highlight's flag beside the text: wide enough to read as a mark beside a
// bookmark's (BOOKMARK_MARK), with BOOKMARK_LANE between lanes. Its hit area is
// widened in desk.css.
const FLAG = 18;
// What a note's box holds above and around its words where the page can't
// say (happy-dom lays nothing out): desk.css's padding (--space-2) and the
// heading's line (the Small label, 12.5px at 1.4).
const PAD = 8;
const HEAD_LINE = 17.5;

/**
 * The kit's target, the least size of a circle (kit-icon) and of "N more
 * notes" (kit-btn): --target, or --target-touch where the pointer is coarse
 * (kit.css), read from the page so the two never part.
 */
export function targetSize() {
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  const v = parseFloat(getComputedStyle(root).getPropertyValue(coarse ? "--target-touch" : "--target"));
  return v > 0 ? v : CIRCLE;
}

/** A length a stylesheet sets, in px, or `fallback` where it sets none (or the page lays nothing out). */
function px(value, fallback) {
  const v = parseFloat(value);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

/**
 * @param {{ store: object, source: object | null,
 *   onEdit: (record: object, trigger: Element, restoreFocus?: Element) => void,
 *   ctx?: () => { client: string, contentVersion: string },
 *   showInText?: { can(record: object): boolean, go(record: object): void } | null,
 *   showVerse?: ((verse: number, how?: { notes?: boolean, bookKey?: string, chapter?: number }) => void) | null,
 *   showInNotebook?: ((record: object) => void) | null }} options
 *   `source` is the page's, from note-sources.js; null where the page has no
 *   margin notes. `ctx` and `showInText` are what the change notice's card
 *   needs (change-notice.js). `showVerse` opens the Notebook's This verse
 *   (panel.js), at a verse of the chapter given, and `showInNotebook` its
 *   Notebook tab at a bookmark's row, which a press on its mark asks for.
 * @returns {{ reveal(id: string): void, canReveal(record: object): boolean,
 *   point(id: string | null): void } | null}
 *   `point` shades the words of the note whose entry in the Notebook is
 *   pointed at (row-point.js), as hovering its icon does; null for none.
 */
export function createNotesMargin({ store, source, onEdit, ctx = null, showInText = null, showVerse = null, showInNotebook = null }) {
  if (!store || !source) return null;
  const textBox = source.textBox;
  // The box the margin runs beside: on the reading page, every chapter on it.
  const textRect = () => source.rect?.() ?? textBox.getBoundingClientRect();
  // The verse number a record sits on, in whichever chapter on the page.
  const verseOf = (r) => (source.verseNumber ? source.verseNumber(r) : document.getElementById(`v${r.verse}`));

  const aside = document.createElement("aside");
  aside.className = "desk-notes";
  aside.setAttribute("aria-label", "Notes in the margin");
  aside.setAttribute("data-desk-notes-margin", "");
  document.body.append(aside);

  let notes = []; // this chapter's note records
  let bookmarks = []; // and its bookmarks
  let highlights = []; // and its highlights, which get a flag when their wording has changed
  let mode = "none";
  const open = new Set(); // kept open by a click, for this visit
  const hover = new Set(); // hovered or focused
  const flash = new Set(); // briefly marked after "go to"
  let pointed = null; // the note whose entry in the Notebook is pointed at (E334)
  let popId = null;
  let popBind = null; // points the open circle popover at its circle after a redraw
  let afterDraw = null; // focus to place once the next drawing is done
  // Every note, bookmark and highlight loaded this visit, by id, so one the
  // notebook has since lost (deleted) can still say where it sat (BA21).
  const known = new Map();

  /* ── Reading the notebook ─────────────────────────────────────────── */

  async function load() {
    ({ notes, bookmarks, highlights = [] } = await source.load(store));
    for (const r of [...notes, ...bookmarks, ...highlights]) known.set(r.id, r);
    schedule();
  }

  /** Each note (or bookmark) with its words as a live Range, in today's text; lost ones are left out. */
  function placed(records = notes) {
    return source.placed(records);
  }

  /* ── Drawing ─────────────────────────────────────────────────────── */

  let frame = 0;
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }

  function draw() {
    const focused = aside.contains(document.activeElement) ? document.activeElement : null;
    const focusedId = focused?.closest("[data-id]")?.dataset.id;
    const focusSel = focused?.classList.contains("desk-circle")
      ? ".desk-circle"
      : focused?.classList.contains("desk-flag")
        ? ".desk-flag"
        : focused?.classList.contains("desk-bookmark-mark")
          ? ".desk-bookmark-mark"
          : focused?.classList.contains("desk-note__more")
            ? ".desk-note__more"
            : ".desk-note__hit";
    const nextId = focused ? nextNoteId(focused) : null;
    // Put focus back where it was in the new drawing, or as focusGone says
    // where there is no such control. The last note's deletion leaves nothing
    // to draw, so this runs on that early exit too (BA21).
    const refocus = () => {
      if (!focusedId) return;
      const id = CSS.escape(focusedId);
      const back = aside.querySelector(`[data-id="${id}"]${focusSel}, [data-id="${id}"] ${focusSel}`);
      if (back) back.focus({ preventScroll: true });
      else focusGone(focusedId, nextId);
    };
    aside.replaceChildren();
    const notesOn = notesInMargin() && notes.length > 0;
    // A highlight whose wording has changed is flagged while highlights are
    // shown, wherever it is drawn today (a lost one is not drawn).
    const flagged =
      highlights.length && getSetting(highlightSetting()) === "on" ? drawnNotices(highlights) : [];
    const box = textRect();
    const target = targetSize();
    // On the three panes the notes are circles in the left pane, the text's
    // own margin (paneIcons). Otherwise they are right of the text, in the
    // room the window leaves there: its edge, or the folded Notebook's tab
    // (freeBeside).
    const pane = panes() ? paneIcons({ textLeft: box.left, size: target }) : null;
    const viewport = root.clientWidth || window.innerWidth;
    const free = freeBeside({ right: box.right, viewport, tab: tabShown() });
    mode = !notesOn ? "none" : pane ? "pane" : marginMode(free, { circle: target });
    const lineHeight = parseFloat(getComputedStyle(source.lineEl()).lineHeight) || 30;
    const sx = window.scrollX;
    const sy = window.scrollY;
    const lineTop = (range) => {
      const r = range.getClientRects()[0] ?? range.getBoundingClientRect();
      return r.top + sy;
    };

    // Bookmarks and saved passages each have their own setting (saved
    // passages since E324: “no link whatsoever” with bookmarks, BVJ
    // 2026-12-12), which "Your marks" turns off and on with the rest;
    // "Notes in the margin" leaves them be. They are on the text, so they stay on its left, whatever
    // the notes do (Q120): each in a lane MARK_GAP from the text (or just
    // clear of it, where the window leaves less), and a flag whose line a
    // bookmark (or another flag) already holds takes the next lane out. In
    // the left pane the lanes start outward from the notes' circles, where
    // they stay whether or not a chapter has notes, so nothing jumps.
    const shows = (record) => getSetting(record.kind === "savedPassage" ? "saved" : "bookmarks") === "on";
    const marks = placed(bookmarks.filter(shows));
    // A mark is a button that shows its bookmark's row in the Notebook
    // (`showInNotebook`), and a picture where there is no Notebook to show.
    const ribbon = (record) => {
      const look = markLook(record, refOf(record), ownName(record));
      const mark = document.createElement(showInNotebook ? "button" : "span");
      mark.className = look.className;
      if (showInNotebook) {
        mark.type = "button";
        mark.dataset.id = record.id;
        const name = `${look.name}. ${labelOf("notebook")}`;
        mark.setAttribute("aria-label", name);
        setTip(mark, name);
      } else {
        mark.setAttribute("role", "img");
        mark.setAttribute("aria-label", look.name);
        mark.title = look.name;
      }
      // Both are Lucide's: a saved passage's pin, the Save button's own, and
      // a bookmark's ribbon, the Bookmark button's (E324).
      mark.innerHTML =
        look.glyph === "pin" ? icon("pin", { size: 14, className: "desk-saved-mark__glyph" }) : glyph("bookmark", "desk-bookmark-mark__glyph");
      aside.append(mark);
      return mark;
    };
    if ((marks.length || flagged.length) && (pane || box.left >= BOOKMARK_MARK + 12)) {
      const right = box.left >= MARK_GAP + BOOKMARK_MARK + 8 ? MARK_GAP : 6;
      // A mark `width` wide in its lane, in page px.
      const laneAt = (lane, width) =>
        pane ? sx + pane.laneLeft(lane, width) : box.left + sx - right - width - lane * BOOKMARK_LANE;
      const spots = [];
      for (const { record, range } of marks) {
        const mark = ribbon(record);
        const top = lineTop(range) + (lineHeight - BOOKMARK_MARK) / 2;
        // Two marks on one line (a bookmark and a saved passage, or the
        // bookmark resting there) sit side by side, the second a lane out.
        let lane = 0;
        while (spots.some((s) => s.lane === lane && Math.abs(s.top - top) < BOOKMARK_MARK)) lane++;
        spots.push({ top, lane });
        // A button's glyph sits inside the kit's 1px edge (desk.css), so the
        // button goes 1px up and left and the glyph stays where it was.
        const edge = showInNotebook ? 1 : 0;
        mark.style.top = `${top - edge}px`;
        mark.style.left = `${laneAt(lane, BOOKMARK_MARK) - edge}px`;
      }
      for (const { record, notice, range } of flagged) {
        const top = lineTop(range) + (lineHeight - FLAG) / 2;
        let lane = 0;
        while (spots.some((s) => s.lane === lane && Math.abs(s.top - top) < FLAG)) lane++;
        spots.push({ top, lane });
        const flag = flagElement(record, notice);
        flag.style.top = `${top}px`;
        flag.style.left = `${laneAt(lane, FLAG)}px`;
      }
    }

    aside.hidden = mode === "none" && !aside.childElementCount;
    if (mode === "none") {
      if (popId) {
        const gone = popId;
        closePanel();
        if (document.activeElement === document.body) focusGone(gone, null);
      }
      refocus();
      syncLit();
      return;
    }
    const items = placed();
    const noticed = noticesFor(items.map((p) => p.record));
    // Where the margin starts: NOTE_GAP right of the text, for a note and a
    // circle alike.
    const left = box.right + sx + NOTE_GAP;

    if (mode === "full") {
      const width = noteWidth(free);
      const allEls = items.map(({ record }) => {
        const el = noteElement(record, noticed.get(record.id));
        el.style.left = `${left}px`;
        el.style.width = `${width}px`;
        aside.append(el);
        return el;
      });
      // A note's measures, read off the first one drawn: its words' line, the
      // padding round its heading and words, and its heading's line (each
      // note's heading is measured too, since a long range wraps it where the
      // margin is narrow).
      const firstEl = allEls[0];
      const toggleStyle = firstEl && getComputedStyle(firstEl.querySelector(".desk-note__toggle"));
      const noteLine = px(firstEl && getComputedStyle(firstEl.querySelector(".desk-note__text")).lineHeight, 22);
      const pad = px(toggleStyle?.paddingTop, PAD);
      const padEnd = px(toggleStyle?.paddingBottom, PAD);
      const headLine = px(firstEl && getComputedStyle(firstEl.querySelector(".desk-note__head")).lineHeight, HEAD_LINE);
      const headOf = (el) => pad + px(el.querySelector(".desk-note__head")?.offsetHeight, headLine);
      // The heading's line is what sits level with the word's line, padding
      // and all (layoutFull's `first`).
      const first = headLine + 2 * pad;
      const recById = new Map(items.map(({ record }) => [record.id, record]));
      const elById = new Map(allEls.map((el) => [el.dataset.id, el]));
      // Past a few notes stacked from one line, or past the text's foot, the
      // rest fold into one "N more notes" button that opens This verse
      // (GF8b-6). Without a This verse tab there is nothing to open, so
      // every note is drawn.
      const plan = layoutCapped(
        items.map(({ record, range }) => ({
          id: record.id,
          verse: record.verse,
          key: `${record.bookKey} ${record.chapter} ${record.verse}`,
          top: lineTop(range),
          lineHeight,
          noteLine,
          first,
          head: headOf(elById.get(record.id)),
          height: 0,
        })),
        showVerse ? { bottom: textRect().bottom + sy, moreHeight: target } : { maxStack: Infinity },
      );
      const folded = new Set(plan.more.flatMap((m) => m.ids));
      const moreEls = plan.more.map((m) => {
        const firstFolded = recById.get(m.ids[0]);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "kit-btn kit-btn--plain desk-note__more";
        btn.dataset.id = m.id;
        btn.dataset.verse = String(m.verse);
        btn.setAttribute("aria-label", moreNotesName(m.count, refOf(firstFolded), m.sameVerse));
        btn.textContent = moreNotesText(m.count);
        btn.style.left = `${left}px`;
        btn.style.width = `${width}px`;
        // This verse at that verse of the notes' own chapter, which on a page
        // that reads on may be one loaded beside the page's (Q121, BS-20).
        btn.addEventListener("click", () =>
          showVerse?.(m.verse, { notes: true, bookKey: firstFolded.bookKey, chapter: firstFolded.chapter }),
        );
        aside.append(btn);
        return btn;
      });
      allEls.forEach((el) => {
        if (folded.has(el.dataset.id)) el.remove();
      });
      const shownItems = items.filter((p) => !folded.has(p.record.id));
      const els = [...allEls.filter((el) => !folded.has(el.dataset.id)), ...moreEls];
      const byId = new Map(els.map((el) => [el.dataset.id, el]));
      // A flagged note's foot (its flag) is always there, under the words, so
      // it counts toward the note's height.
      const footOf = (el) => el.querySelector(".desk-note__foot")?.offsetHeight ?? 0;
      // A note's heading and words, whole, with the padding round them.
      const toggleHeight = (el) => el.querySelector(".desk-note__toggle")?.scrollHeight ?? el.offsetHeight;
      const wholeHeight = (el) => toggleHeight(el) + footOf(el);
      // layoutFull knows nothing of a flag's foot, which a flagged note
      // always shows under its words. Where that foot would run into the
      // note below, the note below starts lower, and what is cut is worked
      // out again from the room that leaves.
      const clearFeet = (laid) => {
        const out = laid.map((l) => ({ ...l }));
        const isNote = (l) => !l.id.startsWith("more:");
        const headAt = (l) => (isNote(l) ? headOf(byId.get(l.id)) : 0);
        const lineOf = (l) => (isNote(l) ? noteLine : target);
        const least = (l) => headAt(l) + lineOf(l) + footOf(byId.get(l.id));
        for (let i = 0; i + 1 < out.length; i++) {
          out[i + 1].y = Math.max(out[i + 1].y, out[i].y + least(out[i]) + STACK_GAP);
        }
        out.forEach((l, i) => {
          if (!isNote(l)) return;
          const el = byId.get(l.id);
          const below = i + 1 < out.length ? out[i + 1].y - l.y - STACK_GAP : Infinity;
          const room = Math.min(below, headAt(l) + NOTE_LINES * noteLine + padEnd + footOf(el));
          l.cut = wholeHeight(el) > room + 0.5;
          l.maxHeight = l.cut ? Math.max(room, least(l)) : null;
        });
        return out;
      };
      const laid = clearFeet(
        layoutFull([
          ...shownItems.map(({ record, range }) => {
            const el = byId.get(record.id);
            return { id: record.id, top: lineTop(range), lineHeight, noteLine, first, head: headOf(el), tail: padEnd, height: wholeHeight(el) };
          }),
          ...plan.more.map((m) => ({
            id: m.id,
            top: lineTop(items.find((p) => p.record.id === m.ids[0]).range),
            lineHeight,
            noteLine: target,
            height: target,
          })),
        ]),
      );
      for (const l of laid) {
        const el = byId.get(l.id);
        el.style.top = `${l.y}px`;
        if (!l.cut || el.classList.contains("desk-note__more")) continue;
        // Cut off: the heading stays whole, and the last line of the words
        // that shows fades out, so a cut note never reads as whole (BVJ,
        // 2026-10-07): downward over that line when two or more fit, and
        // toward its end when only one does, since fading a single line
        // downward leaves nothing legible (the heading's band, the first
        // layer, is kept out of that fade). What is cut is the heading and
        // the words (the toggle), so a flag under them stays in view.
        const foot = footOf(el);
        const head = headOf(el);
        const lines = Math.max(1, Math.floor((l.maxHeight - foot - head) / noteLine));
        const keep = head + lines * noteLine;
        const mask =
          lines === 1
            ? `linear-gradient(to bottom, #000 ${head}px, transparent ${head}px), linear-gradient(to right, #000 55%, transparent 96%)`
            : `linear-gradient(to bottom, #000 ${keep - noteLine}px, transparent ${keep}px)`;
        el.classList.add("desk-note--cut");
        el.style.setProperty("--desk-note-max", `${keep}px`);
        el.style.setProperty("--desk-note-mask", mask);
        // Its own place in the margin, the note as it rests (its flag
        // included): while the note is only hovered, the part that hangs
        // below this lets the pointer through to the notes and buttons under
        // it (E151; BVJ, 2026-11-17, “Option 1”). Too long for the hover's
        // card, it fades at the foot (scroll-fade.js), and a click opens it
        // to scroll.
        el.style.setProperty("--desk-note-slot", `${keep + foot}px`);
      }
    } else if (mode === "pane") {
      // The left pane (BVJ, 2026-11-29): each note its glyph alone, the kit's
      // icon button, beside its line nearest the text, and the notes on one
      // line one under another.
      const laid = layoutCircles(
        items.map(({ record, range }) => ({ id: record.id, top: lineTop(range), lineHeight })),
        { perRow: 1, size: target },
      );
      const recById = new Map(items.map(({ record }) => [record.id, record]));
      for (const l of laid) {
        const record = recById.get(l.id);
        const el = circleElement(record, noticed.get(record.id));
        el.style.top = `${l.y}px`;
        el.style.left = `${sx + pane.circleLeft}px`;
        aside.append(el);
      }
    } else {
      // No room for notes in full: each is its glyph alone, the kit's icon
      // button, in rows from the text outward.
      const perRow = circlesPerRow(free, { size: target });
      const laid = layoutCircles(
        items.map(({ record, range }) => ({ id: record.id, top: lineTop(range), lineHeight })),
        { perRow, size: target },
      );
      const recById = new Map(items.map(({ record }) => [record.id, record]));
      for (const l of laid) {
        const record = recById.get(l.id);
        const el = circleElement(record, noticed.get(record.id));
        el.style.top = `${l.y}px`;
        el.style.left = `${left + l.slot * (target + CIRCLE_GAP)}px`;
        aside.append(el);
      }
    }

    refocus();
    if (popId) keepPopover();
    if (afterDraw) {
      const place = afterDraw;
      afterDraw = null;
      place();
    }
    syncLit();
  }

  /** The next note in the margin after the one holding `el`, by id, or null. */
  function nextNoteId(el) {
    for (let n = el.closest("[data-id]")?.nextElementSibling; n; n = n.nextElementSibling) {
      if (n.matches(".desk-note, .desk-circle")) return n.dataset.id;
    }
    return null;
  }

  /**
   * Focus was on a note's control and the drawing left no such control (the
   * note was deleted, or is no longer drawn): it goes to the verse the note
   * sat on, else the next note, so it never drops to the page (BA21). A note
   * on a glossary entry or article has no verse number to go to.
   */
  function focusGone(id, nextId) {
    const r = known.get(id);
    const verse = r && Number.isInteger(r.verse) ? verseOf(r) : null;
    const next = nextId
      ? aside.querySelector(
          `.desk-note[data-id="${CSS.escape(nextId)}"] .desk-note__hit, .desk-circle[data-id="${CSS.escape(nextId)}"]`,
        )
      : null;
    (verse ?? next)?.focus({ preventScroll: true });
  }

  /**
   * A redraw replaces every circle, so an open popover's circle is a new one:
   * point the popover at it, which is where focus returns when it closes
   * (BA21). Where the note is no longer a circle, the popover closes and focus
   * goes to the note's words, or as `focusGone` says.
   */
  function keepPopover() {
    const open = currentPanel();
    if (open?.kind !== "desk-note") return;
    const id = CSS.escape(popId);
    const again = aside.querySelector(`.desk-circle[data-id="${id}"]`);
    if (again && popBind) {
      popBind(again);
      return;
    }
    const gone = popId;
    const hit = aside.querySelector(`.desk-note[data-id="${id}"] .desk-note__hit`);
    open.restoreFocus = hit;
    closePanel();
    if (!hit) focusGone(gone, null);
  }

  function refOf(r) {
    return recordReference(r);
  }

  /** The heading over a note: its marker's glyph unless it is the plain note's, then "Your note · verse 5". */
  function headingHtml(r) {
    const mark = headingMarker(r.marker) ? glyph(r.marker, "desk-glyph desk-note__glyph") : "";
    return `${mark}${escapeHtml(noteHeading(r))}`;
  }

  function noteElement(r, notice = null) {
    const el = document.createElement("div");
    el.className = "desk-note";
    el.dataset.id = r.id;
    if (open.has(r.id)) el.classList.add("desk-note--open");
    // The note's words may hold links (N4: a reference typed in a note is a
    // link), and a link can't sit inside a button. So the toggle is a button
    // of its own, the kit's list row, laid over the heading and the words by
    // desk.css, and the words' links are lifted above it.
    const toggle = document.createElement("div");
    toggle.className = "desk-note__toggle desk-stretch";
    const hit = document.createElement("button");
    hit.type = "button";
    hit.className = "kit-row desk-note__hit";
    hit.setAttribute("aria-expanded", String(open.has(r.id)));
    // "Your note · verse 5" for the eye; the button's name says the same with
    // the words it hangs on, so the heading is hidden from a screen reader.
    const head = document.createElement("span");
    head.className = "desk-note__head";
    head.setAttribute("aria-hidden", "true");
    head.innerHTML = headingHtml(r);
    const text = document.createElement("span");
    text.className = "desk-note__text";
    text.id = `deskNoteText-${r.id}`;
    fillNoteWords(text, r.body);
    // The button is named for the words it hangs on; the note itself is its
    // description, so tabbing to it still reads the note.
    hit.setAttribute("aria-describedby", text.id);
    const opening = document.createElement("span");
    opening.className = "sr-only";
    opening.textContent = noteOpening(r, refOf(r)).replace(/:\s*$/, "");
    hit.append(opening);
    toggle.append(hit, head, text);
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "kit-btn kit-btn--plain desk-note__edit";
    edit.innerHTML = `Edit<span class="sr-only"> your note on ${escapeHtml(refOf(r))}</span>`;
    // Edit sits at the note's top right, in a space the heading and the words
    // always leave for it (desk.css), so it is inside the note's own place
    // in the margin and showing it moves no words (E151).
    el.append(toggle, edit);
    if (notice) {
      // Its wording has changed: a flag under the words (change-notice.js),
      // always shown.
      el.classList.add("desk-note--flagged");
      const flag = document.createElement("button");
      flag.type = "button";
      flag.className = "desk-flag desk-flag--inline";
      flag.setAttribute("aria-haspopup", "dialog");
      flag.setAttribute("aria-label", `${flagText(notice)} under your note on ${refOf(r)}. Review`);
      flag.innerHTML = `${changedGlyph()}<span class="desk-flag__text" aria-hidden="true">${flagText(notice)}</span>`;
      const foot = document.createElement("div");
      foot.className = "desk-note__foot";
      foot.append(flag);
      el.append(foot);
    }
    return el;
  }

  function circleElement(r, notice = null) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "kit-icon desk-circle";
    b.dataset.id = r.id;
    b.setAttribute("aria-expanded", String(popId === r.id));
    // A dot on the circle says its wording has changed; the name says it in
    // words, so it is not told by the dot alone.
    const name = noteOpening(r, refOf(r)).replace(/:\s*$/, "");
    b.setAttribute("aria-label", notice ? `${name}, ${flagText(notice).toLowerCase()}` : name);
    if (notice) b.classList.add("desk-circle--changed");
    b.innerHTML = glyph(r.marker);
    return b;
  }

  /** A highlight whose wording has changed, as a mark beside the text: the changed glyph, alone. */
  function flagElement(r, notice) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "desk-flag desk-flag--mark";
    b.dataset.id = r.id;
    b.setAttribute("aria-haspopup", "dialog");
    const label = `${markName(r)} on ${refOf(r)}: ${flagText(notice).toLowerCase()}. Review`;
    b.setAttribute("aria-label", label);
    b.title = `${flagText(notice)} under this ${markName(r).toLowerCase()}. Review`;
    b.innerHTML = changedGlyph();
    aside.append(b);
    return b;
  }

  /** Open a record's change notice beside the flag that asked, and look after focus after. */
  function review(record, trigger) {
    if (!ctx) return;
    openNotice(trigger, record, {
      store,
      ctx,
      showInText,
      restoreFocus: trigger,
      onDone: (what) => {
        if (what === "show") return;
        // The flag may be gone now (Keep), and the aside is drawn again: put
        // focus back on the note's words, or on a highlight's verse number.
        if (record.kind === "highlight") {
          verseOf(record)?.focus({ preventScroll: true });
        } else if (what === "keep") {
          afterDraw = () =>
            aside
              .querySelector(`[data-id="${CSS.escape(record.id)}"] .desk-note__hit, .desk-circle[data-id="${CSS.escape(record.id)}"]`)
              ?.focus({ preventScroll: true });
        }
      },
    });
  }

  /* ── The words a note hangs on ───────────────────────────────────── */

  function syncLit() {
    const ids = new Set([...hover, ...open, ...flash, ...(popId ? [popId] : []), ...(pointed ? [pointed] : [])]);
    // A note gone to from the panel (`flash`), or pointed at there, is marked
    // even while the notes are hidden, since its words are then all that
    // shows where it is (BA19).
    const notesOn = notesInMargin();
    const lit = ids.size ? placed().filter((p) => ids.has(p.record.id) && (notesOn || flash.has(p.record.id) || p.record.id === pointed)) : [];
    if (!supportsHighlight) return;
    const ranges = lit.map((p) => p.range);
    if (ranges.length) CSS.highlights.set(LIT, new Highlight(...ranges));
    else CSS.highlights.delete(LIT);
  }

  const idOf = (t) => (t instanceof Element ? t.closest("[data-id]")?.dataset.id : null);

  aside.addEventListener("mouseover", (e) => {
    const id = idOf(e.target);
    if (id && !hover.has(id)) {
      hover.add(id);
      syncLit();
    }
  });
  aside.addEventListener("mouseout", (e) => {
    const id = idOf(e.target);
    if (!id || idOf(e.relatedTarget) === id) return;
    hover.delete(id);
    syncLit();
  });
  aside.addEventListener("focusin", (e) => {
    const id = idOf(e.target);
    if (id) {
      hover.add(id);
      syncLit();
    }
  });
  aside.addEventListener("focusout", (e) => {
    const id = idOf(e.target);
    if (!id || idOf(e.relatedTarget) === id) return;
    hover.delete(id);
    syncLit();
  });

  aside.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    const id = idOf(t);
    if (!id) return;
    const flag = t.closest(".desk-flag");
    if (flag) {
      e.stopPropagation();
      const flagged = notes.find((r) => r.id === id) ?? highlights.find((r) => r.id === id);
      if (flagged) review(flagged, flag);
      return;
    }
    // A bookmark's mark: its row in the Notebook tab.
    if (t.closest(".desk-bookmark-mark")) {
      e.stopPropagation();
      const bookmark = bookmarks.find((r) => r.id === id);
      if (bookmark) showInNotebook?.(bookmark);
      return;
    }
    const record = notes.find((r) => r.id === id);
    if (!record) return;
    // A link in the note's words is the link's: it neither opens the note
    // nor counts as the note's own click.
    if (onLink(e)) return;
    if (t.closest(".desk-note__edit")) {
      e.stopPropagation();
      onEdit(record, t.closest(".desk-note"), t.closest(".desk-note__edit"));
      return;
    }
    if (t.closest(".desk-note__toggle")) {
      // Opening keeps the note whole where hovering or focus already showed
      // it, so it is a press, Instant ("Motion"): nothing slides.
      const el = t.closest(".desk-note");
      if (open.has(id)) {
        fold(id);
      } else {
        // One note is kept open at a time: opening this one folds the last.
        foldAll();
        open.add(id);
        el.classList.add("desk-note--open");
        el.querySelector(".desk-note__hit").setAttribute("aria-expanded", "true");
      }
      syncLit();
      return;
    }
    const circle = t.closest(".desk-circle");
    if (circle) {
      e.stopPropagation();
      if (popId === id) closePanel();
      else openPopover(record, circle);
    }
  });

  /** Fold a note kept open, in the drawing and in what a screen reader is told. */
  function fold(id) {
    if (!open.delete(id)) return;
    const el = aside.querySelector(`.desk-note[data-id="${CSS.escape(id)}"]`);
    el?.classList.remove("desk-note--open");
    el?.querySelector(".desk-note__hit")?.setAttribute("aria-expanded", "false");
  }

  function foldAll() {
    for (const id of [...open]) fold(id);
  }

  // A click anywhere outside the open note folds it (E156). It listens in the
  // capture phase, so a control that stops its own click (Edit, a flag, a
  // circle) still counts. A click inside a floating panel does not: the
  // note's own Edit and Review open one, and the note stays until they close.
  document.addEventListener(
    "click",
    (e) => {
      if (!open.size) return;
      const t = e.target instanceof Element ? e.target : null;
      if (t?.closest(".desk-note--open, .lit-panel")) return;
      foldAll();
      syncLit();
    },
    true,
  );

  // Escape folds a note kept open, when focus is on it.
  aside.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const id = idOf(e.target);
    if (!id || !open.has(id) || currentPanel()) return;
    e.stopPropagation();
    open.delete(id);
    schedule();
  });

  /* ── A circle's note, opened like a footnote ─────────────────────── */

  // The note as it lies in the margin, away from its line: the same tint, bar
  // and heading, on the shared panel, which floats (desk.css). It arrives at
  // the Settled speed, sliding 8px from the margin's edge and fading in
  // (MO-03).
  function openPopover(record, circle) {
    const ref = refOf(record);
    // The circle the popover belongs to now: a redraw replaces it (keepPopover).
    let anchor = circle;
    const pop = document.createElement("div");
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", `Your note on ${ref}`);
    pop.tabIndex = -1;
    pop.className = "desk-note-pop";
    pop.innerHTML = `<div class="desk-note-pop__head">
        <span class="desk-note__head" aria-hidden="true">${headingHtml(record)}</span>
        <button type="button" class="kit-btn kit-btn--plain desk-note-pop__edit">Edit<span class="sr-only"> your note on ${escapeHtml(ref)}</span></button>
      </div>
      <div class="desk-note-pop__text"></div>`;
    fillNoteWords(pop.querySelector(".desk-note-pop__text"), record.body);
    pop.querySelector(".desk-note-pop__edit").addEventListener("click", () => {
      onEdit(record, anchor, anchor);
    });
    // Its wording has changed: "Wording changed · Review" opens the card in
    // place of this popover. Stopped here, so the click isn't taken for one
    // outside the card (this button leaves the page with the popover).
    const notice = ctx ? noticeFor(record) : null;
    if (notice) {
      const flag = document.createElement("button");
      flag.type = "button";
      flag.className = "desk-flag desk-flag--row desk-note-pop__flag";
      flag.setAttribute("aria-haspopup", "dialog");
      flag.innerHTML = `${changedGlyph()}<span class="desk-flag__text">${flagText(notice)}<span class="sr-only">.</span><span aria-hidden="true"> · </span>Review<span class="sr-only"> your note on ${escapeHtml(ref)}</span></span>`;
      flag.addEventListener("click", (e) => {
        e.stopPropagation();
        review(record, anchor);
      });
      pop.append(flag);
    }
    const words = placed().find((p) => p.record.id === record.id)?.range;
    showPanel(circle, pop, {
      restoreFocus: circle,
      onClose: () => {
        popId = null;
        popBind = null;
        anchor.setAttribute("aria-expanded", "false");
        syncLit();
      },
      extra: { kind: "desk-note" },
      place: (el) => {
        const c = anchor.getBoundingClientRect();
        const { top: viewTop, bottom: viewBottom } = windowRoom();
        if (panes()) {
          // From its circle in the left pane: over that pane, left of the
          // circles and level with them, or where the pane holds too little,
          // over the Notebook's pane where a footnote opens there, right of
          // the text (panePopover). Its width first, since that sets its height.
          const viewport = root.clientWidth || window.innerWidth;
          const textRight = textRect().right;
          const at = (height) =>
            panePopover({ circleLeft: c.left, circleTop: c.top, height, textRight, viewport, viewTop, viewBottom });
          el.style.width = `${at(0).width}px`;
          const { left, top } = at(el.offsetHeight);
          return { left: window.scrollX + left, top: window.scrollY + top };
        }
        const w = words?.getBoundingClientRect() ?? c;
        const { top } = popoverPlace({
          circleTop: c.top,
          size: c.height || targetSize(),
          words: { top: w.top, bottom: w.bottom },
          height: el.offsetHeight,
          viewTop,
          viewBottom,
        });
        // From its circle's left, kept inside the window: a narrow margin
        // (which is when there are circles) leaves it over the ends of the
        // lines, as a float may.
        const viewport = root.clientWidth || window.innerWidth;
        const left = Math.max(12, Math.min(c.left, viewport - el.offsetWidth - EDGE));
        return { left: window.scrollX + left, top: window.scrollY + top };
      },
    });
    // An editor holding unsaved words kept the panel, and this popover was handed
    // back unattached with no onClose to run: nothing opened, so nothing is
    // marked expanded or lit (NB8-5).
    if (!pop.isConnected) return;
    popId = record.id;
    popBind = (next) => {
      anchor = next;
      const shown = currentPanel();
      shown.trigger = next;
      shown.restoreFocus = next;
      next.setAttribute("aria-expanded", "true");
    };
    circle.setAttribute("aria-expanded", "true");
    syncLit();
    pop.focus({ preventScroll: true });
  }

  /* ── Going to a note from the Notebook panel ─────────────────────── */

  function reveal(id) {
    const at = placed().find((p) => p.record.id === id);
    if (!at) return;
    const r = at.range.getBoundingClientRect();
    window.scrollTo({
      top: window.scrollY + r.top - window.innerHeight / 3,
      behavior: reducedMotion() ? "auto" : "smooth",
    });
    flash.add(id);
    syncLit();
    setTimeout(() => {
      flash.delete(id);
      syncLit();
    }, 1600);
    // After the scroll settles, so the note is placed where it now is.
    setTimeout(() => {
      const holder = aside.querySelector(`[data-id="${CSS.escape(id)}"]`);
      if (!holder) {
        // The notes are hidden, so the margin holds none: focus goes to
        // where the marked words are, the verse number they start in (BA19).
        verseOf(at.record)?.focus({ preventScroll: true });
        return;
      }
      if (holder.classList.contains("desk-circle")) {
        openPopover(at.record, holder);
        return;
      }
      holder.classList.add("desk-note--flash");
      setTimeout(() => holder.classList.remove("desk-note--flash"), 1600);
      holder.querySelector(".desk-note__hit")?.focus({ preventScroll: true });
    }, reducedMotion() ? 50 : 450);
  }

  /* ── Keeping up with the page ────────────────────────────────────── */

  // Not a place, a sheet (autosaved every few hundred milliseconds), or a bookmark moving as the reader reads (MOVE_KIND): it writes every few seconds (BA107; NB8-1).
  store.subscribe(load, { except: [...NO_CHAPTER_KINDS, MOVE_KIND] });
  // It catches up as a jump once the reader pauses, not a slide (move-redraw.js).
  redrawAfterMove(store, load);
  // The flag changing (a follow starts, pauses, stops) changes which mark is an outline.
  window.addEventListener(FOLLOW_CHANGED, schedule);
  window.addEventListener("resize", schedule);
  document.addEventListener("desk:column-moved", schedule);
  document.addEventListener(SETTINGS_EVENT, schedule);
  document.fonts?.addEventListener?.("loadingdone", schedule);
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(textBox);
  // The reading page's chapters coming in bring their records.
  source.watch?.(load);
  // The reader's settings reflow the text (Justify among them), and the
  // Notebook's state says whether the notes show and where its tab is.
  new MutationObserver(schedule).observe(root, {
    attributes: true,
    attributeFilter: ["data-size", "data-leading", "data-justify", "data-font", "data-vn", "data-fn", "data-desk-panel", "data-desk-panes", "data-desk-expanded", "data-desk-shown"],
  });
  load();

  /** Whether `reveal` can take the reader to this record here: a note on this page. */
  const canReveal = (r) => source.owns(r);

  const point = (id) => {
    if (id === pointed) return;
    pointed = id;
    syncLit();
  };

  return { reveal, canReveal, point };
}
