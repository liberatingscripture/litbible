// src/scripts/desk/highlights.js
//
// The reader's highlights, drawn on a chapter's page and every chapter it
// reads on into (read-on.js), or on /desk's LIT panes (STUDY-DESK.md,
// highlights; 3g). Four colours, one CSS Custom
// Highlight per colour (`desk-hl-yellow` and the rest; their look is in
// desk.css), so the scripture's text and markup are never touched: Copy text,
// the handout and the anchor reader all read the verses off the page, and a
// highlight adds nothing to them. A record carrying a colour this file
// doesn't know is left out of the drawing and never changed.
//
// Making, merging and removing highlights is not here (actions.js and
// src/lib/desk-highlights.mjs); this file only reads the notebook and paints
// what it finds. Where each highlight goes is worked out from its quote
// against today's text, the same way a note's words are (placeRecord), and a
// highlight whose words are gone is simply not painted.
//
// It draws again whenever the page's text changes, not only when the notebook
// does. Other scripts re-wrap the scripture's text nodes after load (the term
// lens wraps every key term in a span), and a Range made before that can end
// up pointing at nodes that have since been split or replaced. So the chapter
// is read fresh on every drawing, never kept: the map from a character to its
// text node (desk-anchor-dom.mjs) is only true until the next DOM change.
// Drawings are coalesced into one per frame, so a burst of changes costs one.

import { offsetsToRange, pageAnchorText } from "../../lib/desk-anchor-dom.mjs";
import { COLORS, placeRecord } from "../../lib/desk-records.mjs";
import { forChapter, MOVE_KIND, NO_CHAPTER_KINDS } from "../../lib/desk-store-core.mjs";
import { SETTINGS_EVENT, getSetting, highlightSetting, highlightsSupported } from "./note-settings.js";
import { highlightsShownIn } from "./lit-marks.js";
import { watchLitRecords } from "./lit-records.js";
import { chapterTextFor, pageChapter, pageTextBox, readsOnPage } from "./page.js";

const nameOf = (color) => `desk-hl-${color}`;
// The one highlight whose entry in the Notebook is pointed at (row-point.js;
// E334), drawn once more over itself in its own color.
const pointedNameOf = (color) => `desk-hl-pointed-${color}`;
// The words of a note pointed at there. A chapter's page has its margin to
// shade them (notes-margin.js, the same name); Study has none, so it is here.
const NOTE_WORDS = "desk-note-words";

/**
 * @param {{ store: object }} options
 * @returns {{ refresh(): void, point(id: string | null): void } | null} `point`
 *   draws one highlight stronger, or none for null, whether or not highlights
 *   are shown, and in Study shades a note's words too; null where the page has no highlights
 *   to draw (not a chapter's page or /study, or a browser
 *   without the CSS Custom Highlight API)
 */
export function createHighlights({ store }) {
  if (!store || !highlightsSupported()) return null;
  // Many chapters: /desk's panes, and a chapter's page that reads on.
  if (document.querySelector("[data-desk-page]") || readsOnPage()) return deskHighlights(store);
  const study = pageChapter();
  if (!study) return null;
  const textBox = pageTextBox();
  if (!textBox) return null;

  let records = []; // this page's highlight records
  let loading = 0;

  /* ── Reading the notebook ─────────────────────────────────────────── */

  async function load() {
    const mine = ++loading;
    const found = forChapter(await store.byChapter(study.bookKey, study.chapter), study.bookKey, study.chapter);
    if (mine !== loading) return; // a newer read has overtaken this one
    records = found.filter((r) => r.kind === "highlight");
    schedule();
  }

  /* ── Drawing ─────────────────────────────────────────────────────── */

  let frame = 0;
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }

  function drawn(shown) {
    const texts = new Map(); // chapter -> its text, read once for this drawing and dropped
    return shown.map((r) => {
      if (!texts.has(r.chapter)) texts.set(r.chapter, chapterTextFor(r.bookKey, r.chapter));
      return { text: texts.get(r.chapter), record: r };
    });
  }

  const pointing = createPointing((id) => drawn(records.filter((r) => r.id === id)));

  function draw() {
    pointing.draw();
    // This view's own switch (note-settings.js).
    if (getSetting(highlightSetting()) !== "on") {
      clear();
      return;
    }
    paint(drawn(records));
  }

  /* ── Keeping up with the page ────────────────────────────────────── */

  // Not a place, a sheet (autosaved every few hundred milliseconds), or a bookmark moving as the reader reads (MOVE_KIND): it writes every few seconds (BA107; NB8-1).
  store.subscribe(load, { except: [...NO_CHAPTER_KINDS, MOVE_KIND] });
  document.addEventListener(SETTINGS_EVENT, schedule);
  new MutationObserver(schedule).observe(textBox, { childList: true, subtree: true, characterData: true });
  load();

  return { refresh: schedule, point: pointing.point };
}

/**
 * /desk's LIT panes (3g): every chapter they show, in every pane showing it,
 * read through lit-records.js. Each pane's own "Show" decides whether its
 * text carries them (E108; lit-marks.js), so one pane can show a chapter's
 * highlights beside another that doesn't; "Hide my marks" hides them in all.
 */
function deskHighlights(store) {
  let entries = [];
  const inStudy = Boolean(document.querySelector("[data-desk-page]"));
  const pointing = createPointing(
    (id) =>
      entries.flatMap(({ box, records }) => {
        const record = records.find((r) => r.id === id && (r.kind === "highlight" || (inStudy && r.kind === "note")));
        return record ? [{ text: pageAnchorText(box.children), record }] : [];
      }),
    { notes: inStudy },
  );
  const draw = () => {
    pointing.draw();
    paint(
      entries.flatMap(({ box, records }) => {
        const mine = records.filter((r) => r.kind === "highlight");
        if (!mine.length || !shownIn(box)) return [];
        const text = pageAnchorText(box.children); // read fresh, once per box per drawing
        return mine.map((record) => ({ text, record }));
      }),
    );
  };
  const watch = watchLitRecords({
    store,
    onChange: (now) => {
      entries = now;
      draw();
    },
  });
  document.addEventListener(SETTINGS_EVENT, draw);
  return { refresh: watch.refresh, point: pointing.point };
}

/**
 * Whether a text shows highlights: a LIT pane by its own "Show" (E108), and
 * the reading page's chapters by the page's switch.
 */
function shownIn(box) {
  return box.closest(".desk-lit") ? highlightsShownIn(box) : getSetting(highlightSetting()) === "on";
}

function clear() {
  for (const color of COLORS) CSS.highlights.delete(nameOf(color));
}

/**
 * The highlight pointed at in the Notebook. `itemsOf(id)` gives its { text,
 * record } in each chapter box that shows it, read fresh, as paint's are; the
 * page's drawing draws it again too, so it keeps up with a re-wrapped text and
 * goes with a highlight removed under the pointer. With `notes`, a note among
 * them has its words shaded.
 */
function createPointing(itemsOf, { notes = false } = {}) {
  let pointed = null;
  const draw = () => {
    const items = pointed ? itemsOf(pointed) : [];
    paint(items.filter(({ record }) => record.kind === "highlight"), { name: pointedNameOf, priority: 0 });
    if (!notes) return;
    const words = items.filter(({ record }) => record.kind === "note").map(rangeOf).filter(Boolean);
    if (words.length) CSS.highlights.set(NOTE_WORDS, new Highlight(...words));
    else CSS.highlights.delete(NOTE_WORDS);
  };
  return {
    draw,
    point(id) {
      if (id === pointed) return;
      pointed = id;
      draw();
    },
  };
}

/** Where a record's words are in the chapter's text it is drawn in, as a Range; null where they aren't. */
function rangeOf({ text, record }) {
  if (!text) return null; // a chapter this page doesn't show
  try {
    const at = placeRecord(text, record);
    if (at.status === "lost" || at.start == null) return null;
    const pts = offsetsToRange(text, at.start, at.end);
    if (!pts) return null;
    const range = document.createRange();
    range.setStart(pts.startContainer, pts.startOffset);
    range.setEnd(pts.endContainer, pts.endOffset);
    return range.collapsed ? null : range;
  } catch (_) {
    // One record that can't be placed (a bad quote from somewhere else)
    // mustn't take the others with it.
    return null;
  }
}

/**
 * Paint highlights: each { text, record } is a highlight record and the anchor
 * text of the chapter it is drawn in (null where the page doesn't show it).
 * One CSS Custom Highlight per colour holds every range of that colour.
 * `priority` is under the cues that come and go (the selected verse, a note's
 * words while it is hovered), which would otherwise tie with it.
 */
function paint(items, { name = nameOf, priority = -1 } = {}) {
  const byColor = new Map();
  for (const item of items) {
    const { color } = item.record;
    const range = COLORS.includes(color) ? rangeOf(item) : null;
    if (!range) continue;
    if (!byColor.has(color)) byColor.set(color, []);
    byColor.get(color).push(range);
  }
  for (const color of COLORS) {
    const ranges = byColor.get(color);
    if (ranges?.length) {
      const highlight = new Highlight(...ranges);
      highlight.priority = priority;
      CSS.highlights.set(name(color), highlight);
    } else {
      CSS.highlights.delete(name(color));
    }
  }
}
