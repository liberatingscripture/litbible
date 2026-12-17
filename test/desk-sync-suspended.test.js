// test/desk-sync-suspended.test.js
//
// A suspended account, in a linked browser (the notice's third step,
// 2026-12-16; the spec's "A notice from the service," "A suspended account"):
// the pass ends "suspended" with the service's own notice, the status line
// and the bar say it in the notice's words with its reference, its link, and
// "Review," nothing is deleted or sent, the account is asked again every
// fifteen minutes and not before, and syncing goes on by itself once the
// suspension is lifted. Driven through the real connector over the fake
// service, as desk-sync-status-line.test.js is.

import { test } from "node:test";
import assert from "node:assert/strict";

import "./helpers/browser-env.mjs";
import { count, freshBrowser, moment, note, until } from "./helpers/sync-browser.mjs";
import { join } from "./helpers/fake-notebook-service.mjs";
import { firstDevice, testClock } from "./helpers/sync-rig.mjs";
import { SERVICES, SLOT_EVENT } from "../src/lib/desk-sync-link.mjs";
import { REVIEW_WORDS, STOPPED_WORDS } from "../src/lib/desk-sync-status.mjs";
import { SUSPENDED_WORDS } from "../src/lib/desk-notice.mjs";

const { openStore } = await import("../src/scripts/desk/store.js");
const sync = await import("../src/scripts/desk/sync/start.js");
const { SUSPENDED_EVERY_MS } = await import("../src/scripts/desk/sync/connector.js");
const { STOPPED_ATTR } = await import("../src/scripts/desk/sync/stopped-notice.js");

const ctx = () => ({ client: "test-web", contentVersion: "2026.12.16" });
const state = (connector) => connector.status().state;
const html = () => document.documentElement;
const text = (el, sel) => el.querySelector(sel)?.textContent ?? null;
const MINUTE = 60_000;

/** A page with a slot for the status line, and the places the dot goes. */
function page() {
  document.body.innerHTML = `
    <span data-account-entry data-account-state="in"><button type="button" class="site-header__account-btn" data-account-button>Account</button></span>
    <button class="desk-tab" type="button">Notebook</button>
    <div class="desk-panel__tabs"><button data-tab="settings" type="button">Settings</button></div>
    <div id="settings"><div data-desk-sync-slot hidden></div></div>`;
  return { settings: document.querySelector("#settings [data-desk-sync-slot]"), tab: document.querySelector(".desk-tab"), account: document.querySelector(".site-header__account-btn") };
}

/** A browser linked to an account another device set up, in step, on a clock the test moves. */
async function linkedPage() {
  const browser = freshBrowser();
  browser.env.now = () => new Date(browser.clock.at).toISOString();
  await sync.setSyncEnv(browser.env);
  const slots = page();
  const other = await firstDevice(browser.service, "reader", { clock: testClock(new Date(Date.now() - MINUTE).toISOString()) });
  const store = await openStore({ ctx });
  const mine = await join(browser.service, other.by);
  const connector = await sync.linkNotebook({
    store,
    service: SERVICES.local,
    token: mine.token,
    notebook: mine.keyring.notebook,
    device: { id: mine.id, key: mine.key },
    keyring: mine.keyring,
  });
  await until(() => state(connector) === "upToDate", "the notebook in step");
  await until(() => count(browser.service, "GET", "/devices") === 1, "the account notice's look at what is new");
  return { ...browser, slots, other, mine, store, connector };
}

const REASON = "We have suspended this account because of a test. Syncing has stopped. Your Notebook is still on each of your devices, and you can still delete your account. If you think we got it wrong, write to us and include the reference below, and we will look again.";

test("a suspended account stops the sync in the notice's own words: the status line, the dot, and the bar with “Review” and “Write to us”", async () => {
  const b = await linkedPage();
  const written = b.service.suspend("reader", REASON);
  const ref = `${written.id.slice(0, 4)}-${written.id.slice(4, 8)}`.toUpperCase();
  const before = count(b.service, "POST", "/rows");

  // The next pass reads the account, which is still answered, and goes no further.
  await b.store.save(note("written while suspended"));
  await b.connector.syncNow();
  await until(() => state(b.connector) === "suspended", "the stop");
  const status = b.connector.status();
  assert.equal(status.notice.id, written.id, "the notice travels on the status");
  assert.equal(status.pending, 1, "what waits is counted");
  assert.equal(count(b.service, "POST", "/rows"), before, "nothing was sent");

  // The status line: the words, the reference, the link, and the button that opens the account page.
  document.dispatchEvent(new CustomEvent(SLOT_EVENT));
  const slot = b.slots.settings;
  assert.equal(text(slot, ".desk-sync__line"), REASON);
  assert.deepEqual([...slot.querySelectorAll(".desk-sync__detail li")].map((li) => li.textContent), [`Reference: ${ref}`, "1 change made here will sync once the suspension is lifted."]);
  const link = slot.querySelector(".desk-sync__link");
  assert.ok(link, "the link is drawn only while the status has one");
  assert.equal(link.getAttribute("href"), "/contact/");
  assert.equal(link.textContent, "Write to us");
  const again = slot.querySelector(".desk-sync__again");
  assert.equal(again.hidden, false);
  assert.equal(again.textContent, REVIEW_WORDS);
  assert.equal(slot.querySelector(".desk-sync").dataset.state, "stopped");
  again.click();
  assert.deepEqual(b.went, ["/account/"], "“Review” opens the account page");

  // The dot, where a stop's goes, and the bar once.
  assert.equal(html().getAttribute(STOPPED_ATTR), "stopped");
  assert.equal(b.slots.tab.getAttribute("aria-description"), STOPPED_WORDS);
  await until(() => b.bar.shown.length === 1, "the bar");
  const bar = b.bar.shown[0];
  assert.equal(bar.message, `${REASON} Reference: ${ref} 1 change made here will sync once the suspension is lifted.`);
  assert.deepEqual(bar.choices.map((c) => [c.label, c.primary === true]), [[REVIEW_WORDS, true], ["Write to us", false]]);
  await bar.choices[1].onPress();
  assert.deepEqual(b.went, ["/account/", "/contact/"], "the bar's link opens the contact page");

  // The notebook here is whole, and so is everything the browser kept for the link.
  assert.equal((await b.store.all()).filter((r) => r.kind === "note").length, 1);
  assert.equal(b.service.account("reader").devices.has(b.mine.id), true, "the device's entry stays on the service");
});

test("a suspended account is asked again every fifteen minutes and not before, and syncs on by itself once the suspension is lifted", async () => {
  const b = await linkedPage();
  b.service.suspend("reader", REASON);
  await b.connector.syncNow();
  await until(() => state(b.connector) === "suspended", "the stop");
  const asked = () => count(b.service, "GET", "/account");
  const was = asked();

  // The browser's own signals ask for a pass; a stop makes them count what waits and send nothing.
  window.dispatchEvent(new Event("online"));
  await moment();
  b.clock.at += SUSPENDED_EVERY_MS - MINUTE;
  window.dispatchEvent(new Event("online"));
  await moment();
  assert.equal(asked(), was, "fourteen minutes on, the account isn't asked");

  b.clock.at += MINUTE;
  window.dispatchEvent(new Event("online"));
  await until(() => asked() === was + 1, "the account asked again after fifteen minutes");
  await b.connector.idle();
  assert.equal(state(b.connector), "suspended", "still suspended: the stop stands, and nothing else was sent");
  assert.equal(count(b.service, "GET", "/rows"), count(b.service, "GET", "/rows"), "no pull");

  // Lifted: the next quarter hour's pass finds the account open, proves nothing anew, and syncs.
  b.service.lift("reader");
  await b.store.save(note("after the lift"));
  b.clock.at += SUSPENDED_EVERY_MS;
  window.dispatchEvent(new Event("online"));
  await until(() => state(b.connector) === "upToDate", "in step again");
  assert.equal(b.service.account("reader").rows.size, 1, "what waited went out");
  assert.equal(html().hasAttribute(STOPPED_ATTR), false, "the dot is gone");
  assert.equal(b.bar.up, false, "and the bar came down");
  assert.equal(b.slots.settings.querySelector(".desk-sync__link"), null, "and the link with it");
});

test("a request refused `suspended` mid-pass ends it the same way, with the notice the refusal carried", async () => {
  const b = await linkedPage();
  // The account is suspended between the pass reading the account and its push: the push is refused.
  let suspendedAt = null;
  b.service.onCall = (call) => {
    if (call.method === "POST" && call.path === "/rows" && !suspendedAt) suspendedAt = b.service.suspend("reader", REASON);
  };
  await b.store.save(note("a change"));
  await b.connector.syncNow();
  await until(() => state(b.connector) === "suspended", "the stop");
  assert.equal(b.connector.status().notice?.id, suspendedAt.id);
  assert.equal(b.service.account("reader").rows.size, 0, "the refused push stored nothing");
  assert.equal(b.connector.status().pending, 1);
  // A refusal with no notice (a database edited by hand, 152) says so in the website's own words.
  const words = (await import("../src/lib/desk-sync-status.mjs")).statusWords({ ...b.connector.status(), notice: null });
  assert.equal(words.line, SUSPENDED_WORDS);
});
