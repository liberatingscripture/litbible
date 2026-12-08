// The "Build a search" window's first opening by itself (greek-commands.js,
// openGreekCommandsOnce; BVJ, 2026-12-08, E282): the window and the page's
// "Build a search…" link pulse a ring together for a moment, focus staying
// where it was, and the ring goes after HELLO_MS or as soon as the reader
// presses in the window. Later calls open nothing and mark nothing. The ring
// itself is global.css's `.greek-hello`.

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { window } from "./helpers/browser-env.mjs";

const { openGreekCommandsOnce, closeGreekCommands, HELLO_MS, OPENED_SAID, LINK_SAID } = await import("../src/scripts/greek-commands.js");
const { settle } = await import("./helpers/browser-env.mjs");

let field;
let link;

beforeEach(() => {
  localStorage.clear();
  document.body.replaceChildren();
  field = document.createElement("input");
  link = document.createElement("button");
  link.textContent = "Build a search…";
  document.body.append(field, link);
  field.focus();
});

afterEach(() => closeGreekCommands());

const win = () => document.querySelector("[data-greek-commands]");

test("the first opening rings the window and the link, leaves focus in the field, and the ring goes after a moment", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  openGreekCommandsOnce({ field, typeSelect: null, link });
  assert.ok(win(), "the window opened");
  assert.equal(win().classList.contains("greek-hello"), true);
  assert.equal(link.classList.contains("greek-hello"), true, "the link rings with it");
  assert.equal(document.activeElement === field, true, "focus stays in the field");
  t.mock.timers.tick(HELLO_MS - 1);
  assert.equal(link.classList.contains("greek-hello"), true);
  t.mock.timers.tick(1);
  assert.equal(win().classList.contains("greek-hello"), false);
  assert.equal(link.classList.contains("greek-hello"), false);
});

test("a press in the window ends the ring at once", () => {
  openGreekCommandsOnce({ field, typeSelect: null, link });
  win().dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true }));
  assert.equal(win().classList.contains("greek-hello"), false);
  assert.equal(link.classList.contains("greek-hello"), false);
});

test("a screen reader hears that it opened, and that the link takes them there, once", async () => {
  openGreekCommandsOnce({ field, typeSelect: null, link });
  await settle(80);
  const said = () => [...document.querySelectorAll('[role="status"]')].filter((s) => !win()?.contains(s)).map((s) => s.textContent).join(" ");
  assert.equal(said(), `${OPENED_SAID} ${LINK_SAID}`);
  assert.equal(said(), "The “Build a search” window opened beside the search field. “Build a search…” takes you to it.");
  closeGreekCommands("close");
  openGreekCommandsOnce({ field, typeSelect: null, link });
  await settle(80);
  assert.equal(win(), null, "nothing the second time");
});

test("once seen, it neither opens nor rings again", () => {
  openGreekCommandsOnce({ field, typeSelect: null, link });
  closeGreekCommands("close");
  link.classList.remove("greek-hello");
  openGreekCommandsOnce({ field, typeSelect: null, link });
  assert.equal(win(), null);
  assert.equal(link.classList.contains("greek-hello"), false);
});

test("the ring is an outline in the mark's green that pulses a few times without looping, and both callers hand over their link", () => {
  const css = readFileSync(new URL("../src/styles/global.css", import.meta.url), "utf8");
  const rule = css.match(/\.greek-hello \{([^}]*)\}/)?.[1] ?? "";
  assert.match(rule, /outline: 3px solid var\(--color-mark\)/);
  assert.match(rule, /animation: greek-hello var\(--dur-large\) var\(--ease\) 6 alternate/);
  for (const file of ["../src/scripts/search.js", "../src/scripts/desk/search-pane.js"]) {
    const src = readFileSync(new URL(file, import.meta.url), "utf8");
    assert.match(src, /openGreekCommandsOnce\(\{[^}]*link: buildBtn/, file);
  }
});
