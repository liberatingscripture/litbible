// The Notebook panel on a chapter's page, driven over the real notebook store
// (Featherboa's Phase 5; SITE-FEATHERBOA.md, "The Notebook panel"): its three
// tabs, its title menu, Notes' head and empty state, the Footnotes tab, Notes
// following the chapter in view as the page reads on and Footnotes staying
// put (E269), Go deeper's "This chapter," Start here, the foot line, and the
// margin giving its notes to the panel while it shows (BS-15).
//
// One page and one panel for the whole file, in order: page.js reads whether
// the page reads on once, as it loads.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createRecord } from "../src/lib/desk-records.mjs";
import { FEEDBACK_HREF, FEEDBACK_LABEL, HELP_HREF } from "../src/lib/desk-first-use.mjs";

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

let n = 0;
const ctx = () => ({ client: "web/test", contentVersion: "v1", now: new Date(Date.now() - 60_000 + n * 10).toISOString() });
const make = (kind, fields) => createRecord(kind, fields, { ...ctx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });

resetDom("http://localhost/john-3/");
localStorage.clear();
sessionStorage.clear();
document.body.innerHTML = `
  <a class="skip-link" href="#main">Skip to content</a>
  <button type="button" data-desk-toggle aria-expanded="false">Notebook</button>
  <main id="main"><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
    <h1 id="chapter-title">John 3</h1>
    <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
      <div class="chapter-paragraphs"><div class="p">
        <span data-verse="16"><sup class="vn" id="v16" tabindex="-1">16</sup>For God so loved the world.<sup class="fn-ref"><a href="#fn-a" id="fnref-a">a</a></sup></span>
        <span data-verse="17"><sup class="vn" id="v17" tabindex="-1">17</sup>God did not send the Son to judge.<sup class="fn-ref"><a href="#fn-b" id="fnref-b">b</a></sup></span>
      </div></div>
      <section class="go-deeper" aria-labelledby="go-deeper-title"><h2 id="go-deeper-title">Go deeper</h2>
        <div class="go-deeper__rows"><a class="go-deeper__row" href="/glossary/#cosmos">Cosmos</a></div></section>
      <section class="footnotes-wrap"><ol class="footnotes">
        <li id="fn-a"><div class="fn-body"><a href="#fnref-a" class="footnote-backlink">a</a> <span>The world, here the whole of it.</span></div></li>
        <li id="fn-b"><div class="fn-body"><a href="#fnref-b" class="footnote-backlink">b</a> <span>Or condemn.</span></div></li>
      </ol></section>
    </article>
    <script type="application/json" id="read-on-data">{}</script>
    <article class="read-on__chapter" data-book="john" data-chapter="4" aria-labelledby="john-4-heading">
      <div class="read-on__head"><h2 id="john-4-heading">John 4</h2></div>
      <div class="chapter-paragraphs"><div class="p">
        <span data-verse="1"><sup class="vn" id="john-4-v1" tabindex="-1">1</sup>Jesus learned of it.<sup class="fn-ref"><a href="#john-4-fn-a">a</a></sup></span>
      </div></div>
      <section class="footnotes-wrap"><ol class="footnotes">
        <li id="john-4-fn-a"><div class="fn-body"><a class="footnote-backlink" href="#john-4-fnref-a">a</a> <span>A note in John 4.</span></div></li>
      </ol></section>
    </article>
  </div></div></main>`;

const { openStore } = await import("../src/scripts/desk/store.js");
const { createPanel } = await import("../src/scripts/desk/panel.js");
const { initCommands } = await import("../src/scripts/desk/commands.js");
const { COMMAND_EVENT } = await import("../src/scripts/desk/first-use.js");

const store = await openStore({ ctx });
// Something kept elsewhere, so the notebook holds a record and John 3 none.
await store.save(make("note", { bookKey: "romans", chapter: 8, verse: 28, body: "All things.", marker: "note" }));

// The shell starts the pins before the panel (shell.js), so a footnote's Pin can be drawn.
const { initPins } = await import("../src/scripts/desk/pins.js");
initPins({ store, ctx });

const printed = [];
const panel = createPanel({
  store,
  ctx,
  printRoom: { can: () => true, print: async () => printed.push("room") },
  printNotes: { can: () => true, print: async () => printed.push("notes") },
});
initCommands({ panel });
// happy-dom has no layout, so the rail may start it floating and folded:
// expand it, as a reader would.
panel.restore({ ...panel.snapshot(), hidden: false, collapsed: false });
await settle(30);

const root = document.documentElement;
const el = document.getElementById("deskPanel");
const $ = (s) => el.querySelector(s);
const $$ = (s) => Array.from(el.querySelectorAll(s));
const tabButton = (id) => $(`[role="tab"][data-tab="${id}"]`);
const activeIs = (pred) => Boolean(document.activeElement && pred(document.activeElement));
const key = (target, k) => target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
async function until(fn, what, tries = 100) {
  for (let i = 0; i < tries; i++) {
    const v = fn();
    if (v) return v;
    await settle(10);
  }
  assert.fail(`timed out waiting for ${what}`);
}
/** The tour asks, every way in, by one event (requestTour). */
function tourAsks() {
  const asked = [];
  const on = (e) => e.detail?.id === "tour" && asked.push(e.detail);
  document.addEventListener(COMMAND_EVENT, on);
  return { asked, stop: () => document.removeEventListener(COMMAND_EVENT, on) };
}

test("a chapter's Notebook has three tabs, its Notebook tab first, and the arrow keys move among them", async () => {
  assert.equal(panel.isOpen(), true, "the panel shows");
  assert.deepEqual($$('[role="tab"]').map((b) => b.textContent), ["Notebook", "Footnotes", "This verse"]);
  assert.equal($$('[role="tab"]').every((b) => b.classList.contains("kit-tab")), true, "the kit's tabs");
  assert.equal(tabButton("mine").getAttribute("aria-selected"), "true");
  tabButton("mine").focus();
  key(tabButton("mine"), "ArrowRight");
  assert.equal(tabButton("footnotes").getAttribute("aria-selected"), "true");
  assert.equal(activeIs((a) => a.dataset.tab === "footnotes"), true, "focus moved with the choice");
  key(tabButton("footnotes"), "End");
  assert.equal(tabButton("verse").getAttribute("aria-selected"), "true");
  key(tabButton("verse"), "ArrowRight");
  assert.equal(tabButton("mine").getAttribute("aria-selected"), "true", "the row wraps");
  assert.equal(document.getElementById("deskTabpanel-mine").hidden, false);
  assert.equal(document.getElementById("deskTabpanel-footnotes").hidden, true);
});

test("the Notebook tab heads its list with the chapter in view and a link to the whole Notebook", async () => {
  await until(() => $(".desk-mine__all") && !$(".desk-mine__all").hidden, "the notebook link");
  assert.equal($(".desk-mine__chapter").textContent, "John 3");
  assert.match($(".desk-mine__title").textContent, /^This chapter/);
  assert.equal($(".desk-mine__all").textContent, "1 in the Notebook");
  assert.equal($(".desk-mine__all").getAttribute("href"), "/study/?notebook");
});

test("a chapter holding nothing says so in one sentence, with Show me how, which asks for the tour", async () => {
  const empty = await until(() => $$("#deskTabpanel-mine .desk-panel__empty").find((p) => !p.hidden), "the empty line");
  // "Nothing kept," since the tab holds more than notes (BVJ, 2026-12-01, Q418).
  assert.equal(empty.textContent, "Nothing kept in John 3 yet. Press a verse number or select any words, then choose Note, Highlight, or Bookmark.");
  const how = $(".desk-mine__how");
  assert.equal(how.hidden, false);
  assert.equal(how.textContent, "Show me how");
  assert.equal(how.classList.contains("kit-btn") && how.classList.contains("kit-btn--tinted"), true);
  const tour = tourAsks();
  how.click();
  tour.stop();
  assert.equal(tour.asked.length, 1, "Show me how asks for the tour");
});

test("Notes follows the chapter in view as the page reads on, and Footnotes stays where it is (E269)", async () => {
  await store.save(make("note", { bookKey: "john", chapter: 4, verse: 1, body: "At the well.", marker: "note" }));
  document.dispatchEvent(new CustomEvent("lit:read-on", { detail: { type: "place", book: "john", chapter: 4 } }));
  await until(() => $(".desk-mine__chapter").textContent === "John 4", "Notes to follow");
  await until(() => $$("#deskTabpanel-mine .desk-list .desk-item").length === 1, "John 4's note");
  assert.match($("#deskTabpanel-mine .desk-list").textContent, /At the well./);
  await until(() => $(".desk-mine__all").textContent === "All 2 in the Notebook", "the count");
  assert.equal($(".desk-mine__how").hidden, true, "no Show me how under a chapter that holds something");

  // Footnotes first showed John 3 (the first test's arrow keys), and reading
  // on into John 4 leaves it there (BVJ, 2026-12-07).
  tabButton("footnotes").click();
  const notes = await until(() => {
    const li = $$("#deskTabpanel-footnotes .desk-fns__item");
    return li.length ? li : null;
  }, "the tab's footnotes");
  assert.deepEqual(notes.map((li) => li.querySelector(".desk-fns__label").textContent), ["a", "b"], "still John 3's");
  assert.deepEqual(notes.map((li) => li.querySelector(".desk-fns__verse").textContent), ["Verse 16", "Verse 17"]);
  assert.match(notes[0].querySelector(".desk-fns__body").textContent, /The world, here the whole of it./, "each note whole");
  assert.equal(notes[0].querySelector(".desk-fns__body .footnote-backlink"), null, "without the page's way back");
  assert.ok(notes[0].querySelector("button[data-desk-pin]"), "with its Pin");
  const lock = $("#deskTabpanel-footnotes .desk-fns__head .desk-follow");
  assert.ok(lock, "its lock ends the heading's line");
  assert.equal(lock.getAttribute("aria-pressed"), "false", "closed to begin with");
  notes[0].querySelector(".desk-fns__verse").click();
  assert.equal(activeIs((a) => a.id === "v16"), true, "Verse 16 takes the reader to the verse");

  // A letter in John 4 pressed while the tab shows moves it there, and the
  // page reading back into John 3 leaves it on John 4. Where the Notebook
  // runs, the page's list is out of the flow: no boxes.
  const pageNote = document.getElementById("john-4-fn-a");
  pageNote.getClientRects = () => [];
  document.dispatchEvent(new CustomEvent("lit:footnote-open", { detail: { id: "john-4-fn-a", book: "john", chapter: 4 } }));
  const moved = await until(() => {
    const li = $$("#deskTabpanel-footnotes .desk-fns__item");
    return li.length === 1 ? li : null;
  }, "John 4's footnote");
  assert.match(moved[0].textContent, /A note in John 4./);
  assert.equal(moved[0].querySelector(".desk-fns__verse").textContent, "Verse 1");
  document.dispatchEvent(new CustomEvent("lit:read-on", { detail: { type: "place", book: "john", chapter: 3 } }));
  await until(() => $(".desk-mine__chapter").textContent === "John 3", "Notes to follow back");
  await settle(30);
  assert.equal($$("#deskTabpanel-footnotes .desk-fns__item").length, 1, "Footnotes stays on John 4");
  delete pageNote.getClientRects;
  tabButton("mine").click();
});

test("a pinned footnote's link shows its note in the Footnotes tab where the page's list is out of sight", async () => {
  const { revealFootnote, setFootnoteHome } = await import("../src/scripts/desk/pins.js");
  // The shell names the tab as the note's place once the panel is up (shell.js).
  setFootnoteHome(panel.showFootnote);
  const pin = make("footnotePin", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, footnote: "The world, here the whole of it." });
  const pageNote = document.getElementById("fn-a");
  try {
    // Where the Notebook runs, the list leaves the flow (reading-page.css, WB-18): no boxes.
    pageNote.getClientRects = () => [];
    assert.equal(revealFootnote(pin), true, "it was shown");
    assert.equal(tabButton("footnotes").getAttribute("aria-selected"), "true", "on the Footnotes tab");
    const shown = $('#deskTabpanel-footnotes li[data-fn="fn-a"]');
    assert.ok(shown, "the note is in the tab");
    assert.equal(shown.classList.contains("desk-fns__item--current"), true, "marked");
    assert.equal(activeIs((a) => a.dataset.fn === "fn-a"), true, "with focus on it");

    // Where the list is on the page, the link goes to the page's note, as before.
    tabButton("mine").click();
    pageNote.getClientRects = () => [{ top: 0, height: 20 }];
    assert.equal(revealFootnote(pin), true);
    assert.equal(tabButton("mine").getAttribute("aria-selected"), "true", "the Notebook's tab stays");
    assert.equal(activeIs((a) => a.id === "fn-a"), true, "focus on the page's note");
  } finally {
    delete pageNote.getClientRects;
    setFootnoteHome(null);
  }
});

test("a footnote's card takes Study's Pin at its header's right, just before the × (BDR, 2026-12-01, E235)", async () => {
  const { footnotePanel } = await import("../src/scripts/panel-pieces.js");
  const body = document.createElement("div");
  body.className = "fn-body";
  body.textContent = "The world, here the whole of it.";
  const card = footnotePanel({ letter: "a", word: "world", ref: "John 3:16", body });
  document.body.append(card);
  try {
    document.dispatchEvent(
      new CustomEvent("lit:footnote-actions", { detail: { panel: card, note: document.getElementById("fn-a"), ref: document.getElementById("fnref-a") } }),
    );
    await settle(30);
    const parts = [...card.querySelector(".lit-panel__header").children];
    const pinAt = parts.findIndex((n) => n.matches("button[data-desk-pin]"));
    assert.ok(pinAt > 0, "in the header, after the letter and the names");
    assert.equal(parts.findIndex((n) => n.classList.contains("lit-panel__close")), pinAt + 1, "just before the ×");
    assert.equal(parts[pinAt].getAttribute("aria-label"), "Save footnote a");
    assert.equal(card.querySelectorAll("button[data-desk-pin]").length, 1, "and nowhere else in the card");
  } finally {
    card.remove();
  }
});

test("a pinned footnote's row is its card cut short, and its Pin, pressed, unpins it (BDR, 2026-12-01, E236)", async () => {
  // Pinned from the Footnotes tab, as a reader would.
  tabButton("footnotes").click();
  const pinIt = await until(() => $('#deskTabpanel-footnotes li[data-fn="fn-a"] button[data-desk-pin]'), "footnote a's Pin");
  const pinned = async () => (await store.all()).some((r) => r.kind === "footnotePin");
  // Its Save opens the Save window, whose Save saves it (E324's part C).
  pinIt.click();
  (await until(() => document.querySelector(".desk-saved-form .desk-editor__save"), "the footnote's Save window")).click();
  for (let i = 0; i < 100 && !(await pinned()); i++) await settle(10);
  assert.equal(await pinned(), true, "the pin kept");
  tabButton("mine").click();
  const row = await until(() => $("#deskTabpanel-mine .desk-mine__pin-list .desk-item--pin"), "the pinned footnote's row");
  // One line: the letter in its box, the reference, and the Pin, pressed.
  const head = row.querySelector(".desk-item__pin-head");
  assert.deepEqual([...head.children].map((n) => n.className.split(" ")[0]), ["lit-fn-letter", "desk-item__ref", "desk-pin"]);
  assert.equal(head.querySelector(".lit-fn-letter").textContent, "a", "the letter, read from the page");
  assert.equal(head.querySelector(".desk-item__ref").textContent, "John 3:16");
  const button = head.querySelector(".desk-item__unpin");
  assert.equal(button.getAttribute("aria-pressed"), "true", "the thumbtack filled, as a pinned footnote's Pin is");
  assert.equal(button.getAttribute("aria-label"), "Save footnote a on John 3:16");
  assert.equal(button.dataset.tip, "Unsave", "its tooltip says what a press does");
  // Nothing says it again: no kind line, no "Unsave" in words, and the count
  // line above the list leaves it to its group's heading.
  assert.equal(row.querySelector(".desk-item__kind"), null);
  assert.equal(/Unsave|Unpin|Pinned footnote|Saved footnote/.test(row.textContent), false);
  assert.equal($("#deskTabpanel-mine .desk-mine__count").hidden, true);
  assert.equal($(".desk-mine__pins-title").textContent, "Saved footnotes");
  assert.match(row.querySelector(".desk-item__pin-text").textContent, /The world, here the whole of it\./);

  button.click();
  for (let i = 0; i < 100 && (await pinned()); i++) await settle(10);
  assert.equal(await pinned(), false, "unpinned");
  await until(() => !$("#deskTabpanel-mine .desk-mine__pin-list .desk-item--pin"), "the row gone");
  assert.equal(await until(() => $(".desk-mine__pins")?.hidden, "the group gone with it"), true);
});

test("floating, while the panel shows the margin draws no notes; folding it gives them back and moves no text", async () => {
  assert.equal(root.hasAttribute("data-desk-shown"), true);
  assert.equal(root.getAttribute("data-desk-panel"), "open");
  $(".desk-panel__collapse").click();
  await settle(20);
  assert.equal(panel.isOpen(), false, "minimized");
  assert.equal(root.hasAttribute("data-desk-shown"), false, "the margin's notes come back");
  assert.equal(root.getAttribute("data-desk-panel"), "open", "still open, as a tab");
  assert.equal(root.hasAttribute("data-desk-expanded"), true, "the column keeps the open notebook's measure (BS-15)");
  panel.restore({ ...panel.snapshot(), hidden: false, collapsed: false });
  await settle(20);
  assert.equal(root.hasAttribute("data-desk-shown"), true);
});

test("the title is the Notebook's menu: its rows in order, the arrows, and Escape back to the title", async () => {
  const title = $(".desk-panel__title-button");
  assert.equal(title.getAttribute("aria-haspopup"), "menu");
  assert.equal(title.getAttribute("aria-expanded"), "false");
  assert.equal(title.textContent.trim(), "Notebook");
  title.click();
  const menu = document.getElementById(title.getAttribute("aria-controls"));
  assert.equal(menu.hidden, false);
  assert.equal(menu.getAttribute("role"), "menu");
  assert.equal(title.getAttribute("aria-expanded"), "true");
  const rows = Array.from(menu.querySelectorAll('[role="menuitem"]'));
  const label = (r) => r.querySelector(".desk-panel__menu-label").firstChild.textContent;
  assert.deepEqual(rows.map(label), ["Print…", "Whole Notebook", "Notebook actions", "Column widths…", "Take the tour", "Help", FEEDBACK_LABEL]);
  assert.equal(rows.every((r) => r.classList.contains("kit-row")), true, "the kit's rows");
  assert.equal(rows[1].getAttribute("href"), "/study/?notebook");
  assert.equal(rows[5].getAttribute("href"), HELP_HREF);
  assert.equal(rows[6].getAttribute("href"), FEEDBACK_HREF);
  assert.equal(rows[6].getAttribute("target"), "_blank");
  assert.equal(rows[6].getAttribute("rel"), "noopener noreferrer");
  assert.match(rows[6].textContent, /opens in a new tab/);
  assert.equal(activeIs((a) => a === rows[0]), true, "focus goes to the first row");
  key(document.activeElement, "ArrowDown");
  assert.equal(activeIs((a) => a === rows[1]), true);
  key(document.activeElement, "End");
  assert.equal(activeIs((a) => a === rows[6]), true);
  key(document.activeElement, "ArrowDown");
  assert.equal(activeIs((a) => a === rows[0]), true, "the rows wrap");
  key(document.activeElement, "ArrowUp");
  assert.equal(activeIs((a) => a === rows[6]), true);
  key(document.activeElement, "Home");
  assert.equal(activeIs((a) => a === rows[0]), true);
  key(document.activeElement, "Escape");
  assert.equal(menu.hidden, true, "Escape closes it");
  assert.equal(activeIs((a) => a === title), true, "and gives focus back to the title");
  assert.equal(panel.isOpen(), true, "the menu's Escape doesn't minimize the Notebook");

  // Column widths… opens the lines' steps under the title (Q436).
  title.click();
  rows[3].click();
  assert.equal(menu.hidden, true);
  const widths = document.querySelector(".desk-line-menu");
  assert.equal(widths.getAttribute("aria-label"), "Column widths");
  assert.ok([...widths.querySelectorAll('[role="menuitem"]')].some((b) => /^Wider Notebook/.test(b.textContent)));
  assert.equal(activeIs((a) => widths.contains(a)), true, "with focus in it");
  key(document.activeElement, "Escape");
  assert.equal(document.querySelectorAll(".desk-line-menu").length, 0);
  assert.equal(activeIs((a) => a === title), true, "Escape gives focus back to the title");
  assert.equal(panel.isOpen(), true);

  title.click();
  const tour = tourAsks();
  rows[4].click();
  tour.stop();
  assert.equal(tour.asked.length, 1, "Take the tour asks for it");
  assert.equal(menu.hidden, true, "and the menu closes");
});

test("Go deeper's This chapter opens This verse at the chapter's rows, with focus on its heading, tinted for a moment (Q332)", async () => {
  document.dispatchEvent(new CustomEvent(COMMAND_EVENT, { detail: { id: "show-this-chapter", book: "john", chapter: 3 } }));
  const part = await until(() => $("#deskTabpanel-verse .desk-chapter"), "This chapter", 300);
  assert.equal(tabButton("verse").getAttribute("aria-selected"), "true");
  assert.equal(document.getElementById("deskTabpanel-verse").hidden, false);
  assert.equal(part.querySelector(".desk-verse__subhead").textContent, "This chapter");
  assert.equal(part.querySelector(".desk-chapter__open").textContent, "John 3");
  assert.equal(part.querySelector(".desk-chapter__rows a").textContent, "Cosmos");
  assert.equal(activeIs((a) => a.classList.contains("desk-verse__subhead") && part.contains(a)), true, "focus on its heading");
  assert.ok(part.classList.contains("desk-chapter--flash"), "the tint starts, as the verse's notes' does (E147)");
  tabButton("mine").click();
});

test("a label's Show only in This verse opens the Notebook tab, narrowed to it by the tab's own Label ▾ (E255)", async () => {
  const advent = await store.save(make("label", { name: "Advent" }));
  const lent = await store.save(make("label", { name: "Lent" }));
  const mark = await store.save(make("savedPassage", { bookKey: "john", chapter: 3, verse: 16, labels: [advent.id] }));
  const other = await store.save(make("savedPassage", { bookKey: "john", chapter: 3, verse: 17, labels: [lent.id] }));
  panel.showVerse(16);
  const chip = await until(() => $("#deskTabpanel-verse .kit-chip"), "the label's chip", 300);
  chip.click();
  const lines = [...document.querySelectorAll("#deskChipMenu [role=menuitem]")];
  assert.deepEqual(lines.map((l) => l.textContent.trim()), ["Show only Advent", "Remove this label"]);
  lines[0].click();
  assert.equal(tabButton("mine").getAttribute("aria-selected"), "true", "the Notebook tab");
  assert.equal(document.getElementById("deskTabpanel-verse").hidden, true);
  const label = await until(() => {
    const b = $('#deskTabpanel-mine [data-filter="labelId"]');
    return b && !b.hidden && b.textContent.trim() === "Advent" ? b : null;
  }, "Label ▾ to say Advent");
  await until(() => document.activeElement === label, "focus on Label ▾");
  const ids = () => $$("#deskTabpanel-mine .desk-list > .desk-item").map((li) => li.dataset.id);
  assert.deepEqual(ids(), [mark.id], "only Advent's");
  label.click();
  const all = [...document.querySelectorAll('[role="menuitemradio"]')].find((l) => l.textContent.startsWith("All labels"));
  all.click();
  await until(() => ids().length === 2, "both saved passages again");
  for (const r of [mark, other, advent, lent]) await store.remove(r.id);
  await settle(30);
});

test("Start here heads the Notebook, and I know my way around takes it away, giving focus to the title", async () => {
  const start = $(".desk-start");
  assert.ok(start, "Start here is drawn");
  assert.equal(start.previousElementSibling?.classList.contains("desk-panel__head"), true, "right under the head");
  assert.equal(start.hidden, false, "until the tour is taken");
  assert.equal(start.querySelector(".desk-start__lead").textContent, "Start here:");
  assert.equal(start.querySelector(".desk-start__take").classList.contains("kit-btn--filled"), true);
  start.querySelector(".desk-start__skip").click();
  assert.equal(start.hidden, true);
  assert.equal(activeIs((a) => a.classList.contains("desk-panel__title-button")), true);
  assert.match(localStorage.getItem("lit-desk-tour") ?? "", /never/, "the choice is kept");
});

test("the foot line sits under every tab and says where the notebook is kept", async () => {
  const foot = $(".desk-panel__foot");
  assert.ok(foot, "the foot line is drawn");
  assert.equal(foot.parentElement === el && !foot.nextElementSibling?.classList.contains("desk-panel__body"), true, "after the tabs' bodies");
  await until(() => $(".desk-panel__foot-text").textContent, "the foot's words");
  assert.equal($(".desk-panel__foot-text").textContent, "Kept in this browser only.");
  const backUp = $(".desk-panel__backup");
  assert.equal(backUp.hidden, false, "the notebook holds something to back up");
  assert.equal(backUp.textContent, "Back up…");
  assert.equal(backUp.localName, "button", "it opens the Back up window");
  assert.equal(foot.hasAttribute("data-due"), false, "nothing is due for a notebook begun a minute ago");
});
