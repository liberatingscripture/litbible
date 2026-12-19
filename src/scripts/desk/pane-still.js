// src/scripts/desk/pane-still.js
//
// The right pane's list holds still as the header comes and goes (BVJ,
// 2026-12-07, choosing it from three ways drawn side by side: "Build Option
// 1"). Beside the text the Notebook is the Read page's right pane
// (html[data-desk-panes]), pinned at its full height under where the place
// line sits while the header is away (desk.css). When the header comes back,
// the place line comes down by the header's height, and the pane's title
// row, "Start here," and tabs (`.desk-panel__top`) come down with it, over
// the top of the list; the list itself doesn't move, as the text beside it
// doesn't.
//
// What the title row covers is the header's height, `--header-shown`, and
// the stylesheet puts a space that tall at the top of each list, so the
// list's first lines can still be scrolled out from under the row. This
// keeps the words where they were as that space comes and goes: the showing
// list scrolls by what the space grew or shrank, in the same frame. A list
// scrolled less far than the space shrinks goes up with the row, its first
// line staying under it, and one with nothing to scroll comes down with the
// row, so nothing is ever hidden that the reader can't reach.
//
// A list that was hidden (another tab) catches up when it shows (`sync`,
// panel.js), and one showing for the first time starts at its top. Floating
// over the text the pane has no such space, so there is nothing to keep.

/**
 * @param {HTMLElement} panel the Notebook panel
 * @returns {{ sync: () => void }}
 */
export function createPaneStill(panel) {
  const root = document.documentElement;

  /** The space at the top of each list now (desk.css), in px. */
  const space = () =>
    root.hasAttribute("data-desk-panes")
      ? Number.parseFloat(getComputedStyle(root).getPropertyValue("--header-shown")) || 0
      : 0;

  // The space each list's scroll last answered. A list showing for the first
  // time starts at its top, under the space there is then.
  const answered = new WeakMap();

  function sync() {
    const now = space();
    const body = panel.querySelector(".desk-panel__body:not([hidden])");
    if (!body) return;
    const was = answered.has(body) ? answered.get(body) : now;
    answered.set(body, now);
    if (now !== was) body.scrollTop += now - was;
  }

  // header-return.js writes data-top as the header leaves and comes back,
  // and the header's height on <html> as --stuck-header (its search strip
  // opening makes it taller); margin.js the panes holding or not. The
  // observer answers in the same frame, before the page is drawn. <html>'s
  // style changes on every scroll (the progress line's share), so only a new
  // height counts there.
  let height = root.style.getPropertyValue("--stuck-header");
  if (typeof MutationObserver === "function") {
    new MutationObserver((changes) => {
      const now = root.style.getPropertyValue("--stuck-header");
      const resized = now !== height;
      height = now;
      if (resized || changes.some((c) => c.attributeName !== "style")) sync();
    }).observe(root, { attributes: true, attributeFilter: ["data-top", "data-desk-panes", "style"] });
  }

  return { sync };
}
