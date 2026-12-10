// A collection's text member in Study's Collections pane (E308; BVJ,
// 2026-12-08: "the space to write in be a member of the collection, not a new
// kind of record, and "Text" is fine for the new collection member"): its
// field, saved as the reader types and as focus leaves; Ctrl+B, Ctrl+I and
// Ctrl+U by the browser's own commands, with no button and nothing saying so;
// a paste narrowed to what a text keeps; past the limit, one notice; the
// seam's Text and "Add text"; Alt+Up and Alt+Down left to the field; and the
// pane drawing nothing over a text being written until focus leaves it.
// Driven through the real pane over fake-indexeddb, as
// test/desk-collections-sheets.test.js is. The record, the model, and the
// converter are test/desk-collection-text.test.js.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { addPassage, createCollection, passageMember, planCollectionChange, textMember } from "../src/lib/desk-collections.mjs";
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
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const live = [];
const realExec = document.execCommand;
afterEach(async () => {
  document.execCommand = realExec;
  for (const p of live.splice(0)) p.destroy();
  for (const el of document.querySelectorAll("[data-test-root], .desk-pane__menu, [role=menu]")) el.remove();
  for (const r of await store.all()) await store.remove(r.id).catch(() => {});
});

const save = (record) => store.change(async () => planSave(record));
const collectionNow = async (id) => (await store.all()).find((r) => r.id === id);
const notice = () => document.querySelector(".desk-undo__text")?.textContent ?? "";

let serial = 0;
async function mount(id) {
  const paneId = `tx${++serial}`;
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
  return { root: page.el, paneId };
}

/** "Advent series" in My order: a text, then John 3:16. */
async function setUp(html = "<p>Ask <strong>who</strong> is missing.</p>") {
  const text = textMember(html);
  const passage = passageMember({ bookKey: "john", chapter: 3, verse: 16, endVerse: 16 });
  const c = { ...createCollection({ name: "Advent series", members: [text, passage] }, opCtx()), order: "mine", arranged: true };
  await save(c);
  return { c, text, passage };
}

const fieldOf = (root) => root.querySelector(".collection-page__text > .desk-rich");
const type = (field, html) => {
  field.innerHTML = html;
  field.dispatchEvent(new Event("input", { bubbles: true }));
};
const keydown = (el, key, init = {}) => {
  const e = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(e);
  return e;
};
/** document.execCommand, recorded (happy-dom has none that formats). */
function recordCommands() {
  const calls = [];
  document.execCommand = (command, _ui, value) => (calls.push(value === undefined ? [command] : [command, value]), true);
  return calls;
}

test("a text in Your order is its field under the head, Text, its moves and ×, and no buttons for its words", async () => {
  const { c } = await setUp();
  const { root } = await mount(c.id);
  const row = root.querySelector(".collection-page__text-row");
  assert.ok(row, "the text's row");
  assert.equal(row.querySelector(".collection-page__head .desk-item__kind").textContent, "Text");
  const field = fieldOf(root);
  assert.equal(field.contentEditable, "true");
  assert.equal(field.getAttribute("role"), "textbox");
  assert.equal(field.getAttribute("aria-multiline"), "true");
  assert.equal(field.getAttribute("aria-label"), "Text in Advent series");
  assert.equal(field.innerHTML, "<p>Ask <strong>who</strong> is missing.</p>");
  assert.equal(field.hasAttribute("data-empty"), false);
  const names = [...row.querySelectorAll("button")].map((b) => b.getAttribute("aria-label") ?? b.textContent);
  assert.ok(names.includes("Remove Text “Ask who is missing.” from Advent series"), `named by its words: ${names.join(" | ")}`);
  assert.equal(names.some((n) => /bold|italic|underline/i.test(n)), false, "nothing to press for bold, italics or underline");
  assert.doesNotMatch(row.textContent, /Ctrl|⌘/, "and nothing says the keys are there (BVJ)");
});

test("typing saves after a pause, and at once as focus leaves", async () => {
  const { c, text } = await setUp();
  const { root } = await mount(c.id);
  const field = fieldOf(root);
  field.focus();
  type(field, "<p>Ask who is <em>missing</em>.</p>");
  await wait(100);
  assert.equal((await collectionNow(c.id)).members[0].html, text.html, "not yet");
  await until(async () => (await collectionNow(c.id)).members[0].html === "<p>Ask who is <em>missing</em>.</p>", 3000, "the save after a pause");
  type(field, "<div>Two</div><div>lines</div>");
  field.blur();
  await until(async () => (await collectionNow(c.id)).members[0].html === "<p>Two</p><p>lines</p>", 1000, "the save as focus left, in the text's form");
});

test("E313: a page that closes before a text's pause writes its last words at once", async () => {
  const { c } = await setUp();
  const { root } = await mount(c.id);
  const field = fieldOf(root);
  field.focus();
  type(field, "<p>Last words</p>");
  window.dispatchEvent(new Event("pagehide"));
  await until(async () => (await collectionNow(c.id)).members[0].html === "<p>Last words</p>", 1000, "written as the page closed, with no pause");
  field.blur();
});

test("Ctrl+B, Ctrl+I, and Ctrl+U are the browser's bold, italics, and underline", async () => {
  const { c } = await setUp();
  const { root } = await mount(c.id);
  const field = fieldOf(root);
  field.focus();
  const calls = recordCommands();
  for (const [k, command] of [["b", "bold"], ["i", "italic"], ["U", "underline"]]) {
    calls.length = 0;
    const e = keydown(field, k, { ctrlKey: true });
    assert.equal(e.defaultPrevented, true, `Ctrl+${k} is the field's`);
    assert.deepEqual(calls.at(-1), [command]);
    assert.ok(calls.some((call) => call[0] === "styleWithCSS"), "as tags, not styles");
  }
  calls.length = 0;
  keydown(field, "b", { metaKey: true });
  assert.deepEqual(calls.at(-1), ["bold"], "⌘B on a Mac");
  calls.length = 0;
  const shifted = keydown(field, "b", { ctrlKey: true, shiftKey: true });
  assert.equal(shifted.defaultPrevented, false);
  assert.equal(calls.length, 0, "Ctrl+Shift+B is left alone");
});

test("a paste keeps only paragraphs, breaks, bold, italics, and underline, joining the line when it is one paragraph", async () => {
  const { c } = await setUp();
  const { root } = await mount(c.id);
  const field = fieldOf(root);
  field.focus();
  const calls = recordCommands();
  const paste = (html, plain) => {
    const e = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(e, "clipboardData", { value: { getData: (t) => (t === "text/html" ? html : plain) } });
    field.dispatchEvent(e);
    return e;
  };
  const one = paste('<p style="color:red">Ask <b>who</b> <a href="https://example.com/">here</a></p>', "Ask who here");
  assert.equal(one.defaultPrevented, true);
  assert.deepEqual(calls.at(-1), ["insertHTML", "Ask <strong>who</strong> here"]);
  paste("<h2>Week one</h2><ul><li>Read</li></ul>", "Week one\nRead");
  assert.deepEqual(calls.at(-1), ["insertHTML", "<p>Week one</p><p>Read</p>"]);
  paste("", "First line\nsecond\n\nNext <one>");
  assert.deepEqual(calls.at(-1), ["insertHTML", "<p>First line<br>second</p><p>Next &lt;one&gt;</p>"], "plain words as paragraphs and breaks");
});

test("past 10,000 characters the reader is told once, and the last words kept stay", async () => {
  const { c, text } = await setUp();
  const { root } = await mount(c.id);
  const field = fieldOf(root);
  field.focus();
  type(field, `<p>${"a".repeat(10001)}</p>`);
  await until(() => /longer than Study keeps \(10,000 characters\)/.test(notice()), 2000, "the notice");
  assert.equal((await collectionNow(c.id)).members[0].html, text.html);
  type(field, "<p>Short again.</p>");
  await until(async () => (await collectionNow(c.id)).members[0].html === "<p>Short again.</p>", 2000, "the save once it is short");
});

test("Alt+Up and Alt+Down in a text stay the field's", async () => {
  const { c, text } = await setUp();
  const { root } = await mount(c.id);
  const field = fieldOf(root);
  field.focus();
  keydown(field, "ArrowDown", { altKey: true });
  await wait(100);
  assert.equal((await collectionNow(c.id)).members[0].id, text.id, "the row didn't move");
});

test("the seam's Text adds an empty text there, focus in it, and “Add text” adds one at the end", async () => {
  const { c, text, passage } = await setUp();
  const { root, paneId } = await mount(c.id);
  const pills = [...root.querySelectorAll(".desk-sheet__after button")];
  pills[1].click();
  const line = await until(() => [...document.querySelectorAll("[role=menu] [role=menuitem]")].find((b) => b.textContent.trim() === "Text"), 3000, "the seam's menu");
  line.click();
  await until(async () => (await collectionNow(c.id)).members.length === 3, 3000, "the text added");
  const after = (await collectionNow(c.id)).members;
  assert.deepEqual([after[0].id, after[1].type, after[1].html, after[2].id], [text.id, "text", "", passage.id], "between the text and the passage");
  await until(() => document.activeElement?.dataset?.focusKey === `text-${after[1].id}--${paneId}`, 3000, "focus in the new text");
  assert.equal(document.activeElement.hasAttribute("data-empty"), true, "empty, its placeholder showing");
  assert.equal(notice(), "Text added.");

  const add = [...root.querySelectorAll("button")].find((b) => b.textContent.trim() === "Add text");
  assert.ok(add, "Add text beside Add heading");
  add.click();
  await until(async () => (await collectionNow(c.id)).members.length === 4, 3000, "the second text");
  const last = (await collectionNow(c.id)).members.at(-1);
  assert.equal(last.type, "text");
  await until(() => document.activeElement?.dataset?.focusKey === `text-${last.id}--${paneId}`, 3000, "focus in the text at the end");
});

test("while the reader writes in a text the pane draws nothing over it, and draws the change once focus leaves", async () => {
  const { c } = await setUp();
  const { root } = await mount(c.id);
  const field = fieldOf(root);
  field.focus();
  assert.equal(document.activeElement === field, true, "focus in the text");
  // Another change to the collection, as the LIT tab's menus make.
  await store.change(async ({ all }) =>
    planCollectionChange(await all(), c.id, (col) => addPassage(col, { bookKey: "john", chapter: 3, verse: 17, endVerse: 17 }, opCtx())),
  );
  await wait(150);
  assert.equal(fieldOf(root) === field, true, "the same field, not drawn again");
  assert.equal(root.querySelectorAll(".collection-page__members [data-row-key]").length, 2, "the change waits");
  field.blur();
  await until(() => root.querySelectorAll(".collection-page__members [data-row-key]").length === 3, 3000, "the change drawn");
  assert.equal(fieldOf(root) === field, false);
});
