// /apps in Featherboa (FEATHERBOA-LEDGER.md, the AP rows). The page is the
// same files on litbible.net and the LSC site (src/components/apps/CLAUDE.md):
// they carry the page itself, and each site says how it looks through the
// hooks apps.css lists, answered in a stylesheet the site keeps to itself
// (here, src/styles/pages/apps-site.css). Held here:
// - the hooks the mirror reads are the ones apps-site.css and the Studio's
//   board answer, no more and no fewer, and the mirror answers none;
// - the mirror writes no face, size, weight, tracking, capitals, corner,
//   shadow, speed, link, or button of its own, and no color but the page's;
// - litbible's answers are Featherboa's tokens;
// - the controls are the kit's, by the class names apps.astro passes;
// - the way to App support is litbible.net's own line, outside the mirror;
// - white words on the season bands, where the seasons' tabs lie, reach
//   4.5:1, but on Easter's gold by day under a pointed season's wash
//   (BDR's web gold, 3.9:1 there and 4.6:1 at rest; queue Q278).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { declarations, isMirrored, repo, styleSources } from "./helpers/featherboa-css.mjs";
import { DEFAULT_CLASSES } from "../src/components/apps/render.ts";

const read = (rel) => readFileSync(join(repo, rel), "utf8");
const SITE = "src/styles/pages/apps-site.css";
const BOARD = "scripts/apps-studio/board/page.css";
const MIRROR = styleSources().filter(({ rel }) => isMirrored(rel));
const sorted = (xs) => [...xs].sort();

/** The hooks a stylesheet answers in its rules matching `where`: name → value. */
function answers(css, where) {
  const out = new Map();
  for (const d of declarations(css)) if (d.prop.startsWith("--apps-") && where(d.context.at(-1) ?? "")) out.set(d.prop, d.value);
  return out;
}

test("the mirror reads only the hooks each site answers, and answers none itself", () => {
  const reads = new Set();
  const own = [];
  for (const { rel, css } of MIRROR) {
    for (const d of declarations(css)) {
      for (const m of d.value.matchAll(/var\((--apps-[a-z0-9-]+)/g)) reads.add(m[1]);
      if (d.prop.startsWith("--apps-")) own.push(`${rel}:${d.line} ${d.prop}`);
    }
  }
  assert.deepEqual(own, [], "a hook is the site's to answer");
  const site = answers(read(SITE), (rule) => rule === ".apps");
  assert.deepEqual(sorted(site.keys()), sorted(reads), "apps-site.css answers every hook the mirror reads, and no other");
  const board = answers(read(BOARD), (rule) => rule === ".replica");
  assert.deepEqual(sorted(board.keys()), sorted(reads), "board-css.mjs's BASE answers every hook (npm run studio:apps -- board-css)");
});

/** What the mirror may write, by property: a hook, or the page's own value, named. */
const MIRROR_RULES = [
  [/^font$/, /^var\(--apps-type-[a-z]+\)$/],
  [/^(font-family|font-size|font-weight|font-style|line-height|text-decoration.*|animation.*|outline.*)$/, null],
  [/^letter-spacing$/, /^var\(--apps-track-[a-z]+\)$/],
  [/^font-variation-settings$/, /^var\(--apps-axes-[a-z]+\)$/],
  [/^text-transform$/, /^var\(--apps-case-small\)$/],
  // The app icons' squircle, a device picture's own corners, and the dot's circle are the art's.
  [/^border-radius$/, /^(var\(--apps-radius-card\)|22%|18px|50%)$/],
  // The dot's white ring, so the showing season's dot stays seen on its own band.
  [/^box-shadow$/, /^0 0 0 1\.5px rgb\(255 255 255 \/ 0\.9\)$/],
  [/^filter$/, /^var\(--apps-device-filter\)$/],
  [/^transition$/, /^(none|[a-z-]+ var\(--apps-dur-(fade|tint)\) var\(--apps-ease\))$/],
  [/^color$/, /^(var\(--apps-[a-z0-9-]+\)|inherit|#fff)$/],
];

/** Colors the page owns: the seasons and their bands (the iOS app's), white on
 *  a band, a band's shaded foot, and the Android icon's tile. */
const OWN_COLOR = /^(--season-|--band-|color$|--focus-ring$|background$|box-shadow$)/;

test("the mirror carries the page and no site's design", () => {
  const bad = [];
  for (const { rel, css } of MIRROR) {
    for (const d of declarations(css)) {
      const at = `${rel}:${d.line} ${d.prop}: ${d.value}`;
      const rule = MIRROR_RULES.find(([prop]) => prop.test(d.prop));
      if (rule && !(rule[1] && rule[1].test(d.value))) bad.push(`${at} (the site's to say, through a hook)`);
      if (/\d(\.\d+)?ch\b/.test(d.value)) bad.push(`${at} (a column in characters is calc(N * var(--apps-ch)))`);
      if (/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i.test(d.value) && !OWN_COLOR.test(d.prop)) bad.push(`${at} (a color of the site's)`);
      if (d.prop === "background" && /#[0-9a-f]{3,8}\b|\brgba?\(/i.test(d.value) && !/^(#1b2318|linear-gradient\(to bottom, transparent, rgb\(0 0 0 \/ var\(--band-shade\)\)\) var\(--(callout|cy)-band\))$/.test(d.value)) {
        bad.push(`${at} (a surface of the site's)`);
      }
      const selector = d.context.at(-1) ?? "";
      if (/(^|[\s>+~,(])(a|button)(?![\w-])|\.btn\b|::selection/.test(selector)) bad.push(`${rel}:${d.line} ${selector} (links and controls are each site's)`);
    }
  }
  assert.deepEqual(bad, [], `${bad.length} in the mirror:\n${bad.join("\n")}`);
});

/** Featherboa's answer to each kind of hook. */
const TOKEN = [
  [/^--apps-type-/, /^(400|500|600) var\(--size-[a-z-]+\)\/var\(--leading-[a-z-]+\) var\(--font-(display|text|control)\)$/],
  [/^--apps-track-/, /^normal$/],
  [/^--apps-axes-/, /^var\(--fraunces-(title|heading)\)$/],
  [/^--apps-case-/, /^none$/],
  [/^--apps-ch$/, /^var\(--ch\)$/],
  [/^--apps-radius-/, /^var\(--radius-(press|float)\)$/],
  [/^--apps-device-filter$/, /^none$/],
  [/^--apps-dur-/, /^var\(--dur-(quick|settled|large)\)$/],
  [/^--apps-ease$/, /^var\(--ease\)$/],
  [/^--apps-gutter$/, /^var\(--gutter\)$/],
  [/^--apps-/, /^var\(--color-[a-z0-9-]+\)$/],
];

test("litbible.net answers every hook with Featherboa's tokens", () => {
  const site = answers(read(SITE), (rule) => rule === ".apps");
  const bad = [];
  for (const [hook, value] of site) {
    const [, want] = TOKEN.find(([name]) => name.test(hook));
    if (!want.test(value)) bad.push(`${hook}: ${value}`);
  }
  assert.deepEqual(bad, []);
  // The page's one title is a Title in the display face, and keeps the wonk;
  // the other titles take the headings' axes (src/styles/CLAUDE.md, "Fonts").
  assert.match(site.get("--apps-type-hero"), /var\(--size-title\).* var\(--font-display\)$/);
  assert.equal(site.get("--apps-axes-hero"), "var(--fraunces-title)");
  assert.equal(site.get("--apps-axes-display"), "var(--fraunces-heading)");
  for (const role of ["section", "closing", "card"]) assert.match(site.get(`--apps-type-${role}`), /var\(--font-display\)$/, role);
  for (const role of ["lede", "body", "scripture", "note"]) assert.match(site.get(`--apps-type-${role}`), /var\(--font-text\)$/, role);
  assert.match(site.get("--apps-type-small"), /var\(--size-small-label\).* var\(--font-control\)$/);
});

test("the page's controls are the kit's, by the names apps.astro passes", () => {
  const page = read("src/pages/apps.astro");
  const pick = (key) => (new RegExp(`\\b${key}: "([^"]+)"`).exec(page) ?? [])[1];
  assert.equal(pick("primary"), "kit-btn kit-btn--filled", "a store pair's first is the one filled");
  assert.equal(pick("secondary"), "kit-btn kit-btn--tinted");
  assert.equal(pick("chip"), "kit-tab", "the seasons are tabs: they change what the stage shows");
  assert.match(page, /<AppsPage classes=\{classes\} \/>/);
  assert.match(page, /import "\.\.\/styles\/pages\/apps\.css";\nimport "\.\.\/styles\/pages\/apps-site\.css";/);
  // The names the mirror falls back to are the LSC site's to draw: no stylesheet
  // here draws them, so a page without `classes` shows plain links, not a look.
  const names = Object.values(DEFAULT_CLASSES).flatMap((v) => v.split(/\s+/)).filter(Boolean);
  const bad = [];
  for (const { rel, css } of styleSources()) {
    for (const d of declarations(css)) {
      const selector = d.context.at(-1) ?? "";
      for (const n of names) if (new RegExp(`\\.${n}(?![\\w-])`).test(selector)) bad.push(`${rel}:${d.line} ${selector}`);
    }
  }
  assert.deepEqual([...new Set(bad)], []);
});

test("the way to App support is litbible.net's own line, under the mirror's sections (Q27)", () => {
  const page = read("src/pages/apps.astro");
  assert.match(
    page,
    /<AppsPage classes=\{classes\} \/>\n\s*<p class="container apps-help">[^<]+<a href="\/app-support">[^<]+<\/a>\.<\/p>\n<\/Layout>/,
    "one line after the sections, linking /app-support",
  );
  // App support is litbible.net's page, so nothing mirrored links it.
  const linked = [];
  (function walk(dir) {
    for (const e of readdirSync(join(repo, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(rel);
      else if (read(rel).includes("app-support")) linked.push(rel);
    }
  })("src/components/apps");
  for (const dir of ["apps-sections", "callouts", "examples", "seasons"]) {
    for (const name of readdirSync(join(repo, "src/content", dir))) {
      if (read(`src/content/${dir}/${name}`).includes("app-support")) linked.push(`src/content/${dir}/${name}`);
    }
  }
  assert.deepEqual(linked.filter((rel) => !rel.endsWith("CLAUDE.md")), []);
});

// ---------- white words on the season bands ----------

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const channel = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const WHITE = [255, 255, 255];
const over = (base, alpha) => base.map((v) => v * (1 - alpha) + 255 * alpha);

/** The band colors apps.css gives by day (on .apps) and by night (the reader's Dark). */
function bands() {
  const day = {};
  const night = {};
  for (const d of declarations(read("src/styles/pages/apps.css"))) {
    const m = /^--band-(advent|christmas|lent|easter|ot)$/.exec(d.prop);
    if (!m) continue;
    const where = d.context.join(" ");
    if (where === ".apps") day[m[1]] = d.value;
    else if (where === ':root[data-theme="dark"] .apps') night[m[1]] = d.value;
  }
  return { day, night };
}

test("white words on the season bands reach 4.5:1, at rest and pointed at, but Easter's gold by day", () => {
  // The tabs' row pins the kit's inks to white at full strength, and the
  // pointer's wash to a tenth of white (apps-site.css).
  const row = new Map();
  for (const d of declarations(read(SITE))) if (d.context.at(-1) === ".apps .church-year__chips") row.set(d.prop, d.value);
  assert.equal(row.get("--color-text-rgb"), "255, 255, 255");
  assert.equal(row.get("--text-2-alpha"), "1", "a tab's words at rest are full white");
  assert.equal(row.get("--color-press"), "#FFFFFF");
  const wash = Number(/^rgba\(255, 255, 255, ([\d.]+)\)$/.exec(row.get("--color-tint") ?? "")?.[1]);
  assert.ok(wash > 0 && wash <= 0.1, "the pointer's wash keeps 4.5:1 on Christmas's red");

  const { day, night } = bands();
  assert.equal(Object.keys(day).length, 5);
  assert.equal(Object.keys(night).length, 5);
  // BDR chose a web gold, #946F00 (queue Q278): 4.6:1 under white at rest,
  // 3.9:1 under a pointed season's wash.
  const KNOWN = new Set(["day easter"]);
  assert.equal(day.easter, "#946F00");
  assert.ok(ratio(WHITE, hex(day.easter)) >= 4.5, "Easter's band passes at rest");
  const bad = [];
  for (const [when, set] of Object.entries({ day, night })) {
    for (const [season, value] of Object.entries(set)) {
      const band = hex(value);
      const worst = Math.min(ratio(WHITE, band), ratio(WHITE, over(band, wash)));
      const key = `${when} ${season}`;
      if (KNOWN.has(key)) assert.ok(worst < 4.5, `${key} passes now: take it out of KNOWN`);
      else if (worst < 4.5) bad.push(`${key} ${value}: ${worst.toFixed(2)}:1`);
    }
  }
  assert.deepEqual(bad, []);
});

// BDR's markup (queue Q282, 2026-11-29; AP-25, AP-26). The board's side is
// held in test/apps-studio.test.js, and the tabs' keys in
// test/featherboa-apps-carousel.test.js.
test("the cards' titles are h2s, the seasons are tabs, and the store marks are simple-icons'", async () => {
  const callouts = read("src/components/apps/ReaderCallouts.astro");
  const carousel = read("src/components/apps/ChurchYearCarousel.astro");
  assert.match(callouts, /<h2 class="callout__title">/);
  assert.match(carousel, /<h2 class="church-year__title" id="church-year-title"/);
  assert.doesNotMatch(callouts + carousel, /<h3\b/, "the reader section has no title of its own, so an h3 there falls under the comparison's");

  assert.match(carousel, /role="tablist" aria-labelledby="church-year-title"/);
  for (const attr of ['role="tab"', "id={`church-year-tab-${i}`}", "aria-controls={`church-year-frame-${i}`}", "aria-selected=", "tabindex=", 'role="tabpanel"', "id={`church-year-frame-${i}`}", "aria-labelledby={`church-year-tab-${i}`}"]) {
    assert.ok(carousel.includes(attr), attr);
  }
  assert.doesNotMatch(carousel, /aria-pressed|role="list(item)?"/, "no longer a list of pressed buttons");

  const { siApple, siAndroid } = await import("simple-icons");
  const { APPLE, ANDROID } = await import("../scripts/apps-studio/board/page.js");
  const marks = [...read("src/components/apps/PlatformIcon.astro").matchAll(/<svg[\s\S]*?<\/svg>/g)].map((m) => m[0].replace(/>\s+</g, "><"));
  assert.deepEqual(marks, [APPLE, ANDROID], "the board draws the component's marks");
  assert.deepEqual(marks.map((svg) => /\bd="([^"]+)"/.exec(svg)[1]), [siApple.path, siAndroid.path], "simple-icons' own paths");
});
