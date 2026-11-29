// src/scripts/desk/title-row.js
//
// Study's title row (Featherboa's Phase 9c; SITE-FEATHERBOA.md, "The Study
// Desk" and "The line under the header"; HD-17, HD-19, HD-20, SD-05, SD-07,
// SD-68, ST-06, ST-07): the line every page has under the header, built on
// the place line's own classes (header.css, PlaceLine.astro), so it is the
// same line. At its left "Fold sidebar," then the line ("Study /
// Scripture"), then at its right "Panes 1 2 3" (pane-count.js) and "Full
// screen." It is no taller than the header and the command row it replaced
// (SD-68): one line of controls, its hairline drawn inside it
// (desk-frame.css).
//
// - **The line names the place** (`setLine`): "Study," then the place's
//   name as the page's own ("Scripture"; the Notebook and the Trash read the
//   same way once 9d draws them). A part may be a menu (a sheet's and a
//   collection's "Sheets ▾ / Advent 2 handout," 9d's and Phase 11's): the
//   kit's plain button with the down icon, as the Read page's line has, given
//   to the part's `menu` to wire. The page's heading for screen readers is
//   study.astro's "Study" (ST-07); the line is words beside it, as on every
//   page.
// - **"Fold sidebar"** presses and stays pressed while the sidebar is folded
//   (`aria-pressed`; its words don't change). The page keeps the choice in
//   its saved state (`setFolded`, desk-study.mjs).
// - **Full screen** (E43; BVJ, 2026-11-06: the browser's own only) asks the
//   Fullscreen API for the whole page and reads "Exit full screen" only for
//   a full screen it entered. Where the API is missing there is no control,
//   and where the browser refuses, the page says which key does it.
// Each part a tour points at carries a `data-tour` name (Phase 13b).

import { iconNode } from "../../lib/icons.mjs";
import { make } from "./dom.js";

/** The browser's own full-screen key, which a refusal names. */
export const fullScreenKey = (platform = globalThis.navigator?.platform ?? "") =>
  /Mac|iPhone|iPad/.test(platform) ? "⌃⌘F" : "F11";

/**
 * @param {{ count?: { el: HTMLElement } | null, folded?: boolean,
 *   onFold?: (folded: boolean) => void, announce?: (text: string) => void,
 *   doc?: Document }} [options]
 *   `count` is the pane count (pane-count.js), placed at the row's right;
 *   `onFold` hears "Fold sidebar" pressed, with the state it asks for.
 * @returns {{ el: HTMLElement, foldButton: HTMLButtonElement,
 *   fullButton: HTMLButtonElement | null, setFolded: (folded: boolean) => void,
 *   setLine: (parts: { text: string, href?: string, menu?: (b: HTMLElement) => void }[]) => void,
 *   destroy: () => void }}
 */
export function createTitleRow({ count = null, folded = false, onFold = () => {}, announce = () => {}, doc = document } = {}) {
  const el = make("div", "place-line desk-titlerow");
  el.dataset.tour = "title-row";
  const inner = make("div", "place-line__inner");

  const foldButton = make("button", "kit-btn kit-btn--plain desk-titlerow__fold");
  foldButton.type = "button";
  foldButton.dataset.tour = "fold";
  foldButton.setAttribute("aria-controls", "deskSidebar");
  foldButton.append(iconNode("layout"), make("span", null, "Fold sidebar"));
  foldButton.addEventListener("click", () => onFold(foldButton.getAttribute("aria-pressed") !== "true"));

  const trail = make("p", "place-line__trail");
  const commands = make("div", "place-line__commands");
  if (count?.el) commands.append(count.el);

  // ---- Full screen (E43) ----
  let fullButton = null;
  const onChange = () => {
    fullButton.querySelector("span").textContent = doc.fullscreenElement ? "Exit full screen" : "Full screen";
  };
  if (doc.fullscreenEnabled) {
    fullButton = make("button", "kit-btn kit-btn--plain desk-titlerow__full");
    fullButton.type = "button";
    fullButton.dataset.tour = "full-screen";
    fullButton.append(make("span", null, "Full screen"));
    onChange();
    doc.addEventListener("fullscreenchange", onChange);
    fullButton.addEventListener("click", () => {
      if (doc.fullscreenElement) {
        doc.exitFullscreen?.()?.catch?.(() => {});
        return;
      }
      const asked = doc.documentElement.requestFullscreen?.();
      asked?.catch?.(() => announce(`This browser didn’t allow full screen. Use the browser’s own command instead (${fullScreenKey()}).`));
    });
    commands.append(fullButton);
  }

  inner.append(foldButton, trail, commands);
  el.append(inner);

  function setFolded(on) {
    foldButton.setAttribute("aria-pressed", String(Boolean(on)));
  }
  setFolded(folded);

  /**
   * The line: "Study," then each part, the last the page's own. A part with
   * `href` is a link; one with `menu` the kit's plain button with the down
   * icon, handed to `menu` to wire.
   */
  function setLine(parts) {
    trail.replaceChildren();
    const all = [{ text: "Study" }, ...parts];
    all.forEach((part, i) => {
      const last = i === all.length - 1;
      if (i) trail.append(make("span", "sr-only", ", "), sepNode());
      let node;
      if (part.menu) {
        node = make("button", "kit-btn kit-btn--plain place-line__pick");
        node.type = "button";
        node.setAttribute("aria-haspopup", "menu");
        node.setAttribute("aria-expanded", "false");
        node.append(part.text, iconNode("down"));
        part.menu(node);
      } else if (part.href && !last) {
        node = make("a", i ? "place-line__page" : "place-line__place", part.text);
        node.href = part.href;
      } else {
        node = make("span", i ? "place-line__page" : "place-line__place", part.text);
        if (last && i) node.setAttribute("aria-current", "page");
      }
      trail.append(node);
    });
  }
  setLine([{ text: "Scripture" }]);

  function sepNode() {
    const sep = make("span", "place-line__sep", "/");
    sep.setAttribute("aria-hidden", "true");
    return sep;
  }

  return {
    el,
    foldButton,
    fullButton,
    setFolded,
    setLine,
    destroy() {
      doc.removeEventListener("fullscreenchange", onChange);
      el.remove();
    },
  };
}
