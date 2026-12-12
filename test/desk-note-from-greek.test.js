// Step 4k, notes from the Greek (STUDY-DESK.md, "Order of work", 4k; BVJ,
// 2026-11-23): a note started from the Greek tab or pane is an ordinary note
// on its verse, with the Greek the reader chose in its body. Both ways in are
// BVJ's: one word chosen, or a run of the Greek selected.
//
// The pure rules (src/lib/desk-note-from-greek.mjs), then the tab and the
// note editor driven in happy-dom: the button, what it hands the editor, and
// that the saved record is a plain note with nothing new in it.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import {
  DRAFT_NOTE_REASON, greekNoteBody, greekNoteLabel, greekQuote, greekVerses, noteFromGreek,
} from "../src/lib/desk-note-from-greek.mjs";
import { W } from "../src/lib/desk-greek.mjs";

// A word as the chapter files give it: [verse, t, text, pre, post, …].
const word = (verse, t, text, pre = "", post = " ") => {
  const w = [];
  w[W.verse] = verse;
  w[W.t] = t;
  w[W.text] = text;
  w[W.pre] = pre;
  w[W.post] = post;
  return { w, verse };
};

// ── The rules ──────────────────────────────────────────────────────────────

test("one chosen word is the word alone, without the punctuation after it", () => {
  assert.equal(greekQuote([word(16, 3, "ἠγάπησεν", "", ", ")]), "ἠγάπησεν");
});

test("a run keeps the punctuation between its words, not at its edges, unless the selection holds it", () => {
  const run = [word(16, 1, "Οὕτως", "⸀", " "), word(16, 2, "γὰρ", "", "·  "), word(16, 3, "ἠγάπησεν", "", ", ")];
  // The raised dot between two words stays; the comma touching the last word
  // and the sign before the first don't come in by themselves.
  assert.equal(greekQuote(run), "Οὕτως γὰρ· ἠγάπησεν");
  // Selected along with the words, they do (the sign still left out).
  assert.equal(greekQuote(run, { lead: "⸀", trail: ", " }), "Οὕτως γὰρ· ἠγάπησεν,");
  assert.equal(greekQuote([run[2]], { trail: ";" }), "ἠγάπησεν;");
});

test("a run into another verse carries that verse's number", () => {
  const run = [word(1, 9, "λόγος", "", ". "), word(2, 1, "οὗτος", "", " "), word(2, 2, "ἦν", "", " ")];
  assert.equal(greekQuote(run), "λόγος. 2 οὗτος ἦν");
  assert.deepEqual(greekVerses(run), { verse: 1, endVerse: 2 });
});

test("the body is the Greek in curly quotes, then a new line for the reader's words", () => {
  assert.equal(greekNoteBody("λόγος"), "“λόγος”\n");
  assert.equal(greekNoteBody("   "), "");
});

test("a quote too long for a note is cut with an ellipsis, leaving room to write", () => {
  const body = greekNoteBody("α".repeat(10_000), 6000);
  assert.ok(body.length <= 6000 - 4000 + 4, `${body.length}`);
  assert.match(body, /…”\n$/);
});

test("noteFromGreek: a whole-verse draft on the chapter shown, and its body", () => {
  const here = { bookKey: "john", chapter: 3, label: "John 3" };
  assert.deepEqual(noteFromGreek(here, [word(16, 3, "ἠγάπησεν")]), {
    draft: { bookKey: "john", chapter: 3, verse: 16, endVerse: 16 },
    body: "“ἠγάπησεν”\n",
  });
  assert.equal(noteFromGreek(here, []), null);
  assert.equal(noteFromGreek(null, [word(16, 3, "ἠγάπησεν")]), null);
});

test("the button says where the note goes and what it starts with", () => {
  assert.equal(greekNoteLabel({ verse: 16, endVerse: 16 }, "word"), "Add note on verse 16 with this word");
  assert.equal(greekNoteLabel({ verse: 16, endVerse: 17 }, "selection"), "Add note on verses 16–17 with the selected Greek");
});

// ── The tab, driven ────────────────────────────────────────────────────────

// The real committed Greek files, served to the tab's fetches.
const publicRoot = new URL("../public/", import.meta.url);
globalThis.fetch = async (url) => {
  const path = String(url).replace(/^https?:\/\/[^/]+/, "").replace(/^\//, "").split("?")[0];
  const file = new URL(path, publicRoot);
  if (!path.startsWith("greek/") || !existsSync(file)) return { ok: false, status: 404, json: async () => ({}) };
  const text = readFileSync(file, "utf8");
  return { ok: true, status: 200, json: async () => JSON.parse(text) };
};

const { createGreekTab } = await import("../src/scripts/desk/tab-greek.js");
const { openNoteEditor } = await import("../src/scripts/desk/note-editor.js");
const { closePanel } = await import("../src/scripts/lit-panel.js");

const HERE = { bookKey: "john", chapter: 3, label: "John 3" };

beforeEach(() => {
  closePanel({ force: true });
  sessionStorage.removeItem("lit-desk-note-draft");
});

async function tab(onAddNote, { here = HERE, ...more } = {}) {
  resetDom();
  // A draft's page has no LIT text, only the Greek (page.js, greekChapter).
  document.body.innerHTML = here === HERE ? `<div class="chapter-paragraphs"></div>` : "";
  const t = createGreekTab({ here, visible: () => true, onAddNote, ...more });
  document.body.append(t.el);
  await t.render();
  await settle(30);
  return t;
}

const noteButton = (t) => t.el.querySelector(".desk-greek__add");

test("without a notebook to keep notes in there is no button", async () => {
  const t = await tab(null);
  assert.equal(noteButton(t), null);
});

test("a chosen word: the button names its verse, and hands the editor a plain verse draft and the word", async () => {
  const calls = [];
  const t = await tab((draft, trigger, opts) => calls.push({ draft, trigger, opts }));
  const b = noteButton(t);
  assert.equal(b.hidden, true, "nothing chosen, nothing to note");
  assert.equal(await t.selectWord(16, 3), true);
  assert.equal(b.hidden, false);
  assert.equal(b.getAttribute("aria-label"), "Add note on verse 16 with this word");
  // In words since Featherboa's GK-23, so no tooltip; its name begins with them.
  assert.equal(b.textContent.trim(), "Add note");
  assert.equal(b.dataset.tip, undefined, "words, so no tooltip");
  assert.ok(b.querySelector("svg.icon"), "the note icon beside its words");
  assert.ok(b.classList.contains("kit-btn") && b.classList.contains("kit-btn--tinted"), "the kit's tinted button");
  assert.ok(b.previousElementSibling === t.el.querySelector(".desk-greek__find"), "beside Find this word");
  const chosen = t.el.querySelector(".desk-greek__w.is-selected").textContent;
  b.click();
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].draft, { bookKey: "john", chapter: 3, verse: 16, endVerse: 16 });
  assert.ok(calls[0].trigger === b, "the editor opens beside the button");
  assert.equal(calls[0].opts.body, `“${chosen}”\n`);
  // Letting the word go takes the button away.
  t.el.querySelector(".desk-greek__close").click();
  assert.equal(b.hidden, true);
});

test("a selection of the Greek: the button covers its verses and the words it touches, ahead of a chosen word", async () => {
  const calls = [];
  const t = await tab((draft, trigger, opts) => calls.push({ draft, opts }));
  await t.selectWord(1, 1);
  const words = [...t.el.querySelectorAll(".desk-greek__w")];
  const verseOf = (b) => {
    // A word's verse is the last verse number before it.
    let n = b;
    while (n) {
      n = n.previousElementSibling ?? n.parentElement?.previousElementSibling?.lastElementChild ?? null;
      if (n?.classList?.contains("desk-greek__vn")) return Number(n.dataset.vn);
    }
    return null;
  };
  // From the second-to-last word of verse 1 into the first word of verse 2,
  // starting partway into a word and ending at the very start of the next
  // word, which must not come in.
  const firstOf2 = words.findIndex((b) => verseOf(b) === 2);
  const from = words[firstOf2 - 2];
  const to = words[firstOf2 + 1];
  const sel = document.getSelection();
  const range = document.createRange();
  range.setStart(from.firstChild, 1);
  range.setEnd(to.firstChild, 0);
  sel.removeAllRanges();
  sel.addRange(range);
  document.dispatchEvent(new Event("selectionchange"));
  await settle(120);
  const b = noteButton(t);
  assert.equal(b.getAttribute("aria-label"), "Add note on verses 1–2 with the selected Greek");
  b.click();
  assert.deepEqual(calls[0].draft, { bookKey: "john", chapter: 3, verse: 1, endVerse: 2 });
  const body = calls[0].opts.body;
  assert.ok(body.startsWith(`“${from.textContent}`), body);
  assert.ok(body.includes(` 2 ${words[firstOf2].textContent}`), `verse 2's number before its first word: ${body}`);
  assert.ok(!body.includes(to.textContent), "a word at the selection's very edge stays out");
  // Clearing the selection goes back to the chosen word.
  sel.removeAllRanges();
  document.dispatchEvent(new Event("selectionchange"));
  await settle(120);
  assert.equal(b.getAttribute("aria-label"), "Add note on verse 1 with this word");
});

test("a selection also gets a small menu beside it, with that one choice", async () => {
  const calls = [];
  const t = await tab((draft, trigger, opts) => calls.push({ draft, trigger, opts }));
  await t.selectWord(16, 1);
  const menu = () => t.el.querySelector(".desk-greek__selmenu");
  // A chosen word alone gets no menu: the card's "Add note" serves it.
  assert.equal(menu(), null);
  const words = [...t.el.querySelectorAll(".desk-greek__w")];
  const scroller = t.el.querySelector(".desk-greek__scroller");
  const i = words.findIndex((b) => b.textContent === "ἠγάπησεν");
  const sel = document.getSelection();
  const select = () => {
    const range = document.createRange();
    range.setStart(words[i].firstChild, 0);
    range.setEnd(words[i + 2].firstChild, words[i + 2].firstChild.length);
    sel.removeAllRanges();
    sel.addRange(range);
    document.dispatchEvent(new Event("selectionchange"));
  };
  // Mid-drag it waits for the mouse button to come up.
  scroller.dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true, button: 0 }));
  select();
  await settle(120);
  assert.equal(menu(), null, "no menu while the button is held");
  document.dispatchEvent(new window.PointerEvent("pointerup", { bubbles: true }));
  await settle(120);
  assert.ok(menu(), "the menu shows once the button comes up");
  assert.ok(scroller.contains(menu()), "inside the scroller, so it scrolls with the words");
  const item = menu().querySelector("button");
  assert.equal(item.textContent, "Add note on verse 16");
  assert.ok(item.querySelector("svg.icon"), "the note icon");
  assert.ok(item.classList.contains("kit-row"), "the kit's row");
  assert.equal(item.tabIndex, -1, "never a tab stop: the card's Add note is the keyboard's way");
  item.click();
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].draft, { bookKey: "john", chapter: 3, verse: 16, endVerse: 16 });
  assert.ok(calls[0].opts.body.startsWith(`“${words[i].textContent} `));
  assert.ok(calls[0].opts.restoreFocus === words[i], "focus comes back to the first selected word");
  // Escape closes it, and it stays closed for that selection.
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(menu(), null);
  document.dispatchEvent(new Event("selectionchange"));
  await settle(120);
  assert.equal(menu(), null, "the same selection doesn't bring it back");
  // Clearing the selection takes it away for good; a new one brings it back.
  sel.removeAllRanges();
  document.dispatchEvent(new Event("selectionchange"));
  await settle(120);
  select();
  await settle(120);
  assert.ok(menu(), "a new selection shows it again");
  sel.removeAllRanges();
  document.dispatchEvent(new Event("selectionchange"));
  await settle(120);
  assert.equal(menu(), null, "gone with the selection");
});

test("a comma touching the selection's last word comes in only when the selection holds it", async () => {
  const calls = [];
  const t = await tab((draft, trigger, opts) => calls.push(opts.body));
  await t.selectWord(16, 1);
  const words = [...t.el.querySelectorAll(".desk-greek__w")];
  // The first word in John 3 with a comma after it, and two words before it.
  const at = words.findIndex((w) => w.nextSibling?.textContent.startsWith(","));
  const from = words[at - 2];
  const to = words[at];
  const plain = [from, words[at - 1], to].map((w) => w.textContent).join(" ");
  const sel = document.getSelection();
  const pick = async (endNode, endOffset) => {
    const range = document.createRange();
    range.setStart(from.firstChild, 0);
    range.setEnd(endNode, endOffset);
    sel.removeAllRanges();
    sel.addRange(range);
    document.dispatchEvent(new Event("selectionchange"));
    await settle(120);
    noteButton(t).click();
  };
  await pick(to.firstChild, to.firstChild.length);
  assert.ok(calls.at(-1).startsWith(`“${plain}”`), calls.at(-1));
  await pick(to.nextSibling, 1);
  assert.ok(calls.at(-1).startsWith(`“${plain},”`), calls.at(-1));
});

test("a word is an inline span acting as a button, so a selection's highlight has no seams; Enter and Space press it", async () => {
  const t = await tab(() => {});
  await t.selectWord(16, 1);
  const words = [...t.el.querySelectorAll(".desk-greek__w")];
  assert.ok(words.length > 0);
  assert.ok(words.every((w) => w.tagName === "SPAN" && w.getAttribute("role") === "button"), "never a <button>, which is always a box of its own");
  const signs = [...t.el.querySelectorAll(".desk-greek__sign")];
  assert.ok(signs.every((s) => s.tagName === "SPAN" && s.getAttribute("role") === "button"));
  const i = words.findIndex((w) => w.textContent === "κόσμον");
  const press = (key) => words[i].dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  assert.equal(press("Enter"), false, "Enter is taken");
  assert.equal(words[i].getAttribute("aria-pressed"), "true", "Enter chose the word");
  press(" ");
  assert.equal(words[i].getAttribute("aria-pressed"), "false", "Space, on the chosen word, lets it go");
});

test("destroy lets go of the document's selection events", async () => {
  const t = await tab(() => {});
  t.destroy();
  await t.selectWord(16, 3).catch(() => {});
  // A selection event after destroy changes nothing and throws nothing.
  document.dispatchEvent(new Event("selectionchange"));
  await settle(120);
});

// ── A draft chapter (E232; BVJ, 2026-11-27) ───────────────────────────────
// A draft has no LIT verses for a note to hang on, so it takes none, but the
// way in shows all the same, unavailable, with its reason: BVJ found the
// button simply missing on Acts 2 with "no explanation why it's missing."

const ACTS_2 = { bookKey: "acts", chapter: 2, label: "Acts 2" };
const REASON = "This chapter is still being translated, so it can’t take notes yet.";

test("the reason reads like the draft stub's sentence", () => {
  assert.equal(DRAFT_NOTE_REASON, REASON);
});

test("a draft: the chosen word's note button shows, unavailable, and says why", async () => {
  const t = await tab(null, { here: ACTS_2, noteUnavailable: "draft" });
  const b = noteButton(t);
  assert.ok(b, "the button is there on a draft");
  assert.equal(b.hidden, true, "nothing chosen, no button, as on a published chapter");
  assert.equal(await t.selectWord(33, 1), true);
  assert.equal(b.hidden, false, "it shows once a word is chosen");
  assert.equal(b.getAttribute("aria-disabled"), "true");
  assert.equal(b.disabled, false, "aria-disabled, not disabled, so it keeps its tab stop");
  assert.notEqual(b.tabIndex, -1);
  assert.equal(b.textContent.trim(), "Add note", "its words, as on a published chapter (GK-25)");
  assert.ok(b.querySelector("svg.icon"), "and its icon");
  assert.equal(b.getAttribute("aria-label"), "Add note on verse 33 with this word", "its name stays the action");
  // The reason is in words under it, for the eye, and is its description.
  const why = document.getElementById(b.getAttribute("aria-describedby"));
  assert.equal(why?.textContent, REASON, "its description is the reason");
  assert.ok(why.classList.contains("desk-greek__why") && !why.classList.contains("sr-only"), "shown, not only heard");
  assert.equal(why.hidden, false, "shown with the button");
  assert.ok(t.el.querySelector(".desk-greek__top").contains(why), "with it, under the strip's line (Q490)");
  assert.equal(b.dataset.tip, undefined, "words, so no tooltip");
  // Pressing it, by mouse or key, opens nothing and throws nothing (a
  // listener's throw reaches the window as an error event).
  const errors = [];
  const onError = (e) => errors.push(e.message);
  window.addEventListener("error", onError);
  b.focus();
  assert.ok(document.activeElement === b, "focusable");
  b.click();
  b.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  await settle(30);
  window.removeEventListener("error", onError);
  assert.deepEqual(errors, []);
  assert.equal(document.querySelector(".desk-editor"), null, "no note editor");
  // Letting the word go takes it away, and its reason, as on a published chapter.
  t.el.querySelector(".desk-greek__close").click();
  assert.equal(b.hidden, true);
  assert.equal(why.hidden, true);
});

test("a draft: selecting Greek opens the same menu, its one line unavailable with the reason beside it", async () => {
  const t = await tab(null, { here: ACTS_2, noteUnavailable: "draft" });
  await t.selectWord(33, 1);
  const words = [...t.el.querySelectorAll(".desk-greek__w")];
  const sel = document.getSelection();
  const range = document.createRange();
  // Three words from the chosen one, all in verse 33.
  const i = words.findIndex((w) => w.classList.contains("is-selected"));
  range.setStart(words[i].firstChild, 0);
  range.setEnd(words[i + 2].firstChild, words[i + 2].firstChild.length);
  sel.removeAllRanges();
  sel.addRange(range);
  document.dispatchEvent(new Event("selectionchange"));
  await settle(120);
  const menu = t.el.querySelector(".desk-greek__selmenu");
  assert.ok(menu, "the menu shows on a draft too");
  const item = menu.querySelector("button");
  assert.equal(item.getAttribute("aria-disabled"), "true");
  assert.equal(item.tabIndex, -1, "still never a tab stop");
  assert.equal(item.querySelector(".desk-title__label").textContent, "Add note on verse 33");
  const hint = item.querySelector(".desk-title__hint");
  assert.equal(hint.textContent, REASON, "the reason beside the line, for the eye");
  assert.equal(item.getAttribute("aria-describedby"), hint.id);
  // The menu is described by its unavailable line (describeUnavailable).
  const described = document.getElementById(menu.getAttribute("aria-describedby"));
  assert.equal(described?.textContent, "Add note on verse 33 is unavailable: this chapter is still being translated, so it can’t take notes yet.");
  const errors = [];
  const onError = (e) => errors.push(e.message);
  window.addEventListener("error", onError);
  item.click();
  await settle(30);
  window.removeEventListener("error", onError);
  assert.deepEqual(errors, [], "pressing it throws nothing");
  assert.equal(document.querySelector(".desk-editor"), null, "pressing it does nothing");
  assert.ok(t.el.querySelector(".desk-greek__selmenu"), "and the menu stays with the selection");
  // The card's Add note covers the selection too, unavailable.
  assert.equal(noteButton(t).getAttribute("aria-label"), "Add note on verse 33 with the selected Greek");
  assert.equal(noteButton(t).getAttribute("aria-disabled"), "true");
  sel.removeAllRanges();
  document.dispatchEvent(new Event("selectionchange"));
  await settle(120);
  assert.equal(t.el.querySelector(".desk-greek__selmenu"), null, "gone with the selection");
});

test("a published chapter's button is unchanged: no aria-disabled, no reason", async () => {
  const t = await tab(() => {});
  await t.selectWord(16, 3);
  const b = noteButton(t);
  assert.equal(b.getAttribute("aria-disabled"), null);
  assert.equal(b.getAttribute("aria-describedby"), null);
  assert.equal(t.el.querySelector(".desk-greek__why"), null, "no reason line");
  assert.equal(b.getAttribute("aria-label"), "Add note on verse 16 with this word");
});

// ── The note editor, opened with the Greek ─────────────────────────────────

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const DRAFT = { bookKey: "john", chapter: 3, verse: 16, endVerse: 16 };

function editor({ startBody = null, saved = [] } = {}) {
  resetDom();
  const trigger = document.body.appendChild(document.createElement("button"));
  const store = { save: async (r) => saved.push(r) };
  const panel = openNoteEditor({ trigger, store, ctx, ref: "John 3:16", draft: DRAFT, text: () => null, startBody });
  return { panel, body: panel.querySelector("textarea"), saved };
}

test("the editor opens with the Greek and the cursor after it", () => {
  const { body } = editor({ startBody: "“ἠγάπησεν”\n" });
  assert.equal(body.value, "“ἠγάπησεν”\n");
  assert.equal(document.activeElement, body);
  assert.equal(body.selectionStart, body.value.length);
  assert.equal(body.selectionEnd, body.value.length);
});

test("closing with nothing added asks nothing: the Greek is the starting point", () => {
  const { panel } = editor({ startBody: "“ἠγάπησεν”\n" });
  panel.querySelector(".desk-editor__cancel").click();
  assert.equal(panel.isConnected, false);
});

test("the saved note is the same kind with the same fields as one made from a verse number", async () => {
  const fromGreek = editor({ startBody: "“ἠγάπησεν”\n" });
  fromGreek.body.value += "Loved: an aorist.";
  fromGreek.panel.querySelector(".desk-editor__save").click();
  await settle(10);
  const [g] = fromGreek.saved;
  assert.ok(g, "saved");
  assert.equal(g.body, "“ἠγάπησεν”\nLoved: an aorist.");

  const plain = editor();
  plain.body.value = "Loved: an aorist.";
  plain.panel.querySelector(".desk-editor__save").click();
  await settle(10);
  const [p] = plain.saved;
  assert.equal(g.kind, p.kind);
  assert.deepEqual(Object.keys(g).sort(), Object.keys(p).sort(), "no field of its own");
  assert.equal(g.verse, 16);
  assert.equal(g.endVerse, 16);
  assert.equal("quote" in g, false, "a whole-verse note: no quote of LIT words");
});

test("a note saved with only the Greek drops the blank line after it", async () => {
  const { panel, saved } = editor({ startBody: "“ἠγάπησεν”\n" });
  panel.querySelector(".desk-editor__save").click();
  await settle(10);
  assert.equal(saved[0].body, "“ἠγάπησεν”");
});

test("a kept draft for the verse comes back only when it began with the same Greek", () => {
  const kept = (body) =>
    sessionStorage.setItem("lit-desk-note-draft", JSON.stringify({ key: draftKey(), body, marker: "note" }));
  // The key the editor writes for this draft, read back from a first editor.
  let key = null;
  const draftKey = () => key;
  {
    const { body } = editor();
    body.value = "x";
    body.dispatchEvent(new Event("input", { bubbles: true }));
    key = JSON.parse(sessionStorage.getItem("lit-desk-note-draft")).key;
    closePanel({ force: true });
  }
  kept("“λόγος”\nmy earlier words");
  assert.equal(editor({ startBody: "“ἠγάπησεν”\n" }).body.value, "“ἠγάπησεν”\n", "another word's draft stays put");
  closePanel({ force: true });
  kept("“ἠγάπησεν”\nmy earlier words");
  assert.equal(editor({ startBody: "“ἠγάπησεν”\n" }).body.value, "“ἠγάπησεν”\nmy earlier words");
});

/** Three panes' strip, for fitStrip: too little room for the word, both buttons, and Close. */
function foldStrip(t) {
  const at = (sel) => t.el.querySelector(sel);
  const width = (n, w) => Object.defineProperty(n, "offsetWidth", { configurable: true, get: () => (n.hidden ? 0 : w) });
  Object.defineProperty(at(".desk-greek__bar"), "clientWidth", { configurable: true, get: () => 300 });
  width(at(".desk-greek__word"), 60);
  width(at(".desk-greek__actions"), 270);
  width(at(".desk-greek__close"), 36);
}
const moreMenu = () => document.querySelector('[role="menu"][aria-label="More for this word"]');

test("where the strip's buttons fold, More ends with Add note, which opens the editor beside More (Q490)", async () => {
  const calls = [];
  const t = await tab((draft, trigger, opts) => calls.push({ draft, trigger, opts }));
  foldStrip(t);
  assert.equal(await t.selectWord(16, 3), true);
  const fold = t.el.querySelector(".desk-greek__fold");
  assert.equal(fold.hidden, false, "folded");
  fold.click();
  const items = [...moreMenu().querySelectorAll('[role="menuitem"]')];
  assert.deepEqual(items.map((b) => b.dataset.key).slice(-1), ["note"], "the note last");
  assert.ok(items.length > 1 && moreMenu().querySelector(".desk-tabmenu__rule"), "under a rule, after the searches");
  const note = items.at(-1);
  assert.equal(note.querySelector(".desk-tabmenu__label").textContent, "Add note");
  assert.equal(note.getAttribute("aria-label"), "Add note on verse 16 with this word", "named as the button is");
  assert.equal(note.getAttribute("aria-disabled"), null);
  const chosen = t.el.querySelector(".desk-greek__w.is-selected").textContent;
  note.click();
  assert.equal(moreMenu(), null, "the menu closes");
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].draft, { bookKey: "john", chapter: 3, verse: 16, endVerse: 16 });
  assert.ok(calls[0].trigger === fold, "the editor opens beside More, the button that stays");
  assert.equal(calls[0].opts.body, `“${chosen}”\n`);
});

test("a draft: More's Add note is unavailable, its reason beside it, and opens nothing (Q490, E232)", async () => {
  const t = await tab(null, { here: ACTS_2, noteUnavailable: "draft" });
  foldStrip(t);
  await t.selectWord(33, 1);
  const fold = t.el.querySelector(".desk-greek__fold");
  assert.equal(fold.hidden, false, "folded");
  assert.equal(t.el.querySelector(".desk-greek__why").hidden, false, "the reason's line is drawn under the strip only while its button shows (CSS hides it folded)");
  fold.click();
  const note = moreMenu().querySelector('[data-key="note"]');
  assert.equal(note.getAttribute("aria-disabled"), "true");
  const hint = note.querySelector(".desk-tabmenu__hint");
  assert.equal(hint.textContent, REASON);
  assert.equal(note.getAttribute("aria-describedby"), hint.id);
  note.click();
  await settle(30);
  assert.equal(document.querySelector(".desk-editor"), null, "no note editor");
  assert.ok(moreMenu(), "and the menu stays, as an unavailable line leaves it");
  moreMenu().querySelector('[role="menuitem"]').dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  fold.blur(); // its tooltip's watch would keep the process alive (tip.js)
});
