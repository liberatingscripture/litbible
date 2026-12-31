// A sheet's row in Study (Featherboa's Phase 11c; sheet-row.js; HD-21,
// SH-24, SH-25, ST-58), driven in a browser DOM over the real notebook store
// on fake-indexeddb, as Study's sheet place draws it (the editor with no
// `onDone`). The row is the sheet's name, then Print…, Share…, a filled
// Present, and More; each acts where the reader is, with no tab of its own.
// More holds Copy, Save as ▸, Save as template (desk-e208-template.test.js),
// then Show QR codes and Add answer key (the participant's copy only), then
// the paper and Text size ▸ (E287); a switch or a choice keeps it open, and an
// action closes it first. The editor's `present`, which Study's address
// asks for on arrival (`&present`, Phase 11d), waits for the row.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";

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
localStorage.setItem("lit-sheet-paper", "letter");

// John 3, as the chapter page a sheet's passages are read from; nothing else answers.
globalThis.fetch = window.fetch = async (url) => {
  if (!/\/john-3\/?$/.test(String(url))) return new Response("", { status: 404 });
  return new Response(
    `<!doctype html><html data-content-version="v1"><body><article class="chapter"><div class="chapter-paragraphs">` +
      `<p><span data-verse="16"><sup class="vn" id="v16">16</sup> Grace abounds for everyone here.</span></p>` +
      `</div></article></body></html>`,
    { status: 200, headers: { "content-type": "text/html" } },
  );
};

const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory } = await import("../src/scripts/desk/history.js");
const { createSheetEditor } = await import("../src/scripts/desk/sheets/sheet-editor.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const here = await openStore({ ctx });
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

// The editor lives in a host of its own, so the undo bar, the menus, and the
// dialogs, which go on <body>, stay there between tests.
const host = document.body.appendChild(document.createElement("main"));
let editor = null;
afterEach(() => {
  editor?.destroy();
  editor = null;
  for (const el of document.querySelectorAll(".desk-tabmenu, dialog, .present-stage")) el.remove();
  localStorage.setItem("lit-sheet-paper", "letter");
});

/** The editor on a saved sheet, as Study's sheet place has it; its row. */
async function studyOn(sheet) {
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
  });
  host.replaceChildren(editor.el);
  await until(() => editor.el.querySelector(".desk-sheet__title"), 3000, "the sheet");
  return editor.el.querySelector(".desk-sheet__row");
}

const sheetOf = (title, modules = [makeModule("text", { html: "<h2>Opening</h2><p>Sit in silence.</p>" })], extra = {}) =>
  ({ ...createSheet({ title, modules }, opCtx()), ...extra });
const passageWithBlank = () =>
  makeModule("passage", {
    bookKey: "john",
    chapter: 3,
    verse: 16,
    endVerse: 16,
    blanks: [{ id: "b1", verse: 16, exact: "Grace", prefix: "", suffix: "", hint: "none" }],
  });

/** A row's controls by their names: the words, or an icon's label. */
const nameOf = (b) => b.getAttribute("aria-label") ?? b.textContent;
const controls = (row) => [...row.querySelectorAll("a, button")];
const commandNamed = (row, name) => controls(row).find((b) => nameOf(b) === name);
const why = (b) => document.getElementById(b.getAttribute("aria-describedby"))?.textContent ?? "";
const moreOf = (row) => row.querySelector(".desk-sheet__more");
const openMenu = () => document.querySelector(".desk-tabmenu:not(.desk-tabmenu--sub)");
const subMenu = () => document.querySelector(".desk-tabmenu--sub");
const lines = (menu) => [...menu.querySelectorAll('[role^="menuitem"]')];
const labelsOf = (menu) => lines(menu).map((b) => b.querySelector(".desk-tabmenu__label").textContent);
const lineOf = (menu, label) => lines(menu).find((b) => b.querySelector(".desk-tabmenu__label").textContent === label);
const hintOf = (b) => b.querySelector(".desk-tabmenu__hint")?.textContent ?? "";
const notice = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const showCopy = (key) => editor.el.querySelector(`.desk-sheet__copy-tab[data-copy="${key}"]`).click();
const press = (el, key) => el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));

async function openMore(row) {
  moreOf(row).click();
  return until(openMenu, 3000, "More");
}

test("the row is ‹ (All sheets), the sheet's name, then Print…, Share…, a filled Present, and More", async () => {
  const row = await studyOn(sheetOf("Lent study"));
  assert.equal(row.querySelector("h2.desk-sheet__name")?.textContent, "Lent study");
  assert.deepEqual(controls(row).map(nameOf), ["All sheets", "Print…", "Share…", "Present", "More"]);
  // ‹ is the kit's back icon alone, before the name (E285).
  const back = row.querySelector(".desk-sheet__back");
  assert.ok(back.nextElementSibling === row.querySelector(".desk-sheet__name"));
  assert.ok(back.querySelector("svg") && !back.textContent.trim(), "an icon alone, named by its label");
  const present = commandNamed(row, "Present");
  assert.ok(present.classList.contains("kit-btn--filled"), "Present is the row's one filled button");
  assert.ok(!commandNamed(row, "Print…").classList.contains("kit-btn--filled"));
  assert.equal(moreOf(row).getAttribute("aria-haspopup"), "menu");
  assert.equal(moreOf(row).getAttribute("aria-expanded"), "false");
  // Each says what it does as its description, never as a title: More's
  // tooltip is setTip's, which leaves an empty one to keep the browser's away.
  for (const b of controls(row)) assert.equal(b.getAttribute("title") ?? "", "", `${nameOf(b)} has no title`);
  assert.equal(why(commandNamed(row, "Share…")), "Sends this sheet to someone as a link or a file.");
  assert.equal(why(present), "Shows this sheet to a room, full screen, one part at a time.");
  // Nothing else of the row before it: Study is the sheet's one home.
  for (const gone of ["‹ All sheets", "Print or share", "Open on its own page", "Preview", "Save as template"]) {
    assert.ok(!controls(editor.el.querySelector(".desk-sheet__sheet-view")).some((b) => nameOf(b).trim() === gone), `no ${gone}`);
  }
  // The Text size choice is More's now, and the row's line under the page's
  // head is the answer key's note, hidden until the key is on.
  assert.ok(!editor.el.querySelector(".desk-sheet__size"), "no Text size row");
  assert.ok(editor.el.querySelector(".desk-sheet__key-note")?.hidden);
});

test("the row's name follows the title as it is typed", async () => {
  const row = await studyOn(sheetOf("Lent study"));
  const title = editor.el.querySelector(".desk-sheet__title");
  title.value = "Lent, week two";
  title.dispatchEvent(new Event("input", { bubbles: true }));
  await until(() => row.querySelector(".desk-sheet__name").textContent === "Lent, week two", 3000, "the name");
});

test("Print… says which copy it prints, on which paper", async () => {
  const row = await studyOn(sheetOf("Lent study"));
  const print = commandNamed(row, "Print…");
  assert.equal(why(print), "Prints the leader’s copy on US Letter.");
  showCopy("participant");
  assert.equal(why(print), "Prints the participant’s copy on US Letter.");
});

test("More's lines on each copy: Add answer key is the participant's alone", async () => {
  const row = await studyOn(sheetOf("Lent study"));
  let menu = await openMore(row);
  assert.equal(moreOf(row).getAttribute("aria-expanded"), "true");
  assert.equal(menu.getAttribute("aria-label"), "More");
  assert.deepEqual(labelsOf(menu), ["Copy", "Save as", "Save as template", "Show QR codes", "US Letter", "A4", "Text size"]);
  assert.equal(menu.querySelectorAll('[role="separator"]').length, 2, "grouped by rules");
  assert.ok(lineOf(menu, "Show QR codes").previousElementSibling?.matches('[role="separator"]'), "the files first, then a rule (E287)");
  assert.equal(menu.querySelector(".desk-tabmenu__heading")?.textContent, "Paper");
  assert.equal(lineOf(menu, "Save as").getAttribute("aria-haspopup"), "menu");
  assert.equal(lineOf(menu, "Text size").getAttribute("aria-haspopup"), "menu");
  assert.equal(hintOf(lineOf(menu, "Text size")), "12 pt", "the size the sheet prints at");
  assert.ok(document.activeElement === lineOf(menu, "Copy"), "focus goes to the first line");
  press(menu, "Escape");
  assert.ok(!openMenu(), "Escape closes More");
  showCopy("participant");
  menu = await openMore(row);
  assert.deepEqual(labelsOf(menu), ["Copy", "Save as", "Save as template", "Show QR codes", "Add answer key", "US Letter", "A4", "Text size"]);
});

test("Escape gives focus back to More, and More pressed again closes it", async () => {
  const row = await studyOn(sheetOf("Lent study"));
  const more = moreOf(row);
  const menu = await openMore(row);
  press(menu, "Escape");
  assert.ok(!openMenu());
  assert.ok(document.activeElement === more, "focus is back on More");
  assert.equal(more.getAttribute("aria-expanded"), "false");
  await openMore(row);
  more.click();
  assert.ok(!openMenu(), "a second press closes it");
  assert.ok(document.activeElement === more);
});

test("Show QR codes is a switch, on to start, and keeps More open", async () => {
  const row = await studyOn(sheetOf("Lent study"));
  const menu = await openMore(row);
  const codes = lineOf(menu, "Show QR codes");
  assert.equal(codes.getAttribute("role"), "menuitemcheckbox");
  assert.equal(codes.getAttribute("aria-checked"), "true");
  codes.click();
  assert.equal(codes.getAttribute("aria-checked"), "false");
  assert.ok(openMenu() === menu, "still open");
  codes.click();
  assert.equal(codes.getAttribute("aria-checked"), "true");
});

test("the paper is a choice in More: A4 is kept, lays the page out on it, and Print… says so", async () => {
  const row = await studyOn(sheetOf("Lent study"));
  const desk = editor.el.querySelector(".desk-sheet__desk");
  assert.equal(desk.style.getPropertyValue("--sheet-paper-width"), "8.5in");
  const menu = await openMore(row);
  const letter = lineOf(menu, "US Letter");
  const a4 = lineOf(menu, "A4");
  assert.equal(a4.getAttribute("role"), "menuitemradio");
  assert.equal(letter.getAttribute("aria-checked"), "true");
  assert.equal(a4.getAttribute("aria-checked"), "false");
  a4.click();
  assert.equal(localStorage.getItem("lit-sheet-paper"), "a4", "kept for every sheet, as /sheets keeps it");
  assert.equal(desk.style.getPropertyValue("--sheet-paper-width"), "210mm");
  assert.equal(desk.style.getPropertyValue("--sheet-page-height"), "297mm");
  assert.equal(a4.getAttribute("aria-checked"), "true");
  assert.equal(letter.getAttribute("aria-checked"), "false");
  assert.ok(openMenu() === menu, "a choice keeps More open");
  assert.equal(why(commandNamed(row, "Print…")), "Prints the leader’s copy on A4.");
});

test("Text size ▸ offers the sheet's sizes, and a pick is the sheet's size at once and once saved", async () => {
  const sheet = sheetOf("Lent study");
  const row = await studyOn(sheet);
  const menu = await openMore(row);
  const size = lineOf(menu, "Text size");
  size.click();
  const sub = await until(subMenu, 3000, "the sizes");
  assert.equal(size.getAttribute("aria-expanded"), "true");
  assert.deepEqual(labelsOf(sub), ["11 pt", "12 pt (standard)", "14 pt", "16 pt", "18 pt (large print)"]);
  assert.equal(lineOf(sub, "12 pt (standard)").getAttribute("aria-checked"), "true");
  assert.ok(document.activeElement === lines(sub)[0], "focus goes into the sizes");
  lineOf(sub, "16 pt").click();
  assert.equal(lineOf(sub, "16 pt").getAttribute("aria-checked"), "true", "chosen at once");
  assert.equal(hintOf(size), "16 pt");
  await until(async () => (await here.get(sheet.id))?.textSize === 16, 3000, "the size to be saved");
  assert.equal(hintOf(size), "16 pt", "still, once saved");
  // Escape in the sizes steps back to Text size, More still open.
  press(sub, "Escape");
  assert.ok(!subMenu(), "the sizes are put away");
  assert.ok(openMenu() === menu, "More stays");
  assert.ok(document.activeElement === size, "focus is back on Text size");
  assert.equal(size.getAttribute("aria-expanded"), "false");
});

test("on a sheet of a newer format, Text size can't be chosen and says why", async () => {
  const row = await studyOn(sheetOf("From the future", undefined, { sheetFormat: 99 }));
  const menu = await openMore(row);
  const size = lineOf(menu, "Text size");
  assert.equal(size.getAttribute("aria-disabled"), "true");
  assert.equal(hintOf(size), "Made with a newer version of Study");
  assert.equal(size.hasAttribute("aria-haspopup"), false, "it opens nothing");
  size.click();
  assert.ok(!subMenu(), "a press opens nothing");
  assert.match(document.getElementById(menu.getAttribute("aria-describedby"))?.textContent ?? "", /Text size is unavailable/);
});

test("Add answer key starts off, keeps More open, and puts a line above the page while the participant's copy shows", async () => {
  const row = await studyOn(sheetOf("Lent study", [makeModule("text", { html: "<h2>Opening</h2>" }), passageWithBlank()]));
  const note = editor.el.querySelector(".desk-sheet__key-note");
  showCopy("participant");
  const menu = await openMore(row);
  const key = lineOf(menu, "Add answer key");
  assert.equal(key.getAttribute("role"), "menuitemcheckbox");
  assert.equal(key.getAttribute("aria-checked"), "false", "off on every sheet shown (E102)");
  assert.ok(note.hidden);
  key.click();
  assert.equal(key.getAttribute("aria-checked"), "true");
  assert.ok(openMenu() === menu, "a switch keeps More open");
  assert.equal(note.hidden, false);
  assert.equal(note.textContent, "The answer key prints as the last page. Hold it back if you want the group to fill in the blanks first.");
  press(menu, "Escape");
  showCopy("leader");
  assert.ok(note.hidden, "the leader's copy has no key");
  showCopy("participant");
  assert.equal(note.hidden, false, "and it is still on for the participant's");
});

test("a sheet with no blanks has no line about the key, though the key is on", async () => {
  const row = await studyOn(sheetOf("Lent study"));
  showCopy("participant");
  const menu = await openMore(row);
  lineOf(menu, "Add answer key").click();
  assert.ok(editor.el.querySelector(".desk-sheet__key-note").hidden);
});

test("Copy in More closes it, copies the copy shown for a document, and says so", async () => {
  const written = {};
  const Item = class {
    constructor(data) {
      this.data = data;
    }
  };
  window.ClipboardItem = globalThis.ClipboardItem = Item;
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      write: async ([item]) => {
        for (const [type, blob] of Object.entries(item.data)) written[type] = await (await blob).text();
      },
      writeText: async (text) => {
        written["text/plain"] = text;
      },
    },
  });
  try {
    const row = await studyOn(sheetOf("Psalms at dusk"));
    const menu = await openMore(row);
    lineOf(menu, "Copy").click();
    assert.ok(!openMenu(), "an action closes More first");
    assert.ok(document.activeElement === moreOf(row), "focus back on More");
    await until(() => notice().includes("copied"), 5000, "the notice");
    assert.equal(notice(), "Leader’s copy copied. Paste it into your document.");
    assert.match(written["text/plain"], /Sit in silence\./);
    assert.match(written["text/html"], /Opening/);
  } finally {
    delete window.ClipboardItem;
    delete globalThis.ClipboardItem;
    delete navigator.clipboard;
  }
});

test("Print… prints the copy shown, on the reader's paper, in a look of its own that goes again after", async () => {
  const row = await studyOn(sheetOf("Psalms at dusk"));
  const print = commandNamed(row, "Print…");
  let atPrint = null;
  const realPrint = window.print;
  window.print = () => {
    atPrint = {
      look: document.documentElement.getAttribute("data-desk-print"),
      box: document.querySelector(".sheet-copy-print")?.textContent ?? null,
      hidden: document.querySelector(".sheet-copy-print")?.getAttribute("aria-hidden"),
      page: document.querySelector("style[data-sheet-print-page]")?.textContent ?? "",
      styled: Boolean(document.querySelector("style[data-sheet-copy]")),
    };
  };
  try {
    print.click();
    await until(() => atPrint, 6000, "the print");
    assert.equal(atPrint.look, "sheet");
    assert.match(atPrint.box, /Sit in silence\./, "the copy is in the container");
    assert.equal(atPrint.hidden, "true", "which no screen reader meets");
    assert.match(atPrint.page, /size: letter/);
    // A chapter's running head and footer (OS-21): the sheet's name at the
    // top left of every page, and the credit line across the foot.
    assert.match(atPrint.page, /@top-left \{ content: "Psalms at dusk"; \}/);
    assert.match(atPrint.page, /@bottom-center \{ content: counter\(page\) "\\A " "Scripture and footnote quotations are from the LIT Bible/);
    assert.ok(atPrint.styled, "the copy's stylesheet is on the page");
    window.dispatchEvent(new Event("afterprint"));
    assert.equal(document.documentElement.hasAttribute("data-desk-print"), false);
    assert.ok(!document.querySelector(".sheet-copy-print"), "the container goes");
    assert.ok(!document.querySelector("style[data-sheet-print-page]"), "and its page rule");
  } finally {
    window.print = realPrint;
  }
});

test("Share… opens the Share dialog for the sheet, and closing it gives focus back", async () => {
  const row = await studyOn(sheetOf("Psalms at dusk"));
  const share = commandNamed(row, "Share…");
  assert.equal(share.getAttribute("aria-haspopup"), "dialog");
  share.click();
  const dialog = await until(() => document.querySelector("dialog.sheets-page__dialog"), 5000, "the dialog");
  assert.equal(dialog.querySelector("h2")?.textContent, "Share this sheet");
  dialog.close();
  await until(() => !document.querySelector("dialog.sheets-page__dialog"), 3000, "the dialog to close");
  assert.ok(document.activeElement === share, "focus is back on Share…");
});

test("Present opens present mode over Study, and its Close gives focus back to Present", async () => {
  const row = await studyOn(sheetOf("Psalms at dusk"));
  const present = commandNamed(row, "Present");
  present.click();
  const stage = await until(() => document.querySelector(".present-stage"), 5000, "present mode");
  assert.equal(stage.getAttribute("aria-label"), "Presenting Psalms at dusk");
  stage.querySelector(".present-btn--close").click();
  await until(() => !document.querySelector(".present-stage"), 3000, "present mode to close");
  assert.ok(document.activeElement === present, "focus is back on Present");
});

test("a template's More has no Save as template", async () => {
  const row = await studyOn(sheetOf("Weekly shape", undefined, { isTemplate: true }));
  const menu = await openMore(row);
  assert.ok(!lineOf(menu, "Save as template"));
  assert.equal(labelsOf(menu).at(-1), "Text size");
});

/** Records each full screen asked for, over whatever the browser has. */
function watchFullscreen() {
  const proto = window.HTMLElement.prototype;
  const had = Object.hasOwn(proto, "requestFullscreen");
  const real = proto.requestFullscreen;
  const asked = [];
  proto.requestFullscreen = function () {
    asked.push(this);
    return Promise.resolve();
  };
  return {
    asked,
    restore() {
      if (had) proto.requestFullscreen = real;
      else delete proto.requestFullscreen;
    },
  };
}

test("present() asked before the sheet is drawn waits for its row, then opens present mode without full screen (11d)", async () => {
  const sheet = sheetOf("Arrival psalm");
  await here.save(sheet);
  const full = watchFullscreen();
  try {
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
    });
    host.replaceChildren(editor.el);
    // As desk-page.js asks on arrival: in the same tick, before the first view.
    editor.present();
    const stage = await until(() => document.querySelector(".present-stage"), 5000, "present mode");
    assert.equal(stage.getAttribute("aria-label"), "Presenting Arrival psalm");
    assert.equal(full.asked.length, 0, "full screen waits for the leader's click, which a browser requires");
    stage.querySelector(".present-btn--close").click();
    await until(() => !document.querySelector(".present-stage"), 3000, "present mode to close");
    // Asked once: the sheet drawn again presents nothing more.
    editor.show(sheetOf("Another").id);
    await new Promise((r) => setTimeout(r, 60));
    assert.equal(document.querySelector(".present-stage"), null);
  } finally {
    full.restore();
  }
});

test("present() on the list is dropped, so a sheet opened from it later doesn't present (11d)", async () => {
  const sheet = sheetOf("Later psalm");
  await here.save(sheet);
  let shown = null;
  editor = createSheetEditor({
    store: here,
    ctx,
    idSuffix: "t",
    getSheet: () => shown,
    setSheet: (id) => {
      shown = id;
    },
    askFirst: false,
  });
  host.replaceChildren(editor.el);
  editor.present();
  await until(() => editor.el.querySelector(".desk-sheet__list, .desk-sheet__templates, [data-focus-key^='open-']"), 3000, "the list");
  editor.show(sheet.id);
  await until(() => editor.el.querySelector(".desk-sheet__title"), 3000, "the sheet");
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(document.querySelector(".present-stage"), null, "no present mode");
});
