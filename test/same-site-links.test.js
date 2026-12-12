// /apps' links to litbible.net's own pages keep to the site in view (BVJ,
// 2026-12-03, Q471): src/lib/same-site-links.mjs, and apps.astro wraps the
// mirror in SameSiteLinks.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sameSiteLinks } from "../src/lib/same-site-links.mjs";

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

test("a link to litbible.net is written from the root, and nothing else changes", () => {
  assert.equal(
    sameSiteLinks('<a href="https://litbible.net/app-support/" data-x>Write</a>'),
    '<a href="/app-support/" data-x>Write</a>',
  );
  assert.equal(sameSiteLinks('<a class="go" href="https://www.litbible.net/translation-commitments/">'), '<a class="go" href="/translation-commitments/">');
  for (const html of [
    '<a href="https://bsky.app/profile/litbible.net">',
    '<a href="https://liberatingscripture.org/apps/">',
    '<a href="https://litbible.network/">',
    "<p>Read it at https://litbible.net/john-3/ today.</p>",
    '<link rel="canonical" href="https://litbible.net/apps/">',
    '<meta property="og:url" content="https://litbible.net/apps/">',
  ]) assert.equal(sameSiteLinks(html), html);
  assert.equal(
    sameSiteLinks('<p><a href="https://litbible.net/a/">a</a> and <a href="https://litbible.net/b/">b</a></p>'),
    '<p><a href="/a/">a</a> and <a href="/b/">b</a></p>',
  );
});

test("/apps wraps the mirror, whose page is the only one it holds", () => {
  const page = read("src/pages/apps.astro");
  assert.match(page, /<SameSiteLinks><AppsPage classes=\{classes\} \/><\/SameSiteLinks>/);
  // The closing section's link to App support is still written in full for
  // the LSC site's copy.
  assert.match(read("src/content/apps-sections/get-app.json"), /"href": "https:\/\/litbible\.net\/app-support\/"/);
});
