// The spare key, on the website's side (the spare key's step SK4), run
// against the notebook service's own code as test/desk-account.test.js is:
// every request is answered by workers/notebook-service/src/ on a real
// SQLite database. The service here holds the published test vectors' key 1
// (workers/notebook-service/.dev.vars.example names it: it protects
// nothing), so a notebook can be at the default.
//
// What this file holds the model (src/lib/desk-account.mjs) to: setup makes
// the service's holder alone; a device that signs in is handed the key and
// joins; the setting is read from the holder cards; "End-to-end encryption"
// turns on and off; a session new to the notebook is told so; and what each
// device announces of the others.

import assert from "node:assert/strict";
import { test } from "node:test";

import { realService } from "./helpers/real-notebook-service.mjs";
import { fakeCredentials } from "./helpers/fake-credentials.mjs";
import * as ref from "../src/lib/desk-crypto.mjs";
import { createApi } from "../src/scripts/desk/sync/service.js";
import { prfOnly } from "../src/lib/desk-passkey.mjs";
import * as session from "../src/lib/desk-account-session.mjs";
import * as account from "../src/lib/desk-account.mjs";
import { WORDS, failureWords, handedLine, isSignInNews, newSessionWords, newsWords, removeAsk, signOutAsk } from "../src/lib/desk-account-words.mjs";

const PRF = (await ref.prfInput()).bytes;
const { AccountRefusal, AccountStop } = account;

/** The vectors' service key 1, as a local run of the service is given it. */
export const VECTOR_KEY = {
  SERVICE_KEY_CURRENT: "1",
  SERVICE_KEY_1: "HVVr7GhtQIr6cq0oqduFn9qsprfkoZJWUpGJ74i80Uw",
  SERVICE_KEY_PUBLIC_1: "BLRhtMXAXogqJI3D0g8rNU0Q9vb-cIiP59wOEbN28AtHukUmu41Mx2l3afPpWC0cH5Q49DSEhF36yGnSpLDBwdM",
};

function world(env = VECTOR_KEY) {
  const service = realService({ env });
  const sent = [];
  const fetch = (url, init = {}) => {
    sent.push({ method: init.method, path: new URL(url).pathname, body: init.body ? JSON.parse(init.body) : null });
    return service.fetch(url, init);
  };
  const carrier = (options) => createApi({ service: service.origin, fetch, pageOrigin: service.pageOrigin, ...options }).call;
  return { service, sent, door: carrier({ signIn: true }), api: (token) => carrier({ token: () => token }) };
}

const lastSent = (w, path) => w.sent.filter((request) => request.path === path).at(-1)?.body;
const hashOf = async (token) => ref.toBase64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))));
const ago = (ms) => new Date(Date.now() - ms).toISOString();
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/** Moves a column of a session's row, which is how time passes for it. */
async function setSession(w, token, column, value) {
  w.service.sql.prepare(`UPDATE sessions SET ${column} = ? WHERE token_hash = ?`).run(value, await hashOf(token));
}

async function signUp(w, browser = fakeCredentials()) {
  const made = await session.signUpWithPasskey({ call: w.door, credentials: browser, prfInput: PRF });
  return { ...made, browser, call: w.api(made.token) };
}

async function signIn(w, browser) {
  const made = await session.signInWithPasskey({ call: w.door, credentials: browser, prfInput: PRF });
  return { ...made, browser, call: w.api(made.token) };
}

function syncedBrowser(from) {
  const browser = fakeCredentials();
  browser.passkeys.push(...from.passkeys);
  return browser;
}

/** The passkey's PRF output: what it gave already, or one more prompt for it. */
const prfFor = async (browser, passkey) =>
  passkey.prf ?? (await prfOnly({ credentials: browser, rpId: passkey.rpId, allow: [passkey.id], prfInput: PRF, random: ref.randomBytes })).output;

/** A refusal as the service words it, for the sentence the page says of it. */
const refusal = (error, more = {}) => new AccountRefusal(error === "exists" ? 409 : 403, { error, ...more }, "a test");

/** An account whose notebook is set up the default way, from one computer. */
async function setUpDefault(w, name = "Chrome on Windows") {
  const first = await signUp(w);
  const device = await account.newDevice({ name });
  const { serviceKey } = await session.readAccount(first.call);
  const made = await account.setUp({ call: first.call, device, spare: serviceKey });
  return { ...first, device, held: made.held, made };
}

/** A second computer signs in and is handed the key. */
async function joinBySigningIn(w, reader, name = "Firefox on a Mac") {
  const second = await signIn(w, syncedBrowser(reader.browser));
  const device = await account.newDevice({ name });
  const { notebook } = await session.readAccount(second.call);
  const joined = await account.joinBySpareKey({ call: second.call, device, notebook });
  return { ...second, device, held: joined.held, joined };
}

const lists = (who) => account.readLists({ call: who.call, held: who.held });

async function refused(run, word, about) {
  await assert.rejects(run, (error) => {
    assert.ok(error instanceof AccountRefusal, `expected the service to refuse, got ${error}`);
    assert.equal(error.word, word);
    if (about) assert.ok(error.is(word, about), `${word}, but not about ${about}: ${JSON.stringify(error.detail)}`);
    return true;
  });
}

const stops = (run, why) =>
  assert.rejects(run, (error) => {
    assert.ok(error instanceof AccountStop, `expected a stop, got ${error}`);
    assert.equal(error.why, why);
    return true;
  });

/* ── Setting up ─────────────────────────────────────────────────────────── */

test("by default the notebook is set up with the service's holder and no other: no passkey holder, no recovery code", async () => {
  const w = world();
  const reader = await setUpDefault(w);
  assert.equal(reader.made.code, null, "there is no recovery code to show");
  assert.deepEqual(reader.made.holders.map((holder) => holder.kind), ["service"]);

  const sent = lastSent(w, "/notebook");
  assert.equal(sent.holders.length, 1);
  const [holder] = sent.holders;
  assert.deepEqual(Object.keys(holder).sort(), ["card", "id", "keyring", "kind", "record", "sk"]);
  assert.equal(holder.sk, 1);
  assert.deepEqual(Object.keys(holder.record).sort(), ["ct", "enc"], "the record is sealed to the service's key, with HPKE");
  assert.equal(ref.fromBase64url(holder.record.enc).length, 65);

  const read = await lists(reader);
  assert.deepEqual(read.holders.map(({ kind, opens, name, dead }) => ({ kind, opens, name, dead })), [{ kind: "service", opens: true, name: "Spare key", dead: false }]);
  assert.deepEqual([read.endToEnd, read.spareKey, read.replaceSpareKey, read.unknownKinds], [false, holder.id, false, false]);
  assert.equal(account.hasRecoveryCode(read), false);
  assert.deepEqual(account.waysToOpen(await account.readHolders(reader.call)), { spare: true, passkeys: [], recovery: false });

  // The session that set the notebook up is never new to it.
  const acct = await session.readAccount(reader.call);
  assert.equal(acct.session.new, null);
  assert.equal(session.newUntil(acct), null);
  assert.equal(session.deletesAtOnce(acct), true);
});

test("a deployment that names no service key sets up as before, and a spare key can't be made there", async () => {
  const w = world({});
  const first = await signUp(w);
  assert.equal((await session.readAccount(first.call)).serviceKey, null);
  const device = await account.newDevice({ name: "Chrome on Windows" });
  const made = await account.setUp({ call: first.call, device, recovery: true });
  assert.ok(made.code);
  const read = await account.readLists({ call: first.call, held: made.held });
  assert.equal(read.endToEnd, true);
  await stops(() => account.turnOffEndToEnd({ call: first.call, held: made.held, lists: read, serviceKey: null }), "noSpareKey");
  assert.equal(failureWords(new AccountStop("noSpareKey")), "LIT Bible can’t keep a spare key for your Notebook just now, so nothing was changed. Try again later.");
});

test("a service key that was replaced a moment ago: the refusal names the current one, and the holder is made again for it", async () => {
  const w = world();
  const first = await signUp(w);
  const device = await account.newDevice({ name: "Chrome on Windows" });
  // The device read a key the service no longer seals to (another pair, under another id).
  const stale = { sk: 2, public: ref.toBase64url((await ref.generateKeyPair()).public) };
  const made = await account.setUp({ call: first.call, device, spare: stale });
  const tries = w.sent.filter((request) => request.path === "/notebook");
  assert.deepEqual(tries.map((request) => request.body.holders[0].sk), [2, 1], "once for the key it read, and once for the one the refusal named");
  assert.notEqual(tries[0].body.holders[0].id, tries[1].body.holders[0].id, "a new holder, never the first one sealed again");
  assert.equal((await account.readLists({ call: first.call, held: made.held })).endToEnd, false);
});

/* ── Joining by the spare key ───────────────────────────────────────────── */

test("a second device signs in and is handed the key: it joins with no question, and the first is told how", async () => {
  const w = world();
  const reader = await setUpDefault(w);
  const seen = account.seenIn(await lists(reader));
  assert.ok(seen.includes("setting:spare"), "what a device remembers of the setting is which it last saw");

  const second = await joinBySigningIn(w, reader);
  const asked = lastSent(w, "/keyring/service");
  assert.deepEqual(Object.keys(asked).sort(), ["device", "platform", "public"], "no `was`: this browser had no session before");
  assert.equal(asked.device, second.device.id);
  assert.equal(asked.platform, "web");
  assert.equal(lastSent(w, "/devices").holder, second.joined.holder, "it joins naming the service's holder");
  assert.equal(second.held.notebook, reader.held.notebook);

  const read = await lists(reader);
  const entry = read.devices.find((device) => device.id === second.device.id);
  assert.deepEqual([entry.how, entry.name, entry.opens], ["service", "Firefox on a Mac", true]);
  assert.deepEqual(read.handed.map(({ device, through, platform }) => ({ device, through, platform })), [{ device: second.device.id, through: "passkey", platform: "web" }]);

  // One notice for the hand-over and the join, in the spec's sentence.
  const items = account.news({ lists: read, seen, own: reader.device.id });
  assert.deepEqual(items.map(({ what, how, through, name }) => ({ what, how, through, name })), [{ what: "device", how: "service", through: "passkey", name: "Firefox on a Mac" }]);
  assert.ok(isSignInNews(items[0]));
  const day = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(new Date(entry.added));
  assert.equal(newsWords(items[0], "en-US"), `“Firefox on a Mac” opened your Notebook on ${day}, signed in with a passkey.`);
  assert.deepEqual(account.news({ lists: read, seen: account.seenIn(read), own: reader.device.id }), [], "and once seen, it is said no more");

  // The device that was handed the key announces nothing of itself, and lists its own line.
  const theirs = await lists(second);
  assert.deepEqual(account.news({ lists: theirs, seen: account.seenIn(theirs), own: second.device.id }), []);
  assert.deepEqual(account.news({ lists: theirs, seen: [], own: second.device.id }).filter((item) => item.what === "handed"), [], "its own hand-over is never news to it");
  const [line] = account.handOvers(theirs);
  assert.equal(line.name, "Firefox on a Mac");
  assert.equal(handedLine(line, "en-US"), `Website, ${day}, signed in with a passkey`);
});

test("the keyring handed over is checked before anything is kept: one that isn't this notebook's is refused, and nothing is joined", async () => {
  const w = world();
  const reader = await setUpDefault(w);
  const second = await signIn(w, syncedBrowser(reader.browser));
  const device = await account.newDevice({ name: "Firefox on a Mac" });
  await stops(() => account.joinBySpareKey({ call: second.call, device, notebook: crypto.randomUUID() }), "handOverBroken");
  assert.equal(w.sent.some((request) => request.path === "/devices" && request.method === "POST"), false, "it never joined");
  assert.equal(failureWords(new AccountStop("handOverBroken")), "What the service sent to open your Notebook didn’t pass this browser’s checks, so nothing was kept. Try again, or use one of the other ways.");

  // A browser that already holds a keyring for the notebook checks the new one against it: a key it has accepted never changes.
  const forged = { ...reader.held, keys: reader.held.keys.map((entry) => ({ ...entry, key: ref.randomBytes(32) })) };
  const again = await account.newDevice({ name: "Firefox on a Mac" });
  const third = await signIn(w, syncedBrowser(reader.browser));
  await stops(() => account.joinBySpareKey({ call: third.call, device: again, notebook: reader.held.notebook, held: forged, highest: forged.current }), "handOverBroken");
});

test("the service answers a sign-in for ten minutes and for one device, and the same device asked again is answered again", async () => {
  const w = world();
  const reader = await setUpDefault(w);
  const notebook = reader.held.notebook;

  // More than ten minutes after signing in: refused, and nothing is recorded.
  const late = await signIn(w, syncedBrowser(reader.browser));
  await setSession(w, late.token, "created", ago(11 * MINUTE));
  const device = await account.newDevice({ name: "Firefox on a Mac" });
  await refused(() => account.joinBySpareKey({ call: late.call, device, notebook }), "not_allowed", "fresh_sign_in");
  assert.equal(failureWords(refusal("not_allowed", { rule: "fresh_sign_in" })), WORDS.signInAgain);
  assert.deepEqual((await lists(reader)).handed, []);

  // Signed in again: the hand-over is answered, twice for the same device (the first answer may never have arrived).
  const fresh = await signIn(w, syncedBrowser(reader.browser));
  const first = await account.openWithSpareKey({ call: fresh.call, device, notebook });
  const second = await account.openWithSpareKey({ call: fresh.call, device, notebook });
  assert.equal(first.held.current, second.held.current);
  assert.equal((await lists(reader)).handed.length, 1, "asking again writes no second line");
  // Another device id from the same sign-in is refused.
  await refused(async () => account.openWithSpareKey({ call: fresh.call, device: await account.newDevice({ name: "Another" }), notebook }), "not_allowed", "one_device");

  // The join's answer never arrived: the device has its entry, and its own keyring is still the service's to give.
  await account.join({ call: fresh.call, device, held: first.held, holder: first.holder });
  await refused(() => account.openWithSpareKey({ call: fresh.call, device, notebook }), "not_allowed", "already_open");
  const kept = await account.ownKeyring({ call: fresh.call, device, notebook });
  assert.equal(kept.current, first.held.current);
  assert.deepEqual(kept.keys.map((entry) => ref.toBase64url(entry.key)), first.held.keys.map((entry) => ref.toBase64url(entry.key)));
  const proved = await account.prove({ call: fresh.call, device, held: kept });
  assert.deepEqual([proved.open, proved.device, proved.kid], [true, device.id, kept.current]);
  // That keyring is checked against one the browser already holds, as a handed-over one is.
  const forged = { ...first.held, keys: first.held.keys.map((entry) => ({ ...entry, key: ref.randomBytes(32) })) };
  await stops(() => account.ownKeyring({ call: fresh.call, device, notebook, held: forged, highest: forged.current }), "handOverBroken");
  // A device the service holds no keyring for has none to open.
  assert.equal(await account.ownKeyring({ call: fresh.call, device: await account.newDevice({ name: "Another" }), notebook }), null);
});

/* ── A session new to the notebook ──────────────────────────────────────── */

test("a session that came in by the spare key is new to the notebook for seven days, and is told what waits", async () => {
  const w = world();
  const reader = await setUpDefault(w);
  const second = await joinBySigningIn(w, reader);

  const acct = await session.readAccount(second.call);
  const until = session.newUntil(acct);
  assert.equal(until, acct.session.new);
  assert.ok(Date.parse(until) - Date.now() > 6.9 * DAY && Date.parse(until) - Date.now() <= 7 * DAY);
  assert.equal(session.deletesAtOnce(acct), false, "it has opened the notebook, and deleting still waits");
  assert.equal(session.newUntil(acct, Date.parse(until) + 1), null, "a time that has passed is no longer new");

  // What it can't do yet is refused by the service, with the time, and said in the page's own words.
  const read = await lists(second);
  let told = null;
  try {
    await account.turnOnEndToEnd({ call: second.call, device: second.device, held: second.held, lists: read, where: "device" });
  } catch (error) {
    told = error;
  }
  assert.ok(told instanceof AccountRefusal && told.is("not_allowed", "new_session"), String(told));
  assert.equal(told.detail.until, until);
  assert.equal(failureWords(told), newSessionWords(until));
  const day = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(new Date(until));
  // BVJ's words (2026-12-19), for the ways to sign in, "add or remove" since 2026-12-20 (ask 59); every other place takes the same sentence with its own step.
  const opening = "You signed in on this device for the first time within the past seven days. To protect your Notebook, you can";
  const elsewhere = "on a device you used to sign in more than seven days ago.";
  assert.equal(newSessionWords(until, "en-US", "ways"), `${opening} add or remove ways to sign in after ${day}, or you can add or remove them now ${elsewhere}`);
  assert.equal(newSessionWords(until, "en-US", "e2e"), `${opening} turn on end-to-end encryption after ${day}, or you can do it now ${elsewhere}`);
  assert.equal(newSessionWords(until, "en-US", "device"), `${opening} approve a new device after ${day}, or you can approve it now ${elsewhere}`);
  assert.equal(newSessionWords(until, "en-US", "recovery"), `${opening} make a new recovery code after ${day}, or you can make one now ${elsewhere}`);
  assert.equal(newSessionWords(until, "en-US"), `${opening} do this after ${day}, or you can do it now ${elsewhere}`);
  assert.equal(newSessionWords(null, "en-US", "ways"), `${opening} add or remove ways to sign in once those seven days have passed, or you can add or remove them now ${elsewhere}`);

  // What it can do: read the lists, rename itself, and remove a device (a change of key that adds no holder).
  await account.renameDevice({ call: second.call, device: second.device, held: second.held, lists: read, name: "The study’s Mac" });
  const third = await joinBySigningIn(w, reader, "Safari on a Mac");
  const changed = await account.removeDevices({ call: second.call, device: second.device, held: second.held, lists: await lists(second), ids: [third.device.id] });
  assert.equal(changed.kid, 2);
  assert.equal(changed.code, null);

  // Seven days on, the same session is no longer new.
  await setSession(w, second.token, "opened", ago(8 * DAY));
  assert.equal(session.newUntil(await session.readAccount(second.call)), null);
});

/* ── "End-to-end encryption," on and off ────────────────────────────────── */

test("turning the option on: the spare key goes, a recovery code is always made, and the other device is told", async () => {
  const w = world();
  const reader = await setUpDefault(w);
  const second = await joinBySigningIn(w, reader);
  const seenBySecond = account.seenIn(await lists(second));

  const before = await lists(reader);
  let keptCode = null;
  const on = await account.turnOnEndToEnd({ call: reader.call, device: reader.device, held: reader.held, lists: before, where: "device", keep: ({ code }) => (keptCode = code) });
  assert.ok(on.code && on.code === keptCode, "the code is kept before the request goes");
  assert.equal(on.kid, 2, "one change of key");
  const sent = lastSent(w, "/notebook/key");
  assert.deepEqual(sent.removeHolders, [before.spareKey]);
  assert.deepEqual(sent.newHolders.map((holder) => holder.kind), ["recovery"]);

  const after = await account.readLists({ call: reader.call, held: on.held });
  assert.deepEqual([after.endToEnd, after.spareKey], [true, null]);
  assert.equal(account.whereKeyLives(after), "device");
  assert.deepEqual(account.waysToOpen(await account.readHolders(reader.call)), { spare: false, passkeys: [], recovery: true });
  // What this device did is nothing to tell its own reader of.
  assert.deepEqual(account.news({ lists: after, seen: account.seenIn(before), own: reader.device.id }), []);
  assert.ok(account.settingSeen(account.seenIn(before), { on: true, ids: on.added.map((holder) => holder.id) }).includes("setting:end-to-end"));

  // The other device: one notice, the spec's sentence, with the device that did it and the new code folded in.
  const second2 = { ...second, held: (await account.ownKeyring({ call: second.call, device: second.device, notebook: on.held.notebook })) };
  await account.prove({ call: second2.call, device: second2.device, held: second2.held });
  const theirs = await lists(second2);
  const items = account.news({ lists: theirs, seen: seenBySecond, own: second.device.id });
  assert.deepEqual(items.map(({ what, on: turned, byName }) => ({ what, on: turned, byName })), [{ what: "setting", on: true, byName: "Chrome on Windows" }]);
  const day = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(new Date(items[0].added));
  assert.equal(newsWords(items[0], "en-US"), `End-to-end encryption was turned on for your Notebook from “Chrome on Windows” on ${day}.`);
  assert.deepEqual(account.news({ lists: theirs, seen: account.seenIn(theirs), own: second.device.id }), []);

  // With the option on, signing in opens nothing: no spare key is there to ask for.
  const third = await signIn(w, syncedBrowser(reader.browser));
  await refused(async () => account.openWithSpareKey({ call: third.call, device: await account.newDevice({ name: "Another" }), notebook: on.held.notebook }), "gone", "holder");
});

test("turning the option on with “Follows my account” makes a passkey holder, and “This device only” removes every one", async () => {
  const w = world();
  const reader = await setUpDefault(w);
  const prf = await prfFor(reader.browser, reader.passkey);

  const follows = await account.turnOnEndToEnd({
    call: reader.call,
    device: reader.device,
    held: reader.held,
    lists: await lists(reader),
    where: "account",
    passkey: { credential: reader.passkey.id, prf },
  });
  assert.deepEqual(lastSent(w, "/notebook/key").newHolders.map((holder) => holder.kind).sort(), ["passkey", "recovery"]);
  let now = { ...reader, held: follows.held };
  assert.equal(account.whereKeyLives(await lists(now)), "account");

  // Off again: a spare key is added, the key doesn't change, and what opened the notebook still does.
  const off = await account.turnOffEndToEnd({ call: now.call, held: now.held, lists: await lists(now), serviceKey: (await session.readAccount(now.call)).serviceKey });
  assert.equal(off.holder.kind, "service");
  let read = await lists(now);
  assert.deepEqual([read.endToEnd, read.kid], [false, 2]);
  assert.deepEqual(read.holders.map((holder) => holder.kind).sort(), ["passkey", "recovery", "service"]);
  await refused(async () => account.turnOffEndToEnd({ call: now.call, held: now.held, lists: read, serviceKey: (await session.readAccount(now.call)).serviceKey }), "exists", "service");
  assert.equal(failureWords(refusal("exists", { what: "service" })), "Your Notebook already has a spare key, so nothing was changed.");

  // On again, "This device only": the passkey holder it had goes in the same request, and the old code with it.
  const oldCode = read.holders.find((holder) => holder.kind === "recovery").id;
  const only = await account.turnOnEndToEnd({ call: now.call, device: now.device, held: now.held, lists: read, where: "device" });
  now = { ...now, held: only.held };
  read = await lists(now);
  assert.deepEqual(read.holders.map((holder) => holder.kind), ["recovery"]);
  assert.notEqual(read.holders[0].id, oldCode, "the recovery code is a new one, always");
  assert.equal(account.whereKeyLives(read), "device");
});

test("turning the option off is told on the other device, and a passkey left carrying the key stops without a code being made", async () => {
  const w = world({});
  // A notebook from before the spare key: set up on the preview, so the option counts as on.
  const first = await signUp(w);
  const device = await account.newDevice({ name: "Chrome on Windows" });
  const made = await account.setUp({ call: first.call, device, passkey: { credential: first.passkey.id, prf: await prfFor(first.browser, first.passkey) }, recovery: true });
  const reader = { ...first, device, held: made.held };
  const other = await signIn(w, syncedBrowser(first.browser));
  const otherDevice = await account.newDevice({ name: "Firefox on a Mac" });
  const opened = await account.openWithRecoveryCode({ call: other.call, notebook: made.held.notebook, code: made.code });
  await account.join({ call: other.call, device: otherDevice, held: opened.held, holder: opened.holder });
  const second = { ...other, device: otherDevice, held: opened.held };

  const start = await lists(second);
  assert.equal(start.endToEnd, true, "a notebook with no service's holder has the option on");
  // What it knew was written before the spare key existed: ids alone, and no setting.
  const oldSeen = [...start.devices.map((entry) => entry.id), ...start.holders.map((entry) => entry.id)];
  assert.deepEqual(account.news({ lists: start, seen: oldSeen, own: second.device.id }), [], "nothing is announced of a notebook that was always this way");

  // The deployment now holds a service key, and the first device turns the option off.
  Object.assign(w.service.env, VECTOR_KEY);
  await account.turnOffEndToEnd({ call: reader.call, held: reader.held, lists: await lists(reader), serviceKey: (await session.readAccount(reader.call)).serviceKey });

  const read = await lists(second);
  const items = account.news({ lists: read, seen: oldSeen, own: second.device.id });
  assert.deepEqual(items.map(({ what, kind, byName }) => ({ what, kind, byName })), [{ what: "holder", kind: "service", byName: "Chrome on Windows" }]);
  const day = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(new Date(items[0].added));
  assert.equal(newsWords(items[0], "en-US"), `End-to-end encryption was turned off for your Notebook from “Chrome on Windows” on ${day}. LIT Bible now keeps a spare key.`);

  // The passkey still carries the key. Stopping it under the default changes the key and makes no code.
  assert.equal(account.whereKeyLives(read), "account");
  const stopped = await account.switchToDeviceOnly({ call: reader.call, device: reader.device, held: reader.held, lists: await lists(reader) });
  assert.equal(stopped.code, null);
  assert.deepEqual((await account.readLists({ call: reader.call, held: stopped.held })).holders.map((holder) => holder.kind).sort(), ["recovery", "service"]);
});

test("a holder of a kind this version doesn't know is kept, and the option isn't turned on over it", async () => {
  const w = world();
  const reader = await setUpDefault(w);
  const read = await lists(reader);
  const strange = { ...read, unknownKinds: true };
  assert.throws(() => account.turnOnEndToEnd({ call: reader.call, device: reader.device, held: reader.held, lists: strange }), (error) => error instanceof AccountStop && error.why === "unknownKind");
  assert.throws(() => account.switchToDeviceOnly({ call: reader.call, device: reader.device, held: reader.held, lists: strange }), (error) => error instanceof AccountStop && error.why === "unknownKind");
  assert.equal(failureWords(new AccountStop("unknownKind")), WORDS.e2eUpdate);
  assert.equal(w.sent.some((request) => request.path === "/notebook/key"), false, "nothing was sent");
});

/* ── A dead spare key ───────────────────────────────────────────────────── */

test("a spare key the service can no longer open is replaced at a device's next chance, and no one is told the setting changed", async () => {
  const w = world();
  const reader = await setUpDefault(w);
  const second = await joinBySigningIn(w, reader);
  const seen = account.seenIn(await lists(second));
  const old = (await lists(reader)).spareKey;

  // The deployment moves to a new service key and no longer holds the old one's secret.
  const next = await ref.generateKeyPair();
  delete w.service.env.SERVICE_KEY_1;
  Object.assign(w.service.env, { SERVICE_KEY_CURRENT: "2", SERVICE_KEY_2: ref.toBase64url(next.d), SERVICE_KEY_PUBLIC_2: ref.toBase64url(next.public) });

  const dead = await lists(reader);
  assert.deepEqual([dead.endToEnd, dead.spareKey, dead.replaceSpareKey], [false, old, true], "the option is still off: the card says what the holder is");
  assert.equal(dead.holders[0].dead, true);
  assert.deepEqual(account.waysToOpen(await account.readHolders(reader.call)), { spare: false, passkeys: [], recovery: false }, "a new device has no spare key to ask for");

  const mended = await account.mendSpareKey({ call: reader.call, held: reader.held, lists: dead });
  assert.deepEqual([mended.endToEnd, mended.replaceSpareKey, mended.kid], [false, false, 1], "a new one in its place, and no change of key");
  assert.notEqual(mended.spareKey, old);
  assert.equal(lastSent(w, "/holders").holder.sk, 2, "sealed to the key the service names now");
  assert.equal(await account.mendSpareKey({ call: reader.call, held: reader.held, lists: mended }), null, "nothing more to replace");

  // A new device can be handed the key again, and neither device announces a change of setting.
  const third = await joinBySigningIn(w, reader, "Safari on a Mac");
  assert.equal(third.held.current, 1);
  const theirs = await lists(second);
  assert.deepEqual(
    account.news({ lists: theirs, seen, own: second.device.id }).map((item) => item.what),
    ["device"],
    "the device that joined is told of; the spare key made in a dead one's place is not",
  );
});

test("where the service names no key, a dead spare key stays and nothing is made", async () => {
  const w = world();
  const reader = await setUpDefault(w);
  delete w.service.env.SERVICE_KEY_1;
  const dead = await lists(reader);
  assert.equal(dead.replaceSpareKey, true);
  assert.equal(await account.mendSpareKey({ call: reader.call, held: reader.held, lists: dead }), null);
  assert.equal(w.sent.some((request) => request.path === "/holders" && request.method === "POST"), false);
});

/* ── The words that follow the default ──────────────────────────────────── */

test("the sign-out box and the question that removes a device have a form for the default", () => {
  assert.equal(
    signOutAsk("spare"),
    "Signing out stops syncing here and takes this browser off your Notebook’s devices. Your Notebook stays in this browser. To sync here again, just sign in. For the first seven days after that, a few changes to your account can’t be made from this browser.",
  );
  assert.notEqual(signOutAsk("device"), signOutAsk("spare"));
  // The spec's sentence ("What removing a device means, under each choice").
  assert.equal(
    removeAsk("Firefox on a Mac", { spare: true }),
    "Remove “Firefox on a Mac”? It will be signed out, and it won’t be able to open your Notebook again unless someone signs in to your account on it. If it’s lost or stolen, remove it from your Apple or Google account too, or from the password manager that keeps your passkey. Anything already on it stays there.",
  );
  assert.ok(removeAsk("Firefox on a Mac").includes("your Notebook’s key is changed so that it can’t open anything new"), "with the option on, the old sentence stands");
});

test("a hand-over whose device never joined, or has left, is told as a device no longer on the list", () => {
  const when = "2026-12-10T12:00:00.000Z";
  const day = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(new Date(when));
  const mine = { id: "me", opens: true, name: "Chrome on Windows", added: "2026-12-01T12:00:00.000Z", how: "setup" };
  const base = { devices: [mine], holders: [], endToEnd: false };
  const seen = ["me", "setting:spare"];

  const gone = { ...base, handed: [{ device: "left", when, through: "google", platform: "android" }] };
  const [item] = account.news({ lists: gone, seen, own: "me" });
  assert.deepEqual({ what: item.what, name: item.name, through: item.through }, { what: "handed", name: null, through: "google" });
  assert.equal(newsWords(item, "en-US"), `A device that is no longer on your list opened your Notebook on ${day}, signed in with Google.`);
  assert.ok(isSignInNews(item));
  assert.deepEqual(account.news({ lists: gone, seen: account.seenIn(gone), own: "me" }), []);

  // One from before this device joined is listed, never announced; and so is its own.
  const early = { ...base, handed: [{ device: "left", when: "2026-11-20T12:00:00.000Z", through: "apple", platform: "ios" }, { device: "me", when, through: "passkey", platform: "web" }] };
  assert.deepEqual(account.news({ lists: early, seen, own: "me" }), []);
  assert.equal(account.handOvers(early).length, 2);

  // A device this one told of, whose id was handed the key again since (it left and came back under the
  // same id, which only a client that keeps its ids would do): the new hand-over is told, by its name.
  const back = { id: "back", opens: true, name: "Safari on Mac", added: when, how: "service" };
  const earlier = "2026-12-05T12:00:00.000Z";
  const twice = { ...base, devices: [mine, back], handed: [{ device: "back", when: earlier, through: "passkey", platform: "web" }, { device: "back", when, through: "google", platform: "web" }] };
  const again = account.news({ lists: twice, seen: [...seen, "back", `handed:back:${earlier}`], own: "me" });
  assert.deepEqual(again.map((entry) => [entry.what, entry.name, entry.through]), [["handed", "Safari on Mac", "google"]]);
  assert.equal(newsWords(again[0], "en-US"), `“Safari on Mac” opened your Notebook on ${day}, signed in with Google.`);
  // One it hasn't told of is one notice, whatever lines the record holds for it.
  assert.deepEqual(account.news({ lists: twice, seen, own: "me" }).map((entry) => [entry.what, entry.through]), [["device", "google"]]);
  assert.deepEqual(account.news({ lists: twice, seen: account.seenIn(twice), own: "me" }), []);

  // How the reader signed in may be unknown: the sentence says so without naming a provider.
  const unknown = { ...base, handed: [{ device: "left", when, through: null, platform: "web" }] };
  assert.equal(newsWords(account.news({ lists: unknown, seen, own: "me" })[0], "en-US"), `A device that is no longer on your list opened your Notebook on ${day} by signing in.`);
});
