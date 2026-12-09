// E296 (BVJ, 2026-12-09): the Share dialog's Email… opens a new email in the
// reader's own email program, its subject and a line before the link
// written and no one in To, so nothing passes through the site. The real
// dialog (sheet-share-dialog.js), driven in a browser DOM:
//
// - Email… stands after Copy link, before the file's button.
// - A press hands a `mailto:` address to the browser in a new tab, holding
//   the same link Copy link copies, with the choice in hand (the answer key
//   included), and the status line says what should have opened.
// - A sheet whose link is too long for an email address (MAILTO_LIMIT) keeps
//   the button, unavailable but focusable, with the reason shown under the
//   buttons, and a press says it again and opens nothing.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";
import { createSheet, makeModule } from "../src/lib/desk-sheets.mjs";

const { openShare, MAILTO_LIMIT } = await import("../src/lib/desk-sheet-share.mjs");
const { openShareDialog, EMAIL_LABEL, EMAIL_TOO_LONG, EXPORT_LABEL } = await import("../src/scripts/desk/sheets/sheet-share-dialog.js");

const opCtx = () => ({ now: new Date().toISOString(), client: "web/test", contentVersion: "v1" });
const makeSheet = (modules, title = "Good news to the poor") => createSheet({ title, modules }, opCtx());
const leaderSheet = () =>
  makeSheet([makeModule("text", { html: "<p>For everyone</p>" }), makeModule("text", { html: "<p>Only the leader</p>", leaderOnly: true })]);

/** Words that don't compress, so the link grows with them (a seeded generator, the same every run). */
function noise(words) {
  let seed = 7;
  const out = [];
  for (let i = 0; i < words; i++) {
    let w = "";
    for (let j = 0; j < 6; j++) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      w += String.fromCharCode(97 + (seed % 26));
    }
    out.push(w);
  }
  return out.join(" ");
}

async function until(fn, ms = 5000, what = "the condition") {
  const end = Date.now() + ms;
  let v;
  while (!(v = fn())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 10));
  }
  return v;
}
const byText = (root, text) => [...root.querySelectorAll("button")].find((b) => b.textContent === text);
const fragmentOf = (url) => url.slice(url.indexOf("#") + 1);
const statusOf = (dialog) => dialog.querySelector('[role="status"]').textContent;

/** The `mailto:` addresses a press handed the browser, each stopped before it goes anywhere. */
const opened = [];
const targets = [];
const catchMailto = (e) => {
  const a = e.target.closest?.("a");
  if (!a?.href?.startsWith("mailto:")) return;
  e.preventDefault();
  opened.push(a.getAttribute("href"));
  targets.push(`${a.target} ${a.rel}`);
};
document.addEventListener("click", catchMailto, true);

/** The link in a `mailto:` address's message. */
function linkInMail(href) {
  const body = decodeURIComponent(href.match(/[?&]body=([^&]*)/)[1]);
  return body.split("\r\n").find((l) => l.startsWith("http"));
}

let dialog = null;
async function open(sheet) {
  document.body.replaceChildren();
  opened.length = 0;
  targets.length = 0;
  const opener = document.body.appendChild(document.createElement("button"));
  dialog = openShareDialog(sheet, opener);
  await until(() => !byText(dialog, "Copy link").disabled, 5000, "the link");
  return dialog;
}
afterEach(() => {
  if (dialog?.open) dialog.close();
  dialog = null;
});

/** What Copy link copies just now. */
async function copied() {
  let text = "";
  Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => (text = t) }, configurable: true });
  byText(dialog, "Copy link").click();
  await until(() => text, 5000, "the copied link");
  return text;
}

test("Email… stands after Copy link, and a press opens an email holding the same link, named for the sheet", async () => {
  await open(leaderSheet());
  const row = dialog.querySelector(".sheets-page__dialog-actions");
  assert.deepEqual(
    [...row.querySelectorAll("button")].map((b) => b.textContent),
    ["Copy link", EMAIL_LABEL, EXPORT_LABEL, "Cancel"],
  );
  const email = byText(dialog, EMAIL_LABEL);
  assert.equal(email.disabled, false);
  assert.equal(email.hasAttribute("aria-disabled"), false);
  assert.equal(email.hasAttribute("aria-describedby"), false);
  assert.equal(dialog.querySelector("#sheet-share-email-note").hidden, true);

  email.click();
  assert.equal(opened.length, 1);
  const href = opened[0];
  assert.ok(href.startsWith("mailto:?subject="), "no one in To");
  // A new tab, so Study never counts as left (a note editor's “Leave site?”) and a webmail handler opens beside it.
  assert.equal(targets[0], "_blank noopener noreferrer");
  assert.equal(decodeURIComponent(href.match(/subject=([^&]*)/)[1]), "A study sheet: “Good news to the poor”");
  assert.equal(linkInMail(href), await copied(), "the email's link is Copy link's");
  // The participant's copy, as the dialog opens on.
  const share = await openShare(fragmentOf(linkInMail(href)), opCtx());
  assert.equal(share.scope, "participant");
  assert.ok(!share.sheet.modules.some((m) => (m.html ?? "").includes("Only the leader")));
  // The status line spoke of the copy last; press Email… again for its words.
  email.click();
  assert.equal(statusOf(dialog), "Your email program should open with the link in a new message. If nothing opened, choose Copy link and paste it into an email.");
  // The anchor that carried the address is gone again.
  assert.equal(document.querySelectorAll('a[href^="mailto:"]').length, 0);
});

test("the email follows the choice in hand: the leader's copy, and the answer key", async () => {
  const sheet = makeSheet([
    makeModule("passage", {
      bookKey: "john",
      chapter: 3,
      verse: 16,
      endVerse: 16,
      footnotes: [],
      blanks: [{ id: "b1", verse: 16, exact: "loved", prefix: "God ", suffix: " the", hint: "traditional" }],
    }),
    makeModule("text", { html: "<p>Only the leader</p>", leaderOnly: true }),
  ]);
  await open(sheet);
  const key = dialog.querySelector('input[name="sheet-share-key"]');
  key.checked = true;
  key.dispatchEvent(new Event("change", { bubbles: true }));
  await until(() => !byText(dialog, "Copy link").disabled, 5000, "the link with the key");
  byText(dialog, EMAIL_LABEL).click();
  let share = await openShare(fragmentOf(linkInMail(opened.at(-1))), opCtx());
  assert.equal(share.scope, "participant");
  assert.equal(share.answerKey, true);
  assert.match(statusOf(dialog), /in a new message, with the answer key\. If nothing opened/);

  const leader = dialog.querySelector('input[name="sheet-share-scope"][value="leader"]');
  leader.checked = true;
  leader.dispatchEvent(new Event("change", { bubbles: true }));
  await until(() => !byText(dialog, "Copy link").disabled, 5000, "the leader's link");
  byText(dialog, EMAIL_LABEL).click();
  share = await openShare(fragmentOf(linkInMail(opened.at(-1))), opCtx());
  assert.equal(share.scope, "leader");
  assert.equal(share.answerKey, false);
  assert.ok(share.sheet.modules.some((m) => (m.html ?? "").includes("Only the leader")));
});

test("a link too long for an email leaves Email… unavailable, saying why, and a press opens nothing", async () => {
  await open(makeSheet([makeModule("text", { html: `<p>${noise(400)}</p>` })]));
  const link = await copied();
  assert.ok(link.length > MAILTO_LIMIT, `a ${link.length}-character link`);
  const email = byText(dialog, EMAIL_LABEL);
  const note = dialog.querySelector("#sheet-share-email-note");
  assert.equal(email.disabled, false, "still focusable");
  assert.equal(email.getAttribute("aria-disabled"), "true");
  assert.equal(email.getAttribute("aria-describedby"), note.id);
  assert.equal(note.hidden, false);
  assert.equal(note.textContent, EMAIL_TOO_LONG);
  email.click();
  assert.equal(opened.length, 0);
  assert.equal(statusOf(dialog), EMAIL_TOO_LONG);
  // Copy link still works, and the file is still offered.
  assert.equal(byText(dialog, "Copy link").disabled, false);
  assert.ok(byText(dialog, EXPORT_LABEL));
});

test("Email… becomes available again when the choice makes the link short enough", async () => {
  // Long words only the leader sees: the leader's link is too long, the participant's isn't.
  await open(makeSheet([makeModule("text", { html: "<p>For everyone</p>" }), makeModule("text", { html: `<p>${noise(400)}</p>`, leaderOnly: true })]));
  const email = byText(dialog, EMAIL_LABEL);
  assert.equal(email.hasAttribute("aria-disabled"), false);
  const leader = dialog.querySelector('input[name="sheet-share-scope"][value="leader"]');
  leader.checked = true;
  leader.dispatchEvent(new Event("change", { bubbles: true }));
  await until(() => email.getAttribute("aria-disabled") === "true", 5000, "the long link");
  const participant = dialog.querySelector('input[name="sheet-share-scope"][value="participant"]');
  participant.checked = true;
  participant.dispatchEvent(new Event("change", { bubbles: true }));
  await until(() => !email.hasAttribute("aria-disabled"), 5000, "the short link");
  assert.equal(dialog.querySelector("#sheet-share-email-note").hidden, true);
  email.click();
  assert.equal(opened.length, 1);
});
