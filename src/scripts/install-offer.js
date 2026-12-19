// src/scripts/install-offer.js
//
// The site's own offer to install itself as an app, on a computer only
// (STUDY-DESK-FIXES.md, E225; BVJ, 2026-11-22). Every page links
// /site.webmanifest, whose "display": "browser" keeps any browser from
// offering to install the site, since the LIT apps serve phones and tablets
// (src/styles/CLAUDE.md, "The site emblem ships as two SVG variants"). On a
// computer, by Study's own test (isAppPlatform), the link becomes
// /app.webmanifest, whose "standalone" lets Chrome and Edge show their own
// install icon in the address bar: the whole site, opening at Home. Nothing
// is added to the page, and nothing is stored.

import { isAppPlatform } from "../lib/app-platform.mjs";

export const APP_MANIFEST = "/app.webmanifest";

/** Points the page's manifest at the app's on a computer; true when it did. */
export function offerInstall(doc = document, nav = navigator) {
  if (isAppPlatform(nav)) return false;
  const link = doc.querySelector('link[rel="manifest"]');
  if (!link) return false;
  link.setAttribute("href", APP_MANIFEST);
  return true;
}
