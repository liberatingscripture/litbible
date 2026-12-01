// The Notebook's start, retired with the Read page's three panes (BVJ,
// 2026-11-29; src/lib/desk-start.mjs): the Notebook is always open on a
// chapter's page, so nothing reads or writes the keys the start kept, and
// the desk removes them as it starts (desk/note-settings.js).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import * as start from "../src/lib/desk-start.mjs";

const { MIN_KEY, OPEN_KEY, RETIRED_START_KEYS, START_KEY, forgetStart } = start;

test("the retired keys are the three the start kept, named as /privacy names them", () => {
  assert.deepEqual(RETIRED_START_KEYS, ["lit-desk-start", "lit-desk-panel", "lit-desk-min"]);
  assert.deepEqual([START_KEY, OPEN_KEY, MIN_KEY], RETIRED_START_KEYS);
  // No rule is left to read them by.
  assert.deepEqual(Object.keys(start).sort(), ["MIN_KEY", "OPEN_KEY", "RETIRED_START_KEYS", "START_KEY", "forgetStart"]);
});

test("forgetStart removes each key, and a storage that refuses is left as it is", () => {
  const stored = new Map([["lit-desk-start", "closed"], ["lit-desk-panel", "closed"], ["lit-desk-min", "0"], ["lit-desk-tab", "notes"]]);
  forgetStart((k) => stored.delete(k));
  assert.deepEqual([...stored.keys()], ["lit-desk-tab"], "the Notebook's tab is still the reader's");
  let asked = 0;
  forgetStart(() => {
    asked += 1;
    throw new Error("refused");
  });
  assert.equal(asked, 3, "a refusal of one key doesn't stop the others");
});

// Every file in src/ that names a key by its words, so a new reader of the
// start can't come back unseen. Removing a key is allowed (note-settings.js
// removes the three once); the pre-paint script's ?desk=off, which removed
// lit-desk-panel too, went with the preview switch (Featherboa's Phase 14).
const SRC = new URL("../src", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
function sources(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) sources(p, out);
    else if (/\.(js|mjs|astro|ts)$/.test(name)) out.push(p);
  }
  return out;
}

test("nothing in the site reads or writes the start's keys; only removing them is left", () => {
  const keys = /\b(?:getItem|setItem)\(\s*(?:["'`]lit-desk-(?:start|panel|min)["'`]|START_KEY|OPEN_KEY|MIN_KEY)\b/;
  const imports = /import\s*\{[^}]*\b(?:START_KEY|OPEN_KEY|MIN_KEY)\b[^}]*\}\s*from\s*["'][^"']*desk-start\.mjs["']/;
  const found = [];
  for (const file of sources(SRC)) {
    const text = readFileSync(file, "utf8");
    if (keys.test(text) || imports.test(text)) found.push(file.replaceAll("\\", "/").replace(/^.*\/src\//, "src/"));
  }
  assert.deepEqual(found, []);
});
