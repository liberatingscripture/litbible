// "Import sheet file" in Study (Featherboa's Phase 11d; SH-25;
// sheet-file.js), driven in a browser DOM: a sheet saved with the Share
// dialog's "Export sheet file (.md)" opens where Study's page opens a
// shared link, by the fragment the link would carry, and a file with no
// sheet, a damaged one, or one too large says so and opens nothing. Its ways
// in: the head of All sheets, beside New sheet; a sheet's More, with the
// files after Save as template (E287; never on a shared sheet's, whose Import
// is the row's own); and the shared place when it has nothing to show. Where the
// page opens no shared sheet (no opener), none of them is offered.
// desk-study-sheet-file-dom.test.js boots Study and opens one.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";
import { SHARE_ERRORS, fragmentInFile, shareFile } from "../src/lib/desk-sheet-share.mjs";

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
globalThis.fetch = window.fetch = async () => new Response("", { status: 404 });

const { setSharedOpener, canImportFile, importSheetFile, IMPORT_LABEL } = await import("../src/scripts/desk/sheets/sheet-file.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { createSheetEditor } = await import("../src/scripts/desk/sheets/sheet-editor.js");
const { createSharedSheet } = await import("../src/scripts/desk/sheets/shared-sheet.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const store = await openStore({ ctx });

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  let v;
  while (!(v = await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
  return v;
}

const host = document.body.appendChild(document.createElement("main"));
let made = null;
const opened = [];
afterEach(() => {
  made?.destroy();
  made = null;
  setSharedOpener(null);
  opened.length = 0;
  for (const el of document.querySelectorAll(".desk-tabmenu")) el.remove();
});

/** Study's page's opener: what a picked file opens. */
const studyOpens = () => setSharedOpener((fragment) => opened.push(fragment));

/** The file picker's answer: `file` chosen in the input the command left in the page. */
function choose(file) {
  const input = document.body.querySelector('input[type="file"]');
  assert.ok(input, "a file input in the page");
  assert.equal(input.hidden, true);
  Object.defineProperty(input, "files", { configurable: true, value: file ? [file] : [] });
  input.dispatchEvent(new Event("change"));
}

const echo = () => createSheet({ title: "Echo study", modules: [makeModule("text", { html: "<p>Words for the group</p>" })] }, opCtx());
const fileOf = (text, name = "echo.lit-sheet.md") => new File([text], name, { type: "text/markdown" });
const byText = (root, words) => [...root.querySelectorAll("button")].find((b) => b.textContent.trim() === words) ?? null;

test("a sheet file opens where Study opens a shared link, by the fragment the link would carry", async () => {
  const text = await shareFile(echo(), { scope: "participant" });
  studyOpens();
  assert.equal(canImportFile(), true);
  const problems = [];
  importSheetFile({ problem: (t) => problems.push(t) });
  choose(fileOf(text));
  await until(() => opened.length, 3000, "the sheet to open");
  assert.deepEqual(opened, [fragmentInFile(text)]);
  assert.match(opened[0], /^share1\./);
  assert.deepEqual(problems, []);
  // The picker closed with no file says nothing and opens nothing.
  importSheetFile({ problem: (t) => problems.push(t) });
  choose(null);
  await new Promise((r) => setTimeout(r, 50));
  assert.deepEqual([opened.length, problems], [1, []]);
});

test("a file with no sheet, a damaged one, and one too large say so, and open nothing", async () => {
  studyOpens();
  const tell = async (file) => {
    const problems = [];
    importSheetFile({ problem: (t) => problems.push(t) });
    choose(file);
    await until(() => problems.length, 3000, "the problem");
    return problems[0];
  };
  assert.equal(await tell(fileOf("# My notes\n\nJust words, no sheet.\n", "notes.md")), SHARE_ERRORS["no-data"]);
  assert.equal(await tell(fileOf("# Echo study\n\n<!-- lit-sheet share1.AbC")), SHARE_ERRORS.damaged);
  assert.equal(await tell(new File([new Uint8Array(4 * 1024 * 1024 + 1)], "big.md")), SHARE_ERRORS["too-large"]);
  assert.deepEqual(opened, []);
});

test("without Study's opener nothing is offered, and a press does nothing", async () => {
  assert.equal(canImportFile(), false);
  const before = document.body.querySelectorAll('input[type="file"]').length;
  importSheetFile({ problem: () => assert.fail("nothing to say") });
  assert.equal(document.body.querySelectorAll('input[type="file"]').length, before, "no picker");
});

/** The editor on its list, as All sheets has it. */
async function listOn() {
  made = createSheetEditor({ store, ctx, idSuffix: "f", getSheet: () => null, setSheet: () => {}, askFirst: false });
  host.replaceChildren(made.el);
  return until(() => made.el.querySelector(".desk-sheet__list-head"), 3000, "the list");
}

test("All sheets' head has Import sheet file beside New sheet, and a file's problem goes under the head", async () => {
  let head = await listOn();
  assert.equal(byText(head, IMPORT_LABEL), null, "not offered where the page opens no shared sheet");
  made.destroy();

  studyOpens();
  head = await listOn();
  const acts = head.querySelector(".desk-sheet__list-acts");
  assert.deepEqual([...acts.querySelectorAll("button")].map((b) => b.textContent), [IMPORT_LABEL, "New sheet…"]);
  const file = byText(acts, IMPORT_LABEL);
  assert.match(document.getElementById(file.getAttribute("aria-describedby"))?.textContent ?? "", /someone sent you as a sheet file \(\.md\)/);
  file.click();
  choose(fileOf("Not a sheet.", "notes.md"));
  const said = await until(() => head.nextElementSibling?.matches(".desk-sheet__made-not") && head.nextElementSibling, 3000, "the problem under the head");
  assert.equal(said.textContent, SHARE_ERRORS["no-data"]);
});

/** The editor on a saved sheet, as Study's sheet place has it; its More's lines. */
async function moreLines(sheet) {
  await store.save(sheet);
  made = createSheetEditor({ store, ctx, idSuffix: "f", getSheet: () => sheet.id, setSheet: () => {}, askFirst: false });
  host.replaceChildren(made.el);
  const row = await until(() => made.el.querySelector(".desk-sheet__row"), 3000, "the row");
  row.querySelector(".desk-sheet__more").click();
  const menu = await until(() => document.querySelector(".desk-tabmenu:not(.desk-tabmenu--sub)"), 3000, "More");
  return { row, menu, labels: [...menu.querySelectorAll('[role^="menuitem"]')].map((b) => b.querySelector(".desk-tabmenu__label").textContent) };
}

test("a sheet's More has Import sheet file with the files, after Save as template, and pressing it closes More (E287)", async () => {
  studyOpens();
  const { row, menu, labels } = await moreLines(echo());
  assert.deepEqual(labels.slice(0, 4), ["Copy", "Save as", "Save as template", IMPORT_LABEL]);
  const line = [...menu.querySelectorAll('[role^="menuitem"]')].find((b) => b.textContent.includes(IMPORT_LABEL));
  assert.ok(line.nextElementSibling?.matches('[role="separator"], .desk-tabmenu__rule'), "the group's last line, then the rule");
  line.click();
  await until(() => !document.querySelector(".desk-tabmenu:not(.desk-tabmenu--sub)"), 3000, "More to close");
  assert.ok(document.activeElement === row.querySelector(".desk-sheet__more"), "focus back on More");
  choose(fileOf(await shareFile(echo(), { scope: "participant" })));
  await until(() => opened.length, 3000, "the file to open");
});

test("a shared place with nothing to show offers a sheet file, and says what was wrong with one", async () => {
  studyOpens();
  made = createSharedSheet({ store, ctx, onImported: () => {}, fragment: null });
  host.replaceChildren(made.el);
  const box = await until(() => made.el.querySelector(".desk-shared__problem"), 3000, "the problem");
  assert.match(box.textContent, /There is no shared sheet in this tab\./);
  const file = byText(box, IMPORT_LABEL);
  assert.ok(file, IMPORT_LABEL);
  const status = box.querySelector('[role="status"]');
  assert.equal(status.textContent, "", "nothing said yet, so what is said is heard");
  file.click();
  choose(fileOf("# Echo study\n\n<!-- lit-sheet share1.AbC"));
  await until(() => status.textContent === SHARE_ERRORS.damaged, 3000, "the file's problem");
  file.click();
  choose(fileOf(await shareFile(echo(), { scope: "participant" })));
  await until(() => opened.length, 3000, "the file to open");

  // A link that can't be read offers it too; where no shared sheet opens, it isn't there.
  made.destroy();
  setSharedOpener(null);
  made = createSharedSheet({ store, ctx, onImported: () => {}, fragment: "share1.!!" });
  host.replaceChildren(made.el);
  const broken = await until(() => made.el.querySelector(".desk-shared__problem"), 3000, "the problem");
  assert.equal(byText(broken, IMPORT_LABEL), null);
});
