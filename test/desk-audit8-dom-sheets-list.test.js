// The lists of sheets driven in a browser DOM (Audit 8): /sheets/' own cards
// (my-sheets.js's `sheetRow`, as sheet-page-list.js draws them) with a fake
// store, Study's list (`mySheetsList`) where Audit 8 touched it, and /sheets/'
// own list (sheet-page.js) over the real notebook store on fake-indexeddb,
// with a second store on the same database as another tab. Study's list
// chooses rows, then acts (Featherboa's Phase 11e, NB-11), which
// desk-lists-choose-dom.test.js drives.
//
// - SH8-1 (LV8-1): a save anywhere redraws /sheets/' rows alone, off the
//   page, and only when they changed; "New sheet…"'s chooser and focus stay.
// - SH8-5: a failed Delete says so, and a second press waits for the first.
// - XA8-4: a row button's accessible name starts with its visible words
//   (Edit's, since E208 moved "Save as template", the button XA8-4 named,
//   into the editor; that one is tested in desk-e208-template.test.js).
// - XA8-15: a row button that can't be used stays reachable and says why.
// - XA8-8: importing a shared sheet is announced through a region always on the page.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createSheet, makeModule, planSheetChange, setSheetFields, updateModule } from "../src/lib/desk-sheets.mjs";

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
// The Sheets tour's offer has nothing to offer (its seen list says never).
localStorage.setItem("lit-desk-sheet-tour", "never");

const { mySheetsList, sheetRow } = await import("../src/scripts/desk/sheets/my-sheets.js");
const { openStore } = await import("../src/scripts/desk/store.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const sheetOf = (title, modules = [makeModule("text", { html: "<p>Words</p>" })], extra = {}) =>
  ({ ...createSheet({ title, modules }, opCtx()), ...extra });

/** Waits until `fn()` is truthy, or fails after `ms`. */
async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

/** A list's host, whose store the test answers; `more` adds to it. */
function hostFor(content, store = {}, more = {}) {
  const said = [];
  const opened = [];
  const host = {
    store: { remove: async () => null, get: async () => null, save: async () => {}, lastEntry: () => null, ...store },
    opCtx,
    idSuffix: "t",
    say: (t) => said.push(t),
    content,
    openSheet: async (id) => { opened.push(id); },
    startFrom: () => {},
    showList: async () => {},
    onTour: null,
    ...more,
  };
  return { host, said, opened };
}

/**
 * /sheets/' cards as sheet-page-list.js draws them: each a `sheetRow`, its
 * name a link to the sheet's versions (`sheetHref`), under the row a problem
 * goes after, which the page marks on its "New sheet…" row.
 */
function pageCards(sheets, store = {}) {
  const content = document.createElement("div");
  const { host, said, opened } = hostFor(content, store, { sheetHref: (s) => `/sheets/?id=${s.id}` });
  const problems = document.createElement("div");
  problems.dataset.listProblems = "";
  const ul = document.createElement("ul");
  ul.className = "desk-sheet__sheets";
  for (const s of sheets) ul.append(sheetRow(host, s, ul));
  content.append(problems, ul);
  document.body.replaceChildren(content);
  return { content, said, host, opened };
}

/** Study's list of sheets (`mySheetsList`). */
function studyList(sheets, store = {}) {
  const content = document.createElement("div");
  const { host, said, opened } = hostFor(content, store);
  const { list } = mySheetsList(host, { sheets, mine: [] });
  content.append(list);
  document.body.replaceChildren(content);
  return { content, said, host, opened };
}

const rowButton = (content, label) =>
  [...content.querySelectorAll(".desk-sheet__sheet button")].find((b) => b.textContent === label);
const rowLabels = (li) => [...li.querySelectorAll("button")].map((b) => b.textContent);

test("no row has Save as template, on /sheets/ or in Study's list: it is the editor's (E208)", () => {
  const cards = pageCards([sheetOf("Romans 8 study")]);
  assert.equal(rowButton(cards.content, "Save as template"), undefined);
  const study = studyList([sheetOf("Romans 8 study")]);
  const words = [...study.content.querySelectorAll("button")].map((b) => b.textContent);
  assert.ok(!words.includes("Save as template"), words.join(", "));
});

test("/sheets/' rows have Edit first after the name, named by its visible words first, and a press opens the editor (E208, XA8-4)", () => {
  const s = sheetOf("Romans 8 study");
  const { content, opened } = pageCards([s]);
  const li = content.querySelector(".desk-sheet__sheet");
  assert.deepEqual(rowLabels(li), ["Edit", "Duplicate", "Collections…", "Delete"]);
  const edit = rowButton(content, "Edit");
  assert.equal(edit.tagName, "BUTTON", "a button, so the grid never takes it for the row's last link");
  assert.equal(edit.getAttribute("aria-label"), "Edit Romans 8 study");
  assert.ok(edit.getAttribute("aria-label").startsWith(edit.textContent));
  assert.equal(edit.dataset.focusKey, `edit-${s.id}`);
  edit.click();
  assert.deepEqual(opened, [s.id]);
});

test("Study's rows hold no buttons of their own: a plain press opens the sheet, as its name did (E208, NB-11)", () => {
  const s = sheetOf("Romans 8 study");
  const { content, opened } = studyList([s]);
  const row = content.querySelector('[role="listbox"] [role="option"]');
  assert.equal(row.querySelector("a, button"), null);
  assert.equal(row.dataset.focusKey, `open-${s.id}`, "the key ‹ All sheets gives focus back to");
  row.click();
  assert.deepEqual(opened, [s.id]);
});

test("a row button that can't be used stays reachable, says why, and does nothing when pressed (XA8-15)", async () => {
  // A sheet of a newer format can't be copied, or edited here.
  let reads = 0;
  const newer = sheetOf("From the future", undefined, { sheetFormat: 99 });
  const { content, opened } = pageCards([newer], { get: async () => (reads++, null) });
  const li = content.querySelector(".desk-sheet__sheet");
  for (const [label, why] of [["Duplicate", /newer version/], ["Edit", /newer version.*can’t be edited/]]) {
    const b = [...li.querySelectorAll("button")].find((x) => x.textContent === label);
    assert.equal(b.disabled, false, `${label} is not disabled, so a keyboard reaches it`);
    assert.equal(b.getAttribute("aria-disabled"), "true");
    b.focus();
    assert.ok(document.activeElement === b, `${label} takes focus`);
    const hint = document.getElementById(b.getAttribute("aria-describedby"));
    assert.ok(hint && li.contains(hint), `${label}'s reason is in the row`);
    assert.match(hint.textContent, why);
    assert.ok(hint.classList.contains("sr-only"));
    b.click();
  }
  await settle();
  assert.equal(reads, 0, "no press reached Duplicate");
  assert.deepEqual(opened, [], "and none opened the editor");
});

test("a Delete that fails says so under the list's head, and a second press while it runs sends nothing (SH8-5)", async () => {
  let calls = 0;
  let fail;
  const { content, said } = pageCards([sheetOf("Psalm study")], {
    remove: () => {
      calls++;
      return new Promise((_, reject) => { fail = reject; });
    },
  });
  const del = rowButton(content, "Delete");
  del.click();
  del.click();
  await settle();
  assert.equal(calls, 1, "the second press waited for the first");
  assert.equal(del.getAttribute("aria-disabled"), "true", "busy while the delete runs");
  const error = console.error;
  console.error = () => {};
  try {
    fail(new Error("QuotaExceededError"));
    await settle();
  } finally {
    console.error = error;
  }
  const line = content.querySelector("[data-list-problems] + .desk-sheet__made-not");
  assert.ok(line, "a problem line under the list's head");
  assert.match(line.textContent, /The sheet couldn’t be deleted in this browser/);
  assert.ok(said.includes(line.textContent), "and it is heard");
  assert.equal(del.hasAttribute("aria-disabled"), false, "Delete can be pressed again");
  assert.ok(content.contains(del), "the row is still there");
});

/* ── /sheets/ itself (sheet-page.js), over the real store ─────────────── */

let page = null; // { root, other }

/** /sheets/ with two sheets, drawn by sheet-page.js; `other` is another tab's store. */
async function sheetsPage() {
  if (page) return page;
  const other = await openStore({ ctx });
  const one = sheetOf("Alpha study");
  const two = sheetOf("Beta study");
  await other.save(one);
  await other.save(two);
  document.body.replaceChildren();
  const root = document.createElement("div");
  root.dataset.sheetPage = "";
  document.body.append(root);
  document.documentElement.dataset.desk = "on";
  window.happyDOM.setURL("http://localhost/sheets/");
  await import("../src/scripts/desk/sheets/sheet-page.js");
  await until(() => root.querySelectorAll(".desk-sheet__sheet").length === 2, 5000, "the list's rows");
  page = { root, other, one, two };
  return page;
}

/** A change to a stored sheet, as another tab makes it. */
const elsewhere = (store, id, op) => store.change(async ({ get }) => planSheetChange(await get(id), op));
const rowNames = (root) => [...root.querySelectorAll(".desk-sheet__open-name")].map((n) => n.textContent);

test("on /sheets/, a save elsewhere that changes no row leaves the list as it is: the chooser open, focus in it (SH8-1)", async () => {
  const { root, other, one, two } = await sheetsPage();
  const fresh = [...root.querySelectorAll("button")].find((b) => b.textContent === "New sheet…");
  fresh.click();
  await until(() => root.querySelector(".desk-sheet__templates:not([hidden])"), 5000, "the template chooser");
  const chooser = root.querySelector(".desk-sheet__templates");
  const pick = chooser.querySelector("button");
  assert.ok(document.activeElement === pick, "the first template has focus");
  const rows = [...root.querySelectorAll(".desk-sheet__sheet")];
  // Another tab types in a part of the sheet listed first: nothing a row
  // shows moves. (The list is newest first, so a change to the other sheet
  // would move its row to the top, which is a change to the rows.)
  const top = new URL(rows[0].querySelector("a.desk-sheet__open").href).searchParams.get("id");
  const edited = [one, two].find((s) => s.id === top);
  const part = edited.modules[0].id;
  await elsewhere(other, edited.id, (s) => updateModule(s, part, { html: "<p>Other words</p>" }, opCtx()));
  await settle(150);
  assert.ok(root.contains(chooser) && !chooser.hidden, "the chooser is still open");
  assert.ok(document.activeElement === pick, "focus stayed on the template");
  assert.ok([...root.querySelectorAll(".desk-sheet__sheet")].every((li, i) => li === rows[i]), "the same rows, not drawn again");
});

test("on /sheets/, a rename elsewhere redraws the rows alone, keeping the chooser, and focus on a row's own button (SH8-1)", async () => {
  const { root, other, two } = await sheetsPage();
  const chooser = root.querySelector(".desk-sheet__templates");
  assert.ok(chooser && !chooser.hidden, "the chooser from the test before is open");
  // Focus on the Delete button of Alpha's row; another tab renames Beta.
  const deleteAlpha = () => [...root.querySelectorAll("button")].find((b) => b.getAttribute("aria-label") === "Delete Alpha study");
  const alphaDelete = deleteAlpha();
  alphaDelete.focus();
  await elsewhere(other, two.id, (s) => setSheetFields(s, { title: "Gamma study" }, opCtx()));
  await until(() => rowNames(root).includes("Gamma study"), 3000, "the renamed row");
  assert.ok(root.contains(chooser) && !chooser.hidden, "the chooser is untouched");
  assert.ok(document.activeElement !== alphaDelete, "the rows were drawn again");
  assert.ok(document.activeElement === deleteAlpha(), "focus is on Alpha's Delete, not the row's name or the page");
  assert.equal(root.querySelectorAll(".desk-sheet__sheet").length, 2);
});

test("importing a shared sheet on /sheets/ is announced through the undo bar's region (XA8-8)", async () => {
  const { root } = await sheetsPage();
  const { shareFragment } = await import("../src/lib/desk-sheet-share.mjs");
  const fragment = await shareFragment(sheetOf("Shared study"));
  history.replaceState({ litSharedSheet: fragment }, "", "/sheets/");
  window.dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
  const take = await (async () => {
    let b = null;
    await until(() => (b = [...root.querySelectorAll("button")].find((x) => x.textContent === "Import into my notebook")), 5000, "the Import button");
    return b;
  })();
  take.click();
  await until(() => document.querySelector("[data-undo-live]")?.textContent, 5000, "the announcement");
  assert.equal(document.querySelector("[data-undo-live]").textContent, "Copied into your notebook. Change it here with Edit, or in Study.");
  assert.ok(!root.contains(document.querySelector("[data-undo-live]")), "the region was already in the page, outside the view");
  const line = [...root.querySelectorAll("p.sheets-page__shared")].find((p) => p.textContent.startsWith("Copied"));
  assert.ok(line, "the line is still shown");
  assert.equal(line.getAttribute("role"), null, "and isn't a second live region");
  assert.equal(line.textContent, "Copied into your notebook. Change it here with Edit, or in Study.");
  assert.ok(line.classList.contains("sheets-page__shared--line"), "drawn as a sentence, not the banner's flex row (E105)");
});
