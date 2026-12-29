// src/scripts/desk/row-point.js
//
// Pointing at an entry in the Notebook beside a chapter shows where it is in
// the text (E334; BVJ, 2026-12-28): a note's words take the shade its icon in
// the margin gives them (notes-margin.js; in Study, highlights.js), and a
// highlight's own color grows stronger (highlights.js). A row is any
// `li[data-id]`, the Notebook tab's or This verse's, or a row of the
// Notebook's own list in Study, so a tab needs nothing of its own. The
// keyboard points too, by focus the browser shows (`:focus-visible`); focus a
// click left on a row doesn't, or its words would stay lit after the pointer
// had gone.

const ROW = "li[data-id], .desk-nb__row[data-id]";

/**
 * @param {Element} el the Notebook panel, or all of Study
 * @param {(id: string | null) => void} onPoint told the record pointed at,
 *   and null once none is; only when it changes
 */
export function pointFromRows(el, onPoint) {
  let hovered = null;
  let focused = null;
  let told = null;
  const idOf = (t) => (t instanceof Element ? (t.closest(ROW)?.dataset.id ?? null) : null);
  const tell = () => {
    const id = hovered ?? focused;
    if (id === told) return;
    told = id;
    onPoint(id);
  };
  el.addEventListener("mouseover", (e) => {
    hovered = idOf(e.target);
    tell();
  });
  el.addEventListener("mouseleave", () => {
    hovered = null;
    tell();
  });
  el.addEventListener("focusin", (e) => {
    focused = e.target.matches(":focus-visible") ? idOf(e.target) : null;
    tell();
  });
  el.addEventListener("focusout", () => {
    focused = null;
    tell();
  });
}
