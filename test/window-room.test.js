// The room a window, a menu, or a dialog may use (src/scripts/window-room.js;
// BVJ, 2026-12-02): from the header's foot to the window's. happy-dom has no
// layout, so a bar's box is what the test says.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resetDom } from "./helpers/browser-env.mjs";

const { roomAround, roomFor, trayRoom, watchRoom, windowRoom } = await import("../src/scripts/window-room.js");

beforeEach(() => {
  resetDom();
  window.innerHeight = 768;
  const root = document.documentElement;
  root.removeAttribute("data-top");
  root.removeAttribute("data-bars");
  root.removeAttribute("style");
});

/** A bar of the page's, its box as `box` says now. */
function bar(className, box, position = "static") {
  const el = document.createElement("div");
  el.className = className;
  el.style.position = position;
  el.getBoundingClientRect = () => {
    const { top, height } = typeof box === "function" ? box() : box;
    return { top, bottom: top + height, height, left: 0, right: 1000, width: 1000, x: 0, y: top };
  };
  document.body.append(el);
  return el;
}

test("with nothing at the window's top it is the window", () => {
  assert.deepEqual(windowRoom(), { top: 0, bottom: 768, height: 768 });
});

test("it starts at the foot of the header, or of the line that stays under it", () => {
  bar("site-header", { top: 0, height: 80 });
  assert.deepEqual(windowRoom(), { top: 80, bottom: 768, height: 688 });
  bar("place-line place-line--sticky", { top: 80, height: 48 }, "sticky");
  assert.deepEqual(windowRoom(), { top: 128, bottom: 768, height: 640 });
});

test("a plain line, which scrolls away with the page, is not the header's", () => {
  bar("site-header", { top: 0, height: 80 });
  bar("place-line", { top: 80, height: 48 });
  assert.equal(windowRoom().top, 80);
});

test("Study's header scrolls away, and its title row stays", () => {
  let scrolled = 0;
  bar("site-header", () => ({ top: -scrolled, height: 80 }));
  bar("desk-titlerow", () => ({ top: Math.max(0, 80 - scrolled), height: 48 }), "sticky");
  assert.equal(windowRoom().top, 128);
  scrolled = 300;
  assert.equal(windowRoom().top, 48);
});

test("a header that has gone leaves its room to the line, and one that comes back is counted at its place", () => {
  const root = document.documentElement;
  let rise = 0;
  bar("site-header", () => ({ top: -rise, height: 80 }), "sticky");
  bar("place-line place-line--sticky", { top: 0, height: 48 }, "sticky");
  root.dataset.top = "away";
  assert.equal(windowRoom().top, 48, "the line alone");
  // Come back: header-return.js says so, with both bars' measures, before either is drawn there.
  root.dataset.top = "lifted afloat";
  root.style.setProperty("--header-shown", "80px");
  root.style.setProperty("--stuck-line", "48px");
  rise = 8;
  assert.equal(windowRoom().top, 128);
});

test("a phone's reading page: its top row, or nothing while the bars are away", () => {
  bar("site-header", { top: 0, height: 53 }, "sticky");
  assert.equal(windowRoom().top, 53);
  document.documentElement.dataset.bars = "away";
  assert.equal(windowRoom().top, 0);
});

test("the header's search, open in it, is the header", () => {
  let height = 80;
  bar("site-header", () => ({ top: 0, height }));
  height = 420;
  assert.equal(windowRoom().top, 420);
  height = 2000;
  assert.deepEqual(windowRoom(), { top: 768, bottom: 768, height: 0 }, "never past the window");
});

test("what shows of a thing in a scroller is the scroller's box within the room", () => {
  bar("desk-titlerow", { top: 0, height: 48 }, "sticky");
  const pane = document.createElement("div");
  pane.style.overflowY = "auto";
  pane.getBoundingClientRect = () => ({ top: 20, bottom: 600, left: 200, right: 900, width: 700, height: 580, x: 200, y: 20 });
  const el = document.createElement("div");
  pane.append(document.createElement("section"));
  pane.firstChild.append(el);
  document.body.append(pane);
  assert.deepEqual(roomAround(el), { top: 48, bottom: 600, left: 200, right: 900 });
  const loose = document.createElement("div");
  document.body.append(loose);
  assert.deepEqual(roomAround(loose), { top: 48, bottom: 768, left: 0, right: window.innerWidth });
});

test("a tray hangs under its field, or over it where that has more room and under has too little", () => {
  const room = { top: 80, bottom: 768 };
  assert.deepEqual(trayRoom({ top: 300, bottom: 344 }, room), { up: false, under: 400, over: 196 });
  assert.deepEqual(trayRoom({ top: 600, bottom: 644 }, room), { up: true, under: 100, over: 496 });
  // A short window: little under it, and less over it.
  assert.equal(trayRoom({ top: 130, bottom: 174 }, { top: 80, bottom: 420 }).up, false);
});

test("watching says each change of the room, and nothing else, until it is stopped", () => {
  let top = 0;
  bar("site-header", () => ({ top, height: 80 }));
  const heard = [];
  const stop = watchRoom((room) => heard.push(room.top));
  const scroll = () => window.dispatchEvent(new window.Event("scroll"));
  scroll();
  assert.deepEqual(heard, [], "nothing changed");
  top = -30;
  scroll();
  assert.deepEqual(heard, [50]);
  window.innerHeight = 500;
  window.dispatchEvent(new window.Event("resize"));
  assert.deepEqual(heard, [50, 50]);
  stop();
  top = -60;
  scroll();
  assert.deepEqual(heard, [50, 50]);
});

test("a dialog is told the room's top while it is open", () => {
  let height = 80;
  bar("site-header", () => ({ top: 0, height }));
  const dialog = document.createElement("dialog");
  document.body.append(dialog);
  roomFor(dialog);
  assert.equal(dialog.style.getPropertyValue("--window-top"), "80px");
  height = 120;
  window.dispatchEvent(new window.Event("resize"));
  assert.equal(dialog.style.getPropertyValue("--window-top"), "120px");
  dialog.dispatchEvent(new window.Event("close"));
  height = 200;
  window.dispatchEvent(new window.Event("resize"));
  assert.equal(dialog.style.getPropertyValue("--window-top"), "120px", "closed, it hears no more");
});

test("the layers: the header and the line that stays lie over every panel and window, and the search's windows over them", () => {
  const read = (rel) => readFileSync(new URL(`../src/styles/${rel}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const layer = (rel, selector) => {
    const rule = new RegExp(`(?:^|\\n)${selector.replace(/[.]/g, "\\.")} \\{([^}]*)\\}`).exec(read(rel));
    assert.ok(rule, `${rel} ${selector}`);
    return Number(/z-index:\s*(\d+)/.exec(rule[1])?.[1]);
  };
  const header = layer("header.css", ".site-header");
  const line = layer("header.css", ".place-line--sticky");
  const row = layer("desk-frame.css", ".desk-titlerow");
  const panel = layer("global.css", ".lit-panel");
  const win = layer("global.css", ".lit-window");
  const tour = layer("desk.css", ".desk-tour");
  for (const over of [line, row]) {
    assert.ok(over > panel && over > win && over > tour, `${over} over ${panel}, ${win}, and ${tour}`);
    assert.ok(header > over, "and the header's menus over the line");
  }
  assert.ok(layer("desk-search.css", ".desk-cmds") > header);
  assert.ok(layer("global.css", ".greek-cmds") > header);
  assert.ok(layer("global.css", ".sheet-scrim") > header, "a phone's sheet dims the bars it rises over");
  assert.ok(layer("global.css", ".lit-panel--sheet") > layer("global.css", ".sheet-scrim"));
});
