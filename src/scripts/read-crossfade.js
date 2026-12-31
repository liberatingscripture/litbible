// src/scripts/read-crossfade.js
//
// The crossfade between /read and a chapter (BVJ, 2026-12-01; Q291), loaded
// on those two pages only, beside src/styles/read-crossfade.css, which opts
// them in. Both pages opt in, so a browser would also cross over from one
// chapter to another (the passage picker, a cross reference); this keeps the
// crossfade to /read and a chapter, both ways, by skipping it as the page
// leaves (`pageswap`, which says where the page is going where the browser
// knows its navigation history). From a chapter, a destination the browser
// doesn't name loads as before; from /read the only other page that takes
// part is a chapter. Nothing is kept between pages. That the page arriving
// is whole when the crossfade begins is src/lib/read-hold.mjs's.

import { READ_PATH as READ } from "../lib/read-hold.mjs";

/**
 * Whether leaving `from` (the page's path) for `to` (an address, or null
 * where the browser doesn't say) crosses over.
 * @param {string} from
 * @param {string | null | undefined} to
 */
export function crossfades(from, to) {
  const toRead = to ? READ.test(new URL(to, "https://litbible.net").pathname) : null;
  if (READ.test(from)) return toRead !== true;
  return toRead === true;
}

if (typeof window !== "undefined") {
  window.addEventListener("pageswap", (event) => {
    const transition = /** @type {any} */ (event).viewTransition;
    if (!transition) return;
    const to = /** @type {any} */ (event).activation?.entry?.url ?? null;
    if (!crossfades(window.location.pathname, to)) transition.skipTransition();
  });
}
