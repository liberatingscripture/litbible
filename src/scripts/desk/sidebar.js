// src/scripts/desk/sidebar.js
//
// Study's sidebar (Featherboa's Phase 9c; SITE-FEATHERBOA.md, "The sidebar"
// and "Study and its places"; SD-44 to SD-46, ST-17 to ST-19, ST-22, ST-68,
// SZ-23, NB-33, NB-34, SU-10, SU-11, NX-24; E257): the icon that folds it,
// then Study's places, left of the panes, top to bottom:
// - **Scripture**, the followed passage at its right ("Luke 3"), or under it
//   in OpenDyslexic, where most don't fit beside it (desk-frame.css). It is the
//   place the page opens with, so it is marked at first (`aria-current`: the
//   row's tint and a green bar, kit.css), as any place is while it is open.
// - **Notebook**, its count (what Notes' "All 128 in the Notebook" counts)
//   and a dot while there is news (what "What's new for you" counts,
//   whats-new.js's `panelLine`; Phase 10 renames it "Changed since you
//   marked it"). It carries `data-desk-notebook-item`, so the sync's dot
//   finds it as it found the title menu's "My Notebook."
// - **Sheets** and **Collections**, each its count, the three most recent
//   (newest change first), and "All sheets" or "All collections."
// - **Labels**, its count (E338; BVJ, 2026-12-29: “build the Labels row in the
//   sidebar”), a row alone as in the app: no names under it.
// - **Trash**.
// Phase 9d makes the Notebook, a sheet, a collection, and the Trash places
// of this page, and Phase 11d the lists: the Sheets and Collections rows and
// "All sheets" and "All collections" open them, and Labels the list of
// labels. Each such row links to its
// place's own address (`placeAddress`: /study/?notebook, /study/?sheet=<id>,
// /study/?sheets, …), and a plain press on one calls `onPlace(ref)` and keeps
// the page from loading, so the page opens the place in its panes; a
// modified press is the browser's (a new tab), and without `onPlace` the
// rows are plain links. The place open is marked by `update({ open })` (the
// row's tint and green bar; folded, the group's icon); none can be dragged
// onto a pane (ST-68). **A recent sheet or collection takes a drop** of a
// Search tab's or a Notebook tab's rows (E302, step 2; sidebar-drop.js),
// which go in there without the place opening.
//
// At its foot: "New…" (New sheet… and New collection…, which `onNew` opens
// on their list in this page; without it, links to the list's address with
// `&new`), Help (the help page, "Start here," which is Study's tour, and
// Feedback), the stage badge (`DESK_STAGE`, drawn here alone: Study's panes
// show none, NX-24; nothing for an empty stage), and the Notebook's foot line
// (first-use.js's `createFootLine`, the sync's slot in it), as the panel's.
// The two menus are study-tabs.js's floats, opening from the button's left.
//
// Its rows are the kit's, 32px with a mouse (`kit-row--side`, SZ-23). **It
// folds to a strip of icons, each with its word** (SD-46): the icon alone at
// its top asks (`onFold`), and the page keeps the choice in its saved state
// (desk-study.mjs, `folded`). In a window too narrow for it and a pane it
// starts folded, whatever the choice (Q448; desk-page.js's `fitSidebar`).
// Each part a tour points at carries a `data-tour` name.
//
// **The fold button** (E257; BVJ, 2026-12-02: "C2, but black when sidebar is
// open, green when it's folded. Yes, include the text on hover and
// screenreader") has a row of its own over everything that scrolls, so it
// stays in view. Open, it stands at the sidebar's right edge, its arrow
// pointing left, in the ink; folded, it is the strip's first icon, its arrow
// pointing right, in green. Its words, "Fold sidebar" or "Open sidebar," show
// on hover and on focus (setTip) and are its name, which says the state, so
// it takes no `aria-pressed`. It is one button, whose drawing and name change,
// so focus stays on it when it is pressed.
//
// **"Start here: Take the tour" heads it until Study's tour is taken**
// (NX-19, NX-20; Phase 13b; first-use.js's `createStartHere` over the Study
// tour's state, `lit-desk-page-tour`), beside "I know my way around," which
// sends focus to Help, where the tour stays. While the notebook holds nothing
// it stands aside, since Notes' empty state has the view's one filled "Take
// the tour" (AC-01), and folded it isn't drawn (desk-frame.css).

import { QUIET_KINDS, liveRecords } from "../../lib/desk-store-core.mjs";
import { listable, withoutSheets } from "../../lib/desk-notebook.mjs";
import { sheetName, sortSheets } from "../../lib/desk-sheet-passages.mjs";
import { isOwnTemplate } from "../../lib/desk-sheets.mjs";
import { collectionName } from "../../lib/desk-collections.mjs";
import { liveLabels } from "../../lib/desk-labels.mjs";
import {
  DESK_STAGE, DESK_TOUR_KEY, DESK_TOUR_STEPS, FEEDBACK_HREF, feedbackLabel, HELP_HREF, notebookEmpty,
} from "../../lib/desk-first-use.mjs";
import { iconNode } from "../../lib/icons.mjs";
import { placeAddress, samePlace } from "../../lib/desk-study.mjs";
import { setTip } from "../tip.js";
import { createFootLine, createStartHere, getDeskTourRaw, saveDeskTourList } from "./first-use.js";
import { floatMenu } from "./study-tabs.js";
import { make } from "./dom.js";
import { dateWords } from "./desk-text.js";
import { deskCtx } from "./desk-ctx.js";
import { wireSidebarDrops } from "./sidebar-drop.js";

/** How many of the most recent sheets and collections a group lists. */
export const RECENT = 3;

/**
 * How long changes must be quiet before the sidebar counts a run of them
 * again. The first change counts at once (Q477), so a note or a collection
 * shows here with its own pane; the wait is for a run (a sheet autosaves as
 * it is typed in), which counts once more when it stops.
 */
const DELAY_MS = 400;

/** Newest change first, then by name and id: the order /collections lists them in (collection-list.js). */
const byChange = (a, b) =>
  String(b.modified ?? "").localeCompare(String(a.modified ?? "")) ||
  collectionName(a).localeCompare(collectionName(b)) ||
  (a.id < b.id ? -1 : 1);

/**
 * What the sidebar counts and lists, from the notebook's records: the
 * Notebook's count (Notes' own), and for sheets (not the reader's
 * templates) and collections, the count and the most recent; and how many
 * labels there are (two records with one name are one).
 *
 * @param {object[]} records
 * @param {number} [max] how many recent each lists: the sidebar's three, or the title row's menus' more
 * @returns {{ notebook: number,
 *   sheets: { count: number, recent: { id: string, name: string }[] },
 *   collections: { count: number, recent: { id: string, name: string }[] },
 *   labels: number }}
 */
export function sidebarLists(records, max = RECENT) {
  const all = Array.isArray(records) ? records : [];
  const sheets = sortSheets(all.filter((r) => r?.kind === "sheet" && !isOwnTemplate(r)));
  const collections = all.filter((r) => r?.kind === "collection").sort(byChange);
  const recent = (list, name) => list.slice(0, max).map((r) => ({ id: String(r.id), name: name(r) }));
  return {
    notebook: listable(withoutSheets(liveRecords(all))).length,
    sheets: { count: sheets.length, recent: recent(sheets, sheetName) },
    collections: { count: collections.length, recent: recent(collections, collectionName) },
    labels: liveLabels(all).length,
  };
}

/**
 * What "Sheet…" and "Collection…" list in a pane beside a sheet (Q312;
 * desk-page.js's `chooseHere`): the reader's sheets (no templates, and never
 * `except`, the place's own) or collections, newest change first as the
 * sidebar lists them, each with when it last changed.
 *
 * @param {object[]} records
 * @param {"sheet" | "collection"} kind
 * @param {{ except?: string | null }} [options]
 * @returns {{ id: string, name: string, detail: string }[]}
 */
export function besideChoices(records, kind, { except = null } = {}) {
  const all = Array.isArray(records) ? records : [];
  const list =
    kind === "sheet"
      ? sortSheets(all.filter((r) => r?.kind === "sheet" && !isOwnTemplate(r) && r.id !== except))
      : all.filter((r) => r?.kind === "collection" && r.id !== except).sort(byChange);
  const name = kind === "sheet" ? sheetName : collectionName;
  return list.map((r) => {
    const when = r.modified ? dateWords(r.modified) : "";
    return { id: String(r.id), name: name(r), detail: when ? `Changed ${when}` : "" };
  });
}

/**
 * The places, top to bottom: key, word, icon, and the place a row opens
 * (`ref`; its address is `placeAddress`'s). Sheets and Collections are
 * groups: the group's row and its "All" open the list (Phase 11d), and its
 * other rows each recent one's place (`kind`).
 */
const PLACES = Object.freeze([
  { key: "scripture", word: "Scripture", icon: "read", ref: { kind: "scripture" } },
  { key: "notebook", word: "Notebook", icon: "notebook", ref: { kind: "notebook" } },
  { key: "sheets", word: "Sheets", icon: "sheet", ref: { kind: "sheet-list" }, all: "All sheets", kind: "sheet" },
  { key: "collections", word: "Collections", icon: "collection", ref: { kind: "collection-list" }, all: "All collections", kind: "collection" },
  { key: "labels", word: "Labels", icon: "tag", ref: { kind: "label-list" } },
  { key: "trash", word: "Trash", icon: "trash", ref: { kind: "trash" } },
]);

/**
 * @param {{ store: object | null, startTour?: () => void,
 *   onPlace?: (ref: { kind: string, id?: string }) => void,
 *   onNew?: (kind: "sheet" | "collection") => void,
 *   onFold?: (folded: boolean) => void,
 *   stage?: string, folded?: boolean }} options
 *   `store` null (a browser that keeps no notebook) counts nothing and hides
 *   the foot line; `startTour` is "Start here"; `onPlace` hears a plain press
 *   on any place's row (a list's too, and a recent sheet or collection), with
 *   that place (`{ kind }` or `{ kind, id }`), and the page isn't loaded;
 *   without it those rows are plain links; `onNew` is New… 's New sheet… or
 *   New collection…; `onFold` hears the fold button, with the state it asks
 *   for; `stage` is the badge's and the feedback line's (DESK_STAGE unless a
 *   test gives another); `ctx` stamps what a drop on a recent sheet or
 *   collection writes (the page's unless a test gives another).
 * @returns {{ el: HTMLElement, foldButton: HTMLButtonElement,
 *   helpButton: HTMLButtonElement, newButton: HTMLButtonElement,
 *   update: (o: { passage?: string | null, folded?: boolean,
 *     open?: { kind: string, id?: string } }) => void,
 *   openWidth: () => number,
 *   refresh: () => Promise<void>, placed: () => void, closeMenu: (o?: { refocus?: boolean }) => void,
 *   destroy: () => void }}
 *   `openWidth` is its width open, folded or not; `placed` is called once the
 *   sidebar is in the page (the foot line's sync slot asks to know).
 */
export function createSidebar({ store = null, startTour = () => {}, onPlace = null, onNew = null, onFold = () => {}, stage = DESK_STAGE, folded = false, ctx = deskCtx } = {}) {
  const el = make("nav", "desk-side");
  el.id = "deskSidebar";
  el.setAttribute("aria-label", "Sidebar");
  el.dataset.tour = "sidebar";

  // ---- the fold button ----

  const top = make("div", "desk-side__top");
  const foldButton = make("button", "kit-icon kit-icon--side desk-side__fold");
  foldButton.type = "button";
  foldButton.dataset.tour = "fold";
  foldButton.addEventListener("click", () => onFold(!el.classList.contains("desk-side--folded")));
  top.append(foldButton);

  /** The fold button as the sidebar is: its drawing, its color, and its words. */
  function drawFold(on) {
    const words = on ? "Open sidebar" : "Fold sidebar";
    foldButton.replaceChildren(iconNode(on ? "sidebar-open" : "sidebar-fold"));
    foldButton.classList.toggle("kit-icon--ink", !on);
    foldButton.setAttribute("aria-label", words);
    setTip(foldButton, words);
  }

  // ---- Start here ----

  // Whether the notebook holds nothing, so Notes' empty state stands for
  // "Start here": taken as so until the notebook is read, so the line never
  // shows and goes; with no notebook there is no empty state (`refresh`).
  let emptyNotebook = Boolean(store);
  const startHere = createStartHere({
    getRaw: getDeskTourRaw,
    saveList: saveDeskTourList,
    key: DESK_TOUR_KEY,
    steps: DESK_TOUR_STEPS,
    take: () => startTour(),
    when: () => !emptyNotebook,
    afterSkip: () => helpButton.focus(),
  });
  startHere.el.classList.add("desk-side__start");

  // ---- the places ----

  const list = make("ul", "desk-side__places");
  /** key → { row, aside, items } */
  const rows = {};
  for (const place of PLACES) {
    const li = make("li", "desk-side__group");
    const row = make("a", "kit-row kit-row--side desk-side__place");
    row.href = placeAddress(place.ref);
    row.draggable = false;
    row.dataset.placeKind = place.ref.kind;
    row.dataset.place = place.key;
    row.dataset.tour = `place-${place.key}`;
    row.append(iconNode(place.icon), make("span", "desk-side__word", place.word));
    const aside = make("span", "desk-side__aside");
    row.append(aside);
    li.append(row);
    let items = null;
    if (place.all) {
      items = make("ul", "desk-side__items");
      items.hidden = true;
      li.append(items);
    }
    rows[place.key] = { place, row, aside, items, sig: "" };
    list.append(li);
  }
  // A plain press on a row that is a place of this page opens it in place
  // (Enter on a focused link fires `click` too); a modified one is the
  // browser's, a new tab. One listener serves the rows and the recent lists,
  // which are drawn again.
  list.addEventListener("click", (e) => {
    if (!onPlace || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target instanceof Element ? e.target.closest("a[data-place-kind]") : null;
    if (!a || !list.contains(a)) return;
    e.preventDefault();
    onPlace(a.dataset.placeId === undefined ? { kind: a.dataset.placeKind } : { kind: a.dataset.placeKind, id: a.dataset.placeId });
  });
  const notebook = rows.notebook.row;
  notebook.setAttribute("data-desk-notebook-item", "");
  // The news dot, and what it says to a screen reader (`setNews`).
  const dot = make("span", "desk-side__dot");
  dot.setAttribute("aria-hidden", "true");
  dot.hidden = true;
  const news = make("span", "sr-only");
  notebook.querySelector(".desk-side__word").after(dot, news);

  /** A row's words at its right: a passage or a count, in words for a screen reader too. */
  function setAside(key, text) {
    const { aside } = rows[key];
    const want = text === null || text === undefined || text === "" ? "" : String(text);
    if (aside.dataset.text === want) return;
    aside.dataset.text = want;
    aside.replaceChildren();
    if (want) aside.append(make("span", "sr-only", ", "), want);
  }

  /** A group's most recent, then its "All": rebuilt only when they change, focus kept. */
  function drawItems(key, group) {
    const r = rows[key];
    const sig = JSON.stringify(group.recent);
    setAside(key, group.count || null);
    if (sig === r.sig && r.items.hidden === !group.count) return;
    r.sig = sig;
    const had = r.items.contains(document.activeElement)
      ? Array.from(r.items.querySelectorAll("a")).indexOf(document.activeElement)
      : -1;
    r.items.replaceChildren();
    r.items.hidden = !group.count;
    if (group.count) {
      for (const it of group.recent) r.items.append(itemRow(it.name, placeAddress({ kind: r.place.kind, id: it.id }), { kind: r.place.kind, id: it.id }));
      const all = itemRow(r.place.all, placeAddress(r.place.ref), r.place.ref);
      all.firstChild.classList.add("kit-row--sub-all");
      r.items.append(all);
    }
    markOpen();
    if (had >= 0) {
      const links = r.items.querySelectorAll("a");
      (links[Math.min(had, links.length - 1)] ?? r.row).focus({ preventScroll: true });
    }
  }

  /** The place open, which `markOpen` marks: Scripture until the page says. */
  let current = { kind: "scripture" };

  /**
   * `aria-current` on the open place's row and on no other. A sheet or
   * collection among the recent ones is marked on its own line, and a list
   * on its "All"; one that isn't listed, or whose line is hidden because the
   * sidebar is folded or the group is empty, marks its group's row, which is
   * what a folded sidebar draws (its icon). Run again after every redraw of
   * the recent lists.
   */
  function markOpen() {
    for (const a of el.querySelectorAll("a[aria-current]")) a.removeAttribute("aria-current");
    const kind = current.kind;
    const key = { sheet: "sheets", "sheet-list": "sheets", collection: "collections", "collection-list": "collections" }[kind];
    let target = null;
    if (key) {
      const group = rows[key];
      if (!el.classList.contains("desk-side--folded") && !group.items.hidden) {
        const lines = Array.from(group.items.querySelectorAll("a[data-place-kind]"));
        target = lines.find((a) => a.dataset.placeKind === kind && (a.dataset.placeId === undefined || a.dataset.placeId === current.id)) ?? null;
      }
      target ??= group.row;
    } else {
      target = (kind === "label-list" ? rows.labels : rows[kind])?.row ?? null;
    }
    target?.setAttribute("aria-current", "page");
  }

  function itemRow(text, href, ref = null) {
    const li = make("li");
    const a = make("a", "kit-row kit-row--side kit-row--sub desk-side__item");
    a.href = href;
    a.draggable = false;
    if (ref) {
      a.dataset.placeKind = ref.kind;
      if (ref.id !== undefined) a.dataset.placeId = ref.id;
    }
    a.append(make("span", "desk-side__word", text));
    li.append(a);
    return li;
  }

  /** The dot on Notebook while "What's new for you" has something (`line`, or null). */
  function setNews(line) {
    dot.hidden = !line;
    news.textContent = line ? `, ${line.text}` : "";
  }

  // ---- the foot ----

  const foot = make("div", "desk-side__foot");
  const commands = make("div", "desk-side__commands");
  const newButton = menuButton("New…", "new", "desk-side__new", "new");
  const helpButton = menuButton("Help", "help", "desk-side__help", "help");
  commands.append(newButton, helpButton);
  foot.append(commands);
  const word = String(stage ?? "").trim();
  if (word) {
    // The stage in words, once (NX-24): "Beta," and "Study is in beta" to a screen reader.
    const badge = make("p", "desk-side__stage");
    badge.append(make("span", "sr-only", "Study is in "), make("span", "desk-side__badge", `${word.charAt(0).toUpperCase()}${word.slice(1)}`));
    foot.append(badge);
  }
  const footLine = createFootLine({ store });
  foot.append(footLine.el);
  el.append(top, startHere.el, list, foot);

  function menuButton(text, iconName, cls, tour) {
    const b = make("button", `kit-btn kit-btn--plain ${cls}`);
    b.type = "button";
    b.dataset.tour = tour;
    b.setAttribute("aria-haspopup", "menu");
    b.setAttribute("aria-expanded", "false");
    if (iconName) b.append(iconNode(iconName));
    b.append(make("span", "desk-side__word", text), iconNode("down"));
    return b;
  }

  // ---- the foot's menus ----

  let open = null; // { m, button } while one is open
  function closeMenu({ refocus = false } = {}) {
    if (!open) return;
    const { m, button } = open;
    // Emptied first: removing the menu blurs its focused line, whose
    // focusout would close it again.
    open = null;
    m.destroy();
    button.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", outside, true);
    document.removeEventListener("scroll", onScroll, true);
    removeEventListener("resize", onResize);
    if (refocus) button.focus();
  }
  const outside = (e) => {
    if (open && !open.m.el.contains(e.target) && !open.button.contains(e.target)) closeMenu();
  };
  const onScroll = (e) => {
    if (open && !open.m.el.contains(e.target)) closeMenu();
  };
  const onResize = () => closeMenu();

  function openMenu(button, label, lines) {
    const again = open?.button === button;
    closeMenu();
    if (again) return;
    const m = floatMenu({ button, label, lines, align: "start", onClose: ({ refocus }) => closeMenu({ refocus }) });
    open = { m, button };
    button.setAttribute("aria-expanded", "true");
    m.el.addEventListener("focusout", (e) => {
      const to = e.relatedTarget;
      if (to instanceof Node && !m.el.contains(to) && to !== button) closeMenu();
    });
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("scroll", onScroll, true);
    addEventListener("resize", onResize);
    m.first()?.focus();
  }

  /** A link in a foot menu: it opens apart, and focus comes back to the button. */
  const away = (label, key, href) => ({ label, key, href, newTab: true, run: () => closeMenu({ refocus: true }) });

  /**
   * New sheet… or New collection… (Phase 11d): in this page, its list with
   * the templates or the form open (`onNew`); without it, a link to that
   * list's address, which opens them too (`&new`).
   */
  const newLine = (label, key, kind, ref) =>
    onNew
      ? {
          label,
          key,
          run: () => {
            closeMenu();
            onNew(kind);
          },
        }
      : { label, key, href: `${placeAddress(ref)}&new` };

  newButton.addEventListener("click", () =>
    openMenu(newButton, "New", [
      newLine("New sheet…", "new-sheet", "sheet", { kind: "sheet-list" }),
      newLine("New collection…", "new-collection", "collection", { kind: "collection-list" }),
    ]),
  );
  helpButton.addEventListener("click", () =>
    openMenu(helpButton, "Help", [
      away("Help for study tools", "help", HELP_HREF),
      {
        label: "Start here",
        key: "tour",
        name: "Start here: take the tour",
        run: () => {
          closeMenu();
          startTour();
        },
      },
      away(feedbackLabel(stage), "feedback", FEEDBACK_HREF),
    ]),
  );

  // ---- counting ----

  let seq = 0;
  let timer = 0;
  async function refresh() {
    if (!store) return;
    const mine = ++seq;
    let records;
    try {
      records = await store.all();
    } catch (_) {
      return;
    }
    if (mine !== seq) return;
    emptyNotebook = notebookEmpty(records);
    startHere.refresh();
    const lists = sidebarLists(records);
    setAside("notebook", lists.notebook || null);
    drawItems("sheets", lists.sheets);
    drawItems("collections", lists.collections);
    setAside("labels", lists.labels || null);
    footLine.refresh();
    let line = null;
    try {
      line = await (await import("./whats-new.js")).panelLine(store, records);
    } catch (_) {}
    if (mine === seq) setNews(line);
  }
  // A change counts at once, then holds the next count until changes have
  // been quiet for DELAY_MS; any heard meanwhile count once then (Q477).
  let missed = false;
  const later = () => {
    if (timer) missed = true;
    else refresh();
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = 0;
      if (!missed) return;
      missed = false;
      refresh();
    }, DELAY_MS);
  };
  const offs = [];
  if (store) {
    // A place and a bookmark's moves change nothing here.
    offs.push(store.subscribe(later, { except: QUIET_KINDS }));
    // "Last looked" moves on when the notebook page is opened (the dot goes).
    const offMeta = store.onMeta?.(later);
    if (offMeta) offs.push(offMeta);
    // A tab's rows dropped on a recent sheet or collection (E302, step 2).
    offs.push(wireSidebarDrops(list, { store, ctx }));
    refresh();
  }

  /**
   * Scripture's passage, folded or open (a menu open as it folds or opens
   * closes), and the place open (`open`, `{ kind, id? }`), which moves the
   * mark. With no `open` the mark stays where it is.
   */
  function update({ passage, folded: fold, open: place } = {}) {
    if (passage !== undefined) setAside("scripture", passage);
    let moved = false;
    if (fold !== undefined && Boolean(fold) !== el.classList.contains("desk-side--folded")) {
      closeMenu();
      el.classList.toggle("desk-side--folded", Boolean(fold));
      drawFold(Boolean(fold));
      moved = true;
    }
    if (place && !samePlace(place, current)) {
      current = place.id === undefined ? { kind: place.kind } : { kind: place.kind, id: String(place.id) };
      moved = true;
    }
    if (moved) markOpen();
  }
  drawFold(false);
  update({ folded });
  markOpen();

  return {
    el,
    foldButton,
    helpButton,
    newButton,
    update,
    openWidth() {
      const fold = el.classList.contains("desk-side--folded");
      el.classList.remove("desk-side--folded");
      const width = el.offsetWidth;
      el.classList.toggle("desk-side--folded", fold);
      return width;
    },
    refresh,
    placed: () => footLine.showSlot(),
    closeMenu,
    destroy() {
      closeMenu();
      clearTimeout(timer);
      seq++;
      for (const off of offs) off?.();
      startHere.destroy();
      el.remove();
    },
  };
}
