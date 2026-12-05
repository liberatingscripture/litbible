// The apps’ marks in the footer (BDR’s note, 2026-11-29): Apple and Android,
// beside the social marks, in their own labeled list, linking the constants
// from src/lib/app-platform.mjs and opening in a new tab.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(fileURLToPath(import.meta.url), "..", "..");
const footer = readFileSync(join(repo, "src/components/SiteFooter.astro"), "utf8");
const css = readFileSync(join(repo, "src/styles/footer.css"), "utf8");

test("the footer draws the Apple and Android marks from simple-icons", () => {
  assert.match(footer, /import \{[^}]*\bsiApple\b[^}]*\bsiAndroid\b[^}]*\} from "simple-icons"/);
  assert.match(footer, /path: siApple\.path/);
  assert.match(footer, /path: siAndroid\.path/);
});

test("each mark links the constant from app-platform.mjs, never a retyped URL", () => {
  assert.match(footer, /import \{ APP_STORE_HREF, GOOGLE_PLAY_HREF \} from "..\/lib\/app-platform\.mjs"/);
  assert.match(footer, /href: APP_STORE_HREF/);
  assert.match(footer, /href: GOOGLE_PLAY_HREF/);
  assert.doesNotMatch(footer, /apps\.apple\.com|play\.google\.com/);
});

test("each mark has its name for a screen reader", () => {
  assert.match(footer, /label: "The LIT Bible app on the App Store"/);
  assert.match(footer, /label: "The LIT Bible app on Google Play"/);
  assert.match(footer, /aria-label=\{app\.label\}/);
});

test("the marks open in a new tab with noopener noreferrer, in their own list", () => {
  const list = footer.slice(footer.indexOf('class="social-links social-links--apps"'));
  const anchor = list.slice(list.indexOf("<a"), list.indexOf("</a>"));
  assert.match(anchor, /target="_blank"/);
  assert.match(anchor, /rel="noopener noreferrer"/);
  assert.match(footer, /<ul class="social-links social-links--apps" aria-label="The LIT Bible app">/);
  assert.ok(footer.indexOf('aria-label="Social media"') < footer.indexOf("social-links--apps"));
});

test("the marks are under the newsletter, and the line with Search comes last, in its own landmark (Q397)", () => {
  const order = ['id="footer-nav"', 'class="footer-right"', 'class="footer-newsletter"', 'class="footer-marks"', '<nav class="footer-last" aria-label="More pages">', 'class="footer-legal"', "</footer>"].map((s) => footer.indexOf(s));
  assert.ok(order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1])), order.join(" "));
  const column = footer.slice(order[1], order[4]);
  assert.ok(column.lastIndexOf("</section>") < column.indexOf('class="footer-marks"'), "after the newsletter, and on /unsubscribe without it");
  assert.match(css, /\.footer-last \{\s*grid-column: 1 \/ -1;\s*\}/);
});

test("the two lists share one row, set apart on the spacing scale", () => {
  const rule = css.match(/\.footer-marks \{([^}]*)\}/)[1];
  assert.match(rule, /display: flex/);
  assert.match(rule, /gap: var\(--space-2\) var\(--space-5\)/);
});
