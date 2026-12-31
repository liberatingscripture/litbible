// The notebook's lists have no collection filter (E175: BVJ took it out, since a collection's page and the
// Collections pane show what it holds), so these hold that it is gone from Notes (tab-mine.js) and the Notebook's
// own list (notebook-list.js), and that Study has no "My collections" (E180; its sidebar since Featherboa's Phase
// 9c). The notebook page's search that found collections by name (D13 step 6) went with the page in Phase 10.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, resetDom } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";
import { createCollection, itemMember, passageMember, ruleMember } from "../src/lib/desk-collections.mjs";

let n = 0;

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const make = (kind, fields) => createRecord(kind, fields, { ...opCtx(), id: `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` });

function notebook({ collections = true } = {}) {
  const label = make("label", { name: "Advent" });
  const marks = [1, 2].map((v) => make("bookmark", { bookKey: "luke", chapter: 2, verse: v, label: `Mark ${v}`, labels: [label.id] }));
  const note = make("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "grace", marker: "note" });
  const other = make("note", { bookKey: "john", chapter: 1, verse: 1, endVerse: 1, body: "word", marker: "note" });
  const advent = createCollection(
    {
      name: "Advent series",
      members: [
        ruleMember(label.id),
        itemMember(note.id),
        passageMember({ bookKey: "luke", chapter: 1, verse: 26, endVerse: 27 }),
        passageMember({ bookKey: "luke", chapter: 1, verse: 30 }),
      ],
    },
    opCtx(),
  );
  const gifts = createCollection({ name: "Gifts of the Spirit", members: [] }, opCtx());
  return { label, marks, note, other, advent, gifts, records: [label, ...marks, note, other, ...(collections ? [advent, gifts] : [])] };
}

test("the Notebook's list has no collection filter, and lists every record but the collections themselves", async () => {
  const { marks, note, other, advent, gifts, records } = notebook();
  resetDom("http://localhost/study/?notebook");
  const store = { all: async () => records, subscribe: () => () => {}, lastEntry: () => null, getMeta: async () => null };
  const { createNotebookList } = await import("../src/scripts/desk/notebook-list.js");
  const list = createNotebookList({ env: { store, ctx }, readLines: async () => null });
  document.body.append(list.el);
  await settle();
  await settle();
  const menus = [...list.el.querySelectorAll(".desk-nb__filters [data-filter]")].map((b) => b.dataset.name);
  assert.deepEqual(menus, ["Kind", "Color", "Label"], "no Collection menu");
  const ids = [...list.el.querySelectorAll('[role="option"]')].map((r) => r.dataset.id);
  for (const id of [note.id, other.id, ...marks.map((m) => m.id)]) assert.ok(ids.includes(id), "every record is listed");
  assert.equal(ids.includes(advent.id) || ids.includes(gifts.id), false, "a collection is no row");
  list.destroy();
  list.el.remove();
});

test("My Notes has no collection filter: no row of collections, and every record listed", async () => {
  const { marks, note, other, records } = notebook();
  const store = {
    all: async () => records,
    byChapter: async (bookKey, chapter) => records.filter((r) => r.bookKey === bookKey && r.chapter === chapter),
    subscribe: () => () => {},
    lastEntry: () => null,
  };
  resetDom("http://localhost/study/");
  const { createMineTab } = await import("../src/scripts/desk/tab-mine.js");
  const tab = createMineTab({ store, storeError: null, visible: () => true });
  document.body.append(tab.el);
  await tab.render();
  const pressed = [...tab.el.querySelectorAll("button")].map((b) => b.textContent);
  for (const name of ["All collections", "Advent series", "Gifts of the Spirit"]) assert.equal(pressed.includes(name), false, `no “${name}” button`);
  assert.equal(tab.el.querySelector('[aria-label="Show items in one collection"]'), null);
  const ids = [...tab.el.querySelectorAll(".desk-list:not(.desk-mine__pin-list) .desk-item[data-id]")].map((li) => li.dataset.id);
  for (const id of [note.id, other.id, ...marks.map((m) => m.id)]) assert.ok(ids.includes(id), "every record is listed");
  tab.destroy();
  tab.el.remove();
});

test("Study has no My collections, as it has no My sheets: its sidebar names the places (E180, Phase 9c)", async () => {
  resetDom("http://localhost/study/");
  const { createSidebar } = await import(`../src/scripts/desk/sidebar.js?n=${++n}`);
  const side = createSidebar({ store: null });
  document.body.append(side.el);
  const words = [...side.el.querySelectorAll(".desk-side__place .desk-side__word")].map((w) => w.textContent);
  assert.deepEqual(words, ["Scripture", "Notebook", "Sheets", "Collections", "Labels", "Trash"]);
  assert.ok(!side.el.textContent.includes("My "), "no place, row, or command says “My”");
  side.destroy();
});
