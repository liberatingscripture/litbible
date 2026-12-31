// test/footnote-head.test.js
//
// src/lib/footnote-head.mjs: what heads a footnote's card (BDR, 2026-12-01,
// E234), read at build from a chapter's HTML, for Home's "Conversation"
// note. The Read page's card finds the same word in the browser
// (`wordBefore`, src/scripts/margin-footnote.js), so the last test reads
// every footnote of every chapter both ways and holds them to one word.
// Compare strings, never two elements.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

import { resetDom } from "./helpers/browser-env.mjs";
import { prepareStudyParagraph } from "../src/lib/chapter-html.ts";
import { WORD_AT_END, footnoteHead } from "../src/lib/footnote-head.mjs";

const CHAPTERS = new URL("../src/data/chapters/", import.meta.url);
const chapterOf = (name) => JSON.parse(readFileSync(new URL(name, CHAPTERS), "utf8"));

/** A chapter's text as the Read page draws it (ChapterText.astro). */
function prepared(data, book, chapter) {
  const seen = new Set();
  const state = { currentVerse: null };
  return data.paragraphs.map((p) => `<div class="p">${prepareStudyParagraph(p, book, chapter, seen, state)}</div>`).join("");
}

/**
 * The word the card's `wordBefore` finds in a browser: of the text nodes
 * before the letter's superscript, in the page's order and in no
 * superscript, the last that ends in a word. Walked by hand, since
 * happy-dom 21's TreeWalker.previousNode loses its place after a node it
 * passes over (an inner `let node` hides the outer one), so `wordBefore`
 * run here stops early or wanders off (1 Corinthians 10's j, “fun”); a
 * browser's walker keeps the DOM's order, as this does.
 */
function cardWord(box, a) {
  const sup = a.closest("sup") ?? a;
  const texts = [];
  const walk = (node) => {
    for (const child of node.childNodes) {
      if (child === sup) return true;
      if (child.nodeType === 3) {
        if (!child.parentElement?.closest("sup")) texts.push(child.data);
      } else if (walk(child)) return true;
    }
    return false;
  };
  walk(box);
  for (let i = texts.length - 1; i >= 0; i--) {
    const m = WORD_AT_END.exec(texts[i]);
    if (m) return m[1];
  }
  return null;
}

test("Home's note: John 1:1's letter a hangs on “Conversation,” in verse 1", () => {
  const john1 = chapterOf("john-1.json");
  const passage = prepareStudyParagraph(john1.paragraphs[0], "john", 1, new Set(), { currentVerse: null });
  assert.deepEqual(footnoteHead(passage, "fnref-a"), { word: "Conversation", verse: 1 });
  // The paragraph as stored finds the same, its verse by the number's id.
  assert.deepEqual(footnoteHead(john1.paragraphs[0], "fnref-a"), { word: "Conversation", verse: 1 });
});

test("a later verse, punctuation and an entity between, and a hyphen or apostrophe inside a word", () => {
  const html =
    '<p><sup id="v1" class="vn">1</sup>&nbsp;One. <sup id="v2" class="vn">2</sup>&nbsp;They said “well-known,”&nbsp;<sup class="fn-ref"><a id="fnref-b" href="#fn-b">b</a></sup> and God’s<sup class="fn-ref"><a id="fnref-c" href="#fn-c">c</a></sup></p>';
  assert.deepEqual(footnoteHead(html, "fnref-b"), { word: "well-known", verse: 2 });
  assert.deepEqual(footnoteHead(html, "fnref-c"), { word: "God’s", verse: 2 });
});

test("another letter or a verse number before the letter is passed over", () => {
  const html =
    '<p><sup id="v3" class="vn">3</sup>&nbsp;Light<sup class="fn-ref"><a id="fnref-d" href="#fn-d">d</a></sup><sup class="fn-ref"><a id="fnref-e" href="#fn-e">e</a></sup> <sup id="v4" class="vn">4</sup>&nbsp;<sup class="fn-ref"><a id="fnref-f" href="#fn-f">f</a></sup>and</p>';
  assert.deepEqual(footnoteHead(html, "fnref-e"), { word: "Light", verse: 3 });
  // A letter opening verse 4 hangs on the last word before it, verse 3's.
  assert.deepEqual(footnoteHead(html, "fnref-f"), { word: "Light", verse: 4 });
});

test("markup inside the text: the last run holding a word gives it, as the page's text nodes do", () => {
  const html = '<p><sup id="v5" class="vn">5</sup>&nbsp;the <em>logos</em>,<sup class="fn-ref"><a id="fnref-g">g</a></sup></p>';
  assert.deepEqual(footnoteHead(html, "fnref-g"), { word: "logos", verse: 5 });
  assert.equal(footnoteHead('<p>Con<em>versation</em><sup class="fn-ref"><a id="fnref-h">h</a></sup></p>', "fnref-h").word, "versation");
});

test("a letter in no superscript ends the text at its own element", () => {
  assert.deepEqual(footnoteHead('<p><span data-verse="7">word <a id="fnref-i">i</a></span></p>', "fnref-i"), { word: "word", verse: 7 });
});

test("nothing before the letter, or no such letter, gives nulls; never a throw", () => {
  assert.deepEqual(footnoteHead('<p><sup class="fn-ref"><a id="fnref-a">a</a></sup> Text</p>', "fnref-a"), { word: null, verse: null });
  assert.deepEqual(footnoteHead("<p>Text</p>", "fnref-z"), { word: null, verse: null });
  assert.deepEqual(footnoteHead(undefined, "fnref-a"), { word: null, verse: null });
});

test("the Read page's card reads the word by this module's rule", () => {
  const src = readFileSync(new URL("../src/scripts/margin-footnote.js", import.meta.url), "utf8");
  assert.match(src, /import \{ WORD_AT_END \} from "\.\.\/lib\/footnote-head\.mjs";/);
  assert.match(src, /const m = WORD_AT_END\.exec\(node\.data\);/);
  assert.equal(/\[\\p\{L\}/.test(src), false, "no copy of the rule's own pattern");
  assert.equal(WORD_AT_END.flags, "u");
});

test("every footnote of every chapter: Home's rule and the card's name the same word", () => {
  const files = readdirSync(CHAPTERS).filter((f) => f.endsWith(".json"));
  let letters = 0;
  let notes = 0;
  for (const file of files) {
    const data = chapterOf(file);
    notes += data.footnotes?.length ?? 0;
    const m = /^(.+)-(\d+)\.json$/.exec(file);
    const html = prepared(data, m[1], Number(m[2]));
    resetDom();
    const box = document.createElement("div");
    box.className = "chapter-paragraphs";
    box.innerHTML = html;
    document.body.append(box);
    for (const a of box.querySelectorAll('.fn-ref a[id^="fnref-"]')) {
      const card = cardWord(box, a);
      assert.equal(footnoteHead(html, a.id).word, card, `${file} ${a.id}`);
      letters += 1;
    }
  }
  assert.ok(letters > 5000, `the corpus's letters (${letters})`);
  assert.equal(letters, notes, "a letter read for every footnote");
});
