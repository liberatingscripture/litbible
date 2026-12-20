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
// An entry (checkEntry says what is wrong with one; test/whats-new.test.js
// runs it over every entry):
//
//   {
//     id: "study-opening",   // unique and never reused; lowercase letters,
//                            // digits, and hyphens. A header mark or a
//                            // launch whose id is the same points here
//                            // (whatsNewHref): "See what's new →" opens
//                            // the page at this entry
//     date: "2027-02-10",    // YYYY-MM-DD; the page writes it out
//     kind: "study",         // what it is about, a key of KINDS: the page
//                            // names it over the title
//     title: "...",
//     summary: "...",        // one or two sentences: what it is, said
//                            // first and larger, so a reader skimming
//                            // the page gets each entry from it alone
//     pictures: [            // optional: shown under the summary, side by
//       { src, alt, width, height }, // side; files in public/, sized at
//     ],                     // their own pixels (public/CLAUDE.md, images)
//     parts: [               // optional: what is in it, each a name and a
//       { name, text },      // sentence or two
//     ],
//     body: ["...", "..."],  // optional paragraphs after the parts
//     links: [               // optional: the ways in, each drawn as a link
//       { href, label },     // that stands alone (.kit-go), on this site
//     ],
//   }
//
// The summary, a part's text, and the body are hand-written HTML (a link to
// another site carries target="_blank" rel="noopener noreferrer"); a name, a
// title, and a link's label are plain words.
//
// Newest first. src/lib/news.mjs says only WHERE a header mark goes (a menu
// and a row); this file says what the news IS. Words: American spelling, the
// Oxford comma, curly quotes, no em dashes; "Study," never the old name; the
// design's code name is not public and never appears.
//
// Pure data and a few pure functions: no DOM, no imports. Only .astro files
// import it, at build time, so its words never reach a browser's script.

/** What an entry can be about, as the page names it. */
export const KINDS = Object.freeze({
  site: "The site",
  study: "Study",
  apps: "The apps",
});

/**
 * @typedef {{ src: string, alt: string, width: number, height: number }} Picture
 * @typedef {{ name: string, text: string }} Part
 * @typedef {{ href: string, label: string }} WayIn
 * @typedef {{ id: string, date: string, kind: keyof typeof KINDS, title: string, summary: string,
 *   pictures?: Picture[], parts?: Part[], body?: string[], links?: WayIn[] }} Entry
 */

/** The entries, newest first.
 *  @type {readonly Entry[]} */
export const WHATS_NEW = Object.freeze([
  {
    // LAUNCH DATE TO CONFIRM: the session sets this when the new site goes live.
    id: "the-new-site-2027-02",
    date: "2027-02-10",
    kind: "site",
    title: "A new look for the site",
    summary: "The site has been redrawn, and the words are the same. Here is what you may notice.",
    parts: [
      {
        name: "Three typefaces, each with one job",
        text: "Headings are set in Fraunces, a soft serif with some warmth to it. Everything you read is set in Source Sans 3, sized for long stretches of reading. Buttons and small labels are set in Atkinson Hyperlegible Next, which was designed so that letters people often confuse look different from one another.",
      },
      {
        name: "A Read page that reads on",
        text: "Its chapters read on into each other, so you can keep going through a whole book without turning a page. Footnotes sit beside the line they belong to, where you can see both at once.",
      },
      // CHECK AT LAUNCH: these two describe Display and the phone's bar as
      // Phases 3 and 4 build them.
      {
        name: "Display",
        text: "The “Aa” in the header holds your reading settings: the typeface, the text size, the line spacing, and light or dark.",
      },
      {
        name: "On a phone",
        text: "A bar at the bottom keeps the chapters, search, and the menu within reach of your thumb.",
      },
      {
        name: "How this site is made",
        text: "A new page says plainly how the site is built, which faces and colors it uses and why, and what we promise about contrast, motion, and reading without JavaScript.",
      },
    ],
    links: [
      { href: "/john-1/", label: "Read John 1" },
      { href: "/colophon", label: "How this site is made" },
    ],
  },
  {
    // A mock-up for BVJ's review (the design record, "Decided with the build
    // plan"; BP-06; the build's queue, Q3), drafted in the build's Phase 13
    // once Study was built, dated with the new site's: the merge opens both by
    // default (Q373, Q375). Its id is the launch's (src/lib/launch.mjs: the
    // id /privacy's cookie names), so the launch's window and its mark on
    // Study's menu open the page here. CHECK AT LAUNCH: every feature it
    // names, and that accounts, which open by their own change, are still
    // left out of it until they do.
    id: "study-opening",
    date: "2027-02-10",
    kind: "study",
    title: "Study, in a public beta",
    summary: "Study is a page for working with the LIT on a computer. Choose Study in the header, and the text sits beside your notes, its footnotes, and the Greek, in up to three panes you arrange as you like.",
    parts: [
      {
        name: "The Notebook",
        text: "Mark the text as you read: highlight a verse, write a note, or bookmark your place. The Notebook gathers all of it, to search, filter, and print. It is kept in this browser, and you can back it up to a file.",
      },
      {
        name: "Sheets",
        text: "Turn passages and your own words into a handout for a study, a class, or a sermon. Start from a template, add questions and blanks to fill in, then print it, present it to a room, or share it as a link.",
      },
      {
        name: "Collections",
        text: "Gather notes, sheets, and passages for one purpose, such as a sermon series.",
      },
      {
        name: "The Greek",
        text: "The Greek tab shows the Greek text beside the LIT. Choose any word for its dictionary form, its parsing, and every place it appears.",
      },
    ],
    body: [
      "Study is in a public beta, so Help, at the foot of its sidebar, is where to tell us what works and what doesn’t. On a phone or tablet, the free <a href=\"/apps\">LIT Bible app</a> keeps your notes, highlights, and bookmarks.",
    ],
    links: [
      { href: "/study/", label: "Open Study" },
      { href: "/study/help/", label: "Study help" },
    ],
  },
  {
    // The best-supported date in the repo (PR #27, which put the release
    // announcement on the site, 2026-07-20); BDR, 2026-11-29: “I think 7/20
    // is when the apps were released.” The pictures are /apps' own (its
    // hero, src/content/apps-sections/hero.json).
    id: "the-apps-2026-07",
    date: "2026-07-20",
    kind: "apps",
    title: "The LIT Bible apps are here",
    summary: "The Liberation and Inclusion Translation is now an app for iPhone, iPad, and Android, and it stays free.",
    pictures: [
      { src: "/assets/screenshots/iphone-john-1.webp", alt: "LIT Bible on an iPhone, showing John 1", width: 485, height: 1000 },
      { src: "/assets/screenshots/android-john-1.webp", alt: "LIT Bible on an Android phone, showing John 1", width: 472, height: 1000 },
    ],
    body: [
      "It keeps the whole text and its footnotes on your device, so you can read anywhere, with no connection needed.",
    ],
    links: [
      { href: "/apps", label: "See the apps" },
    ],
  },
]);

/** The page's address, with no entry. */
const PAGE = "/whats-new";

/**
 * The What's New page at the entry `id` names, or the page's top when no
 * entry has that id. A header mark or a launch shares its entry's id, so
 * "See what's new →" opens the page at what it is about.
 * @param {string | undefined} id
 * @param {readonly { id: string }[]} [entries]
 */
export function whatsNewHref(id, entries = WHATS_NEW) {
  return entries.some((entry) => entry.id === id) ? `${PAGE}#${id}` : PAGE;
}

/**
 * Where a place's "See what's new →" goes: the newest of `news` (newest
 * first, src/lib/news.mjs) marking `place` that has an entry here, or the
 * page's top.
 * @param {readonly { id: string, place: string }[]} news
 * @param {string} place
 * @param {readonly { id: string }[]} [entries]
 */
export function whatsNewHrefFor(news, place, entries = WHATS_NEW) {
  const ids = new Set(entries.map((entry) => entry.id));
  const first = news.find((item) => item.place === place && ids.has(item.id));
  return first ? `${PAGE}#${first.id}` : PAGE;
}

/** "2026-11-27" as "November 27, 2026", without a time zone in the way.
 *  @param {string} day */
export function writtenDate(day) {
  const MONTHS = [
    "January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December",
  ];
  const [y, m, d] = day.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

const FIELDS = ["id", "date", "kind", "title", "summary", "pictures", "parts", "body", "links"];
const words = (value) => typeof value === "string" && value.trim() !== "";

/** What is wrong with an entry: one sentence per problem, none for a good one. */
export function checkEntry(entry) {
  const problems = [];
  const name = entry?.id ?? "an entry";
  if (!words(entry?.id) || !/^[a-z0-9][a-z0-9-]*$/.test(entry.id)) {
    problems.push(`${JSON.stringify(entry?.id)} is not an id (lowercase letters, digits, and hyphens)`);
  }
  const day = /^\d{4}-\d{2}-\d{2}$/.test(entry?.date ?? "") ? new Date(`${entry.date}T00:00:00Z`) : null;
  if (!day || Number.isNaN(day.getTime()) || !day.toISOString().startsWith(entry.date)) {
    problems.push(`${name}: ${JSON.stringify(entry?.date)} is not a day written YYYY-MM-DD`);
  }
  if (!Object.hasOwn(KINDS, entry?.kind)) problems.push(`${name}: ${JSON.stringify(entry?.kind)} is not a kind (${Object.keys(KINDS).join(", ")})`);
  for (const field of ["title", "summary"]) if (!words(entry?.[field])) problems.push(`${name}: ${field} has no words`);
  const list = (field, check) => {
    const value = entry?.[field];
    if (value === undefined) return;
    if (!Array.isArray(value) || value.length === 0) problems.push(`${name}: ${field} is a list with something in it, or left out`);
    else value.forEach((item, i) => check(item ?? {}, `${name}: ${field}[${i}]`));
  };
  list("pictures", (p, at) => {
    if (!words(p.src) || !p.src.startsWith("/")) problems.push(`${at} has no file on this site`);
    if (!words(p.alt)) problems.push(`${at} has no alt text`);
    for (const side of ["width", "height"]) if (!Number.isInteger(p[side]) || p[side] <= 0) problems.push(`${at} has no ${side}`);
  });
  list("parts", (p, at) => {
    if (!words(p.name)) problems.push(`${at} has no name`);
    if (!words(p.text)) problems.push(`${at} has no text`);
  });
  list("body", (p, at) => {
    if (!words(p)) problems.push(`${at} has no words`);
  });
  list("links", (p, at) => {
    if (!words(p.href) || !p.href.startsWith("/")) problems.push(`${at} goes nowhere on this site`);
    if (!words(p.label)) problems.push(`${at} has no label`);
  });
  const extra = Object.keys(entry ?? {}).filter((key) => !FIELDS.includes(key));
  if (extra.length) problems.push(`${name}: ${extra.join(", ")} is not part of an entry`);
  return problems;
}
