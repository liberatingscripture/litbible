// Home, the front page (FR-01 to FR-20): the first screen's pieces, BVJ's
// version of it (Q460), the pair from the glossary's own component, and the
// Study panel only where Study runs.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const bare = (s) => s.replace(/^\s*\/\/.*$/gm, "");
const page = bare(read("src/pages/index.astro"));
const css = read("src/styles/pages/home.css");
const cont = bare(read("src/components/ContinueReading.astro"));
const studyJs = read("src/scripts/tour-offer.js");

test("one filled button, and no green band", () => {
  assert.equal((page.match(/kit-btn--filled/g) ?? []).length, 2, "Read John 1 and the launch band's, which is off");
  assert.match(page, /kit-btn kit-btn--filled kit-btn--large" href="\/john-1\/">Read John 1</);
  assert.ok(page.includes("const LAUNCH_BAND = LAUNCH?.band && launchLive(LAUNCH, dayOf())"), "the launch's band, none while src/lib/launch.mjs holds no launch");
  assert.doesNotMatch(page, /bg="green"/);
});

test("Choose a passage opens the picker; Continue is hidden until a record exists, with nothing to forget", () => {
  assert.match(page, /data-picker-open="chapters"/);
  assert.match(page, /<ContinueReading large \/>/);
  assert.match(cont, /data-continue-reading hidden/);
  assert.doesNotMatch(cont, /forget/);
});

// BVJ's three first, then agathos and kakos (BVJ's), and the rest
// (Claude's, Atonement and Spirit in place of Submit and Hell; BVJ,
// 2026-12-05, Q487).
const TERMS = [
  "faith-trust", "salvation-liberation", "righteousness-justness",
  "good-beneficial", "bad-harmful", "sin-deviation",
  "repentance-reorient-mind", "forgiveness-letting-go", "grace-generosity",
  "church-called-community", "atonement-reconciliation", "spirit-life-breath",
];

test("the pairs are twelve glossary entries in four sets of three, each linking to its anchor (Q487)", () => {
  const ids = [...page.match(/const PAIR_IDS = \[([\s\S]*?)\];/)[1].matchAll(/"([a-z-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, TERMS);
  assert.match(page, /href=\{`\/glossary\/#\$\{p\.id\}`\}/);
  assert.match(page, /<GlossaryPair /);
  for (const id of TERMS) {
    const entry = read(`src/content/glossary/${id}.md`);
    assert.ok(entry.includes(`id: ${id}`), id);
    assert.doesNotMatch(entry, /^draft: true/m, id);
  }
});

test("“Good [2]” is “Good” on Home; the glossary's entry keeps its heading (Q487)", () => {
  assert.match(page, /const HOME_WORD: Record<string, string> = \{ "good-beneficial": "Good" \};/);
  assert.match(page, /traditional=\{HOME_WORD\[p\.id\] \?\? p\.traditional\}/);
  assert.match(read("src/content/glossary/good-beneficial.md"), /^traditional: "Good \[2\]"$/m);
});

test("John 1:1 to 5 and its note are gone from Home, with the script that showed the note (Q460)", () => {
  for (const gone of ["ChapterText", "john-1.json", "home-passage", "home-notes", "home-fn", "footnoteHead", "linkRefs"]) {
    assert.ok(!page.includes(gone), gone);
  }
  // Its one script of its own is the terms' (Q487), besides the launch band's.
  const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1].trim().replace(/\s+/g, " "));
  assert.deepEqual(scripts, ['import { startHomeTerms } from "../scripts/home-terms.js"; startHomeTerms();']);
  assert.doesNotMatch(css, /home-passage|home-notes|home-fn/);
  for (const bad of ["read-on-data", "article class=\"chapter", "data-last-read-book", "chapter-tools", "read-on.js"]) {
    assert.ok(!page.includes(bad), bad);
  }
});

const block = (name) => {
  const m = css.match(new RegExp(`(?<!,)\\n\\.${name} \\{([^}]*)\\}`));
  assert.ok(m, name);
  return m[1];
};

test("the name is one sentence in three parts, the middle one large in three lines of its own (Q162, Q460)", () => {
  const h1 = page.match(/<h1 id="home-name" class="home-name">([\s\S]*?)<\/h1>/);
  assert.ok(h1, "the name is the page's h1");
  const words = h1[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;|\s+/g, " ").trim();
  assert.equal(words, "Introducing the Liberation & Inclusion Translation of the Christian Scriptures", "its spaces kept between the parts and the lines");
  assert.match(h1[1], /<span class="home-name__first">Introducing the<\/span>\s+<span class="home-name__lit"><span class="home-name__line">Liberation<\/span> <span class="home-name__line">&amp;&nbsp;Inclusion<\/span> <span class="home-name__line">Translation<\/span><\/span>\s+<span class="home-name__last">of the Christian Scriptures<\/span>/);
  assert.match(css, /\.home-name__line \{\s*white-space: nowrap;/, "each line whole");
  // BVJ's sizes: the claim four fifths of the Headline, the question 22 to
  // 34, both 24 and 19 on a phone; the name's small parts 22 to 40, Regular;
  // its large one as wide as the column on a phone, two thirds of it from 480.
  assert.match(block("home-claim"), /--home-size: calc\(var\(--size-headline\) \* 0\.8\);\s*font-size: min\(calc\(var\(--home-size\) \* var\(--heading-scale, 1\)\), 16\.5cqi\);/);
  assert.match(block("home-question"), /--home-size: clamp\(1\.375rem, 0\.9375rem \+ 1\.35vw, 2\.125rem\);/);
  assert.match(css, /@media \(max-width: 479px\) \{\s*\.home-claim \{\s*--home-size: 1\.5rem;\s*\}\s*\.home-question \{\s*--home-size: 1\.1875rem;/);
  assert.match(css, /\.home-claim,\s*\.home-question \{[^}]*font-weight: 500;/, "the heading weight");
  assert.match(block("home-name"), /--home-size: clamp\(1\.375rem, 3cqi, 2\.5rem\);[^}]*font-weight: 400;/);
  assert.match(block("home-name__lit"), /--home-size: 17\.2cqi;[^}]*font-variation-settings: var\(--fraunces-name\);\s*font-weight: 700;\s*font-size: min\(calc\(var\(--home-size\) \* var\(--heading-scale, 1\)\), 17\.2cqi\);[^}]*letter-spacing: -0\.015em;/);
  assert.match(css, /@media \(min-width: 480px\) \{\s*\.home-name__lit \{\s*--home-size: 11\.75cqi;\s*font-size: min\(calc\(var\(--home-size\) \* var\(--heading-scale, 1\)\), 11\.75cqi\);/);
  // Its lines break where the markup does, so nothing may balance it.
  assert.doesNotMatch(block("home-name__lit"), /text-wrap/);
  assert.doesNotMatch(block("home-name"), /text-wrap/);
});

test("the first screen is centered, the claim and the question on a gray band the window's width (Q460)", () => {
  assert.match(block("home-first"), /container: home-first \/ inline-size;\s*text-align: center;/);
  assert.doesNotMatch(css, /subgrid|grid-area|margin-inline-start/, "no buttons at the right, no indented question");
  const band = block("home-first__claim");
  assert.match(band, /margin-top: calc\(-1 \* var\(--space-7\)\);/, "it meets the header: .home's padding taken back");
  assert.match(block("home"), /padding-block: var\(--space-7\) var\(--space-8\);/);
  assert.match(band, /padding-block: var\(--space-7\);/);
  assert.match(band, /border-image: conic-gradient\(var\(--color-tint-strong\) 0 0\) fill 0 \/\/ 0 100vw;/, "gray, the text at a strength, past the column without widening the page");
  assert.match(band, /margin-bottom: var\(--space-7\);/);
  assert.match(css, /@media \(min-width: 480px\) \{\s*\.home-first__claim \{\s*margin-bottom: var\(--space-8\);/);
  // The buttons: the kit's larger size, centered, 64px under the line (48 on
  // a phone), and stacked at one width on a phone.
  assert.match(block("home-actions"), /justify-content: center;[^}]*margin-top: var\(--space-7\);/);
  assert.match(css, /@media \(min-width: 480px\) \{\s*\.home-actions \{\s*margin-top: var\(--space-8\);/);
  assert.match(css, /@media \(max-width: 479px\) \{\s*\.home-actions \{\s*display: grid;\s*grid-template-columns: minmax\(0, 17rem\);\s*justify-content: center;/);
  assert.match(page, /kit-btn kit-btn--tinted kit-btn--large" href="\/read\/" data-picker-open="chapters"/);
  assert.match(cont, /\{ "kit-btn--large": large \}/);
  // In the page the name, its line, the buttons, and the quiet line follow
  // one another, then the letter.
  const order = ["home-name__last", 'class="home-for"', 'class="home-actions"', 'class="home-latest"', 'class="home-letter"'].map((x) => page.indexOf(x));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.ok(order[0] > 0);
});

test("a thin line in the text's ink stands between the buttons and the letter, as wide as it (Q460)", () => {
  const letter = block("home-letter");
  assert.match(letter, /max-width: var\(--reading-width\);\s*margin: var\(--space-6\) auto 0;\s*padding-top: var\(--space-6\);\s*border-top: 1px solid var\(--color-text\);/);
  assert.match(css, /@media \(min-width: 480px\) \{\s*\.home-letter \{\s*margin-top: var\(--space-7\);\s*padding-top: var\(--space-7\);/);
});

test("the pairs' words start where the cards' words do (Q460)", () => {
  assert.match(css, /\.home-pair,\s*\.home-pairs__all \{\s*padding-inline: var\(--space-5\);\s*\}\s*\.home-pair \{[^}]*border-inline: 1px solid transparent;/, "a pair's unseen edge; the plain button has its own");
  assert.match(block("home-card"), /padding: var\(--space-5\);\s*border: 1px solid/);
  assert.match(block("home-pairs__list"), /column-gap: var\(--space-5\);/, "the cards' 24px between pairs");
  assert.match(block("home-cards__grid"), /gap: var\(--space-5\);/);
});

test("a short hairline over each term, where its words start: a third where they stack, half where they stand across (Q473)", () => {
  assert.match(block("home-pair"), /position: relative;\s*padding-top: var\(--space-5\);/, "24px between the line and “Traditionally”");
  const line = css.match(/\.home-pair::before \{([^}]*)\}/)?.[1] ?? "";
  assert.match(line, /content: "";/);
  assert.match(line, /top: 0;\s*left: var\(--space-5\);/, "it starts where the words start, not at the card's edge");
  assert.match(line, /width: calc\(\(100% \+ 2px\) \/ 3\);/, "a third of a card's width where the terms stack");
  assert.match(line, /border-top: 1px solid var\(--color-hairline\);/, "the cards' own edge color");
  assert.match(css, /\.home-pairs:is\(:not\(\[data-mode\]\), \[data-mode="sets"\]\) \.home-pair::before \{\s*width: calc\(\(100% \+ 2px\) \/ 2\);/, "half where the terms stand across, in sets of two or three (Q489)");
  assert.doesNotMatch(css, /\.home-pairs__all::before/, "“Read the glossary” gets no line");
});

test("OpenDyslexic keeps the name's words whole", () => {
  assert.match(css, /html\[data-font="dyslexic"\] \.home-name__lit \{[^}]*font-size: min\(calc\(var\(--home-size\) \* var\(--heading-scale, 1\)\), 12\.2cqi\);/);
  assert.match(css, /@media \(min-width: 480px\) \{\s*html\[data-font="dyslexic"\] \.home-name__lit \{\s*--home-size: 8\.35cqi;/, "two thirds of the column, as in the other faces");
  assert.match(css, /html\[data-font="dyslexic"\] \.home-claim \{[^}]*font-size: min\(calc\(var\(--home-size\) \* var\(--heading-scale, 1\)\), 11\.5cqi\);/);
  assert.match(css, /html:is\(\[data-font="atkinson"\], \[data-font="dyslexic"\]\) \.home-name__lit \{\s*letter-spacing: normal;/);
});

test("Latest change is the newest release note's date and places, then Release Notes", () => {
  assert.match(page, /Latest change: \{latestLine\} · <a href=\{`\/release-notes\/#\$\{latestId\}`\}>Release Notes<\/a>/);
  assert.match(page, /latestPlaces\.length <= 2/);
});

test("the Study card draws only where Study runs, and its tour only for a first-time visitor", () => {
  assert.match(css, /\.home-card--study \{\s*display: none;/);
  assert.match(css, /html\[data-desk="on"\] \.home-card--study \{\s*display: flex;/);
  assert.match(page, /data-tour-offer hidden/);
  assert.match(studyJs, /import\("\.\.\/lib\/desk-first-use\.mjs"\)/);
  assert.match(studyJs, /startHereShown\(raw\)/);
  assert.doesNotMatch(studyJs, /^import /m);
  assert.doesNotMatch(page, /desk-first-use/);
});

test("“for” is in italics, and nothing else about it changes: no capitals, no other face, size, or weight (E244)", () => {
  assert.match(page, /<p class="home-for"><span class="home-for__words">A Bible that’s <em>for<\/em> everyone<\/span><\/p>/);
  assert.doesNotMatch(css, /\.home-for\s+em/, "the browser's own italic is all an <em> takes");
  const line = block("home-for");
  assert.doesNotMatch(line, /text-transform|font-variant|font-weight/);
});

test("the line under the name stands apart: 48px under it, a third larger than “Introducing the” as far as one line holds, never smaller (E317)", () => {
  const line = block("home-for");
  assert.equal(line.match(/--home-size: ([^;]+);/)[1], block("home-name").match(/--home-size: ([^;]+);/)[1], "it starts from the size of “Introducing the”");
  assert.match(line, /margin: var\(--space-7\) 0 0;[^}]*font-variation-settings: var\(--fraunces-title\);[^}]*color: var\(--color-text\);/, "48px under the name, in the name's ink");
  const grows = (cap) => `font-size: max(calc(var(--home-size) * var(--heading-scale, 1)), min(calc(var(--home-size) * 4 / 3 * var(--heading-scale, 1)), ${cap}cqi));`;
  assert.ok(line.includes(grows("8")), "a third larger, held to the column (12.1em of words), never below the name's small words");
  assert.ok(css.includes(`html[data-font="dyslexic"] .home-for {`) && css.split(`html[data-font="dyslexic"] .home-for {`)[1].split("}")[0].includes(grows("4.9")), "OpenDyslexic's 19.4em of words");
  assert.doesNotMatch(line, /white-space/, "where the column can't hold it at the name's size, it wraps as before");
});

test("the line under the name is underlined by hand in LIT Green (Q460)", () => {
  const mark = css.match(/\.home-for__words::after \{([^}]*)\}/);
  assert.ok(mark, "the underline");
  assert.match(mark[1], /background: var\(--color-mark\);/, "the mark's green, which follows the theme");
  assert.match(mark[1], /mask: url\("data:image\/svg\+xml,[^"]+"\) no-repeat center \/ 100% 100%;/);
  assert.match(mark[1], /pointer-events: none;/);
  assert.match(read("public/_headers"), /img-src 'self' data:/, "the policy lets a data: image draw");
});

test("the letter's first line is the page's one flourish; an italic word is emphasis and takes no rule (E247)", () => {
  assert.equal((css.match(/font-style: italic/g) ?? []).length, 1);
  assert.match(css, /\.home-letter__open \{[^}]*font-style: italic;/);
  assert.match(page, /home-letter__open">No, I don’t want my kids near most Bibles, either\./);
  assert.match(page, /One Greek word at a time\./);
});

test("the letter's last four lines are Fraunces 300 at 26px, of a family with the two above them (E247)", () => {
  const lines = css.match(/\.home-letter__line,\s*\.home-letter__body \{([^}]*)\}/);
  assert.ok(lines, "the lines' one rule");
  assert.match(lines[1], /--home-size: 1\.625rem;/);
  assert.match(lines[1], /font-family: var\(--font-display\);\s*font-variation-settings: var\(--fraunces-heading\);\s*font-weight: 300;\s*font-size: calc\(var\(--home-size\) \* var\(--heading-scale, 1\)\);\s*line-height: calc\(1\.3 \+ var\(--reading-leading-extra, 0\)\);/);
  assert.equal((page.match(/class="home-letter__(?:line|body)"/g) ?? []).length, 4);
});

test("a pair stacks on Home whatever its words' length, and the glossary's doesn't change (E248)", () => {
  assert.match(css, /\.home-pair \.pair \{\s*flex-direction: column;\s*\}/);
  const pairCss = read("src/styles/glossary-pair.css");
  assert.match(pairCss, /\n\.pair \{\s*display: flex;\s*flex-wrap: wrap;/);
});

test("the first question's link says “Read the Commitments” (E251)", () => {
  assert.match(page, /href: "\/translation-commitments",\s*go: "Read the Commitments",/);
});

test("the cards run apps, Study, podcast, each title a question (E249, E250)", () => {
  const cards = page.slice(page.indexOf('class="home-cards__grid"'), page.indexOf("THE FOUR QUESTIONS"));
  const titles = [...cards.matchAll(/class="home-card__title">([\s\S]*?)<\/h3>/g)].map((m) => m[1]);
  assert.deepEqual(titles, [
    "What if I’d rather read on my phone?",
    "What if I’m <em>also</em> a Bible nerd?",
    "What if I’m more of an auditory learner?",
  ]);
  assert.doesNotMatch(css, /\.home-card__title\s+em/, "“also” is emphasis: an <em> and nothing more");
});

test("the cards are drawn as the site's other cards are: a hairline on the page's own color, and no color of their own (Q395)", () => {
  const card = block("home-card");
  assert.match(card, /border: 1px solid var\(--color-hairline\);\s*border-radius: var\(--radius-float\);/);
  assert.doesNotMatch(card, /background|color: #|box-shadow/);
  const cards = css.slice(css.indexOf(".home-cards {"), css.indexOf(".home-questions {"));
  assert.doesNotMatch(cards, /#[0-9A-Fa-f]{3,8}\b|--panel-|--focus-ring|prefers-color-scheme/);
});

test("the four questions are a list with no pictures", () => {
  assert.equal((page.match(/<li class="home-card">/g) ?? []).length, 1, "mapped once");
  assert.equal((page.match(/\bq: "/g) ?? []).length, 4);
  assert.doesNotMatch(page, /<img|LscMark/);
});

test("the four questions are drawn as the cards are, each ending in a tinted button at the kit's size (E263)", () => {
  assert.match(page, /<li class="home-card">\s*<h3 class="home-card__title">\{item\.q\}<\/h3>\s*<p>\{item\.a\}<\/p>\s*<a class="kit-btn kit-btn--tinted" href=\{item\.href\}>\{item\.go\}<\/a>/);
  assert.match(block("home-questions__list"), /gap: var\(--space-5\);/, "the cards' gap");
  assert.match(css, /@media \(min-width: 820px\) \{\s*\.home-questions__list \{\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);\s*\}/, "two across from 820px");
  assert.doesNotMatch(css, /home-question-item/, "no rule of the old list's is left");
  const questions = page.slice(page.indexOf("THE FOUR QUESTIONS"));
  assert.doesNotMatch(questions, /kit-go|kit-btn--large/);
});

test("the second question is BVJ's, about who made the LIT (E263)", () => {
  assert.match(page, /q: "Who created the LIT and why\?",\s*a: "Like most adventures, mine started with things going wrong\.",\s*href: "\/about",\s*go: "Read my story",/);
});

test("a link that stands alone ends in an arrow, hidden from screen readers (Q396)", () => {
  assert.match(page, /<a class="kit-btn kit-btn--plain kit-go home-pairs__all" href="\/glossary\/">Read the glossary<\/a>/);
});

test("the terms are one row that scrolls sideways: a pair and the next's edge on a phone, sets of three on a computer (Q487)", () => {
  const row = block("home-pairs__list");
  assert.match(row, /grid-auto-flow: column;/);
  assert.match(row, /overflow-x: auto;/);
  assert.match(row, /scroll-snap-type: x mandatory;/);
  assert.match(row, /grid-auto-columns: max\(\s*min\(72%, calc\(1\.5 \* var\(--pair-min\)\)\),\s*min\(88%, calc\(var\(--pair-min\) \+ 2 \* var\(--space-5\) \+ 2px\)\)\s*\);/, "about three quarters, never narrower than a pair");
  assert.match(block("home-pair"), /scroll-snap-align: start;/, "a pair at a time on a phone");
  assert.match(css, /@media \(min-width: 820px\) and \(orientation: landscape\) \{\s*\.home-pairs:is\(:not\(\[data-mode\]\), \[data-across="3"\]\) \.home-pairs__list \{\s*grid-auto-columns: max\(calc\(\(100% - 2 \* var\(--space-5\)\) \/ 3\), var\(--pair-min\)\);/, "three across, held sideways (Q489)");
  assert.match(css, /\.home-pairs:is\(:not\(\[data-mode\]\), \[data-across="3"\]\) \.home-pair:nth-child\(3n \+ 1\) \{\s*scroll-snap-align: start;/, "it stops at every set");
  assert.match(css, /\.home-pairs:is\(:not\(\[data-mode\]\), \[data-across="2"\]\) \.home-pair:nth-child\(2n \+ 1\) \{\s*scroll-snap-align: start;/, "and at every set of two");
  assert.match(css, /\.home-pairs\[data-mode\] \.home-pairs__list \{\s*mask-image: none;/, "a set is never cut, and the row's cards peek, so neither fades (Q488)");
  assert.match(css, /\.home-pairs\[data-mode="sets"\] \.home-pairs__controls \{\s*display: flex;/, "Pause and the dots where it moves, and nowhere else");
  assert.match(css, /\.home-pairs__dot\[aria-current="true"\] > span \{\s*width: var\(--space-6\);/, "the current dot wide");
  assert.match(block("home-pairs"), /--pair-min: calc\(7\.2 \* var\(--size-heading\) \* var\(--heading-scale, 1\)\);/, "on the section, where the probe is");
  assert.match(css, /html\[data-font="dyslexic"\] \.home-pairs \{\s*--pair-min: calc\(9\.8/);
  assert.match(css, /@media print \{\s*\.home-pairs__list \{\s*grid-auto-flow: row;/, "all twelve on paper");
});
