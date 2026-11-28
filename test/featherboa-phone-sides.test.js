// A phone's text has 24px at each side (SZ-18; SITE-FEATHERBOA.md, the table
// under "Three columns"), from 360px to 699px, on the Read page (a chapter and
// an introduction), the glossary, and an article, and on every page laid out
// on --gutter at every phone width. Under 360px the Read page, the glossary,
// and an article keep their narrower sides, so a verse's first word keeps its
// room (queue Q179). These are layout rules, which happy-dom can't measure;
// the widths were measured in a browser at 320, 360, and 390.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const PHONE = /@media screen and \(min-width: 360px\) and \(max-width: 699px\) \{\s*([^{}]+)\{([^}]*)\}/g;

function phoneRules(css) {
  return [...css.matchAll(PHONE)].map(([, selector, body]) => ({ selector: selector.trim(), body }));
}

test("the Read page's column has 24 at each side on a phone from 360px, and keeps 16 under it", () => {
  const layout = read("src/layouts/ScriptureLayout.astro");
  assert.match(layout, /\.scripture-main \{[^}]*padding: var\(--space-3\) var\(--space-4\) var\(--space-8\);/, "16 at each side otherwise");
  assert.match(read("src/styles/tokens.css"), /--space-4: 16px;/);
  const rules = phoneRules(layout);
  const main = rules.find((r) => r.selector === ".scripture-main");
  assert.ok(main, "a phone rule for .scripture-main");
  assert.match(main.body, /padding-right: var\(--space-5\);/);
  assert.match(main.body, /padding-left: var\(--space-5\);/);
});

test("the glossary's column and an article's take the same 24 on a phone", () => {
  const gloss = phoneRules(read("src/styles/pages/glossary.css")).find((r) => r.selector === ".gloss-col");
  assert.ok(gloss, "a phone rule for .gloss-col");
  assert.match(gloss.body, /padding-inline: var\(--space-5\);/);
  const article = phoneRules(read("src/styles/pages/article.css")).find((r) => /\.article__card/.test(r.selector));
  assert.ok(article, "a phone rule for the article's column");
  assert.match(article.selector, /\.article-top__inner,\s*\.article__card/);
  assert.match(article.body, /padding-inline: var\(--space-5\);/);
});

test("the shared gutter is 24 at every phone width", () => {
  assert.match(read("src/styles/global.css"), /--gutter: clamp\(var\(--space-5\), 4vw, 2\.5rem\);/);
  assert.match(read("src/styles/tokens.css"), /--space-5: 24px;/);
});

test("in OpenDyslexic an article's title follows a narrow window's width, as the glossary's entry titles do", () => {
  assert.match(
    read("src/styles/pages/article.css"),
    /html\[data-font="dyslexic"\] \.article__title \{\s*font-size: min\(calc\(var\(--size-title\) \* var\(--heading-scale, 1\)\), 10vw\);/,
  );
});
