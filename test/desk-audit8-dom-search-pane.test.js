// The Search tab (src/scripts/desk/search-pane.js) driven in a browser DOM
// (Audit 8: GF8a-3, GF8a-4, GF8a-5, GF8a-6, GF8a-11, GF8a-12, SEC8-2, SH8-3;
// E173; rewritten in Featherboa's Phase 9b2 for /search's tabs and rows). The
// tab fetches, so `fetch` is stubbed on globalThis: a file under public/ (the
// Greek's data, the topics index) is served from disk, and the verse index,
// the glossary page and Pagefind are the tests' own.
//
// Two of the search code's caches outlive a test (the verse index, the
// glossary page, once loaded), so the tests that need a FAILED load run first.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { settle, window } from "./helpers/browser-env.mjs";

// ---- the network ----

const VERSES = {
  verses: { john: { 3: ["For God so loved the world that he gave his only child."] } },
  vocab: ["god", "loved", "world", "child", "gave"],
};
const GLOSSARY = `<!doctype html><body><main>
  <article class="entry" data-entry="grace">
    <h2 id="grace">Grace</h2>
    <button class="entry-link">Copy link</button>
    <p onclick="window.__clicked = 1" onmouseover="window.__over = 1">Favor, as in <a href="/john-3#v16">John 3:16</a>, and see <a href="#faith">faith</a>
      <a href="javascript:window.__href = 1">trick</a>.</p>
    <img src="x.png" onerror="window.__img = 1">
    <script>window.__script = 1</script>
  </article>
</main></body>`;

const net = { verses: "ok", glossary: "ok" };
const reply = (body, ok = true) => ({
  ok,
  status: ok ? 200 : 404,
  text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
  json: async () => {
    if (!ok) throw new Error("404");
    return typeof body === "string" ? JSON.parse(body) : body;
  },
});
globalThis.fetch = async (url) => {
  const path = String(url).split("?")[0];
  if (path === "/search/verses.json") return net.verses === "ok" ? reply(VERSES) : reply("", false);
  if (path === "/topics-index.json") return reply({ topics: {} });
  if (path === "/glossary/") {
    if (net.glossary === "fail") throw new Error("offline");
    return reply(GLOSSARY);
  }
  const file = new URL(`../public${path}`, import.meta.url);
  if (existsSync(file)) return reply(readFileSync(file, "utf8"));
  return reply("", false);
};

const glossaryHit = {
  url: "/glossary/",
  meta: { title: "Grace" },
  locations: [3],
  anchors: [{ id: "grace", element: "h2", location: 0 }],
};
globalThis.__pagefind = {
  search: async (q) => ({ results: /grace/i.test(String(q)) ? [{ data: async () => glossaryHit }] : [] }),
};

// ---- the tab ----

const { createSearchPane } = await import("../src/scripts/desk/search-pane.js");
const { VERSES_FAILED } = await import("../src/scripts/search-core.js");

let n = 0;
const moves = [];
function mount({ desk = false, env = {} } = {}) {
  document.documentElement.dataset.desk = desk ? "on" : "off";
  moves.length = 0;
  const pane = createSearchPane({
    paneId: `t${++n}`,
    env: {
      store: null,
      ctx: () => ({ client: "web/test", contentVersion: "v1" }),
      showPassage: (passage) => (moves.push(passage), "moved"),
      showSheet: () => ({ changed: false }),
      openGreekHit: () => {},
      backPlace: () => "",
      ...env,
    },
    getPlace: () => ({ bookKey: "john" }),
  });
  document.body.append(pane.el);
  const $ = (sel) => pane.el.querySelector(sel);
  return { pane, $, input: $("input.desk-stab__input") };
}

async function until(fn, tries = 200) {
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
const statusOf = ($) => $(".desk-stab__status").textContent;
const answered = ($) => until(() => statusOf($) && statusOf($) !== "Searching…" && statusOf($));
const tab = ($, id) => $(`button.search-tab[data-tab="${id}"]`);
const greekChoice = ($) => $('.search-language [data-language="greek"]');
const isOn = (b) => b?.getAttribute("aria-selected") === "true" || b?.getAttribute("aria-pressed") === "true";

// Elements are compared by identity: a failed assert.equal on two DOM nodes
// prints the whole happy-dom object graph.
const same = (a, b, message) => assert.ok(a === b, message ?? "not the same element");

// ---- tests ----

test("GF8a-3: a verse index that fails to load is not reported as no results", async () => {
  net.verses = "fail";
  const { pane, $, input } = mount();
  type(input, "loved");
  await until(() => statusOf($).startsWith(VERSES_FAILED));
  assert.ok(!statusOf($).startsWith("No results"), "not reported as a miss");
  // Where the verses would be, a line and Try again, which searches afresh once
  // the index loads.
  const retry = await until(() => [...pane.el.querySelectorAll("button")].find((b) => b.textContent === "Try again"));
  net.verses = "ok";
  click(retry);
  await until(() => $(".search-row__link"));
  assert.ok(![...pane.el.querySelectorAll("button")].some((b) => b.textContent === "Try again"), "Try again is gone");
});

test("GF8a-3: with the index loaded, a match is counted and a miss still reads No results", async () => {
  const { $, input } = mount();
  type(input, "loved");
  await until(() => $(".search-row__link"));
  assert.equal(tab($, "keyword").querySelector(".search-tab__count").textContent, "1");
  type(input, "zzzzzzzzzzzzzzzz");
  await until(() => /^No results for/.test(statusOf($)));
});

test("GF8a-4: a query too short to search clears what the last one left", async () => {
  const { $, input } = mount();
  type(input, "loved");
  await until(() => $(".search-row__link"));
  type(input, "lo");
  assert.match(statusOf($), /Type 3 or more letters/);
  assert.equal($(".search-row"), null, "the old results are gone");
  assert.equal($(".desk-stab__note").hidden, true);
  await settle(250);
  assert.equal($(".search-row"), null, "and no search was left running");
});

test("an emptied field draws the tab's first line again; Escape and the clear button send `search`", async () => {
  const { $, input } = mount();
  assert.match($(".desk-stab__empty").textContent, /Type a word, a topic, or a reference/);
  type(input, "loved");
  await until(() => $(".search-row__link"));
  input.value = "";
  input.dispatchEvent(new window.Event("search", { bubbles: true }));
  assert.match($(".desk-stab__empty").textContent, /Type a word/);
  assert.equal(statusOf($), "");
});

test("E173: a typed “Matthew intro” offers the introduction as a new-tab link, with no second link", async () => {
  const { $, input } = mount();
  type(input, "Matthew intro");
  const row = await until(() => $(".search-answers [data-answer='go']"));
  assert.match(row.getAttribute("href"), /^\/matthew-intro\/?$/);
  assert.equal(row.getAttribute("target"), "_blank");
  assert.match(row.getAttribute("rel"), /noopener/);
  assert.match(row.getAttribute("rel"), /noreferrer/);
  assert.match(row.textContent, /^Go to Matthew/);
  assert.equal($(".search-answers [data-answer='study']"), null);
  assert.equal(moves.length, 0, "the LIT pane didn't move");
});

test("E173: Enter on “Matthew intro” opens the introduction in a new tab and says so", async () => {
  const { $, input } = mount();
  const opened = [];
  const was = window.open;
  window.open = (...args) => (opened.push(args), null);
  try {
    type(input, "Matthew intro");
    input.closest("form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
    assert.deepEqual(opened, [["/matthew-intro/", "_blank", "noopener,noreferrer"]]);
    assert.match($(".desk-stab__note").textContent, /^The Matthew introduction opened in a new tab\.$/);
    assert.equal(moves.length, 0);
  } finally {
    window.open = was;
  }
});

test("E34: Enter on a reference moves the LIT tab and says where it went", async () => {
  const { $, input } = mount();
  type(input, "John 3:16");
  input.closest("form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  assert.deepEqual(moves, [{ bookKey: "john", chapter: 3, verse: 16 }]);
  assert.match($(".desk-stab__note").textContent, /^The LIT tab moved to John 3:16\./);
});

// A failed glossary load comes before any success, since a loaded page is kept.
test("GF8a-5: a glossary entry that fails to load keeps its Back button, and focus on it", async () => {
  net.glossary = "fail";
  const { pane, $, input } = mount();
  type(input, "grace");
  await until(() => $(".search-row__link[href*='glossary']"));
  click($(".search-row__link[href*='glossary']"));
  const back = $(".desk-stab__back");
  same(document.activeElement, back, "focus starts on Back");
  await until(() => $(".desk-stab__failed"));
  assert.ok(back.isConnected, "the same Back button is still in the page");
  same(document.activeElement, back, "and still has focus");
  assert.ok($(".desk-stab__failed button"), "Try again is offered");
  net.glossary = "ok";
  click($(".desk-stab__failed button"));
  await until(() => $(".desk-stab__entry article"));
  same(document.activeElement, $(".desk-stab__back"), "the retry's own Back button has focus");
  pane.destroy();
});

async function openGrace(options) {
  const view = mount(options);
  type(view.input, "grace");
  click(await until(() => view.$(".search-row__link[href*='glossary']")));
  await until(() => view.$(".desk-stab__entry article"));
  return view;
}

test("GF8a-5: a loaded glossary entry keeps the Back button, and focus on it", async () => {
  const { $ } = await openGrace();
  const back = $(".desk-stab__back");
  assert.ok(back.isConnected);
  same(document.activeElement, back);
  assert.ok($(".desk-stab__entry-bar").contains($(".desk-stab__open")), "with Open in the glossary beside it");
  assert.equal($(".desk-stab__open").getAttribute("target"), "_blank");
});

test("GF8a-6: a passage link in an open entry says where the LIT tab went, on a line that shows", async () => {
  const { pane, $ } = await openGrace();
  assert.equal($(".desk-stab__top").hidden, true, "the tab's own note line is hidden while an entry shows");
  click($(".desk-stab__entry a[href='/john-3#v16']"));
  assert.deepEqual(moves, [{ bookKey: "john", chapter: 3, verse: 16 }]);
  const line = $(".desk-stab__entry .desk-stab__note");
  assert.equal(line.hidden, false);
  assert.equal(line.textContent, "The LIT tab moved to John 3:16.");
  const live = $("[role=status], .sr-only");
  assert.equal(live.closest(".desk-stab__top"), null, "the live region is outside the hidden part");
  // Back to the results: the line goes with the entry.
  click($(".desk-stab__back"));
  assert.equal($(".desk-stab__entry").hidden, true);
  assert.equal($(".desk-stab__top").hidden, false);
  pane.destroy();
});

test("SEC8-2: the glossary entry in the tab has no scripts, handlers, images or script addresses", async () => {
  const { $ } = await openGrace();
  const entry = $(".desk-stab__entry article");
  assert.equal(entry.querySelector("script, img, button"), null);
  for (const node of [entry, ...entry.querySelectorAll("*")]) {
    for (const name of node.getAttributeNames()) assert.ok(!/^on/i.test(name), `${node.localName} carries ${name}`);
  }
  for (const a of entry.querySelectorAll("a[href]")) assert.ok(!/^\s*javascript:/i.test(a.getAttribute("href")), "no javascript: address");
  assert.match(entry.textContent, /Favor, as in John 3:16/, "the text is all still there");
});

test("the commands window: Build a search… opens it in the Greek, and not after the tab closed (GF8a-12)", async () => {
  const { pane, $ } = mount({ desk: true });
  pane.setQuery("", { tab: "greek" });
  click(greekChoice($));
  const build = $(".desk-stab__build");
  await until(() => !build.hidden);
  click(build);
  pane.destroy(); // before the window's module has loaded
  await settle(150);
  assert.equal(document.querySelector("[data-greek-commands]"), null, "no window opened over a tab that is gone");
});

test("GF8a-12: the same click, with the tab still open, does open the commands window", async () => {
  const { pane, $ } = mount({ desk: true });
  click(greekChoice($));
  const build = $(".desk-stab__build");
  await until(() => !build.hidden);
  click(build);
  await until(() => document.querySelector("[data-greek-commands]"));
  pane.destroy(); // closes it with the tab
  await settle(20);
  assert.equal(document.querySelector("[data-greek-commands]"), null);
});

// After a failed command search, the field's "Build a search…" opens the
// window at the command the message names, as /search's link in the message
// does (Q234); once the field holds no search, it opens plain.
async function failGreekCommand() {
  const view = mount({ desk: true });
  click(greekChoice(view.$));
  const build = view.$(".desk-stab__build");
  await until(() => !build.hidden);
  type(view.input, "πίστις.genetive");
  await until(() => /Did you mean genitive\?/.test(statusOf(view.$)));
  return { ...view, build };
}

test("Q234: Build a search… after a failed command opens the window at the command it suggests", async () => {
  const { pane, build } = await failGreekCommand();
  click(build);
  const target = await until(() => document.querySelector("[data-greek-commands] .greek-cmd.is-target"));
  assert.equal(target.dataset.filter, "genitive");
  assert.equal(target.closest("details")?.open, true, "its list is open");
  pane.destroy();
  await settle(20);
});

test("Q234: an emptied field forgets the failed command, so Build a search… opens plain", async () => {
  const { pane, $, input, build } = await failGreekCommand();
  type(input, "");
  await until(() => statusOf($) === "");
  assert.equal(build.hidden, false, "still in the Greek");
  click(build);
  await until(() => document.querySelector("[data-greek-commands]"));
  assert.ok(!document.querySelector("[data-greek-commands] .greek-cmd.is-target"), "nothing marked");
  pane.destroy();
  await settle(20);
});

// ---- Select's write (the tab's `sheets` option stands in for a Sheets pane) ----

const { createSheet, makeModule } = await import("../src/lib/desk-sheets.mjs");
const { passagesFromVerses } = await import("../src/lib/desk-sheet-gather.mjs");

const boxes = ($) => [...$.querySelectorAll(".search-row__pick[data-pick]")];
function toggle(box) {
  box.checked = true;
  box.dispatchEvent(new window.Event("change", { bubbles: true }));
}

async function gatherView() {
  const held = [];
  const store = {
    change: (build) => new Promise((resolve) => held.push(async () => resolve(await build({ get: async () => null })))),
    lastEntry: () => ({ id: "entry" }),
    byKind: async () => [],
  };
  const shown = [];
  const view = mount({ env: { store, showSheet: (id) => (shown.push(id), { changed: false }) } });
  type(view.input, "loved");
  await until(() => view.$(".search-row__link"));
  click(view.$(".search-tools__select"));
  toggle(view.pane.el.querySelector(".search-row__pick"));
  click(view.$(".search-pickbar__add"));
  click(await until(() => [...document.querySelectorAll("button")].find((b) => b.textContent === "New sheet")));
  return { ...view, held, shown };
}

test("GF8a-11: a tab closed during a gather still says what it did, with Undo", async () => {
  const { pane, held, shown } = await gatherView();
  await until(() => held.length);
  pane.destroy();
  await held[0]();
  const text = await until(() => document.querySelector(".desk-undo__text")?.textContent);
  assert.match(text, /verse|passage/i);
  assert.ok(document.querySelector(".desk-undo__undo"), "Undo is offered");
  assert.deepEqual(shown, [], "no sheet is shown beside a tab that is gone");
});

test("GF8a-11: a tab that stays open asks for the sheet to be shown and offers the same Undo", async () => {
  const { held, shown } = await gatherView();
  await until(() => held.length);
  await held[0]();
  await until(() => shown.length === 1);
  assert.ok(await until(() => document.querySelector(".desk-undo__text")?.textContent));
});

/** A tab whose add target is `target`, over a store holding `sheet`; `writes` gets each plan. */
async function addView(sheet, target) {
  const writes = [];
  const store = {
    change: async (build) => {
      const plan = await build({ get: async (id) => (id === sheet.id ? sheet : null) });
      writes.push(plan);
      return plan;
    },
    lastEntry: () => ({ id: "entry" }),
    byKind: async () => [],
  };
  document.documentElement.dataset.desk = "off";
  const pane = createSearchPane({
    paneId: `t${++n}`,
    env: { store, ctx: () => ({ client: "web/test", contentVersion: "v1" }), showPassage: () => "moved", showSheet: () => null, openGreekHit: () => {}, backPlace: () => "" },
    getPlace: () => ({ bookKey: "john" }),
    sheets: { addTarget: () => target, onAddTarget: () => () => {} },
  });
  document.body.append(pane.el);
  const $ = (sel) => pane.el.querySelector(sel);
  type($("input.desk-stab__input"), "loved");
  await until(() => $(".search-row__link"));
  click($(".search-tools__select"));
  toggle($(".search-row__pick"));
  return { pane, $, writes };
}

test("SH8-3: verses added to an open sheet go after its last passage, not after its closing part", async () => {
  const [romans] = passagesFromVerses([{ bookKey: "romans", chapter: 8, verse: 1 }]).passages;
  const sheet = createSheet(
    { title: "Study", modules: [makeModule("text", { html: "<p>Opening</p>" }), makeModule("passage", romans), makeModule("text", { html: "<p>Closing</p>" })] },
    { now: "2026-11-09T12:00:00.000Z", client: "web/test", contentVersion: "v1" },
  );
  const { $, writes } = await addView(sheet, { id: sheet.id, name: "Study", ready: () => {} });
  click($(".search-pickbar__named"));
  await until(() => writes.length);
  const modules = writes[0].sheet.modules;
  assert.deepEqual(modules.map((m) => m.type), ["text", "passage", "passage", "text"]);
  assert.equal(modules[2].bookKey, "john", "John 3:16 follows Romans 8, before Closing");
});

test("GF8a-11: an add target whose ready() throws says so and leaves the buttons working", async () => {
  const sheet = createSheet({ title: "Study", modules: [] }, { now: "2026-11-09T12:00:00.000Z", client: "web/test", contentVersion: "v1" });
  const error = console.error;
  console.error = () => {};
  try {
    const { $, writes } = await addView(sheet, { id: sheet.id, name: "Study", ready: () => { throw new Error("unwritten"); } });
    const named = $(".search-pickbar__named");
    click(named);
    await until(() => /couldn’t be saved/.test($(".desk-stab__note")?.textContent ?? ""));
    assert.equal(writes.length, 0, "nothing was written");
    assert.equal(named.getAttribute("aria-disabled"), null, "the add button works again");
    assert.equal($(".search-pickbar__add").getAttribute("aria-disabled"), null, "and so does Add to sheet…");
  } finally {
    console.error = error;
  }
});

test("tab and status helpers: the tab opens on glossary when only the glossary matched", async () => {
  const { $, input } = mount();
  type(input, "grace");
  await until(() => $(".search-row__link"));
  assert.ok(isOn(tab($, "glossary")));
  assert.ok(await answered($));
  assert.equal($(".search-row__pick"), null, "no boxes without a store");
});
