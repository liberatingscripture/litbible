// src/scripts/go-deeper-sheet.js
//
// A chapter's Go deeper and its footnotes on a phone or a tablet
// (SITE-FEATHERBOA.md, "Beside the text" and "Sizes, space, and the
// measure"; PH-23 to PH-25, WB-21, WB-22, SZ-18, SZ-19). Under 1100px
// without Study (always, on a phone or a tablet, where Study never
// runs), a chapter's Go deeper section and its list of footnotes leave the
// reading flow (reading-page.css) and open here instead: one sheet
// rising from the window's foot on a phone (under 700px), a panel sliding
// over the window's right edge on a tablet (700 to 1099), with two tabs,
// "Footnotes" (the chapter's whole list, each note whole) and then "Go
// deeper" (Listen, Read, Key terms, and Book; BVJ put Footnotes first at
// Checkpoint A, Q174). Three ways in:
//
// - The heading's "Go deeper" (ScriptureHeader.astro's, and read-on.js's on
//   a chapter it loads), at the Go deeper tab. This hears the click first,
//   in the capture phase, so read-on.js's own answer (scrolling to the
//   section) stands aside.
// - "In the footnotes →" under a footnote (margin-footnote.js): this answers its
//   `lit:footnote-home` and cancels it, at the Footnotes tab, with the note
//   marked and focus on it.
// - An address naming a note or the section (#fn-a, #go-deeper-title), as a
//   link from elsewhere does.
//
// On a phone the page's own chapter draws no heading row until a chapter
// loads above it (PH-06), so its Go deeper waits at the chapter's end, a
// link in the section's place (.deeper-stand-in).
//
// Each tab is read off the page as it opens: the section, cloned whole, and
// the notes, each with its letter, "Verse 16" (which closes it and takes the
// reader to the verse), and its words, links included. A modal <dialog>, as
// the menu sheet is: the page behind dims and goes still, focus moves in and
// stays inside, and Escape, a press on the dimmed page, its ×, a finger's
// drag down on a phone, or a link within the page closes it and gives focus
// back. A link in it goes where it says: the reference preview would open
// under the dialog, so none opens from inside it.
//
// Nothing here acts from 1100px, where the sections are in the flow or
// Study's, nor with Study on at any width, nor with the verse
// numbers off, where a chapter's heading isn't drawn and its sections stay
// at its end. Paper and readers without JavaScript keep them in the flow.

import { iconNode } from "../lib/icons.mjs";
import { PHONE_QUERY } from "../lib/phone-bars.mjs";
import { readOnPrefix } from "../lib/read-on.mjs";
import { dragSheet, holdBars, reducedMotion, sheetHandle } from "./bottom-sheet.js";
import { footnoteItem } from "./footnote-item.js";
import { closePanel } from "./lit-panel.js";
import { roomFor } from "./window-room.js";

/** Where the sheet and the panel run: below the Notebook's width. */
export const SHEET_QUERY = "(max-width: 1099px)";

const TABS = [
  { key: "notes", label: "Footnotes" },
  { key: "deeper", label: "Go deeper" },
];

/**
 * Wires the page in `doc`. Returns the sheet's controls (`open`, `close`,
 * `dialog`) and a function that takes its listeners away (a test's next
 * page), or null where nothing applies.
 *
 * @param {{ doc?: Document, win?: Window }} [env]
 */
export function start({ doc = globalThis.document, win = globalThis.window } = {}) {
  const root = doc?.documentElement;
  const page = doc?.querySelector("article.chapter[data-last-read-book]");
  const dialogs = typeof win?.HTMLDialogElement === "function" && "showModal" in win.HTMLDialogElement.prototype;
  if (!page || !dialogs || root.dataset.desk === "on") return null;

  const life = new AbortController();
  const { signal } = life;
  const narrow = win.matchMedia(SHEET_QUERY);
  const phone = win.matchMedia(PHONE_QUERY);
  root.setAttribute("data-deeper-sheet", "");

  /** Whether the sheet answers now: under 1100px, Study off, the verse numbers on. */
  const applies = () => narrow.matches && root.dataset.desk !== "on" && root.dataset.vn !== "off";

  // ---------- The chapters on the page ----------

  /** A chapter's parts on the page: its article, sections, text, and name. */
  function entry(article, book, chapter) {
    const own = article === page;
    const heading = own ? doc.getElementById("chapter-title") : article.querySelector(".read-on__heading");
    return {
      article,
      book,
      chapter,
      own,
      deeper: article.querySelector(":scope > .go-deeper"),
      notes: article.querySelector(":scope > .footnotes-wrap"),
      text: article.querySelector(":scope > .chapter-paragraphs"),
      label: heading?.textContent.trim() || `${book} ${chapter}`,
    };
  }

  /** The chapter `book` `chapter` on the page, its own or one read on into, or null. */
  function chapterAt(book, chapter) {
    if (!book || !chapter) return null;
    if (page.dataset.lastReadBook === book && Number(page.dataset.lastReadChapter) === chapter) return entry(page, book, chapter);
    const loaded = doc.querySelector(`.read-on__chapter[data-book="${win.CSS.escape(book)}"][data-chapter="${chapter}"]`);
    return loaded ? entry(loaded, book, chapter) : null;
  }

  /** The chapter an element on the page is in, or null. */
  function chapterOf(el) {
    const loaded = el?.closest?.(".read-on__chapter[data-book][data-chapter]");
    if (loaded) return entry(loaded, loaded.dataset.book, Number(loaded.dataset.chapter));
    return el && page.contains(el) ? entry(page, page.dataset.lastReadBook, Number(page.dataset.lastReadChapter)) : null;
  }

  /** A note's letter in its chapter's text. */
  const letterOf = (at, id) => at.text?.querySelector(`a[href="#${win.CSS.escape(id)}"]`) ?? null;

  /** The number of the verse a note hangs on, or null. */
  function verseOf(at, id) {
    const n = Number(letterOf(at, id)?.closest("[data-verse]")?.getAttribute("data-verse"));
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  // ---------- The dialog, built on first use ----------

  let dialog = null;
  let titleEl = null;
  let body = null;
  const tabs = new Map();
  const panes = new Map();
  let shown = null; // the chapter drawn
  let back = null; // where focus goes when it closes

  function build() {
    if (dialog) return;
    dialog = doc.createElement("dialog");
    dialog.className = "deeper-sheet";
    dialog.setAttribute("aria-labelledby", "deeper-sheet-title");

    const panel = doc.createElement("div");
    panel.className = "deeper-sheet__panel";
    const handle = sheetHandle();
    const head = doc.createElement("div");
    head.className = "deeper-sheet__head";
    titleEl = doc.createElement("h2");
    titleEl.className = "deeper-sheet__title";
    titleEl.id = "deeper-sheet-title";
    const shut = doc.createElement("button");
    shut.type = "button";
    shut.className = "kit-icon deeper-sheet__close";
    shut.setAttribute("aria-label", "Close");
    shut.append(iconNode("close"));
    shut.addEventListener("click", () => close());
    head.append(titleEl, shut);

    const list = doc.createElement("div");
    list.className = "kit-tabs deeper-sheet__tabs";
    list.setAttribute("role", "tablist");
    list.setAttribute("aria-labelledby", titleEl.id);
    body = doc.createElement("div");
    body.className = "deeper-sheet__body";
    for (const { key, label } of TABS) {
      const tab = doc.createElement("button");
      tab.type = "button";
      tab.className = "kit-tab";
      tab.id = `deeper-sheet-tab-${key}`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", `deeper-sheet-pane-${key}`);
      tab.textContent = label;
      tab.addEventListener("click", () => select(key, { focus: true }));
      list.append(tab);
      tabs.set(key, tab);
      const pane = doc.createElement("div");
      pane.className = `deeper-sheet__pane deeper-sheet__pane--${key}`;
      pane.id = `deeper-sheet-pane-${key}`;
      pane.setAttribute("role", "tabpanel");
      pane.setAttribute("aria-labelledby", tab.id);
      pane.tabIndex = 0;
      body.append(pane);
      panes.set(key, pane);
    }
    // The arrows, Home, and End move between the tabs, each shown as it is reached.
    list.addEventListener("keydown", (e) => {
      const keys = [...tabs.keys()];
      const at = keys.indexOf([...tabs].find(([, t]) => t === doc.activeElement)?.[0]);
      if (at < 0) return;
      const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: keys.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select(keys[(to + keys.length) % keys.length], { focus: true });
    });

    panel.append(handle, head, list, body);
    dialog.append(panel);
    doc.body.append(dialog);

    dialog.addEventListener("close", closed);
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        // Its own: the page's Escape (a verse's highlight cleared) stays out of it.
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const stops = [...dialog.querySelectorAll("a[href], button:not([disabled]), summary, [tabindex='0']")].filter(
        (el) => el.getClientRects().length > 0 && !el.closest("[hidden]"),
      );
      if (stops.length < 2) return;
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (e.shiftKey && doc.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && doc.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
    dialog.addEventListener("click", (e) => {
      // A press on the dimmed page lands on the dialog itself, which the panel fills.
      if (e.target === dialog) {
        close();
        return;
      }
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!a) return;
      // A link goes where it says: the page's own handlers (the reference
      // preview, reading on) stay out of it.
      e.stopPropagation();
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
      const to = new URL(a.href, win.location.href);
      if (to.origin === win.location.origin && to.pathname === win.location.pathname && to.hash) close({ focus: false });
    });
    // The reference preview's hover stays out of it too: it would open under the dialog.
    for (const type of ["pointerover", "pointerout"]) dialog.addEventListener(type, (e) => e.stopPropagation());

    // A finger drags the phone's sheet down by its handle or its head; a
    // tablet's panel has its × and Escape.
    dragSheet(dialog, [handle, head], {
      onClose: () => close(),
      enabled: () => phone.matches,
      draggingClass: "deeper-sheet--sliding",
      leavingClass: "deeper-sheet--leaving",
    });
  }

  // ---------- Drawing a chapter ----------

  function fill(at) {
    shown = at;
    titleEl.textContent = at.label;

    const deeper = at.deeper.cloneNode(true);
    deeper.classList.add("go-deeper--sheet");
    deeper.removeAttribute("id");
    deeper.removeAttribute("aria-labelledby");
    deeper.querySelector(":scope > h2")?.remove();
    for (const el of deeper.querySelectorAll("[id]")) el.removeAttribute("id");
    panes.get("deeper").replaceChildren(deeper);

    const items = [...(at.notes?.querySelectorAll("ol.footnotes > li[id]") ?? [])];
    if (!items.length) {
      const none = doc.createElement("p");
      none.className = "deeper-notes__none";
      none.textContent = `${at.label} has no footnotes.`;
      panes.get("notes").replaceChildren(none);
      return;
    }
    // Each note as Study's Footnotes tab draws it (footnote-item.js).
    const list = doc.createElement("ol");
    list.className = "deeper-notes";
    for (const li of items) {
      const { li: item } = footnoteItem({
        id: li.id,
        letter: li.querySelector(".footnote-backlink")?.textContent.trim() ?? "",
        verse: verseOf(at, li.id),
        body: li.querySelector(".fn-body"),
        label: at.label,
        onVerse: (verse) => goToVerse(at, verse, li.id),
        cls: "deeper-notes",
        verseClass: "kit-btn kit-btn--plain",
      });
      list.append(item);
    }
    panes.get("notes").replaceChildren(list);
  }

  /** Shows tab `key`, its words from their top. */
  function select(key, { focus = false } = {}) {
    for (const [k, tab] of tabs) {
      const on = k === key;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      panes.get(k).hidden = !on;
      if (on && focus) tab.focus();
    }
    body.scrollTop = 0;
  }

  /** Marks the note `id` in the Footnotes tab, brings it to the tab's top, and puts focus on it. */
  function markNote(id) {
    let mark = null;
    for (const item of panes.get("notes").querySelectorAll(".deeper-notes__item")) {
      const on = item.dataset.fn === id;
      if (on) {
        item.setAttribute("aria-current", "true");
        mark = item;
      } else {
        item.removeAttribute("aria-current");
      }
    }
    if (!mark) return false;
    body.scrollTop += mark.getBoundingClientRect().top - body.getBoundingClientRect().top;
    mark.tabIndex = -1;
    mark.focus({ preventScroll: true });
    return true;
  }

  // ---------- Opening and closing ----------

  /**
   * Opens chapter `at` at tab `tab` ("deeper" or "notes"), with note `note`
   * marked; focus goes back to `from` when it closes.
   */
  function open(at, { tab = "deeper", note = null, from = null } = {}) {
    if (!at?.deeper) return false;
    closePanel(); // a footnote or the verse sheet goes first: one thing open at a time
    build();
    fill(at);
    back = from;
    if (!dialog.open) {
      roomFor(dialog);
      dialog.showModal();
    }
    holdBars("deeper", true);
    select(tab, { focus: !note });
    if (note && !markNote(note)) tabs.get(tab).focus();
    return true;
  }

  /** Closes it; focus goes back to what opened it unless `focus` is false. */
  function close({ focus = true } = {}) {
    if (!focus) back = null;
    if (dialog?.open) dialog.close();
  }

  // Whichever way it closed (its ×, Escape, a press outside, a drag, a link).
  function closed() {
    holdBars("deeper", false);
    const to = back;
    back = null;
    if (to?.isConnected) to.focus({ preventScroll: true });
  }

  /** "Verse 16": closes it and takes the reader to the verse, a third of the way down, with focus on its number. */
  function goToVerse(at, verse, id) {
    close({ focus: false });
    const number = at.text?.querySelector(`[data-verse="${verse}"] sup.vn`) ?? letterOf(at, id);
    if (!number) return;
    win.scrollTo({
      top: Math.max(0, win.scrollY + number.getBoundingClientRect().top - win.innerHeight / 3),
      behavior: reducedMotion() ? "instant" : "smooth",
    });
    number.focus({ preventScroll: true });
  }

  // ---------- The ways in ----------

  // The heading's Go deeper, before read-on.js's own answer (bubble phase).
  doc.addEventListener(
    "click",
    (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const go = e.target instanceof Element ? e.target.closest("a[data-go-deeper]") : null;
      if (!go || !applies() || dialog?.contains(go)) return;
      if (open(chapterAt(go.dataset.book, Number(go.dataset.chapter)), { tab: "deeper", from: go })) e.preventDefault();
    },
    { capture: true, signal },
  );

  // "In the footnotes →": the Footnotes tab at its note. A chapter without a Go
  // deeper section keeps its list in the flow, so the link goes there.
  doc.addEventListener(
    "lit:footnote-home",
    (e) => {
      if (e.defaultPrevented || !applies()) return;
      const { id, book, chapter } = e.detail ?? {};
      const at = chapterAt(book, Number(chapter)) ?? chapterOf(doc.getElementById(id));
      if (!at?.deeper || !at.notes) return;
      // The note's id on the page, prefixed on a chapter read on into; an
      // unprefixed one is found there too.
      const noteId = [id, readOnPrefix(at.book, at.chapter) + id].find((x) => {
        const li = x ? doc.getElementById(x) : null;
        return li && at.notes.contains(li);
      });
      if (!noteId) return;
      e.preventDefault();
      open(at, { tab: "notes", note: noteId, from: letterOf(at, noteId) });
    },
    { signal },
  );

  /** An address naming a note or the section opens it there. */
  function fromAddress() {
    if (!applies()) return;
    let id = "";
    try {
      id = decodeURIComponent(win.location.hash.slice(1));
    } catch {
      return;
    }
    const target = id ? doc.getElementById(id) : null;
    const at = target ? chapterOf(target) : null;
    if (!at?.deeper) return;
    if (at.deeper.contains(target)) {
      open(at, { tab: "deeper" });
    } else if (at.notes?.contains(target) && target.matches("li")) {
      // The page goes to the note's letter, where the list's entry sat.
      letterOf(at, id)?.scrollIntoView({ block: "center", behavior: "instant" });
      open(at, { tab: "notes", note: id, from: letterOf(at, id) });
    }
  }
  win.addEventListener("hashchange", fromAddress, { signal });

  // At 1100px and wider the sections are in the flow again.
  narrow.addEventListener?.(
    "change",
    () => {
      if (!narrow.matches) close({ focus: false });
    },
    { signal },
  );

  // Back to a page kept whole (the back-forward cache) finds it closed.
  win.addEventListener(
    "pageshow",
    (e) => {
      if (e.persisted) close({ focus: false });
    },
    { signal },
  );

  // ---------- The page's own chapter on a phone ----------

  let standIn = null;
  const own = entry(page, page.dataset.lastReadBook, Number(page.dataset.lastReadChapter));
  if (own.deeper) {
    standIn = doc.createElement("p");
    standIn.className = "deeper-stand-in";
    const a = doc.createElement("a");
    a.className = "kit-btn kit-btn--plain";
    a.href = "#go-deeper-title";
    a.dataset.goDeeper = "";
    a.dataset.book = own.book;
    a.dataset.chapter = String(own.chapter);
    a.textContent = "Go deeper";
    standIn.append(a);
    own.deeper.before(standIn);
  }

  fromAddress();

  return {
    open: (book, chapter, options) => open(chapterAt(book, chapter), options),
    close,
    get dialog() {
      return dialog;
    },
    stop() {
      life.abort();
      close({ focus: false });
      dialog?.remove();
      standIn?.remove();
      root.removeAttribute("data-deeper-sheet");
    },
  };
}

start();
