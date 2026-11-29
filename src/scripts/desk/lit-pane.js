// src/scripts/desk/lit-pane.js
//
// The LIT pane on /desk (STUDY-DESK.md, D9; "Order of work", 3e): Study
// View's text, scrolling through the whole New Testament, Matthew 1 to
// Revelation 22, with no setting for a chapter or a book (BVJ, 2026-10-18,
// "Phase 3a's answers", 5).
//
// - **Chapter View's own text, a chapter at a time.** Each chapter's built page
//   is fetched (chapter-page.js, shared with the other panes) as the reader
//   nears it, and its paragraphs are taken as they are, ids aside
//   (src/lib/read-on.mjs), so the text is Chapter View's character for
//   character and a mark's anchor is measured against the same words
//   (test/desk-anchor-dom.test.js sweeps it).
// - **A chapter loading above doesn't move the text being read**: the line
//   at the reading line is measured before and put back after, as
//   keepReadingPlace does for the window (keep-reading-place.js). The
//   browser's own scroll anchoring is off here (desk.css), or the two would
//   both correct. **Nor does a new size** (BA54): a window or a split line
//   that rewraps every chapter above puts the verse at the reading line back
//   where it was, from a note of it taken whenever the pane settles.
// - **Drafts are a stub**: a run of drafts in one book is one, as in Read
//   View (src/lib/read-on.mjs), and a passage in it lands on the stub.
// - **Popovers know their chapter**: a footnote letter opens its own
//   chapter's note, named "John 3:16, footnote a", since letters start again
//   every chapter; key terms are underlined per chapter (term-lens.js's
//   attachTermLens); scripture references in a note preview as they do
//   anywhere (ref-preview.js).
// - **Where the reader is** is the verse at the reading line, a tenth of
//   the way down (BVJ, 2026-11-04; Chapter View's moved to 10% on 2026-10-29), told to `onPlace` only when the reader's own scrolling
//   moved it (the Greek pane's rule), so a pane sent somewhere never chases
//   the panes that follow it. A chapter in a stub is told only once the
//   reader stops on it (BA64).
// - **The verse menu and the selection panel are Chapter View's own** (3f;
//   chapter-tools.js's attachVerseTools), with the pane as one more view:
//   each chapter names its own reference and link, and "Copy with
//   footnotes" reads the notes from the chapter's fetched page. Their "My
//   Notebook" rows come from actions.js (Add to sheet from sheets/sheet-add.js,
//   E170 and E172), which read `book`, `chapter`
//   and `textFor` from the panel's detail.
//
// - **The reader's marks** (3g): the pane puts its text on the desk's list
//   (page.js, addDeskText), and the reader's highlights are drawn on it and
//   its verse numbers named for them (highlights.js, verse-labels.js), from
//   every pane showing a chapter. A footnote's popover offers Pin through
//   the same `lit:footnote-actions` event Chapter View's does (pins.js).
//   Nothing of the reader's sits beside the text (BVJ, 2026-10-19): notes
//   and bookmarks are in My Notes, which follows this pane.
// - **What the text shows is the pane's own** (E108; BVJ, 2026-11-12):
//   verse and chapter numbers, footnote letters, key terms and highlights,
//   each turned on or off by "Show" on this pane's bar, for this pane alone.
//   The state keeps the list with the tab (desk-study.mjs, `hide`); the
//   pane stamps it on its element (lit-marks.js), where desk.css and the
//   highlights read it, and holds its verse through the rewrap.
// - **A jump offers the way back** (E168; BVJ, 2026-11-19): a move the page
//   marks as a jump (`goTo`'s `jump`: a Search pane result, a record in My
//   Notes, a reference in a footnote) or a place typed in this
//   bar puts “← John 3:16” first on the bar (lit-back.js), back to where the
//   reader last read. The arrows, the reader's scrolling and every other move
//   only end a run of jumps. It is this pane's own, for the visit.

import { corpusUnits, draftStubText, indexAtLine, litPrefix, prepareLitBlocks, unitHeading, unitIndex } from "../../lib/read-on.mjs";
import { markList } from "../../lib/desk-lit-marks.mjs";
import { checkPassage, passageLabel, sameChapter, stepChapter } from "../../lib/desk-passage.mjs";
import { pageAnchorText } from "../../lib/desk-anchor-dom.mjs";
import { bookKeyToLabel } from "../../data/books.js";
import { attachVerseTools } from "../chapter-tools.js";
import { closePanel, currentPanel, showPanel } from "../lit-panel.js";
import { routeFootnoteLinks } from "./footnote-links.js";
import { footnotePanel } from "../panel-pieces.js";
import "../ref-preview.js";
import { attachTermLens } from "../term-lens.js";
import { chapterHref, loadChapterPage } from "./chapter-page.js";
import { addDeskText, deskChaptersMoved } from "./page.js";
import { createPassageBar } from "./passage-bar.js";
import { stampMarks } from "./lit-marks.js";
import { createShowButton } from "./lit-show.js";
import { createBackButton } from "./lit-back.js";
import { announce } from "./undo-bar.js";
import { SETTINGS_EVENT } from "./note-settings.js";
import { make } from "./dom.js";
import { OPEN_PAGE_ICON } from "./glyphs.js";

/** How far down the pane the reading line sits. */
const LINE = 0.1;
/** How much text to keep ready beyond each edge, in pane heights. */
const AHEAD = 1.5;
/** How long the reading line rests in a stub before its chapter is told, in ms. */
const STUB_SETTLE = 300;
/**
 * Past this many chapters on the page, those far from the window stop being
 * drawn (DK-15). Measured 2026-11-04 on /desk: re-laying the page out after a
 * width change took 33 ms with 11 chapters, 136 ms with 61 and about 520 ms
 * with all 211, and scrolling ran at 42 ms a frame against 7 with only a
 * few drawn.
 */
const PARK_AFTER = 40;
/** How far from the window, in pane heights, a chapter must be to stop being drawn, and how near to be drawn again. */
const PARK_FAR = 3;
const PARK_NEAR = 2;

/**
 * @param {{ paneId: string, start: object, drafts: Record<string, number[]>,
 *   onPlace: (passage: object) => void, hide?: string[],
 *   onMark?: (id: string, on: boolean) => void }} options
 *   `start` is the passage it opens at; `drafts` the draft chapters of each
 *   book (desk.astro writes them at build); `onPlace` hears where the
 *   reader is, and every passage the picker or the reader asks for. `hide`
 *   is the marks this pane's text opens without (desk-lit-marks.mjs), and
 *   `onMark` hears each change its "Show" asks for: the page keeps it with
 *   the pane in the layout and hands the new list back through `setMarks`.
 *   Without `onMark` the pane keeps its own. `steps` false leaves the
 *   bar's ‹ › out, for a tab whose row carries them (Study, study-tabs.js),
 *   which steps it with `step`.
 * @returns {{ el: HTMLElement, goTo: (passage: object, options?: { force?: boolean, jump?: boolean }) => void,
 *   keep: () => () => void, setMarks: (hide: string[]) => void, step: (dir: number) => boolean,
 *   backPlace: () => object | null, forgetBack: () => void, destroy: () => void }}
 *   `goTo`'s `jump` marks a move from elsewhere, which offers the way back
 *   (E168); `backPlace` is where that goes, and `forgetBack` drops it (a tour).
 */
export function createLitPane({ paneId, start, drafts, onPlace, showPassage = null, hide = [], onMark = null, steps = true }) {
  const units = corpusUnits(drafts);
  const el = make("div", "desk-lit");
  let hidden = markList(hide); // the marks this pane's text doesn't show
  stampMarks(el, hidden);
  // The passage on its own page, at the verse the field names (E35): a new
  // tab, as every link that leaves the desk opens, so the layout stays. The
  // headings link the same pages, but a heading isn't seen as a button.
  const openPage = make("a", "desk-passage__step desk-lit__open");
  openPage.target = "_blank";
  openPage.rel = "noopener noreferrer";
  openPage.title = "Open on its page";
  openPage.innerHTML = OPEN_PAGE_ICON;
  // What the text carries (E108): verse and chapter numbers, footnote letters,
  // key terms and the reader's highlights, set on the pane they change, for
  // this pane alone.
  const show = createShowButton({
    isOn: (id) => !hidden.includes(id),
    set: (id, on) => {
      if (onMark) onMark(id, on);
      else setMarks(on ? hidden.filter((m) => m !== id) : [...hidden, id]);
    },
  });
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
  const bar = createPassageBar({
    id: paneId,
    // A place typed is a jump; an arrow's step is not (passage-bar.js).
    set: (p, { jump = false } = {}) => {
      goTo(p, { force: true, jump });
      tell(p);
    },
    extra: [openPage, show.el],
    lead: back.el,
    steps,
  });
  /** The field and the link to the page both name `p`. */
  function showPlace(p) {
    bar.update(p);
    const href = chapterHref(p.bookKey, p.chapter);
    if (!href) {
      openPage.removeAttribute("href");
      return;
    }
    openPage.href = p.verse ? `${href}#v${p.verse}` : href;
    openPage.setAttribute("aria-label", `Open ${passageLabel(p)} on its page, in a new tab`);
  }
  const scroller = make("div", "desk-lit__scroll");
  // A panel opened from the text (the verse menu, the selection panel, a
  // footnote, a key term) stays put on the screen as the pane scrolls (BA125).
  scroller.dataset.panelsPin = "";
  scroller.tabIndex = 0;
  scroller.setAttribute("role", "region");
  scroller.setAttribute("aria-label", "The LIT text");
  const text = make("div", "desk-lit__text");
  scroller.append(text);
  el.append(bar.el, scroller);

  const sections = new Map(); // unit index → its section
  const parked = new Set(); // sections whose text is not drawn now (balance)
  let lo = 0; // the first unit on the page
  let hi = -1; // the last
  let seq = 0; // bumped whenever the page is cleared, so late loads are dropped
  let loadingUp = false;
  let loadingDown = false;
  let stalled = false; // a chapter below failed to load; Try again clears it
  let stalledUp = false; // a chapter above failed to load; Try again clears it
  let told = null; // the passage last told to onPlace (or gone to)
  let stubWait = 0; // a place in a stub, told once the reader stops there (BA64)
  let readerMoved = false;
  let destroyed = false;
  const lenses = [];
  const offDesk = addDeskText(text);

  // ---- the verse menu and the selection panel (3f) ----

  // A chapter's name in this pane, as the verse tools pass it around.
  const keyOf = (bookKey, chapter) => `${bookKey} ${chapter}`;
  const parseKey = (key) => {
    const [bookKey, n] = String(key).split(" ");
    return { bookKey, chapter: Number(n) };
  };
  const sectionFor = (key) => text.querySelector(`.desk-lit__chapter[data-key="${key}"]`);
  const studyLink = (key) => {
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
    // Links go to the verse in Chapter View, as Read View's do.
    url: (key, start, end) => `${studyLink(key)}#v${start}${end > start ? "-" + end : ""}`,
    // A block's id here carries the pane's prefix; its link is the page's own.
    partUrl: (key, id) => {
      const { bookKey, chapter } = parseKey(key);
      const prefix = litPrefix(paneId, bookKey, chapter);
      return `${studyLink(key)}#${id.startsWith(prefix) ? id.slice(prefix.length) : id}`;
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
        // The chapter's anchor text, read fresh off the pane (it is Study
        // View's, character for character).
        textFor: () => {
          const box = sectionFor(key)?.querySelector(".chapter-paragraphs");
          return box ? pageAnchorText(box.children) : null;
        },
      };
    },
  });

  function tell(p) {
    told = p;
    showPlace(p);
    onPlace(p);
  }

  // ---- drawing a unit ----

  function stub(u, i) {
    const section = make("section", "desk-lit__chapter desk-lit__chapter--draft");
    section.dataset.unit = String(i);
    const h = make("h3", "desk-lit__heading", unitHeading(u));
    h.id = `deskLit-${paneId}-${i}`;
    // A group, not a region: a pane that has scrolled through sixty chapters would list sixty landmarks (DK-7).
    section.setAttribute("role", "group");
    section.setAttribute("aria-labelledby", h.id);
    section.append(h, make("p", "desk-lit__stub", `${draftStubText(u)} Its Greek is ready in a Greek pane.`));
    return section;
  }

  function failed(u, i, retry) {
    const section = make("section", "desk-lit__chapter desk-lit__chapter--failed");
    section.dataset.unit = String(i);
    section.append(make("h3", "desk-lit__heading", unitHeading(u)));
    const box = make("div", "desk-dp__status");
    box.setAttribute("role", "status");
    box.append(make("p", null, "This chapter couldn’t be loaded."));
    const b = make("button", "desk-dp__retry", "Try again");
    b.type = "button";
    b.addEventListener("click", retry);
    box.append(b);
    section.append(box);
    return section;
  }

  /** A unit as a section, fetched when it is a chapter. Never rejects. */
  async function render(i) {
    const u = units[i];
    if (u.draft) return stub(u, i);
    const chapter = u.chapters[0];
    let source;
    try {
      source = await loadChapterPage(u.bookKey, chapter);
    } catch (_) {
      return null;
    }
    if (source.draft || !source.textBox) return stub({ ...u, draft: true }, i);
    const section = make("section", "desk-lit__chapter");
    section.dataset.unit = String(i);
    section.dataset.book = u.bookKey;
    section.dataset.chapter = String(chapter);
    section.dataset.key = keyOf(u.bookKey, chapter);
    const h = make("h3", "desk-lit__heading");
    h.id = `deskLit-${paneId}-${i}`;
    const a = make("a", null, unitHeading(u));
    const href = chapterHref(u.bookKey, chapter);
    if (href) a.href = href;
    // A link that leaves the desk opens apart, so the layout stays.
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = "Open the Scripture page";
    h.append(a);
    // A group, not a region: a pane that has scrolled through sixty chapters would list sixty landmarks (DK-7).
    section.setAttribute("role", "group");
    section.setAttribute("aria-labelledby", h.id);
    const box = make("div", "chapter-paragraphs");
    // The pane's own switches mark this text, never the page's (global.css).
    box.dataset.ownMarks = "";
    const blocks = Array.from(source.textBox.children, (b) => document.importNode(b, true));
    prepareLitBlocks(blocks, litPrefix(paneId, u.bookKey, chapter));
    box.append(...blocks);
    tools.enableNumbers(box);
    // A letter opens its note in a panel, as on Chapter View (BA126).
    for (const fn of box.querySelectorAll(".fn-ref a")) fn.setAttribute("aria-haspopup", "dialog");
    section.append(h, box);
    if (source.termData) lenses.push(attachTermLens(box, source.termData, { off: () => hidden.includes("terms") }));
    return section;
  }

  // ---- the reading line, and holding it ----

  const line = () => {
    const r = scroller.getBoundingClientRect();
    return r.top + r.height * LINE;
  };

  /** Room below the text, so its last line can reach the reading line (BA57). */
  function sizeBelow() {
    const h = scroller.clientHeight;
    if (h) text.style.setProperty("--desk-lit-below", `${Math.ceil(h * (1 - LINE))}px`);
  }

  /** The section the reading line is in, or the nearest one. */
  function sectionAtLine() {
    const y = line();
    let best = null;
    for (const s of text.children) {
      const r = s.getBoundingClientRect();
      if (r.top <= y) best = s;
      else break;
    }
    return best ?? text.firstElementChild;
  }

  /** Run `change` (which adds above), then put the text back where it was. */
  function hold(change) {
    const ref = sectionAtLine();
    const before = ref?.getBoundingClientRect().top;
    change();
    if (!ref?.isConnected || before === undefined) return;
    const delta = ref.getBoundingClientRect().top - before;
    if (Math.abs(delta) >= 1) scroller.scrollTop += delta;
  }

  /**
   * Stop drawing a chapter far from the window, or draw it again when the
   * reader nears it (DK-15). Its text stays in the page, so marks, labels and
   * anchors read it as before, but `display: none` takes it out of layout and
   * paint; the section keeps the height it had, so nothing moves. Find in
   * page does not search what is not drawn, which is why this starts only
   * past PARK_AFTER chapters. The heading stays, so the landmark does.
   */
  function park(section) {
    const box = section.querySelector(":scope > .chapter-paragraphs");
    if (!box || parked.has(section)) return;
    section.style.boxSizing = "border-box";
    section.style.height = `${section.getBoundingClientRect().height}px`;
    box.style.display = "none";
    parked.add(section);
  }

  function unpark(section) {
    if (!parked.delete(section)) return;
    section.style.height = "";
    section.style.boxSizing = "";
    const box = section.querySelector(":scope > .chapter-paragraphs");
    if (box) box.style.display = "";
  }

  /** Park the far chapters and unpark the near ones. All the measuring comes before any change, so it lays out once. */
  function balance() {
    const h = scroller.clientHeight;
    if (!h || (parked.size === 0 && sections.size <= PARK_AFTER)) return;
    const view = scroller.getBoundingClientRect();
    const toPark = [];
    const toDraw = [];
    for (const s of sections.values()) {
      if (!s.isConnected || !s.dataset.key) continue;
      const r = s.getBoundingClientRect();
      const gap = Math.max(view.top - r.bottom, r.top - view.bottom, 0);
      if (parked.has(s)) {
        if (gap < h * PARK_NEAR) toDraw.push(s);
      } else if (sections.size > PARK_AFTER && gap > h * PARK_FAR) toPark.push(s);
    }
    if (!toPark.length && !toDraw.length) return;
    // A chapter drawn again above the window may be a little taller than it
    // was (the width changed meanwhile), so the text is held where it is.
    hold(() => {
      for (const s of toDraw) unpark(s);
      for (const s of toPark) park(s);
    });
  }

  /**
   * Where each verse starts in a section: its `[data-verse]` spans, in
   * document order (E29). Never the verse numbers, which the Display tray may
   * hide; the spans hold the words and are always laid out.
   */
  const verseMarks = (section) =>
    Array.from(section.querySelectorAll(":scope > .chapter-paragraphs [data-verse]"));
  function* topsOf(marks) {
    for (const m of marks) yield m.getBoundingClientRect().top;
  }

  /** Where the reader is: the passage at the reading line. */
  function placeNow() {
    const s = sectionAtLine();
    if (!s) return null;
    const u = units[Number(s.dataset.unit)];
    if (!u) return null;
    if (u.draft) {
      // The chapter of the run the line has reached, by how far through it is.
      const r = s.getBoundingClientRect();
      const share = Math.min(0.999, Math.max(0, (line() - r.top) / Math.max(1, r.height)));
      return { bookKey: u.bookKey, chapter: u.chapters[Math.floor(share * u.chapters.length)], verse: null };
    }
    // Before the line, or none: the chapter's first verse.
    const marks = verseMarks(s);
    const at = marks[Math.max(0, indexAtLine(topsOf(marks), line()))];
    return { bookKey: u.bookKey, chapter: u.chapters[0], verse: Number(at?.dataset.verse) || null };
  }

  /**
   * Note where the text is, before the page takes the pane off it to redraw
   * the panes (which resets its scrolling, BA51), and return what puts it
   * back: the verse start at or above the reading line goes back the same
   * distance from it, however a new width has rewrapped the lines. The move
   * isn't the reader's scrolling, so nothing is told.
   */
  function keep() {
    const s = sectionAtLine();
    if (!s || !scroller.clientHeight) return () => {};
    const y = line();
    const marks = verseMarks(s);
    const mark = marks[indexAtLine(topsOf(marks), y)] ?? s;
    const offset = mark.getBoundingClientRect().top - y;
    return () => {
      if (destroyed || !mark.isConnected || !scroller.clientHeight) return;
      readerMoved = false;
      const delta = mark.getBoundingClientRect().top - line() - offset;
      if (Math.abs(delta) >= 1) scroller.scrollTop += delta;
    };
  }

  // The verse at the reading line, noted while the pane is settled, and the
  // size it was noted at. A new size rewraps the text above it, so the
  // ResizeObserver puts it back (BA54). A note is taken only at the size it
  // was last noted at, since a scroll after a resize but before the
  // observer runs would note the verse the rewrap left there.
  let held = null;
  const size = () => [scroller.clientWidth, scroller.clientHeight];
  function note() {
    const [w, h] = size();
    held = { back: keep(), w, h };
  }
  const resized = () => !held || held.w !== scroller.clientWidth || held.h !== scroller.clientHeight;

  // ---- loading as the reader nears an edge ----

  async function fill() {
    if (destroyed || hi < lo) return;
    const n = seq;
    const h = scroller.clientHeight || 400;
    const below = scroller.scrollHeight - scroller.scrollTop - h;
    if (!loadingDown && !stalled && below < h * AHEAD && hi < units.length - 1) {
      loadingDown = true;
      const i = hi + 1;
      const section = await render(i);
      // The flag belongs to this generation's load: a jump has reset it, and a
      // late chapter must not clear a newer load's (DK8-5).
      if (n === seq) loadingDown = false;
      if (n !== seq) return;
      if (!section) {
        // Shown at the foot, where the reader is headed; Try again redraws it.
        stalled = true;
        const f = failed(units[i], i, () => { f.remove(); stalled = false; fill(); });
        text.append(f);
        return;
      }
      text.append(section);
      sections.set(i, section);
      deskChaptersMoved();
      hi = i;
      fill();
      return;
    }
    if (!loadingUp && !stalledUp && scroller.scrollTop < h * AHEAD && lo > 0) {
      loadingUp = true;
      const i = lo - 1;
      const section = await render(i);
      if (n === seq) loadingUp = false;
      if (n !== seq) return;
      if (!section) {
        // Shown at the top, as the case below is at the foot, and held so the
        // text being read doesn't move; Try again loads it again.
        stalledUp = true;
        const f = failed(units[i], i, () => { hold(() => f.remove()); stalledUp = false; fill(); });
        hold(() => text.prepend(f));
        return;
      }
      hold(() => text.prepend(section));
      sections.set(i, section);
      deskChaptersMoved();
      lo = i;
      if (!resized()) note();
      fill();
    }
  }

  // ---- going to a passage ----

  /** The element a passage points at in its section. */
  function targetIn(section, p) {
    if (!p.verse || section.classList.contains("desk-lit__chapter--draft")) return section;
    const prefix = litPrefix(paneId, p.bookKey, p.chapter);
    return section.querySelector(`[id="${prefix}v${p.verse}"]`)?.closest(".vglue, sup") ?? section;
  }

  function scrollTo(section, p) {
    const target = targetIn(section, p);
    const top = target.getBoundingClientRect().top;
    const box = scroller.getBoundingClientRect();
    // A verse sits just above the reading line; a chapter starts at the top.
    const want = target === section ? box.top + 4 : line() - 8;
    scroller.scrollTop += top - want;
  }

  /**
   * Show a passage. Within the chapters on the page it scrolls; elsewhere the
   * page starts again at that chapter and fills in around it. `jump`: a move
   * from elsewhere, which keeps where the pane was as its way back (E168);
   * any other move only ends a run of jumps.
   */
  async function goTo(passage, { force = false, jump = false } = {}) {
    const p = checkPassage(passage);
    if (!p || destroyed) return;
    if (!force && told && sameChapter(told, p) && told.verse === p.verse) return;
    if (jump) back.jumped(told, p);
    else back.moved(p);
    told = p;
    readerMoved = false;
    // A stub's place still waiting is the reader's old one: going elsewhere drops it.
    clearTimeout(stubWait);
    stubWait = 0;
    showPlace(p);
    const i = unitIndex(units, p.bookKey, p.chapter);
    if (i < 0) return;
    const there = sections.get(i);
    if (there?.isConnected) {
      unpark(there); // its verse is to be measured
      scrollTo(there, p);
      if (!resized()) note();
      fill();
      return;
    }
    const n = ++seq;
    loadingUp = loadingDown = stalled = stalledUp = false;
    // Nothing is on the page until the chapter comes, so nothing fills in
    // around the old place meanwhile.
    lo = 0;
    hi = -1;
    sections.clear();
    parked.clear();
    for (const l of lenses.splice(0)) l?.destroy?.();
    text.replaceChildren(make("p", "desk-dp__status", `Loading ${passageLabel({ ...p, verse: null })}…`));
    deskChaptersMoved();
    const section = await render(i);
    if (n !== seq) return;
    if (!section) {
      text.replaceChildren(failed(units[i], i, () => goTo(p, { force: true })));
      return;
    }
    text.replaceChildren(section);
    sections.set(i, section);
    deskChaptersMoved();
    lo = hi = i;
    scrollTo(section, p);
    note();
    fill();
  }

  // ---- the reader's scrolling ----

  // Only the reader's own scrolling moves the place (the Greek pane's rule).
  const byReader = () => { readerMoved = true; };
  // A place the reader scrolled to is where the next jump goes back to (E168).
  const readTo = (p) => {
    back.moved(p);
    tell(p);
  };
  for (const type of ["wheel", "pointerdown", "touchstart", "keydown"]) {
    scroller.addEventListener(type, byReader, { passive: true });
  }

  let frame = 0;
  scroller.addEventListener("scroll", () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!resized()) note();
      fill();
      balance();
      if (!readerMoved) return;
      clearTimeout(stubWait);
      stubWait = 0;
      const p = placeNow();
      if (!p || (told && sameChapter(told, p) && told.verse === p.verse)) return;
      // Scrolling past a stub runs through its chapters by the frame (Acts
      // has 28), and each would send the following panes to fetch one, so a
      // chapter there is told only once the reader stops on it (BA64).
      if (units[Number(sectionAtLine()?.dataset.unit)]?.draft) {
        stubWait = setTimeout(() => { stubWait = 0; readTo(p); }, STUB_SETTLE);
        return;
      }
      readTo(p);
    });
  }, { passive: true });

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
    const section = a.closest(".desk-lit__chapter");
    const bookKey = section?.dataset.book;
    const chapter = Number(section?.dataset.chapter);
    if (!bookKey || !chapter) return;
    let source;
    try {
      source = await loadChapterPage(bookKey, chapter);
    } catch (_) {
      return;
    }
    const verse = Number(a.closest("[data-verse]")?.dataset.verse) || null;
    const letter = a.textContent.trim();
    const where = passageLabel({ bookKey, chapter, verse });
    const panel = footnotePanel({
      title: `${where}, footnote ${letter}`,
      label: `Footnote ${letter}, ${where}`,
      body: source.footnoteBody(a.dataset.fn),
    });
    // The popover belongs to the place the pane is leaving, so it closes first.
    routeFootnoteLinks(panel, showPassage && ((passage) => {
      closePanel();
      showPassage(passage);
    }));
    // The same offer Chapter View's popover makes, naming the chapter since a
    // pane holds many; only pins.js listens (3g), and only with a notebook.
    document.dispatchEvent(
      new CustomEvent("lit:footnote-actions", { detail: { panel, note: { id: a.dataset.fn }, ref: a, book: bookKey, chapter } }),
    );
    showPanel(a, panel, { restoreFocus: a });
    panel.focus({ preventScroll: true });
  });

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
    fill();
  });
  ro.observe(scroller);

  /**
   * What this pane's text shows: `list` is the marks it hides now (its
   * "Show", or the Reading arrangement). Verse numbers or footnote letters
   * going or coming rewrap every chapter above the reading line without a new
   * size, so the verse noted there is put back as a new size puts it back,
   * in this task, and the text is never seen to jump.
   */
  function setMarks(list) {
    const next = markList(list);
    if (next.length === hidden.length && next.every((id, i) => id === hidden[i])) return;
    hidden = next;
    stampMarks(el, hidden);
    show.sync();
    // Highlights and the verse numbers' names are drawn by others
    // (highlights.js, verse-labels.js), which redraw on a setting's change.
    document.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: { name: "paneMarks", paneId } }));
    if (destroyed || !scroller.clientHeight) return;
    held?.back();
    note();
    fill();
  }

  queueMicrotask(() => goTo(start, { force: true }));

  return {
    el,
    goTo,
    keep,
    setMarks,
    // The previous or next chapter, as the bar's arrow moves it (not a jump):
    // false at an end, or before the pane knows its place.
    step(dir) {
      const to = told && stepChapter(told, dir < 0 ? -1 : 1);
      if (!to) return false;
      goTo(to, { force: true });
      tell(to);
      return true;
    },
    backPlace: () => back.place(),
    forgetBack: () => back.forget(),
    destroy() {
      destroyed = true;
      seq++;
      ro.disconnect();
      show.destroy();
      if (frame) cancelAnimationFrame(frame);
      clearTimeout(stubWait);
      for (const l of lenses.splice(0)) l?.destroy?.();
      tools.destroy();
      offDesk();
      if (currentPanel()?.trigger instanceof Node && el.contains(currentPanel().trigger)) closePanel();
    },
  };
}
