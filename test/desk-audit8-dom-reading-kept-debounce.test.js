// Notes waits for the next key before filtering (Audit 8, NB8-4): typing
// redraws once the typing pauses, and the browser's own clear (a `search`
// event) redraws at once. The Notebook's own list waits the same way (GF8b-8),
// held in test/desk-notebook-list-dom.test.js since the notebook page's list
// went (Featherboa's Phase 10).

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";

const { createMineTab } = await import("../src/scripts/desk/tab-mine.js");

const ctx = () => ({ now: "2026-11-09T12:00:00.000Z", client: "web/test", contentVersion: "v1" });
const note = (body, verse) =>
  createRecord("note", { bookKey: "john", chapter: 3, verse, endVerse: verse, body, marker: "note" }, ctx());
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function mineOfTwo() {
  resetDom();
  const records = [note("light", 19), note("darkness", 19)];
  const store = {
    all: async () => records,
    byChapter: async () => records,
    get: async () => null,
    getMeta: async () => null,
    subscribe: () => () => {},
    onMeta: () => () => {},
    lastEntry: () => null,
  };
  const tab = createMineTab({ store, storeError: null, visible: () => true });
  document.body.append(tab.el);
  await tab.render();
  await settle();
  const count = () => tab.el.querySelectorAll("li[data-id]").length;
  assert.equal(count(), 2);
  return { tab, count, box: tab.el.querySelector('input[type="search"]') };
}

test("NB8-4: My Notes filters only once the typing pauses, and a `search` event filters at once", async () => {
  const { count, box } = await mineOfTwo();
  const type = (value) => {
    box.value = value;
    box.dispatchEvent(new Event("input", { bubbles: true }));
  };
  type("l");
  await wait(100);
  type("li");
  await wait(100);
  assert.equal(count(), 2, "200 ms in, but never 150 ms since the last key: nothing redrawn");
  await wait(120);
  await settle();
  assert.equal(count(), 1, "150 ms after the last key it filters");
  box.value = "";
  box.dispatchEvent(new Event("search", { bubbles: true }));
  await settle();
  assert.equal(count(), 2, "the browser's clear redraws without waiting");
});
