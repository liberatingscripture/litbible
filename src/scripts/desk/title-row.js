// src/scripts/desk/title-row.js
//
// Study's title row (Featherboa's Phase 9c; SITE-FEATHERBOA.md, "The Study
// Desk" and "The line under the header"; HD-17, HD-19, HD-20, SD-05, SD-07,
// SD-68, ST-06, ST-07): the line every page has under the header, built on
// the place line's own classes (header.css, PlaceLine.astro), so it is the
// same line. At its left the line ("Study / Scripture"), then at its right
// "Panes 1 2 3" (pane-count.js) and "Full screen." It is no taller than the
// header and the command row it replaced (SD-68): one line of controls, its
// hairline drawn inside it (desk-frame.css). "Fold sidebar" was at its left
// until it moved to the sidebar's top (E257; sidebar.js).
//
// - **The line names the place** (`setLine`): "Study," then the place's
//   name as the page's own ("Scripture," "Notebook," "Trash"). A part may be
//   a menu (a sheet's and a collection's "Sheets ▾ / Advent 2 handout,"
//   Phase 9d): the kit's plain button with the down icon, as the Read page's
//   line has, opening the part's `lines` (study-tabs.js's `floatMenu`,
//   from the button's left, closed by a press elsewhere, a scroll, Escape,
//   or a choice), or given to the part's `menu` to wire. The page's heading for screen readers is
//   study.astro's "Study" (ST-07); the line is words beside it, as on every
//   page.
// - **Full screen** (E43; BVJ, 2026-11-06: the browser's own only) asks the
//   Fullscreen API for the whole page and reads "Exit full screen" only for
//   a full screen it entered, each with its icon (Lucide's maximize and
//   minimize; BVJ, 2026-12-02). Where the API is missing there is no control,
//   and where the browser refuses, the page says which key does it.
// Each part a tour points at carries a `data-tour` name (Phase 13b).

import { iconNode } from "../../lib/icons.mjs";
import { make } from "./dom.js";
import { floatMenu } from "./study-tabs.js";

/** The browser's own full-screen key, which a refusal names. */
export const fullScreenKey = (platform = globalThis.navigator?.platform ?? "") =>
  /Mac|iPhone|iPad/.test(platform) ? "⌃⌘F" : "F11";

/**
 * @param {{ count?: { el: HTMLElement } | null, announce?: (text: string) => void,
 *   doc?: Document }} [options]
 *   `count` is the pane count (pane-count.js), placed at the row's right.
 * @returns {{ el: HTMLElement, fullButton: HTMLButtonElement | null,
 *   setLine: (parts: { text: string, href?: string, menu?: (b: HTMLElement) => void,
 *     lines?: () => object[], label?: string }[]) => void,
 *   closeMenu: (o?: { refocus?: boolean }) => void, destroy: () => void }}
 */
export function createTitleRow({ count = null, announce = () => {}, doc = document } = {}) {
  const el = make("div", "place-line desk-titlerow");
  el.dataset.tour = "title-row";
  const inner = make("div", "place-line__inner");

  const trail = make("p", "place-line__trail");
  const commands = make("div", "place-line__commands");
  if (count?.el) commands.append(count.el);

  // ---- Full screen (E43) ----
  let fullButton = null;
  const onChange = () => {
    const on = Boolean(doc.fullscreenElement);
    fullButton.replaceChildren(iconNode(on ? "full-screen-exit" : "full-screen"), make("span", null, on ? "Exit full screen" : "Full screen"));
  };
  if (doc.fullscreenEnabled) {
    fullButton = make("button", "kit-btn kit-btn--plain desk-titlerow__full");
    fullButton.type = "button";
    fullButton.dataset.tour = "full-screen";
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

  inner.append(trail, commands);
  el.append(inner);

  // ---- a part's menu ("Sheets ▾") ----

  let open = null; // { m, button } while a part's menu is open
  function closeMenu({ refocus = false } = {}) {
    if (!open) return;
    const { m, button } = open;
    // Emptied first: removing the menu blurs its focused line, whose
    // focusout would close it again.
    open = null;
    m.destroy();
    button.setAttribute("aria-expanded", "false");
    doc.removeEventListener("pointerdown", outside, true);
    doc.removeEventListener("scroll", onScroll, true);
    doc.defaultView?.removeEventListener("resize", onResize);
    if (refocus && button.isConnected) button.focus();
  }
  const outside = (e) => {
    if (open && !open.m.el.contains(e.target) && !open.button.contains(e.target)) closeMenu();
  };
  const onScroll = (e) => {
    if (open && !open.m.el.contains(e.target)) closeMenu();
  };
  const onResize = () => closeMenu();

  /** A part's menu under its button; each line closes it before it acts, focus going back to the button for a link that opens apart. */
  function openMenu(button, label, lines) {
    const again = open?.button === button;
    closeMenu();
    if (again) return;
    const closing = (line) =>
      line.heading
        ? { ...line, lines: line.lines.map(closing) }
        : line.rule
          ? line
          : { ...line, run: (b) => { closeMenu({ refocus: Boolean(line.newTab) }); line.run?.(b); } };
    const m = floatMenu({ button, label, lines: lines.map(closing), align: "start", onClose: ({ refocus }) => closeMenu({ refocus }) });
    open = { m, button };
    button.setAttribute("aria-expanded", "true");
    m.el.addEventListener("focusout", (e) => {
      const to = e.relatedTarget;
      if (to instanceof Node && !m.el.contains(to) && to !== button) closeMenu();
    });
    doc.addEventListener("pointerdown", outside, true);
    doc.addEventListener("scroll", onScroll, true);
    doc.defaultView?.addEventListener("resize", onResize);
    m.first()?.focus();
  }

  /**
   * The line: "Study," then each part, the last the page's own. A part with
   * `href` is a link; one with `menu` the kit's plain button with the down
   * icon, handed to `menu` to wire.
   */
  function setLine(parts) {
    closeMenu();
    trail.replaceChildren();
    const all = [{ text: "Study" }, ...parts];
    all.forEach((part, i) => {
      const last = i === all.length - 1;
      if (i) trail.append(make("span", "sr-only", ", "), sepNode());
      let node;
      if (part.menu || part.lines) {
        node = make("button", "kit-btn kit-btn--plain place-line__pick");
        node.type = "button";
        node.setAttribute("aria-haspopup", "menu");
        node.setAttribute("aria-expanded", "false");
        node.append(part.text, iconNode("down"));
        if (part.lines) {
          const button = node;
          button.addEventListener("click", () => openMenu(button, part.label ?? part.text, part.lines()));
        } else part.menu(node);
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
    fullButton,
    setLine,
    closeMenu,
    destroy() {
      closeMenu();
      doc.removeEventListener("fullscreenchange", onChange);
      el.remove();
    },
  };
}
