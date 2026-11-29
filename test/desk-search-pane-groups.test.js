// The Search tab's other Select kinds (E166; BVJ, 2026-11-19: "full parity
// with the search page"; rebuilt in Featherboa's Phase 9b2): the chapters
// about a topic, each going whole, and the Greek's verses, each tab with its
// own checks. Driven in a browser DOM: the verse index and the topics index
// are the test's own, the Greek's data is served from public/ on disk
// (committed), and the store is a fake that keeps what is written.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { settle, window } from "./helpers/browser-env.mjs";

const VERSES = {
  verses: { matthew: { 6: ["Forgiveness is asked for here."] } },
  vocab: ["forgiveness", "asked"],
};
const scripture = (book, chapter, label = "Forgiveness") => ({ url: `/${book}-${chapter}`, title: "", type: "scripture", book, chapter, topicLabel: label });
const TOPICS = {
  topics: {
    forgiveness: [
      scripture("matthew", 18),
      scripture("luke", 15),
      { url: "/matthew-intro", title: "Matthew introduction", type: "intro", book: "matthew", topicLabel: "Forgiveness" },
    ],
  },
};
const reply = (body, ok = true) => ({
  ok,
  status: ok ? 200 : 404,
  text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
  json: async () => (typeof body === "string" ? JSON.parse(body) : body),
});
globalThis.fetch = async (url) => {
  const path = String(url).split("?")[0];
  if (path === "/search/verses.json") return reply(VERSES);
  if (path === "/topics-index.json") return reply(TOPICS);
  if (path.startsWith("/greek/")) {
    const file = new URL(`../public${path}`, import.meta.url);
    if (existsSync(file)) return reply(readFileSync(file, "utf8"));
  }
  return reply("", false);
};
globalThis.__pagefind = { search: async () => ({ results: [] }) };

const { createSearchPane } = await import("../src/scripts/desk/search-pane.js");

async function until(fn, tries = 400) {
  for (let i = 0; i < tries; i++) {
    const v = fn();
    if (v) return v;
    await settle(10);
  }
  throw new Error("timed out");
}
const click = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
function type(input, text) {
  input.value = text;
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
}
function toggle(box, on) {
  box.checked = on;
  box.dispatchEvent(new window.Event("change", { bubbles: true }));
}
function memoryStore() {
  const writes = [];
  return {
    writes,
    change: async (build) => {
      const plan = await build({ get: async () => null });
      writes.push(plan);
      return plan;
    },
    lastEntry: () => ({ id: "entry" }),
    byKind: async () => [],
  };
}

let n = 0;
function mount({ desk = false } = {}) {
  document.documentElement.dataset.desk = desk ? "on" : "off";
  const store = memoryStore();
  const pane = createSearchPane({
    paneId: `g${++n}`,
    env: {
      store,
      ctx: () => ({ client: "web/test", contentVersion: "v1" }),
      showPassage: () => "moved",
      showSheet: () => ({ outcome: "none", reason: "page" }),
      openGreekHit: () => {},
      backPlace: () => "",
    },
    getPlace: () => ({ bookKey: "john" }),
    sheets: { addTarget: () => null, onAddTarget: () => () => {} },
  });
  document.body.append(pane.el);
  const $ = (sel) => pane.el.querySelector(sel);
  const $$ = (sel) => [...pane.el.querySelectorAll(sel)];
  return { pane, $, $$, store, input: $("input.desk-stab__input") };
}
const tab = ($, id) => $(`button.search-tab[data-tab="${id}"]`);
const isOn = (b) => b?.getAttribute("aria-selected") === "true" || b?.getAttribute("aria-pressed") === "true";
const said = () => until(() => document.querySelector(".desk-undo__text")?.textContent);

test("E166: the chapters about a topic are rows with a box each, as /search's, and go whole", async () => {
  const v = mount();
  type(v.input, "forgiveness");
  await until(() => v.$(".search-row"));
  click(tab(v.$, "subject"));
  await until(() => isOn(tab(v.$, "subject")) && v.$$(".search-row__pick").length === 0 && v.$(".search-row"));
  click(v.$(".search-tools__select"));
  const boxes = v.$$(".search-row__pick[data-pick]");
  assert.deepEqual(boxes.map((b) => b.dataset.pick).sort(), ["luke 15", "matthew 18"], "a chapter's key names no verse, and the introduction has no box");
  toggle(boxes[0], true);
  toggle(boxes[1], true);
  assert.equal(v.$(".search-pickbar__count").textContent, "2 chosen");
  click(v.$(".search-pickbar__add"));
  click(await until(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "New sheet")));
  await until(() => v.store.writes.length);
  const sheet = v.store.writes[0].sheet;
  const passages = sheet.modules.filter((m) => m.type === "passage");
  assert.equal(passages.length, 2);
  assert.ok(passages.every((p) => p.verse === 1 && p.endVerse > 1), "each chapter whole, to its last verse");
  assert.match(sheet.title, /forgiveness/i, "named for the topic");
  await said();
});

test("E166: the checks of one tab are not the checks of another, and a new question forgets them", async () => {
  const v = mount();
  type(v.input, "forgiveness");
  await until(() => v.$(".search-row"));
  click(v.$(".search-tools__select"));
  toggle(v.$$(".search-row__pick[data-pick]")[0], true);
  assert.equal(v.$(".search-pickbar__count").textContent, "1 chosen");
  click(tab(v.$, "subject"));
  await until(() => isOn(tab(v.$, "subject")));
  assert.equal(v.$(".search-pickbar__count").textContent, "0 chosen", "the Scripture tab's check is its own");
  type(v.input, "");
  await settle(50);
  type(v.input, "forgiveness");
  await until(() => v.$(".search-row"));
  assert.equal(v.$(".search-pickbar").hidden, false, "Select stays on");
  assert.equal(v.$(".search-pickbar__count").textContent, "0 chosen", "a new search starts with none");
});

test("E166, E167: the Greek's verses have a box per row, one check per verse, and a sheet named for the word", async (t) => {
  if (!existsSync(new URL("../public/greek/search/", import.meta.url))) return t.skip("the Greek's data isn't on disk");
  const v = mount({ desk: true });
  v.pane.setQuery("θεός", { tab: "greek" });
  await until(() => v.$(".search-row--greek"), 800);
  click(v.$(".search-tools__select"));
  const boxes = await until(() => {
    const found = v.$$(".search-row--greek .search-row__pick[data-pick]");
    return found.length ? found : null;
  });
  assert.ok(boxes.length > 0, "a box on each Greek row");
  toggle(boxes[0], true);
  assert.equal(v.$(".search-pickbar__count").textContent, "1 chosen");
  click(v.$(".search-pickbar__add"));
  click(await until(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "New sheet")));
  await until(() => v.store.writes.length);
  assert.match(v.store.writes[0].sheet.title, /θεός/);
  await said();
});
