// E114: the search tray (searchbar.js) driven in a browser DOM, with the Study
// Desk preview on and off. With it on, the jump's second link, the one that
// stood for Read View, opens the desk in its Reading layout at the passage,
// and Shift+Enter follows it; with it off, nothing changes. The network is a
// stub with an empty verse index and nothing else: the jump row is drawn
// before anything is fetched.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";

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
      <select class="searchbar__book"><option value="">All books</option></select>
      <select class="searchbar__mode"><option value="all">All results</option><option value="keyword">Keyword matches</option></select>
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

function preview(on) {
  if (on) document.documentElement.dataset.desk = "on";
  else delete document.documentElement.dataset.desk;
}

/** Type a query and read the answer rows the tray draws for it. */
async function jumpFor(q, desk) {
  preview(desk);
  input.value = q;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  await settle(200);
  const links = [...root.querySelectorAll("a.search-answer__link")];
  return {
    count: links.length,
    first: links[0]?.getAttribute("href") ?? null,
    href: links[1]?.getAttribute("href") ?? null,
    text: links[1]?.textContent.trim() ?? null,
    keys: root.querySelector(".searchbar__jump-keys")?.textContent.replace(/\s+/g, " ").trim() ?? null,
  };
}

test("the tray is set up", () => {
  assert.equal(root.dataset.enhanced, "true");
});

test("a box on the page itself keeps its tray on the screen and off the header, over the box where there is more room (BVJ, 2026-12-02)", async () => {
  const header = document.createElement("header");
  header.className = "site-header";
  header.getBoundingClientRect = () => ({ top: 0, bottom: 80, height: 80, left: 0, right: 1000, width: 1000, x: 0, y: 0 });
  document.body.prepend(header);
  let top = 300;
  root.getBoundingClientRect = () => ({ top, bottom: top + 44, height: 44, left: 0, right: 600, width: 600, x: 0, y: top });
  const room = () => root.style.getPropertyValue("--tray-room");
  const ask = async () => {
    input.value = "light";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await settle(20);
  };
  const shut = () => document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

  await ask();
  assert.equal(root.dataset.tray, "under");
  assert.equal(room(), `${innerHeight - 16 - 344 - 8}px`);
  // The page scrolled with it open: the same side, as tall as there is room for.
  top = 200;
  window.dispatchEvent(new window.Event("scroll"));
  assert.equal(room(), `${innerHeight - 16 - 244 - 8}px`);
  shut();
  top = innerHeight - 100;
  window.dispatchEvent(new window.Event("scroll"));
  assert.equal(root.dataset.tray, "under", "shut, it hears nothing");

  await ask();
  assert.equal(root.dataset.tray, "over");
  assert.equal(room(), `${top - 8 - 80 - 16}px`);
  shut();

  // The page's own line, which scrolls away with it, is kept clear of too.
  const line = document.createElement("div");
  line.className = "place-line";
  line.getBoundingClientRect = () => ({ top: 80, bottom: 125, height: 45, left: 0, right: 1000, width: 1000, x: 0, y: 80 });
  header.after(line);
  await ask();
  assert.equal(room(), `${top - 8 - 125 - 16}px`);
  shut();
  line.remove();
  header.remove();
});

test("a phone's box in the top row hangs its tray down to the bar at the thumb, wherever the row is, and gives its room back", async () => {
  const row = document.createElement("div");
  row.setAttribute("data-phone-find", "");
  const bar = document.createElement("nav");
  bar.setAttribute("data-phone-bar", "");
  bar.getBoundingClientRect = () => ({ top: innerHeight - 52, bottom: innerHeight, height: 52, left: 0, right: 375, width: 375, x: 0, y: innerHeight - 52 });
  const home = root.parentNode;
  const next = root.nextSibling;
  row.append(root);
  document.body.append(row, bar);
  // The app banner stands over the row until the page scrolls.
  let top = 65;
  root.getBoundingClientRect = () => ({ top, bottom: top + 44, height: 44, left: 8, right: 315, width: 307, x: 8, y: top });
  const room = () => root.style.getPropertyValue("--tray-room");

  input.value = "light";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  await settle(20);
  assert.equal(root.dataset.tray, "under", "never over: the row is at the window's top");
  assert.equal(room(), `${innerHeight - 52 - 16 - (65 + 44) - 8}px`);
  top = 4;
  window.dispatchEvent(new window.Event("scroll"));
  assert.equal(room(), `${innerHeight - 52 - 16 - (4 + 44) - 8}px`, "the banner scrolled away");

  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(root.dataset.tray, undefined);
  assert.equal(room(), "");
  home.insertBefore(root, next);
  row.remove();
  bar.remove();
});

test("the filters in force are the kit's tinted buttons, named by the menus' own words, and a press clears one", async () => {
  const mode = root.querySelector(".searchbar__mode");
  const chips = () => [...root.querySelectorAll("[data-active-filters] button")];
  mode.value = "keyword";
  mode.dispatchEvent(new Event("change", { bubbles: true }));
  await settle(20);
  assert.equal(chips().length, 1);
  assert.equal(chips()[0].className, "kit-btn kit-btn--tinted");
  assert.equal(chips()[0].textContent, "Scripture");
  assert.equal(chips()[0].getAttribute("aria-label"), "Clear filter: Scripture");
  assert.ok(chips()[0].querySelector('svg[data-icon="close"]'));
  chips()[0].click();
  await settle(20);
  assert.equal(chips().length, 0);
  assert.equal(mode.value, "all");
});

test("preview on: Go to the verse, then Study it", async () => {
  const row = await jumpFor("John 3:16", true);
  assert.equal(row.count, 2);
  assert.equal(row.first, "/john-3#v16");
  assert.equal(row.href, "/study/?place=john-3:16");
  assert.equal(row.text, "Study John 3:16");
  assert.equal(row.keys, "Enter: Go to · Shift+Enter: Study");
});

test("preview on: a range opens at its first verse, a chapter at the chapter", async () => {
  assert.equal((await jumpFor("Romans 8:16-18", true)).href, "/study/?place=romans-8:16");
  assert.equal((await jumpFor("1 Cor 13", true)).href, "/study/?place=1corinthians-13");
});

test("preview on: a book's introduction has no Study link (E123)", async () => {
  const row = await jumpFor("Matthew intro", true);
  assert.equal(row.count, 1);
  assert.equal(row.keys, null);
});

test("preview off: Go alone, with no Read View link", async () => {
  const ref = await jumpFor("John 3:16", false);
  assert.equal(ref.count, 1);
  assert.equal(ref.keys, null);
});

test("Shift+Enter follows Study, Enter the first", async () => {
  // The tray navigates by setting window.location.href; catch it here.
  const went = [];
  Object.defineProperty(window, "location", {
    configurable: true,
    value: { origin: "http://localhost", search: "", hash: "", pathname: "/", get href() { return "http://localhost/"; }, set href(v) { went.push(v); } },
  });
  try {
    await jumpFor("John 3:16", true);
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", shiftKey: true, bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  } finally {
    delete window.location;
  }
  assert.deepEqual(went, ["/study/?place=john-3:16", "/john-3#v16"]);
});
