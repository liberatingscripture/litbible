// The crossfade between /read and a chapter (BVJ, 2026-12-01; Q291: "let's
// try it"). src/styles/read-crossfade.css opts the two pages in, and no other
// page: a browser crosses over only where both sides opt in. The books and
// the chapter cross over at Settled, while the header, the line, and a
// phone's bottom bar hold still. src/scripts/read-crossfade.js keeps it to
// /read and a chapter, both ways, so one chapter to another loads as before.
// src/lib/read-hold.mjs has the page it arrives at wait for its text or its
// books, so it crosses over to a whole page (BVJ, 2026-12-02).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { declarations, scriptSources, styleSources } from "./helpers/featherboa-css.mjs";
import { window } from "./helpers/browser-env.mjs";

const { crossfades } = await import("../src/scripts/read-crossfade.js");
const { CHAPTER_PATH, READ_PATH, holdScript } = await import("../src/lib/read-hold.mjs");
const { BOOKS } = await import("../src/data/books.js");

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const CSS_FILE = "src/styles/read-crossfade.css";

test("only /read and a chapter's page opt in, and only where the device asks for no less motion", () => {
  const css = read(CSS_FILE);
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\) \{\s*@view-transition \{\s*navigation: auto;\s*\}\s*\}/);
  assert.equal(css.match(/@view-transition\b/g).length, 1, "one opt-in, inside the media query");
  // No other stylesheet opts a page in or names a part of one: Study's LIT
  // tab adds reading-page.css to /study, which must not take part.
  const others = styleSources()
    .filter(({ rel, css: text }) => rel !== CSS_FILE && /@view-transition|view-transition-name/.test(text))
    .map(({ rel }) => rel);
  assert.deepEqual(others, []);
  // The two pages, and no other file, load the stylesheet and the script.
  const imports = (what) =>
    scriptSources()
      .filter(({ text }) => new RegExp(String.raw`import\s+"[^"]*/${what.replace(".", "\\.")}"`).test(text))
      .map(({ rel }) => rel)
      .sort();
  const pages = ["src/pages/[slug].astro", "src/pages/read.astro"];
  assert.deepEqual(imports("read-crossfade.css"), pages);
  assert.deepEqual(imports("read-crossfade.js"), pages);
});

test("the books and the chapter cross over at Settled; the header, the line, and a phone's bar hold still", () => {
  const decls = [...declarations(read(CSS_FILE))];
  const sets = (selector, prop, value) =>
    decls.some(
      (d) =>
        d.prop === prop &&
        d.value === value &&
        d.context
          .at(-1)
          .split(",")
          .map((s) => s.trim())
          .includes(selector),
    );
  // One speed for leaving and arriving, so what the pages share stays put.
  for (const part of ["group", "old", "new"]) {
    assert.ok(sets(`::view-transition-${part}(root)`, "animation-duration", "var(--dur-settled)"), `${part}(root)'s speed`);
    assert.ok(sets(`::view-transition-${part}(root)`, "animation-timing-function", "var(--ease)"), `${part}(root)'s curve`);
  }
  for (const [selector, name] of [
    [".site-header", "lit-header"],
    [".place-line", "lit-line"],
    [".phone-bar", "lit-phone-bar"],
  ]) {
    assert.ok(sets(selector, "view-transition-name", name), `${selector} is ${name}`);
    // Shown where it stands on the page it goes to, at once.
    assert.ok(sets(`::view-transition-group(${name})`, "animation", "none"), `${name} doesn't move`);
    assert.ok(sets(`::view-transition-new(${name})`, "animation", "none"), `${name} doesn't fade in`);
    assert.ok(sets(`::view-transition-old(${name})`, "display", "none"), `${name} leaves at once`);
  }
});

test("from /read a chapter crosses over, and from a chapter only /read", () => {
  // From /read the only other page that takes part is a chapter, so one the
  // browser doesn't name crosses over too; /read again doesn't.
  assert.equal(crossfades("/read/", "https://litbible.net/john-3/"), true);
  assert.equal(crossfades("/read", "https://litbible.net/romans-8/#v28"), true);
  assert.equal(crossfades("/read/", null), true);
  assert.equal(crossfades("/read/", "https://litbible.net/read/"), false);
  // From a chapter, /read alone.
  assert.equal(crossfades("/john-3/", "https://litbible.net/read/"), true);
  assert.equal(crossfades("/john-3", "https://litbible.net/read"), true);
  assert.equal(crossfades("/john-3/", "https://litbible.net/john-4/"), false);
  assert.equal(crossfades("/john-3/", "https://litbible.net/read/john/"), false);
  assert.equal(crossfades("/john-3/", null), false);
  assert.equal(crossfades("/john-3/", undefined), false);
});

test("as a chapter's page leaves, it skips the browser's transition unless it goes to /read (pageswap)", () => {
  window.history.replaceState(null, "", "/john-3/");
  /** Whether the page skipped a transition to `url` (null: the browser didn't say where). */
  const leave = (url, transition = true) => {
    let skipped = false;
    const event = new window.Event("pageswap");
    Object.assign(event, {
      viewTransition: transition ? { skipTransition: () => (skipped = true) } : null,
      activation: url ? { entry: { url } } : null,
    });
    window.dispatchEvent(event);
    return skipped;
  };
  assert.equal(leave("http://localhost/john-4/"), true);
  assert.equal(leave(null), true);
  assert.equal(leave("http://localhost/read/"), false);
  assert.equal(leave("http://localhost/john-4/", false), false, "no transition, nothing to skip");
  window.history.replaceState(null, "", "/read/");
  assert.equal(leave("http://localhost/romans-8/"), false);
  assert.equal(leave(null), false);
  window.history.replaceState(null, "", "/");
});

/** Runs a page's hold as the page does, with nothing of its module: the links
 *  it puts in the head, and whether it skips the transition as it is drawn. */
function hold(script, referrer, { parsed = true, transition = true } = {}) {
  const links = [];
  let reveal = null;
  const doc = {
    referrer,
    createElement: (tag) => ({ tag, setAttribute(name, value) { this[name] = value; } }),
    head: { append: (link) => links.push(link) },
    getElementById: (id) => (parsed ? { id } : null),
  };
  const win = {
    location: { origin: "https://litbible.net" },
    addEventListener: (type, listener) => {
      if (type === "pagereveal") reveal = listener;
    },
  };
  new Function("document", "window", script)(doc, win);
  let skipped = false;
  reveal?.({ viewTransition: transition ? { skipTransition: () => (skipped = true) } : null });
  return { links: links.map(({ tag, rel, href, blocking }) => ({ tag, rel, href, blocking })), skipped };
}

test("a page the crossfade arrives at waits, before it is drawn, for its text or its books (BVJ, 2026-12-02)", () => {
  const chapter = holdScript(READ_PATH, "read-on-data");
  const books = holdScript(CHAPTER_PATH, "read-books");
  const link = (id) => [{ tag: "link", rel: "expect", href: `#${id}`, blocking: "render" }];
  for (const from of ["https://litbible.net/read/", "https://litbible.net/read", "https://litbible.net/read/#picker-john"]) {
    assert.deepEqual(hold(chapter, from), { links: link("read-on-data"), skipped: false }, from);
  }
  for (const from of ["https://litbible.net/john-3/", "https://litbible.net/1corinthians-13"]) {
    assert.deepEqual(hold(books, from), { links: link("read-books"), skipped: false }, from);
  }
  // From anywhere else a page draws as it is read.
  const none = { links: [], skipped: false };
  for (const from of ["", "https://litbible.net/", "https://litbible.net/john-4/", "https://litbible.net/read/john/", "https://example.com/read/"]) {
    assert.deepEqual(hold(chapter, from, { parsed: false }), none, `a chapter from ${from || "nowhere"}`);
  }
  for (const from of ["", "https://litbible.net/read/", "https://litbible.net/john-intro/", "https://litbible.net/study/", "https://example.com/john-3/"]) {
    assert.deepEqual(hold(books, from, { parsed: false }), none, `the books from ${from || "nowhere"}`);
  }
});

test("a browser that can't wait, and hasn't read the part, loads the page with no fade rather than fade to an empty one", () => {
  const chapter = holdScript(READ_PATH, "read-on-data");
  const from = "https://litbible.net/read/";
  assert.equal(hold(chapter, from, { parsed: false }).skipped, true);
  assert.equal(hold(chapter, from, { parsed: true }).skipped, false);
  assert.equal(hold(chapter, from, { parsed: false, transition: false }).skipped, false, "no transition, nothing to skip");
});

test("every chapter's address is one the books wait from, and no other page's is", () => {
  for (const [book, count] of Object.entries(BOOKS)) {
    for (let n = 1; n <= count; n++) {
      assert.match(`/${book}-${n}/`, CHAPTER_PATH);
      assert.match(`/${book}-${n}`, CHAPTER_PATH);
    }
    assert.doesNotMatch(`/${book}-intro/`, CHAPTER_PATH);
  }
  for (const path of ["/", "/read/", "/about/", "/whats-new/", "/release-notes/", "/articles/jesus-says-everybody-poops/"]) assert.doesNotMatch(path, CHAPTER_PATH);
  for (const path of ["/read/john/", "/", "/john-3/"]) assert.doesNotMatch(path, READ_PATH);
});

test("the two pages carry the hold in their head, and end the part they name where it ends", () => {
  const chapter = read("src/pages/[slug].astro");
  const head = chapter.slice(chapter.indexOf('<Fragment slot="head">'), chapter.indexOf("</Fragment>"));
  assert.ok(head.includes('{readsOn && <script is:inline set:html={holdScript(READ_PATH, "read-on-data")} />}'));
  assert.ok(chapter.indexOf('id="read-on-data"') > chapter.indexOf("chapter-paragraphs"), "#read-on-data follows the text");
  const readPage = read("src/pages/read.astro");
  assert.ok(readPage.includes('<script slot="head" is:inline set:html={holdScript(CHAPTER_PATH, "read-books")} />'));
  assert.match(readPage, /<div class="read-page" id="read-books">[\s\S]*?<PassagePicker full \/>\s*<\/div>/, "the books are whole when the box ends");
});
