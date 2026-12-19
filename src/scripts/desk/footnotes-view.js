// src/scripts/desk/footnotes-view.js
//
// The Footnotes pane's body on /desk (STUDY-DESK.md, D9; X11, "Footnotes in
// the margin": a footnotes pane following the LIT pane; "Order of work", 3e),
// and the Notebook panel's Footnotes tab beside a chapter (tab-footnotes.js).
// The chapter's footnotes in the page's order, each with its letter, the verse
// it hangs on and its note, copied from the built Chapter View page so it reads
// exactly as it does there, links included (a footnote's scripture references
// still preview). The reader's verse marks its notes and brings them to the
// top of the pane's own scroll.
//
// Nothing here adds to the scripture. With a notebook (3g) each note carries
// the Pin button it has in This verse and in Chapter View's Footnotes list
// (pins.js), at the right end of the letter's line (BVJ, 2026-12-03; Q463),
// and under the note the flag a rewritten pinned note gets; pins.js draws the
// flags, since it already follows the notebook.
// The list scrolls inside the pane (its nearest scrolling ancestor), never the
// page.
//
// createFootnotesView({ idSuffix, onVerse, store, showPassage, headEnd }) → { el, show(source, verse) },
// where source is what loadChapterPage resolves to (chapter-page.js), or the
// page's own chapter as page.js's chapterFootnotes reads it. `headEnd` is a
// control put at the end of the heading's line: the Read page's lock (E269).

import { passageLabel } from "../../lib/desk-passage.mjs";
import { footnoteItem } from "../footnote-item.js";
import { routeFootnoteLinks } from "./footnote-links.js";
import { pinButton, refreshPins } from "./pins.js";
import { listTop, scroller } from "./dom.js";

const TOP_GAP = 8; // px between the pane's top edge and the first note shown

export function createFootnotesView({ idSuffix = "", onVerse = null, store = null, showPassage = null, headEnd = null } = {}) {
  const el = document.createElement("section");
  el.className = "desk-fns";
  const headId = `desk-fns-title${idSuffix}`;
  el.setAttribute("aria-labelledby", headId);

  let shownKey = null; // "john 3": the chapter on screen
  let shownVerse; // the verse last marked (undefined before the first show)
  let items = []; // [{ li, verse }]

  function redraw(source, label) {
    const head = document.createElement("h3");
    head.className = "desk-fns__title";
    head.id = headId;
    head.textContent = `Footnotes on ${label}`;
    // With a control at its end, the heading and it share one line.
    let line = head;
    if (headEnd) {
      line = document.createElement("div");
      line.className = "desk-fns__head";
      line.append(head, headEnd);
    }
    const children = [line];
    items = [];

    const none = (text) => {
      const p = document.createElement("p");
      p.className = "desk-fns__none";
      p.textContent = text;
      children.push(p);
    };

    if (source.draft) {
      none(`${label} is still being translated, so it has no footnotes yet.`);
    } else if (!source.footnotes?.length) {
      none(`${label} has no footnotes.`);
    } else {
      const list = document.createElement("ol");
      list.className = "desk-fns__list";
      for (const { id, pinId, label: letter, verse } of source.footnotes) {
        // Drawn as the Go deeper sheet draws a note (footnote-item.js); its
        // `data-fn` is the note's id on the page, so a pin's link can find
        // it here (tab-footnotes.js).
        const { li, body } = footnoteItem({ id, letter, verse, body: source.footnoteBody(id), label, onVerse, cls: "desk-fns" });
        if (body) routeFootnoteLinks(body, showPassage);
        // Pin, on the letter's line (desk.css places it). A pin names the note
        // by its id on its chapter's own page (`pinId`), which a chapter the
        // reading page reads on into carries with a prefix.
        const pin = store ? pinButton(pinId ?? id, letter, { bookKey: source.bookKey, chapter: source.chapter }) : null;
        if (pin) li.append(pin);
        list.append(li);
        items.push({ li, verse });
      }
      children.push(list);
    }
    // The control moves to the new heading's line; focus on it stays there.
    const held = Boolean(headEnd?.contains(document.activeElement));
    el.replaceChildren(...children);
    if (held) headEnd.focus({ preventScroll: true });
    // The flags of notes whose pins were rewritten go under their notes.
    if (store) refreshPins();
  }

  function mark(verse) {
    for (const { li, verse: v } of items) {
      const current = verse != null && v === verse;
      li.classList.toggle("desk-fns__item--current", current);
      if (current) li.setAttribute("aria-current", "true");
      else li.removeAttribute("aria-current");
    }
  }

  function scrollTo(verse) {
    const box = scroller(el);
    if (!box) return;
    let target = null;
    if (verse != null) {
      target =
        items.find((x) => x.verse === verse) ??
        items.find((x) => x.verse != null && x.verse > verse) ??
        null;
      if (!target) return;
    }
    const top =
      target === null
        ? 0
        : box.scrollTop + (target.li.getBoundingClientRect().top - box.getBoundingClientRect().top) - listTop(box, TOP_GAP);
    box.scrollTop = Math.max(0, top);
  }

  function show(source, verse) {
    const v = Number.isFinite(verse) && verse > 0 ? verse : null;
    const key = `${source.bookKey} ${source.chapter}`;
    const fresh = key !== shownKey;
    if (fresh) {
      shownKey = key;
      redraw(source, passageLabel({ bookKey: source.bookKey, chapter: source.chapter }));
    }
    mark(v);
    if (fresh || v !== shownVerse) {
      shownVerse = v;
      // Not laid out until the pane is on the page: scroll once it is.
      if (el.isConnected) scrollTo(v);
      else requestAnimationFrame(() => el.isConnected && scrollTo(v));
    }
  }

  return { el, show };
}
