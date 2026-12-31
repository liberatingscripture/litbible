// A pane of tabs on Study (study-tabs.js; Featherboa's Phase 9b,
// SITE-FEATHERBOA.md, "Panes of tabs"; SD-22 to SD-27, SD-29, SD-67, ST-08,
// ST-53), driven in a browser DOM: the row of tabs in plain words with one
// open, a × on each and Delete, the arrows along the row, More (Open in this
// pane and its list, Move this tab to, Place in row, Follow reading, Close), the tabs that
// don't fit folding into "N more", the open tab's ‹ ›, the +, and a New tab's list.
//
// happy-dom lays nothing out, so a test that folds hands the pane its
// measures and gives the row a width.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { window } from "./helpers/browser-env.mjs";

const { createTabPane, drawOffer } = await import("../src/scripts/desk/study-tabs.js");

const OFFER = [
  { heading: "Scripture", kinds: [{ kind: "lit", label: "The LIT" }, { kind: "greek", label: "Greek" }, { kind: "footnotes", label: "Footnotes" }, { kind: "verse", label: "This verse" }] },
  { heading: "Yours", kinds: [{ kind: "mine", label: "Notes" }] },
  { heading: null, kinds: [{ kind: "search", label: "Search" }] },
];

const TABS = [
  { id: "t2", kind: "mine", name: "Notes", follows: true },
  { id: "t3", kind: "footnotes", name: "Footnotes", follows: true },
  { id: "t4", kind: "verse", name: "This verse", follows: false },
  { id: "t5", kind: "greek", name: "Greek", follows: true },
];

const VIEW = {
  index: 1,
  label: "Right pane",
  working: true,
  tabs: TABS,
  open: "t2",
  keys: [],
  offer: OFFER,
  moves: [{ name: "left", label: "Left pane" }],
};

let made = [];
afterEach(() => {
  for (const p of made) p.destroy();
  made = [];
  document.body.innerHTML = "";
});

/** A pane drawn with `view`, and what it told the page. */
function pane(view = {}, { measure } = {}) {
  const heard = [];
  const on = Object.fromEntries(["select", "close", "step", "open", "move", "shift", "follow", "add"].map((k) => [k, (...a) => heard.push([k, ...a])]));
  const p = createTabPane({ on, ...(measure ? { measure } : {}) });
  made.push(p);
  document.body.append(p.el);
  p.update({ ...VIEW, ...view });
  return { p, heard };
}

const label = (b) => b.querySelector(".desk-tabmenu__label").textContent;
const tabsOf = (p) => [...p.row.querySelectorAll('[role="tab"]')];
const shown = (p) => tabsOf(p).filter((b) => !b.hidden).map((b) => b.textContent.trim());
const key = (target, k, init = {}) => target.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init }));
const focused = () => document.activeElement?.textContent?.trim() ?? null;
const menu = (label) => document.querySelector(`.desk-tabmenu[aria-label="${label}"]`);
const line = (m, k) => m.querySelector(`[data-key="${k}"]`);

test("the row is the pane's tabs in plain words, one open, with one tab stop, and the working pane's underline is green", () => {
  const { p } = pane();
  const list = p.row.querySelector('[role="tablist"]');
  assert.equal(list.getAttribute("aria-label"), "Right pane: tabs");
  assert.equal(p.el.getAttribute("aria-label"), "Right pane");
  assert.deepEqual(shown(p), ["Notes", "Footnotes", "This verse", "Greek"]);
  assert.deepEqual(tabsOf(p).map((b) => b.getAttribute("aria-selected")), ["true", "false", "false", "false"]);
  assert.deepEqual(tabsOf(p).map((b) => b.tabIndex), [0, -1, -1, -1]);
  assert.equal(tabsOf(p)[0].getAttribute("aria-controls"), "deskTabPanel-t2");
  assert.deepEqual(tabsOf(p).map((b) => b.dataset.kind), ["mine", "footnotes", "verse", "greek"]);
  // The working pane is where something new opens: its open tab's underline is green.
  assert.ok(p.el.classList.contains("desk-pane--working"));
  assert.equal(list.classList.contains("kit-tabs--away"), false);
  // Another pane's is ink.
  p.update({ working: false, label: "Left pane", index: 0 });
  assert.equal(p.el.classList.contains("desk-pane--working"), false);
  assert.ok(list.classList.contains("kit-tabs--away"));
  // More is one icon, named in words.
  const more = p.row.querySelector(".desk-tabrow__more");
  assert.equal(more.getAttribute("aria-label"), "More");
  assert.equal(more.getAttribute("aria-haspopup"), "menu");
});

test("a click opens a tab and its × closes it; Delete closes the tab with focus, and the tab beside takes the stop", () => {
  const { p, heard } = pane();
  tabsOf(p)[1].click();
  assert.deepEqual(heard.pop(), ["select", "t3"]);
  tabsOf(p)[2].querySelector(".desk-tabrow__x").click();
  assert.deepEqual(heard.pop(), ["close", "t4"], "the × closes, and opens nothing");
  assert.equal(heard.length, 0);
  // Delete, on the tab with focus.
  tabsOf(p)[2].focus();
  key(tabsOf(p)[2], "Delete");
  assert.deepEqual(heard.pop(), ["close", "t4"]);
  // The page closes it; the tab after it holds the row's stop and takes focus.
  p.update({ tabs: TABS.filter((t) => t.id !== "t4") });
  assert.deepEqual(shown(p), ["Notes", "Footnotes", "Greek"]);
  assert.deepEqual(tabsOf(p).map((b) => b.tabIndex), [-1, -1, 0]);
  assert.ok(p.focusTab());
  assert.equal(focused(), "Greek");
});

test("the arrows, Home and End move along the row, round at its ends, and open nothing on the way", () => {
  const { p, heard } = pane();
  tabsOf(p)[0].focus();
  key(tabsOf(p)[0], "ArrowRight");
  assert.equal(focused(), "Footnotes");
  assert.deepEqual(tabsOf(p).map((b) => b.tabIndex), [-1, 0, -1, -1], "the stop moves with focus");
  key(document.activeElement, "End");
  assert.equal(focused(), "Greek");
  key(document.activeElement, "ArrowRight");
  assert.equal(focused(), "Notes", "round from the last to the first");
  key(document.activeElement, "ArrowLeft");
  assert.equal(focused(), "Greek");
  key(document.activeElement, "Home");
  assert.equal(focused(), "Notes");
  assert.deepEqual(heard, [], "Enter or Space opens a tab (a button's own click), the arrows don't");
});

test("More holds Open in this pane, Move this tab to, Place in row, Follow reading, and Close, and the arrows go down it", () => {
  const { p } = pane();
  const more = p.row.querySelector(".desk-tabrow__more");
  more.click();
  const m = menu("More");
  assert.ok(m, "More opened");
  assert.equal(m.getAttribute("role"), "menu");
  assert.equal(more.getAttribute("aria-expanded"), "true");
  const items = [...m.querySelectorAll("button")];
  assert.deepEqual(items.map(label), ["Open in this pane", "Left pane", "Move one place left", "Move one place right", "Follow reading", "Close"]);
  assert.equal(focused(), "Open in this pane", "focus goes to the first line");
  assert.equal(line(m, "open").getAttribute("aria-haspopup"), "menu");
  // "Move this tab to" heads its lines; each says where in full.
  const group = line(m, "move-left").closest('[role="group"]');
  assert.equal(document.getElementById(group.getAttribute("aria-labelledby")).textContent, "Move this tab to");
  assert.equal(line(m, "move-left").getAttribute("aria-label"), "Move this tab to the left pane");
  // Follow reading is a switch, on for a tab that follows.
  const follow = line(m, "follow");
  assert.equal(follow.getAttribute("role"), "menuitemcheckbox");
  assert.equal(follow.getAttribute("aria-checked"), "true");
  assert.ok(follow.classList.contains("kit-switch"));
  assert.equal(line(m, "close").getAttribute("aria-label"), "Close Notes");
  // Down and up go along the lines and round.
  key(document.activeElement, "ArrowDown");
  assert.equal(focused(), "Left pane");
  key(document.activeElement, "ArrowUp");
  key(document.activeElement, "ArrowUp");
  assert.equal(focused(), "Close");
  // Escape puts it away and gives focus back to More.
  key(document.activeElement, "Escape");
  assert.ok(!menu("More"));
  assert.ok(document.activeElement === more);
  assert.equal(more.getAttribute("aria-expanded"), "false");
});

test("More's lines tell the page: move the tab, switch Follow reading off and on, and close it", () => {
  const { p, heard } = pane();
  p.openMore();
  line(menu("More"), "move-left").click();
  assert.deepEqual(heard.pop(), ["move", "t2", "left"]);
  assert.ok(!menu("More"), "a move closes the menu");

  p.openMore();
  const follow = line(menu("More"), "follow");
  follow.click();
  assert.deepEqual(heard.pop(), ["follow", "t2", false]);
  assert.equal(follow.getAttribute("aria-checked"), "false", "the switch shows what it did");
  assert.ok(menu("More"), "a switch keeps the menu open");
  follow.click();
  assert.deepEqual(heard.pop(), ["follow", "t2", true]);

  line(menu("More"), "close").click();
  assert.deepEqual(heard.pop(), ["close", "t2"]);
  assert.ok(!menu("More"));
  // A pinned tab's switch is off.
  p.update({ open: "t4" });
  p.openMore();
  assert.equal(line(menu("More"), "follow").getAttribute("aria-checked"), "false");
  assert.equal(line(menu("More"), "close").getAttribute("aria-label"), "Close This verse");
  p.closeMenus();
});

test("Open in this pane lists the kinds in their groups, and a choice opens one here", () => {
  const { p, heard } = pane();
  p.openMore();
  const opener = line(menu("More"), "open");
  key(opener, "ArrowRight");
  const list = menu("Open in this pane");
  assert.ok(list, "the right arrow opens the list");
  assert.ok(list.classList.contains("desk-tabmenu--sub"));
  assert.equal(opener.getAttribute("aria-expanded"), "true");
  assert.deepEqual([...list.querySelectorAll(".desk-tabmenu__heading")].map((h) => h.textContent), ["Scripture", "Yours"]);
  assert.deepEqual([...list.querySelectorAll("button")].map((b) => b.textContent.trim()), ["The LIT", "Greek", "Footnotes", "This verse", "Notes", "Search"]);
  assert.equal(focused(), "The LIT");
  // The left arrow steps back to the line it came from.
  key(document.activeElement, "ArrowLeft");
  assert.ok(!menu("Open in this pane"));
  assert.ok(menu("More"), "More stays");
  assert.equal(focused(), "Open in this pane");
  // A choice opens that kind in this pane, and every menu closes.
  opener.click();
  line(menu("Open in this pane"), "open-greek").click();
  // Never deepEqual an element: the third is More, where a chooser opens (Q312).
  const [what, kind, anchor] = heard.pop();
  assert.deepEqual([what, kind], ["open", "greek"]);
  assert.ok(anchor === p.row.querySelector(".desk-tabrow__more"), "More, which stays when its menus close");
  assert.ok(!menu("More"));
  assert.ok(!menu("Open in this pane"));
});

test("a place's one group with no heading is its lines, flat, in Open in this pane and a New tab's list", () => {
  const flat = [{ heading: null, kinds: [{ kind: "lit", label: "The LIT" }, { kind: "search", label: "Search" }, { kind: "mine", label: "Notes" }, { kind: "collection", label: "Collection…" }, { kind: "sheet", label: "Sheet…" }] }];
  const { p, heard } = pane({ offer: flat });
  p.openMore();
  line(menu("More"), "open").click();
  const list = menu("Open in this pane");
  assert.equal(list.querySelectorAll(".desk-tabmenu__heading").length, 0);
  assert.deepEqual([...list.querySelectorAll('[role="menuitem"]')].map((b) => b.textContent.trim()), ["The LIT", "Search", "Notes", "Collection…", "Sheet…"], "each its own line, none blank");
  line(list, "open-sheet").click();
  const [what, kind] = heard.pop();
  assert.deepEqual([what, kind], ["open", "sheet"]);
  const list2 = drawOffer(flat, () => {});
  assert.deepEqual([...list2.querySelectorAll("button")].map((b) => b.textContent), ["The LIT", "Search", "Notes", "Collection…", "Sheet…"]);
  assert.equal(list2.querySelectorAll("h3").length, 0);
});

test("“Place in row” says which place the open tab has, and steps it left or right where it can go (Q457)", () => {
  const { p, heard } = pane({ open: "t3" });
  const off = (b) => b.getAttribute("aria-disabled") === "true";
  const why = (b) => document.getElementById(b.getAttribute("aria-describedby") ?? "")?.textContent ?? null;
  /** More opened on t3 with the tabs in this order: the menu, its heading, and its two steps. */
  const more = (...ids) => {
    p.closeMenus();
    p.update({ ...VIEW, open: "t3", tabs: ids.map((id) => TABS.find((t) => t.id === id)) });
    p.openMore();
    const m = menu("More");
    const left = line(m, "place-left");
    const right = line(m, "place-right");
    const said = (id) => document.getElementById(id ?? "")?.textContent ?? null;
    return { m, left, right, heading: said(left?.closest('[role="group"]').getAttribute("aria-labelledby")), note: said(m.getAttribute("aria-describedby")) };
  };
  let at = more("t2", "t3", "t4", "t5");
  assert.equal(at.heading, "Place in row: 2 of 4");
  assert.deepEqual([at.left, at.right].map((b) => b.getAttribute("aria-label")), ["Move this tab one place left", "Move this tab one place right"]);
  assert.deepEqual([off(at.left), off(at.right), why(at.left), why(at.right), at.note], [false, false, null, null, null]);
  at.left.click();
  assert.deepEqual(heard.pop(), ["shift", "t3", -1]);
  assert.ok(at.m.isConnected, "the menu stays, so it can go further");
  at = more("t2", "t3", "t4", "t5");
  at.right.click();
  assert.deepEqual(heard.pop(), ["shift", "t3", 1]);
  // First, and last: the step that has nowhere to go says why, and does nothing.
  at = more("t3", "t2", "t4", "t5");
  assert.deepEqual([at.heading, off(at.left), why(at.left), off(at.right)], ["Place in row: 1 of 4", true, "Already first", false]);
  assert.equal(at.note, "Move one place left is unavailable: already first.");
  at.left.click();
  assert.deepEqual(heard, []);
  at = more("t2", "t4", "t5", "t3");
  assert.deepEqual([at.heading, off(at.left), off(at.right), why(at.right)], ["Place in row: 4 of 4", false, true, "Already last"]);
  // Alone in its row it has no steps.
  at = more("t3");
  assert.deepEqual([at.left === null, at.right === null], [true, true]);
  p.closeMenus();
});

test("a step in “Place in row” reads its words again as it goes, and the arrows go on from a line that ran out (Q457)", () => {
  const heard = [];
  let tabs = TABS;
  const p = createTabPane({ on: { shift: (id, by) => {
    heard.push(by);
    const at = tabs.findIndex((t) => t.id === id);
    tabs = tabs.filter((t) => t.id !== id);
    tabs.splice(at + by, 0, TABS.find((t) => t.id === id));
    p.update({ ...VIEW, open: "t3", tabs });
  } } });
  made.push(p);
  document.body.append(p.el);
  p.update({ ...VIEW, open: "t3" });
  p.openMore();
  const m = menu("More");
  const left = line(m, "place-left");
  const right = line(m, "place-right");
  const heading = () => m.querySelectorAll(".desk-tabmenu__heading")[1].textContent;
  const on = () => document.activeElement?.dataset.key ?? null;
  left.focus();
  left.click();
  assert.equal(heading(), "Place in row: 1 of 4");
  assert.equal(left.getAttribute("aria-disabled"), "true");
  assert.equal(on(), "place-left", "focus stays, so a reader isn't thrown out of the menu");
  left.click();
  assert.deepEqual(heard, [-1], "it can go no further");
  key(document.activeElement, "ArrowDown");
  assert.equal(on(), "place-right");
  for (let i = 0; i < 5; i++) right.click();
  assert.deepEqual(heard, [-1, 1, 1, 1], "to the end, and no further");
  assert.equal(heading(), "Place in row: 4 of 4");
  assert.equal(right.getAttribute("aria-disabled"), "true");
  assert.equal(left.getAttribute("aria-disabled"), null);
  assert.deepEqual(tabsOf(p).map((b) => b.dataset.tab), ["t2", "t4", "t5", "t3"]);
  assert.equal(document.getElementById(m.getAttribute("aria-describedby")).textContent, "Move one place right is unavailable: already last.");
  key(document.activeElement, "ArrowUp");
  assert.equal(on(), "place-left");
});

test("a tab that can't follow has no switch, and a lone pane has nowhere to move a tab", () => {
  const { p } = pane({
    index: 0,
    label: "Pane",
    tabs: [{ id: "t1", kind: "lit", name: "John 3", follows: null }, ...TABS],
    open: "t1",
    moves: [],
  });
  p.openMore();
  const items = [...menu("More").querySelectorAll("button")].map(label);
  assert.deepEqual(items, ["Open in this pane", "Move one place left", "Move one place right", "Close"]);
  assert.equal(line(menu("More"), "close").getAttribute("aria-label"), "Close John 3");
  p.closeMenus();
  // Three panes: two places to go, in order.
  p.update({ moves: [{ name: "middle", label: "Middle pane" }, { name: "right", label: "Right pane" }] });
  p.openMore();
  assert.deepEqual([...menu("More").querySelectorAll('[data-key^="move-"]')].map((b) => b.getAttribute("aria-label")), ["Move this tab to the middle pane", "Move this tab to the right pane"]);
  p.closeMenus();
  // A new pane at the right says its own name (Q461).
  p.update({ moves: [{ name: "new", label: "New pane at the right", said: "Move this tab to a new pane at the right" }] });
  p.openMore();
  const fresh = line(menu("More"), "move-new");
  assert.deepEqual([label(fresh), fresh.getAttribute("aria-label")], ["New pane at the right", "Move this tab to a new pane at the right"]);
  p.closeMenus();
});

test("while following is off, a tab's “Follow reading” says what to do, and does nothing (Q198)", () => {
  const verse = { id: "t2", kind: "verse", name: "This verse", follows: false, noLead: true };
  const { p, heard } = pane({ tabs: [verse], open: "t2" });
  p.openMore();
  const follow = line(menu("More"), "follow");
  assert.equal(follow.getAttribute("role"), "menuitemcheckbox");
  assert.deepEqual([follow.getAttribute("aria-checked"), follow.getAttribute("aria-disabled")], ["false", "true"]);
  assert.equal(document.getElementById(follow.getAttribute("aria-describedby")).textContent, "Turn on Lead first");
  const described = document.getElementById(menu("More").getAttribute("aria-describedby"));
  assert.equal(described.textContent, "Follow reading is unavailable: turn on Lead first.");
  follow.click();
  assert.deepEqual([heard, follow.getAttribute("aria-checked")], [[], "false"]);
  p.closeMenus();
  // On again: the switch alone.
  p.update({ tabs: [{ ...verse, follows: true, noLead: false }] });
  p.openMore();
  const again = line(menu("More"), "follow");
  assert.equal(again.textContent.trim(), "Follow reading");
  assert.equal(again.getAttribute("aria-disabled"), null);
  again.click();
  assert.deepEqual(heard.pop(), ["follow", "t2", false]);
});

test("the lead LIT tab's name says so, and behind another tab it carries its mark after its name (Q198)", () => {
  const lits = [{ id: "t2", kind: "lit", name: "John 3", follows: null, lead: false }, { id: "t3", kind: "lit", name: "Luke 4", follows: null, lead: true }];
  const { p } = pane({ tabs: lits, open: "t2" });
  const [john, luke] = tabsOf(p);
  const marks = () => tabsOf(p).map((b) => b.querySelectorAll(".desk-tabrow__lead svg[data-icon='lead']").length);
  assert.deepEqual(shown(p), ["John 3", "Luke 4, lead"], "its words, as a screen reader has them");
  assert.deepEqual(marks(), [0, 1]);
  assert.deepEqual([...luke.children].map((x) => x.classList[0]), ["desk-tabrow__name", "desk-tabrow__said", "desk-tabrow__lead", "desk-tabrow__x"], "after the name, before the ×");
  assert.ok(luke.querySelector(".desk-tabrow__said.sr-only"), "the word is for a screen reader alone: the mark is the eye's");
  assert.equal(luke.querySelector(".desk-tabrow__name").textContent, "Luke 4");
  // Opened, it keeps its word, and "Lead" in its own bar is the mark.
  p.update({ open: "t3" });
  assert.deepEqual([shown(p), marks()], [["John 3", "Luke 4, lead"], [0, 0]]);
  // Another made so, then none (following off): the mark moves and goes, each tab the same element.
  p.update({ tabs: lits.map((t) => ({ ...t, lead: t.id === "t2" })) });
  assert.deepEqual([shown(p), marks()], [["John 3, lead", "Luke 4"], [1, 0]]);
  assert.ok(tabsOf(p)[0] === john);
  assert.deepEqual([...john.children].map((x) => x.classList[0]), ["desk-tabrow__name", "desk-tabrow__said", "desk-tabrow__lead", "desk-tabrow__x"]);
  p.update({ tabs: lits.map((t) => ({ ...t, lead: false })) });
  assert.deepEqual(shown(p), ["John 3", "Luke 4"]);
  assert.deepEqual(marks(), [0, 0]);
});

test("the open tab's ‹ › say where they go, and one at an end says it can't", () => {
  const { p, heard } = pane({
    tabs: [{ id: "t1", kind: "lit", name: "Revelation 22", follows: null }],
    open: "t1",
    keys: [{ dir: -1, name: "Previous chapter", to: "Revelation 21" }, { dir: 1, name: "Next chapter", to: null }],
  });
  const [prev, next] = p.row.querySelectorAll(".desk-tabrow__step");
  assert.equal(prev.getAttribute("aria-label"), "Previous chapter, Revelation 21");
  assert.equal(prev.getAttribute("aria-disabled"), "false");
  assert.equal(next.getAttribute("aria-label"), "Next chapter");
  assert.equal(next.getAttribute("aria-disabled"), "true", "unavailable, not disabled, so it keeps its place in the order");
  assert.equal(next.disabled, false);
  prev.click();
  next.click();
  assert.deepEqual(heard, [["step", "t1", -1]]);
  // Another kind has no keys.
  p.update({ tabs: TABS, open: "t2", keys: [] });
  assert.equal(p.row.querySelector(".desk-tabrow__keys").hidden, true);
  assert.equal(p.row.querySelectorAll(".desk-tabrow__step").length, 0);
});

test("eight tabs in a narrow pane fold into “N more”, the open tab always shown, and its menu opens one", () => {
  const eight = Array.from({ length: 8 }, (_, i) => ({ id: `t${i + 2}`, kind: "search", name: `Tab ${i + 1}`, follows: null }));
  // Each tab 100px, "N more" 70px, and room for 330px of tabs (a 280px pane is less).
  const measure = { tab: () => 100, more: () => 70, room: () => 330 };
  const { p, heard } = pane({ tabs: eight, open: "t9" }, { measure });
  // Nothing folds in a row that isn't laid out.
  assert.equal(p.row.querySelector(".desk-tabrow__fold").hidden, true);
  Object.defineProperty(p.row, "clientWidth", { configurable: true, value: 400 });
  p.fold();
  assert.deepEqual(shown(p), ["Tab 1", "Tab 8"], "as many as fit from the left, and the open one in its place");
  const fold = p.row.querySelector(".desk-tabrow__fold");
  assert.equal(fold.hidden, false);
  assert.equal(fold.textContent.trim(), "6 more");
  assert.equal(fold.getAttribute("aria-label"), "6 more tabs");
  assert.equal(fold.getAttribute("aria-haspopup"), "menu");
  // The arrows pass over the folded tabs.
  tabsOf(p)[0].focus();
  key(document.activeElement, "ArrowRight");
  assert.equal(focused(), "Tab 8");
  // Its menu lists them in order; a choice opens one.
  fold.click();
  const m = menu("6 more tabs");
  assert.deepEqual([...m.querySelectorAll("button")].map((b) => b.textContent.trim()), ["Tab 2", "Tab 3", "Tab 4", "Tab 5", "Tab 6", "Tab 7"]);
  assert.equal(fold.getAttribute("aria-expanded"), "true");
  m.querySelectorAll("button")[2].click();
  assert.deepEqual(heard.pop(), ["select", "t5"], "Tab 4");
  assert.ok(!menu("6 more tabs"));
  // The page opens it: now that one shows, and the rest fold.
  p.update({ open: "t5" });
  assert.deepEqual(shown(p), ["Tab 1", "Tab 4"]);
  assert.equal(fold.textContent.trim(), "6 more");
  // With room for all, none fold.
  p.update({ tabs: eight.slice(0, 3) });
  assert.deepEqual(shown(p), ["Tab 1", "Tab 2", "Tab 3"]);
  assert.equal(fold.hidden, true);
});

test("a lead LIT tab folded into “N more” says so in its line (Q198)", () => {
  const tabs = ["John 3", "Luke 4", "Acts 2"].map((name, i) => ({ id: `t${i + 2}`, kind: "lit", name, follows: null, lead: i === 2 }));
  const { p } = pane({ tabs, open: "t2" }, { measure: { room: () => 150, tab: () => 100, more: () => 50 } });
  Object.defineProperty(p.row, "clientWidth", { configurable: true, value: 400 });
  p.fold();
  p.row.querySelector(".desk-tabrow__fold").click();
  const lines = [...menu("2 more tabs").querySelectorAll('[role="menuitem"]')].map((b) => b.textContent);
  assert.deepEqual(lines, ["Luke 4", "Acts 2, lead"]);
});

test("the tab stop is never on a folded tab", () => {
  const eight = Array.from({ length: 8 }, (_, i) => ({ id: `t${i + 2}`, kind: "search", name: `Tab ${i + 1}`, follows: null }));
  const measure = { tab: () => 100, more: () => 70, room: () => 330 };
  const { p } = pane({ tabs: eight, open: "t2" }, { measure });
  Object.defineProperty(p.row, "clientWidth", { configurable: true, value: 400 });
  // The stop sits on Tab 5, which the next fold puts away.
  tabsOf(p)[4].focus();
  p.fold();
  assert.equal(tabsOf(p)[4].hidden, true);
  assert.deepEqual(tabsOf(p).filter((b) => b.tabIndex === 0).map((b) => b.textContent.trim()), ["Tab 1"], "the open tab holds it");
});

test("a New tab's list is grouped under its headings, and a choice tells which kind, with the button pressed (BVJ, 2026-12-07)", () => {
  const picked = [];
  const list = drawOffer(VIEW.offer, (kind, button) => picked.push([kind, button]));
  document.body.append(list);
  assert.deepEqual([...list.querySelectorAll("h3")].map((h) => h.textContent), ["Scripture", "Yours"]);
  const groups = [...list.querySelectorAll('[role="group"]')];
  assert.deepEqual(groups.map((g) => document.getElementById(g.getAttribute("aria-labelledby")).textContent), ["Scripture", "Yours"]);
  const buttons = [...list.querySelectorAll("button")];
  assert.deepEqual(buttons.map((b) => b.textContent), ["The LIT", "Greek", "Footnotes", "This verse", "Notes", "Search"]);
  buttons[4].click();
  assert.equal(picked.length, 1);
  assert.equal(picked[0][0], "mine");
  assert.ok(picked[0][1] === buttons[4], "the button pressed, where a chooser opens (Q312)");
  list.remove();
});

test("the + after the last tab asks for a New tab, and a New tab alone in its pane has no ×, Delete, or Close (BVJ, 2026-12-07)", () => {
  const { p, heard } = pane();
  const plus = p.row.querySelector(".desk-tabrow__new");
  assert.equal(plus.getAttribute("aria-label"), "New tab");
  assert.ok(plus.previousElementSibling === p.row.querySelector(".desk-tabrow__fold"), "after the tabs and their “N more”");
  plus.click();
  assert.deepEqual(heard.pop(), ["add"]);
  // A pane that holds only a New tab.
  p.update({ tabs: [{ id: "n1", kind: "new", name: "New tab", follows: null, closable: false }], open: "n1" });
  const only = tabsOf(p)[0];
  assert.equal(only.querySelector(".desk-tabrow__x").hidden, true);
  assert.equal(plus.hidden, true, "no + over an open New tab, which it would only bring forward");
  only.querySelector(".desk-tabrow__x").click();
  assert.deepEqual(heard.pop(), ["select", "n1"], "a press where the × was selects it");
  only.focus();
  key(only, "Delete");
  assert.equal(heard.length, 0, "Delete closes nothing");
  p.openMore();
  assert.equal(line(menu("More"), "close"), null, "no Close");
  p.closeMenus();
  // Beside another tab, it closes as any tab does.
  p.update({ tabs: [TABS[0], { id: "n1", kind: "new", name: "New tab", follows: null }], open: "t2" });
  assert.equal(plus.hidden, false, "behind another tab, the + brings it forward");
  p.update({ open: "n1" });
  assert.equal(tabsOf(p)[1].querySelector(".desk-tabrow__x").hidden, false);
  tabsOf(p)[1].focus();
  key(tabsOf(p)[1], "Delete");
  assert.deepEqual(heard.pop(), ["close", "n1"]);
});

test("focusTab focuses the tab named, else the row's stop, else the open one", () => {
  const { p } = pane();
  assert.ok(p.focusTab("t5"));
  assert.equal(focused(), "Greek");
  document.body.focus();
  assert.ok(p.focusTab());
  assert.equal(focused(), "Greek", "the stop moved with focus");
  p.update({ tabs: TABS.filter((t) => t.id !== "t5") });
  assert.ok(p.focusTab());
  assert.equal(focused(), "Notes", "the stop's tab gone, the open one");
});

test("a press outside or a scroll elsewhere puts More away", () => {
  const { p } = pane();
  p.openMore();
  assert.ok(menu("More"));
  document.body.dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true }));
  assert.ok(!menu("More"));
  p.openMore();
  document.dispatchEvent(new window.Event("scroll"));
  assert.ok(!menu("More"));
});

test("what the open tab adds comes first in More, then the pane's lines (E280)", () => {
  const heard = [];
  const on = Object.fromEntries(["select", "close", "step", "open", "move", "shift", "follow", "add"].map((k) => [k, () => {}]));
  let numbers = true;
  on.more = () => [
    { heading: "View", lines: [{ label: "Verse and chapter numbers", key: "view-numbers", toggle: true, checked: () => numbers, run: () => { numbers = !numbers; heard.push("numbers"); } }] },
    { label: "Open on its page", key: "open-page", href: "/john-3", newTab: true },
  ];
  const p = createTabPane({ on });
  made.push(p);
  document.body.append(p.el);
  p.update({ ...VIEW, tabs: [{ id: "t1", kind: "lit", name: "John 3", follows: null }, ...TABS], open: "t1" });
  p.openMore();
  const m = menu("More");
  const keys = [...m.querySelectorAll("[data-key]")].map((b) => b.dataset.key);
  assert.deepEqual(keys.slice(0, 3), ["view-numbers", "open-page", "open"], "View and the tab's lines, then Open in this pane");
  assert.equal(keys.at(-1), "close");
  assert.equal(document.activeElement?.dataset.key, "view-numbers", "focus goes to the first switch");
  assert.ok(m.querySelector('[data-key="open-page"]').nextElementSibling.classList.contains("desk-tabmenu__rule"), "a rule between the tab's lines and the pane's");
  line(m, "view-numbers").click();
  assert.deepEqual(heard, ["numbers"]);
  assert.ok(menu("More"), "a switch keeps More open");
  assert.equal(line(m, "view-numbers").getAttribute("aria-checked"), "false");
});

test("a box beside More scrolling by itself leaves it open; a scroll that moves its button, or the reader's wheel, puts it away (E280)", () => {
  const { p } = pane();
  const text = document.createElement("div");
  p.bodies.append(text);
  p.openMore();
  // The LIT tab's text putting its line back after a View switch rewraps it.
  text.dispatchEvent(new window.Event("scroll"));
  assert.ok(menu("More"), "still open");
  // The reader's wheel over the text.
  text.dispatchEvent(new window.WheelEvent("wheel", { bubbles: true }));
  assert.ok(!menu("More"));
  // A wheel inside the menu (it scrolls itself where it is tall) keeps it.
  p.openMore();
  menu("More").dispatchEvent(new window.WheelEvent("wheel", { bubbles: true }));
  assert.ok(menu("More"));
  // A box holding the row scrolling moves More's button.
  p.el.dispatchEvent(new window.Event("scroll"));
  assert.ok(!menu("More"));
});
