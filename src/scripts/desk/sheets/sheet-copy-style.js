// The copy's and present mode's stylesheets, for Study (Featherboa, Phase
// 11c). /sheets bundles both before its own (sheets.astro), for a phone's
// shared sheet and the presenter view's window; Study adds them the first
// time it draws a sheet's row (sheet-row.js), so the row prints, shares, and
// presents by the same rules. They go in ahead of every
// stylesheet Study adds as it runs (desk.css and its kin, a sheet's view),
// the place a bundled stylesheet has on /sheets, so a rule of theirs that
// ties with one of Study's loses there as it does on /sheets
// (src/scripts/desk/sheets/CLAUDE.md, "The sheet's row").

import copyCss from "../../../styles/sheet-copy.css?inline";
import presentCss from "../../../styles/sheet-present.css?inline";

/** The first stylesheet Study added as it ran, if any. */
function firstAdded() {
  for (const el of document.head.querySelectorAll("style")) {
    if ([...el.attributes].some((a) => /^data-(desk|reading-page)/.test(a.name))) return el;
  }
  return null;
}

/** Add sheet-copy.css and sheet-present.css to Study's page, once. */
export function addCopyStyle() {
  for (const [name, css] of [
    ["data-sheet-copy", copyCss],
    ["data-sheet-present", presentCss],
  ]) {
    if (document.querySelector(`style[${name}]`)) continue;
    const style = document.createElement("style");
    style.setAttribute(name, "");
    style.textContent = css;
    const before = firstAdded();
    if (before) before.before(style);
    else document.head.append(style);
  }
}
