// test/glossary-learn.test.js
//
// /glossary as Featherboa Phase 7 draws it (SITE-FEATHERBOA.md, "The glossary
// and articles"; GL-01 to GL-28): one page, every entry at the anchor it has
// always had, the pair as the headline with no strike-through, the Greek read
// at build time from the alignment's lemma map, and "Where it appears" that
// opens without JavaScript. Source-level, like the other page tests: nothing
// here needs a build.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { GLOSSARY_LEMMAS, lemmaWords } from "../scripts/lib/glossary-lemmas.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");
const page = read("src/pages/glossary.astro");
const css = read("src/styles/pages/glossary.css");
// The pair and its Greek line are components /glossary and Home share
// (GlossaryPair, GlossaryGreek), with their styles in glossary-pair.css.
const pairSrc = read("src/components/GlossaryPair.astro") + read("src/components/GlossaryGreek.astro");
const pairCss = read("src/styles/glossary-pair.css");
const line = read("src/components/GlossaryLine.astro");
const order = read("src/components/GlossaryOrder.astro");
const lineJs = read("src/scripts/glossary-line.js");

const dir = path.join(root, "src/content/glossary");
const entries = readdirSync(dir)
  .filter((f) => f.endsWith(".md"))
  .map((f) => {
    const text = readFileSync(path.join(dir, f), "utf8");
    return {
      id: f.replace(/\.md$/, ""),
      draft: /^draft:\s*true/m.test(text),
      greek: /^greek:\s*"?([^"\n]+?)"?\s*$/m.exec(text)?.[1] ?? "",
    };
  })
  .filter((e) => !e.draft);

test("every entry keeps the anchor it has today: its id, on its heading", () => {
  assert.ok(entries.length > 40, "the collection is read");
  // The one template draws every entry, and the heading's id is the entry's id
  // (a /glossary#faith link works as it did).
  assert.match(page, /<h2 class="entry-title" id=\{data\.id\}>/);
  assert.match(page, /data-entry=\{data\.id\}/);
  // The line's list links to the same ids.
  assert.match(line, /href=\{`#\$\{e\.data\.id\}`\}/);
});

test("the pair is the headline, with no arrow, no strike-through, and no scribble", () => {
  assert.match(page, /<GlossaryPair /);
  assert.match(pairSrc, /Traditionally/);
  assert.match(pairSrc, /In the LIT/);
  assert.match(pairSrc, /pair__side--traditional/);
  assert.match(pairSrc, /pair__side--lit/);
  assert.doesNotMatch(css + pairCss, /line-through/);
  assert.doesNotMatch(css + pairCss, /\.entries-underline|\.ink-|scribble|roughjs/i);
  assert.doesNotMatch(page + pairSrc, /entries-underline|scribble|roughjs|<svg/i);
  // Study finds the traditional word by this name; nothing draws it.
  assert.match(pairSrc, /entries-strike/);
  // The traditional side is lighter and gray: the second ink, never a gray of its own.
  assert.match(pairCss, /pair__side--traditional[^}]*\{[^}]*color: var\(--color-text-2\)/s);
  // A word with the LIT keeping it still shows both sides (Demon / demon): no
  // rule hides a side that matches.
  assert.doesNotMatch(page, /data\.traditional\.toLowerCase\(\) ===/);
});

test("the Greek of every entry comes from the lemma map, never a new field", () => {
  const missing = [];
  for (const e of entries) {
    let found = null;
    try {
      const words = lemmaWords(e.id);
      const lemmas = GLOSSARY_LEMMAS[e.id] ?? [];
      const at = words.findIndex(([, tr]) => tr.toLowerCase() === e.greek.toLowerCase());
      found = at >= 0 ? lemmas[at] : null;
    } catch {}
    if (!found || !/[Ͱ-Ͽἀ-῿]/.test(found)) missing.push(`${e.id} (${e.greek})`);
  }
  assert.deepEqual(missing, [], "an entry the map can't match shows its transliteration alone");
  assert.match(page, /<GlossaryGreek /);
  assert.match(pairSrc, /GLOSSARY_LEMMAS/);
  assert.match(pairSrc, /lang="grc"/);
});

test("the heading's index-only words end with the transliteration, so Search's Glossary tab counts what its line names (Q476)", () => {
  // The glossary line finds an entry by its transliteration in the term map
  // (glossaryLineEntries); the tab counts Pagefind's results. The Greek line
  // is out of the index, so the heading's unseen, unheard span carries it.
  assert.match(page, /<span class="sr-only" aria-hidden="true">\{data\.srOnly\} \{data\.greek\}<\/span>/);
  assert.match(pairSrc, /<p class:list=\{\["entry-greek", className\]\} data-pagefind-ignore>/);
  // Every transliteration is one word, so the span adds one search token each.
  assert.deepEqual(entries.filter((e) => !/^[A-Za-z]+$/.test(e.greek)).map((e) => e.id), []);
});

test("Where it appears: today's numbers, in the margin on a computer, under the entry elsewhere, and open without JS", () => {
  // The total and each rendering with its count.
  assert.match(page, /Where it appears/);
  assert.match(page, /totalOccurrences\(data\.id\)/);
  assert.match(page, /\{form\.count\} \{form\.count === 1 \? "time" : "times"\}/);
  // "Every place" is a link to the list's own address, which :target shows.
  assert.match(page, /href=\{`#places-\$\{data\.id\}`\}/);
  assert.match(page, /id=\{`places-\$\{data\.id\}`\}/);
  assert.match(css, /\.entry-places:target/);
  // The margin where it fits, Study on or off (Checkpoint A: Study draws
  // nothing beside an entry); under the entry otherwise. In the margin the
  // entry is a grid that grows to hold the note, so a long note never runs
  // into the next entry (an absolute note did, on 16 of 47 entries).
  const margin = css.match(/@media screen and \(min-width: 1100px\)\s*\{(\s*\.entry:has[\s\S]*?)\n\}/);
  assert.ok(margin, "the margin's media block, from 1100px as the Read page's");
  // The column is the chapter's rule (38px kept at the left, the margin's 320
  // kept), and the note's width is the margin's one width, narrower only
  // where the window holds less (never past its 16px edge).
  const column = css.match(/@media screen and \(min-width: 1100px\)\s*\{\s*\.gloss-col\s*\{([\s\S]*?)\n  \}/);
  assert.ok(column, "the column's media block");
  assert.match(column[1], /left: calc\(\(1 - var\(--gloss-rail, 0\)\) \* max\(\s*38px/);
  assert.match(column[1], /100% - var\(--col-margin\) - var\(--reading-width\) - 16px/);
  assert.match(margin[1], /width: min\(\s*calc\(var\(--col-margin\) - var\(--space-5\)\),\s*calc\(100cqw - 32px/);
  assert.match(margin[1], /\.entry:has\(> \.entry-occ\)\s*\{[^}]*display: grid/);
  assert.match(margin[1], /\.entry > \.entry-occ\s*\{[^}]*grid-column: 2/);
  assert.doesNotMatch(margin[1], /position: absolute/);
  // Study keeps the page's column and margin: no rule of its own for either.
  assert.doesNotMatch(css, /html:not\(\[data-desk\]\)/, "the margin doesn't wait for Study to be off");
  assert.doesNotMatch(css, /html\[data-desk\] \.(gloss-col|glossary-entries|entry-body|entry-occ|entry(?=[\s{:>]))/, "no column or margin of Study's");
  // The full list is server-rendered: the script only hides batches.
  assert.match(page, /form\.refs\.map/);
});

test("the line: Learn / Glossary / the entry in view, ‹ ›, and the order switch in the list", () => {
  assert.match(line, />Learn</);
  assert.match(line, /Glossary/);
  // The contents line's hooks (src/scripts/contents-line.js, which About's
  // line shares; test/contents-line.test.js drives it).
  assert.match(line, /data-line-current/);
  assert.match(line, /data-line-step="-1"/);
  assert.match(line, /data-line-step="1"/);
  assert.match(line, /<GlossaryOrder id="gloss-order-label" \/>/);
  assert.match(order, /\{ key: "lit", label: "LIT word" \},\s*\{ key: "traditional", label: "Traditional word" \},/);
  assert.match(order, /data-order=\{key\}/);
  // Without JS the list still reaches every entry, and the switch waits hidden.
  assert.match(line, /<details class="line-list" name="place-line-lists" data-line-list>/, "the page's list shares the place's list's name, one open at a time (HD-40)");
  assert.match(order, /data-gloss-order hidden/);
  assert.match(line, /data-line-turn hidden/);
  assert.match(lineJs, /for \(const s of switches\) s\.hidden = false;/);
  assert.match(lineJs, /contentsLine\(/);
  // The line stays at the window's top as the page scrolls, under the
  // header while that shows (header.css, "The header that comes back").
  assert.match(line, /class="place-line place-line--glossary place-line--contents place-line--sticky"/);
  assert.match(read("src/styles/header.css"), /\.place-line--sticky \{\s*position: sticky;\s*top: var\(--header-shown\);/);
});

test("BVJ's opening words are verbatim, the third paragraph untouched (Q1)", () => {
  assert.match(page, /As you look through the entries below, you’ll find the traditional\s+word first, then what the LIT Bible uses in its place most often \(it\s+can\s+change based on context\), and under them the Greek behind it\./);
});
