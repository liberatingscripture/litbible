// Study's Scripture at /study (desk-page.js; Featherboa's Phase 9b2), the
// whole page booted in a browser DOM, for what one tab asks of the tabs
// beside it: a Search row's press takes the LIT tab beside the list (SD-42,
// "one pane opens the second"), and so does a row in Notes (Q223), a Greek result chooses its word without
// bringing Greek forward in a shared pane (Q201), a Search tab keeps its
// question and its tab of results over a reload (Q211), `lit:desk-search`
// (the way in the header's magnifier and "/" take, Phase 9c) fills and
// focuses it, "See in footnotes →"
// under a LIT tab's footnote opens the Footnotes tab at the note, a run of
// drafts' line opens Greek beside (WB-32), and the LIT tab's label and the
// tabs that follow it go with the reader's scrolling. The model's rules
// (goToBeside, showBeside, setTabQuery, openThing's `after`) are
// test/desk-study.test.js's; the Search tab alone is
// test/desk-search-tab-dom.test.js's.
//
// Each boot is a fresh copy of the page module (a query on its address) over
// a fresh body. The copies before it would still answer the document's events
// (lit:desk-search opens a Search tab in each, and each saves its own state),
// so a boot takes off the listeners the copies before it put on the document
// and the window, known by the copy's address in the line that added them, and
// each test leaves the page before it (test/helpers/leave-page.mjs).
// The LIT tabs are laid out by test/helpers/lit-tab-layout.mjs; chapters, the
// verse index and the Greek's data come from the stub below. Never
// assert.equal two elements.

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { IDBFactory } from "fake-indexeddb";
import { settle, studyDrawn, window } from "./helpers/browser-env.mjs";
import { leavePage } from "./helpers/leave-page.mjs";
import { installLitLayout } from "./helpers/lit-tab-layout.mjs";
import { bookKeyToLabel } from "../src/data/books.js";
import { createRecord } from "../src/lib/desk-records.mjs";

globalThis.indexedDB = new IDBFactory();
Error.stackTraceLimit = 30;

const { STATE_KEY, readState } = await import("../src/lib/desk-study.mjs");
const { openStore } = await import("../src/scripts/desk/store.js");

/* ── Quieting the copies before ──────────────────────────────────────── */

const heard = [];
for (const target of [document, window]) {
  const add = target.addEventListener.bind(target);
  target.addEventListener = function addEventListener(type, fn, options) {
    const caller = (new Error().stack ?? "").split("\n")[2] ?? "";
    const run = /desk-page\.js\?run=(\d+)/.exec(caller)?.[1];
    if (run) heard.push({ target, type, fn, options, run: Number(run) });
    return add(type, fn, options);
  };
}
function quietBefore(run) {
  for (let i = heard.length - 1; i >= 0; i--) {
    const l = heard[i];
    if (l.run >= run) continue;
    l.target.removeEventListener(l.type, l.fn, l.options);
    heard.splice(i, 1);
  }
}

/* ── The page, its chapters, and the search's files ─────────────────── */

const page = (drafts = {}) => `
<header class="site-header"><a href="/search/" class="site-header__search" data-search-toggle aria-label="Search">Search</a></header>
<div id="headerSearch" hidden><div data-searchbar><input type="search" id="stripSearch" /></div><button type="button" class="site-header__search-close">Close</button></div>
<main><div class="desk-page"><script type="application/json" id="desk-drafts">${JSON.stringify(drafts)}</script>
<div data-desk-page><p class="desk-page__loading">Loading Study…</p></div></div></main>`;

/** A chapter's page as the tabs fetch it: three verses, a footnote on the second. */
function chapterPage(book, chapter) {
  const name = `${bookKeyToLabel(book)} ${chapter}`;
  const note = `<sup class="fn-ref"><a href="#fn-a" id="fnref-a">a</a></sup>`;
  const verse = (n) => `<span data-verse="${n}"><sup class="vn" id="v${n}">${n}</sup>Words of ${name}:${n}.${n === 2 ? note : ""} </span>`;
  return `<!doctype html><html data-content-version="v1"><body><article class="chapter"><div class="chapter-paragraphs">
    <p id="${book}-${chapter}-p1">${verse(1)}${verse(2)}${verse(3)}</p></div></article>
    <section class="footnotes-wrap"><ol class="footnotes"><li id="fn-a"><div class="fn-body"><a href="#fnref-a" class="footnote-backlink">a</a><span>A note on ${name}:2.</span></div></li></ol></section>
    </body></html>`;
}

const VERSES = {
  verses: { john: { 3: ["For God so loved the world that he gave his only child.", "Loved ones, God loved us.", "The wind blows."] } },
  vocab: ["god", "loved", "world", "child", "gave", "ones", "us", "wind", "blows"],
};
const reply = (body, status = 200) => new Response(body, { status, headers: { "content-type": "text/plain" } });
// Pagefind (dist/pagefind/, imported by its address) answers through vite-hooks.mjs.
globalThis.__pagefind = { search: async () => ({ results: [] }) };
globalThis.fetch = window.fetch = async (url) => {
  const path = new URL(String(url), "http://localhost/").pathname;
  if (path === "/search/verses.json") return reply(JSON.stringify(VERSES));
  if (path === "/topics-index.json") return reply(JSON.stringify({ topics: {} }));
  if (path.startsWith("/greek/")) {
    const file = new URL(`../public${path}`, import.meta.url);
    return existsSync(file) ? reply(readFileSync(file, "utf8")) : reply("", 404);
  }
  const m = /^\/([a-z0-9]+)-(\d+)\/$/.exec(path);
  return m ? reply(chapterPage(m[1], Number(m[2]))) : reply("", 404);
};

// The panes box's width is the window's room for panes.
let width = 1400;
Object.defineProperty(window.HTMLElement.prototype, "clientWidth", {
  configurable: true,
  get() {
    return this.classList?.contains("desk-ws__panes") ? width : 0;
  },
});
installLitLayout(window);

let run = 0;
/** The page as it opens, with what is in storage now. */
async function boot({ drafts = {} } = {}) {
  leavePage();
  window.happyDOM.setURL("http://localhost/study/");
  document.documentElement.setAttribute("data-desk", "on");
  document.body.innerHTML = page(drafts);
  run++;
  quietBefore(run);
  await import(`../src/scripts/desk/desk-page.js?run=${run}`);
  await studyDrawn();
}

beforeEach(() => {
  leavePage();
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem("lit-desk-page-tour", JSON.stringify(["never"]));
  width = 1400;
});
// A search still settling would save its copy's state over the next boot's.
afterEach(() => settle(300));

/* ── Reading the page ────────────────────────────────────────────────── */

const panes = () => [...document.querySelectorAll(".desk-ws__panes > .desk-pane")];
const rows = () => panes().map((p) => [...p.querySelectorAll('.desk-tabrow__tabs [role="tab"]')].map((t) => t.querySelector(".desk-tabrow__name").textContent).join(" | "));
const openTabs = () => panes().map((p) => p.querySelector('.desk-tabrow__tabs [role="tab"][aria-selected="true"]')?.querySelector(".desk-tabrow__name").textContent ?? null);
const tab = (name) => [...document.querySelectorAll('.desk-ws__panes .desk-tabrow__tabs [role="tab"]')].find((t) => t.querySelector(".desk-tabrow__name").textContent === name);
const countButton = (k) => document.querySelector(`.desk-count__choice[data-count="${k}"]`);
const pressed = () => [1, 2, 3].filter((k) => countButton(k).getAttribute("aria-pressed") === "true");
const stored = () => readState(localStorage.getItem(STATE_KEY));
const tabsOf = (s) => s.scripture.panes.flatMap((p) => p.tabs);
const litTab = () => tabsOf(stored()).find((t) => t.kind === "lit");
const searchTabs = () => tabsOf(stored()).filter((t) => t.kind === "search");
/** What the page said last (its own status line, after the panes). */
const said = () => document.querySelector('[data-desk-page] > [role="status"]')?.textContent ?? "";
/** The open Search tab's field, and its rows. */
const field = () => document.querySelector(".desk-ws__panes input.desk-stab__input");
const rowLinks = () => [...document.querySelectorAll(".desk-ws__panes .search-row__link")];
/** A row's passage as the state keeps it ("john 3:2"), from its link to the verse. */
const rowPlace = (a) => {
  const [, book, chapter, verse] = /^\/([a-z0-9]+)-(\d+)\/?#v(\d+)/.exec(a.getAttribute("href")) ?? [];
  return `${book} ${chapter}:${verse}`;
};
const litText = () => document.querySelector(".desk-ws__panes .desk-lit__text");

async function until(check, what, tries = 400) {
  for (let i = 0; i < tries; i++) {
    if (check()) return;
    await settle(10);
  }
  assert.fail(`timed out waiting for ${what}: ${JSON.stringify(rows())}`);
}

const click = (el, init = {}) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }));
const search = (detail = {}) => document.dispatchEvent(new window.CustomEvent("lit:desk-search", { cancelable: true, detail }));

/** Press a line of the open tab's More in pane `j`. */
async function more(j, key) {
  panes()[j].querySelector(".desk-tabrow__more").click();
  const menu = [...document.querySelectorAll('.desk-tabmenu[aria-label="More"]')].at(-1);
  const line = menu?.querySelector(`[data-key="${key}"]`);
  assert.ok(line, `More has ${key}`);
  line.click();
  await settle(20);
}

/* ── The tests ───────────────────────────────────────────────────────── */

test("lit:desk-search opens a Search tab with its words, its field focused; a row's press moves the LIT tab where it is", async () => {
  await boot();
  search({ q: "loved" });
  await settle(20);
  assert.deepEqual(rows(), ["Matthew 1", "Notebook | Footnotes | This verse | Greek | Search"], "in the working pane, as `/` opens it");
  assert.deepEqual(openTabs(), ["Matthew 1", "Search"]);
  assert.equal(field().value, "loved");
  assert.ok(document.activeElement?.classList.contains("desk-stab__input"), "its field holds focus");
  await until(() => rowLinks().length, "the rows");

  // The LIT tab is in a pane of its own: it moves where it is.
  const to = rowPlace(rowLinks()[0]);
  click(rowLinks()[0]);
  await until(() => rows()[0] === "John 3", "the LIT tab at John 3");
  assert.deepEqual(openTabs(), ["John 3", "Search"], "the list stays open");
  assert.equal(litTab().at, to);
  assert.equal(stored().scripture.at, to, "the tabs that follow it follow it there");
});

test("after a tab: the Search tab opens right after it, and is the one used again; in a shared pane a row's press moves the LIT tab beside the list", async () => {
  await boot();
  const lit = litTab().id;
  search({ after: lit, q: "loved" });
  await settle(20);
  assert.deepEqual(rows(), ["Matthew 1 | Search", "Notebook | Footnotes | This verse | Greek"]);
  assert.deepEqual(openTabs(), ["Search", "Notebook"]);
  assert.ok(document.activeElement?.classList.contains("desk-stab__input"));
  search({ after: lit, q: "world" });
  await settle(20);
  assert.equal(searchTabs().length, 1, "the Search tab right after it is used again");
  assert.equal(field().value, "world");
  search({ after: lit, q: "loved" });
  await until(() => rowLinks().length >= 2, "the rows");

  // The LIT tab shares the list's pane: it moves to the next pane and opens there.
  click(rowLinks()[0]);
  await until(() => rows()[1].endsWith("John 3"), "the LIT tab beside the list");
  assert.deepEqual(rows(), ["Search", "Notebook | Footnotes | This verse | Greek | John 3"]);
  assert.deepEqual(openTabs(), ["Search", "John 3"]);

  // With one pane, a row's press opens the second where two fit.
  countButton(1).click();
  await settle(20);
  assert.deepEqual(pressed(), [1]);
  assert.equal(rows().length, 1);
  if (openTabs()[0] !== "Search") {
    tab("Search").click();
    await settle(20);
  }
  await until(() => rowLinks().length >= 2, "the rows in the one pane");
  const to = rowPlace(rowLinks()[1]);
  click(rowLinks()[1]);
  await until(() => pressed()[0] === 2, "a second pane");
  assert.deepEqual(rows(), ["Search | Notebook | Footnotes | This verse | Greek", "John 3"]);
  assert.deepEqual(openTabs(), ["Search", "John 3"]);
  assert.equal(litTab().at, to);
});

test("a Greek result in the Greek tab's pane chooses its word without bringing Greek forward (Q201), and opens one behind the list where there is none", async (t) => {
  if (!existsSync(new URL("../public/greek/search/", import.meta.url))) return t.skip("the Greek's data isn't on disk");
  await boot();
  search({ q: "θεός", tab: "greek" });
  const hits = () => [...document.querySelectorAll(".desk-ws__panes .search-row--greek a[data-greek-hit]")];
  await until(() => hits().length >= 2, "the Greek's rows", 800);
  const place = (a) => new URL(a.getAttribute("href"), "http://localhost/").searchParams.get("place");
  const first = place(hits()[0]);
  const [, book, chapter] = /^([a-z0-9]+)-(\d+)/.exec(first);
  click(hits()[0]);
  const label = `${bookKeyToLabel(book)} ${chapter}`;
  await until(() => rows()[0] === label, `the LIT tab at ${label}`);
  assert.deepEqual(openTabs(), [label, "Search"], "Greek stays behind the list it shares a pane with");

  // The word waits for the Greek tab, and is chosen when it shows, focus left where the reader put it.
  tab("Greek").focus();
  tab("Greek").click();
  const chosen = () => panes()[1].querySelector(".desk-greek__w.is-selected");
  await until(chosen, "the word chosen", 800);
  const plain = chosen().textContent.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  assert.match(plain, /^θε/, "the word searched for");
  assert.equal(document.activeElement?.getAttribute("role"), "tab", "focus stays on the tab pressed");

  // No Greek tab: one opens right after the Search tab, behind it.
  await more(1, "close");
  assert.ok(!rows()[1].includes("Greek"));
  tab("Search").click();
  await until(() => hits().length >= 2, "the Greek's rows again", 800);
  click(hits()[1]);
  await until(() => rows()[1].includes("Greek"), "a Greek tab");
  assert.ok(rows()[1].includes("Search | Greek"), "right after the list");
  assert.equal(openTabs()[1], "Search");
});

test("a Search tab keeps its question and its tab of results over a reload, and searches again (Q211)", async () => {
  await boot();
  search({ q: "loved" });
  await until(() => rowLinks().length, "the rows");
  document.querySelector('.desk-ws__panes button.search-tab[data-tab="subject"]').click();
  await until(() => searchTabs()[0]?.query?.tab === "subject", "the tab kept");
  assert.deepEqual(searchTabs()[0].query, { q: "loved", tab: "subject" });

  await boot();
  assert.deepEqual(openTabs(), ["Matthew 1", "Search"]);
  assert.equal(field().value, "loved", "the question is back in its field");
  const chosen = () => document.querySelector('.desk-ws__panes button.search-tab[data-tab="subject"]');
  await until(() => chosen()?.getAttribute("aria-selected") === "true", "its tab chosen again");
  const count = document.querySelector('.desk-ws__panes button.search-tab[data-tab="keyword"] .search-tab__count');
  assert.match(count?.textContent ?? "", /^[1-9]\d*$/, "the search ran again: Scripture has its count");
  assert.deepEqual(searchTabs()[0].query, { q: "loved", tab: "subject" }, "and nothing new was written for it");
});

test("“See in footnotes →” under a LIT tab's footnote opens the Footnotes tab at the note, beside the tab, a second pane where it shared the one", async () => {
  await boot();
  const letter = () => litText()?.querySelector('.desk-lit__chapter[data-key="matthew 1"] .fn-ref a');
  await until(letter, "Matthew 1's letter");
  click(letter());
  await until(() => document.querySelector(".lit-panel__jump"), "the footnote");
  click(document.querySelector(".lit-panel__jump"));
  await until(() => document.activeElement?.dataset?.fn === "fn-a", "focus on the note");
  assert.deepEqual(openTabs(), ["Matthew 1", "Footnotes"]);
  assert.equal(document.activeElement.tagName, "LI");
  assert.ok(panes()[1].contains(document.activeElement), "in the Footnotes tab");
  assert.equal(document.querySelector(".lit-panel__jump"), null, "the footnote closed");

  // One pane: the Footnotes tab goes beside the LIT tab, in a second pane.
  countButton(1).click();
  await settle(20);
  if (openTabs()[0] !== "Matthew 1") {
    tab("Matthew 1").click();
    await settle(20);
  }
  click(letter());
  await until(() => document.querySelector(".lit-panel__jump"), "the footnote again");
  click(document.querySelector(".lit-panel__jump"));
  await until(() => pressed()[0] === 2, "a second pane");
  assert.deepEqual(openTabs(), ["Matthew 1", "Footnotes"]);
  await until(() => document.activeElement?.dataset?.fn === "fn-a", "focus on the note");
});

test("a row in the Notebook tab moves the LIT tab to its verse beside the list, a second pane where they shared the one (Q223)", async () => {
  const ctx = { client: "web/test", contentVersion: "v1" };
  const store = await openStore({ ctx: () => ctx });
  const note = createRecord("note", { bookKey: "matthew", chapter: 1, verse: 2, endVerse: 2, body: "A note on verse 2", marker: "note" }, { now: new Date().toISOString(), ...ctx });
  await store.save(note);
  try {
    await boot();
    const ref = () => document.querySelector(`.desk-ws__panes .desk-item[data-id="${note.id}"] .desk-item__ref`);
    // Two panes, as a new reader starts: the LIT tab moves in its own pane, and Notes stays.
    assert.deepEqual(openTabs(), ["Matthew 1", "Notebook"]);
    await until(ref, "the note's row in Notes");
    click(ref());
    await until(() => litTab().at === "matthew 1:2", "the LIT tab at the note's verse");
    assert.deepEqual(openTabs(), ["Matthew 1", "Notebook"]);

    // One pane: the LIT tab goes beside the list, in a second pane opened for it.
    countButton(1).click();
    await settle(20);
    tab("Notebook").click();
    await settle(20);
    assert.deepEqual(openTabs(), ["Notebook"]);
    await until(ref, "the note's row in the one pane");
    click(ref());
    await until(() => pressed()[0] === 2, "a second pane");
    assert.deepEqual(rows(), ["Notebook | Footnotes | This verse | Greek", "Matthew 1"]);
    assert.deepEqual(openTabs(), ["Notebook", "Matthew 1"]);
    assert.equal(litTab().at, "matthew 1:2");
  } finally {
    await store.remove(note.id);
  }
});

test("a run of drafts' “Read its Greek” opens the Greek tab beside the LIT tab, at its chapter (WB-32)", async () => {
  await boot({ drafts: { matthew: [2] } });
  const link = () => litText()?.querySelector(".desk-lit__chapter--draft .read-on__greek a");
  await until(link, "Matthew 2's line");
  assert.equal(link().textContent, "Read its Greek");
  click(link());
  await until(() => openTabs()[1] === "Greek", "the Greek tab forward");
  assert.equal(rows()[0], "Matthew 2", "the LIT tab names the chapter its reader is at");
  assert.equal(stored().scripture.at, "matthew 2", "the Greek follows it there");
  await settle(80);
  assert.equal(said(), "Greek shows Matthew 2.");
});

test("“Read its Greek” in a LIT tab that isn't the lead opens a Greek tab at its own chapter (Q198)", async () => {
  const scripture = {
    count: 2,
    panes: [
      { tabs: [{ id: "t1", kind: "lit", at: "matthew 1:1" }, { id: "t2", kind: "lit", at: "john 3:1" }], open: "t1" },
      { tabs: [{ id: "t3", kind: "greek" }], open: "t3" },
    ],
    working: 1, widths: {}, lit: "t1", lead: "t2", at: "john 3:1", seq: 4,
  };
  localStorage.setItem(STATE_KEY, JSON.stringify({ v: 2, open: { kind: "scripture" }, scripture }));
  await boot({ drafts: { matthew: [2] } });
  const link = () => litText()?.querySelector(".desk-lit__chapter--draft .read-on__greek a");
  await until(link, "Matthew 2's line");
  click(link());
  await until(() => rows()[1] === "Greek | Greek", "a second Greek tab");
  const { panes: [, right], lit, at } = stored().scripture;
  assert.deepEqual(right.tabs.map((t) => t.pin?.at ?? "follows"), ["follows", "matthew 2"], "the first stays with John 3; the new one is at Matthew 2");
  assert.equal(right.open, right.tabs[1].id, "and forward");
  assert.deepEqual([lit, at], ["t1", "john 3:1"]);
  await settle(80);
  assert.equal(said(), "Greek shows Matthew 2.");
});

test("“Read its Greek” while following is off takes the Greek tab there, with no second one (Q198)", async () => {
  const scripture = {
    count: 2,
    panes: [
      { tabs: [{ id: "t1", kind: "lit", at: "matthew 1:1" }, { id: "t2", kind: "lit", at: "john 3:1" }], open: "t1" },
      { tabs: [{ id: "t3", kind: "greek", pin: { at: "john 3:1", held: true } }, { id: "t4", kind: "verse", pin: { at: "john 3:1", held: true } }], open: "t4" },
    ],
    working: 1, widths: {}, lit: "t1", lead: "none", at: "john 3:1", seq: 5,
  };
  localStorage.setItem(STATE_KEY, JSON.stringify({ v: 2, open: { kind: "scripture" }, scripture }));
  await boot({ drafts: { matthew: [2] } });
  const link = () => litText()?.querySelector(".desk-lit__chapter--draft .read-on__greek a");
  await until(link, "Matthew 2's line");
  click(link());
  await until(() => openTabs()[1] === "Greek", "the Greek tab forward");
  assert.equal(rows()[1], "Greek | This verse");
  const tabs = stored().scripture.panes[1].tabs;
  assert.deepEqual(tabs.map((t) => t.pin), [{ at: "matthew 2", held: true }, { at: "john 3:1", held: true }], "it alone moved");
  await settle(80);
  assert.equal(said(), "Greek shows Matthew 2.");
});

test("the LIT tab's label and the tabs that follow it go with the reader's scrolling", async () => {
  await boot();
  const scroller = () => document.querySelector(".desk-ws__panes .desk-lit__scroll");
  await until(() => litText()?.querySelector('.desk-lit__chapter[data-key="matthew 2"]'), "Matthew 2 read on into");
  // Matthew 1 is 0 to 180 in the tab, Matthew 2 180 to 360: verse 2 of
  // Matthew 2 at the reading line, 40px down.
  scroller().dispatchEvent(new window.WheelEvent("wheel", { deltaY: 120, bubbles: true }));
  scroller().scrollTop = 260;
  scroller().dispatchEvent(new window.Event("scroll"));
  await until(() => rows()[0] === "Matthew 2", "the label");
  assert.equal(litTab().at, "matthew 2:2");
  assert.equal(stored().scripture.at, "matthew 2:2");
  tab("Footnotes").click();
  await until(() => panes()[1].querySelector(".desk-passage__field")?.value === "Matthew 2:2", "Footnotes at Matthew 2:2");
});
// Last in the file: keyboard-shortcuts.js, once imported, hears every key the
// tests above would press.
test("on Study the header's magnifier opens a Search tab, not the strip (SD-40), and “/” brings it forward (SD-41)", async () => {
  await boot();
  await import(`../src/scripts/header-search.js?run=${run}`);
  const magnifier = document.querySelector("[data-search-toggle]");
  click(magnifier);
  await settle(20);
  assert.equal(document.getElementById("headerSearch").hidden, true, "the strip stays shut");
  assert.equal(magnifier.getAttribute("aria-expanded"), "false");
  assert.deepEqual(openTabs(), ["Matthew 1", "Search"], "a Search tab in the working pane");
  assert.ok(document.activeElement?.classList.contains("desk-stab__input"), "its field holds focus");
  // From the page, “/” brings that tab forward rather than opening another.
  await import("../src/scripts/keyboard-shortcuts.js");
  tab("Notebook").click();
  await settle(20);
  assert.deepEqual(openTabs(), ["Matthew 1", "Notebook"]);
  const key = new window.KeyboardEvent("keydown", { key: "/", bubbles: true, cancelable: true });
  document.body.dispatchEvent(key);
  await settle(20);
  assert.equal(key.defaultPrevented, true, "the shortcut took the key");
  assert.deepEqual(openTabs(), ["Matthew 1", "Search"]);
  assert.equal(searchTabs().length, 1, "one Search tab still");
  assert.equal(document.getElementById("headerSearch").hidden, true);
  assert.ok(document.activeElement?.classList.contains("desk-stab__input"));
});

test("before Study is up (or wherever it isn't), the magnifier opens the strip as on every other page", async () => {
  document.documentElement.setAttribute("data-desk", "on");
  document.body.innerHTML = page();
  run++;
  quietBefore(run); // no copy of the page left to answer
  await import(`../src/scripts/header-search.js?run=${run}`);
  click(document.querySelector("[data-search-toggle]"));
  assert.equal(document.getElementById("headerSearch").hidden, false, "the strip opens");
  assert.ok(document.activeElement === document.getElementById("stripSearch"), "its field has focus");
});
