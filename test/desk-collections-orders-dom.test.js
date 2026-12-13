// A collection's orders and its kept texts in Study's Collections pane (E320;
// BDR's ask of 2026-12-10, #844, and BVJ's answers): the switch, "Sort by,"
// with Custom (My order) first and Newest (Recently added) fourth, the names
// BVJ approved from BDR's #861 on 2026-12-12; the quiet line saying what My
// order holds that another order doesn't show, whose "Custom" sorts by it;
// "Add text" and "Add heading" in every order, which go to My order in one write and
// one undo; and "Keep with …", a text kept with the passage or item above it,
// which lies under that row in every order and goes with it. Driven through
// the real pane over fake-indexeddb, as test/desk-collections-text-dom.test.js
// is. The model is test/desk-collection-orders.test.js.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createCollection, headingMember, passageMember, textMember } from "../src/lib/desk-collections.mjs";
import { planSave } from "../src/lib/desk-store-core.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};

const { createCollectionPane } = await import("../src/scripts/desk/collections/collection-pane.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { initUndo } = await import("../src/scripts/desk/undo-bar.js");
const { createHistory } = await import("../src/scripts/desk/history.js");

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const opCtx = () => ({ now: new Date().toISOString(), ...ctx() });
const store = await openStore({ ctx });
createHistory({ store, ctx });
initUndo();

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  let v;
  while (!(v = await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
  return v;
}

const live = [];
afterEach(async () => {
  for (const p of live.splice(0)) p.destroy();
  for (const el of document.querySelectorAll("[data-test-root], .desk-pane__menu, [role=menu]")) el.remove();
  for (const r of await store.all()) await store.remove(r.id).catch(() => {});
});

const save = (record) => store.change(async () => planSave(record));
const collectionNow = async (id) => (await store.all()).find((r) => r.id === id);
const notice = () => document.querySelector(".desk-undo__text")?.textContent ?? "";
const byText = (root, sel, text) => [...root.querySelectorAll(sel)].find((el) => el.textContent.trim() === text) ?? null;

let serial = 0;
async function mount(id) {
  const paneId = `or${++serial}`;
  const page = createCollectionPane({
    store,
    ctx,
    paneId,
    getCollection: () => id,
    setCollection: () => {},
    chapterText: async () => null,
    passageText: async () => "Verse words.",
    parse: () => null,
  });
  page.el.dataset.testRoot = "";
  document.body.append(page.el);
  live.push(page);
  await until(() => page.el.querySelector(".collection-page__members"), 3000, "the collection");
  return { root: page.el };
}

const john = (verse) => passageMember({ bookKey: "john", chapter: 3, verse, endVerse: verse });
const choose = async (root, order) => {
  const input = [...root.querySelectorAll(".desk-seg__input")].find((i) => i.value === order);
  input.checked = true;
  input.dispatchEvent(new Event("change", { bubbles: true }));
};

test("the switch, Sort by, has the iOS app's order, Custom, Newest, Book, and Entry type, and a new collection starts in Custom", async () => {
  const c = createCollection({ name: "Advent", members: [john(16)] }, opCtx());
  await save(c);
  const { root } = await mount(c.id);
  const names = [...root.querySelectorAll(".collection-page__order .kit-tab")].map((l) => l.textContent.trim());
  assert.deepEqual(names, ["Custom", "Newest", "Book", "Entry type"]);
  assert.equal(root.querySelector(".collection-page__order").getAttribute("aria-label"), "Sort by");
  assert.equal(root.querySelector(".desk-seg__input:checked").value, "mine");
  await choose(root, "newest");
  await until(async () => (await collectionNow(c.id)).order === "newest", 3000, "Newest written");
});

test("another order says what Custom holds that it doesn't show, and its “Custom” sorts by it", async () => {
  const c = {
    ...createCollection({ name: "Advent", members: [headingMember("Week 1"), john(16), textMember("<p>Read slowly.</p>"), headingMember("Week 2"), john(17)] }, opCtx()),
    order: "bible",
  };
  await save(c);
  const { root } = await mount(c.id);
  const line = root.querySelector(".collection-page__hidden");
  assert.ok(line, "the line under the order");
  assert.equal(line.textContent, "2 headings and a text show when sorted by Custom.");
  assert.equal(root.querySelector(".collection-page__heading") === null, true, "no headings drawn in Bible order");
  assert.doesNotMatch(root.textContent, /Nothing in this collection yet/, "not empty: it holds what My order shows");
  const show = line.querySelector("button");
  assert.equal(show.getAttribute("aria-label"), "Sort by Custom");
  show.click();
  await until(async () => (await collectionNow(c.id)).order === "mine", 3000, "My order written");
  await until(() => root.querySelector(".collection-page__heading"), 3000, "the headings drawn");
  assert.equal(root.querySelector(".collection-page__hidden") === null, true, "no line in My order");
});

test("in My order, and with nothing hidden, there is no line", async () => {
  const c = { ...createCollection({ name: "Advent", members: [john(16), john(17)] }, opCtx()), order: "type" };
  await save(c);
  const { root } = await mount(c.id);
  assert.equal(root.querySelector(".collection-page__hidden") === null, true);
});

test("Add text in Bible order goes to the end of My order, which starts from Bible order, in one write and one undo", async () => {
  // Added out of Bible order, never arranged: My order is what Bible order shows once a text is added.
  const c = { ...createCollection({ name: "Advent", members: [john(17), john(16)] }, opCtx()), order: "bible" };
  await save(c);
  const { root } = await mount(c.id);
  byText(root, "button", "Add text").click();
  await until(async () => (await collectionNow(c.id)).members.length === 3, 3000, "the text in");
  const now = await collectionNow(c.id);
  assert.equal(now.order, "mine");
  assert.equal(now.arranged, true);
  assert.deepEqual(
    now.members.map((m) => (m.type === "passage" ? m.verse : m.type)),
    [16, 17, "text"],
    "Bible order's, then the text",
  );
  await until(() => notice() === "Text added. Now sorted by Custom, starting from Book.", 3000, "the bar's words");
  await until(() => document.activeElement?.closest?.(".collection-page__text"), 3000, "focus in the new text");
  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await collectionNow(c.id)).members.length === 2, 3000, "undone");
  const back = await collectionNow(c.id);
  assert.equal(back.order, "bible", "one undo takes back the order too");
  assert.deepEqual(back.members.map((m) => m.verse), [17, 16]);
});

test("Add heading in By type adds at the end of My order once it is arranged, and says it shows there", async () => {
  const c = { ...createCollection({ name: "Advent", members: [john(16), headingMember("Week 1"), john(17)] }, opCtx()), order: "type" };
  await save(c);
  const { root } = await mount(c.id);
  byText(root, "button", "Add heading").click();
  const input = root.querySelector('[data-focus-key^="heading-input--"]');
  assert.ok(!input.closest(".collection-page__form").hidden, "its field opens in By type");
  input.value = "Week 2";
  input.closest("form").requestSubmit();
  await until(async () => (await collectionNow(c.id)).members.length === 4, 3000, "the heading in");
  const now = await collectionNow(c.id);
  assert.equal(now.order, "mine");
  assert.deepEqual(
    now.members.map((m) => m.text ?? m.verse),
    [16, "Week 1", 17, "Week 2"],
    "arranged already: My order kept, the heading at its end",
  );
  await until(() => notice() === "Heading “Week 2” added. It shows when sorted by Custom.", 3000, "the bar's words");
});

test("Keep with: the text under a passage keeps with it, lies in its row, and shows in every order", async () => {
  const text = textMember("<p>Ask who is missing.</p>");
  const c = { ...createCollection({ name: "Advent", members: [john(16), text, john(17)] }, opCtx()), order: "mine", arranged: true };
  await save(c);
  const { root } = await mount(c.id);
  const keep = await until(() => byText(root, "button", "Keep with John 3:16"), 3000, "the toggle");
  assert.equal(keep.getAttribute("aria-pressed"), "false");
  assert.equal(keep.querySelector('svg[data-icon="link"]') !== null, true, "the link icon beside its words");
  keep.click();
  await until(async () => (await collectionNow(c.id)).members.find((m) => m.id === text.id)?.with, 3000, "kept");
  const now = await collectionNow(c.id);
  assert.equal(now.members.find((m) => m.id === text.id).with, now.members[0].id);
  await until(() => notice() === "Text “Ask who is missing.” kept with John 3:16.", 3000, "the bar's words");

  // Drawn inside the passage's row, with no grip or moves, and the toggle on.
  const kept = await until(() => root.querySelector(".collection-page__kept"), 3000, "the kept text");
  const hostRow = kept.parentElement.closest("[data-row-key]");
  assert.equal(hostRow.dataset.rowKey, now.members[0].id, "in John 3:16's row");
  assert.equal(kept.querySelector(".desk-sheet__grip") === null, true, "no grip");
  assert.equal(kept.querySelector('[aria-label^="Move "]') === null, true, "no moves: it goes with its row");
  assert.equal(kept.querySelector(".desk-item__kind").textContent, "Text · kept with John 3:16");
  const on = byText(kept, "button", "Keep with John 3:16");
  assert.equal(on.getAttribute("aria-pressed"), "true");
  assert.equal(document.activeElement === on, true, "focus stays on the toggle");
  assert.ok(kept.querySelector('[aria-label="Remove Text “Ask who is missing.” from Advent"]'), "its ×");

  // In Recently added it still lies under John 3:16.
  await choose(root, "newest");
  await until(async () => (await collectionNow(c.id)).order === "newest", 3000, "Newest");
  const there = await until(() => !kept.isConnected && root.querySelector(".collection-page__kept"), 3000, "kept in Recently added, drawn again");
  assert.equal(there.parentElement.closest("[data-row-key]").dataset.rowKey, now.members[0].id);
  assert.equal(root.querySelector(".collection-page__hidden") === null, true, "a kept text is shown, so not counted");

  // Let go there, it leaves the screen for My order, and the bar says so.
  byText(there, "button", "Keep with John 3:16").click();
  await until(async () => !(await collectionNow(c.id)).members.find((m) => m.id === text.id)?.with, 3000, "let go");
  await until(() => notice() === "Text “Ask who is missing.” no longer kept with John 3:16. It shows when sorted by Custom.", 3000, `the bar's words, not “${notice()}”`);
  await until(() => !root.querySelector(".collection-page__kept"), 3000, "gone from Recently added");
  assert.equal(root.querySelector(".collection-page__hidden")?.textContent, "A text shows when sorted by Custom.");
});

test("Keep with is offered only under a passage or an item, in My order", async () => {
  const c = {
    ...createCollection({ name: "Advent", members: [headingMember("Week 1"), textMember("<p>Under a heading.</p>"), textMember("<p>Under a text.</p>")] }, opCtx()),
    order: "mine",
    arranged: true,
  };
  await save(c);
  const { root } = await mount(c.id);
  assert.equal(root.querySelectorAll(".collection-page__text-row").length, 2);
  assert.equal(root.querySelector(".collection-page__keep") === null, true, "nothing above them to keep with");
});

test("a kept text's row neither drags nor takes a drop before it, and Alt+Up on it moves its row", async () => {
  const text = textMember("<p>Ask.</p>");
  const c = { ...createCollection({ name: "Advent", members: [john(15), john(16), { ...text, with: null }, john(17)] }, opCtx()), order: "mine", arranged: true };
  // Kept with John 3:16, right after it, as the website writes it.
  const passage16 = c.members[1].id;
  const kept = { ...c, members: c.members.map((m) => (m.id === text.id ? { ...text, with: passage16 } : m)) };
  await save(kept);
  const { root } = await mount(c.id);
  const row = await until(() => root.querySelector(".collection-page__kept"), 3000, "the kept text");
  const head = row.querySelector(".collection-page__head");
  head.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  assert.notEqual(row.draggable, true, "a kept text doesn't drag");
  const field = row.querySelector(".collection-page__text > .desk-rich");
  field.focus();
  field.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", altKey: true, bubbles: true, cancelable: true }));
  await until(async () => (await collectionNow(c.id)).members[0].id === passage16, 3000, "John 3:16 moved up");
  const now = await collectionNow(c.id);
  assert.deepEqual(
    now.members.map((m) => (m.type === "passage" ? m.verse : m.type)),
    [16, "text", 15, 17],
    "the text went with it",
  );
});
