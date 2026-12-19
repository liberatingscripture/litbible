// The Search tab's Select and its foot bar, over the verse rows (E117, SE-27,
// SE-28; rebuilt in Featherboa's Phase 9b2 as /search's own Select: a button
// at the tabs' right, a box on each row, "N chosen" and the add buttons in a
// bar at the tab's foot). Driven in a browser DOM: the verse index is the
// test's own and the store is a fake that keeps what is written.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";

const VERSES = {
  verses: {
    john: { 3: ["For God so loved the world that he gave his only child.", "Loved ones, God loved us.", "Everyone who loved is born of God."] },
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
  return reply("", false);
};
globalThis.__pagefind = { search: async () => ({ results: [] }) };

const { createSearchPane } = await import("../src/scripts/desk/search-pane.js");
const { createSheet, makeModule } = await import("../src/lib/desk-sheets.mjs");
const { takeReveal } = await import("../src/scripts/desk/sheets/sheet-reveal.js");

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
function toggle(box, on) {
  box.checked = on;
  box.dispatchEvent(new window.Event("change", { bubbles: true }));
}

/** A store over `sheets`; `writes` gets each plan written. */
function memoryStore(sheets = []) {
  const writes = [];
  return {
    writes,
    change: async (build) => {
      const plan = await build({ get: async (id) => sheets.find((s) => s.id === id) ?? null });
      writes.push(plan);
      return plan;
    },
    lastEntry: () => ({ id: "entry" }),
    byKind: async (kind) => sheets.filter((s) => s.kind === kind),
  };
}

let n = 0;
function mount({ store = memoryStore() } = {}) {
  document.documentElement.dataset.desk = "off";
  let target = null;
  const shown = [];
  const hearers = new Set();
  const pane = createSearchPane({
    paneId: `p${++n}`,
    env: {
      store,
      ctx: () => ({ client: "web/test", contentVersion: "v1" }),
      showPassage: () => "moved",
      // desk-page.js's answer: the sheet's place opened, Undo taking it back.
      showSheet: (id) => (shown.push(id), { changed: true, undoLayout: () => shown.push("undo layout") }),
      openGreekHit: () => {},
      backPlace: () => "",
    },
    getPlace: () => ({ bookKey: "john" }),
    sheets: { addTarget: () => target, onAddTarget: (fn) => (hearers.add(fn), () => hearers.delete(fn)) },
  });
  document.body.append(pane.el);
  const $ = (sel) => pane.el.querySelector(sel);
  const $$ = (sel) => [...pane.el.querySelectorAll(sel)];
  const setTarget = (t) => {
    target = t;
    for (const fn of hearers) fn();
  };
  return { pane, $, $$, store, shown, setTarget, input: $("input.desk-stab__input"), selectBtn: $(".search-tools__select") };
}
async function searched(view) {
  type(view.input, "loved");
  await until(() => view.$(".search-row__link"));
}
const boxes = ($$) => $$(".search-row__pick[data-pick]");
const passagesOf = (sheet) => sheet.modules.filter((m) => m.type === "passage").map((p) => [p.bookKey, p.chapter, p.verse]);
const said = () => until(() => document.querySelector(".desk-undo__text")?.textContent);

test("E117, SE-27: Select shows once there are rows, puts a box on every verse, and a foot bar reads “N chosen”", async () => {
  const v = mount();
  assert.equal(v.selectBtn.hidden, true, "nothing to choose before a search");
  await searched(v);
  assert.equal(v.selectBtn.hidden, false);
  assert.equal(v.selectBtn.getAttribute("aria-pressed"), "false");
  assert.equal(boxes(v.$$).length, 0, "no boxes until Select is on");
  assert.equal(v.$(".search-pickbar").hidden, true);
  click(v.selectBtn);
  assert.equal(v.selectBtn.getAttribute("aria-pressed"), "true");
  assert.ok(boxes(v.$$).length >= 3, "every verse has a box");
  assert.equal(v.$(".search-pickbar").hidden, false);
  assert.equal(v.$(".search-pickbar__count").textContent, "0 chosen");
  toggle(boxes(v.$$)[0], true);
  toggle(boxes(v.$$)[1], true);
  assert.equal(v.$(".search-pickbar__count").textContent, "2 chosen");
  assert.ok(boxes(v.$$)[0].closest("li").classList.contains("search-row--picked"));
  toggle(boxes(v.$$)[0], false);
  assert.equal(v.$(".search-pickbar__count").textContent, "1 chosen");
});

test("E117: with nothing chosen the add buttons are unavailable and a press says why", async () => {
  const v = mount();
  await searched(v);
  click(v.selectBtn);
  const add = v.$(".search-pickbar__add");
  assert.equal(add.getAttribute("aria-disabled"), "true");
  click(add);
  assert.equal(v.$(".search-pickbar__count").textContent, "Choose a result first.");
  toggle(boxes(v.$$)[0], true);
  assert.equal(add.hasAttribute("aria-disabled"), false);
});

test("Cancel ends Select and forgets the choices; a new search starts with none", async () => {
  const v = mount();
  await searched(v);
  click(v.selectBtn);
  toggle(boxes(v.$$)[0], true);
  click(v.$(".search-pickbar__cancel"));
  assert.equal(v.$(".search-pickbar").hidden, true);
  assert.equal(boxes(v.$$).length, 0);
  click(v.selectBtn);
  assert.equal(v.$(".search-pickbar__count").textContent, "0 chosen");
});

test("E117: with a Sheets pane showing a sheet, “Add to “name”” is the primary and Add to sheet… the other", async () => {
  const v = mount();
  await searched(v);
  click(v.selectBtn);
  const named = v.$(".search-pickbar__named");
  assert.equal(named.hidden, true);
  v.setTarget({ id: "s1", name: "Romans 8 study", ready: () => {} });
  assert.equal(named.hidden, false);
  assert.equal(named.textContent, "Add to “Romans 8 study”");
  assert.ok(named.classList.contains("kit-btn--filled"));
  assert.equal(v.$(".search-pickbar__add").classList.contains("kit-btn--filled"), false);
  v.setTarget(null);
  assert.equal(named.hidden, true);
  assert.ok(v.$(".search-pickbar__add").classList.contains("kit-btn--filled"));
});

test("SH8-3: the named button adds the chosen verses to that sheet in one write, and Select ends", async () => {
  const sheet = createSheet(
    { title: "Study", modules: [makeModule("text", { html: "<p>Opening</p>" })] },
    { now: "2026-11-09T12:00:00.000Z", client: "web/test", contentVersion: "v1" },
  );
  const store = memoryStore([sheet]);
  const v = mount({ store });
  await searched(v);
  v.setTarget({ id: sheet.id, name: "Study", ready: () => {} });
  click(v.selectBtn);
  toggle(boxes(v.$$)[0], true);
  toggle(boxes(v.$$)[1], true);
  click(v.$(".search-pickbar__named"));
  await until(() => store.writes.length);
  assert.equal(store.writes.length, 1, "one transaction");
  const added = passagesOf(store.writes[0].sheet);
  assert.equal(added.length, 1, "two neighboring verses are one passage");
  assert.equal(added[0][0], "john");
  assert.match(await said(), /Study/);
  assert.equal(v.selectBtn.getAttribute("aria-pressed"), "false", "Select ended");
  assert.deepEqual(v.shown, [], "a named add shows nothing");
});

test("E117, Q203: “Add to sheet…” opens a chooser whose New sheet makes a sheet and opens its place, with Undo", async () => {
  const store = memoryStore();
  const v = mount({ store });
  await searched(v);
  click(v.selectBtn);
  toggle(boxes(v.$$)[0], true);
  click(v.$(".search-pickbar__add"));
  const make = await until(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "New sheet"));
  click(make);
  await until(() => store.writes.length);
  assert.equal(passagesOf(store.writes[0].sheet).length, 1);
  assert.match(store.writes[0].sheet.title, /loved/i, "named for the search");
  const text = await said();
  // Its place is open, so the bar says only what was made (the old panes'
  // "own page" and "no room" went in Q319), with no link to where it is.
  assert.doesNotMatch(text, /own page|no room|in place of/);
  assert.deepEqual(v.shown, [store.writes[0].sheet.id], "the host was asked to show it");
  assert.ok(!document.querySelector(".desk-undo a"), "no link: the reader is at the sheet");
  assert.ok(document.querySelector(".desk-undo__undo"), "Undo is offered");
});

test("E298: an add to a kept sheet asks for the passages it put on to be brought into view, and a new sheet asks nothing", async () => {
  const sheet = createSheet(
    { title: "Study", modules: [makeModule("text", { html: "<p>Opening</p>" })] },
    { now: "2026-12-08T12:00:00.000Z", client: "web/test", contentVersion: "v1" },
  );
  const store = memoryStore([sheet]);
  const v = mount({ store });
  await searched(v);
  v.setTarget({ id: sheet.id, name: "Study", ready: () => {} });
  click(v.selectBtn);
  toggle(boxes(v.$$)[0], true);
  click(v.$(".search-pickbar__named"));
  await until(() => store.writes.length);
  await said();
  const put = store.writes[0].sheet.modules.filter((m) => m.type === "passage").map((m) => m.id);
  assert.equal(put.length, 1);
  assert.deepEqual(takeReveal(sheet.id, () => true), put, "the passage it put on, asked for by id");
  assert.equal(takeReveal(sheet.id, () => true), null, "once");

  const fresh = memoryStore();
  const w = mount({ store: fresh });
  await searched(w);
  click(w.selectBtn);
  toggle(boxes(w.$$)[0], true);
  click(w.$(".search-pickbar__add"));
  click(await until(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "New sheet")));
  await until(() => fresh.writes.length);
  assert.equal(takeReveal(fresh.writes[0].sheet.id, () => true), null, "a new sheet opens at its top, which is them");
});
