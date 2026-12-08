// Study's list of sheets (`mySheetsList`, my-sheets.js) driven in a browser
// DOM, where Audit 8 touched it. Study's list chooses rows, then acts
// (Featherboa's Phase 11e, NB-11), which desk-lists-choose-dom.test.js
// drives. /sheets' own cards and list, which Audit 8's SH8-1, SH8-5, XA8-4,
// XA8-8, and XA8-15 were about, went in Featherboa's Phase 13 (SH-40); a
// shared sheet is imported in Study's shared place (desk-shared-sheet-dom
// and desk-e122-dom-sheet-share-key).

import { test } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";

const { mySheetsList } = await import("../src/scripts/desk/sheets/my-sheets.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const sheetOf = (title, modules = [makeModule("text", { html: "<p>Words</p>" })], extra = {}) =>
  ({ ...createSheet({ title, modules }, opCtx()), ...extra });

/** Study's list of sheets (`mySheetsList`), over a host whose store answers nothing; the ids it opens. */
function studyList(sheets) {
  const content = document.createElement("div");
  const opened = [];
  const host = {
    store: { remove: async () => null, get: async () => null, save: async () => {}, lastEntry: () => null },
    opCtx,
    idSuffix: "t",
    say: () => {},
    content,
    openSheet: async (id) => {
      opened.push(id);
    },
    startFrom: () => {},
    showList: async () => {},
    onTour: null,
  };
  const { list } = mySheetsList(host, { sheets, mine: [] });
  content.append(list);
  document.body.replaceChildren(content);
  return { content, opened };
}

test("no row of Study's list has Save as template: it is the editor's (E208)", () => {
  const { content } = studyList([sheetOf("Romans 8 study")]);
  const words = [...content.querySelectorAll("button")].map((b) => b.textContent);
  assert.ok(!words.includes("Save as template"), words.join(", "));
});

test("Study's rows hold no buttons of their own: a press chooses the sheet, and a double-click opens it (E208, NB-11, E286)", () => {
  const s = sheetOf("Romans 8 study");
  const { content, opened } = studyList([s]);
  const row = content.querySelector('[role="listbox"] [role="option"]');
  assert.equal(row.querySelector("a, button"), null);
  assert.equal(row.dataset.focusKey, `open-${s.id}`, "the key a sheet left gives focus back to");
  row.click();
  assert.deepEqual(opened, [], "a press chooses");
  assert.equal(row.getAttribute("aria-selected"), "true");
  row.dispatchEvent(new row.ownerDocument.defaultView.MouseEvent("dblclick", { bubbles: true, cancelable: true }));
  assert.deepEqual(opened, [s.id]);
});
