// test/desk-account-page-spare.test.js
//
// The account page under the default, where the service keeps a spare key
// (the spare key's step SK4), driven the way a reader drives it: the real
// page in a happy-dom window over the real store, the real connector, and
// the notebook service's own code (test/helpers/account-page.mjs). The
// service holds the published test vectors' key 1, which protects nothing.
//
// What the model does with a key is test/desk-account-spare.test.js's. This
// file is about what the page shows, asks, stores, and links: setup that
// asks nothing, a browser that joins by signing in, "End-to-end encryption"
// on the account's home, what a newly signed-in browser is told, and a
// browser that signs in again as the device it was.

import { test } from "node:test";
import assert from "node:assert/strict";

import "./helpers/browser-env.mjs";

const { SAFARI_MAC, browser, openPage, saveCode, synced, until, world } = await import("./helpers/account-page.mjs");
const { WORDS, handedLine, newSessionWords, removeAsk, signOutRemovesAsk } = await import("../src/lib/desk-account-words.mjs");
const { newUntil } = await import("../src/lib/desk-account-session.mjs");
const { peekLink } = await import("../src/lib/desk-sync-link.mjs");
const { openSyncDb } = await import("../src/scripts/desk/sync/sync-db.js");
const ref = await import("../src/lib/desk-crypto.mjs");
const { newDevice } = await import("../src/lib/desk-account.mjs");

/** The vectors' service key 1, as a local run of the service is given it (workers/notebook-service/.dev.vars.example). */
const VECTOR_KEY = {
  SERVICE_KEY_CURRENT: "1",
  SERVICE_KEY_1: "HVVr7GhtQIr6cq0oqduFn9qsprfkoZJWUpGJ74i80Uw",
  SERVICE_KEY_PUBLIC_1: "BLRhtMXAXogqJI3D0g8rNU0Q9vb-cIiP59wOEbN28AtHukUmu41Mx2l3afPpWC0cH5Q49DSEhF36yGnSpLDBwdM",
};

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const ago = (ms) => new Date(Date.now() - ms).toISOString();
const dayOf = (iso) => new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(new Date(iso));

/** What a browser's sync storage holds under `key`. */
async function kept(b, key) {
  const db = await openSyncDb({ idb: b.idb });
  try {
    return await db.get(key);
  } finally {
    db.close();
  }
}

async function keep(b, values) {
  const db = await openSyncDb({ idb: b.idb });
  try {
    await db.set(values);
  } finally {
    db.close();
  }
}

const linkOf = (b) => peekLink({ idb: b.idb });
const hashOf = async (token) => ref.toBase64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))));

/** Moves a column of a session's row, which is how time passes for it. */
async function setSession(w, token, column, value) {
  w.service.sql.prepare(`UPDATE sessions SET ${column} = ? WHERE token_hash = ?`).run(value, await hashOf(token));
}

const sentTo = (w, method, path) => w.sent.filter((request) => request.method === method && request.path === path);

const home = () => {
  const root = document.querySelector("[data-account-page]");
  const section = (title) => [...root.querySelectorAll(".account__section")].find((el) => el.querySelector("h2")?.textContent === title) ?? null;
  return { root, section };
};

/** Waits for the home's lists: the section that needs them is shown. */
const filled = (page) => until(() => home().section(WORDS.e2eTitle)?.hidden === false, `the home to fill in; it shows: ${page.text().slice(0, 300)}`);

/** A reader with an account and a notebook set up the default way, on a computer. Returns the page on its home. */
async function setUpDefault(w, b = browser(w)) {
  const page = await openPage(b);
  await page.press(WORDS.create);
  await page.shows(WORDS.setupTitle);
  await page.press(WORDS.setupGo);
  await page.shows(WORDS.homeTitle);
  await synced(page);
  await filled(page);
  return { b, page };
}

/** A second computer whose password manager has the first one's passkey signs in, and so joins. */
async function joinBySigningIn(w, first, userAgent = SAFARI_MAC) {
  const b = browser(w, { creds: first.b.creds, userAgent });
  const page = await openPage(b);
  await page.press(WORDS.signInPasskey);
  await page.shows(WORDS.joined);
  await synced(page);
  await filled(page);
  return { b, page };
}

/** Opens `b`'s home again and waits for it to fill in. */
async function reopen(b) {
  const page = await openPage(b);
  await synced(page);
  await filled(page);
  return page;
}

/* ── Setting up ─────────────────────────────────────────────────────────── */

test("by default setup asks nothing: one button, one quiet line about the option, and no recovery code", async () => {
  const w = world(VECTOR_KEY);
  const b = browser(w);
  const page = await openPage(b);
  await page.press(WORDS.create);
  await page.shows(WORDS.setupTitle);
  assert.ok(page.has(WORDS.setupSpare), "the screen says who holds a key");
  assert.deepEqual(page.labels(), [WORDS.setupGo, WORDS.signOut, WORDS.setupOptionGo]);
  assert.equal(page.root.querySelector("input"), null, "nothing is asked");
  const quiet = page.root.querySelector(".account__hint");
  assert.equal(quiet.textContent, WORDS.setupOption, "one quiet line names the option");
  assert.equal(page.button(WORDS.setupGo).className, "account__button account__button--primary kit-btn kit-btn--filled");
  assert.equal(page.button(WORDS.setupOptionGo).className, "account__button account__button--plain kit-btn kit-btn--plain");

  await page.press(WORDS.setupGo);
  await page.shows(WORDS.homeTitle);
  assert.ok(page.has(WORDS.setupDone));
  assert.equal(page.code(), null, "there is no recovery code to save");
  await synced(page);
  await filled(page);

  const [setup] = sentTo(w, "POST", "/notebook");
  assert.deepEqual(setup.body.holders.map((holder) => holder.kind), ["service"]);

  // The home: "End-to-end encryption," off; no recovery code section; a new device just signs in.
  const { section } = home();
  const e2e = section(WORDS.e2eTitle);
  assert.ok(e2e.textContent.includes(WORDS.e2eOff));
  assert.ok(page.button(WORDS.e2eTurnOn), "the first device may turn it on at once: it set the notebook up");
  assert.equal(e2e.textContent.includes(WORDS.keyTitle), false, "where the key lives is inside the option, and the option is off");
  assert.equal(section(WORDS.recoveryTitle).hidden, true);
  assert.ok(section(WORDS.devicesTitle).textContent.includes(WORDS.addDeviceSpare));
  const folded = section(WORDS.devicesTitle).querySelector("details");
  assert.equal(folded.querySelector("summary").textContent, WORDS.addDeviceCode);
  assert.equal(folded.open, false, "the code's field is within reach, folded away");
  assert.equal(page.root.querySelector(".account__notice"), null);

  // What the sync keeps: the session that opened the notebook, and which setting it last saw.
  assert.equal(await kept(b, "was"), await kept(b, "token"));
  assert.ok((await kept(b, "seen")).includes("setting:spare"));

  // The sign-out question says what coming back takes under the default.
  page.root.querySelector("[data-account-signout]").click();
  await page.shows(signOutRemovesAsk("spare"));
});

test("“Set up with end-to-end encryption” leads to the choice of where the key lives, and back", async () => {
  const w = world(VECTOR_KEY);
  const b = browser(w);
  const page = await openPage(b);
  await page.press(WORDS.create);
  await page.shows(WORDS.setupTitle);
  await page.press(WORDS.setupOptionGo);
  await page.shows(WORDS.setupOn);
  assert.ok(page.has(WORDS.setupLede) && page.has(WORDS.setupNext));
  assert.deepEqual(page.labels(), [WORDS.setupContinue, WORDS.setupOptionBack, WORDS.signOut]);
  assert.equal(page.root.querySelectorAll("input[type=radio]").length, 2);
  await page.press(WORDS.setupOptionBack);
  await page.shows(WORDS.setupSpare);

  await page.press(WORDS.setupOptionGo);
  page.root.querySelector("#account-key-device").checked = true;
  await page.press(WORDS.setupContinue);
  await page.shows(WORDS.codeTitle);
  await saveCode(page);
  await page.shows(WORDS.homeTitle);
  await synced(page);
  await filled(page);
  assert.deepEqual(sentTo(w, "POST", "/notebook")[0].body.holders.map((holder) => holder.kind), ["recovery"]);

  const { section } = home();
  const e2e = section(WORDS.e2eTitle);
  assert.ok(e2e.textContent.includes(WORDS.e2eOn));
  assert.ok(e2e.textContent.includes(WORDS.keyTitle) && e2e.textContent.includes(WORDS.keyDevice), "where the key lives is inside the option");
  assert.ok(page.button(WORDS.e2eTurnOff));
  assert.equal(section(WORDS.recoveryTitle).hidden, false);
  assert.ok(section(WORDS.devicesTitle).textContent.includes(WORDS.addDeviceLede), "a new device joins by approval, so its field is shown");
  assert.ok((await kept(b, "seen")).includes("setting:end-to-end"));
});

test("a notebook set up on the preview before the spare key counts as having the option on, and can turn it off once the service holds a key", async () => {
  const w = world();
  const b = browser(w);
  let page = await openPage(b);
  await page.press(WORDS.create);
  await page.shows(WORDS.setupTitle);
  assert.equal(page.has(WORDS.setupSpare), false, "a service that names no key offers no spare key");
  assert.deepEqual(page.labels(), [WORDS.setupContinue, WORDS.signOut]);
  page.root.querySelector("#account-key-device").checked = true;
  await page.press(WORDS.setupContinue);
  await page.shows(WORDS.codeTitle);
  await saveCode(page);
  await synced(page);
  await filled(page);
  assert.ok(home().section(WORDS.e2eTitle).textContent.includes(WORDS.e2eOn));
  assert.equal(page.button(WORDS.e2eTurnOff), null, "with no key to seal a spare key to, turning it off isn't offered");

  // What this browser knew was written before the setting was kept: ids alone.
  await keep(b, { seen: (await kept(b, "seen")).filter((token) => !token.startsWith("setting:")) });
  Object.assign(w.service.env, VECTOR_KEY);
  page = await reopen(b);
  assert.equal(page.root.querySelector(".account__notice"), null, "nothing is announced of a notebook that was always this way");
  assert.ok((await kept(b, "seen")).includes("setting:end-to-end"), "and the setting is known from here on");

  await page.press(WORDS.e2eTurnOff);
  await page.shows(WORDS.e2eOffAsk);
  await page.press(WORDS.e2eOffYes);
  await page.shows(WORDS.e2eNowOff);
  await synced(page);
  await filled(page);
  const { section } = home();
  assert.ok(section(WORDS.e2eTitle).textContent.includes(WORDS.e2eOff));
  assert.equal(sentTo(w, "POST", "/holders").at(-1).body.holder.kind, "service");
  assert.equal(page.ctx.S.account.kid, 1, "the key didn't change");
  // The recovery code from before still opens the notebook, and the home says so.
  assert.equal(section(WORDS.recoveryTitle).hidden, false);
  assert.ok(section(WORDS.recoveryTitle).textContent.includes(WORDS.recoveryLeft));
  assert.equal(page.root.querySelector(".account__notice"), null, "its own change is nothing to tell its reader of");
  assert.ok((await kept(b, "seen")).includes("setting:spare"));
});

/* ── Joining by signing in ──────────────────────────────────────────────── */

test("a second computer signs in and its notebook opens, with nothing asked; the first is told who, when, and how", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const b = browser(w, { creds: first.b.creds, userAgent: SAFARI_MAC });
  const page2 = await openPage(b);
  const prompts = b.creds.prompts;
  await page2.press(WORDS.signInPasskey);
  await page2.shows(WORDS.joined);
  assert.equal(b.creds.prompts, prompts + 1, "one prompt: the sign-in's own");
  const [asked] = sentTo(w, "POST", "/keyring/service");
  assert.equal(sentTo(w, "POST", "/keyring/service").length, 1);
  assert.deepEqual(Object.keys(asked.body).sort(), ["device", "platform", "public"]);
  await synced(page2);
  await filled(page2);
  assert.equal((await linkOf(b)).notebook, (await linkOf(first.b)).notebook);
  assert.equal(await kept(b, "account"), undefined, "the page's own sign-in became the sync's, and the device kept for the join went with it");
  assert.equal(await kept(b, "was"), await kept(b, "token"));
  assert.equal(page2.root.querySelector(".account__notice"), null, "a device isn't news to itself");

  // The first computer's home: one notice, the spec's sentence, and where to act on it.
  const page1 = await reopen(first.b);
  const added = page1.ctx.S.account ? new Date().toISOString() : null;
  const notice = page1.root.querySelector(".account__notice");
  assert.equal(notice.querySelectorAll("li").length, 1, "one notice for the hand-over and the join");
  assert.equal(notice.querySelector("li").textContent, `“Safari on Mac” opened your Notebook on ${dayOf(added)}, signed in with a passkey.`);
  assert.equal(notice.querySelector("p").textContent, WORDS.handedWhere);
  await page1.press(WORDS.ok);
  assert.equal(page1.root.querySelector(".account__notice"), null);

  // The record of hand-overs, under the devices.
  const devices = home().section(WORDS.devicesTitle);
  const record = devices.querySelector(".account__handed");
  assert.equal(record.querySelector("h3").textContent, WORDS.handedTitle);
  assert.equal(record.querySelectorAll("li").length, 1);
  assert.equal(record.querySelector(".account__item-name").textContent, "Safari on Mac");
  assert.equal(record.querySelector("li .account__hint").textContent, handedLine({ platform: "web", when: added, through: "passkey" }, "en-US"));

  const again = await reopen(first.b);
  assert.equal(again.root.querySelector(".account__notice"), null, "told once");
});

test("a browser that just signed in is new to the notebook: what waits seven days is said in place of its button", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const second = await joinBySigningIn(w, first);
  const page = second.page;
  const until7 = newUntil(page.ctx.S.account);
  assert.ok(until7, "the service says until when");
  // Each place names its own step in the same sentence.
  const told = (step) => newSessionWords(until7, "en-US", step);

  const { section } = home();
  const e2e = section(WORDS.e2eTitle);
  assert.ok(e2e.textContent.includes(WORDS.e2eOff));
  assert.equal(page.button(WORDS.e2eTurnOn), null, "turning the option on waits");
  assert.ok(e2e.textContent.includes(told("e2e")));

  const ways = section(WORDS.waysTitle);
  assert.equal(ways.querySelector("button"), null, "a way to sign in is neither added nor removed");
  assert.ok(ways.textContent.includes(told("ways")));

  const devices = section(WORDS.devicesTitle);
  devices.querySelector("details").open = true;
  assert.equal(devices.querySelector("details input"), null, "and no device is approved");
  assert.ok(devices.querySelector("details").textContent.includes(told("device")));
  // Removing a device and renaming this one don't wait.
  assert.ok(page.button(WORDS.remove) && page.button(WORDS.rename));

  // Deleting waits too, and the box says why.
  await page.press(WORDS.deleteOpen);
  assert.ok(page.has(WORDS.deleteWaitsNew));
  assert.ok(page.button(WORDS.deleteAsk));

  // Seven days on, the same sign-in may do all of it.
  await setSession(w, await kept(second.b, "token"), "opened", ago(8 * DAY));
  const later = await reopen(second.b);
  assert.equal(newUntil(later.ctx.S.account), null);
  assert.ok(later.button(WORDS.e2eTurnOn));
  assert.ok(home().section(WORDS.waysTitle).querySelector("button"));
});

test("a join whose answer never came is finished on the next try, as the same device, with one line on the record", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const b = browser(w, { creds: first.b.creds, userAgent: SAFARI_MAC });
  const page = await openPage(b);

  // The hand-over's answer is lost, and then the join's.
  let drops = ["/keyring/service", "/devices"];
  w.net.after = ({ method, path }) => {
    if (method !== "POST" || path !== drops[0]) return;
    drops = drops.slice(1);
    throw new TypeError("the connection dropped");
  };
  await page.press(WORDS.signInPasskey);
  await page.shows(WORDS.tryAgain);
  assert.match(page.alert(), /can’t be reached/);
  const keptJoin = (await kept(b, "account")).join;
  assert.ok(keptJoin.device.key.privateKey, "the device asked for was kept before the service was asked");
  assert.equal(keptJoin.device.key.privateKey.extractable, false);

  await page.press(WORDS.tryAgain);
  await page.shows(WORDS.tryAgain);
  assert.match(page.alert(), /can’t be reached/, "the join's own answer was lost this time");
  const asks = sentTo(w, "POST", "/keyring/service");
  assert.equal(asks.length, 2);
  assert.equal(asks[1].body.device, asks[0].body.device, "the same device is asked for again");
  assert.equal(asks[0].body.device, keptJoin.device.id);

  // The page is opened again: the service says the session is open, and the keyring it holds for the device finishes the join.
  w.net.after = null;
  const again = await openPage(b);
  await again.shows(WORDS.joined);
  await synced(again);
  await filled(again);
  assert.equal(sentTo(w, "POST", "/devices").length, 1, "it joined once");
  assert.equal(sentTo(w, "GET", "/keyring").length >= 1, true);
  assert.equal(again.ctx.S.connector.device().id, keptJoin.device.id);

  const page1 = await reopen(first.b);
  assert.equal(home().section(WORDS.devicesTitle).querySelectorAll(".account__handed li").length, 1, "and the record has one line for it");
  assert.equal(page1.root.querySelectorAll(".account__notice li").length, 1);
});

test("a join whose answer never came, taken up under another sign-in, joins as a new device and leaves the entry it can't take", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const b = browser(w, { creds: first.b.creds, userAgent: SAFARI_MAC });
  const page = await openPage(b);

  // The join is accepted, and its answer is lost.
  w.net.after = ({ method, path }) => {
    if (method !== "POST" || path !== "/devices") return;
    w.net.after = null;
    throw new TypeError("the connection dropped");
  };
  await page.press(WORDS.signInPasskey);
  await page.shows(WORDS.tryAgain);
  const lost = sentTo(w, "POST", "/keyring/service")[0].body.device;

  // The reader signs out there and signs in again, in the same visit: the entry is the first sign-in's,
  // and the service attaches a sign-in that is new to its own entry alone.
  await page.press(WORDS.signOut);
  await page.shows(WORDS.signInTitle);
  await page.press(WORDS.signInPasskey);
  await page.shows(WORDS.joined);
  await synced(page);
  await filled(page);
  const asks = sentTo(w, "POST", "/keyring/service").map((sent) => sent.body.device);
  assert.equal(asks.length, 3);
  assert.deepEqual(asks.slice(0, 2), [lost, lost], "the device it kept is asked for first");
  assert.notEqual(asks[2], lost, "and then a new one");
  assert.equal(page.ctx.S.connector.device().id, asks[2]);
  assert.equal((await kept(b, "account"))?.join, undefined, "nothing of the join is kept once it has joined");
  // The entry it couldn't take is still on the list, for the reader to remove.
  const names = [...home().section(WORDS.devicesTitle).querySelector(".account__list").querySelectorAll(".account__item-name")].map((el) => el.textContent);
  assert.deepEqual(names.sort(), ["Chrome on Windows", "Safari on Mac", "Safari on Mac"]);
});

test("a sign-in more than ten minutes old is asked for again, and then opens the notebook", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const b = browser(w, { creds: first.b.creds, userAgent: SAFARI_MAC });
  const page = await openPage(b);
  w.net.after = ({ method, path }) => {
    if (method !== "POST" || path !== "/keyring/service") return;
    w.net.after = null;
    throw new TypeError("the connection dropped");
  };
  await page.press(WORDS.signInPasskey);
  await page.shows(WORDS.tryAgain);
  const old = (await kept(b, "account")).token;
  await setSession(w, old, "created", ago(11 * MINUTE));

  await page.press(WORDS.tryAgain);
  await page.shows(WORDS.signInAgain);
  assert.ok(page.button(WORDS.signInPasskey), "the sign-in screen, with why");
  assert.equal(await kept(b, "account"), undefined, "the sign-in that can no longer be handed the key is ended and forgotten");
  assert.equal(w.service.sql.prepare("SELECT COUNT(*) AS n FROM sessions WHERE token_hash = ?").get(await hashOf(old)).n, 0);

  await page.press(WORDS.signInPasskey);
  await page.shows(WORDS.joined);
  await synced(page);
  const asks = sentTo(w, "POST", "/keyring/service");
  assert.equal(asks.at(-1).body.device, asks[0].body.device, "still the device this visit first asked for");
});

/* ── "End-to-end encryption" on the home ────────────────────────────────── */

test("turning the option on: the question, where the key lives, the recovery code, and the other computer is told; then off again", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const second = await joinBySigningIn(w, first);

  let page1 = await reopen(first.b);
  await page1.press(WORDS.ok); // the second computer's sign-in
  page1.root.querySelector("[data-account-e2e-on]").click();
  await page1.shows(WORDS.e2eOnAsk);
  assert.match(document.activeElement?.textContent ?? "", /^With end-to-end encryption, only you can open your notes, not even LIT Bible\./, "focus is on the question");
  const box = page1.root.querySelector(".account__confirm");
  assert.equal(box.querySelectorAll("input[type=radio]").length, 2, "the choice is inside the question");
  assert.deepEqual([...box.querySelectorAll("label .account__choice-title")].map((el) => el.textContent), [WORDS.followTitle, WORDS.deviceTitle]);
  box.querySelector("#account-e2e-device").checked = true;

  await page1.press(WORDS.e2eOnYes);
  await page1.shows(WORDS.codeTitle);
  const change = sentTo(w, "POST", "/notebook/key").at(-1).body;
  assert.equal(change.removeHolders.length, 1);
  assert.deepEqual(change.newHolders.map((holder) => holder.kind), ["recovery"]);
  assert.ok((await kept(first.b, "seen")).includes("setting:end-to-end"), "its own change is taken as seen at once, before the code is confirmed");
  await saveCode(page1);
  await page1.shows(WORDS.e2eNowOn);
  await synced(page1);
  await filled(page1);
  let { section } = home();
  assert.ok(section(WORDS.e2eTitle).textContent.includes(WORDS.e2eOn) && section(WORDS.e2eTitle).textContent.includes(WORDS.keyDevice));
  assert.equal(section(WORDS.recoveryTitle).hidden, false);
  assert.ok(section(WORDS.recoveryTitle).textContent.includes(WORDS.recoveryHave));
  assert.equal(page1.root.querySelector(".account__notice"), null);

  // The other computer catches up with the new key, and is told once, in the spec's sentence.
  let page2 = await reopen(second.b);
  const on = page2.root.querySelector(".account__notice");
  assert.deepEqual([...on.querySelectorAll("li")].map((li) => li.textContent), [`End-to-end encryption was turned on for your Notebook from “Chrome on Windows” on ${dayOf(new Date().toISOString())}.`]);
  assert.equal(on.querySelector("p"), null, "no sign-in is in it, so nothing is said of where to act on one");
  await page2.press(WORDS.ok);
  assert.ok(home().section(WORDS.e2eTitle).textContent.includes(WORDS.e2eOn));
  assert.equal(newUntil(page2.ctx.S.account), null, "with no spare key, no session is new");

  // A third computer that signs in now is asked how to open the notebook: signing in alone opens nothing.
  const third = browser(w, { creds: first.b.creds });
  const page3 = await openPage(third);
  await page3.press(WORDS.signInPasskey);
  await page3.shows(WORDS.joinTitle);
  assert.equal(sentTo(w, "POST", "/keyring/service").length, 1, "the spare key isn't asked for where the holders show none");
  assert.deepEqual(page3.labels(), [WORDS.joinApprove, WORDS.joinRecovery, WORDS.replaceAsk, WORDS.signOut]);

  // Off again, from the first computer.
  page1 = await reopen(first.b);
  await page1.press(WORDS.e2eTurnOff);
  assert.ok(page1.has(WORDS.e2eOffAsk));
  await page1.press(WORDS.e2eOffYes);
  await page1.shows(WORDS.e2eNowOff);
  await synced(page1);
  await filled(page1);
  ({ section } = home());
  assert.ok(section(WORDS.e2eTitle).textContent.includes(WORDS.e2eOff));
  assert.ok(section(WORDS.recoveryTitle).textContent.includes(WORDS.recoveryLeft));

  page2 = await reopen(second.b);
  assert.deepEqual(
    [...page2.root.querySelectorAll(".account__notice li")].map((li) => li.textContent),
    [`End-to-end encryption was turned off for your Notebook from “Chrome on Windows” on ${dayOf(new Date().toISOString())}. LIT Bible now keeps a spare key.`],
  );
});

test("removing a device under the default says it can come back by signing in, and offers the option that keeps it out", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const second = await joinBySigningIn(w, first);

  const page1 = await reopen(first.b);
  await page1.press(WORDS.ok);
  await page1.press(WORDS.remove);
  const ask = removeAsk("Safari on Mac", { spare: true });
  assert.ok(page1.has(ask));
  const question = page1.root.querySelector(".account__confirm");
  assert.ok(question.textContent.includes(WORDS.removeOffer));
  // The offer opens the option's own question, and this one is put away.
  [...question.querySelectorAll("button")].find((el) => el.textContent === WORDS.e2eTurnOn).click();
  await page1.shows(WORDS.e2eOnAsk);
  assert.equal(page1.has(ask), false);
  await page1.press(WORDS.cancel);

  await page1.press(WORDS.remove);
  await page1.press(WORDS.removeYes);
  await page1.shows(WORDS.keyChanged);
  await synced(page1);
  await until(() => !home().section(WORDS.devicesTitle).querySelector(".account__list").textContent.includes("Safari on Mac"), "the removed device to leave the list");
  assert.equal(page1.code(), null, "no recovery code is made: the spare key is the way back");
  const change = sentTo(w, "POST", "/notebook/key").at(-1).body;
  assert.deepEqual([change.removeHolders, change.newHolders, change.holders.length], [[], [], 1], "the spare key is kept through the change of key");

  // The removed computer is signed out; signing in to the account on it opens the notebook again, as the question said.
  const page2 = await openPage(second.b);
  await synced(page2, "signedOut");
  await page2.press(WORDS.stopSignIn);
  await synced(page2, "removed");
  await page2.press(WORDS.stopJoin);
  await page2.shows(WORDS.joined);
  await synced(page2);
  assert.equal(sentTo(w, "POST", "/keyring/service").length, 2, "it asked for the spare key, as a new device");
  assert.equal((await page2.ctx.S.connector.keyring()).current, 2);
});

/* ── Signing in again as the device it was ──────────────────────────────── */

test("a browser whose sign-in ran out signs in again as the same device: it names its last session, and keeps its standing", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const second = await joinBySigningIn(w, first);
  const old = await kept(second.b, "token");
  // Its seven days are up, and then its sign-in runs out.
  await setSession(w, old, "opened", ago(8 * DAY));
  await setSession(w, old, "expires", ago(MINUTE));

  const page = await openPage(second.b);
  await synced(page, "signedOut");
  await page.press(WORDS.stopSignIn);
  await synced(page);
  await filled(page);
  const proof = sentTo(w, "POST", "/session/proof").at(-1).body;
  assert.equal(proof.was, old, "the proof names the session this browser last opened the notebook with");
  const now = await kept(second.b, "token");
  assert.notEqual(now, old);
  assert.equal(await kept(second.b, "was"), now, "and the new session takes its place once it has opened the notebook");
  assert.equal(newUntil(page.ctx.S.account), null, "it is the device it was, so nothing waits seven days again");
  assert.ok(page.button(WORDS.e2eTurnOn));
  assert.equal(sentTo(w, "POST", "/keyring/service").length, 1, "no spare key was asked for: it had the key");
});

test("a browser that was still new when its sign-in ran out is still new once it has signed in again, and its home says so", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const second = await joinBySigningIn(w, first);
  await setSession(w, await kept(second.b, "token"), "expires", ago(MINUTE));

  const page = await openPage(second.b);
  await synced(page, "signedOut");
  await page.press(WORDS.stopSignIn);
  await synced(page);
  await filled(page);
  // The account was first read before the new sign-in had opened the notebook, when the service says nothing of this.
  const until7 = newUntil(page.ctx.S.account);
  assert.ok(until7, "it takes the standing of the session it was, which is still new");
  const e2e = home().section(WORDS.e2eTitle);
  assert.equal(page.button(WORDS.e2eTurnOn), null);
  assert.ok(e2e.textContent.includes(newSessionWords(until7, "en-US", "e2e")));
  assert.equal(home().section(WORDS.waysTitle).querySelector("button"), null);
});

test("a browser the service doesn't know as the device it was can't open its old entry: “Join again” joins it as a new device", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const second = await joinBySigningIn(w, first);
  const old = await kept(second.b, "token");
  const oldDevice = second.page.ctx.S.connector.device().id;
  await setSession(w, old, "expires", ago(MINUTE));
  await keep(second.b, { was: undefined }); // it kept no session to name

  const page = await openPage(second.b);
  await synced(page, "signedOut");
  await page.press(WORDS.stopSignIn);
  await synced(page, "cantOpen");
  assert.equal(page.ctx.S.connector.status().reason, "ownEntry");
  await page.shows("This browser can’t open your synced Notebook, so it isn’t syncing.");
  assert.deepEqual(page.labels().slice(0, 2), [WORDS.stopJoin, WORDS.stopLeave]);

  await page.press(WORDS.stopJoin);
  await page.shows(WORDS.joined);
  await synced(page);
  await filled(page);
  assert.notEqual(page.ctx.S.connector.device().id, oldDevice, "a new device, with a new id");
  assert.equal(sentTo(w, "POST", "/keyring/service").length, 2);
  assert.equal((await linkOf(second.b)).notebook, (await linkOf(first.b)).notebook, "the same notebook, and the notebook in the browser stayed");
  // Its old entry stays on the list until the reader removes it.
  const listed = [...home().section(WORDS.devicesTitle).querySelector(".account__list").querySelectorAll(".account__item-name")].map((el) => el.textContent);
  assert.equal(listed.filter((name) => name === "Safari on Mac").length, 2);
  assert.equal(home().section(WORDS.devicesTitle).querySelectorAll(".account__handed li").length, 2, "and the record has both sign-ins");
});

test("a browser whose session is still open and that can no longer open its key signs its entry out, signs in again, and joins as a new device", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const second = await joinBySigningIn(w, first);
  const oldDevice = second.page.ctx.S.connector.device().id;
  // Its device key is gone (another pair is in its place), so the keyring sealed to it opens nothing.
  const stored = await kept(second.b, "device");
  await keep(second.b, { device: { ...stored, key: (await newDevice({ name: "another" })).key } });

  const page = await openPage(second.b);
  await synced(page, "cantOpen");
  assert.deepEqual(page.labels().slice(0, 2), [WORDS.stopJoin, WORDS.stopLeave]);
  await page.press(WORDS.stopJoin);
  // The service refuses an open session the spare key, so the browser signs its own entry out and asks for a sign-in.
  await page.shows(WORDS.signInAgain);
  assert.ok(page.button(WORDS.signInPasskey));
  assert.equal(sentTo(w, "DELETE", `/devices/${oldDevice}`).length, 1, "its own entry, signed out");
  assert.equal(w.service.sql.prepare("SELECT COUNT(*) AS n FROM devices WHERE id = ?").get(oldDevice).n, 0);

  await page.press(WORDS.signInPasskey);
  await page.shows(WORDS.joined);
  await synced(page);
  await filled(page);
  assert.notEqual(page.ctx.S.connector.device().id, oldDevice, "a new device, with a new id");
  assert.equal((await linkOf(second.b)).notebook, (await linkOf(first.b)).notebook);
  const names = [...home().section(WORDS.devicesTitle).querySelector(".account__list").querySelectorAll(".account__item-name")].map((el) => el.textContent);
  assert.deepEqual(names.sort(), ["Chrome on Windows", "Safari on Mac"], "one entry for it, since the old one was signed out");
  assert.ok(newUntil(page.ctx.S.account), "having signed itself out, it is new to the notebook again");
});

/* ── A dead spare key ───────────────────────────────────────────────────── */

test("the home replaces a spare key the service can no longer open, and says nothing of a change", async () => {
  const w = world(VECTOR_KEY);
  const first = await setUpDefault(w);
  const next = await ref.generateKeyPair();
  delete w.service.env.SERVICE_KEY_1;
  Object.assign(w.service.env, { SERVICE_KEY_CURRENT: "2", SERVICE_KEY_2: ref.toBase64url(next.d), SERVICE_KEY_PUBLIC_2: ref.toBase64url(next.public) });

  const page = await reopen(first.b);
  const made = sentTo(w, "POST", "/holders");
  assert.equal(made.length, 1);
  assert.deepEqual([made[0].body.holder.kind, made[0].body.holder.sk], ["service", 2]);
  assert.ok(home().section(WORDS.e2eTitle).textContent.includes(WORDS.e2eOff));
  assert.equal(page.root.querySelector(".account__notice"), null);
  assert.ok(home().section(WORDS.devicesTitle).textContent.includes(WORDS.addDeviceSpare), "a new device can sign in again");

  const again = await reopen(first.b);
  assert.equal(sentTo(w, "POST", "/holders").length, 1, "once");
  assert.equal(again.root.querySelector(".account__notice"), null);
});

/* ── The sentence above the sign-in buttons ─────────────────────────────── */

test("the box on /delete-account/ carries the sentence above its sign-in button too", async () => {
  const w = world(VECTOR_KEY);
  const page = await openPage(browser(w), { kind: "delete" });
  await until(() => page.button(WORDS.signInPasskey), "the box's sign-in button");
  assert.deepEqual(page.labels(), [WORDS.signInPasskey]);
  const agree = page.root.querySelector(".account__agree");
  assert.deepEqual([...agree.querySelectorAll("a")].map((a) => a.getAttribute("href")), ["/terms/", "/privacy/"]);
  assert.equal(agree.nextElementSibling, page.button(WORDS.signInPasskey).parentElement);
});
