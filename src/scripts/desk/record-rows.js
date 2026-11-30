// src/scripts/desk/record-rows.js
//
// One row of a list set out as a page: a collection's members
// (collection-view.js) and the Trash (trash-list.js), as the notebook page's
// lists were until Featherboa's Phase 10 (the Notebook's place draws its own
// rows, notebook-list.js). The record's reference, linked to its verse, its
// kind, its words, its labels as small chips, and the buttons its host asks
// for: Edit (notes and bookmarks), Labels… (bookmarks, E149), Collections…
// and Delete (Unpin for a pinned footnote). The same facts Notes shows
// (tab-mine.js), set out for a page rather than a narrow column, so the
// words are in full.
//
// Everything a reader wrote goes on the page as text, never as HTML (a note's
// body is escaped and its scripture references linked, note-words.js). The
// build-up is deliberately plain: the page decides what happens when a button
// is pressed (`actions`), this only draws.

import { canEdit } from "../../lib/desk-records.mjs";
import { isFollowing } from "../../lib/desk-bookmarks.mjs";
import { ITEM_KINDS } from "../../lib/desk-collections.mjs";
import { shownLabels, takesLabels } from "../../lib/desk-labels.mjs";
import { sheetName } from "../../lib/desk-sheet-passages.mjs";
import { kindName, recordHref, takeOff, recordReference } from "../../lib/desk-store-core.mjs";
import { drawBookmarkLine, followBookmark, stopFollowing } from "./bookmark-follow.js";
import { followLinkButton, moveItHereButton } from "./bookmark-stop.js";
import { addKindGlyph, glyph } from "./glyphs.js";
import { fillNoteWords } from "./note-words.js";
import { sheetHref } from "./sheets/sheet-link.js";
import { colorOf, highlightedWords, keepLines, nameOf, readChapterLines } from "./record-words.js";

const button = (className, text, label, onClick) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = className;
  b.textContent = text;
  b.setAttribute("aria-label", label);
  b.addEventListener("click", () => onClick(b));
  return b;
};

/**
 * @param {object} record
 * @param {{ labels: Map<string, object>,
 *   onEdit?: (record: object, trigger: Element) => void,
 *   onLabels: (record: object, trigger: Element) => void,
 *   onCollections?: ((record: object, trigger: Element) => void) | null,
 *   onDelete: (record: object, li: Element) => void,
 *   goHere?: { can(record: object): boolean, go(record: object): void } | null,
 *   trash?: { when: string, onRestore: (record: object, trigger: Element) => void } | null,
 *   readLines?: Function }} actions
 *   `goHere` is for a list in a /desk pane: a plain click on a reference it
 *   can take moves the LIT pane there rather than leaving /desk (BA124), as
 *   My Notes' does (tab-mine.js). A modified or middle click still follows
 *   the link. `trash`, given by the Trash list (trash-list.js; E12), draws a
 *   deleted record: the line `when` says when it was deleted and how long it
 *   waits, and Restore is its only button. `readLines` reads a chapter's
 *   lines for a highlight's words (record-words.js `keepLines`); a test hands one.
 * @returns {HTMLLIElement}
 */
export function recordRow(record, { labels, onEdit = null, onLabels, onDelete, goHere = null, trash = null, onCollections = null, readLines = readChapterLines }) {
  const r = record;
  const li = document.createElement("li");
  li.className = "desk-item desk-np-row";
  li.dataset.id = r.id;
  // A sheet is a place of its own (/study/?sheet=), listed by its name, so
  // its row and its buttons say which sheet they are (LV-3).
  const isSheet = r.kind === "sheet";
  const ref = isSheet ? sheetName(r) : recordReference(r);
  const href = isSheet ? sheetHref(r.id) : recordHref(r);
  const subject = isSheet ? `sheet “${sheetName(r)}”` : `${nameOf(r).toLowerCase()}${ref ? ` on ${ref}` : ""}`;

  const head = document.createElement(href ? "a" : "span");
  head.className = "desk-item__ref";
  head.textContent = ref || kindName(r.kind);
  if (href) head.href = href;
  if (href && goHere?.can(r)) {
    head.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      goHere.go(r);
    });
  }
  const kind = document.createElement("span");
  kind.className = "desk-item__kind";
  if (r.kind === "bookmark") drawBookmarkLine(kind, r, nameOf(r));
  else {
    kind.textContent = nameOf(r);
    // A pinned footnote's thumbtack and a sheet's page lead the line, as a
    // bookmark's mark does; the words are the same.
    addKindGlyph(kind, r.kind);
  }
  li.append(head, kind);
  // A bookmark in the Trash is not in the notebook: nothing there starts, stops
  // or moves a follow (NB8-13).
  if (r.kind === "bookmark" && isFollowing(r) && !trash) kind.after(followLinkButton(r, ref), moveItHereButton(r, ref));
  // A bookmark that moves as the reader reads starts doing so from this link
  // (a modified click opens elsewhere and doesn't; E9); one that stays put
  // stops whatever was moving, since the reader has gone to it instead.
  if (href && r.kind === "bookmark" && !trash) {
    head.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
      // Where `goHere` took the click (a /desk pane), the link isn't followed:
      // the next report of where the reader is decides, as My Notes' rows do.
      if (isFollowing(r)) followBookmark(r, e.defaultPrevented ? null : head.href);
      else stopFollowing();
    });
  }
  // The reader's words. Always text.
  if (r.kind === "note") {
    const words = document.createElement("p");
    words.className = "desk-item__words desk-np-row__note";
    words.innerHTML = glyph(r.marker, "desk-glyph desk-item__glyph");
    const text = document.createElement("span");
    text.className = "desk-np-row__text";
    fillNoteWords(text, r.body, "(the marker only)");
    words.append(text);
    li.append(words);
    if (r.quote?.exact) li.append(quoteLine(r.quote.exact));
  } else if (r.kind === "highlight") {
    const quote = r.quote?.exact;
    if (quote) {
      const words = document.createElement("p");
      words.className = "desk-item__highlight desk-np-row__highlight";
      words.append(highlightedWords(colorOf(r), quote));
      li.append(words);
      // The chapter's own lines (a poetry line breaks the words as it does there), once the row nears the view.
      keepLines(words, r, quote, readLines);
    }
  } else if (r.kind === "footnotePin") {
    const words = document.createElement("p");
    words.className = "desk-item__words desk-item__pin-text desk-np-row__pin";
    words.textContent = r.footnote ?? "";
    li.append(words);
  } else if (!isSheet) {
    const text = r.label ?? r.name ?? r.body ?? r.note ?? r.title ?? r.quote?.exact;
    if (typeof text === "string" && text) {
      const words = document.createElement("p");
      words.className = "desk-item__words";
      words.textContent = text;
      // A bookmark's name sits right under its reference, above the line that
      // says whether it moves (BVJ, 2026-11-04).
      if (r.kind === "bookmark") {
        words.className = "desk-item__bookmark-name";
        li.insertBefore(words, kind);
      } else {
        li.append(words);
      }
    }
  }

  const chips = shownLabels(r, labels);
  if (chips.length) {
    const ul = document.createElement("ul");
    ul.className = "desk-chips";
    ul.setAttribute("aria-label", "Labels");
    for (const l of chips) {
      const chip = document.createElement("li");
      chip.className = "desk-chip";
      chip.textContent = l.name;
      ul.append(chip);
    }
    li.append(ul);
  }

  if (trash) {
    const when = document.createElement("p");
    when.className = "desk-np-row__when";
    when.textContent = trash.when;
    li.append(when);
  }

  const buttons = document.createElement("div");
  buttons.className = "desk-np-row__buttons";
  if (trash) {
    buttons.append(button("desk-item__edit desk-item__restore", "Restore", `Restore ${subject}`, (b) => trash.onRestore(r, b)));
    li.append(buttons);
    return li;
  }
  if ((r.kind === "note" || r.kind === "bookmark") && onEdit && canEdit(r)) {
    buttons.append(button("desk-item__edit", "Edit", `Edit ${subject}`, (b) => onEdit(r, b)));
  }
  if (takesLabels(r) && canEdit(r)) {
    buttons.append(button("desk-item__edit desk-item__labels", "Labels…", `Labels for ${subject}`, (b) => onLabels(r, b)));
  }
  // Collections… after Labels… (D13, decision 24). A list that gives no
  // handler, as a collection's own page doesn't, has none.
  if (onCollections && ITEM_KINDS.includes(r.kind) && canEdit(r)) {
    buttons.append(button("desk-item__edit desk-item__collections", "Collections…", `Collections for ${subject}`, (b) => onCollections(r, b)));
  }
  buttons.append(
    button(
      "desk-item__delete",
      takeOff(r.kind)[0],
      `${takeOff(r.kind)[0]} ${subject}`,
      () => onDelete(r, li),
    ),
  );
  li.append(buttons);
  return li;
}

function quoteLine(exact) {
  const q = document.createElement("blockquote");
  q.className = "desk-np-row__quote";
  q.textContent = exact;
  return q;
}
