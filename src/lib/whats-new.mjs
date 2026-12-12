// src/lib/whats-new.mjs
//
// The What's New page's entries (/whats-new; the design record, "News in the
// header"). Written by hand, here, and nowhere else: no feed reads this, the
// apps don't, and nothing writes it automatically.
//
// WHAT BELONGS: news that is not a change to the text. Site and app updates,
// new features, launches. WHAT DOESN'T: a change to the translation, its
// footnotes, the intros, the glossary, or the articles. Those are Release
// Notes' (src/data/release-notes.json, drafted from the pushes to main), never
// listed here.
//
// An entry:
//
//   {
//     id: "the-new-site-2027-02", // unique and never reused; lowercase letters,
//                                 // digits, and hyphens. The same style as an
//                                 // id in src/lib/news.mjs, so a header mark
//                                 // there can name the entry it points at
//     date: "2027-02-10",         // YYYY-MM-DD; the page writes it out
//     title: "...",
//     body: ["...", "..."],       // a few short paragraphs, as hand-written
//                                 // HTML (a link to another site carries
//                                 // target="_blank" rel="noopener noreferrer")
//   }
//
// Newest first. src/lib/news.mjs says only WHERE a header mark goes (a menu
// and a row); this file says what the news IS. Words: American spelling, the
// Oxford comma, curly quotes, no em dashes; "Study," never the old name; the
// design's code name is not public and never appears.
//
// Pure data: no DOM, no imports.

export const WHATS_NEW = Object.freeze([
  {
    // LAUNCH DATE TO CONFIRM: the session sets this when the new site goes live.
    id: "the-new-site-2027-02",
    date: "2027-02-10",
    title: "A new look for the site",
    body: [
      "The site has been redrawn, and the words are the same. Here is what you may notice.",
      "Three typefaces, each with one job. Headings are set in Fraunces, a soft serif with some warmth to it. Everything you read is set in Source Sans 3, sized for long stretches of reading. Buttons and small labels are set in Atkinson Hyperlegible Next, which was designed so that letters people often confuse look different from one another.",
      "A Read page whose chapters read on into each other, so you can keep going through a whole book without turning a page. Footnotes sit beside the line they belong to, where you can see both at once.",
      // CHECK AT LAUNCH: this paragraph describes Display and the phone's bar as
      // Phases 3 and 4 build them.
      "Display, the “Aa” in the header, holds your reading settings: the typeface, the text size, the line spacing, and light or dark. On a phone, a bar at the bottom keeps the chapters, search, and the menu within reach of your thumb.",
      "And <a href=\"/colophon\">How this site is made</a> says plainly how it is built, which faces and colors it uses and why, and what we promise about contrast, motion, and reading without JavaScript.",
    ],
  },
  {
    // A mock-up for BVJ's review (the design record, "Decided with the build
    // plan"; BP-06; the build's queue, Q3), drafted in the build's Phase 13
    // once Study was built, dated with the new site's: the merge opens both by
    // default (Q373, Q375). CHECK AT LAUNCH: every feature it names, and that
    // accounts, which open by their own change, are still left out of it until
    // they do.
    id: "study-2027-02",
    date: "2027-02-10",
    title: "Study, in a public beta",
    body: [
      "Study is a page for working with the LIT on a computer. Choose Study in the header, and the text sits beside your notes, its footnotes, and the Greek, in up to three panes you arrange as you like.",
      "Mark the text as you read: highlight a verse, write a note, or bookmark your place. The Notebook gathers all of it, to search, filter, and print. It is kept in this browser, and you can back it up to a file.",
      "Sheets turn passages and your own words into a handout for a study, a class, or a sermon. Start from a template, add questions and blanks to fill in, then print it, present it to a room, or share it as a link. Collections gather notes, sheets, and passages for one purpose, such as a sermon series.",
      "The Greek tab shows the Greek text beside the LIT. Choose any word for its dictionary form, its parsing, and every place it appears.",
      "Study is in a public beta, so Help, at the foot of its sidebar, is where to tell us what works and what doesn’t. On a phone or tablet, the free <a href=\"/apps\">LIT Bible app</a> keeps your notes, highlights, and bookmarks.",
    ],
  },
  {
    // The best-supported date in the repo (PR #27, which put the release
    // announcement on the site, 2026-07-20): BVJ to confirm.
    id: "the-apps-2026-07",
    date: "2026-07-20",
    title: "The LIT Bible apps are here",
    body: [
      "The Liberation and Inclusion Translation is now an app for iPhone, iPad, and Android. It keeps the whole text and footnotes on your device, so you can read anywhere, with no connection needed, and it stays free.",
      "Find both apps, and what they do, on the <a href=\"/apps\">apps page</a>.",
    ],
  },
]);
