// What the paper prints around a sheet's parts, drawn on Study's page
// (Featherboa's Phase 11d; SH-35; sheet-page-paper.js), driven in a browser
// DOM: a code to scan under each chapter's first passage, each copy's own
// where only one prints it; the group's answer key after the page's foot, as
// the participant's copy's last page; and the "what prints" notice above the
// page. Each is the paper's own drawing (renderCopy), and none takes a node
// out of the page while what it draws is unchanged (SH-39: removing a node
// ends the browser's undo step).

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";
import { blankFromOffsets } from "../src/lib/desk-sheet-lit.mjs";
import { passageFromVerses } from "../src/lib/desk-sheet-passages.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
// An open channel keeps node alive; the stores here are never closed.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};

const VERSION = "v20261120.5d2c847d";
const page = (paragraphs) =>
  `<!doctype html><html data-content-version="${VERSION}"><body><article class="chapter"><div class="chapter-paragraphs">${paragraphs}</div></article>` +
  `<ol class="footnotes"></ol><script type="application/json" id="term-lens-data">{"marks":[],"terms":{}}</script></body></html>`;
const PAGES = {
  "romans-4": page(
    `<p><span data-verse="1"><sup class="vn" id="v1">1</sup> Abraham trusted God.</span> <span data-verse="2"><sup class="vn" id="v2">2</sup> Whoever relies on God has confidence.</span> <span data-verse="3"><sup class="vn" id="v3">3</sup> Then the demon left.</span></p>`,
  ),
  "romans-5": page(`<p><span data-verse="1"><sup class="vn" id="v1">1</sup> So we have peace.</span></p>`),
};
globalThis.fetch = window.fetch = async (url) => {
  const hit = Object.keys(PAGES).find((slug) => new RegExp(`/${slug}/?$`).test(String(url)));
  if (!hit) return new Response("", { status: 404 });
  return new Response(PAGES[hit], { status: 200, headers: { "content-type": "text/html" } });
};

const { loadChapterPage } = await import("../src/scripts/desk/chapter-page.js");
const { renderCopy } = await import("../src/scripts/desk/sheets/sheet-copy.js");
const { createPagePaper } = await import("../src/scripts/desk/sheets/sheet-page-paper.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { createSheetEditor } = await import("../src/scripts/desk/sheets/sheet-editor.js");

const storeCtx = () => ({ client: "web/test", contentVersion: VERSION });
const ctx = () => ({ now: new Date().toISOString(), ...storeCtx() });

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const chapters = { 4: (await loadChapterPage("romans", 4)).anchorText(), 5: (await loadChapterPage("romans", 5)).anchorText() };

/** A passage of Romans 4 or 5, with blanks on the words named. */
function passage(chapter, from, to, { blanks = [], ...fields } = {}) {
  const text = chapters[chapter];
  const blankOn = (words, i) => {
    const start = text.text.indexOf(words);
    return blankFromOffsets(text, start, start + words.length, { id: `b${i + 1}` });
  };
  return makeModule("passage", { ...passageFromVerses(text, { bookKey: "romans", chapter }, from, to, VERSION), blanks: blanks.map(blankOn), ...fields });
}

/** A node's markup without the copy it is marked for. */
function bare(node) {
  const copy = node.cloneNode(true);
  copy.removeAttribute("data-for-copy");
  return copy.outerHTML;
}

const watchers = [];
let made = null;
afterEach(() => {
  for (const w of watchers.splice(0)) w.disconnect();
  made?.destroy();
  made = null;
  document.body.replaceChildren();
});

/** Every node taken out of `root` from now on. */
function removals(root) {
  const out = [];
  const watcher = new MutationObserver((records) => {
    for (const r of records) out.push(...r.removedNodes);
  });
  watcher.observe(root, { childList: true, subtree: true });
  watchers.push(watcher);
  return out;
}

/**
 * Study's page as far as the paper's parts reach it: a card per part, a
 * passage's holding its reference and then its words, and the page's foot;
 * the notice above the page, on the desk.
 */
function paperOn(sheet, { copy = "participant", codes = true, answerKey = false, shared = false } = {}) {
  const state = { sheet, copy, codes, answerKey, kept: 0 };
  const pageEl = document.createElement("div");
  pageEl.className = "desk-sheet__page";
  const cards = new Map();
  for (const m of sheet.modules) {
    const card = document.createElement("div");
    card.className = `desk-sheet__module desk-sheet__module--${m.type}`;
    if (m.type === "passage") {
      const ref = document.createElement("p");
      ref.className = "desk-sheet__passage-ref";
      const words = document.createElement("div");
      words.className = "desk-sheet__passage";
      card.append(ref, words);
    }
    cards.set(m.id, { el: card });
    pageEl.append(card);
  }
  const foot = document.createElement("footer");
  foot.className = "sheet-copy__foot";
  pageEl.append(foot);
  const parts = createPagePaper({
    foot,
    cards,
    getSheet: () => state.sheet,
    getCopy: () => state.copy,
    showing: () => ({ codes: state.codes, answerKey: state.answerKey }),
    keep: (work) => {
      state.kept++;
      work();
    },
    shared,
  });
  document.body.replaceChildren(parts.notice, pageEl);
  made = parts;
  parts.draw();
  const code = (m) => cards.get(m.id).el.querySelector("figure.sheet-copy__code");
  const key = () => (foot.nextElementSibling?.matches(".sheet-copy__key") ? foot.nextElementSibling : null);
  return { state, parts, cards, foot, code, key };
}

test("a code to scan stands under each chapter's first passage, the paper's own, each copy's where only one copy prints it", async () => {
  // The leader's copy prints Romans 4's code beside the Leader only part, and
  // the participant's, which leaves that part out, beside the next passage.
  const only = passage(4, 1, 1, { leaderOnly: true });
  const next = passage(4, 2, 3);
  const later = passage(5, 1, 1);
  const sheet = createSheet({ title: "Study", modules: [only, next, later] }, ctx());
  const { state, parts, cards, code } = paperOn(sheet);
  const all = [only, next, later];
  await until(() => all.every(code), 3000, "the codes");
  for (const m of all) assert.ok(cards.get(m.id).el.querySelector(".desk-sheet__passage-ref").nextElementSibling === code(m), "under its reference");
  assert.deepEqual(all.map((m) => code(m).dataset.forCopy ?? ""), ["leader", "participant", ""]);
  const printed = async (copy) => [...(await renderCopy(sheet, { copy, codes: true })).querySelectorAll("figure.sheet-copy__code")].map((f) => f.outerHTML);
  assert.deepEqual(await printed("leader"), [bare(code(only)), bare(code(later))]);
  assert.deepEqual(await printed("participant"), [bare(code(next)), bare(code(later))]);

  // Drawn again, as after each save, nothing is taken out or remade.
  const before = all.map(code);
  const gone = removals(document.body);
  parts.draw();
  await pause(50);
  assert.equal(gone.length, 0);
  assert.ok(all.every((m, i) => code(m) === before[i]));

  // Show QR codes off takes them away.
  state.codes = false;
  parts.draw();
  assert.ok(all.every((m) => !code(m)));
});

test("a card drawn again gets its code back, and a passage moved to another chapter gets that chapter's", async () => {
  const p = passage(4, 1, 3);
  const sheet = createSheet({ title: "Study", modules: [p] }, ctx());
  const { state, parts, cards, code } = paperOn(sheet);
  await until(() => code(p), 3000, "the code");
  // The editor draws a card anew when its part changes past typing.
  const card = cards.get(p.id).el;
  card.replaceChildren(...[...card.children].filter((c) => !c.matches("figure")).map((c) => c.cloneNode(true)));
  parts.draw();
  assert.ok(code(p), "back under the new reference");
  const moved = { ...p, ...passage(5, 1, 1), id: p.id };
  state.sheet = { ...sheet, modules: [moved] };
  parts.draw();
  assert.match(code(p).querySelector("figcaption").textContent, /Romans 5$/);
});

test("the answer key follows the page's foot as the participant's copy's last page, the paper's own, while Add answer key is on", async () => {
  const p = passage(4, 1, 3, { blanks: ["trusted", "demon"] });
  const sheet = createSheet({ title: "Faith", modules: [p] }, ctx());
  const { state, parts, key } = paperOn(sheet, { answerKey: true, codes: false });
  await until(() => key(), 3000, "the key");
  assert.equal(key().dataset.forCopy, "participant", "the leader's copy shows every answer already");
  const printed = (await renderCopy(sheet, { copy: "participant", codes: false, answerKey: true })).querySelector(".sheet-copy__key");
  assert.equal(bare(key()), printed.outerHTML);

  // A new title changes the key's line in place.
  const was = key();
  const gone = removals(document.body);
  state.sheet = { ...state.sheet, title: "Trust" };
  parts.draw();
  await pause(50);
  assert.ok(key() === was);
  assert.equal(key().querySelector(".sheet-copy__key-sheet").textContent, "Trust");
  assert.equal(gone.length, 0);

  // Turned off, it goes.
  state.answerKey = false;
  parts.draw();
  assert.equal(key(), null);
});

test("a sheet with no blank has no key, asked for or not", async () => {
  const sheet = createSheet({ title: "Plain", modules: [passage(4, 1, 3)] }, ctx());
  const { foot } = paperOn(sheet, { answerKey: true, codes: false });
  await pause(200);
  assert.equal(foot.nextElementSibling, null);
});

test("the notice says where a blank's words print again on the participant's copy, its words changed in place", async () => {
  const p = passage(4, 1, 3, { blanks: ["trusted"] });
  const sheet = createSheet({ title: "Who trusted", modules: [p] }, ctx());
  const { state, parts } = paperOn(sheet, { codes: false });
  const { notice } = parts;
  const head = () => notice.querySelector(".desk-sheet__leaks-head").textContent;
  const lines = () => [...notice.querySelectorAll("li")].filter((li) => !li.hidden).map((li) => li.textContent);
  await until(() => !notice.hidden, 3000, "the notice");
  assert.equal(notice.getAttribute("role"), "note");
  assert.equal(head(), "A blank’s words also print elsewhere");
  assert.deepEqual(lines(), ["“trusted,” blanked in Romans 4:1–3, also prints in the title."]);
  assert.ok(state.kept > 0, "through the layout's keep, which holds the reader's place");

  // A second place: the head and the list follow.
  const gone = removals(notice);
  state.sheet = { ...state.sheet, subtitle: "Who trusted, and why" };
  parts.draw();
  await until(() => lines().length === 2, 3000, "the second line");
  assert.equal(head(), "Some blanks’ words also print elsewhere");
  // Back to one: the extra line is hidden, never taken out.
  state.sheet = { ...state.sheet, subtitle: "" };
  parts.draw();
  await until(() => lines().length === 1, 3000, "one line again");
  assert.equal(notice.querySelectorAll("li").length, 2, "kept, hidden");
  await pause(20);
  assert.equal(gone.length, 0);
});

test("the notice is the participant's copy's alone, and never on a shared sheet", async () => {
  const p = passage(4, 1, 3, { blanks: ["trusted"] });
  const sheet = createSheet({ title: "Who trusted", modules: [p] }, ctx());
  const { state, parts } = paperOn(sheet, { codes: false });
  await until(() => !parts.notice.hidden, 3000, "the notice");
  state.copy = "leader";
  parts.copyChanged();
  assert.equal(parts.notice.hidden, true);
  state.copy = "participant";
  parts.copyChanged();
  assert.equal(parts.notice.hidden, false, "back at once, as last worked out");
  parts.destroy();

  const theirs = paperOn(sheet, { codes: false, shared: true });
  await pause(800);
  assert.equal(theirs.parts.notice.hidden, true);
});

test("the editor in Study draws them: the codes on its page, the notice on its desk above the page", async () => {
  const store = await openStore({ ctx: storeCtx });
  const p = passage(4, 1, 3, { blanks: ["trusted"] });
  const sheet = createSheet({ title: "Who trusted", modules: [p] }, ctx());
  await store.save(sheet);
  let shown = sheet.id;
  const editor = createSheetEditor({ store, ctx: storeCtx, idSuffix: "paper", getSheet: () => shown, setSheet: (id) => (shown = id), askFirst: false });
  made = editor;
  document.body.replaceChildren(editor.el);
  const pageEl = () => editor.el.querySelector(".desk-sheet__page");
  await until(() => pageEl()?.querySelector(".desk-sheet__module--passage figure.sheet-copy__code"), 3000, "the code");
  const fig = pageEl().querySelector("figure.sheet-copy__code");
  assert.ok(fig.previousElementSibling.matches(".desk-sheet__passage-ref"), "under the passage's reference");
  // The page opens on the leader's copy, which says nothing; the
  // participant's, chosen, says where "trusted" prints again.
  const notice = editor.el.querySelector(".desk-sheet__leaks");
  await pause(700);
  assert.equal(notice.hidden, true);
  editor.el.querySelector('.desk-sheet__copy-tab[data-copy="participant"]').click();
  await until(() => !notice.hidden, 3000, "the notice");
  assert.match(notice.textContent, /“trusted,” blanked in Romans 4:1–3, also prints in the title\./);
  assert.ok(notice.parentElement.matches(".desk-sheet__desk"), "on the desk");
  assert.ok(notice.compareDocumentPosition(pageEl()) & Node.DOCUMENT_POSITION_FOLLOWING, "above the page");
});
