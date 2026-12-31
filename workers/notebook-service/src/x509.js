// A small, strict reader for DER (X.690) and the parts of an X.509
// certificate (RFC 5280) that App Attest's check reads: who signed it, when
// it is good, its public key, and its extensions.
//
// This is not a general certificate library, and must not be used as one. It
// reads what src/app-attest.js needs to walk one fixed chain: a key's
// certificate, signed by a second, signed by a root written into the
// service. It reads no name, no policy, no revocation list, and no key usage,
// because with the root fixed and the chain exactly three long, whoever holds
// the second certificate's key is already whoever Apple gave it to. What it
// does check of a certificate is that a CA says it is one, since every key
// App Attest certifies has a certificate signed the same way.
//
// Why hand-written: the reason src/webauthn.js gives. A refusal is a thrown
// DerError; nothing trusts a length further than the bytes it actually has.

export class DerError extends Error {}
const bad = (why) => {
  throw new DerError(why);
};

const INTEGER = 0x02;
const BIT_STRING = 0x03;
const OCTET_STRING = 0x04;
const OID = 0x06;
const UTC_TIME = 0x17;
const GENERALIZED_TIME = 0x18;
const SEQUENCE = 0x30;
const BOOLEAN = 0x01;
/** A constructed, context-specific tag: `[n]`. */
const context = (n) => 0xa0 | n;

/**
 * One element that starts at `at`: { tag, body, whole, end }, where `body` is
 * its contents, `whole` the element with its header (what a signature
 * covers), and `end` the offset just past it. Only what DER allows: one-byte
 * tags, and lengths written in the fewest bytes.
 */
export function readDer(bytes, at = 0) {
  if (at + 2 > bytes.length) bad("ends early");
  const tag = bytes[at];
  if ((tag & 0x1f) === 0x1f) bad("a tag of more than one byte");
  let length = bytes[at + 1];
  let start = at + 2;
  if (length & 0x80) {
    const size = length & 0x7f;
    // Two bytes of length are 65,535 bytes, four times the largest request member.
    if (size < 1 || size > 2) bad("a length DER does not allow here");
    if (start + size > bytes.length) bad("ends early");
    length = 0;
    for (let i = 0; i < size; i++) length = length * 256 + bytes[start + i];
    if (length < 0x80 || (size === 2 && length < 0x100)) bad("a length not in its shortest form");
    start += size;
  }
  const end = start + length;
  if (end > bytes.length) bad("ends early");
  return { tag, body: bytes.subarray(start, end), whole: bytes.subarray(at, end), end };
}

/** Bytes that must be exactly one element of the tag named. */
export function readDerWhole(bytes, tag) {
  const element = readDer(bytes);
  if (element.end !== bytes.length) bad("bytes after the element");
  if (element.tag !== tag) bad("not the element expected");
  return element;
}

/** Every element of a constructed one's contents, in order. */
export function derItems(body) {
  const items = [];
  for (let at = 0; at < body.length; ) {
    const item = readDer(body, at);
    items.push(item);
    at = item.end;
  }
  return items;
}

const take = (item, tag) => (item && item.tag === tag ? item : bad("not the element expected"));

/** An object identifier's contents, as dotted text. */
function oidText(body) {
  if (body.length === 0 || body[body.length - 1] & 0x80) bad("an object identifier that ends early");
  const numbers = [];
  let n = 0;
  for (const byte of body) {
    if (n === 0 && byte === 0x80) bad("an object identifier not in its shortest form");
    n = n * 128 + (byte & 0x7f);
    if (!Number.isSafeInteger(n)) bad("a number too large");
    if (byte & 0x80) continue;
    numbers.push(n);
    n = 0;
  }
  const [first, ...rest] = numbers;
  const top = Math.min(Math.floor(first / 40), 2);
  return [top, first - top * 40, ...rest].join(".");
}

/** A BIT STRING's bytes. Every one a certificate holds here is a whole number of bytes. */
function bitString(item) {
  const { body } = take(item, BIT_STRING);
  if (body.length < 2 || body[0] !== 0) bad("a bit string that is not whole bytes");
  return body.subarray(1);
}

/** A certificate's time, in milliseconds (RFC 5280, 4.1.2.5): UTCTime or GeneralizedTime, to the second and in UTC. */
function time(item) {
  const text = item ? String.fromCharCode(...item.body) : "";
  let year;
  let rest;
  if (item?.tag === UTC_TIME && /^\d{12}Z$/.test(text)) {
    const yy = Number(text.slice(0, 2));
    year = yy >= 50 ? 1900 + yy : 2000 + yy;
    rest = text.slice(2, 12);
  } else if (item?.tag === GENERALIZED_TIME && /^\d{14}Z$/.test(text)) {
    year = Number(text.slice(0, 4));
    rest = text.slice(4, 14);
  } else bad("a time in another form");
  const [month, day, hour, minute, second] = rest.match(/../g);
  const iso = `${String(year).padStart(4, "0")}-${month}-${day}T${hour}:${minute}:${second}.000Z`;
  const ms = Date.parse(iso);
  // A day a month doesn't have comes back as another day, or as none.
  if (!Number.isFinite(ms) || new Date(ms).toISOString() !== iso) bad("a time that is not one");
  return ms;
}

/** The signature algorithms read, by identifier: ECDSA alone, and the hash each names. */
const SIGNATURES = { "1.2.840.10045.4.3.2": "SHA-256", "1.2.840.10045.4.3.3": "SHA-384" };
/** The curves read, by identifier: WebCrypto's name for each, and the bytes in one coordinate. */
const CURVES = { "1.2.840.10045.3.1.7": { name: "P-256", size: 32 }, "1.3.132.0.34": { name: "P-384", size: 48 } };
const EC_PUBLIC_KEY = "1.2.840.10045.2.1";
const BASIC_CONSTRAINTS = "2.5.29.19";

/** An extension's list, as a Map from identifier to its value's bytes. The same one twice is refused (RFC 5280, 4.2). */
function extensionsOf(item) {
  const extensions = new Map();
  if (!item) return extensions;
  for (const entry of derItems(readDerWhole(item.body, SEQUENCE).body)) {
    const parts = derItems(take(entry, SEQUENCE).body);
    const id = oidText(take(parts[0], OID).body);
    const value = take(parts[parts.length - 1], OCTET_STRING).body;
    // Between the two, at most whether it is critical.
    if (parts.length > 3 || (parts.length === 3 && parts[1].tag !== BOOLEAN)) bad("an extension in another form");
    if (extensions.has(id)) bad("an extension twice");
    extensions.set(id, value);
  }
  return extensions;
}

/** Whether a certificate says it is a certificate authority: `cA` TRUE in its basic constraints (RFC 5280, 4.2.1.9). */
function saysCa(extensions) {
  const value = extensions.get(BASIC_CONSTRAINTS);
  if (!value) return false;
  const [ca] = derItems(readDerWhole(value, SEQUENCE).body);
  return ca?.tag === BOOLEAN && ca.body.length === 1 && ca.body[0] === 0xff;
}

/**
 * A certificate, taken apart:
 *
 *   signed      the bytes its signature covers
 *   hash        the hash that signature is over
 *   signature   the signature, as the certificate carries it (ASN.1)
 *   from, to    when it is good, in milliseconds, both ends included
 *   curve       its key's curve: { name, size }
 *   point       its key, as an uncompressed point
 *   extensions  a Map from identifier to value
 *   ca          whether it says it is a certificate authority
 *
 * A key or a signature of any other kind than ECDSA's on these curves is
 * refused: App Attest's chain has none.
 */
export function readCertificate(bytes) {
  const [signedPart, algorithm, signature, ...none] = derItems(readDerWhole(bytes, SEQUENCE).body);
  if (none.length) bad("more than a certificate's three parts");
  const fields = derItems(take(signedPart, SEQUENCE).body);
  // The version may be left out only by a certificate with no extensions, and none read here is one.
  take(fields[0], context(0));
  take(fields[1], INTEGER);
  const [, , innerAlgorithm, , validity, , key, ...more] = fields;

  take(algorithm, SEQUENCE);
  take(innerAlgorithm, SEQUENCE);
  // Named twice, once inside what is signed, and the two must agree (RFC 5280, 4.1.1.2).
  if (!same(algorithm.whole, innerAlgorithm.whole)) bad("two signature algorithms");
  const [signatureId, ...parameters] = derItems(algorithm.body);
  const hash = SIGNATURES[oidText(take(signatureId, OID).body)];
  if (!hash || parameters.length) bad("another signature algorithm");

  const times = derItems(take(validity, SEQUENCE).body);
  if (times.length !== 2) bad("dates in another form");

  const [keyAlgorithm, keyBits] = derItems(take(key, SEQUENCE).body);
  const [keyId, curveId] = derItems(take(keyAlgorithm, SEQUENCE).body);
  const curve = oidText(take(keyId, OID).body) === EC_PUBLIC_KEY && CURVES[oidText(take(curveId, OID).body)];
  if (!curve) bad("another kind of key");
  const point = bitString(keyBits);
  if (point.length !== 1 + 2 * curve.size || point[0] !== 0x04) bad("a key that is not an uncompressed point");

  const extensions = extensionsOf(more.find((item) => item.tag === context(3)));
  return {
    signed: signedPart.whole,
    hash,
    signature: bitString(signature),
    from: time(times[0]),
    to: time(times[1]),
    curve,
    point,
    extensions,
    ca: saysCa(extensions),
  };
}

export const same = (a, b) => a.length === b.length && a.every((byte, i) => byte === b[i]);
