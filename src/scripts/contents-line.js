// src/scripts/contents-line.js
//
// The contents line: the line under the header on a page read in parts,
// which names the part in view as the reader scrolls, steps from part to
// part with ‹ ›, and lists every part under the page's name. The glossary's
// came first (GlossaryLine.astro, "Learn / Glossary ▾ / trust"; GL-04 to
// GL-06, GL-09), and About's matches it (AboutLine.astro, "About / The LIT ▾
// / About this site"; BVJ, Checkpoint A: “It should match the design of the
// sticky line on /glossary, including the back to top button like on
// /glossary.”). It also runs the page's Back to top, which shows once the
// first part has scrolled away. Each line's own script calls contentsLine()
// with its parts (glossary-line.js, about-line.js), and the glossary adds its
// order switch. All of it is progressive enhancement: without this file the
// list is a native <details> that still reaches every part, and the part's
// name and ‹ › stay hidden.
//
// The line's hooks: [data-line-list], the <details> whose <summary> is the
// page's name; [data-line-target] on each row, the id of its part's heading;
// [data-line-current] and [data-line-sep], the part in view and the slash
// before it; and [data-line-turn], holding [data-line-step="-1"] and
// [data-line-step="1"]. The page's Back to top is [data-line-top], a box
// holding its button (contents-line.css draws both).
//
// Motion: a step is scrollIntoView at the page's own behavior, so it scrolls
// as a link to the part does (smoothly, by global.css, unless the reader asks
// for reduced motion). A press in the line holds the header as it is while it
// does (header-return.js), so the line never moves from under the pointer.

/** Where a part counts as the one in view: its heading has reached the upper
 *  third of the window (under the line). */
export const IN_VIEW = 0.33;

/**
 * Which of a page's parts is in view: the last whose heading has reached the
 * upper third of the window, or -1 above the first. The rail's rule too
 * (contents-rail.js), so the line and the rail never name two.
 *
 * @param {Element[]} headings in the page's order
 * @param {Window} [win]
 */
export function partInView(headings, win = window) {
  const edge = win.innerHeight * IN_VIEW;
  let at = -1;
  headings.forEach((h, i) => {
    if (h.getBoundingClientRect().top <= edge) at = i;
  });
  return at;
}

/**
 * Wires one contents line.
 *
 * @param {{
 *   line: Element,
 *   headings: () => HTMLElement[],
 *   name: (heading: HTMLElement) => string,
 *   top?: Element | null,
 *   title?: HTMLElement | null,
 *   doc?: Document,
 *   win?: Window,
 * }} o
 *   `headings`: the parts' headings in the page's order, each carrying the id
 *   its row names, asked afresh each time (the glossary reorders its
 *   entries); `name`: what the line calls a part; `top`: the page's Back to
 *   top; `title`: where Back to top puts focus.
 * @returns {{ update: () => void }} redraws the line (after a reorder)
 */
export function contentsLine({ line, headings, name, top = null, title = null, doc = document, win = window }) {
  const menu = line.querySelector("[data-line-list]");
  const button = menu.querySelector("summary");
  const current = line.querySelector("[data-line-current]");
  const sep = line.querySelector("[data-line-sep]");
  const turn = line.querySelector("[data-line-turn]");
  const prev = turn.querySelector('[data-line-step="-1"]');
  const next = turn.querySelector('[data-line-step="1"]');

  // ---- the part in view ----
  let shown = -1;

  const update = () => {
    const list = headings();
    shown = partInView(list, win);
    const heading = shown >= 0 ? list[shown] : null;
    const words = heading ? name(heading) || "" : "";
    current.textContent = words;
    current.hidden = !words;
    sep.hidden = !words;
    for (const a of menu.querySelectorAll("[data-line-target]")) {
      if (heading && a.dataset.lineTarget === heading.id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
    prev.setAttribute("aria-disabled", String(shown <= 0));
    next.setAttribute("aria-disabled", String(shown >= list.length - 1));
  };

  let frame = 0;
  const schedule = () => {
    win.cancelAnimationFrame(frame);
    frame = win.requestAnimationFrame(update);
  };
  win.addEventListener("scroll", schedule, { passive: true });
  win.addEventListener("resize", schedule);

  // ---- ‹ › ----
  const goTo = (heading) => {
    heading.scrollIntoView({ block: "start" });
    win.history.replaceState(null, "", `#${heading.id}`);
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    update();
  };
  for (const b of [prev, next]) {
    b.addEventListener("click", () => {
      if (b.getAttribute("aria-disabled") === "true") return;
      const list = headings();
      const to = shown + Number(b.dataset.lineStep);
      if (list[to]) goTo(list[to]);
    });
  }

  // ---- the list: open and close ----
  const sync = () => button.setAttribute("aria-expanded", String(menu.open));
  menu.addEventListener("toggle", sync);
  sync();
  const close = (focus) => {
    if (!menu.open) return;
    menu.open = false;
    if (focus) button.focus();
  };
  doc.addEventListener("pointerdown", (e) => {
    if (menu.open && !menu.contains(e.target)) close(false);
  });
  menu.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    }
  });
  menu.addEventListener("focusout", (e) => {
    if (menu.open && e.relatedTarget && !menu.contains(e.relatedTarget)) close(false);
  });
  // A chosen part closes the list; the link itself does the jump.
  menu.addEventListener("click", (e) => {
    if (e.target.closest("[data-line-target]")) close(false);
  });

  // ---- turn the enhancements on ----
  turn.hidden = false;
  update();

  // ---- back to top ----
  if (top) {
    const first = () => headings()[0]?.getBoundingClientRect().top ?? 0;
    const sees = () => top.classList.toggle("is-visible", first() < 0);
    win.addEventListener("scroll", sees, { passive: true });
    sees();
    top.addEventListener("click", () => {
      win.scrollTo({ top: 0 });
      win.history.replaceState(null, "", win.location.pathname + win.location.search);
      // The button hides at the top, so focus goes to the page's title rather
      // than staying on a control no one can see.
      if (title) {
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
      }
    });
  }

  return { update };
}
