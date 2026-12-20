// test/desk-audit8-h-gate.test.js
//
// LG8-1 (Study Desk Audit 8): the root rule is that the desk is downloaded only
// with <html data-desk="on"> (a shared sheet's viewer on a phone aside). The
// import-graph test (desk-gate-imports) and the pre-paint test (desk-prepaint)
// hold the two ends; nothing ran desk-gate.js or sheet-share-gate.js itself, so
// dropping `=== "on"` from one of the gate's branches broke no test.
//
// These two files are plain browser scripts that touch `document` and `window`
// as they load, and load the desk with dynamic import(). So each case writes a
// copy of the file to a temp directory with two rewrites (its static imports
// pointed at a stub or at the real helper by absolute address, and every
// `import("./desk/...")` pointed at a counter), imports it with a stub
// `document`, and reads which desk modules it asked for. The copy is made from
// the file on disk each time, so an edit to the gate is the edit under test.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const work = mkdtempSync(join(tmpdir(), "lit-gate-"));
after(() => rmSync(work, { recursive: true, force: true }));

const gateSource = readFileSync(join(root, "src/scripts/desk-gate.js"), "utf8");
const shareSource = readFileSync(join(root, "src/scripts/sheet-share-gate.js"), "utf8");

/** The source with its desk imports turned into counted stubs; refuses to run if any import survives. */
function instrument(source, staticImports) {
  let out = source;
  for (const [from, to] of staticImports) {
    assert.ok(out.includes(from), `expected the import ${from}`);
    out = out.replace(from, to);
  }
  const dynamic = /import\(\s*(["'])(\.\/desk\/[^"']+)\1\s*\)/g;
  assert.ok(dynamic.test(out), "expected the gate to load the desk with import()");
  dynamic.lastIndex = 0;
  out = out.replace(dynamic, (_, __, spec) => `globalThis.__deskImport(${JSON.stringify(spec)})`);
  assert.doesNotMatch(out, /\bimport\s*\(/, "an import() the test doesn't stub would load the real desk");
  assert.doesNotMatch(out, /^\s*import\s[^;]*["']\.{1,2}\//m, "a relative static import the test doesn't stub");
  return out;
}

let serial = 0;
const GLOBALS = ["document", "window", "history", "location", "navigator", "console", "__deskImport", "__gateFrame"];

/** Run `source` with these globals; returns once its dynamic imports have settled. */
async function run(source, globals) {
  const file = join(work, `case-${++serial}.mjs`);
  writeFileSync(file, source);
  const saved = new Map(GLOBALS.map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  for (const [k, v] of Object.entries(globals)) Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  try {
    await import(pathToFileURL(file).href);
    // loadShell chains a few promise turns before it calls start().
    for (let i = 0; i < 10; i++) await new Promise((r) => setImmediate(r));
  } finally {
    for (const k of GLOBALS) {
      const d = saved.get(k);
      if (d) Object.defineProperty(globalThis, k, d);
      else delete globalThis[k];
    }
  }
}

/* ── desk-gate.js ─────────────────────────────────────────────────────── */

// The glossary is no page of the desk's, but with the desk on it keeps the
// desk's reading column, whose headings' fit the gate loads (E124).
const MARKERS = { desk: "[data-desk-page]", sheet: "[data-sheet-page]", glossary: ".glossary-entries" };
const gate = instrument(gateSource, [['import { cantStart, readingSurface, standDown } from "./desk-frame.js";', "const { cantStart, readingSurface, standDown } = globalThis.__gateFrame;"]]);

/**
 * Load desk-gate.js on a page with this data-desk value, reading surface, and marker; returns what it did.
 * `account` is the page's data-account, and `entries` how many header account entries it holds.
 */
async function gateOn({ desk, reading = false, marker = null, following = true, account, entries = 0 }) {
  const asked = [];
  const store = new Map(following ? [["lit-desk-follow", JSON.stringify({ paused: false, told: true })]] : []);
  let stood = 0;
  let downs = 0;
  let fits = 0;
  const entryEls = Array.from({ length: entries }, () => {
    const attrs = new Map();
    return { attrs, setAttribute: (k, v) => void attrs.set(k, String(v)) };
  });
  const dataset = {};
  if (desk !== undefined) dataset.desk = desk;
  if (account !== undefined) dataset.account = account;
  await run(gate, {
    document: {
      documentElement: { dataset },
      querySelector: (sel) => (marker && sel === MARKERS[marker] ? {} : sel === "[data-account-entry]" ? (entryEls[0] ?? null) : null),
      querySelectorAll: (sel) => (sel === "[data-account-entry]" ? entryEls : []),
    },
    window: { sessionStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, v) } },
    console: { error() {} },
    __gateFrame: { readingSurface: () => (reading ? { column: [] } : null), standDown: () => void stood++, cantStart: () => void downs++ },
    __deskImport: (spec) => {
      asked.push(spec);
      return Promise.resolve({ start() {}, fitGlossaryTitles() { fits += 1; } });
    },
  });
  const flag = store.get("lit-desk-follow");
  return { asked, stood, downs, fits, paused: flag ? JSON.parse(flag).paused === true : null, states: entryEls.map((e) => e.attrs.get("data-account-state") ?? null) };
}

const OFF = [undefined, "off", "", "ON", "true"];

test("desk on, on a reading surface: the first stage loads, and the follow flag is left alone", async () => {
  const r = await gateOn({ desk: "on", reading: true });
  assert.deepEqual(r.asked, ["./desk/first-stage.js"]);
  assert.equal(r.paused, false);
});

test("desk not on, on a reading surface: nothing loads and the follow flag is paused (LG8-1: shellHere needs the stamp)", async () => {
  for (const desk of OFF) {
    const r = await gateOn({ desk, reading: true });
    assert.deepEqual(r.asked, [], `desk=${JSON.stringify(desk)}`);
    assert.equal(r.paused, true, `desk=${JSON.stringify(desk)}`);
  }
});

for (const [marker, module, also = []] of [
  ["desk", "./desk/desk-page.js"],
  // The sheet page's desk styles are a download of their own (LG8-10), asked
  // for beside it, since a phone showing a shared sheet loads the page without them.
  ["sheet", "./desk/sheets/sheet-page.js", ["./desk/boot.js"]],
  // (The collections page, D13, had a branch of its own until Featherboa's
  // Phase 11e: /collections forwards to Study since 11d.)
  // (All settings, DI-19, had a branch for Study's part until the page
  // retired with Q492.)
  // The glossary has no Notebook panel while N11 is off (E124): its headings' fit alone.
  ["glossary", "./desk/glossary-titles.js"],
]) {
  test(`desk on, on the ${marker} page: only ${module} loads${also.length ? `, with ${also.join(", ")}` : ""}`, async () => {
    const r = await gateOn({ desk: "on", marker });
    assert.deepEqual(r.asked, [...also, module]);
    assert.equal(r.downs, 0, "Study was stamped on, so nothing says it couldn't start");
    // /desk follows the reader itself, so the gate leaves the flag; the other pages don't follow.
    assert.equal(r.paused, marker !== "desk");
  });

  test(`desk not on, on the ${marker} page: nothing loads (LG8-1: the ${marker} branch needs the stamp)`, async () => {
    for (const desk of OFF) {
      const r = await gateOn({ desk, marker });
      assert.deepEqual(r.asked, [], `desk=${JSON.stringify(desk)}`);
      assert.equal(r.stood, 0);
      // Study's own pages ask cantStart, which marks a computer only: there the
      // browser refused the site's storage (Q388).
      assert.equal(r.downs, marker === "desk" || marker === "sheet" ? 1 : 0, `desk=${JSON.stringify(desk)}`);
      // No desk page follows the reader here, so the tab's follow flag is paused (deskPageHere needs the stamp too).
      assert.equal(r.paused, true, `desk=${JSON.stringify(desk)}`);
    }
  });
}

test("on the glossary the gate fits the headings and loads nothing of the Notebook (E124)", async () => {
  const r = await gateOn({ desk: "on", marker: "glossary" });
  assert.equal(r.fits, 1);
  assert.ok(!r.asked.includes("./desk/first-stage.js"));
});

test("a page that is none of them loads nothing, with the desk on or off", async () => {
  for (const desk of ["on", undefined]) {
    const r = await gateOn({ desk });
    assert.deepEqual(r.asked, [], String(desk));
    assert.equal(r.downs, 0, String(desk));
  }
});

test("a reading surface takes the first stage, not a page branch, when both could apply", async () => {
  assert.deepEqual((await gateOn({ desk: "on", reading: true, marker: "desk" })).asked, ["./desk/first-stage.js"]);
});

/* ── The header's account entry ───────────────────────────────────────── */

test("accounts open with Study on: the header's entry module loads to read the link", async () => {
  const r = await gateOn({ desk: "on", account: "open", entries: 1 });
  assert.deepEqual(r.asked, ["./desk/account/header-entry.js"]);
});

test("accounts open without Study (a phone, a tablet): the same module loads, to read the account page's sign-in, and nothing of the desk (BVJ, 2026-12-19)", async () => {
  for (const desk of OFF) {
    const r = await gateOn({ desk, account: "open", entries: 1 });
    assert.deepEqual(r.asked, ["./desk/account/header-entry.js"], `desk=${JSON.stringify(desk)}`);
    assert.deepEqual(r.states, [null], `desk=${JSON.stringify(desk)}: the module draws it, holding its room until then`);
  }
});

test("accounts closed: the entry is left undrawn, Study or not", async () => {
  for (const desk of ["on", undefined]) {
    const r = await gateOn({ desk, entries: 1 });
    assert.deepEqual(r.asked, [], String(desk));
    assert.deepEqual(r.states, [null], String(desk));
  }
});

/* ── sheet-share-gate.js ──────────────────────────────────────────────── */

const share = instrument(shareSource, [
  [
    'import { viewerSupported } from "../lib/sheet-viewer-floor.mjs";',
    `import { viewerSupported } from ${JSON.stringify(pathToFileURL(join(root, "src/lib/sheet-viewer-floor.mjs")).href)};`,
  ],
]);

const PHONE = { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)", maxTouchPoints: 5 };
const COMPUTER = { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", maxTouchPoints: 0 };

function fakeElement(tag = "div") {
  return {
    tag,
    children: [],
    textContent: "",
    className: "",
    append(...n) {
      this.children.push(...n);
    },
    after() {},
    setAttribute() {},
    addEventListener() {},
    querySelector() {
      return null;
    },
    replaceWith(p) {
      this.replacedBy = p;
    },
  };
}

/** Load sheet-share-gate.js for a shared link; returns whether it took over the page and what it asked for. */
async function shareOn({ desk, nav, shared = "abc", search = "", shown = null }) {
  const asked = [];
  const off = fakeElement("p");
  const title = fakeElement("h1");
  const box = { ...fakeElement(), querySelector: (sel) => ({ ".sheets-page__off": off, ".sheets-page__title": title })[sel] ?? null };
  await run(share, {
    document: {
      documentElement: { dataset: desk === undefined ? {} : { desk } },
      querySelector: (sel) => (sel === "[data-sheet-page]" ? box : null),
      createElement: (t) => fakeElement(t),
      createTextNode: (t) => ({ text: t }),
    },
    history: { state: { litSharedSheet: shared } },
    location: { origin: "https://litbible.net", pathname: "/sheets/", search },
    URLSearchParams,
    navigator: nav,
    console: { error() {} },
    __deskImport: (spec) => {
      asked.push(spec);
      return Promise.resolve({ showSharedOnPhone: (...args) => shown?.push([title.textContent, ...args.slice(1)]) });
    },
  });
  return { asked, tookOver: off.replacedBy !== undefined };
}

test("a shared link with the desk on: the share gate does nothing, on a computer or a phone (LG8-1, G9)", async () => {
  for (const nav of [COMPUTER, PHONE]) {
    const r = await shareOn({ desk: "on", nav });
    assert.deepEqual(r, { asked: [], tookOver: false }, nav.userAgent);
  }
});

// Since Study's public beta (Featherboa's Phase 14) every computer has the
// desk, so a browser without it is a phone or tablet, or a computer whose
// stamp couldn't go on: each gets the viewer, and the preview's offer is gone.
test("a shared link without the desk: the sheet's viewer loads, on a phone or a computer alike (Phase 14)", async () => {
  for (const desk of [undefined, "off"]) {
    for (const nav of [PHONE, COMPUTER]) {
      assert.deepEqual(await shareOn({ desk, nav }), { asked: ["./desk/sheets/sheet-page.js"], tookOver: true }, `${desk} ${nav.userAgent}`);
    }
  }
});

// BVJ, 2026-12-02 (STUDY-DESK-FOR-THE-APPS.md, 2026-12-01): the apps mark the
// address of a reader's own sheet, and only the gate reads the mark.
test("a link an app marks as its reader's own sheet says so to the viewer, and no other link does", async () => {
  for (const [search, own] of [["?own", true], ["?own=1", true], ["", false], ["?owner", false], ["?utm_source=mail", false]]) {
    const shown = [];
    await shareOn({ nav: PHONE, search, shown });
    await new Promise((r) => setTimeout(r, 0));
    assert.deepEqual(JSON.parse(JSON.stringify(shown)), [[own ? "Your sheet" : "A shared sheet", "abc", { own }]], search || "(no query)");
  }
});
