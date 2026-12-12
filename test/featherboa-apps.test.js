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
//   4.5:1 by day and by night, at rest and with a tab pointed at, which
//   shades the band by day and lights it after dark (BDR, queue Q278).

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
  // The callouts' and the carousel's titles are h2s at Heading, as the
  // sections' are; the comparison's reference, the page's one h3, stays at
  // Subhead (BVJ, 2026-12-03, E262; BDR: "should be larger").
  assert.match(site.get("--apps-type-card"), /^500 var\(--size-heading\)\/var\(--leading-heading\) /);
  const reference = answers(read(SITE), (rule) => rule === ".apps .examples");
  assert.deepEqual([...reference.keys()], ["--apps-type-card"]);
  assert.match(reference.get("--apps-type-card"), /^500 var\(--size-subhead\)\/var\(--leading-subhead\) var\(--font-display\)$/);
  for (const role of ["lede", "body", "scripture", "note"]) assert.match(site.get(`--apps-type-${role}`), /var\(--font-text\)$/, role);
  assert.match(site.get("--apps-type-small"), /var\(--size-small-label\).* var\(--font-control\)$/);
});

test("the page's controls are the kit's, by the names apps.astro passes", () => {
  const page = read("src/pages/apps.astro");
  const pick = (key) => (new RegExp(`\\b${key}: "([^"]+)"`).exec(page) ?? [])[1];
  // Both at the kit's large size (BVJ, 2026-12-03, E261: BDR found the
  // label size "too small" for the page's way in).
  assert.equal(pick("primary"), "kit-btn kit-btn--filled kit-btn--large", "a store pair's first is the one filled");
  assert.equal(pick("secondary"), "kit-btn kit-btn--tinted kit-btn--large");
  assert.match(
    read("src/styles/kit.css"),
    /\n\.kit-btn\.kit-btn--large \{\s*min-height: var\(--target-large\);\s*padding: 0 var\(--space-5\);\s*font-size: var\(--size-text\);\s*\}/,
  );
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

test("the way to App support is the closing section's last line, mirrored with the LSC site (Q27, Q284)", () => {
  // BVJ, Q284: "yes, and it can be mirrored on the LSC site also." The
  // address is written in full, so the LSC site's copy reaches litbible.net's
  // page, where it opens in the same tab (leavesSite).
  const section = JSON.parse(read("src/content/apps-sections/get-app.json"));
  assert.deepEqual(section.help, {
    text: "Something not working, or an idea for the app?",
    link: { label: "Write to App support", href: "https://litbible.net/app-support/" },
  });
  // Its words, then its link, the sentence's period after it.
  const closing = read("src/components/apps/JoinBeta.astro");
  assert.match(
    closing,
    /<p class="get-app__help">\s*<span set:html=\{inline\(section\.help\.text\)\}><\/span>\{' '\}<a href=\{section\.help\.link\.href\}[^>]*>\{section\.help\.link\.label\}<\/a>\.\s*<\/p>/,
  );
  // A step under the store buttons, at the note's size in the second ink: the
  // hooks each site answers, so the LSC site's bridge needs no new one.
  assert.match(closing, /\.get-app__help \{\s*margin-top: var\(--space-5\);\s*font: var\(--apps-type-note\);\s*color: var\(--apps-text-2\);/);
  // litbible.net's own line under the sections is gone with its rule.
  assert.doesNotMatch(read("src/pages/apps.astro"), /app-support|apps-help/);
  assert.doesNotMatch(read("src/styles/pages/apps-site.css"), /apps-help/);
  // Nothing else in the mirror links App support.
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
  assert.deepEqual(
    linked.filter((rel) => !rel.endsWith("CLAUDE.md")),
    ["src/content/apps-sections/get-app.json"],
  );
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
/** A wash written rgba(r, g, b, a): its ink and its strength, or null. */
const wash = (value) => {
  const m = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/.exec(value ?? "");
  return m && { ink: m.slice(1, 4).map(Number), alpha: Number(m[4]) };
};
const over = (base, { ink, alpha }) => base.map((v, i) => v * (1 - alpha) + ink[i] * alpha);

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

test("white words on the season bands reach 4.5:1, by day and by night, at rest and pointed at", () => {
  // The tabs' row pins the kit's inks to white at full strength, and the
  // pointer's wash to a tenth of black by day and of white after dark, by
  // both of the site's mechanisms (apps-site.css).
  const row = new Map();
  const dark = { os: null, chosen: null };
  for (const d of declarations(read(SITE))) {
    const where = d.context.join(" ");
    if (where === ".apps .church-year__chips") row.set(d.prop, d.value);
    else if (d.prop !== "--color-tint") continue;
    else if (where === '@media (prefers-color-scheme: dark) :root:not([data-theme="light"]) .apps .church-year__chips') dark.os = d.value;
    else if (where === ':root[data-theme="dark"] .apps .church-year__chips') dark.chosen = d.value;
  }
  assert.equal(row.get("--color-text-rgb"), "255, 255, 255");
  assert.equal(row.get("--text-2-alpha"), "1", "a tab's words at rest are full white");
  assert.equal(row.get("--color-press"), "#FFFFFF");
  // BDR, 2026-11-30 (queue Q278): softened so white words pass there too.
  // By day a white wash faint enough to keep 4.5:1 on Easter's gold (about
  // 1.5%) can't be seen, so a tab pointed at is shaded instead.
  const byDay = wash(row.get("--color-tint"));
  assert.deepEqual(byDay?.ink, [0, 0, 0], "by day a tab pointed at is shaded, never lit");
  assert.ok(byDay.alpha > 0 && byDay.alpha <= 0.1);
  assert.equal(dark.os, dark.chosen, "after dark both mechanisms give the same wash");
  const byNight = wash(dark.chosen);
  assert.deepEqual(byNight?.ink, [255, 255, 255], "after dark a tab pointed at is lit, since a shade of the near-black bands wouldn't show");
  assert.ok(byNight.alpha > 0);

  const { day, night } = bands();
  assert.equal(Object.keys(day).length, 5);
  assert.equal(Object.keys(night).length, 5);
  assert.equal(day.easter, "#946F00", "BDR's web gold (queue Q278)");
  const bad = [];
  for (const [when, set, pointed] of [["day", day, byDay], ["night", night, byNight]]) {
    for (const [season, value] of Object.entries(set)) {
      const band = hex(value);
      const worst = Math.min(ratio(WHITE, band), ratio(WHITE, over(band, pointed)));
      if (worst < 4.5) bad.push(`${when} ${season} ${value}: ${worst.toFixed(2)}:1`);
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
