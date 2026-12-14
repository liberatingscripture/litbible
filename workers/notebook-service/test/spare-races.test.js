// The spare key's writes, each "checked and written as one step"
// (src/db.js; test/races.test.js says how a race is made to happen at an
// exact point). Each test here fails if the condition it is about is taken
// out of its batch, and each was checked that way when it was written.
import { env } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { runScheduled } from "../src/scheduled.js";
import { call } from "./call.js";
import {
  approve,
  changeKey,
  handedTo,
  joinBySpare,
  joinRequest,
  keyChangeRequest,
  must,
  newDevice,
  proofOf,
  ref,
  setUp,
  signIn,
  tokenHash,
} from "./notebook.js";
import { KEY2_ON, db } from "./spare-kit.js";

const b64 = ref.toBase64url;

/** The database, but `during` runs once, right after the first read whose SQL holds `marker` has come back. */
function pausingAfterRead(marker, during) {
  let fired = false;
  const once = async (result) => {
    if (!fired) {
      fired = true;
      await during();
    }
    return result;
  };
  return {
    prepare(sql) {
      const statement = env.DB.prepare(sql);
      if (fired || !sql.includes(marker)) return statement;
      return {
        bind(...values) {
          const bound = statement.bind(...values);
          return {
            first: async (...args) => once(await bound.first(...args)),
            all: async (...args) => once(await bound.all(...args)),
            run: async (...args) => once(await bound.run(...args)),
          };
        },
      };
    },
    batch: (statements) => env.DB.batch(statements),
  };
}

/** The database, but `during` runs once, right after the first batch() has come back. */
function pausingAfterBatch(during) {
  let fired = false;
  return {
    prepare: (sql) => env.DB.prepare(sql),
    async batch(statements) {
      const out = await env.DB.batch(statements);
      if (!fired) {
        fired = true;
        await during();
      }
      return out;
    },
  };
}

const asking = (device) => ({ device: device.id, public: b64(device.key.public), platform: device.platform });
const handovers = async (...ids) =>
  (await db.prepare(`SELECT COUNT(*) AS n FROM handovers WHERE device IN (${ids.map(() => "?").join(", ")})`).bind(...ids).first()).n;
const expire = async (device) =>
  db.prepare("UPDATE sessions SET expires = ? WHERE token_hash = ?").bind(new Date(Date.now() - 1000).toISOString(), await tokenHash(device)).run();

describe("a hand-over that lost a race is checked again against what the other request left", () => {
  it("answers one device for a session, when it asks for two at once", async () => {
    const { account } = await setUp({ spare: true });
    const one = await newDevice(account);
    const two = { ...one, id: ref.newId(), key: await ref.generateKeyPair() };
    // The first request has read that the session has asked for no device. The second is answered
    // before the first writes: the first must then find the session spoken for.
    const DB = pausingAfterBatch(async () => {
      expect((await call("POST", "/keyring/service", { token: two.token, body: asking(two) })).status).toBe(200);
    });
    const res = await call("POST", "/keyring/service", { token: one.token, body: asking(one), env: { DB } });
    expect([res.status, res.body.error, res.body.rule]).toEqual([422, "not_allowed", "one_device"]);
    expect(res.body.keyring).toBeUndefined();
    expect(await handovers(one.id, two.id)).toBe(1);
    expect((await db.prepare("SELECT asked FROM sessions WHERE token_hash = ?").bind(await tokenHash(one)).first()).asked).toBe(two.id);
  });

  it("hands over the key as it is now, when the key changed while the holder was being opened", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const phone = await newDevice(account);
    const DB = pausingAfterBatch(async () => {
      await changeKey(first);
    });
    const res = await call("POST", "/keyring/service", { token: phone.token, body: asking(phone), env: { DB } });
    expect(res.status).toBe(200);
    expect(res.body.keyring.kid).toBe(2);
    const held = await ref.acceptHandOver({
      deviceKey: phone.key,
      notebook: first.held.notebook,
      answer: { kid: 2, enc: ref.fromBase64url(res.body.keyring.enc), ct: ref.fromBase64url(res.body.keyring.ct) },
    });
    expect(ref.keyringText(held)).toBe(ref.keyringText(first.held));
    expect(await handovers(phone.id)).toBe(1);
  });

  it("hands nothing over, and records nothing, when the option was turned on while the holder was being opened", async () => {
    const { account, device: first, holders } = await setUp({ spare: true });
    const phone = await newDevice(account);
    const DB = pausingAfterBatch(async () => {
      await changeKey(first, { removeHolders: [holders[0].id], add: ["recovery"] });
    });
    const res = await call("POST", "/keyring/service", { token: phone.token, body: asking(phone), env: { DB } });
    expect([res.status, res.body.error, res.body.what]).toEqual([410, "gone", "holder"]);
    expect(res.body.keyring).toBeUndefined();
    expect(await handovers(phone.id)).toBe(0);
    expect((await db.prepare("SELECT asked FROM sessions WHERE token_hash = ?").bind(await tokenHash(phone)).first()).asked).toBeNull();
  });

  it("does not answer for a device id that joined while the holder was being opened", async () => {
    // Two sessions ask under one device id; the second also joins before the first is answered.
    const { account } = await setUp({ spare: true });
    const one = await newDevice(account);
    const other = { ...one, token: await signIn(account) };
    const DB = pausingAfterBatch(async () => {
      const answer = await must("POST", "/keyring/service", { token: other.token, body: asking(other) });
      other.held = await ref.acceptHandOver({
        deviceKey: other.key,
        notebook: (await must("GET", "/account", { token: other.token })).notebook,
        answer: { kid: answer.keyring.kid, enc: ref.fromBase64url(answer.keyring.enc), ct: ref.fromBase64url(answer.keyring.ct) },
      });
      await must("POST", "/devices", { token: other.token, body: await joinRequest(other, { id: answer.holder }) });
    });
    const res = await call("POST", "/keyring/service", { token: one.token, body: asking(one), env: { DB } });
    expect([res.status, res.body.error, res.body.what]).toEqual([409, "exists", "device"]);
    expect(await handovers(one.id)).toBe(1);
  });
});

describe("a remembered session gives its standing once", () => {
  it("to the first of two sessions that name it at once in POST /session/proof", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const tablet = await approve(first);
    await expire(tablet);
    const [slow, quick] = [{ ...tablet, token: await signIn(account) }, { ...tablet, token: await signIn(account) }];
    const body = { device: tablet.id, kid: 1, proof: await proofOf(tablet.held), was: tablet.token };

    // The slow one has found the remembered session. The quick one takes it. The slow one must
    // then find it gone, and with nothing to name it may not attach to that entry.
    const DB = pausingAfterBatch(async () => {
      await must("POST", "/session/proof", { token: quick.token, body });
    });
    const res = await call("POST", "/session/proof", { token: slow.token, body, env: { DB } });
    expect([res.status, res.body.error, res.body.rule]).toEqual([422, "not_allowed", "own_entry"]);
    const session = (device) => must("GET", "/account", { token: device.token }).then((a) => a.session);
    expect(await session(quick)).toMatchObject({ open: true, device: tablet.id, new: null });
    expect(await session(slow)).toMatchObject({ open: false, device: null });
    expect(await db.prepare("SELECT never_new, opened FROM sessions WHERE token_hash = ?").bind(await tokenHash(slow)).first()).toEqual({ never_new: 0, opened: null });
  });

  it("to the first of two sessions that name it and join at once: the second joins as new", async () => {
    const { account, device: first } = await setUp({ spare: true });
    const tablet = await approve(first);
    await expire(tablet);
    const slow = await handedTo(account, { was: tablet.token });
    const quick = await handedTo(account, { was: tablet.token });
    const DB = pausingAfterBatch(async () => {
      await must("POST", "/devices", { token: quick.token, body: await joinRequest(quick, { id: quick.spare }) });
    });
    const res = await call("POST", "/devices", { token: slow.token, body: await joinRequest(slow, { id: slow.spare }), env: { DB } });
    expect(res.status).toBe(200);
    const fresh = async (device) => (await must("GET", "/account", { token: device.token })).session.new;
    expect(await fresh(quick)).toBeNull();
    expect(await fresh(slow)).not.toBeNull();
  });
});

describe("a newcomer and the reader, each removing the other at once", () => {
  it("lets the one that lands first stand, and checks the other again against what it left", async () => {
    // The newcomer's change of key removes the reader's device. Before it is written, the
    // reader's device removes the newcomer and turns the option on. The newcomer's request is
    // run again, and by then its session is gone.
    const { account, device: first, holders } = await setUp({ spare: true });
    const newcomer = await joinBySpare(account);
    const change = await keyChangeRequest(newcomer, { removeDevices: [first.id] });
    const DB = pausingAfterBatch(async () => {
      await changeKey(first, { removeDevices: [newcomer.id], removeHolders: [holders[0].id], add: ["recovery"] });
    });
    const res = await call("POST", "/notebook/key", { token: newcomer.token, body: change.body, env: { DB } });
    // The newcomer was removed a moment ago: its session is gone.
    expect([res.status, res.body.error]).toEqual([401, "sign_in"]);
    expect((await must("GET", "/account", { token: first.token })).kid).toBe(2);
    expect((await must("GET", "/devices", { token: first.token })).devices.map((d) => d.id)).toEqual([first.id]);
  });
});

/**
 * Runs `test` with one service's holder as the only record the hourly run
 * could move: every other one this file left behind is set aside under a
 * service key no deployment holds, and put back afterward.
 */
async function others(id, test) {
  await db.prepare("UPDATE holders SET sk = 99 WHERE kind = 'service' AND sk = 1 AND id <> ?").bind(id).run();
  try {
    await test();
  } finally {
    await db.prepare("UPDATE holders SET sk = 1 WHERE sk = 99").run();
  }
}

describe("the hourly run, moving records to a new service key", () => {
  it("leaves a record alone that another run moved a moment ago, and counts it once", async () => {
    const { account, holders } = await setUp({ spare: true });
    await others(holders[0].id, async () => {
      let quick;
      const DB = pausingAfterRead("FROM holders h JOIN accounts a", async () => {
        quick = await runScheduled({ ...env, ...KEY2_ON });
      });
      const slow = await runScheduled({ ...env, ...KEY2_ON, DB });
      expect(quick.spare.moved).toBe(1);
      expect(slow.spare.moved).toBe(0);
      expect(slow.spare.failed).toBe(0);
      // The record is the one the quick run wrote, and it opens under key 2.
      const phone = await handedTo(account, { env: KEY2_ON });
      expect(phone.held.current).toBe(1);
    });
  });

  it("leaves a holder alone that its reader removed while it was being moved", async () => {
    const { device: first, holders } = await setUp({ spare: true });
    await others(holders[0].id, async () => {
      const DB = pausingAfterRead("FROM holders h JOIN accounts a", async () => {
        await changeKey(first, { removeHolders: [holders[0].id], add: ["recovery"], env: KEY2_ON });
      });
      const did = await runScheduled({ ...env, ...KEY2_ON, DB });
      expect([did.spare.moved, did.spare.failed]).toEqual([0, 0]);
      expect(await db.prepare("SELECT COUNT(*) AS n FROM holders WHERE id = ?").bind(holders[0].id).first()).toEqual({ n: 0 });
    });
  });
});
