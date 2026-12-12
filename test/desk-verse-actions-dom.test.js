// The four actions across the verse menu's top, pressed (SITE-FEATHERBOA.md,
// "Beside scripture"; BS-02 to BS-06, BS-09): each does its usual thing in one
// press, then shows its choices beneath it, one action's at a time, with focus
// kept on the pressed button and its choices next in the tab order. Over the
// real chapter-tools.js, desk/actions.js and notebook store (fake-indexeddb),
// opened and pressed as a reader does. Compare words, ids and booleans, never
// two elements.

import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";
import { IDBFactory, IDBKeyRange } from "fake-indexeddb";
import { COLORS } from "../src/lib/desk-records.mjs";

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
// The CSS Custom Highlight API, which the desk needs before it offers Highlight.
CSS.highlights = new Map();
globalThis.Highlight = class Highlight {};

// A clipboard that keeps what is written, or refuses.
const clipboard = [];
let refuse = false;
Object.defineProperty(window.navigator, "clipboard", {
  configurable: true,
  value: {
    writeText: async (text) => {
      if (refuse) throw new Error("denied");
      clipboard.push(text);
    },
  },
});

const ctx = () => ({ client: "web/test", contentVersion: "v1" });
const menu = await import("./helpers/verse-menu.mjs");
const { act, choiceWords, openVerse, until } = menu;

menu.chapterPage();
const { openStore } = await import("../src/scripts/desk/store.js");
const { createHistory } = await import("../src/scripts/desk/history.js");
const { initActions, lastHighlightColor } = await import("../src/scripts/desk/actions.js");
const { hideUndo } = await import("../src/scripts/desk/undo-bar.js");
const { followBookmark, initBookmarkFollow, restingId, stopFollowing } = await import("../src/scripts/desk/bookmark-follow.js");
const { cantStopWords, followLinkButton } = await import("../src/scripts/desk/bookmark-stop.js");
const { createRecord: makeRecord } = await import("../src/lib/desk-records.mjs");

const store = await openStore({ ctx });
createHistory({ store, ctx });
initActions({ store, ctx, showVerse: () => {} });
// The page follows the reader, as a chapter's page does: a bookmark that moves
// offers "Start following," and one can be followed.
initBookmarkFollow({ store, ctx });

const recordsOn = async (kind, verse) => (await store.byChapter("john", 3)).filter((r) => r.kind === kind && r.verse === verse);
const choiceButton = (panel, words) => [...panel.querySelectorAll(".lit-panel__choices button")].find((b) => b.textContent.trim() === words);
/** What each choice is called, its own name where its words are short. */
const choiceNames = (panel) => [...panel.querySelectorAll(".lit-panel__choices button")].map((b) => b.getAttribute("aria-label") ?? b.textContent.trim());
/** Bookmark's lines, each as its kind and its buttons' words (BVJ, 2026-12-07). */
const bookmarkLines = (panel) =>
  [...panel.querySelectorAll(".lit-panel__choices .desk-bookmark-choice")].map((l) => [
    `${l.querySelector(".desk-bookmark-kind").textContent} (${l.querySelector(".desk-bookmark-glyph").getAttribute("class").match(/--(\w+)$/)[1]})`,
    ...[...l.querySelectorAll("button")].map((b) => b.textContent.trim()),
  ]);
const said = (words) => [...document.querySelectorAll('[role="status"]')].some((el) => el.textContent === words);

beforeEach(() => {
  menu.chapterPage();
  hideUndo();
  clipboard.length = 0;
  refuse = false;
});

test("BS-05 (Q170): Copy copies nothing, opens Copy text, Copy link, and Copy with footnotes beneath it, and focus goes to Copy text", async () => {
  const panel = await openVerse(14);
  const copy = act(panel, "copy");
  copy.focus();
  copy.click();
  await until(() => choiceWords(panel).length === 3, "Copy's choices");
  assert.equal(clipboard.length, 0, "the press copied nothing");
  assert.equal(copy.textContent.trim(), "Copy", "Copy keeps its word");
  assert.equal(copy.getAttribute("aria-expanded"), "true");
  assert.equal(copy.hasAttribute("aria-haspopup"), false, "a disclosure, not a menu");
  assert.deepEqual(choiceWords(panel), ["Copy text", "Copy link", "Copy with footnotes"]);
  assert.equal(document.activeElement === choiceButton(panel, "Copy text"), true, "focus is on Copy text");
  assert.equal(copy.nextElementSibling?.classList.contains("lit-panel__choices"), true, "its choices come next in the tab order");

  choiceButton(panel, "Copy text").click();
  await until(() => clipboard.length === 1, "the text");
  assert.match(clipboard[0], /\n— John 3:14 \(LIT\)\nhttp:\/\/localhost\/john-3#v14$/, "the words, the reference and the link");
  await until(() => said("Copied."), "what the press did, said");
  assert.equal(choiceButton(panel, "Copied") !== undefined, true, "the choice says what it did");
  await until(() => !panel.isConnected, "the menu to close a beat later");
});

test("Copy link and Copy with footnotes copy the link and the handout", async () => {
  let panel = await openVerse(14);
  act(panel, "copy").click();
  await until(() => choiceButton(panel, "Copy link"), "Copy's choices");
  choiceButton(panel, "Copy link").click();
  await until(() => clipboard.length === 1, "the link");
  assert.equal(clipboard[0], "http://localhost/john-3#v14");
  await until(() => !panel.isConnected, "the menu to close");
  menu.chapterPage();
  panel = await openVerse(14);
  act(panel, "copy").click();
  await until(() => choiceButton(panel, "Copy with footnotes"), "Copy's choices");
  choiceButton(panel, "Copy with footnotes").click();
  await until(() => clipboard.length === 2, "the handout");
  assert.match(clipboard[1], /John 3:14/);
});

test("a copy closes only its own menu: the next verse's, opened within the beat, stays open", async () => {
  const panel = await openVerse(14);
  act(panel, "copy").click();
  await until(() => choiceButton(panel, "Copy link"), "Copy's choices");
  choiceButton(panel, "Copy link").click();
  await until(() => clipboard.length === 1, "the link");
  const next = await openVerse(16);
  assert.equal(panel.isConnected, false, "the first menu gave way to the next");
  assert.ok(next, "the next verse's menu opened");
  await settle(800);
  assert.equal(next.isConnected, true, "still open once the first copy's beat has passed");
});

test("Escape in Copy's choices puts them away and returns focus to Copy, leaving the menu open", async () => {
  const panel = await openVerse(14);
  const copy = act(panel, "copy");
  copy.click();
  await until(() => choiceWords(panel).length === 3, "Copy's choices");
  choiceButton(panel, "Copy text").dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(copy.getAttribute("aria-expanded"), "false");
  assert.equal(choiceWords(panel).length, 0);
  assert.equal(document.activeElement === copy, true, "focus back on Copy");
  assert.equal(panel.isConnected, true, "the menu stays");
});

test("a copy the browser refuses says so on the choice that copied", async () => {
  refuse = true;
  const panel = await openVerse(14);
  act(panel, "copy").click();
  await until(() => choiceButton(panel, "Copy text"), "Copy's choices");
  choiceButton(panel, "Copy text").click();
  await until(() => choiceButton(panel, "Couldn’t copy. Try selecting the text."), "the reason, on the choice");
  assert.equal(panel.isConnected, true, "the menu stays open");
});

test("BS-02: one action's choices at a time: a press of another puts the first's away", async () => {
  const panel = await openVerse(12);
  const copy = act(panel, "copy");
  copy.click();
  await until(() => choiceWords(panel).includes("Copy link"), "Copy's choices");
  const highlight = act(panel, "highlight");
  highlight.click();
  await until(() => panel.querySelector(".lit-panel__choices .desk-hl-dot"), "Highlight's choices");
  assert.equal(copy.getAttribute("aria-expanded"), "false");
  assert.equal(copy.textContent.trim(), "Copy");
  assert.equal(highlight.getAttribute("aria-expanded"), "true");
  assert.equal(choiceWords(panel).includes("Copy link"), false);
  assert.equal(highlight.nextElementSibling?.classList.contains("lit-panel__choices"), true);
  assert.equal(panel.querySelectorAll(".lit-panel__choices").length, 1);
});

test("BS-03: Highlight's choices are the four colors, named in words, the one used pressed, then Remove highlight, which takes it off and closes the menu", async () => {
  const panel = await openVerse(20);
  act(panel, "highlight").click();
  await until(() => panel.querySelector(".desk-hl-dot"), "the colors");
  const [made] = await recordsOn("highlight", 20);
  assert.ok(made, "one press highlighted the verse");
  const dots = [...panel.querySelectorAll(".desk-hl-dot")];
  assert.deepEqual(dots.map((d) => d.getAttribute("aria-label")), COLORS.map((c) => `Highlight ${c}`));
  assert.deepEqual(dots.filter((d) => d.getAttribute("aria-pressed") === "true").map((d) => d.dataset.color), [made.color]);
  const remove = choiceButton(panel, "Remove highlight");
  assert.equal(remove?.hidden, false);
  remove.click();
  await until(() => !panel.isConnected, "the menu to close");
  await until(async () => (await recordsOn("highlight", 20)).length === 0, "the highlight to be taken off");
});

test("BS-04: Bookmark adds one to a verse with none and opens its form; on a verse with one, the press shows its choices beneath", async () => {
  let panel = await openVerse(5);
  act(panel, "bookmark").click();
  await until(() => menu.currentPanel()?.kind === "bookmark-form", "the bookmark's form");
  const [made] = await recordsOn("bookmark", 5);
  assert.ok(made, "one press added a bookmark");
  assert.equal(made.follow === true, false, "one that stays put");
  menu.closePanel({ force: true });

  panel = await openVerse(5);
  const bookmark = act(panel, "bookmark");
  bookmark.click();
  await until(() => choiceWords(panel).length > 0, "Bookmark's choices");
  assert.equal(bookmark.getAttribute("aria-expanded"), "true");
  // A line for each kind, the one it holds and the one it lacks, which says which Add bookmark adds.
  assert.deepEqual(bookmarkLines(panel), [
    ["Stays put (stays)", "Remove", "Edit…"],
    ["Moves (absent)", "Add bookmark"],
  ]);
  assert.deepEqual(choiceNames(panel), ["Remove bookmark that stays put", "Edit bookmark that stays put…", "Add bookmark that moves"]);
  assert.equal(panel.querySelector(".desk-bookmark-kind").getAttribute("aria-hidden"), "true", "each button names its kind");
  assert.equal((await recordsOn("bookmark", 5)).length, 1, "the press added nothing");
  // Add bookmark adds the kind the verse lacks, one that moves, and opens its form.
  choiceButton(panel, "Add bookmark").click();
  await until(() => menu.currentPanel()?.kind === "bookmark-form", "the new one's form");
  assert.deepEqual((await recordsOn("bookmark", 5)).map((b) => b.follow === true).sort(), [false, true]);
  menu.closePanel({ force: true });
});

test("Q484: on a verse holding a bookmark that moves, Bookmark shows its lines, Start following among them", async () => {
  // BVJ, 2026-12-05: "when a verse is full of bookmarks, the bookmark button
  // doesn't work but it doesn't tell you why." Start following's name read a
  // variable Q413 took away, so any verse with a bookmark that moves, where
  // this page follows the reader, threw before the lines were drawn.
  let panel = await openVerse(8);
  act(panel, "bookmark").click();
  await until(() => menu.currentPanel()?.kind === "bookmark-form", "the bookmark's form");
  menu.closePanel({ force: true });
  panel = await openVerse(8);
  act(panel, "bookmark").click();
  await until(() => choiceWords(panel).length > 0, "Bookmark's choices");
  choiceButton(panel, "Add bookmark").click();
  await until(() => menu.currentPanel()?.kind === "bookmark-form", "the moving one's form");
  menu.closePanel({ force: true });

  panel = await openVerse(8);
  act(panel, "bookmark").click();
  await until(() => choiceWords(panel).length > 0, "Bookmark's choices on a full verse");
  // One line a kind, what stays put first (BVJ, 2026-12-07: the menu "needs work"
  // when a verse holds more than one), Edit beside Remove (BVJ, 2026-11-04).
  assert.deepEqual(bookmarkLines(panel), [
    ["Stays put (stays)", "Remove", "Edit…"],
    ["Moves (moves)", "Remove", "Edit…", "Start following"],
  ]);
  assert.deepEqual(choiceNames(panel), [
    "Remove bookmark that stays put",
    "Edit bookmark that stays put…",
    "Remove bookmark that moves",
    "Edit bookmark that moves…",
    "Start following bookmark that moves",
  ]);
  menu.closePanel({ force: true });
});

/** A bookmark written straight to the notebook on John 3:`verse`, as a sync or a follow leaves one. */
async function putBookmark(verse, follow) {
  const record = makeRecord("bookmark", { bookKey: "john", chapter: 3, verse, endVerse: verse, ...(follow ? { follow: true } : {}) }, { now: new Date().toISOString(), ...ctx() });
  await store.change(() => ({ put: [record], remove: [] }));
  return record;
}

test("Q485: the bookmark this tab follows counts as its verse's one that moves", async () => {
  // BVJ, 2026-12-05: with one that stays put and the followed one resting on a
  // verse, "Add bookmark" made a second that moves. "Yes it should count."
  await putBookmark(12, false);
  const followed = await putBookmark(12, true);
  followBookmark(followed);
  assert.equal(restingId(), followed.id);
  const panel = await openVerse(12);
  act(panel, "bookmark").click();
  await until(() => choiceWords(panel).length > 0, "Bookmark's choices");
  assert.deepEqual(bookmarkLines(panel), [
    ["Stays put (stays)", "Remove", "Edit…"],
    ["Following (resting)", "Leave it here", "Edit…"],
  ], "no Add bookmark: the verse holds one of each");
  assert.deepEqual(choiceNames(panel).slice(2), ["Leave it here", "Edit bookmark you’re following…"]);
  const leaveHere = choiceButton(panel, "Leave it here");
  assert.equal(leaveHere.getAttribute("aria-disabled"), null, "nothing else moves here, so it may be left");
  assert.equal(document.getElementById(leaveHere.getAttribute("aria-describedby"))?.textContent, "It’s resting here while it follows you.");
  menu.closePanel({ force: true });

  // Resting alone, it leaves room for one that stays put, its switch fixed.
  await putBookmark(13, true).then((r) => followBookmark(r));
  const alone = await openVerse(13);
  act(alone, "bookmark").click();
  await until(() => choiceWords(alone).length > 0, "Bookmark's choices");
  assert.deepEqual(bookmarkLines(alone), [
    ["Stays put (absent)", "Add bookmark"],
    ["Following (resting)", "Leave it here", "Edit…"],
  ]);
  assert.equal(choiceNames(alone)[0], "Add bookmark that stays put");
  choiceButton(alone, "Add bookmark").click();
  await until(() => menu.currentPanel()?.kind === "bookmark-form", "the new one's form");
  assert.deepEqual((await recordsOn("bookmark", 13)).map((b) => b.follow === true).sort(), [false, true]);
  menu.closePanel({ force: true });
  stopFollowing();
});

test("Q485: the followed bookmark can't be left on a verse that already has one that moves, in the menu or the Notebook", async () => {
  // BVJ, 2026-12-05: "it can't be made to stop following if there is already
  // a moving mark there." It lands there as the reader reads, and goes on.
  await putBookmark(14, false);
  await putBookmark(14, true);
  const followed = await putBookmark(14, true);
  followBookmark(followed);
  const panel = await openVerse(14);
  act(panel, "bookmark").click();
  await until(() => choiceWords(panel).length > 0, "Bookmark's choices");
  const leave = choiceButton(panel, "Leave it here");
  assert.equal(leave.getAttribute("aria-disabled"), "true");
  const why = document.getElementById(leave.getAttribute("aria-describedby"));
  assert.match(why.textContent, /This verse already has a bookmark that moves, so it can’t be left here\.$/);
  leave.click();
  assert.equal(restingId(), followed.id, "the press stops nothing");
  menu.closePanel({ force: true });

  // The Notebook row's "Stop following" says why in the bar, and it follows on.
  const link = followLinkButton(followed, "John 3:14");
  document.body.append(link);
  assert.equal(link.textContent, "Stop following");
  link.click();
  await until(() => document.querySelector(".desk-undo__text")?.textContent === cantStopWords(followed), "the bar's reason");
  assert.equal(restingId(), followed.id);
  assert.equal(cantStopWords(followed), "John 3:14 already has a bookmark that moves, so this one can’t stop following there. Read on to another verse first.");
  link.remove();
  stopFollowing();
});

test("BS-06: Note opens the note editor in the menu's place", async () => {
  const panel = await openVerse(6);
  const note = act(panel, "note");
  note.click();
  await until(() => menu.currentPanel()?.kind === "note-editor", "the note editor");
  assert.equal(panel.isConnected, false, "the editor took the menu's place");
  menu.closePanel({ force: true });
});

test("BS-09: the selection panel's Highlight marks the words, keeps the panel open on the colors, and clears the selection", async () => {
  const panel = await menu.selectVerses(8);
  assert.ok(panel, "the selection panel opened");
  act(panel, "highlight").click();
  await until(() => panel.querySelector(".desk-hl-dot"), "the colors");
  assert.equal((await recordsOn("highlight", 8)).length, 1);
  assert.equal(document.getSelection().rangeCount, 0, "the selection is cleared, so the color shows");
  document.dispatchEvent(new window.Event("selectionchange"));
  await settle(260);
  assert.equal(panel.isConnected, true, "pressed, it stays though the selection has gone");
});

test("the last color used is the color of the highlight made or changed last, else the first color", () => {
  const h = (color, modified) => ({ kind: "highlight", color, modified });
  assert.equal(lastHighlightColor([]), COLORS[0]);
  assert.equal(lastHighlightColor(null), COLORS[0]);
  assert.equal(lastHighlightColor([h("green", "2026-11-01T00:00:00Z"), h("pink", "2026-11-03T00:00:00Z"), h("blue", "2026-11-02T00:00:00Z")]), "pink");
  // Only highlights count, and only a color the site draws.
  assert.equal(lastHighlightColor([h("blue", "2026-11-01T00:00:00Z"), { kind: "note", color: "pink", modified: "2026-11-05T00:00:00Z" }, h("plaid", "2026-11-06T00:00:00Z")]), "blue");
});
