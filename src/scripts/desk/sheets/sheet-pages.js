// src/scripts/desk/sheets/sheet-pages.js
//
// A sheet drawn as pages (BVJ, 2026-11-10): sheets of the chosen paper, one
// under another with a gap between, the way a word processor's print layout
// shows a document, rather than one long white block. Only the screen
// changes: print.css and the paper's @page rule still lay the printed copy
// out, and the spacers this adds are display: none on paper. Two things are
// laid out this way: the copy on /sheets, and since Featherboa's Phase 11 the
// editor's page (sheet-page-layout.js), which passes `zoom` and `hold`.
//
// The copy stays one element, so its links, its focus order and what a screen
// reader hears are untouched. A page is made by pushing what would cross the
// foot of one page's text area down to the top of the next, with an empty
// spacer: before a block that should start the next page, or, inside a
// paragraph, before the first word of the line that would cross. The print
// rules are followed as sheet-copy.css states them for print: a sheet's own
// page break starts a new page, a part marked break-inside: avoid moves whole
// when it fits on a page, a heading marked break-after: avoid goes with what
// follows it, and a paragraph breaks only where its orphans and widows let it
// (print.css's three lines at either side of a break, which sheet-copy.css
// and desk-sheet-page.css repeat). The sheets behind the text are the copy's
// background (sheet-copy.css, `.sheet-copy[data-paged]`), so nothing else is
// drawn.
//
// The page's numbers, and where the paper prints them its running head and
// foot (OS-21), are drawn in its margins where the paper's @page rule puts
// them, over the page, so they move nothing (`head`, `foot`).
//
// Copy and Save as read the copy on screen: `unpaged` hands them a copy with
// the spacers and the margins' words taken out (sheet-word.js), so a file
// never carries a gap. In
// the editor a spacer is `contenteditable="false"` and holds no text, so the
// sheet's sanitizer drops it from what a part's words save as.

import { setWords } from "../dom.js";

const GAP = 24; // px between two sheets on screen
const SPACER = "sheet-page-gap";
// Marks a spacer that split a text node to go where it is, so taking it out
// joins those words again, and only those (removeSpacers).
const SPLIT = "data-split";
// A page's number, as the paper's @page rule prints it (pageRule in
// desk-sheet-copy.mjs): page 1's centered in the bottom margin, the rest's at
// the top right. Drawn over the page, so it moves nothing.
const NUMBER = "sheet-page-number";
// The running head and foot, where the paper's rule has them (OS-21): the
// sheet's name at the top left of every page, and the credit line centered
// at the foot, page 1's number its first line. Drawn over the page too.
const HEAD = "sheet-page-head";
const FOOT = "sheet-page-foot";
const ADDED = `.${SPACER}, .${NUMBER}, .${HEAD}, .${FOOT}`;
// print.css's page-margin boxes keep 0.7cm from the text: the top margin's
// words end that far above it, the bottom margin's start that far below.
const FROM_TEXT = (0.7 / 2.54) * 96;
const EPS = 0.5;

/** A CSS length in inches or millimeters, in CSS pixels. */
export function lengthPx(value) {
  const m = /^([\d.]+)(in|mm)$/.exec(String(value).trim());
  if (!m) return NaN;
  return Number(m[1]) * (m[2] === "in" ? 96 : 96 / 25.4);
}

/** The article with the spacers taken out, for anything that reads the copy. */
export function unpaged(article) {
  if (!article.querySelector(ADDED)) return article;
  const clone = article.cloneNode(true);
  for (const s of clone.querySelectorAll(ADDED)) s.remove();
  clone.normalize();
  return clone;
}

/**
 * Take the spacers out of `root` (the whole copy, or the editor's page or one
 * part of it), joining the words a spacer split, and only those. A text node
 * is split only where its spacer then goes, which is marked (`SPLIT`,
 * `lineCrossing`). The two halves are joined by `normalize`, which keeps the
 * caret and every live range (the editor's saved selection) where they were,
 * the first half keeping its place; the browser's own text nodes, two side by
 * side or an empty one, are kept from it (`keepApart`), since in the editor
 * the browser's undo finds its words by the text nodes it typed into.
 *
 * @returns {boolean} whether there were any
 */
export function removeSpacers(root) {
  const spacers = [...root.querySelectorAll(`.${SPACER}`)];
  if (!spacers.length) return false;
  const joined = new Set();
  for (const s of spacers) if (s.hasAttribute(SPLIT)) joined.add(s.parentNode);
  const putBack = keepApart(joined);
  for (const s of spacers) {
    if (s.hasAttribute(SPLIT) || !joined.size) {
      s.remove();
      continue;
    }
    // One that split nothing may stand between two of the browser's text
    // nodes, which taking it out would leave side by side to be joined.
    const stand = document.createComment("");
    s.replaceWith(stand);
    putBack.push(() => stand.remove());
  }
  for (const p of joined) p.normalize();
  for (const put of putBack) put();
  return true;
}

/**
 * Keep the text nodes under `parents` as they are through a `normalize`: a
 * comment between two side by side, and a character in an empty one. Returns
 * what takes each away again.
 */
function keepApart(parents) {
  const putBack = [];
  for (const p of parents) {
    const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    for (let t = walk.nextNode(); t; t = walk.nextNode()) {
      if (!t.length) {
        const empty = t;
        empty.appendData("\u200b");
        putBack.push(() => empty.deleteData(0, 1));
      }
      if (t.nextSibling?.nodeType === Node.TEXT_NODE) {
        const between = document.createComment("");
        t.after(between);
        putBack.push(() => between.remove());
      }
    }
  }
  return putBack;
}

/**
 * A caret at the top of a page, at the start of words split off for it: the
 * element holding them and how many of its characters come before it. Taking
 * the spacers out joins those words to the ones before and leaves the caret
 * at their end, which is also where a click past the end of the line above
 * puts it, at the foot of the page before; so a layout of the part the caret
 * is in (fonts loading, before its first key) remembers which it was.
 */
function caretAtPageTop(root) {
  const sel = document.getSelection?.();
  if (!sel?.rangeCount || !sel.isCollapsed || sel.focusOffset !== 0) return null;
  const node = sel.focusNode;
  if (node?.nodeType !== Node.TEXT_NODE || !root.contains(node)) return null;
  const gap = node.previousSibling;
  if (!gap?.classList?.contains(SPACER) || !gap.hasAttribute(SPLIT)) return null;
  return { within: node.parentNode, offset: textBefore(node.parentNode, node) };
}

/** How many characters of `within` come before `node`. */
function textBefore(within, node) {
  const r = document.createRange();
  r.setStart(within, 0);
  r.setEnd(node, 0);
  return r.toString().length;
}

/** Take the pages away: the copy as one block again. */
export function unpaginate(article) {
  removeSpacers(article);
  for (const n of article.querySelectorAll(`.${NUMBER}, .${HEAD}, .${FOOT}`)) n.remove();
  delete article.dataset.paged;
  for (const p of ["--sheet-page-height", "--sheet-page-gap", "height"]) article.style.removeProperty(p);
}

const display = (el) => getComputedStyle(el).display;
const isBlock = (el) => /^(block|list-item|flow-root|table|flex|grid)$/.test(display(el));
const atomicInline = (el) => el.nodeType === Node.ELEMENT_NODE && /^inline-(block|grid|flex|table)$/.test(display(el));
// Flex and grid boxes, figures and the like move whole; only plain block flow is entered.
const enterable = (el) => /^(block|list-item|flow-root)$/.test(display(el));
/** Whether a block takes room in the flow: not hidden, and not laid over it (the editor's controls line, a hidden label). */
const inFlow = (el) => {
  const s = getComputedStyle(el);
  return s.display !== "none" && s.position !== "absolute" && s.position !== "fixed";
};
/**
 * How many of a paragraph's lines a page break leaves together: `orphans` at
 * one page's foot, `widows` at the next one's top, as the browser's print
 * keeps them (print.css sets 3 on every p and li, which the copy's
 * stylesheets repeat for the screen; a browser's own is 2). A browser that
 * keeps neither breaks between any two lines, on paper too: 1.
 */
const keep = (el, prop) => {
  const n = parseInt(getComputedStyle(el)[prop], 10);
  return n > 0 ? n : 1;
};

/**
 * Lay the copy out as pages of `paper` ({ height, margin } as CSS lengths).
 * Safe to call again: it starts from the copy as one block each time.
 *
 * @param {HTMLElement} article a copy from renderCopy, or the editor's page
 * @param {{ height: string, margin: string }} paper
 * @param {{ zoom?: number, hold?: (el: Element) => boolean, head?: string | null, foot?: string | null }} [options]
 *   `zoom`, the CSS zoom the page is drawn at, so what is measured is read
 *   back at the page's own size; `hold`, a block to leave where it falls (the
 *   part being typed in), neither entered nor moved whole, though it still
 *   starts the next page when it would begin below this one's text; `head`
 *   and `foot`, the running head's and foot's words (paperHead and
 *   PAPER_FOOT in desk-sheet-copy.mjs), drawn on every page where given
 * @returns {number} how many pages (0 when it couldn't lay them out)
 */
export function paginate(article, paper, { zoom = 1, hold = null, head = null, foot = null } = {}) {
  // Put back at its page's top when its line is split there again (lineCrossing).
  let pageTop = caretAtPageTop(article);
  unpaginate(article);
  const H = lengthPx(paper.height);
  const M = lengthPx(paper.margin);
  const Z = zoom > 0 ? zoom : 1;
  if (!(H > 0) || !(M >= 0) || !article.isConnected || !article.offsetHeight) return 0;
  const step = H + GAP;
  const textHeight = H - 2 * M;
  article.dataset.paged = "";
  article.style.setProperty("--sheet-page-height", `${H}px`);
  article.style.setProperty("--sheet-page-gap", `${GAP}px`);

  // Read at the page's own size: a zoomed page's boxes are measured zoomed.
  const y = (v) => (v - article.getBoundingClientRect().top) / Z;
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { top: y(r.top), bottom: y(r.bottom), height: r.height / Z };
  };
  const pageOf = (top) => Math.floor(top / step);
  const textTop = (page) => page * step + M;
  const textBottom = (page) => page * step + H - M;
  // The text nodes split off for a spacer to go before (lineCrossing).
  const splitOff = new WeakSet();

  /** A spacer before `node` whose foot lands on `target`: a block's, or one inside a paragraph. */
  function pushTo(node, target, inline) {
    const s = document.createElement(inline ? "span" : "div");
    s.className = SPACER;
    if (splitOff.has(node)) s.setAttribute(SPLIT, "");
    s.setAttribute("aria-hidden", "true");
    // In the editor's words, a place the cursor can't go and nothing types into.
    s.setAttribute("contenteditable", "false");
    s.style.display = "block";
    s.style.height = "1px";
    // A block's own space above is dropped at the top of a page, as on paper.
    if (!inline) s.style.marginBottom = `-${getComputedStyle(node).marginTop}`;
    node.parentNode.insertBefore(s, node);
    s.style.height = `${Math.max(0, target - box(s).top)}px`;
  }

  /**
   * Move `el` to the top of the next page, taking what must stay with it: a
   * heading before it (break-after: avoid), found past the edge of a box `el`
   * opens (a part's text that begins with a list, a passage's first line), and
   * a floated figure beside it (a passage's code). E99.
   */
  function startNextPage(el, page) {
    let first = el;
    for (let i = 0; i < 4; i++) {
      let lead = first;
      let prev = lead.previousElementSibling;
      while (prev && !inFlow(prev)) prev = prev.previousElementSibling;
      while (!prev && lead.parentNode && lead.parentNode !== article) {
        lead = lead.parentNode;
        prev = lead.previousElementSibling;
        while (prev && !inFlow(prev)) prev = prev.previousElementSibling;
      }
      if (!prev || prev.classList.contains(SPACER) || pageOf(box(prev).top) !== page) break;
      const style = getComputedStyle(prev);
      if (style.float === "none" && style.breakAfter !== "avoid") break;
      first = prev;
    }
    // A heading already first on its page can't take what follows with it.
    if (first !== el && box(first).top <= textTop(page) + 1) first = el;
    // What starts a box starts it on the next page with the box: the spacer
    // goes before the box, not inside it, so a part whose words all move
    // leaves nothing of itself on the page before, its bar and controls line
    // included (E292).
    for (;;) {
      let prev = first.previousElementSibling;
      while (prev && !inFlow(prev)) prev = prev.previousElementSibling;
      const up = first.parentNode;
      // A box already at its page's top stays, or the page would be left empty.
      if (prev || !up || up === article || box(up).top <= textTop(page) + 1) break;
      first = up;
    }
    pushTo(first, textTop(page + 1), false);
  }

  /**
   * Where to break a paragraph crossing the foot of `page`'s text: the node to
   * put a spacer before, `"first"` when the paragraph should start the next
   * page whole, or null when no line crosses. The break goes before the line
   * that crosses, or as many lines sooner as leaves `widows` of them to begin
   * the next page; where that would leave fewer than `orphans` at this page's
   * foot, the paragraph starts the next page whole, as print does. One that
   * began on an earlier page, or begins this one, can't, and breaks where its
   * line crosses.
   */
  function lineCrossing(el, page) {
    const limit = textBottom(page);
    const next = textTop(page + 1);
    const widows = keep(el, "widows");
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    // The first character of each line, from the paragraph's first: a line
    // starts where a character's middle is below the lowest point of the line
    // before (a raised verse number or footnote letter reaches above its
    // line's words, never into the line above).
    const lines = [];
    let foot = -Infinity;
    let cross = -1;
    read: for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      const text = node.nodeValue;
      for (let i = 0; i < text.length; i++) {
        if (/\s/.test(text[i])) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (!r.height) continue;
        const top = y(r.top);
        const bottom = y(r.bottom);
        const mid = (top + bottom) / 2;
        if (mid > foot) {
          // As many lines from the one that crosses as the next page needs.
          if (cross >= 0 && lines.length - cross >= widows) break read;
          lines.push({ node, i, mid });
          foot = bottom;
        } else foot = Math.max(foot, bottom);
        if (cross < 0 && bottom > limit + EPS) {
          if (top >= next - EPS) return null; // already on the next page
          cross = lines.length - 1;
        }
      }
    }
    if (cross < 0) return null;
    // The paragraph's first line on this page, and the line the break goes before.
    const found = lines.findIndex((line) => line.mid > textTop(page));
    const first = found < 0 ? cross : found;
    let at = Math.min(cross, lines.length - widows);
    if (at - first < keep(el, "orphans")) {
      if (first === 0 && box(el).top > textTop(page) + 1) return "first";
      at = cross;
    }
    return breakBefore(el, lines[at].node, lines[at].i);
  }

  /**
   * What a spacer goes before so that the line starting at `node`'s `i`th
   * character begins the next page, or `"first"` when that is the
   * paragraph's first line: before the outermost inline that starts with
   * this character (a verse number, an italic run), or before the atomic
   * inline holding it (a blank), never inside either. A text node is split
   * only where the spacer then goes, which says so, so taking the spacers
   * out joins those words again and no others (removeSpacers).
   */
  function breakBefore(el, node, i) {
    let atomic = null;
    for (let p = node.parentNode; p && p !== el; p = p.parentNode) if (atomicInline(p)) atomic = p;
    let at = atomic ?? node;
    if (!atomic && i > 0 && node.nodeValue.slice(0, i).trim()) {
      at = node.splitText(i);
      splitOff.add(at);
      if (pageTop && at.parentNode === pageTop.within && textBefore(pageTop.within, at) === pageTop.offset) {
        document.getSelection().collapse(at, 0);
        pageTop = null;
      }
    }
    while (at.parentNode !== el && !at.previousSibling && !atomicInline(at.parentNode)) at = at.parentNode;
    if (at.parentNode === el && !hasContentBefore(at)) return "first";
    return at;
  }
  const hasContentBefore = (node) => {
    for (let p = node.previousSibling; p; p = p.previousSibling) {
      if (p.nodeType === Node.TEXT_NODE ? p.nodeValue.trim() : p.nodeType === Node.ELEMENT_NODE) return true;
    }
    return false;
  };

  /** Break a paragraph at each page foot it crosses. */
  function breakLines(el) {
    let page = pageOf(box(el).top);
    for (let guard = 0; guard < 200; guard++) {
      const b = box(el);
      if (b.bottom <= textBottom(page) + EPS) return;
      const at = lineCrossing(el, page);
      if (at === "first") {
        if (b.top > textTop(page) + 1) startNextPage(el, page);
        page++;
        continue;
      }
      if (at) pushTo(at, textTop(page + 1), true);
      page++;
    }
  }

  /** Place one block. `forced`: a page break comes right before it. */
  function place(el, forced) {
    let b = box(el);
    if (!b.height) return false; // nothing to move; a forced break waits for the next block
    let page = pageOf(b.top);
    if (forced && b.top > textTop(page) + 1) pushTo(el, textTop(page + 1), false);
    else if (b.top >= textBottom(page) - EPS) startNextPage(el, page);
    if (hold?.(el)) return true;
    if (b.top !== box(el).top) {
      b = box(el);
      page = pageOf(b.top);
    }
    if (b.bottom <= textBottom(page) + EPS) return true;
    const avoid = /^avoid/.test(getComputedStyle(el).breakInside);
    if (avoid && b.height <= textHeight && b.top > textTop(page) + 1) {
      startNextPage(el, page);
      return true;
    }
    if (!enterable(el)) {
      // A box that moves whole: to the next page if it fits there.
      if (b.height <= textHeight && b.top > textTop(page) + 1) startNextPage(el, page);
      return true;
    }
    const kids = [...el.children].filter((k) => !k.classList.contains(SPACER) && isBlock(k) && inFlow(k));
    if (kids.length) placeAll(kids);
    else breakLines(el);
    return true;
  }

  function placeAll(blocks) {
    let brk = false;
    for (const el of blocks) {
      if (el.classList.contains(SPACER) || !inFlow(el)) continue;
      if (el.classList.contains("sheet-copy__break")) {
        brk = true;
        continue;
      }
      // A block that always starts a page (the answer key, E100).
      if (getComputedStyle(el).breakBefore === "page") brk = true;
      if (place(el, brk)) brk = false;
      // A block that always ends one (a page break part in the editor).
      if (getComputedStyle(el).breakAfter === "page") brk = true;
    }
  }

  placeAll([...article.children]);

  // Fill the last page out to its foot.
  const end = box(article).bottom - (parseFloat(getComputedStyle(article).paddingBottom) || 0);
  const pages = Math.max(1, pageOf(Math.max(0, end - EPS)) + 1);
  article.style.height = `${pages * step - GAP}px`;
  // Where the paper's margin boxes put their words (print.css): a number's
  // and the head's foot FROM_TEXT above the text, and the foot's top (page
  // 1's number, then the credit) FROM_TEXT below it.
  for (let page = 0; page < pages; page++) {
    const top = page * step;
    const n = drawn(page ? NUMBER : `${NUMBER} ${NUMBER}--first`, String(page + 1));
    if (head != null) {
      const h = drawn(HEAD, head);
      h.style.top = `${top + M - FROM_TEXT}px`;
      article.append(h);
    }
    if (foot != null) {
      const f = drawn(FOOT, foot);
      f.style.top = `${top + H - M + FROM_TEXT}px`;
      // Page 1's number is the foot's first line, as on paper.
      if (!page) f.prepend(n, "\n");
      article.append(f);
      if (!page) continue;
    }
    n.style.top = `${page ? top + M - FROM_TEXT : H - M + FROM_TEXT}px`;
    article.append(n);
  }
  return pages;
}

/** One of the words drawn in a page's margins, which no reader hears: the paper's are heard as the copy. */
function drawn(className, words) {
  const el = document.createElement("span");
  el.className = className;
  el.setAttribute("aria-hidden", "true");
  el.textContent = words;
  return el;
}

/**
 * The running head's words on every page, changed in place (SH-39: a sheet's
 * name typed lays nothing out, and removes no node from the page).
 */
export function setPageHead(article, head) {
  for (const h of article.querySelectorAll(`:scope > .${HEAD}`)) setWords(h, head);
}
