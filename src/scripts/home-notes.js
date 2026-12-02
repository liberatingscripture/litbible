// src/scripts/home-notes.js
//
// Home's John 1:1–5: where the card stands beside the text, a footnote letter
// shows its own note there (BDR's E245; BVJ, 2026-12-01). Every note the
// passage's letters name is drawn at build (src/pages/index.astro), the first
// one showing, so this only swaps which.
//
// The letter stays a link to its note on the chapter's page, and that is
// where it goes everywhere else: the card under the text (a narrow window),
// a click that asks for a new tab or window, and a browser without this
// script. Home loads none of the Read page's tools (src/pages/CLAUDE.md, "The
// front page"), so this is its own.
//
// Focus goes to the note, as it goes to a footnote's card on the Read page
// (margin-footnote.js), so a screen reader reads it out; Escape in the card
// goes back to the letter.

/** Whether the card stands beside the text, going by where the two are drawn. */
export function cardBeside(text, cards) {
  return cards.getBoundingClientRect().left >= text.getBoundingClientRect().right;
}

/** Where the header and the line under it end while they show, in window px. */
function barsEnd(doc) {
  const css = getComputedStyle(doc.documentElement);
  const px = (name) => parseFloat(css.getPropertyValue(name)) || 0;
  return px("--header-shown") + px("--stuck-line");
}

/**
 * Start it on a page's passage (`[data-home-passage]`), if it has one.
 *
 * @param {Document} [doc]
 */
export function initHomeNotes(doc = document) {
  const passage = doc.querySelector("[data-home-passage]");
  const text = passage?.querySelector(".home-passage__text");
  const cards = passage?.querySelector("[data-home-notes]");
  if (!text || !cards) return;
  /** The letter whose note was asked for last: where Escape goes. */
  let opener = null;

  const show = (card) => {
    for (const other of cards.querySelectorAll("[data-home-note]")) other.hidden = other !== card;
    const body = card.querySelector(".home-fn__body");
    body.scrollTop = 0;
    body.focus({ preventScroll: true });
    // A note as tall as the passage starts level with its first line, which
    // may be above the window by the time a later letter is pressed. A
    // shorter one keeps itself in sight (home.css).
    if (card.getBoundingClientRect().top >= barsEnd(doc)) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    card.scrollIntoView({ block: "start", behavior: still ? "instant" : "smooth" });
  };

  text.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const letter = e.target.closest?.(".fn-ref a");
    const id = letter?.getAttribute("href")?.split("#")[1];
    const card = id ? cards.querySelector(`[data-home-note="${id}"]`) : null;
    if (!card || !cardBeside(text, cards)) return;
    e.preventDefault();
    opener = letter;
    show(card);
  });

  cards.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && opener?.isConnected) opener.focus();
  });
}
