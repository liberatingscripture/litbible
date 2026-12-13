// src/scripts/desk/tab-verse.js
//
// The Notebook panel's "This verse" tab (STUDY-DESK.md, N10; BVJ 2026-10-02:
// one verse at a time), on Chapter View chapters: the verse the reader picked,
// with the translation's footnotes on it and the reader's own notes,
// bookmark and highlights, and a way to add a note, headed "Notebook" as the
// tab is, since it holds more than notes (BVJ, 2026-12-01, Q418; empty, it
// says "Nothing kept on this verse."). Each row has what its row in the
// Notebook tab has (E148; BVJ, 2026-11-17: "It should have all the options
// to interact with it on both tabs"): a bookmark its line and the follow
// link, a highlight its words in the colour's own look, what each has as
// chips (its labels, its collections), and what can be done on a line under
// them (row-chips.js): Edit for a note and a bookmark, a bookmark's Label…,
// Add to collection…, and Delete or Remove. Removing shows the Undo
// bar, as in the Notebook tab. The verse's Greek joins it later (phase 1f).
// Other translations are deferred indefinitely (BVJ, 2026-10-11).
//
// Every chapter the page holds (Featherboa's BS-08, BS-20, WB-14; queue Q121):
// a chapter's page reads on into the chapters around it (read-on.js), each
// with its ids prefixed (`john-4-v16`), and the tab shows a verse of any of
// them with that chapter's words, footnotes, Greek, and marks.
//
// Following the reading, on the Read page (E269; BVJ, 2026-12-07: "This
// verse should follow by default but be able to be controlled by the
// user"): it opens at the verse in the address (#v16), or else at the verse
// being read, and as the reader reads on it moves to the verse at the
// reading line, in whichever chapter on the page holds it (`readerAt`, told
// by the panel once a scroll settles). The lock at the end of its top line
// (follow-lock.js) shows which: open while it follows, closed while it
// stays.
//
// Picking a verse closes the lock (N10: a picked verse stays put while the
// reader reads on): opening a verse's menu while the notebook is open moves
// the tab to that verse in its own chapter, and "Show in Notebook" in the
// verse menu or the selection panel (actions.js), the margin's "N more
// notes," Previous and Next, and Go deeper's "This chapter" do too. Opening
// the lock moves nothing at once: the tab goes to the verse being read at the
// reader's next move (BVJ: "only when the user scrolls after unlocking it.
// not immediately"). Nothing about it is kept: each page opens following.
//
// Previous and Next step to the neighbouring verse (BVJ, 2026-10-08), over
// the LIT's verse gaps (Matthew 17 runs 20, 22), since they follow the verse
// numbers the page has. Past a chapter's edge they go on into the chapter the
// page holds before or after it (a draft's entry, which has no text, is
// passed over), and they stop at the first and last verse on the page. They
// leave the page where it is: the reader is looking at the verse in the
// panel, not moving through the text.
//
// A gap asked for by name (a /desk pane's passage bar at Matthew 17:21) gets
// a view of its own rather than being refused (E157; BVJ, 2026-11-18,
// "3 and A"): its reference, "The LIT has no Matthew 17:21." where the words
// would be, the Greek section saying the same of the SBLGNT when the Greek has
// no words for it, and the LIT's own note that explains the gap. No My Notes
// and no Add a note: a mark needs words to sit on, as a bookmark's refusal of
// a gap already says (desk-bookmark-change.mjs).
//
// Your own chains (N4): a reference typed in a note is a link, and this tab
// lists the notes of the reader's that cite the verse shown, "Mentioned in
// your note on Romans 8:3–4", with the note's words and a way to its place.
//
// A note or highlight whose wording has changed (change-notice.js) carries
// the same flag as in My Notes, "Wording changed · Review", under its words,
// which opens the card beside it.
//
// The footnotes are copied from the chapter's own footnote list on the page,
// so they read exactly as they do there, links included, and each carries
// the Pin button it has there (pins.js), named by the note's id on its
// chapter's own page. Nothing here adds to or changes the scripture on the
// page.

import { notesCiting } from "../../lib/desk-chains.mjs";
import { shortQuote } from "../../lib/desk-notes.mjs";
import { COLORS, canEdit, verseCopyFor } from "../../lib/desk-records.mjs";
import { forChapter, recordHref, recordReference, takeOff } from "../../lib/desk-store-core.mjs";
import { isFollowing } from "../../lib/desk-bookmarks.mjs";
import { labelMap, takesLabels } from "../../lib/desk-labels.mjs";
import { adjacentVerse, gapNote, recordsOnVerse } from "../../lib/desk-verse.mjs";
import { isVerseGap } from "../../data/verse-gaps.js";
import { W, flattenWords } from "../../lib/desk-greek.mjs";
import { pageAnchorText } from "../../lib/desk-anchor-dom.mjs";
import { readOnPrefix } from "../../lib/read-on.mjs";
import { verseAtReadingLine } from "../last-read.js";
import { drawBookmarkLine, followBookmark, followsHere, stopFollowing } from "./bookmark-follow.js";
import { flagButton, noticesFor, openNotice } from "./change-notice.js";
import { addKindGlyph, chevronIcons, glyph } from "./glyphs.js";
import { fillNoteWords } from "./note-words.js";
import { loadChapterGreek } from "./greek-data.js";
import { routeFootnoteLinks } from "./footnote-links.js";
import { undoEntry } from "./history.js";
import { chapterText, goDeeperOf, pageTextBox, readingChapterBoxes } from "./page.js";
import { bookKeyToLabel } from "../../data/books.js";
import { pinButton } from "./pins.js";
import { createFollowLock } from "./follow-lock.js";
import { showUndo } from "./undo-bar.js";
import { setTip } from "../tip.js";
import { currentPanel } from "../lit-panel.js";
import { bringIntoList, make, scroller } from "./dom.js";
import { followLinkButton, moveItHereButton } from "./bookmark-stop.js";
import { labelsSubject, openLabelsPopover } from "./labels-ui.js";
import { collectionsTag } from "./collections/collections-popover.js";
import { commandLine, holdRowFocus, rowChips } from "./row-chips.js";
import { collectionHref, collectionLink, addPassageToCollection, openCollectionHere } from "./collections/add-passage.js";
import { openNewCollection } from "./collections/new-collection.js";
import { openPickWindow } from "./pick-window.js";
import { dateWords } from "./desk-text.js";
import { addableCollections, collectionName, collectionsHolding, passageMember } from "../../lib/desk-collections.mjs";
import { passageFromVerses, passageReference } from "../../lib/desk-sheet-passages.mjs";
import { nameOf } from "./record-words.js";

// A highlight's words are shown in part, as in My Notes: about this many.
const HIGHLIGHT_WORDS = 24;

// This verse's chevrons are 18 pixels; the passage bar's and the intro pane's are 16.
const { prev: ICON_PREV, next: ICON_NEXT } = chevronIcons(18);

/**
 * @param {{ store: object | null, here: { bookKey: string, chapter: number, label: string },
 *   visible: () => boolean, panelOpen: () => boolean,
 *   onEdit?: (record: object, trigger: Element) => void,
 *   onAddNote?: (draft: object, trigger: Element) => void,
 *   goHere?: { can(record: object): boolean, go(record: object): void } | null,
 *   ctx?: (() => object) | null,
 *   showInText?: { can(record: object): boolean, go(record: object): void } | null,
 *   greek?: { open?(verse: number, t: number, where: { bookKey: string, chapter: number }): void,
 *     href?(verse: number, t: number, where: { bookKey: string, chapter: number }): string } | null,
 *   source?: { textBox: Element | null, footnoteBody: (id: string) => Element | null,
 *     anchorText: () => object } | null,
 *   startVerse?: number | null, idSuffix?: string,
 *   onVerse?: ((verse: number, where: { bookKey: string, chapter: number }) => void) | null,
 *   showPassage?: ((passage: object) => unknown) | null,
 *   showLabel?: ((labelId: string) => unknown) | null,
 *   place?: (() => ({ bookKey: string, chapter: number } | null)) | null,
 *   lock?: boolean }} options
 *   `ctx` and `showInText` are what the change notice's card needs; `greek`
 *   is where a word of the verse's Greek leads: beside a chapter a link into
 *   Study at the verse, with its Greek pane at the word (`href`; Featherboa's
 *   Phase 5, ST-62: Greek leaves the Notebook), on /desk the Greek pane there
 *   (`open`); both are told the word's chapter. `here` is the tab's own
 *   chapter: the page's, beside which the chapters it reads on into are
 *   shown too, and `place()` the chapter in view, where the tab first opens
 *   while it follows the reading (the Notebook panel's; left out, it stays
 *   on its own chapter and never follows by itself); `lock` draws the lock
 *   that says whether it follows (the Read page; Study's is in the pane's
 *   passage bar). On /desk the chapter isn't the page's:
 *   `source` reads it from the chapter's fetched Chapter View page
 *   (chapter-page.js), and the tab shows that chapter alone; `startVerse` is
 *   where it opens, and `idSuffix` keeps two panes' ids apart. `onVerse`
 *   hears the verse Previous or Next steps to, and its chapter, so the panes
 *   that share a passage move together. `showPassage` is passed only by the
 *   /desk pane: a plain click on a scripture reference in a footnote moves
 *   the LIT pane (footnote-links.js). `showLabel` is a label's "Show only
 *   Advent": the tab has no label filter, so it opens the Notebook narrowed
 *   to it (E255).
 * @returns {{ el: HTMLElement, render: () => Promise<void>,
 *   setVerse: (verse: number, where?: { bookKey: string, chapter: number } | null) => boolean,
 *   focusHeading: () => void, showNotes: () => Promise<void>,
 *   showChapter: (bookKey: string, chapter: number) => void,
 *   readerAt: (where: { bookKey: string, chapter: number, verse: number | null }) => void,
 *   follows: () => boolean, setFollows: (on: boolean) => void, destroy: () => void }}
 *   `setVerse` shows a verse of the chapter `where` names, the tab's own when
 *   it is left out, and is false (showing what it showed) when the tab can't
 *   show that verse there. `readerAt` is where the reader is now, once a
 *   scroll settles: the tab goes there while it follows. `setFollows` sets
 *   the lock, moving nothing (the tour's restore).
 */
export function createVerseTab({
  store, here, visible, panelOpen, onEdit = null, onAddNote = null, goHere = null, ctx = null, showInText = null,
  greek = null, source = null, startVerse = null, idSuffix = "", onVerse = null, showPassage = null, showLabel = null, place = null,
  lock = false,
}) {
  // A footnote's body on the page, by its id there: a chapter read on into
  // keeps its own list, its ids prefixed.
  const pageNote = (id) => document.getElementById(id)?.querySelector(".fn-body") ?? null;

  /**
   * A chapter the tab can show: its text (`box`), the prefix its ids carry on
   * this page ("john-4-" on one read on into, "" on the tab's own), its verse
   * numbers, where its footnotes are, and its words as anchor text, read
   * fresh (`readText`).
   */
  function chapterOf(bookKey, chapter, box, prefix, footnoteBody, readText, label = `${bookKeyToLabel(bookKey)} ${chapter}`) {
    const markers = Array.from(box?.querySelectorAll(`sup.vn[id^="${prefix}v"]`) ?? []);
    const numberOf = (id) => Number(id.slice(prefix.length + 1));
    const verses = markers.map((m) => numberOf(m.id)).filter(Number.isFinite);
    return { bookKey, chapter, label, box, prefix, markers, numberOf, verses, footnoteBody, readText };
  }

  // The tab's own chapter: the page's, or on /desk the one its pane shows.
  const home = source
    ? chapterOf(here.bookKey, here.chapter, source.textBox, "", source.footnoteBody, source.anchorText, here.label)
    : chapterOf(here.bookKey, here.chapter, pageTextBox(), "", pageNote, chapterText, here.label);

  // The chapters read on into, each read once, by its text box.
  const readOn = new WeakMap();

  /**
   * Every chapter the tab can show, in the page's order: the page's own and,
   * on a page that reads on, each published chapter loaded beside it. On
   * /desk, the pane's chapter alone.
   */
  function chapters() {
    if (source || !home.box) return [home];
    const boxes = readingChapterBoxes();
    if (!boxes.some((c) => c.box === home.box)) return [home];
    return boxes.map(({ box, bookKey, chapter }) => {
      if (box === home.box) return home;
      if (!readOn.has(box)) {
        readOn.set(box, chapterOf(bookKey, chapter, box, readOnPrefix(bookKey, chapter), pageNote, () => pageAnchorText(box.children)));
      }
      return readOn.get(box);
    });
  }

  const sameChapter = (a, b) => Boolean(a && b && a.bookKey === b.bookKey && Number(a.chapter) === Number(b.chapter));

  /** The chapter `where` names (`{ bookKey, chapter }`) if the tab can show it, or the tab's own when `where` is left out. */
  function chapterFor(where) {
    if (!where) return home;
    return chapters().find((c) => sameChapter(c, where)) ?? null;
  }

  let at = home; // the chapter the tab shows
  let verse = null; // its verse shown
  // Whether the tab follows the reading (E269): from the start where there is
  // a reading to follow (`place`, the Read page), until a verse is picked (its
  // menu, Show in Notebook, "N more notes," a step, This chapter) or the lock
  // is closed; then it stays on its verse while the reader reads on (N10).
  // The lock opens it again, and the reader's next move takes it along.
  let follows = Boolean(place);
  // "This chapter" (showChapter): its part, the chapter whose rows it shows
  // ("john 4"), and whether it follows the tab's chapter.
  let chapterPart = null;
  let partKey = null;
  let partFollows = false;

  const ref = (v, c = at) => `${c.label}:${v}`;

  const el = document.createElement("div");
  el.className = "desk-verse";
  el.innerHTML = `
    <div class="desk-verse__head">
      <button type="button" class="desk-verse__step" data-step="-1">${ICON_PREV}</button>
      <h3 class="desk-verse__ref" id="deskVerseRef${idSuffix}" tabindex="-1"></h3>
      <button type="button" class="desk-verse__step" data-step="1">${ICON_NEXT}</button>
    </div>
    <p class="desk-verse__text"></p>
    <section class="desk-verse__section desk-verse__greek" aria-labelledby="deskVerseGreekTitle${idSuffix}" hidden>
      <h4 class="desk-verse__subhead" id="deskVerseGreekTitle${idSuffix}">Greek</h4>
      <p class="desk-verse__greek-text" lang="grc"></p>
      <p class="desk-verse__absent" hidden></p>
    </section>
    <section class="desk-verse__section desk-verse__fns" aria-labelledby="deskVerseFnsTitle${idSuffix}" hidden>
      <h4 class="desk-verse__subhead" id="deskVerseFnsTitle${idSuffix}">Footnotes</h4>
      <ol class="desk-verse__fn-list"></ol>
    </section>
    <section class="desk-verse__section desk-verse__notes" aria-labelledby="deskVerseMineTitle${idSuffix}">
      <h4 class="desk-verse__subhead" id="deskVerseMineTitle${idSuffix}" tabindex="-1">Notebook</h4>
      <ul class="desk-verse__mine"></ul>
      <p class="desk-verse__empty" hidden>Nothing kept on this verse.</p>
      <button type="button" class="desk-pin desk-pin--glyph desk-verse__add" aria-label="Add note on this verse">${glyph("note", "desk-verse__add-glyph")}<span class="desk-pin__word" aria-hidden="true">Note</span></button>
    </section>
    <section class="desk-verse__section desk-verse__collections" aria-labelledby="deskVerseCollectionsTitle${idSuffix}" hidden>
      <h4 class="desk-verse__subhead" id="deskVerseCollectionsTitle${idSuffix}">Collections</h4>
      <p class="desk-verse__collections-line"></p>
      <button type="button" class="desk-item__tag desk-verse__collections-add">Add to collection…</button>
    </section>
    <section class="desk-verse__section desk-verse__chains" aria-labelledby="deskVerseChainsTitle${idSuffix}" hidden>
      <h4 class="desk-verse__subhead" id="deskVerseChainsTitle${idSuffix}">Notes that cite this verse</h4>
      <ul class="desk-verse__mentions"></ul>
    </section>`;

  const heading = el.querySelector(".desk-verse__ref");
  const text = el.querySelector(".desk-verse__text");
  const greekSection = el.querySelector(".desk-verse__greek");
  const greekText = el.querySelector(".desk-verse__greek-text");
  const greekAbsent = greekSection.querySelector(".desk-verse__absent");
  const fnSection = el.querySelector(".desk-verse__fns");
  const fnList = el.querySelector(".desk-verse__fn-list");
  const mine = el.querySelector(".desk-verse__mine");
  const notesSection = el.querySelector(".desk-verse__notes");
  const notesHead = notesSection.querySelector(".desk-verse__subhead");
  const empty = el.querySelector(".desk-verse__empty");
  const add = el.querySelector(".desk-verse__add");
  setTip(add, "Add note on this verse");
  const chainsSection = el.querySelector(".desk-verse__chains");
  const mentions = el.querySelector(".desk-verse__mentions");
  const steps = Array.from(el.querySelectorAll(".desk-verse__step"));
  // The lock, at the end of the top line, after Next (E269).
  const followLock = lock && place ? createFollowLock({ onToggle: (on) => setFollows(on) }) : null;
  if (followLock) {
    el.querySelector(".desk-verse__head").append(followLock.el);
    followLock.set(follows);
  }
  add.hidden = !onAddNote || !store;
  const collectionsSection = el.querySelector(".desk-verse__collections");
  const collectionsLine = el.querySelector(".desk-verse__collections-line");
  const collectionsAdd = el.querySelector(".desk-verse__collections-add");

  let notices = new Map(); // id -> the change notice of a record shown, if it has one
  let labelsRow = null; // the bookmark whose Label… popover is open, so a redraw can hand it the new button
  let collectionsRow = null; // likewise for Add to collection…

  /** A verse number the chapter has no verse for: one the LIT leaves out (Matthew 17:21). */
  const isGap = (v, c = at) => !c.verses.includes(v) && isVerseGap(c.bookKey, c.chapter, v);
  /** A verse the tab can show: one on the page, or a gap, which has a view of its own. */
  const canShow = (v, c = at) => c.verses.includes(v) || isGap(v, c);

  /**
   * Where the tab opens in a chapter before the reader picks: in its own
   * chapter the pane's passage or the address's verse, else the verse being
   * read there, else its first.
   */
  function startingVerse(c) {
    if (c === home) {
      if (startVerse != null && canShow(startVerse, c)) return startVerse;
      if (source) return c.verses[0] ?? null;
      const m = /^#v(\d+)/.exec(window.location.hash);
      const fromHash = m ? Number(m[1]) : null;
      if (fromHash && canShow(fromHash, c)) return fromHash;
    }
    return verseAtReadingLine(c.markers, (id) => c.numberOf(id) || null) ?? c.verses[0] ?? null;
  }

  /**
   * Where a tab that follows first opens: the chapter in view (the page may
   * have read on before the tab was first drawn). A draft's entry, which has
   * no text, leaves it on its own chapter.
   */
  function openInView() {
    if (!follows || !place) return;
    const c = chapterFor(place());
    if (c?.verses.length) at = c;
  }

  /**
   * Where the reader is now, once a scroll settles (the panel's): a tab that
   * follows goes to that verse, in whichever chapter on the page holds it,
   * or to the chapter's first verse while the reading line is above it. A
   * draft's entry, which has no text, leaves it where it was. Drawn only
   * while it shows; behind another tab it keeps the place for when it does.
   */
  function readerAt(where) {
    if (!follows || !where) return;
    const c = chapterFor(where);
    if (!c?.verses.length) return;
    const v = where.verse != null && c.verses.includes(Number(where.verse)) ? Number(where.verse) : c.verses[0];
    if (sameChapter(c, at) && v === verse) return;
    at = c;
    verse = v;
    render();
  }

  /** Open or close the lock (E269): opened, the tab waits for the reader's next move. */
  function setFollows(on) {
    follows = Boolean(on) && Boolean(place);
    followLock?.set(follows);
  }

  function setVerse(v, where = null) {
    const c = chapterFor(where);
    if (!c || !canShow(v, c)) return false;
    at = c;
    verse = v;
    setFollows(false); // a picked verse stays put (N10)
    render();
    return true;
  }

  /**
   * Where Previous (-1) or Next (1) goes from verse `v` of chapter `c`, as
   * `{ chap, verse }`: the verse beside it, else on into the chapter the page
   * holds after it (its first verse) or before it (its last), passing over a
   * draft's entry; null past the first or last verse on the page.
   */
  function stepFrom(c, v, step) {
    const to = adjacentVerse(c.verses, v, step);
    if (to != null) return { chap: c, verse: to };
    const all = chapters();
    const i = all.findIndex((x) => sameChapter(x, c));
    if (i < 0) return null;
    for (let j = i + step; j >= 0 && j < all.length; j += step) {
      const edge = adjacentVerse(all[j].verses, step > 0 ? -Infinity : Infinity, step);
      if (edge != null) return { chap: all[j], verse: edge };
    }
    return null;
  }

  /** Previous and Next, named for the verse each goes to. */
  function drawSteps() {
    if (verse == null) return;
    for (const b of steps) {
      const step = Number(b.dataset.step);
      const to = stepFrom(at, verse, step);
      const name = step < 0 ? "Previous verse" : "Next verse";
      // aria-disabled rather than disabled, so a button pressed to the
      // page's first or last verse keeps focus.
      b.setAttribute("aria-disabled", String(to == null));
      b.setAttribute("aria-label", to == null ? name : `${name}, ${ref(to.verse, to.chap)}`);
      b.title = to == null ? "" : ref(to.verse, to.chap);
    }
  }

  let seq = 0;
  async function render() {
    if (!visible()) return;
    if (verse == null) {
      openInView();
      verse = startingVerse(at);
    }
    if (verse == null) return;
    const n = ++seq;
    const c = at;
    const v = verse;

    heading.textContent = ref(v, c);
    drawSteps();
    followLock?.fit(); // the lock's word, where the line holds it beside this reference

    // A gap's line is the tab speaking, not scripture, so it takes the
    // panel's look for "nothing here" rather than the verse's (E157).
    const gap = isGap(v, c);
    text.textContent = gap ? `The LIT has no ${ref(v, c)}.` : verseCopyFor(c.readText(), v) ?? "";
    text.classList.toggle("desk-verse__absent", gap);
    notesSection.hidden = gap;
    renderGreek(c, v, n);
    renderFootnotes(c, v, gap);
    if (partFollows) drawChapterPart(c);

    const records = store ? forChapter(await store.byChapter(c.bookKey, c.chapter), c.bookKey, c.chapter) : [];
    // The whole notebook: the labels a bookmark wears, and the notes citing the verse.
    const every = store ? await store.all() : [];
    if (n !== seq) return; // a newer render has started
    // A note on a footnote shows under its footnote above, not on the verse.
    // A gap shows no marks: its My Notes is hidden (E157).
    const on = gap ? [] : recordsOnVerse(records, v).filter(
      (r) => r.kind === "note" || r.kind === "bookmark" || r.kind === "savedPassage" || r.kind === "highlight",
    );
    notices = store && ctx ? noticesFor(on) : new Map();
    const labelsById = labelMap(every);
    const keepFocus = holdRowFocus(mine);
    mine.replaceChildren(...on.map((r) => itemFor(r, labelsById, every)));
    keepFocus();
    empty.hidden = on.length > 0;
    // A save that redrew the rows took the button the open Label… popover
    // belongs to; point it at the one that replaced it, as the Notebook tab does.
    const open = currentPanel();
    for (const [row, cls, kind] of [[labelsRow, "desk-item__labels", "labels"], [collectionsRow, "desk-item__collections", "collections"]]) {
      if (!open || !row || open.kind !== kind) continue;
      const b = mine.querySelector(`[data-id="${CSS.escape(row)}"] .${cls}`);
      if (b) {
        open.trigger = b;
        open.restoreFocus = b;
      }
    }

    drawCollections(every, c, v);

    // Notes anywhere in the notebook that cite this verse in their words.
    const cited = store ? notesCiting(every, { bookKey: c.bookKey, chapter: c.chapter, verse: v }) : [];
    mentions.replaceChildren(...cited.map(({ record }) => mentionItem(record)));
    chainsSection.hidden = cited.length === 0;
  }

  /**
   * The Collections section (D13, decision 11): "In Advent series and
   * Christmas Eve service." with each name a link to the collection's page,
   * and Add to collection… (it only adds; the checkboxes a row's
   * opens also take out). The section is there whenever a verse can be
   * added to a collection, with "Not in any collection yet." when none holds
   * it, as the Notebook section keeps its button beside "Nothing kept" (the
   * button is the only way to start). A gap has none, as it has no notes.
   */
  function drawCollections(records, c = at, v = verse) {
    if (!store || !ctx || v == null || isGap(v, c)) {
      collectionsSection.hidden = true;
      return;
    }
    const names = collectionsHolding(records, { bookKey: c.bookKey, chapter: c.chapter, verse: v });
    collectionsSection.hidden = false;
    if (!names.length) {
      collectionsLine.textContent = "Not in any collection yet.";
      return;
    }
    const nodes = ["In "];
    names.forEach((c, i) => {
      if (i > 0) nodes.push(names.length === 2 ? " and " : i === names.length - 1 ? ", and " : ", ");
      const a = make("a", "desk-verse__mention-ref", c.name);
      a.href = collectionHref(c.id);
      // On /study its place opens here, without loading the page again.
      a.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (openCollectionHere(c.id)) e.preventDefault();
      });
      nodes.push(a);
    });
    nodes.push(".");
    collectionsLine.replaceChildren(...nodes);
  }

  // A collection's write wakes no view of marks (NO_CHAPTER_KINDS), so this
  // section listens for collections itself.
  const offCollections = store?.subscribe?.(
    () => {
      if (!visible()) return;
      store.all().then((records) => visible() && drawCollections(records)).catch((err) => console.error("Study: the Collections line wasn’t drawn", err));
    },
    { kinds: ["collection"] },
  );

  /** "Add to collection…": this verse, whole, as a passage, in the collection the reader picks. */
  async function openAddToCollection() {
    if (verse == null || !store || !ctx) return;
    const c = at;
    const v = verse;
    const where = { bookKey: c.bookKey, chapter: c.chapter };
    let fields;
    try {
      fields = passageFromVerses(c.readText(), where, v, v, ctx().contentVersion);
    } catch (err) {
      console.error("Study: couldn’t read the verse for the collection", err);
      fields = passageFromVerses(null, where, v, v);
    }
    const reference = passageReference(fields);
    const box = collectionsAdd.getBoundingClientRect();
    const near = { left: box.left, top: box.top };
    const items = (records) =>
      addableCollections(records).map((c) => ({
        id: c.id,
        name: c.name,
        detail: c.modified && dateWords(c.modified) ? `Changed ${dateWords(c.modified)}` : "",
      }));
    const records = await store.all();
    const picker = openPickWindow({
      heading: "Add to collection",
      title: "All collections",
      lead: `${reference} goes into the collection you pick.`,
      noun: ["collection", "collections"],
      items: items(records),
      near,
      back: collectionsAdd,
      action: {
        label: "New collection…",
        onPress: () =>
          openNewCollection({
            store,
            ctx,
            near,
            firstMember: passageMember(fields),
            lead: `${reference} will be its first passage.`,
            back: collectionsAdd,
            onCreated: (collection, entry) =>
              showUndo(`${reference} added to ${collectionName(collection)}.`, () => undoEntry(entry), {
                link: collectionLink(collection.id),
              }),
          }),
      },
      onPick: (item) => addPassageToCollection({ store, ctx, collectionId: item.id, fields, name: item.name }),
    });
    return picker;
  }
  collectionsAdd.addEventListener("click", () => openAddToCollection());

  /**
   * One note that cites the verse: where it is, linked (to its place in the
   * margin when that is on this page, else to the page), then its words,
   * whose own references link and preview like the note's anywhere else.
   */
  function mentionItem(r) {
    const li = document.createElement("li");
    li.className = "desk-verse__mention";
    // "a footnote in Romans 8:3" for a note on a footnote (rule 23; BA20).
    const where = recordReference(r);
    const lead = document.createElement("p");
    lead.className = "desk-verse__mention-lead";
    lead.append("Mentioned in your note on ");
    const href = recordHref(r);
    const place = document.createElement(href ? "a" : "span");
    place.className = "desk-verse__mention-ref";
    place.textContent = where || "this Notebook";
    if (href) {
      place.href = href;
      if (goHere?.can(r)) {
        place.addEventListener("click", (e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          goHere.go(r);
        });
      }
    }
    lead.append(place, ".");
    const words = document.createElement("p");
    words.className = "desk-verse__mention-words";
    fillNoteWords(words, r.body);
    li.append(lead, words);
    return li;
  }

  /**
   * The verse's Greek after its text: SBL's words, signs as printed, each word
   * a link into Study at the word (beside a chapter) or a button that opens
   * the Greek pane there (on /desk). One word is a tab stop and the
   * arrow keys step through, as in the Greek tab. A verse the SBLGNT has no
   * words for says so in this section ("The SBLGNT has no Matthew 17:21.",
   * E157), each text naming what it lacks; left out only when the files
   * can't be had, which says nothing about the verse.
   */
  async function renderGreek(c, v, n) {
    if (!greek) return;
    // The store redraws this tab on every change; the same verse's Greek is
    // left alone, so a word being tabbed through keeps focus.
    const key = `${c.bookKey} ${c.chapter}:${v}`;
    if (greekText.dataset.verse === key && greekText.firstChild) return;
    let words = null;
    try {
      const data = await loadChapterGreek(c.bookKey, c.chapter);
      words = flattenWords(data.paragraphs).filter((x) => x.verse === v);
    } catch (_) {}
    if (n !== seq) return; // a newer render has started
    greekSection.hidden = !words;
    greekAbsent.hidden = !words || words.length > 0;
    greekAbsent.textContent = greekAbsent.hidden ? "" : `The SBLGNT has no ${ref(v, c)}.`;
    if (!words?.length) {
      greekText.replaceChildren();
      delete greekText.dataset.verse;
      return;
    }
    greekText.dataset.verse = key;
    const where = { bookKey: c.bookKey, chapter: c.chapter };
    const nodes = [];
    words.forEach(({ w }, k) => {
      if (w[W.pre]) nodes.push(document.createTextNode(w[W.pre]));
      const href = greek.href?.(v, w[W.t], where) ?? null;
      const b = document.createElement(href ? "a" : "button");
      if (href) b.href = href;
      else {
        b.type = "button";
        b.addEventListener("click", () => greek.open?.(v, w[W.t], where));
      }
      b.className = "desk-verse__gw";
      b.tabIndex = k === 0 ? 0 : -1;
      b.textContent = w[W.text];
      nodes.push(b);
      if (w[W.post]) nodes.push(document.createTextNode(w[W.post]));
    });
    greekText.replaceChildren(...nodes);
  }

  greekText.addEventListener("keydown", (e) => {
    const all = Array.from(greekText.querySelectorAll(".desk-verse__gw"));
    const at = all.indexOf(document.activeElement);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: all.length - 1 }[e.key];
    if (at < 0 || to === undefined || !all[to]) return;
    e.preventDefault();
    all[at].tabIndex = -1;
    all[to].tabIndex = 0;
    all[to].focus({ preventScroll: true });
  });

  /**
   * The footnote letters on a verse of chapter `c`, in order, each once:
   * `{ id, pinId, label }`, `id` the note's id on this page and `pinId` its id
   * on its chapter's own page, which is what a pin names (a chapter read on
   * into prefixes it here).
   */
  function notesOn(c, v) {
    const ids = [];
    if (v == null) return ids;
    for (const a of c.box?.querySelectorAll(`[data-verse="${v}"] sup.fn-ref a[href^="#${c.prefix}fn-"]`) ?? []) {
      const id = a.getAttribute("href").slice(1);
      if (ids.some((x) => x.id === id)) continue;
      ids.push({ id, pinId: id.slice(c.prefix.length), label: a.textContent.trim() });
    }
    return ids;
  }

  /**
   * The note that explains a gap (E157): the last on the verse before it or
   * the first on the verse after, whichever names the missing verse
   * (`gapNote`). Read off the page, so a chapter re-lettered by a revision
   * still finds it.
   */
  function gapNotes(c, v) {
    const before = notesOn(c, adjacentVerse(c.verses, v, -1)).at(-1);
    const after = notesOn(c, adjacentVerse(c.verses, v, 1))[0];
    const beside = [before, after].filter(Boolean).map((x) => ({ ...x, text: c.footnoteBody(x.id)?.textContent ?? "" }));
    const id = gapNote(beside, c.chapter, v);
    return beside.filter((x) => x.id === id).map(({ id: fn, pinId, label }) => ({ id: fn, pinId, label }));
  }

  function renderFootnotes(c, v, gap = false) {
    const ids = gap ? gapNotes(c, v) : notesOn(c, v);
    const items = [];
    for (const { id, pinId, label } of ids) {
      const body = c.footnoteBody(id);
      if (!body) continue;
      const clone = body.cloneNode(true);
      clone.querySelector(".footnote-backlink")?.remove();
      clone.removeAttribute("id");
      for (const withId of clone.querySelectorAll("[id]")) withId.removeAttribute("id");
      clone.className = "desk-verse__fn-body";
      routeFootnoteLinks(clone, showPassage);
      const li = document.createElement("li");
      li.className = "desk-verse__fn";
      const letter = document.createElement("span");
      letter.className = "desk-verse__fn-label";
      letter.textContent = label;
      li.append(letter, clone);
      // Pin, as under the note in the chapter's Footnotes list.
      const pin = store ? pinButton(pinId, label, { bookKey: c.bookKey, chapter: c.chapter }) : null;
      if (pin) li.append(pin);
      items.push(li);
    }
    fnList.replaceChildren(...items);
    fnSection.hidden = items.length === 0;
  }

  /**
   * One row, as the Notebook tab's is (E148, E254): its reference, its kind,
   * its words, what changed in the text under them, what it has (chips), and
   * on the last line what can be done (`commandLine`).
   */
  function itemFor(r, labelsById = new Map(), records = null) {
    const li = document.createElement("li");
    li.className = "desk-verse__item";
    li.dataset.id = r.id;
    const main = make("div", "desk-verse__main");
    li.append(main);
    let edit = null;
    const where = recordReference(r) || ref(verse);
    // Its reference, as My Notes' row leads with it: the record's own verses
    // (a highlight may run past the verse shown), going to its place.
    const href = recordHref(r);
    const head = make(href ? "a" : "span", "desk-item__ref", where);
    if (href) head.href = href;
    const inPlace = Boolean(href && goHere?.can(r));
    if (inPlace) {
      head.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        goHere.go(r);
      });
    }
    main.append(head);
    if (r.kind === "bookmark") {
      // As in My Notes: following a bookmark's link starts it moving.
      if (href) {
        head.addEventListener("click", (e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
          if (isFollowing(r) && (!inPlace || followsHere())) followBookmark(r, inPlace ? null : head.href);
          else stopFollowing();
        });
      }
      // Its mark and line as My Notes' row has them (E28): red, an outline
      // while it follows, and the words say which; its name under them (E324).
      // syncBookmarkLines redraws the line, the follow link and Move it here as
      // this tab's follow changes.
      const line = make("span", "desk-item__kind");
      drawBookmarkLine(line, r, nameOf(r));
      main.append(line);
      if (isFollowing(r)) main.append(followLinkButton(r, where), moveItHereButton(r, where));
      if (r.name) main.append(make("p", "desk-verse__words", r.name));
      if (onEdit && canEdit(r)) edit = editButton(r, `Edit bookmark on ${where}`);
    } else if (r.kind === "savedPassage") {
      // A saved passage's line leads with its pin (E324), as a saved footnote's does.
      const line = make("span", "desk-item__kind", nameOf(r));
      addKindGlyph(line, r.kind);
      main.append(line);
      if (onEdit && canEdit(r)) edit = editButton(r, `Edit saved passage on ${where}`);
    } else if (r.kind === "highlight") {
      main.append(make("span", "desk-item__kind", nameOf(r)));
      highlightItem(main, r);
    } else {
      main.append(make("span", "desk-item__kind", nameOf(r)));
      // The note goes to its place in the margin, as it does in My Notes.
      // Its words may hold links, which can't sit inside a button: the note's
      // own button is its marker, stretched over the row (desk-stretch), with
      // the words' links lifted above it.
      const canGo = Boolean(goHere?.can(r));
      const note = document.createElement("div");
      note.className = "desk-verse__note";
      const mark = glyph(r.marker, "desk-glyph desk-verse__glyph");
      const words = document.createElement("span");
      words.className = "desk-verse__words";
      fillNoteWords(words, r.body, "(the marker only)");
      if (canGo) {
        note.classList.add("desk-stretch", "desk-verse__note--go");
        const go = document.createElement("button");
        go.type = "button";
        go.className = "desk-verse__go";
        words.id = `deskVerseWords${idSuffix}-${r.id}`;
        go.setAttribute("aria-label", `Show note on ${where} in the margin`);
        go.setAttribute("aria-describedby", words.id);
        go.innerHTML = mark;
        go.addEventListener("click", () => goHere.go(r));
        note.append(go);
      } else {
        note.innerHTML = mark;
      }
      note.append(words);
      main.append(note);
      if (onEdit) edit = editButton(r, `Edit note on ${where}`);
    }
    const flag = flagFor(li, r);
    if (flag) main.append(flag);
    const chips = rowChips(r, { labelsById, store, ctx, records, reference: where, openOnly: showLabel, redraw: () => render(), fallback: () => (add.hidden ? heading : add) });
    if (chips) main.append(chips);
    let remove = null;
    if (store) {
      const [verb] = takeOff(r.kind);
      remove = make("button", "desk-verse__remove", verb);
      remove.type = "button";
      remove.setAttribute("aria-label", `${verb} ${nameOf(r).toLowerCase()} on ${where}`);
      remove.addEventListener("click", () => removeRecord(r, li));
    }
    const commands = commandLine(edit, labelTag(r, where), collectionTag(r, where), remove);
    if (commands) main.append(commands);
    return li;
  }

  function editButton(r, name) {
    const edit = make("button", "desk-item__edit", "Edit");
    edit.type = "button";
    edit.setAttribute("aria-label", name);
    edit.addEventListener("click", (e) => {
      e.stopPropagation();
      onEdit(r, edit);
    });
    return edit;
  }

  /** Label…, a saved passage's only (E149, E324); null for anything else. */
  function labelTag(r, where) {
    if (!store || !ctx || !takesLabels(r) || !canEdit(r)) return null;
    const tag = make("button", "desk-item__tag desk-item__labels", "Label…");
    tag.type = "button";
    tag.setAttribute("aria-label", `Label: ${labelsSubject(r, where)}`);
    tag.addEventListener("click", () => {
      labelsRow = r.id;
      // Forget the record once its popover has closed.
      openLabelsPopover({ trigger: tag, store, ctx, recordId: r.id, name: labelsSubject(r, where) }).then(() => {
        const open = currentPanel();
        if (!open) return;
        const done = open.onClose;
        open.onClose = () => {
          done?.();
          labelsRow = null;
        };
      });
    });
    return tag;
  }

  /** Add to collection…, after Label… where a row has one (D13, decision 24). */
  const collectionTag = (r, where) => collectionsTag({ store, ctx, record: r, reference: where, track: (id) => (collectionsRow = id) });

  /** The change notice's flag, under a row's words, when the record has one. */
  function flagFor(li, r) {
    const notice = notices.get(r.id);
    if (!notice) return null;
    return flagButton(r, notice, (trigger) => {
      const index = Array.from(mine.children).indexOf(li);
      openNotice(trigger, r, {
        store,
        ctx,
        showInText,
        restoreFocus: trigger,
        onDone: async (what) => {
          if (what === "show") return;
          await render();
          const back = () => {
            const rows = mine.querySelectorAll(".desk-verse__item");
            const next = rows[Math.min(index, rows.length - 1)];
            (next?.querySelector("button, a") ?? (add.hidden ? heading : add)).focus({ preventScroll: true });
          };
          back();
          // As in My Notes: the first write of a visit draws the tab once
          // more, which would take focus off the row.
          setTimeout(() => {
            if (!document.activeElement || document.activeElement === document.body) back();
          }, 400);
        },
      });
    });
  }

  /**
   * A highlight on the verse: its words in the colour's look, under the line
   * that names the colour in words ("Green highlight"), which is what a
   * screen reader is told, as in My Notes. Its Remove is every row's.
   */
  function highlightItem(li, r) {
    const color = COLORS.includes(r.color) ? r.color : null;
    const words = document.createElement("span");
    words.className = "desk-verse__highlight";
    const quote = shortQuote(r.quote?.exact, HIGHLIGHT_WORDS);
    if (color) {
      const swatch = document.createElement("span");
      swatch.className = "desk-swatch";
      swatch.dataset.color = color;
      const sample = document.createElement("span");
      sample.className = "desk-swatch__sample";
      sample.textContent = quote;
      swatch.append(sample);
      words.append(swatch);
    } else {
      words.append(quote);
    }
    li.append(words);
    return li;
  }

  async function removeRecord(r, li) {
    const index = Array.from(mine.children).indexOf(li);
    const trash = await store.remove(r.id);
    if (!trash) return;
    // The change this made, read before anything else can write: the undo
    // button, like Ctrl+Z, takes back exactly this one (history.js).
    const entry = store.lastEntry();
    // The store's notice redraws the tab too; drawing it here as well means
    // focus can be placed once it is done.
    await render();
    const rows = mine.querySelectorAll(".desk-verse__item");
    const next = rows[Math.min(index, rows.length - 1)]?.querySelector(".desk-verse__remove");
    (next ?? (add.hidden ? heading : add)).focus({ preventScroll: true });
    const where = recordReference(r);
    showUndo(`${nameOf(r)}${where ? ` on ${where}` : ""} ${takeOff(r.kind)[1]}.`, () => undoEntry(entry));
  }

  for (const b of steps) {
    b.addEventListener("click", () => {
      if (b.getAttribute("aria-disabled") === "true" || verse == null) return;
      const to = stepFrom(at, verse, Number(b.dataset.step));
      if (!to || !setVerse(to.verse, to.chap)) return;
      onVerse?.(to.verse, { bookKey: to.chap.bookKey, chapter: to.chap.chapter });
    });
  }

  add.addEventListener("click", () => {
    if (verse == null) return;
    onAddNote({ bookKey: at.bookKey, chapter: at.chapter, verse, endVerse: verse }, add);
  });

  // A verse's menu opened while the notebook is open picks that verse, in
  // whichever chapter on the page it is (the menu names it: the page's own,
  // or one read on into).
  const onPanelActions = (e) => {
    const d = e.detail;
    if (d?.kind !== "verse" || d.view !== "study" || !panelOpen()) return;
    setVerse(d.start, d.book && d.chapter ? { bookKey: d.book, chapter: Number(d.chapter) } : null);
  };
  document.addEventListener("lit:panel-actions", onPanelActions);

  // A chapter loaded beside the page's while the tab shows (read-on.js) is
  // one more Previous or Next can step into.
  const onReadOn = (e) => {
    if (e.detail?.type === "loaded" && visible()) drawSteps();
  };
  if (!source) document.addEventListener("lit:read-on", onReadOn);

  /**
   * Tint a part for a moment, so the eye finds it when something across the
   * page opens it here: the verse's notes (E147) and "This chapter" (queue
   * Q332). A second press starts the tint again.
   */
  const tints = new Map();
  function tint(part, cls) {
    clearTimeout(tints.get(cls));
    part.classList.remove(cls);
    void part.offsetWidth;
    part.classList.add(cls);
    tints.set(cls, setTimeout(() => part.classList.remove(cls), 1600));
  }

  /**
   * Bring this verse's notes into view, tinted for a moment, with focus on
   * their heading (E147; BVJ, 2026-11-17): the margin's "N more notes" opens
   * the tab here, across the page from where it was pressed, and the tab
   * changing alone was easy to miss.
   */
  async function showNotes() {
    notesHead.focus({ preventScroll: true });
    await render();
    const box = scroller(notesSection);
    if (box) {
      const top = notesSection.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      box.scrollTo({ top: Math.max(0, top - 8), behavior: reduced ? "auto" : "smooth" });
    }
    tint(notesSection, "desk-verse__notes--flash");
  }

  /**
   * "This chapter" at the tab's foot: a chapter's Go deeper rows, from its
   * section on the page (the page's own chapter or one it reads on into).
   * The reading page's Go deeper asks for it where the Notebook panel runs,
   * since the section leaves the flow there (WB-18; read-on.js sends
   * `show-this-chapter`): the tab goes to that chapter (staying on its verse
   * if it shows one there already), and its rows come with their heading
   * focused and tinted for a moment, as the verse's notes are (queue Q332,
   * approved at Checkpoint B: the mock's tint, so the eye finds it). From
   * then on the part follows the tab's chapter, so a step or a verse picked
   * in another chapter brings that chapter's rows.
   */
  function drawChapterPart(where) {
    const key = `${where.bookKey} ${where.chapter}`;
    if (chapterPart && partKey === key) return chapterPart;
    const rows = goDeeperOf(where.bookKey, where.chapter)?.querySelector(".go-deeper__rows");
    const part = make("section", "desk-verse__section desk-chapter");
    const title = make("h4", "desk-verse__subhead", "This chapter");
    title.id = `deskChapterTitle${idSuffix}`;
    title.tabIndex = -1;
    part.setAttribute("aria-labelledby", title.id);
    part.append(title, make("p", "desk-chapter__open", `${bookKeyToLabel(where.bookKey)} ${where.chapter}`));
    if (rows) {
      const copy = rows.cloneNode(true);
      copy.className = "desk-chapter__rows";
      for (const node of copy.querySelectorAll("[id]")) node.removeAttribute("id");
      part.append(copy);
    }
    if (chapterPart?.parentNode === el) chapterPart.replaceWith(part);
    else el.append(part);
    chapterPart = part;
    partKey = key;
    return part;
  }

  function showChapter(bookKey, chapter) {
    const c = chapterFor({ bookKey, chapter });
    if (c) {
      if (!sameChapter(c, at)) {
        at = c;
        verse = startingVerse(c);
      }
      setFollows(false);
    }
    // A chapter the tab can't show (not on the page, or with no text) gets
    // its rows once, as before, and the part doesn't follow.
    partFollows = Boolean(c);
    render();
    const part = drawChapterPart({ bookKey, chapter });
    bringIntoList(part);
    part.querySelector(".desk-verse__subhead")?.focus({ preventScroll: true });
    tint(part, "desk-chapter--flash");
  }

  return {
    el,
    render,
    setVerse,
    focusHeading: () => heading.focus({ preventScroll: true }),
    showNotes,
    showChapter,
    readerAt,
    follows: () => follows,
    setFollows,
    // For /desk, whose This verse pane builds a tab per chapter (BA31).
    destroy: () => {
      document.removeEventListener("lit:panel-actions", onPanelActions);
      document.removeEventListener("lit:read-on", onReadOn);
      offCollections?.();
    },
  };
}
