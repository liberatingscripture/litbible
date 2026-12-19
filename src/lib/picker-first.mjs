// src/lib/picker-first.mjs
//
// What /read's picker shows before its script runs: "Continue: John 3," and
// the book the reader was last in, whose chapters are open (Q291; BVJ,
// 2026-12-02). passage-picker.js does both when it runs, from the same record
// (last-read.js), but that is after the page is drawn: the row came in under
// the crossfade from a chapter and pushed the books down. `showLastRead`'s
// source is written into the page, so it stands alone: it may use nothing but
// its arguments and the browser's own names, and has no comment inside.

/**
 * Fills "Continue" from the reader's record and marks their book's chapters
 * as the ones shown, unless the address names a book.
 * @param {Document} doc
 * @param {Window} win
 */
export function showLastRead(doc, win) {
  const last = JSON.parse(win.localStorage.getItem("lit_last_read"));
  const root = doc.querySelector("[data-picker-full]");
  if (!last || !root || last.v !== 1 || !["study", "read"].includes(last.view) || /^#picker-/.test(win.location.hash)) return;
  if (last.verse != null && !(Number.isInteger(last.verse) && last.verse > 0)) return;
  const named = (selector, key, value) => [...root.querySelectorAll(selector)].find((el) => el.dataset[key] === value);
  const section = named("[data-picker-section]", "pickerSection", last.book);
  const chapter = section && Number.isInteger(last.chapter) && section.querySelector(`[data-picker-chapter="${last.chapter}"]`);
  if (!chapter) return;
  const row = root.querySelector("[data-picker-continue]");
  row.href = chapter.getAttribute("href") + (last.verse ? `#v${last.verse}` : "");
  row.querySelector("[data-picker-continue-label]").textContent = `${section.querySelector("h2").textContent} ${last.chapter}`;
  row.hidden = false;
  section.setAttribute("data-shown", "");
}

/** The script for /read, to be written after the picker's books and chapters. */
export function lastReadScript() {
  return `try{(${showLastRead})(document,window)}catch(_){}`;
}
