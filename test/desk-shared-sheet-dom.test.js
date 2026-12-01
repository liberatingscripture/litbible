// The shared sheet's place in Study on its own (sheets/shared-sheet.js;
// Featherboa's Phase 11d, SH-42, SH-37), driven in a browser DOM: what it says
// where it has no sheet to show (no share in this tab's history entry, a link
// that isn't a share, a damaged one), and its Import where the browser keeps
// no notebook, where the save fails, and where the place is left before the
// save lands. The place in a booted page, and an Import that works, are
// test/desk-study-shared-dom.test.js.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";

const { createSharedSheet } = await import("../src/scripts/desk/sheets/shared-sheet.js");
const { shareFragment, SHARE_ERRORS } = await import("../src/lib/desk-sheet-share.mjs");

const CTX = { client: "web/test", contentVersion: "v1" };
const ctx = () => CTX;

/** Waits until `fn()` is truthy, or fails after `ms`. */
async function until(fn, ms = 4000, what = "the condition") {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

const byText = (root, words) => [...root.querySelectorAll("button")].find((b) => b.textContent.trim() === words) ?? null;
const hintOf = (control) => document.getElementById(control.getAttribute("aria-describedby"))?.textContent ?? null;
const undoText = () => document.querySelector(".desk-undo__text")?.textContent ?? "";

/** A share of a sheet of one text part, as the link carries it. */
const fragmentOf = (title) =>
  shareFragment(createSheet({ title, modules: [makeModule("text", { html: "<p>Words</p>" })] }, { now: new Date().toISOString(), ...CTX }), { scope: "leader" });

/**
 * A notebook that holds nothing and saves as `save` says: the store's calls the
 * editor makes, as shared-sheet.js's own stand-in has them.
 */
const storeSaving = (save) => ({
  subscribe: () => () => {},
  getMeta: async () => undefined,
  setMeta: async () => {},
  get: async () => null,
  all: async () => [],
  lastEntry: () => null,
  change: () => Promise.reject(new Error("a shared sheet is never changed")),
  save,
});

/** The place, shown on the page. */
function place(opts) {
  const heard = [];
  const view = createSharedSheet({ ctx, onImported: (id) => heard.push(id), ...opts });
  document.body.replaceChildren(view.el);
  return { view, heard };
}

test("with no share in this tab's history entry, the place says to open the link again, and names no sheet", async () => {
  history.replaceState(null, "", "/study/?shared");
  for (const fragment of [undefined, 7, ""]) {
    const { view } = place(fragment === undefined ? { store: null } : { store: null, fragment });
    await settle(10);
    assert.equal(view.el.querySelector(".desk-shared__problem .desk-shared__title")?.textContent, "A shared sheet");
    assert.equal(view.el.querySelector(".desk-shared__problem .desk-pane__later")?.textContent, "There is no shared sheet in this tab. Open the link you were sent again to see it.");
    assert.equal(view.name(), null);
    assert.equal(view.el.querySelector(".desk-sheet__row"), null);
    view.destroy();
  }
});

test("a link that isn't a share, or a damaged one, says why, as /sheets does", async () => {
  for (const [fragment, why] of [
    ["share2.abc", SHARE_ERRORS["not-a-sheet"]],
    ["share1.!!!!", SHARE_ERRORS.damaged],
  ]) {
    const { view } = place({ store: null, fragment });
    await until(() => view.el.querySelector(".desk-shared__problem"), 3000, `the problem for ${fragment}`);
    assert.equal(view.el.querySelector(".desk-shared__problem .desk-pane__later").textContent, why);
    assert.equal(view.name(), null);
    view.destroy();
  }
});

test("where the browser keeps no notebook, the sheet shows to print, and Import says why it can't and does nothing", async () => {
  const fragment = await fragmentOf("Kept nowhere");
  const { view, heard } = place({ store: null, fragment });
  await until(() => view.el.querySelector(".desk-sheet__row"), 4000, "the sheet");
  assert.equal(view.name(), "Kept nowhere");
  const take = byText(view.el, "Import into my Notebook");
  assert.equal(take.getAttribute("aria-disabled"), "true");
  const why = "This browser isn’t letting the site keep a Notebook, so the sheet can be printed but not imported.";
  assert.equal(hintOf(take), why, "the button says why");
  assert.match(view.el.querySelector(".desk-sheet__shared").textContent, new RegExp(`${why}$`), "and so does the notice");
  assert.ok(byText(view.el, "Print…"), "Print… stays");
  take.click();
  await settle(30);
  assert.deepEqual(heard, []);
  view.destroy();
});

test("a failed save says so and gives Import back, and the sheet stays to print", async () => {
  const fragment = await fragmentOf("Not saved");
  let tries = 0;
  const { view, heard } = place({ store: storeSaving(() => (tries++, Promise.reject(new Error("quota")))), fragment });
  await until(() => view.el.querySelector(".desk-sheet__row"), 4000, "the sheet");
  const take = byText(view.el, "Import into my Notebook");
  assert.equal(take.hasAttribute("aria-disabled"), false);
  assert.equal(hintOf(take), "Copies this sheet into your Notebook, where you can change it.");
  const quiet = console.error;
  console.error = () => {};
  try {
    take.click();
    await until(() => undoText().includes("couldn’t be imported"), 3000, "the notice");
  } finally {
    console.error = quiet;
  }
  assert.equal(undoText(), "The sheet couldn’t be imported into your Notebook. It is still here to print: try again in a moment.");
  assert.equal(tries, 1);
  assert.equal(take.hasAttribute("aria-disabled"), false, "Import is back for another try");
  assert.deepEqual(heard, []);
  assert.ok(view.el.querySelector(".desk-sheet__row"), "the sheet is still shown");
  view.destroy();
  // Closed, so its ten seconds' timer doesn't hold the run open.
  document.querySelector(".desk-undo__close")?.click();
});

test("a shared sheet prompts nobody to type: no placeholder in its title or subtitle, and an empty key terms box says only that it doesn't print", async () => {
  const sheet = createSheet({ title: "Read only", modules: [makeModule("text", { html: "<p>Words</p>" }), makeModule("keyTerms")] }, { now: new Date().toISOString(), ...CTX });
  const fragment = await shareFragment(sheet, { scope: "leader" });
  const { view } = place({ store: null, fragment });
  await until(() => view.el.querySelector(".desk-sheet__row"), 4000, "the sheet");
  const subtitle = view.el.querySelector("input.desk-sheet__subtitle");
  assert.equal(subtitle.value, "");
  assert.equal(subtitle.placeholder, "", "no prompt for a subtitle");
  assert.equal(view.el.querySelector("input.desk-sheet__title").placeholder, "");
  // The box on the page, and its Terms float on the controls line.
  await until(() => view.el.querySelector(".desk-sheet__terms-none"), 3000, "the key terms box's line");
  const says = "None of the sheet’s passages uses a key term, so the box doesn’t print.";
  assert.equal(view.el.querySelector(".desk-sheet__terms .desk-sheet__terms-none").textContent, says);
  assert.equal(view.el.querySelector(".desk-sheet__terms-choices .desk-sheet__empty").textContent, says);
  assert.doesNotMatch(view.el.textContent, /As you add passages/);
  view.destroy();
});

test("Import saves a copy with fresh ids and hands on its id, and a place left before the save lands hands on nothing", async () => {
  const fragment = await fragmentOf("Kept here");
  const saved = [];
  const { view, heard } = place({ store: storeSaving(async (r) => { saved.push(r); }), fragment });
  await until(() => view.el.querySelector(".desk-sheet__row"), 4000, "the sheet");
  byText(view.el, "Import into my Notebook").click();
  await until(() => heard.length, 3000, "the import");
  assert.equal(saved.length, 1);
  assert.equal(saved[0].title, "Kept here");
  assert.deepEqual(heard, [saved[0].id]);
  view.destroy();

  let land;
  const later = place({ store: storeSaving(() => new Promise((r) => { land = r; })), fragment });
  await until(() => later.view.el.querySelector(".desk-sheet__row"), 4000, "the second sheet");
  byText(later.view.el, "Import into my Notebook").click();
  await until(() => land, 2000, "the save to start");
  later.view.destroy();
  land();
  await settle(20);
  assert.deepEqual(later.heard, [], "nothing hears a place that has gone");
});
