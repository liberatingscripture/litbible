// src/scripts/desk/sidebar.js
//
// Study's sidebar (Featherboa's Phase 9c; SITE-FEATHERBOA.md, "The sidebar"
// and "Study and its places"; SD-44 to SD-46, ST-17 to ST-19, ST-22, ST-68,
// SZ-23, NB-33, NB-34, SU-10, SU-11, NX-24): Study's places, left of the
// panes, top to bottom:
// - **Scripture**, the followed passage at its right ("Luke 3"). It is the
//   place this page draws, so it is marked (`aria-current`: the row's tint
//   and a green bar, kit.css), and a plain press takes focus to the working
//   pane rather than loading the page again.
// - **Notebook**, its count (what Notes' "All 128 in the Notebook" counts)
//   and a dot while there is news (what "What's new for you" counts,
//   whats-new.js's `panelLine`; Phase 10 renames it "Changed since you
//   marked it"). It carries `data-desk-notebook-item`, so the sync's dot
//   finds it as it found the title menu's "My Notebook."
// - **Sheets** and **Collections**, each its count, the three most recent
//   (newest change first), and "All sheets" or "All collections."
// - **Trash**.
// Until 9d makes them places of this page, every row but Scripture links to
// today's page, in this tab, as the header's Study menu's rows do; none can
// be dragged onto a pane (ST-68).
//
// At its foot: "New…" (New sheet… and New collection…, today's ways, in a
// new tab), Help (the help page, "Start here," which is Study's tour, and
// Feedback), the stage badge (`DESK_STAGE`, drawn here alone: Study's panes
// show none, NX-24; nothing for an empty stage), and the Notebook's foot line
// (first-use.js's `createFootLine`, the sync's slot in it), as the panel's.
// The two menus are study-tabs.js's floats, opening from the button's left.
//
// Its rows are the kit's, 32px with a mouse (`kit-row--side`, SZ-23). **It
// folds to a strip of icons, each with its word** (SD-46): the title row's
// "Fold sidebar" asks, and the page keeps the choice in its saved state
// (desk-study.mjs, `folded`). Each part a tour points at carries a
// `data-tour` name (Phase 13b).

import { QUIET_KINDS, liveRecords } from "../../lib/desk-store-core.mjs";
import { listable, withoutSheets } from "../../lib/desk-notebook.mjs";
import { sheetName, sortSheets } from "../../lib/desk-sheet-passages.mjs";
import { isOwnTemplate } from "../../lib/desk-sheets.mjs";
import { collectionName } from "../../lib/desk-collections.mjs";
import { DESK_STAGE, FEEDBACK_HREF, FEEDBACK_LABEL, HELP_HREF } from "../../lib/desk-first-use.mjs";
import { iconNode } from "../../lib/icons.mjs";
import { createFootLine } from "./first-use.js";
import { floatMenu } from "./study-tabs.js";
import { make } from "./dom.js";

/** How many of the most recent sheets and collections a group lists. */
export const RECENT = 3;

/** How long the sidebar waits after a change before it counts again (a sheet autosaves as it is typed in). */
const DELAY_MS = 400;

/** Newest change first, then by name and id: the order /collections lists them in (collection-list.js). */
const byChange = (a, b) =>
  String(b.modified ?? "").localeCompare(String(a.modified ?? "")) ||
  collectionName(a).localeCompare(collectionName(b)) ||
  (a.id < b.id ? -1 : 1);

/**
 * What the sidebar counts and lists, from the notebook's records: the
 * Notebook's count (Notes' own), and for sheets (not the reader's
 * templates) and collections, the count and the most recent.
 *
 * @param {object[]} records
 * @returns {{ notebook: number,
 *   sheets: { count: number, recent: { id: string, name: string }[] },
 *   collections: { count: number, recent: { id: string, name: string }[] } }}
 */
export function sidebarLists(records) {
  const all = Array.isArray(records) ? records : [];
  const sheets = sortSheets(all.filter((r) => r?.kind === "sheet" && !isOwnTemplate(r)));
  const collections = all.filter((r) => r?.kind === "collection").sort(byChange);
  const recent = (list, name) => list.slice(0, RECENT).map((r) => ({ id: String(r.id), name: name(r) }));
  return {
    notebook: listable(withoutSheets(liveRecords(all))).length,
    sheets: { count: sheets.length, recent: recent(sheets, sheetName) },
    collections: { count: collections.length, recent: recent(collections, collectionName) },
  };
}

/** The places, top to bottom: key, word, icon, and today's page. */
const PLACES = Object.freeze([
  { key: "scripture", word: "Scripture", icon: "read", href: "/study/" },
  { key: "notebook", word: "Notebook", icon: "notebook", href: "/notebook/" },
  { key: "sheets", word: "Sheets", icon: "sheet", href: "/sheets/", all: "All sheets", item: (id) => `/sheets/?id=${encodeURIComponent(id)}` },
  { key: "collections", word: "Collections", icon: "collection", href: "/collections/", all: "All collections", item: (id) => `/collections/?id=${encodeURIComponent(id)}` },
  { key: "trash", word: "Trash", icon: "trash", href: "/notebook/#trash" },
]);

/**
 * @param {{ store: object | null, startTour?: () => void, onScripture?: () => void,
 *   stage?: string, folded?: boolean }} options
 *   `store` null (a browser that keeps no notebook) counts nothing and hides
 *   the foot line; `startTour` is "Start here"; `onScripture` hears a plain
 *   press on Scripture; `stage` is the badge's (DESK_STAGE unless a test
 *   gives another).
 * @returns {{ el: HTMLElement, helpButton: HTMLButtonElement, newButton: HTMLButtonElement,
 *   update: (o: { passage?: string | null, folded?: boolean }) => void,
 *   refresh: () => Promise<void>, placed: () => void, closeMenu: (o?: { refocus?: boolean }) => void,
 *   destroy: () => void }}
 *   `placed` is called once the sidebar is in the page (the foot line's sync
 *   slot asks to know).
 */
export function createSidebar({ store = null, startTour = () => {}, onScripture = () => {}, stage = DESK_STAGE, folded = false } = {}) {
  const el = make("nav", "desk-side");
  el.id = "deskSidebar";
  el.setAttribute("aria-label", "Sidebar");
  el.dataset.tour = "sidebar";

  // ---- the places ----

  const list = make("ul", "desk-side__places");
  /** key → { row, aside, items } */
  const rows = {};
  for (const place of PLACES) {
    const li = make("li", "desk-side__group");
    const row = make("a", "kit-row kit-row--side desk-side__place");
    row.href = place.href;
    row.draggable = false;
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
  const scripture = rows.scripture.row;
  scripture.setAttribute("aria-current", "page");
  scripture.addEventListener("click", (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onScripture();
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
      for (const it of group.recent) r.items.append(itemRow(it.name, r.place.item(it.id)));
      r.items.append(itemRow(r.place.all, r.place.href));
    }
    if (had >= 0) {
      const links = r.items.querySelectorAll("a");
      (links[Math.min(had, links.length - 1)] ?? r.row).focus({ preventScroll: true });
    }
  }

  function itemRow(text, href) {
    const li = make("li");
    const a = make("a", "kit-row kit-row--side desk-side__item");
    a.href = href;
    a.draggable = false;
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
  const helpButton = menuButton("Help", null, "desk-side__help", "help");
  commands.append(newButton, helpButton);
  foot.append(commands);
  const word = String(stage ?? "").trim();
  if (word) {
    // The stage in words, once (NX-24): "Preview," and "Study is in preview" to a screen reader.
    const badge = make("p", "desk-side__stage");
    badge.append(make("span", "sr-only", "Study is in "), make("span", "desk-side__badge", `${word.charAt(0).toUpperCase()}${word.slice(1)}`));
    foot.append(badge);
  }
  const footLine = createFootLine({ store });
  foot.append(footLine.el);
  el.append(list, foot);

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

  newButton.addEventListener("click", () =>
    openMenu(newButton, "New", [
      // Today's ways until 9d draws both inside Study (ST-65): the Sheets
      // page with its template chooser, and the Collections page.
      away("New sheet…", "new-sheet", "/sheets/?new"),
      away("New collection…", "new-collection", "/collections/"),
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
      away(FEEDBACK_LABEL, "feedback", FEEDBACK_HREF),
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
    const lists = sidebarLists(records);
    setAside("notebook", lists.notebook || null);
    drawItems("sheets", lists.sheets);
    drawItems("collections", lists.collections);
    footLine.refresh();
    let line = null;
    try {
      line = await (await import("./whats-new.js")).panelLine(store, records);
    } catch (_) {}
    if (mine === seq) setNews(line);
  }
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(refresh, DELAY_MS);
  };
  const offs = [];
  if (store) {
    // A place and a bookmark's moves change nothing here.
    offs.push(store.subscribe(later, { except: QUIET_KINDS }));
    // "Last looked" moves on when the notebook page is opened (the dot goes).
    const offMeta = store.onMeta?.(later);
    if (offMeta) offs.push(offMeta);
    refresh();
  }

  /** Scripture's passage, and folded or open (a menu open as it folds or opens closes). */
  function update({ passage, folded: fold } = {}) {
    if (passage !== undefined) setAside("scripture", passage);
    if (fold !== undefined && Boolean(fold) !== el.classList.contains("desk-side--folded")) {
      closeMenu();
      el.classList.toggle("desk-side--folded", Boolean(fold));
    }
  }
  update({ folded });

  return {
    el,
    helpButton,
    newButton,
    update,
    refresh,
    placed: () => footLine.showSlot(),
    closeMenu,
    destroy() {
      closeMenu();
      clearTimeout(timer);
      seq++;
      for (const off of offs) off?.();
      el.remove();
    },
  };
}
