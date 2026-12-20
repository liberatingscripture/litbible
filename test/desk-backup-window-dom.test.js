// The Back up window (Featherboa Phase 10, SD-53; src/scripts/desk/backup-window.js)
// opened from the foot line's "Back up…," driven in a browser DOM.

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { settle, window as happyWindow } from "./helpers/browser-env.mjs";

import { BACK_UP } from "../src/lib/desk-first-use.mjs";
import { SERVICES, SYNC_META, makeLink } from "../src/lib/desk-sync-link.mjs";
import { createRecord } from "../src/lib/desk-records.mjs";
import { toBackupJson } from "../src/lib/desk-export.mjs";

const { createFootLine } = await import("../src/scripts/desk/first-use.js");
const { openBackup } = await import("../src/scripts/desk/backup-window.js");

const LINK = makeLink({
  id: "0b7c3a52-5d0e-4c55-9d7a-1a2b3c4d5e6f",
  notebook: "6a1d2e3f-4b5c-4d6e-8f70-112233445566",
  service: SERVICES.preview,
  now: "2026-11-24T12:00:00.000Z",
});

const fakeStore = ({ linked = false } = {}) => ({
  all: async () => [{ id: "n1", kind: "note", created: "2026-11-20T12:00:00Z" }],
  getMeta: async (k) => (k === SYNC_META && linked ? LINK : null),
  persisted: async () => true,
  subscribe: () => () => {},
  onEntry: () => () => {},
});

const windows = () => document.querySelectorAll(".desk-backup-window");
const key = (el, k) => el.dispatchEvent(new happyWindow.KeyboardEvent("keydown", { key: k, bubbles: true }));

// The module keeps the open window, so each test leaves none open.
afterEach(() => {
  for (const x of document.querySelectorAll(".desk-backup-window .lit-panel__close")) x.click();
});

beforeEach(() => {
  for (const el of [...document.body.children]) el.remove();
  happyWindow.happyDOM.setURL("http://localhost/study/");
  localStorage.clear();
});

async function footWithButton(store = fakeStore()) {
  const line = createFootLine({ store, now: () => new Date("2026-11-28T12:00:00Z") });
  document.body.append(line.el);
  await settle(10);
  const button = line.el.querySelector(".desk-panel__backup");
  return { line, button };
}

const press = async (button) => {
  button.focus();
  button.click();
  await settle(20);
};

test("the foot line's Back up… is a button, and pressing it opens the window", async () => {
  const { button } = await footWithButton();
  assert.equal(button.localName, "button");
  assert.equal(button.textContent, BACK_UP);
  assert.equal(windows().length, 0);
  await press(button);
  assert.equal(windows().length, 1);
  assert.equal(windows()[0].querySelector(".lit-window__title").textContent, "Back up");
  assert.equal(windows()[0].querySelector(".lit-panel__heading").textContent, "Notebook");
});

test("the window holds the backup, the other formats, and Merge a backup", async () => {
  const { button } = await footWithButton();
  await press(button);
  const w = windows()[0];
  const heads = [...w.querySelectorAll("h2, h3")].map((h) => h.textContent);
  assert.ok(heads.includes("Back up your Notebook"));
  assert.ok(heads.includes("Other formats"));
  assert.ok(heads.includes("Merge a backup into this Notebook"));
  assert.ok(w.querySelector(".desk-backup__file-button").textContent.includes("Merge backup"));
  assert.equal(w.querySelectorAll(".desk-backup__backup").length, 1, "the full backup, the window's main action");
  assert.equal(w.querySelectorAll(".desk-backup__save").length, 2, "the other two formats");
  assert.match(w.textContent, /Study can’t restore everything from them/);
  assert.doesNotMatch(w.textContent, /notebook page/i);
});

test("while Merge this backup asks, it is the window's one filled button, and the full backup steps down", async () => {
  const { button } = await footWithButton();
  await press(button);
  const w = windows()[0];
  const input = w.querySelector("[data-backup-file]");
  const label = createRecord("label", { name: "Prayer" }, {
    client: "web/2026.11",
    contentVersion: "unversioned",
    now: "2026-11-20T12:00:00.000Z",
    id: "00000000-0000-4000-8000-000000000327",
  });
  const text = toBackupJson([label], { exported: "2026-11-21T12:00:00.000Z" });
  Object.defineProperty(input, "files", { value: [new happyWindow.File([text], "notebook.json", { type: "application/json" })], configurable: true });
  input.dispatchEvent(new happyWindow.Event("change"));
  await settle(30);
  assert.ok(w.querySelector(".desk-backup__import"), "Merge this backup asks");
  assert.equal(w.querySelectorAll(".desk-backup__backup").length, 0, "the full backup is no longer filled");
  assert.equal(w.querySelectorAll(".desk-backup__save").length, 3, "it is plain beside the other formats");
  w.querySelector(".desk-backup__cancel").click();
  await settle(10);
  assert.equal(w.querySelectorAll(".desk-backup__backup").length, 1, "Cancel gives the full backup its level back");
});

test("a second press brings the open window forward; there is one at a time", async () => {
  const { button } = await footWithButton();
  await press(button);
  const first = windows()[0];
  document.body.focus();
  await press(button);
  assert.equal(windows().length, 1);
  assert.equal(windows()[0] === first, true);
  assert.equal(document.activeElement === first.querySelector(".lit-window__title"), true);
  const again = await openBackup({ store: fakeStore(), trigger: button });
  assert.equal(windows().length, 1);
  again.close();
  assert.equal(windows().length, 0);
});

test("Escape closes it and focus goes back to Back up…", async () => {
  const { button } = await footWithButton();
  await press(button);
  key(windows()[0].querySelector(".lit-window__title"), "Escape");
  assert.equal(windows().length, 0);
  assert.equal(document.activeElement === button, true);
});

test("the × closes it, focus goes back, and it can be opened again", async () => {
  const { button } = await footWithButton();
  await press(button);
  windows()[0].querySelector(".lit-panel__close").click();
  assert.equal(windows().length, 0);
  assert.equal(document.activeElement === button, true);
  await press(button);
  assert.equal(windows().length, 1);
});

test("close() on the handle takes the window down and returns focus to the trigger", async () => {
  const trigger = document.createElement("button");
  document.body.append(trigger);
  const handle = await openBackup({ store: fakeStore(), trigger });
  assert.equal(windows().length, 1);
  const before = document.body.children.length;
  handle.close();
  assert.equal(windows().length, 0);
  assert.equal(document.body.children.length, before - 1, "nothing is left in the page");
  assert.equal(document.activeElement === trigger, true);
});

test("the words are true both where the notebook is kept here alone and where it syncs", async () => {
  const alone = await openBackup({ store: fakeStore(), trigger: null });
  assert.match(windows()[0].textContent, /Your Notebook stays in this browser, and a browser can lose it/);
  alone.close();
  const linked = await openBackup({ store: fakeStore({ linked: true }), trigger: null });
  assert.match(windows()[0].textContent, /Your account keeps a synced copy too/);
  assert.doesNotMatch(windows()[0].textContent, /stays in this browser, and a browser can lose it/);
  linked.close();
});
