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

/** Why "English" is unavailable while the query can only be Greek (Q77). */
export const GREEK_ONLY_REASON = "Greek letters, Strong’s numbers, and search commands are searched in the Greek only.";

/**
 * Makes a drawn row work: a role="radiogroup" of role="radio" buttons, each
 * with its `data-language`. `onPick(id)` is told a choice the reader made that
 * isn't the one chosen; the row itself changes only when `set` says what a
 * search is in, so it always shows what is being searched. `reasonEl` (with an
 * id) is the line that says why "English" is unavailable.
 *
 * @param {HTMLElement} group
 * @param {{ onPick: (id: string) => void, reasonEl?: HTMLElement | null }} options
 * @returns {{ set: (state: { greek: boolean, greekOnly?: boolean }) => void }}
 *   `greekOnly` is a query that can only be Greek.
 */
export function languageSwitch(group, { onPick, reasonEl = null }) {
  const radios = [...group.querySelectorAll("[data-language]")];
  let current = LANGUAGES[0].id;
  const unavailable = (radio) => radio.getAttribute("aria-disabled") === "true";
  const pick = (radio) => {
    if (!unavailable(radio) && radio.dataset.language !== current) onPick(radio.dataset.language);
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
    // An unavailable choice keeps its stop, so a screen reader can hear why.
    for (const radio of radios) radio.tabIndex = radio === next ? 0 : -1;
    next.focus();
    pick(next);
  });
  return {
    set({ greek, greekOnly = false }) {
      current = greek ? "greek" : "english";
      const off = Boolean(greek && greekOnly);
      for (const radio of radios) {
        const on = radio.dataset.language === current;
        radio.setAttribute("aria-checked", String(on));
        // The stop stays where focus is, if it is in the row.
        if (!group.contains(group.ownerDocument.activeElement)) radio.tabIndex = on ? 0 : -1;
        if (off && !on) {
          radio.setAttribute("aria-disabled", "true");
          if (reasonEl?.id) radio.setAttribute("aria-describedby", reasonEl.id);
        } else {
          radio.removeAttribute("aria-disabled");
          radio.removeAttribute("aria-describedby");
        }
      }
      if (!reasonEl) return;
      reasonEl.textContent = off ? GREEK_ONLY_REASON : "";
      reasonEl.hidden = !off;
    },
  };
}
