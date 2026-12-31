// Study's Search tab (src/scripts/desk/search-pane.js) driven in a browser DOM
// (Featherboa's Phase 9b2): /search's tabs and rows, English or the Greek
// under the field (src/lib/search-language.mjs), "Build a search…" in the
// Greek alone, and the question and tab it keeps over a reload. `fetch` is
// stubbed: a file under public/ is served from disk, the verse index, the
// glossary page and Pagefind are the tests' own.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { settle, window } from "./helpers/browser-env.mjs";

const VERSES = {
  verses: {
    john: { 3: ["For God so loved the world that he gave his only child.", "Loved ones, God loved us."] },
    romans: { 8: ["Nothing can separate us from the love of God."] },
  },
  vocab: ["god", "loved", "world", "child", "gave", "love"],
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
  if (path === "/topics-index.json") return reply({ topics: {} });
  // The build writes this one (git-ignored), so the test carries its own.
  if (path === "/search/greek-offers.json") return reply({ format: 1, words: { pistis: "πίστις" } });
  const file = new URL(`../public${path}`, import.meta.url);
  if (existsSync(file)) return reply(readFileSync(file, "utf8"));
  return reply("", false);
};
// Pagefind finds one introduction, for "grace" alone: a row that opens a new tab.
const GRACE_INTRO = { url: "/john-intro/", meta: { title: "John" }, excerpt: "Of <mark>grace</mark> upon grace." };
globalThis.__pagefind = { search: async (q) => ({ results: /grace/i.test(String(q)) ? [{ data: async () => GRACE_INTRO }] : [] }) };

const { createSearchPane } = await import("../src/scripts/desk/search-pane.js");
const { TABS, visibleTabs } = await import("../src/lib/search-rows.mjs");

let n = 0;
const calls = { passage: [], greek: [] };
function mount({ desk = false, saved = null, onSave = null } = {}) {
  document.documentElement.dataset.desk = desk ? "on" : "off";
  calls.passage.length = 0;
  calls.greek.length = 0;
  const paneId = `t${++n}`;
  const pane = createSearchPane({
    paneId,
    env: {
      store: null,
      ctx: () => ({ client: "web/test", contentVersion: "v1" }),
      showPassage: (passage, opts) => (calls.passage.push({ passage, opts }), "moved"),
      showSheet: () => ({ changed: false }),
      openGreekHit: (hit, id) => calls.greek.push({ hit, id }),
      backPlace: () => "",
    },
    getPlace: () => ({ bookKey: "john" }),
    saved,
    onSave,
  });
  document.body.append(pane.el);
  const $ = (sel) => pane.el.querySelector(sel);
  const $$ = (sel) => [...pane.el.querySelectorAll(sel)];
  return { pane, paneId, $, $$, input: $("input.desk-stab__input") };
}
async function until(fn, tries = 300) {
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
const tabIds = ($$) => $$("button.search-tab").map((b) => b.dataset.tab);
const tab = ($, id) => $(`button.search-tab[data-tab="${id}"]`);
const isOn = (b) => ["aria-selected", "aria-pressed", "aria-checked"].some((a) => b?.getAttribute(a) === "true");
const language = ($, id) => $(`.search-language [data-language="${id}"]`);
const rowsReady = ($) => until(() => $(".search-row__link"));

test("the tabs are /search's, in its order, for the page's switches (Study's pane always has the Notebook)", async () => {
  const { $$, $ } = mount({ desk: false });
  assert.deepEqual(tabIds($$), visibleTabs({ desk: true }).map((t) => t.id));
  assert.equal($(".search-language").hidden, true, "no Greek where it isn't searched");
  assert.equal($(".desk-stab__build").hidden, true);
});

test("English or the Greek is a row under the field: two radios, the kit's, with English chosen", async () => {
  const { $, $$ } = mount({ desk: true });
  assert.equal($(".search-language").hidden, false);
  const group = $('.search-language [role="radiogroup"]');
  assert.equal(group.getAttribute("aria-label"), "Search in");
  assert.ok(group.classList.contains("kit-segments"));
  const radios = $$(".search-language [role=radio]");
  assert.deepEqual(radios.map((r) => r.textContent), ["English", "Greek"]);
  assert.deepEqual(radios.map((r) => r.getAttribute("aria-checked")), ["true", "false"]);
  assert.deepEqual(radios.map((r) => r.tabIndex), [0, -1]);
  assert.ok(radios.every((r) => r.querySelector(".kit-chosen")));
  const order = [...$(".search-bar-row").children].map((el) => ["search-language", "search-tools", "kit-tabs"].find((c) => el.classList.contains(c)));
  assert.deepEqual(order, ["search-language", "search-tools", "kit-tabs"], "the menus are on its line, and the tabs over their results");
});

test("a search draws tabs with counts and opens on Scripture", async () => {
  const { $, $$, input } = mount();
  type(input, "loved");
  await rowsReady($);
  assert.ok(isOn(tab($, "keyword")));
  assert.match(tab($, "keyword").querySelector(".search-tab__count").textContent, /^\d+$/);
  assert.ok($$(".search-row").length >= 1);
  assert.ok(TABS.length >= 5);
});

test("a row's press moves the LIT tab beside this pane", async () => {
  const { $, input, paneId } = mount();
  type(input, "loved");
  const link = await rowsReady($);
  click(link);
  assert.equal(calls.passage.length, 1);
  assert.equal(calls.passage[0].passage.bookKey, "john");
  assert.equal(calls.passage[0].opts.beside, paneId);
});

test("a row that opens a new tab says so on its title's line, before its excerpt (E173, E71)", async () => {
  const { $, input } = mount();
  type(input, "grace");
  const link = await until(() => $('.search-row__link[href^="/john-intro"]'));
  assert.ok(isOn(tab($, "intro")), "it opens on the first tab with results");
  assert.equal(link.target, "_blank");
  // Study's own mark, which the kit's new-tab rule leaves alone; the kit's,
  // drawn after the link, would follow the excerpt onto a line of its own.
  assert.deepEqual([...link.children].map((c) => c.className), ["search-row__title", "desk-newtab", "sr-only", "search-row__excerpt"]);
  assert.equal(link.querySelector(".sr-only").textContent, " (opens in a new tab)");
  assert.equal(link.querySelector(".desk-newtab").getAttribute("aria-hidden"), "true");
});

test("Build a search… shows in the Greek alone, and English goes back to the tab it was on", async () => {
  const { $, input } = mount({ desk: true });
  const build = $(".desk-stab__build");
  const tabsEl = $(".kit-tabs");
  assert.equal(build.hidden, true, "hidden on a fresh tab");
  type(input, "loved");
  await rowsReady($);
  assert.equal(build.hidden, true, "hidden on Scripture");
  click(tab($, "subject"));
  await until(() => isOn(tab($, "subject")));
  click(language($, "greek"));
  await until(() => !build.hidden);
  assert.equal(build.textContent, "Build a search…");
  assert.ok(isOn(language($, "greek")));
  assert.equal(tabsEl.hidden, true, "the Greek has no tabs");
  assert.equal(tabsEl.children.length, 0);
  const groups = $(".desk-stab__groups");
  assert.equal(groups.getAttribute("role"), "group");
  assert.equal(groups.getAttribute("aria-labelledby"), language($, "greek").id);
  click(language($, "english"));
  await until(() => build.hidden);
  await until(() => isOn(tab($, "subject")));
  assert.equal(tabsEl.hidden, false);
  assert.equal(groups.getAttribute("role"), "tabpanel");
  assert.equal(groups.getAttribute("aria-labelledby"), tab($, "subject").id);
});

test("the row's arrows choose as they move, and a click on the one chosen does nothing", async () => {
  const heard = [];
  const { $, $$ } = mount({ desk: true, onSave: (s) => heard.push(s) });
  const [english, greek] = $$(".search-language [role=radio]");
  click(english);
  assert.equal(heard.length, 0);
  english.focus();
  english.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
  assert.equal(document.activeElement === greek, true);
  assert.ok(isOn(greek));
  assert.deepEqual([english.tabIndex, greek.tabIndex], [-1, 0]);
  assert.equal(heard.at(-1)?.tab, "greek");
  greek.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
  assert.equal(document.activeElement === english, true, "and round again");
  assert.ok(isOn(english));
});

test("a word that is also a Greek one offers the Greek under the status, as /search does, and its button turns the search to the Greek", async () => {
  const { $, input } = mount({ desk: true });
  type(input, "pistis");
  const offer = await until(() => {
    const el = $(".desk-stab__offer");
    return el && !el.hidden ? el : null;
  });
  assert.equal(offer.textContent, "“pistis” is also a Greek word (πίστις). Search the Greek");
  click(offer.querySelector("button"));
  await until(() => isOn(language($, "greek")) && $(".desk-stab__offer").hidden);
  assert.equal($(".desk-stab__offer").hidden, true, "the Greek's own results need no offer");
  type(input, "");
  await settle(50);
  assert.equal($(".desk-stab__offer").hidden, true);
});

test("a Greek query turns the search to the Greek, and English clears it (E284)", async () => {
  const { $, input } = mount({ desk: true });
  type(input, "πίστις");
  await until(() => isOn(language($, "greek")) && language($, "english").hasAttribute("aria-describedby"));
  const english = language($, "english");
  assert.equal(english.hasAttribute("aria-disabled"), false, "never unavailable");
  const reason = document.getElementById(english.getAttribute("aria-describedby"));
  assert.match(reason.textContent, /^Choosing English clears the search/);
  assert.equal(reason.hidden, true, "said to a screen reader, never shown");
  click(english);
  await until(() => isOn(language($, "english")));
  assert.equal(input.value, "", "the field is cleared");
  assert.equal(document.activeElement === input, true, "and the reader types again there");
  assert.equal(english.hasAttribute("aria-describedby"), false);
  assert.equal($(".desk-stab__tabs, .search-tabs").hidden, false, "the tabs are back");
});

test("a Greek word's count is said once, in the status line under the tabs, in /search's words with the word set as Greek (Q239)", async () => {
  const { $, $$, input } = mount({ desk: true });
  type(input, "πίστις");
  await until(() => $(".desk-stab__greek .search-row__link"));
  const status = $(".desk-stab__status");
  assert.match(status.textContent.normalize("NFC"), /^\d+ Greek occurrences? of πίστις$/);
  const word = status.querySelector('span[lang="grc"]');
  assert.equal(word?.textContent.normalize("NFC"), "πίστις", "the word is set as Greek");
  const twice = $$(".desk-stab__groups p, .desk-stab__greek p").filter((p) => /Greek occurrences? of/.test(p.textContent) && !p.classList.contains("desk-stab__status"));
  assert.equal(twice.length, 0, "no readback says it again over the rows");
  await settle(30);
  const heard = $$('[role="status"]').find((p) => p !== status && /Greek occurrences? of/.test(p.textContent));
  assert.ok(heard?.querySelector('span[lang="grc"]'), "and heard the same, the word as Greek");
});

test("saved fills the field, chooses the tab, and runs; onSave hears a new question and tab", async () => {
  const heard = [];
  const { $, input } = mount({ desk: true, saved: { q: "loved", tab: "subject" }, onSave: (s) => heard.push(s) });
  assert.equal(input.value, "loved");
  await until(() => isOn(tab($, "subject")));
  await settle(50);
  assert.equal(heard.length, 0, "a reload re-emits nothing");
  type(input, "world");
  await until(() => heard.length);
  assert.deepEqual(heard.at(-1), { q: "world", tab: "subject" });
  click(tab($, "keyword"));
  await until(() => heard.at(-1)?.tab === "keyword");
  type(input, "");
  await until(() => heard.at(-1)?.q === "");
});

test("a saved tab the page doesn't show is ignored", async () => {
  const { input, $ } = mount({ desk: false, saved: { q: "loved", tab: "greek" } });
  assert.equal(input.value, "loved");
  await rowsReady($);
  assert.ok(!isOn(language($, "greek")));
});

test("the Greek is kept over a reload, as a tab is", async () => {
  const { $ } = mount({ desk: true, saved: { q: "loved", tab: "greek" } });
  await until(() => isOn(language($, "greek")));
  assert.equal($(".desk-stab__build").hidden, false);
});

test("setQuery with tab: greek turns the search to the Greek", async () => {
  const { pane, $, input } = mount({ desk: true });
  pane.setQuery("λόγος", { tab: "greek", exact: false });
  assert.equal(input.value, "λόγος");
  await until(() => isOn(language($, "greek")));
  assert.equal($(".desk-stab__build").hidden, false);
});
