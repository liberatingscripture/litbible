// This verse on a chapter's page that reads on (Featherboa's Phase 5; BS-08,
// BS-20, WB-14; queue Q121): the Notebook panel's This verse shows a verse of
// any chapter the page holds, its own or one read on into (read-on.js, every
// id prefixed, `john-4-v1`), with that chapter's words, footnotes, Pin, Greek,
// and notes. It follows the verse being read (`lit:last-read`) while its lock
// is open, as it is to begin with; a pick closes it and stays put (N10), and
// opened again it follows from the reader's next move, not at once (E269).
// Previous and Next cross between the chapters on the page, Go deeper's This
// chapter lands on that chapter's rows, and "See in footnotes →"
// (`lit:footnote-home`, WB-21) opens Footnotes at its note where the page's
// list is out of the flow. Footnotes stays where it is as the reader reads,
// its lock closed to begin with (E269); a footnote letter pressed while it
// shows moves it to the note (`lit:footnote-open`), and a footnote's Pin
// changes nothing there (BS-16).
//
// One page and one panel for the whole file, in order: page.js reads whether
// the page reads on once, as it loads.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createRecord } from "../src/lib/desk-records.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
// An open channel keeps node alive; the store here is never closed.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};

// The committed Greek files, served to the tab's fetches; nothing else is.
const publicRoot = new URL("../public/", import.meta.url);
const fetched = [];
globalThis.fetch = async (url) => {
  const path = String(url).replace(/^https?:\/\/[^/]+/, "").replace(/^\//, "").split("?")[0];
  fetched.push(path);
  const file = new URL(path, publicRoot);
  if (!path.startsWith("greek/") || !existsSync(file)) return { ok: false, status: 404, json: async () => ({}), text: async () => "" };
  const text = readFileSync(file, "utf8");
  return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text };
};

let n = 0;
const ctx = () => ({ client: "web/test", contentVersion: "v1", now: new Date(Date.now() - 60_000 + n * 10).toISOString() });
const make = (kind, fields) => createRecord(kind, fields, { ...ctx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });

/** A chapter read on into, as read-on.js builds it: every id prefixed. */
function readOn(chapter, verses, notes, rows = null) {
  const p = `john-${chapter}-`;
  const spans = verses
    .map(([v, words, fn]) =>
      `<span data-verse="${v}"><sup class="vn" id="${p}v${v}" tabindex="-1">${v}</sup>${words}${
        fn ? `<sup class="fn-ref"><a href="#${p}fn-${fn}" id="${p}fnref-${fn}" data-fn="fn-${fn}">${fn}</a></sup>` : ""
      }</span>`)
    .join(" ");
  const items = notes
    .map(([fn, words]) => `<li id="${p}fn-${fn}"><div class="fn-body"><a href="#${p}fnref-${fn}" class="footnote-backlink">${fn}</a> <span>${words}</span></div></li>`)
    .join("");
  const deeper = rows
    ? `<section class="go-deeper" aria-labelledby="${p}go-deeper-title"><h2 id="${p}go-deeper-title">Go deeper</h2>
        <div class="go-deeper__rows"><a class="go-deeper__row" href="/glossary/#${rows.toLowerCase()}">${rows}</a></div></section>`
    : "";
  return `<article class="read-on__chapter" data-book="john" data-chapter="${chapter}" aria-labelledby="${p}heading">
      <div class="chapter-head"><h2 class="chapter-head__title read-on__heading" id="${p}heading">John ${chapter}</h2></div>
      <div class="chapter-paragraphs"><div class="p">${spans}</div></div>
      ${deeper}
      <section class="footnotes-wrap" aria-labelledby="${p}footnotes-title"><h2 id="${p}footnotes-title">Footnotes</h2><ol class="footnotes">${items}</ol></section>
    </article>`;
}

// Arrived at John 3:35, which is where This verse opens before anything is picked.
resetDom("http://localhost/john-3/#v35");
localStorage.clear();
sessionStorage.clear();
document.body.innerHTML = `
  <a class="skip-link" href="#main">Skip to content</a>
  <main id="main"><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
    <div class="read-on read-on--before">${readOn(2, [[24, "Jesus did not trust himself to them."], [25, "He knew what was in each one.", "a"]], [["a", "A note in John 2."]])}</div>
    <h1 id="chapter-title">John 3</h1>
    <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
      <div class="chapter-paragraphs"><div class="p">
        <span data-verse="35"><sup class="vn" id="v35" tabindex="-1">35</sup>The Father loves the Child.<sup class="fn-ref"><a href="#fn-a" id="fnref-a">a</a></sup></span>
        <span data-verse="36"><sup class="vn" id="v36" tabindex="-1">36</sup>Whoever trusts the Child has life.</span>
      </div></div>
      <script type="application/json" id="read-on-data">{}</script>
      <section class="go-deeper" aria-labelledby="go-deeper-title"><h2 id="go-deeper-title">Go deeper</h2>
        <div class="go-deeper__rows"><a class="go-deeper__row" href="/glossary/#cosmos">Cosmos</a></div></section>
      <section class="footnotes-wrap" aria-labelledby="footnotes-title"><h2 id="footnotes-title">Footnotes</h2><ol class="footnotes">
        <li id="fn-a"><div class="fn-body"><a href="#fnref-a" class="footnote-backlink">a</a> <span>A note in John 3.</span></div></li>
      </ol></section>
    </article>
    <div class="read-on read-on--after">${readOn(4, [[1, "Jesus learned of it.", "a"], [2, "His students were baptizing.", "b"]], [["a", "A note in John 4."], ["b", "Another note in John 4."]], "Samaria")}</div>
  </div></div></main>`;

// happy-dom lays nothing out, so every verse number sits at the window's top,
// above the reading line: John 4's second is put far below it, so the verse
// being read there is its first.
document.getElementById("john-4-v2").getBoundingClientRect = () => ({ top: 5000, bottom: 5020, left: 0, right: 10, width: 10, height: 20, x: 0, y: 5000 });

const { openStore } = await import("../src/scripts/desk/store.js");
const { createPanel } = await import("../src/scripts/desk/panel.js");
const { initCommands } = await import("../src/scripts/desk/commands.js");
const { COMMAND_EVENT } = await import("../src/scripts/desk/first-use.js");

const store = await openStore({ ctx });
// The shell starts the pins before the panel (shell.js), so a footnote's Pin can be drawn.
const { initPins, setFootnoteHome } = await import("../src/scripts/desk/pins.js");
initPins({ store, ctx });
const panel = createPanel({ store, ctx });
initCommands({ panel });
setFootnoteHome(panel.showFootnote);
// happy-dom has no layout, so the rail may start it floating and folded:
// expand it, as a reader would.
panel.restore({ ...panel.snapshot(), hidden: false, collapsed: false });
await settle(30);

const el = document.getElementById("deskPanel");
const $ = (s) => el.querySelector(s);
const $$ = (s) => Array.from(el.querySelectorAll(s));
const tabButton = (id) => $(`[role="tab"][data-tab="${id}"]`);
const activeIs = (pred) => Boolean(document.activeElement && pred(document.activeElement));
async function until(fn, what, tries = 200) {
  for (let i = 0; i < tries; i++) {
    const v = fn();
    if (v) return v;
    await settle(10);
  }
  assert.fail(`timed out waiting for ${what}`);
}
const heading = () => $("#deskTabpanel-verse .desk-verse__ref")?.textContent ?? "";
const step = (dir) => $(`#deskTabpanel-verse .desk-verse__step[data-step="${dir}"]`);
const place = (chapter) => document.dispatchEvent(new CustomEvent("lit:read-on", { detail: { type: "place", book: "john", chapter } }));
/** Where the reader is once a scroll settles, as last-read.js says it. */
const readerAt = (chapter, verse) => window.dispatchEvent(new CustomEvent("lit:last-read", { detail: { book: "john", chapter, verse, view: "study" } }));
const verseLock = () => $("#deskTabpanel-verse .desk-verse__head > .desk-follow");
const fnsLock = () => $("#deskTabpanel-footnotes .desk-fns__head > .desk-follow");
const verseMenu = (book, chapter, start) =>
  document.dispatchEvent(new CustomEvent("lit:panel-actions", { detail: { kind: "verse", view: "study", start, end: start, ref: `John ${chapter}:${start}`, book, chapter } }));

test("This verse follows the verse being read, in whichever chapter holds it, its lock open to begin with (E269)", async () => {
  tabButton("verse").click();
  await until(() => heading() === "John 3:35", "the address's verse");
  assert.equal($(".desk-verse__text").textContent, "The Father loves the Child.");
  assert.ok(verseLock(), "its lock ends the top line");
  assert.deepEqual(
    [verseLock().getAttribute("aria-pressed"), verseLock().getAttribute("aria-label"), verseLock().textContent, verseLock().dataset.tip],
    ["true", "Follow reading", "Follow", "Keep this tab where it is"],
  );

  readerAt(4, 1);
  await until(() => heading() === "John 4:1", "John 4's verse being read");
  assert.equal($(".desk-verse__text").textContent, "Jesus learned of it.");
  const fns = $$("#deskTabpanel-verse .desk-verse__fn");
  assert.equal(fns.length, 1, "its footnote");
  assert.match(fns[0].textContent, /A note in John 4\./);
  // Its Pin names the note as John 4's own page does, in John 4.
  const pin = fns[0].querySelector("button[data-desk-pin]");
  assert.equal(pin?.dataset.deskPin, "fn-a");
  assert.equal(pin?.dataset.deskPinBook, "john");
  assert.equal(pin?.dataset.deskPinChapter, "4");

  readerAt(3, 36);
  await until(() => heading() === "John 3:36", "the next verse being read");
  readerAt(3, 35);
  await until(() => heading() === "John 3:35", "back");
  // A chapter coming into view alone moves nothing: the verse being read does.
  place(4);
  await settle(30);
  assert.equal(heading(), "John 3:35");
});

test("closed, This verse stays as the reader reads; opened, it follows from the reader's next move, not at once (E269)", async () => {
  verseLock().click();
  assert.deepEqual([verseLock().getAttribute("aria-pressed"), verseLock().dataset.tip], ["false", "Follow your reading as you read on"]);
  assert.equal(verseLock().querySelector("svg").getAttribute("data-icon"), "follow-off");
  readerAt(4, 1);
  await settle(30);
  assert.equal(heading(), "John 3:35", "it stays");
  verseLock().click();
  assert.equal(verseLock().getAttribute("aria-pressed"), "true");
  assert.equal(verseLock().querySelector("svg").getAttribute("data-icon"), "follow");
  await settle(30);
  assert.equal(heading(), "John 3:35", "not at once");
  readerAt(4, 1);
  await until(() => heading() === "John 4:1", "the reader's next move");
  readerAt(3, 35);
  await until(() => heading() === "John 3:35", "and the one after");
});

test("a verse's menu in a chapter read on into moves This verse there, and the pick stays put as the reader reads on", async () => {
  verseMenu("john", 4, 2);
  await until(() => heading() === "John 4:2", "the verse picked in John 4");
  assert.equal($(".desk-verse__text").textContent, "His students were baptizing.");
  assert.match($("#deskTabpanel-verse .desk-verse__fn-list").textContent, /Another note in John 4\./);
  assert.equal(verseLock().getAttribute("aria-pressed"), "false", "the pick closes its lock");
  readerAt(2, 24);
  await settle(30);
  assert.equal(heading(), "John 4:2", "reading John 2 moves nothing");
  readerAt(3, 35);
  await settle(30);
  assert.equal(heading(), "John 4:2", "nor John 3");
  // The page's own chapter's menu moves it as before.
  verseMenu("john", 3, 36);
  await until(() => heading() === "John 3:36", "the page's own chapter");
});

test("the tour's verse menu closes This verse's lock, and the tour's restore opens it again (E269)", async () => {
  verseLock().click();
  assert.equal(verseLock().getAttribute("aria-pressed"), "true", "open, as a reader left it");
  const snap = panel.snapshot();
  verseMenu("john", 3, 35);
  await until(() => heading() === "John 3:35", "the tour's verse");
  assert.equal(verseLock().getAttribute("aria-pressed"), "false");
  panel.restore(snap);
  assert.equal(verseLock().getAttribute("aria-pressed"), "true", "open again");
  assert.equal(fnsLock() === null || fnsLock().getAttribute("aria-pressed") === "false", true, "Footnotes' as it was");
  readerAt(3, 36);
  await until(() => heading() === "John 3:36", "following from the next move");
  // Closed before the tour, it stays closed.
  verseLock().click();
  const closed = panel.snapshot();
  panel.restore(closed);
  assert.equal(verseLock().getAttribute("aria-pressed"), "false");
  verseMenu("john", 3, 36);
  await until(() => heading() === "John 3:36", "the page's own chapter again");
});

test("showVerse with a book and chapter opens that chapter's verse, its notes, the notes citing it, and its Greek", async () => {
  await store.save(make("note", { bookKey: "john", chapter: 4, verse: 1, body: "At the well.", marker: "note" }));
  await store.save(make("note", { bookKey: "romans", chapter: 8, verse: 28, body: "Compare John 4:1.", marker: "note" }));
  tabButton("mine").click();
  // The margin's "N more notes" names the verse's chapter as its record does.
  panel.showVerse(1, { notes: true, book: "john", chapter: 4 });
  assert.equal(tabButton("verse").getAttribute("aria-selected"), "true");
  await until(() => heading() === "John 4:1" && $$("#deskTabpanel-verse .desk-verse__item").length === 1, "John 4:1's note");
  assert.match($("#deskTabpanel-verse .desk-verse__mine").textContent, /At the well\./);
  assert.equal(activeIs((a) => a.id === "deskVerseMineTitle"), true, "focus on its notes");
  await until(() => !$(".desk-verse__chains").hidden, "the notes citing it");
  assert.match($(".desk-verse__mentions").textContent, /Romans 8:28/);
  // Its Greek, each word a link into Study at that word of John 4:1.
  const word = await until(() => $(".desk-verse__greek-text a.desk-verse__gw"), "John 4:1's Greek");
  assert.equal(word.textContent, "Ὡς");
  assert.equal(word.getAttribute("href"), "/study/?place=john-4:1&greek=1.1");

  // Without a chapter, the page's own, as before.
  panel.showVerse(36);
  await until(() => heading() === "John 3:36", "the page's own chapter");
  await until(() => $(".desk-verse__greek-text a.desk-verse__gw")?.getAttribute("href")?.startsWith("/study/?place=john-3:36&"), "John 3:36's Greek");
  // A record names its chapter by `bookKey`, and a chapter may come as a string.
  panel.showVerse(2, { bookKey: "john", chapter: "4" });
  await until(() => heading() === "John 4:2", "John 4:2");
  // A chapter the page doesn't hold leaves the tab where it was.
  panel.showVerse(3, { book: "john", chapter: 9 });
  await settle(30);
  assert.equal(heading(), "John 4:2");
});

test("Previous and Next cross into the chapters read on into, before and after, and stop at the page's first and last verse", async () => {
  panel.showVerse(35);
  await until(() => heading() === "John 3:35", "John 3:35");
  assert.equal(step(-1).getAttribute("aria-label"), "Previous verse, John 2:25");
  step(-1).click();
  await until(() => heading() === "John 2:25", "back into John 2");
  assert.match($("#deskTabpanel-verse .desk-verse__fn-list").textContent, /A note in John 2\./);
  step(-1).click();
  await until(() => heading() === "John 2:24", "John 2:24");
  assert.equal(step(-1).getAttribute("aria-disabled"), "true", "the page's first verse");
  assert.equal(step(-1).getAttribute("aria-label"), "Previous verse");
  step(-1).click();
  await settle(20);
  assert.equal(heading(), "John 2:24");

  panel.showVerse(36);
  await until(() => heading() === "John 3:36", "John 3:36");
  assert.equal(step(1).getAttribute("aria-label"), "Next verse, John 4:1");
  step(1).click();
  await until(() => heading() === "John 4:1", "on into John 4");
  step(1).click();
  await until(() => heading() === "John 4:2", "John 4:2");
  assert.equal(step(1).getAttribute("aria-disabled"), "true", "the page's last verse, for now");

  // The page reads on into John 5: Next goes there.
  document.querySelector(".read-on--after").insertAdjacentHTML("beforeend", readOn(5, [[1, "After this there was a festival."]], []));
  const box = document.querySelector('.read-on__chapter[data-chapter="5"] > .chapter-paragraphs');
  document.dispatchEvent(new CustomEvent("lit:read-on", { detail: { type: "loaded", book: "john", chapter: 5, box } }));
  assert.equal(step(1).getAttribute("aria-disabled"), "false");
  assert.equal(step(1).getAttribute("aria-label"), "Next verse, John 5:1");
  step(1).click();
  await until(() => heading() === "John 5:1", "on into John 5");
  assert.equal($(".desk-verse__text").textContent, "After this there was a festival.");
  // A step is a pick: reading on moves nothing.
  assert.equal(verseLock().getAttribute("aria-pressed"), "false");
  readerAt(3, 35);
  await settle(30);
  assert.equal(heading(), "John 5:1");
});

test("Go deeper's This chapter for a chapter read on into opens This verse in that chapter, at its rows", async () => {
  panel.showVerse(35);
  await until(() => heading() === "John 3:35", "John 3:35");
  tabButton("mine").click();
  document.dispatchEvent(new CustomEvent(COMMAND_EVENT, { detail: { id: "show-this-chapter", book: "john", chapter: 4 } }));
  const part = await until(() => $("#deskTabpanel-verse .desk-chapter"), "This chapter");
  assert.equal(tabButton("verse").getAttribute("aria-selected"), "true");
  await until(() => heading() === "John 4:1", "the verse being read in John 4");
  assert.equal(part.querySelector(".desk-chapter__open").textContent, "John 4");
  assert.equal(part.querySelector(".desk-chapter__rows a").textContent, "Samaria");
  assert.equal(activeIs((a) => a.classList.contains("desk-verse__subhead") && part.contains(a)), true, "focus on its heading");

  // The part follows the tab's chapter: a step back into John 3 brings its rows.
  step(-1).click();
  await until(() => heading() === "John 3:36", "back into John 3");
  await until(() => $("#deskTabpanel-verse .desk-chapter__open")?.textContent === "John 3", "John 3's rows");
  assert.equal($$("#deskTabpanel-verse .desk-chapter").length, 1, "one part");
  assert.equal($("#deskTabpanel-verse .desk-chapter__rows a").textContent, "Cosmos");
});

test("See in footnotes → opens Footnotes at its note, in its own chapter, only where the page's list is out of the flow", async () => {
  tabButton("mine").click();
  place(3);
  await settle(20);
  const note = document.getElementById("john-4-fn-b");
  const home = (id, chapter) => {
    const e = new CustomEvent("lit:footnote-home", { cancelable: true, detail: { id, book: "john", chapter } });
    document.dispatchEvent(e);
    return e.defaultPrevented;
  };
  try {
    // Where the list is on the page, the shared code goes to it: nothing here answers.
    note.getClientRects = () => [{ top: 0, height: 20 }];
    assert.equal(home("john-4-fn-b", 4), false);
    assert.equal(tabButton("mine").getAttribute("aria-selected"), "true", "the Notebook's tab stays");
    assert.equal(home("john-4-fn-z", 4), false, "nor for a note the page doesn't hold");

    // Where the Notebook runs, the list leaves the flow (reading-page.css, WB-18): no boxes.
    note.getClientRects = () => [];
    assert.equal(home("john-4-fn-b", 4), true, "answered");
    assert.equal(tabButton("footnotes").getAttribute("aria-selected"), "true", "on the Footnotes tab");
    assert.equal($(".desk-fns__title").textContent, "Footnotes on John 4", "John 4's, with John 3 in view");
    const shown = $('#deskTabpanel-footnotes li[data-fn="john-4-fn-b"]');
    assert.ok(shown, "the note is in the tab");
    assert.equal(shown.classList.contains("desk-fns__item--current"), true, "marked");
    assert.equal(activeIs((a) => a.dataset.fn === "john-4-fn-b"), true, "with focus on it");
  } finally {
    delete note.getClientRects;
  }
  // It stays there as the reader reads on: its lock, on the heading's line, is closed to begin with (E269).
  assert.ok(fnsLock(), "the lock ends the heading's line");
  assert.deepEqual([fnsLock().getAttribute("aria-pressed"), fnsLock().textContent], ["false", "Follow"]);
  place(3);
  readerAt(3, 35);
  await settle(30);
  assert.equal($(".desk-fns__title").textContent, "Footnotes on John 4", "it stays");
  // Opened, it moves nothing at once, then follows the reader's next move.
  fnsLock().click();
  assert.equal(fnsLock().getAttribute("aria-pressed"), "true");
  await settle(30);
  assert.equal($(".desk-fns__title").textContent, "Footnotes on John 4", "not at once");
  readerAt(3, 35);
  await until(() => $(".desk-fns__title").textContent === "Footnotes on John 3", "John 3, being read");
  assert.equal($('#deskTabpanel-footnotes li[data-fn="fn-a"]')?.classList.contains("desk-fns__item--current"), true, "its verse's note marked");
  readerAt(4, 1);
  await until(() => $(".desk-fns__title").textContent === "Footnotes on John 4", "John 4, being read");
  // Closed again, it stays.
  fnsLock().click();
  readerAt(3, 35);
  await settle(30);
  assert.equal($(".desk-fns__title").textContent, "Footnotes on John 4");
});

test("a footnote's Pin (lit:footnote-actions) neither redraws nor scrolls the Footnotes tab (BS-16)", async () => {
  tabButton("footnotes").click();
  await until(() => $(".desk-fns__title")?.textContent === "Footnotes on John 4", "John 4's footnotes, where it was left");
  const list = $("#deskTabpanel-footnotes ol.desk-fns__list");
  list.dataset.stamp = "kept";
  const body = document.getElementById("deskTabpanel-footnotes");
  body.scrollTop = 7;
  const marked = () => $$("#deskTabpanel-footnotes .desk-fns__item").map((li) => li.classList.contains("desk-fns__item--current")).join();
  const before = marked();

  // The popover a footnote letter opens, as chapter-tools.js offers it: the
  // page's own chapter's, then one read on into.
  for (const [id, chapter, letter] of [["fn-a", 3, "fnref-a"], ["fn-a", 4, "john-4-fnref-a"]]) {
    const popover = document.createElement("div");
    popover.innerHTML = '<p class="lit-panel__jump"><a href="#">See in footnotes</a></p>';
    document.body.append(popover);
    document.dispatchEvent(
      new CustomEvent("lit:footnote-actions", { detail: { panel: popover, note: { id }, ref: document.getElementById(letter), book: "john", chapter } }),
    );
    await settle(30);
    assert.equal(popover.querySelector("button[data-desk-pin]")?.dataset.deskPinChapter, String(chapter), "the popover has its Pin");
    popover.remove();
  }
  assert.equal(list.isConnected && $("#deskTabpanel-footnotes ol.desk-fns__list")?.dataset.stamp === "kept", true, "the same list, not redrawn");
  assert.equal(body.scrollTop, 7, "not scrolled");
  assert.equal(marked(), before, "no note marked or unmarked");
  assert.equal(tabButton("footnotes").getAttribute("aria-selected"), "true");
});

test("a footnote letter pressed while Footnotes shows moves it to the note, with focus left on the footnote; behind another tab, nothing moves (E269)", async () => {
  const open = (id, chapter) => document.dispatchEvent(new CustomEvent("lit:footnote-open", { detail: { id, book: "john", chapter } }));
  // Out of the flow, as the Notebook makes the page's lists (reading-page.css, WB-18).
  const notes = ["fn-a", "john-2-fn-a"].map((id) => document.getElementById(id));
  for (const li of notes) li.getClientRects = () => [];
  try {
    tabButton("footnotes").click();
    await until(() => $(".desk-fns__title")?.textContent === "Footnotes on John 4", "John 4's footnotes");
    const letter = document.getElementById("fnref-a");
    letter.tabIndex = -1;
    letter.focus();
    open("fn-a", 3);
    await until(() => $(".desk-fns__title").textContent === "Footnotes on John 3", "the letter's chapter");
    assert.equal($('#deskTabpanel-footnotes li[data-fn="fn-a"]').classList.contains("desk-fns__item--current"), true, "its note marked");
    assert.equal(document.activeElement === letter, true, "focus stays where it was");
    // Behind another tab, it stays.
    tabButton("mine").click();
    open("john-2-fn-a", 2);
    await settle(30);
    tabButton("footnotes").click();
    await settle(30);
    assert.equal($(".desk-fns__title").textContent, "Footnotes on John 3");
  } finally {
    for (const li of notes) delete li.getClientRects;
  }
});
