// Study's Scripture at /study (desk-page.js; Featherboa's Phases 9b and 9c,
// SITE-FEATHERBOA.md, "Panes of tabs," "Opening, moving, and following," and
// "The sidebar"), the whole page booted in a browser DOM: a new reader's two
// panes, the count from two to three and back (the third's tabs joining the
// second, in order), a tab moved with "Move this tab to", one put in another
// place of its row with a drag and with More's steps (Q457), one pinned with
// "Follow reading", all of it kept across a reload, a narrow window's count,
// layouts saved in the old shape, Study's frame (the title row, the sidebar,
// folding it and its memory), Print… in a LIT tab's More, and the old
// addresses that forward to a sheet's or a collection's page. The sidebar
// alone is test/desk-sidebar.test.js's, the title row test/desk-title-row.test.js's.
//
// Each boot is a fresh copy of the page module (a query on its address), over
// a fresh body; the copies before it keep their listeners on the window, so
// these tests act only through the page's own elements, and each leaves the
// page before it (test/helpers/leave-page.mjs), so no save it had waiting is
// read by the next. happy-dom lays nothing out: the panes box is given a
// width, and chapters come from a stub.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory } from "fake-indexeddb";
import { settle, window } from "./helpers/browser-env.mjs";
import { leavePage, LAST_READ_WAIT_MS } from "./helpers/leave-page.mjs";

globalThis.indexedDB = new IDBFactory();

const { STATE_KEY, readState } = await import("../src/lib/desk-study.mjs");

const PAGE = `
<header class="site-header"></header>
<main><div class="desk-page"><h1 class="sr-only">Study</h1><script type="application/json" id="desk-drafts">{}</script>
<div data-desk-page><p class="desk-page__loading">Loading Study…</p></div></div></main>`;

/** A chapter's page, as the LIT tab fetches it (chapter-page.js keeps its text). */
const chapterPage = (path) => {
  const [, book, chapter] = /^\/([a-z0-9]+)-(\d+)\/$/.exec(path) ?? [null, "john", "1"];
  return `<html><body><article class="chapter"><div class="chapter-paragraphs"><p id="${book}-${chapter}-p1"><span data-verse="1"><sup class="vn">1</sup> The first verse.</span></p></div></article></body></html>`;
};
globalThis.fetch = window.fetch = async (url) => {
  const path = new URL(String(url), "http://localhost/").pathname;
  return new Response(chapterPage(path), { status: 200, headers: { "content-type": "text/html" } });
};

// The panes box's width is the window's room for panes, and the box around
// them the window's; the sidebar is 248px open and 84 folded. Nothing else is
// laid out.
let width = 1400;
let windowWidth = 0;
Object.defineProperty(window.HTMLElement.prototype, "clientWidth", {
  configurable: true,
  get() {
    if (this.classList?.contains("desk-ws__body")) return windowWidth;
    return this.classList?.contains("desk-ws__panes") ? width : 0;
  },
});
Object.defineProperty(window.HTMLElement.prototype, "offsetWidth", {
  configurable: true,
  get() {
    if (!this.classList?.contains("desk-side")) return 0;
    return this.classList.contains("desk-side--folded") ? 84 : 248;
  },
});
const resizeTo = async (px) => {
  windowWidth = px;
  window.dispatchEvent(new window.Event("resize"));
  await settle(20);
};

let run = 0;
/** The page as it opens at `url`, with what is in storage now. */
async function boot(url = "http://localhost/study/") {
  leavePage();
  window.happyDOM.setURL(url);
  document.documentElement.setAttribute("data-desk", "on");
  document.body.innerHTML = PAGE;
  run++;
  await import(`../src/scripts/desk/desk-page.js?run=${run}`);
  // A busy machine is slower than the 80ms the page mostly needs.
  for (let i = 0; i < 80 && document.querySelector(".desk-page__loading"); i++) await settle(25);
  await settle(80);
}

beforeEach(() => {
  leavePage();
  localStorage.clear();
  sessionStorage.clear();
  // Study's tour declined: no Start here at the sidebar's head (NX-20).
  localStorage.setItem("lit-desk-page-tour", JSON.stringify(["never"]));
  width = 1400;
  windowWidth = 0;
});

const panes = () => [...document.querySelectorAll(".desk-ws__panes > .desk-pane")];
const rows = () => panes().map((p) => [...p.querySelectorAll('[role="tab"]')].map((t) => t.querySelector(".desk-tabrow__name").textContent).join(" | "));
const openTabs = () => panes().map((p) => p.querySelector('[role="tab"][aria-selected="true"]')?.querySelector(".desk-tabrow__name").textContent ?? null);
const countButton = (n) => document.querySelector(`.desk-count__choice[data-count="${n}"]`);
const pressed = () => [1, 2, 3].filter((n) => countButton(n).getAttribute("aria-pressed") === "true");
const stored = () => readState(localStorage.getItem(STATE_KEY));
const kinds = (s) => s.scripture.panes.map((p) => p.tabs.map((t) => t.kind));
const findFollower = (id) => stored().scripture.panes.flatMap((p) => p.tabs).find((x) => x.id === id);
const tab = (name) => [...document.querySelectorAll('.desk-ws__panes [role="tab"]')].find((t) => t.querySelector(".desk-tabrow__name").textContent === name);
/** What the page said last (its own status line, after the panes). */
const status = () => document.querySelector('[data-desk-page] > [role="status"]')?.textContent ?? "";

/** Press a line of the open tab's More in pane `j`. */
async function more(j, key) {
  panes()[j].querySelector(".desk-tabrow__more").click();
  const line = openMenu()?.querySelector(`[data-key="${key}"]`);
  assert.ok(line, `More has ${key}`);
  line.click();
  await settle(20);
  // A switch keeps its menu open; put it away.
  if (openMenu()) panes()[j].querySelector(".desk-tabrow__more").click();
}

/** The More menu opened last. */
const openMenu = () => [...document.querySelectorAll('.desk-tabmenu[aria-label="More"]')].at(-1) ?? null;

test("a new reader's Scripture: the LIT, and beside it Notebook, Footnotes, This verse, and Greek, Panes 2 pressed", async () => {
  await boot();
  assert.ok(!document.querySelector(".desk-page__loading"), "the page replaced its loading line");
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | This verse | Greek"]);
  assert.deepEqual(openTabs(), ["Matthew 1", "Notebook"]);
  assert.deepEqual(panes().map((p) => p.getAttribute("aria-label")), ["Left pane", "Right pane"]);
  assert.equal(document.querySelectorAll(".desk-ws__panes > .desk-panes__line").length, 1, "one line between them");
  assert.deepEqual(pressed(), [2]);
  // The working pane, where something new opens, is the second: its underline green.
  assert.deepEqual(panes().map((p) => p.classList.contains("desk-pane--working")), [false, true]);
  assert.deepEqual(panes().map((p) => p.querySelector('[role="tablist"]').classList.contains("kit-tabs--away")), [true, false]);
  // Each open tab's body shows, and the others' are not drawn yet.
  assert.equal(panes()[0].querySelector(".desk-pane__bodies").children.length, 1);
  // Kept as it opened, in the new shape.
  const s = stored();
  assert.equal(s.scripture.count, 2);
  assert.deepEqual(kinds(s), [["lit"], ["mine", "footnotes", "verse", "greek"]]);
});

test("three panes and back to two: the third's tabs join the second, in their order", async () => {
  await boot();
  countButton(3).click();
  await settle(20);
  assert.deepEqual(pressed(), [3]);
  assert.equal(panes().length, 3);
  // The new pane holds a New tab, which lists what it can show (BVJ, 2026-12-07).
  assert.equal(rows()[2], "New tab");
  assert.equal(panes()[2].querySelector(".desk-pane__empty-head").textContent, "Choose what this tab shows.");
  assert.equal(document.querySelectorAll(".desk-ws__panes > .desk-panes__line").length, 2);
  // Greek, then This verse, moved to the right pane with More.
  tab("Greek").click();
  await settle(10);
  await more(1, "move-right");
  tab("This verse").click();
  await settle(10);
  await more(1, "move-right");
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes", "Greek | This verse"]);
  assert.deepEqual(panes().map((p) => p.classList.contains("desk-pane--working")), [false, false, true], "the pane a tab lands in is the working one");
  assert.equal(status(), "This verse moved to the right pane.");
  // Back to two.
  countButton(2).click();
  await settle(20);
  assert.deepEqual(pressed(), [2]);
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | Greek | This verse"]);
  assert.equal(stored().scripture.count, 2);
});

test("Follow reading off pins a tab, and a reload keeps the panes, the tabs, the pin, and the count", async () => {
  await boot();
  countButton(3).click();
  await settle(20);
  tab("Footnotes").click();
  await settle(10);
  await more(1, "move-right");
  tab("Notebook").click();
  await settle(10);
  await more(1, "follow");
  assert.match(status(), /^Notebook stays at Matthew 1/);
  const pin = stored().scripture.panes[1].tabs.find((t) => t.kind === "mine").pin;
  assert.deepEqual(pin, { at: "matthew 1:1" });
  const before = { rows: rows(), open: openTabs(), state: localStorage.getItem(STATE_KEY) };

  await boot();
  assert.deepEqual(rows(), before.rows);
  assert.deepEqual(openTabs(), before.open);
  assert.deepEqual(pressed(), [3]);
  assert.equal(localStorage.getItem(STATE_KEY), before.state, "read and written back unchanged");
  // The pinned tab's switch is off; a following one's is on.
  panes()[1].querySelector(".desk-tabrow__more").click();
  assert.equal(openMenu().querySelector('[data-key="follow"]').getAttribute("aria-checked"), "false");
  panes()[1].querySelector(".desk-tabrow__more").click();
  assert.ok(!openMenu(), "More put away");
  tab("Footnotes").click();
  await settle(10);
  panes()[2].querySelector(".desk-tabrow__more").click();
  assert.equal(openMenu().querySelector('[data-key="follow"]').getAttribute("aria-checked"), "true");
  panes()[2].querySelector(".desk-tabrow__more").click();
  // On again, it follows.
  tab("Notebook").click();
  await settle(10);
  await more(1, "follow");
  assert.equal(stored().scripture.panes[1].tabs.find((t) => t.kind === "mine").pin, undefined);
  assert.equal(status(), "Notebook follows your reading again.");
});

/** Scripture with John 3 and Luke 4 in LIT tabs of the left pane and, at the right, This verse and the Notebook, which follow (Q198). */
function twoLits(more = {}) {
  const lit = (id, at) => ({ id, kind: "lit", at });
  const scripture = {
    count: 2,
    panes: [{ tabs: [lit("t1", "john 3:1"), lit("t2", "luke 4:1")], open: "t1" }, { tabs: [{ id: "t3", kind: "verse" }, { id: "t4", kind: "mine" }], open: "t3" }],
    working: 0, widths: {}, lit: "t1", at: "john 3:1", seq: 5, ...more,
  };
  localStorage.setItem(STATE_KEY, JSON.stringify({ v: 2, open: { kind: "scripture" }, scripture }));
}
const leadButton = (id) => document.getElementById(`deskTabPanel-${id}`)?.querySelector(".desk-passage__box > .desk-lit__lead");
const leads = (id) => leadButton(id).getAttribute("aria-pressed");
/** The passage field of the tab in front in a pane. */
const fieldOf = (j) => [...panes()[j].querySelectorAll(".desk-passage__field")].find((f) => !f.closest("[hidden]"));
/** What the tab in front at the right shows; the LIT tab whose tab says it leads; and the one whose tab has the mark, as one behind another does. */
const follows = () => fieldOf(1).value;
const tabsWith = (part) => [...document.querySelectorAll('.desk-ws__panes [role="tab"]')].filter((b) => b.querySelector(part)).map((b) => b.textContent);
const leading = () => tabsWith(".desk-tabrow__said");
const marked = () => tabsWith(".desk-tabrow__lead");
/** "Lead"'s circle on a LIT tab: with its check, or empty. */
const circle = (id) => leadButton(id).querySelector("svg").getAttribute("data-icon");
const press = async (b) => {
  b.dispatchEvent(new window.Event("pointerdown", { bubbles: true }));
  b.click();
  await settle(20);
};
const go = async (j, passage) => {
  const field = fieldOf(j);
  field.value = passage;
  field.closest("form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  await settle(20);
};

test("two LIT tabs: the one that was there first leads, and “Lead” in the other's passage field switches (Q198)", async () => {
  twoLits();
  await boot();
  assert.equal(leadButton("t1").hidden, false);
  assert.equal(leadButton("t1").textContent, "Lead", "its icon keeps its word");
  assert.equal(leadButton("t1").getAttribute("aria-label"), "Lead LIT tab");
  assert.ok(leadButton("t1").previousElementSibling.classList.contains("desk-passage__field"), "after the field");
  // On by default, the one that was there first; using the other changes nothing.
  assert.equal(leads("t1"), "true");
  assert.equal(leadButton("t1").dataset.tip, "Stop other tabs from following");
  assert.deepEqual([circle("t1"), leading(), marked()], ["lead", ["John 3, lead"], []], "open, its own bar says so");
  assert.equal(follows(), "John 3:1");
  tab("Luke 4").click();
  await settle(20);
  assert.equal(leads("t2"), "false");
  assert.equal(leadButton("t2").dataset.tip, "Make other tabs follow this one");
  assert.deepEqual([circle("t2"), leading(), marked()], ["lead-off", ["John 3, lead"], ["John 3, lead"]], "behind another, its tab has the mark");
  await go(0, "Luke 5:1");
  assert.deepEqual([rows()[0], follows()], ["John 3 | Luke 5", "John 3:1"]);
  assert.equal(stored().scripture.lead, undefined, "nothing is kept until the reader chooses");
  // Pressed there, it switches.
  await press(leadButton("t2"));
  assert.deepEqual([leads("t1"), leads("t2")], ["false", "true"]);
  assert.deepEqual([circle("t1"), circle("t2")], ["lead-off", "lead"]);
  assert.deepEqual([leading(), marked()], [["Luke 5, lead"], []]);
  assert.equal(follows(), "Luke 5:1");
  assert.equal(status(), "The other tabs follow Luke 5.");
  assert.equal(stored().scripture.lead, "t2");
  // John used, and moved: the others stay with Luke.
  tab("John 3").click();
  await settle(20);
  panes()[0].querySelector('.desk-tabrow__step[data-step="1"]').click();
  await settle(20);
  assert.deepEqual([rows()[0], follows(), stored().scripture.lit], ["John 4 | Luke 5", "Luke 5:1", "t1"]);
  // A tab that follows moves the lead, not the LIT tab last used.
  await go(1, "Acts 2:1");
  assert.deepEqual(rows()[0], "John 4 | Acts 2");
  // Kept over a reload.
  await boot();
  assert.deepEqual(leading(), ["Acts 2, lead"]);
  assert.equal(follows(), "Acts 2:1");
  // And back to the first.
  await press(leadButton("t1"));
  assert.deepEqual(leading(), ["John 4, lead"]);
  assert.match(follows(), /^John 4/);
  // One LIT tab alone has nothing to choose, so no button.
  tab("Acts 2").querySelector(".desk-tabrow__x").click();
  await settle(20);
  assert.equal(leadButton("t1").hidden, true);
  assert.deepEqual([leading(), marked()], [[], []]);
  // A second LIT tab, as a pane's list opens one: the one already there is on.
  panes()[0].querySelector(".desk-tabrow__more").click();
  openMenu().querySelector('[data-key="open"]').click();
  await settle(20);
  [...document.querySelectorAll(".desk-tabmenu--sub button")].find((b) => b.textContent.trim() === "The LIT").click();
  await settle(40);
  assert.equal(stored().scripture.panes[0].tabs.filter((x) => x.kind === "lit").length, 2);
  assert.equal(leads("t1"), "true");
  assert.deepEqual([leading().length, marked().length], [1, 1], "behind the new one");
});

test("“Lead” pressed on the one that leads turns following off: every tab stays until one is pressed again (Q198)", async () => {
  twoLits();
  await boot();
  const followLine = (j) => {
    panes()[j].querySelector(".desk-tabrow__more").click();
    const line = openMenu().querySelector('[data-key="follow"]');
    const says = [line.getAttribute("aria-checked"), line.getAttribute("aria-disabled"), line.querySelector(".desk-tabmenu__hint")?.textContent ?? null];
    line.click();
    if (openMenu()) panes()[j].querySelector(".desk-tabrow__more").click();
    return says;
  };
  await press(leadButton("t1"));
  assert.equal(leads("t1"), "false");
  assert.equal(leadButton("t1").dataset.tip, "Make other tabs follow this one");
  assert.deepEqual([circle("t1"), leading(), marked()], ["lead-off", [], []], "no tab leads");
  assert.equal(status(), "The other tabs stay where they are.");
  assert.equal(stored().scripture.lead, "none");
  assert.equal(follows(), "John 3:1");
  // This verse's lock (E269) is closed, and says what to do.
  const lock = document.getElementById("deskTabPanel-t3").querySelector(".desk-passage__box > .desk-follow");
  assert.deepEqual([lock.getAttribute("aria-pressed"), lock.getAttribute("aria-disabled"), lock.dataset.tip], ["false", "true", "Turn on Lead first"]);
  await press(lock);
  assert.equal(lock.getAttribute("aria-pressed"), "false", "a press does nothing");
  // Either LIT tab moves alone, and so does a tab that followed.
  await go(0, "John 6:1");
  tab("Luke 4").click();
  await settle(20);
  await go(0, "Luke 5:1");
  assert.deepEqual([rows()[0], follows()], ["John 6 | Luke 5", "John 3:1"]);
  await go(1, "Acts 2:1");
  assert.deepEqual([rows()[0], follows()], ["John 6 | Luke 5", "Acts 2:1"]);
  tab("Notebook").click();
  await settle(20);
  assert.equal(findFollower("t4").pin.at, "john 3:1", "the Notebook tab stays too");
  // "Follow reading" has nothing to follow, and says what to do.
  assert.deepEqual(followLine(1), ["false", "true", "Turn on Lead first"]);
  assert.deepEqual(findFollower("t4").pin, { at: "john 3:1", held: true });
  tab("This verse").click();
  await settle(20);
  // Kept over a reload.
  await boot();
  assert.deepEqual([leading(), follows()], [[], "Acts 2:1"]);
  assert.equal(leads("t2"), "false");
  // With the other LIT tab closed, the one left shows it still, off; pressed, it is followed, and with nothing to choose the button goes.
  tab("Luke 5").querySelector(".desk-tabrow__x").click();
  await settle(20);
  assert.deepEqual([leadButton("t1").hidden, leads("t1")], [false, "false"]);
  leadButton("t1").focus();
  await press(leadButton("t1"));
  assert.equal(leadButton("t1").hidden, true);
  assert.ok(document.activeElement?.classList.contains("desk-passage__field"), "its focus goes to the passage beside it");
  assert.equal(status(), "The other tabs follow John 6.");
  assert.equal(follows(), "John 6:1");
  assert.deepEqual([findFollower("t3").pin, findFollower("t4").pin], [undefined, undefined]);
  assert.deepEqual(followLine(1), ["true", null, null]);
  assert.deepEqual(findFollower("t3").pin, { at: "john 6:1" }, "and its switch is the reader's again");
});

test("a following tab's lock, in its passage field: closed, it stays; opened, it follows from the LIT's next move, not at once (E269)", async () => {
  const scripture = {
    count: 2,
    panes: [{ tabs: [{ id: "t1", kind: "lit", at: "john 3:1" }], open: "t1" }, { tabs: [{ id: "t3", kind: "verse", pin: { at: "acts 2:1" } }, { id: "t4", kind: "mine" }], open: "t3" }],
    working: 0, widths: {}, lit: "t1", at: "john 3:1", seq: 5,
  };
  localStorage.setItem(STATE_KEY, JSON.stringify({ v: 2, open: { kind: "scripture" }, scripture }));
  await boot();
  const lock = () => document.getElementById("deskTabPanel-t3").querySelector(".desk-passage__box > .desk-follow");
  const looks = () => [lock().getAttribute("aria-pressed"), lock().querySelector("svg").getAttribute("data-icon"), lock().dataset.tip];
  const followLine = () => {
    panes()[1].querySelector(".desk-tabrow__more").click();
    const checked = openMenu().querySelector('[data-key="follow"]').getAttribute("aria-checked");
    panes()[1].querySelector(".desk-tabrow__more").click();
    return checked;
  };
  const step = async () => {
    panes()[0].querySelector('.desk-tabrow__step[data-step="1"]').click();
    await settle(40);
  };
  assert.ok(lock(), "inside This verse's passage field");
  assert.ok(lock().previousElementSibling.classList.contains("desk-passage__field"), "after the field");
  assert.equal(lock().getAttribute("aria-label"), "Follow reading");
  assert.equal(lock().textContent, "Follow", "its icon keeps its word");
  assert.deepEqual(looks(), ["false", "follow-off", "Follow your reading as you read on"], "closed: it stays");
  assert.equal(follows(), "Acts 2:1");

  // Opened, it moves nothing yet, and nothing is kept until it does.
  await press(lock());
  assert.deepEqual(looks(), ["true", "follow", "Keep this tab where it is"]);
  assert.equal(status(), "This verse follows your reading again as you read on.");
  assert.equal(follows(), "Acts 2:1", "not at once");
  assert.deepEqual(findFollower("t3").pin, { at: "acts 2:1" });
  assert.equal(followLine(), "true", "More's switch says the same");
  // The LIT moves: now it follows.
  await step();
  assert.match(rows()[0], /^John 4/);
  assert.match(follows(), /^John 4/);
  assert.equal(findFollower("t3").pin, undefined);
  assert.equal(lock().getAttribute("aria-pressed"), "true");

  // Closed, it stays where it is.
  await press(lock());
  assert.match(status(), /^This verse stays at John 4/);
  assert.deepEqual(looks(), ["false", "follow-off", "Follow your reading as you read on"]);
  await step();
  assert.match(rows()[0], /^John 5/);
  assert.match(follows(), /^John 4/);
  // Opened and closed again before the LIT moves, it still stays.
  await press(lock());
  await press(lock());
  await step();
  assert.match(follows(), /^John 4/);
  assert.match(findFollower("t3").pin.at, /^john 4/);

  // Opened, a reload before the LIT moves finds it as it was kept: closed.
  await press(lock());
  await boot();
  assert.deepEqual(looks(), ["false", "follow-off", "Follow your reading as you read on"]);
  assert.match(follows(), /^John 4/);
  // Closed and opened again where it shows what the others follow, it follows at once.
  await press(lock());
  await step();
  assert.equal(findFollower("t3").pin, undefined);
  await press(lock());
  assert.ok(findFollower("t3").pin, "closed");
  await press(lock());
  assert.equal(findFollower("t3").pin, undefined, "nothing to wait for");
  assert.equal(status(), "This verse follows your reading again.");
});

test("a page that is left saves nothing more: the next one opens at its own place, not where the last test's reader was", async () => {
  // Read on, then left before Continue reading is saved.
  twoLits();
  await boot();
  await go(0, "Luke 5:1");
  leavePage();
  localStorage.clear();
  await settle(LAST_READ_WAIT_MS + 50);
  assert.equal(localStorage.getItem("lit_last_read"), null);
  await boot();
  assert.equal(rows()[0], "Matthew 1");
  // Not left, it is saved, as a reader who stays on the page has it.
  await go(0, "Luke 5:1");
  await settle(LAST_READ_WAIT_MS + 50);
  assert.equal(JSON.parse(localStorage.getItem("lit_last_read"))?.book, "luke");
});

/** Drag the tab named `name` to `x` along the row it is dropped on; every tab of a row is 100px wide, from 1000px times its pane. */
async function dragTab(name, j, x) {
  const row = panes()[j].querySelector(".desk-tabrow");
  panes().forEach((p, k) => [...p.querySelectorAll(".desk-tabrow__tab")].forEach((t, i) => {
    const left = k * 1000 + i * 100;
    t.getBoundingClientRect = () => ({ left, right: left + 100, top: 0, bottom: 32, width: 100, height: 32 });
  }));
  document.elementsFromPoint = () => [row];
  const t = tab(name);
  t.setPointerCapture = () => {};
  const fire = (type, clientX) => t.dispatchEvent(new window.PointerEvent(type, { button: 0, clientX, clientY: 16, bubbles: true, cancelable: true }));
  fire("pointerdown", 0);
  fire("pointermove", j * 1000 + x);
  const line = document.querySelector(".desk-ws__place");
  const shown = !line.hidden;
  const held = document.querySelector(".desk-ws__panes > .desk-ws__held");
  assert.deepEqual([held.hidden, held.getAttribute("aria-hidden"), held.querySelector(".desk-ws__held-tab").textContent], [false, "true", t.textContent], "in hand (Q459), which a screen reader doesn't hear");
  fire("pointerup", j * 1000 + x);
  t.click(); // the click the release brings
  await settle(20);
  assert.equal(held.hidden, true);
  return { shown, left: line.style.left, hidden: line.hidden };
}
const working = () => panes().findIndex((p) => p.classList.contains("desk-pane--working"));

test("a tab dragged along its row changes its place and nothing else, kept across a reload (Q457)", async () => {
  await boot();
  // The working pane's open tab, past the next one.
  assert.deepEqual(await dragTab("Notebook", 1, 170), { shown: true, left: "1200px", hidden: true });
  assert.deepEqual(rows(), ["Matthew 1", "Footnotes | Notebook | This verse | Greek"]);
  assert.equal(status(), "Notebook moved to place 2 of 4.");
  assert.deepEqual([openTabs(), working()], [["Matthew 1", "Notebook"], 1]);
  // One behind it, to the front: it doesn't open.
  await dragTab("Greek", 1, 10);
  assert.deepEqual(rows(), ["Matthew 1", "Greek | Footnotes | Notebook | This verse"]);
  assert.equal(status(), "Greek moved to place 1 of 4.");
  assert.deepEqual([openTabs(), working()], [["Matthew 1", "Notebook"], 1]);
  // Let go over its own place: nothing.
  assert.equal((await dragTab("Greek", 1, 20)).shown, false);
  assert.equal(status(), "Greek not moved.");
  // In a pane that isn't the working one, that pane doesn't become it.
  tab("Matthew 1").click();
  await settle(20);
  assert.equal(working(), 0);
  await dragTab("This verse", 1, 120);
  assert.deepEqual(rows(), ["Matthew 1", "Greek | This verse | Footnotes | Notebook"]);
  assert.deepEqual([openTabs(), working()], [["Matthew 1", "Notebook"], 0]);
  await boot();
  assert.deepEqual(rows(), ["Matthew 1", "Greek | This verse | Footnotes | Notebook"]);
  assert.deepEqual([openTabs(), working()], [["Matthew 1", "Notebook"], 0]);
  assert.deepEqual(kinds(stored()), [["lit"], ["greek", "verse", "footnotes", "mine"]]);
});

test("a tab dragged between another pane's tabs lands there, open, that pane the working one (SD-32, Q457)", async () => {
  await boot();
  const { shown, left } = await dragTab("Matthew 1", 1, 160);
  assert.deepEqual([shown, left], [true, "1200px"]);
  assert.deepEqual(rows(), ["New tab", "Notebook | Footnotes | Matthew 1 | This verse | Greek"]);
  assert.equal(status(), "Matthew 1 moved to the right pane, place 3 of 5.");
  assert.deepEqual([openTabs(), working()], [["New tab", "Matthew 1"], 1]);
});

test("a tab let go at the panes' right edge is in a new pane there, as More's “New pane at the right” puts it, while the room holds one (Q461)", async () => {
  await boot();
  const panesBox = document.querySelector(".desk-ws__panes");
  Object.defineProperty(panesBox, "clientHeight", { configurable: true, value: 600 });
  const t = tab("Footnotes");
  t.setPointerCapture = () => {};
  document.elementsFromPoint = () => [panes()[1]];
  const fire = (type, clientX) => t.dispatchEvent(new window.PointerEvent(type, { button: 0, clientX, clientY: 300, bubbles: true, cancelable: true }));
  fire("pointerdown", 1200);
  fire("pointermove", 1390);
  const peek = panesBox.querySelector(":scope > .desk-ws__peek");
  assert.deepEqual([peek.hidden, peek.textContent], [false, "New pane"], "the new pane peeks in at the edge");
  fire("pointerup", 1390);
  t.click();
  await settle(20);
  assert.equal(peek.hidden, true);
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | This verse | Greek", "Footnotes"]);
  assert.deepEqual(pressed(), [3]);
  assert.deepEqual([openTabs(), working()], [["Matthew 1", "Notebook", "Footnotes"], 2]);
  assert.equal(status(), "Footnotes moved to a new pane at the right.");
  assert.equal(document.activeElement?.textContent, t.textContent, "its tab has the focus");
  // Three is the most: no new pane offered, by More or at the edge.
  panes()[2].querySelector(".desk-tabrow__more").click();
  assert.equal(openMenu().querySelector('[data-key="move-new"]'), null);
  panes()[2].querySelector(".desk-tabrow__more").click();
  const g = tab("Greek");
  g.setPointerCapture = () => {};
  g.dispatchEvent(new window.PointerEvent("pointerdown", { button: 0, clientX: 900, clientY: 300, bubbles: true }));
  g.dispatchEvent(new window.PointerEvent("pointermove", { clientX: 1390, clientY: 300, bubbles: true }));
  assert.equal(peek.hidden, true);
  g.dispatchEvent(new window.PointerEvent("pointerup", { bubbles: true }));
  await settle(10);

  // From one pane, by More.
  countButton(1).click();
  await settle(20);
  await more(0, "move-new");
  assert.equal(stored().scripture.count, 2);
  assert.equal(panes().length, 2);
  assert.equal(status().endsWith(" moved to a new pane at the right."), true);
  // A window with room for two panes, not three: none offered.
  width = 800;
  await boot();
  panes()[1].querySelector(".desk-tabrow__more").click();
  assert.equal(openMenu().querySelector('[data-key="move-new"]'), null);
  panes()[1].querySelector(".desk-tabrow__more").click();
});

test("two LIT tabs put in each other's place, by a drag and by More's steps: the one that leads still leads, and the others still follow it (Q198, Q457)", async () => {
  twoLits();
  await boot();
  tab("Luke 4").click();
  await settle(20);
  await press(leadButton("t2"));
  const before = [leading(), marked(), follows(), openTabs(), working(), stored().scripture.lead, stored().scripture.lit];
  const now = () => [leading(), marked(), follows(), openTabs(), working(), stored().scripture.lead, stored().scripture.lit];
  assert.deepEqual([leading(), follows(), openTabs()[0]], [["Luke 4, lead"], "Luke 4:1", "Luke 4"]);
  await dragTab("Luke 4", 0, 10);
  assert.equal(rows()[0], "Luke 4 | John 3");
  assert.deepEqual(now(), before);
  // Back, with the open tab's More.
  await more(0, "place-right");
  assert.equal(rows()[0], "John 3 | Luke 4");
  assert.equal(status(), "Luke 4 moved to place 2 of 2.");
  assert.deepEqual(now(), before);
  // The one that doesn't lead, dragged from behind the other: it stays behind.
  await dragTab("John 3", 0, 190);
  assert.equal(rows()[0], "Luke 4 | John 3");
  assert.deepEqual(now(), before);
});

test("a narrow window's pane that stands for two: a tab dragged along its row lands where it shows, and a wider window keeps it (Q457)", async () => {
  await boot();
  countButton(3).click();
  await settle(20);
  tab("Greek").click();
  await settle(10);
  await more(1, "move-right");
  width = 800;
  await boot();
  assert.deepEqual([rows(), openTabs()], [["Matthew 1", "Notebook | Footnotes | This verse | Greek"], ["Matthew 1", "Greek"]]);
  await dragTab("Greek", 1, 110);
  assert.deepEqual([rows(), openTabs()], [["Matthew 1", "Notebook | Greek | Footnotes | This verse"], ["Matthew 1", "Greek"]]);
  // The steps count along the same row.
  await more(1, "place-left");
  assert.deepEqual([rows(), openTabs()], [["Matthew 1", "Greek | Notebook | Footnotes | This verse"], ["Matthew 1", "Greek"]]);
  assert.equal(status(), "Greek moved to place 1 of 4.");
  await dragTab("Greek", 1, 390);
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | This verse | Greek"]);
  assert.equal(stored().scripture.count, 3);
  width = 1400;
  await boot();
  assert.deepEqual(rows().length, 3);
  // The middle pane, all its tabs gone right, holds a New tab (BVJ, 2026-12-07).
  assert.deepEqual(rows().join(" | ").split(" | "), ["Matthew 1", "New tab", "Notebook", "Footnotes", "This verse", "Greek"], "nothing lost");
});

test("beside the Notebook, a tab goes along its row the same way (Q457)", async () => {
  await boot("http://localhost/study/?notebook");
  const before = rows().at(-1).split(" | ");
  assert.ok(before.length > 1, "more than one tab beside the Notebook");
  const j = panes().length - 1;
  await dragTab(before[0], j, 10 + before.length * 100);
  assert.deepEqual(rows().at(-1).split(" | "), [...before.slice(1), before[0]]);
  assert.equal(status(), `${before[0]} moved to place ${before.length} of ${before.length}.`);
});

test("a narrow window: three is unavailable with its reason, and a saved three is drawn as two, the count kept", async () => {
  await boot();
  countButton(3).click();
  await settle(20);
  tab("Greek").click();
  await settle(10);
  await more(1, "move-right");
  // A window with room for two panes of 280px, not three.
  width = 800;
  await boot();
  const three = countButton(3);
  assert.equal(three.getAttribute("aria-disabled"), "true");
  assert.equal(three.disabled, false, "Tab reaches it");
  assert.equal(document.getElementById(three.getAttribute("aria-describedby")).textContent, "Needs a wider window");
  assert.deepEqual(pressed(), [2], "the count drawn");
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | This verse | Greek"], "the third pane's tabs, in the second");
  assert.equal(stored().scripture.count, 3, "the saved count is kept for a wider window");
  // Pressing three says why, and changes nothing.
  three.click();
  await settle(10);
  assert.equal(status(), "3 panes: needs a wider window.");
  assert.equal(stored().scripture.count, 3);
  // A wider window draws all three again.
  width = 1400;
  await boot();
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | This verse", "Greek"]);
  assert.deepEqual(pressed(), [3]);
});

test("a layout saved in the old shape opens as panes of tabs, and is kept in the new", async () => {
  const leaf = (id, kind, more = {}) => ({ pane: { id, kind, pin: null, ...more } });
  const old = {
    v: 1,
    start: "last",
    mine: null,
    last: {
      root: { split: "columns", children: [leaf("p1", "lit", { at: "luke 3:8" }), { split: "rows", children: [leaf("p2", "greek"), leaf("p3", "footnotes")] }, leaf("p4", "kept"), leaf("p5", "sheet", { sheet: "s1" })] },
      active: "p1",
      place: "luke 3:8",
    },
  };
  localStorage.setItem(STATE_KEY, JSON.stringify(old));
  await boot();
  // Left to right, then down; the fourth pane's tab joins the third; My Notes is Notes; the sheet's pane goes.
  assert.deepEqual(rows(), ["Luke 3", "Greek", "Footnotes | Notebook"]);
  assert.deepEqual(pressed(), [3]);
  const s = stored();
  assert.equal(s.v, 2);
  assert.deepEqual(kinds(s), [["lit"], ["greek"], ["footnotes", "mine"]]);
  assert.equal(s.scripture.panes[0].tabs[0].at, "luke 3:8");
});

test("the Reading layout saved from before opens as one LIT tab with its marks still off", async () => {
  const old = {
    root: { pane: { id: "p1", kind: "lit", pin: null, at: "romans 8:1", hide: ["vn", "fn", "terms", "highlights"], readingHid: ["vn", "fn", "terms", "highlights"] } },
    active: "p1",
    place: "romans 8:1",
    reading: true,
  };
  localStorage.setItem(STATE_KEY, JSON.stringify({ v: 1, start: "last", last: old, mine: null }));
  await boot();
  assert.deepEqual(rows(), ["Romans 8"]);
  assert.deepEqual(pressed(), [1]);
  assert.deepEqual(stored().scripture.panes[0].tabs[0].hide, ["vn", "fn", "terms", "highlights"]);
  assert.ok(!document.querySelector("[data-desk-reading]"), "nothing stamps Reading");
});

test("junk in storage opens a new reader's panes", async () => {
  localStorage.setItem(STATE_KEY, "{not json");
  await boot();
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | This verse | Greek"]);
  assert.equal(stored().scripture.count, 2);
});

/* ── Study's frame (Phase 9c) ─────────────────────────────────────── */

const frame = () => document.querySelector("[data-desk-page]");
const side = () => frame().querySelector(".desk-side");
const foldButton = () => side().querySelector(".desk-side__fold");
/** What the fold button says of the sidebar: its name while it is open, and folded. */
const OPEN = "Fold sidebar";
const FOLDED = "Open sidebar";
const foldName = () => foldButton().getAttribute("aria-label");
const scriptureRow = () => side().querySelector('[data-place="scripture"]');

test("Study's frame: the title row says where the reader is, then the sidebar beside the panes, Scripture marked at the passage the tabs follow", async () => {
  await boot("http://localhost/study/?place=romans-8");
  const kids = [...frame().children];
  assert.ok(kids[0].classList.contains("desk-titlerow") && kids[0].classList.contains("place-line"), "the title row first, the place line's own");
  assert.ok(kids[1].classList.contains("desk-ws__body"), "then the box that holds the sidebar and the panes");
  assert.deepEqual([...kids[1].children].map((c) => c.classList[0]), ["desk-side", "desk-ws__panes"]);
  // The line: Study / Scripture, the place this page draws, marked.
  const words = [...frame().querySelectorAll(".desk-titlerow .place-line__trail > :not(.sr-only, .place-line__sep)")].map((n) => n.textContent);
  assert.deepEqual(words, ["Study", "Scripture"]);
  assert.equal(frame().querySelector('.desk-titlerow [aria-current="page"]').textContent, "Scripture");
  // The line at its left, the pane count at its right, and the fold button
  // at the sidebar's top, over the places (E257).
  assert.ok(frame().querySelector(".desk-titlerow .place-line__inner").firstElementChild.classList.contains("place-line__trail"), "the line first");
  assert.ok(frame().querySelector(".desk-titlerow .place-line__commands > .desk-count"), "Panes 1 2 3 at its right");
  assert.ok(side().firstElementChild.contains(foldButton()), "the fold button heads the sidebar");
  // Scripture is the place marked, the followed passage at its right.
  assert.equal(scriptureRow().getAttribute("aria-current"), "page");
  assert.equal(scriptureRow().querySelector(".desk-side__aside").dataset.text, "Romans 8");
  assert.equal(side().querySelectorAll('[aria-current]').length, 1, "and no other");
  // A plain press on it takes focus to the working pane's open tab.
  scriptureRow().dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
  const notes = panes()[1].querySelector('[role="tab"][aria-selected="true"]');
  assert.ok(document.activeElement === notes, "focus on Notes, the working pane's open tab");
});

test("the fold button folds the sidebar to its icons and is kept across a reload; a second press opens it again and keeps nothing", async () => {
  await boot();
  assert.equal(foldName(), OPEN);
  assert.equal(side().classList.contains("desk-side--folded"), false);
  const button = foldButton();
  button.focus();
  button.click();
  await settle(20);
  assert.equal(foldName(), FOLDED);
  assert.ok(foldButton() === button && document.activeElement === button, "the one button, with focus still on it");
  assert.ok(side().classList.contains("desk-side--folded"));
  assert.equal(stored().folded, true);
  await boot();
  assert.ok(side().classList.contains("desk-side--folded"), "folded after a reload");
  assert.equal(foldName(), FOLDED);
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | This verse | Greek"], "the panes as they were");
  foldButton().click();
  await settle(20);
  assert.equal(side().classList.contains("desk-side--folded"), false);
  assert.equal(stored().folded, undefined, "open is the default, and nothing is kept for it");
});

test("in a window too narrow for the sidebar and a pane it starts folded, opens while asked, and the kept choice is a wider window's (Q448)", async () => {
  const folded = () => [side().classList.contains("desk-side--folded"), foldName()];
  windowWidth = 527;
  width = 443;
  await boot();
  assert.deepEqual(folded(), [true, FOLDED], "248 and 280 come to 528");
  assert.equal(stored().folded, undefined, "nothing is kept for it");
  // Opened there, it stays open while the window is so narrow.
  foldButton().click();
  await settle(20);
  assert.deepEqual(folded(), [false, OPEN]);
  assert.equal(stored().folded, undefined);
  await resizeTo(400);
  assert.deepEqual(folded(), [false, OPEN], "still a narrow window, and still open");
  foldButton().click();
  await settle(20);
  assert.deepEqual(folded(), [true, FOLDED]);
  assert.equal(stored().folded, undefined, "folded again by hand, still nothing kept");
  // A wider window is as the reader had it: open.
  await resizeTo(528);
  assert.deepEqual(folded(), [false, OPEN]);
  // Folded by choice there, it is kept, and a narrow window changes nothing.
  foldButton().click();
  await settle(20);
  assert.equal(stored().folded, true);
  await resizeTo(500);
  foldButton().click();
  await settle(20);
  assert.deepEqual(folded(), [false, OPEN], "opened in the narrow window");
  assert.equal(stored().folded, true, "the choice kept is the wider window's");
  await resizeTo(1200);
  assert.deepEqual(folded(), [true, FOLDED]);
  // Each time the window becomes narrow the sidebar starts folded.
  foldButton().click();
  await settle(20);
  assert.equal(stored().folded, undefined);
  await resizeTo(500);
  assert.deepEqual(folded(), [true, FOLDED]);
});

test("Print… in a LIT tab's More opens the Print menu under More, its picker at the tab's chapter; Escape gives focus back to More", async () => {
  await boot();
  const moreButton = panes()[0].querySelector(".desk-tabrow__more");
  moreButton.click();
  const keys = [...openMenu().querySelectorAll('[role^="menuitem"]')].map((b) => b.dataset.key);
  assert.deepEqual(keys.slice(4, 7), ["open-page", "print", "open"], "first, after the tab's View and Open on its page, before the pane's lines (E280)");
  assert.equal(keys.at(-1), "close");
  const print = openMenu().querySelector('[data-key="print"]');
  assert.equal(print.textContent, "Print…");
  print.click();
  await settle(20);
  const menu = document.getElementById("deskPrintMenu");
  assert.ok(menu && !menu.hidden, "the Print menu is open");
  assert.equal(openMenu(), null, "More is put away");
  assert.equal(moreButton.getAttribute("aria-expanded"), "true", "More says what it opened");
  assert.ok(menu.contains(document.activeElement), "focus is in the Print menu");
  assert.match(menu.querySelector(".desk-passage__field").value, /^Matthew 1\b/);
  menu.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  assert.equal(menu.hidden, true);
  assert.ok(document.activeElement === moreButton, "focus back on More");
  assert.equal(moreButton.getAttribute("aria-expanded"), "false");
  // A tab that isn't the LIT has no Print… in its More.
  panes()[1].querySelector(".desk-tabrow__more").click();
  assert.equal(openMenu().querySelector('[data-key="print"]'), null);
});

test("Column widths… in a pane's More opens the steps of the line beside it under More; with one pane there is none (Q436)", async () => {
  await boot();
  const moreOf = (j) => panes()[j].querySelector(".desk-tabrow__more");
  const widthsMenu = () => document.querySelector(".desk-line-menu");
  const labels = () => [...widthsMenu().querySelectorAll('[role="menuitem"]')].map((b) => b.querySelector(".desk-title__label").textContent);
  const value = () => document.querySelector(".desk-panes__line").getAttribute("aria-valuetext");
  const escape = () => widthsMenu().querySelector('[role="menuitem"]').dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  await more(0, "widths");
  assert.ok(openMenu() === null, "More is put away");
  assert.equal(widthsMenu().getAttribute("aria-label"), "Column widths");
  assert.deepEqual(labels(), ["Widen left pane", "Widen right pane"], "nothing to reset yet");
  const before = value();
  widthsMenu().querySelector('[role="menuitem"]').click();
  await settle(60);
  assert.ok(widthsMenu(), "a step keeps it open");
  assert.notEqual(value(), before);
  assert.ok(stored().scripture.widths, "and the new widths are kept");
  escape();
  assert.ok(widthsMenu() === null);
  assert.ok(document.activeElement === moreOf(0), "focus back on More");
  // The last pane's is the line at its left, the same one here, with its reset now.
  await more(1, "widths");
  assert.deepEqual(labels(), ["Widen left pane", "Widen right pane", "Reset widths"]);
  widthsMenu().querySelectorAll('[role="menuitem"]')[2].click();
  await settle(20);
  assert.equal(value(), before);
  // Three panes: each pane's is the line at its right, the last one's at its left.
  countButton(3).click();
  await settle(20);
  for (const [j, want] of [[0, "Widen left pane"], [1, "Widen middle pane"], [2, "Widen middle pane"]]) {
    await more(j, "widths");
    assert.equal(labels()[0], want);
    escape();
  }
  countButton(1).click();
  await settle(20);
  moreOf(0).click();
  assert.ok(openMenu().querySelector('[data-key="widths"]') === null, "one pane has no line");
  moreOf(0).click();
});

test("an open More reads its View switches again when a setting changes (H hides the marks)", async () => {
  const { setHideAll } = await import("../src/scripts/desk/note-settings.js");
  await boot();
  panes()[0].querySelector(".desk-tabrow__more").click();
  const highlights = openMenu().querySelector('[data-key="view-highlights"]');
  assert.equal(highlights.getAttribute("aria-checked"), "true");
  setHideAll(true);
  assert.equal(highlights.getAttribute("aria-checked"), "false", "nothing of the reader's is drawn now");
  setHideAll(false);
  assert.equal(highlights.getAttribute("aria-checked"), "true");
});

test("nothing forwards to the Sheets page: the Sheets tour runs here since Phase 13 (SH-40), and `?sheet-tour` leaves the address", async () => {
  const page = await import("../src/scripts/desk/desk-page.js?run=forward");
  assert.equal("forwardTo" in page, false);
  await boot("http://localhost/study/?sheet-tour");
  const until = Date.now() + 4000;
  while (location.search && Date.now() < until) await settle(20);
  assert.equal(location.search, "", "taken off the address as it is read");
  // The tour itself is test/desk-sheet-tour.test.js's; this one is ended.
  const skip = async () => {
    const end = Date.now() + 4000;
    while (!document.querySelector(".desk-tour__skip") && Date.now() < end) await settle(20);
    document.querySelector(".desk-tour__skip")?.click();
    await settle(1000);
  };
  await skip();
  assert.equal(document.documentElement.hasAttribute("data-desk-tour"), false);
});
