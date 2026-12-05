// The SBLGNT's credit (SblgntCredits.astro): its one sentence names the
// creators, keeps the copyright notice, and links the source text and CC BY
// 4.0, as the license asks. Since BVJ's call of 2026-11-29, following
// Fable's licensing research, it is in the band under every page's footer
// beside BVJ's own CC BY-NC-ND line, with the way to the whole credit on
// /license. Since 2026-12-01 (BVJ, Q285 and Q286: "let's go ahead and only
// have the short version that's in the footer. The full version can live on
// /license.") it is all a page ends with, and a print, which has no footer,
// ends with the same sentence.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

test("the band under every page's footer carries the SBLGNT's sentence and the way to the whole credit", () => {
  const footer = read("src/components/SiteFooter.astro");
  const start = footer.indexOf('<div class="footer-license-band">');
  assert.ok(start > 0, "the band is drawn");
  const band = footer.slice(start, footer.indexOf("\n</div>\n", start));
  assert.match(footer, /^import SblgntCredits from "\.\/SblgntCredits\.astro";$/m);
  assert.match(band, /creativecommons\.org\/licenses\/by-nc-nd\/4\.0\//, "BVJ's line stays");
  assert.match(
    band,
    /<SblgntCredits part="line" \/>\s*<a href=\{`\$\{LICENSE_HREF\}#sblgnt-disclaimer`\}>Source text and license<\/a>/,
  );
  // The address is /license's id.
  assert.match(read("src/pages/license.astro"), /id="sblgnt-disclaimer"/);
  // Every page draws the footer: Layout does, once.
  assert.equal(read("src/layouts/Layout.astro").match(/<SiteFooter\b/g)?.length, 1);
});

test("the sentence names the edition, its editor and holders, the source, and the license", () => {
  const credits = read("src/components/SblgntCredits.astro");
  const line = credits.slice(credits.indexOf('part === "line"'), credits.indexOf('part === "all"'));
  for (const piece of [
    "The Greek New Testament: SBL Edition",
    "ed. Michael W. Holmes",
    "© 2010 Society of Biblical Literature &amp;",
    "Logos Bible Software",
    'href={SOURCE_URL}',
    'href={LICENSE_URL}',
    ">CC BY 4.0</a>",
  ]) {
    assert.ok(line.includes(piece), piece);
  }
  assert.match(credits, /const SOURCE_URL = "https:\/\/www\.sblgnt\.com\/";/);
  assert.match(credits, /const LICENSE_URL = "https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/";/);
});

test("the whole credit is /license's alone, and no page ends with more than the sentence (BVJ, 2026-12-01)", () => {
  assert.match(read("src/pages/license.astro"), /<SblgntCredits \/>/);
  assert.ok(!existsSync(new URL("../src/components/SblgntNotice.astro", import.meta.url)), "the notice is gone");
  for (const rel of ["src/layouts/ScriptureLayout.astro", "src/pages/study.astro"]) {
    assert.doesNotMatch(read(rel), /Sblgnt|scripture-disclaimer|desk-page__notice/, rel);
  }
});

test("a print has no footer, so it ends with the sentence, its addresses written out", () => {
  const printed = read("src/components/PrintCredit.astro");
  assert.match(printed, /<p>\{LIT_CREDIT_LINE\}<\/p>\s*\{url && <p class="print-credit__address">\{printableUrl\(url\)\}<\/p>\}\s*<SblgntCredits part="line" \/>/);
  const css = read("src/styles/print.css");
  assert.match(css, /\.footer-license-band,/, "the band isn't printed");
  assert.match(css, /\.sblgnt-line a::after \{\s*content: " \(" attr\(href\) "\)";/);
  assert.match(css, /html\[data-desk-print\] \.print-credit\[hidden\] \{\s*break-inside: auto;/, "BA151: never held whole on a page of its own");
});
