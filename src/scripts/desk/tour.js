// src/scripts/desk/tour.js
//
// The tour (STUDY-DESK.md D8; BVJ: "a tutorial sequence ... that runs on a
// user's first encounter and can be replayed later"). A run of small cards in
// three parts (marking the text, the Notebook, finding and keeping), each
// beside the thing it is about on the page in front of the reader, and each
// showing that thing working: the verse menu opened, the note editor with an
// example in it, an example note in the margin, a footnote's Pin, the
// panel's tabs, the search box answering a query (BVJ,
// 2026-10-13: "more thorough in walking through how to use the features",
// with steps that act).
//
// It never starts by itself. It starts when the reader asks: "Start here:
// Take the tour" at the Notebook's head, "Show me how" under a chapter with
// nothing kept, "Take the tour" in the Notebook's title menu, "New here? Take
// the tour" in the line a first mark brings (first-use.js), the search box's
// `tour` command (each a `lit:desk-command` event on `document`), or
// `?desk-tour` on a chapter's address, which the help page links to. Anywhere the reader is mid-reading
// it is therefore their own doing, never over scripture unasked (CLAUDE.md,
// "One announcement popover at a time", whose spirit this keeps; the tour is
// not an announcement and doesn't use that slot).
//
// It leaves nothing behind (BVJ, 2026-10-13): no step writes a record, and
// when it ends everything it changed is put back.
//   - The note editor opens in its example mode (note-editor.js's
//     setEditorPreview): read-only words, and Save does nothing.
//   - The example note is drawn by the tour, outside the notebook (a
//     `desk-tour-demo` element), and removed with the step: on the three
//     panes, its circle in the left pane; elsewhere, the note in the margin.
//   - Menus, the footnote popover and any selection it made are closed.
//   - The Notebook goes back as it was, shown or folded, on the same tab,
//     with the key that remembers the tab unchanged (panel.js's snapshot and
//     restore).
//   - The search box gets its words back and its tray closes.
//   - The page scrolls back to where the reader was, and while the tour runs
//     `data-desk-tour` on <html> keeps "Continue reading" (and a bookmark that
//     moves as the reader reads) from recording the places it scrolls through.
// What the reader does themselves during the tour (a highlight they choose,
// a pin they press) is theirs, and stays.
//
// Keyboard and screen readers: each card is a non-modal dialog that takes
// focus, Back / Next / Done, "Skip this part" and "Skip the tour" are real
// buttons, Escape ends the tour, and focus goes back to where the reader
// was. Reduced motion is respected (the card doesn't animate in and the page
// jumps to a target instead of scrolling). The card is part of the desk's
// frame (data-desk-dock), so clicks in it don't close a floating panel and
// the single-key shortcuts stand down while focus is in it.
//
// "Seen" (localStorage['lit-desk-tour']) is the list of step ids; every step
// of a run is marked as the run starts, so closing early is the same as
// finishing, and a later phase that adds a step offers just that.

import { closePanel, currentPanel } from "../lit-panel.js";
import { createTourRunner } from "./tour-runner.js";
import { readingSurface } from "../desk-frame.js";
import { WAYS_HREF, parseTourState, planTour, withSeen, TOUR_STEPS } from "../../lib/desk-first-use.mjs";
import { NOTE_GAP, NOTE_LINES, freeBeside, layoutCircles, marginMode, noteHeading, noteWidth, paneIcons } from "../../lib/desk-notes.mjs";
import { COMMAND_EVENT, getTourRaw, saveTourList } from "./first-use.js";
import { SYNC_META, readLink } from "../../lib/desk-sync-link.mjs";
import { editorHolds, setEditorPreview } from "./note-editor.js";
import { pageChapter } from "./page.js";
import { glyph } from "./glyphs.js";
import { targetSize } from "./notes-margin.js";
import { prosePage } from "./note-sources.js";

const SETTLE_MS = 450; // a selection panel opens 200ms after the selection settles
const EXAMPLE_NOTE =
  "An example. Your own words go here: a question, a connection, something to come back to.";
const EXAMPLE_MARGIN =
  "An example note. Yours sit here in the margin, beside the words they’re on. A long one shows three lines until you hover over it or select it, and then the rest of it appears, the way this one does.";

const visible = (e) => Boolean(e && e.getClientRects().length && e.getBoundingClientRect().width > 4);
// Every chapter's words the page holds: its own, and each it reads on into
// (read-on.js's `.read-on__chapter`; WB-14), as page.js's
// `readingChapterBoxes` reads them, so a tour taken further down the book
// acts where the reader is.
const CHAPTER_TEXT = [
  "article.chapter > .chapter-paragraphs",
  ".read-on__chapter[data-book][data-chapter] > .chapter-paragraphs",
];
const inChapters = (sel) => CHAPTER_TEXT.map((text) => `${text} ${sel}`).join(", ");
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** "study" (a chapter) or "prose" (an article or the glossary). */
function viewOfPage() {
  return pageChapter() ? "study" : "prose";
}

/**
 * @param {{ panel: { el: HTMLElement, open: Function, close: Function,
 *   isOpen: () => boolean, showTab: (id: string, opts?: object) => boolean,
 *   snapshot: () => object, restore: (s: object) => void },
 *   canKeep?: boolean, store?: object | null }} options
 *   `canKeep` is false where this browser keeps no notebook: the steps about
 *   marking the text and keeping it are left out, since there they don't work
 *   (BA34). `store` says whether the notebook syncs with an account, which
 *   the "kept" step's words follow (step 4j).
 */
export function createTour({ panel, canKeep = true, store = null }) {
  const runner = createTourRunner();
  let state = { verse: null, snap: null };
  const view = viewOfPage();

  // Read ahead, since a tour starts at once: a browser is linked on the
  // account pages, so reading it as the page opens and on coming back to the
  // window is enough.
  let linked = false;
  const readLinked = async () => {
    try {
      linked = readLink(await store?.getMeta(SYNC_META)) != null;
    } catch (_) {
      /* unread: the words for a notebook kept here alone */
    }
  };
  readLinked();
  window.addEventListener("focus", readLinked);

  // What a step opened, to undo before the next step and at the end.
  const later = (fn) => runner.later(fn);

  /* ── The page's pieces ────────────────────────────────────────── */

  const column = () => {
    const surface = readingSurface();
    return surface ? document.querySelector(surface.column[0]) : null;
  };

  const inView = (e) => {
    const r = e.getBoundingClientRect();
    return r.top >= 90 && r.bottom <= window.innerHeight - 40;
  };

  // The text a selection is made in: a chapter's paragraphs, or an article's
  // or a glossary entry's own words.
  const textParagraphs = () => {
    if (view === "prose") {
      const page = prosePage();
      return page ? page.targets.flatMap((t) => Array.from(t.root.querySelectorAll("p"))) : [];
    }
    return Array.from(document.querySelectorAll(inChapters("p")));
  };

  // The verse every step on a chapter uses, chosen once per run: the first
  // verse number in view, in whichever chapter the reader has read on to,
  // else the page's first.
  const pickVerse = () => {
    const numbers = Array.from(document.querySelectorAll(inChapters("sup.vn"))).filter(visible);
    return numbers.find(inView) ?? numbers[0] ?? null;
  };

  // Instant, not the stylesheet's smooth scroll, so the step measures where
  // things are once they're there.
  const bringIntoView = async (el) => {
    if (!el || inView(el)) return;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    await frame();
  };

  /* ── What the steps do ────────────────────────────────────────── */

  // The verse menu, opened as a reader opens it: a click on its number.
  // `live` says whether the run that asked is still going: a step that waited
  // for a frame after the tour ended opens nothing over the page (GF8b-5).
  async function openVerseMenu(live) {
    if (!state.verse) return null;
    closePanel();
    await bringIntoView(state.verse);
    if (!live()) return null;
    state.verse.click();
    await frame();
    return live() ? currentPanel()?.el ?? null : null;
  }

  // A selection of a few words, as a reader would make one, and the panel it
  // opens.
  async function selectWords(live) {
    const paras = textParagraphs().filter((p) => p.textContent.trim().length > 40);
    const p = paras.find(inView) ?? paras[0];
    if (!p) return null;
    await bringIntoView(p);
    if (!live()) return null;
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) =>
        n.nodeValue.trim().length > 24 && !n.parentElement.closest("sup, .sr-only, [aria-hidden='true']")
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_SKIP,
    });
    const node = walker.nextNode();
    if (!node) return null;
    const text = node.nodeValue;
    const start = text.search(/\S/);
    // About five words, ending at a word's end.
    let end = start;
    for (let words = 0; words < 5 && end < text.length; words++) {
      const next = text.slice(end).search(/\S\s/);
      if (next < 0) {
        end = text.length;
        break;
      }
      end += next + 1;
    }
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, end);
    closePanel();
    // A gesture's start and end around it, as a reader's selection has: the
    // selection panels show the same words again only after a new gesture.
    const pointer = (type) =>
      p.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: "mouse", isPrimary: true }));
    pointer("pointerdown");
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    pointer("pointerup");
    later(() => {
      window.getSelection()?.removeAllRanges();
      closePanel();
    });
    await wait(SETTLE_MS);
    return live() ? currentPanel()?.el ?? null : null;
  }

  // An example note in the margin, drawn by the tour beside `line` as
  // notes-margin.js draws one: right of the text, its heading level with the
  // line, where the margin holds notes in full; null where it doesn't.
  function exampleNote(line) {
    const col = view === "prose" ? prosePage()?.box : line?.closest(".chapter-paragraphs");
    const box = col?.getBoundingClientRect();
    if (!box || !line) return null;
    const root = document.documentElement;
    const free = freeBeside({
      right: box.right,
      viewport: root.clientWidth || window.innerWidth,
      // The minimized Notebook's tab takes its share of the margin.
      tab: root.hasAttribute("data-desk-panel") && !root.hasAttribute("data-desk-shown"),
    });
    if (marginMode(free) !== "full") return null;
    const wrap = document.createElement("div");
    wrap.className = "desk-notes desk-tour-demo";
    wrap.setAttribute("aria-hidden", "true");
    const note = document.createElement("div");
    note.className = "desk-note";
    note.style.left = `${box.right + window.scrollX + NOTE_GAP}px`;
    note.style.width = `${noteWidth(free)}px`;
    note.innerHTML = `<div class="desk-note__toggle"><span class="desk-note__head"></span><span class="desk-note__text"></span></div>`;
    // "Your note · verse 16" beside a verse's number, "Your note" beside a paragraph.
    const verse = line.matches("sup.vn") ? parseInt(line.textContent, 10) : NaN;
    note.querySelector(".desk-note__head").textContent = noteHeading({ verse });
    note.querySelector(".desk-note__text").textContent = EXAMPLE_MARGIN;
    wrap.append(note);
    document.body.append(wrap);
    const toggle = note.querySelector(".desk-note__toggle");
    const pad = parseFloat(getComputedStyle(toggle).paddingTop) || 8;
    const head = pad + (note.querySelector(".desk-note__head").offsetHeight || 17.5);
    const noteLine = parseFloat(getComputedStyle(note.querySelector(".desk-note__text")).lineHeight) || 22;
    const lineHeight = parseFloat(getComputedStyle(col).lineHeight) || 30;
    // The heading's line, with the padding above and below it, is level with the line's.
    note.style.top = `${line.getBoundingClientRect().top + window.scrollY + (lineHeight - (head + pad)) / 2}px`;
    if (toggle.scrollHeight > head + NOTE_LINES * noteLine + 0.5) {
      note.classList.add("desk-note--cut");
      note.style.setProperty("--desk-note-max", `${head + NOTE_LINES * noteLine}px`);
    }
    later(() => wrap.remove());
    return note;
  }

  // An example note on the three panes (html[data-desk-panes]), drawn as
  // notes-margin.js draws one there: its marker's glyph alone, the kit's icon
  // button, in the left pane beside `line`, nearest the text (paneIcons).
  function exampleCircle(line) {
    const col = line?.closest(".chapter-paragraphs");
    const box = col?.getBoundingClientRect();
    if (!box || !line) return null;
    const size = targetSize();
    const lineHeight = parseFloat(getComputedStyle(col).lineHeight) || 30;
    const [{ y }] = layoutCircles([{ id: "demo", top: line.getBoundingClientRect().top + window.scrollY, lineHeight }], { size });
    const wrap = document.createElement("div");
    wrap.className = "desk-notes desk-tour-demo";
    wrap.setAttribute("aria-hidden", "true");
    const circle = document.createElement("span");
    circle.className = "kit-icon desk-circle";
    circle.innerHTML = glyph("note");
    circle.style.top = `${y}px`;
    circle.style.left = `${window.scrollX + paneIcons({ textLeft: box.left, size }).circleLeft}px`;
    wrap.append(circle);
    document.body.append(wrap);
    later(() => wrap.remove());
    return circle;
  }

  // Each step's act: what it opens or draws, and what its card points at.
  // `el` places the card; `marks` are outlined (default: el, when small).
  // Only controls are outlined (E30): where a step lands on the page's own
  // text, a verse number or a footnote letter, it passes `marks: []`. "Open
  // the menu" (the step that names Highlight) outlines nothing either: the
  // menu it opens is the thing, and BVJ found the dashed line there unneeded.
  // What a step opens is undone by `later`, before the next step and at the
  // end.
  const STEPS = {
    async actions(live) {
      const el = view === "study" ? await openVerseMenu(live) : await selectWords(live);
      return el ? { el, side: "right", marks: [] } : state.verse ? { el: state.verse, marks: [] } : null;
    },

    async note(live) {
      const menu = view === "study" ? await openVerseMenu(live) : await selectWords(live);
      if (!live()) return null;
      const add = menu?.querySelector('[data-action="note"]:not([hidden])');
      if (!add) return menu ? { el: menu, side: "right" } : null;
      setEditorPreview(EXAMPLE_NOTE);
      try {
        add.click();
      } finally {
        setEditorPreview(null);
      }
      await frame();
      if (!live()) return null;
      const editor = currentPanel()?.el;
      return editor ? { el: editor, side: "right", marks: [] } : null;
    },

    async margin(live) {
      closePanel();
      // On the three panes a note is its circle in the left pane, the text's
      // own margin (BVJ, 2026-11-29), and the card stays in that pane, beside
      // the circle or above it, off the words the note is on (`tight: "left"`).
      const panes = document.documentElement.hasAttribute("data-desk-panes");
      const inPane = (el) => ({ el, side: "left", tight: "left" });
      const real = Array.from(document.querySelectorAll(`aside.desk-notes ${panes ? ".desk-circle" : ".desk-note"}`)).find(
        (e) => visible(e) && inView(e),
      );
      // Elsewhere the notes are right of the text: the card goes on past the
      // note where the window has room for it there, and over the text where
      // it doesn't.
      if (real) return panes ? inPane(real) : { el: real, side: "right" };
      const line = view === "study" ? state.verse : textParagraphs().find(inView) ?? textParagraphs()[0];
      await bringIntoView(line);
      if (!live()) return null;
      const demo = panes ? exampleCircle(line) : exampleNote(line);
      if (demo && panes) return inPane(demo);
      // Below the note, in the margin, rather than beside it over the text.
      return demo ? { el: demo } : column() && { el: column(), side: "right" };
    },

    async pin(live) {
      closePanel();
      const refs = Array.from(document.querySelectorAll(inChapters(".fn-ref a"))).filter(visible);
      const after = refs.find((a) => state.verse && state.verse.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING);
      const ref = refs.find(inView) ?? after ?? refs[0];
      if (!ref) return null;
      await bringIntoView(ref);
      if (!live()) return null;
      ref.click();
      later(() => closePanel());
      await frame();
      if (!live()) return null;
      const pop = currentPanel()?.el;
      // The Pin button is a thumbtack with no words (E18), so it is found by its mark.
      const pin = pop?.querySelector("button[data-desk-pin]");
      return pop ? { el: pop, side: "right", marks: pin ? [pin] : [] } : { el: ref, marks: [] };
    },

    async panel() {
      closePanel();
      panel.showTab("mine", { focus: false, remember: false });
      // The Notebook tab, which the step is about. It marked the title's menu,
      // which the card names after it (BVJ, 2026-12-03: "The step introducing
      // the notebook tab highlights the notebook menu instead"; Q462).
      return { el: panel.el, side: "left", marks: tabButton("mine") };
    },

    async verse() {
      closePanel();
      panel.showTab("verse", { focus: false, remember: false });
      return { el: panel.el, side: "left", marks: tabButton("verse") };
    },

    // The chapter's footnotes, each whole, in the place of the Greek tab,
    // which left the Notebook for Study (Featherboa's Phase 5).
    async footnotes() {
      closePanel();
      panel.showTab("footnotes", { focus: false, remember: false });
      return { el: panel.el, side: "left", marks: tabButton("footnotes") };
    },

    async undo() {
      closePanel();
      // "Your marks" is the Display tray's since Featherboa's Phase 4, so the
      // step marks the "Aa" button that opens it, the one showing.
      const aa = [...document.querySelectorAll("button[data-font-toggle]")].find(visible);
      return { el: panel.el, side: "left", marks: aa ? [aa] : [] };
    },

    async search(live) {
      closePanel();
      const input = document.getElementById("site-search-input");
      // On a chapter the field waits behind the place line's Search, which
      // the step presses and puts back (place-line.js). A phone's waits behind its bar's Search, but the desk is
      // off under 768px.
      const lineSearch = document.querySelector("[data-line-search]");
      if (!visible(input) && !visible(lineSearch)) return null;
      const root = input?.closest("[data-searchbar]");
      const before = input?.value ?? "";
      // The click on the card that brought the tour here is still bubbling,
      // and the tray closes on any click outside itself (searchbar.js), so
      // the tray is opened only once that click is over; opened within it,
      // it shut at once and the step showed an empty box.
      await frame();
      if (!live()) return null;
      if (!visible(input) && lineSearch?.getAttribute("aria-expanded") === "false") {
        lineSearch.click();
        later(() => {
          if (lineSearch.getAttribute("aria-expanded") === "true") lineSearch.click();
        });
      }
      if (!visible(input)) return null;
      // ">" lists the box's commands, the one thing a reader with an empty
      // notebook can be shown. The commands are the box's desk part, loaded
      // on its first focus (searchbar.js listens for focusin), and once it
      // arrives a query already in the box is searched again, so the list
      // comes up as soon as it is ready.
      root?.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
      input.value = ">";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      later(() => {
        input.value = before;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        root?.querySelector(".searchbar__close")?.click();
      });
      await wait(200);
      if (!live()) return null;
      // Beside the box, not under it, where the card would cover the list.
      return { el: input, side: "right", marks: [input] };
    },

    // The title, whose menu has "Whole notebook," and the foot line that
    // says where the notebook is kept.
    async kept() {
      closePanel();
      panel.showTab("mine", { focus: false, remember: false });
      const title = panel.el.querySelector(".desk-panel__title-button");
      const foot = panel.el.querySelector(".desk-panel__foot");
      return { el: panel.el, side: "left", marks: [title, foot].filter(visible) };
    },
  };

  const tabButton = (id) => {
    const b = panel.el.querySelector(`[role="tab"][data-tab="${id}"]`);
    return visible(b) ? [b] : [];
  };

  // Whether a step can be shown on this page at all. The rest are judged
  // when the step is reached, and fall back to a card in the middle.
  const available = () => {
    const ids = new Set(TOUR_STEPS.filter((s) => s.views.includes(view)).map((s) => s.id));
    const field = document.getElementById("site-search-input");
    if (!visible(field) && !visible(document.querySelector("[data-line-search]"))) ids.delete("search");
    if (!document.querySelector(inChapters(".fn-ref a"))) ids.delete("pin");
    if (!document.querySelector('#deskPanel [role="tab"][data-tab="footnotes"]')) ids.delete("footnotes");
    if (!document.querySelector('#deskPanel [role="tab"][data-tab="verse"]')) ids.delete("verse");
    if (view !== "study" ? !textParagraphs().length : !pickVerse()) {
      for (const id of ["actions", "note", "margin"]) ids.delete(id);
    }
    return ids;
  };

  /* ── Starting ─────────────────────────────────────────────────── */

  function start({ only = null } = {}) {
    if (runner.running()) return;
    // A note being written isn't thrown away for the tour (BA37).
    if (editorHolds("Save or cancel this note first, then take the tour.")) return;
    closePanel(); // a verse menu or note card open over the text would sit under the tour
    const steps = planTour({ available: available(), only, view, canKeep });
    if (!steps.length) return;

    // Seen from the moment it starts, so ending early is the same as ending.
    saveTourList(withSeen(parseTourState(getTourRaw()).list, TOUR_STEPS.map((s) => s.id)));
    state = { verse: view === "study" ? pickVerse() : null, snap: panel.snapshot() };
    runner.start({
      steps,
      view,
      linked,
      act: (step, { live = () => true } = {}) => STEPS[step.id]?.(live) ?? null,
      more: (step) => (step.id === "kept" ? { href: WAYS_HREF, text: "Ways to keep your Notebook" } : null),
      afterUndo: () => {
        closePanel();
        setEditorPreview(null);
      },
      // The Notebook back as it was, shown or folded.
      finish: () => panel.restore(state.snap),
      // Where the tour was started from ("Start here," which the tour takes
      // away, a row of the title menu, which closes, or a panel it folds
      // away) may be gone: the Notebook's tab when it is folded, the panel
      // when it is open, else the page's heading (LV3-4).
      returnFallback: () => {
        const tab = document.querySelector(".desk-tab");
        if (tab && tab.getClientRects().length) return tab;
        if (panel.isOpen()) return panel.el;
        const heading = document.querySelector("main h1");
        if (heading && !heading.hasAttribute("tabindex")) heading.tabIndex = -1;
        return heading;
      },
    });
  }

  /* ── The ways in ──────────────────────────────────────────────── */

  document.addEventListener(COMMAND_EVENT, (e) => {
    if (e.detail?.id !== "tour") return;
    start({ only: Array.isArray(e.detail.only) ? e.detail.only : null });
  });

  // `?desk-tour` on an address: take it off, and start once the page and the
  // panel have settled.
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("desk-tour")) {
      url.searchParams.delete("desk-tour");
      history.replaceState(history.state, "", url.pathname + url.search + url.hash);
      const later = () => setTimeout(() => start(), 600);
      if (document.readyState === "complete") later();
      else window.addEventListener("load", later, { once: true });
    }
  } catch (_) {}

  return { start };
}
