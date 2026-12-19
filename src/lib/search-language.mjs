// src/lib/search-language.mjs
//
// English or the Greek: which of the two a search is in (BVJ, 2026-12-01: "We
// need to do something to make it obvious that there's another search mode
// available for Greek."). The Greek is a mode, not a kind of result: it has
// results, commands, and "Build a search…" of its own, and one query is never
// searched in both (BVJ, 2026-10-13). So it is chosen under the field, in the
// kit's outlined row of two (kit.css, .kit-segments), where a reader meets it
// with every search, and only where the Greek is searched at all
// (search-core.js, greekSearchEnabled).
//
// Each place that searches has its own row: SearchBar.astro draws the tray's,
// which /search's script moves under the page's field, and Study's Search tab
// draws its own (desk/search-pane.js). This file holds the row's words and
// what it does: one value, one Tab stop, and the arrows, Home, and End choose
// as they move, as the Display tray's rows do.

/** The row's name, for a screen reader: "Search in, English, Greek". */
export const SEARCH_IN = "Search in";

/** The two, in their order. */
export const LANGUAGES = Object.freeze([
  Object.freeze({ id: "english", label: "English" }),
  Object.freeze({ id: "greek", label: "Greek" }),
]);

/**
 * What choosing "English" does while the query can only be Greek: it clears
 * the field (E284, BVJ 2026-12-08: "instead of disabling the English toggle
 * when a Greek word is in the search box, clicking English should clear the
 * search box"). Said to a screen reader as English's description; the eye
 * sees the Greek chosen and the Greek in the box.
 */
export const GREEK_ONLY_REASON =
  "Choosing English clears the search: Greek letters, Strong’s numbers, and search commands are searched in the Greek only.";

/**
 * Makes a drawn row work: a role="radiogroup" of role="radio" buttons, each
 * with its `data-language`. `onPick(id, { clear })` is told a choice the
 * reader made that isn't the one chosen; the row itself changes only when
 * `set` says what a search is in, so it always shows what is being searched.
 * While the query can only be Greek (`set`'s `greekOnly`), English is still a
 * choice, and choosing it asks the caller to clear the field (`clear: true`,
 * E284); there an arrow key only moves to it, so clearing is always a press
 * (a click, Space, or Enter). `reasonEl` (with an id) holds the words that
 * describe English then; it stays hidden.
 *
 * @param {HTMLElement} group
 * @param {{ onPick: (id: string, how: { clear: boolean }) => void, reasonEl?: HTMLElement | null }} options
 * @returns {{ set: (state: { greek: boolean, greekOnly?: boolean }) => void }}
 *   `greekOnly` is a query that can only be Greek.
 */
export function languageSwitch(group, { onPick, reasonEl = null }) {
  const radios = [...group.querySelectorAll("[data-language]")];
  let current = LANGUAGES[0].id;
  let greekOnly = false;
  const clears = (radio) => greekOnly && radio.dataset.language === "english";
  const pick = (radio) => {
    if (radio.dataset.language !== current) onPick(radio.dataset.language, { clear: clears(radio) });
  };
  for (const radio of radios) radio.addEventListener("click", () => pick(radio));
  group.addEventListener("keydown", (e) => {
    const at = radios.indexOf(group.ownerDocument.activeElement);
    if (at < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const to = step ? at + step : { Home: 0, End: radios.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = radios[(to + radios.length) % radios.length];
    for (const radio of radios) radio.tabIndex = radio === next ? 0 : -1;
    next.focus();
    // Moving onto a choice that would clear the field doesn't press it.
    if (!clears(next)) pick(next);
  });
  return {
    set({ greek, greekOnly: only = false }) {
      current = greek ? "greek" : "english";
      greekOnly = Boolean(greek && only);
      for (const radio of radios) {
        const on = radio.dataset.language === current;
        radio.setAttribute("aria-checked", String(on));
        // The stop stays where focus is, if it is in the row.
        if (!group.contains(group.ownerDocument.activeElement)) radio.tabIndex = on ? 0 : -1;
        radio.removeAttribute("aria-disabled");
        if (clears(radio) && reasonEl?.id) radio.setAttribute("aria-describedby", reasonEl.id);
        else radio.removeAttribute("aria-describedby");
      }
      if (!reasonEl) return;
      reasonEl.textContent = greekOnly ? GREEK_ONLY_REASON : "";
      reasonEl.hidden = true;
    },
  };
}
