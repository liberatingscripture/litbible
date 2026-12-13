// src/scripts/desk/verse-labels.js
//
// A Chapter View verse number (and, on /desk, a LIT pane's; 3g) names the
// reader's notes and highlights on its verse (STUDY-DESK.md, "Still open":
// "How a screen reader learns a verse has notes"; the highlights came in
// phase 1c). The rules are in
// src/lib/desk-verse.mjs; this file reads the notebook and sets the label.
//
// chapter-tools.js makes each verse number a button and gives it the plain
// name "Verse 1". While the desk is on, this overrides that name with
// "Verse 1, 1 note of mine", "Verse 1, highlighted yellow" or both, colours
// first; a bookmarked verse is "Verse 28, bookmarked" (BA22), leading the
// rest. The notes and highlights themselves sit outside the scripture's
// reading order (audit C24), so someone reading the verse would never come
// across them; the verse number, already the keyboard's way into each verse,
// is where a screen reader hears that a verse has them, and the verse menu
// lists them.
//
// A mark whose wording has changed (change-notice.js) is counted on each of
// its verses too, and verseLabel says so ("…, 1 changed since I marked it"):
// this is the one place a screen reader meets a waiting notice in reading
// order, since the flags sit outside the scripture. A mark that is lost isn't
// on the page to be met, so it adds nothing here (the Notebook's lists name
// it).
//
// It adds no text to the scripture: the only thing it touches is an attribute.
// Each kind counts only while the reader is showing it: notes while "Notes in the margin"
// is on, highlights while "My highlights" is on, bookmarks while "My bookmarks"
// is on (all three are turned off by "Hide my marks"). A verse goes back to the
// plain "Verse N" for whatever is hidden, so nothing on the page mentions what
// the reader chose not to see.

import { verseCount } from "../../data/verse-counts.js";
import { forChapter, MOVE_KIND, NO_CHAPTER_KINDS } from "../../lib/desk-store-core.mjs";
import { FOLLOW_CHANGED, restingId } from "./bookmark-follow.js";
import { bookmarkedVerses, highlightColors, noteCounts, savedVerses, verseLabel } from "../../lib/desk-verse.mjs";
import { noticesFor } from "./change-notice.js";
import { SETTINGS_EVENT, getSetting } from "./note-settings.js";
import { highlightsShownIn } from "./lit-marks.js";
import { watchLitRecords } from "./lit-records.js";
import { pageChapter, pageTextBox, readsOnPage } from "./page.js";

/**
 * @param {{ store: object }} options
 * @returns {{ refresh(): void } | null} Null off a Chapter View chapter and
 *   /desk.
 */
export function createVerseLabels({ store }) {
  if (!store) return null;
  // /desk's LIT panes (3g), and a chapter's page that reads on (read-on.js):
  // each chapter they show, from its own records.
  const onDesk = Boolean(document.querySelector("[data-desk-page]"));
  if (onDesk || readsOnPage()) {
    let entries = [];
    // Each pane's own "Show" says whether its text carries highlights (E108);
    // on the reading page, the page's switch.
    const lights = (box) => (box.closest(".desk-lit") ? highlightsShownIn(box) : getSetting("highlights") === "on");
    const applyAll = () => {
      for (const { box, records } of entries) label(box, records, lights(box));
    };
    const watch = watchLitRecords({
      store,
      onChange: (now) => {
        entries = now;
        applyAll();
      },
    });
    document.addEventListener(SETTINGS_EVENT, applyAll);
    // A follow starting or stopping changes which bookmark rests on a verse.
    if (!onDesk) window.addEventListener(FOLLOW_CHANGED, watch.refresh);
    return { refresh: watch.refresh };
  }

  const here = pageChapter();
  const textBox = pageTextBox();
  if (!here || !textBox) return null;

  let records = []; // this chapter's live records
  const apply = () => label(textBox, records, getSetting("highlights") === "on");

  /** Read the notebook again, then relabel. */
  async function refresh() {
    records = forChapter(await store.byChapter(here.bookKey, here.chapter), here.bookKey, here.chapter);
    apply();
  }

  // Not a place, a sheet (autosaved every few hundred milliseconds), or a bookmark moving as the reader reads (MOVE_KIND): it writes every few seconds (BA107; NB8-1).
  store.subscribe(refresh, { except: [...NO_CHAPTER_KINDS, MOVE_KIND] });
  window.addEventListener(FOLLOW_CHANGED, refresh);
  document.addEventListener(SETTINGS_EVENT, apply);
  refresh();

  return { refresh };
}

/**
 * The last verse a record is counted on: its end, but no further than its
 * chapter goes. A record is valid with any end at or past its start, and a
 * range of twenty million verses (a hand-edited copy, a crafted backup) would
 * otherwise hold the page in this loop on every change (GF8c-1).
 */
export function lastCounted(r) {
  const end = Number.isInteger(r.endVerse) ? Math.max(r.verse, r.endVerse) : r.verse;
  const chapterEnd = verseCount(r.bookKey, r.chapter);
  return chapterEnd > 0 ? Math.max(r.verse, Math.min(end, chapterEnd)) : r.verse;
}

/**
 * How many of the marks being shown carry a change notice, on each verse
 * they cover: notes while "Notes in the margin" is on, highlights while "My
 * highlights" is (`lights`). A lost mark isn't counted. A note on a footnote (M11) is
 * about the footnote, not the verse (noteCounts leaves it out too), so its
 * notice is not counted here either.
 */
function noticeCounts(records, lights) {
  const shown = records.filter(
    (r) =>
      (r.kind === "note" && getSetting("notes") === "on") ||
      (r.kind === "highlight" && lights),
  );
  const counts = new Map();
  for (const [id, notice] of noticesFor(shown)) {
    if (notice.kind === "lost") continue;
    const r = shown.find((x) => x.id === id);
    if (!Number.isInteger(r?.verse)) continue;
    for (let v = r.verse, last = lastCounted(r); v <= last; v++) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return counts;
}

/**
 * Set every verse number's name in `textBox` from its chapter's records and the "Notes in the margin" and "My highlights" switches.
 * `lights`: whether this text shows highlights (the page's switch, or on /desk the pane's own).
 */
function label(textBox, records, lights) {
  const counts = getSetting("notes") === "on" ? noteCounts(records) : new Map();
  const colors = lights ? highlightColors(records) : new Map();
  const marked = getSetting("bookmarks") === "on" ? bookmarkedVerses(records, { except: restingId() }) : new Set();
  // A saved passage shows with the bookmarks (E324), so the same switch names it.
  const saved = getSetting("bookmarks") === "on" ? savedVerses(records) : new Set();
  const changed = noticeCounts(records, lights);
  for (const sup of textBox.querySelectorAll("sup.vn")) {
    // chapter-tools.js makes it a button at init; one it hasn't reached yet
    // is left for it, and picked up on the next refresh.
    if (sup.getAttribute("role") !== "button") continue;
    const verse = parseInt(sup.textContent, 10);
    if (!Number.isFinite(verse)) continue;
    const label = verseLabel(verse, counts.get(verse) ?? 0, colors.get(verse) ?? [], changed.get(verse) ?? 0, marked.has(verse), saved.has(verse));
    if (sup.getAttribute("aria-label") !== label) sup.setAttribute("aria-label", label);
  }
}
