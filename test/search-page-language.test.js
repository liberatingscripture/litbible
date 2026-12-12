// /search in English or in the Greek (src/lib/search-language.mjs): with Study
// on, the two are a row under the field, and the Greek, whose results are of
// one kind, has no tabs. A query that can only be Greek (Greek letters, a
// Strong's number, or a search command) is searched in the Greek alone, so
// the row turns to the Greek, and pressing "English" clears the field and goes
// back to English (queue Q77; E284, BVJ 2026-12-08). The book menu follows the
// row (E284). An English query with the Greek chosen is not
// one: the reader can go back, to the tab the English search was on. Driven in
// a browser DOM through the real page script, over fake-indexeddb, with a
// network stub that has nothing to find (so the Greek search itself fails; the
// row is drawn first).

import { test } from "node:test";
import assert from "node:assert/strict";
import { IDBFactory } from "fake-indexeddb";
import { settle, window } from "./helpers/browser-env.mjs";
import { SEARCH_PAGE_HTML } from "./helpers/search-page-dom.mjs";

// An open channel keeps node alive; nothing here closes one.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref();
  }
};
globalThis.indexedDB = new IDBFactory();

const reply = (body) => ({
  ok: body !== null,
  status: body !== null ? 200 : 404,
  json: async () => {
    if (body === null) throw new Error("404");
    return body;
  },
  text: async () => JSON.stringify(body ?? ""),
});
globalThis.fetch = async (url) =>
  reply(String(url).split("?")[0] === "/search/verses.json" ? { verses: {}, vocab: [] } : null);
globalThis.__pagefind = { search: async () => ({ results: [] }) };
console.warn = () => {};
console.error = () => {};

window.happyDOM.setURL("http://localhost/search/");
document.documentElement.dataset.desk = "on";
document.body.innerHTML = SEARCH_PAGE_HTML;

await import("../src/scripts/search.js");

const input = document.getElementById("site-search-input");
const reason = document.getElementById("search-language-reason");
const tab = (id) => document.getElementById(`tab-${id}`);
const tabs = document.getElementById("search-tabs");
const language = (id) => document.getElementById(`search-language-${id}`);
const chosen = (id) => language(id).getAttribute("aria-checked") === "true";
const REASON = "Choosing English clears the search: Greek letters, Strong’s numbers, and search commands are searched in the Greek only.";

async function until(fn, tries = 300) {
  for (let i = 0; i < tries; i++) {
    const v = fn();
    if (v) return v;
    await settle(10);
  }
  throw new Error("timed out waiting for the page");
}

function type(text) {
  input.value = text;
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

const click = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
const mode = () => new URL(window.location.href).searchParams.get("mode");
const off = (id) => language(id).getAttribute("aria-disabled") === "true";
const inEnglish = () => chosen("english") && Boolean(tab("keyword")) && !tabs.hidden;

test("the row of two is under the field, in English, with the tabs below it", async () => {
  assert.equal(document.querySelector("#search-language [data-search-language]") !== null, true);
  assert.equal(document.getElementById("search-language").hidden, false);
  assert.equal(document.querySelector("[data-search-language]").hidden, false);
  type("light");
  await until(inEnglish);
  assert.equal(off("english") || off("greek"), false);
  assert.equal(tab("greek"), null, "the Greek is no tab");
  const order = [...document.getElementById("search-bar-row").children].map((el) => el.id);
  assert.deepEqual(order, ["search-language", "search-tools", "search-tabs"], "the sort is on its line, and the tabs over their results");
  const line = document.getElementById("search-language");
  const book = document.getElementById("searchbar-book");
  assert.equal(line.contains(book), true, "the book menu is on the row's line (E284)");
  assert.equal(
    Boolean(line.querySelector("[data-search-language]").compareDocumentPosition(book) & window.Node.DOCUMENT_POSITION_FOLLOWING),
    true,
    "after English | Greek",
  );
  assert.equal(document.getElementById("search-tools").contains(book), false);
});

for (const [query, kind] of [
  ["πίστις", "Greek letters"],
  ["G4102", "a Strong’s number"],
  ["*.aor.impv", "a search command"],
]) {
  test(`${kind} turns the search to the Greek, and English clears it`, async () => {
    type("light");
    await until(inEnglish);
    type(query);
    await until(() => chosen("greek") && language("english").getAttribute("aria-describedby") === "search-language-reason");
    assert.equal(off("english") || off("greek"), false, "neither is unavailable");
    assert.equal(tabs.hidden, true);
    assert.equal(tabs.children.length, 0, "the Greek has no tabs");
    assert.equal(reason.hidden, true, "never shown");
    assert.equal(reason.textContent, REASON);
    click(language("english"));
    await until(() => chosen("english") && !tabs.hidden);
    assert.equal(input.value, "", "the field is cleared");
    assert.equal(document.activeElement === input, true, "and the reader types again there");
    assert.notEqual(mode(), "greek");
    assert.equal(language("english").hasAttribute("aria-describedby"), false);
  });
}

test("an English query after a Greek one gives the tabs back, and the description goes", async () => {
  type("πίστις");
  await until(() => chosen("greek"));
  type("light");
  await until(inEnglish);
  assert.equal(language("english").hasAttribute("aria-describedby"), false);
  assert.equal(reason.textContent, "");
});

test("the reader can choose the Greek for an English query, and go back to the tab it was on", async () => {
  type("faith");
  await until(inEnglish);
  click(tab("subject"));
  await until(() => mode() === "subject");
  click(language("greek"));
  await until(() => mode() === "greek" && chosen("greek"));
  await settle(250);
  assert.equal(off("english"), false, "an English query with the Greek chosen can go back");
  assert.equal(reason.hidden, true);
  assert.equal(tabs.hidden, true);
  click(language("english"));
  await until(() => inEnglish() && tab("subject")?.getAttribute("aria-selected") === "true");
  assert.equal(mode(), "subject");
});

test("Back from the Greek searches the English again", async () => {
  click(language("greek"));
  await until(() => mode() === "greek" && chosen("greek"));
  await settle(250);
  window.history.replaceState({}, "", "/search/?q=faith&mode=subject");
  window.dispatchEvent(new window.Event("popstate"));
  await until(() => inEnglish() && tab("subject")?.getAttribute("aria-selected") === "true");
});
