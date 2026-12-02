// src/scripts/desk/sheets/title-field.js
//
// A sheet's title on its page (sheet-editor.js; SH-01, SH-04): the field is
// as many lines tall as its words take, as the paper sets them, and holds one
// line of words all the same, so Enter makes no new line and lines pasted or
// dropped go in as one. It was a one-line field, which cut a long title at
// the page's edge though the paper printed it whole.
//
// Its height is its stylesheet's (`field-sizing`, desk-sheet-page.css). Where
// a browser can't size a field by its words, `fit` does, and only when the
// words need a line more or may need one less: a style set on every key would
// be a change the page's layout hears, and it would lay the pages out again.

import { make } from "../dom.js";

/** Lines of words as one. */
export const oneLine = (words) =>
  String(words ?? "").replace(/^[\r\n]+|[\r\n]+$/g, "").replace(/\s*[\r\n]+\s*/g, " ");

const hasLines = (words) => /[\r\n]/.test(words);

/**
 * @param {{ onHeight?: () => void }} [options] `onHeight` hears the field grow
 *   or shrink by a line (the reader's typing, or a title another tab saved),
 *   since everything after it on the page has then moved.
 * @returns {HTMLTextAreaElement & { fit: () => void }} `fit` is called after
 *   its words are set by the page rather than typed.
 */
export function titleField({ onHeight = () => {} } = {}) {
  const field = make("textarea", "desk-sheet__title");
  field.rows = 1;

  const sizesItself = Boolean(globalThis.CSS?.supports?.("field-sizing", "content"));
  let fitted = 0; // how many letters it was last sized for
  field.fit = () => {
    if (sizesItself) return;
    const letters = field.value.length;
    const same = letters >= fitted && field.scrollHeight <= field.clientHeight;
    fitted = letters;
    if (same) return;
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight}px`;
  };

  field.addEventListener("beforeinput", (e) => {
    if (e.inputType === "insertLineBreak" || e.inputType === "insertParagraph") e.preventDefault();
  });
  field.addEventListener("paste", (e) => {
    const words = e.clipboardData?.getData("text/plain") ?? "";
    if (!hasLines(words)) return;
    e.preventDefault();
    // Through the browser's own editing, so its undo takes the paste back, and
    // after a move of the selection, so it doesn't take the words typed just
    // before it too.
    const { selectionStart, selectionEnd } = field;
    field.select();
    field.setSelectionRange(selectionStart, selectionEnd);
    document.execCommand("insertText", false, oneLine(words));
  });
  // Lines that come another way (a drop). Heard before the editor's own
  // `input`, which saves the words.
  field.addEventListener("input", () => {
    if (hasLines(field.value)) {
      const at = oneLine(field.value.slice(0, field.selectionEnd)).length;
      field.value = oneLine(field.value);
      field.setSelectionRange(at, at);
    }
    field.fit();
  });

  if (typeof ResizeObserver === "function") {
    let height = 0;
    new ResizeObserver(() => {
      field.fit();
      const now = field.offsetHeight;
      if (height && now && now !== height) onHeight();
      if (now) height = now;
    }).observe(field);
  }
  return field;
}
