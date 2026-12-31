// test/desk-sync-gate.test.js
//
// A reader who isn't syncing downloads none of the sync (the plan's step 4g:
// "nothing may reach a reader yet"). The connector, the loop, the encryption
// and the status line's stylesheet are reached only through a dynamic import
// of src/scripts/desk/sync/start.js, made by the two files that have first
// read a link from the notebook: desk/store.js and desk/first-stage.js. This
// walks every file under src/ and holds that.
//
// Only static imports are edges (import ... from, export ... from,
// import "..."), as in test/desk-gate-imports.test.js: a dynamic import() is
// the gate. The one sync file other desk code may import statically is
// src/lib/desk-sync-link.mjs, which says what a link is and imports nothing.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const toRel = (file) => relative(root, file).replaceAll("\\", "/");
const STATIC_IMPORT = /^\s*(?:import|export)\s[^;]*?\sfrom\s+["'](\.[^"']+)["']|^\s*import\s+["'](\.[^"']+)["']/gm;
const DYNAMIC_IMPORT = /\bimport\(\s*["'](\.[^"']+)["']\s*\)/g;

/**
 * What only a syncing browser may download. The account pages (step 4h,
 * src/scripts/desk/account/) and the account's key flows (desk-account.mjs)
 * are held the same way: they bring the encryption with them. Their way in
 * is a third dynamic import, of the account page from its own gate
 * (src/scripts/account-gate.js), listed below.
 */
const GATED_LIBS = new Set([
  "src/lib/desk-account.mjs",
  "src/lib/desk-crypto.mjs",
  "src/lib/desk-sync.mjs",
  "src/lib/desk-sync-engine.mjs",
  "src/lib/desk-sync-status.mjs",
  "src/styles/desk-sync.css",
]);
const isGated = (f) => f.startsWith("src/scripts/desk/sync/") || f.startsWith("src/scripts/desk/account/") || GATED_LIBS.has(f);
const LINK = "src/lib/desk-sync-link.mjs";
const WAY_IN = "src/scripts/desk/sync/start.js";
const ACCOUNT_GATE = "src/scripts/account-gate.js";
const ACCOUNT_PAGE = "src/scripts/desk/account/page.js";
const DESK_GATE = "src/scripts/desk-gate.js";
const HEADER_ENTRY = "src/scripts/desk/account/header-entry.js";

function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) files(full, out);
    else if (/\.(js|mjs|ts|astro)$/.test(name)) out.push(toRel(full));
  }
  return out;
}

function imports(rel, pattern) {
  const found = [];
  for (const m of readFileSync(join(root, rel), "utf8").matchAll(pattern)) {
    const to = join(dirname(join(root, rel)), (m[1] ?? m[2]).replace(/\?.*$/, ""));
    if (existsSync(to) && statSync(to).isFile()) found.push(toRel(to));
  }
  return found;
}

const ALL = files(join(root, "src")).sort();

test("nothing outside the sync imports it statically", () => {
  const broken = [];
  for (const file of ALL) {
    if (isGated(file)) continue;
    for (const to of imports(file, STATIC_IMPORT)) {
      if (isGated(to)) broken.push(`${file} imports ${to}`);
    }
  }
  assert.deepEqual(broken, [], `a reader who isn't syncing would download:\n  ${broken.join("\n  ")}`);
});

test("the only ways in are a dynamic import of start.js, from the two files that read the link first, of the account page, from its gate, and of the header's entry, from the desk's", () => {
  const ways = [];
  for (const file of ALL) {
    if (isGated(file)) continue;
    for (const to of imports(file, DYNAMIC_IMPORT)) {
      if (isGated(to)) ways.push(`${file} -> ${to}`);
    }
  }
  assert.deepEqual(ways.sort(), [`${ACCOUNT_GATE} -> ${ACCOUNT_PAGE}`, `${DESK_GATE} -> ${HEADER_ENTRY}`, `src/scripts/desk/first-stage.js -> ${WAY_IN}`, `src/scripts/desk/store.js -> ${WAY_IN}`]);
  for (const file of ["src/scripts/desk/first-stage.js", "src/scripts/desk/store.js"]) {
    assert.ok(imports(file, STATIC_IMPORT).includes(LINK), `${file} reads the link with ${LINK}`);
  }
});

test("the account page's own file brings no encryption: a phone that signs in loads the basics alone", () => {
  // Everything page.js reaches by static imports. The half that touches a key (notebook.js) is a dynamic import of its own.
  const seen = new Set();
  const walk = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const to of imports(file, STATIC_IMPORT)) walk(to);
  };
  walk(ACCOUNT_PAGE);
  const heavy = [...seen].filter((f) => GATED_LIBS.has(f) || /\/(start|connector|status-line|stopped-notice|account-notice|notice-parts)\.js$/.test(f) || f.endsWith("/account/notebook.js") || f.endsWith("/desk/store.js"));
  assert.deepEqual(heavy, [], `the account's basics would download: ${heavy.join(", ")}`);
  assert.ok(seen.has("src/scripts/desk/sync/service.js") && seen.has("src/lib/desk-account-session.mjs"), "the walk follows the page's real imports");
  assert.deepEqual(
    imports(ACCOUNT_PAGE, DYNAMIC_IMPORT).sort(),
    [HEADER_ENTRY, "src/scripts/desk/account/notebook.js", "src/scripts/desk/account/turnstile.js"],
    "and what it loads on demand is these: the header's entry (on every device), the half with the key, and the widget",
  );
});

test("the header's account entry is two small reads: what says a browser is linked or signed in, the tooltip, and the dot's painter only where a dot stands", () => {
  // desk-gate.js loads it on every page where accounts are open, a phone's and a tablet's too (BVJ, 2026-12-19), so it stays this small.
  assert.deepEqual(imports(HEADER_ENTRY, STATIC_IMPORT).sort(), [LINK, "src/scripts/tip.js"]);
  assert.deepEqual(imports("src/scripts/tip.js", STATIC_IMPORT), []);
  // On a page that runs no sync it shows the dot the syncing pages left (BVJ, 2026-12-17), loading the one painter
  // only where a reason stands. The painter brings words and nothing of the key, the engine, or the connector.
  const PAINTER = "src/scripts/desk/sync/notice-parts.js";
  assert.deepEqual(imports(HEADER_ENTRY, DYNAMIC_IMPORT), [PAINTER]);
  const seen = new Set();
  const walk = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const to of imports(file, STATIC_IMPORT)) walk(to);
  };
  walk(PAINTER);
  assert.deepEqual([...seen].sort(), ["src/lib/desk-notice.mjs", "src/lib/desk-sync-status.mjs", PAINTER]);
});

test("what says a browser is linked imports nothing, so reading it costs a reader nothing", () => {
  assert.deepEqual(imports(LINK, STATIC_IMPORT), []);
  assert.deepEqual(imports(LINK, DYNAMIC_IMPORT), []);
});

test("the walk sees the sync's own files and follows real imports", () => {
  assert.ok(ALL.includes(WAY_IN));
  const fromStart = imports(WAY_IN, STATIC_IMPORT);
  for (const part of ["src/scripts/desk/sync/connector.js", "src/scripts/desk/sync/status-line.js", "src/scripts/desk/sync/stopped-notice.js", "src/scripts/desk/sync/account-notice.js", "src/scripts/desk/sync/sync-db.js", "src/lib/desk-crypto.mjs"]) {
    assert.ok(fromStart.includes(part), `start.js imports ${part}`);
  }
  assert.ok(imports("src/scripts/desk/sync/status-line.js", STATIC_IMPORT).includes("src/styles/desk-sync.css"), "the stylesheet's ?inline import is followed");
  assert.ok(imports("src/scripts/desk/sync/connector.js", STATIC_IMPORT).includes("src/lib/desk-sync-engine.mjs"));
});

test("the account's notice brings the account's model only when it reads who can open the notebook", () => {
  // A syncing browser runs the notice on every desk page. The model (every key flow the account has) and the
  // account's words are loaded for the one read every fifteen minutes, never with the page.
  const NOTICE = "src/scripts/desk/sync/account-notice.js";
  const seen = new Set();
  const walk = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const to of imports(file, STATIC_IMPORT)) walk(to);
  };
  walk(NOTICE);
  const heavy = [...seen].filter((f) => f === "src/lib/desk-account.mjs" || f === "src/lib/desk-account-words.mjs" || f.includes("/desk/account/"));
  assert.deepEqual(heavy, [], `the notice would load with the page: ${heavy.join(", ")}`);
  assert.deepEqual(
    imports(NOTICE, DYNAMIC_IMPORT).sort(),
    ["src/lib/desk-account-words.mjs", "src/lib/desk-account.mjs"],
    "and what it loads on demand is the model and its words",
  );
  assert.ok(imports("src/scripts/desk/sync/stopped-notice.js", STATIC_IMPORT).includes("src/scripts/desk/sync/notice-parts.js"), "both notices share one dot and one bar");
  assert.ok(imports(NOTICE, STATIC_IMPORT).includes("src/scripts/desk/sync/notice-parts.js"));
});

test("the stylesheet is only ever imported inline, so no page's own stylesheet gathers it", () => {
  let found = 0;
  for (const file of ALL) {
    const text = readFileSync(join(root, file), "utf8");
    for (const m of text.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*["']([^"'\n]*desk-sync\.css[^"'\n]*)["']/g)) {
      found++;
      assert.match(m[1], /\?inline$/, `${file} imports ${m[1]}`);
    }
  }
  assert.equal(found, 1, "one import, in the status line");
});
