// The /apps mirror writes litbible.net's own pages in full (its link to App
// support, and to the commitments), since the LSC site's copy of the page
// needs them so (src/components/apps/CLAUDE.md, "The closing section ends
// with the way to App support"). On litbible.net they are the site's own
// pages, so a link to one keeps to the address the page is on: a preview, a
// branch's build, or this computer (BVJ, 2026-12-03, Q471: the link “took me
// to the live site instead of that page in the preview I was looking at”).
// Pure; test/same-site-links.test.js.

const OWN = /(<a\b[^>]*?\shref=")https:\/\/(?:www\.)?litbible\.net\//g;

/** The HTML with every link (`<a href>`) to litbible.net written from the root. */
export function sameSiteLinks(html) {
  return html.replace(OWN, "$1/");
}
