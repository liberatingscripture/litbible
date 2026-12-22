// E131: every layout bar on /desk passed `keyless: true`, since Ctrl+Z steps
// through the notebook's history and a layout change writes none. Since
// Featherboa's Phase 9b nothing a pane does replaces anything, so nothing
// needs an undo (SITE-FEATHERBOA.md, "Opening, moving, and following"), and
// desk-page.js shows no undo bar. The keyless bar itself stays, held by
// desk-audit8-dom-undo-bar.test.js. desk-page.js can't be mounted whole in
// happy-dom for this (it builds the whole page), so this is one narrow
// source check: any bar that comes back for a change to the panes says no key.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("Study's panes show no undo bar, and a bar for a change to them would be keyless", () => {
  const src = readFileSync(new URL("../src/scripts/desk/desk-page.js", import.meta.url), "utf8");
  const calls = src.split("showUndo(").slice(1).map((c) => c.split("\n")[0]);
  assert.deepEqual(calls, [], "nothing is replaced, so nothing is undone (Phase 9b)");
  for (const line of calls.filter((l) => /commit\(/.test(l))) assert.match(line, /keyless: true/, line);
});
