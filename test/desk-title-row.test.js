// test/desk-title-row.test.js
//
// Study's title row (src/scripts/desk/title-row.js; Featherboa's Phase 9c,
// SITE-FEATHERBOA.md, "The Study Desk" and "The line under the header";
// HD-17, HD-19, HD-20, SD-05, SD-07, ST-06), driven in a browser DOM: the
// place line's own classes, "Fold sidebar" at its left (pressed while
// folded, its words unchanged), the line ("Study / Scripture," a part that is
// a link, a part that is a menu, the last part the page's own), the pane
// count at its right, and Full screen's states over a stand-in for the
// Fullscreen API (absent without it, its words for a full screen it entered,
// a refusal naming the browser's own key). The row inside the page is
// test/desk-study-page-dom.test.js's.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { settle, resetDom, window } from "./helpers/browser-env.mjs";

const { createTitleRow, fullScreenKey } = await import("../src/scripts/desk/title-row.js");

/** A document's Fullscreen API, as much as the row asks of it. */
function fakeDoc({ enabled = true, refuse = false } = {}) {
  const doc = new window.EventTarget();
  doc.fullscreenEnabled = enabled;
  doc.fullscreenElement = null;
  doc.asked = 0;
  doc.exited = 0;
  const change = () => doc.dispatchEvent(new window.Event("fullscreenchange"));
  doc.documentElement = {
    requestFullscreen() {
      doc.asked++;
      if (refuse) return Promise.reject(new TypeError("Permissions check failed"));
      doc.fullscreenElement = doc.documentElement;
      change();
      return Promise.resolve();
    },
  };
  doc.exitFullscreen = () => {
    doc.exited++;
    doc.fullscreenElement = null;
    change();
    return Promise.resolve();
  };
  return doc;
}

/** The line's words as they are drawn, the separators left out. */
const words = (row) => [...row.el.querySelectorAll(".place-line__trail > :not(.sr-only, .place-line__sep)")].map((n) => n.textContent);

test("the row is the place line: Fold sidebar at its left, the line, then the count and Full screen at its right", () => {
  resetDom("http://localhost/study/");
  const count = { el: document.createElement("div") };
  count.el.className = "desk-count";
  const row = createTitleRow({ count, doc: fakeDoc() });
  document.body.append(row.el);
  assert.ok(row.el.classList.contains("place-line") && row.el.classList.contains("desk-titlerow"));
  assert.equal(row.el.dataset.tour, "title-row");
  const inner = row.el.firstElementChild;
  assert.ok(inner.classList.contains("place-line__inner"));
  assert.deepEqual([...inner.children].map((c) => c.classList[c.classList.length - 1]), ["desk-titlerow__fold", "place-line__trail", "place-line__commands"]);
  assert.ok(inner.firstElementChild === row.foldButton);
  const commands = inner.querySelector(".place-line__commands");
  assert.ok(commands.firstElementChild === count.el, "the pane count first at its right");
  assert.ok(commands.lastElementChild === row.fullButton, "then Full screen");
  // The line: "Study / Scripture," the page's own marked, the separator a mark only.
  assert.deepEqual(words(row), ["Study", "Scripture"]);
  const trail = row.el.querySelector(".place-line__trail");
  assert.equal(trail.tagName, "P", "words beside the page's heading, not a heading");
  assert.equal(trail.querySelector('[aria-current="page"]').textContent, "Scripture");
  const sep = trail.querySelector(".place-line__sep");
  assert.equal(sep.textContent, "/");
  assert.equal(sep.getAttribute("aria-hidden"), "true");
  assert.equal(sep.previousElementSibling.className, "sr-only");
  assert.equal(sep.previousElementSibling.textContent, ", ", "a screen reader hears “Study, Scripture”");
  assert.equal(trail.querySelector(".place-line__place").textContent, "Study");
  assert.equal(trail.querySelector(".place-line__place").hasAttribute("aria-current"), false);
  row.destroy();
  assert.equal(row.el.isConnected, false);
});

test("setLine: a part with an address links, a part with a menu is the kit's plain button with the down icon, and the last part is the page's own", () => {
  resetDom("http://localhost/study/");
  const row = createTitleRow({ doc: fakeDoc({ enabled: false }) });
  document.body.append(row.el);
  assert.equal(row.el.querySelector(".place-line__commands").children.length, 0, "no count given, no Full screen to offer");

  row.setLine([{ text: "Sheets", href: "/sheets/" }, { text: "Advent 2 handout" }]);
  assert.deepEqual(words(row), ["Study", "Sheets", "Advent 2 handout"]);
  const link = row.el.querySelector("a.place-line__page");
  assert.equal(link.textContent, "Sheets");
  assert.equal(link.getAttribute("href"), "/sheets/");
  assert.equal(row.el.querySelector('[aria-current="page"]').textContent, "Advent 2 handout");
  assert.equal(row.el.querySelectorAll(".place-line__sep").length, 2);

  // The page's own part never links to itself.
  row.setLine([{ text: "Notebook", href: "/study/?notebook" }]);
  assert.equal(row.el.querySelector(".place-line__trail a"), null);
  assert.equal(row.el.querySelector('[aria-current="page"]').textContent, "Notebook");

  let wired = null;
  row.setLine([{ text: "Sheets", menu: (b) => (wired = b) }, { text: "Advent 2 handout" }]);
  const pick = row.el.querySelector(".place-line__pick");
  assert.ok(wired === pick, "the part's menu is handed its button to wire");
  assert.equal(pick.tagName, "BUTTON");
  assert.equal(pick.type, "button");
  assert.ok(pick.classList.contains("kit-btn") && pick.classList.contains("kit-btn--plain"));
  assert.equal(pick.getAttribute("aria-haspopup"), "menu");
  assert.equal(pick.getAttribute("aria-expanded"), "false");
  assert.equal(pick.textContent, "Sheets");
  assert.ok(pick.querySelector("svg"), "the down icon");
  assert.deepEqual(words(row), ["Study", "Sheets", "Advent 2 handout"]);
  row.destroy();
});

test("Fold sidebar: pressed while the sidebar is folded, its words unchanged, and it asks for the other state", () => {
  resetDom("http://localhost/study/");
  const asks = [];
  const row = createTitleRow({ folded: true, onFold: (f) => asks.push(f), doc: fakeDoc() });
  document.body.append(row.el);
  const fold = row.foldButton;
  assert.equal(fold.type, "button");
  assert.equal(fold.dataset.tour, "fold");
  assert.equal(fold.getAttribute("aria-controls"), "deskSidebar");
  assert.equal(fold.textContent, "Fold sidebar");
  assert.ok(fold.querySelector("svg"), "its icon beside its words");
  assert.equal(fold.getAttribute("aria-pressed"), "true", "folded from the start");
  fold.click();
  assert.deepEqual(asks, [false], "pressed again, it asks to open");
  assert.equal(fold.getAttribute("aria-pressed"), "true", "the page answers, not the button");
  row.setFolded(false);
  assert.equal(fold.getAttribute("aria-pressed"), "false");
  fold.click();
  assert.deepEqual(asks, [false, true]);
  row.setFolded(true);
  assert.equal(fold.textContent, "Fold sidebar", "its words don't change; its pressed state says it");
  row.destroy();
});

test("Full screen: the whole page, “Exit full screen” for a full screen it entered, and back", async () => {
  resetDom("http://localhost/study/");
  const doc = fakeDoc();
  const row = createTitleRow({ doc });
  document.body.append(row.el);
  const full = row.fullButton;
  assert.ok(full && full.classList.contains("desk-titlerow__full"));
  assert.equal(full.dataset.tour, "full-screen");
  assert.equal(full.textContent, "Full screen", "no key in its words: a refusal names it");
  full.click();
  assert.equal(doc.asked, 1);
  assert.equal(full.textContent, "Exit full screen");
  full.click();
  assert.equal(doc.exited, 1);
  assert.equal(doc.asked, 1, "a second press leaves full screen rather than asking again");
  assert.equal(full.textContent, "Full screen");
  // Left by the browser's own Escape: the words follow the change.
  full.click();
  doc.fullscreenElement = null;
  doc.dispatchEvent(new window.Event("fullscreenchange"));
  assert.equal(full.textContent, "Full screen");
  row.destroy();
  doc.fullscreenElement = doc.documentElement;
  doc.dispatchEvent(new window.Event("fullscreenchange"));
  assert.equal(full.textContent, "Full screen", "destroyed, it listens no more");
  await settle();
});

test("Full screen is not offered where the browser has no Fullscreen API, and a refusal names the browser's own key", async () => {
  resetDom("http://localhost/study/");
  const none = createTitleRow({ doc: fakeDoc({ enabled: false }) });
  assert.equal(none.fullButton, null);
  assert.equal(none.el.querySelector(".desk-titlerow__full"), null);
  none.destroy();

  const said = [];
  const doc = fakeDoc({ refuse: true });
  const row = createTitleRow({ doc, announce: (t) => said.push(t) });
  document.body.append(row.el);
  row.fullButton.click();
  await settle();
  assert.deepEqual(said, [`This browser didn’t allow full screen. Use the browser’s own command instead (${fullScreenKey()}).`]);
  assert.equal(row.fullButton.textContent, "Full screen");
  row.destroy();
});

test("fullScreenKey is ⌃⌘F on a Mac and F11 elsewhere", () => {
  assert.equal(fullScreenKey("MacIntel"), "⌃⌘F");
  assert.equal(fullScreenKey("iPad"), "⌃⌘F");
  assert.equal(fullScreenKey("Win32"), "F11");
  assert.equal(fullScreenKey("Linux x86_64"), "F11");
  assert.equal(fullScreenKey(""), "F11");
});

// Layout, which the browser DOM here doesn't do, so the rules are read: in a
// 1024px window a long sheet's name lay over "Panes 1 2 3."
test("a long name gives way before it meets the count, and the row wraps rather than lay one part over another", () => {
  const css = readFileSync(new URL("../src/styles/desk-frame.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rule = (selector) => css.match(new RegExp(`(?:^|\\n)${selector.replace(/[.[\]]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  assert.match(rule(".desk-titlerow .place-line__inner"), /flex-wrap: wrap;/);
  assert.match(rule(".desk-titlerow .place-line__trail"), /flex: 1 1 auto;/);
  const name = rule(".desk-titlerow .place-line__page[aria-current]");
  for (const line of ["max-width: max-content;", "overflow: hidden;", "text-overflow: ellipsis;"]) assert.ok(name.includes(line), line);

  // And the part those rules name is the one the row marks.
  resetDom("http://localhost/study/");
  const row = createTitleRow({ doc: fakeDoc() });
  document.body.append(row.el);
  row.setLine([{ text: "Sheets", lines: () => [] }, { text: "Advent 2" }]);
  assert.equal(document.querySelector(".desk-titlerow .place-line__page[aria-current]")?.textContent, "Advent 2");
  row.destroy();
});
