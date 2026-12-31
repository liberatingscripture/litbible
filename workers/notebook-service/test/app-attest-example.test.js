// The App Attest check (src/app-attest.js, src/x509.js) held to bytes it
// didn't make, under Apple's real root: Apple's own published example
// (test/fixtures/apple-app-attest-example.json, with its source), and the iOS
// app's samples when they come (test/fixtures/attestation-samples.json).
//
// Nothing is mocked here. The chains a test makes for itself are in
// test/app-attest.test.js, under a root of their own.
import { describe, expect, it } from "vitest";
import exampleText from "./fixtures/apple-app-attest-example.json?raw";
import samplesText from "./fixtures/attestation-samples.json?raw";
import { APPLE_APP_ATTEST_ROOT } from "../src/apple-root.js";
import { AttestationRefused } from "../src/attestation-errors.js";
import { checkAppAttest } from "../src/app-attest.js";
import { requestHash } from "../src/attestation.js";
import { decodeCborWhole } from "../src/cbor.js";
import { readCertificate } from "../src/x509.js";
import { APP_ID } from "./attest-kit.js";
import { ref } from "./notebook.js";

const example = JSON.parse(exampleText);
const samples = JSON.parse(samplesText);
const bytes = (base64) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
const utf8 = (text) => new TextEncoder().encode(text);
const hexOf = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

/** The word a check refuses with, or "passed". */
const verdict = async (input) => {
  try {
    await checkAppAttest(input);
    return "passed";
  } catch (error) {
    if (error instanceof AttestationRefused) return error.reason;
    throw error;
  }
};

const given = () => ({
  object: bytes(example.attestationObject),
  hash: utf8(example.clientDataHashText),
  appId: example.appId,
  development: false,
  at: Date.parse(example.at),
});

describe("Apple's root", () => {
  it("is the certificate Apple publishes: its fingerprint, its dates, its P-384 key, and an authority", async () => {
    const der = bytes(APPLE_APP_ATTEST_ROOT);
    const fingerprint = hexOf(new Uint8Array(await crypto.subtle.digest("SHA-256", der)));
    expect(fingerprint).toBe("1cb9823ba28ba6ad2d33a006941de2ae4f513ef1d4e831b9f7e0fa7b6242c932");
    const root = readCertificate(der);
    expect(new Date(root.from).toISOString()).toBe("2020-03-18T18:32:53.000Z");
    expect(new Date(root.to).toISOString()).toBe("2045-03-15T00:00:00.000Z");
    expect(root.curve.name).toBe("P-384");
    expect(root.ca).toBe(true);
  });
});

describe("Apple's published example", () => {
  it("passes, whole, under Apple's real root", async () => {
    expect(await verdict(given())).toBe("passed");
  });

  it("is read as Apple's page describes it: a P-256 key's certificate signed by a P-384 authority, good for three days", () => {
    const [leaf, ca] = decodeCborWhole(bytes(example.attestationObject)).get("attStmt").get("x5c").map(readCertificate);
    expect([leaf.curve.name, leaf.hash, leaf.ca]).toEqual(["P-256", "SHA-256", false]);
    expect([ca.curve.name, ca.hash, ca.ca]).toEqual(["P-384", "SHA-384", true]);
    expect([leaf.from, leaf.to].map((ms) => new Date(ms).toISOString())).toEqual([example.leafFrom, example.leafTo]);
  });

  it("holds the key id Apple's page gives: SHA-256 of the certificate's key", async () => {
    const [leaf] = decodeCborWhole(bytes(example.attestationObject)).get("attStmt").get("x5c").map(readCertificate);
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", leaf.point));
    expect(btoa(String.fromCharCode(...hash))).toBe(example.keyId);
  });

  for (const [what, change, reason] of [
    ["another request's hash", { hash: utf8("example_server_challengf") }, "nonce"],
    ["the hash of the challenge, where the example passes its text", { hash: null }, "nonce"],
    ["another app", { appId: "1234567890.com.example.otherapp" }, "app"],
    ["a day before its certificate began", { at: Date.parse(example.leafFrom) - 1 }, "chain"],
    ["a moment after its certificate ran out", { at: Date.parse(example.leafTo) + 1 }, "chain"],
  ]) {
    it(`is refused "${reason}" for ${what}`, async () => {
      const input = { ...given(), ...change };
      if (input.hash === null) input.hash = new Uint8Array(await crypto.subtle.digest("SHA-256", utf8(example.clientDataHashText)));
      expect(await verdict(input)).toBe(reason);
    });
  }

  it("is refused with any one byte of its certificates or its authenticator data changed", async () => {
    const object = bytes(example.attestationObject);
    const map = decodeCborWhole(object);
    /** Where a run of bytes sits in the object. */
    const find = (part) => {
      const at = object.findIndex((_, i) => part.every((byte, j) => object[i + j] === byte));
      expect(at).toBeGreaterThan(0);
      return at;
    };
    for (const part of [...map.get("attStmt").get("x5c"), map.get("authData")]) {
      const start = find(part);
      // A spread of places through each, its first and last bytes included.
      const step = Math.ceil(part.length / 12);
      for (const offset of [...Array.from({ length: 12 }, (_, i) => i * step).filter((i) => i < part.length), part.length - 1]) {
        const changed = object.slice();
        changed[start + offset] ^= 0x01;
        expect(await verdict({ ...given(), object: changed }), `byte ${offset} of ${part.length}`).not.toBe("passed");
      }
    }
  });
});

// The proofs the iOS app was asked for on 2026-12-22, over the fixed
// challenge (STUDY-DESK-FOR-THE-APPS.md, that date). NONE HAS COME YET
// (2026-12-30): until they do, no object made by LIT's own app has been run
// through this check, and these stay "todo," which a run counts and shows.
describe("the iOS app's own samples", () => {
  it("are asked for over the fixed challenge, whose hash the service computes as the apps were told", async () => {
    expect(ref.toBase64url(await requestHash(samples.challenge))).toBe(samples.requestHash);
  });

  /** A sample doesn't go stale: the clock is set to the moment its own certificate begins. */
  const check = async (sample, development) => {
    const object = ref.fromBase64url(sample);
    const [leaf] = decodeCborWhole(object).get("attStmt").get("x5c").map(readCertificate);
    return verdict({ object, hash: await requestHash(samples.challenge), appId: APP_ID, development, at: leaf.from });
  };

  if (!samples.iosProduction) it.todo("an object from the production environment passes in production and on the preview");
  else {
    it("an object from the production environment passes in production and on the preview", async () => {
      expect(await check(samples.iosProduction, false)).toBe("passed");
      expect(await check(samples.iosProduction, true)).toBe("passed");
    });
  }

  if (!samples.iosDevelopment) it.todo("an object from the development environment passes on the preview, and is refused \"environment\" in production");
  else {
    it("an object from the development environment passes on the preview, and is refused \"environment\" in production", async () => {
      expect(await check(samples.iosDevelopment, true)).toBe("passed");
      expect(await check(samples.iosDevelopment, false)).toBe("environment");
    });
  }
});
