// src/scripts/home-terms.js
//
// Home's twelve terms (BVJ, 2026-12-05; SITE-FEATHERBOA-BUILD.md, Q487;
// src/pages/CLAUDE.md, "The front page"). The page draws them as one list
// that scrolls sideways, and this says how it moves:
//
// - On a computer, where three stand across (820px and up, and three of the
//   pairs' columns fit), they are four sets of three. The row moves on to
//   the next set every ten seconds and starts over after the fourth, and
//   the current set's dot is drawn wide and fills as its time runs: the
//   fill is the clock, so when it is full the row moves on.
// - It moves only while it is on screen and the tab is shown, and it holds
//   (and its fill with it) while a pointer is moved over the row or the
//   keyboard is in it. Pause stops it and Play starts it again; a press on
//   a dot, or a sideways scroll, a press, or an arrow key on the row stops
//   it too, since the reader has taken it in hand. A wheel scrolling the
//   page down past it, or Tab through its links, doesn't.
// - With reduced motion it starts stopped, showing Play, and moves on at
//   once rather than gliding; if the reader plays it, the dot fills in four
//   steps.
// - Anywhere else (a phone, or a column too narrow for three at the reader's
//   text size) it is a row the reader swipes, one pair at a time, each on a
//   card, the one in view in the middle and the ones beside it peeking in,
//   smaller: a card grows into place as it comes to the middle and shrinks
//   back into a peek as it goes (BVJ, 2026-12-05; Q488). The first has a
//   peek on its right alone and the last on its left. It never moves by
//   itself, has no dots, and ends at the twelfth. With reduced motion the
//   cards keep their size.
//
// Without this script the list still scrolls sideways (home.css), three
// across from 820px, with nothing moving and no dots.

/** How long a set stands before the row moves on (BVJ: “maybe 10 seconds”). */
export const SET_MS = 10000;
/** The pairs in a set, on a computer. */
export const PER_SET = 3;
/** Where the terms stand three across, as home.css has it. */
export const WIDE = "(min-width: 820px)";
/** The keys that scroll a row sideways; Tab moves through its links. */
const KEYS = ["ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"];

/**
 * Starts Home's terms in `doc`, if it has them.
 * @param {Document} [doc]
 */
export function startHomeTerms(doc = document) {
  const box = /** @type {HTMLElement | null} */ (doc.querySelector("[data-home-terms]"));
  if (!box) return null;
  const win = doc.defaultView ?? window;
  const row = /** @type {HTMLElement} */ (box.querySelector("[data-home-terms-row]"));
  const probe = /** @type {HTMLElement} */ (box.querySelector("[data-home-terms-probe]"));
  const pause = /** @type {HTMLButtonElement} */ (box.querySelector("[data-home-terms-pause]"));
  const word = /** @type {HTMLElement} */ (box.querySelector("[data-home-terms-word]"));
  const dots = /** @type {HTMLButtonElement[]} */ ([...box.querySelectorAll("[data-home-terms-dot]")]);
  const sets = dots.length;
  const wide = win.matchMedia(WIDE);
  const still = win.matchMedia("(prefers-reduced-motion: reduce)");

  let mode = "";
  let set = 0;
  let stopped = still.matches;
  /** @type {Animation | null} */
  let clock = null;
  let inView = false;
  let pointed = false;
  let keyed = false;
  let moving = false;

  const isSets = () => mode === "sets";
  const gap = () => parseFloat(win.getComputedStyle(row).columnGap) || 0;
  const step = () => row.clientWidth + gap();

  /**
   * Three of the pairs' columns fit, as the grid's own rule puts three
   * across. The probe is three pairs' least width and the sets' two gaps,
   * and the section is the column (home.css), so the answer doesn't hang on
   * how the row is drawn now: the reader's row has a narrower gap and
   * reaches past the column.
   */
  const fits = () => box.clientWidth >= probe.offsetWidth;

  const cards = /** @type {HTMLElement[]} */ ([...row.children]);
  let frame = 0;

  /**
   * In the reader's row, how far each card is from the middle (`--peek`,
   * 0 there and 1 a card away or more), and the edge it keeps still while
   * smaller (`--peek-from`): the one nearest the middle, so the gap beside
   * the card in view holds (home.css draws the size; Q488). Cleared in sets
   * and with reduced motion. The list is the cards' offset parent in the
   * row (home.css), so their places are the row's own, whatever its scroll.
   */
  const peek = () => {
    frame = 0;
    const on = mode === "row" && !still.matches;
    const middle = row.scrollLeft + row.clientWidth / 2;
    const between = gap();
    for (const card of cards) {
      if (!on) {
        card.style.removeProperty("--peek");
        card.style.removeProperty("--peek-from");
        continue;
      }
      const away = (card.offsetLeft + card.offsetWidth / 2 - middle) / (card.offsetWidth + between || 1);
      card.style.setProperty("--peek", Math.min(1, Math.abs(away)).toFixed(3));
      card.style.setProperty("--peek-from", away > 0 ? "left center" : "right center");
    }
  };
  /** Once a frame at most, as the row scrolls. */
  const peekSoon = () => {
    if (!frame) frame = win.requestAnimationFrame ? win.requestAnimationFrame(peek) : (peek(), 0);
  };

  const show = () => {
    box.toggleAttribute("data-stopped", stopped);
    word.textContent = stopped ? "Play" : "Pause";
    dots.forEach((dot, i) => (i === set ? dot.setAttribute("aria-current", "true") : dot.removeAttribute("aria-current")));
  };

  /** Runs the clock while the row may move, and holds it otherwise. */
  const arm = () => {
    if (!clock) return;
    const free = isSets() && !stopped && inView && !pointed && !keyed && !doc.hidden;
    if (free) clock.play();
    else clock.pause();
  };

  /** A new clock for the set showing, drawn on its dot's fill. */
  const wind = () => {
    clock?.cancel();
    clock = null;
    if (!isSets() || stopped) return;
    const fill = dots[set]?.querySelector("i");
    if (!fill?.animate) return;
    // A clock, not a movement: ten seconds, at an even pace, or in four
    // steps with reduced motion. Its own animation, so global.css's
    // reduced-motion rule doesn't end it at once.
    const own = fill.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], {
      duration: SET_MS,
      easing: still.matches ? "steps(4, end)" : "linear",
      fill: "forwards",
    });
    clock = own;
    own.finished.then(
      () => {
        if (clock === own) go(set + 1);
      },
      () => {},
    );
    arm();
  };

  /** Shows set `i` (the fourth's next is the first). */
  const go = (i) => {
    set = (i + sets) % sets;
    moving = true;
    row.scrollTo({ left: set * step(), behavior: still.matches ? "instant" : "smooth" });
    show();
    wind();
  };

  const stop = () => {
    stopped = true;
    clock?.cancel();
    clock = null;
    show();
  };

  /** Sets where three fit on a computer; the reader's row anywhere else. */
  const measure = () => {
    const next = wide.matches && fits() ? "sets" : "row";
    if (next === mode) return peekSoon();
    mode = next;
    box.dataset.mode = mode;
    set = 0;
    row.scrollTo({ left: 0, behavior: "instant" });
    show();
    wind();
    peek();
  };

  pause.addEventListener("click", () => {
    stopped = !stopped;
    show();
    wind();
  });
  dots.forEach((dot, i) =>
    dot.addEventListener("click", () => {
      stop();
      go(i);
    }),
  );

  // The reader's own hand on the row stops it.
  row.addEventListener(
    "wheel",
    (e) => {
      if (isSets() && Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop();
    },
    { passive: true },
  );
  row.addEventListener("pointerdown", () => isSets() && stop(), { passive: true });
  row.addEventListener("keydown", (e) => {
    if (isSets() && KEYS.includes(e.key)) stop();
  });

  // Held while a pointer is moved over the row, not when the page scrolls
  // the row under one at rest; and while the keyboard is in it.
  row.addEventListener("pointermove", (e) => {
    if (pointed || !(e.movementX || e.movementY)) return;
    pointed = true;
    arm();
  });
  row.addEventListener("pointerleave", () => {
    pointed = false;
    arm();
  });
  row.addEventListener("focusin", (e) => {
    const at = /** @type {Element} */ (e.target);
    keyed = typeof at.matches === "function" && at.matches(":focus-visible");
    arm();
  });
  row.addEventListener("focusout", (e) => {
    if (row.contains(/** @type {Node | null} */ (e.relatedTarget))) return;
    keyed = false;
    arm();
  });

  // The cards grow and shrink as the reader's row scrolls, and the dot
  // follows the row of sets when the reader scrolls it.
  row.addEventListener(
    "scroll",
    () => {
      if (mode === "row") peekSoon();
      if (!isSets() || moving) return;
      const at = Math.max(0, Math.min(sets - 1, Math.round(row.scrollLeft / step())));
      if (at === set) return;
      set = at;
      show();
    },
    { passive: true },
  );
  row.addEventListener("scrollend", () => {
    moving = false;
  });

  if ("IntersectionObserver" in win) {
    new win.IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        arm();
      },
      { threshold: 0.6 },
    ).observe(row);
  } else {
    inView = true;
  }
  doc.addEventListener("visibilitychange", arm);
  wide.addEventListener?.("change", measure);
  still.addEventListener?.("change", peek);
  // The Display tray's sizes and faces change the pairs' columns, not the window.
  if ("ResizeObserver" in win) new win.ResizeObserver(measure).observe(probe);
  if ("ResizeObserver" in win) new win.ResizeObserver(measure).observe(row);

  measure();
  return {
    get mode() {
      return mode;
    },
    get set() {
      return set;
    },
    get stopped() {
      return stopped;
    },
    get clock() {
      return clock;
    },
    go,
    stop,
  };
}
