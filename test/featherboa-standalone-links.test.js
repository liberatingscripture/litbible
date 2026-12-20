// A link that stands alone ends in an arrow (SITE-FEATHERBOA.md, "A link that
// stands alone"; BVJ, 2026-12-01, Q396: "go with the best practice"): the
// kit's .kit-go, drawn after its last word by one rule, on screen only and
// unheard. A footnote's "See in footnotes" (E269; "In the footnotes" until
// 2026-12-07) took it, pointing right where it had pointed down (BVJ, the
// same day). A new link of the kind joins USES.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { repo } from "./helpers/featherboa-css.mjs";

const read = (rel) => readFileSync(join(repo, rel), "utf8");

/** Where each is, and how its tag is written there. */
const USES = [
  ["src/pages/index.astro", /<a class="kit-btn kit-btn--plain kit-go home-pairs__all"[^>]*>Read the glossary</],
  ["src/pages/release-notes.astro", /<a class="kit-go" [^>]*>Subscribe to updates \(RSS\)</],
  // Each What's New entry's ways in (src/lib/whats-new.mjs, links).
  ["src/pages/whats-new.astro", /<a class="kit-go" href=\{link\.href\}>\{link\.label\}<\/a>/],
  ["src/scripts/margin-footnote.js", /link\.className = "kit-btn kit-btn--plain kit-go lit-panel__jump";[\s\S]{0,80}link\.textContent = "See in footnotes";/],
  ["src/scripts/read-on.js", /make\("a", "kit-inline kit-go", greek\.label\)/],
  ["src/scripts/desk/lit-pane.js", /hereLink\("kit-inline kit-go", /],
  ["src/scripts/desk/tab-mine.js", /<a class="kit-inline kit-go desk-mine__all"/],
  ["src/scripts/desk/tab-mine.js", /<p class="desk-mine__whatsnew" hidden><a class="kit-go" /],
  ["src/scripts/desk/tab-mine.js", /<a class="kit-go" href="\/study\/\?notebook">Notebook</],
  // A chapter with nothing kept points on to the whole Notebook (E309).
  ["src/scripts/desk/tab-mine.js", /<p class="desk-mine__onward" hidden><a class="kit-go" href="\/study\/\?notebook"><\/a>/],
  ["src/scripts/desk/tab-greek.js", /make\("a", "kit-go", `Glossary: /],
  ["src/scripts/desk/desk-panes.js", /make\("a", "kit-go", `Read /],
  ["src/scripts/desk/change-notice.js", /el\("a", "kit-go", "Release note"\)/],
  ["src/scripts/desk/sheets/sheet-lit.js", /make\("a", "kit-go", "Release note"\)/],
  ["src/scripts/desk/sheets/sheet-beside.js", /make\("a", "kit-go desk-beside__open"\)/],
  ["src/scripts/desk/collections/collection-beside.js", /make\("a", "kit-go desk-beside__open"\)/],
  // The account's links, each under its button rather than beside it as one (BVJ, 2026-12-19).
  ["src/scripts/desk/account/page.js", /h\("a", \{ class: "kit-go", href: "\/delete-account\/", text: WORDS\.deleteMore \}\)/],
  ["src/scripts/desk/account/page.js", /h\("a", \{ class: "kit-go", href: ACCOUNT_PATH, text: WORDS\.homeTitle \}\)/],
  ["src/scripts/desk/account/notebook.js", /h\("a", \{ class: "kit-go", href: notice\?\.link \?\? SUSPENDED_LINK, text: noticeLinkLabel\("suspended"\) \}\)/],
];

/** Every source file that could draw one. */
function sources(dir = join(repo, "src"), out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "data" && e.name !== "content") sources(p, out);
    } else if (/\.(astro|js|mjs)$/.test(e.name)) out.push(relative(repo, p).replace(/\\/g, "/"));
  }
  return out;
}

test("the arrow is one rule of the kit's, on screen only, joined to the last word, and unheard (Q396)", () => {
  const css = read("src/styles/kit.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const rule = /@media screen \{\s*\.kit-go::after \{\s*content: "\\00a0→";\s*content: "\\00a0→" \/ "";\s*\}/;
  assert.match(css, rule, "a no-break space and the arrow, then the same with nothing to hear");
  assert.match(css, /\.kit-btn\.kit-go::after \{\s*content: "→";\s*content: "→" \/ "";\s*\}/, "in a button, the button's gap sets it off");
  assert.equal((css.match(/\.kit-go/g) || []).length, 2, "nothing else draws it");
});

test("each link that stands alone carries it, and its words hold no arrow of their own", () => {
  const missing = USES.filter(([rel, re]) => !re.test(read(rel))).map(([rel, re]) => `${rel}: ${re}`);
  assert.deepEqual(missing, []);
  // One name per use: a new kit-go is named here.
  const counts = new Map();
  for (const [rel] of USES) counts.set(rel, (counts.get(rel) || 0) + 1);
  const found = new Map();
  for (const rel of sources()) {
    const n = (read(rel).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "").match(/kit-go\b/g) || []).length;
    if (n) found.set(rel, n);
  }
  assert.deepEqual([...found].sort(), [...counts].sort(), "every kit-go in the source is in USES");
});

test("“See in footnotes” points right: nothing in the source draws it with a down arrow (BVJ, 2026-12-01)", () => {
  const down = sources().filter((rel) => /footnotes ↓/.test(read(rel)));
  assert.deepEqual(down, []);
});

test("none is on a link that opens a new tab, whose own mark says so, nor in /apps' mirrored files", () => {
  for (const rel of sources()) {
    const s = read(rel);
    assert.doesNotMatch(s, /<a[^>]*kit-go[^>]*target="_blank"|<a[^>]*target="_blank"[^>]*kit-go/, rel);
    if (rel.startsWith("src/components/apps/")) assert.doesNotMatch(s, /kit-go/, rel);
  }
});
