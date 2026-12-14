// The service's holder (the spare key), in every request that carries a
// holder (STUDY-DESK-ENCRYPTION.md, "The service's interface": "The spare
// key," the first table).
//
// A device makes the holder with the reference the website ships; the service
// opens it with its own code and makes the four checks before it stores
// anything. test/spare.test.js holds that code to the vectors. This file
// holds the requests to the interface: what each takes, what each refuses and
// with which word, and that a refusal stores nothing.
import { describe, expect, it } from "vitest";
import { call } from "./call.js";
import {
  changeKey,
  handedTo,
  joinBySpare,
  keyChangeRequest,
  keyringFor,
  makeHolder,
  makeSpare,
  must,
  proofHashOf,
  ref,
  setUp,
  setupRequest,
} from "./notebook.js";
import {
  KEY1_LOST,
  KEY2_ON,
  NO_SERVICE_KEY,
  SERVICE_KEYS,
  db,
  moveAll,
} from "./spare-kit.js";

const b64 = ref.toBase64url;
const [KEY1, KEY2] = SERVICE_KEYS;
const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
/** Key 1's secret is lost and key 2 is the current one: a notebook's holder sealed to key 1 is dead, and can be replaced. */
const KEY1_DEAD_KEY2_ON = { ...KEY1_LOST, ...KEY2_ON };

/** A refusal as a client acts on it: the status, the word, and what it carries. Its `message` is for a person, and its `time` is the clock. */
const refusal = (res) => ({ status: res.status, ...res.body, time: undefined, message: undefined });
const notAllowed = (rule, extra = {}) => ({ status: 422, error: "not_allowed", rule, ...extra, time: undefined, message: undefined });
const holdersOf = async (device, env) => (await must("GET", "/holders", { token: device.token, env })).holders;
const accountOf = (device, env) => must("GET", "/account", { token: device.token, env });

describe("GET /account names the service's current key", () => {
  it("answers { sk, public } where the deployment holds one, to a session with no notebook too", async () => {
    const { device } = await setupRequest();
    expect((await accountOf(device)).serviceKey).toEqual({ sk: 1, public: KEY1.publicText });
    expect((await accountOf(device, KEY2_ON)).serviceKey).toEqual({ sk: 2, public: KEY2.publicText });
  });

  it("answers null where it holds none: no id, or no secret for the id", async () => {
    const { device } = await setupRequest();
    expect((await accountOf(device, NO_SERVICE_KEY)).serviceKey).toBeNull();
    expect((await accountOf(device, KEY1_LOST)).serviceKey).toBeNull();
    expect((await accountOf(device, { SERVICE_KEY_PUBLIC_1: undefined })).serviceKey).toBeNull();
  });
});

describe("POST /notebook with the service's holder: a notebook at the default", () => {
  it("sets up with the one holder, which by itself is “at least one holder”", async () => {
    const { device, holders, held } = await setUp({ spare: true });
    expect(holders).toHaveLength(1);
    const account = await accountOf(device);
    expect(account).toMatchObject({ notebook: held.notebook, kid: 1, lists: 1 });
    expect(account.session).toMatchObject({ open: true, device: device.id });
  });

  it("answers the holder in GET /holders by id, key, and dead alone: no record and no keyring", async () => {
    const { device, holders } = await setUp({ spare: true });
    expect(await holdersOf(device)).toEqual([{ id: holders[0].id, kind: "service", sk: 1, dead: false }]);
  });

  it("answers it in GET /devices with its card, which a device opens to learn its kind and its public key", async () => {
    const { device, holders, held } = await setUp({ spare: true });
    const lists = await must("GET", "/devices", { token: device.token });
    expect(lists.holders).toHaveLength(1);
    const [entry] = lists.holders;
    expect(Object.keys(entry).sort()).toEqual(["added", "by", "card", "dead", "id", "kind", "sk"]);
    expect(entry).toMatchObject({ id: holders[0].id, kind: "service", sk: 1, dead: false, by: device.id });
    expect(entry.added).toMatch(TIME);
    const card = await ref.openHolderCard({
      notebookKey: ref.keyOf(held, 1),
      kid: entry.card.kid,
      notebook: held.notebook,
      holderId: entry.id,
      nonce: ref.fromBase64url(entry.card.nonce),
      ct: ref.fromBase64url(entry.card.ct),
    });
    expect(card.card.kind).toBe("service");
    expect(b64(card.public)).toBe(b64(holders[0].key.public));
    // And the reference reads the list as a notebook at the default.
    const read = await ref.readHolderList({
      keyring: held,
      holders: lists.holders.map((h) => ({ id: h.id, dead: h.dead, card: { kid: h.card.kid, nonce: ref.fromBase64url(h.card.nonce), ct: ref.fromBase64url(h.card.ct) } })),
    });
    expect(read).toMatchObject({ spareKey: holders[0].id, endToEnd: false, replaceSpareKey: false });
  });

  it("stores the record as the device sealed it, under the key it names, and nothing the service opened", async () => {
    const { holders, held } = await setUp({ spare: true });
    const row = await db.prepare("SELECT * FROM holders WHERE id = ?").bind(holders[0].id).first();
    expect(row).toMatchObject({ kind: "service", sk: 1, record_enc: holders[0].wire.record.enc, record_ct: holders[0].wire.record.ct, record_nonce: "", credential: null });
    // The notebook's key is in no column of any table the service keeps for this account.
    const key = b64(ref.keyOf(held, 1));
    const everything = JSON.stringify(row) + JSON.stringify(await db.prepare("SELECT * FROM accounts WHERE notebook = ?").bind(held.notebook).first());
    expect(everything).not.toContain(key);
  });

  it("takes a service's holder beside a recovery code and a passkey", async () => {
    const made = await setupRequest({ passkey: true, recovery: true });
    const spare = await makeSpare(made.held, { token: made.device.token });
    made.body.holders.push(spare.wire);
    await must("POST", "/notebook", { token: made.device.token, body: made.body });
    expect((await holdersOf(made.device)).map((h) => h.kind).sort()).toEqual(["passkey", "recovery", "service"]);
  });

  it("refuses two service's holders by the rule one_service", async () => {
    const made = await setupRequest({ spare: true });
    made.body.holders.push((await makeSpare(made.held, { token: made.device.token })).wire);
    expect(refusal(await call("POST", "/notebook", { token: made.device.token, body: made.body }))).toEqual(notAllowed("one_service"));
    expect((await accountOf(made.device)).notebook).toBeNull();
  });

  describe("a holder the service can't take is refused whole, and nothing is stored", () => {
    /** A setup request whose service's holder was changed by `spoil(made, spare)`. */
    async function spoiled(spoil) {
      const made = await setupRequest({ spare: true });
      await spoil(made, made.holders[0]);
      made.body.holders = made.holders.map((h) => h.wire);
      const res = await call("POST", "/notebook", { token: made.device.token, body: made.body });
      // Nothing was stored: no notebook, no holder, and the session is not open.
      const account = await accountOf(made.device);
      expect([account.notebook, account.kid, account.session.open]).toEqual([null, 0, false]);
      expect(await holdersOf(made.device)).toEqual([]);
      return refusal(res);
    }

    it("service_key, with the current key, when the record is sealed to a key that isn't the current one", async () => {
      const got = await spoiled(async (made, spare) => {
        Object.assign(spare, await makeSpare(made.held, { serviceKey: { sk: 2, public: KEY2.public } }));
      });
      expect(got).toEqual(notAllowed("service_key", { serviceKey: { sk: 1, public: KEY1.publicText } }));
    });

    it("service_key when it names the current key's id and was sealed to another key: the id is what is read first", async () => {
      // Sealed to key 2, and saying sk 1: the id passes, and the seal doesn't open under key 1.
      const got = await spoiled(async (made, spare) => {
        const other = await makeSpare(made.held, { serviceKey: { sk: 2, public: KEY2.public } });
        spare.wire = { ...other.wire, sk: 1 };
      });
      expect(got).toEqual(notAllowed("service_holder", { check: 1 }));
    });

    it("service_holder, check 1, when the record doesn't open", async () => {
      const got = await spoiled(async (made, spare) => {
        spare.wire = { ...spare.wire, record: { ...spare.wire.record, enc: spare.wire.keyring.enc } };
      });
      expect(got).toEqual(notAllowed("service_holder", { check: 1 }));
    });

    it("service_holder, check 2, when the record is another notebook's", async () => {
      const got = await spoiled(async (made, spare) => {
        const elsewhere = { ...made.held, notebook: ref.newId() };
        Object.assign(spare, await makeSpare(elsewhere, { token: made.device.token }));
      });
      expect(got).toEqual(notAllowed("service_holder", { check: 2 }));
    });

    it("service_holder, check 2, when the record says it is another holder's", async () => {
      const got = await spoiled(async (made, spare) => {
        spare.wire = { ...spare.wire, id: ref.newId() };
      });
      expect(got).toEqual(notAllowed("service_holder", { check: 2 }));
    });

    it("service_holder, check 3, when the keyring sealed to it isn't current at kid 1", async () => {
      const got = await spoiled(async (made, spare) => {
        const later = ref.nextKeyring(made.held, ref.randomBytes(32));
        spare.wire = { ...spare.wire, keyring: await keyringFor(spare.key.public, later) };
      });
      expect(got).toEqual(notAllowed("service_holder", { check: 3 }));
    });

    it("service_holder, check 3, when the keyring is sealed to some other key", async () => {
      const got = await spoiled(async (made, spare) => {
        spare.wire = { ...spare.wire, keyring: await keyringFor((await ref.generateKeyPair()).public, made.held) };
      });
      expect(got).toEqual(notAllowed("service_holder", { check: 3 }));
    });

    it("service_holder, check 4, when the request's proofHash isn't the key's", async () => {
      const got = await spoiled(async (made) => {
        made.body.proofHash = b64(ref.randomBytes(32));
      });
      expect(got).toEqual(notAllowed("service_holder", { check: 4 }));
    });

    it("service_key, with null, where the deployment holds no service key", async () => {
      const made = await setupRequest({ spare: true });
      const res = await call("POST", "/notebook", { token: made.device.token, body: made.body, env: NO_SERVICE_KEY });
      expect(refusal(res)).toEqual(notAllowed("service_key", { serviceKey: null }));
      expect((await accountOf(made.device)).notebook).toBeNull();
    });

    it("says nothing in a refusal of what the service opened", async () => {
      const made = await setupRequest({ spare: true });
      made.body.proofHash = b64(ref.randomBytes(32));
      const res = await call("POST", "/notebook", { token: made.device.token, body: made.body });
      expect(Object.keys(res.body).sort()).toEqual(["check", "error", "message", "rule", "time"]);
      expect(JSON.stringify(res.body)).not.toContain(b64(ref.keyOf(made.held, 1)));
    });
  });

  describe("how a service's holder is spelled", () => {
    const bad = async (change, field) => {
      const made = await setupRequest({ spare: true });
      made.body.holders = [change(made.body.holders[0])];
      const res = await call("POST", "/notebook", { token: made.device.token, body: made.body });
      expect(refusal(res), field).toEqual({ status: 400, error: "bad_request", field, time: undefined, message: undefined });
    };

    it("needs sk, a whole number of 1 or more", async () => {
      for (const sk of [undefined, null, 0, -1, 1.5, "1", true]) await bad((h) => ({ ...h, sk }), "holders[0].sk");
    });

    it("takes no credential", async () => {
      await bad((h) => ({ ...h, credential: b64(ref.randomBytes(16)) }), "holders[0].credential");
    });

    it("needs a record that is HPKE's { enc, ct }: 65 bytes, and 17 to 4,096", async () => {
      await bad((h) => ({ ...h, record: { nonce: b64(ref.randomBytes(12)), ct: h.record.ct } }), "holders[0].record.enc");
      await bad((h) => ({ ...h, record: { ...h.record, enc: b64(ref.randomBytes(64)) } }), "holders[0].record.enc");
      await bad((h) => ({ ...h, record: { ...h.record, ct: b64(ref.randomBytes(16)) } }), "holders[0].record.ct");
      await bad((h) => ({ ...h, record: { ...h.record, ct: b64(ref.randomBytes(4097)) } }), "holders[0].record.ct");
      await bad((h) => ({ ...h, record: undefined }), "holders[0].record");
    });

    it("refuses sk on a holder of another kind", async () => {
      const made = await setupRequest();
      made.body.holders[0] = { ...made.body.holders[0], sk: 1 };
      const res = await call("POST", "/notebook", { token: made.device.token, body: made.body });
      expect(refusal(res)).toEqual({ status: 400, error: "bad_request", field: "holders[0].sk", time: undefined, message: undefined });
    });

    it("refuses an enc that is 65 bytes and not a point, as a seal that doesn't open (check 1)", async () => {
      const made = await setupRequest({ spare: true });
      const enc = new Uint8Array(65).fill(7);
      enc[0] = 4;
      made.body.holders[0] = { ...made.body.holders[0], record: { ...made.body.holders[0].record, enc: b64(enc) } };
      expect(refusal(await call("POST", "/notebook", { token: made.device.token, body: made.body }))).toEqual(notAllowed("service_holder", { check: 1 }));
    });
  });
});

describe("POST /holders with kind service: “End-to-end encryption” is turned off", () => {
  /** The body that adds a service's holder to the notebook `device` has open. */
  async function adding(device, options = {}) {
    const spare = await makeSpare(device.held, { token: device.token, ...options });
    const { lists, kid } = await accountOf(device, options.env);
    return { spare, body: { lists, kid, holder: spare.wire } };
  }

  it("adds the holder without a change of key, and a new device is then handed the key", async () => {
    const { account, device } = await setUp();
    const before = await accountOf(device);
    const { spare, body } = await adding(device);
    expect(await must("POST", "/holders", { token: device.token, body })).toMatchObject({ lists: before.lists + 1 });
    expect((await accountOf(device)).kid).toBe(before.kid);
    expect((await holdersOf(device)).find((h) => h.kind === "service")).toEqual({ id: spare.id, kind: "service", sk: 1, dead: false });
    const phone = await joinBySpare(account);
    expect(ref.keyringText(phone.held)).toBe(ref.keyringText(device.held));
  });

  it("checks it against the hash the service holds and the current kid, after a change of key too", async () => {
    const { device } = await setUp();
    await changeKey(device);
    const { body } = await adding(device);
    await must("POST", "/holders", { token: device.token, body });
    // A holder made for the key before the change is refused at check 3: its keyring isn't current.
    const { device: other } = await setUp();
    const old = { ...other.held };
    await changeKey(other);
    const stale = await makeSpare(old, { token: other.token });
    const { lists, kid } = await accountOf(other);
    const res = await call("POST", "/holders", { token: other.token, body: { lists, kid, holder: stale.wire } });
    expect(refusal(res)).toEqual(notAllowed("service_holder", { check: 3 }));
    expect((await holdersOf(other)).some((h) => h.kind === "service")).toBe(false);
  });

  it("refuses a holder whose key is not the one the service has the hash of (check 4)", async () => {
    const { device } = await setUp();
    const wrong = ref.firstKeyring(device.held.notebook, ref.randomBytes(32));
    const spare = await makeSpare(wrong, { token: device.token });
    const { lists, kid } = await accountOf(device);
    const res = await call("POST", "/holders", { token: device.token, body: { lists, kid, holder: spare.wire } });
    expect(refusal(res)).toEqual(notAllowed("service_holder", { check: 4 }));
    expect((await accountOf(device)).lists).toBe(lists);
  });

  it("refuses exists, what: service, where the notebook has one that isn't dead", async () => {
    const { device } = await setUp({ spare: true });
    const { body } = await adding(device);
    const res = await call("POST", "/holders", { token: device.token, body });
    expect(refusal(res)).toEqual({ status: 409, error: "exists", what: "service", time: undefined, message: undefined });
    expect(await holdersOf(device)).toHaveLength(1);
  });

  it("refuses service_key where the holder is sealed to a key that isn't current, with the current one", async () => {
    const { device } = await setUp();
    const { body } = await adding(device, { serviceKey: { sk: 2, public: KEY2.public } });
    const res = await call("POST", "/holders", { token: device.token, body });
    expect(refusal(res)).toEqual(notAllowed("service_key", { serviceKey: { sk: 1, public: KEY1.publicText } }));
  });

  it("replaces a dead holder by the new one in the same step", async () => {
    const { account, device, holders } = await setUp({ spare: true });
    // Key 1's secret is lost: the holder is dead, and says so wherever it is answered.
    expect(await holdersOf(device, KEY1_DEAD_KEY2_ON)).toEqual([{ id: holders[0].id, kind: "service", sk: 1, dead: true }]);
    expect((await must("GET", "/devices", { token: device.token, env: KEY1_DEAD_KEY2_ON })).holders[0]).toMatchObject({ sk: 1, dead: true });
    const before = await accountOf(device, KEY1_DEAD_KEY2_ON);
    expect(before.serviceKey).toEqual({ sk: 2, public: KEY2.publicText });

    const { spare, body } = await adding(device, { env: KEY1_DEAD_KEY2_ON });
    expect(spare.sk).toBe(2);
    expect(await must("POST", "/holders", { token: device.token, body, env: KEY1_DEAD_KEY2_ON })).toEqual({ time: expect.any(String), lists: before.lists + 1 });
    expect(await holdersOf(device, KEY1_DEAD_KEY2_ON)).toEqual([{ id: spare.id, kind: "service", sk: 2, dead: false }]);
    // And the notebook is at the default again: a new device is handed the key.
    const phone = await handedTo(account, { env: KEY1_DEAD_KEY2_ON });
    expect(ref.keyringText(phone.held)).toBe(ref.keyringText(device.held));
  });

  it("counts a dead holder as one it replaces, not as room taken", async () => {
    const { device } = await setUp({ spare: true });
    const { body } = await adding(device, { env: KEY1_DEAD_KEY2_ON });
    await must("POST", "/holders", { token: device.token, body, env: KEY1_DEAD_KEY2_ON });
    expect(await db.prepare("SELECT COUNT(*) AS n FROM holders WHERE account = (SELECT account FROM devices WHERE id = ?)").bind(device.id).first()).toEqual({ n: 1 });
  });
});

describe("POST /notebook/key and the service's holder", () => {
  it("keeps the spare key through a change of key: the service checks the new keyring sealed to it", async () => {
    const { account, device } = await setUp({ spare: true });
    const { answer } = await changeKey(device);
    expect(answer.kid).toBe(2);
    // The spare key opens the new key: a new device is handed a keyring current at kid 2, with both keys.
    const phone = await handedTo(account);
    expect(phone.held.current).toBe(2);
    expect(ref.keyringText(phone.held)).toBe(ref.keyringText(device.held));
  });

  describe("a change of key that would leave the spare key unable to open the new key is refused whole", () => {
    async function spoiled(spoil) {
      const { device, holders } = await setUp({ spare: true });
      const change = await keyChangeRequest(device);
      await spoil(change, holders[0]);
      const res = await call("POST", "/notebook/key", { token: device.token, body: change.body });
      const account = await accountOf(device);
      expect([account.kid, account.session.open]).toEqual([1, true]);
      return refusal(res);
    }

    it("check 3 when the new keyring isn't sealed to the holder's key", async () => {
      const got = await spoiled(async (change) => {
        change.body.holders[0].keyring = await keyringFor((await ref.generateKeyPair()).public, change.held);
      });
      expect(got).toEqual(notAllowed("service_holder", { check: 3 }));
    });

    it("check 3 when the keyring sealed to it is the old one, current at the old kid", async () => {
      const got = await spoiled(async (change, spare) => {
        change.body.holders[0].keyring = spare.wire.keyring;
      });
      expect(got).toEqual(notAllowed("service_holder", { check: 3 }));
    });

    it("check 4 when the request's proofHash isn't the new key's", async () => {
      const got = await spoiled(async (change) => {
        change.body.proofHash = b64(ref.randomBytes(32));
      });
      expect(got).toEqual(notAllowed("service_holder", { check: 4 }));
    });

    it("check 4 when the keyring holds a new key and the proof's hash is another's", async () => {
      const got = await spoiled(async (change, spare) => {
        const other = ref.nextKeyring({ ...change.held, current: 1, keys: change.held.keys.filter((k) => k.kid === 1) }, ref.randomBytes(32));
        change.body.holders[0].keyring = await keyringFor(spare.key.public, other);
      });
      expect(got).toEqual(notAllowed("service_holder", { check: 4 }));
    });
  });

  it("turns the option on by naming the service's holder in removeHolders: the service is never sealed the new key", async () => {
    const { account, device, holders } = await setUp({ spare: true });
    const { added } = await changeKey(device, { removeHolders: [holders[0].id], add: ["recovery"] });
    expect(await holdersOf(device)).toEqual([expect.objectContaining({ id: added[0].id, kind: "recovery" })]);
    expect(await db.prepare("SELECT COUNT(*) AS n FROM holders WHERE kind = 'service' AND id = ?").bind(holders[0].id).first()).toEqual({ n: 0 });
    // No spare key: a new device that asks is told so.
    const phone = await setupRequest({ account });
    const res = await call("POST", "/keyring/service", { token: phone.device.token, body: { device: phone.device.id, public: b64(phone.device.key.public), platform: "web" } });
    expect(refusal(res)).toEqual({ status: 410, error: "gone", what: "holder", time: undefined, message: undefined });
  });

  it("still needs a holder afterward: removing the only one, the service's, is holder_needed", async () => {
    const { device, holders } = await setUp({ spare: true });
    const change = await keyChangeRequest(device, { removeHolders: [holders[0].id] });
    expect(refusal(await call("POST", "/notebook/key", { token: device.token, body: change.body }))).toEqual(notAllowed("holder_needed"));
  });

  it("takes a new service's holder in newHolders, checked as at setup against the next kid and the new hash", async () => {
    const { account, device } = await setUp();
    const { added } = await changeKey(device, { add: ["service"] });
    expect((await holdersOf(device)).find((h) => h.kind === "service")).toEqual({ id: added[0].id, kind: "service", sk: 1, dead: false });
    const phone = await handedTo(account);
    expect(phone.held.current).toBe(2);

    // One made for the key before the change is refused at check 3, and the key doesn't change.
    const { device: other } = await setUp();
    const change = await keyChangeRequest(other);
    change.body.newHolders.push((await makeSpare(other.held, { token: other.token })).wire);
    expect(refusal(await call("POST", "/notebook/key", { token: other.token, body: change.body }))).toEqual(notAllowed("service_holder", { check: 3 }));
    expect((await accountOf(other)).kid).toBe(1);
  });

  it("allows at most one: keeping one and adding another is one_service", async () => {
    const { device } = await setUp({ spare: true });
    const change = await keyChangeRequest(device, { add: ["service"] });
    expect(refusal(await call("POST", "/notebook/key", { token: device.token, body: change.body }))).toEqual(notAllowed("one_service"));
  });

  it("replaces the spare key in one request: the old one removed, a new one added", async () => {
    const { account, device, holders } = await setUp({ spare: true });
    const { added } = await changeKey(device, { removeHolders: [holders[0].id], add: ["service"] });
    expect(await holdersOf(device)).toEqual([{ id: added[0].id, kind: "service", sk: 1, dead: false }]);
    expect((await handedTo(account)).held.current).toBe(2);
  });

  it("refuses a new one sealed to a key that isn't current, with the current key", async () => {
    const { device } = await setUp();
    const change = await keyChangeRequest(device);
    change.body.newHolders.push((await makeSpare(change.held, { serviceKey: { sk: 2, public: KEY2.public } })).wire);
    const res = await call("POST", "/notebook/key", { token: device.token, body: change.body });
    expect(refusal(res)).toEqual(notAllowed("service_key", { serviceKey: { sk: 1, public: KEY1.publicText } }));
  });

  it("stores a kept holder that is dead unchecked, since the service can't open its record", async () => {
    const { device, holders } = await setUp({ spare: true });
    const change = await keyChangeRequest(device, { env: KEY1_LOST });
    // Sealed to some other key: a live holder would be refused at check 3.
    change.body.holders[0].keyring = await keyringFor((await ref.generateKeyPair()).public, change.held);
    expect(await must("POST", "/notebook/key", { token: device.token, body: change.body, env: KEY1_LOST })).toMatchObject({ kid: 2 });
    // The same request, where the holder is alive, is refused.
    const { device: other } = await setUp({ spare: true });
    const same = await keyChangeRequest(other);
    same.body.holders[0].keyring = await keyringFor((await ref.generateKeyPair()).public, same.held);
    expect(refusal(await call("POST", "/notebook/key", { token: other.token, body: same.body }))).toEqual(notAllowed("service_holder", { check: 3 }));
    expect(holders).toHaveLength(1);
  });

  it("counts a dead holder as a holder: a change of key that keeps only it is allowed", async () => {
    const { device } = await setUp({ spare: true });
    const { answer } = await changeKey(device, { env: KEY1_LOST });
    expect(answer.kid).toBe(2);
    expect(await holdersOf(device, KEY1_LOST)).toEqual([expect.objectContaining({ kind: "service", dead: true })]);
  });

  it("checks a kept holder against the record the service stored, whatever key it has since been moved to", async () => {
    // The record is moved to key 2 by the service itself (test/spare-moves.test.js); the device
    // sends the same change of key it would have sent, and it is checked under key 2.
    const { account, device, holders } = await setUp({ spare: true });
    await moveAll(KEY2_ON);
    expect((await holdersOf(device, KEY2_ON))[0]).toEqual({ id: holders[0].id, kind: "service", sk: 2, dead: false });
    await changeKey(device, { env: KEY2_ON });
    expect((await handedTo(account, { env: KEY2_ON })).held.current).toBe(2);
  });
});

describe("a recovery code or a passkey beside the spare key", () => {
  it("opens the notebook as before: GET /holders still carries their records and keyrings", async () => {
    const made = await setupRequest({ recovery: true });
    made.body.holders.push((await makeSpare(made.held, { token: made.device.token })).wire);
    await must("POST", "/notebook", { token: made.device.token, body: made.body });
    const holders = await holdersOf(made.device);
    const recovery = holders.find((h) => h.kind === "recovery");
    expect(Object.keys(recovery).sort()).toEqual(["id", "keyring", "kind", "record"]);
    expect(Object.keys(recovery.record).sort()).toEqual(["ct", "nonce"]);
    const service = holders.find((h) => h.kind === "service");
    expect(Object.keys(service).sort()).toEqual(["dead", "id", "kind", "sk"]);
  });

  it("is unchanged where a notebook has no service's holder: no sk and no dead on any holder", async () => {
    const { device } = await setUp({ passkey: true, recovery: true });
    for (const holder of await holdersOf(device)) {
      expect(holder).not.toHaveProperty("sk");
      expect(holder).not.toHaveProperty("dead");
    }
    for (const holder of (await must("GET", "/devices", { token: device.token })).holders) {
      expect(holder).not.toHaveProperty("sk");
      expect(holder).not.toHaveProperty("dead");
    }
    // And the stored rows carry neither.
    const rows = await db.prepare("SELECT sk, record_enc FROM holders WHERE account = (SELECT account FROM devices WHERE id = ?)").bind(device.id).all();
    for (const row of rows.results) expect(row).toEqual({ sk: null, record_enc: null });
    expect(await makeHolder(device.held, "recovery")).toBeTruthy();
    expect(await proofHashOf(device.held)).toBeTruthy();
  });
});
