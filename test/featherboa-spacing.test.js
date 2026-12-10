// One spacing scale (SITE-FEATHERBOA.md, "Sizes"; SZ-12): every gap, padding,
// and margin is 4, 8, 12, 16, 24, 32, 48, 64, or 96 pixels, written as the
// scale's tokens (--space-1 to --space-9 in tokens.css). Featherboa's new
// stylesheets (NEW) are held whole; since Checkpoint A every other stylesheet
// and component style is held too, Study's own since the pass at the end of
// Phase 13 (Q374), but for the sync's, which waits, and print (LATER), a
// sheet's paper and the screens present mode shows a room, which keep their
// own units (onPaper, onSlide; Phase 11), and a few values that place a box
// rather than space it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { declarations, onPaper, onSlide, repo, splitTop, styleSources } from "./helpers/featherboa-css.mjs";

/** Featherboa's new stylesheets, each held to the scale whole. */
const NEW = [
  "src/styles/kit.css",
  "src/styles/header.css",
  "src/styles/footer.css",
  "src/styles/pages/license.css",
  "src/styles/pages/colophon.css",
  "src/styles/pages/whats-new.css",
  // The passage picker and /read, its page at full size (Phase 4).
  "src/styles/picker.css",
  "src/styles/pages/read.css",
  // Search: its page, the tray's rows, and the Build a search window (Phase 6).
  "src/styles/search.css",
  // The reading page: chapters reading on, their headings, drafts (Phase 4, part two).
  "src/styles/reading-page.css",
  // The pages no decision draws (BP-07): on the scale since Phase 7. The
  // podcast page's stays out, for its photo and cover's overlap (queue Q23).
  "src/styles/pages/about.css",
  "src/styles/pages/account.css",
  "src/styles/pages/contact.css",
  "src/styles/pages/courses.css",
  "src/styles/pages/article.css",
  "src/styles/pages/glossary.css",
  "src/styles/glossary-pair.css",
  // The glossary's and About's line under the header, and Back to top.
  "src/styles/contents-line.css",
  "src/styles/pages/home.css",
  "src/styles/pages/liberating-scripture-collective.css",
  "src/styles/pages/privacy.css",
  "src/styles/pages/release-notes.css",
  "src/styles/pages/support.css",
  "src/styles/pages/translation-commitments.css",
  "src/styles/pages/unsubscribe.css",
  // All settings (Phase 4, part three).
  "src/styles/pages/settings.css",
  // The articles index (Phase 9 sweep).
  "src/styles/articles.css",
  // Scripture's panes of tabs on Study (Phase 9b).
  "src/styles/desk-panes.css",
  "src/styles/desk-frame.css",
  // A sheet's page, but for the page's own rules, which keep the paper's
  // points (Phase 11a; `onPaper`).
  "src/styles/desk-sheet-page.css",
  // The Greek tab (Phase 12).
  "src/styles/desk-greek.css",
];

/** Stylesheets left out: the sync's, which waits for the session on the
 *  sync after the run (Q135, BVJ's yes at Checkpoint A); print, which keeps
 *  its points (Phase 8); and tokens.css, which defines the steps. Study's
 *  own came onto the scale in the pass at the end of Phase 13
 *  (SITE-FEATHERBOA-BUILD.md, Q374). */
const LATER = new Set([
  "src/styles/desk-sync.css",
  "src/styles/print.css",
  "src/styles/tokens.css",
]);

/** A margin worked out from the column's, the window's, or the notebook's
 *  width places a box (the column's left edge, a full-bleed band); it is
 *  not a gap. */
const PLACES = /var\(--reading-width\)|var\(--desk-width\)|50vw/;

/** Spacing left off the scale on purpose, keyed "selector|property|value". */
const EXEMPT = new Map([
  // Visually hidden helpers: a one-pixel overlap is what hides them.
  [".sr-only|margin|-1px", "visually hidden"],
  [".footer-newsletter__honeypot|margin|-1px", "visually hidden"],
  ["html[data-vn=\"off\"] .chapter-paragraphs:not([data-own-marks]) sup.vn:not(:focus-visible), html[data-fn=\"off\"] .chapter-paragraphs:not([data-own-marks]) sup.fn-ref:not(:focus-within)|margin|-1px", "visually hidden"],
  [".pf-visually-hidden|margin|-1px", "visually hidden"],
  // Geometry that is not a gap on the scale.
  [".lit-panel__grip|margin-right|-2px", "optical: tucks the grip's dots against the panel's edge"],
  ["[data-more=\"card\"]::after|margin-top|calc(-1 * (var(--more-fade) + var(--more-gap, 0px)))", "takes back the fade's own height and its card's gap, so it adds none (E246)"],
  [".fit-platforms|margin-top|-170px", "the podcast's cover rides up over its photo (queue Q23)"],
  [".fit-platforms|margin-top|-40px", "the podcast's cover rides up over its photo (queue Q23)"],
  ["blockquote.hbq .hbq-line, .chapter-paragraphs blockquote.hbq .hbq-line|padding-left|calc(var(--hbq-vn-gutter) + var(--hbq-wrap-indent))", "a poem's line: the verse number's gutter and its wrapped lines' hang, inside the indents queue Q193 set"],
  // Study (the pass at the end of Phase 13, Q374).
  [".desk-panel__name|margin|calc(-1 * var(--ring-room))", "room for the name's focus ring, taken back so the name sits where it is drawn"],
  [".desk-panel__name|padding|var(--ring-room)", "room for the name's focus ring: the ring's width and offset"],
  ["ol.footnotes[data-desk-fn-pills]|padding-left|var(--desk-fn-indent, 0px)", "footnote-pills.js measures what the pills leave missing and indents the list by it"],
  [".desk-lit__text|padding-bottom|var(--desk-lit-below, 40vh)", "room below the text's end for its last verses to reach the reading line, measured by lit-pane.js"],
  [".desk-pane .collection-page__members|padding-bottom|calc(2 * var(--space-9))", "room under a collection's last member, so what is added at the end comes into view by the pane's scroll alone: the header's 80px the pane lies under the window by, and the undo bar's 84px (E314)"],
  ["html[data-desk-panes] .desk-panel|margin-top|calc(-1 * var(--stuck-header, 0px))", "places a box: the right pane starts the header's height above its rail, so it is stuck from the page's top under the header (BVJ, 2026-12-07)"],
  [".desk-lit[data-vn=\"off\"] .chapter-paragraphs sup.vn:not(:focus-visible), .desk-lit[data-fn=\"off\"] .chapter-paragraphs sup.fn-ref:not(:focus-within)|margin|-1px", "visually hidden"],
  [".desk-lit[data-vn=\"off\"] .desk-lit__heading:not(.desk-lit__heading--book):not(:focus-within), .desk-lit[data-vn=\"off\"] .desk-lit__heading-number|margin|-1px", "visually hidden"],
  [".footnotes > li.desk-fn > .desk-fn-pills|padding-right|14px", "PILL_OFFSET (desk-footnote-pills.mjs) restates it, and the text-width line fits between Pin and the text (E83)"],
  // Optical alignment of a glyph with the text beside it.
  [".desk-item__glyph|margin-top|0.2em", "optical: aligns the icon with the first line"],
  [".desk-verse__glyph|margin-top|0.2em", "optical: aligns the icon with the first line"],
  [".go-deeper dt|padding-top|0.2em", "optical: lines the label up with its text"],
  [".applaunch-feature-icon|margin-top|2px", "optical: aligns the icon with the first line"],
  [".welcome-feature-icon|margin-top|2px", "optical: aligns the icon with the first line"],
  // /apps (the mirror, src/components/apps/CLAUDE.md): the page's own
  // geometry, which both sites share, and the gutter each site gives it.
  [".hero__phone--front|margin-left|-13%", "the hero's two phones overlap"],
  [".bigscreens__device--fold|margin-left|calc(var(--pad-h) * -0.15)", "the devices overlap, by a share of the tablet's width"],
  [".bigscreens__stage--trio .bigscreens__device--fold|margin-right|calc(var(--pad-h) * -0.15)", "the devices overlap, by a share of the tablet's width"],
  [".bigscreens__device--duo|margin-left|calc(var(--pad-h) * -0.15)", "the devices overlap, by a share of the tablet's width"],
  [".app-icons|gap|calc(var(--icon-size) * 0.14)", "the app icons' pair, spaced as a share of their size"],
  [".app-icons__icon--android|padding|var(--icon-pad)", "the Android icon's art: its glyph's inset in its tile"],
  [".apps .container|padding-inline|var(--apps-gutter)", "each site's gutter, through the mirror's hook: litbible's is --gutter (pages/apps-site.css)"],
]);

const SPACING = /^(margin|padding)(-(top|right|bottom|left|block|inline)(-(start|end))?)?$|^(gap|row-gap|column-gap)$/;
// A step; the gutter; a step a page may set otherwise (var(--x, step)); a
// step that grows with the window between two; a step's negative; a step
// plus a phone's safe area.
const STEP = /^(0|auto|var\(--gutter\)|var\(--space-[1-9]\)|var\(--[a-z-]+, var\(--space-[1-9]\)\)|clamp\(var\(--space-[1-9]\), [\d.]+(vw|vh), var\(--space-[1-9]\)\)|calc\(-1 \* var\(--space-[1-9]\)\)|calc\(var\(--space-[1-9]\) \+ env\(safe-area-inset-(top|right|bottom|left)\)\))$/;

/** Why a spacing value is off the scale, or null. */
export function offScale(prop, value) {
  if (!SPACING.test(prop)) return null;
  const parts = splitTop(value.trim(), " ");
  if (parts.length > 4) return "more than four values";
  const bad = parts.filter((p) => !STEP.test(p) || (p === "auto" && !prop.startsWith("margin")));
  return bad.length ? `${bad.join(" ")} is not on the scale` : null;
}

test("the scale is the nine steps, 4 to 96", () => {
  const tokens = readFileSync(join(repo, "src/styles/tokens.css"), "utf8");
  const steps = [...tokens.matchAll(/--space-([1-9]):\s*(\d+)px;/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(steps, [[1, 4], [2, 8], [3, 12], [4, 16], [5, 24], [6, 32], [7, 48], [8, 64], [9, 96]]);
});

test("every gap, padding, and margin in the new stylesheets is a step on the scale (SZ-12)", () => {
  const bad = [];
  for (const rel of NEW) {
    for (const d of declarations(readFileSync(join(repo, rel), "utf8"))) {
      if (onPaper(d.context[d.context.length - 1] || "")) continue;
      const why = offScale(d.prop, d.value);
      if (why) bad.push(`${rel}:${d.line} ${d.prop}: ${d.value} (${why})`);
    }
  }
  assert.deepEqual(bad, [], `${bad.length} off the scale:\n${bad.join("\n")}`);
});

test("every gap, padding, and margin in the site's stylesheets is a step on the scale (SZ-12)", () => {
  const bad = [];
  const used = new Set();
  for (const { rel, css } of styleSources()) {
    if (LATER.has(rel)) continue;
    for (const d of declarations(css)) {
      if (d.context.some((c) => /@media[^{]*\bprint\b|^@page/.test(c))) continue;
      const rule = d.context[d.context.length - 1] || "";
      if (PLACES.test(d.value) || onPaper(rule) || onSlide(rule)) continue;
      const why = offScale(d.prop, d.value);
      if (!why) continue;
      const key = `${rule}|${d.prop}|${d.value}`;
      if (EXEMPT.has(key)) used.add(key);
      else bad.push(`${rel}:${d.line} ${key} (${why})`);
    }
  }
  assert.deepEqual(bad, [], `${bad.length} off the scale:\n${bad.join("\n")}`);
  const stale = [...EXEMPT.keys()].filter((k) => !used.has(k));
  assert.deepEqual(stale, [], `exemptions nothing uses:\n${stale.join("\n")}`);
});

test("the scale reader takes steps and refuses the rest", () => {
  assert.equal(offScale("padding", "0 var(--space-3)"), null);
  assert.equal(offScale("margin-inline", "auto"), null);
  assert.equal(offScale("color", "6px"), null);
  assert.match(offScale("padding", "6px"), /not on the scale/);
  assert.match(offScale("gap", "auto"), /not on the scale/);
  assert.equal(offScale("margin-inline-end", "calc(-1 * var(--space-2))"), null);
  assert.equal(offScale("margin-bottom", "var(--chapter-text-gap, var(--space-6))"), null);
  assert.match(offScale("margin-bottom", "var(--chapter-text-gap, 40px)"), /not on the scale/);
  assert.equal(offScale("padding", "0 var(--space-4) calc(var(--space-4) + env(safe-area-inset-bottom))"), null);
  assert.equal(offScale("padding", "clamp(var(--space-4), 3vw, var(--space-5)) var(--gutter)"), null);
  assert.match(offScale("padding", "clamp(72px, 9vh, 108px)"), /not on the scale/);
  assert.match(offScale("padding", "calc(-1 * 6px)"), /not on the scale/);
  assert.match(offScale("padding", "calc(10px + env(safe-area-inset-bottom))"), /not on the scale/);
  assert.match(offScale("margin", "calc(var(--space-2) + 1px)"), /not on the scale/);
});
