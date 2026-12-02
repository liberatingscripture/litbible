// src/scripts/desk/tab-footnotes.js
//
// The Notebook panel's Footnotes tab (Featherboa's Phase 5; SITE-FEATHERBOA.md,
// "The Notebook panel": BS-14, WB-20, WB-28): the footnotes of the chapter in
// view, each note whole, in the page's order, read off the page so they say
// exactly what the page's own list says, links included. Where the Notebook
// runs, that list leaves the reading flow (reading-page.css, WB-18), so this is
// where a chapter's notes are read; a footnote letter in the text still opens
// its own note.
//
// It is /desk's Footnotes pane (footnotes-view.js) over this page's text: the
// page's own chapter, or one it has read on into (page.js's chapterFootnotes).
// "Verse 3" takes the reader to the verse on the page, and with a notebook
// each note has its Pin, as in the page's list. A draft in view, or a chapter
// that didn't load, says so in one line.
//
// createFootnotesTab({ store, place, visible })
//   → { el, render, setVerse, focusHeading, showNote, destroy }
//   `place()` is the chapter in view (page.js's chapterOnPage:
//   `{ bookKey, chapter, label, plural, draft, failed }`), `visible()`
//   whether the tab can be seen; it draws only then, as every tab does.
//   `showNote(id, where)` marks one of a chapter's notes (by its id on the
//   page) with the others on its verse, brings it into view and puts focus on
//   it: a pinned footnote's link in the Notebook tab, which the page's list can't show
//   here (pins.js), and "In the footnotes ↓" under a footnote opened in the margin
//   (WB-21; panel.js). `where` is the note's chapter, the chapter in view when
//   it is left out. A chapter other than the one in view stays shown until
//   the reader reads on into another chapter; then the tab follows the
//   chapter in view again.

import { bringIntoList } from "./dom.js";
import { createFootnotesView } from "./footnotes-view.js";
import { chapterFootnotes, chapterOnPage, verseNumber } from "./page.js";

const keyOf = (p) => (p ? `${p.bookKey} ${p.chapter}` : "");

/**
 * @param {{ store: object | null,
 *   place: () => ({ bookKey: string, chapter: number, label: string,
 *     plural?: boolean, draft?: boolean, failed?: boolean } | null),
 *   visible?: () => boolean }} options
 */
export function createFootnotesTab({ store, place, visible = () => true }) {
  const el = document.createElement("div");
  el.className = "desk-panel__fns";
  let at = null;
  // The verse showNote asked for, marked while its chapter is the one shown:
  // `{ key, verse, held, during }`, where `held` is a chapter other than the
  // one in view, shown while the chapter in view is still `during`.
  let asked = null;
  const view = createFootnotesView({ idSuffix: "-panel", store, onVerse: (verse) => goToVerse(verse) });
  // The one line a draft or a chapter that didn't load gets in the list's place.
  const line = document.createElement("p");
  line.className = "desk-panel__empty";
  line.hidden = true;
  el.append(view.el, line);

  /** The verse on the page, a third of the way down, with focus on its number. */
  function goToVerse(verse) {
    const number = at ? verseNumber(at.bookKey, at.chapter, verse) : null;
    if (!number) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: Math.max(0, window.scrollY + number.getBoundingClientRect().top - window.innerHeight / 3),
      behavior: reduced ? "auto" : "smooth",
    });
    number.focus({ preventScroll: true });
  }

  function render() {
    if (!visible()) return;
    const inView = place();
    // The reader has read on since a note of another chapter was asked for:
    // the tab follows the chapter in view again.
    if (asked?.held && asked.during !== keyOf(inView)) asked.held = null;
    at = asked?.held ?? inView;
    const notes = at && !at.failed && !at.draft ? chapterFootnotes(at.bookKey, at.chapter) : null;
    view.el.hidden = !notes;
    line.hidden = Boolean(notes);
    if (notes) {
      view.show(notes, asked?.key === keyOf(at) ? asked.verse : null);
      return;
    }
    line.textContent = !at
      ? "No chapter in view."
      : at.draft
        ? at.plural
          ? `${at.label} are still being translated, so they have no footnotes yet.`
          : `${at.label} is still being translated, so it has no footnotes yet.`
        : `${at.label} didn’t load, so its footnotes aren’t here.`;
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
    showNote(id, where = null) {
      const inView = place();
      const p = where ? chapterOnPage(where.bookKey, Number(where.chapter)) : inView;
      const notes = p && !p.failed && !p.draft ? chapterFootnotes(p.bookKey, p.chapter) : null;
      const note = notes?.footnotes.find((f) => f.id === id);
      if (!note) return false;
      const key = keyOf(p);
      asked = { key, verse: note.verse, held: key === keyOf(inView) ? null : p, during: keyOf(inView) };
      render();
      const li = view.el.querySelector(`li[data-fn="${CSS.escape(note.id)}"]`);
      if (!li) return false;
      // The list scrolls to the verse when it changes; a second press, after
      // the reader has scrolled the tab, brings the note back as well.
      bringIntoList(li);
      li.tabIndex = -1;
      li.focus({ preventScroll: true });
      return true;
    },
    destroy() {},
  };
}
