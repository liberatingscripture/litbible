// Typing in a sheet stays one undo step (SH-39), driven in a browser DOM.
// Chrome ends the undo step being typed whenever the page removes a node,
// anywhere in it (measured: a text node's words changed in place, a node
// added, and an attribute set leave the step open; `textContent =` on an
// element holding words, even the same words, `remove()`, and
// `replaceChildren` close it). So nothing redrawn while the reader types may
// replace words that stand, or the reader's every letter is an undo of its
// own. These hold the pieces that redraw then: setWords, the formatting bar's
// Paragraph style button (every letter brings a selectionchange), and the
// editor's draw after each autosave. The page's own layout is held in
// desk-sheet-page-layout-dom.test.js.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";

globalThis.indexedDB = new IDBFactory();
globalThis.IDBKeyRange = IDBKeyRange;
// An open channel keeps node alive; the store here is never closed.
const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};

const { setWords } = await import("../src/scripts/desk/dom.js");
const { createSheetText } = await import("../src/scripts/desk/sheets/sheet-text.js");
const { openStore } = await import("../src/scripts/desk/store.js");
const { createSheetEditor } = await import("../src/scripts/desk/sheets/sheet-editor.js");

const storeCtx = () => ({ client: "web/test", contentVersion: "v1" });
const ctx = () => ({ now: new Date().toISOString(), ...storeCtx() });

async function until(fn, ms = 3000, what = "the condition") {
  const end = Date.now() + ms;
  while (!(await fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

/** Every node taken out of `root`'s tree from now on, named, until `stop`. */
function watchRemovals(root) {
  const removed = [];
  const name = (n) => (n.nodeType === 3 ? `text "${n.data}"` : `<${n.nodeName.toLowerCase()}${n.className ? ` class="${n.className}"` : ""}>`);
  const note = (records) => {
    for (const r of records) for (const n of r.removedNodes) removed.push(`${name(n)} from ${name(r.target)}`);
  };
  const watch = new MutationObserver(note);
  watch.observe(root, { childList: true, subtree: true });
  return {
    removed: () => {
      note(watch.takeRecords());
      return removed;
    },
    stop: () => watch.disconnect(),
  };
}

/** The caret one letter into `node`'s first text, told as the browser tells it. */
function caretIn(node, at = 1) {
  const r = document.createRange();
  r.setStart(node.firstChild, at);
  r.collapse(true);
  const sel = document.getSelection();
  sel.removeAllRanges();
  sel.addRange(r);
  document.dispatchEvent(new Event("selectionchange"));
}

let editor = null;
let text = null;
afterEach(() => {
  editor?.destroy();
  editor = null;
  text?.destroy();
  text = null;
});

test("setWords leaves words that stand alone, and changes a lone text node in place", () => {
  const span = document.createElement("span");
  document.body.replaceChildren(span);
  const seen = new MutationObserver(() => {});
  seen.observe(span, { childList: true, characterData: true, subtree: true });

  setWords(span, "Saved");
  assert.equal(span.textContent, "Saved", "an empty element takes the words");
  const node = span.firstChild;
  seen.takeRecords();

  setWords(span, "Saved");
  assert.equal(seen.takeRecords().length, 0, "the same words change nothing");

  setWords(span, "Saving…");
  assert.equal(span.textContent, "Saving…");
  assert.equal(span.firstChild === node, true, "the same text node, its words changed");
  assert.equal(span.childNodes.length, 1);
  assert.deepEqual(seen.takeRecords().map((r) => r.type), ["characterData"], "nothing added or taken out");

  setWords(span, "");
  assert.equal(span.textContent, "");
  assert.equal(span.firstChild === node, true, "emptied, the node stays for the next words");
  setWords(span, null);
  assert.equal(span.textContent, "", "null is no words");
  setWords(span, 3);
  assert.equal(span.textContent, "3");

  // An element of more than one node, or of an element, is given its words outright.
  span.innerHTML = "<b>Two</b> parts";
  setWords(span, "One");
  assert.equal(span.innerHTML, "One");
  span.innerHTML = "<b>Bold</b>";
  setWords(span, "Plain");
  assert.equal(span.innerHTML, "Plain");
  seen.disconnect();
});

test("the formatting bar's Paragraph style button keeps its words where the style is the same, and changes them in place where it isn't", () => {
  text = createSheetText({ html: "<p>One line</p><p>Two lines</p><h2>A heading</h2>", label: "Your text", placeholder: "", idPrefix: "u", onChange: () => {} });
  document.body.replaceChildren(text.el);
  const rich = text.el.querySelector(".desk-rich");
  const block = [...text.el.querySelectorAll("button")].find((b) => b.getAttribute("aria-label")?.startsWith("Paragraph style"));
  const label = block.querySelector(".desk-rich-tool__text");
  const [first, second] = rich.querySelectorAll("p");
  caretIn(first);
  assert.equal(label.textContent, "Paragraph");
  const node = label.firstChild;
  const watch = new MutationObserver(() => {});
  watch.observe(block, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["aria-label"] });

  // Each letter typed: the caret moves within its paragraph, and to another of the same style.
  caretIn(first, 3);
  caretIn(second, 2);
  assert.equal(watch.takeRecords().length, 0, "neither its words nor its name is set again");

  caretIn(rich.querySelector("h2"));
  assert.equal(label.textContent, "Heading");
  assert.equal(block.getAttribute("aria-label"), "Paragraph style: Heading");
  assert.equal(label.firstChild === node, true, "its words changed in place");
  assert.equal(
    watch.takeRecords().some((r) => r.type === "childList"),
    false,
    "nothing added to it or taken out",
  );
  watch.disconnect();
});

/**
 * The desk holds the page at true size, and the page has a height to lay
 * out, so it is drawn as pages (sheet-page-layout.js): each layout takes the
 * page numbers, and in Study the running head and foot, out and puts them
 * back.
 */
function standAsPages(t) {
  const proto = window.HTMLElement.prototype;
  const own = (name) => Object.getOwnPropertyDescriptor(proto, name);
  const was = { clientWidth: own("clientWidth"), offsetHeight: own("offsetHeight") };
  const stand = (name, cls, value) =>
    Object.defineProperty(proto, name, {
      configurable: true,
      get() {
        if (this.classList?.contains(cls)) return value;
        return was[name] ? was[name].get.call(this) : (Object.getOwnPropertyDescriptor(window.Element.prototype, name)?.get?.call(this) ?? 0);
      },
    });
  stand("clientWidth", "desk-sheet__desk", 1200);
  stand("offsetHeight", "desk-sheet__page", 1000);
  t.after(() => {
    for (const [name, d] of Object.entries(was)) {
      if (d) Object.defineProperty(proto, name, d);
      else delete proto[name];
    }
  });
}

// OS-21: Study's page carries the paper's running head and foot.
test("Study's page draws the paper's running head and foot, and a renamed sheet's head changes in place (OS-21)", async (t) => {
  standAsPages(t);
  const store = await openStore({ ctx: storeCtx });
  const sheet = createSheet({ title: "Tuesday", template: "blank", modules: [makeModule("text", { html: "<p>Welcome everyone by name.</p>" })] }, ctx());
  await store.save(sheet);
  editor = createSheetEditor({ store, ctx: storeCtx, idSuffix: "h", getSheet: () => sheet.id, setSheet: () => {}, askFirst: false });
  document.body.replaceChildren(editor.el);
  await until(() => editor.el.querySelector(".desk-sheet__page[data-paged] .sheet-page-head"), 3000, "the running head");
  await settle(300);
  const page = editor.el.querySelector(".desk-sheet__page");
  const head = page.querySelector(":scope > .sheet-page-head");
  const foot = page.querySelector(":scope > .sheet-page-foot");
  assert.equal(head.textContent, "Tuesday");
  assert.match(foot.textContent, /^1\nScripture and footnote quotations are from the LIT Bible \(litbible\.net\)/);
  assert.ok(foot.querySelector(".sheet-page-number"), "page 1's number is the foot's first line");
  const words = head.firstChild;

  const title = editor.el.querySelector(".desk-sheet__title");
  title.focus();
  const watch = watchRemovals(document.body);
  title.value = "Tuesday night";
  title.dispatchEvent(new Event("input", { bubbles: true }));
  await until(async () => (await store.get(sheet.id))?.title === "Tuesday night", 3000, "the rename's save");
  await until(() => head.textContent === "Tuesday night", 3000, "the head's new words");
  await settle(300);
  assert.ok(head.isConnected && head.firstChild === words, "the same head, its words changed in place");
  assert.deepEqual(watch.removed(), [], "no node taken out while the reader types");
  watch.stop();
});

// /sheets' own editor (onDone) has no row and draws no head or foot.
test("/sheets' own editor draws the page numbers alone", async (t) => {
  standAsPages(t);
  const store = await openStore({ ctx: storeCtx });
  const sheet = createSheet({ title: "Tuesday", template: "blank", modules: [makeModule("text", { html: "<p>Welcome.</p>" })] }, ctx());
  await store.save(sheet);
  editor = createSheetEditor({ store, ctx: storeCtx, idSuffix: "o", getSheet: () => sheet.id, setSheet: () => {}, askFirst: false, onDone: () => {} });
  document.body.replaceChildren(editor.el);
  await until(() => editor.el.querySelector(".desk-sheet__page[data-paged] .sheet-page-number"), 3000, "the page numbers");
  assert.equal(editor.el.querySelectorAll(".sheet-page-head, .sheet-page-foot").length, 0);
});

test("an autosave while the reader types takes no node out of the page, and lays the pages out no more (SH-39)", async (t) => {
  standAsPages(t);
  const store = await openStore({ ctx: storeCtx });
  const sheet = createSheet(
    {
      title: "Tuesday",
      template: "blank",
      modules: [makeModule("text", { html: "<h2>Opening</h2><p>Welcome everyone by name.</p>" }), makeModule("question", { html: "<p>What stands out to you?</p>", lines: 3 })],
    },
    ctx(),
  );
  await store.save(sheet);
  editor = createSheetEditor({ store, ctx: storeCtx, idSuffix: "u", getSheet: () => sheet.id, setSheet: () => {}, askFirst: false });
  document.body.replaceChildren(editor.el);
  await until(() => editor.el.querySelector(".desk-sheet__module .desk-rich p"), 3000, "the parts");
  // What the editor draws once, on opening, is drawn.
  await settle(300);
  const page = editor.el.querySelector(".desk-sheet__page");
  assert.equal(page.dataset.paged, "", "drawn as pages");
  assert.ok(page.querySelector(".sheet-page-number"), "with their numbers");

  const rich = editor.el.querySelector(".desk-sheet__module .desk-rich");
  const words = rich.querySelector("p");
  rich.focus();
  const watch = watchRemovals(document.body);
  // Three letters with pauses between, each one saved, as a slow typist's are.
  for (const letter of [" B", "r", "i"]) {
    const typed = letter.trim();
    rich.dispatchEvent(new KeyboardEvent("keydown", { key: typed, bubbles: true, cancelable: true }));
    rich.dispatchEvent(new InputEvent("beforeinput", { bubbles: true, cancelable: true, inputType: "insertText", data: typed }));
    words.firstChild.data += letter;
    caretIn(words, words.firstChild.data.length);
    rich.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: typed }));
    const sought = words.firstChild.data;
    await until(async () => JSON.stringify((await store.get(sheet.id))?.modules ?? []).includes(sought), 3000, `the save of “${sought}”`);
    // Past the layout's wait for a pause in typing.
    await settle(300);
  }
  assert.match(editor.el.textContent, /Saved/, "it said so");
  assert.deepEqual(watch.removed(), [], "no node taken out while the reader types");
  watch.stop();
});
