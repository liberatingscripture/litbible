// The site's help page (src/pages/help.astro, /study/help until Q494;
// E125, BVJ 2026-11-12):
// its contents list reaches every heading, and every address a link or a
// record may cite still lands on its topic.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/pages/help.astro", import.meta.url), "utf8");
const [, front, body] = src.split(/^---\r?$/m);

/** The ids the contents list names (`parts` in the frontmatter). */
const listed = [...front.matchAll(/\bid: "([^"]+)"/g)].map((m) => m[1]);
/** The ids on the page's h2 and h3 headings, the contents' own heading aside. */
const headings = [...body.matchAll(/<h[23] id="([^"]+)"/g)].map((m) => m[1]).filter((id) => id !== "contents");

test("the help page's contents list and its headings name the same topics, in order", () => {
  assert.ok(listed.length > 20, "the contents were read");
  assert.deepEqual(listed, headings);
  assert.equal(new Set(listed).size, listed.length, "no id twice");
});

test("every address the help page had before E125 is still a heading's", () => {
  // The desk links #ways-to-keep (WAYS_HREF); the rest may be cited in records.
  const old = [
    "desk-page", "sheets", "making-marks", "panel", "footnote-pins", "print-part",
    "ways-to-keep", "copies", "delete-everything", "bookmarks", "labels", "greek",
    "search", "tour", "sharing", "missing", "collections",
  ];
  for (const id of old) assert.ok(headings.includes(id), `#${id} is gone`);
  const firstUse = readFileSync(new URL("../src/lib/desk-first-use.mjs", import.meta.url), "utf8");
  assert.ok(firstUse.includes('"/help/#ways-to-keep"'), "WAYS_HREF still names the address checked here");
});

test("every link within the help page lands on an id it has", () => {
  const ids = new Set([...body.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, id] of body.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `#${id} has no target`);
});

test("it is the site's help page, and Study is one of the tools it explains (BVJ, 2026-12-22; Q494)", () => {
  assert.match(body, /<h1[^>]*>Help<\/h1>/);
  assert.match(body, /title="Help \| /);
  assert.match(body, /canonical="https:\/\/litbible\.net\/help\/"/);
  assert.doesNotMatch(body, /Study help|Study has five parts/i);
});

// Q494: the page opens with reading, which works on any device with Study off,
// before the study tools, and search starts with the whole site's.
test("it opens with reading the LIT, then the study tools", () => {
  assert.equal(listed[0], "reading");
  assert.ok(listed.indexOf("on-a-phone") < listed.indexOf("start"));
  assert.equal(listed[listed.indexOf("search-box") - 1], "search-site");
  const more = body.slice(body.indexOf('id="missing"'));
  for (const href of ["/app-support/", "/contact/", "/about/#faq", "/glossary/"]) assert.ok(more.includes(`href="${href}"`), href);
});

// The names it gives are the ones the site draws, so a control renamed in its
// own module fails here until the page says the new name.
test("reading's topics name the controls as the site does", async () => {
  const [{ TRAY_FACES, TRAY_SIZES, TRAY_KEYS }, { COPY_CHOICES, SHARE_ITEMS }, { stemWord }] = await Promise.all([
    import("../src/lib/display-tray.mjs"), import("../src/lib/verse-actions.mjs"), import("../src/lib/word-stem.mjs"),
  ]);
  const part = (from, to) => body.slice(body.indexOf(`id="${from}"`), body.indexOf(`id="${to}"`)).replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  const look = part("display", "reading-notes");
  for (const face of TRAY_FACES.slice(1)) assert.ok(look.includes(face.label), face.label);
  assert.equal(TRAY_SIZES.length, 4, "“four sizes of text”");
  const share = part("copy-share", "shortcuts");
  for (const { label } of [...COPY_CHOICES, ...SHARE_ITEMS.filter((item) => !item.study)]) assert.ok(share.includes(`“${label}”`), label);
  const keys = part("shortcuts", "on-a-phone");
  for (const key of TRAY_KEYS.flatMap((row) => row.keys.flat())) assert.ok(keys.includes(key.length > 1 ? key : key.toUpperCase()), key);
  assert.equal(stemWord("liberation"), stemWord("liberate"), "the search topic's example");
});

// The page reads whole without any script of its own.
const scripts = [...body.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1].trim());

test("the help page folds nothing away and loads no script", () => {
  assert.doesNotMatch(body, /<details/);
  assert.deepEqual(scripts, []);
});

test("the help page's copy keeps the site's conventions", () => {
  const prose = body.replace(/<script[^>]*>[\s\S]*?<\/script>/g, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
  assert.doesNotMatch(prose, /\u2014/, "no em dash");
  assert.doesNotMatch(prose, /”[.,]/, "periods and commas go inside a closing quote");
  assert.doesNotMatch(prose.replace(/<[^>]+>|\{[^}]*\}/g, ""), /["']/, "curly quotes only");
});

// E331 (BVJ, 2026-12-21): a control is pressed, words are selected, and
// choosing is between options. "Click" and "pick" are never the words.
test("the help page and the tours say press, never click or pick", async () => {
  const { TOUR_STEPS, DESK_TOUR_STEPS, SHEET_TOUR_STEPS } = await import("../src/lib/desk-first-use.mjs");
  const tours = [...TOUR_STEPS, ...DESK_TOUR_STEPS, ...SHEET_TOUR_STEPS]
    .flatMap((step) => [step.title, ...Object.values(step.body)]);
  const words = [body.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/<[^>]+>/g, " "), ...tours];
  for (const text of words) {
    assert.doesNotMatch(text, /\b(?:click|pick)(?:s|ed|ing)?\b/i);
    assert.doesNotMatch(text, /\b(?:select|choose) (?:a|its|the) (?:verse number|footnote letter|button|link)/i);
  }
});
