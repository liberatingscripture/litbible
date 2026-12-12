// src/scripts/desk/tab-footnotes.js
//
// The Notebook panel's Footnotes tab (Featherboa's Phase 5; SITE-FEATHERBOA.md,
// "The Notebook panel": BS-14, WB-20, WB-28): one chapter's footnotes, each
// note whole, in the page's order, read off the page so they say exactly what
// the page's own list says, links included. Where the Notebook runs, that
// list leaves the reading flow (reading-page.css, WB-18), so this is where a
// chapter's notes are read; a footnote letter in the text still opens its own
// note.
//
// It is /desk's Footnotes pane (footnotes-view.js) over this page's text: the
// page's own chapter, or one it has read on into (page.js's chapterFootnotes).
// "Verse 3" takes the reader to the verse on the page, and with a notebook
// each note has its Pin, as in the page's list. A draft, or a chapter that
// didn't load, says so in one line.
//
// **It stays where it is while the reader reads** (E269; BVJ, 2026-12-07:
// "Footnotes should not [follow]. They should be independent and move when a
// footnote marker is selected if that tab is open or open and move when the
// 'In the footnotes' link is pressed"). It first shows the chapter in view,
// and then moves only when asked:
// - a footnote letter pressed in the text while this tab is the one showing
//   (`moveTo`, the panel's; the note marked and brought into view, focus left
//   on the footnote the letter opened);
// - "See in footnotes →" under that footnote, which opens the tab at the note
//   with focus on it (`showNote`), as a pinned footnote's link does.
// Its lock, at the end of the heading's line (follow-lock.js), is closed to
// begin with ("off by default"). Opened, the tab follows the reading from the
// reader's next move (`readerAt`, once a scroll settles): the chapter at the
// reading line, its verse's notes marked and brought to the top, as Study's
// Footnotes tab does. Nothing about it is kept: each page opens with it
// closed.
//
// createFootnotesTab({ store, place, visible })
//   → { el, render, setVerse, focusHeading, showNote, moveTo, readerAt, follows, setFollows, destroy }
//   `place()` is the chapter in view (page.js's chapterOnPage:
//   `{ bookKey, chapter, label, plural, draft, failed }`), `visible()`
//   whether the tab can be seen; it draws only then, as every tab does.
//   `showNote(id, where)` and `moveTo(id, where)` show one of a chapter's
//   notes (by its id on the page) with the others on its verse marked,
//   `where` its chapter (the chapter shown when left out); showNote puts
//   focus on it, moveTo leaves focus alone.

import { bringIntoList } from "./dom.js";
import { createFollowLock } from "./follow-lock.js";
import { createFootnotesView } from "./footnotes-view.js";
import { chapterFootnotes, chapterOnPage, verseNumber } from "./page.js";

/**
 * @param {{ store: object | null,
 *   place: () => ({ bookKey: string, chapter: number, label: string,
 *     plural?: boolean, draft?: boolean, failed?: boolean } | null),
 *   visible?: () => boolean }} options
 */
export function createFootnotesTab({ store, place, visible = () => true }) {
  const el = document.createElement("div");
  el.className = "desk-panel__fns";
  let at = null; // the chapter shown, fixed until something moves it; null before the first draw
  let verse = null; // the verse whose notes are marked
  let follows = false; // closed to begin with (E269)
  const lock = createFollowLock({
    onToggle: (on) => {
      // Opened, it waits for the reader's next move; nothing moves now.
      follows = on;
      lock.set(on);
    },
  });
  lock.set(false);
  const view = createFootnotesView({ idSuffix: "-panel", store, onVerse: (v) => goToVerse(v), headEnd: lock.el });
  // The one line a draft or a chapter that didn't load gets in the list's place.
  const line = document.createElement("p");
  line.className = "desk-panel__empty";
  line.hidden = true;
  el.append(view.el, line);

  /** The verse on the page, a third of the way down, with focus on its number. */
  function goToVerse(v) {
    const number = at ? verseNumber(at.bookKey, at.chapter, v) : null;
    if (!number) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: Math.max(0, window.scrollY + number.getBoundingClientRect().top - window.innerHeight / 3),
      behavior: reduced ? "auto" : "smooth",
    });
    number.focus({ preventScroll: true });
  }

  /** A chapter as the page holds it now: one that failed may have loaded since. */
  const fresh = (p) => (p ? chapterOnPage(p.bookKey, Number(p.chapter)) ?? p : null);

  function render() {
    if (!visible()) return;
    at = fresh(at ?? place());
    const notes = at && !at.failed && !at.draft ? chapterFootnotes(at.bookKey, at.chapter) : null;
    view.el.hidden = !notes;
    line.hidden = Boolean(notes);
    if (notes) {
      view.show(notes, verse);
      // The lock lives on the heading's line; a draft's line may have held it.
      const head = view.el.querySelector(".desk-fns__head");
      if (head && lock.el.parentNode !== head) head.append(lock.el);
      lock.fit(); // its word, where the heading's line holds it
      return;
    }
    line.textContent = !at
      ? "No chapter in view."
      : at.draft
        ? at.plural
          ? `${at.label} are still being translated, so they have no footnotes yet.`
          : `${at.label} is still being translated, so it has no footnotes yet.`
        : `${at.label} didn’t load, so its footnotes aren’t here.`;
    // Where there is no list, the lock ends the line, so following can still be turned on.
    line.append(" ", lock.el);
    lock.fit();
  }

  /**
   * One of a chapter's notes, by its id on the page, shown with the others on
   * its verse marked and brought into view. Its list item, or null where the
   * tab doesn't hold it.
   */
  function bring(id, where) {
    const p = where ? chapterOnPage(where.bookKey, Number(where.chapter)) : fresh(at ?? place());
    const notes = p && !p.failed && !p.draft ? chapterFootnotes(p.bookKey, p.chapter) : null;
    const note = notes?.footnotes.find((f) => f.id === id);
    if (!note) return null;
    at = p;
    verse = note.verse;
    render();
    const li = view.el.querySelector(`li[data-fn="${CSS.escape(note.id)}"]`);
    if (!li) return null;
    // The list scrolls to the verse when it changes; a second press, after
    // the reader has scrolled the tab, brings the note back as well.
    bringIntoList(li);
    return li;
  }

  return {
    el,
    render,
    setVerse() {},
    focusHeading() {
      const title = el.querySelector(".desk-fns__title");
      if (!title) return;
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    },
    /** "See in footnotes →" and a pinned footnote's link: the note, with focus on it. */
    showNote(id, where = null) {
      const li = bring(id, where);
      if (!li) return false;
      li.tabIndex = -1;
      li.focus({ preventScroll: true });
      return true;
    },
    /** A footnote letter pressed while the tab shows: the note, focus left where it is. */
    moveTo(id, where = null) {
      return Boolean(bring(id, where));
    },
    /** Where the reader is now, once a scroll settles: the tab goes there while its lock is open. */
    readerAt(where) {
      if (!follows || !where?.bookKey || !where.chapter) return;
      const p = chapterOnPage(where.bookKey, Number(where.chapter));
      if (!p) return;
      at = p;
      verse = where.verse ?? null;
      render();
    },
    follows: () => follows,
    /** The lock set as the tour found it (panel.js's restore). */
    setFollows(on) {
      follows = Boolean(on);
      lock.set(follows);
    },
    destroy() {},
  };
}
