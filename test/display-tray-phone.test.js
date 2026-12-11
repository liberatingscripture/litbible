// The Display tray's "All settings" on a phone (queue Q491; BVJ, 2026-12-10):
// src/scripts/display-tray.js takes it off where the device is a phone, and
// keeps it on a computer whatever the window's width, since a computer zoomed
// in to a phone's width is where the keyboard shortcuts' switch matters
// (WCAG 2.1.4). The rule itself is `linksAllSettings`
// (test/display-tray.test.js). Each case imports a fresh copy of the script
// (`?case=`), whose start runs once a copy.

import { test } from "node:test";
import assert from "node:assert/strict";
import { window } from "./helpers/browser-env.mjs";

const { trayHtml } = await import("../src/lib/display-tray.mjs");

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

let n = 0;

async function trayOn({ userAgent, screen, viewport = screen }) {
  window.happyDOM.setViewport(viewport);
  Object.defineProperty(window.navigator, "userAgent", { value: userAgent, configurable: true });
  Object.defineProperty(window.navigator, "maxTouchPoints", { value: userAgent === IPHONE ? 5 : 0, configurable: true });
  Object.defineProperty(window, "screen", { value: screen, configurable: true });
  document.getElementById("fontTray")?.remove();
  document.body.innerHTML = `<header><button type="button" data-font-toggle aria-expanded="false" aria-controls="fontTray">Aa</button>${trayHtml({ view: true })}</header>`;
  const { initDisplayTray } = await import(`../src/scripts/display-tray.js?case=${++n}`);
  initDisplayTray();
  return document.getElementById("fontTray");
}

test("a phone's tray has no All settings, held upright or sideways", async () => {
  for (const screen of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
    const tray = await trayOn({ userAgent: IPHONE, screen });
    assert.equal(tray.querySelector(".font-tray__foot"), null, `${screen.width}×${screen.height}`);
    assert.equal(tray.querySelector('a[href="/settings/"]'), null);
  }
});

test("a computer's tray keeps All settings, even zoomed in to a phone's width", async () => {
  const tray = await trayOn({ userAgent: WINDOWS, screen: { width: 1280, height: 800 }, viewport: { width: 320, height: 200 } });
  const link = tray.querySelector(".font-tray__foot a");
  assert.ok(link, "the foot stays");
  assert.equal(link.getAttribute("href"), "/settings/");
  assert.ok(tray.lastElementChild.classList.contains("font-tray__foot"), "still last");
});
