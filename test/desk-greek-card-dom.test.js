// The Greek tab's word card (Featherboa's Phase 12; SITE-FEATHERBOA.md, "A
// word's card," GK-01, GK-09 to GK-19, GK-27, GK-41; laid out again by Q490),
// driven in happy-dom over the committed Greek files: the hint and the close
// button, the strip and its fold into More, the dictionary form with its
// transliteration and the chapter's count, Find this word's searches and
// what they ask Study for, In the LIT here's glossary line, the
// text-critical sign's line, the Dictionary's two choices, its senses'
// order, and where its caveat stands.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import { W } from "../src/lib/desk-greek.mjs";
import { parsingQuery } from "../src/lib/greek-detect.mjs";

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

const HERE = { bookKey: "john", chapter: 1, label: "John 1" };
const DOC = JSON.parse(readFileSync(new URL("greek/text/john-1.json", publicRoot), "utf8"));
const WORDS = DOC.paragraphs.flat();
const wordAt = (verse, t) => WORDS.find((w) => w[W.verse] === verse && w[W.t] === t);
const TAB_ID = "greek-7";

/** The tab over John 1, with `text` as the LIT's chapter on the page. */
async function tab({ text = "", terms = null } = {}) {
  resetDom();
  localStorage.removeItem("lit-desk-lexicon");
  document.body.innerHTML = `${terms ? `<script type="application/json" id="term-lens-data">${JSON.stringify(terms)}</script>` : ""}
    <article class="chapter"><div class="chapter-paragraphs">${text}</div></article>`;
  const t = createGreekTab({ here: HERE, visible: () => true, tabId: TAB_ID });
  document.body.append(t.el);
  await t.render();
  await settle(30);
  return { t, $: (sel) => t.el.querySelector(sel) };
}

const findMenu = () => document.querySelector('[role="menu"][aria-label="Find this word"]');

/** Every lit:desk-search the card sends, each taken by "Study" as desk-page.js does. */
function catchSearches() {
  const asked = [];
  const take = (e) => {
    asked.push({ ...e.detail });
    e.preventDefault();
  };
  document.addEventListener("lit:desk-search", take);
  return { asked, stop: () => document.removeEventListener("lit:desk-search", take) };
}

test("with no word chosen the card is the hint alone, and the tab's title is read, not seen (GK-01)", async () => {
  const { $ } = await tab();
  const title = $(".desk-greek__title");
  assert.equal(title.textContent, "John 1 in Greek");
  assert.ok(title.classList.contains("sr-only"));
  const hint = $(".desk-greek__hint");
  assert.equal(hint.hidden, false);
  assert.match(hint.textContent, /^Select a word to see its dictionary entry\./);
  for (const sel of [".desk-greek__more", ".desk-greek__dict", ".desk-greek__close", ".desk-greek__find", ".desk-greek__actions"]) {
    assert.equal($(sel).hidden, true, `${sel} waits for a word`);
  }
});

test("a word's top row: the word, its dictionary form and that form's transliteration, and the close button (GK-09)", async () => {
  const { t, $ } = await tab();
  assert.equal(await t.selectWord(1, 5), true);
  const head = $(".desk-greek__word");
  assert.equal(head.textContent, "λόγος");
  assert.equal(head.lang, "grc");
  const lemma = $(".desk-greek__lemma");
  assert.equal(lemma.querySelector(".sr-only")?.textContent, "Dictionary form: ");
  assert.equal(lemma.querySelector(".desk-greek__lemma-form").textContent, "λόγος");
  assert.equal(lemma.querySelector(".desk-greek__lemma-form").lang, "grc");
  assert.equal(lemma.querySelector(".desk-greek__translit").textContent, "logos", "the glossary's spelling");
  assert.equal($(".desk-greek__hint").hidden, true, "the hint goes with a word");
  const close = $(".desk-greek__close");
  assert.equal(close.hidden, false);
  assert.ok(close.classList.contains("kit-icon"), "the kit's icon button");
  assert.equal(close.getAttribute("aria-label"), "Close the word’s details");
  assert.ok(close.querySelector("svg.icon"));

  // Form: the parsing in words, MorphGNT's code beside it (GK-10).
  const w = wordAt(1, 5);
  assert.equal($(".desk-greek__form .desk-greek__code").textContent, [w[W.pos], w[W.parse]].filter(Boolean).join(" "));

  // εἰμί reads "eimi," the glossary's way, not search's.
  await t.selectWord(1, 3);
  assert.equal($(".desk-greek__lemma .desk-greek__translit").textContent, "eimi");

  // Closing gives the hint back and focus to the word.
  const chosen = t.el.querySelector(".desk-greek__w.is-selected");
  close.click();
  assert.equal($(".desk-greek__hint").hidden, false);
  assert.equal($(".desk-greek__more").hidden, true);
  assert.equal(close.hidden, true);
  assert.equal($(".desk-greek__word").textContent, "");
  assert.ok(document.activeElement === chosen, "focus goes back to the word");
});

test("Find this word offers the word's four searches, its Greek marked as Greek (GK-18, GK-41)", async () => {
  const { t, $ } = await tab();
  await t.selectWord(1, 5);
  const find = $(".desk-greek__find");
  assert.equal(find.hidden, false);
  assert.equal($(".desk-greek__actions").hidden, false);
  assert.ok(find.classList.contains("kit-btn") && find.classList.contains("kit-btn--tinted"));
  assert.equal(find.getAttribute("aria-haspopup"), "menu");
  find.click();
  const menu = findMenu();
  assert.ok(menu);
  assert.equal(find.getAttribute("aria-expanded"), "true");
  const items = [...menu.querySelectorAll('[role="menuitem"]')];
  assert.deepEqual(items.map((b) => b.dataset.key), ["form", "lemma", "strong", "parsing"]);
  assert.deepEqual(items.map((b) => b.querySelector(".desk-tabmenu__label").textContent), [
    "This form, λόγος",
    "Every form of λόγος",
    "Strong’s G3056",
    "Words parsed the same",
  ]);
  for (const b of items.slice(0, 2)) assert.equal(b.querySelector('[lang="grc"]')?.textContent, "λόγος");
  assert.ok(document.activeElement === items[0], "focus goes to the first line");

  // Escape puts it away and gives focus back to the button.
  items[0].dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  assert.ok(!findMenu(), "closed");
  assert.equal(find.getAttribute("aria-expanded"), "false");
  assert.ok(document.activeElement === find);

  // Never a fifth line, and no line twice, for any word of the verse.
  for (const w of WORDS.filter((x) => x[W.verse] === 1)) {
    await t.selectWord(1, w[W.t]);
    find.click();
    const keys = [...findMenu().querySelectorAll('[role="menuitem"]')].map((b) => b.dataset.key);
    assert.ok(keys.length >= 1 && keys.length <= 4, `${w[W.text]}: ${keys}`);
    assert.equal(new Set(keys).size, keys.length);
    find.click();
    assert.ok(!findMenu());
  }

  // Choosing another word closes an open menu: its searches were the last word's.
  await t.selectWord(1, 5);
  find.click();
  assert.ok(findMenu());
  await t.selectWord(1, 2);
  assert.ok(!findMenu());
});

test("a search from the card asks Study for a Search tab right after this one (GK-19)", async () => {
  const { t, $ } = await tab();
  const { asked, stop } = catchSearches();
  try {
    await t.selectWord(1, 5);
    const find = $(".desk-greek__find");
    const run = (key) => {
      find.click();
      findMenu().querySelector(`[data-key="${key}"]`).click();
      assert.ok(!findMenu(), `${key}: the menu closes`);
    };
    run("form");
    run("lemma");
    run("strong");
    run("parsing");
    const w = wordAt(1, 5);
    assert.deepEqual(asked, [
      { q: "λόγος", tab: "greek", exact: true, prefer: "λόγος", after: TAB_ID },
      { q: "λόγος", tab: "greek", exact: false, prefer: "λόγος", after: TAB_ID },
      { q: "G3056", tab: "greek", exact: false, prefer: "λόγος", after: TAB_ID },
      { q: parsingQuery(w[W.pos], w[W.parse]), tab: "greek", exact: false, prefer: null, after: TAB_ID },
    ]);
    // A word MACULA numbers apart from its lemma searches its own (GK8-1).
    asked.length = 0;
    const own = WORDS.find((x) => x[9] && DOC.lemmas[x[W.lemma]]?.[1] !== x[9]);
    await t.selectWord(own[W.verse], own[W.t]);
    run("strong");
    assert.equal(asked[0].q, own[9]);
  } finally {
    stop();
  }
});

test("the word, its dictionary form, and its Strong's number are links to their searches, beside the menu (Q458)", async () => {
  const { t, $ } = await tab();
  const { asked, stop } = catchSearches();
  const press = (a, init = {}) =>
    a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }));
  try {
    await t.selectWord(1, 5);
    const links = () => [...t.el.querySelectorAll(".desk-greek__word a, .desk-greek__lemma a")];
    assert.deepEqual(links().map((a) => a.textContent), ["λόγος", "λόγος", "Strong’s G3056"]);
    const count = WORDS.filter((x) => x[W.lemma] === wordAt(1, 5)[W.lemma]).length;
    assert.equal($(".desk-greek__lemma").textContent, `Dictionary form: λόγος logos · Strong’s G3056 · ${count} in this chapter`);
    // What each finds is its description, since two can read the same.
    assert.deepEqual(
      links().map((a) => t.el.querySelector(`#${a.getAttribute("aria-describedby")}`).textContent),
      ["Find this form", "Find every form", "Find this Strong’s number"],
    );
    // Real links: the form alone is /search's "=".
    assert.deepEqual(links().map((a) => a.getAttribute("href")), [
      `/search/?q=${encodeURIComponent("=λόγος")}&mode=greek`,
      `/search/?q=${encodeURIComponent("λόγος")}&mode=greek`,
      "/search/?q=G3056&mode=greek",
    ]);
    for (const a of links()) press(a);
    assert.deepEqual(asked, [
      { q: "λόγος", tab: "greek", exact: true, prefer: "λόγος", after: TAB_ID },
      { q: "λόγος", tab: "greek", exact: false, prefer: "λόγος", after: TAB_ID },
      { q: "G3056", tab: "greek", exact: false, prefer: "λόγος", after: TAB_ID },
    ]);
    const keep = (e) => e.preventDefault(); // happy-dom would follow it
    document.addEventListener("click", keep);
    for (const a of links()) press(a, { ctrlKey: true });
    document.removeEventListener("click", keep);
    assert.equal(asked.length, 3, "a modified click is the browser's");

    // A word MACULA numbers apart from its lemma shows and finds its own (GK8-1).
    const own = WORDS.find((x) => x[9] && DOC.lemmas[x[W.lemma]]?.[1] !== x[9]);
    await t.selectWord(own[W.verse], own[W.t]);
    assert.equal($(".desk-greek__strong").textContent, `Strong’s ${own[9]}`);

    // The menu keeps its four.
    await t.selectWord(1, 5);
    $(".desk-greek__find").click();
    assert.equal(findMenu().querySelectorAll('[role="menuitem"]').length, 4);
    $(".desk-greek__find").click();
  } finally {
    stop();
  }
});

test("the chapter's count follows the dictionary form, with no link of its own: the form's is the search for every place (GK-17, Q490)", async () => {
  const { t, $ } = await tab();
  await t.selectWord(1, 5);
  const count = WORDS.filter((x) => x[W.lemma] === wordAt(1, 5)[W.lemma]).length;
  const said = $(".desk-greek__lemma .desk-greek__count");
  assert.equal(said.textContent, `${count} in this chapter`);
  assert.equal(said.querySelector("a"), null, "words, not a link");
  assert.equal($(".desk-greek__lemma-form").getAttribute("href"), `/search/?q=${encodeURIComponent("λόγος")}&mode=greek`);
  // No Elsewhere row, and no "Every place it appears" beside the form's link.
  assert.equal($(".desk-greek__elsewhere"), null);
  assert.equal($(".desk-greek__every"), null);
  assert.doesNotMatch(t.el.querySelector(".desk-greek__details").textContent, /Elsewhere|Every place it appears/);
});

test("In the LIT here: the glossary's line, gone for any other word, and never the verse's footnotes (GK-11, GK-13, Q454)", async () => {
  const text = `<p><span data-verse="1"><sup class="vn" id="v1">1</sup> In the beginning<sup class="fn-ref"><a href="#fn-a">a</a></sup> was the Word,<sup class="fn-ref"><a href="#fn-b">b</a></sup></span>
    <span data-verse="2"><sup class="vn" id="v2">2</sup> who was with God in the beginning.</span></p>`;
  const terms = { terms: { logos: { title: "Word", lemmas: ["λόγος"] } }, marks: [{ id: "logos", v: 1, text: "Word" }] };
  const { t, $ } = await tab({ text, terms });
  await t.selectWord(1, 5);
  const lit = $(".desk-greek__lit");
  const rows = $(".desk-greek__rows");
  assert.equal(rows.hidden, false);
  const line = lit.querySelector(".desk-greek__lit-line");
  assert.equal(line.textContent, "Rendered here as “Word.” Glossary: Word");
  assert.equal(line.querySelector("a").getAttribute("href"), "/glossary/#logos");
  assert.equal(lit.children.length, 1, "the glossary's line alone");
  assert.doesNotMatch(lit.textContent, /footnote/i);

  // ἀρχή is no glossary term, so the row goes, and its list with it, though
  // verse 1 has footnotes.
  await t.selectWord(1, 2);
  assert.equal(rows.hidden, true);
  assert.equal(lit.childNodes.length, 0);
});

test("a word beside a text-critical sign says so, with a way to the note (GK-27)", async () => {
  const { t, $ } = await tab();
  const signed = WORDS.find((w) => /[⸀-⸏]/.test(w[W.pre] + w[W.post]));
  await t.selectWord(signed[W.verse], signed[W.t]);
  const line = $(".desk-greek__appline");
  assert.equal(line.hidden, false);
  assert.equal(line.textContent, "This word carries a text-critical sign. Show note");
  const show = line.querySelector("button.desk-greek__to-note");
  assert.ok(show.classList.contains("kit-inline"));
  show.click();
  assert.ok(document.activeElement?.classList.contains("desk-greek__app-item"), "focus goes to the note");
  // A word without one has no line.
  await t.selectWord(1, 5);
  assert.equal(line.hidden, true);
});

test("the Dictionary is a row of two choices: one Tab stop, the arrows pick, and the choice is kept (GK-14, GK-16)", async () => {
  const { t, $ } = await tab();
  await t.selectWord(1, 5);
  const dict = $(".desk-greek__dict");
  assert.equal(dict.hidden, false);
  const group = dict.querySelector('[role="radiogroup"]');
  assert.equal(document.getElementById(group.getAttribute("aria-labelledby"))?.textContent, "Dictionary");
  const [ubs, step] = [...group.querySelectorAll('[role="radio"]')];
  assert.deepEqual([ubs.textContent, step.textContent], ["UBS dictionary", "STEPBible"]);
  assert.ok(ubs.classList.contains("kit-tab") && step.classList.contains("kit-tab"));
  assert.ok(group.classList.contains("kit-segments"), "the kit's outlined row (Q398)");
  assert.ok([ubs, step].every((r) => r.querySelector(".kit-chosen[aria-hidden='true'] svg")), "its check, drawn on the chosen one");
  const state = () => [ubs, step].map((r) => `${r.getAttribute("aria-checked")}/${r.tabIndex}`);
  assert.deepEqual(state(), ["true/0", "false/-1"], "UBS first, one Tab stop");
  await settle(30);
  assert.ok($(".desk-greek__lex .desk-greek__ubs"), "the UBS entry");

  const key = (on, k) => on.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  ubs.focus();
  key(ubs, "ArrowRight");
  assert.deepEqual(state(), ["false/-1", "true/0"]);
  assert.ok(document.activeElement === step);
  assert.equal(localStorage.getItem("lit-desk-lexicon"), "step", "kept for every tab");
  await settle(30);
  assert.ok($(".desk-greek__lex .desk-greek__step"), "the STEPBible entry");
  key(step, "Home");
  assert.deepEqual(state(), ["true/0", "false/-1"]);
  key(ubs, "End");
  assert.deepEqual(state(), ["false/-1", "true/0"]);
  key(step, "ArrowLeft");
  key(ubs, "ArrowLeft");
  assert.deepEqual(state(), ["false/-1", "true/0"], "the arrows wrap");
  ubs.click();
  assert.deepEqual(state(), ["true/0", "false/-1"]);
  assert.equal(localStorage.getItem("lit-desk-lexicon"), null);

  // The caveat is the row's (GK-16).
  assert.equal(dict.querySelector(".desk-greek__caveat").textContent, "A lexicon and the LIT can differ. The LIT’s footnotes give its reasons.");
});

/**
 * Lays the strip's line out as a browser would, for fitStrip: the room on
 * its line, and each part's width. A hidden part measures 0, as it would.
 */
function layStrip(t, { room, word = 60, actions = 270, close = 36 }) {
  const at = (sel) => t.el.querySelector(sel);
  const width = (n, w) => Object.defineProperty(n, "offsetWidth", { configurable: true, get: () => (n.hidden ? 0 : w) });
  Object.defineProperty(at(".desk-greek__bar"), "clientWidth", { configurable: true, get: () => room });
  width(at(".desk-greek__word"), word);
  width(at(".desk-greek__actions"), actions);
  width(at(".desk-greek__close"), close);
}

test("the card's order (Q490): the strip with the word, its actions, and Close; the dictionary form, the parsing, and the LIT; then the Dictionary", async () => {
  const text = `<p><span data-verse="1"><sup class="vn" id="v1">1</sup> In the beginning was the Word,</span></p>`;
  const terms = { terms: { logos: { title: "Word", lemmas: ["λόγος"] } }, marks: [{ id: "logos", v: 1, text: "Word" }] };
  const { t, $ } = await tab({ text, terms });
  assert.equal($(".desk-greek__top").hidden, true, "no word, no strip");
  await t.selectWord(1, 5);
  const details = $(".desk-greek__details");
  const shown = [...details.children].filter((n) => !n.hidden && !n.classList.contains("sr-only"));
  assert.deepEqual(shown.map((n) => n.className), ["desk-greek__top", "desk-greek__more", "desk-greek__dict"]);
  assert.equal($(".desk-greek__hint").hidden, true);
  // The strip: one line of the word, Find this word, and Close (More waits for a fold).
  const bar = $(".desk-greek__bar");
  assert.ok(bar.parentElement === $(".desk-greek__top"));
  const inBar = [...bar.querySelectorAll(".desk-greek__word, .desk-greek__find, .desk-greek__fold, .desk-greek__close")];
  assert.deepEqual(inBar.map((n) => n.className.split(" ").pop()), ["desk-greek__word", "desk-greek__find", "desk-greek__fold", "desk-greek__close"]);
  assert.equal($(".desk-greek__fold").hidden, true);
  // Under it: the dictionary form's line, the parsing's, with no "Form" label, and the LIT's row.
  const more = [...$(".desk-greek__more").children].filter((n) => !n.hidden);
  assert.deepEqual(more.map((n) => n.className), ["desk-greek__lemma", "desk-greek__form", "desk-greek__rows"]);
  assert.equal($(".desk-greek__form").tagName, "P");
  assert.deepEqual([...t.el.querySelectorAll(".desk-greek__label")].map((n) => n.textContent), ["In the LIT here"]);
  // The Dictionary's name and its choices share its first line.
  const dictBar = $(".desk-greek__dict").firstElementChild;
  assert.ok(dictBar.classList.contains("desk-greek__dict-bar"));
  assert.deepEqual([...dictBar.children].map((n) => n.className.split(" ").pop()), ["desk-greek__dict-head", "desk-greek__switch"]);
  // Closing takes the strip away with the word.
  $(".desk-greek__close").click();
  assert.equal($(".desk-greek__top").hidden, true);
});

test("a sense leads with its glosses, then its definition, then its domain; the caveat follows the first meaning (Q490)", async () => {
  const { t, $ } = await tab();
  await t.selectWord(1, 5);
  await settle(30);
  const ubs = $(".desk-greek__lex .desk-greek__ubs");
  assert.ok(ubs, "the UBS entry");
  for (const sense of ubs.querySelectorAll(".desk-greek__sense")) {
    const parts = [...sense.children].filter((n) => n.tagName === "P").map((n) => n.className);
    const order = ["desk-greek__glosses", "desk-greek__def", "desk-greek__sense-head"].filter((c) => parts.includes(c));
    assert.deepEqual(parts, order, "glosses, definition, domain");
  }
  const caveat = $(".desk-greek__caveat");
  const heads = [...ubs.querySelectorAll(".desk-greek__senses-head")].map((h) => h.textContent);
  assert.equal(heads[0], "At this word");
  assert.ok(caveat.previousElementSibling?.matches(".desk-greek__senses"), "after At this word's sense");
  assert.equal(caveat.previousElementSibling.previousElementSibling.textContent, "At this word");
  if (heads.includes("Other senses")) assert.equal(caveat.nextElementSibling.textContent, "Other senses");

  // STEPBible's: after its first brief entry, before the full LSJ.
  $('.desk-greek__switch [data-lexicon="step"]').click();
  await settle(30);
  const step = $(".desk-greek__lex .desk-greek__step");
  assert.ok(step, "the STEPBible entry");
  assert.ok(caveat.parentElement === step);
  assert.ok(caveat.previousElementSibling?.matches(".desk-greek__entry"), "after the brief entry");
  assert.ok(caveat.previousElementSibling === step.querySelector(".desk-greek__entry"), "the first one");
  $('.desk-greek__switch [data-lexicon="ubs"]').click();
  await settle(30);

  // While another word's entry loads, the caveat waits under the box, never lost.
  await t.selectWord(1, 2);
  assert.ok($(".desk-greek__dict").contains(caveat));
  await settle(30);
  assert.ok($(".desk-greek__lex").contains(caveat));
});

test("where the word, its two actions, and Close don't fit on the strip's line, the actions fold into More, with the same searches (Q490)", async () => {
  const { t, $ } = await tab();
  const top = $(".desk-greek__top");
  const fold = $(".desk-greek__fold");
  layStrip(t, { room: 480 });
  await t.selectWord(1, 5);
  assert.equal(top.classList.contains("desk-greek__top--folded"), false, "two panes: room for all four");
  assert.equal(fold.hidden, true);

  // Three panes: 60 + 270 + 36 is past 300.
  layStrip(t, { room: 300 });
  await t.selectWord(1, 2);
  assert.ok(top.classList.contains("desk-greek__top--folded"));
  assert.equal(fold.hidden, false);
  assert.ok(fold.classList.contains("kit-icon"), "the kit's icon button: More may stand alone");
  assert.equal(fold.getAttribute("aria-label"), "More for this word");
  assert.equal(fold.dataset.tip, "More for this word");
  assert.equal(fold.getAttribute("aria-haspopup"), "menu");
  fold.click();
  const menu = document.querySelector('[role="menu"][aria-label="More for this word"]');
  assert.ok(menu);
  assert.equal(fold.getAttribute("aria-expanded"), "true");
  const keys = [...menu.querySelectorAll('[role="menuitem"]')].map((b) => b.dataset.key);
  assert.deepEqual(keys, ["form", "lemma", "strong", "parsing"], "Find this word's four; no note without a notebook");
  assert.equal(menu.querySelector(".desk-tabmenu__rule"), null);
  const items = [...menu.querySelectorAll('[role="menuitem"]')];
  items[0].dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  assert.equal(document.querySelector('[role="menu"][aria-label="More for this word"]'), null);
  assert.ok(document.activeElement === fold, "focus goes back to More");
  fold.blur(); // its tooltip, shown with the focus, would keep the test's process alive (tip.js's watch)

  // Room again, and the buttons come back.
  layStrip(t, { room: 480 });
  await t.selectWord(1, 5);
  assert.equal(top.classList.contains("desk-greek__top--folded"), false);
  assert.equal(fold.hidden, true);

  // A strip not laid out (a tab not shown) never folds.
  layStrip(t, { room: 0 });
  await t.selectWord(1, 2);
  assert.equal(fold.hidden, true);
});
