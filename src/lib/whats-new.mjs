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
//     pictures: [            // optional: shown under the summary; files in
//       { src, alt, width, height, night? },  // public/, sized at their own
//     ],                     // pixels (public/CLAUDE.md, images). A picture
//                            // taller than wide stands beside the next, at
//                            // most half the column (two phones); a wider
//                            // one takes the column. `night` is the same
//                            // picture taken by night, at the same size,
//                            // shown in its place in the reader's night
//     parts: [               // optional: what is in it, each a name and a
//       { name, text },      // sentence or two
//     ],
//     sections: [            // optional: an entry that tells several
//       { heading, text?, pictures?, parts? },  // things (the launch: the
//     ],                     // new look, Study, and accounts) tells each
//                            // under a heading, after any pictures and
//                            // parts of its own: its text (paragraphs,
//                            // ["...", "..."]), pictures, and parts, as
//                            // above
//     body: ["...", "..."],  // optional paragraphs after the parts and
//                            // the sections
//     links: [               // optional: the ways in, each drawn as a link
//       { href, label },     // that stands alone (.kit-go), on this site
//     ],
//     card: {                // the page's share card while this entry is
//       title: "...",        // the newest: a few words, drawn large in
//       picture: "/...",     // Fraunces (three lines at most), and
//     },                     // optional, the src of one of the entry's
//                            // pictures, drawn beside them. The newest
//                            // entry must have one (test/whats-new.test.js);
//                            // older ones may keep theirs
//   }
//
// The summary, a part's text, a section's paragraphs, and the body are
// hand-written HTML (a link to another site carries target="_blank"
// rel="noopener noreferrer"); a name, a title, a heading, and a link's label
// are plain words.
//
// The share card: `npm run build:og` draws the newest entry's card at
// cardHref(entry), an address that changes with each new entry, so a link
// preview never keeps an old one, and the page names it as its og:image. A
// new entry is not done until its card is written and looked at
// (src/pages/CLAUDE.md, "The What's New page," rule 5).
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
 * @typedef {{ src: string, alt: string, width: number, height: number, night?: string }} Picture
 * @typedef {{ name: string, text: string }} Part
 * @typedef {{ heading: string, text?: string[], pictures?: Picture[], parts?: Part[] }} Section
 * @typedef {{ href: string, label: string }} WayIn
 * @typedef {{ title: string, picture?: string }} Card
 * @typedef {{ id: string, date: string, kind: keyof typeof KINDS, title: string, summary: string,
 *   pictures?: Picture[], parts?: Part[], sections?: Section[], body?: string[], links?: WayIn[], card?: Card }} Entry
 */

/** The entries, newest first.
 *  @type {readonly Entry[]} */
export const WHATS_NEW = Object.freeze([
  {
    // The launch: the new site and Study's public beta, opened together by
    // one merge (Q373, Q375), told in one announcement (BVJ, 2026-12-19). A mock-up for BVJ's review (the design record, "Decided
    // with the build plan"; BP-06; the build's queue, Q3 and Q493), drafted
    // in the build's Phase 13 once Study was built. Its id is the launch's
    // (src/lib/launch.mjs: the id /privacy's cookie names), so the launch's
    // window and its mark on Study's menu open the page here.
    // Accounts and syncing with the apps joined it at BVJ's word the same
    // day: accounts open on litbible.net with the launch's merge
    // (src/scripts/desk/account/CLAUDE.md, rule 11).
    // CHECK AT LAUNCH: the date (the session sets it when the site goes
    // live); every feature it names; that both apps sync by then (if one
    // doesn't, the accounts section says the apps sync "as they add
    // accounts," as Study's help page does); and the pictures, retaken from
    // the launch's build (npm run build:whats-new-shots), with the share
    // card (npm run build:og) looked at after.
    id: "study-opening",
    date: "2027-02-10",
    kind: "site",
    title: "A new look for the site, Study, and accounts",
    summary: "The site has been redrawn, and the words are the same. With it come Study, a page for working with the LIT on a computer, open now in a public beta, and accounts, which keep your notes, highlights, and bookmarks in step between this site and the LIT Bible apps.",
    sections: [
      {
        heading: "A new look",
        text: [
          "The site has been redrawn so that the text comes first. Pages are plain and quiet, set apart by space rather than boxes, and green marks only what you can press and where you are. The type is chosen for long stretches of reading, by day or by night.",
          "The site’s pages are now gathered into four places, named across the top of every page: Read, Study, Learn, and About. Each opens a menu of its pages, and the place you’re in is underlined in green. Read holds Scripture, the apps, and the Release Notes. Study, on a computer, holds Scripture, your Notebook, Sheets, and Collections. Learn holds the Glossary, Articles, and the podcast. About holds the LIT itself, its commitments and license, the Collective, ways to support the work, and how to get in touch.",
          "Under the header, one line names the page you’re on and its place, and on a page in Learn or About, the place’s name opens a list of its other pages. The footer lists the same four places, and the few pages outside them, such as Search, the privacy policy, and this one.",
        ],
        pictures: [
          {
            src: "/images/whats-new/read-john-1-day.webp",
            night: "/images/whats-new/read-john-1-night.webp",
            alt: "The Read page on a computer, open at John 1, with the Notebook beside the text",
            width: 1200,
            height: 750,
          },
        ],
        parts: [
          {
            name: "A Read page that reads on",
            text: "Its chapters read on into each other, so you can keep going through a whole book without turning a page. Footnotes sit beside the line they belong to, where you can see both at once.",
          },
          // CHECK AT LAUNCH: this describes the phone's bar and menu as
          // Phase 4 and "The phone" build them.
          {
            name: "On a phone",
            text: "A bar at the bottom keeps the chapters, search, and the menu within reach of your thumb. The menu holds Read, Learn, and About, each with its pages, since Study is for a computer.",
          },
        ],
      },
      {
        heading: "Study, in a public beta",
        text: [
          "Open Study from the header, and the text sits beside your notes, its footnotes, and the Greek, in up to three panes you arrange as you like. Fold the sidebar to its icons, and the panes take its room.",
        ],
        pictures: [
          {
            src: "/images/whats-new/study-john-1-day.webp",
            night: "/images/whats-new/study-john-1-night.webp",
            alt: "Study on a computer in three panes, its sidebar folded: John 1 in the LIT, the Greek text, and the chapter’s footnotes",
            width: 1200,
            height: 750,
          },
        ],
        parts: [
          {
            name: "The Notebook",
            text: "Mark the text as you read: highlight a verse, write a note, or bookmark your place. The Notebook gathers all of it, to search, filter, and print. It is kept in your browser, and you can back it up to a file or sync it with an account.",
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
            text: "The Greek tab shows the Greek text beside the LIT. Press any word for its dictionary form, its parsing, and a dictionary entry. “Find this word” then searches for every place it appears.",
          },
        ],
      },
      {
        heading: "Accounts, and syncing with the apps",
        text: [
          "You don’t need an account: the site and Study work without one, and your Notebook stays in your browser. With one, your notes, highlights, and bookmarks are kept in step across your computers and the free <a href=\"/apps\">LIT Bible apps</a> for iPhone, iPad, and Android.",
        ],
        parts: [
          {
            name: "Signing in",
            text: "Sign in with Apple or Google, or create a passkey, which your browser or password manager keeps. There is no password, and we don’t ask your name or email address.",
          },
          {
            name: "One Notebook, wherever you read",
            text: "Highlight a verse in the app on your phone, and it’s there when you open Study on your computer. A note or a bookmark you make on the site is in the app the same way.",
          },
          {
            name: "Who can open it",
            text: "Your Notebook is locked with a key before it leaves your device, and by default LIT Bible keeps a spare key, so that signing in on a new device opens your Notebook there. No person at the Liberating Scripture Collective opens or reads it unless required by law. Turn on end-to-end encryption on the account page, and only you can open it, not even LIT Bible.",
          },
        ],
      },
    ],
    body: [
      "Study and accounts are new, so Help, at the foot of Study’s sidebar, is where to tell us what works and what doesn’t.",
    ],
    links: [
      { href: "/john-1/", label: "Read John 1" },
      { href: "/study/", label: "Open Study" },
      { href: "/account/", label: "Your account" },
      { href: "/study/help/", label: "Study help" },
    ],
    card: {
      title: "A new look, Study, and accounts",
      picture: "/images/whats-new/study-john-1-day.webp",
    },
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

const FIELDS = ["id", "date", "kind", "title", "summary", "pictures", "parts", "sections", "body", "links", "card"];
const CARD_FIELDS = ["title", "picture"];
const SECTION_FIELDS = ["heading", "text", "pictures", "parts"];
const words = (value) => typeof value === "string" && value.trim() !== "";
const onSite = (value) => words(value) && value.startsWith("/");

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
  const list = (owner, field, at, check) => {
    const value = owner?.[field];
    if (value === undefined) return;
    if (!Array.isArray(value) || value.length === 0) problems.push(`${at}: ${field} is a list with something in it, or left out`);
    else value.forEach((item, i) => check(item ?? {}, `${at}: ${field}[${i}]`));
  };
  const picture = (p, at) => {
    if (!onSite(p.src)) problems.push(`${at} has no file on this site`);
    if (p.night !== undefined && !onSite(p.night)) problems.push(`${at} has a night copy that is no file on this site`);
    if (!words(p.alt)) problems.push(`${at} has no alt text`);
    for (const side of ["width", "height"]) if (!Number.isInteger(p[side]) || p[side] <= 0) problems.push(`${at} has no ${side}`);
  };
  const part = (p, at) => {
    if (!words(p.name)) problems.push(`${at} has no name`);
    if (!words(p.text)) problems.push(`${at} has no text`);
  };
  list(entry, "pictures", name, picture);
  list(entry, "parts", name, part);
  list(entry, "sections", name, (s, at) => {
    if (!words(s.heading)) problems.push(`${at} has no heading`);
    list(s, "text", at, (p, a) => {
      if (!words(p)) problems.push(`${a} has no words`);
    });
    if (s.text === undefined && s.pictures === undefined && s.parts === undefined) problems.push(`${at} has nothing under its heading`);
    list(s, "pictures", at, picture);
    list(s, "parts", at, part);
    const extra = Object.keys(s).filter((key) => !SECTION_FIELDS.includes(key));
    if (extra.length) problems.push(`${at}: ${extra.join(", ")} is not part of a section`);
  });
  list(entry, "body", name, (p, at) => {
    if (!words(p)) problems.push(`${at} has no words`);
  });
  list(entry, "links", name, (p, at) => {
    if (!onSite(p.href)) problems.push(`${at} goes nowhere on this site`);
    if (!words(p.label)) problems.push(`${at} has no label`);
  });
  if (entry?.card !== undefined) {
    const card = entry.card ?? {};
    if (!words(card.title)) problems.push(`${name}: card has no title`);
    if (card.picture !== undefined && !picturesOf(entry).some((p) => p.src === card.picture)) {
      problems.push(`${name}: card's picture is none of the entry's pictures`);
    }
    const others = Object.keys(card).filter((key) => !CARD_FIELDS.includes(key));
    if (others.length) problems.push(`${name}: ${others.join(", ")} is not part of a card`);
  }
  const extra = Object.keys(entry ?? {}).filter((key) => !FIELDS.includes(key));
  if (extra.length) problems.push(`${name}: ${extra.join(", ")} is not part of an entry`);
  return problems;
}

/** Every picture an entry shows, its sections' included. @param {Entry} entry */
export function picturesOf(entry) {
  return [entry.pictures ?? [], ...(entry.sections ?? []).map((s) => s.pictures ?? [])].flat();
}

/** Where the build writes an entry's share card (public/og/), by its id, so
 *  each new entry's card has an address of its own. @param {Entry} entry */
export function cardHref(entry) {
  return `/og/whats-new-${entry.id}.png`;
}
