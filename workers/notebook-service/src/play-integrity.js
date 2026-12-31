// Google's Play Integrity: checking that a request was made by the Android
// app, as Play distributes it, on a genuine device (STUDY-DESK-ENCRYPTION.md,
// "The apps prove they are the apps," "What passes: Play Integrity").
//
// The app asks Google Play for a verdict over a nonce, which is the request's
// hash. Google answers with a sealed token the app can't read: a verdict, as
// JSON, signed by Google (a JWS), inside an envelope sealed to this service
// (a JWE). The service opens it itself, with the two keys Play Console gives
// a developer who manages them, and so asks Google nothing (the spec's 167).
//
// The ways a token check usually goes wrong are closed by how this is built,
// as in src/jwt.js:
//
//   - Neither algorithm is taken from the token. The envelope is A256KW and
//     A256GCM, the signature ES256, and a token that names anything else is
//     refused before a key is touched.
//   - Neither key is taken from the token. Both are the deployment's.
//   - The verdict is read only after the envelope has opened and the
//     signature inside it has held.
//
// Nothing here logs a token, a key, or a verdict, and nothing is kept.

import { base64urlBytes, fromBase64url, isObject, toBase64url } from "./check.js";
import { list } from "./providers.js";
import { AttestationRefused, AttestationSettingBroken } from "./attestation-errors.js";

const fail = (reason) => {
  throw new AttestationRefused(reason);
};

const utf8 = new TextDecoder("utf-8", { fatal: true });
const ascii = (text) => new TextEncoder().encode(text);

/** A verdict is good for as long as the challenge it answers. */
const VERDICT_MS = 5 * 60 * 1000;
/** How far ahead of or behind this service's clock Google's may be, as for an identity token (src/providers.js). */
const GRACE_MS = 60 * 1000;

/* ── The deployment's keys ──────────────────────────────────────────────── */

/**
 * A key as Play Console gives it: base64. Line breaks and spaces around or
 * inside it are ignored, since a secret set from a file keeps the file's.
 */
function keyBytes(text) {
  return Uint8Array.from(atob(String(text).replace(/\s+/g, "")), (c) => c.charCodeAt(0));
}

async function importKeys({ decryptionKey, verificationKey }) {
  let unwrap;
  let verify;
  try {
    const bytes = keyBytes(decryptionKey);
    // WebCrypto would take a shorter AES key, which A256KW never has.
    if (bytes.length !== 32) throw new Error("not 256 bits");
    unwrap = await crypto.subtle.importKey("raw", bytes, "AES-KW", false, ["unwrapKey"]);
  } catch {
    throw new AttestationSettingBroken("PLAY_INTEGRITY_DECRYPTION_KEY");
  }
  try {
    verify = await crypto.subtle.importKey("spki", keyBytes(verificationKey), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  } catch {
    throw new AttestationSettingBroken("PLAY_INTEGRITY_VERIFICATION_KEY");
  }
  return { unwrap, verify };
}

/* ── Opening the token ──────────────────────────────────────────────────── */

/** One part of a token as bytes: `size` of them, where it says how many. */
function part(text, size = null) {
  const n = base64urlBytes(text);
  if (n < 1 || (size !== null && n !== size)) fail("form");
  return fromBase64url(text);
}

/** Bytes that are a JSON object. */
function json(bytes) {
  let value;
  try {
    value = JSON.parse(utf8.decode(bytes));
  } catch {
    return fail("form");
  }
  return isObject(value) ? value : fail("form");
}

/**
 * A token's header, which must name exactly the algorithms this service
 * opens. One that compresses (`zip`) or that says a reader must understand
 * something more (`crit`) is refused, since this one wouldn't.
 */
function needHeader(text, algorithms) {
  const header = json(part(text));
  for (const [name, value] of Object.entries(algorithms)) if (header[name] !== value) fail("form");
  if (header.zip !== undefined || header.crit !== undefined) fail("form");
}

/** The envelope (RFC 7516, compact): the header, the wrapped key, the IV, the ciphertext, and the tag. Returns what it holds. */
async function openEnvelope(token, unwrap) {
  const parts = token.split(".");
  if (parts.length !== 5) fail("form");
  const [header, wrapped, iv, ciphertext, tag] = parts;
  needHeader(header, { alg: "A256KW", enc: "A256GCM" });
  const wrappedKey = part(wrapped, 40); // 32 bytes of key, and AES-KW's 8
  const nonce = part(iv, 12);
  const body = part(ciphertext);
  const mac = part(tag, 16);
  const sealed = new Uint8Array(body.length + mac.length);
  sealed.set(body);
  sealed.set(mac, body.length);
  try {
    const key = await crypto.subtle.unwrapKey("raw", wrappedKey, unwrap, "AES-KW", "AES-GCM", false, ["decrypt"]);
    // The header is what the seal covers beside the text, exactly as the token spells it.
    return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce, additionalData: ascii(header), tagLength: 128 }, key, sealed));
  } catch {
    // Sealed to other keys, or altered: the two can't be told apart.
    return fail("form");
  }
}

/** The verdict inside a token, or `form`. */
async function openToken(token, keys) {
  let signed;
  try {
    signed = utf8.decode(await openEnvelope(token, keys.unwrap));
  } catch (error) {
    if (error instanceof AttestationRefused) throw error;
    return fail("form");
  }
  const parts = signed.split(".");
  if (parts.length !== 3) fail("form");
  const [header, verdict, signature] = parts;
  needHeader(header, { alg: "ES256" });
  const good = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, keys.verify, part(signature, 64), ascii(`${header}.${verdict}`));
  if (!good) fail("form");
  // Read only now that the signature has held.
  return json(part(verdict));
}

/* ── Reading the verdict ────────────────────────────────────────────────── */

/**
 * A 32-byte value as Google spells it (base64url, with or without padding),
 * in this service's one spelling, so that two are equal exactly when their
 * bytes are. Null when it isn't one.
 */
function hash32(text) {
  const bare = typeof text === "string" ? text.replace(/=+$/, "") : "";
  return base64urlBytes(bare) === 32 ? bare : null;
}

/** A time in milliseconds as Google writes one: a string of digits (JSON has no 64-bit number). NaN when it isn't one. */
const millis = (value) => (typeof value === "string" && /^\d{1,16}$/.test(value) ? Number(value) : typeof value === "number" ? value : NaN);

const ANDROID = "android:apk-key-hash:";
/** The Android app's signing certificates' hashes, from the origins its passkeys are accepted from. */
const certificatesIn = (origins) =>
  list(origins)
    .filter((origin) => origin.startsWith(ANDROID))
    .map((origin) => hash32(origin.slice(ANDROID.length)));

/**
 * Checks a Play Integrity token, and returns nothing: it passes or it throws
 * AttestationRefused with the word for the first check that failed, in the
 * spec's order.
 *
 *   token            the token's text, as the classic request returned it
 *   hash             the request's hash, 32 bytes (src/attestation.js)
 *   packageName      the app's package (PLAY_INTEGRITY_PACKAGE)
 *   decryptionKey    Play Console's decryption key (PLAY_INTEGRITY_DECRYPTION_KEY)
 *   verificationKey  Play Console's verification key (PLAY_INTEGRITY_VERIFICATION_KEY)
 *   origins          PASSKEY_ORIGINS, whose Android origins name the app's certificates
 *   development      whether Play Console's test responses pass too: the preview's alone
 *   at               the time, in milliseconds
 */
export async function checkPlayIntegrity({ token, hash, packageName, decryptionKey, verificationKey, origins, development, at }) {
  const keys = await importKeys({ decryptionKey, verificationKey });
  const certificates = certificatesIn(origins);
  if (certificates.length === 0 || certificates.includes(null)) throw new AttestationSettingBroken("PASSKEY_ORIGINS");

  const verdict = await openToken(token, keys);
  // A member that isn't an object holds nothing, so each check below fails on it as on one that is missing.
  const member = (name) => (isObject(verdict[name]) ? verdict[name] : {});
  const request = member("requestDetails");
  const app = member("appIntegrity");
  const device = member("deviceIntegrity");

  if (member("testingDetails").isTestingResponse && !development) fail("test");

  if (hash32(request.nonce) !== toBase64url(hash)) fail("nonce");

  // The second is left out of a verdict Google couldn't evaluate.
  if (request.requestPackageName !== packageName || app.packageName !== packageName) fail("package");

  const age = at - millis(request.timestampMillis);
  if (!(age <= VERDICT_MS + GRACE_MS && age >= -GRACE_MS)) fail("time");

  const digests = Array.isArray(app.certificateSha256Digest) ? app.certificateSha256Digest.map(hash32) : [];
  if (app.appRecognitionVerdict !== "PLAY_RECOGNIZED" || !digests.some((digest) => digest !== null && certificates.includes(digest))) fail("app");

  // Left out of a verdict on a device that meets nothing.
  const labels = Array.isArray(device.deviceRecognitionVerdict) ? device.deviceRecognitionVerdict : [];
  if (!labels.includes("MEETS_DEVICE_INTEGRITY")) fail("device");
}
