// src/scripts/footnote-item.js
//
// One footnote drawn whole in a list of a chapter's notes: its letter,
// "Verse 16" (which takes the reader to the verse), and its words, cloned
// from the page's own list without its way back to the letter or any id, so
// it says exactly what the page says, links included. Two lists draw a note
// this way: the Go deeper sheet's Footnotes tab on a phone or a tablet
// (go-deeper-sheet.js) and Study's, the Notebook panel's Footnotes tab and
// /desk's Footnotes pane (desk/footnotes-view.js), which imports it from
// here, since reader code never imports Study's. Each list has its own class
// names (`cls`) and its own look.

/**
 * @param {{ id: string, letter: string, verse?: number | null,
 *   body?: Element | null, label: string,
 *   onVerse?: ((verse: number) => void) | null, cls: string,
 *   verseClass?: string }} o
 *   `id` is the note's id on the page, kept as `data-fn`; `label` names
 *   the chapter ("John 3") for the verse button's name; `verseClass` adds
 *   the kit's classes to that button.
 * @returns {{ li: HTMLLIElement, body: HTMLElement | null }}
 */
export function footnoteItem({ id, letter, verse = null, body = null, label, onVerse = null, cls, verseClass = "" }) {
  const li = document.createElement("li");
  li.className = `${cls}__item`;
  li.dataset.fn = id;
  const letterEl = document.createElement("span");
  letterEl.className = `${cls}__label`;
  letterEl.textContent = letter;
  li.append(letterEl);
  if (verse && onVerse) {
    const go = document.createElement("button");
    go.type = "button";
    go.className = [verseClass, `${cls}__verse`].filter(Boolean).join(" ");
    go.textContent = `Verse ${verse}`;
    go.setAttribute("aria-label", `Go to ${label}:${verse}`);
    go.addEventListener("click", () => onVerse(verse));
    li.append(go);
  }
  let words = null;
  if (body) {
    words = /** @type {HTMLElement} */ (body.cloneNode(true));
    words.querySelector(".footnote-backlink")?.remove();
    words.removeAttribute("id");
    for (const withId of words.querySelectorAll("[id]")) withId.removeAttribute("id");
    words.className = `${cls}__body`;
    li.append(words);
  }
  return { li, body: words };
}
