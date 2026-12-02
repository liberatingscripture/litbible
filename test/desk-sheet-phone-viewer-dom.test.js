// Featherboa's Phase 11f (SH-43 to SH-45; SITE-FEATHERBOA.md, "Shared
// sheets"): a shared sheet on a phone is drawn as Study draws a sheet in a
// narrow pane. The kit's buttons (Present and Print… plain, Share… filled),
// the kit's row of choices for what Share… sends on a leader link, the copy
// tabs over the paper, and the paper on a tinted desk. Driven through
// showSharedOnPhone, as sheet-share-gate.js calls it, with no notebook.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle } from "./helpers/browser-env.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";

const RealChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends RealChannel {
  constructor(name) {
    super(name);
    this.unref?.();
  }
};

const { shareFragment } = await import("../src/lib/desk-sheet-share.mjs");
const { showSharedOnPhone } = await import("../src/scripts/desk/sheets/sheet-page.js");

const opCtx = () => ({ now: new Date().toISOString(), client: "web/test", contentVersion: "v1" });
const sheet = () =>
  createSheet(
    {
      title: "Phone viewer",
      modules: [
        makeModule("text", { html: "<p>For everyone</p>" }),
        makeModule("text", { html: "<p>Only the leader</p>", leaderOnly: true }),
      ],
    },
    opCtx(),
  );

async function until(fn, ms = 5000, what = "the condition") {
  const end = Date.now() + ms;
  let v;
  while (!(v = fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
  return v;
}

/** The viewer for a link of this scope, drawn and settled; `how` is what the gate says of it (`{ own: true }`). */
async function open(scope, how) {
  const root = document.createElement("div");
  root.dataset.sheetPage = "";
  document.body.replaceChildren(root);
  await showSharedOnPhone(root, await shareFragment(sheet(), { scope }), how);
  await until(() => root.querySelector(".sheet-copy") && !root.querySelector('[aria-busy="true"]'), 5000, "the paper");
  return root;
}

const words = (root) => root.querySelector(".sheets-page__paper").textContent;
const key = (el, k, extra = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));
const shown = (root) => root.querySelector('[role="tab"][aria-selected="true"]');

test("a leader link: the banner, the bar, the copy tabs, then the desk holding the paper", async () => {
  const root = await open("leader");
  assert.ok(root.classList.contains("sheets-page--phone"));
  const kids = [...root.children].filter((el) => !el.hidden);
  assert.deepEqual(
    kids.map((el) => el.className),
    ["sheets-page__shared", "sheets-page__bar", "kit-tabs sheets-page__copies", "sheets-page__desk"],
  );
  assert.equal(root.querySelector(".sheets-page__shared").textContent, "Shared with you. To keep a copy or change it, open this link on a computer.");
  const desk = root.querySelector(".sheets-page__desk");
  const paper = root.querySelector(".sheets-page__paper");
  assert.ok(paper.parentElement === desk);
  // Nothing of the computer's choices: no native radio, no "Which copy" group.
  assert.equal(root.querySelectorAll('input[type="radio"]').length, 0);
});

test("the copy tabs choose which copy the paper shows, as Study's copies bar does", async () => {
  const root = await open("leader");
  const list = root.querySelector('[role="tablist"]');
  assert.equal(list.getAttribute("aria-label"), "Which copy the page shows");
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  assert.deepEqual(tabs.map((t) => t.textContent), ["Leader’s copy", "Participant’s copy"]);
  const paper = root.querySelector(".sheets-page__paper");
  assert.equal(paper.getAttribute("role"), "tabpanel");
  for (const t of tabs) {
    assert.ok(t.classList.contains("kit-tab"));
    assert.equal(t.getAttribute("aria-controls"), paper.id);
  }
  // The leader's copy first, one Tab stop, and the paper named by it.
  assert.equal(shown(root).dataset.copy, "leader");
  assert.deepEqual(tabs.map((t) => t.tabIndex), [0, -1]);
  assert.equal(paper.getAttribute("aria-labelledby"), tabs[0].id);
  assert.match(words(root), /Only the leader/);

  // → chooses and focuses the participant's copy, which leaves the Leader only part out.
  tabs[0].focus();
  key(tabs[0], "ArrowRight");
  assert.ok(document.activeElement === tabs[1]);
  assert.equal(shown(root).dataset.copy, "participant");
  assert.deepEqual(tabs.map((t) => t.tabIndex), [-1, 0]);
  assert.equal(paper.getAttribute("aria-labelledby"), tabs[1].id);
  await until(() => !/Only the leader/.test(words(root)), 5000, "the participant's copy");
  assert.match(words(root), /For everyone/);

  // The arrows wrap, Home and End go to the ends, and a key held with Ctrl does nothing.
  key(tabs[1], "ArrowRight");
  assert.ok(document.activeElement === tabs[0]);
  key(tabs[0], "End");
  assert.ok(document.activeElement === tabs[1]);
  key(tabs[1], "Home");
  assert.equal(shown(root).dataset.copy, "leader");
  key(tabs[0], "ArrowRight", { ctrlKey: true });
  assert.equal(shown(root).dataset.copy, "leader");
  await until(() => /Only the leader/.test(words(root)), 5000, "the leader's copy again");

  // A press chooses too.
  tabs[1].click();
  assert.equal(shown(root).dataset.copy, "participant");
});

test("the buttons are the kit's: Present and Print… plain, Share… filled, in one row", async () => {
  const root = await open("leader");
  const row = root.querySelector(".sheets-page__actions");
  const buttons = [...row.querySelectorAll("button")];
  assert.deepEqual(buttons.map((b) => b.textContent), ["Present", "Print…", "Share…"]);
  assert.deepEqual(
    buttons.map((b) => [...b.classList].filter((c) => c.startsWith("kit-btn")).join(" ")),
    ["kit-btn kit-btn--plain", "kit-btn kit-btn--plain", "kit-btn kit-btn--filled"],
  );
  assert.equal(root.querySelectorAll(".desk-sheet__btn").length, 0, "no button of the desk's own");
  assert.equal(root.querySelector(".sheets-page__bar").getAttribute("aria-label"), "Presenting, printing, and sharing");
});

test("a leader link offers what to share as the kit's row of choices, before the buttons", async () => {
  const root = await open("leader");
  const scope = root.querySelector(".sheets-page__scope");
  const actions = root.querySelector(".sheets-page__actions");
  assert.ok(scope.parentElement === actions.parentElement);
  assert.ok(scope.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING, "the choice comes before the buttons");
  const label = scope.querySelector(".sheets-page__scope-label");
  assert.equal(label.textContent, "What to share");
  const group = scope.querySelector('[role="radiogroup"]');
  assert.ok(group.classList.contains("kit-choices") && group.classList.contains("kit-segments"), "the kit's outlined row (Q398)");
  assert.equal(group.getAttribute("aria-labelledby"), label.id);
  const radios = [...group.querySelectorAll('[role="radio"]')];
  assert.deepEqual(radios.map((r) => r.textContent), ["Participant’s copy", "Leader’s copy"]);
  const checked = () => radios.find((r) => r.getAttribute("aria-checked") === "true")?.dataset.scope;
  assert.equal(checked(), "participant");
  assert.deepEqual(radios.map((r) => r.tabIndex), [0, -1]);

  radios[0].focus();
  key(radios[0], "ArrowDown");
  assert.ok(document.activeElement === radios[1]);
  assert.equal(checked(), "leader");
  assert.deepEqual(radios.map((r) => r.tabIndex), [-1, 0]);
  key(radios[1], "ArrowRight");
  assert.equal(checked(), "participant", "the arrows wrap");
  key(radios[0], "End");
  assert.equal(checked(), "leader");
  key(radios[1], "Home");
  assert.equal(checked(), "participant");
  // Choosing what Share… sends leaves the paper's copy alone.
  assert.equal(shown(root).dataset.copy, "leader");
});

test("a participant link: one tab, no choice of what to share, the same buttons", async () => {
  const root = await open("participant");
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  assert.deepEqual(tabs.map((t) => t.textContent), ["Participant’s copy"]);
  assert.equal(tabs[0].getAttribute("aria-selected"), "true");
  assert.equal(root.querySelector(".sheets-page__scope"), null);
  assert.deepEqual([...root.querySelectorAll(".sheets-page__actions button")].map((b) => b.textContent), ["Present", "Print…", "Share…"]);
  assert.doesNotMatch(words(root), /Only the leader/);
  await settle();
});

// A reader's own sheet, opened by an app with `?own` before the fragment
// (STUDY-DESK-FOR-THE-APPS.md, 2026-12-01; BVJ, 2026-12-02): one line of its
// own, and a mark that never travels.
test("a reader's own sheet says only where to change it, and is otherwise the same viewer", async () => {
  const root = await open("leader", { own: true });
  const line = root.querySelector(".sheets-page__shared");
  assert.equal(line.textContent, "To change this sheet, open Study on a computer.");
  assert.equal(line.getAttribute("role"), "region");
  assert.equal(line.getAttribute("aria-label"), "About this sheet");
  assert.doesNotMatch(root.textContent, /Shared with you/);
  assert.deepEqual([...root.querySelectorAll(".sheets-page__actions button")].map((b) => b.textContent), ["Present", "Print…", "Share…"]);
  assert.deepEqual([...root.querySelectorAll('[role="tab"]')].map((t) => t.textContent), ["Leader’s copy", "Participant’s copy"]);
  await settle();
});

test("what Share… sends from a reader's own sheet is the plain link, either copy's", async () => {
  const before = location.href;
  window.happyDOM.setURL("http://localhost/sheets/?own");
  const sent = [];
  Object.defineProperty(navigator, "share", { value: async (d) => sent.push(d.url), configurable: true });
  try {
    const root = await open("leader", { own: true });
    const share = () => [...root.querySelectorAll(".sheets-page__actions button")].find((b) => b.textContent === "Share…");
    share().click();
    await until(() => sent.length === 1, 3000, "the participant's link");
    root.querySelector('[role="radio"][data-scope="leader"]').click();
    share().click();
    await until(() => sent.length === 2, 3000, "the leader's link");
    for (const url of sent) assert.match(url, /^http:\/\/localhost\/sheets\/#share1\./, "no mark before the fragment");
    // And each opens for someone else as any shared sheet does.
    assert.notEqual(sent[0], sent[1]);
  } finally {
    delete navigator.share;
    window.happyDOM.setURL(before);
  }
});

test("a reader's own sheet that can't be read says so under its own heading", async () => {
  const root = document.createElement("div");
  document.body.replaceChildren(root);
  await showSharedOnPhone(root, "share1.not-a-sheet", { own: true });
  assert.equal(root.querySelector("h1").textContent, "Your sheet");
  await showSharedOnPhone(root, "share1.not-a-sheet");
  assert.equal(root.querySelector("h1").textContent, "A shared sheet");
});
