// Every refusal of the App Attest check (src/app-attest.js), one change at a
// time, over attestations made here under a root made here
// (test/attest-kit.js). Apple's own example, under Apple's own root, is in
// test/app-attest-example.test.js.
//
// Each chain is right but for the one thing named, so a check that was lost
// would let it through: that is what each test is for.
import { describe, expect, it, vi } from "vitest";
// The test pool has loaded the service, with Apple's root, before this file runs: forget it, so that the stand-in is what is read.
vi.hoisted(() => vi.resetModules());
vi.mock("../src/apple-root.js", async () => (await import("./attest-kit.js")).testRoot);
import { AttestationRefused, AttestationSettingBroken } from "../src/attestation-errors.js";
import { checkAppAttest } from "../src/app-attest.js";
import { DerError, derItems, readCertificate, readDer, readDerWhole } from "../src/x509.js";
import { APP_ID, appAttest, certificate, der, requestHash, strangerKeys } from "./attest-kit.js";
import { FLAGS, concat } from "./authenticator.js";

const CHALLENGE = "GYwM6IcgTWumL7sejSM1cMP2y8306KRipb5_6rqyNSI";
const HASH = await requestHash(CHALLENGE);
const DAY = 24 * 60 * 60 * 1000;
const bytes = (...values) => Uint8Array.from(values);
const stranger = await strangerKeys("P-384");
const keys = await strangerKeys("P-256");

/** The word an object is refused with, or "passed". `more` changes what the service was told. */
const verdict = async (object, more = {}) => {
  try {
    await checkAppAttest({ object, hash: HASH, appId: APP_ID, development: false, at: Date.now(), ...more });
    return "passed";
  } catch (error) {
    if (error instanceof AttestationRefused) return error.reason;
    throw error;
  }
};
const made = async (o, more) => verdict(await appAttest(HASH, o), more);

describe("a good attestation", () => {
  it("passes, in production and on the preview", async () => {
    expect(await made({})).toBe("passed");
    expect(await made({}, { development: true })).toBe("passed");
  });

  it("passes with no extensions after the key, and with ones whose flag is set", async () => {
    expect(await made({ tail: new Uint8Array(0) })).toBe("passed");
    expect(await made({ flags: FLAGS.AT | FLAGS.ED })).toBe("passed");
  });

  it("passes at the very ends of its certificate's dates, and not a second past either", async () => {
    // A certificate's times are whole seconds.
    const from = Math.floor(Date.now() / 1000) * 1000 - DAY;
    const to = from + 3 * DAY;
    const object = await appAttest(HASH, { leafFrom: from, leafTo: to });
    expect(await verdict(object, { at: from })).toBe("passed");
    expect(await verdict(object, { at: to })).toBe("passed");
    expect(await verdict(object, { at: from - 1000 })).toBe("chain");
    expect(await verdict(object, { at: to + 1000 })).toBe("chain");
  });

  it("stops passing when Apple's root itself runs out, whatever the other two say", async () => {
    // The stand-in root is good for 3,650 days each way (test/attest-kit.js).
    const wide = { leafFrom: Date.now() - 5000 * DAY, leafTo: Date.now() + 5000 * DAY, caFrom: Date.now() - 5000 * DAY, caTo: Date.now() + 5000 * DAY };
    const object = await appAttest(HASH, wide);
    expect(await verdict(object)).toBe("passed");
    for (const days of [-4000, 4000]) expect(await verdict(object, { at: Date.now() + days * DAY }), days).toBe("chain");
  });
});

describe('refused "form"', () => {
  const without = (name) => (map) => (map.delete(name), map);
  const having = (name, value) => (map) => map.set(name, value);
  for (const [what, o] of [
    ["another format", { fmt: "none" }],
    ["a passkey's format", { fmt: "packed" }],
    ["no format", { object: without("fmt") }],
    ["no statement", { object: without("attStmt") }],
    ["a statement that is a list", { object: having("attStmt", []) }],
    ["no authenticator data", { object: without("authData") }],
    ["authenticator data that is text", { object: having("authData", "x") }],
    ["no certificates", { attStmt: without("x5c") }],
    ["certificates that are not a list", { attStmt: having("x5c", bytes(1)) }],
    ["one certificate", { x5c: ([leaf]) => [leaf] }],
    ["three certificates", { x5c: ([leaf, ca]) => [leaf, ca, ca] }],
    ["a certificate that is text", { x5c: ([leaf]) => [leaf, "x"] }],
    ["no receipt", { attStmt: without("receipt") }],
    ["a receipt that is text", { receipt: "x" }],
    ["authenticator data too short to name a key", { authData: (data) => data.subarray(0, 54) }],
    ["authenticator data whose flags say it names no key", { flags: 0 }],
  ]) {
    it(`for ${what}`, async () => expect(await made(o)).toBe("form"));
  }

  it("for bytes that are not CBOR, that have more after them, or that are not a map", async () => {
    const good = await appAttest(HASH);
    expect(await verdict(bytes(0xff))).toBe("form");
    expect(await verdict(concat(good, bytes(0)))).toBe("form");
    expect(await verdict(good.subarray(0, -1))).toBe("form");
    expect(await verdict(bytes(0x80))).toBe("form");
  });
});

describe('refused "chain"', () => {
  for (const [what, o] of [
    ["a key's certificate signed by someone else", { leafBy: stranger }],
    ["a second certificate the root didn't sign", { caBy: stranger }],
    ["a whole chain of someone else's", { caKeys: stranger, caBy: stranger }],
    ["the two certificates the other way round", { x5c: ([leaf, ca]) => [ca, leaf] }],
    ["the second certificate twice", { x5c: ([, ca]) => [ca, ca] }],
    ["a second certificate that says it is no authority", { caSays: false }],
    ["a second certificate that doesn't say whether it is one", { caExtensions: [] }],
    ["a key's certificate that has run out", { leafFrom: Date.now() - 4 * DAY, leafTo: Date.now() - DAY }],
    ["a key's certificate that hasn't begun", { leafFrom: Date.now() + DAY, leafTo: Date.now() + 2 * DAY }],
    ["a second certificate that has run out", { caFrom: Date.now() - 4 * DAY, caTo: Date.now() - DAY }],
    ["a second certificate that hasn't begun", { caFrom: Date.now() + DAY, caTo: Date.now() + 2 * DAY }],
    ["a certificate that names two signature algorithms", { leafInnerHash: "SHA-384" }],
    ["a certificate signed with an algorithm that isn't read", { caHash: "SHA-512" }],
    ["a certificate that is not one", { x5c: ([, ca]) => [bytes(1, 2, 3), ca] }],
    ["a certificate with bytes after it", { x5c: ([leaf, ca]) => [concat(leaf, bytes(0)), ca] }],
    ["an empty certificate", { x5c: ([leaf]) => [leaf, new Uint8Array(0)] }],
  ]) {
    it(`for ${what}`, async () => expect(await made(o)).toBe("chain"));
  }

  // The attack the authority check is for: a real key of a real app, whose
  // certificate Apple's authority signed, used to sign a certificate for a
  // key and an app of the attacker's choosing.
  it("for a certificate signed by a key that was itself attested, and not by the authority", async () => {
    const attested = await strangerKeys("P-256");
    expect(await made({ caKeys: attested, caSays: false })).toBe("chain");
  });

  it("for a signature whose number is all zeros, or isn't two numbers", async () => {
    const withSignature = (signature) => async () => {
      const object = await appAttest(HASH, {
        x5c: ([leaf, ca]) => {
          const [signed, algorithm] = derItems(readDerWhole(leaf, 0x30).body);
          return [der(0x30, signed.whole, algorithm.whole, der(0x03, bytes(0), signature)), ca];
        },
      });
      return verdict(object);
    };
    expect(await withSignature(der(0x30, der(0x02, bytes(0)), der(0x02, bytes(0))))()).toBe("chain");
    expect(await withSignature(der(0x30, der(0x02, bytes(1)), der(0x02, bytes(1))))()).toBe("chain");
    expect(await withSignature(bytes(1, 2, 3))()).toBe("chain");
  });
});

describe('refused "nonce"', () => {
  it("for another request's hash", async () => {
    expect(await verdict(await appAttest(await requestHash("another challenge")))).toBe("nonce");
  });

  const other = crypto.getRandomValues(new Uint8Array(32));
  for (const [what, o] of [
    ["another nonce", { nonce: other }],
    ["a nonce cut short", { nonce: other.subarray(0, 31) }],
    ["no nonce in the certificate", { nonceValue: null }],
    // The right 32 bytes, each time in another shape.
    ["the right nonce, not in a sequence", { nonceValue: (nonce) => der(0x04, nonce) }],
    ["the right nonce, without its tag", { nonceValue: (nonce) => der(0x30, der(0x04, nonce)) }],
    ["the right nonce, in another tag", { nonceValue: (nonce) => der(0x30, der(0xa2, der(0x04, nonce))) }],
    ["the right nonce, and a second one after it", { nonceValue: (nonce) => der(0x30, der(0xa1, der(0x04, nonce)), der(0xa1, der(0x04, other))) }],
    ["the right nonce, and more in its tag", { nonceValue: (nonce) => der(0x30, der(0xa1, der(0x04, nonce), der(0x04, other))) }],
    ["the right nonce, and more after the sequence", { nonceValue: (nonce) => concat(der(0x30, der(0xa1, der(0x04, nonce))), bytes(0x05, 0x00)) }],
    ["an empty sequence", { nonceValue: () => der(0x30) }],
    ["bytes that are not DER", { nonceValue: () => bytes(0x30, 0x7f) }],
  ]) {
    it(`for ${what}`, async () => expect(await made(o)).toBe("nonce"));
  }

  it("for authenticator data changed after Apple attested it, its last byte included", async () => {
    // The authenticator data is the object's last member, so the object's last byte is its last byte too.
    const changed = await appAttest(HASH);
    changed[changed.length - 1] ^= 1;
    expect(await verdict(changed)).toBe("nonce");
  });
});

describe("refused for what the authenticator data says", () => {
  const other = crypto.getRandomValues(new Uint8Array(32));
  for (const [reason, what, o, more] of [
    ["key", "another key's id", { credentialId: other }],
    ["key", "an id cut short", { credentialId: other.subarray(0, 16) }],
    ["key", "an empty id", { credentialId: new Uint8Array(0) }],
    ["app", "another app of the same team", { appId: "9KL9F7A3CR.com.litbible.other" }],
    ["app", "another team's app of the same name", { appId: "ABCDE12345.com.litbible.app" }],
    ["app", "a passkey's relying party", { appId: "litbible.net" }],
    ["counter", "a counter of 1", { count: 1 }],
    ["counter", "a counter whose first byte alone is set", { count: 0x01000000 }],
    ["environment", "a development build, in production", { aaguid: "appattestdevelop" }],
    ["environment", "a development build by its other name, in production", { aaguid: "appattestsandbox" }],
    ["environment", "a passkey provider's name", { aaguid: "" }],
    ["environment", "a name neither page gives, on the preview", { aaguid: "appattestother" }, { development: true }],
  ]) {
    it(`"${reason}" for ${what}`, async () => expect(await made(o, more)).toBe(reason));
  }

  it("passes a development build on the preview, by either name", async () => {
    for (const aaguid of ["appattestdevelop", "appattestsandbox"]) expect(await made({ aaguid }, { development: true })).toBe("passed");
  });
});

describe("the order of the checks", () => {
  // Each object fails everything from one step on, so the word it gets is the first of them.
  const wrong = { credentialId: new Uint8Array(32), appId: "ABCDE12345.com.example.app", count: 7, aaguid: "nothing" };
  it("is the spec's: form, chain, nonce, key, app, counter, environment", async () => {
    expect(await made({ ...wrong, nonce: new Uint8Array(32), leafBy: stranger, receipt: "x" })).toBe("form");
    expect(await made({ ...wrong, nonce: new Uint8Array(32), leafBy: stranger })).toBe("chain");
    expect(await made({ ...wrong, nonce: new Uint8Array(32) })).toBe("nonce");
    expect(await made(wrong)).toBe("key");
    expect(await made({ ...wrong, credentialId: undefined })).toBe("app");
    expect(await made({ ...wrong, credentialId: undefined, appId: undefined })).toBe("counter");
    expect(await made({ aaguid: "nothing" })).toBe("environment");
  });
});

describe("a broken setting", () => {
  it("is the deployment's fault and never a refusal, whatever was sent", async () => {
    const good = await appAttest(HASH);
    for (const appId of ["com.litbible.app", "9KL9F7A3CR", "9KL9F7A3CR.", "9kl9f7a3cr.com.litbible.app", "9KL9F7A3CR.com litbible.app"]) {
      for (const object of [good, bytes(0xff)]) {
        await expect(checkAppAttest({ object, hash: HASH, appId, development: false, at: Date.now() }), appId).rejects.toBeInstanceOf(AttestationSettingBroken);
      }
    }
  });
});

/* ── The reader of certificates ─────────────────────────────────────────── */

describe("src/x509.js", () => {
  const refuses = (read) => expect(read).toThrow(DerError);

  it("refuses DER that ends early, that is spelled the long way, or that has no end", () => {
    refuses(() => readDer(bytes()));
    refuses(() => readDer(bytes(0x30)));
    refuses(() => readDer(bytes(0x30, 0x02, 0x00)));
    refuses(() => readDer(bytes(0x30, 0x80, 0x00, 0x00))); // a length with no end
    refuses(() => readDer(bytes(0x30, 0x81))); // a length whose bytes are missing
    refuses(() => readDer(bytes(0x30, 0x81, 0x01, 0x00))); // a short length in the long form
    refuses(() => readDer(concat(bytes(0x30, 0x82, 0x00, 0x90), new Uint8Array(0x90)))); // two bytes for one
    refuses(() => readDer(bytes(0x30, 0x83, 0x00, 0x00, 0x00))); // three bytes of length
    refuses(() => readDer(bytes(0x1f, 0x01, 0x00))); // a tag of two bytes
    refuses(() => readDerWhole(bytes(0x04, 0x00, 0x00), 0x04)); // something after it
    refuses(() => readDerWhole(bytes(0x04, 0x00), 0x30)); // another element
  });

  it("reads lengths of one, two, and three bytes", () => {
    for (const n of [0, 1, 127, 128, 255, 256, 5000]) {
      const element = der(0x04, new Uint8Array(n));
      expect(readDer(element)).toMatchObject({ tag: 0x04, end: element.length });
      expect(readDer(element).body.length).toBe(n);
    }
  });

  const good = { keys, by: keys, from: Date.parse("2026-01-02T03:04:05Z"), to: Date.parse("2051-06-07T08:09:10Z") };

  it("refuses a certificate with a fourth part, and one whose signature algorithm says more than its name", async () => {
    const parts = derItems(readDerWhole(await certificate(good), 0x30).body).map((part) => part.whole);
    expect(readCertificate(der(0x30, concat(...parts))).curve.name).toBe("P-256");
    refuses(() => readCertificate(der(0x30, concat(...parts, bytes(0x05, 0x00)))));
    const told = await certificate({ ...good, parameters: bytes(0x05, 0x00) });
    refuses(() => readCertificate(told));
  });

  it("reads a certificate's dates in both forms, UTCTime and GeneralizedTime", async () => {
    const { from, to, ca, curve } = readCertificate(await certificate(good));
    expect([from, to]).toEqual([good.from, good.to]);
    expect(ca).toBe(false);
    expect(curve.name).toBe("P-256");
  });

  it("refuses a date that isn't one", async () => {
    const whole = await certificate({ ...good, to: Date.parse("2027-02-28T00:00:00Z") });
    const at = whole.findIndex((_, i) => String.fromCharCode(...whole.subarray(i, i + 13)) === "270228000000Z");
    expect(at).toBeGreaterThan(0);
    const changed = whole.slice();
    changed[at + 5] = "9".charCodeAt(0); // February 29 of a year that has none
    refuses(() => readCertificate(changed));
  });

  it("refuses the same extension twice, and a key that is not an uncompressed point", async () => {
    const twice = await certificate({ ...good, extensions: [["2.5.29.15", bytes(0)], ["2.5.29.15", bytes(0)]] });
    refuses(() => readCertificate(twice));
    // One coordinate alone, and two of the right length that don't say they are two.
    for (const point of [concat(bytes(0x02), new Uint8Array(32)), concat(bytes(0x06), new Uint8Array(64))]) {
      const other = await certificate({ ...good, point });
      refuses(() => readCertificate(other));
    }
  });

  it("reads an authority only from a certificate that says TRUE", async () => {
    const saying = async (value) => readCertificate(await certificate({ ...good, extensions: [["2.5.29.19", value, true]] })).ca;
    expect(await saying(der(0x30, bytes(0x01, 0x01, 0xff)))).toBe(true);
    expect(await saying(der(0x30, bytes(0x01, 0x01, 0xff), bytes(0x02, 0x01, 0x00)))).toBe(true);
    expect(await saying(der(0x30, bytes(0x01, 0x01, 0x00)))).toBe(false);
    expect(await saying(der(0x30, bytes(0x01, 0x01, 0x01)))).toBe(false); // not DER's TRUE
    expect(await saying(der(0x30))).toBe(false);
    expect(await saying(der(0x30, bytes(0x02, 0x01, 0x00)))).toBe(false);
  });

  it("tells one extension's identifier from another that shares its beginning", async () => {
    const { extensions } = readCertificate(await certificate({ ...good, extensions: [["1.2.840.113635.100.8.2", bytes(1)], ["1.2.840.113635.100.8.20", bytes(2)]] }));
    expect([...extensions.keys()]).toEqual(["1.2.840.113635.100.8.2", "1.2.840.113635.100.8.20"]);
  });
});
