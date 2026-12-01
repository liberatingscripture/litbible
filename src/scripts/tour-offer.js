// src/scripts/tour-offer.js
//
// The front door's "Take the tour" (SITE-FEATHERBOA.md, "Nothing interrupts
// the reader"; NX-22, FR-13): Home's Study panel and the header's Study menu
// offer the notebook tour on John 3 to a first-time visitor, each drawn
// hidden with [data-tour-offer]. Both show only with the Study preview on a
// computer (home.css and header.css gate them on html[data-desk]), and this
// script does nothing otherwise. The rule for "first-time" is the Notebook
// panel's (`startHereShown`, desk-first-use.mjs): the tour stands until any
// step is seen or the reader says "I know my way around." Shared code never
// imports the desk statically, so the rule is loaded by a dynamic import,
// and only when the preview is on. The header loads this on every page.
const offers = document.querySelectorAll("[data-tour-offer]");

if (offers.length && document.documentElement.dataset.desk === "on") {
  import("../lib/desk-first-use.mjs")
    .then(({ startHereShown, TOUR_KEY }) => {
      let raw = null;
      try {
        raw = localStorage.getItem(TOUR_KEY);
      } catch {
        /* no storage: the same as a first visit */
      }
      if (startHereShown(raw)) for (const offer of offers) offer.hidden = false;
    })
    .catch(() => {});
}
