// Handing over the keyring: POST /keyring/service, and the record of
// hand-overs in GET /devices (STUDY-DESK-ENCRYPTION.md, "The service's
// interface": "The spare key"; and "By the spare key").
//
// Under the default this is how a new device gets the notebook's key: it
// signs in and asks. So this request is the one a stolen sign-in would send,
// and every check here is one that bounds what a stolen sign-in gets and
// makes sure the reader is told. Each device below is a real client: it
// makes its own checks of what it is handed with the reference the website
// ships.
import { env } from "cloudflare:workers";
import { describe, expect, it, vi } from "vitest";
import { LIMITS } from "../src/check.js";
import { HANDED_DAYS } from "../src/handover.js";
import { runScheduled } from "../src/scheduled.js";
import { FRESH_MINUTES } from "../src/session.js";
import { call, freshAccount } from "./call.js";
import {
  approve,
  changeKey,
  handedTo,
  joinBySpare,
  joinRequest,
  must,
  newDevice,
  pull,
  push,
  ref,
  rowFor,
  setUp,
  signIn,
  tokenHash,
} from "./notebook.js";
import { KEY1_LOST, NO_SERVICE_KEY, age, db } from "./spare-kit.js";

const b64 = ref.toBase64url;
const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

const refusal = (res) => ({ status: res.status, ...res.body, time: undefined, message: undefined });
const refused = (status, error, extra = {}) => ({ status, error, ...extra, time: undefined, message: undefined });
const notAllowed = (rule, extra = {}) => refused(422, "not_allowed", { rule, ...extra });

/** What a device sends to ask: its id, its device key's public half, and its platform. */
const asking = (device, more = {}) => ({ device: device.id, public: b64(device.key.public), platform: device.platform, ...more });
const ask = (device, more, options = {}) => call("POST", "/keyring/service", { token: device.token, body: asking(device, more), ...options });
const handedOf = async (device) => (await must("GET", "/devices", { token: device.token })).handed;
/** Moves a session's sign-in back, as if it had happened that long ago. */
async function signedInAgo(device, ms) {
  const hash = await tokenHash(device);
  const { created } = await db.prepare("SELECT created FROM sessions WHERE token_hash = ?").bind(hash).first();
  await db.prepare("UPDATE sessions SET created = ? WHERE token_hash = ?").bind(new Date(Date.parse(created) - ms).toISOString(), hash).run();
}

describe("a new device asks for the notebook's key, and is handed it", () => {
  it("answers { holder, keyring: { kid, enc, ct } }, sealed to the device's key, which only that device opens", async () => {
    const { account, device: first, holders } = await setUp({ spare: true });
    const phone = await newDevice(account, { platform: "ios" });
    const res = await ask(phone);
    expect(res.status).toBe(200);
    expect(Object.keys(res.body)).toEqual(["time", "holder", "keyring"]);
    expect(res.body.holder).toBe(holders[0].id);
    expect(Object.keys(res.body.keyring)).toEqual(["kid", "enc", "ct"]);
    expect(res.body.keyring.kid).toBe(1);

    const answer = { kid: res.body.keyring.kid, enc: ref.fromBase64url(res.body.keyring.enc), ct: ref.fromBase64url(res.body.keyring.ct) };
    const { notebook } = await must("GET", "/account", { token: phone.token });
    const held = await ref.acceptHandOver({ deviceKey: phone.key, notebook, answer });
    // Byte for byte the keyring the first device holds.
    expect(ref.keyringText(held)).toBe(ref.keyringText(first.held));
    // Another device's key opens nothing.
    const other = await ref.generateKeyPair();
    await expect(ref.acceptHandOver({ deviceKey: other, notebook, answer })).rejects.toMatchObject({ why: "seal" });
  });

  it("leaves the session signed in and no more until it joins", async () => {
    const { account } = await setUp({ spare: true });
    const phone = await handedTo(account);
    expect((await must("GET", "/account", { token: phone.token })).session).toMatchObject({ open: false, device: null, new: null });
    expect(refusal(await call("GET", "/rows?since=0", { token: phone.token }))).toEqual(refused(403, "not_open", { kid: 1 }));
    expect(refusal(await call("GET", "/devices", { token: phone.token }))).toEqual(refused(403, "not_open", { kid: 1 }));
  });

  it("joins with POST /devices, naming the service's holder, and is listed as added by service", async () => {
    const { account, device: first, holders } = await setUp({ spare: true });
    await push(first, [await rowFor(first.held)]);
    const phone = await joinBySpare(account, { platform: "android", name: "Pixel 8" });
    expect((await must("GET", "/account", { token: phone.token })).session).toMatchObject({ open: true, device: phone.id });
    const lists = await must("GET", "/devices", { token: first.token });
    expect(lists.devices.find((d) => d.id === phone.id)).toMatchObject({ how: "service", by: holders[0].id });
    // And it reads the notebook's records with the keyring it was handed.
    expect((await pull(phone)).records).toHaveLength(1);
  });

  it("hands over every key the notebook has had, after changes of key", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const before = await rowFor(first.held);
    await push(first, [before]);
    await changeKey(first);
    await changeKey(first);
    await push(first, [await rowFor(first.held)]);
    const phone = await joinBySpare(account);
    expect(phone.held.current).toBe(3);
    expect(phone.held.keys.map((k) => k.kid).sort()).toEqual([1, 2, 3]);
    expect((await pull(phone)).records).toHaveLength(2);
  });

  it("answers old_key at the join if the key changed after the hand-over, and the device asks again", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const phone = await handedTo(account);
    await changeKey(first);
    const join = await call("POST", "/devices", { token: phone.token, body: await joinRequest(phone, { id: phone.spare }) });
    expect(refusal(join)).toEqual(refused(409, "old_key", { kid: 2 }));
    // The same device id, asked again, is answered again, now with the new key.
    const again = await must("POST", "/keyring/service", { token: phone.token, body: asking(phone) });
    expect(again.keyring.kid).toBe(2);
    const { notebook } = await must("GET", "/account", { token: phone.token });
    phone.held = await ref.acceptHandOver({
      deviceKey: phone.key,
      notebook,
      answer: { kid: 2, enc: ref.fromBase64url(again.keyring.enc), ct: ref.fromBase64url(again.keyring.ct) },
      held: phone.held,
    });
    await must("POST", "/devices", { token: phone.token, body: await joinRequest(phone, { id: phone.spare }) });
    expect((await must("GET", "/account", { token: phone.token })).session.open).toBe(true);
  });

  it("seals each answer afresh: two answers for one device are different bytes and the same keyring", async () => {
    const { account } = await setUp({ spare: true });
    const phone = await newDevice(account);
    const one = (await must("POST", "/keyring/service", { token: phone.token, body: asking(phone) })).keyring;
    const two = (await must("POST", "/keyring/service", { token: phone.token, body: asking(phone) })).keyring;
    expect(one.enc).not.toBe(two.enc);
    const open = (k) => ref.openKeyring({ recipient: phone.key, enc: ref.fromBase64url(k.enc), ct: ref.fromBase64url(k.ct) });
    expect(ref.keyringText(await open(one))).toBe(ref.keyringText(await open(two)));
  });
});

describe("what the service checks first, in the interface's order", () => {
  const garbage = { device: "not an id", public: 7, platform: "" };

  it("already_open, from an open session, whatever it sent", async () => {
    const { device } = await setUp({ spare: true });
    for (const body of [asking(await newDevice(device.account)), garbage, "{", undefined]) {
      expect(refusal(await call("POST", "/keyring/service", { token: device.token, body }))).toEqual(notAllowed("already_open"));
    }
  });

  it("already_open from a session that was itself handed the key and joined", async () => {
    const { account } = await setUp({ spare: true });
    const phone = await joinBySpare(account);
    expect(refusal(await ask(phone))).toEqual(notAllowed("already_open"));
  });

  it("no_notebook, on an account that has none, whatever it sent", async () => {
    const device = await newDevice(freshAccount());
    expect(refusal(await ask(device))).toEqual(refused(409, "no_notebook"));
    expect(refusal(await call("POST", "/keyring/service", { token: device.token, body: garbage }))).toEqual(refused(409, "no_notebook"));
  });

  it("fresh_sign_in, more than ten minutes after the sign-in, whatever it sent, and before whether there is a spare key", async () => {
    const { account } = await setUp({ spare: true });
    const late = await newDevice(account);
    await signedInAgo(late, FRESH_MINUTES * MINUTE + 1000);
    expect(refusal(await ask(late))).toEqual(notAllowed("fresh_sign_in"));
    expect(refusal(await call("POST", "/keyring/service", { token: late.token, body: garbage }))).toEqual(notAllowed("fresh_sign_in"));
    // A notebook with no spare key at all says the same to a stale sign-in: the session is checked first.
    const { account: sealed } = await setUp();
    const stale = await newDevice(sealed);
    await signedInAgo(stale, DAY);
    expect(refusal(await ask(stale))).toEqual(notAllowed("fresh_sign_in"));
    // Nothing was handed over, and nothing recorded.
    expect(await db.prepare("SELECT COUNT(*) AS n FROM handovers WHERE device IN (?, ?)").bind(late.id, stale.id).first()).toEqual({ n: 0 });
  });

  it("is answered just inside the ten minutes", async () => {
    const { account } = await setUp({ spare: true });
    const device = await newDevice(account);
    await signedInAgo(device, FRESH_MINUTES * MINUTE - 5000);
    expect((await ask(device)).status).toBe(200);
  });

  it("counts the ten minutes from the sign-in, by the clock, not from anything the device sends", async () => {
    const { account } = await setUp({ spare: true });
    const device = await newDevice(account);
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(Date.now() + FRESH_MINUTES * MINUTE + 1);
      expect(refusal(await ask(device))).toEqual(notAllowed("fresh_sign_in"));
    } finally {
      vi.useRealTimers();
    }
    // The device signs its reader in again, and the new session is answered.
    const again = { ...device, token: await signIn(account) };
    expect((await ask(again)).status).toBe(200);
  });

  describe("then the body", () => {
    const bad = async (change, field) => {
      const { account } = await setUp({ spare: true });
      const device = await newDevice(account);
      const res = await call("POST", "/keyring/service", { token: device.token, body: change(asking(device)) });
      expect(refusal(res), field).toEqual(refused(400, "bad_request", { field }));
      expect(await db.prepare("SELECT COUNT(*) AS n FROM handovers WHERE device = ?").bind(device.id).first()).toEqual({ n: 0 });
    };

    it("needs a device id", async () => {
      for (const device of [undefined, null, 7, "", "not-a-uuid", "A9FFB21C-DE7A-4729-A350-A3C14B984A12"]) await bad((b) => ({ ...b, device }), "device");
    });

    it("needs a public key of 65 bytes that is a point on the curve", async () => {
      const off = new Uint8Array(65).fill(9);
      off[0] = 4;
      for (const value of [undefined, null, "", b64(ref.randomBytes(64)), b64(ref.randomBytes(66)), b64(off), b64(new Uint8Array(65))]) {
        await bad((b) => ({ ...b, public: value }), "public");
      }
      // The compressed form of a real key is refused too: 33 bytes.
      await bad((b) => ({ ...b, public: b64(ref.fromBase64url(b.public).slice(0, 33)) }), "public");
    });

    it("needs a platform of 1 to 16 characters with no control character", async () => {
      for (const platform of [undefined, null, "", "x".repeat(17), "we\nb", 7]) await bad((b) => ({ ...b, platform }), "platform");
    });

    it("takes was only as the 43 characters of a token, or left out", async () => {
      for (const was of ["", "short", "x".repeat(44), 7, "a".repeat(42) + "+", {}]) await bad((b) => ({ ...b, was }), "was");
      const { account } = await setUp({ spare: true });
      for (const was of [undefined, null, b64(ref.randomBytes(32))]) {
        const device = await newDevice(account);
        expect((await ask(device, { was })).status, String(was)).toBe(200);
      }
    });

    it("refuses a body that isn't JSON, or isn't an object", async () => {
      const { account } = await setUp({ spare: true });
      const device = await newDevice(account);
      for (const body of ["{", "[]", "7", '"text"']) {
        expect((await call("POST", "/keyring/service", { token: device.token, body })).body.error, body).toBe("bad_request");
      }
      expect(await db.prepare("SELECT COUNT(*) AS n FROM handovers WHERE device = ?").bind(device.id).first()).toEqual({ n: 0 });
    });
  });

  it("gone, what: holder, where the notebook has no service's holder (“End-to-end encryption” is on)", async () => {
    const { account } = await setUp();
    const device = await newDevice(account);
    expect(refusal(await ask(device))).toEqual(refused(410, "gone", { what: "holder" }));
  });

  it("gone, what: holder, where the service's holder is dead, and where the deployment has no key at all", async () => {
    const { account } = await setUp({ spare: true });
    const device = await newDevice(account);
    expect(refusal(await ask(device, {}, { env: KEY1_LOST }))).toEqual(refused(410, "gone", { what: "holder" }));
    expect(refusal(await ask(device, {}, { env: NO_SERVICE_KEY }))).toEqual(refused(410, "gone", { what: "holder" }));
    // Refused requests don't count as the session's one device, and record nothing.
    expect(await db.prepare("SELECT COUNT(*) AS n FROM handovers WHERE device = ?").bind(device.id).first()).toEqual({ n: 0 });
    expect((await ask(device)).status).toBe(200);
  });

  it("gone before exists: a notebook with no spare key says nothing of which device ids are listed", async () => {
    const { account, device: first } = await setUp();
    const device = { ...(await newDevice(account)), id: first.id };
    expect(refusal(await ask(device))).toEqual(refused(410, "gone", { what: "holder" }));
  });

  it("exists, what: device, for a device id that has an entry", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const device = { ...(await newDevice(account)), id: first.id };
    expect(refusal(await ask(device))).toEqual(refused(409, "exists", { what: "device" }));
  });

  it("one_device, for a second device id from one session", async () => {
    const { account } = await setUp({ spare: true });
    const device = await newDevice(account);
    await must("POST", "/keyring/service", { token: device.token, body: asking(device) });
    const second = { ...device, id: ref.newId(), key: await ref.generateKeyPair() };
    expect(refusal(await ask(second))).toEqual(notAllowed("one_device"));
    // The first id is still answered.
    expect((await ask(device)).status).toBe(200);
    // And one record, for the one device it was answered for.
    expect(await db.prepare("SELECT COUNT(*) AS n FROM handovers WHERE device IN (?, ?)").bind(device.id, second.id).first()).toEqual({ n: 1 });
  });

  it("exists before one_device: a session answered for one id that then names a listed one is told exists", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const device = await newDevice(account);
    await must("POST", "/keyring/service", { token: device.token, body: asking(device) });
    expect(refusal(await ask({ ...device, id: first.id }))).toEqual(refused(409, "exists", { what: "device" }));
  });

  it("counts only an answered request as the session's one device: told exists, it makes a new id and is answered", async () => {
    // A device that kept its id and lost its keyring asks under the id it has, which is listed.
    const { account, device: first } = await setUp({ spare: true });
    const device = { ...(await newDevice(account)), id: first.id };
    expect(refusal(await ask(device))).toEqual(refused(409, "exists", { what: "device" }));
    device.id = ref.newId();
    const res = await ask(device);
    expect(res.status).toBe(200);
    expect(res.body.keyring.kid).toBe(1);
  });

  it("is answered again for the same device id, and writes nothing new", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const device = await newDevice(account);
    await must("POST", "/keyring/service", { token: device.token, body: asking(device) });
    const before = await handedOf(first);
    const lists = (await must("GET", "/account", { token: first.token })).lists;
    for (let i = 0; i < 3; i++) await must("POST", "/keyring/service", { token: device.token, body: asking(device) });
    expect(await handedOf(first)).toEqual(before);
    expect(before).toHaveLength(1);
    expect((await must("GET", "/account", { token: first.token })).lists).toBe(lists);
  });

  it("is refused once the session has joined: the session that has the key has none to ask for", async () => {
    const { account } = await setUp({ spare: true });
    const device = await joinBySpare(account);
    expect(refusal(await ask({ ...device, id: ref.newId() }))).toEqual(notAllowed("already_open"));
  });
});

describe("the record of hand-overs: the reader's warning that someone signed in and was given the key", () => {
  it("tells every open session, with the device list: the device, when, the way in, and the kind of device", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const tablet = await approve(first);
    const phone = await handedTo(account, { platform: "ios" });
    for (const reader of [first, tablet]) {
      const handed = await handedOf(reader);
      expect(handed).toEqual([{ device: phone.id, when: expect.stringMatching(TIME), through: "preview", platform: "ios" }]);
      expect(Object.keys(handed[0])).toEqual(["device", "when", "through", "platform"]);
    }
  });

  it("is written when the keyring is handed over, whether or not the device ever joins", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const phone = await handedTo(account);
    // It never joins: no entry in the list, and the hand-over is there all the same.
    const lists = await must("GET", "/devices", { token: first.token });
    expect(lists.devices.map((d) => d.id)).toEqual([first.id]);
    expect(lists.handed.map((h) => h.device)).toEqual([phone.id]);
  });

  it("stays when the device that was handed the key joins, reads, and signs itself out again", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const phone = await joinBySpare(account);
    await pull(phone);
    await must("DELETE", `/devices/${phone.id}`, { token: phone.token });
    const lists = await must("GET", "/devices", { token: first.token });
    expect(lists.devices.map((d) => d.id)).toEqual([first.id]);
    expect(lists.handed.map((h) => h.device)).toEqual([phone.id]);
  });

  it("stays when the device is removed by a change of key, and when the option is then turned on", async () => {
    const { account, device: first, holders } = await setUp({ spare: true });
    const phone = await joinBySpare(account);
    await changeKey(first, { removeDevices: [phone.id], removeHolders: [holders[0].id], add: ["recovery"] });
    expect((await handedOf(first)).map((h) => h.device)).toEqual([phone.id]);
  });

  it("is shown to the newcomer too, and no request of the newcomer's removes it", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const phone = await joinBySpare(account);
    expect((await handedOf(phone)).map((h) => h.device)).toEqual([phone.id]);
    // What a newcomer may send: a change of key that removes the reader's device, and signing out.
    await changeKey(phone, { removeDevices: [first.id] });
    expect((await handedOf(phone)).map((h) => h.device)).toEqual([phone.id]);
    for (const method of ["DELETE", "PUT", "POST"]) {
      expect((await call(method, "/devices/handed", { token: phone.token, body: method === "DELETE" ? undefined : {} })).status).not.toBe(200);
    }
  });

  it("answers the oldest first, and keeps the 20 newest for an account", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const ids = [];
    for (let i = 0; i < LIMITS.handovers + 3; i++) ids.push((await handedTo(account)).id);
    const handed = await handedOf(first);
    expect(handed).toHaveLength(LIMITS.handovers);
    expect(LIMITS.handovers).toBe(20);
    expect(handed.map((h) => h.device)).toEqual(ids.slice(3));
    expect([...handed].sort((a, b) => (a.when < b.when ? -1 : a.when > b.when ? 1 : 0)).map((h) => h.device)).toEqual(handed.map((h) => h.device));
  });

  it("answers none older than 90 days, and the hourly run deletes them", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const old = await handedTo(account);
    const recent = await handedTo(account);
    const ago = (ms) => new Date(Date.now() - ms).toISOString();
    await db.prepare("UPDATE handovers SET at = ? WHERE device = ?").bind(ago(HANDED_DAYS * DAY + MINUTE), old.id).run();
    await db.prepare("UPDATE handovers SET at = ? WHERE device = ?").bind(ago(HANDED_DAYS * DAY - MINUTE), recent.id).run();
    expect(HANDED_DAYS).toBe(90);
    expect((await handedOf(first)).map((h) => h.device)).toEqual([recent.id]);
    // Still stored until the hourly run comes round, and gone after it.
    const stored = () => db.prepare("SELECT COUNT(*) AS n FROM handovers WHERE device IN (?, ?)").bind(old.id, recent.id).first();
    expect(await stored()).toEqual({ n: 2 });
    const did = await runScheduled(env);
    expect(did.swept.handovers).toBeGreaterThanOrEqual(1);
    expect(await stored()).toEqual({ n: 1 });
  });

  it("keeps no address, and nothing but the four facts and the account", async () => {
    const { account } = await setUp({ spare: true });
    const phone = await handedTo(account);
    const row = await db.prepare("SELECT * FROM handovers WHERE device = ?").bind(phone.id).first();
    expect(Object.keys(row).sort()).toEqual(["account", "at", "device", "platform", "through"]);
  });

  it("outlasts the notebook it was about: a replaced notebook's next devices still read it (BVJ, 2026-12-13)", async () => {
    // Under the default a reader never needs to replace, so a replacement is when the warning matters most.
    const { account } = await setUp({ spare: true });
    const phone = await handedTo(account);
    const closed = await signIn(account);
    const { waiting } = await must("POST", "/notebook/replace", { token: closed, body: { platform: "web" } });
    await runScheduled(env, waiting.due);
    const id = (await db.prepare("SELECT account FROM sessions WHERE token_hash = ?").bind(await tokenHash({ token: closed })).first()).account;
    expect(await db.prepare("SELECT COUNT(*) AS n FROM handovers WHERE account = ?").bind(id).first()).toEqual({ n: 1 });

    // The account sets up again, with the option on this time: its first device reads the old
    // hand-over with its list, dated before the replacement. Here it is for a device id that is on
    // no list now, since that phone never came back. The next test's phone does.
    const { device: next } = await setUp({ account });
    const { replaced } = await must("GET", "/account", { token: next.token });
    const { handed, devices } = await must("GET", "/devices", { token: next.token });
    expect(handed).toEqual([{ device: phone.id, when: expect.stringMatching(TIME), through: "preview", platform: phone.platform }]);
    expect(devices.map((d) => d.id)).toEqual([next.id]);
    expect(Date.parse(handed[0].when)).toBeLessThan(Date.parse(replaced.when));
  });

  it("can be for a device on the next notebook's list: one that kept its id through the replacement", async () => {
    // A device keeps its id for as long as it keeps its keys, and the record has no tie to the list.
    // So a line from before a replacement is not, by its date alone, for a device that has left: a
    // client picks its words by whether the line's device is on the list (corrected 2026-12-14).
    const { account } = await setUp({ spare: true });
    const phone = await handedTo(account);
    const closed = await signIn(account);
    const { waiting } = await must("POST", "/notebook/replace", { token: closed, body: { platform: "web" } });
    await runScheduled(env, waiting.due);

    // The same phone, under the id and keys it kept, sets the next notebook up.
    await setUp({ account, device: phone });
    const { replaced } = await must("GET", "/account", { token: phone.token });
    const { handed, devices } = await must("GET", "/devices", { token: phone.token });
    expect(devices.map((d) => d.id)).toEqual([phone.id]);
    expect(handed.map((h) => h.device)).toEqual([phone.id]);
    expect(Date.parse(handed[0].when)).toBeLessThan(Date.parse(replaced.when));
  });

  it("is removed with the account, and by nothing less", async () => {
    const { account, device: first } = await setUp({ spare: true });
    await handedTo(account);
    const id = (await db.prepare("SELECT account FROM sessions WHERE token_hash = ?").bind(await tokenHash(first)).first()).account;
    expect(await db.prepare("SELECT COUNT(*) AS n FROM handovers WHERE account = ?").bind(id).first()).toEqual({ n: 1 });
    await must("DELETE", "/account", { token: first.token });
    expect(await db.prepare("SELECT COUNT(*) AS n FROM handovers WHERE account = ?").bind(id).first()).toEqual({ n: 0 });
  });
});

describe("what a hand-over does not do", () => {
  it("moves neither the key nor the lists' version, and adds no entry", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const before = await must("GET", "/account", { token: first.token });
    await handedTo(account);
    const after = await must("GET", "/account", { token: first.token });
    expect([after.kid, after.lists]).toEqual([before.kid, before.lists]);
  });

  it("stores the keyring nowhere: only the device id it was sealed for, beside the session", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const phone = await handedTo(account);
    const session = await db.prepare("SELECT * FROM sessions WHERE token_hash = ?").bind(await tokenHash(phone)).first();
    expect(session).toMatchObject({ asked: phone.id, device: null, open_kid: 0, opened: null, never_new: 0 });
    const key = b64(ref.keyOf(first.held, 1));
    const record = await db.prepare("SELECT * FROM handovers WHERE device = ?").bind(phone.id).first();
    expect(JSON.stringify(session) + JSON.stringify(record)).not.toContain(key);
  });

  it("logs one line for the request, with the route and no id, key, or body in it", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const phone = await newDevice(account);
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await ask(phone);
      expect(res.status).toBe(200);
      expect(error).not.toHaveBeenCalled();
      const lines = log.mock.calls.map(([line]) => line);
      expect(lines).toHaveLength(1);
      expect(JSON.parse(lines[0])).toMatchObject({ route: "POST /keyring/service", status: 200 });
      for (const secret of [phone.id, phone.token, res.body.holder, res.body.keyring.enc, res.body.keyring.ct, b64(phone.key.public), b64(ref.keyOf(first.held, 1))]) {
        expect(lines[0]).not.toContain(secret);
      }
    } finally {
      log.mockRestore();
      error.mockRestore();
    }
  });

  it("answers error, and hands nothing over, if the stored holder no longer passes the service's checks", async () => {
    // The service's fault, never the reader's: a stored holder passed these checks when it was written.
    const { account, holders } = await setUp({ spare: true });
    const other = await setUp({ spare: true });
    const theirs = await db.prepare("SELECT keyring_enc, keyring_ct FROM holders WHERE id = ?").bind(other.holders[0].id).first();
    await db.prepare("UPDATE holders SET keyring_enc = ?, keyring_ct = ? WHERE id = ?").bind(theirs.keyring_enc, theirs.keyring_ct, holders[0].id).run();
    const phone = await newDevice(account);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await ask(phone);
      expect(res.status).toBe(500);
      expect(res.body.error).toBe("error");
      expect(JSON.stringify(res.body)).not.toContain("keyring");
      expect(await db.prepare("SELECT COUNT(*) AS n FROM handovers WHERE device = ?").bind(phone.id).first()).toEqual({ n: 0 });
      // What is logged names the kind of failure and nothing of the notebook.
      const logged = error.mock.calls.map((args) => args.join(" ")).join("\n");
      expect(logged).toContain("SpareKeyFault");
      for (const secret of [phone.id, holders[0].id, theirs.keyring_ct]) expect(logged).not.toContain(secret);
    } finally {
      error.mockRestore();
    }
  });

  it("answers error where a secret is set and can't be used, never a refusal the reader could act on", async () => {
    const { account } = await setUp({ spare: true });
    const phone = await newDevice(account);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await ask(phone, {}, { env: { SERVICE_KEY_1: "not a key" } });
      expect([res.status, res.body.error]).toEqual([500, "error"]);
    } finally {
      error.mockRestore();
    }
  });

  it("is never answered to a session of another account", async () => {
    const { device: first } = await setUp({ spare: true });
    const mine = await setUp({ spare: true });
    // A session of one account asks, and is handed its own account's key, never the other's.
    const phone = await handedTo(mine.account);
    expect(ref.keyringText(phone.held)).toBe(ref.keyringText(mine.device.held));
    expect(ref.keyringText(phone.held)).not.toBe(ref.keyringText(first.held));
    expect(await handedOf(first)).toEqual([]);
  });

  it("needs a session: without one it is sign_in, and nothing is said of any notebook", async () => {
    const { account } = await setUp({ spare: true });
    const phone = await newDevice(account);
    const res = await call("POST", "/keyring/service", { body: asking(phone) });
    expect([res.status, res.body.error]).toEqual([401, "sign_in"]);
    await age(phone, 0);
  });
});
