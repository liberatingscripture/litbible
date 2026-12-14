// Replacing the service key (STUDY-DESK-ENCRYPTION.md, "The service's
// holder": "Replacing the service key," and "If a secret is lost"; RUNBOOK.md,
// "The service key").
//
// When BVJ replaces the service's secret, every stored service's holder's
// record still names the old key. The hourly run seals each again for the new
// one, a fixed number a run, until none names the old key. No device does
// anything, and no card, keyring, or notebook key is touched. These tests
// follow that from the first step to the last, with the vectors' two test
// keys: key 1 is the one the suite runs with, and key 2 the one it is
// replaced by.
import { env } from "cloudflare:workers";
import { afterEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { MOVES_PER_RUN, moveSpareKeys, runScheduled } from "../src/scheduled.js";
import { call } from "./call.js";
import {
  changeKey,
  handedTo,
  joinBySpare,
  makeSpare,
  must,
  ref,
  setUp,
} from "./notebook.js";
import {
  KEY1_LOST,
  KEY2_ON,
  SERVICE_KEYS,
  db,
  moveAll,
} from "./spare-kit.js";

const [KEY1, KEY2] = SERVICE_KEYS;
/** Step 1 of replacing the key: the new key's secret and public half are set, and the old one is still current. */
const KEY2_ADDED = { SERVICE_KEY_2: KEY2.secret };
/** Step 3: every record has been moved, and the old secret is removed. */
const KEY1_REMOVED = { ...KEY2_ON, ...KEY1_LOST };

const holderRow = (id) => db.prepare("SELECT * FROM holders WHERE id = ?").bind(id).first();
const onKey = async (sk) => (await db.prepare("SELECT COUNT(*) AS n FROM holders WHERE kind = 'service' AND sk = ?").bind(sk).first()).n;
const run = (overrides = {}) => runScheduled({ ...env, ...overrides });

// Every test leaves the records on key 1, as the rest of the suite expects to find them.
afterEach(async () => {
  await moveAll({ SERVICE_KEY_2: KEY2.secret });
});

describe("with one service key, the hourly run has nothing to move", () => {
  it("counts nothing, and changes no record", async () => {
    const { holders } = await setUp({ spare: true });
    const before = await holderRow(holders[0].id);
    const did = await run();
    expect(did.spare).toEqual({ moved: 0, failed: 0, waiting: 0, dead: 0 });
    expect(await holderRow(holders[0].id)).toEqual(before);
  });

  it("moves nothing where a new key has been added and is not yet the current one", async () => {
    const { holders } = await setUp({ spare: true });
    const did = await run(KEY2_ADDED);
    expect(did.spare).toEqual({ moved: 0, failed: 0, waiting: 0, dead: 0 });
    expect((await holderRow(holders[0].id)).sk).toBe(1);
  });
});

describe("once the new key is the current one", () => {
  it("names it in GET /account, and refuses a new holder sealed to the old one with the new one, to seal again", async () => {
    const { device } = await setUp();
    expect((await must("GET", "/account", { token: device.token, env: KEY2_ON })).serviceKey).toEqual({ sk: 2, public: KEY2.publicText });
    // A device that read the key a moment before the change sends a holder sealed to key 1.
    const stale = await makeSpare(device.held, { serviceKey: { sk: 1, public: KEY1.public } });
    const { lists, kid } = await must("GET", "/account", { token: device.token, env: KEY2_ON });
    const res = await call("POST", "/holders", { token: device.token, env: KEY2_ON, body: { lists, kid, holder: stale.wire } });
    expect([res.status, res.body.rule]).toEqual([422, "service_key"]);
    expect(res.body.serviceKey).toEqual({ sk: 2, public: KEY2.publicText });
    // It seals again to the key the refusal carried, without another request.
    const again = await makeSpare(device.held, { serviceKey: res.body.serviceKey });
    await must("POST", "/holders", { token: device.token, env: KEY2_ON, body: { lists, kid, holder: again.wire } });
    expect((await holderRow(again.id)).sk).toBe(2);
  });

  it("goes on handing over a notebook whose record still names the old key, while that key's secret is held", async () => {
    const { account, device, holders } = await setUp({ spare: true });
    expect((await must("GET", "/holders", { token: device.token, env: KEY2_ON })).holders).toEqual([{ id: holders[0].id, kind: "service", sk: 1, dead: false }]);
    const phone = await handedTo(account, { env: KEY2_ON });
    expect(ref.keyringText(phone.held)).toBe(ref.keyringText(device.held));
  });

  it("moves each record to the new key by itself: only sk and the sealed record change", async () => {
    const { account, device, holders } = await setUp({ spare: true });
    const before = await holderRow(holders[0].id);
    const account0 = await must("GET", "/account", { token: device.token });
    await moveAll(KEY2_ON);
    const after = await holderRow(holders[0].id);
    expect(after.sk).toBe(2);
    expect(after.record_enc).not.toBe(before.record_enc);
    expect(after.record_ct).not.toBe(before.record_ct);
    // Nothing else of the holder moved: not its card, its keyring, or who added it.
    expect({ ...after, sk: 0, record_enc: "", record_ct: "" }).toEqual({ ...before, sk: 0, record_enc: "", record_ct: "" });
    // And nothing of the account: the key, the lists' version, the proof's hash.
    const account1 = await must("GET", "/account", { token: device.token, env: KEY2_ON });
    expect([account1.kid, account1.lists]).toEqual([account0.kid, account0.lists]);
    // The device did nothing, and it is still open.
    expect(account1.session.open).toBe(true);
    // The moved record opens under key 2 alone: a new device is handed the key once key 1's secret is gone.
    const phone = await handedTo(account, { env: KEY1_REMOVED });
    expect(ref.keyringText(phone.held)).toBe(ref.keyringText(device.held));
    expect((await must("GET", "/holders", { token: device.token, env: KEY1_REMOVED })).holders).toEqual([{ id: holders[0].id, kind: "service", sk: 2, dead: false }]);
  });

  it("writes the record the reference would: the device's own text, with the digits of sk alone changed", async () => {
    const { device, holders } = await setUp({ spare: true });
    await moveAll(KEY2_ON);
    const after = await holderRow(holders[0].id);
    const text = new TextDecoder().decode(
      await ref.hpkeOpen({ recipient: KEY2, enc: ref.fromBase64url(after.record_enc), info: ref.LABELS.service, ct: ref.fromBase64url(after.record_ct) }),
    );
    expect(text).toBe(JSON.stringify(holders[0].record).replace('"sk":1', '"sk":2'));
    // And the reference's four checks pass on it, against what the service holds.
    const account = await db.prepare("SELECT notebook, kid, proof_hash FROM accounts WHERE id = ?").bind(after.account).first();
    const opened = await ref.openServiceHolder({
      serviceKey: KEY2,
      id: after.id,
      notebook: account.notebook,
      kid: account.kid,
      proofHash: ref.fromBase64url(account.proof_hash),
      sealed: { enc: ref.fromBase64url(after.record_enc), ct: ref.fromBase64url(after.record_ct) },
      keyring: { enc: ref.fromBase64url(after.keyring_enc), ct: ref.fromBase64url(after.keyring_ct) },
    });
    expect(ref.keyringText(opened.keyring)).toBe(ref.keyringText(device.held));
  });

  it("moves a fixed number a run, and says how many still wait", async () => {
    const made = [];
    for (let i = 0; i < MOVES_PER_RUN + 2; i++) made.push((await setUp({ spare: true })).holders[0].id);
    const before = await onKey(1);
    expect(before).toBeGreaterThan(MOVES_PER_RUN);
    const first = await run(KEY2_ON);
    expect(first.spare).toEqual({ moved: MOVES_PER_RUN, failed: 0, waiting: before - MOVES_PER_RUN, dead: 0 });
    expect(await onKey(1)).toBe(before - MOVES_PER_RUN);
    // Run after run, until none waits. That is when the old secret may be removed.
    const last = await moveAll(KEY2_ON);
    expect(last.spare.waiting).toBe(0);
    expect(await onKey(1)).toBe(0);
    for (const id of made) expect((await holderRow(id)).sk).toBe(2);
    // With nothing left on the old key, removing its secret leaves no holder dead.
    expect((await run(KEY1_REMOVED)).spare).toEqual({ moved: 0, failed: 0, waiting: 0, dead: 0 });
  });

  it("keeps the spare key working through a change of key made after the move", async () => {
    const { account, device } = await setUp({ spare: true });
    await moveAll(KEY2_ON);
    await changeKey(device, { env: KEY2_ON });
    const phone = await joinBySpare(account, { env: KEY1_REMOVED });
    expect(phone.held.current).toBe(2);
  });

  it("moves them back if the old key is made current again, while both secrets are held", async () => {
    const { holders } = await setUp({ spare: true });
    await moveAll(KEY2_ON);
    expect((await holderRow(holders[0].id)).sk).toBe(2);
    await moveAll(KEY2_ADDED);
    expect((await holderRow(holders[0].id)).sk).toBe(1);
  });
});

describe("if a secret is lost before its records were moved", () => {
  it("counts those holders as dead, moves none of them, and hands nothing over", async () => {
    const { account, device, holders } = await setUp({ spare: true });
    const before = await holderRow(holders[0].id);
    const did = await run(KEY1_REMOVED);
    expect(did.spare.moved).toBe(0);
    expect(did.spare.waiting).toBe(0);
    expect(did.spare.dead).toBe(await onKey(1));
    expect(did.spare.dead).toBeGreaterThanOrEqual(1);
    expect(await holderRow(holders[0].id)).toEqual(before);
    expect((await must("GET", "/holders", { token: device.token, env: KEY1_REMOVED })).holders[0]).toMatchObject({ sk: 1, dead: true });
    const phone = await call("POST", "/keyring/service", {
      token: (await handedTo(account)).token,
      env: KEY1_REMOVED,
      body: { device: ref.newId(), public: ref.toBase64url((await ref.generateKeyPair()).public), platform: "web" },
    });
    expect([phone.status, phone.body.error, phone.body.what]).toEqual([410, "gone", "holder"]);
  });

  it("costs a reader at the default the spare key and nothing else: their devices keep the notebook, and make a new one", async () => {
    const { account, device, holders } = await setUp({ spare: true });
    // The device still reads and writes.
    expect((await call("GET", "/rows?since=0", { token: device.token, env: KEY1_REMOVED })).status).toBe(200);
    // It sees its holder marked dead, makes a new one for the current key, and the dead one is replaced.
    const spare = await makeSpare(device.held, { token: device.token, env: KEY1_REMOVED });
    const { lists, kid } = await must("GET", "/account", { token: device.token, env: KEY1_REMOVED });
    await must("POST", "/holders", { token: device.token, env: KEY1_REMOVED, body: { lists, kid, holder: spare.wire } });
    expect(await holderRow(holders[0].id)).toBeNull();
    const phone = await handedTo(account, { env: KEY1_REMOVED });
    expect(ref.keyringText(phone.held)).toBe(ref.keyringText(device.held));
  });
});

describe("a record that can't be moved", () => {
  it("is counted as failed and left as it is, and the others are still moved", async () => {
    const bad = await setUp({ spare: true });
    const good = await setUp({ spare: true });
    // A record that no longer opens (a stored byte gone wrong).
    const row = await holderRow(bad.holders[0].id);
    const other = await holderRow(good.holders[0].id);
    await db.prepare("UPDATE holders SET record_enc = ? WHERE id = ?").bind(other.record_enc, row.id).run();
    const spoiled = await holderRow(row.id);

    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      let failed = 0;
      for (let i = 0; i < 50; i++) {
        const did = await run(KEY2_ON);
        failed = did.spare.failed;
        if (did.spare.moved === 0) break;
      }
      expect(failed).toBe(1);
      expect(await holderRow(row.id)).toEqual(spoiled);
      expect((await holderRow(other.id)).sk).toBe(2);
      // It still waits, so the count that says "the old secret may be removed" never reaches 0 over it.
      expect((await run(KEY2_ON)).spare).toMatchObject({ moved: 0, failed: 1, waiting: 1 });
      // Nothing about it is logged but the kind of failure.
      const logged = error.mock.calls.map((args) => args.join(" ")).join("\n");
      for (const secret of [row.id, row.account, row.record_ct]) expect(logged).not.toContain(secret);
    } finally {
      error.mockRestore();
      await db.prepare("DELETE FROM holders WHERE id = ?").bind(row.id).run();
    }
  });
});

describe("the run itself", () => {
  it("logs the spare key's work as four counts and nothing else", async () => {
    await setUp({ spare: true });
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    try {
      await worker.scheduled({ scheduledTime: Date.now(), cron: "17 * * * *" }, { ...env, ...KEY2_ON }, {});
      const line = JSON.parse(log.mock.calls.at(-1)[0]);
      expect(Object.keys(line.spare)).toEqual(["moved", "failed", "waiting", "dead"]);
      for (const value of Object.values(line.spare)) expect(Number.isInteger(value)).toBe(true);
      expect(line.spare.moved).toBeGreaterThanOrEqual(1);
    } finally {
      log.mockRestore();
    }
  });

  it("does not fail the rest of the hourly run when a service key can't be loaded", async () => {
    await setUp({ spare: true });
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      // Key 2 is the current one and its secret is not a key: the deployment's own fault.
      const did = await run({ ...KEY2_ON, SERVICE_KEY_2: "not a key" });
      expect(did.failed).toBeGreaterThanOrEqual(1);
      expect(did.spare).toBeUndefined();
      expect(did.swept).toBeDefined();
      expect(error.mock.calls.map((args) => args.join(" ")).join("\n")).toContain("SpareKeyFault");
    } finally {
      error.mockRestore();
    }
  });

  it("answers the same counts from moveSpareKeys, which is all the run adds", async () => {
    await setUp({ spare: true });
    const did = await moveSpareKeys({ ...env, ...KEY2_ON });
    expect(Object.keys(did)).toEqual(["moved", "failed", "waiting", "dead"]);
    expect(did.moved).toBeGreaterThanOrEqual(1);
  });
});
