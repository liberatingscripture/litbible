// All settings' Study part (src/scripts/desk/settings-page.js; Featherboa,
// Phase 4, part three; queue Q491) driven in a browser DOM: its sections and
// their order, and Study's three settings kept between visits (the Greek
// tab's dictionary, Notebook results in Greek searches, and the paper sheets
// print on), each writing the key its own control writes and following the
// other tabs. Backup and Delete in bulk left the page with Q491 (BVJ,
// 2026-12-10): each lives in the place it acts on. How the Notebook panel
// started retired with the Read page's three panes (BVJ 2026-11-29), and
// "Your marks" with its finer choices (BVJ 2026-12-03). The part every
// reader gets is test/settings-page.test.js. The page starts itself when
// imported, so each test imports a fresh copy (`?n=`) after building the
// markup it looks for.

import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, window } from "./helpers/browser-env.mjs";

const { RETIRED_START_KEYS } = await import("../src/lib/desk-start.mjs");

let n = 0;

// What note-settings.js stamps on <html>; it reads storage once a page, so
// each test starts from the defaults by clearing both.
const MARK_ATTRS = ["data-desk-notes", "data-desk-bookmarks", "data-desk-highlights", "data-desk-read-highlights"];

// Nothing on the page opens the notebook: a page that tried would throw here.
globalThis.indexedDB = {
  open() {
    throw new Error("All settings opened the notebook");
  },
};

function setLanguages(languages) {
  Object.defineProperty(window.navigator, "languages", { value: languages, configurable: true });
}

async function openPage({ url = "http://localhost/settings/", account = false, stored = {}, languages = ["en-US"] } = {}) {
  localStorage.clear();
  for (const [k, v] of Object.entries(stored)) localStorage.setItem(k, v);
  setLanguages(languages);
  const html = document.documentElement;
  for (const a of [...MARK_ATTRS, "data-account"]) html.removeAttribute(a);
  html.dataset.desk = "on";
  if (account) html.dataset.account = "open";
  for (const child of [...document.body.children]) child.remove();
  window.happyDOM.setURL(url);
  document.body.insertAdjacentHTML(
    "afterbegin",
    `<div class="settings-page"><div class="settings-page__inner"><h1 class="settings-page__title">All settings</h1>
      <div class="settings-page__desk" data-settings-page><p class="settings-page__loading">Loading Study’s settings…</p>
      <span id="study" hidden></span></div>
    </div></div>`,
  );
  const page = await import(`../src/scripts/desk/settings-page.js?n=${++n}`);
  await page.ready;
  await settle(20);
}

const q = (sel) => document.querySelector(sel);
const click = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
const key = (el, k, extra = {}) => el.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));
const sectionIds = () => [...document.querySelectorAll("[data-settings-page] > section")].map((s) => s.id);
const radios = (id) => [...document.querySelectorAll(`[data-settings-choices="${id}"] [role="radio"]`)];
const chosen = (id) => radios(id).find((r) => r.getAttribute("aria-checked") === "true")?.textContent.trim();
const radio = (id, words) => radios(id).find((r) => r.textContent.trim() === words);
const notesSwitch = () => q('[data-settings-switch="greek-notes"]');
const otherTab = (k) => window.dispatchEvent(new window.StorageEvent("storage", { key: k }));

/* ── The page ───────────────────────────────────────────────────── */

test("Study's sections, in order: Study, then the account where accounts are open (Q491; DI-21)", async () => {
  await openPage();
  assert.deepEqual(sectionIds(), ["study"]);
  assert.equal(q(".settings-page__loading"), null, "the loading line gives way");
  assert.equal(document.querySelectorAll("#study").length, 1, "the page's empty id for the help page's link gives way to the section");
  const sections = [...document.querySelectorAll("[data-settings-page] > section")];
  assert.ok(sections.every((s) => s.firstElementChild.tagName === "H2"), "each opens with its heading");
  assert.equal(document.getElementById(sections[0].getAttribute("aria-labelledby")).textContent, "Study");

  await openPage({ account: true });
  assert.deepEqual(sectionIds(), ["study", "account"]);
  const link = q("#account a");
  assert.equal(link.getAttribute("href"), "/account/");
  assert.equal(link.textContent, "Account and devices");
});

test("Q491: no backup and no Delete in bulk; each is in the place it acts on", async () => {
  await openPage();
  assert.equal(q("#backup"), null);
  assert.equal(q("#delete-in-bulk"), null);
  assert.equal(q("[data-settings-delete]"), null);
  const words = q("[data-settings-page]").textContent;
  assert.doesNotMatch(words, /Back up|Delete|Empty the trash/);
  assert.equal(q("[data-settings-page] .kit-btn--danger"), null);
});

test("Study's three settings, each named, each described by its words", async () => {
  await openPage();
  const boxes = [...document.querySelectorAll("#study [data-settings-setting]")];
  assert.deepEqual(boxes.map((b) => b.dataset.settingsSetting), ["lexicon", "greek-notes", "paper"]);
  for (const id of ["lexicon", "paper"]) {
    const group = q(`[data-settings-choices="${id}"]`);
    assert.equal(group.getAttribute("role"), "radiogroup");
    assert.ok(document.getElementById(group.getAttribute("aria-labelledby"))?.textContent, `${id} is named`);
    assert.ok(document.getElementById(group.getAttribute("aria-describedby"))?.textContent, `${id} is described`);
    assert.ok(group.classList.contains("kit-segments"), `${id} is the kit's outlined row`);
  }
  assert.deepEqual(radios("lexicon").map((r) => r.textContent.trim()), ["UBS dictionary", "STEPBible"]);
  assert.deepEqual(radios("paper").map((r) => r.textContent.trim()), ["US Letter", "A4"]);
  const sw = notesSwitch();
  assert.equal(sw.getAttribute("role"), "switch");
  assert.ok(sw.classList.contains("kit-switch"));
  assert.ok(document.getElementById(sw.getAttribute("aria-describedby"))?.textContent);
});

/* ── The Greek tab's dictionary ─────────────────────────────────── */

test("the dictionary starts on UBS, and a choice writes the Greek tab's own key", async () => {
  await openPage();
  assert.equal(chosen("lexicon"), "UBS dictionary");
  assert.equal(localStorage.getItem("lit-desk-lexicon"), null);
  click(radio("lexicon", "STEPBible"));
  assert.equal(chosen("lexicon"), "STEPBible");
  assert.equal(localStorage.getItem("lit-desk-lexicon"), "step");
  click(radio("lexicon", "UBS dictionary"));
  assert.equal(chosen("lexicon"), "UBS dictionary");
  assert.equal(localStorage.getItem("lit-desk-lexicon"), null, "the default is the key removed, as greek-data.js writes it");
});

test("a row of choices is one Tab stop, and the arrows, Home, and End move and choose", async () => {
  await openPage({ stored: { "lit-desk-lexicon": "step" } });
  assert.equal(chosen("lexicon"), "STEPBible");
  assert.deepEqual(radios("lexicon").map((r) => r.tabIndex), [-1, 0], "only the chosen one takes Tab");
  const [ubs, step] = radios("lexicon");
  step.focus();
  key(step, "ArrowRight");
  assert.equal(chosen("lexicon"), "UBS dictionary", "the arrows wrap");
  assert.ok(document.activeElement === ubs, "focus follows the choice");
  assert.equal(localStorage.getItem("lit-desk-lexicon"), null);
  key(ubs, "End");
  assert.equal(chosen("lexicon"), "STEPBible");
  key(step, "Home");
  assert.equal(chosen("lexicon"), "UBS dictionary");
  assert.deepEqual(radios("lexicon").map((r) => r.tabIndex), [0, -1]);
  // A key with Ctrl held is the browser's or the page's, never the row's.
  const before = chosen("lexicon");
  key(document.activeElement, "ArrowRight", { ctrlKey: true });
  assert.equal(chosen("lexicon"), before);
});

/* ── Notebook results in Greek searches ─────────────────────────── */

test("Notebook results starts on, and the switch writes the search's own key", async () => {
  await openPage();
  const sw = notesSwitch();
  assert.equal(sw.getAttribute("aria-checked"), "true");
  click(sw);
  assert.equal(sw.getAttribute("aria-checked"), "false");
  assert.equal(localStorage.getItem("lit-desk-greek-notes"), "off");
  click(sw);
  assert.equal(sw.getAttribute("aria-checked"), "true");
  assert.equal(localStorage.getItem("lit-desk-greek-notes"), null);
});

test("where the browser refuses storage, a switch stays as it was", async () => {
  await openPage();
  const real = globalThis.localStorage;
  const refuse = () => {
    throw new Error("QuotaExceededError");
  };
  globalThis.localStorage = { getItem: (k) => real.getItem(k), setItem: refuse, removeItem: refuse };
  try {
    click(notesSwitch());
    assert.equal(notesSwitch().getAttribute("aria-checked"), "true");
    click(radio("paper", "A4"));
    assert.equal(chosen("paper"), "US Letter", "a row of choices too");
  } finally {
    globalThis.localStorage = real;
  }
});

/* ── The paper ──────────────────────────────────────────────────── */

test("the paper shows the guess from the reader's languages until one is chosen", async () => {
  await openPage({ languages: ["en-US"] });
  assert.equal(chosen("paper"), "US Letter");
  assert.equal(localStorage.getItem("lit-sheet-paper"), null, "a guess is never written");
  await openPage({ languages: ["en-GB", "en"] });
  assert.equal(chosen("paper"), "A4");
  await openPage({ languages: ["en-GB"], stored: { "lit-sheet-paper": "letter" } });
  assert.equal(chosen("paper"), "US Letter", "a choice outranks the guess");
  await openPage({ languages: ["en-US"], stored: { "lit-sheet-paper": "tabloid" } });
  assert.equal(chosen("paper"), "US Letter", "a value no paper has is the guess");
});

test("choosing a paper writes the sheets' own key, even the one guessed", async () => {
  await openPage({ languages: ["en-US"] });
  click(radio("paper", "A4"));
  assert.equal(chosen("paper"), "A4");
  assert.equal(localStorage.getItem("lit-sheet-paper"), "a4");
  click(radio("paper", "US Letter"));
  assert.equal(localStorage.getItem("lit-sheet-paper"), "letter");
});

/* ── Other tabs ─────────────────────────────────────────────────── */

test("each setting follows a change made in another tab, and storage cleared", async () => {
  await openPage({ languages: ["en-US"] });
  localStorage.setItem("lit-desk-lexicon", "step");
  otherTab("lit-desk-lexicon");
  assert.equal(chosen("lexicon"), "STEPBible");
  localStorage.setItem("lit-desk-greek-notes", "off");
  otherTab("lit-desk-greek-notes");
  assert.equal(notesSwitch().getAttribute("aria-checked"), "false");
  localStorage.setItem("lit-sheet-paper", "a4");
  otherTab("lit-sheet-paper");
  assert.equal(chosen("paper"), "A4");
  localStorage.clear();
  otherTab(null);
  assert.equal(chosen("lexicon"), "UBS dictionary");
  assert.equal(notesSwitch().getAttribute("aria-checked"), "true");
  assert.equal(chosen("paper"), "US Letter");
});

/* ── The address ────────────────────────────────────────────────── */

test("an address naming a part goes to it once the page is drawn, and a broken one is left alone (SEC4-2)", async () => {
  const seen = [];
  const real = window.HTMLElement.prototype.scrollIntoView;
  window.HTMLElement.prototype.scrollIntoView = function () {
    seen.push(this.id);
  };
  try {
    await openPage({ url: "http://localhost/settings/#study" });
    assert.deepEqual(seen, ["study"]);
    seen.length = 0;
    await openPage({ url: "http://localhost/settings/#%E0%A4%A" });
    assert.deepEqual(seen, []);
  } finally {
    window.HTMLElement.prototype.scrollIntoView = real;
  }
});

/* ── Your marks, the Display tray's alone (BVJ, 2026-12-03; Q464) ── */

test("All settings has no switch for marks: “Your marks” is the Display tray's, and H", async () => {
  await openPage();
  assert.equal(q("#marks"), null);
  assert.deepEqual(
    [...document.querySelectorAll('[data-settings-page] [role="switch"]')].map((s) => s.dataset.settingsSwitch),
    ["greek-notes"],
    "the one switch here is Notebook results",
  );
  assert.equal(q(".settings-page__finer"), null);
  assert.ok(![...document.querySelectorAll("[data-settings-page] h2")].some((h) => h.textContent === "Your marks"), "no section of its own");
  assert.doesNotMatch(q("[data-settings-page]").textContent, /Notes in the margin/);
});

/* ── The Notebook's start, retired (NB-25; BVJ, 2026-11-29) ── */

test("the Notebook's start is gone with the three panes: no section, no choices, and nothing kept", async () => {
  await openPage();
  assert.equal(q("#panel"), null);
  assert.equal(q('[data-settings-choices="start"]'), null);
  assert.equal(q(".settings-page__start"), null);
  assert.doesNotMatch(q("[data-settings-page]").textContent, /When a page opens|As I left it|Minimized/);
  for (const k of RETIRED_START_KEYS) assert.equal(localStorage.getItem(k), null, k);
});
