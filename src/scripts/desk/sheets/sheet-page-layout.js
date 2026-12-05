// src/scripts/desk/sheets/sheet-page-layout.js
//
// How a sheet's page lies on its desk (Featherboa's Phase 11; SITE-FEATHERBOA.md,
// "A sheet's page"), measured here by the rule in desk-sheet-page.mjs. Alone,
// the page shows at true size wherever the desk holds it; beside another
// pane it scales down to 80% at most (CSS zoom on the page, the controls line
// zoomed back so it keeps its size); past either, it reflows, as wide as the
// desk with no pages. At true size and scaled, the page is drawn as pages,
// broken where print breaks it, by the paginator the copy on /sheets uses
// (sheet-pages.js).
//
// The page is the editor, so its pages are kept around the reader:
// - **A part being typed in is held** (`data-held`): the first key that
//   changes its words takes its own breaks out, and from then on it is laid
//   out unbroken where it falls, until focus leaves it, while the parts
//   around it still break. So no spacer ever moves under the caret. A press
//   in the part's formatting bar holds it too (`desk:rich-command`, which
//   sheet-text.js sends before it acts), and what the bar changes in itself
//   lays nothing out, since it lies over the page.
// - **Words that come with no key land with the caret after them**: an input
//   method's commit (dictation, the emoji panel) holds its part only in its
//   `beforeinput`, after Chrome has counted where its caret goes, so the
//   caret is put after the words once they are in (`noteCommit`).
// - **An undo or a redo takes every part's breaks out first**, not only the
//   held part's: the browser's undo reaches back into any part it remembers
//   typing in, and finds its words by the text nodes it typed into, which a
//   break splits (it did nothing, or took back half the words, and a redo
//   then doubled them). The part with the cursor is held, and the page is
//   laid out again once the undo has landed, before the next frame is drawn.
// - **Laid out again when the page changes**: a part added, moved, or redrawn,
//   a copy chosen, at once; words typed, a quarter second after the last key,
//   and only where they changed the held part's height, since nothing after
//   it moved otherwise and a layout ends the browser's undo step (SH-39);
//   when fonts load; and when the desk's width changes how the page is drawn
//   (`changed` is the editor's way to say so, for the sheet's Text size).
// - **The reader's place holds** through every layout: the caret, the control
//   with focus, or the first line in view stays where it was on the screen. A
//   caret at a page's top stays there, though a layout joins its line to the
//   one before and splits it again (paginate).
// - **Not while a part is dragged into order**: its cards would move under the
//   pointer. The drop lays the page out.
// - **The paper's running head and foot** (OS-21; Study's page, `margins`):
//   each layout draws them on every page with the numbers, and a renamed
//   sheet's head changes its words in place (`retitle`), laying nothing out,
//   since they lie over the page.

import { pageFit } from "../../../lib/desk-sheet-page.mjs";
import { lengthPx, paginate, removeSpacers, setPageHead, unpaginate } from "./sheet-pages.js";

const PART = ".desk-sheet__module";
/** Words typed: the page waits for a pause. */
const TYPING_MS = 250;
/** Anything else (a part added, a copy chosen): about a frame. */
const CHANGE_MS = 16;
/** What the first line in view is read from, the head's and the parts' own blocks. */
const LINES = [
  ".desk-sheet__title",
  ".desk-sheet__subtitle",
  ".desk-sheet__planned",
  ".desk-sheet__none",
  ".desk-sheet__only",
  ".desk-sheet__passage-ref",
  ".desk-sheet__ruled",
  ".desk-sheet__break",
  "p",
  "li",
  "h2",
  "h3",
  ".hbq-line",
].join(", ");

/** Whether a pane is drawn beside the one holding `el` (Study's panes; /sheets has none). */
export function besidePane(el) {
  const panes = el.closest?.(".desk-ws__panes");
  if (!panes) return false;
  let shown = 0;
  for (const pane of panes.children) if (pane.classList.contains("desk-pane") && pane.offsetWidth > 0) shown++;
  return shown > 1;
}

/** Whether a key changes the words it is typed into: a letter, Enter, Backspace, Delete, or a shortcut that pastes, cuts, or formats (an undo or a redo is `undoes`'s). */
function editsWords(e) {
  if (e.isComposing) return true;
  if (e.ctrlKey || e.metaKey) return !e.altKey && /^[biuvx]$/i.test(e.key);
  return e.key.length === 1 || e.key === "Enter" || e.key === "Backspace" || e.key === "Delete";
}

/** Whether an event asks the browser to undo or redo: Ctrl or ⌘ with Z or Y (Shift+Z redoes), or the input an Edit menu's Undo and Redo send. */
function undoes(e) {
  if (e.type === "beforeinput") return e.inputType === "historyUndo" || e.inputType === "historyRedo";
  return e.type === "keydown" && (e.ctrlKey || e.metaKey) && !e.altKey && /^[yz]$/i.test(e.key);
}

/** A part's formatting bar and its link form, laid over the page (sheet-text.js; desk-sheet-page.css). */
const BAR = ".desk-rich-toolbar, .desk-rich-link";
/** What moves no words in a style: how far above its top a part's controls
 *  line reaches, which only the bar reads (sheet-cards.js), and how much there
 *  is past a list's or a float's foot, which only its fade reads
 *  (scroll-fade.js). */
const MOVES_NOTHING = /--(?:sheet-head-room|more(?:-\w+)?):\s*[^;]*;?\s*/g;

/** The words in a page's margins (sheet-pages.js), laid over it: the running head and foot (OS-21). */
const MARGINS = ".sheet-page-head, .sheet-page-foot";

/**
 * Whether a change moves no words: one in a formatting bar (a menu opened, a
 * message said, a button pressed), the editor's class that shows its bar,
 * the part's room for its bar, a fade, or the running head's words (retitle).
 */
function onBar(r) {
  const node = r.target.nodeType === 1 ? r.target : r.target.parentElement;
  if (node?.closest?.(BAR) || node?.closest?.(MARGINS)) return true;
  if (r.type !== "attributes") return false;
  if (r.attributeName === "class") return Boolean(node?.classList?.contains("desk-rich-editor"));
  if (r.attributeName !== "style") return false;
  const without = (v) => (v ?? "").replace(MOVES_NOTHING, "").trim();
  return without(r.oldValue) === without(node.getAttribute("style"));
}

/** Whether an attribute was set to the value it had. */
const sameValue = (r) => r.oldValue === r.target.getAttribute(r.attributeName);

const topOf = (el) => (el?.isConnected ? el.getBoundingClientRect().top : null);
const heightOf = (el) => el.getBoundingClientRect().height;

/** A collapsed range at the selection's focus, or null where its focus has left the page. */
function caretRange(sel) {
  if (!sel.rangeCount || !sel.focusNode?.isConnected) return null;
  const caret = document.createRange();
  caret.setStart(sel.focusNode, sel.focusOffset);
  return caret;
}

/** Where a collapsed range is drawn, or null where it isn't (an empty line). */
function caretTop(range) {
  const r = range?.getClientRects?.()[0] ?? range?.getBoundingClientRect?.();
  return r && (r.top || r.height) ? r.top : null;
}

/**
 * Lay a sheet's page out on its desk, and keep it laid out.
 *
 * @param {{ desk: HTMLElement, page: HTMLElement, paper: { width: string, height: string, margin: string },
 *   margins?: (() => { head: string, foot: string }) | null }} options
 *   `desk`, the scrolling surface the page lies on; `page`, the editor's
 *   page; `paper`, the reader's paper (PAPERS in desk-sheet-copy.mjs);
 *   `margins`, the running head's and foot's words as they are now, which
 *   the pages draw where the paper prints them (OS-21; Study's page)
 * @returns {{ refit: () => void, now: () => void, changed: () => void,
 *   keep: (work: () => void) => void, retitle: () => void, destroy: () => void }}
 *   `refit` measures the desk again; `now` lays the pages out at once (a
 *   sheet just drawn); `changed` lays them out in a moment; `keep` does
 *   `work`, which changes what lies on the desk above the page, keeping the
 *   reader's place; `retitle` changes the running head's words in place
 */
export function createPageLayout({ desk, page, paper, margins = null }) {
  const paperWidth = lengthPx(paper.width);
  let fit = null; // { mode, scale } as applied
  let held = null; // the part being typed in
  let heldHeight = null; // its height when the page was last laid out around it
  let typingOnly = false; // the layout waiting is for words typed into the held part alone
  let dragging = false;
  let timer = null;
  let destroyed = false;
  const paged = () => Boolean(fit) && fit.mode !== "reflow";

  // ---- the reader's place ----

  /** Something to measure before and after a layout: the caret, the control with focus, or the first line in view. */
  function placeMark() {
    const active = document.activeElement;
    if (active && active !== page && page.contains(active)) {
      const sel = document.getSelection?.();
      if (active.isContentEditable && sel?.rangeCount && active.contains(sel.focusNode)) {
        // The caret itself, read each time: it follows its words through the
        // spacers going in and out, and one at a page's top is put back there
        // (paginate), which a range of this file's own would not be.
        return () => caretTop(caretRange(sel)) ?? topOf(active);
      }
      return () => topOf(active);
    }
    const top = desk.getBoundingClientRect().top;
    for (const line of page.querySelectorAll(LINES)) {
      const r = line.getBoundingClientRect();
      if (r.height && r.bottom > top) return () => topOf(line);
    }
    return null;
  }

  /** Do `work`, keeping what the reader is at where it was on the screen. */
  function keepPlace(work) {
    const measure = placeMark();
    const before = measure?.();
    work();
    const after = before == null ? null : measure();
    if (after != null && Math.abs(after - before) >= 0.5) desk.scrollTop += after - before;
  }

  // ---- the pages ----

  function layNow() {
    clearTimeout(timer);
    timer = null;
    typingOnly = false;
    if (destroyed || !paged() || dragging) return;
    if (held && !page.contains(held)) release();
    paginate(page, paper, { zoom: fit.scale, hold: (el) => el === held, ...(margins?.() ?? {}) });
    heldHeight = held ? heightOf(held) : null;
  }

  /** Whether the held part is as tall as when the page was last laid out around it. */
  function heldUnmoved() {
    return Boolean(held) && page.contains(held) && heldHeight != null && Math.abs(heightOf(held) - heldHeight) < 0.5;
  }

  function lay() {
    if (destroyed || !paged() || dragging) return;
    if (typingOnly && heldUnmoved()) {
      // Words typed that left their part as tall as it was moved nothing
      // after it, so nothing is laid out again. Laying out takes the page's
      // breaks and numbers out and puts them back, and Chrome ends the undo
      // step being typed whenever a page removes a node: each pause would
      // end one, and a slow typist's every letter be an undo of its own (SH-39).
      clearTimeout(timer);
      timer = null;
      typingOnly = false;
      watcher.takeRecords();
      return;
    }
    keepPlace(layNow);
    watcher.takeRecords(); // the layout's own changes ask for nothing
  }

  /** Lay the pages out in `ms`; `typing`, for words typed into the held part alone, which may need nothing (lay). */
  function schedule(ms, typing = false) {
    if (destroyed || !paged()) return;
    // Anything else already waiting is laid out with them.
    typingOnly = typing && (timer == null || typingOnly);
    clearTimeout(timer);
    timer = setTimeout(lay, ms);
  }

  /** Show the page as `next` says: its size, and its pages or none. */
  function apply(next) {
    fit = next;
    desk.dataset.fit = next.mode;
    if (next.mode === "scaled") {
      page.style.zoom = String(next.scale);
      page.style.setProperty("--sheet-unzoom", String(1 / next.scale));
      desk.style.setProperty("--sheet-zoom", String(next.scale));
    } else {
      page.style.removeProperty("zoom");
      page.style.removeProperty("--sheet-unzoom");
      desk.style.removeProperty("--sheet-zoom");
    }
    if (next.mode === "reflow") {
      clearTimeout(timer);
      timer = null;
      page.dataset.reflow = "";
      unpaginate(page);
    } else {
      delete page.dataset.reflow;
      layNow();
    }
  }

  /** Measure the desk, and change how the page lies on it if that changed. */
  function refit() {
    if (destroyed) return;
    const room = desk.clientWidth;
    // A desk that isn't drawn (a tab behind another) keeps its last fit.
    if (!room) return;
    const next = pageFit(room, paperWidth, { beside: besidePane(desk) });
    if (fit && next.mode === fit.mode && next.scale === fit.scale) return;
    keepPlace(() => apply(next));
    watcher.takeRecords();
  }

  // ---- the part being typed in ----

  function release() {
    held?.removeAttribute("data-held");
    held = null;
    heldHeight = null;
  }

  /**
   * Hold the part `target` is in, taking its breaks out, and lay the rest out around it.
   * @returns {boolean} whether it took any breaks out
   */
  function hold(target) {
    if (!paged()) return false;
    const part = target?.closest?.(PART);
    if (!part || part === held || !page.contains(part)) return false;
    release();
    held = part;
    part.setAttribute("data-held", "");
    // Its words close up over the gap, and the parts after it are laid out
    // again around it, before the key's own change lands.
    let took = false;
    keepPlace(() => {
      took = removeSpacers(part);
      if (took && !dragging) layNow();
    });
    heldHeight = heightOf(part);
    watcher.takeRecords();
    return took;
  }

  // ---- words that come with no key ----

  // An input method's commit (dictation, the emoji panel) sends no key, so
  // its part is held only in its beforeinput. Chrome has counted by then
  // where its caret goes after the words (the characters drawn before it,
  // plus the words'), and taking the part's breaks out draws again a space
  // that ended a line before a break: a caret just after that space came
  // out one short (FEATHERBOA-LEDGER.md, "Phase 11a"). So where that hold
  // took breaks out, the point the words go in is noted, as a live range,
  // which the browser's own changes around it move as they move the words;
  // once the words are in, before anything else hears their input, the
  // caret is put after them, if they are there and it isn't. Only the caret
  // moves: the words, and the browser's undo of them, are the browser's.
  let commit = null; // { at: Range, words: string, host: Element }

  /** Note where a commit's words go in, after its hold took breaks out. */
  function noteCommit(e) {
    const host = e.target;
    const sel = document.getSelection?.();
    if (!sel?.rangeCount || typeof e.data !== "string" || !e.data) return;
    const r = sel.getRangeAt(0);
    if (!host.contains(r.startContainer)) return;
    const at = document.createRange();
    at.setStart(r.startContainer, r.startOffset);
    const c = { at, words: e.data, host };
    commit = c;
    // Its input comes in the same task, or not at all (the commit cancelled).
    setTimeout(() => {
      if (commit === c) commit = null;
    }, 0);
  }

  /** Where a noted commit's words end, when they are where it noted: null where they aren't. */
  function commitEnd({ at, words, host }) {
    let node = at.startContainer;
    let offset = at.startOffset;
    if (node.nodeType !== Node.TEXT_NODE) {
      // Between two nodes (an empty paragraph): the words are a text node of their own there.
      node = node.childNodes[offset];
      offset = 0;
    }
    if (node?.nodeType !== Node.TEXT_NODE || !node.isConnected || !host.contains(node)) return null;
    // The browser may set a space at the words' edge as a no-break space, which keeps it drawn.
    const plain = (s) => s.replace(/\u00a0/g, " ");
    if (plain(node.data.slice(offset, offset + words.length)) !== plain(words)) return null;
    return { node, offset: offset + words.length };
  }

  /** Once a noted commit's words are in, the caret after them. */
  function placeCommit(e) {
    const c = commit;
    commit = null;
    if (!c || e.inputType !== "insertText" || e.target !== c.host) return;
    const end = commitEnd(c);
    const sel = document.getSelection?.();
    if (!end || !sel?.rangeCount || !sel.isCollapsed) return;
    if (sel.focusNode === end.node && sel.focusOffset === end.offset) return;
    sel.collapse(end.node, end.offset);
  }

  /**
   * Before an undo or a redo: every part's breaks out, the part with the
   * cursor held, and the page laid out again once the browser has undone,
   * before the next frame is drawn (or, where none is drawn, in a moment).
   */
  function unpageForUndo(target) {
    if (!paged()) return;
    const part = target?.isContentEditable ? target.closest?.(PART) : null;
    if (part && part !== held && page.contains(part)) {
      release();
      held = part;
      part.setAttribute("data-held", "");
    }
    keepPlace(() => removeSpacers(page));
    watcher.takeRecords();
    schedule(CHANGE_MS);
    requestAnimationFrame(() => {
      if (timer != null) lay();
    });
  }

  const onEdit = (e) => {
    commit = null;
    if (undoes(e)) unpageForUndo(e.target);
    else if (e.target?.isContentEditable && hold(e.target) && e.type === "beforeinput" && e.inputType === "insertText") noteCommit(e);
  };
  const onKey = (e) => {
    if (undoes(e) || editsWords(e)) onEdit(e);
  };
  const onFocusOut = (e) => {
    if (!held || held.contains(e.relatedTarget)) return;
    // Focus may come straight back (a menu of the part's own closing).
    setTimeout(() => {
      if (!held || held.contains(document.activeElement)) return;
      release();
      schedule(CHANGE_MS);
    }, 0);
  };
  const onDragStart = () => {
    dragging = true;
  };
  const onDragEnd = () => {
    if (!dragging) return;
    dragging = false;
    schedule(CHANGE_MS);
  };
  const onChange = () => schedule(CHANGE_MS);
  // The ResizeObserver below measures the desk; a window's resize does too, for a page that doesn't hear it.
  const onResize = () => refit();
  // A press in a part's formatting bar (sheet-text.js) changes the part's
  // words as a key does, so it holds the part first: the command then acts
  // on the words whole, not on a text node a break has split.
  const onCommand = (e) => hold(e.target);

  page.addEventListener("keydown", onKey, true);
  page.addEventListener("desk:rich-command", onCommand);
  for (const type of ["beforeinput", "compositionstart", "paste", "cut", "drop"]) page.addEventListener(type, onEdit, true);
  page.addEventListener("input", placeCommit, true);
  page.addEventListener("focusout", onFocusOut);
  page.addEventListener("dragstart", onDragStart);
  page.addEventListener("dragend", onDragEnd);
  page.addEventListener("drop", onDragEnd);
  window.addEventListener("resize", onResize);
  document.fonts?.addEventListener?.("loadingdone", onChange);

  // Words typed into the part with focus wait for a pause, and are laid out
  // then only where the held part's height changed (lay); anything else is
  // laid out at once.
  const watcher = new MutationObserver((all) => {
    // A layout's own changes are taken before they are heard (takeRecords).
    // An attribute set to the value it had changes nothing, so it lays
    // nothing out: a redraw may set some while the reader types, and a
    // layout ends the browser's undo step (SH-39). Nor does what moves no
    // words: the formatting bar, its menus, and its link form, laid over
    // the page (onBar).
    const records = all.filter((r) => !onBar(r) && (r.type !== "attributes" || !sameValue(r)));
    if (!paged() || !records.length) return;
    const typing = document.activeElement?.closest?.(PART);
    const quiet = typing && page.contains(typing) && records.every((r) => typing.contains(r.target));
    schedule(quiet ? TYPING_MS : CHANGE_MS, quiet && typing === held);
  });
  watcher.observe(page, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeOldValue: true,
    attributeFilter: ["class", "hidden", "style", "data-copy", "data-for-copy", "data-leader-only"],
  });
  const sizer = typeof ResizeObserver === "function" ? new ResizeObserver(() => refit()) : null;
  sizer?.observe(desk);

  return {
    refit,
    now() {
      if (!fit) refit();
      else {
        typingOnly = false;
        lay();
      }
    },
    changed: onChange,
    keep(work) {
      // What comes above the page (the "what prints" notice) moves the page,
      // so what the reader is at is held where it was on the screen; at the
      // desk's top with nothing in the page focused, the page moves down
      // instead, so what came is seen.
      const active = document.activeElement;
      const inPage = Boolean(active) && active !== page && page.contains(active);
      if (destroyed || (desk.scrollTop <= 0 && !inPage)) work();
      else keepPlace(work);
    },
    retitle() {
      const head = margins?.()?.head;
      if (!destroyed && head != null && paged()) setPageHead(page, head);
    },
    destroy() {
      destroyed = true;
      clearTimeout(timer);
      timer = null;
      watcher.disconnect();
      sizer?.disconnect();
      page.removeEventListener("keydown", onKey, true);
      page.removeEventListener("desk:rich-command", onCommand);
      for (const type of ["beforeinput", "compositionstart", "paste", "cut", "drop"]) page.removeEventListener(type, onEdit, true);
      page.removeEventListener("input", placeCommit, true);
      commit = null;
      page.removeEventListener("focusout", onFocusOut);
      page.removeEventListener("dragstart", onDragStart);
      page.removeEventListener("dragend", onDragEnd);
      page.removeEventListener("drop", onDragEnd);
      window.removeEventListener("resize", onResize);
      document.fonts?.removeEventListener?.("loadingdone", onChange);
    },
  };
}
