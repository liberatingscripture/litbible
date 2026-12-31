// src/scripts/desk/study-tabs.js
//
// One of Scripture's panes on Study (Featherboa, Phase 9b; SITE-FEATHERBOA.md,
// "Panes of tabs"; SD-22 to SD-27, SD-29, SD-67, ST-08, ST-53, ST-65): its
// row of tabs and what hangs from it.
//
// - **The row is the pane's only bar**: the tabs in plain words, then at its
//   right end the open tab's key actions (the LIT's ‹ ›) and More (an icon
//   alone, named "More"). The open tab is underlined: green in the working
//   pane, which is where something new opens, and ink in the others (the
//   kit draws both: `.kit-tabs--away` in kit.css).
// - **A tab's × shows on hover or focus only.** Delete closes the tab with
//   focus, and More's Close does the same.
// - **The LIT tab that leads**, which the others follow, carries "Lead"'s
//   circle after its name while it is behind another tab of its pane (Q198):
//   open, its own bar says so.
// - **Tabs that don't fit fold into "2 more"** with its menu, the open tab
//   always shown (`foldTabs`, desk-study.mjs).
// - **A + right after the last tab** (after "2 more" where tabs fold; BVJ,
//   2026-12-07), named "New tab": it opens a New tab at the row's end (`on.add`),
//   whose body is the list of what the pane can show (`drawOffer`, drawn by
//   desk-panes.js), and a choice there takes the New tab's place. Its room is
//   kept when the row folds, as the keys' and More's are. A pane has one New
//   tab at most, so the + brings one behind another tab forward, and hides
//   while one is open.
// - **More** holds first what the open tab adds (`on.more`: the LIT tab's
//   View switches, "Open on its page," and Print…, Q216; first since E280),
//   then "Open in this pane" and its list (grouped: Scripture,
//   Yours, and Search on its own line), "Move this tab to" Left pane, Middle
//   pane, or Right pane (E278), "Place in row: 2 of 4" with a step left and a step right, where the
//   row has another tab (the two are the way to move a tab without dragging;
//   dragging is pane-move.js; Q457), "Column widths…" (the steps of the line beside the pane, where there is
//   one: nothing at rest says a width can be set; Q436), the "Follow
//   reading" switch on a tab that follows, and Close. Its button is named for
//   the tours (`data-tour`). A switch keeps it open, through a scroll of the
//   text beside it too (E280).
// - **No pane is empty** (BVJ, 2026-12-07): one left with no tabs holds a
//   New tab (desk-study.mjs), and a tab that can't close (a New tab alone in
//   its pane, `closable` false) has no ×, Delete, or Close.
//
// It only draws and hears: desk-page.js owns the model (desk-study.mjs),
// hands each pane what to show with `update(view)`, and hears each choice
// through `on`. Each tab's body is the page's, put in `bodies`.

import { iconNode } from "../../lib/icons.mjs";
import { foldTabs } from "../../lib/desk-study.mjs";
import { buttonMenuPlace } from "./button-menu.js";
import { make } from "./dom.js";
import { unavailableSentences } from "./menu-reasons.js";
import { setTip } from "../tip.js";
import { windowRoom } from "../window-room.js";

/** The kit's gap between tabs (`.kit-tabs`, --space-1) and between the row's parts. */
const GAP = 4;
/** How long the pointer rests on "Open in this pane" before its list opens. */
const HOVER_OPEN_MS = 200;

let count = 0;

/**
 * The drawn page's measures; a test hands its own. A row not laid out (no
 * width) never folds. The room is inside the row's padding, less the parts
 * after the tabs.
 */
const MEASURE = {
  tab: (b) => b.offsetWidth + GAP,
  more: (b) => b.offsetWidth + GAP,
  room: (row, parts) => {
    const cs = getComputedStyle(row);
    const pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    return row.clientWidth - pad - parts.reduce((w, p) => w + (p.hidden || !p.offsetWidth ? 0 : p.offsetWidth + GAP), 0);
  },
};

/**
 * A menu floating from a button: kit rows, headed groups, a switch, a link
 * (`href`, and `newTab` for one that opens beside Study), and a row that
 * opens a second menu beside it. One open at a time per pane. A line that
 * can't be used now is `disabled`, and `hint` says why in words, beside it
 * and as its description. A switch's `checked` may be a function, read again
 * by the menu's `refresh`; so may a `radio` line's, one of a set of choices
 * (the paper, a sheet's text size: sheets/sheet-row.js), drawn on as the
 * kit's rows are; and so may a group's `heading` and a line's `disabled`, for a
 * line that keeps its menu open, whose `hint` then shows only while it can't
 * be used. Its right edge is under its button's (More ends a row), or
 * with `align: "start"` its left edge (Study's sidebar, sidebar.js, whose
 * New… and Help open one).
 */
export function floatMenu({ button, label, className = "", lines, sub = false, onClose, align = "end" }) {
  const menu = make("div", `desk-tabmenu${sub ? " desk-tabmenu--sub" : ""} ${className}`.trim());
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", label);
  menu.id = `deskTabMenu${++count}`;
  const items = [];
  const live = []; // what each line that may change while the menu is open reads again
  const read = (v) => (typeof v === "function" ? v() : v);
  for (const line of lines) {
    if (line.heading) {
      // A group's name: words, not a choice (the arrows pass over it).
      const group = make("div", "desk-tabmenu__group");
      group.setAttribute("role", "group");
      const h = make("div", "desk-tabmenu__heading", read(line.heading));
      if (typeof line.heading === "function") live.push(() => { h.textContent = line.heading(); });
      h.id = `${menu.id}-g${items.length}`;
      h.setAttribute("aria-hidden", "true");
      group.setAttribute("aria-labelledby", h.id);
      group.append(h);
      for (const l of line.lines) group.append(item(l));
      menu.append(group);
    } else if (line.rule) {
      const hr = make("div", "desk-tabmenu__rule");
      hr.setAttribute("role", "separator");
      menu.append(hr);
    } else menu.append(item(line));
  }
  function item(line) {
    const link = Boolean(line.href);
    const b = make(link ? "a" : "button", line.toggle ? "kit-switch desk-tabmenu__switch" : "kit-row desk-tabmenu__item");
    if (link) {
      b.href = line.href;
      if (line.newTab) {
        b.target = "_blank";
        b.rel = "noopener noreferrer";
      }
    } else b.type = "button";
    b.tabIndex = -1;
    b.setAttribute("role", line.toggle ? "menuitemcheckbox" : line.radio ? "menuitemradio" : "menuitem");
    if (line.toggle || line.radio) {
      const say = () => b.setAttribute("aria-checked", String(Boolean(read(line.checked))));
      say();
      live.push(say);
    }
    b.append(make("span", "desk-tabmenu__label", line.label));
    // The new-tab mark is kit.css's; a screen reader hears it in words.
    if (link && line.newTab && !line.name) b.append(make("span", "sr-only", " (opens in a new tab)"));
    if (line.name) b.setAttribute("aria-label", line.name);
    if (line.key) b.dataset.key = line.key;
    if (line.hint) {
      const why = make("span", "desk-tabmenu__hint", line.hint);
      why.id = `${menu.id}-why${items.length}`;
      b.append(why);
      b.setAttribute("aria-describedby", why.id);
    }
    if (read(line.disabled)) b.setAttribute("aria-disabled", "true");
    if (typeof line.disabled === "function") {
      const why = b.querySelector(".desk-tabmenu__hint");
      const say = () => {
        const off = line.disabled();
        if (off) b.setAttribute("aria-disabled", "true");
        else b.removeAttribute("aria-disabled");
        // Its room is kept, so the menu's width holds as it comes and goes.
        why?.classList.toggle("desk-tabmenu__hint--away", !off);
        if (why && off) b.setAttribute("aria-describedby", why.id);
        else b.removeAttribute("aria-describedby");
      };
      say();
      live.push(say);
    }
    if (line.opens) {
      b.setAttribute("aria-haspopup", "menu");
      b.setAttribute("aria-expanded", "false");
      b.append(iconNode("forward"));
    }
    b.addEventListener("click", (e) => {
      if (b.getAttribute("aria-disabled") === "true") {
        e.preventDefault();
        return;
      }
      line.run?.(b);
    });
    if (line.hover) {
      let timer = 0;
      b.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(timer);
        timer = setTimeout(() => line.hover(b), HOVER_OPEN_MS);
      });
      b.addEventListener("pointerleave", () => clearTimeout(timer));
    }
    items.push(b);
    return b;
  }
  menu.addEventListener("keydown", (e) => {
    // From a line pressed until it could go no further, the arrows go on from it.
    const ring = items.filter((b) => usable(b) || b === document.activeElement);
    const i = ring.indexOf(document.activeElement);
    const go = (by, from) => {
      for (let k = 0; k < ring.length; k++) {
        const b = ring[(from + k * by + ring.length) % ring.length];
        if (usable(b)) return b.focus();
      }
      return undefined;
    };
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      go(e.key === "ArrowDown" ? 1 : -1, i + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      go(e.key === "Home" ? 1 : -1, e.key === "Home" ? 0 : ring.length - 1);
    } else if (e.key === "ArrowRight" && ring[i]?.getAttribute("aria-haspopup") === "menu") {
      e.preventDefault();
      ring[i].click();
    } else if (e.key === "Escape" || (sub && e.key === "ArrowLeft")) {
      e.preventDefault();
      e.stopPropagation();
      onClose?.({ refocus: true, key: e.key });
    } else if (e.key === "Tab") {
      onClose?.({ refocus: false, all: true });
    }
  });
  // The arrows pass over a line that can't be used (DK3-7), so its reason is
  // also the menu's description, a sentence a screen reader hears on entering
  // it (menu-reasons.js), beside the menu, since a menu's children are its lines.
  const hinted = lines.flatMap((l) => (l.heading ? l.lines : [l])).filter((l) => l.disabled && l.hint);
  const note = hinted.length ? make("span", "sr-only") : null;
  const sayReasons = () => {
    if (!note) return;
    note.textContent = unavailableSentences(hinted.filter((l) => read(l.disabled)).map((l) => ({ label: l.label, why: l.hint }))).join(" ");
    if (note.textContent) menu.setAttribute("aria-describedby", note.id);
    else menu.removeAttribute("aria-describedby");
  };
  if (note) note.id = `${menu.id}-reasons`;
  sayReasons();
  document.body.append(menu);
  if (note) menu.after(note);
  // Placed under its button (or beside its row, for the second menu), inside
  // the window and under the header, scrolling inside itself where it is taller.
  const at = button.getBoundingClientRect();
  const view = { width: document.documentElement.clientWidth || window.innerWidth, height: window.innerHeight, top: windowRoom().top };
  if (sub) {
    const parent = button.closest(".desk-tabmenu")?.getBoundingClientRect() ?? at;
    const w = menu.offsetWidth;
    const right = parent.right + 2;
    const left = right + w + 8 <= view.width ? right : Math.max(8, parent.left - 2 - w);
    // Taller than its room, it stops 8px from each edge (E179).
    const room = Math.max(0, view.height - view.top - 16);
    if (menu.offsetHeight > room) menu.style.maxHeight = `${room}px`;
    const top = Math.max(view.top + 8, Math.min(at.top - 4, view.height - Math.min(menu.offsetHeight, room) - 8));
    Object.assign(menu.style, { left: `${left}px`, top: `${top}px` });
  } else {
    const left = align === "start" ? at.left : at.right - menu.offsetWidth;
    const place = buttonMenuPlace({ left, top: at.top, bottom: at.bottom }, menu.offsetWidth, menu.offsetHeight, view);
    Object.assign(menu.style, { left: `${place.left}px`, top: `${place.top}px` });
    if (place.maxHeight !== undefined) menu.style.maxHeight = `${place.maxHeight}px`;
    // Over its button, it comes down onto it rather than rising (desk-panes.css).
    menu.classList.toggle("desk-tabmenu--above", place.top < at.top);
  }
  /** Each switch and choice says again whether it is on, and each line that may change reads itself again (a change made elsewhere). */
  function refresh() {
    for (const say of live) say();
    sayReasons();
  }
  /** The menu, and its description, gone. */
  function destroy() {
    menu.remove();
    note?.remove();
  }
  // `first` is the line focus goes to on opening: the first that can be used.
  return { el: menu, items, first: () => items.find(usable) ?? null, refresh, destroy };
}

/** Whether a menu's line can be used now. */
const usable = (b) => b.getAttribute("aria-disabled") !== "true";

/**
 * The list of what a pane can show, for a New tab's body (desk-panes.js):
 * grouped as More's "Open in this pane" groups it (Scripture's groups with
 * their headings, another place's one group flat), each kind a kit row that
 * tells `onPick(kind, button)`. The button is where a chooser opens and gives
 * focus back (Q312).
 */
export function drawOffer(offer, onPick) {
  const list = make("div", "desk-pane__offer");
  for (const g of offer) {
    const group = make("div", "desk-pane__offer-group");
    if (g.heading) {
      const h = make("h3", "desk-pane__offer-heading", g.heading);
      h.id = `deskOffer${++count}`;
      group.setAttribute("role", "group");
      group.setAttribute("aria-labelledby", h.id);
      group.append(h);
    }
    for (const k of g.kinds) {
      const b = make("button", "kit-row desk-pane__offer-item", k.label);
      b.type = "button";
      b.dataset.kind = k.kind;
      b.addEventListener("click", () => onPick(k.kind, b));
      group.append(b);
    }
    list.append(group);
  }
  return list;
}

/**
 * @param {{ on: {
 *     select: (tabId: string) => void, close: (tabId: string) => void,
 *     step: (tabId: string, dir: number) => void, open: (kind: string, anchor: HTMLElement) => void,
 *     move: (tabId: string, name: string) => void, shift: (tabId: string, by: number) => void,
 *     follow: (tabId: string, on: boolean) => void, add?: () => void,
 *     drag?: (e: PointerEvent, tabId: string) => void, more?: (tabId: string) => object[] },
 *   measure?: typeof MEASURE }} options
 *   `open` is a choice of "Open in this pane," with More, where a window
 *   asking which opens; `add` is the +, a New tab in this pane;
 *   `more` gives the lines the open tab adds to More, as floatMenu takes them:
 *   a switch keeps the menu open, and any other line closes it first (a link
 *   giving focus back to More) and is run with More's button.
 * @returns {{ el: HTMLElement, row: HTMLElement, bodies: HTMLElement,
 *   update: (view: object) => void, fold: () => void, openMore: () => void,
 *   closeMenus: (o?: { refocus?: boolean }) => void, refreshMenus: () => void,
 *   focusTab: (tabId?: string) => boolean, destroy: () => void }}
 *   `view`: `{ index, label, working, tabs: [{ id, kind, name, follows, noLead, lead, closable }], open,
 *   keys: [{ dir, name, to }], offer: [{ heading?, kinds: [{ kind, label }] }],
 *   moves: [{ name, label, said? }] }` (`said`, its spoken name where "Move
 *   this tab to the … pane" doesn't fit it); a tab's `follows` is true or false for a tab
 *   that can follow, null for one that can't, `noLead` true while following
 *   is off, and `lead` true for the LIT tab the others follow, where there is
 *   another, and `closable` false for one that can't close (no ×, no Close);
 *   `keys` are the open tab's (`to` the place a step goes, or null at an end).
 */
export function createTabPane({ on, measure = MEASURE }) {
  const el = make("section", "desk-pane");
  const row = make("div", "desk-tabrow");
  const tabs = make("div", "kit-tabs desk-tabrow__tabs");
  tabs.setAttribute("role", "tablist");
  const fold = make("button", "kit-btn kit-btn--plain desk-tabrow__fold");
  fold.type = "button";
  fold.hidden = true;
  fold.setAttribute("aria-haspopup", "menu");
  fold.setAttribute("aria-expanded", "false");
  const foldWords = make("span", "desk-tabrow__fold-words");
  fold.append(foldWords, iconNode("down"));
  // The + right after the last tab (and "N more"): a New tab (BVJ, 2026-12-07).
  const plus = make("button", "kit-icon desk-tabrow__new");
  plus.type = "button";
  plus.setAttribute("aria-label", "New tab");
  plus.append(iconNode("new"));
  setTip(plus, "New tab");
  const keys = make("div", "desk-tabrow__keys");
  const more = make("button", "kit-icon desk-tabrow__more");
  more.type = "button";
  more.setAttribute("aria-label", "More");
  more.setAttribute("aria-haspopup", "menu");
  more.setAttribute("aria-expanded", "false");
  more.dataset.tour = "more";
  more.append(iconNode("more"));
  setTip(more, "More");
  row.append(tabs, fold, plus, keys, more);
  const bodies = make("div", "desk-pane__bodies");
  el.append(row, bodies);

  let view = { index: 0, label: "", working: false, tabs: [], open: null, keys: [], offer: [], moves: [] };
  let tabEls = []; // the tabs drawn, in order
  let menus = []; // the menus open now, the first from the row
  let folded = []; // the tabs folded into "N more"
  let focusedId = null; // the tab that holds the row's one tab stop when it isn't the open one
  const keyEls = new Map(); // the open tab's keys, by direction, kept so a focused one keeps focus

  /** Whether a tab can close: all but one the page says can't (a New tab alone in its pane). */
  const closable = (id) => view.tabs.find((t) => t.id === id)?.closable !== false;

  /** "Close the LIT", not "Close The LIT": a name in the middle of a sentence. */
  const closeName = (name) => `Close ${name.replace(/^The /, "the ")}`;

  // ---- the tabs ----

  function drawTabs() {
    const old = new Map(tabEls.map((b) => [b.dataset.tab, b]));
    tabEls = view.tabs.map((t) => {
      const b = old.get(t.id) ?? makeTab(t.id);
      if (t.kind) b.dataset.kind = t.kind;
      b.querySelector(".desk-tabrow__name").textContent = t.name;
      const open = t.id === view.open;
      markLead(b, Boolean(t.lead), open);
      const x = b.querySelector(".desk-tabrow__x");
      x.hidden = t.closable === false;
      setTip(x, closeName(t.name));
      b.setAttribute("aria-selected", String(open));
      return b;
    });
    // Put back in order only when it changed: moving a tab blurs it.
    const kids = tabs.children;
    if (kids.length !== tabEls.length || tabEls.some((b, i) => kids[i] !== b)) {
      const had = tabs.contains(document.activeElement) ? document.activeElement : null;
      tabs.replaceChildren(...tabEls);
      if (had?.isConnected && document.activeElement !== had) had.focus({ preventScroll: true });
    }
    const stop = tabEls.find((b) => b.dataset.tab === focusedId) ?? tabEls.find((b) => b.dataset.tab === view.open) ?? tabEls[0];
    for (const b of tabEls) b.tabIndex = b === stop ? 0 : -1;
  }

  /** After the lead LIT tab's name, its word for a screen reader, and its mark while it is behind another tab (Q198). */
  function markLead(b, leads, open) {
    const name = b.querySelector(".desk-tabrow__name");
    const keep = (cls, want, draw) => {
      const has = b.querySelector(`.${cls}`);
      if (Boolean(has) === want) return;
      if (has) has.remove();
      else draw();
    };
    keep("desk-tabrow__lead", leads && !open, () => {
      const mark = make("span", "desk-tabrow__lead");
      mark.append(iconNode("lead", { size: 14 }));
      name.after(mark);
    });
    keep("desk-tabrow__said", leads, () => name.after(make("span", "desk-tabrow__said sr-only", ", lead")));
  }

  function makeTab(id) {
    const b = make("button", "kit-tab desk-tabrow__tab");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.id = `deskTab-${id}`;
    b.dataset.tab = id;
    b.setAttribute("aria-controls", `deskTabPanel-${id}`);
    const x = make("span", "desk-tabrow__x");
    x.setAttribute("aria-hidden", "true");
    x.append(iconNode("close", { size: 16 }));
    b.append(make("span", "desk-tabrow__name"), x);
    b.addEventListener("click", (e) => {
      if (e.target.closest?.(".desk-tabrow__x") && closable(id)) on.close(id);
      else on.select(id);
    });
    b.addEventListener("pointerdown", (e) => on.drag?.(e, id));
    b.addEventListener("focus", () => {
      focusedId = id;
      for (const t of tabEls) t.tabIndex = t === b ? 0 : -1;
    });
    return b;
  }

  tabs.addEventListener("keydown", (e) => {
    const shown = tabEls.filter((b) => !b.hidden);
    const i = shown.indexOf(document.activeElement);
    if (i < 0) return;
    let to = null;
    if (e.key === "ArrowRight") to = shown[(i + 1) % shown.length];
    else if (e.key === "ArrowLeft") to = shown[(i + shown.length - 1) % shown.length];
    else if (e.key === "Home") to = shown[0];
    else if (e.key === "End") to = shown[shown.length - 1];
    else if (e.key === "Delete") {
      e.preventDefault();
      if (!closable(shown[i].dataset.tab)) return;
      // The tab beside takes the focus, as its neighbor takes its place.
      focusedId = (shown[i + 1] ?? shown[i - 1])?.dataset.tab ?? null;
      on.close(shown[i].dataset.tab);
      return;
    }
    if (!to) return;
    e.preventDefault();
    // The arrows move along the row; Enter or Space opens the tab (a
    // tab's body may be a whole chapter, so nothing opens on the way).
    to.focus();
  });

  // ---- folding what doesn't fit ----

  function doFold() {
    for (const b of tabEls) b.hidden = false;
    fold.hidden = true;
    folded = [];
    if (!tabEls.length || !row.clientWidth) return;
    // Every tab at its own width while the row measures: the open one may
    // give way (desk-panes.css), which would make the row look roomier.
    row.classList.add("desk-tabrow--measuring");
    try {
      const room = measure.room(row, [plus, keys, more]);
      const widths = tabEls.map((b) => measure.tab(b));
      if (widths.reduce((a, b) => a + b, 0) <= room) return;
      fold.hidden = false;
      foldWords.textContent = `${tabEls.length} more`; // the widest it can say
      const open = tabEls.findIndex((b) => b.dataset.tab === view.open);
      const shown = foldTabs(widths, room, open, measure.more(fold));
      folded = tabEls.filter((_, i) => !shown.includes(i));
      for (const b of folded) b.hidden = true;
      if (!folded.length) {
        fold.hidden = true;
        return;
      }
      foldWords.textContent = `${folded.length} more`;
      fold.setAttribute("aria-label", `${folded.length} more ${folded.length === 1 ? "tab" : "tabs"}`);
      // The row's one tab stop is never on a tab folded away.
      if (folded.some((b) => b.tabIndex === 0)) {
        for (const b of tabEls) b.tabIndex = b.dataset.tab === view.open ? 0 : -1;
      }
    } finally {
      row.classList.remove("desk-tabrow--measuring");
    }
  }

  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => doFold()) : null;
  ro?.observe(row);
  document.fonts?.ready?.then(() => doFold()).catch(() => {});

  // ---- the open tab's keys ----

  function drawKeys() {
    const want = view.keys.map((k) => String(k.dir));
    for (const [dir, b] of keyEls) {
      if (want.includes(dir)) continue;
      b.remove();
      keyEls.delete(dir);
    }
    view.keys.forEach((k, i) => {
      const dir = String(k.dir);
      let b = keyEls.get(dir);
      if (!b) {
        b = make("button", "kit-icon desk-tabrow__step");
        b.type = "button";
        b.dataset.step = dir;
        b.append(iconNode(k.dir < 0 ? "back" : "forward"));
        b.addEventListener("click", () => {
          if (b.getAttribute("aria-disabled") === "true" || !view.open) return;
          on.step(view.open, Number(b.dataset.step));
        });
        keyEls.set(dir, b);
      }
      b.setAttribute("aria-label", k.to ? `${k.name}, ${k.to}` : k.name);
      b.setAttribute("aria-disabled", String(!k.to));
      // A step's tip names where it goes ("John 4"), as the passage bar's did.
      setTip(b, k.to ?? k.name);
      b.dataset.to = k.to ?? "";
      if (keys.children[i] !== b) keys.insertBefore(b, keys.children[i] ?? null);
    });
    keys.hidden = !view.keys.length;
  }

  // ---- menus ----

  function closeMenus({ refocus = false } = {}) {
    if (!menus.length) return;
    const first = menus[0];
    // Removing a menu blurs its focused line, whose focusout would close
    // again: the list is emptied before anything is removed.
    const all = menus;
    menus = [];
    for (const m of all) m.destroy();
    more.setAttribute("aria-expanded", "false");
    fold.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", outside, true);
    document.removeEventListener("scroll", onScroll, true);
    document.removeEventListener("wheel", onWheel, { capture: true });
    removeEventListener("resize", onResize);
    if (refocus) first.button.focus();
  }
  const outside = (e) => {
    if (!menus.some((m) => m.el.contains(e.target)) && !menus.some((m) => m.button.contains(e.target))) closeMenus();
  };
  // A scroll puts the menus away only where it moves what they hang from (the
  // page, Study, a box holding the row). A box beside them scrolling by itself,
  // as a LIT tab's text does to keep its line when a View switch rewraps it,
  // leaves them open (E280); the reader's wheel there puts them away.
  const onScroll = (e) => {
    const t = e.target;
    if (menus.some((m) => m.el.contains(t))) return;
    if (t instanceof Node && !menus.some((m) => t.contains(m.button))) return;
    closeMenus();
  };
  const onWheel = (e) => {
    if (!menus.some((m) => m.el.contains(e.target))) closeMenus();
  };
  const onResize = () => closeMenus();

  function watch(menu) {
    menu.el.addEventListener("focusout", (e) => {
      const to = e.relatedTarget;
      if (to instanceof Node && !menus.some((m) => m.el.contains(to) || m.button === to)) closeMenus();
    });
    if (menus.length === 1) {
      document.addEventListener("pointerdown", outside, true);
      document.addEventListener("scroll", onScroll, true);
      document.addEventListener("wheel", onWheel, { capture: true, passive: true });
      addEventListener("resize", onResize);
    }
  }

  /** A tab's line in the "N more" menu: its name, and whether it is the lead LIT tab. */
  const foldedName = (b) => {
    const t = view.tabs.find((x) => x.id === b.dataset.tab);
    return t?.lead ? `${t.name}, lead` : t?.name ?? "";
  };

  function openFold() {
    closeMenus();
    const m = floatMenu({
      button: fold,
      label: `${folded.length} more ${folded.length === 1 ? "tab" : "tabs"}`,
      lines: folded.map((b) => ({ label: foldedName(b), run: () => {
        const id = b.dataset.tab;
        closeMenus();
        on.select(id);
        focusTab(id);
      } })),
      onClose: ({ refocus }) => closeMenus({ refocus }),
    });
    menus = [{ ...m, button: fold }];
    fold.setAttribute("aria-expanded", "true");
    watch(menus[0]);
    m.items[0]?.focus();
  }

  function openMore() {
    closeMenus();
    const tab = view.tabs.find((t) => t.id === view.open) ?? null;
    // What the open tab adds comes first (E280): the LIT tab's View switches
    // are what a reader reaches for while reading, and the pane's own lines
    // (where the tab sits) follow.
    const own = tab ? (on.more?.(tab.id) ?? []).map(ownLine) : [];
    const lines = [...own, ...(own.length ? [{ rule: true }] : []), {
      label: "Open in this pane",
      key: "open",
      opens: true,
      run: (b) => openOffer(b, { focus: true }),
      hover: (b) => openOffer(b, { focus: false }),
    }];
    if (tab && view.moves.length) {
      lines.push({ rule: true }, {
        heading: "Move this tab to",
        lines: view.moves.map((m) => ({
          label: m.label,
          key: `move-${m.name}`,
          // "Left pane," never "Left": a tab's menu, read as about tabs (E278).
          name: m.said ?? `Move this tab to the ${m.label.toLowerCase()}`,
          run: () => {
            closeMenus();
            on.move(tab.id, m.name);
          },
        })),
      });
    }
    // The step keeps the menu open, so a tab goes as far as the reader likes.
    if (tab && view.tabs.length > 1) {
      const place = () => view.tabs.findIndex((t) => t.id === tab.id);
      const step = (by, label, key, name, end, hint) => ({
        label, key, name, hint,
        disabled: () => place() === end(),
        run: () => {
          on.shift(tab.id, by);
          refreshMenus();
        },
      });
      lines.push({ rule: true }, {
        heading: () => `Place in row: ${place() + 1} of ${view.tabs.length}`,
        lines: [
          step(-1, "Move one place left", "place-left", "Move this tab one place left", () => 0, "Already first"),
          step(1, "Move one place right", "place-right", "Move this tab one place right", () => view.tabs.length - 1, "Already last"),
        ],
      });
    }
    if (on.canSetWidths?.()) {
      lines.push({ rule: true }, {
        label: "Column widths…",
        key: "widths",
        run: () => {
          closeMenus({ refocus: true });
          on.openWidths(more);
        },
      });
    }
    if (tab) {
      lines.push({ rule: true });
      if (tab.follows !== null && tab.follows !== undefined) {
        lines.push({
          label: "Follow reading",
          key: "follow",
          toggle: true,
          checked: tab.follows,
          disabled: Boolean(tab.noLead),
          hint: tab.noLead ? "Turn on Lead first" : null,
          run: (b) => {
            const next = b.getAttribute("aria-checked") !== "true";
            b.setAttribute("aria-checked", String(next));
            on.follow(tab.id, next);
          },
        });
      }
      if (tab.closable !== false) {
        lines.push({
          label: "Close",
          key: "close",
          name: closeName(tab.name),
          run: () => {
            closeMenus();
            on.close(tab.id);
          },
        });
      }
    }
    const m = floatMenu({ button: more, label: "More", lines, onClose: ({ refocus }) => closeMenus({ refocus }) });
    menus = [{ ...m, button: more }];
    more.setAttribute("aria-expanded", "true");
    watch(menus[0]);
    // Pointing at another line puts the list away again.
    const opener = m.items.find((b) => b.dataset.key === "open");
    for (const b of m.items) {
      if (b === opener) continue;
      b.addEventListener("pointerenter", () => {
        if (!menus[1]) return;
        for (const s of menus.splice(1)) s.destroy();
        opener?.setAttribute("aria-expanded", "false");
      });
    }
    m.items[0]?.focus();
  }

  /** A line the open tab adds (`on.more`), made to close the menu or keep it open. */
  function ownLine(line) {
    if (line.heading !== undefined) return { ...line, lines: line.lines.map(ownLine) };
    if (line.rule) return line;
    if (line.toggle) {
      return { ...line, run: (b) => { line.run?.(b); refreshMenus(); } };
    }
    return { ...line, run: () => { closeMenus({ refocus: Boolean(line.href) }); line.run?.(more); } };
  }

  /** The open menus' switches read their state again. */
  function refreshMenus() {
    for (const m of menus) m.refresh?.();
  }

  function openOffer(parent, { focus }) {
    if (menus[1]?.button === parent) {
      if (focus) menus[1].items[0]?.focus();
      return;
    }
    for (const m of menus.splice(1)) m.destroy();
    const m = floatMenu({
      button: parent,
      label: "Open in this pane",
      lines: offerLines(more),
      sub: true,
      onClose: ({ refocus, key, all }) => {
        if (all) {
          closeMenus();
          return;
        }
        // Escape or the left arrow step back to the line it came from.
        for (const s of menus.splice(1)) s.destroy();
        parent.setAttribute("aria-expanded", "false");
        if (refocus || key) parent.focus();
      },
    });
    parent.setAttribute("aria-expanded", "true");
    menus.push({ ...m, button: parent });
    watch(menus[menus.length - 1]);
    if (focus) m.items[0]?.focus();
  }

  /**
   * The list of what the pane can show, as menu lines, each opening its kind
   * here. Scripture's groups keep their headings; a group with none (every
   * other place's one) is its lines, laid out flat: floatMenu draws a line
   * with an empty heading as one blank line. `anchor` is the button that
   * stays when the menus close, where a chooser opens (Q312): More, or the +.
   */
  function offerLines(anchor) {
    const offerLine = (k) => ({
      label: k.label,
      key: `open-${k.kind}`,
      run: () => {
        closeMenus();
        on.open(k.kind, anchor);
      },
    });
    return view.offer.flatMap((g) =>
      g.heading ? [{ heading: g.heading, lines: g.kinds.map(offerLine) }] : g.kinds.map(offerLine));
  }

  more.addEventListener("click", () => {
    if (menus[0]?.button === more) closeMenus({ refocus: true });
    else openMore();
  });
  more.addEventListener("keydown", (e) => {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !menus.length) {
      e.preventDefault();
      openMore();
    }
  });
  fold.addEventListener("click", () => {
    if (menus[0]?.button === fold) closeMenus({ refocus: true });
    else openFold();
  });
  plus.addEventListener("click", () => {
    closeMenus();
    on.add?.();
  });

  // ---- the whole ----

  function update(next) {
    view = { ...view, ...next };
    el.dataset.pane = String(view.index);
    el.setAttribute("aria-label", view.label);
    el.classList.toggle("desk-pane--working", Boolean(view.working));
    tabs.classList.toggle("kit-tabs--away", !view.working);
    tabs.setAttribute("aria-label", `${view.label}: tabs`);
    if (focusedId && !view.tabs.some((t) => t.id === focusedId)) focusedId = null;
    drawTabs();
    drawKeys();
    // Over an open New tab the + would bring forward what shows already.
    plus.hidden = view.tabs.find((t) => t.id === view.open)?.kind === "new";
    doFold();
  }

  /**
   * Focus a tab: the one named, else the one holding the row's tab stop, else
   * the open one. False when there is nothing to focus.
   */
  function focusTab(tabId = null) {
    const id = tabId ?? (focusedId && view.tabs.some((t) => t.id === focusedId) ? focusedId : view.open);
    const b = tabEls.find((t) => t.dataset.tab === id && !t.hidden) ?? tabEls.find((t) => t.dataset.tab === view.open);
    if (!b) return false;
    b.focus();
    return true;
  }

  return {
    el,
    row,
    bodies,
    update,
    fold: doFold,
    openMore,
    closeMenus,
    refreshMenus,
    focusTab,
    destroy() {
      closeMenus();
      ro?.disconnect();
      el.remove();
    },
  };
}
