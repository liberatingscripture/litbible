// Apple's App Attest: checking that a request was made by the iOS app, on a
// genuine iPhone or iPad (STUDY-DESK-ENCRYPTION.md, "The apps prove they are
// the apps," "What passes: App Attest").
//
// The app makes a key inside the device's security chip and asks Apple to
// attest it over a hash the service can compute. What comes back is an
// attestation object: CBOR holding authenticator data, laid out as a
// passkey's is, and two certificates. The first certifies the key, and Apple
// writes into it a hash of the authenticator data and the request's hash
// together, so the certificate speaks for this request and no other.
//
// This is bytes in, a verdict out: nothing here reads the database, asks
// Apple anything, or keeps anything. The key is never used again, so neither
// it nor the receipt is stored (the spec's 168 and 170).
//
// The steps and their order are the spec's, which are Apple's ("Validating
// apps that connect to your server," "Verify the attestation"). They are held
// to Apple's own published example (test/app-attest.test.js), whose bytes
// this code didn't make.

import { CborError, decodeCborWhole } from "./cbor.js";
import { APPLE_APP_ATTEST_ROOT } from "./apple-root.js";
import { AttestationRefused, AttestationSettingBroken } from "./attestation-errors.js";
import { DerError, derItems, readCertificate, readDerWhole, same } from "./x509.js";
import { ecdsaSignatureFromDer } from "./webauthn.js";

const fail = (reason) => {
  throw new AttestationRefused(reason);
};

const utf8 = (text) => new TextEncoder().encode(text);
const sha256 = async (bytes) => new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));

/** The extension of the key's certificate that holds the nonce. */
const NONCE = "1.2.840.113635.100.8.2";

/** Authenticator data's parts, by offset (WebAuthn, 6.1). */
const FLAGS = 32;
const COUNTER = 33;
const AAGUID = 37;
const ID_LENGTH = 53;
const ID = 55;
/** The flag that says a credential's id and key are in it. */
const AT = 0x40;

const padded = (text) => {
  const bytes = new Uint8Array(16);
  bytes.set(utf8(text));
  return bytes;
};
/** The `aaguid` of an app from the App Store, TestFlight, or any other distribution. */
const PRODUCTION = padded("appattest");
/** The two names Apple's pages give the development environment, a build run from Xcode's. */
const DEVELOPMENT = [padded("appattestdevelop"), padded("appattestsandbox")];

/** An App ID: ten characters of prefix (normally the team's id), a period, and the bundle id. */
const APP_ID = /^[A-Z0-9]{10}(\.[A-Za-z0-9-]+)+$/;

/** Runs `read`, turning bytes that aren't DER, or aren't a certificate this service reads, into `reason`. */
function reading(reason, read) {
  try {
    return read();
  } catch (error) {
    if (error instanceof DerError) return fail(reason);
    throw error;
  }
}

/** The object's parts, or `form`. Extra members of either map are ignored: Apple may add one. */
function parts(object) {
  let map;
  try {
    map = decodeCborWhole(object);
  } catch (error) {
    if (error instanceof CborError) return fail("form");
    throw error;
  }
  if (!(map instanceof Map) || map.get("fmt") !== "apple-appattest") fail("form");
  const statement = map.get("attStmt");
  const authData = map.get("authData");
  if (!(statement instanceof Map) || !(authData instanceof Uint8Array)) fail("form");
  const x5c = statement.get("x5c");
  if (!Array.isArray(x5c) || x5c.length !== 2 || !x5c.every((item) => item instanceof Uint8Array)) fail("form");
  if (!(statement.get("receipt") instanceof Uint8Array)) fail("form");
  // src/webauthn.js's own reader isn't used: it refuses anything after what
  // the flags announce, and Apple's objects carry extensions their flags
  // don't mention. All of it is inside the nonce, so nothing goes unchecked.
  if (authData.length < ID || !(authData[FLAGS] & AT)) fail("form");
  return { authData, x5c };
}

/** Whether `issuer`'s key signed `certificate`. */
async function signedBy(certificate, issuer) {
  const signature = ecdsaSignatureFromDer(certificate.signature, issuer.curve.size);
  if (!signature) return false;
  let key;
  try {
    key = await crypto.subtle.importKey("raw", issuer.point, { name: "ECDSA", namedCurve: issuer.curve.name }, false, ["verify"]);
  } catch {
    return false; // a point off its curve
  }
  return crypto.subtle.verify({ name: "ECDSA", hash: certificate.hash }, key, signature, certificate.signed);
}

/**
 * The chain: the key's certificate, the one that signed it, and Apple's root,
 * which is this service's own copy and never the object's. Returns the key's
 * certificate.
 */
async function chain(x5c, at) {
  const root = readCertificate(Uint8Array.from(atob(APPLE_APP_ATTEST_ROOT), (c) => c.charCodeAt(0)));
  const [leaf, ca] = reading("chain", () => x5c.map(readCertificate));
  // Without this, any key App Attest ever certified could sign a certificate for another.
  if (!ca.ca) fail("chain");
  for (const { from, to } of [leaf, ca, root]) if (at < from || at > to) fail("chain");
  if (!(await signedBy(ca, root)) || !(await signedBy(leaf, ca))) fail("chain");
  return leaf;
}

/** The 32 bytes Apple wrote into the key's certificate: a sequence holding one octet string, inside a tag of its own. */
function nonceOf(leaf) {
  const value = leaf.extensions.get(NONCE);
  if (!value) return fail("nonce");
  return reading("nonce", () => {
    const [tagged, ...others] = derItems(readDerWhole(value, 0x30).body);
    if (!tagged || tagged.tag !== 0xa1 || others.length) return fail("nonce");
    return readDerWhole(tagged.body, 0x04).body;
  });
}

/**
 * Checks an attestation object, and returns nothing: it passes or it throws
 * AttestationRefused with the word for the first check that failed, in the
 * spec's order.
 *
 *   object       the object's bytes, as `attestKey` returned them
 *   hash         the request's hash, 32 bytes (src/attestation.js)
 *   appId        the app's App ID (APP_ATTEST_APP_ID)
 *   development  whether a development build's object passes too: the preview's alone
 *   at           the time, in milliseconds
 */
export async function checkAppAttest({ object, hash, appId, development, at }) {
  if (!APP_ID.test(appId)) throw new AttestationSettingBroken("APP_ATTEST_APP_ID");

  const { authData, x5c } = parts(object);
  const leaf = await chain(x5c, at);

  const covered = new Uint8Array(authData.length + hash.length);
  covered.set(authData);
  covered.set(hash, authData.length);
  if (!same(nonceOf(leaf), await sha256(covered))) fail("nonce");

  const idLength = (authData[ID_LENGTH] << 8) | authData[ID_LENGTH + 1];
  if (!same(authData.subarray(ID, ID + idLength), await sha256(leaf.point))) fail("key");
  if (!same(authData.subarray(0, FLAGS), await sha256(utf8(appId)))) fail("app");
  if (authData.subarray(COUNTER, AAGUID).some((byte) => byte !== 0)) fail("counter");

  const aaguid = authData.subarray(AAGUID, ID_LENGTH);
  if (!same(aaguid, PRODUCTION) && !(development && DEVELOPMENT.some((name) => same(aaguid, name)))) fail("environment");
}
