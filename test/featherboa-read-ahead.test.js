// What /read fetches ahead for the chapter a reader is about to pick (BVJ,
// 2026-12-02; Q291). src/lib/read-ahead.mjs makes the list from the built
// site as the build ends and writes it into /read's page, and check:links
// fails a build without it; src/scripts/read-ahead.js fetches what it names
// once /read is drawn and idle. The built site is a small made-up one here.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { resetDom } from "./helpers/browser-env.mjs";
import config from "../astro.config.mjs";
import { importsOf, listIn, pageAssets, readAheadFiles, readAheadProblem, scriptClosure } from "../src/lib/read-ahead.mjs";

const { filesAhead, start } = await import("../src/scripts/read-ahead.js");
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

const quiet = () => {
  const said = [];
  return { said, info: (text) => said.push(`info: ${text}`), warn: (text) => said.push(`warn: ${text}`), error() {} };
};

/** A built site: /read and a chapter share one stylesheet and one script; the
 *  chapter has its own, whose script asks for Study's first stage, which asks
 *  for its second. */
const SITE = {
  "read/index.html":
    '<link rel="stylesheet" href="/_astro/site.a1.css"><script type="module" src="/_astro/shared.b2.js"></script>' +
    '<script type="application/json" id="read-ahead">null</script>',
  "john-1/index.html":
    '<link rel="stylesheet" href="/_astro/site.a1.css"><link rel="stylesheet" href="/_astro/chapter.c3.css">' +
    '<script type="module" src="/_astro/shared.b2.js"></script><script type="module" src="/_astro/chapter.d4.js"></script>',
  "_astro/site.a1.css": "",
  "_astro/chapter.c3.css": "",
  "_astro/shared.b2.js": 'import{a}from"./tip.e5.js";',
  "_astro/tip.e5.js": "",
  "_astro/chapter.d4.js": 'import"./tip.e5.js";import{g}from"./gate.f6.js";const lazy=()=>import("./search-greek.z9.js");',
  "_astro/gate.f6.js": 'export const g=()=>import("./first-stage.g7.js");',
  "_astro/first-stage.g7.js": 'import{s}from"./store.h8.js";const next=()=>import("./shell.i9.js");export{s};',
  "_astro/store.h8.js": "",
  "_astro/shell.i9.js": 'import"./store.h8.js";export*from"./panes.j0.js";',
  "_astro/panes.j0.js": 'import"./tip.e5.js";',
  "_astro/search-greek.z9.js": "",
};

/** A folder holding SITE with `changes` over it (null leaves a file out). */
async function site(t, changes = {}) {
  const root = await mkdtemp(path.join(tmpdir(), "read-ahead-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const [name, text] of Object.entries({ ...SITE, ...changes })) {
    if (text === null) continue;
    await mkdir(path.dirname(path.join(root, name)), { recursive: true });
    await writeFile(path.join(root, name), text);
  }
  return root;
}

/** Runs the integration astro.config.mjs names on a built folder. */
async function build(root) {
  const logger = quiet();
  const integration = config.integrations.find((each) => each.name === "lit-read-ahead");
  assert.ok(integration, "astro.config.mjs has it");
  await integration.hooks["astro:build:done"]({ dir: pathToFileURL(`${root}${path.sep}`), logger });
  return { said: logger.said, html: await readFile(path.join(root, "read", "index.html"), "utf8") };
}

const LIST = {
  page: ["/_astro/chapter.c3.css", "/_astro/chapter.d4.js", "/_astro/gate.f6.js"],
  study: ["/_astro/first-stage.g7.js", "/_astro/shell.i9.js", "/_astro/store.h8.js", "/_astro/panes.j0.js"],
};

test("a page's stylesheets and module scripts are read from its HTML, and a script's imports from its code", () => {
  assert.deepEqual(pageAssets(SITE["john-1/index.html"]), { css: ["site.a1.css", "chapter.c3.css"], js: ["shared.b2.js", "chapter.d4.js"] });
  assert.deepEqual(pageAssets('<script src="/other.js"></script><link rel="icon" href="/_astro/i.css">'), { css: [], js: [] });
  assert.deepEqual(importsOf('import{a as b}from"./x.1.js";import"./y-z.2.js";export*from"./w.3.js";const c=()=>import("./later.4.js");import(`./tick.5.js`)'), {
    now: ["x.1.js", "y-z.2.js", "w.3.js"],
    later: ["later.4.js", "tick.5.js"],
  });
});

test("a script's closure is everything it needs at once, each once, and nothing it asks for later", async () => {
  const code = { "a.js": 'import"./b.js";import"./c.js";import("./later.js")', "b.js": 'import"./c.js"', "c.js": 'import"./a.js"' };
  assert.deepEqual(await scriptClosure(["a.js"], async (name) => code[name]), ["a.js", "b.js", "c.js"]);
});

test("the list: what a chapter's page needs and /read doesn't, then what Study's two stages add", async (t) => {
  assert.deepEqual(await readAheadFiles(await site(t)), LIST);
});

test("the build writes the list into /read, and check:links passes it", async (t) => {
  const root = await site(t);
  assert.match(await readAheadProblem(root), /no list/, "before the build ends");
  const { said, html } = await build(root);
  assert.deepEqual(listIn(html), LIST);
  assert.match(said.join(), /^info: \/read fetches ahead 3 files a chapter needs, and 4 of Study's/);
  assert.equal(await readAheadProblem(root), "");
});

test("check:links fails a build whose /read has no list, or names what isn't there", async (t) => {
  const root = await site(t);
  await build(root);
  await rm(path.join(root, "_astro", "panes.j0.js"));
  assert.match(await readAheadProblem(root), /isn't there: \/_astro\/panes\.j0\.js/);
  const listless = await site(t, { "read/index.html": "<p>No place for it.</p>" });
  assert.match(await readAheadProblem(listless), /no list/);
  assert.equal(await readAheadProblem(await site(t, { "read/index.html": null })), "", "no /read: its own links say so");
  assert.ok(read("scripts/check-links.mjs").includes("await readAheadProblem(DIST)"), "check:links asks");
});

test("a build that can't make the list says so and goes on, /read as it was", async (t) => {
  for (const changes of [
    { "read/index.html": "<p>No place for it.</p>" },
    { "john-1/index.html": null },
    // Study's second stage renamed: nothing is fetched by a wrong name.
    { "_astro/first-stage.g7.js": "export{};" },
  ]) {
    const root = await site(t, changes);
    const before = await readFile(path.join(root, "read", "index.html"), "utf8");
    const { said, html } = await build(root);
    assert.match(said.join(), /^warn: \/read fetches nothing ahead: /);
    assert.equal(html, before);
  }
});

test("/read's page has the list's place, which the dev server leaves empty, and loads the script", () => {
  const page = read("src/pages/read.astro");
  assert.ok(page.includes('<script is:inline type="application/json" id="read-ahead">null</script>'));
  assert.ok(page.includes('import "../scripts/read-ahead.js";'));
  // Study's two stages keep the names the list finds them by.
  assert.match(read("src/scripts/desk-gate.js"), /import\("\.\/desk\/first-stage\.js"\)/);
  assert.match(read("src/scripts/desk/first-stage.js"), /import\("\.\/shell\.js"\)/);
});

// ── Fetching it ────────────────────────────────────────────────────────

test("every reader gets the page's files, a window with Study beside the text its files too, and one saving data or on a slow line none", () => {
  assert.deepEqual(filesAhead({ list: LIST, study: false }), LIST.page);
  assert.deepEqual(filesAhead({ list: LIST, study: true }), [...LIST.page, ...LIST.study]);
  assert.deepEqual(filesAhead({ list: null, study: true }), []);
  assert.deepEqual(filesAhead({ list: LIST, study: true, connection: { saveData: true } }), []);
  assert.deepEqual(filesAhead({ list: LIST, study: true, connection: { effectiveType: "slow-2g" } }), []);
  assert.deepEqual(filesAhead({ list: LIST, study: true, connection: { effectiveType: "2g" } }), []);
  assert.deepEqual(filesAhead({ list: LIST, study: false, connection: { effectiveType: "3g", saveData: false } }), LIST.page);
});

/** A window for start(): its width's answer, its connection, its idle time. */
function fakeWindow({ wide = true, connection = null, idle = [] } = {}) {
  const loads = [];
  return {
    loads,
    idle,
    matchMedia: (query) => ({ matches: wide && query === "(min-width: 1100px)" }),
    navigator: { connection },
    requestIdleCallback: (run) => idle.push(run),
    setTimeout: (run) => idle.push(run),
    addEventListener: (type, run) => type === "load" && loads.push(run),
  };
}

const prefetched = () => [...document.head.querySelectorAll('link[rel="prefetch"]')].map((l) => [l.getAttribute("href"), l.getAttribute("as")]);

beforeEach(() => {
  resetDom("http://localhost/read/");
  for (const link of document.head.querySelectorAll('link[rel="prefetch"]')) link.remove();
  document.documentElement.removeAttribute("data-desk");
});

test("it asks for them once the page has loaded and is idle, and only to fetch", () => {
  document.body.innerHTML = `<script type="application/json" id="read-ahead">${JSON.stringify(LIST)}</script>`;
  const win = fakeWindow();
  const doc = Object.create(document, { readyState: { value: "interactive" }, head: { value: document.head }, documentElement: { value: document.documentElement } });
  doc.getElementById = (id) => document.getElementById(id);
  doc.createElement = (tag) => document.createElement(tag);
  start({ doc, win });
  assert.deepEqual([win.loads.length, win.idle.length, prefetched().length], [1, 0, 0], "not before the page has loaded");
  win.loads[0]();
  assert.deepEqual([win.idle.length, prefetched().length], [1, 0], "nor until it is idle");
  win.idle[0]();
  assert.deepEqual(prefetched(), [
    ["/_astro/chapter.c3.css", "style"],
    ["/_astro/chapter.d4.js", "script"],
    ["/_astro/gate.f6.js", "script"],
  ]);
});

test("Study's files come where Study runs and the window has room for it beside the text", () => {
  for (const [desk, wide, count] of [
    [true, true, 7],
    [true, false, 3],
    [false, true, 3],
  ]) {
    for (const link of document.head.querySelectorAll('link[rel="prefetch"]')) link.remove();
    document.body.innerHTML = `<script type="application/json" id="read-ahead">${JSON.stringify(LIST)}</script>`;
    if (desk) document.documentElement.setAttribute("data-desk", "on");
    else document.documentElement.removeAttribute("data-desk");
    const win = fakeWindow({ wide });
    start({ doc: document, win });
    for (const run of win.loads) run();
    for (const run of win.idle) run();
    assert.equal(prefetched().length, count, `Study ${desk ? "on" : "off"}, ${wide ? "wide" : "narrow"}`);
  }
});

test("with no list, a broken one, or a reader saving data, it fetches nothing", () => {
  for (const [text, connection] of [
    ["null", null],
    ["{", null],
    ["", null],
    [JSON.stringify(LIST), { saveData: true }],
  ]) {
    document.body.innerHTML = `<script type="application/json" id="read-ahead">${text}</script>`;
    const win = fakeWindow({ connection });
    start({ doc: document, win });
    for (const run of win.loads) run();
    for (const run of win.idle) run();
    assert.deepEqual(prefetched(), [], text || "empty");
  }
  resetDom();
  assert.doesNotThrow(() => start({ doc: document, win: fakeWindow() }), "another page");
  assert.doesNotThrow(() => start({ doc: null, win: null }), "no page");
});
