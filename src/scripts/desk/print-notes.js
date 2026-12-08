// src/scripts/desk/print-notes.js
//
// "Print with my notes" (STUDY-DESK.md, M6): a chapter's page, printed with
// the reader's notes in a column beside the
// text and their highlights tinted. The rules are src/lib/desk-print-notes.mjs;
// this file reads the page and the notebook, builds what print needs, asks
// the browser to print, and takes all of it away again. The look is the end
// of desk.css, under @media print and `html[data-desk-print="notes"]`.
//
// What it does, in order:
//   1. reads the chapter's notes and highlights and
//      finds each note's first word on the page, the way the margin does
//      (placeRecord against the page's own anchor text), so a note lands
//      beside the block that holds those words;
//   2. adds one print-only <aside> before each block that has notes (the
//      notes float beside it, level with its first line), and a
//      closing list for any note with no block at all. They are `display: none`
//      everywhere but the printed page, so the screen never changes, and they
//      hold no verse text (`[data-verse]`), so the anchor reader never meets
//      them;
//   3. wraps each highlighted run in a print-only <mark> (BA146). Custom
//      Highlights would be lighter, but Firefox prints a copy of the page
//      that leaves them behind; a mark is ordinary markup every browser
//      prints. They add no text, so `[data-verse]` reads are unchanged, and
//      each wrapped text node is put back whole, the same node, afterwards;
//   4. stamps `data-desk-print="notes"` on <html>, waits for the fonts the
//      page will print in, and calls window.print();
//   5. on `afterprint` removes the asides, the marks and the attribute,
//      leaving the page as it was (or at the reader's next move, where no
//      dialog opened; print-look.js, BA35). It never writes a record.
//
// The reader's screen switches ("Notes in the margin", "My highlights",
// "Hide my marks") do not apply: the reader asked for notes on paper.
// Plain printing (Ctrl+P) is untouched and stays the text and its
// footnotes. Every print that says "with my notes" prints them, the verse
// menu's, the selection panel's, and one asked for by an address included
// (BVJ, 2026-11-10): "Hide my marks" is about the screen only.

import { offsetsToRange } from "../../lib/desk-anchor-dom.mjs";
import { markerName } from "../../lib/desk-notes.mjs";
import { COLORS, placeRecord } from "../../lib/desk-records.mjs";
import { forChapter, recordReference } from "../../lib/desk-store-core.mjs";
import {
  STRAYS_TITLE,
  blockForVerse,
  planNotes,
  printHeading,
  standing,
} from "../../lib/desk-print-notes.mjs";
import { markPieces } from "../../lib/desk-print-notes.mjs";
import { glyph } from "./glyphs.js";
import { fillNoteWords } from "./note-words.js";
import { chapterTextFor, pageChapter, pageTextBox, readOnTextBox } from "./page.js";
import { onVerses } from "../../lib/desk-print-part.mjs";
import { printLook } from "./print-look.js";

/** Whether a range holds the whole of an element. */
function holds(range, el) {
  const whole = document.createRange();
  whole.selectNode(el);
  return range.compareBoundaryPoints(Range.START_TO_START, whole) <= 0
    && range.compareBoundaryPoints(Range.END_TO_END, whole) >= 0;
}

/**
 * The text nodes a range covers, each with the part of it inside the range,
 * and the superscripts it holds whole (a footnote letter or verse number in
 * the middle of a highlight). A superscript is marked whole, from outside: a
 * mark inside it is tinted only as tall as the small raised letter, which
 * left a white notch in the band at every letter (BVJ, 2026-10-29).
 */
function textPieces(range) {
  const root = range.commonAncestorContainer;
  const pieces = [];
  const lifted = new Set();
  const take = (node) => {
    if (!range.intersectsNode(node)) return;
    const sup = root.nodeType === Node.TEXT_NODE ? null : node.parentElement?.closest("sup");
    if (sup && root.contains(sup) && sup !== root && holds(range, sup)) {
      if (!lifted.has(sup)) pieces.push({ element: sup });
      lifted.add(sup);
      return;
    }
    const start = node === range.startContainer ? range.startOffset : 0;
    const end = node === range.endContainer ? range.endOffset : node.length;
    // Whitespace between blocks would become a stray box in the print grid.
    if (end > start && /\S/.test(node.data.slice(start, end))) pieces.push({ node, start, end });
  };
  if (root.nodeType === Node.TEXT_NODE) take(root);
  else {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) take(n);
  }
  return pieces;
}

/**
 * Wraps each run in a print-only <mark> of its colour, and returns the undo,
 * which unwraps them and joins every split node back into the original one,
 * so anything holding that node (the anchor reader) finds it as it was.
 *
 * @param {Map<Text, { start: number, end: number, color: string }[]>} byNode
 * @param {Map<Element, string>} byElement superscripts marked whole, moved
 *   into a mark and back, never changed
 */
function wrapMarks(byNode, byElement = new Map()) {
  const marks = [];
  for (const [el, color] of byElement) {
    const mark = document.createElement("mark");
    mark.className = `desk-print-mark desk-print-mark--${color}`;
    el.before(mark);
    mark.append(el);
    marks.push(mark);
  }
  const joins = []; // [original node, the nodes split off it, in order]
  for (const [node, wanted] of byNode) {
    const pieces = markPieces(node.length, wanted);
    if (!pieces.length) continue;
    const split = [];
    let rest = node;
    let at = 0;
    for (const p of pieces) {
      let run = rest;
      if (p.start > at) {
        run = rest.splitText(p.start - at);
        split.push(run);
      }
      rest = null;
      if (p.end - p.start < run.length) {
        rest = run.splitText(p.end - p.start);
        split.push(rest);
      }
      const mark = document.createElement("mark");
      // A color from a newer schema isn't a class name to build (SEC Q2).
      mark.className = `desk-print-mark${COLORS.includes(p.color) ? ` desk-print-mark--${p.color}` : ""}`;
      run.replaceWith(mark);
      mark.append(run);
      marks.push(mark);
      if (!rest) break;
      at = p.end;
    }
    joins.push([node, split]);
  }
  return () => {
    for (const mark of marks) mark.replaceWith(...mark.childNodes);
    for (const [node, split] of joins) {
      for (const part of split) {
        node.appendData(part.data);
        part.remove();
      }
    }
  };
}

/**
 * Where a chapter this page holds is, for a print, or null: the page's own
 * chapter (with no `where`, or a `where` naming it), or a published chapter
 * the page has read on into (`where` naming it; E270, the verse menu's
 * Print…). `name` is what the print stamps for read-on.js, which prints
 * that chapter alone ("john-4"; `DESK_PRINT_CHAPTER`).
 *
 * @param {{ bookKey: string, chapter: number } | null} [where]
 */
export function surface(where = null) {
  const here = pageChapter();
  if (!here) return null;
  const own = !where || (where.bookKey === here.bookKey && where.chapter === here.chapter);
  const container = own ? pageTextBox() : readOnTextBox(where.bookKey, where.chapter);
  if (!container) return null;
  const bookKey = own ? here.bookKey : where.bookKey;
  const only = own ? here.chapter : where.chapter;
  return {
    bookKey,
    container,
    blocksOf: () => Array.from(container.children).filter((b) => !b.matches("[data-desk-print-extra]")),
    only,
    name: `${bookKey}-${only}`,
  };
}

/**
 * On <html> while a print of part of a chapter is built and printed: the
 * chapter it is of ("john-4"), so a page that has read on prints that chapter
 * and not the page's own (read-on.js reads it at `beforeprint`; E270).
 */
export const DESK_PRINT_CHAPTER = "data-desk-print-chapter";

const versesOf = (block) =>
  Array.from(block.querySelectorAll("[data-verse]"), (el) => Number(el.getAttribute("data-verse"))).filter(Number.isInteger);

/** One printed note. */
export function noteElement(record, how) {
  const head = printHeading(record, recordReference(record), how);
  const el = document.createElement("section");
  el.className = "desk-print-note";
  const top = document.createElement("p");
  top.className = "desk-print-note__head";
  top.insertAdjacentHTML("beforeend", glyph(record.marker, "desk-print-note__glyph"));
  const ref = document.createElement("span");
  ref.className = "desk-print-note__ref";
  ref.textContent = head.ref;
  top.append(ref);
  if (head.quote) {
    const quote = document.createElement("span");
    quote.className = "desk-print-note__quote";
    quote.textContent = ` ‘${head.quote}’`;
    top.append(quote);
  }
  el.append(top);
  if (head.warning) {
    const warn = document.createElement("p");
    warn.className = "desk-print-note__warn";
    warn.textContent = head.warning;
    el.append(warn);
  }
  const body = document.createElement("p");
  body.className = "desk-print-note__body";
  // A newer schema's marker is looked up with hasOwn, never off the prototype (SEC3-5).
  fillNoteWords(body, record.body, markerName(record.marker));
  el.append(body);
  return el;
}

/**
 * Fonts the printed page needs that the screen may not have loaded: the text
 * face and Fraunces print.css sets (the screen draws them too, but not every
 * weight, style, or letter a print uses), and the notes' own face. Bounded,
 * so a slow network never holds the print dialog back for long. Shared with print-room.js (N9),
 * which has no notes and passes none.
 */
export async function printFonts(noteText = "") {
  if (!document.fonts?.load) return;
  const page = (document.querySelector("main")?.textContent ?? "").slice(0, 30000);
  const loads = [
    document.fonts.load('12pt "Source Sans 3 Variable"', page),
    document.fonts.load('italic 12pt "Source Sans 3 Variable"', page),
    document.fonts.load('bold 12pt "Source Sans 3 Variable"', page),
    // The head, the headings, and the drop numeral (print.css).
    document.fonts.load('500 12pt "Fraunces Variable"', `${document.title} 0123456789`),
    document.fonts.load('10pt "Source Sans 3 Variable"', noteText),
  ].map((p) => p.catch(() => []));
  const patience = new Promise((resolve) => setTimeout(resolve, 2500));
  await Promise.race([Promise.all(loads).then(() => document.fonts.ready), patience]);
}

/**
 * @param {{ store: object | null }} options
 * @returns {{ can(): boolean, print(): Promise<void>,
 *   build(s: object, only?: { start: number, end: number } | null): Promise<{ noteText: string, undo(): void }> } | null} null where the
 *   browser can't keep a notebook
 */
export function createPrintNotes({ store }) {
  if (!store) return null;

  /** Whether this page can print with notes: a chapter's page. */
  const can = () => Boolean(surface()?.container);

  /**
   * Adds the notes' print-only markup to the page and returns its undo and
   * the text the notes are set in. `only` ({ start, end }) limits it to the
   * records on those verses, which is how "Print…" in the verse menu prints
   * the notes of just the verses it keeps (print-part.js, E40).
   */
  async function build(s, only = null) {
    const all = forChapter(await store.byChapter(s.bookKey, s.only), s.bookKey, s.only);
    const mine = only ? all.filter((r) => onVerses(r, only.start, only.end)) : all;
    const notes = mine.filter((r) => r.kind === "note");
    const marks = mine.filter((r) => r.kind === "highlight");

    // Each chapter the records touch, read once: its text, and its blocks
    // numbered across the whole page so a plan can name one.
    const chapters = new Map();
    const allBlocks = [];
    const chapterOf = (n) => {
      if (!chapters.has(n)) {
        const blocks = s.blocksOf(n);
        chapters.set(n, { text: chapterTextFor(s.bookKey, n), blocks, base: allBlocks.length, verses: blocks.map(versesOf) });
        allBlocks.push(...blocks);
      }
      return chapters.get(n);
    };

    // Read every chapter's text before anything is added to the page.
    for (const r of [...notes, ...marks]) chapterOf(r.chapter);

    // 1. Where each note goes.
    const info = new Map();
    const items = notes.map((r, rank) => {
      const c = chapterOf(r.chapter);
      let how = "lost";
      let block = null;
      let offset = null;
      if (c.text) {
        try {
          const at = placeRecord(c.text, r);
          // The whole placement: a move out of the note's verses says so in print as on screen (DI3-2).
          how = standing(at);
          if (at.start != null) {
            const node = c.text.toDom(at.start, "start")?.node;
            const k = node ? c.blocks.findIndex((b) => b.contains(node)) : -1;
            if (k >= 0) {
              block = c.base + k;
              offset = at.start;
            }
          }
        } catch (_) {
          // A note that can't be placed (a bad quote from somewhere else)
          // still prints, beside its verse.
        }
        if (block == null) {
          const k = blockForVerse(c.verses, r.verse, r.endVerse);
          if (k != null) block = c.base + k;
        }
      }
      info.set(r.id, { record: r, how });
      return { id: r.id, block, offset, verse: r.verse ?? null, rank };
    });
    const plan = planNotes(items);

    // 2. The asides, each just before its block, where desk.css floats it.
    const added = [];
    for (const row of plan.rows) {
      const aside = document.createElement("aside");
      aside.className = "desk-print-notes";
      aside.setAttribute("aria-hidden", "true");
      aside.setAttribute("data-desk-print-extra", "");
      for (const id of row.ids) aside.append(noteElement(info.get(id).record, info.get(id).how));
      allBlocks[row.block].before(aside);
      added.push(aside);
    }
    if (plan.strays.length && s.container) {
      const strays = document.createElement("section");
      strays.className = "desk-print-strays";
      strays.setAttribute("aria-hidden", "true");
      strays.setAttribute("data-desk-print-extra", "");
      const title = document.createElement("h2");
      title.className = "desk-print-strays__title";
      title.textContent = STRAYS_TITLE;
      strays.append(title);
      for (const id of plan.strays) strays.append(noteElement(info.get(id).record, "lost"));
      s.container.append(strays);
      added.push(strays);
    }

    // 3. The highlights, each run wrapped in a mark of its colour. Every
    // range is found before any node is split, since splitting moves the
    // offsets the anchor text maps to.
    const byNode = new Map();
    const byElement = new Map(); // a superscript held whole -> its colour
    for (const r of marks) {
      if (!COLORS.includes(r.color)) continue;
      const c = chapterOf(r.chapter);
      if (!c.text) continue;
      try {
        const at = placeRecord(c.text, r);
        if (at.status === "lost" || at.start == null) continue;
        const pts = offsetsToRange(c.text, at.start, at.end);
        if (!pts) continue;
        const range = document.createRange();
        range.setStart(pts.startContainer, pts.startOffset);
        range.setEnd(pts.endContainer, pts.endOffset);
        if (range.collapsed) continue;
        for (const { node, start, end, element } of textPieces(range)) {
          if (element) {
            if (!byElement.has(element)) byElement.set(element, r.color);
            continue;
          }
          if (!byNode.has(node)) byNode.set(node, []);
          byNode.get(node).push({ start, end, color: r.color });
        }
      } catch (_) {
        // One highlight that can't be placed mustn't take the others'.
      }
    }
    const unmark = wrapMarks(byNode, byElement);

    const noteText = notes.map((r) => `${r.body ?? ""} ${recordReference(r)}`).join(" ");
    return {
      noteText,
      undo() {
        for (const el of added) el.remove();
        unmark();
      },
    };
  }

  async function print() {
    const s = surface();
    if (!s?.container) return;
    await printLook("notes", {
      build: () => build(s),
      ready: (built) => printFonts(built.noteText),
      what: "printing with notes",
    });
  }

  return { can, print, build };
}
