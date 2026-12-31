// src/scripts/home-terms.js
//
// Home's twelve terms (BVJ, 2026-12-05; SITE-FEATHERBOA-BUILD.md, Q487;
// src/pages/CLAUDE.md, "The front page"). The page draws them as one list
// that scrolls sideways, and this says how it moves:
//
// - On a computer, where three stand across (a window 820px and up, wider
//   than it is tall, and three of the pairs' columns fit), they are four
//   sets of three; on a tablet held upright, or wherever two fit from 700px
//   but three don't, six sets of two (BVJ, 2026-12-05: “Maybe tablets
//   should show two at a time in portrait or three in landscape”; Q489).
//   The row moves on to the next set every ten seconds and starts over
//   after the last, and the current set's dot is drawn wide and fills as
//   its time runs: the fill is the clock, so when it is full the row moves
//   on.
// - It moves only while it is on screen and the tab is shown, and it holds
//   (and its fill with it) while a pointer is moved over the row or the
//   keyboard is in it. Pause stops it and Play starts it again; a press on
//   a dot, or a sideways scroll, a press, or an arrow key on the row stops
//   it too, since the reader has taken it in hand. A wheel scrolling the
//   page down past it, or Tab through its links, doesn't.
// - With reduced motion it starts stopped, showing Play, and moves on at
//   once rather than gliding; if the reader plays it, the dot fills in four
//   steps.
// - Anywhere else (a phone, or a column too narrow for two at the reader's
//   text size) it is a row the reader swipes, one pair at a time, each on a
//   card, the one in view in the middle and lifted, and the ones beside it
//   peeking in, smaller: a card grows into place and lifts as it comes to
//   the middle and shrinks back into a peek as it goes (BVJ, 2026-12-05;
//   Q488). The first has a peek on its right alone and the last on its
//   left. It never moves by itself, has no dots, and ends at the twelfth.
//   With reduced motion the cards keep their size (home.css).
//
// Without this script the list still scrolls sideways (home.css), two
// across from 700px and three from 820px held sideways, with nothing moving
// and no dots.

/** How long a set stands before the row moves on (BVJ: “maybe 10 seconds”). */
export const SET_MS = 10000;
/** The most pairs in a set, on a computer. */
export const PER_SET = 3;
/** Where the terms may stand three across, as home.css has it. */
export const THREE = "(min-width: 820px) and (orientation: landscape)";
/** Where they may stand two across, as home.css has it. */
export const TWO = "(min-width: 700px)";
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
  const three = win.matchMedia(THREE);
  const two = win.matchMedia(TWO);
  const still = win.matchMedia("(prefers-reduced-motion: reduce)");

  let mode = "";
  /** How many stand across: 1 in the reader's row. */
  let across = 0;
  let sets = dots.length;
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

  const cards = /** @type {HTMLElement[]} */ ([...row.children]);

  /**
   * `n` of the pairs' columns fit, as the grid's own rule puts them across.
   * The probe is one pair's least width and the sets' gap before it, and the
   * section is the column (home.css), so the answer doesn't hang on how the
   * row is drawn now: the reader's row has a narrower gap and reaches past
   * the column.
   */
  const fits = (n) => {
    const between = parseFloat(win.getComputedStyle(probe).paddingInlineStart) || 0;
    return box.clientWidth + between >= n * probe.offsetWidth;
  };
  let frame = 0;

  /**
   * In the reader's row, how far each card is from the middle (`--peek`,
   * 0 there and 1 a card away or more), and the edge it keeps still while
   * smaller (`--peek-from`): the one nearest the middle, so the gap beside
   * the card in view holds (home.css draws the size and the lift, and holds
   * the size with reduced motion; Q488). Cleared in sets. The list is the
   * cards' offset parent in the row (home.css), so their places are the
   * row's own, whatever its scroll.
   */
  const peek = () => {
    frame = 0;
    const on = mode === "row";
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

  /** Each set's dot, and its name, for sets of `across`; the rest hidden. */
  const label = () => {
    dots.forEach((dot, i) => {
      dot.hidden = i >= sets;
      const first = i * across + 1;
      dot.setAttribute("aria-label", across === 2 ? `Words ${first} and ${first + 1}` : `Words ${first} to ${first + across - 1}`);
    });
  };

  /** Sets of three or two where they fit; the reader's row anywhere else. */
  const measure = () => {
    const next = three.matches && fits(3) ? 3 : two.matches && fits(2) ? 2 : 1;
    if (next === across) return peekSoon();
    across = next;
    mode = across > 1 ? "sets" : "row";
    box.dataset.mode = mode;
    if (mode === "sets") {
      box.dataset.across = String(across);
      sets = Math.ceil(cards.length / across);
      label();
    } else {
      delete box.dataset.across;
    }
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
  three.addEventListener?.("change", measure);
  two.addEventListener?.("change", measure);
  // The Display tray's sizes and faces change the pairs' columns, not the window.
  if ("ResizeObserver" in win) new win.ResizeObserver(measure).observe(probe);
  if ("ResizeObserver" in win) new win.ResizeObserver(measure).observe(row);

  measure();
  return {
    get mode() {
      return mode;
    },
    get across() {
      return across;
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
