// src/lib/about-contents.mjs
//
// What is on /about, for the two lists of it: the rail beside the page
// (ContentsRail.astro, on a computer; BVJ, 2026-12-01, Q305), which lists the
// sections and their parts, and the line under the header ("About ▾ / The LIT
// ▾ / About this site"; AboutLine.astro), which lists the sections. Each `id`
// is a heading's on the page, in its order: a section's an <h2>'s, a part's
// an <h3>'s. A section's name is the one its row and the line call it; a
// part's is its heading's own words. The page's words are BVJ's, so a heading
// that changes there changes here (test/contents-rail.test.js holds the two
// together).

export const ABOUT_CONTENTS = Object.freeze([
  {
    id: "about-translator",
    label: "About the translator",
    parts: [
      { id: "about-where-i-came-from", label: "Where I came from" },
      { id: "about-how-i-got-here", label: "How I got here" },
      { id: "about-why-a-new-translation", label: "Why a new translation" },
      { id: "about-why-this-work-exists", label: "Why this work exists" },
    ],
  },
  {
    id: "about-lit",
    label: "About the LIT Bible",
    parts: [
      { id: "about-word-by-word", label: "“Word-by-word” doesn’t mean neutral" },
      { id: "about-unfamiliar", label: "Why the language often sounds unfamiliar" },
      { id: "about-not-a-paraphrase", label: "Not a paraphrase, not a frozen literalism" },
      { id: "about-starting-with-the-text", label: "Starting with the text, not with tradition" },
      { id: "about-what-drives", label: "What drives this translation" },
      { id: "about-is-and-isnt", label: "What this translation is and isn’t" },
      { id: "about-an-invitation", label: "An invitation" },
    ],
  },
  {
    id: "about-site",
    label: "About this site",
    parts: [{ id: "about-how-to-use", label: "How to use this site" }],
  },
  { id: "faq", label: "FAQs" },
]);
