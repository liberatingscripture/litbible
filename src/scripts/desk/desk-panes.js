// src/scripts/desk/desk-panes.js
//
// What each kind of tab in Study's Scripture draws (STUDY-DESK.md, D9; "Order
// of work", 3c to 3f; Featherboa's Phase 9b made each pane a row of tabs,
// study-tabs.js). The kinds, and which of them follow the LIT tab, are
// src/lib/desk-study.mjs's; this says what fills a tab's body.
//
// Every tab mounts the Notebook's own module, never a copy, so a tab and the
// panel's tab or list it comes from can't drift apart:
// - Notes is tab-mine.js as the Notebook panel draws it (ST-69): the chapter
//   it follows, "This chapter · John 3," with "All 128 in the Notebook";
// - This verse is tab-verse.js, with a "This chapter" section at its foot
//   holding the chapter's Go deeper (D9, "Phase 3a's answers", 3) (3d);
// - Greek is tab-greek.js (3d);
// - the LIT text is lit-pane.js, the reading page's text reading on through
//   the New Testament (SD-39), its previous and next chapter at the end of
//   its pane's row (study-tabs.js);
// - Footnotes is footnotes-view.js, the chapter's notes with the reader's
//   verse marked (X11; 3e), and a note "See in footnotes →" asks for
//   (`showNote`);
// - Search is search-pane.js, /search's tabs and rows, whose results move
//   the LIT tab beside it (3m, SD-42). It stands alone, and keeps only its
//   question and the tab of results chosen (Q211; the pane's `getSearch`
//   and `setSearch`).
// - beside a sheet (Phase 11e), a Sheet tab is another sheet's parts to copy
//   onto it (sheets/sheet-beside.js; ST-39), and a Collection tab a
//   collection's rows to put on it (collections/collection-beside.js), each
//   showing the record the tab keeps (`pane.record`) and choosing rows as
//   sheets/offer-rows.js does.
// Sheets and collections are places of their own (ST-65, Phase 9d), whose
// own panes are place-pane.js's; the Notebook place's is its list
// (notebook-list.js, Phase 10).
// The following tabs (This verse, Greek, Footnotes) read their chapter from
// its fetched Chapter View page (chapter-page.js), and show the passage
// desk-page.js gives them, with a passage picker at their top
// (passage-bar.js). Each mount returns { destroy },
// plus setPassage for a tab that is moved: a following tab, or a LIT tab
// that the tabs following it lead back (the Greek's scrolling, a picker).
// A tab whose scrolling tells where its reader is also returns keep, which
// desk-page.js calls before it moves or hides the tab (BA51): it notes where
// the tab is and returns what puts it back, untold. A tab that skips drawing
// while it is hidden behind another returns `shown`, which the page calls
// when it comes forward again.

import { sameChapter, passageLabel } from "../../lib/desk-passage.mjs";
import { chapterHref, loadChapterPage } from "./chapter-page.js";
import { createFollowLock } from "./follow-lock.js";
import { createFootnotesView } from "./footnotes-view.js";
import { createLitPane } from "./lit-pane.js";
import { openNoteEditor } from "./note-editor.js";
import { createPassageBar } from "./passage-bar.js";
import { createSearchPane } from "./search-pane.js";
import { createSheetBeside } from "./sheets/sheet-beside.js";
import { createCollectionBeside } from "./collections/collection-beside.js";
import { createGreekTab } from "./tab-greek.js";
import { createMineTab } from "./tab-mine.js";
import { chapterEmptyWords } from "../../lib/desk-list-filters.mjs";
import { onDeskChapters } from "./page.js";
import { createVerseTab } from "./tab-verse.js";
import { MOVE_KIND, NO_CHAPTER_KINDS, QUIET_KINDS, forChapter, recordReference } from "../../lib/desk-store-core.mjs";
import { make } from "./dom.js";
import { redrawAfterMove } from "./move-redraw.js";
import { drawOffer } from "./study-tabs.js";

function message(body, text) {
  body.append(make("p", "desk-pane__later", text));
  return { destroy() {} };
}

/** A status line in a pane, with Try again when there is something to retry. */
function status(text, retry) {
  const box = make("div", "desk-dp__status");
  box.setAttribute("role", "status");
  box.append(make("p", null, text));
  if (retry) {
    const b = make("button", "desk-dp__retry", "Try again");
    b.type = "button";
    b.addEventListener("click", retry);
    box.append(b);
  }
  return box;
}

const hereOf = (p) => ({ bookKey: p.bookKey, chapter: p.chapter, label: passageLabel({ ...p, verse: null }) });

/** Whether a tab's body can be seen: on the page, and not behind the tab open in its pane. */
const seen = (body) => body.isConnected && !body.closest("[hidden]");

/**
 * "This chapter" at the foot of This verse: the chapter's Go deeper rows
 * (podcast episodes, articles, key terms, and the book's introduction), taken
 * from its Chapter View page, and a link to that page. Its links are the
 * page's own, so one to another page of the site leaves /desk as it would
 * from Chapter View.
 */
function thisChapter(source, paneId) {
  const section = make("section", "desk-verse__section desk-chapter");
  const title = make("h4", "desk-verse__subhead", "This chapter");
  title.id = `deskChapterTitle-${paneId}`;
  section.setAttribute("aria-labelledby", title.id);
  section.append(title);
  const rows = source.goDeeper?.querySelector(".go-deeper__rows");
  if (rows) {
    const copy = rows.cloneNode(true);
    copy.className = "desk-chapter__rows";
    section.append(copy);
  }
  const open = make("p", "desk-chapter__open");
  const a = make("a", "kit-go", `Read ${passageLabel({ bookKey: source.bookKey, chapter: source.chapter })}`);
  const href = chapterHref(source.bookKey, source.chapter);
  if (href) a.href = href;
  open.append(a);
  section.append(open);
  return section;
}

/**
 * The pane's frame for a following kind: the picker, with the tab's lock
 * inside its field's end (E269: "Follow reading," CT-12, made a control the
 * reader sees), then a part that holds the tab. A place typed in its picker
 * moves the LIT pane as a jump (E168). The page tells the lock whether the tab
 * follows (`setFollows`); a press asks the page (`pane.setFollows`), which
 * decides when the tab moves.
 */
function followFrame(body, pane, fill) {
  body.classList.add("desk-pane__body--fill");
  const lock = createFollowLock({ inField: true, onToggle: (on) => pane.setFollows?.(on) });
  const bar = createPassageBar({ id: pane.id, set: (p, how) => pane.set(p, how), end: lock.el });
  const content = make("div", fill ? "desk-dp__content desk-dp__content--fill" : "desk-dp__content");
  body.append(bar.el, content);
  return { bar, content, setFollows: (on, unavailable = false) => lock.set(on, { unavailable }) };
}

function mountVerse(body, env, pane) {
  const { bar, content, setFollows } = followFrame(body, pane, false);
  let chapter = null; // the passage whose chapter the tab shows
  let shown = null; // the verse the tab shows
  let tab = null;
  let seq = 0;

  async function show(p) {
    bar.update(p);
    if (tab && sameChapter(chapter, p)) {
      if (p.verse && p.verse !== shown) {
        shown = p.verse;
        tab.setVerse(p.verse);
      }
      return;
    }
    const n = ++seq;
    tab?.destroy();
    tab = null;
    chapter = p;
    shown = p.verse;
    content.replaceChildren(status("Loading the chapter…"));
    let source;
    try {
      source = await loadChapterPage(p.bookKey, p.chapter);
    } catch (_) {
      if (n === seq) content.replaceChildren(status("The chapter couldn’t be loaded.", () => { chapter = null; show(p); }));
      return;
    }
    if (n !== seq) return;
    if (source.draft) {
      content.replaceChildren(status(`${hereOf(p).label} is still being translated. Its Greek is ready in a Greek tab.`));
      return;
    }
    const here = hereOf(p);
    tab = createVerseTab({
      store: env.store,
      here,
      visible: () => seen(body),
      panelOpen: () => false,
      onEdit: env.onEdit,
      onAddNote: env.store
        ? (draft, trigger) => openNoteEditor({
          trigger, store: env.store, ctx: env.ctx, ref: draft.verse ? `${here.label}:${draft.verse}` : here.label,
          draft, restoreFocus: trigger, text: source.anchorText,
        })
        : null,
      ctx: env.ctx,
      greek: { open: (verse, t) => env.openGreekWord({ ...p, verse }, t) },
      source,
      startVerse: p.verse,
      idSuffix: `-${pane.id}`,
      showPassage: env.showPassage,
      showLabel: env.showLabel ? (labelId) => env.showLabel({ ...p, verse: shown }, labelId) : null,
      onVerse: (verse) => {
        shown = verse;
        pane.set({ ...p, verse });
      },
    });
    content.replaceChildren(tab.el, thisChapter(source, pane.id));
    tab.render();
  }

  // It draws the chapter's notes, bookmarks and highlights, never a place, so a
  // bookmark moving as the reader reads (MOVE_KIND) doesn't redraw it (BA107).
  const unsubscribe = env.store?.subscribe(() => tab?.render(), { except: QUIET_KINDS });
  // It catches up with a moved bookmark once the reading pauses (E28).
  const offMoves = env.store ? redrawAfterMove(env.store, () => tab?.render()) : null;
  // A record's wording is judged only where a LIT pane shows its chapter, so
  // the tab is drawn again when the panes' chapters change (BA121).
  const offChapters = onDeskChapters(() => tab?.render());
  queueMicrotask(() => show(pane.get()));
  return {
    setPassage: show,
    setFollows,
    // A change made while it was behind another tab wasn't drawn.
    shown: () => tab?.render(),
    destroy: () => {
      seq++;
      unsubscribe?.();
      offMoves?.();
      offChapters();
      tab?.destroy();
    },
  };
}

/** Whether focus has fallen to the page, with nothing holding it. */
const focusFell = () => !document.activeElement || document.activeElement === document.body;

function mountGreek(body, env, pane) {
  const { bar, content, setFollows } = followFrame(body, pane, true);
  // A passage naming a verse the SBLGNT lacks (Matthew 17:21) shows the one
  // before it (BA120), and this line under the bar says so until the pane
  // next moves (E157; BVJ, 2026-11-18, "3 and A"). A polite status, so a
  // screen reader hears it too; it stays in the page while empty, so the
  // words arriving are announced.
  const missing = make("p", "desk-dp__missing");
  missing.setAttribute("role", "status");
  bar.el.after(missing);
  let asked = 0; // counts the moves, so a slow answer for an old one says nothing
  const tellMissing = (p, shown) => {
    missing.textContent = p.verse != null && shown != null && shown !== p.verse
      ? `No verse ${p.verse} in the SBLGNT. Showing ${p.chapter}:${shown}.`
      : "";
  };
  const clearMissing = () => {
    asked++;
    missing.textContent = "";
  };
  let chapter = null;
  let top = null; // the verse the Greek was last moved to, or scrolled to
  let tab = null;
  let seq = 0;
  let word = null; // a word to select once the chapter is drawn

  async function show(p) {
    bar.update(p);
    if (tab && sameChapter(chapter, p)) {
      if (p.verse === top) return;
      // Any other passage is a move, the whole chapter's included (which
      // leaves the Greek where it is), so the line from the last one goes.
      top = p.verse;
      clearMissing();
      if (p.verse) {
        const ask = asked;
        const shown = await tab.goToVerse(p.verse);
        if (ask === asked) tellMissing(p, shown);
      }
      return;
    }
    clearMissing();
    const ask = asked;
    const n = ++seq;
    tab?.destroy();
    tab = null;
    chapter = p;
    top = p.verse;
    content.replaceChildren(status("Loading the Greek…"));
    // The key terms come from the LIT's page; the Greek shows without them
    // if that page can't be had.
    let source = { termData: null };
    let page = null;
    try {
      page = await loadChapterPage(p.bookKey, p.chapter);
      source = { termData: page.termData };
    } catch (_) {}
    // A note from the Greek (4k) is a note on the LIT's verses, so it needs
    // the chapter's LIT text (a draft has none) and a notebook to keep it.
    const notes = env.store && page && !page.draft && page.anchorText ? page : null;
    // A draft shows the way in all the same, unavailable, with its reason
    // (E232); without a notebook there is nothing to say.
    const noteUnavailable = env.store && page?.draft ? "draft" : null;
    if (n !== seq) return;
    let made = null;
    made = createGreekTab({
      here: hereOf(p),
      visible: () => Boolean(made?.el.isConnected),
      source,
      startVerse: p.verse,
      idSuffix: `-${pane.id}`,
      onAddNote: notes
        ? (draft, trigger, { body = null, restoreFocus = trigger } = {}) => openNoteEditor({
          trigger, store: env.store, ctx: env.ctx, ref: recordReference(draft),
          draft, restoreFocus, text: notes.anchorText, startBody: body,
        })
        : null,
      noteUnavailable,
      // The card's searches open in a Search tab right after this one (GK-19).
      tabId: pane.id,
      onTopVerse: (verse) => {
        top = verse;
        clearMissing(); // the reader scrolled on: a move of its own
        pane.set({ ...p, verse });
      },
    });
    tab = made;
    content.replaceChildren(tab.el);
    await tab.render();
    if (n === seq && ask === asked && !word) tellMissing(p, tab.verseFor(p.verse));
    if (n !== seq || !word) return;
    const w = word;
    word = null;
    // The result chosen took focus with it when the old chapter went, so a
    // word that can't be found here leaves it in the text rather than on the
    // page (Audit 8, GF8a-9).
    const picked = tab;
    const ok = await picked.selectWord(w.verse, w.t, { focus: w.focus });
    if (!ok && n === seq && focusFell()) picked.focusText();
  }

  queueMicrotask(() => show(pane.get()));
  return {
    setPassage: show,
    setFollows,
    chapter: () => chapter,
    selectWord: (verse, t, opts) => tab?.selectWord(verse, t, opts) ?? Promise.resolve(false),
    // A Greek search result (3m): select its word here, with focus on it
    // unless `focus` is false (a word chosen while the tab was behind the
    // list, Q201). On this chapter that is at once; otherwise the word waits
    // for the chapter the pane is about to be moved to (the caller moves the
    // LIT pane there).
    goToWord: (p, t, { focus = true } = {}) => {
      if (tab && sameChapter(chapter, p)) {
        top = p.verse;
        clearMissing(); // a search result is a verse the Greek has
        tab.goToVerse(p.verse);
        return tab.selectWord(p.verse, t, { focus });
      }
      word = { verse: p.verse, t, focus };
      return Promise.resolve(true);
    },
    // The page puts the scrolling back; the Greek only mustn't tell it.
    keep: () => () => tab?.settle(),
    destroy: () => {
      seq++;
      tab?.destroy();
    },
  };
}

function mountFootnotes(body, env, pane) {
  const { bar, content, setFollows } = followFrame(body, pane, false);
  let chapter = null; // the passage whose chapter the view shows
  let view = null;
  let source = null;
  let seq = 0;
  let showing = Promise.resolve(); // the last show, which showNote waits for

  function show(p) {
    showing = draw(p);
    return showing;
  }

  async function draw(p) {
    bar.update(p);
    if (view && sameChapter(chapter, p)) {
      view.show(source, p.verse);
      return;
    }
    const n = ++seq;
    view = null;
    chapter = p;
    content.replaceChildren(status("Loading the footnotes…"));
    let page;
    try {
      page = await loadChapterPage(p.bookKey, p.chapter);
    } catch (_) {
      if (n === seq) content.replaceChildren(status("The chapter couldn’t be loaded.", () => { chapter = null; show(p); }));
      return;
    }
    if (n !== seq) return;
    source = page;
    view = createFootnotesView({
      idSuffix: `-${pane.id}`,
      store: env.store,
      showPassage: env.showPassage,
      // A note's verse leads back: the LIT pane this pane follows goes there.
      onVerse: (verse) => pane.set({ ...p, verse }),
    });
    content.replaceChildren(view.el);
    view.show(source, p.verse);
  }

  queueMicrotask(() => show(pane.get()));
  return {
    setPassage: show,
    setFollows,
    /**
     * "See in footnotes →" under a footnote a LIT tab's letter opened (the
     * Notebook panel's Footnotes tab does the same, tab-footnotes.js): the
     * note's chapter (`where`), its note marked with the others on its verse,
     * brought into view and focused. The tab shows that chapter until it
     * next follows the LIT tab to another. False where the note isn't found.
     */
    showNote: async (id, where = null) => {
      await null; // a first show, queued as the tab was made, starts first
      await showing;
      const p = where?.bookKey && where.chapter ? { bookKey: where.bookKey, chapter: Number(where.chapter), verse: null } : chapter;
      if (!p) return false;
      if (!view || !sameChapter(chapter, p)) await show(p);
      const note = view && sameChapter(chapter, p) ? source?.footnotes?.find((f) => f.id === id) : null;
      if (!note) return false;
      view.show(source, note.verse);
      const li = view.el.querySelector(`li[data-fn="${CSS.escape(id)}"]`);
      if (!li) return false;
      li.scrollIntoView?.({ block: "nearest" });
      li.tabIndex = -1;
      li.focus({ preventScroll: true });
      return true;
    },
    destroy: () => { seq++; },
  };
}

function mountLit(body, env, pane) {
  body.classList.add("desk-pane__body--fill");
  const lit = createLitPane({
    paneId: pane.id,
    start: pane.get(),
    drafts: env.drafts,
    onPlace: pane.set,
    showPassage: env.showPassage,
    // A run of drafts' "Read its Greek" opens the Greek tab beside (WB-32).
    onGreek: env.onGreekDraft ?? null,
    // What its text shows is the tab's own, kept with it (E108).
    hide: pane.getHide(),
    onMark: pane.setMark,
    // "Lead," the LIT tab the others follow (Q198).
    onLead: pane.setLead ?? null,
    // Its previous and next chapter are at the end of its pane's row of tabs (study-tabs.js).
    steps: false,
  });
  body.append(lit.el);
  return {
    // A move the page marks as a jump offers the way back (E168).
    setPassage: (p, { jump = false } = {}) => lit.goTo(p, { jump }),
    keep: () => lit.keep(),
    setMarks: (hide) => lit.setMarks(hide),
    setLead: (on) => lit.setLead(on),
    step: (dir) => lit.step(dir),
    backPlace: () => lit.backPlace(),
    forgetBack: () => lit.forgetBack(),
    // What the tab adds to its More: the View group and "Open on its page" (Q216).
    more: () => lit.moreLines(),
    destroy: () => lit.destroy(),
  };
}

/**
 * Another sheet beside a sheet (Featherboa's Phase 11e; ST-39, ST-67):
 * sheets/sheet-beside.js at the sheet the tab keeps, there to copy from. Its
 * parts are chosen and put on the place's sheet (`env.sheetHere`, the
 * sheet's editor), by its foot bar or a drag onto the page; it edits
 * nothing, and "Open “Echo study”" goes to the other sheet's place
 * (`env.openSheet`), where it is edited.
 */
function mountSheet(body, env, pane) {
  body.classList.add("desk-pane__body--fill");
  const view = createSheetBeside({
    store: env.store,
    paneId: pane.id,
    getSheet: () => pane.record?.() ?? null,
    sheetHere: env.sheetHere,
    openSheet: env.openSheet,
  });
  body.append(view.el);
  return { focus: () => view.focus(), destroy: () => view.destroy() };
}

/**
 * A New tab (BVJ, 2026-12-07: "adding a pane or tab should open a "New tab"
 * that has the options for what content to give it"): a line, then what the
 * pane can show, grouped as More's "Open in this pane" groups it
 * (`pane.offer`). A choice opens in the New tab's place (`pane.fill`), the
 * New tab giving way to it.
 */
function mountNew(body, pane) {
  const box = make("div", "desk-pane__new");
  const head = make("p", "desk-pane__empty-head", "Choose what this tab shows.");
  head.id = `deskNewHead-${pane.id}`;
  const list = drawOffer(pane.offer?.() ?? [], (kind, button) => pane.fill?.(kind, button));
  list.setAttribute("aria-labelledby", head.id);
  list.setAttribute("role", "group");
  box.append(head, list);
  body.append(box);
  return {
    focus: () => list.querySelector("button")?.focus(),
    destroy: () => box.remove(),
  };
}

/**
 * A collection beside a sheet (Featherboa's Phase 11e; ST-42 to ST-48):
 * collections/collection-beside.js at the collection the tab keeps, its rows
 * chosen and put on the place's sheet (`env.sheetHere`, the sheet's editor),
 * by its foot bar or a drag onto the page, and "Open Wilderness" going to the
 * collection's place (`env.showCollection`). It tends nothing: ordering,
 * removing, and renaming are the place's.
 */
function mountCollection(body, env, pane) {
  body.classList.add("desk-pane__body--fill");
  const view = createCollectionBeside({
    store: env.store,
    ctx: env.ctx,
    paneId: pane.id,
    getCollection: () => pane.record?.() ?? null,
    sheetHere: env.sheetHere,
    showCollection: env.showCollection,
    showInNotebook: env.showInNotebook ?? null,
  });
  body.append(view.el);
  return { focus: () => view.focus(), destroy: () => view.destroy() };
}

function mountSearch(body, env, pane) {
  body.classList.add("desk-pane__body--fill");
  // Its question and the tab of results chosen are kept with the tab (Q211):
  // a reload opens it with them, and runs the search again.
  const search = createSearchPane({
    paneId: pane.id,
    env,
    getPlace: pane.get,
    saved: pane.getSearch?.() ?? null,
    onSave: pane.setSearch ?? null,
  });
  body.append(search.el);
  return {
    focusField: () => search.focusField(),
    setQuery: (q, options) => search.setQuery(q, options),
    destroy: () => search.destroy(),
  };
}

/**
 * A record on a verse moves the LIT tab being read there (3g), which the
 * following tabs then follow: for Notes' rows (BA124), whose references
 * would otherwise leave /study. Shown beside the list, as a Search row's
 * passage is (queue Q223, approved at Checkpoint B): where the LIT tab
 * shares the Notebook tab's pane it moves to the pane beside, and with one
 * pane the second opens where two fit (`goToBeside`).
 */
function goToRecord(env, pane) {
  return {
    can: (r) => Boolean(r?.bookKey && r.chapter),
    go: (r) => env.showPassage({ bookKey: r.bookKey, chapter: r.chapter, verse: r.verse ?? null }, { beside: pane.id }),
  };
}

/**
 * What Study's Notebook tab lists (ST-69): the chapter it follows, as the
 * panel's Notebook tab lists the chapter in view, drawn again when that
 * chapter changes, with the panel's lines for a chapter holding nothing
 * ("Nothing kept in John 3 yet.", Q418) and for a draft. E119's
 * "Everything" and E22's following row went with Phase 9b: the whole
 * notebook is the Notebook's own place ("All 128 in the Notebook" opens it).
 */
function notesScope(env, pane) {
  const chapterOf = (p) => (p?.bookKey && p.chapter ? p : null);
  const draft = (p) => Boolean(env.drafts?.[p.bookKey]?.includes?.(p.chapter));
  return {
    label: "This chapter",
    dynamic: true,
    start: "chapter",
    empty: (p) => {
      const at = chapterOf(p) ?? chapterOf(pane.get());
      if (!at) return "Nothing kept here yet.";
      const label = passageLabel({ bookKey: at.bookKey, chapter: at.chapter });
      return draft(at)
        ? `${label} is still being translated.`
        : chapterEmptyWords(label);
    },
    load: async (st, p) => {
      const at = chapterOf(p) ?? chapterOf(pane.get());
      return at && !draft(at) ? forChapter(await st.byChapter(at.bookKey, at.chapter), at.bookKey, at.chapter) : [];
    },
  };
}

/** The passage Notes follows, with the chapter's name its head shows ("This chapter · John 3"). */
const chapterHere = (p) => ({ ...p, label: passageLabel({ ...p, verse: null }) });

/**
 * Fill a pane's body with a kind.
 *
 * @param {string} kind
 * @param {HTMLElement} body
 * @param {{ store: object | null, storeError: unknown,
 *   onEdit: ((record: object, trigger: Element) => void) | null,
 *   ctx: () => { client: string, contentVersion: string },
 *   openGreekWord: (passage: object, t: number) => void,
 *   showPassage: (passage: object, how?: { beside?: string | null }) => "moved" | "opened" | null,
 *   showSheet: (sheetId: string) => { changed: boolean, undoLayout: () => void },
 *   showMine?: (keep?: string) => boolean,
 *   openGreekHit: (hit: object, paneId: string) => void,
 *   onGreekDraft?: (passage: object, litId: string) => void,
 *   firstVisit?: { onMark: (trigger: HTMLElement) => void, onSheet: () => void, onTour: () => void },
 *   drafts: Record<string, number[]> }} env
 *   `firstVisit` is what the empty state's three ways do (tab-mine.js).
 *   `showPassage`'s `beside` is the id of a tab whose list asked, which the
 *   LIT tab shows beside rather than over (a Search tab's rows).
 * @param {{ id: string, get: () => object, set: (passage: object, how?: { jump: boolean }) => void,
 *   getHide: () => string[], setMark: (id: string, on: boolean) => void,
 *   setLead?: (on: boolean) => void, setFollows?: (on: boolean) => void,
 *   getSearch?: () => ({ q: string, tab?: string } | null), setSearch?: (query: { q: string, tab: string | null }) => void,
 *   record?: () => string | null, setRecord?: (id: string) => void,
 *   offer?: () => object[], fill?: (kind: string, button: HTMLElement) => void }} pane
 *   `get` and `set` are the passage the tab shows (desk-page.js): for a LIT
 *   tab, `set` is where its reader now is; a following tab's `set` with
 *   `{ jump: true }` moves the LIT tab as a jump (E168). `getHide` and
 *   `setMark` are what a LIT tab's text leaves out (E108), `setLead` its
 *   press of "Lead" (Q198), `setFollows` a following tab's press of its
 *   lock (E269), `getSearch` and
 *   `setSearch` a Search tab's question (Q211), `record` and `setRecord`
 *   the sheet or collection a tab beside a sheet shows, `offer` and `fill`
 *   a New tab's list and its choice.
 * @returns {{ destroy: () => void, setPassage?: (passage: object, how?: { jump: boolean }) => void,
 *   keep?: () => () => void, shown?: () => void, step?: (dir: number) => boolean,
 *   setLead?: (on: boolean | null) => void,
 *   setFollows?: (on: boolean, unavailable?: boolean) => void,
 *   backPlace?: () => object | null, forgetBack?: () => void,
 *   focusField?: () => Promise<boolean> | void, setQuery?: (q: string, o?: object) => void,
 *   chapter?: () => object | null,
 *   selectWord?: (verse: number, t: number, o?: object) => Promise<boolean>,
 *   goToWord?: (passage: object, t: number, o?: { focus?: boolean }) => Promise<boolean>,
 *   showLabel?: (labelId: string) => Promise<boolean>,
 *   showNote?: (id: string, where?: { bookKey: string, chapter: number } | null) => Promise<boolean> }}
 *   `step` is a LIT tab's previous or next chapter (its row's arrows), and
 *   `setLead` tells it whether it is the lead (null: nothing to choose);
 *   `backPlace` and `forgetBack` are its way back (E168). `setFollows`
 *   tells a following tab's lock whether it follows, and `unavailable`
 *   while following is off (no LIT tab leads).
 */
export function mountPane(kind, body, env, pane) {
  body.classList.remove("desk-pane__body--fill");
  if (kind === "mine") {
    // A Notebook tab is the chapter the LIT tab shows (ST-69); the whole
    // notebook is the Notebook place's (notebook-list.js).
    const tab = createMineTab({
      store: env.store,
      storeError: env.storeError,
      // Drawn only while it can be seen: behind another tab, or closed, it
      // waits, and coming forward draws it (`shown`).
      visible: () => seen(body),
      onEdit: env.onEdit,
      ctx: env.ctx,
      goHere: goToRecord(env, pane),
      scope: notesScope(env, pane),
      // The panel's list of one chapter (ST-69).
      inPanel: true,
      // "All 128 in the Notebook" opens the Notebook's place here (Phase 10).
      openNotebook: env.showNotebook ?? null,
      // Study's empty state while the notebook holds nothing (AC-01; Phase 13b).
      firstVisit: env.firstVisit ?? null,
    });
    body.append(tab.el);
    // It follows the LIT tab (3g; BVJ, 2026-10-19): its chapter, under "This chapter."
    tab.follow(chapterHere(pane.get()));
    // The tab goes on the page right after this returns, and draws only once it is there.
    queueMicrotask(() => tab.render());
    // A bookmark moving as the reader reads in the followed LIT tab (E28) is
    // written as often as every second: its row is drawn once the reading
    // pauses (redrawAfterMove), as the margin's mark is, not on every write.
    const unsubscribe = env.store?.subscribe(() => tab.render(), { except: [...NO_CHAPTER_KINDS, MOVE_KIND] });
    const offMoves = env.store ? redrawAfterMove(env.store, () => tab.render()) : null;
    const offMeta = env.store?.onMeta?.(() => tab.render()); // What's new's line (BA96)
    // Its rows' wording is judged only where a LIT pane shows their chapter,
    // so it is drawn again when the panes' chapters change (BA121).
    // A chapter holding none of its records changes nothing it draws (LG8-2).
    const offChapters = onDeskChapters((changed) => {
      if (tab.touchesChapters(changed)) tab.render();
    });
    return {
      setPassage: (p) => tab.follow(chapterHere(p)),
      shown: () => tab.render(),
      showLabel: (labelId) => tab.showLabel(labelId),
      destroy: () => {
        unsubscribe?.();
        offMoves?.();
        offMeta?.();
        offChapters();
        tab.destroy();
      },
    };
  }
  if (kind === "verse") return mountVerse(body, env, pane);
  if (kind === "greek") return mountGreek(body, env, pane);
  if (kind === "lit") return mountLit(body, env, pane);
  if (kind === "footnotes") return mountFootnotes(body, env, pane);
  if (kind === "search") return mountSearch(body, env, pane);
  if (kind === "sheet") return mountSheet(body, env, pane);
  if (kind === "collection") return mountCollection(body, env, pane);
  if (kind === "new") return mountNew(body, pane);
  // A tab saved by a later version of the page, which this copy doesn't know.
  return message(body, "This tab needs a newer copy of the page. Reload to get it.");
}
