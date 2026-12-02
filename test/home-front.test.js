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
  assert.match(page, /href=\{`\/john-1\/#\$\{note\.id\}`\}>In the footnotes ↓</);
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
  assert.match(css, /\.home-notes \{[^}]*max-width: 296px;/);
  assert.equal((css.match(/grid-template-columns: minmax\(0, var\(--reading-width\)\) 296px;\n    column-gap: var\(--space-5\);/g) ?? []).length, 3);
  assert.match(tokens, /--space-5: 24px;/, "296 and the gap make the 320px");
  // Never taller than the text beside it, and as short as its words.
  assert.equal((css.match(/\.home-notes \{\n    margin-top: 0;\n    contain: size;\n  \}/g) ?? []).length, 3);
  assert.equal((css.match(/position: sticky;\n    top: calc\(var\(--header-shown\) \+ var\(--stuck-line\) \+ var\(--space-4\)\);\n    max-height: 100%;/g) ?? []).length, 3);
  // The text and the notes share the body; the reference stays above both.
  assert.match(page, /<p class="home-passage__ref">John 1:1–5<\/p>\s*<div class="home-passage__body">\s*<div class="home-passage__text">[\s\S]*?<div class="home-notes" data-home-notes>/);
});

test("as the window narrows the passage and its note move under the name together, side by side (E245)", () => {
  const block = (name) => {
    const m = css.match(new RegExp(`\\n\\.${name} \\{([^}]*)\\}`));
    assert.ok(m, name);
    return m[1];
  };
  assert.match(block("home-first"), /display: flex;\s*flex-wrap: wrap;\s*align-items: flex-start;/);
  assert.match(block("home-first"), /container-type: inline-size;/, "the claim and the question follow its width");
  assert.match(block("home-first__claim"), /flex: 0 0 100%;/);
  // One to two, and the passage's share is never less than the pair's 45
  // characters, the gap, and the note: the same width the rules above ask
  // for, so what doesn't fit beside the name goes under it whole.
  assert.match(block("home-first__way"), /flex: 4 1 360px;/);
  assert.match(block("home-passage"), /flex: 8 1 calc\(45 \* var\(--char\) \+ 320px\);\s*min-width: 0;/);
  assert.doesNotMatch(css, /@media[^{]*\{\s*\.home-first \{/, "no window width decides it: the reader's face and size do too");
});

test("Latest change is the newest release note's date and places, then Release Notes", () => {
  assert.match(page, /Latest change: \{latestLine\} · <a href=\{`\/release-notes\/#\$\{latestId\}`\}>Release Notes<\/a>/);
  assert.match(page, /latestPlaces\.length <= 2/);
});

test("the Study panel draws only with the preview, and its tour only for a first-time visitor", () => {
  assert.match(css, /\.home-panel--study \{\s*display: none;/);
  assert.match(css, /html\[data-desk="on"\] \.home-panel--study \{\s*display: flex;/);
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

test("the letter's first line is the page's one italic line", () => {
  assert.equal((css.match(/font-style: italic/g) ?? []).length, 1);
  assert.match(page, /home-letter__open">No, I don’t want my kids near most Bibles, either\./);
  assert.match(page, /One Greek word at a time\./);
});

test("the four questions are a list with no pictures", () => {
  assert.equal((page.match(/<li class="home-question-item">/g) ?? []).length, 1, "mapped once");
  assert.equal((page.match(/\bq: "/g) ?? []).length, 4);
  assert.doesNotMatch(page, /<img|LscMark/);
});

// ---- contrast of the panels' words ----
const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => {
  const n = parseInt(h.slice(1), 16);
  return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

test("white words on each panel hold 4.5:1, by day and by night", () => {
  const day = css.match(/--panel-apps: (#\w+);\s*--panel-podcast: (#\w+);\s*--panel-study: (#\w+);/);
  const night = css.match(/:root\[data-theme="dark"\] \.home-panels \{\s*--panel-apps: (#\w+);\s*--panel-podcast: (#\w+);\s*--panel-study: (#\w+);/);
  assert.ok(day && night);
  for (const c of [...day.slice(1), ...night.slice(1)]) assert.ok(ratio("#FFFFFF", c) >= 4.5, c);
});

// A tinted button on a panel lays the kit's press color, white there, over
// the panel: 10% at rest, 16% pointed at, and 22% pressed (kit.css).
const mixWhite = (h, a) =>
  "#" + [16, 8, 0].map((s) => Math.round(((parseInt(h.slice(1), 16) >> s) & 255) * (1 - a) + 255 * a).toString(16).padStart(2, "0")).join("");

test("a tinted button's white words hold 4.5:1 on each panel at rest, pointed at, and pressed, by day and by night (Q283)", () => {
  const kit = read("src/styles/kit.css");
  const fills = [...kit.matchAll(/kit-btn--tinted[^{]*\{[^}]*?color-mix\(in srgb, var\(--color-press\) (\d+)%, transparent\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(fills, [10, 16, 22], "the tinted level's three fills");
  const day = css.match(/--panel-apps: (#\w+);\s*--panel-podcast: (#\w+);\s*--panel-study: (#\w+);/);
  const night = css.match(/:root\[data-theme="dark"\] \.home-panels \{\s*--panel-apps: (#\w+);\s*--panel-podcast: (#\w+);\s*--panel-study: (#\w+);/);
  for (const c of [...day.slice(1), ...night.slice(1)]) {
    for (const a of fills) assert.ok(ratio("#FFFFFF", mixWhite(c, a / 100)) >= 4.5, `${c} under white at ${a}%`);
  }
});

test("a link that stands alone ends in an arrow, hidden from screen readers (Q396)", () => {
  assert.match(page, /href="\/glossary\/">Read the glossary<span aria-hidden="true">→<\/span><\/a>/);
  assert.match(page, /href=\{item\.href\}>\{item\.go\}<span aria-hidden="true">→<\/span><\/a>/);
});

test("a panel's title is white too, since a heading's ink is resolved at the root", () => {
  const block = css.match(/\.home-panel--apps,\s*\.home-panel--podcast,\s*\.home-panel--study \{([^}]*)\}/);
  assert.ok(block, "the panels' shared block");
  assert.match(block[1], /--color-text: #FFFFFF;/);
  assert.match(block[1], /--text-strong: #FFFFFF;/);
});
