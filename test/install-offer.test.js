// test/install-offer.test.js
//
// The site offers to install itself as an app on a computer only
// (STUDY-DESK-FIXES.md, E225): every page links /site.webmanifest, which
// never offers it, and on a computer, by Study's own test, the link becomes
// /app.webmanifest, the whole site in a window of its own.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import "./helpers/browser-env.mjs";

const { offerInstall, APP_MANIFEST } = await import("../src/scripts/install-offer.js");

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const site = JSON.parse(read("public/site.webmanifest"));
const app = JSON.parse(read("public/app.webmanifest"));

const CHROME_WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const SAFARI_MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";
const CHROME_LINUX = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const CHROMEBOOK = "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36";

/** A page head with the layout's manifest link, and what it points at after the offer. */
function offerOn(nav) {
  document.head.innerHTML = '<link rel="manifest" href="/site.webmanifest">';
  const offered = offerInstall(document, nav);
  return { offered, href: document.head.querySelector('link[rel="manifest"]').getAttribute("href") };
}

test("a computer's page points its manifest at the app's", () => {
  const computers = {
    "Chrome on Windows": { userAgent: CHROME_WINDOWS, maxTouchPoints: 0 },
    "a Windows laptop with a touch screen": { userAgent: CHROME_WINDOWS, maxTouchPoints: 10 },
    "Safari on a Mac": { userAgent: SAFARI_MAC, maxTouchPoints: 0 },
    "Chrome on Linux": { userAgent: CHROME_LINUX, maxTouchPoints: 0 },
    "a Chromebook with a touch screen": { userAgent: CHROMEBOOK, maxTouchPoints: 10 },
  };
  for (const [name, nav] of Object.entries(computers)) {
    assert.deepEqual(offerOn(nav), { offered: true, href: APP_MANIFEST }, name);
  }
});

test("a phone or tablet keeps the site's manifest, which never offers an install", () => {
  const appPlatforms = {
    "an iPhone": { userAgent: IPHONE, maxTouchPoints: 5 },
    "an Android phone": { userAgent: ANDROID, maxTouchPoints: 5 },
    "an iPad, whose Safari reports a Mac": { userAgent: SAFARI_MAC, maxTouchPoints: 5 },
    "an Android tablet in desktop site mode, which reports Linux": { userAgent: CHROME_LINUX, maxTouchPoints: 5 },
    "a browser that says it is mobile": { userAgent: CHROME_WINDOWS, maxTouchPoints: 0, userAgentData: { mobile: true } },
  };
  for (const [name, nav] of Object.entries(appPlatforms)) {
    assert.deepEqual(offerOn(nav), { offered: false, href: "/site.webmanifest" }, name);
  }
});

test("a page with no manifest link is left alone", () => {
  document.head.innerHTML = "";
  assert.equal(offerInstall(document, { userAgent: CHROME_WINDOWS, maxTouchPoints: 0 }), false);
  assert.equal(document.head.querySelector('link[rel="manifest"]') === null, true);
});

test("the app's manifest installs the whole site, opening at Home", () => {
  assert.equal(APP_MANIFEST, "/app.webmanifest");
  assert.equal(app.display, "standalone");
  assert.equal(app.id, "/");
  assert.equal(app.start_url, "/");
  assert.equal(app.scope, "/");
  assert.equal(app.name, "LIT Bible");
  assert.equal(app.short_name, "LIT Bible");
  assert.deepEqual(app.icons, site.icons, "the same icons as the site's manifest");
  assert.equal(app.theme_color, site.theme_color);
  assert.ok(!("prefer_related_applications" in app) && !("related_applications" in app));
  for (const icon of app.icons) assert.ok(existsSync(new URL(`public${icon.src}`, root)), icon.src);
  // Chrome installs only with an icon of purpose "any" at 144px or more.
  assert.ok(app.icons.some((i) => i.purpose === "any" && parseInt(i.sizes, 10) >= 144));
  // Its window opens on Featherboa's paper.
  const paper = read("src/styles/tokens.css").match(/--brand-paper:\s*(#[0-9A-Fa-f]{6})/)[1];
  assert.equal(app.background_color.toUpperCase(), paper.toUpperCase());
});

test("the installed app's icon menu offers Study, and the site's manifest offers nothing (Q393)", () => {
  assert.deepEqual(app.shortcuts, [{ name: "Study", url: "/study/" }]);
  assert.ok(existsSync(new URL("src/pages/study.astro", root)), "the shortcut's page exists");
  assert.ok(!("shortcuts" in site), "a phone's home-screen icon offers no shortcut");
});

test("the site's manifest still says “browser” (owner, 2026-09-28)", () => {
  assert.equal(site.display, "browser");
});

test("every page links the site's manifest and makes the offer outside the pre-paint script", () => {
  const layout = read("src/layouts/Layout.astro");
  assert.match(layout, /<link rel="manifest" href="\/site\.webmanifest" \/>/);
  const offer = layout.match(/<script>\s*import \{ offerInstall \} from "\.\.\/scripts\/install-offer\.js";\s*offerInstall\(\);\s*<\/script>/);
  assert.ok(offer, "a bundled script imports and runs offerInstall");
  for (const inline of layout.matchAll(/<script is:inline[^>]*>[\s\S]*?<\/script>/g)) {
    assert.doesNotMatch(inline[0], /webmanifest|offerInstall/);
  }
});
