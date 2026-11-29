// The SBLGNT's credit (SblgntCredits.astro): its one sentence names the
// creators, keeps the copyright notice, and links the source text and CC BY
// 4.0, as the license asks. Since BVJ's call of 2026-11-29, following
// Fable's licensing research, it is in the band under every page's footer
// beside BVJ's own CC BY-NC-ND line, with the way to the whole credit on
// /license, so a page that quotes the translation without ending in the
// source-text notice (Home's John 1, a chapter read on into) still credits
// it. The notice stays at the end of the Read page and Study.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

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
  // The label is the source-text notice's own, and the address /license's id.
  assert.match(read("src/components/SblgntNotice.astro"), />Source text and license</);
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

test("the Read page and Study still end with the whole notice", () => {
  assert.match(read("src/layouts/ScriptureLayout.astro"), /<SblgntNotice \/>/);
  assert.match(read("src/pages/study.astro"), /<SblgntNotice \/>/);
  assert.match(read("src/pages/license.astro"), /<SblgntCredits \/>/);
});
