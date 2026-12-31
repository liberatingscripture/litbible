// Pin on a chapter read on into (Featherboa's Phase 5): a chapter's page reads
// on into the chapters around it (read-on.js), each with its own Footnotes
// list and every id prefixed (`john-4-fn-a`). Each list's notes get their Pin
// as the chapter comes (`lit:read-on`, type "loaded"), and the ones on the page
// when the pins start get theirs then: a button named by the note's id on its
// chapter's own page (`fn-a`), in that chapter, read off the page's list
// rather than fetched. Pinning, unpinning, and a reload show the right state,
// Notes lists the pin, and its link finds the note in its own list.
//
// One page for the whole file, in order: page.js reads whether the page reads
// on once, as it loads.

import { test } from "node:test";
import assert from "node:assert/strict";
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

// Nothing is served: a chapter the page holds is read off the page.
const fetched = [];
globalThis.fetch = async (url) => {
  fetched.push(String(url));
  return { ok: false, status: 404, json: async () => ({}), text: async () => "" };
};

let n = 0;
const ctx = () => ({ client: "web/test", contentVersion: "v1", now: new Date(Date.now() - 60_000 + n * 10).toISOString() });
const make = (kind, fields) => createRecord(kind, fields, { ...ctx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });

/** A chapter read on into, as read-on.js builds it: every id prefixed. */
function readOn(chapter, verses, notes) {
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
  return `<article class="read-on__chapter" data-book="john" data-chapter="${chapter}" aria-labelledby="${p}heading">
      <div class="chapter-head"><h2 class="chapter-head__title read-on__heading" id="${p}heading">John ${chapter}</h2></div>
      <div class="chapter-paragraphs"><div class="p">${spans}</div></div>
      <section class="footnotes-wrap" aria-labelledby="${p}footnotes-title"><h2 id="${p}footnotes-title">Footnotes</h2><ol class="footnotes">${items}</ol></section>
    </article>`;
}
const john5 = () =>
  readOn(5, [[1, "After this there was a festival.", "a"], [2, "There is a pool by the Sheep Gate.", "b"]], [["a", "A note in John 5."], ["b", "Another note in John 5."]]);

resetDom("http://localhost/john-3/");
localStorage.clear();
sessionStorage.clear();
document.body.innerHTML = `
  <main id="main"><div class="scripture-layout scripture-layout--scripture"><div class="scripture-main">
    <h1 id="chapter-title">John 3</h1>
    <article class="chapter" data-last-read-book="john" data-last-read-chapter="3">
      <div class="chapter-paragraphs"><div class="p">
        <span data-verse="16"><sup class="vn" id="v16" tabindex="-1">16</sup>For God so loved the world.<sup class="fn-ref"><a href="#fn-a" id="fnref-a">a</a></sup></span>
        <span data-verse="17"><sup class="vn" id="v17" tabindex="-1">17</sup>God did not send the Child to judge.<sup class="fn-ref"><a href="#fn-b" id="fnref-b">b</a></sup></span>
      </div></div>
      <script type="application/json" id="read-on-data">{}</script>
      <section class="footnotes-wrap" aria-labelledby="footnotes-title"><h2 id="footnotes-title">Footnotes</h2><ol class="footnotes">
        <li id="fn-a"><div class="fn-body"><a href="#fnref-a" class="footnote-backlink">a</a> <span>The world, here the whole of it.</span></div></li>
        <li id="fn-b"><div class="fn-body"><a href="#fnref-b" class="footnote-backlink">b</a> <span>Or condemn.</span></div></li>
      </ol></section>
    </article>
    <div class="read-on read-on--after">${readOn(4, [[1, "Jesus learned of it.", "a"]], [["a", "A note in John 4."]])}</div>
  </div></div></main>`;

const { openStore } = await import("../src/scripts/desk/store.js");
const { createPanel } = await import("../src/scripts/desk/panel.js");
const pins = await import("../src/scripts/desk/pins.js");

const store = await openStore({ ctx });
// Something kept elsewhere, so Notes has a notebook to count.
await store.save(make("note", { bookKey: "romans", chapter: 8, verse: 28, body: "All things.", marker: "note" }));
// The shell starts the pins before the panel (shell.js).
assert.ok(pins.initPins({ store, ctx }));
const panel = createPanel({ store, ctx });
pins.setFootnoteHome(panel.showFootnote);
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
/** The Pin under a note of the page's lists, by the note's id on the page. */
const pinOf = (id) => document.getElementById(id)?.querySelector(":scope > .desk-fn-pills > button[data-desk-pin]") ?? null;
const pinsIn = async (chapter) => (await store.byChapter("john", chapter)).filter((r) => r.kind === "footnotePin");
const place = (chapter) => document.dispatchEvent(new CustomEvent("lit:read-on", { detail: { type: "place", book: "john", chapter } }));
function loaded(chapter) {
  const box = document.querySelector(`.read-on__chapter[data-chapter="${chapter}"] > .chapter-paragraphs`);
  document.dispatchEvent(new CustomEvent("lit:read-on", { detail: { type: "loaded", book: "john", chapter, box } }));
}

test("the page's own list, and a chapter read on into already on the page, get a Pin on each note in its own chapter", async () => {
  const own = pinOf("fn-a");
  assert.equal(own?.dataset.deskPin, "fn-a");
  assert.equal(own?.dataset.deskPinChapter, "3");
  const four = pinOf("john-4-fn-a");
  assert.ok(four, "John 4's note has its Pin");
  assert.equal(four.dataset.deskPin, "fn-a", "named as on John 4's own page");
  assert.equal(four.dataset.deskPinBook, "john");
  assert.equal(four.dataset.deskPinChapter, "4", "in John 4, not the page's chapter");
  assert.equal(four.getAttribute("aria-label"), "Save footnote a");
  for (const id of ["fn-a", "john-4-fn-a"]) {
    const li = document.getElementById(id);
    assert.equal(li.classList.contains("desk-fn"), true);
    assert.equal(li.closest("ol").hasAttribute("data-desk-fn-pills-init"), true, `${id}'s list places its pills`);
  }
});

test("a chapter that comes as the page reads on gets its Pins once", async () => {
  document.querySelector(".read-on--after").insertAdjacentHTML("beforeend", john5());
  loaded(5);
  for (const fn of ["a", "b"]) {
    const pin = pinOf(`john-5-fn-${fn}`);
    assert.equal(pin?.dataset.deskPin, `fn-${fn}`);
    assert.equal(pin?.dataset.deskPinChapter, "5");
  }
  assert.equal(document.querySelector('.read-on__chapter[data-chapter="5"] ol.footnotes').hasAttribute("data-desk-fn-pills-init"), true);
  // Told again (another chapter's arrival, a retry), it adds nothing.
  loaded(5);
  loaded(4);
  for (const id of ["john-5-fn-a", "john-5-fn-b", "john-4-fn-a", "fn-a"]) {
    assert.equal(document.getElementById(id).querySelectorAll(".desk-fn-pills").length, 1, id);
  }
});

/** A footnote's Save opens its Save window (E324's part C); press the window's `which` button. */
async function pressInWindow(pin, which) {
  pin.click();
  const button = await until(() => document.querySelector(`.desk-saved-form .desk-editor__${which}`), `the Save window's ${which}`);
  button.click();
}

test("pinning there keeps the pin in that chapter, Notes lists it, and unpinning and a reload show the right state", async () => {
  const pin = pinOf("john-5-fn-b");
  await until(() => pin.getAttribute("aria-pressed") === "false", "the button's state");
  assert.equal(pin.dataset.tip, "Save footnote b…");
  assert.equal(pin.getAttribute("aria-haspopup"), "dialog", "a press opens the Save window");
  await pressInWindow(pin, "save");
  await until(() => pin.getAttribute("aria-pressed") === "true", "pinned");
  assert.equal(pin.dataset.tip, "Edit saved footnote b…", "its tooltip says what a press does (Q438)");
  assert.equal(pin.getAttribute("aria-label"), "Save footnote b", "its name stays, since aria-pressed is its state");
  const [record, ...more] = await pinsIn(5);
  assert.equal(more.length, 0);
  assert.equal(record.verse, 2);
  assert.equal(record.footnote, "Another note in John 5.");
  assert.equal((await pinsIn(3)).length, 0, "not the page's chapter");
  assert.equal(pinOf("fn-b").getAttribute("aria-pressed"), "false", "John 3's b is another note");
  assert.equal(pinOf("john-5-fn-a").getAttribute("aria-pressed"), "false");
  assert.equal(fetched.some((u) => /john-5/.test(u)), false, "read off the page, not fetched");

  // Notes, following the chapter in view, lists it.
  place(5);
  const row = await until(() => $$("#deskTabpanel-mine .desk-item--pin")[0], "Notes lists the pin");
  assert.match(row.textContent, /Another note in John 5\./);
  assert.match(row.textContent, /John 5:2/);

  await pressInWindow(pin, "delete");
  await until(() => pin.getAttribute("aria-pressed") === "false", "unpinned");
  assert.equal(pin.dataset.tip, "Save footnote b…");
  assert.equal((await pinsIn(5)).length, 0);
  await until(() => $$("#deskTabpanel-mine .desk-item--pin").length === 0, "Notes lets it go");

  // Pinned again, then the page reloaded: the chapter comes afresh and its
  // buttons read the notebook.
  await pressInWindow(pin, "save");
  await until(() => pin.getAttribute("aria-pressed") === "true", "pinned again");
  document.querySelector('.read-on__chapter[data-chapter="5"]').remove();
  await pins.refreshPins();
  document.querySelector(".read-on--after").insertAdjacentHTML("beforeend", john5());
  loaded(5);
  const fresh = pinOf("john-5-fn-b");
  assert.equal(pin.isConnected, false);
  assert.equal(fresh?.isConnected, true, "a new button");
  await until(() => fresh.getAttribute("aria-pressed") === "true", "pinned after the reload");
  assert.equal(pinOf("john-5-fn-a").getAttribute("aria-pressed"), "false");
  await until(() => $$("#deskTabpanel-mine .desk-item--pin").length === 1, "Notes lists it again");
});

test("This verse's Pin on that verse is the same pin", async () => {
  panel.showVerse(2, { book: "john", chapter: 5 });
  const pin = await until(() => $('#deskTabpanel-verse .desk-verse__fn button[data-desk-pin="fn-b"]'), "This verse's Pin");
  assert.equal(pin.dataset.deskPinChapter, "5");
  await until(() => pin.getAttribute("aria-pressed") === "true", "pinned there too");
  tabButton("mine").click();
});

test("a pin of a chapter read on into is shown in its own list, keeping the address, or in Footnotes where the list is out of the flow", async () => {
  const [record] = await pinsIn(5);
  assert.equal(pins.canRevealFootnote(record), true);
  const li = document.getElementById("john-5-fn-b");
  const address = window.location.href;
  try {
    li.getClientRects = () => [{ top: 0, height: 20 }];
    assert.equal(pins.revealFootnote(record), true);
    assert.equal(activeIs((a) => a.id === "john-5-fn-b"), true, "focus on the note in its list");
    assert.equal(window.location.href, address, "no prefixed id in the address");
    assert.equal(tabButton("mine").getAttribute("aria-selected"), "true");

    li.getClientRects = () => [];
    assert.equal(pins.revealFootnote(record), true);
    assert.equal(tabButton("footnotes").getAttribute("aria-selected"), "true", "the Footnotes tab");
    assert.equal($(".desk-fns__title").textContent, "Footnotes on John 5");
    assert.equal(activeIs((a) => a.dataset.fn === "john-5-fn-b"), true, "with focus on the note");
  } finally {
    delete li.getClientRects;
  }
  // A chapter the page doesn't hold has nothing to show.
  const away = make("footnotePin", { bookKey: "john", chapter: 9, verse: 1, endVerse: 1, footnote: "Elsewhere." });
  assert.equal(pins.canRevealFootnote(away), false);
});
