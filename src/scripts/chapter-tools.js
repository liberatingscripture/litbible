// src/scripts/chapter-tools.js
//
// Scripture reader tools. All progressive enhancement: without JS the page
// still scrolls to #vN anchors and footnote links still jump to the
// footnotes section.
//
// A chapter's page gets all four, and so does each chapter it reads on into
// (src/scripts/read-on.js calls attachChapter for each one it loads).
//
// 1. Verse-range highlighting — #v16 or #v16-18 softly highlights the
//    addressed verses via the CSS Custom Highlight API (no-op where
//    unsupported; the scroll still works). A floating chip (or Esc)
//    clears the highlight.
// 2. Verse menu — tapping a verse number opens the verse's actions, from the
//    one list (src/lib/verse-actions.mjs): Highlight, Note, Bookmark (Study's)
//    and Copy across the top, each showing its choices beneath once pressed
//    (Copy's are Copy link and Copy with footnotes), then Add to sheet…, Add
//    to collection… (Study's), Share… (Share text… / Share image…, and
//    Study's Print), and Show in Notebook (Study's). Tapping more verse
//    numbers while the menu is open extends the selection to a range (e.g.
//    John 3:16–18). Its layout follows the input: a finger gets chips, a
//    mouse the rows of a computer's menu. Where Study is off (a phone, a
//    tablet), a finger gets five actions flat instead (BS-10): Copy, Copy
//    link, Share text…, Share image…, and Copy with footnotes, on a phone
//    as a sheet at the thumb (bottom-sheet.js).
// 3. Footnotes — tapping a footnote letter opens the note in the margin
//    beside its line, or a popover where there is no margin (a bottom sheet
//    on small screens), with "In the notes ↓" (margin-footnote.js).
// 4. Selection sharing — selecting any run of scripture text offers the
//    verse menu's actions under the same names, in the same order, for a
//    half-sentence or a phrase crossing two verses, which the verse menu
//    can't reach.
//
// A verse that spans blocks (a quotation set as a block quote, a mid-verse
// speaker change) can also be shared one PART at a time — see "parts" below.
//
// The Study Desk's LIT pane on /desk gets the second and fourth, through
// attachVerseTools at the end, with the pane as one more view.

import { stripBracketMarkers } from "../lib/bracket-markers.mjs";
import { LIT_CREDIT_LINE } from "../lib/lit-credit.mjs";
import { pullBackSelectionEnd } from "../lib/selection-end.mjs";
import { markEmphasis, handoutPlain, handoutHtml, VN_ON, VN_OFF, FN_ON, FN_OFF } from "../lib/handout-rich.mjs";
import { showPanel, closePanel, holdPanel, currentPanel, setEscapeFallback, isSmallScreen } from "./lit-panel.js";
import { imageStep } from "./verse-image.js";
import { makeDraggable, pinToScreen } from "./panel-drag.js";
import { openFootnote } from "./margin-footnote.js";
import { iconNode } from "../lib/icons.mjs";
import { flyoutRow } from "./panel-flyout.js";
import { COPY_CHOICES, FLAT_ACTIONS, PARTS_LABEL, labelOf, panelShift } from "../lib/verse-actions.mjs";
import {
  COPY_FAILED,
  PANEL_EDGE,
  copyButton,
  copyToClipboard,
  kitButton,
  panelRow,
  placeBesideTouchSelection,
  placeClearOfSelection,
  pointerType,
  say,
  snapToWords,
  verseActions,
  withReference,
} from "./panel-pieces.js";

function init(container) {
  setEscapeFallback(clearHashHighlight);
  initVerseHighlight(container);
  const view = studyView(container);
  initVerseMenu(view);
  initFootnotePopovers(container);
  initSelectionShare(view);
}

/**
 * The verse menu, footnote popovers and selection panel for one chapter the
 * reading page has loaded beside its own (read-on.js): `container` is the
 * chapter's `.chapter-paragraphs`, and `chapter` names it ({ book, chapter,
 * label: "John 4" }), so its references, links and the Study Desk's rows name
 * that chapter, not the page's.
 */
export function attachChapter(container, chapter) {
  const view = studyView(container, chapter);
  initVerseMenu(view);
  initFootnotePopovers(container, chapter);
  initSelectionShare(view);
  return view;
}

/* ── Shared: the two views ────────────────────────────────────────────── */

// What the verse menu and selection sharing need to know about the text they
// run on. A view's text may hold more than one chapter (the Study Desk's LIT
// pane), so `chapterOf` names the chapter an element is in, and the rest take
// that name back. `scope` is where a handout reads each verse's footnote
// letters and notes from: the page itself here, and in a pane the chapter's
// page, fetched once per chapter. It returns the scope directly or a Promise of
// it, and null when it can't be had. `partUrl` is a block's own link (see
// "parts" below), and `detail` adds to what lit:panel-actions tells the
// Study Desk.
//
// On the reading page each chapter is a view of its own, named once
// (`chapter`: { book, chapter, label }), since the address follows the
// chapter being read (read-on.js) and can't say which chapter a verse is in.
// The page's own chapter is named by its article.

function studyView(container, chapter = pageChapterName()) {
  const base = chapterBase(chapter);
  const label = chapter?.label || getChapterRef();
  return {
    name: "study",
    container,
    book: chapter?.book,
    chapterOf: () => chapter?.chapter || 0,
    spans: (_ch, verse) => verseSpans(container, verse),
    ref: (_ch, start, end) => label + ":" + start + (end > start ? "–" + end : ""),
    url: (_ch, start, end) => base + "#v" + start + (end > start ? "-" + end : ""),
    partUrl: (_ch, id) => base + "#" + id,
    scope: () => ({ container, root: document }),
    detail: () => (chapter?.book && chapter.chapter ? { book: chapter.book, chapter: chapter.chapter } : {}),
  };
}

/** The page's own chapter, from its article (published chapters carry it). */
function pageChapterName() {
  const article = document.querySelector("article.chapter[data-last-read-book]");
  const book = article?.dataset.lastReadBook;
  const chapter = Number(article?.dataset.lastReadChapter) || 0;
  return book && chapter ? { book, chapter, label: getChapterRef() } : null;
}

/** A chapter's address without a trailing slash, as a verse link carries it. */
function chapterBase(chapter) {
  return chapter?.book && chapter.chapter ? window.location.origin + "/" + chapter.book + "-" + chapter.chapter : PAGE_URL;
}

/* ── Shared: verse span lookup ────────────────────────────────────────── */

// Each verse's content is wrapped in `<span data-verse="N">` at build time
// (see wrapVerseSegments in src/lib/chapter-html.ts); a verse that crosses
// block boundaries has one span per block, all with the same number.

function verseSpans(container, verse) {
  return [...container.querySelectorAll(`[data-verse="${verse}"]`)];
}

/**
 * DOM Ranges covering verses start..end — one per verse span, so
 * paragraph-crossing verses need no boundary math. Empty array when the
 * verses do not exist.
 */
function verseRanges(view, ch, start, end) {
  const ranges = [];
  for (let v = start; v <= end; v++) {
    for (const span of view.spans(ch, v)) {
      const range = document.createRange();
      range.selectNodeContents(span);
      ranges.push(range);
    }
  }
  return ranges;
}


/* ── 1. Verse-range highlighting (from the URL hash) ──────────────────── */

const supportsHighlight = "highlights" in CSS;
let clearChip = null;

function removeClearChip() {
  clearChip?.remove();
  clearChip = null;
}

// The hash the current highlight came from, so clearing knows whether the hash
// in the address bar is ours to drop. Covers both forms (#v16, #v16-18 and a
// part anchor like #1peter-2-p2) without re-testing their patterns here.
let highlightedHash = null;

function clearHashHighlight() {
  if (!supportsHighlight) return;
  if (!CSS.highlights.has("lit-verse-range")) return;
  CSS.highlights.delete("lit-verse-range");
  removeClearChip();
  if (highlightedHash && window.location.hash === highlightedHash) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  highlightedHash = null;
}

function showClearChip(refLabel) {
  if (clearChip) return;
  clearChip = document.createElement("button");
  clearChip.type = "button";
  clearChip.className = "lit-clear-chip";
  clearChip.textContent = (refLabel ? refLabel + " " : "") + "✕";
  clearChip.setAttribute(
    "aria-label",
    refLabel ? "Clear highlight for " + refLabel : "Clear highlight"
  );
  clearChip.addEventListener("click", clearHashHighlight);
  document.body.appendChild(clearChip);
}

// Study's "Show in the text" lights a chapter read on into's verses itself,
// leaving the address alone (desk/shell.js, goToVerse), and says so with
// `lit:verse-range` and their reference. The chip that clears them is this
// file's, so the reader can put that light out as they can a link's; the
// address, which never named those verses, stays as it is.
document.addEventListener("lit:verse-range", (e) => {
  if (!supportsHighlight || !CSS.highlights.has("lit-verse-range")) return;
  removeClearChip();
  highlightedHash = null;
  showClearChip(typeof e.detail?.label === "string" ? e.detail.label : "");
});

/**
 * Ranges + label for a PART anchor (`#john-8-p9`, `#1peter-2-p2`) — the id of
 * a single paragraph or block quote, as produced by the verse menu's part
 * buttons. Highlighting these means a link to part of a verse lands the same
 * way `#v16` does instead of merely scrolling. Returns null for any other hash.
 */
function partHighlight(container, hash) {
  // Guard the selector: ids here are always `<book>-<ch>-p<n>`, and anything
  // exotic (a footnote hash, an injected value) must not reach querySelector.
  if (!/^#[A-Za-z][\w-]*$/.test(hash)) return null;

  const el = container.querySelector(hash);
  if (!el || !el.matches("p[id], blockquote[id]")) return null;

  const spans = [...el.querySelectorAll("[data-verse]")];
  if (!spans.length) return null;

  const ranges = spans.map((span) => {
    const range = document.createRange();
    range.selectNodeContents(span);
    return range;
  });
  const verses = [...new Set(spans.map((s) => Number(s.dataset.verse)))].sort(
    (a, b) => a - b
  );
  return { ranges, label: formatRef(verses[0], verses[verses.length - 1]) };
}

function initVerseHighlight(container) {
  if (!supportsHighlight) return;

  function applyFromHash() {
    CSS.highlights.delete("lit-verse-range");
    removeClearChip();
    highlightedHash = null;

    const hash = window.location.hash;
    const m = hash.match(/^#v(\d+)(?:-(\d+))?$/);

    let ranges, label;
    if (m) {
      const start = Number(m[1]);
      const end = m[2] ? Math.max(start, Number(m[2])) : start;
      ranges = verseRanges(studyView(container), 0, start, end);
      label = formatRef(start, end);
    } else {
      const part = partHighlight(container, hash);
      if (!part) return;
      ({ ranges, label } = part);
    }

    if (!ranges.length) return;
    CSS.highlights.set("lit-verse-range", new Highlight(...ranges));
    highlightedHash = hash;
    showClearChip(label);
  }

  applyFromHash();
  window.addEventListener("hashchange", applyFromHash);
}

/* ── 2. Verse menu (copy / share, single verse or range) ──────────────── */

function getChapterRef() {
  const h1 = document.getElementById("chapter-title");
  return h1 ? h1.textContent.trim().replace(/\s+/g, " ") : "";
}

function formatRef(start, end) {
  const base = getChapterRef() + ":" + start;
  return end > start ? base + "–" + end : base;
}

// The page's own address as it opened: read-on.js moves the address to the
// chapter being read, which a verse of this one must never take.
const PAGE_URL = window.location.origin + window.location.pathname.replace(/\/$/, "");

/**
 * The blocks one verse's content is spread across, in document order.
 *
 * Most verses occupy a single <p>. Two shapes spill past one block: a
 * quotation set as poetry lives in a <blockquote> (one .hbq-line <p> per line,
 * every line carrying the same data-verse), and a mid-verse speaker change
 * opens a new <p> that carries no verse marker of its own. In both cases a
 * reader may want the quoted part on its own rather than the whole verse —
 * 19 published block quotes continue a verse this way (1 Peter 2:6, 1 Timothy
 * 3:16, 1 Corinthians 6:18 …).
 *
 * Grouped by the OUTERMOST block, so a poetry quotation is one part rather
 * than one per line, and narrowed to this verse's spans, so a blockquote
 * holding two verses doesn't hand back both. Only blocks carrying an id are
 * offered: the id is what makes a part linkable, and every authored paragraph
 * and blockquote has one, already book-namespaced (`john-8-p9`,
 * `1peter-2-p2`) so the same anchor resolves in Read View too.
 */
function verseParts(view, ch, verse) {
  const byBlock = new Map(); // insertion order = document order
  for (const span of view.spans(ch, verse)) {
    const block = span.closest("blockquote[id]") || span.closest("p[id]");
    if (!block) continue;
    if (!byBlock.has(block)) byBlock.set(block, []);
    byBlock.get(block).push(span);
  }

  const parts = [];
  for (const [block, spans] of byBlock) {
    const text = joinPieces(spans.map((span) => spanPiece(span)));
    if (!text) continue;
    // `plain` feeds one-line button labels, so every line break flattens.
    const rich = joinPieces(spans.map((span) => spanPiece(span)), { rich: true });
    parts.push({ id: block.id, text, rich, plain: text.replace(/\n/g, " ") });
  }
  return parts;
}

/**
 * One verse span as a piece of shareable text, carrying what joinPieces needs.
 * `text` defaults to the whole span; a selection passes in only its share.
 * `marked` is the same text with its italic runs bracketed (handout-rich.mjs),
 * for the copies that paste as rich text. It equals `text` where nothing is
 * italic, and where `text` is passed in already marked (the handout).
 */
function spanPiece(span, text, marked) {
  if (text === undefined) {
    text = cleanForShare(blockText(span));
    marked = cleanForShare(blockText(span, null, true));
  }
  return { verse: Number(span.dataset.verse), lines: isSetAsLines(span), text, marked: marked ?? text };
}

/**
 * Join span pieces into shareable text. This is the one rule behind the
 * verse menu's Copy, the per-part copy, and a shared
 * selection, so a selection of whole verses copies exactly what the verse
 * menu does.
 *
 * Text set as lines keeps its line breaks — for a quotation set as poetry the
 * line structure is part of what is being quoted. Within a verse, a newline
 * falls at every boundary touching lines: between a poetry block's lines, and
 * between lines and the prose leading into or out of them. Anything else is
 * wrapped text or a mid-verse paragraph break, which join with a space.
 *
 * Each verse after the first opens with its number:
 *   "…agelong life. 17 God did not send… 18 The one who…"
 * A verse ending inside lines keeps that break before the number, so the next
 * verse does not run on from its last line. A verse image leaves the numbers
 * out (`numbers: false`), since its reference names the verses; every other
 * boundary is the same.
 */
function joinPieces(pieces, { numbers = true, rich = false } = {}) {
  let out = "";
  let prev = null;
  for (const piece of pieces) {
    if (!piece.text) continue;
    const text = rich ? piece.marked : piece.text;
    if (!prev) {
      out = text;
    } else if (piece.verse === prev.verse) {
      out += (piece.lines || prev.lines ? "\n" : " ") + text;
    } else {
      // A rich copy superscripts the number as the page does; plain reads the same.
      const number = rich ? VN_ON + piece.verse + VN_OFF : piece.verse;
      out += (prev.lines ? "\n" : " ") + (numbers ? number + " " : "") + text;
    }
    prev = piece;
  }
  return out;
}

/** Is this span one line of a quotation set as poetry? */
function isPoetry(span) {
  return !!span.closest("blockquote");
}

/**
 * Is this span set as lines — poetry, or a paragraph broken with <br>?
 *
 * Kept apart from isPoetry on purpose: `hbq` is a claim that the lines are
 * quoted scripture, while a <br> sets lines that are not (2 Corinthians 6:2,
 * Paul's own application of the Isaiah quotation). Both still copy as lines.
 */
function isSetAsLines(span) {
  return isPoetry(span) || !!span.querySelector("br");
}

/** A short preview of a part, for its menu button. */
function partLabel(text) {
  const MAX = 34;
  if (text.length <= MAX) return text;
  // Trim back to a word boundary so the preview doesn't end mid-word.
  return text.slice(0, MAX).replace(/\s+\S*$/, "") + "…";
}

/**
 * Marks a <br> in blockText's output until cleanForShare turns it into a
 * newline. Not "\n" itself: source whitespace is insignificant and gets
 * collapsed, so only a real <br> may survive as a line break.
 */
const LINE_BREAK = "\u2028";

/**
 * Plain text of one element, minus verse numbers and footnote letters. Given
 * a `notes` array (the handout copy), each footnote letter stays in the text
 * as "[a]" instead, and the note it points to is pushed onto `notes`.
 */
function blockText(el, notes = null, italics = !!notes) {
  const clone = el.cloneNode(true);
  clone.querySelectorAll("sup.vn").forEach((s) => s.remove());
  clone.querySelectorAll("sup.fn-ref").forEach((sup) => {
    if (!notes) return sup.remove();
    const label = sup.textContent.trim();
    const id = (sup.querySelector("a")?.getAttribute("href") || "").replace(/^#/, "");
    if (label && id) notes.push({ label, id });
    sup.replaceWith(label ? FN_ON + label + FN_OFF : "");
  });
  // textContent drops a <br> with no separator, welding the lines either side
  // into one word ("a welcome time!Look! Now is…").
  clone.querySelectorAll("br").forEach((br) => br.replaceWith(LINE_BREAK));
  if (italics) markEmphasis(clone);
  return clone.textContent;
}

/** Tidy extracted text for the clipboard / share sheet. */
function cleanForShare(text) {
  // Bracket markers are reader-facing on the page but junk once the text is
  // lifted off it — strip BEFORE collapsing, per src/lib/bracket-markers.mjs.
  return tidyLines(stripBracketMarkers(text));
}

/**
 * Collapse whitespace within each line, keeping the line breaks blockText
 * marked. Separate from cleanForShare because a footnote is lifted as it
 * stands: a note that named the bracket markers would need to keep them.
 */
function tidyLines(text) {
  return text
    .replace(/[​‌‍⁠﻿]/g, "") // zero-width characters
    .split(LINE_BREAK)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

/**
 * Text for a verse or verse range, from its data-verse spans, skipping
 * verse-number markers and footnote refs. Known SBLGNT omissions have no
 * spans, so a gap simply contributes nothing. Joined per joinPieces.
 */
function getVerseText(view, ch, start, end, options) {
  const pieces = [];
  for (let v = start; v <= end; v++) {
    for (const span of view.spans(ch, v)) pieces.push(spanPiece(span));
  }
  return joinPieces(pieces, options);
}

/**
 * "Copy with footnotes": the verses with their footnote letters kept as "[a]",
 * the reference, each note those letters cite, then the attribution notice the
 * license asks a handout to carry and the verse link. /read's license terms
 * let a study guide or bulletin quote the notes too, provided they stay "in
 * context with the scripture verses they reference", which is what keeping the
 * letters does. The verses join per joinPieces, as Copy does.
 */
function getHandoutText(scope, start, end, ref, url) {
  const { container, root } = scope;
  const cited = [];
  const pieces = [];
  for (let v = start; v <= end; v++) {
    for (const span of verseSpans(container, v)) {
      pieces.push(spanPiece(span, cleanForShare(blockText(span, cited))));
    }
  }
  return assembleHandout(joinPieces(pieces, { rich: true }), cited, root, ref, url);
}

/**
 * A handout from its text (letters kept as "[a]") and the notes those letters
 * cite, looked up in `root`: this page, or a fetched Chapter View page when the
 * handout comes from Read View. Shared by the verse menu and the selection
 * bar, so the two lay a handout out identically.
 */
function assembleHandout(text, cited, root, ref, url) {
  if (!text) return "";

  const seen = new Set();
  const notes = [];
  for (const { label, id } of cited) {
    if (seen.has(id)) continue;
    seen.add(id);
    const note = noteText(id, root);
    if (note) notes.push(FN_ON + label + FN_OFF + " " + note);
  }

  return [withReference(text, ref), notes.join("\n"), LIT_CREDIT_LINE + "\n" + url]
    .filter(Boolean)
    .join("\n\n");
}

/**
 * One footnote's text, from the footnotes list, without the letter link that
 * opens it (the handout supplies "[a]"). Each block is a line of its own, and
 * so is the prose after it: the 1 Corinthians 11 chiasm outline is a note made
 * of one div per line, followed by a sentence, whose key ("A:") and text sit
 * in adjacent spans.
 */
function noteText(id, root = document) {
  const body = root.getElementById(id)?.querySelector(".fn-body, p");
  if (!body) return "";
  const clone = body.cloneNode(true);
  clone.querySelector(".footnote-backlink")?.remove();
  clone.querySelectorAll("div, p, li").forEach((el) => {
    el.before(LINE_BREAK);
    el.after(LINE_BREAK);
  });
  clone.querySelectorAll("br").forEach((br) => br.replaceWith(LINE_BREAK));
  clone.querySelectorAll(".chiasm-key").forEach((el) => el.after(" "));
  markEmphasis(clone);
  return tidyLines(clone.textContent);
}

/**
 * Copy text as plain text and as HTML, so italics and bold (a Greek word in a verse,
 * the transliterated Greek in a note) survive a paste into Word, Docs or Mail
 * while a plain-text target gets exactly the text it always did. `marked` is
 * text with its italic runs bracketed (handout-rich.mjs): a handout, or Copy
 * text built with `rich: true`.
 */
function copyRich(marked) {
  return copyToClipboard(handoutPlain(marked), handoutHtml(marked));
}

/**
 * copyRich for text that is still on its way: Read View's waits on the
 * chapter's Chapter View page for its notes. Safari lets a page write to the
 * clipboard only while handling the tap, so the write starts at once with each
 * flavor as a promise. Where that form isn't taken, wait for the text and write
 * it then, which the other browsers allow for a few seconds after a tap.
 */
async function copyRichLater(markedPromise) {
  if (window.ClipboardItem && navigator.clipboard?.write) {
    try {
      const flavor = (type, convert) =>
        markedPromise.then((marked) => {
          if (!marked) throw new Error("nothing to copy");
          return new Blob([convert(marked)], { type });
        });
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": flavor("text/plain", handoutPlain),
          "text/html": flavor("text/html", handoutHtml),
        }),
      ]);
      return true;
    } catch {
      /* fall through to a plain write */
    }
  }
  const marked = await markedPromise.catch(() => "");
  return marked ? copyRich(marked) : false;
}

/**
 * A "Share text…" button for the native share sheet, or null where there is
 * none: a menu's row in the Share… flyout, a tinted chip in a finger's chips
 * (with `icon` where Study is off, flatActions).
 */
function shareButton(ref, url, getText, { level = "row", icon = null } = {}) {
  if (!navigator.share) return null;
  const btn = kitButton(labelOf("text"), { level, icon });
  btn.classList.add("lit-panel__share");
  btn.addEventListener("click", async () => {
    const text = getText();
    try {
      await navigator.share({
        title: ref + " (LIT)",
        text: text ? withReference(text, ref) : ref + " (LIT)",
        url,
      });
      closePanel();
    } catch {
      /* user cancelled the share sheet */
    }
  });
  return btn;
}

/**
 * Let Study fill its actions in a panel before it is measured and placed
 * (STUDY-DESK.md, placement 1): Highlight, Note, and Bookmark across the top,
 * and its rows (desk/actions.js). Only Study listens, and only with it
 * switched on, so without it a panel's top row is Copy alone. The detail
 * carries `action(key, onPress, options)`, which shows a top action and runs
 * `onPress({ button, show, hide })` on its press, and `place(key, node)`,
 * which puts a node in the row the list names (verse-actions.mjs; "print"
 * goes in Share…); `append` adds to the panel's end, for any other listener.
 * Both stay usable while the panel is open, since Study may answer late
 * (desk/first-stage.js replays the event into the panel still open). The verse
 * menu sends `kind: "verse"`, the selection panel `kind: "selection"`, with
 * the `book` and `chapter` it is in; a selection carries its `range` (the
 * scripture actually selected) and `acting`, which keeps the panel open once
 * one of its buttons is pressed.
 */
function offerActions(panel, detail) {
  document.dispatchEvent(
    new CustomEvent("lit:panel-actions", {
      detail: { panel, append: (node) => panel.appendChild(node), ...detail },
    })
  );
}

/** A top button's icon and word, swapped in place ("Copy", then "Copied"). */
function sayOn(button, word, icon) {
  button.replaceChildren(iconNode(icon), word);
}

/** Whether Study is switched on (a computer with the preview), whose actions a panel then takes. */
const studyOn = () => document.documentElement.dataset.desk === "on";

/**
 * Where Study is off (a phone, a tablet, a computer without the preview), a
 * finger's panel holds five actions, flat (FLAT_ACTIONS in verse-actions.mjs;
 * SITE-FEATHERBOA.md, "Beside the text"; BS-10, PH-16 to PH-20): Copy and
 * Copy link, then Share text… and Share image…, two by two with an icon
 * beside each word, then Copy with footnotes the panel's width. Each does its
 * thing in one press. No Share… group and no Print: a phone's own share sheet
 * prints. A single verse set in parts keeps "Or copy one part" under them.
 * The words are the lists' (labelOf), so an action has one name everywhere.
 * Returns what panelActions returns, for `lit:panel-actions`, which nothing
 * answers without Study.
 */
function flatActions(panel, { ref, url, copies, shareText, image, parts = null, acting = () => {} }) {
  panel.classList.add("lit-panel--flat");
  const level = "tinted";
  const runs = { copy: copies.text, link: copies.link, footnotes: copies.footnotes };
  const made = new Map();
  for (const a of FLAT_ACTIONS) {
    let node;
    if (a.key === "text") {
      node = shareButton(ref, url, () => {
        acting();
        return shareText();
      }, { level, icon: a.icon });
    } else if (a.key === "image") {
      node = imageStep({
        content: image.content,
        onStart: () => image.onStart?.(),
        onDone: closePanel,
        level,
        icon: a.icon,
      });
    } else {
      node = copyButton(labelOf(a.key), () => {
        acting();
        return runs[a.key]();
      }, { level, icon: a.icon });
    }
    if (!node) continue; // Share text… where the browser has no share sheet
    node.dataset.action = a.key;
    made.set(a.key, node);
  }
  const box = document.createElement("div");
  box.className = "lit-panel__flat";
  const across = FLAT_ACTIONS.filter((a) => a.across).map((a) => made.get(a.key));
  for (let i = 0; i < across.length; i += 2) {
    const pair = document.createElement("div");
    pair.className = "lit-panel__pair";
    pair.append(...across.slice(i, i + 2).filter(Boolean));
    if (pair.childElementCount) box.append(pair);
  }
  box.append(...FLAT_ACTIONS.filter((a) => !a.across).map((a) => made.get(a.key)).filter(Boolean));
  panel.append(box, ...(parts?.() ?? []));
  return { action: () => null, place: () => {} };
}

/**
 * The actions the verse menu and the selection panel both offer, built from
 * the one list (src/lib/verse-actions.mjs) through `verseActions`
 * (panel-pieces.js), and appended to `panel`. Copy across the top copies the
 * text in one press and then shows Copy link, Copy with footnotes, and a
 * single verse's parts beneath it. Share… is a row: a flyout of Share text…
 * (where the browser has a share sheet) and Share image…, whose questions take
 * its place inside the flyout (E111), and Study's Print, a step the same way;
 * a finger's chips keep them flat, Share text… and Share image… in one row.
 * Where Study is off a finger gets flatActions' five instead.
 * Returns the `action` and `place` that `lit:panel-actions` hands Study.
 *
 * @param {HTMLElement} panel
 * @param {{ touch: boolean, ref: string, url: string,
 *   copies: { text: () => unknown, link: () => unknown, footnotes: () => unknown },
 *   shareText: () => string, image: object, parts?: (() => HTMLElement[]) | null,
 *   acting?: () => void, pointerFocus?: boolean,
 *   trigger: () => DOMRect | null, moved: () => boolean }} o
 *   `image` is imageStep's content and its `onStart`; `trigger` is the live
 *   rectangle of what opened the panel, and `moved` whether the reader has
 *   dragged it, for placing it again when its choices change its height.
 */
function panelActions(panel, { touch, ref, url, copies, shareText, image, parts = null, acting = () => {}, pointerFocus = true, trigger, moved }) {
  if (touch && !studyOn()) return flatActions(panel, { ref, url, copies, shareText, image, parts, acting });
  const level = touch ? "tinted" : "plain";
  const acts = verseActions({
    chips: touch,
    onResize: (before) => {
      if (!before || !panel.isConnected || panel.classList.contains("lit-panel--sheet")) return;
      const dy = panelShift({
        before,
        after: panel.getBoundingClientRect(),
        trigger: trigger(),
        viewport: window.innerHeight,
        edge: PANEL_EDGE,
        moved: moved(),
      });
      if (dy) panel.style.top = `${(parseFloat(panel.style.top) || 0) + dy}px`;
    },
  });
  panel.append(acts.top, ...acts.rows);

  // Copy: the text, at once (words, reference and link, in both clipboard
  // flavors), then its choices beneath. Its word says what the press did.
  const copy = acts.action(
    "copy",
    async ({ show }) => {
      acting();
      const done = await copies.text();
      if (done !== false) {
        sayOn(copy, "Copied", "check");
        say("Copied.");
      }
      const failed = document.createElement("p");
      failed.className = "lit-panel__hint";
      failed.setAttribute("role", "alert");
      failed.textContent = COPY_FAILED;
      show([
        ...(done === false ? [failed] : []),
        ...COPY_CHOICES.map((c) =>
          copyButton(c.label, () => {
            acting();
            return copies[c.key]();
          }, { level }),
        ),
        ...(parts?.() ?? []),
      ]);
    },
    { reset: () => sayOn(copy, labelOf("copy"), "copy") },
  );

  // Share…: Share text…, Share image…, and Study's Print once it answers.
  const shareBtn = shareButton(ref, url, () => {
    acting();
    return shareText();
  }, { level: touch ? "tinted" : "row" });
  const steps = [];
  const picture = imageStep({
    content: image.content,
    onStart: () => {
      image.onStart?.();
      for (const s of steps) if (s !== picture) s.reset?.();
    },
    onDone: closePanel,
    level: touch ? "tinted" : "row",
  });
  steps.push(picture);
  let addToShare;
  if (touch) {
    acts.place("share", panelRow(shareBtn, picture));
    addToShare = (node) => acts.place("share", node);
  } else {
    // The steps live in the flyout, and a step's questions (or a failure's
    // reason) replace its button in place (E111). Closing the flyout puts
    // every step back. A failed image leaves Share text… above its reason,
    // and the step takes focus (NB3-2).
    picture.itemRole = "menuitem";
    const row = flyoutRow("Share", [shareBtn, picture].filter(Boolean), {
      label: labelOf("share"),
      icon: "share",
      pointerFocus,
      onClose: () => steps.forEach((s) => s.reset?.()),
    });
    acts.place("share", row);
    addToShare = (node) => row.addItem(node);
  }

  return {
    action: acts.action,
    place: (key, node) => {
      if (key !== "print") return acts.place(key, node);
      // Study's Print is a step like Share image…: opening one puts the other back.
      steps.push(node);
      node.onBegin = () => picture.reset();
      addToShare(node);
    },
  };
}

/** "Or copy one part": a single verse's parts, each copied on its own. */
function copyParts(view, ch, verse, ref, { touch }) {
  const parts = verseParts(view, ch, verse);
  if (parts.length < 2) return null;
  return () => {
    const heading = document.createElement("p");
    heading.className = "lit-panel__subheading";
    heading.id = "lit-parts-heading";
    heading.textContent = PARTS_LABEL;
    const list = document.createElement("div");
    list.className = "lit-panel__parts";
    list.setAttribute("role", "group");
    list.setAttribute("aria-labelledby", heading.id);
    for (const part of parts) {
      const partUrl = view.partUrl(ch, part.id);
      const btn = copyButton(partLabel(part.plain), () => copyRich(withReference(part.rich, ref) + "\n" + partUrl), {
        level: touch ? "tinted" : "row",
      });
      // The visible label is truncated; give assistive tech the full text.
      btn.setAttribute("aria-label", "Copy “" + part.plain + "”");
      list.appendChild(btn);
    }
    return [heading, list];
  };
}

function setSelectionHighlight(view, ch, start, end) {
  if (!supportsHighlight) return;
  const ranges = verseRanges(view, ch, start, end);
  if (ranges.length)
    CSS.highlights.set("lit-verse-select", new Highlight(...ranges));
}

function openVerseMenu(
  view,
  ch,
  sup,
  anchorVerse,
  start,
  end,
  { restoreFocus = null, touch = false } = {}
) {
  const ref = view.ref(ch, start, end);
  const url = view.url(ch, start, end);
  // The text the menu covers must stay within reach. Opened by a finger, the
  // menu takes the selection panel's chip layout: on a phone a short bottom
  // sheet, wider a card beside the verse number, pinned to the screen so the
  // text scrolls out from under it just the same. A mouse or the keyboard
  // gets the rows of a computer's menu beside the number, never a sheet.
  // Beside the number, either one can be dragged aside by its header. A
  // scroll never closes it; a tap or click elsewhere does, as it closes
  // every panel.
  const sheet = touch && isSmallScreen();
  const prev = currentPanel();
  const keepAt =
    prev?.kind === "verse" && prev.el.classList.contains("lit-panel--pinned")
      ? { left: parseFloat(prev.el.style.left), top: parseFloat(prev.el.style.top) }
      : null;

  const panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", ref + " options");
  panel.tabIndex = -1;
  panel.classList.add("lit-panel--menu");
  if (touch) panel.classList.add("lit-panel--chips");

  const header = document.createElement("div");
  header.className = "lit-panel__header";
  if (!sheet) {
    const grip = document.createElement("span");
    grip.className = "lit-panel__grip";
    grip.setAttribute("aria-hidden", "true");
    header.appendChild(grip);
  }
  const heading = document.createElement("p");
  heading.className = "lit-panel__heading";
  heading.textContent = ref + " (LIT)";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "kit-icon lit-panel__close";
  closeBtn.setAttribute("aria-label", "Close");
  closeBtn.append(iconNode("close"));
  closeBtn.addEventListener("click", closePanel);
  header.append(heading, closeBtn);
  panel.appendChild(header);

  // First, under the heading (BVJ, 2026-10-09): read before the actions, it
  // says the menu can cover more than one verse before a reader picks one.
  const hint = document.createElement("p");
  hint.className = "lit-panel__hint";
  hint.textContent = (touch ? "Tap" : "Click") + " another verse number to select a range.";
  panel.appendChild(hint);

  // Moved by the reader (dragged, or reopened where it was put): its choices
  // then grow it in place rather than keeping it clear of the verse.
  let moved = Boolean(keepAt);
  const detail = panelActions(panel, {
    touch,
    ref,
    url,
    copies: {
      text: async () => {
        const text = getVerseText(view, ch, start, end, { rich: true });
        if (!text) return false;
        return copyRich(withReference(text, ref) + "\n" + url);
      },
      link: () => copyToClipboard(url),
      footnotes: async () => {
        // The Study Desk reads the notes from the chapter's Chapter View page,
        // which may still be on its way (see copyRichLater).
        const scope = view.scope(ch);
        if (typeof scope?.then === "function") {
          return copyRichLater(scope.then((s) => (s ? getHandoutText(s, start, end, ref, url) : "")));
        }
        const text = scope ? getHandoutText(scope, start, end, ref, url) : "";
        if (!text) return false;
        return copyRich(text);
      },
    },
    shareText: () => getVerseText(view, ch, start, end),
    image: {
      content: () => ({
        text: getVerseText(view, ch, start, end, { numbers: false }),
        ref,
        url,
        shareText: withReference(getVerseText(view, ch, start, end), ref) + "\n" + url,
      }),
    },
    // Parts: only for a single verse. A range already spans blocks by nature,
    // so offering a part per block would bury the whole-range actions.
    parts: start === end ? copyParts(view, ch, start, ref, { touch }) : null,
    trigger: () => (sup.isConnected ? sup.getBoundingClientRect() : null),
    moved: () => moved,
  });

  offerActions(panel, { kind: "verse", view: view.name, start, end, ref, touch, ...view.detail?.(ch), ...detail });

  showPanel(sup, panel, {
    preferAbove: true,
    sheet,
    // Only keyboard activations restore focus to the verse number on close —
    // for pointer taps a focus() could scroll the page back to the verse. A
    // sheet gives it back either way, without scrolling (lit-panel.js), as
    // every sheet does.
    restoreFocus: restoreFocus ?? (sheet ? sup : null),
    onClose: () => {
      if (supportsHighlight) CSS.highlights.delete("lit-verse-select");
    },
    extra: { kind: "verse", anchorVerse, start, end, view, ch },
  });
  if (!sheet) {
    // Extending a range reopens the menu, which stays where it was put.
    if (touch || keepAt) pinToScreen(panel, keepAt);
    makeDraggable(panel, header, { onStart: () => (moved = true) });
  }
  // After showPanel: its closePanel() of a previous menu would otherwise
  // delete the selection highlight we just set.
  setSelectionHighlight(view, ch, start, end);
  panel.focus({ preventScroll: true });
}

function handleVerseActivation(view, sup, { viaKeyboard = false } = {}) {
  const verse = parseInt(sup.textContent, 10);
  if (!Number.isFinite(verse)) return;
  if (holdPanel()) return; // a note being written keeps the screen (NB-2)
  const ch = view.chapterOf(sup);

  const opts = {
    restoreFocus: viaKeyboard ? sup : null,
    touch: !viaKeyboard && pointerType() !== "mouse",
  };

  // Menu already open on this chapter: activating the selection's only verse
  // closes it; activating any other verse number extends the selection to a
  // range. A verse number in another chapter starts a new menu.
  const open = currentPanel();
  if (open?.kind === "verse" && open.view === view && open.ch === ch) {
    const { anchorVerse, start, end } = currentPanel();
    if (start === end && verse === start) {
      closePanel();
      return;
    }
    openVerseMenu(
      view,
      ch,
      sup,
      anchorVerse,
      Math.min(anchorVerse, verse),
      Math.max(anchorVerse, verse),
      opts
    );
    return;
  }

  openVerseMenu(view, ch, sup, verse, verse, verse, opts);
}

/**
 * Verse numbers act as buttons (open the copy/share menu), so expose them to
 * the keyboard and accessibility tree. Enhancement-only, like the menu itself:
 * without JS they stay plain superscripts.
 */
function enableVerseNumbers(el) {
  el.querySelectorAll("sup.vn").forEach((sup) => {
    sup.setAttribute("role", "button");
    sup.setAttribute("tabindex", "0");
    sup.setAttribute("aria-label", "Verse " + (sup.textContent || "").trim());
    sup.setAttribute("aria-haspopup", "dialog");
  });
}

function initVerseMenu(view) {
  const { container } = view;
  enableVerseNumbers(container);

  container.addEventListener("click", (e) => {
    const sup = e.target.closest("sup.vn");
    if (!sup || !container.contains(sup)) return;
    e.stopPropagation();
    handleVerseActivation(view, sup);
  });

  container.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const sup = e.target.closest?.("sup.vn");
    if (!sup || !container.contains(sup)) return;
    e.preventDefault();
    e.stopPropagation();
    handleVerseActivation(view, sup, { viaKeyboard: true });
  });
}

/* ── 3. Footnotes ───────────────────────────────────────────────────── */

// A footnote letter opens its note in the margin beside its line, or the
// popover where the window has no margin (margin-footnote.js).
function initFootnotePopovers(container, chapter = null) {
  container.querySelectorAll(".fn-ref a").forEach((a) => {
    a.setAttribute("aria-haspopup", "dialog");
  });

  container.addEventListener("click", (e) => {
    const a = e.target.closest(".fn-ref a");
    if (!a || !container.contains(a)) return;

    const noteId = (a.getAttribute("href") || "").replace("#", "");
    const note = document.getElementById(noteId);
    if (!note) return; // fall back to the default anchor jump

    e.preventDefault();
    e.stopPropagation();
    openFootnote({ a, note, noteId, container, chapter });
  });
}

/* ── 4. Selection sharing ─────────────────────────────────────────────── */

// Select any run of scripture text and a small panel offers the verse menu's
// actions, under the same names, for what the verse menu can't reach: a
// half-sentence, a phrase crossing two verses, part of a poetry quotation. The reference names the verses the selection touches in plain
// numbers ("John 3:16", never "16a" — the quoted words already show it's
// partial), and the link is the ordinary verse link on the Chapter View page,
// in Read View as well. Read View has no verse menu, so this bar is its
// only way to copy or share.
//
// It always sits beside the selection, where the reader is looking; where
// exactly follows the input. A mouse selection gets the panel just above the
// text. A touch selection has to share that space with the phone's own
// Copy / Share bubble, which a page can't add to or move, so the panel takes
// the side the bubble isn't on (placeBesideTouchSelection). A bar pinned to
// the bottom edge was tried first and was easy to miss, and it covered any
// selection made near the bottom of the screen. Ordinary Copy is left alone:
// the reference is only ever added on request. The verse menu stays the
// keyboard route, since this panel answers a pointer gesture and never takes
// focus.

let pointerDown = false;
// The selection the panel was last shown for, so a dismissed panel (Escape,
// or closing itself after a copy) stays closed until the selection changes.
let shownKey = null;
// The selection the panel was last opened for, kept across gestures (unlike
// shownKey, which a new pointerdown clears).
let openedKey = null;

/**
 * Move a boundary that sits inside a verse number or footnote letter out past
 * it. A range lying wholly inside one clones as bare digits, with no <sup>
 * left for blockText to strip, so a selected "16" would share as scripture.
 */
function excludeMarkers(range) {
  const markerAt = (node) =>
    (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement)?.closest(
      "sup.vn, sup.fn-ref"
    );
  const s = markerAt(range.startContainer);
  if (s) range.setStartAfter(s);
  const e = markerAt(range.endContainer);
  if (e) range.setEndBefore(e);
}

/**
 * What a selection would share, or null when it holds no scripture. Clamped
 * to the verse spans, so a selection running into a heading or the footnotes
 * shares only its scripture; snapped out to whole words; and joined by the
 * same joinPieces rule as the verse menu, so selecting whole verses copies
 * exactly what its Copy does. Where a view holds several chapters (a LIT
 * pane on /desk) it is also clamped to the first one it touches, since one
 * reference names one chapter.
 *
 * `startCount` and `endCount` place the two ends within their verses, as the
 * number of characters before each one (see countable). That is how a handout
 * finds the same words on a page that also prints footnote letters
 * (selectionHandout), which in Read View is a different page.
 */
function selectionShare(view, selection) {
  const { container } = view;
  if (!selection || !selection.rangeCount || selection.isCollapsed) return null;
  const first = selection.getRangeAt(0);
  const last = selection.getRangeAt(selection.rangeCount - 1);
  const range = document.createRange();
  range.setStart(first.startContainer, first.startOffset);
  range.setEnd(last.endContainer, last.endOffset);
  if (!range.intersectsNode(container)) return null;
  excludeMarkers(range);
  snapToWords(range);

  const pieces = [];
  let chapter = null;
  let extent = null; // the scripture actually shared, for placing the panel
  for (const span of container.querySelectorAll("[data-verse]")) {
    if (!range.intersectsNode(span)) continue;
    const ch = view.chapterOf(span);
    if (chapter !== null && ch !== chapter) break; // spans run in page order
    const part = document.createRange();
    part.selectNodeContents(span);
    if (part.compareBoundaryPoints(Range.START_TO_START, range) < 0) {
      part.setStart(range.startContainer, range.startOffset);
    }
    if (part.compareBoundaryPoints(Range.END_TO_END, range) > 0) {
      part.setEnd(range.endContainer, range.endOffset);
    }
    const holder = document.createElement("div");
    holder.append(part.cloneContents());
    const piece = spanPiece(
      span,
      cleanForShare(blockText(holder)),
      cleanForShare(blockText(holder, null, true))
    );
    if (!piece.text) continue; // e.g. only a verse number was caught
    chapter = ch;
    if (!extent) {
      extent = document.createRange();
      extent.setStart(part.startContainer, part.startOffset);
    }
    extent.setEnd(part.endContainer, part.endOffset);
    pieces.push(piece);
  }
  if (!pieces.length) return null;

  const text = joinPieces(pieces);
  const richText = joinPieces(pieces, { rich: true });
  const imageText = joinPieces(pieces, { numbers: false });
  const start = pieces[0].verse;
  const end = pieces[pieces.length - 1].verse;
  const startSpans = view.spans(chapter, start);
  const endSpans = view.spans(chapter, end);
  return {
    text,
    richText,
    imageText,
    chapter,
    start,
    end,
    startCount: countUpTo(startSpans, extent.startContainer, extent.startOffset),
    endCount: countUpTo(endSpans, extent.endContainer, extent.endOffset),
    startText: verseCountable(startSpans),
    endText: verseCountable(endSpans),
    rect: extent.getBoundingClientRect(),
    range: extent,
    key: chapter + ":" + start + "-" + end + ":" + text,
  };
}

/**
 * The characters a selection's position is counted in: its text with every
 * verse number, footnote letter and whitespace character left out. Both views
 * render the same source, so this string is identical on either page, where
 * whitespace (a verse number's no-break space, say) may not be.
 */
function countable(el) {
  const clone = el.cloneNode(true);
  clone.querySelectorAll("sup.vn, sup.fn-ref").forEach((s) => s.remove());
  return clone.textContent.replace(/\s+/g, "");
}

function verseCountable(spans) {
  return spans.map(countable).join("");
}

/** How many countable characters of a verse come before a point in it. */
function countUpTo(spans, node, offset) {
  const before = spans[0].ownerDocument.createRange();
  before.setStart(spans[0], 0);
  before.setEnd(node, offset);
  const holder = document.createElement("div");
  holder.append(before.cloneContents());
  return countable(holder).length;
}

/**
 * The point in a verse `n` countable characters in: just before the next one
 * for a selection's start, just after the nth for its end.
 */
function pointAtCount(spans, n, isEnd) {
  const doc = spans[0].ownerDocument;
  let seen = 0;
  for (const span of spans) {
    const walker = doc.createTreeWalker(span, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      if (t.parentElement?.closest("sup.vn, sup.fn-ref")) continue;
      for (let i = 0; i < t.data.length; i++) {
        if (/\s/.test(t.data[i])) continue;
        if (!isEnd && seen === n) return { node: t, offset: i };
        seen++;
        if (isEnd && seen === n) return { node: t, offset: i + 1 };
      }
    }
  }
  const lastSpan = spans[spans.length - 1];
  return { node: lastSpan, offset: lastSpan.childNodes.length };
}

// Nothing but punctuation: no letter, digit or space.
const PUNCTUATION_ONLY = /^[^\s\p{L}\p{N}]*$/u;

/**
 * Carry a handout's end past a footnote letter that belongs to its last word.
 * A note hangs off the word before it ("self-preservation,[a]"), so a
 * selection ending on that word should bring the note, and the punctuation
 * between them, with it. Nothing else is taken: any letter, digit or space
 * before the next note stops the search.
 */
function extendOverNotes(point) {
  const { node, offset } = point;
  if (node.nodeType !== Node.TEXT_NODE) return point;
  if (!PUNCTUATION_ONLY.test(node.data.slice(offset))) return point;
  const verse = node.parentElement?.closest("[data-verse]");
  let result = point;
  let cur = node;
  for (let step = 0; step < 6; step++) {
    while (cur && cur !== verse && !cur.nextSibling) cur = cur.parentNode;
    if (!cur || cur === verse) break;
    cur = cur.nextSibling;
    if (cur.nodeType === Node.ELEMENT_NODE && cur.matches("sup.fn-ref")) {
      const parent = cur.parentNode;
      result = { node: parent, offset: [...parent.childNodes].indexOf(cur) + 1 };
      continue;
    }
    if (cur.nodeType === Node.TEXT_NODE && PUNCTUATION_ONLY.test(cur.data)) continue;
    break;
  }
  return result;
}

/**
 * "Copy with footnotes" from a selection: the selected words with their
 * footnote letters kept as "[a]", laid out as the verse menu's handout is.
 * `scope` is the page to read letters and notes from. A verse whose text
 * there doesn't match the selection's (it shouldn't: both views render the
 * same source) is taken whole rather than guessed at.
 */
function selectionHandout(share, scope, ref, url) {
  const { container, root } = scope;
  const spansOf = (v) => [...container.querySelectorAll(`[data-verse="${v}"]`)];
  const firstSpans = spansOf(share.start);
  const lastSpans = spansOf(share.end);
  if (!firstSpans.length || !lastSpans.length) return "";

  const begin =
    verseCountable(firstSpans) === share.startText
      ? pointAtCount(firstSpans, share.startCount, false)
      : null;
  const finish =
    verseCountable(lastSpans) === share.endText
      ? extendOverNotes(pointAtCount(lastSpans, share.endCount, true))
      : null;

  const cited = [];
  const pieces = [];
  for (let v = share.start; v <= share.end; v++) {
    for (const span of spansOf(v)) {
      const part = span.ownerDocument.createRange();
      part.selectNodeContents(span);
      if (v === share.start && begin) {
        const at = part.comparePoint(begin.node, begin.offset);
        if (at > 0) continue; // the selection starts after this span
        if (at === 0) part.setStart(begin.node, begin.offset);
      }
      if (v === share.end && finish) {
        const at = part.comparePoint(finish.node, finish.offset);
        if (at < 0) continue; // the selection ends before this span
        if (at === 0) part.setEnd(finish.node, finish.offset);
      }
      const holder = document.createElement("div");
      holder.append(part.cloneContents());
      pieces.push(spanPiece(span, cleanForShare(blockText(holder, cited))));
    }
  }
  return assembleHandout(joinPieces(pieces, { rich: true }), cited, root, ref, url);
}

function openSelectionPanel(view, share, { touch }) {
  const ref = view.ref(share.chapter, share.start, share.end);
  const url = view.url(share.chapter, share.start, share.end);
  // Asked for now, so in Read View the chapter's notes are usually on
  // hand by the time "Copy with footnotes" is pressed.
  const scope = view.scope(share.chapter);

  const panel = document.createElement("div");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Share selected text from " + ref);
  panel.classList.add("lit-panel--menu", "lit-panel--selection");
  if (touch) panel.classList.add("lit-panel--chips");
  // Pressing a button would otherwise clear the selection (and move focus)
  // before the click lands.
  panel.addEventListener("mousedown", (e) => e.preventDefault());

  // The header is the handle: the panel can be dragged aside by it, as the
  // verse menu is. It has no ×, since the panel closes with the selection, on
  // a tap or click elsewhere, or on Escape.
  const header = document.createElement("div");
  header.className = "lit-panel__header";
  const grip = document.createElement("span");
  grip.className = "lit-panel__grip";
  grip.setAttribute("aria-hidden", "true");
  const heading = document.createElement("p");
  heading.className = "lit-panel__heading";
  heading.textContent = ref + " (LIT)";
  header.append(grip, heading);
  panel.appendChild(header);

  // Once a button is pressed the panel finishes on its own ("Copied," a
  // top action's choices, or the share sheet), even though a tap on a phone
  // clears the selection.
  // Dragging the panel counts as well: a finger on it clears the selection too.
  const acting = () => {
    if (currentPanel()?.el === panel) currentPanel().acting = true;
  };

  // The same actions as the verse menu, under the same names, in the same
  // order (BS-09). A mouse click never moves focus into the panel
  // (`pointerFocus: false`); the verse menu stays the keyboard's way in.
  let moved = false;
  const detail = panelActions(panel, {
    touch,
    ref,
    url,
    pointerFocus: false,
    acting,
    copies: {
      text: () => copyRich(withReference(share.richText, ref) + "\n" + url),
      link: () => copyToClipboard(url),
      footnotes: () => {
        if (typeof scope?.then === "function") {
          return copyRichLater(scope.then((s) => (s ? selectionHandout(share, s, ref, url) : "")));
        }
        const text = scope ? selectionHandout(share, scope, ref, url) : "";
        return text ? copyRich(text) : false;
      },
    },
    shareText: () => share.text,
    image: {
      content: () => ({
        text: share.imageText,
        ref,
        url,
        shareText: withReference(share.text, ref) + "\n" + url,
      }),
      onStart: acting,
    },
    // The selected words, read live: once the selection is cleared (Study's
    // Highlight clears it) the range still says where they are.
    trigger: () => {
      try {
        const r = share.range?.getBoundingClientRect();
        return r && (r.width || r.height) ? r : share.rect;
      } catch {
        return share.rect;
      }
    },
    moved: () => moved,
  });

  offerActions(panel, {
    kind: "selection",
    view: view.name,
    book: view.book,
    chapter: share.chapter,
    start: share.start,
    end: share.end,
    ref,
    range: share.range,
    // The selected words as Copy gives them, for Study's Print.
    text: share.text,
    richText: share.richText,
    touch,
    acting,
    ...view.detail?.(share.chapter),
    ...detail,
  });

  showPanel({ getBoundingClientRect: () => share.rect }, panel, {
    preferAbove: true,
    place: touch ? placeBesideTouchSelection(share.rect) : placeClearOfSelection(share.rect),
    sheet: false,
    // In a /desk LIT pane it stays where it opens while the pane scrolls (BA125).
    pinned: Boolean(view.container.closest?.("[data-panels-pin]")),
    extra: { kind: "selection" },
  });
  makeDraggable(panel, header, {
    onStart: () => {
      moved = true;
      acting();
    },
  });
}

// Every view whose text a selection may be in. One set of listeners serves
// them all, so two panes of the Study Desk never answer the same selection
// (one opening the panel, the other closing it again).
const selectionViews = new Set();
let selectionListening = false;

/** Offer the selection panel for a view's text; returns a function that stops. */
function initSelectionShare(view) {
  selectionViews.add(view);
  if (!selectionListening) listenForSelections();
  return () => selectionViews.delete(view);
}

/** The view whose text holds a node, or null. */
function viewHolding(node) {
  for (const view of selectionViews) {
    if (view.container.isConnected && view.container.contains(node)) return view;
  }
  return null;
}

/** The caret position under a point, as { node, offset }, or null. */
function caretAt(x, y) {
  if (document.caretPositionFromPoint) {
    const p = document.caretPositionFromPoint(x, y);
    return p ? { node: p.offsetNode, offset: p.offset } : null;
  }
  const r = document.caretRangeFromPoint?.(x, y);
  return r ? { node: r.startContainer, offset: r.startOffset } : null;
}

/** The selection's share in whichever view holds it, or null. */
function shareInViews(selection) {
  for (const view of selectionViews) {
    if (!view.container.isConnected) continue;
    const share = selectionShare(view, selection);
    if (share) return { view, share };
  }
  return null;
}

function listenForSelections() {
  selectionListening = true;
  let timer = null;
  const settle = () => {
    clearTimeout(timer);
    timer = setTimeout(update, 200);
  };

  // Where a mouse drag last was over a view's text, for a drag that ends off
  // it (endOffText).
  let lastCaret = null;
  let moveFrame = 0;
  document.addEventListener(
    "pointerdown",
    (e) => {
      pointerDown = true;
      lastCaret = null;
      // A new gesture may select the same words again; let it show the panel.
      if (!currentPanel()?.el.contains(e.target)) shownKey = null;
    },
    true
  );
  document.addEventListener(
    "pointermove",
    (e) => {
      if (!pointerDown || e.pointerType !== "mouse" || moveFrame) return;
      const { clientX, clientY } = e;
      moveFrame = requestAnimationFrame(() => {
        moveFrame = 0;
        const caret = caretAt(clientX, clientY);
        if (caret && viewHolding(caret.node)) lastCaret = caret;
      });
    },
    true
  );
  const release = (e) => {
    pointerDown = false;
    if (e.type === "pointerup" && e.pointerType === "mouse") endOffText(e);
    settle();
  };
  document.addEventListener("pointerup", release, true);
  document.addEventListener("pointercancel", release, true);
  document.addEventListener("selectionchange", settle);

  /**
   * A drag that ends off the text, over something drawn over the page but
   * written elsewhere in it (a Study Desk window, a margin note, another
   * /desk pane), leaves the selection's end wherever that sits in the
   * document, often after the rest of the chapter. End it where the pointer
   * last was over the text instead, and move the page's selection there, so
   * what is highlighted is what the panel offers (BA23). A drag that went past
   * the text's end still runs to it.
   */
  function endOffText(e) {
    const caret = lastCaret;
    lastCaret = null;
    const sel = document.getSelection();
    if (!caret || !sel || sel.isCollapsed || !sel.anchorNode || !sel.focusNode) return;
    const view = viewHolding(sel.anchorNode);
    if (!view || view !== viewHolding(caret.node)) return;
    const order = sel.anchorNode.compareDocumentPosition(sel.focusNode);
    const forward =
      order & Node.DOCUMENT_POSITION_FOLLOWING ? true
      : order & Node.DOCUMENT_POSITION_PRECEDING ? false
      : sel.anchorOffset <= sel.focusOffset;
    const box = view.container.getBoundingClientRect();
    const pull = pullBackSelectionEnd({
      endInText: view.container.contains(sel.focusNode),
      forward,
      pointerY: e.clientY,
      textTop: box.top,
      textBottom: box.bottom,
    });
    if (!pull) return;
    try {
      sel.extend(caret.node, caret.offset);
    } catch {
      /* the text moved under the drag; leave the selection as it is */
    }
  }

  function update() {
    // Mid-drag with a mouse: wait for the button to come up rather than
    // chasing the selection as it grows.
    if (pointerDown && pointerType() === "mouse") return;

    const found = shareInViews(document.getSelection());
    const share = found?.share ?? null;
    const current = currentPanel()?.kind === "selection" ? currentPanel() : null;
    if (!share) {
      if (current && !current.acting) closePanel();
      shownKey = null;
      return;
    }
    if (share.key === shownKey) return;
    // A footnote letter, verse number or key term clicked inside a live
    // selection opens its own panel, and the selection survives the click.
    // That panel was asked for; the selection panel it replaced must not
    // take its place back a moment later.
    if (currentPanel() && !current && share.key === openedKey) {
      shownKey = share.key;
      return;
    }
    shownKey = openedKey = share.key;
    openSelectionPanel(found.view, share, { touch: pointerType() !== "mouse" });
  }
}

/* ── The Study Desk's LIT pane ────────────────────────────────────────── */

/**
 * The verse menu and the selection panel for text that isn't a page's own
 * (STUDY-DESK.md, "Order of work", 3f): /desk's LIT pane, which holds many
 * chapters in one scroll. `view` is shaped as studyView's is, its `container`
 * the pane's text; the pane calls `enableNumbers` on each chapter it adds, and
 * `destroy` when it goes. Footnote popovers stay the pane's own (lit-pane.js).
 */
export function attachVerseTools(view) {
  initVerseMenu(view);
  const stop = initSelectionShare(view);
  return {
    enableNumbers: enableVerseNumbers,
    destroy() {
      stop();
      const open = currentPanel();
      if (open?.view === view || (open?.trigger instanceof Node && view.container.contains(open.trigger))) closePanel();
    },
  };
}

/* ── Kickoff (after all module-level declarations) ────────────────────── */

// /desk imports this module for its LIT pane, which starts the tools itself.
const onDesk = !!document.querySelector("[data-desk-page]");
const container = onDesk
  ? null
  : (document.querySelector("article.chapter > .chapter-paragraphs") ?? document.querySelector(".chapter-paragraphs"));
if (container) init(container);
