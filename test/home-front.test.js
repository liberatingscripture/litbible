// Home, the front page (FR-01 to FR-19): the first screen's pieces, the pair
// from the glossary's own component, John 1:1 to 5 from the Read page's text
// component, the Study panel only with the preview, and the panels' contrast.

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
  assert.match(page, /kit-btn kit-btn--filled" href="\/john-1\/">Read John 1</);
  assert.ok(page.includes("const LAUNCH_BAND = LAUNCH?.band && launchLive(LAUNCH, dayOf())"), "the launch's band, none while src/lib/launch.mjs holds no launch");
  assert.doesNotMatch(page, /bg="green"/);
});

test("Choose a passage opens the picker; Continue is hidden until a record exists, with nothing to forget", () => {
  assert.match(page, /data-picker-open="chapters"/);
  assert.match(page, /<ContinueReading \/>/);
  assert.match(cont, /data-continue-reading hidden/);
  assert.doesNotMatch(cont, /forget/);
});

test("the pairs are three glossary entries, each linking to its anchor", () => {
  assert.match(page, /\["faith-trust", "salvation-liberation", "righteousness-justness"\]/);
  assert.match(page, /href=\{`\/glossary\/#\$\{p\.id\}`\}/);
  assert.match(page, /<GlossaryPair /);
  for (const id of ["faith-trust", "salvation-liberation", "righteousness-justness"]) {
    assert.ok(read(`src/content/glossary/${id}.md`).includes(`id: ${id}`));
  }
});

test("John 1:1 to 5 is the Read page's own text component, in a wrapper of Home's own", () => {
  assert.match(page, /<ChapterText paragraphs=\{\[passage\]\} fixed \/>/);
  assert.match(read("src/pages/[slug].astro"), /<ChapterText /);
  for (const bad of ["read-on-data", "article class=\"chapter", "data-last-read-book", "chapter-tools", "read-on.js"]) {
    assert.ok(!page.includes(bad), bad);
  }
  assert.match(read("src/components/ChapterText.astro"), /data-static-text/);
  assert.match(read("src/scripts/desk/note-settings.js"), /:not\(\[data-static-text\]\)/);
});

test("the notes are John 1:1 to 5's footnotes, whole and open, the Conversation note showing, each with its way to the notes", () => {
  const john1 = JSON.parse(read("src/data/chapters/john-1.json"));
  const named = [...JSON.stringify(john1.paragraphs[0]).matchAll(/id=\\"(fnref-[a-z]+)\\"/g)].map((m) => m[1]);
  assert.deepEqual(
    john1.footnotes.filter((fn) => named.includes(fn.refId)).map((fn) => fn.id),
    ["fn-a", "fn-b", "fn-c", "fn-d"],
    "the first paragraph's letters, a first",
  );
  assert.match(page, /john1\.footnotes\s*\.filter\(\(fn\) => passage\.includes\(`id="\$\{fn\.refId\}"`\)\)/);
  assert.match(page, /if \(notes\[0\]\?\.id !== "fn-a"\) throw/);
  assert.match(page, /data-home-note=\{note\.id\} hidden=\{i > 0\}/, "the first shows, with or without the script");
  assert.match(css, /\.home-fn\[hidden\] \{\s*display: none;/);
  assert.match(page, /html: linkRefs\(fn\.html\)/);
  // Headed as the Read page heads a footnote's card (E234): the letter in
  // its box, the word it hangs on, and the verse, read from the passage.
  assert.match(page, /class="lit-fn-letter" aria-hidden="true">\{note\.label\}</);
  assert.match(page, /footnoteHead\(passage, fn\.refId\)/);
  assert.match(page, /aria-label=\{`Footnote \$\{note\.label\}, \$\{note\.ref\}`\}/);
  assert.match(page, /<a class="kit-btn kit-btn--plain kit-go home-fn__jump" href=\{`\/john-1\/#\$\{note\.id\}`\}>In the footnotes</);
  // Home has no footnotes list, so the text's letters are links to the
  // chapter's; home-notes.js shows a note in the card beside the text (E245).
  assert.match(page, /\.replace\(\/href="#fn-\/g, 'href="\/john-1\/#fn-'\)/);
  assert.match(css, /\.home-fn \{[^}]*box-shadow: var\(--shadow-float\);/);
  assert.match(css, /\.home-fn__body \{[^}]*overflow-y: auto;/);
});

test("the note stands beside the text only where the text keeps 45 characters beside it", () => {
  // The passage is the container, at the text's own size, so a query's em
  // is the text's; the text inherits it.
  assert.match(css, /\.home-passage \{[^}]*container: home-passage \/ inline-size;[^}]*font-size: calc\(var\(--size-scripture\) \* var\(--reading-scale, 1\)\);/);
  assert.doesNotMatch(css, /\.home-passage__text \{[^}]*font-size/);
  // Each face's figure is 45 of its average characters (tokens.css), then
  // the gap and the note's 296.
  const tokens = read("src/styles/tokens.css");
  const charIn = (selector) => {
    const at = tokens.indexOf(selector + " {");
    assert.ok(at >= 0, selector + " is in tokens.css");
    return Number(tokens.slice(at).match(/--char: ([\d.]+)em;/)[1]);
  };
  const faces = [
    [":root", 'html:not([data-font="atkinson"], [data-font="dyslexic"])'],
    ['html[data-font="atkinson"]', 'html[data-font="atkinson"]'],
    ['html[data-font="dyslexic"]', 'html[data-font="dyslexic"]'],
  ];
  for (const [tokenSelector, ruleSelector] of faces) {
    const figure = (45 * charIn(tokenSelector)).toFixed(2);
    const rule = `@container home-passage (min-width: calc(${figure}em + 320px)) {\n  ${ruleSelector} .home-passage__body {`;
    assert.ok(css.includes(rule), `${ruleSelector}: beside from ${figure}em + 320px`);
  }
  // Under the text it is as wide as the text (Q162).
  assert.match(css, /\n\.home-notes \{\s*max-width: var\(--reading-width\);/);
  assert.equal((css.match(/grid-template-columns: minmax\(0, var\(--reading-width\)\) 296px;\n    column-gap: var\(--space-5\);/g) ?? []).length, 3);
  assert.match(tokens, /--space-5: 24px;/, "296 and the gap make the 320px");
  // Never taller than the text beside it, and as short as its words.
  assert.equal((css.match(/\.home-notes \{\n    margin-top: 0;\n    contain: size;\n  \}/g) ?? []).length, 3);
  assert.equal((css.match(/position: sticky;\n    top: calc\(var\(--header-shown\) \+ var\(--stuck-line\) \+ var\(--space-4\)\);\n    max-height: 100%;/g) ?? []).length, 3);
  // The text and the notes share the body; the reference stays above both.
  assert.match(page, /<p class="home-passage__ref">John 1:1–5<\/p>\s*<div class="home-passage__body">\s*<div class="home-passage__text">[\s\S]*?<div class="home-notes" data-home-notes>/);
});

const block = (name) => {
  const m = css.match(new RegExp(`(?<!,)\\n\\.${name} \\{([^}]*)\\}`));
  assert.ok(m, name);
  return m[1];
};

test("the name is one sentence in three parts, the middle one large (Q162)", () => {
  const h1 = page.match(/<h1 id="home-name" class="home-name">([\s\S]*?)<\/h1>/);
  assert.ok(h1, "the name is the page's h1");
  const words = h1[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;|\s+/g, " ").trim();
  assert.equal(words, "Introducing the Liberation & Inclusion Translation of the Christian Scriptures", "its spaces kept between the parts");
  assert.match(h1[1], /<span class="home-name__first">Introducing the<\/span>\s+<span class="home-name__lit">Liberation &amp;&nbsp;Inclusion Translation<\/span>\s+<span class="home-name__last">of the Christian Scriptures<\/span>/);
  // BVJ's sizes, in rem, so the browser's own text size is followed too: the
  // claim (the Headline, tokens.css) 34 to 66, the question 22 to 34, the
  // name's small parts 22 to 40, and its large one by the column's width.
  assert.match(block("home-claim"), /font-size: min\(calc\(var\(--size-headline\) \* var\(--heading-scale, 1\)\), 16\.5cqi\);/);
  assert.match(block("home-question"), /--home-size: clamp\(1\.375rem, 0\.9375rem \+ 1\.35vw, 2\.125rem\);/);
  assert.match(block("home-name"), /--home-size: clamp\(1\.375rem, 3cqi, 2\.5rem\);[^}]*font-weight: 300;/);
  assert.match(block("home-name__lit"), /--home-size: min\(15\.5cqi, 4\.625rem\);[^}]*font-variation-settings: var\(--fraunces-name\);\s*font-weight: 700;[^}]*letter-spacing: -0\.015em;/);
  // Wider than 600px "Liberation & Inclusion" takes the full line and
  // "Translation" wraps under it; at 600 it breaks to three (BVJ, 2026-12-02;
  // Q451).
  assert.match(css, /@media \(min-width: 601px\) \{\s*\.home-name__lit \{\s*--home-size: 9\.2cqi;\s*font-size: min\(calc\(var\(--home-size\) \* var\(--heading-scale, 1\)\), 9\.2cqi\);/);
  assert.doesNotMatch(css, /@media \(min-width: (?:480|900)px\) \{\s*\.home-name__lit \{/, "one size above 600px, one at 600 and narrower");
  // Its lines break where its words wrap, so nothing may balance it.
  assert.doesNotMatch(block("home-name__lit"), /text-wrap/);
  assert.doesNotMatch(block("home-name"), /text-wrap/);
});

test("from a 900px window the buttons and the Latest change line stand at the right, in the rows of the name's last part and the line under it (Q162)", () => {
  const wide = css.match(/@supports \(grid-template-columns: subgrid\) \{\s*@media \(min-width: 900px\) \{([\s\S]*?)\n  \}\n\}/);
  assert.ok(wide, "one set of rules, from 900px, where the name can share the grid");
  assert.match(wide[1], /\.home-first__way \{\s*display: grid;\s*grid-template-columns: max-content minmax\(0, 1fr\);/);
  assert.match(wide[1], /\.home-name \{\s*display: grid;\s*grid-area: 1 \/ 1 \/ 4 \/ -1;\s*grid-template-columns: subgrid;\s*grid-template-rows: subgrid;/);
  assert.match(wide[1], /\.home-for \{\s*grid-area: 4 \/ 1;/);
  assert.match(wide[1], /\.home-actions \{\s*grid-area: 3 \/ 2;/);
  assert.match(wide[1], /\.home-latest \{\s*grid-area: 4 \/ 2;/);
  // As much room after the name's band as before it (BVJ, 2026-12-02; Q451).
  assert.match(block("home-first__claim"), /margin-bottom: var\(--space-8\);/);
  assert.match(block("home-passage"), /margin-top: var\(--space-8\);/);
  assert.match(css, /@media \(min-width: 480px\) \{\s*\.home-first__claim \{\s*margin-bottom: var\(--space-9\);/);
  assert.match(css, /@media \(min-width: 480px\) \{\s*\.home-passage \{\s*margin-top: var\(--space-9\);/);
  // In the page they follow the name, so that is the order they are read in
  // and the order they stand in on a narrower window.
  const order = ["home-name__last", 'class="home-for"', 'class="home-actions"', 'class="home-latest"', 'class="home-passage"'].map((s) => page.indexOf(s));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.ok(order[0] > 0);
});

test("OpenDyslexic keeps the name's words whole, and its buttons stand at the right only where the row holds both", () => {
  assert.match(css, /html\[data-font="dyslexic"\] \.home-name__lit \{[^}]*font-size: min\(calc\(var\(--home-size\) \* var\(--heading-scale, 1\)\), 12\.2cqi\);/);
  assert.match(css, /@media \(min-width: 900px\) \{\s*html\[data-font="dyslexic"\] \.home-name__lit \{\s*--home-size: 6\.25cqi;/, "“Liberation & Inclusion” fills its line here too");
  assert.match(css, /html:is\(\[data-font="atkinson"\], \[data-font="dyslexic"\]\) \.home-name__lit \{\s*letter-spacing: normal;/);
  assert.match(css, /@container home-first \(width < 65em\) \{\s*html\[data-font="dyslexic"\] :is\(\.home-first__way, \.home-name, \.home-name__last\) \{\s*display: block;/);
});

test("John 1 and its note are under the name at the full width, whatever the window's, and side by side wherever the passage holds both (Q162, E245)", () => {
  assert.match(block("home-first"), /container: home-first \/ inline-size;/, "the claim, the question, and the name follow its width");
  assert.doesNotMatch(block("home-passage"), /flex|max-width|grid/);
  assert.match(page, /<\/div>\s*<div class="home-passage" data-home-passage>/, "after the way in, not beside it");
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
  assert.match(page, /<p class="home-for">A Bible that’s <em>for<\/em> everyone<\/p>/);
  assert.doesNotMatch(css, /\.home-for\s+em/, "the browser's own italic is all an <em> takes");
  const block = css.match(/\.home-for \{([^}]*)\}/);
  assert.ok(block, "the line's rule");
  assert.doesNotMatch(block[1], /text-transform|font-variant/);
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
  assert.equal((page.match(/<li class="home-question-item">/g) ?? []).length, 1, "mapped once");
  assert.equal((page.match(/\bq: "/g) ?? []).length, 4);
  assert.doesNotMatch(page, /<img|LscMark/);
});

test("a link that stands alone ends in an arrow, hidden from screen readers (Q396)", () => {
  assert.match(page, /<a class="kit-btn kit-btn--plain kit-go home-pairs__all" href="\/glossary\/">Read the glossary<\/a>/);
  assert.match(page, /<a class="kit-btn kit-btn--plain kit-go" href=\{item\.href\}>\{item\.go\}<\/a>/);
});
