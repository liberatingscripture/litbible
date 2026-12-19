// test/desk-account-page-already.test.js
//
// Two people, one browser (BVJ, 2026-12-18; rule 14 of
// src/scripts/desk/account/CLAUDE.md). Signing out of an account whose
// notebook is all in it takes the notebook off the browser, so the next
// person to sign in there finds nothing of the last one's. And a browser that
// holds a notebook of its own is asked, before it is linked, whether what it
// holds is the reader's: linking adds all of it to the account's notebook and
// syncs it to every device.
//
// Driven the way a reader drives it: the real page in a happy-dom window over
// the real store, the real connector, and the notebook service's own code
// (test/helpers/account-page.mjs), with the service keeping a spare key (the
// default) under the published vectors' key 1, which protects nothing.

import { test } from "node:test";
import assert from "node:assert/strict";

import "./helpers/browser-env.mjs";

const { SAFARI_MAC, browser, openPage, synced, until, use, world } = await import("./helpers/account-page.mjs");
const { WORDS, alreadyAsk } = await import("../src/lib/desk-account-words.mjs");
const { peekLink } = await import("../src/lib/desk-sync-link.mjs");
const { openStore } = await import("../src/scripts/desk/store.js");
const { createRecord } = await import("../src/lib/desk-records.mjs");
const { fakeCredentials } = await import("./helpers/fake-credentials.mjs");

/** The vectors' service key 1, as a local run of the service is given it (workers/notebook-service/.dev.vars.example). */
const VECTOR_KEY = {
  SERVICE_KEY_CURRENT: "1",
  SERVICE_KEY_1: "HVVr7GhtQIr6cq0oqduFn9qsprfkoZJWUpGJ74i80Uw",
  SERVICE_KEY_PUBLIC_1: "BLRhtMXAXogqJI3D0g8rNU0Q9vb-cIiP59wOEbN28AtHukUmu41Mx2l3afPpWC0cH5Q49DSEhF36yGnSpLDBwdM",
};
const CTX = () => ({ client: "test-web", contentVersion: "2026.11.24" });
const linkOf = (b) => peekLink({ idb: b.idb });

const noteOf = (body, verse = 16) => createRecord("note", { bookKey: "john", chapter: 3, verse, body, marker: "note" }, { now: new Date(Date.now() - 5000).toISOString(), ...CTX() });

/** Writes records into a browser's notebook the way Study does with no account: straight into its store. */
async function writeHere(b, records) {
  await use(b);
  const store = await openStore({ ctx: CTX });
  for (const record of records) await store.save(record);
}

/** What a browser's notebook holds, read from its storage. */
async function heldIn(b) {
  await use(b);
  return (await openStore({ ctx: CTX })).all();
}

const bodies = (records) => records.filter((r) => r.kind === "note").map((r) => r.body);

/** Fires the browser's held timers until `check` holds, so a change is sent and taken in. */
const settles = (b, check, what) =>
  until(async () => {
    await b.timers.fire();
    return check();
  }, what);

/** A reader whose notebook syncs, set up the default way from `b`, and a note of theirs in the account. */
async function readerWithNote(w, b, body) {
  const page = await openPage(b);
  await page.press(WORDS.create);
  await page.shows(WORDS.setupTitle);
  await page.press(WORDS.setupGo);
  await page.shows(WORDS.homeTitle);
  await synced(page);
  const note = noteOf(body);
  await page.ctx.S.store.save(note);
  await settles(b, () => w.service.sql.prepare("SELECT COUNT(*) AS n FROM rows WHERE id = ?").get(note.id).n === 1, "the note to reach the account");
  await synced(page);
  return page;
}

/** A second computer whose password manager has `creds`' passkey signs in. Returns its page once it has joined. */
async function otherComputer(w, creds) {
  const b = browser(w, { creds, userAgent: SAFARI_MAC });
  const page = await openPage(b);
  await page.press(WORDS.signInPasskey);
  await page.shows(WORDS.joined);
  await synced(page);
  return { b, page };
}

test("two people, one browser: the first signs out, and the second's new account starts with nothing of the first's", async () => {
  const w = world(VECTOR_KEY);
  const b = browser(w);
  const a = await readerWithNote(w, b, "A's own note");

  await a.press(WORDS.signOut);
  await a.press(WORDS.signOutConfirm);
  await a.shows(WORDS.signedOutRemoved);
  assert.deepEqual(await heldIn(b), [], "the browser holds nothing of A's");

  // B, with a passkey of their own, makes an account in the same browser: nothing to ask about.
  b.creds = fakeCredentials({ origin: w.service.pageOrigin });
  const page = await openPage(b);
  await page.press(WORDS.create);
  await page.shows(WORDS.setupTitle);
  assert.equal(page.has(WORDS.alreadyTitle), false);
  await page.press(WORDS.setupGo);
  await page.shows(WORDS.homeTitle);
  await synced(page);

  const other = await otherComputer(w, b.creds);
  await other.b.timers.fire();
  await synced(other.page);
  assert.deepEqual(bodies(await other.page.ctx.S.store.all()), [], "B's other computer has nothing of A's");
});

test("A signs in again in the same browser and gets the notebook back from the account", async () => {
  const w = world(VECTOR_KEY);
  const b = browser(w);
  const a = await readerWithNote(w, b, "back from the account");
  await a.press(WORDS.signOut);
  await a.press(WORDS.signOutConfirm);
  await a.shows(WORDS.signedOutRemoved);

  const page = await openPage(b);
  await page.press(WORDS.signInPasskey);
  await page.shows(WORDS.joined);
  assert.equal(page.has(WORDS.alreadyTitle), false, "an empty browser is asked nothing");
  await settles(b, async () => bodies(await page.ctx.S.store.all()).includes("back from the account"), "the note to come back");
});

test("a browser with notes of its own is asked before a new account takes them, and “Yes” adds them to it", async () => {
  const w = world(VECTOR_KEY);
  const b = browser(w);
  await writeHere(b, [noteOf("written before any account", 16), noteOf("and another", 17)]);

  const page = await openPage(b);
  await page.press(WORDS.create);
  await page.shows(WORDS.alreadyTitle);
  const ask = alreadyAsk({ note: 2 });
  assert.equal(ask, "This browser already has 2 notes. Are they yours?");
  assert.ok(page.has(ask));
  assert.ok(page.has(WORDS.alreadyNote));
  assert.deepEqual(page.labels().slice(0, 2), [WORDS.alreadyYes, WORDS.alreadyNo]);
  assert.equal(await linkOf(b), null, "nothing is linked while it asks");

  await page.press(WORDS.alreadyYes);
  await page.shows(WORDS.setupTitle);
  await page.press(WORDS.setupGo);
  await page.shows(WORDS.homeTitle);
  await synced(page);
  await settles(b, () => w.service.sql.prepare("SELECT COUNT(*) AS n FROM rows").get().n >= 2, "the browser's notebook to reach the account");

  const other = await otherComputer(w, b.creds);
  await settles(other.b, async () => bodies(await other.page.ctx.S.store.all()).length === 2, "the notes to reach the other computer");
});

test("“No, sign out” links nothing, adds nothing, and leaves the browser's notebook as it was", async () => {
  const w = world(VECTOR_KEY);
  const b = browser(w);
  await writeHere(b, [noteOf("someone else's note")]);

  const page = await openPage(b);
  await page.press(WORDS.create);
  await page.shows(WORDS.alreadyTitle);
  assert.ok(page.has(alreadyAsk({ note: 1 })));
  assert.ok(page.has("This browser already has 1 note. Is it yours?"));
  await page.press(WORDS.alreadyNo);
  await page.shows(WORDS.alreadyLeft);
  assert.equal(await linkOf(b), null);
  assert.equal(page.ctx.S.session, null, "the sign-in is over");
  assert.deepEqual(bodies(await heldIn(b)), ["someone else's note"], "the browser's notebook is untouched");
  assert.equal(w.service.sql.prepare("SELECT COUNT(*) AS n FROM rows").get().n, 0, "nothing reached the service");
});

test("a browser with notes of its own is asked before it joins an account's notebook by signing in", async () => {
  const w = world(VECTOR_KEY);
  const first = browser(w);
  await readerWithNote(w, first, "from the first computer");

  const second = browser(w, { creds: first.creds, userAgent: SAFARI_MAC });
  await writeHere(second, [noteOf("from the second computer", 18)]);
  const page2 = await openPage(second);
  await page2.press(WORDS.signInPasskey);
  await page2.shows(WORDS.alreadyTitle);
  assert.equal(await linkOf(second), null, "nothing joined while it asks");
  await page2.press(WORDS.alreadyYes);
  await page2.shows(WORDS.joined);
  await synced(page2);
  await settles(second, async () => bodies(await page2.ctx.S.store.all()).includes("from the first computer"), "the account's note to reach the second computer");
  // Opening a page in another browser stopped this one's connector, as a closed tab would: open it again.
  const again = await openPage(first);
  await settles(first, async () => bodies(await again.ctx.S.store.all()).includes("from the second computer"), "the second computer's note to reach the first");
});

test("a label alone asks nothing: only what a reader would recognize as theirs is counted", async () => {
  const w = world(VECTOR_KEY);
  const b = browser(w);
  await writeHere(b, [createRecord("label", { name: "Advent" }, { now: new Date(Date.now() - 5000).toISOString(), ...CTX() })]);
  const page = await openPage(b);
  await page.press(WORDS.create);
  await page.shows(WORDS.setupTitle);
  assert.equal(page.has(WORDS.alreadyTitle), false);
});

test("what signing out leaves: all of it in the account goes, anything that may not be stays, and a stop keeps it as before", async () => {
  const { signOutLeaves } = await import("../src/scripts/desk/account/notebook.js");
  assert.deepEqual(signOutLeaves({ state: "upToDate", pending: 0, problems: {} }), { clear: true });
  assert.deepEqual(signOutLeaves({ state: "upToDate", pending: 0, problems: { stuck: 1 } }), { unsent: 1 }, "an entry the service refused");
  assert.deepEqual(signOutLeaves({ state: "upToDate", pending: 0, problems: { blocked: 2 } }), { unsent: 2 });
  assert.deepEqual(signOutLeaves({ state: "syncing", pending: 3, problems: {} }), { unsent: 3 });
  for (const state of ["starting", "syncing", "offline", "slowed", "full", "error"]) assert.deepEqual(signOutLeaves({ state, pending: 0, problems: {} }), { unsent: 0 }, state);
  for (const state of ["signedOut", "removed", "otherNotebook", "noKeys", "cantOpen", "suspended"]) assert.deepEqual(signOutLeaves({ state, pending: 4 }), { stop: true }, state);
  assert.deepEqual(signOutLeaves(null), { stop: true });
});

test("the notebook goes only once no other tab is syncing, or after the wait for one that never lets go", async () => {
  const { SYNC_LOCK } = await import("../src/lib/desk-sync-link.mjs");
  const { FORGET_WAIT_MS } = await import("../src/scripts/desk/sync/start.js");
  const w = world(VECTOR_KEY);
  const b = browser(w);
  const page = await readerWithNote(w, b, "held by another tab");

  // Another tab of this browser leads the sync: it holds the lock until it has stopped.
  let letGo = null;
  const other = b.syncEnv.locks.request(SYNC_LOCK, () => new Promise((resolve) => (letGo = resolve)));
  await page.press(WORDS.signOut);
  page.button(WORDS.signOutConfirm).click();
  await until(() => letGo !== null, "the other tab to take the lock as this one's sync stops");
  await until(async () => (await linkOf(b)) === null, "the link to go");
  assert.deepEqual(bodies(await page.ctx.S.store.all()), ["held by another tab"], "nothing goes while another tab may still be writing");
  letGo();
  await other;
  await page.shows(WORDS.signedOutRemoved);
  assert.deepEqual(await page.ctx.S.store.all(), []);

  // A tab that never lets go (one the browser froze) is waited for, then gone ahead without.
  const again = await readerWithNote(w, b, "a frozen tab's");
  b.syncEnv.locks.request(SYNC_LOCK, () => new Promise(() => {}));
  await again.press(WORDS.signOut);
  again.button(WORDS.signOutConfirm).click();
  await until(() => b.timers.waiting().includes(FORGET_WAIT_MS), "the wait to start");
  assert.equal((await again.ctx.S.store.all()).length > 0, true);
  await b.timers.fire((ms) => ms === FORGET_WAIT_MS);
  await again.shows(WORDS.signedOutRemoved);
  assert.deepEqual(await again.ctx.S.store.all(), []);
});
