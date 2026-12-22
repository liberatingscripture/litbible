// The What's New page: its entries (src/lib/whats-new.mjs), its page, and the
// links that open it at an entry (the header's and the menu sheet's "See
// what's new →," and the launch's window).

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  KINDS,
  WHATS_NEW,
  cardHref,
  checkEntry,
  picturesOf,
  whatsNewHref,
  whatsNewHrefFor,
  writtenDate,
} from "../src/lib/whats-new.mjs";
import { LAUNCH } from "../src/lib/launch.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(join(root, rel), "utf8");
const page = read("src/pages/whats-new.astro");
const data = read("src/lib/whats-new.mjs");
const css = read("src/styles/pages/whats-new.css");

/** An entry's parts, its sections' included. */
const partsOf = (e) => [e.parts ?? [], ...(e.sections ?? []).map((s) => s.parts ?? [])].flat();
/** The HTML an entry holds: its summary, sections' paragraphs, parts, and body. */
const htmlOf = (e) => [e.summary, ...(e.sections ?? []).flatMap((s) => s.text ?? []), ...partsOf(e).map((p) => p.text), ...(e.body ?? [])];
/** Every word a reader sees or hears of an entry, tags taken out. */
const wordsOf = (e) =>
  [
    e.title,
    ...htmlOf(e),
    ...(e.sections ?? []).map((s) => s.heading),
    ...partsOf(e).map((p) => p.name),
    ...picturesOf(e).map((p) => p.alt),
    ...(e.links ?? []).map((l) => l.label),
  ]
    .join(" ")
    .replace(/<[^>]*>/g, "");

test("every entry is whole, and the entries are newest first with unique ids", () => {
  const problems = WHATS_NEW.flatMap(checkEntry);
  assert.deepEqual(problems, []);
  const ids = WHATS_NEW.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length, "an id is used twice");
  const dates = WHATS_NEW.map((e) => e.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test("checkEntry names what is wrong with an entry", () => {
  const good = { id: "x-1", date: "2027-01-05", kind: "site", title: "T", summary: "S" };
  assert.deepEqual(checkEntry(good), []);
  assert.deepEqual(checkEntry({ ...good, links: [{ href: "/apps", label: "See the apps" }], parts: [{ name: "N", text: "T" }] }), []);
  const said = (entry) => checkEntry(entry).join(" | ");
  assert.match(said({ ...good, id: "Not An Id" }), /is not an id/);
  assert.match(said({ ...good, date: "2027-02-30" }), /is not a day/);
  assert.match(said({ ...good, kind: "podcast" }), /is not a kind \(site, study, apps\)/);
  assert.match(said({ ...good, summary: " " }), /summary has no words/);
  assert.match(said({ ...good, pictures: [] }), /pictures is a list with something in it/);
  assert.match(said({ ...good, pictures: [{ src: "a.webp", alt: "", width: 1 }] }), /no file on this site.*no alt text.*no height/);
  assert.match(said({ ...good, links: [{ href: "https://example.org", label: "Out" }] }), /goes nowhere on this site/);
  assert.match(said({ ...good, parts: [{ name: "N" }] }), /parts\[0\] has no text/);
  assert.match(said({ ...good, body: "one paragraph" }), /body is a list/);
  assert.match(said({ ...good, color: "green" }), /color is not part of an entry/);
  const shot = { src: "/a.webp", alt: "A", width: 2, height: 1 };
  assert.deepEqual(checkEntry({ ...good, pictures: [{ ...shot, night: "/a-night.webp" }] }), []);
  assert.match(said({ ...good, pictures: [{ ...shot, night: "a-night.webp" }] }), /night copy that is no file on this site/);
  const section = { heading: "H", text: ["T", "U"], pictures: [shot], parts: [{ name: "N", text: "T" }] };
  assert.deepEqual(checkEntry({ ...good, sections: [section, { heading: "H2", text: ["T"] }] }), []);
  assert.match(said({ ...good, sections: [] }), /sections is a list with something in it/);
  assert.match(said({ ...good, sections: [{ ...section, heading: "" }] }), /sections\[0\] has no heading/);
  assert.match(said({ ...good, sections: [{ heading: "H" }] }), /sections\[0\] has nothing under its heading/);
  assert.match(said({ ...good, sections: [{ heading: "H", text: ["T", " "] }] }), /sections\[0\]: text\[1\] has no words/);
  assert.match(said({ ...good, sections: [{ heading: "H", text: "T" }] }), /text is a list with something in it/);
  assert.match(said({ ...good, sections: [{ heading: "H", parts: [{ name: "N" }] }] }), /sections\[0\]: parts\[0\] has no text/);
  assert.match(said({ ...good, sections: [{ heading: "H", pictures: [{ ...shot, alt: "" }] }] }), /sections\[0\]: pictures\[0\] has no alt text/);
  assert.match(said({ ...good, sections: [{ ...section, links: [] }] }), /links is not part of a section/);
  assert.deepEqual(checkEntry({ ...good, sections: [section], card: { title: "C", picture: "/a.webp" } }), []);
  assert.deepEqual(checkEntry({ ...good, card: { title: "C" } }), []);
  assert.match(said({ ...good, card: { title: " " } }), /card has no title/);
  assert.match(said({ ...good, card: { title: "C", picture: "/b.webp" } }), /card's picture is none of the entry's pictures/);
  assert.match(said({ ...good, card: { title: "C", color: "green" } }), /color is not part of a card/);
});

test("the newest entry has a share card, which the build draws and the page names", () => {
  // The reminder BVJ asked for (2026-12-19): a new entry isn't done until
  // its card is written, so this fails until the newest entry has one.
  const newest = WHATS_NEW[0];
  assert.ok(newest.card, `${newest.id} is the newest entry and has no card: write its card (src/pages/CLAUDE.md, "The What's New page," rule 5)`);
  assert.equal(cardHref(newest), `/og/whats-new-${newest.id}.png`, "each entry's card has an address of its own");
  const og = read("scripts/build-og-images.mjs");
  assert.match(og, /import \{[^}]*\bWHATS_NEW\b[^}]*\} from "\.\.\/src\/lib\/whats-new\.mjs"/);
  assert.match(og, /const entry = WHATS_NEW\[0\];/, "the build draws the newest entry's card");
  assert.match(og, /await renderWhatsNewCard\(\);/);
  assert.match(page, /cardHref\(WHATS_NEW\[0\]\)/, "the page names the newest entry's card");
  assert.match(page, /ogImage=\{card\}/);
  assert.match(page, /twitterCard=\{card \? "summary_large_image"/);
});

test("picturesOf gathers an entry's pictures and its sections'", () => {
  const a = { src: "/a.webp" };
  const b = { src: "/b.webp" };
  assert.deepEqual(picturesOf({ pictures: [a], sections: [{ heading: "H", pictures: [b] }, { heading: "I", text: ["T"] }] }), [a, b]);
  assert.deepEqual(picturesOf({}), []);
});

test("every kind is named, and every entry's kind is one of them", () => {
  for (const [key, name] of Object.entries(KINDS)) assert.ok(/^[a-z]+$/.test(key) && name.trim(), key);
  for (const e of WHATS_NEW) assert.ok(Object.hasOwn(KINDS, e.kind), e.id);
});

test("a picture's file, and its night copy's, is in public/ at the size the entry says", async () => {
  const sharp = (await import("sharp")).default;
  for (const e of WHATS_NEW) {
    for (const p of picturesOf(e)) {
      for (const src of [p.src, p.night].filter(Boolean)) {
        const file = join(root, "public", src);
        assert.ok(existsSync(file), `${e.id}: ${src} is not in public/`);
        const { width, height, format } = await sharp(file).metadata();
        assert.equal(format, "webp", `${e.id}: ${src} is WebP (public/CLAUDE.md, images)`);
        assert.deepEqual([width, height], [p.width, p.height], `${e.id}: ${src} is ${width}×${height}`);
      }
    }
  }
});

test("the launch's pictures are the ones the screenshot script writes", () => {
  const script = read("scripts/build-whats-new-shots.mjs");
  const launch = WHATS_NEW.find((e) => e.id === "study-opening");
  for (const p of picturesOf(launch)) {
    for (const [src, time] of [[p.src, "day"], [p.night, "night"]]) {
      const m = src.match(/^\/images\/whats-new\/(.+)-(day|night)\.webp$/);
      assert.ok(m && m[2] === time, `${src} is a ${time} file of the script's`);
      assert.ok(script.includes(`name: "${m[1]}"`), `the script takes ${m[1]}`);
    }
  }
  assert.ok(read("package.json").includes('"build:whats-new-shots": "node scripts/build-whats-new-shots.mjs"'));
});

test("a way in goes to a page this site builds", () => {
  for (const e of WHATS_NEW) {
    for (const { href } of e.links ?? []) {
      const path = href.replace(/[?#].*$/, "").replace(/^\/|\/$/g, "");
      const pages = [`src/pages/${path}.astro`, `src/pages/${path}/index.astro`];
      if (/^[a-z0-9]+-\d+$/.test(path)) pages.push(`src/data/chapters/${path}.json`);
      assert.ok(pages.some((p) => existsSync(join(root, p))), `${e.id}: ${href} is no page here`);
    }
  }
});

test("the date is written out without a time zone in the way", () => {
  assert.equal(writtenDate("2026-07-20"), "July 20, 2026");
  assert.equal(writtenDate("2027-02-01"), "February 1, 2027");
});

test("the page draws every part of an entry from the data", () => {
  assert.match(page, /WHATS_NEW\.map/);
  for (const part of [
    "KINDS[entry.kind]",
    "writtenDate(entry.date)",
    "{entry.title}",
    "entry.summary",
    "entry.pictures",
    "entry.parts",
    "entry.sections",
    "block.heading",
    "block.text",
    "block.pictures",
    "block.parts",
    "picture.night",
    "entry.body",
    "entry.links",
  ]) assert.ok(page.includes(part), part);
  assert.match(page, /<h3 class="whats-new-section__heading">\{block\.heading\}<\/h3>/, "a section's heading is the level under the entry's title");
  assert.match(page, /picture\.width > picture\.height && "whats-new-entry__picture--wide"/, "a picture wider than tall takes the column");
  assert.match(page, /<article class="whats-new-entry" id=\{entry\.id\}/, "each entry is an article with its id");
  assert.match(page, /<a class="whats-new-entry__date" href=\{`#\$\{entry\.id\}`\}>/, "its day links the entry itself");
  assert.match(page, /<a class="kit-go" href=\{link\.href\}>\{link\.label\}<\/a>/, "a way in stands alone, with the kit's arrow");
  assert.match(page, /loading="lazy"/);
  assert.doesNotMatch(page, /<script/, "the page needs no script");
});

test("a header mark or a launch opens the page at the entry that shares its id", () => {
  const entries = [{ id: "sheets-2027-03" }, { id: "study-opening" }];
  assert.equal(whatsNewHref("study-opening", entries), "/whats-new#study-opening");
  assert.equal(whatsNewHref("no-such-entry", entries), "/whats-new");
  assert.equal(whatsNewHref(undefined, entries), "/whats-new");
  const news = [
    { id: "glossary-row-2027-03", place: "learn", row: "glossary" },
    { id: "sheets-2027-03", place: "study", row: "sheets" },
    { id: "study-opening", place: "study", launch: true },
  ];
  assert.equal(whatsNewHrefFor(news, "study", entries), "/whats-new#sheets-2027-03", "the newest of the place's that has an entry");
  assert.equal(whatsNewHrefFor(news, "learn", entries), "/whats-new", "none has an entry: the page's top");
  assert.equal(whatsNewHrefFor(news, "about", entries), "/whats-new");
});

test("the launch's one entry, the new look, Study, and accounts, shares the launch's id, the one /privacy's cookie names", () => {
  const launch = WHATS_NEW.find((e) => e.id === "study-opening");
  assert.ok(launch, "the launch has an entry");
  assert.deepEqual(
    launch.sections?.map((s) => s.heading),
    ["A new look", "Study, in a public beta", "Accounts, and syncing with the apps"],
    "one announcement tells all three (BVJ, 2026-12-19)",
  );
  const look = launch.sections[0];
  assert.ok(look.text.length >= 2, "the new look opens with how the site looks and how its pages are grouped");
  for (const place of ["Read", "Study", "Learn", "About"]) assert.match(look.text.join(" "), new RegExp(`\\b${place}\\b`), `it names ${place}`);
  for (const gone of ["Three typefaces, each with one job", "Display", "How this site is made"]) {
    assert.ok(!partsOf(launch).some((p) => p.name === gone), `${gone} is out (BVJ, 2026-12-19)`);
  }
  assert.equal(WHATS_NEW.filter((e) => e.date === launch.date).length, 1, "and no second entry for the launch's day");
  assert.match(read("src/pages/privacy.astro"), /lit_launch_study-opening/);
  if (LAUNCH) assert.equal(whatsNewHref(LAUNCH.id), `/whats-new#${LAUNCH.id}`, "the launch's window opens its entry");
});

test("the header, the menu sheet, and the launch's window link the entry, not only the page", () => {
  for (const rel of ["src/components/SiteHeader.astro", "src/components/MenuSheet.astro"]) {
    assert.ok(read(rel).includes("href={whatsNewHrefFor(NEWS, place.key)}"), rel);
  }
  assert.ok(read("src/components/LaunchPopover.astro").includes("whatsNewHref(LAUNCH?.id)"));
});

test("the words reach no browser's script: only .astro files import the entries", () => {
  for (const rel of ["src/lib/news.mjs", "src/lib/launch.mjs", "src/scripts/header-menus.js", "src/scripts/launch-window.js"]) {
    assert.doesNotMatch(read(rel), /(?:from|import)\s*\(?\s*["'][^"']*whats-new\.mjs["']/, rel);
  }
});

test("neither the page nor the data names the design's code name or the old desk name", () => {
  for (const text of [page, data]) {
    assert.doesNotMatch(text, /featherboa/i);
    assert.doesNotMatch(text, /study desk/i);
  }
});

test("no em dashes, and curly quotes in what a reader sees", () => {
  for (const text of [page, data]) assert.ok(!text.includes("—"));
  for (const e of WHATS_NEW) assert.doesNotMatch(wordsOf(e), /['"]/, `${e.id} has a straight quote`);
});

test("a link that leaves the site opens in a new tab", () => {
  for (const e of WHATS_NEW) {
    for (const m of htmlOf(e).join(" ").matchAll(/<a\s[^>]*href="(https?:[^"]+)"[^>]*>/g)) {
      assert.match(m[0], /target="_blank"/);
      assert.match(m[0], /rel="noopener noreferrer"/);
    }
  }
});

test("the page follows the Display tray's size, and its column is in --ch", () => {
  assert.match(css, /\.whats-new-page \{[^}]*font-size: calc\(1em \* var\(--reading-scale, 1\)\)/);
  assert.match(css, /max-width: calc\(65 \* var\(--ch\)\)/);
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ""), /\d+ch\b/, "never the ch unit");
});

test("a night copy shows in the reader's night, by both of the site's ways", () => {
  const flat = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ");
  assert.match(flat, /\.whats-new-entry__picture--night \{ display: none; \}/, "hidden by day");
  for (const root of [':root:not\\(\\[data-theme="light"\\]\\)', ':root\\[data-theme="dark"\\]']) {
    assert.match(flat, new RegExp(`${root} \\.whats-new-entry__picture--day \\{ display: none; \\}`));
    assert.match(flat, new RegExp(`${root} \\.whats-new-entry__picture--night \\{ display: block; \\}`));
  }
  assert.match(flat, /@media \(prefers-color-scheme: dark\) \{ :root:not\(\[data-theme="light"\]\) \.whats-new-entry__picture--day/);
});
