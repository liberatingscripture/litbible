// src/scripts/desk/pins.js
//
// Pinned footnotes (STUDY-DESK.md, "Draft 4d"; BDR, 2026-10-09): a Pin button
// wherever a footnote is read on a Chapter View chapter, in the popover a
// footnote letter opens and on each note in the Footnotes list at the foot of
// the page, and in the Notebook's "This verse" tab. "Pinned footnotes" in the
// panel (tab-mine.js) lists them. A press opens the footnote's Save window
// (saved-footnote-form.js; E324's part C, BVJ 2026-12-12: “just like
// passages”): its collections, its labels once saved (BVJ, 2026-12-13), then
// Save, and on a saved one Unsave beside it. The button is a glyph (E18) that
// shows its state, not the press to come (E67; BDR via BVJ, 2026-11-10,
// reversing E18's struck-through "unpin" glyph): one thumbtack, outlined while
// the footnote is not saved and filled and tinted once it is, always named
// "Save footnote 3" with `aria-pressed` carrying the state, as the pane lock
// does. Its tooltip says what a press does, "Edit saved footnote 3…" on a
// saved one (Q438; BVJ, 2026-12-02), since the glyph already shows the state. The thumbtack means
// pinning a footnote and nothing else on the desk (a pane's "Stay here" is a
// lock). The panel's list is headed "Pinned footnotes", as in the two apps;
// each row is the footnote's card cut short, its letter (pinLetters) and
// reference, with the filled thumbtack, which unpins, its tooltip saying so
// (BDR, 2026-12-01, E236; the rows said "Unpin" in words until then).
//
// The rules (what a pin keeps, how it is found again, when it carries a change
// notice) are src/lib/desk-footnotes.mjs and desk-change.mjs, pure and
// unit-tested; this file reads the page, draws the buttons and writes records
// through the store, so Ctrl+Z, the undo bar and the other tabs all work as
// for every other record. Nothing here changes the footnote's text or the
// scripture: a button sits beside the note, never inside `.fn-body`, which is
// what the popover, the handout and the desk's own reading of a note copy.
//
// A pin never stores the footnote's letter, so a button works from the note's
// id in its chapter and finds its pin by the note's words (findPin), exactly
// as a pin made in an app is found. Buttons are found in the DOM by their
// `data-desk-pin` attribute whenever the notebook changes, so a popover that
// has closed or a tab that has redrawn leaves nothing to clean up.
//
// Chapter View chapters, and /desk (3g), where a note belongs to whichever
// chapter its pane shows: every button names its chapter (`where`, kept in
// `data-desk-pin-book` and `-chapter`) and the notebook is read per chapter.
// A chapter's page reads on into the chapters around it (read-on.js), each
// with its own Footnotes list, its ids prefixed (`john-4-fn-a`): each list's
// notes get their Pin as the chapter comes (`lit:read-on`), named by the
// note's id on its chapter's own page (`fn-a`), and its footnotes are read
// off that list. The footnotes of a chapter the page doesn't hold come from
// its fetched Study View page (chapter-page.js). Intros, drafts, the glossary and articles have none to pin.

import { findPin, pinFields, placePins } from "../../lib/desk-footnotes.mjs";
import { readOnPrefix } from "../../lib/read-on.mjs";
import { recordReference, MOVE_KIND, NO_CHAPTER_KINDS } from "../../lib/desk-store-core.mjs";
import { currentPanel } from "../lit-panel.js";
import { openSavedFootnoteForm } from "./saved-footnote-form.js";
import { flagButton, noticesFor, openNotice } from "./change-notice.js";
import { busy, isBusy } from "./focus-keep.js";
import { icon } from "../../lib/icons.mjs";
import { footnotePills, initFootnotePills } from "./footnote-pills.js";
import { undoEntry } from "./history.js";
import { chapterFootnoteList, pageChapter } from "./page.js";
import { loadChapterPage, loadedChapterPage } from "./chapter-page.js";
import { announce, showNotice, showUndo } from "./undo-bar.js";
import { setTip } from "../tip.js";

/** What the buttons need: the notebook, what a write is stamped with, the card's "Show" button. */
let env = null;

/** "john 3" -> footnote id -> { record, found }, for the pins that sit on a footnote of that chapter now. */
let current = new Map();

/** "john 3" -> how many reads of that chapter have begun, so an older one can tell it has been overtaken. */
const reads = new Map();

/**
 * Where a footnote is shown when the page's own list can't show it: the
 * Notebook's Footnotes tab, where the list is out of the reading flow (the
 * Read page with the Notebook, reading-page.css's WB-18; WB-20). `(id, where)
 * => boolean`, `id` the note's id on the page and `where` its chapter, set by
 * the shell once the panel is up (setFootnoteHome).
 */
let footnoteHome = null;

/** Name where `revealFootnote` shows a footnote the page's list has out of sight. */
export function setFootnoteHome(fn) {
  footnoteHome = typeof fn === "function" ? fn : null;
}

const keyOf = (where) => `${where.bookKey} ${where.chapter}`;
const whereOf = (button) => ({ bookKey: button.dataset.deskPinBook, chapter: Number(button.dataset.deskPinChapter) });

/* ── Reading the notebook ────────────────────────────────────────── */

/**
 * A chapter's footnotes as the pin rules read them, if they can be had at
 * once: a chapter the page holds (its own, or one it reads on into), else a
 * fetched page already read.
 */
function listNow(where) {
  return chapterFootnoteList(where.bookKey, where.chapter) ?? loadedChapterPage(where.bookKey, where.chapter)?.footnoteList() ?? null;
}

/** The same, fetching the chapter's page when it isn't the page's own and hasn't been read. Null if unavailable. */
async function listFor(where) {
  const now = listNow(where);
  if (now) return now;
  try {
    return (await loadChapterPage(where.bookKey, where.chapter)).footnoteList();
  } catch (_) {
    return null;
  }
}

/**
 * The letter each pin's footnote has now, by the pin's id, where its
 * chapter's footnotes are at hand without a fetch (listNow): read from the
 * text, never stored, as findPin finds a pin made in an app. A pin whose
 * footnote is lost, or whose chapter isn't at hand, has none. Notes heads a
 * pin's row with it (tab-mine.js, E236).
 *
 * @param {object[]} records pins; records of other kinds are skipped
 * @returns {Map<string, string>}
 */
export function pinLetters(records) {
  const letters = new Map();
  const lists = new Map();
  for (const r of records ?? []) {
    if (r?.kind !== "footnotePin" || !r.bookKey || !r.chapter || typeof r.footnote !== "string") continue;
    const where = { bookKey: r.bookKey, chapter: r.chapter };
    const key = keyOf(where);
    if (!lists.has(key)) lists.set(key, listNow(where));
    const list = lists.get(key);
    const id = list ? findPin(list, r).id : null;
    if (id) letters.set(r.id, id.replace(/^fn-/, ""));
  }
  return letters;
}

/** This chapter's pins and where each is in the footnotes as the page has them. */
async function placedPins(where) {
  if (!env || !where) return null;
  const list = await listFor(where);
  if (!list) return null;
  const records = (await env.store.byChapter(where.bookKey, where.chapter)).filter((r) => r.kind === "footnotePin");
  return { where, list, records, placed: placePins(list, records) };
}

/* ── Pinning and unpinning ───────────────────────────────────────── */

/**
 * Delete a pin through the notebook's trash and say so in the undo bar, the
 * way every other deletion does. Resolves to whether anything was deleted.
 *
 * @param {object} store
 * @param {object} record the pin
 * @param {{ afterUndo?: () => unknown }} [options] what a list does once the
 *   undo has brought the pin back (redraw, place focus)
 */
export async function unpinRecord(store, record, { afterUndo = null } = {}) {
  const trash = await store.remove(record.id);
  if (!trash) return false;
  // The change this made, read at once: the undo button, like Ctrl+Z, takes
  // back exactly this one (history.js).
  const entry = store.lastEntry();
  const ref = recordReference(record);
  const said = `Footnote${ref ? ` on ${ref}` : ""} unsaved.`;
  if (entry) {
    showUndo(said, async () => {
      await undoEntry(entry);
      await afterUndo?.();
    });
  } else {
    announce(said);
  }
  return true;
}

/**
 * Open the Save window for the footnote with this id in this chapter
 * (saved-footnote-form.js): filled in, with Unsave, where it is saved. A
 * button inside the footnote's own popover or margin note is gone once the
 * window takes the panel's place, so the window opens where it was and gives
 * focus back to what the footnote's panel would have (its letter).
 */
async function openSave(button, id, label, where) {
  const found = await placedPins(where);
  if (!found || !found.list.some((f) => f.id === id)) return;
  const record = found.placed.find((p) => p.found.id === id)?.record ?? null;
  const fields = { bookKey: where.bookKey, chapter: where.chapter, ...pinFields(found.list, id) };
  const open = currentPanel();
  const inPanel = Boolean(open?.el?.contains(button));
  const rect = button.getBoundingClientRect();
  openSavedFootnoteForm({
    trigger: inPanel ? { getBoundingClientRect: () => rect } : button,
    store: env.store,
    ctx: env.ctx,
    record,
    fields,
    letter: label,
    unsave: (r) => unpinRecord(env.store, r),
    restoreFocus: inPanel ? (open.restoreFocus ?? null) : button,
  });
}

/* ── The button ──────────────────────────────────────────────────── */

// A thumbtack, Lucide's pin (BVJ, 2026-12-04, Q474), in the text's own color
// (currentColor), so it follows the theme and forced colors. One glyph for
// both states (E67): the stylesheet fills it and tints the pill while
// `aria-pressed` is true, as it always is on a pinned footnote's row in the
// Notebook tab, where a press unpins (tab-mine.js, E236).
export const ICON_PIN = icon("pin", { size: 14 });

/** Set a button's state and tooltip from whether its footnote is pinned. */
function paint(button) {
  const pinned = Boolean(current.get(keyOf(whereOf(button)))?.has(button.dataset.deskPin));
  const name = `Save footnote ${button.dataset.deskPinLabel}`;
  button.setAttribute("aria-pressed", String(pinned));
  // No visible words, so the label is the name; the letter says which footnote.
  // The name stays put (aria-pressed is the state); the tooltip says what a
  // press does, which is open the Save window (E324's part C).
  button.setAttribute("aria-label", name);
  setTip(button, pinned ? `Edit saved footnote ${button.dataset.deskPinLabel}…` : `${name}…`);
}

/**
 * A Pin button for a footnote, kept in step with the notebook for as
 * long as it is in the document. `id` is the note's id in its chapter's page
 * (`fn-a`) and `label` its letter, which names it for a screen reader and is
 * never stored. `where` is the chapter, `{ bookKey, chapter }`: the page's own
 * by default, a pane's on /desk. Null where pins aren't on (no notebook, no
 * chapter).
 *
 * @param {string} id
 * @param {string} label
 * @param {{ bookKey: string, chapter: number } | null} [where]
 * @returns {HTMLButtonElement | null}
 */
export function pinButton(id, label, where = pageChapter()) {
  if (!env || !where?.bookKey || !where.chapter) return null;
  const at = { bookKey: where.bookKey, chapter: where.chapter };
  const button = document.createElement("button");
  button.type = "button";
  button.className = "desk-pin desk-pin--glyph";
  button.setAttribute("aria-haspopup", "dialog");
  button.dataset.deskPin = id;
  button.dataset.deskPinLabel = label;
  button.dataset.deskPinBook = at.bookKey;
  button.dataset.deskPinChapter = String(at.chapter);
  // The word shows where a list has room for it (E72: the Footnotes list, the
  // Footnotes pane, This verse); the popover keeps the glyph alone. It never
  // names the button, which is "Save footnote 3" (aria-label). A pinned
  // footnote is a "saved footnote" on screen (E324); the record keeps its kind.
  button.innerHTML = `${ICON_PIN}<span class="desk-pin__word" aria-hidden="true">Save</span>`;
  paint(button);
  // A chapter nothing has read yet (a pane's, on /desk) doesn't know its pins.
  if (!current.has(keyOf(at))) load(at).then(() => paint(button));
  button.addEventListener("click", async (e) => {
    e.stopPropagation();
    if (isBusy(button)) return;
    const done = busy(button);
    try {
      await openSave(button, id, label, at);
    } catch (err) {
      console.error("Study: the footnote's Save window couldn't open", err);
      showNotice("That footnote couldn’t be read in this browser, so nothing changed. Try again.");
    } finally {
      done();
      paint(button);
    }
  });
  return button;
}

/* ── Showing a pin on the page ───────────────────────────────────── */

/**
 * The footnote a pin sits on in its chapter's list on this page now, as
 * findPin says, or null: the page doesn't hold the pin's chapter (its own,
 * or one it reads on into), the chapter has no Footnotes list, or the
 * footnote is lost. Chapter View only.
 */
function footnoteOf(record) {
  if (!env || !record?.bookKey || !record.chapter) return null;
  const list = chapterFootnoteList(record.bookKey, record.chapter);
  if (!list) return null;
  const at = findPin(list, record);
  if (!at.id) return null;
  const here = pageChapter();
  const own = here && here.bookKey === record.bookKey && here.chapter === record.chapter;
  return document.getElementById(own ? at.id : `${readOnPrefix(record.bookKey, record.chapter)}${at.id}`);
}

/**
 * Whether a pin can be shown in this page's Footnotes lists: the page holds
 * its chapter and a footnote stands where it points.
 */
export function canRevealFootnote(record) {
  return Boolean(footnoteOf(record));
}

/**
 * Scroll to the footnote a pin is on and put focus there, the way "See in
 * footnotes" does from the popover. True if there was one.
 */
export function revealFootnote(record) {
  const li = footnoteOf(record);
  if (!li) return false;
  // Out of sight (the list leaves the flow where the Notebook runs), the note
  // is shown in the Notebook's Footnotes tab, in its own chapter; scrolling
  // to it there showed nothing and moved nothing.
  if (!li.getClientRects().length && footnoteHome?.(li.id, { bookKey: record.bookKey, chapter: record.chapter })) return true;
  // A chapter read on into keeps the address its own (read-on.js): its
  // note's id here is prefixed, which its own page doesn't know.
  try {
    if (!li.closest(".read-on__chapter") && window.location.hash !== `#${li.id}`) history.pushState(null, "", `#${li.id}`);
  } catch (_) {}
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  li.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  li.setAttribute("tabindex", "-1");
  li.focus({ preventScroll: true });
  return true;
}

/* ── Keeping the page in step ────────────────────────────────────── */

/** The lists that carry a flag under a note: Chapter View's Footnotes list and the Footnotes pane's. */
const FLAG_HOSTS = ".footnotes > li.desk-fn, li.desk-fns__item";

/** The flag for a pin whose footnote was rewritten: a row under the note, rebuilt only when it changes. */
function drawFlag(li, entry, notice) {
  const slot = li.querySelector(":scope > .desk-fn__flag");
  const sig = notice ? `${entry.record.id}|${notice.kind}|${notice.id ?? ""}` : "";
  if (!notice) {
    slot?.remove();
    return;
  }
  if (slot?.dataset.sig === sig) return;
  const box = slot ?? document.createElement("div");
  box.className = "desk-fn__flag";
  box.dataset.sig = sig;
  box.replaceChildren(
    flagButton(entry.record, notice, (trigger) =>
      openNotice(trigger, entry.record, {
        store: env.store,
        ctx: env.ctx,
        // The reader is looking at the note: no button to take them there.
        showInText: null,
        restoreFocus: trigger,
        onDone: async () => {
          await refreshPins();
          li.querySelector(".desk-pin")?.focus({ preventScroll: true });
        },
      }),
    ),
  );
  if (!slot) li.append(box);
}

/** The buttons in the document for this chapter. */
function buttonsFor(where) {
  const selector = `button[data-desk-pin][data-desk-pin-book="${where.bookKey}"][data-desk-pin-chapter="${where.chapter}"]`;
  return document.querySelectorAll(selector);
}

/** Read the notebook for one chapter and bring its buttons and flags up to date. */
async function load(where) {
  const k = keyOf(where);
  const n = (reads.get(k) ?? 0) + 1;
  reads.set(k, n);
  const found = await placedPins(where);
  if (reads.get(k) !== n) return;

  const map = new Map();
  for (const p of found?.placed ?? []) {
    if (p.found.id && !map.has(p.found.id)) map.set(p.found.id, p);
  }
  current.set(k, map);
  const buttons = buttonsFor(where);
  for (const button of buttons) paint(button);
  if (!found) return;

  const notices = noticesFor(found.records);
  for (const button of buttons) {
    const li = button.closest("li");
    if (!li?.matches(FLAG_HOSTS)) continue;
    const entry = map.get(button.dataset.deskPin);
    drawFlag(li, entry, entry ? notices.get(entry.record.id) ?? null : null);
  }
}

/**
 * Read the notebook and bring every button and flag on the page up to date:
 * the page's own chapter on Chapter View, and every chapter a button is drawn
 * for on /desk. A list that has redrawn its notes calls it too.
 */
export async function refreshPins() {
  if (!env) return;
  const chapters = new Map();
  const here = pageChapter();
  if (here) chapters.set(keyOf(here), { bookKey: here.bookKey, chapter: here.chapter });
  for (const button of document.querySelectorAll("button[data-desk-pin]")) {
    const where = whereOf(button);
    chapters.set(keyOf(where), where);
  }
  // A chapter with no button left is forgotten, so the next one reads afresh.
  for (const k of Array.from(current.keys())) if (!chapters.has(k)) current.delete(k);
  await Promise.all(Array.from(chapters.values(), load));
}

/**
 * A Pin on each note of one chapter's Footnotes list on the page, and the
 * list's pill placement (footnote-pills.js). `where` is the chapter, and
 * `prefix` what its ids carry here ("john-4-" on a chapter read on into):
 * the button is named by the note's id on its chapter's own page, so the
 * pin rules (placePins) and a fetched page agree. A note already marked is
 * left as it is.
 */
function markList(list, where, prefix = "") {
  if (!list) return;
  for (const li of list.querySelectorAll(":scope > li[id]")) {
    if (li.classList.contains("desk-fn")) continue;
    const label = li.querySelector(".footnote-backlink")?.textContent.trim() ?? "";
    const id = prefix && li.id.startsWith(prefix) ? li.id.slice(prefix.length) : li.id;
    const button = pinButton(id, label, where);
    if (!button) continue;
    li.classList.add("desk-fn");
    // Pin goes after the note, in the left margin where there is room (E49).
    // "Add a note" sat beside it until notes on a footnote were removed (BVJ,
    // 2026-11-10, E79).
    li.append(footnotePills(button));
  }
  initFootnotePills(list);
}

/** Mark the Footnotes list of a chapter the page reads on into (its `article.read-on__chapter`). */
function markReadOn(article) {
  const bookKey = article?.dataset.book;
  const chapter = Number(article?.dataset.chapter);
  if (!bookKey || !chapter) return;
  markList(article.querySelector(":scope > .footnotes-wrap ol.footnotes"), { bookKey, chapter }, readOnPrefix(bookKey, chapter));
}

/**
 * Start pinned footnotes on this page: a button on each note in the Footnotes
 * lists (the page's own chapter's, and each chapter's it reads on into as it
 * comes), one in the popover every footnote letter opens, and the flags. Does
 * nothing off a Chapter View chapter (or /desk, `desk: true`, where the panes
 * ask for their own buttons) or without a notebook.
 *
 * @param {{ store: object | null, ctx: () => { client: string, contentVersion: string },
 *   desk?: boolean }} options
 * @returns {{ reveal: (record: object) => boolean, canReveal: (record: object) => boolean } | null}
 */
export function initPins({ store, ctx, desk = false }) {
  if (!store || !(desk || pageChapter())) return null;
  env = { store, ctx };

  const here = pageChapter();
  if (here) markList(document.querySelector("article.chapter > .footnotes-wrap ol.footnotes"), here);
  // The chapters read on into already on the page, and each as it comes
  // (read-on.js), below 1100px where their lists stay in the flow and above
  // it alike (a window can widen or narrow).
  for (const article of document.querySelectorAll(".read-on__chapter[data-book][data-chapter]")) markReadOn(article);
  document.addEventListener("lit:read-on", (e) => {
    if (e.detail?.type !== "loaded") return;
    markReadOn(e.detail.box?.closest?.(".read-on__chapter[data-book][data-chapter]"));
  });

  // chapter-tools.js offers the popover before placing it, and so does /desk's
  // LIT pane, which names its chapter in the detail (`book`, `chapter`). The
  // Pin button goes in the header, before the × (BDR, 2026-12-01, E235: at
  // the right of the header's row, as both apps have it; it sat at the foot
  // beside "See in footnotes →" until then), so the popover grows no taller.
  document.addEventListener("lit:footnote-actions", (e) => {
    const { panel, note, ref, book, chapter } = e.detail ?? {};
    if (!panel || !note?.id) return;
    const where = book && chapter ? { bookKey: book, chapter } : undefined;
    const button = pinButton(note.id, ref?.textContent.trim() ?? "", where);
    if (!button) return;
    const header = panel.querySelector(".lit-panel__header");
    if (header) header.insertBefore(button, header.querySelector(".lit-panel__close"));
    else panel.append(button);
  });

  // This tab's own changes and other tabs' alike, but not a place or a
  // bookmark moving as the reader reads, which writes every few seconds (BA107).
  store.subscribe(() => refreshPins(), { except: [...NO_CHAPTER_KINDS, MOVE_KIND] });
  refreshPins();

  return { reveal: revealFootnote, canReveal: canRevealFootnote };
}
