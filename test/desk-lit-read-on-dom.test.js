// Study's LIT tab reads on through its book (Featherboa's Phase 9b2; SD-39):
// src/scripts/desk/lit-pane.js as the host of read-on.js's `readOn`, driven
// in a browser DOM laid out by test/helpers/lit-tab-layout.mjs. The next
// chapter loads below as the reader nears the end, the one before only on a
// scroll up (WB-03), with the line being read held where it was; each chapter
// sits close under a plain heading of its own (WB-15); the passage is told
// only for the reader's own scrolling; a run of drafts is one entry whose line
// opens its Greek beside (WB-29, WB-32), told once the reader stops on it
// (BA64); a chapter that didn't load says so, with Try again; and the book's
// end leads on to the next book in the tab. The Read page's reading on is
// test/featherboa-continuous.test.js's, which this work left unchanged.
//
// Chapter pages are fetched, so `fetch` is stubbed: each request waits until
// the test answers it. chapter-page.js keeps what it fetched for the run, so
// each test reads a book of its own. Never assert.equal two elements
// (happy-dom runs out of memory printing a failure).

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";
import { installLitLayout, VERSE } from "./helpers/lit-tab-layout.mjs";
import { bookKeyToLabel } from "../src/data/books.js";

installLitLayout(window);

const pending = new Map(); // "/john-3" → [answer, ...]
const requested = [];
globalThis.fetch = (url) => {
  const path = String(url).split("?")[0].replace(/\/$/, "");
  requested.push(path);
  return new Promise((resolve) => {
    const [, book, chapter] = /^\/([0-9a-z]+)-(\d+)$/.exec(path) ?? [];
    const verse = (n) => `<span data-verse="${n}"><sup class="vn" id="v${n}">${n}</sup>Words of ${bookKeyToLabel(book)} ${chapter}:${n}. </span>`;
    const html = `<!doctype html><html data-content-version="v1"><body><article class="chapter"><div class="chapter-paragraphs">
      <p id="${book}-${chapter}-p1">${verse(1)}${verse(2)}${verse(3)}</p></div></article></body></html>`;
    const answer = ({ ok = true } = {}) => resolve({ ok, status: ok ? 200 : 500, text: async () => (ok ? html : "") });
    if (!pending.has(path)) pending.set(path, []);
    pending.get(path).push(answer);
  });
};
const answer = (path, options) => pending.get(path)?.splice(0).forEach((fn) => fn(options));
const asked = (path) => Boolean(pending.get(path)?.length);

class FakeResizeObserver {
  observe() {}
  disconnect() {}
  unobserve() {}
}
globalThis.ResizeObserver ??= FakeResizeObserver;
window.ResizeObserver ??= FakeResizeObserver;

const { createLitPane } = await import("../src/scripts/desk/lit-pane.js");

async function until(fn, what) {
  for (let i = 0; i < 200; i++) {
    if (fn()) return;
    await settle(10);
  }
  assert.fail(`timed out waiting for ${what}; requested ${requested.join(", ")}`);
}

let n = 0;
/** A LIT tab opening at `start`, on the page, with what it tells. */
function litTab(start, drafts = {}) {
  const told = [];
  const greek = [];
  const id = `t${++n}`;
  const pane = createLitPane({ paneId: id, start, drafts, onPlace: (p) => told.push(p), onGreek: (p, from) => greek.push({ p, from }) });
  document.body.append(pane.el);
  const $ = (sel) => pane.el.querySelector(sel);
  return {
    pane,
    id,
    told,
    greek,
    $,
    scroller: $(".desk-lit__scroll"),
    field: $(".desk-passage__field"),
    headings: () => [...pane.el.querySelectorAll(".desk-lit__text article .read-on__heading")].map((h) => h.textContent),
    chapter: (key) => $(`.desk-lit__chapter[data-key="${key}"]`),
    done() {
      pane.destroy();
      pane.el.remove();
    },
  };
}

const at = (bookKey, chapter, verse = null) => ({ bookKey, chapter, verse });
const plain = (p) => p && { bookKey: p.bookKey, chapter: p.chapter, verse: p.verse ?? null };

/** The tab scrolls by itself (a scroll the reader didn't make), and answers. */
async function scrollBy(t, y) {
  t.scroller.scrollTop = y;
  t.scroller.dispatchEvent(new window.Event("scroll"));
  await settle(30);
}

/** The reader scrolls the tab: a wheel, then the scroll it makes. */
async function readerScrolls(t, y) {
  t.scroller.dispatchEvent(new window.WheelEvent("wheel", { deltaY: y >= t.scroller.scrollTop ? 120 : -120, bubbles: true }));
  await scrollBy(t, y);
}

const click = (el, init = {}) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }));

test("the next chapter loads below as the reader nears the end, and the one before only on a scroll up, the line being read held (WB-03)", async () => {
  const t = litTab(at("john", 3), { john: [5] });
  await until(() => asked("/john-3"), "John 3");
  answer("/john-3");
  await until(() => asked("/john-4"), "John 4, as the reader nears John 3's end");
  assert.deepEqual(t.headings(), ["John 3"]);
  assert.equal(t.field.value, "John 3", "the bar names where the tab opened");
  answer("/john-4");
  // John 5 is a draft: its entry comes without a fetch, and John 6 is asked for.
  await until(() => asked("/john-6"), "John 6, past the draft");
  assert.deepEqual(t.headings(), ["John 3", "John 4", "John 5"]);
  assert.ok(!requested.includes("/john-5"), "a draft's page is never fetched");
  assert.ok(!requested.includes("/john-2"), "nothing loads above until the reader scrolls up");

  // Each chapter is the page's text, its ids the tab's and the chapter's, set
  // close under a plain heading: no Go deeper and no link (WB-14, WB-15).
  const four = t.chapter("john 4");
  assert.ok(four, "John 4 is a chapter of the tab");
  assert.ok(four.querySelector(`[id="${t.id}-john-4-v1"]`), "its verse numbers' ids carry the tab and the chapter");
  assert.equal(four.querySelector(".read-on__heading").id, `${t.id}-john-4-heading`);
  assert.equal(four.querySelector(".read-on__heading").tagName, "H3");
  assert.equal(four.querySelectorAll(".read-on__heading a, .chapter-head__go").length, 0, "the heading is the chapter's name alone");
  assert.equal(four.dataset.book, "john");
  assert.equal(four.dataset.chapter, "4");

  // A scroll up at the top asks for the chapter before: it comes in above,
  // and the line being read stays where it was.
  const heading3 = () => t.chapter("john 3").querySelector(".read-on__heading");
  const was = heading3().getBoundingClientRect().top;
  t.scroller.dispatchEvent(new window.WheelEvent("wheel", { deltaY: -120, bubbles: true }));
  await until(() => asked("/john-2"), "John 2, on the scroll up");
  answer("/john-2");
  await until(() => t.headings()[0] === "John 2", "John 2 above");
  assert.deepEqual(t.headings(), ["John 2", "John 3", "John 4", "John 5"]);
  assert.ok(t.$(".desk-lit__before").contains(t.chapter("john 2")), "above the chapter the tab opened at");
  assert.equal(heading3().getBoundingClientRect().top, was, "John 3 is where it was in the tab");
  assert.equal(t.scroller.scrollTop, 60 + 3 * VERSE, "the tab scrolled by what came in above");
  t.done();
});

test("the place follows the reader's own scrolling, never the tab's, and a move from elsewhere lands just above the line", async () => {
  const t = litTab(at("romans", 8));
  await until(() => asked("/romans-8"), "Romans 8");
  answer("/romans-8");
  await until(() => asked("/romans-9"), "Romans 9");
  answer("/romans-9");
  await until(() => asked("/romans-10"), "Romans 10");
  assert.deepEqual(t.headings(), ["Romans 8", "Romans 9"]);

  // Romans 8 is 0 to 180 in the tab, Romans 9 180 to 360: its heading, then a
  // verse every 40px. A scroll the reader didn't make tells nothing, so the
  // tabs that follow never chase this one.
  await scrollBy(t, 260);
  assert.equal(t.told.length, 0, "nothing told for the tab's own scroll");
  assert.equal(t.field.value, "Romans 8");

  // The reader's: verse 2 of Romans 9 is at the reading line, 40px down.
  await readerScrolls(t, 260);
  assert.deepEqual(plain(t.told.at(-1)), at("romans", 9, 2));
  assert.equal(t.field.value, "Romans 9:2", "the bar follows the reader");
  await readerScrolls(t, 300);
  assert.deepEqual(plain(t.told.at(-1)), at("romans", 9, 3));
  const count = t.told.length;
  await readerScrolls(t, 301);
  assert.equal(t.told.length, count, "the same verse isn't told again");

  // Sent elsewhere in the book, the tab tells nothing back, and the verse
  // sits just above the reading line.
  await t.pane.goTo(at("romans", 8, 2));
  await settle(20);
  assert.equal(t.told.length, count);
  assert.equal(t.field.value, "Romans 8:2");
  const verse2 = t.chapter("romans 8").querySelector('[data-verse="2"]');
  assert.equal(verse2.getBoundingClientRect().top, 40 - 8, "verse 2 starts 8px above the line");
  t.done();
});

test("a run of drafts is one entry whose line opens its Greek beside (WB-29, WB-32), told once the reader stops on it (BA64)", async () => {
  const t = litTab(at("luke", 22), { luke: [23, 24] });
  await until(() => asked("/luke-22"), "Luke 22");
  answer("/luke-22");
  await until(() => t.headings().length === 2 && t.$(".read-on__end a"), "the run of drafts, and the book's end");
  assert.deepEqual(t.headings(), ["Luke 22", "Luke 23–24"]);
  const run = t.$(".desk-lit__chapter--draft");
  assert.ok(run, "the run is the tab's draft entry");
  assert.equal(run.dataset.chapters, "23 24");
  assert.match(run.querySelector(".read-on__stub").textContent, /translat/i, "it says the chapters are still being translated");
  assert.ok(!requested.includes("/luke-23") && !requested.includes("/luke-24"), "no draft's page is fetched");

  // Its line: the Read page's words without "in Study," a real link, which
  // a plain click answers here with the Greek tab beside this one.
  const link = run.querySelector(".read-on__greek a");
  assert.equal(link.textContent, "Read their Greek");
  assert.equal(link.getAttribute("href"), "/study/?place=luke-23&greek=1.1");
  assert.equal(link.hasAttribute("target"), false, "no new-tab target, so no new-tab mark: a plain press stays in Study");
  const modified = click(link, { ctrlKey: true });
  assert.equal(modified, true, "a modified click is the browser's: a new tab");
  assert.equal(t.greek.length, 0);
  assert.equal(click(link), false, "a plain click is answered here");
  assert.deepEqual(t.greek.map((g) => [plain(g.p), g.from]), [[at("luke", 23), t.id]]);

  // The reading line in the run's first half is Luke 23, in its second Luke
  // 24, each told only once the reader stops there.
  await readerScrolls(t, 200);
  assert.ok(!t.told.some((p) => p.chapter === 23), "not while the reader is moving");
  await settle(350);
  assert.deepEqual(plain(t.told.at(-1)), at("luke", 23));
  await readerScrolls(t, 290);
  await settle(350);
  assert.deepEqual(plain(t.told.at(-1)), at("luke", 24));

  // Luke's end leads on to John's first chapter.
  const on = t.$(".read-on__end a");
  assert.equal(on.textContent, "John 1");
  assert.equal(on.getAttribute("aria-label"), "Go to John 1");
  t.done();
});

test("a chapter that didn't load says so with Try again, and the book's end leads on in the tab", async () => {
  const t = litTab(at("mark", 1));
  await until(() => asked("/mark-1"), "Mark 1");
  answer("/mark-1");
  await until(() => asked("/mark-2"), "Mark 2");
  answer("/mark-2", { ok: false });
  await until(() => t.$(".desk-lit__chapter--failed"), "Mark 2's failure");
  const failed = t.$(".desk-lit__chapter--failed");
  assert.equal(failed.querySelector(".read-on__heading").textContent, "Mark 2");
  assert.equal(failed.querySelectorAll(".read-on__heading a").length, 0, "no link to the page: the tab is the page");
  assert.equal(failed.querySelector(".read-on__stub").textContent, "This chapter didn’t load.");
  await settle(50);
  assert.ok(!requested.includes("/mark-3"), "nothing loads past a failure");
  click(failed.querySelector(".read-on__retry button"));
  await until(() => asked("/mark-2"), "Mark 2 again");
  answer("/mark-2");
  await until(() => t.chapter("mark 2"), "Mark 2 drawn");
  assert.equal(t.$(".desk-lit__chapter--failed"), null, "the failure is gone");
  assert.equal(document.activeElement?.id, `${t.id}-mark-2-heading`, "focus on the chapter it brought");
  t.done();

  // A book of one chapter: its end is the next book's first, which the tab
  // goes to itself, telling where it went, with focus on its heading.
  const jude = litTab(at("jude", 1));
  await until(() => asked("/jude-1"), "Jude 1");
  answer("/jude-1");
  await until(() => jude.$(".read-on__end a"), "Jude's end");
  const on = jude.$(".read-on__end a");
  assert.equal(on.textContent, "Revelation 1");
  assert.equal(on.getAttribute("href"), "/revelation-1/");
  assert.equal(click(on, { metaKey: true }), true, "a modified click opens its page in a new tab");
  assert.equal(click(on), false);
  await until(() => asked("/revelation-1"), "Revelation 1");
  answer("/revelation-1");
  await until(() => jude.chapter("revelation 1"), "Revelation 1 in the tab");
  assert.deepEqual(jude.headings().slice(0, 1), ["Revelation 1"]);
  assert.equal(jude.chapter("jude 1"), null, "Jude went with its book");
  assert.deepEqual(plain(jude.told.at(-1)), at("revelation", 1));
  assert.equal(jude.field.value, "Revelation 1");
  assert.equal(document.activeElement?.id, `${jude.id}-revelation-1-heading`);
  jude.done();
});
