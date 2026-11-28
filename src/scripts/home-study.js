// Home's Study panel offers "Take the tour" to a first-time visitor
// (SITE-FEATHERBOA.md, "Nothing interrupts the reader"; FR-13). The panel
// itself shows only with the Study preview on a computer (home.css gates it on
// html[data-desk="on"]); this script does nothing otherwise. The rule for
// "first-time" is the Notebook panel's (`startHereShown`, desk-first-use.mjs):
// the tour stands until any step is seen or the reader says "I know my way
// around." Shared code never imports the desk statically, so the rule is
// loaded by a dynamic import, and only when the preview is on.
const tour = document.querySelector("[data-home-tour]");

if (tour && document.documentElement.dataset.desk === "on") {
  import("../lib/desk-first-use.mjs")
    .then(({ startHereShown, TOUR_KEY }) => {
      let raw = null;
      try {
        raw = localStorage.getItem(TOUR_KEY);
      } catch {
        /* no storage: the same as a first visit */
      }
      if (startHereShown(raw)) tour.hidden = false;
    })
    .catch(() => {});
}
