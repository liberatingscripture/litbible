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
const { createCollection, ruleFor } = await import("../src/lib/desk-collections.mjs");
const { planSave } = await import("../src/lib/desk-store-core.mjs");
const { getSetting, setSetting } = await import("../src/scripts/desk/note-settings.js");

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

/** Bookmark's Name field, under its line on a verse with none (E324). */
const nameField = (panel) => panel.querySelector(".lit-panel__choices .desk-save-choices__input");

test("BS-04, E324: Bookmark on a verse with none offers a name, and Add bookmark adds it and closes the menu", async () => {
  let panel = await openVerse(5);
  const bookmark = act(panel, "bookmark");
  bookmark.click();
  await until(() => nameField(panel), "Bookmark's choices");
  assert.equal(bookmark.getAttribute("aria-expanded"), "true");
  assert.equal(panel.querySelector(".desk-save-choices__lead").textContent, "A bookmark at John 3:5.");
  const name = nameField(panel);
  assert.equal(name.value, "Bookmark 1", "the next free name, ready to type over");
  assert.equal(document.activeElement === name, true, "focus in the name");
  assert.equal(document.getElementById(name.id) !== null && panel.querySelector(`label[for="${name.id}"]`).textContent, "Name");
  assert.deepEqual(choiceWords(panel).filter((w) => w === "Add bookmark"), ["Add bookmark"]);
  assert.equal((await recordsOn("bookmark", 5)).length, 0, "the press added nothing");

  choiceButton(panel, "Add bookmark").click();
  await until(() => !panel.isConnected, "the menu to close");
  const [made] = await recordsOn("bookmark", 5);
  assert.ok(made, "Add bookmark added one");
  assert.equal(made.follow, true, "every bookmark moves");
  assert.equal(made.name, "Bookmark 1");
  await until(() => document.querySelector(".desk-undo__text")?.textContent === "Bookmark “Bookmark 1” added at John 3:5.", "the bar");

  // On a verse with one, the press shows its line: its name, Remove, Edit…, Start following.
  panel = await openVerse(5);
  act(panel, "bookmark").click();
  await until(() => choiceWords(panel).length > 0, "Bookmark's choices");
  assert.equal(nameField(panel), null, "no second bookmark on a verse");
  assert.deepEqual(bookmarkLines(panel), [["Bookmark 1 (moves)", "Remove", "Edit…", "Start following"]]);
  assert.deepEqual(choiceNames(panel), [
    "Remove bookmark “Bookmark 1”",
    "Edit bookmark “Bookmark 1”…",
    "Start following bookmark “Bookmark 1”",
  ]);
  assert.equal(panel.querySelector(".desk-bookmark-kind").getAttribute("aria-hidden"), "true", "each button names its bookmark");
  menu.closePanel({ force: true });
});

test("E324: a name taken, ignoring case, is said under the field and nothing is written; Enter adds one that's free", async () => {
  const panel = await openVerse(7);
  act(panel, "bookmark").click();
  await until(() => nameField(panel), "Bookmark's choices");
  const name = nameField(panel);
  assert.equal(name.value, "Bookmark 2", "numbered past the one John 3:5 has");
  name.value = "  bookmark 1 ";
  const add = choiceButton(panel, "Add bookmark");
  add.click();
  const error = panel.querySelector(".lit-panel__choices .desk-editor__error");
  await until(() => error && !error.hidden, "the reason");
  assert.equal(error.textContent, "You already have a bookmark named “bookmark 1.”");
  assert.equal(panel.isConnected, true, "the menu stays open");
  assert.equal(add.getAttribute("aria-disabled"), null, "the button is ready again");
  assert.equal((await recordsOn("bookmark", 7)).length, 0, "nothing written");

  name.value = "Sermon prep";
  name.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  await until(() => !panel.isConnected, "the menu to close");
  assert.deepEqual((await recordsOn("bookmark", 7)).map((b) => b.name), ["Sermon prep"]);
});

test("Q484: Start following on a verse's bookmark follows it and closes the menu", async () => {
  // BVJ, 2026-12-05: "when a verse is full of bookmarks, the bookmark button
  // doesn't work but it doesn't tell you why." Start following's name read a
  // variable Q413 took away, so a verse with a bookmark, where this page
  // follows the reader, threw before its line was drawn.
  const panel = await openVerse(7);
  act(panel, "bookmark").click();
  await until(() => choiceWords(panel).length > 0, "Bookmark's choices");
  assert.deepEqual(bookmarkLines(panel), [["Sermon prep (moves)", "Remove", "Edit…", "Start following"]]);
  const [held] = await recordsOn("bookmark", 7);
  choiceButton(panel, "Start following").click();
  await until(() => !panel.isConnected, "the menu to close");
  assert.equal(restingId(), held.id, "this tab follows it now");
  stopFollowing();
});

/** A bookmark written straight to the notebook on John 3:`verse`, as a sync or a follow leaves one. */
async function putBookmark(verse, name) {
  const record = makeRecord("bookmark", { bookKey: "john", chapter: 3, verse, endVerse: verse, follow: true, name }, { now: new Date().toISOString(), ...ctx() });
  await store.change(() => ({ put: [record], remove: [] }));
  return record;
}

test("Q485: the bookmark this tab follows counts as its verse's bookmark", async () => {
  // BVJ, 2026-12-05: with the followed one resting on a verse, "Add bookmark"
  // made a second there. "Yes it should count."
  const followed = await putBookmark(12, "Followed");
  followBookmark(followed);
  assert.equal(restingId(), followed.id);
  const panel = await openVerse(12);
  act(panel, "bookmark").click();
  await until(() => choiceWords(panel).length > 0, "Bookmark's choices");
  assert.equal(nameField(panel), null, "no Add bookmark: the verse holds one");
  assert.deepEqual(bookmarkLines(panel), [["Followed (resting)", "Leave it here", "Edit…"]]);
  assert.deepEqual(choiceNames(panel), ["Leave it here", "Edit bookmark “Followed” you’re following…"]);
  const leaveHere = choiceButton(panel, "Leave it here");
  assert.equal(leaveHere.getAttribute("aria-disabled"), null, "nothing else is here, so it may be left");
  assert.equal(document.getElementById(leaveHere.getAttribute("aria-describedby"))?.textContent, "It’s resting here while it follows you.");
  menu.closePanel({ force: true });
  stopFollowing();
});

test("Q485: the followed bookmark can't be left on a verse that already has one, in the menu or the Notebook", async () => {
  // BVJ, 2026-12-05: "it can't be made to stop following if there is already
  // a moving mark there." It lands there as the reader reads, and goes on.
  await putBookmark(14, "Already here");
  const followed = await putBookmark(14, "Following me");
  followBookmark(followed);
  const panel = await openVerse(14);
  act(panel, "bookmark").click();
  await until(() => choiceWords(panel).length > 0, "Bookmark's choices");
  assert.deepEqual(bookmarkLines(panel), [
    ["Already here (moves)", "Remove", "Edit…", "Start following"],
    ["Following me (resting)", "Leave it here", "Edit…"],
  ]);
  const leave = choiceButton(panel, "Leave it here");
  assert.equal(leave.getAttribute("aria-disabled"), "true");
  const why = document.getElementById(leave.getAttribute("aria-describedby"));
  assert.match(why.textContent, /This verse already has a bookmark, so it can’t be left here\.$/);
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
  assert.equal(cantStopWords(followed), "John 3:14 already has a bookmark, so this one can’t stop following there. Read on to another verse first.");
  link.remove();
  stopFollowing();
});

/* ── Save (E324; BVJ's "Way B," with its own Save button) ─────────────── */

const actWord = (button) => [...button.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();

test("E324: Save shows its choices and writes nothing; its Save button saves with nothing picked and closes the menu", async () => {
  let panel = await openVerse(20);
  const save = act(panel, "save");
  await until(() => actWord(save) === "Save", "Save's word");
  save.click();
  await until(() => choiceButton(panel, "Save"), "Save's choices");
  assert.equal(save.getAttribute("aria-expanded"), "true");
  assert.equal(panel.querySelector(".desk-save-choices__lead").textContent, "Save John 3:20 to your Notebook.");
  // BVJ, 2026-12-13: “labels should only display on footnotes that have been saved,” then “same with passages.”
  assert.equal(panel.querySelector(".lit-panel__choices .desk-labels-boxes:not(.desk-save-collections)"), null, "no labels on verses not saved yet");
  assert.ok(panel.querySelector(".lit-panel__choices .desk-save-collections"), "Collections still");
  const button = choiceButton(panel, "Save");
  assert.equal(document.activeElement === button, true, "focus on Save, so Enter saves");
  assert.equal(button.getAttribute("aria-label"), "Save John 3:20 to your Notebook");
  assert.equal(choiceButton(panel, "Unsave"), undefined, "nothing to unsave yet");
  assert.equal((await recordsOn("savedPassage", 20)).length, 0, "the press saved nothing");

  button.click();
  await until(() => !panel.isConnected, "the menu to close");
  const [made] = await recordsOn("savedPassage", 20);
  assert.ok(made, "saved");
  assert.deepEqual([made.verse, made.endVerse, made.labels], [20, 20, []]);
  await until(() => document.querySelector(".desk-undo__text")?.textContent === "John 3:20 saved.", "the bar");

  // On verses saved exactly, the top line reads "Saved," and Unsave sits beside Save.
  panel = await openVerse(20);
  const again = act(panel, "save");
  await until(() => actWord(again) === "Saved", "Saved");
  again.click();
  await until(() => choiceButton(panel, "Unsave"), "Saved's choices");
  assert.equal(panel.querySelector(".desk-save-choices__lead"), null, "no lead: it is saved already");
  assert.ok(panel.querySelector(".lit-panel__choices .desk-labels-boxes:not(.desk-save-collections) .desk-labels__input"), "saved, it shows its labels, with New label");
  assert.deepEqual(choiceNames(panel).slice(-2), ["Unsave John 3:20", "Save changes to John 3:20"]);
  choiceButton(panel, "Unsave").click();
  await until(() => !panel.isConnected, "the menu to close");
  assert.equal((await recordsOn("savedPassage", 20)).length, 0, "in the trash");
  await until(() => document.querySelector(".desk-undo__text")?.textContent === "John 3:20 unsaved.", "the bar");
});

/** Save a verse plainly through the menu, as a reader would. */
async function saveVerse(verse) {
  const panel = await openVerse(verse);
  act(panel, "save").click();
  await until(() => choiceButton(panel, "Save"), "Save's choices");
  choiceButton(panel, "Save").click();
  await until(() => !panel.isConnected, "the menu to close");
}

/** The menu on a verse saved exactly, its Saved pressed: where labels show (BVJ, 2026-12-13). */
async function openSaved(verse) {
  const panel = await openVerse(verse);
  const saved = act(panel, "save");
  await until(() => actWord(saved) === "Saved", "Saved");
  saved.click();
  await until(() => choiceButton(panel, "Unsave"), "Saved's choices");
  return panel;
}

test("E324: a label made in Saved's choices and the label on the saved passage are one write, and one Undo takes back both", async () => {
  await saveVerse(22);
  const panel = await openSaved(22);
  const labelsBox = panel.querySelector(".lit-panel__choices .desk-labels-boxes:not(.desk-save-collections)");
  labelsBox.querySelector(".desk-labels__input").value = "Nicodemus";
  labelsBox.querySelector(".desk-labels__new").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  const ticked = [...labelsBox.querySelectorAll(".desk-labels__list input[type=checkbox]")].filter((b) => b.checked);
  assert.deepEqual(ticked.map((b) => b.parentElement.textContent), ["Nicodemus"], "made at Save, ticked now");
  assert.equal((await store.all()).some((r) => r.kind === "label" && r.name === "Nicodemus"), false, "not made yet");

  choiceButton(panel, "Save").click();
  await until(() => !panel.isConnected, "the menu to close");
  const label = (await store.all()).find((r) => r.kind === "label" && r.name === "Nicodemus");
  assert.ok(label, "the label is made");
  const [made] = await recordsOn("savedPassage", 22);
  assert.deepEqual(made.labels, [label.id]);
  await until(() => document.querySelector(".desk-undo__text")?.textContent === "Saved passage on John 3:22 updated.", "the bar");
  document.querySelector(".desk-undo__undo").click();
  await until(async () => (await recordsOn("savedPassage", 22))[0]?.labels.length === 0, "the undo");
  assert.equal((await store.all()).some((r) => r.kind === "label" && r.name === "Nicodemus"), false, "the label goes too");
  assert.equal((await recordsOn("savedPassage", 22)).length, 1, "the passage stays saved");
});

// BVJ, 2026-12-12: "The “Add every saved passage labeled X automatically”
// should be included from the beginning."
test("E324: under a label ticked, Saved's choices offer its collections' rules, written with the label as one Undo", async () => {
  const lent = await store.save(makeRecord("label", { name: "Lent" }, { now: new Date().toISOString(), ...ctx() }));
  const readings = createCollection({ name: "Lent readings", members: [] }, { now: new Date().toISOString(), ...ctx() });
  await store.change(async () => planSave(readings));
  const rules = (panel) => [...panel.querySelectorAll(".lit-panel__choices .desk-labels__rules .desk-labels__for")].map((p) => p.textContent);
  const rule = async () => ruleFor(await store.get(readings.id), { kind: "savedPassage", label: lent.id }, await store.all());
  try {
    await saveVerse(24);
    const panel = await openSaved(24);
    assert.deepEqual(rules(panel), [], "no label ticked, so no rules");
    const lentBox = [...panel.querySelectorAll(".lit-panel__choices .desk-labels-boxes input[type=checkbox]")].find((b) => b.parentElement.textContent === "Lent");
    lentBox.checked = true;
    lentBox.dispatchEvent(new Event("change", { bubbles: true }));
    assert.deepEqual(rules(panel), ["Add every saved passage labeled Lent automatically"]);
    const [ruleBox] = panel.querySelectorAll(".lit-panel__choices .desk-labels__rules input[type=checkbox]");
    assert.equal(ruleBox.parentElement.textContent, "Lent readings");
    assert.equal(ruleBox.checked, false);
    ruleBox.checked = true;
    ruleBox.dispatchEvent(new Event("change", { bubbles: true }));
    assert.equal(await rule(), null, "nothing written before Save");

    choiceButton(panel, "Save").click();
    await until(() => !panel.isConnected, "the menu to close");
    const [made] = await recordsOn("savedPassage", 24);
    assert.deepEqual(made.labels, [lent.id]);
    assert.ok(await rule(), "the collection adds every saved passage labeled Lent");
    await until(() => document.querySelector(".desk-undo__text")?.textContent.startsWith("Saved passage on John 3:24 updated. "), "the bar");
    assert.equal(document.querySelector(".desk-undo__text").textContent, "Saved passage on John 3:24 updated. 1 saved passage labeled Lent added to Lent readings, and new ones will be.");
    assert.ok(document.querySelector(".desk-undo__link"), "with the collection's link");

    document.querySelector(".desk-undo__undo").click();
    await until(async () => (await recordsOn("savedPassage", 24))[0]?.labels.length === 0, "the undo");
    assert.equal(await rule(), null, "the rule goes with it: one step back");
  } finally {
    await store.remove(readings.id);
    await store.remove(lent.id);
  }
});

// BVJ, 2026-12-12: "Adding to a collection should not require interacting
// with the undo bar. It should be part of the menu itself." and "just
// notebook or both": Save's Collections boxes, written with the saved passage.
test("E324: Save's choices end with Collections; one ticked takes the new saved passage, as one Undo", async () => {
  const advent = createCollection({ name: "Advent", members: [] }, { now: new Date().toISOString(), ...ctx() });
  await store.change(async () => planSave(advent));
  try {
    const panel = await openVerse(28);
    act(panel, "save").click();
    await until(() => choiceButton(panel, "Save"), "Save's choices");
    const group = panel.querySelector(".lit-panel__choices .desk-save-collections");
    assert.equal(group.querySelector(".desk-labels-boxes__head").textContent, "Collections");
    const [box] = group.querySelectorAll(".desk-labels__list input[type=checkbox]");
    assert.equal(box.parentElement.textContent, "Advent");
    assert.equal(box.checked, false, "a collection is never asked for");
    box.checked = true;
    box.dispatchEvent(new Event("change", { bubbles: true }));

    choiceButton(panel, "Save").click();
    await until(() => !panel.isConnected, "the menu to close");
    const [made] = await recordsOn("savedPassage", 28);
    assert.ok(made, "saved to the Notebook");
    const members = (await store.get(advent.id)).members;
    assert.deepEqual(members.map((m) => [m.type, m.recordId]), [["item", made.id]]);
    await until(() => document.querySelector(".desk-undo__text")?.textContent === "John 3:28 saved to your Notebook and “Advent.”", "the bar");
    assert.ok(document.querySelector(".desk-undo__link"), "with the collection's link");

    document.querySelector(".desk-undo__undo").click();
    await until(async () => (await recordsOn("savedPassage", 28)).length === 0, "the undo");
    assert.deepEqual((await store.get(advent.id)).members, [], "both, one step back");
  } finally {
    await store.remove(advent.id);
  }
});

// BVJ, 2026-12-12: "There should be no link whatsoever between saved passages and bookmarks."
test("E324: saved passages hidden have a setting of their own, and a passage saved then says so with Show saved passages", async () => {
  setSetting("saved", "off");
  try {
    const panel = await openVerse(26);
    act(panel, "save").click();
    await until(() => choiceButton(panel, "Save"), "Save's choices");
    choiceButton(panel, "Save").click();
    await until(() => !panel.isConnected, "the menu to close");
    await until(() => document.querySelector(".desk-undo__text")?.textContent.startsWith("John 3:26 saved."), "the bar");
    assert.equal(
      document.querySelector(".desk-undo__text").textContent,
      "John 3:26 saved. It’s hidden because your saved passages are still hidden from when you hid your marks.",
    );
    const show = document.querySelector(".desk-undo__undo");
    assert.equal(show.textContent, "Show saved passages");
    assert.equal(getSetting("bookmarks"), "on", "the bookmarks' setting is none of its business");
    show.click();
    assert.equal(getSetting("saved"), "on");
  } finally {
    setSetting("saved", "on");
  }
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

/** Press the mouse on an element, as a reader would; whether the panel held the press back. */
function heldBack(el) {
  const down = new window.MouseEvent("mousedown", { bubbles: true, cancelable: true });
  el.dispatchEvent(down);
  return down.defaultPrevented;
}

// BDR, 2026-12-13: “the convention for those kinds of fields on the web and in
// apps is to type into them and then ‘Add’ adds them.”
test("E325: in the selection panel a press reaches a field that takes typing, and a button's is still held back to keep the selection", async () => {
  await saveVerse(9);
  let panel = await menu.selectVerses(9);
  const saved = act(panel, "save");
  await until(() => actWord(saved) === "Saved", "Saved");
  assert.equal(heldBack(saved), true, "a button's press is held back, so the selection stays");
  saved.click();
  await until(() => choiceButton(panel, "Unsave"), "Saved's choices");
  const labelsBox = panel.querySelector(".lit-panel__choices .desk-labels-boxes:not(.desk-save-collections)");
  const input = labelsBox.querySelector(".desk-labels__input");
  assert.equal(heldBack(input), false, "the New label field takes the press, so a click puts the cursor there");
  assert.equal(heldBack(labelsBox.querySelector(".desk-labels__new button")), true, "Add's press is held back");

  // The field takes the selection away; the panel, pressed, stays open.
  input.focus();
  document.getSelection().removeAllRanges();
  document.dispatchEvent(new window.Event("selectionchange"));
  await settle(260);
  assert.equal(panel.isConnected, true, "the panel stays though the field took the selection");
  input.value = "Nicodemus";
  labelsBox.querySelector(".desk-labels__new").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  const ticked = [...labelsBox.querySelectorAll(".desk-labels__list input[type=checkbox]")].filter((b) => b.checked);
  assert.deepEqual(ticked.map((b) => b.parentElement.textContent), ["Nicodemus"], "typed, then added");
  assert.equal(heldBack(ticked[0]), true, "a box's press is held back, as a button's is");
  menu.closePanel({ force: true });

  // A bookmark's Name, in the same panel.
  panel = await menu.selectVerses(11);
  act(panel, "bookmark").click();
  await until(() => panel.querySelector(".lit-panel__choices input[type=text]"), "Bookmark's Name");
  assert.equal(heldBack(panel.querySelector(".lit-panel__choices input[type=text]")), false, "the Name field takes the press");
  menu.closePanel({ force: true });
});

/** Select whole verses as the keyboard or a script would, with no press, and settle; the selection panel, if it opened. */
async function selectWithoutPress(verse) {
  const spans = document.querySelectorAll(`[data-verse="${verse}"]`);
  const range = document.createRange();
  range.setStart(spans[0], 0);
  range.setEnd(spans[spans.length - 1], spans[spans.length - 1].childNodes.length);
  document.getSelection().removeAllRanges();
  document.getSelection().addRange(range);
  document.dispatchEvent(new window.Event("selectionchange"));
  await settle(260);
  return menu.currentPanel()?.kind === "selection" ? menu.currentPanel().el : null;
}

/** Wait for the menu to close, then let the page hear the selection change, as a browser tells it. */
async function closedAndHeard(panel) {
  await until(() => !panel.isConnected, "the menu to close");
  document.dispatchEvent(new window.Event("selectionchange"));
  await settle(260);
}

// Words left selected under no panel stayed that way, and the panel opened
// again only once the selection changed; a press changes it, a reselection of
// the same words without one didn't.
test("E325: Save and Add bookmark from a selection let it go as they close the menu, so the same words selected again open the panel", async () => {
  let panel = await selectWithoutPress(13);
  assert.ok(panel, "the selection panel opened");
  act(panel, "save").click();
  await until(() => choiceButton(panel, "Save"), "Save's choices");
  choiceButton(panel, "Save").click();
  await closedAndHeard(panel);
  assert.equal(document.getSelection().rangeCount, 0, "Save let the selection go");
  assert.equal((await recordsOn("savedPassage", 13)).length, 1, "saved");

  panel = await selectWithoutPress(13);
  assert.ok(panel, "the same words selected again open the panel");
  await until(() => actWord(act(panel, "save")) === "Saved", "Saved");
  act(panel, "bookmark").click();
  await until(() => choiceButton(panel, "Add bookmark"), "Bookmark's choices");
  choiceButton(panel, "Add bookmark").click();
  await closedAndHeard(panel);
  assert.equal(document.getSelection().rangeCount, 0, "Add bookmark let it go too");
  assert.equal((await recordsOn("bookmark", 13)).length, 1, "bookmarked");
  hideUndo();
});

test("the last color used is the color of the highlight made or changed last, else the first color", () => {
  const h = (color, modified) => ({ kind: "highlight", color, modified });
  assert.equal(lastHighlightColor([]), COLORS[0]);
  assert.equal(lastHighlightColor(null), COLORS[0]);
  assert.equal(lastHighlightColor([h("green", "2026-11-01T00:00:00Z"), h("pink", "2026-11-03T00:00:00Z"), h("blue", "2026-11-02T00:00:00Z")]), "pink");
  // Only highlights count, and only a color the site draws.
  assert.equal(lastHighlightColor([h("blue", "2026-11-01T00:00:00Z"), { kind: "note", color: "pink", modified: "2026-11-05T00:00:00Z" }, h("plaid", "2026-11-06T00:00:00Z")]), "blue");
});
