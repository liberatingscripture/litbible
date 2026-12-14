// The service's own code for the spare key (src/spare.js), held to the test
// vectors and to the reference the website ships.
//
// The service imports nothing outside its package, so the HPKE, the four
// checks, and the move to a new service key are written again there. These
// tests are what keeps the two from drifting: every case of the vectors'
// `serviceHolder` group runs through the service's code and must refuse with
// the vectors' word at the vectors' check; the move must give the vectors'
// bytes; and what the reference seals with keys made at random, the service
// opens, and the other way round.
import { describe, expect, it } from "vitest";
import {
  Failed,
  SpareKeyFault,
  currentServiceKey,
  holdsServiceKey,
  isPointText,
  loadServiceKey,
  moveRecord,
  needSpareKey,
  openSpareKey,
  sealKeyringTo,
} from "../src/spare.js";
import { Refusal } from "../src/http.js";
import vectorsText from "../../../test/fixtures/notebook-crypto-vectors.json?raw";
import { ref } from "./notebook.js";
import { SERVICE_KEYS } from "./spare-kit.js";

const vectors = JSON.parse(vectorsText);
const hex = ref.fromHex;
const b64 = ref.toBase64url;
/** A byte string as the vectors write it (hex), as the service stores and carries it (base64url). */
const wire = (text) => b64(hex(text));
const sealed = ({ enc, ciphertext }) => ({ enc: wire(enc), ct: wire(ciphertext) });

/** A deployment's bindings that hold the given key pairs ({ sk, d, public } in hex, as the vectors write them). */
const envWith = (...keys) => Object.fromEntries(keys.flatMap((k) => [[`SERVICE_KEY_${k.sk}`, wire(k.d)], [`SERVICE_KEY_PUBLIC_${k.sk}`, wire(k.public)]]));
const loaded = (key) => loadServiceKey(envWith(key), key.sk);

/** What a refused check threw, as the vectors write a refusal. */
async function refusalOf(promise) {
  try {
    await promise;
  } catch (error) {
    if (error instanceof Failed) return { refused: error.why, check: error.check };
    throw error;
  }
  return null;
}

const run = async (given) =>
  openSpareKey({
    serviceKey: await loaded(given.serviceKey),
    id: given.holder.id,
    notebook: given.notebook,
    kid: given.kid,
    proofHash: wire(given.proofHash),
    record: sealed(given.holder.record),
    keyring: sealed(given.holder.keyring),
  });

describe("the service's four checks, against the vectors' serviceHolder cases", () => {
  const cases = vectors.serviceHolder.cases;
  it("has the cases to run: ones that pass, and a refusal at each of the four checks", () => {
    expect(cases.length).toBeGreaterThanOrEqual(30);
    expect(new Set(cases.map((c) => c.expected.check ?? 0))).toEqual(new Set([0, 1, 2, 3, 4]));
  });

  for (const [i, c] of cases.entries()) {
    if (c.expected.refused) {
      it(`refuses case ${i} as ${c.expected.refused} at check ${c.expected.check}: ${c.why}`, async () => {
        expect(await refusalOf(run(c.given))).toEqual({ refused: c.expected.refused, check: c.expected.check });
      });
    } else {
      it(`passes case ${i} and arrives at the vectors' keyring, byte for byte: ${c.why}`, async () => {
        const { keyring } = await run(c.given);
        // The keyring's own bytes, as the device sealed them: what a hand-over seals again.
        const text = new TextDecoder().decode(keyring);
        if (c.expected.keyringText) expect(text).toBe(c.expected.keyringText);
        const read = ref.parseKeyring(text);
        expect(read.notebook).toBe(c.expected.keyring.notebook);
        expect(read.current).toBe(c.expected.keyring.current);
        expect(read.keys.map((k) => ({ kid: k.kid, key: ref.toHex(k.key) }))).toEqual(c.expected.keyring.keys);
      });
    }
  }

  it("agrees with the reference on every case: the same word and the same check, or the same pass", async () => {
    for (const c of cases) {
      const theirs = await ref
        .openServiceHolder({
          serviceKey: { sk: c.given.serviceKey.sk, d: hex(c.given.serviceKey.d), public: hex(c.given.serviceKey.public) },
          id: c.given.holder.id,
          notebook: c.given.notebook,
          kid: c.given.kid,
          proofHash: hex(c.given.proofHash),
          sealed: { enc: hex(c.given.holder.record.enc), ct: hex(c.given.holder.record.ciphertext) },
          keyring: { enc: hex(c.given.holder.keyring.enc), ct: hex(c.given.holder.keyring.ciphertext) },
        })
        .then(
          () => null,
          (e) => ({ refused: e.why, check: e.check }),
        );
      expect(await refusalOf(run(c.given)), c.why).toEqual(theirs);
    }
  });
});

describe("moving a record to a new service key, against the vectors' move cases", () => {
  const cases = vectors.serviceHolder.move.cases;
  it("has cases to run", () => expect(cases.length).toBeGreaterThanOrEqual(2));

  for (const [i, c] of cases.entries()) {
    it(`gives the vectors' text and, with the vectors' sender key, the vectors' sealed bytes (case ${i}): ${c.why}`, async () => {
      const g = c.given;
      const moved = await moveRecord({
        from: await loaded(g.from),
        to: await loaded(g.to),
        id: g.id,
        notebook: g.notebook,
        record: sealed(g.record),
        ephemeral: { d: hex(g.ephemeral.d), public: hex(g.ephemeral.public) },
      });
      expect(moved.sk).toBe(c.expected.sk);
      // Only the digits of the outermost `sk` changed: every other byte is the device's own.
      expect(moved.text).toBe(c.expected.plaintext);
      expect(moved.text).not.toBe(g.plaintext);
      expect({ enc: moved.enc, ct: moved.ct }).toEqual(sealed(c.expected.record));

      // Under the new key the moved record passes the four checks, with the keyring untouched...
      const then = c.expected.then;
      const { keyring } = await run({ ...then.given, holder: { ...then.given.holder, record: { enc: ref.toHex(ref.fromBase64url(moved.enc)), ciphertext: ref.toHex(ref.fromBase64url(moved.ct)) } } });
      expect(ref.parseKeyring(new TextDecoder().decode(keyring)).current).toBe(then.keyring.current);
      // ...and under the old one it no longer opens.
      expect(await refusalOf(run({ ...then.given, serviceKey: g.from }))).toEqual(c.expected.underTheOldKey ?? { refused: "seal", check: 1 });
    });
  }

  it("seals with a fresh sender key each time when none is fixed, and the reference opens the result", async () => {
    const g = cases[0].given;
    const args = { from: await loaded(g.from), to: await loaded(g.to), id: g.id, notebook: g.notebook, record: sealed(g.record) };
    const one = await moveRecord(args);
    const two = await moveRecord(args);
    expect(one.enc).not.toBe(two.enc);
    expect(one.text).toBe(two.text);
    const opened = await ref.hpkeOpen({
      recipient: { d: hex(g.to.d), public: hex(g.to.public) },
      enc: ref.fromBase64url(one.enc),
      info: ref.LABELS.service,
      ct: ref.fromBase64url(one.ct),
    });
    expect(new TextDecoder().decode(opened)).toBe(cases[0].expected.plaintext);
  });

  it("refuses to move a record that doesn't open under the old key, or isn't the holder's it is stored as", async () => {
    const g = cases[0].given;
    const args = { from: await loaded(g.from), to: await loaded(g.to), id: g.id, notebook: g.notebook, record: sealed(g.record) };
    expect(await refusalOf(moveRecord({ ...args, from: await loaded(g.to) }))).toMatchObject({ refused: "seal" });
    expect(await refusalOf(moveRecord({ ...args, id: crypto.randomUUID() }))).toMatchObject({ refused: "record" });
    expect(await refusalOf(moveRecord({ ...args, notebook: crypto.randomUUID() }))).toMatchObject({ refused: "notebook" });
  });
});

describe("what the reference seals, the service opens, with keys made at random", () => {
  /** A notebook at the default, made by the reference: a service key, a keyring, and the holder a device would send. */
  async function made({ kids = 1 } = {}) {
    const service = { sk: 1, ...(await ref.generateKeyPair()) };
    let held = ref.firstKeyring(ref.newId(), ref.randomBytes(32));
    for (let i = 1; i < kids; i++) held = ref.nextKeyring(held, ref.randomBytes(32));
    const id = ref.newId();
    const pair = await ref.generateKeyPair();
    const record = ref.holderRecord({ notebook: held.notebook, kind: "service", id, sk: 1, d: pair.d, public: pair.public, anchor: { kid: held.current, key: ref.keyOf(held, held.current) } });
    const rec = await ref.sealServiceHolderRecord({ serviceKey: service, record });
    const ring = await ref.sealKeyring({ keyring: held, recipientPublic: pair.public });
    const env = { SERVICE_KEY_1: b64(service.d), SERVICE_KEY_PUBLIC_1: b64(service.public), SERVICE_KEY_CURRENT: "1" };
    return {
      env,
      held,
      holder: { id, sk: 1, record: { enc: b64(rec.enc), ct: b64(rec.ct) }, keyring: { enc: b64(ring.enc), ct: b64(ring.ct) } },
      proofHash: b64(await ref.keyProofHash(await ref.keyProof(ref.keyOf(held, held.current)))),
    };
  }

  it("opens a holder the reference made, and hands back the keyring's bytes exactly as the device sealed them", async () => {
    for (const kids of [1, 3]) {
      const m = await made({ kids });
      const { keyring } = await openSpareKey({
        serviceKey: await loadServiceKey(m.env, 1),
        id: m.holder.id,
        notebook: m.held.notebook,
        kid: m.held.current,
        proofHash: m.proofHash,
        record: m.holder.record,
        keyring: m.holder.keyring,
      });
      expect(new TextDecoder().decode(keyring)).toBe(ref.keyringText(m.held));
    }
  });

  it("seals a keyring to a device's key so that the reference opens it there, and nowhere else", async () => {
    const m = await made({ kids: 2 });
    const device = await ref.generateKeyPair();
    const bytes = ref.utf8(ref.keyringText(m.held));
    const one = await sealKeyringTo(b64(device.public), bytes);
    const two = await sealKeyringTo(b64(device.public), bytes);
    // A fresh sender key for each seal: no two answers are alike.
    expect(one.enc).not.toBe(two.enc);
    const opened = await ref.openKeyring({ recipient: device, enc: ref.fromBase64url(one.enc), ct: ref.fromBase64url(one.ct) });
    expect(ref.keyringText(opened)).toBe(ref.keyringText(m.held));
    const other = await ref.generateKeyPair();
    await expect(ref.openKeyring({ recipient: other, enc: ref.fromBase64url(one.enc), ct: ref.fromBase64url(one.ct) })).rejects.toMatchObject({ why: "seal" });
  });

  it("refuses, for a request, by the rules a client acts on: service_key with the current key, service_holder with the check", async () => {
    const m = await made();
    const args = { holder: m.holder, notebook: m.held.notebook, kid: 1, proofHash: m.proofHash, sent: true };
    await expect(needSpareKey(m.env, args)).resolves.toBeUndefined();

    const refused = (promise) => promise.then(() => null, (e) => (e instanceof Refusal ? { status: e.status, code: e.code, ...e.extra } : Promise.reject(e)));
    // Sealed to a key that isn't the current one: the body carries the current key, to seal again.
    expect(await refused(needSpareKey(m.env, { ...args, holder: { ...m.holder, sk: 2 } }))).toEqual({
      status: 422,
      code: "not_allowed",
      rule: "service_key",
      serviceKey: { sk: 1, public: m.env.SERVICE_KEY_PUBLIC_1 },
    });
    // No service key at all: the same rule, and `serviceKey` is null.
    expect(await refused(needSpareKey({}, args))).toEqual({ status: 422, code: "not_allowed", rule: "service_key", serviceKey: null });
    // A check that fails: its number, and nothing else about why.
    expect(await refused(needSpareKey(m.env, { ...args, kid: 2 }))).toEqual({ status: 422, code: "not_allowed", rule: "service_holder", check: 3 });
    expect(await refused(needSpareKey(m.env, { ...args, proofHash: b64(ref.randomBytes(32)) }))).toEqual({ status: 422, code: "not_allowed", rule: "service_holder", check: 4 });
    expect(await refused(needSpareKey(m.env, { ...args, notebook: ref.newId() }))).toEqual({ status: 422, code: "not_allowed", rule: "service_holder", check: 2 });
    expect(await refused(needSpareKey(m.env, { ...args, holder: { ...m.holder, record: { ...m.holder.record, enc: m.holder.keyring.enc } } }))).toEqual({
      status: 422,
      code: "not_allowed",
      rule: "service_holder",
      check: 1,
    });
  });
});

describe("the service key, from the deployment's configuration", () => {
  const [k1, k2] = SERVICE_KEYS;
  const whole = { SERVICE_KEY_CURRENT: "1", SERVICE_KEY_1: k1.secret, SERVICE_KEY_PUBLIC_1: k1.publicText };

  it("names the current key and its public half, as GET /account answers them", () => {
    expect(currentServiceKey(whole)).toEqual({ sk: 1, public: k1.publicText });
    expect(currentServiceKey({ ...whole, SERVICE_KEY_CURRENT: "2", SERVICE_KEY_2: k2.secret, SERVICE_KEY_PUBLIC_2: k2.publicText })).toEqual({ sk: 2, public: k2.publicText });
  });

  it("names none where the deployment has no whole key: no id, no secret, or no public half that is a point", () => {
    expect(currentServiceKey({})).toBeNull();
    for (const [what, change] of [
      ["no id", { SERVICE_KEY_CURRENT: undefined }],
      ["an id that isn't a whole number of 1 or more", { SERVICE_KEY_CURRENT: "0" }],
      ["an id written another way", { SERVICE_KEY_CURRENT: "01" }],
      ["an id that is a word", { SERVICE_KEY_CURRENT: "one" }],
      ["an id with no key behind it", { SERVICE_KEY_CURRENT: "2" }],
      ["no secret", { SERVICE_KEY_1: undefined }],
      ["an empty secret", { SERVICE_KEY_1: "" }],
      ["no public half", { SERVICE_KEY_PUBLIC_1: undefined }],
      ["a public half off the curve", { SERVICE_KEY_PUBLIC_1: k1.publicText.slice(0, -2) + "AA" }],
      ["a public half of the wrong length", { SERVICE_KEY_PUBLIC_1: k1.publicText.slice(0, 43) }],
      ["the private half where the public belongs", { SERVICE_KEY_PUBLIC_1: k1.secret }],
    ]) {
      expect(currentServiceKey({ ...whole, ...change }), what).toBeNull();
    }
  });

  it("holds a key exactly where a secret is set for it", () => {
    expect(holdsServiceKey(whole, 1)).toBe(true);
    expect(holdsServiceKey(whole, 2)).toBe(false);
    expect(holdsServiceKey({ ...whole, SERVICE_KEY_1: "" }, 1)).toBe(false);
    for (const sk of [0, -1, 1.5, "1", null, undefined]) expect(holdsServiceKey(whole, sk), String(sk)).toBe(false);
  });

  it("loads a key it holds, and answers null for one it doesn't (its holders are dead)", async () => {
    const key = await loadServiceKey(whole, 1);
    expect(key.sk).toBe(1);
    expect(b64(key.public)).toBe(k1.publicText);
    // The private half can't be read back out of what is loaded.
    expect(key.key.extractable).toBe(false);
    expect(JSON.stringify(key)).not.toContain(k1.secret);
    expect(await loadServiceKey(whole, 2)).toBeNull();
  });

  it("fails as the deployment's own fault, never a reader's, where a secret that is set can't be used", async () => {
    for (const [what, change] of [
      ["a secret that isn't base64url", { SERVICE_KEY_1: "not a key!" }],
      ["a secret of the wrong length", { SERVICE_KEY_1: k1.secret.slice(0, 40) }],
      ["a secret of zero", { SERVICE_KEY_1: b64(new Uint8Array(32)) }],
      ["a secret at the curve's order", { SERVICE_KEY_1: b64(ref.fromHex("ffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551")) }],
      ["no public half", { SERVICE_KEY_PUBLIC_1: undefined }],
      ["a public half off the curve", { SERVICE_KEY_PUBLIC_1: k1.publicText.slice(0, -2) + "AA" }],
      ["another key's public half", { SERVICE_KEY_PUBLIC_1: k2.publicText }],
      ["another key's secret", { SERVICE_KEY_1: k2.secret }],
    ]) {
      await expect(loadServiceKey({ ...whole, ...change }, 1), what).rejects.toBeInstanceOf(SpareKeyFault);
    }
  });

  it("says nothing of a key in a fault's words", async () => {
    const error = await loadServiceKey({ ...whole, SERVICE_KEY_1: k2.secret }, 1).catch((e) => e);
    expect(error.name).toBe("SpareKeyFault");
    for (const secret of [k1.secret, k2.secret, k1.publicText]) expect(String(error.message)).not.toContain(secret);
  });

  it("takes a device's public key only as 65 bytes of base64url that are a point on the curve", () => {
    expect(isPointText(k1.publicText)).toBe(true);
    // The vectors' own points, good and bad: every one the reference refuses, the service refuses.
    expect(vectors.point.cases.length).toBeGreaterThan(5);
    for (const point of vectors.point.cases) {
      expect(isPointText(wire(point.given.bytes)), point.why).toBe(point.expected.valid === true);
    }
    for (const bad of [k1.secret, "", null, undefined, 7, k1.publicText + "A", k1.publicText.slice(0, -2) + "AA", k1.publicText.replace(/^B/, "A")]) {
      expect(isPointText(bad), String(bad)).toBe(false);
    }
  });
});
