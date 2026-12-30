// src/lib/desk-study.mjs
//
// Study's model of places, panes, and tabs (Featherboa, Phase 9; SITE-FEATHERBOA.md,
// "The Study Desk" and "Study and its places"). It replaces desk-layout.mjs's
// tree of split panes. Pure: no DOM, no storage, no imports from the page's
// scripts; every function takes plain data and returns new plain data, and a
// function that can't do what it is asked returns the state it was given. The
// page reads and writes the key (`STATE_KEY`) with `readState` and `writeState`.
//
// WHAT THE STATE HOLDS
//
//   { v: 2,
//     open: { kind, id? },          the place on screen
//     scripture, notebook, trash,   one state each, always there
//     sheets: [place, ...],         one per sheet the reader has opened, the
//     collections: [place, ...],    most recent first, at most MAX_KEPT each
//     folded? }                     true while the sidebar is folded (SD-46)
//
// A place (`kind`: "scripture", "notebook", "sheet", "collection", "trash",
// the lists, "sheet-list", "collection-list", and "label-list", and "shared", a sheet
// someone shared):
//
//   { id?,             a sheet's or collection's record id
//     count,           what the title row's "Panes" control says
//     panes: [{ tabs: [tab], open: tabId|null }],
//     working,         index of the working pane (the green underline), or null in the Trash
//     widths: { "2": [fractions], "3": [...] },   each count's own widths
//     side?,           beside a sheet: the pane's width in pixels (SIDE_WIDTH when absent)
//     lit,             id of the LIT tab the reader last moved in, or null
//     lead?,           the reader's choice of LIT tab for the others to follow
//                      (Q198): its id, or "none" once they turned following off.
//                      Absent, the LIT tab that was there first leads
//     at,              the passage the following tabs share ("john 3:16"), or null
//     seq }            the next tab number
//
// Scripture's `panes` are its `count` panes (1 to 3). The Notebook, a sheet,
// and a collection have their own pane (the list, the editor, the collection)
// which is not a row of tabs, so `panes` holds exactly the one pane beside it
// and `count` (1 or 2) says whether it is shown. A pane that is hidden keeps
// its tabs, so 2 to 1 to 2 returns them. The Trash is one pane with no tabs
// and no count control: `panes` is empty. So are the lists of sheets and of
// collections (Phase 11d: "All sheets," "All collections"), and of labels
// (E338), which keep no state at all: `getPlace` gives each the same empty
// place (`LIST_PLACE`).
// So is a sheet someone shared (11d, `?shared`), which keeps nothing either:
// its sheet is in the tab's history entry (`history.state.litSharedSheet`,
// put there by sheets.astro's head script), never in the state, which never
// names it as the place open (`checkState`).
//
// A tab: { id: "t3", kind, ...what that kind keeps }. The kinds are "lit"
// (`at`, a passage; `hide`, the marks its text hides, E108), "greek"
// (`word`: { verse, t } when it was opened at a word), "footnotes", "verse",
// "mine" (the Notebook tab; kept under the id the old layouts used; `scope`),
// "search" (`query`: { q, tab? }, its question and the tab of results chosen
// in it, kept over a reload, Q211), "collection" (`collection`, a record id)
// and "sheet" (`sheet`), and "new", a New tab (NEW_KIND), which holds nothing.
//
// NO PANE IS EMPTY (BVJ, 2026-12-07): a pane of tabs left with none holds a
// New tab, whose body is the list of what the pane can show (`fillEmpty`,
// after every change and on reading), so a new pane opens on one, as the +
// after a row's tabs does (`openNewTab`). A New tab holds nothing, so it is
// the one tab that gives way: what opens over it in its pane takes its place
// (`giveWay`), and panes joined into one keep none beside other tabs
// (`joinNew`). Panes only drawn as one leave out a pane that only waits
// (`rowOf`), never a New tab the + put beside others. One alone in its pane
// doesn't close.
// A tab that follows the LIT (Notebook, Footnotes, This verse, Greek) has `pin:
// { at }` when it is pinned to a passage and no `pin` while it follows. That
// one field is both "Pin to this passage" and the "Follow reading" switch.
// While following is off, each tab that would follow is held where it is by
// `pin: { at, held: true }`, which goes when a LIT tab leads again.
//
// Widths are kept as fractions of the room the panes share, one list per
// count, because a fraction means the same thing in a window of another size
// (pixels would be clamped on every read and would drift each time the window
// changed). The one pixel width is the pane beside a sheet, which the record
// fixes at 320px while the sheet takes the rest. `columnWidths` turns either
// into pixels for the room given, never under MIN_WIDTH.

import { MARK_IDS, markList } from "./desk-lit-marks.mjs";
import { formatPassage, parsePassage, parsePlaceParam } from "./desk-passage.mjs";
import { TABS as SEARCH_TABS } from "./search-rows.mjs";

/** The localStorage key. It is the old layout's, named in /privacy. */
export const STATE_KEY = "lit-desk-layout";
export const STATE_VERSION = 2;
/** Scripture holds one to three panes (the fourth went with Phase 9). */
export const MAX_PANES = 3;
/** The narrowest a pane can be. */
export const MIN_WIDTH = 280;
/** The line between two panes. */
export const HANDLE = 6;
/** The pane beside a sheet at first. */
export const SIDE_WIDTH = 320;

/**
 * The widest the pane beside a sheet can be in `room` (the two panes' widths
 * together): a third of it, so a sheet always keeps two thirds (BVJ,
 * 2026-11-29: "Yes, cap it"), and never under MIN_WIDTH, the floor every pane
 * has. In a room under three panes' worth the floor wins, and the sheet keeps
 * a little less.
 */
export const sideMax = (room) => Math.max(MIN_WIDTH, Math.floor(room / 3));
/** How many sheets, and how many collections, keep a state of their own. */
export const MAX_KEPT = 20;
/** The reason key for a count the window can't hold (desk-layout's NEEDS_TEXT key, "Needs a wider window"). */
export const NEEDS_WIDER = "wider";

export const PLACES = Object.freeze(["scripture", "notebook", "sheet", "collection", "trash", "sheet-list", "collection-list", "label-list", "shared"]);
/**
 * Each list's place, and the kind of record it lists: the list's own pane opens
 * one of those as its place. Not the labels' ("label-list"; E338): a label is
 * no place, and opening one shows the Notebook with only what carries it.
 */
export const LISTS = Object.freeze({ "sheet-list": "sheet", "collection-list": "collection" });
/** Each list's own word in Study's address: "/study/?sheets", "/study/?collections", "/study/?labels". */
const LIST_PARAMS = Object.freeze({ "sheet-list": "sheets", "collection-list": "collections", "label-list": "labels" });
/** The list place of a kind of record ("sheet" → "sheet-list"), or null. */
export const listOf = (kind) => Object.keys(LISTS).find((k) => LISTS[k] === kind) ?? null;
export const KINDS = Object.freeze(["lit", "greek", "footnotes", "verse", "mine", "search", "collection", "sheet"]);
/** A New tab's kind: not a thing to open, so not in KINDS; every place with tabs may hold one. */
export const NEW_KIND = "new";
/** Kinds that follow the lead LIT tab (`leadLit`), unless pinned. */
export const FOLLOWERS = Object.freeze(["mine", "verse", "footnotes", "greek"]);
/** Kinds the old layouts called by another name (desk-layout's RETIRED_KINDS). */
export const RETIRED_KINDS = Object.freeze({ kept: "mine", intro: "verse" });

/** What a place's pane may offer ("What each place shows beside it"), in the order its list shows. */
const OFFERS = {
  scripture: ["lit", "greek", "footnotes", "verse", "mine", "search"],
  notebook: ["lit", "verse", "greek", "search", "collection"],
  collection: ["lit", "search", "mine"],
  sheet: ["lit", "search", "mine", "collection", "sheet"],
  trash: [],
};

const SIDE_PLACES = new Set(["notebook", "sheet", "collection"]);
/** The places that are their own pane alone: no tabs, no count, no passage (the Trash, the lists, and a shared sheet). */
const ALONE = new Set(["trash", "sheet-list", "collection-list", "label-list", "shared"]);
/** A list's place, and a shared sheet's: the same each time, since neither keeps anything (`getPlace`). */
const LIST_PLACE = Object.freeze({ count: 1, panes: Object.freeze([]), working: null, widths: Object.freeze({}), lit: null, at: null, seq: 1 });
/** Widths within a tenth of a percent of even count as even (as desk-layout's isEven did). */
const EVEN_TOL = 0.001;
const RECORD_ID = /^[A-Za-z0-9_-]{1,80}$/;
const TAB_ID = /^t\d{1,6}$/;
/** What a place's `lead` says once the reader has turned following off. */
const NONE = "none";

const clone = (v) => structuredClone(v);
const isFollower = (kind) => FOLLOWERS.includes(kind);
/** Whether a tab is a New tab. */
export const isNewTab = (tab) => tab?.kind === NEW_KIND;
const validId = (id) => typeof id === "string" && RECORD_ID.test(id);
const validAt = (at) => {
  const p = parsePassage(at);
  return p ? formatPassage(p) : null;
};
const even = (n) => Array.from({ length: n }, () => 1 / n);

// ---- what a place may show ------------------------------------------------

/** The kinds a place's pane may offer, in order; none for the Trash and for a place this code doesn't know. */
export const offers = (place) => [...(OFFERS[place] ?? [])];

/** Whether a kind may appear in a place. */
export const kindAllowed = (place, kind) => (OFFERS[place] ?? []).includes(kind);

/** Whether a tab of a kind may be kept in a place: what it offers, and a New tab wherever it offers anything. */
const tabAllowed = (place, kind) => (kind === NEW_KIND ? offers(place).length > 0 : kindAllowed(place, kind));

/**
 * "Open in this pane ▸" and a New tab's list, grouped as the record
 * groups Scripture's: Scripture, Yours, and Search on its own line. The other
 * places offer one flat group. Group keys only; the words are the page's.
 */
export function offerGroups(place) {
  const all = offers(place);
  if (place !== "scripture") return all.length ? [{ group: "all", kinds: all }] : [];
  return [
    { group: "scripture", kinds: all.filter((k) => ["lit", "greek", "footnotes", "verse"].includes(k)) },
    { group: "yours", kinds: all.filter((k) => k === "mine") },
    { group: "search", kinds: all.filter((k) => k === "search") },
  ];
}

/** The number of panes a place can be set to, or [] where it has no count (the Trash). */
export const countsFor = (place) => (place === "scripture" ? [1, 2, 3] : SIDE_PLACES.has(place) ? [1, 2] : []);

// ---- the room a count needs -----------------------------------------------

/** The window width a count of panes needs (SD-16): each at least MIN_WIDTH, with the lines between. */
export const neededWidth = (count) => count * MIN_WIDTH + (count - 1) * HANDLE;

/**
 * Which counts the room holds: `[{ count, fits, reason }]`, `reason` null or
 * "wider" (NEEDS_WIDER). `available` is the width the panes share, which the
 * page works out (the sidebar open or folded is its arithmetic, not the model's).
 */
export function countFits(place, available) {
  return countsFor(place).map((count) => {
    const fits = Number.isFinite(available) && available >= neededWidth(count);
    return { count, fits, reason: fits ? null : NEEDS_WIDER };
  });
}

/** The largest count of a place the room holds, or 1 when none does. */
export const largestFit = (place, available) =>
  countFits(place, available).filter((c) => c.fits).reduce((m, c) => Math.max(m, c.count), 1);

/** The names a pane can have in "Move this tab to", for a count: left, then middle (only with three), then right. */
export const paneNames = (count) => (count >= 3 ? ["left", "middle", "right"] : count === 2 ? ["left", "right"] : ["left"]);

// ---- building ---------------------------------------------------------------

const emptyPane = () => ({ tabs: [], open: null });

function shell(kind, id = null) {
  const alone = ALONE.has(kind);
  const p = { count: 1, panes: alone ? [] : [emptyPane()], working: alone ? null : 0, widths: {}, lit: null, at: null, seq: 1 };
  if (id) p.id = id;
  return p;
}

function mkTab(p, kind, fields = {}) {
  return { id: `t${p.seq++}`, kind, ...fields };
}

/**
 * Put a tab in a pane, at `index` in its row (the end by default); it opens
 * there when `open`, or when nothing is open. Opening over a New tab, it
 * takes that tab's place (`giveWay`), and so it does, open or not, where the
 * New tab is all the pane holds: the pane was waiting for something.
 */
function put(p, paneIndex, tab, open = true, index = Infinity) {
  const pane = p.panes[paneIndex];
  const waiting = pane.tabs.length === 1 && isNewTab(pane.tabs[0]);
  if ((open || waiting) && !isNewTab(tab)) index = giveWay(pane, index);
  const tabs = pane.tabs;
  tabs.splice(Number.isFinite(index) ? Math.min(Math.max(Math.trunc(index), 0), tabs.length) : tabs.length, 0, tab);
  if (open || pane.open === null) pane.open = tab.id;
  return tab;
}

/**
 * A New tab open in a pane gives way to a tab opening over it there: it holds
 * nothing, so it goes. Where the arriving tab goes in the row: `index`, kept
 * pointing at the same place, or the New tab's place where none was asked for.
 * Unchanged where the pane's open tab is no New tab.
 */
function giveWay(pane, index = Infinity) {
  const i = pane.tabs.findIndex((t) => t.id === pane.open);
  if (i < 0 || !isNewTab(pane.tabs[i])) return index;
  pane.tabs.splice(i, 1);
  pane.open = null;
  if (!Number.isFinite(index)) return i;
  return index > i ? index - 1 : index;
}

/**
 * Every pane of tabs holds at least one: one left with none holds a New tab,
 * open (BVJ, 2026-12-07: “instead of an empty pane”). Not in the Trash or a
 * list, which have no panes of tabs.
 */
function fillEmpty(p, kind) {
  if (!offers(kind).length) return;
  for (const pane of p.panes) {
    if (pane.tabs.length) continue;
    const tab = mkTab(p, NEW_KIND);
    pane.tabs.push(tab);
    pane.open = tab.id;
  }
}

/**
 * Panes joined into one (a lower count, or a saved place with too many) keep
 * no New tab beside other tabs, and one New tab where they had only those.
 * Where the open one went, `open` opens if it is there, else the first. A
 * narrow window only draws panes as one, and draws by `rowOf`.
 */
function joinNew(pane, open = null) {
  const real = pane.tabs.filter((t) => !isNewTab(t));
  const kept = real.length ? real : pane.tabs.slice(0, 1);
  if (kept.length === pane.tabs.length) return pane;
  pane.tabs = kept;
  if (!kept.some((t) => t.id === pane.open)) pane.open = (kept.find((t) => t.id === open) ?? kept[0])?.id ?? null;
  return pane;
}

/** Whether a pane only waits: a New tab is all it holds (`fillEmpty`, a new pane). */
const waits = (pane) => pane.tabs.length === 1 && isNewTab(pane.tabs[0]);

/**
 * The tabs of `panes` as their row draws them, each with its pane and its
 * index there. Where several are drawn as one, a pane that only waits shows
 * nothing beside the others' tabs, and one New tab where every pane waits.
 * A New tab beside other tabs in its own pane, which the + made, shows: drawn
 * as one or not, the row shows it where it is (BVJ, 2026-12-07).
 */
function rowOf(p, panes) {
  const row = panes.flatMap((k) => p.panes[k].tabs.map((tab, index) => ({ tab, pane: k, index })));
  if (panes.length < 2) return row;
  const shown = row.filter((t) => !waits(p.panes[t.pane]));
  return shown.length ? shown : row.slice(0, 1);
}

/**
 * A place as it opens the first time ("Opens with"). `ctx`: `passage` (where
 * the LIT starts, "john 3:16"; without one the page starts it at Continue
 * reading), and for a sheet `memberOf` (the ids of the collections it is in,
 * the one it was added to last at the end) and `from` (the place the reader
 * came from, `{ kind, id }`). `seq` is the first tab number: the tour's
 * place numbers its tabs past the reader's (desk-tour.js), so the page
 * never takes one of them for one of the reader's own.
 */
export function openingPlace(kind, id = null, ctx = {}) {
  const p = shell(kind, SIDE_PLACES.has(kind) && kind !== "notebook" ? id : null);
  if (Number.isInteger(ctx.seq) && ctx.seq > 1 && ctx.seq < 900000) p.seq = ctx.seq;
  const at = validAt(ctx.passage);
  if (at) p.at = at;
  const litFields = at ? { at } : {};
  const lit = () => {
    const t = mkTab(p, "lit", litFields);
    p.lit = t.id;
    return t;
  };
  if (kind === "scripture") {
    // A new reader: the LIT, and beside it the reading page's own panel.
    p.count = 2;
    p.panes = [emptyPane(), emptyPane()];
    put(p, 0, lit());
    ["mine", "footnotes", "verse", "greek"].forEach((k, i) => put(p, 1, mkTab(p, k), i === 0));
    p.working = 1;
  } else if (kind === "notebook") {
    p.count = 2;
    put(p, 0, lit());
    put(p, 0, mkTab(p, "verse"), false);
  } else if (kind === "collection") {
    p.count = 2;
    put(p, 0, lit());
    put(p, 0, mkTab(p, "search"), false);
  } else if (kind === "sheet") {
    const members = Array.isArray(ctx.memberOf) ? ctx.memberOf.filter(validId) : [];
    const from = ctx.from?.kind === "collection" && members.includes(ctx.from.id) ? ctx.from.id : null;
    const chosen = from ?? members.at(-1) ?? null;
    if (chosen) {
      p.count = 2;
      put(p, 0, mkTab(p, "collection", { collection: chosen }));
      put(p, 0, lit(), false);
      put(p, 0, mkTab(p, "search"), false);
      put(p, 0, mkTab(p, "mine"), false);
    }
    // A sheet in no collection starts with one pane, and its second opens on a New tab.
  }
  fillEmpty(p, kind);
  return p;
}

/**
 * A new reader's state (no saved state, or nothing usable): Scripture with
 * two panes, the LIT, and beside it Notebook, Footnotes, This verse, and Greek;
 * the Notebook and the Trash as they open; Scripture on screen.
 */
export function freshState(ctx = {}) {
  return {
    v: STATE_VERSION,
    open: { kind: "scripture" },
    scripture: openingPlace("scripture", null, ctx),
    notebook: openingPlace("notebook", null, ctx),
    trash: shell("trash"),
    sheets: [],
    collections: [],
  };
}

// ---- finding a place ---------------------------------------------------------

const refOf = (state, ref) => ref ?? state.open;

/** The state of a place (`{ kind, id? }`, default the open one), or null for a sheet or collection with none yet. */
export function getPlace(state, ref = null) {
  const r = refOf(state, ref);
  if (r.kind === "sheet") return state.sheets.find((e) => e.id === r.id) ?? null;
  if (r.kind === "collection") return state.collections.find((e) => e.id === r.id) ?? null;
  if (Object.hasOwn(LIST_PARAMS, r.kind) || r.kind === "shared") return LIST_PLACE;
  return state[r.kind] ?? null;
}

function putPlace(state, r, p) {
  if (r.kind === "sheet") return { ...state, sheets: state.sheets.map((e) => (e.id === r.id ? p : e)) };
  if (r.kind === "collection") return { ...state, collections: state.collections.map((e) => (e.id === r.id ? p : e)) };
  return { ...state, [r.kind]: p };
}

/**
 * The state with a place's state replaced by `p` (default the open place):
 * the page's copy of a place narrowed to the columns the room draws, which
 * the widths' functions read as the place itself (desk-page.js).
 */
export const withPlace = (state, ref, p) => putPlace(state, refOf(state, ref), p);

/** Run `fn` on a copy of a place and put the copy back; `fn` returns false to refuse (the state comes back unchanged). */
function edit(state, ref, fn) {
  const r = refOf(state, ref);
  const cur = ALONE.has(r.kind) ? null : getPlace(state, r);
  if (!cur) return state;
  const c = clone(cur);
  if (fn(c, r) === false) return state;
  fillEmpty(c, r.kind);
  holdOrRelease(c);
  return putPlace(state, r, c);
}

// ---- reading a place ---------------------------------------------------------

/** Every tab of a place in reading order (left to right, then along each row), each with its pane and index. */
export function tabsOf(p) {
  return p.panes.flatMap((pane, paneIndex) => pane.tabs.map((tab, index) => ({ tab, pane: paneIndex, index })));
}

/** One tab of a place by id: `{ tab, pane, index }` or null. */
export const findTab = (p, id) => tabsOf(p).find((t) => t.tab.id === id) ?? null;

/** A place's LIT tabs, in reading order. */
const litTabs = (p) => tabsOf(p).filter((t) => t.tab.kind === "lit").map((t) => t.tab);

/** The LIT tab the reader last moved in, else the first. Null with none. */
export function lastLit(p) {
  const all = litTabs(p);
  return all.find((t) => t.id === p.lit) ?? all[0] ?? null;
}

/** The passage the reader is at: the LIT tab's they last moved in, whichever leads, else the place's own. Null with neither. */
export const readingPassage = (p) => lastLit(p)?.at ?? p.at ?? null;

/** Whether the reader has turned following off in a place, until they make a LIT tab the lead again (Q198). */
export const followingOff = (p) => p.lead === NONE;

const tabNumber = (tab) => Number(tab.id.slice(1));

/**
 * The LIT tab the following tabs follow (Q198; BVJ, 2026-12-02): the one the
 * reader made the lead, else the one that was there first, whose number is
 * the lowest. A passage asked for elsewhere (a search, a note, an address)
 * moves this one too, so while following is off it is the one last moved in.
 * Null with no LIT tab.
 */
export function leadLit(p) {
  if (followingOff(p)) return lastLit(p);
  const all = litTabs(p);
  return all.find((t) => t.id === p.lead)
    ?? all.reduce((first, t) => (first && tabNumber(first) < tabNumber(t) ? first : t), null);
}

/**
 * Whether a LIT tab is the lead, or null where there is nothing to choose: it
 * is the only LIT tab, and it is followed. While following is off it is
 * false even for one alone, which is where the reader turns it on again.
 */
export function isLead(p, tabId) {
  if (followingOff(p)) return false;
  return litTabs(p).length > 1 ? leadLit(p).id === tabId : null;
}

/** The passage the following tabs share: the lead LIT tab's, else the place's own (set with the picker). Null with neither. */
export const followedPassage = (p) => leadLit(p)?.at ?? p.at ?? null;

/** Whether a tab follows the LIT (it is a follower and not pinned). */
export const isFollowing = (tab) => isFollower(tab.kind) && !tab.pin;

/** Whether a tab follows, or would if a LIT tab led: a follower the reader hasn't pinned themself. */
export const unpinned = (tab) => isFollower(tab.kind) && (!tab.pin || tab.pin.held === true);

/** While following is off, hold each tab that would follow at `at`, where it is; else let go of every tab so held. */
function holdOrRelease(p, at = followedPassage(p)) {
  const off = followingOff(p);
  for (const { tab } of tabsOf(p)) {
    if (off && isFollowing(tab)) tab.pin = { at, held: true };
    else if (!off && tab.pin?.held) delete tab.pin;
  }
}

/** The passage a tab shows: a pinned tab's own, a following tab's the shared one; null for kinds with none. */
export function passageOf(p, tab) {
  if (!isFollower(tab.kind)) return tab.kind === "lit" ? tab.at ?? null : null;
  return tab.pin ? tab.pin.at ?? null : followedPassage(p);
}

/** The pane count the title row shows for a place. */
export const paneCount = (p) => (p.panes.length ? p.count : 0);

/** The marks a LIT tab hides, in the table's order; none for another kind. */
export const tabHides = (tab) => (tab?.kind === "lit" ? markList(tab.hide) : []);

// ---- drawing a place ------------------------------------------------------------

/**
 * The panes as the page draws them in a room that holds only `shown` of them
 * (SD-15: a saved count wider than the window isn't forced down). The first
 * `shown - 1` panes are as they are; the last drawn pane holds its own tabs
 * and then the hidden panes' tabs, in order, and shows the working pane's open
 * tab when the working pane is one of them. Each drawn pane lists the panes it
 * stands for (`from`); `working` is the drawn index. Nothing is changed: the
 * place keeps its count, so a wider window draws every pane again.
 */
export function drawnPanes(p, shown) {
  const n = Math.max(1, Math.min(Math.trunc(shown) || 1, p.panes.length));
  const panes = p.panes.slice(0, n - 1).map((pane, i) => ({ tabs: pane.tabs.slice(), open: pane.open, from: [i] }));
  const rest = p.panes.slice(n - 1);
  if (rest.length) {
    const from = rest.map((_, k) => n - 1 + k);
    const tabs = rowOf(p, from).map((t) => t.tab);
    const open = openIn(p, from);
    panes.push({ tabs, open: tabs.some((t) => t.id === open) ? open : tabs[0]?.id ?? null, from });
  }
  return { panes, working: p.working === null ? null : Math.min(p.working, n - 1) };
}

/**
 * Which tabs of a row show when they don't all fit (SD-27, "2 more ▾"):
 * `widths` are the tabs' widths in order, `room` the row's room for tabs, and
 * `more` the width of the button the rest fold into. All show when all fit;
 * otherwise as many as fit from the left beside the button, and the open tab
 * (`open`, an index) always shows, in its place, taking the room of the last
 * ones that fit. The indexes that show, in order.
 */
export function foldTabs(widths, room, open, more) {
  const total = widths.reduce((a, b) => a + b, 0);
  if (total <= room) return widths.map((_, i) => i);
  const limit = room - more;
  const shown = [];
  let used = 0;
  for (let i = 0; i < widths.length && used + widths[i] <= limit; i++) {
    shown.push(i);
    used += widths[i];
  }
  if (Number.isInteger(open) && open >= 0 && open < widths.length && !shown.includes(open)) {
    while (shown.length && used + widths[open] > limit) used -= widths[shown.pop()];
    shown.push(open);
  }
  return shown.sort((a, b) => a - b);
}

// ---- opening, selecting, moving, closing -------------------------------------

/** Whether an existing tab is the thing being opened. */
function sameThing(tab, thing) {
  if (tab.kind !== thing.kind) return false;
  if (thing.kind === "sheet") return tab.sheet === thing.sheet;
  if (thing.kind === "collection") return tab.collection === thing.collection;
  if (thing.kind === "lit" && thing.at) {
    const a = parsePassage(tab.at);
    const b = parsePassage(thing.at);
    return Boolean(a && b && a.bookKey === b.bookKey && a.chapter === b.chapter);
  }
  return true;
}

/** The fields a new tab of a kind starts with, from the thing opened. */
function fieldsFor(thing) {
  if (thing.kind === "lit") return thing.at ? { at: thing.at } : {};
  if (thing.kind === "sheet") return { sheet: thing.sheet };
  if (thing.kind === "collection") return { collection: thing.collection };
  if (thing.kind === "greek" && thing.word) return { word: thing.word };
  return {};
}

const cleanWord = (w) =>
  w && Number.isInteger(w.verse) && Number.isInteger(w.t) && w.verse > 0 && w.t > 0 && w.verse < 1000 && w.t < 1000
    ? { verse: w.verse, t: w.t }
    : null;

function cleanThing(thing) {
  if (!thing || typeof thing.kind !== "string" || !KINDS.includes(thing.kind)) return null;
  const t = { kind: thing.kind };
  if (t.kind === "lit" && thing.at != null) {
    const at = validAt(thing.at);
    if (!at) return null;
    t.at = at;
  }
  if (t.kind === "sheet") {
    if (!validId(thing.sheet)) return null;
    t.sheet = thing.sheet;
  }
  if (t.kind === "collection") {
    if (!validId(thing.collection)) return null;
    t.collection = thing.collection;
  }
  if (t.kind === "greek" && thing.word) {
    const word = cleanWord(thing.word);
    if (word) t.word = word;
  }
  return t;
}

/** The LIT tab the reader last moved in; the shared passage goes with it unless another is the lead. */
function moveLead(p, tab) {
  p.lit = tab.id;
  if (tab.at && leadLit(p)?.id === tab.id) p.at = tab.at;
}

/** Show the pane beside a place's own (the Notebook, a sheet, a collection) once something opens in it. */
function showSide(p, kind) {
  if (SIDE_PLACES.has(kind) && p.count < 2) p.count = 2;
}

/**
 * Open a thing in a place (SD-30). `thing`: `{ kind, at? }` for the LIT,
 * `{ kind: "sheet", sheet }`, `{ kind: "collection", collection }`, or just
 * a kind. If a tab for it is open in any pane its tab comes forward (a LIT tab
 * of the same chapter takes the passage's verse); otherwise a new tab goes to
 * the working pane, or to `pane` when one is named. Nothing is replaced, and
 * the working pane does not change. `fresh` adds a tab even when one is open
 * (two LIT tabs to compare, two searches); a fresh LIT tab is the one last
 * moved in only where no LIT tab is, since it opens where the reader already
 * is (the page hands it that passage). In the Notebook, a sheet, and a
 * collection the second pane opens if there was one pane. `after`, a tab's
 * id, opens it right after that tab in its pane (GK-19: the Greek tab's
 * searches go to the Search tab after it): the tab there when it is the
 * thing (unless `fresh`), else a new one there; an id no tab has is ignored.
 * `forward` false leaves each pane's open tab as it was, so what opens waits
 * behind the one being read (Q201). A thing the place can't show, or a sheet
 * beside itself, leaves the state as it was.
 */
export function openThing(state, ref, thing, { pane = null, fresh = false, after = null, forward = true } = {}) {
  const want = cleanThing(thing);
  return edit(state, ref, (c, r) => {
    if (!want || !kindAllowed(r.kind, want.kind)) return false;
    if (want.kind === "sheet" && want.sheet === r.id) return false;
    const prev = after ? findTab(c, after) : null;
    let found = null;
    if (prev) {
      const next = c.panes[prev.pane].tabs[prev.index + 1];
      if (!fresh && next && sameThing(next, want)) found = { tab: next, pane: prev.pane };
    } else if (!fresh) found = tabsOf(c).find((t) => sameThing(t.tab, want)) ?? null;
    if (found) {
      if (forward) c.panes[found.pane].open = found.tab.id;
      if (want.kind === "lit" && want.at) {
        found.tab.at = want.at;
        moveLead(c, found.tab);
      }
      if (want.kind === "greek" && want.word) found.tab.word = want.word;
      showSide(c, r.kind);
      return true;
    }
    const index = prev ? prev.pane : Number.isInteger(pane) && pane >= 0 && pane < c.panes.length ? pane : c.working;
    const tab = put(c, index, mkTab(c, want.kind, fieldsFor(want)), forward, prev ? prev.index + 1 : Infinity);
    if (want.kind === "lit" && ((want.at && !fresh) || !c.lit)) moveLead(c, tab);
    showSide(c, r.kind);
    return true;
  });
}

/**
 * Take the LIT to a passage: the lead LIT tab comes forward and moves there,
 * else a LIT tab opens at it (the Notebook's "choosing a note takes the LIT
 * tab beside it to the note's verse," and with one pane it opens the second).
 */
export function goTo(state, ref, at) {
  const to = validAt(at);
  if (!to) return state;
  return edit(state, ref, (c, r) => {
    if (!kindAllowed(r.kind, "lit")) return false;
    const lead = leadLit(c);
    if (!lead) {
      const tab = put(c, c.working, mkTab(c, "lit", { at: to }));
      moveLead(c, tab);
    } else {
      const loc = findTab(c, lead.id);
      c.panes[loc.pane].open = lead.id;
      loc.tab.at = to;
      moveLead(c, loc.tab);
    }
    c.at = to;
    showSide(c, r.kind);
  });
}

/**
 * Bring tab `tabId` forward where the reader sees it beside tab `fromId`
 * (the record's "The passage beside it," and Q201): in its own pane when the
 * page draws that apart from `fromId`'s, else moved to the drawn pane beside
 * (the next, else the one before), else, in Scripture drawn as one pane where
 * `fits` panes would fit and two do, into a second pane opened for it; with
 * no room beside, it comes forward over `fromId`. `shown` is how many panes
 * the page draws (`drawnPanes`). The working pane stays. False when nothing
 * changed.
 */
function forwardBeside(c, r, tabId, fromId, { shown = c.panes.length, fits = 1 } = {}) {
  const loc = findTab(c, tabId);
  if (!loc) return false;
  const from = fromId && fromId !== tabId ? findTab(c, fromId) : null;
  const n = Math.max(1, Math.min(Math.trunc(shown) || 1, c.panes.length));
  const drawn = (i) => Math.min(i, n - 1);
  const forward = () => {
    if (c.panes[loc.pane].open === tabId) return false;
    c.panes[loc.pane].open = tabId;
    return true;
  };
  if (!from || drawn(loc.pane) !== drawn(from.pane)) return forward();
  const d = drawn(from.pane);
  let to = d + 1 < n ? d + 1 : d > 0 ? d - 1 : null;
  if (to === null && r.kind === "scripture" && n === 1 && c.panes.length === 1 && fits >= 2) {
    c.panes.push(emptyPane());
    c.count = 2;
    to = 1;
  }
  if (to === null) return forward();
  const src = c.panes[loc.pane];
  src.tabs.splice(loc.index, 1);
  if (src.open === tabId) src.open = (src.tabs[loc.index] ?? src.tabs[loc.index - 1])?.id ?? null;
  const dest = c.panes[to];
  dest.tabs.splice(placeIn(dest.tabs, giveWay(dest)), 0, loc.tab);
  dest.open = tabId;
  return true;
}

/**
 * Show a tab beside another, as `forwardBeside` does: the Footnotes tab at a
 * note beside the LIT tab whose letter asked, a Greek tab beside the LIT
 * tab whose run of drafts asked (WB-32). `opts`: `{ shown, fits }`.
 */
export function showBeside(state, ref, tabId, fromId, opts = {}) {
  return edit(state, ref, (c, r) => forwardBeside(c, r, tabId, fromId, opts));
}

/**
 * Take the LIT to a passage from a list in tab `fromId` (a Search tab's row):
 * `goTo`'s move, with the LIT tab shown beside the list rather than over it
 * (`forwardBeside`; with no LIT tab, one opens in the working pane and goes
 * there too). `opts`: `{ shown, fits }`.
 */
export function goToBeside(state, ref, at, fromId, opts = {}) {
  const to = validAt(at);
  if (!to) return state;
  return edit(state, ref, (c, r) => {
    if (!kindAllowed(r.kind, "lit")) return false;
    let lead = leadLit(c);
    if (lead) lead.at = to;
    else lead = put(c, c.working, mkTab(c, "lit", { at: to }), false);
    moveLead(c, lead);
    c.at = to;
    forwardBeside(c, r, lead.id, fromId, opts);
    showSide(c, r.kind);
  });
}

/** The reader's click on a tab: it comes forward in its pane, the pane becomes the working one, and a LIT tab is the one last moved in. */
export function selectTab(state, ref, tabId) {
  return edit(state, ref, (c) => {
    const loc = findTab(c, tabId);
    if (!loc) return false;
    c.panes[loc.pane].open = tabId;
    c.working = loc.pane;
    if (loc.tab.kind === "lit") moveLead(c, loc.tab);
  });
}

/**
 * Bring a tab forward in its pane, as opening what is already open does
 * (SD-30), with nothing else changed: the working pane (Q112) and the LIT tab
 * the others follow stay. Beside a place's own pane, the pane of tabs shows
 * if it was hidden. Unchanged when it is forward and showing already.
 */
export function bringForward(state, ref, tabId) {
  return edit(state, ref, (c, r) => {
    const loc = findTab(c, tabId);
    if (!loc) return false;
    const hidden = SIDE_PLACES.has(r.kind) && c.count < 2;
    if (c.panes[loc.pane].open === tabId && !hidden) return false;
    c.panes[loc.pane].open = tabId;
    showSide(c, r.kind);
  });
}

/** Choose the working pane (where something new opens). */
export function setWorking(state, ref, index) {
  return edit(state, ref, (c) => {
    if (!Number.isInteger(index) || index < 0 || index >= c.panes.length) return false;
    c.working = index;
  });
}

/**
 * Move a tab to a pane at an index (the end by default). The tab opens in its
 * new pane, and that pane becomes the working one. `index` is the tab's place
 * in the row afterward. To the pane it is in, it is `reorderTab`.
 */
export function moveTab(state, ref, tabId, toPane, index = Infinity) {
  const here = getPlace(state, ref);
  if (here && findTab(here, tabId)?.pane === toPane) return reorderTab(state, ref, tabId, index);
  return edit(state, ref, (c, r) => {
    const loc = findTab(c, tabId);
    if (!loc || !Number.isInteger(toPane) || toPane < 0 || toPane >= c.panes.length) return false;
    const from = c.panes[loc.pane];
    from.tabs.splice(loc.index, 1);
    if (from.open === tabId) from.open = (from.tabs[loc.index] ?? from.tabs[loc.index - 1])?.id ?? null;
    const to = c.panes[toPane];
    let at = Number.isFinite(index) ? placeIn(to.tabs, index) : Infinity;
    if (!isNewTab(loc.tab)) at = giveWay(to, at);
    to.tabs.splice(placeIn(to.tabs, at), 0, loc.tab);
    to.open = tabId;
    c.working = toPane;
    showSide(c, r.kind);
  });
}

/** An index as a place in a row of tabs: whole, and within it; the end for none. */
const placeIn = (tabs, index) => Math.min(Math.max(Number.isFinite(index) ? Math.trunc(index) : tabs.length, 0), tabs.length);

/**
 * Put a tab at an index of its own row (BVJ, 2026-12-03; Q457): its place in
 * the row afterward. Only the order changes: each pane's open tab, the working
 * pane, the LIT tab that leads, and what follows it stay as they were.
 *
 * `among` are the panes drawn as the row (`drawnPanes`'s `from`), its own pane
 * alone unless given. Where a narrow window draws several as one, the index is
 * in that whole row, and a tab moved past where two of them meet joins the pane
 * it lands in. The tab the row shows keeps its pane, and the tabs it passed
 * come to it, or the row would show another and the working pane could change.
 */
export function reorderTab(state, ref, tabId, index, among = null) {
  return edit(state, ref, (c) => {
    const loc = findTab(c, tabId);
    if (!loc) return false;
    const panes = among?.includes(loc.pane) ? among.filter((k) => k >= 0 && k < c.panes.length) : [loc.pane];
    // The row as it shows: a pane that only waits keeps its New tab, below.
    const row = rowOf(c, panes).map(({ tab, pane }) => ({ tab, pane }));
    const was = row.findIndex((t) => t.tab.id === tabId);
    const [me] = row.splice(was, 1);
    const at = placeIn(row, index);
    if (at === was) return false;
    const first = row[at - 1]?.pane ?? panes[0];
    const last = row[at]?.pane ?? panes.at(-1);
    const pane = Math.min(Math.max(me.pane, first), last);
    if (pane !== me.pane && openIn(c, panes) === tabId) {
      row.forEach((t, k) => { t.pane = k < at ? Math.min(t.pane, me.pane) : Math.max(t.pane, me.pane); });
    } else me.pane = pane;
    row.splice(at, 0, me);
    for (const k of panes) {
      const p = c.panes[k];
      const kept = row.filter((t) => t.pane === k).map((t) => t.tab);
      // A pane left with nothing keeps its New tab (no pane is empty).
      const tabs = kept.length ? kept : p.tabs.filter(isNewTab).slice(0, 1);
      if (!tabs.some((t) => t.id === p.open)) {
        // Its open tab went to another pane: the neighbor opens, as when one closes.
        const i = p.tabs.findIndex((t) => t.id === p.open);
        const near = [...p.tabs.slice(i + 1), ...p.tabs.slice(0, Math.max(i, 0)).reverse()].find((t) => tabs.includes(t));
        p.open = (near ?? tabs[0])?.id ?? null;
      }
      p.tabs = tabs;
    }
  });
}

/**
 * The tab shown by panes drawn as one: the working pane's, where it is one of
 * them, else the first open one (`drawnPanes`). Where several are drawn as one,
 * a pane that only waits, which the row leaves out (`rowOf`), yields to an
 * open tab that shows.
 */
function openIn(p, panes) {
  const order = panes.includes(p.working) ? [p.working, ...panes] : panes;
  const opens = order.map((k) => ({ k, tab: p.panes[k].tabs.find((t) => t.id === p.panes[k].open) })).filter((o) => o.tab);
  const shown = panes.length > 1 ? opens.find((o) => !waits(p.panes[o.k])) ?? opens[0] : opens[0];
  return shown?.tab.id ?? null;
}

/**
 * A tab let go between the tabs of a drawn pane's row (pane-move.js; Q457).
 * `from` are the panes the row stands for, `at` how many of the tabs that show
 * come before the place it was let go (itself left out), and `after` the last
 * of those, or null.
 *
 * The row draws what doesn't fit as "2 more" after the tabs that show, so the
 * folded ones count as after them, and the tab lands where it was seen to. An
 * open tab shown ahead of ones folded before it (`foldTabs`) keeps its own
 * place, except where the tab lands just after it: then it takes the place it
 * was drawn in, or the tab would land among the folded ones, out of sight.
 *
 * In its own row only the order changes (`reorderTab`). From another pane it
 * moves as `moveTab` moves it: to the pane of the tab before it, or at the
 * row's end to the end of the last pane the row stands for, where a drop on
 * the rest of the pane goes.
 */
export function dropTab(state, ref, tabId, { from, at, after = null }) {
  const p = getPlace(state, ref);
  const loc = p && findTab(p, tabId);
  if (!loc || !from?.every((k) => p.panes[k])) return state;
  const row = (q) => rowOf(q, from).map(({ tab, pane, index }) => ({ id: tab.id, pane, index }));
  const own = from.includes(loc.pane);
  let next = state;
  const rest = row(p).filter((t) => t.id !== tabId);
  if (after && rest.findIndex((t) => t.id === after) > at - 1) {
    // Its place counts the tab let go, which shows before it.
    next = reorderTab(next, ref, after, at - 1 + (own ? 1 : 0), from);
  }
  if (own) return reorderTab(next, ref, tabId, at, from);
  const tabs = row(getPlace(next, ref));
  if (at >= tabs.length) return moveTab(next, ref, tabId, from.at(-1));
  const beside = at > 0 ? tabs[at - 1] : tabs[0];
  return moveTab(next, ref, tabId, beside.pane, at > 0 ? beside.index + 1 : beside.index);
}

/** "Move this tab to" Left, Middle, or Right (`paneNames`): to the end of that pane. */
export function moveTabTo(state, ref, tabId, name) {
  const p = getPlace(state, ref);
  const i = p ? paneNames(p.panes.length).indexOf(name) : -1;
  return i < 0 ? state : moveTab(state, ref, tabId, i);
}

/** The panes a tab can be moved to from where it is: `[{ name, pane }]`, empty where the place has one pane of tabs. */
export function moveTargets(state, ref, tabId) {
  const p = getPlace(state, ref);
  const loc = p && findTab(p, tabId);
  if (!loc || p.panes.length < 2) return [];
  return paneNames(p.panes.length).map((name, pane) => ({ name, pane })).filter((t) => t.pane !== loc.pane);
}

/**
 * Whether a tab can go to a new pane at the right (BVJ, 2026-12-03; Q461):
 * only in Scripture, under MAX_PANES, where `available` (the room the panes
 * share, as `setCount` takes it) holds one more, and never for the only tab
 * of the last pane, which would leave the same tabs with a New tab where
 * it was.
 */
export function canMoveToNewPane(state, ref, tabId, available = null) {
  const r = refOf(state, ref);
  const p = r.kind === "scripture" ? getPlace(state, r) : null;
  const loc = p && findTab(p, tabId);
  if (!loc || p.count >= MAX_PANES || p.panes.length !== p.count) return false;
  if (available !== null && !(available >= neededWidth(p.count + 1))) return false;
  return !(loc.pane === p.panes.length - 1 && p.panes[loc.pane].tabs.length === 1);
}

/**
 * A tab moved to a new pane at the right (Q461): the count goes up by one, as
 * "Panes 1 2 3" would put it, and the tab moves there as `moveTab` moves it,
 * open, its pane the working one. Where `canMoveToNewPane` says no, the state
 * comes back unchanged.
 */
export function moveToNewPane(state, ref, tabId, { available = null } = {}) {
  if (!canMoveToNewPane(state, ref, tabId, available)) return state;
  const count = getPlace(state, ref).count;
  return moveTab(setCount(state, ref, count + 1, { available }), ref, tabId, count);
}

/**
 * Close a tab. If it was open, its neighbor opens (the next, else the
 * previous). A pane left with no tabs holds a New tab (`fillEmpty`), and a
 * New tab alone in its pane doesn't close (`canClose`). Closing the lead LIT
 * has the others follow the one that was there first of those left (Q198);
 * with none left the shared passage stays.
 */
export function closeTab(state, ref, tabId) {
  return edit(state, ref, (c) => {
    const loc = findTab(c, tabId);
    if (!loc || !closable(c, loc)) return false;
    const led = leadLit(c)?.id === tabId;
    const pane = c.panes[loc.pane];
    pane.tabs.splice(loc.index, 1);
    if (pane.open === tabId) pane.open = (pane.tabs[loc.index] ?? pane.tabs[loc.index - 1])?.id ?? null;
    if (c.lead === tabId) delete c.lead;
    if (c.lit === tabId) c.lit = litTabs(c)[0]?.id ?? null;
    if (led && loc.tab.at) c.at = loc.tab.at;
  });
}

/** Whether a found tab can close: all but a New tab alone in its pane, which a closed one would only bring back. */
const closable = (p, loc) => !(isNewTab(loc.tab) && p.panes[loc.pane].tabs.length === 1);

/** Whether a tab can close (its × and More's Close show): every tab but a New tab alone in its pane. */
export function canClose(state, ref, tabId) {
  const p = getPlace(state, ref);
  const loc = p && findTab(p, tabId);
  return Boolean(loc) && closable(p, loc);
}

/**
 * The + after a pane's tabs (BVJ, 2026-12-07): a New tab at the end of the
 * row, open, its pane the working one. `panes` is a pane's index, or the
 * panes a drawn row stands for (`drawnPanes`'s `from`), where the tab goes to
 * the last that shows anything (`rowOf`), the row's end. A row holding a New
 * tab already brings that one forward instead. Beside a place's own pane, the
 * pane of tabs shows if it was hidden.
 */
export function openNewTab(state, ref, panes) {
  return edit(state, ref, (c, r) => {
    const list = [panes].flat();
    if (!offers(r.kind).length || !list.length || !list.every((k) => Number.isInteger(k) && k >= 0 && k < c.panes.length)) return false;
    const shows = list.length > 1 ? list.filter((k) => !waits(c.panes[k])) : list;
    const row = shows.length ? shows : list.slice(0, 1);
    const had = row.map((k) => ({ k, tab: c.panes[k].tabs.find(isNewTab) })).find((o) => o.tab);
    const index = had?.k ?? row.at(-1);
    if (had) c.panes[index].open = had.tab.id;
    else put(c, index, mkTab(c, NEW_KIND));
    c.working = index;
    showSide(c, r.kind);
  });
}

// ---- the count -----------------------------------------------------------------

/**
 * Set a place's pane count (SD-33). Scripture keeps everything: going down
 * moves the closed panes' tabs into the last pane still open, in order, with
 * that pane's open tab still open (or the closed one's, where it showed a
 * New tab, which goes: `joinNew`); a new pane opens on a New tab. The Notebook, a
 * sheet, and a collection show or hide their one pane beside (hidden, it
 * keeps its tabs). A count the place doesn't have, or one `available` (the
 * room the panes share) can't hold, leaves the state as it was.
 */
export function setCount(state, ref, count, { available = null } = {}) {
  return edit(state, ref, (c, r) => {
    if (!countsFor(r.kind).includes(count) || count === c.count) return false;
    if (available !== null && !(available >= neededWidth(count))) return false;
    if (r.kind === "scripture") {
      while (c.panes.length < count) c.panes.push(emptyPane());
      while (c.panes.length > count) {
        const gone = c.panes.pop();
        const last = c.panes[c.panes.length - 1];
        last.tabs.push(...gone.tabs);
        if (last.open === null) last.open = gone.open;
        joinNew(last, gone.open);
      }
      if (c.working >= count) c.working = count - 1;
    }
    c.count = count;
  });
}

// ---- widths ----------------------------------------------------------------------

/** Whole-pixel widths for weights over `room`, none under MIN_WIDTH, summing to `room` exactly. */
function fit(weights, room) {
  const n = weights.length;
  const px = Array(n).fill(0);
  const fixed = new Set();
  for (;;) {
    const free = [...weights.keys()].filter((i) => !fixed.has(i));
    const total = free.reduce((a, i) => a + weights[i], 0) || free.length;
    const left = room - fixed.size * MIN_WIDTH;
    let again = false;
    for (const i of free) {
      px[i] = ((weights[i] || 1 / free.length) / total) * left;
      if (px[i] < MIN_WIDTH) {
        fixed.add(i);
        again = true;
      }
    }
    if (!again) break;
  }
  for (const i of fixed) px[i] = MIN_WIDTH;
  const whole = px.map(Math.floor);
  let rest = room - whole.reduce((a, b) => a + b, 0);
  [...px.keys()].sort((a, b) => px[b] - whole[b] - (px[a] - whole[a]) || a - b).forEach((i) => {
    if (rest > 0) {
      whole[i] += 1;
      rest -= 1;
    }
  });
  return whole;
}

const weightsOf = (p) => {
  const w = p.widths?.[String(p.count)];
  return Array.isArray(w) && w.length === p.count ? w : even(p.count);
};

/**
 * The pixel width of each column in the room `available`, left to right: the
 * panes, and in the Notebook, a sheet, and a collection the place's own pane
 * first and the one beside it second. They sum to `available` less the lines
 * between (HANDLE each), none under MIN_WIDTH. Where the room can't hold
 * them, every column is MIN_WIDTH and the page scrolls. Beside a sheet the
 * pane beside keeps its own width, at most a third of the room (`sideMax`),
 * and the sheet takes the rest.
 */
export function columnWidths(state, ref, available) {
  const p = getPlace(state, ref);
  if (!p || !p.panes.length || p.count < 2) return [Math.max(0, Math.floor(available))];
  const n = p.count;
  const room = Math.floor(available) - HANDLE * (n - 1);
  if (room < n * MIN_WIDTH) return Array(n).fill(MIN_WIDTH);
  const r = refOf(state, ref);
  if (r.kind === "sheet") {
    const side = Math.min(Math.max(Math.round(p.side ?? SIDE_WIDTH), MIN_WIDTH), sideMax(room), room - MIN_WIDTH);
    return [room - side, side];
  }
  return fit(weightsOf(p), room);
}

/**
 * How far the line after column `index` can go: `{ min, max, value }`, the
 * left column's width in pixels (the line's menu stops where the line does,
 * E189). Null where there is no such line or the room can't hold the columns.
 * Beside a sheet the line stops where the pane beside reaches a third
 * (`sideMax`), so the sheet, on the left, never goes under two thirds.
 */
export function lineBounds(state, ref, index, available) {
  const p = getPlace(state, ref);
  if (!p || p.count < 2 || !Number.isInteger(index) || index < 0 || index >= p.count - 1) return null;
  if (Math.floor(available) - HANDLE * (p.count - 1) < p.count * MIN_WIDTH) return null;
  const px = columnWidths(state, ref, available);
  const pair = px[index] + px[index + 1];
  const min = refOf(state, ref).kind === "sheet" ? pair - sideMax(pair) : MIN_WIDTH;
  return { min, max: pair - MIN_WIDTH, value: px[index] };
}

/** Weights as fractions of their sum to four places, the last taking what is left: what a saved state keeps, so it reads back the same. */
function fractions(w) {
  const sum = w.reduce((a, b) => a + b, 0);
  const f = w.map((x) => Math.round((x / sum) * 10000) / 10000);
  f[f.length - 1] = Math.round((1 - f.slice(0, -1).reduce((a, b) => a + b, 0)) * 10000) / 10000;
  return f;
}

function storeWidths(c, r, px) {
  if (r.kind === "sheet") {
    const side = px[1];
    if (side === SIDE_WIDTH) delete c.side;
    else c.side = side;
    return;
  }
  const f = fractions(px);
  const key = String(c.count);
  if (f.every((x) => Math.abs(x - 1 / f.length) < EVEN_TOL)) delete c.widths[key];
  else c.widths[key] = f;
}

/**
 * Drag the line after column `index` by `deltaPx` (also the menu's steps).
 * Only the two columns beside it change, and neither goes under MIN_WIDTH.
 * The count remembers its own widths.
 */
export function dragLine(state, ref, index, deltaPx, available) {
  const bounds = lineBounds(state, ref, index, available);
  if (!bounds || !Number.isFinite(deltaPx)) return state;
  const px = columnWidths(state, ref, available);
  const pair = px[index] + px[index + 1];
  const left = Math.min(Math.max(Math.round(px[index] + deltaPx), bounds.min), bounds.max);
  px[index] = left;
  px[index + 1] = pair - left;
  return edit(state, ref, (c, r) => storeWidths(c, r, px));
}

/** Whether a line already stands at its default (its pane pair shares evenly; beside a sheet, 320px): for a Reset that has nothing to do. */
export function lineIsDefault(state, ref, index) {
  const p = getPlace(state, ref);
  const r = refOf(state, ref);
  if (!p || p.count < 2 || index < 0 || index >= p.count - 1) return true;
  if (r.kind === "sheet") return (p.side ?? SIDE_WIDTH) === SIDE_WIDTH;
  const w = weightsOf(p);
  return Math.abs(w[index] - w[index + 1]) < EVEN_TOL;
}

/** Reset one line (E189): its two panes share their room evenly again; beside a sheet, the pane returns to 320px. */
export function resetLine(state, ref, index) {
  if (lineIsDefault(state, ref, index)) return state;
  return edit(state, ref, (c, r) => {
    if (r.kind === "sheet") {
      delete c.side;
      return;
    }
    const w = weightsOf(c).slice();
    const half = (w[index] + w[index + 1]) / 2;
    w[index] = half;
    w[index + 1] = half;
    const f = fractions(w);
    if (f.every((x) => Math.abs(x - 1 / f.length) < EVEN_TOL)) delete c.widths[String(c.count)];
    else c.widths[String(c.count)] = f;
  });
}

// ---- following -------------------------------------------------------------------

/** A LIT tab's reader moved to a passage: the tab keeps it, and it is the one last moved in. */
export function setLitAt(state, ref, tabId, at) {
  const to = validAt(at);
  return edit(state, ref, (c) => {
    const loc = findTab(c, tabId);
    if (!to || !loc || loc.tab.kind !== "lit") return false;
    loc.tab.at = to;
    moveLead(c, loc.tab);
  });
}

/**
 * Make a LIT tab the lead (Q198; BVJ, 2026-12-02): the others follow it,
 * whichever LIT tab the reader moves in. One at most, so another made the
 * lead takes its place. `on` false, for the one that leads, turns following
 * off: every tab stays where it is, and moves only by itself, until a LIT tab
 * is made the lead again. The tabs the reader pinned stay pinned throughout.
 */
export function setLead(state, ref, tabId, on) {
  return edit(state, ref, (c) => {
    const is = findTab(c, tabId)?.tab.kind === "lit" ? isLead(c, tabId) : null;
    if (is === null || is === Boolean(on)) return false;
    const at = followedPassage(c);
    c.lead = on ? tabId : NONE;
    holdOrRelease(c, at);
    c.at = followedPassage(c);
  });
}

/** The place's own passage, chosen with the picker when no LIT tab leads (the followers share it). */
export function setPlacePassage(state, ref, at) {
  const to = validAt(at);
  return edit(state, ref, (c) => {
    if (!to || c.at === to) return false;
    c.at = to;
  });
}

/**
 * The one state behind "Pin to this passage" and "Follow reading": a following
 * tab with `follows` false is pinned to the passage it is on now; with true it
 * follows again. Only a follower can be pinned, and nothing changes while
 * following is off (`setLead`), with no LIT tab to follow.
 */
export function setFollowing(state, ref, tabId, follows) {
  return edit(state, ref, (c) => {
    const loc = findTab(c, tabId);
    if (!loc || !isFollower(loc.tab.kind) || followingOff(c) || isFollowing(loc.tab) === Boolean(follows)) return false;
    if (follows) delete loc.tab.pin;
    else loc.tab.pin = { at: followedPassage(c) };
  });
}

/**
 * A pinned or held tab's own passage, moved from the tab itself (its picker,
 * This verse's Previous and Next, a footnote's verse): only that tab moves.
 * Unchanged for a tab that follows, or one already there.
 */
export function setPinnedAt(state, ref, tabId, at) {
  const to = validAt(at);
  return edit(state, ref, (c) => {
    const loc = findTab(c, tabId);
    if (!to || !loc?.tab.pin || loc.tab.pin.at === to) return false;
    loc.tab.pin = { ...loc.tab.pin, at: to };
  });
}

/** Show or hide one mark in one LIT tab (its "Show" menu, E108). Unchanged for another kind, an unknown mark, or a mark already so. */
export function setTabMark(state, ref, tabId, mark, on) {
  return edit(state, ref, (c) => {
    const loc = findTab(c, tabId);
    if (loc?.tab.kind !== "lit" || !MARK_IDS.includes(mark)) return false;
    const hidden = markList(loc.tab.hide);
    if (hidden.includes(mark) === !on) return false;
    const next = markList(on ? hidden.filter((m) => m !== mark) : [...hidden, mark]);
    if (next.length) loc.tab.hide = next;
    else delete loc.tab.hide;
  });
}

/** Set a Notebook tab's scope: "chapter" or the default. Unchanged for another kind. */
export function setTabScope(state, ref, tabId, scope) {
  return edit(state, ref, (c) => {
    const loc = findTab(c, tabId);
    if (loc?.tab.kind !== "mine" || (loc.tab.scope === "chapter") === (scope === "chapter")) return false;
    if (scope === "chapter") loc.tab.scope = "chapter";
    else delete loc.tab.scope;
  });
}

/** The longest question a Search tab keeps; a longer one is not kept (Q211). */
export const QUERY_MAX = 1000;

/** /search's tabs, and the Greek, which is what a search is in and has no tab (search-language.mjs). */
const SEARCH_TAB_IDS = new Set([...SEARCH_TABS.map((t) => t.id), "greek"]);

/** A Search tab's kept question, `{ q, tab? }`: the words trimmed, and the tab of results chosen, one of /search's, or the Greek; null for nothing to keep. */
function cleanQuery(v) {
  if (!v || typeof v !== "object") return null;
  const q = typeof v.q === "string" ? v.q.trim() : "";
  const tab = typeof v.tab === "string" && SEARCH_TAB_IDS.has(v.tab) ? v.tab : null;
  if (q.length > QUERY_MAX || (!q && !tab)) return null;
  return tab ? { q, tab } : { q };
}

/**
 * A Search tab's question and the tab of results chosen in it (`{ q, tab }`,
 * Q211), kept so a reload runs it again; nothing to keep clears it.
 * Unchanged for another kind, or the same question.
 */
export function setTabQuery(state, ref, tabId, query) {
  const next = cleanQuery(query);
  return edit(state, ref, (c) => {
    const loc = findTab(c, tabId);
    if (loc?.tab.kind !== "search") return false;
    const was = loc.tab.query ?? null;
    if (was?.q === next?.q && was?.tab === next?.tab) return false;
    if (next) loc.tab.query = next;
    else delete loc.tab.query;
  });
}

/** Set the Greek tab's word (`{ verse, t }`), or clear it with null. */
export function setGreekWord(state, ref, tabId, word) {
  const w = word === null ? null : cleanWord(word);
  return edit(state, ref, (c) => {
    const loc = findTab(c, tabId);
    if (loc?.tab.kind !== "greek" || (word !== null && !w)) return false;
    if (w) loc.tab.word = w;
    else delete loc.tab.word;
  });
}

/**
 * The record a sheet's or collection's tab shows, chosen in it (beside a
 * sheet: another sheet to copy from, or a collection; Phase 9d), kept so a
 * reload shows it again. Unchanged for another kind, an id that isn't one,
 * the same record, or a sheet tab given the sheet it stands beside.
 */
export function setTabRecord(state, ref, tabId, id) {
  return edit(state, ref, (c, r) => {
    const loc = findTab(c, tabId);
    const field = loc?.tab.kind === "sheet" ? "sheet" : loc?.tab.kind === "collection" ? "collection" : null;
    if (!field || !validId(id) || loc.tab[field] === id) return false;
    if (field === "sheet" && r.kind === "sheet" && r.id === id) return false;
    loc.tab[field] = id;
  });
}

// ---- places ----------------------------------------------------------------------

const sameRef = (a, b) => a.kind === b.kind && (a.id ?? null) === (b.id ?? null);

/** Whether two places (`{ kind, id? }`) are one: a sheet or collection by its id. False for a missing one. */
export const samePlace = (a, b) => Boolean(a && b) && sameRef(a, b);

function checkRef(ref) {
  if (!ref || !PLACES.includes(ref.kind)) return null;
  if (ref.kind === "sheet" || ref.kind === "collection") return validId(ref.id) ? { kind: ref.kind, id: ref.id } : null;
  return { kind: ref.kind };
}

/** Move an entry to the front of a most-recent-first list and keep the list within MAX_KEPT. */
const front = (list, entry) => [entry, ...list.filter((e) => e.id !== entry.id)].slice(0, MAX_KEPT);

/** Make a collection's tab the one open beside a sheet or the Notebook: forward if it is in a pane, else opened there. */
function collectionBeside(c, collectionId) {
  const found = tabsOf(c).find((t) => t.tab.kind === "collection" && t.tab.collection === collectionId);
  if (found) c.panes[found.pane].open = found.tab.id;
  else put(c, 0, mkTab(c, "collection", { collection: collectionId }));
  c.count = 2;
}

/**
 * Open a place. A sheet or collection seen for the first time starts as it
 * "Opens with" (`openingPlace`); after that it is as the reader left it, and
 * it moves to the front of the ones kept, the oldest past MAX_KEPT forgotten.
 * `ctx`: `passage`; for a sheet `memberOf` (the collections it is in, the
 * one added last at the end) and `from` (the place the reader came from): from
 * a collection's own place the sheet always opens with that collection beside
 * it. For the Notebook `bring` (`{ collection }`): from a collection's place,
 * the Notebook opens with that collection beside it (E304). A place that
 * isn't one leaves the state as it was.
 */
export function openPlace(state, ref, ctx = {}) {
  const r = checkRef(ref);
  if (!r) return state;
  if (r.kind === "notebook" && validId(ctx.bring?.collection)) {
    const entry = state.notebook ? clone(state.notebook) : openingPlace("notebook", null, ctx);
    collectionBeside(entry, ctx.bring.collection);
    return { ...state, open: r, notebook: entry };
  }
  if (r.kind === "sheet" || r.kind === "collection") {
    const key = r.kind === "sheet" ? "sheets" : "collections";
    let entry = state[key].find((e) => e.id === r.id);
    entry = entry ? clone(entry) : openingPlace(r.kind, r.id, ctx);
    if (r.kind === "sheet" && ctx.from?.kind === "collection" && Array.isArray(ctx.memberOf) && ctx.memberOf.includes(ctx.from.id) && validId(ctx.from.id)) {
      collectionBeside(entry, ctx.from.id);
    }
    return { ...state, open: r, [key]: front(state[key], entry) };
  }
  return sameRef(state.open, r) ? state : { ...state, open: r };
}

/** Forget a sheet's or collection's kept state (it was deleted, E.g.). If it was open, Scripture is. */
export function forgetPlace(state, ref) {
  const r = checkRef(ref);
  if (!r || (r.kind !== "sheet" && r.kind !== "collection")) return state;
  const key = r.kind === "sheet" ? "sheets" : "collections";
  const next = { ...state, [key]: state[key].filter((e) => e.id !== r.id) };
  return sameRef(state.open, r) ? { ...next, open: { kind: "scripture" } } : next;
}

/**
 * "Open in Scripture" (the LIT tab's More menu, for anything a place doesn't
 * hold): Scripture comes up and the thing opens there (`openThing`'s rules).
 */
export function openInScripture(state, thing) {
  return openThing(openPlace(state, { kind: "scripture" }), { kind: "scripture" }, thing);
}

/**
 * The header's magnifier and "/": in Scripture the Search tab comes forward
 * or opens in the working pane; in the Notebook, a sheet, or a collection it
 * opens beside the place's own pane (making the second pane if there was
 * one); in the Trash, the lists, and a shared sheet it opens in Scripture.
 */
export function searchFromHeader(state) {
  const r = state.open;
  if (ALONE.has(r.kind)) return openInScripture(state, { kind: "search" });
  return openThing(state, r, { kind: "search" });
}

/**
 * Fold the sidebar to its strip of icons, or open it again (SD-46). Kept in
 * the state, not a key of its own, so the page reopens as the reader left
 * it and /privacy names nothing new; an open sidebar keeps no field.
 */
export function setFolded(state, folded) {
  if (Boolean(state.folded) === Boolean(folded)) return state;
  const { folded: _, ...rest } = state;
  return folded ? { ...rest, folded: true } : rest;
}

// ---- addresses and arrival --------------------------------------------------------

/** A Greek word's param, "16.7", as `{ verse, t }`; null for anything else. */
function parseWord(value) {
  const m = /^(\d{1,3})\.(\d{1,3})$/.exec(String(value ?? ""));
  return m ? cleanWord({ verse: Number(m[1]), t: Number(m[2]) }) : null;
}

/**
 * What an address names (`location.pathname` and `location.search`):
 * `{ place, at, greek, start }`, and `parts` on a sheet whose address names
 * some. `place` is `{ kind, id? }` or null; `at`
 * a passage ("john 3:16") from `?place=`, and `greek` `{ verse, t }` from
 * `&greek=16.7` (only with a passage); `start` is what the place begins on
 * arrival, else null: "new" where a list is asked to begin a new sheet or
 * collection (`?sheets&new`), and "present" where a sheet is asked to show
 * itself to a room (`?sheet=<id>&present`) (Phase 11d). `?shared` is a sheet
 * someone shared, which the page reads from the tab's history entry, where
 * sheets.astro's head script put the link's fragment (11d). The old pages'
 * addresses name the places they became (11d): `/sheets/?id=` a sheet
 * (`&view=present` presenting), `/sheets/` the list of sheets (`?new`
 * beginning one), and `/collections/` the same, which their pages forward
 * to (sheets.astro, collections.astro). The Study page's own path is data, so its rename
 * was one line: `studyPath` ("/study" since Phase 9c; /desk before). Study's
 * own addresses for its places are `placeAddress`'s (Phase 9d).
 * `&layout=reading` is ignored, so an old link opens the passage (RP-43).
 * Unknown addresses give nothing.
 */
export function parseAddress(pathname, search = "", { studyPath = "/study" } = {}) {
  const path = String(pathname ?? "").replace(/\/+$/, "").toLowerCase() || "/";
  const q = new URLSearchParams(String(search ?? ""));
  const at = validAt(parsePlaceParam(q.get("place")));
  const out = { place: null, at, greek: at ? parseWord(q.get("greek")) : null, start: null };
  const id = q.get("id");
  if (path === studyPath.replace(/\/+$/, "").toLowerCase()) {
    const sheet = q.get("sheet");
    const collection = q.get("collection");
    if (validId(sheet)) out.place = { kind: "sheet", id: sheet };
    else if (validId(collection)) out.place = { kind: "collection", id: collection };
    else if (q.has("shared")) out.place = { kind: "shared" };
    else if (q.has("notebook")) out.place = { kind: "notebook" };
    else if (q.has("trash")) out.place = { kind: "trash" };
    else if (q.has("sheets")) out.place = { kind: "sheet-list" };
    else if (q.has("collections")) out.place = { kind: "collection-list" };
    else if (q.has("labels")) out.place = { kind: "label-list" };
    else out.place = { kind: "scripture" };
  } else if (path === "/notebook") {
    out.place = { kind: "notebook" };
  } else if (path === "/sheets") {
    out.place = validId(id) ? { kind: "sheet", id } : { kind: "sheet-list" };
  } else if (path === "/collections") {
    out.place = validId(id) ? { kind: "collection", id } : { kind: "collection-list" };
  } else {
    return { place: null, at: null, greek: null, start: null };
  }
  if (Object.hasOwn(LISTS, out.place.kind) && q.has("new")) out.start = "new";
  else if (out.place.kind === "sheet" && (path === "/sheets" ? q.get("view") === "present" : q.has("present"))) out.start = "present";
  // Parts just put on the sheet, which it opens at (`&part=`, the first and
  // the last; /search's "Open sheet," E298).
  if (out.place.kind === "sheet") {
    const parts = q.getAll("part").filter(validId).slice(0, 2);
    if (parts.length) out.parts = parts;
  }
  return out;
}

/**
 * A place's own address in Study (Phase 9d, ST-06), which the page keeps in
 * the address bar as the reader moves between places, so Back returns to the
 * place before and a place's address can be kept or shared: "/study/" for
 * Scripture, "/study/?notebook", "/study/?trash", "/study/?sheet=<id>",
 * "/study/?collection=<id>", the lists, "/study/?sheets",
 * "/study/?collections", and "/study/?labels", and a shared sheet's, "/study/?shared" (Phase 11d).
 * `parseAddress` reads each back as its place; anything that isn't one gives
 * Scripture's.
 */
export function placeAddress(ref, { studyPath = "/study" } = {}) {
  const base = `${String(studyPath).replace(/\/+$/, "")}/`;
  const r = checkRef(ref);
  if (!r || r.kind === "scripture") return base;
  if (r.kind === "notebook" || r.kind === "trash" || r.kind === "shared") return `${base}?${r.kind}`;
  if (Object.hasOwn(LIST_PARAMS, r.kind)) return `${base}?${LIST_PARAMS[r.kind]}`;
  return `${base}?${r.kind}=${encodeURIComponent(r.id)}`;
}

/**
 * Arrive: Study reached at an address (`parseAddress`'s result), with the
 * `ctx` `openPlace` takes. The place opens; a passage takes the lead LIT tab
 * there (or opens one; the Notebook's second pane with it). A Greek word brings
 * a following Greek tab forward at that word (one held while following is off
 * goes there too), adding one where a place that holds the Greek has none or
 * only pinned ones. Returns the state to save.
 */
export function arrive(state, address, ctx = {}) {
  let s = state;
  const ref = address?.place ? checkRef(address.place) : null;
  if (ref) s = openPlace(s, ref, ctx);
  if (!ref || ALONE.has(ref.kind)) return s;
  const at = validAt(address.at);
  if (at) s = goTo(s, ref, at);
  if (at && address.greek && kindAllowed(ref.kind, "greek")) {
    const word = cleanWord(address.greek);
    if (word) {
      s = edit(s, ref, (c, r) => {
        const loc = tabsOf(c).find((t) => t.tab.kind === "greek" && unpinned(t.tab));
        if (loc) {
          loc.tab.word = word;
          if (loc.tab.pin) loc.tab.pin.at = at;
          c.panes[loc.pane].open = loc.tab.id;
        } else {
          put(c, c.working, mkTab(c, "greek", { word }));
        }
        showSide(c, r.kind);
      });
    }
  }
  return s;
}

// ---- keeping it -------------------------------------------------------------------

/** Tabs of a place, checked: kinds the place offers, ids once each, fields of each kind only. */
function checkTab(t, kind, id, used) {
  if (!t || typeof t !== "object") return null;
  const tabKind = Object.hasOwn(RETIRED_KINDS, t.kind) ? RETIRED_KINDS[t.kind] : t.kind;
  if (typeof t.id !== "string" || !TAB_ID.test(t.id) || used.has(t.id) || !tabAllowed(kind, tabKind)) return null;
  const out = { id: t.id, kind: tabKind };
  if (tabKind === "lit") {
    const at = validAt(t.at);
    if (at) out.at = at;
    const hide = markList(t.hide);
    if (hide.length) out.hide = hide;
  }
  if (isFollower(tabKind) && t.pin && typeof t.pin === "object") {
    out.pin = { at: validAt(t.pin.at) };
    if (t.pin.held === true) out.pin.held = true;
  }
  if (tabKind === "mine" && t.scope === "chapter") out.scope = "chapter";
  if (tabKind === "search") {
    const query = cleanQuery(t.query);
    if (query) out.query = query;
  }
  if (tabKind === "greek") {
    const word = cleanWord(t.word);
    if (word) out.word = word;
  }
  if (tabKind === "sheet") {
    if (!validId(t.sheet) || t.sheet === id) return null;
    out.sheet = t.sheet;
  }
  if (tabKind === "collection") {
    if (!validId(t.collection)) return null;
    out.collection = t.collection;
  }
  used.add(t.id);
  return out;
}

function checkPlace(v, kind, id, ctx) {
  const base = openingPlace(kind, id, ctx);
  if (kind === "trash") return shell("trash");
  if (!v || typeof v !== "object" || !Array.isArray(v.panes) || !v.panes.length) return base;
  const used = new Set();
  let panes = v.panes.slice(0, SIDE_PLACES.has(kind) ? 1 : 64).map((pane) => {
    const tabs = Array.isArray(pane?.tabs) ? pane.tabs.map((t) => checkTab(t, kind, id, used)).filter(Boolean) : [];
    return { tabs, open: tabs.some((t) => t.id === pane?.open) ? pane.open : (tabs[0]?.id ?? null) };
  });
  if (!SIDE_PLACES.has(kind) && panes.length > MAX_PANES) {
    const extra = panes.splice(MAX_PANES - 1);
    const last = extra[0];
    for (const e of extra.slice(1)) last.tabs.push(...e.tabs);
    panes.push(joinNew(last));
  }
  const count = SIDE_PLACES.has(kind) ? (v.count === 1 ? 1 : 2) : panes.length;
  const out = shell(kind, id);
  out.panes = panes;
  out.count = count;
  out.working = SIDE_PLACES.has(kind) ? 0 : Number.isInteger(v.working) && v.working >= 0 && v.working < panes.length ? v.working : 0;
  const widths = {};
  for (const n of countsFor(kind).filter((x) => x > 1)) {
    const w = v.widths?.[String(n)];
    if (Array.isArray(w) && w.length === n && w.every((x) => typeof x === "number" && Number.isFinite(x) && x > 0)) {
      const f = fractions(w);
      if (f.every((x) => x > 0) && !f.every((x) => Math.abs(x - 1 / n) < EVEN_TOL)) widths[String(n)] = f;
    }
  }
  out.widths = kind === "sheet" ? {} : widths;
  if (kind === "sheet" && typeof v.side === "number" && Number.isFinite(v.side)) {
    const side = Math.min(Math.max(Math.round(v.side), MIN_WIDTH), 20000);
    if (side !== SIDE_WIDTH) out.side = side;
  }
  const all = panes.flatMap((p) => p.tabs);
  out.lit = all.some((t) => t.id === v.lit && t.kind === "lit") ? v.lit : null;
  if (v.lead === NONE || all.some((t) => t.id === v.lead && t.kind === "lit")) out.lead = v.lead;
  out.at = validAt(v.at);
  holdOrRelease(out);
  const top = Math.max(0, ...all.map((t) => Number(t.id.slice(1))));
  out.seq = Math.max(top + 1, Number.isInteger(v.seq) && v.seq > 0 && v.seq < 1e6 ? v.seq : 1);
  fillEmpty(out, kind);
  return out;
}

function checkEntries(list, kind, ctx) {
  const seen = new Set();
  const out = [];
  for (const e of Array.isArray(list) ? list : []) {
    if (!e || !validId(e.id) || seen.has(e.id) || out.length >= MAX_KEPT) continue;
    seen.add(e.id);
    out.push(checkPlace(e, kind, e.id, ctx));
  }
  return out;
}

/**
 * Whatever a state value holds, made valid, never throwing: tabs of kinds a
 * place doesn't offer, repeats, and unusable fields are dropped, counts and
 * widths are brought into range, and anything missing comes from the opening
 * state. `ctx.passage` starts a new place's LIT.
 */
export function checkState(value, ctx = {}) {
  const v = value && typeof value === "object" ? value : {};
  const state = {
    v: STATE_VERSION,
    open: { kind: "scripture" },
    scripture: checkPlace(v.scripture, "scripture", null, ctx),
    notebook: checkPlace(v.notebook, "notebook", null, ctx),
    trash: shell("trash"),
    sheets: checkEntries(v.sheets, "sheet", ctx),
    collections: checkEntries(v.collections, "collection", ctx),
  };
  const open = checkRef(v.open);
  // A shared sheet is never the place a state opens on: its sheet is in one
  // tab's history entry, which a state read elsewhere doesn't have (11d).
  if (open && open.kind !== "shared" && (open.kind !== "sheet" && open.kind !== "collection" ? true : getPlace(state, open))) state.open = open;
  // The sidebar folded to its strip (SD-46), kept only while it is.
  if (v.folded === true) state.folded = true;
  return state;
}

// ---- migrating today's layouts ------------------------------------------------------

/** The old layout's leaves in reading order, left to right and top to bottom: a leaf of a tree is its pane. */
function oldPanes(node, depth = 0) {
  if (!node || typeof node !== "object" || depth > 8) return [];
  if (node.pane && typeof node.pane === "object") return [node.pane];
  return Array.isArray(node.children) ? node.children.flatMap((c) => oldPanes(c, depth + 1)) : [];
}

/**
 * A layout saved by the tree of split panes (desk-layout.mjs: `{ root, active,
 * place, reading }`), as a state, or null when nothing in it survives.
 * Panes flatten in reading order, one pane each, at most three (the extra
 * ones' tabs join the last). A tab keeps its `at`, pin, scope, and marks; a
 * retired kind maps by RETIRED_KINDS. Sheets and collections are places now,
 * so their panes are dropped, and so is a pane with nothing left; so are
 * kinds this code doesn't know. A Reading layout's turned-off marks stay off
 * (its `readingHid` joins `hide`), and "My default" is not read.
 */
export function migrateLayout(old, ctx = {}) {
  try {
    const raw = oldPanes(old?.root);
    const items = raw
      .map((p) => ({ p, kind: Object.hasOwn(RETIRED_KINDS, p.kind) ? RETIRED_KINDS[p.kind] : p.kind }))
      .filter((i) => ["lit", "mine", "verse", "footnotes", "greek", "search"].includes(i.kind));
    if (!items.length) return null;
    const place = shell("scripture");
    const rows = items.map((i) => [i]);
    while (rows.length > MAX_PANES) rows[MAX_PANES - 1].push(...rows.pop());
    const onlyLit = raw.length === 1 && raw[0].kind === "lit";
    place.count = rows.length;
    place.panes = rows.map((row) => {
      const tabs = row.map(({ p, kind }) => {
        const fields = {};
        if (kind === "lit") {
          const at = validAt(p.at);
          if (at) fields.at = at;
          let hide = markList(p.hide);
          if (old.reading === true && onlyLit) {
            hide = markList([...hide, ...markList(p.readingHid)]);
            // An older Reading layout listed nothing and had all four off.
            if (!Array.isArray(p.hide) && !Array.isArray(p.readingHid)) hide = [...MARK_IDS];
          }
          if (hide.length) fields.hide = hide;
        }
        if (isFollower(kind) && p.pin && typeof p.pin === "object") fields.pin = { at: validAt(p.pin.at) };
        if (kind === "mine" && p.scope === "chapter") fields.scope = "chapter";
        const tab = mkTab(place, kind, fields);
        tab.old = p.id;
        return tab;
      });
      return { tabs, open: tabs[0].id };
    });
    const activeLoc = tabsOf(place).find((t) => t.tab.old === old.active && t.tab.kind === "lit")
      ?? tabsOf(place).find((t) => t.tab.kind === "lit");
    for (const t of tabsOf(place)) delete t.tab.old;
    place.working = activeLoc?.pane ?? 0;
    const at = validAt(old.place);
    if (activeLoc) {
      place.lit = activeLoc.tab.id;
      place.at = at ?? activeLoc.tab.at ?? null;
    } else {
      place.at = at;
    }
    // Columns the reader had dragged keep their widths when every pane came through.
    const root = old.root;
    if (root?.split === "columns" && Array.isArray(root.children) && root.children.length === rows.length && rows.length > 1
      && root.children.every((c) => c?.pane) && rows.every((r) => r.length === 1) && raw.length === items.length
      && Array.isArray(root.sizes) && root.sizes.length === rows.length) {
      place.widths[String(rows.length)] = root.sizes;
    }
    const state = { ...freshState(ctx), scripture: place };
    return checkState(state, ctx);
  } catch (_) {
    return null;
  }
}

/**
 * What the key holds, as a valid state, whatever it is: this version's state,
 * today's layout (the key's `{ v: 1, last, mine, start }` or a bare layout),
 * junk, an empty string, or null. Never throws.
 */
export function readState(stored, ctx = {}) {
  let data = stored;
  if (typeof stored === "string") {
    try {
      data = JSON.parse(stored);
    } catch (_) {
      data = null;
    }
  }
  if (!data || typeof data !== "object") return freshState(ctx);
  if (data.v === STATE_VERSION && data.open) return checkState(data, ctx);
  const legacy = data.root ? data : data.last?.root ? data.last : null;
  return (legacy && migrateLayout(legacy, ctx)) || freshState(ctx);
}

/** The state as text for the key; `readState` of it gives the state back. */
export const writeState = (state) => JSON.stringify(checkState(state));
