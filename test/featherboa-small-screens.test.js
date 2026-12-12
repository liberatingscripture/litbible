// Study on a phone or tablet (SITE-FEATHERBOA.md, "Small screens"; SM-01 to
// SM-09, BP-15): where Study isn't, /study says so in one sentence with the
// two stores, and the account page uses the same sentence where it says where
// the notebook can be opened. The page is Astro's, so its markup is read as
// written; the account page's words are the module's own.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { APP_STORE_HREF, CANT_START_LINE, GOOGLE_PLAY_HREF, SMALL_SCREEN_LINE } from "../src/lib/app-platform.mjs";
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

test("since Study's opening (Phase 14) the preview's line is gone: the sentence, hidden where Study runs", () => {
  // The preview's line and the script that chose it for a computer went with the switch.
  assert.doesNotMatch(study, /desk-page__preview|data-desk-computer|isAppPlatform|<script>/);
  assert.doesNotMatch(css, /desk-page__preview|data-desk-computer/);
  // Where Study runs the stamp hides the sentence, and the loading line shows until the desk draws.
  assert.match(css, /html\[data-desk="on"\] \.desk-page__off \{\s*display: none;/);
  assert.match(css, /html\[data-desk="on"\] \.desk-page__loading \{\s*display: block;/);
});

test("a computer where Study couldn't start says so on /study and /sheets, in place of the sentence and the stores (Q388)", () => {
  assert.equal(CANT_START_LINE, "Study couldn’t start in this browser. Reload the page, or check that this site may keep data.");
  const sheets = read("src/pages/sheets.astro");
  const sheetsCss = read("src/styles/pages/sheets-page.css");
  for (const [page, sheet, block] of [[study, css, "desk-page"], [sheets, sheetsCss, "sheets-page"]]) {
    const off = page.match(new RegExp(`<div class="${block}__off">([\\s\\S]*?)</div>`))?.[1] ?? "";
    assert.match(off, new RegExp(`<p class="${block}__down">\\{CANT_START_LINE\\}</p>\\s*<p class="${block}__device">\\{SMALL_SCREEN_LINE\\}</p>`), block);
    // Hidden until desk-frame.js stamps data-desk-down, which then hides the sentence and the stores.
    assert.match(sheet, new RegExp(`\\.${block}__down \\{\\s*display: none;`), block);
    assert.match(sheet, new RegExp(`html\\[data-desk-down\\] \\.${block}__down \\{\\s*display: block;`), block);
    assert.match(sheet, new RegExp(`html\\[data-desk-down\\] \\.${block}__device,\\s*html\\[data-desk-down\\] \\.${block}__stores \\{\\s*display: none;`), block);
  }
});

test("the account page says where the notebook can be opened in the same sentence (SM-09)", () => {
  assert.equal(WORDS.phoneHasNotebook, `Your account has a synced Notebook. ${SMALL_SCREEN_LINE}`);
  assert.equal(WORDS.phoneNoNotebook, `Your account has no Notebook yet. ${SMALL_SCREEN_LINE}`);
  assert.equal("deskOffHasNotebook" in WORDS, false, "a computer has Study, so the page never drew it");
});
