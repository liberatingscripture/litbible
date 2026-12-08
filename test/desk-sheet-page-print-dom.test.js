// A sheet's page draws what the paper prints (Featherboa's Phase 11a, Q345),
// driven in a browser DOM: a passage ends with the footnotes that print, as
// the paper draws them; the key terms box is the paper's box, with the terms
// it lists chosen in the part's Terms float; and the page ends with the
// paper's foot. Where the leader's and the participant's copies differ, the
// page draws each one's and marks it (`data-for-copy`), and its stylesheet
// shows only the copy on screen. Each is checked against renderCopy, the
// paper itself.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";
import { blankFromOffsets } from "../src/lib/desk-sheet-lit.mjs";
import { passageFromVerses } from "../src/lib/desk-sheet-passages.mjs";
import { PAPER_NAMES } from "../src/lib/desk-sheet-copy.mjs";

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

// happy-dom's Range.intersectsNode answers false for a node that holds the
// range; the passage card needs the DOM standard's answer (as in
// desk-e85-dom-sheet-hints.test.js).
const index = (n) => [...n.parentNode.childNodes].indexOf(n);
function comparePoints(nodeA, offA, nodeB, offB) {
  if (nodeA === nodeB) return Math.sign(offA - offB);
  const pos = nodeA.compareDocumentPosition(nodeB);
  if (pos & 2) return -comparePoints(nodeB, offB, nodeA, offA);
  if (pos & 16) {
    let child = nodeB;
    while (child.parentNode !== nodeA) child = child.parentNode;
    if (index(child) < offA) return 1;
  }
  return -1;
}
window.Range.prototype.intersectsNode = function (node) {
  if (node.getRootNode() !== this.startContainer.getRootNode()) return false;
  const parent = node.parentNode;
  if (!parent) return true;
  const i = index(node);
  return comparePoints(parent, i, this.endContainer, this.endOffset) === -1 && comparePoints(parent, i + 1, this.startContainer, this.startOffset) === 1;
};

const VERSION = "v20261120.5d2c847d";

// Romans 4:1–3 with two footnotes, each on its verse's last word: a, which
// names “faith” and so gives away a blank on “trusted” (E85), and b, with
// italics. Two key terms. The verses are one paragraph, as many chapters' are:
// happy-dom's Range.deleteContents drops whole paragraphs from a range that
// crosses them, which passageWords' trim would meet (a browser doesn't).
const TERMS_4 = {
  marks: [
    { v: 1, text: "trusted", k: 0, id: "faith-trust", form: "trusted", w: [2] },
    { v: 2, text: "relies on", k: 0, id: "faith-trust", form: "relies on", w: [0, 2] },
    { v: 3, text: "demon", k: 0, id: "demon-demon", form: "demon", w: [0] },
  ],
  terms: {
    "faith-trust": {
      traditional: "Faith",
      greek: "pistis",
      title: "Trust / Faithfulness",
      renderings: [],
      lemmas: ["πίστις", "πιστός", "πιστεύω"],
      words: [["faith", "pistis"], ["faithful", "pistos"], ["believe", "pisteuo"]],
    },
    "demon-demon": {
      traditional: "Demon",
      greek: "daimonion",
      title: "Demon",
      renderings: [],
      lemmas: ["δαιμόνιον", "δαιμονίζομαι"],
      words: [["demon", "daimonion"], ["demon-possessed", "daimonizomai"]],
    },
  },
};

const page = (paragraphs, notes, terms) =>
  `<!doctype html><html data-content-version="${VERSION}"><body><article class="chapter"><div class="chapter-paragraphs">${paragraphs}</div></article>` +
  `<ol class="footnotes">${notes}</ol>` +
  `<script type="application/json" id="term-lens-data">${JSON.stringify(terms)}</script></body></html>`;

const PAGES = {
  "romans-4": page(
    `<p><span data-verse="1"><sup class="vn" id="v1">1</sup> Abraham trusted God.<sup class="fn-ref"><a id="fnref-a" href="#fn-a">a</a></sup></span> <span data-verse="2"><sup class="vn" id="v2">2</sup> Whoever relies on God has confidence.</span> <span data-verse="3"><sup class="vn" id="v3">3</sup> Then the demon left.<sup class="fn-ref"><a id="fnref-b" href="#fn-b">b</a></sup></span></p>`,
    `<li id="fn-a"><span class="fn-body">See the glossary entry on faith. <a class="footnote-backlink" href="#fnref-a">a</a></span></li>` +
      `<li id="fn-b"><span class="fn-body">Greek <em>daimonion</em>. <a class="footnote-backlink" href="#fnref-b">b</a></span></li>`,
    TERMS_4,
  ),
  "romans-5": page(`<p><span data-verse="1"><sup class="vn" id="v1">1</sup> So we have peace.</span></p>`, "", { marks: [], terms: {} }),
};

globalThis.fetch = window.fetch = async (url) => {
  const hit = Object.keys(PAGES).find((slug) => new RegExp(`/${slug}/?$`).test(String(url)));
  if (!hit) return new Response("", { status: 404 });
  return new Response(PAGES[hit], { status: 200, headers: { "content-type": "text/html" } });
};

const { openStore } = await import("../src/scripts/desk/store.js");
const { createSheetEditor } = await import("../src/scripts/desk/sheets/sheet-editor.js");
const { createKeyTermsBody, createPassageBody } = await import("../src/scripts/desk/sheets/sheet-lit.js");
const { renderCopy } = await import("../src/scripts/desk/sheets/sheet-copy.js");
const { loadChapterPage } = await import("../src/scripts/desk/chapter-page.js");

const storeCtx = () => ({ client: "web/test", contentVersion: VERSION });
const ctx = () => ({ now: new Date().toISOString(), ...storeCtx() });
const store = await openStore({ ctx: storeCtx });

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

const chapter4 = (await loadChapterPage("romans", 4)).anchorText();
const chapter5 = (await loadChapterPage("romans", 5)).anchorText();

/** A passage of Romans 4 or 5, with any blanks on the words named. */
function passage(chapter, from, to, { blanks = [], ...fields } = {}) {
  const where = { bookKey: "romans", chapter: chapter === chapter4 ? 4 : 5 };
  const blankOn = (words, i) => {
    const start = chapter.text.indexOf(words);
    return blankFromOffsets(chapter, start, start + words.length, { id: `b${i + 1}` });
  };
  return makeModule("passage", { ...passageFromVerses(chapter, where, from, to, VERSION), blanks: blanks.map(blankOn), ...fields });
}

/** The node's markup without the copy it is marked for. */
function unmarked(node, { drop = null } = {}) {
  const copy = node.cloneNode(true);
  if (drop) copy.querySelectorAll(`[data-for-copy="${drop}"]`).forEach((x) => x.remove());
  copy.removeAttribute("data-for-copy");
  copy.querySelectorAll("[data-for-copy]").forEach((x) => x.removeAttribute("data-for-copy"));
  return copy.outerHTML;
}

const paper = (sheet, copy) => renderCopy(sheet, { copy, codes: false });

/**
 * A passage's part on the page: the card with its boxes placed beside it (the
 * editor puts them in the controls line's floats), saving into `sheet`.
 */
async function pagePassage(sheetIn, id) {
  let sheet = sheetIn;
  let mod = sheet.modules.find((x) => x.id === id);
  const card = createPassageBody({
    m: mod,
    readOnly: false,
    getSheet: () => sheet,
    update: async (fields) => {
      mod = { ...mod, ...fields };
      sheet = { ...sheet, modules: sheet.modules.map((x) => (x.id === id ? mod : x)) };
      card.update(mod);
      return true;
    },
    say: () => {},
    place: (boxes) => {
      if (boxes) document.body.append(...[boxes.blanks, boxes.notes, boxes.actions].filter(Boolean));
    },
  });
  document.body.replaceChildren(card.el);
  await until(() => card.el.querySelector(".desk-sheet__words"), 3000, "the passage");
  const letter = (id) => card.el.querySelector(`sup.fn-ref[data-note="fn-${id}"]`);
  const notes = () => card.el.querySelector("ol.sheet-copy__notes");
  return { card, letter, notes, sheet: () => sheet };
}

const labels = (ol) => [...(ol?.querySelectorAll(".sheet-copy__note-label") ?? [])].map((l) => l.textContent);

let editor = null;
afterEach(() => {
  editor?.destroy();
  editor = null;
});

test("a passage on the page ends with the footnotes that print, drawn as the paper draws them", async () => {
  const p = passage(chapter4, 1, 3);
  const sheet = createSheet({ title: "Study", modules: [p] }, ctx());
  const part = await pagePassage(sheet, p.id);
  await until(() => part.notes(), 3000, "the notes");
  assert.equal(part.card.el.querySelector(".desk-sheet__words").nextElementSibling?.classList.contains("sheet-copy__notes"), true, "under the words");
  assert.deepEqual(labels(part.notes()), ["a", "b"]);
  const printed = (await paper(sheet, "leader")).querySelector("ol.sheet-copy__notes");
  assert.equal(part.notes().outerHTML, printed.outerHTML);
  // Both copies print both, so nothing says whose they are.
  assert.equal(part.card.el.querySelectorAll("[data-for-copy]").length, 0);
  assert.equal(part.letter("a").classList.contains("desk-sheet__fnref--off"), false);
});

test("a footnote on a passage's last word stays with the passage, on the page and on paper", async () => {
  // Romans 4:1 ends on note a's letter, which the trim to the passage cut off
  // with the verses after it, so the note never printed (Q345).
  const p = passage(chapter4, 1, 1);
  const sheet = createSheet({ title: "Study", modules: [p] }, ctx());
  const part = await pagePassage(sheet, p.id);
  await until(() => part.notes(), 3000, "the notes");
  assert.equal(part.card.el.querySelector(".desk-sheet__words").textContent.trim(), "1 Abraham trusted God.a");
  assert.deepEqual(labels(part.notes()), ["a"]);
  assert.deepEqual(labels((await paper(sheet, "leader")).querySelector("ol.sheet-copy__notes")), ["a"]);
});

test("clearing a footnote's box takes its letter and its note off the page", async () => {
  const p = passage(chapter4, 1, 3);
  const part = await pagePassage(createSheet({ title: "Study", modules: [p] }, ctx()), p.id);
  await until(() => part.notes(), 3000, "the notes");
  const box = (id) => document.querySelector(`input[data-focus-key="note-fn-${id}"]`);
  const clear = (id) => {
    box(id).checked = false;
    box(id).dispatchEvent(new Event("change", { bubbles: true }));
  };
  clear("a");
  await until(() => part.letter("a").classList.contains("desk-sheet__fnref--off"), 3000, "letter a to go");
  assert.deepEqual(labels(part.notes()), ["b"]);
  assert.equal(part.letter("b").classList.contains("desk-sheet__fnref--off"), false);
  assert.equal(part.notes().outerHTML, (await paper(part.sheet(), "leader")).querySelector("ol.sheet-copy__notes").outerHTML);
  clear("b");
  await until(() => !part.notes(), 3000, "the list to go");
  assert.equal(Boolean((await paper(part.sheet(), "leader")).querySelector("ol.sheet-copy__notes")), false, "the paper prints none either");
});

test("a footnote only the participant's copy prints is marked for that copy, and each copy's notes are its paper's", async () => {
  // A Leader only part blanks “trusted,” which note a gives away: the leader's
  // copy leaves the note out until the leader decides, and the participant's,
  // which leaves that part out, prints it.
  const only = passage(chapter4, 1, 1, { blanks: ["trusted"], leaderOnly: true });
  const shared = passage(chapter4, 1, 3);
  const sheet = createSheet({ title: "Study", modules: [only, shared] }, ctx());
  const leaderPaper = (await paper(sheet, "leader")).querySelector('ol.sheet-copy__notes[aria-label="Footnotes to Romans 4:1–3"]');
  const theirPaper = (await paper(sheet, "participant")).querySelector('ol.sheet-copy__notes[aria-label="Footnotes to Romans 4:1–3"]');
  assert.deepEqual([labels(leaderPaper), labels(theirPaper)], [["b"], ["a", "b"]], "the papers differ as described");

  const part = await pagePassage(sheet, shared.id);
  await until(() => part.letter("a")?.dataset.forCopy === "participant", 3000, "letter a to be the participant's");
  assert.equal(part.letter("a").classList.contains("desk-sheet__fnref--off"), false);
  assert.equal(part.letter("b").hasAttribute("data-for-copy"), false);
  const ol = part.notes();
  assert.equal(ol.hasAttribute("data-for-copy"), false, "the list holds both copies' notes");
  assert.deepEqual([...ol.children].map((li) => li.dataset.forCopy ?? ""), ["participant", ""]);
  assert.equal(unmarked(ol, { drop: "participant" }), leaderPaper.outerHTML);
  assert.equal(unmarked(ol), theirPaper.outerHTML);
});

test("the key terms box is each copy's paper box, and the Terms float chooses what it lists", async () => {
  const p = passage(chapter4, 1, 3, { blanks: ["trusted"] });
  let box = makeModule("keyTerms", {});
  let sheet = createSheet({ title: "Study", modules: [p, box] }, ctx());
  let choices = null;
  const body = createKeyTermsBody({
    m: box,
    readOnly: false,
    getSheet: () => sheet,
    update: async (fields) => {
      box = { ...box, ...fields };
      sheet = { ...sheet, modules: [p, box] };
      body.update(box);
      return true;
    },
    place: (boxes) => {
      choices = boxes.choices;
      if (!choices.isConnected) document.body.append(choices);
    },
  });
  document.body.replaceChildren(body.el);
  await until(() => body.el.querySelector(".sheet-copy__term-list"), 3000, "the box");
  const terms = body.el.querySelector("section.sheet-copy__terms");
  assert.equal(terms.querySelector("h2.sheet-copy__terms-title").textContent, "Key terms");

  // The participant's copy blanks “trusted” in the box too, so the copies differ.
  const printed = async (copy) => (await paper(sheet, copy)).querySelector("section.sheet-copy__terms");
  const ours = (copy) => [...terms.querySelectorAll(`[data-for-copy="${copy}"]`)].map((x) => unmarked(x));
  const theirs = async (copy) => [...(await printed(copy)).children].filter((x) => !x.matches("h2")).map((x) => x.outerHTML);
  assert.deepEqual(ours("leader"), await theirs("leader"));
  assert.deepEqual(ours("participant"), await theirs("participant"));
  assert.equal(terms.querySelector('[data-for-copy="participant"] .sheet-blank__line')?.getAttribute("aria-label"), "blank");
  assert.match(terms.querySelector("p.sheet-copy__terms-note").textContent, /^One term is left blank here/);
  // Each traditional word in single quotes, as a hint's is, the comma before
  // the Greek inside the last; the box's choices read the same (E294).
  const quotedLines = [
    "trusted / relies on, traditionally ‘believe’ / ‘faith,’ pisteuo / pistis",
    "demon, traditionally ‘demon,’ daimonion",
  ];
  assert.deepEqual([...terms.querySelectorAll('[data-for-copy="leader"] li')].map((li) => li.textContent), quotedLines);
  assert.deepEqual([...choices.querySelectorAll(".desk-sheet__term-line")].map((x) => x.textContent), quotedLines);

  // The checkboxes are in the float, never on the page.
  assert.equal(body.el.contains(choices), false);
  const check = (id) => choices.querySelector(`input[data-focus-key="omit-${id}"]`);
  const leaveOut = async (id) => {
    check(id).focus();
    check(id).checked = false;
    check(id).dispatchEvent(new Event("change", { bubbles: true }));
    await until(() => (box.omit ?? []).includes(id) && check(id)?.checked === false, 3000, `${id} to be left out`);
  };
  await leaveOut("faith-trust");
  await until(() => terms.isConnected === false || !body.el.querySelector("[data-for-copy]"), 3000, "one list");
  const now = body.el.querySelector("section.sheet-copy__terms");
  assert.equal(now.querySelectorAll("ul.sheet-copy__term-list").length, 1, "the copies agree again");
  assert.equal(now.querySelector("ul").outerHTML, (await printed("leader")).querySelector("ul").outerHTML);
  assert.equal(now.querySelector("ul").outerHTML, (await printed("participant")).querySelector("ul").outerHTML);
  assert.equal(document.activeElement?.dataset.focusKey, "omit-faith-trust", "focus stays on the box");

  await leaveOut("demon-demon");
  await until(() => body.el.querySelector(".desk-sheet__terms-none"), 3000, "the empty line");
  assert.equal(body.el.querySelector(".desk-sheet__terms-none").textContent, "Every key term is left out, so the box doesn’t print.");
  assert.equal(Boolean(await printed("leader")), false, "the paper leaves it off");
});

/** The editor on a saved sheet, at its page; resolves once the foot is drawn. */
async function editorOn(sheet, feet) {
  await store.save(sheet);
  let shown = sheet.id;
  editor = createSheetEditor({ store, ctx: storeCtx, idSuffix: "t", getSheet: () => shown, setSheet: (id) => { shown = id; }, askFirst: false });
  document.body.replaceChildren(editor.el);
  await until(() => editor.el.querySelectorAll(".desk-sheet__page-foot .sheet-copy__foot").length === feet, 3000, "the foot");
  return editor.el.querySelector(".desk-sheet__page");
}

test("the page ends with each copy's foot, as its paper does", async () => {
  // A Leader only passage from another chapter: only the leader's copy gives its address.
  const sheet = createSheet({ title: "Study", modules: [passage(chapter4, 1, 3), passage(chapter5, 1, 1, { leaderOnly: true })] }, ctx());
  const pageEl = await editorOn(sheet, 2);
  const foot = pageEl.querySelector(".desk-sheet__page-foot");
  assert.equal(foot.previousElementSibling?.classList.contains("desk-sheet__modules"), true, "after the parts");
  for (const copy of ["leader", "participant"]) {
    const ours = foot.querySelector(`.sheet-copy__foot[data-for-copy="${copy}"]`);
    assert.equal(unmarked(ours), (await paper(sheet, copy)).querySelector(".sheet-copy__foot").outerHTML, copy);
  }
  const line = (copy, part) => foot.querySelector(`[data-for-copy="${copy}"] .sheet-copy__${part}`)?.textContent;
  assert.equal(line("leader", "addresses"), "litbible.net/romans-4 · litbible.net/romans-5");
  assert.equal(line("participant", "addresses"), "litbible.net/romans-4");
  assert.equal(line("leader", "as-of"), "Text as of November 20, 2026");
});

test("one foot where the copies agree", async () => {
  const sheet = createSheet({ title: "Study", modules: [passage(chapter4, 1, 3)] }, ctx());
  const pageEl = await editorOn(sheet, 1);
  const foot = pageEl.querySelector(".desk-sheet__page-foot .sheet-copy__foot");
  assert.equal(foot.hasAttribute("data-for-copy"), false);
  assert.equal(foot.outerHTML, (await paper(sheet, "leader")).querySelector(".sheet-copy__foot").outerHTML);
  assert.equal(foot.outerHTML, (await paper(sheet, "participant")).querySelector(".sheet-copy__foot").outerHTML);
});

test("the leader's copy's words follow the subtitle on its line, as its paper prints them", async () => {
  const question = makeModule("question", { html: "<p>Where does this meet you?</p>", minutes: 10 });
  const sheet = createSheet({ title: "Study", subtitle: "Romans 4", modules: [passage(chapter4, 1, 3), question] }, ctx());
  const pageEl = await editorOn(sheet, 1);
  const line = pageEl.querySelector(".desk-sheet__page-head .desk-sheet__subtitle-line");
  assert.deepEqual([...line.children].map((x) => x.className), ["desk-sheet__subtitle", "desk-sheet__planned"], "one line, no line of its own");
  const planned = line.querySelector(".desk-sheet__planned");
  await until(() => !planned.hidden && planned.textContent, 3000, "the leader's words");
  // The page names the copy as its paper does (“Leader’s copy,” SH-22), and
  // its dot is for the eye alone.
  const printed = (await paper(sheet, "leader")).querySelector(".sheet-copy__subtitle").textContent;
  assert.ok(printed.includes(PAPER_NAMES.leader), "the paper names the leader’s copy");
  assert.equal(line.querySelector("input").value + planned.textContent, printed);
  assert.equal(planned.querySelector('[aria-hidden="true"]')?.textContent, " · ");
  editor.el.querySelector('.desk-sheet__copy-tab[data-copy="participant"]').click();
  await until(() => planned.hidden, 3000, "the participant's copy");
  assert.equal((await paper(sheet, "participant")).querySelector(".sheet-copy__subtitle").textContent, "Romans 4", "whose paper names nothing");
});

test("the page's stylesheet shows only what the copy on screen prints", () => {
  const css = readFileSync(new URL("../src/styles/desk-sheet-page.css", import.meta.url), "utf8").replace(/\s+/g, " ");
  assert.match(
    css,
    /\.desk-sheet__page\[data-copy="leader"\] \[data-for-copy="participant"\], \.desk-sheet__page\[data-copy="participant"\] \[data-for-copy="leader"\] \{ display: none; \}/,
  );
});
