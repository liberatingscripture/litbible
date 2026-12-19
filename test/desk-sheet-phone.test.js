// A shared sheet on a phone or tablet (Audit 6, NB6-8; BVJ, 2026-11-08): the
// one way the desk's code reaches a phone. /sheets/ loads sheet-share-gate.js
// for everyone, so it may reach the desk only by a dynamic import, made for a
// shared link where Study isn't (a phone, a tablet, or since Study's opening
// in Featherboa's Phase 14 a computer whose storage refused the stamp); and
// sheet-page.js, which that import loads, must not start the desk's own page
// (which opens the notebook) unless the desk is on.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const STATIC_IMPORT = /^\s*(?:import|export)\s[^;]*?\sfrom\s+["']([^"']+)["']|^\s*import\s+["']([^"']+)["']/gm;

test("sheet-share-gate.js imports nothing of the desk statically", () => {
  const src = read("src/scripts/sheet-share-gate.js");
  const imports = [...src.matchAll(STATIC_IMPORT)].map((m) => m[1] ?? m[2]);
  assert.deepEqual(imports.filter((p) => /desk/.test(p)), []);
});

test("sheet-share-gate.js loads the sheet page dynamically, and only where Study isn't", () => {
  const src = read("src/scripts/sheet-share-gate.js");
  const at = src.indexOf('import("./desk/sheets/sheet-page.js")');
  assert.ok(at > 0, "the dynamic import is there");
  assert.equal(src.indexOf('import("./desk/sheets/sheet-page.js")', at + 1), -1, "and only once");
  assert.ok(src.lastIndexOf('document.documentElement.dataset.desk !== "on"', at) > 0, "inside the branch without the desk");
  // The preview's computer branch went with the switch: the stamp alone decides.
  assert.doesNotMatch(src, /isAppPlatform/);
});

test("sheet-page.js starts the desk's page only with the desk on, and exports the phone's way in", () => {
  const src = read("src/scripts/desk/sheets/sheet-page.js");
  assert.match(src, /\nif \(document\.documentElement\.dataset\.desk === "on"\) start\(\);\n/);
  assert.doesNotMatch(src, /\nstart\(\);/);
  assert.match(src, /export async function showSharedOnPhone\(root, fragment, \{ own = false \} = \{\}\) \{[\s\S]*?drawShared\(root, /);
  // The phone's way in never opens the notebook: only the presenter's window,
  // which `start()` alone draws, opens it (Phase 13).
  const phone = src.slice(src.indexOf("async function drawShared("), src.indexOf("async function start("));
  assert.ok(phone.length > 1000, "the phone's part was found");
  assert.doesNotMatch(phone, /openStore|store\.(?:get|all|save|change)\(/);
  const way = src.slice(src.indexOf("export async function showSharedOnPhone("));
  assert.doesNotMatch(way.slice(0, way.indexOf("\n}\n")), /openStore/);
});
