// src/scripts/desk/lit-pane.js
//
// Study's LIT tab (SITE-FEATHERBOA.md, "Panes of tabs": "The LIT tab is the
// reading page's text"; SD-39): a chapter that reads on, as a chapter's page
// does, in a scroller of its own, and through the whole New Testament, Matthew
// to Revelation, where the page reads on through one book (BVJ, 2026-10-18,
// STUDY-DESK.md, "Phase 3a's answers," 5; kept by BVJ's “yes,” 2026-12-01,
// SITE-FEATHERBOA-BUILD.md, Q214).
//
// - **The Read page's reading on, not a copy**: `readOn` (src/scripts/read-on.js)
//   with this tab as its host. The tab's scroller is what scrolls and hears
//   the reader; its text holds the chapters above and below the first
//   (`before`, `after`). The next chapter loads as the reader nears the last
//   one's end, the one before only on a scroll up near the top (WB-03), and a
//   chapter loading above leaves the line being read where it was. Between
//   chapters there is only the next one's heading, set close (WB-15); a run
//   of drafts is one entry, "Luke 23–24," whose line opens its Greek beside
//   (WB-29, WB-32: `onGreek`); a chapter that didn't load says so, with Try
//   again. A book's last chapter is followed by the next book's first, as any
//   chapter is by the next. A passage that isn't on the page or next to it
//   starts the reading on again at its chapter.
// - **Past 40 chapters, those far from the window aren't drawn** (DK-15;
//   `balance`): their words stay in the page, so marks and anchors read them
//   as before, and each keeps the height it had.
// - **Each chapter is the page's text**, fetched from its built page
//   (chapter-page.js) with every id prefixed by tab and chapter
//   (src/lib/read-on.mjs), so a mark's anchor is measured against the same
//   words (test/desk-anchor-dom.test.js). Its type is the Read page's, which
//   the Display tray sizes, spaces, and justifies alike (desk.css; the Read
//   page's own rules for what reads on come with it, reading-page.css).
// - **Where the reader is** is the verse at the reading line, a tenth of the
//   way down (BVJ, 2026-11-04), read from the verses' `[data-verse]` spans,
//   never their numbers, which View may hide (E29). It is told to `onPlace`
//   only when the reader's own scrolling moved it (the Greek tab's rule), so
//   a tab sent somewhere never chases the tabs that follow it; the tab's
//   label and passage follow it. A chapter in a run of drafts is told only
//   once the reader stops on it (BA64). A new size, or numbers shown or
//   hidden, puts the verse at the line back where it was (BA54).
// - **The verse menu and the selection panel are the Read page's own** (3f;
//   chapter-tools.js's attachVerseTools), with the tab as one more view: each
//   chapter names its own reference and link, and "Copy with footnotes" reads
//   the notes from the chapter's fetched page. Study's rows come from
//   actions.js and the Sheets, which read `book`, `chapter` and `textFor`
//   from the panel's detail.
// - **A selection drags** (E302, step 3): onto a sheet's page, into a
//   collection's list, or onto either's name in the sidebar, as the panel's
//   Add to sheet… and Add to collection… put it (drag-offers.js,
//   `selectionOffer`).
// - **A footnote opens as on the Read page** (margin-footnote.js): in the
//   margin beside its line where the tab leaves room for one, else as the
//   popover; its Pin is Study's (`lit:footnote-actions`), a reference in it
//   moves this tab (footnote-links.js), and "See in footnotes →" opens the
//   Footnotes tab at the note (desk-page.js answers `lit:footnote-home`).
// - **The reader's marks** (3g): the tab puts its text on the desk's list
//   (page.js, addDeskText) and says when its chapters change, so highlights
//   and the verse numbers' names reach every chapter loaded. Nothing of the
//   reader's sits beside the text (BVJ, 2026-10-19): Notes follows this tab.
// - **What the text shows is the tab's own** (E108; BVJ, 2026-11-12): verse
//   and chapter numbers, footnote letters, key terms and highlights, each
//   turned on or off in the View group of this tab's More (lit-show.js,
//   Q216), kept with the tab (desk-study.mjs, `hide`) and stamped on its
//   element (lit-marks.js). More's "Open on its page" is `moreLines`' too:
//   the chapter's page at the verse the field names, in a new tab (E35).
// - **A jump offers the way back** (E168; BVJ, 2026-11-19): a move the page
//   marks as a jump (`goTo`'s `jump`) or a place typed in this bar puts
//   “← John 3:16” first on the bar (lit-back.js), back to where the reader
//   last read. The arrows, the reader's scrolling and every other move only
//   end a run of jumps.

import { corpusUnits, draftGreekLink, indexAtLine, litPrefix } from "../../lib/read-on.mjs";
import { markList } from "../../lib/desk-lit-marks.mjs";
import { checkPassage, passageLabel, sameChapter, stepChapter } from "../../lib/desk-passage.mjs";
import { pageAnchorText, rangeToOffsets } from "../../lib/desk-anchor-dom.mjs";
import { passageFromOffsets, passageFromVerses, passageReference } from "../../lib/desk-sheet-passages.mjs";
import { bookKeyToLabel } from "../../data/books.js";
import { attachVerseTools } from "../chapter-tools.js";
import { closePanel, currentPanel } from "../lit-panel.js";
import { openFootnote } from "../margin-footnote.js";
import { readOn } from "../read-on.js";
import "../ref-preview.js";
import { attachTermLens } from "../term-lens.js";
// The Read page's look for what reads on (a chapter's heading, a run of
// drafts, a chapter that didn't load) and for a footnote opened from its
// letter, which /study doesn't load otherwise. As text, as boot.js adds
// desk.css, so only a page running Study downloads it this way.
import readingCss from "../../styles/reading-page.css?inline";
import { routeFootnoteLinks } from "./footnote-links.js";
import { chapterHref, loadChapterPage } from "./chapter-page.js";
import { addDeskText, deskChaptersMoved } from "./page.js";
import { createPassageBar } from "./passage-bar.js";
import { stampMarks } from "./lit-marks.js";
import { viewGroup } from "./lit-show.js";
import { createBackButton } from "./lit-back.js";
import { createLeadButton } from "./lit-lead.js";
import { announce } from "./undo-bar.js";
import { SETTINGS_EVENT } from "./note-settings.js";
import { make } from "./dom.js";
import { deskCtx } from "./desk-ctx.js";
import { selectionOffer } from "./drag-offers.js";
import { OFFER_TYPE, holdOffer, releaseOffer } from "./sheets/sheet-offers.js";

/** How far down the tab the reading line sits. */
const LINE = 0.1;
/** How long the reading line rests in a run of drafts before its chapter is told, in ms. */
const STUB_SETTLE = 300;
/**
 * Past this many entries on the page, those far from the window stop being
 * drawn (DK-15). Measured 2026-11-04 on Study's page as it was: laying the
 * page out again after a new width took 33 ms with 11 chapters, 136 ms with
 * 61, and about 520 ms with all 211, and scrolling ran at 42 ms a frame
 * against 7 with only a few drawn.
 */
const PARK_AFTER = 40;
/** How far from the window, in heights of the tab, a chapter must be to stop being drawn, and how near to be drawn again. */
const PARK_FAR = 3;
const PARK_NEAR = 2;

/**
 * The Read page's stylesheet for what reads on, added once as
 * `style[data-reading-page]` (before desk.css's, which then wins a tie). Not
 * `data-desk-reading`, the retired Reading layout's stamp.
 */
function addReadingStyle() {
  if (document.querySelector("style[data-reading-page]")) return;
  const style = document.createElement("style");
  style.dataset.readingPage = "";
  style.textContent = readingCss;
  const desk = document.querySelector("style[data-desk]");
  if (desk) desk.before(style);
  else document.head.append(style);
}

/**
 * @param {{ paneId: string, start: object, drafts: Record<string, number[]>,
 *   onPlace: (passage: object) => void, showPassage?: ((passage: object) => unknown) | null,
 *   onGreek?: ((passage: object, fromId: string) => void) | null, hide?: string[],
 *   onMark?: (id: string, on: boolean) => void,
 *   onLead?: ((on: boolean) => void) | null, steps?: boolean }} options
 *   `start` is the passage it opens at; `drafts` the draft chapters of each
 *   book (study.astro writes them at build); `onPlace` hears where the
 *   reader is, and every passage the picker or the reader asks for.
 *   `showPassage` takes a reference in a footnote (desk-page.js's), and
 *   `onGreek` a run of drafts' "Read its Greek," with this tab's id. `hide`
 *   is the marks this tab's text opens without (desk-lit-marks.mjs), and
 *   `onMark` hears each change its View switches ask for: the page keeps it with
 *   the tab and hands the new list back through `setMarks`. Without `onMark`
 *   the tab keeps its own. `onLead` hears a press of "Lead" (Q198), and
 *   `setLead` is told whether the tab leads. `steps` false leaves the bar's
 *   ‹ › out, for a tab whose row carries them (study-tabs.js), which steps it
 *   with `step`.
 * @returns {{ el: HTMLElement, goTo: (passage: object, options?: { force?: boolean, jump?: boolean }) => Promise<void>,
 *   keep: () => () => void, setMarks: (hide: string[]) => void,
 *   setLead: (on: boolean | null) => void, step: (dir: number) => boolean,
 *   backPlace: () => object | null, forgetBack: () => void, moreLines: () => object[],
 *   destroy: () => void }}
 *   `goTo`'s `jump` marks a move from elsewhere, which offers the way back
 *   (E168); `backPlace` is where that goes, and `forgetBack` drops it (a tour).
 *   `moreLines` is what the tab adds to its More (study-tabs.js): the View
 *   group and "Open on its page."
 */
export function createLitPane({
  paneId, start, drafts, onPlace, showPassage = null, onGreek = null, hide = [], onMark = null, onLead = null, steps = true,
}) {
  addReadingStyle();
  const units = corpusUnits(drafts ?? {});
  const el = make("div", "desk-lit");
  let hidden = markList(hide); // the marks this tab's text doesn't show
  stampMarks(el, hidden);
  // What the text carries (E108): verse and chapter numbers, footnote letters,
  // key terms and the reader's highlights, set on the tab they change, for
  // this tab alone, from its More (Q216).
  const viewSwitches = viewGroup({
    isOn: (id) => !hidden.includes(id),
    set: (id, on) => {
      if (onMark) onMark(id, on);
      else setMarks(on ? hidden.filter((m) => m !== id) : [...hidden, id]);
    },
  });
  let shown = null; // the passage the field names, for "Open on its page"
  // Where the reader was before a jump (E168): first on the bar, until pressed.
  const back = createBackButton({
    go: (p, { focus }) => {
      goTo(p, { force: true });
      tell(p);
      // The button is gone, so its focus goes to the text it brought back.
      if (focus) scroller.focus({ preventScroll: true });
      announce(`Back at ${passageLabel(p)}.`);
    },
  });
  // Whether this LIT tab leads, where there are two to choose from (Q198).
  const leadButton = createLeadButton({ onToggle: (on) => onLead?.(on) });
  const bar = createPassageBar({
    id: paneId,
    // A place typed is a jump; an arrow's step is not (passage-bar.js).
    set: (p, { jump = false } = {}) => {
      goTo(p, { force: true, jump });
      tell(p);
    },
    lead: back.el,
    end: leadButton.el,
    steps,
  });
  /** The field and More's link to the page both name `p`. */
  function showPlace(p) {
    bar.update(p);
    shown = p;
  }

  /**
   * More's lines for this tab: the View group, then the passage on its own
   * page, at the verse the field names (E35), in a new tab, as every link
   * that leaves Study opens, so the layout stays. Read each time More opens.
   */
  function moreLines() {
    const lines = [viewSwitches];
    const href = shown && chapterHref(shown.bookKey, shown.chapter);
    if (href) {
      lines.push({
        label: "Open on its page",
        key: "open-page",
        href: shown.verse ? `${href}#v${shown.verse}` : href,
        newTab: true,
        name: `Open ${passageLabel(shown)} on its page, in a new tab`,
      });
    }
    return lines;
  }
  const scroller = make("div", "desk-lit__scroll");
  // A panel opened from the text (the verse menu, the selection panel, a
  // footnote, a key term) stays put on the screen as the tab scrolls (BA125).
  scroller.dataset.panelsPin = "";
  scroller.tabIndex = 0;
  scroller.setAttribute("role", "region");
  scroller.setAttribute("aria-label", "The LIT text");
  const text = make("div", "desk-lit__text");
  scroller.append(text);
  el.append(bar.el, scroller);

  /** The reading on (read-on.js's `readOn`), begun afresh at each far move, or null before the first passage. */
  let reading = null;
  /** The entries on the page that aren't drawn (DK-15). */
  const parked = new Set();
  let seq = 0; // bumped by every move, so a move overtaken by a newer one stops
  let told = null; // the passage last told to onPlace (or gone to)
  let stubWait = 0; // a place in a run of drafts, told once the reader stops there (BA64)
  let readerMoved = false;
  let destroyed = false;
  const lenses = [];
  const offDesk = addDeskText(text);

  // ---- the verse menu and the selection panel (3f) ----

  // A chapter's name in this tab, as the verse tools pass it around.
  const keyOf = (bookKey, chapter) => `${bookKey} ${chapter}`;
  const parseKey = (key) => {
    const [bookKey, n] = String(key).split(" ");
    return { bookKey, chapter: Number(n) };
  };
  const sectionFor = (key) => text.querySelector(`.desk-lit__chapter[data-key="${key}"]`);
  const pageLink = (key) => {
    const { bookKey, chapter } = parseKey(key);
    return `${window.location.origin}/${bookKey}-${chapter}`;
  };
  const tools = attachVerseTools({
    name: "desk",
    container: text,
    chapterOf: (node) => node.closest?.(".desk-lit__chapter")?.dataset.key ?? null,
    spans: (key, verse) => Array.from(sectionFor(key)?.querySelectorAll(`[data-verse="${verse}"]`) ?? []),
    ref: (key, start, end) => {
      const { bookKey, chapter } = parseKey(key);
      return `${bookKeyToLabel(bookKey)} ${chapter}:${start}${end > start ? "–" + end : ""}`;
    },
    // Links go to the verse on its chapter's page.
    url: (key, start, end) => `${pageLink(key)}#v${start}${end > start ? "-" + end : ""}`,
    // A block's id here carries the tab's prefix; its link is the page's own.
    partUrl: (key, id) => {
      const { bookKey, chapter } = parseKey(key);
      const prefix = litPrefix(paneId, bookKey, chapter);
      return `${pageLink(key)}#${id.startsWith(prefix) ? id.slice(prefix.length) : id}`;
    },
    scope: (key) => {
      const { bookKey, chapter } = parseKey(key);
      return loadChapterPage(bookKey, chapter)
        .then((s) => (s.textBox ? { container: s.textBox, root: s.doc } : null))
        .catch(() => null);
    },
    detail: (key) => {
      const { bookKey, chapter } = parseKey(key);
      return {
        book: bookKey,
        chapter,
        paneId,
        // The chapter's anchor text, read fresh off the tab (it is the
        // page's, character for character).
        textFor: () => {
          const box = sectionFor(key)?.querySelector(".chapter-paragraphs");
          return box ? pageAnchorText(box.children) : null;
        },
      };
    },
  });

  // ---- a selection dragged out (E302, step 3) ----

  // Selected words dragged from here onto a sheet's page, a collection's
  // list, or either's name in the sidebar go in there: the words on a sheet,
  // as Add to sheet puts a selection, and the verses they touch in a
  // collection, as Add to collection does. The selection is the panel's
  // (`tools.selection()`: one chapter's verses, whole words), read off this
  // tab's text as the drag starts. The browser's own text goes with the drag
  // as ever, so dropped in a field elsewhere it is the words. While it lasts
  // the selection panel steps aside (`html[data-desk-dragging]`,
  // desk-panes.css), since beside a sheet it may lie over the page.
  let dragToken = null;
  const letGo = () => {
    if (!dragToken) return;
    releaseOffer(dragToken);
    dragToken = null;
    delete document.documentElement.dataset.deskDragging;
  };
  text.addEventListener("dragstart", (e) => {
    letGo();
    const sel = window.getSelection();
    if (!e.dataTransfer || !sel?.rangeCount || sel.isCollapsed || !sel.getRangeAt(0).intersectsNode(e.target)) return;
    const share = tools.selection();
    const box = share ? sectionFor(share.chapter)?.querySelector(".chapter-paragraphs") : null;
    if (!box) return;
    const where = parseKey(share.chapter);
    const { contentVersion } = deskCtx();
    try {
      const anchor = pageAnchorText(box.children);
      const offsets = rangeToOffsets(anchor, share.range);
      const words = offsets
        ? passageFromOffsets(anchor, where, offsets[0], offsets[1], contentVersion)
        : passageFromVerses(anchor, where, share.start, share.end, contentVersion);
      const verses = passageFromVerses(anchor, where, words.verse, words.endVerse ?? words.verse, contentVersion);
      dragToken = holdOffer(selectionOffer({ words, verses, name: passageReference(words) }));
      e.dataTransfer.setData(OFFER_TYPE, dragToken);
      document.documentElement.dataset.deskDragging = "";
    } catch (err) {
      console.error("Study: the selection couldn’t be read for a drag", err);
      letGo();
    }
  });
  text.addEventListener("dragend", letGo);

  function tell(p) {
    told = p;
    showPlace(p);
    onPlace(p);
  }

  // ---- the reading on's host ----

  const view = {
    line: () => {
      const r = scroller.getBoundingClientRect();
      return r.top + r.height * LINE;
    },
    top: () => scroller.getBoundingClientRect().top,
    height: () => scroller.clientHeight || 400,
    y: () => scroller.scrollTop,
    by: (dy) => {
      scroller.scrollTop += dy;
    },
    reveal: (node) => {
      scroller.scrollTop += node.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 4;
    },
  };

  /** A published chapter's words, from its built page; null where the page has no text (a stale draft list). */
  async function chapterParts(unit) {
    const source = await loadChapterPage(unit.bookKey, unit.chapters[0]);
    if (source.draft || !source.textBox) return null;
    const box = make("div", "chapter-paragraphs");
    // The tab's own switches mark this text, never the page's (global.css).
    box.dataset.ownMarks = "";
    box.append(...Array.from(source.textBox.children, (b) => document.importNode(b, true)));
    return { words: box, lens: source.termData ?? null };
  }

  /** Each entry as the tab's: its class, a chapter's key, its heading's class. */
  function dress(entry) {
    const box = entry.parts[0];
    box.classList.add("desk-lit__chapter");
    if (entry.kind === "chapter") box.dataset.key = keyOf(entry.unit.bookKey, entry.chapter);
    else box.classList.add(`desk-lit__chapter--${entry.kind}`);
    entry.heading?.classList.add("desk-lit__heading");
    if (entry.heading && entry.unit.chapters[0] === 1) nameBook(entry);
  }

  /**
   * A book's first heading: its number stands apart from the book's name,
   * which shows even where the View hides the numbers (Q424; desk.css).
   */
  function nameBook({ parts, heading, unit }) {
    const book = bookKeyToLabel(unit.bookKey);
    const number = heading.textContent.slice(book.length);
    heading.replaceChildren(book, make("span", "desk-lit__heading-number", number));
    parts[0].classList.add("desk-lit__chapter--book");
    heading.classList.add("desk-lit__heading--book");
  }

  /** The tools on a chapter just put in; and every change of chapters said (marks, labels, This verse). */
  function attach(entry) {
    if (entry.kind === "chapter") {
      tools.enableNumbers(entry.text);
      // A letter opens its note in a panel (BA126).
      for (const fn of entry.text.querySelectorAll(".fn-ref a")) fn.setAttribute("aria-haspopup", "dialog");
      if (entry.lens) lenses.push(attachTermLens(entry.text, entry.lens, { off: () => hidden.includes("terms") }));
    }
    deskChaptersMoved();
  }

  /**
   * A link a plain click answers here; any other is the browser's (a new tab
   * or window), so it still opens its page. No `target`: a plain press stays
   * in Study, so it must not draw the new-tab mark (kit.css).
   */
  function hereLink(cls, words, href, onPress) {
    const a = make("a", cls, words);
    a.href = href;
    a.rel = "noopener noreferrer";
    a.addEventListener("click", (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      onPress();
    });
    return a;
  }

  /** A run of drafts' line about its Greek (WB-32): here it opens the Greek tab beside, at the run's first chapter. */
  function draftLine(unit) {
    if (!onGreek) return null;
    const line = make("p", "read-on__stub read-on__greek");
    const { label, href } = draftGreekLink(unit);
    // The Read page's words, less "in Study": this is Study.
    line.append(hereLink("kit-inline kit-go", label.replace(/ in Study$/, ""), href, () =>
      onGreek({ bookKey: unit.bookKey, chapter: unit.chapters[0], verse: null }, paneId)));
    return line;
  }

  /** Where the reader is, at each look: noted while the tab is settled, told when the reader moved it. */
  function onLook(at) {
    if (!resized()) note();
    if (!readerMoved) return;
    clearTimeout(stubWait);
    stubWait = 0;
    const { entry } = at;
    if (entry.kind === "failed") return;
    // Above a chapter's first verse, or none: its first verse.
    const verse = entry.kind === "draft" ? null : at.verse || Number(entry.text?.querySelector("[data-verse]")?.dataset.verse) || null;
    const p = { bookKey: entry.unit.bookKey, chapter: at.chapter, verse };
    if (told && sameChapter(told, p) && told.verse === p.verse) return;
    // Scrolling past a run of drafts runs through its chapters by the frame
    // (Acts has 28), and each would send the following tabs to fetch one,
    // so a chapter there is told only once the reader stops on it (BA64).
    if (entry.kind === "draft") {
      stubWait = setTimeout(() => {
        stubWait = 0;
        readTo(p);
      }, STUB_SETTLE);
      return;
    }
    readTo(p);
  }

  /** Read on from `p`'s chapter, afresh: one that isn't on the page or next to what is. */
  async function begin(p, n) {
    reading?.destroy();
    parked.clear();
    for (const l of lenses.splice(0)) l?.destroy?.();
    const before = make("div", "desk-lit__before");
    const after = make("div", "desk-lit__after");
    const status = make("p", "desk-dp__status", `Loading ${passageLabel({ ...p, verse: null })}…`);
    // Nothing is on the page until the chapter comes, so nothing fills in
    // around the old place meanwhile.
    text.replaceChildren(before, status, after);
    deskChaptersMoved();
    const engine = readOn({
      units,
      before,
      after,
      start: p,
      parts: chapterParts,
      prefix: (bookKey, chapter) => litPrefix(paneId, bookKey, chapter),
      heading: "h3",
      dress,
      attach,
      draftLine,
      failedHref: null,
      view,
      listen: scroller,
      prepare: balance,
      onLook,
    });
    reading = engine;
    await engine.load(1);
    if (n !== seq || destroyed || reading !== engine) return;
    status.remove();
    const entry = engine.entryFor(p.bookKey, p.chapter);
    if (entry) land(entry, p);
  }

  // ---- what is far away isn't drawn (DK-15) ----

  /**
   * Stop drawing a chapter far from the window, or draw it again as the reader
   * nears it. Its text stays in the page, so marks, labels, and anchors read
   * it as before, but `display: none` takes it out of layout and paint, and
   * the chapter keeps the height it had, so nothing moves. Find in page
   * doesn't search what isn't drawn, which is why this starts only past
   * PARK_AFTER. The heading stays, so the landmark does.
   */
  function park(entry, height) {
    entry.parts[0].style.height = `${height}px`;
    entry.text.style.display = "none";
    parked.add(entry);
  }

  function draw(entry) {
    if (!parked.delete(entry)) return;
    entry.parts[0].style.height = "";
    entry.text.style.display = "";
  }

  /** Whether the reader is at work in a chapter: focus, a selection, or an open panel's verse is in it. */
  function inUse(box) {
    const trigger = currentPanel()?.trigger;
    if (box.contains(document.activeElement) || (trigger instanceof Node && box.contains(trigger))) return true;
    const sel = document.getSelection?.();
    return Boolean(sel && !sel.isCollapsed && sel.rangeCount && sel.getRangeAt(0).intersectsNode?.(box));
  }

  /** Stop drawing the far chapters and draw the near ones. All the measuring comes before any change, so it lays out once. */
  function balance() {
    const h = scroller.clientHeight;
    const many = reading && reading.entries.length > PARK_AFTER;
    if (!h || (!many && parked.size === 0)) return;
    const box = scroller.getBoundingClientRect();
    const far = [];
    const near = [];
    for (const entry of reading.entries) {
      if (!entry.text) continue;
      const r = entry.parts[0].getBoundingClientRect();
      const gap = Math.max(box.top - r.bottom, r.top - box.bottom, 0);
      if (parked.has(entry)) {
        if (gap < h * PARK_NEAR) near.push(entry);
      } else if (many && gap > h * PARK_FAR && !inUse(entry.parts[0])) far.push([entry, r.height]);
    }
    if (!far.length && !near.length) return;
    // One drawn again above the window may be a little taller than it was
    // (the width changed meanwhile), so the line being read is held.
    const hold = reading.hold();
    for (const entry of near) draw(entry);
    for (const [entry, height] of far) park(entry, height);
    hold();
  }

  /**
   * The element a passage points at in its entry: a verse's number, else the
   * entry's top. A verse number the LIT leaves out (Matthew 17:21; verse-gaps.js)
   * has no number on the page, so it lands on the verse before the gap, as the
   * Greek tab does (E281), never on the chapter's top.
   */
  function targetIn(entry, p) {
    const box = entry.parts[0];
    if (!p.verse || entry.kind !== "chapter") return box;
    const prefix = litPrefix(paneId, p.bookKey, p.chapter);
    for (let v = p.verse; v >= 1; v--) {
      const number = box.querySelector(`[id="${prefix}v${v}"]`);
      if (number) return number.closest(".vglue, sup") ?? box;
    }
    return box;
  }

  /** Scroll to a passage in an entry on the page, then look again from there. */
  function land(entry, p) {
    draw(entry); // its verse is to be measured
    const target = targetIn(entry, p);
    // A verse sits just above the reading line; a chapter starts at the top.
    const want = target === entry.parts[0] ? scroller.getBoundingClientRect().top + 4 : view.line() - 8;
    scroller.scrollTop += target.getBoundingClientRect().top - want;
    balance();
    // The host's own scroll, never the reader's: no scroll up near the top.
    reading.still();
    note();
    reading.look();
    reading.nearing(false);
  }

  /**
   * Show a passage. A chapter on the page is scrolled to, and one just past
   * either end is loaded first; anything else starts the reading on again at
   * its chapter. `jump`: a move from elsewhere, which keeps where the tab was
   * as its way back (E168); any other move only ends a run of jumps.
   */
  async function goTo(passage, { force = false, jump = false } = {}) {
    const p = checkPassage(passage);
    if (!p || destroyed) return;
    if (!force && told && sameChapter(told, p) && told.verse === p.verse) return;
    if (jump) back.jumped(told, p);
    else back.moved(p);
    told = p;
    readerMoved = false;
    // A draft's place still waiting is the reader's old one: going elsewhere drops it.
    clearTimeout(stubWait);
    stubWait = 0;
    showPlace(p);
    const n = ++seq;
    const there = reading?.entryFor(p.bookKey, p.chapter);
    if (there) {
      land(there, p);
      return;
    }
    if (reading?.nextTo(p.bookKey, p.chapter)) {
      const got = await reading.reach(p.bookKey, p.chapter);
      if (n !== seq || destroyed) return;
      if (got) {
        land(got, p);
        return;
      }
    }
    await begin(p, n);
  }

  // ---- the reading line, and holding it ----

  /** Room below the text, so its last line can reach the reading line (BA57). */
  function sizeBelow() {
    const h = scroller.clientHeight;
    if (h) text.style.setProperty("--desk-lit-below", `${Math.ceil(h * (1 - LINE))}px`);
  }

  function* topsOf(marks) {
    for (const m of marks) yield m.getBoundingClientRect().top;
  }

  /**
   * Note where the text is, before the page takes the tab off it to redraw
   * the panes (which resets its scrolling, BA51), and return what puts it
   * back: the verse start at or above the reading line goes back the same
   * distance from it, however a new width has rewrapped the lines. The move
   * isn't the reader's scrolling, so nothing is told.
   */
  function keep() {
    const at = reading?.where();
    if (!at || !scroller.clientHeight) return () => {};
    const y = view.line();
    // Where each verse starts, by its `[data-verse]` spans, in document
    // order (E29): never the numbers, which "Show" may hide.
    const marks = at.entry.text && !parked.has(at.entry) ? Array.from(at.entry.text.querySelectorAll("[data-verse]")) : [];
    const mark = marks[indexAtLine(topsOf(marks), y)] ?? at.entry.parts[0];
    const offset = mark.getBoundingClientRect().top - y;
    const engine = reading;
    return () => {
      if (destroyed || !mark.isConnected || !scroller.clientHeight) return;
      readerMoved = false;
      const delta = mark.getBoundingClientRect().top - view.line() - offset;
      if (Math.abs(delta) >= 1) scroller.scrollTop += delta;
      engine.still();
    };
  }

  // The verse at the reading line, noted while the tab is settled, and the
  // size it was noted at. A new size rewraps the text above it, so the
  // ResizeObserver puts it back (BA54). A note is taken only at the size it
  // was last noted at, since a scroll after a resize but before the
  // observer runs would note the verse the rewrap left there.
  let held = null;
  function note() {
    held = { back: keep(), w: scroller.clientWidth, h: scroller.clientHeight };
  }
  const resized = () => !held || held.w !== scroller.clientWidth || held.h !== scroller.clientHeight;

  // ---- the reader's scrolling ----

  // Only the reader's own scrolling moves the place (the Greek tab's rule).
  const byReader = () => {
    readerMoved = true;
  };
  // A place the reader scrolled to is where the next jump goes back to (E168).
  const readTo = (p) => {
    back.moved(p);
    tell(p);
  };
  for (const type of ["wheel", "pointerdown", "touchstart", "keydown"]) {
    scroller.addEventListener(type, byReader, { passive: true });
  }

  // ---- footnote letters ----

  scroller.addEventListener("click", async (e) => {
    const a = e.target.closest?.(".fn-ref a[data-fn]");
    if (!a || !scroller.contains(a)) return;
    e.preventDefault();
    e.stopPropagation();
    if (currentPanel()?.trigger === a) {
      closePanel();
      return;
    }
    const box = a.closest(".desk-lit__chapter");
    const bookKey = box?.dataset.book;
    const chapter = Number(box?.dataset.chapter);
    if (!bookKey || !chapter) return;
    let source;
    try {
      source = await loadChapterPage(bookKey, chapter);
    } catch (_) {
      return;
    }
    const note = source.doc.getElementById(a.dataset.fn);
    if (!note || destroyed || !a.isConnected) return;
    // In the tab's margin where it leaves room beside the text, as on the
    // Read page; the tab's right edge stands for the window's.
    const r = scroller.getBoundingClientRect();
    openFootnote({
      a,
      note,
      noteId: a.dataset.fn,
      container: a.closest(".chapter-paragraphs") ?? box,
      chapter: { book: bookKey, chapter },
      edge: r.left + scroller.clientWidth,
    });
  });

  // A reference in this tab's footnote moves this tab, and the note closes
  // first, since it belongs to the place being left; any other link in it
  // opens a new tab (footnote-links.js).
  const routeNote = (e) => {
    const { panel, ref } = e.detail ?? {};
    if (!panel || !(ref instanceof Node) || !scroller.contains(ref)) return;
    routeFootnoteLinks(panel, showPassage && ((passage) => {
      closePanel();
      showPassage(passage);
    }));
  };
  document.addEventListener("lit:footnote-actions", routeNote);

  // A middle-click would follow the letter's fragment into another /desk
  // (BA126); its note opens only here.
  scroller.addEventListener("auxclick", (e) => {
    if (e.target.closest?.(".fn-ref a[data-fn]")) e.preventDefault();
  });

  const ro = new ResizeObserver(() => {
    sizeBelow();
    if (!scroller.clientHeight) return; // off the page for a moment (a redraw)
    // Not the reader's scrolling, so nothing is told (keep's rule).
    if (held && resized()) held.back();
    note();
    reading?.schedule();
  });
  ro.observe(scroller);

  /**
   * What this tab's text shows: `list` is the marks it hides now (its
   * View). Verse numbers or footnote letters going or coming rewrap every
   * chapter above the reading line without a new size, so the verse noted
   * there is put back as a new size puts it back, in this task, and the text
   * is never seen to jump.
   */
  function setMarks(list) {
    const next = markList(list);
    if (next.length === hidden.length && next.every((id, i) => id === hidden[i])) return;
    hidden = next;
    stampMarks(el, hidden);
    // Highlights and the verse numbers' names are drawn by others
    // (highlights.js, verse-labels.js), which redraw on a setting's change;
    // an open More reads its View switches again on the same event.
    document.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: { name: "paneMarks", paneId } }));
    if (destroyed || !scroller.clientHeight) return;
    held?.back();
    note();
    reading?.schedule();
  }

  queueMicrotask(() => goTo(start, { force: true }));

  return {
    el,
    goTo,
    keep,
    setMarks,
    setLead: leadButton.set,
    // The previous or next chapter, as the row's arrow moves it (not a jump):
    // false at an end, or before the tab knows its place.
    step(dir) {
      const to = told && stepChapter(told, dir < 0 ? -1 : 1);
      if (!to) return false;
      goTo(to, { force: true });
      tell(to);
      return true;
    },
    backPlace: () => back.place(),
    forgetBack: () => back.forget(),
    moreLines,
    destroy() {
      destroyed = true;
      seq++;
      ro.disconnect();
      reading?.destroy();
      clearTimeout(stubWait);
      document.removeEventListener("lit:footnote-actions", routeNote);
      for (const l of lenses.splice(0)) l?.destroy?.();
      tools.destroy();
      letGo();
      offDesk();
      if (currentPanel()?.trigger instanceof Node && el.contains(currentPanel().trigger)) closePanel();
    },
  };
}
