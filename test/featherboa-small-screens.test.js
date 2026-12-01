// Study on a phone or tablet (SITE-FEATHERBOA.md, "Small screens"; SM-01 to
// SM-09, BP-15): where Study isn't, /study says so in one sentence with the
// two stores, and the account page uses the same sentence where it says where
// the notebook can be opened. The page is Astro's, so its markup is read as
// written; the account page's words are the module's own.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { APP_STORE_HREF, GOOGLE_PLAY_HREF, SMALL_SCREEN_LINE } from "../src/lib/app-platform.mjs";
import { WORDS } from "../src/lib/desk-account-words.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const study = read("src/pages/study.astro");
const css = read("src/styles/pages/desk-page.css");

test("the sentence is BP-15's, word for word", () => {
  assert.equal(
    SMALL_SCREEN_LINE,
    "Study is made for a computer. On a phone or tablet, the free LIT Bible app keeps your notes, highlights, and bookmarks."
  );
});

test("the two store links are the ones /apps gives (its section data, mirrored with the LSC site)", () => {
  for (const section of ["get-app", "hero"]) {
    const { buttons } = JSON.parse(read(`src/content/apps-sections/${section}.json`));
    const href = (platform) => buttons.find((b) => b.platform === platform)?.href;
    assert.equal(href("ios"), APP_STORE_HREF, `${section}'s App Store link`);
    assert.equal(href("android"), GOOGLE_PLAY_HREF, `${section}'s Google Play link`);
  }
});

test("/study says the sentence, then both stores, each opening in a new tab with the store's mark", () => {
  assert.match(study, /<p class="desk-page__device">\{SMALL_SCREEN_LINE\}<\/p>/);
  const stores = study.match(/<p class="desk-page__stores">([\s\S]*?)<\/p>/)?.[1] ?? "";
  const links = [...stores.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  assert.deepEqual(
    links.map(([, , inner]) => inner.replace(/<PlatformIcon platform="(\w+)" \/>/, "[$1]").trim()),
    ["[ios]App Store", "[android]Google Play"]
  );
  assert.deepEqual(
    links.map(([, attrs]) => attrs.match(/href=\{(\w+)\}/)?.[1]),
    ["APP_STORE_HREF", "GOOGLE_PLAY_HREF"]
  );
  for (const [, attrs] of links) {
    assert.match(attrs, /target="_blank"/);
    assert.match(attrs, /rel="noopener noreferrer"/);
    assert.match(attrs, /class="kit-btn kit-btn--tinted"/, "the kit's tinted link: no filled button on the page");
  }
});

test("without JavaScript a computer is told Study needs it, under the same sentence", () => {
  const off = study.match(/<div class="desk-page__off">([\s\S]*?)<\/div>/)?.[1] ?? "";
  assert.match(off, /<noscript><p class="desk-page__noscript">On a computer, Study needs JavaScript, which is off in this browser\.<\/p><\/noscript>/);
});

test("until the launch, a computer without the preview gets the preview's line instead, by the gate's own test", () => {
  // The page's script marks a computer (not an app platform) whose browser hasn't the preview on.
  assert.match(study, /import \{ isAppPlatform \} from "\.\.\/lib\/app-platform\.mjs";/);
  assert.match(study, /dataset\.desk !== "on" && !isAppPlatform\(\)\) page\.setAttribute\("data-desk-computer", ""\)/);
  assert.match(study, /<p class="desk-page__preview">\s*Study is a preview that isn’t switched on in this browser/);
  // The stylesheet shows one of the two, and neither once the preview is on.
  assert.match(css, /\.desk-page__preview,\s*\[data-desk-computer\] \.desk-page__off \{\s*display: none;/);
  assert.match(css, /\[data-desk-computer\] \.desk-page__preview \{\s*display: block;/);
  assert.match(css, /html\[data-desk="on"\] :is\(\.desk-page__off, \.desk-page__preview\) \{\s*display: none;/);
});

test("the account page says where the notebook can be opened in the same sentence (SM-09)", () => {
  assert.equal(WORDS.phoneHasNotebook, `Your account has a synced notebook. ${SMALL_SCREEN_LINE}`);
  assert.equal(WORDS.phoneNoNotebook, `Your account has no notebook yet. ${SMALL_SCREEN_LINE}`);
  assert.equal("deskOffHasNotebook" in WORDS, false, "a computer has Study, so the page never drew it");
});
