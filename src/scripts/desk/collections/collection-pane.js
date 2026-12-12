// src/scripts/desk/collections/collection-pane.js
//
// Study's Collections pane (STUDY-DESK.md, D13, "A Collections pane on
// /desk", decisions 26 to 36): the home of the list (collection-list.js) and
// of one collection (collection-view.js), as a collection's place and the
// lists' (since Featherboa's Phase 11e, the only home: the /collections page
// went). It has the Sheets pane's shape (decision 26): it opens on the list,
// a row opens that collection, and "All collections" goes back. Which
// collection it shows is the place's (`getCollection` and `setCollection`,
// handed in by place-pane.js), so a reload keeps it.
//
// It is the views' host (collection-view.js, "The host"), and keeps what only
// a pane has:
// - its id on every id, focus key and radio name (`idSuffix`), and everything
//   the views look for found inside its own element, so two Collections panes
//   never answer for each other;
// - a collection that isn't there (deleted here or in another tab, or an old
//   link's) never drawn as a note: the pane goes to its list, which in
//   Study's own place makes the place the list's (desk-page.js's
//   `onRecord`, Q352), and one never shown here says so on the undo bar;
// - Print… that prints the collection alone (`print(id)`,
//   collection-print.js, loaded when pressed; Phase 11e, Q354), since a
//   plain print from Study would print the page, and no "Open on its own
//   page" (decisions 32 and 36), since the page forwards to this place
//   (Featherboa's Phase 11d);
// - references that move the LIT tab the others follow, as a jump, so its
//   bar offers the way back (decision 29, E168), or open one where none is;
//   a sheet in the collection opened as its own place (`showSheet`), this
//   collection beside it, with nothing said (Q319);
// - "Add ▾ › From Notebook" (E177; BVJ: "On /desk, it should open the My
//   Notes pane," since named Notebook): `showMine`, desk-page.js's, shows a
//   Notebook tab beside it,
//   this pane keeping its place;
// - the command row's "New collection…" (decision 28): `desk:collection-new`
//   with this pane's id shows the list with its New collection form open
//   (E190), and Create shows the new collection in this pane;
// - every change to the notebook draws it again (decision 31), so a passage
//   the LIT pane's menus add to the collection it shows appears at once,
//   save while the reader writes in a text (E308) or a press is down in the
//   pane: that draw waits until it is over (`fromStore`, `drawHeld`).

import { QUIET_KINDS } from "../../../lib/desk-store-core.mjs";
import { showNotice } from "../undo-bar.js";
import { make } from "../dom.js";
import { collectionName } from "../../../lib/desk-collections.mjs";
import { collectionList } from "./collection-list.js";
import { collectionView, focusKey, knowCollection, textsSaved, viewHost } from "./collection-view.js";
import { keepToWindow, revealRow } from "./reveal-row.js";

const BASE = String(import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");

const GONE = "That collection isn’t in this browser’s Notebook. It may have been deleted.";

/**
 * @param {{ store: object | null, ctx: () => { client: string, contentVersion: string },
 *   paneId: string, getCollection: () => string | null,
 *   setCollection: (id: string | null, how?: { asked?: boolean }) => void,
 *   showPassage?: ((passage: object, options?: object) => unknown) | null,
 *   showSheet?: ((sheetId: string, keep?: string) => object) | null,
 *   showMine?: ((keep: string) => unknown) | null,
 *   showLabel?: ((passage: object, labelId: string) => unknown) | null,
 *   chapterText?: Function, passageText?: Function, parse?: Function }} options
 *   `showPassage`, `showSheet`, `showMine` and `showLabel` are desk-page.js's (desk-panes.js's `env`);
 *   the last three are `viewHost`'s readers, which a test replaces. `setCollection`
 *   hears `{ asked: true }` when the reader pressed "‹ All collections"; a list
 *   the pane falls back to (the collection deleted or gone) comes without it.
 * @returns {{ el: HTMLElement, show: (id: string | null, options?: { focus?: boolean }) => Promise<void>, destroy: () => void }}
 *   `show` puts a collection (or, null, the list) in the pane from outside,
 *   as the undo bar's "Open collection" does; `focus` takes focus to its
 *   title.
 */
export function createCollectionPane({ store, ctx, paneId, getCollection, setCollection, showPassage = null, showSheet = null, showMine = null, showLabel = null, chapterText, passageText, parse }) {
  const el = make("div", "desk-collections");
  // A browser keeping no notebook shows one line, as the Sheets pane does (decision 33).
  if (!store) {
    el.append(
      make(
        "p",
        "desk-pane__later",
        "This browser isn’t letting the site keep a Notebook, so collections can’t be saved here. Private windows sometimes don’t. Open the site in a regular window to keep collections.",
      ),
    );
    return { el, async show() {}, destroy() {} };
  }

  let shows = getCollection?.() ?? null;
  let seq = 0;
  let destroyed = false;

  /**
   * A sheet in the collection: on /study its own place since Phase 9d
   * (`showSheet`), the collection beside it, so nothing needs saying (the
   * notices for a pane's place taken or none free went in Q319).
   */
  function openSheet(sheetId) {
    showSheet?.(sheetId, paneId);
  }

  const host = {
    ...viewHost({ store, ctx, base: BASE, chapterText, passageText, parse }),
    root: el,
    idSuffix: paneId,
    headingTag: "h3",
    headingClass: "desk-sheet__list-title",
    // Print… prints the collection alone, as a sheet's row prints its copy
    // (collection-print.js, which comes when first pressed).
    print: (id) =>
      import("./collection-print.js")
        .then(({ printCollection }) => printCollection(host, id))
        .catch((err) => {
          console.error("Study: couldn’t load the collection’s print", err);
          showNotice("The collection couldn’t be printed. Try again in a moment.");
        }),
    // "Add ▾ › From Notebook" (E177): a Notebook tab beside this one, which
    // keeps its place.
    ...(showMine ? { openNotes: () => showMine(paneId) } : {}),
    // A label's "Show only Advent" (E255): a Notebook tab beside this pane, at
    // the bookmark's chapter, since the collection has no label filter.
    ...(showLabel ? { showLabel: (r, labelId) => showLabel({ bookKey: r.bookKey, chapter: r.chapter, verse: r.verse ?? null }, labelId) } : {}),
    // A reference moves the LIT tab being read (decision 29), beside this
    // pane; with none open, one opens. A sheet opens as its own place
    // (`showSheet`).
    goHere: {
      can: (m) => (m?.kind === "sheet" ? Boolean(showSheet && m.id) : Boolean(showPassage && m?.bookKey && m.chapter)),
      go: (m) => {
        if (m.kind === "sheet") openSheet(m.id);
        else showPassage({ bookKey: m.bookKey, chapter: m.chapter, verse: m.verse ?? null }, { beside: paneId });
      },
    },
    refresh,
    open: (id) => show(id, [focusKey(host, "title")]),
    // Back on the list, focus goes to the row it came from, as a sheet's does
    // (the editor's `toList`). `how` goes with it to the host ({ asked: true }
    // for "‹ All collections").
    toList: (how) => show(null, [focusKey(host, `open-${shows ?? ""}`), focusKey(host, "title")], how),
  };

  /** The collections this pane has drawn, so one gone before it was ever shown says so. */
  const drawnIds = new Set();

  /**
   * Draw the pane's view again. `focus` names the focus keys to put focus on,
   * the first that is there. `reveal` scrolls the focused row into view (a move's);
   * `drawn` runs as soon as the view is in, before anything is awaited, so a
   * move from another order can hold its row in place before a frame is
   * painted (E213).
   */
  async function refresh(focus = [], { reveal = false, drawn = null } = {}) {
    const n = ++seq;
    let view;
    try {
      view = shows ? await collectionView(host, shows) : await collectionList(host);
    } catch (err) {
      console.error("Study: the Collections pane couldn’t be drawn", err);
      if (n === seq && !destroyed) el.replaceChildren(make("p", "desk-pane__later", "Your collections couldn’t be read just now. Try again in a moment."));
      return;
    }
    if (n !== seq || destroyed) return;
    // Gone: the list in its place (Q352). Focus left in the pane goes to the
    // list's title, as any view's does (below); elsewhere it stays.
    if (view.gone) {
      if (!drawnIds.has(shows)) showNotice(GONE);
      await show(null);
      return;
    }
    if (shows) drawnIds.add(shows);
    const at = document.activeElement;
    const was = el.contains(at) ? (at.closest?.("[data-focus-key]")?.dataset.focusKey ?? "") : null;
    el.replaceChildren(...view.nodes);
    const wanted = [...focus, ...(was ? [was] : [])];
    const to =
      wanted.map((k) => keyedIn(k)).find((node) => node && !node.disabled) ??
      (was !== null ? view.focus : null);
    if (to) {
      // Focusable already (a heading's or a text's words, E314, are one Tab stop), it keeps its place.
      if (!to.matches("a, button, input, textarea, [contenteditable], [tabindex]")) to.tabIndex = -1;
      to.focus({ preventScroll: true });
      // The pane alone scrolls, never the page (E314; `revealRow`).
      if (reveal) revealRow(to.closest("[data-row-key]") ?? to);
    }
    drawn?.();
    // The header names the open collection (E69's place): the name, or nothing
    // on the list or for a collection that isn't there.
    const named = await nameShown();
    if (n === seq && !destroyed) document.dispatchEvent(new CustomEvent("desk:collection-named", { detail: { paneId, name: named } }));
  }

  /** The name of the collection shown, read as collectionView reads it (a live collection, or null). */
  async function nameShown() {
    if (!shows) return null;
    const c = (await store.all()).find((r) => r?.id === shows && r.kind === "collection");
    return c ? collectionName(c) : null;
  }

  const keyedIn = (k) => (k ? el.querySelector(`[data-focus-key="${CSS.escape(k)}"]`) : null);

  /**
   * Show collection `id` (null: the list), keep it in the layout, and draw. A
   * different collection, or the list to a collection or back, starts at the
   * top of the pane; a redraw of the same view keeps its scroll.
   */
  function show(id, focus = [], how) {
    const next = typeof id === "string" && id ? id : null;
    const changed = next !== shows;
    shows = next;
    // The list's rows chosen are for the list as it stands: going to a collection, or coming back, starts with none.
    if (changed) host.listState.choice = null;
    setCollection?.(shows, how);
    const drawn = refresh(focus);
    if (!changed) return drawn;
    return drawn.then(() => {
      const scroller = el.closest(".desk-pane__body") ?? el.parentElement;
      if (scroller) scroller.scrollTop = 0;
    });
  }

  // "New collection…" in the command row (decision 28), for this pane: the
  // list, with its New collection form open and focus in Name (E190), as the
  // command row's "New sheet…" opens a Sheets pane's templates; Create shows
  // the new collection here. Registered as the pane is built, because
  // command-row.js sends the event right after its commit (DK6-10).
  const onNew = (e) => {
    if (e.detail?.paneId !== paneId) return;
    // Rows chosen hold the button's place (NB-11): the choice goes, and the list is drawn with its form.
    const chosen = Boolean(host.listState.choice?.chosen?.length);
    const form = shows || chosen ? null : el.querySelector(".collection-page__new");
    if (form) {
      form.show();
      return;
    }
    // A collection is showing, rows are chosen, or the list is still being drawn.
    host.listState.choice = null;
    host.listState.open = true;
    show(null, [focusKey(host, "new-name")]);
  };
  document.addEventListener("desk:collection-new", onNew);

  // A change heard while the reader writes in a text (E308), or while a
  // press is down in the pane, waits to be drawn. A draw takes every node out
  // and puts new ones in: under a text being written it would drop the caret
  // and end the browser's undo step (SH-39), and under a press it would take
  // the button away before its click. A text's or a heading's last words are
  // saved as it closes or focus leaves it (E313), so the held draw waits for
  // that save (`textsSaved`). Only open words hold it (E314): closed, with
  // focus, they are drawn again with focus kept on them.
  let held = false;
  let pressing = false;
  const writing = () => {
    const at = document.activeElement;
    return Boolean(at && el.contains(at) && at.hasAttribute?.("contenteditable") && at.closest(".collection-page__text, .collection-page__heading-words"));
  };
  const holds = () => writing() || pressing;
  async function drawHeld() {
    if (!held || holds()) return;
    await textsSaved();
    if (!held || holds() || destroyed) return;
    held = false;
    refresh();
  }
  const later = () => setTimeout(drawHeld, 0);
  const onDown = () => {
    pressing = true;
  };
  const onUp = () => {
    if (!pressing) return;
    pressing = false;
    later();
  };
  el.addEventListener("pointerdown", onDown, true);
  el.addEventListener("focusout", later);
  el.addEventListener("desk:words-closed", later);
  // What the browser brings into view as the reader moves and types in the
  // pane (focus, the caret) scrolls the pane, never the page (E314).
  const fit = (e) => keepToWindow(e.target);
  for (const type of ["focusin", "keydown", "beforeinput"]) el.addEventListener(type, fit, true);
  document.addEventListener("pointerup", onUp, true);
  document.addEventListener("pointercancel", onUp, true);

  // Every change but a reading place's (decision 31): a note's words, a
  // sheet's name, a passage added from the LIT pane's menus.
  const fromStore = (ids) => {
    if (!holds()) {
      refresh();
      return;
    }
    held = true;
    // The draw waits, but a page that closes meanwhile writes the words being
    // typed over the newest copy it knows (E313), so it reads this one now.
    const id = shows;
    if (id && (!Array.isArray(ids) || ids.includes(id))) {
      host.store
        .all()
        .then((records) => knowCollection(records.find((r) => r?.id === id && r.kind === "collection")))
        .catch(() => {});
    }
  };
  const stop = store.subscribe(fromStore, { except: QUIET_KINDS });
  refresh();

  return {
    el,
    show: (id, { focus = false } = {}) => show(id, focus ? [focusKey(host, "title")] : []),
    destroy() {
      destroyed = true;
      stop();
      document.removeEventListener("desk:collection-new", onNew);
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("pointercancel", onUp, true);
    },
  };
}
