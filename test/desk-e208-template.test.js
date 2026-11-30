// "Save as template" in the sheet editor (STUDY-DESK-FIXES.md E208; BVJ,
// 2026-11-20), driven in a browser DOM over the real notebook store on
// fake-indexeddb. It moved from the list's rows to the sheet's own commands,
// never to the sheet's foot: in Study it is the last line of the sheet's
// row's More (Featherboa's Phase 11c; sheet-row.js), and on /sheets/' editor
// a button in its header row. It keeps the sheet open, says so in the undo
// bar with Undo, and says why when it can't be used, which a part added
// makes it.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { addModule, createSheet, isOwnTemplate, makeModule, planSheetChange } from "../src/lib/desk-sheets.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
// An open channel keeps node alive; the stores here are never closed.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};
// No chapter page answers: a passage here is never read.
globalThis.fetch = window.fetch = async () => new Response("", { status: 404 });

const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory } = await import("../src/scripts/desk/history.js");
const { createSheetEditor } = await import("../src/scripts/desk/sheets/sheet-editor.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const here = await openStore({ ctx });
const other = await openStore({ ctx }); // another tab's
createHistory({ store: here, ctx });

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  let v;
  while (!(v = await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
  return v;
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// The editor lives in a host of its own, so the undo bar and More, which go
// on <body>, stay there between tests.
const host = document.body.appendChild(document.createElement("main"));
let editor = null;
afterEach(() => {
  editor?.destroy();
  editor = null;
  for (const m of document.querySelectorAll(".desk-tabmenu")) m.remove();
});

/** The editor on a saved sheet, as Study's sheet place has it, or as /sheets/ does with `page`; its header row. */
async function editorOn(sheet, { page = false, onDone = () => {} } = {}) {
  await here.save(sheet);
  let shown = sheet.id;
  editor = createSheetEditor({
    store: here,
    ctx,
    idSuffix: "t",
    getSheet: () => shown,
    setSheet: (id) => {
      shown = id;
    },
    askFirst: false,
    ...(page ? { onList: () => {}, onDone } : {}),
  });
  host.replaceChildren(editor.el);
  await until(() => editor.el.querySelector(".desk-sheet__title"), 3000, "the sheet");
  return editor.el.querySelector(".desk-sheet__top");
}

const keepIn = (top) => [...top.querySelectorAll("button")].find((b) => b.textContent === "Save as template");
const why = (b) => document.getElementById(b.getAttribute("aria-describedby"))?.textContent ?? "";
/** The row's controls in order, by their own words or an icon's label (a link's new-tab mark left out). */
const labels = (top) =>
  [...top.children]
    .flatMap((c) => (c.matches("a, button") ? [c] : c.matches(".desk-sheet__top-end") ? [...c.querySelectorAll("button")] : []))
    .map((b) => b.getAttribute("aria-label") ?? [...b.childNodes].find((n) => n.localName !== "svg")?.textContent ?? b.textContent);
const templates = async () => (await here.all()).filter(isOwnTemplate);
const passage = () => makeModule("passage", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16 });
const sheetOf = (title, modules = [makeModule("text", { html: "<h2>Opening</h2>" }), passage()], extra = {}) =>
  ({ ...createSheet({ title, modules }, opCtx()), ...extra });

// Study's More (sheet-row.js): its lines are drawn when it opens.
const openMenu = () => document.querySelector(".desk-tabmenu:not(.desk-tabmenu--sub)");
async function more(top) {
  // One still open is closed as a reader would, so More's own count of its menus stays true.
  openMenu()?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  top.querySelector(".desk-sheet__more").click();
  return until(openMenu, 3000, "More");
}
const lineIn = (menu, label) =>
  [...menu.querySelectorAll('[role^="menuitem"]')].find((b) => b.querySelector(".desk-tabmenu__label").textContent === label);
const hintOf = (b) => b.querySelector(".desk-tabmenu__hint")?.textContent ?? "";

test("in Study it is the last line of the sheet's More, after a rule, and nowhere on the sheet", async () => {
  const top = await editorOn(sheetOf("Lent study"));
  assert.ok(!keepIn(editor.el), "no button for it on the sheet's page");
  const menu = await more(top);
  const keep = lineIn(menu, "Save as template");
  assert.ok(keep, "a line of More's");
  assert.ok(keep === [...menu.querySelectorAll('[role^="menuitem"]')].at(-1), "the last");
  assert.ok(keep.previousElementSibling?.matches('[role="separator"]'), "after a rule");
  assert.equal(keep.hasAttribute("aria-disabled"), false);
  assert.equal(hintOf(keep), "", "nothing to say when it can be used");
});

test("on /sheets/' editor it follows ‹ All sheets, before Preview", async () => {
  const top = await editorOn(sheetOf("Lent study"), { page: true });
  assert.deepEqual(labels(top), ["All sheets", "Save as template", "Preview"]);
});

// E209 (BVJ, 2026-11-20): the button that leaves /sheets/' editor for the
// sheet's versions is "Preview", Edit's partner there; "Close" named only
// what was left, and "Done" sounded finished.
test("/sheets/' editor ends its row with Preview, which says what the versions view is for and goes there", async () => {
  const went = [];
  const sheet = sheetOf("Lent study");
  const top = await editorOn(sheet, { page: true, onDone: (id) => went.push(id) });
  const preview = [...top.querySelectorAll("button")].find((b) => b.textContent === "Preview");
  assert.ok(preview, "a Preview button");
  assert.ok(preview.classList.contains("desk-sheet__btn--primary"), "still the row's primary");
  assert.ok(![...top.querySelectorAll("button")].some((b) => /^(Close|Done)$/.test(b.textContent)), "no Close or Done");
  assert.match(preview.title, /as it prints, to print, copy, present, or share it/);
  assert.match(why(preview), /^Shows this sheet as it prints, to print, copy, present, or share it\.$/);
  preview.click();
  await until(() => went.length === 1, 3000, "the versions view");
  assert.deepEqual(went, [sheet.id]);
});

test("Study has no Preview: the sheet's row prints, shares, and presents where it is", async () => {
  const top = await editorOn(sheetOf("Lent study"));
  assert.deepEqual(labels(top), ["Print…", "Share…", "Present", "More"]);
});

test("a press in More keeps the sheet open, makes a template of its parts without the passages, and says so with Undo", async () => {
  const sheet = sheetOf("Lent study");
  const top = await editorOn(sheet);
  const before = (await templates()).length;
  lineIn(await more(top), "Save as template").click();
  assert.ok(!openMenu(), "More closes first");
  assert.ok(document.activeElement === top.querySelector(".desk-sheet__more"), "focus back on More");
  await until(async () => (await templates()).length === before + 1, 3000, "the template");
  const t = (await templates()).find((r) => r.title === "Lent study");
  assert.ok(t, "named as the sheet is");
  assert.deepEqual(t.modules.map((m) => m.type), ["text"], "the passage is left out");
  assert.equal(editor.sheet()?.id, sheet.id, "the sheet stays open");
  assert.ok(editor.el.contains(top), "in the same view");
  await until(() => document.querySelector(".desk-undo__text")?.textContent.startsWith("Saved “Lent study”"), 3000, "the undo bar");
  assert.equal(document.querySelector(".desk-undo__text").textContent, "Saved “Lent study” as a template. New sheet now offers it.");
  assert.equal(document.querySelector(".desk-undo__bar").hidden, false);
  const undo = document.querySelector(".desk-undo__undo");
  assert.equal(undo.textContent, "Undo");
  undo.click();
  await until(async () => !(await templates()).some((r) => r.id === t.id), 3000, "Undo to take the template away");
  assert.ok(await here.get(sheet.id), "and leave the sheet");
});

test("on /sheets/' editor a press makes the template and says so too", async () => {
  const top = await editorOn(sheetOf("Advent study"), { page: true });
  const keep = keepIn(top);
  assert.equal(keep.hasAttribute("aria-disabled"), false);
  assert.match(why(keep), /as a template of your own that New sheet offers/);
  const before = (await templates()).length;
  keep.click();
  await until(async () => (await templates()).length === before + 1, 3000, "the template");
  assert.ok((await templates()).some((r) => r.title === "Advent study"));
  assert.ok(editor.el.contains(keep), "the sheet stays open");
});

test("a second press while the first saves makes one template", async () => {
  const top = await editorOn(sheetOf("Psalms"), { page: true });
  const keep = keepIn(top);
  const before = (await templates()).filter((r) => r.title === "Psalms").length;
  keep.click();
  assert.equal(keep.getAttribute("aria-disabled"), "true", "busy while it saves");
  keep.click();
  await until(() => !keep.hasAttribute("aria-disabled"), 3000, "the save to finish");
  await pause(50);
  assert.equal((await templates()).filter((r) => r.title === "Psalms").length, before + 1);
});

test("in Study, More's line can't be used while a save from it is under way", async () => {
  const top = await editorOn(sheetOf("Hymns"));
  const before = (await templates()).filter((r) => r.title === "Hymns").length;
  // The template's write waits until the line has been looked at.
  const save = here.save;
  let release;
  const held = new Promise((r) => (release = r));
  here.save = async (...args) => {
    await held;
    return save.apply(here, args);
  };
  try {
    lineIn(await more(top), "Save as template").click();
    const busy = lineIn(await more(top), "Save as template");
    assert.equal(busy.getAttribute("aria-disabled"), "true", "busy while it saves");
    busy.click();
  } finally {
    release();
    here.save = save;
  }
  await until(async () => (await templates()).filter((r) => r.title === "Hymns").length === before + 1, 3000, "the template");
  await pause(50);
  assert.equal((await templates()).filter((r) => r.title === "Hymns").length, before + 1, "one template");
  assert.equal(lineIn(await more(top), "Save as template").hasAttribute("aria-disabled"), false, "usable again");
});

test("a sheet of passages alone says why it can't, and adding a part of its own makes it usable", async () => {
  const sheet = sheetOf("Readings", [passage()]);
  const top = await editorOn(sheet, { page: true });
  const keep = keepIn(top);
  assert.equal(keep.disabled, false, "not disabled, so a keyboard reaches it");
  assert.equal(keep.getAttribute("aria-disabled"), "true");
  assert.match(why(keep), /only passages/);
  assert.match(keep.title, /only passages/);
  const before = (await templates()).length;
  keep.click();
  await pause(50);
  assert.equal((await templates()).length, before, "a press makes nothing");
  // A part added, here or in another tab, and it can be used.
  await other.change(async ({ get }) => planSheetChange(await get(sheet.id), (s) => addModule(s, makeModule("text", { html: "<p>Pray</p>" }), 0, opCtx())));
  await until(() => !keep.hasAttribute("aria-disabled"), 3000, "the button to be usable");
  assert.match(why(keep), /New sheet offers/);
});

test("in Study, More says so in a few words, and a part added makes the line usable", async () => {
  const sheet = sheetOf("Psalter", [passage()]);
  const top = await editorOn(sheet);
  let keep = lineIn(await more(top), "Save as template");
  assert.equal(keep.getAttribute("aria-disabled"), "true");
  assert.equal(hintOf(keep), "Needs more than passages");
  const before = (await templates()).length;
  keep.click();
  await pause(50);
  assert.equal((await templates()).length, before, "a press makes nothing");
  assert.ok(openMenu(), "and leaves More open");
  await other.change(async ({ get }) => planSheetChange(await get(sheet.id), (s) => addModule(s, makeModule("text", { html: "<p>Pray</p>" }), 0, opCtx())));
  await until(() => editor.sheet()?.modules.length === 2, 3000, "the part from the other tab");
  keep = lineIn(await more(top), "Save as template");
  assert.equal(keep.hasAttribute("aria-disabled"), false);
  assert.equal(hintOf(keep), "");
});

test("a sheet of a newer format says why it can't", async () => {
  const sheet = sheetOf("From the future", undefined, { sheetFormat: 99 });
  const keep = keepIn(await editorOn(sheet, { page: true }));
  assert.equal(keep.getAttribute("aria-disabled"), "true");
  assert.match(why(keep), /newer version/);
  editor.destroy();
  const line = lineIn(await more(await editorOn(sheet)), "Save as template");
  assert.equal(line.getAttribute("aria-disabled"), "true");
  assert.equal(hintOf(line), "Made with a newer version of Study");
});

test("a template has none: it is one already", async () => {
  const sheet = sheetOf("Weekly shape", [makeModule("text", { html: "<h2>Opening</h2>" })], { isTemplate: true });
  assert.equal(keepIn(await editorOn(sheet, { page: true })), undefined);
  editor.destroy();
  assert.equal(lineIn(await more(await editorOn(sheet)), "Save as template"), undefined);
});

test("the Sheets tour's example sheet, which is never saved, says why it can't", async () => {
  const top = await editorOn(sheetOf("Tour"), { page: true });
  const keep = keepIn(top);
  editor.setExample(true);
  assert.equal(keep.getAttribute("aria-disabled"), "true");
  assert.match(why(keep), /tour’s example sheet/);
  const before = (await templates()).length;
  keep.click();
  await pause(50);
  assert.equal((await templates()).length, before, "the tour writes nothing");
  editor.setExample(false);
  assert.equal(keep.hasAttribute("aria-disabled"), false);
});

test("in Study, More says so about the tour's example sheet", async () => {
  const top = await editorOn(sheetOf("Tour, in Study"));
  editor.setExample(true);
  const keep = lineIn(await more(top), "Save as template");
  assert.equal(keep.getAttribute("aria-disabled"), "true");
  assert.equal(hintOf(keep), "The tour’s example sheet");
  editor.setExample(false);
});
