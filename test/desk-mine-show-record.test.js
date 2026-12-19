// test/desk-mine-show-record.test.js
//
// A bookmark's mark in the margin shows its row in the Notebook tab
// (tab-mine.js, `showRecord`; BVJ, 2026-12-05): the row drawn, brought into
// view, ringed for a moment, and focus on its reference. What these guard:
// a filter that hides the row gives way, as showLabel's do; a row past the
// list's first page (LG8-2) is drawn; a record the chapter doesn't hold is
// false; and the ring goes after its moment, one row at a time.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";
import { LIST_PAGE_SIZE } from "../src/lib/desk-notebook.mjs";

const { createMineTab } = await import("../src/scripts/desk/tab-mine.js");

let seq = 0;
const make = (kind, fields) =>
  createRecord(kind, fields, {
    now: "2026-12-01T12:00:00.000Z",
    client: "web/test",
    contentVersion: "v1",
    id: `00000000-0000-4000-8000-${String(++seq).padStart(12, "0")}`,
  });

const N1 = make("note", { bookKey: "john", chapter: 3, verse: 16, endVerse: 16, body: "God's love", marker: "note" });
const H1 = make("highlight", { bookKey: "john", chapter: 3, verse: 5, endVerse: 5, color: "yellow", quote: { exact: "born of water", prefix: "", suffix: "" } });
const B1 = make("bookmark", { bookKey: "john", chapter: 3, verse: 30 });
const B2 = make("bookmark", { bookKey: "john", chapter: 3, verse: 2 });
const B4 = make("bookmark", { bookKey: "john", chapter: 4, verse: 1 });

function fakeStore(records) {
  return {
    all: async () => records,
    byChapter: async (bookKey, chapter) => records.filter((r) => r.bookKey === bookKey && r.chapter === chapter),
    subscribe: () => () => {},
    lastEntry: () => null,
  };
}

const at = (chapter) => ({ bookKey: "john", chapter, label: `John ${chapter}` });
// As the Notebook panel's (panel.js): the chapter in view.
const scope = {
  label: "John 3",
  dynamic: true,
  empty: (p) => `Nothing kept in ${(p ?? at(3)).label} yet.`,
  load: async (st, p) => {
    const where = p ?? at(3);
    return st.byChapter(where.bookKey, where.chapter);
  },
};

let open = [];
beforeEach(() => {
  for (const t of open) {
    t.destroy();
    t.el.remove();
  }
  open = [];
});

async function openTab(records = [N1, H1, B1, B2, B4]) {
  const tab = createMineTab({ store: fakeStore(records), storeError: null, visible: () => true, inPanel: true, scope });
  document.body.append(tab.el);
  open.push(tab);
  tab.follow(at(3));
  await tab.render();
  return tab;
}

const rowOf = (tab, id) => tab.el.querySelector(`:scope > .desk-list > .desk-item[data-id="${id}"]`);
const ringed = (tab) => [...tab.el.querySelectorAll(".desk-item--ring")].map((li) => li.dataset.id);

test("showRecord rings the bookmark's row, puts focus on its reference, and the ring goes after its moment", async () => {
  const tab = await openTab();
  assert.equal(await tab.showRecord(B1.id), true);
  assert.deepEqual(ringed(tab), [B1.id]);
  assert.equal(document.activeElement, rowOf(tab, B1.id).querySelector(".desk-item__ref"));
  // Another asks before the first's moment is out: one ring at a time.
  assert.equal(await tab.showRecord(B2.id), true);
  assert.deepEqual(ringed(tab), [B2.id]);
  await settle(1400 + 40);
  assert.equal(rowOf(tab, B2.id).classList.contains("desk-item--ring-out"), true, "then it fades");
  await settle(200);
  assert.deepEqual(ringed(tab), []);
  assert.equal(rowOf(tab, B2.id).classList.contains("desk-item--ring-out"), false);
});

test("a filter that hides the row gives way, and the change is said", async () => {
  const tab = await openTab();
  const kind = tab.el.querySelector('[data-filter="kind"]');
  kind.click();
  const notes = [...document.getElementById(kind.getAttribute("aria-controls")).querySelectorAll('[role="menuitemradio"]')].find(
    (l) => l.querySelector(".desk-title__label").textContent === "Notes",
  );
  notes.click();
  await settle(5);
  assert.equal(rowOf(tab, B1.id), null, "Notes alone hides the bookmark");
  assert.equal(await tab.showRecord(B1.id), true);
  assert.ok(rowOf(tab, B1.id));
  assert.equal(kind.querySelector("span").textContent, "Kind", "the kind let go");
  await settle(700);
  assert.equal(tab.el.querySelector("[data-mine-status]").textContent, "1 note, 1 highlight, 2 bookmarks.");
});

test("a row past the list's first page is drawn, and a record the chapter doesn't hold is false", async () => {
  const many = Array.from({ length: LIST_PAGE_SIZE + 10 }, (_, i) => make("bookmark", { bookKey: "john", chapter: 3, verse: i + 1 }));
  const last = many.at(-1);
  const tab = await openTab(many);
  assert.equal(rowOf(tab, last.id), null, "past the first page");
  assert.equal(await tab.showRecord(last.id), true);
  assert.ok(rowOf(tab, last.id), "drawn");
  assert.deepEqual(ringed(tab), [last.id]);

  const john = await openTab();
  assert.equal(await john.showRecord(B4.id), false, "John 4's bookmark isn't in John 3's list");
  assert.deepEqual(ringed(john), []);
  // Moved to its chapter, it is.
  john.follow(at(4));
  assert.equal(await john.showRecord(B4.id), true);
  assert.deepEqual(ringed(john), [B4.id]);
});
