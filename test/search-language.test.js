// test/search-language.test.js
//
// English or the Greek: the row that says which a search is in
// (src/lib/search-language.mjs; BVJ, 2026-12-01), in the search box and in
// Study's Search tab alike.

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { window } from "./helpers/browser-env.mjs";

const { GREEK_ONLY_REASON, LANGUAGES, SEARCH_IN, languageSwitch } = await import("../src/lib/search-language.mjs");
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

function row() {
  const group = document.createElement("div");
  group.setAttribute("role", "radiogroup");
  for (const { id, label } of LANGUAGES) {
    const radio = document.createElement("button");
    radio.type = "button";
    radio.setAttribute("role", "radio");
    radio.dataset.language = id;
    radio.textContent = label;
    group.append(radio);
  }
  const reason = document.createElement("p");
  reason.id = "why";
  reason.hidden = true;
  document.body.append(group, reason);
  const picked = [];
  const how = [];
  const language = languageSwitch(group, {
    onPick: (id, { clear }) => {
      picked.push(id);
      how.push(clear);
    },
    reasonEl: reason,
  });
  const [english, greek] = group.children;
  return { group, reason, picked, how, language, english, greek };
}
const checked = (el) => el.getAttribute("aria-checked");
const key = (el, name, init = {}) => el.dispatchEvent(new window.KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...init }));

test("the two, in their order, and what the row is called", () => {
  assert.deepEqual(LANGUAGES.map((l) => l.label), ["English", "Greek"]);
  assert.equal(SEARCH_IN, "Search in");
});

test("set draws the one chosen, with the row's one stop on it", () => {
  const { language, english, greek, reason } = row();
  language.set({ greek: false });
  assert.deepEqual([checked(english), checked(greek)], ["true", "false"]);
  assert.deepEqual([english.tabIndex, greek.tabIndex], [0, -1]);
  language.set({ greek: true });
  assert.deepEqual([checked(english), checked(greek)], ["false", "true"]);
  assert.deepEqual([english.tabIndex, greek.tabIndex], [-1, 0]);
  assert.equal(reason.hidden, true);
});

test("a press tells the choice, and the row waits to be told what is searched", () => {
  const { language, english, greek, picked } = row();
  language.set({ greek: false });
  english.click();
  assert.deepEqual(picked, [], "the one chosen is no choice");
  greek.click();
  assert.deepEqual(picked, ["greek"]);
  assert.equal(checked(greek), "false");
});

test("the arrows, Home, and End choose as they move, and a shortcut's keys don't", () => {
  const { language, english, greek, picked } = row();
  language.set({ greek: false });
  english.focus();
  key(english, "ArrowRight", { altKey: true });
  key(english, "a");
  assert.deepEqual(picked, []);
  key(english, "ArrowRight");
  assert.equal(document.activeElement === greek, true);
  assert.deepEqual(picked, ["greek"]);
  language.set({ greek: true });
  assert.equal(greek.tabIndex, 0, "the stop stays where focus is");
  key(greek, "Home");
  assert.deepEqual(picked, ["greek", "english"]);
  language.set({ greek: false });
  key(english, "ArrowLeft");
  assert.deepEqual(picked, ["greek", "english", "greek"], "round from the first to the last");
});

test("a query that can only be Greek: English is a choice that clears it, said to a screen reader, pressed only on purpose (E284)", () => {
  const { language, english, greek, reason, picked, how } = row();
  language.set({ greek: true, greekOnly: true });
  assert.equal(english.hasAttribute("aria-disabled"), false, "never unavailable");
  assert.equal(english.getAttribute("aria-describedby"), "why");
  assert.equal(greek.hasAttribute("aria-describedby"), false);
  assert.equal(reason.textContent, GREEK_ONLY_REASON);
  assert.match(reason.textContent, /^Choosing English clears the search/);
  assert.equal(reason.hidden, true, "words for a screen reader, never a line on the page");
  // An arrow only moves to it: clearing the field is a press.
  greek.focus();
  key(greek, "ArrowLeft");
  assert.equal(document.activeElement === english, true);
  assert.deepEqual(picked, []);
  english.click();
  assert.deepEqual(picked, ["english"]);
  assert.deepEqual(how, [true], "the caller is asked to clear the field");
  // An English query with the Greek chosen goes back without clearing.
  language.set({ greek: true });
  assert.equal(english.hasAttribute("aria-describedby"), false);
  assert.equal(reason.textContent, "");
  english.click();
  assert.deepEqual(how, [true, false]);
  language.set({ greek: false });
  key(english, "ArrowRight");
  assert.deepEqual(picked, ["english", "english", "greek"], "and the arrows choose as ever");
});

test("no page offers the Greek by anything but the row: no tab, and no line of the type's menu", () => {
  const bar = read("src/components/SearchBar.astro");
  assert.match(bar, /data-search-language hidden/, "hidden until the script finds the Greek is searched");
  assert.doesNotMatch(bar, /<option value="greek"/);
  const core = read("src/scripts/search-core.js");
  assert.match(core, /opt\.hidden = true/, "the menu holds the Greek's value without listing it");
  assert.doesNotMatch(read("src/lib/search-rows.mjs"), /id: "greek"/);
});
