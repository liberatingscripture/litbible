// What a LIT tab's text shows (src/scripts/desk/lit-show.js; E108, Q216),
// driven in a browser DOM: since Featherboa's Phase 9c the four switches that
// mark up the LIT text are a group headed "View" in the tab's More
// (study-tabs.js), where a worded "Show" on the tab's bar opened them before.
// Each tab has its own, each press changes that tab and leaves More open, and
// Study's Display tray doesn't carry them. More's own lines and keys are
// test/desk-menu-fit-dom.test.js's and test/desk-study-page-dom.test.js's (the
// page reading the switches again on a setting's change); what the state keeps
// for each tab is test/desk-study.test.js's.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { settle } from "./helpers/browser-env.mjs";

const { viewGroup, VIEW_HEADING, NO_HIGHLIGHTS } = await import("../src/scripts/desk/lit-show.js");
const { createTabPane } = await import("../src/scripts/desk/study-tabs.js");
const { highlightsShownIn, stampMarks, undoOldReading } = await import("../src/scripts/desk/lit-marks.js");
const { SETTINGS_EVENT, allHidden, getSetting, setHideAll, setSetting } = await import("../src/scripts/desk/note-settings.js");

const root = document.documentElement;
const key = (el, k) => el.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const more = () => document.querySelector('.desk-tabmenu[aria-label="More"]');
const group = () =>
  [...more().querySelectorAll('[role="group"]')].find((g) => document.getElementById(g.getAttribute("aria-labelledby"))?.textContent === VIEW_HEADING);
const items = () => [...group().querySelectorAll('[role="menuitemcheckbox"]')];
const item = (label) => items().find((b) => b.querySelector(".desk-tabmenu__label").textContent === label);
const checked = () => Object.fromEntries(items().map((b) => [b.querySelector(".desk-tabmenu__label").textContent, b.getAttribute("aria-checked")]));

// A browser that can draw highlights, unless a test takes it away. The code
// reads the global `CSS`, which the helper set once from the window's.
function highlights(on) {
  if (on) {
    globalThis.CSS.highlights = new Map();
    globalThis.Highlight = class {};
  } else {
    delete globalThis.CSS.highlights;
    delete globalThis.Highlight;
  }
}

/** A tab's own switches, as the LIT tab hands them to its group. */
function switches() {
  const hidden = new Set();
  return {
    hidden,
    isOn: (id) => !hidden.has(id),
    set: (id, on) => (on ? hidden.delete(id) : hidden.add(id)),
  };
}

const panes = [];
/** A pane's row with one LIT tab open, its More adding `lines()` (a tab's own); More opened. */
function rowWith(lines) {
  const noop = () => {};
  const pane = createTabPane({
    on: { select: noop, close: noop, step: noop, open: noop, move: noop, follow: noop, more: () => lines() },
    measure: { tab: () => 80, more: () => 60, room: () => 1000 },
  });
  document.body.append(pane.el);
  pane.update({ index: 0, label: "Left pane", working: true, tabs: [{ id: "t1", kind: "lit", name: "John 3", follows: null }], open: "t1", keys: [], offer: [], moves: [] });
  pane.openMore();
  panes.push(pane);
  return pane;
}

// What Chapter View's switches set, which a tab must never touch.
const PAGE_ATTRS = ["data-vn", "data-fn", "data-terms"];
const NOTE_ATTRS = ["data-desk-notes", "data-desk-bookmarks", "data-desk-highlights", "data-desk-read-highlights"];

let tab;

beforeEach(() => {
  for (const p of panes.splice(0)) p.destroy();
  for (const attr of [...PAGE_ATTRS, ...NOTE_ATTRS]) root.removeAttribute(attr);
  localStorage.clear();
  document.body.replaceChildren();
  highlights(true);
  tab = switches();
});

test("More's View group holds four switches, all on by default, first, before Open in this pane (E280)", () => {
  rowWith(() => [viewGroup(tab)]);
  assert.ok(group(), "a group named View");
  assert.deepEqual(checked(), {
    "Verse and chapter numbers": "true",
    "Footnote letters": "true",
    "Key terms": "true",
    "Highlights": "true",
  });
  const lines = [...more().querySelectorAll('[role^="menuitem"]')].map((b) => b.dataset.key);
  assert.deepEqual(lines, ["view-vn", "view-fn", "view-terms", "view-highlights", "open", "close"]);
});

test("a press turns that mark off and on in its own tab, and leaves More open", () => {
  rowWith(() => [viewGroup(tab)]);
  item("Verse and chapter numbers").click();
  assert.deepEqual([...tab.hidden], ["vn"]);
  assert.equal(item("Verse and chapter numbers").getAttribute("aria-checked"), "false");
  assert.ok(more(), "still open, for the next one");

  item("Footnote letters").click();
  item("Key terms").click();
  item("Highlights").click();
  assert.deepEqual([...tab.hidden], ["vn", "fn", "terms", "highlights"]);

  item("Verse and chapter numbers").click();
  assert.deepEqual([...tab.hidden], ["fn", "terms", "highlights"], "on again");
  assert.equal(item("Verse and chapter numbers").getAttribute("aria-checked"), "true");
});

test("a tab's switches are its own: the chapter pages' settings are never touched", () => {
  rowWith(() => [viewGroup(tab)]);
  for (const b of items()) b.click();
  for (const attr of [...PAGE_ATTRS, "data-desk-highlights"]) assert.equal(root.hasAttribute(attr), false, attr);
  assert.equal(localStorage.length, 0, "and nothing is kept under the Display tray's keys");
});

test("two tabs' More keep two sets of switches", () => {
  const other = switches();
  const first = rowWith(() => [viewGroup(tab)]);
  item("Footnote letters").click();
  first.closeMenus();
  const second = rowWith(() => [viewGroup(other)]);
  assert.equal(checked()["Footnote letters"], "true", "the second tab still shows them");
  item("Key terms").click();
  second.closeMenus();
  assert.deepEqual([...tab.hidden], ["fn"]);
  assert.deepEqual([...other.hidden], ["terms"]);
});

test("More opens showing what its tab shows now, and reads the switches again when asked", () => {
  tab.hidden.add("fn");
  const pane = rowWith(() => [viewGroup(tab)]);
  assert.equal(checked()["Footnote letters"], "false");
  assert.equal(checked()["Key terms"], "true");
  // The page turns the rest off behind the open menu (an undo, say), and asks
  // every row to read its switches again on the setting's change (desk-page.js).
  for (const id of ["vn", "terms", "highlights"]) tab.hidden.add(id);
  pane.refreshMenus();
  assert.deepEqual(Object.values(checked()), ["false", "false", "false", "false"]);
});

test("“Hide my marks” hides highlights in every tab; checking the switch brings them back", () => {
  const pane = rowWith(() => [viewGroup(tab)]);
  assert.equal(checked()["Highlights"], "true");
  setHideAll(true); // the key H
  assert.equal(allHidden(), true);
  pane.refreshMenus();
  assert.equal(checked()["Highlights"], "false", "nothing is drawn now");
  assert.equal(tab.isOn("highlights"), true, "the tab's own switch is as it was");

  item("Highlights").click();
  assert.equal(allHidden(), false, "asking for highlights shows highlights again");
  assert.equal(getSetting("highlights"), "on");
  assert.equal(checked()["Highlights"], "true");
  assert.equal(tab.isOn("highlights"), true);

  // Off in this tab and hidden everywhere: one press turns both around.
  tab.hidden.add("highlights");
  setHideAll(true);
  pane.refreshMenus();
  item("Highlights").click();
  assert.equal(tab.isOn("highlights"), true);
  assert.equal(allHidden(), false);
});

test("a browser that can't draw highlights gets the line unavailable, with the reason seen and heard, and the arrows pass over it", () => {
  highlights(false);
  rowWith(() => [viewGroup(tab)]);
  const b = item("Highlights");
  assert.equal(b.getAttribute("aria-disabled"), "true");
  assert.equal(b.querySelector(".desk-tabmenu__hint").textContent, NO_HIGHLIGHTS);
  b.click();
  assert.equal(tab.isOn("highlights"), true, "a press changes nothing");
  const note = document.getElementById(more().getAttribute("aria-describedby"));
  assert.match(note.textContent, /Highlights is unavailable: this browser can’t draw them\./);
  item("Key terms").focus();
  key(item("Key terms"), "ArrowDown");
  assert.equal(document.activeElement?.dataset?.key, "open", "past Highlights, to Open in this pane");
});

test("Escape closes More and gives focus back to its button", () => {
  const pane = rowWith(() => [viewGroup(tab)]);
  item("Key terms").focus();
  key(item("Key terms"), "Escape");
  assert.equal(more(), null);
  assert.ok(document.activeElement === pane.el.querySelector(".desk-tabrow__more"), "focus is on More");
});

// ---- the LIT tab itself ----------------------------------------------------------

class FakeResizeObserver {
  observe() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= FakeResizeObserver;
window.ResizeObserver ??= FakeResizeObserver;

/** A LIT tab with the page behind it: a change is kept, then handed back, as desk-page.js does. */
async function litPane(paneId, hide = []) {
  globalThis.fetch = () => new Promise(() => {}); // no chapter ever arrives; the bar doesn't wait for one
  const { createLitPane } = await import("../src/scripts/desk/lit-pane.js");
  let kept = [...hide];
  const asked = [];
  const made = createLitPane({
    paneId,
    start: { bookKey: "john", chapter: 3, verse: null },
    drafts: {},
    onPlace: () => {},
    hide,
    onMark: (id, on) => {
      asked.push([id, on]);
      kept = on ? kept.filter((m) => m !== id) : [...kept, id];
      made.setMarks(kept);
    },
  });
  // The page's own changes (an undo) go through its layout as well.
  const setMarks = (list) => {
    kept = [...list];
    made.setMarks(list);
  };
  await settle(0); // it goes to its passage in a microtask
  return { ...made, setMarks, asked, kept: () => kept };
}
const marksOn = (el) => ["data-vn", "data-fn", "data-terms", "data-highlights"].map((a) => el.getAttribute(a));

test("a LIT tab gives More its View group, then “Open on its page” in a new tab; its bar has neither", async () => {
  const made = await litPane("p9");
  document.body.replaceChildren(made.el);
  const [view, page, ...rest] = made.moreLines();
  assert.equal(view.heading, VIEW_HEADING);
  assert.deepEqual(view.lines.map((l) => l.label), ["Verse and chapter numbers", "Footnote letters", "Key terms", "Highlights"]);
  assert.equal(page.label, "Open on its page");
  assert.equal(page.href, "/john-3/", "the passage the field names");
  assert.equal(page.newTab, true);
  assert.equal(page.name, "Open John 3 on its page, in a new tab");
  assert.equal(rest.length, 0);
  assert.equal(made.el.querySelector(".desk-passage .desk-lit__show, .desk-passage a"), null, "the bar holds the passage alone");
  made.destroy();
});

test("two LIT tabs open at once show different marks, each from its own View", async () => {
  // BVJ, 2026-11-12: "Different LIT panes open at the same time should be
  // able to have different settings active simultaneously."
  const a = await litPane("p1");
  const b = await litPane("p2", ["terms"]);
  document.body.replaceChildren(a.el, b.el);
  assert.deepEqual(marksOn(a.el), [null, null, null, null], "a tab shows everything until told otherwise");
  assert.deepEqual(marksOn(b.el), [null, null, "off", null], "and opens as the layout kept it");

  const rowA = rowWith(() => a.moreLines());
  item("Verse and chapter numbers").click();
  item("Highlights").click();
  assert.deepEqual(a.asked, [["vn", false], ["highlights", false]], "the page hears each change, to keep with the tab");
  assert.deepEqual(marksOn(a.el), ["off", null, null, "off"]);
  assert.deepEqual(marksOn(b.el), [null, null, "off", null], "the other tab is as it was");
  assert.deepEqual(Object.values(checked()), ["false", "true", "true", "false"], "the open menu follows its tab");
  for (const attr of PAGE_ATTRS) assert.equal(root.hasAttribute(attr), false, `${attr} is the chapter pages', and stays theirs`);
  rowA.closeMenus();

  rowWith(() => b.moreLines());
  assert.deepEqual(Object.values(checked()), ["true", "true", "false", "true"], "the other tab's More says what it shows");
  a.destroy();
  b.destroy();
});

test("the page sets a tab's marks too (an undo), and the tab tells whoever draws on its text", async () => {
  const made = await litPane("p3");
  document.body.replaceChildren(made.el);
  let heard = 0;
  const hear = (e) => { if (e.detail?.name === "paneMarks" && e.detail.paneId === "p3") heard++; };
  document.addEventListener(SETTINGS_EVENT, hear);
  made.setMarks(["vn", "fn", "terms", "highlights"]);
  assert.deepEqual(marksOn(made.el), ["off", "off", "off", "off"]);
  assert.equal(heard, 1);
  made.setMarks(["highlights", "terms", "fn", "vn"]);
  assert.equal(heard, 1, "the same marks again change nothing");
  assert.deepEqual(made.kept().toSorted(), ["fn", "highlights", "terms", "vn"]);
  // View says the four are off and turns any of them back on.
  rowWith(() => made.moreLines());
  assert.deepEqual(Object.values(checked()), ["false", "false", "false", "false"]);
  item("Footnote letters").click();
  assert.deepEqual(marksOn(made.el), ["off", null, "off", "off"]);
  assert.deepEqual(made.kept().toSorted(), ["highlights", "terms", "vn"]);
  document.removeEventListener(SETTINGS_EVENT, hear);
  made.destroy();
});

test("a tab's highlights are drawn by its own switch, and by none while “Hide my marks” is on", () => {
  const a = document.createElement("div");
  a.className = "desk-lit";
  const b = a.cloneNode();
  for (const el of [a, b]) el.innerHTML = `<div class="chapter-paragraphs"><p>text</p></div>`;
  document.body.replaceChildren(a, b);
  stampMarks(b, ["highlights"]);
  assert.equal(highlightsShownIn(a.querySelector("p")), true);
  assert.equal(highlightsShownIn(b.querySelector("p")), false);
  setHideAll(true);
  assert.equal(highlightsShownIn(a.querySelector("p")), false);
  setHideAll(false);
  assert.equal(highlightsShownIn(a.querySelector("p")), true);
  stampMarks(b, []);
  assert.equal(highlightsShownIn(b.querySelector("p")), true, "and a mark taken off the list shows again");
});

test("a Reading left on from before tabs kept their own marks gives the chapter pages their switches back, once", () => {
  // The old Reading turned Chapter View's switches off and listed them.
  for (const [attr, k] of [["data-vn", "lit-verse-numbers"], ["data-fn", "lit-fn-letters"], ["data-terms", "lit-terms"]]) {
    root.setAttribute(attr, "off");
    localStorage.setItem(k, "off");
  }
  setSetting("highlights", "off");
  localStorage.setItem("lit-desk-reading-off", JSON.stringify(["vn", "terms", "highlights"]));
  undoOldReading();
  assert.equal(root.hasAttribute("data-vn"), false);
  assert.equal(localStorage.getItem("lit-verse-numbers"), null);
  assert.equal(root.hasAttribute("data-terms"), false);
  assert.equal(getSetting("highlights"), "on");
  assert.equal(root.getAttribute("data-fn"), "off", "what Reading hadn't turned off is the reader's own choice");
  assert.equal(localStorage.getItem("lit-fn-letters"), "off");
  assert.equal(localStorage.getItem("lit-desk-reading-off"), null, "and the list is gone");
  // With no list, nothing is touched.
  undoOldReading();
  assert.equal(root.getAttribute("data-fn"), "off");
  for (const bad of ["{}", "nope", "7"]) {
    localStorage.setItem("lit-desk-reading-off", bad);
    undoOldReading();
    assert.equal(localStorage.getItem("lit-desk-reading-off"), null, bad);
    assert.equal(root.getAttribute("data-fn"), "off", bad);
  }
});

// ---- what the browser can't be asked here: the page's markup and the stylesheets ----

test("Study's Display tray carries no View group of the text's marks: the page passes no scriptureControls", () => {
  // The tray is drawn at build by SiteHeader.astro, which happy-dom can't run.
  const page = readFileSync(new URL("../src/pages/study.astro", import.meta.url), "utf8");
  assert.doesNotMatch(page, /scriptureControls=/);
});

test("a tab's text follows its tab's switches, never the chapter pages' (the stylesheets)", () => {
  const css = (name) => readFileSync(new URL(`../src/styles/${name}`, import.meta.url), "utf8");
  const global = css("global.css");
  const desk = css("desk.css");
  // Chapter View's rules leave out a text with switches of its own. Every
  // rule keyed on the page's switch says so, or a tab would follow the page.
  const pageRules = global.match(/html\[data-(?:vn|fn|terms)="off"\][^{,]*/g) ?? [];
  assert.equal(pageRules.length, 4, "numbers, letters, the gap after a number, and key terms");
  for (const rule of pageRules) assert.match(rule, /\.chapter-paragraphs:not\(\[data-own-marks\]\)/, rule.trim());
  // The tab's own, one for each mark the text itself draws.
  for (const sel of [
    '.desk-lit[data-vn="off"] .chapter-paragraphs sup.vn:not(:focus-visible)',
    '.desk-lit[data-fn="off"] .chapter-paragraphs sup.fn-ref:not(:focus-within)',
    '.desk-lit[data-vn="off"] .chapter-paragraphs sup.vn:not(:focus-visible) + .vn-gap',
    '.desk-lit[data-terms="off"] .chapter-paragraphs .term',
    '.desk-lit[data-vn="off"] .desk-lit__heading:not(.desk-lit__heading--book)',
    '.desk-lit[data-vn="off"] .desk-lit__heading-number',
  ]) assert.ok(desk.includes(sel), sel);
  assert.doesNotMatch(desk, /html\[data-(?:vn|fn|terms)=/, "nothing in the desk's stylesheet reads the page's switches");
  // And the tab marks each chapter's text as its own.
  const pane = readFileSync(new URL("../src/scripts/desk/lit-pane.js", import.meta.url), "utf8");
  assert.match(pane, /box\.dataset\.ownMarks = ""/);
});
