// The Greek tab's word card (Featherboa's Phase 12; SITE-FEATHERBOA.md, "A
// word's card," GK-01, GK-09 to GK-19, GK-27, GK-41), driven in happy-dom over the
// committed Greek files: the hint and the close button, the dictionary form
// with its transliteration, Find this word's searches and what they ask
// Study for, Elsewhere's count and link, In the LIT here's
// glossary line, the text-critical sign's line, and the Dictionary's two
// choices.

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
    const links = () => [...t.el.querySelectorAll(".desk-greek__top a")];
    assert.deepEqual(links().map((a) => a.textContent), ["λόγος", "λόγος", "Strong’s G3056"]);
    assert.equal($(".desk-greek__lemma").textContent, "Dictionary form: λόγος logos · Strong’s G3056");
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

test("Elsewhere counts the dictionary form in the chapter and finds every place beside this tab (GK-17)", async () => {
  const { t, $ } = await tab();
  const { asked, stop } = catchSearches();
  try {
    await t.selectWord(1, 5);
    const row = $(".desk-greek__elsewhere");
    assert.equal(row.parentElement.hidden, false);
    const count = WORDS.filter((x) => x[W.lemma] === wordAt(1, 5)[W.lemma]).length;
    assert.ok(row.textContent.startsWith(`${count} in this chapter · `), row.textContent);
    const every = row.querySelector("a.desk-greek__every");
    assert.equal(every.textContent, "Every place it appears →");
    assert.equal(every.getAttribute("href"), `/search/?q=${encodeURIComponent("λόγος")}&mode=greek`);

    // A plain click asks Study; a modified one is the browser's (a new tab).
    let leftToBrowser = null;
    const after = (e) => {
      leftToBrowser = !e.defaultPrevented;
      e.preventDefault(); // happy-dom would follow it
    };
    document.addEventListener("click", after);
    every.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
    assert.equal(leftToBrowser, false);
    assert.deepEqual(asked, [{ q: "λόγος", tab: "greek", exact: false, prefer: "λόγος", after: TAB_ID }]);
    every.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ctrlKey: true }));
    assert.equal(leftToBrowser, true);
    assert.equal(asked.length, 1, "nothing asked of Study");
    document.removeEventListener("click", after);
  } finally {
    stop();
  }
});

test("In the LIT here: the glossary's line, gone for any other word, and never the verse's footnotes (GK-11, GK-13, Q454)", async () => {
  const text = `<p><span data-verse="1"><sup class="vn" id="v1">1</sup> In the beginning<sup class="fn-ref"><a href="#fn-a">a</a></sup> was the Word,<sup class="fn-ref"><a href="#fn-b">b</a></sup></span>
    <span data-verse="2"><sup class="vn" id="v2">2</sup> who was with God in the beginning.</span></p>`;
  const terms = { terms: { logos: { title: "Word", lemmas: ["λόγος"] } }, marks: [{ id: "logos", v: 1, text: "Word" }] };
  const { t, $ } = await tab({ text, terms });
  await t.selectWord(1, 5);
  const lit = $(".desk-greek__lit");
  assert.equal(lit.parentElement.hidden, false);
  const line = lit.querySelector(".desk-greek__lit-line");
  assert.equal(line.textContent, "Rendered here as “Word.” Glossary: Word");
  assert.equal(line.querySelector("a").getAttribute("href"), "/glossary/#logos");
  assert.equal(lit.children.length, 1, "the glossary's line alone");
  assert.doesNotMatch(lit.textContent, /footnote/i);

  // ἀρχή is no glossary term, so the row goes, though verse 1 has footnotes.
  await t.selectWord(1, 2);
  assert.equal(lit.parentElement.hidden, true);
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
