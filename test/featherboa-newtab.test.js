// The new-tab mark (BVJ, Checkpoint A, Q6): the icon set's drawing after a
// link that opens a new tab, drawn by one rule in kit.css, and after the
// punctuation that follows such a link rather than before it (BVJ,
// 2026-11-17: "The period should be up against the '4.0'"). What's held:
// the rule's drawing is the icon set's, it reaches the screen only, it keeps
// off what names itself, and every way a link is written holds its
// punctuation (the linker's bodies, the Greek credit, the hand-written
// anchors in .astro files).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "../src/lib/icons.mjs";
import { holdNewTabTails, openExternalLinks } from "../src/lib/external-links.mjs";
import { creditHtml } from "../src/lib/greek-credits.mjs";
import { linkRefs } from "../src/lib/scripture-refs-data.mjs";

const repo = join(fileURLToPath(import.meta.url), "..", "..");
const kit = readFileSync(join(repo, "src/styles/kit.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** The block that opens at the first `{` after `index`, braces matched. */
function blockAt(css, index) {
  const open = css.indexOf("{", index);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error("unclosed block");
}

const screen = blockAt(kit, kit.indexOf("@media screen {"));

test("the mark is the icon set's new-tab drawing, at the set's stroke", () => {
  assert.ok(ICONS["new-tab"], "src/lib/icons.mjs has the new-tab icon (scripts/build-icons.mjs)");
  const paths = [...ICONS["new-tab"].matchAll(/d="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(paths.length >= 3);
  const masks = [...screen.matchAll(/(?:-webkit-)?mask:\s*url\("data:image\/svg\+xml,([^"]+)"\)/g)].map((m) => decodeURIComponent(m[1]));
  assert.equal(masks.length, 2, "mask and -webkit-mask");
  for (const svg of masks) {
    assert.deepEqual([...svg.matchAll(/d='([^']+)'/g)].map((m) => m[1]), paths, "the same paths as the icon set's");
    assert.match(svg, /stroke-width='1\.5'/, "the set's stroke (icons.mjs)");
    assert.match(svg, /stroke-linecap='round'/);
  }
});

test("it is drawn on screen only, after a new-tab link and after held punctuation", () => {
  let rest = kit;
  for (const at of ["@media screen {", "@media screen and (forced-colors: active)"]) {
    const i = rest.indexOf(at);
    assert.ok(i >= 0, at);
    rest = rest.slice(0, i) + rest.slice(i).replace(`{${blockAt(rest, i)}}`, "{}");
  }
  assert.doesNotMatch(rest, /target="_blank"|newtab-tail/, "nothing draws the mark outside the screen's blocks");
  const selector = screen.slice(0, screen.indexOf("{"));
  assert.match(selector, /a\[target="_blank"\]:not\(/);
  assert.match(selector, /\.newtab-tail::after/);
  for (const off of [":has(img, picture, .desk-newtab, .desk-open-icon)", ".kit-icon", ".social-links a", ".litab__cta", ".apps a", ".desk-lit__heading a", ".newtab-tail > a"]) {
    assert.ok(selector.includes(off), `kept off ${off}`);
  }
  assert.match(blockAt(screen, screen.lastIndexOf(".newtab-tail::after {")), /background-color:\s*var\(--link\)/, "held punctuation is the sentence's, so the mark names the link's color");
  const forced = blockAt(kit, kit.indexOf("@media screen and (forced-colors: active)"));
  assert.match(forced, /forced-color-adjust:\s*none/);
  assert.match(forced, /background-color:\s*LinkText/);
});

test("holdNewTabTails keeps the punctuation after a new-tab link with it", () => {
  const away = (t) => `<a href="https://example.org/" rel="noopener noreferrer" target="_blank">${t}</a>`;
  const held = (t, p) => `<span class="newtab-tail">${away(t)}${p}</span>`;
  assert.equal(holdNewTabTails(`under ${away("CC BY 4.0")}.`), `under ${held("CC BY 4.0", ".")}`);
  assert.equal(
    holdNewTabTails(`see ${away("Psalm 22:1")}, ${away("Isaiah 53")}; and`),
    `see ${held("Psalm 22:1", ",")} ${held("Isaiah 53", ";")} and`,
  );
  assert.equal(holdNewTabTails(`(${away("Psalm 40:6")}).`), `(${held("Psalm 40:6", ").")}`);
  assert.equal(holdNewTabTails(`“${away("a")}”.`), `“${held("a", "”.")}`);
  for (const alone of [`${away("x")} (then)`, `${away("x")}`, `<a href="/john-3">John 3</a>.`, `<a href="https://example.org/" target="_self">x</a>.`]) {
    assert.equal(holdNewTabTails(alone), alone, alone);
  }
  const once = holdNewTabTails(`${away("x")}. ${away("y")},`);
  assert.equal(holdNewTabTails(once), once, "running twice changes nothing");
});

test("the rendered bodies, the Greek credit, and the outside links hold it", () => {
  assert.equal(
    linkRefs('<p>Compare <a href="https://www.sefaria.org/x">Psalm 22:1</a>.</p>'),
    '<p>Compare <span class="newtab-tail"><a href="https://www.sefaria.org/x" rel="noopener noreferrer" target="_blank">Psalm 22:1</a>.</span></p>',
  );
  const credit = creditHtml((s) => s);
  assert.match(credit, /<span class="newtab-tail"><a [^>]*>SBLGNT<\/a>;<\/span>/);
  assert.doesNotMatch(credit.replace(/<span class="newtab-tail">[\s\S]*?<\/span>/g, ""), /target="_blank"[^>]*>[^<]*<\/a>[.,;:!?)]/, "no outside link in the credit leaves its punctuation outside");
  // openExternalLinks alone stays as it was: notes and a sheet's copy call it.
  assert.equal(openExternalLinks('<a href="https://example.org/">x</a>.'), '<a href="https://example.org/" rel="noopener noreferrer" target="_blank">x</a>.');
});

/** Every .astro file under src/, but /apps' mirrored sections (no mark there). */
function astroFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (relative(repo, p).replace(/\\/g, "/") !== "src/components/apps") astroFiles(p, out);
    } else if (name.endsWith(".astro")) out.push(p);
  }
  return out;
}

test("a hand-written new-tab link followed by punctuation holds it", () => {
  const loose = [];
  for (const file of astroFiles(join(repo, "src"))) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/<a\b[\s\S]*?<\/a\s*>/g)) {
      const tag = m[0].slice(0, m[0].search(/>/) + 1);
      if (!/_blank/.test(tag) || /\bkit-(?:btn|icon)\b/.test(tag)) continue;
      const after = src.slice(m.index + m[0].length, m.index + m[0].length + 1);
      if (!/[.,;:!?)\]”’]/.test(after)) continue;
      if (src.slice(0, m.index).endsWith('<span class="newtab-tail">')) continue;
      loose.push(`${relative(repo, file)}: ${m[0].replace(/\s+/g, " ").slice(0, 90)}${after}`);
    }
  }
  assert.deepEqual(loose, [], `wrap each in <span class="newtab-tail">:\n${loose.join("\n")}`);
});
