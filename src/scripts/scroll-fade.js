// src/scripts/scroll-fade.js
//
// What is cut off and scrolls fades at its cut edge while there is more to
// come, the same on every page and in all of Study (BVJ, 2026-12-01, for
// Home's note, BDR's E246: “that's the site's convention for things that
// scroll because they're cut off. Ensure that it's how things behave
// sitewide”; “Fade alone,” with no “…”).
//
// No selector can say whether a box overflows or how far it has scrolled, so
// this says it, on the boxes named below: `data-more` while there is more
// past the edge, and `--more`, how much, so the fade thins as the reader
// nears the end and is gone there. global.css draws it ("What is cut off and
// scrolls"). Without this script, or in a browser that draws no masks, the
// words are cut off and scroll, as they always have.
//
// A whole column or pane, a text field, and a wide thing that scrolls
// sideways have no fade. A rule that makes anything else scroll names its
// box here (test/scroll-fade.test.js; src/styles/CLAUDE.md, "What is cut off
// fades").
//
// The panes that keep a wheel to themselves are named too (PANES), only to
// say which have nothing to scroll (`data-still`): those pass it to the page.

/** Boxes with no edge of their own, in a window or a card: the box fades itself. */
export const BOXES = [
  ".contents-rail__box",
  ".deeper-sheet__body",
  ".desk-gather__sheets",
  ".desk-labels__list",
  ".desk-notice__diff",
  ".desk-notice__quote",
  ".desk-pick__list",
  ".desk-sheet__from-list",
  ".lit-window__body",
];

/** Cards that scroll whole: their edge and shadow stay, and a cover in the card's own color fades what runs under it. */
export const CARDS = [
  ".applaunch-dialog",
  ".desk-greek__details",
  ".desk-note",
  ".desk-pane__menu",
  ".desk-panel__menu",
  ".desk-panel__print",
  ".desk-printfloat",
  ".desk-rich-menu",
  ".desk-sheet__float",
  ".desk-tabmenu",
  ".desk-tour",
  ".font-tray",
  ".launch-window",
  ".line-list__panel",
  ".lit-flyout__menu",
  ".lit-panel",
  ".menu-sheet__panel",
  ".picker-dialog",
  ".present-screen__notes",
  ".searchbar__panel-inner",
  ".sheets-page__dialog",
  ".site-nav__menu",
];

/** Rows that scroll sideways: an end that is cut off fades. */
export const ROWS = [".search-bar-row .kit-tabs", ".home-pairs__list"];

/**
 * Study's panes, and the Notebook beside a chapter: each keeps its scrolling
 * to itself (BVJ, 2026-10-21), and a browser holds it to that even with
 * nothing to scroll, so a wheel over an empty pane went nowhere. One with
 * nothing to scroll is marked `data-still`, and desk.css lets it pass the
 * wheel on (Q423; BVJ, 2026-12-02). None fades.
 */
export const PANES = [
  ".desk-beside__body",
  ".desk-dp__content",
  ".desk-greek__scroller",
  ".desk-lit__scroll",
  ".desk-pane__empty",
  ".desk-panel__body",
  ".desk-stab__main",
];

/** Past any line or any row's fade, so a long way to go isn't written as it shortens. */
const FARTHEST = 96;

const KINDS = [
  ["box", BOXES.join(", ")],
  ["card", CARDS.join(", ")],
  ["row", ROWS.join(", ")],
  ["pane", PANES.join(", ")],
];
const ALL = KINDS.map(([, selector]) => selector).join(", ");

/** A box that shows what doesn't fit: neither `visible` nor `clip`. */
const scrolls = (overflow) => overflow !== "visible" && overflow !== "clip";

const px = (value) => parseFloat(value) || 0;

/**
 * Where a box's contents end, down from the top of what scrolls: its words
 * and rows, not the padding or the margin under them, since past the last
 * line there is nothing more to read. A panel may be measured while it is
 * still growing to its size, so what is drawn is put back at its own scale.
 */
function contentsEnd(box) {
  const range = box.ownerDocument.createRange();
  range.selectNodeContents(box);
  const own = box.getBoundingClientRect();
  const scale = own.height / box.offsetHeight || 1;
  const end = (range.getBoundingClientRect().bottom - own.top) / scale - box.clientTop + box.scrollTop;
  return Math.min(end, box.scrollHeight);
}

/**
 * What a box's fade is drawn from until its size or its contents change, or
 * null with nothing cut off; for a pane, whether it has nothing to scroll.
 */
function measured(box, kind) {
  if (kind === "pane") return box.clientHeight > 0 && box.scrollHeight - box.clientHeight <= 1;
  const css = getComputedStyle(box);
  if (kind === "row") return scrolls(css.overflowX) && box.scrollWidth - box.clientWidth > 1 ? {} : null;
  if (!scrolls(css.overflowY) || box.scrollHeight - box.clientHeight <= 1) return null;
  return {
    end: contentsEnd(box),
    // The scrollbar's own strip, which a box's fade leaves alone.
    bar: kind === "box" ? Math.max(0, box.offsetWidth - box.clientWidth - px(css.borderLeftWidth) - px(css.borderRightWidth)) : 0,
    // A card's cover is one more thing in it, after the last row's gap, and
    // held above its padding, which its words run through.
    gap: kind === "card" && /flex|grid/.test(css.display) ? px(css.rowGap) : 0,
    pad: kind === "card" ? px(css.paddingBottom) : 0,
  };
}

/** How far it goes on past an edge, as it is written: whole px, none for less than one. */
const left = (far) => Math.max(0, Math.min(FARTHEST, Math.round(far)));

/** The properties a box's fade takes, by name: none of them for nothing cut off. */
function drawn(box, kind, at) {
  if (!at) return {};
  if (kind === "row") {
    const start = left(box.scrollLeft);
    const end = left(box.scrollWidth - box.clientWidth - box.scrollLeft);
    return start || end ? { "--more-start": start, "--more-end": end } : {};
  }
  const more = left(at.end - box.scrollTop - box.clientHeight);
  return more ? { "--more": more, "--more-bar": at.bar, "--more-gap": at.gap, "--more-pad": at.pad } : {};
}

const NAMES = ["--more", "--more-bar", "--more-gap", "--more-pad", "--more-start", "--more-end"];

/**
 * Start it on a page, for every box it has and every one it comes to have.
 *
 * @param {Document} [doc]
 */
export function startScrollFade(doc = document) {
  if (typeof ResizeObserver !== "function" || typeof MutationObserver !== "function") return;
  /** @type {WeakMap<Element, { kind: string, at: object | null, said: string }>} */
  const watched = new WeakMap();

  /** Say what there is more of, where that changed. */
  const say = (box, state) => {
    if (state.kind === "pane") {
      box.toggleAttribute("data-still", Boolean(state.at));
      return;
    }
    const props = drawn(box, state.kind, state.at);
    const said = JSON.stringify(props);
    if (said === state.said) return;
    state.said = said;
    for (const name of NAMES) {
      if (props[name]) box.style.setProperty(name, `${props[name]}px`);
      else box.style.removeProperty(name);
    }
    if (Object.keys(props).length) box.setAttribute("data-more", state.kind);
    else box.removeAttribute("data-more");
  };

  /** Measure some boxes, all read before any is written to. */
  const measure = (boxes) => {
    const here = [...boxes].filter((box) => watched.has(box));
    for (const box of here) {
      const state = watched.get(box);
      state.at = box.isConnected ? measured(box, state.kind) : null;
    }
    for (const box of here) {
      if (box.isConnected) say(box, watched.get(box));
      else forget(box);
    }
  };

  // A box's own size, and that of each thing in it, which says when what it
  // holds has grown, folded, or taken another face.
  const sizes = new ResizeObserver((entries) => {
    const boxes = new Set();
    for (const { target } of entries) {
      boxes.add(target);
      if (target.parentElement) boxes.add(target.parentElement);
    }
    measure(boxes);
  });

  const watch = (box) => {
    if (watched.has(box)) return;
    const [kind] = KINDS.find(([, selector]) => box.matches(selector));
    watched.set(box, { kind, at: null, said: "{}" });
    sizes.observe(box);
    for (const child of box.children) sizes.observe(child);
  };

  const forget = (box) => {
    sizes.unobserve(box);
    for (const child of box.children) if (!watched.has(child)) sizes.unobserve(child);
    watched.delete(box);
  };

  const watchIn = (root) => {
    if (root.matches?.(ALL)) watch(root);
    for (const box of root.querySelectorAll(ALL)) watch(box);
  };

  // What comes into the page later (a panel, a menu, a chapter read on into),
  // and what comes into a box and goes from it.
  const due = new Set();
  let frame = 0;
  const measureDue = () => {
    frame = 0;
    const boxes = [...due];
    due.clear();
    measure(boxes);
  };
  new MutationObserver((records) => {
    for (const { target, addedNodes, removedNodes } of records) {
      const box = watched.has(target);
      for (const node of removedNodes) {
        if (box && node.nodeType === 1 && !watched.has(node)) sizes.unobserve(node);
      }
      for (const node of addedNodes) {
        if (node.nodeType !== 1 || !node.isConnected) continue;
        if (box) sizes.observe(node);
        watchIn(node);
      }
      if (box) due.add(target);
    }
    if (due.size && !frame) frame = requestAnimationFrame(measureDue);
  }).observe(doc.body, { childList: true, subtree: true });

  // A scroll never leaves its box, so it is heard on the way down.
  doc.addEventListener(
    "scroll",
    (e) => {
      const state = watched.get(e.target);
      if (state) say(e.target, state);
    },
    { capture: true, passive: true },
  );

  watchIn(doc.body);
}
