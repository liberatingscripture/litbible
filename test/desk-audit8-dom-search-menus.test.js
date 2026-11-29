// The sidebar's Help menu (sidebar.js; DK8-4's rule, which the title menu kept
// until Featherboa's Phase 9c) and the Notebook actions window
// (commands-window.js through notebook-search.js, GF8a-7 and GF8a-8) driven in
// a browser DOM. The rest of the sidebar is test/desk-sidebar.test.js's.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";

const { createSidebar } = await import("../src/scripts/desk/sidebar.js");
const { FEEDBACK_LABEL } = await import("../src/lib/desk-first-use.mjs");
const { openCommands } = await import("../src/scripts/desk/notebook-search.js");
const { closeCommandsWindow } = await import("../src/scripts/desk/commands-window.js");

const same = (a, b, message) => assert.ok(a === b, message ?? "not the same element");
const click = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
const rowsOf = () => [...document.querySelectorAll(".desk-cmds__name")].map((n) => n.textContent);

// The links open a new tab; here the click is only observed.
document.addEventListener("click", (e) => e.target.closest?.("a") && e.preventDefault());

// ---- the sidebar's Help menu ----

for (const name of ["Help for study tools", FEEDBACK_LABEL]) {
  test(`DK8-4: choosing "${name}" in the sidebar's Help (a new-tab link) closes the menu and gives focus back to Help`, () => {
    document.body.innerHTML = "";
    const side = createSidebar({ store: null });
    document.body.append(side.el);
    click(side.helpButton);
    const menu = () => document.querySelector('.desk-tabmenu[aria-label="Help"]');
    assert.ok(menu(), "the menu is open");
    assert.equal(side.helpButton.getAttribute("aria-expanded"), "true");
    const link = [...menu().querySelectorAll("a[role=menuitem]")].find((a) => a.textContent.includes(name));
    assert.ok(link, name);
    assert.equal(link.target, "_blank");
    assert.equal(link.rel, "noopener noreferrer");
    link.focus();
    click(link);
    assert.equal(menu(), null, "the menu closed");
    same(document.activeElement, side.helpButton, "focus is on Help, not lost to the page");
    assert.equal(side.helpButton.getAttribute("aria-expanded"), "false");
    side.destroy();
  });
}

// ---- the Notebook actions window ----

function readingPage() {
  document.documentElement.removeAttribute("data-desk-panel");
  document.body.innerHTML = `<div class="scripture-layout--scripture"><div class="scripture-main"></div></div><button type="button" id="opener">Actions</button>`;
  return document.getElementById("opener");
}

test("GF8a-7: the open Notebook actions window draws again when the Notebook opens, and when a setting changes", async () => {
  const opener = readingPage();
  openCommands({ opener });
  assert.ok(rowsOf().includes("Open the Notebook"), "offered while the Notebook is closed");
  // The Notebook opens (the shell stamps <html>): the window is still up and is drawn again.
  document.documentElement.setAttribute("data-desk-panel", "");
  await until(() => !rowsOf().includes("Open the Notebook"));
  document.documentElement.removeAttribute("data-desk-panel");
  await until(() => rowsOf().includes("Open the Notebook"));
  // A setting changes (note-settings.js announces desk:settings), here the marks being hidden.
  const before = rowsOf().join("|");
  localStorage.setItem("lit-desk-notes", "off");
  localStorage.setItem("lit-desk-bookmarks", "off");
  localStorage.setItem("lit-desk-highlights", "off");
  document.dispatchEvent(new window.Event("desk:settings"));
  assert.notEqual(rowsOf().join("|"), before, "the list says what it now does");
  localStorage.clear();
  document.dispatchEvent(new window.Event("desk:settings"));
  assert.equal(rowsOf().join("|"), before);
  closeCommandsWindow("close");
});

test("GF8a-8: a chosen command takes the window away and, if nothing else took focus, the opener has it back", async () => {
  const opener = readingPage();
  openCommands({ opener });
  const row = [...document.querySelectorAll("button.desk-cmds__row")].find((b) => b.textContent.includes("Open the Notebook"));
  assert.ok(row);
  row.focus();
  click(row); // runs the command (the shell would act on lit:desk-command) and closes the window
  assert.equal(document.querySelector(".desk-cmds"), null, "the window is closed");
  await settle(20);
  same(document.activeElement, opener, "focus went back to the control that opened it");
});

test("GF8a-8: closing the window with its × also gives the opener focus", async () => {
  const opener = readingPage();
  openCommands({ opener });
  closeCommandsWindow("close");
  same(document.activeElement, opener);
});

async function until(fn, tries = 100) {
  for (let i = 0; i < tries; i++) {
    if (fn()) return true;
    await settle(10);
  }
  throw new Error("timed out");
}
