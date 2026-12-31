// A Greek search in Study's Search tab lists the reader's own matching notes
// ahead of the Greek, with the "Notebook results" checkbox beside English |
// Greek, under no chosen tab (BA40,
// E11) and under the Greek chosen first (E283, BVJ 2026-12-08: "It should
// work when the user selects Greek search from the beginning"). A chosen
// English kind of result keeps to that kind. Driven in a browser DOM over the
// real store on fake-indexeddb, the Greek's data served from public/ on disk.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { IDBFactory } from "fake-indexeddb";
import { settle } from "./helpers/browser-env.mjs";

globalThis.indexedDB = new IDBFactory();
document.documentElement.dataset.contentVersion = "v1";
document.documentElement.dataset.desk = "on";

const reply = (body, ok = true) => ({
  ok,
  status: ok ? 200 : 404,
  text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
  json: async () => (typeof body === "string" ? JSON.parse(body) : body),
});
globalThis.fetch = async (url) => {
  const path = String(url).split("?")[0];
  if (path.startsWith("/greek/")) {
    const file = new URL(`../public${path}`, import.meta.url);
    if (existsSync(file)) return reply(readFileSync(file, "utf8"));
  }
  return reply("", false);
};
globalThis.__pagefind = { search: async () => ({ results: [] }) };

const { createSearchPane } = await import("../src/scripts/desk/search-pane.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { greekListsNotes } = await import("../src/scripts/search-core.js");

const store = await openStore({ ctx: () => ({ client: "web/test", contentVersion: "v1" }) });
const stamp = "2026-12-08T00:00:00Z";
await store.save({
  schema: 1,
  id: "note-pistis",
  kind: "note",
  created: stamp,
  modified: stamp,
  client: "web/test",
  contentVersion: "v1",
  labels: [],
  bookKey: "romans",
  chapter: 3,
  verse: 22,
  body: "Here πίστις is trust.",
  marker: "note",
});

async function until(fn, tries = 800) {
  for (let i = 0; i < tries; i++) {
    const v = fn();
    if (v) return v;
    await settle(10);
  }
  throw new Error("timed out");
}

let n = 0;
function mount() {
  const pane = createSearchPane({
    paneId: `gn${++n}`,
    env: {
      store: null,
      ctx: () => ({ client: "web/test", contentVersion: "v1" }),
      showPassage: () => "moved",
      showSheet: () => ({ changed: false }),
      openGreekHit: () => {},
      backPlace: () => "",
    },
    getPlace: () => ({ bookKey: "john" }),
    sheets: { addTarget: () => null, onAddTarget: () => () => {} },
  });
  document.body.append(pane.el);
  const $ = (sel) => pane.el.querySelector(sel);
  return { pane, $ };
}

/** Search `q` with `tab` chosen, and wait for the Greek's group. */
async function greekSearch(q, tab) {
  const v = mount();
  v.pane.setQuery(q, { tab });
  await until(() => v.$(".desk-stab__greek"));
  return v;
}
const notesShown = (v) => /Here πίστις is trust/.test(v.$(".desk-stab__groups, .desk-stab")?.textContent ?? "");
const switchShown = (v) => {
  const slot = v.$(".search-language > .desk-stab__notes");
  return Boolean(slot && !slot.hidden && slot.querySelector("input[data-greek-notes]"));
};

test("E283: the rule lists notes under all types and under the Greek, not under a chosen English kind", () => {
  assert.equal(greekListsNotes(null), true);
  assert.equal(greekListsNotes(""), true);
  assert.equal(greekListsNotes("all"), true);
  assert.equal(greekListsNotes("greek"), true);
  for (const kind of ["keyword", "subject", "glossary", "article", "intro"]) {
    assert.equal(greekListsNotes(kind), false, kind);
  }
});

test("E283: with the Greek chosen first, a Greek search lists the note, says so, and shows “Notebook results” beside English | Greek", async (t) => {
  if (!existsSync(new URL("../public/greek/search/", import.meta.url))) return t.skip("the Greek's data isn't on disk");
  const v = await greekSearch("πίστις", "greek");
  await until(() => notesShown(v));
  assert.ok(switchShown(v), "the checkbox shows beside the languages");
  assert.equal(v.$(".search-language .greek-notes-switch").textContent, "Notebook results");
  assert.equal(v.$(".desk-stab__tools .greek-notes-switch"), null, "not among the menus");
  await until(() => /• 1 note match$/.test(v.$(".desk-stab__status")?.textContent ?? ""));
  v.pane.destroy();
});

test("BA40: with no tab chosen, a Greek query lists the note too", async (t) => {
  if (!existsSync(new URL("../public/greek/search/", import.meta.url))) return t.skip("the Greek's data isn't on disk");
  const v = await greekSearch("πίστις", null);
  await until(() => notesShown(v));
  assert.ok(switchShown(v), "the checkbox shows");
  v.pane.destroy();
});

test("E11: unchecking Notebook results leaves the Greek alone, with the Greek chosen", async (t) => {
  if (!existsSync(new URL("../public/greek/search/", import.meta.url))) return t.skip("the Greek's data isn't on disk");
  const v = await greekSearch("πίστις", "greek");
  await until(() => notesShown(v));
  const box = v.$(".desk-stab__notes input");
  box.checked = false;
  box.dispatchEvent(new window.Event("change", { bubbles: true }));
  await until(() => !notesShown(v) && v.$(".desk-stab__greek"));
  assert.ok(switchShown(v), "the checkbox stays, unchecked, to turn them back on");
  assert.equal(v.$(".desk-stab__notes input").checked, false);
  localStorage.removeItem("lit-desk-greek-notes");
  v.pane.destroy();
});

test("E284: English | Greek, then the book menu, then “Notebook results”; the sort ends the line; Select ends the status line", () => {
  const v = mount();
  const line = v.$(".search-language");
  const kids = [...line.children];
  assert.equal(kids.length, 3);
  assert.equal(kids[0].getAttribute("role"), "radiogroup", "English | Greek first");
  assert.equal(kids[1].classList.contains("desk-stab__select--book"), true, "the book menu next");
  assert.equal(kids[2].classList.contains("desk-stab__notes"), true, "then Notebook results");
  const tools = v.$(".desk-stab__tools");
  assert.equal(tools.querySelector(".desk-stab__select--book"), null, "the book menu left the tools");
  assert.ok(tools.querySelector(".search-sort"), "the sort stays at the line's end");
  const row = v.$(".desk-stab__status-row");
  assert.ok(row, "the status has a line of its own");
  const [status, select] = row.children;
  assert.equal(status.classList.contains("desk-stab__status"), true);
  assert.equal(select.classList.contains("search-tools__select"), true, "Select at its right end, just over the results");
  assert.equal(v.$(".desk-stab__bar .search-tools__select"), null, "not on the tabs' row");
});
