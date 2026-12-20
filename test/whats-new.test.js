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
  checkEntry,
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
});

test("every kind is named, and every entry's kind is one of them", () => {
  for (const [key, name] of Object.entries(KINDS)) assert.ok(/^[a-z]+$/.test(key) && name.trim(), key);
  for (const e of WHATS_NEW) assert.ok(Object.hasOwn(KINDS, e.kind), e.id);
});

test("a picture's file is in public/ at the size the entry says", async () => {
  const sharp = (await import("sharp")).default;
  for (const e of WHATS_NEW) {
    for (const p of e.pictures ?? []) {
      const file = join(root, "public", p.src);
      assert.ok(existsSync(file), `${e.id}: ${p.src} is not in public/`);
      const { width, height } = await sharp(file).metadata();
      assert.deepEqual([width, height], [p.width, p.height], `${e.id}: ${p.src} is ${width}×${height}`);
    }
  }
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
    "entry.body",
    "entry.links",
  ]) assert.ok(page.includes(part), part);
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

test("Study's entry shares the launch's id, the one /privacy's cookie names", () => {
  assert.ok(WHATS_NEW.some((e) => e.id === "study-opening" && e.kind === "study"));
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
  for (const e of WHATS_NEW) {
    const words = [e.title, e.summary, ...(e.body ?? []), ...(e.parts ?? []).flatMap((p) => [p.name, p.text]), ...(e.links ?? []).map((l) => l.label)]
      .join(" ")
      .replace(/<[^>]*>/g, "");
    assert.doesNotMatch(words, /['"]/, `${e.id} has a straight quote`);
  }
});

test("a link that leaves the site opens in a new tab", () => {
  for (const e of WHATS_NEW) {
    const html = [e.summary, ...(e.body ?? []), ...(e.parts ?? []).map((p) => p.text)].join(" ");
    for (const m of html.matchAll(/<a\s[^>]*href="(https?:[^"]+)"[^>]*>/g)) {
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
