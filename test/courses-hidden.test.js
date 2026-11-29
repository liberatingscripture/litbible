// /courses is hidden until a course opens (BVJ, 2026-11-29: "courses should
// be kept out of the footer, search, and sitemap," and "no index until
// courses are developed"). The page's words are BVJ's and stay as they are.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { FOOTER_PAGES, placeOf } from "../src/lib/places.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

function astroFiles(dir) {
  const out = [];
  for (const entry of readdirSync(new URL(dir, root), { withFileTypes: true })) {
    const path = join(dir, entry.name).replace(/\\/g, "/");
    if (entry.isDirectory()) out.push(...astroFiles(`${path}/`));
    else if (entry.name.endsWith(".astro")) out.push(path);
  }
  return out;
}

test("/courses is noindex, and out of the sitemap and Pagefind", () => {
  const page = read("src/pages/courses.astro");
  assert.match(page, /robotsNoindex=\{true\}/, "noindex");
  assert.doesNotMatch(page, /pagefindIndex/, "Layout leaves it out of Pagefind by default");
  assert.match(read("astro.config.mjs"), /if \(slug === 'courses'\) return false;/, "out of the sitemap");
});

test("nothing on the site links to /courses: no menu, the footer, or a page", () => {
  assert.equal(placeOf("/courses").place, null, "in no menu");
  assert.ok(!FOOTER_PAGES.some((row) => row.href.replace(/\/$/, "") === "/courses"), "not among the footer's pages");
  for (const file of [...astroFiles("src/pages/"), ...astroFiles("src/components/"), ...astroFiles("src/layouts/")]) {
    assert.doesNotMatch(read(file), /href=["']\/courses\b/, file);
  }
});
