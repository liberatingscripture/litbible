// Menus and flyouts stay inside the window (E179; BVJ, 2026-11-19): the pane
// menu's Add pane flyout grew from its four sides to the eight kinds without
// being placed again, so its foot ran off the screen, and any scroll closes
// the menu, so it could not be reached. The windows that hung from the
// command row had no cap either, nor had /sheets' Save as menu. Since
// Featherboa's Phase 9b a pane's menu is its row of tabs' More, with "Open in
// this pane ▸" beside it (study-tabs.js), and since 9c the sidebar's foot
// has New… and Help (sidebar.js), each held to the same.
//
// happy-dom has no layout, so each test gives the elements it measures a size:
// a menu or flyout is 50px a line (a button, or a link that is a menu's line),
// cut to its max-height, placed where its
// style puts it.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { window } from "./helpers/browser-env.mjs";

const { createTabPane } = await import("../src/scripts/desk/study-tabs.js");
const { createSidebar } = await import("../src/scripts/desk/sidebar.js");
const { createSaveMenu } = await import("../src/scripts/desk/sheets/sheet-save.js");

const click = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
const LINE = 50;

const proto = window.HTMLElement.prototype;
const saved = {
  offsetHeight: Object.getOwnPropertyDescriptor(proto, "offsetHeight"),
  offsetWidth: Object.getOwnPropertyDescriptor(proto, "offsetWidth"),
  rect: proto.getBoundingClientRect,
  innerHeight: Object.getOwnPropertyDescriptor(window, "innerHeight"),
  innerWidth: Object.getOwnPropertyDescriptor(window, "innerWidth"),
};

afterEach(() => {
  for (const key of ["offsetHeight", "offsetWidth"]) {
    if (saved[key]) Object.defineProperty(proto, key, saved[key]);
    else delete proto[key];
  }
  proto.getBoundingClientRect = saved.rect;
  for (const key of ["innerHeight", "innerWidth"]) {
    if (saved[key]) Object.defineProperty(window, key, saved[key]);
    else delete window[key];
  }
});

/** A window of `width` by `height`, and a layout where `sizeOf(el)` and `rectOf(el)` say what each element measures. */
function fakeLayout({ width = 1200, height }, rectOf) {
  Object.defineProperty(window, "innerHeight", { value: height, configurable: true });
  Object.defineProperty(window, "innerWidth", { value: width, configurable: true });
  const lines = (el) => el.querySelectorAll("button, a[role=menuitem]").length * LINE;
  const tall = (el) => {
    const cap = parseFloat(el.style.maxHeight);
    return Number.isFinite(cap) ? Math.min(lines(el), cap) : lines(el);
  };
  Object.defineProperty(proto, "offsetHeight", { configurable: true, get() { return tall(this); } });
  Object.defineProperty(proto, "offsetWidth", { configurable: true, get() { return 200; } });
  proto.getBoundingClientRect = function getBoundingClientRect() {
    const own = rectOf(this);
    if (own) return { ...own, width: own.right - own.left, height: own.bottom - own.top, x: own.left, y: own.top };
    const top = parseFloat(this.style.top) || 0;
    const left = parseFloat(this.style.left) || 0;
    const h = tall(this);
    return { top, left, bottom: top + h, right: left + 200, width: 200, height: h, x: left, y: top };
  };
}

// ---- a pane's More and "Open in this pane ▸" ----

/** A pane of two tabs, the second open, its More button at `top` (36px tall). */
function tabPane(height, top) {
  fakeLayout({ height }, (el) => (el.matches?.(".desk-tabrow__more") ? { left: 300, top, right: 336, bottom: top + 36 } : null));
  document.body.innerHTML = "";
  const noop = () => {};
  const pane = createTabPane({
    on: { select: noop, close: noop, step: noop, open: noop, move: noop, follow: noop },
    measure: { tab: () => 80, more: () => 60, room: () => 1000 },
  });
  document.body.append(pane.el);
  pane.update({
    index: 0,
    label: "Left pane",
    working: true,
    tabs: [{ id: "t1", kind: "lit", name: "John 3", follows: null }, { id: "t2", kind: "mine", name: "Notes", follows: true }],
    open: "t2",
    keys: [],
    offer: [
      { heading: "Scripture", kinds: [{ kind: "lit", label: "The LIT" }, { kind: "greek", label: "Greek" }, { kind: "footnotes", label: "Footnotes" }, { kind: "verse", label: "This verse" }] },
      { heading: "Yours", kinds: [{ kind: "mine", label: "Notes" }] },
      { heading: null, kinds: [{ kind: "search", label: "Search" }] },
    ],
    moves: [{ name: "right", label: "Right" }],
  });
  pane.openMore();
  const menu = document.querySelector('.desk-tabmenu[aria-label="More"]');
  assert.ok(menu, "More opened");
  return { pane, menu };
}

const footOf = (menu) => parseFloat(menu.style.top) + menu.offsetHeight;

test("More, with no room for it under its button or over it, takes the roomier side, stops at the window's foot, and scrolls", () => {
  // Open in this pane, Right, Follow reading, Close: four lines, 200px.
  const { pane, menu } = tabPane(300, 100);
  assert.equal(menu.querySelectorAll("button").length, 4);
  assert.equal(menu.style.top, "140px", "4px under its button");
  assert.equal(menu.style.maxHeight, `${300 - 8 - 140}px`);
  assert.equal(footOf(menu), 300 - 8);
  assert.equal(menu.classList.contains("desk-tabmenu--above"), false, "under its button, it rises to its place");
  pane.closeMenus();
});

test("More over its button, where there is room there and none under it, comes down onto it", () => {
  const { pane, menu } = tabPane(600, 500);
  assert.equal(menu.style.top, `${500 - 4 - 200}px`);
  assert.equal(menu.style.maxHeight, "", "it fits");
  assert.ok(menu.classList.contains("desk-tabmenu--above"));
  pane.closeMenus();
});

test("\"Open in this pane\", taller than the window, stops 8px from each edge and scrolls", () => {
  const { pane, menu } = tabPane(250, 20);
  const opener = menu.querySelector('[data-key="open"]');
  click(opener);
  const list = document.querySelector('.desk-tabmenu--sub[aria-label="Open in this pane"]');
  assert.ok(list, "the list opened beside More");
  assert.equal(list.querySelectorAll("button").length, 6, "the LIT, Greek, Footnotes, This verse, Notes, Search");
  assert.equal(list.style.maxHeight, `${250 - 16}px`);
  assert.equal(list.style.top, "8px");
  assert.equal(footOf(list), 250 - 8);
  assert.equal(opener.getAttribute("aria-expanded"), "true");
  pane.closeMenus();
});

// ---- the sidebar's foot ----

/** The sidebar's Help, its button at `top` (36px tall), in a window `height` tall; its menu open. */
function sidebarHelp(height, top) {
  fakeLayout({ height }, (el) => (el.matches?.(".desk-side__help") ? { left: 24, top, right: 100, bottom: top + 36 } : null));
  document.body.innerHTML = "";
  const side = createSidebar({ store: null });
  document.body.append(side.el);
  click(side.helpButton);
  const menu = document.querySelector('.desk-tabmenu[aria-label="Help"]');
  assert.ok(menu, "Help opened");
  return { side, menu };
}

test("the sidebar's Help, at the window's foot, opens over its button from its left edge and comes down onto it", () => {
  // Help for study tools, Start here, Send feedback: three lines, 150px.
  const { side, menu } = sidebarHelp(600, 520);
  assert.equal(menu.style.left, "24px", "from the button's left edge");
  assert.equal(menu.style.top, `${520 - 4 - 150}px`, "4px over its button");
  assert.equal(menu.style.maxHeight, "", "it fits");
  assert.ok(menu.classList.contains("desk-tabmenu--above"));
  side.closeMenu();
});

test("the sidebar's Help, in a window too short for it on either side, stops 8px from the top and scrolls", () => {
  const { side, menu } = sidebarHelp(160, 100);
  assert.equal(menu.style.top, "8px");
  assert.equal(menu.style.maxHeight, `${100 - 4 - 8}px`);
  assert.equal(footOf(menu), 100 - 4, "its foot 4px over its button");
  side.closeMenu();
});

// ---- /sheets' Save as ▾ ----

test("a sheet's Save as menu stops at the window's foot in a short window", () => {
  const top = 116;
  const at = (height) => {
    fakeLayout({ height }, (el) => (el.matches?.(".sheets-page__save-menu") ? { left: 16, top, right: 266, bottom: top + el.offsetHeight } : null));
    document.body.innerHTML = "";
    const save = createSaveMenu({ version: () => "Leader version", onChoose: () => {} });
    document.body.append(save.el);
    const button = save.el.querySelector(".sheets-page__save-button");
    const menu = save.el.querySelector("[role=menu]");
    click(button);
    assert.equal(menu.hidden, false, "it opened");
    return menu;
  };
  const short = at(320);
  assert.ok(short.querySelectorAll("button").length * LINE > 320 - top - 8, "taller than the room under it");
  assert.equal(short.style.maxHeight, `${320 - top - 8}px`);
  assert.equal(at(2000).style.maxHeight, "", "no cap where it fits");
});
