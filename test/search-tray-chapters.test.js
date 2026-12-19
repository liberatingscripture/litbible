// The search tray's chapters (searchbar.js), driven in a browser DOM: the tray
// finds them in the topics index as /search does (topicMatches; Q444), so a
// word that is only part of a topic finds its chapters there too, each once.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";

const doc = (url, book, chapter) => ({ url, book, chapter, type: "chapter", title: url });
const topics = {
  forgiveness: [doc("/luke-7", "luke", 7)],
  "forgive us our debts": [doc("/matthew-6", "matthew", 6), doc("/luke-11", "luke", 11)],
  "Father forgive them": [doc("/luke-23", "luke", 23), doc("/matthew-6", "matthew", 6)],
  "all the kingdoms of the world": [doc("/matthew-4", "matthew", 4)],
};
for (const [topic, docs] of Object.entries(topics)) for (const d of docs) d.topic = topic;

const reply = (body) => ({
  ok: body !== null,
  status: body !== null ? 200 : 404,
  json: async () => {
    if (body === null) throw new Error("404");
    return body;
  },
  text: async () => JSON.stringify(body ?? ""),
});
globalThis.fetch = async (url) => {
  const path = String(url).split("?")[0];
  if (path === "/search/verses.json") return reply({ verses: {}, vocab: [] });
  if (path === "/topics-index.json") return reply({ topics });
  return reply(null);
};
globalThis.__pagefind = { search: async () => ({ results: [] }) };

// SearchBar.astro's markup, as much of it as the tray reads.
document.body.innerHTML = `
  <div class="searchbar" data-searchbar data-open="false" data-default-mode="">
    <form class="searchbar__form" data-searchbar-form role="search">
      <div class="searchbar__input-wrap">
        <input id="site-search-input" class="searchbar__input" type="search" />
        <div class="searchbar__ghost" data-ghost hidden><span data-ghost-typed></span><span data-ghost-rest></span></div>
      </div>
    </form>
    <div class="searchbar__panel">
      <select class="searchbar__book"><option value="">All books</option><option value="luke">Luke</option></select>
      <select class="searchbar__mode"><option value="all">All results</option><option value="subject">Chapters</option></select>
      <div data-active-filters hidden></div>
      <div class="searchbar__status"></div>
      <div data-greek-line hidden></div>
      <div data-greek-offer hidden></div>
      <div class="searchbar__jump" data-jump hidden></div>
      <div data-groups></div>
      <a class="searchbar__full" href="/search">Go to full search</a>
      <button type="button" data-search-commands hidden>Notebook actions</button>
      <button type="button" class="searchbar__close">Close</button>
    </div>
  </div>`;

await import("../src/scripts/searchbar.js");
await settle(20);

const root = document.querySelector("[data-searchbar]");
const input = document.getElementById("site-search-input");
const status = () => root.querySelector(".searchbar__status").textContent;
const line = () => root.querySelector(".search-line")?.textContent ?? null;

async function type(q) {
  input.value = q;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  await settle(250);
}

async function pick(select, value) {
  const el = root.querySelector(select);
  el.value = value;
  el.dispatchEvent(new Event("change", { bubbles: true }));
  await settle(250);
}

test("the tray loads the topics as the box takes focus", async () => {
  input.dispatchEvent(new Event("focus"));
  await settle(50);
  await type("forgiveness");
  assert.match(status(), /^1 chapter • /);
  assert.match(line(), /^Luke 7 is a chapter about forgiveness\./);
});

test("a word that is only part of a topic finds its chapters, each once, as /search does", async () => {
  await type("forgive");
  assert.match(status(), /^3 chapters • /);
  assert.match(line(), /^Matthew 6 is one of 3 chapters about “forgive\.” See all 3/);
});

test("a little word finds none", async () => {
  await type("the");
  assert.match(status(), /^0 chapters • /);
  assert.equal(line(), null);
});

test("a book, and the Chapters type alone, keep to the same chapters", async () => {
  await pick(".searchbar__book", "luke");
  await type("forgive");
  assert.match(status(), /^2 chapters • /);
  await pick(".searchbar__book", "");
  await pick(".searchbar__mode", "subject");
  assert.equal(status(), "3 chapters");
  assert.deepEqual(
    [...root.querySelectorAll(".searchbar__group a")].map((a) => a.textContent.trim()),
    ["Matthew 6", "Luke 11", "Luke 23"],
  );
});
