// The apps' side of the attestation, for the tests: Apple and an iPhone
// (App Attest), and Google Play and an Android phone (Play Integrity), made
// with real keys, real certificates, and real seals.
//
// A test that wants a refusal passes one override (`o`) and so changes one
// thing. What this file makes is held to nothing but itself, so the service's
// verifiers are also run over bytes it didn't make: Apple's published example
// (test/app-attest-example.test.js), and the apps' own samples when they come
// (test/fixtures/attestation-samples.json).
//
// Apple's root signs none of this, so a test file that uses the App Attest
// half puts this file's root in Apple's place, before its other imports:
//
//   vi.hoisted(() => vi.resetModules());
//   vi.mock("../src/apple-root.js", async () => (await import("./attest-kit.js")).testRoot);
//
// So nothing here may import the service, or anything that does.
import * as ref from "../../../src/lib/desk-crypto.mjs";
import { ANDROID_ORIGINS, FLAGS, cbor, concat, derSignature } from "./encode.js";

const utf8 = (text) => new TextEncoder().encode(text);
const sha256 = async (bytes) => new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
export const b64url = ref.toBase64url;
const b64 = (bytes) => btoa(String.fromCharCode(...bytes));

/** The apps' own names, as wrangler.jsonc has them (test/config.test.js holds those). */
export const APP_ID = "9KL9F7A3CR.com.litbible.app";
export const PACKAGE = "com.litbible.app";

/** The request's hash, written out here again so that the service's own (src/attestation.js) is held to it. */
export const requestHash = (challenge) => sha256(utf8("lit-attest/1\n" + challenge));

/* ── DER, as a certificate is written ───────────────────────────────────── */

export function der(tag, ...parts) {
  const body = concat(...parts);
  const n = body.length;
  const length = n < 0x80 ? [n] : n < 0x100 ? [0x81, n] : [0x82, n >> 8, n & 0xff];
  return concat(Uint8Array.of(tag, ...length), body);
}

const NONE = new Uint8Array(0);
const sequence = (...parts) => der(0x30, ...parts);
const octets = (bytes) => der(0x04, bytes);
const bits = (bytes) => der(0x03, Uint8Array.of(0), bytes);
const TRUE = Uint8Array.of(0x01, 0x01, 0xff);

/** An object identifier from its dotted text. */
export function oid(text) {
  const [a, b, ...rest] = text.split(".").map(Number);
  const bytes = [a * 40 + b, ...rest].flatMap((n) => {
    const out = [n & 0x7f];
    for (n = Math.floor(n / 128); n > 0; n = Math.floor(n / 128)) out.unshift((n & 0x7f) | 0x80);
    return out;
  });
  return der(0x06, Uint8Array.from(bytes));
}

/** A time as a certificate writes it: UTCTime to 2049, GeneralizedTime after. */
function time(ms) {
  const digits = new Date(ms).toISOString().replace(/\.\d+Z$/, "").replace(/\D/g, "");
  return digits < "2050" ? der(0x17, utf8(`${digits.slice(2)}Z`)) : der(0x18, utf8(`${digits}Z`));
}

const CURVES = { "P-256": "1.2.840.10045.3.1.7", "P-384": "1.3.132.0.34" };
const SIGNATURES = { "SHA-256": "1.2.840.10045.4.3.2", "SHA-384": "1.2.840.10045.4.3.3", "SHA-512": "1.2.840.10045.4.3.4" };
const NONCE = "1.2.840.113635.100.8.2";

const newKeys = (namedCurve) => crypto.subtle.generateKey({ name: "ECDSA", namedCurve }, true, ["sign", "verify"]);
const pointOf = async (keys) => new Uint8Array(await crypto.subtle.exportKey("raw", keys.publicKey));

const DAY = 24 * 60 * 60 * 1000;

/**
 * A certificate for `keys`, signed with `by`. `extensions` is a list of
 * [identifier, value's bytes, critical?], and `parameters` what follows the
 * signature algorithm's identifier, in both places it is named.
 */
export async function certificate({ keys, by, hash = "SHA-256", from, to, extensions = [], point = null, innerHash = hash, parameters = NONE }) {
  const name = sequence(der(0x31, sequence(oid("2.5.4.3"), der(0x0c, utf8("a test's")))));
  const signed = sequence(
    der(0xa0, der(0x02, Uint8Array.of(2))),
    der(0x02, crypto.getRandomValues(new Uint8Array(8)).map((b, i) => (i ? b : 1))),
    sequence(oid(SIGNATURES[innerHash]), parameters),
    name,
    sequence(time(from), time(to)),
    name,
    sequence(sequence(oid("1.2.840.10045.2.1"), oid(CURVES[keys.publicKey.algorithm.namedCurve])), bits(point ?? (await pointOf(keys)))),
    ...(extensions.length ? [der(0xa3, sequence(...extensions.map(([id, value, critical]) => sequence(oid(id), critical ? TRUE : NONE, octets(value)))))] : []),
  );
  const signature = derSignature(new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash }, by.privateKey, signed)));
  return sequence(signed, sequence(oid(SIGNATURES[hash]), parameters), bits(signature));
}

const basicConstraints = (ca) => ["2.5.29.19", sequence(ca ? TRUE : NONE), true];

/* ── Apple, and an iPhone ───────────────────────────────────────────────── */

const rootKeys = await newKeys("P-384");
const caKeys = await newKeys("P-384");
/** The root this file's attestations hang from, as src/apple-root.js exports Apple's. */
export const testRoot = {
  APPLE_APP_ATTEST_ROOT: b64(
    await certificate({ keys: rootKeys, by: rootKeys, hash: "SHA-384", from: Date.now() - 3650 * DAY, to: Date.now() + 3650 * DAY, extensions: [basicConstraints(true)] }),
  ),
};

const aaguidOf = (text) => {
  const bytes = new Uint8Array(16);
  bytes.set(utf8(text));
  return bytes;
};

/**
 * What `attestKey` returns, as bytes: an attestation of a new key over
 * `hash`, the request's.
 *
 * Overrides, each changing one thing. Of the authenticator data: appId,
 * aaguid (text), count, flags, credentialId, tail (bytes after the key).
 * Of the key's certificate: leafFrom, leafTo, leafBy (another issuer's keys),
 * nonce (the 32 bytes), nonceValue (the extension's whole value, a function
 * of the 32 bytes; null leaves it out), leafInnerHash. Of the second: caFrom,
 * caTo, caBy, caSays (whether it says it is an authority), caExtensions
 * (outright), caHash, caKeys. Of the object: x5c (a function of the two), receipt, fmt, attStmt and authData
 * (functions of what they would be), object (a function of the whole Map).
 */
export async function appAttest(hash, o = {}) {
  const now = Date.now();
  const keys = await newKeys("P-256");
  const point = await pointOf(keys);
  const id = o.credentialId ?? (await sha256(point));
  const count = o.count ?? 0;
  const cose = cbor(new Map([[1, 2], [3, -7], [-1, 1], [-2, point.slice(1, 33)], [-3, point.slice(33)]]));
  const whole = concat(
    await sha256(utf8(o.appId ?? APP_ID)),
    Uint8Array.of(o.flags ?? FLAGS.AT),
    Uint8Array.of((count >>> 24) & 0xff, (count >>> 16) & 0xff, (count >>> 8) & 0xff, count & 0xff),
    aaguidOf(o.aaguid ?? "appattest"),
    Uint8Array.of(id.length >> 8, id.length & 0xff),
    id,
    cose,
    // As Apple's published example has them: extensions its flags don't mention.
    o.tail ?? cbor(new Map([["a test's extension", 1]])),
  );
  const authData = o.authData ? o.authData(whole) : whole;

  const nonce = o.nonce ?? (await sha256(concat(authData, hash)));
  const nonceValue = o.nonceValue === undefined ? sequence(der(0xa1, octets(nonce))) : o.nonceValue && o.nonceValue(nonce);
  const issuer = o.caKeys ?? caKeys;
  const leaf = await certificate({
    keys,
    by: o.leafBy ?? issuer,
    innerHash: o.leafInnerHash ?? "SHA-256",
    from: o.leafFrom ?? now - DAY,
    to: o.leafTo ?? now + 2 * DAY,
    extensions: [basicConstraints(false), ...(nonceValue ? [[NONCE, nonceValue]] : [])],
  });
  const ca = await certificate({
    keys: issuer,
    by: o.caBy ?? rootKeys,
    hash: o.caHash ?? "SHA-384",
    from: o.caFrom ?? now - 365 * DAY,
    to: o.caTo ?? now + 365 * DAY,
    extensions: o.caExtensions ?? [basicConstraints(o.caSays ?? true)],
  });

  const statement = new Map([["x5c", o.x5c ? o.x5c([leaf, ca]) : [leaf, ca]], ["receipt", o.receipt === undefined ? utf8("a receipt, never read") : o.receipt]]);
  const map = new Map([["fmt", o.fmt ?? "apple-appattest"], ["attStmt", o.attStmt ? o.attStmt(statement) : statement], ["authData", authData]]);
  return cbor(o.object ? o.object(map) : map);
}

/** Keys that are no part of the chain, for the overrides above. */
export const strangerKeys = newKeys;

/* ── Google Play, and an Android phone ──────────────────────────────────── */

/** The two halves Play Console holds: what it seals verdicts to, and what it signs them with. */
export async function playConsole() {
  const seal = crypto.getRandomValues(new Uint8Array(32));
  const sign = await newKeys("P-256");
  return {
    seal,
    sign,
    /** The deployment's settings, as BVJ would set them from Play Console's keys. */
    settings: {
      PLAY_INTEGRITY_PACKAGE: PACKAGE,
      PLAY_INTEGRITY_DECRYPTION_KEY: b64(seal),
      PLAY_INTEGRITY_VERIFICATION_KEY: b64(new Uint8Array(await crypto.subtle.exportKey("spki", sign.publicKey))),
    },
  };
}

/** The Android app's signing certificates' digests, as a verdict spells them (Google's page: URL-safe base64). */
export const DIGESTS = ANDROID_ORIGINS.map((origin) => origin.replace("android:apk-key-hash:", ""));

/** The verdict on a genuine phone running the app from Play, in the shape Google's page gives ("Integrity verdicts"). */
export const goodVerdict = (hash, at = Date.now()) => ({
  requestDetails: { requestPackageName: PACKAGE, nonce: b64url(hash), timestampMillis: String(at) },
  appIntegrity: { appRecognitionVerdict: "PLAY_RECOGNIZED", packageName: PACKAGE, certificateSha256Digest: [DIGESTS[0]], versionCode: "42" },
  deviceIntegrity: { deviceRecognitionVerdict: ["MEETS_DEVICE_INTEGRITY"] },
  accountDetails: { appLicensingVerdict: "LICENSED" },
});

const json64 = (value) => b64url(utf8(JSON.stringify(value)));

/**
 * A verdict, signed and sealed as Google does. Overrides, each changing one
 * thing: signedHeader and header (members to add or replace), signature (the
 * bytes), signWith (other keys), payload (the signed text outright), sealWith
 * (another key's bytes), sealed (the envelope's text outright), parts (a
 * function of the five).
 */
export async function playToken(play, verdict, o = {}) {
  const signedText = `${json64({ alg: "ES256", ...o.signedHeader })}.${o.payload ?? json64(verdict)}`;
  const signature =
    o.signature ?? new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, (o.signWith ?? play.sign).privateKey, utf8(signedText)));
  const inside = utf8(o.sealed ?? `${signedText}.${b64url(signature)}`);

  const header = json64({ alg: "A256KW", enc: "A256GCM", ...o.header });
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
  const wrapWith = await crypto.subtle.importKey("raw", o.sealWith ?? play.seal, "AES-KW", false, ["wrapKey"]);
  const wrapped = new Uint8Array(await crypto.subtle.wrapKey("raw", key, wrapWith, "AES-KW"));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: utf8(header), tagLength: 128 }, key, inside));
  const parts = [header, b64url(wrapped), b64url(iv), b64url(sealed.subarray(0, -16)), b64url(sealed.subarray(-16))];
  return (o.parts ? o.parts(parts) : parts).join(".");
}
