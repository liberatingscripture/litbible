// A session new to the notebook (STUDY-DESK-ENCRYPTION.md, "A session new to
// the notebook"; and "The service's interface": "The spare key").
//
// Under the default any session that signs in can have the key, so the key
// proof no longer tells a reader's device from a stolen sign-in. What does is
// time: while a notebook has the service's holder, a session is new for seven
// days after it first opens it, and for those days it can't do the five
// things signing in again can't undo. These tests hold the rule from every
// side a newcomer could come at it: what is refused, which entry a new
// session may attach to, and what becomes of a device's standing when a
// newcomer removes it, when its session runs out, and when it signs out.
import { env } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { runScheduled } from "../src/scheduled.js";
import { REMEMBER_DAYS } from "../src/session.js";
import { NEW_DAYS } from "../src/spare.js";
import { call } from "./call.js";
import {
  approvalRequest,
  approve,
  cardFor,
  catchUp,
  changeKey,
  grantRequest,
  handedTo,
  joinBySpare,
  joinRequest,
  joinThrough,
  keyChangeRequest,
  makeHolder,
  makeSpare,
  must,
  proofOf,
  pull,
  push,
  ref,
  rowFor,
  setUp,
  signIn,
  tokenHash,
} from "./notebook.js";
import {
  KEY1_LOST,
  KEY2_ON,
  age,
  db,
  moveAll,
} from "./spare-kit.js";

const b64 = ref.toBase64url;
const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const DAY = 24 * 60 * 60 * 1000;
// Apple's and Google's requests are routed only where a deployment configures them (test/sessions.test.js).
const ON = {
  GOOGLE_CLIENT_IDS: "test-google-client.example",
  APPLE_CLIENT_IDS: "test.example.app",
  APPLE_TEAM_ID: "TESTTEAM01",
  APPLE_KEY_ID: "TESTKEY001",
  APPLE_PRIVATE_KEY: "set, and never read by these tests",
};

const refusal = (res) => ({ status: res.status, ...res.body, time: undefined, message: undefined });
const refused = (status, error, extra = {}) => ({ status, error, ...extra, time: undefined, message: undefined });
const notAllowed = (rule, extra = {}) => refused(422, "not_allowed", { rule, ...extra });
const sessionOf = async (device, overrides) => (await must("GET", "/account", { token: device.token, env: overrides })).session;
const newOf = async (device, overrides) => (await sessionOf(device, overrides)).new;
const stored = async (device) => db.prepare("SELECT * FROM sessions WHERE token_hash = ?").bind(await tokenHash(device)).first();
const remembered = async (device) => db.prepare("SELECT * FROM remembered WHERE token_hash = ?").bind(await tokenHash(device)).first();
/** Ends a session as time would: its expiry is moved into the past. */
const expire = async (device, ago = 1000) =>
  db.prepare("UPDATE sessions SET expires = ? WHERE token_hash = ?").bind(new Date(Date.now() - ago).toISOString(), await tokenHash(device)).run();
/** The same device, signed in again: a new session, and everything else it has kept. */
const signedInAgain = async (device) => ({ ...device, token: await signIn(device.account) });
/** POST /session/proof as `device`, for the entry `id`, with the keyring it holds. */
const prove = async (device, id = device.id, more = {}, overrides) =>
  call("POST", "/session/proof", { token: device.token, env: overrides, body: { device: id, kid: device.held.current, proof: await proofOf(device.held), ...more } });
/** The first device adds a service's holder: “End-to-end encryption” is turned off. */
async function turnOff(device) {
  const spare = await makeSpare(device.held, { token: device.token });
  const { lists, kid } = await must("GET", "/account", { token: device.token });
  await must("POST", "/holders", { token: device.token, body: { lists, kid, holder: spare.wire } });
  return spare;
}

/** A notebook at the default with its first device, and a newcomer that was handed the key and joined. */
async function withNewcomer() {
  const made = await setUp({ spare: true });
  const newcomer = await joinBySpare(made.account, { name: "Newcomer" });
  return { ...made, first: made.device, spare: made.holders[0], newcomer };
}

describe("which sessions are new, and for how long", () => {
  it("is new for seven days from the moment it first opens the notebook, and GET /account says until when", async () => {
    const { account } = await setUp({ spare: true });
    const phone = await handedTo(account);
    // Signed in and handed the key, and not open: not new yet, since it has opened nothing.
    expect(await newOf(phone)).toBeNull();
    const before = Date.now();
    await must("POST", "/devices", { token: phone.token, body: await joinRequest(phone, { id: phone.spare }) });
    const until = await newOf(phone);
    expect(until).toMatch(TIME);
    expect(NEW_DAYS).toBe(7);
    expect(Date.parse(until)).toBeGreaterThanOrEqual(before + NEW_DAYS * DAY);
    expect(Date.parse(until)).toBeLessThanOrEqual(Date.now() + NEW_DAYS * DAY);
  });

  it("stops being new when the seven days are up", async () => {
    const { newcomer } = await withNewcomer();
    const hash = await tokenHash(newcomer);
    const openedAgo = (ms) => db.prepare("UPDATE sessions SET opened = ? WHERE token_hash = ?").bind(new Date(Date.now() - ms).toISOString(), hash).run();
    await openedAgo(NEW_DAYS * DAY - 60_000);
    expect(await newOf(newcomer)).toMatch(TIME);
    await openedAgo(NEW_DAYS * DAY + 1);
    expect(await newOf(newcomer)).toBeNull();
  });

  it("is never new for the session that set the notebook up", async () => {
    const { device } = await setUp({ spare: true });
    expect(await newOf(device)).toBeNull();
    expect(await stored(device)).toMatchObject({ never_new: 1 });
  });

  it("is never new for a session that came in by approval, though the notebook has the spare key", async () => {
    const { device: first } = await setUp({ spare: true });
    const tablet = await approve(first);
    expect(await newOf(tablet)).toBeNull();
    expect(await stored(tablet)).toMatchObject({ never_new: 1 });
  });

  it("is never new for a session that opened the notebook while it had no spare key, and stays so when the option is turned off", async () => {
    const { account, device: first, holders } = await setUp();
    const laptop = await joinThrough(account, holders[0]);
    expect(await newOf(laptop)).toBeNull();
    expect(await stored(laptop)).toMatchObject({ never_new: 1 });
    await turnOff(first);
    expect(await newOf(laptop)).toBeNull();
    expect(await newOf(first)).toBeNull();
    // And a device that comes in by the spare key afterward is new.
    expect(await newOf(await joinBySpare(account))).toMatch(TIME);
  });

  it("marks every session open as a service's holder is added as never new", async () => {
    // Whatever a session's mark was, it was open on the notebook when it had no spare key.
    const { account, device: first, holders } = await setUp();
    const laptop = await joinThrough(account, holders[0]);
    await db.prepare("UPDATE sessions SET never_new = 0 WHERE token_hash = ?").bind(await tokenHash(laptop)).run();
    await turnOff(first);
    expect(await stored(laptop)).toMatchObject({ never_new: 1 });
    expect(await newOf(laptop)).toBeNull();
  });

  it("does not start the seven days again at a change of key", async () => {
    const { first, newcomer } = await withNewcomer();
    const until = await newOf(newcomer);
    await changeKey(first);
    await catchUp(newcomer);
    expect(await newOf(newcomer)).toBe(until);
  });

  it("starts them over for a new sign-in: a device that signs itself out and in again is new", async () => {
    const { account, newcomer } = await withNewcomer();
    await age(newcomer, 30);
    expect(await newOf(newcomer)).toBeNull();
    await must("DELETE", `/devices/${newcomer.id}`, { token: newcomer.token });
    const back = await joinBySpare(account, { was: newcomer.token });
    expect(await newOf(back)).toMatch(TIME);
  });

  it("is new to no one where the notebook has no spare key: with the option on, no session is new", async () => {
    const { account, holders } = await setUp();
    const laptop = await joinThrough(account, holders[0]);
    expect(await newOf(laptop)).toBeNull();
    // And none of the five things is refused it: it makes a new recovery code in place of the old.
    const { answer } = await changeKey(laptop, { add: ["recovery"], removeHolders: [holders[0].id] });
    expect(answer.kid).toBe(2);
  });

  it("counts a dead holder as none: where the secret is lost, a newcomer is not held back", async () => {
    const { newcomer } = await withNewcomer();
    expect(await newOf(newcomer)).toMatch(TIME);
    expect(await newOf(newcomer, KEY1_LOST)).toBeNull();
  });

  it("is null for a session that isn't open, whatever its standing", async () => {
    const { first, newcomer } = await withNewcomer();
    await changeKey(first);
    expect(await sessionOf(newcomer)).toMatchObject({ open: false, new: null });
  });
});

describe("the five things a session that is new can't do", () => {
  const expectNewSession = async (res, device, name) => {
    expect(refusal(res), name).toEqual(notAllowed("new_session", { until: await newOf(device) }));
  };

  it("1. turn “End-to-end encryption” on: a change of key that names the service's holder in removeHolders", async () => {
    const { newcomer, spare, first } = await withNewcomer();
    const change = await keyChangeRequest(newcomer, { removeHolders: [spare.id], add: ["recovery"] });
    await expectNewSession(await call("POST", "/notebook/key", { token: newcomer.token, body: change.body }), newcomer);
    // Removing the service's holder alone is refused the same way, before holder_needed.
    const bare = await keyChangeRequest(newcomer, { removeHolders: [spare.id] });
    await expectNewSession(await call("POST", "/notebook/key", { token: newcomer.token, body: bare.body }), newcomer);
    expect((await must("GET", "/account", { token: first.token })).kid).toBe(1);
    // The first device, which is not new, does exactly that.
    expect((await changeKey(first, { removeHolders: [spare.id], add: ["recovery"] })).answer.kid).toBe(2);
  });

  it("2. add a holder, by either road: alone, or inside a change of key", async () => {
    const { newcomer, first } = await withNewcomer();
    const { lists, kid } = await must("GET", "/account", { token: newcomer.token });
    for (const kind of ["recovery", "passkey"]) {
      const holder = await makeHolder(newcomer.held, kind);
      await expectNewSession(await call("POST", "/holders", { token: newcomer.token, body: { lists, kid, holder: holder.wire } }), newcomer, kind);
    }
    // Whatever it sent: the session is checked before the body.
    await expectNewSession(await call("POST", "/holders", { token: newcomer.token, body: { nonsense: true } }), newcomer);
    await expectNewSession(await call("POST", "/holders", { token: newcomer.token, body: "{" }), newcomer);
    // Inside a change of key: a recovery code, or a second service's holder.
    for (const kind of ["recovery", "service"]) {
      const change = await keyChangeRequest(newcomer, { add: [kind] });
      await expectNewSession(await call("POST", "/notebook/key", { token: newcomer.token, body: change.body }), newcomer, kind);
    }
    expect((await must("GET", "/holders", { token: first.token })).holders).toHaveLength(1);
    expect((await must("GET", "/account", { token: first.token })).kid).toBe(1);
  });

  it("3. add or remove a way to sign in", async () => {
    const { newcomer, first } = await withNewcomer();
    const { ways } = await must("GET", "/account", { token: newcomer.token });
    for (const [method, path, body] of [
      ["POST", "/ways/passkey/options", undefined],
      ["POST", "/ways/passkey", {}],
      ["POST", "/ways/apple", {}],
      ["POST", "/ways/google", {}],
      ["DELETE", `/ways/${ways[0].id}`, undefined],
      ["DELETE", `/ways/${crypto.randomUUID()}`, undefined],
    ]) {
      await expectNewSession(await call(method, path, { token: newcomer.token, body, env: ON }), newcomer, `${method} ${path}`);
    }
    expect((await must("GET", "/account", { token: first.token })).ways).toEqual(ways);
    // The first device isn't refused for being new: it gets as far as the request's own answer.
    const res = await call("POST", "/ways/passkey/options", { token: first.token });
    expect(res.body.rule).not.toBe("new_session");
  });

  it("4. approve another device, since a device that comes in by approval is not new", async () => {
    const { account, newcomer, first } = await withNewcomer();
    const asking = await approvalRequest(account);
    await must("POST", "/approvals", { token: asking.device.token, body: asking.body });
    const grant = await grantRequest(newcomer, asking);
    await expectNewSession(await call("POST", `/approvals/${asking.id}/grant`, { token: newcomer.token, body: grant }), newcomer);
    await expectNewSession(await call("POST", `/approvals/${asking.id}/grant`, { token: newcomer.token, body: {} }), newcomer);
    // The first device grants the same request.
    await must("POST", `/approvals/${asking.id}/grant`, { token: first.token, body: await grantRequest(first, asking) });
  });

  it("5. delete the account at once: its request waits seven days, where every device sees it and can cancel it", async () => {
    const { newcomer, first } = await withNewcomer();
    const res = await call("DELETE", "/account?platform=ios", { token: newcomer.token });
    expect(res.status).toBe(200);
    expect(res.body.deleted).toBe(false);
    expect(res.body.waiting).toMatchObject({ what: "delete", platform: "ios", through: "preview", mine: true });
    expect(Date.parse(res.body.waiting.due) - Date.parse(res.body.waiting.asked)).toBe(7 * DAY);
    // The account is still there, and the reader's device sees the request and cancels it.
    const seen = await must("GET", "/account", { token: first.token });
    expect(seen.waiting).toMatchObject({ what: "delete", mine: false });
    expect(await must("DELETE", "/waiting", { token: first.token })).toMatchObject({ canceled: "delete" });
    expect((await must("GET", "/account", { token: first.token })).waiting).toBeNull();
  });

  it("5, continued: without platform it is bad_request, and a second request is told one is waiting", async () => {
    const { newcomer } = await withNewcomer();
    expect(refusal(await call("DELETE", "/account", { token: newcomer.token }))).toEqual(refused(400, "bad_request", { field: "platform" }));
    await must("DELETE", "/account?platform=web", { token: newcomer.token });
    expect(refusal(await call("DELETE", "/account?platform=web", { token: newcomer.token }))).toEqual(refused(409, "exists", { what: "waiting" }));
    // The newcomer may cancel its own request, as any session may cancel the one it made.
    expect(await must("DELETE", "/waiting", { token: newcomer.token })).toMatchObject({ canceled: "delete" });
  });

  it("5, continued: the request is carried out when it falls due, if no one cancels it", async () => {
    const { newcomer, first } = await withNewcomer();
    const { waiting } = await must("DELETE", "/account?platform=web", { token: newcomer.token });
    await runScheduled(env, new Date(Date.parse(waiting.due) - 1).toISOString());
    expect((await call("GET", "/account", { token: first.token })).status).toBe(200);
    await runScheduled(env, waiting.due);
    expect((await call("GET", "/account", { token: first.token })).status).toBe(401);
  });

  it("5, continued: a session that is not new still deletes at once", async () => {
    const { first, newcomer } = await withNewcomer();
    expect(await must("DELETE", "/account", { token: first.token })).toMatchObject({ deleted: true });
    expect((await call("GET", "/account", { token: newcomer.token })).status).toBe(401);
  });

  it("allows every one of them once the seven days are up", async () => {
    const { account, newcomer, spare } = await withNewcomer();
    await age(newcomer, NEW_DAYS);
    expect(await newOf(newcomer)).toBeNull();
    const { lists, kid } = await must("GET", "/account", { token: newcomer.token });
    await must("POST", "/holders", { token: newcomer.token, body: { lists, kid, holder: (await makeHolder(newcomer.held, "recovery")).wire } });
    const asking = await approvalRequest(account);
    await must("POST", "/approvals", { token: asking.device.token, body: asking.body });
    await must("POST", `/approvals/${asking.id}/grant`, { token: newcomer.token, body: await grantRequest(newcomer, asking) });
    expect((await call("POST", "/ways/passkey/options", { token: newcomer.token })).body.rule).not.toBe("new_session");
    expect((await changeKey(newcomer, { removeHolders: [spare.id] })).answer.kid).toBe(2);
    expect(await must("DELETE", "/account", { token: newcomer.token })).toMatchObject({ deleted: true });
  });

  it("refuses none of them where the service's holder is dead: a dead one counts as none", async () => {
    const { newcomer } = await withNewcomer();
    const { lists, kid } = await must("GET", "/account", { token: newcomer.token, env: KEY1_LOST });
    const holder = await makeHolder(newcomer.held, "recovery");
    await must("POST", "/holders", { token: newcomer.token, body: { lists, kid, holder: holder.wire }, env: KEY1_LOST });
  });

  it("changes nothing when it refuses", async () => {
    const { newcomer, first, spare } = await withNewcomer();
    const before = await must("GET", "/devices", { token: first.token });
    const { lists, kid } = before;
    await call("POST", "/holders", { token: newcomer.token, body: { lists, kid, holder: (await makeHolder(newcomer.held, "recovery")).wire } });
    await call("POST", "/notebook/key", { token: newcomer.token, body: (await keyChangeRequest(newcomer, { removeHolders: [spare.id], add: ["recovery"] })).body });
    await call("POST", "/ways/passkey/options", { token: newcomer.token });
    const after = await must("GET", "/devices", { token: first.token });
    expect([after.kid, after.lists, after.holders.length, after.devices.length]).toEqual([before.kid, before.lists, before.holders.length, before.devices.length]);
  });
});

describe("everything else an open session may send, a new one may", () => {
  it("reads and writes the notebook's records", async () => {
    const { newcomer, first } = await withNewcomer();
    await push(first, [await rowFor(first.held)]);
    await push(newcomer, [await rowFor(newcomer.held)]);
    expect((await pull(newcomer)).records).toHaveLength(2);
    expect((await pull(first)).records).toHaveLength(2);
  });

  it("reads the lists, renames itself, and signs itself out", async () => {
    const { newcomer } = await withNewcomer();
    const { lists, kid } = await must("GET", "/devices", { token: newcomer.token });
    await must("PUT", `/devices/${newcomer.id}`, { token: newcomer.token, body: { lists, kid, card: await cardFor(newcomer, newcomer.held, { name: "Renamed" }) } });
    await must("DELETE", `/devices/${newcomer.id}`, { token: newcomer.token });
    expect((await call("GET", "/account", { token: newcomer.token })).status).toBe(401);
  });

  it("removes a device, with the change of key that takes, and the spare key is kept and checked", async () => {
    const { newcomer, first } = await withNewcomer();
    const { answer } = await changeKey(newcomer, { removeDevices: [first.id] });
    expect(answer.kid).toBe(2);
    expect((await must("GET", "/devices", { token: newcomer.token })).devices.map((d) => d.id)).toEqual([newcomer.id]);
    // The reader's device signs in again and is handed the new key.
    const back = await handedTo(first.account);
    expect(back.held.current).toBe(2);
  });

  it("changes the key with nothing removed, and removes a holder that isn't the service's", async () => {
    const made = await setUp({ spare: true });
    // A recovery code from a time the option was on, beside the spare key.
    const code = await makeHolder(made.held, "recovery");
    const { lists, kid } = await must("GET", "/account", { token: made.device.token });
    await must("POST", "/holders", { token: made.device.token, body: { lists, kid, holder: code.wire } });
    const newcomer = await joinBySpare(made.account);
    expect((await changeKey(newcomer)).answer.kid).toBe(2);
    expect((await changeKey(newcomer, { removeHolders: [code.id] })).answer.kid).toBe(3);
  });

  it("cancels a request that waits", async () => {
    const { account, newcomer } = await withNewcomer();
    const closed = await signIn(account);
    await must("POST", "/notebook/replace", { token: closed, body: { platform: "web" } });
    expect(await must("DELETE", "/waiting", { token: newcomer.token })).toMatchObject({ canceled: "replace" });
  });
});

describe("a session that is new attaches only to its own entry (own_entry)", () => {
  it("catches up after a change of key as its own device", async () => {
    const { first, newcomer } = await withNewcomer();
    await changeKey(first);
    await catchUp(newcomer);
    expect(await sessionOf(newcomer)).toMatchObject({ open: true, device: newcomer.id });
  });

  it("is refused another device's entry, though its proof is right", async () => {
    const { first, newcomer } = await withNewcomer();
    expect(refusal(await prove(newcomer, first.id))).toEqual(notAllowed("own_entry"));
    // It is still attached to its own, and the reader's device is untouched.
    expect(await sessionOf(newcomer)).toMatchObject({ open: true, device: newcomer.id });
    expect(await sessionOf(first)).toMatchObject({ open: true, device: first.id });
  });

  it("so a newcomer can't replace another device's card, or sign that device out", async () => {
    const { first, newcomer } = await withNewcomer();
    await prove(newcomer, first.id);
    const { lists, kid } = await must("GET", "/devices", { token: newcomer.token });
    const put = await call("PUT", `/devices/${first.id}`, { token: newcomer.token, body: { lists, kid, card: await cardFor(first, newcomer.held, { name: "Mine now" }) } });
    expect(put.status).not.toBe(200);
    const out = await call("DELETE", `/devices/${first.id}`, { token: newcomer.token });
    expect(out.status).not.toBe(200);
    expect(await sessionOf(first)).toMatchObject({ open: true, device: first.id });
  });

  it("is checked after the proof: a wrong proof is wrong_proof, and counted, whatever entry it names", async () => {
    const { first, newcomer } = await withNewcomer();
    const res = await call("POST", "/session/proof", { token: newcomer.token, body: { device: first.id, kid: 1, proof: b64(ref.randomBytes(32)) } });
    expect(refusal(res)).toEqual(refused(403, "wrong_proof", { left: 4 }));
  });

  it("is checked before whether the entry exists: a made-up id is own_entry, never gone", async () => {
    const { newcomer } = await withNewcomer();
    expect(refusal(await prove(newcomer, ref.newId()))).toEqual(notAllowed("own_entry"));
  });

  it("holds for a session that has not yet been open: handed the key, it can't attach to a listed entry", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const phone = await handedTo(account);
    // It has the key and a right proof, and tries the reader's entry instead of joining as itself.
    expect(refusal(await prove(phone, first.id))).toEqual(notAllowed("own_entry"));
    // The id it was handed the keyring for is its own; it has no entry yet, so that is gone, and it joins.
    expect(refusal(await prove(phone, phone.id))).toEqual(refused(410, "gone", { what: "device" }));
    await must("POST", "/devices", { token: phone.token, body: await joinRequest(phone, { id: phone.spare }) });
    expect(await sessionOf(phone)).toMatchObject({ open: true, device: phone.id });
  });

  it("holds for a session that signed in and has the key some other way", async () => {
    // A second sign-in on the reader's own device, which holds the keyring already and names no session.
    const { account, device: first } = await setUp({ spare: true });
    const tab = { ...first, token: await signIn(account) };
    expect(refusal(await prove(tab, first.id))).toEqual(notAllowed("own_entry"));
  });

  it("lets a session that is no longer new attach to any entry, as before the spare key", async () => {
    const { first, newcomer } = await withNewcomer();
    await age(newcomer, NEW_DAYS);
    expect((await prove(newcomer, first.id)).status).toBe(200);
    expect(await sessionOf(newcomer)).toMatchObject({ open: true, device: first.id });
  });

  it("applies to no one where the notebook has no spare key, or a dead one", async () => {
    const { account, device: first, holders } = await setUp();
    const laptop = await joinThrough(account, holders[0]);
    const tab = { ...laptop, token: await signIn(account) };
    expect((await prove(tab, first.id)).status).toBe(200);

    const dead = await withNewcomer();
    const again = { ...dead.newcomer, token: await signIn(dead.account) };
    expect((await prove(again, dead.first.id, {}, KEY1_LOST)).status).toBe(200);
  });
});

describe("a device whose session ran out is not new when it comes back", () => {
  it("is remembered when it runs out, and a later session that names it takes its entry and its standing", async () => {
    const { device: first } = await setUp({ spare: true });
    await expire(first);
    expect((await call("GET", "/account", { token: first.token })).status).toBe(401);
    // The device signs its reader in again and proves the key it still holds, naming the session it had.
    const back = await signedInAgain(first);
    expect((await prove(back, first.id, { was: first.token })).status).toBe(200);
    expect(await sessionOf(back)).toMatchObject({ open: true, device: first.id, new: null });
    expect(await stored(back)).toMatchObject({ never_new: 1 });
    // And only then is the remembered one forgotten.
    expect(await remembered(first)).toBeNull();
  });

  it("is refused its old entry without it: the same device, the same key, and no `was`", async () => {
    const { device: first } = await setUp({ spare: true });
    await expire(first);
    const back = await signedInAgain(first);
    expect(refusal(await prove(back, first.id))).toEqual(notAllowed("own_entry"));
    // Still remembered: a refused proof takes nothing.
    expect(await remembered(first)).toMatchObject({ device: first.id });
  });

  it("is refused an entry that isn't the remembered session's, and takes nothing", async () => {
    const { device: first } = await setUp({ spare: true });
    const tablet = await approve(first);
    await expire(tablet);
    const back = await signedInAgain(tablet);
    expect(refusal(await prove(back, first.id, { was: tablet.token }))).toEqual(notAllowed("own_entry"));
    expect(await remembered(tablet)).toMatchObject({ device: tablet.id });
  });

  it("keeps the first opening's time for a session that was still new when it ran out", async () => {
    const { newcomer } = await withNewcomer();
    const until = await newOf(newcomer);
    await expire(newcomer);
    const back = await signedInAgain(newcomer);
    expect((await prove(back, newcomer.id, { was: newcomer.token })).status).toBe(200);
    // Its seven days are the ones that had begun, not new ones.
    expect(await newOf(back)).toBe(until);
  });

  it("is remembered by the hourly run, and by the account's next sign-in, whichever comes first", async () => {
    const a = await setUp({ spare: true });
    await expire(a.device);
    await runScheduled(env);
    expect(await stored(a.device)).toBeNull();
    expect(await remembered(a.device)).toMatchObject({ device: a.device.id, never_new: 1 });

    const b = await setUp({ spare: true });
    await expire(b.device);
    await signIn(b.account);
    expect(await stored(b.device)).toBeNull();
    expect(await remembered(b.device)).toMatchObject({ device: b.device.id, never_new: 1 });
  });

  it("works through the spare key as well: asked with `was`, the standing is taken when it joins, and only then", async () => {
    // The device lost its keyring with its session, kept the token, and comes in under a new device id.
    const { account, device: first } = await setUp({ spare: true });
    const tablet = await approve(first);
    await expire(tablet);
    const asked = await handedTo(account, { was: tablet.token });
    // Asking changes nothing: the remembered session is still there, noted beside the asking one.
    expect(await remembered(tablet)).toMatchObject({ device: tablet.id });
    expect(await stored(asked)).toMatchObject({ was: await tokenHash(tablet), never_new: 0 });
    await must("POST", "/devices", { token: asked.token, body: await joinRequest(asked, { id: asked.spare }) });
    expect(await newOf(asked)).toBeNull();
    expect(await stored(asked)).toMatchObject({ never_new: 1, was: null });
    expect(await remembered(tablet)).toBeNull();
  });

  it("lets a later session name the same one, where the first that named it never joined (a slow reader, fresh_sign_in)", async () => {
    // Session A runs out. B signs in, asks, and never joins. C signs in and names A again.
    const { account, device: first } = await setUp({ spare: true });
    const a = await approve(first);
    await expire(a);
    await handedTo(account, { was: a.token });
    const c = await joinBySpare(account, { was: a.token });
    expect(await newOf(c)).toBeNull();
    expect(await remembered(a)).toBeNull();
  });

  it("gives its standing once: a second session that names it afterward is new", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const a = await approve(first);
    await expire(a);
    expect(await newOf(await joinBySpare(account, { was: a.token }))).toBeNull();
    expect(await newOf(await joinBySpare(account, { was: a.token }))).toMatch(TIME);
  });

  it("learns nothing from a guess: a `was` that names no session is ignored and the request goes on", async () => {
    const { account } = await setUp({ spare: true });
    const phone = await joinBySpare(account, { was: b64(ref.randomBytes(32)) });
    expect(await newOf(phone)).toMatch(TIME);
    expect(await stored(phone)).toMatchObject({ never_new: 0 });
    // The same in POST /session/proof: the proof is answered as it would be with no `was`.
    const { device: first } = await setUp({ spare: true });
    const tab = await signedInAgain(first);
    expect(refusal(await prove(tab, first.id, { was: b64(ref.randomBytes(32)) }))).toEqual(notAllowed("own_entry"));
  });

  it("takes nothing from another account's session", async () => {
    const theirs = await setUp({ spare: true });
    await expire(theirs.device);
    await runScheduled(env);
    const { account } = await setUp({ spare: true });
    const phone = await joinBySpare(account, { was: theirs.device.token });
    expect(await newOf(phone)).toMatch(TIME);
    expect(await remembered(theirs.device)).toMatchObject({ device: theirs.device.id });
  });

  it("takes nothing from a session that is still live: only one that ended is remembered", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const phone = await joinBySpare(account, { was: first.token });
    expect(await newOf(phone)).toMatch(TIME);
    expect(await sessionOf(first)).toMatchObject({ open: true });
  });

  it("does not remember a session that never opened the notebook", async () => {
    const { account } = await setUp({ spare: true });
    const never = await handedTo(account);
    await expire(never);
    await runScheduled(env);
    expect(await stored(never)).toBeNull();
    expect(await remembered(never)).toBeNull();
  });

  it("remembers for 90 days and no longer, and the hourly run deletes what is older", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const a = await approve(first);
    const b = await approve(first);
    await expire(a, REMEMBER_DAYS * DAY + 60_000);
    await expire(b, REMEMBER_DAYS * DAY - 60_000);
    expect(REMEMBER_DAYS).toBe(90);
    // Named before the hourly run comes round: the older one is already past its 90 days.
    expect(await newOf(await joinBySpare(account, { was: a.token }))).toMatch(TIME);
    expect(await newOf(await joinBySpare(account, { was: b.token }))).toBeNull();
    const c = await approve(first);
    await expire(c, REMEMBER_DAYS * DAY + 60_000);
    const did = await runScheduled(env);
    expect(did.swept.remembered).toBeGreaterThanOrEqual(1);
    expect(await remembered(c)).toBeNull();
    expect(await remembered(a)).toBeNull();
  });

  it("keeps only the hash of the token, the entry, and the standing", async () => {
    const { device: first } = await setUp({ spare: true });
    await expire(first);
    await runScheduled(env);
    const row = await remembered(first);
    expect(Object.keys(row).sort()).toEqual(["account", "device", "ended", "never_new", "opened", "token_hash"]);
    expect(JSON.stringify(row)).not.toContain(first.token);
  });
});

describe("a session ended any other way is forgotten at once", () => {
  it("by its reader signing the device out: signing in again is new, and `was` names nothing", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const tablet = await approve(first);
    await must("DELETE", `/devices/${tablet.id}`, { token: tablet.token });
    expect(await remembered(tablet)).toBeNull();
    expect(await newOf(await joinBySpare(account, { was: tablet.token }))).toMatch(TIME);
  });

  it("by signing out, with every session the service had remembered for that entry", async () => {
    // Two sessions of one device, attached while the notebook had no spare key. Then the option
    // is turned off, one of them runs out and is remembered, and the device signs out.
    const { account, device: first, holders } = await setUp();
    const tablet = await joinThrough(account, holders[0]);
    const other = await signedInAgain(tablet);
    expect((await prove(other, tablet.id)).status).toBe(200);
    await turnOff(first);
    await expire(other);
    await runScheduled(env);
    expect(await remembered(other)).toMatchObject({ device: tablet.id });
    await must("DELETE", `/devices/${tablet.id}`, { token: tablet.token });
    expect(await remembered(other)).toBeNull();
    expect(await newOf(await joinBySpare(account, { was: other.token }))).toMatch(TIME);
  });

  it("by DELETE /session: the session is deleted and not remembered", async () => {
    const { device: first } = await setUp({ spare: true });
    await must("DELETE", "/session", { token: first.token });
    expect(await stored(first)).toBeNull();
    expect(await remembered(first)).toBeNull();
  });

  it("by a device that isn't new removing its entry: that is how a reader takes a lost device's standing away", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const lost = await approve(first);
    await expire(lost);
    await runScheduled(env);
    expect(await remembered(lost)).toMatchObject({ device: lost.id });

    await changeKey(first, { removeDevices: [lost.id] });
    expect(await remembered(lost)).toBeNull();
    // Whoever has the lost device signs in again and is new, whatever token they name.
    expect(await newOf(await joinBySpare(account, { was: lost.token }))).toMatch(TIME);
  });

  it("by a device that isn't new removing it while its session is live: deleted, and not remembered", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const lost = await approve(first);
    await changeKey(first, { removeDevices: [lost.id] });
    expect(await stored(lost)).toBeNull();
    expect(await remembered(lost)).toBeNull();
    expect(await newOf(await joinBySpare(account, { was: lost.token }))).toMatch(TIME);
  });
});

describe("a device keeps its standing when a newcomer removes it", () => {
  it("remembers the removed session, and the device comes back as it was: not new", async () => {
    const { account, first, newcomer } = await withNewcomer();
    await changeKey(newcomer, { removeDevices: [first.id] });
    expect((await call("GET", "/account", { token: first.token })).status).toBe(401);
    expect(await remembered(first)).toMatchObject({ device: first.id, never_new: 1 });
    // The reader's device signs in again, is handed the new key, and takes its old session's place.
    const back = await joinBySpare(account, { was: first.token });
    expect(await newOf(back)).toBeNull();
    expect(await remembered(first)).toBeNull();
    // So it can remove the newcomer and turn the option on, and the newcomer could do neither first.
    const [spare] = (await must("GET", "/holders", { token: back.token })).holders;
    const { answer } = await changeKey(back, { removeDevices: [newcomer.id], removeHolders: [spare.id], add: ["recovery"] });
    expect(answer.kid).toBe(3);
    expect((await call("GET", "/account", { token: newcomer.token })).status).toBe(401);
  });

  it("gains the newcomer nothing: after removing every device of the reader's, it is still new, and they are not", async () => {
    const { account, first, newcomer } = await withNewcomer();
    const tablet = await approve(first);
    await changeKey(newcomer, { removeDevices: [first.id, tablet.id] });
    expect(await newOf(newcomer)).toMatch(TIME);
    for (const device of [first, tablet]) {
      expect(await newOf(await joinBySpare(account, { was: device.token }))).toBeNull();
    }
  });

  it("deletes a removed session that was itself new, and does not remember it", async () => {
    const { account, newcomer } = await withNewcomer();
    const second = await joinBySpare(account, { name: "Second newcomer" });
    await changeKey(newcomer, { removeDevices: [second.id] });
    expect(await stored(second)).toBeNull();
    expect(await remembered(second)).toBeNull();
    expect(await newOf(await joinBySpare(account, { was: second.token }))).toMatch(TIME);
  });

  it("remembers a removed session whose seven days were up, with the time it first opened", async () => {
    const { account, newcomer } = await withNewcomer();
    const older = await joinBySpare(account, { name: "Here for a month" });
    await age(older, 30);
    await changeKey(newcomer, { removeDevices: [older.id] });
    expect(await remembered(older)).toMatchObject({ device: older.id, never_new: 0 });
    expect(await newOf(await joinBySpare(account, { was: older.token }))).toBeNull();
  });
});

describe("turning the option on and off, and who is new afterward", () => {
  it("marks the session that turns it on as never new, so it can turn it off and on again", async () => {
    const { account, holders } = await setUp({ spare: true });
    const laptop = await joinBySpare(account);
    await age(laptop, NEW_DAYS);
    // Past its seven days, it turns the option on...
    await changeKey(laptop, { removeHolders: [holders[0].id], add: ["recovery"] });
    expect(await stored(laptop)).toMatchObject({ never_new: 1 });
    // ...and off again, with a new service's holder...
    const spare = await turnOff(laptop);
    expect(await newOf(laptop)).toBeNull();
    // ...and on again.
    expect((await changeKey(laptop, { removeHolders: [spare.id] })).answer.kid).toBe(3);
  });

  it("makes a session that catches up while the option is on never new: it took the key without the spare key", async () => {
    const { first, spare, newcomer } = await withNewcomer();
    await changeKey(first, { removeHolders: [spare.id], add: ["recovery"] });
    await catchUp(newcomer);
    expect(await stored(newcomer)).toMatchObject({ never_new: 1 });
    await turnOff(first);
    expect(await newOf(newcomer)).toBeNull();
  });

  it("marks the session that adds a service's holder inside a change of key as never new", async () => {
    const { account, holders } = await setUp();
    const laptop = await joinThrough(account, holders[0]);
    await db.prepare("UPDATE sessions SET never_new = 0, opened = ? WHERE token_hash = ?").bind(new Date().toISOString(), await tokenHash(laptop)).run();
    await changeKey(laptop, { add: ["service"] });
    expect(await stored(laptop)).toMatchObject({ never_new: 1 });
    expect(await newOf(laptop)).toBeNull();
  });

  it("forgets every session's standing with the notebook, when the notebook is replaced (the record of hand-overs stays: handover.test.js)", async () => {
    const { account, first, newcomer } = await withNewcomer();
    await expire(newcomer);
    const closed = await signIn(account);
    expect(await remembered(newcomer)).toMatchObject({ device: newcomer.id });
    const { waiting } = await must("POST", "/notebook/replace", { token: closed, body: { platform: "web" } });
    await runScheduled(env, waiting.due);
    expect(await stored(first)).toMatchObject({ device: null, open_kid: 0, opened: null, never_new: 0, asked: null, was: null });
    expect(await remembered(newcomer)).toBeNull();
  });

  it("takes a session the code before step SK3 opened up at first sight: never new where there is no spare key", async () => {
    // What the migration can't mark: a session the old code opens between the migration and the deploy.
    const { device } = await setUp();
    await db.prepare("UPDATE sessions SET opened = NULL, never_new = 0 WHERE token_hash = ?").bind(await tokenHash(device)).run();
    expect(await newOf(device)).toBeNull();
    const row = await stored(device);
    expect(row).toMatchObject({ never_new: 1 });
    expect(row.opened).toMatch(TIME);
  });

  it("keeps the rule through a replaced service key: a newcomer is still new once its record is moved to key 2", async () => {
    const { newcomer } = await withNewcomer();
    await moveAll(KEY2_ON);
    expect(await newOf(newcomer, KEY2_ON)).toMatch(TIME);
  });
});
